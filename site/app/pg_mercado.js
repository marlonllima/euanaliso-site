/* Listas (ETFs, Stocks, BDRs, cripto, REITs, fundos) e fichas de tudo que não é ação. Dados de exemplo (kit.js). */
(function () {
  var K = window.EU_KIT, P = window.EU_PAGES, U = K.U;
  var sub = '<p class="sub ex">Atualizado em 05/12/2026 · números de exemplo, para ver o desenho da página</p>';
  var bi = function (x) { return (x.cur === "US$" ? "US$ " : "R$ ") + K.num(x.vm, x.vm < 100 ? 1 : 0) + " bi"; };
  var por = function (l, campo, sinal) { return l.filter(function (x) { return x[campo] != null; }).sort(function (a, b) { return sinal * (a[campo] - b[campo]); }); };

  var CFG = {
    etfs: { idx: ["ibov", "Ibovespa"], grupo: "Categoria", destaque: ["Maior em 12 meses", "a"], rank: [["Maior patrimônio", "vm", -1, bi], ["Maiores altas em 12 meses", "a", -1, function (x) { return K.pct(x.a); }], ["Maiores altas do dia", "d", -1, function (x) { return K.pct(x.d); }]], o: ["O que é um ETF", "É um fundo negociado na bolsa que segue um índice. Com uma cota você compra, de uma vez, uma cesta de ativos. Há ETFs de ações do Brasil, do exterior, de renda fixa, de ouro e de cripto."] },
    stocks: { idx: ["spx", "S&P 500"], grupo: "Setor", destaque: ["Maior dividend yield", "dy"], rank: [["Maiores valor de mercado", "vm", -1, bi], ["Maiores dividend yield", "dy", -1, function (x) { return K.pc(x.dy); }], ["Menores P/L", "pl", 1, function (x) { return K.num(x.pl, 1); }]], o: ["O que são stocks", "São ações de empresas listadas nos Estados Unidos, negociadas em dólar. Para comprar é preciso conta em corretora no exterior, e o imposto segue regras próprias."] },
    bdrs: { idx: ["spx", "S&P 500"], grupo: "Setor", destaque: ["Maior em 12 meses", "a"], rank: [["Maiores valor de mercado", "vm", -1, function (x) { return "US$ " + K.num(x.vm, 0) + " bi"; }], ["Maiores dividend yield", "dy", -1, function (x) { return K.pc(x.dy); }], ["Maiores altas em 12 meses", "a", -1, function (x) { return K.pct(x.a); }]], o: ["O que é um BDR", "É um recibo negociado na B3, em reais, que representa uma ação de fora. O preço acompanha a ação lá fora e o câmbio."] },
    criptomoedas: { idx: ["dolar", "Dólar"], grupo: "Tipo", destaque: ["Maior em 12 meses", "a"], rank: [["Maior capitalização", "vm", -1, bi], ["Maiores altas em 24 horas", "d", -1, function (x) { return K.pct(x.d); }], ["Maiores altas em 12 meses", "a", -1, function (x) { return K.pct(x.a); }]], o: ["O que são criptomoedas", "São ativos digitais registrados em redes próprias. Negociam 24 horas por dia e costumam variar muito mais que ações."] },
    reits: { idx: ["spx", "S&P 500"], grupo: "Segmento", destaque: ["Maior dividend yield", "dy"], rank: [["Maiores valor de mercado", "vm", -1, bi], ["Maiores dividend yield", "dy", -1, function (x) { return K.pc(x.dy); }], ["Maiores altas em 12 meses", "a", -1, function (x) { return K.pct(x.a); }]], o: ["O que é um REIT", "É o equivalente americano do fundo imobiliário: uma empresa que vive de imóveis e distribui a maior parte do lucro."] },
    fundos: { idx: ["cdi", "CDI"], grupo: "Categoria", destaque: ["Maior em 12 meses", "a"], rank: [["Maior patrimônio", "vm", -1, bi], ["Melhores em 12 meses", "a", -1, function (x) { return K.pct(x.a); }], ["Melhores no dia", "d", -1, function (x) { return K.pct(x.d); }]], o: ["O que é um fundo de investimento", "É um dinheiro reunido de várias pessoas, aplicado por um gestor segundo um regulamento. Tem taxa de administração e prazo de resgate."] }
  };

  function hub(cl, atalhos) {
    var c = CFG[cl], l = U[cl], g = K.GV[c.idx[0]];
    var alta = por(l, "d", -1)[0], baixa = por(l, "d", 1)[0], top = por(l, c.destaque[1], -1)[0];
    var tile = function (rot, x, v, extra) { return '<a class="tile dest" href="' + K.href(x) + '"><small>' + rot + '</small><span class="cab">' + window.logo(cl === "fundos" ? "FD" : x.t) + '<b>' + x.t + '</b></span><span class="vv">' + v + '</span><small>' + extra + '</small></a>'; };
    var cdi = c.idx[0] === "cdi"; /* CDI é uma taxa: o gráfico mostra o acumulado, não a taxa subindo e descendo */
    var tiles = '<div class="tiles t4"><a class="tile dest" href="#/' + (c.idx[0] === "dolar" ? "moedas" : "indices") + '/' + c.idx[0] + '"><small>' + c.idx[1] + '</small><span class="cab"><b>' + K.gv(c.idx[0]) + '</b></span><span class="vv">' + (cdi ? "ao ano" : K.pct(g[1])) + '</span>' + (cdi ? '<small>número oficial</small>' : K.mini(c.idx[0], g[2], 110, 22)) + '</a>' +
      tile("Maior alta do dia", alta, K.pct(alta.d), K.din(alta)) + tile("Maior baixa do dia", baixa, K.pct(baixa.d), K.din(baixa)) + tile(c.destaque[0], top, c.destaque[1] === "dy" ? K.pc(top.dy) : K.pct(top.a), c.destaque[1] === "dy" ? "dividend yield" : "em 12 meses") + '</div>';
    var graf = cdi ? K.grafico("CDI acumulado", {
      periodos: ["1M", "6M", "1A", "5A"], fmt: function (v) { return K.num(v, 1); }, nota: "Começa em 100 e rende a taxa atual no período.",
      series: function (per) { var p = K.PER[per]; return [{ n: "CDI", c: "#2D5A4C", p: K.pontos("acum" + per, p[0], p[1], 100, 100 * Math.pow(1 + g[0] / 100, p[1] / 12), 0) }]; },
      cab: function (s) { var d = s[0].p; return '<b>' + K.pct((d[d.length - 1].v / d[0].v - 1) * 100) + '</b><span class="mut">no período, com a taxa de hoje</span>'; }
    }) : K.grafico(c.idx[1], {
      periodos: ["1M", "6M", "1A", "5A"], fmt: function (v) { return K.gv(c.idx[0], v); },
      series: function (per) { var p = K.PER[per], fim = g[0], tot = 1 + g[2] / 100 * (per === "1M" ? 0.1 : per === "6M" ? 0.55 : per === "5A" ? 3 : 1); return [{ n: c.idx[1], c: "#2D5A4C", p: K.pontos(c.idx[0] + per, p[0], p[1], fim / tot, fim, 0.01) }]; },
      cab: function (s) { var d = s[0].p; return '<b>' + K.gv(c.idx[0]) + '</b><span>' + K.pct((d[d.length - 1].v / d[0].v - 1) * 100) + ' <span class="mut">no período</span></span>'; }
    });
    var dia = K.troca("Altas e baixas do dia", ["Altas", "Baixas"], function (v) { return por(l, "d", v === "Altas" ? -1 : 1).slice(0, 6).map(function (x) { return K.linha(x, '<b>' + K.din(x) + '</b>' + K.pct(x.d)); }).join(""); });
    var trio = '<div class="three">' + c.rank.map(function (r) { return K.card(r[0], por(l, r[1], r[2]).slice(0, 5).map(function (x) { return K.linha(x, '<b>' + r[3](x) + '</b>'); }).join("")); }).join("") + '</div>';
    var conv = cl === "criptomoedas" ? conversor() : "";
    var cols = [["Ativo", function (x) { return x.t; }, K.nome], ["Preço", function (x) { return x.p; }, function (x) { return K.din(x); }], ["Dia", function (x) { return x.d; }, function (x) { return K.pct(x.d); }], ["12 meses", function (x) { return x.a; }, function (x) { return K.pct(x.a); }]];
    if (cl === "stocks" || cl === "bdrs") cols = cols.concat([["DY", function (x) { return x.dy; }, function (x) { return K.pc(x.dy); }], ["P/L", function (x) { return x.pl; }, function (x) { return K.num(x.pl, 1); }], ["P/VP", function (x) { return x.pvp; }, function (x) { return K.num(x.pvp, 1); }], ["ROE", function (x) { return x.roe; }, function (x) { return K.pc(x.roe, 1); }]]);
    if (cl === "reits") cols = cols.concat([["DY", function (x) { return x.dy; }, function (x) { return K.pc(x.dy); }], ["P/VP", function (x) { return x.pvp; }, function (x) { return K.num(x.pvp, 1); }]]);
    cols.push([cl === "criptomoedas" ? "Capitalização" : cl === "stocks" || cl === "bdrs" || cl === "reits" ? "Valor de mercado" : "Patrimônio", function (x) { return x.vm; }, cl === "bdrs" ? function (x) { return "US$ " + K.num(x.vm, 0) + " bi"; } : bi]);
    cols.push(["Categoria", function (x) { return x.s; }, function (x) { return x.s; }], ["Últimos 12 meses", null, function (x) { return K.mini(x.t, x.a); }]);
    var tabela = K.card("Lista completa (" + l.length + ")", K.grade({ itens: function () { return l; }, cols: cols, ordem: cols.length - 3, texto: function (x) { return x.t + " " + x.n; }, grupo: function (x) { return x.s; } }), '<span class="mut">clique no título para ordenar</span>');
    return sub + (atalhos ? '<div class="filt">' + atalhos.map(function (x) { return '<a class="chip f" href="#/' + x[1] + '">' + x[0] + '</a>'; }).join("") + '</div>' : '') + tiles + '<div class="two-c">' + graf + dia + '</div>' + trio + conv + tabela + K.card(c.o[0], '<p>' + c.o[1] + '</p>');
  }
  K.hub = hub;
  /* conversor de criptomoedas: usado na lista e na página própria (#/criptomoedas/conversor) */
  function conversor() {
    var l = U.criptomoedas;
    K.depois(function (m) {
      if (!m.querySelector("#cm")) return;
      var f = function () { var x = K.achar("criptomoedas", m.querySelector("#cm").value), q = K.lerNum(m.querySelector("#cq").value) || 0, v = q * x.p; m.querySelector("#cr2").innerHTML = '<small class="mut">Em reais, pela cotação de exemplo</small><b>' + K.brl(v) + '</b><span class="mut">US$ ' + K.num(v / K.GV.dolar[0]) + ' · R$ 1.000,00 compram ' + (1000 / x.p).toLocaleString("pt-BR", { maximumSignificantDigits: 4 }) + ' ' + x.t + '</span>'; };
      m.querySelector("#cm").onchange = m.querySelector("#cq").oninput = f; f();
    });
    return K.card("Conversor", '<div class="form"><label>Moeda<select class="inp" id="cm">' + l.map(function (x) { return '<option>' + x.t + '</option>'; }).join("") + '</select></label><label>Quantidade<input class="inp" id="cq" inputmode="decimal" value="0,5"></label></div><div class="res" id="cr2" aria-live="polite"></div>');
  }
  P.hub = function (p, a, b, api) { return CFG[p.cl] && U[p.cl] ? api.cab(p) + hub(p.cl, CL[p.cl] && CL[p.cl].ferr) + api.AVISO : null; };
  P.grupo = function (p, a, b, api) {
    var g = GRUPOS[p.g];
    return api.cab(p) + sub + '<div class="gridc">' + g.itens.map(function (x) { var v = K.GV[x[1]]; var real = K.REAL[x[1]];
      return '<a class="tc gv" href="#/' + p.g + '/' + x[1] + '"><span>' + x[0] + '</span><b>' + K.gv(x[1]) + '</b>' + (real && v[3] === "%" ? '<span>' + real.curto + '</span><span class="mut">número oficial</span>' : '<span>' + K.pct(v[1]) + ' hoje · ' + K.pct(v[2]) + ' em 12 meses</span>' + K.mini(x[1], v[2], 180, 34)) + '</a>'; }).join("") + '</div>' + api.AVISO;
  };

  /* ---------- fichas ---------- */
  var BLOCO_EXTRA = {};
  var SECOES = {
    fiis: ["Cotação", "Rentabilidade", "Informações", "Histórico", "Índices", "Comparação", "Critérios", "Carteira", "Dividendos", "Dividend yield", "Renda", "Sobre", "Comunicados"],
    stocks: ["Cotação", "Rentabilidade", "Indicadores", "Histórico", "Critérios", "Dividendos", "Comparação", "Índices", "Sobre"],
    bdrs: ["Cotação", "Rentabilidade", "Indicadores", "Histórico", "Critérios", "Dividendos", "Comparação", "Índices", "Sobre"],
    reits: ["Cotação", "Rentabilidade", "Indicadores", "Dividendos", "Comparação", "Sobre"],
    etfs: ["Cotação", "Rentabilidade", "Índices", "Comparação", "P/L do índice", "Composição", "Estrutura", "Mês a mês", "Sobre"],
    criptomoedas: ["Cotação", "Rentabilidade", "Informações", "Conversor", "Comparação", "Índices", "Sobre"],
    fundos: ["Cotação", "Rentabilidade", "Estrutura", "Mês a mês", "Sobre"]
  };
  var COMUNICADOS = [["04/12/26", "Rendimento anunciado"], ["14/11/26", "Informe mensal"], ["13/11/26", "Relatório gerencial"], ["22/10/26", "Fato relevante"]];
  var MESES = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
  function ln(l) { return l.map(function (i) { return '<div class="ln"><span class="mut">' + i[0] + '</span><b>' + i[1] + '</b></div>'; }).join(""); }
  var V = window.EU_CVM;
  BLOCO_EXTRA.Comunicados = function (x) {
    var f = V.fundo(x.t);
    if (f) return K.card("Documentos à CVM", '<div class="rola">' + K.tb(["Entregue em", "Documento"], f.meses.slice(-4).reverse().map(function (m) { return [V.data(m.entregue), "Informe mensal de " + V.mes(m.ref)]; })) + '</div><p class="aviso">' + V.fonteFii() + ' Fatos relevantes e relatórios do fundo ficam no FNET, o sistema oficial da B3.</p>', V.fora(V.fnet(f.cnpj), "Abrir no FNET"));
    return K.card("Comunicados recentes", '<div class="rola">' + K.tb(["Data", "Documento", ""], COMUNICADOS.map(function (d) { return [d[0], d[1] + " (exemplo)", '<span class="mut">Abrir na CVM</span>']; })) + '</div>', '<a class="mais" href="#/fatos-relevantes?c=fiis">Ver todos</a>'); };
  function mesames(chave) {
    var r = K.rnd(chave + "mm");
    return K.tb(["Ano"].concat(MESES).concat(["No ano"]), [2026, 2025, 2024].map(function (ano) {
      var t = 1; var c = MESES.map(function (m, i) { if (ano === 2026 && i > 11) return "—"; var v = r(-5, 6); t *= 1 + v / 100; return K.pct(v); }); return [ano].concat(c).concat([K.pct((t - 1) * 100)]);
    }), "tb-m");
  }
  function comparaIndice(x, cor2) {
    var ind = x.cl === "fiis" ? ["ifix", "IFIX"] : x.cur === "US$" || x.s === "Índice dos EUA" ? ["spx", "S&P 500"] : x.cl === "fundos" ? ["cdi", "CDI"] : ["ibov", "Ibovespa"], g = K.GV[ind[0]], fimI = ind[0] === "cdi" ? 100 + K.GV.cdi[0] : 100 + g[2];
    return K.grafico("Comparação com " + ind[1] + " em 12 meses", {
      id: "indices", fmt: function (v) { return K.num(v, 0); }, legenda: K.legenda([[x.t, "#17805E"], [ind[1], "#3B6FB6"]]), nota: "As duas linhas começam em 100.",
      series: function () { var p = K.precos(x, "1A"), i = K.pontos("1A" + ind[0], p.length, 12, 100, fimI, 0.01); return [{ n: x.t, c: "#17805E", p: p.map(function (v) { return { d: v.d, v: v.v / p[0].v * 100 }; }) }, { n: ind[1], c: "#3B6FB6", p: i }]; }
    });
  }
  var BLOCO = {
    "Cotação": function (x) {
      return K.grafico("Cotação", { id: "s0", periodos: ["1M", "6M", "1A", "5A"], fmt: function (v) { return K.din(x, v); }, series: function (per) { return [{ n: x.t, c: "#2D5A4C", p: K.precos(x, per) }]; }, cab: function (s) { var d = s[0].p; return '<b>' + K.din(x) + '</b><span>' + K.pct((d[d.length - 1].v / d[0].v - 1) * 100) + ' <span class="mut">no período</span></span>'; } });
    },
    "Rentabilidade": function (x) {
      var idv = K.id("sv"), ids = K.id("sr");
      K.depois(function (m) { var i = m.querySelector("#" + idv), f = function () { var v = K.lerNum(i.value); m.querySelector("#" + ids).innerHTML = v > 0 ? '<small class="mut">Há 1 ano, hoje você teria</small><b>' + K.din(x, v * (1 + x.a / 100)) + '</b><span class="mut">só pela variação do preço' + (x.cur === "US$" ? ", sem o câmbio" : "") + '</span>' : '<span class="mut">Digite um valor.</span>'; }; i.oninput = f; f(); });
      return '<div class="two-c">' + K.card("Rentabilidade nominal e real", K.tb(["Período", "Nominal", "Real (descontado o IPCA)"], [["1 mês", "1M", (window.PUBLICOS ? window.PUBLICOS.ipca.mes : 0.4)], ["6 meses", "6M", 2.2], ["1 ano", "1A", (window.PUBLICOS ? window.PUBLICOS.ipca.doze : 4.5)], ["5 anos", "5A", 31]].map(function (p) { var s = K.precos(x, p[1]), n = (x.p / s[0].v - 1) * 100; return [p[0], K.pct(n), K.pct(((1 + n / 100) / (1 + p[2] / 100) - 1) * 100)]; })) + '<p class="aviso">IPCA oficial em 1 mês e 1 ano; nos outros prazos é exemplo.</p>') +
        K.card("Se você tivesse investido", '<div class="form"><label>Valor (' + (x.cur || "R$") + ')<input class="inp" id="' + idv + '" inputmode="decimal" value="1.000,00"></label></div><div class="res" id="' + ids + '" aria-live="polite"></div>') + '</div>';
    },
    "Informações": function (x) {
      var r = K.rnd(x.t + "i");
      var u = x.cl === "fiis" && V.ultimo(x.t);
      if (u) return K.card("Informe mensal à CVM · " + V.mes(u.ref), K.kps([["Patrimônio líquido", "R$ " + K.num(u.pl / 1e9, 2) + " bi"], ["Valor patrimonial da cota", K.brl(u.vpc)], ["Cotistas", u.cotistas ? K.milhar(u.cotistas) : "—"], ["Dividend yield do mês", u.dy == null ? "—" : K.num(u.dy, 2) + "%", u.dy == null ? "não informado" : "sobre a cota patrimonial"]]) + '<p class="aviso">' + V.fonteFii() + ' Entregue em ' + V.data(u.entregue) + '.</p>') +
        K.card("Outras informações (exemplo)", K.kps([["Tipo", x.tipo], ["Segmento", x.s], ["Liquidez diária", "R$ " + K.num(x.liq, 1) + " mi"], ["Taxa de administração", K.num(r(0.6, 1.3)) + "% a.a."], ["Vacância", x.tipo === "Tijolo" ? K.num(r(1, 14), 1) + "%" : "Não se aplica"]]));
      if (x.cl === "fiis") return K.card("Informações do fundo (exemplo)", K.kps([["Tipo", x.tipo], ["Segmento", x.s], ["Patrimônio", "R$ " + K.num(x.patr, 1) + " bi"], ["Liquidez diária", "R$ " + K.num(x.liq, 1) + " mi"], ["Valor da cota patrimonial", K.brl(x.p / x.pvp)], ["Cotistas", K.milhar(r(20, 480) * 1000)], ["Taxa de administração", K.num(r(0.6, 1.3)) + "% a.a."], ["Vacância", x.tipo === "Tijolo" ? K.num(r(1, 14), 1) + "%" : "Não se aplica"]]));
      return K.card("Informações da moeda", K.kps([["Capitalização", "R$ " + K.num(x.vm, 0) + " bi"], ["Volume em 24h", "R$ " + K.num(x.vm * r(0.01, 0.08), 1) + " bi"], ["Tipo", x.s], ["Máxima em 12 meses", K.brl(x.p * r(1.05, 1.6))], ["Mínima em 12 meses", K.brl(x.p * r(0.5, 0.9))]]));
    },
    "Indicadores": function (x) {
      var r = K.rnd(x.t + "ind"), g = function (t, l) { return '<div><h4>' + t + '</h4>' + ln(l) + '</div>'; };
      return K.card("Indicadores", '<div class="grp">' + g("Valuation", [["P/L", K.num(x.pl, 1)], ["P/VP", K.num(x.pvp, 1)], ["EV/EBITDA", K.num(r(5, 24), 1)], ["P/Receita", K.num(r(1, 9), 1)]]) + g("Eficiência", [["Margem bruta", K.pc(r(30, 70), 1)], ["Margem EBITDA", K.pc(r(18, 48), 1)], ["Margem líquida", K.pc(r(8, 34), 1)]]) + g("Rentabilidade", [["ROE", K.pc(x.roe, 1)], ["ROA", K.pc(r(4, 22), 1)], ["ROIC", K.pc(r(8, 35), 1)]]) + g("Dividendos", [["Dividend yield", K.pc(x.dy)], ["Payout", x.dy ? K.pc(r(15, 70), 0) : "—"]]) + g("Endividamento", [["Dív. líquida / EBITDA", K.num(r(-0.4, 2.6), 1)], ["Liquidez corrente", K.num(r(0.8, 2.6), 1)]]) + g("Crescimento", [["Receita, 5 anos", K.pc(r(3, 24), 1)], ["Lucro, 5 anos", K.pc(r(-2, 30), 1)]]) + '</div>');
    },
    "Histórico": function (x) {
      var r = K.rnd(x.t + "h"), anos = [2026, 2025, 2024, 2023, 2022];
      var f = x.cl === "fiis" && V.fundo(x.t);
      if (f) return K.card("Histórico mês a mês", '<div class="rola">' + K.tb(["Mês", "Valor patrimonial da cota", "Patrimônio líquido", "Cotistas", "DY do mês"], f.meses.slice().reverse().map(function (m) { return [V.mes(m.ref), K.brl(m.vpc), "R$ " + K.num(m.pl / 1e9, 2) + " bi", m.cotistas ? K.milhar(m.cotistas) : "—", m.dy == null ? "—" : K.num(m.dy, 2) + "%"]; })) + '</div><p class="aviso">' + V.fonteFii() + ' “—” é campo que o fundo não informou.</p>');
      if (x.cl === "fiis") return K.card("Histórico de indicadores (exemplo)", K.tb(["Ano", "P/VP", "Dividend yield", "Valor patrimonial por cota", "Liquidez diária"], anos.map(function (y) { return [y, K.num(x.pvp * r(0.9, 1.12)), K.pc(x.dy * r(0.8, 1.15)), K.brl(x.p / x.pvp * r(0.92, 1.05)), "R$ " + K.num(x.liq * r(0.6, 1.2), 1) + " mi"]; })));
      return K.card("Histórico de indicadores", K.tb(["Ano", "P/L", "P/VP", "Dividend yield", "ROE"], anos.map(function (y) { return [y, K.num(x.pl == null ? null : x.pl * r(0.75, 1.3), 1), K.num(x.pvp == null ? null : x.pvp * r(0.75, 1.3), 1), K.pc(x.dy * r(0.7, 1.2)), K.pc(x.roe == null ? null : x.roe * r(0.8, 1.15), 1)]; })));
    },
    "Índices": function (x) { return comparaIndice(x); },
    "Comparação": function (x) {
      var par = (x.cl === "etfs" && x.cur === "US$" ? K.FORA : U[x.cl]).filter(function (y) { return y.t !== x.t; }).sort(function (a, b) { return (b.s === x.s) - (a.s === x.s) || b.vm - a.vm; }).slice(0, 4);
      var cols = x.cl === "fiis" ? [["P/VP", function (y) { return K.num(y.pvp); }], ["DY", function (y) { return K.pc(y.dy); }], ["Segmento", function (y) { return y.s; }]] : x.cl === "stocks" || x.cl === "bdrs" ? [["P/L", function (y) { return K.num(y.pl, 1); }], ["DY", function (y) { return K.pc(y.dy); }], ["ROE", function (y) { return K.pc(y.roe, 1); }]] : [["Categoria", function (y) { return y.s; }]];
      return K.card("Comparação com semelhantes", K.tb(["Ativo", "Preço", "Dia", "12 meses"].concat(cols.map(function (c) { return c[0]; })), [x].concat(par).map(function (y) { return [K.nome(y), K.din(y), K.pct(y.d), K.pct(y.a)].concat(cols.map(function (c) { return c[1](y); })); })), '<a class="mais" href="#/comparador?c=' + x.cl + '">Abrir comparador</a>');
    },
    "Critérios": function (x) {
      var c = x.cl === "fiis" ? [["Dividend yield acima de 8% em 12 meses", x.dy > 8], ["P/VP abaixo de 1,05", x.pvp < 1.05], ["Liquidez diária acima de R$ 2 milhões", x.liq > 2], ["Patrimônio acima de R$ 1 bilhão", x.patr > 1], ["Preço subiu em 12 meses", x.a > 0]] : [["P/L entre 0 e 25", x.pl != null && x.pl < 25], ["ROE acima de 15%", x.roe > 15], ["Paga dividendos", x.dy > 0], ["Valor de mercado acima de US$ 100 bilhões", x.vm > 100], ["Preço subiu em 12 meses", x.a > 0]];
      return K.card("Critérios objetivos", c.map(function (i) { return '<div class="crit"><span>' + i[0] + '</span><em class="' + (i[1] ? "sim" : "nao") + '">' + (i[1] ? "Sim" : "Não") + '</em></div>'; }).join("") + '<p class="aviso">São filtros de números, não uma nota nem uma recomendação.</p>');
    },
    "Carteira": function (x) {
      var r = K.rnd(x.t + "c"), papel = x.tipo === "Papel" || x.tipo === "Fiagro";
      return '<div class="two-c">' + K.card(papel ? "Carteira de papéis" : x.tipo === "Fundo de fundos" ? "Carteira de cotas" : "Imóveis", K.tb(papel ? ["Papel", "Indexador", "% do fundo"] : ["Item", "Local", "% do fundo"], [1, 2, 3, 4, 5, 6].map(function (i) { return papel ? ["CRI exemplo " + i, ["IPCA+", "CDI+"][i % 2], K.pc(r(3, 12), 1)] : [(x.tipo === "Fundo de fundos" ? "Fundo exemplo " : "Imóvel exemplo ") + i, ["SP", "RJ", "MG", "PE", "SC"][i % 5], K.pc(r(6, 20), 1)]; }))) +
        K.card("Diversificação", K.rosca(papel ? [["IPCA+", 62], ["CDI+", 31], ["Caixa", 7]] : [["São Paulo", 54], ["Minas Gerais", 18], ["Rio de Janeiro", 12], ["Outros", 16]])) + '</div>';
    },
    "Dividendos": function (x) {
      if (!x.dy) return K.card("Dividendos", '<p class="mut">Sem distribuições nos últimos 12 meses (exemplo).</p>');
      var r = K.rnd(x.t + "div"), mensal = x.cl === "fiis", anual = x.p * x.dy / 100, datas = mensal ? ["12/12/26", "13/11/26", "14/10/26", "12/09/26", "14/08/26", "14/07/26", "13/06/26", "14/05/26", "12/04/26", "14/03/26", "14/02/26", "14/01/26"] : ["15/12/26", "15/09/26", "15/06/26", "15/03/26"];
      var linhas = datas.map(function (d, i) { return [mensal ? "Rendimento" : "Dividendo", d, K.din(x, mensal && i === 0 ? x.ult : anual / datas.length * r(0.9, 1.1))]; });
      return '<div class="two-c">' + K.card("Distribuído por ano, por " + (x.cl === "fiis" || x.cl === "etfs" ? "cota" : "ação"), K.barras([2022, 2023, 2024, 2025, 2026].map(function (y, i) { return [String(y), i === 4 ? anual : anual * r(0.65, 1.1)]; }), function (v) { return K.din(x, v); })) + K.card("Pagamentos", '<div class="rola">' + K.tb(["Tipo", "Pagamento", "Valor"], linhas) + '</div>') + '</div>';
    },
    "Dividend yield": function (x) { var r = K.rnd(x.t + "dy"); return K.card("Dividend yield", K.kps([["Atual", K.pc(x.dy)], ["Média de 5 anos", K.pc(x.dy5)]]) + K.barras([2022, 2023, 2024, 2025, 2026].map(function (y, i) { return [String(y), i === 4 ? x.dy : x.dy * r(0.75, 1.2)]; }), function (v) { return K.pc(v, 1); })); },
    "Renda": function (x) {
      var idv = K.id("rv"), ido = K.id("ro"), precisa = Math.ceil(x.p / x.ult);
      K.depois(function (m) { var i = m.querySelector("#" + idv), f = function () { var v = K.lerNum(i.value), c = v > 0 ? Math.floor(v / x.p) : 0; m.querySelector("#" + ido).innerHTML = K.kps([["Cotas", K.milhar(c), K.brl(c * x.p)], ["Por mês", K.brl(c * x.ult), K.brl(x.ult) + " por cota"], ["Em 12 meses", K.brl(c * x.ult * 12), "se o rendimento se repetir"]]); }; i.oninput = f; f(); });
      return K.card("Simulador de renda", '<div class="form"><label>Valor a investir (R$)<input class="inp" id="' + idv + '" inputmode="decimal" value="10.000,00"></label></div><div id="' + ido + '" class="sobe"></div><p class="aviso">Com <b>' + K.milhar(precisa) + ' cotas</b> (' + K.brl(precisa * x.p) + '), o rendimento de um mês compra uma cota nova. Repete o último pagamento; o próximo pode mudar.</p>');
    },
    "P/L do índice": function (x) { var r = K.rnd(x.t + "pl"); return x.pl ? K.card("P/L do índice por período", K.barras([2021, 2022, 2023, 2024, 2025, 2026].map(function (y, i) { return [String(y), i === 5 ? x.pl : x.pl * r(0.7, 1.25)]; }), function (v) { return K.num(v, 1); })) : ""; },
    "Composição": function (x) {
      var base = x.s === "Renda fixa" ? null : x.cur === "US$" || x.s === "Índice dos EUA" || x.s === "Outros países" ? ["AAPL", "NVDA", "MSFT", "AMZN", "GOOGL", "META", "TSLA", "JPM"].map(function (t) { return K.achar("stocks", t); }) : x.s === "Nacionais" ? ["VALE3", "ITUB4", "PETR4", "BBDC4", "BBAS3", "B3SA3", "WEGE3", "ABEV3"].map(function (t) { return K.achar("acoes", t); }) : null;
      var pesos = [11.2, 9.4, 8.1, 6.3, 4.9, 3.8, 3.1, 2.4];
      return '<div class="two-c">' + K.card("Maiores posições", base ? K.tb(["Ativo", "Peso"], base.map(function (y, i) { return [K.nome(y), K.pc(pesos[i], 1)]; })) : '<p class="mut">Este ETF acompanha ' + x.s.toLowerCase() + '. A composição aparece aqui com a fonte do gestor.</p>') + K.card("Divisão", K.rosca(base ? [["Tecnologia", 31], ["Financeiro", 22], ["Consumo", 17], ["Saúde", 11], ["Outros", 19]] : [[x.s, 96], ["Caixa", 4]])) + '</div>';
    },
    "Estrutura": function (x) { var r = K.rnd(x.t + "e"); return K.card("Estrutura e custos", K.kps([["Taxa de administração", K.num(r(0.1, 0.8)) + "% a.a."], ["Patrimônio", (x.cur || "R$") + " " + K.num(x.vm, 1) + " bi"], ["Liquidez diária", (x.cur || "R$") + " " + K.num(x.vm * r(3, 18), 0) + " mi"], ["Cotistas", K.milhar(r(5, 300) * 1000)], [x.cl === "fundos" ? "Resgate" : "Negociação", x.cl === "fundos" ? "D+" + Math.round(r(1, 30)) : x.s === "Irlandeses" ? "Bolsa de Londres" : x.cur === "US$" ? "Bolsas dos EUA" : "Na B3"]])); },
    "Mês a mês": function (x) { return K.card("Rentabilidade mês a mês", mesames(x.t)); },
    "Conversor": function (x) {
      var idq = K.id("cq"), ido = K.id("co");
      K.depois(function (m) { var i = m.querySelector("#" + idq), f = function () { var q = K.lerNum(i.value) || 0; m.querySelector("#" + ido).innerHTML = '<small class="mut">Em reais</small><b>' + K.brl(q * x.p) + '</b>'; }; i.oninput = f; f(); });
      return K.card("Conversor", '<div class="form"><label>Quantidade de ' + x.t + '<input class="inp" id="' + idq + '" inputmode="decimal" value="1"></label></div><div class="res" id="' + ido + '"></div>');
    },
    "Sobre": function (x) {
      var o = { fiis: "Aqui entra a estratégia do fundo, a taxa e o público, com o regulamento como fonte.", etfs: "Aqui entra o índice seguido, o gestor e o regulamento.", criptomoedas: "Aqui entra a explicação da rede e do uso da moeda.", fundos: "Aqui entra a política do fundo, com o regulamento como fonte.", reits: "Aqui entra a descrição do REIT, com o relatório anual como fonte." }[x.cl] || "Aqui entra a descrição da empresa, com o relatório anual como fonte.";
      return K.card("Sobre " + x.n, '<p>' + o + '</p>' + ln([["Código", x.t], ["Categoria", x.s], ["Negociado em", x.s === "Irlandeses" ? "Bolsa de Londres" : x.cur === "US$" ? "Bolsas dos EUA" : x.cl === "criptomoedas" ? "Corretoras de cripto, 24h" : x.cl === "fundos" ? "Plataformas de fundos" : "B3"]]));
    }
  };
  function topo(x) {
    if (x.cl === "fiis") return [["Dividend yield", K.pc(x.dy), "12 meses"], ["P/VP", K.num(x.pvp), "preço ÷ patrimônio"], ["Último rendimento", K.brl(x.ult), "por cota"], ["Liquidez diária", "R$ " + K.num(x.liq, 1) + " mi"], ["Patrimônio", "R$ " + K.num(x.patr, 1) + " bi", V.ultimo(x.t) ? "CVM, " + V.mes(V.ultimo(x.t).ref) : "exemplo"], ["12 meses", K.pct(x.a), "variação do preço"]];
    if (x.cl === "stocks" || x.cl === "bdrs") return [["P/L", K.num(x.pl, 1)], ["P/VP", K.num(x.pvp, 1)], ["Dividend yield", K.pc(x.dy)], ["ROE", K.pc(x.roe, 1)], ["Valor de mercado", "US$ " + K.num(x.vm, 0) + " bi"], ["12 meses", K.pct(x.a)]];
    if (x.cl === "reits") return [["Dividend yield", K.pc(x.dy)], ["P/VP", K.num(x.pvp, 1)], ["Segmento", x.s], ["Valor de mercado", "US$ " + K.num(x.vm, 0) + " bi"], ["12 meses", K.pct(x.a)], ["Dia", K.pct(x.d)]];
    return [["Dia", K.pct(x.d)], ["12 meses", K.pct(x.a)], ["Categoria", x.s], [x.cl === "criptomoedas" ? "Capitalização" : "Patrimônio", (x.cur || "R$") + " " + K.num(x.vm, x.vm < 100 ? 1 : 0) + " bi"], ["Máxima em 12 meses", K.din(x, x.p * (1.04 + Math.max(0, -x.a) / 100))], ["Mínima em 12 meses", K.din(x, x.p * (0.96 - Math.max(0, x.a) / 200))]];
  }
  function fichaAtivo(x, nomeCl) {
    var sec = SECOES[x.cl], cab = '<div class="crumb"><a href="#/">Início</a> › <a href="#/' + x.cl + '">' + nomeCl + '</a> › ' + x.t + '</div>' +
      '<div class="card fh">' + window.logo(x.cl === "fundos" ? "FD" : x.t, "lg") + '<div><h1>' + x.n + ' <span class="tk">' + x.t + '</span></h1><div class="mut">' + x.s + ' · ' + nomeCl + '</div></div>' +
      '<div class="px"><b class="preco">' + K.din(x) + '</b> ' + K.pct(x.d) + ' <span class="mut">hoje</span><br><small class="mut">Atualizado em 05/12/2026 (exemplo)</small></div>' +
      '<div class="acts"><a class="btn o" href="#/preco-alvo?t=' + encodeURIComponent(x.t) + '">Meu preço-alvo</a><a class="btn o" href="#/comparador?c=' + x.cl + '&t=' + encodeURIComponent(x.t) + '">Comparar</a><a class="btn p" href="#/carteira/lancamentos?t=' + encodeURIComponent(x.t) + '">Adicionar à carteira</a></div></div>';
    var blocos = [], nav = [];
    sec.forEach(function (s) { var h = (BLOCO_EXTRA[s] || BLOCO[s])(x); if (!h) return; var id = "b" + blocos.length; nav.push('<a data-go="' + id + '">' + s + '</a>'); blocos.push('<div id="' + id + '">' + h + '</div>'); });
    return '<div id="fg">' + cab + K.kps(topo(x), "topo") + '<nav class="fnav fixa" aria-label="Seções">' + nav.join("") + '</nav>' + blocos.join("") + '</div>';
  }
  function fichaGrupo(g, slug) {
    var it = GRUPOS[g].itens.filter(function (i) { return i[1] === slug; })[0]; if (!it) return null;
    var v = K.GV[slug], nome = it[0], taxa = v[3] === "%", real = K.REAL[slug];
    if (real && taxa) return fichaOficial(g, slug, nome, real);
    var serie = function (per) { var p = K.PER[per], tot = 1 + v[2] / 100 * (per === "1M" ? 0.1 : per === "6M" ? 0.55 : per === "5A" ? 3 : 1); return K.pontos(slug + per, p[0], p[1], v[0] / Math.max(0.3, tot), v[0], taxa ? 0.004 : 0.012); };
    var outros = GRUPOS[g].itens.filter(function (i) { return i[1] !== slug; });
    var conv = "";
    if (g === "moedas") {
      var idq = K.id("mq"), ido = K.id("mo");
      K.depois(function (m) { var i = m.querySelector("#" + idq), f = function () { var q = K.lerNum(i.value) || 0; m.querySelector("#" + ido).innerHTML = '<small class="mut">Em reais</small><b>' + K.brl(q * v[0]) + '</b>'; }; i.oninput = f; f(); });
      conv = K.card("Conversor", '<div class="form"><label>Quantidade de ' + nome.toLowerCase() + '<input class="inp" id="' + idq + '" inputmode="decimal" value="100"></label></div><div class="res" id="' + ido + '"></div>');
    }
    var comp = "";
    if (g === "indices") {
      /* cada índice com a sua turma: pequenas no SMLL, pagadoras no IDIV (lista de exemplo) */
      var lst = slug === "spx" || slug === "nasdaq-100" ? U.stocks : slug === "ifix" ? U.fiis : U.acoes;
      if (slug === "smll") lst = U.acoes.slice().sort(function (a, b) { return a.vm - b.vm; }).slice(0, 8);
      if (slug === "idiv") lst = U.acoes.slice().sort(function (a, b) { return b.dy - a.dy; }).slice(0, 8);
      comp = K.card(slug === "idiv" ? "Algumas pagadoras de dividendos do índice" : slug === "smll" ? "Algumas ações do índice" : "Maiores pesos no índice",
        '<div class="tw">' + K.tb(["Ativo", "Preço", "Dia"], lst.slice().sort(function (a, b) { return slug === "idiv" ? b.dy - a.dy : b.vm - a.vm; }).slice(0, 8).map(function (y) { return [K.nome(y), K.din(y), K.pct(y.d)]; })) + '</div><p class="aviso">Lista de exemplo. A composição oficial é publicada pela bolsa.</p>');
    }
    if (taxa || v[3] === "x") comp = "";
    return '<div id="fg"><div class="crumb"><a href="#/">Início</a> › <a href="#/' + g + '">' + GRUPOS[g].n + '</a> › ' + nome + '</div><div class="card fh"><div><h1>' + nome + '</h1><div class="mut">' + GRUPOS[g].n + '</div></div><div class="px"><b class="preco">' + K.gv(slug) + '</b> ' + K.pct(v[1]) + ' <span class="mut">hoje</span><br><small class="mut">' + (real ? real.longo : "05/12/2026 (exemplo)") + '</small></div></div>' +
      (real ? '<p class="sub ex">O valor acima é oficial. O gráfico e as variações abaixo ainda são de exemplo.</p>' : "") +
      K.grafico(nome, { periodos: ["1M", "6M", "1A", "5A"], fmt: function (y) { return K.gv(slug, y); }, series: function (per) { return [{ n: nome, c: "#2D5A4C", p: serie(per) }]; }, cab: function (s) { var d = s[0].p; return '<b>' + K.gv(slug) + '</b><span>' + K.pct((d[d.length - 1].v / d[0].v - 1) * 100) + ' <span class="mut">no período</span></span>'; } }) +
      K.card("Variação", K.kps([["No dia", K.pct(v[1])], ["1 mês", K.pct(v[2] / 11)], ["6 meses", K.pct(v[2] * 0.55)], ["12 meses", K.pct(v[2])], ["5 anos", K.pct(v[2] * 3)]])) + K.card("Mês a mês", mesames(slug)) + comp + conv +
      K.card("Outros em " + GRUPOS[g].n.toLowerCase(), '<div class="gridl">' + outros.map(function (i) { return '<a class="tl" href="#/' + g + '/' + i[1] + '">' + i[0] + ' <b>' + K.gv(i[1]) + '</b></a>'; }).join("") + '</div>') + '</div>';
  }
  function outrosDo(g, slug) { return K.card("Outros em " + GRUPOS[g].n.toLowerCase(), '<div class="gridl">' + GRUPOS[g].itens.filter(function (i) { return i[1] !== slug; }).map(function (i) { return '<a class="tl" href="#/' + g + '/' + i[1] + '">' + i[0] + ' <b>' + K.gv(i[1]) + '</b></a>'; }).join("") + '</div>'); }
  /* Selic, CDI e IPCA: só o que é oficial, sem gráfico inventado */
  function fichaOficial(g, slug, nome, real) {
    var PB = window.PUBLICOS, corpo = "";
    if (slug === "selic") {
      var h = PB.selic.hist.slice().reverse();
      corpo = K.grafico("Meta Selic desde " + PB.selic.hist[0][0].slice(6), { fmt: function (y) { return K.num(y) + "%"; }, series: function () {
        var p = []; PB.selic.hist.forEach(function (x, i) { var a = x[0].split("/"), d = new Date(+a[2], a[1] - 1, +a[0]); if (i) p.push({ d: d, v: PB.selic.hist[i - 1][1] }); p.push({ d: d, v: x[1] }); });
        return [{ n: "Meta Selic", c: "#2D5A4C", p: p }];
      } }) + K.card("Mudanças da taxa", '<div class="rola">' + K.tb(["A partir de", "Meta ao ano", "Mudança"], h.map(function (x, i) { var antes = h[i + 1]; return [x[0], K.num(x[1]) + "%", antes ? (x[1] > antes[1] ? "+" : "−") + K.num(Math.abs(x[1] - antes[1])) + " ponto" : "—"]; })) + '</div>');
    } else if (slug === "ipca") corpo = K.card("Inflação oficial", K.kps([["No mês (" + PB.ipca.ref + ")", K.num(PB.ipca.mes) + "%"], ["Em 12 meses", K.num(PB.ipca.doze) + "%"], ["Juro real aproximado", K.num(((1 + PB.selic.v / 100) / (1 + PB.ipca.doze / 100) - 1) * 100) + "%", "Selic descontada do IPCA de 12 meses"]]));
    else corpo = K.card("Quanto rende", K.kps([["Ao ano", K.num(PB.cdi.v) + "%"], ["Ao mês, aproximado", K.num((Math.pow(1 + PB.cdi.v / 100, 1 / 12) - 1) * 100) + "%"], ["R$ 1.000,00 em 12 meses", K.brl(1000 * (1 + PB.cdi.v / 100)), "antes do imposto, com a taxa parada"]]));
    return '<div id="fg"><div class="crumb"><a href="#/">Início</a> › <a href="#/' + g + '">' + GRUPOS[g].n + '</a> › ' + nome + '</div><div class="card fh"><div><h1>' + nome + '</h1><div class="mut">' + GRUPOS[g].n + '</div></div><div class="px"><b class="preco">' + K.gv(slug) + '</b> <span class="mut">ao ano</span><br><small class="mut">' + real.longo + '</small></div></div>' + corpo + outrosDo(g, slug) + '</div>';
  }
  var NOMES = { fiis: "FIIs", stocks: "Stocks", bdrs: "BDRs", etfs: "ETFs", criptomoedas: "Criptomoedas", reits: "REITs", fundos: "Fundos" };
  P.ficha = function (p, cl, t, api) {
    if (GRUPOS[cl]) { var g = fichaGrupo(cl, t); return g ? g + api.AVISO : null; }
    if (!SECOES[cl]) return null;
    if (cl === "criptomoedas" && t === "conversor") return '<div class="crumb"><a href="#/">Início</a> › <a href="#/criptomoedas">Criptomoedas</a> › Conversor</div><h1>Conversor de criptomoedas</h1>' + conversor() + K.card("Cotações", '<div class="gridl">' + U.criptomoedas.map(function (x) { return '<a class="tl" href="#/criptomoedas/' + x.t.toLowerCase() + '">' + x.t + ' <b>' + K.din(x) + '</b></a>'; }).join("") + '</div>') + api.AVISO;
    var x = K.achar(cl, t);
    return x ? fichaAtivo(x, NOMES[cl]) + api.AVISO : null;
  };
})();
