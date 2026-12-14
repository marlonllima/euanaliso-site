/* Troca, na página inicial, os exemplos de Selic, dólar, inflação e Tesouro pelos dados de publicos.js (brapi.dev primeiro).
   O que não vier de fonte oficial continua como exemplo, e os avisos dizem isso. */
(function(){
  var P = window.PUBLICOS;
  if (!P || !P.selic || !P.dolar || !P.ipca || !P.tesouro) return;
  var $ = function(i){ return document.getElementById(i); };
  function n(v, c){ return v.toLocaleString("pt-BR", { minimumFractionDigits: c, maximumFractionDigits: c }); }
  function var_(v){ return '<span class="chg ' + (v >= 0 ? "pos" : "neg") + '">' + (v >= 0 ? "+" : "−") + n(Math.abs(v), 2) + "%</span>"; }
  var selic = n(P.selic.v, 2) + "%", dolar = "R$ " + n(P.dolar.v, 2);

  /* faixa que corre no alto */
  [].forEach.call(document.querySelectorAll("#tape > span"), function(s){
    var nome = s.querySelector("b");
    if (!nome) return;
    if (nome.textContent === "Selic") s.innerHTML = "<b>Selic</b>" + selic + " ";
    if (nome.textContent === "Dólar") s.innerHTML = "<b>Dólar</b>" + dolar + " " + var_(P.dolar.var);
  });

  /* quadros de moedas e de juros */
  var m = document.querySelector("#moedas .ln");
  if (m) m.innerHTML = "<span>Dólar <small>" + P.dolar.data.slice(0, 5) + "</small></span><span>" + dolar + " &nbsp;" + var_(P.dolar.var) + "</span>";
  var j = [["Selic", selic + " a.a."]];
  if (P.cdi) j.push(["CDI", n(P.cdi.v, 2) + "% a.a."]);
  j.push(["IPCA de " + P.ipca.ref, n(P.ipca.mes, 2) + "%"], ["IPCA em 12 meses", n(P.ipca.doze, 2) + "%"]);
  if ($("juros")) $("juros").innerHTML = j.map(function(x){ return '<div class="ln"><span>' + x[0] + "</span><span>" + x[1] + "</span></div>"; }).join("") +
    '<div class="ln"><a href="mercado-hoje.html">Ver Selic e Tesouro →</a></div>';

  /* Tesouro Direto */
  var T = P.tesouro, linhas = [["Tesouro Selic", "2031", "Selic + "], ["Tesouro Prefixado", "2032", ""], ["Tesouro IPCA+", "2035", "IPCA + "],
    ["Tesouro IPCA+", "2045", "IPCA + "], ["Tesouro Renda+ Aposentadoria Extra", "2049", "IPCA + "]].map(function(q){
      var t = T.titulos.filter(function(t){ return t.tipo === q[0] && t.venc.slice(6) === q[1]; })[0];
      return t ? "<tr><td><b>" + q[0].replace(" Aposentadoria Extra", "") + " " + q[1] + "</b></td><td>" + q[2] + n(t.compra, 2) + "%</td><td>R$ " + n(t.pu, 2) + "</td><td>" + t.venc + "</td></tr>" : "";
    }).join("");
  if (linhas && $("tesouro")) {
    $("tesouro").innerHTML = "<tr><th>Título</th><th>Taxa ao ano</th><th>Preço</th><th>Vencimento</th></tr>" + linhas;
    var h = $("tesouro").parentNode.querySelector("h3");
    if (h) h.innerHTML = '<span>Tesouro Direto</span><small><a href="mercado-hoje.html">real, ' + T.data + " →</a></small>";
  }

  /* bolinha "Selic" da animação */
  [].forEach.call(document.querySelectorAll("#fxIn .fx-chip.nota small"), function(s){
    if (s.parentNode.firstChild.textContent === "Selic") s.textContent = selic + " ao ano";
  });

  /* avisos: dizer o que é real (com a brapi carregada, quem avisa é a própria página) */
  if (window.BRAPI) return;
  function aviso(id, texto){ var el = $(id); el = el && el.closest("section").querySelector(".ex-aviso span"); if (el) el.textContent = texto; }
  aviso("juros", "Selic, dólar e inflação têm fonte e data. O restante é exemplo, não cotação real.");
  aviso("tesouro", "O Tesouro Direto tem fonte e data. O restante é exemplo, não cotação real.");
  var av = document.querySelector(".proto");
  if (av) av.innerHTML = "Site em construção · Selic, dólar, inflação e Tesouro são reais; o restante é <b>exemplo</b>";
  var rd = $("rodape");
  if (rd) rd.innerHTML = rd.innerHTML.replace("as cotações e os valores são exemplos", "Selic, dólar, inflação e Tesouro vêm da brapi.dev ou de fontes oficiais, o restante é exemplo");
  [].forEach.call(document.querySelectorAll("details p"), function(p){
    p.textContent = p.textContent.replace("Os que aparecem hoje são exemplos.", "Hoje, Selic, dólar, inflação e Tesouro já são reais; o restante é exemplo.");
  });
})();
