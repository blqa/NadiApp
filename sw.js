/* =========================================================
   Para que NadiApp abra rápido y también sin internet.
   - La página: primero la red; si tarda o falla, la guardada.
   - El código (carpeta app/): lo guardado, porque cada versión
     trae nombres nuevos.
   - contenido/ (lo que se edita a mano): primero la red.
   Todo lo demás (invite.html, Firebase, fotos…) no se toca.
   publicar.mjs llena la versión y la lista de archivos.
   ========================================================= */
const VERSION = "1e46a7d0d3", ARCHIVOS = ["./app/Ajustes-BUwEzrDC.js","./app/Ajustes-DJNAoRYN.css","./app/Animos-C32xYafW.js","./app/Animos-CXqzGxuU.css","./app/Biblioteca-98SzGRW4.css","./app/Biblioteca-HgyHBaKd.js","./app/Buzon-CGFrORvK.css","./app/Buzon-CRVPpQ1S.js","./app/Canciones-B_3inMZD.js","./app/Canciones-DYXVkhqS.css","./app/Cartas-BVp9xYgN.js","./app/Cartas-C1BocG8W.css","./app/Codigo-Bnft2MF8.js","./app/Codigo-DA8fg7Q2.css","./app/Cumple-Co1b-heq.js","./app/Cumple-Df8VDso5.css","./app/Deseos-B6CLg-mS.css","./app/Deseos-DF2nDT5e.js","./app/Diario-Bklwafli.css","./app/Diario-DNncRkjW.js","./app/EnFlorero-B1kRW7Jc.css","./app/EnFlorero-R2Mi6aFz.js","./app/EstoAquello-B6uXxJxn.css","./app/EstoAquello-BX2AhPXa.js","./app/Frasco-yZqNgQqB.js","./app/Granjita-BAIgIQX1.js","./app/Granjita-C2hp-ytW.css","./app/Hijitos-DSTQp9eL.css","./app/Hijitos-pXxjnVWu.js","./app/Historia-LSlKizfn.js","./app/Historia-bnU_stE4.css","./app/Jugar-BDzgJEvr.css","./app/Jugar-TJ7jy8hl.js","./app/Lector-DN6RSbBG.css","./app/Lector-o6tRCcek.js","./app/Luna-nCALfYWG.js","./app/Mapa-CRPD7vpi.js","./app/Mapa-zYJroki0.css","./app/Match-DDcbJJhU.js","./app/Mini-6tOi6CgZ.js","./app/Mini-CsszkVVG.js","./app/NaDinero-CcsLhOZV.js","./app/Nosotros-B5XpN1_Y.css","./app/Nosotros-Da5_x7qB.js","./app/Numeros-Dqz5uS1k.css","./app/Numeros-rRTWuH29.js","./app/Patio-CtnztxBo.js","./app/Patio-Dj87v2OA.css","./app/Pelis-Ch7eCOJ4.js","./app/Personalidad-Be1MukC8.css","./app/Personalidad-DoAdxPnH.js","./app/Prado-CTmls43l.js","./app/Prado-DUI9PIAH.css","./app/Pregunta-CSTHDMTM.js","./app/Pregunta-DJpoVS6K.css","./app/Razones-ClRsGW_1.js","./app/Razones-lOd1qWi_.css","./app/Resumen-3sb_Ordf.css","./app/Resumen-BKN-fSBq.js","./app/Ruleta-Fwn_KQa3.js","./app/Ruleta-uPBByFM2.css","./app/Suenos-CCJsAzw8.css","./app/Suenos-DJhYdbL4.js","./app/Vales-B-QJQZG1.css","./app/Vales-QJACXNTS.js","./app/Yo-BnP2ZVtq.css","./app/Yo-DRAEV71h.js","./app/alegreya-latin-wght-italic-Ds_lMQrr.woff2","./app/alegreya-latin-wght-normal-DHpfxS28.woff2","./app/azar-B7TMXomD.js","./app/check-CsAAC3u_.js","./app/chevron-right-CC5sMSH6.js","./app/contenido-DM0S3FJR.js","./app/corre-P9GVEAtK.js","./app/createLucideIcon-CIjdtEJ7.js","./app/datos-DekIjy2h.js","./app/dentro-CoqbIY1_.css","./app/dentro-NIokIzjO.js","./app/dinero-BlYf78m0.css","./app/download-IK2T2feA.js","./app/eighth-notes-CdH8HBGI.js","./app/external-link-3HsrRn7s.js","./app/firebase-BYu7bvRA.js","./app/gift-C-J5HD0v.js","./app/icono-180.png","./app/icono-192.png","./app/icono-512.png","./app/icono.svg","./app/imagen-BclE-cJI.js","./app/index-BQctnGKu.js","./app/index-FhSwOjq_.css","./app/lock-DZpWzCa-.js","./app/luna-B2TEkhyr.js","./app/luna-qdSeQYcq.css","./app/mapa-3yXkQQW8.css","./app/mapa-Dxr6Vbhv.js","./app/motion-Dv8VeoUC.js","./app/nube-BO0HNAdd.js","./app/objetos-BjcGm3AU.js","./app/onest-latin-wght-normal-BQU5jOw5.woff2","./app/pause-bUc9Y2SI.js","./app/pc-BD2mEbbV.js","./app/pelis-CBA4oGq2.css","./app/pelis-D3hAj_WN.js","./app/pen-line-MORq8xf5.js","./app/pencil-7NUHW_R9.js","./app/plus-B4rD__oB.js","./app/react-C96bqq6F.js","./app/rolldown-runtime-BLXQ4ufn.js","./app/ruta-AmgWpx8J.js","./app/sansita-swashed-latin-wght-normal-TQOyHmYF.woff2","./app/search-zyBstDba.js","./app/settings-2-BL15EAC_.js","./app/sprout-DFXAkcxx.js","./app/textos-COx51k6r.js","./app/tiempo-BTeL9SDK.js","./app/trash-CXz7k5oj.js","./app/visto-Dp3oElju.js","./app/x-DXNNuHeP.js","./contenido/datos.js","./contenido/libros.js","./manifest.webmanifest"];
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
