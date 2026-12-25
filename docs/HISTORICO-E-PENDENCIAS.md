# Histórico de decisões e pendências

Resumo do trabalho feito até a v1.0.0 (outubro de 2026), para quem continuar o projeto
numa conversa nova. As regras permanentes estão em `CLAUDE.md` e `docs/CRITERIOS.md`.

## Onde as coisas estão

| O quê | Onde |
|---|---|
| App publicado (artefato privado, com banco de dados e figuras próprios) | https://claude.ai/artifact/R1zq9bpSmPV41kyzg12dxA |
| Código e dados versionados | github.com/lucassilvat/banco-fisica-vestibular (privado, ramo `main`) |
| Site público (GitHub Pages) | gerado por `python -m pipeline site` e publicado pelo workflow `pages.yml` a cada envio ao `main`; precisa ser ativado em Settings › Pages |
| PDFs oficiais | com o Lucas (fora do git); nomes e sha256 em `data/fontes/manifesto.json` |

O app lê as questões do banco do artefato. Para mudar o app, edita-se `app/index.html` e
publica-se de novo **no mesmo artefato** (pelo link acima, nunca um artefato novo).
Para gravar questões, usam-se os lotes da etapa `publicar` (docs/WORKFLOW.md).

## Como chegamos aqui

1. App criado com filtro por interseção de tópicos (151 tópicos em 15 áreas).
2. Primeira importação (Unicamp 2026) feita a partir da **Prova Comentada**. O Lucas
   pediu para apagar tudo e refazer a partir dos **cadernos aplicados**: daí a regra de que
   prova comentada não é fonte de enunciado (só de gabarito).
3. Importados os cadernos da Unicamp 2022–2026, depois 2016–2021 (2021 teve duas provas:
   A = Exatas e Tecnológicas / Humanas e Artes, provas E e G; B = Biológicas e Saúde,
   provas Q e Z; no app apareciam como "2021 A" e "2021 B" até a v2.0.0, quando passaram ao
   campo `edicao`: `Exatas e Humanas` e `Biológicas e Saúde`).
4. App mudou para **uma questão por vez**, com navegação, resolução no fim de cada
   questão e **seleção de questões para lista .docx** (questões primeiro, gabarito e
   resoluções ao final).
5. Inclusões pedidas pelo Lucas depois da triagem automática: 2020 Q79; 2019 Q15, Q36,
   Q81; 2018 Q38; 2017 Q32, Q35, Q38. Daí o critério: entra toda questão cuja resolução
   depende de Física, mesmo interdisciplinar.
6. Correção: figura da 2026 Q10 estava cortada; refeita.
7. Projeto estruturado em repositório (dados separados do app, pipeline, documentação) e
   enviado ao GitHub como v1.0.0.

8. v1.1.0: Unicamp 2027 (provas R e Z), Q8–Q14. Fase registrada como "1ª fase · Prova R".
9. v1.2.0: Fuvest 2020–2026, 1ª fase (prova V; V1 em 2025 e 2026), 81 questões. Segmentador
   adaptado ao título "NN" da Fuvest. O Lucas pediu para incluir **todas** as candidatas,
   inclusive as "em dúvida" (Química com Física forte e interdisciplinares de Geografia,
   Matemática e Inglês). O PDF de 2021 ("Caderno Reserva") tem camada de texto ilegível:
   transcrição pela imagem e conferência por OCR (`python -m pipeline ocr`).
   Na Fuvest, "Note e adote" é transcrito como bloco de texto antes das alternativas,
   começando por "Note e adote:"; textos comuns ("TEXTO PARA AS QUESTÕES...") repetidos
   em cada questão; tabelas entram como figura.
10. v1.3.0: Fuvest 2016–2019 (prova V), 56 questões, com as interdisciplinares em dúvida
    (menos 2016 Q67, Geografia, que o Lucas mandou deixar de fora). Em 2016 e 2017 as
    alternativas são "a)" minúsculas, como no caderno. O texto do caderno de 2018 está
    na camada de texto, mas os números das questões não: o segmentador os acha por OCR.
11. v1.5.0: Unesp 2021–2026 (1ª fase, Conhecimentos Gerais), 49 questões: Q76–Q82 de cada
    ano e 7 interdisciplinares em dúvida aprovadas (2021 Q84; 2023 Q70 e Q87; 2024 Q86;
    2025 Q48, Q84 e Q90). Questões só de Química ficaram de fora a pedido do Lucas.
    2021 e 2022 são os cadernos da área de Biológicas. Alternativas "(A)"; tabelas,
    alternativas-desenho e rótulos "Figura N" entram como figura; fórmulas desenhadas
    (editor de equações) são transcritas da imagem com a divergência registrada.

12. v1.6.0: Fuvest 2027 (caderno V1, 80 questões em vez de 90), 12 questões, com as 4
    interdisciplinares em dúvida (Q28, Q41, Q54, Q62). A camada de texto usa letras
    matemáticas Unicode nas fórmulas; o enunciado foi transcrito da imagem.

13. v1.7.0: Unesp 2016–2020, 45 questões (bloco de Física e 9 interdisciplinares aprovadas;
    2017 Q71, 2019 Q50 e 2020 Q73 ficaram de fora por decisão do Lucas). Textos comuns
    ("Leia o texto para responder às questões...") repetidos em cada questão. A banca da
    Fuvest 2027 foi corrigida para "Fuvest" e o `registrar-prova` normaliza o nome.

