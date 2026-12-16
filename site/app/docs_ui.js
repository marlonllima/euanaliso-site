/* Documentos oficiais de cada ativo (documentos_coletar.py): docs/<RAIZ>.js tem os últimos 12 meses de uma empresa ou
   fundo e só é baixado quando a página dele abre; docs/recentes.js é a lista geral de #/fatos-relevantes.
   PETR3 e PETR4 usam o mesmo arquivo: a raiz são as quatro primeiras letras do código. */
(function () {
  var L = window.EU_DOCS_LISTA, K = window.EU_KIT, V = window.EU_CVM, AT = window.EU_ATIVOS;
  var D = window.EU_DOCUMENTOS = { cartao: function () { return ""; }, recentes: function () { return null; } };
  if (!L || !K || !V || !AT) return;
  var TIPO = { F: "Fato relevante", C: "Comunicado ao mercado", A: "Aviso aos acionistas", P: "Apresentação", R: "Resultados", S: "Assembleia", D: "Reunião do conselho",
    K: "Calendário", G: "Relatório gerencial", V: "Aviso aos cotistas", I: "Informe", O: "Oferta de cotas", L: "Regulamento" };
  var ONDE = { i: "https://www.rad.cvm.gov.br/ENETWEB/frmExibirArquivoIPEExterno.aspx?ID=", n: "https://www.rad.cvm.gov.br/ENETWEB/frmNBC.aspx?NSD=", f: "https://fnet.bmfbovespa.com.br/fnet/publico/visualizarDocumento?id=" };
  var PASTA = ((window.EU_CFG || {}).base || "../") + "docs/", tem = {}, veio = {}, COM = ["acoes", "fiis", "etfs"];
  L.tem.split(" ").forEach(function (r) { tem[r] = 1; });
  var raiz = function (t) { return t.slice(0, 4); };
  window.EU_DOCS = function (r, l) { veio[r] = l; };

  /* linha de documento: [data, tipo, assunto, número] */
  var documento = function (d) {
    var n = TIPO[d[1]], so = !d[2] || d[2].slice(0, n.length).toLowerCase() === n.toLowerCase(); /* "Relatório gerencial de novembro" já diz o tipo */
    return '<span class="ass">' + (so ? "" : '<small class="mut">' + n + '</small>') + K.esc(V.curto(d[2] || n)) + '</span>';
  };
  var abrir = function (d) {
    var b = d[3].split("|");  /* FI-Infra: aviso no plantão da B3 */
    return V.fora(b[1] ? "https://sistemasweb.b3.com.br/PlantaoNoticias/Noticias/Detail?idNoticia=" + b[0].slice(1) + "&agencia=18&dataNoticia=" + encodeURIComponent(b[1]) : ONDE[d[3].charAt(0)] + d[3].slice(1), "Abrir");
  };

  D.cartao = function (x, id) {
    var l = veio[raiz(x.t)];
    if (!l || !l.length) return "";
    return K.card("Documentos", '<div class="docs">' + K.grade({ itens: function () { return l; }, cols: [["Data", function (d) { return d[0]; }, function (d) { return V.data(d[0]); }], ["Documento", null, documento], ["", null, abrir]],
      ordem: 0, sinal: -1, grupo: function (d) { return TIPO[d[1]]; }, max: 8 }) + '</div>', '<a class="mais" href="#/fatos-relevantes?c=' + x.cl + '">Ver de todos</a>', id);
  };

  /* lista geral: o papel mais negociado representa a empresa */
  D.recentes = function (c) {
    var r = window.EU_DOCS_REC; if (!r || !r[c] || !r[c].length) return null;
    var dono = {};
    K.U[c].forEach(function (x) { var k = raiz(x.t); if (!dono[k] || (x.liq || 0) > (dono[k].liq || 0)) dono[k] = x; });
    var l = r[c].filter(function (d) { return dono[d[0]]; }).map(function (d) { return { x: dono[d[0]], d: d.slice(1) }; });
    return K.grade({ itens: function () { return l; }, cols: [[c === "acoes" ? "Empresa" : "Fundo", function (e) { return e.x.t; }, function (e) { return K.nome(e.x); }], ["Documento", null, function (e) { return documento(e.d); }], ["Data", function (e) { return e.d[0]; }, function (e) { return V.data(e.d[0]); }], ["", null, function (e) { return abrir(e.d); }]],
      ordem: 2, sinal: -1, texto: function (e) { return e.x.t + " " + e.x.n + " " + e.d[2]; }, grupo: function (e) { return TIPO[e.d[1]]; }, max: 25 });
  };

  /* entra na mesma espera dos arquivos de cada ativo (ativos_liga.js): a página só abre com os documentos dela */
  var precisa0 = AT.precisa, garantir0 = AT.garantir;
  AT.precisa = function (path, q) {
    var l = precisa0(path, q), s = path.split("/");
    if (s.length === 2 && COM.indexOf(s[0]) >= 0) { var x = K.achar(s[0], s[1]), r = x && raiz(x.t); if (r && tem[r] && !x.fora && !veio[r]) l = l.concat([{ doc: r }]); }
    if (path === "fatos-relevantes" && !window.EU_DOCS_REC) l = l.concat([{ doc: "recentes" }]);
    return l;
  };
  AT.garantir = function (l, fim) {
    var docs = l.filter(function (x) { return x && x.doc; }), n = docs.length + 1, um = function () { if (!--n) fim(); };
    docs.forEach(function (d) {
      var s = document.createElement("script");
      s.src = PASTA + d.doc + ".js?d=" + L.lote;
      /* sem o arquivo, a página abre do mesmo jeito, só sem essa parte */
      s.onload = s.onerror = function () { s.remove(); if (d.doc === "recentes") window.EU_DOCS_REC = window.EU_DOCS_REC || {}; else veio[d.doc] = veio[d.doc] || []; um(); };
      document.head.appendChild(s);
    });
    garantir0(l.filter(function (x) { return !(x && x.doc); }), um);
  };
})();
