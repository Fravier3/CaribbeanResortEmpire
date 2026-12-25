import { chromium } from "playwright";
import assert from "node:assert/strict";
import { fresh } from "./src/economy.js";
const local = process.env.BROWSER_PATH;
const browser = await chromium.launch({
  executablePath: local,
  args: process.env.SOFTWARE
    ? ["--disable-webgl"]
    : [
        "--use-gl=angle",
        "--use-angle=swiftshader",
        "--enable-unsafe-swiftshader",
      ],
});
try {
  const page = await browser.newPage({
    hasTouch: true,
    deviceScaleFactor: 0.6,
    viewport: { width: 390, height: 844 },
  });
  const errors = [];
  page.on("pageerror", (err) => {
    console.log(err);
    errors.push(err);
  });
  page.setDefaultTimeout(65000);
  const key = "carib.resort.v1";
  await page.goto("http://127.0.0.1:4179/CaribbeanResortEmpire/");
  await page.waitForSelector(".pin.cash");
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => 1));
  const act = async (label) => {
    await page.waitForFunction(
      (t) => document.querySelector("#goal b").textContent.startsWith(t),
      label,
    );
    await page.tap("#goal");
  };
  await act("Recibe");
  await act("Lleva");
  await page.waitForSelector("#code");
  const room = await page.textContent("#code");
  await page.getByRole("button", { name: room, exact: true }).tap();
  await act("Construir");
  await page.waitForSelector('#rank span:text-is("2 / 55")');
  console.log("Llegada, llave y construcción OK");
  await act("Recibe");
  await act("Lleva");
  await page.waitForSelector("#recipe");
  const choices = (await page.textContent("#recipe")).split(" → ");
  for (const x of choices)
    await page.getByRole("button", { name: x, exact: true }).tap();
  await page.waitForSelector('#rate:text-is("2 servicios")');
  console.log("Servicio del bar OK");
  await page.context().setOffline(true);
  await page.reload();
  await page.waitForFunction(
    () => document.querySelector("#rank span").textContent === "2 / 55",
  );
  await page.context().setOffline(false);
  console.log("Offline OK");
  const v = fresh();
  v.money = 1000000;
  for (const a of v.sites) a.level = 3;
  await page.addInitScript(
    ([key, v]) => localStorage.setItem(key, JSON.stringify(v)),
    [key, v],
  );
  await page.reload();
  await page.waitForSelector('#rank span:text-is("33 / 55")');
  await page.setViewportSize({ width: 820, height: 1024 });
  await page.tap("#map");
  await page.tap(".row:first-of-type");
  await page.waitForSelector("#hire");
  await page.tap("#hire");
  await page.waitForFunction(
    () => JSON.parse(localStorage.getItem("carib.resort.v1")).sites[0].staff,
  );
  console.log("Personal OK");
  await page.tap("#manage");
  await page.tap("#raise");
  await page.waitForSelector('#rank span:text-is("34 / 55")');
  await page.setViewportSize({ width: 844, height: 390 });
  await page.tap("#settings");
  await page.tap("#sound");
  await page.tap("#close");
  assert.equal(errors.length, 0);
  console.log("Mejora y ajustes OK");
} finally {
  await browser.close();
}
