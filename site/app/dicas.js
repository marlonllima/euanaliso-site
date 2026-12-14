/* Explicação curta de cada indicador: passar o mouse, tocar ou focar no nome.
   Só diz o que o número é e como é calculado. Nada de "bom" ou "ruim". */
(function () {
  var G = window.EU_GLOSSARIO || {}; /* textos em ../glossario.js */
  var ONDE = "#main .kp > small:first-child, #main .grp .ln > span, #main .tb th, #main .fixa1 td:first-child, #main .filtros legend";
  var chave = function (s) {
    return String(s).replace(/[▲▼]/g, "").replace(/\((%|bi|mi)\)/g, "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
  };
  var cx = document.createElement("div"); cx.id = "expl"; cx.setAttribute("role", "tooltip"); cx.hidden = true;
  var atual = null;
  function mostrar(el) {
    atual = el; cx.textContent = el.getAttribute("data-d"); cx.hidden = false;
    var r = el.getBoundingClientRect(), w = cx.offsetWidth, h = cx.offsetHeight, larg = document.documentElement.clientWidth;
    cx.style.left = Math.max(8, Math.min(r.left, larg - w - 8)) + "px";
    cx.style.top = (r.top - h - 8 < 8 ? r.bottom + 8 : r.top - h - 8) + "px";
  }
  function esconder() { atual = null; cx.hidden = true; }
  function marcar() {
    [].forEach.call(document.querySelectorAll(ONDE), function (el) {
      if (el.hasAttribute("data-d")) return;
      var d = G[chave(el.textContent)]; if (!d) return;
      el.setAttribute("data-d", d); el.classList.add("expl");
      if (!el.querySelector("button")) { el.tabIndex = 0; el.setAttribute("aria-describedby", "expl"); }
    });
    if (atual && !atual.isConnected) esconder();
  }
  var alvo = function (e) { return e.target.closest ? e.target.closest("[data-d]") : null; };
  document.body.appendChild(cx);
  document.addEventListener("pointerover", function (e) { var a = alvo(e); if (a) mostrar(a); else if (atual) esconder(); });
  document.addEventListener("focusin", function (e) { var a = e.target.closest && (e.target.closest("[data-d]")); if (a) mostrar(a); else esconder(); });
  document.addEventListener("click", function (e) { var a = alvo(e); if (a && a.isConnected) mostrar(a); else esconder(); }); /* ordenar redesenha a tabela antes do clique chegar aqui */
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") esconder(); });
  window.addEventListener("scroll", esconder, true);
  window.addEventListener("hashchange", esconder);
  new MutationObserver(marcar).observe(document.getElementById("main"), { childList: true, subtree: true });
  marcar();
})();
