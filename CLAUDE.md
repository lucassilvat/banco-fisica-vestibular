# Instruções para o Claude neste projeto

Projeto do Lucas (professor de Física do ensino médio): banco de questões de Física de
vestibulares brasileiros, com app web de consulta e exportação de listas.
Responda e escreva documentação em português do Brasil.

## Regras que não se negociam

1. **Enunciado literal.** Reproduzir exatamente o caderno aplicado da banca: sem frase de
   abertura, sem reescrever, sem trocar verbo de comando, sem mencionar figura que o
   original não menciona. Se o texto literal não for obtido, avisar antes de entregar em
   vez de preencher lacunas. Detalhes em `docs/CRITERIOS.md`.
2. **Nunca publicar sem `python -m pipeline verificar` sem erros.** Avisos de fidelidade
   são olhados um a um; os legítimos vão para `revisao.divergenciasAceitas`.
3. **Fonte oficial.** Só PDFs registrados em `data/fontes/manifesto.json`. Prova
   comentada não é fonte de enunciado (só de gabarito, marcado como tal); exceção: Acafe
   (ver `docs/CRITERIOS.md`).
4. **Resolução comentada passo a passo** em toda questão revisada.
5. Na dúvida se uma questão é de Física, mostrar a lista ao Lucas antes de transcrever.
6. **Merge só pelo Lucas.** Mudanças sobem ao GitHub num ramo novo, com pull request para
   o `main`. Nunca enviar direto ao `main` nem fazer o merge do pull request, mesmo que
   haja permissão para isso: o merge é sempre feito pelo Lucas.
7. **Nada de alteração não pedida.** Ao identificar um erro ou uma possível mudança que o Lucas
   não pediu (em questões, resoluções, figuras, código ou documentação), apontar na conversa e
   esperar a autorização dele antes de alterar qualquer coisa.

## Fluxo

Antes de começar, leia `docs/HISTORICO-E-PENDENCIAS.md` (estado atual, links do app e do
repositório, pendências). Siga `docs/WORKFLOW.md` (etapas 1–9). Comandos: `python -m pipeline -h`.
Resoluções animadas: só as marcadas como Aprovada pelo Lucas (coleção `revisoes` do app) vão
para o site público; antes de cada pull request, importar as revisões (ver `docs/ANIMACOES.md`)
e as classificações que o Lucas mudou no app (`docs/WORKFLOW.md`, etapa 9).
Antes de produzir ou corrigir resoluções animadas, ler a seção "Diretrizes das revisões do Lucas"
de `docs/ANIMACOES.md` e conferir cada item antes de publicar.
Resolução animada já **Aprovada** não se altera direto: sugerir a mudança ao Lucas e esperar o
aval; qualquer alteração aprovada volta a passar pela revisão dele (inclui mudanças no player que
mudem o que ela mostra).
Para ler uma questão, use as imagens de `trabalho/<prova>/imagens/`; o texto extraído do
PDF é só rascunho (fórmulas e frações saem embaralhadas).

## Mapa do projeto

- `data/questoes/` fonte da verdade (um JSON por questão); `data/figuras/` recortes PNG
- `data/comentadas/` escolhas (desenhos, trocas) das resoluções comentadas tiradas das animadas; `data/desenhos/` PNG gerados.
  Nessas questões, `resolucao` não se edita à mão: `python -m pipeline comentadas gerar` (docs/CRITERIOS.md, "Resolução")
- `data/taxonomia.json` árvore de conteúdos; `data/fontes/manifesto.json` PDFs oficiais
- `pipeline/` ferramentas (segmentar, triagem, renderizar, rascunho, figuras, verificar, publicar, painel)
- `app/index.html` código do app publicado como artefato; `app/exportar.js` formatos da lista (.docx, .odt, .pdf), publicado junto
- `fontes/` e `trabalho/` ficam fora do git
