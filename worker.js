import fs from "node:fs";
import { createHash } from "node:crypto";
const files = fs
  .readdirSync("dist", { recursive: true })
  .filter((f) => fs.statSync("dist/" + f).isFile() && f !== "sw.js");
const id = createHash("sha256");
for (const file of files) id.update(fs.readFileSync("dist/" + file));
fs.writeFileSync(
  "dist/sw.js",
  `
const key='cre-v1-'+ '${id.digest("hex").slice(0, 16)}',files=${JSON.stringify(files)}
self.oninstall=e=>e.waitUntil(caches.open(key).then(c=>c.addAll(files.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil((async()=>{await clients.claim();const old=(await caches.keys()).filter(k=>k.startsWith('cre-v1-')&&k!==key);await Promise.all(old.slice(0,-1).map(k=>caches.delete(k)))})())
self.onfetch=e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return
 e.respondWith(caches.open(key).then(c=>c.match(e.request.mode==='navigate'?'index.html':e.request,{ignoreVary:true})).then(r=>r||fetch(e.request)))
}
`,
);
