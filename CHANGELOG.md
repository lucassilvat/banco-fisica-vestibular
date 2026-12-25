# Histórico de versões

Cada versão corresponde a um lote de importação ou a uma mudança no app/pipeline.
Formato: `vMAIOR.MENOR.CORREÇÃO` — MENOR sobe a cada prova importada; MAIOR, em mudanças
de modelo de dados; CORREÇÃO, em correções de questões já publicadas.

## v3.11.0 — 2026-12-25

- **A página do site passa a ser publicada no Cloudflare Workers** (`wrangler.jsonc`, workflow `publicar.yml`), e não mais no GitHub
  Pages. O banco, no Supabase, não muda. Precisa dos segredos `CLOUDFLARE_API_TOKEN` e `CLOUDFLARE_ACCOUNT_ID`.

## v3.10.0 — 2026-12-25

- **Área do professor** no site: entrada só por convite, listas salvas na conta, link de lista para os alunos (sem conta) e comentários
  em cada questão, que os alunos não veem.
- **Administrador**: convida, desativa e reativa usuários e gera link de nova senha, sem depender de e-mail.
- Aberta por link, a lista mostra só as suas questões e pode ser baixada.
- Banco: `006_contas.sql`. Testes: 107 conferências. O app de revisão no Claude não muda.

## v3.9.0 — 2026-12-25

- **O site dos alunos pesquisa no banco de dados** (Supabase): em vez de baixar todas as questões e animações ao abrir, busca só a que
  mostra, e as resoluções quando são abertas. As telas e os resultados são os mesmos.
- `questoes.json`, `animacoes.json` e `classificacao.json` deixam de ser publicados; os dois últimos só são gerados para o app de
  revisão (`site --revisao`), que não muda.
- A publicação do site atualiza antes o banco (estrutura, questões e imagens). Se falhar, o site anterior continua no ar.
- Sem conexão com o banco, o site avisa e oferece "Tentar de novo".
- Banco: `explorar` e `filtros` substituem `pesquisar` e `contar_conteudos`.

## v3.8.2 — 2026-12-25

- O site lê figuras e desenhos **só do Supabase**: a cópia de reserva saiu, e as imagens deixam de ser publicadas no GitHub Pages.
- A publicação do site envia antes ao Supabase as imagens novas ou alteradas; se o envio falhar, o site anterior continua no ar.

## v3.8.1 — 2026-12-25

- O site passa a ler figuras e desenhos do Supabase (`banco/projeto.json`), com a cópia de reserva do próprio site se alguma falhar.

## v3.8.0 — 2026-12-25

- **Figuras e desenhos no Supabase**: `python -m pipeline banco imagens`, incluído na action "Carregar banco (Supabase)", envia as 961
  imagens (só as novas ou alteradas, nas próximas vezes). Precisa do segredo `SUPABASE_CHAVE`.
- O site passa a ler as imagens de lá quando `banco/projeto.json` tiver o endereço do projeto, com cópia de reserva se alguma falhar
  (também ao baixar listas). Até lá, nada muda para os alunos.
- Mensagens claras para erros comuns em `BANCO_URL`, sem mostrar a senha.

## v3.7.0 — 2026-12-25

- **Banco de dados para o Supabase** (fase 1, primeira parte): estrutura, permissões de aluno, professor e administrador, pesquisa com
  E, OU, NÃO e por palavras, em `banco/migracoes/`. O site não muda: ainda lê os arquivos de sempre.
- `python -m pipeline banco migrar` e `banco carregar` (que pode ser repetido); workflow "Carregar banco (Supabase)", só à mão.
- Testes em `banco/testes/testar.py`: 87 conferências, incluindo o que cada perfil pode ver e 1000 pesquisas sorteadas.

## v3.6.0 — 2026-12-24

- **Lista em três formatos**, à escolha em "Minha lista": Word (.docx), PDF e LibreOffice (.odt).
- **O que incluir**: gabarito e resolução comentada, cada um por sua conta. Sem o gabarito, a resolução sai sem a linha
  "Gabarito: X". Só com o gabarito, ao final do documento, ele vem num quadro (discursivas: as respostas por item).
- **Onde colocar**: ao final de cada questão ou ao final do documento. A escolha fica guardada no navegador; o padrão é o de
  antes (Word, com gabarito e resolução ao final do documento).
- A letra da alternativa que é só uma figura não se separa mais da figura na quebra de página.
- Código: a exportação saiu de `app/index.html` para `app/exportar.js`, com o conteúdo montado uma vez só e um escritor por
  formato. PDF desenhado no navegador (texto selecionável e equações vetoriais), com fontes em `app/fontes/pdf/`.
- Limite: o app no Claude não baixa .odt; lá ele vem dentro de um .zip. No site vem direto.

## v3.5.2 — 2026-12-24

- **As 16 animadas da v3.5.1 foram revistas e aprovadas pelo Lucas.** Com isso, as comentadas ganham os desenhos que tinham
  ficado de fora: Fuvest 2026 Q72, 2019 Q18 (distâncias), 2022 Q55 e Unesp 2017 Q79 (lançamento e topo).
- **Fuvest 2022 Q55**: a leitura do gráfico passa de 0,4 V e 0,5 A para 0,2 V e 0,25 A, ponto exato da grade, na animada e na
  comentada (mesmo resultado, 0,8 Ω). A animada foi revista e aprovada pelo Lucas.
- **Figuras recortadas de novo do PDF da prova**: Fuvest 2020 Q77, alternativa (A) (faltava o índice de F_B); Unicamp 2026 Q13,
  figuras 3 e 4 (faltavam o fim do "120" e, na 3, o rótulo do eixo do tempo).
- **Figuras sem restos de texto na borda**: ENEM 2023 Q91, Fuvest 2020 Q08 (figura 5), Unesp 2024 Q82 e Unicamp 2024 Q40.

## v3.5.1 — 2026-12-24

- **Desenhos de 16 resoluções animadas corrigidos**, com o aval do Lucas; as 16 voltam à revisão dele e só retornam ao site
  quando forem aprovadas. Textos e equações não mudaram.
  - Fuvest 2022 Q55: curva medida na figura da prova (termina em 0,92 V). Fuvest 2026 Q72: água em cima e pó embaixo no
    filtro, com H e D medidos a partir do vértice. Fuvest 2019 Q18: r₁, r₂ e r₃ sobre os segmentos que saem de q. Fuvest 2019
    Q19: seta sobre o segundo raio. Unesp 2017 Q79: vₓ do mesmo tamanho no lançamento e no topo.
  - Texto branco sem o contorno que o borrava (mudança no player): ENEM 2016 Q64, 2020 Q113, 2022 Q119, 2022 Q126, 2023 Q114,
    2025 Q118, 2026 Q116, Fuvest 2021 Q52, 2022 Q52, Unesp 2019 Q77 e Q82.
- **Figuras da prova sem restos de texto na borda**: Fuvest 2016 Q32, 2020 Q76, 2020 Q77 (figuras 1, 2, 4 e 5) e 2022 Q55.

## v3.5.0 — 2026-12-24

- **Resoluções comentadas do ENEM, da Fuvest e da Unesp reescritas** (415 questões, 2016 a 2027), no mesmo processo: 165 do
  ENEM, 148 da Fuvest e 102 da Unesp, com 210 desenhos estáticos, em 190 questões. Enunciados, gabaritos e animações não
  mudaram. Só a Fuvest 2026 Q73 segue no formato antigo, porque não tem resolução animada.
- Alternativa que é só uma figura: a comentada diz "figura desta alternativa" e traz o veredito com a justificativa.
- `comentadas gerar`: opções `sem_partes` (omite uma forma da cena) e `quadro` (corta no quadro da cena); rótulo omitido sai
  com a caixa, e texto branco sai sem o contorno que o borrava.
- `verificar`: grandeza entre colchetes no início de uma equação, como [R], não é mais confundida com marca de desenho.

## v3.4.1 — 2026-12-24

- **Resolução animada da Unicamp 2027 Q14 corrigida**, com o aval do Lucas: a seta da corrente total (30 mA) desce pelo fio da
  direita, como na figura da prova; antes subia. Revista e aprovada por ele no app.

## v3.4.0 — 2026-12-23

- **Resoluções comentadas da Unicamp reescritas** (116 questões, 2016 a 2027), no mesmo processo do Einstein e da Acafe:
  texto e equações das animadas aprovadas e 32 desenhos estáticos, um por questão. Enunciados, gabaritos e animações não mudaram.
- Questões com dois métodos: a abertura "Há dois caminhos: ..." fica, sem a frase que manda escolher uma aba.
- Alternativas com letra minúscula, como nas provas da Unicamp, ganham o mesmo destaque das maiúsculas.

## v3.3.0 — 2026-12-23

- **Resoluções comentadas da Acafe reescritas** (84 questões, verão e inverno de 2021 a 2026), no mesmo processo do Einstein:
  texto e equações das animadas aprovadas e 47 desenhos estáticos, em 34 questões. Enunciados, gabaritos e animações não mudaram.
- Afirmações julgadas uma a uma (I, II, III…; 1ª, 2ª…): texto da afirmação, desenho quando há, e Verdadeira/Falsa com a
  justificativa. Quando a afirmação ocupa duas telas da animada, o texto dela aparece uma vez só.
- App e site: no celular, equação larga rola dentro da própria linha, sem alargar a página. Lista .docx: a afirmação fica na
  mesma página que o seu veredito.
- `comentadas gerar`: opção `sem`, que omite um texto da cena no desenho.

## v3.2.0 — 2026-12-23

- **Resoluções comentadas do Einstein reescritas** (30 questões, 2023 a 2027), a pedido do Lucas: o texto e as equações são
  os das resoluções animadas aprovadas, uma equação por linha, com os cancelamentos riscados. 35 desenhos estáticos, em 24
  questões, só onde mostram algo que a figura da prova não mostra. Enunciados, gabaritos e animações não mudaram.
- App e site: a resolução comentada ganha subtítulos, equações em linha própria, desenhos com legenda e Verdadeira/Falsa
  em cor. As resoluções das outras provas aparecem como antes.
- Lista .docx: os mesmos subtítulos e desenhos; as equações em linha própria saem como equação do Word em tamanho cheio, com o
  risco do cancelamento.
- Pipeline: `comentadas gerar` e `comentadas verificar`; `verificar` acusa a comentada que não bate com o roteiro e
  desenho ausente. Dados: `data/comentadas/`, `data/desenhos/` e o campo `desenhos` da questão.

## v3.1.0 — 2026-12-23

- **Pesquisa combinada por conteúdos** (app e site), a pedido do Lucas. Cada conteúdo é marcado com uma operação:
  **E** (a questão tem que ter), **OU** (tem que ter ao menos um dos marcados com OU) ou **NÃO** (não pode ter). As três se
  somam: (A ou B) e C, mas sem D. Vale para qualquer nível da árvore: excluir um item exclui tudo o que está abaixo dele.
- Acima da questão, a pesquisa aparece por extenso com o número de questões, e a operação de cada conteúdo pode ser
  trocada ali mesmo. O número ao lado de cada item da árvore acompanha a operação escolhida.
- Filtros salvos no navegador antes desta versão continuam valendo, como interseção (E).
- Celular (e resolução animada aberta com os filtros reabertos): a coluna de filtros rola com a página; antes ficava presa
  no alto e a questão aparecia por trás dela.

## v3.0.0 — 2026-12-23

- **Nova árvore de conteúdos**, definida pelo Lucas: 9 grandes áreas (Fundamentos, Mecânica, Eletricidade, Magnetismo/Eletromagnetismo,
  Termologia, Ótica, Ondulatória, Moderna e Outros), 197 classificadores em até 5 níveis. Substitui os 151 tópicos.
- **As 646 questões foram reclassificadas do zero**, uma a uma, com o conceito necessário para resolver e no nível mais
  baixo da árvore que se aplica. Enunciados, gabaritos, resoluções e animações não mudaram.
- App e site: filtro em árvore, que abre e fecha por nível; marcar um item traz também tudo o que está abaixo dele.
- App de revisão: em cada questão, o Lucas acrescenta e exclui classificações, volta à original e cria classificadores
  novos em qualquer ponto da árvore. O site dos alunos só mostra a classificação.
- Dados: `data/taxonomia.json` passa a ser uma árvore (`versao: 2`); arquivo `classificacao.json` no app e no site;
  coleções `classificacao` e `classificadores` no banco do app. Pipeline: `classificacao importar` e `classificacao resumo`.

## v2.39.0 — 2026-12-22

- App de revisão: **histórico de comentários**. Cada comentário sobre uma resolução animada fica guardado, com
  data, hora e quem escreveu; um comentário novo não apaga mais o anterior. Preparado para vários professores.
