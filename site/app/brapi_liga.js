/* Troca os números de exemplo pelos da brapi quando brapi_previa.js está carregado (só na prévia).
   Sem ele não faz nada: o site continua com os exemplos. */
(function () {
  var B = window.BRAPI, K = window.EU_KIT;
  if (!B) return;
  var DIAS = { "1M": 30, "6M": 182, "1A": 365, "24M": 730, "5A": 1826 };
  var doIso = function (s) { return new Date(+s.slice(0, 4), s.slice(5, 7) - 1, +s.slice(8, 10)); };
  var dois = function (n) { return (n < 10 ? "0" : "") + n; };
  var curta = function (iso) { return iso ? iso.slice(8, 10) + "/" + iso.slice(5, 7) + "/" + iso.slice(2, 4) : "—"; };
  var momento = function (iso) { var d = new Date(iso); return isNaN(d) ? "" : dois(d.getDate()) + "/" + dois(d.getMonth() + 1) + "/" + String(d.getFullYear()).slice(2) + " às " + dois(d.getHours()) + ":" + dois(d.getMinutes()); };

  /* data do último negócio quando o papel está há mais de 30 dias sem negociar; senão vazio */
  function parado(hist) { var u = hist && hist.length ? hist[hist.length - 1][0] : null; return u && Date.now() - doIso(u) > 30 * 864e5 ? u : null; }

  /* pontos do período: começa no último fechamento antes do corte; 1 e 5 anos vão semana a semana.
     O período conta a partir do último negócio, para o papel parado não virar um ponto só */
  function serie(hist, per) {
    var corte = new Date((parado(hist) ? doIso(hist[hist.length - 1][0]).getTime() : Date.now()) - DIAS[per] * 864e5), ini = 0, i;
    for (i = 0; i < hist.length; i++) { if (doIso(hist[i][0]) <= corte) ini = i; else break; }
    var l = hist.slice(ini);
    if (per !== "1M" && per !== "6M") { var semana = null; l = l.filter(function (p, j) { var s = Math.floor(doIso(p[0]) / 6048e5), fica = j === 0 || j === l.length - 1 || s !== semana; semana = s; return fica; }); }
    return l.map(function (p) { return { d: doIso(p[0]), v: p[1] }; });
  }
  /* variação no período; vazio quando o ativo ainda não tinha esse tempo de histórico */
  function variacao(hist, per) {
    if (!hist || hist.length < 2 || parado(hist)) return null;
    var corte = new Date(Date.now() - DIAS[per] * 864e5);
    if (doIso(hist[0][0]) > new Date(corte.getTime() + 20 * 864e5)) return null;
    var s = serie(hist, per);
    return (hist[hist.length - 1][1] / s[0].v - 1) * 100;
  }
  var pagos = function (prov, ano) { return prov.filter(function (p) { return (p[2] || p[1]).slice(0, 4) === String(ano); }).reduce(function (s, p) { return s + p[3]; }, 0); };
  var precoMedio = function (hist, ano) { var l = hist.filter(function (p) { return p[0].slice(0, 4) === String(ano); }); return l.length ? l.reduce(function (s, p) { return s + p[1]; }, 0) / l.length : null; };
  /* dividend yield de cada ano: o que foi pago no ano sobre o preço médio do ano */
  function dyAnos(prov, hist) {
    var y = new Date().getFullYear(), out = [];
    for (var a = y - 4; a <= y; a++) { var m = precoMedio(hist, a), v = pagos(prov, a); out.push([a, m && v ? v / m * 100 : null, v || null]); }
    return out;
  }

  var H = {}, R = window.EU_BR = { dados: B, serie: serie, variacao: variacao, pagos: pagos, precoMedio: precoMedio, dyAnos: dyAnos, curta: curta, momento: momento, H: H, coletado: momento(B.coletado) };

  /* página inicial pública (home.html e acao.html) usa a lista EX de dados.js */
  if (window.EX) {
    var G = B.gv || {};
    var num = function (v, c) { return v.toLocaleString("pt-BR", { minimumFractionDigits: c, maximumFractionDigits: c }); };
    window.EX.idx.forEach(function (i) {
      var k = { "Ibovespa": "ibov", "IFIX": "ifix", "S&P 500": "spx", "Dólar": "dolar" }[i.n], g = k && G[k];
      if (g) { i.v = k === "dolar" ? "R$ " + num(g.v, 2) : num(g.v, 0); i.c = g.d; }
      var btc = i.n === "Bitcoin" && (B.criptomoedas || {}).BTC;
      if (btc) { i.v = "R$ " + num(btc.p, 0); i.c = btc.d; }
    });
    window.EX.ativos.forEach(function (x) {
      var o = (B.ativos || {})[x.t] || (B.fiis || {})[x.t] || (B.etfs || {})[x.t];
      if (!o) return;
      x.p = o.p; x.c = o.d; x.dy = o.dy == null ? 0 : o.dy;
      if (o.pl != null) x.pl = o.pl; if (o.pvp != null) x.pvp = o.pvp; if (o.roe != null) x.roe = o.roe; if (x.pvp < 0) x.roe = null;
      var vm = x.cl === "acoes" ? o.vm : o.patr;
      if (vm) x.vm = num(vm, vm < 10 ? 1 : 0) + " bi";
    });
  }
  if (!K) return;

  function aplicar(x, o) {
    x.real = true; x.br = o; x.hist = o.hist || []; x.prov = o.prov || [];
    x.p = o.p; x.d = o.d == null ? null : o.d; x.a = o.a == null ? null : o.a;
    if (x.hist.length > 1) H[x.t] = x.hist;
  }
  var nulo = function (v) { return v == null ? null : v; };
  function porClasse(cl, lista, fonte, mais) {
    var F = B[fonte] || {};
    lista.forEach(function (x) {
      var o = F[x.t];
      if (!o || o.p == null) return;
      aplicar(x, o); mais(x, o);
      x.parado = parado(x.hist);
      /* papel parado: fica o último preço, mas sai das variações e dos rankings */
      if (x.parado) x.d = x.a = x.dy = x.pvp = x.liq = x.dy5 = x.ult = null;
    });
  }
  var indicadores = function (x, o) { x.pl = nulo(o.pl); x.pvp = nulo(o.pvp); x.roe = o.pvp < 0 ? null : nulo(o.roe); x.dy = nulo(o.dy); x.vm = nulo(o.vm); };

  /* ações: acoes.js já trocou preço e indicadores; aqui só o histórico */
  K.U.acoes.forEach(function (x) { var o = (B.ativos || {})[x.t]; if (o) { x.real = true; x.hist = o.hist; x.prov = o.prov; H[x.t] = o.hist; x.liq = o.liquidez; } });
  porClasse("stocks", K.U.stocks, "stocks", indicadores);
  porClasse("bdrs", K.U.bdrs, "bdrs", indicadores);
  porClasse("reits", K.U.reits, "reits", function (x, o) { x.pvp = nulo(o.pvp); x.dy = nulo(o.dy); x.vm = nulo(o.vm); x.pl = null; x.roe = null; });
  porClasse("etfs", K.U.etfs, "etfs", function (x, o) { x.vm = nulo(o.patr); x.dy = o.prov && o.prov.length ? o.prov.filter(function (p) { return p[1] > new Date(Date.now() - 365 * 864e5).toISOString().slice(0, 10); }).reduce(function (s, p) { return s + p[3]; }, 0) / o.p * 100 : 0; x.pl = null; x.pvp = null; x.liq = o.liq; });
  porClasse("etfs", K.FORA, "etfs", function (x, o) { x.vm = null; x.dy = null; x.pl = null; x.pvp = null; x.liq = null; });
  porClasse("criptomoedas", K.U.criptomoedas, "criptomoedas", function (x, o) { x.vm = o.vm || null; x.vol = o.vol || null; x.dy = 0; });
  porClasse("fiis", K.U.fiis, "fiis", function (x, o) {
    x.pvp = nulo(o.pvp); x.dy = nulo(o.dy); x.liq = nulo(o.liq); x.ult = nulo(o.ult);
    if (o.patr) x.vm = x.patr = o.patr;
    var anos = dyAnos(x.prov, x.hist).slice(0, 4).filter(function (a) { return a[1] != null; });
    x.dy5 = anos.length ? anos.reduce(function (s, a) { return s + a[1]; }, 0) / anos.length : null;
  });

  /* sem cotação de verdade, o ativo não aparece em lugar nenhum (nada de número inventado) */
  [K.U.acoes, K.U.fiis, K.U.stocks, K.U.bdrs, K.U.reits, K.U.etfs, K.FORA, K.U.criptomoedas].forEach(function (l) {
    if (!l.some(function (x) { return x.real; })) return;
    for (var i = l.length - 1; i >= 0; i--) if (!l[i].real || l[i].parado) l.splice(i, 1);
  });
  K.U.fundos.length = 0; /* fundos: ainda sem fonte de verdade, a página mostra Em breve */
  K.semDado = function (slug) { return !(B.gv || {})[slug] && !K.REAL[slug]; };

  /* índices, commodities e moedas */
  var UN = { "petroleo-brent": "US$", "petroleo-wti": "US$", ouro: "US$", prata: "US$", "minerio-de-ferro": "US$", milho: "US$", cafe: "US$", acucar: "US$", cobre: "US$", aluminio: "US$" };
  Object.keys(B.gv || {}).forEach(function (s) {
    var g = B.gv[s], antes = K.GV[s];
    if (s === "dolar" && K.REAL.dolar) { if (g.hist) H[s] = g.hist; antes[2] = g.a; return; } /* o valor do dólar continua sendo a PTAX oficial */
    K.GV[s] = [g.v, g.d, g.a, antes ? antes[3] : UN[s] || "R$"];
    if (g.hist) H[s] = g.hist;
  });

  /* gráficos passam a usar o histórico de verdade quando existe */
  var precos0 = K.precos, mini0 = K.mini;
  K.precos = function (x, per) { return x.hist && x.hist.length > 1 ? serie(x.hist, per) : precos0(x, per); };
  K.mini = function (chave, v12, w, h) {
    if (!H[chave]) return mini0(chave, v12, w, h);
    w = w || 90; h = h || 26;
    var s = serie(H[chave], "1A"), passo = Math.max(1, Math.floor(s.length / 26)), v = s.filter(function (p, i) { return i % passo === 0 || i === s.length - 1; }).map(function (p) { return p.v; });
    var mn = Math.min.apply(null, v), mx = Math.max.apply(null, v);
    return '<svg class="spk" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + " " + h + '" aria-hidden="true"><path d="' + v.map(function (y, i) { return (i ? "L" : "M") + (1 + i * (w - 2) / (v.length - 1 || 1)).toFixed(1) + " " + (h - 2 - (y - mn) / (mx - mn || 1) * (h - 4)).toFixed(1); }).join("") + '"/></svg>';
  };

  /* o site nao mostra fonte nem hora da coleta: quem nao tem dado real sai das listas (abaixo) */
  R.nota = function () { return ""; };
  /* acumulado do IPCA nos últimos n meses, pela série do IBGE */
  R.ipca = function (n) {
    var l = ((B.macro || {}).ipca || []).slice(-n);
    return l.length < n ? null : (l.reduce(function (s, p) { return s * (1 + p[1] / 100); }, 1) - 1) * 100;
  };
})();
