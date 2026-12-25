"""Testes do banco num PostgreSQL local e vazio (nunca no banco de verdade):

  createdb teste_fisica && BANCO_URL=postgresql:///teste_fisica python banco/testes/testar.py

Imita o Supabase, aplica as migrações, carrega data/ e confere: (1) o que cada perfil pode e não pode fazer, segundo a
tabela de docs/ROADMAP-SAAS.md; (2) se a pesquisa do banco dá os mesmos resultados que as regras do site, em filtros sorteados.
"""
import os
import random
import sys
from collections import Counter
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(RAIZ))
import psycopg  # noqa: E402
from pipeline import banco  # noqa: E402
from pipeline.comum import carregar_questoes  # noqa: E402

url = os.environ.get("BANCO_URL", "")
if "supabase" in url or not url: raise SystemExit("Use um PostgreSQL local de teste em BANCO_URL.")
c = psycopg.connect(url, autocommit=True)
if c.execute("select to_regclass('public.questao')").fetchone()[0]: raise SystemExit("O banco de teste precisa estar vazio.")
c.execute((RAIZ / "banco/testes/supabase_local.sql").read_text(encoding="utf-8"))
banco.migrar(); banco.carregar(); banco.carregar()

falhas = []; feitos = 0
def confere(nome, ok):
    global feitos
    feitos += 1
    if not ok: falhas.append(nome)
    print("ok   " if ok else "FALHA", nome)

def como(quem, sql, args=(), gravar=False):
    """Roda como aluno (None) ou como o usuário de id `quem`. Devolve as linhas, o nº de linhas alteradas ou o erro."""
    with c.transaction(force_rollback=not gravar):
        c.execute("set local role " + ("authenticated" if quem else "anon"))
        c.execute("select set_config('request.jwt.claim.sub', %s, true)", (str(quem or ""),))
        r = c.execute(sql, args)
        return r.fetchall() if r.description else r.rowcount

def nega(nome, quem, sql, args=()):
    """Negado = erro de permissão ou nenhuma linha alcançada."""
    try: r = como(quem, sql, args)
    except (psycopg.errors.InsufficientPrivilege, psycopg.errors.RaiseException): r = 0
    confere(nome, not r)

def permite(nome, quem, sql, args=()):
    try: r = como(quem, sql, args)
    except psycopg.Error as e: print("     ", e); r = 0
    confere(nome, bool(r))

def conta(email, codigo, nome="Fulano"):
    return c.execute("insert into auth.users (email, raw_user_meta_data) values (%s, jsonb_build_object('convite', %s::text, 'nome', %s::text)) returning id",
                     (email, codigo, nome)).fetchone()[0]

def recusa_conta(nome, email, codigo):
    try: conta(email, codigo); confere(nome, False)
    except psycopg.errors.RaiseException: confere(nome, True)

# ---------- contas e convites ----------
conv = lambda e, p: c.execute("select private.novo_convite(%s, %s)", (e, p)).fetchone()[0]
k = conv("adm@x.br", "administrador"); adm = conta("adm@x.br", k)
recusa_conta("convite usado não serve de novo", "adm2@x.br", k)
k1 = como(adm, "select public.criar_convite('Prof1@x.br', 'professor')", gravar=True)[0][0]
recusa_conta("conta sem convite", "aluno@x.br", "")
recusa_conta("convite de outro e-mail", "aluno@x.br", k1)
p1 = conta("prof1@x.br", k1); p2 = conta("prof2@x.br", conv("prof2@x.br", "professor"))
k = conv("tarde@x.br", "professor"); c.execute("update public.convite set vence_em = now() - interval '1 minute' where email = 'tarde@x.br'")
recusa_conta("convite vencido", "tarde@x.br", k)
inativo = conta("saiu@x.br", conv("saiu@x.br", "professor")); como(adm, "update public.usuario set ativo = false where id = %s", (inativo,), gravar=True)
nega("professor não convida", p1, "select public.criar_convite('z@x.br', 'administrador')")
nega("aluno não convida", None, "select public.criar_convite('z@x.br', 'professor')")
nega("professor não usa a função interna de convite", p1, "select private.novo_convite('z@x.br', 'administrador')")
nega("professor não vê convites", p1, "select id from public.convite")
nega("nem administrador lê o código guardado", adm, "select codigo from public.convite")
nega("professor não vira administrador", p1, "update public.usuario set papel = 'administrador' where id = %s", (p1,))
nega("aluno não vê usuários", None, "select id from public.usuario")
nega("conta desativada não vê usuários", inativo, "select id from public.usuario")
nega("último administrador não se desativa", adm, "update public.usuario set ativo = false where id = %s", (adm,))
permite("administrador muda papel", adm, "update public.usuario set papel = 'administrador' where id = %s", (p1,))