14. v1.8.0: ENEM 2025 (2º dia, caderno 5 amarelo), 14 questões. Primeira prova do ENEM.
    Lista aprovada pelo Lucas para 2017–2025 (126 certas e 9 das 22 em dúvida):
    - 2017: 93, 97, 99, 101, 103, 108, 111, 113, 123, 124, 125, 127, 130, 134
    - 2018: 92, 96, 98, 103, 106, 109, 110, 117, 118, 122, 124, 127, 128, 131, 133
    - 2019: 91, 95, 97, 100, 103, 107, 109, 113, 117, 120, 122, 124, 129, 132
    - 2020: 92, 94, 96, 101, 106, 108, 109, 112, 113, 122, 125, 130, 131, 133, 134, 135
    - 2021: 92, 93, 96, 99, 104, 105, 111, 112, 116, 117, 121, 126, 128, 134
    - 2022: 92, 95, 96, 99, 101, 105, 108, 111, 115, 118, 119, 124, 126, 129, 132, 133
    - 2023: 91, 92, 93, 95, 98, 101, 102, 106, 114, 115, 118, 119, 125, 130, 133, 135
    - 2024: 95, 100, 101, 102, 103, 104, 106, 109, 110, 114, 117, 118, 119, 124, 126, 129
    - 2025 (importada): 91, 97, 103, 104, 105, 113, 115, 118, 120, 124, 125, 128, 130, 135
    Ficaram de fora, por decisão dele: 2017 Q91, Q102, Q121; 2018 Q100; 2019 Q116, Q131;
    2020 Q99, Q118; 2021 Q127; 2022 Q130; 2024 Q98; 2025 Q101, Q110.
    Particularidades do ENEM: as questões de Física vêm misturadas com Biologia e Química
    (a triagem automática não basta); o segmentador acerta as 90 questões (91–180), mas as
    regiões de coluna (x ≈ 0–283 e 258–567) sobrepõem a outra coluna e cortam questões que
    mudam de coluna. Por isso a transcrição e as caixas das figuras foram feitas pela
    imagem das colunas (página dividida em x ≈ 290). Os cadernos de 2022, 2024 e 2025 têm
    marca d'água "ENEM20xx" na camada de texto.

15. v1.9.0–v1.16.0: ENEM 2024 → 2017 (2º dia, caderno 5 amarelo), 121 questões, com as
    listas do item 14. Com 2025, o ENEM soma 135 questões.
    - Gabaritos: o download do INEP é bloqueado nesta sessão, então todos ficaram
      `resolucao-propria`, com a fonte da conferência em `revisao.notas`: 2024–2021 pelo
      Estratégia (caderno amarelo), 2018 pelo gabarito oficial reproduzido no Guia da
      Carreira, 2019 em parte (Estratégia e questões correspondentes do caderno azul).
      2020 e 2017 não tinham gabarito do amarelo acessível; só uma questão de cada ano foi
      conferida pelo caderno azul. Todas as resoluções próprias bateram com as referências.
    - Anulada: 2024 Q102 (gabarito pretendido B, com aviso no início da resolução, como na
      Fuvest 2022 Q54). As anulações de 2020 (Q114) e 2021 não são de Física.
    - Camada de texto: 2021 cifrada e 2018 por OCR (conferidos pela imagem); 2019 troca as
      ligaduras "fi"/"fl"; 2017 e 2019 usam U+2126 para Ω (o banco usa U+03A9).
    - Layout: várias questões ocupam a largura total da página (2023: páginas 2, 3, 10, 11,
      13 e 15; 2021 Q104; 2020 Q106, Q125, Q131; 2019 Q100, Q107, Q124; 2018 Q128, Q131;
      2017 Q103, Q130). Foram lidas e recortadas pela página inteira.
    - Q125 de 2020 é uma tirinha (Garfield) reproduzida do caderno, como figura da prova.

16. v1.17.0: Acafe, Vestibular de Medicina Verão 2026, Q29–Q35 (bloco de Física). Primeira
    prova da Acafe: coluna única, alternativas "A.", itens em algarismos romanos. O Lucas
    autorizou usar como fonte do enunciado a prova com gabarito e justificativas divulgada
    pela própria Acafe (o caderno aplicado é de difícil acesso) e marcar o gabarito como
    `oficial`. Decisão dele: não repetir o formulário/constantes do bloco; só o dado necessário
    entra na questão (Q29: g = 10 m/s², bloco "CONSTANTES FÍSICAS" antes das alternativas).
    Q36 (Química, fissão) ficou de fora. Observações: a justificativa da banca para a Q33
    diz "cai para 1m/s" (o certo é 0,1 m/s); na Q29 a banca usa distância percorrida como
    "velocidade escalar média" (pelo deslocamento daria a alternativa B), registrado na resolução.

