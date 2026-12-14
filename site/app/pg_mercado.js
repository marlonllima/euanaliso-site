/* Listas (ETFs, Stocks, BDRs, cripto, REITs, fundos) e fichas de tudo que não é ação. Dados de exemplo (kit.js). */
(function () {
  var K = window.EU_KIT, P = window.EU_PAGES, U = K.U;
  var sub = '<p class="sub ex">Atualizado em 05/12/2026 · números de exemplo, para ver o desenho da página</p>';
  var bi = function (x) { return x.vm == null ? "—" : (x.cur === "US$" ? "US$ " : "R$ ") + K.num(x.vm, x.vm < 100 ? 1 : 0) + " bi"; };
  var BR = window.EU_BR, sub_ = function (l) { return BR ? BR.nota(l, sub) : sub; };
  var bi0 = function (x) { return x.vm == null ? "—" : "US$ " + K.num(x.vm, 0) + " bi"; };
  /* série de um índice, commodity ou moeda: a de verdade quando existe */
  var real = function (slug, per) { return BR && BR.H[slug] ? BR.serie(BR.H[slug], per) : null; };
  var por = function (l, campo, sinal) { return l.filter(function (x) { return x[campo] != null; }).sort(function (a, b) { return sinal * (a[campo] - b[campo]); }); };

  var CFG = {
    etfs: { idx: ["ibov", "Ibovespa"], grupo: "Categoria", destaque: ["Maior em 12 meses", "a"], rank: [["Maior patrimônio", "vm", -1, bi], ["Maiores altas em 12 meses", "a", -1, function (x) { return K.pct(x.a); }], ["Maiores altas do dia", "d", -1, function (x) { return K.pct(x.d); }]], o: ["O que é um ETF", "É um fundo negociado na bolsa que segue um índice. Com uma cota você compra, de uma vez, uma cesta de ativos. Há ETFs de ações do Brasil, do exterior, de renda fixa, de ouro e de cripto."] },
    stocks: { idx: ["spx", "S&P 500"], grupo: "Setor", destaque: ["Maior dividend yield", "dy"], rank: [["Maiores valor de mercado", "vm", -1, bi], ["Maiores dividend yield", "dy", -1, function (x) { return K.pc(x.dy); }], ["Menores P/L", "pl", 1, function (x) { return K.num(x.pl, 1); }]], o: ["O que são stocks", "São ações de empresas listadas nos Estados Unidos, negociadas em dólar. Para comprar é preciso conta em corretora no exterior, e o imposto segue regras próprias."] },
    bdrs: { idx: ["spx", "S&P 500"], grupo: "Setor", destaque: ["Maior em 12 meses", "a"], rank: [["Maiores valor de mercado", "vm", -1, function (x) { return x.vm == null ? "—" : "US$ " + K.num(x.vm, 0) + " bi"; }], ["Maiores dividend yield", "dy", -1, function (x) { return K.pc(x.dy); }], ["Maiores altas em 12 meses", "a", -1, function (x) { return K.pct(x.a); }]], o: ["O que é um BDR", "É um recibo negociado na B3, em reais, que representa uma ação de fora. O preço acompanha a ação lá fora e o câmbio."] },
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
      series: function (per) { var h = real(c.idx[0], per); if (h) return [{ n: c.idx[1], c: "#2D5A4C", p: h }]; var p = K.PER[per], fim = g[0], tot = 1 + g[2] / 100 * (per === "1M" ? 0.1 : per === "6M" ? 0.55 : per === "5A" ? 3 : 1); return [{ n: c.idx[1], c: "#2D5A4C", p: K.pontos(c.idx[0] + per, p[0], p[1], fim / tot, fim, 0.01) }]; },
      cab: function (s) { var d = s[0].p; return '<b>' + K.gv(c.idx[0]) + '</b><span>' + K.pct((d[d.length - 1].v / d[0].v - 1) * 100) + ' <span class="mut">no período</span></span>'; }
    });
    var dia = K.troca("Altas e baixas do dia", ["Altas", "Baixas"], function (v) { return por(l, "d", v === "Altas" ? -1 : 1).slice(0, 6).map(function (x) { return K.linha(x, '<b>' + K.din(x) + '</b>' + K.pct(x.d)); }).join(""); });
    var semCap = cl === "criptomoedas" && !l.some(function (x) { return x.vm; });
    var vol = function (x) { return x.vol == null ? "—" : x.vol >= 1e9 ? "R$ " + K.num(x.vol / 1e9, 1) + " bi" : "R$ " + K.num(x.vol / 1e6, 0) + " mi"; };
    var rank = semCap ? [["Mais negociadas em 24 horas", "vol", -1, vol]].concat(c.rank.slice(1)) : c.rank;
    var trio = '<div class="three">' + rank.map(function (r) { return K.card(r[0], por(l, r[1], r[2]).slice(0, 5).map(function (x) { return K.linha(x, '<b>' + r[3](x) + '</b>'); }).join("")); }).join("") + '</div>';
    var conv = cl === "criptomoedas" ? conversor() : "";
    var cols = [["Ativo", function (x) { return x.t; }, K.nome], ["Preço", function (x) { return x.p; }, function (x) { return K.din(x); }], ["Dia", function (x) { return x.d; }, function (x) { return K.pct(x.d); }], ["12 meses", function (x) { return x.a; }, function (x) { return K.pct(x.a); }]];
    if (cl === "stocks" || cl === "bdrs") cols = cols.concat([["DY", function (x) { return x.dy; }, function (x) { return K.pc(x.dy); }], ["P/L", function (x) { return x.pl; }, function (x) { return K.num(x.pl, 1); }], ["P/VP", function (x) { return x.pvp; }, function (x) { return K.num(x.pvp, 1); }], ["ROE", function (x) { return x.roe; }, function (x) { return K.pc(x.roe, 1); }]]);
    if (cl === "reits") cols = cols.concat([["DY", function (x) { return x.dy; }, function (x) { return K.pc(x.dy); }], ["P/VP", function (x) { return x.pvp; }, function (x) { return K.num(x.pvp, 1); }]]);
    cols.push([cl === "criptomoedas" ? "Capitalização" : cl === "stocks" || cl === "bdrs" || cl === "reits" ? "Valor de mercado" : "Patrimônio", function (x) { return x.vm; }, cl === "bdrs" ? bi0 : bi]);
    if (semCap) cols[cols.length - 1] = ["Volume 24h", function (x) { return x.vol; }, vol];
    cols.push(["Categoria", function (x) { return x.s; }, function (x) { return x.s; }], ["Últimos 12 meses", null, function (x) { return K.mini(x.t, x.a); }]);
    var tabela = K.card("Lista completa (" + l.length + ")", K.grade({ itens: function () { return l; }, cols: cols, ordem: cols.length - 3, texto: function (x) { return x.t + " " + x.n; }, grupo: function (x) { return x.s; } }), '<span class="mut">clique no título para ordenar</span>');
    return sub_(l) + (atalhos ? '<div class="filt">' + atalhos.map(function (x) { return '<a class="chip f" href="#/' + x[1] + '">' + x[0] + '</a>'; }).join("") + '</div>' : '') + tiles + '<div class="two-c">' + graf + dia + '</div>' + trio + conv + tabela + K.card(c.o[0], '<p>' + c.o[1] + '</p>');
  }
  K.hub = hub;
  /* conversor de criptomoedas: usado na lista e na página própria (#/criptomoedas/conversor) */
  function conversor() {
    var l = U.criptomoedas;
    K.depois(function (m) {
      if (!m.querySelector("#cm")) return;
      var f = function () { var x = K.achar("criptomoedas", m.querySelector("#cm").value), q = K.lerNum(m.querySelector("#cq").value) || 0, v = q * x.p; m.querySelector("#cr2").innerHTML = '<small class="mut">Em reais, pela cotação ' + (x.real ? 'da brapi' : 'de exemplo') + '</small><b>' + K.brl(v) + '</b><span class="mut">US$ ' + K.num(v / K.GV.dolar[0]) + ' · R$ 1.000,00 compram ' + (1000 / x.p).toLocaleString("pt-BR", { maximumSignificantDigits: 4 }) + ' ' + x.t + '</span>'; };
      m.querySelector("#cm").onchange = m.querySelector("#cq").oninput = f; f();
    });
    return K.card("Conversor", '<div class="form"><label>Moeda<select class="inp" id="cm">' + l.map(function (x) { return '<option>' + x.t + '</option>'; }).join("") + '</select></label><label>Quantidade<input class="inp" id="cq" inputmode="decimal" value="0,5"></label></div><div class="res" id="cr2" aria-live="polite"></div>');
  }
  P.hub = function (p, a, b, api) { return CFG[p.cl] && U[p.cl] ? api.cab(p) + hub(p.cl, CL[p.cl] && CL[p.cl].ferr) + api.AVISO : null; };
  P.grupo = function (p, a, b, api) {
    var g = GRUPOS[p.g];
    return api.cab(p) + sub_(g.itens.map(function (x) { return { t: x[0], real: !!((BR && BR.H[x[1]]) || K.REAL[x[1]]) }; })) + '<div class="gridc">' + g.itens.map(function (x) { var v = K.GV[x[1]]; var real = K.REAL[x[1]];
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
    if (BR && BR.H[chave]) {
      var fins = {}, h = BR.H[chave], y = new Date().getFullYear();
      h.forEach(function (p) { fins[p[0].slice(0, 7)] = p[1]; });
      var antes = function (ym) { var a = +ym.slice(0, 4), m = +ym.slice(5); return (m === 1 ? a - 1 : a) + "-" + K.dois(m === 1 ? 12 : m - 1); };
      return K.tb(["Ano"].concat(MESES).concat(["No ano"]), [y, y - 1, y - 2].map(function (ano) {
        var t = 1, n = 0, c = MESES.map(function (m, i) { var k = ano + "-" + K.dois(i + 1); if (fins[k] == null || fins[antes(k)] == null) return "—"; var v = fins[k] / fins[antes(k)] - 1; t *= 1 + v; n++; return K.pct(v * 100); });
        return [ano].concat(c).concat([n ? K.pct((t - 1) * 100) : "—"]);
      }), "tb-m") + '<p class="aviso">Variação do preço no mês, sem dividendos. O mês atual vai até a última coleta.</p>';
    }
    var r = K.rnd(chave + "mm");
    return K.tb(["Ano"].concat(MESES).concat(["No ano"]), [2026, 2025, 2024].map(function (ano) {
      var t = 1; var c = MESES.map(function (m, i) { if (ano === 2026 && i > 11) return "—"; var v = r(-5, 6); t *= 1 + v / 100; return K.pct(v); }); return [ano].concat(c).concat([K.pct((t - 1) * 100)]);
    }), "tb-m");
  }
  function comparaIndice(x, cor2) {
    var ind = x.cl === "fiis" ? ["ifix", "IFIX"] : x.cur === "US$" || x.s === "Índice dos EUA" ? ["spx", "S&P 500"] : x.cl === "fundos" ? ["cdi", "CDI"] : ["ibov", "Ibovespa"], g = K.GV[ind[0]], fimI = ind[0] === "cdi" ? 100 + K.GV.cdi[0] : 100 + g[2];
    return K.grafico("Comparação com " + ind[1] + " em 12 meses", {
      id: "indices", fmt: function (v) { return K.num(v, 0); }, legenda: K.legenda([[x.t, "#17805E"], [ind[1], "#3B6FB6"]]), nota: "As duas linhas começam em 100.",
      series: function () { var p = K.precos(x, "1A"), h = x.real && ind[0] !== "cdi" && real(ind[0], "1A"), i = h ? h.map(function (v) { return { d: v.d, v: v.v / h[0].v * 100 }; }) : K.pontos("1A" + ind[0], p.length, 12, 100, fimI, 0.01); return [{ n: x.t, c: "#17805E", p: p.map(function (v) { return { d: v.d, v: v.v / p[0].v * 100 }; }) }, { n: ind[1], c: "#3B6FB6", p: i }]; }
    });
  }
  var BLOCO = {
    "Cotação": function (x) {
      return K.grafico("Cotação", { id: "s0", periodos: ["1M", "6M", "1A", "5A"], fmt: function (v) { return K.din(x, v); }, series: function (per) { return [{ n: x.t, c: "#2D5A4C", p: K.precos(x, per) }]; }, cab: function (s) { var d = s[0].p; return '<b>' + K.din(x) + '</b><span>' + K.pct((d[d.length - 1].v / d[0].v - 1) * 100) + ' <span class="mut">no período</span></span>'; } });
    },
    "Rentabilidade": function (x) {
      var idv = K.id("sv"), ids = K.id("sr");
      K.depois(function (m) { var i = m.querySelector("#" + idv), f = function () { var v = K.lerNum(i.value); m.querySelector("#" + ids).innerHTML = x.a == null ? '<span class="mut">Este ativo ainda não tem um ano de histórico.</span>' : v > 0 ? '<small class="mut">Há 1 ano, hoje você teria</small><b>' + K.din(x, v * (1 + x.a / 100)) + '</b><span class="mut">só pela variação do preço' + (x.cur === "US$" ? ", sem o câmbio" : "") + '</span>' : '<span class="mut">Digite um valor.</span>'; }; i.oninput = f; f(); });
      return '<div class="two-c">' + K.card("Rentabilidade nominal e real", K.tb(["Período", "Nominal", "Real (descontado o IPCA)"], [["1 mês", "1M", (window.PUBLICOS ? window.PUBLICOS.ipca.mes : 0.4)], ["6 meses", "6M", 2.2], ["1 ano", "1A", (window.PUBLICOS ? window.PUBLICOS.ipca.doze : 4.5)], ["5 anos", "5A", 31]].map(function (p) { var meses = { "1M": 1, "6M": 6, "1A": 12, "5A": 60 }[p[1]], n, infl = p[2]; if (x.real) { n = BR.variacao(x.hist, p[1]); infl = BR.ipca(meses); } else { var s = K.precos(x, p[1]); n = (x.p / s[0].v - 1) * 100; } return [p[0], K.pct(n), n == null || infl == null ? "—" : K.pct(((1 + n / 100) / (1 + infl / 100) - 1) * 100)]; })) + '<p class="aviso">' + (x.real && BR.ipca(60) != null ? "IPCA do IBGE. “—” é prazo maior que o histórico do ativo." : "IPCA oficial em 1 mês e 1 ano; nos outros prazos é exemplo.") + '</p>') +
        K.card("Se você tivesse investido", '<div class="form"><label>Valor (' + (x.cur || "R$") + ')<input class="inp" id="' + idv + '" inputmode="decimal" value="1.000,00"></label></div><div class="res" id="' + ids + '" aria-live="polite"></div>') + '</div>';
    },
    "Informações": function (x) {
      var r = K.rnd(x.t + "i");
      var u = x.cl === "fiis" && V.ultimo(x.t), o = x.real && x.br;
      if (o && x.cl === "fiis") {
        var d = [["Tipo", x.tipo], ["Segmento", o.segmento || x.s], ["Liquidez diária", x.liq == null ? "—" : "R$ " + K.num(x.liq, 1) + " mi"], ["Gestão", o.gestao || "—"], ["Administrador", o.adm ? K.esc(o.adm) : "—"], ["Vacância", o.imoveis && o.imoveis.vac != null ? K.num(o.imoveis.vac * 100, 1) + "%" : x.tipo === "Tijolo" ? "—" : "Não se aplica"]];
        var topoI = u ? K.card("Informe mensal à CVM · " + V.mes(u.ref), K.kps([["Patrimônio líquido", "R$ " + K.num(u.pl / 1e9, 2) + " bi"], ["Valor patrimonial da cota", K.brl(u.vpc)], ["Cotistas", u.cotistas ? K.milhar(u.cotistas) : "—"], ["Dividend yield do mês", u.dy == null ? "—" : K.num(u.dy, 2) + "%", u.dy == null ? "não informado" : "sobre a cota patrimonial"]]) + '<p class="aviso">' + V.fonteFii() + ' Entregue em ' + V.data(u.entregue) + '.</p>')
          : K.card("Informações do fundo", K.kps([["Patrimônio", o.patr ? "R$ " + K.num(o.patr, 2) + " bi" : "—"], ["Valor patrimonial da cota", K.brl(o.vpc)], ["Cotistas", o.cotistas ? K.milhar(o.cotistas) : "—"]]) + '<p class="aviso">Fonte: brapi, informe entregue à CVM. Referência: ' + BR.curta(o.ref) + '.</p>');
        return topoI + K.card("Outras informações", K.kps(d) + '<p class="aviso">Fonte: brapi. A taxa de administração não vem nesta fonte.</p>');
      }
      if (o) return K.card("Informações da moeda", K.kps([["Capitalização", bi(x)], ["Volume em 24h", o.vol ? "R$ " + K.num(o.vol / 1e9, 1) + " bi" : "—"], ["Tipo", x.s], ["Máxima em 12 meses", K.din(x, o.max)], ["Mínima em 12 meses", K.din(x, o.min)]]) + '<p class="aviso">Fonte: brapi. “—” é número que a fonte não entregou.</p>');
      if (u) return K.card("Informe mensal à CVM · " + V.mes(u.ref), K.kps([["Patrimônio líquido", "R$ " + K.num(u.pl / 1e9, 2) + " bi"], ["Valor patrimonial da cota", K.brl(u.vpc)], ["Cotistas", u.cotistas ? K.milhar(u.cotistas) : "—"], ["Dividend yield do mês", u.dy == null ? "—" : K.num(u.dy, 2) + "%", u.dy == null ? "não informado" : "sobre a cota patrimonial"]]) + '<p class="aviso">' + V.fonteFii() + ' Entregue em ' + V.data(u.entregue) + '.</p>') +
        K.card("Outras informações (exemplo)", K.kps([["Tipo", x.tipo], ["Segmento", x.s], ["Liquidez diária", "R$ " + K.num(x.liq, 1) + " mi"], ["Taxa de administração", K.num(r(0.6, 1.3)) + "% a.a."], ["Vacância", x.tipo === "Tijolo" ? K.num(r(1, 14), 1) + "%" : "Não se aplica"]]));
      if (x.cl === "fiis") return K.card("Informações do fundo (exemplo)", K.kps([["Tipo", x.tipo], ["Segmento", x.s], ["Patrimônio", "R$ " + K.num(x.patr, 1) + " bi"], ["Liquidez diária", "R$ " + K.num(x.liq, 1) + " mi"], ["Valor da cota patrimonial", K.brl(x.p / x.pvp)], ["Cotistas", K.milhar(r(20, 480) * 1000)], ["Taxa de administração", K.num(r(0.6, 1.3)) + "% a.a."], ["Vacância", x.tipo === "Tijolo" ? K.num(r(1, 14), 1) + "%" : "Não se aplica"]]));
      return K.card("Informações da moeda", K.kps([["Capitalização", "R$ " + K.num(x.vm, 0) + " bi"], ["Volume em 24h", "R$ " + K.num(x.vm * r(0.01, 0.08), 1) + " bi"], ["Tipo", x.s], ["Máxima em 12 meses", K.brl(x.p * r(1.05, 1.6))], ["Mínima em 12 meses", K.brl(x.p * r(0.5, 0.9))]]));
    },
    "Indicadores": function (x) {
      if (x.real) {
        var o = x.br, g0 = function (t, l) { return '<div><h4>' + t + '</h4>' + ln(l) + '</div>'; }, pc = function (v) { return K.pc(v, 1); };
        return K.card("Indicadores", '<div class="grp">' + g0("Valuation", [["P/L", K.num(x.pl, 1)], ["P/VP", K.num(x.pvp, 1)], ["EV/EBITDA", K.num(o.evEbitda, 1)]]) + g0("Eficiência", [["Margem bruta", pc(o.mb)], ["Margem EBITDA", pc(o.me)], ["Margem líquida", pc(o.ml)]]) + g0("Rentabilidade", [["ROE", pc(x.roe)], ["ROA", pc(o.roa)]]) + g0("Dividendos", [["Dividend yield", K.pc(x.dy)], ["Payout", x.dy && x.pl ? K.pc(x.dy * x.pl, 0) : "—"]]) + g0("Endividamento", [["Liquidez corrente", K.num(o.liqc, 1)]]) + '</div><p class="aviso">Indicadores da empresa calculados pela brapi a partir do BDR dela na B3. “—” é número que a fonte não entregou.</p>');
      }
      var r = K.rnd(x.t + "ind"), g = function (t, l) { return '<div><h4>' + t + '</h4>' + ln(l) + '</div>'; };
      return K.card("Indicadores", '<div class="grp">' + g("Valuation", [["P/L", K.num(x.pl, 1)], ["P/VP", K.num(x.pvp, 1)], ["EV/EBITDA", K.num(r(5, 24), 1)], ["P/Receita", K.num(r(1, 9), 1)]]) + g("Eficiência", [["Margem bruta", K.pc(r(30, 70), 1)], ["Margem EBITDA", K.pc(r(18, 48), 1)], ["Margem líquida", K.pc(r(8, 34), 1)]]) + g("Rentabilidade", [["ROE", K.pc(x.roe, 1)], ["ROA", K.pc(r(4, 22), 1)], ["ROIC", K.pc(r(8, 35), 1)]]) + g("Dividendos", [["Dividend yield", K.pc(x.dy)], ["Payout", x.dy ? K.pc(r(15, 70), 0) : "—"]]) + g("Endividamento", [["Dív. líquida / EBITDA", K.num(r(-0.4, 2.6), 1)], ["Liquidez corrente", K.num(r(0.8, 2.6), 1)]]) + g("Crescimento", [["Receita, 5 anos", K.pc(r(3, 24), 1)], ["Lucro, 5 anos", K.pc(r(-2, 30), 1)]]) + '</div>');
    },
    "Histórico": function (x) {
      var r = K.rnd(x.t + "h"), anos = [2026, 2025, 2024, 2023, 2022];
      var f = x.cl === "fiis" && V.fundo(x.t);
      if (!f && x.real) {
        if (x.cl === "fiis" && x.br.meses && x.br.meses.length) return K.card("Histórico mês a mês", '<div class="rola">' + K.tb(["Mês", "Valor patrimonial da cota", "Patrimônio líquido", "Cotistas", "DY do mês"], x.br.meses.slice(0, 36).map(function (m) { return [m[0].slice(5, 7) + "/" + m[0].slice(2, 4), K.brl(m[1]), m[2] ? "R$ " + K.num(m[2] / 1e9, 2) + " bi" : "—", m[3] ? K.milhar(m[3]) : "—", m[4] == null ? "—" : K.num(m[4] * 100, 2) + "%"]; })) + '</div><p class="aviso">Fonte: brapi, informes mensais da CVM.</p>');
        var dys = BR.dyAnos(x.prov, x.hist);
        return K.card("Histórico ano a ano", K.tb(["Ano", "Preço no fim do ano", "Variação no ano", "Dividendos por " + (x.cl === "bdrs" ? "BDR" : "ação"), "Dividend yield"], dys.slice().reverse().map(function (a) { var l = x.hist.filter(function (p) { return p[0].slice(0, 4) === String(a[0]); }), ant = x.hist.filter(function (p) { return p[0] < a[0] + "-01-01"; }).pop(); return [a[0], l.length ? K.din(x, l[l.length - 1][1]) : "—", l.length && ant ? K.pct((l[l.length - 1][1] / ant[1] - 1) * 100) : "—", a[2] == null ? "—" : K.din(x, a[2]), K.pc(a[1])]; })) + '<p class="aviso">Fonte: brapi. O ano atual vai até a última coleta.</p>');
      }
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
      var t = function (v, f) { return v == null ? null : f(v); };
      var c = x.cl === "fiis" ? [["Dividend yield acima de 8% em 12 meses", t(x.dy, function (v) { return v > 8; })], ["P/VP abaixo de 1,05", t(x.pvp, function (v) { return v < 1.05; })], ["Liquidez diária acima de R$ 2 milhões", t(x.liq, function (v) { return v > 2; })], ["Patrimônio acima de R$ 1 bilhão", t(x.patr, function (v) { return v > 1; })], ["Preço subiu em 12 meses", t(x.a, function (v) { return v > 0; })]] : [["P/L entre 0 e 25", t(x.pl, function (v) { return v < 25; })], ["ROE acima de 15%", t(x.roe, function (v) { return v > 15; })], ["Paga dividendos", t(x.dy, function (v) { return v > 0; })], ["Valor de mercado acima de US$ 100 bilhões", t(x.vm, function (v) { return v > 100; })], ["Preço subiu em 12 meses", t(x.a, function (v) { return v > 0; })]];
      return K.card("Critérios objetivos", c.map(function (i) { return '<div class="crit"><span>' + i[0] + '</span><em class="' + (i[1] ? "sim" : "nao") + '">' + (i[1] == null ? "Sem dado" : i[1] ? "Sim" : "Não") + '</em></div>'; }).join("") + '<p class="aviso">São filtros de números, não uma nota nem uma recomendação.</p>');
    },
    "Carteira": function (x) {
      var r = K.rnd(x.t + "c"), papel = x.tipo === "Papel" || x.tipo === "Fiagro";
      if (x.real) {
        var im = x.br.imoveis, ca = x.br.carteira, CL_ = { cri: "CRI", fii: "Cotas de FIIs", financial_asset: "Outros papéis", property: "Imóveis", lci: "LCI", lh: "Letras hipotecárias", cash: "Caixa" };
        if (x.tipo === "Tijolo" && im) return '<div class="two-c">' + K.card("Imóveis (" + im.qtd + ")", '<div class="rola">' + K.tb(["Imóvel", "Vacância", "% da receita"], im.lista.map(function (i) { return ['<span class="ass">' + K.esc(i[0] || "—") + '<small class="mut">' + K.esc(i[1] || "") + '</small></span>', i[3] == null ? "—" : K.pc(i[3] * 100, 1), i[4] == null ? "—" : K.pc(i[4] * 100, 1)]; })) + '</div><p class="aviso">Os maiores por receita. Fonte: brapi, informe à CVM de ' + BR.curta(im.ref) + '.</p>') + K.card("Ocupação", K.rosca([["Ocupado", (1 - (im.vac || 0)) * 100], ["Vago", (im.vac || 0) * 100]])) + '</div>';
        if (ca && ca.lista.length) { var tot = ca.classes.reduce(function (s, c) { return s + (c[1] || 0); }, 0) || 1; return '<div class="two-c">' + K.card("Maiores posições", '<div class="rola">' + K.tb(["Papel", "Tipo", "% da carteira"], ca.lista.map(function (i) { return [K.esc(i[0] || "—"), CL_[i[1]] || i[1], K.pc(i[2] / tot * 100, 1)]; })) + '</div><p class="aviso">Fonte: brapi, informe à CVM de ' + BR.curta(ca.ref) + '.</p>') + K.card("Divisão", K.rosca(ca.classes.map(function (c) { return [CL_[c[0]] || c[0], c[1]]; }))) + '</div>'; }
        return K.card("Carteira", '<p class="mut">A fonte não entregou a carteira deste fundo.</p>');
      }
      return '<div class="two-c">' + K.card(papel ? "Carteira de papéis" : x.tipo === "Fundo de fundos" ? "Carteira de cotas" : "Imóveis", K.tb(papel ? ["Papel", "Indexador", "% do fundo"] : ["Item", "Local", "% do fundo"], [1, 2, 3, 4, 5, 6].map(function (i) { return papel ? ["CRI exemplo " + i, ["IPCA+", "CDI+"][i % 2], K.pc(r(3, 12), 1)] : [(x.tipo === "Fundo de fundos" ? "Fundo exemplo " : "Imóvel exemplo ") + i, ["SP", "RJ", "MG", "PE", "SC"][i % 5], K.pc(r(6, 20), 1)]; }))) +
        K.card("Diversificação", K.rosca(papel ? [["IPCA+", 62], ["CDI+", 31], ["Caixa", 7]] : [["São Paulo", 54], ["Minas Gerais", 18], ["Rio de Janeiro", 12], ["Outros", 16]])) + '</div>';
    },
    "Dividendos": function (x) {
      if (x.real) {
        var y0 = new Date().getFullYear(), anosR = [y0 - 4, y0 - 3, y0 - 2, y0 - 1, y0].map(function (a) { return [String(a), BR.pagos(x.prov, a)]; }), un = x.cl === "fiis" || x.cl === "etfs" ? "cota" : x.cl === "bdrs" ? "BDR" : "ação";
        if (!x.prov.length) return K.card("Dividendos", '<p class="mut">' + (x.cur === "US$" ? "A fonte não traz os dividendos deste ativo." : "Sem distribuições registradas.") + '</p>');
        return '<div class="two-c">' + K.card("Distribuído por ano, por " + un, K.barras(anosR, function (v) { return K.din(x, v); })) + K.card("Pagamentos", '<div class="rola">' + K.tb(["Tipo", "Data com", "Pagamento", "Valor"], x.prov.slice(0, 16).map(function (p) { return [p[0], BR.curta(p[1]), BR.curta(p[2]), K.din(x, p[3])]; })) + '</div><p class="aviso">Fonte: brapi.' + (x.cl === "stocks" || x.cl === "reits" ? " Valor bruto por ação, pelo registro do BDR; a data com é a do BDR." : "") + '</p>') + '</div>';
      }
      if (!x.dy) return K.card("Dividendos", '<p class="mut">Sem distribuições nos últimos 12 meses (exemplo).</p>');
      var r = K.rnd(x.t + "div"), mensal = x.cl === "fiis", anual = x.p * x.dy / 100, datas = mensal ? ["12/12/26", "13/11/26", "14/10/26", "12/09/26", "14/08/26", "14/07/26", "13/06/26", "14/05/26", "12/04/26", "14/03/26", "14/02/26", "14/01/26"] : ["15/12/26", "15/09/26", "15/06/26", "15/03/26"];
      var linhas = datas.map(function (d, i) { return [mensal ? "Rendimento" : "Dividendo", d, K.din(x, mensal && i === 0 ? x.ult : anual / datas.length * r(0.9, 1.1))]; });
      return '<div class="two-c">' + K.card("Distribuído por ano, por " + (x.cl === "fiis" || x.cl === "etfs" ? "cota" : "ação"), K.barras([2022, 2023, 2024, 2025, 2026].map(function (y, i) { return [String(y), i === 4 ? anual : anual * r(0.65, 1.1)]; }), function (v) { return K.din(x, v); })) + K.card("Pagamentos", '<div class="rola">' + K.tb(["Tipo", "Pagamento", "Valor"], linhas) + '</div>') + '</div>';
    },
    "Dividend yield": function (x) {
      if (x.real) { var d = BR.dyAnos(x.prov, x.hist); return K.card("Dividend yield", K.kps([["Atual", K.pc(x.dy)], ["Média de 4 anos", K.pc(x.dy5)]]) + K.barras(d.map(function (a) { return [String(a[0]), a[1] || 0]; }), function (v) { return K.pc(v, 1); }) + '<p class="aviso">Pago em cada ano sobre o preço médio do ano. O ano atual está incompleto.</p>'); }
      var r = K.rnd(x.t + "dy"); return K.card("Dividend yield", K.kps([["Atual", K.pc(x.dy)], ["Média de 5 anos", K.pc(x.dy5)]]) + K.barras([2022, 2023, 2024, 2025, 2026].map(function (y, i) { return [String(y), i === 4 ? x.dy : x.dy * r(0.75, 1.2)]; }), function (v) { return K.pc(v, 1); })); },
    "Renda": function (x) {
      if (x.ult == null) return K.card("Simulador de renda", '<p class="mut">Sem rendimento registrado para este fundo nesta fonte.</p>');
      var idv = K.id("rv"), ido = K.id("ro"), precisa = Math.ceil(x.p / x.ult);
      K.depois(function (m) { var i = m.querySelector("#" + idv), f = function () { var v = K.lerNum(i.value), c = v > 0 ? Math.floor(v / x.p) : 0; m.querySelector("#" + ido).innerHTML = K.kps([["Cotas", K.milhar(c), K.brl(c * x.p)], ["Por mês", K.brl(c * x.ult), K.brl(x.ult) + " por cota"], ["Em 12 meses", K.brl(c * x.ult * 12), "se o rendimento se repetir"]]); }; i.oninput = f; f(); });
      return K.card("Simulador de renda", '<div class="form"><label>Valor a investir (R$)<input class="inp" id="' + idv + '" inputmode="decimal" value="10.000,00"></label></div><div id="' + ido + '" class="sobe"></div><p class="aviso">Com <b>' + K.milhar(precisa) + ' cotas</b> (' + K.brl(precisa * x.p) + '), o rendimento de um mês compra uma cota nova. Repete o último pagamento; o próximo pode mudar.</p>');
    },
    "P/L do índice": function (x) { if (x.real) return K.card("P/L do índice por período", '<p class="mut">A fonte ainda não entrega o P/L de índices.</p>'); var r = K.rnd(x.t + "pl"); return x.pl ? K.card("P/L do índice por período", K.barras([2021, 2022, 2023, 2024, 2025, 2026].map(function (y, i) { return [String(y), i === 5 ? x.pl : x.pl * r(0.7, 1.25)]; }), function (v) { return K.num(v, 1); })) : ""; },
    "Composição": function (x) {
      if (x.real) {
        var ca = x.br.carteira;
        if (!ca) return K.card("Composição", '<p class="mut">A fonte não entrega a composição deste ETF' + (x.cur === "US$" ? " listado fora do Brasil" : "") + '.</p>');
        return '<div class="two-c">' + K.card("Maiores posições", K.tb(["Ativo", "Peso"], ca.top.map(function (i) { var y = K.qualquer(String(i[0])); return [y && y.t === i[0] ? K.nome(y) : K.esc(i[2] || i[0]), K.pc(i[1], 1)]; })) + '<p class="aviso">Fonte: brapi, carteira entregue à CVM em ' + BR.curta(ca.ref) + '.</p>') + K.card("Divisão", K.rosca(ca.setores)) + '</div>';
      }
      var base = x.s === "Renda fixa" ? null : x.cur === "US$" || x.s === "Índice dos EUA" || x.s === "Outros países" ? ["AAPL", "NVDA", "MSFT", "AMZN", "GOOGL", "META", "TSLA", "JPM"].map(function (t) { return K.achar("stocks", t); }) : x.s === "Nacionais" ? ["VALE3", "ITUB4", "PETR4", "BBDC4", "BBAS3", "B3SA3", "WEGE3", "ABEV3"].map(function (t) { return K.achar("acoes", t); }) : null;
      var pesos = [11.2, 9.4, 8.1, 6.3, 4.9, 3.8, 3.1, 2.4];
      return '<div class="two-c">' + K.card("Maiores posições", base ? K.tb(["Ativo", "Peso"], base.map(function (y, i) { return [K.nome(y), K.pc(pesos[i], 1)]; })) : '<p class="mut">Este ETF acompanha ' + x.s.toLowerCase() + '. A composição aparece aqui com a fonte do gestor.</p>') + K.card("Divisão", K.rosca(base ? [["Tecnologia", 31], ["Financeiro", 22], ["Consumo", 17], ["Saúde", 11], ["Outros", 19]] : [[x.s, 96], ["Caixa", 4]])) + '</div>';
    },
    "Estrutura": function (x) { if (x.real) { var o = x.br; return K.card("Estrutura e custos", K.kps([["Patrimônio", o.patr ? "R$ " + K.num(o.patr, 2) + " bi" : "—"], ["Liquidez diária", x.liq ? (x.cur || "R$") + " " + K.num(x.liq, 1) + " mi" : "—"], ["Cotistas", o.cotistas ? K.milhar(o.cotistas) : "—"], ["Valor patrimonial da cota", o.vpc ? K.brl(o.vpc) : "—"], ["Negociação", x.s === "Irlandeses" ? "Bolsa de Londres" : x.cur === "US$" ? "Bolsas dos EUA" : "Na B3"], ["Taxa de administração", "—"]]) + '<p class="aviso">Fonte: brapi. A taxa de administração não vem nesta fonte.</p>'); } var r = K.rnd(x.t + "e"); return K.card("Estrutura e custos", K.kps([["Taxa de administração", K.num(r(0.1, 0.8)) + "% a.a."], ["Patrimônio", (x.cur || "R$") + " " + K.num(x.vm, 1) + " bi"], ["Liquidez diária", (x.cur || "R$") + " " + K.num(x.vm * r(3, 18), 0) + " mi"], ["Cotistas", K.milhar(r(5, 300) * 1000)], [x.cl === "fundos" ? "Resgate" : "Negociação", x.cl === "fundos" ? "D+" + Math.round(r(1, 30)) : x.s === "Irlandeses" ? "Bolsa de Londres" : x.cur === "US$" ? "Bolsas dos EUA" : "Na B3"]])); },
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
    if (x.cl === "fiis") return [["Dividend yield", K.pc(x.dy), "12 meses"], ["P/VP", K.num(x.pvp), "preço ÷ patrimônio"], ["Último rendimento", K.brl(x.ult), "por cota"], ["Liquidez diária", x.liq == null ? "—" : "R$ " + K.num(x.liq, 1) + " mi"], ["Patrimônio", x.patr == null ? "—" : "R$ " + K.num(x.patr, 1) + " bi", V.ultimo(x.t) ? "CVM, " + V.mes(V.ultimo(x.t).ref) : x.real ? "brapi" : "exemplo"], ["12 meses", K.pct(x.a), "variação do preço"]];
    if (x.cl === "stocks" || x.cl === "bdrs") return [["P/L", K.num(x.pl, 1)], ["P/VP", K.num(x.pvp, 1)], ["Dividend yield", K.pc(x.dy)], ["ROE", K.pc(x.roe, 1)], ["Valor de mercado", bi0(x)], ["12 meses", K.pct(x.a)]];
    if (x.cl === "reits") return [["Dividend yield", K.pc(x.dy)], ["P/VP", K.num(x.pvp, 1)], ["Segmento", x.s], ["Valor de mercado", bi0(x)], ["12 meses", K.pct(x.a)], ["Dia", K.pct(x.d)]];
    var ano = x.real ? BR.serie(x.hist, "1A").map(function (p) { return p.v; }) : null;
    return [["Dia", K.pct(x.d)], ["12 meses", K.pct(x.a)], ["Categoria", x.s], x.cl === "criptomoedas" && !x.vm ? ["Volume 24h", x.vol ? "R$ " + K.num(x.vol / (x.vol >= 1e9 ? 1e9 : 1e6), x.vol >= 1e9 ? 1 : 0) + (x.vol >= 1e9 ? " bi" : " mi") : "—"] : [x.cl === "criptomoedas" ? "Capitalização" : "Patrimônio", bi(x)], ["Máxima em 12 meses", K.din(x, ano ? Math.max.apply(null, ano.concat([x.p])) : x.p * (1.04 + Math.max(0, -x.a) / 100))], ["Mínima em 12 meses", K.din(x, ano ? Math.min.apply(null, ano.concat([x.p])) : x.p * (0.96 - Math.max(0, x.a) / 200))]];
  }
  function fichaAtivo(x, nomeCl) {
    var sec = SECOES[x.cl], cab = '<div class="crumb"><a href="#/">Início</a> › <a href="#/' + x.cl + '">' + nomeCl + '</a> › ' + x.t + '</div>' +
      '<div class="card fh">' + window.logo(x.cl === "fundos" ? "FD" : x.t, "lg") + '<div><h1>' + x.n + ' <span class="tk">' + x.t + '</span></h1><div class="mut">' + x.s + ' · ' + nomeCl + '</div></div>' +
      '<div class="px"><b class="preco">' + K.din(x) + '</b> ' + K.pct(x.d) + ' <span class="mut">hoje</span><br><small class="mut">' + (x.real ? "Cotação de " + (BR.momento(x.br.quando) || BR.coletado) + " · brapi" : "Atualizado em 05/12/2026 (exemplo)") + '</small></div>' +
      '<div class="acts"><a class="btn o" href="#/preco-alvo?t=' + encodeURIComponent(x.t) + '">Meu preço-alvo</a><a class="btn o" href="#/comparador?c=' + x.cl + '&t=' + encodeURIComponent(x.t) + '">Comparar</a><a class="btn p" href="#/carteira/lancamentos?t=' + encodeURIComponent(x.t) + '">Adicionar à carteira</a></div></div>';
    var blocos = [], nav = [];
    sec.forEach(function (s) { var h = (BLOCO_EXTRA[s] || BLOCO[s])(x); if (!h) return; var id = "b" + blocos.length; nav.push('<a data-go="' + id + '">' + s + '</a>'); blocos.push('<div id="' + id + '">' + h + '</div>'); });
    return '<div id="fg">' + cab + K.kps(topo(x), "topo") + '<nav class="fnav fixa" aria-label="Seções">' + nav.join("") + '</nav>' + blocos.join("") + '</div>';
  }
  function fichaGrupo(g, slug) {
    var it = GRUPOS[g].itens.filter(function (i) { return i[1] === slug; })[0]; if (!it) return null;
    var v = K.GV[slug], nome = it[0], taxa = v[3] === "%", real = K.REAL[slug];
    if (real && taxa) return fichaOficial(g, slug, nome, real);
    var h = BR && BR.H[slug];
    var serie = function (per) { if (h) return BR.serie(h, per); var p = K.PER[per], tot = 1 + v[2] / 100 * (per === "1M" ? 0.1 : per === "6M" ? 0.55 : per === "5A" ? 3 : 1); return K.pontos(slug + per, p[0], p[1], v[0] / Math.max(0.3, tot), v[0], taxa ? 0.004 : 0.012); };
    var outros = GRUPOS[g].itens.filter(function (i) { return i[1] !== slug; });
    var conv = "";
    if (g === "moedas") {
      var idq = K.id("mq"), ido = K.id("mo");
      K.depois(function (m) { var i = m.querySelector("#" + idq), f = function () { var q = K.lerNum(i.value) || 0; m.querySelector("#" + ido).innerHTML = '<small class="mut">Em reais</small><b>' + K.brl(q * v[0]) + '</b>'; }; i.oninput = f; f(); });
      conv = K.card("Conversor", '<div class="form"><label>Quantidade de ' + nome.toLowerCase() + '<input class="inp" id="' + idq + '" inputmode="decimal" value="100"></label></div><div class="res" id="' + ido + '"></div>');
    }
    var comp = "";
    var etf = { ibov: "BOVA11", smll: "SMAL11", idiv: "DIVO11", ifix: "XFIX11" }[slug], ca = h && etf && ((BR.dados.etfs || {})[etf] || {}).carteira;
    if (g === "indices") {
      /* cada índice com a sua turma: pequenas no SMLL, pagadoras no IDIV (lista de exemplo) */
      var lst = slug === "spx" || slug === "nasdaq-100" ? U.stocks : slug === "ifix" ? U.fiis : U.acoes;
      if (slug === "smll") lst = U.acoes.slice().sort(function (a, b) { return a.vm - b.vm; }).slice(0, 8);
      if (slug === "idiv") lst = U.acoes.slice().sort(function (a, b) { return b.dy - a.dy; }).slice(0, 8);
      comp = K.card(slug === "idiv" ? "Algumas pagadoras de dividendos do índice" : slug === "smll" ? "Algumas ações do índice" : "Maiores pesos no índice",
        '<div class="tw">' + K.tb(["Ativo", "Preço", "Dia"], lst.slice().sort(function (a, b) { return slug === "idiv" ? b.dy - a.dy : b.vm - a.vm; }).slice(0, 8).map(function (y) { return [K.nome(y), K.din(y), K.pct(y.d)]; })) + '</div><p class="aviso">Lista de exemplo. A composição oficial é publicada pela bolsa.</p>');
    }
    if (ca) comp = K.card("Maiores pesos no índice", '<div class="tw">' + K.tb(["Ativo", "Peso"], ca.top.slice(0, 10).map(function (i) { var y = K.qualquer(String(i[0])); return [y && y.t === i[0] ? K.nome(y) : K.esc(i[2] || i[0]), K.pc(i[1], 1)]; })) + '</div><p class="aviso">Pela carteira do ETF ' + etf + ', que acompanha o índice, entregue à CVM em ' + BR.curta(ca.ref) + '.</p>');
    if (taxa || v[3] === "x") comp = "";
    return '<div id="fg"><div class="crumb"><a href="#/">Início</a> › <a href="#/' + g + '">' + GRUPOS[g].n + '</a> › ' + nome + '</div><div class="card fh"><div><h1>' + nome + '</h1><div class="mut">' + GRUPOS[g].n + '</div></div><div class="px"><b class="preco">' + K.gv(slug) + '</b> ' + K.pct(v[1]) + ' <span class="mut">hoje</span><br><small class="mut">' + (real && !h ? real.longo : h ? "brapi, coleta de " + BR.coletado : "05/12/2026 (exemplo)") + '</small></div></div>' +
      (real && !h ? '<p class="sub ex">O valor acima é oficial. O gráfico e as variações abaixo ainda são de exemplo.</p>' : "") +
      K.grafico(nome, { periodos: ["1M", "6M", "1A", "5A"], fmt: function (y) { return K.gv(slug, y); }, series: function (per) { return [{ n: nome, c: "#2D5A4C", p: serie(per) }]; }, cab: function (s) { var d = s[0].p; return '<b>' + K.gv(slug) + '</b><span>' + K.pct((d[d.length - 1].v / d[0].v - 1) * 100) + ' <span class="mut">no período</span></span>'; } }) +
      K.card("Variação", K.kps([["No dia", K.pct(v[1])], ["1 mês", K.pct(h ? BR.variacao(h, "1M") : v[2] / 11)], ["6 meses", K.pct(h ? BR.variacao(h, "6M") : v[2] * 0.55)], ["12 meses", K.pct(v[2])], ["5 anos", K.pct(h ? BR.variacao(h, "5A") : v[2] * 3)]])) + K.card("Mês a mês", mesames(slug)) + comp + conv +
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
