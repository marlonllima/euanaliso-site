/* Minha carteira: resumo e abas. Tudo sai dos lançamentos, com preços e proventos reais; as contas ficam em motor.js.
   A carteira da pessoa nasce vazia; o exemplo (lançamentos inventados) só aparece se ela pedir e nunca grava nada. */
(function () {
  var K = window.EU_KIT, P = window.EU_PAGES, M = window.EU_MOTOR, BR = window.EU_BR || { H: {} };
  var EXEMPLO = false; try { EXEMPLO = sessionStorage.getItem("eu_exemplo") === "1"; } catch (e) { }
  var guardar = function (k, v) { if (EXEMPLO) return; try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
  var ler = function (k, padrao) { try { return JSON.parse(localStorage.getItem(k)) || padrao; } catch (e) { return padrao; } };
  var ICONES = {acoes: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M9 5v4\"/><rect width=\"4\" height=\"6\" x=\"7\" y=\"9\" rx=\"1\"/><path d=\"M9 15v2\"/><path d=\"M17 3v2\"/><rect width=\"4\" height=\"8\" x=\"15\" y=\"5\" rx=\"1\"/><path d=\"M17 13v3\"/><path d=\"M3 3v16a2 2 0 0 0 2 2h16\"/></svg>",fiis: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M10 12h4\"/><path d=\"M10 8h4\"/><path d=\"M14 21v-3a2 2 0 0 0-4 0v3\"/><path d=\"M6 10H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-2\"/><path d=\"M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16\"/></svg>",etfs: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z\"/><path d=\"M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12\"/><path d=\"M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17\"/></svg>",bdrs: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20\"/><path d=\"M2 12h20\"/></svg>",stocks: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 22V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528\"/></svg>",reits: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8\"/><path d=\"M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\"/></svg>",criptomoedas: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M11.767 19.089c4.924.868 6.14-6.025 1.216-6.894m-1.216 6.894L5.86 18.047m5.908 1.042-.347 1.97m1.563-8.864c4.924.869 6.14-6.025 1.215-6.893m-1.215 6.893-3.94-.694m5.155-6.2L8.29 4.26m5.908 1.042.348-1.97M7.48 20.364l3.126-17.727\"/></svg>",rf: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M10 18v-7\"/><path d=\"M11.119 2.205a2 2 0 0 1 1.762 0l7.84 3.846A.5.5 0 0 1 20.5 7h-17a.5.5 0 0 1-.22-.949z\"/><path d=\"M14 18v-7\"/><path d=\"M18 18v-7\"/><path d=\"M3 22h18\"/><path d=\"M6 18v-7\"/></svg>"};
  var CLASSE = { acoes: "Ações", fiis: "FIIs", etfs: "ETFs", bdrs: "BDRs", stocks: "Stocks", reits: "REITs", criptomoedas: "Criptomoedas", rf: "Renda fixa" };
  var qtd = function (v) { return Number(v).toLocaleString("pt-BR", { maximumFractionDigits: 8 }); }; /* cripto tem fração */
  /* ---------- preços, dólar e grupo de imposto de cada ativo ---------- */
  var hoje = function () { return M.isoDe(new Date()); };
  /* último valor até o dia; null quando ainda não havia */
  function ate(h, d) { var a = 0, b = h.length; while (a < b) { var m = (a + b) >> 1; if (h[m][0] <= d) a = m + 1; else b = m; } return a ? h[a - 1][1] : null; }
  var SER = window.EU_SERIES || { dolar: [], selic: [] }, serieDolar;
  var dolarEm = function (d) {
    if (!serieDolar) { var novo = BR.H.dolar || []; serieDolar = SER.dolar.filter(function (x) { return !novo.length || x[0] < novo[0][0]; }).concat(novo); }
    return ate(serieDolar, d);
  };
  var histDe = function (x) { return x.hist && x.hist.length ? x.hist : BR.H[x.t] || []; };
  var agora = function (x) { return x.p == null ? null : x.p * (x.cur === "US$" ? K.GV.dolar[0] : 1); }; /* ativo em dólar entra em reais pelo PTAX */
  var precoEm = function (x, d) { var p = ate(histDe(x), d), f = x.cur === "US$" ? dolarEm(d) : 1; return p == null || f == null ? null : p * f; };
  var provDe = function (t) {
    var x = K.qualquer(t);
    return (x && x.prov || []).map(function (y) { var f = x.cur === "US$" ? dolarEm(y[1]) || K.GV.dolar[0] : 1; return [y[0], y[1], y[2], y[3] * f]; });
  };
  function grupo(t) {
    var x = K.qualquer(t); if (!x) return "comum";
    if (x.cl === "stocks" || x.cl === "reits" || x.fora) return "ext";
    if (x.cl === "criptomoedas") return "cripto";
    if (x.cl === "fiis") return x.tipo === "FI-Infra" ? "livre" : "fii";
    if (x.cl === "etfs" && x.s === "Renda fixa") return "fonte";
    return x.cl === "acoes" ? "acoes" : "comum";
  }

  /* ---------- lançamentos ---------- */
  /* exemplo: quantidades e datas inventadas, com o preço que o ativo tinha no dia. [carteira, operação, código, data, quantidade, ajuste do preço] */
  var EX = [["b3", "Compra", "PETR4", "12/03/2025", 1000], ["b3", "Compra", "ITUB4", "12/03/2025", 500], ["b3", "Compra", "HGLG11", "10/04/2025", 120], ["man", "Compra", "BBAS3", "15/04/2025", 400], ["man", "Compra", "MXRF11", "15/05/2025", 1500], ["out", "Compra", "TAEE11", "20/06/2025", 250],
    ["b3", "Compra", "VALE3", "16/07/2025", 300], ["b3", "Compra", "WEGE3", "20/08/2025", 250], ["b3", "Compra", "KNCR11", "15/10/2025", 200], ["man", "Compra", "BOVA11", "19/11/2025", 80], ["man", "Venda", "BBAS3", "10/12/2025", 100], ["b3", "Compra", "IVVB11", "14/01/2026", 40], ["man", "Compra", "AAPL34", "11/02/2026", 120],
    ["out", "Compra", "XPML11", "18/03/2026", 90], ["b3", "Venda", "PETR4", "12/08/2026", 600], ["b3", "Venda", "VALE3", "14/10/2026", 100], ["man", "Compra", "WEGE3", "11/11/2026", 300], ["man", "Venda", "WEGE3", "11/11/2026", 300, 1.02], ["b3", "Venda", "HGLG11", "18/11/2026", 20], ["b3", "Venda", "ITUB4", "09/12/2026", 100]];
  var exemplo;
  function lanc() {
    if (!EXEMPLO) return ler("eu_lanc", []);
    return exemplo || (exemplo = EX.map(function (l) { var x = K.qualquer(l[2]); return { cart: l[0], op: l[1], t: l[2], data: l[3], q: l[4], pm: M.cent((precoEm(x, M.iso(l[3])) || x.p) * (l[5] || 1)), c: 0 }; }).reverse());
  }
  window.EU_CARTEIRA_ATIVOS = function () {
    var v = {}; return (EXEMPLO ? EX.map(function (l) { return l[2]; }) : lanc().map(function (l) { return l.t; })).filter(function (t) { return v[t] ? false : (v[t] = true); }).map(K.qualquer).filter(Boolean);
  };
  var daCarteira = function (c) { return c ? lanc().filter(function (l) { return l.cart === c.id; }) : lanc(); };
  /* quanto das saídas de um ativo passou do que havia na carteira naquele momento */
  function excesso(id, meus, t) {
    var q = 0, e = 0;
    M.ordenar(meus.filter(function (l) { return l.cart === id && l.t === t; })).forEach(function (x) { var l = x.o; if (l.op === "Venda" || l.op === "Grupamento") { e += Math.max(0, l.q - q); q = Math.max(0, q - l.q); } else q += l.q; });
    return e;
  }

  function posicoes(c) {
    var ops = daCarteira(c), mapa = M.posicoes(ops, hoje(), grupo);
    var l = Object.keys(mapa).map(function (t) {
      var p = mapa[t], x = K.qualquer(t); if (!x) return null;
      var preco = agora(x); if (preco == null) preco = p.custo / p.q;
      /* preço médio que a pessoa digitou vale no lugar do calculado pelos lançamentos; só muda o que aparece na posição, o imposto segue os lançamentos */
      p.auto = p.custo / p.q; var man = ler("eu_pm", {})[(c ? c.id : "*") + ":" + t]; if (man > 0) { p.custo = p.q * man; p.manual = true; }
      p.t = t; p.x = x; p.cl = x.cl; p.nome = x.t; p.preco = preco; p.valor = p.q * preco; p.lucro = p.valor - p.custo; p.rent = p.custo ? p.lucro / p.custo * 100 : 0;
      p.prov = x.dy ? p.valor * x.dy / 100 : 0; /* o que a posição de hoje teria pago nos últimos 12 meses */
      p.dup = Object.keys(p.carts).filter(function (k) { return p.carts[k] > 0; }).length > 1;
      return p;
    }).filter(Boolean);
    l.ops = ops; l.cart = c ? c.id : "*"; return l;
  }
  var soma = function (l, f) { return l.reduce(function (s, p) { return s + p[f]; }, 0); };
  function porClasse(pos) { var g = {}; pos.forEach(function (p) { (g[p.cl] = g[p.cl] || []).push(p); }); return Object.keys(g).map(function (k) { return { cl: k, l: g[k], valor: soma(g[k], "valor"), custo: soma(g[k], "custo"), prov: soma(g[k], "prov") }; }).sort(function (a, b) { return b.valor - a.valor; }); }
  var nomePos = function (p) { return K.nome(p.x) + (p.dup ? ' <span class="chip dep" title="Está em mais de uma carteira">⚠</span>' : ''); };
  var MESES = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
  /* ---------- histórico da carteira ----------
     Fechamentos reais de cada ativo vezes a quantidade que a pessoa tinha no dia: um por semana até um ano atrás, depois todo dia. */
  var feitos = {}, MS = 864e5, num = function (iso) { return Date.parse(iso + "T12:00:00"); };
  function historico(pos) {
    var ops = pos.ops, chave = JSON.stringify(ops) + hoje(); if (feitos[chave]) return feitos[chave];
    var l = M.ordenar(ops), ini = l[0].d, fim = hoje(), x = {}, ib = BR.H.ibov || [];
    var dias = ib.map(function (v) { return v[0]; }).filter(function (d) { return d >= ini && d <= fim; });
    if (dias.length && dias[0] !== ini && ini >= ib[0][0]) dias.unshift(ini);
    if (!dias.length || l.some(function (o) { return o.d > dias[dias.length - 1] && o.d <= fim; })) dias.push(fim);
    var ult = dias.length - 1;
    var h = M.historico(ops, { dias: dias, prov: provDe, preco: function (t, i, d) { var a = x[t] || (x[t] = K.qualquer(t) || { hist: [] }); return i === ult && a.p != null ? agora(a) : precoEm(a, d); } });
    h.datas = dias.map(function (d) { return new Date(num(d)); });
    h.cdi = dias.map(function (d, i) { return i ? Math.pow(1 + cdiEm(dias[i - 1]) / 100, (num(d) - num(dias[i - 1])) / MS / 365.25) - 1 : 0; });
    h.ibov = dias.map(function (d, i) { var a = i ? ate(ib, dias[i - 1]) : null, b = ate(ib, d); return a && b ? b / a - 1 : 0; });
    return (feitos[chave] = h);
  }
  /* CDI do dia: a meta da Selic em vigor menos 0,10 ponto, como no mercado */
  var copom;
  function cdiEm(d) {
    if (!copom) { var pb = (window.PUBLICOS || { selic: { hist: [] } }).selic.hist.map(function (s) { return [M.iso(s[0]), s[1]]; }); copom = SER.selic.filter(function (s) { return !pb.length || s[0] < pb[0][0]; }).concat(pb); }
    var v = ate(copom, d); return v == null ? K.GV.cdi[0] : v - 0.1;
  }
  var PERS = ["Mês", "6 meses", "Ano", "12 meses", "24 meses", "Início"];
  /* posição, no histórico, do dia que serve de base para o período; -1 é antes do primeiro lançamento */
  function base(h, per) {
    var f = h.dias[h.dias.length - 1], lim, n = { "6 meses": 6, "6M": 6, "12 meses": 12, "1A": 12, "24 meses": 24 }[per], i = h.dias.length - 1;
    if (per === "Mês") lim = f.slice(0, 7) + "-00";
    else if (per === "Ano") lim = f.slice(0, 4) + "-00-00";
    else if (n) { var d = new Date(+f.slice(0, 4), +f.slice(5, 7) - 1 - n, 1), fimMes = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); d.setDate(Math.min(+f.slice(8), fimMes)); lim = M.isoDe(d); }
    else return -1;
    while (i >= 0 && h.dias[i] > lim) i--;
    return i;
  }
  function medidas(h, a) {
    var b = h.dias.length - 1, n = b - a, prod = 1, cdi = 1, s = 0, s2 = 0, ap = 0, pv = 0, i;
    for (i = a + 1; i <= b; i++) { var x = h.ret[i]; prod *= 1 + x; cdi *= 1 + h.cdi[i]; s += x; s2 += x * x; ap += h.ap[i]; pv += h.div[i]; }
    cdi = (cdi - 1) * 100;
    var anos = (num(h.dias[b]) - num(h.dias[Math.max(a, 0)])) / MS / 365.25, curto = anos < 0.16;
    var vol = curto ? null : Math.sqrt(Math.max(0, s2 - s * s / n) / anos), aoAno = function (v) { return Math.pow(v, 1 / anos) - 1; };
    return { rent: (prod - 1) * 100, retorno: h.V[b] - (a < 0 ? 0 : h.V[a]) - ap + pv, cdi: cdi, doCdi: !curto && prod > 1 && cdi > 0 ? (prod - 1) / cdi * 10000 : null,
      vol: curto ? null : vol * 100, sharpe: curto || !vol ? null : (aoAno(prod) - aoAno(1 + cdi / 100)) / vol };
  }
  /* pontos do gráfico: em período longo, um por semana, para a distância no desenho ser a distância no tempo */
  function pontos(h, a, v) {
    var n = h.dias.length, i0 = Math.max(a, 0), longo = num(h.dias[n - 1]) - num(h.dias[i0]) > 400 * MS, l = [], sem = function (i) { return Math.floor((num(h.dias[i]) / MS + 3) / 7); };
    for (var i = i0; i < n; i++) if (!longo || i === i0 || i === n - 1 || sem(i) !== sem(i + 1)) l.push({ d: h.datas[i], v: v[i] });
    return l;
  }
  function acumulado(h, a, r) { var x = 1, v = []; for (var i = Math.max(a, 0); i < h.dias.length; i++) { if (i > a) x *= 1 + r[i]; v[i] = (x - 1) * 100; } return pontos(h, a, v); }
  /* eixo dos gráficos em %: uma casa, sem "-0,0%" */
  var pct1 = function (y) { var v = Math.round(y * 10) / 10; return K.num(v || 0, 1) + "%"; };
  var emReais = function (y, cheio) { return cheio ? K.brl(y) : "R$ " + K.num(y / 1000, Math.abs(y) < 1e4 ? 1 : 0) + " mil"; };
  function evolucao(pos) {
    var h = historico(pos);
    return K.grafico("Evolução do patrimônio", { periodos: ["6M", "1A", "Início"], per: "1A", fmt: emReais, legenda: K.legenda([["Patrimônio", "#17805E"], ["Valor aplicado", "#B4662A"]]),
      series: function (per) { var a = base(h, per); return [{ n: "Patrimônio", c: "#17805E", p: pontos(h, a, h.V) }, { n: "Aplicado", c: "#B4662A", p: pontos(h, a, h.inv) }]; } });
  }
  var LAPIS = '<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.5 2.8l2.7 2.7M2.5 13.5l.6-2.9 7.4-7.4 2.3 2.3-7.4 7.4z"/></svg>';
  function classes(pos) {
    var t = soma(pos, "valor"), idC = K.id("ma");
    K.depois(function (m) {
      var raiz = m.querySelector("#" + idC); if (!raiz) return;
      raiz.onclick = function (e) { var b = e.target.closest("[data-pm]"); if (!b) return; var p = pos.filter(function (x) { return x.t === b.getAttribute("data-pm"); })[0]; if (p) editarPM(p, pos.cart); };
    });
    var diaDe = function (l) { var x = 0, y = 0; l.forEach(function (p) { var d = p.x && p.x.d; if (d == null || !isFinite(d)) return; var ant = p.valor / (1 + d / 100); x += p.valor - ant; y += ant; }); return y ? x / y * 100 : null; };
    var metasC = ler("eu_metas_cl", {}), /* ícones Lucide (licença ISC) */ ICO = ICONES;
    return '<div id="' + idC + '" class="cx-l">' + porClasse(pos).map(function (g, gi) {
      var cor = COR_CLASSE[g.cl] || "#8A8F99", ideal = metasC[g.cl];
      return '<details class="classe cx"' + (gi === 0 ? " open" : "") + '><summary><span class="cx-t"><i style="--c:' + cor + '">' + (ICO[g.cl] || ICO.acoes) + '</i><b>' + CLASSE[g.cl] + '</b></span>' +
        '<span><small>Ativos</small><b>' + g.l.length + '</b></span><span></span><span></span>' +
        '<span><small>Variação</small>' + K.pct(diaDe(g.l)) + '</span><span><small>Rentabilidade</small>' + K.pct(g.custo ? (g.valor / g.custo - 1) * 100 : 0) + '</span>' +
        '<span><small>Valor total</small><b>' + K.brl(g.valor) + '</b></span><span><small>% na carteira</small><b>' + K.num(g.valor / t * 100, 0) + '%</b>' + (temMeta(ideal) ? '<em> / ' + K.num(ideal, 0) + '%</em>' : '') + '</span></summary>' +
        K.tb(["Ativo", "Quantidade", "Preço médio", "Preço atual", "Variação", "Rentabilidade", "Valor total", "% da carteira"], g.l.sort(function (a, b) { return b.valor - a.valor; }).map(function (p) { return [nomePos(p), qtd(p.q), '<span class="pm-c">' + K.brl(p.custo / p.q) + (EXEMPLO ? "" : '<button type="button" class="pm-ed' + (p.manual ? " on" : "") + '" data-pm="' + K.esc(p.t) + '" title="' + (p.manual ? "Preço médio informado por você. " : "") + 'Editar preço médio" aria-label="Editar preço médio de ' + K.esc(p.nome) + '">' + LAPIS + '</button>') + '</span>', K.brl(p.preco), K.pct(p.x && p.x.d), K.pct(p.rent), K.brl(p.valor), K.pc(p.valor / t * 100, 1)]; })) + '</details>';
    }).join("") + '</div>';
  }
  /* janela para trocar o preço médio de um ativo: automático (dos lançamentos) ou um valor da pessoa */
  function editarPM(p, cart) {
    var chave = cart + ":" + p.t, fundo = document.createElement("div"), man = !!p.manual;
    fundo.className = "pmx-f";
    fundo.innerHTML = '<div class="pmx" role="dialog" aria-modal="true" aria-labelledby="pmx-t"><header><h3 id="pmx-t">Editar preço médio</h3><button type="button" class="pmx-x" data-fecha aria-label="Fechar">×</button></header>' +
      '<div class="pmx-i"><b>Preço médio dos seus ativos</b><p>Por padrão, o preço médio é calculado pelos seus lançamentos. Você pode trocar por um valor seu e voltar ao automático quando quiser. O imposto continua sendo calculado pelos lançamentos.</p></div>' +
      '<div class="pmx-a"><span>' + K.esc(p.nome) + '<small>' + K.esc(p.x.n || "") + '</small></span><span>Preço atual<b>' + K.brl(p.preco) + '</b></span><span>Quantidade na carteira<b>' + qtd(p.q) + '</b></span></div>' +
      '<label class="pmx-o' + (man ? "" : " on") + '"><input type="radio" name="pmx" value="auto"' + (man ? "" : " checked") + '><span><b>Usar preço médio automático</b><small>É o preço calculado pelos seus lançamentos.</small></span><em>' + K.brl(p.auto) + '</em></label>' +
      '<label class="pmx-o' + (man ? " on" : "") + '"><input type="radio" name="pmx" value="man"' + (man ? " checked" : "") + '><span><b>Editar preço médio</b></span><em class="pmx-in"><s>R$</s><input type="text" inputmode="decimal" autocomplete="off" placeholder="0,00" value="' + (man ? K.num(M.cent(p.custo / p.q), 2) : "") + '" aria-label="Novo preço médio em reais"></em></label>' +
      '<p class="pmx-m aviso" role="alert"></p><footer><button type="button" class="btn o" data-fecha>Cancelar</button><button type="button" class="btn p" data-salva>Salvar novo preço médio</button></footer></div>';
    document.body.appendChild(fundo);
    var campo = fundo.querySelector(".pmx-in input"), msg = fundo.querySelector(".pmx-m"), radios = fundo.querySelectorAll("input[type=radio]");
    var marca = function () { [].forEach.call(radios, function (r) { r.parentNode.classList.toggle("on", r.checked); }); };
    var fecha = function () { document.removeEventListener("keydown", tecla); fundo.remove(); };
    var tecla = function (e) { if (e.key === "Escape") fecha(); };
    document.addEventListener("keydown", tecla);
    fundo.onclick = function (e) { if (e.target === fundo || e.target.closest("[data-fecha]")) fecha(); };
    [].forEach.call(radios, function (r) { r.onchange = function () { marca(); if (r.value === "man") campo.focus(); }; });
    campo.onfocus = function () { radios[1].checked = true; marca(); };
    campo.oninput = function () { msg.textContent = ""; };
    var salva = function () {
      var todos = ler("eu_pm", {});
      if (radios[0].checked) delete todos[chave];
      else { var v = K.lerNum(campo.value); if (!(v > 0)) { msg.textContent = "Informe um valor maior que zero."; campo.focus(); return; } todos[chave] = M.cent(v); }
      guardar("eu_pm", todos); fecha();
      var y = window.scrollY; window.dispatchEvent(new HashChangeEvent("hashchange")); setTimeout(function () { window.scrollTo(0, y); }, 80);
    };
    fundo.querySelector("[data-salva]").onclick = salva;
    fundo.onkeydown = function (e) { if (e.key === "Enter" && e.target === campo) { e.preventDefault(); salva(); } };
    (man ? campo : fundo.querySelector("[data-salva]")).focus();
  }
  /* ---------- proventos: os que a pessoa tinha direito, pela quantidade na data com ---------- */
  var feitosP = {};
  function proventos(pos) {
    var chave = JSON.stringify(pos.ops) + hoje(), r = feitosP[chave]; if (r) return r;
    var d = new Date(), h = hoje(), um = M.isoDe(new Date(d.getFullYear() - 1, d.getMonth(), d.getDate()));
    var l = M.proventos(pos.ops, provDe).map(function (p) { p.dia = p.pag || p.com; return p; });
    r = { doze: l.filter(function (p) { return p.dia <= h && p.dia > um; }), vem: l.filter(function (p) { return p.dia > h; }).sort(function (a, b) { return a.dia < b.dia ? -1 : 1; }) };
    r.total = soma(r.doze, "valor"); r.aReceber = soma(r.vem, "valor");
    return (feitosP[chave] = r);
  }
  /* os 12 últimos meses, do mais antigo ao atual: [["Jan/26", valor]] */
  function porMes(l, dia, valor) {
    var d = new Date(), o = [], m = {};
    l.forEach(function (x) { var k = dia(x).slice(0, 7); m[k] = (m[k] || 0) + valor(x); });
    for (var i = 11; i >= 0; i--) { var y = new Date(d.getFullYear(), d.getMonth() - i, 1), k = M.isoDe(y).slice(0, 7); o.push([MESES[y.getMonth()] + "/" + k.slice(2, 4), m[k] || 0]); }
    return o;
  }
  var provMes = function (pos) { return porMes(proventos(pos).doze, function (p) { return p.dia; }, function (p) { return p.valor; }); };
  var curto = function (v) { return v >= 1000 ? K.num(v / 1000, 1) + " mil" : K.num(v, 0); };
  var vazia = '<div class="empty"><b>Sua carteira ainda está vazia</b><span>Adicione o seu primeiro lançamento para ver patrimônio, rentabilidade e proventos.</span><div><a class="btn p" href="#/carteira/lancamentos">Adicionar lançamento</a><a class="btn o" href="#" data-exemplo="1">Ver uma carteira de exemplo</a><a class="btn o dis">Importar planilha (em breve)</a></div></div>';
  /* legenda embaixo do gráfico, com o mesmo traço da linha */
  var leg = function (l) { return '<div class="leg-g">' + l.map(function (x) { return '<span><i style="border-top:2px ' + (x[2] ? "dashed " : "solid ") + x[1] + '"></i>' + x[0] + '</span>'; }).join("") + '</div>'; };
  var CARTEIRAS = {};
  var nomes = function (api) { CARTEIRAS = {}; api.carts().forEach(function (c) { CARTEIRAS[c.id] = c.n; }); };
  /* ---------- composição: por ativo e por setor sempre; por classe e por carteira quando há mais de uma ---------- */
  var PREF = { fiis: "FII: ", etfs: "ETF: ", reits: "REIT: " };
  var setorDe = function (p) { return p.cl === "criptomoedas" || !p.x.s ? CLASSE[p.cl] : (PREF[p.cl] || "") + p.x.s; };
  var tantos = function (n) { return n + (n === 1 ? " ativo" : " ativos"); };
  function juntar(pos, chave) {
    var g = {};
    pos.slice().sort(function (a, b) { return b.valor - a.valor; }).forEach(function (p) { var k = chave(p), x = g[k] = g[k] || [K.esc(k), 0, []]; x[1] += p.valor; x[2].push(K.esc(p.nome)); });
    /* embaixo do nome do setor, os ativos que estão nele */
    return Object.keys(g).map(function (k) { return [g[k][0], g[k][1], g[k][2].join(", ")]; }).sort(function (a, b) { return b[1] - a[1]; });
  }
  function porCarteira(pos) {
    var g = {}, n = {};
    pos.forEach(function (p) { Object.keys(p.carts).forEach(function (k) { if (p.carts[k] > 0) { g[k] = (g[k] || 0) + p.carts[k] * p.preco; n[k] = (n[k] || 0) + 1; } }); });
    return Object.keys(g).map(function (k) { return [K.esc(CARTEIRAS[k] || "Outra carteira"), g[k], tantos(n[k])]; }).sort(function (a, b) { return b[1] - a[1]; });
  }
  /* ---------- composição do resumo: setores com meta editável (a meta é de quem usa; sem meta, traço) e posições por ativo ---------- */
  var TONS = ["#2D5A4C", "#3B6FB6", "#B4662A", "#6FA68F", "#7C5CA8", "#8A8F99", "#C2873E", "#2F7F8C", "#C2506B", "#5B6AD0", "#8A9A3A", "#4F8F9E"];
  /* mercado de um ativo = onde está o que ele compra, não onde ele é negociado: um ETF de S&P 500 na B3 é EUA, um de Japão é Japão.
     Ações, FIIs e renda fixa são Brasil; stocks e REITs são EUA; BDR não traz o país da empresa, então fica "Exterior (BDRs)".
     ETF: o nome do fundo diz o país ou a região; sem isso vale a categoria (Índice dos EUA = EUA, Renda fixa e Nacionais da B3 = Brasil). */
  var PAIS_ETF = [
    [/hang seng/i, "China"], [/hong kong/i, "Hong Kong"], [/china|csi 300|a-shares/i, "China"], [/emerging|\bEM\b/i, "Mercados emergentes"],
    [/latin america/i, "América Latina"], [/pacific/i, "Ásia-Pacífico"], [/europe|eurozone|euro stoxx/i, "Europa"],
    [/south korea|korea/i, "Coreia do Sul"], [/taiwan/i, "Taiwan"], [/japan/i, "Japão"], [/india/i, "Índia"], [/brazil|brasil/i, "Brasil"],
    [/canada/i, "Canadá"], [/mexico/i, "México"], [/australia/i, "Austrália"], [/germany/i, "Alemanha"], [/france/i, "França"], [/spain/i, "Espanha"],
    [/italy/i, "Itália"], [/united kingdom/i, "Reino Unido"], [/switzerland/i, "Suíça"], [/singapore/i, "Singapura"], [/indonesia/i, "Indonésia"],
    [/thailand/i, "Tailândia"], [/turkey/i, "Turquia"], [/argentina/i, "Argentina"], [/south africa/i, "África do Sul"],
    [/ex[- ]?us\b|eafe|international|ftse developed markets/i, "Global ex-EUA"], [/world|global|all[- ]country|acwi|all cap/i, "Global"]
  ];
  var SEM_PAIS = { Cripto: 1, Commodities: 1, Câmbio: 1 };
  function mercadoDe(p) {
    var x = p.x || {}, cl = p.cl;
    if (cl === "criptomoedas") return "Cripto";
    if (cl === "stocks" || cl === "reits") return "EUA";
    if (cl === "bdrs") return "Exterior (BDRs)";
    if (cl !== "etfs") return "Brasil";
    var nome = String(x.n || "").replace(/global x/i, ""), s = x.s || "", i;
    if (s === "Cripto" || s === "Commodities" || s === "Câmbio") return s;
    for (i = 0; i < PAIS_ETF.length; i++) if (PAIS_ETF[i][0].test(nome)) return PAIS_ETF[i][1];
    if (x.t === "CASA11") return "EUA"; /* Buena Vista Real Estate High Income: carteira de imóveis dos EUA, sem país no nome */
    if (/\bUS\b|U\.S\.|S&P|nasdaq|nyse|russell/i.test(nome) || s === "Índice dos EUA") return "EUA";
    if (s === "Outros países" || s === "Global") return "Global";
    return x.fora ? "EUA" : "Brasil";
  }
  window.EU_MERCADO = mercadoDe;
  function gruposMercado(pos) {
    var T = soma(pos, "valor") || 1, g = {};
    pos.slice().sort(function (a, b) { return b.valor - a.valor; }).forEach(function (p) { var k = mercadoDe(p), y = g[k] = g[k] || { n: k, v: 0, t: [] }; y.v += p.valor; y.t.push(p.nome); });
    var l = Object.keys(g).map(function (k) { return g[k]; }).sort(function (a, b) { return b.v - a.v; });
    l.forEach(function (y, i) { y.c = TONS[i % TONS.length]; y.p = y.v / T * 100; });
    return l;
  }
  function gruposSetor(pos) {
    var T = soma(pos, "valor") || 1, g = {};
    pos.slice().sort(function (a, b) { return b.valor - a.valor; }).forEach(function (p) { var k = setorDe(p), x = g[k] = g[k] || { n: k, v: 0, custo: 0, t: [], a: [] }; x.v += p.valor; x.custo += p.custo; x.t.push(p.nome); x.a.push(p); });
    var l = Object.keys(g).map(function (k) { return g[k]; }).sort(function (a, b) { return b.v - a.v; });
    l.forEach(function (x, i) { x.c = TONS[i % TONS.length]; x.p = x.v / T * 100; });
    return l;
  }
  var metasSetor = function () { return ler("eu_metas_setor", {}); };
  /* rosca grande: passar o mouse na fatia (ou na linha da lista, que leva o mesmo g e k) destaca a fatia e mostra o percentual, o nome e o valor no meio */
  function roscaG(g, itens, T, un) {
    var S = 230, R = 86, W = 38, C = 2 * Math.PI * R, o = 0, c = S / 2, s = '<circle cx="' + c + '" cy="' + c + '" r="' + R + '" fill="none" stroke="#EEF0F2" stroke-width="' + W + '"/>';
    itens.forEach(function (it, k) {
      var L = C * it.v / T, d = Math.max(0, L - 1.6);
      s += '<circle data-g="' + g + '" data-k="' + k + '" data-n="' + K.esc(it.n) + '" data-p="' + K.num(it.v / T * 100, 1) + '%" data-r="' + K.brl(it.v) + '" cx="' + c + '" cy="' + c + '" r="' + R + '" fill="none" stroke="' + it.c + '" stroke-width="' + W + '" stroke-dasharray="' + d.toFixed(1) + " " + (C - d).toFixed(1) + '" stroke-dashoffset="' + (-o).toFixed(1) + '" transform="rotate(-90 ' + c + " " + c + ')"/>'; o += L;
    });
    var tx = function (t, y, cl, d) { return '<text class="' + cl + '" data-x="' + g + '" data-t="' + t + '" data-d="' + d + '" x="' + c + '" y="' + y + '" text-anchor="middle">' + d + '</text>'; };
    return '<svg class="cm-d" viewBox="0 0 ' + S + " " + S + '" width="' + S + '" height="' + S + '" role="img" aria-label="Divisão em percentuais">' + s + tx("p", c + 2, "cm-tp", itens.length) + tx("n", c + 24, "cm-tn", K.cap(un)) + tx("r", c + 42, "cm-tr", "") + '</svg>';
  }
  if (!window.__cmRosca) {
    window.__cmRosca = 1;
    document.addEventListener("mouseover", function (e) {
      var el = e.target.closest && e.target.closest(".cm-v [data-k]");
      [].forEach.call(document.querySelectorAll(".cm-v [data-g]"), function (x) { x.style.opacity = ""; });
      [].forEach.call(document.querySelectorAll(".cm-v [data-x]"), function (t) { t.textContent = t.getAttribute("data-d"); });
      if (!el) return;
      var g = el.getAttribute("data-g"), k = el.getAttribute("data-k"), v = el.closest(".cm-v"), a = v.querySelector('circle[data-g="' + g + '"][data-k="' + k + '"]'); if (!a) return;
      [].forEach.call(v.querySelectorAll('[data-g="' + g + '"]'), function (x) { x.style.opacity = x.getAttribute("data-k") === k ? "" : (x.tagName === "circle" ? ".22" : ".5"); });
      var n = a.getAttribute("data-n").replace(/&amp;/g, "&");
      v.querySelector('[data-x="' + g + '"][data-t="p"]').textContent = a.getAttribute("data-p");
      v.querySelector('[data-x="' + g + '"][data-t="n"]').textContent = n.length > 18 ? n.slice(0, 17) + "…" : n;
      v.querySelector('[data-x="' + g + '"][data-t="r"]').textContent = a.getAttribute("data-r");
    });
  }
  var temMeta = function (v) { return v != null && isFinite(v); };
  function ajuste(v, p) { if (!temMeta(v)) return '<span class="mut">—</span>'; var d = v - p; return Math.abs(d) < 0.05 ? '<span class="mut">Ok</span>' : '<span class="' + (d > 0 ? "cm-co" : "cm-re") + '">' + (d > 0 ? "Comprar " : "Reduzir ") + K.num(Math.abs(d), 1) + " pp</span>"; }
  /* linhas de atual e meta, com a meta editável; id = raiz onde as linhas moram */
  /* os setores aparecem agrupados por classe (ETFs, ações, FIIs...), com o total de cada classe no título do grupo;
     o índice i de cada linha é o do setor em gs, e é por ele que a meta é lida e salva */
  function linhasMeta(gs, metas, id, grupos) {
    var mx = Math.max.apply(null, gs.map(function (g) { return g.p; })) * 1.25;
    var linha = function (g, i, cor) {
      var v = metas[g.n], nome = g.n.replace(/^(ETF|FII|REIT): /, "");
      return '<div class="cm-r"><div class="cm-n"><i style="background:' + cor + '"></i><span>' + K.esc(nome) + '<small>' + g.t.map(K.esc).join(", ") + '</small></span></div>' +
        '<div class="cm-b"><span><i style="width:' + Math.min(100, g.p / mx * 100).toFixed(1) + '%;background:' + cor + '"></i><u data-u="' + i + '"></u></span></div>' +
        '<b>' + K.num(g.p, 1) + '%</b><label class="cm-m"><input type="text" inputmode="decimal" placeholder="—" value="' + (temMeta(v) ? String(v).replace(".", ",") : "") + '" data-s="' + i + '" aria-label="Meta de ' + K.esc(nome) + '"><s>%</s></label><em data-a="' + i + '"></em></div>';
    };
    return '<div class="cm-t" id="' + id + '"><div class="cm-r cm-h"><span>Setor</span><span>Atual</span><span>Meta</span><span>Ajuste</span></div>' + grupos.map(function (G) {
      return '<div class="cm-cl"><span><i style="background:' + G.c + '"></i>' + K.esc(G.n) + '</span><b>' + K.num(G.p, 1) + '%</b></div>' + G.i.map(function (i) { return linha(gs[i], i, G.sc ? gs[i].c : G.c); }).join("");
    }).join("") + '<div class="cm-so mut" data-so></div></div>';
  }
  /* legenda curta embaixo de cada rosca; a linha leva o mesmo g e k da fatia, então o mouse destaca as duas */
  function legenda(g, itens) {
    return '<div class="cm-lg">' + itens.slice(0, 8).map(function (it, k) { return '<div class="cm-li" data-g="' + g + '" data-k="' + k + '"><i style="background:' + it.c + '"></i><span>' + K.esc(it.n) + '</span><b>' + K.num(it.p, 1) + '%</b></div>'; }).join("") +
      (itens.length > 8 ? '<div class="cm-li"><span class="mut">E mais ' + (itens.length - 8) + '</span></div>' : "") + '</div>';
  }
  var COR_CLASSE = { etfs: "#3B6FB6", acoes: "#2D5A4C", fiis: "#B4662A", bdrs: "#7C5CA8", stocks: "#2F7F8C", reits: "#C2873E", criptomoedas: "#C2506B", rf: "#8A8F99" };
  function ligaMeta(m, id, gs, metas, mx) {
    var raiz = m.querySelector("#" + id); if (!raiz) return;
    var atual = function () {
      var s = 0, algum = false;
      gs.forEach(function (g, i) {
        var v = metas[g.n], u = raiz.querySelector('[data-u="' + i + '"]'); if (temMeta(v)) { s += v; algum = true; }
        raiz.querySelector('[data-a="' + i + '"]').innerHTML = ajuste(v, g.p);
        u.style.display = temMeta(v) ? "block" : "none"; u.style.left = Math.min(100, (v || 0) / mx * 100) + "%";
      });
      var so = raiz.querySelector("[data-so]"); s = Math.round(s * 10) / 10;
      so.innerHTML = !algum ? "Defina a meta de cada setor para ver quanto falta ou sobra." : s === 100 ? "Soma das metas: 100%" : '<span class="cm-re">As metas somam ' + K.num(s, 1) + '%. Ajuste para fechar 100%.</span>';
    };
    raiz.oninput = function (e) {
      var t = e.target, k = t.getAttribute("data-s"); if (k == null) return;
      var v = K.lerNum(t.value); if (v == null || String(t.value).trim() === "") delete metas[gs[+k].n]; else metas[gs[+k].n] = Math.max(0, v);
      guardar("eu_metas_setor", metas); atual();
    };
    atual();
  }
  function comp1(pos) {
    var gs = gruposSetor(pos), T = soma(pos, "valor") || 1, metas = metasSetor(), id = K.id("cm"), mx = Math.max.apply(null, gs.map(function (g) { return g.p; })) * 1.25;
    var gm = gruposMercado(pos), br = 0, ext = 0, paises = 0;
    gm.forEach(function (y) { if (y.n === "Brasil") br += y.p; else if (!SEM_PAIS[y.n]) ext += y.p; if (!SEM_PAIS[y.n]) paises++; });
    var cl = porClasse(pos), cls = cl.map(function (g) { return CLASSE[g.cl] + " " + K.num(g.valor / T * 100, 0) + "%"; }).join(" · ");
    /* a segunda rosca é por classe quando há mais de uma; com uma classe só, ela não diz nada e vira por setor.
       Os ativos e a lista de metas levam a cor dessa segunda rosca, para as três se lerem juntas */
    var porCl = cl.length > 1, ordem = cl.map(function (g) { return g.cl; });
    var classes = cl.map(function (g) { return { n: CLASSE[g.cl], cl: g.cl, v: g.valor, p: g.valor / T * 100, c: COR_CLASSE[g.cl] || "#8A8F99" }; });
    var corDe = function (p) { return porCl ? (COR_CLASSE[p.cl] || "#8A8F99") : gs.filter(function (g) { return g.a.indexOf(p) >= 0; })[0].c; };
    var ativos = []; (porCl ? cl.reduce(function (l, g) { return l.concat(g.l.slice().sort(function (a, b) { return b.valor - a.valor; })); }, []) : gs.reduce(function (l, g) { return l.concat(g.a); }, [])).forEach(function (p) { ativos.push({ n: p.nome, v: p.valor, p: p.valor / T * 100, c: corDe(p) }); });
    /* lista de metas: um grupo por classe, e dentro dele os setores daquela classe */
    var grupos = classes.map(function (C) { var i = []; gs.forEach(function (g, k) { if (g.a[0].cl === C.cl) i.push(k); }); return { n: C.n, c: C.c, p: i.reduce(function (s, k) { return s + gs[k].p; }, 0), i: i, sc: !porCl }; }).filter(function (G) { return G.i.length; });
    var segunda = porCl ? classes : gs, tres = paises > 1;
    var cel = function (t, g, itens, un) { return '<div><h4>' + t + '</h4>' + roscaG(g, itens, T, un) + legenda(g, itens) + '</div>'; };
    K.depois(function (m) { ligaMeta(m, id, gs, metas, mx); });
    return K.card("Composição da carteira", '<div class="cm-v">' + K.kps([["Classe", cls], ["Brasil", K.num(br, 0) + "%"], ["Exterior", K.num(ext, 0) + "%"], ["Ativos e setores", pos.length + " e " + gs.length]], "topo4") +
      '<div class="cm-3d ' + (tres ? "c3" : "c2") + '">' + (tres ? cel("Exposição geográfica", "cg", gm, "mercados") : "") +
      cel(porCl ? "Por classe" : "Por setor", "cc", segunda, porCl ? (classes.length === 1 ? "classe" : "classes") : (gs.length === 1 ? "setor" : "setores")) +
      cel("Por ativo", "ca", ativos, ativos.length === 1 ? "ativo" : "ativos") + '</div>' +
      '<h4 class="cm-h4">Setores e metas</h4>' + linhasMeta(gs, metas, id, grupos) + '</div>', '<span class="comp-t"><span class="mut">Total</span><b>' + K.brl(T) + '</b></span>');
  }
  function composicao(pos, tudo) {
    if (!tudo) return comp1(pos);
    /* cada bloco leva a altura aproximada, para os menores irem para a coluna que estiver mais curta */
    var bloco = function (t, itens, un, max) { return ['<div><h4>' + t + '</h4>' + K.rosca(itens, { un: un, max: max, rampa: !!max }) + '</div>', 60 + Math.max(150, Math.min(itens.length, max || 1e9) * (max ? 28 : 43))]; };
    var ativos = pos.slice().sort(function (a, b) { return b.valor - a.valor; }).map(function (p) { return ['<a href="' + K.href(p.x) + '">' + K.esc(p.nome) + '</a>', p.valor]; });
    var cls = porClasse(pos).map(function (g) { return [CLASSE[g.cl], g.valor, tantos(g.l.length)]; }), carts = porCarteira(pos);
    var col = [[bloco("Por ativo", ativos, ["ativo", "ativos"], 20)], [bloco("Por setor", juntar(pos, setorDe), ["setor", "setores"])]];
    var alt = function (c) { return c.reduce(function (t, x) { return t + x[1]; }, 0); };
    var por = function (x) { col[alt(col[0]) < alt(col[1]) ? 0 : 1].push(x); };
    if (tudo || cls.length > 1) por(bloco("Por classe", cls, ["classe", "classes"]));
    if (tudo || carts.length > 1) por(bloco("Por carteira", carts, ["carteira", "carteiras"]));
    return K.card("Composição da carteira", '<div class="comp">' + col.map(function (c) { return '<div>' + c.map(function (x) { return x[0]; }).join("") + '</div>'; }).join("") + '</div>',
      '<span class="comp-t"><span class="mut">Total</span><b>' + K.brl(soma(pos, "valor")) + '</b></span>');
  }
  function tabela(h, per) {
    var cols = [["Período", base(h, per)], ["Mês", base(h, "Mês")], ["Ano", base(h, "Ano")], ["12 meses", base(h, "12 meses")], ["24 meses", base(h, "24 meses")], ["Início", -1]];
    /* carteira mais nova que a janela: a coluna fica com "—", e o número dela está em "Início" */
    var m = cols.map(function (c) { return c[1] < 0 && / meses$/.test(c[0]) ? null : medidas(h, c[1]); });
    var cor = function (v, txt) { return '<span class="pc ' + (v > 0 ? "pos" : v < 0 ? "neg" : "") + '">' + txt + '</span>'; };
    var ou = function (v, f) { return v == null ? "—" : f(v); };
    var linhas = [["Rentabilidade", function (x) { return cor(x.rent, K.pc(x.rent)); }], ["Retorno (R$)", function (x) { return cor(x.retorno, K.num(x.retorno)); }],
      ["CDI", function (x) { return K.pc(x.cdi); }], ["% do CDI", function (x) { return ou(x.doCdi, function (v) { return K.num(v, 0) + "%"; }); }],
      ["Volatilidade", function (x) { return ou(x.vol, K.pc); }], ["Sharpe", function (x) { return ou(x.sharpe, K.num); }]];
    return K.tb([""].concat(cols.map(function (c) { return c[0]; })), linhas.map(function (l) { return ["<b>" + l[0] + "</b>"].concat(m.map(function (x) { return x ? l[1](x) : "—"; })); }), "tb-res");
  }
  /* cartões do topo do Resumo: o número grande e, embaixo, as partes que o formam */
  function kx(titulo, grande, subs) {
    return '<section class="kx"><h3>' + titulo + '</h3><div class="kx-b">' + grande + '</div><div class="kx-s">' + subs.map(function (x) { return '<div><small>' + x[0] + '</small><b>' + x[1] + '</b></div>'; }).join("") + '</div></section>';
  }
  var sinal = function (n) { return (n > 0 ? "+" : n < 0 ? "−" : "") + K.brl(Math.abs(n)); };
  var sp = function (n) { return (n > 0 ? "+" : n < 0 ? "−" : "") + K.pc(Math.abs(n)); };
  var corN = function (n, txt) { return '<span class="kx-n ' + (n > 0 ? "pos" : n < 0 ? "neg" : "") + '">' + txt + '</span>'; };
  /* rosca "Ativos na carteira": por classe, ou os ativos de uma classe escolhida */
  function ativosCarteira(pos) {
    var id = K.id("ac"), cl = porClasse(pos);
    var dados = function (sel) {
      if (sel === "Todos os tipos") return { un: cl.length === 1 ? "classe" : "classes", it: cl.map(function (g) { return { n: CLASSE[g.cl], v: g.valor, c: COR_CLASSE[g.cl] || "#8A8F99" }; }) };
      var g = cl.filter(function (x) { return CLASSE[x.cl] === sel; })[0] || cl[0];
      return { un: g.l.length === 1 ? "ativo" : "ativos", it: g.l.slice().sort(function (a, b) { return b.valor - a.valor; }).map(function (p, i) { return { n: p.nome, v: p.valor, c: TONS[i % TONS.length] }; }) };
    };
    var corpo = function (sel) {
      var d = dados(sel), T = d.it.reduce(function (x, y) { return x + y.v; }, 0) || 1;
      return '<div class="at-w">' + roscaG("at", d.it, T, d.un) + '<div class="at-l">' + d.it.map(function (x, k) { return '<div class="at-r" data-g="at" data-k="' + k + '"><i style="background:' + x.c + '"></i><span>' + K.esc(x.n) + '</span><b>' + K.num(x.v / T * 100, 1) + '%</b></div>'; }).join("") + '</div></div>';
    };
    K.depois(function (m) { var se = m.querySelector("#" + id + "s"), box = m.querySelector("#" + id); if (se && box) se.onchange = function () { box.innerHTML = corpo(se.value); }; });
    var sel = cl.length > 1 ? '<select class="at-s" id="' + id + 's" aria-label="Tipo de ativo">' + ["Todos os tipos"].concat(cl.map(function (g) { return CLASSE[g.cl]; })).map(function (o) { return "<option>" + o + "</option>"; }).join("") + '</select>' : "";
    return K.card("Ativos na carteira", '<div class="cm-v" id="' + id + '">' + corpo("Todos os tipos") + '</div>', sel);
  }
  /* carteira contra CDI e Ibovespa, com troca de período */
  function grafRent(h) {
    return K.grafico("Rentabilidade contra os índices", { periodos: ["6M", "1A", "Início"], per: "1A", fmt: pct1, legenda: K.legenda([["Carteira", "#17805E"], ["CDI", "#3B6FB6"], ["Ibovespa", "#B4662A"]]),
      series: function (per) { var a = base(h, per); return [{ n: "Carteira", c: "#17805E", p: acumulado(h, a, h.ret) }, { n: "CDI", c: "#3B6FB6", tr: true, p: acumulado(h, a, h.cdi) }, { n: "Ibovespa", c: "#B4662A", p: acumulado(h, a, h.ibov) }]; } });
  }
  function altasBaixas(pos) {
    return K.card("Maiores altas e baixas", pos.filter(function (p) { return p.x; }).sort(function (a, b) { return b.rent - a.rent; }).filter(function (p, i, l) { return i < 2 || i >= l.length - 2; }).map(function (p) { return K.linha(p.x, '<b>' + K.brl(p.lucro) + '</b>' + K.pct(p.rent)); }).join(""));
  }
  /* "Resumo da carteira": rentabilidade, retorno, CDI, volatilidade e Sharpe por período */
  function resumoTabela(pos) {
    var h = historico(pos), per = "12 meses", idT = K.id("rt"), idP = K.id("rp");
    K.aoClicar(idP, function (v, m) { per = v; m.querySelector("#" + idT).innerHTML = tabela(h, per); });
    return K.card("Resumo da carteira", '<div id="' + idT + '">' + tabela(h, per) + '</div>', K.botoes(idP, PERS, per));
  }
  function resumo(c) {
    var pos = posicoes(c), v = soma(pos, "valor"), cu = soma(pos, "custo"), pr;
    if (!pos.length) return vazia;
    var h = historico(pos), tudo = medidas(h, -1), a12 = medidas(h, base(h, "12 meses")), pv = h.div.reduce(function (x, y) { return x + (y || 0); }, 0); pr = proventos(pos).total;
    var k = '<div class="kx-g">' +
      kx("Patrimônio total", K.brl(v) + (cu ? " " + K.pct((v / cu - 1) * 100) : ""), [["Valor investido", K.brl(cu)], ["Ativos na carteira", String(pos.length)]]) +
      kx("Lucro total", corN(tudo.retorno, sinal(tudo.retorno)), [["Ganho de capital", sinal(tudo.retorno - pv)], ["Dividendos recebidos", K.brl(pv)]]) +
      kx("Proventos recebidos (12 meses)", K.brl(pr), [["Média por mês", K.brl(pr / 12)], ["Total desde o início", K.brl(pv)]]) +
      kx("Rentabilidade total", corN(tudo.rent, sp(tudo.rent)), [["Últimos 12 meses", corN(a12.rent, sp(a12.rent))], ["Do CDI", tudo.doCdi == null ? "—" : K.num(tudo.doCdi, 0) + "%"]]) + '</div>';
    return k + '<div class="pn-2">' + evolucaoMensal(h) + ativosCarteira(pos) + '</div>' +
      '<div class="pn-3">' + K.card("Proventos por mês", K.barras(provMes(pos), curto), '<a class="mais" href="#/carteira/proventos">Ver proventos</a>') + grafRent(h) + '</div>' +
      '<div class="pn-h"><h2>Meus ativos <small>(' + pos.length + ')</small></h2><a class="btn o sm" href="#/carteira/lancamentos">Lançar</a></div>' + classes(pos) +
      window.EU_NOTI.carteira(pos.map(function (p) { return p.t; }));
  }
  function topo(api, titulo, r) {
    var c = api.atual(), t = api.cartTop(r);
    /* o aviso de ativo repetido só aparece quando há algum */
    if (!c && !posicoes(c).some(function (p) { return p.dup; })) t = t.replace(/<div class="alert">[^<]*<\/div>/, "");
    return '<div class="crumb"><a href="#/">Início</a> › Minha carteira</div><div class="ph"><div><h1>' + titulo + '</h1></div></div>' + t;
  }
  P.carteira = function (p, a, b, api) {
    nomes(api);
    var c = api.atual();
    return topo(api, "Resumo", "carteira") + resumo(c) + api.AVISO;
  };


  /* ---------- aba Patrimônio ----------
     1) números do topo; 2) evolução mês a mês em colunas (aplicado + ganho, ou a perda); 3) consolidação com uma rosca só e quatro leituras;
     4) liquidez. A rosca grande e a lista dividem g e k, então o mouse numa linha destaca a fatia (ver o mouseover de .cm-v acima). */
  var COL_APL = "#2D5A4C", COL_GAN = "#8FD3B0", COL_PER = "#E9A59B";
  function escala(mx) {
    var raw = Math.max(mx, 1) * 1.04 / 4, mag = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10)), f = raw / mag;
    var st = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 4 ? 4 : f <= 5 ? 5 : 10) * mag, n = Math.max(2, Math.ceil(mx * 1.01 / st));
    return { st: st, n: n, top: st * n };
  }
  var yR = function (y) { return y === 0 ? "R$ 0" : emReais(y); };
  /* um ponto por mês: o último dia com dado de cada mês */
  function mensalDe(h) {
    var m = [];
    h.dias.forEach(function (d, i) { var k = d.slice(0, 7); if (!m.length || m[m.length - 1].k !== k) m.push({ k: k }); m[m.length - 1].i = i; });
    return m.map(function (o) { var V = h.V[o.i], inv = h.inv[o.i]; return { k: o.k, V: V, inv: inv, g: V - inv, rot: MESES[+o.k.slice(5) - 1] + "/" + o.k.slice(2, 4) }; });
  }
  function colunas(meses) {
    var mx = Math.max.apply(null, meses.map(function (x) { return Math.max(x.V, x.inv); })), e = escala(mx), n = meses.length, pulo = Math.max(1, Math.ceil(n * 56 / Math.max(240, Math.min(window.innerWidth, 1100) - 130)));
    var ticks = ""; for (var i = 0; i <= e.n; i++) ticks += '<div class="pt-g" style="bottom:' + (i / e.n * 100) + '%"><span>' + yR(i * e.st) + '</span></div>';
    var cols = meses.map(function (x, i) {
      var tot = Math.max(x.V, x.inv) || 1, base = Math.min(x.V, x.inv), ganho = Math.max(0, x.g), perda = Math.max(0, -x.g), lado = i < 2 && n > 4 ? " pt-ae" : i > n - 3 && n > 4 ? " pt-ad" : "";
      var tip = '<div class="pt-tip"><b>' + x.rot + '</b><span><i style="background:' + COL_APL + '"></i>Aplicado<em>' + K.brl(x.inv) + '</em></span><span><i style="background:' + (x.g < 0 ? COL_PER : COL_GAN) + '"></i>' + (x.g < 0 ? "Perda" : "Ganho de capital") + '<em>' + K.brl(x.g) + '</em></span><span class="pt-tt">Patrimônio<em>' + K.brl(x.V) + '</em></span></div>';
      return '<div class="pt-c' + lado + '" tabindex="0" aria-label="' + x.rot + ': patrimônio ' + K.brl(x.V) + ', aplicado ' + K.brl(x.inv) + '"><div class="pt-s" style="height:' + (tot / e.top * 100).toFixed(2) + '%"><i class="b" style="height:' + (base / tot * 100).toFixed(2) + '%"></i>' +
        (ganho ? '<i class="g" style="height:' + Math.max(1.5, ganho / tot * 100).toFixed(2) + '%"></i>' : "") + (perda ? '<i class="p" style="height:' + Math.max(1.5, perda / tot * 100).toFixed(2) + '%"></i>' : "") + '</div>' + tip + '<small>' + (i % pulo === 0 || i === n - 1 ? x.rot : "") + '</small></div>';
    }).join("");
    return '<div class="pt-ch"><div class="pt-pl">' + ticks + '<div class="pt-cols">' + cols + '</div></div></div>';
  }
  function evolucaoMensal(h) {
    var todos = mensalDe(h), id = K.id("pv"), pers = ["6 meses", "12 meses", "Início"], per = todos.length > 12 ? "12 meses" : "Início";
    var corte = function (p) { return p === "Início" ? todos : todos.slice(-(p === "6 meses" ? 6 : 12)); };
    K.aoClicar(id + "p", function (v, m) { per = v; m.querySelector("#" + id).innerHTML = colunas(corte(v)); });
    var leg = '<div class="pt-lg"><span><i style="background:' + COL_APL + '"></i>Valor aplicado</span><span><i style="background:' + COL_GAN + '"></i>Ganho de capital</span><span><i style="background:' + COL_PER + '"></i>Perda</span></div>';
    return K.card("Evolução do patrimônio", leg + '<div id="' + id + '">' + colunas(corte(per)) + '</div>', K.botoes(id + "p", pers, per));
  }
  function consolidacao(pos) {
    var T = soma(pos, "valor") || 1, id = K.id("cs");
    var ord = pos.slice().sort(function (a, b) { return b.valor - a.valor; }), cl = porClasse(pos), gs = gruposSetor(pos), gm = gruposMercado(pos);
    var lista = [
      ["Classe", cl.map(function (g) { return { n: CLASSE[g.cl], v: g.valor, c: COR_CLASSE[g.cl] || "#8A8F99", s: g.l.length + (g.l.length === 1 ? " ativo" : " ativos"), meta: ler("eu_metas_cl", {})[g.cl] }; }), cl.length === 1 ? "classe" : "classes", "#/carteira/rebalanceamento"],
      ["Ativos", ord.map(function (p, i) { return { n: p.nome, v: p.valor, c: TONS[i % TONS.length], s: CLASSE[p.cl] || "", h: K.href(p.x) }; }), ord.length === 1 ? "ativo" : "ativos"],
      ["Setor", gs.map(function (g) { return { n: g.n, v: g.v, c: g.c, s: g.t.join(", "), meta: metasSetor()[g.n] }; }), gs.length === 1 ? "setor" : "setores", "#/carteira"]
    ];
    var paises = gm.filter(function (y) { return !SEM_PAIS[y.n]; });
    if (paises.length > 1) lista.push(["País", gm.map(function (y) { return { n: y.n, v: y.v, c: y.c, s: y.t.slice(0, 4).join(", ") + (y.t.length > 4 ? " e mais " + (y.t.length - 4) : "") }; }), gm.length === 1 ? "mercado" : "mercados"]);
    var algumaMeta = lista.some(function (L) { return L[1].some(function (x) { return temMeta(x.meta); }); });
    var painel = function (L, j) {
      var g = "pt" + j, it = L[1], mx = Math.max.apply(null, it.map(function (x) { return x.v; })) || 1, tem = it.some(function (x) { return temMeta(x.meta); });
      var linhas = it.map(function (x, k) {
        var p = x.v / T * 100;
        return '<div class="pt-r" data-g="' + g + '" data-k="' + k + '"><i class="d" style="background:' + x.c + '"></i><span class="pt-n">' + (x.h ? '<a href="' + x.h + '">' + K.esc(x.n) + '</a>' : K.esc(x.n)) + (x.s ? '<small title="' + K.esc(x.s) + '">' + K.esc(x.s) + '</small>' : "") + '</span>' +
          '<span class="pt-bb"><i style="width:' + (x.v / mx * 100).toFixed(1) + '%;background:' + x.c + '"></i></span><em>' + K.brl(x.v) + '</em><b>' + K.num(p, 1) + '%</b>' +
          '<span class="pt-id">' + (tem ? '<s>' + (temMeta(x.meta) ? K.num(x.meta, 1) + "%" : "—") + '</s>' + ajuste(x.meta, p) : "") + '</span></div>';
      }).join("");
      var cab = '<div class="pt-r pt-h"><span></span><span class="pt-n">' + L[0] + '</span><span class="pt-bb"></span><em>Valor</em><b>% da carteira</b><span class="pt-id">' + (tem ? '<s>Ideal</s>Ajuste' : "") + '</span></div>';
      var rodape = tem ? "" : (L[3] ? '<p class="pt-def"><a href="' + L[3] + '">Definir a posição ideal</a> para comparar com o que você tem hoje.</p>' : "");
      return '<div class="pt-p' + (j ? "" : " on") + '" data-p="' + L[0] + '"><div class="pt-d">' + roscaG(g, it.map(function (x) { return { n: x.n, v: x.v, c: x.c }; }), T, L[2]) + '</div><div class="pt-l">' + cab + '<div class="pt-rs">' + linhas + '</div>' + rodape + '</div></div>';
    };
    K.aoClicar(id + "t", function (v, m) {
      [].forEach.call(m.querySelectorAll("#" + id + " .pt-p"), function (p) { p.classList.toggle("on", p.getAttribute("data-p") === v); });
    });
    K.depois(function (m) {
      var sw = m.querySelector("#" + id + "i"), raiz = m.querySelector("#" + id); if (!sw || !raiz) return;
      sw.onchange = function () { raiz.classList.toggle("ideal", sw.checked); };
    });
    var dir = K.botoes(id + "t", lista.map(function (L) { return L[0]; }), "Classe") + (algumaMeta ? '<label class="pt-sw"><input type="checkbox" id="' + id + 'i">Posição ideal</label>' : "");
    return K.card("Consolidação do patrimônio", '<div class="cm-v pt-cons" id="' + id + '">' + lista.map(painel).join("") + '</div>', dir);
  }
  function liquidez(pos) {
    var t = soma(pos, "valor") || 1, prazos = [["Na hora", "criptomoedas", function (p) { return p.cl === "criptomoedas"; }, "#2D5A4C"], ["1 dia útil", "bolsas de fora", function (p) { return p.x.cur === "US$"; }, "#3B6FB6"], ["2 dias úteis", "B3", function (p) { return p.cl !== "criptomoedas" && p.x.cur !== "US$"; }, "#B4662A"]];
    var l = prazos.map(function (z) { return { n: z[0], d: z[1], v: soma(pos.filter(z[2]), "valor"), c: z[3] }; }).filter(function (z) { return z.v; });
    return K.card("Liquidez", '<p class="pt-sub">Em quanto tempo cada parte da carteira vira dinheiro na conta.</p><div class="pt-lq">' + l.map(function (z) { return '<i style="width:' + (z.v / t * 100).toFixed(2) + '%;background:' + z.c + '" title="' + z.n + ": " + K.num(z.v / t * 100, 1) + '%"></i>'; }).join("") + '</div>' +
      '<div class="pt-lr">' + l.map(function (z) { return '<div><i class="d" style="background:' + z.c + '"></i><span>' + z.n + '<small>' + z.d + '</small></span><em>' + K.brl(z.v) + '</em><b>' + K.num(z.v / t * 100, 1) + '%</b></div>'; }).join("") + '</div>');
  }
  function patrimonio(pos) {
    var h = historico(pos), n = h.dias.length - 1, V = h.V[n], inv = h.inv[n], g = V - inv, maior = pos.slice().sort(function (a, b) { return b.valor - a.valor; })[0], t = soma(pos, "valor") || 1;
    var pv = h.div.reduce(function (x, y) { return x + (y || 0); }, 0), maiorC = porClasse(pos).slice().sort(function (a, b) { return b.valor - a.valor; })[0];
    return '<div class="kx-g">' +
      kx("Patrimônio atual", K.brl(t), [["Valor aplicado", K.brl(inv)], ["Ativos na carteira", String(pos.length)]]) +
      kx("Ganho de capital", corN(g, sinal(g)), [["Sobre o aplicado", inv ? corN(g, sp(g / inv * 100)) : "—"], ["Proventos recebidos", K.brl(pv)]]) +
      kx("Maior posição", maior ? K.esc(maior.nome) : "—", [["Valor", maior ? K.brl(maior.valor) : "—"], ["% da carteira", maior ? K.num(maior.valor / t * 100, 1) + "%" : "—"]]) +
      kx("Maior classe", maiorC ? CLASSE[maiorC.cl] : "—", [["Valor", maiorC ? K.brl(maiorC.valor) : "—"], ["% da carteira", maiorC ? K.num(maiorC.valor / t * 100, 1) + "%" : "—"]]) + '</div>' +
      '<div class="pn-2">' + evolucaoMensal(h) + liquidez(pos) + '</div>' + consolidacao(pos);
  }
  var ABA = {
    rentabilidade: function (pos) {
      var h = historico(pos), ano = medidas(h, base(h, "12 meses"));
      var g = K.grafico("Sua carteira contra os índices", { periodos: ["6M", "1A", "Início"], per: "1A", fmt: pct1, legenda: K.legenda([["Carteira", "#17805E"], ["CDI", "#3B6FB6"], ["Ibovespa", "#B4662A"]]),
        series: function (per) { var a = base(h, per); return [{ n: "Carteira", c: "#17805E", p: acumulado(h, a, h.ret) }, { n: "CDI", c: "#3B6FB6", tr: true, p: acumulado(h, a, h.cdi) }, { n: "Ibovespa", c: "#B4662A", p: acumulado(h, a, h.ibov) }]; } });
      var meses = {}, pico = 1, x = 1, queda = 0;
      h.ret.forEach(function (r, i) { var d = h.datas[i], k = d.getFullYear() + "-" + d.getMonth(); meses[k] = (1 + (meses[k] || 0)) * (1 + r) - 1; x *= 1 + r; pico = Math.max(pico, x); queda = Math.min(queda, x / pico - 1); });
      var anos = h.datas.map(function (d) { return d.getFullYear(); }).filter(function (a, i, l) { return l.indexOf(a) === i; }).reverse();
      var mm = K.tb(["Ano"].concat(MESES).concat(["No ano"]), anos.map(function (a) { var t = 1, l = MESES.map(function (m, i) { var r = meses[a + "-" + i]; if (r == null) return "—"; t *= 1 + r; return K.pct(r * 100); }); return [a].concat(l).concat([K.pct((t - 1) * 100)]); }), "tb-m");
      var doze = Object.keys(meses).slice(-12);
      return g + resumoTabela(pos) + K.card("Mês a mês", mm) + K.card("Risco", K.kps([["Volatilidade em 12 meses", K.pc(ano.vol)], ["Índice de Sharpe", K.num(ano.sharpe)], ["Maior queda (drawdown)", K.pct(queda * 100)], ["Meses positivos", doze.filter(function (k) { return meses[k] > 0; }).length + " de " + doze.length]])) + altasBaixas(pos);
    },
    patrimonio: function (pos) { return patrimonio(pos); },
    proventos: function (pos) {
      var pr = proventos(pos), v = soma(pos, "valor"), porT = {}, porC = {}, custo = {};
      pr.doze.forEach(function (p) { porT[p.t] = (porT[p.t] || 0) + p.valor; var cl = K.qualquer(p.t).cl; porC[cl] = (porC[cl] || 0) + p.valor; });
      pos.forEach(function (p) { custo[p.t] = p.custo; });
      var ord = function (o) { return Object.keys(o).sort(function (a, b) { return o[b] - o[a]; }); }, l = ord(porT);
      return K.kps([["Recebidos em 12 meses", K.brl(pr.total)], ["Média por mês", K.brl(pr.total / 12)], ["A receber", K.brl(pr.aReceber), pr.vem.length ? "já anunciados" : "nada anunciado"], ["Dividend yield da carteira", K.pc(soma(pos, "prov") / v * 100), "pelo que os ativos pagaram em 12 meses"]], "topo4") +
        K.card("Por mês", K.barras(provMes(pos), curto)) +
        (pr.vem.length ? K.card("Próximos pagamentos", K.tb(["Pagamento", "Ativo", "Tipo", "Valor bruto"], pr.vem.slice(0, 10).map(function (p) { return [M.br(p.dia), K.nome(K.qualquer(p.t)), K.esc(p.tipo), K.brl(p.valor)]; })) + (pr.vem.length > 10 ? '<p class="mut">Depois de ' + M.br(pr.vem[9].dia) + ", mais " + K.brl(soma(pr.vem.slice(10), "valor")) + " já anunciados.</p>" : "")) : "") +
        (l.length ? '<div class="two-c">' + K.card("Por ativo, em 12 meses", K.tb(["Ativo", "Recebido", "Sobre o que você pagou"], l.map(function (t) { return [K.nome(K.qualquer(t)), K.brl(porT[t]), custo[t] ? K.pc(porT[t] / custo[t] * 100) : "—"]; }))) + K.card("Por classe", K.rosca(ord(porC).map(function (c) { return [CLASSE[c], porC[c]]; }))) + '</div>' : "");
    },
    rebalanceamento: function (pos) {
      var t = soma(pos, "valor"), g = porClasse(pos), metas = ler("eu_metas_cl", { acoes: 40, fiis: 25, rf: 25, etfs: 7, bdrs: 3 }), id = K.id("rb");
      /* classe que tem meta mas ainda não tem ativo também aparece, senão a soma não fecha */
      Object.keys(metas).forEach(function (cl) { if (metas[cl] > 0 && CLASSE[cl] && !g.some(function (x) { return x.cl === cl; })) g.push({ cl: cl, valor: 0 }); });
      var sai = function () {
        var tot = g.reduce(function (s, x) { return s + (metas[x.cl] || 0); }, 0);
        return K.tb(["Classe", "Hoje", "Sua meta", "Diferença"], g.map(function (x) { var dif = t * (metas[x.cl] || 0) / 100 - x.valor; return [CLASSE[x.cl], K.pc(x.valor / t * 100, 1), K.pc(metas[x.cl] || 0, 1), '<span class="pc ' + (dif >= 0 ? "pos" : "neg") + '">' + (dif >= 0 ? "Faltam " : "Sobram ") + K.brl(Math.abs(dif)) + '</span>']; })) + (Math.round(tot) !== 100 ? '<p class="aviso">Suas metas somam ' + K.num(tot, 0) + '%. Ajuste para fechar 100%.</p>' : '<p class="aviso">Conta feita sobre as metas que você digitou. Não é sugestão de compra ou venda.</p>');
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
    "imposto-de-renda": function () { return imposto(); },
    "integracao-b3": function () {
      return K.card("Trazer da B3 sozinho", '<ol class="passos"><li><b>Autorizar na Área do Investidor da B3.</b> Você libera o euanaliso só para leitura.</li><li><b>Sincronizar.</b> Posições e proventos entram na carteira "Carteira B3".</li><li><b>Conferir.</b> A informação pode ter até 4 dias úteis de atraso.</li></ol><a class="btn p dis">Conectar à B3 (em breve)</a>') +
        K.card("O que não vem da B3", '<p>Renda fixa bancária, CRI e CRA, debêntures, termo, aluguel e criptomoedas. Esses você lança à mão.</p>');
    },
    favoritos: function () {
      var fav = ler("eu_fav", EXEMPLO ? ["PETR4", "HGLG11", "IVVB11", "BTC"] : []), id = K.id("fv");
      var lista = function () { return fav.length ? K.tb(["Ativo", "Preço", "Dia", "12 meses", "", ""], fav.map(function (t, i) { var x = K.qualquer(t); return x ? [K.nome(x), K.din(x), K.pct(x.d), K.pct(x.a), K.mini(x.t, x.a), '<button type="button" class="btn o sm" data-x="' + i + '">Tirar</button>'] : [K.esc(t), "", "", "", "", '<button type="button" class="btn o sm" data-x="' + i + '">Tirar</button>']; })) : '<p class="mut">Nenhum favorito ainda.</p>'; };
      K.depois(function (m) {
        var f = m.querySelector("#" + id), l = m.querySelector("#" + id + "l");
        f.querySelector("button").onclick = function () { var x = K.qualquer(f.querySelector("input").value.trim()); if (x && fav.indexOf(x.t) < 0) { fav.unshift(x.t); guardar("eu_fav", fav); l.innerHTML = lista(); f.querySelector("input").value = ""; } };
        l.onclick = function (e) { var b = e.target.closest("[data-x]"); if (b) { fav.splice(+b.getAttribute("data-x"), 1); guardar("eu_fav", fav); l.innerHTML = lista(); } };
      });
      return K.card("Acompanhar um ativo", '<div class="form" id="' + id + '"><label>Código<input class="inp" placeholder="Ex.: VALE3"></label><button type="button" class="btn p">Adicionar</button></div>') + K.card("Meus favoritos", '<div id="' + id + 'l">' + lista() + '</div>');
    }
  };
  /* ---------- imposto de renda: sempre por CPF, com todas as carteiras juntas ---------- */
  var IR = null, NOMES = { comum: "Ações, ETFs e BDRs", dt: "Day trade", fii: "FIIs e Fiagros" }, SICALC = "https://sicalc.receita.fazenda.gov.br/sicalc/principal";
  var mesAno = function (ym) { return MESES[+ym.slice(5) - 1] + "/" + ym.slice(2, 4); };
  var ultimoDia = function (ym) { return M.isoDe(new Date(+ym.slice(0, 4), +ym.slice(5), 0)); };
  var SIT = {
    aberto: function () { return ["dep", "Mês em andamento"]; }, pago: function () { return ["free", "Pago"]; },
    pagar: function (x) { return ["pro", "Pagar até " + M.br(x.vence)]; }, vencido: function (x) { return ["ir-v", "Venceu em " + M.br(x.vence)]; },
    soma: function () { return ["dep", "Menos de R$ 10,00, soma no próximo"]; }, isento: function () { return ["free", "Isento"]; },
    prejuizo: function () { return ["dep", "Prejuízo guardado"]; }, zero: function () { return ["dep", "Sem imposto"]; }, nada: function () { return ["dep", "Sem vendas"]; }
  };
  function imposto() {
    var ops = lanc(), id = K.id("ir"), st = { mes: "", ano: "", pos: "" };
    IR = IR || (EXEMPLO ? { pagos: { "2026-08": true } } : ler("eu_ir", {}));
    ["pre", "ret", "pagos"].forEach(function (k) { IR[k] = IR[k] || {}; });
    if (!ops.length) return vazia;
    var apura = function () { return M.imposto(ops, { grupo: grupo, hoje: hoje(), pre: IR.pre, ret: IR.ret, pagos: IR.pagos }); };
    var chip = function (x) { var s = SIT[x.situacao](x); return '<span class="chip ' + s[0] + '">' + s[1] + '</span>'; };
    var sinal = function (v) { return '<span class="pc ' + (v > 0 ? "pos" : v < 0 ? "neg" : "") + '">' + K.brl(v) + '</span>'; };
    var campo = function (rot, attr, v) { return '<label>' + rot + '<input class="inp" inputmode="decimal" ' + attr + ' placeholder="0,00" value="' + (v ? K.num(v) : "") + '"></label>'; };
    function detalhe(x) {
      var m = x.mes, vendas = { comum: m.vAcoes + m.vComum, dt: m.vDt, fii: m.vFii }, l = [], contas = [["Imposto do mês", x.imposto + x.impCripto]];
      ["comum", "dt", "fii"].forEach(function (k) { var y = x.tipos[k]; if (vendas[k]) l.push([NOMES[k], K.brl(vendas[k]), sinal(k === "comum" ? M.cent(m.rAcoes + m.rComum) : y.res), K.brl(y.usado), K.brl(y.base), y.aliq + "%", K.brl(y.imp)]); });
      if (m.vCripto) l.push(["Criptomoedas", K.brl(m.vCripto), sinal(M.cent(m.gCripto)), "—", K.brl(x.impCripto ? M.cent(m.gCripto) : 0), "15%", K.brl(x.impCripto)]);
      if (m.vFonte) l.push(["ETFs de renda fixa", K.brl(m.vFonte), "—", "—", "—", "na fonte", K.brl(0)]);
      if (m.vLivre) l.push(["FI-Infra", K.brl(m.vLivre), "—", "—", "—", "isento", K.brl(0)]);
      if (x.retido) contas.push(["Retido na fonte", -x.retido]);
      if (x.veio) contas.push(["Veio de meses anteriores", x.veio]);
      contas.push(["Total", x.total + x.totalCripto]);
      var devo = x.darf || x.darfCripto, aberto = x.situacao === "aberto";
      return (l.length ? K.tb(["Tipo", "Vendas", "Resultado", "Prejuízo usado", "Lucro tributado", "Alíquota", "Imposto"], l) : '<p class="mut">Nenhuma venda neste mês.</p>') +
        (x.isento ? '<p>Vendas de ações até ' + K.brl(M.TETO) + ' no mês: lucro de ' + K.brl(x.isento) + ' isento.</p>' : "") +
        '<div class="ir-d"><div>' + contas.map(function (c) { return '<div class="lin"><span>' + c[0] + '</span><b>' + K.brl(c[1]) + '</b></div>'; }).join("") + '</div>' +
        '<div class="form">' + campo("Imposto já retido na fonte no mês (R$)", 'data-ret="' + x.ym + '"', IR.ret[x.ym]) + '</div></div>' +
        (devo && !aberto ? '<p>' + (x.darf ? 'DARF de <b>' + K.brl(x.darf) + '</b>, código <b>6015</b>, período de apuração ' + M.br(ultimoDia(x.ym)) + ', vencimento <b>' + M.br(x.vence) + '</b>.' : "") + (x.darfCripto ? ' Criptomoedas: DARF de <b>' + K.brl(x.darfCripto) + '</b>, código <b>4600</b>, vencimento <b>' + M.br(x.vence) + '</b>.' : "") + (x.situacao === "vencido" ? " Depois do vencimento, o Sicalc soma multa e juros." : "") + '</p>' +
          '<div class="ir-b"><a class="btn p" href="' + SICALC + '" target="_blank" rel="noopener">Emitir no site da Receita</a> <button type="button" class="btn o" data-pago="' + x.ym + '">' + (x.pago ? "Desfazer pagamento" : "Marcar como pago") + '</button></div>' : "") +
        (devo && aberto ? '<p class="mut">O valor fecha no último dia do mês e vence em ' + M.br(x.vence) + '.</p>' : "");
    }
    function desenho() {
      var r = apura(), at = r.atual, v = at.mes.vAcoes, perdas = r.saldo.comum + r.saldo.dt + r.saldo.fii;
      var dev = r.meses.filter(function (x) { return x.situacao === "pagar" || x.situacao === "vencido"; }), venc = dev.filter(function (x) { return x.situacao === "vencido"; }), prox = dev.filter(function (x) { return x.situacao === "pagar"; })[0];
      var deve = dev.reduce(function (s, x) { return s + x.darf + x.darfCripto; }, 0);
      var l = r.meses.filter(function (x) { return x.vendas || x.total || x.ym === at.ym; }).reverse();
      var anos = l.map(function (x) { return x.ym.slice(0, 4); }).filter(function (a, i, t) { return t.indexOf(a) === i; });
      if (anos.indexOf(st.ano) < 0) { var abre = prox || venc[venc.length - 1]; st.ano = abre ? abre.ym.slice(0, 4) : anos[0]; } /* abre no mês que pede atenção */
      var doAno = l.filter(function (x) { return x.ym.slice(0, 4) === st.ano; });
      var acha = function (f) { return doAno.filter(f)[0]; };
      var sel = acha(function (x) { return x.ym === st.mes; }) || acha(function (x) { return x.situacao === "pagar"; }) || acha(function (x) { return x.situacao === "vencido"; }) || acha(function (x) { return x.vendas; }) || doAno[0];
      var prim = +M.ordenar(ops)[0].d.slice(0, 4), este = +hoje().slice(0, 4), op = []; for (var a = este; a >= prim; a--) op.push(String(a));
      if (op.indexOf(st.pos) < 0) st.pos = op[1] || op[0];
      var ps = M.posicoes(ops, st.pos + "-12-31", grupo), antes = M.posicoes(ops, (+st.pos - 1) + "-12-31", grupo), ts = Object.keys(ps).sort();
      return (r.falta.length ? '<div class="alert">Falta lançar compra de ' + r.falta.map(K.esc).join(", ") + '. Sem ela, o imposto dessas vendas sai incompleto.</div>' : "") +
        K.kps([["Imposto a pagar", K.brl(deve), prox ? "próximo vencimento em " + M.br(prox.vence) : venc.length ? "já vencido" : "nada pendente"],
          ["Vendas de ações em " + mesAno(at.ym), K.brl(v), v > M.TETO ? "passou de " + K.brl(M.TETO) : "faltam " + K.brl(M.TETO - v) + " para o limite"],
          ["Imposto em " + mesAno(at.ym), K.brl(at.total + at.totalCripto), at.total + at.totalCripto ? "até agora, vence em " + M.br(at.vence) : "até agora"], ["Prejuízo a compensar", K.brl(perdas), "abate lucros futuros"]], "topo4") +
        K.card("Isenção de ações em " + mesAno(at.ym), '<div class="' + (v > M.TETO ? "ir-c" : "") + '">' + K.faixas([["Vendido", v / M.TETO * 100]]) + '</div><p>' + (v > M.TETO ? "As vendas passaram de " + K.brl(M.TETO) + ". O lucro com ações neste mês paga 15%." : "Vendendo até " + K.brl(M.TETO) + " em ações no mês, o lucro é isento. ETFs, BDRs, FIIs e day trade pagam sobre qualquer valor.") + '</p>') +
        K.card("Imposto por mês", (venc.length > 1 ? '<div class="alert">' + venc.length + ' meses vencidos. Se já pagou, <button type="button" class="btn o sm" data-todos="1">Marcar todos como pagos</button></div>' : "") +
          K.tb(["Mês", "Vendas", "Resultado", "Prejuízo usado", "Imposto", "Situação", ""], doAno.map(function (x) { return ["<b>" + mesAno(x.ym) + "</b>", K.brl(x.vendas), sinal(M.cent(x.resultado + x.mes.gCripto)), K.brl(x.usado), K.brl(x.total + x.totalCripto), chip(x), '<button type="button" class="btn o sm" data-mes="' + x.ym + '"' + (x === sel ? ' aria-pressed="true"' : "") + '>Ver conta</button>']; }), "ir-t"), anos.length > 1 ? K.botoes(id + "a", anos, st.ano) : "") +
        K.card("Conta de " + mesAno(sel.ym), detalhe(sel), chip(sel), id + "d") +
        (r.exterior.length ? K.card("Ativos no exterior", K.tb(["Ano", "Vendas", "Resultado", "Prejuízo usado", "Imposto (15%)"], r.exterior.slice().reverse().map(function (y) { return [y.ano, K.brl(y.vendas), sinal(y.res), K.brl(y.usado), K.brl(y.imposto)]; })) + '<p>Entra na declaração anual, sem DARF por mês. Os dividendos de fora também entram nela.</p>') : "") +
        K.card("Prejuízos de antes", '<p>Tinha prejuízo a compensar antes do primeiro lançamento? Informe aqui.</p><div class="form">' + ["comum", "dt", "fii"].map(function (k) { return campo(NOMES[k] + " (R$)", 'data-pre="' + k + '"', IR.pre[k]); }).join("") + '</div><p class="mut">Saldo hoje: ' + ["comum", "dt", "fii"].map(function (k) { return NOMES[k] + ", " + K.brl(r.saldo[k]); }).join("; ") + '.</p>') +
        K.card("Bens para a declaração", (ts.length ? K.tb(["Ativo", "Quantidade", "Preço médio", "Custo em 31/12/" + (+st.pos - 1), "Custo em " + (+st.pos === este ? M.br(hoje()) : "31/12/" + st.pos)], ts.map(function (t) { var p = ps[t], x = K.qualquer(t); return [x ? K.nome(x) : K.esc(t), qtd(p.q), K.brl(p.custo / p.q), K.brl(antes[t] ? antes[t].custo : 0), K.brl(p.custo)]; })) : '<p class="mut">Nenhum ativo nesta data.</p>') + '<p class="mut">A declaração usa o custo, não o preço de mercado.</p>', op.length > 1 ? K.botoes(id + "p", op, st.pos) : "");
    }
    K.depois(function (m) {
      var b = m.querySelector("#" + id); if (!b) return;
      var refaz = function (grava) { if (grava) guardar("eu_ir", IR); b.innerHTML = desenho(); };
      b.onclick = function (e) {
        var y = e.target.closest("button"); if (!y) return;
        var g = function (n) { return y.getAttribute("data-" + n); }, dono = y.parentNode.id;
        if (g("mes")) { st.mes = g("mes"); refaz(); b.querySelector("#" + id + "d").scrollIntoView({ block: "nearest" }); }
        else if (g("pago")) { st.mes = g("pago"); if (IR.pagos[st.mes]) delete IR.pagos[st.mes]; else IR.pagos[st.mes] = true; refaz(true); }
        else if (g("todos")) { apura().meses.forEach(function (x) { if (x.situacao === "vencido") IR.pagos[x.ym] = true; }); refaz(true); }
        else if (dono === id + "a") { st.ano = g("v"); st.mes = ""; refaz(); }
        else if (dono === id + "p") { st.pos = g("v"); refaz(); }
      };
      b.onchange = function (e) {
        var t = e.target, v = Math.max(0, K.lerNum(t.value) || 0), k = t.getAttribute("data-pre"), n = t.getAttribute("data-ret");
        if (k) IR.pre[k] = v; else if (n) { if (v) IR.ret[n] = v; else delete IR.ret[n]; st.mes = n; } else return;
        refaz(true);
      };
    });
    return '<div id="' + id + '">' + desenho() + '</div><p class="aviso">Conta feita com o que você lançou, somando todas as suas carteiras. Opções, termo e aluguel não entram.</p>';
  }

  /* o que cada operação pede: [rótulo da quantidade, rótulo do preço ou "", tem custos, "salva" ou "salvo"] */
  var OPS = { "Compra": ["Quantidade", "Preço unitário (R$)", 1, "salva"], "Venda": ["Quantidade", "Preço unitário (R$)", 1, "salva"], "Bonificação": ["Quantidade recebida", "Custo por ação (R$)", 0, "salva"], "Desdobramento": ["Quantidade que entrou", "", 0, "salvo"], "Grupamento": ["Quantidade que saiu", "", 0, "salvo"] };
  /* campo de data: as barras entram sozinhas enquanto se digita (só números), e o calendário pequeno preenche o campo.
     Datas futuras ficam desabilitadas, porque o lançamento é de algo que já aconteceu. */
  var MESES_LONGOS = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  function mascaraData(v, apagando) {
    var n = String(v).replace(/\D/g, "").slice(0, 8), s = n.slice(0, 2);
    if (n.length > 2) s += "/" + n.slice(2, 4); else if (n.length === 2 && !apagando) s += "/";
    if (n.length > 4) s += "/" + n.slice(4); else if (n.length === 4 && !apagando) s += "/";
    return s;
  }
  function campoData(valor) {
    return '<label>Data<span class="dtc"><input class="inp" data-f="data" inputmode="numeric" autocomplete="off" maxlength="10" placeholder="dd/mm/aaaa" value="' + K.esc(valor) + '"><button type="button" class="dtc-b" tabindex="-1" aria-label="Abrir calendário" aria-haspopup="dialog"><svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="4.5" width="14" height="12.5" rx="2"/><path d="M3 8.5h14M7 2.5v3M13 2.5v3"/></svg></button><span class="dtc-p" role="dialog" aria-label="Escolher a data" hidden></span></span></label>';
  }
  function ligaData(f) {
    var inp = f.querySelector("[data-f=data]"), bt = f.querySelector(".dtc-b"), pop = f.querySelector(".dtc-p"), ref = null;
    var hojeD = new Date(), hojeIso = M.isoDe(hojeD);
    var fecha = function () { pop.hidden = true; };
    window.addEventListener("scroll", function () { if (f.isConnected && !pop.hidden) fecha(); }, true);
    window.addEventListener("resize", function () { if (f.isConnected && !pop.hidden) fecha(); });
    var desenha = function () {
      var a = ref.getFullYear(), m = ref.getMonth(), sel = M.iso(inp.value), primeiro = new Date(a, m, 1).getDay(), dias = new Date(a, m + 1, 0).getDate(), c = "";
      for (var i = 0; i < primeiro; i++) c += "<i></i>";
      for (var d = 1; d <= dias; d++) {
        var iso = M.isoDe(new Date(a, m, d)), futuro = iso > hojeIso;
        c += '<button type="button" data-d="' + iso + '"' + (futuro ? " disabled" : "") + (iso === sel ? ' class="on"' : iso === hojeIso ? ' class="hj"' : "") + ">" + d + "</button>";
      }
      var anos = ""; for (var y = hojeD.getFullYear(); y >= hojeD.getFullYear() - 30; y--) anos += "<option" + (y === a ? " selected" : "") + ">" + y + "</option>";
      var mesesH = MESES_LONGOS.map(function (n, k) { return "<option value=" + k + (k === m ? " selected" : "") + (a === hojeD.getFullYear() && k > hojeD.getMonth() ? " disabled" : "") + ">" + n + "</option>"; }).join("");
      var proxOk = a < hojeD.getFullYear() || m < hojeD.getMonth();
      pop.innerHTML = '<div class="dtc-h"><button type="button" data-n="-1" aria-label="Mês anterior">‹</button><select data-m aria-label="Mês">' + mesesH + '</select><select data-a aria-label="Ano">' + anos + '</select><button type="button" data-n="1" aria-label="Próximo mês"' + (proxOk ? "" : " disabled") + '>›</button></div>' +
        '<div class="dtc-s"><span>D</span><span>S</span><span>T</span><span>Q</span><span>Q</span><span>S</span><span>S</span></div><div class="dtc-g">' + c + '</div><div class="dtc-f"><button type="button" data-d="' + hojeIso + '">Hoje</button></div>';
    };
    var abre = function () {
      var iso = M.iso(inp.value); ref = iso ? new Date(+iso.slice(0, 4), +iso.slice(5, 7) - 1, 1) : new Date(hojeD.getFullYear(), hojeD.getMonth(), 1);
      if (ref > hojeD) ref = new Date(hojeD.getFullYear(), hojeD.getMonth(), 1);
      desenha(); pop.hidden = false;
      /* o cartão corta o que passa da borda, então o calendário usa posição fixa, colada no campo (e sobe se faltar espaço embaixo) */
      var r = inp.getBoundingClientRect(), alt = pop.offsetHeight || 330, abaixo = window.innerHeight - r.bottom;
      pop.style.left = Math.max(8, Math.min(r.left, window.innerWidth - pop.offsetWidth - 8)) + "px";
      pop.style.top = (abaixo >= alt + 12 || r.top < alt + 12 ? r.bottom + 6 : r.top - alt - 6) + "px";
    };
    inp.oninput = function (e) { var ap = e.inputType && e.inputType.indexOf("delete") === 0; inp.value = mascaraData(inp.value, ap); };
    inp.onfocus = function () { inp.select(); };
    bt.onclick = function () { if (pop.hidden) abre(); else fecha(); };
    pop.onclick = function (e) {
      var b = e.target.closest("button"); if (!b || b.disabled) return;
      if (b.getAttribute("data-n")) { ref = new Date(ref.getFullYear(), ref.getMonth() + +b.getAttribute("data-n"), 1); desenha(); }
      else if (b.getAttribute("data-d")) { inp.value = M.br(b.getAttribute("data-d")); fecha(); inp.dispatchEvent(new Event("input", { bubbles: true })); var prox = f.querySelector("[data-f=q]"); if (prox) prox.focus(); }
    };
    pop.onchange = function (e) {
      var t = e.target, a = t.hasAttribute("data-a") ? +t.value : ref.getFullYear(), m = t.hasAttribute("data-m") ? +t.value : ref.getMonth();
      if (a === hojeD.getFullYear() && m > hojeD.getMonth()) m = hojeD.getMonth();
      ref = new Date(a, m, 1); desenha();
    };
    document.addEventListener("mousedown", function (e) { if (f.isConnected && !pop.hidden && !e.target.closest(".dtc")) fecha(); });
    f.addEventListener("keydown", function (e) { if (e.key === "Escape" && !pop.hidden) { fecha(); bt.focus(); } });
  }
  function lancamentos(api, ativo) {
    var c = api.atual(), cart = c ? c.id : ((api.carts().filter(function (x) { return x.o !== "B3"; })[0] || {}).id || "man"), id = K.id("ln"), b3 = c && c.o === "B3";
    var lista = function () {
      var l = lanc().map(function (l, i) { return { l: l, i: i, d: M.iso(l.data) }; }).filter(function (o) { return !c || o.l.cart === c.id; }).sort(function (a, b) { return a.d < b.d ? 1 : a.d > b.d ? -1 : a.i - b.i; });
      if (!l.length) return '<p class="mut">Nenhum lançamento ainda.</p>';
      return K.tb(["Data", "Operação", "Ativo", "Quantidade", "Preço", "Custos", "Total", ""], l.map(function (o) {
        var l = o.l, v = l.q * (l.pm || 0), k = l.c || 0;
        return [K.esc(l.data), K.esc(l.op), K.esc(l.t), qtd(l.q), l.pm ? K.brl(l.pm) : "—", k ? K.brl(k) : "—", v ? K.brl(l.op === "Venda" ? v - k : v + k) : "—", EXEMPLO ? '<span class="mut">exemplo</span>' : '<button type="button" class="btn o sm" data-x="' + o.i + '">Apagar</button>'];
      }));
    };
    var compras = function () { return K.barras(porMes(daCarteira(c).filter(function (l) { return l.op === "Compra"; }), function (l) { return M.iso(l.data); }, function (l) { return l.q * l.pm + (l.c || 0); }), curto); };
    var form = b3 ? '<p class="mut">A carteira sincronizada com a B3 é somente leitura. Escolha outra carteira para lançar.</p>' :
      '<div class="form lan" id="' + id + '"><label>Operação<select class="inp" data-f="op">' + Object.keys(OPS).map(function (o) { return '<option>' + o + '</option>'; }).join("") + '</select></label><label>Ativo<input class="inp" data-f="t" placeholder="Ex.: PETR4" autocomplete="off" autocapitalize="characters" value="' + K.esc(ativo || "") + '"></label>' + campoData(new Date().toLocaleDateString("pt-BR")) +
      '<label><span data-r="q">Quantidade</span><input class="inp" data-f="q" inputmode="decimal" autocomplete="off" placeholder="0"></label><label data-l="pm"><span data-r="pm">Preço unitário (R$)</span><input class="inp" data-f="pm" inputmode="decimal" autocomplete="off" placeholder="0,00"></label><label data-l="c">Corretagem e taxas (R$)<input class="inp" data-f="c" inputmode="decimal" autocomplete="off" placeholder="0,00"></label></div>' +
      '<div class="lan-f"><button type="button" class="btn p" data-salvar>Salvar lançamento</button><span class="lan-t" data-tot></span></div><p class="aviso" id="' + id + 'm" role="status">Fica guardado na sua conta, em qualquer aparelho.</p>';
    K.depois(function (m) {
      var f = m.querySelector("#" + id), l = m.querySelector("#" + id + "l"), msg = m.querySelector("#" + id + "m"), bar = m.querySelector("#" + id + "b");
      var refaz = function () { l.innerHTML = lista(); bar.innerHTML = compras(); };
      if (f) {
        var campo = function (n) { return f.querySelector("[data-f=" + n + "]"); }, g = function (n) { return campo(n).value.trim(); };
        var dizer = function (t, ok) { msg.textContent = t; msg.className = "aviso" + (ok === true ? " ok" : ok === false ? " erro" : ""); };
        var tot = m.querySelector("[data-tot]");
        /* mostra quanto vai custar (ou render) a operação enquanto a pessoa preenche, para ela ver na hora se digitou errado */
        var mostraTotal = function () {
          var o = OPS[g("op")], q = K.lerNum(g("q")), pm = o[1] ? K.lerNum(g("pm")) : 0, cu = o[2] ? K.lerNum(g("c")) || 0 : 0;
          tot.innerHTML = q > 0 && pm > 0 ? (g("op") === "Venda" ? "Total recebido " : "Total ") + "<b>" + K.brl(g("op") === "Venda" ? q * pm - cu : q * pm + cu) + "</b>" : "";
        };
        var rotulos = function () {
          var o = OPS[g("op")]; f.querySelector("[data-r=q]").textContent = o[0]; if (o[1]) f.querySelector("[data-r=pm]").textContent = o[1];
          f.querySelector("[data-l=pm]").style.display = o[1] ? "" : "none"; f.querySelector("[data-l=c]").style.display = o[2] ? "" : "none"; mostraTotal();
        };
        campo("op").onchange = rotulos;
        f.oninput = function (e) { if (e.target.getAttribute("data-f") !== "data") mostraTotal(); };
        ligaData(f);
        /* Enter em qualquer campo salva, como num formulário comum */
        f.onkeydown = function (e) { if (e.key === "Enter" && e.target.tagName === "INPUT") { e.preventDefault(); m.querySelector("[data-salvar]").click(); } };
        /* depois de salvar, o formulário volta inteiro ao começo: nada de dado do lançamento anterior para trás */
        var limpa = function () {
          campo("op").value = "Compra"; campo("t").value = ""; campo("data").value = new Date().toLocaleDateString("pt-BR");
          ["q", "pm", "c"].forEach(function (n) { campo(n).value = ""; }); rotulos(); campo("t").focus();
        };
        m.querySelector("[data-salvar]").onclick = function () {
          var o = OPS[g("op")], x = K.qualquer(g("t")), q = K.lerNum(g("q")), pm = o[1] ? K.lerNum(g("pm")) : 0, cu = o[2] ? K.lerNum(g("c")) || 0 : 0, dia = M.iso(g("data"));
          if (EXEMPLO) { dizer("Esta é uma carteira de exemplo e não grava lançamentos. Volte para a sua carteira para lançar.", false); return; }
          if (!x) { dizer("Escolha um ativo da lista. Exemplo: PETR4.", false); campo("t").focus(); return; }
          if (!dia) { dizer("Escreva a data assim: 05/12/2026.", false); campo("data").focus(); return; }
          if (dia > hoje()) { dizer("Essa data ainda não chegou.", false); campo("data").focus(); return; }
          if (!(q > 0)) { dizer("Informe a quantidade.", false); campo("q").focus(); return; }
          if (o[1] && !(pm > 0)) { dizer("Informe o preço.", false); campo("pm").focus(); return; }
          if (cu < 0) { dizer("Corretagem e taxas não podem ser negativas.", false); return; }
          var todos = lanc(), antes = excesso(cart, todos, x.t), novo = { cart: cart, op: g("op"), t: x.t, data: M.br(dia), q: q, pm: pm }; if (cu) novo.c = cu; todos.unshift(novo);
          if (excesso(cart, todos, x.t) > antes + 1e-9) { dizer("Nesta carteira não havia " + qtd(q) + " de " + x.t + " nessa data. Confira a quantidade, a data e a carteira escolhida.", false); return; }
          guardar("eu_lanc", todos); refaz(); limpa(); dizer(novo.op + " de " + x.t + " " + o[3] + ". Pode lançar o próximo.", true);
        };
      }
      if (l) l.onclick = function (e) { var bt = e.target.closest("[data-x]"); if (bt) { var t = lanc(); t.splice(+bt.getAttribute("data-x"), 1); guardar("eu_lanc", t); refaz(); } };
    });
    return K.card("Novo lançamento" + (c ? " em " + K.esc(c.n) : ""), form) + K.card("Compras por mês", '<div id="' + id + 'b">' + compras() + '</div>') + K.card("Lançamentos", '<div id="' + id + 'l">' + lista() + '</div>');
  }
  P.carteiraSub = function (p, a, b, api) {
    var k = p.r.split("/")[1], c = api.atual(), corpo; nomes(api);
    if (k === "lancamentos") corpo = lancamentos(api, a && a.get ? a.get("t") : "");
    else {
      var pos = posicoes(c);
      if (!pos.length && k !== "integracao-b3" && k !== "favoritos" && k !== "imposto-de-renda") corpo = vazia;
      else if (ABA[k]) corpo = ABA[k](pos);
      else return null;
    }
    return topo(api, p.t, p.r) + corpo + api.AVISO;
  };
})();
