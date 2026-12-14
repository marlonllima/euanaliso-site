/* cabeçalho e rodapé: o mesmo nas páginas do site e na área interna (no site de verdade vira componente do framework) */
(function(){
  var C = { home: "index.html", app: null };
  var B = C.base || "", APP = C.app, HOME = B + C.home;
  var E = window.EX, F = window.fmt;
  function linhas(cl){
    return E.ativos.filter(function(a){ return a.cl === cl; }).slice(0, 6).map(function(a){
      var vai = APP === "" ? "#/" + cl + "/" + a.t.toLowerCase() : B + "acao.html?t=" + a.t;
      return '<div class="row"><b><a href="' + vai + '">' + a.t + '</a></b><span>' + F.brl(a.p) + '</span><span class="pill ' + (a.c < 0 ? 'n' : '') + '">' + F.pct(a.c) + '</span></div>';
    }).join("");
  }
  function ir(r){ return APP === null ? "#" : APP + "#/" + r; }
  function a(href, texto, extra){ return '<a href="' + href + '"' + (extra || "") + '>' + texto + '</a>'; }
  function mega(cl, lista, cats, ferr){
    function alvo(x){
      if (/Comparador/.test(x)) return ir("comparador");
      if (/Agenda/.test(x)) return ir("agenda-dividendos");
      if (/teto/i.test(x)) return ir("calculadoras/preco-teto");
      if (/Simulador/.test(x)) return ir("calculadoras/dividendos");
      return ir("rastreador");
    }
    return '<div class="mega"><div class="lst">' + lista.map(function(x, i){ return a(ir(cl + (x === "Rankings" ? "/rankings" : "")), x, i === 0 ? ' class="on"' : ""); }).join("") + '</div>' +
      '<div><h5>Mais buscados</h5>' + linhas(cl) + '<a class="btn o" style="margin-top:14px;width:100%" href="' + ir(cl) + '">Ver todos</a></div>' +
      '<div class="cat"><h5>Categorias</h5>' + cats.map(function(c){ return a(ir(cl + "/rankings"), c); }).join("") + '</div>' +
      '<div class="ferr"><h5>Ferramentas</h5>' + ferr.map(function(c){ return a(alvo(c), c); }).join("") + '</div></div>';
  }
  var MENU = {
    mais: ["Mais", [["stocks","Stocks"],["bdrs","BDRs"],["criptomoedas","Criptomoedas"],["indices","Índices"],["commodities","Commodities"],["moedas","Moedas"],["renda-fixa","Renda fixa"],["tesouro-direto","Tesouro Direto"],["fundos","Fundos de investimento"],["reits","REITs"]]],
    ferr: ["Ferramentas", [["rastreador","Rastreador de ativos"],["comparador","Comparador"],["agenda-dividendos","Agenda de dividendos"],["radar-dividendos","Radar de dividendos"],["agenda-resultados","Agenda de resultados"],["fatos-relevantes","Fatos relevantes"],["small-caps","Small caps"],["ipos","Próximos IPOs"],["preco-alvo","Meu preço-alvo"],["carteiras-recomendadas","Carteiras recomendadas"],["calculadoras","Calculadoras"],["assistente","Assistente (breve)"]]],
    cart: ["Carteira", [["carteira","Resumo"],["carteira/rentabilidade","Rentabilidade"],["carteira/patrimonio","Patrimônio"],["carteira/lancamentos","Lançamentos"],["carteira/proventos","Proventos"],["carteira/rebalanceamento","Rebalanceamento"],["carteira/metas","Metas"],["carteira/imposto-de-renda","Imposto de renda"],["carteira/integracao-b3","Integração B3"],["carteira/favoritos","Favoritos"]]],
    apr: ["Aprender", [["iniciante","Guia do iniciante"],["cursos","Cursos"],["noticias","Notícias"],["artigos","Artigos"]]]
  };
  function lista(g){
    var m = MENU[g];
    return '<div class="mg s" data-g="' + g + '">' + a(ir(m[1][0][0]), m[0]) + '<div class="drop">' + m[1].map(function(i){ return a(ir(i[0]), i[1]); }).join("") + '</div></div>';
  }
  function classe(cl, nome, itens, cats, ferr){
    var href = APP === "" ? ir(cl) : HOME + "?aba=" + cl + "#comparar";
    return '<div class="mg" data-g="' + cl + '">' + a(href, nome, APP === "" ? "" : ' data-aba="' + cl + '"') + mega(cl, itens, cats, ferr) + '</div>';
  }
  var direita = APP === ""
    ? '<form class="bsc" id="bsc"><input id="q" placeholder="Pesquisar ativo" autocomplete="off" aria-label="Pesquisar ativo"></form>' +
      '<div class="cta"><div class="mg s conta"><a class="avt" href="#/planos" aria-label="Minha conta">ML</a><div class="drop dir">' + a("#/planos", "Planos") + a("#/mapa", "Mapa do site") + a(HOME, "Sair") + '</div></div></div>'
    : '<div class="cta"><a class="btn p" href="' + (APP === null ? B + "entrar.html" : APP) + '">Entrar</a></div>';
  var topo =
    '<div class="proto">' + (C.aviso || 'Site em construção · cotações e valores desta página são <b>exemplos</b>') + '</div>' +
    '<header class="top"><div class="w nav">' +
      '<a class="logo" href="' + HOME + '"><img src="' + B + 'assets/logo-claro.svg" alt="euanaliso"></a>' +
      '<nav id="menu">' +
        classe("acoes", "Ações", ["Todas as ações", "Setores", "Dividendos", "Small caps", "Rankings"], ["Maiores altas do mês", "Maiores pagadoras de dividendos", "Mais negociadas"], ["Comparador de ações", "Preço teto (Bazin e Graham)", "Calculadora de juros compostos"]) +
        classe("fiis", "FIIs", ["Todos os FIIs", "Papel", "Tijolo", "Fundos de fundos", "Rankings"], ["FIIs de papel", "FIIs de logística", "Maiores dividend yields"], ["Comparador de FIIs", "Agenda de rendimentos", "Simulador de renda mensal"]) +
        classe("etfs", "ETFs", ["Todos os ETFs", "ETFs nacionais", "ETFs americanos", "ETFs de renda fixa", "Rankings"], ["ETFs nacionais", "ETFs americanos", "Maiores altas em 12 meses"], ["Comparador de ETFs", "Taxas e liquidez", "Carteira com ETFs"]) +
        a(B + "mercado-hoje.html", "Mercado") +
        (APP === null
          ? a(HOME + "#ferramentas", "Ferramentas") + a(B + "entrar.html", "Carteira") + a(HOME + "#noticias", "Notícias")
          : lista("mais") + lista("ferr") + lista("cart") + lista("apr")) +
      '</nav>' + direita +
      '<button class="hamb" type="button" aria-label="Abrir menu" aria-expanded="false" aria-controls="menu"><i></i><i></i><i></i></button>' +
    '</div></header>';
  var rodape =
    '<footer><div class="w"><div class="cols">' +
      '<div><img src="' + B + 'assets/logo-escuro.svg" alt="euanaliso"><p style="max-width:300px;margin:0">Dados de mercado e ferramentas para quem investe por conta própria. O que importa para decidir.</p></div>' +
      '<div><h6>Mercado</h6><a href="#">Ações</a><a href="#">FIIs</a><a href="#">ETFs</a><a href="#">BDRs</a></div>' +
      '<div><h6>Ferramentas</h6><a href="#">Comparador</a><a href="#">Calculadoras</a><a href="#">Agenda de dividendos</a><a href="#">Carteira</a></div>' +
      '</div><div class="legal">O euanaliso é um site de dados e ferramentas. Todo o conteúdo é informativo e não constitui recomendação, oferta ou aconselhamento de investimento. ' +
    'Rentabilidade passada não garante resultados futuros. Nesta versão em construção, as cotações e os valores são exemplos; as notícias são da Agência Brasil. ' +
    'Cada investidor é responsável pelas suas decisões.</div></div></footer>';
  var t = document.getElementById("topo"), r = document.getElementById("rodape");
  if (t) t.innerHTML = topo;
  if (r) r.innerHTML = rodape;

  /* marca no menu onde a pessoa está (usado pela área interna) */
  window.EU_MARCAR = function(caminho){
    var s = String(caminho || "").split("/")[0], g = "";
    if (s === "acoes" || s === "fiis" || s === "etfs") g = s;
    else if (s === "calculadoras") g = "ferr";
    else Object.keys(MENU).forEach(function(k){ if (MENU[k][1].some(function(i){ return i[0].split("/")[0] === s; })) g = k; });
    [].forEach.call(document.querySelectorAll(".nav nav .mg"), function(m){ m.classList.toggle("aqui", m.getAttribute("data-g") === g); });
  };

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
      fechar(); if (document.activeElement) document.activeElement.blur();
    });
    document.addEventListener("keydown", function(e){ if (e.key === "Escape") fechar(); });
  }
  window.addEventListener("load", function(){ var k = /[?&]aba=(acoes|fiis|etfs)/.exec(location.search); if (k) aba(k[1]); });
})();