# ---------- questões e resoluções ----------
c.execute("update public.questao set publicada = false where id = 'enem-2025-q103'")
c.execute("update public.resolucao set situacao = 'comentada' where tipo = 'animada' and questao_id = 'unesp-2017-q79'")
for nome, u in (("aluno", None), ("professor", p1), ("conta desativada", inativo)):
    permite(f"{nome} vê questões publicadas", u, "select id from public.questao")
    permite(f"{nome} vê a árvore", u, "select id from public.conteudo")
    permite(f"{nome} vê animada aprovada", u, "select 1 from public.resolucao where tipo = 'animada'")
    nega(f"{nome} não vê questão não publicada", u, "select id from public.questao where id = 'enem-2025-q103'")
    nega(f"{nome} não vê resolução de questão não publicada", u, "select 1 from public.resolucao where questao_id = 'enem-2025-q103'")
    nega(f"{nome} não vê animada não aprovada", u, "select 1 from public.resolucao where tipo = 'animada' and questao_id = 'unesp-2017-q79'")
    nega(f"{nome} não vê notas internas", u, "select 1 from public.questao_interna")
    nega(f"{nome} não vê o histórico de revisão", u, "select 1 from public.revisao")
    nega(f"{nome} não altera questão", u, "update public.questao set gabarito = 'A'")
    nega(f"{nome} não apaga questão", u, "delete from public.questao")
    nega(f"{nome} não aprova resolução", u, "update public.resolucao set situacao = 'aprovada'")
    nega(f"{nome} não cria conteúdo na árvore", u, "insert into public.conteudo values ('x', 'X', null, 0, 999)")
permite("administrador vê questão não publicada", adm, "select id from public.questao where id = 'enem-2025-q103'")
permite("administrador vê animada não aprovada", adm, "select 1 from public.resolucao where tipo = 'animada' and situacao = 'comentada'")
permite("administrador altera questão", adm, "update public.questao set gabarito = 'A' where id = 'enem-2025-q103'")
permite("administrador aprova", adm, "update public.resolucao set situacao = 'aprovada' where questao_id = 'unesp-2017-q79' and tipo = 'animada'")
como(adm, "update public.resolucao set situacao = 'aprovada' where questao_id = 'unesp-2017-q79' and tipo = 'animada'", gravar=True)
confere("a aprovação fica no histórico, com quem aprovou", c.execute("select autor from public.revisao where situacao = 'aprovada'").fetchall() == [(adm,)])

# ---------- listas ----------
l1 = como(p1, "insert into public.lista (titulo) values ('Prova 1') returning id", gravar=True)[0][0]
como(p1, "insert into public.lista_questao (lista_id, questao_id, ordem) select %s, id, 1 from public.questao where id = 'unesp-2017-q79'", (l1,), gravar=True)
permite("professor vê a própria lista", p1, "select 1 from public.lista")
for nome, u in (("aluno", None), ("outro professor", p2), ("administrador", adm), ("conta desativada", inativo)):
    nega(f"{nome} não vê lista alheia", u, "select 1 from public.lista")
    nega(f"{nome} não vê questões de lista alheia", u, "select 1 from public.lista_questao")
    nega(f"{nome} não mexe em lista alheia", u, "insert into public.lista_questao values (%s, 'unesp-2017-q79', 9)", (l1,))
nega("aluno não cria lista", None, "insert into public.lista (titulo) values ('x')")
nega("conta desativada não cria lista", inativo, "insert into public.lista (titulo) values ('x')")
nega("professor não cria lista em nome de outro", p1, "insert into public.lista (titulo, dono) values ('x', %s)", (p2,))
link = "11111111-2222-4333-8444-555555555555"
nega("lista sem link não abre", None, "select * from public.abrir_lista(null)")
como(p1, "update public.lista set link = %s where id = %s", (link, l1), gravar=True)
confere("aluno abre lista pelo link", como(None, "select * from public.abrir_lista(%s)", (link,)) == [("Prova 1", ["unesp-2017-q79"])])
nega("link errado não abre nada", None, "select * from public.abrir_lista(gen_random_uuid())")