- Dados: coleção nova `comentarios` no banco do app, um documento por comentário (`docs/ANIMACOES.md`). A coleção
  `revisoes` continua com a situação de cada animação e uma cópia do último comentário; o pipeline não muda.
- Comentários existentes levados para o histórico (189, dos quais 15 já tinham sido sobrescritos no app e foram
  recuperados das versões do repositório). Os que não têm horário exato aparecem como "por volta de" uma data.
- O site dos alunos não muda: os comentários só aparecem no app de revisão.

## v2.38.0 — 2026-12-22

- Resoluções animadas no formato aula das 30 questões do Einstein 2023 a 2027 (Prova I, Q36–Q40, e Prova II, Q3, de
  cada ano), todas aprovadas pelo Lucas. São as primeiras questões discursivas com resolução animada: cada item abre com
  o seu texto literal e fecha com a resposta.
- Animações onde ajudam: corda vibrando em 3 fusos (2023 Q39), veículo na rodovia (2023 Prova II), engrenagens do
  afiador (2024 Q36), caixa descendo a prancha (2024 Prova II), ponto da corda oscilando (2025 Q39), pêndulo (2025
  Prova II), blocos na polia (2026 Q36), vaso em queda (2026 Prova II), pedra em queda (2027 Prova II). Dois métodos em 2025 Q40 e 2026 Q36.
- Quinze resoluções corrigidas a partir dos comentários da revisão: 2023 Q37 e Q38; 2024 Q36, Q37 e Prova II; 2025
  Q37, Q38 e Prova II; 2026 Q36, Q38, Q40 e Prova II; 2027 Q36, Q40 e Prova II. Segunda rodada: 2023 Prova II, 2025
  Q37 e 2027 Q38.

## v2.37.0 — 2026-12-22

- Resoluções animadas no formato aula das 28 questões da Acafe 2021 e 2022 (verão e inverno, Q29–Q35 de cada
  prova), todas aprovadas pelo Lucas. Com elas, toda a Acafe do banco (84 questões) tem resolução animada.
- Onde o gabarito oficial diverge da física ou é discutível, a resolução faz a conta correta e avisa (verão 2022
  Q33; inverno 2022 Q31 e Q32; verão 2021 Q34).
- Dez resoluções refeitas a partir dos comentários da revisão (2021 inverno Q29 e Q31, verão Q32 e Q34; 2022 inverno
  Q30, verão Q29, Q30, Q32, Q33 e Q34): vetores em escala, forças no motorista, vista de trás do carro na curva,
  raio médio da Terra, desvio lateral cotado, corrente em todo o circuito, efeito Doppler com o eixo do observador
  para a fonte. Na verão 2021 Q34, a afirmação I passa a Verdadeira (o gabarito não muda).

## v2.36.0 — 2026-12-19

- Resoluções animadas no formato aula das 56 questões da Acafe 2023 a 2026 (verão e inverno, Q29–Q35 de
  cada prova), todas aprovadas pelo Lucas. Questões de afirmativas (I, II, III… ou V/F) julgadas item por item,
  com o texto literal de cada uma; questões de alternativas conceituais, alternativa por alternativa.
- Desenhos e animações onde ajudam: esfera subindo e descendo com os trechos de 20 m e 5 m (verão 2026 Q29),
  gota no aneurisma (Q33), circuito RC com a corrente no ramo 3 e a descarga (Q34); trações nos três corpos
  (inverno 2026 Q29), engrenagens girando (Q32), audiograma com as leituras de cada afirmação (Q35);
  área do impulso (verão 2025 Q30), ângulo limite (Q32), componentes das trações (Q35); tabela de risco
  das bolhas (inverno 2025 Q31), balanço de energia de Joule (Q32), chutes de 30° e 60° (Q33); alavanca
  do antebraço (verão 2024 Q29), baterias invertida e correta (Q32); percurso em três partes (inverno 2024
  Q29), bolsa de soro (Q32), deflexão da carga negativa (Q35); gráfico x × t (verão 2023 Q29), potencial
  na membrana (Q30), eco no olho (Q31), megafone (Q32), looping (Q34), condutor no campo (Q35); MCU de
  270° e deslocamento R√2 (inverno 2023 Q29), corda com 4 ventres (Q30), seringa (Q31), momentos na
  cabeça (Q32), pêndulo e espelho convexo (Q34), coroa e catraca (Q35).
- Onde o gabarito oficial diverge da física ou é discutível, a resolução animada segue a comentada e avisa
  (verão 2025 Q33; inverno 2025 Q29 e Q35; verão 2026 Q29; inverno 2023 Q35).
- Acafe Inverno 2025 Q32: incluída a figura da experiência de Joule (p. 45 do PDF da Acafe), que faltava;
  o resto da questão não mudou.

## v2.35.0 — 2026-12-19

- App: a resolução animada no formato aula passa a abrir **logo abaixo da questão**, em vez de numa
  janela: o aluno rola a página e volta ao enunciado com a resolução aberta. O alternador "Abrir abaixo
  da questão", ao lado do botão, volta para a janela (a escolha fica salva no navegador). As setas do
  teclado trocam as telas só com o foco dentro da resolução; fora dela, continuam trocando de questão.
  A resolução abre como sanfona, logo abaixo dos botões (como "Ver resolução"), e o botão vira "Ocultar
  resolução animada". Se ela não couber na tela, a página desce suavemente uma única vez, deixando o título da
  resolução no alto; o botão é atualizado sem redesenhar a questão (redesenhar fazia a página pular).
- Com a resolução aberta abaixo da questão, a coluna de filtros recolhe e a animação usa a largura toda; o
  botão "Filtros" reabre a coluna, que volta ao fechar a resolução ou trocar de questão.

## v2.34.0 — 2026-12-18

- **ENEM 2016** (1º dia, caderno 2 amarelo, Q46–Q90): 14 questões — Q46, Q51, Q54, Q56, Q59, Q61, Q64, Q69,
  Q72, Q74, Q76, Q77, Q80 e Q90. Gabarito da resolução própria, conferido com o gabarito oficial do caderno
  amarelo reproduzido no SlideShare.
- **ENEM 2026** (2º dia, caderno 7 azul): 16 questões — Q95, Q97, Q98, Q99, Q104, Q106, Q108, Q111, Q112,
  Q113, Q116, Q119, Q122, Q125, Q132 e Q134. Gabarito oficial do INEP, lido na reprodução do Clique
  Vestibular. É o primeiro ENEM do banco em caderno azul (os demais são do amarelo).
- 40 figuras novas recortadas dos cadernos (inclusive as alternativas em figura: 2016 Q46 e Q54, 2026 Q97).
  O banco passa a ter 646 questões.
- Resoluções animadas no formato aula das 30 questões. Desenhos: frentes de onda e
  gráfico de Doppler (2016 Q46), lâmpadas em paralelo com as correntes (Q51), v × d na freada (Q54), sorvete
  de grafite (Q61), curvas do alto-falante com as faixas (Q77), onda estacionária com ventres e nós (Q90);
  circuito da maquete redesenhado, com cada lâmpada queimada (2026 Q95), F × t no colapso do átomo (Q97),
  diagrama de fases (Q108), ponte com o sensor (Q112), tubo em U antes e depois (Q116) e leitura do espectro
  de absorção em 650 nm (Q125).
- Revisão do Lucas: todas aprovadas (23 de primeira; 7 depois de refeitas — 2016 Q61 (circuitos tradicionais de A–B e
  de B–C construídos na animação, com os caminhos em cores), Q64 (nanopartícula girando no campo alternado),
  Q69 (carrinhos animados no trilho); 2026 Q104 (corda vibrando no modo fundamental, λ = 2L, λ₁ e λ₂, mesma
  velocidade e só então f₁λ₁ = f₂λ₂), Q111 (antes e depois da fusão desenhados), Q112 (lei de Ohm antes de
  i = U/R e as correntes de cada ramo desenhadas) e Q122 ("pedonalidade", como no gráfico)).
- ENEM 2017 Q111: resolução comentada corrigida (o 30 Ω fica em paralelo com o 60 Ω de cima, não entre os
  nós de cima e de baixo); o gabarito (D) não muda.
- CLAUDE.md: regra 7 — erro ou possível mudança não pedida é apontada na conversa e só é feita com a
  autorização do Lucas.
- `fontes/` passa a ter `enem-2016-caderno.pdf` (agora o do 1º dia) e `enem-2026-caderno.pdf`, registrados
  no manifesto.

## v2.33.0 — 2026-12-15

- **ENEM 2018 e 2017 no formato aula** (29 questões: 15 de 2018 e 14 de 2017), todas aprovadas pelo Lucas.
  O ENEM 2016 continua fora do banco (falta o caderno do 1º dia).
- Etapas numeradas e justificadas nas contas, como pede a diretriz nova. Desenhos: picos de aceleração dos
  cintos (Q93), perda na fibra (Q101), polianilina (Q108), ponte com fusível (Q111), trombone de Quincke
  (Q113), absorção na epilação com a leitura de cada alternativa (Q123), energia cinética no pula-pula com
  as cinco figuras das alternativas (Q124) e curvas da ducha (Q134).
- Desenhos do ENEM 2018: curvas de ativação sem o pigmento “verde” (Q96), tela resistiva com o toque em A
  (Q106), as cinco figuras de R × i (Q110), curva de energia de ligação com os pontos médios (Q122),
  densímetro na água pura e nas soluções com as figuras das alternativas (Q127) e prisma, espelho e filme
  (Q128).
- Revisão do Lucas: 25 aprovadas (com as correções de 2017 Q93, Q97, Q123 e 2018 Q96, Q133); 4 refeitas e de
  volta à revisão — 2017 Q111 (circuito redesenhado de novo: o 30 Ω fica em paralelo com o 60 Ω de cima;
  correntes resistor a resistor no ramo de baixo), Q113 (volta à resolução original), Q127 (análise
  qualitativa pela lei de Faraday e por R = ρL/A, sem demonstração) e 2018 Q127
  (empuxo constante e E = dVg; acréscimo de densidade em notação científica; direto à alternativa).
- docs/ANIMACOES.md: diretrizes novas das revisões do ENEM 2017/2018.

## v2.32.0 — 2026-12-14

- **ENEM 2020 e 2019 no formato aula** (30 questões: 16 de 2020 e 14 de 2019), todas aprovadas pelo Lucas.
  Alternativa por alternativa nas conceituais e nas de figuras (2020 Q106, os cinco esquemas do amperímetro
  desenhados); direto ao gabarito nas de cálculo e quando o raciocínio já mostra a resposta.
- Desenhos: ondas em oposição de fase (2020 Q94), divisor de tensão (Q96), lançamento horizontal com
  simulação e as cinco trajetórias das alternativas (Q108), provetas com as moedas (Q113), semáforos com o
  carro animado (Q122), prisma e infravermelho (Q131), bolsão de ar e gráfico de descompressão (Q134);
  TV e lâmpadas com as chaves (2019 Q91), disco de Maxwell descendo (Q97), cores básicas (Q103), forças no
  slackline (Q117) e reentrada do foguete (Q120).
- Revisão do Lucas: 22 aprovadas; 8 refeitas — 2020 Q96 (3 V por resistor pela propriedade da série, sem
  calcular a corrente), Q108 (figura da alternativa E fiel à prova), Q122 (etapas numeradas e justificadas),
  Q134 (sem desenho); 2019 Q97 (disco de perfil na vista frontal, sem calcular Δh à parte), Q109 (m isolada
  primeiro, período T = t/N e ω = 2π/T), Q117 (2T<sub>y</sub> do tamanho de P) e Q120 (sem desenho).
- docs/ANIMACOES.md: diretrizes novas das revisões do ENEM 2021/2022 (unidades, igualar em vez de razão,
  ordem do rendimento, combinações de interruptores, instrumentos desenhados).

## v2.31.0 — 2026-12-13

- **ENEM 2022 e 2021 no formato aula** (30 questões: 16 de 2022 e 14 de 2021).
  Alternativa por alternativa nas conceituais e nas de figuras, todas desenhadas: forças na muleta (2022
  Q108), bússolas em volta do fio com o sentido de giro (Q118), associações de baterias (Q119), circuitos com
  dois interruptores (2021 Q105) e forças magnéticas no haltere (Q121). Direto ao gabarito nas de cálculo.
- Desenhos: barreiras de pneus e de blocos antes e depois do choque (2022 Q92), barco, geleira e os dois
  sinais (Q95), luz engarrafada (Q96), lançamento horizontal e jato vertical com simulação (Q105), balanço
  com as forças no ponto mais baixo (Q126), gráfico de barras da placa solar (Q132), lanterna com a pilha
  invertida (Q133); eletrocardiograma (2021 Q99), ilha de calor e brisa (Q111) e o disparo do canhão B,
  com simulação (Q128).
