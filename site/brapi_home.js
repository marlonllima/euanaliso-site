/* Página inicial: monta com os dados da brapi os quadros que no protótipo eram escritos à mão.
   Carrega antes do script da home.html; sem brapi_previa.js não faz nada. */
(function () {
  var B = window.BRAPI;
  if (!B) return;
  var A = B.ativos || {}, FI = B.fiis || {}, S = B.stocks || {}, BD = B.bdrs || {}, E = B.etfs || {}, C = B.criptomoedas || {}, G = B.gv || {};
  var APP = window.EU_APP || "app/index.html";
  var hoje = new Date().toISOString().slice(0, 10);
  var dm = function (iso) { return iso.slice(8, 10) + "/" + iso.slice(5, 7); };
  var quando = dm(B.coletado) + "/" + B.coletado.slice(0, 4) + " às " + B.coletado.slice(11, 16);

  var NOMES = { PETR4: "Petrobras", VALE3: "Vale", ITUB4: "Itaú Unibanco", BBAS3: "Banco do Brasil", WEGE3: "WEG", SBSP3: "Sabesp", EMBJ3: "Embraer",
    GGBR4: "Gerdau", BBDC4: "Bradesco", BPAC11: "BTG Pactual", ITSA4: "Itaúsa", SANB11: "Santander", ABEV3: "Ambev", AXIA3: "Axia Energia", EQTL3: "Equatorial",
    CPLE3: "Copel", TAEE11: "Taesa", EGIE3: "Engie Brasil", CMIG4: "Cemig", PRIO3: "PRIO", SUZB3: "Suzano", KLBN11: "Klabin", CSNA3: "CSN", RDOR3: "Rede D'Or",
    RADL3: "RD Saúde", HAPV3: "Hapvida", VIVT3: "Vivo", TIMS3: "TIM", RENT3: "Localiza", LREN3: "Lojas Renner", MGLU3: "Magazine Luiza", B3SA3: "B3",
    AAPL: "Apple", MSFT: "Microsoft", NVDA: "Nvidia", GOOGL: "Alphabet", AMZN: "Amazon", META: "Meta", TSLA: "Tesla", TSM: "TSMC", JPM: "JPMorgan", V: "Visa",
    KO: "Coca-Cola", JNJ: "Johnson & Johnson", PG: "Procter & Gamble", XOM: "Exxon", DIS: "Disney",
    BTC: "Bitcoin", ETH: "Ethereum", USDT: "Tether", BNB: "BNB", SOL: "Solana", XRP: "XRP", USDC: "USD Coin", TRX: "Tron", ADA: "Cardano", DOGE: "Dogecoin" };
  var FUNDOS = {KNCR11: "Kinea Rendimentos", KNIP11: "Kinea Índices", KNSC11: "Kinea Securities", HGCR11: "CSHG Recebíveis", CPTS11: "Capitânia Securities", IRDM11: "Iridium Recebíveis", RBRR11: "RBR Rendimento", MCCI11: "Mauá Capital", HGLG11: "Pátria Logística", BTLG11: "BTG Logística", XPLG11: "XP Log", BRCO11: "Bresco Logística", XPML11: "XP Malls", VISC11: "Vinci Shopping Centers", HGBS11: "Hedge Brasil Shopping", PVBI11: "VBI Prime Properties", HGRE11: "Pátria Escritórios", TRXF11: "TRX Real Estate", KNRI11: "Kinea Renda Imobiliária", MXRF11: "Maxi Renda", TGAR11: "TG Ativo Real", HFOF11: "Hedge Top FOFII", KFOF11: "Kinea FoF", RURA11: "Itaú Asset Rural", SNAG11: "Suno Agro", XPCA11: "XP Crédito Agro", KNCA11: "Kinea Crédito Agro", VGIA11: "Valora Agro"};
  Object.keys(FUNDOS).forEach(function (k) { NOMES[k] = FUNDOS[k]; });
  var nomeDe = function (t) { return NOMES[t] || (FI[t] && FI[t].nome ? FI[t].nome.split(" ").slice(0, 3).join(" ") : t); };

  /* com a lista completa da B3 (ativos/lista.js) os quadros comparam todos os papéis que negociam todo dia
     (ações: R$ 5 milhões por dia e preço a partir de R$ 1,00; os demais: R$ 1 milhão), e não só os que têm a ficha inteira em mercado.js */
  var B3 = window.EU_B3, ONDE = {}, AT = A, FT = FI;
  function completa(cl, base) {
    var cols = B3.cols[cl], o = {};
    B3[cl].forEach(function (v) {
      var x = {}; cols.forEach(function (c, i) { x[c] = v[i]; });
      ONDE[x.t] = [cl, x.n];
      if (x.liq < (cl === "acoes" ? 5 : 1) || (cl === "acoes" && x.p < 1)) return;
      if (!NOMES[x.t]) NOMES[x.t] = x.n.replace(/ (ON|PN[A-D]?)$/, "");
      x.prov = B3.prov[x.t] || [];
      o[x.t] = base[x.t] || x;
      o[x.t].giro = x.liq;
    });
    return o;
  }
  if (B3) { AT = completa("acoes", A); FT = completa("fiis", FI); completa("etfs", {}); completa("bdrs", {}); }
  /* ETFs americanos e irlandeses: só na busca */
  if (window.EU_FORA) window.EU_FORA.etfs.forEach(function (v) { ONDE[v[0]] = ["etfs", v[1]]; });
  /* ações americanas: os quadros vêm prontos em eua/topo.js; a lista inteira só é baixada quando a pessoa vai buscar */
  var TE = window.EU_EUA_TOPO, LG = window.EU_LOGO = window.EU_LOGO || {};
  function quadroEUA(k, formato) { return TE[k].map(function (v) { ONDE[v[0]] = ["stocks", v[1]]; LG[v[0]] = v[3] || ""; return [v[0], v[1], formato(v[2])]; }); }
  /* valor de mercado e receita são da empresa: ela aparece uma vez, com o papel mais negociado */
  function empresas(o) {
    var m = {}; Object.keys(o).forEach(function (t) { var k = t.slice(0, 4); if (!m[k] || (o[t].giro || 0) > (o[m[k]].giro || 0)) m[k] = t; });
    var r = {}; Object.keys(m).forEach(function (k) { r[m[k]] = o[m[k]]; }); return r;
  }

  function n(v, c) { return v.toLocaleString("pt-BR", { minimumFractionDigits: c, maximumFractionDigits: c }); }
  function pctS(v) { return (v > 0 ? "+" : v < 0 ? "−" : "") + n(Math.abs(v), 1) + "%"; }
  function grande(v, moeda) { return v >= 1000 ? moeda + " " + n(v / 1000, 1) + " tri" : moeda + " " + n(v, v < 10 ? 1 : 0) + " bi"; }
  /* papel sem negócio há mais de 30 dias fica fora dos quadros */
  function vivo(o) { var h = o && o.hist; return !!(o && o.p != null && (!h || !h.length || Date.now() - Date.parse(h[h.length - 1][0]) < 30 * 864e5)); }

  function topo(obj, valor, sinal, formato) {
    return Object.keys(obj).filter(function (t) { return vivo(obj[t]) && valor(obj[t]) != null && isFinite(valor(obj[t])); })
      .sort(function (a, b) { return sinal * (valor(obj[a]) - valor(obj[b])); }).slice(0, 7)
      .map(function (t) { return [t, nomeDe(t), formato(valor(obj[t]))]; });
  }
  var porDy = function (o) { return o.dy > 0 ? o.dy : null; };
  var dyTxt = function (v) { return n(v, 2) + "%"; };
  var receita = function (o) { var l = o.bal && o.bal.ltm; return l && l.rec != null ? l.rec / 1e6 : o.rec || null; };
  var negociado = function (o) { return o.vol > 0 ? o.vol / 1e9 : null; };

  var H = window.HB = { quando: quando, acoes: AT, onde: ONDE };
  H.eua = function (E) {
    var i = {}; E.cols.forEach(function (c, n) { i[c] = n; });
    E.l.forEach(function (v) { ONDE[v[0]] = [v[i.reit] ? "reits" : "stocks", v[i.n]]; LG[v[0]] = v[i.logo] || ""; });
  };
  H.rank = {
    acoes: [["Maior Dividend Yield", topo(AT, porDy, -1, dyTxt)],
            ["Maior Valor de Mercado", topo(empresas(AT), function (o) { return o.vm; }, -1, function (v) { return grande(v, "R$"); })],
            ["Maiores Receitas", topo(empresas(AT), receita, -1, function (v) { return grande(v, "R$"); })],
            ["Maior Alta em 12 meses", topo(empresas(AT), function (o) { return o.vm >= 2 && typeof o.a === "number" ? o.a : null; }, -1, pctS)]],
    fiis: [["Maior Dividend Yield", topo(FT, porDy, -1, dyTxt)],
           ["Maior Patrimônio", topo(FT, function (o) { return o.patr; }, -1, function (v) { return grande(v, "R$"); })],
           ["Menor P/VP", topo(FT, function (o) { return o.pvp > 0 ? o.pvp : null; }, 1, function (v) { return n(v, 2); })],
           ["Maior Alta em 12 meses", topo(FT, function (o) { return o.liq >= 2 && typeof o.a === "number" ? o.a : null; }, -1, pctS)]],
    ext: TE ? [["Maior Valor de Mercado", quadroEUA("vm", function (v) { return grande(v, "US$"); })], ["Maior Alta em 12 meses", quadroEUA("a", pctS)], ["Maior Dividend Yield", quadroEUA("dy", dyTxt)]] : [["Maior Valor de Mercado", topo(S, function (o) { return o.vm; }, -1, function (v) { return grande(v, "US$"); })],
          ["Maior Alta em 12 meses", topo(S, function (o) { return o.a; }, -1, pctS)],
          ["Maior Dividend Yield", topo(S, porDy, -1, dyTxt)]],
    /* a brapi não entrega o valor de mercado das criptomoedas: a primeira coluna é a variação em 12 meses */
    cripto: [["Maior Alta em 12 meses", topo(C, function (o) { return o.a; }, -1, pctS)],
             ["Maior Alta em 24 horas", topo(C, function (o) { return o.d; }, -1, pctS)],
             ["Mais Negociadas em 24 horas", topo(C, negociado, -1, function (v) { return grande(v, "R$"); })]]
  };

  H.fiix = function (t) { var o = FI[t] || {}; return [o.liq ? n(o.liq, 1) + " mi" : "—", o.a == null ? null : o.a]; };

  /* a tabela da página inicial mostra o mesmo número de linhas nas três abas: fundos a mais, só com cotação real */
  var extra = function (grupo, cl, lista) {
    return lista.filter(function (x) { return vivo(grupo[x[0]]); }).map(function (x) {
      var o = grupo[x[0]]; return { t: x[0], n: x[1], cl: cl, s: x[2], p: o.p, c: o.d, dy: o.dy || 0, pvp: o.pvp };
    });
  };
  H.mais = { fiis: extra(FI, "fiis", [["KNIP11", "Kinea Índices", "Papel (CRI)"], ["KNRI11", "Kinea Renda", "Híbrido"], ["VISC11", "Vinci Shoppings", "Shoppings"]]),
             etfs: extra(E, "etfs", [["WRLD11", "Investo Global", "Exterior"], ["SMAL11", "iShares Small Cap", "Small caps"], ["HASH11", "Hashdex Cripto", "Cripto"]]) };

  var moeda = function (rot, k) { var g = G[k]; return g ? [rot, "R$ " + n(g.v, 2), g.d] : null; };
  H.moedas = [moeda("Dólar", "dolar"), moeda("Euro", "euro"), moeda("Libra", "libra"), moeda("Yuan", "yuan")].filter(Boolean);
  H.criptos = ["BTC", "ETH", "SOL"].filter(function (t) { return C[t]; }).map(function (t) { return [NOMES[t], "R$ " + n(C[t].p, 0), C[t].d]; });
  H.commod = [["Petróleo Brent", "petroleo-brent", "US$"], ["Minério de ferro", "minerio-de-ferro", "US$"], ["Ouro", "ouro", "US$"], ["Cobre", "cobre", "US$"],
              ["Soja", "soja", "US$"], ["Milho", "milho", "US$"], ["Café", "cafe", "US$"]]
    .filter(function (c) { return G[c[1]]; }).map(function (c) { var g = G[c[1]]; return [c[0], c[2] + " " + n(g.v, 2), g.a]; });
  H.fiagros = ["KNCA11", "RURA11", "VGIA11", "SNAG11", "XPCA11"].filter(function (t) { return vivo(FI[t]) && FI[t].dy > 0; }).slice(0, 4)
    .map(function (t) { return [t, n(FI[t].dy, 1) + "%"]; });
  /* VTI e VNQ não vêm em mercado.js: o preço deles é o da lista de ETFs de fora */
  var deFora = {}; if (window.EU_FORA) window.EU_FORA.etfs.forEach(function (v) { deFora[v[0]] = { p: v[window.EU_FORA.cols.indexOf("p")] }; });
  var precoFora = function (t) { return E[t] || deFora[t]; };
  H.etfsFora = ["VOO", "QQQ", "VT", "SCHD", "BND", "VTI", "VNQ"].filter(function (t) { return precoFora(t) && precoFora(t).p; })
    .map(function (t) { var nm = { VOO: "Vanguard S&P 500", QQQ: "Invesco Nasdaq 100", VT: "Vanguard Total World", SCHD: "Schwab Dividendos", BND: "Vanguard Renda Fixa", VTI: "Vanguard Bolsa EUA", VNQ: "Vanguard Imóveis EUA" }[t]; return [t, nm, "US$ " + n(precoFora(t).p, 2)]; });
  H.bdrs = ["AAPL34", "MSFT34", "NVDC34", "AMZO34", "GOGL34", "M1TA34", "TSLA34"].filter(function (t) { return BD[t]; })
    .map(function (t) { var de = { AAPL34: "Apple", MSFT34: "Microsoft", NVDC34: "Nvidia", AMZO34: "Amazon", GOGL34: "Alphabet", M1TA34: "Meta", TSLA34: "Tesla" }[t]; return [t, de, "R$ " + n(BD[t].p, 2)]; });

  /* próximos pagamentos: o mais próximo de cada papel depois de hoje, quatro ações e três fundos, na ordem em que caem */
  var porData = function (a, b) { return a[1][2] < b[1][2] ? -1 : a[1][2] > b[1][2] ? 1 : 0; };
  var proximos = function (grupo, quantos) {
    return Object.keys(grupo).map(function (t) {
      var l = (grupo[t].prov || []).filter(function (p) { return p[2] > hoje; }).sort(function (a, b) { return a[2] < b[2] ? -1 : 1; });
      return l.length ? [t, l[0]] : null;
    }).filter(Boolean).sort(porData).slice(0, quantos);
  };
  H.agenda = proximos(AT, 4).concat(proximos(FT, 3)).sort(porData).map(function (x) {
    var p = x[1], v = p[3];
    return [x[0], p[0], p[1] ? dm(p[1]) + (p[1].slice(0, 4) === hoje.slice(0, 4) ? "" : "/" + p[1].slice(2, 4)) : "—", dm(p[2]) + (p[2].slice(0, 4) === hoje.slice(0, 4) ? "" : "/" + p[2].slice(2, 4)), n(v, v < 0.1 ? 4 : 2)];
  });

  /* cartões da primeira tela */
  var vale = ((A.VALE3 || {}).prov || []).filter(function (p) { return p[2] <= hoje; }).sort(function (a, b) { return a[2] < b[2] ? 1 : -1; })[0];
  H.chips = { petr: A.PETR4 && A.PETR4.dy ? "DY 12m: " + dyTxt(A.PETR4.dy) : null,
    vale: vale ? "R$ " + n(((A.VALE3 || {}).prov || []).filter(function (p) { return p[2] === vale[2]; }).reduce(function (s, p) { return s + p[3]; }, 0), 2) + " por ação" : null,
    hglg: FI.HGLG11 && FI.HGLG11.pvp ? "P/VP: " + n(FI.HGLG11.pvp, 2) : null };
  H.pagar = H.agenda.slice(0, 4).map(function (x) { return [x[0], x[3]]; });

  /* gráficos: fechamentos de verdade */
  H.serie = function (id, pregoes) {
    var g = G[id === "ibov" ? "ibov" : id === "ifix" ? "ifix" : ""];
    if (!g || !g.hist) return null;
    var l = pregoes >= 600 ? g.hist : g.hist.slice(-(pregoes <= 30 ? 22 : pregoes <= 130 ? 126 : 250));
    return l.map(function (p) { return p[1]; });
  };
  H.cabeca = function (k) { var g = G[k]; return g ? [n(g.v, 0), g.d] : null; };
})();
