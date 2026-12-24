r"""Resoluções comentadas tiradas das resoluções animadas aprovadas (docs/CRITERIOS.md, "Resolução").

  python -m pipeline comentadas gerar     [filtro]   grava `resolucao` e `desenhos` nas questões e os PNG
  python -m pipeline comentadas verificar [filtro]   acusa a comentada que não bate mais com o roteiro

O texto e as equações são os do roteiro em data/animacoes/. Em data/comentadas/<id>.json fica só o que o
roteiro não diz: quais desenhos entram e as raras trocas de texto. Método e tela contam a partir de 1:

  {"id": "...",
   "desenhos": [{"metodo": 1, "tela": 2, "legenda": "...", "mostrar": ["..."], "sem": ["..."]}],
                 mostrar (opcional): elementos da cena, se não forem os da tela; sem (opcional): textos da cena a omitir;
                 sem_partes (opcional): {"elemento": [formas a omitir, a partir de 1]}; quadro (opcional): true corta no quadro da cena
   "trocas":   [{"metodo": 2, "tela": 1, "blocos": [...]}],                        blocos no lugar dos da tela
   "textos":   [{"de": "...", "para": "..."}]}

Marcação de `resolucao` (uma por linha): "# " método ou item, "## " subtítulo, "> " citação,
"\[...\]" equação em linha própria, "[[desenho N]]"; \cancel{...} risca o termo cancelado.

Os desenhos são feitos pelo próprio app (CENAS, em app/index.html), num navegador sem tela:
pip install playwright e um Chrome (variável CHROME, padrão /usr/bin/google-chrome).
"""
import json
import os
import re
from datetime import datetime, timezone

from . import animacoes
from .comum import DADOS, RAIZ, carregar_questoes, salvar_questao, tipo_questao

COMENTADAS = DADOS / "comentadas"
DESENHOS = DADOS / "desenhos"
ESCALA_TELA = 0.8   # px na página por unidade da cena
ESCALA_PNG = 2.5    # px do PNG por px na página


def config(id_: str) -> dict | None:
    f = COMENTADAS / f"{id_}.json"
    return json.loads(f.read_text(encoding="utf-8")) if f.exists() else None


def _sem_marcas(tex: str, riscar: set) -> str:
    r"""\marca{id}{X} -> \cancel{X} se o termo é cancelado na equação seguinte; senão, X."""
    while (i := tex.find("\\marca{")) >= 0:
        j = tex.index("}", i); id_ = tex[i + 7:j]
        k, prof = j + 1, 0
        while True:
            prof += {"{": 1, "}": -1}.get(tex[k], 0); k += 1
            if not prof: break
        dentro = tex[j + 2:k - 1]
        tex = tex[:i] + (f"\\cancel{{{dentro}}}" if id_ in riscar else dentro) + tex[k:]
    return tex