- Revisão do Lucas: 23 aprovadas de primeira; 7 refeitas — 2021 Q93 com o alcoolômetro desenhado e animado (empuxo,
  volume submerso e o instrumento afundando com o aquecimento); 2021 Q105 testando, alternativa por
  alternativa, as quatro combinações dos interruptores, com o caminho da corrente e ✓/✗ em cada lâmpada;
  2021 Q121 direto à alternativa depois das forças; 2022 Q96 só com a justificativa em texto; 2022 Q99 com a
  unidade da resistência; 2022 Q124 na ordem potência útil, potência total e área; 2022 Q129 igualando
  Q<sub>con</sub> e Q<sub>ág</sub>.
- As 30 aprovadas pelo Lucas (revisões importadas).
- ENEM 2022 Q108: as seis figuras recortadas de novo do caderno amarelo (a seta do peso na alternativa A
  e a força F, com o rótulo, na alternativa E estavam cortadas; piso e hachuras inteiros no enunciado e na
  B). Atualizadas também no app de revisão.

## v2.30.0 — 2026-12-12

- **ENEM 2024 e 2023 no formato aula** (32 questões; a 2023 Q98, piloto no formato antigo, foi refeita).
  Alternativa por alternativa nas conceituais e nas de figuras (2024 Q100 linhas de campo com o cilindro e
  Q109 circuitos com LEDs, 2023 Q119 gráficos P × T, todos desenhados); direto ao gabarito nas de cálculo.
- Desenhos: ciclo de Otto (2024 Q103), maratona com a composição de velocidades (Q104), forças do chão
  sobre Calvin (Q106), fio QR e amperímetro (Q110), roda e centro de massa (Q114), mirascópio com os raios
  (Q118), gráfico do nível sonoro (Q124); circuito das lâmpadas (2023 Q98), polias (Q102), lançamento
  vertical com simulação (Q106), ecos no subsolo (Q114) e forças na carga do caminhão (Q130).
- 2024 Q102 (anulada) com a conta que mostra a incompatibilidade dos dados e o gabarito pretendido.
- Revisão do Lucas: 29 aprovadas; 3 refeitas — 2023 Q114 com incidência perpendicular (dois raios de
  cores diferentes, lado a lado, saindo do mesmo emissor); 2024 Q106 com a velocidade de Calvin
  imediatamente antes de tocar o chão (para a esquerda e para baixo), saindo do centro dele; 2024 Q109, alternativa A, supondo os LEDs a 3,0 V: 1,0 mA no resistor, 0,5 mA em
  cada LED, abaixo de I<sub>máx</sub>.
- As 32 aprovadas pelo Lucas (revisões importadas).

## v2.29.0 — 2026-12-12

- **ENEM 2025: primeiras resoluções animadas do ENEM no formato aula** (14 questões).
  Alternativa por alternativa nas questões conceituais (Q91, Q97, Q105, Q120); direto ao gabarito nas
  de cálculo. Desenhos: plano inclinado com as forças e o gráfico do atrito (Q103), feixe de elétrons
  desviado até o ponto 2 da tela (Q104, com simulação), resistor de proteção em série (Q113), corpo
  atravessando o feixe do alarme (Q118, com simulação), fogão de indução com a corrente induzida
  (Q120), pilha sobre a laje (Q124), placa e gerador equivalente (Q125), eixos e vento (Q128), gráfico
  dos sensores com as variações de resistência (Q130) e quadro de potências da régua (Q135).
- Q115 (anulada pelo INEP) com o aviso e o gabarito pretendido, como na Fuvest 2022 Q54.
- Revisão do Lucas: 10 aprovadas; 4 refeitas — Q104 com o elétron dentro do campo e a força aplicada
  nele, a reta até o ponto 5 (sem campo) e a trajetória curva só dentro da região B; Q115 sem o
  comentário final; Q124 passo a passo (força, massa, volume e altura máximos); Q128 sem o tracejado e
  com a convenção de sinais (Leste +, Norte +, para cima +).
- Fuvest 2016–2019: as 56 aprovadas (revisões importadas).
- As 14 aprovadas pelo Lucas (revisões importadas).

## v2.28.0 — 2026-12-10

- **Fuvest 2019, 2018, 2017 e 2016 no formato aula** (56 questões), seguindo as diretrizes de
  `docs/ANIMACOES.md`: afirmativas uma a uma (2019 Q16, 2018 Q09, 2016 Q44), alternativas uma a uma
  quando é preciso julgá-las (2019 Q27, 2018 Q23, 2016 Q25, com a resultante desenhada em cada
  alternativa) e direto ao gabarito nas questões de cálculo.
- Desenhos novos, no lugar das caixas de etapas: gráficos da prova com as leituras usadas (2019 Q13,
  2018 Q01 e Q05, 2017 Q59, Q63 e Q68, 2016 Q34 e Q35), circuitos (2019 Q20, 2018 Q10, 2016 Q27),
  óptica (2019 Q19 e Q23, 2018 Q02, 2017 Q65, 2016 Q32), colisões em duas fotografias (2019 Q17,
  2018 Q06) e os quatro arranjos de fios com os campos no centro (2017 Q61).
- Simulações: corrida das bolinhas nas duas pistas (2019 Q16), os dois corredores até o 2º encontro
  (2018 Q34), o balanço (2018 Q07) e o parafuso caindo dentro do elevador (2017 Q57).
- Revisão do Lucas (parcial): 29 aprovadas; 7 comentadas refeitas — 2016 Q26 com o pêndulo animado e
  os arcos de meio período de cada lado, 2016 Q28 com a fração sobre fração e a inversão, 2016 Q30 com
  P = d·V·g demonstrado, 2017 Q61 fio por fio com a mão direita em cada vértice (e a circunferência de
  campo no primeiro), 2017 Q62 com 1 h = 3.600 s antes da conta, 2017 Q68 com a seta fora da curva e
  2018 Q06 com as forças depois da batida, a = μg e V<sub>antes</sub>/V<sub>depois</sub>.
- Segunda rodada: 51 aprovadas; 5 refeitas — 2017 Q61 sem a mão, só com o sentido de giro (ponta de
  seta maior) e todos os vetores saindo do centro; 2018 Q23 com o selo Verdadeira/Falsa em todas as
  alternativas; 2019 Q16 com a pista A em cima da B, mesma largura, e A chegando antes; 2019 Q18 com as
  cargas numeradas (r₁, r₂ = r₃) e a soma de F⃗₂ e F⃗₃ por Pitágoras (90°), saindo de q; 2019 Q24 só com
  a proporção entre potência e resistência.
- Player: na animação `rodar`, cada fase pode ter o seu próprio `centro`.
- Publicadas no app de revisão; aguardam a revisão do Lucas.

## v2.27.0 — 2026-12-09

- **Fuvest 2023, 2022, 2021 e 2020 no formato aula** (48 questões), seguindo as diretrizes de
  `docs/ANIMACOES.md`, com as questões de análise **alternativa por alternativa** (ou afirmação por
  afirmação, nas de I, II e III) e a cena de cada tela mostrando só o que a alternativa daquela tela diz.
- Desenhos novos: 2023 Q67 com o gráfico do termistor e a faixa de cada alternativa (verde abaixo de
  40 ºC, vermelha acima); 2021 Q53 com os cinco circuitos da figura, um por tela; 2021 Q51 com o esquema de
  raios de cada alternativa; 2022 Q75 com a fissura só na alternativa B.
- 2022 Q54 (anulada pela Fuvest) avisa a anulação logo no início e usa as regras da mão direita.
- Alternativas que são figuras aparecem como “(esquema da figura desta alternativa)”, sem inventar texto.
- Revisão do Lucas: 25 aprovadas; as 23 comentadas foram refeitas — sem iterar onde a conclusão já dá a
  resposta (2023 Q54, Q71, Q73; 2022 Q51; 2020 Q77, Q78), 2023 Q76 sem desenho, 2023 Q77 animada (as
  bolinhas descem, grudam e sobem até h/4), 2022 Q52 com Q⃗<sub>antes</sub> = Q⃗<sub>depois</sub> e
  cancelamento das massas, 2022 Q54 com eixos e carga no meio, pesos no centro (2022 Q53, 2021 Q54),
  2021 Q46 com F⃗ na direção do palito, 2021 Q47 com os 6 ciclos no gráfico, 2021 Q49 com os desenhos
  (T = P, fuso), 2021 Q51 com a lente desenhada em cada alternativa, 2021 Q52 com cargas iguais, 2020 Q76
  com o arco s = θD, 2020 Q71 com dois pontos do gráfico, 2020 Q69 com o método da velocidade linear,
  2020 Q11 com o diagrama de fases e o caminho, 2020 Q08 com todas as alternativas desenhadas e 2020 Q02
  com n = m/M.
- Segunda rodada: as 23 refeitas foram aprovadas; 2021 Q49 refeita com a lei de Taylor, v = √(T/μ), e
  a divisão das raízes passo a passo; aprovada. As 48 questões do lote estão aprovadas.
- Player: novo tipo de animação `rodar` (rotação em torno de um ponto, com fases).

## v2.26.0 — 2026-12-07

- **Fuvest 2027, 2026, 2025 e 2024 no formato aula** (45 questões), seguindo as diretrizes de
  `docs/ANIMACOES.md`; gabarito em maiúscula, como na Fuvest.
- Desenhos novos: 2027 Q35 com o circuito da prova (fontes c₁ e c₂, medidas x e y); 2024 Q57 com o esquema
  do circuito da protoboard (R₂ ∥ R₃ em série com R₁); 2024 Q27 com o gráfico da densidade do óleo e a
  leitura em 0,90 g/cm³.
- Desenhos ajustados: 2027 Q42 com os pontos turísticos na escala dos raios (e Business Bay); 2027 Q62 e
  2026 Q76/Q77 com as linhas de leitura; 2027 Q74 com o ângulo θ; 2024 Q27 com as forças nos pontos de
  aplicação. Contas saem dos desenhos e ficam na lousa; questões sem figura útil só na lousa.
- 2025 Q61: a resolução não reproduz os versos citados no enunciado.
- **Análise de afirmativas, alternativa por alternativa** (pedido do Lucas): uma tela por alternativa, com
  o texto literal da alternativa em destaque, o selo Verdadeira/Falsa e a justificativa, sem eliminação;
  trechos do texto da prova citados quando justificam. Novos blocos do player: `alternativa`, `veredito`
  e `citacao` (não mudam nenhuma resolução já aprovada). Regras em `docs/ANIMACOES.md`, seção 6.
- Revisão: as 44 aprovadas (262 no site público), depois de refeitas as comentadas (2027 Q35 com
  x = k₁c₁ + k₂c₂ e um sistema para x e outro para y; 2026 Q71 só por comparação; 2026 Q76 substituindo
  α = 50 dB e 20 dB; 2025 Q33 por Torricelli; 2024 Q73 com os fusos completos; as afirmativas no novo
  formato; 2025 Q59 com o gráfico de cada tela mostrando a leitura da alternativa daquela tela). **2026 Q73 (colheres) fica sem resolução animada**, a pedido do Lucas (só a resolução comentada).

## v2.25.0 — 2026-12-06

- **Unicamp 2018, 2017 e 2016 no formato aula** (34 questões: 2018 Q38 a Q48; 2017 Q32, Q35, Q38 e Q57 a
  Q65; 2016 Q01 a Q11), seguindo as diretrizes de `docs/ANIMACOES.md`.
- Desenhos: 2018 Q39 e Q43 com as forças saindo do ponto de aplicação; 2018 Q47 ganha o gráfico ρ × T com a
  leitura em 300 K marcada; 2018 Q48 com a direção original tracejada e a seta curva (o raio se afasta da
  normal); 2017 Q59 com as componentes do peso e a reação do apoio do pé; 2016 Q06 com o sentido positivo.
  Contas saem dos desenhos (2017 Q61 e Q63, 2016 Q06 e Q09) e ficam na lousa. Questões conceituais sem
  figura só na lousa (2017 Q32 e Q35, 2016 Q03 e Q05).
- **Unesp 2016 Q83 aprovada pelo Lucas**: a Unesp 2016–2027 está completa no site público.
- Revisão: as 34 aprovadas (218 no site público). A 2017 Q65 foi aprovada depois da correção (raios
  recalculados sobre o espelho e imagem no cruzamento dos prolongamentos).

## v2.24.0 — 2026-12-04

