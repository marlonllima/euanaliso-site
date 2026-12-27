/* Página Notícias: filtro no topo (tema, veículo, palavra, período), destaques e a lista única.
   O dado vem de noticias_arquivo.js (noticias_arquivo.py) e das matérias de mercado que abrem no site (materias.js).
   Com a página aberta, busca o arquivo de novo a cada 5 minutos. */
(function () {
  /* a página de cada matéria manda para cá com ?aba= ou ?q= (ticker) */
  var P = new URLSearchParams(location.search), ABAS = { mercado: ["Mercado", "Mercados", "Economia", "Internacional", "Juros e inflação"], empresas: ["Empresas", "Dividendos", "Fundos", "Fundos imobiliários"] };
  var F = { tema: "", fonte: "", q: (P.get("q") || "").slice(0, 40), aba: ABAS.hasOwnProperty(P.get("aba")) ? P.get("aba") : "", per: "hoje", dia: "", por: 12, pag: 1 }, pedido = false, falhou = false, destaque = null;
  if (F.q || F.aba) { F.per = F.q ? "tudo" : "semana"; F.escolheu = true; } /* ticker vindo da matéria procura no arquivo todo */
  var esc = window.EU_ESC;
  var semAcento = function (s) { return String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); };
  var ymd = function (d) { return d.toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" }); };
  var soma = function (iso, n) { var d = new Date(iso + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  var quando = function (iso) { return iso.slice(8, 10) + "/" + iso.slice(5, 7) + ", " + iso.slice(11, 16); };

  function faixa() {
    var h = ymd(new Date());
    if (F.dia) return [F.dia, F.dia];
    if (F.per === "tudo") return ["0000-01-01", h];
    if (F.per === "hoje") return [h, h];
    if (F.per === "ontem") return [soma(h, -1), soma(h, -1)];
    return [soma(h, -6), h];
  }

  function baixa(src, pronto, erro) {
    var s = document.createElement("script");
    s.src = src;
    s.onload = function () { s.remove(); pronto(); };
    s.onerror = function () { s.remove(); if (erro) erro(); };
    document.head.appendChild(s);
  }
  function carrega() {
    if (pedido) return;
    pedido = true;
    baixa("../noticias_arquivo.js", desenha, function () { pedido = false; falhou = true; desenha(); });
  }
  var marca = function () { var a = window.NOTICIAS_ARQ, n = window.NOTICIAS, p = window.MATERIAS_PROPRIAS; return [p && p.length, a && a.itens.length, a && a.itens[0] && a.itens[0].id, n && n[0] && n[0].link].join("|"); };
  setInterval(function () {
    var el = document.activeElement;
    if (!document.getElementById("nfil") || document.hidden || (el && el.closest && el.closest("#nfil-f"))) return;
    var antes = marca(), t = "?t=" + Date.now();
    baixa("../noticias_arquivo.js" + t, function () {
      baixa("../materias_proprias.js" + t, function () {
        baixa("../noticias.js" + t, function () { if (marca() !== antes) { pintaDestaque(); desenha(); } });
      }, function () {});
    });
  }, 300000);
  function pintaDestaque() {
    var el = document.getElementById("nfil-d"), h = destaque && destaque();
    if (el) el.innerHTML = h ? '<h2 class="nl-h2">Notícias em destaque</h2>' + h : "";
  }

  /* as matérias de mercado que abrem dentro do site entram na mesma lista */
  function doSite() {
    var proprias = (window.MATERIAS_PROPRIAS || []).map(function (m) {
      return { id: m.id, t: m.t, link: "/noticias/" + encodeURIComponent(m.id) + "/", f: "Euanaliso", iso: m.iso, tema: m.cat, img: m.img, cred: m.img ? m.foto : "", src: m.lic || "", mesmo: 1, k: (m.resumo || "") + " " + [].concat(m.ativos || []).join(" ") };
    });
    return proprias.concat((window.MATERIAS || []).filter(function (n) { return /^(Mercados|Juros e inflação)$/.test(n.cat); }).map(function (n) {
      return { id: n.id, t: n.t, link: "#/noticias/" + encodeURIComponent(n.id), f: "Agência Brasil", iso: n.iso, tema: n.cat === "Mercados" ? "Mercado" : "Economia", img: n.img, cred: n.img ? n.foto : "", dentro: 1 };
    }));
  }

  /* notícia sem foto própria ganha uma foto real do assunto */
  var usadas = {};
  function linha(n) {
    var go = ' href="' + esc(n.link) + '"' + (n.dentro || n.mesmo ? "" : ' target="_blank" rel="noopener noreferrer"');
    var f = n.img ? { u: n.img, c: n.cred, l: n.lic, s: n.src, lu: n.lu } : window.EU_FOTOS ? EU_FOTOS.de(n.t, usadas) : null;
    var fig = '<span class="nl-v">' + (f ? '<img src="' + esc(f.u) + '" alt="" loading="lazy">' : "") + "</span>";
    var cred = f && f.c ? '<small class="nl-c">Foto: ' + (f.s ? '<a href="' + esc(f.s) + '" target="_blank" rel="noopener noreferrer">' + esc(f.c) + "</a>" : esc(f.c)) +
      (f.l ? ", " + (f.lu ? '<a href="' + esc(f.lu) + '" target="_blank" rel="noopener noreferrer">' + esc(f.l) + "</a>" : esc(f.l)) : "") + "</small>" : "";
    return '<div class="nl"><a class="nl-f"' + go + ' tabindex="-1" aria-hidden="true">' + fig + "</a>" +
      "<div><a class=\"nl-t\"" + go + ">" + esc(n.t) + '</a><div class="nl-m"><span>' + esc(n.f) + "</span><span>" + quando(n.iso) + '</span><span class="nl-tema">' + esc(n.tema) + "</span></div>" + cred + "</div></div>";
  }

  function opcoes(lista, campo, atual, todos) {
    var c = {};
    lista.forEach(function (n) { c[n[campo]] = (c[n[campo]] || 0) + 1; });
    if (atual && !c[atual]) c[atual] = 0;
    return '<option value="">' + todos + "</option>" + Object.keys(c).sort(function (a, b) { return a.localeCompare(b, "pt-BR"); }).map(function (k) {
      return '<option value="' + esc(k) + '"' + (atual === k ? " selected" : "") + ">" + esc(k) + " (" + c[k] + ")</option>";
    }).join("");
  }

  function desenha() {
    var el = document.getElementById("nfil"), barra = document.getElementById("nfil-f");
    if (!el || !barra) return;
    var arq = window.NOTICIAS_ARQ;
    if (!arq) { el.innerHTML = '<p class="nl-vz">' + (falhou ? "Não foi possível carregar as notícias. Atualize a página." : "Carregando…") + "</p>"; return; }
    var todas = arq.itens.concat(doSite()).sort(function (a, b) { return a.iso < b.iso ? 1 : a.iso > b.iso ? -1 : 0; }), f = faixa();
    var noPeriodo = todas.filter(function (n) { var d = n.iso.slice(0, 10); return d >= f[0] && d <= f[1] && (!F.aba || ABAS[F.aba].indexOf(n.tema) >= 0); });
    /* de madrugada ou com o arquivo parado, "hoje" vem vazio: abre nos 7 dias */
    if (!noPeriodo.length && F.per === "hoje" && !F.dia && todas.length && !F.escolheu) { F.per = "semana"; desenha(); return; }
    var q = semAcento(F.q.trim());
    var porTema = noPeriodo.filter(function (n) { return !F.tema || n.tema === F.tema; });
    var porFonte = noPeriodo.filter(function (n) { return !F.fonte || n.f === F.fonte; });
    var l = porTema.filter(function (n) { return (!F.fonte || n.f === F.fonte) && (!q || semAcento(n.t + " " + n.f + " " + (n.k || "")).indexOf(q) >= 0); });
    /* sem filtro aplicado, os destaques aparecem acima da lista */
    var padrao = !F.aba && !F.tema && !F.fonte && !q && !F.dia && (F.per === "hoje" || !F.escolheu);
    var dst = document.getElementById("nfil-d");
    if (dst) dst.hidden = !padrao;
    /* as 4 mais novas viram cartões (as do site já estão nos destaques); o resto segue em lista */
    var cartoes = l.filter(function (n) { return !(padrao && n.dentro); }).slice(0, 4);
    var resto = l.filter(function (n) { return cartoes.indexOf(n) < 0; });
    var pags = Math.max(1, Math.ceil(resto.length / F.por));
    if (F.pag > pags) F.pag = pags;
    var v = resto.slice((F.pag - 1) * F.por, F.pag * F.por);
    var mais = todas.length ? todas[0].iso.slice(0, 10) : "", menos = todas.length ? todas[todas.length - 1].iso.slice(0, 10) : "";
    var digitando = document.activeElement && document.activeElement.id === "nlQ";
    var html = '<div class="nl-abas">' + [["", "Destaques"], ["mercado", "Mercado"], ["empresas", "Empresas"]].map(function (a) {
        return '<button type="button" data-nlaba="' + a[0] + '" class="' + (F.aba === a[0] ? "on" : "") + '">' + a[1] + "</button>";
      }).join("") + "</div>" + '<div class="nl-fil"><select id="nlTema" aria-label="Tema">' + opcoes(porFonte, "tema", F.tema, "Todos os temas") + "</select>" +
      '<select id="nlFonte" aria-label="Veículo">' + opcoes(porTema, "f", F.fonte, "Todos os veículos") + "</select>" +
      '<input type="search" id="nlQ" placeholder="Buscar por ticker ou palavra, ex.: PETR4" aria-label="Buscar" value="' + esc(F.q) + '">' +
      '<div class="nl-per">' + [["ontem", "Ontem"], ["hoje", "Hoje"], ["semana", "7 dias"]].map(function (p) {
        return '<button type="button" data-nlper="' + p[0] + '" class="' + (!F.dia && F.per === p[0] ? "on" : "") + '">' + p[1] + "</button>";
      }).join("") + "</div>" +
      '<span class="nl-cal' + (F.dia ? " on" : "") + '"><button type="button" id="nlCal" aria-label="Escolher um dia" title="Escolher um dia">' +
      '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>' +
      (F.dia ? "<b>" + F.dia.slice(8, 10) + "/" + F.dia.slice(5, 7) + "</b>" : "") + "</button>" +
      '<input type="date" id="nlDia" tabindex="-1" aria-hidden="true" min="' + menos + '" max="' + mais + '" value="' + esc(F.dia) + '"></span></div>';
    /* enquanto a pessoa digita, só os resultados mudam */
    if (!digitando) barra.innerHTML = html;
    var tit = document.getElementById("nl-n");
    if (tit) tit.textContent = l.length + (l.length === 1 ? " notícia" : " notícias");
    usadas = {};
    el.innerHTML = (F.pag === 1 && cartoes.length ? '<div class="nl-cartoes">' + cartoes.map(linha).join("") + "</div>" : "") +
      (v.length ? '<div class="nl-lista">' + v.map(linha).join("") + "</div>" : cartoes.length ? "" : '<p class="nl-vz">Nenhuma notícia com esses filtros.</p>') +
      (pags > 1 ? '<div class="nl-pag"><button type="button" data-nlpag="' + (F.pag - 1) + '"' + (F.pag <= 1 ? " disabled" : "") + ">‹ Anterior</button><span>" + F.pag + " de " + pags + "</span>" +
        '<button type="button" data-nlpag="' + (F.pag + 1) + '"' + (F.pag >= pags ? " disabled" : "") + ">Próxima ›</button></div>" : "");
  }

  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("#nfil button, #nfil-f button");
    if (!b) return;
    if (b.dataset.nlaba != null) { F.aba = b.dataset.nlaba; F.tema = ""; F.pag = 1; if (F.aba && F.per === "hoje" && !F.dia) { F.per = "semana"; F.escolheu = true; } desenha(); }
    else if (b.dataset.nlper) { F.per = b.dataset.nlper; F.dia = ""; F.pag = 1; F.escolheu = true; desenha(); }
    else if (b.dataset.nlpag) { F.pag = +b.dataset.nlpag; desenha(); var el = document.getElementById("nfil"); if (el) el.closest(".card").scrollIntoView({ block: "start" }); }
    else if (b.id === "nlCal") { var d = document.getElementById("nlDia"); try { d.showPicker(); } catch (x) { d.focus(); d.click(); } }
  });
  document.addEventListener("change", function (e) {
    var id = e.target && e.target.id;
    if (id === "nlTema") F.tema = e.target.value;
    else if (id === "nlFonte") F.fonte = e.target.value;
    else if (id === "nlDia") {
      var v = e.target.value;
      if (v && (v < e.target.min || v > e.target.max)) return;   /* data ainda incompleta ou fora do histórico */
      F.dia = v; F.escolheu = true;
    } else return;
    F.pag = 1;
    desenha();
  });
  var espera = null;
  document.addEventListener("input", function (e) {
    if (!e.target || e.target.id !== "nlQ") return;
    clearTimeout(espera);
    espera = setTimeout(function () { F.q = e.target.value; F.pag = 1; desenha(); }, 250);
  });
  /* foto que não carrega é trocada por uma da biblioteca */
  document.addEventListener("error", function (e) {
    var img = e.target, a = img && img.tagName === "IMG" && img.closest(".nl-f");
    if (!a || img.dataset.trocada || !window.EU_FOTOS) return;
    img.dataset.trocada = 1;
    img.src = EU_FOTOS.de(img.src, null, "cidade").u;
    var c = a.parentNode.querySelector(".nl-c"); if (c) c.remove();
  }, true);

  window.EU_FILTRO = {
    html: function (dst) {
      destaque = dst || null;
      setTimeout(function () { pintaDestaque(); carrega(); desenha(); }, 0);
      return '<div class="card nl-card nl-barra"><div class="cb" id="nfil-f"></div></div><div id="nfil-d"></div>' +
        '<div class="card nl-card"><header><h3>Todas as notícias</h3><small id="nl-n"></small></header><div class="cb" id="nfil"></div></div>';
    }
  };
})();
