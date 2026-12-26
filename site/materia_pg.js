/* Pagina da noticia: preenche a lateral com materias_lado.js e copia o link. Sem dado, fica "—". */
(function () {
  var L = window.MAT_LADO || { at: {} }, APP = "../../app/index.html";
  var num = function (v, c) { return v.toLocaleString("pt-BR", { minimumFractionDigits: c, maximumFractionDigits: c }); };
  var dia = function (iso) { return iso ? String(iso).slice(8, 10) + "/" + String(iso).slice(5, 7) : ""; };
  var varia = function (el, d) {
    if (d == null) return;
    el.textContent = (d > 0 ? "+" : d < 0 ? "−" : "") + num(Math.abs(d), 2) + "%";
    el.className = d > 0 ? "sobe" : d < 0 ? "cai" : "";
  };
  var datas = [];
  document.querySelectorAll("[data-at]").forEach(function (a) {
    var t = a.getAttribute("data-at"), o = L.at[t] || {}, q = function (k) { return a.querySelector('[data-l="' + k + '"]'); };
    if (o.cl) a.href = APP + "#/" + o.cl + "/" + t.toLowerCase();
    q("n").textContent = o.n || "";
    if (o.p != null) { q("p").textContent = (o.us ? "US$ " : "R$ ") + num(o.p, 2); varia(q("d"), o.d); if (o.quando) datas.push(String(o.quando).slice(0, 10)); }
  });
  var el = function (k) { return document.querySelector('[data-l="' + k + '"]'); };
  var poe = function (k, v) { if (el(k) && v != null) el(k).textContent = v; };
  if (datas.length) poe("at-data", "Cotação de " + dia(datas.sort()[datas.length - 1]));
  ["ibov", "ifix"].forEach(function (k) {
    var o = L[k] || {}, b = el(k);
    if (!b || o.v == null) return;
    b.textContent = num(o.v, 0) + " ";
    if (o.d != null) { var e = document.createElement("em"); varia(e, o.d); b.appendChild(e); }
  });
  poe("selic", L.selic != null ? num(L.selic, 2) + "%" : null);
  poe("ipca", L.ipca != null ? num(L.ipca, 2) + "%" : null);
  var partes = [];
  if (L.ibov && L.ibov.dia) partes.push("Bolsa em " + dia(L.ibov.dia));
  if (L.ipca_ref) partes.push("IPCA até " + L.ipca_ref);
  poe("ind-data", partes.join(" · "));

  document.addEventListener("click", function (ev) {
    var b = ev.target.closest && ev.target.closest("[data-copiar]");
    if (!b) return;
    var url = b.getAttribute("data-copiar"), pronto = function () { b.textContent = "Link copiado"; setTimeout(function () { b.textContent = "Copiar link"; }, 2000); };
    var antigo = function () { var i = document.createElement("textarea"); i.value = url; document.body.appendChild(i); i.select(); try { if (document.execCommand("copy")) pronto(); } finally { i.remove(); } };
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(pronto, antigo); else antigo();
  });
})();
