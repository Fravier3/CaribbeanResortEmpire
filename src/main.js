import { arrivals, next, pay, complete, guest, challenge, tasks } from "./jobs";
import "./game.css";
import { view } from "./view";
import {
  lots,
  pad,
  buy,
  tick,
  restore,
  opened,
  price,
  stars,
  wage,
  route,
  walkable,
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
  goal = 11,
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
  if (i !== arrivals && opened(s) < lots[i][5]) {
    toast("Primero abre " + lots[lots[i][5] - 1][0]);
    return;
  }
  target = i;
  action = kind;
  path = route(s, ...pad(i));
  ping(380);
}
function nearest() {
  if (Math.hypot(s.x - 3, s.z - 5) < 0.85) return arrivals;
  return lots.findIndex((_, i) => {
    const [x, z] = pad(i);
    return Math.hypot(x - s.x, z - s.z) < 0.86;
  });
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
    if (!staff && stars(s) === 55)
      modal(
        "¡Resort completo!",
        "<p>Conseguiste las 55 estrellas y terminaste las dos islas.</p><p>Huéspedes atendidos · " +
          s.served +
          "</p><small>Puedes seguir aceptando encargos.</small>",
      );
    world.build(i);
    burst(i);
    save();
    ping(880);
    toast(
      staff
        ? "¡Equipo contratado! +50 % por servicio"
        : lots[i][0] + " · Nivel " + s.sites[i].level,
    );
  } else toast("Atiende a otro huésped para ganar dinero.");
}
function visit(i, kind) {
  if (dialog.open) return;
  if (i === arrivals) {
    if (next(s) === arrivals) {
      s.escort = true;
      save();
      ping();
      toast(guest(s) + " te sigue");
    }
    return;
  }
  const b = s.sites[i];
  if (kind === "manage" && b.level) return detail(i);
  if (i !== next(s)) {
    if (!b.level) toast("Completa el encargo marcado antes de construir.");
    return;
  }
  if (!b.level || !s.escort) {
    purchase(i);
    return;
  }
  challenge(
    s,
    i,
    modal,
    () => {
      const result = complete(s, i);
      if (!result) return;
      save();
      close();
      ping(840);
      burst(i);
      haul = 1.7;
      toast("¡Servicio completo!  +" + money(result));
    },
    ping,
    save,
  );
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
      money(pay(s, i)) +
      " por servicio</p><p>" +
      (b.staff
        ? "Tu equipo añade un 50 % al pago base."
        : "Contrata ayuda para ganar un 50 % adicional del pago base.") +
      "</p>" +
      (b.level < 5
        ? '<button id="raise" class="cta">Subir nivel <span>' +
          money(price(i, b.level)) +
          "</span></button>"
        : "<p>Nivel máximo</p>") +
      (!b.staff
        ? '<button id="hire">Contratar <span>' +
          money(wage(i)) +
          "</span></button>"
        : "") +
      "<small>Saldo · " +
      money(s.money) +
      "</small>",
  );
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
              ? "Nivel " + b.level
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
    '<small>Puerto Rico · v2.0</small><p>Recibe a la persona de la maleta y acompáñala al destino marcado. Toca el botón amarillo para caminar o arrastra sobre la arena.</p><p>Completa el encargo para cobrar. Si aciertas a la primera, ganas un 25 % extra. Invierte en nuevos locales o usa el mapa para mejorarlos.</p><p>El dinero solo cambia cuando trabajas o inviertes. Consigue las 55 estrellas para completar el resort.</p><button id="sound">Sonido · ' +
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
  if (s.sites[near]?.level) detail(near);
};
function text(node, str) {
  if (node.textContent !== str) node.textContent = str;
}
const pointer = document.createElement("button");
pointer.className = "pin target cash";
$("#pins").append(pointer);
function updateUI() {
  goal = next(s);
  text($("strong"), money(s.money));
  text($("#rate"), s.served + (s.served === 1 ? " servicio" : " servicios"));
  text($("#rank span"), stars(s) + " / 55");
  const pickup = goal === arrivals,
    working = s.escort;
  const label = pickup
    ? "Recibe a " + guest(s)
    : working
      ? "Lleva a " + guest(s) + " a " + lots[goal][0]
      : (s.sites[goal].level ? "Mejorar " : "Construir ") + lots[goal][0];
  const title = pickup
    ? "PASO 1 DE 2   ·   " + lots[s.job][0].toUpperCase()
    : working
      ? "PASO 2 DE 2   ·   +" + money(pay(s, s.job))
      : "INVERSIÓN   ·   " + money(price(goal, s.sites[goal].level));
  text($("#goal small"), title);
  text($("#goal b"), target === goal ? "En camino…" : label);
  $("#manage").hidden =
    !s.sites[near]?.level || near === goal || innerWidth < 510;
  const [x, z] = pad(goal),
    [u, v] = world.project(x, pickup ? 2.1 : 0.4, z);
  let a = Math.max(75, Math.min(innerWidth - 75, u + (pickup ? 24 : 0))),
    y = Math.max(105, Math.min(innerHeight - 115, v - (pickup ? 83 : 55)));
  pointer.style.transform =
    "translate(" +
    Math.round(a) +
    "px," +
    Math.round(y) +
    "px) translate(-50%,-50%)";
  text(
    pointer,
    pickup
      ? "¡Hola! Soy " + guest(s)
      : working
        ? lots[goal][0]
        : money(price(goal, s.sites[goal].level)),
  );
  pointer.hidden = target === goal || dialog.open;
}
pointer.onclick = $("#goal").onclick = () => {
  if (goal !== target) go(goal);
};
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
    const i =
      Math.hypot(x - 3, z - 5) < 1.2
        ? arrivals
        : lots.findIndex(
            ([, a, b], j) =>
              j <= opened(s) &&
              Math.abs(a - x) < 2.35 &&
              z > b - 2.65 &&
              z < b + 2.88,
          );
    if (i >= 0) go(i, i === goal ? "visit" : "manage");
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
    const yaw = world.yaw;
    [dx, dz] = [
      dx * Math.cos(yaw) + dz * Math.sin(yaw),
      dz * Math.cos(yaw) - dx * Math.sin(yaw),
    ];
    const d = Math.max(1, Math.hypot(dx, dz));
    if (walkable(s, s.x + (dx * speed) / d, s.z)) s.x += (dx * speed) / d;
    if (walkable(s, s.x, s.z + (dz * speed) / d)) s.z += (dz * speed) / d;
  }
  const prev = near;
  near = nearest();
  if (!path.length && target >= 0) {
    if (target === near) visit(near, action);
    cancel();
  } else if (
    target < 0 &&
    near === goal &&
    near !== prev &&
    (dx || dz) &&
    (s.escort || goal === arrivals)
  )
    visit(near, "visit");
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
  world.frame(dt, walking, next(s), haul);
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