17. v1.18.0: Acafe, Vestibular de Medicina Inverno 2021 a Inverno 2026 (10 provas), 70
    questões (Q29–Q35 de cada uma), com a mesma exceção de fonte (prova com gabarito e
    justificativas da Acafe) e gabaritos `oficial`. Decisões do Lucas: a prova fica marcada só
    com o ano, e "Verão"/"Inverno" é descritivo (campo `edicao`, que entra no id, na pasta e
    na `fase`); as questões da Verão 2026 foram renomeadas (`acafe-2026-qNN` →
    `acafe-2026-verao-qNN`). Ficaram de fora Verão 2023 Q37, Verão 2025 Q39 e Inverno 2025 Q36.
    Verão 2021 não entrou (ver pendências). Erros da banca registrados nas resoluções, com o
    gabarito oficial mantido: Verão 2022 Q33 (o certo é 450 Hz; a banca errou a subtração),
    Inverno 2022 Q31 (resultado em cal, alternativas em J), Inverno 2022 Q32 (a banca trocou as
    pressões; o certo é ≈ 12,4 cm³), Verão 2025 Q33 (sem converter J em cal; o certo é 125 mg).
    Verão 2022 Q32: o formulário traz cos 30° desenhado como raiz de 3/2.
18. v1.19.0: Acafe Verão 2021, Q29–Q35. A prova com justificativas imprime a alternativa
    correta logo após o enunciado e as demais depois da justificativa; o Lucas decidiu manter
    a ordem do PDF. Gabaritos: 29A, 30A, 31C, 32D, 33C, 34B, 35B. Q30 usa o formulário da
    prova, que traz o valor da Lua como "g_T = 1,6 m/s²" (transcrito literalmente).
19. v2.0.0: modelo de dados com questões **discursivas** (`tipo`, `respostas`) e
    Einstein (Vunesp) 2023–2027: Prova I Q36–Q40 e Prova II Q03 de cada ano, 30 questões.
    Decisões do Lucas: o ano fica limpo e Prova I/Prova II é descritivo (campo `edicao`,
    como na Acafe); "o modelo da Unicamp 2021 A/B foi um erro" e não se repete; o banco
    deve aceitar discursivas desde já, porque virão outras provas discursivas; gabaritos
    serão conferidos depois por ele. Caderno da Prova II em coluna única, uma questão por
    página: `--layout largura-total`. Os PDFs do Einstein têm hífens discricionários
    (U+00AD) no meio de palavras e subscritos colados (`Qint`, `Pinicial`): divergências
    registradas em `revisao.divergenciasAceitas`.
    A pedido dele, a Unicamp 2021 saiu do modelo `versao` ("2021 A"/"2021 B") para `edicao`:
    `unicamp-2021a-qNN` → `unicamp-2021-exatas-e-humanas-qNN` e `unicamp-2021b-qNN` →
    `unicamp-2021-biologicas-e-saude-qNN` (questões, pastas e figuras; no app, documentos
    regravados com os ids novos e os antigos apagados; as figuras não precisaram ser
    reenviadas). Nenhuma questão usa mais `versao`.
20. v2.1.0: fórmulas em LaTeX (`\(...\)`), desenhadas no app e convertidas em equação do
    Word no .docx; testado na Unicamp 2026 (resoluções reescritas; enunciados sem fração
    empilhada). Regra do Lucas mantida: no enunciado, só se empilha o que o caderno empilha.
21. v2.2.0: Unicamp 2016–2025 e 2027 com fórmulas. Cadernos 2016–2025 registrados no
    manifesto; 4 enunciados com fração empilhada (2018 Q41, Q46, Q47; 2019 Q42) e 78
    resoluções em LaTeX.
22. v2.3.0: Fuvest 2016–2027 com fórmulas: 14 enunciados com fração empilhada e
    91 questões com resoluções em LaTeX. Conversor ganhou `\boldsymbol` e milhar com ponto.
23. v2.4.0: Unesp 2016–2026 com fórmulas: 18 enunciados com fração empilhada ou radical e
    62 questões com resoluções em LaTeX. Variáveis retas da Unesp com `\mathrm{...}`.
24. v2.5.0: ENEM 2017–2025 com fórmulas: 13 enunciados com fração empilhada (inclusive
    unidades empilhadas) e 61 questões com resoluções em LaTeX. Conversor ganhou `\mathbf`.
    Os traços de fração do ENEM não puderam ser achados só pelo PDF (2018, 2021 e 2022 são
    imagem, e as tabelas geram muitos traços): todas as questões com barra ou fórmula no
    texto foram conferidas na imagem da página.
25. v2.6.0: Acafe 2021–2026 com fórmulas: 7 enunciados com fração empilhada ou radical e 58
    questões com resoluções em LaTeX. Conversor ganhou `\mp`, espaço depois de sen/cos e "/"
    sem espaço de operador. As provas da Acafe trazem as justificativas da banca no mesmo PDF;
    a busca de traços foi feita, mas a conferência final foi na imagem de cada questão.
26. v2.7.0: Einstein 2023–2027 (Provas I e II) com fórmulas: 6 enunciados com fração
    empilhada ou radical e 23 questões com resoluções em LaTeX. Variáveis retas do caderno
    com `\mathrm{...}`. Com isso, todas as provas do banco têm fórmulas em LaTeX.
27. v2.8.0: resolução animada (piloto), adicional à resolução comentada: roteiros em
    `data/animacoes/`, player no app e vídeo em Manim gerado do mesmo roteiro
    (`docs/ANIMACOES.md`). Questões do piloto: Unesp 2025 Q78, ENEM 2023 Q98 e Unicamp 2017
    Q58. Decisão de formato: o roteiro é o ativo; app e vídeo são duas saídas dele.
