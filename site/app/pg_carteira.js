/* Minha carteira: resumo e abas. A carteira da pessoa nasce vazia; o exemplo (números fictícios) só aparece se ela pedir e nunca grava nada. */
(function () {
  var K = window.EU_KIT, P = window.EU_PAGES;
  var EXEMPLO = false; try { EXEMPLO = sessionStorage.getItem("eu_exemplo") === "1"; } catch (e) { }
  var guardar = function (k, v) { if (EXEMPLO) return; try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
  var ler = function (k, padrao) { try { return JSON.parse(localStorage.getItem(k)) || padrao; } catch (e) { return padrao; } };
  var CLASSE = { acoes: "Ações", fiis: "FIIs", etfs: "ETFs", bdrs: "BDRs", stocks: "Stocks", reits: "REITs", criptomoedas: "Criptomoedas", rf: "Renda fixa" };
  var qtd = function (v) { return Number(v).toLocaleString("pt-BR", { maximumFractionDigits: 8 }); }; /* cripto tem fração */
  /* carteira, código, quantidade, preço médio */
  var BASE = EXEMPLO ? {
    b3: [["PETR4", 400, 29.33], ["VALE3", 200, 54.87], ["ITUB4", 500, 25.28], ["WEGE3", 150, 34.31], ["HGLG11", 120, 136.05], ["KNCR11", 200, 87.29], ["IVVB11", 40, 333.68]],
    man: [["BBAS3", 300, 23.39], ["MXRF11", 1500, 8.64], ["BOVA11", 80, 121.52], ["AAPL34", 120, 52.46]],
    out: [["TAEE11", 250, 29.76], ["XPML11", 90, 95.80], ["rf:CDB 110% do CDI", 1, 25000], ["rf:Tesouro IPCA+ 2035", 1, 18000]]
  } : {};
  var lanc = function () { return EXEMPLO ? [] : ler("eu_lanc", []); };

  var quando = function (d) { var m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(d || ""); return m ? m[3] * 10000 + m[2] * 100 + +m[1] : 0; };
  /* operações de uma carteira na ordem em que aconteceram: as do exemplo e depois as lançadas, por data.
     A lista guardada tem a mais nova primeiro, por isso é invertida antes de ordenar. */
  function linhasDe(id, meus) {
    return (BASE[id] || []).map(function (l) { return { t: l[0], q: l[1], pm: l[2], cart: id, op: "Compra" }; }).concat(meus.filter(function (l) { return l.cart === id; }).reverse().sort(function (a, b) { return quando(a.data) - quando(b.data); }));
  }
  /* quanto das vendas de um ativo passou do que havia na carteira naquele momento */
  function excesso(id, meus, t) {
    var q = 0, e = 0;
    linhasDe(id, meus).forEach(function (l) { if (l.t !== t) return; if (l.op === "Venda") { e += Math.max(0, l.q - q); q = Math.max(0, q - l.q); } else q += l.q; });
    return e;
  }

  function posicoes(c) {
    var ids = c ? [c.id] : Object.keys(BASE).concat(lanc().map(function (l) { return l.cart; })), mapa = {}, vistos = {};
    ids.forEach(function (id) {
      if (vistos[id]) return; vistos[id] = 1;
      linhasDe(id, lanc()).forEach(function (l) {
        var p = mapa[l.t] || (mapa[l.t] = { t: l.t, q: 0, custo: 0, carts: {} });
        var tem = p.carts[id] || 0;
        if (l.op === "Venda") { var pm = p.q ? p.custo / p.q : 0, q = Math.min(l.q, tem); p.q = Math.round((p.q - q) * 1e8) / 1e8; p.custo = p.q ? p.custo - pm * q : 0; p.carts[id] = Math.round((tem - q) * 1e8) / 1e8; }
        else { p.q += l.q; p.custo += l.q * l.pm; p.carts[id] = tem + l.q; }
      });
    });
    return Object.keys(mapa).map(function (t) {
      var p = mapa[t]; if (!p.q) return null;
      var x = t.indexOf("rf:") === 0 ? null : K.qualquer(t);
      var nomeRf = t.slice(3), preco = x ? x.p * (x.cur === "US$" ? K.GV.dolar[0] : 1) /* ativo em dólar entra em reais pelo PTAX */ : p.custo / p.q * (nomeRf.indexOf("CDB") === 0 ? 1.098 : 1.072);
      p.x = x; p.cl = x ? x.cl : "rf"; p.nome = x ? x.t : nomeRf; p.preco = preco; p.valor = p.q * preco; p.lucro = p.valor - p.custo; p.rent = p.custo ? p.lucro / p.custo * 100 : 0;
      p.prov = x && x.dy ? p.valor * x.dy / 100 : 0; p.dup = Object.keys(p.carts).filter(function (k) { return p.carts[k] > 0; }).length > 1;
      return p;
    }).filter(Boolean);
  }
  var soma = function (l, f) { return l.reduce(function (s, p) { return s + p[f]; }, 0); };
  function porClasse(pos) { var g = {}; pos.forEach(function (p) { (g[p.cl] = g[p.cl] || []).push(p); }); return Object.keys(g).map(function (k) { return { cl: k, l: g[k], valor: soma(g[k], "valor"), custo: soma(g[k], "custo"), prov: soma(g[k], "prov") }; }).sort(function (a, b) { return b.valor - a.valor; }); }
  var nomePos = function (p) { return (p.x ? K.nome(p.x) : '<span class="atv">' + window.logo("RF") + '<span><b>' + K.esc(p.nome) + '</b><small>Renda fixa</small></span></span>') + (p.dup ? ' <span class="chip dep" title="Está em mais de uma carteira">⚠</span>' : ''); };
  var MESES = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
  /* ---------- histórico de exemplo da carteira ----------
     Um só cálculo alimenta gráficos e tabela: 30 meses de dias úteis, com aportes e proventos simulados,
     terminando exatamente no patrimônio e no valor aplicado de hoje. Com lançamentos reais, troca-se só esta função. */
  var UTEIS = 630, guardado = {};
  function historico(pos) {
    var v = soma(pos, "valor"), cu = soma(pos, "custo"), pr = soma(pos, "prov"), chave = v.toFixed(2) + "|" + cu.toFixed(2);
    if (guardado[chave]) return guardado[chave];
    var dias = [], d = new Date(K.HOJE), i;
    while (dias.length < UTEIS) { if (d.getDay() % 6) dias.unshift(new Date(d)); d.setDate(d.getDate() - 1); }
    var r = K.rnd("historico131"), ruido = [], c = [], div = [], inv = [];
    for (i = 0; i < UTEIS; i++) ruido.push(Math.sqrt(-2 * Math.log(r(1e-9, 1))) * Math.cos(2 * Math.PI * r(0, 1)) * 0.0062);
    var media = ruido.reduce(function (s, x) { return s + x; }, 0) / UTEIS; ruido = ruido.map(function (x) { return x - media; });
    for (i = 0; i < UTEIS; i++) { c.push(i && i % 21 === 0 ? r(0.3, 1.7) : 0); div.push(i % 21 === 10 ? r(0.5, 1.5) : 0); }
    var pesos = c.reduce(function (s, x) { return s + x; }, 0), ap = 0;
    c = c.map(function (x, k) { return k ? x / pesos * cu * 0.45 : cu * 0.55; });
    c.forEach(function (x) { ap += x; inv.push(ap); });
    div = div.map(function (x, k) { return x * pr / 12 * (inv[k] / cu); });
    var ano = div.slice(-252).reduce(function (s, x) { return s + x; }, 0) || 1;
    div = div.map(function (x, k) { return k >= UTEIS - 252 ? x * pr / ano : x; });
    var roda = function (media) { var V = [], x = 0, k; for (k = 0; k < UTEIS; k++) { x = k ? (x + c[k]) * (1 + ruido[k] + media) - div[k] : c[0]; V.push(x); } return V; };
    var lo = -0.01, hi = 0.01;
    for (i = 0; i < 60; i++) { var meio = (lo + hi) / 2; if (roda(meio)[UTEIS - 1] > v) hi = meio; else lo = meio; }
    return (guardado[chave] = { dias: dias, V: roda(lo), inv: inv, c: c, div: div, ret: ruido.map(function (x, k) { return k ? x + lo : 0; }) });
  }
  var PERS = ["Mês", "6 meses", "Ano", "12 meses", "24 meses", "Início"];
  /* posição, no histórico, do dia que serve de base para o período */
  function base(h, per) {
    var n = h.dias.length, i = n - 1;
    if (per === "Mês") { while (i > 0 && h.dias[i].getMonth() === h.dias[n - 1].getMonth()) i--; return i; }
    if (per === "Ano") { while (i > 0 && h.dias[i].getFullYear() === h.dias[n - 1].getFullYear()) i--; return i; }
    var q = { "6 meses": 126, "6M": 126, "12 meses": 252, "1A": 252, "24 meses": 504 }[per];
    return q ? Math.max(0, n - 1 - q) : 0;
  }
  var cdiAno = function () { return K.GV.cdi[0] / 100; };
  function medidas(h, a) {
    var b = h.dias.length - 1, n = b - a, prod = 1, s = 0, s2 = 0, ap = 0, pv = 0, i;
    for (i = a + 1; i <= b; i++) { var x = h.ret[i]; prod *= 1 + x; s += x; s2 += x * x; ap += h.c[i]; pv += h.div[i]; }
    var cdi = Math.pow(1 + cdiAno(), n / 252) - 1, curto = n < 40, vol = Math.sqrt(Math.max(0, s2 / n - s / n * s / n) * 252);
    return { rent: (prod - 1) * 100, retorno: h.V[b] - h.V[a] - ap + pv, cdi: cdi * 100, doCdi: !curto && prod > 1 && cdi > 0 ? (prod - 1) / cdi * 100 : null,
      vol: curto ? null : vol * 100, sharpe: curto || !vol ? null : (Math.pow(prod, 252 / n) - 1 - cdiAno()) / vol };
  }
  function acumulado(h, a, fator) { var l = [], x = 1, i; for (i = a; i < h.dias.length; i++) { if (i > a) x *= 1 + fator(i); l.push({ d: h.dias[i], v: (x - 1) * 100 }); } return l; }
  var cdiDia = function () { return Math.pow(1 + cdiAno(), 1 / 252) - 1; };
  var trecho = function (h, a, l) { return l.slice(a).map(function (v, i) { return { d: h.dias[a + i], v: v }; }); };
  var emReais = function (y, cheio) { return cheio ? K.brl(y) : "R$ " + K.num(y / 1000, 0) + " mil"; };
  var SIMULADO = "Exemplo: a evolução dia a dia é simulada. Posições e preços de hoje vêm da carteira.";
  function evolucao(pos) {
    var h = historico(pos);
    return K.grafico("Evolução do patrimônio", { periodos: ["6M", "1A", "Início"], per: "1A", fmt: emReais, legenda: K.legenda([["Patrimônio", "#17805E"], ["Valor aplicado", "#B4662A"]]), nota: SIMULADO,
      series: function (per) { var a = base(h, per); return [{ n: "Patrimônio", c: "#17805E", p: trecho(h, a, h.V) }, { n: "Aplicado", c: "#B4662A", p: trecho(h, a, h.inv) }]; } });
  }
  function classes(pos) {
    var t = soma(pos, "valor");
    return porClasse(pos).map(function (g) {
      return '<details class="classe"' + (g.cl === "acoes" ? " open" : "") + '><summary><b>' + CLASSE[g.cl] + '</b><span>' + g.l.length + ' ativos</span><span>' + K.brl(g.valor) + '</span>' + K.pct((g.valor / g.custo - 1) * 100) + '<span>' + K.pc(g.valor / t * 100, 1) + '</span></summary>' +
        K.tb(["Ativo", "Quantidade", "Preço médio", "Preço atual", "Rentabilidade", "Valor total", "% da carteira"], g.l.sort(function (a, b) { return b.valor - a.valor; }).map(function (p) { return [nomePos(p), p.cl === "rf" ? "—" : qtd(p.q), K.brl(p.custo / p.q), K.brl(p.preco), K.pct(p.rent), K.brl(p.valor), K.pc(p.valor / t * 100, 1)]; })) + '</details>';
    }).join("");
  }
  function provMes(pos) { var ano = soma(pos, "prov"), r = K.rnd("prov"); return MESES.map(function (m, i) { return [m, ano / 12 * r(0.5, 1.6)]; }); }
  var curto = function (v) { return v >= 1000 ? K.num(v / 1000, 1) + " mil" : K.num(v, 0); };
  var vazia = '<div class="empty"><b>Sua carteira ainda está vazia</b><span>Adicione o seu primeiro lançamento para ver patrimônio, rentabilidade e proventos.</span><div><a class="btn p" href="#/carteira/lancamentos">Adicionar lançamento</a><a class="btn o" href="#" data-exemplo="1">Ver uma carteira de exemplo</a><a class="btn o dis">Importar planilha (em breve)</a></div></div>';
  /* legenda embaixo do gráfico, com o mesmo traço da linha */
  var leg = function (l) { return '<div class="leg-g">' + l.map(function (x) { return '<span><i style="border-top:2px ' + (x[2] ? "dashed " : "solid ") + x[1] + '"></i>' + x[0] + '</span>'; }).join("") + '</div>'; };
  var CARTEIRAS = { b3: "Carteira B3", man: "Carteira manual", out: "Outra corretora" };
  function alocacao(pos, por) {
    var itens;
    if (por === "Ativo") {
      var o = pos.slice().sort(function (a, b) { return b.valor - a.valor; });
      itens = o.slice(0, 7).map(function (p) { return [K.esc(p.nome), p.valor]; });
      if (o.length > 7) itens.push(["Outros " + (o.length - 7), soma(o.slice(7), "valor")]);
    } else if (por === "Carteira") {
      var g = {}; pos.forEach(function (p) { Object.keys(p.carts).forEach(function (k) { if (p.carts[k] > 0) g[k] = (g[k] || 0) + p.carts[k] * p.preco; }); });
      itens = Object.keys(g).map(function (k) { return [CARTEIRAS[k] || "Nova carteira", g[k]]; }).sort(function (a, b) { return b[1] - a[1]; });
    } else itens = porClasse(pos).map(function (g) { return [CLASSE[g.cl], g.valor]; });
    var t = soma(pos, "valor");
    return K.rosca(itens) + '<p class="aloc-t"><span>Total</span><b>' + K.brl(t) + '</b></p>';
  }
  function tabela(h, per) {
    var cols = [["Período", base(h, per)], ["Mês", base(h, "Mês")], ["Ano", base(h, "Ano")], ["12 meses", base(h, "12 meses")], ["24 meses", base(h, "24 meses")], ["Início", 0]];
    var m = cols.map(function (c) { return medidas(h, c[1]); });
    var cor = function (v, txt) { return '<span class="pc ' + (v > 0 ? "pos" : v < 0 ? "neg" : "") + '">' + txt + '</span>'; };
    var ou = function (v, f) { return v == null ? "—" : f(v); };
    var linhas = [["Rentabilidade", function (x) { return cor(x.rent, K.pc(x.rent)); }], ["Retorno (R$)", function (x) { return cor(x.retorno, K.num(x.retorno)); }],
      ["CDI", function (x) { return K.pc(x.cdi); }], ["% do CDI", function (x) { return ou(x.doCdi, function (v) { return K.num(v, 0) + "%"; }); }],
      ["Volatilidade", function (x) { return ou(x.vol, K.pc); }], ["Sharpe", function (x) { return ou(x.sharpe, K.num); }]];
    return K.tb([""].concat(cols.map(function (c) { return c[0]; })), linhas.map(function (l) { return ["<b>" + l[0] + "</b>"].concat(m.map(l[1])); }), "tb-res");
  }
  function painel(pos) {
    var h = historico(pos), per = "12 meses", idP = K.id("pp"), idR = K.id("pr"), idE = K.id("pe"), idT = K.id("pt");
    function desenha(m) {
      var a = base(h, per), r = m.querySelector("#" + idR), e = m.querySelector("#" + idE);
      if (!r || !e) return;
      window.EU_FICHA.linhas(r, [{ n: "Carteira", c: "#17805E", p: acumulado(h, a, function (i) { return h.ret[i]; }) }, { n: "CDI", c: "#3B6FB6", tr: true, p: acumulado(h, a, cdiDia) }], function (y) { return K.num(y, 1) + "%"; }, "Rentabilidade da carteira e do CDI");
      window.EU_FICHA.linhas(e, [{ n: "Carteira", c: "#17805E", p: trecho(h, a, h.V) }, { n: "Valor investido", c: "#B4662A", p: trecho(h, a, h.inv) }], emReais, "Evolução patrimonial");
      m.querySelector("#" + idT).innerHTML = tabela(h, per);
    }
    K.aoClicar(idP, function (v, m) { per = v; desenha(m); });
    K.depois(function (m) { desenha(m); K.aoRedimensionar(function () { desenha(m); }); });
    return '<div class="filtro-p"><span class="mut">Período</span>' + K.botoes(idP, PERS, per) + '</div><div class="painel-c"><div>' +
      K.card("Rentabilidade", '<div id="' + idR + '"></div>' + leg([["Carteira", "#17805E"], ["CDI", "#3B6FB6", 1]])) +
      K.card("Resumo da carteira", '<div id="' + idT + '"></div>') + '</div><div>' +
      K.troca("Alocação patrimonial", ["Classe", "Ativo", "Carteira"], function (v) { return alocacao(pos, v); }) +
      K.card("Evolução patrimonial (R$)", '<div id="' + idE + '"></div>' + leg([["Carteira", "#17805E"], ["Valor investido", "#B4662A"]])) + '</div></div><p class="aviso painel-n">' + SIMULADO + '</p>';
  }
  function resumo(c) {
    var pos = posicoes(c), v = soma(pos, "valor"), cu = soma(pos, "custo"), pr = soma(pos, "prov");
    if (!pos.length) return vazia;
    var h = historico(pos), tudo = medidas(h, 0);
    var k = K.kps([["Patrimônio total", K.brl(v), "aplicado: " + K.brl(cu)], ["Lucro total", K.brl(tudo.retorno), "preço e proventos, desde o início"], ["Proventos em 12 meses", K.brl(pr), "média de " + K.brl(pr / 12) + " por mês"], ["Rentabilidade", K.pct(tudo.rent), "desde o início" + (tudo.doCdi == null ? "" : " · " + K.num(tudo.doCdi, 0) + "% do CDI")]], "topo4");
    return k + painel(pos) +
      K.card("Meus ativos", classes(pos), '<a class="btn o sm" href="#/carteira/lancamentos">Lançar</a>') +
      '<div class="two-c">' + K.card("Proventos por mês", K.barras(provMes(pos), curto), '<a class="mais" href="#/carteira/proventos">Ver proventos</a>') + K.card("Maiores altas e baixas da carteira", pos.filter(function (p) { return p.x; }).sort(function (a, b) { return b.rent - a.rent; }).filter(function (p, i, l) { return i < 3 || i >= l.length - 3; }).map(function (p) { return K.linha(p.x, '<b>' + K.brl(p.lucro) + '</b>' + K.pct(p.rent)); }).join("")) + '</div>';
  }
  function topo(api, titulo, r) { var c = api.atual(); return '<div class="crumb"><a href="#/">Início</a> › Minha carteira</div><div class="ph"><div><h1>' + titulo + '</h1></div></div>' + api.cartTop(r); }
  P.carteira = function (p, a, b, api) {
    var c = api.atual();
    return topo(api, "Resumo", "carteira") + resumo(c) + api.AVISO;
  };

  var ABA = {
    rentabilidade: function (pos) {
      var h = historico(pos), ano = medidas(h, base(h, "12 meses"));
      var rib = K.rnd("ibov"), ib = h.dias.map(function () { return (rib(-1, 1) + rib(-1, 1) + rib(-1, 1)) * 0.0105 + 0.0003; });
      var g = K.grafico("Sua carteira contra os índices", { periodos: ["6M", "1A", "Início"], per: "1A", fmt: function (y) { return K.num(y, 1) + "%"; }, legenda: K.legenda([["Carteira", "#17805E"], ["CDI", "#3B6FB6"], ["Ibovespa", "#B4662A"]]), nota: SIMULADO,
        series: function (per) { var a = base(h, per); return [{ n: "Carteira", c: "#17805E", p: acumulado(h, a, function (i) { return h.ret[i]; }) }, { n: "CDI", c: "#3B6FB6", tr: true, p: acumulado(h, a, cdiDia) }, { n: "Ibovespa", c: "#B4662A", p: acumulado(h, a, function (i) { return ib[i]; }) }]; } });
      var meses = {}, pico = 1, x = 1, queda = 0;
      h.ret.forEach(function (r, i) { var d = h.dias[i], k = d.getFullYear() + "-" + d.getMonth(); if (i) meses[k] = (1 + (meses[k] || 0)) * (1 + r) - 1; x *= 1 + r; pico = Math.max(pico, x); queda = Math.min(queda, x / pico - 1); });
      var anos = h.dias.map(function (d) { return d.getFullYear(); }).filter(function (a, i, l) { return l.indexOf(a) === i; }).reverse();
      var mm = K.tb(["Ano"].concat(MESES).concat(["No ano"]), anos.map(function (a) { var t = 1, l = MESES.map(function (m, i) { var r = meses[a + "-" + i]; if (r == null) return "—"; t *= 1 + r; return K.pct(r * 100); }); return [a].concat(l).concat([K.pct((t - 1) * 100)]); }), "tb-m");
      var doze = Object.keys(meses).slice(-12);
      return g + K.card("Mês a mês", mm) + K.card("Risco", K.kps([["Volatilidade em 12 meses", K.pc(ano.vol)], ["Índice de Sharpe", K.num(ano.sharpe)], ["Maior queda (drawdown)", K.pct(queda * 100)], ["Meses positivos", doze.filter(function (k) { return meses[k] > 0; }).length + " de " + doze.length]]));
    },
    patrimonio: function (pos) {
      var t = soma(pos, "valor");
      return evolucao(pos) + '<div class="two-c">' + K.card("Por classe", K.rosca(porClasse(pos).map(function (g) { return [CLASSE[g.cl], g.valor]; }))) + K.card("Por corretora", K.rosca([["Corretora A", t * 0.62], ["Corretora B", t * 0.24], ["Lançado à mão", t * 0.14]])) + '</div>' +
        K.card("Maiores posições", K.faixas(pos.slice().sort(function (a, b) { return b.valor - a.valor; }).slice(0, 8).map(function (p) { return [K.esc(p.nome), p.valor / t * 100]; }))) +
        K.card("Liquidez", K.tb(["Prazo para virar dinheiro", "Valor", "% do total"], [["2 dias úteis (bolsa)", K.brl(t - soma(pos.filter(function (p) { return p.cl === "rf"; }), "valor")), K.pc((1 - soma(pos.filter(function (p) { return p.cl === "rf"; }), "valor") / t) * 100, 1)], ["No vencimento (renda fixa)", K.brl(soma(pos.filter(function (p) { return p.cl === "rf"; }), "valor")), K.pc(soma(pos.filter(function (p) { return p.cl === "rf"; }), "valor") / t * 100, 1)]]));
    },
    proventos: function (pos) {
      var pr = soma(pos, "prov"), l = pos.filter(function (p) { return p.prov > 0; }).sort(function (a, b) { return b.prov - a.prov; });
      return K.kps([["Recebidos em 12 meses", K.brl(pr)], ["Média por mês", K.brl(pr / 12)], ["A receber neste mês", K.brl(pr / 14)], ["Dividend yield da carteira", K.pc(pr / soma(pos, "valor") * 100)]], "topo4") +
        K.card("Por mês", K.barras(provMes(pos), curto)) + '<div class="two-c">' + K.card("Por ativo, em 12 meses", K.tb(["Ativo", "Recebido", "Sobre o que você pagou"], l.map(function (p) { return [nomePos(p), K.brl(p.prov), K.pc(p.prov / p.custo * 100)]; }))) + K.card("Por classe", K.rosca(porClasse(l).map(function (g) { return [CLASSE[g.cl], g.prov]; }))) + '</div>';
    },
    rebalanceamento: function (pos) {
      var t = soma(pos, "valor"), g = porClasse(pos), metas = ler("eu_metas_cl", { acoes: 40, fiis: 25, rf: 25, etfs: 7, bdrs: 3 }), id = K.id("rb");
      /* classe que tem meta mas ainda não tem ativo também aparece, senão a soma não fecha */
      Object.keys(metas).forEach(function (cl) { if (metas[cl] > 0 && CLASSE[cl] && !g.some(function (x) { return x.cl === cl; })) g.push({ cl: cl, valor: 0 }); });
      var sai = function () {
        var tot = g.reduce(function (s, x) { return s + (metas[x.cl] || 0); }, 0);
        return K.tb(["Classe", "Hoje", "Sua meta", "Diferença"], g.map(function (x) { var dif = t * (metas[x.cl] || 0) / 100 - x.valor; return [CLASSE[x.cl], K.pc(x.valor / t * 100, 1), K.pc(metas[x.cl] || 0, 1), '<span class="pc ' + (dif >= 0 ? "pos" : "neg") + '">' + (dif >= 0 ? "faltam " : "sobram ") + K.brl(Math.abs(dif)) + '</span>']; })) + (Math.round(tot) !== 100 ? '<p class="aviso">Suas metas somam ' + K.num(tot, 0) + '%. Ajuste para fechar 100%.</p>' : '<p class="aviso">Conta feita sobre as metas que você digitou. Não é sugestão de compra ou venda.</p>');
      };
      K.depois(function (m) { m.querySelector("#" + id).oninput = function (e) { metas[e.target.getAttribute("data-c")] = K.lerNum(e.target.value) || 0; guardar("eu_metas_cl", metas); m.querySelector("#" + id + "r").innerHTML = sai(); }; });
      return K.card("Sua divisão ideal (%)", '<div class="form" id="' + id + '">' + g.map(function (x) { return '<label>' + CLASSE[x.cl] + '<input class="inp" inputmode="decimal" data-c="' + x.cl + '" value="' + (metas[x.cl] || 0) + '"></label>'; }).join("") + '</div>') + K.card("Quanto falta em cada classe", '<div id="' + id + 'r">' + sai() + '</div>');
    },
    metas: function (pos) {
      var v = soma(pos, "valor"), pr = soma(pos, "prov") / 12, m0 = ler("eu_meta", { alvo: 500000, renda: 3000, ap: 2000 }), id = K.id("mt");
      var sai = function () {
        var i = Math.pow(1.10, 1 / 12) - 1, x = v, n = 0; while (x < m0.alvo && n < 1200) { x = x * (1 + i) + m0.ap; n++; }
        return '<h4>Patrimônio</h4>' + K.faixas([["Alcançado", m0.alvo ? Math.min(100, v / m0.alvo * 100) : 0]]) + '<p>' + K.brl(v) + ' de ' + K.brl(m0.alvo) + '. ' + (n >= 1200 ? "Com esse aporte passa de 100 anos." : n === 0 ? "Meta alcançada." : "Faltam cerca de " + Math.floor(n / 12) + " anos e " + (n % 12) + " meses, aportando " + K.brl(m0.ap) + " por mês a 10% ao ano.") + '</p><h4>Renda por mês</h4>' + K.faixas([["Alcançado", m0.renda ? Math.min(100, pr / m0.renda * 100) : 0]]) + '<p>' + K.brl(pr) + ' de ' + K.brl(m0.renda) + ' por mês.</p>';
      };
      K.depois(function (m) { m.querySelector("#" + id).oninput = function (e) { m0[e.target.getAttribute("data-c")] = K.lerNum(e.target.value) || 0; guardar("eu_meta", m0); m.querySelector("#" + id + "r").innerHTML = sai(); }; });
      return K.card("Suas metas", '<div class="form" id="' + id + '">' + [["alvo", "Patrimônio que quer ter (R$)"], ["renda", "Renda por mês que quer (R$)"], ["ap", "Aporte por mês (R$)"]].map(function (c) { return '<label>' + c[1] + '<input class="inp" inputmode="decimal" data-c="' + c[0] + '" value="' + K.num(m0[c[0]]) + '"></label>'; }).join("") + '</div>') + K.card("Onde você está", '<div id="' + id + 'r">' + sai() + '</div>');
    },
    "imposto-de-renda": function (pos) {
      var vend = 12400;
      return K.card("Isenção de ações neste mês", K.faixas([["Vendido", vend / 20000 * 100]]) + '<p>' + K.brl(vend) + ' de ' + K.brl(20000) + '. Até esse limite de vendas no mês, o lucro em operação comum com ações é isento.</p>') +
        K.card("Imposto por mês (DARF)", K.tb(["Mês", "Vendas de ações", "Lucro tributável", "Imposto", "Situação"], [["Nov/26", K.brl(34200), K.brl(1850), K.brl(277.5), "Pago"], ["Out/26", K.brl(8100), K.brl(0), K.brl(0), "Isento"], ["Set/26", K.brl(26500), K.brl(920), K.brl(138), "Pago"], ["Ago/26", K.brl(0), K.brl(0), K.brl(0), "Sem vendas"]])) +
        K.card("Posição em 31/12 para a declaração", K.tb(["Ativo", "Quantidade", "Custo total"], pos.map(function (p) { return [nomePos(p), p.cl === "rf" ? "—" : qtd(p.q), K.brl(p.custo)]; }))) + '<p class="aviso">Exemplo de como fica. A apuração de verdade precisa de todos os lançamentos e da lei vigente.</p>';
    },
    "integracao-b3": function () {
      return K.card("Trazer da B3 sozinho", '<ol class="passos"><li><b>Autorizar na Área do Investidor da B3.</b> Você libera o euanaliso só para leitura.</li><li><b>Sincronizar.</b> Posições e proventos entram na carteira "Carteira B3".</li><li><b>Conferir.</b> A informação pode ter até 4 dias úteis de atraso.</li></ol><a class="btn p dis">Conectar à B3 (em breve)</a>') +
        K.card("O que não vem da B3", '<p>Renda fixa bancária, CRI e CRA, debêntures, termo, aluguel e criptomoedas. Esses você lança à mão.</p>');
    },
    favoritos: function () {
      var fav = ler("eu_fav", ["PETR4", "HGLG11", "IVVB11", "BTC"]), id = K.id("fv");
      var lista = function () { return fav.length ? K.tb(["Ativo", "Preço", "Dia", "12 meses", "", ""], fav.map(function (t, i) { var x = K.qualquer(t); return x ? [K.nome(x), K.din(x), K.pct(x.d), K.pct(x.a), K.mini(x.t, x.a), '<button type="button" class="btn o sm" data-x="' + i + '">Tirar</button>'] : [K.esc(t), "", "", "", "", '<button type="button" class="btn o sm" data-x="' + i + '">Tirar</button>']; })) : '<p class="mut">Nenhum favorito ainda.</p>'; };
      K.depois(function (m) {
        var f = m.querySelector("#" + id), l = m.querySelector("#" + id + "l");
        f.querySelector("button").onclick = function () { var x = K.qualquer(f.querySelector("input").value.trim()); if (x && fav.indexOf(x.t) < 0) { fav.unshift(x.t); guardar("eu_fav", fav); l.innerHTML = lista(); f.querySelector("input").value = ""; } };
        l.onclick = function (e) { var b = e.target.closest("[data-x]"); if (b) { fav.splice(+b.getAttribute("data-x"), 1); guardar("eu_fav", fav); l.innerHTML = lista(); } };
      });
      return K.card("Acompanhar um ativo", '<div class="form" id="' + id + '"><label>Código<input class="inp" placeholder="Ex.: VALE3"></label><button type="button" class="btn p">Adicionar</button></div>') + K.card("Meus favoritos", '<div id="' + id + 'l">' + lista() + '</div>');
    }
  };
  function lancamentos(api, ativo) {
    var c = api.atual(), cart = c ? c.id : ((api.carts().filter(function (x) { return x.o !== "B3"; })[0] || {}).id || "man"), id = K.id("ln"), b3 = c && c.o === "B3";
    var lista = function () {
      var meus = lanc().map(function (l, i) { return { l: l, i: i }; }).filter(function (o) { return !c || o.l.cart === c.id; });
      var base = Object.keys(BASE).filter(function (k) { return !c || k === c.id; }).reduce(function (a, k) { return a.concat(BASE[k].map(function (x, j) { return { l: { t: x[0], q: x[1], pm: x[2], op: "Compra", data: K.dois(3 + j * 3) + "/0" + (2 + j % 7) + "/2026" } }; })); }, []);
      return K.tb(["Data", "Operação", "Ativo", "Quantidade", "Preço", "Total", ""], meus.concat(base).map(function (o) { var l = o.l; return [K.esc(l.data), l.op, K.esc(l.t.replace("rf:", "")), qtd(l.q), K.brl(l.pm), K.brl(l.q * l.pm), o.i != null ? '<button type="button" class="btn o sm" data-x="' + o.i + '">Apagar</button>' : '<span class="mut">exemplo</span>']; }));
    };
    var form = b3 ? '<p class="mut">A carteira sincronizada com a B3 é somente leitura. Escolha outra carteira para lançar.</p>' :
      '<div class="form" id="' + id + '"><label>Operação<select class="inp" data-f="op"><option>Compra</option><option>Venda</option></select></label><label>Ativo<input class="inp" data-f="t" placeholder="Ex.: PETR4" value="' + K.esc(ativo || "") + '"></label><label>Data<input class="inp" data-f="data" value="' + new Date().toLocaleDateString("pt-BR") + '"></label><label>Quantidade<input class="inp" data-f="q" inputmode="decimal" placeholder="0"></label><label>Preço unitário (R$)<input class="inp" data-f="pm" inputmode="decimal" placeholder="0,00"></label><button type="button" class="btn p">Salvar lançamento</button></div><p class="aviso" id="' + id + 'm">Fica guardado na sua conta, em qualquer aparelho.</p>';
    K.depois(function (m) {
      var f = m.querySelector("#" + id), l = m.querySelector("#" + id + "l"), msg = m.querySelector("#" + id + "m");
      if (f) f.querySelector("button").onclick = function () {
        var g = function (n) { return f.querySelector("[data-f=" + n + "]").value.trim(); }, x = K.qualquer(g("t")), q = K.lerNum(g("q")), pm = K.lerNum(g("pm"));
        if (EXEMPLO) { msg.textContent = "Esta é uma carteira de exemplo e não grava lançamentos. Volte para a sua carteira para lançar."; return; }
        if (!x || !(q > 0) || !(pm > 0)) { msg.textContent = "Informe um código da lista, a quantidade e o preço."; return; }
        if (!quando(g("data"))) { msg.textContent = "Escreva a data assim: 05/12/2026."; return; }
        var todos = lanc(), antes = excesso(cart, todos, x.t); todos.unshift({ cart: cart, op: g("op"), t: x.t, data: g("data"), q: q, pm: pm });
        if (excesso(cart, todos, x.t) > antes + 1e-9) { msg.textContent = "Nesta carteira não havia " + qtd(q) + " de " + x.t + " nessa data. Confira a quantidade, a data e a carteira escolhida."; return; }
        guardar("eu_lanc", todos); l.innerHTML = lista(); msg.textContent = g("op") + " de " + x.t + " salva."; f.querySelector("[data-f=q]").value = ""; f.querySelector("[data-f=pm]").value = "";
      };
      if (l) l.onclick = function (e) { var bt = e.target.closest("[data-x]"); if (bt) { var t = lanc(); t.splice(+bt.getAttribute("data-x"), 1); guardar("eu_lanc", t); l.innerHTML = lista(); } };
    });
    var r = K.rnd("aporte");
    return K.card("Novo lançamento" + (c ? " em " + K.esc(c.n) : ""), form) + K.card("Aportes por mês", K.barras(MESES.map(function (m) { return [m, r(800, 6500)]; }), curto)) + K.card("Lançamentos", '<div id="' + id + 'l">' + lista() + '</div>');
  }
  P.carteiraSub = function (p, a, b, api) {
    var k = p.r.split("/")[1], c = api.atual(), corpo;
    if (k === "lancamentos") corpo = lancamentos(api, a && a.get ? a.get("t") : "");
    else {
      var pos = posicoes(c);
      if (!pos.length && k !== "integracao-b3" && k !== "favoritos") corpo = vazia;
      else if (ABA[k]) corpo = ABA[k](pos);
      else return null;
    }
    return topo(api, p.t, p.r) + corpo + api.AVISO;
  };
})();
