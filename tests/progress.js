import { complete, next, arrivals } from "../src/jobs.js";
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
  assert.equal(next(s), arrivals);
  s.escort = true;
  assert.equal(complete(s, 0), 50);
  assert.equal(complete(s, 0), 0);
  assert.equal(next(s), 1);
  assert.equal(collect(s, 0), 0);
  assert.equal(buy(s, 1), true);
  assert.equal(s.money, 10);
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
test("No se cobra sin trabajar y se conserva el saldo antiguo", () => {
  const s = fresh();
  s.sites[0].staff = true;
  tick(s, 9999);
  tick(s, 90000, true);
  assert.equal(s.money, 35);
  delete s.served;
  s.sites[0].bank = 47;
  assert.equal(restore(s).money, 82);
  assert.equal(restore(s).money, 82);
  assert.equal(restore({ ...s, money: -1 }).money, 35);
});
test("Se puede completar todo el resort con encargos", () => {
  let s = fresh();
  for (let j = 0; j < 800 && stars(s) < 55; j++) {
    const i = next(s);
    if (i === arrivals) {
      s.escort = true;
      assert.ok(complete(s, s.job) > 0);
    } else assert.ok(buy(s, i));
  }
  assert.equal(stars(s), 55);
});
