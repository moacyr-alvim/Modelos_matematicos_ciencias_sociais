# -*- coding: utf-8 -*-
"""Página: Malthus e o modelo exponencial.   Rodar:  cd gen && python3 pMAL.py   (escreve ../paginas/malthus.html)

Fonte do texto: capítulo 1, seção 2 do livro (Quarto, pasta modelagem_dropbox).
A parte de regressão exponencial (dados do censo dos EUA) fica na página seguinte.
Os números daqui estão conferidos em tests/malthus-core.test.js.
"""
import json
from tpl import page
from mal_dados import cfg_planilha

CORPO = r"""
      <h2 id="pergunta" data-toc="A pergunta de Malthus">A pergunta de Malthus</h2>
      <p>Em 1798, Thomas Malthus publicou o <em>Ensaio sobre o princípio da população</em>, com um diagnóstico pouco animador. A população de um país, de uma região ou do mundo cresce em <b>progressão geométrica</b>, enquanto a produção de alimentos cresce em <b>progressão aritmética</b>. Se essa tendência continuasse, haveria um momento em que não existiria comida para todos, e o resultado seriam fome, guerra e doenças, a menos que medidas drásticas de controle da natalidade fossem adotadas.</p>
      <p>Nesta página transformamos essa frase em um modelo matemático e perguntamos o que ele diz: <em>em que ano a comida deixa de bastar?</em> Adiar esse ano exige mais esforço reduzindo a natalidade ou aumentando a produção de alimentos? A resposta vai aparecer em números, e é típica da modelagem: conclusões precisas, válidas <em>sob as simplificações</em> que fizemos.</p>

      <h2 id="crescimento" data-toc="Crescimento proporcional">População: crescimento proporcional</h2>
      <p>Chame de $P_t$ o número de indivíduos no ano $t$. No ano seguinte,</p>
      $$P_{t+1}=P_t+N_t-O_t,$$
      <p>em que $N_t$ são os nascimentos e $O_t$ os óbitos do ano $t$. A hipótese de Malthus é que as duas quantidades são <b>proporcionais à população</b>. Por exemplo, se $N_t=0{,}02\,P_t$ e $O_t=0{,}01\,P_t$, então a cada ano nascem 20 bebês e morrem 10 em cada grupo de mil pessoas, e</p>
      $$P_{t+1}=P_t+0{,}02P_t-0{,}01P_t=(1+0{,}01)\,P_t.$$
      <p>Em geral, com $r$ igual à taxa de natalidade menos a de mortalidade (a <b>taxa anual de crescimento relativo</b>):</p>
      $$P_{t+1}=(1+r)\,P_t.$$
      <p>Essa é uma <b>equação de recorrência</b>: ela diz como passar de um ano para o seguinte. É a recorrência de uma progressão geométrica de razão $1+r$. Se conhecemos a população inicial $P_0$, aplicamos a regra repetidamente:</p>
      $$P_1=(1+r)P_0,\quad P_2=(1+r)P_1=(1+r)^2P_0,\quad\dots\quad P_t=(1+r)^t\,P_0.$$

      <aside class="box">
        <p class="tag">Se liga!</p>
        <p>Há duas maneiras de descrever o mesmo modelo. A <b>recorrência</b> $P_{t+1}=(1+r)P_t$ diz como ir de um ano ao próximo. A <b>fórmula explícita</b> $P_t=P_0(1+r)^t$ dá a população de qualquer ano direto, sem passar pelos anteriores. A recorrência é o que se programa numa planilha (cada linha depende da anterior), e a fórmula explícita é o que se analisa com papel e lápis. Na prática, usamos as duas.</p>
      </aside>

      <h2 id="alimentos" data-toc="Alimentos: progressão aritmética">Alimentos: crescimento por incremento fixo</h2>
      <p>Malthus supunha que os recursos de subsistência (água, comida, energia) crescem por <em>soma</em>, não por multiplicação. Se $A_t$ é a produção de alimentos no ano $t$, medida em unidades de comida suficientes para sustentar um indivíduo, então</p>
      $$A_{t+1}=A_t+k\qquad\Longleftrightarrow\qquad A_t=A_0+k\,t,$$
      <p>em que $k$ é o aumento anual <em>absoluto</em> (já $r$ é um aumento <em>relativo</em>). É uma progressão aritmética de razão $k$.</p>
      <p>O ano em que a comida deixa de bastar é o primeiro $t$ com $P_t&gt;A_t$, isto é, com alimento por pessoa $A_t/P_t$ menor que $1$.</p>

      <h2 id="simplificacoes" data-toc="Simplificações">O que o modelo simplifica</h2>
      <p>Todo modelo é uma simplificação da realidade. A graça é saber <em>quais</em>. Neste, as principais são:</p>
      <ol>
        <li>a taxa relativa de crescimento da população, $r$, é constante;</li>
        <li>a taxa absoluta de crescimento dos alimentos, $k$, é constante;</li>
        <li>as sobras de produção não são estocadas para o período seguinte;</li>
        <li>a falta de alimento não diminui a população.</li>
      </ol>
      <p>Para ilustrar o argumento de Malthus, os valores exatos pouco importam: as conclusões qualitativas são as mesmas. Usaremos os valores do texto: $r=3\%$ ao ano, $k=100$, $P_0=1000$ indivíduos e $A_0=2000$ (comida para o dobro da população inicial), de 2020 a 2120.</p>

      <h2 id="demo" data-toc="Brinque com o modelo">Brinque com o modelo</h2>
      <p>À esquerda, a população (geométrica) e os alimentos (aritmética). A faixa avermelhada começa no primeiro ano em que falta comida. À direita, o alimento por pessoa, $A_t/P_t$: quando cruza a linha tracejada de valor $1$, falta comida para alguém.</p>

      <div class="demo" id="demo-ml">
        <div class="controls">
          <label>r (% ao ano) <input type="range" id="ml-r" min="0" max="6" step="0.1" value="3" aria-label="Taxa de crescimento da população, em porcentagem ao ano"> <output id="ml-rv">3,0%</output></label>
          <label>k <input type="range" id="ml-k" min="0" max="300" step="5" value="100" aria-label="Aumento anual da produção de alimentos"> <output id="ml-kv">100</output></label>
          <label>P₀ <input type="range" id="ml-p0" min="200" max="3000" step="50" value="1000" aria-label="População inicial"> <output id="ml-p0v">1000</output></label>
          <label>A₀ <input type="range" id="ml-a0" min="500" max="6000" step="100" value="2000" aria-label="Produção inicial de alimentos"> <output id="ml-a0v">2000</output></label>
          <label><input type="checkbox" id="ml-log"> escala logarítmica</label>
          <button id="ml-volta" type="button">Valores do texto</button>
        </div>
        <div class="panels two">
          <canvas id="ml-dados" role="img" aria-label="População e alimentos de 2020 a 2120"></canvas>
          <canvas id="ml-pc" role="img" aria-label="Alimento por pessoa de 2020 a 2120"></canvas>
        </div>
        <div class="readout" id="ml-readout" aria-live="polite"></div>
        <div class="legend">
          <span><i style="border-color:var(--acento)"></i>população $P_t$ (geométrica)</span>
          <span><i style="border-color:var(--ok)"></i>alimentos $A_t$ (aritmética)</span>
          <span><i style="border-color:var(--alerta)"></i>falta de comida: $P_t&gt;A_t$</span>
        </div>
      </div>

      <p>Para explorar: (1) nos valores do texto, a comida acaba em 2097, bem dentro do século. (2) Dobre $k$ para 200 e veja o problema só <em>adiado</em>, não resolvido: a geométrica sempre alcança. (3) Ponha $r=0$: a população fica constante e a falta de comida desaparece. (4) Escolha $r=1\%$ e $k=0$: mesmo sem nenhum aumento de alimentos, a comida demora para faltar, porque $A_0$ é o dobro de $P_0$. (5) Marque a <em>escala logarítmica</em>: a população, que era uma curva que dispara, vira uma <b>reta</b>, enquanto os alimentos viram uma curva que achata. Essa reta nos logaritmos é o truque que vai permitir ajustar modelos exponenciais por regressão linear, na próxima página.</p>

      <aside class="box atencao">
        <p class="tag">Por que a geométrica sempre vence</p>
        <p>Com qualquer $r&gt;0$, por menor que seja, a progressão geométrica acaba ultrapassando qualquer progressão aritmética, por maior que seja $k$. O que muda é o <em>quando</em>. Esse é o conteúdo matemático do argumento de Malthus, e o exercício 1 pede a demonstração.</p>
      </aside>

      <h2 id="dobra" data-toc="Tempo de dobra">Em quanto tempo a população dobra?</h2>
      <p>Uma pergunta natural sobre a progressão geométrica: quanto tempo leva para a população dobrar? Queremos $t$ tal que $P_t=2P_0$, ou seja, $P_0(1+r)^t=2P_0$. O $P_0$ some, e o tempo de dobra não depende da população inicial. Aplicando logaritmo,</p>
      $$(1+r)^t=2\quad\Longrightarrow\quad t_{\text{dobra}}=\frac{\ln 2}{\ln(1+r)}.$$
      <p>Com $r=3\%$, $t_{\text{dobra}}=\ln2/\ln1{,}03\approx23{,}4$ anos. A leitura da demo mostra esse valor para o $r$ escolhido. Repare que ele <em>só</em> depende de $r$: uma população que dobra em 23 anos quadruplica em 47 e fica oito vezes maior em 70, qualquer que seja o tamanho em que ela começou.</p>

      <h2 id="planilha" data-toc="Na planilha">Faça na planilha</h2>
      <p>A recorrência é exatamente o que uma planilha faz bem: cada linha usa a anterior. Monte o modelo abaixo (101 linhas, de 2020 a 2120). A área da direita, com os parâmetros $r$, $k$, $P_0$ e $A_0$, já está pronta: <em>separar os parâmetros do cálculo</em> é o hábito que torna um modelo fácil de reusar, porque mudar uma premissa é mudar uma célula.</p>
      <p>As células destacadas estão vazias. Faça na primeira linha: <code>B2</code> e <code>C2</code> recebem os valores iniciais (<code>=H4</code> e <code>=H5</code>), e <code>D2</code> e <code>E2</code> o excesso de alimentos (alimentos menos população) e o alimento por pessoa. Na linha 3 vem o que importa, a recorrência: <code>B3</code> é a população da linha de cima mais a taxa vezes essa população (a referência à taxa precisa ficar <em>travada</em>, com um cifrão antes da letra e outro antes do número, ou F4 no Excel), e <code>C3</code> é o alimento da linha de cima mais <code>k</code>, também travado. Para repetir uma fórmula nas linhas de baixo, <b>clique na célula e use <em>Copiar fórmula para baixo</em></b> (ou Ctrl+D), o equivalente de arrastar a alça no Excel. Termine com <code>H8</code> (excesso final, a última linha de <code>D</code>) e <code>H9</code> (alimento por pessoa final, a última linha de <code>E</code>). <em>Conferir</em> compara com os valores corretos, e <em>Ver solução</em> preenche tudo.</p>

      <div id="plan-mal"></div>

      <p>Quando terminar, mude $r$ em <code>H2</code> e veja <code>H8</code> mudar: é a mesma demo, agora com as suas fórmulas. Para a planilha do Excel, com o gráfico de dispersão da população e dos alimentos já montado, <a href="../planilhas/malthus.xlsx" download>baixe o arquivo (.xlsx)</a>.</p>

      <h2 id="meta" data-toc="Atingir meta">Adiar o problema: atingir meta</h2>
      <p>Uma simulação interessante: <em>qual taxa de crescimento $r$ faria o problema ficar só para 2120?</em> E, alternativamente, <em>qual aumento anual $k$ de alimentos teria o mesmo efeito?</em> Depois, comparar o esforço pedido por cada caminho. Em termos de equação: queremos $P_{100}=A_{100}$, isto é,</p>
      $$P_0(1+r)^{100}=A_0+100\,k.$$
      <p>Como essa equação é simples, dá para resolver na mão (exercício 5). Mas em modelos mais complicados não haverá fórmula, e o que se faz é <em>procurar a solução numericamente</em>. No Excel, é a ferramenta <em>Atingir Meta</em> (aba <em>Dados</em>, <em>Teste de Hipóteses</em>): defina a célula <code>H8</code> como zero, alterando <code>H2</code> (ou <code>H3</code>). Embaixo, a mesma ideia em Python, com um método que vale a pena conhecer: a <b>bisseção</b>.</p>

      <details>
        <summary>Em Python: atingir meta por bisseção (opcional)</summary>
        <div class="body">
          <p>A bisseção funciona assim: se uma função contínua $f$ tem sinais diferentes em $a$ e em $b$, existe um zero entre eles. Olhe o ponto do meio: o zero está em uma das duas metades, a que tem sinais opostos nas pontas. Repita. A cada passo o intervalo é cortado ao meio, e em 60 passos já temos precisão de sobra.</p>
          <p>Esta é a versão com <b>lacunas</b>: complete a população, os alimentos, o teste de falta de comida e a decisão da bisseção (os trechos com <code>complete</code>). Rode antes de completar para ver o resultado errado, e abra <em>Ver solução</em> se travar.</p>
          <div class="pycell" data-title="Malthus e atingir meta por bisseção"
               data-starter="../py/malthus_lacunas.py"
               data-solution="../py/malthus_solucao.py"></div>
        </div>
      </details>

      <p>O resultado é instrutivo. Para adiar o problema para 2120, ou a taxa de crescimento cai de $3\%$ para cerca de $2{,}52\%$ ao ano (uma redução de $16\%$), ou a produção de alimentos precisa crescer $172$ unidades por ano em vez de $100$ (um aumento de $72\%$). Em termos relativos, um pequeno ajuste na taxa de crescimento custa muito menos que um grande aumento na produção, pelo mesmo efeito. É por isso que o argumento de Malthus apontava para o controle da natalidade.</p>

      <aside class="box atencao">
        <p class="tag">O modelo erra? Depende da pergunta</p>
        <p>Dentro das hipóteses, as contas são irrefutáveis: uma geométrica ultrapassa uma aritmética. Mas as hipóteses (1) a (4) são simplificações, e na realidade $r$ e $k$ <em>mudam com o tempo</em>: a produtividade da agricultura passou a crescer de formas que Malthus não previu, e as taxas de natalidade caíram em muitos países à medida que a renda subiu. Isso não torna o modelo inútil. Ele mostra o que aconteceria <em>se</em> as taxas fossem constantes, e deixa claro que a discussão real é sobre como $r$ e $k$ variam. É assim que modelos servem: não para prever o futuro, mas para organizar a discussão sobre o que importa.</p>
      </aside>

      <h2 id="exercicios">Exercícios</h2>

      <aside class="box exercicio">
        <p class="tag">1. A geométrica sempre vence</p>
        <p>Mostre que, para quaisquer $r&gt;0$, $k$, $P_0&gt;0$ e $A_0$, existe um $t$ a partir do qual $P_0(1+r)^t&gt;A_0+k\,t$. Dica: o binômio de Newton dá $(1+r)^t\ge1+rt+\frac{t(t-1)}{2}r^2$, para $t$ inteiro, $t\ge2$.</p>
      </aside>
      <details>
        <summary>Solução</summary>
        <div class="body">
          <p>Todos os termos do binômio são não negativos, então podemos descartar os de ordem maior que dois e a desigualdade acima vale. Logo</p>
          $$P_t-A_t\ \ge\ P_0\Big(1+rt+\tfrac{t(t-1)}{2}r^2\Big)-A_0-kt=\tfrac{P_0r^2}{2}\,t^2+\Big(P_0r-\tfrac{P_0r^2}{2}-k\Big)t+(P_0-A_0).$$
          <p>O lado direito é um polinômio do segundo grau em $t$ com coeficiente de $t^2$ positivo, $P_0r^2/2>0$. Todo polinômio assim tende a $+\infty$, então existe $t$ a partir do qual ele é positivo, e portanto $P_t>A_t$. A comparação mostra também por que $r=0$ é diferente: sem o termo quadrático, a "geométrica" é constante e uma aritmética com $k>0$ a deixa para trás.</p>
        </div>
      </details>

      <aside class="box exercicio">
        <p class="tag">2. Natalidade, mortalidade e tempo de dobra</p>
        <p>Uma população de $10\,000$ indivíduos tem natalidade de $3{,}5\%$ e mortalidade de $1{,}2\%$ ao ano. (a) Qual é $r$? (b) Qual será a população daqui a 10 anos? (c) Em quanto tempo ela dobra?</p>
      </aside>
      <details>
        <summary>Solução</summary>
        <div class="body">
          <p>(a) $r=0{,}035-0{,}012=0{,}023$. (b) $P_{10}=10\,000\cdot1{,}023^{10}\approx12\,553$. (c) $t_{\text{dobra}}=\ln2/\ln1{,}023\approx30{,}5$ anos, qualquer que seja a população inicial.</p>
        </div>
      </details>

      <aside class="box exercicio">
        <p class="tag">3. Conferindo o ano da falta de comida</p>
        <p>Com os valores do texto, confirme à mão (com a calculadora) que 2097 é o primeiro ano em que $P_t&gt;A_t$, calculando $P_t$ e $A_t$ para $t=76$ e $t=77$.</p>
      </aside>
      <details>
        <summary>Solução</summary>
        <div class="body">
          <p>Para $t=76$ (ano 2096): $P_{76}=1000\cdot1{,}03^{76}\approx9454$ e $A_{76}=2000+100\cdot76=9600$, então ainda sobra comida. Para $t=77$ (ano 2097): $P_{77}\approx9738$ e $A_{77}=9700$, e a população passa dos alimentos. Como a diferença $P_t-A_t$ só cresce a partir daí, 2097 é o primeiro ano de falta. (A planilha mostra a mesma virada na coluna de excesso, que muda de sinal.)</p>
        </div>
      </details>

      <aside class="box exercicio">
        <p class="tag">4. A regra dos 70</p>
        <p>Na prática, o tempo de dobra costuma ser estimado por $70/(100\,r)$, isto é, $70$ dividido pela taxa em porcentagem. (a) Explique de onde vem usando $\ln(1+r)\approx r$ para $r$ pequeno. (b) Compare com o valor exato para $r=3\%$ e para $r=10\%$.</p>
      </aside>
      <details>
        <summary>Solução</summary>
        <div class="body">
          <p>(a) Para $r$ pequeno, $\ln(1+r)\approx r$, então $t_{\text{dobra}}=\ln2/\ln(1+r)\approx\ln2/r\approx0{,}693/r=69{,}3/(100\,r)$. Usa-se 70 por ser mais fácil de dividir. (b) Para $r=3\%$: regra, $70/3\approx23{,}3$; exato, $23{,}4$. Para $r=10\%$: regra, $7{,}0$; exato, $\ln2/\ln1{,}1\approx7{,}3$. A aproximação piora quando $r$ cresce, porque $\ln(1+r)$ se afasta de $r$.</p>
        </div>
      </details>

      <aside class="box exercicio">
        <p class="tag">5. Atingir meta na mão</p>
        <p>Resolva a equação $P_0(1+r)^{100}=A_0+100\,k$ com os valores do texto: (a) encontre $r$ mantendo $k=100$; (b) encontre $k$ mantendo $r=3\%$. Confira com a bisseção ou com o Atingir Meta. Qual caminho exige o menor esforço relativo?</p>
      </aside>
      <details>
        <summary>Solução</summary>
        <div class="body">
          <p>(a) $1000(1+r)^{100}=12\,000\Rightarrow(1+r)^{100}=12\Rightarrow r=12^{1/100}-1\approx0{,}02516$, isto é, $2{,}52\%$, uma queda relativa de $16\%$ em $r$. (b) $1000\cdot1{,}03^{100}\approx19\,219=2000+100k\Rightarrow k\approx172{,}2$, um aumento relativo de $72\%$ em $k$. Reduzir ligeiramente a taxa de crescimento é muito mais "barato", em termos relativos, do que quase dobrar o incremento da produção de alimentos. (A comparação depende de como medimos o esforço: aumentar a produção em $72\%$ e reduzir a natalidade em $16\%$ são tarefas de natureza muito diferente.)</p>
        </div>
      </details>

      <aside class="box exercicio">
        <p class="tag">6. Para pensar: tirando a hipótese (4)</p>
        <p>A hipótese (4) diz que a falta de comida não afeta a população. Proponha uma recorrência em que ela afete, por exemplo, em que o crescimento diminua quando $P_t&gt;A_t$. Implemente-a na planilha e descreva o que muda no gráfico.</p>
      </aside>
      <details>
        <summary>Orientação</summary>
        <div class="body">
          <p>Há muitas respostas, e esta é a ideia do exercício. Um começo: $P_{t+1}=P_t+rP_t-c\,\max(0,\,P_t-A_t)$, em que $c$ mede quanta gente morre (ou deixa de nascer) por unidade de déficit. Na planilha, a função <code>MÁXIMO(0;C3-B3)</code> faz o papel do $\max$ (se você estiver usando o Excel). O que você deve observar: a população deixa de disparar e passa a ser <em>freada</em> pela comida. Isso é o embrião do modelo logístico, que vem mais adiante no livro.</p>
        </div>
      </details>
"""