def montar(rot: dict, conf: dict, q: dict) -> tuple[str, list]:
    """Texto da resolução e lista de desenhos ({arquivo, legenda, mostrar})."""
    disc = tipo_questao(q) == "discursiva"
    trocas = {(t["metodo"], t["tela"]): t["blocos"] for t in conf.get("trocas", [])}
    pedidos = {(d["metodo"], d["tela"]): d for d in conf.get("desenhos", [])}
    partes, desenhos, usados, ultima_alt = [], [], set(), None
    varios = len(rot["metodos"]) > 1
    telas = [(0, i, t) for i, t in enumerate(rot.get("abertura", []), 1)]
    for m, met in enumerate(rot["metodos"], 1):
        telas += [(m, i, t) for i, t in enumerate(met["telas"], 1)]
    for m, i, t in telas:
        blocos = trocas.get((m, i), t["blocos"]); usados.add((m, i))
        if varios and m and i == 1: partes.append(f"# Método {m}: {rot['metodos'][m - 1]['nome']}")
        titulo = t.get("titulo", "")
        if m == 0:   # abertura ("Há dois caminhos: ..."): sem título e sem a frase que manda escolher uma aba
            titulo = ""; blocos = [b for b in blocos if not b.get("html", "").startswith("Escolha um método nas abas")]
        if disc:
            partes += [f"# Item {b['letra']}" for b in blocos if b["t"] == "alternativa"]
            titulo = re.sub(r"^Item [a-z]: ", "", titulo); titulo = titulo[:1].upper() + titulo[1:]
        # tela que abre com uma afirmação: o texto dela faz as vezes de título; se a afirmação continua na tela
        # seguinte, não se repete, e a tela volta a ter título
        alt = next((b for b in blocos if b["t"] == "alternativa"), None)
        nova = alt is not None and alt != ultima_alt
        if titulo and not (nova and any(b["t"] == "veredito" for b in blocos)): partes.append(f"## {titulo}")
        if d := pedidos.get((m, i)):
            desenhos.append({"arquivo": f"{rot['id']}-{len(desenhos) + 1}.png", "legenda": d["legenda"],
                             "mostrar": d.get("mostrar") or t["cena"]["mostrar"], "sem": d.get("sem", []),
                             "sem_partes": d.get("sem_partes", {}), "quadro": d.get("quadro", False)})
        marca = f"[[desenho {len(desenhos)}]]" if d else None   # logo depois do título ou, se houver, da afirmação julgada
        if marca and not (nova and not disc): partes.append(marca)
        for j, b in enumerate(blocos):
            if b["t"] == "texto": partes.append(b["html"])
            elif b["t"] == "eq":
                prox = next((x for x in blocos[j + 1:] if x["t"] == "eq"), {})
                partes.append(f"\\[{_sem_marcas(b['tex'], set(prox.get('cancelar', [])))}\\]")
            elif b["t"] == "alternativa":
                if not disc and nova:
                    afirma = "figura desta alternativa" if "(esquema da figura desta alternativa)" in b["html"] else b["html"]
                    partes.append(f"<b>({b['letra']})</b> {afirma}")
                    if marca: partes.append(marca); marca = None
                ultima_alt = b
            elif b["t"] == "veredito": partes.append(f"<b>{'Verdadeira' if b['ok'] else 'Falsa'}.</b> {b['html']}")
            elif b["t"] == "citacao": partes.append(f"> {b['html']}")
            elif b["t"] == "gabarito": partes.append(f"<b>Gabarito: {b['letra'].upper()}</b>")
            elif b["t"] != "fim": raise SystemExit(f"{rot['id']}: bloco desconhecido {b['t']}")
    sobra = (set(trocas) | set(pedidos)) - usados
    if sobra: raise SystemExit(f"{rot['id']}: tela inexistente em data/comentadas: {sorted(sobra)}")
    texto = "\n".join(partes)
    for s in conf.get("textos", []):
        if texto.count(s["de"]) != 1: raise SystemExit(f"{rot['id']}: o trecho a trocar não aparece uma única vez: {s['de']}")
        texto = texto.replace(s["de"], s["para"])
    return texto, desenhos


def conferir(q: dict) -> list[str]:
    """Erros da comentada de uma questão que tem configuração (usado também por `verificar`)."""
    conf = config(q["id"])
    if conf is None: return []
    f = animacoes.ANIMACOES / f"{q['id']}.json"
    if not f.exists(): return ["comentada: não há roteiro da resolução animada"]
    texto, des = montar(json.loads(f.read_text(encoding="utf-8")), conf, q)
    e = []
    if texto != q.get("resolucao"): e.append("comentada diferente do roteiro: rode python -m pipeline comentadas gerar")
    if [(d["arquivo"], d["legenda"]) for d in des] != [(d["arquivo"], d["legenda"]) for d in q.get("desenhos", [])]:
        e.append("desenhos diferentes da configuração: rode python -m pipeline comentadas gerar")
    return e


