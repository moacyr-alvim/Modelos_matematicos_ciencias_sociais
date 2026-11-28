/* Núcleo da página "Correlação não é causalidade".  Sem DOM: roda no navegador e no Node (testes).
 *
 * Todos os dados são SINTÉTICOS (gerados aqui com um sorteador de semente fixa), para que o mecanismo
 * seja conhecido e controlável.  Duas ideias:
 *
 *  (A) Fator comum (confundidor).  Temperatura T de cada dia; sorvetes S = alfa T + ruído;
 *      afogamentos A = beta T + gama S + ruído.  Com gama = 0 o sorvete NÃO causa nada, e ainda assim
 *      corr(S, A) é alta.  "Controlar T" = tirar de S e de A a parte linear explicada por T (resíduos)
 *      e correlacionar o que sobra: a correlação parcial.
 *
 *  (B) Caminhadas aleatórias independentes.  Duas séries X_t = X_{t-1} + e_t, Y_t = Y_{t-1} + e'_t,
 *      sem nenhuma relação: o R² da regressão de uma na outra é frequentemente alto.  Olhando as
 *      VARIAÇÕES (X_t - X_{t-1}) a ilusão desaparece.
 *
 *  corr(x,y) = Σ(x-x̄)(y-ȳ) / sqrt(Σ(x-x̄)² Σ(y-ȳ)²)   e   R² da reta de y em x = corr².
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.CorrCore = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  /* ---------- sorteador com semente (mulberry32) e normal (Box-Muller) ---------- */
  function sorteador(semente) {
    var a = semente >>> 0;
    function unif() {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    var guardada = null;
    function normal() {
      if (guardada !== null) { var g = guardada; guardada = null; return g; }
      var u = 0, v = 0;
      while (u === 0) u = unif();
      v = unif();
      var r = Math.sqrt(-2 * Math.log(u));
      guardada = r * Math.sin(2 * Math.PI * v);
      return r * Math.cos(2 * Math.PI * v);
    }
    return { unif: unif, normal: normal };
  }

  /* ---------- estatística básica ---------- */
  function media(v) { var s = 0; for (var i = 0; i < v.length; i++) s += v[i]; return s / v.length; }
  function corr(x, y) {
    var mx = media(x), my = media(y), sxy = 0, sxx = 0, syy = 0;
    for (var i = 0; i < x.length; i++) { var dx = x[i] - mx, dy = y[i] - my; sxy += dx * dy; sxx += dx * dx; syy += dy * dy; }
    return sxx === 0 || syy === 0 ? NaN : sxy / Math.sqrt(sxx * syy);
  }
  /* reta de mínimos quadrados de y em x */
  function reta(x, y) {
    var mx = media(x), my = media(y), sxy = 0, sxx = 0;
    for (var i = 0; i < x.length; i++) { sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) * (x[i] - mx); }
    var a = sxx === 0 ? 0 : sxy / sxx;
    return { a: a, b: my - a * mx };
  }
  /* o que sobra de y depois de tirar a parte linear explicada por z */
  function residuos(y, z) {
    var r = reta(z, y);
    return y.map(function (v, i) { return v - (r.a * z[i] + r.b); });
  }
  /* correlação parcial de x e y controlando z */
  function parcial(x, y, z) { return corr(residuos(x, z), residuos(y, z)); }

  /* ---------- (A) o fator comum ---------- */
  var PADRAO_A = { alfa: 2, beta: 0.3, gama: 0, ruido: 1, n: 365, semente: 7 };

  function gerarFatorComum(p) {
    var q = {}; for (var k in PADRAO_A) q[k] = p && p[k] !== undefined ? p[k] : PADRAO_A[k];
    var R = sorteador(q.semente), T = [], S = [], A = [];
    for (var i = 0; i < q.n; i++) {
      var t = 25 + 7 * Math.sin(2 * Math.PI * (i - 80) / q.n) + 2 * R.normal();        /* temperatura (°C) */
      var s = q.alfa * t + 4 * q.ruido * R.normal();                                    /* sorvetes (centenas) */
      var a = q.beta * t + q.gama * s + 1.2 * q.ruido * R.normal();                      /* afogamentos */
      T.push(t); S.push(s); A.push(a);
    }
    return { T: T, S: S, A: A, p: q };
  }

  /* índice da faixa de temperatura (0 = mais frio ... k-1 = mais quente), por quantis */
  function faixas(T, k) {
    var ord = T.map(function (v, i) { return [v, i]; }).sort(function (a, b) { return a[0] - b[0]; });
    var f = new Array(T.length);
    ord.forEach(function (par, pos) { f[par[1]] = Math.min(k - 1, Math.floor(pos * k / T.length)); });
    return f;
  }
  /* inclinação de A em S dentro de cada faixa */
  function inclinacoesPorFaixa(S, A, f, k) {
    var out = [];
    for (var g = 0; g < k; g++) {
      var xs = [], ys = [];
      for (var i = 0; i < S.length; i++) if (f[i] === g) { xs.push(S[i]); ys.push(A[i]); }
      out.push(reta(xs, ys));
    }
    return out;
  }

  /* ---------- (B) caminhadas aleatórias ---------- */
  function caminhada(R, n) { var v = [0]; for (var i = 1; i < n; i++) v.push(v[i - 1] + R.normal()); return v; }
  function variacoes(v) { var d = []; for (var i = 1; i < v.length; i++) d.push(v[i] - v[i - 1]); return d; }

  function gerarPar(semente, n) {
    var R = sorteador(semente), X = caminhada(R, n), Y = caminhada(R, n);
    return { X: X, Y: Y };
  }
  /* sorteia N pares independentes; devolve as frações com R² acima de limiares, nos níveis e nas variações */
  function experimento(N, n, semente) {
    var R = sorteador(semente), nivel = [], varia = [];
    for (var j = 0; j < N; j++) {
      var X = caminhada(R, n), Y = caminhada(R, n);
      var c = corr(X, Y); nivel.push(c * c);
      var d = corr(variacoes(X), variacoes(Y)); varia.push(d * d);
    }
    function frac(v, lim) { var c = 0; for (var i = 0; i < v.length; i++) if (v[i] > lim) c++; return c / v.length; }
    return {
      N: N, n: n,
      nivelMedio: media(nivel), nivel25: frac(nivel, 0.25), nivel50: frac(nivel, 0.5),
      variaMedio: media(varia), varia25: frac(varia, 0.25), varia50: frac(varia, 0.5)
    };
  }

  return {
    sorteador: sorteador, media: media, corr: corr, reta: reta, residuos: residuos, parcial: parcial,
    PADRAO_A: PADRAO_A, gerarFatorComum: gerarFatorComum, faixas: faixas, inclinacoesPorFaixa: inclinacoesPorFaixa,
    caminhada: caminhada, variacoes: variacoes, gerarPar: gerarPar, experimento: experimento
  };
});
