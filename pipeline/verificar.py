r"""Etapa 8: verificações automáticas (rodar antes de marcar 'revisado' e antes de publicar).

Estrutura (sempre): campos obrigatórios, status válido, gabarito, tópicos existentes na
taxonomia, número de [[figura N]] == número de arquivos e arquivos presentes.
Fidelidade (quando o PDF da prova está em fontes/; se a prova estiver marcada com
camadaTexto = "ocr" no manifesto, compara com fontes/<arquivo>.ocr.txt): toda palavra (3+ letras) e todo
número do enunciado precisam existir no texto do PDF. Divergências comuns e legítimas:
quebras de linha com hífen, subscritos colados ("max", "eia"), URLs quebradas. Cada uma
precisa ser olhada; quando legítima, registre-a na própria questão em
revisao.divergenciasAceitas (com o motivo em revisao.notas) para não reaparecer.

Fórmulas: trechos entre \( e \) são LaTeX (subconjunto desenhado pelo app e convertido em
equação do Word). Confere-se que os delimitadores e as chaves fecham e que só há comandos
aceitos (LATEX_CMDS, que precisa bater com o analisador parseTex de app/index.html). Para a
fidelidade, a fórmula é "desmontada" em texto simples antes da comparação com o PDF.
"""
import re
import subprocess
from functools import lru_cache

from .comum import FIG_RE, FIGURAS, RAIZ, STATUS, TIPOS, carregar_questoes, chave_prova, fonte_da_prova, ids_topicos, nos_taxonomia, tipo_questao

MATH_RE = re.compile(r"\\\((.+?)\\\)")
EQ_RE = re.compile(r"(?m)^\\\[(.+)\\\]$")          # equação em linha própria (só na resolução)
DES_RE = re.compile(r"(?m)^\[\[desenho (\d+)\]\]$")
LATEX_CMDS = {
    # estrutura
    "frac", "dfrac", "tfrac", "sqrt", "vec", "marca", "cancel", "overrightarrow", "boldsymbol", "text", "mathrm", "mathbf", "textrm", "left", "right",
    # letras gregas e símbolos
    "alpha", "beta", "gamma", "delta", "epsilon", "varepsilon", "zeta", "eta", "theta", "iota", "kappa", "lambda",
    "mu", "nu", "xi", "pi", "rho", "sigma", "tau", "phi", "varphi", "chi", "psi", "omega",
    "Gamma", "Delta", "Theta", "Lambda", "Pi", "Sigma", "Phi", "Psi", "Omega", "ell",
    # operadores e relações
    "cdot", "times", "div", "pm", "mp", "approx", "neq", "ne", "leq", "le", "geq", "ge", "Rightarrow", "rightarrow", "to",
    "Leftrightarrow", "propto", "infty", "circ", "sim", "equiv", "parallel", "perp", "ldots", "cdots",
    # funções e espaços
    "sen", "sin", "cos", "tg", "tan", "log", "ln", "quad",
}
LATEX_SIMBOLOS = {",", ";", " ", "!", "%", "{", "}", "|"}


def checar_latex(texto: str, campo: str) -> list:
    """Erros de fórmula: delimitador sem par, chave sem par, comando fora do subconjunto."""
    erros = []
    sem_math = MATH_RE.sub(" ", texto)
    if "\\(" in sem_math or "\\)" in sem_math:
        erros.append(f"{campo}: \\( sem \\) correspondente")
    for tex in MATH_RE.findall(texto):
        limpo = re.sub(r"\\[{}]", "", tex); prof = 0
        for ch in limpo:
            prof += {"{": 1, "}": -1}.get(ch, 0)
            if prof < 0: break
        if prof: erros.append(f"{campo}: chaves sem par em \\({tex}\\)")
        for cmd in re.findall(r"\\([a-zA-Z]+|.)", tex):
            if cmd not in LATEX_CMDS and cmd not in LATEX_SIMBOLOS:
                erros.append(f"{campo}: comando não suportado \\{cmd} em \\({tex}\\)")
    return erros


