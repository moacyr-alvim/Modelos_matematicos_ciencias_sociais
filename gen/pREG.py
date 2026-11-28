# -*- coding: utf-8 -*-
"""Página piloto: regressão linear.   Rodar:  cd gen && python3 pREG.py   (escreve ../paginas/regressao-linear.html)

Fonte do texto: capítulo 1, seção 1 do livro (Quarto, pasta modelagem_dropbox) e capítulo 1 do LyX.
Os números da página vêm de assets/reg-core.js e estão conferidos em tests/reg-core.test.js.
"""
from tpl import page

CORPO = r"""
      <h2 id="perguntas" data-toc="Duas perguntas">Duas perguntas sobre a expectativa de vida</h2>
      <p>Como a expectativa de vida de um país evolui com o tempo? Ela aumenta? E aumenta de um jeito que dê para descrever com uma reta? A tabela mostra a expectativa de vida ao nascer no Brasil, de 1940 a 2010, segundo o IBGE.</p>

      <table class="dados">
        <caption>Expectativa de vida ao nascer no Brasil, em anos (IBGE).</caption>
        <tr><th>ano</th><td>1940</td><td>1950</td><td>1960</td><td>1970</td><td>1980</td><td>1991</td><td>1996</td><td>2000</td><td>2010</td></tr>
        <tr><th>anos de vida</th><td>41,53</td><td>45,51</td><td>51,64</td><td>53,46</td><td>62,80</td><td>65,78</td><td>66,90</td><td>70,40</td><td>73,50</td></tr>
      </table>

      <p>Os pontos estão razoavelmente alinhados. Mas só olhar o gráfico não responde a perguntas como estas:</p>
      <ul>
        <li>Qual era a expectativa de vida em <b>1965</b>, ano em que não temos medida?</li>
        <li>Em que ano a expectativa de vida chega a <b>82 anos</b>?</li>
      </ul>
      <p>Para responder, precisamos de um <em>modelo</em>: uma regra simples que capture a tendência dos dados. Nenhuma reta vai passar por todos os pontos, mas uma reta <em>bem ajustada</em> pode ser muito útil. O que significa <q>bem ajustada</q>? É isso que esta página define, e a definição serve para muito mais do que expectativa de vida.</p>

      <aside class="box">
        <p class="tag">Se liga!</p>
        <p>Se uma variável $y$ se relaciona linearmente com $x$, dizemos que, dentro de certa medida, $y=a\,x+b$. O número $a$ é o <b>coeficiente angular</b> da reta (quanto $y$ muda quando $x$ aumenta uma unidade) e $b$ é o <b>coeficiente linear</b> (o valor de $y$ em $x=0$).</p>
      </aside>

      <h2 id="media" data-toc="O modelo da média">O modelo mais simples: um único parâmetro</h2>
      <p>Antes da reta, o modelo mais simples de todos. Imagine que alguém pergunta a expectativa de vida e você <em>não sabe o ano</em>. Qual palpite você daria? Provavelmente algo no meio dos valores que você conhece. Isso é um modelo com <b>um parâmetro</b>, que chamaremos de $m$: qualquer que seja o ano, a estimativa é a mesma,</p>
      $$\widehat{y_i}=m.$$
      <p>Os $y_i$ são os valores <b>observados</b> ($n=9$ medidas) e os $\widehat{y_i}$ são os valores <b>estimados</b> pelo modelo. A diferença entre os dois é o <b>erro</b> de cada observação:</p>
      $$e_i=y_i-\widehat{y_i}=y_i-m.$$
      <p>Como medir o erro <em>total</em>? Somar os $e_i$ não serve: erros positivos e negativos se cancelam, e um modelo péssimo pode dar soma zero. Precisamos do <em>tamanho</em> do erro, sem o sinal. Dá para usar o valor absoluto, mas por razões que veremos adiante a escolha clássica é outra: elevar cada erro ao quadrado e somar. Erro pequeno vira quadrado pequeno; erro grande vira quadrado enorme, e o total castiga estimativas que erram muito. Chamamos isso de <b>soma dos erros ao quadrado</b>:</p>
      $$\mathrm{SEQ}(m)=\sum_{i=1}^{n}e_i^2=\sum_{i=1}^{n}(y_i-m)^2=(y_1-m)^2+\dots+(y_n-m)^2.$$
      <p>Cada palpite $m$ produz um valor de SEQ, e queremos o $m$ de menor SEQ. Desenvolvendo os quadrados e juntando os termos:</p>
      $$\mathrm{SEQ}(m)=n\,m^2-2\Big(\sum_{i=1}^{n}y_i\Big)m+\sum_{i=1}^{n}y_i^2=A\,m^2+B\,m+C,\qquad A=n,\quad B=-2\sum y_i,\quad C=\sum y_i^2.$$
      <p>Os $y_i$ são dados, já conhecidos. A única variável é $m$, e a SEQ é uma <b>função quadrática</b> de $m$: uma parábola. Como $A=n&gt;0$, a concavidade é para cima, e o mínimo está no vértice, em $m^*=-B/2A$:</p>
      $$m^*=\frac{2\sum y_i}{2n}=\frac{\sum_{i=1}^{n}y_i}{n}=\bar y.$$

      <aside class="box">
        <p class="tag">Se liga!</p>
        <p>O melhor palpite de um parâmetro, no sentido dos mínimos quadrados, é a <b>média</b> dos valores observados. Isso justifica a intuição de usar a média quando não temos mais informação. Esse procedimento (escolher o parâmetro que minimiza a soma dos erros ao quadrado) é o <b>método dos mínimos quadrados</b>.</p>
        <p>E como o modelo da média ignora tudo que não seja o próprio $y$, ele é o <em>melhor dos piores modelos</em>. Vai servir de régua para comparar os outros.</p>
      </aside>

      <p>Arraste o palpite $m$ e veja duas coisas ao mesmo tempo: à esquerda, os erros (segmentos vermelhos) e os erros ao quadrado (quadrados, cuja área é $e^2$); à direita, a SEQ como função de $m$. O ponto vermelho é o seu palpite, e o verde é o vértice.</p>

      <div class="demo" id="demo-rm">
        <div class="controls">
          <label>m <input type="range" id="rm-m" min="30" max="90" step="0.1" value="70" aria-label="Palpite m"> <output id="rm-mv">70,0</output></label>
          <button id="rm-otimo" type="button">Ir ao vértice (m = média)</button>
        </div>
        <div class="panels two">
          <canvas id="rm-dados" role="img" aria-label="Dados de expectativa de vida, o modelo da média e os erros"></canvas>
          <canvas id="rm-seq" role="img" aria-label="A SEQ como função de m: uma parábola com mínimo na média"></canvas>
        </div>
        <div class="readout" id="rm-readout" aria-live="polite"></div>
        <div class="legend">
          <span><i style="border-color:var(--ink)"></i>observado $y_i$</span>
          <span><i style="border-color:var(--acento)"></i>modelo e estimativas $\widehat{y_i}$</span>
          <span><i style="border-color:var(--alerta)"></i>erro $e_i$ e erro ao quadrado $e_i^2$</span>
          <span><i style="border-color:var(--ok)"></i>vértice da parábola</span>
        </div>
      </div>

      <aside class="box atencao">
        <p class="tag">Repare</p>
        <p>Na média, a soma dos erros (não ao quadrado) é exatamente zero: $\sum (y_i-\bar y)=\sum y_i-n\bar y=0$. A leitura da demo mostra isso. Por isso o erro <em>sem</em> o quadrado não serve para medir a qualidade do palpite: ele dá zero para o melhor valor, e também dá zero para infinitos palpites ruins que compensam erros positivos e negativos.</p>
      </aside>

      <h2 id="variancia" data-toc="Variância e desvio padrão">Variância e desvio padrão</h2>
      <p>Usar a SEQ como critério é o mesmo que usar a <em>média</em> dos erros ao quadrado, já que minimizar a soma ou a média dá no mesmo. Essa média, calculada no ótimo $m=\bar y$, tem nome: <b>variância</b>.</p>
      $$\mathrm{Var}(y)=\frac{\sum_{i=1}^{n}(y_i-\bar y)^2}{n}.$$
      <p>Ela mede o quanto os dados se espalham em torno da média: quanto maior, mais espalhados. Para os nossos dados, $\mathrm{Var}(y)\approx115{,}0$ anos$^2$. A unidade (anos ao quadrado) é incômoda, então tiramos a raiz quadrada e obtemos o <b>desvio padrão</b>,</p>
      $$s(y)=\sqrt{\mathrm{Var}(y)}\approx10{,}7\text{ anos},$$
      <p>que tem a mesma unidade dos dados. A leitura da demo acima mostra os dois valores. (Em outras disciplinas você vai ver também a versão que divide por $n-1$. Por enquanto, seguimos com $n$.)</p>

      <h2 id="reta" data-toc="Dois parâmetros: a reta">Dois parâmetros: a reta</h2>
      <p>E se soubermos o <em>ano</em> de cada medida? Podemos esperar que isso melhore a estimativa. O modelo mais simples que usa o ano $x_i$ é o linear:</p>
      $$\widehat{y_i}=a\,x_i+b,\qquad e_i=y_i-(a\,x_i+b),\qquad \mathrm{SEQ}(a,b)=\sum_{i=1}^{n}\big[y_i-(a\,x_i+b)\big]^2.$$
      <p>Agora há <b>dois parâmetros</b>. Cada par $(a,b)$ dá uma SEQ, e a <b>regressão linear</b> é a tarefa de achar o par $(a^*,b^*)$ de menor SEQ.</p>
      <p>O truque do vértice continua valendo. Fixe $a$ e deixe só $b$ variar: ao desenvolver os quadrados, $\mathrm{SEQ}$ é de novo uma parábola, agora em $b$, e seu vértice é</p>
      $$b^*(a)=\bar y-a\,\bar x.$$
      <p>Ou seja: para qualquer inclinação $a$ que você escolher, o melhor $b$ faz a reta passar pelo ponto das médias $(\bar x,\bar y)$. O mesmo vale ao contrário (fixando $b$ e variando $a$). Resolvendo os dois ao mesmo tempo, chega-se a</p>
      $$a^*=\frac{\sum x_iy_i-\frac1n\sum x_i\sum y_i}{\sum x_i^2-\frac1n\big(\sum x_i\big)^2},\qquad b^*=\bar y-a^*\bar x.$$
      <p>(Deduzir essas fórmulas é um bom exercício. Não é difícil: é só somar as duas parábolas.)</p>

      <p>Na demo abaixo, o controle de $a$ escolhe a inclinação. O segundo controle mede $b$ <em>a partir do melhor $b$ para aquele $a$</em>, isto é, mostra $d=b-b^*(a)$. Isso é intencional: com anos perto de 2000, $a$ e $b$ se compensam tanto que um controle direto de $b$ seria impossível de acertar. Quando $d=0$, a reta passa pelo ponto das médias, e a parábola à direita (a SEQ em função de $b$, para o $a$ escolhido) está no vértice.</p>

      <div class="demo" id="demo-rr">
        <div class="controls">
          <label>a <input type="range" id="rr-a" min="0" max="1" step="0.005" value="0.82" aria-label="Inclinação a"> <output id="rr-av">0,820</output></label>
          <label>d = b − b*(a) <input type="range" id="rr-d" min="-20" max="20" step="0.1" value="0" aria-label="Deslocamento vertical da reta, b menos o melhor b"> <output id="rr-dv">0,0</output></label>
          <label><input type="checkbox" id="rr-media" checked> mostrar a média</label>
          <button id="rr-b" type="button">Melhor b para este a</button>
          <button id="rr-otimo" type="button">Reta de mínimos quadrados</button>
        </div>
        <div class="panels two">
          <canvas id="rr-dados" role="img" aria-label="Dados de expectativa de vida, a reta escolhida e os erros"></canvas>
          <canvas id="rr-seq" role="img" aria-label="A SEQ como função de b para o a escolhido: uma parábola"></canvas>
        </div>
        <div class="readout" id="rr-readout" aria-live="polite"></div>
        <div class="legend">
          <span><i style="border-color:var(--ink)"></i>observado $y_i$</span>
          <span><i style="border-color:var(--acento)"></i>reta e estimativas $\widehat{y_i}$</span>
          <span><i style="border-color:var(--alerta)"></i>erro $e_i$ e erro ao quadrado $e_i^2$</span>
          <span><i style="border-color:var(--ok)"></i>1965 e 82 anos, lidos na reta (e o vértice à direita)</span>
          <span><i style="border-top-style:dashed;border-color:var(--ink-soft)"></i>modelo da média</span>
        </div>
      </div>
      <p>Para explorar: (1) comece em $a=0{,}82$ com $d=0$. A reta passa pelo ponto das médias, mas está inclinada demais, e o $R^2$ é só 0,44. (2) Reduza $a$ aos poucos e veja a SEQ cair. (3) Mexa em $d$ com $a$ fixo: a SEQ sobe dos dois lados, e $d=0$ é o fundo da parábola. (4) Aperte <em>Reta de mínimos quadrados</em> e confira a SEQ mínima. (5) Ponha $a=0{,}4745$ e use <em>Melhor b para este a</em>: o $R^2$ cai só de 0,9864 para 0,9863, apesar de $a$ e $b$ terem mudado. A SEQ tem um <em>vale comprido</em>, em que muitos pares $(a,b)$ são quase tão bons quanto o ótimo, e a célula de Python mais abaixo mostra isso num mapa de contornos.</p>

      <h2 id="r2" data-toc="Quão boa é a reta? R²">Quão boa é a reta? O coeficiente de determinação</h2>
      <p>Uma reta bem ajustada: ótimo. Mas <em>quão</em> bem? A medida mais popular compara a reta com o melhor modelo que ignora o ano, o modelo da média. Chame de $\mathrm{SEQM}$ a SEQ da média ($m=\bar y$) e de $\mathrm{SEQ}$ a da reta. O <b>coeficiente de determinação</b> é a melhora, em termos relativos:</p>
      $$R^2=\frac{\mathrm{SEQM}-\mathrm{SEQ}}{\mathrm{SEQM}}.$$
      <p>Se a reta não melhora nada em relação à média, $R^2=0$. Se os pontos estão perfeitamente alinhados, $\mathrm{SEQ}=0$ e $R^2=1$. Para a reta ótima, $R^2$ fica sempre entre $0$ e $1$. (Por quê? Está no último exercício.) Para uma reta qualquer, ele pode até ser negativo, o que significa que a reta é <em>pior</em> que usar só a média. A leitura da demo avisa quando isso acontece.</p>
      <p>Dá para dizer, de forma informal, que o $R^2$ é a fração da variação de $y$ que é <em>explicada</em> pela variação de $x$ através da reta.</p>

      <aside class="box atencao">
        <p class="tag">R² alto não prova causa</p>
        <p>Se $x$ causa $y$, é esperado um $R^2$ alto. Mas o contrário é falso: $R^2$ alto <em>não</em> mostra que exista relação de causa e efeito. Os dois podem variar juntos por motivos diversos, ou ambos podem ser influenciados por um terceiro fator. Se anotássemos todos os dias do ano o número de sorvetes vendidos e o de afogamentos, esperaríamos um $R^2$ alto (calor leva mais gente à praia e ao sorvete), e ninguém concluiria que sorvete causa afogamento. Regressão mede <em>relação</em>, não <em>causa</em>.</p>
      </aside>
      <aside class="box atencao">
        <p class="tag">R² baixo não significa ausência de relação</p>
        <p>O inverso também vale. Se $y=x^2$ e os $x$ são simétricos em torno de zero, a reta de mínimos quadrados é horizontal e o $R^2$ é exatamente $0$, apesar de $y$ ser uma função <em>perfeita</em> de $x$. Um $R^2$ baixo diz apenas que o <em>modelo linear</em> não serve para estimar $y$ a partir de $x$. (Veja o exercício 3.)</p>
      </aside>

      <h2 id="voltando" data-toc="Voltando às perguntas">Voltando às duas perguntas</h2>
      <p>Com os nove dados de expectativa de vida, o método dá</p>
      $$a^*\approx0{,}4702,\qquad b^*\approx-870{,}70,\qquad R^2\approx0{,}9864,$$
      <p>ou seja, $y=0{,}4702\,x-870{,}70$. A expectativa de vida cresceu, em média, cerca de $0{,}47$ ano por ano (quase um ano a cada dois), e o $R^2$ muito alto diz que a reta descreve bem esse período. As respostas:</p>
      <ul>
        <li><b>1965:</b> $0{,}4702\cdot1965-870{,}70\approx53{,}2$ anos. É uma <em>interpolação</em>, pois 1965 está entre 1960 e 1970, dentro da faixa dos dados. Estimativas assim costumam ser confiáveis.</li>
        <li><b>82 anos:</b> $x=(82+870{,}70)/0{,}4702\approx2026$. Aqui o ano está <em>depois</em> do último dado (2010): é uma <em>extrapolação</em>.</li>
      </ul>
      <aside class="box atencao">
        <p class="tag">Cuidado ao extrapolar</p>
        <p>O $R^2$ mede o ajuste <em>dentro</em> da faixa observada. Fora dela, o modelo está apostando que a tendência continua exatamente igual, e nada nos dados garante isso. Uma reta cresce para sempre, mas ninguém espera que a expectativa de vida cresça para sempre ao mesmo ritmo. Estimar fora da faixa dos dados é possível, mas deve ser feito com muita cautela. O exercício 4 convida você a conferir o que a reta previu com o que o IBGE mediu depois.</p>
      </aside>

      <h2 id="planilha" data-toc="Na planilha">Faça na planilha</h2>
      <p>Tudo que fizemos cabe numa planilha, e é assim que muita gente faz na prática. A planilha abaixo é editável: clique numa célula para ver ou mudar a fórmula (fórmulas começam com <code>=</code>, argumentos separados por <code>;</code>, como no Excel em português). Mude um dado e tudo se recalcula.</p>
      <p>As células destacadas estão <b>vazias de propósito</b>. A ordem sugerida: (1) $a^*$ e $b^*$ em <code>H1</code> e <code>H2</code>, com <code>INCLINAÇÃO</code> e <code>INTERCEPÇÃO</code>; (2) a coluna <code>C</code> (estimativa $a\,x+b$, travando as referências de $a$ e $b$ com um cifrão antes da letra e outro antes do número, ou apertando F4; use <em>Ver solução</em> se quiser ver como fica), a coluna <code>D</code> (erro) e a coluna <code>E</code> (erro ao quadrado); (3) a SEQ em <code>H3</code>; (4) a SEQ do modelo da média em <code>H4</code>, que é $n$ vezes a variância (<code>CONT.NÚM</code> e <code>VAR.P</code>); (5) o $R^2$ em <code>H5</code> e a previsão para 1965 em <code>H6</code>. O botão <em>Conferir</em> compara com os valores corretos; <em>Ver solução</em> preenche tudo.</p>

      <div id="plan-reg"></div>

      <p>Duas coisas para testar depois de preencher. Primeiro, troque os valores de <code>H1</code> e <code>H2</code> por números seus e veja a SEQ subir: é a parábola da demo, agora com as suas mãos. Segundo, confira que <code>=RQUAD(B2:B10;A2:A10)</code> dá o mesmo $R^2$ que a sua conta por (SEQM − SEQ)/SEQM.</p>

      <details>
        <summary>No Excel, com Solver</summary>
        <div class="body">
          <p>Se preferir o Excel (ou o LibreOffice), <a href="../planilhas/regressao-linear.xlsx" download>baixe a planilha pronta (.xlsx)</a>, com os mesmos dados e as fórmulas já escritas nas células de resultado. Para o Excel, os nomes das funções são:</p>
          <ul>
            <li>Coeficientes da reta: <code>=INCLINAÇÃO(y;x)</code> e <code>=INTERCEPÇÃO(y;x)</code>.</li>
            <li>$R^2$: <code>=RQUAD(y;x)</code>. Previsão para um $x$ qualquer: <code>=PREVISÃO.LINEAR(x;y;x_conhecidos)</code>.</li>
            <li>Sem fórmula nenhuma: gráfico de dispersão, <em>Adicionar Linha de Tendência</em> (linear), marcando <em>Exibir Equação</em> e <em>Exibir o valor de R-quadrado</em>.</li>
            <li><b>Solver</b> (aba <em>Dados</em>, depois de ativar o suplemento): minimize a célula da SEQ, variando as células de $a$ e $b$. Na planilha baixada, <code>H1</code> e <code>H2</code> são números (palpites ruins, de propósito) e a SEQ está em <code>H3</code>, pronta para o Solver. As fórmulas exatas estão em <code>J1</code> e <code>J2</code>, para você comparar o que o Solver achou. É o equivalente da busca em grade da célula de Python, só que bem mais esperta.</li>
          </ul>
        </div>
      </details>

      <h2 id="python" data-toc="Em Python (opcional)">Em Python (opcional)</h2>
      <p>A planilha é a ferramenta natural para uma reta. O Python entra quando queremos algo que a planilha faz mal, como varrer milhares de pares $(a,b)$. O programa abaixo calcula a SEQ do modelo da média em três palpites, a reta de mínimos quadrados pelas fórmulas do texto, as duas previsões e, por fim, um <em>Solver caseiro</em>: uma busca em grade que testa muitos pares e fica com o de menor SEQ. A segunda figura mostra o mapa de contornos da SEQ, onde o vale comprido aparece.</p>
      <details>
        <summary>Abrir a célula de Python</summary>
        <div class="body">
          <p>Esta é a versão com <b>lacunas</b>. Deixei palpites errados no lugar de propósito: rode antes de corrigir, para ver o estrago. Depois preencha as lacunas (<code>complete</code>) e compare. Se travar, abra <em>Ver solução</em>.</p>
          <div class="pycell" data-title="Mínimos quadrados: do vértice ao Solver caseiro"
               data-starter="../py/regressao_lacunas.py"
               data-solution="../py/regressao_solucao.py"></div>
          <p>Repare no resultado da busca em grade: o par $(a,b)$ que ela acha pode diferir bastante de $(a^*,b^*)$ e, ainda assim, ter uma SEQ quase igual. É o vale comprido da demo. Por isso, quando existe fórmula fechada, ela é preferível à busca, e quando não existe (modelos mais complicados, como o logístico, mais adiante no livro) a busca precisa ser mais esperta que uma grade.</p>
        </div>
      </details>

      <h2 id="exercicios">Exercícios</h2>

      <aside class="box exercicio">
        <p class="tag">1. A mediana também minimiza algo</p>
        <p>Para os dados $y_1=1,\ y_2=2,\ y_3=3,\ y_4=4,\ y_5=6$, faça o gráfico de $\mathrm{SVA}(m)=|y_1-m|+\dots+|y_5-m|$ (a soma dos erros em valor absoluto) para $m$ entre $0$ e $7$. Mostre que o $m$ que a minimiza é a <b>mediana</b> dos dados, e não a média. (Isso mostra que o critério escolhido, quadrado ou valor absoluto, muda a resposta.)</p>
      </aside>
      <details>
        <summary>Solução</summary>
        <div class="body">
          <p>Cada termo $|y_i-m|$ é uma <em>reta em forma de V</em>, e a soma é uma função linear por partes, com inclinação (número de $y_i$ abaixo de $m$) $-$ (número de $y_i$ acima de $m$). Entre $2$ e $3$ há dois dados abaixo e três acima, então a inclinação é $-1$ e a função desce; entre $3$ e $4$ são três abaixo e dois acima, inclinação $+1$, e a função sobe. O mínimo está, portanto, em $m=3$, o dado do meio, a mediana, com $\mathrm{SVA}(3)=2+1+0+1+3=7$. A média é $3{,}2$ e dá $\mathrm{SVA}(3{,}2)=7{,}2$, pior. Com os quadrados, o mínimo seria a média; com os valores absolutos, é a mediana.</p>
        </div>
      </details>

      <aside class="box exercicio">
        <p class="tag">2. Outra fórmula para a variância</p>
        <p>Mostre que $\mathrm{Var}(y)=\overline{y^2}-\bar y^{\,2}$, em que $\overline{y^2}$ é a média dos $y_i^2$.</p>
      </aside>
      <details>
        <summary>Solução</summary>
        <div class="body">
          <p>Desenvolva o quadrado e some:</p>
          $$\frac1n\sum(y_i-\bar y)^2=\frac1n\Big(\sum y_i^2-2\bar y\sum y_i+n\bar y^{\,2}\Big)=\overline{y^2}-2\bar y\cdot\bar y+\bar y^{\,2}=\overline{y^2}-\bar y^{\,2}.$$
          <p>Na segunda igualdade usamos $\frac1n\sum y_i=\bar y$. (Esta é a fórmula que a calculadora e a planilha usam: ela dispensa calcular um erro por observação.)</p>
        </div>
      </details>

      <aside class="box exercicio">
        <p class="tag">3. Relação perfeita, R² zero</p>
        <p>Tome $x=-3,-2,-1,0,1,2,3$ e $y=x^2$. Calcule $a^*$, $b^*$ e $R^2$ da reta de mínimos quadrados. O que isso diz sobre o $R^2$ como medida de <q>relação</q> entre as variáveis?</p>
      </aside>
      <details>
        <summary>Solução</summary>
        <div class="body">
          <p>Aqui $\bar x=0$ e $\bar y=4$. Como $x$ é simétrico e $y=x^2$ é par, $\sum x_iy_i=\sum x_i^3=0$. A fórmula de $a^*$ tem numerador $\sum x_iy_i-\frac1n\sum x_i\sum y_i=0-0=0$, então $a^*=0$ e $b^*=\bar y-0=4$: a melhor reta é a horizontal em $y=4$, que é o modelo da média. Logo $\mathrm{SEQ}=\mathrm{SEQM}$ e $R^2=0$. As variáveis estão ligadas por uma relação <em>exata</em> ($y=x^2$), mas o $R^2$ só mede o quanto <em>uma reta</em> explica $y$, e aqui ela não explica nada.</p>
        </div>
      </details>

      <aside class="box exercicio">
        <p class="tag">4. A reta acertou?</p>
        <p>A reta da página prevê cerca de $80{,}5$ anos para 2023. Procure o valor mais recente publicado pelo IBGE para a expectativa de vida ao nascer no Brasil e compare com a previsão. A reta acertou? Se não, de que lado errou e por quê? O que isso ensina sobre extrapolar um modelo linear? (A <em>Tábua completa de mortalidade</em> do IBGE traz a série.)</p>
      </aside>
      <details>
        <summary>Orientação</summary>
        <div class="body">
          <p>A resposta depende do dado que você encontrar, então confira com a fonte. O que o exercício quer que você observe é a distância entre o que o modelo prevê <em>fora</em> da faixa dos dados e o que realmente aconteceu, e que o $R^2$ de $0{,}9864$, calculado <em>dentro</em> da faixa, não avisa disso. Se a reta erra para mais, a tendência perdeu fôlego depois de 2010, e uma reta, por construção, não consegue perder fôlego.</p>
        </div>
      </details>

      <aside class="box exercicio">
        <p class="tag">5. Por que R² está entre 0 e 1</p>
        <p>Mostre que, para a reta de mínimos quadrados, vale $0\le R^2\le1$. Dica: o modelo da média é um caso particular do modelo da reta. Qual valor de $a$ o reproduz?</p>
      </aside>
      <details>
        <summary>Solução</summary>
        <div class="body">
          <p>Com $a=0$ e $b=\bar y$, a reta é horizontal em $\bar y$, e $\mathrm{SEQ}(0,\bar y)=\mathrm{SEQM}$. Como $(a^*,b^*)$ minimiza a SEQ entre <em>todos</em> os pares, inclusive esse, temos $\mathrm{SEQ}\le\mathrm{SEQM}$. Logo o numerador de $R^2$ é $\ge0$ e, como $\mathrm{SEQ}\ge0$, $R^2\le1$. Isso vale para a reta ótima. Uma reta qualquer pode ser pior que a média, e aí o $R^2$ calculado com a mesma fórmula fica negativo (aparece na demo).</p>
        </div>
      </details>
"""

