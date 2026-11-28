# Modelos matemáticos em ciências sociais

Livro interativo (site estático, GitHub Pages) para a disciplina de introdução à modelagem matemática
da EMAp/FGV. Mesmo motor do livro de EDP (`notas_aula_edp`): mapa de conceitos, demos em canvas,
Python no navegador (Pyodide), fórmulas com KaTeX local.

Autores: Moacyr Alvim e Walter Sande.

## Como está organizado

| pasta | conteúdo |
|---|---|
| `index.html` | mapa de conceitos (5 faixas: regressão, crescimento, distribuições, redes, jogos) |
| `assets/mapa.js` | dados do mapa (`LANES`, `TRAILS`, `NODES`, `EDGES`) e o motor que o desenha |
| `paginas/` | páginas geradas (não editar à mão) |
| `gen/` | `tpl.py` (esqueleto) e um `pXXX.py` por página, com o corpo em HTML |
| `py/` | células de Python: `x_lacunas.py` (para completar) e `x_solucao.py` |
| `assets/*-core.js` | contas da demo, sem DOM, testadas em Node; `*-demo.js` desenha |
| `assets/sheet-core.js`, `sheet-ui.js` | planilha editável embutida (fórmulas em português) |
| `planilhas/` | .xlsx para baixar (gerados por `gen/xlsx_regressao.py`) |
| `tests/` | testes (ver abaixo) |
| `dados/` | conjuntos de dados (a preencher: peso × altura, etc.) |
| `rascunhos/` | material em andamento, fora do site |

## Escrever uma página nova

1. `gen/pXXX.py` com `page(...)`, a partir de `gen/pREG.py`. Rodar `cd gen && python3 pXXX.py`.
2. No `assets/mapa.js`, trocar o `href` do nó de `null` para o caminho da página.
3. Acrescentar a página à lista "Disponível agora" do `index.html` e os ids exigidos em `tests/check_site.py` (`need`).
4. Rodar os testes.

Armadilhas: escrever `&lt;` à mão em matemática quando o `<` vem antes de letra; nunca "R$" (usar "reais");
número par de cifrões por página.

## Testes

```
node tests/sheet-core.test.js      # motor de fórmulas da planilha
node tests/malthus-core.test.js    # contas de Malthus
node tests/corr-core.test.js       # fator comum e caminhadas aleatórias
node tests/reg-core.test.js        # contas da regressão (conferidas contra as páginas do texto)
python3 tests/run_python_cells.py  # todas as células de py/ rodam e dão os números esperados
node tests/smoke_dom.js            # demos, mapa e executor de Python num DOM simulado
python3 tests/check_site.py        # links, ids, KaTeX, cifrões
node tests/render_navegador.js     # navegador de verdade (Playwright), 1100 px e 400 px; à mão, não roda no CI
```

## Publicar

Settings → Pages → Source: **GitHub Actions**. Cada push em `main` roda os testes e publica.

## Estado

Páginas prontas: **Regressão linear**, **Malthus e o modelo exponencial** e **Correlação não é causalidade**. As demais caixas do mapa (tracejadas) ainda serão escritas.
