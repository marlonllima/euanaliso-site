/* Peças comuns das páginas e os dados de EXEMPLO de todas as classes. Nenhum número aqui é real.
   No site de verdade cada lista vem da fonte indicada em mapa.js, com data. */
(function () {
  var F = window.fmt, A = window.EU_ACOES, HOJE = new Date(2026, 11, 5);
  var K = window.EU_KIT = { HOJE: HOJE }, fila = [], redes = [], seq = 0;
  window.EU_PAGES = window.EU_PAGES || {};

  /* ---------- formatação ---------- */
  var dois = K.dois = function (n) { return (n < 10 ? "0" : "") + n; };
  K.data = function (d) { return dois(d.getDate()) + "/" + dois(d.getMonth() + 1) + "/" + String(d.getFullYear()).slice(2); };
  K.milhar = function (v) { return Math.round(v).toLocaleString("pt-BR"); };
  K.num = function (v, c) { return v == null || !isFinite(v) ? "—" : v.toLocaleString("pt-BR", { minimumFractionDigits: c == null ? 2 : c, maximumFractionDigits: c == null ? 2 : c }); };
  K.brl = function (v) { return v == null || !isFinite(v) ? "—" : (v < 0 ? "−R$ " : "R$ ") + K.num(Math.abs(v), v && Math.abs(v) < 0.01 ? 4 : 2); };
  K.usd = function (v) { return v == null ? "—" : "US$ " + K.num(v); };
  K.din = function (x, v) {
    var n = v == null ? x.p : v;
    if (x.cl === "criptomoedas" && n != null && Math.abs(n) < 10) return "R$ " + K.num(n, 4);
    return x.cur === "US$" ? K.usd(n) : K.brl(n);
  };
  K.pct = function (v) { return v == null ? "—" : '<span class="pc ' + F.cls(v) + '">' + F.pct(v) + '</span>'; };
  K.pc = function (v, c) { return v == null ? "—" : K.num(v, c == null ? 2 : c) + "%"; };
  K.lerNum = function (s) { var v = parseFloat(String(s).replace(/[^\d,.-]/g, "").replace(/\./g, "").replace(",", ".")); return isFinite(v) ? v : null; };
  K.esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  K.rnd = function (chave) { var s = A.semente(chave); return function (a, b) { s = (s * 16807) % 2147483647; return a + (s / 2147483647) * (b - a); }; };
  K.pontos = function (chave, n, meses, ini, fim, ruido) {
    return A.serie(A.semente(chave), n, ini, fim, ruido).map(function (y, i) { return { d: new Date(HOJE.getTime() - Math.round(meses * 30.4 * (1 - i / (n - 1))) * 864e5), v: i === n - 1 ? fim : y }; });
  };

  /* ---------- montagem depois que a página entra na tela ---------- */
  K.depois = function (fn) { fila.push(fn); };
  K.id = function (p) { return (p || "k") + (++seq); };
  K.aoRedimensionar = function (fn) { redes.push(fn); };
  K.rodar = function (m) { redes = []; var f = fila; fila = []; f.forEach(function (fn) { fn(m); }); };
  K.limpar = function () { fila = []; };
  var espera;
  window.addEventListener("resize", function () { clearTimeout(espera); espera = setTimeout(function () { redes.forEach(function (f) { f(); }); }, 150); });

  /* ---------- peças ---------- */
  K.card = function (t, corpo, dir, id) { return '<section class="card"' + (id ? ' id="' + id + '"' : '') + '><header><h3>' + t + '</h3><div>' + (dir || "") + '</div></header><div class="cb">' + corpo + '</div></section>'; };
  K.tb = function (cols, linhas, cls) { return '<div class="tw"><table class="tb tb-s ' + (cls || "") + '"><thead><tr>' + cols.map(function (c) { return '<th>' + c + '</th>'; }).join("") + '</tr></thead><tbody>' + linhas.map(function (l) { return '<tr>' + l.map(function (c) { return '<td>' + c + '</td>'; }).join("") + '</tr>'; }).join("") + '</tbody></table></div>'; };
  /* a frase de apoio de um indicador começa sempre com maiúscula ("Aplicado: R$ 99.876,09"), mesmo que quem a montou tenha escrito em minúscula */
  K.cap = function (s) { return String(s).replace(/^((?:<[^>]*>|\s)*)([a-zà-ÿ])/, function (_, a, b) { return a + b.toUpperCase(); }); };
  K.kps = function (itens, cls) { return '<div class="kps ' + (cls || "") + '">' + itens.map(function (k) { return '<div class="kp"><small>' + k[0] + '</small><b class="kv' + (/\d/.test(String(k[1]).replace(/<[^>]*>/g, "")) || String(k[1]).replace(/<[^>]*>/g, "").length < 11 ? "" : " tx") + '">' + k[1] + '</b>' + (k[2] ? '<small class="mut">' + K.cap(k[2]) + '</small>' : '') + '</div>'; }).join("") + '</div>'; };
  K.botoes = function (id, itens, on) { return '<div class="per" id="' + id + '">' + itens.map(function (x) { return '<button type="button" data-v="' + x + '"' + (x === on ? ' class="on" aria-pressed="true"' : ' aria-pressed="false"') + '>' + x + '</button>'; }).join("") + '</div>'; };
  K.marcar = function (grupo, botao) { [].forEach.call(grupo.children, function (x) { x.classList.toggle("on", x === botao); x.setAttribute("aria-pressed", x === botao); }); };
  K.aoClicar = function (id, fn) { K.depois(function (m) { var g = m.querySelector("#" + id); if (g) g.onclick = function (e) { var b = e.target.closest("[data-v]"); if (!b) return; K.marcar(g, b); fn(b.getAttribute("data-v"), m); }; }); };
  /* cartão com botões que trocam o conteúdo */
  K.troca = function (titulo, opcoes, fn, dir) {
    var idb = K.id("tb"), idc = K.id("tc");
    K.aoClicar(idb, function (v, m) { m.querySelector("#" + idc).innerHTML = fn(v); });
    return K.card(titulo, '<div id="' + idc + '">' + fn(opcoes[0]) + '</div>', (dir || "") + K.botoes(idb, opcoes, opcoes[0]));
  };
  K.abas = function (itens, on) { return '<div class="tabs">' + itens.map(function (i) { return '<a class="' + (i[0] === on ? "on" : "") + '" href="#/' + i[2] + '">' + i[1] + '</a>'; }).join("") + '</div>'; };
  K.barras = function (itens, fmt) {
    var mx = Math.max.apply(null, itens.map(function (i) { return Math.abs(i[1]); })) || 1;
    return '<div class="bars">' + itens.map(function (i) { return '<div title="' + i[0] + ": " + fmt(i[1]) + '"><b>' + fmt(i[1]) + '</b><span><i style="height:' + Math.max(2, Math.round(Math.abs(i[1]) / mx * 100)) + '%' + (i[1] < 0 ? ";background:#C4574B" : "") + '"></i></span><small>' + i[0] + '</small></div>'; }).join("") + '</div>';
  };
  K.faixas = function (itens) { return itens.map(function (i) { return '<div class="fx"><span>' + i[0] + '</span><span class="tr"><i style="width:' + Math.min(100, i[1]) + '%"></i></span><b>' + K.num(i[1], 0) + '%</b></div>'; }).join(""); };
  var TONS = ["#2D5A4C", "#3B6FB6", "#B4662A", "#6FA68F", "#7C5CA8", "#8A8F99", "#C2873E", "#2F7F8C"];
  /* por ativo, ou com mais fatias que cores: um verde só, do escuro ao claro, na ordem do tamanho */
  function tons(n, rampa) {
    if (!rampa && n <= 8) return TONS;
    if (n < 2) return [TONS[0]];
    var a = [31, 74, 61], b = [178, 209, 195], l = [];
    for (var i = 0; i < n; i++) l.push("rgb(" + a.map(function (v, j) { return Math.round(v + (b[j] - v) * i / (n - 1)); }).join(",") + ")");
    return l;
  }
  /* itens: [nome, valor, linha pequena]. Com o segundo argumento ({un: ["ativo", "ativos"], max, rampa}) a lista mostra todos, com o valor em reais,
     o meio da rosca conta os itens e passar o mouse numa linha destaca a fatia dela. */
  K.rosca = function (itens, o) {
    var tot = itens.reduce(function (s, i) { return s + i[1]; }, 0) || 1, a = 0, C = 2 * Math.PI * 42, T = o ? tons(itens.length, o.rampa) : TONS, max = o && o.max || 1e9;
    var cor = function (k) { return T[k % T.length]; };
    var arcos = itens.map(function (i, k) { var f = i[1] / tot, x = '<circle data-k="' + k + '" cx="60" cy="60" r="42" fill="none" stroke="' + cor(k) + '" stroke-width="18" stroke-dasharray="' + Math.max(0, f * C - (o ? 1.2 : 2)).toFixed(1) + " " + C.toFixed(1) + '" stroke-dashoffset="' + (-a * C).toFixed(1) + '" transform="rotate(-90 60 60)"><title>' + i[0] + ": " + K.num(f * 100, 1) + '%</title></circle>'; a += f; return x; }).join("");
    if (!o) return '<div class="rosca"><svg viewBox="0 0 120 120" width="150" height="150" role="img" aria-label="Divisão em percentuais">' + arcos + '</svg><ul>' + itens.map(function (i, k) { return '<li><i style="background:' + cor(k) + '"></i><span>' + i[0] + '</span><b>' + K.num(i[1] / tot * 100, 1) + '%</b></li>'; }).join("") + '</ul></div>';
    var un = itens.length === 1 ? o.un[0] : o.un[1];
    var meio = '<text class="rc-n" x="60" y="62" text-anchor="middle" data-d="' + itens.length + '">' + itens.length + '</text><text class="rc-u" x="60" y="74" text-anchor="middle" data-d="' + K.cap(un) + '">' + K.cap(un) + '</text>';
    var linhas = itens.map(function (i, k) {
      var p = K.num(i[1] / tot * 100, 1) + "%";
      return '<li data-k="' + k + '" data-p="' + p + '" data-n="' + String(i[0]).replace(/<[^>]*>/g, "") + '"' + ' class="' + (i[2] ? "d2" : "") + (k >= max ? " rx" : "") + '"><i style="background:' + cor(k) + '"></i><span>' + i[0] + (i[2] ? '<small title="' + i[2] + '">' + i[2] + '</small>' : '') + '</span><em>' + K.brl(i[1]) + '</em><b>' + p + '</b></li>';
    }).join("");
    return '<div class="rosca rc2"><svg viewBox="0 0 120 120" width="150" height="150" role="img" aria-label="Divisão em percentuais">' + arcos + meio + '</svg><div class="rc-l"><ul>' + linhas + '</ul>' +
      (itens.length > max ? '<button type="button" class="rc-mais">Mostrar os outros ' + (itens.length - max) + '</button>' : '') + '</div></div>';
  };
  /* rosca completa: o mouse (ou o toque) numa linha ou numa fatia destaca as duas e mostra o percentual no meio */
  if (!K.roscaViva) {
    K.roscaViva = true;
    var soltar = function (r) {
      r.classList.remove("foco"); [].forEach.call(r.querySelectorAll(".on"), function (x) { x.classList.remove("on"); });
      [].forEach.call(r.querySelectorAll("text"), function (t) { t.textContent = t.getAttribute("data-d"); });
    };
    document.addEventListener("mouseover", function (e) {
      var el = e.target.closest && e.target.closest(".rc2 [data-k]"), r = el && el.closest(".rc2");
      [].forEach.call(document.querySelectorAll(".rc2.foco"), function (x) { if (x !== r || !el) soltar(x); });
      if (!el) return;
      var k = el.getAttribute("data-k"), li = r.querySelector('li[data-k="' + k + '"]'), nome = li.getAttribute("data-n");
      [].forEach.call(r.querySelectorAll(".on"), function (x) { x.classList.remove("on"); });
      [].forEach.call(r.querySelectorAll('[data-k="' + k + '"]'), function (x) { x.classList.add("on"); });
      r.classList.add("foco");
      r.querySelector(".rc-n").textContent = li.getAttribute("data-p");
      r.querySelector(".rc-u").textContent = nome.length > 15 ? nome.slice(0, 14) + "…" : nome;
    });
    document.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest(".rc-mais"); if (!b) return;
      b.parentNode.querySelector("ul").classList.add("tudo"); b.parentNode.removeChild(b);
    });
  }
  K.grafico = function (titulo, o) {
    var id = K.id("gr"), pers = o.periodos, atual = o.per || (pers && pers[Math.min(2, pers.length - 1)]) || "";
    K.depois(function (m) {
      var box = m.querySelector("#" + id); if (!box) return;
      var per = atual;
      function d() { var s = o.series(per); if (o.cab) m.querySelector("#" + id + "c").innerHTML = o.cab(s); window.EU_FICHA.linhas(box, s, o.fmt, titulo); }
      d(); redes.push(d);
      var bts = m.querySelector("#" + id + "p");
      if (bts) bts.onclick = function (e) { var b = e.target.closest("button"); if (!b) return; per = b.getAttribute("data-v"); K.marcar(bts, b); if (o.espera) o.espera(per, function () { if (document.body.contains(box)) d(); }); else d(); };
    });
    return K.card(titulo, (o.legenda ? '<div class="leg2">' + o.legenda + '</div>' : '') + '<div class="vlg" id="' + id + 'c"></div><div id="' + id + '"></div>' + (o.nota ? '<p class="aviso">' + o.nota + '</p>' : ''), pers ? K.botoes(id + "p", pers, atual) : "", o.id);
  };
  K.legenda = function (s) { return s.map(function (x) { return '<span><i style="background:' + x[1] + '"></i>' + x[0] + '</span>'; }).join(""); };

  /* tabela que ordena, filtra e mostra mais. cols: [rótulo, função do valor para ordenar, função do HTML] */
  K.grade = function (o) {
    var id = K.id("gd"), est = { ordem: o.ordem == null ? -1 : o.ordem, sinal: o.sinal || -1, tudo: false, q: "", f: "", setor: true, fech: {}, mais: {} }, max = o.max || 12;
    /* listas com categoria podem aparecer agrupadas (visual limpo): uma faixa por setor, com a média simples dos papéis */
    var iCat = o.cols.map(function (c) { return c[0]; }).indexOf("Categoria"), MED = { "Dia": "d", "12 meses": "a", "Dividend yield": "dy", "DY": "dy" };
    var podeSetor = function () { return iCat >= 0 && o.cols[0][0] !== "#" && o.itens().length >= 8 && document.documentElement.classList.contains("limpo"); };
    function media(l, k) { var v = l.map(function (x) { return x[k]; }).filter(function (n) { return n != null && isFinite(n); }); return v.length ? v.reduce(function (a, b) { return a + b; }, 0) / v.length : null; }
    function porSetor(l) {
      var gs = {}, ordem = []; l.forEach(function (x) { var k = x.s || "Outros"; if (!gs[k]) { gs[k] = []; ordem.push(k); } gs[k].push(x); });
      /* a ordem dos setores segue a coluna escolhida: pela média quando ela é percentual, pelo primeiro papel nas outras */
      var m = est.ordem >= 0 && MED[o.cols[est.ordem][0]];
      if (m) ordem.sort(function (a, b) { var x = media(gs[a], m), y = media(gs[b], m); return x == null ? 1 : y == null ? -1 : est.sinal * (x - y); });
      var cols = o.cols.filter(function (c, i) { return i !== iCat; }), n = 0, tr = "", falta = false;
      ordem.forEach(function (k, gi) {
        if (!o.curto && !est.tudo && n >= max) { falta = true; return; }
        var g = gs[k], fech = est.fech[k]; n += g.length;
        tr += '<tr class="gset"><td><button type="button" data-g="' + K.esc(k) + '" aria-expanded="' + !fech + '"><i class="sx"></i>' + K.esc(k) + '<small>' + g.length + '</small></button></td>' + cols.slice(1).map(function (c) { var f = MED[c[0]]; if (!f) return "<td></td>"; var y = {}; y[f] = media(g, f); return '<td title="Média do setor">' + (y[f] == null ? "" : c[2](y)) + '</td>'; }).join("") + '</tr>';
        /* lista muito longa: cada setor abre com os primeiros, e o resto entra no clique */
        var corta = o.curto && !est.tudo && !est.q && !est.f && !est.mais[k] && g.length > o.curto + 1;
        if (!fech) tr += (corta ? g.slice(0, o.curto) : g).map(function (x) { return '<tr class="itset" style="--cs:' + TONS[gi % 8] + '">' + cols.map(function (c) { return '<td>' + c[2](x) + '</td>'; }).join("") + '</tr>'; }).join("") + (corta ? '<tr class="itset" style="--cs:' + TONS[gi % 8] + '"><td colspan="' + cols.length + '"><button type="button" class="mais" data-m="' + K.esc(k) + '">Mais ' + (g.length - o.curto) + ' em ' + K.esc(k) + '</button></td></tr>' : "");
      });
      return { tr: tr, falta: falta };
    }
    function corpo() {
      var l = o.itens().filter(function (x) { return (!est.q || o.texto(x).toLowerCase().indexOf(est.q) >= 0) && (!est.f || o.grupo(x) === est.f); });
      if (est.ordem >= 0) { var val = o.cols[est.ordem][1]; l = l.slice().sort(function (a, b) { var x = val(a), y = val(b); if (x == null) return 1; if (y == null) return -1; return est.sinal * (typeof x === "string" ? x.localeCompare(y) : x - y); }); }
      var v = est.tudo ? l : l.slice(0, max), agr = est.setor && l.length && podeSetor() ? porSetor(l) : null;
      var th = o.cols.map(function (c, i) { if (agr && i === iCat) return ""; if (!c[1]) return '<th>' + c[0] + '</th>'; var on = i === est.ordem; return '<th' + (on ? ' aria-sort="' + (est.sinal > 0 ? "ascending" : "descending") + '"' : '') + '><button type="button" data-o="' + i + '">' + c[0] + (on ? (est.sinal > 0 ? " ▲" : " ▼") : "") + '</button></th>'; }).join("");
      var tr = agr ? agr.tr : v.map(function (x) { return '<tr>' + o.cols.map(function (c) { return '<td>' + c[2](x) + '</td>'; }).join("") + '</tr>'; }).join("");
      return (l.length ? '<div class="tw"><table class="tb tb-a' + (o.cls ? " " + o.cls : "") + (agr ? " tb-g" : "") + '"><thead><tr>' + th + '</tr></thead><tbody>' + tr + '</tbody></table></div>' : '<p class="mut">Nada encontrado com esse filtro.</p>') +
        ((agr ? agr.falta || est.tudo && l.length > max : l.length > max) ? '<div class="pe"><button type="button" class="btn o sm" data-tudo>' + (est.tudo ? "Mostrar menos" : "Mostrar tudo (" + l.length + ")") + '</button></div>' : '');
    }
    K.depois(function (m) {
      var cx = m.querySelector("#" + id); if (!cx) return;
      var alvo = cx.querySelector(".gd-c"), pintar = function () { alvo.innerHTML = corpo(); };
      o.pintar = pintar;
      var q = cx.querySelector("input[type=search]"), s = cx.querySelector("select");
      if (q) q.oninput = function () { est.q = q.value.trim().toLowerCase(); pintar(); };
      if (s) s.onchange = function () { est.f = s.value; pintar(); };
      var bs = cx.querySelector(".bt-setor"); if (bs) bs.onclick = function () { est.setor = !est.setor; bs.setAttribute("aria-pressed", est.setor); pintar(); };
      alvo.onclick = function (e) {
        var b = e.target.closest("[data-o]");
        if (b) { var i = +b.getAttribute("data-o"); est.sinal = i === est.ordem ? -est.sinal : (typeof o.cols[i][1](o.itens()[0]) === "string" ? 1 : -1); est.ordem = i; pintar(); }
        else if ((b = e.target.closest("[data-g]"))) { var k = b.getAttribute("data-g"); est.fech[k] = !est.fech[k]; pintar(); }
        else if ((b = e.target.closest("[data-m]"))) { est.mais[b.getAttribute("data-m")] = true; pintar(); }
        else if (e.target.closest("[data-tudo]")) { est.tudo = !est.tudo; pintar(); }
      };
    });
    var filtros = "";
    if (o.texto) filtros += '<input type="search" placeholder="Filtrar por nome ou código" aria-label="Filtrar">';
    if (o.grupo) { var g = o.itens().map(o.grupo).filter(function (s, i, l) { return l.indexOf(s) === i; }).sort(); filtros += '<select aria-label="Categoria"><option value="">Todos</option>' + g.map(function (x) { return '<option>' + x + '</option>'; }).join("") + '</select>'; }
    if (podeSetor()) filtros += '<button type="button" class="bt-setor" aria-pressed="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4v14a2 2 0 0 0 2 2h3M5 10h5M13 7h7v5h-7zM13 17h7v4h-7z"/></svg>' + ({ acoes: "Por setor", stocks: "Por setor", fiis: "Por segmento", reits: "Por segmento" }[(o.itens()[0] || {}).cl] || "Por categoria") + '</button>';
    return '<div id="' + id + '">' + (filtros ? '<div class="ft">' + filtros + '</div>' : '') + '<div class="gd-c">' + corpo() + '</div></div>';
  };

  /* ---------- dados de exemplo por classe ---------- */
  function lista(cl, cur, linhas) { return linhas.map(function (x) { return { cl: cl, cur: cur, t: x[0], n: x[1], s: x[2], p: x[3], d: x[4], a: x[5], dy: x[6], pl: x[7], pvp: x[8], roe: x[9], vm: x[10] }; }); }
  var U = K.U = {};
  U.acoes = A.A; U.acoes.forEach(function (x) { x.cl = "acoes"; x.cur = "R$"; });
  U.fiis = window.EU_FIIS.A; U.fiis.forEach(function (x) { x.cl = "fiis"; x.cur = "R$"; x.vm = x.pl; x.patr = x.pl; x.pl = null; x.roe = null; var u = window.EU_CVM.ultimo(x.t); if (u) x.vm = x.patr = u.pl / 1e9; });
  // ticker, nome, categoria, preço, % dia, % 12m, DY, P/L, P/VP, ROE, tamanho (bi)
  U.etfs = lista("etfs", "R$", [["IVVB11", "iShares S&P 500", "Índice dos EUA", 469.70, -1.04, 14.2, 0, 24.1, null, null, 12.4], ["BOVA11", "iShares Ibovespa", "Nacionais", 167.55, -0.69, 9.0, 0, 8.9, null, null, 18.2], ["SMAL11", "iShares Small Caps", "Nacionais", 112.30, 0.42, 4.6, 0, 11.2, null, null, 2.6], ["WRLD11", "Investo Mundo", "Índice dos EUA", 134.10, -0.55, 12.8, 0, 19.7, null, null, 0.9], ["SPXB11", "Buena Vista S&P 500", "Índice dos EUA", 17.42, -0.91, 13.5, 0, 24.0, null, null, 0.7], ["NASD11", "Trend Nasdaq 100", "Índice dos EUA", 21.40, -1.70, 18.9, 0, 31.4, null, null, 0.6], ["GOLD11", "Trend Ouro", "Commodities", 22.34, 1.73, 34.2, 0, null, null, null, 3.1], ["DIVO11", "It Now IDIV", "Nacionais", 121.35, -0.41, 13.1, 0, 7.4, null, null, 1.8], ["HASH11", "Hashdex Cripto", "Cripto", 68.20, -2.35, -11.7, 0, null, null, null, 2.2], ["IMAB11", "It Now IMA-B", "Renda fixa", 104.80, 0.08, 9.8, 0, null, null, null, 2.0], ["LFTB11", "Investo Tesouro Selic", "Renda fixa", 122.60, 0.05, 13.9, 0, null, null, null, 1.4], ["SPYI11", "Income S&P 500", "Índice dos EUA", 98.70, -0.30, 6.1, 11.4, 23.5, null, null, 0.4], ["BOVV11", "It Now Ibovespa", "Nacionais", 131.90, -0.66, 8.9, 0, 8.9, null, null, 3.5], ["XINA11", "Trend China", "Outros países", 9.12, 0.77, 7.3, 0, 12.1, null, null, 0.3], ["ACWI11", "Trend Global", "Outros países", 15.88, -0.21, 11.0, 0, 18.8, null, null, 0.5]]);
  /* ETFs listados fora do Brasil (valores de exemplo): têm ficha, busca e categoria própria,
     mas ficam fora da lista principal para não misturar patrimônio em dólar com em real */
  K.FORA = lista("etfs", "US$", [["VOO", "Vanguard S&P 500", "Índice dos EUA", 540.00, -0.62, 15.1, 1.2, 25.3, null, null, 620], ["QQQ", "Invesco Nasdaq 100", "Índice dos EUA", 510.00, -0.91, 19.4, 0.6, 32.0, null, null, 330], ["SCHD", "Schwab US Dividend", "Índice dos EUA", 27.40, 0.21, 4.2, 3.7, 16.8, null, null, 68], ["VT", "Vanguard Total World", "Global", 120.00, -0.40, 12.9, 1.8, 20.1, null, null, 48], ["BND", "Vanguard Total Bond", "Renda fixa", 73.20, 0.05, 2.1, 3.9, null, null, null, 130], ["CSPX", "iShares Core S&P 500", "Irlandeses", 640.00, -0.60, 15.0, 0, 25.3, null, null, 110], ["VWRA", "Vanguard FTSE All-World", "Irlandeses", 148.00, -0.42, 12.7, 0, 19.8, null, null, 32]]);
  K.todos = function (cl) { return (U[cl] || []).concat(cl === "etfs" ? K.FORA : []); };
  U.stocks = lista("stocks", "US$", [["AAPL", "Apple", "Tecnologia", 241.30, -0.52, 14.8, 0.4, 33.1, 52.0, 148.0, 3640], ["MSFT", "Microsoft", "Tecnologia", 448.10, 0.31, 9.6, 0.7, 34.8, 11.2, 33.5, 3330], ["GOOGL", "Alphabet", "Comunicação", 196.40, 1.12, 22.5, 0.4, 24.2, 7.1, 30.8, 2390], ["NVDA", "Nvidia", "Tecnologia", 142.70, -2.04, 41.0, 0.03, 48.5, 44.0, 91.0, 3480], ["AMZN", "Amazon", "Consumo", 228.90, 0.66, 17.3, 0, 41.0, 8.4, 22.1, 2410], ["META", "Meta", "Comunicação", 612.50, -0.88, 19.4, 0.3, 27.9, 8.9, 34.6, 1550], ["TSLA", "Tesla", "Consumo", 352.20, 2.91, 28.6, 0, 98.0, 14.2, 13.0, 1130], ["TSM", "Taiwan Semiconductor", "Tecnologia", 201.60, -1.21, 33.9, 1.3, 29.0, 7.8, 28.0, 1040], ["JPM", "JPMorgan Chase", "Financeiro", 246.80, 0.18, 24.1, 2.1, 13.4, 2.2, 17.0, 694], ["V", "Visa", "Financeiro", 318.40, 0.05, 13.2, 0.8, 30.8, 16.0, 52.0, 622], ["KO", "Coca-Cola", "Consumo", 63.20, 0.41, 5.9, 3.1, 25.1, 10.4, 41.0, 272], ["JNJ", "Johnson & Johnson", "Saúde", 147.90, 0.62, -2.6, 3.3, 22.7, 5.0, 22.0, 356], ["PG", "Procter & Gamble", "Consumo", 171.30, 0.22, 6.4, 2.4, 28.0, 7.9, 29.0, 403], ["XOM", "Exxon Mobil", "Energia", 112.40, -0.94, 3.1, 3.5, 13.9, 1.9, 14.0, 494], ["DIS", "Disney", "Comunicação", 114.80, 1.45, 18.0, 0.8, 37.0, 2.1, 5.8, 208]]);
  var BDRM = { AAPL: ["AAPL34", 72.40], MSFT: ["MSFT34", 107.10], GOOGL: ["GOGL34", 93.80], NVDA: ["NVDC34", 17.03], AMZN: ["AMZO34", 65.20], META: ["M1TA34", 124.30], TSLA: ["TSLA34", 62.90], TSM: ["TSMC34", 150.20], JPM: ["JPMC34", 141.60], V: ["VISA34", 91.30], KO: ["COCA34", 60.40], JNJ: ["JNJB34", 56.50], PG: ["PGCO34", 65.40], XOM: ["EXXO34", 80.70], DIS: ["DISB34", 41.20] };
  U.bdrs = U.stocks.map(function (x) { var b = BDRM[x.t]; var y = {}; for (var k in x) y[k] = x[k]; y.cl = "bdrs"; y.cur = "R$"; y.t = b[0]; y.p = b[1]; y.a = Math.round((x.a + 4.1) * 10) / 10; return y; });
  U.criptomoedas = lista("criptomoedas", "R$", [["BTC", "Bitcoin", "Moeda", 524300, -1.90, 6.4, 0, null, null, null, 10400], ["ETH", "Ethereum", "Plataforma", 19240, -2.41, -12.0, 0, null, null, null, 2310], ["USDT", "Tether", "Dólar digital", 5.72, 0.02, -4.1, 0, null, null, null, 790], ["BNB", "BNB", "Plataforma", 3890, 0.84, 18.2, 0, null, null, null, 540], ["SOL", "Solana", "Plataforma", 1215, 3.12, -5.6, 0, null, null, null, 590], ["XRP", "XRP", "Pagamentos", 13.40, -0.73, 62.0, 0, null, null, null, 760], ["USDC", "USD Coin", "Dólar digital", 5.71, 0.01, -4.1, 0, null, null, null, 250], ["TRX", "TRON", "Plataforma", 1.54, 0.40, 29.0, 0, null, null, null, 133], ["ADA", "Cardano", "Plataforma", 4.62, -3.55, -18.4, 0, null, null, null, 165], ["DOGE", "Dogecoin", "Moeda", 1.93, -2.80, -9.9, 0, null, null, null, 281]]);
  U.reits = lista("reits", "US$", [["O", "Realty Income", "Varejo", 57.80, 0.33, 1.9, 5.5, null, 1.3, null, 50], ["PLD", "Prologis", "Logística", 112.20, -0.64, -4.3, 3.4, null, 1.9, null, 104], ["AMT", "American Tower", "Torres", 198.40, 0.91, 3.0, 3.2, null, 11.0, null, 93], ["SPG", "Simon Property", "Shoppings", 178.90, 0.12, 17.5, 4.7, null, 19.0, null, 58], ["EQIX", "Equinix", "Data centers", 912.50, -1.33, 9.7, 1.8, null, 6.4, null, 88], ["VICI", "Vici Properties", "Cassinos", 31.40, 0.48, 2.2, 5.4, null, 1.2, null, 33], ["PSA", "Public Storage", "Armazenagem", 318.10, -0.27, 6.8, 3.8, null, 6.1, null, 56], ["DLR", "Digital Realty", "Data centers", 176.60, -0.90, 14.3, 2.8, null, 2.9, null, 59]]);
  U.fundos = lista("fundos", "R$", [["Renda Fixa DI", "Renda fixa"], ["Crédito Privado", "Renda fixa"], ["Multimercado Macro", "Multimercado"], ["Multimercado Livre", "Multimercado"], ["Ações Valor", "Ações"], ["Ações Dividendos", "Ações"], ["Ações Small Caps", "Ações"], ["Cambial Dólar", "Cambial"], ["Previdência Moderada", "Previdência"], ["Previdência Arrojada", "Previdência"]].map(function (f, i) { var r = K.rnd("fundo" + i); return ["Fundo Exemplo " + (i + 1), f[0], f[1], r(1, 8), r(-0.6, 0.8), r(-3, 19), 0, null, null, null, r(0.1, 9)]; }));

  /* índices, commodities e moedas: [valor, % dia, % 12m, unidade] */
  K.GV = { selic: [15.00, 0, 3.2, "%"], ipca: [4.50, 0, -0.4, "%"], cdi: [14.90, 0, 3.2, "%"], ibov: [128450, -0.42, 9.04, ""], ifix: [3612, 0.31, 7.7, ""], smll: [2140, 0.55, 4.2, ""], spx: [6015, -0.85, 14.6, ""], idiv: [9480, -0.18, 13.1, ""], "nasdaq-100": [21340, -1.21, 19.2, ""], "pl-ibovespa": [8.9, 0.1, -3.0, "x"], "pl-spx": [24.1, -0.8, 6.2, "x"],
    "petroleo-brent": [73.40, -0.92, -8.1, "US$"], "petroleo-wti": [69.80, -1.05, -8.7, "US$"], ouro: [2668, 1.21, 31.4, "US$"], prata: [30.90, 1.74, 27.0, "US$"], "minerio-de-ferro": [104.20, 0.40, -14.6, "US$"], milho: [4.31, -0.35, -9.2, "US$"], cafe: [3.28, 2.14, 58.0, "US$"], acucar: [0.21, -0.61, -17.0, "US$"], cobre: [4.18, 0.22, 7.4, "US$"], aluminio: [2590, -0.15, 15.1, "US$"],
    dolar: [5.71, 0.18, -4.1, "R$"], euro: [6.02, 0.24, -5.0, "R$"], yuan: [0.79, 0.05, -5.6, "R$"], libra: [7.26, 0.31, -3.2, "R$"], "franco-suico": [6.46, 0.12, -2.1, "R$"], "dolar-canadense": [4.06, -0.08, -7.4, "R$"], "dolar-australiano": [3.66, -0.21, -6.8, "R$"] };
  /* números oficiais já coletados (publicos.js): entram no lugar dos de exemplo, com fonte e data */
  var PB = window.PUBLICOS; K.REAL = {};
  var curta = function (d) { return d.slice(0, 6) + d.slice(8); };
  if (PB) {
    K.GV.selic = [PB.selic.v, 0, 0, "%"]; K.REAL.selic = { curto: "desde " + curta(PB.selic.desde), longo: "Meta definida pelo Copom, em vigor desde " + PB.selic.desde + "." };
    K.GV.cdi = [PB.cdi.v, 0, 0, "%"]; K.REAL.cdi = { curto: "ao ano", longo: "Taxa ao ano." };
    K.GV.ipca = [PB.ipca.doze, 0, 0, "%"]; K.REAL.ipca = { curto: "12 meses até " + PB.ipca.ref, longo: "Acumulado em 12 meses até " + PB.ipca.ref + "; no mês, " + PB.ipca.mes.toLocaleString("pt-BR", { minimumFractionDigits: 2 }) + "%." };
    K.GV.dolar = [PB.dolar.v, PB.dolar["var"], K.GV.dolar[2], "R$"]; K.REAL.dolar = { curto: "venda", longo: "Dólar de venda." };
  }
  K.gv = function (slug, v) { var g = K.GV[slug], u = g[3], x = v == null ? g[0] : v; return u === "%" ? K.num(x) + "%" : u === "x" ? K.num(x, 1) : u ? u + " " + K.num(x, x < 100 ? 2 : 0) : K.milhar(x); };

  K.href = function (x) { return "#/" + x.cl + "/" + encodeURIComponent(x.t.toLowerCase()); };
  K.achar = function (cl, t) { try { t = decodeURIComponent(t); } catch (e) { /* endereço digitado com "%" solto */ } t = t.toLowerCase(); return K.todos(cl).filter(function (x) { return x.t.toLowerCase() === t; })[0] || null; };
  /* acha pelo código; se não for código, pelo começo do nome ("weg", "bitcoin") e depois por um pedaço dele */
  K.qualquer = function (t) {
    var CLS = ["acoes", "fiis", "bdrs", "etfs", "stocks", "criptomoedas", "reits"], x = null;
    var limpo = function (s) { return String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim(); }, q = limpo(t);
    CLS.forEach(function (cl) { x = x || K.todos(cl).filter(function (y) { return limpo(y.t) === q; })[0]; });
    if (x || q.length < 3) return x || null;
    [0, 1].forEach(function (modo) { CLS.forEach(function (cl) { x = x || K.todos(cl).filter(function (y) { var p = limpo(y.n).indexOf(q); return modo ? p > 0 : p === 0; })[0]; }); });
    return x || null;
  };
  K.nome = function (x) { return '<a class="atv" href="' + K.href(x) + '">' + window.logo(x.cl === "fundos" ? "FD" : x.t) + '<span><b>' + x.t + '</b><small>' + x.n + '</small></span></a>'; };
  K.linha = function (x, valor) { return '<div class="lin">' + K.nome(x) + '<span class="vl">' + valor + '</span></div>'; };
  K.mini = function (chave, v12, w, h) {
    w = w || 90; h = h || 26;
    var v = A.serie(A.semente(chave), 26, 100, 100 * (1 + v12 / 100), 0.04), mn = Math.min.apply(null, v), mx = Math.max.apply(null, v);
    return '<svg class="spk" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + " " + h + '" aria-hidden="true"><path d="' + v.map(function (y, i) { return (i ? "L" : "M") + (1 + i * (w - 2) / 25).toFixed(1) + " " + (h - 2 - (y - mn) / (mx - mn || 1) * (h - 4)).toFixed(1); }).join("") + '"/></svg>';
  };
  var PER = K.PER = { "1M": [22, 1], "6M": [60, 6], "1A": [52, 12], "5A": [60, 60] };
  /* série de preço de um ativo, terminando no preço atual e coerente com a variação de 12 meses */
  K.precos = function (x, per) {
    var c = PER[per], ano = 1 + x.a / 100, tot = per === "1A" ? ano : per === "1M" ? 1 + (x.d * 2 + x.a / 12) / 100 : per === "6M" ? 1 + x.a * 0.55 / 100 : Math.pow(ano, 3.1);
    return K.pontos(x.t + per, c[0], c[1], x.p / tot, x.p, per === "1M" ? 0.012 : 0.03);
  };
})();
