// Testes do núcleo de Malthus.  Rodar: node tests/malthus-core.test.js
const M = require("../assets/malthus-core.js");
let falhas = 0;
const ok = (n, c, i) => { console.log(c ? "ok  " : "FALHA", n, c ? "" : (i || "")); if (!c) falhas++; };
const perto = (a, b, t) => Math.abs(a - b) <= (t || 1e-9);
const p = M.TEXTO;

// recorrência e fórmula explícita são o mesmo modelo
const rec = M.popRecorrencia(p, 100), ali = M.alimRecorrencia(p, 100);
ok("população: recorrência = P0(1+r)^t em t = 0..100", rec.every((v, t) => perto(v, M.pop(p, t), 1e-6 * Math.max(1, v))));
ok("alimentos: recorrência = A0 + kt em t = 0..100", ali.every((v, t) => perto(v, M.alim(p, t), 1e-9)));
ok("exemplo do texto: 0,02P − 0,01P dá (1+0,01)P (P=1000 → 1010)", perto(1000 + 0.02 * 1000 - 0.01 * 1000, 1010));

// o cruzamento do texto: entre 2080 e 2100
const t = M.primeiroCruzamento(p, 100);
ok("primeiro cruzamento em t = 77 (ano 2097)", t === 77 && p.ano0 + t === 2097, String(t));
ok("antes: t=76 ainda há comida; em t=77 não", M.pop(p, 76) < M.alim(p, 76) && M.pop(p, 77) > M.alim(p, 77));
ok("o cruzamento fica entre 2080 e 2100, como no texto", p.ano0 + t > 2080 && p.ano0 + t < 2100);
ok("valores em 2120: P ≈ 19219 e A = 12000", perto(M.pop(p, 100), 19218.632, 0.001) && M.alim(p, 100) === 12000);
ok("alimento por pessoa em 2120 ≈ 0,624", perto(M.porPessoa(p, 100), 0.6244, 0.0005), String(M.porPessoa(p, 100)));

// tempo de dobra
ok("tempo de dobra com r = 3% ≈ 23,45 anos", perto(M.tempoDobra(0.03), 23.4498, 0.001));
ok("P(dobra) = 2 P0", perto(M.pop(p, M.tempoDobra(0.03)), 2 * p.P0, 1e-6));
ok("regra dos 70: 70/3 ≈ 23,3", Math.abs(70 / 3 - M.tempoDobra(0.03)) < 0.2);

// atingir meta
const r2 = M.rParaAdiar(p, 100), k2 = M.kParaAdiar(p, 100);
ok("r que adia o problema para 2120 ≈ 2,516%", perto(r2, 0.0251604, 1e-6), String(r2));
ok("k que adia o problema para 2120 ≈ 172,19", perto(k2, 172.1863, 1e-3), String(k2));
ok("com esse r, P e A se igualam em t = 100", perto(M.pop({ r: r2, P0: p.P0 }, 100), M.alim(p, 100), 1e-6));
ok("com esse r não há cruzamento antes de t = 100", M.primeiroCruzamento({ r: r2, k: p.k, P0: p.P0, A0: p.A0 }, 99) === null);
ok("com esse k não há cruzamento antes de t = 100", M.primeiroCruzamento({ r: p.r, k: k2, P0: p.P0, A0: p.A0 }, 99) === null);
ok("esforço: r cai 16%, k sobe 72%", perto(1 - r2 / 0.03, 0.1613, 0.001) && perto(k2 / 100 - 1, 0.7219, 0.001));

// a geométrica sempre ultrapassa a aritmética (r > 0): amostra de parâmetros, T grande
let todos = true;
for (const r of [0.001, 0.01, 0.05]) for (const k of [1, 100, 1000]) for (const P0 of [1, 1000]) for (const A0 of [1, 5000]) {
  if (M.primeiroCruzamento({ r, k, P0, A0 }, 200000) === null) todos = false;
}
ok("a geométrica ultrapassa a aritmética em todos os casos testados", todos);
ok("com r = 0 não ultrapassa (crescimento só aritmético vs constante)", M.primeiroCruzamento({ r: 0, k: 1, P0: 1000, A0: 2000 }, 1000) === null);

console.log("\nfalhas:", falhas);
process.exit(falhas ? 1 : 0);
