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
    return null; /* 20/12/2026: o "Mercado hoje" montado por modelo saiu; o fechamento do dia entra como materia normal da Redacao */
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
    return { id: "mercado-hoje", casa: true, ativo: altas[0], cat: "Mercado hoje", t: titulo, resumo: frase.join(". ") + ".", iso: dia, corpo: corpo, img: foto ? foto.u : "", foto: foto ? EU_FOTOS.credito(foto) : "" };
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
  /* matérias próprias (Redação) dos últimos 2 dias entram sempre: o filtro de tema/política é só para manchetes de terceiros */
  function propriasRecentes(dias) {
    var d = new Date(); d.setUTCDate(d.getUTCDate() - (dias || 2));
    var corte = d.toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" });
    return (window.MATERIAS_PROPRIAS || []).filter(function (m) { return m.img && m.iso.slice(0, 10) >= corte; }).map(function (m) {
      return { id: m.id, propria: 1, casa: true, cat: m.cat, t: m.t, resumo: m.resumo || "", iso: m.iso, img: m.img, foto: m.foto || "", link: "/noticias/" + encodeURIComponent(m.id) + "/" };
    }).sort(function (a, b) { return a.iso < b.iso ? 1 : -1; });
  }
  function manchetesDoDia() {
    var dia = diaDoDestaque();
    return manchetesTema().filter(function (n) { return n.quando.slice(0, 5) === dia; }).slice(0, 12);
  }

  /* peso do tema: juros, inflação, câmbio e fiscal primeiro; o Ibovespa já é o destaque */
  var pesoTema = function (n) { return /selic|juros|copom|infla|ipca|d[oó]lar|c[aâ]mbio|petr[oó]leo|\bfed\b|tesouro|pib|fiscal/i.test(n.t) ? 0 : /ibovespa|bolsa/i.test(n.t) ? 2 : 1; };

  var usadasDest = null;
  function capa(n, cls) {
    var f = !n.img && window.EU_FOTOS && (!n.ext || EU_FOTOS.casou(n.t)) ? EU_FOTOS.de(n.t, usadasDest) : null, src = n.img || (f && f.u);
    var cred = n.casa || n.img ? (n.foto || "") : f ? EU_FOTOS.credito(f) : "";
    if (src) return '<span class="capa ' + (cls || "") + '"><img src="' + esc(src) + '" alt="" loading="lazy">' + (cred && cls !== "m" ? "<i>Foto: " + esc(cred) + "</i>" : "") + "</span>";
    return '<span class="capa sem ' + (cls || "") + '"><b>' + esc(n.cat) + "</b></span>";
  }
  var rotulo = function (n) { return '<span class="rot">' + esc(n.cat) + "</span>"; };
  /* manchete de fora abre em outra aba com foto do assunto; matéria própria abre aqui, com a foto e o crédito dela */
  var abreExt = function (n) { return ' href="' + esc(n.link) + '"' + (n.propria ? "" : ' target="_blank" rel="noopener noreferrer"'); };
  var capaExt = function (n) { return n.propria && n.img ? capa({ t: n.t, cat: n.fonte, img: n.img, foto: n.foto, casa: true }) : capa({ t: n.t, cat: n.fonte, ext: 1 }); };

  /* destaques: uma grande, duas com foto e a coluna das ultimas */
  /* "dd/mm hh:mm" (manchetes de outros veículos) -> "AAAA-MM-DDThh:mm" para ordenar junto com as matérias */
  function chaveQ(q) {
    var a = /^(\d\d)\/(\d\d) (\d\d:\d\d)/.exec(q || ""); if (!a) return "";
    var hoje = new Date(), y = hoje.getFullYear(), k = y + "-" + a[2] + "-" + a[1] + "T" + a[3];
    return k.slice(0, 10) > hoje.toISOString().slice(0, 10) ? (y - 1) + k.slice(4) : k;
  }
  /* Notícias em destaque da home: 6 no total, do "Mercado hoje" (fixo, resumo dos números) e 5 em fluxo, da mais nova para a mais antiga:
     chegou uma mais nova, a mais antiga sai. Todas com foto real e crédito. Nossas matérias e as da Agência Brasil abrem aqui; manchete de outro veículo abre no veículo. */
  function destaqueFluxo(base) {
    var c = daCasa(); usadasDest = {};
    var pool = propriasRecentes(7).map(function (n) { return { k: n.iso.slice(0, 16), n: n, t: "p" }; });
    pool.sort(function (a, b) { return a.k < b.k ? 1 : a.k > b.k ? -1 : 0; });
    /* regra do Marlon: nenhum item leva o leitor para fora; só entram "Mercado hoje" e matérias próprias (página nossa). Menos de 6 = mostra menos */
    var fila = pool.slice(0, c ? 5 : 6), grande = c ? c : fila.shift();
    var corta = function (t, m) { t = String(t); return t.length > m ? t.slice(0, m - 1).replace(/\s+\S*$/, "") + "…" : t; }
    if (!grande) { usadasDest = null; return ""; }
    var go = function (x) { return x.t === "p" ? ' href="' + esc(x.n.link) + '"' : x.t === "a" ? ' href="' + base + encodeURIComponent(x.n.id) + '"' : abreExt(x.n); };
    var rot = function (x) { return x.t === "e" ? '<span class="rot">' + esc(x.n.fonte) + "</span>" : rotulo(x.n); };
    var capaX = function (x, cls) { return x.t === "e" ? capaExt(x.n) : capa(x.n, cls); };
    var cartao = function (x) { return '<a class="dst-c"' + go(x) + ">" + capaX(x) + rot(x) + "<b>" + esc(corta(x.n.t, 62)) + "</b></a>"; };
    var linha = function (x) { return "<a" + go(x) + ">" + capaX(x, "m") + "<span><b>" + esc(corta(x.n.t, 62)) + "</b><small>" + (x.t === "e" ? esc(x.n.fonte) + ", " + esc(x.n.quando.replace(" ", ", ")) : quando(x.n.iso)) + "</small></span></a>"; };
    var gid = ' href="' + base + encodeURIComponent(grande.id || grande.n && grande.n.id) + '"';
    var gn = grande.n || grande;
    var html = '<div class="dst"><div class="dst-a"><a class="dst-g"' + (grande.t === "p" ? ' href="' + esc(gn.link) + '"' : gid) + ">" + capa(gn, "g") + (gn.id === "mercado-hoje" && gn.iso ? '<span class="rot">Mercado hoje · fechamento de ' + gn.iso.slice(8, 10) + "/" + gn.iso.slice(5, 7) + "</span>" : rotulo(gn)) + "<h3>" + esc(gn.t) + "</h3><p>" + esc(gn.resumo || "") + "</p></a></div>" +
      '<div class="dst-b">' + fila.slice(0, 2).map(cartao).join("") + "</div>" +
      (fila.length > 2 ? '<div class="dst-u"><h4>Últimas</h4>' + fila.slice(2).map(linha).join("") + "</div>" : "") + "</div>";
    usadasDest = null; return html;
  }

  function destaque(base, soMercado) {
    if (soMercado) return destaqueFluxo(base);
    var l = soMercado ? [daCasa()].concat(materiasDoDia()).filter(Boolean) : todas(); if (!l.length) return "";
    var manchetes = soMercado ? manchetesDoDia() : [];
    var go = function (n) { return n.propria ? ' href="' + esc(n.link) + '"' : ' href="' + base + encodeURIComponent(n.id) + '"'; };
    var grande = l[0], resto = l.slice(1);
    if (soMercado) resto = propriasRecentes().concat(resto);
    var comFoto = resto.filter(function (n) { return n.img; }), meio = comFoto.slice(0, 2);
    resto = resto.filter(function (n) { return meio.indexOf(n) < 0; });
    /* sem matéria própria do dia para os cartões, usa as manchetes do dia (foto real do assunto, link para o veículo) */
    var externos = [], outras = [];
    if (soMercado && meio.length < 2) {
      /* primeiro os temas de peso (juros, inflação, câmbio, fiscal); o Ibovespa já é o destaque grande */
      var peso = pesoTema;
      /* cartão de outro veículo só com foto real (e crédito): sem foto, não vira cartão (fica só no texto de Últimas) */
      var comFotoReal = function (n) { return window.EU_FOTOS && EU_FOTOS.casou(n.t); };
      externos = manchetes.map(function (n, i) { return { n: n, i: i }; }).filter(function (x) { return comFotoReal(x.n); }).sort(function (a, b) { return peso(a.n) - peso(b.n) || a.i - b.i; })
        .slice(0, 2 - meio.length).map(function (x) { return x.n; });
      /* tela larga: as demais manchetes do mesmo dia (fora do filtro de tema, sem política) viram mais dois cartões e mais itens em Últimas */
      var dia = diaDoDestaque();
      outras = (window.NOTICIAS || []).filter(function (n) { return n.quando.slice(0, 5) === dia && !POLITICA.test(n.t) && manchetes.indexOf(n) < 0 && externos.indexOf(n) < 0 && comFotoReal(n); });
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
        : '<a class="dst-c so-largo"' + abreExt(n) + '>' + capaExt(n) + '<span class="rot">' + esc(n.fonte) + "</span><b>" + esc(n.t) + "</b></a>";
    };
    return '<div class="dst"><div class="dst-a"><a class="dst-g"' + go(grande) + ">" + capa(grande, "g") + rotulo(grande) + "<h3>" + esc(grande.t) + "</h3><p>" + esc(grande.resumo) + "</p></a>" +
      (pequenas.length ? '<div class="dst-p">' + pequenas.map(function (n) { return "<a" + go(n) + ">" + rotulo(n) + "<b>" + esc(n.t) + "</b></a>"; }).join("") + "</div>" : "") + "</div>" +
      '<div class="dst-b">' + meio.map(function (n) { return '<a class="dst-c"' + go(n) + ">" + capa(n) + rotulo(n) + "<b>" + esc(n.t) + "</b></a>"; }).join("") +
        externos.map(function (n) { return '<a class="dst-c"' + abreExt(n) + '>' + capaExt(n) + '<span class="rot">' + esc(n.fonte) + "</span><b>" + esc(n.t) + "</b></a>"; }).join("") +
        largos.map(cartaoLargo).join("") + "</div>" +
      (manchetes.length ? '<div class="dst-u txt" style="--lin:' + linhas + '"><h4>Últimas</h4>' + ultimas.map(function (n) { return '<a' + go(n) + '><span><b>' + esc(n.t) + "</b><small>Euanaliso, " + quando(n.iso) + "</small></span></a>"; }).join("") + manchetes.map(function (n, i) { return '<a' + abreExt(n) + '><span><b>' + esc(n.t) + "</b><small>" + esc(n.fonte) + ", " + esc(n.quando.replace(" ", ", ")) + "</small></span></a>"; }).join("") + outras.slice(0, 7).map(function (n) { return '<a class="so-largo"' + abreExt(n) + '><span><b>' + esc(n.t) + "</b><small>" + esc(n.fonte) + ", " + esc(n.quando.replace(" ", ", ")) + "</small></span></a>"; }).join("")
        : !ultimas.length ? "" : '<div class="dst-u" style="--lin:' + linhas + '"><h4>Últimas</h4>' + ultimas.map(function (n) { return "<a" + go(n) + ">" + capa(n, "m") + "<span><b>" + esc(n.t) + "</b><small>" + quando(n.iso) + "</small></span></a>"; }).join("")) + "</div></div>";
  }

  function grade(base, ini) {
    return '<div class="ngr">' + todas().slice(ini).map(function (n) { return '<a href="' + base + encodeURIComponent(n.id) + '">' + capa(n) + rotulo(n) + "<b>" + esc(n.t) + "</b><small>" + quando(n.iso) + "</small></a>"; }).join("") + "</div>";
  }

  /* ---- página da notícia ---- */
  var dataHora = function (iso) { return iso.slice(8, 10) + "/" + iso.slice(5, 7) + "/" + iso.slice(0, 4) + (iso.length > 10 ? " às " + iso.slice(11, 13) + "h" + iso.slice(14, 16) : ""); };
  /* só código que existe de verdade na lista de ativos do site */
  function ativoExato(t) {
    var K = window.EU_KIT, x = null; if (!K || !K.achar) return null;
    ["acoes", "fiis", "bdrs", "etfs"].forEach(function (c) { x = x || K.achar(c, t); });
    return x;
  }
  /* no texto, cada código de ativo (PETR4, HGLG11) vira link para a ficha; devolve também os códigos achados */
  function ligarCodigos(html) {
    var achados = [], dentro = 0;
    var saida = html.split(/(<[^>]+>)/).map(function (p) {
      if (p.charAt(0) === "<") { if (/^<a[\s>]/i.test(p)) dentro++; else if (/^<\/a>/i.test(p)) dentro--; return p; }
      if (dentro > 0) return p;
      return p.replace(/\b[A-Z]{4}\d{1,2}\b/g, function (t) {
        var x = ativoExato(t); if (!x) return t;
        if (achados.indexOf(x.t) < 0) achados.push(x.t);
        return '<a href="#/' + x.cl + "/" + encodeURIComponent(x.t.toLowerCase()) + '">' + t + "</a>";
      });
    }).join("");
    return { html: saida, achados: achados };
  }
  /* cartão do ativo citado: só mostra o número que existe */
  function cartaoAtivo(t) {
    var x = t && ativoExato(t); if (!x || typeof x.p !== "number") return "";
    var dia = typeof x.d === "number" ? x.d : typeof x.c === "number" ? x.c : null;
    var par = ['<b>' + esc(x.t) + "</b>" + (x.n ? " <span>" + esc(x.n) + "</span>" : ""), "R$ " + num(x.p, 2)];
    if (dia != null) par.push('<span class="' + (dia < 0 ? "bx" : "al") + '">' + pct(dia) + "</span>");
    if (typeof x.dy === "number" && x.dy > 0) par.push("DY " + num(x.dy, 2) + "%");
    if (typeof x.pl === "number" && x.pl > 0) par.push("P/L " + num(x.pl, 1));
    if (typeof x.pvp === "number" && x.pvp > 0) par.push("P/VP " + num(x.pvp, 2));
    return '<div class="cart">' + par.map(function (s) { return "<span>" + s + "</span>"; }).join("") + '<a class="ver" href="#/' + x.cl + "/" + encodeURIComponent(x.t.toLowerCase()) + '">Ver ficha</a></div>';
  }
  var ICO = {
    whatsapp: '<path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21"/><path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1"/>',
    x: '<path d="M4 4l11.733 16h4.267l-11.733-16z"/><path d="M4 20l6.768-6.768m2.46-2.46L20 4"/>',
    linkedin: '<path d="M8 11v5"/><path d="M8 8v.01"/><path d="M12 16v-5"/><path d="M16 16v-3a2 2 0 0 0-4 0"/><path d="M3 7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4z"/>',
    facebook: '<path d="M7 10v4h3v7h4v-7h3l1-4h-4V8a1 1 0 0 1 1-1h3V3h-3a5 5 0 0 0-5 5v2H7"/>'
  };
  function compartilhar(n) {
    var u = encodeURIComponent(location.origin + location.pathname + "#/noticias/" + encodeURIComponent(n.id)), t = encodeURIComponent(n.t);
    var redes = [["whatsapp", "WhatsApp", "https://api.whatsapp.com/send?text=" + t + "%20" + u], ["x", "X", "https://twitter.com/intent/tweet?text=" + t + "&url=" + u],
      ["linkedin", "LinkedIn", "https://www.linkedin.com/sharing/share-offsite/?url=" + u], ["facebook", "Facebook", "https://www.facebook.com/sharer/sharer.php?u=" + u]];
    return '<span class="cp">' + redes.map(function (r) { return '<a href="' + r[2] + '" target="_blank" rel="noopener noreferrer" aria-label="Compartilhar no ' + r[1] + '" title="' + r[1] + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + ICO[r[0]] + "</svg></a>"; }).join("") + "</span>";
  }
  /* coluna da direita: as manchetes de mercado do dia, as de maior peso primeiro (não é ranking de leitura) */
  function principais() {
    var dia = diaDoDestaque(), l = manchetesTema().filter(function (n) { return n.quando.slice(0, 5) === dia; });
    l = l.map(function (n, i) { return { n: n, i: i }; }).sort(function (a, b) { return pesoTema(a.n) - pesoTema(b.n) || a.i - b.i; }).map(function (x) { return x.n; });
    if (l.length < 4) l = manchetesTema();
    l = l.slice(0, 7); if (!l.length) return "";
    return '<aside class="mat-lat"><h4>Principais do dia</h4>' + l.map(function (n, i) {
      return '<a' + abreExt(n) + '><b class="num">' + (i + 1) + '</b><span><b class="tt">' + esc(n.t) + "</b><small>" + esc(n.fonte) + "</small></span></a>";
    }).join("") + "</aside>";
  }

  function artigo(id, base) {
    var l = todas(), n = l.filter(function (x) { return x.id === id; })[0]; if (!n) return "";
    var outras = l.filter(function (x) { return x !== n; }).slice(0, 4);
    var figura = n.img ? "<figure>" + capa(n, "g") + (n.foto ? "<figcaption>Foto: " + esc(n.foto) + "</figcaption>" : "") + "</figure>" : "";
    var lig = ligarCodigos(n.corpo), citado = n.ativo || lig.achados[0], cartao = cartaoAtivo(citado), corpo = lig.html;
    if (cartao) { var i = corpo.indexOf("</p>"); corpo = i >= 0 ? corpo.slice(0, i + 4) + cartao + corpo.slice(i + 4) : corpo + cartao; }
    return '<div class="mat-pg"><article class="mat">' + rotulo(n) + "<h1>" + esc(n.t) + "</h1>" + (n.resumo ? '<p class="olho">' + esc(n.resumo) + "</p>" : "") +
      '<div class="ass"><span>' + (n.casa ? "Redação euanaliso" : "Agência Brasil") + "</span> <time>" + dataHora(n.iso) + "</time>" + compartilhar(n) + "</div>" + figura + '<div class="txt">' + corpo + "</div></article>" + principais() + "</div>" +
      '<div class="leia"><h4>Leia também</h4><div class="ngr">' + outras.map(function (x) { return '<a href="' + base + encodeURIComponent(x.id) + '">' + capa(x) + rotulo(x) + "<b>" + esc(x.t) + "</b></a>"; }).join("") + "</div></div>";
  }

  window.EU_NEWS = { todas: todas, destaque: destaque, grade: grade, artigo: artigo, quando: quando };
})();