28. v2.8.1: `app/index.html` passou a ser um documento completo (começa com
    `<!DOCTYPE html>`); o artefato recusa ou serve sem esqueleto um arquivo que começa com
    `<title>`, e sem a regra do `hidden` o painel "Minha lista" não fechava.
29. v2.8.2: o Lucas aprovou as animações do app e descartou o Manim. Regras dele: nada de
    "Pense antes de avançar" ou perguntas do gênero, e nada de simulador em que o aluno muda
    valores. Vídeo, perguntas e o controle da Unesp 2025 Q78 foram removidos.
30. v2.9.0: o Lucas decidiu fazer as resoluções animadas por vestibular, ano a ano, começando
    pela Unesp, e medir o custo de 2026 antes de seguir automaticamente. Unesp 2026 feita
    (7 questões, 7 modelos de cena novos).
31. v2.10.0: resoluções animadas da Unesp 2025 (as 10 questões do ano). O Lucas segue ano a
    ano por causa do limite de créditos; quando o limite renovar, ele pede os anos seguintes
    em sequência.
32. v2.11.0: resoluções animadas da Unesp 2016–2024 (77 questões); toda a Unesp do banco tem
    resolução animada. Criado o modelo genérico `diagrama` (cena descrita no roteiro) e a
    publicação dos roteiros pelo arquivo `animacoes.json` do artefato.
33. v2.12.0: resoluções animadas da Unicamp 2016–2027 (todas as 116 questões). Questões
    interdisciplinares: animação da parte de Física e uma frase sobre a outra disciplina.
34. v2.13.0: resoluções animadas da Fuvest 2016–2027 (todas as 149 questões).
35. v2.13.1: o Lucas analisou as animações e decidiu seguir outro caminho no futuro. Por
    enquanto, o app mostra só as resoluções textuais: o botão está oculto pela constante
    `MOSTRAR_ANIMACOES = false` em `app/index.html`. Os roteiros não foram apagados.
36. v2.14.0: os alunos (beta) usam só o site do GitHub Pages; o app no Claude é só do Lucas e
    virou o ambiente de revisão das animações. Cada uma recebe Não revisada (padrão), Comentada
    ou Aprovada, com comentário (coleção `revisoes`). No merge, só as **aprovadas** vão para o
    site público. Antes de cada pull request: exportar a coleção `revisoes` (db_list), gravar
    com `python -m pipeline animacoes revisoes <arquivo>` e conferir com `... animacoes resumo`.
37. v2.15.0: o Lucas definiu o estilo das animações: **formato aula** (cadência de professor,
    equações uma a uma, cancelamentos e "passar para o outro lado" animados, métodos em abas,
    simulação só quando agrega). Unesp 2026 refeita como referência; as demais provas continuam
    no formato antigo até novo pedido. Revisão do Lucas: imagem virtual desenhada atrás do
    espelho, com o tamanho do aumento (Q79); na Q82 ele preferiu o desenho animado do
    indicador ao estático (o formato aula passou a aceitar modelos prontos), com polos da
    bateria e corrente no sentido convencional, sem recuar no ciclo. As 7 foram aprovadas e são
    as primeiras resoluções animadas do site público.
38. v2.16.0: Unesp 2025 (10 questões) no formato aula, a pedido do Lucas, com os modelos de
    cena que já existiam; Q81 e Q82 com dois métodos. Aprovadas pelo Lucas (17 resoluções
    animadas no site público). Na revisão, o traço de cancelamento passou a ser fundo diagonal
    do termo (alinhado em qualquer escala) e ficou a regra: aprovada não se altera sem o aval dele.
39. v2.17.0: Unesp 2024 e 2023 (17 questões) no formato aula, num só lote, a pedido do Lucas;
    2024 Q86 com dois métodos. Revisão: Q78, Q80 e Q87 de 2023 ajustadas (colisão com fotografias
    antes/depois, arco de α, aceleração uniforme) e as 17 aprovadas: 34 no site público.
40. v2.18.0: Unesp 2022 e 2021 (15 questões) no formato aula; 2022 Q82 e 2021 Q84 com dois
    métodos; contas simples só na lousa. Revisão: 2021 Q76, Q80, Q81 e 2022 Q77, Q78, Q81 ajustadas;
    as 15 aprovadas: 49 no site público. Corrigidas também entidades HTML (&lt;) que apareciam
    escritas no app (7 questões), com checagem nova no `pipeline verificar`.
41. v2.19.0: Unesp 2020 e 2019 (21 questões) no formato aula; 2019 Q73 com três métodos.
    Revisão: 2020 Q76, Q77, Q80, Q87 e 2019 Q66, Q73, Q80, Q81, Q82, Q85 ajustadas. Na 2019 Q81 o
    gabarito estava errado (A); corrigido para E no repositório e no app (α na camada A).
    As 21 aprovadas: 70 no site público.
42. v2.19.1: diretrizes das resoluções animadas, reunindo os comentários de revisão do Lucas, na
    seção "Diretrizes das revisões do Lucas" de `docs/ANIMACOES.md`.
43. v2.20.0: Unesp 2018, 2017 e 2016 (24 questões) no formato aula; 2018 Q76 e Q82 e 2016 Q76
    com dois métodos. Revisão: 2018 Q80–Q82, 2016 Q78, Q79, Q82 e 2017 Q80, Q83 ajustadas (Q83 refeita
    com a regra da mão direita desenhada); 23 aprovadas, falta a revisão da 2016 Q83.
