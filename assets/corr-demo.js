/* Demos da página "Correlação não é causalidade".  Dependem de corr-core.js.
 *
 *  CorrDemo.montarFator("cf")       ids: demo-cf, cf-alfa/-alfav, cf-beta/-betav, cf-gama/-gamav, cf-ruido/-ruidov,
 *                                        cf-cor (caixa), cf-retas (caixa), cf-novo, cf-volta (botões),
 *                                        cf-dispersao, cf-ano (canvas), cf-readout
 *  CorrDemo.montarCaminhadas("cw")  ids: demo-cw, cw-novo, cw-mil (botões), cw-dif (caixa),
 *                                        cw-serie, cw-disp (canvas), cw-readout
 */
(function () {
  "use strict";
  var C = window.CorrCore;
  if (!C) return;

  function fmt(n, d) { return n.toFixed(d == null ? 2 : d).replace(".", ",").replace("-", "−"); }
  function pct(x) { return Math.round(100 * x) + "%"; }
  function css(n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); }
  function colors() { return { ink: css("--ink"), soft: css("--ink-soft"), rule: css("--rule"), acento: css("--acento"), alerta: css("--alerta"), ok: css("--ok") }; }
  function setup(canvas) {
    var dpr = window.devicePixelRatio || 1, w = canvas.clientWidth, h = canvas.clientHeight;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
    var ctx = canvas.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
    return { ctx: ctx, w: w, h: h };
  }
  function limites(v, folga) {
    var lo = Math.min.apply(null, v), hi = Math.max.apply(null, v), f = (hi - lo) * (folga == null ? 0.06 : folga) || 1;
    return [lo - f, hi + f];
  }
  function eixos(ctx, col, L, T, W, H, xl, yl, xn, yn) {
    ctx.strokeStyle = col.rule; ctx.fillStyle = col.soft; ctx.lineWidth = 1; ctx.font = "12px sans-serif";
    ctx.strokeRect(L + 0.5, T + 0.5, W, H);
    ctx.textAlign = "center"; ctx.textBaseline = "top"; ctx.fillText(xn, L + W / 2, T + H + 8);
    ctx.save(); ctx.translate(12, T + H / 2); ctx.rotate(-Math.PI / 2); ctx.textBaseline = "top"; ctx.fillText(yn, 0, 0); ctx.restore();
  }
  function corFaixa(g, k) { var h = 215 - 215 * (g / Math.max(1, k - 1)) + (g === k - 1 ? 0 : 0); return "hsl(" + Math.round(h) + ",70%,48%)"; }
  function media_movel(v, janela) {
    var out = [], h = Math.floor(janela / 2);
    for (var i = 0; i < v.length; i++) { var a = Math.max(0, i - h), b = Math.min(v.length - 1, i + h), s = 0; for (var j = a; j <= b; j++) s += v[j]; out.push(s / (b - a + 1)); }
    return out;
  }
  function zscore(v) { var m = C.media(v), s = Math.sqrt(C.media(v.map(function (x) { return (x - m) * (x - m); }))) || 1; return v.map(function (x) { return (x - m) / s; }); }

  /* ===================== (A) o fator comum ===================== */
  function montarFator(pre) {
    var $ = function (s) { return document.getElementById(pre + "-" + s); };
    var cD = $("dispersao"), cA = $("ano"), read = $("readout");
    if (!cD || !cA || !read) return;
    var sl = { alfa: $("alfa"), beta: $("beta"), gama: $("gama"), ruido: $("ruido") };
    var out = { alfa: $("alfav"), beta: $("betav"), gama: $("gamav"), ruido: $("ruidov") };
    var cbCor = $("cor"), cbRetas = $("retas"), bNovo = $("novo"), bVolta = $("volta");
    var K = 6, semente = C.PADRAO_A.semente;

    function params() { return { alfa: +sl.alfa.value, beta: +sl.beta.value, gama: +sl.gama.value, ruido: +sl.ruido.value, semente: semente }; }

    function atualiza() {
      var p = params(), d = C.gerarFatorComum(p), col = colors();
      out.alfa.textContent = fmt(p.alfa, 1); out.beta.textContent = fmt(p.beta, 2); out.gama.textContent = fmt(p.gama, 2); out.ruido.textContent = fmt(p.ruido, 1);
      var f = C.faixas(d.T, K);
      /* dispersão: sorvetes (x) por afogamentos (y) */
      var S = setup(cD), ctx = S.ctx, L = 40, Tp = 12, W = S.w - L - 14, H = S.h - Tp - 40;
      var lx = limites(d.S), ly = limites(d.A);
      var X = function (v) { return L + (v - lx[0]) / (lx[1] - lx[0]) * W; }, Y = function (v) { return Tp + (1 - (v - ly[0]) / (ly[1] - ly[0])) * H; };
      eixos(ctx, col, L, Tp, W, H, lx, ly, "sorvetes vendidos no dia", "afogamentos no dia");
      var colorir = cbCor.checked;
      for (var i = 0; i < d.S.length; i++) {
        ctx.fillStyle = colorir ? corFaixa(f[i], K) : col.soft; ctx.globalAlpha = 0.65;
        ctx.beginPath(); ctx.arc(X(d.S[i]), Y(d.A[i]), 2.6, 0, 6.2832); ctx.fill();
      }
      ctx.globalAlpha = 1;
      var tot = C.reta(d.S, d.A);
      ctx.save(); ctx.beginPath(); ctx.rect(L, Tp, W, H); ctx.clip();
      ctx.strokeStyle = col.ink; ctx.lineWidth = 2.2; ctx.setLineDash([7, 5]);
      ctx.beginPath(); ctx.moveTo(X(lx[0]), Y(tot.a * lx[0] + tot.b)); ctx.lineTo(X(lx[1]), Y(tot.a * lx[1] + tot.b)); ctx.stroke(); ctx.setLineDash([]);
      var inc = C.inclinacoesPorFaixa(d.S, d.A, f, K);
      if (cbRetas.checked) {
        for (var g = 0; g < K; g++) {
          var xs = []; for (var j = 0; j < d.S.length; j++) if (f[j] === g) xs.push(d.S[j]);
          var a = Math.min.apply(null, xs), b = Math.max.apply(null, xs);
          ctx.strokeStyle = colorir ? corFaixa(g, K) : col.acento; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(X(a), Y(inc[g].a * a + inc[g].b)); ctx.lineTo(X(b), Y(inc[g].a * b + inc[g].b)); ctx.stroke();
        }
      }
      ctx.restore();

      /* o ano: temperatura, sorvetes e afogamentos (médias de 7 dias, em unidades padronizadas) */
      var S2 = setup(cA), c2 = S2.ctx, L2 = 40, T2 = 12, W2 = S2.w - L2 - 14, H2 = S2.h - T2 - 40;
      eixos(c2, col, L2, T2, W2, H2, null, null, "dia do ano", "padronizado (média móvel de 7 dias)");
      var series = [[d.T, col.alerta], [d.S, col.acento], [d.A, col.ok]].map(function (par) { return [media_movel(zscore(par[0]), 7), par[1]]; });
      var allv = []; series.forEach(function (s) { allv = allv.concat(s[0]); });
      var ly2 = limites(allv, 0.08);
      var Xa = function (k) { return L2 + k / (d.T.length - 1) * W2; }, Ya = function (v) { return T2 + (1 - (v - ly2[0]) / (ly2[1] - ly2[0])) * H2; };
      series.forEach(function (s, idx) {
        c2.strokeStyle = s[1]; c2.lineWidth = idx === 0 ? 3 : 1.8; if (idx === 0) c2.setLineDash([]);
        c2.beginPath(); s[0].forEach(function (v, k) { if (k === 0) c2.moveTo(Xa(k), Ya(v)); else c2.lineTo(Xa(k), Ya(v)); }); c2.stroke();
      });
      c2.font = "12px sans-serif"; c2.textAlign = "left"; c2.textBaseline = "top";
      c2.fillStyle = col.alerta; c2.fillText("temperatura", L2 + 6, T2 + 4);
      c2.fillStyle = col.acento; c2.fillText("sorvetes", L2 + 92, T2 + 4);
      c2.fillStyle = col.ok; c2.fillText("afogamentos", L2 + 150, T2 + 4);

      /* leitura */
      var r = C.corr(d.S, d.A), rp = C.parcial(d.S, d.A, d.T), mi = C.media(inc.map(function (q) { return q.a; }));
      read.innerHTML =
        "<span>correlação sorvetes × afogamentos: <b>" + fmt(r, 2) + "</b> (R² = <b>" + fmt(r * r, 2) + "</b>)</span>" +
        "<span>controlando a temperatura: <b>" + fmt(rp, 2) + "</b></span>" +
        "<span>inclinação da reta (tracejada): <b>" + fmt(tot.a, 3) + "</b></span>" +
        "<span>inclinação média dentro das faixas de temperatura: <b>" + fmt(mi, 3) + "</b></span>";
    }

    ["alfa", "beta", "gama", "ruido"].forEach(function (k) { sl[k].addEventListener("input", atualiza); });
    cbCor.addEventListener("change", atualiza); cbRetas.addEventListener("change", atualiza);
    if (bNovo) bNovo.addEventListener("click", function () { semente += 1; atualiza(); });
    if (bVolta) bVolta.addEventListener("click", function () { sl.alfa.value = "2"; sl.beta.value = "0.3"; sl.gama.value = "0"; sl.ruido.value = "1"; semente = C.PADRAO_A.semente; atualiza(); });
    window.addEventListener("resize", atualiza); document.addEventListener("themechange", atualiza);
    atualiza();
  }

  /* ===================== (B) caminhadas aleatórias ===================== */
  function montarCaminhadas(pre) {
    var $ = function (s) { return document.getElementById(pre + "-" + s); };
    var cS = $("serie"), cD = $("disp"), read = $("readout"), cbDif = $("dif"), bNovo = $("novo"), bMil = $("mil");
    if (!cS || !cD || !read) return;
    var N = 50, semente = 3, extra = "";

    function atualiza() {
      var col = colors(), par = C.gerarPar(semente, N), dif = cbDif.checked;
      var X = dif ? C.variacoes(par.X) : par.X, Y = dif ? C.variacoes(par.Y) : par.Y;
      var S = setup(cS), ctx = S.ctx, L = 40, T = 12, W = S.w - L - 14, H = S.h - T - 40;
      eixos(ctx, col, L, T, W, H, null, null, dif ? "passo (variação)" : "passo", dif ? "variação" : "valor");
      var ly = limites(X.concat(Y));
      var Xs = function (k) { return L + k / (X.length - 1) * W; }, Ys = function (v) { return T + (1 - (v - ly[0]) / (ly[1] - ly[0])) * H; };
      [[X, col.acento], [Y, col.alerta]].forEach(function (s) {
        ctx.strokeStyle = s[1]; ctx.lineWidth = 2; ctx.beginPath();
        s[0].forEach(function (v, k) { if (k === 0) ctx.moveTo(Xs(k), Ys(v)); else ctx.lineTo(Xs(k), Ys(v)); }); ctx.stroke();
      });
      ctx.font = "12px sans-serif"; ctx.textAlign = "left"; ctx.textBaseline = "top";
      ctx.fillStyle = col.acento; ctx.fillText("série X", L + 6, T + 4); ctx.fillStyle = col.alerta; ctx.fillText("série Y", L + 66, T + 4);

      var S2 = setup(cD), c2 = S2.ctx, L2 = 40, T2 = 12, W2 = S2.w - L2 - 14, H2 = S2.h - T2 - 40;
      eixos(c2, col, L2, T2, W2, H2, null, null, "X", "Y");
      var lx = limites(X), ly2 = limites(Y);
      var Xd = function (v) { return L2 + (v - lx[0]) / (lx[1] - lx[0]) * W2; }, Yd = function (v) { return T2 + (1 - (v - ly2[0]) / (ly2[1] - ly2[0])) * H2; };
      c2.fillStyle = col.soft; c2.globalAlpha = 0.8;
      for (var i = 0; i < X.length; i++) { c2.beginPath(); c2.arc(Xd(X[i]), Yd(Y[i]), 3, 0, 6.2832); c2.fill(); }
      c2.globalAlpha = 1;
      var rt = C.reta(X, Y);
      c2.save(); c2.beginPath(); c2.rect(L2, T2, W2, H2); c2.clip();
      c2.strokeStyle = col.ink; c2.lineWidth = 2.2; c2.beginPath(); c2.moveTo(Xd(lx[0]), Yd(rt.a * lx[0] + rt.b)); c2.lineTo(Xd(lx[1]), Yd(rt.a * lx[1] + rt.b)); c2.stroke(); c2.restore();

      var r = C.corr(X, Y);
      read.innerHTML = "<span>este par (" + (dif ? "variações" : "valores") + "): correlação <b>" + fmt(r, 2) + "</b>, R² = <b>" + fmt(r * r, 2) + "</b></span>" + extra;
    }

    bNovo.addEventListener("click", function () { semente += 1; extra = ""; atualiza(); });
    bMil.addEventListener("click", function () {
      var e = C.experimento(1000, N, semente * 7919);
      extra = "<span>em <b>1000</b> pares independentes: nos <b>valores</b>, R² médio <b>" + fmt(e.nivelMedio, 2) + "</b>, R² &gt; 0,25 em <b>" + pct(e.nivel25) + "</b> dos pares e &gt; 0,5 em <b>" + pct(e.nivel50) + "</b>; nas <b>variações</b>, R² médio <b>" + fmt(e.variaMedio, 2) + "</b> e R² &gt; 0,25 em <b>" + pct(e.varia25) + "</b></span>";
      atualiza();
    });
    cbDif.addEventListener("change", atualiza);
    window.addEventListener("resize", atualiza); document.addEventListener("themechange", atualiza);
    atualiza();
  }

  window.CorrDemo = { montarFator: montarFator, montarCaminhadas: montarCaminhadas };
})();
