/* Página de FIIs (#/fiis). TODOS os números aqui são de EXEMPLO, só para ver o desenho pronto.
   No site de verdade vêm da brapi e da CVM, com fonte e data. */
(function () {
  var F = window.fmt, X = window.EU_ACOES, HOJE = new Date(2026, 11, 5);

  // ticker, nome, tipo, segmento, preço, % dia, % 12 meses, P/VP, dividend yield, liquidez diária (R$ mi), patrimônio (R$ bi)
  var BASE = [
    ["KNCR11", "Kinea Rendimentos", "Papel", "Recebíveis (CRI)", 103.20, -0.10, 3.1, 1.00, 12.1, 14.2, 6.3], ["KNIP11", "Kinea Índices", "Papel", "Recebíveis (CRI)", 91.40, 0.22, -1.8, 0.95, 11.4, 11.8, 7.5],
    ["KNSC11", "Kinea Securities", "Papel", "Recebíveis (CRI)", 8.85, 0.11, 2.4, 0.99, 12.4, 4.1, 1.6], ["HGCR11", "CSHG Recebíveis", "Papel", "Recebíveis (CRI)", 98.10, -0.25, 1.2, 0.98, 12.0, 3.0, 1.6],
    ["CPTS11", "Capitânia Securities", "Papel", "Recebíveis (CRI)", 7.42, 0.68, -3.5, 0.86, 13.1, 7.6, 2.9], ["IRDM11", "Iridium Recebíveis", "Papel", "Recebíveis (CRI)", 62.30, -1.12, -9.4, 0.80, 13.8, 3.4, 2.4],
    ["RBRR11", "RBR Rendimento", "Papel", "Recebíveis (CRI)", 84.60, 0.30, 0.6, 0.92, 11.9, 2.2, 1.3], ["MCCI11", "Mauá Capital", "Papel", "Recebíveis (CRI)", 90.20, -0.44, 4.8, 0.97, 11.6, 2.6, 1.5],
    ["HGLG11", "Pátria Logística", "Tijolo", "Logística", 156.40, -0.45, 2.7, 0.95, 8.6, 9.8, 5.1], ["BTLG11", "BTG Logística", "Tijolo", "Logística", 99.80, -0.20, 6.9, 0.96, 8.9, 9.1, 4.2],
    ["XPLG11", "XP Log", "Tijolo", "Logística", 97.30, 0.52, 1.4, 0.89, 9.3, 4.7, 3.4], ["BRCO11", "Bresco Logística", "Tijolo", "Logística", 108.90, 0.14, 5.3, 0.93, 9.0, 2.1, 1.7],
    ["XPML11", "XP Malls", "Tijolo", "Shoppings", 108.50, -0.80, 4.0, 0.94, 9.1, 10.3, 4.4], ["VISC11", "Vinci Shopping Centers", "Tijolo", "Shoppings", 104.20, 0.37, -0.9, 0.88, 9.5, 4.9, 3.3],
    ["HGBS11", "Hedge Brasil Shopping", "Tijolo", "Shoppings", 19.85, 0.05, 3.8, 0.91, 9.7, 1.9, 2.5], ["PVBI11", "VBI Prime Properties", "Tijolo", "Lajes corporativas", 79.60, -1.48, -12.3, 0.76, 8.2, 3.8, 2.9],
    ["HGRE11", "Pátria Escritórios", "Tijolo", "Lajes corporativas", 112.70, 0.93, -4.6, 0.72, 9.4, 2.0, 1.8], ["TRXF11", "TRX Real Estate", "Tijolo", "Renda urbana", 101.90, 0.41, 7.8, 1.01, 10.9, 6.4, 2.2],
    ["KNRI11", "Kinea Renda Imobiliária", "Híbrido", "Lajes e logística", 141.30, 0.08, 1.9, 0.90, 8.5, 6.0, 4.0], ["MXRF11", "Maxi Renda", "Híbrido", "Híbrido", 9.62, -0.31, 2.2, 0.99, 12.6, 16.5, 3.0],
    ["TGAR11", "TG Ativo Real", "Híbrido", "Desenvolvimento", 92.40, -2.14, -14.8, 0.81, 14.2, 5.2, 2.7], ["HFOF11", "Hedge Top FOFII", "Fundo de fundos", "Cotas de FIIs", 68.20, 1.36, 8.1, 0.85, 10.8, 1.8, 1.9],
    ["KFOF11", "Kinea FoF", "Fundo de fundos", "Cotas de FIIs", 82.50, 0.77, 6.2, 0.88, 10.5, 0.9, 0.6], ["RURA11", "Itaú Asset Rural", "Fiagro", "Agronegócio", 8.91, 1.02, -2.9, 0.93, 13.4, 2.8, 1.5],
    ["SNAG11", "Suno Agro", "Fiagro", "Agronegócio", 9.78, 0.20, 5.6, 1.02, 12.9, 1.6, 0.6], ["XPCA11", "XP Crédito Agro", "Fiagro", "Agronegócio", 7.95, -0.75, -8.7, 0.86, 14.0, 1.1, 0.4],
    ["VGIA11", "Valora Agro", "Fiagro", "Agronegócio", null, null, null, null, null, null, null]
  ];
  var A = BASE.map(function (x) { return { t: x[0], n: x[1], tipo: x[2], s: x[3], p: x[4], d: x[5], a: x[6], pvp: x[7], dy: x[8], liq: x[9], pl: x[10] }; });
  A.forEach(function (x) {
    x.ult = Math.round(x.p * x.dy / 12) / 100;                          // último rendimento por cota, em R$
    x.dy5 = Math.round(x.dy * (0.85 + (X.semente(x.t) % 30) / 100) * 10) / 10;
  });

  var IFIX = 3612, PER = { "1M": [22, 3588, 1], "6M": [60, 3470, 6], "1A": [52, 3355, 12], "5A": [60, 2790, 60] };
  /* o IFIX de verdade, quando a brapi entregou */
  var ifix = function () { var g = window.EU_BR && window.EU_BR.H.ifix && window.EU_BR.dados.gv.ifix; return g || null; };
  function pontos(per) {
    if (ifix()) return window.EU_BR.serie(window.EU_BR.H.ifix, per);
    var c = PER[per], v = X.serie(X.semente(per + "ifix"), c[0], c[1], IFIX, per === "1M" ? 0.004 : 0.008);
    return v.map(function (y, i) { return { d: new Date(HOJE.getTime() - Math.round(c[2] * 30.4 * (1 - i / (c[0] - 1))) * 864e5), v: i === c[0] - 1 ? IFIX : y }; });
  }

  var dois = function (n) { return (n < 10 ? "0" : "") + n; };
  var data = function (d) { return dois(d.getDate()) + "/" + dois(d.getMonth() + 1) + "/" + String(d.getFullYear()).slice(2); };
  var milhar = function (v) { return Math.round(v).toLocaleString("pt-BR"); };
  var pct = function (v) { return v == null ? "—" : '<span class="pc ' + F.cls(v) + '">' + F.pct(v) + '</span>'; };
  var um = function (v) { return F.num(v, 1); };
  var tr_ = function (v, f) { return v == null ? "—" : f(v); };
  var link = function (t) { return "#/fiis/" + t.toLowerCase(); };
  function mini(t, v12, w, h) {
    if (window.EU_BR && window.EU_BR.H[t]) return window.EU_KIT.mini(t, v12, w, h);
    var tr = window.EU_ATIVOS && window.EU_ATIVOS.mini(t, w, h); if (tr) return tr;
    var v = X.serie(X.semente(t), 26, 100, 100 * (1 + v12 / 100), 0.03), mn = Math.min.apply(null, v), mx = Math.max.apply(null, v);
    var d = v.map(function (y, i) { return (i ? "L" : "M") + (1 + i * (w - 2) / 25).toFixed(1) + " " + (h - 2 - (y - mn) / (mx - mn || 1) * (h - 4)).toFixed(1); }).join("");
    return '<svg class="spk" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + " " + h + '" aria-hidden="true"><path d="' + d + '"/></svg>';
  }
  function nome(x) { return '<a class="atv" href="' + link(x.t) + '">' + window.logo(x.t) + '<span><b>' + x.t + '</b><small>' + x.n + '</small></span></a>'; }
  var por = function (campo, sinal) { var T = window.EU_ATIVOS; return (T ? A.filter(T.negociado) : A).filter(function (x) { return x[campo] != null; }).sort(function (a, b) { return sinal * (a[campo] - b[campo]); }); };
  function linha(x, valor) { return '<div class="lin">' + nome(x) + valor + '</div>'; }
  function cartao(t, corpo, dir) { return '<section class="card"><header><h3>' + t + '</h3><div>' + (dir || "") + '</div></header><div class="cb">' + corpo + '</div></section>'; }
  function botoes(cls, itens, on) { return '<div class="per ' + cls + '">' + itens.map(function (x) { return '<button type="button" data-v="' + x + '"' + (x === on ? ' class="on" aria-pressed="true"' : ' aria-pressed="false"') + '>' + x + '</button>'; }).join("") + '</div>'; }
  var achar = function (t) { return A.filter(function (a) { return a.t === t; })[0]; };

  /* ---------- tabela principal ---------- */
  var COLS = [["t", "Fundo"], ["p", "Preço"], ["d", "Dia"], ["a", "12 meses"], ["pvp", "P/VP"], ["dy", "DY 12m"], ["dy5", "DY médio 5 anos"], ["ult", "Último rendimento"], ["liq", "Liquidez diária"], ["patr", "Patrimônio"], ["s", "Segmento"], ["", "Últimos 12 meses"]];
  var TIPOS = ["Todos", "Papel", "Tijolo", "Híbrido", "Fundo de fundos", "Fiagro"];
  if (window.EU_B3) TIPOS.push("FI-Infra");
  var est = { tipo: "Todos", busca: "", ordem: "liq", sinal: -1, tudo: false };
  function filtrados() {
    var q = est.busca.trim().toLowerCase(), c = est.ordem;
    return A.filter(function (x) { return (est.tipo === "Todos" || x.tipo === est.tipo) && (!q || (x.t + " " + x.n + " " + x.s).toLowerCase().indexOf(q) >= 0); })
      .sort(function (a, b) { if (a[c] == null) return 1; if (b[c] == null) return -1; return est.sinal * (typeof a[c] === "string" ? a[c].localeCompare(b[c]) : a[c] - b[c]); });
  }
  function tabela() {
    var l = filtrados(), v = est.tudo ? l : l.slice(0, 12);
    var th = COLS.map(function (c) {
      if (!c[0]) return '<th>' + c[1] + '</th>';
      var on = c[0] === est.ordem;
      return '<th' + (on ? ' aria-sort="' + (est.sinal > 0 ? "ascending" : "descending") + '"' : '') + '><button type="button" data-o="' + c[0] + '">' + c[1] + (on ? (est.sinal > 0 ? " ▲" : " ▼") : "") + '</button></th>';
    }).join("");
    var tr = v.map(function (x) {
      return '<tr><td>' + nome(x) + '</td><td>' + F.brl(x.p) + '</td><td>' + pct(x.d) + '</td><td>' + pct(x.a) + '</td><td>' + tr_(x.pvp, F.num) + '</td><td>' + F.pct(x.dy, false) + '</td><td>' + F.pct(x.dy5, false) + '</td><td>' + tr_(x.ult, F.brl) +
        '</td><td>' + tr_(x.liq, function (v) { return "R$ " + um(v) + " mi"; }) + '</td><td>' + tr_(x.patr, function (v) { return v < 1 ? "R$ " + F.num(v * 1000, 0) + " mi" : "R$ " + um(v) + " bi"; }) + '</td><td>' + x.s + '</td><td>' + mini(x.t, x.a, 90, 26) + '</td></tr>';
    }).join("");
    var rodape = l.length > 12 ? '<button type="button" class="btn o sm" data-tudo>' + (est.tudo ? "Mostrar menos" : "Mostrar todos (" + l.length + ")") + '</button>' : '';
    return (l.length ? '<div class="tw"><table class="tb tb-a"><thead><tr>' + th + '</tr></thead><tbody>' + tr + '</tbody></table></div>' : '<p class="mut">Nenhum fundo com esse filtro.</p>') + '<div class="pe">' + rodape + '</div>';
  }

  /* ---------- montagem ---------- */
  var per = "1A";
  function diaLista(qual) { return por("d", qual === "Altas" ? -1 : 1).slice(0, 6).map(function (x) { return linha(x, '<span class="vl"><b>' + F.brl(x.p) + '</b>' + pct(x.d) + '</span>'); }).join(""); }
  function html() {
    var com = function (c, s) { return por(c, s).filter(function (x) { return x[c] != null; }); };
    var alta = com("d", -1)[0], baixa = com("d", 1)[0], dy = com("dy", -1)[0];
    var bloco = function (rot, x, valor, extra) { return '<a class="tile dest" href="' + link(x.t) + '"><small>' + rot + '</small><span class="cab">' + window.logo(x.t) + '<b>' + x.t + '</b></span><span class="vv">' + valor + '</span><small>' + extra + '</small></a>'; };
    var g = ifix(), tiles = '<div class="tiles t4"><div class="tile dest"><small>IFIX</small><span class="cab"><b>' + milhar(g ? g.v : IFIX) + '</b></span><span class="vv">' + pct(g ? g.d : 0.31) + '</span>' + mini(g ? "ifix" : "IFIX", g ? g.a : 7.7, 110, 22) + '</div>' +
      bloco("Maior alta do dia", alta, pct(alta.d), F.brl(alta.p)) + bloco("Maior baixa do dia", baixa, pct(baixa.d), F.brl(baixa.p)) + bloco("Maior dividend yield", dy, F.pct(dy.dy, false), "em 12 meses") + '</div>';
    var atalhos = '<div class="filt">' + [["fiis/rankings", "Rankings"], ["rastreador?c=fiis", "Rastreador"], ["comparador?c=fiis", "Comparador"], ["agenda-dividendos?c=fiis", "Agenda de dividendos"], ["fatos-relevantes?c=fiis", "Fatos relevantes"]].map(function (x) { return '<a class="chip f" href="#/' + x[0] + '">' + x[1] + '</a>'; }).join("") + '</div>';
    var graf = cartao("IFIX", '<div class="vlg" id="fvar"></div><div id="gf"></div>', botoes("pf", Object.keys(PER), per));
    var dia = cartao("Altas e baixas do dia", '<div id="fdia">' + diaLista("Altas") + '</div>', botoes("pfd", ["Altas", "Baixas"], "Altas"));
    var rk = function (titulo, lista, valor, rota) { return cartao(titulo, lista.slice(0, 5).map(function (x) { return linha(x, '<span class="vl"><b>' + valor(x) + '</b></span>'); }).join(""), '<a class="mais" href="#/' + rota + '">Ver ranking</a>'); };
    var trio = '<div class="three">' + rk("Maiores dividend yield", por("dy", -1), function (x) { return F.pct(x.dy, false); }, "fiis/rankings/maior-dividend-yield") +
      rk("Menores P/VP", por("pvp", 1), function (x) { return F.num(x.pvp); }, "fiis/rankings") +
      rk("Maior liquidez diária", por("liq", -1), function (x) { return "R$ " + um(x.liq) + " mi"; }, "fiis/rankings/maior-liquidez") + '</div>';
    var sim = cartao("Quanto cairia na conta por mês", '<div class="form"><label>Fundo<select class="inp" id="rf">' + A.map(function (x) { return x.t; }).sort().map(function (t) { return '<option' + (t === "HGLG11" ? " selected" : "") + '>' + t + '</option>'; }).join("") +
      '</select></label><label>Valor a investir (R$)<input class="inp" id="rv" inputmode="decimal" value="10.000,00"></label></div><div id="rr" aria-live="polite"></div><p class="aviso">Repete o último rendimento pago. O próximo pode ser maior ou menor.</p>');
    var todos = cartao("Todos os fundos", '<div class="filt tp">' + TIPOS.map(function (t) { return '<button type="button" class="chip f' + (t === est.tipo ? " on" : "") + '" data-t="' + t + '">' + t + '</button>'; }).join("") + '</div>' +
      '<div class="ft"><input type="search" id="ffb" placeholder="Filtrar por nome, código ou segmento" aria-label="Filtrar fundos" value="' + est.busca.replace(/"/g, "&quot;") + '"></div><div id="ftab">' + tabela() + '</div>', '<span class="mut">clique no título para ordenar</span>');
    var prox = [["KNCR11", "01/12", "12/12"], ["HGLG11", "30/11", "12/12"], ["MXRF11", "01/12", "14/12"], ["XPML11", "10/12", "22/12"], ["BTLG11", "15/12", "24/12"], ["TRXF11", "15/12", "22/12"]];
    /* com a brapi: os rendimentos já anunciados e ainda não pagos */
    if (window.EU_BR && window.EU_BR.dados.fiis) {
      var hoje = new Date().toISOString().slice(0, 10), dm = function (i) { return i.slice(8, 10) + "/" + i.slice(5, 7); };
      prox = [];
      A.forEach(function (x) { (x.prov || []).filter(function (p) { return p[2] >= hoje; }).slice(-1).forEach(function (p) { prox.push([x.t, dm(p[1]), dm(p[2]), p[3], p[2]]); }); });
      prox = prox.sort(function (a, b) { return a[4] < b[4] ? -1 : 1; }).slice(0, 8);
    }
    var ag = cartao("Próximos rendimentos", '<div class="tw"><table class="tb"><thead><tr><th>Fundo</th><th>Data com</th><th>Pagamento</th><th>Valor por cota</th></tr></thead><tbody>' +
      prox.map(function (p) { var x = achar(p[0]); return '<tr><td>' + nome(x) + '</td><td>' + p[1] + '</td><td>' + p[2] + '</td><td>' + F.brl(p[3] == null ? x.ult : p[3]) + '</td></tr>'; }).join("") + '</tbody></table></div>', '<a class="mais" href="#/agenda-dividendos?c=fiis">Ver agenda</a>');
    var ex = "";
    return '<div id="pfiis">' + (window.EU_BR ? window.EU_BR.nota(A, ex) : ex) + (window.EU_CVM.notaPatr(A) ? '<p class="sub">' + window.EU_CVM.notaPatr(A) + '</p>' : '') + '' + atalhos + tiles + '<div class="two-c">' + graf + dia + '</div>' + trio + sim + todos + ag + '</div>';
  }

  function desenhar(m) {
    var P = pontos(per), fim = P[P.length - 1].v, v = (fim / P[0].v - 1) * 100;
    m.querySelector("#fvar").innerHTML = '<b>' + milhar(fim) + '</b><span>' + pct(v) + ' <span class="mut">no período</span></span>';
    window.EU_FICHA.linhas(m.querySelector("#gf"), [{ n: "IFIX", c: "#2D5A4C", p: P }], milhar, "IFIX");
  }
  function simular(m) {
    var x = achar(m.querySelector("#rf").value), v = parseFloat(m.querySelector("#rv").value.replace(/\./g, "").replace(",", ".")), out = m.querySelector("#rr");
    var cotas = isFinite(v) && v > 0 ? Math.floor(v / x.p) : 0;
    if (x.ult == null) { out.innerHTML = '<p class="mut">Sem rendimento registrado para este fundo nesta fonte.</p>'; return; }
    if (!cotas) { out.innerHTML = '<p class="mut">Digite um valor que compre pelo menos uma cota (' + F.brl(x.p) + ').</p>'; return; }
    var mes = cotas * x.ult, k = function (r, v, e) { return '<div class="kp"><small>' + r + '</small><b class="kv">' + v + '</b><small class="mut">' + e + '</small></div>'; };
    out.innerHTML = '<div class="kps">' + k("Cotas", cotas.toLocaleString("pt-BR"), F.brl(cotas * x.p) + " a " + F.brl(x.p)) + k("Por mês", F.brl(mes), F.brl(x.ult) + " por cota") + k("Em 12 meses", F.brl(mes * 12), "se o rendimento se repetir") + '</div>';
  }
  function marcar(grupo, botao) { [].forEach.call(grupo.children, function (x) { x.classList.toggle("on", x === botao); x.setAttribute("aria-pressed", x === botao); }); }
  function ligar(m) {
    var tb = m.querySelector("#ftab");
    desenhar(m); simular(m);
    m.querySelector(".pf").onclick = function (e) { var b = e.target.closest("button"); if (!b) return; per = b.getAttribute("data-v"); marcar(this, b); desenhar(m); };
    m.querySelector(".pfd").onclick = function (e) { var b = e.target.closest("button"); if (!b) return; marcar(this, b); m.querySelector("#fdia").innerHTML = diaLista(b.getAttribute("data-v")); };
    m.querySelector("#rf").onchange = m.querySelector("#rv").oninput = function () { simular(m); };
    m.querySelector("#ffb").oninput = function () { est.busca = this.value; tb.innerHTML = tabela(); };
    m.querySelector(".tp").onclick = function (e) { var b = e.target.closest("button"); if (!b) return; est.tipo = b.getAttribute("data-t"); marcar(this, b); tb.innerHTML = tabela(); };
    tb.onclick = function (e) {
      var o = e.target.closest("[data-o]");
      if (o) { var c = o.getAttribute("data-o"); est.sinal = c === est.ordem ? -est.sinal : (c === "t" || c === "s" ? 1 : -1); est.ordem = c; tb.innerHTML = tabela(); }
      else if (e.target.closest("[data-tudo]")) { est.tudo = !est.tudo; tb.innerHTML = tabela(); }
    };
  }
  var espera;
  window.addEventListener("resize", function () { clearTimeout(espera); espera = setTimeout(function () { var p = document.getElementById("pfiis"); if (p) desenhar(p); }, 150); });
  window.EU_FIIS = { html: html, ligar: ligar, A: A };
})();
