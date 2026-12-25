/* Contas de professores e administradores (v3.10.0): entrar, convites, listas salvas, link de lista e comentários.
   Só o site carrega este arquivo (loadStatic, em index.html); o app de revisão do Claude não o usa.
   Alunos não têm conta: para eles, daqui só vale abrir uma lista por link.
   Quem pode o quê é decidido no banco (banco/migracoes/002 e 006); aqui só se escolhe o que mostrar.
   Usa do app: api, el, $, toast, store, load, state, busca, QS, BANCO, garantir, label, saveList, renderAll, renderPanel. */
const CONTA_CSS = `
.conta-ov .panel { display: block; width: min(100%, 520px); }
.conta-corpo { padding: 14px 16px 24px; display: grid; gap: 14px; }
.conta-corpo form, .conta-bloco { display: grid; gap: 8px; }
.conta-corpo h3 { margin: 6px 0 0; font-size: 1rem; }
.conta-corpo .label { margin-top: 4px; }
.conta-abas { display: flex; flex-wrap: wrap; gap: 6px; }
.conta-abas .btn[aria-selected="true"] { background: var(--ink); color: var(--paper); border-color: var(--ink); }
.conta-item { border: 1px solid var(--line); border-radius: var(--r); padding: 10px 12px; display: grid; gap: 6px; }
.conta-item.inativo { opacity: 0.65; }
.conta-item b { overflow-wrap: anywhere; }
.conta-acoes { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
.conta-acoes .btn { padding: 6px 10px; font-size: 0.85rem; min-height: 36px; }
.btn.perigo { color: var(--danger); }
.btn.confirma { background: var(--danger); border-color: var(--danger); color: var(--paper); }
.conta-erro { color: var(--danger); font-size: 0.9rem; margin: 0; }
.conta-link { display: grid; gap: 6px; background: var(--ok-soft); border: 1px solid var(--ok); border-radius: var(--r); padding: 10px 12px; }
.conta-link input { font-family: var(--f-mono); font-size: 0.8rem; background: var(--paper); }
.panel .opts .conta-lista { display: grid; gap: 6px; }
.coment { margin-top: 4px; border-top: 1px dashed var(--line); padding-top: 12px; display: grid; gap: 10px; }
.coment textarea { width: 100%; border: 1px solid var(--line); border-radius: var(--r); background: var(--bg); padding: 8px; resize: vertical; }`;

/* ---------- sessão ---------- */
const conta = { sessao: load("bfv-conta", null), perfil: null };
const guardarSessao = s => { conta.sessao = s; try { s ? localStorage.setItem("bfv-conta", JSON.stringify(s)) : localStorage.removeItem("bfv-conta"); } catch (e) {} };
const auth = (caminho, corpo, op = {}) => api(caminho, corpo, { raiz: "/auth/v1/", repete: false, semConta: true, ...op });
const daResposta = r => ({ acesso: r.access_token, renova: r.refresh_token, vence: Date.now() + r.expires_in * 1000, id: r.user.id, email: r.user.email });
let renovando = null;
chaveConta = async () => {
  if (!conta.sessao) return null;
  if (conta.sessao.vence - Date.now() > 60000) return conta.sessao.acesso;
  renovando = renovando || (async () => {
    const outra = load("bfv-conta", null);   // outra aba pode já ter renovado
    if (outra && outra.id === conta.sessao.id && outra.vence - Date.now() > 60000) { conta.sessao = outra; return; }
    try { guardarSessao(daResposta(await auth("token?grant_type=refresh_token", { refresh_token: conta.sessao.renova }))); }
    catch (e) { if (!e.status || e.status >= 500 || e.status === 429) throw e; sairAqui(); toast("Sua sessão terminou. Entre de novo."); setTimeout(renderAll); }
  })().finally(() => { renovando = null; });
  await renovando;
  return conta.sessao && conta.sessao.acesso;
};
// O que já foi lido com uma conta não fica na tela da outra.
function esquecerLidos() { QS.clear(); state.anims.clear(); comentarios.clear(); busca.res = null; busca.chave = ""; }
function sairAqui() { guardarSessao(null); conta.perfil = null; soltarLista(); esquecerLidos(); botaoConta(); }
async function sair() {
  const acesso = conta.sessao && conta.sessao.acesso;
  sairAqui(); fecharConta(); renderAll();
  if (acesso) fetch(BANCO.url + "/auth/v1/logout?scope=local", { method: "POST", headers: { apikey: BANCO.chave, Authorization: "Bearer " + acesso } }).catch(() => {});
}
async function entrarCom(resposta) {
  if (!resposta.access_token) throw Object.assign(new Error("sem sessão"), { mensagem: "A conta foi criada, mas o projeto ainda pede confirmação por e-mail. Avise o administrador." });
  guardarSessao(daResposta(resposta)); await lerPerfil();
  if (!conta.perfil) { sairAqui(); throw Object.assign(new Error("inativa"), { mensagem: "Esta conta está desativada. Fale com o administrador." }); }
  esquecerLidos(); botaoConta(); renderAll();
}
async function lerPerfil() { conta.perfil = (await api("usuario?select=nome,papel&id=eq." + conta.sessao.id))[0] || null; }
const eAdmin = () => !!conta.perfil && conta.perfil.papel === "administrador";

