/* Juros, inflação e Tesouro da página inicial: números do Banco Central e do Tesouro Nacional (publicos.js) */
(function(){
  var P = window.PUBLICOS || {}, $ = function(i){ return document.getElementById(i); };

  function n(v, c){ return v.toLocaleString("pt-BR", { minimumFractionDigits: c, maximumFractionDigits: c }); }
  function cartao(titulo, valor, detalhe){ return '<div class="card"><span>' + titulo + '</span><b>' + valor + '</b><small>' + detalhe + '</small></div>'; }

  if (!P.selic && !P.ipca && !P.tesouro) { var bloco = document.getElementById("juros-tesouro"); if (bloco) bloco.hidden = true; return; }
  var c = [], B = window.BRAPI || {}, IP = (B.macro && B.macro.ipca) || [];
  var MES = ["jan","fev","mar","abr","mai","jun","jul","ago","set","out","nov","dez"];
  if (P.selic) c.push(cartao("Selic", n(P.selic.v, 2) + "%", "ao ano, desde " + P.selic.desde));
  if (P.cdi) c.push(cartao("CDI", n(P.cdi.v, 2) + "%", "ao ano, em " + P.cdi.data));
  if (P.ipca) c.push(cartao("Inflação em 12 meses", n(P.ipca.doze, 2) + "%", "IPCA até " + P.ipca.ref));
  if (P.ipca) c.push(cartao("Inflação do mês", n(P.ipca.mes, 2) + "%", "IPCA de " + P.ipca.ref));
  if (IP.length) {
    var ult = IP[IP.length - 1][0].slice(0, 4), ac = 1, q = 0;
    IP.forEach(function(p){ if (p[0].slice(0, 4) === ult) { ac *= 1 + p[1] / 100; q++; } });
    c.push(cartao("Inflação no ano", n((ac - 1) * 100, 2) + "%", "IPCA, " + (q > 1 ? "jan a " : "") + MES[+IP[IP.length - 1][0].slice(5, 7) - 1] + "/" + ult));
  }
  if (P.selic && P.ipca) c.push(cartao("Juro real", n(((1 + P.selic.v / 100) / (1 + P.ipca.doze / 100) - 1) * 100, 2) + "%", "ao ano; Selic descontada a inflação de 12 meses"));
  if (P.dolar) c.push(cartao("Dólar", "R$ " + n(P.dolar.v, 4), "venda, " + (P.dolar.var >= 0 ? "+" : "") + n(P.dolar.var, 2) + "% no dia"));
  $("jt-num").innerHTML = c.join("");

  /* Selic: linha em degraus, uma série só */
  function dia(s){ var p = s.split(" ")[0].split("/"); return new Date(+p[2], +p[1] - 1, +p[0]).getTime(); }
  function grafico(){
    if (!P.selic) return;
    var h = P.selic.hist, box = $("jt-graf"), W = Math.max(280, box.clientWidth - 8), H = 262;
    var E = 44, D = 58, T = 14, B = 26, x0 = dia(h[0][0]), x1 = dia(P.coletado || h[h.length - 1][0]);
    var vs = h.map(function(p){ return p[1]; }), lo = Math.floor(Math.min.apply(null, vs) - .5), hi = Math.ceil(Math.max.apply(null, vs) + .5);
    function X(t){ return E + (t - x0) / (x1 - x0) * (W - E - D); }
    function Y(v){ return T + (hi - v) / (hi - lo) * (H - T - B); }
    var s = "", passo = (hi - lo) > 6 ? 2 : 1;
    for (var v = lo; v <= hi; v += passo) s += '<line x1="' + E + '" x2="' + (W - D) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="#E3E6EA"/><text x="' + (E - 8) + '" y="' + (Y(v) + 4) + '" text-anchor="end">' + v + '%</text>';
    for (var a = new Date(x0).getFullYear() + 1; a <= new Date(x1).getFullYear(); a++) s += '<text x="' + X(new Date(a, 0, 1).getTime()) + '" y="' + (H - 6) + '" text-anchor="middle">' + a + '</text>';
    var d = "M" + X(x0) + " " + Y(h[0][1]);
    for (var i = 1; i < h.length; i++) d += "H" + X(dia(h[i][0])) + "V" + Y(h[i][1]);
    d += "H" + X(x1);
    var ult = h[h.length - 1][1];
    s += '<path d="' + d + '" fill="none" stroke="#2D5A4C" stroke-width="2" stroke-linejoin="round"/>';
    s += '<circle cx="' + X(x1) + '" cy="' + Y(ult) + '" r="4.5" fill="#2D5A4C" stroke="#fff" stroke-width="2"/>';
    s += '<text x="' + (X(x1) + 9) + '" y="' + (Y(ult) + 4) + '" style="fill:#111214">' + n(ult, 2) + '%</text>';
    s += '<line id="jt-mira" y1="' + T + '" y2="' + (H - B) + '" stroke="#6B7280" stroke-dasharray="3 3" visibility="hidden"/>';
    box.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Meta da taxa Selic desde ' + h[0][0] + '">' + s + '</svg><div class="jt-dica" hidden></div>';
    var svg = box.querySelector("svg"), dica = box.querySelector(".jt-dica"), mira = box.querySelector("#jt-mira");
    function mostra(ev){
      var r = svg.getBoundingClientRect(), px = (ev.clientX - r.left) * W / r.width;
      var t = x0 + Math.min(1, Math.max(0, (px - E) / (W - E - D))) * (x1 - x0), q = h[0];
      for (var i = 0; i < h.length; i++) if (dia(h[i][0]) <= t) q = h[i];
      px = X(t);
      mira.setAttribute("x1", px); mira.setAttribute("x2", px); mira.setAttribute("visibility", "visible");
      dica.textContent = n(q[1], 2) + "% desde " + q[0]; dica.hidden = false;
      dica.style.left = Math.min(box.clientWidth - 80, Math.max(80, px * r.width / W + 12)) + "px";
      dica.style.top = (18 + Y(q[1]) * r.height / H) + "px";
    }
    svg.addEventListener("pointermove", mostra); svg.addEventListener("pointerdown", mostra);
    svg.addEventListener("pointerleave", function(){ dica.hidden = true; mira.setAttribute("visibility", "hidden"); });
  }
  grafico();
  var espera; window.addEventListener("resize", function(){ clearTimeout(espera); espera = setTimeout(grafico, 150); });
  if (P.selic) $("jt-tselic").innerHTML = "<tr><th>Vigência desde</th><th>Meta Selic</th></tr>" +
    P.selic.hist.slice().reverse().map(function(p){ return "<tr><td>" + p[0] + "</td><td>" + n(p[1], 2) + "%</td></tr>"; }).join("");

  /* Tesouro */
  var T = P.tesouro;
  if (!T) { $("jt-tesouro").innerHTML = "<tr><td>Sem dados do Tesouro no momento.</td></tr>"; return; }
  function grupo(tipo){
    if (/Selic/.test(tipo)) return "Selic";
    if (/Prefixado/.test(tipo)) return "Prefixado";
    if (/Renda/.test(tipo)) return "Renda+";
    if (/Educa/.test(tipo)) return "Educa+";
    if (/IPCA/.test(tipo)) return "IPCA+";
    return "Outros";
  }
  /* painel de dica compartilhado pelos gráficos novos */
  function dica(box, svg, W, itens){
    var d = box.querySelector(".jt-dica"), mira = svg.querySelector(".jt-mira");
    function mostra(ev){
      var r = svg.getBoundingClientRect(), px = (ev.clientX - r.left) * W / r.width, best = itens[0];
      itens.forEach(function(i){ if (Math.abs(i.x - px) < Math.abs(best.x - px)) best = i; });
      mira.setAttribute("x1", best.x); mira.setAttribute("x2", best.x); mira.setAttribute("visibility", "visible");
      d.textContent = best.t; d.hidden = false;
      d.style.left = Math.min(box.clientWidth - 70, Math.max(70, best.x * r.width / W)) + "px";
      d.style.top = (6 + best.y * r.height / svg.viewBox.baseVal.height) + "px";
    }
    svg.addEventListener("pointermove", mostra); svg.addEventListener("pointerdown", mostra);
    svg.addEventListener("pointerleave", function(){ d.hidden = true; mira.setAttribute("visibility", "hidden"); });
  }
  function eixoY(E, D, W, Y, lo, hi, passo, suf){
    var s = "";
    for (var v = lo; v <= hi + 1e-9; v += passo) s += '<line x1="' + E + '" x2="' + (W - D) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="#E3E6EA"/><text x="' + (E - 8) + '" y="' + (Y(v) + 4) + '" text-anchor="end">' + n(v, passo < 1 ? 1 : 0) + suf + '</text>';
    return s;
  }

  /* inflação mês a mês: barras dos últimos 24 meses */
  function graficoIpca(){
    var box = $("jt-ipca"); if (!box || IP.length < 6) return;
    var h = IP.slice(-24), W = Math.max(280, box.clientWidth - 8), H = 262, E = 40, D = 8, T = 14, B = 26;
    var vs = h.map(function(p){ return p[1]; }), hi = Math.ceil(Math.max.apply(null, vs.concat([.5])) * 2) / 2, lo = Math.min(0, Math.floor(Math.min.apply(null, vs) * 2) / 2);
    function Y(v){ return T + (hi - v) / (hi - lo) * (H - T - B); }
    var bw = (W - E - D) / h.length, s = eixoY(E, D, W, Y, lo, hi, .5, "%"), it = [];
    h.forEach(function(p, i){
      var x = E + i * bw, v = p[1], y0 = Y(0), y1 = Y(v), m = +p[0].slice(5, 7) - 1;
      s += '<rect x="' + (x + bw * .18) + '" y="' + Math.min(y0, y1) + '" width="' + bw * .64 + '" height="' + Math.max(1, Math.abs(y1 - y0)) + '" rx="2" fill="' + (v < 0 ? "#B5483D" : "#2D5A4C") + '"/>';
      if (m === 0 || i === h.length - 1) s += '<text x="' + (x + bw / 2) + '" y="' + (H - 6) + '" text-anchor="middle">' + MES[m] + "/" + p[0].slice(2, 4) + '</text>';
      it.push({ x: x + bw / 2, y: Math.min(y0, y1), t: MES[m] + "/" + p[0].slice(0, 4) + ": " + n(v, 2) + "%" });
    });
    s += '<line class="jt-mira" y1="' + T + '" y2="' + (H - B) + '" stroke="#6B7280" stroke-dasharray="3 3" visibility="hidden"/>';
    box.innerHTML = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Inflação mensal (IPCA) dos últimos 24 meses">' + s + '</svg><div class="jt-dica" hidden></div>';
    dica(box, box.querySelector("svg"), W, it);
  }

  /* curva de juros do Tesouro: taxa por vencimento, hoje e há um mês */
  var curvaTipo = "Prefixado";
  function anos(venc){ var p = venc.split("/"); return (new Date(+p[2], +p[1] - 1, +p[0]) - dia(T.data)) / 31557600000; }
  function graficoCurva(){
    var box = $("jt-curva"); if (!box || !T) return;
    var un = {};
    T.titulos.filter(function(t){ return grupo(t.tipo) === curvaTipo && t.compra != null; }).forEach(function(t){
      var o = un[t.venc]; if (!o || (/Juros Semestrais/.test(o.tipo) && !/Juros Semestrais/.test(t.tipo))) un[t.venc] = t;
    });
    var l = Object.keys(un).map(function(k){ return un[k]; }).sort(function(a, b){ return anos(a.venc) - anos(b.venc); });
    if (l.length < 2) { box.innerHTML = ""; return; }
    var W = Math.max(280, box.clientWidth - 8), H = 262, E = 40, D = 14, T0 = 14, B = 26, suf = curvaTipo === "Prefixado" ? "" : "";
    var tx = l.map(function(t){ return t.compra; }).concat(l.filter(function(t){ return t.ha1m != null; }).map(function(t){ return t.ha1m; }));
    var lo = Math.floor(Math.min.apply(null, tx) - .5), hi = Math.ceil(Math.max.apply(null, tx) + .5), x1 = anos(l[l.length - 1].venc), x0 = Math.min(anos(l[0].venc), 0);
    function X(a){ return E + (a - x0) / (x1 - x0) * (W - E - D); }
    function Y(v){ return T0 + (hi - v) / (hi - lo) * (H - T0 - B); }
    var s = eixoY(E, D, W, Y, lo, hi, (hi - lo) > 6 ? 2 : 1, "%"), it = [];
    var ano0 = new Date(dia(T.data)).getFullYear();
    for (var a = 2; a <= x1; a += x1 > 18 ? 6 : 3) s += '<text x="' + X(a) + '" y="' + (H - 6) + '" text-anchor="middle">' + (ano0 + a) + '</text>';
    var antes = l.filter(function(t){ return t.ha1m != null; });
    if (antes.length > 1) s += '<path d="' + antes.map(function(t, i){ return (i ? "L" : "M") + X(anos(t.venc)) + " " + Y(t.ha1m); }).join("") + '" fill="none" stroke="#A3A9B1" stroke-width="2" stroke-dasharray="5 4"/>';
    s += '<path d="' + l.map(function(t, i){ return (i ? "L" : "M") + X(anos(t.venc)) + " " + Y(t.compra); }).join("") + '" fill="none" stroke="#2D5A4C" stroke-width="2.4" stroke-linejoin="round"/>';
    l.forEach(function(t){
      s += '<circle cx="' + X(anos(t.venc)) + '" cy="' + Y(t.compra) + '" r="3.5" fill="#2D5A4C" stroke="#fff" stroke-width="1.5"/>';
      it.push({ x: X(anos(t.venc)), y: Y(t.compra), t: t.venc.slice(6) + ": " + (curvaTipo === "Prefixado" ? "" : "IPCA + ") + n(t.compra, 2) + "%" + (t.ha1m != null ? " (há 1 mês " + n(t.ha1m, 2) + "%)" : "") });
    });
    s += '<line class="jt-mira" y1="' + T0 + '" y2="' + (H - B) + '" stroke="#6B7280" stroke-dasharray="3 3" visibility="hidden"/>';
    box.innerHTML = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Curva de juros do Tesouro ' + curvaTipo + '">' + s + '</svg><div class="jt-dica" hidden></div><div class="jt-leg"><i></i>Hoje <i class="b"></i>Há 1 mês</div>';
    dica(box, box.querySelector("svg"), W, it);
  }

  var PREF = { "Selic": "Selic + ", "IPCA+": "IPCA + ", "Renda+": "IPCA + ", "Educa+": "IPCA + ", "Outros": "IGP-M + ", "Prefixado": "" };
  var grupos = ["Selic", "Prefixado", "IPCA+", "Renda+", "Educa+", "Outros"].filter(function(g){
    return T.titulos.some(function(t){ return grupo(t.tipo) === g; });
  });
  function tabela(g){
    $("jt-tesouro").innerHTML = '<tr><th>Título</th><th>Taxa ao ano</th><th class="h1m">Há 1 mês</th><th>Preço de 1 título</th></tr>' +
      T.titulos.filter(function(t){ return grupo(t.tipo) === g; }).map(function(t){
        var juros = /Juros Semestrais/.test(t.tipo) ? " · juros semestrais" : "";
        return "<tr><td><b>" + t.tipo.replace(" com Juros Semestrais", "").replace(" Aposentadoria Extra", "") + " " + t.venc.slice(6) + "</b><small>vence em " + t.venc + juros + "</small></td>" +
          "<td><b>" + PREF[g] + n(t.compra, 2) + "%</b></td>" +
          '<td class="h1m">' + (t.ha1m === null ? "-" : PREF[g] + n(t.ha1m, 2) + "%") + "</td>" +
          "<td>R$ " + n(t.pu, 2) + "</td></tr>";
      }).join("");
    Array.prototype.forEach.call($("jt-filtros").children, function(b){ b.setAttribute("aria-pressed", b.textContent === g); });
  }
  $("jt-filtros").innerHTML = grupos.map(function(g){ return '<button type="button">' + g + "</button>"; }).join("");
  $("jt-filtros").addEventListener("click", function(e){ if (e.target.tagName === "BUTTON") tabela(e.target.textContent); });
  tabela("IPCA+" === grupos[2] ? "IPCA+" : grupos[0]);
  graficoCurva(); graficoIpca();
  var CB = [["Prefixado", "Prefixado"], ["IPCA+", "IPCA+"]];
  $("jt-cb").innerHTML = CB.map(function(g){ return '<button type="button" aria-pressed="' + (g[0] === curvaTipo) + '">' + g[1] + "</button>"; }).join("");
  $("jt-cb").addEventListener("click", function(e){
    if (e.target.tagName !== "BUTTON") return; curvaTipo = e.target.textContent;
    Array.prototype.forEach.call($("jt-cb").children, function(b){ b.setAttribute("aria-pressed", b.textContent === curvaTipo); }); graficoCurva();
  });
  var re2; window.addEventListener("resize", function(){ clearTimeout(re2); re2 = setTimeout(function(){ graficoCurva(); graficoIpca(); }, 150); });

  /* melhores taxas do dia */
  function nome(t){ return t.tipo.replace(" com Juros Semestrais", "").replace(" Aposentadoria Extra", "") + " " + t.venc.slice(6); }
  function maior(g, f){ return T.titulos.filter(function(t){ return grupo(t.tipo) === g && f(t) != null; }).sort(function(a, b){ return f(b) - f(a); })[0]; }
  var mel = [], mp = maior("Prefixado", function(t){ return t.compra; }), mi = maior("IPCA+", function(t){ return t.compra; }), ms = maior("Selic", function(t){ return anos(t.venc); });
  var mud = T.titulos.filter(function(t){ return (grupo(t.tipo) === "Prefixado" || grupo(t.tipo) === "IPCA+") && t.ha1m != null; }).sort(function(x, y){ return Math.abs(y.compra - y.ha1m) - Math.abs(x.compra - x.ha1m); })[0];
  if (mp) mel.push(["Maior taxa prefixada", nome(mp), n(mp.compra, 2) + "% ao ano"]);
  if (mi) mel.push(["Maior taxa real (IPCA+)", nome(mi), "IPCA + " + n(mi.compra, 2) + "%"]);
  if (ms) mel.push(["Selic, prazo mais longo", nome(ms), "Selic + " + n(ms.compra, 2) + "%"]);
  if (mud) { var dl = mud.compra - mud.ha1m; mel.push([dl < 0 ? "Maior queda de taxa no mês" : "Maior alta de taxa no mês", nome(mud), (dl < 0 ? "−" : "+") + n(Math.abs(dl), 2) + " p.p."]); }
  $("jt-melhores").innerHTML = mel.map(function(m){ return '<div class="jt-lin"><div><span>' + m[0] + "</span><b>" + m[1] + "</b></div><strong>" + m[2] + "</strong></div>"; }).join("");

  /* simulador: taxa de hoje mantida por 12 meses, antes de imposto e taxas */
  function real(v){ return "R$ " + n(v, 2); }
  function sim(){
    var v = parseFloat(($("jt-val").value || "").replace(/\./g, "").replace(",", ".")); if (!(v > 0)) v = 10000;
    var l = [];
    if (P.selic) l.push(["Tesouro Selic", v * (1 + P.selic.v / 100)]);
    if (P.cdi) {
      var dcdi = Math.pow(1 + P.cdi.v / 100, 1 / 252) - 1;
      l.push(["CDB de 100% do CDI", v * (1 + P.cdi.v / 100)]);
      l.push(["CDB de 110% do CDI", v * Math.pow(1 + dcdi * 1.1, 252)]);
    }
    if (P.selic && P.selic.v > 8.5) l.push(["Poupança", v * Math.pow(1.005, 12)]);
    var max = Math.max.apply(null, l.map(function(x){ return x[1] - v; }));
    $("jt-sim").innerHTML = l.map(function(x){ var g = x[1] - v; return '<div class="jt-lin jt-s"><div><span>' + x[0] + '</span><i style="width:' + Math.max(4, g / max * 100) + '%"></i></div><strong>' + real(x[1]) + '</strong></div>'; }).join("");
  }
  $("jt-val").addEventListener("input", sim); sim();
  $("jt-nota").textContent = "Taxas e preços de compra. \"Há 1 mês\" é a taxa de um mês atrás. Alguns títulos em circulação não estão mais à venda.";
})();