44. v2.21.0: Unesp 2027 (1ª fase, aplicada em 22/11/2026), Q71 e Q76–Q82, com resoluções animadas no
    formato aula (8 questões; a pedido do Lucas, importação e animações juntas). Q71 interdisciplinar
    aprovada por ele; Q69 e Q73 fora. As 8 animações aprovadas.
45. v2.22.0: Unicamp 2027, 2026 e 2025 (21 questões) no formato aula; 2027 Q08 e Q14 e 2026 Q10 com
    dois métodos. Revisão: 2026 Q08 só na lousa e Q14 com m|a|; 19 aprovadas (120 no site público),
    2026 Q08 e Q14 depois aprovadas (item 46).
46. v2.23.0: Unicamp 2024, 2023 e 2022 (23 questões) no formato aula; 2024 Q34 e Q40 com dois
    métodos. Revisão: 2022 Q58, Q59, Q64 e 2024 Q34, Q40 ajustadas; as 23 aprovadas, com a 2026 Q08 e Q14:
    145 no site público.
47. v2.24.0: Unicamp 2021, 2020 e 2019 (38 questões) no formato aula; 2021 Exatas Q39 com dois métodos.
    Correção: a 2019 Q42 passa a reproduzir o
    gráfico da Q41, citado no enunciado como "gráfico da questão anterior" (figura 1; o texto não muda).
    Regra: quando o enunciado depende da figura de outra questão, ela é reproduzida com o mesmo arquivo.
    Fonte da lousa: Latin Modern Math embutida (raiz cobre a fração em todo navegador). As 38
    aprovadas: 183 no site público.
48. v2.25.0: Unicamp 2018, 2017 e 2016 (34 questões) no formato aula; Unesp 2016 Q83 aprovada. As 34
    aprovadas (218 no site público); a 2017 Q65 foi corrigida (imagem no cruzamento dos prolongamentos) e aprovada.
49. v2.26.0: Fuvest 2027, 2026, 2025 e 2024 (45 questões) no formato aula. As 44 aprovadas (262 no
    site público); 2026 Q73 sem resolução animada (decisão do Lucas). Nova regra: afirmativas analisadas
    alternativa por alternativa (blocos `alternativa`, `veredito`, `citacao`; `docs/ANIMACOES.md`, seção 6).
50. v2.27.0: Fuvest 2023, 2022, 2021 e 2020 (48 questões) no formato aula, com afirmativas analisadas
    uma a uma. Revisão do Lucas: as 48 aprovadas (2021 Q49 refeita com a lei de Taylor).
51. v2.28.0: Fuvest 2019, 2018, 2017 e 2016 (56 questões) no formato aula. Todas aprovadas pelo Lucas.
52. v2.29.0: ENEM 2025 (14 questões) no formato aula, as primeiras do ENEM. Todas aprovadas pelo Lucas. ENEM 2026 ainda não está no banco: falta o caderno do 2º dia (Ciências da
    Natureza) e o gabarito oficial.
53. v2.30.0: ENEM 2024 e 2023 (32 questões) no formato aula. Todas aprovadas pelo Lucas.
54. v2.31.0: ENEM 2022 e 2021 (30 questões) no formato aula. Todas aprovadas pelo Lucas (7 depois de refeitas a partir dos comentários: 2021 Q93, Q105 e Q121; 2022 Q96, Q99, Q124 e Q129). ENEM 2022 Q108 com as figuras recortadas de novo.
55. v2.32.0: ENEM 2020 e 2019 (30 questões) no formato aula. Todas aprovadas pelo Lucas (8 depois de refeitas a partir dos comentários: 2020 Q96, Q108, Q122 e Q134; 2019 Q97, Q109, Q117 e Q120).
56. v2.33.0: ENEM 2018 (15 questões) e ENEM 2017 (14 questões) no formato aula. Todas aprovadas pelo Lucas (2017 Q127 por último, com a análise qualitativa).
57. v2.34.0: ENEM 2016 (1º dia, caderno 2 amarelo, 14 questões) e ENEM 2026 (2º dia, caderno 7 azul,
    16 questões) importados, com resolução comentada e resolução animada no formato aula. Todas
    aprovadas pelo Lucas (7 depois de refeitas a partir dos comentários: 2016 Q61, Q64, Q69; 2026 Q104,
    Q111, Q112, Q122). Listas aprovadas pelo Lucas: 2016 só as 14 certas (ficaram de fora as
    em dúvida Q65, Q83 e Q86); 2026 as 13 certas e as 3 em dúvida (Q99, Q106, Q108). Em 2016, Ciências da
    Natureza caiu no 1º dia (numeração 46–90). Os PDFs de 2026 têm cropbox deslocada (34,8 pt): os
    recortes de figura precisam somar esse deslocamento. ENEM 2017 Q111: resolução comentada corrigida.
58. v2.36.0: Acafe 2023 a 2026 (56 questões, verão e inverno) no formato aula, todas aprovadas pelo
    Lucas. Geradores em `a_acafe23.py` a `a_acafe26.py` (ajudantes em `lib_acafe.py`).