uma = lambda u, sql, args=(): como(u, sql, args, gravar=True)[0][0]
l2 = uma(p1, "select public.salvar_lista(null, 'Prova 2', array['unesp-2017-q79', 'enem-2016-q46', 'unesp-2017-q79', 'nao-existe'])")
uma(p1, "select public.salvar_lista(%s, 'Prova 2b', array['enem-2016-q46', 'unesp-2017-q79'])", (l2,))
confere("salvar_lista guarda título, ordem e só questões que existem", como(p1, "select l.titulo, array_agg(q.questao_id order by q.ordem) from public.lista l join public.lista_questao q on q.lista_id = l.id where l.id = %s group by 1", (l2,)) == [("Prova 2b", ["enem-2016-q46", "unesp-2017-q79"])])
for nome, u in (("outro professor", p2), ("administrador", adm)):
    try: como(u, "select public.salvar_lista(%s, 'x', '{}')", (l2,)); confere(f"{nome} não salva por cima de lista alheia", False)
    except psycopg.errors.NoDataFound: confere(f"{nome} não salva por cima de lista alheia", True)
nega("aluno não salva lista", None, "select public.salvar_lista(null, 'x', '{}')")
nega("conta desativada não salva lista", inativo, "select public.salvar_lista(null, 'x', '{}')")

# ---------- usuários, convite pelo código e nova senha ----------
permite("administrador vê os usuários com e-mail", adm, "select email from public.listar_usuarios()")
nega("professor não vê e-mails", p1, "select email from public.listar_usuarios()")
nega("aluno não vê usuários pela função", None, "select email from public.listar_usuarios()")
k = uma(adm, "select public.criar_convite('novo@x.br', 'professor')")
confere("o código mostra o convite", como(None, "select * from public.conferir_convite(%s)", (k,)) == [("novo@x.br", "professor")])
nega("código errado não mostra nada", None, "select * from public.conferir_convite('x')")
nega("convite usado não aparece", None, "select * from public.conferir_convite(%s)", (k1,))
nega("professor não gera nova senha", p1, "select public.criar_troca_senha(%s)", (adm,))
nega("aluno não gera nova senha", None, "select public.criar_troca_senha(%s)", (adm,))
c.execute("insert into auth.sessions values (%s)", (p2,))
velho = uma(adm, "select public.criar_troca_senha(%s)", (p2,)); s1 = uma(adm, "select public.criar_troca_senha(%s)", (p2,))
nega("só o último código de senha vale", None, "select 1 where public.trocar_senha(%s, 'senha-nova-1') is not null", (velho,))
try: como(None, "select public.trocar_senha(%s, 'curta')", (s1,)); confere("senha curta é recusada", False)
except psycopg.errors.InvalidParameterValue: confere("senha curta é recusada", True)
confere("nova senha gravada, e sessões antigas encerradas", uma(None, "select public.trocar_senha(%s, 'senha-nova-1')", (s1,)) == "prof2@x.br"
        and c.execute("select encrypted_password = extensions.crypt('senha-nova-1', encrypted_password) from auth.users where id = %s", (p2,)).fetchone()[0]
        and not c.execute("select 1 from auth.sessions where user_id = %s", (p2,)).fetchall())
nega("código de senha não serve de novo", None, "select 1 where public.trocar_senha(%s, 'senha-nova-1') is not null", (s1,))
s1 = uma(adm, "select public.criar_troca_senha(%s)", (p2,)); c.execute("update private.troca_senha set vence_em = now() - interval '1 minute'")
nega("código de senha vencido não serve", None, "select 1 where public.trocar_senha(%s, 'senha-nova-1') is not null", (s1,))

# ---------- comentários ----------
como(p1, "insert into public.comentario (questao_id, texto) values ('unesp-2017-q79', 'Conferir o item.')", gravar=True)
permite("professor lê comentários", p2, "select 1 from public.comentario")
permite("administrador comenta", adm, "insert into public.comentario (questao_id, texto) values ('unesp-2017-q79', 'ok')")
for nome, u in (("aluno", None), ("conta desativada", inativo)):
    nega(f"{nome} não lê comentários", u, "select 1 from public.comentario")
    nega(f"{nome} não comenta", u, "insert into public.comentario (questao_id, texto) values ('unesp-2017-q79', 'x')")
