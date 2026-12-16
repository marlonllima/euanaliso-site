/* Telas com os dados de extras.js: Índice de Basileia, ofertas públicas, P/L do Ibovespa e do S&P 500, e os artigos.
   Sem o bloco de dados, fica a tela que já existia. */
(function () {
  var K = window.EU_KIT, P = window.EU_PAGES, X = window.EU_EXTRA || {}, ART = window.EU_ARTIGOS || [];
  if (!K || !P) return;
  var MES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  var dia = function (s) { return s ? s.slice(8, 10) + "/" + s.slice(5, 7) + "/" + s.slice(0, 4) : "—"; };
  var tl = function (l) { return '<div class="gridl">' + l.map(function (x) { return '<a class="tl" href="#/' + x[0] + '">' + x[1] + '</a>'; }).join("") + '</div>'; };
  var migalha = function (g, nome, t) { return '<div class="crumb"><a href="#/">Início</a> › <a href="#/' + g + '">' + nome + '</a> › ' + t + '</div>'; };
  var antes = { ranking: P.ranking, ficha: P.ficha, rendafixa: P.rendafixa, educ: P.educ };

  /* ---------- Índice de Basileia ---------- */
  function basileia(p, api) {
    var D = X.basileia, ref = MES[+D.ref.slice(4) - 1] + "/" + D.ref.slice(0, 4);
    var l = D.bancos.map(function (b) { return { n: b[0], t: b[1], b: b[2], cp: b[3], a: b[4], x: b[1] ? K.qualquer(b[1]) : null }; });
    var dif = function (o) { return o.a == null ? null : o.b - o.a; };
    var muda = function (o) { var d = dif(o); return d == null ? "—" : (d >= 0 ? "+" : "−") + K.num(Math.abs(d), 1) + " p.p."; };
    var bolsa = l.filter(function (o) { return o.x; }), fora = l.filter(function (o) { return !o.x; });
    var col = function (nome, k, f) { return [nome, function (o) { return o.x[k]; }, function (o) { return f(o.x[k]); }]; };
    var indice = ["Índice de Basileia", function (o) { return o.b; }, function (o) { return '<b>' + K.pc(o.b, 1) + '</b>'; }], ano = ["Em 12 meses", dif, muda], capital = ["Capital principal", function (o) { return o.cp; }, function (o) { return K.pc(o.cp, 1); }];
    var um = function (v) { return K.num(v, 1); };
    return api.cab(p) +
      K.card("Bancos da bolsa", K.grade({ itens: function () { return bolsa; }, ordem: 1, max: 20, cols: [["Banco", function (o) { return o.n; }, function (o) { return K.nome(o.x); }], indice, ano, capital,
        col("P/L", "pl", um), col("P/VP", "pvp", K.num), col("ROE", "roe", function (v) { return K.pc(v, 1); }), col("DY", "dy", K.pc)] }), '<span class="mut">' + ref + '</span>') +
      K.card("Outros bancos e instituições", K.grade({ itens: function () { return fora; }, max: 15, texto: function (o) { return o.n; }, cols: [["Instituição", function (o) { return o.n; }, function (o) { return '<b>' + K.esc(o.n) + '</b>'; }], indice, ano, capital] }), '<span class="mut">' + ref + '</span>') +
      K.card("O que é o Índice de Basileia", '<p>Mostra quanto capital próprio o banco tem para cada R$ 100,00 de risco que assumiu em empréstimos e outras operações. Com 15%, são R$ 15,00 de capital para cada R$ 100,00.</p><p>Um índice mais alto dá mais folga para absorver perdas, mas também pode indicar dinheiro parado. Para quem tem CDB, LCI ou LCA, o número ajuda a conhecer o emissor, ao lado da cobertura do FGC.</p>') + api.AVISO;
  }

  /* ---------- ofertas públicas ---------- */
  var mi = function (v) { return v == null ? "—" : v >= 1000 ? "R$ " + K.num(v / 1000, 2) + " bi" : "R$ " + K.num(v, 1) + " mi"; };
  var QUEM = { Todos: "Todos", Qualificados: "Qualificado", Profissionais: "Profissional" };
  var forte = function (o) { return '<span class="txt"><b>' + K.esc(o[0]) + '</b></span>'; };
  function tabelaOfertas(l, nome) {
    var tipos = l.map(function (o) { return o[1]; }).filter(function (t, i, v) { return v.indexOf(t) === i; });
    return K.grade({ itens: function () { return l; }, max: 15, ordem: 4, cols: [[nome, function (o) { return o[0]; }, forte], ["Tipo", function (o) { return o[1]; }, function (o) { return o[1]; }], ["Investidor", function (o) { return o[2]; }, function (o) { return QUEM[o[2]]; }],
      ["Valor da oferta", function (o) { return o[4]; }, function (o) { return mi(o[4]); }], ["Registro", function (o) { return o[3]; }, function (o) { return dia(o[3]); }], ["Situação", function (o) { return o[5]; }, function (o) { return o[5]; }]], grupo: tipos.length > 1 ? function (o) { return o[1]; } : null });
  }
  var EXPLICA = '<p><b>Qualificado</b> é quem tem mais de R$ 1 milhão aplicado ou uma certificação aceita pela CVM. <b>Profissional</b>, mais de R$ 10 milhões. Os riscos, o prazo e as taxas de cada oferta estão no prospecto.</p>';
  if (X.ofertas) {
    P.ipos = function (p, q, b, api) {
      var ac = X.ofertas.abertas.filter(function (o) { return o[1] === "Ações"; }), fi = X.ofertas.abertas.filter(function (o) { return /^(FII|Fiagro|Infra)$/.test(o[1]); });
      var feitas = X.ofertas.acoes, n = feitas.filter(function (o) { return o[6]; }).length;
      return api.cab(p) +
        K.card("Ofertas de ações em andamento", ac.length ? tabelaOfertas(ac, "Empresa") : '<p class="mut">Nenhuma oferta de ações aberta agora.</p>') +
        K.card("Fundos em oferta", fi.length ? tabelaOfertas(fi, "Fundo") : '<p class="mut">Nenhum fundo em oferta agora.</p>') +
        K.card("Ofertas de ações dos últimos dois anos", K.grade({ itens: function () { return feitas; }, ordem: 3, max: 12, texto: function (o) { return o[0]; }, cols: [["Empresa", function (o) { return o[0]; }, forte], ["Tipo", function (o) { return o[6]; }, function (o) { return o[6] ? "<b>Estreia (IPO)</b>" : "Nova oferta"; }], ["O que foi vendido", function (o) { return o[5]; }, function (o) { return o[5]; }], ["Data", function (o) { return o[3]; }, function (o) { return dia(o[3]); }], ["Valor", function (o) { return o[4]; }, function (o) { return mi(o[4]); }]] }), '<span class="mut">' + (n === 1 ? "1 estreia" : n + " estreias") + '</span>') +
        K.card("O que é um IPO", '<p>É a primeira venda de ações de uma empresa na bolsa. Quando a empresa já é negociada e vende mais ações, a operação é uma nova oferta. Se as ações são novas, o dinheiro vai para a empresa. Se são de sócios, vai para quem está vendendo.</p>' + EXPLICA) + api.AVISO;
    };
    P.rendafixa = function (p, q, b, api) {
      var h = antes.rendafixa.apply(this, arguments), l = X.ofertas.abertas.filter(function (o) { return /^(Debênture|CRI|CRA|CR|Nota comercial)$/.test(o[1]); });
      var i = h.indexOf("Ofertas de renda fixa"), a = i < 0 ? -1 : h.lastIndexOf("<section", i), f = a < 0 ? -1 : h.indexOf("</section>", a);
      if (f < 0 || !l.length) return h;
      h = h.slice(0, a) + K.card("Ofertas públicas em andamento", tabelaOfertas(l, "Emissor") + EXPLICA) + h.slice(f + 10);
      /* a lista de CDB, LCI e LCA ainda não tem fonte: o aviso vai para o fim da tela */
      var k = h.lastIndexOf(api.AVISO), fim = K.card("Veja também", tl([["tesouro-direto", "Tesouro Direto"], ["calculadoras/cdb-lci", "Comparar CDB e LCI"], ["acoes/indice-basileia", "Índice de Basileia dos bancos"], ["artigos/cdb-lci-ou-tesouro", "CDB, LCI ou Tesouro"]])) + K.card("CDB, LCI e LCA", '<div class="breve"><b>Em breve</b><p>Vai listar taxa, prazo e valor mínimo de cada banco.</p></div>');
      return k < 0 ? h + fim : h.slice(0, k) + fim + h.slice(k);
    };
  }

  /* ---------- P/L dos índices ---------- */
  function plIndice(slug, api) {
    var br = slug === "pl-ibovespa", D = br ? X.ibovPL : X.sp500; if (!D) return null;
    var nome = br ? "P/L do Ibovespa" : "P/L do S&P 500", outro = br ? "pl-spx" : "pl-ibovespa", linhas;
    if (br) linhas = D.linhas.slice().sort(function (a, b) { return b.peso - a.peso; }).map(function (l) { return { n: K.nome(l.x), t: l.x.t + " " + l.x.n, w: l.peso, pl: l.pl }; });
    else linhas = D.top.map(function (l) { return { n: '<span class="txt"><b>' + l[0] + '</b> <span class="mut">' + K.esc(l[1]) + '</span></span>', t: l[0] + " " + l[1], w: l[2], pl: l[4] }; });
    var kps = [["P/L", K.num(D.pl, 1), "12 meses"], ["Lucro sobre o preço", K.pc(100 / D.pl, 1), "ao ano"], ["Empresas na conta", String(br ? D.linhas.length : D.empresas)], ["Com prejuízo", String(D.prejuizo), "em 12 meses"]];
    return '<div id="fg">' + migalha("indices", "Índices", nome) + '<div class="card fh"><div><h1>' + nome + '</h1><div class="mut">Índices</div></div><div class="px"><b class="preco">' + K.num(D.pl, 1) + '</b> <span class="mut">anos de lucro no preço</span></div></div>' +
      K.kps(kps, "topo") +
      K.card("Maiores pesos e o P/L de cada um", K.grade({ itens: function () { return linhas; }, ordem: 1, max: 15, texto: br ? function (l) { return l.t; } : null, cols: [["Empresa", function (l) { return l.t; }, function (l) { return l.n; }], ["Peso no índice", function (l) { return l.w; }, function (l) { return K.pc(l.w, 1); }], ["P/L", function (l) { return l.pl; }, function (l) { return l.pl ? K.num(l.pl, 1) : "Prejuízo"; }]] })) +
      K.card("Como ler", '<p>É o preço de todas as empresas do índice dividido pelo lucro delas em 12 meses, respeitando o peso de cada uma. Quem deu prejuízo entra na conta com o valor negativo.</p><p>Um P/L mais baixo mostra que se paga menos por cada real de lucro. Pode ser preço baixo ou sinal de que o mercado espera lucros menores.' + (br ? ' No Brasil, o número depende muito de poucas empresas, como Petrobras, Vale e os bancos.' : '') + '</p><p>O cálculo é aproximado. Outras publicações usam regras diferentes, como o lucro esperado para o ano seguinte.</p>') +
      K.card("Veja também", '<div class="gridl">' + (K.REAL[outro] ? '<a class="tl" href="#/indices/' + outro + '">' + (br ? "P/L do S&P 500" : "P/L do Ibovespa") + ' <b>' + K.num(K.GV[outro][0], 1) + '</b></a>' : "") + '<a class="tl" href="#/indices/' + (br ? "ibov" : "spx") + '">' + (br ? "Ibovespa" : "S&P 500") + '</a><a class="tl" href="#/artigos/o-que-e-pl">O que é P/L</a></div>') + '</div>' + api.AVISO;
  }

  P.ranking = function (p, q, b, api) {
    if (p.r === "acoes/indice-basileia" && X.basileia) return basileia(p, api);
    return antes.ranking.apply(this, arguments);
  };
  P.ficha = function (p, cl, t, api) {
    if (cl === "indices" && /^pl-/.test(t)) { var h = plIndice(t, api); if (h) return h; }
    return antes.ficha.apply(this, arguments);
  };

  /* ---------- artigos e cursos ---------- */
  var cartoes = function (l) { return '<div class="gridc arts">' + l.map(function (a) { return '<a class="tc" href="#/artigos/' + a.s + '"><span>' + a.c + '</span><b>' + a.t + '</b><p>' + a.r + '</p></a>'; }).join("") + '</div>'; };
  window.EU_ARTIGO = function (s, aviso) {
    var a = ART.filter(function (x) { return x.s === s; })[0]; if (!a) return null;
    return migalha("artigos", "Artigos", a.t).replace('"crumb"', '"crumb frase"') + '<div class="leitura"><article class="card artigo"><span class="mut">' + a.c + '</span><h1>' + a.t + '</h1><p class="lide">' + a.r + '</p>' + a.b.map(function (x) {
      return x[0] === "h" ? '<h2>' + x[1] + '</h2>' : x[0] === "l" ? '<ul>' + x[1].map(function (i) { return '<li>' + i + '</li>'; }).join("") + '</ul>' : x[0] === "t" ? K.tb(x[1], x[2]) : '<p>' + x[1] + '</p>';
    }).join("") + '</article><aside>' + K.card("Na prática", tl(a.v)) + K.card("Outros artigos", '<div class="frase">' + tl(ART.filter(function (x) { return x !== a; }).map(function (x) { return ["artigos/" + x.s, x.t]; })) + '</div>') + '</aside></div>' + aviso;
  };
  P.educ = function (p, q, b, api) {
    if (p.r === "artigos" && ART.length) return api.cab(p) + cartoes(ART) + api.AVISO;
    var h = antes.educ.apply(this, arguments);
    if (p.r !== "cursos" || !ART.length) return h;
    var i = h.lastIndexOf(api.AVISO), mais = K.card("Para ler agora", cartoes(ART.slice(0, 3))) + K.card("Comece por aqui", tl([["iniciante", "Guia do iniciante"], ["artigos", "Todos os artigos"], ["calculadoras", "Calculadoras"]]));
    return i < 0 ? h + mais : h.slice(0, i) + mais + h.slice(i);
  };
})();