import json
from reg_dados import cfg_planilha

SCRIPTS = """  <script src="../assets/reg-core.js"></script>
  <script src="../assets/reg-demo.js"></script>
  <script>
    RegDemo.montar("rm", "media");
    RegDemo.montar("rr", "reta");
  </script>
  <script src="../assets/sheet-core.js"></script>
  <script src="../assets/sheet-ui.js"></script>
  <script>
    SheetUI.montar("plan-reg", """ + json.dumps(cfg_planilha(), ensure_ascii=False) + """);
  </script>
  <script src="../assets/pyrunner.js"></script>"""

page(
    fname="regressao-linear.html",
    title="Regressão linear: a melhor reta",
    h1="Regressão linear: a melhor reta",
    lede="Como estimar uma grandeza a partir de outra? Começamos pelo palpite mais simples, a média, descobrimos que ele é o melhor possível no sentido dos mínimos quadrados, e subimos um degrau: a reta.",
    meta="Ajuda ler antes: nada além de somatórios e da parábola do ensino médio. Leva a: <em>Correlação não é causalidade</em>, <em>Malthus e o modelo exponencial</em> e <em>Lei de potência</em>, todas em breve. Leitura de uns 40 minutos.",
    body=CORPO,
    prev=[],
    nxt=[("Correlação não é causalidade", "correlacao-causalidade.html"), ("Malthus e o modelo exponencial", "malthus.html"), ("Lei de potência (Pareto)", None)],
    scripts=SCRIPTS,
)
