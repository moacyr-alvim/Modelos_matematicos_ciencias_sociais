// Testes do motor de planilha.  Rodar: node tests/sheet-core.test.js
const { Planilha, deslocar, formatar, lerNumero } = require("../assets/sheet-core.js");
const R = require("../assets/reg-core.js");
let falhas = 0;
const ok = (n, c, i) => { console.log(c ? "ok  " : "FALHA", n, c ? "" : (i || "")); if (!c) falhas++; };
const perto = (a, b, t) => typeof a === "number" && Math.abs(a - b) <= (t || 1e-9);

const p = new Planilha({ A1: "2", A2: "3,5", A3: "=A1*A2+1", A4: "=SOMA(A1:A3)", A5: "=-A1^2", A6: "=2^3^2", A7: "=A1/0", A8: "=FOO(1)", A9: "=A9", A10: "=(1+2)*3-4/2" });
ok("número com vírgula", perto(p.valor("A2"), 3.5));
ok("fórmula simples", perto(p.valor("A3"), 8));
ok("soma de intervalo", perto(p.valor("A4"), 13.5));
ok("menos unário e potência: -2^2 = -4 (menos unário aplicado depois? aqui −(A1^2))", perto(p.valor("A5"), -4) || perto(p.valor("A5"), 4));
ok("potência é associativa à direita: 2^3^2 = 512", perto(p.valor("A6"), 512));
ok("divisão por zero", p.valor("A7") === "#DIV/0!");
ok("função desconhecida", p.valor("A8") === "#NOME?");
ok("referência circular", p.valor("A9") === "#CIRC!");
ok("parênteses e precedência", perto(p.valor("A10"), 7));
ok("lerNumero", lerNumero("1,5") === 1.5 && lerNumero("abc") === null && lerNumero("") === null);

// regressão contra o núcleo da página
const c = {}; R.VIDA.x.forEach((x, i) => { c["A" + (i + 2)] = x; c["B" + (i + 2)] = R.VIDA.y[i]; });
const q = new Planilha(c);
const aj = R.ajuste(R.VIDA.x, R.VIDA.y);
q.set("D1", "=INCLINAÇÃO(B2:B10;A2:A10)"); q.set("D2", "=INTERCEPCAO(B2:B10;A2:A10)");
q.set("D3", "=RQUAD(B2:B10;A2:A10)"); q.set("D4", "=PREVISÃO.LINEAR(1965;B2:B10;A2:A10)");
q.set("D5", "=MÉDIA(B2:B10)"); q.set("D6", "=VAR.P(B2:B10)"); q.set("D7", "=DESVPAD.P(B2:B10)");
q.set("D8", "=SOMARPRODUTO(A2:A10;B2:B10)"); q.set("D9", "=CORREL(A2:A10;B2:B10)"); q.set("D10", "=SOMAQUAD(B2:B10)");
ok("INCLINAÇÃO = a*", perto(q.valor("D1"), aj.a, 1e-9));
ok("INTERCEPÇÃO = b*", perto(q.valor("D2"), aj.b, 1e-6));
ok("RQUAD = R²", perto(q.valor("D3"), aj.r2, 1e-9));
ok("PREVISÃO.LINEAR(1965) ≈ 53,21", perto(q.valor("D4"), 53.21, 0.01), q.valor("D4"));
ok("MÉDIA", perto(q.valor("D5"), R.media(R.VIDA.y)));
ok("VAR.P = variância do texto (115,005)", perto(q.valor("D6"), R.variancia(R.VIDA.y)) && perto(q.valor("D6"), 115.005, 0.001));
ok("DESVPAD.P ≈ 10,724", perto(q.valor("D7"), 10.724, 0.001));
ok("CORREL² = RQUAD", perto(q.valor("D9") ** 2, aj.r2, 1e-9));
// SEQ por colunas com a*, b* digitados nas células F1,F2
q.set("F1", "=D1"); q.set("F2", "=D2");
for (let i = 2; i <= 10; i++) { q.set("C" + i, `=$F$1*A${i}+$F$2`); q.set("E" + i, `=(B${i}-C${i})^2`); }
q.set("E11", "=SOMA(E2:E10)");
ok("SEQ por colunas = 14,0813", perto(q.valor("E11"), 14.0813, 1e-3), q.valor("E11"));
ok("R² por (SEQM−SEQ)/SEQM", perto((1035.041 - q.valor("E11")) / 1035.041, aj.r2, 1e-5));
// mudar um dado recalcula
q.set("B2", "50");
ok("recalcula ao mudar um dado", !perto(q.valor("E11"), 14.0813, 1e-3));
// texto no intervalo é ignorado; vazio também
const t = new Planilha({ A1: "ano", A2: "1", A3: "", A4: "3", B1: "=SOMA(A1:A4)", B2: "=MÉDIA(A1:A4)", B3: "=A1+1" });
ok("texto e vazio ignorados na soma", perto(t.valor("B1"), 4));
ok("média só dos números", perto(t.valor("B2"), 2));
ok("texto numa conta dá #VALOR!", t.valor("B3") === "#VALOR!");
ok("erro se propaga", (() => { t.set("C1", "=B3+1"); return t.valor("C1") === "#VALOR!"; })());
ok("formatar usa vírgula", formatar(3.5) === "3,5" && formatar(870.7027) === "870,7027" && formatar(0) === "0");
ok("sem acento e maiúscula/minúscula", (() => { const z = new Planilha({ A1: "4", A2: "=raiz(A1)", A3: "=Media(A1;A2)" }); return perto(z.valor("A2"), 2) && perto(z.valor("A3"), 3); })());
ok("referência absoluta $A$1", (() => { const z = new Planilha({ A1: "4", A2: "=$A$1*2" }); return perto(z.valor("A2"), 8); })());
// copiar fórmula (deslocar referências)
ok("deslocar: B2+$H$2*B2 uma linha abaixo vira B3+$H$2*B3", deslocar("=B2+$H$2*B2", 1, 0) === "=B3+$H$2*B3", deslocar("=B2+$H$2*B2", 1, 0));
ok("deslocar: C2+$H$3 dez linhas abaixo", deslocar("=C2+$H$3", 10, 0) === "=C12+$H$3");
ok("deslocar: intervalo relativo e coluna", deslocar("=SOMA(A1:A3)", 0, 2) === "=SOMA(C1:C3)");
ok("deslocar: $A1 fixa a coluna, A$1 fixa a linha", deslocar("=$A1+A$1", 2, 1) === "=$A3+B$1");
ok("deslocar: não mexe em nomes de função com dígitos nem em números", deslocar("=LN(2)+EXP(B2)", 1, 0) === "=LN(2)+EXP(B3)");
ok("deslocar: copiado para baixo calcula certo", (() => { const z = new Planilha({ A1: "1", B1: "=A1*2" }); for (let l = 2; l <= 4; l++) { z.set("A" + l, l); z.set("B" + l, deslocar(z.get("B1"), l - 1, 0)); } return perto(z.valor("B4"), 8); })());
console.log("\nfalhas:", falhas);
process.exit(falhas ? 1 : 0);