/* ---------- janela da conta ---------- */
let ovConta = null, focoAntes = null;
function fecharConta() { if (!ovConta) return; ovConta.remove(); ovConta = null; if (focoAntes && focoAntes.isConnected) focoAntes.focus(); }
function janela(titulo, ...corpo) {
  if (!ovConta) {
    focoAntes = document.activeElement;
    ovConta = el("div", { class: "overlay conta-ov", onclick: e => { if (e.target === ovConta) fecharConta(); } }); document.body.append(ovConta);
  }
  const fechar = el("button", { class: "btn ghost", type: "button", text: "Fechar", onclick: fecharConta });
  ovConta.replaceChildren(el("section", { class: "panel", role: "dialog", "aria-modal": "true", "aria-label": titulo }, el("header", {}, el("h2", { text: titulo }), fechar), el("div", { class: "conta-corpo" }, ...corpo)));
  (ovConta.querySelector(".conta-corpo input:not([readonly])") || fechar).focus();
}
// Enquanto a janela está aberta, as teclas não trocam a questão que está atrás.
document.addEventListener("keydown", e => { if (!ovConta) return; if (e.key === "Escape") fecharConta(); if (/^(Arrow|Escape)/.test(e.key)) e.stopPropagation(); }, true);

const campo = (nome, atrs) => { const id = "cta-" + nome; return [el("label", { class: "label", for: id, text: atrs.rotulo }), el("input", { class: "field", id, name: nome, required: true, ...atrs, rotulo: null })]; };
const paragrafo = t => el("p", { class: "note", text: t });
const traduz = e => e.codigo === "invalid_credentials" ? "E-mail ou senha incorretos." : e.codigo === "user_already_exists" || e.codigo === "email_exists" ? "Já existe uma conta com esse e-mail. Use “Entrar”."
  : e.codigo === "weak_password" ? "Senha fraca: use pelo menos 8 caracteres." : e.codigo === "same_password" ? "A senha nova é igual à atual." : e.status === 429 ? "Muitas tentativas. Espere alguns minutos."
  : e.codigo === "email_not_confirmed" ? "O projeto ainda pede confirmação por e-mail. Avise o administrador."
  : /^[A-ZÉ].*[.]$/.test(e.mensagem || "") && !/[Dd]atabase|email|user/.test(e.mensagem) ? e.mensagem : e.status ? "Não deu certo. Tente de novo." : "Sem conexão com o banco. Tente de novo.";
