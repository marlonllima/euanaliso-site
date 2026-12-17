/* Motor da carteira: transforma os lançamentos da pessoa em posição, imposto e histórico.
   Só contas, sem tela: roda igual no navegador e nos testes (tests/motor.test.js).

   Lançamento: { cart, op, t, data: "dd/mm/aaaa", q, pm, c }  (c = custos da operação em R$)
   op: Compra, Venda, Bonificação (pm = custo por ação), Desdobramento (q = ações a mais), Grupamento (q = ações a menos)

   Regras: IN RFB 1.585/2015 (arts. 27, 37, 56 a 59, 64 e 65) e Perguntas e Respostas IRPF 2026 (704 a 731, 476 e cripto).
   - Custo: média ponderada, somando todas as corretoras; custos entram na compra e saem da venda.
   - Ações à vista: lucro isento no mês em que as vendas somam até R$ 20.000,00. Prejuízo desse mês pode ser compensado.
   - ETF de ações e BDR: 15%, sem isenção. Day trade: 20%, só compensa com day trade. FII e Fiagro: 20%, só entre si.
   - DARF 6015 até o último dia útil do mês seguinte; abaixo de R$ 10,00 soma no mês seguinte.
   - Exterior: 15% na declaração anual. Cripto no Brasil: isento até R$ 35.000,00 vendidos no mês, código 4600. */
