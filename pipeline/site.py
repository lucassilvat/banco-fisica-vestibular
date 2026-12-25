"""Gera o site estático do app (para GitHub Pages ou qualquer hospedagem de arquivos).

  python -m pipeline site [pasta]     (padrão: site/)

Copia app/index.html, grava questoes.json, classificacao.json (árvore de conteúdos e
classificação de cada questão), animacoes.json (roteiros das resoluções animadas) (só questões revisadas/publicadas, no mesmo
formato do banco do app, com as figuras pelo nome do arquivo). O app detecta que está fora do Claude e lê esses arquivos.
Figuras e desenhos não vão junto: o site os lê do Supabase, no projeto de banco/projeto.json ("banco imagens" os envia).
A pasta gerada fica fora do git; o GitHub Actions (.github/workflows/pages.yml) a
gera a cada envio ao ramo main e publica no GitHub Pages.
"""
import json
import shutil
from pathlib import Path

from . import animacoes, classificacao
from .comum import RAIZ, carregar_questoes


CABECALHO = (
    '<!doctype html>\n<html lang="pt-BR"><head><meta charset="utf-8">'
    '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'
    '<meta name="description" content="Questões de Física de vestibulares, transcritas das provas oficiais, com resolução comentada.">'
    '<style>:root{box-sizing:border-box}body{margin:0;padding:0}img{max-width:100%}'
    '[hidden]:not([hidden=until-found i]){display:none!important}</style></head><body>\n'
)


def documento_site(q: dict) -> dict:
    d = {k: q[k] for k in ("id", "banca", "ano", "numero", "fase", "enunciado", "gabarito", "resolucao", "topicos") if k in q}
    if q.get("versao"): d["versao"] = q["versao"]
    if q.get("tipo") == "discursiva":
        d["tipo"] = "discursiva"; d["respostas"] = q.get("respostas", [])
    if q.get("desenhos"): d["desenhos"] = q["desenhos"]
    d["origem"] = q["fonte"]["descricao"]
    d["figuras"] = list(q["figuras"])
    return d


def executar(destino: str = "site", revisao: bool = False):
    out = RAIZ / destino
    if out.exists(): shutil.rmtree(out)
    out.mkdir(parents=True)
    qs = [q for _, q in carregar_questoes() if q["status"] in ("revisado", "publicado")]
    (out / "questoes.json").write_text(json.dumps([documento_site(q) for q in qs], ensure_ascii=False), encoding="utf-8")
    ids = {q["id"] for q in qs}
    anims = {a["id"]: animacoes.documento_app(a) for a in animacoes.carregar()
             if a["status"] in ("revisado", "publicado") and a["id"] in ids
             and (revisao or animacoes.estado_revisao(a) == "aprovada")}
    (out / "animacoes.json").write_text(json.dumps(anims, ensure_ascii=False), encoding="utf-8")
    (out / "classificacao.json").write_text(json.dumps(classificacao.documento_app(), ensure_ascii=False), encoding="utf-8")
    app = (RAIZ / "app" / "index.html").read_text(encoding="utf-8")
    if not app.lstrip().lower().startswith("<!doctype"):
        # Desde a v2.8.1 app/index.html já é um documento completo; este ramo só vale para versões
        # antigas, que eram só o corpo e precisavam do esqueleto e da codificação UTF-8 declarada.
        app = (CABECALHO + app + "\n</body></html>\n")
    projeto = json.loads((RAIZ / "banco" / "projeto.json").read_text(encoding="utf-8"))["url"].rstrip("/")
    vazio = '<meta name="imagens" content="">'
    if not projeto: raise SystemExit("banco/projeto.json está sem o endereço do projeto no Supabase.")
    if vazio not in app: raise SystemExit("app/index.html está sem a linha " + vazio)
    app = app.replace(vazio, f'<meta name="imagens" content="{projeto}/storage/v1/object/public/imagens/">')
    (out / "index.html").write_text(app, encoding="utf-8")
    shutil.copy(RAIZ / "app" / "exportar.js", out / "exportar.js")   # formatos da lista (.docx, .odt, .pdf)
    if (RAIZ / "app" / "fontes").exists():
        shutil.copytree(RAIZ / "app" / "fontes", out / "fontes")  # fonte matemática das resoluções animadas e fontes do PDF da lista
    (out / ".nojekyll").write_text("")
    print(f"Animações no site: {len(anims)} ({'todas, para revisão' if revisao else 'só as aprovadas'}).")
    print(f"Site gerado em {out}: {len(qs)} questões, imagens em {projeto}. Teste local: python -m http.server -d {destino}")