function formulario(campos, botao, aoEnviar) {
  const erro = el("p", { class: "conta-erro", role: "alert" }), b = el("button", { class: "btn primary", type: "submit", text: botao });
  const f = el("form", {}, ...campos.flat(), erro, el("div", {}, b));
  f.addEventListener("submit", async e => {
    e.preventDefault(); b.disabled = true; erro.textContent = "";
    try { await aoEnviar(Object.fromEntries(new FormData(f)), f); } catch (x) { console.warn(x); erro.textContent = traduz(x); } finally { b.disabled = false; }
  });
  return f;
}
// Ação que não se desfaz: o primeiro toque pede confirmação no próprio botão.
function botaoConfirma(texto, pergunta, fn) {
  let t = 0; const b = el("button", { class: "btn perigo", type: "button", text: texto });
  const volta = () => { clearTimeout(t); t = 0; b.textContent = texto; b.classList.remove("confirma"); };
  b.addEventListener("click", () => { if (t) { volta(); fazer(b, fn); } else { b.textContent = pergunta; b.classList.add("confirma"); t = setTimeout(volta, 5000); } });
  return b;
}
async function fazer(b, fn) { b.disabled = true; try { await fn(); } catch (e) { console.warn(e); toast(traduz(e)); } finally { b.disabled = false; } }
const botao = (texto, fn, classe = "btn") => { const b = el("button", { class: classe, type: "button", text: texto }); b.addEventListener("click", () => fazer(b, fn)); return b; };
async function copiar(texto, campoTexto) {
  try { await navigator.clipboard.writeText(texto); toast("Link copiado."); } catch (e) { if (campoTexto) { campoTexto.focus(); campoTexto.select(); } toast("Selecione e copie o link."); }
}
const endereco = parte => location.origin + location.pathname + "#" + parte;
function caixaLink(url, aviso) {
  const i = el("input", { class: "field", readonly: true, value: url, "aria-label": "Link" }); i.addEventListener("focus", () => i.select());
  return el("div", { class: "conta-link" }, el("p", { class: "note", text: aviso }), i, el("div", {}, botao("Copiar link", () => copiar(url, i), "btn primary")));
}
const dia = d => new Date(d).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });
const hora = d => dia(d) + ", " + new Date(d).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });

/* ---------- entrar, aceitar convite, nova senha ---------- */
function telaEntrar(email) {
  janela("Área do professor", paragrafo("O acesso é para professores convidados. Alunos usam o site sem conta."),
    formulario([campo("email", { rotulo: "E-mail", type: "email", autocomplete: "username", value: email || "" }), campo("senha", { rotulo: "Senha", type: "password", autocomplete: "current-password" })], "Entrar", async d => {
      await entrarCom(await auth("token?grant_type=password", { email: d.email.trim(), password: d.senha })); telaConta("listas");
    }), paragrafo("Esqueceu a senha? Peça ao administrador um link para criar outra."));
}
const camposSenha = () => [campo("senha", { rotulo: "Senha (pelo menos 8 caracteres)", type: "password", autocomplete: "new-password", minlength: "8", maxlength: "72" }), campo("senha2", { rotulo: "Repita a senha", type: "password", autocomplete: "new-password", minlength: "8", maxlength: "72" })];
const conferirSenhas = d => { if (d.senha !== d.senha2) throw { status: 400, mensagem: "As duas senhas estão diferentes." }; };
async function telaConvite(codigo) {
  if (conta.perfil) return janela("Convite", paragrafo("Você já está na conta de " + conta.perfil.nome + ". Para usar o convite em outra conta, saia desta e abra o link de novo."), botao("Sair desta conta", sair));
  janela("Convite", paragrafo("Conferindo o convite…"));
  let c; try { c = (await api("rpc/conferir_convite", { p_codigo: codigo }))[0]; } catch (e) { return janela("Convite", el("p", { class: "conta-erro", text: traduz(e) }), botao("Tentar de novo", () => telaConvite(codigo))); }
  if (!c) return janela("Convite", el("p", { class: "conta-erro", text: "Este convite não vale mais: já foi usado ou passou do prazo. Peça outro ao administrador." }), botao("Já tenho conta", () => telaEntrar()));
  janela("Criar sua conta", paragrafo(`Convite de ${c.papel} para ${c.email}.`),
    formulario([el("input", { type: "hidden", name: "email", value: c.email, autocomplete: "username" }), campo("nome", { rotulo: "Seu nome", autocomplete: "name", maxlength: "120" }), ...camposSenha()], "Criar conta", async d => {
      conferirSenhas(d);
      await entrarCom(await auth("signup", { email: c.email, password: d.senha, data: { convite: codigo, nome: d.nome.trim() } })); toast("Conta criada."); telaConta("listas");
    }), paragrafo("Guardamos seu nome, seu e-mail, suas listas e seus comentários, só para o funcionamento do site. Os outros professores veem seu nome nos comentários; seu e-mail só aparece para os administradores."));
}
function telaNovaSenha(codigo) {
  janela("Criar nova senha", formulario(camposSenha(), "Salvar senha", async d => {
    conferirSenhas(d);
    const email = await api("rpc/trocar_senha", { p_codigo: codigo, p_senha: d.senha }, { repete: false, semConta: true });
    if (!email) throw { status: 400, mensagem: "Este link não vale mais. Peça outro ao administrador." };
    await entrarCom(await auth("token?grant_type=password", { email, password: d.senha })); toast("Senha trocada."); telaConta("listas");
  }));
}