- **Unicamp 2021, 2020 e 2019 no formato aula** (38 questões: 2021 Biológicas e Saúde Q49 a Q56; 2021
  Exatas e Humanas Q33 a Q40; 2020 Q70 a Q79; 2019 Q15, Q36, Q38 a Q46 e Q81), seguindo as diretrizes de
  `docs/ANIMACOES.md`: fórmula antes da conta, desenvolvimento vertical, passagens animadas e
  cancelamentos; unidades que se cancelam sem conversão (2019 Q38 em km/s, 2019 Q40 em mAh).
- **Dois métodos em abas**: 2021 Exatas Q39 (correntes e proporção).
- Desenhos: 2019 Q39 com empuxo e peso saindo do centro da boia (empuxo triplo na figura 2) e tração no
  ponto da linha; 2019 Q42 usa o gráfico da Q41 com a reta da região linear e os dois pontos lidos;
  2020 Q74 com as componentes tracejadas; 2020 Q76 com as forças no centro de cada bola; 2021 Biológicas
  Q56 com a curva suavizada. Questões conceituais sem figura só na lousa (2019 Q15, Q46, Q81).
- **Correção na Unicamp 2019 Q42**: o enunciado manda levar em conta "o gráfico da questão anterior",
  que não aparecia na questão. A pedido do Lucas, o gráfico da Q41 (mesmo arquivo, `unicamp-2019-q41-1.png`)
  entra como figura 1, logo depois da frase que o cita; o cilindro passa a ser a figura 2. O texto do
  enunciado não muda. Atualizada também no banco do app; regra registrada em `docs/CRITERIOS.md`.
- **Fonte matemática da lousa**: as equações das resoluções animadas passam a usar a Latin Modern Math
  (`app/fontes/latinmodern-math.woff2`, copiada pelo `pipeline site`), para que a raiz quadrada cubra a
  fração inteira em qualquer navegador (comentário do Lucas na 2019 Q15 e na 2021 Biológicas Q50). Muda só
  a tipografia das equações em todas as resoluções animadas, não o conteúdo.
- Revisão: as 38 aprovadas (183 no site público); 2019 Q15 e 2021 Biológicas Q50 aprovadas depois da
  correção da fonte.

## v2.23.0 — 2026-11-30

- **Unicamp 2024, 2023 e 2022 no formato aula** (23 questões: 2024 Q34 a Q40; 2023 Q29 a Q36; 2022 Q57 a
  Q64), seguindo as diretrizes de `docs/ANIMACOES.md`: fórmula antes da conta, passagens animadas (isolar
  V, λ<sub>0</sub>, R, k<sub>2</sub>, a, n, i, E), cancelamentos (a massa em g = GM/r², o 10<sup>3</sup> na lei de Ohm,
  o 10<sup>−2</sup> no coeficiente de atrito, v em T = 2πv/g<sub>orb</sub>), sinais (trabalho negativo da resultante).
- **Dois métodos em abas**: 2024 Q34 (função horária e velocidade média do MUV), 2024 Q40 (lei de Hooke e
  proporção inversa).
- Desenhos: 2023 Q33 com as forças aplicadas no centro do bloco e a força da mola com a mesma intensidade
  do atrito. Só na lousa as de conta.
- Revisão do Lucas: **2022 Q58** parte da 2ª lei de Newton (F<sub>Sol</sub> = m g) e cancela as massas;
  **2022 Q59** parte de v = 2πR/T, isola T e substitui R pela fração v²/g no numerador antes de
  organizar; **2022 Q64** com a direção original do raio tracejada, desvio exagerado e seta curva até os
  raios refratados; **2024 Q34** com a velocidade final calculada também no método 2; **2024 Q40** com
  o aviso de que nm/nm dispensa a conversão. Diretrizes atualizadas.
- As 23 aprovadas pelo Lucas, e também as corrigidas da Unicamp 2026 (Q08 e Q14): revisões importadas,
  **145 animações no site público**. Só a Unesp 2016 Q83 segue sem revisão.

## v2.22.0 — 2026-11-22

- **Unicamp 2027, 2026 e 2025 no formato aula** (21 questões, Q08 a Q14 de cada prova), seguindo as
  diretrizes de `docs/ANIMACOES.md`: fórmula antes da conta, passagens animadas (isolar Δs, i, ΔT, y, Δt,
  f, α e P), cancelamentos (a massa em g = GM/R², o 3 em 3/12, o 6 em 2πr/T, o 462 na eficiência), sinais
  sem módulo (a = −0,5 m/s² e F<sub>R</sub> = −90 N na moto; α negativo na dilatação).
- **Dois métodos em abas**: 2027 Q08 (contas completas e aproximadas), 2027 Q14 (resistência equivalente
  e ramo a ramo), 2026 Q10 (lei de Ohm e divisão da tensão).
- Desenhos novos ou refeitos: 2027 Q09 (Terra e corpo, sem caixas de fórmulas), 2027 Q11 (disco no gelo,
  forças aplicadas no centro), 2027 Q12 (quebra no eixo do tempo, como na prova), 2026 Q12 (lupa com
  raios, d e f marcados), 2025 Q10 (escala do eixo r/d embaixo do gráfico). Só na lousa as de conta.
- Revisão do Lucas: **2026 Q08** só na lousa, sem a tabela; **2026 Q14** com |F<sub>R</sub>| = m|a|, já que a
  questão pede o módulo da força (a aceleração continua com sinal ao ser calculada).
- 19 aprovadas e revisões importadas: **120 animações no site público**. As duas corrigidas (2026 Q08 e Q14)
  e a Unesp 2016 Q83 aguardam a revisão do Lucas.

## v2.21.0 — 2026-11-22

- **Unesp 2027** (1ª fase, Prova de Conhecimentos Gerais, aplicada em 22/11/2026): 8 questões, Q71 e
  Q76 a Q82. Q71 (ATR-72, Química com Cinemática) é interdisciplinar aprovada pelo Lucas; Q69 (esfera de
  quartzo) e Q73 (equilíbrio químico) ficaram de fora. O banco passa a ter 616 questões.
- Gabaritos `resolucao-propria` (o oficial ainda não tinha sido divulgado): 71E, 76D, 77C, 78A, 79D,
  80B, 81B, 82B. Q78 depende da leitura das curvas de nível (A em 3 420 m, B em 3 660 m).
- Figuras: a linha "Área ABS = Área A<sub>1</sub>B<sub>1</sub>S" (com traço sobre as letras) entra no recorte da
  Q77; "fora de escala" entra no recorte da Q76; "Figura 1"/"Figura 2" nos recortes da Q81 e Q82.
  Q77: "caminho" tem hífen discricionário no PDF (divergência aceita).
- **Resoluções animadas no formato aula** das 8 questões, publicadas no app de revisão (não revisadas):
  Q71 com três métodos (mols, proporção em massa, aproximação 528/170 ≈ 3); Q76 com dois métodos
  (em relação ao lago, com as fotografias do abandono e de 8 s depois, e em relação à lancha), simulação
  em escala real; Q77 com a figura de Kepler animada pela lei das áreas e a órbita elíptica; Q78 com o
  mapa de curvas de nível e o perfil (trabalho do peso com sinal, duas trajetórias); Q79 com o gráfico;
  Q80 com sinais (A = −24, os menos cancelam, p passa para o outro lado) e raios em escala horizontal
  real; Q81 com espectro e tabela periódica; Q82 com os dois circuitos e o sentido convencional da corrente.
- As 8 resoluções animadas aprovadas pelo Lucas e revisões importadas: **78 animações no site público**.

## v2.20.0 — 2026-11-17

- **Unesp 2018, 2017 e 2016 no formato aula** (24 questões: 2018 Q76 a Q82; 2017 Q70 e Q77 a Q83;
  2016 Q74 e Q76 a Q83), seguindo as diretrizes das revisões do Lucas: fórmula enunciada antes de
  usar, passagens animadas (isolar Δt, k, ω², h, R; o 6 como expoente de 10 no nível sonoro)
  e cancelamentos (a massa e a tração no pêndulo cônico, a massa nas caixas do elevador e na explosão).
- **Dois métodos em abas**: 2018 Q76 (proporção inversa entre tempo e velocidade), 2018 Q82
  (resistência equivalente), 2016 Q76 (referencial da estrada).
- Só na lousa as de conta: 2018 Q76, Q77 e Q81; 2017 Q70; 2016 Q74, Q77 e Q79.
- Desenhos: 2018 Q79 com as curvas suaves lidas da figura e uma leitura do gráfico por alternativa;
  2018 Q82 com as leituras dos aparelhos separadas da tensão no resistor; 2018 Q78 com "antes" e
  "depois" da explosão; 2016 Q82 com a corda meio período depois, P na crista.
- Revisão do Lucas (2018): **Q80** com a refração no prisma calculada pela lei de Snell nas duas
  faces (dispersão exagerada e avisada no desenho); **Q81** sem "tomba": o 6 é o expoente de 10;
  **Q82** com o circuito redesenhado (resistor ligado entre A e B, lâmpada no caminho da corrente,
  voltímetro em paralelo e amperímetro em série identificados). Diretrizes atualizadas.
- Revisão do Lucas (2016 e 2017): **2016 Q78** com o peso e a normal aplicados no centro do conjunto
  das três caixas; **2016 Q79** com o cálculo de v<sub>B</sub> em linhas, uma embaixo da outra; **2016 Q82**
  com λ e λ/2 marcados na figura (3 m = 1,5λ); **2017 Q80** com h marcado no tubo; **2017 Q83** refeita
  sem produto vetorial: por eliminação, cada alternativa com a polaridade da pilha, o polo do ímã e a
  regra da mão direita desenhada (vista lateral), e o giro na vista do observador da figura.
- Diretrizes atualizadas. 23 aprovadas pelo Lucas e revisões importadas: com a 2027, **101 animações
  no site público**. A 2016 Q83 ainda não foi revisada e fica fora do site até ser aprovada.

## v2.19.2 — 2026-11-17

- **Cena das resoluções animadas sempre no tema claro**, a pedido do Lucas: o painel do desenho usa
  as cores do tema claro mesmo quando o sistema do usuário está no tema escuro (no escuro, desenhos
  como circuitos ficavam difíceis de ver). Vale para todas as animações, inclusive as aprovadas; a
  lousa e o resto do app continuam seguindo o tema do sistema.

## v2.19.1 — 2026-11-17

- **Diretrizes das revisões do Lucas** em `docs/ANIMACOES.md` (seção nova): as orientações dos
  comentários de revisão (Unesp 2019 a 2026), por tema: como o aluno resolveria, álgebra na lousa,
  fidelidade do desenho, movimento nas simulações, legibilidade e processo. `CLAUDE.md` manda lê-la
  antes de cada lote.
- CHANGELOG v2.19.0: na 2019 Q81 o termo que passa para o outro lado é n<sub>A</sub>.

## v2.19.0 — 2026-11-16

- **Unesp 2020 e 2019 no formato aula** (21 questões: 2020 Q70, Q76 a Q82 e Q87; 2019 Q64, Q66, Q73,
  Q74, Q76 a Q82 e Q85; várias de Química, Biologia ou Matemática com conteúdo de Física).
  Cancelamentos: a massa na conservação da energia (2020 Q78), o 2 de 2 · √3/2 (2019 Q85); termos que
  passam para o outro lado: L (2020 Q79), λ (2020 Q81), g (2019 Q76), n<sub>A</sub> (2019 Q81).
- **Três métodos em abas** na 2019 Q73 (em mols; pela proporção em massa, 528 g de CO<sub>2</sub> por 170 g
  de combustível; a mesma proporção aproximada, 528/170 ≈ 3, com o mesmo gabarito).
- Só na lousa as de conta (2020 Q70, Q79 e Q87; 2019 Q73), cujas cenas antigas eram caixas com contas.
- Ajustes de desenho: 2019 Q77 com as setas da caixa sobre a barra rotuladas pela intensidade
  (N<sub>A</sub>, N<sub>B</sub>), sem confundir com os vetores N⃗<sub>A</sub>, N⃗<sub>B</sub> do enunciado; 2020 Q82 com o
  circuito externo ligado pelas pontas dos barramentos; rótulos sobrepostos na 2019 Q80 e Q82.
- Revisão do Lucas (2020): **Q76** com os dois triângulos sob a curva e cada retângulo com a sua conta
  antes da soma; **Q77** com órbitas circulares (o planeta externo saía da elipse desenhada);
  **Q80** com sinais, sem módulo: imagem real e invertida, p' > 0 e A = −p'/p < 0; os sinais de menos
  cancelam e p e 5 000 trocam de lado; raios pelo centro óptico e setas opostas no objeto e na imagem;
  **Q87** com 1 000 g de taça (V = m/d para ouro e liga), volume por kg, regra de três, gabarito e a
  mesma conta com densidades aproximadas (20 e 6), mostrando que o gabarito não muda.
