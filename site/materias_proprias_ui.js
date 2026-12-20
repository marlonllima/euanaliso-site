/* Materias proprias (Redacao) na lista de noticias do site.
   materias_proprias.js (gerado no workflow) traz a lista; aqui ela entra em window.NOTICIAS, que o noticias.js
   reatribui a cada atualizacao: o acessor refaz a mistura sempre. Cada materia abre a pagina estatica /noticias/<slug>/. */
(function () {
  var base = [];
  function proprias() {
    return (window.MATERIAS_PROPRIAS || []).map(function (m) {
      var d = m.iso || "", q = d.slice(8, 10) + "/" + d.slice(5, 7) + " " + d.slice(11, 16);
      return { t: m.t, link: "/noticias/" + encodeURIComponent(m.id) + "/", quando: q, fonte: "Euanaliso", img: m.img || "", foto: m.foto || "", propria: 1, _k: d.slice(0, 16) };
    });
  }
  /* "dd/mm hh:mm" -> chave AAAA-MM-DDThh:mm (ano corrente; se cair no futuro, ano anterior) */
  function chave(q) {
    var a = /^(\d\d)\/(\d\d) (\d\d:\d\d)/.exec(q || ""); if (!a) return "";
    var hoje = new Date(), y = hoje.getFullYear(), k = y + "-" + a[2] + "-" + a[1] + "T" + a[3];
    return k > hoje.toISOString().slice(0, 10) + "T99" ? (y - 1) + k.slice(4) : k;
  }
  function mistura(lista) {
    var p = proprias(); if (!p.length) return lista;
    var out = lista.slice();
    p.forEach(function (n) {
      var i = 0; while (i < out.length && (out[i].propria ? out[i]._k : chave(out[i].quando)) >= n._k) i++;
      out.splice(i, 0, n);
    });
    return out;
  }
  Object.defineProperty(window, "NOTICIAS", { configurable: true, get: function () { return base; }, set: function (v) { base = mistura((v || []).filter(function (n) { return !n.propria; })); } });
})();
