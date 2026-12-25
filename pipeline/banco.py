"""Banco de dados (PostgreSQL no Supabase): cria a estrutura e carrega as questões de data/.

  python -m pipeline banco migrar      aplica os arquivos de banco/migracoes/ que ainda não foram aplicados
  python -m pipeline banco carregar    copia árvore, questões e resoluções de data/ para o banco

O endereço do banco vem da variável de ambiente BANCO_URL, que tem a senha: nunca gravar no repositório.
A fonte da verdade continua sendo data/. "carregar" pode ser repetido: atualiza o que mudou, não toca em usuários,
listas e comentários, e despublica (sem apagar) a questão que saiu de data/.
"""
import json
import os

from . import animacoes
from .comum import RAIZ, carregar_questoes, nos_taxonomia, tipo_questao

MIGRACOES = RAIZ / "banco" / "migracoes"


def conectar():
    url = os.environ.get("BANCO_URL")
    if not url: raise SystemExit("Defina a variável de ambiente BANCO_URL com o endereço do banco.")
    try:
        import psycopg
    except ImportError:
        raise SystemExit("Falta o psycopg: pip install -r requirements.txt")
    return psycopg.connect(url, prepare_threshold=None)   # None: compatível com o pooler do Supabase


def migrar():
    with conectar() as c:   # uma transação só: ou entra tudo, ou nada
        c.execute("create schema if not exists private")
        c.execute("create table if not exists private.migracao (nome text primary key, aplicada_em timestamptz not null default now())")
        feitas = {n for n, in c.execute("select nome from private.migracao")}
        novas = [f for f in sorted(MIGRACOES.glob("*.sql")) if f.name not in feitas]
        for f in novas:
            c.execute(f.read_text(encoding="utf-8")); c.execute("insert into private.migracao (nome) values (%s)", (f.name,))
            print("aplicada:", f.name)
    print(f"{len(novas)} migração(ões) aplicada(s).")


def carregar():
    j = lambda x: json.dumps(x, ensure_ascii=False)
    qs = [q for _, q in carregar_questoes() if q["status"] in ("revisado", "publicado")]
    ids = [q["id"] for q in qs]; validos = set(ids)
    anim = [a for a in animacoes.carregar() if a["status"] in ("revisado", "publicado") and a["id"] in validos]
    nos = [(n["id"], n["nome"], pai, nivel, i) for i, (n, pai, nivel) in enumerate(nos_taxonomia())]
    with conectar() as c, c.cursor() as k:
        k.executemany("""insert into public.conteudo (id, nome, pai, nivel, ordem) values (%s, %s, %s, %s, %s)
            on conflict (id) do update set nome = excluded.nome, pai = excluded.pai, nivel = excluded.nivel, ordem = excluded.ordem""", nos)
        k.executemany("""insert into public.questao (id, banca, ano, edicao, numero, fase, tipo, enunciado, figuras, gabarito, respostas,
                origem, topicos, publicada, criado_em, atualizado_em)
            values (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s::jsonb, %s, %s, true, %s, %s)
            on conflict (id) do update set banca = excluded.banca, ano = excluded.ano, edicao = excluded.edicao, numero = excluded.numero,
                fase = excluded.fase, tipo = excluded.tipo, enunciado = excluded.enunciado, figuras = excluded.figuras,
                gabarito = excluded.gabarito, respostas = excluded.respostas, origem = excluded.origem, topicos = excluded.topicos,
                publicada = true, atualizado_em = excluded.atualizado_em""",
            [(q["id"], q["banca"], q["ano"], q.get("edicao", ""), int(q["numero"]), q.get("fase", ""), tipo_questao(q), q["enunciado"],
              q["figuras"], q["gabarito"], j(q.get("respostas", [])), q["fonte"]["descricao"], q["topicos"], q["criadoEm"], q["atualizadoEm"]) for q in qs])
        k.executemany("""insert into public.questao_interna (questao_id, gabarito_fonte, notas) values (%s, %s, %s::jsonb)
            on conflict (questao_id) do update set gabarito_fonte = excluded.gabarito_fonte, notas = excluded.notas""",
            [(q["id"], q.get("gabaritoFonte", ""), j(q.get("revisao", {}))) for q in qs])
        # Comentada: a situação do banco é mantida (data/ não a registra). Animada: vale a revisão gravada em data/animacoes/.
        k.executemany("""insert into public.resolucao (questao_id, tipo, conteudo) values (%s, 'comentada', %s::jsonb)
            on conflict (questao_id, tipo) do update set conteudo = excluded.conteudo, atualizado_em = now()
            where resolucao.conteudo is distinct from excluded.conteudo""",
            [(q["id"], j({"texto": q["resolucao"], "desenhos": q.get("desenhos", [])})) for q in qs])
        k.executemany("""insert into public.resolucao (questao_id, tipo, conteudo, situacao) values (%s, 'animada', %s::jsonb, %s)
            on conflict (questao_id, tipo) do update set conteudo = excluded.conteudo, situacao = excluded.situacao, atualizado_em = now()
            where (resolucao.conteudo, resolucao.situacao) is distinct from (excluded.conteudo, excluded.situacao)""",
            [(a["id"], j(animacoes.documento_app(a)), animacoes.estado_revisao(a)) for a in anim])
        k.execute("delete from public.resolucao where tipo = 'animada' and questao_id <> all (%s)", ([a["id"] for a in anim],))
        k.execute("update public.questao set publicada = false where publicada and id <> all (%s)", (ids,)); fora = k.rowcount
        k.execute("delete from public.conteudo where id <> all (%s)", ([n[0] for n in nos],))
    print(f"{len(qs)} questões, {len(anim)} animações e {len(nos)} conteúdos no banco" + (f"; {fora} despublicada(s)" if fora else "") + ".")


def executar(acao: str):
    {"migrar": migrar, "carregar": carregar}[acao]()