59. v2.37.0: Acafe 2021 e 2022 (28 questões, verão e inverno) no formato aula, todas aprovadas pelo Lucas.
    Geradores em `a_acafe21.py` e `a_acafe22.py`. Toda a Acafe do banco tem resolução animada.
    18 aprovadas na primeira revisão; 10 refeitas a partir dos comentários (2022 verão Q33 em duas rodadas): 2021 inverno Q29 e
    Q31, 2021 verão Q32 e Q34, 2022 inverno Q30, 2022 verão Q29, Q30, Q32, Q33 e Q34. As 10 foram editadas direto
    em `data/animacoes/`, sem passar pelos geradores: rodar os geradores de novo desfaz as correções.
60. v2.38.0: Einstein 2023 a 2027 (30 questões, Provas I e II) no formato aula, aprovadas pelo Lucas. A fonte
    da verdade são os roteiros em `data/animacoes/`. Na primeira revisão, 15 receberam comentários, já corrigidos.
    Na segunda, 27 aprovadas e 3 corrigidas de novo (2023 Prova II, 2025 Q37 e 2027 Q38). Todas as 30 aprovadas.
61. v2.39.0: histórico de comentários no app de revisão, a pedido do Lucas (coleção `comentarios`, com autor e data;
    `docs/ANIMACOES.md`). Ele prevê vários professores comentando no futuro.
62. v3.0.0: nova árvore de conteúdos definida pelo Lucas (9 grandes áreas, até 5 níveis) no lugar dos 151 tópicos em 15
    áreas. As 646 questões foram reclassificadas do zero, uma a uma, sem usar a classificação anterior (regras e
    convenções em `docs/CRITERIOS.md`). No app de revisão ele acrescenta e exclui classificações e cria classificadores
    em qualquer ponto da árvore; o pipeline importa (`classificacao importar`). Ajustes dele no mesmo dia: Medidores,
    Geradores, Receptores e Kirchhoff direto em Eletrodinâmica; leis da Termodinâmica e máquinas térmicas direto em
    Termodinâmica; Força Elástica em Dinâmica; Tensão Superficial em Fluidos; grande área Fundamentos, com Análise
    Dimensional, Vetores, Análise de gráficos e Método Científico/História da Ciência; Equilíbrio de ponto material em Estática.
63. v3.1.0: pesquisa por conteúdos com E, OU e NÃO combinados, a pedido do Lucas. Há um único grupo OU por pesquisa:
    (A ou B) e C, sem D. Dois grupos OU na mesma pesquisa, (A ou B) e (C ou D), não são possíveis
    (o Lucas preferiu assim, para a tela ficar simples).
64. v3.2.0: início da reescrita das resoluções comentadas, fiéis às animadas aprovadas, com desenhos estáticos só quando
    necessários. Piloto com 6 questões do Einstein aprovado pelo Lucas; decisões dele: equações linha por linha, sem repetir
    no método 2 o que está no método 1, títulos das telas como subtítulos, quantidade de desenhos do piloto. As 30 do
    Einstein feitas (35 desenhos). Regras em `docs/CRITERIOS.md`, "Resolução".
65. v3.3.0: resoluções comentadas das 84 questões da Acafe (2021 a 2026) no mesmo processo, a pedido do Lucas, no mesmo pull
    request do Einstein. 47 desenhos, em 34 questões.
66. v3.4.0: resoluções comentadas das 116 questões da Unicamp (2016 a 2027) no mesmo processo, a pedido do Lucas. 32 desenhos,
    em 32 questões. Na animada da Unicamp 2027 Q14, a seta da corrente total estava invertida: corrigida com o aval
    do Lucas (v3.4.1), revista e aprovada por ele.
67. v3.5.0: resoluções comentadas do ENEM (165), da Fuvest (148) e da Unesp (102), a pedido do Lucas, no mesmo processo. 210
    desenhos, em 190 questões. Com isso, 645 das 646 estão no formato novo; a Fuvest 2026 Q73 não tem animada.
68. v3.5.1: desenhos de 16 animadas aprovadas corrigidos e 7 figuras da prova recortadas de novo, com o aval do Lucas.
69. v3.5.2: as 16 aprovadas pelo Lucas; leitura da Fuvest 2022 Q55 trocada (também aprovada) e mais 7 figuras recortadas, 3 delas do PDF
    enviado por ele (Fuvest 2020 e Unicamp 2026).
70. v3.6.0: exportação da lista em Word, PDF e LibreOffice, com gabarito e resolução opcionais e posição à escolha (ao final de
    cada questão ou do documento), a pedido do Lucas. Uma só posição vale para os dois. A opção "Google Docs" chegou a ser feita
    e foi retirada por ele antes do merge: era o mesmo .docx do Word.
71. Estrutura para escalar (25/12/2026, só documentação): alunos com acesso liberado, sem login (contas de alunos ficam para o
    futuro); professores e administradores com acesso por usuário; só Física por enquanto; quem revisa são os administradores;
    professores entram só por convite; tabela de permissões aprovada. Permissões, banco de dados, pesquisa e fases em `docs/ROADMAP-SAAS.md`.
72. v3.7.0: fase 1, primeira parte: estrutura do banco, permissões, pesquisa e carga (`banco/`, `pipeline/banco.py`), para o Supabase
    (plano gratuito), escolhido pelo Lucas. Testado num PostgreSQL local; o site ainda não usa o banco.
73. v3.8.0: figuras e desenhos no armazenamento do Supabase, por decisão do Lucas, que vai descontinuar o GitHub Pages no futuro.
    Enquanto o Pages existir, o site mantém uma cópia de reserva das imagens.
