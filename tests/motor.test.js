/* Testes do motor da carteira. Rode: node --test tests/ */
const test = require("node:test"), assert = require("node:assert");
const M = require("../site/app/motor.js");
const G = { PETR4: "acoes", VALE3: "acoes", BOVA11: "comum", AAPL34: "comum", HGLG11: "fii", MXRF11: "fii", IMAB11: "fonte", KDIF11: "livre", AAPL: "ext", BTC: "cripto" };
const op = (data, op, t, q, pm, c, cart) => ({ data, op, t, q, pm, c: c || 0, cart: cart || "man" });
/* o site guarda o lançamento mais novo primeiro */
const ir = (l, o) => M.imposto(l.slice().reverse(), Object.assign({ grupo: t => G[t], hoje: "2026-12-17" }, o));
const mes = (r, k) => r.meses.find(m => m.ym === k);

test("ações: venda até R$ 20 mil no mês tem lucro isento", () => {
  const m = mes(ir([op("05/01/2026", "Compra", "PETR4", 1000, 10), op("10/03/2026", "Venda", "PETR4", 1000, 20)]), "2026-03");
  assert.equal(m.mes.vAcoes, 20000); assert.equal(m.isento, 10000); assert.equal(m.darf, 0); assert.equal(m.situacao, "isento");
});
test("ações: um centavo acima do limite tributa o lucro inteiro a 15%", () => {
  const m = mes(ir([op("05/01/2026", "Compra", "PETR4", 1000, 10), op("10/03/2026", "Venda", "PETR4", 1000, 20.00001)]), "2026-03");
  assert.equal(m.isento, 0); assert.equal(m.darf, 1500); assert.equal(m.vence, "2026-04-30"); assert.equal(m.situacao, "vencido");
});
test("custos entram na compra e saem da venda; preço médio ponderado", () => {
  const m = mes(ir([op("05/01/2026", "Compra", "PETR4", 1000, 20, 10), op("06/01/2026", "Compra", "PETR4", 1000, 30, 10), op("10/03/2026", "Venda", "PETR4", 1000, 35, 20)]), "2026-03");
  assert.equal(m.resultado, 9970); assert.equal(m.darf, 1495.5); /* médio 25,01; venda líquida 34,98 */
});
test("preço médio soma todas as corretoras", () => {
  const m = mes(ir([op("05/01/2026", "Compra", "PETR4", 1000, 20, 0, "a"), op("06/01/2026", "Compra", "PETR4", 1000, 30, 0, "b"), op("10/03/2026", "Venda", "PETR4", 1000, 35, 0, "a")]), "2026-03");
  assert.equal(m.resultado, 10000);
});
test("prejuízo de mês isento abate o lucro tributado seguinte, sem prazo", () => {
  const r = ir([op("05/01/2025", "Compra", "PETR4", 2000, 10), op("10/11/2025", "Venda", "PETR4", 1000, 8), op("10/03/2026", "Venda", "PETR4", 1000, 30)]);
  assert.equal(mes(r, "2025-11").situacao, "prejuizo"); assert.equal(mes(r, "2025-11").tipos.comum.saldo, 2000);
  assert.equal(mes(r, "2026-03").usado, 2000); assert.equal(mes(r, "2026-03").darf, 2700); assert.equal(r.saldo.comum, 0);
});
test("lucro isento não consome prejuízo acumulado", () => {
  const r = ir([op("05/01/2026", "Compra", "PETR4", 1000, 10), op("10/03/2026", "Venda", "PETR4", 1000, 15)], { pre: { comum: 700 } });
  assert.equal(r.saldo.comum, 700);
});
test("ETF e BDR não têm isenção, mas compensam com ações", () => {
  const r = ir([op("05/01/2026", "Compra", "BOVA11", 10, 100), op("05/01/2026", "Compra", "PETR4", 100, 30), op("10/03/2026", "Venda", "BOVA11", 10, 200), op("11/03/2026", "Venda", "PETR4", 100, 26)]);
  const m = mes(r, "2026-03"); assert.equal(m.tipos.comum.res, 600); assert.equal(m.darf, 90);
});
test("day trade: 20%, sem isenção, só compensa com day trade e não mexe no preço médio", () => {
  const r = ir([op("05/01/2026", "Compra", "PETR4", 100, 10), op("10/03/2026", "Compra", "PETR4", 100, 20), op("10/03/2026", "Venda", "PETR4", 100, 22)], { pre: { comum: 5000 } });
  const m = mes(r, "2026-03"); assert.equal(m.tipos.dt.res, 200); assert.equal(m.darf, 40); assert.equal(m.mes.vAcoes, 0); assert.equal(r.saldo.comum, 5000);
  assert.equal(M.posicoes([op("10/03/2026", "Venda", "PETR4", 100, 22), op("10/03/2026", "Compra", "PETR4", 100, 20), op("05/01/2026", "Compra", "PETR4", 100, 10)], null, t => G[t]).PETR4.custo, 1000);
});
test("day trade parcial: a sobra vendida sai do estoque pelo preço médio", () => {
  const m = mes(ir([op("05/01/2026", "Compra", "PETR4", 100, 10), op("10/03/2026", "Compra", "PETR4", 50, 20), op("10/03/2026", "Venda", "PETR4", 80, 22)]), "2026-03");
  assert.equal(m.tipos.dt.res, 100); assert.equal(m.mes.vAcoes, 660); assert.equal(m.mes.rAcoes, 360);
});
test("compra numa corretora e venda em outra no mesmo dia não é day trade", () => {
  const m = mes(ir([op("10/03/2026", "Compra", "PETR4", 100, 20, 0, "a"), op("10/03/2026", "Venda", "PETR4", 100, 22, 0, "b")]), "2026-03");
  assert.equal(m.mes.vDt, 0); assert.equal(m.mes.rAcoes, 200);
});
test("FII e Fiagro: 20%, sem isenção, só compensam entre si", () => {
  const r = ir([op("05/01/2026", "Compra", "HGLG11", 10, 150), op("05/01/2026", "Compra", "MXRF11", 100, 10), op("10/03/2026", "Venda", "MXRF11", 100, 9), op("10/04/2026", "Venda", "HGLG11", 10, 180)], { pre: { comum: 9000 } });
  const m = mes(r, "2026-04"); assert.equal(m.usado, 100); assert.equal(m.darf, 40); assert.equal(r.saldo.comum, 9000);
});
test("imposto abaixo de R$ 10,00 soma no mês seguinte", () => {
  const r = ir([op("05/01/2026", "Compra", "HGLG11", 2, 100), op("10/03/2026", "Venda", "HGLG11", 1, 130), op("10/04/2026", "Venda", "HGLG11", 1, 130)]);
  assert.equal(mes(r, "2026-03").situacao, "soma"); assert.equal(mes(r, "2026-03").darf, 0); assert.equal(mes(r, "2026-04").darf, 12); assert.equal(mes(r, "2026-04").veio, 6);
});
test("imposto retido na fonte abate e a sobra vale até dezembro", () => {
  const l = [op("05/01/2025", "Compra", "BOVA11", 30, 100), op("10/11/2025", "Venda", "BOVA11", 10, 200), op("10/12/2025", "Venda", "BOVA11", 10, 200), op("10/01/2026", "Venda", "BOVA11", 10, 200)];
  const r = ir(l, { ret: { "2025-11": 200 } });
  assert.equal(mes(r, "2025-11").darf, 0); assert.equal(mes(r, "2025-12").darf, 100); assert.equal(mes(r, "2026-01").darf, 150);
});
test("ETF de renda fixa e FI-Infra ficam fora da DARF", () => {
  const m = mes(ir([op("05/01/2026", "Compra", "IMAB11", 10, 100), op("05/01/2026", "Compra", "KDIF11", 10, 100), op("10/03/2026", "Venda", "IMAB11", 10, 200), op("10/03/2026", "Venda", "KDIF11", 10, 200)]), "2026-03");
  assert.equal(m.darf, 0); assert.equal(m.resultado, 0); assert.equal(m.vendas, 4000);
});
test("exterior: 15% por ano, com perda de um ano abatendo o seguinte", () => {
  const r = ir([op("05/01/2024", "Compra", "AAPL", 10, 1000), op("10/03/2025", "Venda", "AAPL", 5, 900), op("10/03/2026", "Venda", "AAPL", 5, 1300)]);
  assert.deepEqual(r.exterior.map(e => [e.ano, e.res, e.usado, e.imposto]), [["2025", -500, 0, 0], ["2026", 1500, 500, 150]]);
  assert.equal(mes(r, "2026-03") ? mes(r, "2026-03").darf : 0, 0);
});
test("cripto: isento até R$ 35 mil vendidos no mês, sem compensar prejuízo", () => {
  const base = op("05/01/2026", "Compra", "BTC", 1, 30000);
  assert.equal(mes(ir([base, op("10/03/2026", "Venda", "BTC", 1, 35000)]), "2026-03").darfCripto, 0);
  assert.equal(mes(ir([base, op("10/03/2026", "Venda", "BTC", 1, 40000)]), "2026-03").darfCripto, 1500);
});
test("desdobramento, grupamento e bonificação", () => {
  const p = l => M.posicoes(l.slice().reverse()).PETR4;
  assert.deepEqual([p([op("05/01/2026", "Compra", "PETR4", 100, 10), op("05/02/2026", "Desdobramento", "PETR4", 100, 0)])].map(x => [x.q, x.custo])[0], [200, 1000]);
  assert.deepEqual([p([op("05/01/2026", "Compra", "PETR4", 100, 10), op("05/02/2026", "Grupamento", "PETR4", 90, 0)])].map(x => [x.q, x.custo])[0], [10, 1000]);
  assert.deepEqual([p([op("05/01/2026", "Compra", "PETR4", 100, 10), op("05/02/2026", "Bonificação", "PETR4", 10, 5)])].map(x => [x.q, x.custo])[0], [110, 1050]);
});
test("vencimento é o último dia útil do mês seguinte", () => {
  assert.equal(M.vencimento("2026-04"), "2026-05-29"); assert.equal(M.vencimento("2026-09"), "2026-10-30"); assert.equal(M.vencimento("2024-02"), "2024-03-28"); /* 29/03/2024 foi sexta-feira santa */
  assert.equal(M.vencimento("2026-11"), "2026-12-30"); assert.equal(M.vencimento("2026-12"), "2027-01-29");
});
test("venda maior que a compra é apontada", () => {
  assert.deepEqual(ir([op("05/01/2026", "Compra", "PETR4", 100, 10), op("10/03/2026", "Venda", "PETR4", 150, 12)]).falta, ["PETR4"]);
});
test("data impossível não entra", () => { assert.equal(M.iso("31/02/2026"), ""); assert.equal(M.iso("5/2/2026"), "2026-02-05"); });
test("histórico: retorno ignora aporte, conta provento e atravessa desdobramento", () => {
  const dias = ["2026-01-05", "2026-01-06", "2026-01-07", "2026-01-08"], preco = { PETR4: [5, 5.5, 5.5, 6.05] }; /* já ajustado pelo desdobramento de 07/01 */
  const l = [op("05/01/2026", "Compra", "PETR4", 100, 10), op("07/01/2026", "Desdobramento", "PETR4", 100, 0), op("08/01/2026", "Compra", "PETR4", 100, 6.05)].reverse();
  const h = M.historico(l, { dias, preco: (t, i) => preco[t][i], prov: () => [["Dividendo", "2026-01-07", "2026-02-01", 0.55]] });
  assert.deepEqual(h.V.map(M.cent), [1000, 1100, 1100, 1815]); assert.deepEqual(h.inv.map(M.cent), [1000, 1000, 1000, 1605]);
  assert.deepEqual(h.ret.map(x => Math.round(x * 1e4) / 1e4), [0, 0.1, 0.1, Math.round((1815 / 1705 - 1) * 1e4) / 1e4]);
});
test("proventos: só de quem tinha o papel na data com, na quantidade daquele dia", () => {
  const l = [op("05/01/2026", "Compra", "PETR4", 100, 10), op("10/02/2026", "Venda", "PETR4", 60, 12)].reverse();
  const r = M.proventos(l, () => [["Dividendo", "2026-03-01", "2026-03-20", 1], ["Dividendo", "2026-02-01", "2026-02-20", 1], ["Dividendo", "2025-12-01", "2025-12-20", 1]]);
  assert.deepEqual(r.map(x => [x.com, x.valor]), [["2026-03-01", 40], ["2026-02-01", 100]]);
});
