/* Opções na página da ação e do ETF (opcoes_coletar.py): próximos vencimentos mensais, call de um lado, put do outro e o
   strike no meio. opcoes/<CÓDIGO>.js vem junto com os outros arquivos do ativo. */
(function () {
  var L = window.EU_OPCOES_LISTA, K = window.EU_KIT, AT = window.EU_ATIVOS, tem = {}, veio = {};
  var O = window.EU_OPCOES_UI = { cartao: function () { return ""; } };
  if (!L || !K || !AT) return;
  L.tem.split(" ").forEach(function (t) { tem[t] = 1; });
  window.EU_OPCOES = function (t, l) { veio[t] = l; };
  var MES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  var nomeV = function (v) { return +v.slice(8) + "/" + MES[+v.slice(5, 7) - 1] + (v.slice(0, 4) === String(new Date().getFullYear()) ? "" : "/" + v.slice(2, 4)); };
  var mil = function (v) { return v >= 1e6 ? K.num(v / 1e6, 1) + " mi" : v >= 1e3 ? K.num(v / 1e3, 0) + " mil" : String(v); };
  var hoje = function () { var d = new Date(); return d.getFullYear() + "-" + K.dois(d.getMonth() + 1) + "-" + K.dois(d.getDate()); };

  var PERTO = 7; /* strikes de cada lado antes do "Mostrar tudo" */
  function tabela(x, linhas, tudo) {
    var n = window.innerWidth <= 760 ? 2 : 3; /* no celular o código some da tabela (padrao.css) */
    var corte = 0; while (corte < linhas.length && linhas[corte][0] < x.p) corte++;
    var total = linhas.length; if (!tudo) { linhas = linhas.slice(Math.max(0, corte - PERTO), corte + PERTO); corte = Math.min(corte, PERTO); }
    var lado = function (s, dentro) {
      var c = dentro ? ' class="op-d"' : "";
      return s ? ['<td' + c + '><span class="op-c">' + s[0] + '</span></td>', '<td' + c + '>' + mil(s[3]) + '</td>', '<td' + c + '><b>' + K.num(s[1]) + '</b></td>'] : ['<td' + c + '></td>', '<td' + c + '></td>', '<td' + c + '>—</td>'];
    };
    var preco = '<tr class="op-p"><td colspan="' + (2 * n + 1) + '"><span>' + x.t + ' a ' + K.brl(x.p) + '</span></td></tr>';
    var tr = linhas.map(function (l, i) { return (i === corte ? preco : "") + '<tr>' + lado(l[1], i < corte).join("") + '<th scope="row">' + K.num(l[0]) + '</th>' + lado(l[2], i >= corte).reverse().join("") + '</tr>'; }).join("") + (corte === linhas.length ? preco : "");
    return '<div class="tw"><table class="tb op"><thead><tr><th colspan="' + n + '" scope="colgroup">Call (compra)</th><th></th><th colspan="' + n + '" scope="colgroup">Put (venda)</th></tr><tr><th>Código</th><th>Em aberto</th><th>Prêmio</th><th>Strike</th><th>Prêmio</th><th>Em aberto</th><th>Código</th></tr></thead><tbody>' + tr + '</tbody></table></div>' + (total > 2 * PERTO ? '<div class="pe"><button type="button" class="btn o sm" data-tudo>' + (tudo ? "Mostrar menos" : "Mostrar tudo (" + total + ")") + '</button></div>' : "");
  }
  O.cartao = function (x, idc) {
    var h = hoje(), l = (veio[x.t] || []).filter(function (v) { return v[0] >= h; });
    if (!l.length) return "";
    var id = K.id("op"), nomes = l.map(function (v) { return nomeV(v[0]); }), tudo = false;
    /* vencimento da própria semana quase não tem mais prazo: abre no seguinte */
    var i0 = l.length > 1 && (new Date(l[0][0] + "T12:00") - Date.now()) / 864e5 < 5 ? 1 : 0, i = i0;
    K.depois(function (m) {
      var cx = m.querySelector("#" + id), bts = m.querySelector("#" + id + "p"); if (!cx) return;
      if (bts) bts.onclick = function (e) { var b = e.target.closest("button"); if (!b) return; K.marcar(bts, b); i = nomes.indexOf(b.getAttribute("data-v")); cx.innerHTML = tabela(x, l[i][1], tudo); };
      cx.onclick = function (e) { if (!e.target.closest("[data-tudo]")) return; tudo = !tudo; cx.innerHTML = tabela(x, l[i][1], tudo); };
    });
    return K.card("Opções", '<div id="' + id + '">' + tabela(x, l[i0][1]) + '</div><p class="aviso">Prêmio do último fechamento, por ação. Em verde, as opções dentro do dinheiro.</p>', K.botoes(id + "p", nomes, nomes[i0]), idc);
  };

  var precisa0 = AT.precisa, garantir0 = AT.garantir;
  AT.precisa = function (path, q) {
    var l = precisa0(path, q), s = path.split("/"), x = s.length === 2 && (s[0] === "acoes" || s[0] === "etfs") && K.achar(s[0], s[1]);
    return x && !x.fora && tem[x.t] && !veio[x.t] ? l.concat([{ opc: x.t }]) : l;
  };
  AT.garantir = function (l, fim) {
    var os = l.filter(function (x) { return x && x.opc; }), n = os.length + 1, um = function () { if (!--n) fim(); };
    os.forEach(function (o) {
      var s = document.createElement("script");
      s.src = ((window.EU_CFG || {}).base || "../") + "opcoes/" + o.opc + ".js?d=" + L.lote;
      s.onload = s.onerror = function () { s.remove(); veio[o.opc] = veio[o.opc] || []; um(); };
      document.head.appendChild(s);
    });
    garantir0(l.filter(function (x) { return !(x && x.opc); }), um);
  };
})();
