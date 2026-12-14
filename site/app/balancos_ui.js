/* Balanços da ficha da ação: resultados, balanço patrimonial, caixa, patrimônio, acionistas e dúvidas.
   Com app/balancos.js (cvm_balancos.py) os números são os entregues à CVM. Sem ele, a mesma tela
   mostra números de EXEMPLO, marcados como exemplo. Valores em R$ mil. */
(function () {
  var F = window.fmt, X = window.EU_ACOES, D = (window.CVM_BAL && window.CVM_BAL.empresas) || {};
  var COR = ["#17805E", "#3B6FB6"];
  var num = function (v, c) { return v.toLocaleString("pt-BR", { minimumFractionDigits: c, maximumFractionDigits: c }); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var div = function (a, b) { return a == null || !b ? null : a / b; };
  var pct = function (a, b) { var v = div(a, b); return v == null ? null : v * 100; };
  var dataBr = function (iso) { return iso ? iso.slice(8, 10) + "/" + iso.slice(5, 7) + "/" + iso.slice(0, 4) : ""; };
  /* R$ mil -> "R$ 4,2 bi" ou "R$ 320 mi" */
  function din(v) {
    if (v == null) return "—";
    var a = Math.abs(v), s = v < 0 ? "−" : "";
    return s + "R$ " + (a >= 1e6 ? num(a / 1e6, 1) + " bi" : num(a / 1e3, 0) + " mi");
  }

  /* ---------- exemplo, coerente com os outros números de exemplo da ficha ---------- */
  function exemplo(a) {
    var s = X.semente(a.t + "bal"), r = function (x, y) { s = (s * 16807) % 2147483647; return x + (s / 2147483647) * (y - x); };
    var banco = a.s === "Bancos", M = 1e6, lucro = (a.pl ? a.vm / a.pl : -a.vm * 0.04) * M, pl = (a.pvp ? a.vm / a.pvp : a.vm * 0.6) * M;
    var mliq = a.pl ? r(0.07, 0.22) : -r(0.02, 0.07), rec = Math.abs(lucro / mliq);
    function fluxo(f, l) {
      var v = rec * f, lu = lucro * f * l, mb = r(0.28, 0.46), o = { rec: v, custo: -v * (1 - mb), bruto: v * mb, lucro: lu, lucroc: lu * 0.97 };
      if (!banco) { o.ebit = lu * 1.55; o.desp = o.ebit - o.bruto; o.fin = -lu * r(0.05, 0.2); o.ir = o.lucro - o.ebit - o.fin; o.da = v * r(0.05, 0.11); }
      o.fco = (lu + (o.da || 0)) * r(0.9, 1.3); o.fci = -Math.abs(o.fco) * r(0.35, 0.8); o.fcf = -Math.abs(o.fco) * r(0.1, 0.55); o.varcx = o.fco + o.fci + o.fcf;
      return o;
    }
    /* proporções fixas por empresa, com pouca variação de um período para o outro */
    var R = { giro: banco ? r(8, 10) : r(2, 3), cx: r(0.05, 0.12), ac: r(0.22, 0.34), ap: r(0.1, 0.5), pc: r(0.25, 0.4), cp: r(0.05, 0.2), lp: r(0.25, 0.9) };
    function saldo(f, o) {
      var v = function (k) { return R[k] * r(0.94, 1.06); }, p = pl * f, at = p * v("giro");
      o.ativo = at; o.pl = p; o.caixa = at * v("cx");
      if (!banco) { o.ac = at * v("ac"); o.anc = at - o.ac; o.aplic = o.caixa * v("ap"); o.pc = (at - p) * v("pc"); o.pnc = at - p - o.pc; o.divcp = p * v("cp"); o.divlp = p * v("lp"); }
      return o;
    }
    var anos = {}, tris = {}, f = 0.94;
    [2025, 2024, 2023, 2022, 2021].forEach(function (y) { anos[y] = saldo(f * 0.98, fluxo(f, r(0.75, 1.2))); anos[y].fim = y + "-12-31"; f *= r(0.86, 0.98); });
    ["1T25", "2T25", "3T25", "4T25", "1T26", "2T26", "3T26"].forEach(function (t) { tris[t] = saldo(r(0.95, 1.05), fluxo(0.25 * r(0.88, 1.12), 1)); });
    var ltm = saldo(1, fluxo(1, 1)); ltm.fim = "2026-09-30";
    return { real: false, banco: banco, anos: anos, tris: tris, ltm: ltm, acionistas: { ref: "", lista: [["Grupo controlador", 38.2], ["Fundo estrangeiro A", 7.4], ["Fundo estrangeiro B", 5.6], ["Demais acionistas", 48.8]] } };
  }

  var guardado = {};
  function dados(a) {
    if (a.br && a.br.bal) { var z = a.br.bal; return { real: true, brapi: true, banco: z.banco, anos: z.anos, tris: z.tris, ltm: z.ltm, acionistas: a.br.acionistas || exemplo(a).acionistas, acionistasBrapi: !!a.br.acionistas, cad: a.br.emp }; }
    var e = D[a.t];
    if (e && e.anos) return { real: true, banco: e.banco, anos: e.anos, tris: e.tris, ltm: e.ltm, acionistas: e.acionistas, cad: e.cad };
    var x = guardado[a.t] || (guardado[a.t] = exemplo(a));
    if (e) { x.cad = e.cad; if (e.acionistas) { x.acionistas = e.acionistas; x.acionistasReais = true; } }
    return x;
  }

  /* indicadores que não dependem do preço */
  function indicadores(b) {
    var l = b.ltm, patr = l.pl == null ? null : l.pl - (l.min || 0), bruta = l.divcp == null && l.divlp == null ? null : (l.divcp || 0) + (l.divlp || 0);
    var caixa = l.caixa == null ? null : l.caixa + (l.aplic || 0), liq = bruta == null ? null : bruta - (caixa || 0);
    var ebitda = l.ebit == null || l.da == null ? null : l.ebit + l.da, dono = l.lucroc == null ? l.lucro : l.lucroc;
    return { mbruta: b.banco ? null : pct(l.bruto, l.rec), mebitda: b.banco ? null : pct(ebitda, l.rec), mliq: pct(l.lucro, l.rec), roe: pct(dono, patr), roa: pct(l.lucro, l.ativo),
      giro: b.banco ? null : div(l.rec, l.ativo), divEbitda: b.banco || ebitda == null || ebitda <= 0 ? null : div(liq, ebitda), divPl: b.banco ? null : div(liq, l.pl),
      liqCorrente: b.banco ? null : div(l.ac, l.pc), lucro: dono, patr: l.pl, ativo: l.ativo, bruta: b.banco ? null : bruta, caixa: caixa, liquida: b.banco ? null : liq };
  }

  function fonte(b) {
    return '<p class="aviso">' + (b.brapi ? "Fonte: brapi (demonstrações consolidadas entregues à CVM). Trimestre mais recente: " + dataBr(b.ltm.fim) + "." : b.real ? "Fonte: CVM, dados abertos (demonstrações consolidadas, DFP e ITR). Informação mais recente: " + dataBr(b.ltm.fim) + "." : "Números de exemplo. No site pronto saem das demonstrações entregues à CVM, com a data.") + '</p>';
  }

  /* ---------- tabelas anual e trimestral ---------- */
  var tri = function (t) { return +t.slice(2) * 10 + +t.charAt(0); };
  function colunas(b, modo, saldo) {
    if (modo === "Trimestral") return Object.keys(b.tris).sort(function (x, y) { return tri(y) - tri(x); }).map(function (t) { return [t, b.tris[t]]; });
    var anos = Object.keys(b.anos).sort().reverse().map(function (a) { return [a, b.anos[a]]; });
    var novo = !anos.length || b.ltm.fim > b.anos[anos[0][0]].fim;
    return novo ? [[saldo ? dataBr(b.ltm.fim).slice(3) : "Últ. 12 meses", b.ltm]].concat(anos) : anos;
  }
  var soma = function (a, b) { return a == null && b == null ? null : (a || 0) + (b || 0); };
  function linhasDe(tipo, banco) {
    var v = function (k) { return function (o) { return o[k]; }; };
    var ebitda = function (o) { return o.ebit == null || o.da == null ? null : o.ebit + o.da; };
    var margem = function (f) { return function (o) { return pct(f(o), o.rec); }; };
    if (tipo === "res") return banco ?
      [["Receitas da intermediação", v("rec")], ["Despesas da intermediação", v("custo")], ["Resultado da intermediação", v("bruto"), 1], ["Lucro líquido", v("lucro"), 1], ["Lucro dos acionistas da empresa", v("lucroc")]] :
      [["Receita líquida", v("rec"), 1], ["Custos", v("custo")], ["Lucro bruto", v("bruto"), 1], ["Despesas operacionais", v("desp")], ["Resultado operacional (EBIT)", v("ebit"), 1], ["Depreciação e amortização", v("da")], ["EBITDA", ebitda], ["Resultado financeiro", v("fin")], ["Impostos sobre o lucro", v("ir")], ["Lucro líquido", v("lucro"), 1], ["Lucro dos acionistas da empresa", v("lucroc")], ["Margem bruta", margem(v("bruto")), 0, "%"], ["Margem EBITDA", margem(ebitda), 0, "%"], ["Margem líquida", margem(v("lucro")), 0, "%"]];
    if (tipo === "bal") {
      var bruta = function (o) { return soma(o.divcp, o.divlp); }, caixa = function (o) { return soma(o.caixa, o.aplic); };
      return banco ? [["Ativo total", v("ativo"), 1], ["Caixa e equivalentes", v("caixa")], ["Patrimônio líquido", v("pl"), 1]] :
        [["Ativo total", v("ativo"), 1], ["Ativo circulante", v("ac")], ["Caixa e equivalentes", v("caixa")], ["Aplicações financeiras", v("aplic")], ["Ativo não circulante", v("anc")], ["Passivo circulante", v("pc")], ["Passivo não circulante", v("pnc")], ["Dívida bruta", bruta], ["Dívida líquida", function (o) { return bruta(o) == null ? null : bruta(o) - (caixa(o) || 0); }], ["Patrimônio líquido", v("pl"), 1]];
    }
    return [["Caixa das operações", v("fco"), 1], ["Caixa de investimentos", v("fci")], ["Caixa de financiamentos", v("fcf")], ["Variação do caixa no período", v("varcx"), 1]];
  }
  function tabela(b, tipo, modo) {
    var cols = colunas(b, modo, tipo === "bal");
    var linhas = linhasDe(tipo, b.banco).map(function (l) {
      var vals = cols.map(function (c) { return l[1](c[1]); });
      if (vals.every(function (x) { return x == null; })) return "";
      return '<tr' + (l[2] ? ' class="forte"' : '') + '><td>' + l[0] + '</td>' + vals.map(function (x) { return '<td' + (x < 0 ? ' class="neg"' : '') + '>' + (x == null ? "—" : l[3] ? num(x, 1) + "%" : din(x)) + '</td>'; }).join("") + '</tr>';
    }).join("");
    return '<div class="tw"><table class="tb tb-s tb-fin"><thead><tr><th>Conta</th>' + cols.map(function (c) { return '<th>' + c[0] + '</th>'; }).join("") + '</tr></thead><tbody>' + linhas + '</tbody></table></div>';
  }
  function cartao(titulo, b, tipo, id, dir) {
    var K = window.EU_KIT;
    var idb = K.id("tb"), idc = K.id("tc");
    K.aoClicar(idb, function (modo, m) { m.querySelector("#" + idc).innerHTML = tabela(b, tipo, modo); });
    return K.card(titulo, '<div id="' + idc + '">' + tabela(b, tipo, "Anual") + '</div>' + fonte(b), (dir || "") + K.botoes(idb, ["Anual", "Trimestral"], "Anual"), id);
  }

  /* ---------- receita e lucro lado a lado ---------- */
  function duplas(b, modo) {
    var cols = colunas(b, modo, false).slice().reverse(), nomeRec = b.banco ? "Receitas" : "Receita líquida";
    var todos = [].concat.apply([], cols.map(function (c) { return [c[1].rec || 0, c[1].lucro || 0]; }));
    var cima = Math.max.apply(null, todos.concat(0)) || 1, baixo = -Math.min.apply(null, todos.concat(0)), H = 150, hc = H * cima / (cima + baixo);
    var barra = function (v, k, neg) { var on = v != null && (neg ? v < 0 : v > 0); return '<i' + (on ? ' style="height:' + Math.max(2, Math.round(Math.abs(v) / (cima + baixo) * H)) + 'px;background:' + COR[k] + '"' : '') + '></i>'; };
    return '<div class="leg2"><span><i style="background:' + COR[0] + '"></i>' + nomeRec + '</span><span><i style="background:' + COR[1] + '"></i>Lucro líquido</span></div>' +
      '<div class="dupl">' + cols.map(function (c) {
        var t = c[0] + ": " + nomeRec.toLowerCase() + " " + din(c[1].rec) + ", lucro " + din(c[1].lucro);
        return '<button type="button" data-t="' + t + '" aria-label="' + t + '"><span class="sobe" style="height:' + Math.round(hc) + 'px">' + barra(c[1].rec, 0) + barra(c[1].lucro, 1) + '</span>' +
          (baixo ? '<span class="desce" style="height:' + Math.round(H - hc) + 'px">' + barra(c[1].rec, 0, true) + barra(c[1].lucro, 1, true) + '</span>' : '') + '<small>' + (c[0] === "Últ. 12 meses" ? "12 m" : c[0]) + '</small></button>';
      }).join("") + '</div><p class="dupl-l" aria-live="polite"></p>';
  }
  function receita(b) {
    var K = window.EU_KIT, idb = K.id("tb"), idc = K.id("tc");
    function ligar(cx) {
      var saida = cx.querySelector(".dupl-l"), bts = cx.querySelectorAll(".dupl button");
      var mostrar = function (x) { saida.textContent = x.getAttribute("data-t"); };
      [].forEach.call(bts, function (x) { x.onpointerenter = x.onfocus = x.onclick = function () { mostrar(x); }; });
      if (bts.length) mostrar(bts[bts.length - 1]);
    }
    K.depois(function (m) { var cx = m.querySelector("#" + idc); if (cx) ligar(cx); });
    K.aoClicar(idb, function (modo, m) { var cx = m.querySelector("#" + idc); cx.innerHTML = duplas(b, modo); ligar(cx); });
    return K.card("Receita e lucro", '<div id="' + idc + '">' + duplas(b, "Anual") + '</div>' + fonte(b), K.botoes(idb, ["Anual", "Trimestral"], "Anual"), "rl");
  }
  function patrimonio(b) {
    var l = colunas(b, "Anual", true).slice().reverse().filter(function (c) { return c[1].pl != null; });
    return window.EU_KIT.card("Evolução do patrimônio líquido", window.EU_KIT.barras(l.map(function (c) { return [c[0], c[1].pl]; }), din) + fonte(b));
  }

  /* ---------- acionistas, cadastro, dúvidas, notícias e vizinhas ---------- */
  function acionistas(b) {
    var a = b.acionistas; if (!a || !a.lista.length) return "";
    var oficial = b.acionistasReais || (b.real && !b.brapi) || b.acionistasBrapi;
    return window.EU_KIT.card("Quem são os acionistas", a.lista.map(function (i) {
      return '<div class="acs"><span>' + esc(i[0]) + '</span><span class="tr"><i style="width:' + Math.min(100, i[1]) + '%"></i></span><b>' + num(i[1], 2) + '%</b></div>';
    }).join("") + '<p class="aviso">' + (oficial ? "Fonte: " + (b.acionistasBrapi ? "brapi, formulário de referência entregue à CVM" : "CVM, formulário de referência") + (a.ref ? " de " + dataBr(a.ref) : "") + ". Participação no total de ações." : "Nomes e percentuais de exemplo. No site pronto saem do formulário de referência entregue à CVM.") + '</p>', "", "aci");
  }
  function cadastro(a, b) {
    var c = b.cad; if (!c) return null;
    if (b.brapi) {
      var pg = c.site ? (/^https?:\/\//i.test(c.site) ? c.site : "https://" + c.site) : "";
      var seg = [["Setor", esc(c.setor || "")], ["Ramo", esc(c.ramo || "")], ["CNPJ", esc(c.cnpj || "")], ["Fundação", dataBr(c.fundacao)], ["Funcionários", c.funcionarios ? num(c.funcionarios, 0) : ""], ["Site", pg ? '<a class="mais" href="' + esc(pg) + '" target="_blank" rel="noopener nofollow">' + esc(pg.replace(/^https?:\/\//i, "").replace(/\/$/, "")) + '</a>' : ""]];
      return (c.resumo ? '<p>' + esc(c.resumo) + '</p>' : '') + seg.filter(function (i) { return i[1]; }).map(function (i) { return '<div class="ln"><span class="mut">' + i[0] + '</span><b>' + i[1] + '</b></div>'; }).join("") + '<p class="aviso">Fonte: brapi.</p>';
    }
    var site = c.site ? (/^https?:\/\//i.test(c.site) ? c.site : "https://" + c.site) : "";
    var itens = [["Razão social", esc(c.nome)], ["CNPJ", esc(D[a.t].cnpj)], ["Setor na CVM", esc(c.setor)], ["Fundação", dataBr(c.fundacao)], ["Registro na CVM", dataBr(c.registro)], ["Site", site ? '<a class="mais" href="' + esc(site) + '" target="_blank" rel="noopener nofollow">' + esc(site.replace(/^https?:\/\//i, "").replace(/\/$/, "")) + '</a>' : ""]];
    return (c.atividade ? '<p>' + esc(c.atividade) + '</p>' : '') + itens.filter(function (i) { return i[1]; }).map(function (i) { return '<div class="ln"><span class="mut">' + i[0] + '</span><b>' + i[1] + '</b></div>'; }).join("") + '<p class="aviso">Fonte: CVM, formulário cadastral.</p>';
  }
  function duvidas(a, b) {
    var ex = a.br ? " Fonte: brapi." : " Valor de exemplo.", ano = Object.keys(b.anos).sort().pop();
    var q = [["Qual é a cotação de " + a.t + "?", a.t + " está em " + F.brl(a.p) + ", com variação de " + F.pct(a.a) + " em 12 meses." + ex],
      ["Quanto " + a.t + " pagou em dividendos?", a.dy ? "Nos últimos 12 meses os pagamentos somam " + F.brl(a.p * a.dy / 100) + " por ação, o equivalente a " + F.pct(a.dy, false) + " do preço. Pagamento passado não garante o próximo." + ex : "Não há pagamento nos últimos 12 meses." + ex],
      ["Quanto a empresa lucrou em " + ano + "?", "O lucro líquido de " + ano + " foi de " + din(b.anos[ano].lucro) + (b.real ? ", segundo a demonstração entregue à CVM." : "." + " Valor de exemplo.")],
      ["Como se calcula o P/L?", "É o preço da ação dividido pelo lucro por ação dos últimos 12 meses. Mostra quantos anos de lucro o preço representa, se o lucro ficar igual."],
      ["Qual a diferença entre ON, PN e unit?", "ON (final 3) dá voto nas assembleias. PN (finais 4, 5 e 6) tem preferência no recebimento de proventos e em geral não vota. Unit (final 11) é um pacote com mais de um tipo de ação."]];
    return window.EU_KIT.card("Dúvidas comuns sobre " + a.t, q.map(function (i) { return '<details class="faq"><summary>' + i[0] + '</summary><p>' + i[1] + '</p></details>'; }).join(""), "", "duv");
  }
  function noticias(a) {
    var sem = function (s) { return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); };
    var nome = sem(a.n).replace(/\s+(on|pn|pna|pnb|unit)$/, ""), l = (window.NOTICIAS || []).filter(function (n) { return new RegExp("(^|[^a-z0-9])" + nome.replace(/[^a-z0-9 ]/g, ".") + "($|[^a-z0-9])").test(sem(n.t)); }).slice(0, 5);
    return window.EU_KIT.card("Notícias sobre " + a.n.replace(/\s+(ON|PN|PNA|PNB|Unit)$/, ""), l.length ? l.map(function (n) { return '<div class="lin"><a href="' + esc(n.link) + '" target="_blank" rel="noopener">' + esc(n.t) + '</a><span class="mut">' + esc((n.fonte ? n.fonte + " · " : "") + n.quando) + '</span></div>'; }).join("") + '<p class="aviso">Manchetes reunidas pela brapi.dev, com link para o texto no veículo citado.</p>' : '<p class="mut">Nenhuma manchete recente com o nome da empresa.</p>', '<a class="mais" href="#/noticias">Ver todas</a>', "not");
  }
  function vizinhas(a) {
    var l = X.A.filter(function (x) { return x.s === a.s && x.t !== a.t; }).sort(function (x, y) { return y.vm - x.vm; }).slice(0, 8);
    return l.length ? window.EU_KIT.card("Outras empresas de " + a.s.toLowerCase(), l.map(function (x) { return '<a class="chip f" href="#/acoes/' + x.t.toLowerCase() + '">' + x.t + '</a>'; }).join("")) : "";
  }

  /* o retorno sobre o patrimônio das listas e do comparador passa a ser o do balanço */
  X.A.forEach(function (x) { var e = D[x.t]; if (e && e.anos) { var r = indicadores(dados(x)).roe; if (r != null) x.roe = Math.round(r * 10) / 10; } });

  window.EU_BAL = { dados: dados, indicadores: indicadores, din: din, fonte: fonte, cartao: cartao, receita: receita, patrimonio: patrimonio, acionistas: acionistas, cadastro: cadastro, duvidas: duvidas, noticias: noticias, vizinhas: vizinhas };
})();
