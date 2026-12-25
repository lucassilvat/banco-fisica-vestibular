# Caminho para SaaS

## Onde estamos (fase 0)

- App de página única publicado como artefato no Claude, com banco de documentos e
  armazenamento de figuras próprios do artefato. Uso pessoal, privado.
- Dados versionados neste repositório; publicação por lotes.
- Limites relevantes do formato atual: um único banco por artefato (até 25 mil
  documentos), sem contas de usuário próprias, sem cobrança, listas salvas só no
  navegador de quem usa.

Até umas poucas centenas de questões, a fase 0 é suficiente. O foco agora é **conteúdo**:
cada questão bem transcrita, verificada e com resolução é o ativo que vai para qualquer
versão futura.

## Antes de vender: direitos autorais (bloqueante)

Provas de vestibular são publicadas pelas bancas, mas isso não autoriza automaticamente
o uso comercial. Além do texto das bancas, muitas questões reproduzem material de
terceiros: trechos literários e jornalísticos, fotos, tirinhas, frames de desenho
animado (ex.: Unicamp 2017 Q65, Tom e Jerry). Antes de cobrar por acesso:

1. Consultar um advogado de propriedade intelectual sobre o uso de provas e do material
   de terceiros nelas.
2. Verificar os termos de uso de cada banca (Comvest, Fuvest, Vunesp, INEP).
3. Planejar o produto de forma que o valor esteja no que é seu: resoluções comentadas,
   classificação por tópico, montagem e exportação de listas, estatísticas.
4. Manter no banco a origem de cada questão (campo `fonte`) e a possibilidade de ocultar
   figuras de terceiros sem perder a questão.

Também: LGPD para dados de professores e alunos, e termos de uso e política de
privacidade próprios.

## Estrutura para escalar (dez/2026)

O Lucas considera o projeto validado e quer uma estrutura para dezenas de milhares de questões e vários usuários.

### Decidido pelo Lucas (25/12/2026)

- **Alunos: acesso liberado, sem login.** O acesso por usuário para alunos fica para uma decisão futura.
- **Professores e administradores: acesso por usuário.** Professores têm funcionalidades a mais que os alunos.
- **Só Física**, por enquanto.
- **Quem revisa (aprova) são os administradores.**
- **Professores entram só por convite** de um administrador. Com cadastro aberto, um aluno poderia se cadastrar como professor.

### Quem pode o quê

Tabela aprovada pelo Lucas em 25/12/2026.

| Ação | Aluno (sem login) | Professor | Administrador |
|---|---|---|---|
| Pesquisar e ver questões, gabaritos e resoluções publicadas | sim | sim | sim |
| Montar e baixar listas | sim, guardadas só no navegador | sim | sim |
| Aprovar resoluções | não | não | sim |
| Guardar listas na conta e abrir em outro aparelho | não | sim | sim |
| Gerar link de uma lista, que o aluno abre sem login | só abre | sim | sim |
| Comentar uma questão ou apontar erro (alunos não veem os comentários) | não | sim | sim |
| Ver resoluções ainda não aprovadas | não | não | sim |
| Alterar questões, gabaritos, classificação e árvore | não | não (sugere por comentário) | sim |
| Convidar e desativar usuários | não | não | sim |

### Banco de dados

Supabase (PostgreSQL gerenciado), escolhido pelo Lucas em 25/12/2026, começando no plano gratuito. As figuras também vão para lá. As regras de acesso ficam no
próprio banco (segurança por linha). Detalhes em `docs/MODELO-DE-DADOS.md`, "Banco de dados".

| Grupo | Tabelas |
|---|---|
| Conteúdo | `conteudo` (a árvore), `questao`, `questao_interna`, `resolucao` (comentada ou animada) |
| Revisão | `revisao` (situação, quem e quando), `comentario` |
| Usuários | `usuario` (nome, papel: `professor` ou `administrador`), `convite` |
| Uso | `lista`, `lista_questao` |

- Os ids `banca-ano-qNN` continuam os mesmos.
- Não há tabela com dados de alunos. Se um dia tiverem conta, entram um papel novo, turmas e o vínculo com o responsável,
  sem mexer nas tabelas de conteúdo.
- Na fase 1, `data/` continua sendo a fonte da verdade e um script popula o banco. O que os usuários criam (listas,
  comentários, revisões) nasce no banco; as revisões voltam ao repositório pela importação que já existe.

### Pesquisa

O site atual baixa todas as questões e animações de uma vez: cerca de 8 MB com 646 questões, o que daria uns 600 MB com 50 mil.
Na estrutura nova, o navegador pede só a página de resultados.

Cada questão guarda também os níveis acima dos seus conteúdos (`mecanica`, `mecanica.dinamica`, `mecanica.dinamica.atrito`),
numa lista com índice GIN; o enunciado tem índice de busca textual em português. Teste em 24/12/2026 (PostgreSQL 16, 50 mil
questões simuladas a partir das reais; tempo só do banco, um usuário por vez):

| Pesquisa | Sem índice | Com índice |
|---|---|---|
| Conteúdos com E/OU/NÃO + banca + ano | 30 ms | 1 ms |
| Palavras do enunciado | 64 ms | 1 ms |
| Contagem de questões por conteúdo | 35 ms | 49 ms (o índice não ajuda: guardar o resultado pronto) |

A consulta que o site usa (`explorar`: total, ordem e números da árvore juntos, com as regras de acesso) levou de 45 a 245 ms com
50 mil questões, no mesmo teste, em 25/12/2026.

Não é preciso um buscador separado. Falta medir com muitos acessos ao mesmo tempo.

### Alunos menores de idade

Sem login, a plataforma não guarda cadastro, respostas nem desempenho de alunos, o que reduz bastante as obrigações. Elas não
somem: o ECA Digital (Lei 15.211/2025) alcança serviços direcionados a adolescentes ou de acesso provável por eles, e o guia
da ANPD de 28/10/2026 não isenta plataformas educacionais. Cuidados enquanto o acesso for aberto:

- sem anúncios, rastreadores ou estatísticas que identifiquem o visitante;
- sem comentários de alunos, chat ou perfis públicos;
- política de privacidade curta, em linguagem simples, cobrindo também os dados dos professores (LGPD).

Antes de criar contas de alunos, rever com um advogado: vínculo da conta com o responsável até os 16 anos (art. 24), base legal
e melhor interesse do menor (LGPD, art. 14) e o papel da escola.

## Fases

**Fase 1: banco e site.** PostgreSQL, script que o popula a partir de `data/` e site dos alunos com pesquisa no banco,
sem login. Concluída na v3.9.0.

**Fase 2: contas de professores e administradores.** Login por convite, listas na conta, link de lista e comentários. Feita na v3.10.0;
faltam a cópia de segurança semanal de contas, listas e comentários, num lugar privado, e a política de privacidade.

**Fase 3: revisão na plataforma.** A revisão passa do app do Claude para a área dos administradores.

**Saída do GitHub Pages** (decisão do Lucas, sem data): questões, resoluções e figuras já ficam no Supabase, mas ele não publica páginas HTML no plano
gratuito; a página em si vai precisar de outra hospedagem de arquivos, a escolher.

**Futuro, a decidir pelo Lucas:** contas de alunos; planos e cobrança (só depois da revisão jurídica).

## Decisões que podem esperar

Framework e meio de pagamento não precisam ser escolhidos agora. O que
convém manter desde já: dados separados do app, ids estáveis (`banca-ano-qNN`), origem e
status de cada questão, e verificação automática antes de publicar.
