/* ---------- exportação da lista (v3.6.0) ----------
   A lista é montada uma vez só, como uma sequência de blocos que não depende do formato (montarLista), e cada
   escritor transforma os mesmos blocos num arquivo: escreverDocx (Word e Google Docs), escreverOdt (LibreOffice)
   e escreverPdf. Mudança de conteúdo se faz em montarLista; mudança de aparência, nos três escritores.

   Blocos (medidas em pt):
     p      parágrafo: {r: trechos, al, antes, depois, recuo, junto (não separa do seguinte), borda}
     eq     equação sozinha na linha: {tex, depois, recuo, junto}
     img    figura: {buf, w, h, nome, al, antes, depois, junto}
     tab    gabarito em quadro: {cols, celulas: [trechos]}
     quebra começa outra página
   Trechos (trechos()): {v: texto, b, i, u, sub, sup, tam} | {tex} | {br: true}

   Usa do app (index.html): parseTex, emBold, texToOMML, texToMathML, linhasRes, resEstruturada, ALT_RE, FIG_RE, figUrl, desUrl, anoKey, tipoQ. */

const EXP_FORMATOS = {
  docx: { nome: "Word", sub: ".docx", ext: "docx", mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", nota: "Abre no Word, com texto e equações editáveis." },
  pdf: { nome: "PDF", sub: ".pdf", ext: "pdf", mime: "application/pdf", nota: "Pronto para imprimir ou enviar. Não dá para editar." },
  google: { nome: "Google Docs", sub: ".docx", ext: "docx", mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", nota: "Baixa um arquivo que o Google Docs converte em documento editável. Os passos aparecem aqui depois do download." },
  odt: { nome: "LibreOffice", sub: ".odt", ext: "odt", mime: "application/vnd.oasis.opendocument.text", nota: "Abre no LibreOffice Writer, com texto e equações editáveis." },
};

/* ---------- conteúdo ---------- */
function trechos(texto, base = {}) { // <i>, <b>, <u>, <sub>, <sup> e \( ... \)
  const out = [], st = { ...base }, re = /<(\/?)(i|b|u|sub|sup)>|\\\((.+?)\\\)/g; let last = 0, m;
  const por = t => t.split("\n").forEach((v, k) => { if (k) out.push({ br: true }); if (v) out.push({ ...st, v }); });
  while ((m = re.exec(texto))) {
    por(texto.slice(last, m.index)); last = re.lastIndex;
    if (m[3] == null) { st[m[2]] = !m[1]; continue; }
    try { parseTex(m[3]); out.push({ tex: m[3], tam: st.tam }); } catch (e) { por(m[0]); }
  }
  por(texto.slice(last)); return out;
}
const EMU = 12700, LARG_FIG = 5486400 / EMU; // figura: até 432 pt de largura
function medidaFig(wpx, hpx) { let w = wpx * 0.5625, h = hpx * 0.5625; if (w > LARG_FIG) { h = h * LARG_FIG / w; w = LARG_FIG; } return { w, h }; }
async function baixarFig(url) {
  const r = await fetch(url); if (!r.ok) throw new Error("figura");
  return r.arrayBuffer();
}
async function imgInfo(id) {
  const buf = await baixarFig(figUrl(id));
  const dims = await new Promise((ok, bad) => { const im = new Image(), u = URL.createObjectURL(new Blob([buf])); im.onload = () => { ok([im.naturalWidth, im.naturalHeight]); URL.revokeObjectURL(u); }; im.onerror = bad; im.src = u; });
  return { buf, w: dims[0] / 2.1, h: dims[1] / 2.1 }; // figuras recortadas a ~200 dpi
}

const LINHA_GAB = /^(<b>)?Gabarito: [^.]{1,3}\.?(<\/b>)?$/; // "Gabarito: C", a última linha de cada método
function linhasExport(q, op) { // sem o gabarito marcado, a resolução sai sem a linha "Gabarito: X" (e sem subtítulo que fique vazio)
  let ls = linhasRes(q);
  if (op.gabarito) return ls;
  ls = ls.filter(l => !(l.t === "txt" && LINHA_GAB.test(l.v)));
  return ls.filter((l, i) => !(l.t === "sub" && (!ls[i + 1] || ls[i + 1].t === "secao" || ls[i + 1].t === "sub")));
}
const respostasDe = q => tipoQ(q) === "discursiva" ? q.respostas || [] : [];
function blocosRespostas(q, segue) { // discursiva: uma linha por item; segue: vem a resolução depois
  const rs = respostasDe(q);
  return rs.map((x, j) => ({ t: "p", junto: segue || j < rs.length - 1, depois: 3, r: [...trechos(j ? "" : "Resposta" + (rs.length > 1 ? "s" : "") + ": ", { b: true }), ...trechos((x.item ? x.item + ") " : "") + x.texto)] }));
}
async function blocosResolucao(q, op) {
  const out = [], linhas = linhasExport(q, op), rica = resEstruturada(q);
  for (let i = 0; i < linhas.length; i++) {
    const { t, v } = linhas[i], prox = (linhas[i + 1] || {}).t;
    if (t === "secao") out.push({ t: "p", r: trechos(v, { b: true, tam: 12 }), junto: true, borda: true, antes: 10, depois: 4 });
    else if (t === "sub") out.push({ t: "p", r: trechos(v, { b: true }), junto: true, antes: 7, depois: 3 });
    else if (t === "eq") out.push({ t: "eq", tex: v, junto: prox === "eq", depois: prox === "eq" ? 2 : 5, recuo: 20 });
    else if (t === "cit") out.push({ t: "p", r: trechos(v, { i: true }), depois: 3, recuo: 20 });
    else if (t === "des") {
      if (!v) continue;
      const f = Math.min(1.2, 640 / v.largura, 400 / v.altura); // no papel: letras de uns 8 pt, até uns 12 cm de largura
      out.push({ t: "img", buf: await baixarFig(desUrl(v.arquivo)), ...medidaFig(v.largura * f, v.altura * f), nome: v.legenda, al: "center", antes: 3, depois: 1, junto: true });
      out.push({ t: "p", r: trechos(v.legenda, { tam: 9 }), al: "center", depois: 5 });
    } else if (rica && ALT_RE.test(v)) out.push({ t: "p", r: trechos(v), junto: true, antes: 7, depois: 2 });
    else out.push({ t: "p", r: trechos(v), junto: rica && prox === "eq", depois: 3 });
  }
  return out;
}
/* op: {gabarito, resolucao, lugar: "questao" (ao final de cada questão) | "documento" (ao final do documento)} */
async function montarLista(items, titulo, op) {
  const bl = [{ t: "p", r: trechos(titulo, { b: true, tam: 16 }), al: "center", depois: 12 }];
  const junto = op.lugar === "questao"; let nFig = 0;
  for (let k = 0; k < items.length; k++) {
    const q = items[k];
    bl.push({ t: "p", r: [...trechos(`Questão ${k + 1}`, { b: true, tam: 13 }), ...trechos(`  (${q.banca} ${anoKey(q)})`, { tam: 10 })], junto: true, antes: 16, depois: 6 });
    const parts = String(q.enunciado).split(FIG_RE);
    for (let i = 0; i < parts.length; i++) {
      if (i % 2 === 0) { parts[i].split(/\n{2,}/).forEach(p => { if (p.trim()) bl.push({ t: "p", r: trechos(p), depois: 6, junto: i < parts.length - 1 && /(^|\n)\(?[A-Ea-e][).]\s*$/.test(p) }); }); continue; } // "(A)" fica junto da figura da alternativa
      const id = (q.figuras || [])[parseInt(parts[i], 10) - 1]; if (!id) continue;
      const info = await imgInfo(id); bl.push({ t: "img", buf: info.buf, ...medidaFig(info.w, info.h), nome: "Figura " + ++nFig });
    }
    if (!junto || !(op.gabarito || op.resolucao)) continue;
    const gab = op.gabarito && tipoQ(q) !== "discursiva" ? `Gabarito: ${q.gabarito || "—"}` : "";
    if (op.resolucao) bl.push({ t: "p", r: [...trechos("Resolução", { b: true, tam: 12 }), ...trechos(gab ? "  ·  " + gab : "", { tam: 10 })], junto: true, antes: 10, depois: 4 });
    else if (gab) bl.push({ t: "p", r: trechos(gab, { b: true }), antes: 4, depois: 6 });
    if (op.gabarito) bl.push(...blocosRespostas(q, op.resolucao));
    if (op.resolucao) bl.push(...await blocosResolucao(q, op));
  }
  if (!junto && (op.gabarito || op.resolucao)) {
    bl.push({ t: "quebra" });
    bl.push({ t: "p", r: trechos(op.gabarito && op.resolucao ? "Gabarito e resoluções" : op.gabarito ? "Gabarito" : "Resoluções", { b: true, tam: 15 }), depois: 12, junto: true });
    if (op.resolucao) for (let k = 0; k < items.length; k++) {
      const q = items[k], gab = op.gabarito && tipoQ(q) !== "discursiva" ? `  ·  Gabarito: ${q.gabarito || "—"}` : "";
      bl.push({ t: "p", r: [...trechos(`Questão ${k + 1}`, { b: true, tam: 12 }), ...trechos(`  (${[`${q.banca} ${anoKey(q)}`, q.fase].filter(Boolean).join(", ")}, questão ${q.numero})` + gab, { tam: 10 })], junto: true, antes: 12, depois: 4 });
      if (op.gabarito) bl.push(...blocosRespostas(q, op.resolucao));
      bl.push(...await blocosResolucao(q, op));
    } else {
      const obj = items.map((q, k) => [q, k]).filter(([q]) => tipoQ(q) !== "discursiva");
      if (obj.length) bl.push({ t: "tab", cols: Math.min(5, obj.length), celulas: obj.map(([q, k]) => [...trechos(`${k + 1}`, { b: true }), ...trechos(`  ${q.gabarito || "—"}`)]) });
      items.forEach((q, k) => {
        if (tipoQ(q) !== "discursiva") return;
        bl.push({ t: "p", r: trechos(`Questão ${k + 1}`, { b: true }), junto: true, antes: 8, depois: 2 }, ...blocosRespostas(q));
      });
    }
  }
  bl.push({ t: "p", r: trechos("Fontes: " + [...new Set(items.map(q => q.origem).filter(Boolean))].join("; "), { tam: 9 }), antes: 18 });
  return bl;
}

/* ---------- .docx (WordprocessingML; Word e Google Docs) ---------- */
const xesc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
async function escreverDocx(blocos) {
  const zip = new JSZip(), rels = []; let body = "", n = 0;
  const tw = x => Math.round(x * 20);
  const runs = r => r.map(x => {
    if (x.br) return "<w:r><w:br/></w:r>";
    if (x.tex) return `<m:oMath>${texToOMML(parseTex(x.tex))}</m:oMath>`;
    const pr = [x.b ? "<w:b/>" : "", x.i ? "<w:i/>" : "", x.tam ? `<w:sz w:val="${x.tam * 2}"/>` : "", x.u ? '<w:u w:val="single"/>' : "", x.sub ? '<w:vertAlign w:val="subscript"/>' : x.sup ? '<w:vertAlign w:val="superscript"/>' : ""].join("");
    return `<w:r>${pr ? `<w:rPr>${pr}</w:rPr>` : ""}<w:t xml:space="preserve">${xesc(x.v)}</w:t></w:r>`;
  }).join("");
  const ppr = b => { // na ordem do esquema: keepNext, pBdr, spacing, ind, jc
    const sp = [b.antes != null ? ` w:before="${tw(b.antes)}"` : "", b.depois != null ? ` w:after="${tw(b.depois)}"` : ""].join("");
    const s = [b.junto ? "<w:keepNext/>" : "", b.borda ? '<w:pBdr><w:bottom w:val="single" w:sz="4" w:space="2" w:color="BFC6D0"/></w:pBdr>' : "", sp ? `<w:spacing${sp}/>` : "", b.recuo ? `<w:ind w:left="${tw(b.recuo)}"/>` : "", b.al ? `<w:jc w:val="${b.al}"/>` : ""].join("");
    return s ? `<w:pPr>${s}</w:pPr>` : "";
  };
  for (const b of blocos) {
    if (b.t === "p") body += `<w:p>${ppr(b)}${runs(b.r)}</w:p>`;
    // equação sozinha na linha: oMathPara, para o Word desenhar as frações em tamanho cheio
    else if (b.t === "eq") { let m; try { m = `<m:oMathPara><m:oMathParaPr><m:jc m:val="left"/></m:oMathParaPr><m:oMath>${texToOMML(parseTex(b.tex))}</m:oMath></m:oMathPara>`; } catch (e) { m = runs([{ v: b.tex }]); } body += `<w:p>${ppr(b)}${m}</w:p>`; }
    else if (b.t === "quebra") body += '<w:p><w:r><w:br w:type="page"/></w:r></w:p>';
    else if (b.t === "tab") {
      const larg = 1100, bd = ["top", "left", "bottom", "right", "insideH", "insideV"].map(l => `<w:${l} w:val="single" w:sz="4" w:space="0" w:color="8A94A3"/>`).join("");
      body += `<w:tbl><w:tblPr><w:tblW w:w="${larg * b.cols}" w:type="dxa"/><w:tblBorders>${bd}</w:tblBorders><w:tblLayout w:type="fixed"/></w:tblPr><w:tblGrid>${`<w:gridCol w:w="${larg}"/>`.repeat(b.cols)}</w:tblGrid>`;
      for (let i = 0; i < b.celulas.length; i += b.cols) {
        body += "<w:tr>";
        for (let j = i; j < i + b.cols; j++) body += `<w:tc><w:tcPr><w:tcW w:w="${larg}" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:spacing w:before="60" w:after="60"/><w:jc w:val="center"/></w:pPr>${runs(b.celulas[j] || [])}</w:p></w:tc>`;
        body += "</w:tr>";
      }
      body += "</w:tbl>";
    } else if (b.t === "img") {
      n++; const rid = "rIdImg" + n, cx = Math.round(b.w * EMU), cy = Math.round(b.h * EMU), nome = xesc(b.nome);
      zip.file(`word/media/fig${n}.png`, b.buf); rels.push(`<Relationship Id="${rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/fig${n}.png"/>`);
      body += `<w:p>${ppr(b)}<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${n}" name="${nome}" descr="${nome}"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${n}" name="fig${n}.png"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${rid}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`;
    }
  }
  const doc = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture" xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math"><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="567" w:footer="567" w:gutter="0"/></w:sectPr></w:body></w:document>`;
  const styles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial" w:eastAsia="Arial"/><w:sz w:val="22"/><w:lang w:val="pt-BR"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="80" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style></w:styles>`;
  zip.file("[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>`);
  zip.file("_rels/.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`);
  zip.file("word/_rels/document.xml.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdStyles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>${rels.join("")}</Relationships>`);
  zip.file("word/document.xml", doc); zip.file("word/styles.xml", styles);
  return zip.generateAsync({ type: "uint8array", compression: "DEFLATE" });
}

/* ---------- .odt (OpenDocument; LibreOffice) ----------
   Cada equação é um objeto de fórmula (pasta "FormulaN") com duas versões: a notação do Math do LibreOffice (StarMath),
   que ele usa para desenhar e editar, e o MathML do app, para os outros programas que abrem .odt. Só com o MathML o
   LibreOffice perde a seta dos vetores e o risco dos cancelamentos. */
const SM_OP = { "+": "+", "−": "-", "·": "cdot", "×": "times", "÷": "div", "±": "+-", "∓": "-+", "=": "=", "≈": "approx", "≠": "<>", "≤": "<=", "≥": ">=", "<": "<", ">": ">", "⇒": "drarrow", "→": "rightarrow", "⇔": "dlrarrow", "∝": "prop", "∼": "sim", "≡": "equiv", "∥": "parallel", "⊥": "ortho", "∞": "infinity" };
const SM_REL = "=≈≠≤≥<>∝∼≡∥⊥⇒→⇔", SM_BIN = "+−·×÷±∓", SM_CERCA = { "(": "(", ")": ")", "[": "[", "]": "]", "{": "lbrace", "}": "rbrace", "|": ["lline", "rline"], "‖": ["ldline", "rdline"], "": "none" };
function texToStarMath(n) {
  const g = x => `{${texToStarMath(x)}}`, q = v => `"${v.replace(/"/g, "”")}"`, um = x => x.t === "row" && x.c.length === 1 ? x.c[0] : x;
  switch (n.t) {
    case "row": return n.c.map((x, i) => {
      if (x.t !== "mo") return texToStarMath(x);
      if (SM_REL.includes(x.v)) return "` " + SM_OP[x.v] + " `";
      if (SM_BIN.includes(x.v)) { // sem termo de um dos lados, a operação pede um vazio no lugar
        const ant = n.c[i - 1], sinal = "+−±∓".includes(x.v) && (!ant || ant.t === "mo");
        return (ant || sinal ? "" : "{} ") + SM_OP[x.v] + (n.c[i + 1] && !(n.c[i + 1].t === "mo" && SM_OP[n.c[i + 1].v]) ? "" : " {}");
      }
      return texToStarMath(x);
    }).join(" ");
    case "mi": return `${n.bold ? "bold " : ""}${n.up ? "" : "ital "}${q(n.v)}`;
    case "bold": return texToStarMath(emBold(n.b));
    case "mn": case "text": return (n.bf ? "bold " : "") + q(n.v);
    case "mo": return SM_BIN.includes(n.v) || SM_REL.includes(n.v) ? q(n.v) : SM_OP[n.v] || q(n.v);
    case "fn": return q(n.v) + " `";
    case "space": return { "0.167em": "`", "0.278em": "`", "0.25em": "`", "1em": "~~" }[n.w] || "";
    case "frac": return `${n.small ? "size *0.75 " : ""}{${g(n.n)} over ${g(n.d)}}`;
    case "sqrt": return n.idx ? `nroot ${g(n.idx)} ${g(n.b)}` : `sqrt ${g(n.b)}`;
    case "sup": return um(n.s).v === "∘" ? `{${texToStarMath(n.b)} "°"}` : `{${g(n.b)} ^ ${g(n.s)}}`;
    case "sub": return n.b.t === "fn" ? `{${q(n.b.v)} _ ${g(n.s)}} \`` : `{${g(n.b)} _ ${g(n.s)}}`;
    case "subsup": return `{${g(n.b)} _ ${g(n.sub)} ^ ${g(n.sup)}}`;
    case "vec": return `${um(n.b).t === "row" ? "widevec" : "vec"} ${g(n.b)}`;
    case "mark": return g(n.b);
    case "cancel": return `{overstrike ${g(n.b)}}`;
    case "fence": { const c = (v, k) => [].concat(SM_CERCA[v] || "none")[k] || SM_CERCA[v] || "none"; return `left ${c(n.o, 0)} ${texToStarMath(n.b)} right ${c(n.cl, 1)}`; }
  }
  return "";
}
async function escreverOdt(blocos) {
  const zip = new JSZip(), manifesto = [], estP = new Map(), estT = new Map(); let corpo = "", n = 0, nf = 0;
  const estilo = (mapa, pre, props) => { if (!props) return ""; if (!mapa.has(props)) mapa.set(props, pre + (mapa.size + 1)); return mapa.get(props); };
  const pt = x => +x.toFixed(2) + "pt";
  const formula = tex => {
    const ast = parseTex(tex), nome = "Formula" + ++nf;
    zip.file(`${nome}/content.xml`, `<?xml version="1.0" encoding="UTF-8"?><math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><semantics><mrow>${texToMathML(ast)}</mrow><annotation encoding="StarMath 5.0">${xesc(texToStarMath(ast))}</annotation></semantics></math>`);
    manifesto.push(`<manifest:file-entry manifest:full-path="${nome}/" manifest:media-type="application/vnd.oasis.opendocument.formula"/><manifest:file-entry manifest:full-path="${nome}/content.xml" manifest:media-type="text/xml"/>`);
    return `<draw:frame draw:style-name="fFormula" draw:name="${nome}" text:anchor-type="as-char"><draw:object xlink:href="./${nome}" xlink:type="simple" xlink:show="embed" xlink:actuate="onLoad"/></draw:frame>`;
  };
  // espaço no começo ou repetido some no OpenDocument: vira <text:s/>
  const txt = v => xesc(v).replace(/ {2,}|^ | $/g, s => `<text:s text:c="${s.length}"/>`);
  const runs = r => r.map(x => {
    if (x.br) return "<text:line-break/>";
    if (x.tex) return formula(x.tex);
    const p = [x.b ? ' fo:font-weight="bold"' : "", x.i ? ' fo:font-style="italic"' : "", x.u ? ' style:text-underline-style="solid" style:text-underline-width="auto"' : "", x.sub ? ' style:text-position="sub 65%"' : x.sup ? ' style:text-position="super 65%"' : "", x.tam ? ` fo:font-size="${x.tam}pt"` : ""].join("");
    return p ? `<text:span text:style-name="${estilo(estT, "T", p)}">${txt(x.v)}</text:span>` : txt(x.v);
  }).join("");
  let quebra = false;
  const par = (b, dentro) => {
    const p = [` fo:margin-top="${pt(b.antes || 0)}" fo:margin-bottom="${pt(b.depois == null ? 4 : b.depois)}"`, b.recuo ? ` fo:margin-left="${pt(b.recuo)}"` : "", b.al ? ` fo:text-align="${b.al}"` : "", b.junto ? ' fo:keep-with-next="always"' : "", b.borda ? ' fo:border-bottom="0.5pt solid #bfc6d0" fo:padding-bottom="2pt"' : "", quebra ? ' fo:break-before="page"' : ""].join("");
    quebra = false;
    return `<text:p text:style-name="${estilo(estP, "P", p)}">${dentro}</text:p>`;
  };
  for (const b of blocos) {
    if (b.t === "quebra") quebra = true;
    else if (b.t === "p") corpo += par(b, runs(b.r));
    else if (b.t === "eq") { let m; try { m = formula(b.tex); } catch (e) { m = txt(b.tex); } corpo += par(b, m); }
    else if (b.t === "tab") {
      corpo += `<table:table table:name="Gabarito" table:style-name="tabGab"><table:table-column table:style-name="colGab" table:number-columns-repeated="${b.cols}"/>`;
      for (let i = 0; i < b.celulas.length; i += b.cols) {
        corpo += "<table:table-row>";
        for (let j = i; j < i + b.cols; j++) corpo += `<table:table-cell table:style-name="celGab" office:value-type="string">${par({ al: "center", depois: 0 }, runs(b.celulas[j] || []))}</table:table-cell>`;
        corpo += "</table:table-row>";
      }
      corpo += "</table:table>";
    } else if (b.t === "img") {
      n++; zip.file(`Pictures/fig${n}.png`, b.buf); manifesto.push(`<manifest:file-entry manifest:full-path="Pictures/fig${n}.png" manifest:media-type="image/png"/>`);
      corpo += par(b, `<draw:frame draw:style-name="fFigura" draw:name="Imagem ${n}" text:anchor-type="as-char" svg:width="${pt(b.w)}" svg:height="${pt(b.h)}"><draw:image xlink:href="Pictures/fig${n}.png" xlink:type="simple" xlink:show="embed" xlink:actuate="onLoad"/><svg:title>${xesc(b.nome)}</svg:title></draw:frame>`);
    }
  }
  const colW = 55, nCols = Math.max(1, ...blocos.filter(b => b.t === "tab").map(b => b.cols));
  const ns = 'xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0" xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0" xmlns:table="urn:oasis:names:tc:opendocument:xmlns:table:1.0" xmlns:draw="urn:oasis:names:tc:opendocument:xmlns:drawing:1.0" xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0" xmlns:xlink="http://www.w3.org/1999/xlink" xmlns:svg="urn:oasis:names:tc:opendocument:xmlns:svg-compatible:1.0" xmlns:config="urn:oasis:names:tc:opendocument:xmlns:config:1.0" office:version="1.3"';
  const autos = [...estP].map(([p, id]) => `<style:style style:name="${id}" style:family="paragraph" style:parent-style-name="Standard"><style:paragraph-properties${p}/></style:style>`).join("")
    + [...estT].map(([p, id]) => `<style:style style:name="${id}" style:family="text"><style:text-properties${p}/></style:style>`).join("")
    + '<style:style style:name="fFormula" style:family="graphic"><style:graphic-properties style:vertical-pos="middle" style:vertical-rel="text" fo:margin-left="0cm" fo:margin-right="0cm" fo:padding="0cm" fo:border="none" draw:ole-draw-aspect="1"/></style:style>'
    + '<style:style style:name="fFigura" style:family="graphic"><style:graphic-properties style:vertical-pos="top" style:vertical-rel="baseline" fo:padding="0cm" fo:border="none"/></style:style>'
    + `<style:style style:name="tabGab" style:family="table"><style:table-properties style:width="${colW * nCols}pt" table:align="left"/></style:style><style:style style:name="colGab" style:family="table-column"><style:table-column-properties style:column-width="${colW}pt"/></style:style>`
    + '<style:style style:name="celGab" style:family="table-cell"><style:table-cell-properties fo:padding="3pt" fo:border="0.5pt solid #8a94a3"/></style:style>';
  const x = '<?xml version="1.0" encoding="UTF-8"?>';
  zip.file("mimetype", EXP_FORMATOS.odt.mime, { compression: "STORE" });
  zip.file("content.xml", `${x}<office:document-content ${ns}><office:automatic-styles>${autos}</office:automatic-styles><office:body><office:text>${corpo}</office:text></office:body></office:document-content>`);
  zip.file("styles.xml", `${x}<office:document-styles ${ns}><office:font-face-decls><style:font-face style:name="Arial" svg:font-family="Arial, 'Liberation Sans'" style:font-family-generic="swiss"/></office:font-face-decls><office:styles><style:default-style style:family="paragraph"><style:paragraph-properties fo:line-height="115%" fo:orphans="2" fo:widows="2"/><style:text-properties style:font-name="Arial" fo:font-size="11pt" fo:language="pt" fo:country="BR"/></style:default-style><style:style style:name="Standard" style:family="paragraph" style:class="text"/></office:styles><office:automatic-styles><style:page-layout style:name="A4"><style:page-layout-properties fo:page-width="21cm" fo:page-height="29.7cm" fo:margin-top="2cm" fo:margin-bottom="2cm" fo:margin-left="2cm" fo:margin-right="2cm"/></style:page-layout></office:automatic-styles><office:master-styles><style:master-page style:name="Standard" style:page-layout-name="A4"/></office:master-styles></office:document-styles>`);
  zip.file("settings.xml", `${x}<office:document-settings ${ns}><office:settings><config:config-item-set config:name="ooo:configuration-settings"><config:config-item config:name="MathBaselineAlignment" config:type="boolean">true</config:config-item></config:config-item-set></office:settings></office:document-settings>`);
  zip.file("META-INF/manifest.xml", `${x}<manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0" manifest:version="1.3"><manifest:file-entry manifest:full-path="/" manifest:version="1.3" manifest:media-type="${EXP_FORMATOS.odt.mime}"/>${["content", "styles", "settings"].map(f => `<manifest:file-entry manifest:full-path="${f}.xml" manifest:media-type="text/xml"/>`).join("")}${manifesto.join("")}</manifest:manifest>`);
  return zip.generateAsync({ type: "uint8array", compression: "DEFLATE" });
}

/* ---------- .pdf ----------
   Desenhado aqui mesmo, sem passar pela impressão do navegador: sai igual em qualquer aparelho, com texto
   selecionável e equações vetoriais. pdf-lib monta o arquivo; as fontes são subconjuntos em fontes/pdf (geradas por pipeline/fontes_pdf.py). */
const PDF_LIBS = [
  ["https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js", "sha384-weMABwrltA6jWR8DDe9Jp5blk+tZQh7ugpCsF3JwSA53WZM9/14PjS5LAJNHNjAI", "PDFLib"],
  ["https://cdn.jsdelivr.net/npm/@pdf-lib/fontkit@1.1.1/dist/fontkit.umd.min.js", "sha384-2p6U+1mmqF10USehFeRiyG2ESG9FwIqN+jxULn5w9jjQIihSn9Pt13dVCn/Hawjn", "fontkit"],
];
const PDF_FONTES = { r: "pdf-texto-regular", b: "pdf-texto-bold", i: "pdf-texto-italic", bi: "pdf-texto-bolditalic", m: "pdf-matematica" };
let pdfPronto = null; // bibliotecas e fontes: baixadas só quando alguém pede um PDF, uma vez
function carregarPdf() {
  return pdfPronto = pdfPronto || (async () => {
    for (const [src, integrity, nome] of PDF_LIBS) if (!window[nome]) await new Promise((ok, bad) => { const s = document.createElement("script"); Object.assign(s, { src, integrity, crossOrigin: "anonymous", onload: ok, onerror: () => bad(new Error("biblioteca")) }); document.head.append(s); });
    const f = {};
    await Promise.all(Object.entries(PDF_FONTES).map(async ([k, arq]) => { const r = await fetch(`fontes/pdf/${arq}.ttf`); if (!r.ok) throw new Error("fonte"); f[k] = new Uint8Array(await r.arrayBuffer()); }));
    return f;
  })().catch(e => { pdfPronto = null; throw e; });
}
// letras das fórmulas: itálico matemático do Unicode, como o MathML faz na tela
function letraMat(v, neg) {
  const c = v.codePointAt(0), g = "αβγδεζηθικλμνξοπρςστυφχψω".indexOf(v), e = "ϵϑϰϕϱϖ".indexOf(v);
  if (v === "h" && !neg) return "ℎ";
  if (c >= 65 && c <= 90) return String.fromCodePoint((neg ? 0x1d468 : 0x1d434) + c - 65);
  if (c >= 97 && c <= 122) return String.fromCodePoint((neg ? 0x1d482 : 0x1d44e) + c - 97);
  if (g >= 0) return String.fromCodePoint((neg ? 0x1d736 : 0x1d6fc) + g);
  if (e >= 0) return String.fromCodePoint((neg ? 0x1d750 : 0x1d716) + e);
  return v;
}
const REL = "=≈≠≤≥<>⇒→⇔∝∼≡∥⊥", BIN = "+−·×÷±∓";
async function escreverPdf(blocos, titulo) {
  const bytes = await carregarPdf(), { PDFDocument } = PDFLib;
  const pdf = await PDFDocument.create(); pdf.registerFontkit(fontkit);
  pdf.setTitle(titulo, { showInWindowTitleBar: true }); pdf.setLanguage("pt-BR"); pdf.setCreator("Banco de Física Vestibular");
  const F = {}, FK = {};
  for (const k in bytes) { F[k] = await pdf.embedFont(bytes[k], { subset: true }); FK[k] = fontkit.create(bytes[k]); }
  const O = PDFLib, W = 595.28, H = 841.89, MG = 56.7, LARG = W - 2 * MG;

  /* caixas: {w, a (acima da linha de base), d (abaixo), it: [desenhos]}, com y para cima e origem na linha de base.
     Desenho: {f, s, x, y, v, ey} texto (ey: esticado na vertical) | {l: [x1, y1, x2, y2, ...], e: espessura, c: cor} linha */
  const tem = (f, ch) => FK[f].hasGlyphForCodePoint(ch.codePointAt(0));
  const medidas = new Map();
  const glifo = (f, ch) => { const k = f + ch; if (!medidas.has(k)) { const g = FK[f].glyphForCodePoint(ch.codePointAt(0)), u = FK[f].unitsPerEm, bb = g.bbox; medidas.set(k, { w: g.advanceWidth / u, a: Number.isFinite(bb.maxY) ? bb.maxY / u : 0, d: Number.isFinite(bb.minY) ? -bb.minY / u : 0, x1: Number.isFinite(bb.maxX) ? bb.maxX / u : 0 }); } return medidas.get(k); };
  function letras(f, v, s) { // texto numa linha; o que a fonte não tem vai para a fonte matemática
    const b = { w: 0, a: 0, d: 0, it: [] };
    for (const ch of v) {
      const ff = tem(f, ch) ? f : "m", g = glifo(ff, ch), ult = b.it[b.it.length - 1];
      if (ult && ult.f === ff) ult.v += ch; else b.it.push({ f: ff, s, x: b.w, y: 0, v: ch });
      b.w += g.w * s; b.a = Math.max(b.a, g.a * s); b.d = Math.max(b.d, g.d * s);
    }
    return b;
  }
  const mover = (it, dx, dy) => it.map(i => i.l ? { ...i, l: i.l.map((v, k) => v + (k % 2 ? dy : dx)) } : { ...i, x: i.x + dx, y: i.y + dy });
  const vazio = w => ({ w, a: 0, d: 0, it: [] });
  function juntar(cx) { const r = vazio(0); r.a = -1e9; r.d = -1e9; cx.forEach(c => { r.it.push(...mover(c.it, r.w, 0)); r.w += c.w; if (c.it.length) { r.a = Math.max(r.a, c.a); r.d = Math.max(r.d, c.d); } }); if (r.a < -1e8) r.a = r.d = 0; return r; }
  const EIXO = 0.258;
  const papel = n => n.t === "mo" ? (REL.includes(n.v) ? "rel" : BIN.includes(n.v) ? "bin" : n.v === "," || n.v === ";" ? "pont" : "([{".includes(n.v) ? "abre" : "ord") : n.t === "fn" ? "fn" : (n.t === "sub" || n.t === "sup") && n.b.t === "fn" ? "fn" : n.t === "mark" || n.t === "cancel" || n.t === "bold" ? (n.b.c && n.b.c.length === 1 ? papel(n.b.c[0]) : "ord") : "ord";
  // st: {s: corpo, disp: frações em tamanho cheio, ind: dentro de índice (sem espaço em volta dos operadores)}
  function fila(cs, st) {
    const cx = []; let ant = null;
    cs.forEach((n, k) => {
      if (n.t === "space") { cx.push(vazio(parseFloat(n.w) * st.s)); return; }
      let p = papel(n); if (p === "bin" && (!ant || ["rel", "bin", "abre", "pont"].includes(ant))) p = "ord"; // sinal, não operação
      const b = mat(n, st), e = st.ind ? 0 : p === "rel" ? 0.278 : p === "bin" ? 0.222 : 0;
      if (p === "fn" && ant && ant !== "abre" && !(ant === "rel" || ant === "bin")) cx.push(vazio(0.167 * st.s));
      if (e && ant) cx.push(vazio(e * st.s)); cx.push(b); if (e && k < cs.length - 1) cx.push(vazio(e * st.s));
      if (p === "pont" && !st.ind) cx.push(vazio(0.167 * st.s));
      if (p === "fn" && cs[k + 1] && !(cs[k + 1].t === "fence" || cs[k + 1].v === "(")) cx.push(vazio(0.167 * st.s));
      ant = p;
    });
    return juntar(cx);
  }
  const menor = st => ({ s: Math.max(st.s * 0.71, 5.5), disp: false, ind: true });
  function delim(ch, a, d, s) { // parêntese, colchete ou barra na altura do conteúdo
    if (!ch) return vazio(0.12 * s);
    const g = glifo("m", ch), eixo = EIXO * s, m = Math.max(a - eixo, d + eixo) * 1.02, natural = (g.a + g.d) * s / 2, ey = Math.max(1, m / natural);
    const centro = (g.a - g.d) / 2 * s;
    return { w: g.w * s, a: eixo + natural * ey, d: natural * ey - eixo, it: [{ f: "m", s, x: 0, y: eixo - centro * ey, v: ch, ey }] };
  }
  function indices(b, sup, sub, s) {
    const it = [...b.it]; let a = b.a, d = b.d, w = 0;
    let us = sup ? Math.max(0.36 * s, b.a - 0.3 * s, sup.d + 0.12 * s) : 0, ds = sub ? Math.max(0.17 * s, b.d + 0.06 * s, sub.a - 0.42 * s) : 0;
    if (sup && sub) { const v = (us - sup.d) - (sub.a - ds); if (v < 0.12 * s) ds += 0.12 * s - v; }
    if (sup) { it.push(...mover(sup.it, b.w + 0.04 * s, us)); a = Math.max(a, us + sup.a); w = sup.w + 0.04 * s; }
    if (sub) { it.push(...mover(sub.it, b.w + 0.01 * s, -ds)); d = Math.max(d, ds + sub.d); w = Math.max(w, sub.w); }
    return { w: b.w + w + 0.05 * s, a, d, it };
  }
  function mat(n, st) {
    const s = st.s;
    switch (n.t) {
      case "row": return fila(n.c, st);
      case "mi": return letras("m", n.up && !n.bold ? n.v : letraMat(n.v, n.bold), s);
      case "bold": return mat(emBold(n.b), st);
      case "mn": return letras("m", n.v.replace(/\u202f/g, "\u2009"), s);
      case "mo": return letras("m", n.v, s);
      case "fn": return letras("m", n.v, s);
      case "text": return n.bf ? letras("m", [...n.v].map(c => /[A-Z]/.test(c) ? String.fromCodePoint(0x1d400 + c.charCodeAt(0) - 65) : /[a-z]/.test(c) ? String.fromCodePoint(0x1d41a + c.charCodeAt(0) - 97) : c).join(""), s) : letras("m", n.v, s);
      case "space": return vazio(parseFloat(n.w) * s);
      case "mark": return mat(n.b, st);
      case "frac": {
        const cheia = st.disp && !n.small, f = cheia ? { ...st, disp: false } : { ...st, s: Math.max(s * 0.71, 5.5), disp: false };
        const u = mat(n.n, f), v = mat(n.d, f), e = 0.055 * s, gap = (cheia ? 0.19 : 0.1) * s, w = Math.max(u.w, v.w) + 0.2 * s, eixo = EIXO * s;
        const yu = eixo + gap + u.d, yv = eixo - gap - v.a;
        return { w: w + 0.12 * s, a: yu + u.a, d: v.d - yv, it: [...mover(u.it, 0.06 * s + (w - u.w) / 2, yu), ...mover(v.it, 0.06 * s + (w - v.w) / 2, yv), { l: [0.06 * s, eixo, 0.06 * s + w, eixo], e }] };
      }
      case "sqrt": {
        const b = mat(n.b, st), gap = 0.12 * s, topo = Math.max(b.a, 0.62 * s) + gap, pe = Math.max(b.d, 0.02 * s) + 0.04 * s, h = topo + pe, g = 0.5 * s, idx = n.idx ? mat(n.idx, { ...menor(st), s: Math.max(s * 0.55, 5) }) : null;
        const x0 = idx ? Math.max(0, idx.w - 0.22 * s) : 0;
        const it = [{ l: [x0 + 0.02 * s, -pe + h * 0.42, x0 + 0.13 * s, -pe + h * 0.5], e: 0.045 * s }, { l: [x0 + 0.13 * s, -pe + h * 0.5, x0 + 0.28 * s, -pe], e: 0.085 * s }, { l: [x0 + 0.28 * s, -pe, x0 + g, topo, x0 + g + b.w + 0.1 * s, topo], e: 0.05 * s }, ...mover(b.it, x0 + g + 0.05 * s, 0)];
        if (idx) it.push(...mover(idx.it, 0, -pe + h * 0.5 + 0.08 * s + idx.d));
        return { w: x0 + g + b.w + 0.16 * s, a: topo + 0.05 * s, d: pe, it };
      }
      case "sup": return indices(mat(n.b, st), mat(n.s, menor(st)), null, s);
      case "sub": return indices(mat(n.b, st), null, mat(n.s, menor(st)), s);
      case "subsup": return indices(mat(n.b, st), mat(n.sup, menor(st)), mat(n.sub, menor(st)), s);
      case "vec": {
        const b = mat(n.b, st), w = Math.max(b.w * 0.95, 0.48 * s), y = b.a + 0.2 * s, x = Math.max(0, (b.w - w) / 2) + 0.05 * s, p = 0.11 * s, W2 = Math.max(b.w, w);
        return { w: W2, a: y + p, d: b.d, it: [...mover(b.it, (W2 - b.w) / 2, 0), { l: [x, y, x + w, y], e: 0.045 * s }, { l: [x + w - p * 1.3, y + p * 0.8, x + w, y, x + w - p * 1.3, y - p * 0.8], e: 0.045 * s }] };
      }
      case "fence": { const b = mat(n.b, st); return juntar([delim(n.o, b.a, b.d, s), b, delim(n.cl, b.a, b.d, s)]); }
      case "cancel": { const b = mat(n.b, st); return { ...b, it: [...b.it, { l: [0, -b.d - 0.04 * s, b.w, b.a + 0.04 * s], e: 0.06 * s, c: [0.7, 0.15, 0.12] }] }; }
    }
    return vazio(0);
  }
  // equação em pedaços que podem ir para a linha de baixo: a quebra só acontece antes de =, ≈, ⇒ etc. fora de frações e parênteses
  function pedacos(tex, s) {
    const c = parseTex(tex).c, gr = [[]];
    c.forEach((n, i) => { if (i && papel(n) === "rel" && gr[gr.length - 1].some(x => papel(x) !== "rel" && x.t !== "space")) gr.push([]); gr[gr.length - 1].push(n); });
    return gr.map((g, i) => { const b = fila(g, { s, disp: true }); if (!i || papel(g[0]) !== "rel") return b; const e = 0.278 * s; return { ...b, w: b.w + e, it: mover(b.it, e, 0) }; }); // espaço antes do sinal; o de depois já vem de fila()
  }
  const caber = (b, l) => { if (b.w <= l) return b; const k = l / b.w; return { w: l, a: b.a * k, d: b.d * k, it: b.it.map(i => i.l ? { ...i, l: i.l.map(v => v * k), e: i.e * k } : { ...i, s: i.s * k, x: i.x * k, y: i.y * k }) }; };

  /* parágrafo: palavras, espaços e equações viram linhas */
  const CORPO = 11, ENTRE = 1.32;
  function linhas(r, larg) {
    const at = []; // {b: caixa} | {esp: largura} | {br}
    r.forEach(t => {
      if (t.br) { at.push({ br: true }); return; }
      const tam = t.tam || CORPO;
      if (t.tex) { pedacos(t.tex, tam * 1.06).forEach((b, i) => { if (i) at.push({ esp: 0 }); at.push({ b: caber(b, larg), tam }); }); return; }
      const f = (t.b ? "b" : "") + (t.i ? "i" : "") || "r", s = t.sub || t.sup ? tam * 0.66 : tam, dy = t.sub ? -0.14 * tam : t.sup ? 0.34 * tam : 0;
      let v = t.v.replace(/ₚ/g, "p").replace(/✗/g, "×").replace(/(\d) (?=\d{3}(?!\d))/g, "$1\u00a0"); // milhar não quebra no fim da linha
      v.split(/( +)/).forEach(p => {
        if (!p) return;
        if (/^ +$/.test(p)) { at.push({ esp: glifo(f, " ").w * s * p.length, u: t.u, tam }); return; }
        let b = letras(f, p, s);
        const por = b => { if (dy) b = { w: b.w, a: b.a + dy, d: b.d - dy, it: mover(b.it, 0, dy) }; if (t.u) b = { ...b, it: [...b.it, { l: [0, -0.11 * s, b.w, -0.11 * s], e: 0.06 * s }] }; at.push({ b, tam }); };
        if (b.w <= larg) { por(b); return; }
        let resto = ""; for (const ch of p) { if (letras(f, resto + ch, s).w > larg) { por(letras(f, resto, s)); at.push({ esp: 0 }); resto = ""; } resto += ch; } // endereço de site maior que a linha
        por(letras(f, resto, s));
      });
    });
    const ls = []; let lin = [], x = 0, esp = [];
    const fechar = () => { let px = 0, a = 0, d = 0, tam = 0; const it = []; lin.forEach(q => { if (q.b) { it.push(...mover(q.b.it, px, 0)); px += q.b.w; a = Math.max(a, q.b.a); d = Math.max(d, q.b.d); } else { if (q.u) it.push({ l: [px, -0.11 * q.tam, px + q.esp, -0.11 * q.tam], e: 0.06 * q.tam }); px += q.esp; } tam = Math.max(tam, q.tam || 0); }); ls.push({ w: px, a, d, tam: tam || CORPO, it }); lin = []; x = 0; };
    for (let i = 0; i < at.length;) {
      const q = at[i];
      if (q.br) { fechar(); esp = []; i++; continue; }
      if (q.esp != null) { esp.push(q); i++; continue; }
      let w = 0, j = i; while (at[j] && at[j].b) w += at[j++].b.w; // palavra: caixas grudadas (texto, índice, equação, pontuação)
      const we = esp.reduce((s, e) => s + e.esp, 0);
      if (lin.length && x + we + w > larg + 0.01) { fechar(); esp = []; }
      else if (esp.length) { lin.push(...esp); x += we; esp = []; }
      for (; i < j; i++) { if (lin.length && x + at[i].b.w > larg + 0.01) fechar(); lin.push(at[i]); x += at[i].b.w; }
    }
    fechar(); return ls;
  }

  /* cada bloco vira faixas {h, junto (não se separa da seguinte), des(pág, y do topo)}; as faixas são distribuídas nas páginas */
  let pag = null, y = 0, ops = null, chaves = null;
  const fechaPag = () => { if (pag) pag.pushOperators(...ops); };
  const nova = () => { fechaPag(); pag = pdf.addPage([W, H]); y = H - MG; ops = []; chaves = {}; };
  const num = v => O.PDFNumber.of(+v.toFixed(3));
  function pintar(it, x, y) {
    it.forEach(i => {
      if (i.l) {
        ops.push(O.pushGraphicsState(), O.setLineWidth(i.e)); if (i.c) ops.push(O.setStrokingRgbColor(...i.c));
        for (let k = 0; k < i.l.length; k += 2) ops.push((k ? O.lineTo : O.moveTo)(num(x + i.l[k]), num(y + i.l[k + 1])));
        ops.push(O.stroke(), O.popGraphicsState()); return;
      }
      if (!chaves[i.f]) chaves[i.f] = pag.node.newFontDictionary(F[i.f].name, F[i.f].ref);
      ops.push(O.beginText(), O.setFontAndSize(chaves[i.f], num(i.s)), O.setTextMatrix(1, 0, 0, num(i.ey || 1), num(x + i.x), num(y + i.y)), O.showText(F[i.f].encodeText(i.v)), O.endText());
    });
  }
  const faixas = [];
  for (const b of blocos) {
    const antes = b.antes || 0, depois = b.depois == null ? 4 : b.depois, rec = b.recuo || 0;
    if (b.t === "quebra") { faixas.push({ quebra: true }); continue; }
    if (b.t === "p" || b.t === "eq") {
      let ls;
      if (b.t === "eq") try { // equação longa: continua embaixo, recuada, a partir do sinal
        const l = LARG - rec, ps = pedacos(b.tex, CORPO * 1.1); ls = [];
        ps.forEach(p => { const u = ls[ls.length - 1]; if (u && u.w + p.w <= l - (ls.length > 1 ? 20 : 0)) { u.it.push(...mover(p.it, u.w, 0)); u.w += p.w; u.a = Math.max(u.a, p.a); u.d = Math.max(u.d, p.d); } else ls.push({ ...caber(p, l - (u ? 20 : 0)), it: [...caber(p, l - (u ? 20 : 0)).it], tam: 0, rec: u ? 20 : 0 }); });
      } catch (e) { ls = linhas([{ v: b.tex }], LARG - rec); }
      else ls = linhas(b.r, LARG - rec);
      ls.forEach((l, k) => {
        const n = ls.length, folga = l.tam ? l.tam * ENTRE - l.tam * 1.15 : 3; // linha de texto: 1,15 da altura da letra; com fração, cresce o necessário
        const a = Math.max(l.a + folga / 2, l.tam * 0.905 + folga / 2), d = Math.max(l.d + folga / 2, l.tam * 0.212 + folga / 2);
        const pri = k === 0, ult = k === n - 1, borda = b.borda && ult;
        faixas.push({
          antes: pri ? antes : 0, h: a + d + (borda ? 3 : 0), depois: ult ? depois : 0,
          junto: ult ? b.junto : b.junto || pri || k === n - 2, // nem linha órfã nem viúva
          des: topo => { const x = MG + rec + (l.rec || 0) + (b.al === "center" ? (LARG - rec - l.w) / 2 : 0); pintar(l.it, x, topo - a); if (borda) pintar([{ l: [0, 0, LARG - rec, 0], e: 0.5, c: [0.75, 0.78, 0.82] }], MG + rec, topo - a - d - 2); },
        });
      });
    } else if (b.t === "img") {
      const img = await pdf.embedPng(b.buf), f = Math.min(1, LARG / b.w, (H - 2 * MG - 40) / b.h), w = b.w * f, h = b.h * f;
      faixas.push({ antes, h, depois, junto: b.junto, des: topo => {
        const nome = pag.node.newXObject("Fig", img.ref);
        ops.push(O.pushGraphicsState(), O.concatTransformationMatrix(num(w), 0, 0, num(h), num(MG + (b.al === "center" ? (LARG - w) / 2 : 0)), num(topo - h)), O.drawObject(nome), O.popGraphicsState());
      } });
    } else if (b.t === "tab") {
      const cw = 55, ch = 22, cinza = [0.54, 0.58, 0.64];
      for (let i = 0; i < b.celulas.length; i += b.cols) {
        const cels = b.celulas.slice(i, i + b.cols).map(r => linhas(r, cw - 6)[0]);
        faixas.push({ antes: 0, h: ch, depois: 0, des: topo => cels.forEach((c, j) => { const x = MG + j * cw; pintar([{ l: [x, topo, x + cw, topo, x + cw, topo - ch, x, topo - ch, x, topo - 0.25], e: 0.5, c: cinza }], 0, 0); pintar(c.it, x + (cw - c.w) / 2, topo - ch / 2 - 3.9); }) });
      }
    }
  }
  nova();
  const alt = f => f.antes + f.h + f.depois, util = H - 2 * MG;
  for (let i = 0; i < faixas.length;) {
    if (faixas[i].quebra) { if (y < H - MG) nova(); i++; continue; }
    let j = i, soma = 0; while (faixas[j] && !faixas[j].quebra) { soma += alt(faixas[j]); if (!faixas[j++].junto) break; }
    const cabe = f => y - (y < H - MG ? f.antes : 0) - f.h >= MG - 0.5;
    if (y < H - MG && soma - faixas[j - 1].depois > y - MG && soma <= util) nova(); // o grupo vai inteiro para a página seguinte
    for (; i < j; i++) { const f = faixas[i]; if (!cabe(f) && y < H - MG) nova(); if (y < H - MG) y -= f.antes; f.des(y); y -= f.h + f.depois; }
  }
  fechaPag();
  return pdf.save();
}

/* ---------- um só ponto de entrada ---------- */
async function gerarArquivo(formato, items, titulo, op) {
  const blocos = await montarLista(items, titulo, op);
  return formato === "pdf" ? escreverPdf(blocos, titulo) : formato === "odt" ? escreverOdt(blocos) : escreverDocx(blocos);
}
