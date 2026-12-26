/* abas dos quadros da linha de baixo do Mercado: Altas/Baixas e Moedas/Cripto */
(function(){
  var c = document.getElementById("ab_tab"), a = document.getElementById("altas"), b = document.getElementById("baixas");
  if (!c || !a || !b) return;
  function ver(k){
    a.hidden = k !== "altas"; b.hidden = k !== "baixas";
    [].forEach.call(c.children, function(x){ x.classList.toggle("on", x.getAttribute("data-k") === k); });
  }
  c.addEventListener("click", function(e){ var k = e.target.getAttribute && e.target.getAttribute("data-k"); if (k) ver(k); });
  ver("altas");
})();
(function(){
  var c = document.getElementById("mc_tab"), a = document.getElementById("moedas"), b = document.getElementById("cripto"), v = document.getElementById("mc_vt");
  if (!c || !a || !b) return;
  function ver(k){
    a.hidden = k !== "moedas"; b.hidden = k !== "cripto"; if (v) v.hidden = k !== "cripto";
    [].forEach.call(c.children, function(x){ x.classList.toggle("on", x.getAttribute("data-k") === k); });
  }
  c.addEventListener("click", function(e){ var k = e.target.getAttribute && e.target.getAttribute("data-k"); if (k) ver(k); });
  ver("moedas");
})();
