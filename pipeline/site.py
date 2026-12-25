"""Gera a página do app, para qualquer hospedagem de arquivos.

  python -m pipeline site [pasta]     (padrão: site/)

Copia o app e grava nele o endereço do projeto e a chave pública do Supabase (banco/projeto.json). Questões, resoluções e
imagens não vão junto: a página as busca no banco, que precisa estar atualizado ("banco migrar", "carregar" e "imagens").
A pasta gerada fica fora do git; o GitHub Actions (.github/workflows/pages.yml) atualiza o banco e publica a página
a cada envio ao ramo main.

  python -m pipeline site <pasta> --revisao

Versão para o artefato do Claude, que tem banco próprio: grava também animacoes.json (todos os roteiros, não só os aprovados)
e classificacao.json (árvore de conteúdos e classificação de cada questão).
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


def executar(destino: str = "site", revisao: bool = False):
    out = RAIZ / destino
    if out.exists(): shutil.rmtree(out)
    out.mkdir(parents=True)
    app = (RAIZ / "app" / "index.html").read_text(encoding="utf-8")
    if not app.lstrip().lower().startswith("<!doctype"):
        # Desde a v2.8.1 app/index.html já é um documento completo; este ramo só vale para versões
        # antigas, que eram só o corpo e precisavam do esqueleto e da codificação UTF-8 declarada.
        app = (CABECALHO + app + "\n</body></html>\n")
    if revisao:
        ids = {q["id"] for _, q in carregar_questoes() if q["status"] in ("revisado", "publicado")}
        anims = {a["id"]: animacoes.documento_app(a) for a in animacoes.carregar() if a["status"] in ("revisado", "publicado") and a["id"] in ids}
        (out / "animacoes.json").write_text(json.dumps(anims, ensure_ascii=False), encoding="utf-8")
        (out / "classificacao.json").write_text(json.dumps(classificacao.documento_app(), ensure_ascii=False), encoding="utf-8")
        print(f"App de revisão: {len(anims)} animações.")
    else:
        p = json.loads((RAIZ / "banco" / "projeto.json").read_text(encoding="utf-8")); vazio = '<meta name="banco" content="">'
        if not p["url"].startswith("https://") and not p["url"].startswith("http://127.0.0.1"): raise SystemExit("banco/projeto.json está sem o endereço do projeto no Supabase.")
        if not p["chave"].startswith("sb_publishable_"): raise SystemExit("Em banco/projeto.json só pode entrar a chave pública, que começa com sb_publishable_.")
        if vazio not in app: raise SystemExit("app/index.html está sem a linha " + vazio)
        app = app.replace(vazio, f'<meta name="banco" content="{p["url"].rstrip("/")} {p["chave"]}">')
        shutil.copy(RAIZ / "app" / "conta.js", out / "conta.js")   # contas de professores: só no site
    (out / "index.html").write_text(app, encoding="utf-8")
    shutil.copy(RAIZ / "app" / "exportar.js", out / "exportar.js")   # formatos da lista (.docx, .odt, .pdf)
    if (RAIZ / "app" / "fontes").exists():
        shutil.copytree(RAIZ / "app" / "fontes", out / "fontes")  # fonte matemática das resoluções animadas e fontes do PDF da lista
    (out / ".nojekyll").write_text("")
    print(f"Página gerada em {out}. Teste local: python -m http.server -d {destino}")
