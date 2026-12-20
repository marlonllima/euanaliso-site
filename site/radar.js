/* radar animado do euanaliso: desenho proprio, em canvas */
(function(){
  var cv = document.getElementById("radar"); if (!cv) return;
  var g = cv.getContext("2d"), w = 0, h = 0, TAU = Math.PI * 2;
  var VERDE = "111,166,143", CLARO = "150,230,192";
  var calma = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* alvos: [distancia do centro, angulo em graus a partir do topo, rotulo]
     um grupo por volta; depois do terceiro, recomeca */
  var VOLTAS = [
    [[.46,312,"PETR4"],[.46,262,"BTC"],[.72,205,"AAPL34"]],
    [[.24,40,"HGLG11"],[.42,160,"VALE3"],[.74,240,"NVDA"]],
    [[.66,196,"MSFT34"],[.50,248,"IVVB11"],[.60,292,"TSLA"]]
  ];

  function medir(){
    var r = cv.getBoundingClientRect(), k = window.devicePixelRatio || 1;
    w = r.width; h = r.height;
    cv.width = Math.round(w * k); cv.height = Math.round(h * k);
    g.setTransform(k, 0, 0, k, 0, 0);
  }
  window.addEventListener("resize", medir);

  function circulo(x, y, r){ g.beginPath(); g.arc(x, y, r, 0, TAU); }
  function linha(x1, y1, x2, y2){ g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }

  function quadro(ms){
    requestAnimationFrame(quadro);
    if (!cv.offsetWidth) return;
    if (cv.offsetWidth !== Math.round(w) && Math.abs(cv.offsetWidth - w) > 1 || !w) medir();
    var t = ms / 1000, volta = t * TAU / (calma ? 22 : 11);
    var m = Math.min(w, h), R = m * .84, cx = w * .76, cy = h * .30;
    g.clearRect(0, 0, w, h);

    g.save(); circulo(cx, cy, R); g.clip();
    /* feixe girando */
    var fim = volta - Math.PI / 2, cauda = 1.26, rastro = g.createConicGradient(fim - cauda, cx, cy);
    [0, .25, .5, .75, 1].forEach(function(k){
      rastro.addColorStop(k * cauda / TAU, "rgba(" + CLARO + "," + (.36 * Math.pow(k, 1.7)).toFixed(3) + ")");
    });
    g.fillStyle = rastro; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, R, fim - cauda, fim); g.closePath(); g.fill();
    g.restore();

    /* aneis, eixos e escala */
    g.strokeStyle = "rgba(" + CLARO + ",.34)"; g.lineWidth = 1.2;
    [.1, .28, .5, .75].forEach(function(f){ circulo(cx, cy, R * f); g.stroke(); });
    g.strokeStyle = "rgba(" + CLARO + ",.60)"; g.lineWidth = 1.8; circulo(cx, cy, R); g.stroke();
    g.strokeStyle = "rgba(" + CLARO + ",.28)"; g.lineWidth = 1;
    linha(cx - R, cy, cx + R, cy); linha(cx, cy - R, cx, cy + R);
    g.font = "500 11px 'Euanaliso Rounded', monospace"; g.textAlign = "center"; g.textBaseline = "middle";
    for (var d = 0; d < 360; d += 5){
      var a = d * Math.PI / 180, s = Math.sin(a), c = -Math.cos(a), len = d % 30 ? 5 : 10;
      g.strokeStyle = "rgba(" + CLARO + "," + (d % 30 ? ".30" : ".70") + ")";
      linha(cx + s * R, cy + c * R, cx + s * (R + len), cy + c * (R + len));
      if (d % 30 === 0){ g.fillStyle = "rgba(" + CLARO + ",.62)"; g.fillText(d, cx + s * (R + 22), cy + c * (R + 22)); }
    }

    /* ponta do feixe */
    g.strokeStyle = "rgba(" + CLARO + ",.95)"; g.lineWidth = 2;
    linha(cx, cy, cx + Math.sin(volta) * R, cy - Math.cos(volta) * R);

    /* alvos que acendem quando o feixe passa */
    g.textAlign = "left"; g.font = "500 12px 'Euanaliso Rounded', monospace";
    VOLTAS.forEach(function(grupo, vez){ grupo.forEach(function(al){
      var ang = al[1] * Math.PI / 180, passou = volta - ang;
      if (passou < 0 || Math.floor(passou / TAU) % VOLTAS.length !== vez) return;
      var atras = passou % TAU, f = Math.max(0, 1 - atras / 3);
      if (f <= 0) return;
      var px = cx + Math.sin(ang) * R * al[0], py = cy - Math.cos(ang) * R * al[0];
      g.strokeStyle = "rgba(" + CLARO + "," + (f * .6 * Math.max(0, 1 - atras / 1.2)).toFixed(3) + ")";
      g.lineWidth = 1.5; circulo(px, py, 5 + atras * 18); g.stroke();
      g.shadowColor = "rgba(" + CLARO + ",1)"; g.shadowBlur = 16 * f;
      g.fillStyle = "rgba(230,255,244," + f.toFixed(3) + ")"; circulo(px, py, 4.5); g.fill();
      g.shadowBlur = 0;
      g.fillText(al[2], px + 11, py - 9);
    }); });
    g.fillStyle = "rgb(" + CLARO + ")"; circulo(cx, cy, 5); g.fill();

  }
  requestAnimationFrame(quadro);
})();
