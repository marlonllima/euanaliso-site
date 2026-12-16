/* Botões "10A" e "Máx" dos gráficos de preço (longo_coletar.py). longo/<CÓDIGO>.js tem um preço por mês de antes dos
   últimos 5 anos e só é baixado no clique; dali para a frente vale o histórico que a página já tem. */
(function () {
  var L = window.EU_LONGO_LISTA, K = window.EU_KIT, tem = {}, veio = {}, espera = {};
  var R = window.EU_LONGO = { periodos: function () { return []; }, longo: function (per) { return per === "10A" || per === "Máx"; } };
  if (!L || !K) return;
  var PASTA = ((window.EU_CFG || {}).base || "../") + "longo/";
  L.tem.split(" ").forEach(function (t) { tem[t.replace("+", "")] = t.slice(-1) === "+" ? 2 : 1; });
  window.EU_PASSADO = function (t, l) { veio[t] = l; };

  /* 10 anos só para quem tem 10 anos; os outros ficam com o máximo */
  R.periodos = function (x) { return x.fora || !tem[x.t] ? [] : tem[x.t] === 2 ? ["10A", "Máx"] : ["Máx"]; };
  R.trazer = function (t, fim) {
    if (veio[t]) return fim();
    if (espera[t]) return espera[t].push(fim);
    espera[t] = [fim];
    var s = document.createElement("script");
    s.src = PASTA + t + ".js?d=" + L.lote;
    s.onload = s.onerror = function () { s.remove(); veio[t] = veio[t] || []; var l = espera[t]; delete espera[t]; l.forEach(function (f) { f(); }); };
    document.head.appendChild(s);
  };
  var dia = function (s) { return new Date(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)); };
  /* um ponto por mês, do começo ao fim, para o eixo do tempo ficar uniforme */
  R.serie = function (x, hist, per) {
    var l = (veio[x.t] || []).map(function (p) { return { d: new Date(+p[0].slice(0, 4), +p[0].slice(5, 7), 0), v: p[1] }; });
    hist.forEach(function (p, i) { if (i === hist.length - 1 || p[0].slice(0, 7) !== hist[i + 1][0].slice(0, 7)) l.push({ d: dia(p[0]), v: p[1] }); });
    if (per === "10A") { var c = new Date(); c.setFullYear(c.getFullYear() - 10); var i0 = 0; l.forEach(function (p, i) { if (p.d <= c) i0 = i; }); l = l.slice(i0); }
    if (l.length && x.p != null) l[l.length - 1].v = x.p;
    return l;
  };
  var precos0 = K.precos;
  K.precos = function (x, per) { return R.longo(per) && x.hist && x.hist.length > 1 ? R.serie(x, x.hist, per) : precos0(x, per); };
})();
