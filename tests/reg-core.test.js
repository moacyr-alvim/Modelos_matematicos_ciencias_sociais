// Testes do núcleo da regressão linear.  Rodar:  node tests/reg-core.test.js
const R = require("../assets/reg-core.js");
let fails = 0;
const check = (n, ok, i) => { console.log(ok ? "ok   " : "FALHA", n, i === undefined ? "" : i); if (!ok) fails++; };
const perto = (u, v, tol) => Math.abs(u - v) <= tol;
const { x, y } = R.VIDA, n = y.length;

/* ---- a reta de mínimos quadrados da expectativa de vida (conferida com numpy.polyfit) ---- */
const f = R.ajuste(x, y);
check("reta: a* = 0,4702", perto(f.a, 0.4702, 5e-5), f.a.toFixed(5));
check("reta: b* = −870,70", perto(f.b, -870.70, 5e-3), f.b.toFixed(4));
check("reta: R² = 0,9864", perto(f.r2, 0.9864, 5e-5), f.r2.toFixed(5));

/* ---- as equações normais: o gradiente da SEQ é zero no ótimo ---- */
{
  let se = 0, sxe = 0;
  for (let i = 0; i < n; i++) { const e = y[i] - (f.a * x[i] + f.b); se += e; sxe += e * x[i]; }
  check("equações normais: Σ e_i = 0 e Σ x_i e_i = 0", Math.abs(se) < 1e-9 && Math.abs(sxe) < 1e-6, `Σe=${se.toExponential(1)}, Σxe=${sxe.toExponential(1)}`);
}

/* ---- a fórmula do texto, escrita com somatórios, dá o mesmo a* e b* ---- */
{
  const Sx = R.soma(x), Sy = R.soma(y), Sxy = R.soma(x.map((v, i) => v * y[i])), Sxx = R.soma(x.map((v) => v * v));
  const a = (Sxy - Sx * Sy / n) / (Sxx - Sx * Sx / n), b = (Sy - a * Sx) / n;
  check("fórmula do texto: a* e b* batem com o ajuste centrado", perto(a, f.a, 1e-9) && perto(b, f.b, 1e-5), `${a.toFixed(6)} ${b.toFixed(4)}`);
}

/* ---- nenhuma vizinhança melhora: o ótimo é mínimo ---- */
{
  let pior = Infinity;
  for (const da of [-0.01, -0.001, 0.001, 0.01]) for (const db of [-5, -0.5, 0.5, 5]) pior = Math.min(pior, R.seqReta(x, y, f.a + da, f.b + db) - f.seq);
  check("ótimo: toda perturbação de (a, b) aumenta a SEQ", pior > 0, pior.toFixed(4));
}

/* ---- modelo da média: o vértice da parábola é a média ---- */
{
  const p = R.parabolaM(y), ym = R.media(y);
  check("média: o vértice da parábola em m é ȳ", perto(R.vertice(p), ym, 1e-12), `${R.vertice(p)} vs ${ym}`);
  check("média: A m² + B m + C reproduz a SEQ (m = 40, 59, 80)", [40, 59, 80].every((m) => perto(R.valor(p, m), R.seqMedia(y, m), 1e-8)));
  check("média: a SEQ mínima é SEQM = 1035,04", perto(R.valor(p, ym), 1035.041, 5e-3), R.valor(p, ym).toFixed(3));
  check("média: a soma dos erros é zero", Math.abs(y.reduce((s, v) => s + (v - ym), 0)) < 1e-12);
}

/* ---- fixado a, a SEQ é parábola em b com vértice b*(a) ---- */
{
  for (const a of [0, 0.3, f.a, 0.9]) {
    const p = R.parabolaB(x, y, a);
    check(`reta, a = ${a.toFixed(3)}: vértice em b = ȳ − a x̄ e parábola = SEQ`,
          perto(R.vertice(p), R.bOtimo(x, y, a), 1e-6) && [R.bOtimo(x, y, a) + 7, -500, -1500].every((b) => perto(R.valor(p, b), R.seqReta(x, y, a, b), 1e-4 * (1 + R.seqReta(x, y, a, b)))));
  }
  check("reta: com a = a*, o vértice é b*", perto(R.bOtimo(x, y, f.a), f.b, 1e-9));
  check("reta: com a = 0 a reta é o modelo da média (SEQ(0, ȳ) = SEQM)", perto(R.seqReta(x, y, 0, R.media(y)), f.seqm, 1e-9));
}

