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
    fonteIpe: function () { return ""; },
    fonteFii: function () { return ""; },
    /* frase para as telas em que só o patrimônio dos FIIs é oficial */
    notaPatr: function () { return ""; }
  };
  return C;
})();
