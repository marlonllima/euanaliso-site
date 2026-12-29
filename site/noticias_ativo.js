/* Noticias por ativo: as materias do site que citam o ticker (pagina da acao e do FII) e as da carteira.
   So materia nossa (materias_proprias.js). Impacto e motivo vem do cabecalho da materia, quando houver. */
(function () {
  var DIAS = 30, SINAL = { positivo: ["▲", "Positivo"], negativo: ["▼", "Negativo"], neutro: ["●", "Neutro"] };
  var AVISO = '<p class="na-nota">Informação, não recomendação de compra ou venda.</p>';
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var lista = function (m) { return [].concat(m.ativos || []); };

  /* materias dos ultimos 30 dias que citam algum dos tickers, mais nova primeiro */
  function doAtivo(tickers) {
    var quero = [].concat(tickers), corte = Date.now() - DIAS * 864e5;
    return (window.MATERIAS_PROPRIAS || []).filter(function (m) {
      return Date.parse(m.iso) >= corte && lista(m).some(function (t) { return quero.indexOf(t) >= 0; });
    }).sort(function (a, b) { return Date.parse(b.iso) - Date.parse(a.iso); });
  }
  function quando(iso) {
    var d = iso.slice(8, 10) + "/" + iso.slice(5, 7), h = iso.slice(11, 16);
    return h && h !== "00:00" ? d + ", " + h : d;
  }
  function selo(t, ef) {
    var s = ef && SINAL[ef.i];
    return '<span class="na-tk' + (s ? " " + ef.i : "") + '"' + (s ? ' title="' + s[1] + '"' : "") + '>' + (s ? '<i aria-hidden="true">' + s[0] + "</i>" : "") + esc(t) + (s ? '<span class="na-so"> ' + s[1] + "</span>" : "") + "</span>";
  }
  /* os tickers do ativo ou da carteira vem primeiro; o motivo e o do primeiro deles que tiver um */
  function item(m, meus) {
    var tks = lista(m).filter(function (t) { return meus.indexOf(t) >= 0; }), ef = m.ef || {};
    var motivos = tks.filter(function (t) { return ef[t] && ef[t].m; });
    var link = "/noticias/" + encodeURIComponent(m.id) + "/";
    return '<a class="na-it" href="' + link + '">' +
      (m.img ? '<span class="na-f"><img src="' + esc(m.img) + '" alt="" loading="lazy"></span>' : '<span class="na-f na-sem"></span>') +
      '<span class="na-tx"><span class="na-meta">' + quando(m.iso) + " " + tks.slice(0, 4).map(function (t) { return selo(t, ef[t]); }).join("") + "</span>" +
      "<b>" + esc(m.t) + "</b>" +
      motivos.slice(0, 2).map(function (t) { return '<span class="na-pq ' + esc(ef[t].i) + '">' + (tks.length > 1 ? esc(t) + ": " : "") + esc(ef[t].m) + "</span>"; }).join("") +
      (m.img && m.foto ? '<small>Foto: ' + esc(m.foto) + "</small>" : "") + "</span></a>";
  }
  var itens = function (l, meus, vazio) { return l.length ? l.map(function (m) { return item(m, meus); }).join("") : '<p class="mut">' + (vazio || "Sem notícias recentes.") + "</p>"; };

  var mais = function (n) { return '<button type="button" class="btn o sm na-mais">Ver mais ' + (n === 1 ? "1 notícia" : n + " notícias") + "</button>"; };

  /* quadro da pagina do ativo */
  function cartao(t, id) {
    var l = doAtivo(t), K = window.EU_KIT, idm = K.id("na"), N = 5;
    if (l.length > N) K.depois(function (m) {
      var caixa = m.querySelector("#" + idm), b = caixa && caixa.querySelector(".na-mais");
      if (b) b.onclick = function () { caixa.innerHTML = itens(l, [t]); };
    });
    return K.card("Notícias sobre " + esc(t), '<div id="' + idm + '">' + itens(l.slice(0, N), [t]) + (l.length > N ? mais(l.length - N) : "") + "</div>" + AVISO,
      '<a class="mais" href="#/noticias">Ver todas</a>', id);
  }

  /* quadro da carteira: um botao por ativo e o filtro das que costumam mexer no preco (importancia 4 ou 5) */
  function carteira(tickers) {
    var K = window.EU_KIT, idc = K.id("nc"), tudo = doAtivo(tickers), N = 10;
    var com = tickers.filter(function (t) { return tudo.some(function (m) { return lista(m).indexOf(t) >= 0; }); });
    var temImp = tudo.some(function (m) { return m.imp; });
    var chip = function (t, rot, on) { return '<button type="button" class="chip f' + (on ? " on" : "") + '" data-na="' + esc(t) + '">' + esc(rot) + "</button>"; };
    var corpo = !tudo.length ? '<p class="mut">Sem notícias recentes sobre os seus ativos.</p>' :
      '<div class="na-chips">' + chip("", "Todos", true) + com.map(function (t) { return chip(t, t); }).join("") + "</div>" +
      (temImp ? '<label class="na-so-fortes"><input type="checkbox"> Só as que costumam mexer no preço</label>' : "") + '<div class="na-lista"></div>';
    if (tudo.length) K.depois(function (m) {
      var caixa = m.querySelector("#" + idc); if (!caixa) return;
      var qual = "", fortes = false, todas = false;
      var pintar = function () {
        var l = tudo.filter(function (x) { return (!qual || lista(x).indexOf(qual) >= 0) && (!fortes || x.imp >= 4); });
        caixa.querySelector(".na-lista").innerHTML = itens(todas ? l : l.slice(0, N), qual ? [qual] : tickers, "Sem notícias recentes com esse filtro.") +
          (!todas && l.length > N ? mais(l.length - N) : "");
        var b = caixa.querySelector(".na-mais"); if (b) b.onclick = function () { todas = true; pintar(); };
      };
      [].forEach.call(caixa.querySelectorAll("[data-na]"), function (b) {
        b.onclick = function () {
          qual = b.getAttribute("data-na"); todas = false;
          [].forEach.call(caixa.querySelectorAll("[data-na]"), function (x) { x.classList.toggle("on", x === b); });
          pintar();
        };
      });
      var f = caixa.querySelector("input"); if (f) f.onchange = function () { fortes = f.checked; todas = false; pintar(); };
      pintar();
    });
    return K.card("Notícias da carteira", '<div id="' + idc + '">' + corpo + "</div>" + AVISO, '<a class="mais" href="#/noticias">Ver todas</a>', "noticias-carteira");
  }

  window.EU_NOTI = { doAtivo: doAtivo, cartao: cartao, carteira: carteira };
})();
