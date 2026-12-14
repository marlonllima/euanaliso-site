/* Ficha da ação (#/acoes/petr4). TODOS os números são de EXEMPLO, montados a partir de app/acoes.js.
   No site de verdade vêm da brapi e da CVM, com fonte e data. */
(function () {
  var F = window.fmt, X = window.EU_ACOES, HOJE = new Date(2026, 11, 5);
  var SEC = [["cot", "Cotação"], ["ren", "Rentabilidade"], ["sim", "Se tivesse investido"], ["ind", "Indicadores"], ["chk", "Critérios"], ["div", "Dividendos"], ["rl", "Receita e lucro"], ["res", "Resultados"], ["bp", "Balanço"], ["cx", "Caixa"], ["con", "Graham e Bazin"], ["cmp", "Comparação"], ["emp", "Empresa"], ["aci", "Acionistas"], ["dad", "Dados"], ["lc", "Lucro e cotação"], ["com", "Comunicados"], ["not", "Notícias"], ["duv", "Dúvidas"]];
  var PER = { "1M": [22, 1], "6M": [60, 6], "1A": [52, 12], "5A": [60, 60] };
  var MES = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
  var est = null;

  function num(seed) { var s = X.semente(seed); return function (a, b) { s = (s * 16807) % 2147483647; return a + (s / 2147483647) * (b - a); }; }
  var dois = function (n) { return (n < 10 ? "0" : "") + n; };
  var data = function (d) { return dois(d.getDate()) + "/" + dois(d.getMonth() + 1) + "/" + String(d.getFullYear()).slice(2); };
  var n1 = function (v) { return v == null ? "—" : F.num(v, 1); };
  var pc1 = function (v) { return v == null ? "—" : F.num(v, 1) + "%"; };
  var pct = function (v) { return '<span class="pc ' + F.cls(v) + '">' + F.pct(v) + '</span>'; };
  var bi = function (v) { return "R$ " + F.num(v, 1) + " bi"; };
  function card(t, corpo, dir, id) { return '<section class="card"' + (id ? ' id="' + id + '"' : '') + '><header><h3>' + t + '</h3><div>' + (dir || "") + '</div></header><div class="cb">' + corpo + '</div></section>'; }
  function tb(cols, linhas) { return '<div class="tw"><table class="tb tb-s"><thead><tr>' + cols.map(function (c) { return '<th>' + c + '</th>'; }).join("") + '</tr></thead><tbody>' + linhas.map(function (l) { return '<tr>' + l.map(function (c) { return '<td>' + c + '</td>'; }).join("") + '</tr>'; }).join("") + '</tbody></table></div>'; }
  function kps(itens) { return '<div class="kps">' + itens.map(function (k) { return '<div class="kp"><small>' + k[0] + '</small><b class="kv">' + k[1] + '</b>' + (k[2] ? '<small class="mut">' + k[2] + '</small>' : '') + '</div>'; }).join("") + '</div>'; }
  function botoes(cls, itens, on) { return '<div class="per ' + cls + '">' + itens.map(function (x) { return '<button type="button" data-v="' + x + '"' + (x === on ? ' class="on" aria-pressed="true"' : ' aria-pressed="false"') + '>' + x + '</button>'; }).join("") + '</div>'; }

  /* série de preço de exemplo que termina no preço atual e bate com a variação em 12 meses */
  var JANELA = { "1M": 31, "6M": 183, "1A": 365, "5A": 1830 };
  var doIso = function (s) { return new Date(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)); };
  function janela(hist, per) {
    /* a janela começa no último fechamento até a data de corte: é a mesma base da variação em 12 meses */
    var corte = new Date(); corte.setHours(0, 0, 0, 0); corte.setDate(corte.getDate() - JANELA[per]);
    var i0 = 0; hist.forEach(function (p, i) { if (doIso(p[0]) <= corte) i0 = i; });
    var l = hist.slice(i0);
    /* 1 e 5 anos: um ponto por semana, para o eixo do tempo ficar uniforme */
    if (per === "1A" || per === "5A") l = l.filter(function (p, i) { return i === 0 || i === l.length - 1 || Math.floor((doIso(p[0]) / 864e5 + 3) / 7) !== Math.floor((doIso(l[i + 1][0]) / 864e5 + 3) / 7); });
    return l.map(function (p) { return { d: doIso(p[0]), v: p[1] }; });
  }
  function precos(a, per) {
    if (a.br) { var real = janela(a.br.hist, per); real[real.length - 1].v = a.p; return real; }
    var c = PER[per], ano = 1 + a.a / 100;
    var tot = per === "1A" ? ano : per === "1M" ? 1 + (a.d * 2.2 + a.a / 12) / 100 : per === "6M" ? 1 + a.a * 0.55 / 100 : Math.pow(ano, 3.2);
    var v = X.serie(X.semente(a.t + per), c[0], a.p / tot, a.p, per === "1M" ? 0.012 : 0.03);
    return v.map(function (y, i) { return { d: new Date(HOJE.getTime() - Math.round(c[1] * 30.4 * (1 - i / (c[0] - 1))) * 864e5), v: i === c[0] - 1 ? a.p : y }; });
  }

  /* ---------- gráfico de linha com 1 ou 2 séries ---------- */
  function linhas(box, series, fmtY, nome) {
    var P = series[0].p, W = Math.max(box.clientWidth, 280), H = 240, e, b = 22;
    var todos = [].concat.apply([], series.map(function (s) { return s.p.map(function (p) { return p.v; }); }));
    var mn = Math.min.apply(null, todos), mx = Math.max.apply(null, todos), folga = (mx - mn) * 0.12 || 1; mn -= folga; mx += folga;
    e = Math.max(62, String(fmtY(mx)).length * 7 + 14); /* a margem cresce com o rótulo, para "US$ 548,43" não sair cortado */
    var px = function (i) { return e + i * (W - e - 8) / (P.length - 1); }, py = function (v) { return 8 + (mx - v) / (mx - mn) * (H - b - 8); };
    var g = "", i;
    for (i = 0; i < 4; i++) { var v = mn + (mx - mn) * (i + 0.5) / 4; g += '<line x1="' + e + '" x2="' + (W - 8) + '" y1="' + py(v) + '" y2="' + py(v) + '"/><text x="' + (e - 8) + '" y="' + (py(v) + 3) + '" text-anchor="end">' + fmtY(v) + '</text>'; }
    [0, Math.floor((P.length - 1) / 2), P.length - 1].forEach(function (k, j) { g += '<text x="' + px(k) + '" y="' + (H - 6) + '" text-anchor="' + ["start", "middle", "end"][j] + '">' + data(P[k].d) + '</text>'; });
    var cam = series.map(function (s) { return s.p.map(function (p, k) { return (k ? "L" : "M") + px(k).toFixed(1) + " " + py(p.v).toFixed(1); }).join(""); });
    var um = series.length === 1;
    box.innerHTML = '<div class="pl" tabindex="0" role="img" aria-label="' + nome + ', de ' + data(P[0].d) + ' a ' + data(P[P.length - 1].d) + (series.real ? '' : ' (exemplo)') + '">' +
      '<svg width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + " " + H + '"><g class="gd">' + g + '</g>' +
      (um ? '<path class="area" d="' + cam[0] + "L" + px(P.length - 1) + " " + (H - b) + "L" + e + " " + (H - b) + 'Z"/>' : "") +
      series.map(function (s, j) { return '<path class="ln1" style="stroke:' + s.c + '" d="' + cam[j] + '"/>'; }).join("") +
      '<line class="cur" y1="8" y2="' + (H - b) + '" x1="-9" x2="-9"/>' + series.map(function (s) { return '<circle class="pt" r="4" cx="-9" cy="-9" style="fill:' + s.c + '"/>'; }).join("") + '</svg><div class="dica" hidden></div></div>';
    var area = box.querySelector(".pl"), dica = box.querySelector(".dica"), cur = box.querySelector(".cur"), pts = box.querySelectorAll(".pt"), k = P.length - 1;
    function mostrar(i) {
      k = Math.max(0, Math.min(P.length - 1, i));
      cur.setAttribute("x1", px(k)); cur.setAttribute("x2", px(k));
      series.forEach(function (s, j) { pts[j].setAttribute("cx", px(k)); pts[j].setAttribute("cy", py(s.p[k].v)); });
      dica.hidden = false;
      dica.innerHTML = series.map(function (s) { return '<b>' + (um ? "" : '<i style="background:' + s.c + '"></i>' + s.n + " ") + fmtY(s.p[k].v, true) + '</b>'; }).join("") + '<span>' + data(P[k].d) + '</span>';
      var larg = dica.offsetWidth; dica.style.left = Math.max(e, Math.min(W - larg - 4, px(k) - larg / 2)) + "px";
    }
    function sumir() { dica.hidden = true; cur.setAttribute("x1", -9); cur.setAttribute("x2", -9); [].forEach.call(pts, function (p) { p.setAttribute("cx", -9); }); }
    area.onpointermove = function (ev) { var r = area.getBoundingClientRect(); mostrar(Math.round((ev.clientX - r.left - e) / (W - e - 8) * (P.length - 1))); };
    area.onpointerleave = area.onblur = sumir;
    area.onkeydown = function (ev) { if (ev.key === "ArrowLeft" || ev.key === "ArrowRight") { ev.preventDefault(); mostrar(k + (ev.key === "ArrowLeft" ? -1 : 1)); } };
  }

  /* barras simples, uma cor, com o valor em cima */
  function barras(itens, fmt) {
    var mx = Math.max.apply(null, itens.map(function (i) { return i[1]; })) || 1;
    return '<div class="bars">' + itens.map(function (i) { return '<div title="' + i[0] + ": " + fmt(i[1]) + '"><b>' + fmt(i[1]) + '</b><span><i style="height:' + Math.max(2, Math.round(i[1] / mx * 100)) + '%"></i></span><small>' + i[0] + '</small></div>'; }).join("") + '</div>';
  }
  /* origem da receita: as divisões que a própria empresa publica no balanço anual */
  function origem(br) {
    var r = br && br.receita;
    if (!r) return '<div class="dupla">' + faixas("Por região", [["Brasil", 72], ["Exterior", 28]]) + faixas("Por negócio", [["Negócio principal", 64], ["Segundo negócio", 24], ["Outros", 12]]) + '</div>' + (br ? '<p class="aviso">Exemplo: a divisão por região e negócio não veio nesta coleta.</p>' : '');
    var T = { business: "Por negócio", geography: "Por região", region: "Por região", product: "Por produto" };
    return '<div class="dupla">' + Object.keys(r.grupos).map(function (k) {
      var l = r.grupos[k].slice().sort(function (a, b) { return b[1] - a[1]; }), tot = l.reduce(function (s, i) { return s + i[1]; }, 0);
      return faixas(T[k] || "Como a empresa divide", l.slice(0, 6).map(function (i) { return [window.EU_KIT.esc(i[0]), Math.round(i[1] / tot * 100)]; }));
    }).join("") + '</div><p class="aviso">Fonte: brapi, demonstrações anuais de ' + r.ano + ' entregues à CVM.</p>';
  }
  function faixas(titulo, itens) { return '<div><h4>' + titulo + '</h4>' + itens.map(function (i) { return '<div class="fx"><span>' + i[0] + '</span><span class="tr"><i style="width:' + i[1] + '%"></i></span><b>' + i[1] + '%</b></div>'; }).join("") + '</div>'; }

  /* ações que andam junto de uma mercadoria ou do dólar */
  var LIGADA = { PETR4: ["petroleo-brent", "Petróleo Brent"], PRIO3: ["petroleo-brent", "Petróleo Brent"], VALE3: ["minerio-de-ferro", "Minério de ferro"], GGBR4: ["minerio-de-ferro", "Minério de ferro"], CSNA3: ["minerio-de-ferro", "Minério de ferro"], SUZB3: ["dolar", "Dólar"], KLBN11: ["dolar", "Dólar"] };

  var media = function (l) { var v = l.filter(function (x) { return x != null; }); return v.length ? v.reduce(function (s, x) { return s + x; }, 0) / v.length : null; };
  function ibov() { var h = window.BRAPI && window.BRAPI.ibov; if (!h) return null; var s = janela(h, "1A"); return { s: s, v: (s[s.length - 1].v / s[0].v - 1) * 100 }; }

  /* ---------- página ---------- */
  function html(tk) {
    var a = X.A.filter(function (x) { return x.t === tk.toUpperCase(); })[0];
    if (!a) { est = null; return null; }
    var r = num(a.t + "ficha"), lpa = a.pl ? a.p / a.pl : null, vpa = a.pvp ? a.p / a.pvp : null;
    var paga = a.dy > 0, meses = paga ? [2, 5, 8, 11] : [];
    var anos = [2022, 2023, 2024, 2025, 2026], dps = a.p * a.dy / 100;
    var porAno = anos.map(function (y, i) { return [String(y), i === 4 ? dps : dps * r(0.6, 1.15)]; });
    var payout = anos.map(function (y) { return [String(y), paga ? Math.round(r(28, 78)) : 0]; });
    var liq = r(60, 900), divida = a.s === "Bancos" ? null : r(0.6, 3.4), mliq = a.pl ? r(6, 24) : r(-8, -1);
    var br = a.br, q = br && br.quando ? new Date(br.quando) : null;
    if (br) {
      lpa = br.lpa; vpa = br.vpa; dps = br.dps; paga = dps > 0; liq = br.liquidez || 0;
      var somaAno = {}, mesesPagos = {}, agora = new Date().getFullYear();
      br.prov.forEach(function (p) { if (!p[2] || doIso(p[2]) > new Date()) return; var y = +p[2].slice(0, 4); somaAno[y] = (somaAno[y] || 0) + p[3]; if (y >= agora - 2) mesesPagos[+p[2].slice(5, 7) - 1] = 1; });
      anos = [agora - 4, agora - 3, agora - 2, agora - 1, agora];
      porAno = anos.map(function (y) { return [String(y), somaAno[y] || 0]; });
      meses = Object.keys(mesesPagos).map(Number);
      payout = anos.filter(function (y) { return br.anual[y] && br.anual[y].lpa > 0; }).map(function (y) { return [String(y), Math.round((somaAno[y] || 0) / br.anual[y].lpa * 100)]; });
    }
    est = { a: a, per: "1A", lpa: lpa, vpa: vpa, dps: dps };
    /* margens, retorno e endividamento saem do balanço; preço, P/L, P/VP e dividendos seguem de exemplo */
    var B = window.EU_BAL, bal = B.dados(a), I = B.indicadores(bal);
    mliq = I.mliq; divida = I.divEbitda;
    var cresce = function (ini, fim, n) { return ini > 0 && fim > 0 && n > 0 ? (Math.pow(fim / ini, 1 / n) - 1) * 100 : null; };
    var ex = br ? ' <small class="mut">(exemplo)</small>' : "";

    var cab = '<div class="crumb"><a href="#/">Início</a> › <a href="#/acoes">Ações</a> › ' + a.t + '</div>' +
      '<div class="card fh">' + window.logo(a.t, "lg") + '<div><h1>' + a.n + ' <span class="tk">' + a.t + '</span></h1><div class="mut">' + a.s + ' · Ações · B3</div></div>' +
      '<div class="px"><b class="preco">' + F.brl(a.p) + '</b> ' + pct(a.d) + ' <span class="mut">hoje</span><br><small class="mut">' + (q ? "Cotação de " + data(q) + " às " + dois(q.getHours()) + ":" + dois(q.getMinutes()) + " · brapi" : "Atualizado em 05/12/2026 (exemplo)") + '</small></div>' +
      '<div class="acts"><a class="btn o" href="#/preco-alvo?t=' + a.t + '">Meu preço-alvo</a><a class="btn o" href="#/comparador?c=acoes&t=' + a.t + '">Comparar</a><a class="btn p" href="#/carteira/lancamentos?t=' + a.t + '">Adicionar à carteira</a></div></div>';
    var topo = kps([["P/L", n1(a.pl), "preço ÷ lucro"], ["P/VP", n1(a.pvp), "preço ÷ patrimônio"], ["Dividend yield", F.pct(a.dy, false), "12 meses"], ["ROE", pc1(a.roe), "retorno sobre o patrimônio"], ["Valor de mercado", "R$ " + String(a.vm).replace(".", ",") + " bi", br ? "todas as classes de ação" : "preço × ações"], ["12 meses", pct(a.a), "variação do preço"]]);
    var nav = '<nav class="fnav fixa" aria-label="Seções">' + SEC.map(function (s) { return '<a data-go="' + s[0] + '">' + s[1] + '</a>'; }).join("") + '</nav>';

    var cot = card("Cotação", '<div class="vlg" id="cvar"></div><div id="gc"></div>', botoes("pc-per", Object.keys(PER), "1A"), "cot");

    var ren = card("Rentabilidade nominal e real", tb(["Período", "Nominal", "Real (descontado o IPCA)"], [["1 mês", "1M", (window.PUBLICOS ? window.PUBLICOS.ipca.mes : 0.4)], ["6 meses", "6M", 2.2], ["1 ano", "1A", (window.PUBLICOS ? window.PUBLICOS.ipca.doze : 4.5)], ["5 anos", "5A", 31]].map(function (p) {
      var BR = window.EU_BR, ip = br && BR ? BR.ipca({ "1M": 1, "6M": 6, "1A": 12, "5A": 60 }[p[1]]) : null, infl = ip == null ? p[2] : ip;
      var s = precos(a, p[1]), nom = (a.p / s[0].v - 1) * 100; return [p[0], pct(nom), pct(((1 + nom / 100) / (1 + infl / 100) - 1) * 100)];
    })) + '<p class="aviso">' + (br && window.EU_BR && window.EU_BR.ipca(60) != null ? "IPCA do IBGE." : "IPCA oficial em 1 mês e 1 ano; nos outros prazos é exemplo.") + ' A conta não inclui dividendos.</p>', "", "ren");
    var sim = card("Se você tivesse investido", '<div class="form"><label>Valor (R$)<input class="inp" id="sv" inputmode="decimal" value="1.000,00"></label><label>Há quanto tempo<select class="inp" id="sp"><option value="1M">1 mês</option><option value="6M">6 meses</option><option value="1A" selected>1 ano</option><option value="5A">5 anos</option></select></label></div><div class="res" id="sr" aria-live="polite"></div>', "", "sim");

    var grupo = function (t, l) { return '<div><h4>' + t + '</h4>' + l.map(function (i) { return '<div class="ln"><span class="mut">' + i[0] + '</span><b>' + i[1] + '</b></div>'; }).join("") + '</div>'; };
    var ind = card("Indicadores", '<div class="grp">' +
      grupo("Valuation", [["P/L", n1(a.pl)], ["P/VP", n1(a.pvp)], ["EV/EBITDA", a.s === "Bancos" ? "—" : n1(br ? br.evEbitda : r(3, 11))], ["P/Receita", n1(br ? br.pReceita : r(0.5, 4))]]) +
      grupo("Eficiência", [["Margem bruta", pc1(I.mbruta)], ["Margem EBITDA", pc1(I.mebitda)], ["Margem líquida", pc1(mliq)], ["Giro dos ativos", n1(I.giro)]]) +
      grupo("Rentabilidade", [["ROE", pc1(a.roe)], ["ROA", pc1(I.roa)], ["ROIC", a.s === "Bancos" ? "—" : pc1(br ? br.roic : r(4, 18))], ["LPA", lpa ? F.brl(lpa) : "—"]]) +
      grupo("Dividendos", [["Dividend yield", F.pct(a.dy, false)], ["DY médio 5 anos", F.pct(br ? media(Object.keys(br.anual).sort().slice(-5).map(function (y) { return br.anual[y].dy; })) : a.dy * r(0.7, 1.1), false)], ["Payout", br ? (lpa > 0 ? Math.round(dps / lpa * 100) + "%" : "—") : paga ? payout[4][1] + "%" : "—"], ["Por ação, 12 meses", F.brl(dps)]]) +
      grupo("Endividamento", [["Dív. líquida / EBITDA", n1(divida)], ["Dív. líquida / Patrimônio", n1(I.divPl)], ["Liquidez corrente", n1(I.liqCorrente)], ["VPA", vpa ? F.brl(vpa) : "—"]]) +
      grupo("Crescimento", br ? (function () { var ys = Object.keys(bal.anos).sort(), a0 = bal.anos[ys[0]], a1 = bal.anos[ys[ys.length - 1]], n = ys.length - 1; return [["Receita ao ano", pc1(cresce(a0.rec, a1.rec, n))], ["Lucro ao ano", pc1(cresce(a0.lucro, a1.lucro, n))], ["Dividendos ao ano", pc1(cresce(somaAno[ys[0]], somaAno[ys[ys.length - 1]], n))], ["Liquidez diária", "R$ " + F.num(liq, 0) + " mi"]]; })() : [["Receita, 5 anos", pc1(r(2, 19))], ["Lucro, 5 anos", a.pl ? pc1(r(-4, 24)) : "—"], ["Dividendos, 5 anos", paga ? pc1(r(-6, 18)) : "—"], ["Liquidez diária", "R$ " + F.num(liq, 0) + " mi"]]) + '</div>' + (br ? '<p class="aviso">Fonte: brapi, demonstrações até ' + bal.ltm.fim.split("-").reverse().join("/") + '. Dívida sem arrendamentos. Crescimento: média anual de ' + Object.keys(bal.anos).sort()[0] + ' a ' + Object.keys(bal.anos).sort().pop() + '.</p>' : bal.real ? '<p class="aviso">Margens, retorno e endividamento: CVM, demonstrações até ' + bal.ltm.fim.split("-").reverse().join("/") + '. Preço, P/L, P/VP, dividendos e crescimento: exemplo.</p>' : ''), "", "ind");
    var hist = br ? card("Histórico de indicadores", tb(["Ano", "P/L", "P/VP", "Dividend yield", "ROE", "Margem líquida"], [["Atual", n1(a.pl), n1(a.pvp), F.pct(a.dy, false), pc1(a.roe), pc1(mliq)]].concat(Object.keys(br.anual).sort().reverse().slice(0, 5).map(function (y) { var o = br.anual[y]; return [y, n1(o.pl > 0 ? o.pl : null), n1(o.pvp), o.dy == null ? "—" : F.pct(o.dy, false), pc1(o.roe), pc1(o.mliq)]; }))) + '<p class="aviso">Fonte: brapi. Cada ano usa o preço e o balanço do fim do ano.</p>') : card("Histórico de indicadores", tb(["Ano", "P/L", "P/VP", "Dividend yield", "ROE", "Margem líquida"], anos.slice().reverse().map(function (y, i) {
      var f = i ? function () { return r(0.75, 1.3); } : function () { return 1; };
      var h = bal.real && (i ? bal.anos[y] && B.indicadores({ banco: bal.banco, ltm: bal.anos[y] }) : I);
      return [y, n1(a.pl == null ? null : a.pl * f()), n1(a.pvp == null ? null : a.pvp * f()), F.pct(a.dy * f(), false), pc1(bal.real ? (h ? h.roe : null) : a.roe == null ? null : a.roe * f()), pc1(bal.real ? (h ? h.mliq : null) : mliq * f())];
    })) + (bal.real ? '<p class="aviso">ROE e margem líquida: CVM. A linha de 2026 usa os últimos 12 meses. Os demais números são de exemplo.</p>' : ''));

    var crit = [["Dividend yield acima de 6% em 12 meses", a.dy > 6], ["P/L entre 0 e 10", a.pl != null && a.pl < 10], ["P/VP abaixo de 2", a.pvp != null && a.pvp < 2], ["ROE acima de 10%", a.roe > 10], ["Lucro nos últimos 12 meses", bal.real ? I.lucro > 0 : a.pl != null], ["Liquidez diária acima de R$ 100 milhões", liq > 100], ["Dívida líquida até 3 vezes o EBITDA", divida == null ? null : divida <= 3]];
    var chk = card("Critérios objetivos", crit.map(function (c) { return '<div class="crit"><span>' + c[0] + '</span><em class="' + (c[1] == null ? "na" : c[1] ? "sim" : "nao") + '">' + (c[1] == null ? "Não se aplica" : c[1] ? "Sim" : "Não") + '</em></div>'; }).join("") + '<p class="aviso">São filtros de números, não uma nota nem uma recomendação.</p>', "", "chk");

    var pag = [];
    if (br) {
      pag = br.prov.slice(0, 6).map(function (p) { return [p[0], data(doIso(p[1])), p[2] ? data(doIso(p[2])) : "a definir", F.brl(p[3])]; });
    } else if (paga) {
      /* o pagamento de dezembro é o mesmo que aparece em "Próximos dividendos" na página de Ações */
      var px = X.PROV.filter(function (p) { return p[0] === a.t; })[0];
      var dez = px ? [px[1], px[2] + "/26", px[3] + (px[3].slice(3) === "01" ? "/27" : "/26"), px[4]] : ["Dividendo", "09/12/26", "22/12/26", dps * 0.3];
      var resto = dps - dez[3];
      pag = [dez, ["Juros sobre capital", "15/09/26", "29/09/26", resto * 0.34], ["Dividendo", "16/06/26", "30/06/26", resto * 0.37], ["Juros sobre capital", "17/03/26", "31/03/26", resto * 0.29]]
        .map(function (p) { return [p[0], p[1], p[2], F.brl(p[3])]; });
    }
    var div = '<div id="div">' + (paga ? '<div class="two-c">' + card("Dividendos por ação, por ano", barras(porAno, F.brl)) + card("Payout (parte do lucro distribuída)", payout.length ? barras(payout, function (v) { return v + "%"; }) : '<p class="mut">Sem lucro nos anos disponíveis.</p>') + '</div>' +
      card("Últimos pagamentos", tb(["Tipo", "Data com", "Pagamento", "Valor por ação"], pag)) +
      card("Meses em que costuma pagar", '<div class="meses">' + MES.map(function (m, i) { var on = meses.indexOf(i) >= 0; return '<div class="' + (on ? "on" : "") + '"><b>' + m + '</b><small>' + (on ? "paga" : "—") + '</small></div>'; }).join("") + '</div><p class="aviso">' + (br ? "Fonte: brapi. Meses com pagamento nos últimos três anos." : "Histórico de exemplo.") + ' Pagamento passado não garante o próximo.</p>') :
      card("Dividendos", '<p class="mut">Sem dividendos nos últimos 12 meses' + (br ? "" : " (exemplo)") + '.</p>')) + '</div>';

    var con = card("Contas de Graham e Bazin", '<div class="form"><label>Retorno em dividendos que você quer (Bazin), % ao ano<input class="inp" id="bz" inputmode="decimal" value="6,0"></label></div><div id="cr" aria-live="polite"></div><p class="aviso">São fórmulas públicas aplicadas aos números da empresa, com o parâmetro que você escolher. Não são preço-alvo nem recomendação.</p>', "", "con");

    var par = X.A.filter(function (x) { return x.t !== a.t; }).sort(function (x, y) { return (y.s === a.s) - (x.s === a.s) || y.vm - x.vm; }).slice(0, 4);
    var cmp = '<div id="cmp">' + card("Comparação com outras ações", tb(["Ativo", "Preço", "Dia", "12 meses", "P/L", "P/VP", "DY", "ROE"], [a].concat(par).map(function (x) { return [X.nome(x), F.brl(x.p), pct(x.d), pct(x.a), n1(x.pl), n1(x.pvp), F.pct(x.dy, false), pc1(x.roe)]; })) + (br && [a].concat(par).some(function (x) { return !x.br; }) ? '<p class="aviso">Sem dado da brapi, seguem de exemplo: ' + [a].concat(par).filter(function (x) { return !x.br; }).map(function (x) { return x.t; }).join(", ") + '.</p>' : ''), '<a class="mais" href="#/comparador?c=acoes">Abrir comparador</a>') +
      card("Comparação com o Ibovespa em 12 meses", '<div class="leg2"><span><i style="background:#17805E"></i>' + a.t + ' ' + pct(a.a) + '</span><span><i style="background:#3B6FB6"></i>Ibovespa ' + (br && ibov() ? pct(ibov().v) : pct(9.04) + ex) + '</span></div><div id="gk"></div><p class="aviso">As duas linhas começam em 100.</p>') +
      (LIGADA[a.t] ? card("Comparação com " + LIGADA[a.t][1] + " em 12 meses", '<div class="leg2"><span><i style="background:#17805E"></i>' + a.t + ' ' + pct(a.a) + '</span><span><i style="background:#3B6FB6"></i>' + LIGADA[a.t][1] + ' ' + pct(window.EU_KIT.GV[LIGADA[a.t][0]][2]) + (window.EU_BR && window.EU_BR.H[LIGADA[a.t][0]] ? "" : ex) + '</span></div><div id="gm"></div><p class="aviso">As duas linhas começam em 100.</p>') : "") + '</div>';

    var papel = [["Código", a.t], ["Setor", a.s], ["Bolsa", "B3"], ["Tipo", /3$/.test(a.t) ? "Ordinária (ON)" : /11$/.test(a.t) ? "Unit" : "Preferencial (PN)"]].map(function (i) { return '<div class="ln"><span class="mut">' + i[0] + '</span><b>' + i[1] + '</b></div>'; }).join("");
    var emp = '<div id="emp" class="two-c">' + card("Sobre a empresa", B.cadastro(a, bal) || '<p>Aqui entra a descrição da ' + a.n + ', com a fonte (formulário de referência entregue à CVM).</p>' + papel) +
      card("De onde vem a receita", origem(br)) + '</div>';

    var lucroHoje = a.pl ? a.vm / a.pl : -a.vm * 0.04, K = window.EU_KIT;
    var lc = '<div id="lc" class="two-c">' + card("Lucro líquido por ano", K.barras(bal.real ? Object.keys(bal.anos).sort().map(function (y) { var o = bal.anos[y]; return [y, (o.lucroc == null ? o.lucro : o.lucroc) / 1e6]; }) : anos.map(function (y, i) { return [String(y), i === 4 ? lucroHoje : lucroHoje * r(0.55, 1.25)]; }), function (v) { return K.num(v, 1) + " bi"; }) + (bal.real ? B.fonte(bal) : "")) +
      card("Preço médio por ano", K.barras(anos.map(function (y, i) { return [String(y), br ? media(br.hist.filter(function (h) { return +h[0].slice(0, 4) === y; }).map(function (h) { return h[1]; })) : i === 4 ? a.p * (1 - a.a / 400) : a.p * r(0.6, 1.1)]; }).filter(function (l) { return l[1] != null; }), F.brl)) + '</div>';
    var patr, bruta, caixa, liqd;
    patr = I.patr / 1e6; bruta = I.bruta == null ? null : I.bruta / 1e6; caixa = I.caixa == null ? null : I.caixa / 1e6; liqd = I.liquida == null ? null : I.liquida / 1e6;
    var dad = card("Dados da empresa", kps([["Valor de mercado", bi(a.vm)], ["Valor de firma", liqd == null ? "—" : bi(a.vm + liqd)], ["Patrimônio líquido", bi(patr)], ["Ativos totais", bi(I.ativo / 1e6)], ["Dívida bruta", bruta == null ? "—" : bi(bruta)], ["Caixa e aplicações", caixa == null ? "—" : bi(caixa)], ["Dívida líquida", liqd == null ? "—" : bi(liqd)], ["Número de papéis", br ? (br.acoes ? F.num(br.acoes / 1e9, 2) + " bi" : "—") : F.num(a.vm / a.p, 2) + " bi"], ["Segmento de listagem", br ? ({ NM: "Novo Mercado", N1: "Nível 1", N2: "Nível 2" }[br.emp.segmento] || br.emp.segmento || "—") : /3$/.test(a.t) ? "Novo Mercado" : "Nível 2"], ["Ações em circulação", br ? "—" : Math.round(r(30, 100)) + "%"], ["Tag along", br ? "—" : /3$/.test(a.t) ? "100%" : "80%"], ["Liquidez diária", "R$ " + F.num(liq, 0) + " mi"]]) + '<p class="aviso">' + (br ? "Fonte: brapi, demonstrações até " + bal.ltm.fim.split("-").reverse().join("/") + ". Dívida sem arrendamentos." : bal.real ? "Patrimônio, ativos, dívida e caixa: CVM, demonstrações até " + bal.ltm.fim.split("-").reverse().join("/") + ". Os demais são de exemplo." : "No site pronto esses números saem do balanço entregue à CVM, com a data.") + '</p>', "", "dad");
    var V = window.EU_CVM, cvm = V.empresa(a.t);
    var com = cvm ? card("Comunicados à CVM", tb(["Data", "Comunicado", ""], cvm.docs.slice(0, 6).map(function (d) { return [V.data(d.d), '<span class="ass"><small class="mut">' + d.c + '</small>' + window.EU_KIT.esc(V.curto(d.a)) + '</span>', V.fora(d.u, "Abrir na CVM")]; })) + '<p class="aviso">' + V.fonteIpe() + '</p>', '<a class="mais" href="#/fatos-relevantes?c=acoes">Ver todos</a>', "com") : card("Comunicados recentes", tb(["Data", "Documento", ""], [["04/12/26", "Fato relevante"], ["27/11/26", "Aviso aos acionistas"], ["06/11/26", "Resultados do 3º trimestre"], ["14/10/26", "Comunicado ao mercado"]].map(function (d) { return [d[0], d[1] + " (exemplo)", '<span class="mut">Abrir na CVM</span>']; })), '<a class="mais" href="#/fatos-relevantes?c=acoes">Ver todos</a>', "com");

    var rl = B.receita(bal);
    var res = B.cartao("Resultados (demonstração do resultado)", bal, "res", "res", '<a class="mais" href="#/agenda-resultados">Agenda de resultados</a>');
    var bp = B.cartao("Balanço patrimonial", bal, "bal", "bp") + B.patrimonio(bal);
    var cx = B.cartao("Fluxo de caixa", bal, "cx", "cx");

    return '<div id="ficha">' + cab + topo + nav + cot + '<div class="two-c">' + ren + sim + '</div>' + ind + hist + '<div class="two-c">' + chk + con + '</div>' + div + rl + res + bp + cx + cmp + emp + B.acionistas(bal) + dad + lc + com + B.noticias(a) + B.duvidas(a, bal) + B.vizinhas(a) + '</div>';
  }

  /* ---------- o que se mexe ---------- */
  var lerNum = function (s) { var v = parseFloat(String(s).replace(/\./g, "").replace(",", ".")); return isFinite(v) && v > 0 ? v : null; };
  function desenhar(m) {
    var a = est.a, s = precos(a, est.per), v = (a.p / s[0].v - 1) * 100;
    m.querySelector("#cvar").innerHTML = '<b>' + F.brl(a.p) + '</b><span>' + pct(v) + ' <span class="mut">no período</span></span>';
    var serie = [{ n: a.t, c: "#2D5A4C", p: s }]; serie.real = !!a.br;
    linhas(m.querySelector("#gc"), serie, function (y) { return F.brl(y); }, "Cotação de " + a.t);
    var p = precos(a, "1A"), real = a.br && ibov(), ib = real ? p.map(function (x, i) { return real.s[Math.min(i, real.s.length - 1)].v; }) : X.serie(X.semente("1Aibov"), p.length, 100, 109.04, 0.012);
    linhas(m.querySelector("#gk"), [{ n: a.t, c: "#17805E", p: p.map(function (x) { return { d: x.d, v: x.v / p[0].v * 100 }; }) }, { n: "Ibovespa", c: "#3B6FB6", p: p.map(function (x, i) { return { d: x.d, v: ib[i] / ib[0] * 100 }; }) }], function (y) { return F.num(y, 0); }, a.t + " e Ibovespa em 12 meses");
    var gm = m.querySelector("#gm"), lg = LIGADA[a.t];
    if (gm && lg) { var hc = window.EU_BR && window.EU_BR.H[lg[0]] && window.EU_BR.serie(window.EU_BR.H[lg[0]], "1A"), mm = hc ? p.map(function (x, i) { return hc[Math.min(i, hc.length - 1)].v; }) : X.serie(X.semente("1A" + lg[0]), p.length, 100, 100 + window.EU_KIT.GV[lg[0]][2], 0.015); linhas(gm, [{ n: a.t, c: "#17805E", p: p.map(function (x) { return { d: x.d, v: x.v / p[0].v * 100 }; }) }, { n: lg[1], c: "#3B6FB6", p: p.map(function (x, i) { return { d: x.d, v: mm[i] / mm[0] * 100 }; }) }], function (y) { return F.num(y, 0); }, a.t + " e " + lg[1] + " em 12 meses"); }
  }
  function simular(m) {
    var a = est.a, v = lerNum(m.querySelector("#sv").value), s = precos(a, m.querySelector("#sp").value), out = m.querySelector("#sr");
    if (!v) { out.innerHTML = '<span class="mut">Digite um valor, por exemplo 1.000,00.</span>'; return; }
    var hoje = v * a.p / s[0].v;
    out.innerHTML = '<small class="mut">Hoje você teria</small><b>' + F.brl(hoje) + '</b><span>' + pct((hoje / v - 1) * 100) + ' <span class="mut">só pela variação do preço</span></span>';
  }
  function contas(m) {
    var y = lerNum(m.querySelector("#bz").value), g = est.lpa && est.vpa ? Math.sqrt(22.5 * est.lpa * est.vpa) : null;
    var bz = y && est.dps ? est.dps / (y / 100) : null;
    m.querySelector("#cr").innerHTML = kps([["Preço de hoje", F.brl(est.a.p), ""], ["Conta de Graham", g ? F.brl(g) : "—", g ? "raiz de 22,5 × LPA × VPA" : "não se calcula com prejuízo"], ["Conta de Bazin", bz ? F.brl(bz) : "—", bz ? "dividendos ÷ " + String(y).replace(".", ",") + "%" : "sem dividendos ou sem percentual"]]);
  }
  function ligar(m) {
    if (!est || !m.querySelector("#ficha")) return;
    desenhar(m); simular(m); contas(m);
    m.querySelector(".pc-per").onclick = function (e) { var b = e.target.closest("button"); if (!b) return; est.per = b.getAttribute("data-v"); [].forEach.call(this.children, function (x) { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); }); desenhar(m); };
    m.querySelector("#sv").oninput = m.querySelector("#sp").onchange = function () { simular(m); };
    m.querySelector("#bz").oninput = function () { contas(m); };
  }
  var espera;
  window.addEventListener("resize", function () { clearTimeout(espera); espera = setTimeout(function () { var f = document.getElementById("ficha"); if (f && est) desenhar(f.parentNode); }, 150); });
  window.EU_FICHA = { html: html, ligar: ligar, linhas: linhas };
})();
