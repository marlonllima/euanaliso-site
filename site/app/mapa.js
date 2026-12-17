/* Mapa do site euanaliso (esqueleto). Lista de páginas, colunas e menus.
   plano: free | pro | depois   ·   fonte: de onde virá o dado */
var COLS = {
  acoes: ["Ativo", "Valor de mercado", "Preço", "P/L", "P/VP", "Dividend yield", "DY médio 5 anos", "Variação 12m", "Preço teto (Bazin)"],
  fiis: ["Ativo", "Patrimônio líquido", "P/VP", "Dividend yield", "DY médio 5 anos", "Liquidez diária", "Tipo", "Variação 12m", "Segmento"],
  stocks: ["Ativo", "Cotação (US$)", "Variação 12m", "DY", "P/L", "P/VP", "ROE", "Margem líquida"],
  bdrs: ["Ativo", "Cotação (R$)", "Variação 12m", "DY", "P/L", "P/VP", "ROE", "Margem líquida"],
  etfs: ["Ativo", "Cotação (R$)", "Variação 12m", "DY", "Variação 24m", "Variação 5 anos", "Capitalização"],
  criptomoedas: ["Ativo", "Preço (R$)", "Variação 24h", "Variação 30d", "Variação 12m", "Capitalização", "Volume 24h"],
  reits: ["Ativo", "Cotação (US$)", "Variação 12m", "DY", "P/FFO", "P/VP", "Segmento"],
  fundos: ["Fundo", "Patrimônio líquido", "Variação 12m", "Variação 2 anos", "Volatilidade", "Categoria"]
};
var CL = {
  acoes: { n: "Ações", bus: ["PETR4", "ITUB4", "VALE3", "ABEV3", "BPAC11", "WEGE3", "BBDC3", "ITSA4", "AXIA3", "VIVT3"],
    lst: [["Financeiro", "setores/financeiro"], ["Energia elétrica", "setores/energia-eletrica"], ["Saúde", "setores/saude"], ["Materiais básicos", "setores/materiais-basicos"]],
    rank: [["Maiores dividendos", "maiores-dividend-yield"], ["Maior valor de mercado", "maiores-valor-de-mercado"], ["Preço ÷ conta de Graham", "mais-baratas-graham"], ["Preço ÷ conta de Bazin", "mais-baratas-bazin"], ["ROE acima de 12% com dividendos", "buy-and-hold"], ["Nunca tiveram prejuízo", "nunca-tiveram-prejuizo"], ["Maiores lucros", "maiores-lucros"], ["Maiores receitas", "maiores-receitas"], ["Maiores altas do dia", "maiores-altas"], ["Mais queridas", "mais-queridas"]],
    ferr: [["Rastreador de ações", "rastreador?c=acoes"], ["Comparador de ações", "comparador?c=acoes"], ["Agenda de dividendos", "agenda-dividendos?c=acoes"], ["Radar de dividendos", "radar-dividendos?c=acoes"], ["Agenda de resultados", "agenda-resultados"], ["Fatos relevantes", "fatos-relevantes?c=acoes"], ["Small caps", "small-caps"], ["Próximos IPOs", "ipos"], ["Índice de Basileia dos bancos", "acoes/indice-basileia"], ["Meu preço-alvo", "preco-alvo"]] },
  fiis: { n: "Fundos imobiliários", bus: ["KNCR11", "ISNT11", "HGLG11", "BTLG11", "KNIP11", "ISEN11", "XPML11", "BISE11", "TRXF11", "XPLG11"],
    lst: [["Tijolo", "tipos/tijolo"], ["Papel", "tipos/papel"], ["Logístico", "segmento/logistico"], ["Híbrido", "segmento/hibrido"], ["Fiagros", "tipos/fiagros"], ["Fundos de fundos", "tipos/fundos-de-fundos"]],
    rank: [["Maiores dividendos", "maior-dividend-yield"], ["Mais buscados", "mais-buscados"], ["Maior valor patrimonial", "maior-valor-patrimonial"], ["Maior liquidez", "maior-liquidez"]],
    ferr: [["Rastreador de FIIs", "rastreador?c=fiis"], ["Comparador de FIIs", "comparador?c=fiis"], ["Agenda de dividendos", "agenda-dividendos?c=fiis"], ["Fatos relevantes", "fatos-relevantes?c=fiis"], ["Meu preço-alvo", "preco-alvo"]] },
  stocks: { n: "Stocks (EUA)", bus: ["AAPL", "MSFT", "GOOGL", "GOOG", "NVDA", "AMZN", "TSM", "SPCX", "META", "TSLA"],
    lst: [["Tecnologia", "setores/tecnologia"], ["Financeiro", "setores/financeiro"], ["Saúde", "setores/saude"], ["Consumo", "setores/consumo"], ["Comunicação", "setores/comunicacao"], ["Indústria", "setores/industria"], ["Energia", "setores/energia"], ["Materiais básicos", "setores/materiais-basicos"], ["Utilidade pública", "setores/utilidade-publica"], ["Transporte", "setores/transporte"]],
    rank: [["Maiores dividendos", "maiores-dividend-yield"], ["Maior valor de mercado", "maiores-valor-de-mercado"], ["Maiores altas do dia", "maiores-altas"], ["Maiores altas em 12 meses", "maiores-altas-12m"], ["Maiores lucros", "maiores-lucros"], ["Maiores receitas", "maiores-receitas"], ["Maiores margens líquidas", "maiores-margens-liquidas"], ["Preço ÷ conta de Graham", "mais-baratas-graham"]],
    ferr: [["Rastreador de stocks", "rastreador?c=stocks"], ["Comparador de stocks", "comparador?c=stocks"], ["Agenda de dividendos", "agenda-dividendos?c=stocks"], ["Radar de dividendos", "radar-dividendos?c=stocks"], ["Meu preço-alvo", "preco-alvo"]] },
  etfs: { n: "ETFs", bus: ["IVVB11", "GOLD11", "BOVA11", "NASD11", "WRLD11", "DIVO11", "HASH11", "SPYI11", "LFTB11", "SPXB11"],
    lst: [["ETFs nacionais", "categoria/nacionais"], ["ETFs americanos", "categoria/americanos"], ["ETFs irlandeses", "categoria/irlandeses"], ["ETFs de renda fixa", "categoria/renda-fixa"]],
    rank: [["Maior capitalização", "maior-capitalizacao"], ["Maiores altas em 24 meses", "maiores-altas-24-meses"], ["Maiores altas em 30 dias", "maiores-altas-30-dias"], ["Mais queridas", "mais-queridas"]],
    ferr: [["Agenda de dividendos", "agenda-dividendos?c=etfs"], ["Radar de dividendos", "radar-dividendos?c=etfs"], ["Meu preço-alvo", "preco-alvo"]] },
  bdrs: { n: "BDRs", bus: ["AAPL34", "MSFT34", "GOGL34", "GOGL35", "NVDC34", "AMZO34", "TSMC34", "SPCX34", "M1TA34", "TSLA34"],
    lst: [["Financeiro", "setores/financeiro"], ["Energia", "setores/energia"], ["Tecnologia", "setores/tecnologia"], ["Saúde", "setores/saude"]],
    rank: [["Maiores dividendos", "maiores-dividend-yield"], ["Maior valor de mercado", "maiores-valor-de-mercado"], ["Preço ÷ conta de Graham", "mais-baratas-graham"], ["Margem líquida", "maiores-margens-liquidas"]],
    ferr: [["Rastreador de BDRs", "rastreador?c=bdrs"], ["Comparador de BDRs", "comparador?c=bdrs"], ["Agenda de dividendos", "agenda-dividendos?c=bdrs"], ["Meu preço-alvo", "preco-alvo"]] },
  criptomoedas: { n: "Criptomoedas", bus: ["BTC", "USDT", "ETH", "USDC", "BNB", "XRP", "SOL", "TRX", "ZEC", "STETH"],
    lst: [],
    rank: [["Maior capitalização", "maior-capitalizacao"], ["Maiores altas em 24 horas", "maiores-altas-24h"], ["Maiores altas em 30 dias", "maiores-altas-30d"], ["Maiores altas em 6 meses", "maiores-altas-6m"], ["Maiores altas em 12 meses", "maiores-altas-12m"], ["Mais queridas", "mais-queridas"], ["Menor capitalização", "menor-capitalizacao"], ["Mais negociadas hoje", "mais-negociadas-24h"], ["Mais negociadas em 30 dias", "mais-negociadas-30d"], ["Mais negociadas em 90 dias", "mais-negociadas-90d"]],
    ferr: [["Conversor de criptomoedas", "criptomoedas/conversor"], ["Meu preço-alvo", "preco-alvo"]] }
};
var GRUPOS = {
  indices: { n: "Índices", itens: [["Selic", "selic"], ["IPCA", "ipca"], ["CDI", "cdi"], ["Ibovespa", "ibov"], ["IFIX", "ifix"], ["SMLL", "smll"], ["S&P 500", "spx"], ["IDIV", "idiv"], ["Nasdaq 100", "nasdaq-100"], ["P/L do Ibovespa", "pl-ibovespa"], ["P/L do S&P 500", "pl-spx"]] },
  commodities: { n: "Commodities", itens: [["Petróleo Brent", "petroleo-brent"], ["Petróleo WTI", "petroleo-wti"], ["Ouro", "ouro"], ["Prata", "prata"], ["Minério de ferro", "minerio-de-ferro"], ["Milho", "milho"], ["Café", "cafe"], ["Açúcar", "acucar"], ["Cobre", "cobre"], ["Alumínio", "aluminio"]] },
  moedas: { n: "Moedas", itens: [["Dólar", "dolar"], ["Euro", "euro"], ["Yuan chinês", "yuan"], ["Libra esterlina", "libra"], ["Franco suíço", "franco-suico"], ["Dólar canadense", "dolar-canadense"], ["Dólar australiano", "dolar-australiano"]] }
};
var RF = { n: "Renda fixa", tipos: ["CDB", "LCI", "LCA", "CRI", "CRA", "Debênture", "LF", "LC", "Debênture incentivada"], idx: ["CDI", "CDI+", "IPCA+", "IGPM+"] };
var TD = { n: "Tesouro Direto", tipos: ["IPCA+", "Renda+", "Prefixado", "Educa+", "Selic", "Reserva"] };
var CALCS = [["primeiro-milhao", "Calculadora do primeiro milhão", "Quanto investir por mês e por quanto tempo para chegar a R$ 1 milhão."], ["reserva-emergencia", "Reserva de emergência", "Quantos meses de gasto guardar e onde deixar."], ["dividendos", "Calculadora de dividendos", "Renda mensal estimada a partir do que você tem em ações e FIIs."], ["juros-compostos", "Juros compostos", "Evolução do patrimônio com aporte mensal."], ["cdb-lci", "CDB ou LCI e LCA", "Qual termina com mais dinheiro, já descontado o imposto."], ["viver-de-renda", "Viver de renda", "Quanto juntar para receber um valor por mês."], ["imposto-de-renda", "Imposto de renda sobre investimentos", "Imposto devido em vendas de ações, FIIs e renda fixa."], ["preco-teto", "Contas de Graham e Bazin", "Fórmulas públicas, com os seus parâmetros."]];

