/* Demo de Malthus.  Depende de malthus-core.js.  Uso (no fim da página):  MalthusDemo.montar("ml");
 * ids: demo-ml, ml-r/-rv, ml-k/-kv, ml-p0/-p0v, ml-a0/-a0v, ml-log (caixa), ml-volta (botão),
 *      ml-dados (população e alimentos), ml-pc (alimento por pessoa), ml-readout.
 * Esquerda: população (geométrica) e alimentos (aritmética) de 2020 a 2120, com o primeiro ano de falta de comida.
 * Direita: alimento por pessoa, A/P, com a linha de 1 (um indivíduo "sustentado").
 * Com a escala vertical logarítmica, a geométrica vira uma reta: a ponte para a regressão exponencial.
 */
(function () {
  "use strict";
  var M = window.MalthusCore;
  if (!M) return;
  var T = M.TEXTO.T, ANO0 = M.TEXTO.ano0;

  function fmt(n, d) { return n.toFixed(d == null ? 2 : d).replace(".", ",").replace("-", "−"); }
  function fmtMil(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " "); }
  function css(n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); }
  function colors() { return { ink: css("--ink"), soft: css("--ink-soft"), rule: css("--rule"), acento: css("--acento"), alerta: css("--alerta"), ok: css("--ok") }; }
  function setup(canvas) {
    var dpr = window.devicePixelRatio || 1, w = canvas.clientWidth, h = canvas.clientHeight;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
    var ctx = canvas.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
    return { ctx: ctx, w: w, h: h };
  }
  function passo(max, alvo) {
    var bruto = max / alvo, p = Math.pow(10, Math.floor(Math.log(bruto) / Math.LN10)), f = bruto / p;
    return (f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10) * p;
  }

  function montar(pre) {
    var $ = function (s) { return document.getElementById(pre + "-" + s); };
    var cD = $("dados"), cP = $("pc"), read = $("readout");
    if (!cD || !cP || !read) return;
    var rR = $("r"), oR = $("rv"), rK = $("k"), oK = $("kv"), rP = $("p0"), oP = $("p0v"), rA = $("a0"), oA = $("a0v"), cbLog = $("log"), bV = $("volta");

    function estado() {
      return { r: parseFloat(rR.value) / 100, k: parseFloat(rK.value), P0: parseFloat(rP.value), A0: parseFloat(rA.value) };
    }

    function desenhaDados(p, col) {
      var S = setup(cD), ctx = S.ctx, l = 52, r = 24, tp = 16, b = 34, w = S.w - l - r, h = S.h - tp - b;
      var log = cbLog && cbLog.checked;
      var maxv = Math.max(M.pop(p, T), M.alim(p, T), 1);
      var lo = 100, hi; // eixo log: de 100 até uma potência de 10 acima do máximo
      var Xf = function (t) { return l + t / T * w; }, Yf, yt = [], fy;
      if (log) {
        var a = Math.floor(Math.log(Math.min(p.P0, p.A0, lo)) / Math.LN10), bb = Math.ceil(Math.log(maxv) / Math.LN10);
        if (bb <= a) bb = a + 1;
        Yf = function (v) { return tp + (1 - (Math.log(Math.max(v, 1e-9)) / Math.LN10 - a) / (bb - a)) * h; };
        for (var e = a; e <= bb; e++) yt.push(Math.pow(10, e));
        fy = function (v) { return fmtMil(v); };
      } else {
        var pas = passo(maxv, 4); hi = Math.ceil(maxv / pas) * pas;
        Yf = function (v) { return tp + (1 - v / hi) * h; };
        for (var v = 0; v <= hi + 1e-9; v += pas) yt.push(v);
        fy = function (v) { return fmtMil(v); };
      }
      ctx.font = "12px sans-serif"; ctx.strokeStyle = col.rule; ctx.fillStyle = col.soft; ctx.lineWidth = 1;
      ctx.textAlign = "center"; ctx.textBaseline = "top";
      [0, 20, 40, 60, 80, 100].forEach(function (t) { var px = Math.round(Xf(t)) + 0.5; ctx.beginPath(); ctx.moveTo(px, tp); ctx.lineTo(px, tp + h); ctx.stroke(); ctx.fillText(String(ANO0 + t), px, tp + h + 6); });
      ctx.textAlign = "right"; ctx.textBaseline = "middle";
      yt.forEach(function (v) { var py = Math.round(Yf(v)) + 0.5; ctx.beginPath(); ctx.moveTo(l, py); ctx.lineTo(l + w, py); ctx.stroke(); ctx.fillText(fy(v), l - 6, py); });
      ctx.fillStyle = col.ink; ctx.textAlign = "left"; ctx.textBaseline = "top"; ctx.fillText(log ? "indivíduos / unidades de alimento (escala log)" : "indivíduos / unidades de alimento", l + 6, 0);
      ctx.save(); ctx.beginPath(); ctx.rect(l, tp - 2, w, h + 4); ctx.clip();
      var tc = M.primeiroCruzamento(p, T);
      if (tc !== null) { // faixa de falta de comida
        ctx.fillStyle = "rgba(220,90,50,0.10)"; ctx.fillRect(Xf(tc), tp, l + w - Xf(tc), h);
        ctx.strokeStyle = col.alerta; ctx.lineWidth = 1.2; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(Xf(tc), tp); ctx.lineTo(Xf(tc), tp + h); ctx.stroke(); ctx.setLineDash([]);
      }
      function curva(f, cor) {
        ctx.strokeStyle = cor; ctx.lineWidth = 2.6; ctx.beginPath();
        for (var t = 0; t <= T; t++) { var x = Xf(t), y = Yf(f(p, t)); if (t === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
        ctx.stroke();
      }
      curva(M.alim, col.ok); curva(M.pop, col.acento);
      ctx.restore();
      ctx.font = "13px sans-serif"; ctx.textAlign = "right"; ctx.textBaseline = "bottom";
      ctx.fillStyle = col.acento; ctx.fillText("população", l + w - 4, Math.max(tp + 14, Math.min(tp + h - 6, Yf(M.pop(p, T)) - 4)));
      ctx.fillStyle = col.ok; ctx.fillText("alimentos", l + w - 4, Math.max(tp + 14, Math.min(tp + h - 6, Yf(M.alim(p, T)) + 16)));
    }

    function desenhaPC(p, col) {
      var S = setup(cP), ctx = S.ctx, l = 44, r = 24, tp = 16, b = 34, w = S.w - l - r, h = S.h - tp - b;
      var mx = 0, t; for (t = 0; t <= T; t++) mx = Math.max(mx, M.porPessoa(p, t));
      var pas = passo(mx, 4), hi = Math.max(Math.ceil(mx / pas) * pas, 1.2);
      var Xf = function (tt) { return l + tt / T * w; }, Yf = function (v) { return tp + (1 - v / hi) * h; };
      ctx.font = "12px sans-serif"; ctx.strokeStyle = col.rule; ctx.fillStyle = col.soft; ctx.lineWidth = 1;
      ctx.textAlign = "center"; ctx.textBaseline = "top";
      [0, 20, 40, 60, 80, 100].forEach(function (tt) { var px = Math.round(Xf(tt)) + 0.5; ctx.beginPath(); ctx.moveTo(px, tp); ctx.lineTo(px, tp + h); ctx.stroke(); ctx.fillText(String(ANO0 + tt), px, tp + h + 6); });
      ctx.textAlign = "right"; ctx.textBaseline = "middle";
      for (var v = 0; v <= hi + 1e-9; v += pas) { var py = Math.round(Yf(v)) + 0.5; ctx.beginPath(); ctx.moveTo(l, py); ctx.lineTo(l + w, py); ctx.stroke(); ctx.fillText(fmt(v, pas < 1 ? 1 : 0), l - 6, py); }
      ctx.fillStyle = col.ink; ctx.textAlign = "left"; ctx.textBaseline = "top"; ctx.fillText("alimento por pessoa (A/P)", l + 6, 0);
      ctx.save(); ctx.beginPath(); ctx.rect(l, tp - 2, w, h + 4); ctx.clip();
      ctx.strokeStyle = col.alerta; ctx.lineWidth = 1.5; ctx.setLineDash([6, 4]); ctx.beginPath(); ctx.moveTo(l, Yf(1)); ctx.lineTo(l + w, Yf(1)); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = col.acento; ctx.lineWidth = 2.6; ctx.beginPath();
      for (t = 0; t <= T; t++) { var x = Xf(t), y = Yf(M.porPessoa(p, t)); if (t === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
      ctx.stroke(); ctx.restore();
      ctx.fillStyle = col.alerta; ctx.font = "12px sans-serif"; ctx.textAlign = "right"; ctx.textBaseline = "bottom"; ctx.fillText("1 = comida para todos", l + w - 4, Yf(1) - 3);
    }

    function leitura(p) {
      var tc = M.primeiroCruzamento(p, T), out = [];
      out.push("<span>população em " + (ANO0 + T) + ": <b>" + fmtMil(M.pop(p, T)) + "</b></span>");
      out.push("<span>alimentos em " + (ANO0 + T) + ": <b>" + fmtMil(M.alim(p, T)) + "</b></span>");
      out.push(tc === null ? "<span>falta de comida: <b>não até " + (ANO0 + T) + "</b></span>"
        : tc === 0 ? "<span>falta de comida: <b>já em " + ANO0 + "</b></span>"
          : "<span>primeiro ano com falta de comida: <b>" + (ANO0 + tc) + "</b></span>");
      out.push("<span>alimento por pessoa em " + (ANO0 + T) + ": <b>" + fmt(M.porPessoa(p, T), 2) + "</b></span>");
      out.push(p.r > 0 ? "<span>a população dobra a cada <b>" + fmt(M.tempoDobra(p.r), 1) + "</b> anos</span>" : "<span>população constante (r = 0)</span>");
      return out.join("");
    }

    function atualiza() {
      var p = estado(), col = colors();
      oR.textContent = fmt(p.r * 100, 1) + "%"; oK.textContent = fmtMil(p.k); oP.textContent = fmtMil(p.P0); oA.textContent = fmtMil(p.A0);
      desenhaDados(p, col); desenhaPC(p, col);
      read.innerHTML = leitura(p);
    }

    [rR, rK, rP, rA].forEach(function (c) { c.addEventListener("input", atualiza); });
    if (cbLog) cbLog.addEventListener("change", atualiza);
    if (bV) bV.addEventListener("click", function () { rR.value = "3"; rK.value = "100"; rP.value = "1000"; rA.value = "2000"; atualiza(); });
    window.addEventListener("resize", atualiza);
    document.addEventListener("themechange", atualiza);
    atualiza();
  }

  window.MalthusDemo = { montar: montar };
})();
