/* Ficha da ação (#/acoes/petr4). Os números vêm de mercado.js; ação sem dado não tem ficha. */
(function () {
  var F = window.fmt, X = window.EU_ACOES, HOJE = new Date(2026, 11, 5);
  var SEC = [["cot", "Cotação"], ["ren", "Rentabilidade"], ["sim", "Se tivesse investido"], ["ind", "Indicadores"], ["chk", "Critérios"], ["div", "Dividendos"], ["rl", "Receita e lucro"], ["res", "Resultados"], ["bp", "Balanço"], ["cx", "Caixa"], ["con", "Graham e Bazin"], ["op", "Opções"], ["cmp", "Comparação"], ["emp", "Empresa"], ["aci", "Acionistas"], ["dad", "Dados"], ["lc", "Lucro e cotação"], ["com", "Documentos"], ["not", "Notícias"], ["duv", "Dúvidas"]];
  var PER = { "1M": 1, "3M": 1, "6M": 1, "No ano": 1, "1A": 1, "5A": 1 };
  var MES = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
  var est = null, LG = { longo: function (per) { return per === "10A" || per === "Máx"; } }; /* longo_ui.js carrega depois deste */

  function num(seed) { var s = X.semente(seed); return function (a, b) { s = (s * 16807) % 2147483647; return a + (s / 2147483647) * (b - a); }; }
  var dois = function (n) { return (n < 10 ? "0" : "") + n; };
  var data = function (d) { return dois(d.getDate()) + "/" + dois(d.getMonth() + 1) + "/" + String(d.getFullYear()).slice(2); };
  var n1 = function (v) { return v == null ? "—" : F.num(v, 1); };
  var pc1 = function (v) { return v == null ? "—" : F.num(v, 1) + "%"; };
  var pct = function (v) { return '<span class="pc ' + F.cls(v) + '">' + F.pct(v) + '</span>'; };
  var bi = function (v) { return Math.abs(v) < 1 ? "R$ " + F.num(v * 1000, 0) + " mi" : "R$ " + F.num(v, 1) + " bi"; };
  function card(t, corpo, dir, id) { return '<section class="card"' + (id ? ' id="' + id + '"' : '') + '><header><h3>' + t + '</h3><div>' + (dir || "") + '</div></header><div class="cb">' + corpo + '</div></section>'; }
  function tb(cols, linhas) { return '<div class="tw"><table class="tb tb-s"><thead><tr>' + cols.map(function (c) { return '<th>' + c + '</th>'; }).join("") + '</tr></thead><tbody>' + linhas.map(function (l) { return '<tr>' + l.map(function (c) { return '<td>' + c + '</td>'; }).join("") + '</tr>'; }).join("") + '</tbody></table></div>'; }
  function kps(itens) { return '<div class="kps">' + itens.map(function (k) { return '<div class="kp"><small>' + k[0] + '</small><b class="kv' + (/\d/.test(String(k[1]).replace(/<[^>]*>/g, "")) || String(k[1]).replace(/<[^>]*>/g, "").length < 11 ? "" : " tx") + '">' + k[1] + '</b>' + (k[2] ? '<small class="mut">' + k[2] + '</small>' : '') + '</div>'; }).join("") + '</div>'; }
  function botoes(cls, itens, on) { return '<div class="per ' + cls + '">' + itens.map(function (x) { return '<button type="button" data-v="' + x + '"' + (x === on ? ' class="on" aria-pressed="true"' : ' aria-pressed="false"') + '>' + x + '</button>'; }).join("") + '</div>'; }

  /* série de preço de exemplo que termina no preço atual e bate com a variação em 12 meses */
  var JANELA = { "1M": 31, "3M": 92, "6M": 183, "1A": 365, "5A": 1830 };
  var doIso = function (s) { return new Date(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)); };
  function janela(hist, per) {
    /* a janela começa no último fechamento até a data de corte: é a mesma base da variação em 12 meses */
    var corte = new Date(); corte.setHours(0, 0, 0, 0); if (per === "No ano") corte = new Date(corte.getFullYear() - 1, 11, 31); else corte.setDate(corte.getDate() - JANELA[per]);
    var i0 = 0; hist.forEach(function (p, i) { if (doIso(p[0]) <= corte) i0 = i; });
    var l = hist.slice(i0);
    /* 1 e 5 anos: um ponto por semana, para o eixo do tempo ficar uniforme */
    if (per === "1A" || per === "5A") l = l.filter(function (p, i) { return i === 0 || i === l.length - 1 || Math.floor((doIso(p[0]) / 864e5 + 3) / 7) !== Math.floor((doIso(l[i + 1][0]) / 864e5 + 3) / 7); });
    return l.map(function (p) { return { d: doIso(p[0]), v: p[1] }; });
  }
  function precos(a, per) {
    if (LG.longo(per)) return window.EU_LONGO.serie(a, a.br.hist, per);
    var real = janela(a.br.hist, per); real[real.length - 1].v = a.p; return real;
  }

  /* ---------- gráfico de linha com 1 ou 2 séries ---------- */
  var grad = 0;
  function linhas(box, series, fmtY, nome) {
    var P = series[0].p, um = series.length === 1, W = Math.max(box.clientWidth, 280), H = W < 520 ? 230 : um ? 320 : 260, b = 24, topo = 14;
    if (!P.length) { box.innerHTML = '<p class="mut">Sem histórico para este período.</p>'; return; }
    if (P.length < 2) { box.innerHTML = '<p class="mut">O gráfico aparece a partir do segundo dia.</p>'; return; }
    var todos = [].concat.apply([], series.map(function (s) { return s.p.map(function (p) { return p.v; }); }));
    var mn = Math.min.apply(null, todos), mx = Math.max.apply(null, todos), folga = (mx - mn) * 0.14 || Math.abs(mx) * 0.02 || 1;
    var alto = mx, baixo = mn; mn -= folga; mx += folga;
    /* variação pequena demais para a escala: abre a faixa até cada linha do eixo ter um número diferente */
    for (var t = 0; t < 12; t++) {
      var visto = {}, repete = false;
      for (var j5 = 0; j5 < 5; j5++) { var rot = fmtY(mn + (mx - mn) * (j5 + 0.5) / 5); if (visto[rot]) repete = true; visto[rot] = 1; }
      if (!repete) break;
      var meio = (mx + mn) / 2, faixa = mx - mn; mn = meio - faixa; mx = meio + faixa;
    }
    /* uma série só: a cor diz se o período subiu ou caiu */
    var cor = function (s) { return um ? (P[P.length - 1].v >= P[0].v ? "#12805C" : "#C4412F") : s.c; };
    var e = Math.max(54, String(fmtY(mx)).length * 6.6 + 12), ultimo = fmtY(P[P.length - 1].v);
    var d = um && W >= 520 ? Math.max(58, String(ultimo).length * 7.2 + 16) : 8;
    var px = function (i) { return P.length < 2 ? e : e + i * (W - e - d) / (P.length - 1); }, py = function (v) { return topo + (mx - v) / (mx - mn) * (H - b - topo); };
    var g = "", i;
    for (i = 0; i < 5; i++) { var v = mn + (mx - mn) * (i + 0.5) / 5; g += '<line x1="' + e + '" x2="' + (W - d) + '" y1="' + py(v) + '" y2="' + py(v) + '"/><text x="' + (e - 8) + '" y="' + (py(v) + 3.5) + '" text-anchor="end">' + fmtY(v) + '</text>'; }
    var marcas = W < 520 ? [0, 0.5, 1] : [0, 0.25, 0.5, 0.75, 1];
    /* poucos dias: uma data por ponto, sem repetir */
    var ks = []; marcas.forEach(function (f) { var k = Math.round(f * (P.length - 1)); if (ks.indexOf(k) < 0) ks.push(k); });
    marcas = ks.map(function (k) { return k / (P.length - 1); });
    marcas.forEach(function (f, j) { var k = Math.round(f * (P.length - 1)); g += '<text x="' + px(k) + '" y="' + (H - 7) + '" text-anchor="' + (j === 0 ? "start" : j === marcas.length - 1 ? "end" : "middle") + '">' + data(P[k].d) + '</text>'; });
    var cam = series.map(function (s) { return s.p.map(function (p, k) { return (k ? "L" : "M") + px(k).toFixed(1) + " " + py(p.v).toFixed(1); }).join(""); });
    var id = "gd" + (++grad), extra = "", area = "";
    if (um) {
      var c = cor(series[0]);
      area = '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + c + '" stop-opacity=".30"/><stop offset="1" stop-color="' + c + '" stop-opacity=".02"/></linearGradient></defs>' +
        '<path fill="url(#' + id + ')" d="' + cam[0] + "L" + px(P.length - 1) + " " + (H - b) + "L" + e + " " + (H - b) + 'Z"/>';
      if (W >= 520 && P.length > 8 && alto > baixo) [[alto, "Máxima", -9], [baixo, "Mínima", 17]].forEach(function (m) {
        var k = todos.indexOf(m[0]), x = px(k), anc = x < e + 80 ? "start" : x > W - d - 80 ? "end" : "middle";
        extra += '<circle class="ext" r="3" cx="' + x + '" cy="' + py(m[0]) + '"/><text class="ext" x="' + x + '" y="' + (py(m[0]) + m[2]) + '" text-anchor="' + anc + '">' + m[1] + " " + fmtY(m[0]) + '</text>';
      });
      var yf = py(P[P.length - 1].v);
      extra += '<circle r="4.5" cx="' + px(P.length - 1) + '" cy="' + yf + '" fill="' + c + '" stroke="#fff" stroke-width="2"/>';
      if (d > 8) extra += '<g class="tag"><rect x="' + (W - d + 8) + '" y="' + (yf - 10) + '" width="' + (d - 10) + '" height="20" rx="6" fill="' + c + '"/><text x="' + (W - d + 8 + (d - 10) / 2) + '" y="' + (yf + 4) + '" text-anchor="middle">' + ultimo + '</text></g>';
    }
    box.innerHTML = '<div class="pl" tabindex="0" role="img" aria-label="' + nome + ', de ' + data(P[0].d) + ' a ' + data(P[P.length - 1].d) + '">' +
      '<svg width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + " " + H + '"><g class="gd">' + g + '</g>' + area +
      series.map(function (s, j) { return '<path class="ln1" style="stroke:' + cor(s) + '" d="' + cam[j] + '"/>'; }).join("") + extra +
      '<line class="cur" y1="' + topo + '" y2="' + (H - b) + '" x1="-9" x2="-9"/>' + series.map(function (s) { return '<circle class="pt" r="4.5" cx="-9" cy="-9" style="fill:' + cor(s) + '"/>'; }).join("") + '</svg><div class="dica" hidden></div></div>';
    var alvo = box.querySelector(".pl"), dica = box.querySelector(".dica"), cur = box.querySelector(".cur"), pts = box.querySelectorAll(".pt"), k = P.length - 1;
    function mostrar(i) {
      k = Math.max(0, Math.min(P.length - 1, i));
      cur.setAttribute("x1", px(k)); cur.setAttribute("x2", px(k));
      series.forEach(function (s, j) { if (!s.p[k]) return; pts[j].setAttribute("cx", px(k)); pts[j].setAttribute("cy", py(s.p[k].v)); });
      dica.hidden = false;
      dica.innerHTML = '<span>' + data(P[k].d) + '</span>' + series.map(function (s) { return '<b>' + (um ? "" : '<i style="background:' + s.c + '"></i>' + s.n + " ") + (s.p[k] ? fmtY(s.p[k].v, true) : "—") + '</b>'; }).join("");
      var larg = dica.offsetWidth; dica.style.left = Math.max(e, Math.min(W - larg - 4, px(k) - larg / 2)) + "px";
    }
    function sumir() { dica.hidden = true; cur.setAttribute("x1", -9); cur.setAttribute("x2", -9); [].forEach.call(pts, function (p) { p.setAttribute("cx", -9); }); }
    alvo.onpointermove = function (ev) { var r = alvo.getBoundingClientRect(); mostrar(Math.round((ev.clientX - r.left - e) / (W - e - d) * (P.length - 1))); };
    alvo.onpointerleave = alvo.onblur = sumir;
    alvo.onkeydown = function (ev) { if (ev.key === "ArrowLeft" || ev.key === "ArrowRight") { ev.preventDefault(); mostrar(k + (ev.key === "ArrowLeft" ? -1 : 1)); } };
  }

  /* barras simples, uma cor, com o valor em cima */
  function barras(itens, fmt) {
    var mx = Math.max.apply(null, itens.map(function (i) { return i[1]; })) || 1;
    return '<div class="bars">' + itens.map(function (i) { return '<div title="' + i[0] + ": " + fmt(i[1]) + '"><b>' + fmt(i[1]) + '</b><span><i style="height:' + Math.max(2, Math.round(i[1] / mx * 100)) + '%"></i></span><small>' + i[0] + '</small></div>'; }).join("") + '</div>';
  }
  /* origem da receita: as divisões que a própria empresa publica no balanço anual */
  function origem(br) {
    var r = br && br.receita, K = window.EU_KIT;
    if (!r) return "";
    var T = { business: "Por negócio", geography: "Por região", region: "Por região", product: "Por produto" };
    return '<div class="roscas">' + Object.keys(r.grupos).map(function (k) {
      var l = r.grupos[k].slice().sort(function (a, b) { return b[1] - a[1]; }).filter(function (i) { return i[1] > 0; });
      var resto = l.slice(5).reduce(function (s, i) { return s + i[1]; }, 0), itens = l.slice(0, 5).map(function (i) { return [K.esc(i[2] || i[0]), i[1]]; });
      if (resto > 0) itens.push(["Demais", resto]);
      return '<div><h4>' + (T[k] || "Como a empresa divide") + ' em ' + r.ano + '</h4>' + K.rosca(itens) + '</div>';
    }).join("") + '</div>';
  }
  /* linha miúda com a evolução de um indicador nos últimos anos */
  function fio(valores) {
    var v = valores.filter(function (x) { return x != null && isFinite(x); });
    if (v.length < 3) return "";
    var mn = Math.min.apply(null, v), mx = Math.max.apply(null, v), W = 58, H = 20;
    return '<svg class="fio" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + " " + H + '" aria-hidden="true"><path d="' + v.map(function (y, i) { return (i ? "L" : "M") + (2 + i * (W - 4) / (v.length - 1)).toFixed(1) + " " + (H - 2 - (y - mn) / (mx - mn || 1) * (H - 4)).toFixed(1); }).join("") + '"/></svg>';
  }

  /* ações que andam junto de uma mercadoria ou do dólar */
  var LIGADA = { PETR4: ["petroleo-brent", "Petróleo Brent"], PRIO3: ["petroleo-brent", "Petróleo Brent"], VALE3: ["minerio-de-ferro", "Minério de ferro"], GGBR4: ["minerio-de-ferro", "Minério de ferro"], CSNA3: ["minerio-de-ferro", "Minério de ferro"], SUZB3: ["dolar", "Dólar"], KLBN11: ["dolar", "Dólar"] };

  var media = function (l) { var v = l.filter(function (x) { return x != null; }); return v.length ? v.reduce(function (s, x) { return s + x; }, 0) / v.length : null; };
  function ibov() { var h = window.BRAPI && window.BRAPI.ibov; if (!h) return null; var s = janela(h, "1A"); return { s: s, v: (s[s.length - 1].v / s[0].v - 1) * 100 }; }

  /* ---------- página ---------- */
  function html(tk) {
    var a = X.A.filter(function (x) { return x.t === tk.toUpperCase(); })[0];
    if (!a || !a.br) { est = null; return null; }
    var br = a.br, lpa = br.lpa, vpa = br.vpa, dps = br.dps || 0, paga = dps > 0, liq = br.liquidez || 0;
    var somaAno = {}, mesesPagos = {}, agora = new Date().getFullYear(), hojeIso = new Date().toISOString().slice(0, 10);
    br.prov.forEach(function (p) { if (!p[2] || doIso(p[2]) > new Date()) return; var y = +p[2].slice(0, 4); somaAno[y] = (somaAno[y] || 0) + p[3]; if (y >= agora - 2) mesesPagos[+p[2].slice(5, 7) - 1] = 1; });
    var anos = [agora - 4, agora - 3, agora - 2, agora - 1, agora];
    var porAno = anos.map(function (y) { return [String(y), somaAno[y] || 0]; });
    var meses = Object.keys(mesesPagos).map(Number);
    var payout = anos.filter(function (y) { return br.anual[y] && br.anual[y].lpa > 0; }).map(function (y) { return [String(y), Math.round((somaAno[y] || 0) / br.anual[y].lpa * 100)]; });
    var B = window.EU_BAL, bal = B.dados(a), I = B.indicadores(bal), mliq = I.mliq, divida = I.divEbitda, K = window.EU_KIT;
    est = { a: a, per: "1A", lpa: lpa, vpa: vpa, dps: dps };
    var cresce = function (ini, fim, n) { return ini > 0 && fim > 0 && n > 0 ? (Math.pow(fim / ini, 1 / n) - 1) * 100 : null; };

    var cab = '<div class="crumb"><a href="#/">Início</a> › <a href="#/acoes">Ações</a> › ' + a.t + '</div>' +
      '<div class="card fh">' + window.logo(a.t, "lg") + '<div class="fh-id"><h1>' + a.n + '</h1><div class="fh-sub"><span class="tk">' + a.t + '</span>' + a.s + '</div></div>' +
      '<div class="px"><b class="preco">' + F.brl(a.p) + '</b><span class="fh-dia">' + pct(a.d) + ' hoje</span></div>' +
      '<div class="acts"><a class="btn o" href="#/preco-alvo?t=' + a.t + '">Meu preço-alvo</a><a class="btn o" href="#/comparador?c=acoes&t=' + a.t + '">Comparar</a><a class="btn p" href="#/carteira/lancamentos?t=' + a.t + '">Adicionar à carteira</a></div></div>';
    var topo = kps([["P/L", n1(a.pl), "preço ÷ lucro"], ["P/VP", n1(a.pvp), "preço ÷ patrimônio"], ["Dividend yield", F.pct(a.dy, false), "em 12 meses"], ["ROE", pc1(a.roe), "retorno sobre o patrimônio"], ["Valor de mercado", a.vm ? bi(a.vm) : "—", "todas as classes de ação"], ["12 meses", pct(a.a), "variação do preço"]]);
    var com_ = [];

    /* faixa de 12 meses: onde o preço está entre a mínima e a máxima */
    var um = janela(br.hist, "1A").map(function (p) { return p.v; }).concat([a.p]), lo = Math.min.apply(null, um), hi = Math.max.apply(null, um), pos = hi > lo ? (a.p - lo) / (hi - lo) * 100 : 50;
    var faixa12 = '<div class="faixa12"><div><small>Mínima em 12 meses</small><b>' + F.brl(lo) + '</b></div><div class="tr" role="img" aria-label="Preço de hoje entre a mínima e a máxima de 12 meses"><i style="left:' + pos.toFixed(1) + '%"></i></div><div><small>Máxima em 12 meses</small><b>' + F.brl(hi) + '</b></div></div>';
    var cot = card("Cotação de " + a.t, '<div class="vlg" id="cvar"></div><div id="gc"></div>' + faixa12, botoes("pc-per", Object.keys(PER).concat(window.EU_LONGO.periodos(a)), "1A"), "cot");

    var BR = window.EU_BR;
    var ren = card("Rentabilidade", '<div class="rtb">' + [["1 mês", "1M", 1], ["6 meses", "6M", 6], ["1 ano", "1A", 12], ["5 anos", "5A", 60]].map(function (p) {
      var s = precos(a, p[1]), nom = (a.p / s[0].v - 1) * 100, ip = BR ? BR.ipca(p[2]) : null;
      return '<div><small>' + p[0] + '</small><b class="pc ' + F.cls(nom) + '">' + F.pct(nom) + '</b><span>' + (ip == null ? "" : "Acima da inflação: " + pct(((1 + nom / 100) / (1 + ip / 100) - 1) * 100)) + '</span></div>';
    }).join("") + '</div><p class="aviso">Só a variação do preço, sem contar os dividendos.</p>', "", "ren");
    var sim = card("Se você tivesse investido", '<div class="form"><label>Valor (R$)<input class="inp" id="sv" inputmode="decimal" value="1.000,00"></label><label>Há quanto tempo<select class="inp" id="sp"><option value="1M">1 mês</option><option value="6M">6 meses</option><option value="1A" selected>1 ano</option><option value="5A">5 anos</option></select></label></div><div class="res" id="sr" aria-live="polite"></div>', "", "sim");

    Object.keys(br.anual).forEach(function (y) { if (br.anual[y].pvp < 0) br.anual[y].roe = null; });
    var anosInd = Object.keys(br.anual).sort().slice(-5), serieInd = function (c, atual) { return fio(anosInd.map(function (y) { var v = br.anual[y][c]; return c === "pl" && !(v > 0) ? null : v; }).concat([atual])); };
    var grupo = function (t, l) { return '<div><h4>' + t + '</h4>' + l.filter(function (i) { return i[1] !== "—"; }).map(function (i) { return '<div class="ln"><span class="mut">' + i[0] + '</span><b>' + i[1] + '</b>' + (i[2] || "") + '</div>'; }).join("") + '</div>'; };
    var ys = Object.keys(bal.anos).sort(), a0 = bal.anos[ys[0]], a1 = bal.anos[ys[ys.length - 1]], n = ys.length - 1, tem = ys.length > 0;
    if (!tem) a0 = a1 = {};
    var ind = card("Indicadores", '<div class="grp">' +
      grupo("Preço em relação ao negócio", [["P/L", n1(a.pl), serieInd("pl", a.pl)], ["P/VP", n1(a.pvp), serieInd("pvp", a.pvp)], ["EV/EBITDA", a.s === "Bancos" ? "—" : n1(br.evEbitda)], ["P/Receita", n1(br.pReceita)], ["Lucro por ação", lpa ? F.brl(lpa) : "—"], ["Patrimônio por ação", vpa ? F.brl(vpa) : "—"]]) +
      grupo("Rentabilidade", [["ROE", pc1(a.roe), serieInd("roe", a.roe)], ["ROA", pc1(I.roa)], ["ROIC", a.s === "Bancos" ? "—" : pc1(br.roic)], ["Margem bruta", pc1(I.mbruta)], ["Margem EBITDA", pc1(I.mebitda)], ["Margem líquida", pc1(mliq), serieInd("mliq", mliq)], ["Giro dos ativos", n1(I.giro)]]) +
      grupo("Dividendos", [["Dividend yield", F.pct(a.dy, false), serieInd("dy", a.dy)], ["Média de 5 anos", F.pct(media(anosInd.map(function (y) { return br.anual[y].dy; })), false)], ["Payout", lpa > 0 ? Math.round(dps / lpa * 100) + "%" : "—"], ["Por ação em 12 meses", F.brl(dps)]]) +
      grupo("Dívida", [["Dív. líquida / EBITDA", n1(divida)], ["Dív. líquida / Patrimônio", n1(I.divPl)], ["Liquidez corrente", n1(I.liqCorrente)]]) +
      (n < 1 ? "" : grupo("Crescimento ao ano, de " + ys[0] + " a " + ys[ys.length - 1], [["Receita", pc1(cresce(a0.rec, a1.rec, n))], ["Lucro", pc1(cresce(a0.lucro, a1.lucro, n))], ["Dividendos", pc1(cresce(somaAno[ys[0]], somaAno[ys[ys.length - 1]], n))]])) +
      '</div><p class="aviso">A linha ao lado do número mostra como ele andou nos últimos anos.</p>', "", "ind");
    var hist = card("Histórico de indicadores", tb(["Ano", "P/L", "P/VP", "Dividend yield", "ROE", "Margem líquida"], [["Atual", n1(a.pl), n1(a.pvp), F.pct(a.dy, false), pc1(a.roe), pc1(mliq)]].concat(anosInd.slice().reverse().map(function (y) { var o = br.anual[y]; return [y, n1(o.pl > 0 ? o.pl : null), n1(o.pvp), o.dy == null ? "—" : F.pct(o.dy, false), pc1(o.roe), pc1(o.mliq)]; }))));

    var crit = [["Dividend yield acima de 6% em 12 meses", a.dy > 6], ["P/L entre 0 e 10", a.pl != null && a.pl > 0 && a.pl < 10], ["P/VP abaixo de 2", a.pvp != null && a.pvp > 0 && a.pvp < 2], ["ROE acima de 10%", a.roe > 10], ["Lucro nos últimos 12 meses", I.lucro == null ? null : I.lucro > 0], ["Liquidez diária acima de R$ 100 milhões", liq > 100], ["Dívida líquida até 3 vezes o EBITDA", divida == null ? null : divida <= 3]];
    var sins = crit.filter(function (c) { return c[1]; }).length, valem = crit.filter(function (c) { return c[1] != null; }).length;
    var chk = card("Critérios objetivos", '<div class="placar"><b>' + sins + '</b><span>de ' + valem + ' critérios atendidos</span><i><em style="width:' + Math.round(sins / valem * 100) + '%"></em></i></div>' + crit.map(function (c) { return '<div class="crit"><span>' + c[0] + '</span><em class="' + (c[1] == null ? "na" : c[1] ? "sim" : "nao") + '">' + (c[1] == null ? "Não se aplica" : c[1] ? "Sim" : "Não") + '</em></div>'; }).join("") + '<p class="aviso">São filtros de números, não uma nota nem uma recomendação.</p>', "", "chk");

    var pag = br.prov.slice(0, 8).map(function (p) { return [p[0], data(doIso(p[1])), p[2] ? data(doIso(p[2])) : "a definir", F.brl(p[3])]; });
    var prox = br.prov.filter(function (p) { return p[2] && p[2] >= hojeIso; }).sort(function (x, y) { return x[2] < y[2] ? -1 : 1; })[0];
    var resumo = kps([["Dividend yield", F.pct(a.dy, false), "em 12 meses"], ["Pago por ação", F.brl(dps), "em 12 meses"], ["Média de 5 anos", F.pct(media(anosInd.map(function (y) { return br.anual[y].dy; })), false), "de dividend yield"], prox ? ["Próximo pagamento", data(doIso(prox[2])), F.brl(prox[3]) + " por ação"] : ["Meses com pagamento", meses.length, "nos últimos três anos"]]);
    var div = '<div id="div">' + (paga ? '<div class="divs">' + resumo + '</div><div class="two-c">' + card("Dividendos por ação, por ano", barras(porAno, F.brl)) + card("Payout (parte do lucro distribuída)", payout.length ? barras(payout, function (v) { return v + "%"; }) : '<p class="mut">Sem lucro nos anos disponíveis.</p>') + '</div>' +
      card("Últimos pagamentos", tb(["Tipo", "Data com", "Pagamento", "Valor por ação"], pag)) +
      card("Meses em que costuma pagar", '<div class="meses">' + MES.map(function (m, i) { var on = meses.indexOf(i) >= 0; return '<div class="' + (on ? "on" : "") + '"><b>' + m + '</b><small>' + (on ? "paga" : "—") + '</small></div>'; }).join("") + '</div><p class="aviso">Últimos três anos. Pagamento passado não garante o próximo.</p>') :
      card("Dividendos", '<p class="mut">Sem dividendos nos últimos 12 meses.</p>')) + '</div>';

    var con = card("Contas de Graham e Bazin", '<div class="form"><label>Retorno em dividendos que você quer (Bazin), % ao ano<input class="inp" id="bz" inputmode="decimal" value="6,0"></label></div><div id="cr" aria-live="polite"></div><p class="aviso">São fórmulas públicas aplicadas aos números da empresa, com o parâmetro que você escolher. Não são preço-alvo nem recomendação.</p>', "", "con");

    var par = X.A.filter(function (x) { return x.t !== a.t; }).sort(function (x, y) { return (y.s === a.s) - (x.s === a.s) || y.vm - x.vm; }).slice(0, 4);
    var ib = ibov();
    var cmp = '<div id="cmp">' + card("Comparação com outras ações", tb(["Ativo", "Preço", "Dia", "12 meses", "P/L", "P/VP", "DY", "ROE"], [a].concat(par).map(function (x) { return [X.nome(x), F.brl(x.p), pct(x.d), pct(x.a), n1(x.pl), n1(x.pvp), F.pct(x.dy, false), pc1(x.roe)]; })), '<a class="mais" href="#/comparador?c=acoes">Abrir comparador</a>') +
      (ib ? card("Comparação com o Ibovespa em 12 meses", '<div class="leg2"><span><i style="background:#12805C"></i>' + a.t + ' ' + pct(a.a) + '</span><span><i style="background:#3B6FB6"></i>Ibovespa ' + pct(ib.v) + '</span></div><div id="gk"></div><p class="aviso">As duas linhas começam em 100.</p>') : "") +
      (LIGADA[a.t] && BR && BR.H[LIGADA[a.t][0]] ? card("Comparação com " + LIGADA[a.t][1] + " em 12 meses", '<div class="leg2"><span><i style="background:#12805C"></i>' + a.t + ' ' + pct(a.a) + '</span><span><i style="background:#3B6FB6"></i>' + LIGADA[a.t][1] + ' ' + pct(K.GV[LIGADA[a.t][0]][2]) + '</span></div><div id="gm"></div><p class="aviso">As duas linhas começam em 100.</p>') : "") + '</div>';

    var sobre = B.cadastro(a, bal), de = origem(br);
    var emp = '<div id="emp"' + (sobre && de ? ' class="two-c"' : '') + '>' + (sobre ? card("Sobre a empresa", sobre) : "") + (de ? card("De onde vem a receita", de) : "") + '</div>';

    var lc = !tem ? "" : '<div id="lc" class="two-c">' + card("Lucro líquido por ano", K.barras(Object.keys(bal.anos).sort().map(function (y) { var o = bal.anos[y]; return [y, (o.lucroc == null ? o.lucro : o.lucroc) / 1e6]; }), function (v) { return K.num(v, 1) + " bi"; })) +
      card("Preço médio por ano", K.barras(anos.map(function (y) { return [String(y), media(br.hist.filter(function (h) { return +h[0].slice(0, 4) === y; }).map(function (h) { return h[1]; }))]; }).filter(function (l) { return l[1] != null; }), F.brl)) + '</div>';
    var patr = I.patr / 1e6, bruta = I.bruta == null ? null : I.bruta / 1e6, caixa = I.caixa == null ? null : I.caixa / 1e6, liqd = I.liquida == null ? null : I.liquida / 1e6;
    var seg = { NM: "Novo Mercado", N1: "Nível 1", N2: "Nível 2" }[br.emp.segmento] || br.emp.segmento;
    var dad = card("Dados da empresa", kps([["Valor de mercado", bi(a.vm)], ["Valor de firma", liqd == null ? "—" : bi(a.vm + liqd)], ["Patrimônio líquido", tem ? bi(patr) : "—"], ["Ativos totais", tem ? bi(I.ativo / 1e6) : "—"], ["Dívida bruta", bruta == null ? "—" : bi(bruta)], ["Caixa e aplicações", caixa == null ? "—" : bi(caixa)], ["Dívida líquida", liqd == null ? "—" : bi(liqd)], ["Número de papéis", br.acoes ? F.num(br.acoes / 1e9, 2) + " bi" : "—"], ["Segmento de listagem", seg || "—"], ["Negociação por dia", "R$ " + F.num(liq, liq < 10 ? 1 : 0) + " mi"]].filter(function (i) { return i[1] !== "—"; })), "", "dad");
    var com = window.EU_DOCUMENTOS.cartao(a, "com");

    var rl = tem ? B.receita(bal) : "", opc = window.EU_OPCOES_UI.cartao(a, "op");
    var res = !tem ? "" : B.cartao("Resultados (demonstração do resultado)", bal, "res", "res", '<a class="mais" href="#/agenda-resultados">Agenda de resultados</a>');
    var bp = !tem ? "" : B.cartao("Balanço patrimonial", bal, "bal", "bp") + B.patrimonio(bal);
    var cx = !tem ? "" : B.cartao("Fluxo de caixa", bal, "cx", "cx");

    var corpo = cot + '<div class="two-c">' + ren + sim + '</div>' + ind + hist + '<div class="two-c">' + chk + con + '</div>' + div + rl + res + bp + cx + opc + cmp + emp + B.acionistas(bal) + dad + lc + com + B.noticias(a) + (tem ? B.duvidas(a, bal) : "") + B.vizinhas(a);
    /* a barra de seções só lista o que de fato existe na página */
    var nav = '<nav class="fnav fixa" aria-label="Seções">' + SEC.filter(function (s) { return corpo.indexOf('id="' + s[0] + '"') >= 0; }).sort(function (x, y) { return corpo.indexOf('id="' + x[0] + '"') - corpo.indexOf('id="' + y[0] + '"'); }).map(function (s) { return '<a data-go="' + s[0] + '">' + s[1] + '</a>'; }).join("") + '</nav>';
    return '<div id="ficha">' + cab + topo + nav + corpo + '</div>';
  }

  /* ---------- o que se mexe ---------- */
  var lerNum = function (s) { var v = parseFloat(String(s).replace(/\./g, "").replace(",", ".")); return isFinite(v) && v > 0 ? v : null; };
  function desenhar(m) {
    var a = est.a, s = precos(a, est.per), v = est.per === "1A" && a.a != null ? a.a : (a.p / s[0].v - 1) * 100;
    m.querySelector("#cvar").innerHTML = '<b>' + F.brl(a.p) + '</b><span>' + pct(v) + ' <span class="mut">no período</span></span>';
    var serie = [{ n: a.t, c: "#12805C", p: s }];
    linhas(m.querySelector("#gc"), serie, function (y) { return F.brl(y); }, "Cotação de " + a.t);
    var p = precos(a, "1A"), ib = ibov(), gk = m.querySelector("#gk");
    var base = function (l) { return p.map(function (x, i) { return { d: x.d, v: l[Math.min(i, l.length - 1)].v / l[0].v * 100 }; }); };
    var cem = function () { return p.map(function (x) { return { d: x.d, v: x.v / p[0].v * 100 }; }); };
    if (gk && ib) linhas(gk, [{ n: a.t, c: "#12805C", p: cem() }, { n: "Ibovespa", c: "#3B6FB6", p: base(ib.s) }], function (y) { return F.num(y, 0); }, a.t + " e Ibovespa em 12 meses");
    var gm = m.querySelector("#gm"), lg = LIGADA[a.t];
    if (gm && lg) linhas(gm, [{ n: a.t, c: "#12805C", p: cem() }, { n: lg[1], c: "#3B6FB6", p: base(window.EU_BR.serie(window.EU_BR.H[lg[0]], "1A")) }], function (y) { return F.num(y, 0); }, a.t + " e " + lg[1] + " em 12 meses");
  }
  function simular(m) {
    var a = est.a, v = lerNum(m.querySelector("#sv").value), s = precos(a, m.querySelector("#sp").value), out = m.querySelector("#sr");
    if (!v) { out.innerHTML = '<span class="mut">Digite um valor, por exemplo 1.000,00.</span>'; return; }
    var hoje = v * a.p / s[0].v;
    out.innerHTML = '<small class="mut">Hoje você teria</small><b>' + F.brl(hoje) + '</b><span>' + pct((hoje / v - 1) * 100) + ' <span class="mut">só pela variação do preço</span></span>';
  }
  function contas(m) {
    var y = lerNum(m.querySelector("#bz").value), g = est.lpa > 0 && est.vpa > 0 ? Math.sqrt(22.5 * est.lpa * est.vpa) : null;
    var bz = y && est.dps ? est.dps / (y / 100) : null;
    m.querySelector("#cr").innerHTML = kps([["Preço de hoje", F.brl(est.a.p), ""], ["Conta de Graham", g ? F.brl(g) : "—", g ? "raiz de 22,5 × LPA × VPA" : "não se calcula com prejuízo ou patrimônio negativo"], ["Conta de Bazin", bz ? F.brl(bz) : "—", bz ? "dividendos ÷ " + String(y).replace(".", ",") + "%" : "sem dividendos ou sem percentual"]]);
  }
  function ligar(m) {
    if (!est || !m.querySelector("#ficha")) return;
    desenhar(m); simular(m); contas(m);
    m.querySelector(".pc-per").onclick = function (e) { var b = e.target.closest("button"); if (!b) return; est.per = b.getAttribute("data-v"); [].forEach.call(this.children, function (x) { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); }); var a = est.a; if (LG.longo(est.per)) window.EU_LONGO.trazer(a.t, function () { if (est.a === a && m.querySelector("#gc")) desenhar(m); }); else desenhar(m); };
    m.querySelector("#sv").oninput = m.querySelector("#sp").onchange = function () { simular(m); };
    m.querySelector("#bz").oninput = function () { contas(m); };
  }
  /* a barra de seções marca onde a pessoa está */
  var marcando;
  function espiar() {
    var nav = document.querySelector(".fnav.fixa"); if (!nav) return;
    var links = nav.querySelectorAll("a[data-go]"), atual = null;
    [].forEach.call(links, function (l) { var e = document.getElementById(l.getAttribute("data-go")); if (e && e.getBoundingClientRect().top < 190) atual = l; });
    atual = atual || links[0]; if (!atual || atual.classList.contains("on")) return;
    [].forEach.call(links, function (l) { l.classList.toggle("on", l === atual); });
    nav.scrollTo({ left: atual.offsetLeft - nav.clientWidth / 2 + atual.clientWidth / 2 });
  }
  window.addEventListener("scroll", function () { if (marcando) return; marcando = setTimeout(function () { marcando = 0; espiar(); }, 90); }, { passive: true });
  window.addEventListener("hashchange", function () { setTimeout(espiar, 60); });
  setTimeout(espiar, 400);

  var espera;
  window.addEventListener("resize", function () { clearTimeout(espera); espera = setTimeout(function () { var f = document.getElementById("ficha"); if (f && est) desenhar(f.parentNode); }, 150); });
  window.EU_FICHA = { html: html, ligar: ligar, linhas: linhas };
})();
