-- Estrutura do banco (docs/MODELO-DE-DADOS.md, "Banco de dados").
-- Tudo o que está em "public" pode ser alcançado pelo site; quem vê o quê está em 002_permissoes.sql.
-- O que está em "private" só é usado por dentro do banco.

create schema if not exists private;
create schema if not exists extensions;
create extension if not exists unaccent with schema extensions;

-- Busca em português que ignora acentos ("atrito", "ótica" = "otica").
create text search configuration public.pt (copy = pg_catalog.portuguese);
alter text search configuration public.pt
  alter mapping for hword, hword_part, word with extensions.unaccent, portuguese_stem;

-- ---------- conteúdo ----------
create table public.conteudo (           -- árvore de data/taxonomia.json
  id    text primary key,                -- mecanica.dinamica.atrito
  nome  text not null,
  pai   text references public.conteudo (id) deferrable initially deferred,
  nivel int  not null,                   -- 0 = grande área
  ordem int  not null                    -- posição na árvore inteira
);

create table public.questao (
  id            text primary key,        -- banca-ano-qNN
  banca         text not null,
  ano           int  not null,
  edicao        text not null default '',
  numero        int  not null,
  fase          text not null default '',
  tipo          text not null default 'objetiva' check (tipo in ('objetiva', 'discursiva')),
  enunciado     text not null,
  figuras       text[] not null default '{}',
  gabarito      text not null default '' check (gabarito ~ '^[A-E]?$'),
  respostas     jsonb not null default '[]',
  origem        text not null default '',
  topicos       text[] not null,         -- só o nível mais baixo de cada ramo
  conteudos     text[] not null default '{}',  -- topicos e todos os níveis acima (calculado)
  publicada     boolean not null default false,
  criado_em     timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  busca tsvector generated always as
    (to_tsvector('public.pt'::regconfig, regexp_replace(enunciado, '\[\[[^\]]*\]\]', ' ', 'g'))) stored
);

create table public.questao_interna (    -- só administradores
  questao_id     text primary key references public.questao (id) on delete cascade,
  gabarito_fonte text not null default '',
  notas          jsonb not null default '{}'
);

create table public.resolucao (
  questao_id    text not null references public.questao (id) on delete cascade,
  tipo          text not null check (tipo in ('comentada', 'animada')),
  conteudo      jsonb not null,          -- comentada: {texto, desenhos}; animada: o roteiro
  situacao      text not null default 'nao-revisada' check (situacao in ('nao-revisada', 'comentada', 'aprovada')),
  atualizado_em timestamptz not null default now(),
  primary key (questao_id, tipo)
);

-- ---------- usuários (só professores e administradores) ----------
create table public.usuario (
  id        uuid primary key references auth.users (id) on delete cascade,
  nome      text not null check (length(trim(nome)) between 1 and 120),
  papel     text not null check (papel in ('professor', 'administrador')),
  ativo     boolean not null default true,
  criado_em timestamptz not null default now()
);

create table public.convite (
  id         bigint generated always as identity primary key,
  email      text not null check (email = lower(trim(email)) and email like '%_@_%'),
  papel      text not null check (papel in ('professor', 'administrador')),
  codigo     bytea not null unique,      -- sha256 do código; o código em si só aparece ao criar o convite
  criado_por uuid references public.usuario (id) on delete set null,
  criado_em  timestamptz not null default now(),
  vence_em   timestamptz not null default now() + interval '7 days',
  usado_em   timestamptz
);

