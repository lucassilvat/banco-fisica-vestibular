"""Banco de dados (PostgreSQL no Supabase): cria a estrutura e carrega as questões de data/.

  python -m pipeline banco migrar      aplica os arquivos de banco/migracoes/ que ainda não foram aplicados
  python -m pipeline banco carregar    copia árvore, questões e resoluções de data/ para o banco
  python -m pipeline banco imagens     envia ao armazenamento do Supabase as figuras e os desenhos novos ou alterados

O endereço do banco vem da variável de ambiente BANCO_URL, que tem a senha, e a chave secreta do projeto (só para "imagens"),
de SUPABASE_CHAVE: nunca gravar as duas no repositório.
A fonte da verdade continua sendo data/. "carregar" pode ser repetido: atualiza o que mudou, não toca em usuários,
listas e comentários, e despublica (sem apagar) a questão que saiu de data/.
"""
import hashlib
import json
import os
import re
import urllib.error
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor

from . import animacoes
from .comum import DADOS, RAIZ, carregar_questoes, nos_taxonomia, tipo_questao

MIGRACOES = RAIZ / "banco" / "migracoes"


def _endereco() -> dict | None:
    """Partes de BANCO_URL; None se for um banco local sem senha. Separado à mão porque, com senha que tem @, # ou /,
    o erro de leitura do endereço mostraria pedaços dela nos registros da action, que são públicos."""
    url = os.environ.get("BANCO_URL", "").strip().strip('"')
    if not url: raise SystemExit("Falta BANCO_URL, o endereço do banco (docs/MODELO-DE-DADOS.md, \"Preparar o Supabase\").")
    if re.match(r"postgres(ql)?:///\w+$", url): return None
    m = re.match(r"postgres(?:ql)?://([^:/@]+):(.*)@([^@/:]+)(?::(\d+))?/(\w+)(?:\?.*)?$", url)
    if not m: raise SystemExit("BANCO_URL não parece um endereço de banco. Copie de novo em Connect › Session pooler.")
    usuario, senha, host, porta, banco = m.groups()
    if "YOUR-PASSWORD" in senha.upper(): raise SystemExit("Em BANCO_URL, troque [YOUR-PASSWORD] pela senha do banco (sem os colchetes).")
    if re.match(r"db\.\w+\.supabase\.co$", host):
        raise SystemExit("BANCO_URL é o endereço direto, que não funciona no GitHub Actions. Copie o de Connect › Session pooler.")
    return dict(user=usuario, password=urllib.parse.unquote(senha), host=host, port=int(porta or 5432), dbname=banco)


def conectar():
    d = _endereco()
    try:
        import psycopg
    except ImportError:
        raise SystemExit("Falta o psycopg: pip install -r requirements.txt")
    if d is None: return psycopg.connect(os.environ["BANCO_URL"])
    try:
        return psycopg.connect(**d, sslmode="require", connect_timeout=20, prepare_threshold=None)   # None: compatível com o pooler
    except psycopg.OperationalError as e:
        raise SystemExit("O banco recusou a senha. Confira a senha em BANCO_URL." if "password authentication" in str(e)
                         else f"Não consegui conectar em {d['host']}. Confira se o projeto não está pausado e o endereço em BANCO_URL.") from None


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


def endereco_projeto() -> str:
    """https://<projeto>.supabase.co, tirado do usuário do pooler (postgres.<projeto>)."""
    m = re.match(r"postgres\.(\w+)$", (_endereco() or {}).get("user", ""))
    if not m: raise SystemExit("Não achei o código do projeto em BANCO_URL. Copie de novo em Connect › Session pooler.")
    return f"https://{m[1]}.supabase.co"


def imagens():
    chave = os.environ.get("SUPABASE_CHAVE", "").strip()
    if not chave: raise SystemExit("Falta SUPABASE_CHAVE, a chave secreta do projeto (docs/MODELO-DE-DADOS.md, \"Preparar o Supabase\").")
    base = endereco_projeto()
    arqs = {}
    for _, q in carregar_questoes():
        if q["status"] not in ("revisado", "publicado"): continue
        for n in [f"figuras/{f}" for f in q["figuras"]] + [f"desenhos/{d['arquivo']}" for d in q.get("desenhos", [])]:
            arqs[n] = DADOS / n
    sha = {n: hashlib.sha256(p.read_bytes()).hexdigest() for n, p in arqs.items()}
    cab = {"apikey": chave, "Content-Type": "image/png", "x-upsert": "true", "Cache-Control": "max-age=86400"}
    if chave.startswith("eyJ"): cab["Authorization"] = f"Bearer {chave}"   # chave antiga (service_role); a nova vai só em "apikey"

    def enviar(n):
        for tentativa in (1, 2, 3):
            try:
                req = urllib.request.Request(f"{base}/storage/v1/object/imagens/{urllib.parse.quote(n)}", data=arqs[n].read_bytes(), headers=cab, method="POST")
                with urllib.request.urlopen(req, timeout=60): return n, None
            except urllib.error.HTTPError as e:
                erro = f"{e.code} {e.read(300).decode('utf-8', 'replace')}"
                if e.code < 500 and e.code != 429: break
            except OSError as e:
                erro = str(e)
        return n, erro

    with conectar() as c:
        # Já enviada = mesmo conteúdo registrado e o arquivo ainda está lá.
        tem = dict(c.execute("""select i.nome, i.sha256 from private.imagem i
                                join storage.objects o on o.bucket_id = 'imagens' and o.name = i.nome""").fetchall())
        novas = [n for n in sorted(arqs) if tem.get(n) != sha[n]]
        with ThreadPoolExecutor(8) as ex: feitas = list(ex.map(enviar, novas))
        ok = [(n, sha[n]) for n, e in feitas if not e]; ruins = [(n, e) for n, e in feitas if e]
        if ok: c.cursor().executemany("""insert into private.imagem (nome, sha256) values (%s, %s)
            on conflict (nome) do update set sha256 = excluded.sha256, enviada_em = now()""", ok)
    print(f"{len(arqs)} imagens: {len(ok)} enviada(s), {len(arqs) - len(novas)} já estava(m) lá, {len(ruins)} com erro.")
    for n, e in ruins[:5]: print("  ", n, e)
    if ruins: raise SystemExit("Nem todas as imagens foram enviadas. Rode de novo: só vão as que faltam.")
    print(f"Endereço do projeto (público): {base}")


def executar(acao: str):
    {"migrar": migrar, "carregar": carregar, "imagens": imagens}[acao]()
