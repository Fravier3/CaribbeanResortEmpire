import test from "node:test";
import assert from "node:assert/strict";
import {
  fresh,
  lots,
  walkable,
  buy,
  route,
  collect,
  tick,
  restore,
  pad,
  stars,
  income,
} from "../src/economy.js";
test("Economía inicial, compras y protección de saldo", () => {
  let s = fresh();
  assert.equal(buy(s, 1), false);
  assert.equal(collect(s, 0), 45);
  assert.equal(collect(s, 0), 0);
  assert.equal(buy(s, 1), true);
  assert.equal(s.money, 5);
  s.money = 1e8;
  assert.equal(buy(s, 6), false);
  assert.equal(buy(s, 1, true), true);
  assert.equal(buy(s, 1, true), false);
});
test("El paseo llega a todas las zonas y permite ganar", () => {
  let s = fresh();
  s.money = 1e9;
  for (let i = 0; i < lots.length; i++) {
    const [x, z] = pad(i),
      path = route(s, x, z);
    assert.deepEqual([path.at(-1).x, path.at(-1).z], [x, z], lots[i][0]);
    for (const step of path) assert.ok(walkable(s, step.x, step.z));
    s.x = x;
    s.z = z;
    while (s.sites[i].level < 5) assert.ok(buy(s, i));
    assert.equal(buy(s, i), false);
  }
  assert.equal(stars(s), 55);
});
test("Guardar, recuperar, limitar ganancias y rechazar datos dañados", () => {
  let s = fresh();
  s.sites[0].bank = 0;
  tick(s, 90000, true);
  assert.equal(s.sites[0].bank, 360);
  s.money = 100;
  buy(s, 0, true);
  const before = s.money;
  tick(s, 999999, true);
  assert.ok(Math.abs(s.money - before - 14400 * 0.12 * income(0, 1)) < 0.01);
  assert.deepEqual(restore(JSON.parse(JSON.stringify(s))), s);
  assert.equal(restore({ ...s, money: -1 }).money, 35);
});
