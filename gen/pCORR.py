# -*- coding: utf-8 -*-
"""Página: Correlação não é causalidade.   Rodar:  cd gen && python3 pCORR.py   (escreve ../paginas/correlacao-causalidade.html)

Base no livro (cap. 1, seção 1: "Correlação não significa causalidade" e "R² baixo não significa ausência de relação"),
bem ampliada: fator comum (demo), correlação parcial (planilha), caminhadas aleatórias (demo e Python) e experimentos.
TODOS os dados desta página são sintéticos e avisados como tais. Números conferidos em tests/corr-core.test.js
e gen/corr_dados.py.
"""
import json
from tpl import page
from corr_dados import cfg_planilha

CORPO = r"""
      <h2 id="regra" data-toc="A regra e o r">A regra conhecida, e o coeficiente de correlação</h2>
      <p>Você já viu na página de <a href="regressao-linear.html">regressão linear</a> a advertência: $R^2$ alto <em>não</em> prova que $x$ causa $y$, e $R^2$ baixo <em>não</em> prova que não há relação. Aqui vamos entender <em>por que</em>, ver o fenômeno acontecer com dados que a gente controla e aprender a desconfiar de um $R^2$ alto na hora certa.</p>
      <p>Antes, um nome. Para dois conjuntos de dados $x_1,\dots,x_n$ e $y_1,\dots,y_n$, o <b>coeficiente de correlação</b> é</p>
      $$r=\frac{\sum_{i=1}^{n}(x_i-\bar x)(y_i-\bar y)}{\sqrt{\sum_{i=1}^{n}(x_i-\bar x)^2\ \sum_{i=1}^{n}(y_i-\bar y)^2}},\qquad -1\le r\le1.$$
      <p>Ele tem o sinal da inclinação da reta de mínimos quadrados ($r&gt;0$ se $y$ tende a crescer com $x$), vale $\pm1$ quando os pontos estão exatamente numa reta e $0$ quando a reta não ajuda em nada. E o $R^2$ da reta de $y$ em $x$ é simplesmente $R^2=r^2$. O que vem a seguir vale igualmente para os dois: $r$ alto, em módulo, é a mesma coisa que $R^2$ alto.</p>

      <h2 id="quatro" data-toc="Por que andam juntas">Quando duas grandezas andam juntas</h2>
      <p>Suponha que $x$ e $y$ têm correlação alta. O que pode estar acontecendo? Pelo menos quatro coisas, e os dados sozinhos não dizem qual:</p>
      <div class="diagramas">
        <svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><marker id="ponta" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="var(--acento)"/></marker></defs></svg>
        <figure><svg viewBox="0 0 150 70" role="img" aria-label="x causa y"><circle cx="30" cy="35" r="20"/><circle cx="120" cy="35" r="20"/><text x="30" y="35">x</text><text x="120" y="35">y</text><path class="seta" d="M53,35 L95,35"/></svg><figcaption><b>1. x causa y</b><br>o caso que queremos encontrar</figcaption></figure>
        <figure><svg viewBox="0 0 150 70" role="img" aria-label="y causa x"><circle cx="30" cy="35" r="20"/><circle cx="120" cy="35" r="20"/><text x="30" y="35">x</text><text x="120" y="35">y</text><path class="seta" d="M97,35 L55,35"/></svg><figcaption><b>2. y causa x</b><br>causalidade reversa</figcaption></figure>
        <figure><svg viewBox="0 0 150 100" role="img" aria-label="z causa x e y"><circle cx="75" cy="22" r="18"/><circle cx="30" cy="78" r="18"/><circle cx="120" cy="78" r="18"/><text x="75" y="22">z</text><text x="30" y="78">x</text><text x="120" y="78">y</text><path class="seta" d="M64,37 L40,62"/><path class="seta" d="M86,37 L110,62"/><path class="nada" d="M50,78 L100,78"/></svg><figcaption><b>3. fator comum z</b><br>x e y não se afetam</figcaption></figure>
        <figure><svg viewBox="0 0 150 70" role="img" aria-label="coincidência"><circle cx="30" cy="35" r="20"/><circle cx="120" cy="35" r="20"/><text x="30" y="35">x</text><text x="120" y="35">y</text><path class="nada" d="M53,35 L95,35"/></svg><figcaption><b>4. coincidência</b><br>nenhuma ligação, e acontece</figcaption></figure>
      </div>
      <p>O sorvete e o afogamento são o caso 3. A temperatura $z$ leva mais gente a tomar sorvete e mais gente à praia e à piscina. Sorvete e afogamento não se afetam, mas variam juntos. O fator comum é chamado de <b>variável de confusão</b> (ou <em>confundidor</em>).</p>

      <h2 id="fator" data-toc="O fator comum, na prática">O fator comum, na prática</h2>
      <p>Para ver o mecanismo de perto, construí uma pequena fábrica de dados. Os números são <b>sintéticos</b>, inventados aqui, para que a gente <em>saiba</em> a verdade e possa ver o que a regressão consegue (ou não) enxergar. Em cada um de 365 dias há uma temperatura $T$ que varia com as estações; os sorvetes vendidos são $S=\alpha\,T+\text{ruído}$ e os afogamentos são $A=\beta\,T+\gamma\,S+\text{ruído}$. Com $\gamma=0$, o sorvete <em>não tem nenhum efeito</em> sobre os afogamentos.</p>
      <p>Na dispersão à esquerda cada ponto é um dia. A reta tracejada é a regressão de afogamentos em sorvetes. À direita, o ano inteiro: temperatura, sorvetes e afogamentos sobem e descem juntos.</p>

      <div class="demo" id="demo-cf">
        <div class="controls">
          <label>α (T → sorvetes) <input type="range" id="cf-alfa" min="0" max="4" step="0.1" value="2" aria-label="Efeito da temperatura nos sorvetes"> <output id="cf-alfav">2,0</output></label>
          <label>β (T → afogamentos) <input type="range" id="cf-beta" min="0" max="0.6" step="0.05" value="0.3" aria-label="Efeito da temperatura nos afogamentos"> <output id="cf-betav">0,30</output></label>
          <label>γ (sorvete → afogamentos) <input type="range" id="cf-gama" min="0" max="0.3" step="0.01" value="0" aria-label="Efeito direto do sorvete nos afogamentos"> <output id="cf-gamav">0,00</output></label>
          <label>ruído <input type="range" id="cf-ruido" min="0.2" max="3" step="0.1" value="1" aria-label="Quantidade de ruído"> <output id="cf-ruidov">1,0</output></label>
          <label><input type="checkbox" id="cf-cor" checked> colorir pela temperatura</label>
          <label><input type="checkbox" id="cf-retas" checked> retas dentro de cada faixa</label>
          <button id="cf-novo" type="button">Outros 365 dias</button>
          <button id="cf-volta" type="button">Valores iniciais</button>
        </div>
        <div class="panels two">
          <canvas id="cf-dispersao" role="img" aria-label="Afogamentos por sorvetes vendidos, um ponto por dia"></canvas>
          <canvas id="cf-ano" role="img" aria-label="Temperatura, sorvetes e afogamentos ao longo do ano"></canvas>
        </div>
        <div class="readout" id="cf-readout" aria-live="polite"></div>
        <div class="legend">
          <span><i style="border-color:var(--ink);border-top-style:dashed"></i>reta de afogamentos em sorvetes (todos os dias)</span>
          <span><i style="border-color:var(--acento)"></i>retas dentro de cada faixa de temperatura (do azul, frio, ao vermelho, quente)</span>
        </div>
      </div>

      <p>Para explorar: (1) Nos valores iniciais, a correlação entre sorvetes e afogamentos é de cerca de $0{,}76$ ($R^2\approx0{,}57$): mais da metade da variação dos afogamentos parece "explicada" pelos sorvetes, e a reta tem inclinação positiva. (2) Marque <em>colorir pela temperatura</em>: os dias frios (azuis) estão no canto inferior esquerdo e os quentes (vermelhos) no superior direito. A relação aparece porque os dias <em>quentes</em> têm mais de tudo. (3) Olhe as retas coloridas, dentro de cada faixa de temperatura: ficam muito mais planas que a tracejada. Dentro de uma faixa estreita de temperatura, vender mais sorvete <em>não</em> vem junto com mais afogamentos. (4) Zere $\alpha$ ou $\beta$: sem a temperatura ligada a uma das duas, a correlação some. (5) Diminua o <em>ruído</em> até $0{,}3$: o $R^2$ passa de $0{,}9$, e a causa é a mesma, nenhuma. Um $R^2$ ainda mais alto não diz nada sobre causa. (6) Agora dê ao sorvete um efeito <em>de verdade</em>, $\gamma=0{,}2$, e compare a correlação "controlando a temperatura": ela reaparece, porque agora existe um efeito direto.</p>

      <h2 id="controlar" data-toc="Controlar um fator">Como "controlar" um fator</h2>
      <p>A leitura da demo mostra uma segunda correlação, <em>controlando a temperatura</em>. A ideia é tirar de cada variável a parte que a temperatura explica, e correlacionar o que sobrou. Concretamente, calculamos a reta de $S$ em $T$ e a reta de $A$ em $T$ e olhamos para os <b>resíduos</b>, os erros $e_i=y_i-\widehat{y_i}$ da página de regressão:</p>
      $$e^{S}_i=S_i-(a_S\,T_i+b_S),\qquad e^{A}_i=A_i-(a_A\,T_i+b_A).$$
      <p>Os resíduos são o que a temperatura <em>não</em> explica. A correlação entre $e^S$ e $e^A$ é a <b>correlação parcial</b> de $S$ e $A$ controlando $T$. No exemplo sem efeito direto, ela fica perto de zero (cerca de $0{,}03$): tirada a temperatura, sorvete e afogamento não têm mais nada em comum.</p>
      <aside class="box atencao">
        <p class="tag">Controlar só ajuda se você mediu o fator certo</p>
        <p>Dá para controlar apenas o que está na tabela. Se o fator comum não foi medido (ou nem foi imaginado), a correlação parcial continua enganando. Muitas das grandes disputas sobre causalidade em ciências sociais são disputas sobre <em>quais fatores comuns existem</em>.</p>
      </aside>

      <h2 id="planilha" data-toc="Na planilha">Faça na planilha</h2>
      <p>A conta cabe numa planilha, com as funções que você já conhece. A tabela tem 24 meses de dados, também <b>inventados</b> para a aula: temperatura média, sorvetes vendidos (em milhares) e afogamentos registrados no mês. As células destacadas estão vazias. A ordem sugerida: (1) <code>H1</code>, a correlação entre sorvetes e afogamentos, com <code>CORREL</code>, e <code>H2</code>, o $R^2$ da reta de afogamentos em sorvetes, com <code>RQUAD</code>; (2) as retas de cada variável contra a temperatura, em <code>H3</code> a <code>H6</code>, com <code>INCLINAÇÃO</code> e <code>INTERCEPÇÃO</code>; (3) os resíduos das colunas <code>E</code> (sorvetes) e <code>F</code> (afogamentos), que são o dado menos a reta, com a referência dos parâmetros travada; (4) a correlação parcial em <code>H7</code>, que é a correlação entre as duas colunas de resíduos. Para repetir uma fórmula nas linhas de baixo, clique na célula e use <em>Copiar fórmula para baixo</em>.</p>

      <div id="plan-corr"></div>

      <p>Compare <code>H1</code> e <code>H7</code>: a correlação bruta é de $0{,}93$, e controlando a temperatura vai a $-0{,}09$. Agora o Excel: <a href="../planilhas/correlacao.xlsx" download>baixe a planilha (.xlsx)</a>, com as mesmas fórmulas e o gráfico de dispersão.</p>

      <h2 id="coincidencia" data-toc="Coincidência">Quando não há nem fator comum: a coincidência</h2>
      <p>O caso 4 é o mais traiçoeiro, porque parece que dispensa explicação: duas séries <em>sem nenhuma ligação</em>, e ainda assim com $R^2$ alto. Isso acontece, e não é raro, sobretudo com séries no tempo que <b>têm tendência</b>, isto é, que sobem ou descem aos poucos, como o PIB, a população ou o preço de qualquer coisa.</p>
      <p>O modelo mais simples de uma série assim é a <b>caminhada aleatória</b>: em cada passo, soma-se um número sorteado, $X_t=X_{t-1}+\varepsilon_t$, com $\varepsilon_t$ de média zero. Ela não tem destino, vai para onde o acaso levar. Agora sorteie <em>duas</em> caminhadas, sem ligação nenhuma, e regrida uma na outra:</p>

      <div class="demo" id="demo-cw">
        <div class="controls">
          <button id="cw-novo" type="button">Sortear outro par</button>
          <button id="cw-mil" type="button">Sortear 1000 pares</button>
          <label><input type="checkbox" id="cw-dif"> olhar as variações (a diferença entre passos seguidos)</label>
        </div>
        <div class="panels two">
          <canvas id="cw-serie" role="img" aria-label="Duas séries independentes ao longo de 50 passos"></canvas>
          <canvas id="cw-disp" role="img" aria-label="Dispersão de uma série contra a outra, com a reta de mínimos quadrados"></canvas>
        </div>
        <div class="readout" id="cw-readout" aria-live="polite"></div>
      </div>

      <p>Clique em <em>Sortear outro par</em> algumas vezes e olhe o $R^2$. Em muitos pares ele é pequeno, mas de vez em quando é grande, e as séries parecem "acompanhar" uma à outra por longos trechos. Clique em <em>Sortear 1000 pares</em>: com 50 passos, o $R^2$ médio entre duas caminhadas <em>independentes</em> é de cerca de $0{,}24$, e <b>cerca de 1 em cada 6 pares tem $R^2$ acima de $0{,}5$</b>. Se um analista ficasse sorteando séries e guardasse as que "se relacionam", encontraria muitas.</p>
      <p>Marque agora <em>olhar as variações</em>: as séries viram ruído, e o $R^2$ cai para perto de zero em quase todos os pares (média em torno de $0{,}02$). A ilusão estava em olhar os <em>níveis</em>, que carregam tendência, em vez das <em>variações</em>. Esse é um remédio padrão: ao relacionar duas séries no tempo, desconfie do $R^2$ dos níveis e compare com o das variações.</p>

      <details>
        <summary>Em Python: mil pares, cinco mil pares (opcional)</summary>
        <div class="body">
          <p>A planilha faz mal a simulação em massa, e o Python faz bem. A célula abaixo sorteia 5000 pares de caminhadas independentes, calcula o $R^2$ nos níveis e nas variações e desenha os histogramas. Está com lacunas (o trecho <code>complete</code>): rode antes de completar, para ver o estrago, e abra <em>Ver solução</em> se travar.</p>
          <div class="pycell" data-title="Regressão espúria: R² entre séries independentes"
               data-starter="../py/correlacao_lacunas.py"
               data-solution="../py/correlacao_solucao.py"></div>
        </div>
      </details>

      <h2 id="reversa" data-toc="Causalidade reversa">O caso 2: quem causa quem?</h2>
      <p>No caso 2, a flecha vai no sentido oposto ao que imaginamos. Um exemplo clássico: quanto maior o número de bombeiros no local de um incêndio, maior costuma ser o dano. Ninguém conclui que bombeiros <em>causam</em> danos: o incêndio grande atrai mais bombeiros. A correlação é real e a flecha é a inversa. Com dados observacionais, a direção da flecha é uma pergunta que precisa de argumentos <em>de fora</em> dos dados (a ordem dos acontecimentos no tempo, o conhecimento do mecanismo).</p>

      <h2 id="experimento" data-toc="Como chegar à causa">Como se chega a uma causa</h2>
      <p>Se não dá para concluir causa de uma regressão em dados observados, o que dá? A resposta mais forte é o <b>experimento aleatorizado</b>. Em vez de observar quanto sorvete cada dia tem, <em>decidimos</em> o valor de $x$ por sorteio. Se a gente joga uma moeda para decidir quem recebe o tratamento, nenhum fator $z$ pode estar influenciando $x$, porque o único "motivo" de $x$ é a moeda. Isso <em>apaga a flecha de $z$ para $x$</em> no caso 3, e a correlação que sobrar entre $x$ e $y$ só pode vir de $x$ afetando $y$ (ou do acaso, que a estatística sabe quantificar).</p>
      <aside class="box">
        <p class="tag">Se liga!</p>
        <p>Para dizer que $x$ causa $y$, não basta um $R^2$ alto. É preciso <em>eliminar as explicações alternativas</em>: o acaso, a flecha inversa e os fatores comuns. O experimento aleatorizado faz isso por construção. Quando não se pode experimentar (nem sempre é ético ou possível, como em pesquisas sobre o efeito do tabaco), a causa vem de um conjunto de evidências: consistência entre estudos, ordem no tempo, mecanismo plausível, controle dos fatores conhecidos, efeito que cresce com a dose.</p>
      </aside>

      <h2 id="baixo" data-toc="R² baixo">O caminho inverso: R² baixo, relação forte</h2>
      <p>A outra metade da advertência: $R^2$ (ou $r$) baixo não prova ausência de relação. O coeficiente de correlação só enxerga relações <em>lineares</em>. Se $y=x^2$ com $x$ simétrico em torno de zero, $y$ é uma função <em>perfeita</em> de $x$ e ainda assim $r=0$: para $x$ positivo, $y$ cresce, e para $x$ negativo, $y$ decresce, e as duas inclinações se anulam. É o exercício 3 da página de regressão. A lição é a mesma de antes, vista pelo outro lado: um número resume uma relação, e nenhum número substitui <em>olhar o gráfico</em>.</p>

      <h2 id="exercicios">Exercícios</h2>

      <aside class="box exercicio">
        <p class="tag">1. Um confundidor seu</p>
        <p>Dê um exemplo, do seu cotidiano ou de ciências sociais, de duas grandezas $x$ e $y$ com correlação alta e sem relação causal direta, por causa de um fator comum $z$. Desenhe o diagrama de flechas e explique que dado você precisaria coletar para controlar $z$.</p>
      </aside>
      <details>
        <summary>Orientação</summary>
        <div class="body">
          <p>Há muitas respostas boas. Uma: tamanho da cidade ($z$) explica tanto o número de igrejas quanto o de crimes. Outra: renda ($z$) explica tanto o número de livros em casa quanto a nota no vestibular. O que importa é: (i) $z$ afeta $x$ e afeta $y$; (ii) $x$ e $y$ não se afetam diretamente (ou, pelo menos, não é isso que o dado mostra); (iii) para controlar $z$ é preciso <em>medir</em> $z$ nas mesmas unidades de $x$ e $y$ (por exemplo, a população de cada cidade) e calcular a correlação parcial.</p>
        </div>
      </details>

      <aside class="box exercicio">
        <p class="tag">2. Bombeiros e danos</p>
        <p>Em uma cidade, observou-se alta correlação entre o número de bombeiros enviados a um incêndio e o valor do dano. (a) Que diagrama de flechas explica? (b) Que dado extra ajudaria a separar o efeito dos bombeiros do efeito do tamanho do incêndio?</p>
      </aside>
      <details>
        <summary>Solução</summary>
        <div class="body">
          <p>(a) O tamanho do incêndio $z$ faz o número de bombeiros $x$ crescer (a flecha é de $z$ para $x$) e faz o dano $y$ crescer (de $z$ para $y$): fator comum, caso 3. Se olharmos apenas $x$ e $y$, parece que $x$ causa $y$, ou que $y$ causa $x$ (caso 2), mas o que há é $z$. (b) Uma medida do tamanho do incêndio <em>no momento da chegada</em> (área em chamas, por exemplo). Controlando esse tamanho, é possível perguntar se, para incêndios do mesmo tamanho inicial, enviar mais bombeiros reduz o dano, que é a pergunta de interesse e provavelmente tem sinal oposto ao da correlação bruta.</p>
        </div>
      </details>

      <aside class="box exercicio">
        <p class="tag">3. Lendo a demo</p>
        <p>Na demo do fator comum, coloque $\gamma=0$ e depois $\gamma=0{,}2$. Em cada caso, anote a correlação bruta e a correlação controlando a temperatura. O que cada par de números diz sobre a existência de um efeito direto do sorvete?</p>
      </aside>
      <details>
        <summary>Solução</summary>
        <div class="body">
          <p>Com $\gamma=0$: a correlação bruta é $0{,}76$ e a controlada é $0{,}03$. A correlação bruta é alta, mas some quando controlamos a temperatura: não há efeito direto, só o fator comum. Com $\gamma=0{,}2$: bruta $0{,}94$ e controlada $0{,}58$. A controlada continua alta, o que indica que, <em>mesmo descontada a temperatura</em>, sorvete e afogamento ainda se movem juntos, e isto é compatível com um efeito direto (neste exemplo ele existe por construção, e é o único jeito de a controlada ser alta). Moral: a correlação controlada é uma pista melhor que a bruta, mas só é boa para os fatores que você controlou.</p>
        </div>
      </details>

      <aside class="box exercicio">
        <p class="tag">4. Cigarro e câncer de pulmão</p>
        <p>Um estudo observacional, entre grupos de pessoas, encontra $R^2$ alto entre gramas de tabaco por dia e incidência de câncer de pulmão. (a) Esse $R^2$ demonstra que o cigarro causa câncer de pulmão? (b) Que fatores comuns você consegue imaginar, e como cada um deles poderia produzir a correlação sem que o tabaco tenha efeito? (c) Por que não se faz um experimento aleatorizado? (d) Mesmo assim, que tipo de evidência reunida ao longo dos anos sustenta a conclusão de que o cigarro causa câncer?</p>
      </aside>
      <details>
        <summary>Orientação</summary>
        <div class="body">
          <p>(a) Não: $R^2$ alto mostra relação, não causa. (b) Por exemplo, uma predisposição genética que aumente tanto a vontade de fumar quanto o risco de câncer, ou a ocupação (exposição a poluentes e hábito de fumar costumam andar juntos); em cada caso, o fator comum geraria a correlação sem efeito do tabaco, e seria preciso medi-lo para controlá-lo. (c) Seria antiético escolher por sorteio quem passará a fumar. (d) Estudos em populações diferentes e épocas diferentes que dão resultados consistentes; o fato de o hábito vir <em>antes</em> da doença; uma relação dose-resposta (mais cigarros, mais risco); o risco que cai em quem para de fumar; e a identificação, em laboratório, de substâncias do tabaco que causam alterações celulares. Nenhuma dessas evidências sozinha prova, mas juntas descartam as explicações alternativas.</p>
        </div>
      </details>

      <aside class="box exercicio">
        <p class="tag">5. Regressão espúria</p>
        <p>(a) Por que o $R^2$ entre duas caminhadas aleatórias independentes costuma ser alto, apesar de elas não terem relação nenhuma? (b) Por que o $R^2$ entre as <em>variações</em> não tem esse problema? (c) Se você quisesse relacionar o PIB de um país com a população dele ao longo de 50 anos, o que faria antes de confiar no $R^2$?</p>
      </aside>
      <details>
        <summary>Orientação</summary>
        <div class="body">
          <p>(a) Uma caminhada aleatória é a soma acumulada de passos sorteados, então ela vaga: em qualquer trecho, tende a subir ou a descer por um tempo, ou seja, tem uma <em>tendência local</em>. Duas séries assim são ambas "tendências", e a reta de mínimos quadrados casa uma tendência com a outra, mesmo sem relação nenhuma, e o $R^2$ não sabe distinguir tendência compartilhada de tendência casual. (b) Os passos (as variações) são sorteios independentes, sem tendência e sem memória, e entre dois conjuntos de números independentes a correlação fica perto de zero. (c) Comparar também as variações (por exemplo, as taxas de crescimento), e perguntar se a relação nos níveis sobrevive nas variações. As duas séries crescem ao longo do tempo, e isso por si só já produziria $R^2$ alto, mesmo se um nada tivesse a ver com o outro.</p>
        </div>
      </details>

      <aside class="box exercicio">
        <p class="tag">6. Para pensar: o que o experimento resolve</p>
        <p>Na demo do fator comum, imagine que, em vez de observar os dias, você <em>sorteia</em> quantos sorvetes serão vendidos em cada dia (distribuindo cupons por sorteio, por exemplo). Se o sorvete não afeta os afogamentos, que correlação entre sorvetes e afogamentos você espera? E se afetar, $\gamma=0{,}2$? Explique usando o diagrama.</p>
      </aside>
      <details>
        <summary>Orientação</summary>
        <div class="body">
          <p>Sorteando $S$, a temperatura deixa de influenciar os sorvetes, e some a flecha de $z$ para $x$ (no diagrama 3). Se $\gamma=0$, os afogamentos continuam subindo com a temperatura, mas $S$ agora é independente de $T$, e portanto a correlação entre $S$ e $A$ vai a perto de zero. Se $\gamma=0{,}2$, resta apenas o caminho direto, e a correlação entre $S$ e $A$ continua positiva: é exatamente o efeito do sorvete, e agora sim com sentido causal. Esse é o poder da aleatorização.</p>
        </div>
      </details>
"""

