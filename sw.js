/* =========================================================
   Para que NadiApp abra rápido y también sin internet.
   - La página: primero la red; si tarda o falla, la guardada.
   - El código (carpeta app/): lo guardado, porque cada versión
     trae nombres nuevos.
   - contenido/ (lo que se edita a mano): primero la red.
   Todo lo demás (invite.html, Firebase, fotos…) no se toca.
   publicar.mjs llena la versión y la lista de archivos.
   ========================================================= */
const VERSION = "544d441601", ARCHIVOS = ["./app/Ajustes-C2vPcCKQ.css","./app/Ajustes-CunF95Tl.js","./app/Animos-CN3AUfX8.css","./app/Animos-C_KnllVg.js","./app/Biblioteca-DTsuzrPG.css","./app/Biblioteca-ogMPnThX.js","./app/Buzon-BKH_SePB.css","./app/Buzon-COFCE1mK.js","./app/Canciones-C5GJZNrL.css","./app/Canciones-DQps8qLz.js","./app/Cartas-2Y1zIXjb.css","./app/Cartas-Ck-1sMGt.js","./app/Codigo-BjplmLYY.css","./app/Codigo-Cy8J0mGf.js","./app/Cumple-6Fkg8av1.js","./app/Cumple-Bu7YGGME.css","./app/Deseos-CuYPqFp-.css","./app/Deseos-DBI56Nln.js","./app/Diario-B4PUorCG.css","./app/Diario-Cpw_9rwo.js","./app/EnFlorero-B1kRW7Jc.css","./app/EnFlorero-CbVW4h_v.js","./app/EstoAquello-CDkbfAVE.css","./app/EstoAquello-CUCgv1C0.js","./app/Frasco-yZqNgQqB.js","./app/Granjita-Bq7GHy_p.js","./app/Granjita-DiBlmBUP.css","./app/Hijitos-BpQl2DDl.css","./app/Hijitos-Dpp5I8le.js","./app/Historia-CO4nNsDX.css","./app/Historia-CfEyFVKp.js","./app/Jugar-Cf9c0QBh.css","./app/Jugar-SA-CcESx.js","./app/Lector-DD5c4w2g.css","./app/Lector-DocFWeWo.js","./app/Luna-DZMJTN8a.js","./app/Mapa-DOMNlZfS.css","./app/Mapa-j2PJ6bnV.js","./app/Match-CFIq1w2y.js","./app/Mini-C1YieJ61.js","./app/Mini-D9yGe4lD.js","./app/NaDinero-DZcRR6vJ.js","./app/Nosotros-DcL7BX1L.js","./app/Nosotros-DfQqMslV.css","./app/Numeros-B7oVqaRT.css","./app/Numeros-BGwfKvgo.js","./app/Patio-BtsIFuff.js","./app/Patio-CF7RBN9a.css","./app/Pelis-6bbIOAAL.js","./app/Pelis-tlZT1SGD.css","./app/Personalidad-BiFUEKg7.css","./app/Personalidad-DbZhi5j7.js","./app/Prado-CDTnLT5J.js","./app/Prado-s2lqBUDM.css","./app/Pregunta-CjrfTuYR.css","./app/Pregunta-D_0tVcaN.js","./app/Razones-BeR9_TAK.js","./app/Razones-DUSj4OBn.css","./app/Resumen-8a61uRFJ.css","./app/Resumen-Bz3E7HA3.js","./app/Ruleta-BX1ZlMXk.js","./app/Ruleta-D-Vy3-10.css","./app/Suenos-CYEqDkBZ.css","./app/Suenos-KZ8tl8X3.js","./app/Vales-CvBx1EHB.css","./app/Vales-Cwjak4Vd.js","./app/Yo-C5OuHO8n.css","./app/Yo-DKyJBGen.js","./app/alegreya-latin-wght-italic-Ds_lMQrr.woff2","./app/alegreya-latin-wght-normal-DHpfxS28.woff2","./app/azar-B7TMXomD.js","./app/check-CsAAC3u_.js","./app/chevron-right-CC5sMSH6.js","./app/contenido-BBrzuJXk.js","./app/createLucideIcon-CIjdtEJ7.js","./app/datos-DZWqtJKP.js","./app/dentro-CM52Ev2d.js","./app/dentro-Ctl9WlhR.css","./app/dinero-CZ5Xc1lC.css","./app/download-IK2T2feA.js","./app/eighth-notes-CdH8HBGI.js","./app/external-link-3HsrRn7s.js","./app/firebase-BYu7bvRA.js","./app/gift-C-J5HD0v.js","./app/icono-180.png","./app/icono-192.png","./app/icono-512.png","./app/icono.svg","./app/imagen-n4GHtLbI.js","./app/index-CalESH52.css","./app/index-ko9PC44j.js","./app/lock-DZpWzCa-.js","./app/luna-COw7WXW9.js","./app/luna-CvR9DMhx.css","./app/mapa-BoBK9ZoD.js","./app/mapa-Dzhvafmp.css","./app/motion-Dv8VeoUC.js","./app/nube-BO0HNAdd.js","./app/objetos-BjcGm3AU.js","./app/onest-latin-wght-normal-BQU5jOw5.woff2","./app/pause-bUc9Y2SI.js","./app/pen-line-MORq8xf5.js","./app/pencil-7NUHW_R9.js","./app/plus-B4rD__oB.js","./app/react-C96bqq6F.js","./app/rolldown-runtime-BLXQ4ufn.js","./app/ruta-BEcIG0tL.js","./app/sansita-swashed-latin-wght-normal-TQOyHmYF.woff2","./app/search-zyBstDba.js","./app/settings-2-BL15EAC_.js","./app/sprout-DFXAkcxx.js","./app/textos-COx51k6r.js","./app/tiempo-BTeL9SDK.js","./app/trash-CXz7k5oj.js","./app/visto-Dp3oElju.js","./app/x-DXNNuHeP.js","./contenido/datos.js","./contenido/libros.js","./manifest.webmanifest"];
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
