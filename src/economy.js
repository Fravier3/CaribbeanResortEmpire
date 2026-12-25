// Nombre, centro X/Z, inversión, ingreso por segundo, aperturas necesarias.
export const lots = [
  ["Cabaña", -3.5, 0, 40, 4, 0],
  ["Bar de cocos", 3.5, 0, 75, 7, 1],
  ["Piscina", 0, -6, 220, 15, 2],
  ["Restaurante", 7, -5.5, 520, 32, 3],
  ["Hotel Sol", -7, -5.5, 1200, 65, 4],
  ["Motos de agua", 9.5, 3, 2800, 140, 5],
  ["Spa tropical", -9.5, 3, 6200, 290, 6],
  ["Muelle VIP", 0, 7, 14500, 610, 7],
  ["Puente", 0, -11, 31000, 800, 8],
  ["Club de playa", -3, -18, 75000, 2400, 9],
  ["Gran hotel", 3, -18, 160000, 5500, 10],
];
export const price = (i, l) => Math.round(lots[i][3] * [1, 1.6, 4, 9, 20][l]);
export const income = (i, l) =>
  Math.round(lots[i][4] * [0, 1, 2, 3.8, 7, 12][l]);
export const wage = (i) => Math.ceil(lots[i][3] * 1.4);
export const fresh = () => ({
  money: 35,
  x: 0,
  z: 3,
  sound: true,
  at: Date.now(),
  time: 0,
  sites: lots.map((_, i) => ({
    level: i ? 0 : 1,
    bank: i ? 0 : 45,
    staff: false,
  })),
});
export const opened = (s) => s.sites.filter((b) => b.level).length;
export const stars = (s) => s.sites.reduce((a, b) => a + b.level, 0);
export const rate = (s) =>
  s.sites.reduce((a, b, i) => a + income(i, b.level), 0);
export function tick(s, dt, away = false) {
  dt = Math.min(Math.max(0, dt), away ? 14400 : 5);
  let total = 0;
  s.sites.forEach((b, i) => {
    if (!b.level) return;
    const r = income(i, b.level),
      value = r * dt * (away ? 0.12 : 1);
    if (b.staff) {
      s.money += value;
      total += value;
    } else {
      const gain = Math.min(r * 90 - b.bank, value);
      b.bank += gain;
      total += gain;
    }
  });
  if (!away) s.time += dt;
  return total;
}
export function buy(s, i, staff = false) {
  const b = s.sites[i];
  if (opened(s) < lots[i][5] || (staff ? !b.level || b.staff : b.level >= 5))
    return false;
  const cost = staff ? wage(i) : price(i, b.level);
  if (s.money < cost) return false;
  s.money -= cost;
  if (staff) b.staff = true;
  else b.level++;
  return true;
}
export function collect(s, i) {
  const b = s.sites[i],
    v = Math.floor(b.bank);
  b.bank -= v;
  s.money += v;
  return v;
}
export function restore(v) {
  if (
    !v ||
    !Array.isArray(v.sites) ||
    v.sites.length !== lots.length ||
    !v.sites[0]?.level ||
    ![v.money, v.x, v.z, v.time, v.at].every(Number.isFinite) ||
    v.money < 0 ||
    !v.sites.every(
      (b) =>
        b &&
        Number.isInteger(b.level) &&
        b.level >= 0 &&
        b.level <= 5 &&
        Number.isFinite(b.bank) &&
        b.bank >= 0,
    )
  )
    return fresh();
  return v;
}
export const pad = (i) => [lots[i][1], lots[i][2] + (i === 8 ? 2.5 : 2)];
export function walkable(s, x, z) {
  if (!(
    (x / 13.65) ** 2 + (z / 10.5) ** 2 < 1 ||
    (s.sites[8].level &&
      ((Math.abs(x) < 1.26 && z <= -9 && z >= -15) ||
        (x / 7) ** 2 + ((z + 18) / 4.5) ** 2 < 1))
  ))
    return false;
  return !lots.some(
    ([, a, b], i) =>
      i !== 8 && Math.abs(a - x) < 2.42 && Math.abs(b - z) < 1.64,
  );
}
// Shortest route across the sand and the bridge, in half-unit steps.
export function route(s, tx, tz) {
  const key = (x, z) => x * 200 + z;
  const q = [],
    seen = new Set();
  function push(x, z, parent) {
    const k = key(x, z);
    if (seen.has(k) || !walkable(s, x, z)) return;
    seen.add(k);
    q.push({ x, z, parent });
  }
  for (let dx = -1; dx <= 1; dx++)
    for (let dz = -1; dz <= 1; dz++)
      push(
        (Math.round(s.x * 2) + dx) / 2,
        (Math.round(s.z * 2) + dz) / 2,
        null,
      );
  let nearest = null,
    d = Infinity;
  for (let n = 0; n < q.length; n++) {
    let p = q[n],
      r = Math.hypot(p.x - tx, p.z - tz);
    if (r < d) {
      d = r;
      nearest = p;
    }
    if (!r) break;
    for (let dx = -0.5; dx <= 0.5; dx += 0.5)
      for (let dz = -0.5; dz <= 0.5; dz += 0.5)
        if (
          !(dx && dz) ||
          (walkable(s, p.x + dx, p.z) && walkable(s, p.x, p.z + dz))
        )
          push(p.x + dx, p.z + dz, p);
  }
  let path = [];
  for (let p = nearest; p; p = p.parent) path.unshift(p);
  return path;
}
