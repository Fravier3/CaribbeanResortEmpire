import { opened, lots, price } from "./economy.js";
export const arrivals = 11;
export const names = [
  "Luna",
  "Mateo",
  "Sofía",
  "Diego",
  "Valeria",
  "Leo",
  "Camila",
];
export const tasks = [
  "Entrega la llave",
  "Prepara la bebida",
  "Limpia la piscina",
  "Sirve el pedido",
  "Entrega la llave",
  "Carga combustible",
  "Prepara el spa",
  "Atraca el yate",
  "Baja la barrera",
  "Mezcla el batido",
  "Entrega la llave",
];
export const guest = (s) => names[s.served % names.length];
export function next(s) {
  const n = opened(s);
  const i = n < lots.length ? n : s.sites.findIndex((b) => b.level < 5);
  if (
    !s.escort &&
    s.turn > 0 &&
    i >= 0 &&
    s.money >= price(i, s.sites[i].level)
  )
    return i;
  return s.escort ? s.job : arrivals;
}
export function pay(s, i) {
  const b = s.sites[i];
  const base = Math.max(40, Math.round(lots[opened(s) - 1][3] * 0.94));
  return Math.round(base * (1 + 0.42 * (b.level - 1) + (b.staff ? 0.5 : 0)));
}
export function complete(s, i) {
  if (!s.escort || s.job !== i || !s.sites[i].level) return 0;
  const reward = pay(s, i) + (!s.missed ? Math.round(pay(s, i) * 0.25) : 0);
  s.money += reward;
  s.escort = false;
  s.missed = false;
  s.served++;
  s.turn++;
  const n = opened(s);
  s.job = s.turn % 2 === 1 ? Math.floor(Math.random() * n) : n - 1;
  return reward;
}
export function challenge(s, i, modal, done, ping, save) {
  const name = guest(s),
    task = tasks[i];
  const $ = (q) => document.querySelector(q);
  const open = (html) =>
    modal(
      task,
      '<div class="ticket"><small>' +
        name +
        " · " +
        lots[i][0] +
        "</small>" +
        html +
        '<p id="feedback"></p></div>',
    );
  const miss = (msg) => {
    s.missed = true;
    save();
    ping(110);
    $("#feedback").textContent = msg;
  };
  if ([0, 4, 10].includes(i)) {
    const code =
      (i === 0 ? 100 : i === 4 ? 200 : 300) + ((s.served * 7 + 2) % 4) + 1;
    const codes = [code - 1, code, code + 1].sort(() => Math.random() - 0.5);
    open(
      '<p>Busca la llave de la habitación <b id="code">' +
        code +
        '</b>.</p><div class="choices">' +
        codes
          .map(
            (c) =>
              '<button class="key"><svg viewBox="0 0 50 50" width="40" height="40" fill="none" stroke="#af5913" stroke-width="7"><circle cx="16" cy="16" r="10"/><path d="M23 23l20 20m-6-6 6-6m-13 0 6-6"/></svg>' +
              c +
              "</button>",
          )
          .join("") +
        "</div>",
    );
    document.querySelectorAll(".key").forEach(
      (btn, j) =>
        (btn.onclick = () => {
          if (codes[j] === code) done();
          else {
            btn.disabled = true;
            miss("Prueba con el número " + code + ".");
          }
        }),
    );
  } else if ([2, 6].includes(i)) {
    const dirt = i === 2 ? "🍂" : "🧺";
    open(
      "<p>Retira " +
        (i === 2 ? "las hojas del agua." : "las toallas usadas.") +
        '</p><div class="pool"></div>',
    );
    let count = 0;
    for (let j = 0; j < 6; j++) {
      const b = document.createElement("button");
      b.textContent = j === 2 || j === 4 ? "🌺" : dirt;
      b.style.transform = "translateY(" + (Math.random() * 14 - 7) + "px)";
      b.onclick = () => {
        if (b.textContent !== dirt) return miss("Deja las flores en su lugar.");
        b.disabled = true;
        b.style.visibility = "hidden";
        ping(400 + 80 * count);
        if (++count === 4) done();
      };
      $(".pool").append(b);
    }
  } else if ([5, 7, 8].includes(i)) {
    open(
      '<p>Detén la aguja en la zona verde.</p><div class="gauge"><div></div></div><button id="brake">Detener</button>',
    );
    const marker = $(".gauge div");
    $("#brake").onclick = () => {
      const rect = $(".gauge").getBoundingClientRect(),
        pos =
          (marker.getBoundingClientRect().left + 4 - rect.left) / rect.width;
      if (pos >= 0.35 && pos <= 0.65) done();
      else miss("¡Casi! Espera a que llegue al centro.");
    };
  } else {
    const all =
      i === 3 ? ["🥗", "🌮", "🍕", "🍤", "🍍"] : ["🥥", "🍍", "🍓", "🥭", "🧊"];
    const order = all
      .slice()
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    open(
      '<p>Toca en este orden</p><div id="recipe">' +
        order.join(" → ") +
        '</div><div class="choices">' +
        all.map((a) => "<button>" + a + "</button>").join("") +
        "</div>",
    );
    let n = 0;
    document.querySelectorAll(".choices button").forEach(
      (b) =>
        (b.onclick = () => {
          if (b.textContent !== order[n]) return miss("Ahora toca " + order[n]);
          b.disabled = true;
          ping(440 + 120 * n);
          if (++n === 3) done();
          else $("#recipe").textContent = order.slice(n).join(" → ");
        }),
    );
  }
  if (!s.missed)
    $("#feedback").textContent = "Sin errores ganas un 25 % de propina.";
}
