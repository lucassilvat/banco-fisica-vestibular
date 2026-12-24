# Critérios editoriais

## Fidelidade ao enunciado (regra principal)

- O enunciado é reproduzido **exatamente como foi cobrado no dia da prova**: sem frase de
  abertura, sem contexto acrescentado, sem reescrever, sem trocar verbo de comando
  ("calcule" não vira "determine"), sem mencionar figura que o original não menciona.
- Fonte: **caderno de questões aplicado**, da banca. Prova comentada, resolução de
  cursinho ou site de terceiros não servem como fonte do texto.
  Exceção autorizada pelo Lucas: Acafe, cuja prova com gabarito e justificativas é divulgada
  pela própria banca (o caderno aplicado é de difícil acesso).
- Se o texto literal não puder ser obtido (PDF escaneado ilegível, trecho faltando),
  a questão **não entra**; registre o motivo no commit ou na conversa.
- Erros do original ficam como estão (ex.: Unicamp 2017 Q60, alternativas sem "×").

## Convenções de transcrição

| Situação | Como fica |
|---|---|
| Itálico, negrito, sublinhado | `<i>`, `<b>`, `<u>` (nenhuma outra marcação HTML) |
| Índices e expoentes | `<sub>`, `<sup>`: `<i>v</i><sub>0</sub>`, `m/s<sup>2</sup>` |
| Vetor | letra + seta combinante: `<i>F</i>⃗` |
| Fração empilhada, raiz, fórmula montada | LaTeX entre `\(` e `\)`, só quando o caderno imprime assim: `\(g = \dfrac{GM}{R^2}\)` (ver "Fórmulas" abaixo) |
| Barra em linha (`1/3`, `m/s`) | como no caderno, com barra |
| Figura | `[[figura N]]` numa linha própria, no ponto em que aparece |
| Figura de outra questão citada no enunciado ("gráfico da questão anterior") | reproduzida com o mesmo arquivo, como `[[figura N]]` logo depois da frase que a cita; o texto não muda (Unicamp 2019 Q42) |
| Legenda/fonte da figura | texto, logo abaixo da figura |
| Texto comum a várias questões | repetido no início de cada uma, com o título original |
| Instrução geral ("use g = 10 m/s²") | repetida nas questões em que vale, conforme a prova |
| Alternativas | no fim, uma por linha, com o rótulo do caderno: `a) ...` (Unicamp), `(A) ...` (Fuvest, Unesp, ENEM; no ENEM a letra é um círculo, transcrito como `(A)`) |
| Alternativas (Acafe) | `A. ...`, como no caderno |
| Formulário/constantes (Acafe) | não se repete o quadro; só o dado necessário, como bloco antes das alternativas, com o título literal da prova (`CONSTANTES FÍSICAS`, `Dados para realização das questões` ou `DADOS PARA REALIZAÇÃO DAS QUESTÕES`) |
| Edição (Acafe) | Verão/Inverno é descritivo: campo `edicao` e `fase` (`Medicina · Inverno`); a prova fica marcada só com o ano |
| Edição (Einstein) | Prova I (objetiva) e Prova II (discursiva) são do mesmo vestibular e ano: campo `edicao` e `fase` (`Prova I`, `Prova II`); o ano fica limpo (a Unicamp 2021 também usa `edicao`: `Exatas e Humanas`, `Biológicas e Saúde`) |
| Itens de questão discursiva | `a) ...`, `b) ...` no fim do enunciado, um por linha, sem o negrito do rótulo; o quadro "RESOLUÇÃO E RESPOSTA" e a marca d'água "RASCUNHO" ficam fora |
| Título de texto de apoio (Einstein) | linha própria, antes do texto (ex.: `O “pêndulo humano” é atração radical na Serra Catarinense`) |
| Listas com marcador (•) | um item por linha, começando por `• ` |
| Itens I, II... e ( ) (Acafe) | um por linha; o destaque em vermelho da alternativa correta não é reproduzido; legendas "FIGURA N" vão no recorte |
| "Note e adote" (Fuvest) | bloco de texto antes das alternativas, começando por `Note e adote:` |
| Tabela | figura recortada do caderno |

## Fórmulas (LaTeX)

Desde a v2.1.0, frações, raízes e equações podem ser escritas em LaTeX entre `\(` e `\)`.
O app desenha a fórmula (MathML) e a lista .docx a converte em equação editável do Word.
Não se usa `$...$`, porque o banco tem "R$".