/* ---------- conta: listas, comentários, usuários, meus dados ---------- */
const ABAS = { listas: ["Minhas listas", abaListas], comentarios: ["Comentários", abaComentarios], usuarios: ["Usuários", abaUsuarios], dados: ["Meus dados", abaDados] };
let abaAtual = "";
async function telaConta(aba = "listas") {
  if (!conta.perfil) return telaEntrar();
  abaAtual = aba;
  const abas = el("div", { class: "conta-abas", role: "tablist" }, Object.entries(ABAS).filter(([k]) => k !== "usuarios" || eAdmin()).map(([k, [nome]]) => el("button", { class: "btn", type: "button", role: "tab", "aria-selected": String(k === aba), text: nome, onclick: () => telaConta(k) })));
  const corpo = el("div", { class: "conta-bloco" }, paragrafo("Carregando…"));
  janela(conta.perfil.nome, abas, corpo);
  try { const nos = await ABAS[aba][1](); if (corpo.isConnected) corpo.replaceChildren(...nos); }
  catch (e) { console.warn(e); if (corpo.isConnected) corpo.replaceChildren(el("p", { class: "conta-erro", text: traduz(e) }), botao("Tentar de novo", () => telaConta(aba))); }
}

/* A lista aberta da conta: {id, titulo, ids} como estava ao ser salva ou aberta, para saber se mudou. */
let listaConta = load("bfv-lista-conta", null);
function prenderLista(l) { listaConta = l; store("bfv-lista-conta", l); }
function soltarLista() { listaConta = null; try { localStorage.removeItem("bfv-lista-conta"); } catch (e) {} aoAbrirPainel(); }
const tituloAtual = () => $("listTitle").value.trim() || "Lista de exercícios — Física";
const listaMudou = () => listaConta ? listaConta.titulo !== tituloAtual() || String(listaConta.ids) !== String(state.list) : state.list.length > 0;
async function salvarLista(nova) {
  if (!state.list.length) { toast("Escolha ao menos uma questão."); return; }
  const titulo = tituloAtual(), ids = [...state.list];
  if (ids.length > 200) { toast("Uma lista salva tem no máximo 200 questões."); return; }
  try {
    const id = await api("rpc/salvar_lista", { p_id: nova || !listaConta ? null : listaConta.id, p_titulo: titulo, p_questoes: ids }, { repete: false });
    prenderLista({ id, titulo, ids }); toast("Lista salva na conta."); aoAbrirPainel();
  } catch (e) { if (e.codigo === "P0002") { soltarLista(); toast("Essa lista foi excluída da conta. Salve de novo para criar outra."); } else throw e; }
}
const lerListas = async () => (await api("lista?select=id,titulo,link,atualizado_em,lista_questao(questao_id,ordem)&order=atualizado_em.desc")).map(({ lista_questao, ...l }) => ({ ...l, ids: lista_questao.sort((a, b) => a.ordem - b.ordem).map(q => q.questao_id) }));
const mudarLink = (l, link) => api("lista?id=eq." + l.id, { link }, { metodo: "PATCH", repete: false });
function abrirLista(l) {
  state.list = [...l.ids]; $("listTitle").value = l.titulo; prenderLista({ id: l.id, titulo: l.titulo, ids: l.ids });
  saveList(); fecharConta(); renderViewer(); $("listBtn").click();
}
async function abaListas() {
  const ls = await lerListas();
  if (!ls.length) return [paragrafo("Você ainda não salvou nenhuma lista. Escolha as questões, abra “Minha lista” e toque em “Salvar na conta”.")];
  return ls.map(l => el("article", { class: "conta-item" }, el("b", { text: l.titulo }),
    paragrafo(`${l.ids.length} ${l.ids.length === 1 ? "questão" : "questões"} · salva em ${hora(l.atualizado_em)}`),
    l.link ? caixaLink(endereco("lista=" + l.link), "Link para os alunos. Quem tiver o link abre a lista, sem conta, sempre na versão salva.") : null,
    el("div", { class: "conta-acoes" },
      listaMudou() ? botaoConfirma("Abrir", "Trocar a lista atual, que não foi salva?", () => abrirLista(l)) : botao("Abrir", () => abrirLista(l)),
      l.link ? botaoConfirma("Desfazer o link", "O link para de funcionar. Confirmar?", async () => { await mudarLink(l, null); await telaConta("listas"); })
        : botao("Criar link para os alunos", async () => { await mudarLink(l, crypto.randomUUID()); await telaConta("listas"); }),
      botaoConfirma("Excluir", "Excluir de vez?", async () => { await api("lista?id=eq." + l.id, null, { metodo: "DELETE", repete: false }); if (listaConta && listaConta.id === l.id) soltarLista(); await telaConta("listas"); }))));
}
async function abaComentarios() {
  const cs = await api("comentario?select=id,questao_id,texto,criado_em,usuario(nome)&order=criado_em.desc&limit=50");
  if (!cs.length) return [paragrafo("Nenhum comentário ainda. Eles são escritos embaixo de cada questão, e os alunos não os veem.")];
  await garantir([...new Set(cs.map(c => c.questao_id))]);
  return [paragrafo("Os 50 mais recentes. Os alunos não veem os comentários."), ...cs.map(c => el("article", { class: "conta-item" }, el("b", { text: QS.has(c.questao_id) ? label(QS.get(c.questao_id)) : c.questao_id }), umComentario(c),
    el("div", { class: "conta-acoes" }, botao("Ver a questão", () => verQuestao(c.questao_id)))))];
}
function verQuestao(id) {
  busca.fixa = null; state.sel.clear(); state.bancas.clear(); state.anos.clear(); state.tipos.clear(); savePrefs();
  state.cur = id; state.showRes = false; busca.chave = ""; fecharConta(); renderAll(); $("viewer").scrollIntoView({ block: "start" });
}
async function abaUsuarios() {
  const [us, cs] = await Promise.all([api("rpc/listar_usuarios", {}), api("convite?select=id,email,papel,vence_em&usado_em=is.null&order=criado_em.desc")]);
  const resultado = el("div"), papel = el("select", { class: "field", name: "papel", id: "cta-papel" }, el("option", { value: "professor", text: "Professor" }), el("option", { value: "administrador", text: "Administrador" }));
  const convidar = formulario([campo("email", { rotulo: "E-mail de quem será convidado", type: "email", autocomplete: "off" }), [el("label", { class: "label", for: "cta-papel", text: "Papel" }), papel]], "Criar convite", async (d, f) => {
    const email = d.email.trim().toLowerCase();
    if (us.some(u => u.email === email)) throw { status: 400, mensagem: "Esse e-mail já tem conta." };
    const codigo = await api("rpc/criar_convite", { p_email: email, p_papel: d.papel }, { repete: false });
    f.reset(); resultado.replaceChildren(caixaLink(endereco("convite=" + codigo), `Envie este link a ${email}, por WhatsApp ou e-mail. Vale 7 dias, para uma conta só, e não aparece de novo depois que você sair desta tela.`));
  });
  const vale = c => new Date(c.vence_em) > new Date();
  return [el("h3", { text: "Convidar" }), convidar, resultado,
    ...(cs.length ? [el("h3", { text: "Convites não usados" }), ...cs.map(c => el("article", { class: "conta-item" + (vale(c) ? "" : " inativo") }, el("b", { text: c.email }), paragrafo(`${c.papel} · ${vale(c) ? "vale até " : "venceu em "}${hora(c.vence_em)}`),
      el("div", { class: "conta-acoes" }, botaoConfirma("Cancelar convite", "O link para de funcionar. Confirmar?", async () => { await api("convite?id=eq." + c.id, null, { metodo: "DELETE", repete: false }); await telaConta("usuarios"); }))))] : []),
    el("h3", { text: `Usuários (${us.length})` }), ...us.map(u => { const link = el("div"), eu = u.id === conta.sessao.id;
      return el("article", { class: "conta-item" + (u.ativo ? "" : " inativo") }, el("b", { text: u.nome + (eu ? " (você)" : "") }), paragrafo(`${u.email} · ${u.papel}${u.ativo ? "" : " · desativado"} · último acesso: ${u.ultimo_acesso ? dia(u.ultimo_acesso) : "nunca"}`), link,
        eu ? null : el("div", { class: "conta-acoes" },
          u.ativo ? botao("Link de nova senha", async () => { const c = await api("rpc/criar_troca_senha", { p_usuario: u.id }, { repete: false }); link.replaceChildren(caixaLink(endereco("senha=" + c), `Envie este link a ${u.nome}. Vale 1 dia e uma vez só.`)); }) : null,
          u.ativo ? botaoConfirma("Desativar", "Perde o acesso na hora. Confirmar?", async () => { await api("usuario?id=eq." + u.id, { ativo: false }, { metodo: "PATCH", repete: false }); await telaConta("usuarios"); })
            : botao("Reativar", async () => { await api("usuario?id=eq." + u.id, { ativo: true }, { metodo: "PATCH", repete: false }); await telaConta("usuarios"); }))); })];
}
async function abaDados() {
  return [paragrafo(`${conta.sessao.email} · ${conta.perfil.papel}`), el("h3", { text: "Trocar a senha" }),
    formulario(camposSenha(), "Trocar senha", async (d, f) => { conferirSenhas(d); await auth("user", { password: d.senha }, { metodo: "PUT", semConta: false }); f.reset(); toast("Senha trocada."); }),
    el("h3", { text: "Sair" }), el("div", {}, botao("Sair da conta", sair))];
}