var GRUPO_MENU = [
  ["Mercado", [["", "Visão geral"], ["acoes", "Ações"], ["fiis", "Fundos imobiliários"], ["stocks", "Stocks"], ["etfs", "ETFs"], ["bdrs", "BDRs"], ["criptomoedas", "Criptomoedas"], ["indices", "Índices"], ["commodities", "Commodities"], ["moedas", "Moedas"], ["renda-fixa", "Renda fixa"], ["tesouro-direto", "Tesouro Direto"], ["fundos", "Fundos de investimento"], ["reits", "REITs"]]],
  ["Ferramentas", [["rastreador", "Rastreador de ativos"], ["comparador", "Comparador"], ["agenda-dividendos", "Agenda de dividendos"], ["radar-dividendos", "Radar de dividendos"], ["agenda-resultados", "Agenda de resultados"], ["fatos-relevantes", "Fatos relevantes"], ["small-caps", "Small caps"], ["ipos", "Próximos IPOs"], ["preco-alvo", "Meu preço-alvo"], ["carteiras-recomendadas", "Carteiras recomendadas"], ["calculadoras", "Calculadoras"]]],
  ["Minha carteira", [["carteira", "Resumo"], ["carteira/rentabilidade", "Rentabilidade"], ["carteira/patrimonio", "Patrimônio"], ["carteira/lancamentos", "Lançamentos"], ["carteira/proventos", "Proventos"], ["carteira/rebalanceamento", "Rebalanceamento"], ["carteira/metas", "Metas"], ["carteira/imposto-de-renda", "Imposto de renda"], ["carteira/integracao-b3", "Integração B3"], ["carteira/favoritos", "Favoritos"]]],
  ["Aprender", [["iniciante", "Guia do iniciante"], ["cursos", "Cursos"], ["noticias", "Notícias"], ["artigos", "Artigos"]]]
];

