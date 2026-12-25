/* =========================================================
   Para que NadiApp abra rápido y también sin internet.
   - La página: primero la red; si tarda o falla, la guardada.
   - El código (carpeta app/): lo guardado, porque cada versión
     trae nombres nuevos.
   - contenido/ (lo que se edita a mano): primero la red.
   Todo lo demás (invite.html, Firebase, fotos…) no se toca.
   publicar.mjs llena la versión y la lista de archivos.
   ========================================================= */
const VERSION = "acca7047ff", ARCHIVOS = ["./app/Ajustes-C2vPcCKQ.css","./app/Ajustes-cFQFTScv.js","./app/Animos-CN3AUfX8.css","./app/Animos-JRznvytX.js","./app/Biblioteca-DGGJVMJs.js","./app/Biblioteca-DTsuzrPG.css","./app/Buzon-BKH_SePB.css","./app/Buzon-h8x9FXzQ.js","./app/Canciones-BlmAI3JY.js","./app/Canciones-C5GJZNrL.css","./app/Cartas-2Y1zIXjb.css","./app/Cartas-Q_equINy.js","./app/Codigo-BjplmLYY.css","./app/Codigo-Cg4v3wJt.js","./app/Cumple-BlVBEiTu.js","./app/Cumple-Bu7YGGME.css","./app/Deseos-D8RGwJkW.css","./app/Deseos-TiQyr_Ea.js","./app/Diario-B4PUorCG.css","./app/Diario-CxNogLhr.js","./app/EnFlorero-B1kRW7Jc.css","./app/EnFlorero-QOdJwNQG.js","./app/EstoAquello-CDkbfAVE.css","./app/EstoAquello-Dm6HsLDZ.js","./app/Frasco-yZqNgQqB.js","./app/Granjita-BlSROx2A.js","./app/Granjita-DiBlmBUP.css","./app/Hijitos-BpQl2DDl.css","./app/Hijitos-f7fxiP3T.js","./app/Historia-BfTCplb3.js","./app/Historia-CO4nNsDX.css","./app/Jugar-Cf9c0QBh.css","./app/Jugar-UFUdQPyi.js","./app/Lector-DCIuTAnv.js","./app/Lector-DD5c4w2g.css","./app/Luna-CK4aFBov.js","./app/Mapa-CJwsq8Ft.js","./app/Mapa-DOMNlZfS.css","./app/Match-DPYomxsC.js","./app/Mini-BMHwvi6w.js","./app/Mini-D6zvT18f.js","./app/NaDinero-BG82WvuR.js","./app/Nosotros-Bw5fGwrI.js","./app/Nosotros-DfQqMslV.css","./app/Numeros-B7oVqaRT.css","./app/Numeros-C8GcJSQN.js","./app/Patio-BbHb2WQV.js","./app/Patio-CF7RBN9a.css","./app/Pelis-DZ-AeZOn.js","./app/Pelis-tlZT1SGD.css","./app/Personalidad-BiFUEKg7.css","./app/Personalidad-njzA4LvX.js","./app/Prado-CLqZxipg.js","./app/Prado-s2lqBUDM.css","./app/Pregunta-CjrfTuYR.css","./app/Pregunta-Dlk17Qk5.js","./app/Razones-C0I9RQY6.js","./app/Razones-DUSj4OBn.css","./app/Resumen-8a61uRFJ.css","./app/Resumen-Blg5rs9A.js","./app/Ruleta-C0L04R7E.js","./app/Ruleta-D-Vy3-10.css","./app/Suenos-CYEqDkBZ.css","./app/Suenos-Dcd-hJp0.js","./app/Vales-B6IjQaU_.js","./app/Vales-CvBx1EHB.css","./app/Yo-BE_ZXbjH.js","./app/Yo-C5OuHO8n.css","./app/alegreya-latin-wght-italic-Ds_lMQrr.woff2","./app/alegreya-latin-wght-normal-DHpfxS28.woff2","./app/azar-B7TMXomD.js","./app/check-CsAAC3u_.js","./app/chevron-right-CC5sMSH6.js","./app/contenido-BBrzuJXk.js","./app/createLucideIcon-CIjdtEJ7.js","./app/datos-Cy-uJ5B7.js","./app/dentro-CM52Ev2d.js","./app/dentro-Ctl9WlhR.css","./app/dinero-CZ5Xc1lC.css","./app/download-IK2T2feA.js","./app/eighth-notes-CdH8HBGI.js","./app/external-link-3HsrRn7s.js","./app/firebase-BYu7bvRA.js","./app/gift-C-J5HD0v.js","./app/icono-180.png","./app/icono-192.png","./app/icono-512.png","./app/icono.svg","./app/imagen-uFKSlyz8.js","./app/index-C361iFFD.css","./app/index-C6k9EO2y.js","./app/lock-DZpWzCa-.js","./app/luna-COw7WXW9.js","./app/luna-CvR9DMhx.css","./app/mapa-BoBK9ZoD.js","./app/mapa-Dzhvafmp.css","./app/motion-Dv8VeoUC.js","./app/nube-BO0HNAdd.js","./app/objetos-BjcGm3AU.js","./app/onest-latin-wght-normal-BQU5jOw5.woff2","./app/pause-bUc9Y2SI.js","./app/pen-line-MORq8xf5.js","./app/pencil-7NUHW_R9.js","./app/plus-B4rD__oB.js","./app/react-C96bqq6F.js","./app/rolldown-runtime-BLXQ4ufn.js","./app/ruta-Dak81sNo.js","./app/sansita-swashed-latin-wght-normal-TQOyHmYF.woff2","./app/search-zyBstDba.js","./app/settings-2-BL15EAC_.js","./app/sprout-DFXAkcxx.js","./app/textos-COx51k6r.js","./app/tiempo-BTeL9SDK.js","./app/trash-CXz7k5oj.js","./app/visto-Dp3oElju.js","./app/x-DXNNuHeP.js","./contenido/datos.js","./contenido/libros.js","./manifest.webmanifest"];
const CAJA = "nadiapp-" + VERSION, BASE = new URL("./", self.location).pathname;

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
  if (p.startsWith("app/")) e.respondWith(caches.match(r, { ignoreSearch: true }).then(x => x || fetch(r).then(n => {
    if (n.ok) { const copia = n.clone(); e.waitUntil(caches.open(CAJA).then(c => c.put(BASE + p, copia))); }
    return n;
  })));
  else if (/^contenido\/[\w.-]+\.js$/.test(p)) e.respondWith(red(r, BASE + p, true));
});
