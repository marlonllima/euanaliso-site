/* página inicial limpa: conteúdo aberto, em colunas; aba só no período do gráfico */
(function () {
  var $ = function (i) { return document.getElementById(i); }, B = window.BRAPI, H = window.HB, M = window.MERCADO_TELA, P = window.PUBLICOS, A = B.ativos, G = B.gv;
  function n(v, c) { return v == null ? "—" : v.toLocaleString("pt-BR", { minimumFractionDigits: c, maximumFractionDigits: c }); }
  function pc(v, c) { c = c == null ? 2 : c; if (v == null) return "—"; v = +v.toFixed(c); return (v > 0 ? "+" : v < 0 ? "−" : "") + n(Math.abs(v), c) + "%"; }
  /* valor por ação: dois centavos, e quatro casas só quando os dois não bastam */
  function reais(v) { return n(v, v < .1 && Math.abs(v * 100 - Math.round(v * 100)) > .001 ? 4 : 2); }
  function cor(v) { return v > 0 ? "up" : v < 0 ? "dn" : "mu"; }
  function link(t) {
    var onde = { ativos: "acoes", fiis: "fiis", bdrs: "bdrs", etfs: "etfs", stocks: "stocks", reits: "reits", criptomoedas: "criptomoedas" };
    for (var k in onde) if (B[k] && B[k][t]) return "app/index.html#/" + onde[k] + "/" + t.toLowerCase();
    return H.onde && H.onde[t] ? "app/index.html#/" + H.onde[t][0] + "/" + t.toLowerCase() : null;
  }
  /* uma linha só para todas as listas da página */
  function li(o) {
    var h = o.h || (o.t && link(o.t)), tag = h ? "a" : "div";
    return "<" + tag + ' class="li"' + (h ? ' href="' + h + '"' : "") + ">" + (o.t ? logo(o.t, "p") : o.i ? '<i class="sim">' + o.i + "</i>" : "") + '<span class="n">' + (o.n || o.t) + (o.s ? "<small>" + o.s + "</small>" : "") + "</span>" +
      (o.v ? '<span class="v">' + o.v + "</span>" : "") + (o.u ? '<span class="d mu">' + o.u + "</span>" : o.d === undefined ? "" : '<span class="d ' + cor(o.d) + '">' + pc(o.d) + "</span>") + "</" + tag + ">";
  }
  function abas(id, itens, faz, ini) {
    var el = $(id);
    el.innerHTML = itens.map(function (x) { return '<button type="button" data-k="' + x[0] + '">' + x[1] + "</button>"; }).join("");
    function vai(k) { [].forEach.call(el.children, function (b) { var on = b.dataset.k === k; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); }); faz(k); }
    el.onclick = function (e) { var b = e.target.closest("button"); if (b && !b.disabled) vai(b.dataset.k); };
    vai(ini || itens[0][0]); return vai;
  }

  /* animação da abertura (magia.js) */
  (function () {
    function par(a, b) { return "<p><span>" + a + "</span>" + b + "</p>"; }
    /* só logos que são desenho: nenhum com nome ou número escrito */
    var sinais = ["VALE3", "AAPL", "BBAS3", "SUZB3", "BTC", "EMBJ3", "GOOGL", "RENT3", "ETH", "BBDC4", "MSFT", "CSNA3", "NVDA", "BNB", "VIVT3", "AMZN"].map(function (t) { return { logo: logo(t, "g") }; });
    var barras = [34, 40, 52, 30, 46, 60, 38, 48, 56, 42, 50, 66].map(function (h, i) { return '<rect x="' + i * 12.4 + '" y="' + (66 - h) + '" width="8" height="' + h + '" rx="1.5" fill="' + (i % 2 ? "#6FA68F" : "#2D5A4C") + '"/>'; }).join("");
    var cartoes = [
      "<small>Patrimônio total</small><b>R$ 250.000,00</b>" + '<div class="al"><i style="flex:38;background:#2D5A4C"></i><i style="flex:18;background:#B08468"></i><i style="flex:26;background:#15161A"></i><i style="flex:18;background:#6FA68F"></i></div>' + par("Investido", "R$ 208.000,00") + par("Ganho", "R$ 42.000,00"),
      '<small>Rentabilidade</small><b>16,8%</b><svg viewBox="0 0 146 66" preserveAspectRatio="none"><path d="M0 60 L146 26" fill="none" stroke="#C9CDD5" stroke-width="1.5" stroke-dasharray="4 4" vector-effect="non-scaling-stroke"/><path d="M0 58L18 52L36 54L54 42L72 45L90 32L108 35L126 20L146 8" fill="none" stroke="#2D5A4C" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>',
      "<small>Próximos pagamentos</small>" + H.pagar.slice(0, 4).map(function (x) { return '<p><span class="lo">' + logo(x[0], "p") + x[0] + "</span>" + x[1] + "</p>"; }).join(""),
      '<small>Proventos em 12 meses</small><b>R$ 14.380,00</b><svg viewBox="0 0 146 66" preserveAspectRatio="none">' + barras + "</svg>",
      '<small>Alocação</small><div class="ro"><i></i><span>Ações 38%<br>Renda fixa 26%<br>FIIs 18%<br>Exterior 18%</span></div>'
    ];
    window.__magia = EU_MAGIA($("cena"), { sinais: sinais, cartoes: cartoes });
  })();

  /* faixa de cotações: só ativos (os índices já estão em cima do gráfico). A lista vai duas vezes para a volta não ter emenda */
  (function () {
    var l = [["ativos", "PETR4"], ["ativos", "VALE3"], ["ativos", "ITUB4"], ["ativos", "BBAS3"], ["fiis", "HGLG11"], ["ativos", "WEGE3"], ["ativos", "BBDC4"], ["fiis", "MXRF11"], ["ativos", "ABEV3"], ["etfs", "IVVB11"], ["ativos", "B3SA3"], ["fiis", "KNCR11"], ["ativos", "SUZB3"], ["ativos", "RENT3"], ["etfs", "BOVA11"], ["fiis", "XPML11"], ["ativos", "PRIO3"], ["ativos", "BPAC11"], ["fiis", "BTLG11"], ["ativos", "MGLU3"]]
      .filter(function (x) { var o = (B[x[0]] || {})[x[1]]; return o && o.p && typeof o.d === "number"; });
    function it(x, copia) { var o = B[x[0]][x[1]]; return '<a href="' + link(x[1]) + '"' + (copia ? ' tabindex="-1" aria-hidden="true"' : "") + ">" + logo(x[1], "p") + "<b>" + x[1] + "</b>R$ " + n(o.p, 2) + '<span class="' + cor(o.d) + '">' + pc(o.d) + "</span></a>"; }
    $("fita").innerHTML = l.map(function (x) { return it(x); }).join("") + l.map(function (x) { return it(x, true); }).join("");
  })();

  /* números do mercado: cada um abre o seu gráfico */
  var btc = B.criptomoedas.BTC, T = M.termo, per = "1A", atual = "ibov";
  function termo(k) { var r = []; T[k].a.forEach(function (v, i) { if (v != null) r.push([T.datas[i], v]); }); return r; }
  function ult(l) { return l[l.length - 1][1]; }
  function zona(v) { return v < 15 ? "Pânico Extremo" : v < 25 ? "Medo Elevado" : v < 80 ? "Neutro" : v < 90 ? "Otimismo Elevado" : "Euforia Extrema"; }
  var N = {
    ibov: { n: "Ibovespa", v: n(G.ibov.v, 0), d: G.ibov.d, c: 0, h: function () { return M.ibov.map(function (x) { return [x[0], x[4]]; }); } },
    ifix: { n: "IFIX", v: n(G.ifix.v, 0), d: G.ifix.d, c: 0, h: function () { return G.ifix.hist; } },
    spx: { n: "S&amp;P 500", v: n(G.spx.v, 0), d: G.spx.d, c: 0, h: function () { return G.spx.hist; } },
    dolar: { n: "Dólar", v: "R$ " + n(G.dolar.v, 2), d: G.dolar.d, c: 2, pre: "R$ ", h: function () { return G.dolar.hist; } },
    btc: { n: "Bitcoin", v: "R$ " + n(btc.p, 0), d: btc.d, c: 0, pre: "R$ ", h: function () { return btc.hist; } },
    ouro: { n: "Ouro", v: "US$ " + n(G.ouro.v, 0), d: G.ouro.d, c: 0, pre: "US$ ", h: function () { return G.ouro.hist; } }
  };
  $("nums").innerHTML = Object.keys(N).map(function (k) { var x = N[k]; return '<button type="button" data-k="' + k + '"><small>' + x.n + "</small><b>" + x.v + "</b>" + '<span class="' + cor(x.d) + '">' + pc(x.d) + "</span>" + "</button>"; }).join("");
  $("nums").onclick = function (e) { var b = e.target.closest("button"); if (b) { atual = b.dataset.k; grafico(); } };
  /* mesma conta das telas internas: a partir de hoje, começando no último fechamento até a data de corte */
  var DIAS = { "1M": 30, "6M": 182, "1A": 365, "5A": 1826 }, MES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  function grafico() {
    var x = N[atual], h = x.h(), antes = function (dias) { var c = new Date(Date.now() - dias * 864e5); return c.getFullYear() + "-" + ("0" + (c.getMonth() + 1)).slice(-2) + "-" + ("0" + c.getDate()).slice(-2); };
    [].forEach.call($("nums").children, function (b) { b.setAttribute("aria-pressed", b.dataset.k === atual); });
    /* 5 anos só para quem tem a série completa */
    $("per").lastChild.disabled = h[0][0] > antes(1700);
    if (per === "5A" && $("per").lastChild.disabled) return poePer("1A");
    var corte = antes(DIAS[per]), ini = 0; h.forEach(function (p, i) { if (p[0] <= corte) ini = i; });
    var d = h.slice(ini), W = $("cv").clientWidth, alt = $("cv").clientHeight, R = 52, pe = 22;
    var v = d.map(function (p) { return p[1]; }), mn = Math.min.apply(0, v), mx = Math.max.apply(0, v);
    var f = (mx - mn) * .06 || 1; mn -= f; mx += f;
    var tp = d.map(function (p) { return +new Date(p[0]); }), t0 = tp[0], t1 = tp[tp.length - 1], perto = function (q) { var m = 0; tp.forEach(function (z, i) { if (Math.abs(z - q) < Math.abs(tp[m] - q)) m = i; }); return m; };
    /* posição pela data: a série antiga é semanal e a recente, diária */
    var X = function (i) { return (tp[i] - t0) / (t1 - t0) * (W - R); }, Y = function (q) { return 6 + (mx - q) / (mx - mn) * (alt - pe - 10); };
    var base = Math.pow(10, Math.floor(Math.log10((mx - mn) / 3))), passo = [1, 2, 2.5, 5, 10].map(function (m) { return m * base; }).filter(function (q) { return (mx - mn) / q <= 4; })[0], s = "";
    for (var q = Math.ceil(mn / passo) * passo; q <= mx + 1e-9; q += passo) s += '<line x1="0" x2="' + (W - R) + '" y1="' + Y(q) + '" y2="' + Y(q) + '" stroke="#EEF1F0"/><text x="' + W + '" y="' + (Y(q) + 4) + '" text-anchor="end">' + n(q, passo < 1 ? 2 : 0) + (x.suf || "") + "</text>";
    var nt = W < 480 ? 3 : 5;
    for (var j = 0; j < nt; j++) { var k = perto(t0 + (j + .5) / nt * (t1 - t0)), dt = d[k][0]; s += '<text x="' + X(k) + '" y="' + (alt - 3) + '" text-anchor="middle">' + (per === "1M" ? dt.slice(8) + "/" + dt.slice(5, 7) : MES[+dt.slice(5, 7) - 1] + (per === "5A" ? "/" + dt.slice(2, 4) : "")) + "</text>"; }
    var c = d.map(function (p, i) { return (i ? "L" : "M") + X(i).toFixed(1) + " " + Y(p[1]).toFixed(1); }).join(""), fx = X(d.length - 1), chao = alt - pe;
    s += '<defs><linearGradient id="dg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#2D5A4C" stop-opacity=".13"/><stop offset="1" stop-color="#2D5A4C" stop-opacity="0"/></linearGradient></defs><path d="' + c + "L" + fx + " " + chao + "L0 " + chao + 'Z" fill="url(#dg)"/><path d="' + c + '" fill="none" stroke="#2D5A4C" stroke-width="1.8" stroke-linejoin="round"/><circle cx="' + fx + '" cy="' + Y(ult(d)) + '" r="3.5" fill="#2D5A4C" stroke="#fff" stroke-width="2"/><g id="mira" visibility="hidden"><line y1="0" y2="' + chao + '" stroke="#9AA3A0"/><circle r="4" fill="#2D5A4C" stroke="#fff" stroke-width="2"/></g>';
    $("cv").innerHTML = '<svg role="img" aria-label="Gráfico: ' + x.n + '">' + s + '</svg><div class="dica" hidden></div>';
    $("gt").innerHTML = x.n;
    $("gs").innerHTML = '<span class="' + cor(+((ult(d) / v[0] - 1) * 100).toFixed(1)) + '">' + pc((ult(d) / v[0] - 1) * 100, 1) + "</span> no período";
    var mira = $("mira"), dica = $("cv").querySelector(".dica");
    $("cv").onpointermove = function (e) {
      var i = perto(t0 + (e.clientX - $("cv").getBoundingClientRect().left) / (W - R) * (t1 - t0)), px = X(i), p = d[i];
      mira.setAttribute("visibility", "visible"); mira.firstChild.setAttribute("x1", px); mira.firstChild.setAttribute("x2", px); mira.lastChild.setAttribute("cx", px); mira.lastChild.setAttribute("cy", Y(p[1]));
      dica.hidden = false; dica.textContent = p[0].slice(8) + "/" + p[0].slice(5, 7) + "/" + p[0].slice(0, 4) + "   " + (x.pre || "") + n(p[1], x.c) + (x.suf || ""); dica.style.left = Math.max(0, Math.min(W - dica.offsetWidth, px - dica.offsetWidth / 2)) + "px";
    };
    $("cv").onpointerleave = function () { mira.setAttribute("visibility", "hidden"); dica.hidden = true; };
  }
  var pronto = false;
  var poePer = abas("per", [["1M", "1M"], ["6M", "6M"], ["1A", "1A"], ["5A", "5A"]], function (k) { per = k; if (pronto) grafico(); }, "1A");
  pronto = true; grafico();
  var rz; addEventListener("resize", function () { clearTimeout(rz); rz = setTimeout(grafico, 120); });

  /* listas abertas */
  function poe(id, l) { $(id).innerHTML = l.map(li).join(""); }
  function tris(r) { return r.map(function (q) { return "<div><h3>" + q[0] + "</h3>" + q[1].map(function (x) { return li({ t: x[0], s: x[1], v: x[2] }); }).join("") + "</div>"; }).join(""); }
  function preco(k, t, c) { var o = (B[k] || {})[t] || {}; return { t: t, s: c, v: o.p ? "R$ " + n(o.p, 2) : "—", d: o.d }; }
  var AT = H.acoes || A, ac = Object.keys(AT).filter(function (t) { return AT[t].p && typeof AT[t].d === "number"; }).map(function (t) { return { t: t, v: "R$ " + n(AT[t].p, 2), d: AT[t].d }; }).sort(function (a, b) { return b.d - a.d; });
  var NC = { BTC: "Bitcoin", ETH: "Ethereum", SOL: "Solana", XRP: "XRP", BNB: "BNB" };
  poe("altas", ac.filter(function (a) { return a.d > 0; }).slice(0, 5));
  poe("baixas", ac.filter(function (a) { return a.d < 0; }).reverse().slice(0, 5));
  /* variação do dia de cada setor: média das ações da B3 com os preços de agora, com peso pelo valor de mercado;
     cada empresa entra uma vez, com o papel mais negociado. Fundos imobiliários é o IFIX. */
  function setores() {
    var L = window.EU_B3; if (!L) return M.setores;
    var G8 = { "Financeiro": ["Bancos", "Serviços financeiros"], "Energia elétrica": ["Energia elétrica"], "Petróleo e gás": ["Petróleo e gás"], "Materiais": ["Materiais básicos", "Mineração", "Siderurgia"],
      "Consumo": ["Consumo", "Alimentos", "Agronegócio"], "Industrial": ["Bens de capital", "Aeroespacial", "Transporte e logística"], "Imobiliário": ["Construção e imóveis"] };
    var emp = {};
    L.acoes.forEach(function (v) {
      var x = {}; L.cols.acoes.forEach(function (c, i) { x[c] = v[i]; });
      if (A[x.t] && typeof A[x.t].d === "number") x.d = A[x.t].d;
      var k = x.emp || x.t; if (x.vm > 0 && typeof x.d === "number" && x.liq >= 1 && (!emp[k] || x.liq > emp[k].liq)) emp[k] = x;
    });
    var l = Object.keys(G8).map(function (nome) {
      var soma = 0, peso = 0; Object.keys(emp).forEach(function (k) { var x = emp[k]; if (G8[nome].indexOf(x.s) >= 0) { soma += x.vm * x.d; peso += x.vm; } });
      return { n: nome, d: peso ? soma / peso : null };
    });
    return G.ifix && typeof G.ifix.d === "number" ? l.concat({ n: "Fundos imobiliários", d: G.ifix.d }) : l;
  }
  $("setores").innerHTML = setores().map(function (x) { return "<div><span>" + x.n + '</span><b class="' + cor(x.d) + '">' + pc(x.d) + "</b></div>"; }).join("");
  poe("moedas", [["Dólar", "dolar", "$"], ["Euro", "euro", "€"], ["Libra", "libra", "£"], ["Franco suíço", "franco-suico", "Fr"], ["Dólar canadense", "dolar-canadense", "C$"]].filter(function (m) { return G[m[1]]; }).map(function (m) { return { i: m[2], n: m[0], v: "R$ " + n(G[m[1]].v, 2), d: G[m[1]].d }; }));
  if ($("cripto")) poe("cripto", Object.keys(NC).filter(function (k) { return B.criptomoedas[k] && B.criptomoedas[k].p; }).map(function (k) { var c = B.criptomoedas[k]; return { t: k, n: NC[k], v: "R$ " + n(c.p, c.p < 1000 ? 2 : 0), d: c.d }; }));
  /* mesmo desenho das colunas vizinhas: símbolo, nome, valor e, no lugar da variação, o prazo. Juro real é a mesma conta da tela Mercado */
  var IT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 17l6-6 4 4 8-8M15 7h6v6"/></svg>';
  poe("juros", [{ i: "%", n: "Selic", v: n(P.selic.v, 2) + "%", u: "ao ano" }, { i: "%", n: "CDI", v: n(P.cdi.v, 2) + "%", u: "ao ano" }, { i: "%", n: "Selic acima da inflação", v: n(((1 + P.selic.v / 100) / (1 + P.ipca.doze / 100) - 1) * 100, 2) + "%", u: "ao ano" }, { i: IT, n: "IPCA de " + P.ipca.ref, v: n(P.ipca.mes, 2) + "%", u: "no mês" }, { i: IT, n: "IPCA acumulado", v: n(P.ipca.doze, 2) + "%", u: "12 meses" }]);
  $("rkacoes").innerHTML = tris(H.rank.acoes);
  $("rkfiis").innerHTML = tris(H.rank.fiis);
  poe("etfs", ["IVVB11", "BOVA11", "GOLD11", "NASD11", "DIVO11"].map(function (x) { return preco("etfs", x); }));
  poe("fiagros", H.fiagros.map(function (x) { return { t: x[0], s: "DY " + x[1], v: ((B.fiis || {})[x[0]] || {}).p ? "R$ " + n(B.fiis[x[0]].p, 2) : "—" }; }));
  /* tela larga: mais duas listas, com dados da lista da B3 (BDRs que mais subiram em 12 meses e ETFs com maior rendimento) */
  function maisExterior() {
    var L = window.EU_B3; if (!L) return [];
    function linhas(k) { var c = L.cols[k]; return L[k].map(function (v) { var o = {}; c.forEach(function (q, i) { o[q] = v[i]; }); return o; }); }
    var pt = function (v) { return (v > 0 ? "+" : "") + n(v, 1) + "%"; };
    var bd = linhas("bdrs").filter(function (o) { return o.liq > 5 && o.a != null && o.p > 1; }).sort(function (a, b) { return b.a - a.a; }).slice(0, 5).map(function (o) { return [o.t, o.n.replace(/ (ON|PN|DRN?)$/, ""), pt(o.a)]; });
    var et = linhas("etfs").filter(function (o) { return o.liq > 1 && o.dy > 0 && o.dy < 40; }).sort(function (a, b) { return b.dy - a.dy; }).slice(0, 5).map(function (o) { return [o.t, o.n, n(o.dy, 2) + "%"]; });
    return [["BDRs com maior alta em 12 meses", bd], ["ETFs da B3 com maior dividend yield", et]];
  }
  $("exte").innerHTML = tris(H.rank.ext.concat([["ETFs", H.etfsFora], ["BDRs", H.bdrs]]).concat(maisExterior())) + "<div><h3>Commodities, variação em 12 meses</h3>" + H.commod.slice(0, 5).map(function (c) { return li({ i: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9"/></svg>', n: c[0], v: c[1], d: c[2] }); }).join("") + "</div>";

  window.EU_LISTA = { li: li, poe: poe, tris: tris, preco: preco, link: link, reais: reais, n: n, pc: pc, cor: cor };

  /* termômetro: ponteiro, os três grupos e a linha de 12 meses */
  (function () {
    var v = ult(termo("IBOV")), COR = ["#B4432F", "#D98A5F", "#C9CDD5", "#6FA68F", "#2D5A4C"], Z = [0, 15, 25, 80, 90, 100];
    function pt(q, r) { var a = Math.PI * (1 - q / 100); return (100 + Math.cos(a) * r).toFixed(1) + " " + (100 - Math.sin(a) * r).toFixed(1); }
    var arcos = COR.map(function (c, i) { return '<path d="M' + pt(Z[i] + .8, 84) + " A84 84 0 0 1 " + pt(Z[i + 1] - .8, 84) + '" fill="none" stroke="' + c + '" stroke-width="13"/>'; }).join("");
    $("ponteiro").innerHTML = '<svg viewBox="0 0 200 112" role="img" aria-label="Termômetro em ' + n(v, 1) + '%">' + arcos + '<line x1="100" y1="100" x2="' + pt(v, 64).replace(" ", '" y2="') + '" stroke="#15161A" stroke-width="3.5" stroke-linecap="round"/><circle cx="100" cy="100" r="6.5" fill="#15161A"/></svg><b>' + n(v, 1) + "%</b><span>" + zona(v) + "</span>";
    $("tribar").innerHTML = [["IBOV", "Ibovespa"], ["SMLL", "Small Caps"], ["IBRA", "Mercado Geral"]].map(function (g) { var q = ult(termo(g[0])); return '<div class="ba"><p><span>' + g[1] + "</span><b>" + n(q, 1) + "%</b></p><i><u style=\"width:" + q + '%"></u></i></div>'; }).join("");
    /* linha dupla: % de ações acima da média de 200 dias (eixo da esquerda) e o Ibovespa (eixo da direita), desenhada na largura real da coluna */
    var h = []; T.datas.forEach(function (dt, i) { var a = T.IBOV.a[i], p = T.IBOV.p[i]; if (a != null && p != null) h.push([dt, a, p]); }); h = h.slice(-252);
    function linha() {
      var box = $("tlinha"), W = Math.max(220, Math.round(box.clientWidth || 360)), a = Math.min(250, Math.max(190, Math.round(W * .3))), E = 36, R = W < 420 ? 46 : 52, Tp = 8, Bt = 20, pw = W - E - R, ph = a - Tp - Bt, N = h.length;
      var X = function (i) { return E + i / (N - 1) * pw; }, Y = function (q) { return Tp + (100 - q) / 100 * ph; }, g = "";
      [0, 20, 40, 60, 80, 100].forEach(function (q) { g += '<line x1="' + E + '" x2="' + (W - R) + '" y1="' + Y(q).toFixed(1) + '" y2="' + Y(q).toFixed(1) + '" stroke="#D5DFDA"/><text x="' + (E - 6) + '" y="' + (Y(q) + 4).toFixed(1) + '" text-anchor="end">' + q + "%</text>"; });
      [[15, "#C85A4A", ""], [25, "#C85A4A", "4 4"], [80, "#2D5A4C", "4 4"], [90, "#2D5A4C", ""]].forEach(function (l) { g += '<line x1="' + E + '" x2="' + (W - R) + '" y1="' + Y(l[0]).toFixed(1) + '" y2="' + Y(l[0]).toFixed(1) + '" stroke="' + l[1] + '" stroke-width="1" opacity=".55"' + (l[2] ? ' stroke-dasharray="' + l[2] + '"' : "") + "/>"; });
      var ps = h.map(function (r) { return r[2]; }), lo = Math.min.apply(null, ps), hi = Math.max.apply(null, ps), YP = function (x) { return Tp + (1 - ((x - lo) / ((hi - lo) || 1) * .84 + .08)) * ph; };
      [0, .5, 1].forEach(function (f) { var v = lo + (hi - lo) * f; g += '<text class="dir" x="' + (W - R + 6) + '" y="' + (YP(v) + 4).toFixed(1) + '">' + n(v / 1000, 0) + " mil</text>"; });
      var u = -999;
      h.forEach(function (r, i) { var m = +r[0].slice(5, 7); if ((!i || +h[i - 1][0].slice(5, 7) !== m) && (m - 1) % 2 === 0 && X(i) - u > 46 && X(i) < W - R - 10) { u = X(i); g += '<text x="' + X(i).toFixed(1) + '" y="' + (a - 4) + '" text-anchor="middle">' + MES[m - 1] + "</text>"; } });
      g += '<path d="' + h.map(function (r, i) { return (i ? "L" : "M") + X(i).toFixed(1) + " " + YP(r[2]).toFixed(1); }).join("") + '" fill="none" stroke="#3B6FB6" stroke-width="1.4" stroke-linejoin="round"/>';
      g += '<path d="' + h.map(function (r, i) { return (i ? "L" : "M") + X(i).toFixed(1) + " " + Y(r[1]).toFixed(1); }).join("") + '" fill="none" stroke="#15382E" stroke-width="1.9" stroke-linejoin="round"/>';
      g += '<circle cx="' + X(N - 1).toFixed(1) + '" cy="' + Y(h[N - 1][1]).toFixed(1) + '" r="3.5" fill="#15382E"/><line class="mira" y1="' + Tp + '" y2="' + (a - Bt) + '" stroke="#68716D" stroke-dasharray="3 3" visibility="hidden"/>';
      box.innerHTML = '<div class="leg"><span><i style="background:#15382E"></i>Ações acima da MM200</span><span><i style="background:#3B6FB6"></i>Ibovespa</span></div><svg viewBox="0 0 ' + W + " " + a + '" role="img" aria-label="Ações acima da média de 200 dias e Ibovespa em 12 meses">' + g + '</svg><div class="tip" hidden></div>';
      var svg = box.querySelector("svg"), tip = box.querySelector(".tip"), mira = box.querySelector(".mira");
      function mostra(ev) {
        var r = svg.getBoundingClientRect(), px = (ev.clientX - r.left) * W / r.width, i = Math.max(0, Math.min(N - 1, Math.round((px - E) / pw * (N - 1)))), k = h[i], x = X(i);
        mira.setAttribute("x1", x); mira.setAttribute("x2", x); mira.setAttribute("visibility", "visible");
        tip.innerHTML = "<b>" + k[0].slice(8, 10) + "/" + k[0].slice(5, 7) + "/" + k[0].slice(0, 4) + "</b><i>Ações acima da MM200</i>" + n(k[1], 1) + "% · " + zona(k[1]) + "<i>Ibovespa</i>" + n(k[2], 0);
        tip.hidden = false;
        var tx = svg.offsetLeft + x * r.width / W, w = tip.offsetWidth;
        tip.style.left = Math.max(4, Math.min(box.clientWidth - w - 4, tx + 14)) + "px";
      }
      svg.addEventListener("pointermove", mostra); svg.addEventListener("pointerdown", mostra);
      svg.addEventListener("pointerleave", function () { tip.hidden = true; mira.setAttribute("visibility", "hidden"); });
    }
    linha();
    var ult_w = $("tlinha").clientWidth, tmr;
    window.addEventListener("resize", function () { clearTimeout(tmr); tmr = setTimeout(function () { var w = $("tlinha").clientWidth; if (w && Math.abs(w - ult_w) > 4) { ult_w = w; linha(); } }, 150); });
  })();

  /* tabelas */
  /* colunas a mais da tabela de ações: EV/EBITDA, dívida líquida/EBITDA, margem líquida e 12 meses saem da lista da B3 (ativos/lista.js) */
  var IXB3 = {};
  function linhaB3(t, k) {
    var L = window.EU_B3; k = k || "acoes"; if (!L) return {};
    if (!IXB3[k]) { IXB3[k] = {}; var c = L.cols[k]; L[k].forEach(function (v) { var o = {}; c.forEach(function (q, i) { o[q] = v[i]; }); IXB3[k][o.t] = o; }); }
    return IXB3[k][t] || {};
  }
  function mini(s) {
    if (!s) return "";
    var w = 64, h = 22, d = ""; for (var i = 0; i < s.length; i++) d += (i ? "L" : "M") + (1 + i * (w - 2) / (s.length - 1 || 1)).toFixed(1) + " " + (h - 2 - (s.charCodeAt(i) - 48) / 70 * (h - 4)).toFixed(1);
    return '<svg class="spk" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + " " + h + '" aria-hidden="true"><path d="' + d + '"/></svg>';
  }
  function tabela(id, k, cols, l) {
    $(id).innerHTML = "<tr>" + cols.map(function (c) { return c.charAt(0) === "~" ? '<th class="ex">' + c.slice(1) + "</th>" : "<th>" + c + "</th>"; }).join("") + "</tr>" + l.map(function (a) {
      var h = link(a.t), r = '<tr><td><span class="at">' + logo(a.t, "p") + (h ? '<a href="' + h + '">' + a.t + "</a>" : a.t) + '<small class="op">' + a.n + "</small></span></td><td>" + (a.p ? "R$ " + n(a.p, 2) : "—") + '</td><td class="' + cor(a.c) + '">' + pc(a.c) + "</td><td>" + (a.dy == null ? "—" : n(a.dy, 2) + "%") + "</td>";
      if (k === "acoes") {
        var x = linhaB3(a.t), x1 = function (v, c) { return v == null ? "—" : n(v, c); };
        return r + "<td>" + n(a.pl, 1) + "</td><td>" + n(a.pvp, 1) + "</td><td>" + (a.roe == null ? "—" : n(a.roe, 1) + "%") + "</td>" +
          '<td class="ex">' + x1(x.ev, 1) + '</td><td class="ex">' + x1(x.dl, 1) + '</td><td class="ex">' + (x.ml == null ? "—" : n(x.ml, 1) + "%") + "</td>" +
          '<td class="ex"><span class="a12"><b class="' + cor(x.a) + '">' + pc(x.a, 1) + "</b>" + mini(x.traco) + "</span></td>" +
          "<td>" + (a.vm ? "R$ " + a.vm : "—") + "</td></tr>";
      }
      var fx = H.fiix(a.t), x = linhaB3(a.t, "fiis");
      return r + '<td class="ex">' + (x.ult == null ? "—" : "R$ " + n(x.ult, 2)) + '</td><td class="ex">' + (x.dy5 == null ? "—" : n(x.dy5, 2) + "%") + "</td><td>" + n(a.pvp, 2) + '</td><td class="ex">' + (x.patr ? "R$ " + n(x.patr, x.patr < 10 ? 1 : 0) + " bi" : "—") + "</td><td>" + fx[0] + '</td><td><span class="a12"><b class="' + cor(fx[1]) + '">' + pc(fx[1], 1) + "</b>" + mini(x.traco) + "</span></td><td>" + a.s + "</td></tr>";
    }).join("");
  }
  /* a tabela de ações tem 10 linhas (a tela normal mostra as 7 primeiras): depois das escolhidas, entram as maiores da B3 por valor de mercado, uma por empresa */
  function maiores(base, q) {
    var L = window.EU_B3; if (!L || q <= 0) return [];
    var c = L.cols.acoes, tem = {}; base.forEach(function (a) { tem[a.t.slice(0, 4)] = 1; });
    var r = L.acoes.map(function (v) { var o = {}; c.forEach(function (k, i) { o[k] = v[i]; }); return o; })
      .filter(function (o) { return o.vm > 20 && o.p > 1 && o.liq > 20 && !tem[o.t.slice(0, 4)]; })
      .sort(function (a, b) { return b.vm - a.vm; });
    var out = [], visto = {};
    r.forEach(function (o) { var e = o.t.slice(0, 4); if (visto[e] || out.length >= q) return; visto[e] = 1; out.push({ t: o.t, n: o.n, p: o.p, c: o.d, dy: o.dy, pl: o.pl, pvp: o.pvp, roe: o.roe, vm: n(o.vm, o.vm < 10 ? 1 : 0) + " bi" }); });
    return out;
  }
  function maioresFii(base, q) {
    var L = window.EU_B3; if (!L || q <= 0) return [];
    var c = L.cols.fiis, tem = {}; base.forEach(function (a) { tem[a.t] = 1; });
    return L.fiis.map(function (v) { var o = {}; c.forEach(function (k, i) { o[k] = v[i]; }); return o; })
      .filter(function (o) { return o.patr > 1 && o.p > 1 && o.liq > 1 && o.dy > 0 && o.traco && !tem[o.t]; })
      .sort(function (a, b) { return b.patr - a.patr; }).slice(0, q)
      .map(function (o) { return { t: o.t, n: o.n, p: o.p, c: o.d, dy: o.dy, pvp: o.pvp, s: o.s }; });
  }
  function lista(k) {
    var l = EX.ativos.filter(function (a) { return a.cl === k; }).concat(H.mais[k] || []);
    if (k === "fiis") { var b = l.slice(0, 10); return b.concat(maioresFii(b, 10 - b.length)).slice(0, 10); }
    return k === "acoes" ? l.slice(0, 10).concat(maiores(l.slice(0, 10), 10 - l.length)).slice(0, 10) : l.slice(0, 7);
  }
  tabela("tbacoes", "acoes", ["Ativo", "Preço", "Dia", "DY 12m", "P/L", "P/VP", "ROE", "~EV/EBITDA", "~Dív. líq./EBITDA", "~Margem líq.", "~12 meses", "Valor de mercado"], lista("acoes"));
  tabela("tbfiis", "fiis", ["Ativo", "Preço", "Dia", "DY 12m", "~Último rend.", "~DY 5 anos", "P/VP", "~Patrimônio", "Liquidez", "12 meses", "Segmento"], lista("fiis"));

  $("destaque").innerHTML = EU_NEWS.destaque("app/index.html#/noticias/", true);
  $("agenda").innerHTML = H.agenda.slice(0, 5).map(function (d) { return li({ t: d[0], s: d[3], v: "R$ " + d[4] }); }).join("");
  var TT = [["Tesouro Selic", "2031", "Selic + "], ["Tesouro Prefixado", "2032", ""], ["Tesouro IPCA+", "2035", "IPCA + "], ["Tesouro IPCA+", "2045", "IPCA + "], ["Tesouro Renda+ Aposentadoria Extra", "2049", "IPCA + "]];
  $("tesouro").innerHTML = TT.map(function (q) { var t = P.tesouro.titulos.filter(function (t) { return t.tipo === q[0] && t.venc.slice(6) === q[1]; })[0]; return t ? li({ n: q[0].replace(" Aposentadoria Extra", "") + " " + q[1], v: q[2] + n(t.compra, 2) + "%" }) : ""; }).join("");
  $("ferr").innerHTML = [["Carteira", "Contra CDI e Ibovespa", "M4 19V5M4 19h16M8 15l4-5 3 3 5-7", "carteira"], ["Rankings de Ações", "Por qualquer indicador", "M6 20V10M12 20V4M18 20v-7", "acoes/rankings"], ["Rankings de FIIs", "Papel, tijolo e fundos", "M4 21V7l8-4 8 4v14M9 21v-6h6v6", "fiis/rankings"], ["Rastreador", "Filtre os papéis", "M4 6h16M7 12h10M10 18h4", "rastreador"],
    ["Comparador", "Ativos lado a lado", "M8 4v16M16 4v16M3 9h10M11 15h10", "comparador"], ["Agenda de Dividendos", "Quem paga e quando", "M3 7h18v13H3zM3 11h18M8 4v5M16 4v5", "agenda-dividendos"], ["Opções e Estruturas", "Em breve", "M3 17l5-6 4 4 4-8 5 6", null], ["DARF e Imposto", "Apuração mensal", "M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6", "carteira/imposto-de-renda"]]
    .map(function (f) { var t = f[3] ? "a" : "div"; return "<" + t + (f[3] ? ' href="app/index.html#/' + f[3] + '"' : "") + '><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + f[2] + '"/></svg><span>' + f[0] + "<small>" + f[1] + "</small></span></" + t + ">"; }).join("");

  /* dividendos, Tesouro, ETFs e Fiagros: mesma linha dupla nas quatro colunas (nome e apoio à esquerda, número e apoio à direita) */
  if ($("renda")) (function () {
    var hoje = new Date(Date.now() - 108e5).toISOString().slice(0, 10), m = {}, visto = {};
    function du(o) {
      var h = o.h || (o.t && link(o.t)), tag = h ? "a" : "div";
      return "<" + tag + ' class="du"' + (h ? ' href="' + h + '"' : "") + ">" + (o.t ? logo(o.t, "p") : '<i class="tes"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10l8-6 8 6M6 10v8M12 10v8M18 10v8M4 20h16"/></svg></i>') +
        "<span><b>" + (o.n || o.t) + "</b><small>" + o.s + '</small></span><span class="r"><b>' + o.v + "</b><small" + (o.c ? ' class="' + o.c + '"' : "") + ">" + o.x + "</small></span></" + tag + ">";
    }
    ["ativos", "fiis"].forEach(function (g) { Object.keys(B[g]).forEach(function (t) { (B[g][t].prov || []).forEach(function (p) { if (p[2] > hoje) { var k = p[2] + t; m[k] = m[k] || { t: t, dia: p[2], v: 0, x: g === "fiis" ? "por cota" : "por ação" }; m[k].v += p[3]; } }); }); });
    $("agenda").innerHTML = Object.keys(m).sort().map(function (k) { return m[k]; }).filter(function (x) { return visto[x.t] ? false : (visto[x.t] = 1); }).slice(0, 4).map(function (x) { return du({ t: x.t, s: "Paga em " + x.dia.slice(8) + "/" + x.dia.slice(5, 7), v: "R$ " + reais(x.v), x: x.x }); }).join("");
    $("tesouro").innerHTML = TT.slice(0, 4).map(function (q) { var t = P.tesouro.titulos.filter(function (t) { return t.tipo === q[0] && t.venc.slice(6) === q[1]; })[0]; return t ? du({ n: q[0].replace("Tesouro ", "") + " " + q[1], s: "Vence " + MES[+t.venc.slice(3, 5) - 1] + "/" + t.venc.slice(6), v: q[2] + n(t.compra, 2) + "%", x: "ao ano", h: "app/index.html#/tesouro-direto" }) : ""; }).join("");
    $("etfs").innerHTML = [["IVVB11", "S&amp;P 500"], ["BOVA11", "Ibovespa"], ["NASD11", "Nasdaq 100"], ["GOLD11", "Ouro"]].map(function (e) { var o = B.etfs[e[0]]; return du({ t: e[0], s: e[1], v: "R$ " + n(o.p, 2), x: pc(o.d), c: cor(o.d) }); }).join("");
    var FG = { KNCA11: "Kinea", RURA11: "Itaú Asset", VGIA11: "Valora", SNAG11: "Suno", XPCA11: "XP" };
    $("fiagros").innerHTML = H.fiagros.map(function (f) { var o = B.fiis[f[0]]; return du({ t: f[0], s: FG[f[0]], v: "R$ " + n(o.p, 2), x: "DY " + f[1] }); }).join("");
    var kn = document.querySelector('#fiagros a[href$="/knca11"]'); if (kn) kn.removeAttribute("href"); /* ficha ainda não existe na área interna */
  })();

  /* busca: ao clicar, aparecem os mais buscados; ao digitar, os resultados */
  var q = $("q"), res = $("res"), TIPOS = [["ativos", "Ação"], ["fiis", "FII"], ["etfs", "ETF"], ["bdrs", "BDR"], ["stocks", "Stock"]];
  function item(t, tipo) { return '<a href="' + link(t) + '">' + logo(t, "p") + "<b>" + t + "</b><small>" + tipo + "</small></a>"; }
  function busca() {
    var s = q.value.trim().toUpperCase(), r = [];
    if (s) TIPOS.forEach(function (c) { Object.keys(B[c[0]] || {}).forEach(function (t) { if (t.indexOf(s) === 0) r.push(item(t, c[1])); }); });
    /* todos os ativos da B3: pelo código e, quando sobra espaço, pelo nome ("sabesp", "itau") */
    if (s && H.onde) {
      var limpo = function (x) { return x.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase(); }, ja = r.join(""), cod = [], ini = [], nom = [], TP = { acoes: "Ação", fiis: "FII", etfs: "ETF", bdrs: "BDR", stocks: "Stock", reits: "REIT" };
      Object.keys(H.onde).forEach(function (t) { var o = H.onde[t]; if (ja.indexOf("<b>" + t + "</b>") >= 0) return; if (t.indexOf(s) === 0) cod.push(item(t, TP[o[0]])); else if (s.length > 2) { var onde = limpo(o[1]).indexOf(limpo(s)); if (onde >= 0) (onde ? nom : ini).push(item(t, TP[o[0]])); } });
      r = r.concat(cod, ini, nom); /* nome que começa com o que foi digitado vem antes */
      /* o código digitado por inteiro vem na frente: "IVV" não é o IVVB11 */
      var exato = r.filter(function (x) { return x.indexOf("<b>" + s + "</b>") >= 0; }); r = exato.concat(r.filter(function (x) { return exato.indexOf(x) < 0; }));
    }
    res.innerHTML = s ? r.slice(0, 7).join("") || "<p>Nenhum ativo com esse código ou nome. Tente PETR4 ou HGLG11.</p>" : "<p>Mais buscados</p>" + [["PETR4", "Ação"], ["VALE3", "Ação"], ["ITUB4", "Ação"], ["HGLG11", "FII"], ["KNCR11", "FII"], ["IVVB11", "ETF"]].map(function (x) { return item(x[0], x[1]); }).join("");
    res.style.display = "block";
  }
  /* as americanas entram na busca no primeiro toque no campo */
  var pediu = false;
  function americanas() {
    if (pediu || !H.eua) return; pediu = true;
    var e = document.createElement("script"); e.src = "eua/lista.js"; e.onload = function () { H.eua(window.EU_EUA); if (document.activeElement === q) busca(); }; document.head.appendChild(e);
  }
  q.onfocus = function () { americanas(); busca(); }; q.oninput = busca;
  q.onkeydown = function (e) { if (e.key === "Escape") { res.style.display = "none"; q.blur(); } if (e.key === "Enter" && q.value.trim()) { var a = res.querySelector("a"); if (a) location.href = a.href; } };
  document.addEventListener("pointerdown", function (e) { if (!e.target.closest(".sb")) res.style.display = "none"; });
})();
