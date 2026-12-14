/* cabeçalho e rodapé: o mesmo nas páginas do site e na área interna (no site de verdade vira componente do framework) */
(function(){
  var C = { home: "index.html", app: null, aviso: window.EU_AVISO }; /* paginas sem valores de exemplo trocam a faixa */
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
    var mais = '<div><h5>Mais buscados</h5>' + linhas(cl) + '<a class="btn o" style="margin-top:14px;width:100%" href="' + (APP === null ? HOME + "?aba=" + cl + "#comparar" : ir(cl)) + '">Ver todos</a></div>';
    /* no site publicado a área interna não existe: só mostra o que abre de verdade */
    if (APP === null) return '<div class="mega pub">' + mais + '<div class="ferr"><h5>No site</h5>' + a(HOME + "?aba=" + cl + "#comparar", "Comparar lado a lado") + a(B + "calculadoras.html", "Calculadoras") + a(HOME + "#ferramentas", "Ferramentas") + a(HOME + "#noticias", "Notícias") + '</div></div>';
    return '<div class="mega"><div class="lst">' + lista.map(function(x, i){ return a(ir(x[1]), x[0], i === 0 ? ' class="on"' : ""); }).join("") + '</div>' + mais +
      '<div class="cat"><h5>Categorias</h5>' + cats.map(function(x){ return a(ir(x[1]), x[0]); }).join("") + '</div>' +
      '<div class="ferr"><h5>Ferramentas</h5>' + ferr.map(function(x){ return a(ir(x[1]), x[0]); }).join("") + '</div></div>';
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
    ? '<form class="bsc" id="bsc"><input id="q" placeholder="Código ou nome" autocomplete="off" aria-label="Pesquisar ativo"></form>' +
      '<div class="cta"><div class="mg s conta"><a class="avt" href="#/planos" aria-label="Minha conta">ML</a><div class="drop dir">' + a("#/planos", "Planos") + a("#/mapa", "Mapa do site") + a(HOME, "Sair") + '</div></div></div>'
    : '<div class="cta"><a class="btn p" href="' + (APP === null ? B + "entrar.html" : APP) + '">Entrar</a></div>';
  var topo =
    '<div class="proto">' + (C.aviso || 'Site em construção · cotações e valores desta página são <b>exemplos</b>') + '</div>' +
    '<header class="top"><div class="w nav">' +
      '<a class="logo" href="' + HOME + '"><img src="' + B + 'assets/logo-claro.svg" alt="euanaliso"></a>' +
      '<nav id="menu">' +
        classe("acoes", "Ações",
          [["Todas as ações","acoes"],["Setores","acoes/setores/financeiro"],["Dividendos","acoes/rankings/maiores-dividend-yield"],["Small caps","small-caps"],["Rankings","acoes/rankings"]],
          [["Maiores altas do dia","acoes/rankings/maiores-altas"],["Maiores pagadoras de dividendos","acoes/rankings/maiores-dividend-yield"],["Maiores valores de mercado","acoes/rankings/maiores-valor-de-mercado"]],
          [["Comparador de ações","comparador?c=acoes"],["Rastreador de ações","rastreador?c=acoes"],["Preço teto (Bazin e Graham)","calculadoras/preco-teto"],["Calculadora de juros compostos","calculadoras/juros-compostos"]]) +
        classe("fiis", "FIIs",
          [["Todos os FIIs","fiis"],["Papel","fiis/tipos/papel"],["Tijolo","fiis/tipos/tijolo"],["Fundos de fundos","fiis/tipos/fundos-de-fundos"],["Rankings","fiis/rankings"]],
          [["FIIs de papel","fiis/tipos/papel"],["FIIs de logística","fiis/segmento/logistico"],["Maiores dividend yields","fiis/rankings/maior-dividend-yield"]],
          [["Comparador de FIIs","comparador?c=fiis"],["Rastreador de FIIs","rastreador?c=fiis"],["Agenda de rendimentos","agenda-dividendos?c=fiis"],["Simulador de renda mensal","calculadoras/dividendos"]]) +
        classe("etfs", "ETFs",
          [["Todos os ETFs","etfs"],["ETFs nacionais","etfs/categoria/nacionais"],["ETFs americanos","etfs/categoria/americanos"],["ETFs de renda fixa","etfs/categoria/renda-fixa"],["Rankings","etfs/rankings"]],
          [["Maior patrimônio","etfs/rankings/maior-capitalizacao"],["Maiores altas em 30 dias","etfs/rankings/maiores-altas-30-dias"],["Maiores altas em 24 meses","etfs/rankings/maiores-altas-24-meses"]],
          [["Comparador de ETFs","comparador?c=etfs"],["Agenda de dividendos","agenda-dividendos?c=etfs"],["Carteira com ETFs","carteira"]]) +
        a(B + "mercado-hoje.html", "Mercado") +
        (APP === null
          ? a(B + "calculadoras.html", "Calculadoras") + a(B + "entrar.html", "Carteira") + a(HOME + "#noticias", "Notícias")
          : lista("mais") + lista("ferr") + lista("cart") + lista("apr")) +
      '</nav>' + direita +
      '<button class="hamb" type="button" aria-label="Abrir menu" aria-expanded="false" aria-controls="menu"><i></i><i></i><i></i></button>' +
    '</div></header>';
  window.EU_APP = APP;
  /* rodapé: no site publicado só entra o que abre de verdade */
  function col(l){ return l.map(function(x){ return a(x[1], x[0]); }).join(""); }
  function classeF(cl){ return APP === null ? HOME + "?aba=" + cl + "#comparar" : ir(cl); }
  var rodape =
    '<footer><div class="w"><div class="cols">' +
      '<div><img src="' + B + 'assets/logo-escuro.svg" alt="euanaliso"><p style="max-width:300px;margin:0">Dados de mercado e ferramentas para quem investe por conta própria. O que importa para decidir.</p></div>' +
      '<div><h6>Mercado</h6>' + col([["Ações", classeF("acoes")], ["FIIs", classeF("fiis")], ["ETFs", classeF("etfs")], APP === null ? ["Mercado hoje", B + "mercado-hoje.html"] : ["BDRs", ir("bdrs")]]) + '</div>' +
      '<div><h6>Ferramentas</h6>' + col(APP === null ? [["Calculadoras", B + "calculadoras.html"], ["Glossário", B + "glossario.html"], ["Comparar", HOME + "#comparar"], ["Ferramentas", HOME + "#ferramentas"], ["Notícias", HOME + "#noticias"]] : [["Comparador", ir("comparador")], ["Calculadoras", ir("calculadoras")], ["Agenda de dividendos", ir("agenda-dividendos")], ["Carteira", ir("carteira")]]) + '</div>' +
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

  /* menus do computador: não fecham se o mouse escorregar por um instante, e fecham ao escolher um item */
  var mgs = t ? [].slice.call(t.querySelectorAll(".nav .mg")) : [], espera;
  function soltar(){ mgs.forEach(function(x){ x.classList.remove("ab"); }); }
  mgs.forEach(function(m){
    m.addEventListener("mouseenter", function(){ clearTimeout(espera); soltar(); m.classList.add("ab"); });
    m.addEventListener("mouseleave", function(){ m.classList.remove("fechado"); clearTimeout(espera); espera = setTimeout(soltar, 250); });
    m.addEventListener("click", function(e){ if (!e.target.closest("a") || window.innerWidth <= 1080) return; soltar(); m.classList.add("fechado"); if (document.activeElement) document.activeElement.blur(); });
    m.addEventListener("focusin", function(){ m.classList.remove("fechado"); });
  });
  document.addEventListener("keydown", function(e){ if (e.key !== "Escape") return; soltar(); if (document.activeElement) document.activeElement.blur(); });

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