SCRIPTS = """  <script src="../assets/malthus-core.js"></script>
  <script src="../assets/malthus-demo.js"></script>
  <script>
    MalthusDemo.montar("ml");
  </script>
  <script src="../assets/sheet-core.js"></script>
  <script src="../assets/sheet-ui.js"></script>
  <script>
    SheetUI.montar("plan-mal", """ + json.dumps(cfg_planilha(), ensure_ascii=False) + """);
  </script>
  <script src="../assets/pyrunner.js"></script>"""

page(
    fname="malthus.html",
    title="Malthus e o modelo exponencial",
    h1="Malthus e o modelo exponencial",
    lede="População que cresce por multiplicação, comida que cresce por soma: uma frase de 1798 vira um modelo, e o modelo responde em que ano a comida deixa de bastar e o que custa adiar esse ano.",
    meta="Ajuda ler antes: <a href=\"regressao-linear.html\">Regressão linear</a>, só pelo hábito de ajustar modelos. Leva a: <em>Regressão exponencial</em> e <em>Modelo logístico</em>, em breve. Leitura de uns 40 minutos.",
    body=CORPO,
    prev=[("Regressão linear: a melhor reta", "regressao-linear.html")],
    nxt=[("Regressão exponencial", None), ("Modelo logístico", None)],
    scripts=SCRIPTS,
)
