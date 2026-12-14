/* cabeçalho e rodapé compartilhados (no site de verdade isso vira componente do framework, renderizado no servidor para o Google ler) */
(function(){
  var E = window.EX, F = window.fmt;
  var IC = {
    busca:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>'
  };
  function linhas(cl){
    return E.ativos.filter(function(a){ return a.cl === cl; }).slice(0, 6).map(function(a){
      return '<div class="row"><b><a href="acao.html?t=' + a.t + '">' + a.t + '</a></b><span>' + F.brl(a.p) + '</span><span class="pill ' + (a.c < 0 ? 'n' : '') + '">' + F.pct(a.c) + '</span></div>';
    }).join("");
  }
  function mega(titulo, cl, lista, cats, ferr){
    return '<div class="mega"><div class="lst">' + lista.map(function(x, i){ return '<a href="#"' + (i === 0 ? ' class="on"' : '') + '>' + x + '</a>'; }).join("") + '</div>' +
      '<div><h5>Mais buscados</h5>' + linhas(cl) + '<a class="btn o" style="margin-top:14px;width:100%" href="#">Ver todos</a></div>' +
      '<div class="cat"><h5>Categorias</h5>' + cats.map(function(c){ return '<a href="#">' + c + '</a>'; }).join("") + '</div>' +
      '<div class="ferr"><h5>Ferramentas</h5>' + ferr.map(function(c){ return '<a href="#">' + c + '</a>'; }).join("") + '</div></div>';
  }
  var topo =
    '<div class="proto">Site em construção · cotações e valores desta página são <b>exemplos</b></div>' +
    '<header class="top"><div class="w nav">' +
      '<a class="logo" href="index.html"><img src="assets/logo-claro.svg" alt="euanaliso"></a>' +
      '<nav id="menu">' +
        '<div class="mg"><a href="index.html?aba=acoes#comparar" data-aba="acoes">Ações</a>' + mega("Ações", "acoes", ["Todas as ações", "Setores", "Dividendos", "Small caps", "Rankings"], ["Maiores altas do mês", "Maiores pagadoras de dividendos", "Mais negociadas"], ["Comparador de ações", "Preço teto (Bazin e Graham)", "Calculadora de juros compostos"]) + '</div>' +
        '<div class="mg"><a href="index.html?aba=fiis#comparar" data-aba="fiis">FIIs</a>' + mega("FIIs", "fiis", ["Todos os FIIs", "Papel", "Tijolo", "Fundos de fundos", "Rankings"], ["FIIs de papel", "FIIs de logística", "Maiores dividend yields"], ["Comparador de FIIs", "Agenda de rendimentos", "Simulador de renda mensal"]) + '</div>' +
        '<div class="mg"><a href="index.html?aba=etfs#comparar" data-aba="etfs">ETFs</a>' + mega("ETFs", "etfs", ["Todos os ETFs", "ETFs nacionais", "ETFs americanos", "ETFs de renda fixa", "Rankings"], ["ETFs nacionais", "ETFs americanos", "Maiores altas em 12 meses"], ["Comparador de ETFs", "Taxas e liquidez", "Carteira com ETFs"]) + '</div>' +
        '<div class="mg"><a href="index.html#ferramentas">Ferramentas</a></div>' +
        '<a href="index.html#noticias">Notícias</a>' +
      '</nav>' +
      '<div class="cta"><a class="btn p" href="entrar.html">Entrar</a></div>' +
      '<button class="hamb" type="button" aria-label="Abrir menu" aria-expanded="false" aria-controls="menu"><i></i><i></i><i></i></button>' +
    '</div></header>';
  var rodape =
    '<footer><div class="w"><div class="cols">' +
      '<div><img src="assets/logo-escuro.svg" alt="euanaliso"><p style="max-width:300px;margin:0">Dados de mercado e ferramentas para quem investe por conta própria. O que importa para decidir.</p></div>' +
      '<div><h6>Mercado</h6><a href="#">Ações</a><a href="#">FIIs</a><a href="#">ETFs</a><a href="#">BDRs</a></div>' +
      '<div><h6>Ferramentas</h6><a href="#">Comparador</a><a href="#">Calculadoras</a><a href="#">Agenda de dividendos</a><a href="#">Carteira</a></div>' +
      '</div><div class="legal">O euanaliso é um site de dados e ferramentas. Todo o conteúdo é informativo e não constitui recomendação, oferta ou aconselhamento de investimento. ' +
    'Rentabilidade passada não garante resultados futuros. Nesta versão em construção, as cotações e os valores são exemplos; as notícias são da Agência Brasil. ' +
    'Cada investidor é responsável pelas suas decisões.</div></div></footer>';
  var t = document.getElementById("topo"), r = document.getElementById("rodape");
  if (t) t.innerHTML = topo;
  if (r) r.innerHTML = rodape;

  /* menu do celular e abas da comparação */
  var nav = t && t.querySelector(".nav"), hb = t && t.querySelector(".hamb");
  function fechar(){ if (!nav) return; nav.classList.remove("aberto"); hb.setAttribute("aria-expanded", "false"); hb.setAttribute("aria-label", "Abrir menu"); }
  function aba(k){ var b = document.querySelector('.tabs[data-g="lista"] button[data-k="' + k + '"]'); if (b) b.click(); return !!b; }
  if (hb) {
    hb.onclick = function(){ var a = nav.classList.toggle("aberto"); hb.setAttribute("aria-expanded", a); hb.setAttribute("aria-label", a ? "Fechar menu" : "Abrir menu"); };
    nav.querySelector("nav").addEventListener("click", function(e){
      var a = e.target.closest("a"); if (!a) return;
      var k = a.getAttribute("data-aba"), alvo = document.getElementById("comparar");
      if (k && alvo && aba(k)) { e.preventDefault(); alvo.scrollIntoView(); a.blur(); }
      fechar();
    });
    document.addEventListener("keydown", function(e){ if (e.key === "Escape") fechar(); });
  }
  window.addEventListener("load", function(){ var k = /[?&]aba=(acoes|fiis|etfs)/.exec(location.search); if (k) aba(k[1]); });
})();
