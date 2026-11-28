/* Mapa de conceitos (estilo "mapa de metrô"): raias = temas, setas = "ajuda a ler antes".
 * Para acrescentar uma página: troque `href: null` do nó correspondente pelo caminho da página.
 * A função renderSVG é pura (devolve texto) — roda também no Node, para testes.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.Mapa = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var LANES = [
    { id: "reg",   label: "Regressão e\nmínimos quadrados" },
    { id: "cresc", label: "Crescimento\npopulacional" },
    { id: "dist",  label: "Distribuições\nde dados" },
    { id: "redes", label: "Redes e\ncadeias de Markov" },
    { id: "jogos", label: "Jogos e\ndecisão" }
  ];

  var TRAILS = [
    { id: "basico",  label: "Primeiro contato" },
    { id: "ajuste",  label: "Ajustar modelos a dados" },
    { id: "acaso",   label: "Do acaso às distribuições" },
    { id: "redes",   label: "Redes e ranking" },
    { id: "decisao", label: "Decisão estratégica" }
  ];

  // href: null  =>  "em breve"
  var NODES = [
    { id: "reglin", lane: "reg", col: 0, label: "Regressão\nlinear", href: "paginas/regressao-linear.html", trails: ["basico", "ajuste"],
      desc: "Estimar y a partir de x: o erro, a soma dos erros ao quadrado, a média como melhor modelo de um parâmetro, a reta de mínimos quadrados e o R². Com demo e Python." },
    { id: "corr", lane: "reg", col: 1, label: "Correlação não é\ncausalidade", href: "paginas/correlacao-causalidade.html", trails: ["ajuste"],
      desc: "R² alto sem causa (sorvete e afogamento) e R² baixo com relação forte (y = x²)." },
    { id: "prev", lane: "reg", col: 2, label: "Previsão e\nextrapolação", href: null, trails: ["ajuste"],
      desc: "Prever dentro e fora da faixa dos dados, e por que a segunda coisa é mais arriscada." },

    { id: "malthus", lane: "cresc", col: 1, label: "Malthus e o modelo\nexponencial", href: "paginas/malthus.html", trails: ["basico", "ajuste"],
      desc: "Crescimento proporcional à população: a progressão geométrica e a equação de diferenças." },
    { id: "expreg", lane: "cresc", col: 2, label: "Regressão\nexponencial", href: null, trails: ["ajuste"],
      desc: "Ajustar a exponencial pela regressão linear nos logaritmos, e o que se perde ao fazer isso." },
    { id: "logist", lane: "cresc", col: 3, label: "Modelo\nlogístico", href: null, trails: ["ajuste"],
      desc: "Crescimento com capacidade limite e ajuste de parâmetros por mínimos quadrados." },
    { id: "contagio", lane: "cresc", col: 4, label: "Contágio como\nmodelo logístico", href: null, trails: ["redes"],
      desc: "A epidemia de piolhos: suscetíveis, infectados, a chance de contágio e de tratamento, em equação de diferenças." },

    { id: "soma", lane: "dist", col: 0, label: "Soma de eventos\nindependentes", href: null, trails: ["basico", "acaso"],
      desc: "Lançar moedas e somar: o histograma que nasce, a binomial." },
    { id: "normal", lane: "dist", col: 1, label: "Normal e Teorema\nCentral do Limite", href: null, trails: ["basico", "acaso"],
      desc: "A curva em sino, a regra 68-95-99,7 e escores padrão. Usar a normal para analisar dados." },
    { id: "raros", lane: "dist", col: 2, label: "Eventos raros\ne caudas", href: null, trails: ["acaso"],
      desc: "Um dia que a normal diz que nunca acontece (Dow Jones) e a cautela com modelos de cauda curta." },
    { id: "pareto", lane: "dist", col: 3, label: "Lei de potência\n(Pareto)", href: null, trails: ["acaso", "ajuste"],
      desc: "Renda, links, cidades, palavras: histogramas que seguem y = b·x^a. Ajuste por regressão em log-log." },
    { id: "ricos", lane: "dist", col: 4, label: "Os ricos ficam\nmais ricos", href: null, trails: ["acaso"],
      desc: "Um modelo dinâmico estilizado de renda que gera uma lei de potência, e a ideia de feedback positivo." },

    { id: "grafos", lane: "redes", col: 0, label: "Redes e matriz\nde adjacências", href: null, trails: ["basico", "redes"],
      desc: "Nós, arestas, lista de arestas, matriz de adjacências, redes orientadas e com pesos." },
    { id: "aleat", lane: "redes", col: 1, label: "Grafos\naleatórios", href: null, trails: ["redes"],
      desc: "O modelo de Erdős–Rényi, componente gigante e distribuição de graus." },
    { id: "anex", lane: "redes", col: 2, label: "Anexação\npreferencial", href: null, trails: ["redes", "acaso"],
      desc: "Redes que crescem com os ricos ficando mais ricos, e o histograma de graus em lei de potência." },
    { id: "markov", lane: "redes", col: 3, label: "Cadeias de\nMarkov", href: null, trails: ["redes"],
      desc: "A matriz de transição, o estado depois de t passos e o estado estacionário (autovetor)." },
    { id: "pagerank", lane: "redes", col: 4, label: "PageRank", href: null, trails: ["redes"],
      desc: "Ranquear nós de uma rede usando autovalores e autovetores, como o Google fez com páginas web." },

    { id: "formas", lane: "jogos", col: 0, label: "Jogos: forma\nnormal e extensiva", href: null, trails: ["decisao"],
      desc: "Jogadores, estratégias, ganhos; tabelas e árvores de decisão." },
    { id: "nash", lane: "jogos", col: 1, label: "Equilíbrio\nde Nash", href: null, trails: ["decisao"],
      desc: "Estratégias das quais ninguém quer se desviar sozinho." },
    { id: "cento", lane: "jogos", col: 2, label: "Centopeia e\nindução retroativa", href: null, trails: ["decisao"],
      desc: "Jogos sequenciais e o que a razão diz que deveria acontecer." },
    { id: "ficticio", lane: "jogos", col: 3, label: "Fictitious play", href: null, trails: ["decisao", "redes"],
      desc: "Aprender a jogar repetindo o jogo e respondendo à frequência observada do adversário." }
  ];

  var EDGES = [
    ["reglin", "corr"], ["corr", "prev"],
    ["reglin", "malthus"], ["malthus", "expreg"], ["expreg", "logist"], ["logist", "contagio"],
    ["soma", "normal"], ["normal", "raros"], ["normal", "pareto"], ["reglin", "pareto"], ["pareto", "ricos"],
    ["grafos", "aleat"], ["aleat", "anex"], ["grafos", "markov"], ["markov", "pagerank"],
    ["ricos", "anex"], ["contagio", "aleat"],
    ["formas", "nash"], ["nash", "cento"], ["cento", "ficticio"]
  ];

  // geometria
  var G = { nodeW: 158, nodeH: 44, colStep: 208, laneH: 88, rowStep: 56, padLeft: 150, padTop: 14, padRight: 14, padBottom: 14 };

  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }

  function layout() {
    var y = G.padTop, lanes = {}, cols = 0;
    LANES.forEach(function (l) {
      var rows = 1;
      NODES.forEach(function (n) { if (n.lane === l.id) rows = Math.max(rows, (n.row || 0) + 1); });
      var h = G.laneH + (rows - 1) * G.rowStep;
      lanes[l.id] = { y: y, h: h, rows: rows, label: l.label };
      y += h;
    });
    NODES.forEach(function (n) { cols = Math.max(cols, n.col + 1); });
    var pos = {};
    NODES.forEach(function (n) {
      var L = lanes[n.lane];
      var cy = L.y + G.laneH / 2 + (n.row || 0) * G.rowStep;
      pos[n.id] = { x: G.padLeft + n.col * G.colStep, y: cy - G.nodeH / 2, cy: cy };
    });
    return { lanes: lanes, pos: pos, width: G.padLeft + (cols - 1) * G.colStep + G.nodeW + G.padRight, height: y + G.padBottom };
  }

  function byId(id) { for (var i = 0; i < NODES.length; i++) if (NODES[i].id === id) return NODES[i]; return null; }

  /* trilha: "all" ou id; devolve SVG como texto */
  function renderSVG(trail) {
    var L = layout(), out = [];
    var inTrail = function (n) { return trail === "all" || n.trails.indexOf(trail) >= 0; };
    out.push('<svg class="map" viewBox="0 0 ' + L.width + " " + L.height + '" width="' + L.width + '" height="' + L.height + '" xmlns="http://www.w3.org/2000/svg" role="group" aria-label="Mapa de conceitos">');
    out.push('<defs><marker id="seta" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L9,5 L0,9 z" class="seta"/></marker></defs>');

    // raias
    LANES.forEach(function (l, i) {
      var a = L.lanes[l.id];
      out.push('<rect class="lane' + (i % 2 ? " alt" : "") + '" x="0" y="' + a.y + '" width="' + L.width + '" height="' + a.h + '"/>');
      var lines = l.label.split("\n");
      lines.forEach(function (t, k) {
        out.push('<text class="lane-label" x="14" y="' + (a.y + G.laneH / 2 + (k - (lines.length - 1) / 2) * 17 + 5) + '">' + esc(t) + "</text>");
      });
    });

    // setas
    EDGES.forEach(function (e) {
      var A = L.pos[e[0]], B = L.pos[e[1]], na = byId(e[0]), nb = byId(e[1]);
      var x1 = A.x + G.nodeW, y1 = A.cy, x2 = B.x - 2, y2 = B.cy, dx = (x2 - x1) / 2;
      var on = inTrail(na) && inTrail(nb);
      out.push('<path class="edge' + (on ? "" : " dim") + '" d="M' + x1 + "," + y1 + " C" + (x1 + dx) + "," + y1 + " " + (x2 - dx) + "," + y2 + " " + x2 + "," + y2 + '" marker-end="url(#seta)"/>');
    });

    // nós
    NODES.forEach(function (n) {
      var p = L.pos[n.id], ok = !!n.href, lines = n.label.split("\n");
      var cls = "node " + (ok ? "ok" : "soon") + (inTrail(n) ? "" : " dim");
      var inner = '<rect x="' + p.x + '" y="' + p.y + '" width="' + G.nodeW + '" height="' + G.nodeH + '" rx="6"/>';
      lines.forEach(function (t, k) {
        inner += '<text x="' + (p.x + G.nodeW / 2) + '" y="' + (p.cy + (k - (lines.length - 1) / 2) * 16 + 5) + '" text-anchor="middle">' + esc(t) + "</text>";
      });
      var label = lines.join(" ") + (ok ? "" : " (em breve)");
      if (ok) out.push('<a class="' + cls + '" href="' + esc(n.href) + '" data-id="' + n.id + '" aria-label="' + esc(label) + '">' + inner + "</a>");
      else out.push('<g class="' + cls + '" data-id="' + n.id + '" tabindex="0" role="img" aria-label="' + esc(label) + '">' + inner + "</g>");
    });
    out.push("</svg>");
    return out.join("");
  }

  /* ---------- parte que mexe na página (só no navegador) ---------- */
  function mount(opts) {
    var host = document.getElementById(opts.map), chips = document.getElementById(opts.chips),
        info = document.getElementById(opts.info), list = document.getElementById(opts.list);
    var trail = "all";

    function nodesOfTrail(t) {   // ordem topológica simples: por coluna e raia
      return NODES.filter(function (n) { return t === "all" || n.trails.indexOf(t) >= 0; });
    }

    function draw() {
      host.innerHTML = renderSVG(trail);
      chips.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.trail === trail)); });
      // lista textual do percurso (também serve de alternativa ao desenho)
      list.textContent = "";
      var t = TRAILS.filter(function (x) { return x.id === trail; })[0];
      if (t) {
        var h = document.createElement("p"); h.className = "trail-title"; h.textContent = "Percurso: " + t.label; list.appendChild(h);
        var ol = document.createElement("ol");
        nodesOfTrail(trail).slice().sort(function (a, b) { return a.col - b.col; }).forEach(function (n) {
          var li = document.createElement("li"), name = n.label.replace(/\n/g, " ");
          if (n.href) { var a = document.createElement("a"); a.href = n.href; a.textContent = name; li.appendChild(a); }
          else { li.textContent = name + " "; var s = document.createElement("span"); s.className = "soon"; s.textContent = "(em breve)"; li.appendChild(s); }
          ol.appendChild(li);
        });
        list.appendChild(ol);
      }
    }

    function describe(el) {
      var g = el && el.closest && el.closest("[data-id]");
      if (!g) return;
      var n = byId(g.getAttribute("data-id"));
      info.textContent = n.label.replace(/\n/g, " ") + " — " + n.desc + (n.href ? "" : " (página em breve)");
    }
    host.addEventListener("mouseover", function (e) { describe(e.target); });
    host.addEventListener("focusin", function (e) { describe(e.target); });

    var bAll = document.createElement("button");
    bAll.type = "button"; bAll.dataset.trail = "all"; bAll.textContent = "Tudo";
    chips.appendChild(bAll);
    TRAILS.forEach(function (t) {
      var b = document.createElement("button"); b.type = "button"; b.dataset.trail = t.id; b.textContent = t.label; chips.appendChild(b);
    });
    chips.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      trail = b.dataset.trail; draw();
    });
    draw();
  }

  return { LANES: LANES, TRAILS: TRAILS, NODES: NODES, EDGES: EDGES, G: G, layout: layout, renderSVG: renderSVG, mount: mount };
});
