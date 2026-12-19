/* Noticias: os destaques, a lista e a pagina da materia. Usado na pagina inicial e na area interna.
   materias.js traz as materias da Agencia Brasil (credito obrigatorio); o resumo do mercado e nosso,
   montado na hora a partir de mercado.js. */
(function () {
  var esc = function (s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); };
  var num = function (v, c) { return v.toLocaleString("pt-BR", { minimumFractionDigits: c, maximumFractionDigits: c }); };
  var pct = function (v) { return (v > 0 ? "+" : v < 0 ? "−" : "") + num(Math.abs(v), 2) + "%"; };
  var quando = function (iso) { return iso.slice(8, 10) + "/" + iso.slice(5, 7) + (iso.length > 10 ? ", " + iso.slice(11, 16) : ""); };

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
    var dia = (B.coletado || "").slice(0, 10), foto = window.EU_FOTOS ? EU_FOTOS.de(dia, null, "ibov") : null;
    return { id: "mercado-hoje", casa: true, cat: "Mercado hoje", t: titulo, resumo: frase.join(". ") + ".", iso: dia, corpo: corpo, img: foto ? foto.u : "", foto: foto ? EU_FOTOS.credito(foto) : "" };
  }

  function todas() {
    var c = daCasa();
    return (c ? [c] : []).concat(window.MATERIAS || []);
  }

  /* página inicial: só mercado, juros e inflação, do dia mais recente que houver (se hoje ainda não saiu nada, o anterior) */
  var DE_MERCADO = /^(Mercados|Juros e inflação)$/;
  var TEMA = /d[oó]lar|bolsa|ibovespa|\bb3\b|selic|juros|copom|infla|ipca|a[cç][oõ]es|dividendo|\bfiis?\b|fundos? imobili|\betfs?\b|tesouro|\bcvm\b|c[aâ]mbio|\bouro\b|petr[oó]leo|\bfed\b|investidor|mercado/i;
  var POLITICA = /lula|bolsonaro|tarc[ií]sio|renan|elei[cç]|ipsos|senado|coluna/i;

  /* manchetes de mercado de outros veículos (noticias.js já vem da mais nova para a mais antiga) */
  function manchetesTema() {
    return (window.NOTICIAS || []).filter(function (n) { return TEMA.test(n.t) && !POLITICA.test(n.t); });
  }
  /* o "dia" do destaque é o da manchete mais nova (dd/mm); sem manchetes, o da matéria mais nova */
  function diaDoDestaque() {
    var m = manchetesTema();
    if (m.length) return m[0].quando.slice(0, 5);
    var l = (window.MATERIAS || []).filter(function (n) { return DE_MERCADO.test(n.cat); });
    var d = l.reduce(function (x, n) { var i = n.iso.slice(0, 10); return i > x ? i : x; }, "");
    return d ? d.slice(8, 10) + "/" + d.slice(5, 7) : "";
  }
  /* só matéria DO DIA: nada de ontem ao lado do número de hoje (15/12: "bolsa cai" ao lado de "Ibovespa sobe") */
  function materiasDoDia() {
    var dia = diaDoDestaque();
    return (window.MATERIAS || []).filter(function (n) { return DE_MERCADO.test(n.cat) && n.iso.slice(8, 10) + "/" + n.iso.slice(5, 7) === dia; });
  }
  function manchetesDoDia() {
    var dia = diaDoDestaque();
    return manchetesTema().filter(function (n) { return n.quando.slice(0, 5) === dia; }).slice(0, 12);
  }

  function capa(n, cls) {
    var f = !n.img && window.EU_FOTOS && (!n.ext || EU_FOTOS.casou(n.t)) ? EU_FOTOS.de(n.t) : null, src = n.img || (f && f.u);
    var cred = n.casa ? n.foto : f ? EU_FOTOS.credito(f) : "";
    if (src) return '<span class="capa ' + (cls || "") + '"><img src="' + esc(src) + '" alt="" loading="lazy">' + (cred ? "<i>Foto: " + esc(cred) + "</i>" : "") + "</span>";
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
    /* sem matéria própria do dia para os cartões, usa as manchetes do dia (foto real do assunto, link para o veículo) */
    var externos = [], outras = [];
    if (soMercado && meio.length < 2) {
      /* primeiro os temas de peso (juros, inflação, câmbio, fiscal); o Ibovespa já é o destaque grande */
      var peso = function (n) { return /selic|juros|copom|infla|ipca|d[oó]lar|c[aâ]mbio|petr[oó]leo|\bfed\b|tesouro|pib|fiscal/i.test(n.t) ? 0 : /ibovespa|bolsa/i.test(n.t) ? 2 : 1; };
      externos = manchetes.map(function (n, i) { return { n: n, i: i }; }).sort(function (a, b) { return peso(a.n) - peso(b.n) || a.i - b.i; })
        .slice(0, 2 - meio.length).map(function (x) { return x.n; });
      /* tela larga: as demais manchetes do mesmo dia (fora do filtro de tema, sem política) viram mais dois cartões e mais itens em Últimas */
      var dia = diaDoDestaque();
      outras = (window.NOTICIAS || []).filter(function (n) { return n.quando.slice(0, 5) === dia && !POLITICA.test(n.t) && manchetes.indexOf(n) < 0 && externos.indexOf(n) < 0; });
      manchetes = manchetes.filter(function (n) { return externos.indexOf(n) < 0; });
    }
    var pequenas = resto.slice(0, 2), ultimas = resto.slice(2, 6);
    /* tela larga: todas as notícias viram cartões do mesmo tamanho, em fileiras de três (a quarta coluna fica para as Últimas).
       Nenhum cartão manda na altura dos outros; o que passa de uma fileira cheia vai para as Últimas. */
    var largos = pequenas.map(function (n) { return { n: n, int: 1 }; }).concat(outras.map(function (n) { return { n: n }; }));
    var baseN = 1 + meio.length + externos.length;
    var alvo = Math.min(9, Math.floor((baseN + largos.length) / 3) * 3); if (alvo < baseN) alvo = baseN;
    largos = largos.slice(0, Math.max(0, alvo - baseN));
    var usadas = largos.map(function (x) { return x.n; });
    outras = outras.filter(function (n) { return usadas.indexOf(n) < 0; });
    var linhas = Math.max(1, Math.ceil((baseN + largos.length) / 3));
    var cartaoLargo = function (x) {
      var n = x.n;
      return x.int ? '<a class="dst-c so-largo"' + go(n) + ">" + capa(n) + rotulo(n) + "<b>" + esc(n.t) + "</b></a>"
        : '<a class="dst-c so-largo" href="' + esc(n.link) + '" target="_blank" rel="noopener noreferrer">' + capa({ t: n.t, cat: n.fonte, ext: 1 }) + '<span class="rot">' + esc(n.fonte) + "</span><b>" + esc(n.t) + "</b></a>";
    };
    return '<div class="dst"><div class="dst-a"><a class="dst-g"' + go(grande) + ">" + capa(grande, "g") + rotulo(grande) + "<h3>" + esc(grande.t) + "</h3><p>" + esc(grande.resumo) + "</p></a>" +
      (pequenas.length ? '<div class="dst-p">' + pequenas.map(function (n) { return "<a" + go(n) + ">" + rotulo(n) + "<b>" + esc(n.t) + "</b></a>"; }).join("") + "</div>" : "") + "</div>" +
      '<div class="dst-b">' + meio.map(function (n) { return '<a class="dst-c"' + go(n) + ">" + capa(n) + rotulo(n) + "<b>" + esc(n.t) + "</b></a>"; }).join("") +
        externos.map(function (n) { return '<a class="dst-c" href="' + esc(n.link) + '" target="_blank" rel="noopener noreferrer">' + capa({ t: n.t, cat: n.fonte, ext: 1 }) + '<span class="rot">' + esc(n.fonte) + "</span><b>" + esc(n.t) + "</b></a>"; }).join("") +
        largos.map(cartaoLargo).join("") + "</div>" +
      (manchetes.length ? '<div class="dst-u txt" style="--lin:' + linhas + '"><h4>Últimas</h4>' + manchetes.map(function (n, i) { return '<a href="' + esc(n.link) + '" target="_blank" rel="noopener noreferrer"><span><b>' + esc(n.t) + "</b><small>" + esc(n.fonte) + ", " + esc(n.quando.replace(" ", ", ")) + "</small></span></a>"; }).join("") + outras.slice(0, 7).map(function (n) { return '<a class="so-largo" href="' + esc(n.link) + '" target="_blank" rel="noopener noreferrer"><span><b>' + esc(n.t) + "</b><small>" + esc(n.fonte) + ", " + esc(n.quando.replace(" ", ", ")) + "</small></span></a>"; }).join("")
        : '<div class="dst-u" style="--lin:' + linhas + '"><h4>Últimas</h4>' + ultimas.map(function (n) { return "<a" + go(n) + ">" + capa(n, "m") + "<span><b>" + esc(n.t) + "</b><small>" + quando(n.iso) + "</small></span></a>"; }).join("")) + "</div></div>";
  }

  function grade(base, ini) {
    return '<div class="ngr">' + todas().slice(ini).map(function (n) { return '<a href="' + base + encodeURIComponent(n.id) + '">' + capa(n) + rotulo(n) + "<b>" + esc(n.t) + "</b><small>" + quando(n.iso) + "</small></a>"; }).join("") + "</div>";
  }

  function artigo(id, base) {
    var l = todas(), n = l.filter(function (x) { return x.id === id; })[0]; if (!n) return "";
    var outras = l.filter(function (x) { return x !== n; }).slice(0, 4);
    var figura = n.img ? "<figure>" + capa(n, "g") + (n.casa ? "" : "<figcaption>Foto: " + esc(n.foto) + "</figcaption>") + "</figure>" : "";
    return '<article class="mat">' + rotulo(n) + "<h1>" + esc(n.t) + "</h1>" + (n.resumo ? '<p class="olho">' + esc(n.resumo) + "</p>" : "") +
      '<div class="ass">' + (n.casa ? "Redação euanaliso" : "Agência Brasil") + " <time>" + quando(n.iso) + "</time></div>" + figura + '<div class="txt">' + n.corpo + "</div></article>" +
      '<div class="leia"><h4>Leia também</h4><div class="ngr">' + outras.map(function (x) { return '<a href="' + base + encodeURIComponent(x.id) + '">' + capa(x) + rotulo(x) + "<b>" + esc(x.t) + "</b></a>"; }).join("") + "</div></div>";
  }

  window.EU_NEWS = { todas: todas, destaque: destaque, grade: grade, artigo: artigo, quando: quando };
})();
