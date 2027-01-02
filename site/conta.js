/* conta: sessão da pessoa, guarda da carteira e sincronização dos dados da carteira com a conta.
   Só é usado por quem tem sessão; quem não entrou não baixa nada daqui. */
(function () {
  if (window.EU_CONTA) return;
  var URL_SB = "https://trejgqstbpbcimofftcm.supabase.co";
  var CHAVE = "sb_publishable_DN0QvQtJpfhOifM8bRGrug_4PfO6svS"; /* chave publicável: pode ficar no navegador */
  var TOKEN = "sb-trejgqstbpbcimofftcm-auth-token";
  var CHAVES = ["eu_lanc", "eu_cart", "eu_fav", "eu_meta", "eu_metas_cl", "eu_metas_setor", "eu_pm", "eu_alvos", "eu_ir", "eu_rf"]; /* o que a carteira guarda no aparelho; eu_rf = renda fixa e fundos */
  var C = window.EU_CFG || {}, B = C.base || "";
  var noApp = C.app === "";

  var ls = null;
  try { ls = window.localStorage; } catch (e) { }
  var origSet = Storage.prototype.setItem, origRem = Storage.prototype.removeItem;

  function lerToken() { try { var t = JSON.parse(ls.getItem(TOKEN)); return t && t.user ? t : null; } catch (e) { return null; } }
  var tk = ls ? lerToken() : null;
  var EU = window.EU_CONTA = { logado: !!tk, usuario: tk ? tk.user : null };
  var sb = null, sincronizado = false, espera = null;

  function cliente() {
    if (sb) return Promise.resolve(sb);
    return new Promise(function (ok, no) {
      function cria() { sb = window.supabase.createClient(URL_SB, CHAVE); ok(sb); }
      if (window.supabase) return cria();
      var s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js";
      s.integrity = "sha384-0w2KAL2YHP6wKOkUDzkCDGgVvfmHnj02DHeQ6XcHOgTfFsGyonKOpShMH1x6nk9o"; s.crossOrigin = "anonymous"; /* arquivo travado: se o CDN mudar um byte, o navegador recusa */
      s.onload = cria; s.onerror = no; document.head.appendChild(s);
    });
  }

  function coletar() {
    var d = {};
    CHAVES.forEach(function (k) { var v = ls.getItem(k); if (v != null) d[k] = v; });
    return d;
  }
  function enviar() {
    if (!EU.logado || !sincronizado || !EU.usuario) return Promise.resolve();
    return cliente().then(function (c) {
      return c.from("carteira_usuario").upsert({ user_id: EU.usuario.id, dados: coletar(), atualizado: new Date().toISOString() }, { onConflict: "user_id" });
    }).catch(function () { });
  }
  function agenda() { clearTimeout(espera); espera = setTimeout(enviar, 800); }

  /* qualquer gravação de uma chave da carteira sobe para a conta */
  try {
    Storage.prototype.setItem = function (k) { origSet.apply(this, arguments); if (this === ls && CHAVES.indexOf(k) > -1) agenda(); };
    Storage.prototype.removeItem = function (k) { origRem.apply(this, arguments); if (this === ls && CHAVES.indexOf(k) > -1) agenda(); };
  } catch (e) { }

  function puxar(uid) {
    return sb.from("carteira_usuario").select("dados").eq("user_id", uid).maybeSingle().then(function (r) {
      if (r.error) throw r.error;
      if (r.data && r.data.dados) { /* a conta manda: o que ela tem substitui o que estava no aparelho */
        var d = r.data.dados;
        CHAVES.forEach(function (k) { if (typeof d[k] === "string") origSet.call(ls, k, d[k]); else origRem.call(ls, k); });
        return;
      }
      /* conta nova: o que já existe neste aparelho vira a carteira dela */
      var local = coletar();
      if (Object.keys(local).length) return sb.from("carteira_usuario").upsert({ user_id: uid, dados: local, atualizado: new Date().toISOString() }, { onConflict: "user_id" });
    });
  }

  /* a carteira só abre para quem entrou; quem não entrou vê a prévia com o convite para entrar */
  EU.guarda = function () { return EU.logado; };
  EU.telaBloqueada = function () {
    if (!document.getElementById("eu-bloq-css")) {
      var st = document.createElement("style"); st.id = "eu-bloq-css";
      st.textContent = ".cb-palco{position:relative;overflow:hidden;background:radial-gradient(120% 90% at 20% 0%,#4B6A5E 0%,#1F2A27 45%,#121315 100%);border-radius:20px;padding:26px 28px;margin-top:8px}" +
        ".cb-palco img{display:block;width:100%;height:auto;border-radius:14px}.cb-ent{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;padding:24px}" +
        ".cb-cartao{display:flex;flex-direction:column;align-items:center;gap:10px;background:rgba(255,255,255,.94);border:1px solid #DCE6E0;border-radius:18px;padding:28px 36px;box-shadow:0 18px 44px rgba(17,18,20,.16);max-width:520px}" +
        ".cb-cad{width:46px;height:46px;border-radius:50%;background:#2D5A4C;color:#fff;display:grid;place-items:center}.cb-cad svg{width:22px;height:22px}" +
        ".cb-cartao .cb-t{margin:0;font:800 26px 'Euanaliso Rounded',sans-serif;color:#111214}.cb-cartao p{margin:0;color:#3A3D45;font-size:16px}.cb-cartao small{color:#6B7280;font-size:13px}.cb-cartao small a{color:#2D5A4C;font-weight:700}" +
        ".cb-cartao .cb-btn{display:inline-flex;align-items:center;justify-content:center;padding:13px 30px;border-radius:12px;background:#2D5A4C;color:#fff;font:700 15px 'Euanaliso Rounded',sans-serif;margin-top:4px}.cb-cartao .cb-btn:hover{background:#244A3E}" +
        "@media(max-width:700px){.cb-palco{padding:10px}.cb-palco img{height:380px;object-fit:cover}.cb-cartao{padding:18px 20px}.cb-cartao .cb-t{font-size:20px}.cb-cartao p{font-size:14px}}";
      document.head.appendChild(st);
    }
    var volta = encodeURIComponent("app/index.html" + (location.hash || "#/carteira"));
    return '<div class="crumb"><a href="#/">Início</a> › Minha carteira</div><div class="ph"><div><h1>Gerenciador de Carteira</h1></div></div>' +
      '<div class="cb-palco"><img src="' + B + 'assets/carteira-previa.svg" alt="Prévia do gerenciador de carteira do euanaliso" width="1120" height="520">' +
      '<div class="cb-ent"><div class="cb-cartao"><span class="cb-cad" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg></span>' +
      '<p class="cb-t">Sua carteira, do seu jeito</p><p>Faça login para montar, editar e acompanhar a sua carteira.</p>' +
      '<a class="cb-btn" href="' + B + 'entrar.html?volta=' + volta + '">Entrar</a>' +
      '<small>Ainda não tem conta? <a href="' + B + 'entrar.html?volta=' + volta + '#cadastro">Crie grátis</a></small></div></div></div>';
  };

  EU.pronto = (!tk ? Promise.resolve(false) : cliente().then(function (c) { return c.auth.getSession(); }).then(function (r) {
    var s = r.data && r.data.session;
    if (!s) { EU.logado = false; EU.usuario = null; return false; }
    EU.usuario = s.user;
    if (!noApp) return true; /* nas páginas abertas basta manter a sessão viva */
    return puxar(s.user.id).then(function () { sincronizado = true; return true; });
  }).catch(function () { return EU.logado; })).then(function (ok) {
    return ok;
  });

  /* exclusão da conta (direito do titular, LGPD): a função excluir_minha_conta no Supabase apaga a carteira e o usuário.
     A chave de administrador não existe aqui: a função roda no servidor e só age sobre quem está logado. */
  EU.excluirConta = function (confirmacao) {
    var antes = sincronizado;
    clearTimeout(espera); sincronizado = false; /* nada mais sobe para a conta enquanto ela é apagada */
    return cliente().then(function (c) {
      return c.rpc("excluir_minha_conta", { confirmacao: String(confirmacao || "") }).then(function (r) {
        if (r.error) throw r.error;
        return c.auth.signOut({ scope: "local" }).catch(function () { });
      });
    }).then(function () {
      EU.logado = false; EU.usuario = null;
      CHAVES.forEach(function (k) { try { origRem.call(ls, k); } catch (e) { } });
      try { Object.keys(ls).filter(function (k) { return k.indexOf("sb-") === 0; }).forEach(function (k) { origRem.call(ls, k); }); } catch (e) { }
      return true;
    }, function (e) { sincronizado = antes; throw e; });
  };

  EU.sair = function () {
    return cliente().then(function (c) { return c.auth.signOut(); }).catch(function () { }).then(function () {
      CHAVES.forEach(function (k) { try { origRem.call(ls, k); } catch (e) { } });
      location.href = B + (C.home || "index.html");
    });
  };
})();