(function (raiz) {
  var M = {}, TETO = M.TETO = 20000, TETO_CRIPTO = M.TETO_CRIPTO = 35000;
  var cent = M.cent = function (v) { return Math.round((v + (v < 0 ? -1e-7 : 1e-7)) * 100) / 100; };
  var lim = function (v) { return Math.round(v * 1e8) / 1e8; };
  var dd = function (n) { return (n < 10 ? "0" : "") + n; };

  /* "05/12/2026" vira "2026-12-05"; data impossível vira "" */
  M.iso = function (d) {
    var m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(String(d || "").trim()); if (!m) return "";
    var x = new Date(+m[3], +m[2] - 1, +m[1]);
    return x.getMonth() === +m[2] - 1 && x.getDate() === +m[1] ? m[3] + "-" + dd(+m[2]) + "-" + dd(+m[1]) : "";
  };
  M.isoDe = function (x) { return x.getFullYear() + "-" + dd(x.getMonth() + 1) + "-" + dd(x.getDate()); };
  M.br = function (iso) { return iso.slice(8, 10) + "/" + iso.slice(5, 7) + "/" + iso.slice(0, 4); };
  var proximo = M.proximo = function (ym) { var a = +ym.slice(0, 4), m = +ym.slice(5, 7); return m === 12 ? (a + 1) + "-01" : a + "-" + dd(m + 1); };

  /* ---------- calendário: último dia útil do mês seguinte ---------- */
  function feriados(a) {
    var c = Math.floor(a / 100), n = a % 19, k = Math.floor((c - 17) / 25), i = (c - Math.floor(c / 4) - Math.floor((c - k) / 3) + 19 * n + 15) % 30;
    i -= Math.floor(i / 28) * (1 - Math.floor(i / 28) * Math.floor(29 / (i + 1)) * Math.floor((21 - n) / 11));
    var j = (a + Math.floor(a / 4) + i + 2 - c + Math.floor(c / 4)) % 7, l = i - j, mes = 3 + Math.floor((l + 40) / 44), dia = l + 28 - 31 * Math.floor(mes / 4);
    var f = {}, pascoa = new Date(a, mes - 1, dia);
    [-48, -47, -2, 60].forEach(function (d) { f[M.isoDe(new Date(a, mes - 1, pascoa.getDate() + d))] = 1; }); /* carnaval, sexta-feira santa, Corpus Christi */
    /* 31/12: os bancos não atendem; a data mostrada é a do dia útil anterior */
    ["01-01", "04-21", "05-01", "09-07", "10-12", "11-02", "11-15", "11-20", "12-25", "12-31"].forEach(function (d) { f[a + "-" + d] = 1; });
    return f;
  }
  M.vencimento = function (ym) {
    var p = proximo(ym), a = +p.slice(0, 4), m = +p.slice(5, 7), f = feriados(a), d = new Date(a, m, 0);
    while (d.getDay() % 6 === 0 || f[M.isoDe(d)]) d.setDate(d.getDate() - 1);
    return M.isoDe(d);
  };

  /* ---------- leitura dos lançamentos, dia a dia ---------- */
  /* A lista guardada tem o mais novo primeiro; no mesmo dia vale a ordem em que a pessoa lançou. */
  M.ordenar = function (ops) {
    return ops.map(function (o, i) { return { o: o, d: M.iso(o.data), i: i }; }).filter(function (x) { return x.d && x.o.q > 0; })
      .sort(function (a, b) { return a.d < b.d ? -1 : a.d > b.d ? 1 : b.i - a.i; });
  };
  /* Percorre tudo e chama ev.venda / ev.daytrade. `grupo(t)` diz como o ativo é tributado; só "acoes" e "comum" separam day trade. */
  function percorrer(ops, ate, grupo, ev) {
    var est = {}, falta = {}, l = M.ordenar(ops), i = 0;
    var de = function (t) { return est[t] || (est[t] = { q: 0, custo: 0, carts: {} }); };
    while (i < l.length && (!ate || l[i].d <= ate)) {
      var dia = l[i].d, porT = {}, ordem = [];
      for (; i < l.length && l[i].d === dia; i++) { var o = l[i].o; if (!porT[o.t]) { porT[o.t] = []; ordem.push(o.t); } porT[o.t].push(o); }
      ordem.forEach(function (t) {
        var e = de(t), lado = {}, resto = [];
        var naCart = function (c, q) { e.carts[c] = lim((e.carts[c] || 0) + q); };
        porT[t].forEach(function (o) {
          var custos = o.c || 0;
          if (o.op === "Desdobramento") { e.q = lim(e.q + o.q); naCart(o.cart, o.q); return; }
          if (o.op === "Grupamento") { var g = Math.min(o.q, e.q); e.q = lim(e.q - g); naCart(o.cart, -g); return; }
          if (o.op === "Bonificação") { e.q = lim(e.q + o.q); e.custo += o.q * (o.pm || 0); naCart(o.cart, o.q); return; }
          var venda = o.op === "Venda", n = { cart: o.cart, venda: venda, q: o.q, pm: o.pm, u: (o.q * o.pm + (venda ? -custos : custos)) / o.q };
          (lado[o.cart] = lado[o.cart] || []).push(n); resto.push(n);
        });
        /* day trade: na mesma corretora e no mesmo dia, primeira compra com primeira venda; o estoque antigo não entra */
        var g = grupo ? grupo(t) : "";
        if (g === "acoes" || g === "comum") Object.keys(lado).forEach(function (c) {
          var cs = lado[c].filter(function (n) { return !n.venda; }), vs = lado[c].filter(function (n) { return n.venda; }), a = 0, b = 0;
          while (a < cs.length && b < vs.length) {
            var q = Math.min(cs[a].q, vs[b].q);
            if (ev.daytrade) ev.daytrade({ t: t, d: dia, q: q, bruto: q * vs[b].pm, res: q * (vs[b].u - cs[a].u) });
            cs[a].q = lim(cs[a].q - q); vs[b].q = lim(vs[b].q - q);
            if (!cs[a].q) a++; if (!vs[b].q) b++;
          }
        });
        resto.forEach(function (n) {
          if (!n.q) return;
          if (!n.venda) { e.q = lim(e.q + n.q); e.custo += n.q * n.u; naCart(n.cart, n.q); return; }
          var q = Math.min(n.q, e.q), medio = e.q ? e.custo / e.q : 0;
          if (n.q > e.q + 1e-8) falta[t] = true; /* vendeu mais do que havia: falta lançar a compra */
          if (!q) return;
          if (ev.venda) ev.venda({ t: t, g: g, d: dia, q: q, bruto: q * n.pm, res: q * (n.u - medio), medio: medio });
          e.q = lim(e.q - q); e.custo = e.q ? e.custo - medio * q : 0; naCart(n.cart, -q);
        });
      });
    }
    return { est: est, falta: falta };
  }
  M.posicoes = function (ops, ate, grupo) {
    var r = percorrer(ops, ate, grupo, {}).est, o = {};
    Object.keys(r).forEach(function (t) { if (r[t].q > 0) o[t] = r[t]; });
    return o;
  };

  /* ---------- imposto ---------- */
  /* o: { grupo(t), hoje: "aaaa-mm-dd", pre: {comum, dt, fii}, ret: {"aaaa-mm": valor}, pagos: {"aaaa-mm": true} } */
  M.imposto = function (ops, o) {
    var mes = {}, anos = {}, hoje = o.hoje, atual = hoje.slice(0, 7), pre = o.pre || {}, ret = o.ret || {}, pagos = o.pagos || {};
    var de = function (d) { var k = d.slice(0, 7); return mes[k] || (mes[k] = { vAcoes: 0, rAcoes: 0, vComum: 0, rComum: 0, vDt: 0, rDt: 0, vFii: 0, rFii: 0, vFonte: 0, vLivre: 0, vCripto: 0, gCripto: 0 }); };
    var r = percorrer(ops, hoje, o.grupo, {
      daytrade: function (x) { var m = de(x.d); m.vDt += x.bruto; m.rDt += x.res; },
      venda: function (x) {
        if (x.g === "ext") { var a = x.d.slice(0, 4), y = anos[a] || (anos[a] = { vendas: 0, res: 0 }); y.vendas += x.bruto; y.res += x.res; return; }
        var m = de(x.d);
        if (x.g === "acoes") { m.vAcoes += x.bruto; m.rAcoes += x.res; }
        else if (x.g === "fii") { m.vFii += x.bruto; m.rFii += x.res; }
        else if (x.g === "fonte") m.vFonte += x.bruto;
        else if (x.g === "livre") m.vLivre += x.bruto;
        else if (x.g === "cripto") { m.vCripto += x.bruto; m.gCripto += Math.max(0, x.res); } /* ganho de capital: prejuízo não abate */
        else { m.vComum += x.bruto; m.rComum += x.res; }
      }
    });
    var ks = Object.keys(mes).sort(), ini = ks[0] || atual, sal = { comum: pre.comum || 0, dt: pre.dt || 0, fii: pre.fii || 0 }, saldoRet = 0, junta = 0, juntaC = 0, l = [];
    if (ini > atual) ini = atual;
    for (var k = ini; k <= atual; k = proximo(k)) {
      var m = mes[k] || de(k), x = { ym: k, mes: m, tipos: {} };
      if (k.slice(5) === "01") saldoRet = 0; /* retido na fonte só compensa até dezembro */
      x.vendas = m.vAcoes + m.vComum + m.vDt + m.vFii + m.vFonte + m.vLivre + m.vCripto;
      x.isento = m.vAcoes > 0 && m.vAcoes <= TETO && m.rAcoes > 0 ? cent(m.rAcoes) : 0;
      x.resultado = cent(m.rAcoes + m.rComum + m.rDt + m.rFii);
      var conta = function (tipo, res, aliq) {
        var usado = res > 0 ? Math.min(res, sal[tipo]) : 0, base = cent(Math.max(0, res - usado));
        sal[tipo] = cent(sal[tipo] - usado + Math.max(0, -res));
        x.tipos[tipo] = { res: res, usado: usado, base: base, aliq: aliq, imp: cent(base * aliq / 100), saldo: sal[tipo] };
        return x.tipos[tipo].imp;
      };
      x.imposto = cent(conta("comum", cent((x.isento ? 0 : m.rAcoes) + m.rComum), 15) + conta("dt", cent(m.rDt), 20) + conta("fii", cent(m.rFii), 20));
      x.usado = cent(x.tipos.comum.usado + x.tipos.dt.usado + x.tipos.fii.usado);
      var fonte = cent((ret[k] || 0) + saldoRet), abate = Math.min(x.imposto, fonte); x.retido = abate; saldoRet = cent(fonte - abate);
      x.veio = junta; x.total = cent(x.imposto - abate + junta);
      x.darf = x.total >= 10 ? x.total : 0; junta = x.darf ? 0 : x.total;
      x.impCripto = m.vCripto > TETO_CRIPTO ? cent(m.gCripto * 0.15) : 0;
      x.totalCripto = cent(x.impCripto + juntaC); x.darfCripto = x.totalCripto >= 10 ? x.totalCripto : 0; juntaC = x.darfCripto ? 0 : x.totalCripto;
      x.vence = M.vencimento(k); x.pago = !!pagos[k];
      x.situacao = k === atual ? "aberto" : x.darf || x.darfCripto ? (x.pago ? "pago" : hoje > x.vence ? "vencido" : "pagar") : x.total || x.totalCripto ? "soma" : !x.vendas ? "nada" : x.isento && x.resultado > 0 ? "isento" : x.resultado < 0 ? "prejuizo" : "zero";
      l.push(x);
    }
    var perda = 0, ext = Object.keys(anos).sort().map(function (a) {
      var y = anos[a], usado = y.res > 0 ? Math.min(y.res, perda) : 0, base = cent(Math.max(0, y.res - usado));
      perda = cent(perda - usado + Math.max(0, -y.res));
      return { ano: a, vendas: cent(y.vendas), res: cent(y.res), usado: cent(usado), imposto: cent(base * 0.15) };
    });
    return { meses: l, atual: l[l.length - 1], saldo: sal, exterior: ext, falta: Object.keys(r.falta) };
  };

  /* Os preços e proventos antigos já vêm ajustados por desdobramento, grupamento e bonificação.
     Devolve por quanto multiplicar a quantidade que a pessoa tinha no dia d para ficar na mesma base. */
  M.ajuste = function (ops) {
    var fator = {}, tem = {};
    M.ordenar(ops).forEach(function (x) {
      var t = x.o.t, q = tem[t] || 0, n = lim(Math.max(0, q + (x.o.op === "Venda" || x.o.op === "Grupamento" ? -x.o.q : x.o.q)));
      if (x.o.op !== "Venda" && x.o.op !== "Compra" && q && n) (fator[t] = fator[t] || []).push([x.d, n / q]);
      tem[t] = n;
    });
    return function (t, d) { return (fator[t] || []).reduce(function (s, f) { return d < f[0] ? s * f[1] : s; }, 1); };
  };

  /* ---------- histórico de verdade ---------- */
  /* o: { dias: ["aaaa-mm-dd"…], preco(t, i, dia) em R$ ou null, prov(t) → [[tipo, data com, pagamento, valor em R$ por cota]] }
     Devolve por dia: patrimônio, valor aplicado (custo do que está na carteira), proventos pela data com e o retorno do dia. */
  M.historico = function (ops, o) {
    var l = M.ordenar(ops), dias = o.dias, h = { dias: dias, V: [], inv: [], div: [], ret: [], ap: [] };
    if (!l.length || !dias.length) return h;
    var ajuste = M.ajuste(ops);
    var est = {}, j = 0, ant = 0, ultimo = {}, provs = {};
    dias.forEach(function (d, i) {
      var comprou = 0, vendeu = 0, v = 0, inv = 0, pv = 0;
      for (; j < l.length && l[j].d <= d; j++) {
        var x = l[j].o, e = est[x.t] || (est[x.t] = { q: 0, custo: 0 }), bruto = x.q * (x.pm || 0), c = x.c || 0;
        if (x.op === "Compra") { e.q = lim(e.q + x.q); e.custo += bruto + c; comprou += bruto + c; ultimo[x.t] = ultimo[x.t] || x.pm; }
        else if (x.op === "Venda") { var q = Math.min(x.q, e.q), md = e.q ? e.custo / e.q : 0; e.q = lim(e.q - q); e.custo = e.q ? e.custo - md * q : 0; if (q) vendeu += q * x.pm - c; }
        else if (x.op === "Grupamento") e.q = lim(Math.max(0, e.q - x.q));
        else { e.q = lim(e.q + x.q); if (x.op === "Bonificação") e.custo += bruto; }
      }
      Object.keys(est).forEach(function (t) {
        var e = est[t]; if (!e.q) return;
        var p = o.preco(t, i, d), q = e.q * ajuste(t, d);
        v += p == null ? e.custo : q * p; inv += e.custo;
        if (o.prov) (provs[t] = provs[t] || o.prov(t)).forEach(function (y) { if (y[1] <= d && y[1] > (i ? dias[i - 1] : "")  && y[1] >= l[0].d) pv += q * y[3]; });
      });
      h.V.push(v); h.inv.push(inv); h.div.push(pv); h.ap.push(comprou - vendeu);
      h.ret.push(ant + comprou > 0 ? (v + pv + vendeu) / (ant + comprou) - 1 : 0);
      ant = v;
    });
    return h;
  };
  /* proventos que a pessoa tem direito a receber: [{ t, tipo, com, pag, valor }], pela quantidade na data com */
  M.proventos = function (ops, provDe) {
    var porT = {}, l = [], ajuste = M.ajuste(ops);
    ops.forEach(function (o) { (porT[o.t] = porT[o.t] || []).push(o); });
    Object.keys(porT).forEach(function (t) {
      var ini = M.ordenar(porT[t])[0]; if (!ini) return;
      provDe(t).forEach(function (y) {
        var p = y[1] >= ini.d && M.posicoes(porT[t], y[1])[t];
        if (p) l.push({ t: t, tipo: y[0], com: y[1], pag: y[2] || "", valor: p.q * ajuste(t, y[1]) * y[3] });
      });
    });
    return l.sort(function (a, b) { return (a.pag || a.com) < (b.pag || b.com) ? 1 : -1; });
  };

  if (typeof module !== "undefined" && module.exports) module.exports = M; else raiz.EU_MOTOR = M;
})(this);