/* seções de cada ficha de ativo: [título, tipo de bloco] */
var FICHA = {
  acoes: [["Cotação", "grafico"], ["Rentabilidade nominal e real", "kpis"], ["Se você tivesse investido", "kpis"], ["Conta de Graham", "kpis"], ["Indicadores", "grupos"], ["Histórico de indicadores", "tabela"], ["Checklist de critérios", "lista"], ["Dividendos", "tabela"], ["Radar de dividendos", "meses"], ["Payout", "grafico"], ["Preço teto (Bazin)", "kpis"], ["Comparação com outras ações", "tabela"], ["Comparação com índices", "grafico"], ["Sobre a empresa", "texto"], ["Receita por região e por negócio", "tabela"], ["Resultados trimestrais", "tabela"]],
  fiis: [["Cotação", "grafico"], ["Rentabilidade", "kpis"], ["Informações do fundo", "kpis"], ["Histórico de indicadores", "tabela"], ["Comparação com índices", "grafico"], ["Comparação com outros FIIs", "tabela"], ["Checklist de critérios", "lista"], ["Carteira do fundo (imóveis e papéis)", "tabela"], ["Distribuições nos últimos 12 meses", "tabela"], ["Dividend yield", "grafico"], ["Sobre o fundo", "texto"]],
  stocks: [["Cotação", "grafico"], ["Rentabilidade", "kpis"], ["Indicadores", "grupos"], ["Histórico de indicadores", "tabela"], ["Conta de Graham", "kpis"], ["Checklist de critérios", "lista"], ["Dividendos", "tabela"], ["Comparação com outros stocks", "tabela"], ["Sobre a empresa", "texto"]],
  bdrs: [["Cotação", "grafico"], ["Rentabilidade", "kpis"], ["Indicadores da empresa no exterior", "grupos"], ["Histórico de indicadores", "tabela"], ["Conta de Graham", "kpis"], ["Checklist de critérios", "lista"], ["Histórico de dividendos", "tabela"], ["Comparação com outros BDRs", "tabela"], ["Comparação com índices", "grafico"]],
  etfs: [["Cotação", "grafico"], ["Rentabilidade", "kpis"], ["Comparação com índices", "grafico"], ["Comparação com ETFs do mesmo índice", "tabela"], ["P/L do índice por período", "grafico"], ["Composição do ETF", "tabela"], ["Estrutura e custos", "kpis"], ["Rentabilidade mês a mês", "meses"], ["Sobre o ETF", "texto"]],
  criptomoedas: [["Cotação", "grafico"], ["Retorno do investimento", "kpis"], ["Conversor", "kpis"], ["Informações da moeda", "kpis"], ["Comparação com as principais moedas", "tabela"], ["Comparação com índices", "grafico"], ["Simulador de compra", "kpis"], ["Sobre a moeda", "texto"]],
  indices: [["Pontuação", "grafico"], ["Rentabilidade", "kpis"], ["Rentabilidade mês a mês", "meses"], ["Comparação com outros índices", "grafico"], ["P/L por período", "grafico"], ["Composição do índice", "tabela"], ["Sobre o índice", "texto"], ["Notícias", "lista"]],
  commodities: [["Cotação", "grafico"], ["Rentabilidade", "kpis"], ["Comparação com outros índices", "grafico"], ["Sobre a commodity", "texto"], ["Outras commodities", "lista"]],
  moedas: [["Cotação", "grafico"], ["Comparação com índices", "grafico"], ["Conversor", "kpis"], ["Sobre a moeda", "texto"], ["Outras moedas", "lista"]],
  reits: [["Cotação", "grafico"], ["Indicadores", "grupos"], ["Dividendos", "tabela"], ["Sobre o REIT", "texto"]]
};
var CARTEIRA = [["Patrimônio e resultado (30 dias)", "kpis"], ["Rentabilidade contra o CDI", "grafico"], ["Resumo do portfólio", "tabela"], ["Alocação patrimonial", "tabela"], ["Evolução patrimonial", "grafico"], ["Resultado e rentabilidade, mensal e anual", "tabela"], ["Proventos recebidos e a receber", "tabela"], ["Volatilidade, Sharpe e drawdown", "kpis"], ["Liquidez da carteira", "tabela"], ["Alocação por custodiante", "tabela"], ["Rebalanceamento sugerido pela meta", "tabela"], ["Isentômetro (vendas no mês)", "kpis"]];

