"""Gera as fontes do PDF da lista (app/fontes/pdf): subconjuntos TTF com os caracteres que o banco usa.

  python -m pipeline.fontes_pdf <pasta da Liberation Sans> <stix-two-math.woff2>

Texto: Liberation Sans (mesmas medidas da Arial, usada no .docx). Equações: STIX Two Math. As duas têm licença
OFL 1.1, que pede outro nome na versão modificada: daí "Banco Sans" e "Banco Math PDF". Precisa de fonttools e
brotli. Só é preciso rodar de novo se aparecer no banco um caractere que as fontes não têm.
"""
import sys
from pathlib import Path

from fontTools.ttLib import TTFont
from fontTools import subset

DESTINO = Path(__file__).resolve().parent.parent / 'app' / 'fontes' / 'pdf'
txt=set(range(0x20,0x7f))|set(range(0xa0,0x180))|set(range(0x370,0x400))|set(range(0x2010,0x2040))|set(range(0x2070,0x209f))|set(range(0x2190,0x2200))|set(range(0x2200,0x2300))|{0x2bc,0x304,0x305,0x20d7,0x2103,0x2113,0x20ac,0x2022,0x25cf,0x25a0,0x25a1,0x2500,0x2713,0x2717,0x24b6,0x24b7,0x24b8,0x24b9}
mat=txt|{0x210e}|set(range(0x1d400,0x1d4a0))|set(range(0x1d6a8,0x1d74f))
def faz(src,cps,nome,out):
    f=TTFont(src)
    o=subset.Options(); o.layout_features=[]; o.hinting=False; o.name_IDs=[0,1,2,3,4,5,6,13,14]; o.notdef_outline=True; o.drop_tables+=['MATH','DSIG','FFTM','GDEF','GPOS','GSUB','kern']
    s=subset.Subsetter(o); s.populate(unicodes=cps); s.subset(f); f.flavor=None
    for r in f['name'].names:   # a OFL não deixa a versão modificada usar o nome reservado
        if r.nameID in (1,3,4): r.string=nome
        if r.nameID==6: r.string=nome.replace(' ','')
    f.save(out)

if __name__ == "__main__":
    lib, stix = sys.argv[1:3]
    for k, n in (("Regular", "Banco Sans"), ("Bold", "Banco Sans Bold"), ("Italic", "Banco Sans Italic"), ("BoldItalic", "Banco Sans Bold Italic")):
        faz(f"{lib}/LiberationSans-{k}.ttf", txt, n, DESTINO / f"pdf-texto-{k.lower()}.ttf")
    faz(stix, mat, "Banco Math PDF", DESTINO / "pdf-matematica.ttf")
