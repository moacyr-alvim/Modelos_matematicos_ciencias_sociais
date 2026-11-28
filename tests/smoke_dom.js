// Teste de fumaça com um DOM simulado (sem navegador): executa os scripts de tela e o executor de Python
// com Worker/fetch/canvas falsos e confere que nada lança erro e que o fluxo básico funciona.
// Rodar:  node tests/smoke_dom.js
const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.resolve(__dirname, "..");
let fails = 0;
const check = (n, ok, i) => { console.log(ok ? "ok   " : "FALHA", n, i || ""); if (!ok) fails++; };

/* ---------- DOM mínimo ---------- */
class El {
  constructor(tag) {
    this.tagName = tag; this.children = []; this.dataset = {}; this.style = {}; this.listeners = {}; this.attrs = {};
    this._text = ""; this.className = ""; this.value = ""; this.disabled = false; this.open = false; this.parent = null;
    this.classList = { add: (c) => { this.className += " " + c; }, remove: () => {}, contains: () => false };
    this.clientWidth = 600; this.clientHeight = 280; this.width = 0; this.height = 0; this.scrollTop = 0; this.scrollHeight = 100;
  }
  set textContent(v) { this._text = String(v); if (v === "") this.children = []; }
  get textContent() { return this._text + this.children.map((c) => c.textContent).join(""); }
  set innerHTML(v) { this._html = v; this.children = []; }
  get innerHTML() { return this._html || ""; }
  appendChild(c) { c.parent = this; this.children.push(c); return c; }
  setAttribute(k, v) { this.attrs[k] = v; }
  getAttribute(k) { return this.attrs[k]; }
  addEventListener(t, f) { (this.listeners[t] = this.listeners[t] || []).push(f); }
  fire(t, ev) { (this.listeners[t] || []).forEach((f) => f(ev || { key: "", preventDefault() {} })); }
  click() { this.fire("click"); }
  querySelectorAll() { return []; }
  closest() { return null; }
  remove() {}
  select() {} focus() {}
  getContext() { return ctx; }
  find(pred, out = []) { if (pred(this)) out.push(this); this.children.forEach((c) => c.find(pred, out)); return out; }
}
const calls = {};
const ctx = new Proxy({}, { get: (t, k) => (k === "measureText" ? () => ({ width: 10 }) : (...a) => { calls[k] = (calls[k] || 0) + 1; }), set: () => true });

