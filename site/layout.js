/* página larga é o padrão (vale de 1280px para cima); ?largo=0 desliga na aba, ?largo=1 volta a ligar */
(function(){ var d = document.documentElement; try { var m = /[?&]largo=([01])/.exec(location.search); if (m) sessionStorage.setItem('eu_largo', m[1]); if (sessionStorage.getItem('eu_largo') !== '0') d.classList.add('largo'); } catch(e){ d.classList.add('largo'); } })();
/* página larga: os setores saem do quadro do gráfico e viram a 4ª coluna de baixo */
(function(){ try { if (!document.documentElement.classList.contains('largo')) return; var s=document.getElementById('setores'), t=document.querySelector('.tres.solto'); if (!s||!t||s.parentNode.className==='col-set') return; var d=document.createElement('div'); d.className='col-set'; d.innerHTML='<div class="cab"><h3>Índices setoriais</h3></div>'; d.appendChild(s); t.appendChild(d); } catch(e){} })();
/* cabeçalho e rodapé: o mesmo nas páginas do site e na área interna (no site de verdade vira componente do framework) */
(function(){
  /* escape de HTML: a única função do site (inclui aspas simples); as demais telas usam window.EU_ESC */
  if (!window.EU_ESC) window.EU_ESC = function(x){ return String(x == null ? "" : x).replace(/[&<>"']/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };
  var C = window.EU_CFG || { home: "index.html", app: "app/index.html", aviso: window.EU_AVISO }; /* paginas sem valores de exemplo trocam a faixa */
  /* a tela do visitante nao mostra fornecedor de dados nem hora de coleta */
  if (C.aviso && /brapi|coletad/i.test(C.aviso)) C.aviso = "Site em construção";
  var B = C.base || "", APP = C.app, HOME = B + C.home;
  var E = window.EX, F = window.fmt;
  function ir(r){ return APP === null ? "#" : APP + "#/" + r; }
  function a(href, texto, extra){ return '<a href="' + href + '"' + (extra || "") + '>' + texto + '</a>'; }
  var TOP = {
    acoes: ["PETR4","ITUB4","VALE3","ABEV3","BPAC11","WEGE3","BBAS3","ITSA4","AXIA3","VIVT3"],
    fiis: ["KNCR11","HGLG11","BTLG11","KNIP11","XPML11","TRXF11","XPLG11","MXRF11","KNRI11","VISC11"],
    stocks: ["AAPL","MSFT","GOOGL","NVDA","AMZN","TSM","META","TSLA","JPM","KO"],
    etfs: ["IVVB11","GOLD11","BOVA11","NASD11","WRLD11","DIVO11","HASH11","SPYI11","LFTB11","SPXB11"],
    bdrs: ["AAPL34","MSFT34","GOGL34","NVDC34","AMZO34","TSMC34","M1TA34","TSLA34","JPMC34","COCA34"],
    criptomoedas: ["BTC","USDT","ETH","USDC","BNB","XRP","SOL","TRX","ADA","DOGE"]
  };
  function preco(cl, v){ return cl === "stocks" ? F.brl(v).replace("R$", "US$") : F.brl(v); }
  function linhas(cl){
    var dados = (window.BRAPI || {})[cl === "acoes" ? "ativos" : cl] || {};
    return TOP[cl].map(function(t){
      var o = dados[t] || {};
      return '<a class="row" data-cl="' + cl + '" data-t="' + t + '" href="' + ir(cl + "/" + t.toLowerCase()) + '"><b>' + (window.logo ? window.logo(t, "p") : "") + t + '</b><span class="pr">' + (o.p > 0 ? preco(cl, o.p) : "—") + '</span>' +
        (o.d == null ? '<span class="vr"></span>' : '<span class="vr pill ' + (o.d < 0 ? 'n' : '') + '">' + F.pct(o.d) + '</span>') + '</a>';
    }).join("");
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
  var IF = {
    carteira: "M3 7h18v12H3zM3 7l2-3h12l2 3M16 13h2", rankings: "M12 3l2.5 5 5.5.8-4 3.9 1 5.5-5-2.6-5 2.6 1-5.5-4-3.9 5.5-.8z",
    "preco-alvo": "M12 3a9 9 0 1 0 9 9M12 8a4 4 0 1 0 4 4M12 12l8-8", rastreador: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4",
    "agenda-dividendos": "M4 6h16v14H4zM4 10h16M8 3v5M16 3v5", "radar-dividendos": "M12 12l6-6M12 3a9 9 0 1 0 9 9M12 7a5 5 0 1 0 5 5",
    "carteiras-recomendadas": "M6 3h12v18l-6-4-6 4z", comparador: "M7 7h13l-4-4M17 17H4l4 4",
    "agenda-resultados": "M4 6h16v14H4zM4 10h16M9 15l2 2 4-4", "fatos-relevantes": "M6 3h9l4 4v14H6zM9 12h7M9 16h7",
    "small-caps": "M4 20V10M10 20V6M16 20v-8M3 20h18", ipos: "M12 20V6M6 12l6-6 6 6M5 4h14",
    calculadoras: "M6 3h12v18H6zM9 7h6M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01",
    reits: "M4 21V5l8-2v18M12 9h8v12M7 9h2M7 13h2", conversor: "M4 8h13l-3-3M20 16H7l3 3"
  };
  function classeP(cl, nome, tit, cats, rank, extra){
    var base = [["Gerenciador de carteira","carteira"],["Rankings", cl + "/rankings"],["Meu preço-alvo","preco-alvo"]];
    return { cl: cl, nome: nome, tit: tit,
      cats: cats.map(function(x){ return [x[0], cl + "/" + x[1]]; }),
      rank: rank.map(function(x){ return [x[0], cl + "/rankings/" + x[1]]; }),
      ferr: base.concat(extra) };
  }
  function lst(base, itens){ return itens.map(function(x){ return [x[0], base + x[1]]; }); }
  var PAINEIS = [
    ["ideias", "Ideias", "", [
      ["Dividendos", [["Agenda de dividendos","agenda-dividendos"],["Radar de dividendos","radar-dividendos"],["Ações que mais pagam dividendos","acoes/rankings/maiores-dividend-yield"],["FIIs que mais pagam dividendos","fiis/rankings/maior-dividend-yield"],["Calculadora de dividendos","calculadoras/dividendos"]]],
      ["Encontre oportunidades", [["Rankings","acoes/rankings"],["Rastreador de ativos","rastreador"],["Comparador de ativos","comparador"],["Carteiras recomendadas","carteiras-recomendadas"],["Renda fixa","renda-fixa"],["Últimos resultados","agenda-resultados"]]],
      ["Aprendizagem", [["Guia do iniciante","iniciante"],["Calculadora do 1º milhão","calculadoras/primeiro-milhao"],["Reserva de emergência","calculadoras/reserva-emergencia"],["Glossário","/glossario.html"],["Cursos","cursos"],["Artigos","artigos"]]],
      ["Ativos mais buscados", [["Ações mais buscadas","acoes"],["FIIs mais buscados","fiis/rankings/mais-buscados"],["BDRs mais buscados","bdrs"],["Stocks mais buscadas","stocks"],["ETFs mais buscados","etfs"],["Criptomoedas mais buscadas","criptomoedas"]]]
    ]],
    ["acoes", "Ações", "acoes", classeP("acoes", "Ações", "Setores",
      [["Financeiro","setores/financeiro"],["Energia elétrica","setores/energia-eletrica"],["Saúde","setores/saude"],["Materiais básicos","setores/materiais-basicos"]],
      [["Maiores dividendos","maiores-dividend-yield"],["Maior valor de mercado","maiores-valor-de-mercado"],["Maiores altas do dia","maiores-altas"],["Maiores lucros","maiores-lucros"],["Maiores receitas","maiores-receitas"],["Nunca tiveram prejuízo","nunca-tiveram-prejuizo"]],
      [["Rastreador de ativos","rastreador?c=acoes"],["Agenda de dividendos","agenda-dividendos?c=acoes"],["Radar de dividendos","radar-dividendos?c=acoes"],["Carteiras recomendadas","carteiras-recomendadas"],["Comparador de ações","comparador?c=acoes"],["Agenda de resultados","agenda-resultados"],["Fatos relevantes","fatos-relevantes?c=acoes"],["Listas de small caps","small-caps"],["Próximos IPOs","ipos"],["Preço teto (Bazin)","calculadoras/preco-teto"],["Basileia dos bancos","acoes/indice-basileia"]])],
    ["fiis", "Fundos imobiliários", "fiis", classeP("fiis", "FIIs", "Tipos e segmentos",
      [["Tijolo","tipos/tijolo"],["Papel","tipos/papel"],["Logístico","segmento/logistico"],["Híbrido","segmento/hibrido"],["Fiagros","tipos/fiagros"],["Fundos de fundos","tipos/fundos-de-fundos"]],
      [["Maiores dividendos","maior-dividend-yield"],["Mais buscados","mais-buscados"],["Maior valor patrimonial","maior-valor-patrimonial"],["Maior liquidez","maior-liquidez"]],
      [["Rastreador de FIIs","rastreador?c=fiis"],["Agenda de dividendos","agenda-dividendos?c=fiis"],["Carteiras recomendadas","carteiras-recomendadas"],["Comparador de FIIs","comparador?c=fiis"],["Fatos relevantes","fatos-relevantes?c=fiis"],["Calculadora de dividendos","calculadoras/dividendos"]])],
    ["stocks", "Stocks", "stocks", classeP("stocks", "Stocks", "Setores",
      [["Tecnologia","setores/tecnologia"],["Financeiro","setores/financeiro"],["Saúde","setores/saude"],["Consumo","setores/consumo"],["Indústria","setores/industria"],["Energia","setores/energia"]],
      [["Maiores dividendos","maiores-dividend-yield"],["Maior valor de mercado","maiores-valor-de-mercado"],["Maiores altas em 12 meses","maiores-altas-12m"],["Maiores lucros","maiores-lucros"],["Maiores receitas","maiores-receitas"],["Maiores margens líquidas","maiores-margens-liquidas"]],
      [["Rastreador de stocks","rastreador?c=stocks"],["Agenda de dividendos","agenda-dividendos?c=stocks"],["Radar de dividendos","radar-dividendos?c=stocks"],["Comparador de stocks","comparador?c=stocks"],["REITs","reits"]])],
    ["etfs", "ETFs", "etfs", classeP("etfs", "ETFs", "Categorias",
      [["ETFs nacionais","categoria/nacionais"],["ETFs americanos","categoria/americanos"],["ETFs irlandeses","categoria/irlandeses"],["ETFs de renda fixa","categoria/renda-fixa"]],
      [["Maior capitalização","maior-capitalizacao"],["Maiores altas em 24 meses","maiores-altas-24-meses"],["Maiores altas em 30 dias","maiores-altas-30-dias"]],
      [["Agenda de dividendos","agenda-dividendos?c=etfs"],["Radar de dividendos","radar-dividendos?c=etfs"],["Comparador de ETFs","comparador?c=etfs"]])],
    ["bdrs", "BDRs", "bdrs", classeP("bdrs", "BDRs", "Setores",
      [["Financeiro","setores/financeiro"],["Energia","setores/energia"],["Tecnologia","setores/tecnologia"],["Saúde","setores/saude"]],
      [["Maiores dividendos","maiores-dividend-yield"],["Maior valor de mercado","maiores-valor-de-mercado"],["Margem líquida","maiores-margens-liquidas"]],
      [["Rastreador de BDRs","rastreador?c=bdrs"],["Agenda de dividendos","agenda-dividendos?c=bdrs"],["Comparador de BDRs","comparador?c=bdrs"]])],
    ["criptomoedas", "Criptomoedas", "criptomoedas", classeP("criptomoedas", "Criptomoedas", "",  [],
      [["Maior capitalização","maior-capitalizacao"],["Maiores altas em 24 horas","maiores-altas-24h"],["Maiores altas em 30 dias","maiores-altas-30d"],["Maiores altas em 12 meses","maiores-altas-12m"],["Mais negociadas hoje","mais-negociadas-24h"]],
      [["Conversor de criptomoedas","criptomoedas/conversor"]])],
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
      ["Outros mercados", [["Mercado","/index.html#mercado"],["Fundos de investimento","fundos"],["REITs","reits"],["Próximos IPOs","ipos"],["Notícias","noticias"]]]
    ]]
  ];
  /* menu "Ferramentas": seis atalhos em cima e quatro colunas de listas embaixo */
  var IM = {
    moeda: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM15 9.5C14.5 8.6 13.4 8 12 8c-1.7 0-2.8.8-2.8 2s1.1 1.6 2.8 2 2.9.8 2.9 2.1S13.7 16 12 16c-1.4 0-2.6-.6-3-1.6M12 6v2M12 16v2",
    ouro: "M2 19l2-6h6l2 6zM12 19l2-6h6l2 6zM7 11l2-6h6l2 6z",
    pct: "M19 5L5 19M7.5 5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM16.5 14a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z",
    trofeu: "M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 14v4M8 21h8",
    balanca: "M12 4v16M7 20h10M4 7h16M6 7l-3 6a3 3 0 0 0 6 0zM18 7l-3 6a3 3 0 0 0 6 0z",
    pilha: "M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3",
    barras: "M4 20h16M6 20v-6M11 20V9M16 20V4",
    curva: "M4 19c8 0 13-4 15-13M14 6h5v5",
    bandeira: "M5 21V4h12l-2 4 2 4H5",
    escudo: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z",
    casa: "M4 11l8-7 8 7M6 10v10h12V10M10 20v-6h4v6",
    teto: "M4 4h16M12 21V9M7 14l5-5 5 5",
    recibo: "M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6",
    grade: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
    altas: "M3 17l6-6 4 4 8-8M15 7h6v6"
  };
  var DEST = [
    ["rastreador", "Rastreador de ativos", "Filtre por preço, DY e mais", IF.rastreador],
    ["comparador", "Comparador", "Ativos lado a lado", IF.comparador],
    ["agenda-dividendos", "Agenda de dividendos", "Datas e pagamentos", IF["agenda-dividendos"]],
    ["acoes/rankings", "Rankings", "Listas de ações prontas", IF.rankings],
    ["calculadoras", "Calculadoras", "Juros, renda e reserva", IF.calculadoras],
    ["carteira", "Minha carteira", "Resultado e proventos", IF.carteira]
  ];
  var BREVE = "<em>Em breve</em>";
  var FERR = [
    [["Dividendos", [["Agenda de dividendos","agenda-dividendos",IF["agenda-dividendos"]],["Radar de dividendos","radar-dividendos",IF["radar-dividendos"]],["Ações que mais pagam","acoes/rankings/maiores-dividend-yield",IM.pct],["FIIs que mais pagam","fiis/rankings/maior-dividend-yield",IF.reits],["Calculadora de dividendos","calculadoras/dividendos",IM.pilha]]],
     ["Acompanhar", [["Meu preço-alvo","preco-alvo",IF["preco-alvo"]],["Fatos relevantes","fatos-relevantes",IF["fatos-relevantes"]],["Agenda de resultados","agenda-resultados",IF["agenda-resultados"]],["Carteiras recomendadas","carteiras-recomendadas",IF["carteiras-recomendadas"],BREVE],["Próximos IPOs","ipos",IF.ipos,BREVE]]]],
    [["Listas prontas", [["Nunca tiveram prejuízo","acoes/rankings/nunca-tiveram-prejuizo",IM.trofeu],["Conta de Graham","acoes/rankings/mais-baratas-graham",IM.balanca],["Conta de Bazin","acoes/rankings/mais-baratas-bazin",IM.teto],["ROE alto com dividendos","acoes/rankings/buy-and-hold",IM.escudo],["Maior valor de mercado","acoes/rankings/maiores-valor-de-mercado",IM.barras],["Maiores lucros","acoes/rankings/maiores-lucros",IM.pilha],["Maiores receitas","acoes/rankings/maiores-receitas",IM.curva],["Small caps","small-caps",IF["small-caps"]],["Rankings de FIIs","fiis/rankings",IC.fiis]]]],
    [["Calculadoras", [["Juros compostos","calculadoras/juros-compostos",IM.curva],["Primeiro milhão","calculadoras/primeiro-milhao",IM.bandeira],["Reserva de emergência","calculadoras/reserva-emergencia",IM.escudo],["Viver de renda","calculadoras/viver-de-renda",IM.casa],["CDB ou LCI e LCA","calculadoras/cdb-lci",IF.conversor],["Preço teto","calculadoras/preco-teto",IM.teto],["Imposto de renda","calculadoras/imposto-de-renda",IM.recibo],["Todas as calculadoras","calculadoras",IM.grade]]]],
    [["Mercado", [["Resumo do dia","/index.html#mercado",IM.grade],["Ibovespa","indices/ibov",IC.indices],["Dólar","moedas/dolar",IM.moeda],["Ouro","commodities/ouro",IM.ouro],["Selic","indices/selic",IM.pct],["CDI","indices/cdi",IM.barras],["IPCA","indices/ipca",IM.curva],["Maiores altas do dia","acoes/rankings/maiores-altas",IM.altas],["Tesouro Direto","tesouro-direto",IC["tesouro-direto"]]]]]
  ];
  var CART = [["carteira","Resumo"],["carteira/rentabilidade","Rentabilidade"],["carteira/patrimonio","Patrimônio"],["carteira/lancamentos","Lançamentos"],["carteira/proventos","Proventos"],["carteira/rebalanceamento","Rebalanceamento"],["carteira/metas","Metas"],["carteira/imposto-de-renda","Imposto de renda"],["carteira/integracao-b3","Integração B3"],["carteira/favoritos","Favoritos"]];
  function vai(r){ return r.charAt(0) === "/" ? B + r.slice(1) : ir(r); }
  function bloco(s){ return '<div class="bl"><h5>' + s[0] + '</h5>' + s[1].map(function(i){ return a(vai(i[1]), i[0]); }).join("") + '</div>'; }
  function seta(p){ return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + p + '"/></svg>'; }
  function vertodos(r){ return '<a class="btn o ver" href="' + ir(r) + '">Ver todos</a>'; }
  function painelClasse(k){
    var cats = k.cats.length ? '<h5>' + k.tit + '</h5>' + k.cats.map(function(i){ return a(ir(i[1]), i[0]); }).join("") + vertodos(k.cl) : "";
    return '<div class="mb"><h5>Mais buscados</h5>' + linhas(k.cl) + vertodos(k.cl) + '</div>' +
      '<div class="bl">' + cats + '<h5>Rankings de ' + k.nome + '</h5>' + k.rank.map(function(i){ return a(ir(i[1]), i[0]); }).join("") + vertodos(k.cl + "/rankings") + '</div>' +
      '<div class="bl ic"><h5>Ferramentas</h5>' + k.ferr.map(function(i){
        var chave = /conversor/.test(i[1]) ? "conversor" : /rankings$/.test(i[1]) ? "rankings" : /indice-basileia/.test(i[1]) ? "rankings" : i[1].split("?")[0].split("/")[0];
        return a(ir(i[1]), seta(IF[chave] || IF.rankings) + i[0]);
      }).join("") + '</div>';
  }
  function grande(ativo, nome){
    var de = ativo || "ideias";
    return '<div class="mg" data-g="' + (ativo || "mercado") + '">' + a(ativo ? ir(ativo) : HOME + "#mercado", nome) + '<div class="mega mm' + (ativo ? " cl" : "") + '">' +
      '<div class="lst">' + PAINEIS.map(function(p){ return a(p[2] ? ir(p[2]) : HOME + "#mercado", seta(IC[p[0]]) + p[1], ' data-p="' + p[0] + '"' + (p[0] === de ? ' data-d="1" class="on"' : "")); }).join("") + '</div>' +
      PAINEIS.map(function(p){
        var on = p[0] === de ? " on" : "";
        if (!Array.isArray(p[3])) return '<div class="pn cls' + on + '" data-p="' + p[0] + '">' + painelClasse(p[3]) + '</div>';
        return '<div class="pn n' + Math.min(p[3].length, 4) + on + '" data-p="' + p[0] + '">' + p[3].map(bloco).join("") + '</div>';
      }).join("") +
    '</div></div>';
  }
  function ferramentas(){
    var cima = '<div class="lst dq">' + DEST.map(function(d){ return a(ir(d[0]), '<i>' + seta(d[3]) + '</i>' + d[1] + '<small>' + d[2] + '</small>'); }).join("") + '</div>';
    var listas = FERR.map(function(col){
      return '<div class="col">' + col.map(function(s){
        return '<div class="bl"><h5>' + s[0] + '</h5>' + s[1].map(function(i){ return a(vai(i[1]), seta(i[2]) + i[0] + (i[3] || "")); }).join("") + '</div>';
      }).join("") + '</div>';
    }).join("");
    return '<div class="mg" data-g="ferr">' + a(ir("rastreador"), "Ferramentas") + '<div class="mega fm">' + cima + listas + '</div></div>';
  }
  function carteira(){ return '<div class="mg s" data-g="cart">' + a(ir("carteira"), "Carteira") + '<div class="drop dir">' + CART.map(function(i){ return a(ir(i[0]), i[1]); }).join("") + '</div></div>'; }
  /* quem já entrou vê o nome no lugar do botão Entrar (a sessão fica guardada no aparelho) */
  var USR = (function(){ try { var t = JSON.parse(localStorage.getItem("sb-trejgqstbpbcimofftcm-auth-token")); return t && t.user ? t.user : null; } catch(e){ return null; } })();
  var esc = window.EU_ESC;
  function contaMenu(){
    var nome = (USR.user_metadata && USR.user_metadata.nome) || String(USR.email || "").replace(/@.*/, "");
    var p = nome.split(/[\s._-]+/).filter(Boolean), ini = ((p[0] || "?").charAt(0) + (p[1] ? p[1].charAt(0) : "")).toUpperCase();
    return '<div class="cta"><div class="usr" id="usr"><button class="usr-b" id="usr-b" type="button" aria-haspopup="true" aria-expanded="false" aria-label="Minha conta">' + esc(ini) + '</button>' +
      '<div class="usr-m" role="menu"><div class="usr-n"><b>' + esc(nome) + '</b><small>' + esc(USR.email || "") + '</small></div>' +
      '<a href="' + ir("carteira") + '" role="menuitem">Minha carteira</a><button id="usr-sair" type="button" role="menuitem">Sair</button></div></div></div>';
  }
  var cta = USR ? contaMenu() : '<div class="cta"><a class="btn p" href="' + B + 'entrar.html">Entrar</a></div>';
  /* a busca fica no cabeçalho de todas as páginas; na área interna ela mesma resolve o ativo, nas demais abre a área interna já com a busca feita */
  var direita = (APP === null ? "" :
    '<form class="bsc" id="bsc" role="search"><input id="' + (APP === "" ? "q" : "qt") + '" type="text" enterkeyhint="search" placeholder="Buscar ativo" autocomplete="off" aria-label="Pesquisar ativo"></form>' +
    '<button class="lupa" id="lupa" type="button" aria-label="Pesquisar ativo" aria-expanded="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg></button>') + cta;
  var topo =
    (C.aviso ? '<div class="proto" role="note">' + C.aviso + '</div>' : '') +
    '<header class="top"><div class="w nav">' +
      '<a class="logo" href="' + HOME + '" aria-label="euanaliso"><span class="eu-logo"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="30" fill="none" stroke="#F8F9FA" stroke-width="14.44"/><circle cx="60" cy="60" r="10" fill="#6FA68F"/><path d="M 67.2 8.5 A 52 52 0 0 1 111.5 52.8" fill="none" stroke="#6FA68F" stroke-width="10" stroke-linecap="round"/></svg><b><i>eu</i>analiso</b></span></a>' +
      '<nav id="menu">' +
        grande("", "Mercado") + grande("acoes", "Ações") + grande("fiis", "FIIs") + grande("etfs", "ETFs") +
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
      '<div><img src="' + B + 'assets/logo-escuro.svg?v=2" alt="euanaliso"><p style="max-width:300px;margin:0">Dados de mercado e ferramentas para quem investe por conta própria.</p></div>' +
      '<div><h6>Mercado</h6>' + col([["Ações", classeF("acoes")], ["FIIs", classeF("fiis")], ["ETFs", classeF("etfs")], APP === null ? ["Resumo do mercado", HOME + "#mercado"] : ["BDRs", ir("bdrs")]]) + '</div>' +
      '<div><h6>Ferramentas</h6>' + col(APP === null ? [["Calculadoras", B + "calculadoras.html"], ["Glossário", B + "glossario.html"], ["Comparar", HOME + "#comparar"], ["Ferramentas", HOME + "#ferramentas"], ["Notícias", HOME + "#noticias"]] : [["Comparador", ir("comparador")], ["Calculadoras", ir("calculadoras")], ["Agenda de dividendos", ir("agenda-dividendos")], ["Carteira", ir("carteira")]]) + '</div>' +
      '<div><h6>euanaliso</h6>' + col([["Sobre", B + "sobre.html"], ["Contato", B + "contato.html"], ["Perguntas frequentes", B + "perguntas.html"]]) + '</div>' +
      '</div><div class="legal">O euanaliso tem caráter informativo e educativo, com dados de mercado e de fontes públicas, como CVM, Banco Central e Tesouro Nacional. Não é recomendação de investimento.</div>' +
    '<div class="rod-fim"><span>© 2026 euanaliso. Todos os direitos reservados.</span><nav aria-label="Informações legais">' +
      a(B + "termos.html", "Termos de uso") + a(B + "privacidade.html", "Política de privacidade") + a(B + "aviso-legal.html", "Aviso legal") + a(B + "contato.html", "Fale conosco") + a(B + "lista-de-espera.html", "Lista de espera") +
    '</nav></div></div></footer>';
  var t = document.getElementById("topo"), r = document.getElementById("rodape");
  if (t) t.innerHTML = topo;
  /* a busca fecha depois de pesquisar */
  var fbsc = document.getElementById("bsc"), qbsc = fbsc && fbsc.querySelector("input"), lupa = document.getElementById("lupa");
  if (fbsc) fbsc.addEventListener("submit", function(e){
    if (APP !== "") { e.preventDefault(); var v = qbsc.value.trim(); if (v) location.href = APP + "?busca=" + encodeURIComponent(v) + "#/"; return; }
    setTimeout(function(){ qbsc.blur(); }, 0);
  });
  /* no celular a busca fica numa lupa que abre a barra logo abaixo do cabeçalho */
  if (lupa) lupa.addEventListener("click", function(e){
    e.stopPropagation(); var ab = t.querySelector("header.top").classList.toggle("bs-ab"); lupa.setAttribute("aria-expanded", ab ? "true" : "false"); if (ab) qbsc.focus();
  });
  if (lupa) document.addEventListener("click", function(e){ if (!e.target.closest("#bsc")) { t.querySelector("header.top").classList.remove("bs-ab"); lupa.setAttribute("aria-expanded", "false"); } });
  /* estilo da busca do cabeçalho: campo sempre à vista no computador, lupa no celular */
  (function(){
    var s = document.createElement("style"), L = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23D7DEE3' stroke-width='2' stroke-linecap='round'%3E%3Ccircle cx='11' cy='11' r='6.5'/%3E%3Cpath d='m16 16 4.5 4.5'/%3E%3C/svg%3E\")";
    s.textContent =
      "html body header.top .lupa{display:none;width:40px;height:40px;flex:none;border-radius:10px;border:1px solid #38434B;background:#222A2F;color:#D7DEE3;cursor:pointer;padding:0;place-items:center}html body header.top .lupa svg{width:18px;height:18px}" +
      "@media(min-width:1081px){html body header.top .bsc{display:block;position:relative;flex:none;width:150px;max-width:150px;height:40px}" +
      "html body header.top .bsc input{position:static;display:block;width:100%;height:40px;padding:0 10px 0 36px;color:#fff;cursor:text;border-radius:10px;border:1px solid #38434B;background:#222A2F " + L + " 11px 50%/16px no-repeat;font:500 13.5px var(--f-texto,'Euanaliso Rounded',sans-serif);outline:0;transition:border-color .15s}" +
      "html body header.top .bsc input::placeholder{color:#8FA0AA}html body header.top .bsc input:hover,html body header.top .bsc input:focus{border-color:#6FA68F;width:100%}}" +
      "@media(min-width:1241px){html body header.top .bsc{width:190px;max-width:190px}}@media(min-width:1380px){html body header.top .bsc{width:230px;max-width:230px}}" +
      "@media(max-width:1080px){html body header.top .lupa{display:grid}html body header.top .bsc{display:none;position:absolute;left:0;right:0;top:100%;max-width:none;width:auto;padding:10px 16px 12px;background:rgba(21,25,28,.99);border-bottom:1px solid #263038;z-index:70}" +
      "html body header.top.bs-ab .bsc{display:block}html body header.top .bsc input{width:100%;height:44px;padding:0 12px 0 38px;border-radius:10px;border:1px solid #38434B;background:#222A2F " + L + " 12px 50%/16px no-repeat;color:#fff;font:500 16px var(--f-texto,'Euanaliso Rounded',sans-serif);outline:0}html body header.top .bsc input::placeholder{color:#8FA0AA}}" +
      "@media(max-width:480px){html body header.top .nav{padding-left:24px;padding-right:24px;gap:10px}html body header.top .lupa{width:38px;height:38px}html body header.top .hamb{width:40px;height:40px;padding:0 10px}html body header.top .nav .cta .btn{padding:10px 12px}}";
    document.head.appendChild(s);
  })();
  if (r) r.innerHTML = rodape;

  /* menu da conta: abre no clique, fecha fora dele e sai pela conta.js */
  if (USR && t) {
    var est = document.createElement("style");
    est.textContent = ".usr{position:relative}.usr-b{width:38px;height:38px;border-radius:50%;border:0;background:var(--musgo,#2D5A4C);color:#fff;font:700 13px 'Euanaliso Rounded',sans-serif;cursor:pointer;letter-spacing:.02em}.usr-b:hover{background:#244A3E}" +
      ".usr-m{display:none;position:absolute;right:0;top:calc(100% + 10px);min-width:230px;background:#fff;border:1px solid var(--line,#E3E6EA);border-radius:12px;box-shadow:0 12px 32px rgba(17,18,20,.12);padding:6px;z-index:60}.usr.ab .usr-m{display:block}" +
      ".usr-n{padding:10px 12px 8px;border-bottom:1px solid var(--line,#E3E6EA);margin-bottom:4px}.usr-n b{display:block;font:700 14px 'Euanaliso Rounded',sans-serif;color:var(--ink,#111214)}.usr-n small{display:block;font:500 12px 'Euanaliso Rounded',sans-serif;color:var(--stone,#6B7280);word-break:break-all}" +
      ".usr-m a,.usr-m button{display:block;width:100%;text-align:left;padding:9px 12px;border:0;background:none;border-radius:8px;font:600 14px 'Euanaliso Rounded',sans-serif;color:var(--ink,#111214);cursor:pointer}.usr-m a:hover,.usr-m button:hover{background:var(--soft,#F5F7F6)}";
    document.head.appendChild(est);
    var ub = document.getElementById("usr-b"), uw = document.getElementById("usr");
    ub.addEventListener("click", function(e){ e.stopPropagation(); var ab = uw.classList.toggle("ab"); ub.setAttribute("aria-expanded", ab ? "true" : "false"); });
    document.addEventListener("click", function(e){ if (!uw.contains(e.target)) { uw.classList.remove("ab"); ub.setAttribute("aria-expanded", "false"); } });
    document.addEventListener("keydown", function(e){ if (e.key === "Escape") { uw.classList.remove("ab"); ub.setAttribute("aria-expanded", "false"); } });
    function contaJs(){
      if (window.EU_CONTA) return Promise.resolve(window.EU_CONTA);
      return new Promise(function(ok){ var sc = document.createElement("script"); sc.src = B + "conta.js"; sc.onload = function(){ ok(window.EU_CONTA); }; document.head.appendChild(sc); });
    }
    contaJs();
    document.getElementById("usr-sair").addEventListener("click", function(){ this.disabled = true; contaJs().then(function(c){ c.sair(); }); });
  }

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
  /* páginas leves não carregam mercado.js (2,1 MB) de início: o menu busca o arquivo
     na primeira abertura de um painel e preenche preços e variações no lugar */
  var mercadoPedido = false;
  function preencherMercado(){
    var dados = window.BRAPI || {};
    [].forEach.call(document.querySelectorAll(".mega .row[data-t]"), function(row){
      var cl = row.getAttribute("data-cl"), o = (dados[cl === "acoes" ? "ativos" : cl] || {})[row.getAttribute("data-t")] || {};
      var pr = row.querySelector(".pr"), vr = row.querySelector(".vr");
      if (pr && o.p > 0) pr.textContent = preco(cl, o.p);
      if (vr && o.d != null) { vr.textContent = F.pct(o.d); vr.className = "vr pill" + (o.d < 0 ? " n" : ""); }
    });
  }
  function carregarMercado(){
    if (window.BRAPI || mercadoPedido) return;
    mercadoPedido = true;
    var sc = document.createElement("script");
    sc.src = B + "mercado.js";
    sc.onload = preencherMercado;
    sc.onerror = function(){ mercadoPedido = false; };
    document.head.appendChild(sc);
  }
  mgs.forEach(function(m){
    m.addEventListener("mouseenter", carregarMercado);
    m.addEventListener("focusin", carregarMercado);
  });

  /* menu Mercado: a categoria sob o mouse (ou com o foco) mostra o painel dela */
  [].forEach.call(t ? t.querySelectorAll(".mm .lst a") : [], function(x){
    function abrir(){
      var k = x.getAttribute("data-p");
      [].forEach.call(x.parentNode.parentNode.querySelectorAll("[data-p]"), function(e){ e.classList.toggle("on", e.getAttribute("data-p") === k); });
    }
    x.addEventListener("mouseenter", abrir); x.addEventListener("focus", abrir);
  });

  [].forEach.call(t ? t.querySelectorAll(".mm") : [], function(mm){
    var d = mm.querySelector(".lst a[data-d]");
    mm.parentNode.addEventListener("mouseenter", function(){ d.dispatchEvent(new MouseEvent("mouseenter")); });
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

/* Maiúsculas nos títulos: frase se escreve normal; o nome da coisa (indicador, tela, ferramenta) ganha destaque.
   Só muda a exibição, nunca os dados. */
(function () {
  var FRASE = /[?!]|\.$|\bque\b|^(como|o|a|ao|quem|quanto|quando|qual|se|onde|de|do|da|em|no|na|por|há|para|sem|com|você|nunca|ainda|não|nesta|neste|está|esta|aparecem|depende|ver|mostrar|entenda|conheça|comece|organize|monte|escolha|crie|filtre|filtrar|encontre|busque|pesquisar|criar|adicionar|importar|salvar|conectar|abrir|fechar|assinar|usar|avisar|calcular|investir|acompanhar|trazer|exportar|ir|todos|todas|outros|outras)(\s|$)/i;
  var COMO_NA_HOME = /^(notícias em destaque|mercado hoje|perguntas frequentes|mais buscad|mais notícias|dúvidas comuns|ferramentas em destaque|sua carteira$|em breve|site em construção|por onde)/i;
  var MINUSCULA = /^(de|da|do|das|dos|e|em|a|o|as|os|na|no|nas|nos|por|para|pelo|pela|com|ao|aos|à|às|um|uma|ou|sem|sobre|contra|entre|até|que|se|mais|menos|neste|nesta|mês|meses|dia|dias|ano|anos|hoje|hora|horas|euanaliso|e-mail|x)$/;
  var SELETOR = "#topo a, #topo h5, #topo h6, #rodape a, #rodape h6";
  var CORPO = ", #main h1, #main h2, #main h3, #main h4, #main h5, #main h6, main h1, main h2, main h3, .tile small, .kv dt, .kv span:first-child, #main .kp small:not(.mut), #main .fnav a, #main .ln > span, #main .crumb, #main .crumb a, #main .tabs a, #main .chip.f, #main .tl, #main .tc b, #main .tb th, #main .tb th button, #main legend, main .tb th";
  var NOTICIA = ".dst,.ngr,.mat,.leia,.noti,#destaque,.arts,.artigo,.frase";

  function nome(s) {
    var t = s.trim();
    if (t.length < 4 || t.length > 60 || /^([a-zà-ú0-9]|R\$)/.test(t) || FRASE.test(t) || COMO_NA_HOME.test(t)) return s;
    var p = s.split(" "), primeira = true, fundo = 0;
    return p.map(function (w) {
      if (!w) return w;
      var dentro = fundo > 0 || w.indexOf("(") > -1;
      fundo += w.split("(").length - w.split(")").length;
      if (primeira) { primeira = false; return w; }
      if (dentro) return w;
      if (MINUSCULA.test(w.replace(/[),:;]+$/, "")) || !/^[a-záàâãéêíóôõúç][a-záàâãéêíóôõúç\-]*[),:;]?$/.test(w) || /^(jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)$/.test(w)) return w;
      return w.charAt(0).toUpperCase() + w.slice(1);
    }).join(" ");
  }

  function passa() {
    var onde = SELETOR + (document.querySelector("section.fx") ? "" : CORPO);
    [].forEach.call(document.querySelectorAll(onde), function (el) {
      if (el.closest(NOTICIA)) return;
      for (var n = el.firstChild; n; n = n.nextSibling) {
        if (n.nodeType !== 3 || !n.nodeValue.trim()) continue;
        var novo = nome(n.nodeValue);
        if (novo !== n.nodeValue) n.nodeValue = novo;
      }
    });
  }

  var marcado = false;
  function agenda() { if (marcado) return; marcado = true; setTimeout(function () { marcado = false; passa(); }, 30); }
  function liga() { passa(); new MutationObserver(agenda).observe(document.body, { childList: true, subtree: true }); }
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", liga); else liga();
  window.EU_TITULO = nome;
})();

/* legendas e comentários pequenos (a frase cinza embaixo de um número, aviso de rodapé de cartão) começam sempre com maiúscula,
   em qualquer janela do site e mesmo quando o texto nasce em minúscula na hora de montar a tela.
   Não mexe em marca com letra de cima no meio ("iShares"), nem em texto que continua uma frase ("R$ 10 <small>por mês</small>"). */
(function(){
  var SEL = "small, .aviso, .mut, .mu, td, p, .fh-dia";
  function ajusta(el) {
    var n = el.firstChild; if (n && n.nodeType === 1 && el.childNodes.length === 2 && el.lastChild.nodeType === 3 && /^\s*[a-zà-ÿ]/.test(el.lastChild.nodeValue)) n = el.lastChild; /* "+4,5% no período": o número vem antes, o rótulo é o texto que sobra */
    if (!n || n.nodeType !== 3) return;
    var t = n.nodeValue; if (el.tagName === "P" && el.textContent.length > 50) return;
    var m = /^(\s*)([a-zà-ÿ])(.?)/.exec(t); if (!m) return;
    if (/[A-ZÀ-Þ]/.test(m[3])) return;
    var a = el.previousSibling; if (a && a.nodeType === 3 && /\S/.test(a.nodeValue)) return;
    n.nodeValue = m[1] + m[2].toUpperCase() + t.slice(m[0].length - m[3].length);
  }
  function passa() { [].forEach.call(document.querySelectorAll(SEL), ajusta); }
  var marcado = false;
  function agenda() { if (marcado) return; marcado = true; setTimeout(function () { marcado = false; passa(); }, 40); }
  function liga() { passa(); new MutationObserver(agenda).observe(document.body, { childList: true, subtree: true }); }
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", liga); else liga();
})();