def desmontar_latex(texto: str) -> str:
    """Fórmula -> texto simples, para comparar com o PDF (\\frac{2h}{t^2} -> 2h t 2)."""
    def plano(m):
        t = m.group(1)
        t = re.sub(r"\\[,;! ]", "", t)                 # espaços finos (54\\,000 -> 54000)
        t = re.sub(r"\\[a-zA-Z]+", " ", t)             # comandos
        return " " + re.sub(r"[{}^_\[\]]", " ", t) + " "
    return MATH_RE.sub(plano, texto)


OBRIG = ["id", "banca", "ano", "numero", "fonte", "enunciado", "figuras", "gabarito", "resolucao", "topicos", "status"]


@lru_cache(maxsize=None)
def _texto_pdf(chave: str):
    try:
        pdf = RAIZ / fonte_da_prova(chave)["arquivoLocal"]
    except SystemExit:
        return None
    if not pdf.exists():
        return None
    if fonte_da_prova(chave).get("camadaTexto") == "ocr":
        ocr = pdf.with_suffix(".ocr.txt")   # gerado por: python -m pipeline ocr <prova>
        if not ocr.exists():
            return None
        t = ocr.read_text(encoding="utf-8")
    else:
        t = subprocess.run(["pdftotext", str(pdf), "-"], capture_output=True, text=True).stdout
    t = re.sub(r"­\s*\n", "", t); t = re.sub(r"-\n", "-", t)
    palavras = set(re.findall(r"[A-Za-zÀ-ÿ']+", t))
    palavras |= {p for w in re.findall(r"[A-Za-zÀ-ÿ']+(?:-[A-Za-zÀ-ÿ']+)+", t) for p in w.split("-")}
    return palavras, re.sub(r"\s+", "", t)


