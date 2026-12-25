# Resoluções animadas

> **Em revisão (v2.14.0).** No app do Claude (só o Lucas acessa), cada animação tem a seleção
> Não revisada / Comentada / Aprovada, gravada na coleção `revisoes`, e um histórico de comentários
> (coleção `comentarios`, ver "Histórico de comentários", abaixo). O site
> público (GitHub Pages) só recebe as **aprovadas**: o banco no Supabase filtra pela situação, que vem do campo
> `revisao.estado` do roteiro; `python -m pipeline site <pasta> --revisao` gera a versão com todas,
> que é a publicada no app do Claude. Antes de cada pull request, exportar a coleção `revisoes`
> e gravar com `python -m pipeline animacoes revisoes <arquivo.json>`. Não produzir animações novas
> sem novo pedido.

Adicional à resolução comentada (que, desde a v3.2.0, é tirada do roteiro da animada, prova a prova: `docs/CRITERIOS.md`,
"Resolução"): um passo a passo animado, feito para
o aluno, com os conceitos físicos explícitos. No app, aparece o botão **Resolução animada**
ao lado de **Ver resolução** nas questões que têm roteiro.

Piloto (v2.8.0): Unesp 2025 Q78 (plano inclinado), ENEM 2023 Q98 (circuito) e Unicamp 2017
Q58 (gráfico v × t). Desde a v2.9.0 o trabalho segue por vestibular, ano a ano, começando pela
Unesp: 2026 completa (Q76–Q82) e 2025 completa (Q48, Q76–Q82, Q84, Q90).


## Histórico de comentários (v2.39.0)

Coleção `comentarios` do banco do app, um documento por comentário (nada é sobrescrito):

| Campo | Conteúdo |
|---|---|
| `questao` | id da questão |
| `autor` | id do usuário no artefato (nunca o nome, que o app busca na hora de mostrar) ou `"claude"` |
| `texto` | texto puro, com quebras de linha |
| `criadoEm` | data e hora em ISO 8601, UTC |
| `dataAproximada` | `true` só nos comentários anteriores à v2.39.0 sem horário exato |

- Para ler o que o Lucas pediu, consultar `comentarios` filtrando por `questao`, em ordem de `criadoEm`: vale o
  histórico inteiro, não só o último.
- Quando o Claude comenta uma resolução, cria um documento novo em `comentarios` com `autor: "claude"`, sem o
  prefixo "[Revisão do Claude]", e nunca edita nem apaga os existentes.
- O campo `comentario` de `revisoes` é uma cópia do último comentário feito no app, usada pela importação do
  pipeline.

## Formato "aula" (v2.15.0) — o estilo pedido pelo Lucas

As diretrizes de conteúdo e de desenho que vieram das revisões do Lucas estão na seção
"Diretrizes das revisões do Lucas", abaixo; ler antes de cada lote.

A resolução é dada como um professor faria na lousa:

