/* animação da abertura: logos são puxados para o centro, o centro pulsa e os cartões saem prontos.
   Tudo é calculado a partir de um relógio só, então nada se atropela. */
window.EU_MAGIA = function (cena, dados) {
  var parado = matchMedia("(prefers-reduced-motion:reduce)").matches, W, A, cx, cy, rx, ry, R, CW, CH, cel;
  var VIDA = 7.8, PASSO = 1.3, FAIXA = [180, 128, 206, 154, 232], FAIXA_CEL = [168, 18, 122, 58, 196, -14, 92], ONDA = 10, ABERTURA = 24, RITMO = .5; /* RITMO: 1 = velocidade original; menor = mais lento */

  cena.innerHTML = '<svg class="ondas">' + [0, 1, 2].map(function () { return "<circle/>"; }).join("") + "</svg>" +
    '<div class="mascara">' + dados.cartoes.map(function (c) { return '<div class="cartao">' + c + "</div>"; }).join("") + "</div>" +
    dados.sinais.map(function (s) { return '<div class="sinal' + (s.logo ? " lg" : "") + '">' + (s.logo || "<small>" + s.n + "</small><b>" + s.v + "</b>") + "</div>"; }).join("") +
    '<div class="nuc"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="60" fill="#111"/><g transform="translate(60 60) scale(.8) translate(-60 -60)"><circle cx="60" cy="60" r="30" fill="none" stroke="#F8F9FA" stroke-width="14.44"/><circle cx="60" cy="60" r="10" fill="#6FA68F"/><path class="arco" d="M 67.2 8.5 A 52 52 0 0 1 111.5 52.8" fill="none" stroke="#6FA68F" stroke-width="10" stroke-linecap="round"/></g></svg></div>';
  var sinais = [].slice.call(cena.querySelectorAll(".sinal")), cartoes = [].slice.call(cena.querySelectorAll(".cartao")), ondas = cena.querySelectorAll(".ondas circle"), nuc = cena.querySelector(".nuc"), arco = cena.querySelector(".arco");

  function mede() {
    W = cena.clientWidth; A = cena.clientHeight; cel = W < 520; PASSO = cel ? 2.6 : 1.7;
    /* celular: o círculo fica no centro da tela, um pouco maior, e os cartões saem dele para baixo (não cabem ao lado) */
    cx = cel ? W * .5 : Math.max(230, Math.min(300, W * .37)); cy = cel ? 104 : A / 2;
    R = cel ? 44 : 52; rx = cx - (cel ? 18 : 34); ry = cel ? cy - 22 : A / 2 - 8; CW = cel ? 162 : 186; CH = cel ? 128 : 148;
    sinais.forEach(function (e) { e.meia = e.offsetWidth / 2 + 8; });
  }
  function suave(x) { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }

  /* onde está cada coisa no instante t */
  function sinal(k, t) {
    var p = (t - k * PASSO) / VIDA; if (p < 0 || p >= 1) return null;
    var q = p * p * (1.35 - .35 * p), a = ((cel ? FAIXA_CEL[k % FAIXA_CEL.length] : FAIXA[k % 5]) + 34 * q) * Math.PI / 180, r = 1 - q;
    return { x: cx + Math.cos(a) * (rx * r + R * .3 * q), y: cy - Math.sin(a) * (ry * r + R * .3 * q), s: 1 - .7 * suave((p - .45) / .55), o: suave(p / .14) * (1 - suave((p - .9) / .1)) };
  }
  function quadro(t) {
    var i, n = sinais.length, ult = Math.floor(t / PASSO);
    sinais.forEach(function (e) { e.style.opacity = 0; });
    for (i = 0; i < n && i <= ult; i++) {
      var k = ult - i, s = sinal(k, t), e = sinais[k % n]; if (!s) continue;
      e.style.opacity = s.o; e.style.transform = "translate(" + (cel ? Math.min(Math.max(s.x, e.meia * s.s), W - e.meia * s.s) : s.x).toFixed(1) + "px," + s.y.toFixed(1) + "px) translate(-50%,-50%) scale(" + s.s.toFixed(3) + ")";
    }
    /* o centro reage quando algo chega */
    var desde = ((t - VIDA * .95) % PASSO + PASSO) % PASSO, bate = Math.exp(-desde * 5);
    nuc.style.transform = "translate(" + cx + "px," + cy + "px) translate(-50%,-50%) scale(" + (1 + .045 * bate).toFixed(3) + ")";
    arco.setAttribute("transform", "rotate(" + (t * 26 % 360).toFixed(1) + " 60 60)");
    /* ondas largas, que passam por trás do quadro do mercado */
    for (i = 0; i < ondas.length; i++) {
      var f = ((t / ONDA + i / ondas.length) % 1), alc = cel ? 300 : 620;
      ondas[i].setAttribute("cx", cx); ondas[i].setAttribute("cy", cy); ondas[i].setAttribute("r", (R + (alc - R) * f).toFixed(1));
      ondas[i].setAttribute("opacity", (.5 * suave(f / .15) * Math.pow(1 - f, 1.1)).toFixed(3));
    }
    /* cartões: nascem no centro e seguem para fora da tela, um atrás do outro */
    if (cel) {
      /* um cartão por vez: nasce no círculo, desce até ficar inteiro e legível no meio da tela, depois sai pela direita */
      var T = 4.6, u = (t / T) % cartoes.length, atual = Math.floor(u), f = u - atual, cyL = A - CH / 2 - 6;
      cartoes.forEach(function (c, j) {
        if (j !== atual) { c.style.visibility = "hidden"; return; }
        var g = suave(f / .22), sai = suave((f - .82) / .18), e = .25 + .75 * g, xc = cx + sai * (W * .5 + CW * .6), yc = cy + (cyL - cy) * g;
        c.style.visibility = "visible"; c.style.opacity = (suave(f / .08) * (1 - sai)).toFixed(3); c.style.width = CW + "px"; c.style.height = CH + "px";
        c.style.transform = "translate(" + (xc - CW * e / 2).toFixed(1) + "px," + (yc - CH / 2).toFixed(1) + "px) scale(" + e.toFixed(3) + ")";
      });
      return;
    }
    var vao = CW + 22, vel = 34, total = vao * cartoes.length;
    cartoes.forEach(function (c, j) {
      var d = ((t * vel - j * vao) % total + total) % total, g = suave(d / (vao * .95)), x = cx + R * .4 + d;
      c.style.opacity = suave((d - 14) / (vao * .5)); c.style.width = CW + "px"; c.style.height = CH + "px";
      c.style.transform = "translate(" + x.toFixed(1) + "px," + (cy - CH / 2) + "px) scale(" + (.3 + .7 * g).toFixed(3) + ")";
      c.style.visibility = x > W + 20 ? "hidden" : "visible";
    });
  }
  mede();
  var t0 = performance.now(), visivel = true, soma = ABERTURA, antes = t0;
  function passo(agora) { var dt = Math.min(.05, (agora - antes) / 1000); antes = agora; if (visivel) { soma += dt * RITMO; quadro(soma); } requestAnimationFrame(passo); }
  quadro(soma);
  addEventListener("resize", function () { mede(); quadro(soma); });
  if (window.IntersectionObserver) new IntersectionObserver(function (e) { visivel = e[0].isIntersecting; }).observe(cena);
  if (!parado) requestAnimationFrame(passo);
  return { quadro: quadro, sinais: sinais, cartoes: cartoes, nuc: nuc };
};