- **Enunciado:** empilha-se só o que o caderno imprime empilhado (fração com traço,
  radical, expoente sobre fração). Barra em linha impressa no caderno (`1/3 do volume`,
  `(T²/R³)`, todas as unidades como `m/s²`) fica com barra. Cada fórmula é conferida contra
  a imagem da questão. Fórmula desenhada pela banca e transcrita assim deixa de ser
  divergência a registrar.
- **Resolução e respostas:** texto nosso, então frações e equações vão em LaTeX sempre que
  ajudam a leitura. Conversões de unidade em cadeia podem ficar em texto.
- **Escrita:** vírgula decimal e milhar com espaço como no resto do banco (`3,6`, `54 000`);
  índice que é palavra fica reto (`R_{\text{eq}}`, `F_{\text{res}}`); índice que é letra
  segue a prova (`U_b`); unidade fica fora da fórmula (`\(... = 0,5\) A`); módulo com
  `\left|a\right|`; `\dfrac` para frações; `\sen` para seno. Variável que o caderno
  imprime reta (padrão da Unesp) vai com `\mathrm{...}`, para não virar itálico; reta e em
  negrito (ENEM), com `\mathbf{...}`. Unidade que o caderno imprime empilhada (`km` sobre
  `h`) também vai empilhada: `\(108\,\dfrac{\text{km}}{\text{h}}\)`.
- **Comandos aceitos:** `\frac \dfrac \tfrac \sqrt \sqrt[n] \vec \boldsymbol \text \mathrm \left \right`,
  letras gregas (`\Delta`, `\rho`...), `\cdot \times \approx \neq \leq \geq \Rightarrow \to
  \propto \pm \mp \infty \circ`, `\sen \cos \tg \log \ln`, espaços `\, \; \quad`; índices `_` e `^`.
  Fora disso o `verificar` acusa erro (a lista fica em `LATEX_CMDS`, em `pipeline/verificar.py`,
  e precisa bater com `parseTex` em `app/index.html`).

## O que entra no banco

Entra toda questão cuja **resolução depende de um conceito de Física do Ensino Médio**,
inclusive as interdisciplinares em que a outra disciplina também é necessária
(ex.: 2019 Q15 Física e Literatura, Q36 Física e Geografia, Q81 Física e História;
2017 Q32, Q35, Q38; 2018 Q38 em inglês; 2020 Q79 com contexto de Biologia).

Não entra questão em que a Física só aparece como cenário e não é usada na resolução
(ex.: 2018 Q32 e Q35, de Inglês).

**Química com conteúdo físico forte**: na importação da Fuvest 2020–2026 o Lucas mandou
incluir (ex.: Fuvest 2020 Q2, Q8, Q11; 2023 Q71). As da Unicamp que ficaram de fora
(2020 Q45 a Q48, 2021 Biológicas e Saúde Q33, 2027 Q25) continuam em aberto até nova decisão.

## Conteúdos (classificação)

A árvore de `data/taxonomia.json` foi definida pelo Lucas (v3.0.0). O campo `topicos` da questão guarda ids dela.
Regras dele:

1. O conceito precisa ser **necessário para resolver** a questão; o que é periférico não classifica.
2. Uma questão pode ter mais de um classificador.
3. Classificação em cascata: usar o nível mais baixo que se aplica; se não der, o mais próximo acima (Stevin sem vasos
   comunicantes fica em "Teorema de Stevin"). Só o nível mais baixo é gravado; os de cima saem da árvore.
4. Analisar questão a questão, sem herdar classificação anterior.
5. O Lucas pode acrescentar e excluir classificações e criar classificadores no app de revisão; o que ele muda vale mais
   que o repositório. O Claude não cria nem renomeia classificadores sem pedido: sugere.

Convenções usadas na classificação de dezembro de 2026:

- Corpo em repouso ou na iminência de se mover, com resultante nula → Equilíbrio de ponto material; em movimento com velocidade
  constante → Princípio da Inércia; corpo extenso → Torque e Equilíbrio de corpos extensos. Corpo que só flutua (E = P) → Empuxo.
- Potência e energia de aparelho elétrico → Potência Elétrica; as demais → Energia › Potência.
- Velocidade média pedida ou dada como média → Velocidade escalar média; velocidade constante → Movimento Uniforme;
  composição de velocidades → Cinemática Vetorial.
- c = λf → Equação fundamental da ondulatória e, se for luz ou rádio, também Ondas Eletromagnéticas.
- Decibel, altura, intensidade e timbre → Qualidades fisiológicas do som.
- Órbita circular com a gravidade como resultante centrípeta → Dinâmica do Movimento Circular e Força (ou Campo) gravitacional.
- Força Elástica: quando a lei de Hooke é usada. Se só entra a energia armazenada, → Energia potencial elástica.
- Vetores (Fundamentos): quando é preciso somar ou decompor vetores (forças, velocidades, campos, quantidades de movimento)
  ou achar o ângulo entre eles. Não entra só por equilibrar forças numa reta (T = P) nem só pela regra da mão direita.
