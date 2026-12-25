# Modelo de dados

A fonte da verdade são os arquivos em `data/`. O banco do app é uma cópia gerada pela
etapa `publicar`. Assim, trocar o app (por exemplo, ao virar SaaS) não mexe nos dados.

## Questão: `data/questoes/<banca>/<ano><versao>[-<edicao>]/<id>.json`

Esquema formal: `schemas/questao.schema.json`.

| Campo | Tipo | Exemplo / observação |
|---|---|---|
| `id` | texto | `fuvest-2024-q12` = banca-ano-qNN; com edição: `acafe-2025-verao-q29`, `unicamp-2021-biologicas-e-saude-q49` |
| `banca`, `ano` | texto, número | `Unicamp`, `2021` |
| `versao` | texto | **obsoleto**: não usar (marcava a prova no ano, como "2021 A"); nenhuma questão o usa desde a v2.0.0 |
| `edicao` | texto | opcional: `Verão`, `Inverno` (Acafe, dois vestibulares por ano); `Prova I`, `Prova II` (Einstein, dois cadernos do mesmo vestibular); `Exatas e Humanas`, `Biológicas e Saúde` (Unicamp 2021, provas por área). Entra no id (`einstein-2025-prova-ii-q03`), na pasta e na chave da prova; o app mostra só o ano, e a edição aparece na `fase` |
| `tipo` | texto | opcional: `objetiva` (padrão, quando ausente) ou `discursiva` |
| `numero` | texto | número da questão no caderno |
| `fase` | texto | `1ª fase · Prova Q` |
| `fonte.descricao` | texto | caderno de onde o texto foi transcrito (casa com `data/fontes/manifesto.json`) |
| `enunciado` | texto | literal, com `<i> <b> <u> <sub> <sup>`, `[[figura N]]` e fórmulas LaTeX entre `\(` e `\)` (docs/CRITERIOS.md) |
| `figuras` | lista | arquivos em `data/figuras/`, na ordem de `[[figura 1]]`, `[[figura 2]]`... |
| `gabarito` | `A`–`E` | vazio nas discursivas |
| `respostas` | lista | só nas discursivas: `[{"item": "a", "texto": "..."}]`, resposta final de cada item, na ordem do enunciado (`item` vazio se a questão não tem itens); mesma marcação do enunciado |
| `gabaritoFonte` | texto | `oficial`, `prova-comentada-oficial`, `resolucao-propria` |
| `resolucao` | texto | passo a passo, mesma marcação do enunciado; as tiradas da animada têm marcação própria (docs/CRITERIOS.md, "Resolução") |
| `desenhos` | lista | opcional: desenhos da resolução comentada, na ordem de `[[desenho N]]`: `[{"arquivo", "legenda", "largura", "altura"}]`; PNG em `data/desenhos/`, servidos pelo app e pelo site em `desenhos/` |
| `topicos` | lista | ids da árvore `data/taxonomia.json`, só o nível mais baixo de cada ramo (`mecanica.dinamica.atrito`) |
| `status` | texto | `rascunho` → `revisado` → `publicado` |
| `revisao` | objeto | opcional: `divergenciasAceitas` (lista), `notas` (texto) |
| `criadoEm`, `atualizadoEm` | ISO 8601 | |
| `_notas` | objeto | só em rascunho, apagado na revisão |

## Outros arquivos

- `data/animacoes/<id>.json`: roteiro da resolução animada da questão `<id>` (opcional;
  esquema em `schemas/animacao.schema.json`, explicação em `docs/ANIMACOES.md`). No app,
  vai para a coleção `animacoes` (documento = id da questão) com `titulo`, `conceitos`,
  `cena` e `passos`.

- `data/comentadas/<id>.json`: escolhas da resolução comentada tirada do roteiro (desenhos e trocas de texto).

- `data/taxonomia.json`: árvore de conteúdos, `{"versao": 2, "arvore": [{"id", "nome", "filhos": [...]}]}`. O `id` é o
  do nó de cima, um ponto e o slug do nome (`mecanica.energia.trabalho`); não muda se o nome for corrigido.
- `classificacao.json` (gerado pelo `site --revisao`, fora do git): `{"arvore": [...], "questoes": {id: [ids]}}`, lido pelo app de
  revisão.
- `data/fontes/manifesto.json`: cada PDF oficial usado, com banca, ano, versão, tipo,
  descrição, URL, nº de páginas e sha256. Os PDFs ficam em `fontes/`, fora do git.
- `data/figuras-publicadas.json`: arquivo de figura → `assetId` no app + sha256 (para
  saber o que precisa ser reenviado).

## Documento no app atual (coleção `questoes`)

Gerado por `publicar`: mesmos campos, exceto `fonte.descricao` → `origem`, `figuras`
como lista de `assetId`, sem `status`, `gabaritoFonte`, `revisao`. As discursivas levam
também `tipo` e `respostas`; o app mostra o selo "Discursiva", as respostas por item na
resolução e no gabarito da lista .docx, e um filtro "Tipo de questão".

O app usa a classificação nesta ordem: coleção `classificacao`, arquivo `classificacao.json`, campo `topicos` do documento.

## Classificação no app de revisão (coleções `classificacao` e `classificadores`)

| Coleção | Documento | Campos |
|---|---|---|
| `classificacao` | id da questão | `topicos` (lista completa, substitui a do arquivo), `autor`, `atualizadoEm` |
| `classificadores` | id do nó novo | `nome`, `pai` (id do nó de cima; vazio = grande área), `autor`, `criadoEm` |

