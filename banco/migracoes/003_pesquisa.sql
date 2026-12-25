-- Pesquisa: as mesmas regras do site (docs/HISTORICO-E-PENDENCIAS.md, item 63).
--   p_e: a questão tem todos; p_ou: tem ao menos um; p_nao: não tem nenhum. As três se somam.
-- Lista vazia = sem filtro. As funções seguem as permissões de quem pergunta.

create function public.pesquisar(
  p_e text[] default '{}', p_ou text[] default '{}', p_nao text[] default '{}',
  p_bancas text[] default '{}', p_anos int[] default '{}', p_tipos text[] default '{}',
  p_texto text default '', p_limite int default 20, p_pular int default 0)
returns table (id text, banca text, ano int, fase text, numero int, tipo text, total bigint)
language plpgsql stable set search_path = '' set plan_cache_mode = force_custom_plan as $$
begin
  return query
  select q.id, q.banca, q.ano, q.fase, q.numero, q.tipo, count(*) over ()
    from public.questao q
   where (cardinality(p_e) = 0 or q.conteudos @> p_e)
     and (cardinality(p_ou) = 0 or q.conteudos && p_ou)
     and (cardinality(p_nao) = 0 or not q.conteudos && p_nao)
     and (cardinality(p_bancas) = 0 or q.banca = any (p_bancas))
     and (cardinality(p_anos) = 0 or q.ano = any (p_anos))
     and (cardinality(p_tipos) = 0 or q.tipo = any (p_tipos))
     and (trim(p_texto) = '' or q.busca @@ websearch_to_tsquery('public.pt'::regconfig, p_texto))
   order by q.ano, q.banca collate "und-x-icu", q.fase collate "und-x-icu", q.numero, q.id  -- a ordem do site
   limit least(greatest(p_limite, 1), 200) offset greatest(p_pular, 0);
end $$;

-- Quantas questões do resultado há em cada conteúdo (os números ao lado da árvore).
create function public.contar_conteudos(
  p_e text[] default '{}', p_ou text[] default '{}', p_nao text[] default '{}',
  p_bancas text[] default '{}', p_anos int[] default '{}', p_tipos text[] default '{}',
  p_texto text default '')
returns table (conteudo text, questoes bigint)
language plpgsql stable set search_path = '' set plan_cache_mode = force_custom_plan as $$
begin
  return query
  select c, count(*)
    from public.questao q cross join lateral unnest(q.conteudos) c
   where (cardinality(p_e) = 0 or q.conteudos @> p_e)
     and (cardinality(p_ou) = 0 or q.conteudos && p_ou)
     and (cardinality(p_nao) = 0 or not q.conteudos && p_nao)
     and (cardinality(p_bancas) = 0 or q.banca = any (p_bancas))
     and (cardinality(p_anos) = 0 or q.ano = any (p_anos))
     and (cardinality(p_tipos) = 0 or q.tipo = any (p_tipos))
     and (trim(p_texto) = '' or q.busca @@ websearch_to_tsquery('public.pt'::regconfig, p_texto))
   group by c;
end $$;

revoke execute on function public.pesquisar, public.contar_conteudos from public, anon, authenticated;
grant execute on function public.pesquisar, public.contar_conteudos to anon, authenticated;