/* monta a lista de páginas (usada pelo roteador e pela página "Mapa do site") */
var PAGES = [];
function pg(r, t, sec, tipo, plano, fonte, extra) { var o = { r: r, t: t, sec: sec, tipo: tipo, plano: plano, fonte: fonte }; if (extra) for (var k in extra) o[k] = extra[k]; PAGES.push(o); }
(function () {
  pg("", "Visão geral do mercado", "Mercado", "home", "free", "Brapi, B3, BCB");
  Object.keys(CL).forEach(function (c) {
    var k = CL[c];
    pg(c, k.n, "Mercado", "hub", "free", "Brapi, B3", { cl: c });
    if (k.rank.length) pg(c + "/rankings", "Rankings de " + k.n, k.n, "rankings", "free", "Brapi", { cl: c });
    k.rank.forEach(function (x) { pg(c + "/rankings/" + x[1], x[0], k.n, "ranking", x[1] === "buy-and-hold" ? "pro" : "free", "Brapi", { cl: c }); });
    k.lst.forEach(function (x) { pg(c + "/" + x[1], x[0], k.n, "ranking", "free", "Brapi, B3", { cl: c }); });
  });
  pg("acoes/indice-basileia", "Índice de Basileia dos bancos", "Ações", "ranking", "free", "Banco Central", { cl: "acoes", cols: ["Banco", "Índice de Basileia", "Valor de mercado", "P/L", "P/VP", "ROE", "DY"] });
  pg("reits", "REITs", "Mercado", "ranking", "depois", "Brapi (EUA)", { cl: "reits" });
  pg("fundos", "Fundos de investimento", "Mercado", "ranking", "depois", "CVM", { cl: "fundos" });
  Object.keys(GRUPOS).forEach(function (g) { pg(g, GRUPOS[g].n, "Mercado", "grupo", "free", g === "moedas" ? "BCB" : "Brapi, B3, BCB", { g: g }); });
  pg("renda-fixa", "Renda fixa", "Mercado", "rendafixa", "depois", "Anbima, emissores");
  pg("tesouro-direto", "Tesouro Direto", "Mercado", "tesouro", "free", "brapi.dev");
  pg("rastreador", "Rastreador de ativos", "Ferramentas", "rastreador", "pro", "Brapi", { abas: ["acoes", "fiis", "stocks", "reits", "bdrs"] });
  pg("comparador", "Comparador de ativos", "Ferramentas", "comparador", "free", "Brapi", { abas: ["acoes", "fiis", "stocks", "reits", "etfs", "bdrs"] });
  pg("agenda-dividendos", "Agenda de dividendos", "Ferramentas", "agenda", "free", "Brapi, B3", { abas: ["acoes", "fiis", "bdrs", "etfs", "stocks"] });
  pg("radar-dividendos", "Radar de dividendos inteligente", "Ferramentas", "radar", "pro", "Calculado do histórico de proventos", { abas: ["acoes", "stocks", "reits", "etfs"] });
  pg("agenda-resultados", "Agenda de resultados", "Ferramentas", "resultados", "free", "B3, CVM");
  pg("fatos-relevantes", "Fatos relevantes e comunicados", "Ferramentas", "fatos", "free", "CVM", { abas: ["acoes", "fiis", "etfs"] });
  pg("small-caps", "Listas de small caps", "Ferramentas", "ranking", "free", "Brapi, B3", { cl: "acoes" });
  pg("ipos", "Próximos IPOs", "Ferramentas", "ipos", "depois", "B3, CVM");
  pg("preco-alvo", "Meu preço-alvo", "Ferramentas", "preco", "pro", "Brapi");
  pg("carteiras-recomendadas", "Carteiras recomendadas das casas", "Ferramentas", "casas", "pro", "o que cada casa publicar, com nome e data");
  pg("calculadoras", "Calculadoras", "Ferramentas", "calcs", "free", "Fórmulas públicas");
  CALCS.forEach(function (c) { pg("calculadoras/" + c[0], c[1], "Calculadoras", "calc", "free", "Fórmula pública", { desc: c[2] }); });
  pg("carteira", "Resumo da carteira", "Minha carteira", "carteira", "free", "Lançamentos do usuário + Brapi");
  [["rentabilidade", "Rentabilidade", "free", "Lançamentos + Brapi + BCB (CDI, IPCA)"], ["patrimonio", "Patrimônio", "free", "Lançamentos + Brapi"], ["lancamentos", "Lançamentos", "free", "Entrada manual, planilha e nota de corretagem"], ["proventos", "Proventos", "free", "Lançamentos + Brapi"], ["rebalanceamento", "Rebalanceamento", "pro", "Metas do usuário + Brapi"], ["metas", "Metas", "pro", "Dados do usuário"], ["imposto-de-renda", "Imposto de renda", "depois", "Lançamentos completos"], ["integracao-b3", "Integração B3", "depois", "B3 (credenciamento)"], ["favoritos", "Favoritos", "free", "Dados do usuário"]].forEach(function (x) { pg("carteira/" + x[0], x[1], "Minha carteira", "carteiraSub", x[2], x[3]); });
  pg("iniciante", "Guia do iniciante", "Aprender", "educ", "free", "Conteúdo próprio");
  pg("cursos", "Cursos", "Aprender", "educ", "depois", "Conteúdo próprio");
  pg("noticias", "Notícias", "Aprender", "educ", "free", "brapi.dev");
  pg("artigos", "Artigos", "Aprender", "educ", "free", "Conteúdo próprio");
  pg("mapa", "Mapa do site", "Conta", "mapa", "free", "-");
})();