nega("ninguém comenta em nome de outro", p1, "insert into public.comentario (questao_id, texto, autor) values ('unesp-2017-q79', 'x', %s)", (p2,))
nega("autor não edita comentário", p1, "update public.comentario set texto = 'x'")
nega("administrador não apaga comentário", adm, "delete from public.comentario")

# ---------- tudo com proteção ligada ----------
confere("toda tabela pública tem as regras de acesso ligadas", not c.execute(
    "select relname from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r' and not relrowsecurity").fetchall())
confere("aluno não tem permissão de escrita em tabela nenhuma", not c.execute(
    "select 1 from information_schema.role_table_grants where grantee = 'anon' and table_schema = 'public' and privilege_type <> 'SELECT'").fetchall())
funcs = {f for f, in c.execute("select p.proname from pg_proc p where pronamespace = 'public'::regnamespace and has_function_privilege('anon', p.oid, 'execute')")}
confere("aluno só executa as funções de pesquisa, a lista por link e as que pedem um código", funcs == {"explorar", "filtros", "abrir_lista", "conferir_convite", "trocar_senha"})

confere("o armazenamento de imagens foi criado, só para PNG", c.execute(
    "select public, allowed_mime_types from storage.buckets where id = 'imagens'").fetchall() == [(True, ["image/png"])])

# ---------- a pesquisa dá o mesmo que o site ----------
c.execute("update public.questao set publicada = true")
qs = [q for _, q in carregar_questoes()]
pais = dict(c.execute("select id, pai from public.conteudo"))
def niveis(t):
    s = set()
    while t: s.add(t); t = pais[t]
    return s
acima = {q["id"]: set().union(*(niveis(t) for t in q["topicos"])) for q in qs}
nos = sorted(set().union(*acima.values())); bancas = sorted({q["banca"] for q in qs}); anos = sorted({q["ano"] for q in qs})
rnd = random.Random(1); ruins = 0; vazios = 0
for _ in range(1000):
    pega = lambda l, n: rnd.sample(l, rnd.choice(range(n + 1)))
    e, ou, nao, b, a, t = pega(nos, 1), pega(nos, 3), pega(nos, 2), pega(bancas, 2), pega(anos, 4), pega(["objetiva", "discursiva"], 1)
    base = [q for q in qs if (not b or q["banca"] in b) and (not a or q["ano"] in a) and (not t or q.get("tipo", "objetiva") in t) and set(e) <= acima[q["id"]]]
    tem_ou = lambda q: not ou or bool(set(ou) & acima[q["id"]])
    tirou = lambda q: set(nao) & acima[q["id"]]
    conta = lambda l: dict(Counter(x for q in l for x in acima[q["id"]]))
    certo = [q for q in base if tem_ou(q) and not tirou(q)]; ids = {q["id"] for q in certo}; vazios += not ids
    r = como(None, "select public.explorar(%s, %s, %s, %s, %s, %s, p_tam => 200)", (e, ou, nao, b, a, t))[0][0]
    igual = (r["total"] == len(ids) and len(r["ids"]) == min(200, len(ids)) and set(r["ids"]) <= ids and r["geral"] == conta(certo)
             and (r["sem_ou"] == conta(q for q in base if not tirou(q)) if ou else r["sem_ou"] is None)
             and all(r["nao"].get(x, 0) == sum(tem_ou(q) and tirou(q) == {x} for q in base) for x in nao))
    if ids:   # abrir numa questão do meio e andar pelo resultado dá sempre a mesma ordem
        alvo = rnd.choice(sorted(ids))
        m = como(None, "select public.explorar(%s, %s, %s, %s, %s, %s, p_id => %s, p_tam => 7, p_contagens => false)", (e, ou, nao, b, a, t, alvo))[0][0]
        igual = igual and m["ids"][m["pos"] - m["inicio"]] == alvo and "geral" not in m and (m["pos"] > 200 or r["ids"][m["pos"] - 1] == alvo)
    ruins += not igual
confere(f"1000 pesquisas sorteadas iguais às do site ({1000 - vazios} com resultado)", not ruins)

f = como(None, "select public.filtros()")[0][0]
confere("os filtros trazem as bancas, os anos e os tipos que existem", f == {"total": len(qs), "bancas": bancas, "anos": anos, "tipos": ["discursiva", "objetiva"]})

print(f"\n{feitos} conferências, {len(falhas)} falha(s).")
sys.exit(bool(falhas))
