// Testes do núcleo de correlação.  Rodar: node tests/corr-core.test.js
const C = require("../assets/corr-core.js");
const R = require("../assets/reg-core.js");
let falhas = 0;
const ok = (n, c, i) => { console.log(c ? "ok  " : "FALHA", n, c ? "" : (i || "")); if (!c) falhas++; };
const perto = (a, b, t) => Math.abs(a - b) <= (t || 1e-9);

// estatística básica
ok("corr de dados alinhados = 1", perto(C.corr([1, 2, 3, 4], [3, 5, 7, 9]), 1));
ok("corr de dados em sentido oposto = −1", perto(C.corr([1, 2, 3, 4], [9, 7, 5, 3]), -1));
ok("corr de y = x² simétrico = 0", perto(C.corr([-3, -2, -1, 0, 1, 2, 3], [9, 4, 1, 0, 1, 4, 9]), 0, 1e-12));
ok("corr² = R² do núcleo de regressão (expectativa de vida)", perto(C.corr(R.VIDA.x, R.VIDA.y) ** 2, R.ajuste(R.VIDA.x, R.VIDA.y).r2, 1e-9));
ok("reta: mesma inclinação do núcleo de regressão", perto(C.reta(R.VIDA.x, R.VIDA.y).a, R.ajuste(R.VIDA.x, R.VIDA.y).a, 1e-9));
ok("resíduos têm média zero e são não correlacionados com z", (() => { const z = [1, 2, 3, 4, 5, 9], y = [2, 1, 4, 3, 7, 6]; const e = C.residuos(y, z); return perto(C.media(e), 0, 1e-12) && perto(C.corr(e, z), 0, 1e-12); })());

// sorteador reproduzível
ok("mesma semente, mesmos números", (() => { const a = C.sorteador(5), b = C.sorteador(5); return a.normal() === b.normal() && a.unif() === b.unif(); })());
ok("normal tem média ≈ 0 e desvio ≈ 1", (() => { const r = C.sorteador(11); const v = []; for (let i = 0; i < 20000; i++) v.push(r.normal()); const m = C.media(v); const s = Math.sqrt(C.media(v.map((x) => (x - m) ** 2))); return perto(m, 0, 0.03) && perto(s, 1, 0.03); })());

// (A) o fator comum: sorvete e afogamentos
const d = C.gerarFatorComum({});
const rSA = C.corr(d.S, d.A), pSA = C.parcial(d.S, d.A, d.T);
ok("365 dias gerados", d.T.length === 365 && d.S.length === 365 && d.A.length === 365);
ok("sem efeito direto: corr(S, A) é alta (> 0,5)", rSA > 0.5, String(rSA));
ok("R² da reta de A em S é substancial (> 0,25)", rSA * rSA > 0.25, String(rSA * rSA));
ok("controlando a temperatura a correlação some (|parcial| < 0,15)", Math.abs(pSA) < 0.15, String(pSA));
ok("a parcial é bem menor que a correlação bruta", Math.abs(pSA) < 0.25 * rSA);
ok("sem fator comum (alfa = 0): corr(S, A) ≈ 0", Math.abs(C.corr(C.gerarFatorComum({ alfa: 0 }).S, C.gerarFatorComum({ alfa: 0 }).A)) < 0.15);
ok("sem efeito de T em A (beta = 0): corr(S, A) ≈ 0", (() => { const e = C.gerarFatorComum({ beta: 0 }); return Math.abs(C.corr(e.S, e.A)) < 0.15; })());
const dc = C.gerarFatorComum({ gama: 0.2 });
ok("com efeito direto (gama = 0,2) a parcial reaparece (> 0,3)", C.parcial(dc.S, dc.A, dc.T) > 0.3, String(C.parcial(dc.S, dc.A, dc.T)));
ok("menos ruído, mais correlação bruta", C.corr(C.gerarFatorComum({ ruido: 0.3 }).S, C.gerarFatorComum({ ruido: 0.3 }).A) > rSA);
// faixas de temperatura
const K = 6, f = C.faixas(d.T, K);
ok("faixas: grupos de tamanho parecido", [0, 1, 2, 3, 4, 5].every((g) => Math.abs(f.filter((x) => x === g).length - 365 / K) <= 2));
ok("faixas: o grupo 0 é mais frio que o último", C.media(d.T.filter((_, i) => f[i] === 0)) < C.media(d.T.filter((_, i) => f[i] === K - 1)));
const inc = C.inclinacoesPorFaixa(d.S, d.A, f, K), incTot = C.reta(d.S, d.A).a;
ok("em média, dentro das faixas a inclinação é menos da metade da total", C.media(inc.map((r) => r.a)) < 0.5 * incTot, JSON.stringify(inc.map((r) => r.a)) + " total " + incTot);

// (B) caminhadas aleatórias independentes
const e = C.experimento(4000, 50, 123);
ok("caminhadas (n = 50): R² médio nos níveis ≈ 0,24", perto(e.nivelMedio, 0.24, 0.04), String(e.nivelMedio));
ok("caminhadas: cerca de 40% dos pares têm R² > 0,25", perto(e.nivel25, 0.40, 0.05), String(e.nivel25));
ok("caminhadas: cerca de 1 em 6 pares tem R² > 0,5", perto(e.nivel50, 1 / 6, 0.04), String(e.nivel50));
ok("variações: R² médio ≈ 1/(n−1) ≈ 0,02", perto(e.variaMedio, 0.02, 0.01), String(e.variaMedio));
ok("variações: quase nenhum par tem R² > 0,25", e.varia25 < 0.01, String(e.varia25));
ok("variações têm n − 1 pontos", C.variacoes(C.gerarPar(1, 50).X).length === 49);
ok("experimento é reproduzível", C.experimento(200, 50, 9).nivel50 === C.experimento(200, 50, 9).nivel50);

console.log("\nfalhas:", falhas);
process.exit(falhas ? 1 : 0);
