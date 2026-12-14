/* Dados abertos da CVM (cvm.js, gravado por cvm_atualizar.py): o que as telas precisam para
   mostrar comunicados e informe mensal dos FIIs. Sem dado, cada função devolve null e a tela
   continua no exemplo, marcado como exemplo. */
window.EU_CVM = (function () {
  var D = window.CVM || {}, E = (D.ipe && D.ipe.empresas) || {}, F = (D.fii && D.fii.fundos) || {};
  var M = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  var data = function (iso) { return iso.slice(8, 10) + "/" + iso.slice(5, 7) + "/" + iso.slice(2, 4); };
  var mes = function (ref) { return M[+ref.slice(5, 7) - 1] + "/" + ref.slice(2, 4); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var fora = function (url, txt) { return '<a class="mais" href="' + esc(url) + '" target="_blank" rel="noopener">' + txt + '</a>'; };
  var curto = function (s) { return s.length > 110 ? s.slice(0, 107).replace(/\s+\S*$/, "") + "…" : s; };
  var C = {
    data: data, mes: mes, curto: curto, fora: fora,
    empresa: function (t) { return E[t] || null; },
    fundo: function (t) { return F[t] || null; },
    ultimo: function (t) { var f = F[t]; return f ? f.meses[f.meses.length - 1] : null; },
    /* página do fundo no Fundos.NET, onde ficam os fatos relevantes e relatórios */
    fnet: function (cnpj) { return "https://fnet.bmfbovespa.com.br/fnet/publico/abrirGerenciadorDocumentosCVM?cnpjFundo=" + cnpj.replace(/\D/g, ""); },
    fonteIpe: function () { return "Fonte: CVM, dados abertos. Arquivo com entregas até " + data(D.ipe.ate) + "; o texto do assunto é o que a empresa escreveu."; },
    fonteFii: function () { return "Fonte: CVM, informe mensal dos FIIs. Arquivo com entregas até " + data(D.fii.ate) + "."; },
    /* frase para as telas em que só o patrimônio dos FIIs é oficial */
    notaPatr: function (lista) {
      var refs = [], sem = [];
      lista.forEach(function (x) { var u = C.ultimo(x.t); if (!u) sem.push(x.t); else if (refs.indexOf(u.ref) < 0) refs.push(u.ref); });
      if (!refs.length) return "";
      refs.sort();
      return "Patrimônio dos FIIs: CVM, informe mensal mais recente de cada fundo (" + (refs.length > 1 ? mes(refs[0]) + " a " + mes(refs[refs.length - 1]) : mes(refs[0])) + ")." + (sem.length ? " " + sem.join(", ") + ": exemplo." : "") + " Os demais números são exemplos.";
    }
  };
  return C;
})();
