/* cabeçalho e rodapé: o mesmo nas páginas do site e na área interna (no site de verdade vira componente do framework) */
(function(){
  var C = window.EU_CFG || { home: "index.html", app: "app/index.html", aviso: window.EU_AVISO }; /* paginas sem valores de exemplo trocam a faixa */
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
    var mais = '<div><h5>Mais buscados</h5>' + linhas(cl) + '<a class="btn o" style="margin-top:14px;width:100%" href="' + ir(cl) + '">Ver todos</a></div>';
    return '<div class="mega"><div class="lst">' + lista.map(function(x, i){ return a(ir(x[1]), x[0], i === 0 ? ' class="on"' : ""); }).join("") + '</div>' + mais +
      '<div class="cat"><h5>Categorias</h5>' + cats.map(function(x){ return a(ir(x[1]), x[0]); }).join("") + '</div>' +
      '<div class="ferr"><h5>Ferramentas</h5>' + ferr.map(function(x){ return a(ir(x[1]), x[0]); }).join("") + '</div></div>';
  }
  /* menu "Mercado": categorias à esquerda, blocos à direita. Rota que começa com "/" é página do site. */
  var IC = {
    ideias: "M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.3 1 2.2h5.2c0-.9.4-1.7 1-2.2A6 6 0 0 0 12 3z",
    acoes: "M4 19V5M4 19h16M7 15l4-4 3 3 5-6", fiis: "M4 21V5l8-2v18M12 9h8v12M7 9h2M7 13h2M7 17h2M15 13h2M15 17h2M3 21h18",
    stocks: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18",
    etfs: "M4 4h16v16H4zM4 10h16M10 10v10", bdrs: "M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7",
    criptomoedas: "M12 2l8.7 5v10L12 22l-8.7-5V7zM9 10h6M9 14h6", indices: "M3 17l6-6 4 4 8-8M15 7h6v6",
    commodities: "M6 3h12v18H6zM6 8h12M6 16h12", "renda-fixa": "M4 7h16v12H4zM4 11h16M8 15h3",
    "tesouro-direto": "M4 10l8-6 8 6M6 10v8M10 10v8M14 10v8M18 10v8M3 20h18", mais: "M8 7h12M8 12h12M8 17h12M4 7h.01M4 12h.01M4 17h.01"
  };
  function classeP(cl, cats, rank, ferr, bus){
    var s = [];
    if (cats.length) s.push(["Categorias", cats.map(function(x){ return [x[0], cl + "/" + x[1]]; })]);
    s.push(["Rankings", rank.map(function(x){ return [x[0], cl + "/rankings/" + x[1]]; }).concat([["Todos os rankings", cl + "/rankings"]])]);
    s.push(["Ferramentas", ferr]);
    s.push(["Mais buscados", bus.map(function(x){ return [x, cl + "/" + x.toLowerCase()]; }).concat([["Ver todos", cl]])]);
    return s;
  }
  function lst(base, itens){ return itens.map(function(x){ return [x[0], base + x[1]]; }); }
  var PAINEIS = [
    ["ideias", "Ideias", "", [
      ["Dividendos", [["Agenda de dividendos","agenda-dividendos"],["Radar de dividendos","radar-dividendos"],["Ações que mais pagam dividendos","acoes/rankings/maiores-dividend-yield"],["FIIs que mais pagam dividendos","fiis/rankings/maior-dividend-yield"],["Calculadora de dividendos","calculadoras/dividendos"]]],
      ["Encontre oportunidades", [["Rankings","acoes/rankings"],["Rastreador de ativos","rastreador"],["Comparador de ativos","comparador"],["Carteiras recomendadas","carteiras-recomendadas"],["Renda fixa","renda-fixa"],["Últimos resultados","agenda-resultados"]]],
      ["Aprendizagem", [["Guia do iniciante","iniciante"],["Calculadora do 1º milhão","calculadoras/primeiro-milhao"],["Reserva de emergência","calculadoras/reserva-emergencia"],["Glossário","/glossario.html"],["Cursos","cursos"],["Artigos","artigos"]]],
      ["Ativos mais buscados", [["Ações mais buscadas","acoes"],["FIIs mais buscados","fiis/rankings/mais-buscados"],["BDRs mais buscados","bdrs"],["Stocks mais buscadas","stocks"],["ETFs mais buscados","etfs"],["Criptomoedas mais buscadas","criptomoedas"]]]
    ]],
    ["acoes", "Ações", "acoes", classeP("acoes",
      [["Financeiro","setores/financeiro"],["Energia elétrica","setores/energia-eletrica"],["Saúde","setores/saude"],["Materiais básicos","setores/materiais-basicos"]],
      [["Maiores dividendos","maiores-dividend-yield"],["Maior valor de mercado","maiores-valor-de-mercado"],["Maiores altas do dia","maiores-altas"],["Maiores lucros","maiores-lucros"],["Maiores receitas","maiores-receitas"],["Nunca tiveram prejuízo","nunca-tiveram-prejuizo"]],
      [["Rastreador de ações","rastreador?c=acoes"],["Comparador de ações","comparador?c=acoes"],["Agenda de resultados","agenda-resultados"],["Fatos relevantes","fatos-relevantes?c=acoes"],["Small caps","small-caps"],["Próximos IPOs","ipos"],["Basileia dos bancos","acoes/indice-basileia"]],
      ["PETR4","ITUB4","VALE3","ABEV3","WEGE3"])],
    ["fiis", "Fundos imobiliários", "fiis", classeP("fiis",
      [["Tijolo","tipos/tijolo"],["Papel","tipos/papel"],["Logístico","segmento/logistico"],["Híbrido","segmento/hibrido"],["Fiagros","tipos/fiagros"],["Fundos de fundos","tipos/fundos-de-fundos"]],
      [["Maiores dividendos","maior-dividend-yield"],["Mais buscados","mais-buscados"],["Maior valor patrimonial","maior-valor-patrimonial"],["Maior liquidez","maior-liquidez"]],
      [["Rastreador de FIIs","rastreador?c=fiis"],["Comparador de FIIs","comparador?c=fiis"],["Agenda de rendimentos","agenda-dividendos?c=fiis"],["Fatos relevantes","fatos-relevantes?c=fiis"]],
      ["KNCR11","HGLG11","BTLG11","KNIP11","XPML11"])],
    ["stocks", "Stocks", "stocks", classeP("stocks",
      [["Financeiro","setores/financeiro"],["Energia","setores/energia"],["Tecnologia","setores/tecnologia"],["Saúde","setores/saude"]],
      [["Maiores dividendos","maiores-dividend-yield"],["Maior valor de mercado","maiores-valor-de-mercado"],["Maiores margens líquidas","maiores-margens-liquidas"]],
      [["Rastreador de stocks","rastreador?c=stocks"],["Comparador de stocks","comparador?c=stocks"],["Agenda de dividendos","agenda-dividendos?c=stocks"],["REITs","reits"]],
      ["AAPL","MSFT","GOOGL","NVDA","AMZN"])],
    ["etfs", "ETFs", "etfs", classeP("etfs",
      [["ETFs nacionais","categoria/nacionais"],["ETFs americanos","categoria/americanos"],["ETFs irlandeses","categoria/irlandeses"],["ETFs de renda fixa","categoria/renda-fixa"]],
      [["Maior capitalização","maior-capitalizacao"],["Maiores altas em 24 meses","maiores-altas-24-meses"],["Maiores altas em 30 dias","maiores-altas-30-dias"]],
      [["Comparador de ETFs","comparador?c=etfs"],["Agenda de dividendos","agenda-dividendos?c=etfs"],["Radar de dividendos","radar-dividendos?c=etfs"]],
      ["IVVB11","BOVA11","GOLD11","NASD11","DIVO11"])],
    ["bdrs", "BDRs", "bdrs", classeP("bdrs",
      [["Financeiro","setores/financeiro"],["Energia","setores/energia"],["Tecnologia","setores/tecnologia"],["Saúde","setores/saude"]],
      [["Maiores dividendos","maiores-dividend-yield"],["Maior valor de mercado","maiores-valor-de-mercado"],["Margem líquida","maiores-margens-liquidas"]],
      [["Rastreador de BDRs","rastreador?c=bdrs"],["Comparador de BDRs","comparador?c=bdrs"],["Agenda de dividendos","agenda-dividendos?c=bdrs"]],
      ["AAPL34","MSFT34","GOGL34","NVDC34","AMZO34"])],
    ["criptomoedas", "Criptomoedas", "criptomoedas", classeP("criptomoedas", [],
      [["Maior capitalização","maior-capitalizacao"],["Maiores altas em 24 horas","maiores-altas-24h"],["Maiores altas em 30 dias","maiores-altas-30d"],["Maiores altas em 12 meses","maiores-altas-12m"],["Mais negociadas hoje","mais-negociadas-24h"]],
      [["Conversor de criptomoedas","criptomoedas/conversor"],["Meu preço-alvo","preco-alvo"]],
      ["BTC","ETH","BNB","XRP","SOL"])],
    ["indices", "Índices", "indices", [
      ["Bolsa", lst("indices/", [["Ibovespa","ibov"],["IFIX","ifix"],["SMLL","smll"],["IDIV","idiv"],["S&P 500","spx"],["Nasdaq 100","nasdaq-100"]])],
      ["Juros e inflação", lst("indices/", [["Selic","selic"],["CDI","cdi"],["IPCA","ipca"]])],
      ["Múltiplos", lst("indices/", [["P/L do Ibovespa","pl-ibovespa"],["P/L do S&P 500","pl-spx"]])]
    ]],
    ["commodities", "Commodities", "commodities", [
      ["Energia e metais", lst("commodities/", [["Petróleo Brent","petroleo-brent"],["Petróleo WTI","petroleo-wti"],["Ouro","ouro"],["Prata","prata"],["Minério de ferro","minerio-de-ferro"],["Cobre","cobre"],["Alumínio","aluminio"]])],
      ["Agrícolas", lst("commodities/", [["Milho","milho"],["Café","cafe"],["Açúcar","acucar"]])]
    ]],
    ["renda-fixa", "Renda fixa", "renda-fixa", [
      ["Renda fixa", [["Títulos de renda fixa","renda-fixa"],["CDB ou LCI e LCA","calculadoras/cdb-lci"],["Juros compostos","calculadoras/juros-compostos"]]]
    ]],
    ["tesouro-direto", "Tesouro Direto", "tesouro-direto", [
      ["Tesouro Direto", [["Todos os títulos","tesouro-direto"],["Selic hoje","indices/selic"],["IPCA","indices/ipca"],["Reserva de emergência","calculadoras/reserva-emergencia"]]]
    ]],
    ["mais", "Mais", "moedas", [
      ["Moedas", lst("moedas/", [["Dólar","dolar"],["Euro","euro"],["Libra esterlina","libra"],["Yuan chinês","yuan"],["Franco suíço","franco-suico"]]).concat([["Todas as moedas","moedas"]])],
      ["Outros mercados", [["Mercado hoje","/mercado-hoje.html"],["Fundos de investimento","fundos"],["REITs","reits"],["Próximos IPOs","ipos"],["Notícias","noticias"]]]
    ]]
  ];
  var FERR = [
    ["Análise", [["Rastreador de ativos","rastreador"],["Comparador","comparador"],["Rankings","acoes/rankings"],["Meu preço-alvo","preco-alvo"],["Carteiras recomendadas","carteiras-recomendadas"]]],
    ["Proventos e datas", [["Agenda de dividendos","agenda-dividendos"],["Radar de dividendos","radar-dividendos"],["Agenda de resultados","agenda-resultados"],["Fatos relevantes","fatos-relevantes"],["Small caps","small-caps"],["Próximos IPOs","ipos"]]],
    ["Calculadoras", [["Juros compostos","calculadoras/juros-compostos"],["Primeiro milhão","calculadoras/primeiro-milhao"],["Reserva de emergência","calculadoras/reserva-emergencia"],["Viver de renda","calculadoras/viver-de-renda"],["CDB ou LCI e LCA","calculadoras/cdb-lci"],["Preço teto","calculadoras/preco-teto"],["Imposto de renda","calculadoras/imposto-de-renda"],["Todas as calculadoras","calculadoras"]]]
  ];
  var CART = [["carteira","Resumo"],["carteira/rentabilidade","Rentabilidade"],["carteira/patrimonio","Patrimônio"],["carteira/lancamentos","Lançamentos"],["carteira/proventos","Proventos"],["carteira/rebalanceamento","Rebalanceamento"],["carteira/metas","Metas"],["carteira/imposto-de-renda","Imposto de renda"],["carteira/integracao-b3","Integração B3"],["carteira/favoritos","Favoritos"]];
  function vai(r){ return r.charAt(0) === "/" ? B + r.slice(1) : ir(r); }
  function bloco(s){ return '<div class="bl"><h5>' + s[0] + '</h5>' + s[1].map(function(i){ return a(vai(i[1]), i[0]); }).join("") + '</div>'; }
  function seta(p){ return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + p + '"/></svg>'; }
  function grande(){
    return '<div class="mg" data-g="mercado">' + a(B + "mercado-hoje.html", "Mercado") + '<div class="mega mm">' +
      '<div class="lst">' + PAINEIS.map(function(p, i){ return a(p[2] ? ir(p[2]) : B + "mercado-hoje.html", seta(IC[p[0]]) + p[1], ' data-p="' + p[0] + '"' + (i ? "" : ' class="on"')); }).join("") + '</div>' +
      PAINEIS.map(function(p, i){ return '<div class="pn n' + Math.min(p[3].length, 4) + (i ? "" : " on") + '" data-p="' + p[0] + '">' + p[3].map(bloco).join("") + '</div>'; }).join("") +
    '</div></div>';
  }
  function ferramentas(){ return '<div class="mg" data-g="ferr">' + a(ir("rastreador"), "Ferramentas") + '<div class="mega fm">' + FERR.map(bloco).join("") + '</div></div>'; }
  function carteira(){ return '<div class="mg s" data-g="cart">' + a(ir("carteira"), "Carteira") + '<div class="drop dir">' + CART.map(function(i){ return a(ir(i[0]), i[1]); }).join("") + '</div></div>'; }
  function classe(cl, nome, itens, cats, ferr){
    var href = APP === "" ? ir(cl) : HOME + "?aba=" + cl + "#comparar";
    return '<div class="mg" data-g="' + cl + '">' + a(href, nome, APP === "" ? "" : ' data-aba="' + cl + '"') + mega(cl, itens, cats, ferr) + '</div>';
  }
  var direita = APP === ""
    ? '<form class="bsc" id="bsc"><input id="q" placeholder="Código ou nome" autocomplete="off" aria-label="Pesquisar ativo"></form>' +
      '<div class="cta"><a class="btn p" href="' + B + 'entrar.html">Entrar</a></div>'
    : '<div class="cta"><a class="btn p" href="' + (APP === null ? B + "entrar.html" : APP) + '">Entrar</a></div>';
  var topo =
    '<div class="proto">' + (C.aviso || 'Site em construção · cotações e valores desta página são <b>exemplos</b>') + '</div>' +
    '<header class="top"><div class="w nav">' +
      '<a class="logo" href="' + HOME + '"><img src="' + B + 'assets/logo-claro.svg" alt="euanaliso"></a>' +
      '<nav id="menu">' +
        grande() +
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
        ferramentas() + a(ir("noticias"), "Notícias") + carteira() +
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
    var s = String(caminho || "").split("?")[0].split("/")[0], g = "";
    if (s === "acoes" || s === "fiis" || s === "etfs") g = s;
    else if (s === "carteira") g = "cart";
    else if (/^(calculadoras|rastreador|comparador|agenda-dividendos|radar-dividendos|agenda-resultados|fatos-relevantes|small-caps|ipos|preco-alvo|carteiras-recomendadas)$/.test(s)) g = "ferr";
    else if (s && PAINEIS.some(function(p){ return p[0] === s || p[2] === s || (p[0] === "mais" && /^(moedas|fundos|reits)$/.test(s)); })) g = "mercado";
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

  /* menu Mercado: a categoria sob o mouse (ou com o foco) mostra o painel dela */
  [].forEach.call(t ? t.querySelectorAll(".mm .lst a") : [], function(x){
    function abrir(){
      var k = x.getAttribute("data-p");
      [].forEach.call(x.parentNode.parentNode.querySelectorAll("[data-p]"), function(e){ e.classList.toggle("on", e.getAttribute("data-p") === k); });
    }
    x.addEventListener("mouseenter", abrir); x.addEventListener("focus", abrir);
  });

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
