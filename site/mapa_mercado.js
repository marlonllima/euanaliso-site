/* Mapa do mercado da home: lê ativos/lista.js, eua/lista.js e mapa/lista.js; relê a cada 15 minutos (ritmo da rotina de preços) com a aba visível. */
(function () {
  var box = document.getElementById("mm_mapa"); if (!box) return;
  var PER = { d: "Diário", v1: "Mensal", a: "Anual" }, ESC = { d: 3, v1: 12, a: 40 };
  var GRUPOS = [
    ["Ações da B3", [["IBOV", "Ibovespa"], ["IBXL", "IBrX 50"], ["IBXX", "IBrX 100"], ["SMLL", "Small Caps"], ["IDIV", "Dividendos"], ["IFNC", "Financeiro"], ["IMAT", "Materiais Básicos"], ["UTIL", "Utilidade Pública"], ["IAGRO", "Agronegócio"], ["ISE", "ISE"], ["IGCT", "Governança"], ["TODAS", "Todas as ações"]]],
    ["Fundos imobiliários", [["FIIS", "FIIs mais negociados"]]],
    ["Exterior", [["SP500", "S&P 500"], ["NASDAQ100", "Nasdaq-100"]]]
  ];
  var lista = "IBOV", per = "d", MAX = 100;
  var nomeLista = function (c) { for (var i = 0; i < GRUPOS.length; i++) for (var j = 0; j < GRUPOS[i][1].length; j++) if (GRUPOS[i][1][j][0] === c) return GRUPOS[i][1][j][1]; return c; };

  function objs(cols, rows) {
    var ix = {}; cols.forEach(function (c, i) { ix[c] = i; });
    return rows.map(function (r) { return { t: r[0], n: r[ix.n], s: r[ix.s], p: r[ix.p], d: r[ix.d], v1: r[ix.v1], a: r[ix.a], vm: ix.vm != null ? r[ix.vm] : null, liq: ix.liq != null ? r[ix.liq] : null }; });
  }
  function linhas() {
    var B = window.EU_B3, E = window.EU_EUA, L = window.EU_LISTAS || {}, out = [], moeda = "R$";
    var ok = function (o) { return o.d != null && o.v1 != null && o.a != null; };
    if (lista === "FIIS") {
      if (!B) return { r: [], m: "R$", k: .5 };
      out = objs(B.cols.fiis, B.fiis).filter(function (o) { return ok(o) && o.liq; }).sort(function (a, b) { return b.liq - a.liq; }).slice(0, 80);
      return { r: out, m: "R$", k: .5 };
    }
    if (lista === "SP500" || lista === "NASDAQ100") {
      if (!E || !L[lista]) return { r: [], m: "US$", k: 1 };
      var mp = {}; objs(E.cols, E.l).forEach(function (o) { mp[o.t] = o; });
      out = L[lista].t.map(function (x) { return mp[x[0]]; }).filter(function (o) { return o && ok(o); }).slice(0, MAX);
      return { r: out, m: "US$", k: 1 };
    }
    if (!B) return { r: [], m: "R$", k: 1 };
    var ac = objs(B.cols.acoes, B.acoes);
    if (lista === "TODAS") out = ac.filter(function (o) { return ok(o) && o.vm; }).sort(function (a, b) { return b.vm - a.vm; }).slice(0, MAX);
    else {
      var mp2 = {}; ac.forEach(function (o) { mp2[o.t] = o; });
      out = ((L[lista] || {}).t || []).map(function (x) { return mp2[x[0]]; }).filter(function (o) { return o && ok(o); }).slice(0, MAX);
    }
    return { r: out, m: "R$", k: 1 };
  }

  function pc(x, c) { c = c == null ? 2 : c; return (x >= 0 ? "+" : "−") + Math.abs(x).toFixed(c).replace(".", ",") + "%"; }
  function mix(t) { t = Math.max(-1, Math.min(1, t)); var n = [238, 241, 240], r = t >= 0 ? [62, 155, 108] : [201, 84, 77], k = Math.pow(Math.abs(t), .6); return "rgb(" + n.map(function (c, i) { return Math.round(c + (r[i] - c) * k * .9); }).join(",") + ")"; }
  function squarify(items, x, y, w, h) {
    var out = [], tot = items.reduce(function (a, i) { return a + i.v; }, 0), sc = w * h / tot;
    items = items.map(function (i) { return { d: i.d, a: i.v * sc }; });
    function worst(row, side) { var s = row.reduce(function (a, i) { return a + i.a; }, 0), mx = Math.max.apply(null, row.map(function (i) { return i.a; })), mn = Math.min.apply(null, row.map(function (i) { return i.a; })); return Math.max(side * side * mx / (s * s), s * s / (side * side * mn)); }
    function lay(row, x, y, w, h) {
      var s = row.reduce(function (a, i) { return a + i.a; }, 0);
      if (w >= h) { var rw = s / h, yy = y; row.forEach(function (i) { var ih = i.a / rw; out.push({ d: i.d, x: x, y: yy, w: rw, h: ih }); yy += ih; }); return [x + rw, y, w - rw, h]; }
      var rh = s / w, xx = x; row.forEach(function (i) { var iw = i.a / rh; out.push({ d: i.d, x: xx, y: y, w: iw, h: rh }); xx += iw; }); return [x, y + rh, w, h - rh];
    }
    var row = [];
    while (items.length) {
      var side = Math.min(w, h), it = items[0], nr = row.concat([it]);
      if (!row.length || worst(nr, side) <= worst(row, side)) { row = nr; items.shift(); }
      else { var r = lay(row, x, y, w, h); x = r[0]; y = r[1]; w = r[2]; h = r[3]; row = []; }
    }
    if (row.length) lay(row, x, y, w, h);
    return out;
  }

  var cur = {}, moedaAtual = "R$";
  function desenhar() {
    var W = box.clientWidth, H = box.clientHeight, dd = linhas(), rows = dd.r, esc = ESC[per] * dd.k, gr = {}, want = {};
    moedaAtual = dd.m; cur = {};
    rows.forEach(function (o) { cur[o.t] = o; (gr[o.s || "Outros"] = gr[o.s || "Outros"] || []).push(o); });
    var piso = esc * .06, peso = function (o) { return Math.max(Math.abs(o[per]), piso); };
    var secs = Object.keys(gr).map(function (k) { return { d: k, v: gr[k].reduce(function (a, o) { return a + peso(o); }, 0) }; }).sort(function (a, b) { return b.v - a.v; });
    if (secs.length) squarify(secs, 0, 0, W, H).forEach(function (sr) {
      var hd = sr.h > 60 && sr.w > 70 ? 20 : 0;
      if (hd) want["h:" + sr.d] = { cls: "sh", x: sr.x, y: sr.y, w: sr.w, h: hd, html: sr.d };
      var it = gr[sr.d].sort(function (a, b) { return peso(b) - peso(a); }).map(function (o) { return { d: o, v: peso(o) }; });
      squarify(it, sr.x, sr.y + hd, sr.w, sr.h - hd).forEach(function (q) {
        var o = q.d, x = o[per], t = x / esc, fc = Math.abs(t) > .62 ? "#fff" : "#111214", fs = Math.max(10, Math.min(22, Math.sqrt(q.w * q.h) / 6.5));
        want[o.t] = { cls: "bl", x: q.x, y: q.y, w: q.w, h: q.h, bg: mix(t), fc: fc, t: o.t,
          html: (q.w > 40 && q.h > 26 ? '<b style="font-size:' + fs + 'px">' + o.t + "</b>" : "") + (q.w > 62 && q.h > 48 ? '<small style="font-size:' + Math.max(11, fs * .62) + 'px">' + pc(x) + "</small>" : "") };
      });
    });
    var have = {};[].forEach.call(box.children, function (e) { have[e.dataset.k] = e; });
    Object.keys(have).forEach(function (k) { if (!want[k]) box.removeChild(have[k]); });
    Object.keys(want).forEach(function (k) {
      var w = want[k], e = have[k];
      if (!e) { e = document.createElement("div"); e.dataset.k = k; e.className = w.cls; if (w.t) e.dataset.t = w.t; box.appendChild(e); e.style.cssText = "left:" + w.x + "px;top:" + w.y + "px;width:0;height:0;"; e.offsetWidth; }
      e.style.left = w.x + "px"; e.style.top = w.y + "px"; e.style.width = w.w + "px"; e.style.height = w.h + "px";
      if (w.bg) { e.style.backgroundColor = w.bg; e.style.color = w.fc; }
      if (e._h !== w.html) { e.innerHTML = w.html; e._h = w.html; }
    });
    var alta = rows.filter(function (o) { return o[per] > 0; }).length, baixa = rows.filter(function (o) { return o[per] < 0; }).length;
    document.getElementById("mm_resumo").textContent = rows.length ? alta + " em alta · " + baixa + " em baixa" : "Carregando…";
  }

  /* seletor de lista */
  var btn = document.getElementById("mm_lb"), menu = document.getElementById("mm_menu");
  menu.innerHTML = GRUPOS.map(function (g) { return "<h4>" + g[0] + "</h4>" + g[1].map(function (i) { return '<button data-l="' + i[0] + '"' + (i[0] === lista ? ' class="on"' : "") + ">" + i[1] + "</button>"; }).join(""); }).join("");
  function fecha() { menu.classList.remove("on"); }
  btn.onclick = function (e) { e.stopPropagation(); menu.classList.toggle("on"); };
  document.addEventListener("click", fecha); document.addEventListener("keydown", function (e) { if (e.key === "Escape") fecha(); });
  function poeLista(c) { if (!window.__MM_TESTE) box.classList.add("anim"); lista = c; document.getElementById("mm_ln").textContent = nomeLista(c); [].forEach.call(menu.querySelectorAll("button"), function (b) { b.classList.toggle("on", b.dataset.l === c); }); desenhar(); }
  menu.onclick = function (e) { var b = e.target.closest("button"); if (!b) return; poeLista(b.dataset.l); fecha(); };
  var F = document.getElementById("mm_filtro");
  function poePer(p) { if (!window.__MM_TESTE) box.classList.add("anim"); per = p; [].forEach.call(F.children, function (c) { c.classList.toggle("on", c.dataset.p === p); }); desenhar(); }
  F.onclick = function (e) { var b = e.target.closest("button"); if (b) poePer(b.dataset.p); };

  /* dica e clique */
  var dica = document.getElementById("mm_dica");
  box.onmousemove = function (e) {
    var b = e.target.closest(".bl"); if (!b) { dica.style.display = "none"; return; }
    var o = cur[b.dataset.t]; if (!o) return;
    var ln = function (k) { return '<div class="l">' + PER[k] + '<i class="' + (o[k] >= 0 ? "pos" : "neg") + '">' + pc(o[k]) + "</i></div>"; };
    dica.innerHTML = "<b>" + o.t + "</b> · " + o.n + '<div style="color:#C9CDD5;margin-bottom:6px">' + (o.s || "") + " · " + moedaAtual + " " + o.p.toFixed(2).replace(".", ",") + "</div>" + ln("d") + ln("v1") + ln("a");
    dica.style.display = "block"; dica.style.left = Math.min(e.clientX + 16, innerWidth - 240) + "px"; dica.style.top = (e.clientY + 16) + "px";
  };
  box.onmouseleave = function () { dica.style.display = "none"; };
  box.onclick = function (e) { var b = e.target.closest(".bl"); if (!b || lista === "SP500" || lista === "NASDAQ100") return; location.href = "app/index.html#/" + (lista === "FIIS" ? "fiis/" : "acoes/") + b.dataset.t.toLowerCase(); };

  /* carga e atualização de 5 em 5 minutos */
  function carrega(src, cb) { var s = document.createElement("script"); s.src = src + "?t=" + Date.now(); s.onload = s.onerror = function () { s.remove(); cb(); }; document.head.appendChild(s); }
  function atualiza() { if (document.hidden) return; if (!window.__MM_TESTE) box.classList.add("anim"); var n = 2; var fim = function () { if (--n === 0) desenhar(); }; carrega("ativos/lista.js", fim); carrega("eua/lista.js", fim); }
  var rz; addEventListener("resize", function () { clearTimeout(rz); rz = setTimeout(desenhar, 120); });
  var pend = 3, ini = function () { if (--pend === 0) { desenhar(); setInterval(atualiza, 900000); if (window.__MM_TESTE) { window.__MM_TESTE(poeLista, poePer); box.classList.remove("anim"); } } };
  [ "ativos/lista.js", "eua/lista.js", "mapa/lista.js" ].forEach(function (src) { if ((src === "ativos/lista.js" && window.EU_B3) || (src === "eua/lista.js" && window.EU_EUA) || (src === "mapa/lista.js" && window.EU_LISTAS)) return ini(); carrega(src, ini); });
})();
