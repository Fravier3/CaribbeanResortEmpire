import "./game.css";
import { view } from "./view";
import {
  lots,
  pad,
  buy,
  collect,
  tick,
  restore,
  opened,
  price,
  rate,
  stars,
  wage,
  route,
  walkable,
  income,
} from "./economy";
const $ = (q) => document.querySelector(q),
  canvas = $("canvas"),
  dialog = $("dialog"),
  key = "carib.resort.v1";
const ownerKey = key + ".owner",
  owner = Date.now() + "-" + Math.random();
function activeOwner() {
  try {
    return localStorage.getItem(ownerKey) === owner;
  } catch {
    return true;
  }
}
let data,
  locked = false;
try {
  localStorage.setItem(ownerKey, owner);
  data = JSON.parse(localStorage.getItem(key));
} catch {}
const s = restore(data),
  money = (v) => "$" + Math.floor(v).toLocaleString("en-US");
let world;
try {
  world = view(canvas, s);
} catch (err) {
  $("h2").textContent = "Activa los gráficos 3D";
  $("article").textContent =
    "Abre el juego en Safari o Chrome con WebGL 2 disponible. Recarga al activar la aceleración gráfica.";
  $("#close").hidden = true;
  dialog.showModal();
  throw err;
}
let target = -1,
  path = [],
  keys = new Set(),
  stick = null,
  vel = null,
  haul = 0,
  anim,
  last = performance.now(),
  lastSave = 0,
  ctx,
  toastTimer,
  near = -1,
  action = null,
  goal = 0,
  focused = -1;
