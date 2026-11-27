/* Núcleo da página de regressão linear.  Sem DOM: roda no navegador e no Node (testes).
 *
 *   modelo da média:  ŷ_i = m              SEQ(m)   = Σ (y_i − m)²   = n m² − 2 m Σy + Σy²    (parábola em m)
 *   modelo da reta:   ŷ_i = a x_i + b      SEQ(a,b) = Σ (y_i − a x_i − b)²
 *     fixado a, SEQ é uma parábola em b com vértice em b*(a) = ȳ − a x̄;
 *     o ótimo global é  a* = (Σxy − ΣxΣy/n) / (Σx² − (Σx)²/n),  b* = ȳ − a* x̄.
 *   R² = (SEQM − SEQ) / SEQM, em que SEQM = SEQ do modelo da média ótimo (m = ȳ).
 *
 * Variância e desvio padrão são os populacionais (divisão por n), como no texto.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.RegCore = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  /* Expectativa de vida ao nascer no Brasil, em anos (IBGE), como no texto do livro. */
  var VIDA = {
    nome: "Expectativa de vida no Brasil (IBGE)",
    x: [1940, 1950, 1960, 1970, 1980, 1991, 1996, 2000, 2010],
    y: [41.53, 45.51, 51.64, 53.46, 62.8, 65.78, 66.9, 70.4, 73.5]
  };

  function soma(v) { var s = 0; for (var i = 0; i < v.length; i++) s += v[i]; return s; }
  function media(v) { return soma(v) / v.length; }

  /* soma dos erros ao quadrado do modelo da média */
  function seqMedia(y, m) { var s = 0; for (var i = 0; i < y.length; i++) { var e = y[i] - m; s += e * e; } return s; }
  /* soma dos erros ao quadrado do modelo da reta */
  function seqReta(x, y, a, b) { var s = 0; for (var i = 0; i < y.length; i++) { var e = y[i] - (a * x[i] + b); s += e * e; } return s; }

  function variancia(y) { return seqMedia(y, media(y)) / y.length; }
  function desvioPadrao(y) { return Math.sqrt(variancia(y)); }

  /* a melhor b para um a dado: o vértice da parábola em b */
  function bOtimo(x, y, a) { return media(y) - a * media(x); }

  /* coeficientes A, B, C de SEQ = A m² + B m + C  (modelo da média) */
  function parabolaM(y) {
    var s2 = 0; for (var i = 0; i < y.length; i++) s2 += y[i] * y[i];
    return { A: y.length, B: -2 * soma(y), C: s2 };
  }
  /* coeficientes de SEQ = A b² + B b + C para a fixado */
  function parabolaB(x, y, a) {
    var n = y.length, sr = 0, sr2 = 0;
    for (var i = 0; i < n; i++) { var r = y[i] - a * x[i]; sr += r; sr2 += r * r; }
    return { A: n, B: -2 * sr, C: sr2 };
  }
  function vertice(p) { return -p.B / (2 * p.A); }
  function valor(p, t) { return (p.A * t + p.B) * t + p.C; }

  /* ajuste de mínimos quadrados (centrando x para não perder precisão com anos ~ 2000) */
  function ajuste(x, y) {
    var n = y.length, xm = media(x), ym = media(y), sxy = 0, sxx = 0;
    for (var i = 0; i < n; i++) { sxy += (x[i] - xm) * (y[i] - ym); sxx += (x[i] - xm) * (x[i] - xm); }
    var a = sxy / sxx, b = ym - a * xm;
    var seq = seqReta(x, y, a, b), seqm = seqMedia(y, ym);
    return { a: a, b: b, seq: seq, seqm: seqm, r2: r2(seqm, seq), xm: xm, ym: ym, n: n };
  }
  function r2(seqm, seq) { return (seqm - seq) / seqm; }

  function prever(a, b, x) { return a * x + b; }
  /* em que x a reta atinge y (NaN se a reta é horizontal) */
  function xPara(a, b, y) { return a === 0 ? NaN : (y - b) / a; }

  return {
    VIDA: VIDA, soma: soma, media: media, seqMedia: seqMedia, seqReta: seqReta, variancia: variancia,
    desvioPadrao: desvioPadrao, bOtimo: bOtimo, parabolaM: parabolaM, parabolaB: parabolaB, vertice: vertice,
    valor: valor, ajuste: ajuste, r2: r2, prever: prever, xPara: xPara
  };
});
