/* Núcleo da página de Malthus.  Sem DOM: roda no navegador e no Node (testes).
 *
 *   população:  P_{t+1} = (1 + r) P_t      explicitamente   P_t = P0 (1 + r)^t     (progressão geométrica)
 *   alimentos:  A_{t+1} = A_t + k          explicitamente   A_t = A0 + k t          (progressão aritmética)
 *   alimento por pessoa:  A_t / P_t.   Falta de comida:  P_t > A_t  (per capita < 1).
 *   tempo de dobra da população:  ln 2 / ln(1 + r)
 *
 * Os valores do texto: r = 0,03, k = 100, P0 = 1000, A0 = 2000, anos 2020 a 2120 (t = 0..100).
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.MalthusCore = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var TEXTO = { r: 0.03, k: 100, P0: 1000, A0: 2000, ano0: 2020, T: 100 };

  function pop(p, t) { return p.P0 * Math.pow(1 + p.r, t); }
  function alim(p, t) { return p.A0 + p.k * t; }
  function porPessoa(p, t) { return alim(p, t) / pop(p, t); }

  /* a mesma população, pela recorrência (para conferir a fórmula explícita) */
  function popRecorrencia(p, T) {
    var v = [p.P0];
    for (var t = 0; t < T; t++) v.push(v[t] + p.r * v[t]);
    return v;
  }
  function alimRecorrencia(p, T) {
    var v = [p.A0];
    for (var t = 0; t < T; t++) v.push(v[t] + p.k);
    return v;
  }

  /* primeiro t inteiro, de 0 a T, em que a população passa dos alimentos; null se não passa até T */
  function primeiroCruzamento(p, T) {
    for (var t = 0; t <= T; t++) if (pop(p, t) > alim(p, t)) return t;
    return null;
  }

  function tempoDobra(r) { return Math.log(2) / Math.log(1 + r); }

  /* r tal que a população iguala os alimentos exatamente em t = T (o cruzamento é adiado para T) */
  function rParaAdiar(p, T) { return Math.pow(alim(p, T) / p.P0, 1 / T) - 1; }
  /* k tal que os alimentos igualam a população exatamente em t = T */
  function kParaAdiar(p, T) { return (pop(p, T) - p.A0) / T; }

  return {
    TEXTO: TEXTO, pop: pop, alim: alim, porPessoa: porPessoa, popRecorrencia: popRecorrencia,
    alimRecorrencia: alimRecorrencia, primeiroCruzamento: primeiroCruzamento, tempoDobra: tempoDobra,
    rParaAdiar: rParaAdiar, kParaAdiar: kParaAdiar
  };
});