/* ---------- "Minha lista", para quem tem conta ---------- */
aoAbrirPainel = () => {
  let box = $("contaLista"); if (!box) { box = el("div", { class: "conta-lista", id: "contaLista" }); $("listTitle").after(box); }
  if (!conta.perfil) { box.replaceChildren(); return; }
  const mudou = listaMudou();
  box.replaceChildren(paragrafo(listaConta ? mudou ? `Alterações não salvas em “${listaConta.titulo}”.` : "Lista salva na sua conta." : "Esta lista está só neste navegador."),
    el("div", { class: "conta-acoes" }, !listaConta ? botao("Salvar na conta", () => salvarLista(true), "btn primary") : mudou ? botao("Salvar alterações", () => salvarLista(false), "btn primary") : null,
      listaConta && mudou ? botao("Salvar como nova", () => salvarLista(true)) : null, botao("Minhas listas", async () => { $("overlay").hidden = true; await telaConta("listas"); })));
};

/* ---------- comentários embaixo da questão ---------- */
const comentarios = new Map();   // idQuestao -> comentários já lidos
const umComentario = c => el("div", { class: "rev-com" }, el("div", { class: "rev-com-cab" }, el("b", { text: c.usuario ? c.usuario.nome : "Usuário removido" }), el("time", { datetime: c.criado_em, text: hora(c.criado_em) })), el("p", { text: c.texto }));
const lerComentarios = async id => { comentarios.set(id, await api("comentario?select=id,texto,criado_em,usuario(nome)&order=criado_em&questao_id=eq." + encodeURIComponent(id))); };
extraQuestao = q => {
  if (!conta.perfil) return "";
  const id = q._id, hist = el("div", { class: "rev-hist" }), box = el("section", { class: "coment", "aria-label": "Comentários dos professores" }, hist);
  const mostrar = () => { const l = comentarios.get(id); hist.replaceChildren(el("div", { class: "rev-tit", text: "Comentários dos professores" + (l && l.length ? ` (${l.length})` : "") }), ...(!l ? [paragrafo("Carregando…")] : l.length ? l.map(umComentario) : [paragrafo("Nenhum comentário ainda. Os alunos não veem os comentários.")])); };
  const atualizar = () => lerComentarios(id).then(mostrar, e => { console.warn(e); if (!comentarios.has(id)) hist.replaceChildren(paragrafo("Não consegui carregar os comentários.")); });
  mostrar(); atualizar();
  const ta = el("textarea", { rows: "2", maxlength: "5000", placeholder: "Comentar esta questão ou apontar um erro", "aria-label": "Novo comentário" });
  ta.value = state.rascunho.get(id) || ""; ta.addEventListener("input", () => state.rascunho.set(id, ta.value));
  box.append(ta, el("div", {}, botao("Comentar", async () => {
    const texto = ta.value.trim(); if (!texto) { ta.focus(); return; }
    await api("comentario", { questao_id: id, texto }, { repete: false }); state.rascunho.delete(id); ta.value = ""; toast("Comentário publicado para os professores."); await atualizar();
  })));
  return box;
};