Só existem para o que o Lucas mudou. No app só dá para excluir um classificador criado ali, sem filhos e sem questões.

## Banco de dados (Supabase)

PostgreSQL com a mesma informação de `data/`, que continua sendo a fonte da verdade. A estrutura está em `banco/migracoes/`
(uma mudança nova é um arquivo novo; os já aplicados não se alteram) e a carga em `pipeline/banco.py`. O site dos alunos lê tudo daqui; o app de revisão no Claude
continua com o banco próprio dele.

| Tabela | O que guarda |
|---|---|
| `conteudo` | a árvore de conteúdos |
| `questao` | enunciado, gabarito, figuras (nomes dos arquivos), `topicos` e `conteudos` (os tópicos e todos os níveis acima, calculado pelo banco) |
| `questao_interna` | origem do gabarito e notas de revisão; só administradores |
| `resolucao` | comentada e animada, cada uma com a situação da revisão |
| `usuario`, `convite` | professores e administradores; conta nova só com convite válido para aquele e-mail |
| `lista`, `lista_questao` | listas de cada professor, com link opcional |
| `comentario` | comentários por questão; ninguém edita nem apaga |
| `revisao` | quem mudou a situação de uma resolução, e quando |

- **Permissões** (`002_permissoes.sql`): a tabela de `docs/ROADMAP-SAAS.md`, aplicada pelo próprio banco. Toda tabela nova precisa
  das suas regras; o teste acusa a que não tiver.
- **Pesquisa** (`005_explorar.sql`): `explorar` responde, numa consulta, o total, um trecho dos ids em volta da questão aberta e os
  números da árvore, com E, OU e NÃO; também aceita palavras do enunciado, que a tela ainda não oferece. `filtros` traz as bancas,
  os anos e os tipos. O site busca só as questões que mostra, e as resoluções só quando são abertas.
- **`banco/projeto.json`**: endereço do projeto e chave pública (`sb_publishable_`), que vão dentro da página. A chave só lê o que está
  publicado. A `sb_secret_` nunca entra aqui.
- **Imagens** (`004_imagens.sql`, `banco imagens`): figuras e desenhos ficam no armazenamento do Supabase (`imagens/figuras/`,
  `imagens/desenhos/`), no projeto de `banco/projeto.json`, e o site só os lê de lá, sem cópia de reserva. Os originais continuam em
  `data/`, de onde o pipeline os envia; a publicação do site atualiza antes o banco e as imagens. Uma figura corrigida pode levar até
  um dia para aparecer a quem já a tinha visto.
- **Resolução comentada**: por ora aparece com a questão, como no site de hoje, mesmo sem a revisão do Lucas registrada.
- **Até a revisão passar para a plataforma (fase 3)**, questões e resoluções se alteram em `data/`: a carga seguinte desfaz o que
  for mudado direto no banco.
- **Testes**: `banco/testes/testar.py`, num PostgreSQL local e vazio.

### Preparar o Supabase (uma vez)

1. Criar a conta e um projeto no plano Free, na região South America (São Paulo). Guardar a senha do banco.
2. No projeto, botão **Connect** › **Session pooler**: copiar o endereço e trocar `[YOUR-PASSWORD]` pela senha.
3. No GitHub, **Settings › Secrets and variables › Actions › New repository secret**: nome `BANCO_URL`, valor o endereço. O segredo
   não aparece para ninguém, nem nos registros; a senha nunca vai para o código nem para a conversa.
4. No Supabase, **Settings › API Keys › Secret keys**: copiar a chave que começa com `sb_secret_` e criar com ela, do mesmo jeito, o
   segredo `SUPABASE_CHAVE`. Ela dá acesso total ao projeto: os mesmos cuidados da senha.
5. [Carregar banco (Supabase)](https://github.com/lucassilvat/banco-fisica-vestibular/actions/workflows/banco.yml) › **Run workflow**
   (ramo `main`). Depois da primeira vez, a publicação do site já faz isso a cada merge.
6. Gravar em `banco/projeto.json` o endereço do projeto que a action mostra no fim (`https://....supabase.co`, que é público), por
   pull request. A partir daí o site usa as imagens do Supabase.

### Contas de professores e administradores

Tela em `app/conta.js` (só no site); regras em `002_permissoes.sql` e `006_contas.sql`.

**Preparar (uma vez, pelo Lucas):**

1. No Supabase, **Authentication › Sign In / Providers**: desligar **Confirm email** (o plano gratuito não envia e-mail a quem não é da
   equipe do projeto) e, no provedor de e-mail, pôr 8 como tamanho mínimo da senha. Deixar ligado **Allow new users to sign up**: sem
   convite válido, o próprio banco recusa a conta.
2. No **SQL Editor**, criar o convite do primeiro administrador: `select private.novo_convite('e-mail', 'administrador');`
3. Abrir o site com `#convite=` e o código no fim do endereço, em até 7 dias, e criar a conta.

**Como funciona:**

- Convite (7 dias) e nova senha (1 dia) são links de uso único que o administrador copia e envia. O banco guarda só o resumo do código.
- Cada lista salva pode ter um link para os alunos, que mostra sempre a versão salva; desfazer o link o invalida.
- Desativar uma conta tira o acesso na hora, mesmo com a sessão aberta. As listas dela continuam abrindo pelos links já enviados.
- `trocar_senha` grava em `auth.users`, que é do Supabase: conferir se ainda funciona quando o Supabase mudar o serviço de contas.
