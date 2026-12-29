/* Página de Ações (#/acoes). TODOS os números aqui são de EXEMPLO, só para ver o desenho pronto.
   No site de verdade vêm da brapi (dado licenciado). */
(function () {
  var F = window.fmt, HOJE = new Date(2026, 11, 5);

  /* ---------- dados de exemplo ---------- */
  // ticker, nome, setor, preço, % dia, % 12 meses, dividend yield, P/L, P/VP, ROE, valor de mercado (R$ bi)
  var MAIS = [
    ["BBDC4", "Bradesco PN", "Bancos", 16.20, -0.45, 12.4, 7.3, 7.9, 0.9, 11.8, 172], ["BPAC11", "BTG Pactual", "Bancos", 38.60, 0.82, 24.1, 3.8, 10.9, 2.5, 23.4, 148],
    ["ITSA4", "Itaúsa PN", "Bancos", 11.45, -0.35, 15.2, 7.9, 7.6, 1.4, 18.6, 118], ["SANB11", "Santander Brasil", "Bancos", 29.30, -0.71, 6.8, 6.4, 8.8, 1.2, 14.1, 110],
    ["B3SA3", "B3 ON", "Serviços financeiros", 12.80, 1.27, 18.3, 4.1, 14.2, 3.1, 22.0, 68], ["ABEV3", "Ambev ON", "Consumo", 13.10, 0.23, -2.4, 6.0, 14.5, 2.3, 16.2, 206],
    ["AXIA3", "Axia Energia ON", "Energia elétrica", 46.70, 0.64, 31.5, 4.4, 11.8, 0.9, 8.1, 106], ["EQTL3", "Equatorial ON", "Energia elétrica", 36.90, -0.22, 14.0, 2.8, 16.0, 2.0, 12.7, 46],
    ["CPLE3", "Copel ON", "Energia elétrica", 12.35, 0.41, 27.9, 5.6, 12.1, 1.3, 11.4, 37], ["TAEE11", "Taesa", "Energia elétrica", 37.20, -0.13, 8.7, 9.2, 8.3, 1.8, 21.5, 13],
    ["EGIE3", "Engie Brasil ON", "Energia elétrica", 41.80, -0.55, 3.2, 6.7, 10.4, 2.9, 27.8, 34], ["CMIG4", "Cemig PN", "Energia elétrica", 11.90, 0.17, 9.6, 10.8, 6.2, 1.1, 18.0, 34],
    ["PRIO3", "PRIO ON", "Petróleo e gás", 43.50, -1.38, -5.9, 0.0, 7.4, 1.6, 21.3, 37], ["SUZB3", "Suzano ON", "Materiais básicos", 52.40, 1.94, -8.1, 3.1, 6.8, 1.4, 20.6, 65],
    ["KLBN11", "Klabin", "Materiais básicos", 19.75, 0.91, -3.7, 6.5, 12.9, 2.6, 19.8, 24], ["CSNA3", "CSN ON", "Materiais básicos", 8.65, -2.81, -22.4, 4.9, null, 0.7, -3.2, 11],
    ["RDOR3", "Rede D'Or ON", "Saúde", 41.10, 0.34, 33.6, 2.2, 21.7, 4.0, 18.3, 92], ["RADL3", "Raia Drogasil ON", "Saúde", 21.90, -0.91, -11.2, 1.4, 31.0, 5.6, 17.4, 37],
    ["HAPV3", "Hapvida ON", "Saúde", 2.48, -3.51, -34.0, 0.0, null, 0.4, -1.5, 18], ["VIVT3", "Telefônica Brasil ON", "Comunicação", 33.40, 0.45, 28.0, 4.8, 17.3, 1.6, 9.4, 109],
    ["TIMS3", "TIM ON", "Comunicação", 22.60, 0.76, 36.2, 6.1, 13.0, 2.1, 16.0, 54], ["RENT3", "Localiza ON", "Consumo", 41.30, 2.20, 19.4, 3.0, 13.8, 1.6, 11.9, 44],
    ["LREN3", "Lojas Renner ON", "Consumo", 15.20, -1.62, -6.3, 5.2, 11.1, 1.5, 13.6, 16], ["MGLU3", "Magazine Luiza ON", "Consumo", 9.40, 2.95, -12.8, 0.0, 24.0, 0.7, 3.1, 7]
  ];
  var A = window.EX.ativos.filter(function (a) { return a.cl === "acoes"; }).map(function (a) {
    var v12 = { PETR4: 9.3, VALE3: 17.6, ITUB4: 21.0, BBAS3: -14.2, WEGE3: -7.5, SBSP3: 29.4, EMBJ3: 58.2, GGBR4: 4.1 }[a.t] || 0;
    var vm = parseFloat(String(a.vm).replace(",", "."));
    return { t: a.t, n: a.n, s: a.s, p: a.p, d: a.c, a: v12, dy: a.dy, pl: a.pl, pvp: a.pvp, roe: a.roe, vm: vm };
  }).concat(MAIS.map(function (x) { return { t: x[0], n: x[1], s: x[2], p: x[3], d: x[4], a: x[5], dy: x[6], pl: x[7], pvp: x[8], roe: x[9], vm: x[10] }; }));
  /* prévia com a brapi: os papéis coletados trocam o exemplo por dado real */
  var BR = (window.BRAPI && window.BRAPI.ativos) || {};
  A.forEach(function (x) { var b = BR[x.t]; if (!b) return; ["p", "d", "a", "dy", "pl", "pvp", "roe", "vm"].forEach(function (k) { x[k] = b[k]; }); if (x.roe != null) x.roe = Math.round(x.roe * 10) / 10; if (x.pvp < 0) x.roe = null; x.br = b; });
  A.forEach(function (x) { x.teto = x.dy ? x.p * x.dy / 100 / 0.06 : null; });

  var PROV = [["PETR4", "Dividendo", "09/12", "22/12", 0.94], ["VALE3", "Juros sobre capital", "11/12", "29/12", 1.54], ["ITUB4", "Juros sobre capital", "15/12", "08/01", 0.27],
    ["BBAS3", "Juros sobre capital", "16/12", "30/12", 0.31], ["TAEE11", "Dividendo", "18/12", "15/01", 0.88], ["VIVT3", "Juros sobre capital", "22/12", "20/01", 0.19]];

  /* o ano só aparece quando não é o atual: há pagamento já anunciado para o ano seguinte */
  var hoje = new Date().toISOString().slice(0, 10), curta = function (iso) { return iso.slice(8, 10) + "/" + iso.slice(5, 7) + (iso.slice(0, 4) === hoje.slice(0, 4) ? "" : "/" + iso.slice(2, 4)); };
  PROV = PROV.filter(function (p) { return !BR[p[0]]; });
  /* os dois pagamentos mais próximos de cada papel, e a lista toda na ordem em que caem */
  var prox = [], porData = function (a, b) { return a[1][2] < b[1][2] ? -1 : a[1][2] > b[1][2] ? 1 : 0; };
  Object.keys(BR).forEach(function (t) { BR[t].prov.filter(function (p) { return p[2] >= hoje; }).map(function (p) { return [t, p]; }).sort(porData).slice(0, 2).forEach(function (x) { prox.push(x); }); });
  prox.sort(porData).forEach(function (x) { var p = x[1]; PROV.push([x[0], p[0], curta(p[1]), curta(p[2]), p[3]]); });

  /* com a lista completa: todos os pagamentos anunciados, na ordem em que caem, um por papel e data */
  function proximos() {
    if (!window.EU_ATIVOS) return PROV;
    var l = []; A.forEach(function (x) { (x.prov || []).forEach(function (p) { if (p[2] && p[2] >= hoje) l.push([x.t, p]); }); });
    return l.sort(porData).map(function (x) { var p = x[1]; return [x[0], p[0], curta(p[1]), curta(p[2]), p[3]]; });
  }

  /* série de exemplo que termina no valor atual; a semente fixa faz o desenho ser sempre o mesmo */
  function serie(semente, n, inicio, fim, ruido) {
    var s = semente, out = [], acc = 0, i;
    function r() { s = (s * 16807) % 2147483647; return s / 2147483647 - 0.5; }
    for (i = 0; i < n; i++) { acc += r(); out.push(acc); }
    var a0 = out[0], a1 = out[n - 1];
    return out.map(function (v, k) { var f = k / (n - 1); return (inicio + (fim - inicio) * f) * (1 + (v - (a0 + (a1 - a0) * f)) * ruido); });
  }
  function semente(t) { var s = 7, i; for (i = 0; i < t.length; i++) s = (s * 31 + t.charCodeAt(i)) % 2147483647; return s || 1; }
  var IBOV = 128450, PER = { "1M": [22, 126900, 1], "6M": [60, 119400, 6], "1A": [52, 117800, 12], "5A": [60, 104200, 60] };
  /* o Ibovespa de verdade, quando a brapi entregou */
  var ibov = function () { var g = window.EU_BR && window.EU_BR.H.ibov && window.EU_BR.dados.gv.ibov; return g || null; };
  function pontos(per) {
    if (ibov()) return window.EU_BR.serie(window.EU_BR.H.ibov, per);
    var c = PER[per], v = serie(semente(per + "ibov"), c[0], c[1], IBOV, per === "1M" ? 0.006 : 0.012), dias = c[2] * 30.4;
    return v.map(function (y, i) { var d = new Date(HOJE.getTime() - Math.round(dias * (1 - i / (c[0] - 1))) * 864e5); return { d: d, v: i === c[0] - 1 ? IBOV : y }; });
  }

  /* ---------- formatação ---------- */
  var dois = function (n) { return (n < 10 ? "0" : "") + n; };
  var data = function (d) { return dois(d.getDate()) + "/" + dois(d.getMonth() + 1) + "/" + String(d.getFullYear()).slice(2); };
  var milhar = function (v) { return Math.round(v).toLocaleString("pt-BR"); };
  var pct = function (v) { return '<span class="pc ' + F.cls(v) + '">' + F.pct(v) + '</span>'; };
  var um = function (v) { return v == null ? "—" : F.num(v, 1); };
  /* empresa pequena em milhões, para não virar "R$ 0,0 bi" */
  var bi = function (v) { return !v ? "—" : v < 1 ? "R$ " + F.num(v * 1000, 0) + " mi" : "R$ " + F.num(v, 1) + " bi"; };
  var link = function (t) { return "#/acoes/" + t.toLowerCase(); };
  function mini(t, var12, w, h) {
    var tr = window.EU_ATIVOS && !BR[t] && window.EU_ATIVOS.mini(t, w, h); if (tr) return tr;
    var v = serie(semente(t), 26, 100, 100 * (1 + var12 / 100), 0.045);
    if (t === "IBOV" && ibov()) return window.EU_KIT.mini("ibov", var12, w, h);
    if (BR[t]) { var hs = BR[t].hist.filter(function (p) { return p[0] >= new Date(Date.now() - 365 * 864e5).toISOString().slice(0, 10); }); v = hs.filter(function (p, i) { return i % Math.ceil(hs.length / 26) === 0 || i === hs.length - 1; }).map(function (p) { return p[1]; }); }
    var mn = Math.min.apply(null, v), mx = Math.max.apply(null, v);
    var d = v.map(function (y, i) { return (i ? "L" : "M") + (1 + i * (w - 2) / (v.length - 1 || 1)).toFixed(1) + " " + (h - 2 - (y - mn) / (mx - mn || 1) * (h - 4)).toFixed(1); }).join("");
    return '<svg class="spk" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + " " + h + '" aria-hidden="true"><path d="' + d + '"/></svg>';
  }
  function nome(x) { return '<a class="atv" href="' + link(x.t) + '">' + window.logo(x.t) + '<span><b>' + x.t + '</b><small>' + x.n + '</small></span></a>'; }
  /* destaques: só papel com negócio todo dia; valor de mercado é da empresa, então ela entra uma vez só */
  var por = function (campo, sinal) { var T = window.EU_ATIVOS, l = T ? A.filter(T.negociado) : A; if (T && campo === "vm") l = T.umaPorEmpresa(l); return l.filter(function (x) { return x[campo] != null; }).sort(function (a, b) { return sinal * (a[campo] - b[campo]); }); };
  function linha(x, valor) { return '<div class="lin">' + nome(x) + valor + '</div>'; }
  function cartao(t, corpo, dir) { return '<section class="card"><header><h3>' + t + '</h3><div>' + (dir || "") + '</div></header><div class="cb">' + corpo + '</div></section>'; }
  function botoes(cls, itens, on) { return '<div class="per ' + cls + '">' + itens.map(function (x) { return '<button type="button" data-v="' + x + '"' + (x === on ? ' class="on" aria-pressed="true"' : ' aria-pressed="false"') + '>' + x + '</button>'; }).join("") + '</div>'; }

  /* ---------- tabela principal ---------- */
  var COLS = [["t", "Ativo"], ["p", "Preço"], ["d", "Dia"], ["a", "12 meses"], ["dy", "DY"], ["pl", "P/L"], ["pvp", "P/VP"], ["roe", "ROE"], ["vm", "Valor de mercado"], ["teto", "Preço teto (Bazin)"], ["", "Últimos 12 meses"]];
  var est = { setor: "Todos", busca: "", ordem: "vm", sinal: -1, tudo: false };
  function filtrados() {
    var q = est.busca.trim().toLowerCase(), c = est.ordem;
    return A.filter(function (x) { return (est.setor === "Todos" || x.s === est.setor) && (!q || (x.t + " " + x.n).toLowerCase().indexOf(q) >= 0); })
      .sort(function (a, b) {
        if (a[c] == null) return 1; if (b[c] == null) return -1;
        return est.sinal * (typeof a[c] === "string" ? a[c].localeCompare(b[c]) : a[c] - b[c]);
      });
  }
  function tabela() {
    var l = filtrados(), v = est.tudo ? l : l.slice(0, 12);
    var th = COLS.map(function (c) {
      if (!c[0]) return '<th>' + c[1] + '</th>';
      var on = c[0] === est.ordem;
      return '<th' + (on ? ' aria-sort="' + (est.sinal > 0 ? "ascending" : "descending") + '"' : '') + '><button type="button" data-o="' + c[0] + '">' + c[1] + (on ? (est.sinal > 0 ? " ▲" : " ▼") : "") + '</button></th>';
    }).join("");
    var tr = v.map(function (x) {
      return '<tr><td>' + nome(x) + '</td><td>' + F.brl(x.p) + '</td><td>' + pct(x.d) + '</td><td>' + pct(x.a) + '</td><td>' + F.pct(x.dy, false) + '</td><td>' + um(x.pl) + '</td><td>' + um(x.pvp) + '</td><td>' +
        (x.roe == null ? "—" : F.num(x.roe, 1) + "%") + '</td><td>' + bi(x.vm) + '</td><td>' + (x.teto ? F.brl(x.teto) : "—") + '</td><td>' + mini(x.t, x.a, 90, 26) + '</td></tr>';
    }).join("");
    var rodape = l.length > 12 ? '<button type="button" class="btn o sm" data-tudo>' + (est.tudo ? "Mostrar menos" : "Mostrar todas (" + l.length + ")") + '</button>' : '';
    return (l.length ? '<div class="tw"><table class="tb tb-a"><thead><tr>' + th + '</tr></thead><tbody>' + tr + '</tbody></table></div>' : '<p class="mut">Nenhuma ação com esse filtro.</p>') + '<div class="pe">' + rodape + '</div>';
  }

  /* ---------- gráfico do índice ---------- */
  var perAtual = "1A";
  function desenhar(box) {
    var P = pontos(perAtual), W = Math.max(box.clientWidth, 280), H = 230, e = 66, b = 22;
    var vs = P.map(function (p) { return p.v; }), mn = Math.min.apply(null, vs), mx = Math.max.apply(null, vs), folga = (mx - mn) * 0.12 || 1;
    mn -= folga; mx += folga;
    var X = function (i) { return e + i * (W - e - 8) / (P.length - 1); }, Y = function (v) { return 8 + (mx - v) / (mx - mn) * (H - b - 8); };
    var g = "", i;
    for (i = 0; i < 4; i++) { var v = mn + (mx - mn) * (i + 0.5) / 4; g += '<line x1="' + e + '" x2="' + (W - 8) + '" y1="' + Y(v) + '" y2="' + Y(v) + '"/><text x="' + (e - 8) + '" y="' + (Y(v) + 3) + '" text-anchor="end">' + (v / 1000).toFixed(1).replace(".", ",") + ' mil</text>'; }
    [0, Math.floor((P.length - 1) / 2), P.length - 1].forEach(function (k, j) { g += '<text x="' + X(k) + '" y="' + (H - 6) + '" text-anchor="' + ["start", "middle", "end"][j] + '">' + data(P[k].d) + '</text>'; });
    var d = P.map(function (p, k) { return (k ? "L" : "M") + X(k).toFixed(1) + " " + Y(p.v).toFixed(1); }).join("");
    var var_ = (P[P.length - 1].v / P[0].v - 1) * 100;
    box.innerHTML = '<div class="vlg"><b>' + milhar(ibov() ? ibov().v : IBOV) + '</b><span>' + pct(var_) + ' <span class="mut">no período</span></span></div>' +
      '<div class="pl" tabindex="0" role="img" aria-label="Ibovespa de ' + data(P[0].d) + ' a ' + data(P[P.length - 1].d) + ', variação de ' + F.pct(var_) + (ibov() ? "" : " (exemplo)") + '">' +
      '<svg width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + " " + H + '"><g class="gd">' + g + '</g><path class="area" d="' + d + "L" + X(P.length - 1) + " " + (H - b) + "L" + e + " " + (H - b) + 'Z"/><path class="ln1" d="' + d + '"/>' +
      '<line class="cur" y1="8" y2="' + (H - b) + '" x1="-9" x2="-9"/><circle class="pt" r="4" cx="-9" cy="-9"/></svg><div class="dica" hidden></div></div>' +
      '<details class="num"><summary>Ver os números</summary><table class="tb"><thead><tr><th>Data</th><th>Pontos</th></tr></thead><tbody>' +
      P.filter(function (p, k) { return k % Math.ceil(P.length / 8) === 0 || k === P.length - 1; }).map(function (p) { return '<tr><td>' + data(p.d) + '</td><td>' + milhar(p.v) + '</td></tr>'; }).join("") + '</tbody></table></details>';
    var area = box.querySelector(".pl"), dica = box.querySelector(".dica"), cur = box.querySelector(".cur"), pt = box.querySelector(".pt"), k = P.length - 1;
    function mostrar(i) {
      k = Math.max(0, Math.min(P.length - 1, i));
      cur.setAttribute("x1", X(k)); cur.setAttribute("x2", X(k)); pt.setAttribute("cx", X(k)); pt.setAttribute("cy", Y(P[k].v));
      dica.hidden = false; dica.innerHTML = '<b>' + milhar(P[k].v) + '</b><span>' + data(P[k].d) + '</span>';
      dica.style.left = Math.max(e, Math.min(W - 92, X(k) - 42)) + "px";
    }
    function sumir() { dica.hidden = true; cur.setAttribute("x1", -9); cur.setAttribute("x2", -9); pt.setAttribute("cx", -9); }
    area.onpointermove = function (ev) { var r = area.getBoundingClientRect(); mostrar(Math.round((ev.clientX - r.left - e) / (W - e - 8) * (P.length - 1))); };
    area.onpointerleave = area.onblur = sumir;
    area.onkeydown = function (ev) { if (ev.key === "ArrowLeft" || ev.key === "ArrowRight") { ev.preventDefault(); mostrar(k + (ev.key === "ArrowLeft" ? -1 : 1)); } };
  }

  /* ---------- montagem ---------- */
  function diaLista(qual) { return (qual === "Altas" ? por("d", -1) : por("d", 1)).slice(0, 6).map(function (x) { return linha(x, '<span class="vl"><b>' + F.brl(x.p) + '</b>' + pct(x.d) + '</span>'); }).join(""); }
  function html() {
    var alta = por("d", -1)[0], baixa = por("d", 1)[0], dy = por("dy", -1)[0];
    var bloco = function (rot, x, valor, extra) { return '<a class="tile dest" href="' + link(x.t) + '"><small>' + rot + '</small><span class="cab">' + window.logo(x.t) + '<b>' + x.t + '</b></span><span class="vv">' + valor + '</span><small>' + extra + '</small></a>'; };
    var tiles = '<div class="tiles t4"><div class="tile dest"><small>Ibovespa</small><span class="cab"><b>' + milhar(ibov() ? ibov().v : IBOV) + '</b></span><span class="vv">' + pct(ibov() ? ibov().d : -0.42) + '</span>' + mini("IBOV", ibov() ? ibov().a : 9.0, 110, 22) + '</div>' +
      bloco("Maior alta do dia", alta, pct(alta.d), F.brl(alta.p)) + bloco("Maior baixa do dia", baixa, pct(baixa.d), F.brl(baixa.p)) + bloco("Maior dividend yield", dy, F.pct(dy.dy, false), "em 12 meses") + '</div>';
    var atalhos = '<div class="filt">' + [["acoes/rankings", "Rankings"], ["rastreador?c=acoes", "Rastreador"], ["comparador?c=acoes", "Comparador"], ["agenda-dividendos?c=acoes", "Agenda de dividendos"], ["radar-dividendos?c=acoes", "Radar de dividendos"], ["agenda-resultados", "Agenda de resultados"]].map(function (x) { return '<a class="chip f" href="#/' + x[0] + '">' + x[1] + '</a>'; }).join("") + '</div>';
    var graf = cartao("Ibovespa", '<div id="gi"></div>', botoes("pg", ["1M", "6M", "1A", "5A"], perAtual));
    var dia = cartao("Altas e baixas do dia", '<div id="dia">' + diaLista("Altas") + '</div>', botoes("pd", ["Altas", "Baixas"], "Altas"));
    var rk = function (titulo, lista, valor, rota) { return cartao(titulo, lista.slice(0, 5).map(function (x) { return linha(x, '<span class="vl"><b>' + valor(x) + '</b></span>'); }).join(""), '<a class="mais" href="#/' + rota + '">Ver ranking</a>'); };
    var trio = '<div class="three">' + rk("Maiores dividend yield", por("dy", -1), function (x) { return F.pct(x.dy, false); }, "acoes/rankings/maiores-dividend-yield") +
      rk("Maior valor de mercado", por("vm", -1), function (x) { return "R$ " + um(x.vm) + " bi"; }, "acoes/rankings/maiores-valor-de-mercado") +
      rk("Menores P/L", por("pl", 1), function (x) { return um(x.pl); }, "acoes/rankings") + '</div>';
    var setores = ["Todos"].concat(A.map(function (x) { return x.s; }).filter(function (s, i, l) { return l.indexOf(s) === i; }).sort());
    var todas = cartao("Todas as ações", '<div class="ft"><input type="search" id="fb" placeholder="Filtrar por nome ou código" aria-label="Filtrar ações" value="' + est.busca.replace(/"/g, "&quot;") + '">' +
      '<select id="fs" aria-label="Setor">' + setores.map(function (s) { return '<option' + (s === est.setor ? " selected" : "") + '>' + s + '</option>'; }).join("") + '</select></div><div id="tabela">' + tabela() + '</div>' +
      '<p class="aviso">Preço teto de Bazin: dividendos de 12 meses divididos por 6%. É uma conta, não uma recomendação.</p>', '<span class="mut">clique no título para ordenar</span>');
    var ag = cartao("Próximos dividendos", '<div class="tw"><table class="tb"><thead><tr><th>Empresa</th><th>Tipo</th><th>Data com</th><th>Pagamento</th><th>Valor por ação</th></tr></thead><tbody>' +
      proximos().slice(0, 10).map(function (p) { var x = A.filter(function (a) { return a.t === p[0]; })[0]; return '<tr><td>' + nome(x) + '</td><td>' + p[1] + '</td><td>' + p[2] + '</td><td>' + p[3] + '</td><td>' + F.brl(p[4]) + '</td></tr>'; }).join("") + '</tbody></table></div>',
      '<a class="mais" href="#/agenda-dividendos">Ver agenda</a>');
    var exemplo = '<p class="sub ex">Atualizado em 05/12/2026 · números de exemplo, para ver o desenho da página</p>';
    var aviso = window.EU_BR ? window.EU_BR.nota(A, exemplo) : exemplo;
    return aviso + atalhos + tiles + '<div class="two-c">' + graf + dia + '</div>' + trio + todas + ag;
  }

  function marcar(grupo, botao) { [].forEach.call(grupo.children, function (x) { x.classList.toggle("on", x === botao); x.setAttribute("aria-pressed", x === botao); }); }
  function ligar(m) {
    var gi = m.querySelector("#gi"), tb = m.querySelector("#tabela");
    desenhar(gi);
    m.querySelector(".pg").onclick = function (e) { var b = e.target.closest("button"); if (!b) return; perAtual = b.getAttribute("data-v"); marcar(this, b); desenhar(gi); };
    m.querySelector(".pd").onclick = function (e) { var b = e.target.closest("button"); if (!b) return; marcar(this, b); m.querySelector("#dia").innerHTML = diaLista(b.getAttribute("data-v")); };
    m.querySelector("#fb").oninput = function () { est.busca = this.value; tb.innerHTML = tabela(); };
    m.querySelector("#fs").onchange = function () { est.setor = this.value; tb.innerHTML = tabela(); };
    tb.onclick = function (e) {
      var o = e.target.closest("[data-o]");
      if (o) { var c = o.getAttribute("data-o"); est.sinal = c === est.ordem ? -est.sinal : (c === "t" ? 1 : -1); est.ordem = c; tb.innerHTML = tabela(); }
      else if (e.target.closest("[data-tudo]")) { est.tudo = !est.tudo; tb.innerHTML = tabela(); }
    };
  }
  var espera;
  window.addEventListener("resize", function () { clearTimeout(espera); espera = setTimeout(function () { var g = document.getElementById("gi"); if (g) desenhar(g); }, 150); });
  window.EU_ACOES = { html: html, ligar: ligar, A: A, serie: serie, semente: semente, nome: nome, PROV: PROV, proximos: proximos };
})();
