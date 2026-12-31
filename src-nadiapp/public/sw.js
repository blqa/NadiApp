/* =========================================================
   Para que NadiApp abra rápido y también sin internet.
   - La página: primero la red; si tarda o falla, la guardada.
   - El código (carpeta app/): lo guardado, porque cada versión
     trae nombres nuevos.
   - Los sonidos para dormir (app/*.mp3): se guardan la primera vez
     que se oyen, en su propia caja, para no bajarlos otra vez.
   - contenido/ (lo que se edita a mano): primero la red.
   Todo lo demás (invite.html, Firebase, fotos…) no se toca.
   Al final: qué hacer cuando llega un aviso (los manda avisos-cloudflare/).
   publicar.mjs llena la versión y la lista de archivos.
   ========================================================= */
const VERSION = "__VERSION__", ARCHIVOS = ["__ARCHIVOS__"], MP3 = ["__SONIDOS__"];
const CAJA = "nadiapp-" + VERSION, SONIDOS = "nadiapp-sonidos", BASE = new URL("./", self.location).pathname;

async function meter(c, u) {
  const ya = u.startsWith("./app/") ? await caches.match(new URL(u, self.location).href) : null; // lo que no cambió no se baja otra vez
  if (ya) return c.put(u, ya);
  return c.put(u, await bajar(u));
}
/** Si la red parpadea, lo intenta otras dos veces */
async function bajar(u) {
  for (let i = 1; ; i++) {
    try { const r = await fetch(u, { cache: i > 1 ? "reload" : "no-cache" }); if (r.ok) return r; throw new Error(u + ": " + r.status); }
    catch (e) { if (i === 3) throw e; await new Promise(ok => setTimeout(ok, 700 * i)); }
  }
}
/* Baja los archivos de seis en seis. Si alguno no se pudo, se guarda cuando se use;
   solo se cancela si falta lo indispensable: la página y su código principal. */
async function guardarTodo() {
  const c = await caches.open(CAJA), cola = ["./", ...ARCHIVOS], faltan = [];
  await Promise.all(Array.from({ length: 6 }, async () => { for (let u; (u = cola.shift()); ) await meter(c, u).catch(() => faltan.push(u)); }));
  if (faltan.some(u => u === "./" || u.startsWith("./app/index-"))) throw new Error("Faltó lo principal");
}
self.addEventListener("install", e => e.waitUntil(guardarTodo().then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("nadiapp-") && k !== CAJA && k !== SONIDOS).map(k => caches.delete(k)))).then(limpiarSonidos).then(() => self.clients.claim())));
/** Se quitan los sonidos que ya no usa esta versión */
async function limpiarSonidos() { const c = await caches.open(SONIDOS); await Promise.all((await c.keys()).filter(r => !MP3.some(m => r.url.endsWith(m.slice(1)))).map(r => c.delete(r))).catch(() => {}); }
async function sonido(e, r, p) {
  const c = await caches.open(SONIDOS), ya = await c.match(r, { ignoreSearch: true }); if (ya) return ya;
  const n = await fetch(r); if (n.status === 200) e.waitUntil(c.put(BASE + p, n.clone()).catch(() => {})); return n;
}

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
  if (r.mode === "navigate") { if (p === "" || p === "index.html") e.respondWith(red(r, BASE, false)); else if (p === "agenda2027/" || p === "agenda2027/index.html") e.respondWith(red(r, BASE + "agenda2027/", true)); return; }
  if (/^app\/[\w.-]+\.mp3$/.test(p)) e.respondWith(sonido(e, r, p));
  else if (p.startsWith("app/")) e.respondWith(caches.match(r, { ignoreSearch: true }).then(x => x || fetch(r).then(n => {
    if (n.ok) { const copia = n.clone(); e.waitUntil(caches.open(CAJA).then(c => c.put(BASE + p, copia))); }
    return n;
  })));
  else if (/^contenido\/[\w.-]+\.js$/.test(p)) e.respondWith(red(r, BASE + p, true));
});

/* ---------- Los avisos ---------- */
self.addEventListener("push", e => {
  let m = {}; try { m = e.data.json(); } catch { /* llegó vacío */ }
  const n = m.notification ?? {};
  e.waitUntil(Promise.all([
    self.registration.showNotification(n.title ?? "Hay algo nuevo en NadiApp", { body: n.body ?? "", lang: "es-MX", icon: BASE + "app/icono-192.png", badge: BASE + "app/insignia.png", tag: n.tag, renotify: !!n.tag, data: { r: n.data?.r ?? "hoy" } }),
    m.app_badge && self.navigator.setAppBadge ? self.navigator.setAppBadge(m.app_badge).catch(() => {}) : null,
  ]));
});
/** Al tocarlo se abre la app justo en lo que llegó. Si ya estaba abierta, se usa esa */
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const r = String(e.notification.data?.r ?? "hoy"), u = new URL(BASE + "#/" + r, self.location).href;
  e.waitUntil((async () => {
    const l = (await self.clients.matchAll({ type: "window", includeUncontrolled: true })).filter(c => { const p = new URL(c.url).pathname; return p === BASE || p === BASE + "index.html"; }), c = l.find(x => x.visibilityState === "visible") ?? l[0];
    if (!c) return self.clients.openWindow(u);
    c.postMessage({ ir: r }); try { await c.focus(); } catch { await self.clients.openWindow(u); }
  })());
});
