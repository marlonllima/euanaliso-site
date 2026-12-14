/* Contas das calculadoras, num lugar só: a área interna (app/pg_ferramentas.js) e a página pública
   (calculadoras.html) usam este arquivo. Só matemática sobre o que a pessoa digita; o único número de
   fora é o CDI oficial, lido de publicos.js, e ela pode trocar.
   Uso: EU_CALC({ brl, num, pc, barras, faixas }) devolve { slug: { c: campos, f: conta } }. */
window.EU_CALC = function (H) {
  var meses = function (alvo, ini, ap, i) { var v = ini, n = 0; while (v < alvo && n < 1200) { v = v * (1 + i) + ap; n++; } return n >= 1200 ? null : n; };
  var prazo = function (n) { return n == null ? "mais de 100 anos" : n === 0 ? "já chegou" : Math.floor(n / 12) + " anos e " + (n % 12) + " meses"; };
  var mensal = function (ano) { return Math.pow(1 + ano / 100, 1 / 12) - 1; };
  var PB = window.PUBLICOS, cdi = PB && PB.cdi ? PB.cdi : null;
  var irRendaFixa = function (dias) { return dias <= 180 ? 22.5 : dias <= 360 ? 20 : dias <= 720 ? 17.5 : 15; };

  return {
    "primeiro-milhao": {
      c: [["ini", "Quanto você já tem (R$)", "10.000,00"], ["ap", "Aporte por mês (R$)", "1.000,00"], ["tx", "Rendimento ao ano (%)", "10,0"]],
      f: function (v) {
        var n = meses(1e6, v.ini, v.ap, mensal(v.tx));
        return { k: [["Tempo até R$ 1 milhão", prazo(n)], ["Do seu bolso", n == null ? "—" : H.brl(v.ini + v.ap * n)], ["De rendimento", n == null ? "—" : H.brl(Math.max(0, 1e6 - v.ini - v.ap * n))]] };
      }
    },
    "juros-compostos": {
      c: [["ini", "Valor inicial (R$)", "5.000,00"], ["ap", "Aporte por mês (R$)", "500,00"], ["tx", "Juros ao ano (%)", "10,0"], ["an", "Anos", "10"]],
      f: function (v) {
        var i = mensal(v.tx), t = v.ini, pts = [], an = Math.min(60, Math.max(1, Math.round(v.an)));
        for (var a = 1; a <= an; a++) { for (var m = 0; m < 12; m++) t = t * (1 + i) + v.ap; pts.push([String(a), t]); }
        var inv = v.ini + v.ap * 12 * an;
        return { k: [["Total no fim", H.brl(t)], ["Você colocou", H.brl(inv)], ["Juros", H.brl(t - inv)]],
          extra: H.barras(pts.filter(function (x, j) { return an <= 12 || (j + 1) % Math.ceil(an / 10) === 0 || j === an - 1; }), function (y) { return y >= 1e6 ? H.num(y / 1e6, 1) + " mi" : y >= 1000 ? H.num(y / 1000, 0) + " mil" : H.num(y, 0); }) };
      }
    },
    "cdb-lci": {
      c: [["v", "Quanto vai aplicar (R$)", "10.000,00"], ["dias", "Prazo (dias)", "720"], ["cdb", "CDB (% do CDI)", "110,0"], ["lci", "LCI ou LCA (% do CDI)", "92,0"],
        ["cdi", "CDI ao ano (%)", cdi ? cdi.v.toFixed(2).replace(".", ",") : "10,00"], ["irl", "Imposto da LCI ou LCA (%)", "0,0"]],
      f: function (v) {
        var dias = Math.round(v.dias), du = Math.round(dias * 252 / 365), dia = Math.pow(1 + v.cdi / 100, 1 / 252) - 1;
        if (!(du > 0 && dia > 0 && v.v > 0)) return { k: [["CDB no fim", "—"], ["LCI ou LCA no fim", "—"], ["CDB que empata", "—"]], nota: "Informe valor, prazo e CDI." };
        var bruto = function (p) { return Math.pow(1 + dia * p / 100, du) - 1; };
        var ir = irRendaFixa(dias), gc = v.v * bruto(v.cdb) * (1 - ir / 100), gl = v.v * bruto(v.lci) * (1 - v.irl / 100), dif = gc - gl;
        var empata = (Math.pow(1 + gl / v.v / (1 - ir / 100), 1 / du) - 1) / dia * 100;
        var nota = Math.abs(dif) < 0.005 ? "As duas terminam com o mesmo valor. " : "Diferença no fim: " + H.brl(Math.abs(dif)) + " a favor " + (dif > 0 ? "do CDB" : "da LCI ou LCA") + ". ";
        nota += "A conta compara só o rendimento: data de resgate, emissor e cobertura do FGC também contam.";
        if (dias < 30) nota += " Resgate de CDB antes de 30 dias paga IOF, que não está na conta.";
        if (dias < 180) nota += " LCI e LCA têm prazo mínimo para resgate: confira o do título.";
        /* PL 6.155/2026: conferido em 14/12/2026. Atualizar esta frase quando sair a sanção ou o veto. */
        nota += " Mudança à vista: o Congresso aprovou em 11/12/2026 imposto de 5% sobre LCI e LCA emitidas a partir de 2027 (falta a sanção). As emitidas e pagas até 31/12/2026 seguem sem imposto. Para uma de 2027, digite 5,0 no campo do imposto.";
        if (cdi) nota += " O CDI começa no número oficial de " + cdi.data + " (" + cdi.fonte + ") e você pode trocar.";
        return { k: [["CDB no fim", H.brl(v.v + gc), "já sem " + H.pc(ir, 1) + " de imposto"], ["LCI ou LCA no fim", H.brl(v.v + gl), v.irl > 0 ? "já sem " + H.pc(v.irl, 1) + " de imposto" : "sem imposto"], ["CDB que empata", H.pc(empata, 1) + " do CDI", "com essa LCI ou LCA e esse prazo"]], nota: nota };
      }
    },
    "viver-de-renda": {
      c: [["renda", "Renda que quer por mês (R$)", "5.000,00"], ["tx", "Rendimento acima da inflação, ao ano (%)", "5,0"], ["tem", "Quanto você já tem (R$)", "50.000,00"], ["ap", "Aporte por mês (R$)", "1.500,00"]],
      f: function (v) {
        var i = mensal(v.tx), alvo = i > 0 ? v.renda / i : null;
        if (alvo == null) return { k: [["Patrimônio necessário", "—"], ["Falta juntar", "—"], ["Tempo para chegar", "—"]], nota: "Informe um rendimento acima de zero." };
        var falta = Math.max(0, alvo - v.tem), n = meses(alvo, v.tem, v.ap, i);
        return { k: [["Patrimônio necessário", H.brl(alvo), "para essa renda sem gastar o principal"], ["Falta juntar", H.brl(falta)], ["Tempo para chegar", prazo(n)]],
          extra: H.faixas([["Alcançado", alvo ? Math.min(100, v.tem / alvo * 100) : 0]]),
          nota: "Tudo em dinheiro de hoje: o rendimento que você informa é o que passa da inflação. A conta não considera imposto." };
      }
    },
    "reserva-emergencia": {
      c: [["g", "Gasto por mês (R$)", "4.000,00"], ["m", "Meses que quer cobrir", "6"], ["tem", "Já guardado (R$)", "5.000,00"], ["ap", "Quanto guarda por mês (R$)", "800,00"]],
      f: function (v) {
        var alvo = v.g * v.m, falta = Math.max(0, alvo - v.tem);
        return { k: [["Reserva ideal", H.brl(alvo)], ["Falta", H.brl(falta)], ["Tempo para completar", falta === 0 ? "já completa" : v.ap > 0 ? Math.ceil(falta / v.ap) + " meses" : "—"]], extra: H.faixas([["Pronta", alvo ? Math.min(100, v.tem / alvo * 100) : 0]]) };
      }
    },
    "dividendos": {
      c: [["ac", "Em ações (R$)", "50.000,00"], ["dya", "DY das ações (%)", "7,0"], ["fi", "Em FIIs (R$)", "30.000,00"], ["dyf", "DY dos FIIs (%)", "10,0"]],
      f: function (v) {
        var a = v.ac * v.dya / 100 + v.fi * v.dyf / 100;
        return { k: [["Renda média por mês", H.brl(a / 12)], ["Em 12 meses", H.brl(a)], ["Sobre o total", H.pc((v.ac + v.fi) ? a / (v.ac + v.fi) * 100 : 0)]] };
      }
    },
    "imposto-de-renda": {
      c: [["v", "Total vendido no mês (R$)", "30.000,00"], ["l", "Lucro em ações (R$)", "2.000,00"], ["f", "Lucro em FIIs (R$)", "500,00"], ["dt", "Lucro em day trade (R$)", "0,00"]],
      f: function (v) {
        var a = v.v > 20000 ? Math.max(0, v.l) * 0.15 : 0, f = Math.max(0, v.f) * 0.2, d = Math.max(0, v.dt) * 0.2;
        return { k: [["Ações (15%)", H.brl(a)], ["FIIs (20%)", H.brl(f)], ["Day trade (20%)", H.brl(d)], ["Total do mês", H.brl(a + f + d)]],
          nota: (v.v <= 20000 ? "Vendas de ações até R$ 20.000,00 no mês: o lucro em operação comum é isento. " : "") + "Regras gerais, sem compensar prejuízos nem descontar o imposto retido. Confira a lei vigente." };
      }
    },
    "preco-teto": {
      c: [["d", "Dividendos por ação em 12 meses (R$)", "4,72"], ["y", "Retorno que você quer (%)", "6,0"], ["lpa", "Lucro por ação (R$)", "7,47"], ["vpa", "Patrimônio por ação (R$)", "34,64"]],
      f: function (v) {
        return { k: [["Conta de Bazin", v.y > 0 ? H.brl(v.d / (v.y / 100)) : "—", "dividendos ÷ retorno"], ["Conta de Graham", v.lpa > 0 && v.vpa > 0 ? H.brl(Math.sqrt(22.5 * v.lpa * v.vpa)) : "—", "raiz de 22,5 × LPA × VPA"]], nota: "Fórmulas públicas com os números que você digitou. Não são preço-alvo nem recomendação." };
      }
    }
  };
};
