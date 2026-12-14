/* Início da área, Tesouro Direto, renda fixa, aprender, planos e assistente. */
(function () {
  var K = window.EU_KIT, P = window.EU_PAGES, U = K.U;
  var sub = '<p class="sub ex">Números de exemplo, para ver o desenho da página</p>';
  var por = function (l, f, s) { return l.filter(function (x) { return x[f] != null; }).sort(function (a, b) { return s * (a[f] - b[f]); }); };
  var noticias = function (n) {
    var l = (window.NOTICIAS || []).slice(0, n);
    return l.length ? l.map(function (x) { return '<a class="noti" href="' + K.esc(x.link) + '" target="_blank" rel="noopener"><b>' + K.esc(x.t) + '</b><small>' + K.esc(x.fonte || "Agência Brasil") + ' · ' + K.esc(x.quando) + '</small></a>'; }).join("") : '<p class="mut">Sem notícias carregadas.</p>';
  };

  P.home = function (p, a, b, api) {
    var ind = [["Ibovespa", "indices", "ibov"], ["IFIX", "indices", "ifix"], ["Dólar", "moedas", "dolar"], ["Euro", "moedas", "euro"], ["Selic", "indices", "selic"], ["CDI", "indices", "cdi"], ["IPCA", "indices", "ipca"], ["S&P 500", "indices", "spx"]];
    var tiles = '<div class="tiles">' + ind.map(function (x) { var v = K.GV[x[2]]; return '<a class="tile dest" href="#/' + x[1] + '/' + x[2] + '"><small>' + x[0] + '</small><b class="kv">' + K.gv(x[2]) + '</b>' + (v[1] ? K.pct(v[1]) : '') + (K.REAL[x[2]] ? '<small>' + K.REAL[x[2]].curto + '</small>' : v[1] ? '' : '<small>ao ano</small>') + '</a>'; }).join("") + '</div>';
    var rk = K.troca("Maiores do mercado", ["Ações", "FIIs", "Stocks", "Cripto"], function (v) {
      var cl = { "Ações": "acoes", "FIIs": "fiis", "Stocks": "stocks", "Cripto": "criptomoedas" }[v], l = U[cl];
      var cols = [["Maior valor", por(l, cl === "fiis" ? "patr" : "vm", -1), function (x) { return K.din(x); }], ["Maiores altas do dia", por(l, "d", -1), function (x) { return K.pct(x.d); }], cl === "criptomoedas" ? ["Maiores altas em 12 meses", por(l, "a", -1), function (x) { return K.pct(x.a); }] : ["Maiores dividend yield", por(l, "dy", -1), function (x) { return K.pc(x.dy); }]];
      return '<div class="cols3">' + cols.map(function (c) { return '<div><h4>' + c[0] + '</h4>' + c[1].slice(0, 5).map(function (x) { return K.linha(x, '<b>' + c[2](x) + '</b>'); }).join("") + '</div>'; }).join("") + '</div>';
    });
    var ag = K.card("Próximos dividendos", K.tb(["Empresa", "Data com", "Pagamento", "Valor"], window.EU_ACOES.PROV.map(function (x) { return [K.nome(K.achar("acoes", x[0])), x[2], x[3], K.brl(x[4])]; })), '<a class="mais" href="#/agenda-dividendos">Ver agenda</a>');
    var fer = K.card("Ferramentas", '<div class="gridl">' + [["carteira", "Minha carteira"], ["rastreador", "Rastreador de ativos"], ["comparador", "Comparador"], ["radar-dividendos", "Radar de dividendos"], ["preco-alvo", "Meu preço-alvo"], ["calculadoras", "Calculadoras"]].map(function (x) { return '<a class="tl" href="#/' + x[0] + '">' + x[1] + '</a>'; }).join("") + '</div>');
    var nt = K.card("Notícias", noticias(5), '<a class="mais" href="#/noticias">Ver todas</a>');
    return '<div class="ph"><div><h1>Visão geral do mercado</h1></div></div>' + (window.EU_BR ? window.EU_BR.nota([].concat(U.acoes, U.fiis, U.stocks, U.criptomoedas), sub) : sub) + tiles + '<div class="two-c"><div>' + rk + ag + '</div><div>' + fer + nt + '</div></div>' + api.AVISO;
  };

  var TIT = [["Tesouro Selic 2031", "Selic", "Selic + 0,09%", 182.40, "01/03/2031"], ["Tesouro Reserva", "Reserva", "Selic", 1.02, "Sem prazo"], ["Tesouro Prefixado 2029", "Prefixado", "13,42% a.a.", 7.71, "01/01/2029"], ["Tesouro Prefixado 2032", "Prefixado", "13,88% a.a.", 4.69, "01/01/2032"], ["Tesouro IPCA+ 2032", "IPCA+", "IPCA + 7,41%", 31.20, "15/08/2032"], ["Tesouro IPCA+ 2045", "IPCA+", "IPCA + 7,02%", 12.85, "15/05/2045"], ["Tesouro Renda+ 2040", "Renda+", "IPCA + 7,05%", 18.40, "15/12/2059"], ["Tesouro Educa+ 2035", "Educa+", "IPCA + 7,12%", 24.10, "15/12/2039"]];
  function simulaRF(taxaPadrao) {
    var id = K.id("sf");
    var ir = function (m) { return m <= 6 ? 22.5 : m <= 12 ? 20 : m <= 24 ? 17.5 : 15; };
    K.depois(function (m) {
      var f = m.querySelector("#" + id), o = m.querySelector("#" + id + "r");
      var run = function () { var v = K.lerNum(f.querySelector("[data-f=v]").value) || 0, t = K.lerNum(f.querySelector("[data-f=t]").value) || 0, n = K.lerNum(f.querySelector("[data-f=n]").value) || 0, bruto = v * Math.pow(1 + t / 100, n / 12), imp = f.querySelector("[data-f=i]").value === "Isento" ? 0 : (bruto - v) * ir(n) / 100; o.innerHTML = K.kps([["Valor bruto no fim", K.brl(bruto)], ["Imposto de renda", K.brl(imp), imp ? K.num(ir(n), 1) + "% sobre o rendimento" : "isento"], ["Valor líquido", K.brl(bruto - imp)]]); };
      f.oninput = f.onchange = run; run();
    });
    return K.card("Simulador", '<div class="form" id="' + id + '"><label>Valor (R$)<input class="inp" data-f="v" inputmode="decimal" value="5.000,00"></label><label>Taxa ao ano (%)<input class="inp" data-f="t" inputmode="decimal" value="' + taxaPadrao + '"></label><label>Prazo em meses<input class="inp" data-f="n" inputmode="numeric" value="24"></label><label>Imposto<select class="inp" data-f="i"><option>Tabela regressiva</option><option>Isento</option></select></label></div><div id="' + id + 'r" class="sobe" aria-live="polite"></div><p class="aviso">Conta simples, com taxa constante, sem IOF e taxas.</p>');
  }
  function taxaTD(t, v) { var n = K.num(v) + "%"; return /Selic|Reserva/.test(t) ? "Selic + " + n : /IGPM/.test(t) ? "IGP-M + " + n : /IPCA|Renda|Educa/.test(t) ? "IPCA + " + n : n + " ao ano"; }
  function tesouroOficial(api, p) {
    var T = window.PUBLICOS.tesouro, curto = function (t) { return t.replace("Tesouro ", "").replace(" com Juros Semestrais", " com juros").replace(" Aposentadoria Extra", ""); };
    var iso = function (d) { return d.slice(6) + d.slice(3, 5) + d.slice(0, 2); };
    var pre = T.titulos.filter(function (x) { return x.tipo === "Tesouro Prefixado"; })[1];
    return api.cab(p) + '<p class="sub ex">Taxas de ' + T.data + ', comparadas com ' + T.antes + '. Fonte: ' + T.fonte + '. A lista traz títulos que podem não estar à venda hoje.</p>' +
      K.card("Títulos públicos (" + T.titulos.length + ")", K.grade({ itens: function () { return T.titulos; }, cols: [
        ["Título", function (x) { return x.tipo + iso(x.venc); }, function (x) { return '<b>' + curto(x.tipo) + " " + x.venc.slice(6) + '</b>'; }],
        ["Vencimento", function (x) { return iso(x.venc); }, function (x) { return x.venc; }],
        ["Taxa para investir", function (x) { return x.compra; }, function (x) { return '<b>' + taxaTD(x.tipo, x.compra) + '</b>'; }],
        ["Há um mês", function (x) { return x.ha1m; }, function (x) { return x.ha1m == null ? "—" : taxaTD(x.tipo, x.ha1m); }],
        ["Mudou", function (x) { return x.ha1m == null ? null : x.compra - x.ha1m; }, function (x) { if (x.ha1m == null) return "—"; var d = x.compra - x.ha1m; return (d > 0 ? "+" : d < 0 ? "−" : "") + K.num(Math.abs(d)) + " ponto"; }],
        ["Preço do título", function (x) { return x.pu; }, function (x) { return K.brl(x.pu); }]
      ], ordem: 1, sinal: 1, texto: function (x) { return x.tipo + " " + x.venc; }, grupo: function (x) { return x.tipo.replace("Tesouro ", ""); }, max: 15 })) + simulaRF(K.num(pre ? pre.compra : 13)) +
      K.card("O que é o Tesouro Direto", '<p>São títulos públicos federais que qualquer pessoa pode comprar. O Selic acompanha a taxa básica, o Prefixado tem taxa travada e o IPCA+ paga a inflação mais um juro. Vender antes do vencimento pode dar ganho ou perda.</p>') + api.AVISO;
  }
  /* Sobre, Termos e Privacidade: rascunhos para o advogado revisar antes de publicar */
  var EMPRESA = {
    sobre: ["Sobre o euanaliso", [
      ["O que é", "Um site de dados e ferramentas para quem investe por conta própria: cotações, indicadores, comparação, carteira e calculadoras."],
      ["O que não é", "Não é corretora, não é consultoria e não recomenda compra ou venda de nenhum ativo."],
      ["De onde vêm os dados", "Primeiro da brapi.dev. O que ela não entrega vem de fontes públicas, como a CVM, sempre com o nome da fonte e a data."]]],
    termos: ["Termos de uso", [
      ["Uso do site", "O conteúdo é informativo. As decisões de investimento são de quem usa o site."],
      ["Sem recomendação", "Nada aqui é oferta, recomendação ou aconselhamento de investimento. Rentabilidade passada não garante resultado futuro."],
      ["Dados", "Os dados podem chegar com atraso e conter erros. Confira na fonte antes de decidir."],
      ["Contas e planos", "Ainda não há cadastro nem cobrança. Quando houver, estes termos serão atualizados antes."]]],
    privacidade: ["Privacidade (LGPD)", [
      ["O que fica no seu aparelho", "Lançamentos, favoritos, metas e preços-alvo são gravados no próprio navegador. Eles não são enviados para nós e somem se você limpar os dados do navegador."],
      ["O que não pedimos", "Não há cadastro. Não pedimos nome, CPF, senha de corretora nem dado bancário."],
      ["Serviços de fora", "As letras do site vêm do Google Fonts e a hospedagem registra o endereço de acesso (IP), como qualquer site."],
      ["Seus direitos", "Pela LGPD você pode pedir acesso, correção ou exclusão de dados. O canal de contato ainda será definido."]]]
  };
  ["sobre", "termos", "privacidade"].forEach(function (k) {
    P["empresa_" + k] = function () {
      var e = EMPRESA[k];
      return '<div class="crumb"><a href="#/">Início</a> › ' + e[0] + '</div><h1>' + e[0] + '</h1><p class="sub ex">Rascunho para revisão de um advogado. Ainda não vale como documento.</p>' + e[1].map(function (s) { return K.card(s[0], '<p>' + s[1] + '</p>'); }).join("");
    };
  });
  P.tesouro = function (p, a, b, api) {
    if (window.PUBLICOS && window.PUBLICOS.tesouro) return tesouroOficial(api, p);
    return api.cab(p) + sub + K.card("Títulos disponíveis", K.grade({ itens: function () { return TIT; }, cols: [["Título", function (x) { return x[0]; }, function (x) { return '<b>' + x[0] + '</b>'; }], ["Tipo", function (x) { return x[1]; }, function (x) { return x[1]; }], ["Rentabilidade", null, function (x) { return x[2]; }], ["Investimento mínimo", function (x) { return x[3]; }, function (x) { return K.brl(x[3] * 10); }], ["Vencimento", null, function (x) { return x[4]; }]], ordem: -1, grupo: function (x) { return x[1]; } })) + simulaRF(K.num(K.GV.cdi[0])) +
      K.card("O que é o Tesouro Direto", '<p>São títulos públicos federais que qualquer pessoa pode comprar. O Selic acompanha a taxa básica, o Prefixado tem taxa travada e o IPCA+ paga a inflação mais um juro. Vender antes do vencimento pode dar ganho ou perda.</p>') + api.AVISO;
  };
  var RFL = (function () { var r = K.rnd("rf"), l = []; ["CDB", "LCI", "LCA", "CRI", "CRA", "Debênture", "LF", "Debênture incentivada"].forEach(function (t, i) { [0, 1].forEach(function (j) { var idx = ["CDI", "IPCA+", "CDI+"][(i + j) % 3]; l.push({ t: t, e: "Emissor exemplo " + ((i * 2 + j) % 7 + 1), idx: idx, tx: idx === "CDI" ? K.num(r(88, 118), 0) + "% do CDI" : idx === "CDI+" ? "CDI + " + K.num(r(0.6, 2.4)) + "%" : "IPCA + " + K.num(r(6, 9)) + "%", n: Math.round(r(6, 72)), min: [1000, 5000, 1000][j + (i % 2)], isento: /LCI|LCA|CRI|CRA|incentivada/.test(t) }); }); }); return l; })();
  P.rendafixa = function (p, a, b, api) {
    return api.cab(p) + sub + K.card("Ofertas", K.grade({ itens: function () { return RFL; }, cols: [["Tipo", function (x) { return x.t; }, function (x) { return '<b>' + x.t + '</b>'; }], ["Emissor", function (x) { return x.e; }, function (x) { return x.e; }], ["Taxa", null, function (x) { return x.tx; }], ["Prazo (meses)", function (x) { return x.n; }, function (x) { return x.n; }], ["Mínimo", function (x) { return x.min; }, function (x) { return K.brl(x.min); }], ["Imposto de renda", function (x) { return x.isento ? 1 : 0; }, function (x) { return x.isento ? '<span class="chip free">Isento</span>' : "Tabela regressiva"; }]], ordem: 3, sinal: 1, grupo: function (x) { return x.t; }, max: 16 })) + simulaRF(K.num(K.GV.cdi[0])) +
      K.card("O que olhar antes", '<p>Quem emite, o prazo, se dá para resgatar antes e se há cobertura do FGC. CDB, LCI e LCA têm FGC até o limite; CRI, CRA e debêntures não têm.</p>') + api.AVISO;
  };

  var PASSOS = [["Organize o dinheiro", "Saiba quanto entra, quanto sai e quite dívidas caras antes de investir."], ["Monte a reserva", "Guarde de 6 a 12 meses de gastos em algo seguro e com resgate rápido."], ["Entenda o risco", "Preço que varia não é defeito. Defina quanto de queda você aguenta."], ["Conheça as classes", "Renda fixa, ações, fundos imobiliários, ETFs e exterior fazem papéis diferentes."], ["Comece pequeno", "Aportes regulares valem mais que acertar o dia."], ["Acompanhe", "Revise de tempos em tempos, sem olhar a cotação toda hora."]];
  var CURSOS = [["Primeiros passos", "6 aulas", "Grátis"], ["Como ler um balanço", "10 aulas", "Pro"], ["Fundos imobiliários", "8 aulas", "Pro"], ["Renda fixa sem segredo", "7 aulas", "Grátis"], ["Imposto de renda do investidor", "5 aulas", "Pro"], ["Investir no exterior", "6 aulas", "Pro"]];
  var ARTIGOS = [["O que é P/L e quando ele engana", "Indicadores"], ["P/VP: o que o número diz sobre um fundo", "Fundos imobiliários"], ["Dividend yield alto nem sempre é bom sinal", "Dividendos"], ["CDB, LCI ou Tesouro: como comparar", "Renda fixa"], ["O que é um ETF e quanto custa", "ETFs"], ["Como funciona o imposto na venda de ações", "Impostos"]];
  P.educ = function (p, a, b, api) {
    if (p.r === "noticias") return api.cab(p) + K.card("Economia e mercado", noticias(30)) + '<p class="aviso">Manchetes reunidas pela brapi.dev, com link para o texto no veículo citado.</p>';
    if (p.r === "iniciante") return api.cab(p) + '<ol class="passos grandes">' + PASSOS.map(function (x) { return '<li><b>' + x[0] + '</b><span>' + x[1] + '</span></li>'; }).join("") + '</ol>' + K.card("Ferramentas para começar", '<div class="gridl">' + [["calculadoras/reserva-emergencia", "Calcular minha reserva"], ["calculadoras/juros-compostos", "Juros compostos"], ["carteira/lancamentos", "Criar minha carteira"], ["tesouro-direto", "Ver o Tesouro Direto"]].map(function (x) { return '<a class="tl" href="#/' + x[0] + '">' + x[1] + '</a>'; }).join("") + '</div>') + api.AVISO;
    var l = p.r === "cursos" ? CURSOS.map(function (c) { return '<div class="tc"><b>' + c[0] + '</b><span>' + c[1] + ' · ' + c[2] + ' · em breve</span></div>'; }) : ARTIGOS.map(function (c) { return '<div class="tc"><b>' + c[0] + '</b><span>' + c[1] + ' · em breve</span></div>'; });
    return api.cab(p) + '<div class="gridc">' + l.join("") + '</div>' + api.AVISO;
  };
  P.generic = function (p) {
    if (p.t !== "Assistente euanaliso") return null;
    return '<div class="ph"><div><h1>Assistente euanaliso</h1><p class="sub">Pergunte sobre o mercado e sobre a sua carteira. Entra depois das ferramentas principais.</p></div></div>' + K.card("Exemplos do que vai dar para perguntar", '<ul class="passos"><li>Quanto recebi de proventos este ano?</li><li>O que mais mexeu na minha carteira hoje?</li><li>Compare PETR4 com VALE3 nos últimos 12 meses.</li></ul>') + '<p class="aviso">Ele vai mostrar dados e contas, nunca dizer o que comprar ou vender.</p>';
  };
})();