function toast(text) {
  $("#notice").textContent = text;
  $("#notice").style.opacity = 1;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ($("#notice").style.opacity = 0), 2450);
}
function ping(f = 600) {
  if (!s.sound) return;
  try {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    ctx.resume();
    const o = ctx.createOscillator(),
      v = ctx.createGain(),
      t = ctx.currentTime;
    o.frequency.value = f;
    o.frequency.exponentialRampToValueAtTime(f * 1.8, t + 0.105);
    v.gain.value = 0.07;
    v.gain.exponentialRampToValueAtTime(0.001, t + 0.19);
    o.connect(v).connect(ctx.destination);
    o.start();
    o.stop(t + 0.2);
  } catch {}
}
function save() {
  if (locked || !activeOwner()) return false;
  s.at = Date.now();
  try {
    localStorage.setItem(key, JSON.stringify(s));
    return true;
  } catch {
    return false;
  }
}
function resume() {
  const gap = (Date.now() - s.at) / 1000,
    v = tick(s, gap, true);
  if (gap > 30 && v >= 1) toast("Durante tu ausencia se generaron " + money(v));
  save();
}
resume();
function stop() {
  keys.clear();
  stick = vel = null;
  $("#stick").style.display = "none";
}
function cancel() {
  path = [];
  target = -1;
  action = null;
}
function go(i, kind = "visit") {
  dialog.close();
  stop();
  cancel();
  if (opened(s) < lots[i][5]) {
    toast("Primero abre " + lots[lots[i][5] - 1][0]);
    return;
  }
  target = i;
  action = kind;
  path = route(s, ...pad(i));
  ping(380);
}
function nearest() {
  return lots.findIndex((_, i) => {
    const [x, z] = pad(i);
    return Math.hypot(x - s.x, z - s.z) < 0.86;
  });
}
function cash(i) {
  const v = collect(s, i);
  if (v) {
    haul = 1.8;
    ping();
    toast("+" + money(v) + "  ·  " + lots[i][0]);
    save();
  }
}
function burst(i) {
  const [a, b] = pad(i),
    [x, y] = world.project(a, 1, b);
  for (let j = 0; j < 24; j++) {
    const dot = document.createElement("div");
    Object.assign(dot.style, {
      position: "absolute",
      pointerEvents: "none",
      left: x + "px",
      top: y + "px",
      width: "9px",
      height: "14px",
      borderRadius: "3px",
      background: ["#ffe34c", "#0ceb9a", "#ff704b", "#fff"][j % 4],
    });
    $("#pins").append(dot);
    const dx = 100 * Math.sin(j * 7.3),
      dy = -50 - 100 * Math.random();
    dot.animate(
      [
        { transform: "scale(.4)" },
        { transform: "translate(" + dx + "px," + dy + "px) rotate(180deg)" },
        {
          transform: "translate(" + dx * 1.5 + "px,45px) rotate(480deg)",
          opacity: 0,
        },
      ],
      { duration: 780, easing: "ease-out" },
    ).onfinish = () => dot.remove();
  }
}
function purchase(i, staff = false) {
  if (buy(s, i, staff)) {
    world.build(i);
    burst(i);
    save();
    ping(880);
    toast(
      staff
        ? "¡Cobro automático activado!"
        : lots[i][0] + " · Nivel " + s.sites[i].level,
    );
  } else toast("Falta dinero. Recoge los cobros verdes.");
}
function visit(i, kind) {
  const b = s.sites[i];
  if (!b.level) {
    purchase(i);
    return;
  }
  cash(i);
  if (kind === "staff") purchase(i, true);
  else if (kind === "level") purchase(i);
  else if (kind === "manage") detail(i);
}
function modal(title, html) {
  stop();
  cancel();
  $("h2").textContent = title;
  $("article").innerHTML = html;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
function close() {
  dialog.close();
  focused = -1;
}
$("#close").onclick = close;
dialog.onclose = () => {
  focused = -1;
  last = performance.now();
  updateUI();
  loop();
};
function detail(i) {
  const b = s.sites[i];
  modal(
    lots[i][0],
    "<p>Nivel " +
      b.level +
      " de 5 · " +
      money(income(i, b.level)) +
      "/s</p><p>" +
      (b.staff
        ? "El equipo cobra automáticamente."
        : "Pasa por el círculo verde para cobrar.") +
      "</p>" +
      (b.level < 5
        ? '<button class="cta" id="raise">Mejorar a ' +
          money(income(i, b.level + 1)) +
          "/s <span>" +
          money(price(i, b.level)) +
          "</span></button>"
        : "<p>¡Nivel máximo!</p>") +
      (!b.staff
        ? '<button id="hire">Contratar personal <span>' +
          money(wage(i)) +
          "</span></button>"
        : "") +
      "<small>Disponible · " +
      money(s.money) +
      "</small>",
  );
  focused = i;
  for (const [id, staff] of [
    ["#hire", true],
    ["#raise", false],
  ])
    if ($(id)) {
      $(id).disabled = s.money < (staff ? wage(i) : price(i, b.level));
      $(id).onclick = () => {
        close();
        purchase(i, staff);
      };
    }
}
function map() {
  const n = opened(s);
  modal(
    "Mi resort",
    "<small>" +
      n +
      " de " +
      lots.length +
      " zonas · " +
      stars(s) +
      " de 55 estrellas</small>" +
      lots
        .map(([name, , , cost, _, need], i) => {
          const b = s.sites[i];
          return (
            '<button class="row" ' +
            (need > n ? "disabled" : "") +
            ">" +
            name +
            "<span>" +
            (b.level
              ? b.staff
                ? "Auto · " + money(income(i, b.level)) + "/s"
                : money(b.bank)
              : need > n
                ? "Cerrado"
                : money(cost)) +
            "</span></button>"
          );
        })
        .join("") +
      "<small>Toca un negocio abierto para visitarlo y gestionarlo.</small>",
  );
  document
    .querySelectorAll(".row")
    .forEach((b, i) => (b.onclick = () => go(i, "manage")));
}
$("#map").onclick = $("#rank").onclick = map;
$("#settings").onclick = () => {
  modal(
    "Caribbean Resort Empire",
    '<small>Puerto Rico · v1.1</small><p>Arrastra para caminar o toca un destino. En computadora usa WASD o las flechas.</p><p>Pisa los círculos verdes para cobrar y los amarillos para construir. Toca Mejorar junto a un negocio para contratar personal o subir de nivel.</p><p>Las cajas guardan 90 segundos de ventas. Con personal, el dinero va directo a tu saldo. Fuera del juego produces al 12 % por hasta 4 horas.</p><button id="sound">Sonido · ' +
      (s.sound ? "Sí" : "No") +
      "</button><small>El progreso se guarda en este navegador.</small>",
  );
  $("#sound").onclick = () => {
    s.sound = !s.sound;
    $("#sound").textContent = "Sonido · " + (s.sound ? "Sí" : "No");
    ping();
    save();
  };
};
$("#zoom").onclick = () => {
  $("#zoom").textContent = world.zoom() === 1 ? "−" : "+";
};
$("#manage").onclick = () => {
  if (near >= 0) detail(near);
};
function pin(i) {
  const a = document.createElement("button");
  a.className = "pin";
  a.innerHTML = "<small>" + lots[i][0] + "</small><span></span>";
  a.onclick = () => go(i, near === i ? "manage" : "visit");
  $("#pins").append(a);
  return a;
}
const pins = lots.map((_, i) => pin(i));
function text(node, str) {
  if (node.textContent !== str) node.textContent = str;
}
function updateUI() {
  const n = opened(s);
  text($("strong"), money(s.money));
  text($("#rate"), "+" + money(rate(s)) + "/s");
  text($("#rank span"), stars(s) + " / 55");
  const aim = n < lots.length ? n : s.sites.findIndex((b) => b.level < 5);
  let best = -1;
  s.sites.forEach((b, i) => {
    if (b.bank >= 1 && (best < 0 || b.bank > s.sites[best].bank)) best = i;
  });
  const cost = aim < 0 ? 0 : price(aim, s.sites[aim].level),
    collecting = s.money < cost && best >= 0;
  goal = collecting ? best : aim;
  const order =
    goal < 0
      ? "¡Resort completo!"
      : collecting
        ? "Cobrar " + money(s.sites[goal].bank)
        : s.money < cost
          ? "Faltan " + money(cost - s.money)
          : (s.sites[goal].level ? "Mejorar " : "Construir ") + money(cost);
  text(
    $("#goal small"),
    goal < 0 ? "55 ESTRELLAS" : lots[goal][0].toUpperCase(),
  );
  text($("#goal b"), order);
  $("#manage").hidden = near < 0 || !s.sites[near].level;
  const seen = [];
  const orderPins = pins
    .map((_, i) => i)
    .sort(
      (a, b) =>
        (b === target ? 4 : b === goal ? 3 : b < n ? 2 : 0) -
        (a === target ? 4 : a === goal ? 3 : a < n ? 2 : 0),
    );
  for (const i of orderPins) {
    let pin = pins[i],
      b = s.sites[i],
      visible = i <= n;
    const [x, z] = pad(i),
      [u, v] = world.project(x, 0.2, z);
    let a = Math.round(u),
      y = Math.round(v - 58);
    if (
      a < 41 ||
      a > innerWidth - 41 ||
      y < 65 ||
      y > innerHeight - 65 ||
      seen.some(([x, y2]) => Math.abs(x - a) < 92 && Math.abs(y2 - y) < 49)
    )
      visible = false;
    pin.hidden = !visible;
    if (!visible) continue;
    seen.push([a, y]);
    pin.style.transform =
      "translate(" + a + "px," + y + "px) translate(-50%,-50%)";
    const cls =
      "pin " +
      (b.level ? "cash" : s.money >= lots[i][3] ? "available" : "locked") +
      (i === target ? " target" : "");
    if (pin.className !== cls) pin.className = cls;
    text(
      pin.lastChild,
      b.level
        ? b.staff
          ? "+" + money(income(i, b.level)) + "/s"
          : money(b.bank)
        : money(lots[i][3]),
    );
  }
}
$("#goal").onclick = () =>
  goal < 0
    ? map()
    : go(
        goal,
        s.sites[goal].level &&
          goal >= 0 &&
          opened(s) === lots.length &&
          s.money >= price(goal, s.sites[goal].level)
          ? "level"
          : "visit",
      );
canvas.onpointerdown = (e) => {
  if (!e.isPrimary) return;
  canvas.setPointerCapture(e.pointerId);
  stick = [e.clientX, e.clientY];
};
canvas.onpointermove = (e) => {
  if (!stick || !e.isPrimary) return;
  const x = e.clientX - stick[0],
    z = e.clientY - stick[1],
    d = Math.hypot(x, z);
  if (d < 6 && !vel) return;
  cancel();
  vel = [x / Math.max(31, d), z / Math.max(31, d)];
  Object.assign($("#stick").style, {
    display: "grid",
    left: stick[0] - 50 + "px",
    top: stick[1] - 50 + "px",
  });
  $("#stick div").style.transform =
    "translate(" + vel[0] * 34 + "px," + vel[1] * 34 + "px)";
};
canvas.onpointerup = (e) => {
  if (!e.isPrimary) return;
  if (stick && !vel) {
    const [x, z] = world.ground(...stick);
    const i = lots.findIndex(
      ([, a, b], j) =>
        j <= opened(s) &&
        Math.abs(a - x) < 2.35 &&
        z > b - 2.65 &&
        z < b + 2.88,
    );
    if (i >= 0) go(i, near === i ? "manage" : "visit");
    else {
      cancel();
      path = route(s, x, z);
    }
  }
  stop();
};
canvas.onpointercancel = stop;
window.onkeydown = (e) => {
  if (!dialog.open && /^(Arrow(Up|Down|Left|Right)|Key[WASD])$/.test(e.code)) {
    e.preventDefault();
    keys.add(e.code);
    cancel();
  }
};
window.onkeyup = (e) => keys.delete(e.code);
window.onblur = stop;
function step(dt) {
  const down = (a, b) => +(keys.has("Key" + a) || keys.has("Arrow" + b));
  let [dx, dz] = vel || [
    down("D", "Right") - down("A", "Left"),
    down("S", "Down") - down("W", "Up"),
  ];
  const speed = dt * 6;
  if (path.length) {
    const p = path[0];
    dx = p.x - s.x;
    dz = p.z - s.z;
    let d = Math.hypot(dx, dz);
    if (d <= speed) {
      s.x = p.x;
      s.z = p.z;
      path.shift();
    } else {
      s.x += (dx / d) * speed;
      s.z += (dz / d) * speed;
    }
  } else {
    const d = Math.max(1, Math.hypot(dx, dz));
    if (walkable(s, s.x + (dx * speed) / d, s.z)) s.x += (dx * speed) / d;
    if (walkable(s, s.x, s.z + (dz * speed) / d)) s.z += (dz * speed) / d;
  }
  const prev = near;
  near = nearest();
  if (!path.length && target >= 0) {
    if (target === near) visit(near, action);
    cancel();
  } else if (target < 0 && near >= 0 && near <= opened(s) && near !== prev)
    visit(near, "visit");
  else if (
    near >= 0 &&
    s.sites[near].bank >= income(near, s.sites[near].level) * 3 &&
    s.sites[near].level
  )
    cash(near);
  return dx || dz ? [dx, dz] : null;
}
function loop(now = performance.now()) {
  cancelAnimationFrame(anim);
  if (document.hidden || dialog.open || locked) return;
  const elapsed = Math.max(0, (now - last) / 1000),
    dt = Math.min(0.35, elapsed);
  last = now;
  haul -= dt;
  tick(s, elapsed);
  let walking = null;
  for (let left = dt; left > 0; left -= 0.025)
    walking = step(Math.min(left, 0.025)) || walking;
  world.frame(dt, walking, target, haul);
  updateUI();
  if (now - lastSave > 2500) {
    save();
    lastSave = now;
  }
  anim = requestAnimationFrame(loop);
}
let reg,
  pending = false;
function refresh() {
  if (
    !locked &&
    pending &&
    !document.hidden &&
    path.length === 0 &&
    !dialog.open &&
    !stick &&
    !keys.size &&
    target === -1 &&
    save()
  ) {
    location.reload();
    return;
  }
  reg?.update().catch(() => {});
}
function hide() {
  stop();
  save();
  cancelAnimationFrame(anim);
  ctx?.suspend();
}
window.onstorage = (e) => {
  if (e.key !== ownerKey || activeOwner() || locked) return;
  locked = true;
  stop();
  cancelAnimationFrame(anim);
  modal(
    "Otra pestaña activa",
    'Para evitar guardar dos partidas distintas, continúa en la otra pestaña o retoma aquí.<button id="retake">Retomar aquí</button>',
  );
  $("#retake").onclick = () => location.reload();
  $("#close").hidden = true;
  dialog.oncancel = (ev) => ev.preventDefault();
};
window.onpagehide = hide;
document.onvisibilitychange = () => {
  if (document.hidden) hide();
  else {
    resume();
    last = performance.now();
    refresh();
    loop();
  }
};
window.onpageshow = (e) => {
  if (e.persisted) {
    if (!activeOwner()) window.onstorage({ key: ownerKey });
    last = performance.now();
    refresh();
    loop();
  }
};
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  let controlled = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.oncontrollerchange = () => {
    if (controlled) {
      pending = true;
      refresh();
    }
    controlled = true;
  };
  navigator.serviceWorker
    .register("./sw.js", { updateViaCache: "none" })
    .then((r) => {
      reg = r;
      refresh();
    })
    .catch(() => {});
  window.addEventListener("online", refresh);
  setInterval(() => {
    if (!locked && pending && !document.hidden) refresh();
  }, 2000);
}
loop();