74. v3.8.1: projeto do Supabase criado pelo Lucas e primeira carga feita em 25/12/2026 (646 questões, 645 animadas, 961 imagens,
    todas conferidas a partir do site). O site passa a ler as imagens de lá.
75. v3.8.2: por decisão do Lucas, o site não mantém cópias de reserva no GitHub Pages: nas férias, sem alunos usando, é a hora de
    migrar de vez. Vale também para a pesquisa, quando passar para o banco. Os originais em `data/` continuam no repositório.
76. v3.9.0: o site dos alunos pesquisa e lê tudo no Supabase; nada de questões, resoluções ou imagens é publicado no GitHub Pages.
    Permissões de aluno conferidas no Supabase de verdade em 25/12/2026. Fase 1 concluída.
77. v3.10.0: fase 2, contas de professores e administradores (`app/conta.js`, `006_contas.sql`). Por enquanto, o único administrador é o
    Lucas. Testada com o servidor de contas do Supabase rodando localmente.

## Pendências

- **Estrutura para escalar** (itens 71 a 77): o Lucas prepara as contas (`docs/MODELO-DE-DADOS.md`, "Contas de professores e
  administradores"). Faltam na fase 2: cópia de segurança semanal num lugar privado (o repositório é público) e política de
  privacidade. A decidir: a hospedagem do site quando o GitHub Pages for descontinuado.
- **Resoluções comentadas**: todas feitas (itens 64 a 67), menos a Fuvest 2026 Q73, sem animada. À espera da revisão do Lucas
  (menos as 6 do piloto).
- **Árvore de conteúdos (v3.0.0)**: o Lucas vai conferir a classificação no app. Conteúdos sem lugar próprio na árvore,
  a decidir por ele: energia do fóton e cores.
- **Resolução animada**: formato aula (item 37); Unesp 2026 aprovada (7 no site público); Unesp 2025
  aprovada (item 38); 17 no site público. Unesp 2024 e 2023 aprovadas (item 39): 34 no site público. Unesp 2022 e 2021 aprovadas (item 40):
  49 no site público. Unesp 2020 e 2019 aprovadas (item 41): 70 no site público. Unesp 2018 a 2016 aprovadas (itens 43 e 48), e Unesp 2027 aprovada (item 44): 101 no site público; a Unesp (2016 a 2027) está toda no formato aula. Unicamp 2027 a 2022 refeitas e aprovadas (itens 45 e 46): 145 no site público; Unicamp 2021 a 2019 refeitas e aprovadas (item 47) e Unesp 2016 Q83 aprovada: 184 no site público; Unicamp 2018 a 2016 refeitas e aprovadas (item 48): 218 no site público; Fuvest 2027 a 2024 refeitas e aprovadas (item 49): 262 no site público; Fuvest 2023 a 2020 refeitas e em revisão (item 50); seguem as demais provas da Unicamp e a Fuvest, conforme o Lucas pedir. Seguir prova a prova conforme o Lucas pedir. Em revisão pelo Lucas no app do Claude (item 36). Só as aprovadas vão
  para o site público. As comentadas esperam ajustes: ler os comentários da coleção `comentarios`,
  corrigir os roteiros e republicar no app. Não produzir animações novas sem novo pedido.

- **Fórmulas**: todas as provas do banco foram conferidas (v2.1.0 a v2.7.0). Única ressalva:
  a Unicamp 2027 foi conferida no caderno das provas S e W, e o registrado no manifesto é o
  das provas R e Z (não disponível): as 7 questões batem com o S/W e nenhuma tem fração
  empilhada. Para provas novas, seguir `docs/CRITERIOS.md` (seção "Fórmulas (LaTeX)"): achar
  os traços de fração com PyMuPDF `get_drawings` quando o PDF tem camada de texto, e conferir
  na imagem de cada questão.

- **Gabaritos Einstein 2023–2027**: todos `resolucao-propria`, inclusive as respostas das
  discursivas. Prova I: 2023 36A 37C 38E 39B 40C; 2024 36D 37E 38C 39A 40B; 2025 36A 37B
  38B 39E 40D; 2026 36C 37A 38D 39D 40B; 2027 36A 37C 38B 39E 40D. Prova II Q03: 2023
  1,25 m/s² e –1,5 × 10⁵ J; 26 s e 120 m · 2024 1,5 s; 10 kg e 60 N · 2025 4,08 s; 12,8 m
  · 2026 45 J; 20 m · 2027 10 m/s; 20 m/s. Conferir com atenção 2025 Q38 (leitura de β e δ
  na figura) e 2027 Q38 (A × B: depende de admitir que o índice da casca é maior que o do ar).

- **Acafe Inverno 2025 Q32**: a "Imagem ilustrativa da experiência de Joule" não está no PDF; a legenda foi mantida, sem figura. Q35: a distinção entre IV e V (condução × convecção) é discutível; anotada na resolução.

- **Gabaritos do ENEM 2016 e 2026**: 2016 está como `resolucao-propria` (conferido com a reprodução do
  gabarito oficial no SlideShare) e 2026 como `oficial` lido no Clique Vestibular. Trocar/confirmar com os
  PDFs do INEP (`2016_GB_impresso_D1_CD2.pdf`, `2026_GB_impresso_D2_CD7.pdf`) quando houver.
- **Gabaritos oficiais do ENEM 2017–2025**: trocar `gabaritoFonte` para `oficial` com os
  PDFs do INEP (`20xx_GB_impresso_D2_CD5.pdf`) quando puderem ser baixados ou o Lucas
  enviar (registrar com `--tipo gabarito`). Prioridade: 2020 e 2017, que não foram
  conferidos com nenhum gabarito do caderno amarelo. 2025 hoje é `oficial` lido em
  transcrição jornalística.
- **ENEM 2025 Q115 e 2024 Q102 anuladas**: como na Fuvest 2022 Q54, decidir se ficam no app.

- **Ativar o GitHub Pages** (v1.4.0): Settings › Pages › Source: GitHub Actions. O plano
  gratuito exige repositório público; com repositório privado, só com GitHub Pro. O site
  fica aberto na internet (ver a nota de direitos autorais em `docs/ROADMAP-SAAS.md`).

- **Gabaritos oficiais Fuvest**: só 2025 foi conferido no PDF oficial (fuvest.br, lido na
  web; o arquivo não pôde ser baixado para `fontes/`). 2020–2024 e 2026 estão como
  `resolucao-propria` (2024 e 2026 conferem com o gabarito divulgado). Quando o Lucas
  enviar os PDFs de gabarito, registrar com `--tipo gabarito` e trocar para `oficial`.
  Conferir com atenção 2020 Q78 (trajetória 4) e 2023 Q70. Fuvest 2016–2019 também está
  toda como `resolucao-propria` (conferir 2016 Q35 e 2017 Q58, que dependem de leitura de
  figura).
- **Gabarito oficial Fuvest 2027**: conferir as 12 respostas (28C, 35A, 36B, 37A, 41C, 42C,
  54C, 56B, 62C, 73D, 74B, 75C) quando a Fuvest divulgar e trocar para `oficial`.
- **Gabaritos Unesp 2017–2020**: `resolucao-propria` (gabaritos oficiais não encontrados em
  texto). Conferir com atenção 2017 Q83 (sentido de giro do motor; resolvida pela figura e
  pela coerência entre as alternativas) e 2019 Q64 (afirmação II, pressão osmótica = dgΔh).
- **Gabarito oficial Unesp 2027**: as 8 questões estão `resolucao-propria` (71E, 76D, 77C, 78A, 79D,
  80B, 81B, 82B); trocar para `oficial` quando a Vunesp divulgar. Conferir com atenção a Q78 (leitura
  das curvas de nível: A em 3 420 m, B em 3 660 m).
- **Gabaritos Unesp**: 2023 está como `resolucao-propria` sem conferência externa (o
  gabarito oficial só foi achado em imagem). 2022 confere com o Estratégia e 2026 com o
  gabarito divulgado pela Quero Bolsa; trocar para `oficial` quando houver o PDF da Vunesp.
  Conferir com atenção 2024 Q82 (sentido do campo do solenoide, lido na figura) e 2025 Q81
  (leitura das cotas 1,8 m e 0,6 m), que dependem de figura.
- **Fuvest 2022 Q54 anulada**: mantida no banco com o gabarito pretendido (B) e aviso.
  Decidir se fica no app ou sai.
- **Critério "Química com Física forte"**: na Fuvest o Lucas mandou incluir. Decidir se
  vale também para as Unicamp que ficaram de fora (2020 Q45–Q48, 2021 Biológicas e Saúde Q33, 2027 Q25).

- **Gabarito oficial 2027**: as 7 questões estão com `resolucao-propria`. Gabaritos da
  resolução: 8A, 9B, 10D, 11C, 12B, 13B, 14D.
- **Manifesto incompleto**: até a v1.0.0 o `data/fontes/manifesto.json` não era versionado
  (o `.gitignore` o ignorava). No repositório ele agora só tem a Unicamp 2027; as entradas
  2016–2026 estão no manifesto local do Lucas e precisam ser mescladas.

- **Gabaritos oficiais 2016–2025**: os atuais vêm das resoluções (`gabaritoFonte:
  resolucao-propria`). Quando o Lucas enviar os PDFs de gabarito da Comvest, conferir e
  trocar para `oficial`. Os de 2026 conferem com a Prova Comentada.
- **Revisar resolução da 2017 Q59** (supõe que a perna equilibra mg·sen 30°).
- **2017 Q38**: o gabarito considera energia ∝ v² (fator 1/4); está registrada a
  observação sobre v³ (fator 1/8). Decidir se vale manter a observação.
- **Em aberto, "por enquanto, não"**: questões de Química com Física forte (Unicamp 2020
  Q45–Q48, 2021 Biológicas e Saúde Q33). Não incluir sem novo pedido.
- **Release v1.0.0 no GitHub**: o envio de tags falhou pela sessão; criar pela aba
  Releases do site, se desejado. O `CHANGELOG.md` registra a versão.
- **Próximas provas**: o `painel` mostra 21 tópicos sem questão (v1.7.0) (mais pobre:
  Eletromagnetismo). Candidatas naturais: Fuvest anteriores a 2020 (mesmo formato),
  Unicamp anteriores a 2016, depois Unesp e ENEM (exigem ajustar o segmentador).

## Limites conhecidos do formato atual

- As figuras no app vêm do armazenamento do artefato; `data/figuras-publicadas.json` mapeia
  cada PNG ao id no artefato.
- O artefato aceita até 25 mil documentos e lotes de 50 escritas.
- A lista selecionada no app fica salva só no navegador.