- Revisão do Lucas (2019): **Q81 com gabarito corrigido de A para E** no banco e no app: α é o ângulo de
  incidência na interface A/B (na camada A); Snell nas duas interfaces dá n<sub>A</sub> sen α = n<sub>B</sub> sen β = n<sub>C</sub>,
  logo sen α = n<sub>C</sub>/n<sub>A</sub>. O gabarito anterior (resolução própria) tomava α na camada B; a resolução
  do Elite também chega à E (gabarito oficial da Vunesp não localizado). **Q66** com o baço em
  paralelo com os intestinos, ambos em série com o fígado (veia porta), e uma tela sobre esse ramo;
  **Q73** com o método aproximado; **Q80** sem gráfico, meia-vida por meia-vida (110 → 70 → 50 → 40 ºC)
  e depois Q = m c ΔT; **Q82** redesenhada, maior: ímã de barra dentro da Terra (S magnético perto do N
  geográfico) e linhas de campo com setas, saindo do N e entrando no S, sem as setas vermelhas;
  **Q85** com E<sub>p</sub> = m g h enunciada antes da conta.
- `pipeline animacoes verificar` acusa entidade HTML (`&lt;`) em texto da lousa.
- As 21 aprovadas pelo Lucas: **70 animações no site público**.

## v2.18.0 — 2026-11-16

- **Unesp 2022 e 2021 no formato aula** (15 questões: 2022 Q76 a Q82; 2021 Q76 a Q82 e Q84).
  Cancelamentos animados: T<sub>1</sub> + T<sub>2</sub> na velocidade média (2022 Q76), a massa na
  energia (2022 Q78 e 2021 Q79), g e f na refração de ondas (2022 Q81); termos que passam para o
  outro lado: 10 · 1,6 (2022 Q78), P (2022 Q79), 1/x na equação de Gauss com letras (2022 Q80),
  Δt (2021 Q78) e 11,8 (2021 Q81).
- **Dois métodos em abas**: 2022 Q82 (pela energia; pela razão das potências) e 2021 Q84 (convertendo
  a velocidade do VANT para m/s; convertendo a do som para km/h).
- Questões de conta simples (2022 Q82, 2021 Q82 e Q84) ficaram **só com a lousa**: as cenas antigas
  eram apenas caixas com as contas. Na 2021 Q81, só a tabela de efeitos, centralizada e alargada,
  com a linha certa destacada.
- Revisão do Lucas: 2021 Q76 com o triângulo em escala, maior e com os ângulos retos em B e D (lados
  em preto fixo e grossos, legíveis também no tema escuro, por cima do destaque da volta BCDB);
  2021 Q80 com o olho em cada cabeça (mostra a orientação de cada imagem), todas as distâncias
  marcadas e seta azul no cliente e vermelha só na imagem pedida, como na prova; 2021 Q81 com a
  **regra do tombamento** animada (o expoente vai para a frente do log); 2022 Q77 com o ângulo θ
  na mão e na esfera, cos θ e sen θ no triângulo antes das contas, T<sub>y</sub> e depois T<sub>x</sub>;
  2022 Q78 redesenhada em escala, com o ponto 3 no topo da parábola (saída a 66° com
  v<sub>x</sub> = 2 m/s) e a bola com o tempo físico; 2022 Q81 calcula primeiro a frequência e depois
  λ<sub>2</sub> com a mesma frequência.
- **Correção de texto** (pedido do Lucas): entidades HTML gravadas no texto (`&lt;`, `&gt;`)
  apareciam escritas no app, porque ele escapa o texto antes de exibir. Trocadas pelos próprios
  caracteres no enunciado da Unesp 2021 Q78 (c<sub>x</sub> < c<sub>y</sub> < c<sub>z</sub>) e da Unesp 2019 Q77
  (det M < 0, det M > 0) e nas resoluções da Unesp 2017 Q80, Unesp 2025 Q82 e Fuvest 2027 Q37, Q62
  e Q74. O texto não mudou, só a forma de gravar. Atualizado também no banco do app.
  `pipeline verificar` agora acusa entidade HTML no enunciado, na resolução e nas respostas.
- Revisões importadas: as 15 foram **aprovadas** pelo Lucas; o site público passa a ter **49**
  resoluções animadas (Unesp 2021 a 2026).

## v2.17.0 — 2026-11-15

- **Unesp 2024 e 2023 no formato aula** (17 questões: 2024 Q76 a Q82 e Q86; 2023 Q70, Q76 a Q82
  e Q87), com os desenhos que cada questão já tinha. Cancelamentos animados: 10<sup>5</sup> em
  Boyle (2024 Q78), 300 com 300 no pneu (2023 Q70), a massa na queda livre (2023 Q78), 80 com 2
  na energia cinética (2023 Q79), v e o 2 na razão das frequências (2023 Q81) e o 2 de 36/58
  (2023 Q87); termos que passam para o outro lado: v (2024 Q79), 1 200 (2023 Q70), 2m (2023 Q78),
  n<sub>líq</sub> (2023 Q80) e 64 (2023 Q87).
- Dois métodos em abas na **2024 Q86**: com as três placas, ou aproveitando o centro de massa
  (6,8; 4,2) que o enunciado já dá.
- Rótulos dos eixos horizontais que encostavam nos números da escala (2024 Q79 e Q80, 2023 Q79)
  descidos para baixo deles.
- Revisão do Lucas (2023): na **Q78**, pacote e prato descem **juntos** depois do choque (a mola
  estica) e a segunda tela mostra duas fotografias, **imediatamente antes** (pacote a 3 m/s, prato
  em repouso) e **imediatamente depois** (os dois a 2 m/s), com a velocidade junto de cada corpo;
  na **Q80**, o arco de α vai da superfície até o raio refratado; na **Q87**, a partícula acelera
  uniformemente de 8 m/s a 10 m/s.
- Diagrama: o `trajeto` aceita `velocidades: [v0, v]` (aceleração uniforme a partir de v0) e
  `fases` (movimentos em sequência no mesmo ciclo); novo tipo `esticar` (mola).
- Revisões importadas: as 17 foram **aprovadas** pelo Lucas; o site público passa a ter **34**
  resoluções animadas (Unesp 2023 a 2026).

## v2.16.0 — 2026-11-15

- **Unesp 2025 no formato aula** (10 questões: Q48, Q76 a Q82, Q84 e Q90), reaproveitando os
  desenhos e simulações que o app já tinha para cada uma. Cancelamentos animados: 2π e R<sub>B</sub>
  nas engrenagens (Q76), os sinais de menos no vértice da parábola (Q77), a massa nos três termos
  da segunda lei de Newton (Q78), 6 com 2 em Clapeyron (Q79), o 3 de 3T = 3 · 1/3 (Q81) e o 2 de
  50/18 (Q84); termos que passam para o outro lado na Q77 (g t) e na Q79 (nR).
- Dois métodos em abas na **Q81** (pela velocidade da onda; contando comprimentos de onda) e na
  **Q82** (pela potência; pela corrente, em que todas as correntes dão valores inteiros).
- Formato aula: `cena.destacar` faz piscar um elemento na tela; elementos que já estavam na tela
  anterior não "entram" de novo.
- **Traço de cancelamento** refeito (revisão do Lucas na Q79 e na Q81): diagonal do canto inferior
  esquerdo ao superior direito do termo, como o `\cancel` do LaTeX, desenhada como fundo do próprio
  termo. Antes o traço era posicionado medindo a tela e saía deslocado no painel do artefato, que
  reduz a página. Também aparece quando a tela é completada de uma vez pelo botão. Vale para as
  resoluções já aprovadas da Unesp 2026, que o Lucas vai conferir de novo.
- Regra nova do Lucas: resolução aprovada não se altera direto; a mudança é sugerida e, se feita,
  volta à revisão (`CLAUDE.md`, `docs/ANIMACOES.md`).
- Lançamento oblíquo (modelo do app): o rótulo da velocidade em B não encosta mais no ponto B.
- Revisões importadas: as 10 da Unesp 2025 foram **aprovadas** pelo Lucas; com a Unesp 2026, o
  site público passa a ter 17 resoluções animadas.

## v2.15.0 — 2026-11-15

- **Novo formato de resolução animada, "aula"** (pedido do Lucas): cadência de professor. Cada
  tela mostra seus blocos um a um, com pausa proporcional ao tamanho (texto com negrito, equação,
  gabarito, "Fim da resolução."); equações aparecem uma de cada vez. Uma equação pode derivar da
  anterior **riscando** trechos (cancelamentos) ou **levando** um trecho para a nova posição
  (passar para o outro lado), com `\marca{id}{...}` no LaTeX e `cancelar`/`mover` no bloco.
  Vários métodos aparecem em **abas**; a tela de abertura apresenta os caminhos. Desenho ou
  simulação (modelo `diagrama`) só quando ajuda; sem cena, a lousa ocupa a largura toda.
  "Próxima tela" completa a tela em andamento antes de avançar.
- **Unesp 2026 refeita nesse formato** (Q76 a Q82), com preferência por cancelamentos em vez de
  contas intermediárias; a Q81 tem dois métodos (campo elétrico e trabalho). Simulações: sombra
  do pêndulo (Q76), espelho se aproximando do muro (Q79), íon migrando entre os eletrodos (Q81).
- Revisão do Lucas: na Q79 as imagens do muro passaram para trás do espelho (região virtual),
  reduzidas; na Q82 voltou o desenho animado do indicador (modelo `indicador-combustivel`), em que
  só a porção ativa do reostato entra no circuito; a bateria ganhou os polos + e −, e a corrente
  (sentido convencional) sai do polo positivo. As cargas desaceleram quando a corrente cai, mas
  não recuam mais ao longo do ciclo (o deslocamento passou a ser acumulado quadro a quadro). O formato aula agora aceita, além do
  `diagrama`, os modelos prontos do app, com `estado` por tela.
- `pipeline animacoes verificar` confere o formato aula (tipos de bloco, marcas usadas em
  `cancelar`/`mover`, gabarito ao fim de cada método); `\marca` entrou no subconjunto de LaTeX.

## v2.14.0 — 2026-11-15

- **Revisão das resoluções animadas no app do Claude** (que só o Lucas acessa). Cada questão com
  animação ganhou a seleção **Não revisada** (padrão) / **Comentada** / **Aprovada** e um campo de
  comentário; tudo fica na coleção `revisoes` do banco do app. Uma barra no topo mostra quantas
  estão em cada situação e filtra as questões por ela. Salvar um comentário numa animação ainda
  não revisada a marca como Comentada.
- **Site público (GitHub Pages) só com as aprovadas**: `python -m pipeline site` só põe em
  `animacoes.json` os roteiros com `revisao.estado = "aprovada"`; `--revisao` inclui todos (é o
  que vai para o app do Claude). Os roteiros não aprovados continuam no repositório.
- `python -m pipeline animacoes revisoes <arquivo.json>` grava nos roteiros as revisões exportadas
  do app; `python -m pipeline animacoes resumo` conta as revisões. Campo `revisao` no esquema.
- Substitui a ocultação da v2.13.1 (constante `MOSTRAR_ANIMACOES`, removida).

## v2.13.1 — 2026-11-15

- **Resoluções animadas ocultas no app** (decisão do Lucas, que quer seguir outro caminho no
  futuro). O botão "Resolução animada" não aparece mais; o app mostra só a resolução textual.
  Nada foi apagado: os 360 roteiros continuam em `data/animacoes/` e em `animacoes.json`, e o
  player continua no código. Para reativar, basta `MOSTRAR_ANIMACOES = true` em `app/index.html`.

## v2.13.0 — 2026-11-15

- **Resolução animada da Fuvest 2016 a 2027**: todas as 149 questões da Fuvest no banco.
- Questões de leitura e de várias alternativas a julgar ganharam uma tabela que marca cada
  alternativa (ou afirmativa) como verdadeira ou falsa, com o motivo em poucas palavras.
- Questões interdisciplinares (Química, Biologia, Geografia, Matemática): a animação trata a
  parte de Física e resume a outra disciplina em uma frase.
- Fuvest 2022 Q54 (anulada pela banca): a animação mostra o sentido pretendido e explica por
  que o módulo das alternativas está incorreto.
- Revisão visual e de fidelidade de todos os passos.

## v2.12.0 — 2026-11-15

- **Resolução animada da Unicamp 2016 a 2027**: 115 questões novas (a Unicamp 2017 Q58 já
  tinha). Com isso, todas as 116 questões da Unicamp no banco têm resolução animada.
- Questões interdisciplinares (Unicamp 2017 Q32, Q35, Q38; 2019 Q15, Q36, Q81): a animação
  trata a parte de Física e cita em uma frase a conclusão da outra disciplina.
