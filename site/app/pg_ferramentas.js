/* Rankings, rastreador, comparador, agendas, preço-alvo e calculadoras. Dados de exemplo (kit.js). */
(function () {
  var K = window.EU_KIT, P = window.EU_PAGES, U = K.U;
  var sub = "";
  var breve = function (titulo, texto) { return K.card(titulo, '<div class="breve"><b>Em breve</b><p>' + texto + '</p></div>'); };
  var NOMES = { acoes: "Ações", fiis: "FIIs", stocks: "Stocks", bdrs: "BDRs", etfs: "ETFs", criptomoedas: "Criptomoedas", reits: "REITs", fundos: "Fundos" };
  var guardar = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
  var ler = function (k, padrao) { try { return JSON.parse(localStorage.getItem(k)) || padrao; } catch (e) { return padrao; } };
  var BR = window.EU_BR, nota = function (l) { return BR ? BR.nota(l, sub) : sub; };
  var subDe = function (cl) { var n = cl === "fiis" && window.EU_CVM.notaPatr(U.fiis); return (BR ? nota(U[cl]) : "") + (n ? '<p class="sub">' + n + '</p>' : BR ? "" : sub); };
  /* variação num prazo: pelo histórico quando existe; senão, a conta de exemplo */
  var varia = function (x, per, ex) { return x.leve ? x.vari[per] : x.real ? BR.variacao(x.hist, per) : ex; };
  var balanco = function (x, campo) { var b = x.br && x.br.bal && x.br.bal.ltm; return b ? b[campo] : null; };
  var tam = function (x) { return x.cl === "fiis" ? x.patr : x.vm; };
  var abas = function (p, c) { return p.abas ? K.abas(p.abas.map(function (a) { return [a, NOMES[a], p.r + "?c=" + a]; }), c) : ""; };

  function base() {
    return [["Ativo", function (x) { return x.t; }, K.nome], ["Preço", function (x) { return x.p; }, function (x) { return K.din(x); }], ["Dia", function (x) { return x.d; }, function (x) { return K.pct(x.d); }], ["12 meses", function (x) { return x.a; }, function (x) { return K.pct(x.a); }]];
  }
  var COL = {
    dy: ["Dividend yield", function (x) { return x.dy; }, function (x) { return K.pc(x.dy); }],
    pl: ["P/L", function (x) { return x.pl; }, function (x) { return K.num(x.pl, 1); }],
    pvp: ["P/VP", function (x) { return x.pvp; }, function (x) { return K.num(x.pvp); }],
    roe: ["ROE", function (x) { return x.roe; }, function (x) { return K.pc(x.roe, 1); }],
    vm: ["Tamanho (bi)", tam, function (x) { return (x.cl === "etfs" && x.cur === "US$" ? "US$ " : "") + K.num(tam(x), 1); }],
    liq: ["Liquidez diária (mi)", function (x) { return x.liq; }, function (x) { return K.num(x.liq, 1); }],
    liqus: ["Liquidez diária (US$ mi)", function (x) { return x.liq; }, function (x) { return K.num(x.liq, 1); }],
    renda: ["Dividendos", function (x) { return x.renda; }, function (x) { return K.rendaEtf(x); }],
    s: ["Categoria", function (x) { return x.s; }, function (x) { return x.s; }]
  };
  var colsDe = function (cl, fora) { return (fora ? ["liqus", "renda"] : { acoes: ["dy", "pl", "pvp", "roe", "vm"], fiis: ["dy", "pvp", "liq", "vm"], stocks: ["dy", "pl", "pvp", "roe", "vm"], bdrs: ["dy", "pl", "pvp", "roe"], etfs: ["vm"], criptomoedas: ["vm"], reits: ["dy", "pvp", "vm"], fundos: ["vm"] }[cl]).concat(["s"]).map(function (k) { return COL[k]; }); };

  /* ---------- rankings ---------- */
  var graham = function (x) { return x.pl > 0 && x.pvp > 0 ? Math.sqrt(22.5 * (x.p / x.pl) * (x.p / x.pvp)) : null; };
  var bazin = function (x) { return x.dy ? x.p * x.dy / 6 : null; };
  var rz = function (x, k, a, b) { return K.rnd(x.t + k)(a, b); };
  /* cada ranking: [rótulo da coluna, valor, formato, crescente?, filtro] */
  var REGRA = {
    "maiores-dividend-yield": ["Dividend yield", function (x) { return x.dy; }, K.pc], "maior-dividend-yield": ["Dividend yield", function (x) { return x.dy; }, K.pc],
    "maiores-valor-de-mercado": ["Valor de mercado (bi)", tam, function (v) { return K.num(v, 1); }], "maior-valor-patrimonial": ["Patrimônio (bi)", tam, function (v) { return K.num(v, 1); }],
    "maior-capitalizacao": ["Capitalização (bi)", tam, function (v) { return K.num(v, 1); }], "menor-capitalizacao": ["Capitalização (bi)", tam, function (v) { return K.num(v, 1); }, true],
    "mais-baratas-graham": ["Preço ÷ conta de Graham", function (x) { var g = graham(x); return g ? x.p / g : null; }, function (v) { return K.num(v); }, true],
    "mais-baratas-bazin": ["Preço ÷ conta de Bazin", function (x) { var b = bazin(x); return b ? x.p / b : null; }, function (v) { return K.num(v); }, true],
    "buy-and-hold": ["ROE", function (x) { return x.roe; }, function (v) { return K.pc(v, 1); }, false, function (x) { return x.roe > 12 && x.dy > 2; }],
    "nunca-tiveram-prejuizo": ["P/L", function (x) { return x.pl; }, function (v) { return K.num(v, 1); }, true, function (x) { if (x.np != null) return x.np > 0 && x.pl > 0; var b = x.br && x.br.bal; return b ? Object.keys(b.anos).every(function (y) { return b.anos[y].lucro > 0; }) : x.pl > 0; }],
    "maiores-lucros": ["Lucro em 12 meses (bi)", function (x) { return x.pl ? x.vm / x.pl : null; }, function (v) { return K.num(v, 1); }],
    "maiores-receitas": ["Receita em 12 meses (bi)", function (x) { if (!x.real) return x.vm * rz(x, "rec", 0.3, 2.2); var r = balanco(x, "rec"); return r != null ? r / 1e6 : typeof x.br.receita === "number" ? x.br.receita / 1e9 : null; }, function (v) { return K.num(v, 1); }],
    "maiores-margens-liquidas": ["Margem líquida", function (x) { if (!x.real) return rz(x, "mg", 6, 48); var r = balanco(x, "rec"), l = balanco(x, "lucro"); return r && l != null ? l / r * 100 : x.br.ml != null ? x.br.ml : null; }, function (v) { return K.pc(v, 1); }],
    "maiores-altas": ["Alta no dia", function (x) { return x.d; }, function (v) { return K.pct(v); }], "maiores-altas-24h": ["Alta em 24h", function (x) { return x.d; }, function (v) { return K.pct(v); }],
    "maiores-altas-30d": ["Alta em 30 dias", function (x) { return varia(x, "1M", x.a / 8 + x.d); }, function (v) { return K.pct(v); }], "maiores-altas-30-dias": ["Alta em 30 dias", function (x) { return varia(x, "1M", x.a / 8 + x.d); }, function (v) { return K.pct(v); }],
    "maiores-altas-6m": ["Alta em 6 meses", function (x) { return varia(x, "6M", x.a * 0.55); }, function (v) { return K.pct(v); }], "maiores-altas-12m": ["Alta em 12 meses", function (x) { return x.a; }, function (v) { return K.pct(v); }],
    "maiores-altas-24-meses": ["Alta em 24 meses", function (x) { return varia(x, "24M", x.a * 1.9); }, function (v) { return K.pct(v); }],
    "maior-liquidez": ["Liquidez diária (mi)", function (x) { return x.liq; }, function (v) { return K.num(v, 1); }],
    
    "mais-negociadas-30d": ["Volume em 30 dias (bi)", function (x) { return x.v30 || null; }, function (v) { return K.num(v, 1); }], "mais-negociadas-90d": ["Volume em 90 dias (bi)", function (x) { return x.v90 || null; }, function (v) { return K.num(v, 1); }],
    "mais-negociadas-24h": ["Volume em 24h (bi)", function (x) { return x.v24 ? x.v24 : x.real ? (x.br.vol ? x.br.vol / 1e9 : null) : x.vm * rz(x, "v1", 0.01, 0.1); }, function (v) { return K.num(v, 1); }], 
  };
  var SETOR = { financeiro: ["Bancos", "Serviços financeiros", "Financeiro"], "energia-eletrica": ["Energia elétrica"], saude: ["Saúde"], "materiais-basicos": ["Materiais básicos", "Mineração", "Siderurgia"], energia: ["Energia"], tecnologia: ["Tecnologia"], logistico: ["Logística"], hibrido: ["Híbrido", "Lajes e logística"], nacionais: ["Nacionais"], americanos: ["Americanos"], irlandeses: ["Outros países"], tijolo: ["Tijolo"], papel: ["Papel"], fiagros: ["Fiagro"], "fundos-de-fundos": ["Fundo de fundos"], "renda-fixa": ["Renda fixa"] };
  function itensDe(cl, slug) {
    var l = U[cl] || [];
    /* ETFs: "nacionais" são os da B3; "americanos" e "irlandeses", os listados fora */
    if (cl === "etfs" && slug === "nacionais") return l;
    if (cl === "etfs" && (slug === "americanos" || slug === "irlandeses")) return K.FORA.filter(function (x) { return (x.fora === "IRL") === (slug === "irlandeses"); });
    if (SETOR[slug]) return l.filter(function (x) { return SETOR[slug].indexOf(slug === "tijolo" || slug === "papel" || slug === "fiagros" || slug === "hibrido" || slug === "fundos-de-fundos" ? x.tipo || x.s : x.s) >= 0 || (slug === "hibrido" && x.tipo === "Híbrido"); });
    var r = REGRA[slug]; return r && r[4] ? l.filter(r[4]) : l;
  }
  /* enquanto não há contagem de visitas, a tela mostra os mais negociados, com o nome certo */
  function maisNegociados(cl) {
    var T = window.EU_ATIVOS, vol = cl === "criptomoedas" ? ["Volume em 24h (bi)", function (x) { return x.v24; }, function (x) { return K.num(x.v24, 1); }] : COL.liq;
    var l = (U[cl] || []).filter(function (x) { return vol[1](x); }); if (!l.length) return "";
    if (T && cl === "acoes") l = T.umaPorEmpresa(l);
    l = l.slice().sort(function (a, b) { return vol[1](b) - vol[1](a); });
    return K.card(cl === "criptomoedas" ? "Mais negociadas em 24 horas" : "Mais negociados agora", K.grade({ itens: function () { return l; }, cols: [["#", null, function (x) { return l.indexOf(x) + 1; }], base()[0], vol].concat(base().slice(1)).concat(colsDe(cl).filter(function (c) { return c !== COL.liq; })), texto: function (x) { return x.t + " " + x.n; }, max: 15 }));
  }
  P.ranking = function (p, q, b, api) {
    var cl = p.cl || "acoes", slug = p.r.split("/").pop(), r = REGRA[slug];
    if (p.r === "fundos") return api.cab(p) + breve("Fundos de investimento", "Cotas, rentabilidade e taxas dos fundos entram em uma próxima etapa.") + api.AVISO;
    if (p.r === "reits") return api.cab(p) + K.hub(p.r) + api.AVISO;
    if (p.r === "small-caps") return api.cab(p) + nota(U.acoes) + K.card("Small caps (valor de mercado até R$ 50 bilhões)", K.grade({ itens: function () { return U.acoes.filter(function (x) { return x.vm != null && x.vm <= 50; }); }, cols: base().concat(colsDe("acoes")), ordem: 8, texto: function (x) { return x.t + " " + x.n; }, grupo: function (x) { return x.s; }, max: 15 })) + api.AVISO;
    if (p.r === "acoes/indice-basileia") return api.cab(p) + breve("Índice de Basileia", "Vai comparar quanto capital cada banco guarda em relação ao risco que assume.") + api.AVISO;
    if (/^(mais-queridas|mais-buscados)$/.test(slug)) return api.cab(p) + breve(p.t, "Este ranking entra quando tivermos a contagem de visitas de cada ativo.") + maisNegociados(cl) + api.AVISO;
    if (!U[cl]) return null;
    var cols = [["#", null, null]], lista = itensDe(cl, slug), fora = cl === "etfs" && (slug === "americanos" || slug === "irlandeses");
    /* nos rankings entram papéis com negócio todo dia; nos que medem a empresa inteira, um papel por empresa */
    var T = window.EU_ATIVOS, minimo = r && T && (cl === "acoes" || cl === "fiis");
    if (minimo) lista = lista.filter(T.negociado);
    if (T && cl === "acoes" && /^(maiores-valor-de-mercado|maiores-lucros|maiores-receitas|maiores-margens-liquidas)$/.test(slug)) lista = T.umaPorEmpresa(lista);
    var extra = r ? [r[0], r[1], function (x) { var v = r[1](x); return v == null ? "—" : '<b>' + r[2](v) + '</b>'; }] : null;
    var ordenada = r ? lista.filter(function (x) { return r[1](x) != null; }).sort(function (a, b) { return (r[3] ? 1 : -1) * (r[1](a) - r[1](b)); }) : lista.slice().sort(function (a, b) { return fora ? b.liq - a.liq : tam(b) - tam(a); });
    cols = base().slice(0, 1).concat(extra ? [extra] : []).concat(base().slice(1)).concat(colsDe(cl, fora).filter(function (c) { return !extra || (c[0] !== extra[0] && !(r[1] === tam && c === COL.vm)); }));
    cols.unshift(["#", null, function (x) { return ordenada.indexOf(x) + 1; }]);
    var irm = CL[cl] ? CL[cl].rank.map(function (x) { return [x[1], x[0], cl + "/rankings/" + x[1]]; }) : [];
    if (SETOR[slug] && CL[cl]) irm = CL[cl].lst.map(function (x) { return [x[1].split("/").pop(), x[0], cl + "/" + x[1]]; });
    /* a brapi manda zero no valor de mercado das criptos: explicar em vez de mostrar lista vazia */
    if (cl === "criptomoedas" && r && r[1] === tam && !lista.some(function (x) { return x.vm; }))
      return api.cab(p) + subDe(cl) + K.abas(irm, slug) + breve(p.t, 'Este ranking entra quando tivermos o valor de mercado das criptomoedas. <a class="mais" href="#/criptomoedas/rankings/mais-negociadas-24h">Ver as mais negociadas em 24 horas</a>') + api.AVISO;
    if (cl === "criptomoedas" && /^mais-negociadas-[39]0d$/.test(slug) && !ordenada.length)
      return api.cab(p) + subDe(cl) + K.abas(irm, slug) + breve(p.t, "Este ranking entra quando tivermos o volume de todos os dias do período.") + maisNegociados(cl) + api.AVISO;
    /* ETFs de fora têm lista própria: a nota fala deles, não dos nacionais */
    var aviso = fora ? nota(lista) : subDe(cl);
    return api.cab(p) + aviso + ((r || SETOR[slug]) && irm.length ? K.abas(irm, slug) : "") + K.card(p.t, K.grade({ itens: function () { return ordenada; }, cols: cols, texto: function (x) { return x.t + " " + x.n; }, max: fora ? 25 : 15, grupo: fora ? function (x) { return x.s; } : null }), '<span class="mut">clique no título para ordenar</span>') +
      (fora ? K.card(slug === "irlandeses" ? "O que são ETFs irlandeses" : "O que são ETFs americanos", slug === "irlandeses" ?
        '<p>São fundos de índice com sede na Irlanda, negociados em dólar na Bolsa de Londres. Muitos seguem os mesmos índices dos americanos. A diferença está no imposto: dentro do fundo, os dividendos das ações dos Estados Unidos pagam 15%, e não 30%, e as cotas ficam fora do imposto sobre herança de lá.</p><p>No nome, <b>Acc</b> é o fundo que reinveste os dividendos e <b>Dist</b> é o que paga ao cotista.</p>' :
        '<p>São fundos de índice listados nas bolsas dos Estados Unidos e negociados em dólar. Para comprar é preciso conta em corretora no exterior. Os dividendos pagam 30% de imposto na fonte, nos Estados Unidos.</p>') :
      K.card("Como o ranking é montado", '<p>' + (r ? "A lista usa " + r[0].toLowerCase() + ", " + (r[3] ? "do menor para o maior" : "do maior para o menor") + "." : "A lista mostra os ativos deste grupo, do maior para o menor.") + (minimo ? (cl === "acoes" ? " Entram as que negociam pelo menos R$ " + T.MINIMO.acoes + " milhões por dia, em média, e custam a partir de R$ 1,00." : " Entram os que negociam pelo menos R$ 1 milhão por dia, em média.") : "") + (/dividend-yield/.test(slug) ? " O cálculo soma tudo o que foi distribuído em 12 meses, inclusive pagamentos extraordinários, que podem não se repetir." : "") + ' É uma ordenação de números, não uma indicação de compra.</p>')) + api.AVISO;
  };
  P.rankings = function (p, q, b, api) {
    var k = CL[p.cl]; if (!k || !U[p.cl]) return null;
    return api.cab(p) + subDe(p.cl) + '<div class="three">' + k.rank.filter(function (x) { var r = REGRA[x[1]]; return r && itensDe(p.cl, x[1]).some(function (y) { return r[1](y) != null && (p.cl !== "criptomoedas" || x[1].indexOf("capitalizacao") < 0 || y.vm); }); }).map(function (x) {
      var r = REGRA[x[1]], T = window.EU_ATIVOS, l = itensDe(p.cl, x[1]); if (T) { l = l.filter(T.negociado); if (p.cl === "acoes" && /valor-de-mercado|lucros|receitas|margens/.test(x[1])) l = T.umaPorEmpresa(l); } l = l.filter(function (y) { return r && r[1](y) != null; }).sort(function (a, b) { return (r[3] ? 1 : -1) * (r[1](a) - r[1](b)); }).slice(0, 5);
      return K.card(x[0], '<div class="rot mut">' + r[0] + '</div>' + l.map(function (y) { return K.linha(y, '<b>' + r[2](r[1](y)) + '</b>'); }).join(""), '<a class="mais" href="#/' + p.cl + '/rankings/' + x[1] + '">Ver todos</a>');
    }).join("") + '</div>' + api.AVISO;
  };

  /* ---------- rastreador ---------- */
  P.rastreador = function (p, q, b, api) {
    var c = q.get("c"); if (!U[c]) c = p.abas[0];
    var campos = c === "fiis" ? [["dy", "Dividend yield (%)"], ["pvp", "P/VP"], ["liq", "Liquidez (R$ mi)"], ["patr", "Patrimônio (R$ bi)"]] : [["pl", "P/L"], ["pvp", "P/VP"], ["dy", "Dividend yield (%)"], ["roe", "ROE (%)"], ["vm", "Valor de mercado (bi)"]];
    var f = {}, id = K.id("rs");
    var itens = function () { return U[c].filter(function (x) { return campos.every(function (k) { var r = f[k[0]] || {}, v = x[k[0]]; if (r.min == null && r.max == null) return true; return v != null && (r.min == null || v >= r.min) && (r.max == null || v <= r.max); }); }); };
    var g = { itens: itens, cols: base().concat(colsDe(c)), ordem: 4, texto: function (x) { return x.t + " " + x.n; }, max: 15 };
    var form = '<div class="filtros" id="' + id + '">' + campos.map(function (k) { return '<fieldset><legend>' + k[1] + '</legend><input inputmode="decimal" placeholder="mín." data-k="' + k[0] + '" data-l="min" aria-label="' + k[1] + ' mínimo"><input inputmode="decimal" placeholder="máx." data-k="' + k[0] + '" data-l="max" aria-label="' + k[1] + ' máximo"></fieldset>'; }).join("") + '</div><p class="mut" id="' + id + 'n"></p>';
    K.depois(function (m) {
      var cx = m.querySelector("#" + id), n = m.querySelector("#" + id + "n"), conta = function () { n.textContent = itens().length + " de " + U[c].length + " atendem ao filtro"; };
      conta();
      cx.oninput = function (e) { var i = e.target, k = i.getAttribute("data-k"); f[k] = f[k] || {}; f[k][i.getAttribute("data-l")] = K.lerNum(i.value); conta(); g.pintar(); };
    });
    return api.cab(p) + subDe(c) + abas(p, c) + K.card("Seus filtros", form) + K.card("Resultado", K.grade(g)) + api.AVISO;
  };

  /* ---------- comparador ---------- */
  P.comparador = function (p, q, b, api) {
    var c = q.get("c"); if (!U[c]) c = p.abas[0];
    var vem = K.achar(c, q.get("t") || ""), l = K.todos(c), um = vem ? vem.t : l[0].t, sel = [um, l[0].t === um ? l[1].t : l[0].t, ""], cores = ["#17805E", "#3B6FB6", "#B4662A"], id = K.id("cp");
    var escolhidos = function () { return sel.map(function (t) { return t && K.achar(c, t); }).filter(Boolean); };
    var series = function () { return escolhidos().map(function (x) { var i = sel.indexOf(x.t), s = K.precos(x, "1A"); return { n: x.t, c: cores[i], p: s.map(function (v) { return { d: v.d, v: v.v / s[0].v * 100 }; }) }; }); };
    var tabela = function () {
      var e = escolhidos(), linhas = [["Preço", function (x) { return K.din(x); }], ["Dia", function (x) { return K.pct(x.d); }], ["12 meses", function (x) { return K.pct(x.a); }]].concat(colsDe(c, e.length && e.every(function (x) { return x.fora; })).map(function (k) { return [k[0], k[2]]; }));
      /* quem não tem dado real é nomeado embaixo da tabela */
      var falso = window.EU_BR ? e.filter(function (x) { return !x.real; }) : [];
      return K.tb(["Indicador"].concat(e.map(function (x) { return K.nome(x); })), linhas.map(function (li) { return [li[0]].concat(e.map(li[1])); }), "tb-c") +
        (falso.length ? '<p class="aviso">Números de <b>exemplo</b>, não são cotações reais: ' + falso.map(function (x) { return x.t; }).join(", ") + '.</p>' : '');
    };
    var slots = '<div class="slots" id="' + id + '">' + [0, 1, 2].map(function (i) { return '<label><i style="background:' + cores[i] + '"></i><select class="inp" data-i="' + i + '" aria-label="Ativo ' + (i + 1) + '">' + (i > 0 ? '<option value="">Adicionar ativo</option>' : '') + l.map(function (x) { return '<option' + (x.t === sel[i] ? " selected" : "") + '>' + x.t + '</option>'; }).join("") + '</select></label>'; }).join("") + '</div>';
    var redes;
    K.depois(function (m) {
      var box = m.querySelector("#" + id + "g"), tb = m.querySelector("#" + id + "t");
      redes = function () { if (window.EU_ATIVOS && escolhidos().some(function (x) { return x.leve && !x.falhou; })) return window.EU_ATIVOS.garantir(escolhidos(), redes); window.EU_FICHA.linhas(box, series(), function (v) { return K.num(v, 0); }, "Comparação em 12 meses"); tb.innerHTML = tabela(); };
      redes();
      m.querySelector("#" + id).onchange = function (e) { var s = e.target; sel[+s.getAttribute("data-i")] = s.value; redes(); };
    });
    return api.cab(p) + subDe(c) + abas(p, c) + slots + K.card("Quanto cada um variou em 12 meses", '<div id="' + id + 'g"></div><p class="aviso">Todas as linhas começam em 100.</p>') + K.card("Lado a lado", '<div class="fixa1" id="' + id + 't"></div>') + api.AVISO;
  };

  /* ---------- agendas ---------- */
  var MES3 = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
  function eventos(c, mes) {
    var r = K.rnd(c + mes + "ag");
    return U[c].filter(function (x) { return x.dy > 0; }).filter(function (x) { return c === "fiis" || r(0, 1) < 0.5; }).map(function (x) {
      var com = Math.floor(r(1, 14)), pag = Math.min(28, com + Math.floor(r(4, 14)));
      return { x: x, com: com, pag: pag, v: c === "fiis" ? x.ult : x.p * x.dy / 100 / 4 * r(0.7, 1.3) };
    }).sort(function (a, b) { return a.com - b.com; });
  }
  P.agenda = function (p, q, b, api) {
    var c = q.get("c"); if (!U[c]) c = p.abas[0];
    var meses = ["Nov/2026", "Dez/2026", "Jan/2027", "Fev/2027", "Mar/2027"], idx = [10, 11, 0, 1, 2];
    var corpo = function (m) {
      var k = meses.indexOf(m), mm = K.dois(idx[k] + 1);
      if (BR && U[c].some(function (x) { return x.real; })) {
        var ym = m.slice(4) + "-" + mm, ev = [];
        U[c].forEach(function (x) { (x.real ? x.prov : []).forEach(function (p) { if (p[1].slice(0, 7) === ym) ev.push([x, p]); }); });
        ev.sort(function (a, b) { return a[1][1] < b[1][1] ? -1 : 1; });
        return ev.length ? K.tb(["Ativo", "Data com", "Pagamento", "Valor", "Rendimento"], ev.map(function (e) { return [K.nome(e[0]), BR.curta(e[1][1]), e[1][2] ? BR.curta(e[1][2]) : "a definir", K.din(e[0], e[1][3]), K.pc(e[1][3] / e[0].p * 100)]; })) : '<p class="mut">Nada anunciado para este mês até a última coleta.</p>';
      }
      return K.tb(["Empresa", "Data com", "Pagamento", "Valor", "Rendimento"], eventos(c, m).map(function (e) { return [K.nome(e.x), K.dois(e.com) + "/" + mm, K.dois(e.pag) + "/" + mm, K.din(e.x, e.v), K.pc(e.v / e.x.p * 100)]; }));
    };
    var id = K.id("ag"), idc = K.id("agc");
    K.aoClicar(id, function (v, m) { m.querySelector("#" + idc).innerHTML = corpo(v); });
    return api.cab(p) + nota(U[c]) + abas(p, c) + K.card("Pagamentos do mês", '<div id="' + idc + '">' + corpo("Dez/2026") + '</div>', K.botoes(id, meses, "Dez/2026")) + api.AVISO;
  };
  P.radar = function (p, q, b, api) {
    var c = q.get("c"); if (!U[c]) c = p.abas[0];
    var l = U[c].filter(function (x) { return x.dy > 0; });
    var mesesDe = function (x) { if (x.leve) return x.meses; if (x.real) { var ini = (new Date().getFullYear() - 3) + new Date().toISOString().slice(4, 10); return x.prov.filter(function (p) { return (p[2] || p[1]) >= ini; }).map(function (p) { return +(p[2] || p[1]).slice(5, 7) - 1; }); } if (c === "fiis" || c === "etfs") return MES3.map(function (m, i) { return i; }); var o = Math.floor(K.rnd(x.t + "rad")(0, 3)); return [o, o + 3, o + 6, o + 9]; };
    return api.cab(p) + nota(U[c]) + abas(p, c) + K.card("Em que meses cada um costuma pagar", '<div class="tw"><table class="tb tb-r"><thead><tr><th>Ativo</th>' + MES3.map(function (m) { return '<th>' + m + '</th>'; }).join("") + '<th>DY</th></tr></thead><tbody>' + l.map(function (x) { var mm = mesesDe(x); return '<tr><td>' + K.nome(x) + '</td>' + MES3.map(function (m, i) { var on = mm.indexOf(i) >= 0; return '<td><span class="dt' + (on ? " on" : "") + '" title="' + (on ? "Costuma pagar em " + m : "") + '"></span><span class="sr">' + (on ? "paga" : "") + '</span></td>'; }).join("") + '<td>' + K.pc(x.dy) + '</td></tr>'; }).join("") + '</tbody></table></div><p class="aviso">' + (l.some(function (x) { return x.real; }) ? "Meses com pagamento nos últimos três anos." : "") + ' Pagamento passado não garante o próximo.</p>') + api.AVISO;
  };
  P.resultados = function (p, q, b, api) {
    var cal = BR && BR.dados.calendario;
    if (cal && cal.length) {
      var lc = cal.map(function (c) { var x = K.achar("acoes", c[0]); return x ? { x: x, d: c[1], st: c[2], h: c[3], per: c[4], ano: c[5] } : null; }).filter(Boolean);
      var HORA = { beforeMarket: "Antes da abertura", afterMarket: "Após o fechamento" };
      return api.cab(p) + K.card("Próximas divulgações de resultado", K.grade({ itens: function () { return lc; }, cols: [["Empresa", function (e) { return e.x.t; }, function (e) { return K.nome(e.x); }], ["Data", function (e) { return e.d; }, function (e) { return BR.curta(e.d); }], ["Período", null, function (e) { return (e.per === "FY" ? "Ano de " : e.per + " de ") + e.ano; }], ["Situação", function (e) { return e.st; }, function (e) { return e.st === "confirmed" ? "Confirmada" : "Estimada"; }], ["Horário", null, function (e) { return HORA[e.h] || "—"; }]], ordem: 1, sinal: 1, texto: function (e) { return e.x.t + " " + e.x.n; }, max: 15 })) + api.AVISO;
    }
    var r = K.rnd("resultados");
    var l = U.acoes.map(function (x) { return { x: x, dia: Math.floor(r(1, 28)), mes: [2, 2, 3][Math.floor(r(0, 3))], h: r(0, 1) < 0.5 ? "Antes da abertura" : "Após o fechamento" }; }).sort(function (a, b) { return a.mes - b.mes || a.dia - b.dia; });
    return api.cab(p) + sub + K.card("Resultados do 4º trimestre de 2026", K.grade({ itens: function () { return l; }, cols: [["Empresa", function (e) { return e.x.t; }, function (e) { return K.nome(e.x); }], ["Data", function (e) { return e.mes * 100 + e.dia; }, function (e) { return K.dois(e.dia) + "/" + K.dois(e.mes) + "/27"; }], ["Horário", null, function (e) { return e.h; }], ["Setor", function (e) { return e.x.s; }, function (e) { return e.x.s; }]], ordem: 1, sinal: 1, texto: function (e) { return e.x.t + " " + e.x.n; }, max: 15 })) + api.AVISO;
  };
  /* comunicados oficiais; sem cvm.js, cai nas linhas de exemplo */
  function oficiais(c) {
    var V = window.EU_CVM, l = [];
    if (c === "acoes") U.acoes.forEach(function (x) { var e = V.empresa(x.t); if (e) e.docs.forEach(function (d) { l.push({ x: x, d: d }); }); });
    else U.fiis.forEach(function (x) { var f = V.fundo(x.t); if (f) l.push({ x: x, f: f, u: V.ultimo(x.t) }); });
    if (!l.length) return null;
    var ativo = [c === "acoes" ? "Ativo" : "Fundo", function (e) { return e.x.t; }, function (e) { return K.nome(e.x); }];
    if (c === "acoes") return '<p class="sub">Documentos oficiais que as companhias entregaram à CVM</p>' + K.card("Comunicados das companhias", K.grade({ itens: function () { return l; }, cols: [ativo, ["Comunicado", null, function (e) { return '<span class="ass"><small class="mut">' + e.d.c + '</small>' + K.esc(V.curto(e.d.a)) + '</span>'; }], ["Data", function (e) { return e.d.d; }, function (e) { return V.data(e.d.d); }], ["", null, function (e) { return V.fora(e.d.u, "Abrir na CVM"); }]], ordem: 2, sinal: -1, texto: function (e) { return e.x.t + " " + e.x.n + " " + e.d.a; }, grupo: function (e) { return e.d.c; }, max: 20 }) + '<p class="aviso">' + V.fonteIpe() + ' Aparecem os 20 mais recentes de cada empresa.</p>');
    var sem = U.fiis.filter(function (x) { return !V.fundo(x.t); }).map(function (x) { return x.t; });
    return '<p class="sub">Último informe mensal de cada fundo e o atalho para os documentos dele</p>' + K.card("Documentos dos fundos", K.grade({ itens: function () { return l; }, cols: [ativo, ["Último informe", function (e) { return e.u.ref; }, function (e) { return "Informe mensal de " + V.mes(e.u.ref); }], ["Entregue em", function (e) { return e.u.entregue; }, function (e) { return V.data(e.u.entregue); }], ["", null, function (e) { return V.fora(V.fnet(e.f.cnpj), "Abrir no FNET"); }]], ordem: 2, sinal: -1, texto: function (e) { return e.x.t + " " + e.x.n; }, max: 30 }) + '<p class="aviso">' + V.fonteFii() + ' Fatos relevantes e relatórios ficam no FNET, o sistema oficial da B3, e não vêm no arquivo aberto da CVM.' + (sem.length ? " Sem informe neste arquivo: " + sem.join(", ") + "." : "") + '</p>');
  }
  P.fatos = function (p, q, b, api) {
    var c = q.get("c"); if (!U[c]) c = p.abas[0];
    var real = oficiais(c);
    if (real) return api.cab(p) + abas(p, c) + real + api.AVISO;
    var tipos = c === "fiis" ? ["Relatório gerencial", "Aviso aos cotistas", "Fato relevante", "Informe mensal"] : ["Fato relevante", "Comunicado ao mercado", "Aviso aos acionistas", "Ata de reunião"], r = K.rnd(c + "fatos");
    var l = U[c].slice(0, 16).map(function (x, i) { return { x: x, tipo: tipos[Math.floor(r(0, 4))], d: 5 - Math.floor(i / 4) }; });
    return api.cab(p) + sub + abas(p, c) + K.card("Publicados recentemente", K.grade({ itens: function () { return l; }, cols: [["Ativo", function (e) { return e.x.t; }, function (e) { return K.nome(e.x); }], ["Documento", function (e) { return e.tipo; }, function (e) { return e.tipo + " (exemplo)"; }], ["Data", null, function (e) { return K.dois(e.d) + "/12/26"; }], ["", null, function () { return '<span class="mut">Abrir na CVM</span>'; }]], texto: function (e) { return e.x.t + " " + e.x.n; }, grupo: function (e) { return e.tipo; }, max: 16 })) + api.AVISO;
  };
  P.ipos = function (p, q, b, api) {
    return api.cab(p) + breve("Ofertas em andamento", "Vai listar as ofertas de ações registradas na CVM, com prazo de reserva e estreia.") +
      K.card("O que é um IPO", '<p>É a primeira venda de ações de uma empresa na bolsa. Os documentos da oferta ficam na CVM e mostram os riscos, o preço e o uso do dinheiro.</p>') + api.AVISO;
  };


  /* ---------- meu preço-alvo (funciona de verdade, guardado no navegador) ---------- */
  P.preco = function (p, q, b, api) {
    var alvos = ler("eu_alvos", [{ t: "PETR4", v: 34, lado: "cair" }, { t: "HGLG11", v: 165, lado: "subir" }]), id = K.id("al");
    var lista = function () {
      if (!alvos.length) return '<p class="mut">Nenhum alerta ainda.</p>';
      return K.tb(["Ativo", "Avisar quando", "Seu preço", "Preço atual", "Falta", ""], alvos.map(function (a, i) { var x = K.qualquer(a.t); if (!x) return [K.esc(a.t), "", "", "", "", '<button type="button" class="btn o sm" data-x="' + i + '">Remover</button>']; var falta = (a.v / x.p - 1) * 100; return [K.nome(x), a.lado === "cair" ? "cair até" : "subir até", K.din(x, a.v), K.din(x), K.pct(falta), '<button type="button" class="btn o sm" data-x="' + i + '">Remover</button>']; }));
    };
    var form = '<div class="form" id="' + id + '"><label>Ativo<input class="inp" data-f="t" placeholder="Ex.: VALE3" value="' + K.esc(q.get("t") || "") + '"></label><label>Preço que você quer<input class="inp" data-f="v" inputmode="decimal" placeholder="0,00"></label><button type="button" class="btn p" data-add>Criar alerta</button></div><p class="aviso" id="' + id + 'm"></p>';
    K.depois(function (m) {
      var f = m.querySelector("#" + id), l = m.querySelector("#" + id + "l"), msg = m.querySelector("#" + id + "m");
      f.querySelector("[data-add]").onclick = function () {
        var x = K.qualquer(f.querySelector("[data-f=t]").value.trim()), v = K.lerNum(f.querySelector("[data-f=v]").value);
        if (!x || !(v > 0)) { msg.textContent = "Digite um código da lista e um preço maior que zero."; return; }
        alvos.unshift({ t: x.t, v: v, lado: v < x.p ? "cair" : "subir" }); guardar("eu_alvos", alvos); msg.textContent = "Alerta salvo."; l.innerHTML = lista();
      };
      l.onclick = function (e) { var bt = e.target.closest("[data-x]"); if (bt) { alvos.splice(+bt.getAttribute("data-x"), 1); guardar("eu_alvos", alvos); l.innerHTML = lista(); } };
    });
    return api.cab(p) + nota(U.acoes) + K.card("Novo alerta", form) + K.card("Meus alertas", '<div id="' + id + 'l">' + lista() + '</div><p class="aviso">O alerta fica salvo. O aviso por e-mail ou Telegram ainda não está ligado.</p>') + api.AVISO;
  };

  /* ---------- calculadoras ---------- */
  P.calcs = function (p, q, b, api) {
    return api.cab(p) + '<div class="gridc">' + CALCS.map(function (c) { return '<a class="tc" href="#/calculadoras/' + c[0] + '"><b>' + c[1] + '</b><span>' + c[2] + '</span></a>'; }).join("") + '</div>' + api.AVISO;
  };
  var CALC = window.EU_CALC(K); /* contas em ../calc.js */
  P.calc = function (p, q, b, api) {
    var slug = p.r.split("/")[1], c = CALC[slug]; if (!c) return null;
    var id = K.id("cl");
    K.depois(function (m) {
      var f = m.querySelector("#" + id), o = m.querySelector("#" + id + "r");
      var run = function () { var v = {}; c.c.forEach(function (x) { v[x[0]] = K.lerNum(f.querySelector("[data-f=" + x[0] + "]").value) || 0; }); var r = c.f(v); o.innerHTML = K.kps(r.k) + (r.extra ? '<div class="sobe">' + r.extra + '</div>' : '') + (r.nota ? '<p class="aviso">' + r.nota + '</p>' : ''); };
      f.oninput = run; run();
    });
    return api.cab(p) + K.card("Seus números", '<div class="form" id="' + id + '">' + c.c.map(function (x) { return '<label>' + x[1] + '<input class="inp" inputmode="decimal" data-f="' + x[0] + '" value="' + x[2] + '"></label>'; }).join("") + '</div>') + K.card("Resultado", '<div id="' + id + 'r" aria-live="polite"></div>') +
      K.card("Outras calculadoras", '<div class="gridl">' + CALCS.filter(function (x) { return x[0] !== slug; }).map(function (x) { return '<a class="tl" href="#/calculadoras/' + x[0] + '">' + x[1] + '</a>'; }).join("") + '</div>') + api.AVISO;
  };
})();
