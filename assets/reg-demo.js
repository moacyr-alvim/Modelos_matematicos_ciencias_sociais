/* Demo da regressão linear.  Depende de reg-core.js.  Uso (no fim da página):
 *
 *     RegDemo.montar("rm", "media");   // modelo da média: um parâmetro m
 *     RegDemo.montar("rr", "reta");    // modelo da reta: parâmetros a e b
 *
 * O primeiro argumento é o prefixo dos ids (veja a página): <prefixo>-m, -a, -d, -dados, -seq, -readout...
 * Esquerda: os dados, o modelo, os erros (segmentos) e os erros ao quadrado (quadrados, área = e²).
 * Direita: a SEQ como função do parâmetro. É uma parábola, e o vértice é o ótimo.
 *
 * No modo "reta" o controle de b é medido a partir de b*(a), o melhor b para aquele a (d = b − b*(a)):
 * anos ~ 2000 fazem a e b se compensarem tanto que um controle direto de b seria impossível de acertar.
 */
(function () {
  "use strict";
  var R = window.RegCore;
  if (!R) return;
  var X = R.VIDA.x, Y = R.VIDA.y, FIT = R.ajuste(X, Y), YM = FIT.ym;
  var X0 = 1930, X1 = 2030, Y0 = 30, Y1 = 90, DMAX = 20, M0 = 30, M1 = 90;

  function fmt(n, d) { return n.toFixed(d == null ? 2 : d).replace(".", ",").replace("-", "−"); }
  function css(n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); }
  function colors() { return { ink: css("--ink"), soft: css("--ink-soft"), rule: css("--rule"), acento: css("--acento"), alerta: css("--alerta"), ok: css("--ok"), paper: css("--paper") }; }
  function setup(canvas) {
    var dpr = window.devicePixelRatio || 1, w = canvas.clientWidth, h = canvas.clientHeight;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
    var ctx = canvas.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
    return { ctx: ctx, w: w, h: h };
  }
  function alpha(hex, a) {
    hex = (hex || "").replace("#", ""); if (hex.length === 3) hex = hex.replace(/./g, "$&$&");
    var n = [0, 2, 4].map(function (i) { return parseInt(hex.substr(i, 2), 16); });
    return n.some(isNaN) ? "rgba(120,120,120," + a + ")" : "rgba(" + n.join(",") + "," + a + ")";
  }
  /* passo "redondo" para os rótulos do eixo y */
  function passo(max, alvo) {
    var bruto = max / alvo, p = Math.pow(10, Math.floor(Math.log(bruto) / Math.LN10)), f = bruto / p;
    return (f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10) * p;
  }

  function montar(pre, modo) {
    var $ = function (s) { return document.getElementById(pre + "-" + s); };
    var root = $("demo") || document.getElementById("demo-" + pre);
    var cD = $("dados"), cS = $("seq"), read = $("readout");
    if (!cD || !cS || !read) return;
    var rM = $("m"), oM = $("mv"), rA = $("a"), oA = $("av"), rDd = $("d"), oD = $("dv"), bOt = $("otimo"), bB = $("b"), cbMedia = $("media");
    var reta = modo === "reta";

    function estado() {
      if (!reta) return { m: parseFloat(rM.value) };
      var a = parseFloat(rA.value), d = parseFloat(rDd.value), bs = R.bOtimo(X, Y, a);
      return { a: a, d: d, bs: bs, b: bs + d };
    }

    function eixos(S, l, tp, w, h, col, Xf, Yf, xt, yt, xl, yl, fy) {
      var ctx = S.ctx;
      ctx.font = "12px sans-serif"; ctx.strokeStyle = col.rule; ctx.fillStyle = col.soft; ctx.lineWidth = 1;
      ctx.textAlign = "center"; ctx.textBaseline = "top";
      xt.forEach(function (v) { var px = Math.round(Xf(v)) + 0.5; ctx.beginPath(); ctx.moveTo(px, tp); ctx.lineTo(px, tp + h); ctx.stroke(); ctx.fillText(fy ? fy(v, "x") : String(v), px, tp + h + 6); });
      ctx.textAlign = "right"; ctx.textBaseline = "middle";
      yt.forEach(function (v) { var py = Math.round(Yf(v)) + 0.5; ctx.beginPath(); ctx.moveTo(l, py); ctx.lineTo(l + w, py); ctx.stroke(); ctx.fillText(fy ? fy(v, "y") : String(v), l - 6, py); });
      ctx.fillStyle = col.ink; ctx.textAlign = "right"; ctx.textBaseline = "bottom"; ctx.fillText(xl, S.w - 10, S.h - 1);
      ctx.textAlign = "left"; ctx.textBaseline = "top"; ctx.fillText(yl, l + 6, 0);
    }

    function desenhaDados(st, col) {
      var S = setup(cD), ctx = S.ctx, l = 40, r = 12, tp = 16, b = 34, w = S.w - l - r, h = S.h - tp - b;
      var Xf = function (x) { return l + (x - X0) / (X1 - X0) * w; }, Yf = function (y) { return tp + (1 - (y - Y0) / (Y1 - Y0)) * h; };
      var ys = [], i; for (i = 30; i <= 90; i += 10) ys.push(i);
      eixos(S, l, tp, w, h, col, Xf, Yf, [1940, 1960, 1980, 2000, 2020], ys, "ano", "anos de vida");
      var yhat = function (x) { return reta ? st.a * x + st.b : st.m; };
      ctx.save(); ctx.beginPath(); ctx.rect(l, tp - 2, w, h + 4); ctx.clip();
      // a média, como referência, quando estamos olhando a reta
      if (reta && cbMedia && cbMedia.checked) {
        ctx.strokeStyle = col.soft; ctx.lineWidth = 1.5; ctx.setLineDash([6, 4]); ctx.beginPath(); ctx.moveTo(Xf(X0), Yf(YM)); ctx.lineTo(Xf(X1), Yf(YM)); ctx.stroke(); ctx.setLineDash([]);
      }
      // erros: segmento e quadrado (lado = tamanho do erro em pixels, então área ∝ e²)
      for (i = 0; i < X.length; i++) {
        var px = Xf(X[i]), py = Yf(Y[i]), ph = Yf(yhat(X[i])), lado = Math.abs(py - ph);
        if (lado > 0.5) {
          ctx.fillStyle = alpha(col.alerta, 0.16); ctx.strokeStyle = alpha(col.alerta, 0.7); ctx.lineWidth = 1;
          ctx.fillRect(px, Math.min(py, ph), lado, lado); ctx.strokeRect(px + 0.5, Math.min(py, ph) + 0.5, lado, lado);
          ctx.strokeStyle = col.alerta; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, ph); ctx.stroke();
        }
      }
      // o modelo
      ctx.strokeStyle = col.acento; ctx.lineWidth = 2.6; ctx.beginPath();
      ctx.moveTo(Xf(X0), Yf(yhat(X0))); ctx.lineTo(Xf(X1), Yf(yhat(X1))); ctx.stroke();
      // estimativas (pontos sobre o modelo) e observações
      ctx.fillStyle = col.acento; for (i = 0; i < X.length; i++) { ctx.beginPath(); ctx.arc(Xf(X[i]), Yf(yhat(X[i])), 3.2, 0, 6.2832); ctx.fill(); }
      ctx.fillStyle = col.ink; for (i = 0; i < X.length; i++) { ctx.beginPath(); ctx.arc(Xf(X[i]), Yf(Y[i]), 4.6, 0, 6.2832); ctx.fill(); }
      // as duas perguntas da abertura da seção: 1965 e 82 anos
      if (reta) {
        var y65 = R.prever(st.a, st.b, 1965), x82 = R.xPara(st.a, st.b, 82);
        ctx.strokeStyle = col.ok; ctx.fillStyle = col.ok; ctx.lineWidth = 1.2; ctx.setLineDash([2, 4]);
        ctx.beginPath(); ctx.moveTo(Xf(1965), tp + h); ctx.lineTo(Xf(1965), Yf(y65)); ctx.stroke();
        if (isFinite(x82) && x82 >= X0 && x82 <= X1) { ctx.beginPath(); ctx.moveTo(l, Yf(82)); ctx.lineTo(Xf(x82), Yf(82)); ctx.lineTo(Xf(x82), tp + h); ctx.stroke(); }
        ctx.setLineDash([]);
        ctx.beginPath(); ctx.arc(Xf(1965), Yf(y65), 4, 0, 6.2832); ctx.fill();
        if (isFinite(x82) && x82 >= X0 && x82 <= X1) { ctx.beginPath(); ctx.arc(Xf(x82), Yf(82), 4, 0, 6.2832); ctx.fill(); }
      }
      ctx.restore();
    }

    function desenhaSEQ(st, col) {
      var S = setup(cS), ctx = S.ctx, l = 56, r = 12, tp = 16, b = 34, w = S.w - l - r, h = S.h - tp - b;
      var p, t0, t1, t, tv, rotulo;
      if (reta) { p = R.parabolaB(X, Y, st.a); tv = st.bs; t0 = tv - DMAX; t1 = tv + DMAX; t = st.b; rotulo = "b"; }
      else { p = R.parabolaM(Y); tv = YM; t0 = M0; t1 = M1; t = st.m; rotulo = "m"; }
      var ymax = Math.max(R.valor(p, t0), R.valor(p, t1), R.valor(p, t) * 1.02), pas = passo(ymax, 4);
      ymax = Math.ceil(ymax / pas) * pas;
      var Xf = function (v) { return l + (v - t0) / (t1 - t0) * w; }, Yf = function (v) { return tp + (1 - v / ymax) * h; };
      var yt = []; for (var v = 0; v <= ymax + 1e-9; v += pas) yt.push(v);
      var passoX = reta ? 10 : 10, xt = [];
      for (var q = Math.ceil(t0 / passoX) * passoX; q <= t1; q += passoX) xt.push(q);
      eixos(S, l, tp, w, h, col, Xf, Yf, xt, yt, rotulo, "SEQ", function (val, eixo) { return eixo === "x" ? fmt(val, reta ? 0 : 0) : fmt(val, 0); });
      ctx.save(); ctx.beginPath(); ctx.rect(l, tp - 2, w, h + 4); ctx.clip();
      ctx.strokeStyle = col.acento; ctx.lineWidth = 2.6; ctx.beginPath();
      for (var k = 0; k <= 160; k++) { var tt = t0 + (t1 - t0) * k / 160, pxx = Xf(tt), pyy = Yf(R.valor(p, tt)); if (k === 0) ctx.moveTo(pxx, pyy); else ctx.lineTo(pxx, pyy); }
      ctx.stroke();
      // o vértice (mínimo) e o ponto atual
      ctx.strokeStyle = col.ok; ctx.fillStyle = col.ok; ctx.lineWidth = 1.2; ctx.setLineDash([3, 4]);
      ctx.beginPath(); ctx.moveTo(Xf(tv), Yf(R.valor(p, tv))); ctx.lineTo(Xf(tv), tp + h); ctx.stroke(); ctx.setLineDash([]);
      ctx.beginPath(); ctx.arc(Xf(tv), Yf(R.valor(p, tv)), 5, 0, 6.2832); ctx.fill();
      ctx.strokeStyle = col.alerta; ctx.fillStyle = col.alerta; ctx.setLineDash([3, 4]);
      ctx.beginPath(); ctx.moveTo(Xf(t), Yf(R.valor(p, t))); ctx.lineTo(Xf(t), tp + h); ctx.stroke(); ctx.setLineDash([]);
      ctx.beginPath(); ctx.arc(Xf(t), Yf(R.valor(p, t)), 5, 0, 6.2832); ctx.fill();
      ctx.restore();
    }

    function leitura(st) {
      var n = Y.length, out = [];
      if (!reta) {
        var seq = R.seqMedia(Y, st.m), vert = R.valor(R.parabolaM(Y), YM);
        out.push("<span>m = <b>" + fmt(st.m) + "</b></span>");
        out.push("<span>SEQ = <b>" + fmt(seq) + "</b></span>");
        out.push("<span>vértice: m* = ȳ = <b>" + fmt(YM) + "</b>, com SEQ mínima = <b>" + fmt(vert) + "</b></span>");
        out.push("<span>variância = SEQ mínima / n = <b>" + fmt(vert / n) + "</b> · desvio padrão = <b>" + fmt(Math.sqrt(vert / n)) + "</b></span>");
        out.push("<span>soma dos erros: <b>" + fmt(Y.reduce(function (s, v) { return s + (v - st.m); }, 0)) + "</b></span>");
      } else {
        var s = R.seqReta(X, Y, st.a, st.b), r2 = R.r2(FIT.seqm, s), y65 = R.prever(st.a, st.b, 1965), x82 = R.xPara(st.a, st.b, 82);
        out.push("<span>a = <b>" + fmt(st.a, 4) + "</b>, b = <b>" + fmt(st.b) + "</b></span>");
        out.push("<span>SEQ = <b>" + fmt(s) + "</b> (média: " + fmt(FIT.seqm) + ")</span>");
        out.push("<span>R² = <b>" + fmt(r2, 4) + "</b>" + (r2 < 0 ? " — pior que usar só a média" : "") + "</span>");
        out.push("<span>ótimo: a* = <b>" + fmt(FIT.a, 4) + "</b>, b* = <b>" + fmt(FIT.b) + "</b>, SEQ = <b>" + fmt(FIT.seq) + "</b>, R² = <b>" + fmt(FIT.r2, 4) + "</b></span>");
        out.push("<span>com esta reta: 1965 → <b>" + fmt(y65, 1) + "</b> anos · 82 anos em <b>" + (isFinite(x82) ? fmt(x82, 1).replace("−", "−") : "nunca") + "</b></span>");
      }
      read.innerHTML = out.join("");
    }

    function atualiza() {
      var st = estado(), col = colors();
      if (reta) { oA.textContent = fmt(st.a, 3); oD.textContent = (st.d > 0 ? "+" : st.d < 0 ? "" : "") + fmt(st.d, 1); }
      else oM.textContent = fmt(st.m, 1);
      desenhaDados(st, col); desenhaSEQ(st, col); leitura(st);
    }

    [rM, rA, rDd, cbMedia].forEach(function (el) { if (el) { el.addEventListener("input", atualiza); el.addEventListener("change", atualiza); } });
    if (bOt) bOt.addEventListener("click", function () {
      if (reta) { rA.value = String(Math.round(FIT.a * 1000) / 1000); rDd.value = "0"; } else rM.value = String(Math.round(YM * 10) / 10);
      atualiza();
    });
    if (bB) bB.addEventListener("click", function () { rDd.value = "0"; atualiza(); });
    window.addEventListener("resize", atualiza);
    document.addEventListener("themechange", atualiza);
    atualiza();
  }

  window.RegDemo = { montar: montar };
})();
