import { chromium } from "playwright";
import fs from "node:fs";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.BROWSER_PATH,
  args: [
    "--use-gl=angle",
    "--use-angle=swiftshader",
    "--enable-unsafe-swiftshader",
  ],
});
const file = "dist/sw.js",
  sw = fs.readFileSync(file, "utf8");
try {
  const ctx = await browser.newContext({
    viewport: { width: 375, height: 725 },
    deviceScaleFactor: 0.5,
  });
  const a = await ctx.newPage(),
    b = await ctx.newPage();
  for (const p of [a, b]) {
    p.setDefaultTimeout(60000);
    await p.goto("http://127.0.0.1:4179/CaribbeanResortEmpire/");
    await p.waitForFunction(() => !!navigator.serviceWorker.controller);
  }
  await a.waitForSelector("#retake");
  await b.click("#settings");
  await b.click("#sound");
  await b.click("#close");
  for (const v of [sw.replace("cre-v1-", "cre-v2-"), sw]) {
    fs.writeFileSync(file, v);
    const reload = b.waitForEvent("load");
    await b.evaluate(async () => {
      await (await navigator.serviceWorker.ready).update();
    });
    await reload;
    await b.waitForSelector(".pin.cash");
    assert.equal(
      await b.evaluate(
        () => JSON.parse(localStorage.getItem("carib.resort.v1")).sound,
      ),
      false,
    );
  }
  console.log("Dos pestañas, actualización y reversión OK");
} finally {
  fs.writeFileSync(file, sw);
  await browser.close();
}