- Análise de gráficos (Fundamentos): quando é preciso ler, interpretar ou escolher um gráfico, de qualquer conteúdo. Soma-se aos
  itens específicos (Gráficos da Cinemática e da Dinâmica, Diagramas de energia, Diagramas de fases). Entra também quando o
  texto repete o que o gráfico mostra (ciclo no diagrama P × V). Não entra para tabela, mapa ou desenho de trajetória.
- Método Científico/História da Ciência (Fundamentos): quando se cobra a relação entre hipótese, teoria, modelo e experimento, ou história da
  ciência (Huygens e a natureza da luz, Kepler e suas leis). Não entra só por haver um experimento ou um cientista no enunciado.
- Análise Dimensional (Fundamentos): quando se pede a unidade ou a dimensão de uma grandeza. Converter unidades não conta.
- Sem lugar na árvore, no nível mais próximo: energia do fóton (E = hf) → Moderna; cor de objetos → Ótica › Reflexão.
  O que não cabe em nenhuma área → Outros.

## Resolução

- Passo a passo numerado, com unidades e conversões explícitas.
- Usar os valores aproximados que a própria prova manda usar (π = 3, g = 10 m/s²).
- Quando a alternativa correta depender de uma leitura discutível (ex.: 2017 Q38, energia
  ∝ v² ou v³), registrar a observação no fim da resolução.
- `gabaritoFonte`: `oficial`, `prova-comentada-oficial` ou `resolucao-propria`.
- **Questão discursiva** (`tipo: "discursiva"`): sem `gabarito` (fica vazio); a resposta
  final de cada item vai em `respostas` (`[{"item": "a", "texto": "..."}]`, com as unidades),
  e a resolução separa os itens com linhas `a)`, `b)` antes dos passos numerados.

### Resolução comentada tirada da animada (v3.2.0)

Decisão do Lucas (dez/2026): a comentada é fiel ao que está escrito na resolução animada aprovada, com desenhos
estáticos só quando necessários. Feita prova a prova, quando ele pede, começando pelo Einstein.

- O texto e as equações saem do roteiro (`data/animacoes/`) por `python -m pipeline comentadas gerar [filtro]`; nunca
  se edita `resolucao` à mão nessas questões. Mudou o roteiro (e o Lucas aprovou), gera-se de novo: `verificar` acusa
  a comentada que não bate com ele.
- Uma equação por linha, como na lousa; cancelamentos riscados; os títulos das telas viram subtítulos.
- Com dois métodos, o que já foi feito no primeiro não se repete: uma frase diz "Como no método 1, ...".
  A abertura ("Há dois caminhos: ...") fica, sem título e sem a frase que manda escolher uma aba.
- Discursiva: o texto do item não se repete (a resolução vem logo abaixo do enunciado). Análise de alternativas: cada
  alternativa (ou afirmação I, II, III…) com o seu texto, uma vez só, o desenho, se houver, e Verdadeira/Falsa.
  Alternativa que é só uma figura vira "figura desta alternativa".
- **Desenho** só quando mostra algo que a figura da prova não mostra (forças, raios, leitura de gráfico, áreas, circuito
  reduzido) ou quando o texto depende dele. Quadros parecidos viram um só, juntando os elementos das telas.
- Referência a tela ou a movimento ("relação da tela 1", "acompanhe o ponto") é adaptada ao papel, em `textos`.
- O que não está no roteiro fica em `data/comentadas/<id>.json` (`desenhos`, `trocas`, `textos`; formato no início de
  `pipeline/comentadas.py`). Uma questão com esse arquivo segue este formato, mesmo sem desenho.

Marcação de `resolucao`, uma por linha: `# ` método ou item, `## ` subtítulo, `> ` citação, `\[...\]` equação em linha
própria, `[[desenho N]]`; `\cancel{...}` risca o termo. O app e a lista .docx leem as mesmas linhas.

## Caracteres especiais

Grave os caracteres como são (`<`, `>`, `&`), nunca como entidade HTML (`&lt;`, `&gt;`, `&amp;`):
o app escapa o texto antes de exibir, e a entidade apareceria escrita. Só as marcações `i`, `b`,
`u`, `sub` e `sup` são interpretadas. `pipeline verificar` acusa entidade HTML como erro.