/* ---- números citados na página ---- */
{
  const a1 = 0.4745, b1 = R.bOtimo(x, y, a1), s1 = R.seqReta(x, y, a1, b1);
  check("a = 0,4745 com o melhor b (−879,24) ainda dá R² = 0,9863", perto(b1, -879.24, 5e-3) && perto(R.r2(f.seqm, s1), 0.9863, 5e-5), `b=${b1.toFixed(3)} R²=${R.r2(f.seqm, s1).toFixed(5)}`);
  const a2 = 0.82, b2 = R.bOtimo(x, y, a2);
  check("ponto de partida da demo (a = 0,82, melhor b = −1562,45): R² = 0,440", perto(b2, -1562.45, 5e-3) && perto(R.r2(f.seqm, R.seqReta(x, y, a2, b2)), 0.440, 5e-4));
  check("SEQM = 1035,04 e SEQ mínima = 14,08", perto(f.seqm, 1035.04, 5e-3) && perto(f.seq, 14.081, 5e-4));
  check("variância 115,005 e desvio padrão 10,724 (9 pontos)", perto(R.variancia(y), 115.005, 5e-4) && perto(R.desvioPadrao(y), 10.724, 5e-4));
  check("a reta dá 36,75 (1930), 80,48 (2023) e 81,89 (2026)", [[1930, 36.75], [2023, 80.48], [2026, 81.89]].every(([t, v]) => perto(R.prever(f.a, f.b, t), v, 5e-3)));
  check("SVA de 1, 2, 3, 4, 6: mínimo em m = 3 (mediana), SVA(3) = 7", (() => { const v = [1, 2, 3, 4, 6], sva = (m) => v.reduce((s, e) => s + Math.abs(e - m), 0); let best = 0, bv = 1e9; for (let m = 0; m <= 7.0001; m += 0.01) if (sva(m) < bv - 1e-12) { bv = sva(m); best = m; } return perto(best, 3, 0.011) && perto(sva(3), 7, 1e-12); })());
}

/* ---- R² ---- */
{
  check("R² do modelo da média é 0", R.r2(f.seqm, f.seqm) === 0);
  check("R² de uma reta pior que a média é negativo", R.r2(f.seqm, R.seqReta(x, y, 0.2, R.bOtimo(x, y, 0.2) + 30)) < 0);
  const xs = [-3, -2, -1, 0, 1, 2, 3], ys = xs.map((v) => v * v), g = R.ajuste(xs, ys);
  check("y = x² em x simétrico: a* = 0 e R² = 0 (relação perfeita, R² nulo)", Math.abs(g.a) < 1e-12 && Math.abs(g.r2) < 1e-12, `a=${g.a}, R²=${g.r2}`);
  const h = R.ajuste([1, 2, 3, 4], [3, 5, 7, 9]);
  check("pontos alinhados: R² = 1", perto(h.r2, 1, 1e-12) && perto(h.a, 2, 1e-12) && perto(h.b, 1, 1e-12));
}

/* ---- variância e desvio padrão: os oito valores do primeiro exemplo do texto ---- */
{
  const y8 = [51.64, 65.78, 70.4, 53.46, 66.9, 45.51, 62.8, 41.53];
  check("8 valores: média 57,2525", perto(R.media(y8), 57.2525, 1e-9));
  check("8 valores: SEQ com m = 70 é 2100,3806", perto(R.seqMedia(y8, 70), 2100.3806, 1e-4), R.seqMedia(y8, 70).toFixed(4));
  check("8 valores: variância 100,0488 e desvio padrão 10,0024", perto(R.variancia(y8), 100.0488, 5e-5) && perto(R.desvioPadrao(y8), 10.0024, 5e-5),
        `${R.variancia(y8).toFixed(4)} ${R.desvioPadrao(y8).toFixed(4)}`);
  const m2 = R.media(y8.map((v) => v * v)), m1 = R.media(y8);
  check("Var(y) = média de y² − (média de y)²", perto(R.variancia(y8), m2 - m1 * m1, 1e-9));
}

/* ---- previsões (as duas perguntas da abertura da seção) ---- */
check("previsão para 1965 ≈ 53,21 anos", perto(R.prever(f.a, f.b, 1965), 53.21, 5e-3), R.prever(f.a, f.b, 1965).toFixed(3));
check("a reta chega a 82 anos em ≈ 2026,2", perto(R.xPara(f.a, f.b, 82), 2026.24, 5e-2), R.xPara(f.a, f.b, 82).toFixed(2));
check("xPara numa reta horizontal é NaN", Number.isNaN(R.xPara(0, 5, 82)));

console.log("\nfalhas:", fails);
process.exit(fails ? 1 : 0);
