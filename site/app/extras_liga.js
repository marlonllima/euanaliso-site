/* Encaixa extras.js (extras_coletar.py) nas listas do site, antes das páginas: yuan, P/L dos índices e tamanho das
   criptomoedas. Bloco que faltar simplesmente não entra: a tela continua como estava. */
(function () {
  var X = window.EU_EXTRA, K = window.EU_KIT, BR = window.EU_BR;
  if (!X || !K || !BR) return;
  var B = BR.dados;

  if (X.yuan && B.gv && !B.gv.yuan) {
    B.gv.yuan = X.yuan; K.GV.yuan = [X.yuan.v, X.yuan.d, X.yuan.a, "R$"]; BR.H.yuan = X.yuan.hist;
  }

  /* P/L do Ibovespa: preço de todas as ações do índice dividido pelo lucro delas, com o peso de cada uma.
     Quem deu prejuízo entra com lucro negativo: tirar essas empresas deixaria o índice mais barato do que é. */
  function ibovespa() {
    if (!X.ibov) return null;
    var linhas = [], peso = 0, soma = 0;
    X.ibov.pesos.forEach(function (i) {
      var x = K.achar("acoes", i[0]); if (!x) return;
      var y = x.pl ? 1 / x.pl : x.roe != null && x.pvp ? x.roe / 100 / x.pvp : null;
      if (y == null || !isFinite(y)) return;
      peso += i[1]; soma += i[1] * y; linhas.push({ x: x, peso: i[1], pl: y > 0 ? 1 / y : null });
    });
    return peso > 92 && soma > 0 ? { pl: peso / soma, linhas: linhas, prejuizo: linhas.filter(function (l) { return l.pl == null; }).length } : null;
  }
  var I = X.ibovPL = ibovespa();
  if (I) { K.GV["pl-ibovespa"] = [I.pl, null, null, "x"]; K.REAL["pl-ibovespa"] = { curto: "preço ÷ lucro", nota: "últimos 12 meses" }; }
  if (X.sp500) { K.GV["pl-spx"] = [X.sp500.pl, null, null, "x"]; K.REAL["pl-spx"] = { curto: "preço ÷ lucro", nota: "últimos 12 meses" }; }

  var dolar = (K.GV.dolar || [])[0];
  if (X.cripto && dolar) K.U.criptomoedas.forEach(function (x) {
    var c = X.cripto[x.t]; if (!c) return;
    x.vm = c.qtd * x.p / 1e9;
    ["v24", "v30", "v90"].forEach(function (k) { x[k] = c[k] ? c[k] * dolar / 1e9 : null; });
  });
})();
