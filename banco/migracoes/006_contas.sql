-- Contas de professores e administradores: convite, troca de senha por link, listas e usuários.
-- Os links (convite e nova senha) são entregues por quem administra: o plano gratuito do Supabase não envia e-mail a terceiros.
create extension if not exists pgcrypto with schema extensions;

-- As funções abaixo leem e alteram auth.users em nome de quem administra. Isso depende de atributos que o usuário "postgres"
-- do Supabase tem; se um dia deixar de ter, a migração para aqui em vez de criar funções que falham caladas.
do $$ begin
  if not (select rolsuper or rolbypassrls from pg_roles where rolname = current_user)
     or not has_table_privilege('auth.users', 'select, update') or not has_table_privilege('auth.sessions', 'delete') then
    raise exception 'O usuário do banco não tem acesso às contas (auth.users e auth.sessions).';
  end if;
end $$;

-- ---------- convite ----------
-- Quem tem o código vê para qual e-mail ele vale; sem código válido, nada.
create function public.conferir_convite(p_codigo text) returns table (email text, papel text)
language sql stable security definer set search_path = '' as $$
  select c.email, c.papel from public.convite c
   where c.codigo = sha256(convert_to(p_codigo, 'UTF8')) and c.usado_em is null and c.vence_em > now() $$;

-- ---------- nova senha ----------
create table private.troca_senha (
  codigo   bytea primary key,            -- sha256 do código
  usuario  uuid not null references public.usuario (id) on delete cascade,
  vence_em timestamptz not null default now() + interval '1 day'
);

-- Um administrador gera o código para quem esqueceu a senha; o anterior deixa de valer.
create function private.nova_troca_senha(p_usuario uuid) returns text
language plpgsql set search_path = '' as $$
declare codigo text := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
begin
  delete from private.troca_senha t where t.usuario = p_usuario or t.vence_em < now();
  insert into private.troca_senha (codigo, usuario) values (sha256(convert_to(codigo, 'UTF8')), p_usuario);
  return codigo;
end $$;

create function public.criar_troca_senha(p_usuario uuid) returns text
language plpgsql security definer set search_path = '' as $$
begin
  if not private.e_admin() then raise exception 'Só administradores geram link de nova senha.' using errcode = '42501'; end if;
  return private.nova_troca_senha(p_usuario);
end $$;

-- Usa o código uma vez, grava a senha nova e encerra as sessões abertas. Devolve o e-mail, para o site já entrar na conta.
create function public.trocar_senha(p_codigo text, p_senha text) returns text
language plpgsql security definer set search_path = '' as $$
declare u uuid; e text;
begin
  if length(p_senha) < 8 or octet_length(p_senha) > 72 then raise exception 'A senha precisa ter de 8 a 72 caracteres.' using errcode = '22023'; end if;
  delete from private.troca_senha where codigo = sha256(convert_to(p_codigo, 'UTF8')) and vence_em > now() returning usuario into u;
  if u is null then return null; end if;
  update auth.users set encrypted_password = extensions.crypt(p_senha, extensions.gen_salt('bf', 10)), updated_at = now() where id = u returning email into e;
  delete from auth.sessions where user_id = u;
  return e;
end $$;

-- ---------- usuários ----------
-- Os e-mails só aparecem para administradores.
create function public.listar_usuarios() returns table (id uuid, nome text, email text, papel text, ativo boolean, criado_em timestamptz, ultimo_acesso timestamptz)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.e_admin() then raise exception 'Só administradores veem os usuários.' using errcode = '42501'; end if;
  return query select u.id, u.nome, a.email::text, u.papel, u.ativo, u.criado_em, a.last_sign_in_at
                 from public.usuario u join auth.users a on a.id = u.id order by u.ativo desc, u.nome, u.id;
end $$;

-- ---------- listas ----------
-- Grava título e questões de uma vez. Sem p_id, cria. As permissões de quem chama valem aqui: só altera lista própria.
create function public.salvar_lista(p_id uuid, p_titulo text, p_questoes text[]) returns uuid
language plpgsql set search_path = '' as $$
declare l uuid;
begin
  if cardinality(p_questoes) > 200 then raise exception 'Uma lista tem no máximo 200 questões.' using errcode = '22023'; end if;
  if p_id is null then insert into public.lista (titulo) values (p_titulo) returning id into l;
  else update public.lista set titulo = p_titulo where id = p_id returning id into l; end if;
  if l is null then raise exception 'Lista não encontrada.' using errcode = 'P0002'; end if;
  delete from public.lista_questao where lista_id = l;
  insert into public.lista_questao (lista_id, questao_id, ordem)
  select l, q.id, min(x.n) from unnest(p_questoes) with ordinality x(id, n) join public.questao q on q.id = x.id group by q.id;
  return l;
end $$;

revoke execute on function private.nova_troca_senha(uuid), public.conferir_convite(text), public.criar_troca_senha(uuid), public.trocar_senha(text, text),
  public.listar_usuarios(), public.salvar_lista(uuid, text, text[]) from public, anon, authenticated;
grant execute on function public.conferir_convite(text), public.trocar_senha(text, text) to anon, authenticated;
grant execute on function public.criar_troca_senha(uuid), public.listar_usuarios(), public.salvar_lista(uuid, text, text[]) to authenticated;
