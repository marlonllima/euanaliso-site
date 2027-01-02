/* Esqueleto da plataforma euanaliso: roteador por # e um desenhista por tipo de página. Nenhum número real aqui: tudo é estrutura. */
(function () {
function cap1(x) { x = String(x || ""); return x.charAt(0).toUpperCase() + x.slice(1); }
  var $ = function (s, e) { return (e || document).querySelector(s); };
  var esc = window.EU_ESC;
  var PL = { free: ["Grátis", "free"], pro: ["Pro", "pro"], depois: ["Depois", "dep"] };
  var NOME_CL = { acoes: "Ações", fiis: "FIIs", stocks: "Stocks", bdrs: "BDRs", etfs: "ETFs", criptomoedas: "Criptomoedas", reits: "REITs" };
  var HOJE = "05/12/2026";

  function chip() { return ""; }
  function sh(w) { return '<i class="sh" style="width:' + (w || 60) + '%"></i>'; }
  function lk(r, t, cls) { return '<a ' + (cls ? 'class="' + cls + '" ' : '') + 'href="#/' + r + '">' + t + '</a>'; }
  function card(t, body, dir, id) { return '<section class="card"' + (id ? ' id="' + id + '"' : '') + '><header><h3>' + t + '</h3><div>' + (dir || "") + '</div></header><div class="cb">' + body + '</div></section>'; }
  function tabela(cols, n, ativo) {
    var th = cols.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join("");
    var tr = ""; for (var i = 0; i < (n || 6); i++) {
      tr += "<tr>" + cols.map(function (c, j) {
        if (j === 0 && ativo !== false) return '<td><span class="av sh"></span><span class="two">' + sh(46) + sh(30) + '</span></td>';
        return '<td>' + sh(34 + ((i * 7 + j * 13) % 46)) + '</td>';
      }).join("") + "</tr>";
    }
    return '<div class="tw"><table class="tb"><thead><tr>' + th + '</tr></thead><tbody>' + tr + '</tbody></table></div>';
  }
  function grafico(per) {
    var g = ""; for (var i = 0; i < 5; i++) g += '<line x1="0" x2="900" y1="' + (30 + i * 55) + '" y2="' + (30 + i * 55) + '"/>';
    return '<div class="gh"><span class="mut">Variação no período ' + sh(10) + '</span><div class="per">' + (per || ["1M", "6M", "1A", "5A", "Máx"]).map(function (p, i) { return '<b class="' + (i === 2 ? "on" : "") + '">' + p + '</b>'; }).join("") + '</div></div><svg class="gr" viewBox="0 0 900 260" preserveAspectRatio="none">' + g + '<path d="M0 200 C120 170 180 210 300 150 S520 110 640 130 S820 60 900 80" fill="none"/></svg>';
  }
  function kpis(n) { var s = ""; for (var i = 0; i < (n || 4); i++) s += '<div class="kp"><small>' + sh(60) + '</small><b>' + sh(40) + '</b></div>'; return '<div class="kps">' + s + '</div>'; }
  function lista(n) { var s = ""; for (var i = 0; i < (n || 5); i++) s += '<div class="li"><span class="dot"></span>' + sh(40 + (i * 11) % 40) + '</div>'; return s; }
  function texto() { return sh(100) + sh(94) + sh(88) + sh(60); }
  function meses() { var m = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"]; return '<div class="mes">' + m.map(function (x) { return '<div><small>' + x + '</small>' + sh(70) + '</div>'; }).join("") + '</div>'; }
  function grupos() { return '<div class="grp">' + ["Valuation", "Eficiência", "Rentabilidade", "Dividendos", "Endividamento", "Crescimento"].map(function (g) { return '<div><h4>' + g + '</h4>' + [1, 2, 3, 4].map(function () { return '<div class="ln">' + sh(50) + sh(16) + '</div>'; }).join("") + '</div>'; }).join("") + '</div>'; }
  var BLOCO = { grafico: grafico, kpis: kpis, lista: lista, texto: texto, meses: meses, grupos: grupos, tabela: function () { return tabela(["Período", "Valor", "Variação", "Observação"], 5, false); } };
  function bloco(t, k, i) { return card(t, (BLOCO[k] || texto)(), "", "s" + i); }

  function cab(p, extra) {
    var mig = '<a href="#/">Início</a> › ' + (p.sec && p.sec !== p.t ? esc(p.sec) + ' › ' : "") + esc(p.t);
    return '<div class="crumb">' + mig + '</div><div class="ph"><div><h1>' + esc(p.t) + '</h1>' + (p.desc ? '<p class="sub">' + esc(p.desc) + '</p>' : '') + '</div><div class="meta">' + chip(p.plano)  + '</div></div>' + (extra || "");
  }
  function abas(p, c, base) {
    if (!p.abas) return "";
    return '<div class="tabs">' + p.abas.map(function (a) { return '<a class="' + (a === c ? "on" : "") + '" href="#/' + p.r + '?c=' + a + '">' + NOME_CL[a] + '</a>'; }).join("") + '</div>';
  }
  var FAQ = card("Dúvidas comuns", ["O que este ranking mostra?", "De onde vêm os dados e com que atraso?", "Isto é recomendação de investimento?"].map(function (q) { return '<div class="faq"><b>' + q + '</b>' + sh(80) + sh(55) + '</div>'; }).join(""));
  var AVISO = '<p class="aviso">Conteúdo informativo, sem recomendação de investimento.</p>';

  /* ---------- tipos de página ---------- */
  var R = {};
  R.home = function (p) {
    var ind = [["Ibovespa", "ibov"], ["IFIX", "ifix"], ["Dólar", "dolar"], ["Euro", "euro"], ["Selic", "selic"], ["CDI", "cdi"], ["IPCA", "ipca"], ["Bitcoin", "bitcoin"], ["S&P 500", "spx"]];
    var tiles = '<div class="tiles">' + ind.map(function (x) { return '<div class="tile"><small>' + x[0] + '</small><b>' + sh(60) + '</b>' + sh(30) + '</div>'; }).join("") + '</div>';
    var rk = card("Rankings", '<div class="tabs sm">' + ["Ações", "FIIs", "Stocks", "Cripto"].map(function (x, i) { return '<a class="' + (i ? "" : "on") + '">' + x + '</a>'; }).join("") + '</div><div class="cols3">' + ["Maior valor de mercado", "Maiores dividend yield", "Maiores receitas"].map(function (t) { return '<div><h4>' + t + '</h4>' + lista(5) + '</div>'; }).join("") + '</div>', lk("acoes/rankings", "Ver rankings", "mais"));
    var ag = card("Agenda de dividendos", tabela(["Empresa", "Data com", "Pagamento", "Valor"], 5), lk("agenda-dividendos", "Ver agenda", "mais"));
    var fe = card("Ferramentas em destaque", '<div class="gridl">' + [["carteira", "Minha carteira"], ["rastreador", "Rastreador de ativos"], ["comparador", "Comparador"], ["radar-dividendos", "Radar de dividendos"], ["preco-alvo", "Meu preço-alvo"], ["calculadoras", "Calculadoras"]].map(function (x) { return lk(x[0], x[1], "tl"); }).join("") + '</div>');
    var nt = card("Notícias", lista(5), lk("noticias", "Ver notícias", "mais"));
    var up = card("Atualizações da plataforma", '<div class="up"><small>' + HOJE + '</small><b>Esqueleto da plataforma</b><span>Organização completa de páginas. Dados reais entram uma aba por vez.</span></div>');
    return '<div class="ph"><div><h1>Visão geral do mercado</h1><p class="sub">Atualizado em ' + HOJE + ' · dados de exemplo (esqueleto)</p></div></div>' + tiles + '<div class="two-c"><div>' + rk + ag + '</div><div>' + fe + nt + up + '</div></div>' + AVISO;
  };
  R.hub = function (p) {
    if (p.cl === "fiis" && window.EU_FIIS) return cab(p) + EU_FIIS.html() + AVISO;
    if (p.cl === "acoes" && window.EU_ACOES) return cab(p) + EU_ACOES.html() + AVISO;
    var k = CL[p.cl];
    var bus = card("Mais buscados", k.bus.map(function (t) { return '<a class="rowt" href="#/' + p.cl + '/' + t.toLowerCase() + '"><span class="av sh"></span><b>' + t + '</b>' + sh(18) + '<em class="pill sh"></em></a>'; }).join(""), lk(p.cl + "/rankings", "Ver todos", "mais"));
    var lst = k.lst.length ? card(p.cl === "fiis" ? "Tipo e segmento" : p.cl === "etfs" ? "Categorias" : "Setores", k.lst.map(function (x) { return lk(p.cl + "/" + x[1], x[0], "tl"); }).join("")) : "";
    var rk = k.rank.length ? card("Rankings", k.rank.map(function (x) { return lk(p.cl + "/rankings/" + x[1], x[0], "tl"); }).join(""), lk(p.cl + "/rankings", "Ver todos", "mais")) : "";
    var fe = card("Ferramentas", k.ferr.map(function (x) { return lk(x[1], x[0], "tl"); }).join(""));
    return cab(p) + '<div class="three">' + bus + '<div>' + lst + rk + '</div>' + fe + '</div>' + card("Todos os ativos (" + k.n + ")", tabela(COLS[p.cl] || COLS.acoes, 8), '<span class="mut">filtro, busca e exportação no Pro</span>') + AVISO;
  };
  R.rankings = function (p) {
    var k = CL[p.cl];
    return cab(p) + '<div class="gridc">' + k.rank.map(function (x) { return '<a class="tc" href="#/' + p.cl + '/rankings/' + x[1] + '"><b>' + x[0] + '</b><span>Ver ranking completo</span></a>'; }).join("") + '</div>';
  };
  R.ranking = function (p) {
    var cols = p.cols || COLS[p.cl] || COLS.acoes;
    var fil = '<div class="filt"><span class="chip f">Todos os setores</span><span class="chip f">Valor de mercado</span><span class="chip f">Dividend yield</span><span class="chip f">+ filtro</span></div>';
    return cab(p) + fil + card("Ranking", tabela(cols, 10), '<span class="mut">Grátis: 10 linhas · Pro: lista completa e exportação</span>') + card("Como funciona o ranking", texto()) + FAQ + AVISO;
  };
  R.grupo = function (p) {
    var g = GRUPOS[p.g];
    return cab(p) + '<div class="gridc">' + g.itens.map(function (x) { return '<a class="tc" href="#/' + p.g + '/' + x[1] + '"><b>' + x[0] + '</b>' + sh(50) + sh(30) + '</a>'; }).join("") + '</div>';
  };
  R.ficha = function (p, cl, t) {
    var pronta = cl === "acoes" && window.EU_FICHA && EU_FICHA.html(t);
    if (pronta) return pronta + AVISO;
    var nome = (NOME_CL[cl] || (GRUPOS[cl] && GRUPOS[cl].n) || cl);
    var sec = FICHA[cl] || FICHA.acoes;
    var nav = '<div class="fnav">' + sec.map(function (s, i) { return '<a data-go="s' + i + '">' + s[0] + '</a>'; }).join("") + '</div>';
    var hd = '<div class="crumb"><a href="#/">Início</a> › <a href="#/' + cl + '">' + nome + '</a> › ' + esc(t.toUpperCase()) + '</div>' +
      '<div class="card fh"><span class="av lg sh"></span><div><h1>' + esc(t.toUpperCase()) + ' <small class="mut">' + sh(20) + '</small></h1><div class="mut">' + nome + ' · ' + sh(14) + '</div></div><div class="px"><b>' + sh(40) + '</b>' + sh(20) + '<small class="mut">Atualizado em ' + HOJE + ' (exemplo)</small></div><div class="acts"><a class="btn o" href="#/preco-alvo">Meu preço-alvo</a><a class="btn o" href="#/comparador">Comparar</a><a class="btn p" href="#/carteira/lancamentos">Adicionar à carteira</a></div></div>';
    return hd + nav + '<div class="stack">' + sec.map(function (s, i) { return bloco(s[0], s[1], i); }).join("") + '</div>' + AVISO;
  };
  R.rastreador = function (p, q) {
    var c = q.get("c") || p.abas[0];
    var fil = '<div class="filt">' + ["Valor de mercado", "P/L", "P/VP", "Dividend yield", "ROE", "Margem líquida", "Setor"].map(function (f) { return '<span class="chip f">' + f + '</span>'; }).join("") + '<a class="btn o sm">Salvar filtro</a></div>';
    return cab(p) + abas(p, c) + fil + card("Resultado do filtro", tabela(COLS[c], 10)) + card("Como funciona o rastreador", texto()) + AVISO;
  };
  R.comparador = function (p, q) {
    var c = q.get("c") || p.abas[0], ind = ["Preço", "Variação 12m", "Dividend yield", "P/L", "P/VP", "ROE", "Margem líquida", "Dívida líquida / Ebitda", "Valor de mercado"];
    var slots = '<div class="slots">' + [1, 2, 3].map(function (i) { return '<div class="slot">+ Adicionar ativo ' + i + '</div>'; }).join("") + '<span class="mut">Grátis: 2 ativos · Pro: até 8</span></div>';
    var tb = '<div class="tw"><table class="tb"><thead><tr><th>Indicador</th><th>Ativo 1</th><th>Ativo 2</th><th>Ativo 3</th></tr></thead><tbody>' + ind.map(function (x, i) { return '<tr><td>' + x + '</td><td>' + sh(50) + '</td><td>' + sh(50) + '</td><td>' + sh(50) + '</td></tr>'; }).join("") + '</tbody></table></div>';
    return cab(p) + abas(p, c) + slots + card("Comparação da rentabilidade", grafico()) + card("Indicadores lado a lado", tb) + card("Comparação com índices (CDI, IPCA, Ibovespa, IFIX, IDIV)", grafico(["2A", "5A", "10A"])) + AVISO;
  };
  R.agenda = function (p, q) {
    var c = q.get("c") || p.abas[0];
    var mes = '<div class="tabs sm">' + ["Nov/2026", "Dez/2026", "Jan/2027", "Fev/2027", "Mar/2027"].map(function (m, i) { return '<a class="' + (i === 1 ? "on" : "") + '">' + m + '</a>'; }).join("") + '</div>';
    return cab(p) + abas(p, c) + mes + card("Proventos anunciados", tabela(["Empresa", "Data com", "Data de pagamento", "Tipo", "Valor"], 10)) + card("Como funciona", texto()) + AVISO;
  };
  R.radar = function (p, q) {
    var c = q.get("c") || p.abas[0], m = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
    var tb = '<div class="tw"><table class="tb"><thead><tr><th>Empresa</th>' + m.map(function (x) { return '<th>' + x + '</th>'; }).join("") + '</tr></thead><tbody>' + [1, 2, 3, 4, 5, 6, 7, 8].map(function () { return '<tr><td><span class="av sh"></span><span class="two">' + sh(46) + sh(30) + '</span></td>' + m.map(function (x, i) { return '<td><span class="dt ' + (i % 3 === 0 ? "on" : "") + '"></span></td>'; }).join("") + '</tr>'; }).join("") + '</tbody></table></div>';
    return cab(p) + abas(p, c) + card("Meses prováveis de pagamento", tb, '<span class="mut">Estimativa pelo histórico de proventos, não é promessa</span>') + card("Como funciona o radar", texto()) + AVISO;
  };
  R.resultados = function (p) { return cab(p) + card("Resultados do 4º trimestre de 2026", tabela(["Empresa", "Data de publicação", "Período", "Status"], 10)) + card("Como ler um balanço", texto()) + AVISO; };
  R.fatos = function (p, q) { var c = q.get("c") || p.abas[0]; return cab(p) + abas(p, c) + card("Comunicados recentes", tabela(["Empresa", "Descrição", "Data", "Link"], 10)) + AVISO; };
  R.ipos = function (p) { return cab(p) + '<div class="gridc">' + [1, 2, 3].map(function () { return '<div class="tc"><b>' + sh(60) + '</b>' + sh(40) + sh(80) + '</div>'; }).join("") + '</div>' + card("O que é um IPO", texto()) + FAQ; };
  R.preco = function (p) {
    var f = '<div class="form">' + ["Ativo", "Preço-alvo (R$)", "Alerta por (site, e-mail, Telegram)"].map(function (x) { return '<label>' + x + '<span class="inp"></span></label>'; }).join("") + '<a class="btn p">Criar preço-alvo</a></div>';
    return cab(p) + card("Novo preço-alvo", f) + card("Seus alertas", tabela(["Ativo", "Preço atual", "Preço-alvo", "Distância", "Alerta"], 4), '<span class="mut">Grátis: 5 alertas · Pro: ilimitados</span>') + '<p class="aviso">O preço-alvo é definido por você. O euanaliso não sugere valores.</p>';
  };
  R.casas = function (p) { return cab(p) + card("Carteiras das casas", "Em breve."); };
  R.calcs = function (p) { return cab(p) + '<div class="gridc">' + CALCS.map(function (c) { return '<a class="tc" href="#/calculadoras/' + c[0] + '"><b>' + c[1] + '</b><span>' + c[2] + '</span></a>'; }).join("") + '</div>'; };
  R.calc = function (p) {
    var f = '<div class="form">' + ["Valor inicial", "Aporte mensal", "Taxa ao ano", "Prazo (meses)"].map(function (x) { return '<label>' + x + '<span class="inp"></span></label>'; }).join("") + '<a class="btn p">Calcular</a></div>';
    return cab(p) + '<div class="two-c"><div>' + card("Parâmetros", f) + card("Resultado", kpis(3)) + '</div><div>' + card("Gráfico", grafico(["Gráfico", "Tabela"])) + card("Como funciona o cálculo", texto()) + '</div></div>' + AVISO;
  };
  R.rendafixa = function (p) {
    var t = '<div class="filt">' + RF.tipos.concat(RF.idx).map(function (x) { return '<span class="chip f">' + x + '</span>'; }).join("") + '</div>';
    return cab(p) + t + card("Títulos de renda fixa", tabela(["Ativo", "Emissor", "Rentabilidade bruta", "Rentabilidade líquida", "Mínimo", "Vencimento", "Risco"], 8)) + card("Como funciona", texto()) + FAQ;
  };
  R.tesouro = function (p) {
    var t = '<div class="filt">' + TD.tipos.map(function (x) { return '<span class="chip f">' + x + '</span>'; }).join("") + '</div>';
    return cab(p) + t + card("Títulos disponíveis", tabela(["Título", "Rentabilidade anual", "Rentabilidade estimada", "Preço (unidade)", "Vencimento"], 8)) + card("Quanto rende e quanto paga de imposto", tabela(["Dias", "Alíquota", "Dias", "Alíquota"], 4, false)) + FAQ;
  };
  /* ---------- carteiras (exemplo): o seletor é funcional, os números continuam placeholders ---------- */
  var EXEMPLO = false; try { EXEMPLO = sessionStorage.getItem("eu_exemplo") === "1"; } catch (e) { }
  var CARTS = EXEMPLO ? [{ id: "b3", n: "Carteira B3", o: "B3" }, { id: "man", n: "Carteira manual", o: "Manual" }, { id: "out", n: "Outra corretora", o: "Manual" }] : [{ id: "man", n: "Minha carteira", o: "Manual" }];
  var EST = { cur: EXEMPLO ? "todas" : "man" };
  if (!EXEMPLO) try {
    var sv = JSON.parse(localStorage.getItem("eu_cart") || "null");
    if (sv && sv.carts) { /* carteiras de demonstração de versões antigas não entram na conta da pessoa */
      var cs = sv.carts.filter(function (c) { return c.id !== "b3" && c.id !== "out"; });
      if (cs.length) { CARTS = cs; EST.cur = sv.cur === "todas" || cs.some(function (c) { return c.id === sv.cur; }) ? sv.cur : cs[0].id; }
    }
  } catch (e) { }
  function salvar() { if (EXEMPLO) return; try { localStorage.setItem("eu_cart", JSON.stringify({ carts: CARTS, cur: EST.cur })); } catch (e) { } }
  function atual() { return CARTS.filter(function (c) { return c.id === EST.cur; })[0] || null; }
  function wsHtml() {
    var c = atual();
    var op = function (id, n, s, on) { return '<button class="wo' + (on ? " on" : "") + '" type="button" data-c="' + id + '"><b>' + esc(n) + '</b><small>' + s + '</small></button>'; };
    return '<button class="wb" type="button"><span class="wi">▤</span><span class="wn"><small>Carteira</small><b>' + (c ? esc(c.n) : "Todas as carteiras") + '</b></span><i class="chev"></i></button><div class="wl">' +
      op("todas", "Todas as carteiras", "Visão consolidada · " + CARTS.length + " carteiras", !c) +
      CARTS.map(function (x) { return op(x.id, x.n, x.o === "B3" ? "Sincronizada com a B3 · somente leitura" : "Lançamentos manuais", c && c.id === x.id); }).join("") +
      '<button class="wo add" type="button" data-c="nova">+ Criar nova carteira</button>' +
      (EXEMPLO ? "" : '<button class="wo add" type="button" data-c="gerenciar">Gerenciar carteiras</button>') + '</div>';
  }
  /* janela "Gerenciar carteiras": renomear, excluir e apagar tudo (só na carteira da pessoa, nunca no exemplo) */
  var CHAVES_CART = ["eu_lanc", "eu_cart", "eu_fav", "eu_meta", "eu_metas_cl", "eu_metas_setor", "eu_pm", "eu_alvos", "eu_ir", "eu_rf"];
  function lancsSalvos() { try { return JSON.parse(localStorage.getItem("eu_lanc") || "[]") || []; } catch (e) { return []; } }
  /* excluir a conta: só quem está logado; confirma digitando o e-mail da conta */
  function zonaConta(conf) {
    var u = window.EU_CONTA && window.EU_CONTA.logado && window.EU_CONTA.excluirConta ? window.EU_CONTA.usuario : null;
    if (!u || !u.email) return "";
    return '<div class="mdl-z"><b>Excluir minha conta</b><span class="mut">Apaga de vez a sua conta e todos os dados guardados nela (carteiras, lançamentos, favoritos, metas e alertas). Não dá para desfazer.</span>' +
      (conf === "conta"
        ? '<div class="mdl-q"><span>Para confirmar, digite o e-mail da conta: <b>' + esc(u.email) + '</b></span><input class="inp" id="ex-mail" type="email" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Digite o e-mail da conta para confirmar"><div><button type="button" class="btn o sm dg" data-a="excluir-conta" id="ex-sim" disabled>Excluir minha conta para sempre</button> <button type="button" class="btn o sm" data-a="nao">Cancelar</button></div></div>'
        : '<div><button type="button" class="btn o sm dg" data-a="conta">Excluir minha conta</button></div>') + '</div>';
  }
  function gerenciar() {
    if (EXEMPLO || document.querySelector(".mdl")) return;
    var m = document.createElement("div"), conf = null, aviso = "", erro = "";
    m.className = "mdl";
    function fecha() { document.removeEventListener("keydown", tecla); m.remove(); }
    function tecla(e) { if (e.key === "Escape") fecha(); }
    function desenha() {
      var ls = lancsSalvos(), unica = CARTS.length === 1;
      m.innerHTML = '<div class="mdl-c" role="dialog" aria-modal="true" aria-label="Gerenciar carteiras"><header><b>Gerenciar carteiras</b><button type="button" class="mdl-x" data-a="fecha" aria-label="Fechar">×</button></header>' +
        (aviso ? '<p class="mdl-ok">' + esc(aviso) + '</p>' : "") + (erro ? '<p class="mdl-er" role="alert">' + esc(erro) + '</p>' : "") +
        CARTS.map(function (c, i) {
          var n = ls.filter(function (l) { return l.cart === c.id; }).length, rotulo = n + (n === 1 ? " lançamento" : " lançamentos");
          var q = conf === "c" + i ? '<div class="mdl-q"><span>' + (unica ? "Apagar " + rotulo + " desta carteira?" : "Excluir “" + esc(c.n) + "” com " + rotulo + "?") + " Não dá para desfazer.</span><div><button type=\"button\" class=\"btn o sm dg\" data-a=\"sim\">" + (unica ? "Sim, apagar" : "Sim, excluir") + '</button> <button type="button" class="btn o sm" data-a="nao">Cancelar</button></div></div>' : "";
          return '<div class="mdl-r" data-i="' + i + '"><input class="inp" value="' + esc(c.n) + '" maxlength="40" aria-label="Nome da carteira"><small class="mut">' + rotulo + '</small><div><button type="button" class="btn o sm" data-a="ren">Salvar nome</button> <button type="button" class="btn o sm dg" data-a="del">' + (unica ? "Esvaziar" : "Excluir") + '</button></div>' + q + '</div>';
        }).join("") +
        '<div class="mdl-z"><b>Apagar tudo</b><span class="mut">Remove carteiras, lançamentos, favoritos, metas e alertas da sua conta.</span>' +
        (conf === "tudo" ? '<div class="mdl-q"><span>Apagar todos os seus dados da carteira? Não dá para desfazer.</span><div><button type="button" class="btn o sm dg" data-a="sim">Sim, apagar tudo</button> <button type="button" class="btn o sm" data-a="nao">Cancelar</button></div></div>' : '<div><button type="button" class="btn o sm dg" data-a="tudo">Apagar todos os meus dados da carteira</button></div>') + '</div>' + zonaConta(conf) + '</div>';
    }
    /* o botão de excluir a conta só liga quando o e-mail digitado é o da conta */
    m.addEventListener("input", function (e) {
      if (e.target.id !== "ex-mail") return;
      var u = window.EU_CONTA && window.EU_CONTA.usuario, b = m.querySelector("#ex-sim");
      if (b && u) b.disabled = e.target.value.trim().toLowerCase() !== String(u.email || "").toLowerCase();
    });
    function apagaConta() {
      var inp = m.querySelector("#ex-mail"), b = m.querySelector("#ex-sim");
      if (!inp || !b || b.disabled || !window.EU_CONTA) return;
      b.disabled = true; b.textContent = "Excluindo…";
      window.EU_CONTA.excluirConta(inp.value.trim()).then(function () {
        m.innerHTML = '<div class="mdl-c" role="dialog" aria-modal="true" aria-label="Conta excluída"><p class="mdl-ok">Conta excluída. Seus dados foram apagados. Levando você para a página inicial…</p></div>';
        setTimeout(function () { location.href = ((window.EU_CFG || {}).base || "") + "index.html"; }, 3000);
      }, function (err) {
        var t = String((err && (err.message || err.code)) || "");
        aviso = "";
        erro = /confirmacao_invalida/.test(t) ? "O e-mail digitado não confere com o da conta." : /sessao_invalida|JWT/i.test(t) ? "Sua sessão expirou. Entre de novo e tente outra vez." : "Não foi possível excluir agora. Nada foi apagado; tente de novo em instantes.";
        desenha();
      });
    }
    m.addEventListener("click", function (e) {
      if (e.target === m) return fecha();
      var b = e.target.closest("[data-a]"); if (!b) return;
      var a = b.getAttribute("data-a"), row = b.closest(".mdl-r"), i = row ? +row.getAttribute("data-i") : -1;
      aviso = ""; erro = "";
      if (a === "fecha") return fecha();
      if (a === "ren") { var nome = row.querySelector("input").value.trim(); if (!nome) { aviso = "Escreva um nome para a carteira."; } else { CARTS[i].n = nome.slice(0, 40); salvar(); ligaWs(); rota(); aviso = "Nome salvo."; } }
      else if (a === "del") conf = "c" + i;
      else if (a === "tudo") conf = "tudo";
      else if (a === "conta") conf = "conta";
      else if (a === "excluir-conta") { apagaConta(); return; }
      else if (a === "nao") conf = null;
      else if (a === "sim") {
        if (conf === "tudo") { CHAVES_CART.forEach(function (k) { try { localStorage.removeItem(k); } catch (x) { } }); location.hash = "#/carteira"; location.reload(); return; }
        var k = +conf.slice(1), id = CARTS[k].id, nome2 = CARTS[k].n;
        try { localStorage.setItem("eu_lanc", JSON.stringify(lancsSalvos().filter(function (l) { return l.cart !== id; }))); } catch (x) { }
        if (CARTS.length > 1) { CARTS.splice(k, 1); if (EST.cur === id) EST.cur = CARTS[0].id; aviso = "Carteira “" + nome2 + "” excluída."; } else aviso = "Lançamentos apagados.";
        conf = null; salvar(); ligaWs(); rota();
      }
      desenha();
    });
    document.addEventListener("keydown", tecla);
    desenha(); document.body.appendChild(m);
  }
  function ligaWs() {
    var w = $("#ws"); w.innerHTML = wsHtml();
    $(".wb", w).onclick = function () { w.classList.toggle("open"); };
    [].forEach.call(w.querySelectorAll(".wo"), function (b) {
      b.onclick = function () {
        var id = b.getAttribute("data-c");
        if (id === "gerenciar") { w.classList.remove("open"); gerenciar(); return; }
        if (id === "nova") { var n = CARTS.length + 1; CARTS.push({ id: "n" + Date.now(), n: "Nova carteira " + n, o: "Manual", vazia: true }); id = CARTS[CARTS.length - 1].id; }
        EST.cur = id; salvar(); ligaWs(); w.classList.remove("open");
        if (location.hash.indexOf("#/carteira") !== 0) location.hash = "#/carteira"; else rota();
      };
    });
  }
  var CABAS = [["carteira", "Resumo"], ["carteira/rentabilidade", "Rentabilidade"], ["carteira/patrimonio", "Patrimônio"], ["carteira/lancamentos", "Lançamentos"], ["carteira/proventos", "Proventos"], ["carteira/rebalanceamento", "Rebalanceamento"], ["carteira/metas", "Metas"], ["carteira/imposto-de-renda", "Imposto de renda"], ["carteira/integracao-b3", "Integração B3"], ["carteira/favoritos", "Favoritos"]];
  function cartTop(r) {
    var c = atual(), x;
    if (!c) x = (CARTS.length > 1 ? '<div class="cx"><span class="mut">consolidado de ' + CARTS.length + ' carteiras</span></div><div class="alert">Ativo com ⚠ está em mais de uma carteira. Confira se não foi lançado duas vezes.</div>' : "");
    else x = '<div class="cx">' + (c.o === "B3" ? '<span class="chip free">B3 · somente leitura</span><span class="mut">Posição pode ter até 4 dias úteis de atraso. Renda fixa bancária, CRI/CRA, debêntures, termo, aluguel e cripto não vêm da B3.</span>' : '<span class="chip dep">Manual</span><span class="mut">Você lança as compras e as vendas.</span>') + '</div>';
    return '<div class="ws top-ws" id="ws"></div>' + (EXEMPLO ? '<p class="demo"><span class="chip dep">Exemplo</span> <span class="mut">Compras e vendas inventadas, com preços reais.</span> <a href="#" data-exemplo="0">Voltar para a minha carteira</a></p>' : "") + x + '<div class="tabs">' + CABAS.map(function (t) { return '<a class="' + (t[0] === r ? "on" : "") + '" href="#/' + t[0] + '">' + t[1] + '</a>'; }).join("") + '</div>';
  }
  function barras() {
    var s = ""; [60, 72, 68, 80, 76, 90, 84, 96, 92, 100, 104, 110].forEach(function (h, i) { s += '<rect x="' + (14 + i * 48) + '" y="' + (190 - h) + '" width="32" height="' + h * 0.62 + '" fill="#E3E5EA"/><rect x="' + (14 + i * 48) + '" y="' + (190 - h * 0.38) + '" width="32" height="' + h * 0.38 + '" fill="#F0F1F4"/>'; });
    return '<svg class="gr" viewBox="0 0 600 200" preserveAspectRatio="none">' + s + '</svg><div class="leg"><span><i class="lg1"></i>Valor aplicado</span><span><i class="lg2"></i>Ganho de capital</span></div>';
  }
  function rosca() {
    var cx = 70, r = 52, L = 2 * Math.PI * r, seg = [[.5, "#E3E5EA"], [.3, "#D3D6DD"], [.2, "#C4C8D0"]], off = 0, s = "";
    seg.forEach(function (g) { s += '<circle cx="' + cx + '" cy="' + cx + '" r="' + r + '" fill="none" stroke="' + g[1] + '" stroke-width="22" stroke-dasharray="' + (L * g[0] - 2) + ' ' + L + '" stroke-dashoffset="' + (-off) + '" transform="rotate(-90 ' + cx + ' ' + cx + ')"/>'; off += L * g[0]; });
    return '<div class="ros"><svg viewBox="0 0 140 140" width="140" height="140">' + s + '</svg><div>' + ["Ações", "FIIs", "ETFs", "BDRs", "Stocks", "Renda fixa"].map(function (n) { return '<div class="li"><span class="dot g"></span><span>' + n + '</span>' + sh(30) + '</div>'; }).join("") + '</div></div>';
  }
  function seg(l, on) { return '<div class="seg">' + l.map(function (x, i) { return '<b class="' + (i === (on || 0) ? "on" : "") + '">' + x + '</b>'; }).join("") + '</div>'; }
  function evolucao() { return card("Evolução do patrimônio", '<div class="gh"><span class="mut">Valor aplicado e ganho de capital</span><div class="per"><b class="on">12M</b><b>24M</b><b>Máx</b></div></div>' + barras(), seg(["Todos os tipos", "Ações", "FIIs"])); }
  function ativosCls() {
    var todas = !atual(), cols = ["Classe"].concat(todas ? ["Carteiras"] : []).concat(["Ativos", "Valor total", "Variação", "Rentabilidade", "% na carteira / % ideal"]);
    var th = cols.map(function (c) { return '<th>' + c + '</th>'; }).join("");
    var tr = ["Ações", "FIIs", "ETFs", "BDRs", "Stocks", "Renda fixa"].map(function (n, i) { return '<tr><td><b>' + n + '</b></td>' + cols.slice(1).map(function (c, j) { return '<td>' + sh(36 + ((i * 7 + j * 11) % 40)) + '</td>'; }).join("") + '</tr>'; }).join("");
    return card("Meus ativos", '<div class="tw"><table class="tb"><thead><tr>' + th + '</tr></thead><tbody>' + tr + '</tbody></table></div>', '<a class="btn o sm" href="#/carteira/lancamentos">Lançamentos</a> <a class="btn o sm dis">Gráficos</a> <a class="btn o sm dis">Editar colunas</a>') + (todas ? '<p class="aviso">⚠ Marca ativos que aparecem em mais de uma carteira. Clique na linha da classe (quando houver dado) para abrir os ativos e ver em quais carteiras estão.</p>' : "");
  }
  R.carteira = function (p) {
    var c = atual(), topo = '<div class="crumb"><a href="#/">Início</a> › Minha carteira</div><div class="ph"><div><h1>Resumo</h1></div><div class="meta">' + chip("free") + '</div></div>' + cartTop("carteira");
    if (c && c.vazia) return topo + '<div class="empty"><b>Esta carteira está vazia</b><span>Comece pelo caminho mais simples.</span><div><a class="btn p" href="#/carteira/lancamentos">Adicionar lançamento</a><a class="btn o" href="#/carteira/lancamentos">Importar planilha</a><a class="btn o dis">Conectar à B3 (em breve)</a></div></div>' + AVISO;
    var k4 = '<div class="kps k4">' + [["Patrimônio total", "variação sobre o valor investido"], ["Lucro total", "ganho de capital + dividendos"], ["Proventos recebidos", "últimos 12 meses"], ["Rentabilidade", "12 meses e total"]].map(function (x) { return '<div class="kp"><small>' + x[0] + '</small><b>' + sh(55) + '</b>' + sh(32) + '<small class="mut">' + x[1] + '</small></div>'; }).join("") + '</div>';
    var duas = '<div class="two-c">' + evolucao() + card("Ativos na carteira", rosca(), seg(["Todos os tipos", "Ações", "FIIs"])) + '</div>';
    return topo + k4 + duas + ativosCls() + [5, 6, 7, 8, 9, 11].map(function (i) { return bloco(CARTEIRA[i][0], CARTEIRA[i][1], i); }).join("") + AVISO;
  };
  function lancamentos() {
    var c = atual(), todas = !c, b3 = c && c.o === "B3";
    var cv = ""; [[40, 0], [70, 20], [30, 10], [90, 0], [55, 35], [80, 15], [45, 0], [100, 40], [60, 20], [75, 0], [50, 25], [85, 10]].forEach(function (h, k) { cv += '<rect x="' + (14 + k * 48) + '" y="' + (190 - h[0]) + '" width="18" height="' + h[0] + '" fill="#D3D6DD"/><rect x="' + (34 + k * 48) + '" y="' + (190 - h[1]) + '" width="18" height="' + h[1] + '" fill="#EBEDF1"/>'; });
    var aportes = card("Consolidação de aportes", '<div class="gh"><span class="leg"><span><i class="lg1"></i>Compras</span><span><i class="lg2"></i>Vendas</span></span><div class="per"><b class="on">Mensal</b><b>Anual</b></div></div><svg class="gr" viewBox="0 0 600 200" preserveAspectRatio="none">' + cv + '</svg>', seg(["2 anos", "Todos os tipos"]));
    var campos = [["Ativo", '<input class="inp" placeholder="Ex.: PETR4, HGLG11">'], ["Data", '<input class="inp" placeholder="dd/mm/aaaa">'], ["Quantidade", '<input class="inp" placeholder="0">'], ["Preço unitário", '<input class="inp" placeholder="0,00">'], ["Custos (corretagem e taxas)", '<input class="inp" placeholder="0,00">'], ["Corretora", '<input class="inp" placeholder="Ex.: XP">']];
    var form = '<section class="card hid" id="nl"><header><h3>Novo lançamento' + (todas ? "" : " em " + esc(c.n)) + '</h3><div>' + seg(["Compra", "Venda"]) + '</div></header><div class="cb">' + (b3 ? '<div class="alert">Esta carteira é sincronizada com a B3 e é somente leitura. Para lançar à mão, escolha uma carteira manual.</div>' : '') + '<div class="form">' + (todas ? '<label>Carteira<select class="inp">' + CARTS.filter(function (x) { return x.o !== "B3"; }).map(function (x) { return '<option>' + esc(x.n) + '</option>'; }).join("") + '</select></label>' : '') + campos.map(function (f) { return '<label>' + f[0] + f[1] + '</label>'; }).join("") + '</div><div class="acts"><a class="btn p sm dis">Salvar lançamento</a><a class="btn o sm" data-tg="nl">Cancelar</a></div><p class="aviso">Neste esqueleto o lançamento não é gravado. No site real ele entra na carteira e avisa se já existir um lançamento igual vindo da B3.</p></div></section>';
    var imp = '<div class="gridc">' + [["Planilha", "Modelo .xlsx ou .csv do euanaliso. Importa vários lançamentos de uma vez.", ""], ["Nota de corretagem", "Envie o PDF da nota. Lemos ativo, quantidade, preço e custos. Você confere antes de salvar.", ""], ["B3 (Área do Investidor)", "Traz a posição e as operações sozinho, com fonte B3, somente leitura.", '<span class="chip dep">Depois</span>']].map(function (x) { return '<div class="tc"><b>' + x[0] + ' ' + x[2] + '</b><span>' + x[1] + '</span></div>'; }).join("") + '</div>';
    var cols = ["Ativo"].concat(todas ? ["Carteira"] : []).concat(["Tipo", "Operação", "Quantidade", "Preço unitário", "Total", "Quantidade total", "Data", "Fonte", "Opções"]);
    var filtros = '<div class="filt"><span class="inp fl">Buscar ativo</span><span class="chip f">Todas as operações</span><span class="chip f">Todos os tipos</span><span class="chip f">Todo o período</span></div>';
    var tab = card("Renda variável", filtros + tabela(cols, 8), '<a class="btn p sm" data-tg="nl">Novo lançamento</a> <a class="btn o sm dis">Importar planilha</a> <a class="btn o sm dis">Importar nota</a>');
    return aportes + form + card("Como lançar", imp) + tab + '<p class="aviso">Lançamentos com fonte B3 não podem ser editados. Os manuais podem ser editados ou excluídos em Opções.</p>';
  }
  R.carteiraSub = function (p) {
    var k = p.r.split("/")[1];
    var graf = function () {
      var g = ""; for (var i = 0; i < 5; i++) g += '<line x1="0" x2="900" y1="' + (30 + i * 55) + '" y2="' + (30 + i * 55) + '"/>';
      var cam = ["M0 200 C150 190 300 210 450 190 S750 140 900 120", "M0 190 C200 180 400 170 600 160 S800 150 900 145", "M0 195 C200 192 400 188 600 183 S800 178 900 175", "M0 180 C150 150 300 190 450 130 S750 100 900 60"];
      return '<div class="gh"><span class="leg"><span><i class="lg1"></i>Carteira</span><span><i class="lg2"></i>CDI</span><span><i class="lg3"></i>IPCA</span><span><i class="lg3"></i>IBOV</span><span><i class="lg3"></i>IFIX</span></span><div class="per"><b class="on">Desde o início</b><b>12M</b><b>Ano</b></div></div><svg class="gr" viewBox="0 0 900 260" preserveAspectRatio="none">' + g + cam.map(function (d) { return '<path d="' + d + '" fill="none"/>'; }).join("") + '</svg>';
    };
    var side = function (t) { return '<div class="card sd"><small class="mut">' + t + '</small><b>' + sh(55) + '</b>' + sh(40) + '<small class="mut">acima ou abaixo do CDI</small></div>'; };
    var anos = function () {
      var th = ["Ano", "Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez", "Retorno anual", "Acumulado"].map(function (c) { return '<th>' + c + '</th>'; }).join("");
      var tr = ["2026", "2025", "2024"].map(function (a, i) { return '<tr><td><b>' + a + '</b></td>' + Array.apply(null, Array(14)).map(function (_, j) { return '<td>' + sh(50 + ((i + j * 5) % 30)) + '</td>'; }).join("") + '</tr>'; }).join("");
      return '<div class="tw"><table class="tb"><thead><tr>' + th + '</tr></thead><tbody>' + tr + '</tbody></table></div>';
    };
    var b = {
      rentabilidade: '<div class="rent"><div>' + side("Rentabilidade total") + side("Últimos 12 meses") + side("Último mês") + '</div>' + card("Rentabilidade comparada com índices", graf()) + '</div>' + card("Rentabilidade mês a mês", anos(), '<span class="mut">Retorno ponderado pelos aportes</span>'),
      patrimonio: evolucao() + card("Consolidação do patrimônio", '<div class="gh">' + seg(["Tipo de ativos", "Ativos", "Exposição ao exterior"]) + seg(["Consolidado", "Por tipo", "Por segmento"]) + '<span class="mut tgl"><i></i> Esconder posição atual</span></div>' + rosca()),
      lancamentos: lancamentos(),
      proventos: card("Proventos", tabela(["Data", "Ativo", "Tipo", "Valor por cota", "Total recebido"], 8)) + card("Proventos por mês", grafico(["12M", "24M", "Máx"])),
      rebalanceamento: card("Alocação atual e meta", tabela(["Classe", "Atual", "Meta", "Diferença para a meta"], 6, false)) + '<p class="aviso">Mostra a diferença para a meta que você definiu. Não indica o que comprar ou vender.</p>',
      metas: card("Suas metas", kpis(3)) + card("Evolução até a meta", grafico(["Meta", "Aporte"])),
      "imposto-de-renda": card("Isentômetro (vendas no mês)", kpis(3)) + card("Apuração mensal por classe (ações, FIIs, cripto)", tabela(["Mês", "Base de cálculo", "Imposto", "DARF", "Pagamento"], 6, false)) + card("Declaração do IRPF (Bens e Direitos, rendimentos isentos, tributação exclusiva)", lista(5)),
      "integracao-b3": '<div class="card fh"><div><h1>Integração B3 <span class="chip dep">Depois</span></h1><div class="mut">Conectado · Sincronizado</div></div><div class="px">' + sh(30) + '<small class="mut">Última sincronização</small></div></div>' + card("Ativos sincronizados", '<p class="sub">Entram: ações, FIIs, ETFs, BDRs, opções, futuros e Tesouro. Não entram: renda fixa bancária, CRI/CRA, debêntures, termo, aluguel e cripto.</p>' + kpis(3)),
      favoritos: card("Favoritos", tabela(COLS.acoes, 6))
    };
    return cab(p, k === "favoritos" ? "" : cartTop(p.r)) + (b[k] || card(p.t, texto()));
  };
  R.educ = function (p) {
    var n = p.r === "cursos" ? 6 : 6;
    return cab(p) + '<div class="gridc">' + Array.apply(null, Array(n)).map(function () { return '<div class="tc"><div class="thumb sh"></div><b>' + sh(80) + '</b>' + sh(55) + '</div>'; }).join("") + '</div>';
  };
  R.mapa = function (p) {
    var por = {}; PAGES.forEach(function (x) { (por[x.sec] = por[x.sec] || []).push(x); });
    return cab(p) + '<p class="sub">Todas as páginas do site, por assunto. Cada ativo também tem a sua ficha.</p>' + Object.keys(por).map(function (s) {
      return card(s, '<div class="gridl">' + por[s].map(function (x) { return '<a class="tl" href="#/' + x.r + '">' + esc(x.t) + '</a>'; }).join("") + '</div>');
    }).join("");
  };
  R.generic = function (p) { return cab(p) + card("Em construção", texto()); };
  function naoAchei() {
    return '<div class="crumb"><a href="#/">Início</a> › Página não encontrada</div><h1>Não encontramos essa página</h1><p class="sub">O endereço pode estar errado, ou esse ativo ainda não está no site.</p>' +
      card("Por onde seguir", '<div class="gridl">' + [["", "Visão geral"], ["acoes", "Ações"], ["fiis", "Fundos imobiliários"], ["etfs", "ETFs"], ["rastreador", "Rastreador de ativos"], ["mapa", "Mapa do site"]].map(function (x) { return '<a class="tl" href="#/' + x[0] + '">' + x[1] + '</a>'; }).join("") + '</div>');
  }

  /* ---------- casca: o cabeçalho vem de ../layout.js; aqui fica a busca ---------- */
  function casca() {
    $("#bsc").onsubmit = function (e) {
      e.preventDefault(); var t = $("#q").value.trim().toLowerCase(); if (!t) return;
      var cl = "acoes"; Object.keys(CL).forEach(function (c) { if (CL[c].bus.map(function (x) { return x.toLowerCase(); }).indexOf(t) >= 0) cl = c; });
      if (cl === "acoes" && /11$/.test(t)) cl = "fiis"; if (/3[3-5]$/.test(t)) cl = "bdrs";
      var K = window.EU_KIT, achado = K && (K.qualquer(t) || K.qualquer(t + "11") || K.qualquer(t + "3") || K.qualquer(t + "4")); if (achado) cl = achado.cl;
      if (!achado) {
        var limpo = function (s) { return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim(); }, q = limpo(t);
        var pag = [].filter.call(document.querySelectorAll('#menu a.row, #menu .bl a, #menu .lst a, #menu .drop a, #menu > a'), function (a) { return !a.classList.contains("row") && limpo(a.textContent) === q; })[0]
          || [].filter.call(document.querySelectorAll('#menu .bl a, #menu .lst a, #menu .drop a, #menu > a'), function (a) { return q.length > 3 && limpo(a.textContent).indexOf(q) >= 0; })[0];
        if (pag) { location.href = pag.getAttribute("href"); $("#q").value = ""; return; }
      }
      location.hash = "#/" + cl + "/" + encodeURIComponent(achado ? achado.t.toLowerCase() : t); $("#q").value = "";
    };
    /* busca feita no cabeçalho de outra página do site: chega em ?busca=termo e é resolvida aqui */
    var pb = /[?&]busca=([^&#]*)/.exec(location.search);
    if (pb) { var termo = ""; try { termo = decodeURIComponent(pb[1].replace(/\+/g, " ")); } catch (e) {} history.replaceState(null, "", location.pathname + location.hash); if (termo) { $("#q").value = termo; $("#bsc").onsubmit({ preventDefault: function () {} }); } }
  }
  function limpaBarra() {
    var ap = document.getElementById("apbar"), topo = document.getElementById("topo");
    if (!ap) return;
    var cta = ap.querySelector(".cta"), nav = topo && topo.querySelector(".nav");
    if (cta && nav) nav.insertBefore(cta, nav.querySelector(".hamb"));
    ap.innerHTML = "";
  }
  /* ambiente da carteira: barra escura própria (logo, carteira, conta) e abas numa faixa branca, no lugar do menu do site */
  function ambiente(on) {
    var topo = document.getElementById("topo"), ap = document.getElementById("apbar");
    limpaBarra();
    document.body.classList.toggle("painel", !!on);
    if (!on || !topo) return;
    if (!ap) { ap = document.createElement("div"); ap.id = "apbar"; document.body.insertBefore(ap, topo); }
    var B = (window.EU_CFG && EU_CFG.base) || "../", HOME = B + ((window.EU_CFG && EU_CFG.home) || "index.html");
    ap.innerHTML = '<div class="ab-1"><a class="ab-logo" href="' + HOME + '" title="Voltar ao site"><img src="' + B + 'assets/logo-escuro.svg?v=2" alt="euanaliso"></a><div class="ab-ws"></div><span class="ab-sp"></span><a class="ab-v" href="' + HOME + '">Voltar ao site</a><div class="ab-c"></div></div>' +
      '<div class="ab-2"><div class="ab-t"></div><a class="btn p sm ab-add" href="#/carteira/lancamentos"><b>+</b><span> Adicionar lançamento</span></a></div>';
    var ws = $("#ws"), tabs = $("#main .tabs"), c = topo.querySelector(".cta");
    if (ws) ap.querySelector(".ab-ws").appendChild(ws);
    if (tabs) ap.querySelector(".ab-t").appendChild(tabs);
    if (c) ap.querySelector(".ab-c").appendChild(c);
  }
  function rota() {
    var h = location.hash.replace(/^#\/?/, ""), i = h.indexOf("?"), path = (i < 0 ? h : h.slice(0, i)).replace(/\/$/, ""), q = new URLSearchParams(i < 0 ? "" : h.slice(i + 1));
    var p = PAGES.filter(function (x) { return x.r === path; })[0], html, ativo = path;
    if (/^carteira(\/|$)/.test(path) && window.EU_CONTA && !EU_CONTA.guarda()) {
      $("#main").innerHTML = EU_CONTA.telaBloqueada(); ambiente(false); EU_MARCAR("carteira"); window.scrollTo(0, 0); document.title = "Euanaliso | Gerenciador de carteira"; return;
    }
    /* ativo da lista completa: traz o histórico e os balanços antes de desenhar */
    var AT = window.EU_ATIVOS, falta = AT ? AT.precisa(path, q) : [];
    if (falta.length) {
      $("#main").innerHTML = '<p class="sub" role="status">Carregando ' + (path.indexOf("carteira") === 0 ? "sua carteira" : falta.map(function (x) { return x.t; }).join(" e ")) + '…</p>'; window.scrollTo(0, 0);
      var aqui = location.hash; AT.garantir(falta, function () { if (location.hash === aqui) rota(); }); return;
    }
    if (AT && AT.falhou(path)) { $("#main").innerHTML = card("Não deu para carregar este ativo", '<p>Confira a sua internet e tente de novo.</p><a class="btn p" href="' + esc(location.hash) + '" onclick="setTimeout(function () { window.dispatchEvent(new Event(\'hashchange\')); }, 0)">Tentar de novo</a>'); return; }
    if (p) html = R[p.tipo](p, q);
    else if (path.indexOf("noticias/") === 0 && window.EU_NEWS) {
      var materia = EU_NEWS.artigo(decodeURIComponent(path.slice(9)), "#/noticias/");
      html = materia ? '<div class="crumb"><a href="#/">Início</a> › <a href="#/noticias">Notícias</a></div>' + materia + AVISO : naoAchei(); ativo = "noticias";
    }
    else if (path.indexOf("artigos/") === 0 && window.EU_ARTIGO) { html = EU_ARTIGO(path.slice(8), AVISO) || naoAchei(); ativo = "artigos"; }
    else {
      var s = path.split("/");
      var certo = s.length === 2 && CL[s[0]] && window.EU_KIT && !EU_KIT.achar(s[0], s[1]) && EU_KIT.qualquer(s[1]);
      if (certo && certo.cl !== s[0] && certo.t.toLowerCase() === s[1].toLowerCase()) return location.replace("#/" + certo.cl + "/" + certo.t.toLowerCase());
      if (s.length === 2 && (CL[s[0]] || GRUPOS[s[0]] || s[0] === "reits" || s[0] === "fundos")) { html = R.ficha(null, s[0], s[1]); ativo = s[0];
          var K = window.EU_KIT, ativoAqui = CL[s[0]] && K && K.achar(s[0], s[1]);
          if (ativoAqui) html += K.card("Alerta de provento e de preço", '<p>Receba no e-mail ou no Telegram quando ' + K.esc(ativoAqui.t) + ' anunciar proventos ou chegar no preço que você definiu.</p><p class="aviso">Em breve.</p>'); }
      else html = path === "assistente" ? R.generic({ t: "Assistente euanaliso", sec: "", plano: "depois", fonte: "-", desc: "Pergunte sobre o mercado e sobre a sua carteira. Entra depois das ferramentas principais." }) : naoAchei();
    }
    if (html.indexOf('class="sh"') >= 0 || html.indexOf(" sh\"") >= 0) html = naoAchei();
    limpaBarra();
    $("#main").innerHTML = html;

    if (window.EU_KIT) EU_KIT.rodar($("#main"));
    if (path === "acoes" && window.EU_ACOES) EU_ACOES.ligar($("#main"));
    if (path === "fiis" && window.EU_FIIS) EU_FIIS.ligar($("#main"));
    if (path.indexOf("acoes/") === 0 && window.EU_FICHA) EU_FICHA.ligar($("#main"));
    if ($("#ws")) ligaWs();
    ambiente(/^carteira(\/|$)/.test(path)); /* a carteira é um ambiente à parte: barra própria e largura toda */
    EU_MARCAR(ativo);
    [].forEach.call(document.querySelectorAll("[data-go]"), function (a) { a.onclick = function () { var e = document.getElementById(a.getAttribute("data-go")); if (e) e.scrollIntoView({ behavior: "smooth", block: "start" }); }; });
    [].forEach.call(document.querySelectorAll("[data-tg]"), function (a) { a.onclick = function () { var e = document.getElementById(a.getAttribute("data-tg")); if (e) { e.classList.toggle("hid"); if (!e.classList.contains("hid")) e.scrollIntoView({ behavior: "smooth", block: "start" }); } }; });
    [].forEach.call(document.querySelectorAll(".seg b"), function (b) { b.onclick = function () { [].forEach.call(b.parentNode.children, function (x) { x.classList.remove("on"); }); b.classList.add("on"); }; });
    window.scrollTo(0, 0);
    document.title = "Euanaliso | " + cap1(p ? p.t : $("#main h1") && /^Não encontramos/.test($("#main h1").textContent) ? "Página não encontrada" : /^(acoes|fiis|etfs|stocks|bdrs|reits|criptomoedas)\/(?!conversor)/.test(path) ? decodeURIComponent(path.split("/")[1]).toUpperCase() : (($("#main h1") || {}).textContent || "Início").trim());
  }
  /* páginas prontas (arquivos pg_*.js) entram no lugar do esqueleto; se devolverem null, fica o desenho antigo */
  var API = { cab: cab, AVISO: AVISO, chip: chip, atual: atual, cartTop: cartTop, carts: function () { return CARTS; } };
  Object.keys(window.EU_PAGES || {}).forEach(function (k) {
    var velho = R[k];
    R[k] = function (p, a, b) { var h = window.EU_PAGES[k](p, a, b, API); return h == null ? velho(p, a, b) : h; };
  });
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("[data-exemplo]"); if (!a) return; e.preventDefault();
    try { if (a.getAttribute("data-exemplo") === "1") sessionStorage.setItem("eu_exemplo", "1"); else sessionStorage.removeItem("eu_exemplo"); } catch (x) { }
    location.hash = "#/carteira"; location.reload();
  });
  casca(); window.addEventListener("hashchange", rota); rota();
})();
