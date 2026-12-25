/* =========================================================
   Para que NadiApp abra rápido y también sin internet.
   - La página: primero la red; si tarda o falla, la guardada.
   - El código (carpeta app/): lo guardado, porque cada versión
     trae nombres nuevos.
   - contenido/ (lo que se edita a mano): primero la red.
   Todo lo demás (invite.html, Firebase, fotos…) no se toca.
   publicar.mjs llena la versión y la lista de archivos.
   ========================================================= */
const VERSION = "__VERSION__", ARCHIVOS = ["__ARCHIVOS__"];
const CAJA = "nadiapp-" + VERSION, BASE = new URL("./", self.location).pathname;

async function meter(c, u) {
  const ya = u.startsWith("./app/") ? await caches.match(new URL(u, self.location).href) : null; // lo que no cambió no se baja otra vez
  if (ya) return c.put(u, ya);
  const r = await fetch(u, { cache: "no-cache" });
  if (!r.ok) throw new Error(u);
  return c.put(u, r);
}
self.addEventListener("install", e => e.waitUntil(caches.open(CAJA).then(c => Promise.all(["./", ...ARCHIVOS].map(u => meter(c, u)))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("nadiapp-") && k !== CAJA).map(k => caches.delete(k)))).then(() => self.clients.claim())));

/** Primero la red. Si en 3.5 segundos no contesta y hay algo guardado, eso. */
async function red(req, clave, guardar) {
  const c = await caches.open(CAJA), viejo = await c.match(clave);
  const p = fetch(req).then(r => { if (guardar && r.ok) c.put(clave, r.clone()); return r; });
  if (!viejo) return p;
  const r = await Promise.race([p.catch(() => null), new Promise(ok => setTimeout(ok, 3500))]);
  return r && r.ok ? r : viejo;
}
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== self.location.origin || !u.pathname.startsWith(BASE)) return;
  const p = u.pathname.slice(BASE.length);
  if (r.mode === "navigate") { if (p === "" || p === "index.html") e.respondWith(red(r, BASE, false)); return; }
  if (p.startsWith("app/")) e.respondWith(caches.match(r, { ignoreSearch: true }).then(x => x || fetch(r)));
  else if (/^contenido\/[\w.-]+\.js$/.test(p)) e.respondWith(red(r, BASE + p, true));
});
