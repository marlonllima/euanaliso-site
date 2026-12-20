/* Tela Mercado da página inicial: Ibovespa diário (linha ou candle), altas e baixas, moedas, juros, cripto, setores da B3
   e Termômetro do mercado. Fica dentro de um shadow DOM para o CSS da página não interferir.
   Dados: mercado_tela_dados.js (Ibovespa OHLC, setores, termômetro), brapi_previa.js (cotações) e publicos.js (Selic, CDI, IPCA).
   Sem os dados do Ibovespa, a tela não aparece. */
(function () {
  var host = document.getElementById("mercadoTela"), T = window.MERCADO_TELA;
  if (!host || !T || !T.ibov || !T.ibov.length || !T.setores || !T.termo || !host.attachShadow) return;
  var root = host.attachShadow({ mode: "open" });

  function dados() {
    var B = window.BRAPI || {}, P = window.PUBLICOS || {}, A = B.ativos || {}, G = B.gv || {}, C = B.criptomoedas || {};
    var br = function (v, c) { return v.toLocaleString("pt-BR", { minimumFractionDigits: c, maximumFractionDigits: c }); };
    var at = Object.keys(A).filter(function (t) { return A[t].p != null && typeof A[t].d === "number"; })
      .map(function (t) { return { t: t, p: A[t].p, d: A[t].d }; }).sort(function (a, b) { return b.d - a.d; });
    var moeda = function (n, k) { return G[k] && G[k].v != null ? { n: n, p: G[k].v, d: G[k].d } : null; };
    var cripto = function (n, k) { return C[k] && C[k].p != null ? { n: n, t: k, p: C[k].p, d: C[k].d } : null; };
    var juros = [];
    if (P.selic) juros.push(["Selic", br(P.selic.v, 2) + "% a.a."]);
    if (P.cdi) juros.push(["CDI", br(P.cdi.v, 2) + "% a.a."]);
    if (P.ipca) juros.push(["IPCA de " + P.ipca.ref, br(P.ipca.mes, 2) + "%"], ["IPCA em 12 meses", br(P.ipca.doze, 2) + "%"]);
    var tr = T.termo, d = tr.datas, termo = {};
    [["IBOV", "Ibovespa", true], ["SMLL", "Small Caps", true], ["IBRA", "Geral", false]].forEach(function (k) {
      var a = tr[k[0]].a, p = tr[k[0]].p, serie = [], v = null;
      for (var i = 0; i < a.length; i++) if (a[i] != null) { serie.push([d[i], a[i], p ? p[i] : null]); v = a[i]; }
      termo[k[0]] = { v: v, serie: serie, temPreco: k[2], nome: k[1] };
    });
    return {
      ibov: T.ibov,
      altas: at.filter(function (x) { return x.d > 0; }).slice(0, 4),
      baixas: at.filter(function (x) { return x.d < 0; }).slice(-4).reverse(),
      moedas: [moeda("Dólar", "dolar"), moeda("Euro", "euro"), moeda("Libra", "libra")].filter(Boolean),
      cripto: [cripto("Bitcoin", "BTC"), cripto("Ethereum", "ETH"), cripto("Solana", "SOL"), cripto("XRP", "XRP")].filter(Boolean),
      juros: juros, setores: T.setores, termo: termo
    };
  }

  root.innerHTML = '<style>' + `
:host{display:block;--ink:#111214;--stone:#6B7280;--line:#E8ECEA;--bg:#F3F5F4;--g:#2D5A4C;--up:#17805E;--dn:#C0392B;--f:'Euanaliso Rounded',system-ui,-apple-system,'Segoe UI',sans-serif}
*{box-sizing:border-box}
/* três colunas iguais: o gráfico ocupa 2, e Setores fica do mesmo tamanho de Maiores altas */
.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;align-items:stretch}
.grid>.col:first-child{grid-column:span 2}
.col{display:flex;flex-direction:column;gap:16px;min-width:0}
.card{background:#fff;border:1px solid var(--line);border-radius:18px;padding:18px 22px;min-width:0;display:flex;flex-direction:column}
.card h2{margin:0 0 8px;font-size:15px;font-weight:700}
.grow{flex:1}
.two{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.band{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin-top:16px}
.band>.card:last-child{grid-column:span 2}
.rows{display:flex;flex-direction:column}
/* todas as listas: mesma altura de linha e mesmo traço */
.lin,.s{display:flex;align-items:center;height:44px;padding:0;border-top:1px solid var(--line);font-size:14.5px}
.lin{gap:10px}
.rows>:first-child{border-top:0}
.lin b{font-weight:600;white-space:nowrap}
.lin .r{margin-left:auto;display:flex;gap:10px;align-items:baseline;white-space:nowrap}
.lin .r span{font-weight:700;min-width:62px;text-align:right}
.lin small{color:var(--stone);font-weight:500;white-space:nowrap}
.s{justify-content:space-between}
.s span:last-child{font-weight:600}
.up{color:var(--up)}.dn{color:var(--dn)}
.lg{position:relative;overflow:hidden;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font-size:9.5px;font-weight:800;color:#fff;flex:none}
.lg img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.lg.ok{background:#fff!important;color:transparent;box-shadow:inset 0 0 0 1px var(--line)}
.mais{display:inline-block;margin-top:8px;color:var(--g);font-weight:700;font-size:13.5px;text-decoration:none}
/* gráfico */
.ch-top{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap}
.ch-top h2{font-size:15px;margin:0}
.ctl{display:flex;gap:10px;flex-wrap:wrap;align-items:center}
.seg{display:flex;gap:2px;background:#F1F3F2;border-radius:10px;padding:3px}
.seg button{border:0;background:transparent;font:700 12.5px var(--f);color:var(--stone);padding:5px 10px;border-radius:8px;cursor:pointer}
.seg button[aria-pressed="true"]{background:var(--ink);color:#fff}
.seg button:disabled{opacity:.35;cursor:not-allowed}
.big{display:flex;align-items:baseline;gap:10px;margin:8px 0 0;flex-wrap:wrap}
.big b{font-size:clamp(28px,3.4vw,38px);letter-spacing:-.02em}
.big span{font-weight:700;font-size:15px}
.big em{font-style:normal;color:var(--stone);font-size:13.5px}
.cv{position:relative;flex:1;min-height:300px;margin-top:4px}
.cv svg{position:absolute;left:0;top:0;display:block;width:100%;height:100%;touch-action:pan-y}
.cv text{font-family:var(--f);font-size:11px;fill:var(--stone)}
.tip{position:absolute;pointer-events:none;background:var(--ink);color:#fff;border-radius:10px;padding:8px 11px;font-size:12px;line-height:1.55;white-space:nowrap;z-index:2}
.tip b{font-weight:700}
.tip i{font-style:normal;opacity:.7;margin-right:6px}
/* termômetro */
.th{display:flex;align-items:center;gap:8px;margin-bottom:10px}
.th h2{margin:0}
.ic{position:relative;display:inline-flex}
.ic button{width:20px;height:20px;border-radius:50%;border:1.5px solid #8A93A0;background:#fff;color:#6B7280;font:800 11px var(--f);line-height:1;cursor:help;padding:0;display:grid;place-items:center}
.ic button:hover,.ic button:focus{border-color:var(--ink);color:var(--ink);outline:0}
.pop{position:absolute;left:-8px;top:28px;width:min(360px,78vw);background:#1B1E23;color:#E6E8EB;border-radius:12px;padding:14px 16px;font-size:12.5px;line-height:1.6;font-weight:500;box-shadow:0 10px 30px rgba(0,0,0,.25);z-index:20;display:none}
.pop p{margin:0 0 8px}.pop p:last-child{margin:0}
.pop b{color:#fff}
.ic:hover .pop,.ic:focus-within .pop{display:block}
.tbar{display:flex;gap:10px 14px;flex-wrap:wrap;align-items:center;margin-bottom:4px}
.tbar .ctl{gap:8px}
.chk{display:flex;align-items:center;gap:6px;font-size:12.5px;font-weight:600;color:var(--stone);cursor:pointer}
.chk input{accent-color:var(--g);margin:0}
.tm{display:grid;grid-template-columns:200px minmax(0,1fr);gap:24px;align-items:stretch;flex:1}
.gauge{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
.gauge svg{width:100%;max-width:200px;height:auto}
.gauge .n{font-size:28px;font-weight:800;letter-spacing:-.02em;margin-top:-2px;line-height:1.1}
.gauge .z{font-size:13px;font-weight:800;margin-top:2px}
.gauge .c{color:var(--stone);font-size:12px;margin-top:8px;font-weight:600}
.tm .cv{min-height:285px}
.tm>div:last-child{display:flex;flex-direction:column;min-width:0}
.leg{display:flex;flex-wrap:wrap;gap:4px 16px;flex:1;justify-content:center;font-size:12px;font-weight:600;color:var(--stone)}
.leg span{display:flex;align-items:center;gap:6px}
.leg i{display:inline-block;width:18px;border-top:2px dashed currentColor}
.leg i.sl{border-top-style:solid}
@media (max-width:980px){.grid{grid-template-columns:1fr}.band{grid-template-columns:1fr}.tm{grid-template-columns:1fr}}
@media (max-width:560px){.two{grid-template-columns:1fr}}
a{color:inherit;text-decoration:none}
a.t:hover{text-decoration:underline}
.mais{color:var(--g)}
` + '</style>' + `
<div class="grid">
    <div class="col">
      <div class="card grow">
        <div class="ch-top">
          <h2>Ibovespa</h2>
          <div class="ctl">
            <div class="seg" id="per"><button type="button" data-v="1M" aria-pressed="false">1M</button><button type="button" data-v="6M" aria-pressed="false">6M</button><button type="button" data-v="1A" aria-pressed="true">1A</button><button type="button" data-v="5A" id="p5a" aria-pressed="false">5A</button></div>
          </div>
        </div>
        <div class="big" id="big"></div>
        <div class="cv" id="cv"></div>
      </div>
      <div class="two">
        <div class="card"><h2>Maiores altas</h2><div class="rows" id="altas"></div></div>
        <div class="card"><h2>Maiores baixas</h2><div class="rows" id="baixas"></div></div>
      </div>
    </div>
    <div class="col dir">
      <div class="card"><h2>Moedas</h2><div class="rows" id="moedas"></div></div>
      <div class="card"><h2>Juros e inflação</h2><div class="rows" id="juros"></div><a class="mais" href="mercado-hoje.html">Ver Selic e Tesouro →</a></div>
      <div class="card"><h2>Criptomoedas</h2><div class="rows" id="cripto"></div></div>
    </div>
  </div>
  <div class="band">
    <div class="card"><h2>Setores da B3</h2><div class="rows" id="setores"></div></div>
    <div class="card">
      <div class="th">
        <h2>Termômetro do mercado</h2>
        <span class="ic"><button type="button" aria-label="O que é o termômetro do mercado">i</button>
          <span class="pop" role="tooltip">
            <p><b>Ações &gt; MM200.</b> Percentual das ações do índice que negociam acima da média dos últimos 200 pregões. Quanto menor, menos ações estão em tendência de alta.</p>
            <p><b>Pânico Extremo:</b> abaixo de 15%. <b>Medo Elevado:</b> de 15% a 25%. <b>Neutro:</b> de 25% a 80%. <b>Otimismo Elevado:</b> de 80% a 90%. <b>Euforia Extrema:</b> acima de 90%.</p>
            <p>Zonas de medo costumam estar ligadas a preços descontados; zonas de otimismo, a preços mais elevados.</p>
            <p><b>Mostrar preços:</b> sobrepõe o índice ao gráfico, para comparar com a leitura.</p>
          </span>
        </span>
      </div>
      <div class="tbar">
        <div class="seg" id="abas"><button type="button" data-v="IBOV" aria-pressed="true">Ibovespa</button><button type="button" data-v="SMLL" aria-pressed="false">Small Caps</button><button type="button" data-v="IBRA" aria-pressed="false">Geral</button></div>
        <div class="leg" id="leg"></div>
        <div class="ctl">
          <label class="chk"><input type="checkbox" id="prc" checked> Mostrar preços</label>
          <div class="seg" id="tper"><button type="button" data-v="6M" aria-pressed="false">6M</button><button type="button" data-v="1A" aria-pressed="true">1A</button><button type="button" data-v="5A" aria-pressed="false">5A</button></div>
        </div>
      </div>
      <div class="tm">
        <div class="gauge" id="gauge"></div>
        <div>
          <div class="cv" id="cvt"></div>
        </div>
      </div>
    </div>
  </div>
`;

  var D = dados(), $ = function(i){ return root.getElementById(i); };
  var MIN = "−";
  function num(v, c){ return v.toLocaleString("pt-BR", { minimumFractionDigits: c, maximumFractionDigits: c }); }
  function pct(v, c){ c = c == null ? 2 : c; return (v >= 0 ? "+" : MIN) + num(Math.abs(v), c) + "%"; }
  function cls(v){ return v >= 0 ? "up" : "dn"; }
  function brl(v, c){ return "R$ " + num(v, c == null ? 2 : c); }
  function dm(s){ return s.slice(8, 10) + "/" + s.slice(5, 7); }
  function dmy(s){ return s.slice(8, 10) + "/" + s.slice(5, 7) + "/" + s.slice(0, 4); }
  var MES = ["jan","fev","mar","abr","mai","jun","jul","ago","set","out","nov","dez"];
  var CORES = ["#3B6FB6","#17805E","#C0762B","#7A4FB0","#B03A5B","#2A7F8E","#5B6B2D","#8A5A44"];
  /* logo da empresa (brapi) ou da moeda digital; as iniciais ficam se a imagem faltar */
  var CRIPTO = { BTC: 1, ETH: 1, SOL: 1, XRP: 1 };
  function logo(t){
    var h = 0; for (var i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) % 997;
    var src = CRIPTO[t] ? "https://cdn.jsdelivr.net/npm/cryptocurrency-icons@0.18.1/svg/color/" + t.toLowerCase() + ".svg" : "https://icons.brapi.dev/icons/" + t + ".svg";
    return '<span class="lg" style="background:' + CORES[h % CORES.length] + '">' + t.slice(0, 2) + '<img src="' + src + '" alt="" loading="lazy" onerror="this.remove()" onload="this.parentNode.classList.add(\'ok\')"></span>';
  }
  function tk(t){ return '<a class="t" href="' + (window.EU_APP || "app/index.html") + '#/acoes/' + t.toLowerCase() + '">' + t + '</a>'; }
  function marca(id, v){ Array.prototype.forEach.call($(id).children, function(b){ b.setAttribute("aria-pressed", b.getAttribute("data-v") === v); }); }


  var lis = function(a, f){ return a.map(f).join(""); };
  $("altas").innerHTML = lis(D.altas, function(x){ return '<div class="lin">' + logo(x.t) + '<b>' + tk(x.t) + '</b><div class="r"><small>' + brl(x.p) + '</small><span class="' + cls(x.d) + '">' + pct(x.d) + '</span></div></div>'; });
  $("baixas").innerHTML = lis(D.baixas, function(x){ return '<div class="lin">' + logo(x.t) + '<b>' + tk(x.t) + '</b><div class="r"><small>' + brl(x.p) + '</small><span class="' + cls(x.d) + '">' + pct(x.d) + '</span></div></div>'; });
  $("moedas").innerHTML = lis(D.moedas, function(x){ return '<div class="lin"><b>' + x.n + '</b><div class="r"><small>' + brl(x.p) + '</small><span class="' + cls(x.d) + '">' + pct(x.d) + '</span></div></div>'; });
  $("cripto").innerHTML = lis(D.cripto, function(x){ return '<div class="lin">' + logo(x.t) + '<b>' + x.n + '</b><div class="r"><small>' + brl(x.p, x.p > 1000 ? 0 : 2) + '</small><span class="' + cls(x.d) + '">' + pct(x.d) + '</span></div></div>'; });
  $("juros").innerHTML = lis(D.juros, function(x){ return '<div class="s"><span>' + x[0] + '</span><span>' + x[1] + '</span></div>'; });
  $("setores").innerHTML = lis(D.setores, function(x){ return '<div class="lin"><b>' + x.n + '</b><small>' + x.c + '</small><div class="r"><small>' + num(x.v, 0) + '</small><span class="' + cls(x.d) + '">' + pct(x.d) + '</span></div></div>'; });

  /* ---------- Ibovespa: dia, 5 dias, linha e candle ---------- */
  var st = { modo: "linha", per: "1A" };
  var ALL = D.ibov; /* [data, abertura, máxima, mínima, fechamento] */
    function fatia(){ var n = { "1M": 22, "6M": 126, "1A": 252 }[st.per]; return n ? ALL.slice(-n) : ALL; } /* sempre diário: cada ponto e cada candle é um dia */
  function grafico(){
    var box = $("cv"), d = fatia(), cand = st.modo === "candle";
    var W = Math.max(320, box.clientWidth), H = Math.max(300, box.clientHeight);
    var E = 8, D2 = 58, T = 10, B = 24, pw = W - E - D2, ph = H - T - B, n = d.length, slots = n;
    var lo = Infinity, hi = -Infinity;
    d.forEach(function(r){ var a = cand ? r[3] : r[4], b = cand ? r[2] : r[4]; if (a < lo) lo = a; if (b > hi) hi = b; });
    var pad = (hi - lo) * 0.08 || 1; lo -= pad; hi += pad;
    var X = function(i){ return E + (i + 0.5) / slots * pw; }, Y = function(v){ return T + (hi - v) / (hi - lo) * ph; };
    var s = "", passo = (hi - lo) / 4, mag = Math.pow(10, Math.floor(Math.log10(passo))), q = passo / mag; passo = (q < 1.5 ? 1 : q < 3.5 ? 2 : q < 7.5 ? 5 : 10) * mag;
    for (var v = Math.ceil(lo / passo) * passo; v <= hi; v += passo) s += '<line x1="' + E + '" x2="' + (W - D2) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="#E8ECEA"/><text x="' + (W - D2 + 8) + '" y="' + (Y(v) + 4) + '">' + num(v, 0) + '</text>';
    /* eixo do tempo */
    var ult = -999;
    var rotulo = function(x, t){ if (x - ult > 44 && x < W - D2 - 14) { s += '<text x="' + x + '" y="' + (H - 6) + '" text-anchor="middle">' + t + '</text>'; ult = x; } };
    d.forEach(function(r, i){
      var m = r[0].slice(5, 7), a = r[0].slice(0, 4), prev = i ? d[i - 1][0] : "", novo = !i || prev.slice(5, 7) !== m, x = X(i);
      if (st.per === "1M") { if (i % 5 === 0) rotulo(x, dm(r[0])); }
      else if (st.per === "5A") { if (novo && (+m - 1) % 6 === 0) rotulo(x, MES[+m - 1] + "/" + a.slice(2)); }
      else if (novo) rotulo(x, MES[+m - 1]);
    });
    if (cand) {
      var bw = Math.max(1.4, Math.min(12, pw / slots * 0.66));
      d.forEach(function(r, i){
        var up = r[4] >= r[1], c = up ? "#17805E" : "#C0392B", x = X(i), y1 = Y(Math.max(r[1], r[4])), y2 = Y(Math.min(r[1], r[4]));
        s += '<line x1="' + x + '" x2="' + x + '" y1="' + Y(r[2]) + '" y2="' + Y(r[3]) + '" stroke="' + c + '" stroke-width="1"/><rect x="' + (x - bw / 2) + '" y="' + y1 + '" width="' + bw + '" height="' + Math.max(1, y2 - y1) + '" fill="' + c + '"/>';
      });
    } else {
      var p = ""; d.forEach(function(r, i){ p += (i ? "L" : "M") + X(i).toFixed(1) + " " + Y(r[4]).toFixed(1); });
      s += '<defs><linearGradient id="gr" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#2D5A4C" stop-opacity=".22"/><stop offset="1" stop-color="#2D5A4C" stop-opacity="0"/></linearGradient></defs>';
      s += '<path d="' + p + 'L' + X(n - 1).toFixed(1) + " " + (H - B) + "L" + X(0).toFixed(1) + " " + (H - B) + 'Z" fill="url(#gr)"/><path d="' + p + '" fill="none" stroke="#2D5A4C" stroke-width="1.8" stroke-linejoin="round"/>';
    }
    var ul = d[n - 1][4];
    s += '<line x1="' + E + '" x2="' + (W - D2) + '" y1="' + Y(ul) + '" y2="' + Y(ul) + '" stroke="#6B7280" stroke-dasharray="2 4" opacity=".55"/><rect x="' + (W - D2 + 2) + '" y="' + (Y(ul) - 9) + '" width="52" height="18" rx="5" fill="#111214"/><text x="' + (W - D2 + 28) + '" y="' + (Y(ul) + 4) + '" text-anchor="middle" style="fill:#fff;font-weight:700">' + num(ul, 0) + '</text>';
    s += '<line id="mira" y1="' + T + '" y2="' + (H - B) + '" stroke="#6B7280" stroke-dasharray="3 3" visibility="hidden"/>';
    box.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Ibovespa">' + s + '</svg><div class="tip" hidden></div>';
    var svg = box.querySelector("svg"), tip = box.querySelector(".tip"), mira = box.querySelector("#mira");
    function mostra(ev){
      var r = svg.getBoundingClientRect(), px = (ev.clientX - r.left) * W / r.width, i = Math.round((px - E) / pw * slots - 0.5);
      if (i < 0 || i > n - 1) { tip.hidden = true; mira.setAttribute("visibility", "hidden"); return; }
      var k = d[i], x = X(i);
      mira.setAttribute("x1", x); mira.setAttribute("x2", x); mira.setAttribute("visibility", "visible");
      var quando = dmy(k[0]);
      tip.innerHTML = '<b>' + quando + '</b><br>' + (cand
        ? '<i>Abertura</i>' + num(k[1], 0) + '<br><i>Máxima</i>' + num(k[2], 0) + '<br><i>Mínima</i>' + num(k[3], 0) + '<br><i>Fechamento</i>' + num(k[4], 0)
        : '<i>Pontos</i>' + num(k[4], 0));
      tip.hidden = false;
      var tx = x * r.width / W, w = tip.offsetWidth;
      tip.style.left = Math.max(4, Math.min(r.width - w - 4, tx + 14)) + "px"; tip.style.top = "10px";
    }
    svg.addEventListener("pointermove", mostra); svg.addEventListener("pointerdown", mostra);
    svg.addEventListener("pointerleave", function(){ tip.hidden = true; mira.setAttribute("visibility", "hidden"); });
    /* cabeçalho */
    var atual = ALL[ALL.length - 1][4], dia = (atual / ALL[ALL.length - 2][4] - 1) * 100, per = (d[n - 1][4] / d[0][1] - 1) * 100;
    var cab = '<b>' + num(atual, 0) + '</b><span class="' + cls(dia) + '">' + pct(dia) + '</span><em>hoje</em><span class="' + cls(per) + '" style="margin-left:8px">' + pct(per, 1) + '</span><em>no período</em>';
    $("big").innerHTML = cab;
  }
  $("per").addEventListener("click", function(e){ var v = e.target.getAttribute && e.target.getAttribute("data-v"); if (v) { st.per = v; marca("per", v); grafico(); } });

  /* ---------- termômetro ---------- */
  var tab = "IBOV", tper = "1A";
  var ZONAS = [[0, 15, "#E26B6B", "Pânico Extremo"], [15, 25, "#EE8F4D", "Medo Elevado"], [25, 80, "#DDB92F", "Neutro"], [80, 90, "#7CC98F", "Otimismo Elevado"], [90, 100.01, "#2FB36D", "Euforia Extrema"]];
  function zona(v){ for (var i = 0; i < ZONAS.length; i++) if (v < ZONAS[i][1]) return ZONAS[i]; return ZONAS[4]; }
  function arco(cx, cy, r, a0, a1){ var p = function(a){ return [cx + r * Math.cos(Math.PI * (1 - a)), cy - r * Math.sin(Math.PI * (1 - a))]; }, A = p(a0), B = p(a1); return "M" + A[0].toFixed(1) + " " + A[1].toFixed(1) + "A" + r + " " + r + " 0 0 1 " + B[0].toFixed(1) + " " + B[1].toFixed(1); }
  function termometro(){
    var T = D.termo[tab], v = T.v, z = zona(v);
    var s = '<svg viewBox="0 0 240 134" role="img" aria-label="Ações acima da média de 200 dias">';
    ZONAS.forEach(function(zz){ s += '<path d="' + arco(120, 118, 96, zz[0] / 100, Math.min(1, zz[1] / 100)) + '" fill="none" stroke="' + zz[2] + '" stroke-width="20"/>'; });
    var a = Math.PI * (1 - v / 100), nx = 120 + 74 * Math.cos(a), ny = 118 - 74 * Math.sin(a);
    s += '<line x1="120" y1="118" x2="' + nx.toFixed(1) + '" y2="' + ny.toFixed(1) + '" stroke="#111214" stroke-width="4" stroke-linecap="round"/><circle cx="120" cy="118" r="8" fill="#111214"/></svg>';
    $("gauge").innerHTML = s + '<div class="n">' + num(v, 1) + '%</div><div class="z" style="color:' + z[2] + '">' + z[3] + '</div><div class="c">Ações &gt; MM200</div>';
    /* série do período */
    var d = T.serie, n = { "6M": 126, "1A": 252, "5A": 99999 }[tper]; d = d.slice(-n);
    var mostraPreco = $("prc").checked && T.temPreco, box = $("cvt");
    var W = Math.max(280, box.clientWidth), H = Math.max(250, box.clientHeight), E = 34, D2 = mostraPreco ? 50 : 10, Tp = 10, B = 20, pw = W - E - D2, ph = H - Tp - B, N = d.length;
    var X = function(i){ return E + i / (N - 1) * pw; }, Y = function(x){ return Tp + (100 - x) / 100 * ph; }, g = "";
    [0, 20, 40, 60, 80, 100].forEach(function(t){ g += '<line x1="' + E + '" x2="' + (W - D2) + '" y1="' + Y(t) + '" y2="' + Y(t) + '" stroke="#EDF0EE"/><text x="' + (E - 6) + '" y="' + (Y(t) + 4) + '" text-anchor="end">' + t + '%</text>'; });
    [[15, "#E26B6B"], [25, "#EE8F4D"], [80, "#7CC98F"], [90, "#2FB36D"]].forEach(function(l){ g += '<line x1="' + E + '" x2="' + (W - D2) + '" y1="' + Y(l[0]) + '" y2="' + Y(l[0]) + '" stroke="' + l[1] + '" stroke-dasharray="5 4" opacity=".9"/>'; });
    var u = -999, passoM = tper === "5A" ? 6 : tper === "1A" ? 2 : 1;
    d.forEach(function(r, i){ var m = r[0].slice(5, 7); if ((!i || d[i - 1][0].slice(5, 7) !== m) && (+m - 1) % passoM === 0 && X(i) - u > 50 && X(i) < W - D2 - 12) { g += '<text x="' + X(i) + '" y="' + (H - 4) + '" text-anchor="middle">' + MES[+m - 1] + (tper === "5A" ? "/" + r[0].slice(2, 4) : "") + '</text>'; u = X(i); } });
    if (mostraPreco) {
      var ps = d.map(function(r){ return r[2]; }), pl = Math.min.apply(null, ps), ph2 = Math.max.apply(null, ps), pr = (ph2 - pl) || 1, YP = function(x){ return Tp + (1 - (x - pl) / pr * 0.84 - 0.08) * ph; };
      var pp = ""; d.forEach(function(r, i){ pp += (i ? "L" : "M") + X(i).toFixed(1) + " " + YP(r[2]).toFixed(1); });
      g += '<path d="' + pp + '" fill="none" stroke="#3B6FB6" stroke-width="1.6" stroke-linejoin="round"/>';
      [0, 0.5, 1].forEach(function(f){ var val = pl + pr * f; g += '<text x="' + (W - D2 + 6) + '" y="' + (YP(val) + 4) + '" style="fill:#3B6FB6">' + (val >= 1000 ? num(val / 1000, 0) + " mil" : num(val, 0)) + '</text>'; });
    }
    var p = ""; d.forEach(function(r, i){ p += (i ? "L" : "M") + X(i).toFixed(1) + " " + Y(r[1]).toFixed(1); });
    g += '<path d="' + p + '" fill="none" stroke="#2FB36D" stroke-width="2" stroke-linejoin="round"/>';
    g += '<line id="mira2" y1="' + Tp + '" y2="' + (H - B) + '" stroke="#6B7280" stroke-dasharray="3 3" visibility="hidden"/>';
    box.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Ações acima da média de 200 dias">' + g + '</svg><div class="tip" hidden></div>';
    var svg = box.querySelector("svg"), tip = box.querySelector(".tip"), mira = box.querySelector("#mira2");
    function mostra(ev){
      var r = svg.getBoundingClientRect(), px = (ev.clientX - r.left) * W / r.width, i = Math.round((px - E) / pw * (N - 1));
      i = Math.max(0, Math.min(N - 1, i)); var k = d[i], x = X(i), zk = zona(k[1]);
      mira.setAttribute("x1", x); mira.setAttribute("x2", x); mira.setAttribute("visibility", "visible");
      tip.innerHTML = '<b>' + dmy(k[0]) + '</b><br><i>Ações &gt; MM200</i>' + num(k[1], 1) + '%<br><i>Leitura</i>' + zk[3] + (mostraPreco ? '<br><i>Índice</i>' + num(k[2], 0) : "");
      tip.hidden = false;
      var tx = x * r.width / W, w = tip.offsetWidth;
      tip.style.left = Math.max(4, Math.min(r.width - w - 4, tx + 14)) + "px"; tip.style.top = "10px";
    }
    svg.addEventListener("pointermove", mostra); svg.addEventListener("pointerdown", mostra);
    svg.addEventListener("pointerleave", function(){ tip.hidden = true; mira.setAttribute("visibility", "hidden"); });
    $("leg").innerHTML = '<span style="color:#2FB36D"><i class="sl"></i>Ações &gt; MM200</span>' + (mostraPreco ? '<span style="color:#3B6FB6"><i class="sl"></i>' + T.nome + '</span>' : "");
  }
  $("abas").addEventListener("click", function(e){ var v = e.target.getAttribute && e.target.getAttribute("data-v"); if (v) { tab = v; marca("abas", v); $("prc").disabled = !D.termo[v].temPreco; termometro(); } });
  $("tper").addEventListener("click", function(e){ var v = e.target.getAttribute && e.target.getAttribute("data-v"); if (v) { tper = v; marca("tper", v); termometro(); } });
  $("prc").addEventListener("change", termometro);

  grafico(); termometro();
  /* redesenha quando a largura muda (janela, fontes ou barra de rolagem que chegam depois) */
  var t, larg = host.clientWidth;
  function refaz(){ if (host.clientWidth === larg) return; larg = host.clientWidth; clearTimeout(t); t = setTimeout(function(){ grafico(); termometro(); }, 120); }
  if (window.ResizeObserver) new ResizeObserver(refaz).observe(host); else window.addEventListener("resize", refaz);
  window.addEventListener("load", function(){ larg = -1; refaz(); });
})();
