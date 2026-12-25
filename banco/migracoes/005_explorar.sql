-- A pesquisa como a tela precisa: numa consulta só, quantas questões atendem, um trecho dos ids em volta da questão
-- aberta e os números da árvore. Substitui pesquisar e contar_conteudos (003), que o site não chegou a usar.
drop function public.pesquisar(text[], text[], text[], text[], int[], text[], text, int, int);
drop function public.contar_conteudos(text[], text[], text[], text[], int[], text[], text);

-- p_e: a questão tem todos; p_ou: tem ao menos um; p_nao: não tem nenhum. As três se somam. Lista vazia = sem filtro.
-- p_id: questão que deve continuar aberta, se ainda estiver no resultado; senão, vale a posição p_pos.
-- Resposta: total; pos (a posição aberta, de 1 a total); inicio e ids (o trecho); e, com p_contagens, os números da
-- árvore: geral (o resultado), sem_ou (sem contar a união) e nao (para cada conteúdo em NÃO, quantas questões ele tira).
create function public.explorar(
  p_e text[] default '{}', p_ou text[] default '{}', p_nao text[] default '{}',
  p_bancas text[] default '{}', p_anos int[] default '{}', p_tipos text[] default '{}', p_texto text default '',
  p_id text default null, p_pos int default 1, p_tam int default 40, p_contagens boolean default true)
returns jsonb
language plpgsql stable set search_path = '' set plan_cache_mode = force_custom_plan as $$
declare r jsonb; tam int := least(greatest(p_tam, 1), 200);
begin
  with base as materialized (
    select q.id, q.conteudos, q.ano, q.banca, q.fase, q.numero,
           cardinality(p_ou) = 0 or q.conteudos && p_ou as tem_ou,
           case when cardinality(p_nao) = 0 then '{}'::text[]
                else array(select x from unnest(p_nao) x where x = any (q.conteudos)) end as proibidos
      from public.questao q
     where (cardinality(p_e) = 0 or q.conteudos @> p_e)
       and (cardinality(p_bancas) = 0 or q.banca = any (p_bancas))
       and (cardinality(p_anos) = 0 or q.ano = any (p_anos))
       and (cardinality(p_tipos) = 0 or q.tipo = any (p_tipos))
       and (trim(p_texto) = '' or q.busca @@ websearch_to_tsquery('public.pt'::regconfig, p_texto))
  ), res as materialized (
    select b.id, row_number() over (order by b.ano, b.banca collate "und-x-icu", b.fase collate "und-x-icu", b.numero, b.id) as n  -- a ordem do site
      from base b where b.tem_ou and b.proibidos = '{}'
  ), t as (
    select count(*) as total from res
  ), p as (
    select t.total, coalesce((select n from res where id = p_id), least(greatest(p_pos, 1), t.total)) as pos from t
  ), j as (
    select p.*, greatest(1, p.pos - tam / 2) as inicio from p
  )
  select jsonb_build_object('total', j.total, 'pos', j.pos, 'inicio', j.inicio,
           'ids', coalesce((select jsonb_agg(res.id order by res.n) from res where res.n >= j.inicio and res.n < j.inicio + tam), '[]'))
         || case when p_contagens then jsonb_build_object(
           'geral', coalesce((select jsonb_object_agg(c, k) from (select c, count(*) k from base b, unnest(b.conteudos) c where b.tem_ou and b.proibidos = '{}' group by c) x), '{}'),
           'sem_ou', case when cardinality(p_ou) = 0 then null else
              coalesce((select jsonb_object_agg(c, k) from (select c, count(*) k from base b, unnest(b.conteudos) c where b.proibidos = '{}' group by c) x), '{}') end,
           'nao', coalesce((select jsonb_object_agg(c, k) from (select b.proibidos[1] c, count(*) k from base b where b.tem_ou and cardinality(b.proibidos) = 1 group by 1) x), '{}')) else '{}' end
    into r from j;
  return r;
end $$;

-- O que os filtros oferecem: bancas, anos e tipos que existem, e o total de questões.
create function public.filtros() returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object('total', count(*),
    'bancas', coalesce(jsonb_agg(distinct banca), '[]'), 'anos', coalesce(jsonb_agg(distinct ano), '[]'), 'tipos', coalesce(jsonb_agg(distinct tipo), '[]'))
    from public.questao $$;

revoke execute on function public.explorar, public.filtros from public, anon, authenticated;
grant execute on function public.explorar, public.filtros to anon, authenticated;