_JS = r"""({rot, mostrar, sem, sem_partes, quadro}) => {
  document.documentElement.dataset.theme = "light"; document.body.replaceChildren(); document.body.style.background = "#fff";
  const w = document.createElement("div"); w.className = "ap"; w.style.cssText = "position:static;display:block;max-width:none;max-height:none;overflow:visible;border:0;box-shadow:none;background:#fff"; document.body.append(w);
  const s = S("svg", {}, w); s.style.cssText = "display:block;background:#fff;font-family:var(--f-display)";
  const c = CENAS[rot.cena.modelo](s, rot.cena.parametros || {});
  const falta = mostrar.filter(k => !c.el[k]); if (falta.length) throw new Error("elemento inexistente: " + falta);
  Object.entries(c.el).forEach(([k, n]) => { if (mostrar.includes(k)) n.removeAttribute("class"); else n.remove(); });
  Object.entries(sem_partes).forEach(([k, is]) => { let e = c.el[k]; while (e.children.length === 1) e = e.children[0]; const ns = is.map(i => e.children[i - 1]); if (ns.some(n => !n)) throw new Error("parte inexistente: " + k); ns.forEach(n => n.remove()); });
  sem.forEach(x => { const t = [...s.querySelectorAll("text")].filter(n => n.textContent === x); if (!t.length) throw new Error("texto inexistente: " + x);
    t.forEach(n => (n.previousElementSibling && n.previousElementSibling.tagName === "rect" && n.parentNode.children.length === 2 ? n.parentNode : n).remove()); });   // rótulo: sai com a caixa
  s.querySelectorAll("text").forEach(t => { if (["#ffffff", "rgb(255, 255, 255)", "var(--paper)"].includes(t.style.fill)) t.style.stroke = "none"; });   // texto branco: o contorno branco o borraria
  const v = s.viewBox.baseVal, qd = [v.x, v.y, v.x + v.width, v.y + v.height];
  let b = s.getBBox(); const m = 10;
  if (quadro) { const x = Math.max(b.x, qd[0]), y = Math.max(b.y, qd[1]); b = { x, y, width: Math.min(b.x + b.width, qd[2]) - x, height: Math.min(b.y + b.height, qd[3]) - y }; }
  const L = b.width + 2 * m, A = b.height + 2 * m;
  s.setAttribute("viewBox", [b.x - m, b.y - m, L, A].join(" "));
  const lp = Math.round(L * ESC), ap = Math.round(A * ESC); s.style.width = lp + "px"; s.style.height = ap + "px"; s.id = "desenho";
  return [lp, ap];
}"""


def _desenhar(lista: list) -> None:
    """lista: (roteiro, desenho); grava o PNG e acrescenta largura e altura (px na página)."""
    from playwright.sync_api import sync_playwright
    app = (RAIZ / "app" / "index.html").read_text(encoding="utf-8")
    DESENHOS.mkdir(exist_ok=True)
    with sync_playwright() as p:
        nav = p.chromium.launch(executable_path=os.environ.get("CHROME", "/usr/bin/google-chrome"), args=["--no-sandbox"])
        pg = nav.new_page(viewport={"width": 900, "height": 900}, device_scale_factor=ESCALA_PNG)
        pg.route("**/*", lambda r: r.fulfill(body=app, content_type="text/html; charset=utf-8") if r.request.url == "http://app.local/" else r.abort())
        pg.goto("http://app.local/", wait_until="domcontentloaded"); pg.wait_for_timeout(500)
        for rot, d in lista:
            d["largura"], d["altura"] = pg.evaluate(_JS.replace("ESC", str(ESCALA_TELA)), {"rot": rot, "mostrar": d["mostrar"], "sem": d["sem"], "sem_partes": d["sem_partes"], "quadro": d["quadro"]})
            pg.locator("#desenho").screenshot(path=str(DESENHOS / d["arquivo"]))
        nav.close()


def gerar(filtro: str | None = None):
    feitas, lista = [], []
    for _, q in carregar_questoes(filtro):
        conf = config(q["id"])
        if conf is None: continue
        rot = json.loads((animacoes.ANIMACOES / f"{q['id']}.json").read_text(encoding="utf-8"))
        if animacoes.estado_revisao(rot) != "aprovada":
            print(f"pulada (resolução animada não aprovada): {q['id']}"); continue
        texto, des = montar(rot, conf, q)
        for velho in q.get("desenhos", []): (DESENHOS / velho["arquivo"]).unlink(missing_ok=True)
        lista += [(rot, d) for d in des]; feitas.append((q, texto, des))
    if lista: _desenhar(lista)
    agora = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%S.000Z")
    for q, texto, des in feitas:
        novos = [{k: d[k] for k in ("arquivo", "legenda", "largura", "altura")} for d in des]
        if q["resolucao"] != texto or q.get("desenhos", []) != novos: q["atualizadoEm"] = agora
        nova = {}
        for k, v in q.items():   # `desenhos` logo depois de `resolucao`
            if k == "desenhos": continue
            nova[k] = texto if k == "resolucao" else v
            if k == "resolucao" and novos: nova["desenhos"] = novos
        salvar_questao(nova)
        print(f"{q['id']}: {len(novos)} desenho(s)")
    print(f"{len(feitas)} resoluções comentadas geradas, {len(lista)} desenhos.")


def executar(acao: str, filtro: str | None = None):
    if acao == "gerar": gerar(filtro); return
    n = tot = 0
    for _, q in carregar_questoes(filtro):
        if config(q["id"]) is None: continue
        tot += 1
        for e in conferir(q): print(f"ERRO {q['id']}: {e}"); n += 1
    print(f"{tot} comentadas conferidas com o roteiro: {n} erro(s).")
    if n: raise SystemExit(1)
