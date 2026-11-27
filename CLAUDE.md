# Convenções do projeto

- Site estático sem framework. Páginas em `paginas/` são geradas por `gen/pXXX.py` via `gen/tpl.py`: editar o gerador, não o HTML.
- Português do Brasil, tom de aula: texto corrido, caixas `box` ("Se liga!", "atenção", "exercicio"), `<details>` para soluções.
- Matemática em KaTeX (`$...$`, `$$...$$`). `<` antes de letra vira `&lt;`. Sem "R$". Cifrões em número par.
- Cada demo: `*-core.js` (UMD, sem DOM, com teste em `tests/*-core.test.js`) + `*-demo.js` (canvas, cores por variáveis CSS, redesenha em `resize` e `themechange`).
- Python: só numpy e matplotlib; células `div.pycell` com `data-starter` (lacunas) e `data-solution`. Todo `py/*.py` precisa rodar em `tests/run_python_cells.py`.
- Atividades de cálculo: planilha embutida (`SheetUI.montar`, com lacunas, Conferir e Ver solução) onde a planilha é a ferramenta natural; Python (recolhível, "opcional") para o que a planilha faz mal (busca em grade, simulações grandes, Markov). Cada página com planilha também oferece um .xlsx em `planilhas/`.
- KaTeX vendorizado em `vendor/katex` (versão em `VERSAO.txt`, igual à constante `KATEX` em `tests/check_site.py` e `tests/render_navegador.js`).
- Fonte do conteúdo: livro em Quarto (pasta `modelagem_dropbox` do autor) prevalece sobre o LyX antigo em caso de conflito.
- Antes de publicar: os 4 testes do CI e `node tests/render_navegador.js`.
- Pendente: dados de peso × altura (38 alunos) para a página de regressão; capítulos 3 (redes, Markov) e 4 (jogos) são texto novo.