/* ---------- lista aberta por link (alunos) ---------- */
barraLista = () => {
  const { titulo, ids } = busca.fixa;
  const baixar = () => { state.list = [...ids]; $("listTitle").value = titulo; prenderLista(null); saveList(); renderViewer(); $("listBtn").click(); };
  return [el("span", { class: "summary" }, el("b", { text: titulo }), ` · ${ids.length} ${ids.length === 1 ? "questão" : "questões"}`),
    // O arquivo é baixado de "Minha lista": se já houver outra escolhida ali, pede confirmação antes de trocar.
    state.list.length && String(state.list) !== String(ids) ? botaoConfirma("Baixar esta lista", "Trocar as questões que estão em “Minha lista”?", baixar) : botao("Baixar esta lista", baixar, "btn primary"),
    el("button", { class: "btn ghost", type: "button", text: "Ver todo o banco", onclick: () => { busca.fixa = null; history.replaceState(null, "", location.pathname + location.search); busca.res = null; renderAll(); } })];
};
async function abrirPorLink(link) {
  let l = null;
  if (/^[0-9a-f-]{36}$/i.test(link)) { try { l = (await api("rpc/abrir_lista", { p_link: link }))[0]; } catch (e) { console.warn(e); toast("Não consegui abrir a lista. Recarregue a página para tentar de novo."); return; } }
  if (!l || !l.questoes.length) { busca.fixa = null; toast("Este link de lista não vale mais."); return; }
  busca.fixa = { titulo: l.titulo, ids: l.questoes }; state.cur = l.questoes[0]; state.showRes = false;
}

