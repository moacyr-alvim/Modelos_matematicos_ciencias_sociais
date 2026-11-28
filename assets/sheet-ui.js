/* Planilha editável embutida na página.  Usa SheetCore (assets/sheet-core.js).
 *
 *   SheetUI.montar("id-do-div", {
 *     titulo: "...",
 *     colunas: 8, linhas: 11,
 *     dados:    { A1: "ano", A2: 1940, ... },          // estado inicial (o que o aluno vê)
 *     solucao:  { C2: "=$H$1*A2+$H$2", ... },          // o que "Ver solução" escreve por cima
 *     alvos:    { H1: 0.470183, ... },                 // valores que "Conferir" compara (tolerância relativa 1e-4)
 *     lacunas:  ["C2", ...],                           // células destacadas como "para preencher"
 *     rotulos:  ["H1"],                                // células só de rótulo (cinza, sem destaque)
 *     copiar:   true                                   // mostra "Copiar fórmula para baixo" (para as células com lacuna abaixo)
 *   });
 *
 * Cada célula é um <input>: em foco mostra o que foi digitado (a fórmula); fora de foco mostra o valor.
 * Enter desce, Tab anda para o lado, Esc desfaz a edição da célula.
 */
(function () {
  "use strict";
  var SC = window.SheetCore;

  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; }

  function montar(id, cfg) {
    var raiz = document.getElementById(id);
    if (!raiz) return;
    var N = cfg.colunas, M = cfg.linhas;
    var inicial = {}; for (var k0 in cfg.dados) inicial[k0.toUpperCase()] = String(cfg.dados[k0]);
    var plan = new SC.Planilha(inicial);
    var lacunas = {}; (cfg.lacunas || []).forEach(function (a) { lacunas[a.toUpperCase()] = true; });
    var rotulos = {}; (cfg.rotulos || []).forEach(function (a) { rotulos[a.toUpperCase()] = true; });
    var inputs = {}, tds = {};

    raiz.className = (raiz.className ? raiz.className + " " : "") + "planilha";
    var barra = el("div", "bar");
    barra.appendChild(el("span", "title", cfg.titulo || "Planilha"));
    var bCopia = el("button", "", "Copiar fórmula para baixo"), bConf = el("button", "", "Conferir"), bSol = el("button", "", "Ver solução"), bRes = el("button", "", "Restaurar");
    bCopia.title = "Copia a fórmula da célula selecionada para as células destacadas logo abaixo, na mesma coluna (como arrastar a alça no Excel; atalho: Ctrl+D)";
    if (!cfg.copiar) bCopia.style.display = "none";
    [bCopia, bConf, bSol, bRes].forEach(function (b) { b.type = "button"; barra.appendChild(b); });
    if (!cfg.alvos) bConf.style.display = "none";
    if (!cfg.solucao) bSol.style.display = "none";
    raiz.appendChild(barra);

    var envolt = el("div", "grade");
    var tab = el("table");
    var cab = el("tr"); cab.appendChild(el("th", "canto", ""));
    for (var c = 1; c <= N; c++) { var th = el("th", "col", SC.colNome(c)); cab.appendChild(th); }
    tab.appendChild(cab);
    for (var l = 1; l <= M; l++) {
      var tr = el("tr"); tr.appendChild(el("th", "lin", String(l)));
      for (var c2 = 1; c2 <= N; c2++) {
        var end = SC.colNome(c2) + l;
        var td = el("td"), inp = el("input");
        inp.type = "text"; inp.spellcheck = false; inp.autocomplete = "off";
        inp.setAttribute("aria-label", "Célula " + end);
        if (lacunas[end]) td.className = "lacuna";
        if (rotulos[end]) td.className = "rotulo";
        td.appendChild(inp); tr.appendChild(td);
        inputs[end] = inp; tds[end] = td;
        ligar(inp, end);
      }
      tab.appendChild(tr);
    }
    envolt.appendChild(tab);
    raiz.appendChild(envolt);
    var msg = el("div", "msg"); msg.setAttribute("aria-live", "polite");
    raiz.appendChild(msg);

    function mostrar() {
      for (var end in inputs) {
        var inp = inputs[end];
        if (inp.__editando) continue;
        var v = plan.valor(end);
        inp.value = SC.formatar(v);
        var txt = plan.get(end);
        var erro = typeof v === "string" && v.charAt(0) === "#";
        inp.className = (txt.charAt(0) === "=" ? "formula " : "") + (erro ? "erro" : (typeof v === "number" ? "num" : ""));
        inp.title = txt.charAt(0) === "=" ? txt : "";
      }
    }
    function ligar(inp, end) {
      var antes = "";
      inp.addEventListener("focus", function () { ultima = end; inp.__editando = true; antes = plan.get(end); inp.value = antes; inp.className = ""; if (inp.select) inp.select(); });
      inp.addEventListener("blur", function () {
        if (inp.__cancelou) { inp.__cancelou = false; } else if (inp.value !== antes) { plan.set(end, inp.value); msg.textContent = ""; limpaMarcas(); }
        inp.__editando = false; mostrar();
      });
      inp.addEventListener("keydown", function (ev) {
        if ((ev.ctrlKey || ev.metaKey) && (ev.key === "d" || ev.key === "D")) {
          ev.preventDefault();
          if (inp.value !== antes) { plan.set(end, inp.value); antes = inp.value; }
          copiaBaixo(); return;
        }
        if (ev.key === "Enter" || ev.key === "ArrowDown") {
          ev.preventDefault();
          var p = SC.lerEndereco(end), prox = inputs[SC.colNome(p.col) + Math.min(M, p.lin + 1)];
          if (prox && prox.focus) prox.focus();
        } else if (ev.key === "ArrowUp") {
          ev.preventDefault();
          var q = SC.lerEndereco(end), ac = inputs[SC.colNome(q.col) + Math.max(1, q.lin - 1)];
          if (ac && ac.focus) ac.focus();
        } else if (ev.key === "Escape") { inp.__cancelou = true; inp.value = antes; if (inp.blur) inp.blur(); }
      });
    }
    var ultima = null;
    function copiaBaixo() {
      if (!ultima) { msg.textContent = "Clique antes na célula cuja fórmula você quer copiar."; msg.className = "msg falta"; return; }
      var p = SC.lerEndereco(ultima), txt = plan.get(ultima), n = 0;
      if (txt.charAt(0) !== "=") { msg.textContent = "A célula " + ultima + " não tem fórmula para copiar."; msg.className = "msg falta"; return; }
      for (var lin = p.lin + 1; lin <= M; lin++) {
        var alvo = SC.colNome(p.col) + lin;
        if (!lacunas[alvo]) break;
        plan.set(alvo, SC.deslocar(txt, lin - p.lin, 0)); n++;
      }
      limpaMarcas(); msg.className = "msg";
      msg.textContent = n ? "Fórmula de " + ultima + " copiada para as " + n + " células abaixo." : "Não há células destacadas abaixo de " + ultima + ".";
      mostrar();
    }
    function limpaMarcas() {
      for (var e in tds) { var td = tds[e]; if (td && td.className) td.className = td.className.replace(/\s*(certo|errado)/g, ""); }
    }
    function marca(end, certo) {
      var td = tds[end]; if (!td) return;
      td.className = (td.className || "").replace(/\s*(certo|errado)/g, "") + (certo ? " certo" : " errado");
    }

    bCopia.addEventListener("click", copiaBaixo);
    bConf.addEventListener("click", function () {
      limpaMarcas();
      var tot = 0, bons = 0, falta = [];
      for (var end in cfg.alvos) {
        tot++;
        var v = plan.valor(end), esp = cfg.alvos[end];
        var certo = typeof v === "number" && Math.abs(v - esp) <= 1e-4 * Math.max(1, Math.abs(esp));
        if (certo) bons++; else falta.push(end);
        marca(end.toUpperCase(), certo);
      }
      msg.textContent = bons === tot ? "Tudo certo: " + bons + " de " + tot + " resultados conferem."
        : bons + " de " + tot + " resultados conferem. Revise: " + falta.join(", ") + ".";
      msg.className = "msg " + (bons === tot ? "ok" : "falta");
    });
    bSol.addEventListener("click", function () {
      for (var end in cfg.solucao) plan.set(end, cfg.solucao[end]);
      limpaMarcas(); msg.textContent = "Solução preenchida. Clique numa célula para ver a fórmula e mude os dados à vontade."; msg.className = "msg";
      mostrar();
    });
    bRes.addEventListener("click", function () {
      plan = new SC.Planilha(inicial); limpaMarcas(); msg.textContent = ""; msg.className = "msg"; mostrar();
    });
    mostrar();
  }

  window.SheetUI = { montar: montar };
})();