- Notação da questão respeitada quando ela foge da regra geral das forças (ex.: Unicamp 2023
  Q33 usa \(\vec{f}_{at}\)).
- `pipeline animacoes verificar`: a conferência do gabarito no último passo passou a aceitar
  letra minúscula, como nas alternativas da Unicamp ("(a)").
- Revisão visual e de fidelidade de todos os passos.

## v2.11.0 — 2026-11-15

- **Resolução animada da Unesp 2016 a 2024**: 77 questões (2024: 8; 2023: 9; 2022: 7;
  2021: 8; 2020: 9; 2019: 12; 2018: 7; 2017: 8; 2016: 9). Com isso, todas as questões da
  Unesp no banco têm resolução animada.
- **Modelo de cena genérico `diagrama`**: a cena é descrita no próprio roteiro (retângulos,
  círculos, linhas, caminhos, setas e vetores, textos, rótulos em caixa, ângulos e cotas,
  agrupados em elementos) com animações `trajeto`, `girar`, `oscilar`, `aparecer` e `escalar`.
  Novas questões não exigem mais código no app, só o roteiro.
- **Publicação por arquivo**: o app lê os roteiros de `animacoes.json` (gerado por
  `python -m pipeline site`) e os junta aos da coleção `animacoes` do banco (o arquivo
  prevalece). Não é mais preciso gravar lotes no banco.
- Revisão visual e de fidelidade de todos os passos (sobreposições, legibilidade, sentidos de
  forças, campos e correntes, circuitos fechados).

## v2.10.0 — 2026-11-14

- **Resolução animada da Unesp 2025**: as 9 questões que faltavam (Q48, Q76, Q77, Q79, Q80,
  Q81, Q82, Q84, Q90; a Q78 já tinha). Nove modelos de cena novos: `rotas-velocidade-media`,
  `engrenagens-internas`, `lancamento-obliquo`, `manometro-gas`, `aumento-linear`, `onda-corda`,
  `soma-potencias`, `grafico-modulo` e `triangulo-pg`. Revisão visual de todos os passos.

## v2.9.1 — 2026-11-14

- **Revisão das resoluções animadas (pedidos do Lucas):**
  - Forças com letra maiúscula e notação de vetor, na cena e no texto: o atrito passou de
    *f* para \(\vec{F}_{\text{at}}\) (Unesp 2025 Q78); \(\vec{F}_{g}\) (Unesp 2026 Q77), \(\vec{F}\) e \(\vec{E}\)
    (Unesp 2026 Q81). Velocidade e acelerações também com seta.
  - Unesp 2026 Q77: ângulos com setor preenchido, arco escuro e rótulo em caixa; quadro dos
    ângulos alternos reescrito para caber.
  - Só o essencial: saíram a pulsação e o período (Unesp 2026 Q76), o exemplo numérico com
    porcentagens (ENEM 2023 Q98), a conferência por triângulos e o comentário das alternativas
    (Unicamp 2017 Q58), "direita e menor" e "a imagem ficou maior" (Unesp 2026 Q79).
  - Unesp 2026 Q82: o circuito agora é um caminho fechado (bateria → cursor do reostato →
    porção do reostato → bobina → bateria); antes um fio subia além da ligação e os pontos da
    corrente "vazavam" por ele. A lâmina não faz parte do circuito: só é aquecida pela bobina.
    A corrente aparece como "maior/menor", sem porcentagem.
  - Revisão visual de todos os passos das 10 resoluções (sobreposições e legibilidade).
- `docs/ANIMACOES.md`: regras de notação de forças, de só o essencial e de revisão visual.

## v2.9.0 — 2026-11-14

- **Resolução animada da Unesp 2026 (Q76–Q82)**, as 7 questões do ano. Sete modelos de cena
  novos: `mhs-sombra` (pêndulo, sombra em MHS e gráfico v × t com a secante), `rotacao-latitude`
  (Terra em corte, força gravitacional, aceleração centrípeta e latitude), `cadeia-energia`
  (da distância à altura, etapa por etapa), `espelho-convexo` (imagem pela equação de Gauss com o
  carro se aproximando do muro), `espectro-fototropismo` (λ e f no espectro; auxina no lado
  sombreado), `campo-uniforme` (placas, campo e íon) e `indicador-combustivel` (boia, reostato,
  corrente, lâmina bimetálica e ponteiro).
- **App:** textos das cenas com contorno da cor do fundo, para ficarem legíveis sobre linhas.

## v2.8.2 — 2026-11-14

