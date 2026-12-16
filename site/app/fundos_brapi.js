/* Fundos de investimento (lista, ficha) e debentures na pagina de renda fixa, com os dados de
   fundos_br.js e debentures_br.js (brapi_fundos.py). Sem os arquivos, nada muda: as telas ficam como estavam. */
(function () {
  var K = window.EU_KIT, P = window.EU_PAGES, BR = window.EU_BR;
  if (!K || !P) return;
  /* nome de fundo nao e codigo de bolsa: sai a letra de largura fixa */
  var estilo = document.createElement("style");
  estilo.textContent = '.atv[href^="#/fundos/"] b{font-family:inherit;line-height:1.3}';
  document.head.appendChild(estilo);
  var dataBR = function (iso) { return iso ? iso.slice(8, 10) + "/" + iso.slice(5, 7) + "/" + iso.slice(0, 4) : "—"; };
  var doIso = function (s) { return new Date(+s.slice(0, 4), s.slice(5, 7) - 1, +s.slice(8, 10)); };
  var cota = function (v) { return "R$ " + K.num(v, v < 10 ? 6 : v < 1000 ? 4 : 2); };

  /* ---------- fundos ---------- */
  var fundos = window.EU_FUNDOS_BR || [];
  if (fundos.length && BR) {
    fundos.forEach(function (o) {
      var x = { cl: "fundos", cur: "R$", t: o.t, n: o.n, s: o.s, p: o.p, d: o.d, a: o.a, dy: null, pl: null, pvp: null, roe: null, vm: o.vm, hist: o.hist, br: o, real: true };
      BR.H[o.t] = o.hist;
      K.U.fundos.push(x);
    });
  }

  /* variacao entre o ultimo ponto e o ultimo ponto ate a data de corte */
  function desde(hist, corte) {
    var antes = null;
    for (var i = 0; i < hist.length && hist[i][0] <= corte; i++) antes = hist[i][1];
    return antes ? (hist[hist.length - 1][1] / antes - 1) * 100 : null;
  }
  function rentabilidade(x) {
    var u = x.hist[x.hist.length - 1][0], ano = +u.slice(0, 4), mes = u.slice(0, 8) + "00";
    var atras = function (dias) { var d = new Date(doIso(u).getTime() - dias * 864e5); return d.getFullYear() + "-" + K.dois(d.getMonth() + 1) + "-" + K.dois(d.getDate()); };
    return [["No mês", desde(x.hist, mes)], ["No ano", desde(x.hist, (ano - 1) + "-12-31")], ["12 meses", desde(x.hist, atras(365))], ["24 meses", desde(x.hist, atras(730))], ["5 anos", desde(x.hist, atras(1826))]];
  }
  /* pontos do grafico, contados a partir da ultima cota (que sai com alguns dias de atraso) */
  var DIAS = { "1M": 30, "6M": 182, "1A": 365, "5A": 1826 };
  function serie(hist, per) {
    var corte = new Date(doIso(hist[hist.length - 1][0]).getTime() - DIAS[per] * 864e5), ini = 0;
    for (var i = 0; i < hist.length && doIso(hist[i][0]) <= corte; i++) ini = i;
    return hist.slice(ini).map(function (p) { return { d: doIso(p[0]), v: p[1] }; });
  }
  function mesAMes(x) {
    var fins = {}, meses = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"], y = +x.hist[x.hist.length - 1][0].slice(0, 4);
    x.hist.forEach(function (p) { fins[p[0].slice(0, 7)] = p[1]; });
    var linhas = [y, y - 1, y - 2].map(function (ano) {
      var t = 1, n = 0, c = meses.map(function (_, i) {
        var k = ano + "-" + K.dois(i + 1), ant = i ? ano + "-" + K.dois(i) : (ano - 1) + "-12";
        if (fins[k] == null || fins[ant] == null) return "—";
        var v = fins[k] / fins[ant] - 1; t *= 1 + v; n++; return K.pct(v * 100);
      });
      return [ano].concat(c).concat([n ? K.pct((t - 1) * 100) : "—"]);
    });
    return K.tb(["Ano"].concat(meses).concat(["No ano"]), linhas, "tb-m");
  }
  function ficha(x, api) {
    var o = x.br, ln = function (l) { return l.map(function (i) { return '<div class="ln"><span class="mut">' + i[0] + '</span><b>' + i[1] + '</b></div>'; }).join(""); };
    var cab = '<div class="crumb"><a href="#/">Início</a> › <a href="#/fundos">Fundos de investimento</a> › ' + K.esc(x.t) + '</div>' +
      '<div class="card fh">' + window.logo("FD", "lg") + '<div><h1>' + K.esc(x.t) + '</h1><div class="mut">' + x.s + ' · ' + K.esc(x.n) + '</div></div>' +
      '<div class="px"><b class="preco">' + cota(x.p) + '</b> ' + K.pct(x.d) + ' <span class="mut">no dia</span></div>' +
      '<div class="acts"><a class="btn o" href="#/comparador?c=fundos&t=' + encodeURIComponent(x.t) + '">Comparar</a><a class="btn p" href="#/carteira/lancamentos?t=' + encodeURIComponent(x.t) + '">Adicionar à carteira</a></div></div>';
    var topo = K.kps([["No dia", K.pct(x.d)], ["12 meses", K.pct(x.a)], ["Categoria", x.s], ["Patrimônio", "R$ " + K.num(x.vm, 2) + " bi"], ["Cotistas", K.milhar(o.cot)]], "topo");
    var graf = K.grafico("Valor da cota", { periodos: ["1M", "6M", "1A", "5A"], fmt: cota, series: function (per) { return [{ n: x.t, c: "#2D5A4C", p: serie(x.hist, per) }]; },
      cab: function (s) { var d = s[0].p; return '<b>' + cota(x.p) + '</b><span>' + K.pct((d[d.length - 1].v / d[0].v - 1) * 100) + ' <span class="mut">no período</span></span>'; } });
    var blocos = [["Cotação", graf],
      ["Rentabilidade", K.card("Rentabilidade", K.tb(["Período", "Fundo"], rentabilidade(x).map(function (r) { return [r[0], K.pct(r[1])]; })) + '<p class="aviso">Antes do imposto de renda. Rentabilidade passada não indica o resultado futuro.</p>')],
      ["Mês a mês", K.card("Rentabilidade mês a mês", '<div class="rola">' + mesAMes(x) + '</div>')],
      ["Sobre", K.card("Sobre o fundo", ln([["Nome", K.esc(o.nome)], ["Categoria", x.s], ["Gestão", K.esc(x.n)], ["Administrador", K.esc(o.adm || "—")], ["CNPJ", o.cnpj]]))]];
    return '<div id="fg">' + cab + topo + '<nav class="fnav fixa" aria-label="Seções">' + blocos.map(function (b, i) { return '<a data-go="b' + i + '">' + b[0] + '</a>'; }).join("") + '</nav>' +
      blocos.map(function (b, i) { return '<div id="b' + i + '">' + b[1] + '</div>'; }).join("") + '</div>' + api.AVISO;
  }
  if (fundos.length && BR) {
    var fichaAntes = P.ficha, rankAntes = P.ranking;
    P.ficha = function (p, cl, t, api) {
      if (cl === "fundos") { var x = K.achar("fundos", t); if (x) return ficha(x, api); }
      return fichaAntes.apply(this, arguments);
    };
    P.ranking = function (p, q, b, api) {
      if (p.r === "fundos") return api.cab(p) + K.hub("fundos") + api.AVISO;
      return rankAntes.apply(this, arguments);
    };
  }

  /* ---------- debentures ---------- */
  var IDX = { di: "CDI", ipca: "IPCA", pre: "Prefixado", "igp-m": "IGP-M", inpc: "INPC", tr: "TR", usd: "Dólar", eur: "Euro", none: "Sem índice" };
  function taxa(r) {
    var idx = r[2], pct = r[3], juro = r[4], mais = juro ? " + " + K.num(juro, 2) + "%" : "";
    if (idx === "pre" || idx === "none") return juro ? K.num(juro, 2) + "% ao ano" : "—";
    if (pct && pct !== 100) return K.num(pct, pct % 1 ? 2 : 0) + "% do " + IDX[idx] + mais;
    return IDX[idx] + mais;
  }
  function tabela() {
    var l = window.EU_DEBENTURES_BR;
    return '<p class="sub">Debêntures em circulação, com a taxa combinada na emissão. Não é oferta de venda nem o preço de hoje.</p>' + K.grade({
      itens: function () { return l; }, max: 20, ordem: 3, sinal: 1,
      texto: function (r) { return r[0] + " " + r[1] + (r[7] ? " incentivada isenta" : ""); },
      grupo: function (r) { return IDX[r[2]] || "Outro"; },
      cols: [["Código", function (r) { return r[0]; }, function (r) { return "<b>" + r[0] + "</b>"; }],
        ["Emissor", function (r) { return r[1]; }, function (r) { return '<span class="txt">' + K.esc(r[1]) + '</span>'; }],
        ["Taxa na emissão", function (r) { return r[4] == null ? null : r[4]; }, taxa],
        ["Vencimento", function (r) { return r[6]; }, function (r) { return dataBR(r[6]); }],
        ["IR", function (r) { return r[7]; }, function (r) { return r[7] ? "Isenta (incentivada)" : "Tributada"; }],
        ["Espécie", function (r) { return r[8]; }, function (r) { return K.esc(r[8] || "—"); }]]
    });
  }
  var carregando = null;
  function carrega() {
    if (window.EU_DEBENTURES_BR) return Promise.resolve();
    if (!carregando) carregando = new Promise(function (ok, erro) {
      var s = document.createElement("script"); s.src = "../debentures_br.js"; s.onload = ok;
      s.onerror = function () { carregando = null; s.remove(); erro(); };
      document.head.appendChild(s);
    });
    return carregando;
  }
  var rfAntes = P.rendafixa;
  P.rendafixa = function (p, a, b, api) {
    /* as debentures ja estao logo abaixo: saem da lista do que ainda vai entrar */
    var h = rfAntes.apply(this, arguments).replace("CRI, CRA e debêntures com", "CRI e CRA com");
    K.depois(function (m) {
      var cx = m.querySelector("#deb");
      if (!cx) return;
      carrega().then(function () {
        if (!cx.isConnected) return;
        cx.innerHTML = tabela();
        K.rodar(m);
      }).catch(function () { var s = cx.closest("section"); if (s) s.remove(); });
    });
    var cartao = K.card("Debêntures", '<div id="deb"><p class="mut">Carregando…</p></div>');
    /* entra logo antes do cartao "O que olhar antes" */
    var i = h.indexOf("O que olhar antes"), j = i < 0 ? -1 : h.lastIndexOf("<section", i);
    return j < 0 ? h + cartao : h.slice(0, j) + cartao + h.slice(j);
  };
})();