- **Abertura** (opcional): quando há mais de um caminho, uma tela que os apresenta ("Há dois
  métodos..."). Os métodos ficam em **abas**; o aluno escolhe qual vê.
- **Telas** de cada método, com **blocos** que aparecem um a um, com pausa proporcional ao
  tamanho: `{"t": "texto", "html": "..."}` (negrito com `<b>` onde importa; LaTeX entre `\(` e
  `\)`), `{"t": "eq", "tex": "..."}` (uma equação por bloco), `{"t": "gabarito", "letra": "A"}` e
  `{"t": "fim"}`. Para análise de afirmativas (v2.26.0): `{"t": "alternativa", "letra": "A",
  "html": "..."}` (texto literal da alternativa, em destaque), `{"t": "veredito", "ok": true,
  "html": "..."}` (selo Verdadeira/Falsa seguido da justificativa) e `{"t": "citacao", "html":
  "..."}` (trecho do texto da prova entre aspas, em itálico).
- **Álgebra animada**: marque trechos com `\marca{id}{...}`. No bloco seguinte,
  `"cancelar": ["id", ...]` risca esses trechos da equação anterior antes de mostrar a nova;
  `"mover": ["id"]` leva o trecho (com a mesma marca nas duas equações) da posição antiga para a
  nova, como em "passar para o outro lado".
- **Preferir cancelamentos a contas intermediárias** (ex.: escrever 70 = 7 · 10 e cancelar o 7).
- **Cena** (modelo `diagrama`) só quando agrega: simulação se ajuda a entender o fenômeno,
  desenho estático se basta, nenhuma se o texto resolve. Cada tela diz o que mostrar
  (`cena.mostrar`) e quais animações rodam (`cena.animar`); `cena.destacar` faz piscar um
  elemento mostrado.
  Também vale um **modelo pronto** do app (ex.: `indicador-combustivel`, Unesp 2026 Q82); aí a
  tela usa `cena.estado` com os estados do modelo (em `MODELOS`, `pipeline/animacoes.py`).
- **Imagens em espelhos e lentes**: desenhar imagem virtual do lado virtual (atrás do espelho),
  com o tamanho dado pelo aumento (revisão do Lucas na Unesp 2026 Q79).
- Cada método termina com o gabarito e "Fim da resolução.".
- **Cancelamento**: o traço é um fundo diagonal no próprio termo marcado (canto inferior esquerdo ao
  superior direito, como o `\cancel`), sem medir a tela: assim acompanha o termo em qualquer escala
  (o painel do artefato reduz a página, e um traço posicionado por medida saía deslocado).
- **Movimento com aceleração uniforme**: no `trajeto`, `velocidades: [v0, v]` faz o corpo ir de v0
  a v uniformemente (`acelerado: true` é o caso que parte do repouso). Para sequências no mesmo
  ciclo (cai, depois desce junto com o prato), `fases: [{pontos, duracao, ...}, ...]`; o tipo
  `esticar` (mola) usa `fases` com `de`/`ate` (fator vertical) e `centro`.
  `rodar` (v2.27.0) gira o elemento em torno de `centro` do ângulo `de` ao `ate` (graus; pêndulo que desce
  e sobe), sozinho ou em `fases`; duas animações com as mesmas durações ficam sincronizadas. Cada fase pode
  ter o seu próprio `centro` (v2.28.0: pêndulo que passa a girar em torno de uma haste).
- **Resolução aprovada não se altera direto**: sugerir ao Lucas e esperar o aval; depois da mudança,
  ela volta à revisão.
- Exemplo completo: `data/animacoes/unesp-2026-q81.json` (dois métodos, cancelamento e mover).
- **Questões discursivas** (v2.38.0, Einstein Prova II): cada item começa com o seu texto literal (bloco `alternativa`,
  letra `a` ou `b`) e termina com "Resposta do item a: ..." em negrito; sem bloco `gabarito`, só o `fim`.

## Diretrizes das revisões do Lucas

O que o Lucas pediu nos comentários de revisão (Unesp 2019 a 2026, nov/2026), com a questão de
origem. Vale para toda resolução animada nova ou refeita: ler antes de produzir um lote e conferir
cada item antes de publicar no app para revisão.

### 1. Como o aluno resolveria

- **Resolver do jeito que o aluno vai fazer na prova**, seguindo o caminho que a questão sugere.
  Ex.: meia-vida térmica (Unesp 2019 Q80): meia-vida por meia-vida, com a temperatura inicial e a
  final de cada uma, e depois Q = m c ΔT.
- **Não assumir o que o problema não garante.** Um gráfico ou desenho que sugere uma informação
  não dada (ex.: meias-vidas de mesma duração) induz o aluno ao erro; nesse caso, sem gráfico.
- **Enunciar a fórmula antes de usá-la**: primeiro E<sub>p</sub> = m g h, depois os valores
  (2019 Q85); primeiro T<sub>y</sub> = T sen θ, mostrando o ângulo e o seno (ou cosseno) no
  triângulo retângulo, depois a conta (2022 Q77). Na segunda vez, o mesmo raciocínio mais rápido.
- **Ordem lógica das grandezas**: calcular primeiro o que se conserva e usá-lo depois. Ex.: na
  refração de ondas, a frequência primeiro; mantendo a frequência, o novo comprimento de onda
  (2022 Q81).
- **Áreas sob gráficos por partes simples**: figuras abaixo da curva (dois triângulos, não um
  triângulo "acima" que se subtrai) e cada parte com a sua conta antes da soma (2020 Q76).
- **Contas longas em etapas que o aluno reconhece**: em misturas, tomar 1 000 g, isolar o volume
  na fórmula da densidade antes de calcular, somar os volumes ("a cada 1 kg temos esse volume") e
  fechar com regra de três (2020 Q87).
- **Versão aproximada quando os valores são "feios"**: depois da resolução completa, refazer com
  valores arredondados (ex.: densidades 20 e 6; 528/170 ≈ 3), dizendo que na hora da prova
  aproximar é boa estratégia, e mostrar que o gabarito é o mesmo (2020 Q87, 2019 Q73).

### 2. Álgebra na lousa

- **Sinais corretos, sem módulo**: o aluno precisa se apropriar das fórmulas com o sinal. Ex.:
  imagem real, portanto invertida: p' > 0 e A < 0; A = −p'/p, os sinais de menos se cancelam
  (2020 Q80). Calor cedido: Q negativo, e o texto explica o sinal.
  Quando a questão pede o **módulo** de uma grandeza, calcular com módulos na fórmula final: a
  aceleração sai com sinal (a = −0,5 m/s²), mas a força pedida em módulo é |F<sub>R</sub>| = m|a| (Unicamp
  2026 Q14).
- **Demonstrar visualmente as passagens**: cancelamentos animados e termos que "passam para o
  outro lado" (ex.: de A = −p'/p até p = 5 000 p'). Na passagem de logaritmos, a **regra do
  tombamento** animada (2021 Q81): muitos alunos têm dificuldade com ela. "Tombar" vale só para o
  logaritmo de uma potência; na definição de logaritmo, dizer apenas que o número é o expoente da
  base (log I/I<sub>0</sub> = 6 ⇒ I/I<sub>0</sub> = 10<sup>6</sup>: o 6 é o expoente de 10; 2018 Q81).
- **Partir da lei que o aluno conhece**: para a gravidade, a 2ª lei de Newton (F<sub>Sol</sub> = m g, depois as
  massas se cancelam: Unicamp 2022 Q58); no MCU, a fórmula da velocidade (v = 2πR/T) e depois isolar T
  (Unicamp 2022 Q59).
- **Substituição passo a passo**: ao trocar uma grandeza por uma fração, escrever a fração no lugar dela
  (R = v²/g fica no numerador) e só depois organizar e cancelar (Unicamp 2022 Q59).
- **Unidades que se cancelam**: quando a grandeza aparece como razão com a mesma unidade em cima e
  embaixo, dizer que não é preciso converter (nm/nm na Unicamp 2024 Q40).
- **Desenvolvimento vertical**: uma passagem por linha, uma embaixo da outra; nada de encadear
  várias passagens na mesma linha com "⇒" (2016 Q79).
- **Sem produto vetorial**: alunos de ensino médio não o conhecem. Força magnética pela **regra da mão
  direita**, mostrada com o desenho de uma mão (polegar na corrente, dedos no campo, a força sai da
  palma); em questões de alternativas, testar cada uma por eliminação, na ordem em que o aluno faria:
  polaridade da pilha, polo do ímã, mão, força e efeito (2017 Q83).
- **Cancelamento só onde é algébrico** (fator comum, termo que aparece dos dois lados). Igualar
  membros de uma cadeia de igualdades não é cancelar.
- **O traço do cancelamento fica sobre o termo**, em qualquer tamanho de tela (2025 Q79 e Q81).
- **Entidades HTML** (`&lt;`) nunca: usar os caracteres `<`, `>` e `&` (2021 Q78, enunciado).

### 3. Fidelidade do desenho

- **O desenho segue a figura da prova** e a física: nada fundido ou omitido que mude o sentido
  (o baço estava junto com os intestinos; na prova, baço e intestinos estão em paralelo e em série
  com o fígado: 2019 Q66).
- **Conferir o gabarito e as grandezas contra a figura** antes de animar: na 2019 Q81, α é o
  ângulo de incidência na interface A/B (na camada A), e o gabarito gravado estava errado.
- **Escala real quando o desenho é cinemático**: o ponto mais alto da parábola tem de estar no
  vértice, e o vetor velocidade no ponto que ele descreve, mesmo que a figura da prova não esteja
  em escala (2022 Q78). Órbitas desenhadas contêm os planetas (2020 Q77).
- **Óptica**: imagem virtual do lado virtual do espelho, com o tamanho dado pelo aumento
  (2026 Q79). Raios pelo centro óptico; objeto e imagem com setas opostas quando a imagem é
  invertida (2020 Q80). Marcar o **olho** do observador quando importa a orientação, e **todas
  as distâncias** envolvidas na formação das imagens (2021 Q80). Refração no prisma calculada pela
  lei de Snell nas duas faces: o feixe entra pela face, separa-se dentro do vidro e cada cor sai
  desviada para a base, o violeta mais; se o desvio entre as cores for exagerado para ser visto,
  dizer isso no desenho (2018 Q80).
- **Circuitos fechados e legíveis**: cada componente ligado ao fio pelos dois terminais (resistor
  entre os pontos indicados, lâmpada no caminho da corrente), nós marcados onde os fios se dividem
  e aparelhos de medida identificados (2018 Q82).
- **Grandeza usada na conta aparece no desenho**: se a resolução usa h ou λ, marcar h ou λ na
  figura (cota) e mostrar a relação que se lê dela, como os 3 m = λ + λ/2 = 1,5λ (2016 Q82, 2017 Q80).
- **Forças com ponto de aplicação**: as forças sobre um corpo (ou sobre um conjunto tratado como um
  só corpo) saem de um ponto marcado nele, não soltas no desenho (2016 Q78).
- **Refração mostrada em relação à direção original**: tracejar o prolongamento do raio incidente e
  indicar com uma seta curva o desvio até o raio refratado (aproxima-se ou afasta-se da normal);
  exagerar o desvio quando ele for pequeno, avisando no texto (Unicamp 2022 Q64).
- **Ângulos bem marcados**: setor entre as duas retas certas, rótulo legível (2023 Q80).
- **Correntes e campos com sentido certo em todo o ciclo**, inclusive quando a animação recomeça
  (2026 Q82).
- **Representar o fenômeno com o modelo que o professor usaria**: a Terra com um ímã de barra
  dentro (S magnético perto do N geográfico), linhas de campo grandes, saindo do N e entrando no S,
  com setas de orientação. Nada de vetores pequenos ou confusos (2019 Q82).

### 4. Movimento nas simulações

- **Colisões**: os corpos se movem juntos depois do contato (quando é o caso), com a velocidade
  indicada perto do corpo. Mostrar duas "fotografias": imediatamente antes e imediatamente depois
  da colisão. A animação serve para o aluno entender o que aconteceu (2023 Q78).
- **Aceleração uniforme de verdade**: o corpo ganha velocidade uniformemente enquanto anda
  (2023 Q87).
- Simulação só quando agrega; contas simples ficam só na lousa. Questão de afirmativas conceituais
  sem figura também fica só na lousa (Unicamp 2026 Q08).

### 5. Legibilidade

- **Linhas importantes em preto (#111111) e grossas**, com bom contraste também no tema escuro
  (2021 Q76: segmentos do triângulo).
- **Cor citada no texto = cor do desenho**: se o texto fala da seta vermelha, a seta é vermelha
  (2021 Q80).
- Desenho grande o suficiente para ver os detalhes no painel do app; rótulos sem sobreposição.
- **Equações com fonte matemática embutida** (Latin Modern Math, `app/fontes/`): sem ela, alguns
  navegadores não esticam a raiz sobre a fração inteira (2019 Q15, 2021 Biológicas Q50). Conferir
  raízes e frações grandes também fora do navegador de teste.

### 6. Questões de afirmativas (Fuvest 2024–2027)

- Questão de **análise de afirmativas** (julgar o que é verdadeiro ou falso): uma **tela por
  alternativa**, passando por **todas**, inclusive as incorretas. Cada tela começa com o texto da
  alternativa **copiado literalmente** (bloco `alternativa`, tirado do enunciado por `alts()` no
  gerador), seguido do veredito (Verdadeira/Falsa) e da justificativa. **Não resolver por
  eliminação.** Ao final, uma tela de conclusão com o gabarito.
- Quando a justificativa vem do texto da questão, **transcrever o trecho** (bloco `citacao`).
- **A cena acompanha a lousa**: em cada tela, a figura mostra a leitura ou o destaque da alternativa
  daquela tela (e só ela), não a de outra alternativa nem a resposta final (Fuvest 2025 Q59: leitura em
  30 ºC na A, cobre em 100 e 200 ºC na B, inclinações na C, polietileno em 50 ºC na D). Vale para
  qualquer resolução: o desenho e a animação refletem o que está escrito na lousa naquele momento.
- Quando os itens julgados não são as alternativas (imagens, afirmativas I, II, III), julgar item por
  item, cada um na sua tela, e fechar com as alternativas.
- O Lucas pode decidir que uma questão fica **sem resolução animada**, só com a resolução comentada
  (Fuvest 2026 Q73, das colheres): nesse caso, apagar `data/animacoes/<id>.json` e tirar a questão do
  gerador.
- Questão direta (de cálculo): pode ir direto à alternativa correta. **Na dúvida, alternativa por
  alternativa.** Vale também quando o raciocínio já identifica a resposta (uma conta, uma relação como
  n₁ > n₂ > n₃, as orientações de F⃗<sub>E</sub> e F⃗<sub>B</sub>, a partícula e o sinal de ΔH, o menor
  coeficiente de atrito, a trajetória de um lançamento): concluir e indicar a alternativa, sem iterar
  (Fuvest 2020 Q77 e Q78; 2022 Q51; 2023 Q54, Q71 e Q73).
- Ondas em cordas: usar a lei de Taylor, v = √(T/μ), escrita para as duas situações e dividida uma pela
  outra (não só “v ∝ √T”) (Fuvest 2021 Q49). Na divisão, um passo por vez: raiz sobre raiz, depois a
  raiz da divisão, depois conservar a primeira fração e multiplicar pelo inverso da segunda, e só então
  cancelar.
- Vetores somados saem do mesmo ponto de aplicação (o centro, a carga): nunca deslocados. Grandezas
  numeradas quando há mais de uma do mesmo tipo (cargas 1, 2, 3; r₁, r₂, r₃) e a conta repetida é feita
  uma vez só ("r₂ = r₃"). Soma de dois vetores perpendiculares: dizer o ângulo (90°) e usar Pitágoras
  (Fuvest 2019 Q18).
- Regra da mão direita envolvente: em vez de desenhar a mão, mostrar o sentido de giro em volta do fio,
  com ponta de seta grande (Fuvest 2017 Q61).
- Na análise de alternativas, toda alternativa leva o selo Verdadeira/Falsa (o primeiro bloco da
  justificativa é texto; citações vêm depois).
- Pesos e forças saem do centro de massa do corpo (bloco, esfera); força exercida por um palito ou fio
  tem a direção dele. Cargas desenhadas em quantidades iguais quando os módulos são iguais. Em situações
  3D, traçar os eixos, com ⊙ (saindo do papel) ou ⊗ (entrando).
- Quando a lousa usa uma figura (gráfico, lente, diagrama de fases, esquema de alternativa), a cena
  desenha a figura parecida com a da prova e mostra a leitura feita (ciclos contados, arco s = θD, caminho
  no diagrama); nas alternativas que são figuras, desenhar todas, inclusive as erradas.
- Comparação que não exige conta não leva conta (Fuvest 2026 Q71: comparar as temperaturas basta).
- Quando o enunciado dá uma relação, usá-la como dada, sem “conferir com a fórmula” à parte.
- Ao substituir na fórmula deduzida, indicar o valor lido e substituir explicitamente (Fuvest 2026
  Q76: α = 50 dB e α = 20 dB em I/I₀ = 10^(α/10)).
- Sistemas lineares: escrever as relações como equações (x = k₁c₁ + k₂c₂), não como pares
  ordenados, e resolver um sistema por incógnita (Fuvest 2027 Q35).
- Mostrar a **unidade** de toda grandeza calculada, mesmo quando ela não é necessária para responder;
  se a unidade é composta, deduzi-la (fração sobre fração, depois inverter) (ENEM 2022 Q99).
- Grandezas que se igualam: **igualar** (Q<sub>con</sub> = Q<sub>ág</sub>, cancelar o que é comum e só
  então isolar), em vez de montar a razão das duas fórmulas (ENEM 2022 Q129).
- Rendimento: seguir a ordem física: potência útil, depois a potência total pelo rendimento, depois a
  grandeza pedida (ENEM 2022 Q124).
- Circuitos com interruptores: em cada alternativa, testar **todas** as combinações de posições, cada uma
  na sua tela, com o caminho da corrente destacado e ✓/✗ sobre cada lâmpada, indicando quando a
  combinação é incompatível com o pedido (ENEM 2021 Q105).
- Quando as forças (ou o raciocínio) já mostram a resposta, não percorrer as alternativas: ir direto à
  correta (ENEM 2021 Q121). Um desenho que não ajuda sai: basta a justificativa em texto (ENEM 2022 Q96).
- Instrumentos citados (alcoolômetro, densímetro, amperímetro) são desenhados e, quando o funcionamento
  importa, animados (ENEM 2021 Q93).
- **Organizar o pensamento do aluno**: intercalar as contas com frases que dizem o que vai ser calculado e
  por quê, numeradas quando há várias etapas ("1) Primeiro, o tempo até chegar a 20 m/s…; 2) Agora, a
  distância…; 3) Por fim, com velocidade constante…"). Ajudar o aluno a organizar o raciocínio vale mais do
  que só resolver (ENEM 2020 Q122).
- Justificar pela propriedade da associação, sem conta desnecessária: em série, a ddp total é a soma das
  ddps e, com resistores iguais, cada um recebe a mesma parte (ENEM 2020 Q96).
- MCU: isolar primeiro a grandeza pedida; usar o período (T = t/N), mais fácil de visualizar que o ângulo
  2πN, e depois ω = 2π/T, substituindo na fórmula do início (ENEM 2019 Q109).
- Escala dos vetores em equilíbrio: a soma das componentes desenhada com o mesmo tamanho da força que ela
  equilibra (2T<sub>y</sub> = P) (ENEM 2019 Q117).
- Vista do desenho coerente: em vista frontal, um disco de perfil é um segmento (ENEM 2019 Q97). Grandeza
  que a figura já mostra (2h/3) não precisa ser calculada à parte antes da fórmula.
- Desenho só quando ajuda: questões que se resolvem pela leitura do texto ou com uma conta direta ficam só
  na lousa (ENEM 2019 Q120, 2020 Q134).

Revisões do ENEM 2017 e 2018 (dez/2026):

- Alternativa por alternativa só quando cada alternativa pede um argumento próprio. Se a justificativa ou a
  leitura do gráfico já mostra a resposta, concluir e ir direto à alternativa (ENEM 2017 Q123; 2018 Q96,
  Q127, Q133).
- Gráficos redesenhados com as curvas digitalizadas da figura da prova: os pontos marcados têm de cair
  sobre a curva, nos valores que o texto da questão cita (ENEM 2018 Q96).
- Circuito confuso: redesenhar deixando claro o que está em série e o que está em paralelo (conferir cada
  ligação contra a figura da prova: na Q111, o 30 Ω liga o nó de cima ao nó da direita), e seguir as
  correntes e tensões resistor a resistor (a corrente conhecida dá a tensão, que dá a corrente do
  paralelo, e assim por diante), somando as tensões no fim (ENEM 2017 Q111).
- Fórmula que o aluno não precisa decorar: em vez de demonstrar, partir da lei geral (ex.: lei de Faraday) e
  analisar qualitativamente o efeito de cada grandeza (dobrar N, B, A ou f dobra V; a espessura do fio não
  muda V; dobrar N também dobra o comprimento do fio e R) (ENEM 2017 Q127).
- Empuxo de corpo flutuando, de forma simples: E = P e o peso não muda, então o empuxo é constante; como
  E = dVg, se d aumenta, V submerso diminui e o corpo sobe (ENEM 2018 Q127).
- Não usar dado que a questão não forneceu (densidade da água): trabalhar com o que pode ser calculado
  (o acréscimo de densidade), em notação científica quando for para comparar com a escala do instrumento
  (ENEM 2018 Q127).
- Circuito difícil de enxergar (ENEM 2016 Q61): pintar cada caminho de uma cor no desenho original e
  construir, na animação, o circuito tradicional com as mesmas cores; só depois calcular a resistência.
- Fenômeno que o aluno precisa imaginar: animar (nanopartícula girando no campo alternado, 2016 Q64;
  carrinhos no trilho de ar, 2016 Q69; corda vibrando no modo fundamental antes de λ = 2L, 2026 Q104;
  antes e depois de uma reação nuclear, 2026 Q111).
- Enunciar a lei de Ohm (U = R i) antes de i = U/R e desenhar a corrente de cada ramo, para o aluno ver
  que os resistores estão em série (2026 Q112).
- Sem referencial não inercial (aceleração ou força centrífuga): argumentar com a resultante centrípeta
  (ENEM 2017 Q97).

Revisões da Acafe 2023 a 2026 (dez/2026):

- Posições medidas a partir da origem do gráfico (X<sub>0A</sub>, X<sub>0B</sub>), e não da posição inicial de um dos móveis: é
  o que o aluno faria (Verão 2023 Q29).
- Campo uniforme: partir de U = Ed, não de E = −ΔV/Δx (Verão 2023 Q30).
- Raio no campo magnético: escrever F<sub>cp</sub> = mv²/R e F<sub>mag</sub> = |q|vB, igualar e só então isolar R (Inverno 2023 Q29).
- Todo corpo cujo equilíbrio é usado ganha o seu diagrama de forças (corpo 3, Inverno 2026 Q29; condutor, Verão
  2023 Q35). Dizer onde entra o peso quando o corpo isolado é um nó (Verão 2025 Q35).
- Relação trigonométrica que o aluno pode não lembrar (sen(180° − 2α) = sen 2α): demonstrar no ciclo
  trigonométrico, com ângulo genérico e sem animação ao lado (Inverno 2025 Q33).
- Corpo em looping: gira com a pista, por dentro, mais lento no topo (Verão 2023 Q34).
- Justificativa conceitual que basta em texto fica sem desenho nem conta extra (Verão 2025 Q29; Inverno 2023 Q34).
- Forno de micro-ondas: o aquecimento é dielétrico, não ressonância da água (Inverno 2024 Q34).

Revisões da Acafe 2021 e 2022 (dez/2026):

- **Efeito Doppler**: f' = f<sub>F</sub> · (v<sub>S</sub> ± v<sub>O</sub>)/(v<sub>S</sub> ± v<sub>F</sub>), com as velocidades em **módulo**. O sinal vem de um eixo
  imaginário do observador para a fonte: quem se move a favor do eixo leva +; contra, leva −. Desenhar o eixo em
  cada situação, com as setas de velocidade em escala (Verão 2022 Q33).
- Escala também quando há resultante: a seta de F<sub>cp</sub> tem o tamanho da diferença entre P e N. As forças ficam no
  corpo de que a questão trata (o motorista, não o carro), e o centro da curva é marcado (Inverno 2022 Q30).
- F<sub>at</sub> = μN vale para o atrito máximo: escrever F<sub>at</sub><sup>máx</sup> e explicar o limite. Se a lousa usa N = mg, a vista tem
  de mostrar N e P (Verão 2022 Q29).
- Momentos: na tela da conta, destacar o polo, os braços e os sentidos de giro (Inverno 2021 Q31).
- Questão de lacunas: transcrever a frase com a lacuna antes de preenchê-la (Verão 2021 Q32).
- Afirmativa fisicamente correta leva o selo Verdadeira, mesmo que a banca a julgue incorreta; a posição da banca vai
  numa observação (Verão 2021 Q34).
- O que se quer descobrir não aparece no desenho antes da conclusão (sentido do campo externo, Verão 2022 Q34).
  Corrente induzida com setas em todo o circuito.
- Dado do enunciado incompatível com os outros: resolver pelo caminho do gabarito e avisar (Inverno 2021 Q29).

Revisões do Einstein 2023 a 2027 (dez/2026):

- Volumes usados na conta aparecem pintados e rotulados no desenho (V<sub>0</sub> e ΔV), e o nível da água sobe na animação;
  avisar o que se despreza, como a dilatação do recipiente (2023 Q37).
- Espelho esférico: marcar C além de F e V; o raio que passa por C é prolongado até C, com seta. Objeto e imagem na mesma
  posição, invertida: objeto em C, f = R/2 (2023 Q38).
- Momentos: desenhar também a força aplicada no polo e dizer que ela tem braço zero (2024 Q37).
- Tração é F<sub>tr</sub> quando T já nomeia outra coisa. A força pedida é desenhada no corpo em que age (2024 Prova II).
- Passagem de sinal em linha própria: ΔU = 0 − τ, ΔU = −τ, sinal de τ, sinal de ΔU. Dizer que as grandezas têm sinais
  opostos e concluir; não usar a expressão "menos com menos dá mais" (2025 Q37).
- Informação tirada do enunciado: parafrasear o trecho, para o aluno saber onde ela está ("O enunciado informa que AB e
  CD têm o mesmo comprimento L") (2023 Prova II).
- Luz se representa só com raios, sem uma "bolinha" andando pelo raio (2027 Q38).
- Resultante: primeiro as forças, depois a resultante no mesmo ponto, com rótulo (2025 Prova II).
- Somar equações na lousa, com o cancelamento animado, e não só no texto (2026 Q36).
- Imagem em espelho plano: o objeto sai refletido, inclusive os ponteiros de um relógio (2026 Q38).
- Teste de possibilidades: mostrar também por que a outra opção não serve; quando a resposta já está definida, dar a dica
  de prova (2026 Q40).
- Índice que identifica sem ambiguidade: v<sub>João</sub>, não v<sub>J</sub>, com João e José na questão (2026 Prova II).
- Equilíbrio em duas direções: dizer o que acontece na horizontal e desenhar as componentes das duas trações (2027 Q36).

### 7. Processo

- Os geradores reescrevem os roteiros sem o campo `revisao`: depois de rodar um gerador, importar de
  novo **todas** as revisões do lote (`animacoes revisoes`), senão aprovadas voltam a “não revisada”.

- **Cada método se sustenta sozinho**: o aluno pode abrir o método 2 sem ver o 1; um valor calculado
  em outro método é calculado de novo (Unicamp 2024 Q34).

- Uma resolução já **Aprovada** não se altera direto: sugerir a mudança ao Lucas e esperar o aval;
  depois ela volta à revisão (vale também para mudanças no player que alterem o que ela mostra).
- Ao corrigir um comentário, conferir a captura de **todas** as telas da questão.

## Como funciona

Um **roteiro** por questão em `data/animacoes/<id>.json` (esquema em
`schemas/animacao.schema.json`). O roteiro não desenha nada: escolhe um **modelo de cena**
e diz, passo a passo, o que mostrar. O **player do app** (`app/index.html`, `CENAS` e
`openPlayer`) desenha a cena em SVG à esquerda e o passo à direita, com avançar/voltar e
equações que aparecem uma a uma.

Decisão do Lucas (v2.8.2): só o player do app, sem vídeo (o Manim foi testado e descartado).

Cada passo tem:

| Campo | Para quê |
|---|---|
| `conceito` | o conceito físico do passo (aparece acima do título e acende o chip correspondente em `conceitos`) |
| `titulo`, `texto` | mesma marcação da resolução (`<i>`, `<b>`, `<sub>`, LaTeX entre `\(` e `\)`) |
| `equacoes` | LaTeX sem delimitadores, mostradas uma de cada vez |
| `cena.mostrar` / `cena.ocultar` | elementos do modelo que entram/saem (acumulam de um passo para o outro) |
| `cena.destacar` | elementos que piscam só neste passo |
| `cena.estado` | animações do modelo (valem deste passo em diante) |

## Modelos de cena

| Modelo | Parâmetros | Elementos | Estado |
|---|---|---|---|
| `plano-inclinado` | `senTheta`, `cosTheta`, `mu`, `g` | `rampa`, `angulo`, `caixa`, `peso`, `normal`, `atrito`, `eixos`, `componentes`, `angulo-peso`, `aceleracao`, `balanco` | `movimento`: `repouso`/`acelerando` |
| `circuito-conjuntos-serie` | `conjuntos` (até 3 nomes), `rSobreR` (r/R do exemplo numérico) | `circuito`, `conjuntos`, `corrente`, `equivalentes`, `brilho` | `queimada`: nome da lâmpada queimada |
| `grafico-vt` | `pontos` [[t, v]...], `tMax`, `vMax`, `passoT`, `passoV`, `trechos` (2 intervalos de área), `paradas` | `eixos`, `curva`, `estrada`, `paradas`, `faixa`, `area-1`, `area-2`, `cotas-1`, `cotas-2` | `percorrer`: carro e área acumulando com o tempo |
| `mhs-sombra` | `amplitude` (m), `periodo` (s), `t1`, `t2` | `pendulo`, `sombra`, `vetor-v`, `grafico`, `ponto-1`, `ponto-2`, `secante` | `t`: instante parado (sem `t`, oscila); `cursor`: linha do tempo no gráfico |
| `rotacao-latitude` | `latitude` (graus) | `terra`, `eixo`, `equador`, `paralelo`, `latitude`, `morador`, `gravidade`, `centripeta`, `angulo`, `alternos` | `girar` |
| `cadeia-energia` | `etapas` [{`rotulo`, `valor`, `operacao`}] (até 8; `^{}` e `_{}` nos textos), `altura` | `etapa-1`…`etapa-8`, `subida` | `subir` |
| `espelho-convexo` | `f` (negativo), `d0`, `d1`, `t1` | `eixo`, `muro`, `espelho`, `foco`, `imagem`, `cotas` | `d` (distância fixa) ou `mover` (de `d0` a `d1` em `t1`) |
| `espectro-fototropismo` | `azul` [λ mín, λ máx] em nm | `espectro`, `azul`, `setas`, `luz`, `planta`, `lados`, `auxina` | `curvar` |
| `campo-uniforme` | `U` (V), `dTexto` | `placas`, `tensao`, `cota-d`, `campo`, `ion`, `forca` | `mover` |
| `indicador-combustivel` | — | `tanque`, `reostato`, `circuito`, `corrente`, `lamina`, `mostrador`, `zoom` | `nivel`: 0 a 1 ou `esvaziar` |
| `rotas-velocidade-media` | `rotas` [{`nome`, `trechos` [{`modal`, `ds`, `v`}]}] | `rotas`, `tempos`, `totais`, `veiculos` | `percorrer` |
| `engrenagens-internas` | `razao` (R<sub>A</sub>/R<sub>B</sub>) | `roda`, `engrenagem-a`, `engrenagem-b`, `manivela`, `contato`, `raios` | `girar` |
| `lancamento-obliquo` | `coef` [a, b, c] de y(x), `xC`, `tB`, `tC`, `vx`, `vy` | `terreno`, `eixos`, `trajetoria`, `pontos`, `vertice`, `componentes`, `velocidade-b`, `bola` | `lancar`; `t` (instante parado) |
| `manometro-gas` | — | `recipiente`, `gas`, `mercurio`, `patm`, `desnivel`, `pressoes` | — |
| `aumento-linear` | `i1`, `A1`, `A2` | `imagem-1`, `objeto`, `imagem-2` | — |
| `onda-corda` | `lambda`, `f`, `dist` | `pino`, `corda`, `frente`, `cotas` | `propagar` |
| `soma-potencias` | `U`, `imax`, `limite`, `base`, `alternativas` | `limite`, `base`, `alt-a`…`alt-e` | — |
| `grafico-modulo` | `zero`, `coef`, `xs`, `ys`, `marcasX`, rótulos | `eixos`, `reta`, `modulo`, `ponto-zero`, `ponto-0` | `dobrar` |
| `triangulo-pg` | — | `triangulo`, `particula`, `tempos`, `soma` | `percorrer` |

| `diagrama` | `largura`, `altura`, `elementos` {nome: [formas]}, `animacoes` {nome: {`alvo`, `tipo`, ...}} | os nomes definidos em `elementos` | `animar`: lista de animações |

**`diagrama`** é o modelo genérico, usado a partir da Unesp 2024: a cena inteira vai no
roteiro. Formas: `ret`, `circ`, `linha`, `caminho`, `seta` (com `rotulo`, `sub`, `vetor`,
`rot_em`, `ancora`, `tracejado`), `vetor`, `texto`, `rotulo` (texto em caixa), `angulo`
(setor + rótulo em caixa) e `cota`. Cores por nome (`peso`, `normal`, `atrito`, `acel`,
`tinta`, `mudo`, `suave`, `papel`, `perigo`, `luz`, `linha`) ou CSS. Animações: `trajeto`
(`pontos`, `duracao`, `pausa`), `girar`, `oscilar`, `aparecer` e `escalar` (`centro`,
`fator`). Para cálculos encadeados, um diagrama de caixas ligadas por setas (`etapa-1`…)
substitui o `cadeia-energia`. `python -m pipeline animacoes verificar` confere os campos
obrigatórios de cada forma e os alvos das animações.

Os nomes aceitos ficam em `MODELOS` (`pipeline/animacoes.py`) e precisam bater com `CENAS`
no app.

Para escalar, a ideia é ter poucos modelos reaproveitáveis (lançamentos, blocos e polias,
lentes e espelhos, ondas, gráficos p × V...) e escrever só o roteiro de cada questão.
Os modelos foram feitos para as questões do piloto; generalizá-los (mais conjuntos no
circuito, ângulos diferentes etc.) é o próximo passo.

## Regras

- **Sem perguntas ao aluno** ("Pense antes de avançar" e semelhantes): o que seria a resposta
  vai no próprio texto do passo.
- **Sem simuladores em que o aluno muda valores** (controles deslizantes, campos para
  digitar). As animações rodam sozinhas; o aluno só avança e volta os passos.
- **Forças: letra maiúscula e notação de vetor** (seta em cima) na cena e no texto: \(\vec{P}\),
  \(\vec{N}\), \(\vec{F}_{\text{at}}\), \(\vec{F}_{g}\)... Atrito é \(\vec{F}_{\text{at}}\), não *f*. Exceção só
  se a questão usar outra notação. Nas equações de intensidade (módulos) a letra fica sem seta.
  Na cena, rótulo de grandeza vetorial usa `sVec`.
- **Só o essencial.** Cada informação do roteiro precisa ser usada na resolução. Mostrar o que
  acontece é bem-vindo, mas sem números ou grandezas que a resolução não usa (ex.: na Unesp
  2026 Q76, nada de pulsação nem período; no ENEM 2023 Q98, nada de porcentagem de um exemplo
  numérico).
- **Revisão visual de cada passo** antes de publicar: abrir o player, olhar todos os passos e
  conferir (1) legibilidade — nada de texto ou ângulo sobre fundo que atrapalhe; rótulos de
  ângulo em caixa (`sPill`) e setores preenchidos (`sWedge`); nada sobreposto; (2) fidelidade —
  o desenho corresponde à física e à figura da prova (ex.: o circuito é um caminho fechado, sem
  fio solto nem corrente indo para onde não há fio; sentidos de forças, campos e correntes).
- O roteiro **não altera** enunciado, gabarito nem resolução da questão. A física tem de
  bater com a resolução comentada; o último passo cita a alternativa correta, como "(A)".
- Exemplo numérico que a questão não dá (ex.: `r = R` no circuito do ENEM) é dito como
  exemplo no texto, e a conclusão geral vem junto.
- `python -m pipeline animacoes verificar` confere: questão existe, modelo e elementos
  válidos, só os campos aceitos em cada passo, LaTeX no subconjunto do app, marcação
  aceita, último passo com o gabarito.

## Publicar

```
python -m pipeline animacoes verificar
python -m pipeline animacoes preparar        # trabalho/publicacao/animacoes-lote-NN.json
```

Desde a v2.11.0 os roteiros vão num arquivo do próprio artefato: `python -m pipeline site
<pasta> --revisao` gera `animacoes.json` (todas as animações, para o app de revisão), publicado
junto com `index.html`. O app junta esse arquivo à
coleção `animacoes` do banco (o arquivo prevalece), então os lotes de `preparar` só são
necessários para corrigir um roteiro sem republicar o app.
