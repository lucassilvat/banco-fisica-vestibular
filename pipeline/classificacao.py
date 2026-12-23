"""Classificação das questões pela árvore de conteúdos (data/taxonomia.json).

  importar <classificacao> [<classificadores>]
      Leva para o repositório o que o Lucas mudou no app de revisão: a coleção "classificacao" (um documento por
      questão, {topicos}) e a coleção "classificadores" (nós criados por ele, {nome, pai}; o id do documento é o
      id do nó). Os arquivos são os exportados do banco do app (lista de {id, data}, um por linha, ou {id: data}).
  resumo
      Mostra a árvore com o número de questões em cada nó (contando o que está abaixo dele).

A questão guarda em "topicos" só o nível mais baixo de cada ramo; os níveis de cima saem da árvore.
"""
import json
from collections import Counter
from pathlib import Path

from .comum import DADOS, carregar_questoes, nos_taxonomia, salvar_questao, taxonomia

ARQ = DADOS / "taxonomia.json"


def documento_app() -> dict:
    """classificacao.json, lido pelo app e pelo site: a árvore e os conteúdos de cada questão."""
    return {"arvore": taxonomia()["arvore"],
            "questoes": {q["id"]: q["topicos"] for _, q in carregar_questoes() if q["status"] in ("revisado", "publicado")}}


def _ler(arquivo: str) -> dict:
    txt = Path(arquivo).read_text(encoding="utf-8").strip()
    if not txt: return {}
    try:
        bruto = json.loads(txt)
    except json.JSONDecodeError:
        bruto = [json.loads(l) for l in txt.splitlines() if l.strip()]
    if isinstance(bruto, dict):
        bruto = [bruto] if "data" in bruto and "id" in bruto else [{"id": k, "data": v} for k, v in bruto.items()]
    return {d["id"]: d["data"] for d in bruto}


def importar(classificacao: str, classificadores: str | None = None):
    tax = taxonomia()
    novos = _ler(classificadores) if classificadores else {}
    por_id = {n["id"]: n for n, _, _ in nos_taxonomia(tax)}
    criados = 0
    while True:  # um nó criado pode estar dentro de outro nó criado
        prontos = [i for i, d in novos.items() if i not in por_id and (not d.get("pai") or d["pai"] in por_id)]
        if not prontos: break
        for i in prontos:
            d = novos[i]; n = {"id": i, "nome": d["nome"]}
            if d.get("pai"):
                por_id[d["pai"]].setdefault("filhos", []).append(n)
            else:  # grande área nova entra antes de "Outros"
                raizes = tax["arvore"]; pos = next((k for k, r in enumerate(raizes) if r["id"] == "outros"), len(raizes))
                raizes.insert(pos, n)
            por_id[i] = n; criados += 1
    for i in novos:
        if i not in por_id: print(f"aviso: classificador sem o nó de cima, ignorado: {i}")
    if criados: ARQ.write_text(json.dumps(tax, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    docs = _ler(classificacao); qs = {q["id"]: q for _, q in carregar_questoes()}; mudadas = []
    for i, d in docs.items():
        if i not in qs: print(f"aviso: questão inexistente: {i}"); continue
        top = [t for t in d.get("topicos", []) if t in por_id]
        for t in d.get("topicos", []):
            if t not in por_id: print(f"aviso: {i}: conteúdo inexistente, ignorado: {t}")
        if not top: print(f"aviso: {i} ficaria sem classificação; mantida a do repositório"); continue
        if top != qs[i]["topicos"]:
            qs[i]["topicos"] = top; qs[i]["atualizadoEm"] = d.get("atualizadoEm", qs[i]["atualizadoEm"])
            salvar_questao(qs[i]); mudadas.append(i)
    print(f"{criados} classificador(es) novo(s); {len(mudadas)} questão(ões) reclassificada(s)." + ("".join("\n  " + i for i in mudadas)))


def resumo():
    tax = taxonomia(); pai = {n["id"]: p for n, p, _ in nos_taxonomia(tax)}; total = Counter(); qs = [q for _, q in carregar_questoes()]
    for q in qs:
        nos = set()
        for t in q["topicos"]:
            while t: nos.add(t); t = pai.get(t)
        total.update(nos)
    for n, _, nivel in nos_taxonomia(tax): print(f"{'  ' * nivel}{n['nome']}  {total[n['id']]}")
    print(f"{len(qs)} questões, {len(pai)} nós, {sum(not total[i] for i in pai)} sem questão.")


def executar(acao: str, args: list[str]):
    if acao == "resumo": resumo()
    elif not 1 <= len(args) <= 2: raise SystemExit("Uso: python -m pipeline classificacao importar <classificacao> [<classificadores>]")
    else: importar(*args)
