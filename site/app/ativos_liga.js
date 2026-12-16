/* Todos os ativos negociados na B3 (ativos/lista.js) entram nas listas, na busca, nos rankings e nas ferramentas.
   A lista é leve; o histórico, os dividendos e os balanços de cada papel ficam em ativos/<CÓDIGO>.js e só são
   baixados quando a tela precisa deles. */
(function () {
  var L = window.EU_B3, K = window.EU_KIT, BR = window.EU_BR;
  if (!L || !K || !BR) return;
  var CLS = ["acoes", "fiis", "etfs", "bdrs"], TRACO = {}, PASTA = ((window.EU_CFG || {}).base || "../") + "ativos/", espera = {};
  var R = window.EU_ATIVOS = {};

  CLS.forEach(function (cl) {
    var tem = {}, cols = L.cols[cl];
    K.U[cl].forEach(function (x) { tem[x.t] = x; });
    L[cl].forEach(function (v) {
      var o = {}; cols.forEach(function (c, i) { o[c] = v[i] == null ? null : v[i]; });
      if (o.traco) TRACO[o.t] = o.traco;
      var x = tem[o.t];
      if (x) { x.emp = o.emp; if (x.liq == null) x.liq = o.liq; return; } /* já veio completo em mercado.js */
      x = { cl: cl, cur: "R$", real: true, leve: true, hist: [], prov: (L.prov[o.t] || []), br: { receita: o.rec == null ? null : o.rec * 1e9, ml: o.ml } };
      ["t", "n", "s", "p", "d", "a", "dy", "pl", "pvp", "roe", "vm", "liq", "emp", "tipo", "ult", "patr", "dy5", "np"].forEach(function (c) { x[c] = o[c] === undefined ? null : o[c]; });
      x.vari = { "1M": o.v1, "6M": o.v6, "1A": o.a, "24M": o.v24 };
      x.meses = []; for (var m = 0; m < 12; m++) if ((o.meses || 0) >> m & 1) x.meses.push(m);
      if (cl === "acoes") x.teto = x.dy ? x.p * x.dy / 100 / 0.06 : null;
      if (cl === "fiis") x.vm = x.patr;
      K.U[cl].push(x);
    });
  });

  /* ETFs americanos e irlandeses (fora/lista.js), com o arquivo de cada um em fora/<CÓDIGO>.js */
  var F = window.EU_FORA, PASTAF = PASTA.replace(/ativos\/$/, "fora/");
  if (F) {
    K.FORA.length = 0;
    F.etfs.forEach(function (v) {
      var o = {}; F.cols.forEach(function (c, i) { o[c] = v[i] == null ? null : v[i]; });
      if (o.traco) TRACO[o.t] = o.traco;
      K.FORA.push({ cl: "etfs", cur: "US$", fora: o.dom, real: true, leve: true, hist: [], prov: [], br: {}, t: o.t, n: o.n, s: o.s, p: o.p, d: o.d, a: o.a, liq: o.liq, renda: o.renda,
        dy: null, pl: null, pvp: null, roe: null, vm: null, vari: { "1M": o.v1, "6M": o.v6, "1A": o.a, "24M": o.v24 }, meses: [] });
    });
  }

  /* destaques e rankings: só papel com negócio todo dia, para uma alta de poucos negócios não virar manchete */
  R.MINIMO = { acoes: 5, fiis: 1 }; /* R$ milhões por dia, em média */
  R.negociado = function (x) { var m = R.MINIMO[x.cl || ""]; return !m || x.liq == null || (x.liq >= m && (x.cl !== "acoes" || x.p >= 1)); };
  /* a mesma empresa com ON, PN e unit aparece uma vez nos rankings da empresa inteira: fica o papel mais negociado */
  R.umaPorEmpresa = function (l) {
    var m = {}; l.forEach(function (x) { var k = x.emp || x.t; if (!m[k] || (x.liq || 0) > (m[k].liq || 0)) m[k] = x; });
    return l.filter(function (x) { return m[x.emp || x.t] === x; });
  };

  /* linha miúda dos últimos 12 meses, desenhada com o traço que veio na lista */
  R.mini = function (t, w, h) {
    var s = TRACO[t]; if (!s) return null;
    w = w || 90; h = h || 26;
    var d = ""; for (var i = 0; i < s.length; i++) d += (i ? "L" : "M") + (1 + i * (w - 2) / (s.length - 1 || 1)).toFixed(1) + " " + (h - 2 - (s.charCodeAt(i) - 48) / 70 * (h - 4)).toFixed(1);
    return '<svg class="spk" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + " " + h + '" aria-hidden="true"><path d="' + d + '"/></svg>';
  };
  var mini0 = K.mini;
  K.mini = function (chave, v12, w, h) { return BR.H[chave] ? mini0(chave, v12, w, h) : R.mini(chave, w, h) || mini0(chave, v12, w, h); };
  /* enquanto o histórico não chegou, nada de curva inventada */
  var precos0 = K.precos;
  K.precos = function (x, per) { return x.leve ? [{ d: new Date(), v: x.p }, { d: new Date(), v: x.p }] : precos0(x, per); };

  /* ---------- arquivo de cada ativo ---------- */
  window.EU_ATIVO = function (t, o) {
    CLS.forEach(function (cl) {
      K.todos(cl).forEach(function (x) {
        if (x.t !== t || !x.leve) return;
        var h = o.hist || [], u = h[h.length - 1], dia = x.fora ? F.dia : L.dia;
        /* o arquivo é do fim do dia; o preço de agora vem da lista */
        if (u && x.p != null) { if (dia > u[0]) h.push([dia, x.p]); else if (dia === u[0]) u[1] = x.p; }
        x.br = o; x.hist = h; x.prov = o.prov || []; x.leve = false; x.falhou = false;
        if (h.length > 1) BR.H[t] = h;
      });
    });
  };
  function um(x, fim) {
    if (espera[x.t]) return espera[x.t].push(fim);
    espera[x.t] = [fim];
    var s = document.createElement("script"), pronto = function (ruim) { if (x.leve) x.falhou = true; var l = espera[x.t]; delete espera[x.t]; s.remove(); l.forEach(function (f) { f(); }); };
    s.src = x.fora ? PASTAF + x.t + ".js?d=" + F.lote : PASTA + x.t + ".js?d=" + L.lote; s.onload = pronto; s.onerror = pronto;
    document.head.appendChild(s);
  }
  /* traz o que falta de cada ativo da lista e chama fim(); sem nada a trazer, chama na hora */
  R.garantir = function (l, fim) {
    var f = l.filter(function (x) { return x && x.leve; }), n = f.length;
    if (!n) return fim();
    f.forEach(function (x) { um(x, function () { if (!--n) fim(); }); });
  };
  /* o que a tela deste endereço precisa antes de abrir */
  R.precisa = function (path, q) {
    var s = path.split("/"), l = [];
    if (s.length === 2 && CLS.indexOf(s[0]) >= 0) l.push(K.achar(s[0], s[1]));
    if (path === "comparador") { var c = CLS.indexOf(q.get("c")) >= 0 ? q.get("c") : "acoes"; if (q.get("t")) l.push(K.achar(c, q.get("t"))); l = l.concat(K.U[c].slice(0, 2)); }
    return l.filter(function (x) { return x && x.leve && !x.falhou; });
  };
  R.falhou = function (path) { var s = path.split("/"), x = s.length === 2 && CLS.indexOf(s[0]) >= 0 && K.achar(s[0], s[1]); return !!(x && x.leve && x.falhou && (x.falhou = false, true)); };
})();
