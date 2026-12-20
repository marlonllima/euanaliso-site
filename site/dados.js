/* DADOS DE EXEMPLO — só para o protótipo ficar parecido com o site real. Nenhum número aqui é cotação.
   No site de verdade isso vem da brapi Pro (dado de mercado licenciado), nunca do Yahoo. */
window.EX = {
  idx: [
    {n:"Ibovespa", v:"128.450", c:-0.42}, {n:"Dólar", v:"R$ 5,71", c:0.18}, {n:"Selic", v:"15,00%", c:null},
    {n:"IFIX", v:"3.612", c:0.31}, {n:"S&P 500", v:"6.015", c:-0.85}, {n:"Bitcoin", v:"US$ 91.200", c:-1.9}
  ],
  ativos: [
    {t:"PETR4", n:"Petrobras PN",      cl:"acoes", s:"Petróleo e gás",  p:38.10, c:-0.24, dy:12.4, pl:5.1,  pvp:1.1, roe:22.0, vm:"498 bi"},
    {t:"VALE3", n:"Vale ON",           cl:"acoes", s:"Mineração",       p:61.40, c:1.15,  dy:8.2,  pl:6.4,  pvp:1.3, roe:19.5, vm:"280 bi"},
    {t:"ITUB4", n:"Itaú Unibanco PN",  cl:"acoes", s:"Bancos",          p:33.80, c:-0.60, dy:6.1,  pl:8.7,  pvp:1.9, roe:21.2, vm:"340 bi"},
    {t:"BBAS3", n:"Banco do Brasil ON",cl:"acoes", s:"Bancos",          p:24.90, c:-1.10, dy:9.8,  pl:4.2,  pvp:0.7, roe:17.0, vm:"142 bi"},
    {t:"WEGE3", n:"WEG ON",            cl:"acoes", s:"Bens de capital", p:44.20, c:0.52,  dy:1.9,  pl:24.0, pvp:7.2, roe:31.0, vm:"185 bi"},
    {t:"SBSP3", n:"Sabesp ON",         cl:"acoes", s:"Saneamento",      p:118.00,c:-4.27, dy:2.6,  pl:13.5, pvp:2.2, roe:16.8, vm:"80 bi"},
    {t:"EMBJ3", n:"Embraer ON",        cl:"acoes", s:"Aeroespacial",    p:68.30, c:3.65,  dy:0.9,  pl:21.0, pvp:4.8, roe:22.1, vm:"50 bi"},
    {t:"GGBR4", n:"Gerdau PN",         cl:"acoes", s:"Siderurgia",      p:19.10, c:-3.16, dy:7.0,  pl:9.9,  pvp:0.9, roe:9.5,  vm:"38 bi"},
    {t:"KNCR11",n:"Kinea Rendimentos", cl:"fiis",  s:"Papel (CRI)",     p:103.20,c:-0.10, dy:12.1, pl:null, pvp:1.00,roe:null, vm:"6,3 bi"},
    {t:"HGLG11",n:"Pátria Logística",    cl:"fiis",  s:"Logística",       p:156.40,c:-0.45, dy:8.6,  pl:null, pvp:0.95,roe:null, vm:"5,1 bi"},
    {t:"BTLG11",n:"BTG Logística",     cl:"fiis",  s:"Logística",       p:99.80, c:-0.20, dy:8.9,  pl:null, pvp:0.96,roe:null, vm:"4,2 bi"},
    {t:"MXRF11",n:"Maxi Renda",        cl:"fiis",  s:"Híbrido",         p:9.62,  c:-0.31, dy:12.6, pl:null, pvp:0.99,roe:null, vm:"3,0 bi"},
    {t:"XPML11",n:"XP Malls",          cl:"fiis",  s:"Shoppings",       p:108.50,c:-0.80, dy:9.1,  pl:null, pvp:0.94,roe:null, vm:"4,4 bi"},
    {t:"IVVB11",n:"iShares S&P 500",   cl:"etfs",  s:"Exterior",        p:469.70,c:-1.04, dy:0,    pl:null, pvp:null,roe:null, vm:"—"},
    {t:"BOVA11",n:"iShares Ibovespa",  cl:"etfs",  s:"Brasil",          p:167.55,c:-0.69, dy:0,    pl:null, pvp:null,roe:null, vm:"—"},
    {t:"GOLD11",n:"Trend Ouro",        cl:"etfs",  s:"Commodities",     p:22.34, c:1.73,  dy:0,    pl:null, pvp:null,roe:null, vm:"—"},
    {t:"NASD11",n:"Trend Nasdaq",      cl:"etfs",  s:"Exterior",        p:21.40, c:-1.70, dy:0,    pl:null, pvp:null,roe:null, vm:"—"},
    {t:"DIVO11",n:"It Now IDIV",       cl:"etfs",  s:"Dividendos",      p:121.35,c:-0.41, dy:7.8,  pl:null, pvp:null,roe:null, vm:"—"}
  ]
};
window.fmt = {
  pct: function(v, sinal){ if (v == null) return "—"; var s = Math.abs(v).toFixed(2).replace(".", ",") + "%"; return (v > 0 && sinal !== false ? "+" : v < 0 ? "−" : "") + s; },
  num: function(v, d){ return v == null ? "—" : v.toFixed(d == null ? 2 : d).replace(".", ","); },
  brl: function(v){ return "R$ " + v.toFixed(v && Math.abs(v) < 0.01 ? 4 : 2).replace(".", ",").replace(/\B(?=(\d{3})+(?!\d))/g, "."); },
  cls: function(v){ return v > 0 ? "pos" : v < 0 ? "neg" : ""; }
};

/* logo do ativo: empresas e fundos pela brapi (uso em contexto financeiro), cripto pelo pacote livre cryptocurrency-icons.
   Se a imagem faltar, ficam as iniciais. */
window.logo = function(t, cls){
  var CORES = ["#2D5A4C","#3E6C8F","#8A5A44","#5B4B8A","#7A6A2F","#9A4455","#2F6F6A","#4A4F5C"];
  var BDR = {NVDA:"NVDC34", GOOGL:"GOGL34", AMZN:"AMZO34", KO:"COCA34", PG:"PGCO34"};
  var CRIPTO = ["BTC","ETH","USDT","BNB","SOL"];
  var EU = window.EU_LOGO || {}, tem = !(t in EU) || EU[t]; if (EU[t]) BDR[t] = EU[t];
  var s = 0; for (var i = 0; i < t.length; i++) s += t.charCodeAt(i) * (i + 1);
  var src = CRIPTO.indexOf(t) > -1 ? "https://cdn.jsdelivr.net/npm/cryptocurrency-icons@0.18.1/svg/color/" + t.toLowerCase() + ".svg"
                                   : "https://icons.brapi.dev/icons/" + (BDR[t] || t) + ".svg";
  return '<span class="bd ' + (cls || "") + '" style="background:' + CORES[s % CORES.length] + '">' + t.slice(0, 2) + (!tem ? '</span>' :
    '<img src="' + src + '" alt="" loading="lazy" onerror="this.remove()" onload="this.parentNode.classList.add(\'ok\')"></span>');
};
