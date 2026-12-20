/* Painel escuro da tela Entrar, em canvas, com séries reais de 12 meses (entrar_dados.js).
   Só desenho: sem preço do dia, sem número de retorno.
   Versões: 1 Dados em ordem · 2 Carteira se monta · 3 Extrato se consolida · 4 Quadros da carteira
            5 Comparador · 6 Séries do mercado (as duas primeiras ideias, guardadas) */
(function () {
  var D = window.ENTRAR_DADOS;
  if (!D) return;
  var TAU = Math.PI * 2, CL = "150,230,192";
  var calma = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var T0 = null;
  var GRUPOS = Object.keys(D.grupos);
  var TODOS = []; GRUPOS.forEach(function (n, gi) { D.grupos[n].forEach(function (a, i) { TODOS.push({ t: a.t, s: a.s, g: gi, i: i, n: n }); }); });

  var ease = function (x) { x = Math.max(0, Math.min(1, x)); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  var clamp = function (x) { return Math.max(0, Math.min(1, x)); };
  var ruido = function (i, t, f) { return Math.sin(t * f + i * 12.9898) * .5 + Math.sin(t * f * .53 + i * 78.233) * .5; };
  /* 0 solto, 1 em ordem: sobe entre a e b, desce entre c e d (frações do ciclo) */
  var fase = function (f, a, b, c, d) { return ease((f - a) / (b - a)) - ease((f - c) / (d - c)); };
  var base100 = function (s) { return s.map(function (v) { return v / s[0] * 100; }); };
  function media(lista) {
    var n = Math.min.apply(null, lista.map(function (o) { return o.s.length; })), out = [];
    for (var i = 0; i < n; i++) { var t = 0; lista.forEach(function (o) { t += o.s[i] / o.s[0] * 100; }); out.push(t / lista.length); }
    return out;
  }
  var MEDIA_TODOS = media(TODOS), MEDIA_GRUPO = GRUPOS.map(function (n, gi) { return media(TODOS.filter(function (o) { return o.g === gi; })); });

  function acha(t) { for (var i = 0; i < TODOS.length; i++) if (TODOS[i].t === t) return TODOS[i]; }

  function Painel(cv, versao) {
    var g = cv.getContext("2d"), w = 0, h = 0;
    function medir() {
      var r = cv.getBoundingClientRect(), k = window.devicePixelRatio || 1;
      w = r.width; h = r.height;
      cv.width = Math.round(w * k); cv.height = Math.round(h * k);
      g.setTransform(k, 0, 0, k, 0, 0);
    }
    window.addEventListener("resize", medir);

    function rr(x, y, a, b, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + a, y, x + a, y + b, r); g.arcTo(x + a, y + b, x, y + b, r); g.arcTo(x, y + b, x, y, r); g.arcTo(x, y, x + a, y, r); g.closePath(); }
    /* fichas soltas: cada uma na sua celula de uma grade que cobre o painel, com folga e deriva suave */
    var ORDEM = TODOS.map(function (o, k) { return [k, Math.sin(k * 57.3 + 1.7)]; }).sort(function (a, b) { return a[1] - b[1]; }).map(function (p) { return p[0]; });
    var CEL = {}; ORDEM.forEach(function (k, c) { CEL[k] = c; });
    function solta(k, t) {
      var n = TODOS.length, ml = 28, mt = 36, aw = w - ml * 2 - 100, ah = h - mt * 2 - 30;
      var cols = Math.max(2, Math.min(6, Math.round(Math.sqrt(n * aw / Math.max(ah, 1))))), rows = Math.ceil(n / cols), c = CEL[k];
      var cw = aw / cols, chh = ah / rows, cx = c % cols, cy = Math.floor(c / cols);
      var jx = (Math.sin(k * 12.7) * .5) * Math.max(0, cw - 100) * .9, jy = (Math.sin(k * 7.3 + 2) * .5) * Math.max(0, chh - 36) * .9;
      return [ml + cx * cw + cw / 2 - 35 + jx + ruido(k, t, .5) * 10, mt + cy * chh + chh / 2 + jy + ruido(k + 50, t, .45) * 10];
    }
    /* traça uma série na caixa (x,y,a,b) até a fração "ate"; devolve o último ponto */
    function serie(s, x, y, a, b, ate, faixa) {
      var mn = faixa ? faixa[0] : Math.min.apply(null, s), mx = faixa ? faixa[1] : Math.max.apply(null, s), n = s.length - 1, fim = ate * n, ux = x, uy = y + b;
      g.beginPath();
      for (var i = 0; i <= n; i++) {
        var f = Math.min(i, fim), i0 = Math.floor(f), v = s[i0] + (s[Math.min(n, i0 + 1)] - s[i0]) * (f - i0);
        ux = x + a * f / n; uy = y + b - (v - mn) / (mx - mn || 1) * b;
        if (i === 0) g.moveTo(ux, uy); else g.lineTo(ux, uy);
        if (i >= fim) break;
      }
      return [ux, uy];
    }
    /* ficha com o código do ativo */
    function ficha(x, y, largo, alto, rot, ord, tk, tam) {
      g.save(); g.translate(x, y); g.rotate(rot);
      rr(0, -alto / 2, largo, alto, 9);
      g.fillStyle = "rgba(255,255,255," + (.035 + .03 * ord).toFixed(3) + ")"; g.fill();
      g.strokeStyle = "rgba(" + CL + "," + (.22 + .12 * ord).toFixed(3) + ")"; g.lineWidth = 1; g.stroke();
      g.font = "600 " + (tam || 12) + "px 'Euanaliso Rounded', monospace"; g.textAlign = "left"; g.textBaseline = "middle";
      g.fillStyle = "rgba(235,248,242," + (.72 + .22 * ord).toFixed(3) + ")"; g.fillText(tk, 10, 0);
      g.restore();
    }
    function rotulo(txt, x, y, alfa, cor, alinha) {
      g.font = "600 12px 'Euanaliso Rounded', monospace"; g.textAlign = alinha || "left"; g.textBaseline = "middle";
      g.fillStyle = "rgba(" + (cor || CL) + "," + clamp(alfa).toFixed(3) + ")"; g.fillText(txt, x, y);
    }
    function area(s, x, y, a, b, ate, faixa, alfaLinha) {
      var p = serie(s, x, y, a, b, ate, faixa);
      g.lineTo(p[0], y + b); g.lineTo(x, y + b); g.closePath();
      var gr = g.createLinearGradient(0, y, 0, y + b); gr.addColorStop(0, "rgba(" + CL + ",.22)"); gr.addColorStop(1, "rgba(" + CL + ",0)");
      g.globalAlpha = alfaLinha; g.fillStyle = gr; g.fill();
      serie(s, x, y, a, b, ate, faixa); g.strokeStyle = "rgba(" + CL + ",.95)"; g.lineWidth = 2.2; g.lineJoin = "round"; g.stroke();
      g.fillStyle = "rgb(" + CL + ")"; g.beginPath(); g.arc(p[0], p[1], 4.5, 0, TAU); g.fill();
      g.globalAlpha = 1;
    }

    /* ---------- 1 Dados em ordem ---------- */
    function v1(t) {
      var CICLO = calma ? 20 : 15, f = (t % CICLO) / CICLO, ord = fase(f, .16, .40, .86, 1), traco = ease((f - .38) / .34);
      var mx = Math.max(28, w * .07), col = (w - mx * 2) / GRUPOS.length, linha = Math.min(78, (h * .70) / 6), topo = (h - linha * 6) / 2 + 24;
      GRUPOS.forEach(function (n, gi) {
        rotulo(n, mx + gi * col, topo - 26, .75 * ord);
        g.strokeStyle = "rgba(" + CL + "," + (.35 * ord).toFixed(3) + ")"; g.lineWidth = 1;
        g.beginPath(); g.moveTo(mx + gi * col, topo - 12); g.lineTo(mx + gi * col + col - 18, topo - 12); g.stroke();
      });
      TODOS.forEach(function (o, k) {
        var s0 = solta(k, t), ax = mx + o.g * col, ay = topo + o.i * linha;
        var x = s0[0] + (ax - s0[0]) * ord, y = s0[1] + (ay - s0[1]) * ord, rot = (1 - ord) * ruido(k + 9, t, .4) * .5;
        var cw = col - 18, ch = Math.min(linha - 12, 62), largo = 70 + ord * (cw - 70);
        ficha(x, y, largo, ch, rot, ord, o.t);
        var tk = clamp(traco * 1.6 - o.i * .08 - o.g * .04);
        if (ord > .6 && tk > 0 && largo > 110) {
          g.save(); g.translate(x, y); g.rotate(rot); g.globalAlpha = clamp((ord - .6) / .4);
          serie(o.s, 76, -(ch - 14) / 2, largo - 86, ch - 14, tk); g.strokeStyle = "rgba(" + CL + ",.9)"; g.lineWidth = 1.6; g.lineJoin = "round"; g.stroke();
          g.restore();
        }
      });
    }

    /* ---------- 2 Carteira se monta ---------- */
    function v2(t) {
      var CICLO = calma ? 22 : 16, f = (t % CICLO) / CICLO, ord = fase(f, .14, .42, .88, 1), traco = ease((f - .40) / .38);
      var mx = Math.max(30, w * .08), x0 = mx, x1 = w - mx, y0 = h * .17, hg = h * .31;
      /* a linha da carteira se desenha quando as fichas chegam */
      rotulo("carteira de exemplo", x0, y0 - 30, .8 * ord);
      rotulo("12 meses", x1, y0 - 30, .5 * ord, CL, "right");
      g.strokeStyle = "rgba(" + CL + "," + (.12 * ord).toFixed(3) + ")"; g.lineWidth = 1;
      for (var i = 0; i <= 3; i++) { var yy = y0 + hg * i / 3; g.beginPath(); g.moveTo(x0, yy); g.lineTo(x1, yy); g.stroke(); }
      if (ord > .05 && traco > 0) {
        var pad = 6, mn = Math.min.apply(null, MEDIA_TODOS) - pad, mxv = Math.max.apply(null, MEDIA_TODOS) + pad;
        area(MEDIA_TODOS, x0, y0, x1 - x0, hg, traco, [mn, mxv], clamp(ord * 1.4));
      }
      /* fichas em 4 colunas, por classe */
      var topo = h * .62, col = (x1 - x0) / GRUPOS.length, linha = Math.min(32, (h * .30) / 6);
      GRUPOS.forEach(function (n, gi) {
        rotulo(n, x0 + gi * col, topo - 22, .75 * ord);
        g.strokeStyle = "rgba(" + CL + "," + (.35 * ord).toFixed(3) + ")"; g.beginPath(); g.moveTo(x0 + gi * col, topo - 10); g.lineTo(x0 + gi * col + col - 14, topo - 10); g.stroke();
      });
      TODOS.forEach(function (o, k) {
        var s0 = solta(k, t), ax = x0 + o.g * col, ay = topo + o.i * linha + linha / 2;
        ficha(s0[0] + (ax - s0[0]) * ord, s0[1] + (ay - s0[1]) * ord, 70 + ord * (col - 14 - 70), Math.min(linha - 6, 26), (1 - ord) * ruido(k + 9, t, .4) * .5, ord, o.t, 11);
      });
    }

    /* ---------- 3 Extrato se consolida ---------- */
    var EMB = TODOS.map(function (o, k) { return { k: k, v: Math.sin(k * 91.7 + 3) }; }).sort(function (a, b) { return a.v - b.v; }).map(function (o, pos) { return [o.k, pos]; });
    var POS_EMB = {}; EMB.forEach(function (p) { POS_EMB[p[0]] = p[1]; });
    function v3(t) {
      var CICLO = calma ? 24 : 18, f = (t % CICLO) / CICLO, ord = fase(f, .14, .44, .88, 1), traco = ease((f - .42) / .36);
      var lw = Math.min(470, w - 56), x = (w - lw) / 2, row = Math.min(30, (h * .88) / 28), top = (h - row * 28) / 2;
      /* cabeçalhos de grupo */
      GRUPOS.forEach(function (n, gi) {
        var y = top + gi * 7 * row + row / 2;
        rotulo(n, x, y, ord * .85);
        g.strokeStyle = "rgba(" + CL + "," + (.30 * ord).toFixed(3) + ")"; g.lineWidth = 1; g.beginPath(); g.moveTo(x + 54, y); g.lineTo(x + lw, y); g.stroke();
      });
      TODOS.forEach(function (o, k) {
        var yDes = top + POS_EMB[k] * row * 28 / 24 + row / 2, yOrd = top + (o.g * 7 + 1 + o.i) * row + row / 2;
        var y = yDes + (yOrd - yDes) * ord, dx = (1 - ord) * ruido(k, t, .45) * 8;
        g.strokeStyle = "rgba(" + CL + ",.10)"; g.lineWidth = 1; g.beginPath(); g.moveTo(x + dx, y + row / 2); g.lineTo(x + lw + dx, y + row / 2); g.stroke();
        g.font = "600 12px 'Euanaliso Rounded', monospace"; g.textAlign = "left"; g.textBaseline = "middle"; g.fillStyle = "rgba(235,248,242,.9)"; g.fillText(o.t, x + 6 + dx, y);
        rotulo(o.n, x + lw - 4 + dx, y, .38 + .0 * ord, CL, "right");
        var tk = clamp(traco * 1.7 - o.i * .06 - o.g * .05);
        if (ord > .7 && tk > 0) {
          g.globalAlpha = clamp((ord - .7) / .3);
          serie(o.s, x + 110, y - row * .36, lw - 110 - 90, row * .72, tk); g.strokeStyle = "rgba(" + CL + ",.9)"; g.lineWidth = 1.5; g.lineJoin = "round"; g.stroke();
          g.globalAlpha = 1;
        }
      });
    }

    /* ---------- 4 Quadros da carteira ---------- */
    function v4(t) {
      var CICLO = calma ? 22 : 16, f = (t % CICLO) / CICLO, ord = fase(f, .14, .42, .88, 1), traco = ease((f - .40) / .36);
      var mx = Math.max(28, w * .07), gap = 14, qw = (w - mx * 2 - gap) / 2, qh = (h * .80 - gap) / 2, top = h * .10;
      GRUPOS.forEach(function (n, gi) {
        var qx = mx + (gi % 2) * (qw + gap), qy = top + Math.floor(gi / 2) * (qh + gap);
        rr(qx, qy, qw, qh, 16); g.fillStyle = "rgba(255,255,255," + (.025 * ord).toFixed(3) + ")"; g.fill();
        g.strokeStyle = "rgba(" + CL + "," + (.26 * ord).toFixed(3) + ")"; g.lineWidth = 1; g.stroke();
        rotulo(n, qx + 16, qy + 24, .85 * ord);
        /* linha da classe, embaixo do quadro */
        var ly = qy + qh * .60, lh = qh * .28;
        if (ord > .3 && traco > 0) {
          var m = MEDIA_GRUPO[gi], mn = Math.min.apply(null, m) - 3, mxv = Math.max.apply(null, m) + 3;
          area(m, qx + 16, ly, qw - 32, lh, clamp(traco * 1.3 - gi * .08), [mn, mxv], clamp((ord - .3) / .5));
        }
      });
      TODOS.forEach(function (o, k) {
        var qx = mx + (o.g % 2) * (qw + gap), qy = top + Math.floor(o.g / 2) * (qh + gap);
        var cwid = (qw - 32 - 10) / 2, chh = Math.min(30, (qh * .44 - 12) / 3 - 6);
        var ax = qx + 16 + (o.i % 2) * (cwid + 10), ay = qy + 48 + Math.floor(o.i / 2) * (chh + 8) + chh / 2, s0 = solta(k, t);
        ficha(s0[0] + (ax - s0[0]) * ord, s0[1] + (ay - s0[1]) * ord, 70 + ord * (cwid - 70), chh, (1 - ord) * ruido(k + 9, t, .4) * .5, ord, o.t, 11);
      });
    }

    /* ---------- 5 Comparador (ideia guardada) ---------- */
    var PARES = [["PETR4", "VALE3"], ["HGLG11", "KNCR11"], ["IVVB11", "BOVA11"], ["AAPL34", "MSFT34"]];
    function v5(t) {
      var DUR = calma ? 12 : 9, idx = Math.floor(t / DUR) % PARES.length, f = (t % DUR) / DUR;
      var par = PARES[idx].map(acha), mx = Math.max(32, w * .09), x0 = mx, x1 = w - mx, y0 = h * .26, y1 = h * .76, alt = y1 - y0, larg = x1 - x0;
      var alfa = ease(f / .12) * (1 - ease((f - .90) / .10)), desenho = ease((f - .08) / .62), bases = par.map(function (p) { return base100(p.s); });
      var mn = Infinity, mxv = -Infinity; bases.forEach(function (s) { s.forEach(function (v) { mn = Math.min(mn, v); mxv = Math.max(mxv, v); }); });
      var pad = (mxv - mn) * .12; mn -= pad; mxv += pad; g.globalAlpha = alfa;
      g.strokeStyle = "rgba(" + CL + ",.12)"; g.lineWidth = 1;
      for (var i = 0; i <= 4; i++) { var yy = y0 + alt * i / 4; g.beginPath(); g.moveTo(x0, yy); g.lineTo(x1, yy); g.stroke(); }
      var by = y1 - (100 - mn) / (mxv - mn) * alt;
      g.setLineDash([5, 6]); g.strokeStyle = "rgba(" + CL + ",.45)"; g.beginPath(); g.moveTo(x0, by); g.lineTo(x1, by); g.stroke(); g.setLineDash([]);
      rotulo("base 100", x1, by - 10, .6, CL, "right"); rotulo("há 12 meses", x0, y1 + 16, .6); rotulo("hoje", x1, y1 + 16, .6, CL, "right");
      var cores = ["rgba(" + CL + ",1)", "rgba(240,244,248,.85)"];
      bases.forEach(function (s, k) {
        g.strokeStyle = cores[k]; g.lineWidth = 2.4; g.lineJoin = "round"; var p = serie(s, x0, y0, larg, alt, desenho, [mn, mxv]); g.stroke();
        g.fillStyle = cores[k]; g.beginPath(); g.arc(p[0], p[1], 4.5, 0, TAU); g.fill();
      });
      par.forEach(function (p, k) { var lx = x0 + k * 130, ly = y0 - 40; g.fillStyle = cores[k]; g.beginPath(); g.arc(lx + 5, ly, 5, 0, TAU); g.fill(); g.font = "700 14px 'Euanaliso Rounded', monospace"; g.textAlign = "left"; g.fillStyle = "rgba(235,248,242,.92)"; g.fillText(p.t, lx + 18, ly); });
      g.globalAlpha = 1;
    }

    /* ---------- 6 Séries do mercado (ideia guardada) ---------- */
    function v6(t) {
      var N = TODOS.length, mx = Math.max(26, w * .07), x0 = mx, larg = w - mx * 2, topo = h * .12, base = h * .90, passo = (base - topo) / (N - 1), crista = passo * 2.2, entra = ease(t / (calma ? 6 : 4.2));
      g.lineJoin = "round";
      for (var k = 0; k < N; k++) {
        var o = TODOS[k], tk = clamp(entra * 1.5 - k / N * .5); if (tk <= 0) continue;
        var s = o.s, mn = Math.min.apply(null, s), mxs = Math.max.apply(null, s), n = s.length - 1, yb = topo + passo * k, fim = tk * n;
        g.beginPath(); g.moveTo(x0, yb); var ux = x0;
        for (var i = 0; i <= n; i++) {
          var f = Math.min(i, fim), i0 = Math.floor(f), v = s[i0] + (s[Math.min(n, i0 + 1)] - s[i0]) * (f - i0);
          ux = x0 + larg * f / n; g.lineTo(ux, yb - (v - mn) / (mxs - mn || 1) * crista);
          if (i >= fim) break;
        }
        g.lineTo(ux, yb); g.closePath(); g.fillStyle = "#15161A"; g.fill();
        serie(s.map(function (v) { return v; }), x0, yb - crista, larg, crista, tk, [mn, mxs]); g.strokeStyle = "rgba(" + CL + "," + (k % 3 ? .6 : .9) + ")"; g.lineWidth = 1.5; g.stroke();
        if (tk > .98) rotulo(o.t, x0 + larg + 8, yb - 4, .7);
      }
    }

    var VERSOES = [null, v1, v2, v3, v4, v5, v6], vez = versao || 1, extra = 0;
    function quadro(ms) {
      requestAnimationFrame(quadro);
      if (!cv.offsetWidth) return;
      if (Math.abs(cv.offsetWidth - w) > 1 || !w) medir();
      if (T0 === null) T0 = ms / 1000;
      var t = ms / 1000 - T0 + extra;
      g.clearRect(0, 0, w, h); g.fillStyle = "#15161A"; g.fillRect(0, 0, w, h);
      VERSOES[vez](t);
    }
    var q = /[?&]t=(\d+)/.exec(location.search); if (q) extra = +q[1];
    requestAnimationFrame(quadro);
    return { troca: function (n) { vez = n; } };
  }

  window.EntrarPainel = Painel;
  var cv = document.getElementById("painel");
  if (cv) window.entrarVersao = (function () { var p = Painel(cv, +cv.getAttribute("data-v") || 1); return p.troca; })();
})();