def checar(q: dict, topicos: set) -> tuple[list, list]:
    erros, avisos = [], []
    for c in OBRIG:
        if c not in q: erros.append(f"campo ausente: {c}")
    if q.get("status") not in STATUS: erros.append(f"status inválido: {q.get('status')}")
    final = q.get("status") in ("revisado", "publicado")
    tipo = tipo_questao(q)
    if tipo not in TIPOS: erros.append(f"tipo inválido: {q.get('tipo')}")
    if tipo == "discursiva":
        resp = q.get("respostas", [])
        if q.get("gabarito"): erros.append("discursiva não tem gabarito A–E (use respostas)")
        itens = [r.get("item", "") for r in resp]
        if len(set(itens)) != len(itens): erros.append("respostas com item repetido")
        if any(not str(r.get("texto", "")).strip() for r in resp): erros.append("resposta vazia")
        for it in itens:
            if it and not re.search(rf"(?m)^{it}\)", q.get("enunciado", "")): erros.append(f"item {it}) das respostas não aparece no enunciado")
        if any(re.search(r"</?(?!(?:i|b|u|sub|sup)>)[a-z]+[^>]*>", r.get("texto", "")) for r in resp):
            erros.append("marcação HTML não permitida nas respostas")
    elif "respostas" in q:
        erros.append("questão objetiva não tem respostas (use gabarito)")
    if final:
        if tipo == "objetiva" and q.get("gabarito") not in list("ABCDE"): erros.append("gabarito deve ser A–E")
        if tipo == "discursiva" and not q.get("respostas"): erros.append("discursiva sem respostas")
        if not q.get("resolucao", "").strip(): erros.append("resolução vazia")
        if not q.get("topicos"): erros.append("sem tópicos")
        if "_notas" in q: avisos.append("campo _notas ainda presente (apague ao revisar)")
    for t in q.get("topicos", []):
        if t not in topicos: erros.append(f"conteúdo inexistente em data/taxonomia.json: {t}")
    if len(set(q.get("topicos", []))) != len(q.get("topicos", [])): erros.append("conteúdo repetido em topicos")
    marcas = sorted({int(m) for m in FIG_RE.findall(q.get("enunciado", ""))})
    if marcas != list(range(1, len(q.get("figuras", [])) + 1)):
        erros.append(f"marcas [[figura N]] {marcas} não batem com {len(q.get('figuras', []))} arquivo(s)")
    for f in q.get("figuras", []):
        if not (FIGURAS / f).exists(): erros.append(f"figura ausente: data/figuras/{f}")
    if re.search(r"</?(?!(?:i|b|u|sub|sup)>)[a-z]+[^>]*>", q.get("enunciado", "")):
        erros.append("marcação HTML não permitida no enunciado (use só i, b, u, sub, sup)")
    # O app escapa o texto antes de exibir: entidade HTML (&lt;) apareceria escrita na tela. Use o caractere (<).
    for campo in ("enunciado", "resolucao"):
        ent = re.findall(r"&(?:lt|gt|amp|quot|nbsp);", q.get(campo, ""))
        if ent: erros.append(f"{campo}: entidade HTML {ent[0]} aparece escrita no app; use o próprio caractere")
    for r in q.get("respostas", []):
        if re.search(r"&(?:lt|gt|amp|quot|nbsp);", str(r.get("texto", ""))): erros.append("respostas: entidade HTML aparece escrita no app; use o próprio caractere")
    erros += checar_latex(q.get("enunciado", ""), "enunciado")
    res = q.get("resolucao", "")
    erros += checar_latex(EQ_RE.sub(r"\\(\1\\)", res), "resolução")
    if re.search(r"\\[\[\]]", EQ_RE.sub(" ", res)): erros.append("resolução: equação \\[...\\] precisa ocupar a linha inteira")
    des = q.get("desenhos", [])
    if [int(n) for n in DES_RE.findall(res)] != list(range(1, len(des) + 1)): erros.append(f"marcas [[desenho N]] não batem com {len(des)} desenho(s)")
    if len(re.findall(r"\[\[", EQ_RE.sub(" ", res))) != len(des): erros.append("resolução: marca [[...]] desconhecida ou fora de linha própria")
    from . import comentadas   # importado aqui: comentadas depende de animacoes, que depende deste módulo
    for d in des:
        if not (comentadas.DESENHOS / d["arquivo"]).exists(): erros.append(f"desenho ausente: data/desenhos/{d['arquivo']}")
    erros += comentadas.conferir(q)
    for r in q.get("respostas", []):
        erros += checar_latex(str(r.get("texto", "")), f"resposta {r.get('item', '')}".strip())
    # fidelidade ao PDF
    pdf = _texto_pdf(chave_prova(q["banca"], q["ano"], q.get("versao", ""), q.get("edicao", "")))
    if pdf is None:
        avisos.append("PDF da prova ausente em fontes/: fidelidade não conferida")
    else:
        palavras, compacto = pdf
        limpo = re.sub(r"<[^>]+>|\[\[figura \d+\]\]", " ", desmontar_latex(q.get("enunciado", "")))
        aceitos = set(q.get("revisao", {}).get("divergenciasAceitas", []))
        faltam = sorted({w for w in re.findall(r"[A-Za-zÀ-ÿ']{3,}", limpo) if w not in palavras} - aceitos)
        nums = sorted({n for n in re.findall(r"\d+(?:[.,]\d+)*", limpo) if n not in compacto} - aceitos)
        if faltam: avisos.append(f"palavras não encontradas no PDF: {faltam}")
        if nums: avisos.append(f"números não encontrados no PDF: {nums}")
    return erros, avisos


def executar(filtro: str | None = None, estrito: bool = False):
    topicos = ids_topicos(); n_err = n_av = 0; total = 0
    vistos = set()
    for n, pai, _ in nos_taxonomia():
        if n["id"] in vistos: print(f"  ERRO   taxonomia.json: id repetido: {n['id']}"); n_err += 1
        if pai and not n["id"].startswith(pai + "."): print(f"  ERRO   taxonomia.json: {n['id']} não começa pelo id do nó de cima ({pai})"); n_err += 1
        vistos.add(n["id"])
    for f, q in carregar_questoes(filtro):
        total += 1
        erros, avisos = checar(q, topicos)
        if erros or avisos:
            print(f"\n{f.relative_to(RAIZ)}  [{q.get('status')}]")
            for e in erros: print("  ERRO  ", e)
            for a in avisos: print("  aviso ", a)
        n_err += len(erros); n_av += len(avisos)
    print(f"\n{total} questões verificadas: {n_err} erro(s), {n_av} aviso(s).")
    if n_err or (estrito and n_av):
        raise SystemExit(1)