/* ---------- início ---------- */
function botaoConta() {
  let b = $("contaBtn"); if (!b) { b = el("button", { class: "btn", type: "button", id: "contaBtn", onclick: () => telaConta() }); $("listBtn").after(b); }
  b.textContent = conta.perfil ? conta.perfil.nome.split(" ")[0] : "Área do professor"; b.title = conta.perfil ? "Listas salvas, comentários e conta" : "Entrar com a conta de professor";
}
// Os códigos vêm depois do # para não irem ao servidor, e saem do endereço assim que são lidos.
async function lerEndereco() {
  const m = /^#(convite|senha|lista)=([\w-]+)$/.exec(location.hash); if (!m) return null;
  if (m[1] === "lista") { await abrirPorLink(m[2]); return null; }
  history.replaceState(null, "", location.pathname + location.search);
  return () => m[1] === "convite" ? telaConvite(m[2]) : telaNovaSenha(m[2]);
}
async function iniciarConta() {
  document.head.append(el("style", { text: CONTA_CSS }));
  if (conta.sessao) { try { await lerPerfil(); if (!conta.perfil && conta.sessao) { sairAqui(); toast("Esta conta está desativada."); } } catch (e) { console.warn(e); } }
  botaoConta();
  const tela = await lerEndereco(); if (tela) tela();
  window.addEventListener("hashchange", async () => { const t = await lerEndereco(); if (t) t(); else renderAll(); });
  if (listaConta) $("listTitle").value = listaConta.titulo;
  $("listTitle").addEventListener("input", aoAbrirPainel);   // não "change": ao tocar em Salvar, ele redesenharia o botão antes do toque valer
  $("listItems").addEventListener("click", () => setTimeout(aoAbrirPainel));
  $("clearList").addEventListener("click", soltarLista);
}