function makeEnv(ids, pycells) {
  const byId = {}; ids.forEach((i) => (byId[i] = new El(["rm-dados","rm-seq","rr-dados","rr-seq"].includes(i) || i.endsWith("canvas") ? "canvas" : "div")));
  const doc = {
    readyState: "complete", currentScript: { src: "http://x/assets/pyrunner.js" }, body: new El("body"), documentElement: new El("html"),
    getElementById: (i) => byId[i] || null, querySelectorAll: (s) => (s === ".pycell" ? pycells : []),
    createElement: (t) => new El(t), addEventListener() {}, dispatchEvent() {}, execCommand() {},
  };
  const posted = [];
  class FakeWorker {
    constructor(url) { this.url = url; FakeWorker.last = this; setTimeout(() => this.onmessage({ data: { type: "status", text: "Carregando numpy…" } }), 0); setTimeout(() => this.onmessage({ data: { type: "ready" } }), 5); }
    postMessage(m) {
      posted.push(m);
      setTimeout(() => {
        if (m.code.includes("boom")) this.onmessage({ data: { type: "error", id: m.id, text: "Traceback...\nNameError" } });
        else { this.onmessage({ data: { type: "stdout", id: m.id, text: "olá" } }); this.onmessage({ data: { type: "done", id: m.id, figs: ["QUJD"], ms: 1234 } }); }
      }, 2);
    }
    terminate() { FakeWorker.terminated = true; }
  }
  const files = { "../py/a.py": "print('oi')\n", "../py/b.py": "boom()\n" };
  const win = {
    BurgersCore: null, devicePixelRatio: 1, innerHeight: 800, addEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {} }),
    requestAnimationFrame: (f) => setTimeout(() => f(Date.now()), 0), localStorage: { getItem() { return null; }, setItem() {} },
  };
  const sandbox = {
    window: win, document: doc, Worker: FakeWorker, URL: Object.assign(URL, { createObjectURL: () => "blob:x", revokeObjectURL() {} }), Blob: class {},
    fetch: (u) => Promise.resolve({ ok: u in files, status: u in files ? 200 : 404, text: () => Promise.resolve(files[u]) }),
    getComputedStyle: () => ({ getPropertyValue: (n) => "#123456", fontFamily: "sans-serif" }),
    requestAnimationFrame: win.requestAnimationFrame, setTimeout, clearTimeout, performance, console, navigator: {},
    Event: class {}, Math, Float64Array, Array, Object, String, JSON, Date, isFinite, parseFloat, Infinity,
  };
  sandbox.self = sandbox; win.window = win; Object.assign(win, sandbox, { window: win }); sandbox.window = win;
  return { sandbox: vm.createContext(sandbox), doc, byId, FakeWorker, posted, win };
}
const run = (env, file) => vm.runInContext(fs.readFileSync(path.join(root, "assets", file), "utf8"), env.sandbox, { filename: file });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  /* ---- Regressão: modo média e modo reta ---- */
  for (const [pre, modo] of [["rm", "media"], ["rr", "reta"]]) {
    const ids = [`demo-${pre}`, `${pre}-dados`, `${pre}-seq`, `${pre}-readout`, `${pre}-otimo`].concat(
      modo === "media" ? ["rm-m", "rm-mv"] : ["rr-a", "rr-av", "rr-d", "rr-dv", "rr-b", "rr-media"]);
    const env = makeEnv(ids, []);
    const ini = { "rm-m": "70", "rr-a": "0.82", "rr-d": "0" }; for (const k in ini) if (env.byId[k]) env.byId[k].value = ini[k];
    run(env, "reg-core.js"); env.sandbox.window.RegCore = vm.runInContext("RegCore", env.sandbox);
    let err = null;
    try { run(env, "reg-demo.js"); vm.runInContext(`window.RegDemo.montar("${pre}", "${modo}")`, env.sandbox); await wait(30); } catch (e) { err = e; }
    check(`reg-demo ${modo}: monta e desenha sem erro`, !err, err && err.stack.split("\n")[0]);
    const rd = () => env.byId[`${pre}-readout`].innerHTML.replace(/<[^>]+>/g, "");
    check(`reg-demo ${modo}: leitura inicial sem NaN`, rd().includes("SEQ") && !rd().includes("NaN"), rd().slice(0, 100));
    env.byId[`${pre}-otimo`].click(); await wait(30);
    check(`reg-demo ${modo}: botão do ótimo atualiza a leitura`, rd().includes("SEQ"), rd().slice(0, 100));
    if (modo === "reta") {
      check("reg-demo reta: no ótimo aparece R² = 0,9864", rd().includes("0,9864"), rd().slice(0, 160));
      env.byId["rr-a"].value = "0.82"; env.byId["rr-a"].fire("input"); await wait(30);
      env.byId["rr-d"].value = "0"; env.byId["rr-d"].fire("input"); await wait(30);
      check("reg-demo reta: a=0,82 e d=0 dá R² = 0,440", rd().includes("0,440"), rd().slice(0, 160));
    }
  }
  /* ---- Planilha embutida ---- */
  {
    const env = makeEnv(["plan"], []);
    run(env, "sheet-core.js"); env.sandbox.window.SheetCore = vm.runInContext("SheetCore", env.sandbox);
    const cfg = { colunas: 3, linhas: 3, dados: { A1: 2, A2: 3, A3: 4 }, solucao: { B1: "=SOMA(A1:A3)" }, alvos: { B1: 9 }, lacunas: ["B1"] };
    let err = null;
    try { run(env, "sheet-ui.js"); vm.runInContext(`window.SheetUI.montar("plan", ${JSON.stringify(cfg)})`, env.sandbox); } catch (e) { err = e; }
    check("planilha: monta sem erro", !err, err && err.stack.split("\n")[0]);
    const celulas = env.byId["plan"].find((e) => e.tagName === "input");
    check("planilha: 9 células de entrada", celulas.length === 9, String(celulas.length));
    check("planilha: mostra o dado inicial", celulas[0].value === "2");
    const botao = (r) => env.byId["plan"].find((e) => e.tagName === "button" && e.textContent === r)[0];
    const msg = () => env.byId["plan"].find((e) => e.className.startsWith("msg"))[0].textContent;
    botao("Conferir").click();
    check("planilha: conferir com a lacuna vazia acusa erro", msg().includes("0 de 1"), msg());
    botao("Ver solução").click();
    check("planilha: ver solução calcula a soma (9)", celulas[1].value === "9", celulas[1].value);
    botao("Conferir").click();
    check("planilha: conferir depois da solução dá tudo certo", msg().startsWith("Tudo certo"), msg());
    celulas[0].fire("focus"); celulas[0].value = "10"; celulas[0].fire("blur");
    check("planilha: editar um dado recalcula (17)", celulas[1].value === "17", celulas[1].value);
    botao("Restaurar").click();
    check("planilha: restaurar volta ao início", celulas[0].value === "2" && celulas[1].value === "");
  }
  /* ---- Malthus ---- */
  {
    const ids = ["demo-ml", "ml-dados", "ml-pc", "ml-readout", "ml-r", "ml-rv", "ml-k", "ml-kv", "ml-p0", "ml-p0v", "ml-a0", "ml-a0v", "ml-log", "ml-volta"];
    const env = makeEnv(ids, []);
    const ini = { "ml-r": "3", "ml-k": "100", "ml-p0": "1000", "ml-a0": "2000" }; for (const k in ini) env.byId[k].value = ini[k];
    run(env, "malthus-core.js"); env.sandbox.window.MalthusCore = vm.runInContext("MalthusCore", env.sandbox);
    let err = null;
    try { run(env, "malthus-demo.js"); vm.runInContext('window.MalthusDemo.montar("ml")', env.sandbox); await wait(30); } catch (e) { err = e; }
    check("malthus-demo: monta e desenha sem erro", !err, err && err.stack.split("\n")[0]);
    const rd = () => env.byId["ml-readout"].innerHTML.replace(/<[^>]+>/g, "");
    check("malthus-demo: nos valores do texto a falta de comida é em 2097", rd().includes("2097"), rd().slice(0, 160));
    check("malthus-demo: tempo de dobra 23,4 anos", rd().includes("23,4"), rd());
    env.byId["ml-r"].value = "0"; env.byId["ml-r"].fire("input"); await wait(20);
    check("malthus-demo: r = 0 não tem falta de comida", rd().includes("não até"), rd().slice(0, 160));
    env.byId["ml-log"].checked = true; env.byId["ml-log"].fire("change"); await wait(20);
    check("malthus-demo: escala logarítmica desenha sem erro", rd().length > 10);
    env.byId["ml-volta"].click(); await wait(20);
    check("malthus-demo: botão volta aos valores do texto", rd().includes("2097"), rd().slice(0, 100));
  }
  /* ---- Correlação ---- */
  {
    const ids = ["demo-cf", "cf-alfa", "cf-alfav", "cf-beta", "cf-betav", "cf-gama", "cf-gamav", "cf-ruido", "cf-ruidov", "cf-cor", "cf-retas", "cf-novo", "cf-volta", "cf-dispersao", "cf-ano", "cf-readout",
      "demo-cw", "cw-novo", "cw-mil", "cw-dif", "cw-serie", "cw-disp", "cw-readout"];
    const env = makeEnv(ids, []);
    const ini = { "cf-alfa": "2", "cf-beta": "0.3", "cf-gama": "0", "cf-ruido": "1" }; for (const k in ini) env.byId[k].value = ini[k];
    env.byId["cf-cor"].checked = true; env.byId["cf-retas"].checked = true;
    run(env, "corr-core.js"); env.sandbox.window.CorrCore = vm.runInContext("CorrCore", env.sandbox);
    let err = null;
    try { run(env, "corr-demo.js"); vm.runInContext('window.CorrDemo.montarFator("cf"); window.CorrDemo.montarCaminhadas("cw");', env.sandbox); await wait(30); } catch (e) { err = e; }
    check("corr-demo: monta as duas demos sem erro", !err, err && err.stack.split("\n")[0]);
    const rd = (id) => env.byId[id].innerHTML.replace(/<[^>]+>/g, "");
    check("corr-demo fator: leitura mostra correlação 0,76 e parcial 0,03", rd("cf-readout").includes("0,76") && rd("cf-readout").includes("0,03"), rd("cf-readout").slice(0, 200));
    env.byId["cf-gama"].value = "0.2"; env.byId["cf-gama"].fire("input"); await wait(20);
    check("corr-demo fator: com efeito direto a parcial vai a 0,58", rd("cf-readout").includes("0,58"), rd("cf-readout").slice(0, 200));
    env.byId["cf-volta"].click(); await wait(20);
    check("corr-demo fator: botão volta aos valores iniciais", rd("cf-readout").includes("0,76"));
    env.byId["cf-novo"].click(); await wait(20);
    check("corr-demo fator: outros 365 dias redesenha sem NaN", !rd("cf-readout").includes("NaN"));
    check("corr-demo caminhadas: leitura inicial", rd("cw-readout").includes("R²") && !rd("cw-readout").includes("NaN"), rd("cw-readout"));
    env.byId["cw-mil"].click(); await wait(40);
    check("corr-demo caminhadas: 1000 pares mostra as frações", rd("cw-readout").includes("1000 pares") && rd("cw-readout").includes("%"), rd("cw-readout").slice(0, 250));
    env.byId["cw-dif"].checked = true; env.byId["cw-dif"].fire("change"); await wait(20);
    check("corr-demo caminhadas: modo variações desenha", rd("cw-readout").includes("variações"));
    env.byId["cw-novo"].click(); await wait(20);
    check("corr-demo caminhadas: novo par redesenha", !rd("cw-readout").includes("NaN"));
  }
  /* ---- mapa ---- */
  {
    const env = makeEnv(["mapa", "chips", "info", "trail-list"], []);
    let err = null; try { run(env, "mapa.js"); vm.runInContext('Mapa.mount({map:"mapa",chips:"chips",info:"info",list:"trail-list"})', env.sandbox); } catch (e) { err = e; }
    check("mapa: monta sem erro", !err, err && err.stack.split("\n")[0]);
    check("mapa: SVG gerado com os 21 nós", (env.byId["mapa"].innerHTML.match(/class="node /g) || []).length === 21);
    check("mapa: botões de trilha criados", env.byId["chips"].children.length === 6);
  }
  /* ---- executor de Python ---- */
  {
    const mk = (starter, sol) => { const c = new El("div"); c.dataset = { starter, title: "t", ...(sol ? { solution: sol } : {}) }; return c; };
    const c1 = mk("../py/a.py", "../py/a.py"), c2 = mk("../py/b.py");
    const env = makeEnv([], [c1, c2]);
    let err = null; try { run(env, "pyrunner.js"); await wait(20); } catch (e) { err = e; }
    check("pyrunner: inicializa as células", !err, err && err.stack.split("\n")[0]);
    const ta = (c) => c.find((e) => e.tagName === "textarea")[0];
    check("pyrunner: carrega o código inicial por fetch", ta(c1).value === "print('oi')\n", JSON.stringify(ta(c1).value));
    const btn = (c, label) => c.find((e) => e.tagName === "button" && e.textContent === label)[0];
    btn(c1, "Rodar").click(); await wait(40);
    const out = (c) => c.find((e) => e.className === "out")[0];
    check("pyrunner: mostra saída de texto", out(c1).textContent.includes("olá"));
    check("pyrunner: mostra a figura", out(c1).find((e) => e.tagName === "img")[0].src.startsWith("data:image/png;base64,QUJD"));
    check("pyrunner: manda código ao worker", env.posted.length === 1 && env.posted[0].code.includes("print"));
    // erro
    btn(c2, "Rodar").click(); await wait(40);
    check("pyrunner: mostra erro do Python", out(c2).find((e) => e.className === "err").length === 1);
    // parar: encerra o worker
    env.FakeWorker.prototype.postMessage = function () {};   // simula um código que nunca termina
    ta(c1).value = "while True: pass"; btn(c1, "Rodar").click();
    await wait(5);
    btn(c1, "Parar").click();
    check("pyrunner: Parar encerra o worker", env.FakeWorker.terminated === true);
    check("pyrunner: Parar avisa na saída", out(c1).textContent.includes("interrompida"));
  }
  console.log(fails ? `\n${fails} falha(s)` : "\ntodos os testes de fumaça passaram");
  process.exit(fails ? 1 : 0);
})();
