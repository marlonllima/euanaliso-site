/* Impede que a tela de entrar e a área interna abram dentro de moldura (iframe) de outro site.
   Fica no <head>, antes de qualquer outra coisa: se estiver em moldura, esconde a página e tenta sair dela. */
(function () {
  try { if (window.top === window.self) return; } catch (e) { }
  document.documentElement.style.display = "none";
  try { window.top.location.replace(window.self.location.href); } catch (e) { }
})();