- **Resolução animada, decisões do Lucas:** sem vídeo em Manim (`videos/manim_roteiro.py`
  removido); sem perguntas "Pense antes de avançar" (o conteúdo útil das respostas foi para
  o texto dos passos); sem controles para o aluno mudar valores (saiu o passo "Teste você
  mesmo" da Unesp 2025 Q78, e a resposta foi para o passo da segunda lei de Newton).
  O `animacoes verificar` recusa campos fora de `titulo`, `conceito`, `texto`, `equacoes` e
  `cena`.

## v2.8.1 — 2026-11-14

- **Correção do app:** na v2.8.0 o painel "Minha lista" ficava aberto e o botão "Fechar" não
  funcionava. O app dependia do esqueleto de documento que o artefato acrescentava (com a
  regra que esconde elementos com o atributo `hidden`), e a nova forma de publicar não o
  acrescenta. `app/index.html` agora é um documento completo (`<!DOCTYPE html>`, codificação,
  viewport e a regra do `hidden` no próprio CSS).

## v2.8.0 — 2026-11-14

- **Resolução animada (piloto).** Adicional à resolução comentada, que não muda: botão
  "Resolução animada" no app, com a cena desenhada à esquerda e o passo à direita (conceito
  físico, texto, equações uma a uma, pergunta "Pense antes de avançar"). Três questões:
  Unesp 2025 Q78 (plano inclinado, com controle da aceleração da esteira), ENEM 2023 Q98
  (circuito, com a corrente e o brilho das lâmpadas antes e depois da queima de L<sub>2</sub>)
  e Unicamp 2017 Q58 (área sob o gráfico v × t, com o carro percorrendo a via).
- **Roteiros** em `data/animacoes/<id>.json` (esquema `schemas/animacao.schema.json`,
  explicação em `docs/ANIMACOES.md`); coleção `animacoes` no banco do app e `animacoes.json`
  no site estático. Novo comando `python -m pipeline animacoes verificar|preparar`.
- **Vídeo em Manim** gerado do mesmo roteiro: `videos/manim_roteiro.py` (por enquanto só o
  modelo plano inclinado). Os vídeos ficam fora do git.

## v2.7.0 — 2026-11-14

- **Fórmulas no Einstein 2023–2027 (Prova I e Prova II).** Os 10 cadernos enviados pelo
  Lucas conferem com o sha256 do manifesto; as 30 questões passam na fidelidade sem aviso.
  Com esta versão, todas as provas do banco têm fórmulas em LaTeX.
- **Enunciados:** 6 têm fração empilhada ou radical no caderno e passaram a LaTeX: 2023
  Prova I Q39 (v = √(T/μ)); 2024 Prova I Q37 (razão m<sub>T</sub>/m<sub>L</sub>) e Q38
  (unidades de R e M); 2025 Prova I Q40 (alternativas C e E); 2025 Prova II Q03
  (T = 2,04 · √L); 2027 Prova I Q39 (relação f<sub>1</sub>/f<sub>2</sub> e alternativas A, C e E).
  Antes estavam em linha, com barra ou parênteses. Unidades que o caderno imprime em linha
  (J/(kg · °C), m/s²) continuam assim.
- **Resoluções:** 23 questões com frações, raízes e equações em LaTeX, mesmo conteúdo.

## v2.6.0 — 2026-11-14

- **Fórmulas na Acafe 2021–2026 (Verão e Inverno).** Os 12 PDFs enviados pelo Lucas (provas
  com gabarito e justificativas, fonte autorizada da Acafe) conferem com o sha256 do
  manifesto; as 84 questões passam na fidelidade sem aviso.
- **Enunciados:** 7 têm fração empilhada ou radical na prova e passaram a LaTeX:
  2021 Verão Q30 (alternativas; a B é a fração 10/1,6, antes transcrita com parênteses que a
  prova não tem); 2022 Verão Q32 (alternativas com raiz); 2023 Inverno Q29 (√2 = 1,4);
  2023 Verão Q34 (4√2 e 3√3); 2025 Inverno Q33 (√3 = 1,73); 2025 Verão Q35 (alternativas com
  √3, barras em linha como na prova); 2026 Inverno Q29 (alternativas, antes transcritas em
  linha com parênteses). O formulário e as constantes que vão no enunciado estão em linha na
  prova e continuam assim.
- **Resoluções:** 58 questões com frações, raízes e equações em LaTeX, mesmo conteúdo.
- **Conversor de fórmulas:** `\mp` (∓); espaço depois de sen/cos/log (antes saía "cosr");
  barra "/" dentro da fórmula sem o espaço de operador ("T₃/2").

## v2.5.0 — 2026-11-13

- **Fórmulas no ENEM 2017–2025.** Os 9 cadernos (2º dia, caderno 5 amarelo) enviados pelo
  Lucas conferem com o sha256 do manifesto; as 135 questões passam na fidelidade sem aviso
  (2018, 2021 e 2022 pelo texto de OCR).
- **Enunciados:** 13 têm fração empilhada no caderno e passaram a LaTeX: 2017 Q134 (todas as
  alternativas); 2018 Q117 (km/h); 2019 Q97 (1/3), Q109 (todas as alternativas) e Q122
  (k<sub>A</sub>/k<sub>B</sub>); 2021 Q126 (as duas fórmulas da condução e os dois ½); 2022 Q95 (m/s),
  Q111 (J/g°C e g/L), Q124 (W/m²) e Q126 (m/s²); 2023 Q93 (W/m²) e Q102 (M<sub>2</sub>/M<sub>1</sub>,
  ¼ e ½); 2025 Q115 (fórmula do nível sonoro). Unidades que o caderno imprime empilhadas
  também ficam empilhadas; as que imprime em linha continuam com barra (ex.: 2020 Q135,
  (P<sub>torre</sub>)/(P<sub>modelo</sub>)).
- **Resoluções:** 61 questões com frações, raízes e equações em LaTeX, mesmo conteúdo.
- **Conversor de fórmulas:** `\mathbf{...}` para letra reta em negrito (o ENEM imprime
  assim M<sub>1</sub>, M<sub>2</sub> e os índices A e B). No app o negrito vem do CSS; no .docx, do
  estilo da equação (o LibreOffice mostra essas letras em itálico; o Word, em negrito reto).

## v2.4.0 — 2026-11-13

- **Fórmulas na Unesp 2016–2026.** Os 11 PDFs enviados pelo Lucas conferem com o sha256 do
  manifesto; as 94 questões passam na fidelidade.
- **Enunciados:** 18 têm fração empilhada ou radical no caderno e passaram a LaTeX: 2016 Q79
  (\(4\sqrt{10}\)); 2017 Q79 e Q82; 2018 Q81; 2019 Q76 e Q81; 2020 Q78, Q79 e Q87; 2022 Q76
  (todas as alternativas), Q80 e Q81; 2023 Q87; 2024 Q86; 2025 Q77 e Q84; 2026 Q76 e Q79.
  Ficam em linha, como no caderno: 2019 Q73 (1/3), Q80 (t1/2) e Q85 (√3), 2020 Q77 (T²/D³)
  e Q78 (√2), 2023 Q76 e todas as unidades.
- **Resoluções:** 62 questões com frações, raízes e equações em LaTeX, mesmo conteúdo.
- **Variáveis retas:** a Unesp imprime as variáveis sem itálico; nas fórmulas dos enunciados
  (e das resoluções que citam essas variáveis) elas vão com `\mathrm{...}`.

## v2.3.0 — 2026-11-13

- **Fórmulas na Fuvest 2016–2026 e 2027.** Os 11 PDFs enviados pelo Lucas conferem com o
  sha256 do manifesto; as 137 questões de 2016–2026 passam na fidelidade sem aviso.
- **Enunciados:** 14 têm fração empilhada (ou radical com fração) no caderno e passaram a
  LaTeX: 2016 Q24 (½ e ¼ das alternativas), Q26 e Q28; 2019 Q17, Q20 e Q23; 2020 Q71;
  2021 Q46; 2023 Q36 e Q78; 2025 Q19; 2026 Q76; 2027 Q37 e Q42. Na 2023 Q78 e na 2016 Q28 a transcrição
  antiga tinha parênteses que não existem no caderno; saíram com a fração empilhada (os
  parênteses que o caderno imprime, como em 2019 Q17 e Q20, ficaram). Ficam com barra, como
  no caderno: 2016 Q12, 2017 Q76 (½ inclinado), 2019 Q45, 2020 Q75, 2021 Q49, 2022 Q54,
  2023 Q13 e Q77, 2025 Q22 e Q73, 2026 Q60 e todas as unidades.
- **Resoluções:** 91 questões com frações, raízes e equações em LaTeX (87 de 2016–2026 e
  4 de 2027), mesmo conteúdo.
- **Conversor de fórmulas:** `\boldsymbol` (vetor em negrito da 2021 Q46), número com
  milhar por ponto (`8.800`, padrão da Fuvest), `\log_{10}` com o índice junto do log,
  espaço antes de sen/cos/log e parênteses comuns que não esticam ao lado de frações.
- **Fuvest 2027:** com o PDF enviado depois (sha256 confere com o manifesto), as 12 questões
  passam na fidelidade sem aviso. Dois enunciados passaram a LaTeX: Q37 (\(P = \Delta E/\Delta t\),
  fração empilhada no "Note e adote") e Q42 (raiz cúbica com o traço do radical). VEF1/CVF da Q62
  e as unidades ficam em linha, como no caderno.
- **Unicamp 2027:** enunciados conferidos no caderno das provas S e W (mesmas questões,
  numeradas 48–55; o caderno registrado é o das provas R e Z). Nenhuma fração empilhada;
  nada mudou.

## v2.2.0 — 2026-11-13

- **Fórmulas na Unicamp 2016–2025 e 2027.** Cadernos de 2016 a 2025 (11 PDFs, com as duas
  provas de 2021) registrados no manifesto; as 102 questões passam a ter a fidelidade
  conferida pelo `verificar` (todas sem aviso).
- **Enunciados:** os traços de fração desenhados no caderno foram localizados no PDF e
  conferidos na imagem. Só 4 enunciados têm fração empilhada e passaram a LaTeX: 2018 Q41
  (\(g = GM/R^2\)), Q46 (\(F = i_S/i_V\)), Q47 (\(F = S^2T/\rho\kappa\)) e 2019 Q42 (fórmula de
  Φ, unidade de κ e razão \((T_A − T_B)/d\)). Na 2018 Q47 e na 2019 Q42 a transcrição antiga
  tinha parênteses que não existem no caderno; com a fração empilhada eles saíram. Ficam
  com barra, como no caderno: 2018 Q39 (i/e, √3/3), 2019 Q39 (1/3), 2020 Q77 (barra
  inclinada), 2021 Exatas e Humanas Q39, 2022 Q58, 2023 Q34 e todas as unidades.
- **Resoluções:** 78 resoluções reescritas (74 de 2016–2025 e 4 de 2027) com frações, raízes e equações em LaTeX
  , mesmo conteúdo. Conversões de unidade em cadeia ficaram em texto.
- **App:** espaço vertical em volta das fórmulas (frações em linhas seguidas não se
  sobrepõem mais) e o hífen dentro de fórmula vira sinal de menos.
- Os enunciados da Unicamp 2027 não foram revistos (o PDF não estava disponível).

## v2.1.0 — 2026-11-13

- **Fórmulas em LaTeX.** Trechos entre `\(` e `\)` no enunciado, na resolução e nas
  respostas são desenhados pelo app (fração empilhada, raiz, vetor, índices) e viram
  equação editável do Word na lista .docx. Um único analisador (`parseTex`, em
  `app/index.html`) gera MathML para a tela e OMML para o Word, sem biblioteca externa: o
  KaTeX foi descartado porque o artefato não carrega CSS nem fontes de CDN. Fórmula com
  erro aparece como código em vermelho na tela e como texto no .docx.
- **`verificar`:** acusa `\(` sem par, chave sem par e comando fora do subconjunto aceito;
  na comparação com o PDF, a fórmula é desmontada em texto simples.
- **Critérios:** a regra "fração empilhada vira barra em linha" foi trocada por LaTeX, só
  onde o caderno empilha; barra impressa em linha continua barra (docs/CRITERIOS.md).
- **Teste com a Unicamp 2026:** os 7 enunciados (Q8–Q14) foram conferidos com o caderno e
  não têm fração empilhada (só unidades em linha), então ficam como estavam. Resoluções de
  Q9, Q10, Q11, Q13 e Q14 reescritas em LaTeX, mesmo conteúdo. Caderno registrado no
  manifesto (`fontes/unicamp-2026-caderno.pdf`), o que passa a permitir conferir a
  fidelidade dessas questões.

## v2.0.0 — 2026-11-11

- **Modelo de dados: questões discursivas.** Novo campo `tipo` (`objetiva`, padrão quando
  ausente, ou `discursiva`). Nas discursivas, `gabarito` fica vazio e a resposta de cada item
  vai em `respostas` (`[{"item": "a", "texto": "..."}]`). Esquema, `verificar` (exige
  respostas, itens únicos e presentes no enunciado como `a)`), `publicar`, `site`,
  `rascunho` e `painel` atualizados. As 578 questões anteriores continuam válidas.
- **App:** selo "Discursiva" no cabeçalho da questão, respostas por item ao fim da
  resolução e no gabarito da lista .docx, filtro "Tipo de questão" (aparece quando há os
  dois tipos), ordenação por fase dentro do ano e fase no rótulo da lista.
- **Einstein (Vunesp), Vestibular 2023 a 2027**: 30 questões, 34 figuras.
  - Prova I (objetiva): Q36 a Q40 de cada ano (25 questões).
  - Prova II (discursiva): Q03 de cada ano (5 questões).
  - Por decisão do Lucas, o ano fica limpo e Prova I/Prova II vai no campo `edicao` (id
    `einstein-2025-prova-ii-q03`, pasta `einstein/2025-prova-ii`, `fase` `Prova II`), como
    na Acafe; não se usa mais o modelo `versao` da Unicamp 2021 A/B.
  - Gabaritos e respostas: `resolucao-propria` (o Lucas fará a conferência depois).
  - Fora: 2024 Prova I Q49 (Matemática, anos-luz) e 2025 Prova I Q33 (Química, GNV).
- **Unicamp 2021 no modelo novo**: as 16 questões saem de `versao` A/B ("2021 A", "2021 B"
  no app) para `edicao` (`Exatas e Humanas`, `Biológicas e Saúde`), com o ano limpo. Ids,
  pastas e figuras renomeados (`unicamp-2021a-q34` → `unicamp-2021-exatas-e-humanas-q34`;
  `unicamp-2021b-q56` → `unicamp-2021-biologicas-e-saude-q56`); no app, regravadas com os
  ids novos e as antigas apagadas. Listas salvas no navegador perdem essas questões e
  precisam ser remontadas. `versao` fica marcado como obsoleto.
- **Pipeline:** `registrar-prova --discursivas` e `--layout largura-total`; segmentador de
  largura total (uma questão por página, termina no quadro "RESOLUÇÃO E RESPOSTA");
  banca "Einstein" normalizada; id aceita edição com mais de uma palavra (`prova-ii`).

## v1.19.0 — 2026-11-10

- **Acafe, Vestibular de Medicina Verão 2021**: 7 questões, 5 figuras: Q29 a Q35.
  - Fonte e gabaritos como nas demais provas da Acafe (prova com gabarito e justificativas;
    `oficial`). Nesse PDF a alternativa correta vem logo depois do enunciado, seguida da
    justificativa, e as demais depois; por decisão do Lucas, as alternativas ficaram na ordem
    do PDF (A, B, C, D como impressas), registrado em `revisao.notas`.
  - Q30: dados do "FORMULÁRIO DE FÍSICA" da prova antes das alternativas; o valor lunar está
    impresso como "g_T = 1,6 m/s²" e foi transcrito literalmente (a resolução explica).
  - Q31 e Q32: as figuras não aparecem na renderização da página; recortadas da imagem
    embutida no PDF.

## v1.18.0 — 2026-11-10

- **Acafe, Vestibular de Medicina, Inverno 2021 a Inverno 2026** (10 provas): 70 questões,
  29 figuras, Q29 a Q35 de cada prova (Inverno 2021; Verão e Inverno de 2022 a 2025;
  Inverno 2026).
  - Fonte do enunciado e gabaritos: como na v1.17.0 (prova com gabarito e justificativas
    da Acafe; `oficial`).
  - Novo campo `edicao` (`Verão`/`Inverno`): entra no id (`acafe-2025-verao-q29`), na pasta e
    na `fase` (`Medicina · Verão`); o app mostra só o ano. As 7 questões da Verão 2026 foram
    renomeadas para `acafe-2026-verao-qNN` (e a figura para `acafe-2026-verao-q34-1.png`).
  - Fora, por decisão do Lucas: Verão 2023 Q37, Verão 2025 Q39 e Inverno 2025 Q36.
    Verão 2021 não entrou: a ordem aplicada das alternativas é desconhecida.
  - Erros da banca anotados nas resoluções (gabarito oficial mantido): Verão 2022 Q33,
    Inverno 2022 Q31 e Q32, Verão 2025 Q33.
  - Pipeline: `--edicao` em `registrar-prova`; segmentador Acafe aceita título "NN" sem
    parêntese e escolhe os títulos em sequência; `figuras detectar` apaga recortes antigos.

## v1.17.0 — 2026-11-10

- **Acafe, Vestibular de Medicina Verão 2026** (02/11/2025): 7 questões, 1 figura: Q29 a Q35
  (bloco de Física). Primeira prova da Acafe. Q36 (Química, fissão nuclear) ficou de fora por
  decisão do Lucas.
  - Fonte do enunciado: a prova com gabarito e justificativas divulgada pela própria Acafe
    (o caderno aplicado é de difícil acesso). Exceção à regra "prova comentada não é fonte",
    autorizada pelo Lucas; registrada em `revisao.notas` de cada questão.
  - Gabaritos: `oficial`, do mesmo documento; todas as resoluções próprias conferem.
  - O formulário e a tabela de constantes do início do bloco não são repetidos: só entra o
    dado de que a questão precisa (Q29: `CONSTANTES FÍSICAS` / g = 10 m/s², antes das alternativas).
  - Pipeline: segmentador de coluna única para chaves `acafe-*` (título "NN)" em negrito; o
    quadro "Dados da questão" fica fora do segmento); `registrar-prova` normaliza "Acafe".

## v1.16.0 — 2026-11-08

- **ENEM 2017, 2º dia (caderno 5 amarelo)**: 14 questões, 14 figuras: Q93, Q97, Q99, Q101,
  Q103, Q108, Q111, Q113, Q123, Q124, Q125, Q127, Q130 e Q134.
  - Gabaritos: `resolucao-propria`. Não foi encontrado gabarito do caderno amarelo acessível
    nesta sessão; a Q97 foi conferida pela questão correspondente do caderno azul.
  - Q103 ocupa a largura total da página.

## v1.15.0 — 2026-11-08

- **ENEM 2018, 2º dia (caderno 5 amarelo)**: 15 questões, 24 figuras: Q92, Q96, Q98, Q103,
  Q106, Q109, Q110, Q117, Q118, Q122, Q124, Q127, Q128, Q131 e Q133.
  - Gabaritos: `resolucao-propria`, todos conferidos com o gabarito oficial do caderno
    amarelo reproduzido pelo Guia da Carreira (sem anulações em Ciências da Natureza).
  - Camada de texto por OCR; a fidelidade foi conferida pela imagem. Q128 e Q131 ocupam a
    largura total da página.

## v1.14.0 — 2026-11-08

- **ENEM 2019, 2º dia (caderno 5 amarelo)**: 14 questões, 7 figuras: Q91, Q95, Q97, Q100,
  Q103, Q107, Q109, Q113, Q117, Q120, Q122, Q124, Q129 e Q132.
  - Gabaritos: `resolucao-propria`. Q91, Q95, Q97, Q100 e Q103 conferem com o gabarito
    não oficial do caderno amarelo publicado pelo Estratégia; Q120 e Q129 conferem com as
    questões correspondentes do caderno azul.
  - A camada de texto troca as ligaduras "fi" e "fl" (por exemplo "ftia", "fgiura"); o texto
    foi conferido pela imagem.

## v1.13.0 — 2026-11-08

- **ENEM 2020, 2º dia (caderno 5 amarelo)**: 16 questões, 18 figuras: Q92, Q94, Q96, Q101,
  Q106, Q108, Q109, Q112, Q113, Q122, Q125, Q130, Q131, Q133, Q134 e Q135.
  - Gabaritos: `resolucao-propria`. Não foi possível conferir com um gabarito publicado do
    caderno amarelo nesta sessão (os sites encontrados usavam outra numeração); a Q106 foi
    conferida pela questão correspondente do caderno azul. A anulação do INEP no caderno
    amarelo (Q114) não é de Física.
  - 'Eiffel' em Q135 e 'Pensando' em Q106 ficaram em `revisao.divergenciasAceitas`
    (ligadura e falso aviso do verificador).

## v1.12.0 — 2026-11-08

- **ENEM 2021, 2º dia (caderno 5 amarelo)**: 14 questões, 22 figuras: Q92, Q93, Q96, Q99,
  Q104, Q105, Q111, Q112, Q116, Q117, Q121, Q126, Q128 e Q134.
  - Gabaritos: `resolucao-propria`, conferidos com o gabarito do caderno amarelo publicado
    pela Estratégia Vestibulares.
  - Camada de texto cifrada; a fidelidade foi conferida pela imagem e pelo OCR. Três
    leituras erradas do OCR (Q112, Q116, Q128) ficaram registradas em
    `revisao.divergenciasAceitas`.

## v1.11.0 — 2026-11-08

- **ENEM 2022, 2º dia (caderno 5 amarelo)**: 16 questões, 26 figuras: Q92, Q95, Q96, Q99,
  Q101, Q105, Q108, Q111, Q115, Q118, Q119, Q124, Q126, Q129, Q132 e Q133.
  - Gabaritos: `resolucao-propria`, conferidos com o gabarito do caderno amarelo publicado
    pela Estratégia Vestibulares.
  - Camada de texto parcialmente cifrada; a fidelidade foi conferida pela imagem e pelo OCR.

## v1.10.0 — 2026-11-08

- **ENEM 2023, 2º dia (caderno 5 amarelo)**: 16 questões, 11 figuras: Q91, Q92, Q93, Q95,
  Q98, Q101, Q102, Q106, Q114, Q115, Q118, Q119, Q125, Q130, Q133 e Q135.
  - Gabaritos: `resolucao-propria`, conferidos com o gabarito do caderno amarelo publicado
    pela Estratégia Vestibulares.
  - O caderno de 2023 mistura blocos em largura total da página (páginas 2, 3, 10, 11, 13
    e 15) com o layout em duas colunas; o segmentador assume duas colunas, então essas
    questões foram lidas e recortadas pela página inteira.

## v1.9.0 — 2026-11-08

- **ENEM 2024, 2º dia (caderno 5 amarelo)**: 16 questões, 29 figuras: Q95, Q100, Q101,
  Q102, Q103, Q104, Q106, Q109, Q110, Q114, Q117, Q118, Q119, Q124, Q126 e Q129.
  - Gabaritos: `resolucao-propria`, conferidos com o gabarito do caderno amarelo publicado
    pela Estratégia Vestibulares, que incorpora as retificações do INEP. O PDF do INEP
    não pôde ser baixado na sessão.
  - **Q102 anulada pelo INEP**: com os dados, a eficiência sairia maior que 100%. Mantida
    com a resposta provavelmente pretendida (B, razão invertida) e aviso na resolução.

## v1.8.0 — 2026-11-08

- **ENEM 2025, 2º dia (Ciências da Natureza, caderno 5 amarelo)**: 14 questões, 24 figuras:
  Q91, Q97, Q103, Q104, Q105, Q113, Q115, Q118, Q120, Q124, Q125, Q128, Q130 e Q135.
  Primeira prova do ENEM no banco (banca "ENEM", fase "2º dia · Caderno Amarelo").
  - Gabaritos: `oficial` (INEP, caderno amarelo, aplicação regular). Lido na transcrição
    publicada pelo O Povo em 19/11/2025, porque o PDF do INEP não pôde ser baixado na
    sessão; as 13 respostas conferem com as resoluções.
  - **Q115 anulada pelo INEP** (uma das três questões anuladas do 2º dia, por suspeita de
    vazamento). Mantida no banco com a resposta pretendida (C) e aviso na resolução.
  - Alternativas transcritas como `(A) ...`, e as alternativas-desenho viram uma figura por
    alternativa. A fórmula do nível sonoro da Q115 é desenho no caderno e foi transcrita
    em linha.
- Registrados no manifesto os cadernos do 2º dia do ENEM 2017–2025 (caderno 5, amarelo).
  Os de 2018, 2021 e 2022 têm a camada de texto cifrada e foram passados pelo OCR
  (`camadaTexto: "ocr"`).

## v1.7.0 — 2026-11-02

- **Unesp 2016–2020, 1ª fase (Prova de Conhecimentos Gerais)**: 45 questões, 58 figuras.
  - Bloco de Física: 2016 Q76–Q83; 2017 Q77–Q83; 2018, 2019 e 2020 Q76–Q82.
  - Interdisciplinares aprovadas pelo Lucas: 2016 Q74; 2017 Q70; 2019 Q64, Q66, Q73, Q74
    e Q85; 2020 Q70 e Q87. Ficaram de fora, por decisão dele, 2017 Q71, 2019 Q50 e
    2020 Q73.
  - Gabaritos: `oficial` em 2016 (Vunesp, versão 1, conferido questão a questão);
    `resolucao-propria` em 2017–2020.
- Fuvest 2027: banca padronizada como "Fuvest" (estava "fuvest"); `registrar-prova` passa
  a normalizar o nome da banca.

## v1.6.0 — 2026-11-01

- **Fuvest 2027, 1ª fase (Prova de Conhecimentos Gerais, caderno V1, 80 questões)**:
  12 questões, 9 figuras: Q35, Q36, Q37, Q42, Q56, Q73, Q74, Q75 e as interdisciplinares
  em dúvida aprovadas pelo Lucas, Q28 (oceanos), Q41 (papel com álcool e água), Q54
  (Tensão de Hubble) e Q62 (espirometria).
  - Gabaritos: `resolucao-propria`; a prova foi aplicada em 01.11.2026 e o gabarito oficial
    ainda não foi conferido.

## v1.5.0 — 2026-11-01

- **Unesp 2021–2026, 1ª fase (Prova de Conhecimentos Gerais)**: 49 questões, 72 figuras.
  - Bloco de Física (Q76–Q82) de cada ano, incluídas as de tema de outra disciplina
    (2021 Q77 respiração/pressão, Q81 escala Richter; 2024 Q77 DNA, Q80 icterícia, Q81
    mielina; 2026 Q80 auxina).
  - Interdisciplinares em dúvida aprovadas pelo Lucas: 2021 Q84 (Mach), 2023 Q70 (gases,
    Química), 2023 Q87 (MUV, Matemática), 2024 Q86 (centro de massa), 2025 Q48 (velocidade
    média, Geografia), 2025 Q84 (escalas termométricas), 2025 Q90 (MRU, Matemática).
  - 2021 e 2022: caderno da área de Biológicas (001), registrado na fonte.
  - Gabaritos: `oficial` em 2021, 2024 e 2025 (gabarito Vunesp, versão 1, conferido questão
    a questão com as resoluções); `resolucao-propria` em 2022 e 2026 (conferem com gabaritos
    divulgados por cursinhos) e 2023 (não conferido com fonte externa).
- Script de trabalho `aplicar.py` (fora do git, em `trabalho/final/`) passou a aceitar a banca.

## v1.4.0 — 2026-11-01

- **Site estático para o GitHub Pages**: novo comando `python -m pipeline site` (gera `site/`
  com o app, `questoes.json` e as figuras) e workflow `.github/workflows/pages.yml`, que
  verifica, gera e publica o site a cada envio ao `main`.
- App: fora do Claude, lê `questoes.json` e baixa a lista .docx direto pelo navegador;
  dentro do artefato, continua igual.
- Correção no app: em telas estreitas (celular), o botão **Filtros** não aparecia, porque
  uma regra CSS posterior escondia o botão; agora ele aparece e abre o painel de tópicos.

## v1.3.0 — 2026-11-01

- **Fuvest 2016–2019, 1ª fase (prova V)**: 56 questões, 41 figuras.
  - 2016 (15): Q3, Q12, Q24–Q35, Q44 · 2017 (14): Q57–Q68, Q76, Q90 ·
    2018 (13): Q1–Q11, Q23, Q34 · 2019 (14): Q13, Q15–Q24, Q27, Q36, Q45.
  - Incluídas as interdisciplinares em dúvida aprovadas pelo Lucas (Química com Física,
    Matemática e Biologia com Física); 2016 Q67 (Geografia, ventos) ficou de fora por
    decisão dele.
  - Gabaritos: `resolucao-propria` (não conferidos com o gabarito oficial).
- Pipeline (`segmentar`): títulos em negrito 9 pt (Fuvest 2016–2017) e títulos desenhados
  como vetor, achados por OCR (Fuvest 2018), com ajuste manual opcional em
  `trabalho/<prova>/titulos-ajustes.json`.
- No PDF de 2016 (e em fórmulas de 2017) o editor de equações não deixa texto: essas partes
  foram transcritas da imagem; as divergências do `verificar` estão registradas na questão.
- Banco: 253 questões (116 Unicamp + 137 Fuvest); tópicos sem questão: 34 → 32.

## v1.2.0 — 2026-11-01

- **Fuvest 2020–2026, 1ª fase (Prova de Conhecimentos Gerais, prova V/V1)**: 81 questões,
  93 figuras. Primeira banca nova depois da Unicamp.
  - 2020 (14): Q2, Q8, Q11, Q69–Q79 · 2021 (11): Q45–Q55 · 2022 (10): Q50–Q57, Q72, Q75 ·
    2023 (13): Q13, Q36, Q54, Q66, Q67, Q70–Q73, Q76–Q79 · 2024 (12): Q24–Q27, Q29, Q42,
    Q51, Q55, Q57, Q71–Q73 · 2025 (12): Q18, Q19, Q22, Q23, Q32, Q33, Q52, Q59, Q61, Q62,
    Q73, Q74 · 2026 (9): Q25, Q60, Q61, Q71–Q73, Q75–Q77.
  - Por pedido do Lucas, entraram também as interdisciplinares marcadas "em dúvida",
    inclusive Química com Física forte (2020 Q2, Q8, Q11; 2022 Q75; 2023 Q71; 2024 Q25,
    Q29; 2025 Q73) e outras áreas (2022 Q57 Geografia; 2023 Q36 e 2025 Q52 Matemática;
    2023 Q70 e 2026 Q25 Inglês).
  - Gabaritos: 2025 conferido no gabarito oficial (fuvest.br) → `oficial`; demais anos com
    `resolucao-propria` (2024 e 2026 conferem com o gabarito divulgado).
  - **2022 Q54 foi anulada pela Fuvest** (nenhuma alternativa traz a velocidade v); entra
    com o gabarito pretendido (B) e aviso na resolução e em `revisao.notas`.
- Pipeline:
  - `segmentar` reconhece o título das questões da Fuvest (só o número, "01" ou "{ 01}").
  - Novo comando `ocr` (etapa 2b): texto de referência por OCR para cadernos com camada de
    texto ilegível (Fuvest 2021, "Caderno Reserva"); o manifesto marca `camadaTexto: "ocr"`
    e o `verificar` confere a fidelidade contra `fontes/<arquivo>.ocr.txt`.
- Banco: 197 questões (116 Unicamp + 81 Fuvest); tópicos sem questão: 71 → 34.

## v1.1.0 — 2026-11-01

- Unicamp 2027, 1ª fase (provas R e Z): 7 questões de Física (Q8 a Q14), 6 figuras.
  Gabaritos de resolução própria (`resolucao-propria`), a conferir com o gabarito
  oficial da Comvest quando sair.
  - Q8 onda gravitacional (MRU, notação científica) · Q9 aceleração da gravidade ·
    Q10 polia móvel invertida · Q11 atrito cinético · Q12 gálio, calor sensível e
    latente (alternativas em gráfico) · Q13 potência elétrica · Q14 resistores em paralelo.
  - Ficaram de fora Q25 (Química com gás e pressão: regra "por enquanto, não"),
    Q31, Q50 e Q53 (Física só como cenário).
- Banco: 116 questões.
- Correção: `.gitignore` ignorava `data/fontes/` (padrão `fontes/`); passou a `/fontes/`,
  e o `data/fontes/manifesto.json` entra no repositório.

## v1.0.0 — 2026-10-31

- 109 questões de Física da Unicamp, 1ª fase, 2016–2026 (inclui 2021 A e 2021 B),
  todas com resolução comentada, gabarito e tópicos; 60 figuras dos cadernos oficiais.
- App de consulta (uma questão por vez, filtro por interseção de tópicos, banca e ano,
  lista de exercícios exportada em .docx com resoluções ao final).
- Pipeline de importação em 9 etapas (`python -m pipeline`) com verificação de
  fidelidade ao PDF oficial.
- Documentação: fluxo de trabalho, critérios editoriais, modelo de dados, roadmap SaaS.