-- ---------- uso ----------
create table public.lista (
  id            uuid primary key default gen_random_uuid(),
  dono          uuid not null default auth.uid() references public.usuario (id) on delete cascade,
  titulo        text not null check (length(trim(titulo)) between 1 and 200),
  link          uuid unique,             -- preenchido quando o dono compartilha a lista
  criado_em     timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

create table public.lista_questao (
  lista_id   uuid not null references public.lista (id) on delete cascade,
  questao_id text not null references public.questao (id) on delete cascade,
  ordem      int  not null,
  primary key (lista_id, questao_id)
);

create table public.comentario (         -- ninguém edita nem apaga (decisão do Lucas)
  id         bigint generated always as identity primary key,
  questao_id text not null references public.questao (id) on delete cascade,
  autor      uuid default auth.uid() references public.usuario (id) on delete set null,
  texto      text not null check (length(trim(texto)) between 1 and 5000),
  criado_em  timestamptz not null default now()
);

create table public.revisao (            -- histórico: quem mudou a situação de uma resolução, e quando
  id         bigint generated always as identity primary key,
  questao_id text not null,
  tipo       text not null,
  situacao   text not null,
  autor      uuid references public.usuario (id) on delete set null,
  criado_em  timestamptz not null default now(),
  foreign key (questao_id, tipo) references public.resolucao (questao_id, tipo) on delete cascade
);

-- ---------- índices ----------
create index questao_conteudos on public.questao using gin (conteudos);
create index questao_busca     on public.questao using gin (busca);
create index questao_banca_ano on public.questao (banca, ano);
create index questao_ano       on public.questao (ano, banca);
create index conteudo_pai      on public.conteudo (pai);
create index lista_dono        on public.lista (dono);
create index lista_questao_q   on public.lista_questao (questao_id);
create index comentario_q      on public.comentario (questao_id, criado_em);
create index comentario_autor  on public.comentario (autor);
create index revisao_q         on public.revisao (questao_id, tipo, criado_em);

-- ---------- regras automáticas ----------
-- Preenche "conteudos" com os níveis acima e recusa conteúdo que não está na árvore.
create function private.preencher_conteudos() returns trigger
language plpgsql set search_path = '' as $$
declare faltam text[];
begin
  select array_agg(t) into faltam from unnest(new.topicos) t
   where not exists (select 1 from public.conteudo c where c.id = t);
  if faltam is not null then raise exception 'conteúdo fora da árvore em %: %', new.id, faltam; end if;
  with recursive acima as (
    select c.id, c.pai from public.conteudo c where c.id = any (new.topicos)
    union select c.id, c.pai from public.conteudo c join acima a on c.id = a.pai)
  select coalesce(array_agg(id order by id), '{}') into new.conteudos from acima;
  return new;
end $$;
create trigger preencher_conteudos before insert or update of topicos, conteudos on public.questao
  for each row execute function private.preencher_conteudos();

create function private.marcar_atualizacao() returns trigger
language plpgsql set search_path = '' as $$
begin new.atualizado_em := now(); return new; end $$;
create trigger marcar_atualizacao before update on public.lista
  for each row execute function private.marcar_atualizacao();

-- Mudou a situação de uma resolução: fica registrado.
create function private.registrar_revisao() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.situacao is distinct from old.situacao then
    insert into public.revisao (questao_id, tipo, situacao, autor)
    values (new.questao_id, new.tipo, new.situacao, (select u.id from public.usuario u where u.id = auth.uid()));
  end if;
  return new;
end $$;
create trigger registrar_revisao after update on public.resolucao
  for each row execute function private.registrar_revisao();

-- Sempre sobra ao menos um administrador ativo.
create function private.manter_administrador() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if old.papel = 'administrador' and old.ativo
     and (tg_op = 'DELETE' or new.papel <> 'administrador' or not new.ativo) then
    perform pg_advisory_xact_lock(20261225);
    if not exists (select 1 from public.usuario where papel = 'administrador' and ativo and id <> old.id) then
      raise exception 'É preciso haver ao menos um administrador ativo.';
    end if;
  end if;
  return case when tg_op = 'DELETE' then old else new end;
end $$;
create trigger manter_administrador before update or delete on public.usuario
  for each row execute function private.manter_administrador();

-- ---------- convites ----------
create function private.novo_convite(p_email text, p_papel text, p_autor uuid default null) returns text
language plpgsql set search_path = '' as $$
declare codigo text := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
begin
  insert into public.convite (email, papel, codigo, criado_por)
  values (lower(trim(p_email)), p_papel, sha256(convert_to(codigo, 'UTF8')), p_autor);
  return codigo;
end $$;

-- Conta nova só com convite válido para aquele e-mail. O site envia o código em "convite" e o nome em "nome".
create function private.aceitar_convite() returns trigger
language plpgsql security definer set search_path = '' as $$
declare c public.convite;
begin
  update public.convite set usado_em = now()
   where codigo = sha256(convert_to(coalesce(new.raw_user_meta_data ->> 'convite', ''), 'UTF8'))
     and email = lower(new.email) and usado_em is null and vence_em > now()
  returning * into c;
  if c.id is null then raise exception 'Convite inválido, vencido ou já usado.'; end if;
  insert into public.usuario (id, nome, papel)
  values (new.id, coalesce(nullif(left(trim(new.raw_user_meta_data ->> 'nome'), 120), ''), split_part(new.email, '@', 1)), c.papel);
  return new;
end $$;
create trigger aceitar_convite after insert on auth.users
  for each row execute function private.aceitar_convite();