SCRIPTS = """  <script src="../assets/corr-core.js"></script>
  <script src="../assets/corr-demo.js"></script>
  <script>
    CorrDemo.montarFator("cf");
    CorrDemo.montarCaminhadas("cw");
  </script>
  <script src="../assets/sheet-core.js"></script>
  <script src="../assets/sheet-ui.js"></script>
  <script>
    SheetUI.montar("plan-corr", """ + json.dumps(cfg_planilha(), ensure_ascii=False) + """);
  </script>
  <script src="../assets/pyrunner.js"></script>"""

page(
    fname="correlacao-causalidade.html",
    title="Correlação não é causalidade",
    h1="Correlação não é causalidade",
    lede="Sorvete e afogamento sobem juntos, e ninguém acha que um causa o outro. Aqui a gente fabrica dados em que sabe a verdade, vê um R² alto sem causa nenhuma e aprende a desconfiar na hora certa.",
    meta="Ajuda ler antes: <a href=\"regressao-linear.html\">Regressão linear</a>. Leva a: <em>Previsão e extrapolação</em>, em breve. Todos os dados desta página são sintéticos. Leitura de uns 40 minutos.",
    body=CORPO,
    prev=[("Regressão linear: a melhor reta", "regressao-linear.html")],
    nxt=[("Previsão e extrapolação", None)],
    scripts=SCRIPTS,
)
