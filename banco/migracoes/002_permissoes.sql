-- Quem pode o quê: a tabela de docs/ROADMAP-SAAS.md aprovada pelo Lucas em 25/12/2026.
--   anon          = aluno (sem login)
--   authenticated = quem tem conta; o papel (professor ou administrador) vem de public.usuario
-- Conta sem linha ativa em public.usuario vale o mesmo que aluno.

create function private.papel() returns text
language sql stable security definer set search_path = '' as
$$ select papel from public.usuario where id = auth.uid() and ativo $$;

create function private.e_admin() returns boolean
language sql stable security definer set search_path = '' as
$$ select coalesce(private.papel() = 'administrador', false) $$;

create function private.tem_conta() returns boolean
language sql stable security definer set search_path = '' as
$$ select private.papel() is not null $$;

create function private.lista_e_minha(p_lista uuid) returns boolean
language sql stable security definer set search_path = '' as
$$ select private.tem_conta() and exists (select 1 from public.lista where id = p_lista and dono = auth.uid()) $$;

-- Começa sem acesso nenhum; cada permissão é dada abaixo.
revoke all on schema private from public;
revoke all on all tables in schema public from anon, authenticated;
revoke execute on all functions in schema public from public, anon, authenticated;
revoke execute on all functions in schema private from public, anon, authenticated;
grant usage on schema private to anon, authenticated;
grant execute on function private.papel(), private.e_admin(), private.tem_conta(), private.lista_e_minha(uuid) to anon, authenticated;

alter table public.conteudo        enable row level security;
alter table public.questao         enable row level security;
alter table public.questao_interna enable row level security;
alter table public.resolucao       enable row level security;
alter table public.usuario         enable row level security;
alter table public.convite         enable row level security;
alter table public.lista           enable row level security;
alter table public.lista_questao   enable row level security;
alter table public.comentario      enable row level security;
alter table public.revisao         enable row level security;

-- Questões, gabaritos e árvore: todos leem o que está publicado; só administrador altera.
grant select on public.conteudo, public.questao, public.resolucao to anon, authenticated;
grant insert, update, delete on public.conteudo, public.questao, public.resolucao to authenticated;
grant select, insert, update, delete on public.questao_interna to authenticated;

create policy ler on public.conteudo for select to anon, authenticated using (true);
create policy ler on public.questao for select to anon, authenticated using (publicada or (select private.e_admin()));
-- Animada: só aprovada. Comentada: como no site de hoje, aparece com a questão publicada.
create policy ler on public.resolucao for select to anon, authenticated using (
  (select private.e_admin())
  or ((tipo = 'comentada' or situacao = 'aprovada')
      and exists (select 1 from public.questao q where q.id = questao_id and q.publicada)));

create policy inserir on public.conteudo  for insert to authenticated with check ((select private.e_admin()));
create policy alterar on public.conteudo  for update to authenticated using ((select private.e_admin())) with check ((select private.e_admin()));
create policy excluir on public.conteudo  for delete to authenticated using ((select private.e_admin()));
create policy inserir on public.questao   for insert to authenticated with check ((select private.e_admin()));
create policy alterar on public.questao   for update to authenticated using ((select private.e_admin())) with check ((select private.e_admin()));
create policy excluir on public.questao   for delete to authenticated using ((select private.e_admin()));
create policy inserir on public.resolucao for insert to authenticated with check ((select private.e_admin()));
create policy alterar on public.resolucao for update to authenticated using ((select private.e_admin())) with check ((select private.e_admin()));
create policy excluir on public.resolucao for delete to authenticated using ((select private.e_admin()));
create policy tudo    on public.questao_interna for all to authenticated using ((select private.e_admin())) with check ((select private.e_admin()));

-- Usuários: quem tem conta vê os nomes (para os comentários); só administrador muda papel e desativa.
grant select on public.usuario to authenticated;
grant update (nome, papel, ativo) on public.usuario to authenticated;
create policy ler     on public.usuario for select to authenticated using ((select private.tem_conta()));
create policy alterar on public.usuario for update to authenticated using ((select private.e_admin())) with check ((select private.e_admin()));

-- Convites: só administrador vê e cancela; para criar, public.criar_convite.
grant select (id, email, papel, criado_por, criado_em, vence_em, usado_em), delete on public.convite to authenticated;
create policy ler     on public.convite for select to authenticated using ((select private.e_admin()));
create policy excluir on public.convite for delete to authenticated using ((select private.e_admin()));

create function public.criar_convite(p_email text, p_papel text) returns text
language plpgsql security definer set search_path = '' as $$
begin
  if not private.e_admin() then raise exception 'Só administradores convidam usuários.' using errcode = '42501'; end if;
  return private.novo_convite(p_email, p_papel, auth.uid());
end $$;

-- Listas: cada um só vê e altera as suas, inclusive administradores.
grant select, delete on public.lista to authenticated;
grant insert (titulo, link), update (titulo, link) on public.lista to authenticated;
grant select, insert, update, delete on public.lista_questao to authenticated;
create policy minhas on public.lista for all to authenticated
  using (dono = (select auth.uid()) and (select private.tem_conta()))
  with check (dono = (select auth.uid()) and (select private.tem_conta()));
create policy minhas on public.lista_questao for all to authenticated
  using (private.lista_e_minha(lista_id)) with check (private.lista_e_minha(lista_id));

-- Lista por link: o aluno abre sem login, e só quem tem o link.
create function public.abrir_lista(p_link uuid) returns table (titulo text, questoes text[])
language sql stable security definer set search_path = '' as $$
  select l.titulo, coalesce((select array_agg(lq.questao_id order by lq.ordem, lq.questao_id)
                               from public.lista_questao lq join public.questao q on q.id = lq.questao_id and q.publicada
                              where lq.lista_id = l.id), '{}')
    from public.lista l where l.link = p_link $$;

-- Comentários: professores e administradores leem e escrevem; ninguém edita nem apaga.
grant select on public.comentario, public.revisao to authenticated;
grant insert (questao_id, texto) on public.comentario to authenticated;
create policy ler      on public.comentario for select to authenticated using ((select private.tem_conta()));
create policy escrever on public.comentario for insert to authenticated
  with check (autor = (select auth.uid()) and (select private.tem_conta())
              and exists (select 1 from public.questao q where q.id = questao_id));
create policy ler on public.revisao for select to authenticated using ((select private.e_admin()));

revoke execute on function public.criar_convite(text, text), public.abrir_lista(uuid) from public, anon, authenticated;
grant execute on function public.criar_convite(text, text) to authenticated;
grant execute on function public.abrir_lista(uuid) to anon, authenticated;
