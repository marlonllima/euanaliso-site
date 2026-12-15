/* Noticias: os destaques, a lista e a pagina da materia. Usado na pagina inicial e na area interna.
   materias.js traz as materias da Agencia Brasil (credito obrigatorio); o resumo do mercado e nosso,
   montado na hora a partir de mercado.js. */
(function () {
  var esc = function (s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); };
  var num = function (v, c) { return v.toLocaleString("pt-BR", { minimumFractionDigits: c, maximumFractionDigits: c }); };
  var pct = function (v) { return (v > 0 ? "+" : v < 0 ? "−" : "") + num(Math.abs(v), 2) + "%"; };
  var quando = function (iso) { return iso.slice(8, 10) + "/" + iso.slice(5, 7) + (iso.length > 10 ? ", " + iso.slice(11, 16) : ""); };

  /* desenho do Ibovespa no lugar da foto do resumo do mercado */
  function arte(hist) {
    var v = (hist || []).slice(-60).map(function (p) { return p[1]; });
    if (v.length < 2) return "";
    var mn = Math.min.apply(null, v), mx = Math.max.apply(null, v), W = 640, H = 400;
    var pts = v.map(function (y, i) { return (i * W / (v.length - 1)).toFixed(1) + " " + (H - 40 - (y - mn) / (mx - mn || 1) * (H - 200)).toFixed(1); });
    return '<svg viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="none" aria-hidden="true"><path class="area" d="M' + pts.join("L") + "L" + W + " " + H + "L0 " + H + 'Z"/><path class="linha" d="M' + pts.join("L") + '"/></svg>';
  }

  /* resumo do mercado, escrito a partir dos numeros do proprio site */
  function daCasa() {
    var B = window.BRAPI, ib = B && B.gv && B.gv.ibov;
    if (!ib || ib.d == null) return null;
    var dol = B.gv.dolar, ifix = B.gv.ifix, A = B.ativos || {};
    var l = Object.keys(A).filter(function (t) { return A[t].d != null && A[t].p != null; }).sort(function (a, b) { return A[b].d - A[a].d; });
    var altas = l.filter(function (t) { return A[t].d > 0; }).slice(0, 5), baixas = l.filter(function (t) { return A[t].d < 0; }).reverse().slice(0, 5);
    var verbo = ib.d > 0 ? "sobe " : ib.d < 0 ? "cai " : "fica estável ";
    var titulo = "Ibovespa " + verbo + (ib.d ? num(Math.abs(ib.d), 2) + "%, " : "") + "aos " + num(ib.v, 0) + " pontos";
    var frase = [];
    if (dol) frase.push("Dólar a R$ " + num(dol.v, 2));
    if (altas[0]) frase.push(altas[0] + " tem a maior alta entre as ações acompanhadas aqui");
    if (baixas[0]) frase.push(baixas[0] + ", a maior queda");
    var app = window.EU_APP ? window.EU_APP : "";
    var itens = function (ts) { return "<ul>" + ts.map(function (t) { return '<li><a href="' + app + "#/acoes/" + t.toLowerCase() + '">' + t + "</a>: R$ " + num(A[t].p, 2) + ", " + pct(A[t].d) + "</li>"; }).join("") + "</ul>"; };
    var corpo = "<p>O Ibovespa está em " + num(ib.v, 0) + " pontos, com variação de " + pct(ib.d) + " no dia" + (ib.a != null ? " e de " + pct(ib.a) + " em 12 meses" : "") + ".</p>";
    if (dol || ifix) corpo += "<p>" + (dol ? "O dólar está em R$ " + num(dol.v, 2) + ". " : "") + (ifix ? "O IFIX, índice dos fundos imobiliários, marca " + num(ifix.v, 0) + " pontos, " + pct(ifix.d) + "." : "") + "</p>";
    if (altas.length) corpo += "<h3>Maiores altas</h3>" + itens(altas);
    if (baixas.length) corpo += "<h3>Maiores quedas</h3>" + itens(baixas);
    corpo += "<p>A lista considera as " + l.length + " ações acompanhadas pelo euanaliso.</p>";
    return { id: "mercado-hoje", casa: true, cat: "Mercado hoje", t: titulo, resumo: frase.join(". ") + ".", iso: (B.coletado || "").slice(0, 10), corpo: corpo, art: arte(ib.hist) };
  }

  function todas() {
    var c = daCasa();
    return (c ? [c] : []).concat(window.MATERIAS || []);
  }

  /* página inicial: só mercado, juros e inflação, do dia mais recente que houver (se hoje ainda não saiu nada, o anterior) */
  var DE_MERCADO = /^(Mercados|Juros e inflação)$/;
  var TEMA = /d[oó]lar|bolsa|ibovespa|\bb3\b|selic|juros|copom|infla|ipca|a[cç][oõ]es|dividendo|\bfiis?\b|fundos? imobili|\betfs?\b|tesouro|\bcvm\b|c[aâ]mbio|\bouro\b|petr[oó]leo|\bfed\b|investidor|mercado/i;
  var POLITICA = /lula|bolsonaro|tarc[ií]sio|renan|elei[cç]|ipsos|senado|coluna/i;

  function materiasDoDia() {
    var l = (window.MATERIAS || []).filter(function (n) { return DE_MERCADO.test(n.cat); });
    var dia = l.reduce(function (m, n) { var d = n.iso.slice(0, 10); return d > m ? d : m; }, "");
    return l.filter(function (n) { return n.iso.slice(0, 10) === dia; });
  }

  /* manchetes de outros veículos (noticias.js já vem da mais nova para a mais antiga) */
  function manchetesDoDia() {
    var l = (window.NOTICIAS || []).filter(function (n) { return TEMA.test(n.t) && !POLITICA.test(n.t); });
    var dia = l.length ? l[0].quando.slice(0, 5) : "";
    return l.filter(function (n) { return n.quando.slice(0, 5) === dia; }).slice(0, 6);
  }

  function capa(n, cls) {
    if (n.casa) return '<span class="capa casa ' + (cls || "") + '">' + n.art + "<b>" + esc(n.cat) + "</b></span>";
    if (n.img) return '<span class="capa ' + (cls || "") + '"><img src="' + esc(n.img) + '" alt="" loading="lazy"></span>';
    return '<span class="capa sem ' + (cls || "") + '"><b>' + esc(n.cat) + "</b></span>";
  }
  var rotulo = function (n) { return '<span class="rot">' + esc(n.cat) + "</span>"; };

  /* destaques: uma grande, duas com foto e a coluna das ultimas */
  function destaque(base, soMercado) {
    var l = soMercado ? [daCasa()].concat(materiasDoDia()).filter(Boolean) : todas(); if (!l.length) return "";
    var manchetes = soMercado ? manchetesDoDia() : [];
    var go = function (n) { return ' href="' + base + encodeURIComponent(n.id) + '"'; };
    var grande = l[0], resto = l.slice(1);
    var comFoto = resto.filter(function (n) { return n.img; }), meio = comFoto.slice(0, 2);
    resto = resto.filter(function (n) { return meio.indexOf(n) < 0; });
    var pequenas = resto.slice(0, 2), ultimas = resto.slice(2, 6);
    return '<div class="dst"><div class="dst-a"><a class="dst-g"' + go(grande) + ">" + capa(grande, "g") + rotulo(grande) + "<h3>" + esc(grande.t) + "</h3><p>" + esc(grande.resumo) + "</p></a>" +
      (pequenas.length ? '<div class="dst-p">' + pequenas.map(function (n) { return "<a" + go(n) + ">" + rotulo(n) + "<b>" + esc(n.t) + "</b></a>"; }).join("") + "</div>" : "") + "</div>" +
      '<div class="dst-b">' + meio.map(function (n) { return '<a class="dst-c"' + go(n) + ">" + capa(n) + rotulo(n) + "<b>" + esc(n.t) + "</b></a>"; }).join("") + "</div>" +
      (manchetes.length ? '<div class="dst-u txt"><h4>Últimas</h4>' + manchetes.map(function (n) { return '<a href="' + esc(n.link) + '" target="_blank" rel="noopener noreferrer"><span><b>' + esc(n.t) + "</b><small>" + esc(n.fonte) + ", " + esc(n.quando.replace(" ", ", ")) + "</small></span></a>"; }).join("")
        : '<div class="dst-u"><h4>Últimas</h4>' + ultimas.map(function (n) { return "<a" + go(n) + ">" + capa(n, "m") + "<span><b>" + esc(n.t) + "</b><small>" + quando(n.iso) + "</small></span></a>"; }).join("")) + "</div></div>";
  }

  function grade(base, ini) {
    return '<div class="ngr">' + todas().slice(ini).map(function (n) { return '<a href="' + base + encodeURIComponent(n.id) + '">' + capa(n) + rotulo(n) + "<b>" + esc(n.t) + "</b><small>" + quando(n.iso) + "</small></a>"; }).join("") + "</div>";
  }

  function artigo(id, base) {
    var l = todas(), n = l.filter(function (x) { return x.id === id; })[0]; if (!n) return "";
    var outras = l.filter(function (x) { return x !== n; }).slice(0, 4);
    var figura = n.casa ? "<figure>" + capa(n, "g") + "</figure>" : n.img ? "<figure>" + capa(n, "g") + "<figcaption>Foto: " + esc(n.foto) + "</figcaption></figure>" : "";
    return '<article class="mat">' + rotulo(n) + "<h1>" + esc(n.t) + "</h1>" + (n.resumo ? '<p class="olho">' + esc(n.resumo) + "</p>" : "") +
      '<div class="ass">' + (n.casa ? "Redação euanaliso" : "Agência Brasil") + " <time>" + quando(n.iso) + "</time></div>" + figura + '<div class="txt">' + n.corpo + "</div></article>" +
      '<div class="leia"><h4>Leia também</h4><div class="ngr">' + outras.map(function (x) { return '<a href="' + base + encodeURIComponent(x.id) + '">' + capa(x) + rotulo(x) + "<b>" + esc(x.t) + "</b></a>"; }).join("") + "</div></div>";
  }

  window.EU_NEWS = { todas: todas, destaque: destaque, grade: grade, artigo: artigo, quando: quando };
})();
