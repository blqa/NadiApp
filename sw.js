/* =========================================================
   Para que NadiApp abra rápido y también sin internet.
   - La página: primero la red; si tarda o falla, la guardada.
   - El código (carpeta app/): lo guardado, porque cada versión
     trae nombres nuevos.
   - contenido/ (lo que se edita a mano): primero la red.
   Todo lo demás (invite.html, Firebase, fotos…) no se toca.
   publicar.mjs llena la versión y la lista de archivos.
   ========================================================= */
const VERSION = "5142dde08a", ARCHIVOS = ["./app/Ajustes-C2vPcCKQ.css","./app/Ajustes-cppbv77s.js","./app/Animos-CN3AUfX8.css","./app/Animos-CVUuXPVx.js","./app/Biblioteca-BuV5gduQ.js","./app/Biblioteca-DTsuzrPG.css","./app/Buzon-B2wZHV_2.js","./app/Buzon-BKH_SePB.css","./app/Canciones-C5GJZNrL.css","./app/Canciones-DsYn3VAC.js","./app/Cartas-2Y1zIXjb.css","./app/Cartas-DYtNobpK.js","./app/Codigo-BjplmLYY.css","./app/Codigo-CpkbuNR-.js","./app/Cumple-Bu7YGGME.css","./app/Cumple-DUyvh4fR.js","./app/Deseos-CuYPqFp-.css","./app/Deseos-DK53_CRl.js","./app/Diario-B4PUorCG.css","./app/Diario-Ig_XkD9Z.js","./app/EnFlorero-B1kRW7Jc.css","./app/EnFlorero-DqjArgWu.js","./app/EstoAquello-B7n9CMbh.js","./app/EstoAquello-CDkbfAVE.css","./app/Frasco-yZqNgQqB.js","./app/Granjita-CHP8dziP.js","./app/Granjita-DiBlmBUP.css","./app/Hijitos-BpQl2DDl.css","./app/Hijitos-C2wowPb1.js","./app/Historia-BavjlIXU.js","./app/Historia-CO4nNsDX.css","./app/Jugar-BJftdQKA.js","./app/Jugar-Cf9c0QBh.css","./app/Lector-DD5c4w2g.css","./app/Lector-DocFWeWo.js","./app/Luna-Czj7fw1g.js","./app/Mapa-DOMNlZfS.css","./app/Mapa-VD0PCYp-.js","./app/Match-BOW4L3RB.js","./app/Mini-CAiVEDgB.js","./app/Mini-DTVSpMCM.js","./app/NaDinero-DdXuWXbP.js","./app/Nosotros-CI_WIw_e.js","./app/Nosotros-DfQqMslV.css","./app/Numeros-B7oVqaRT.css","./app/Numeros-BPolCUwA.js","./app/Patio-CF7RBN9a.css","./app/Patio-CiIIjrLc.js","./app/Pelis-CXcCvR9V.js","./app/Pelis-tlZT1SGD.css","./app/Personalidad-BiFUEKg7.css","./app/Personalidad-CS57WoOt.js","./app/Prado-XvCmLYGQ.js","./app/Prado-s2lqBUDM.css","./app/Pregunta-CG_RnenT.js","./app/Pregunta-CjrfTuYR.css","./app/Razones-BnY6afVl.js","./app/Razones-DUSj4OBn.css","./app/Resumen-8a61uRFJ.css","./app/Resumen-exw-xN14.js","./app/Ruleta-D-Vy3-10.css","./app/Ruleta-DhP3Uz7r.js","./app/Suenos-CYEqDkBZ.css","./app/Suenos-b3RGjDWJ.js","./app/Vales-CvBx1EHB.css","./app/Vales-DtK8bojo.js","./app/Yo-BBaQ2uoV.js","./app/Yo-C5OuHO8n.css","./app/alegreya-latin-wght-italic-Ds_lMQrr.woff2","./app/alegreya-latin-wght-normal-DHpfxS28.woff2","./app/azar-B7TMXomD.js","./app/check-CsAAC3u_.js","./app/chevron-right-CC5sMSH6.js","./app/contenido-BcTfie1e.js","./app/createLucideIcon-CIjdtEJ7.js","./app/datos-D0AhSHcp.js","./app/dentro-CM52Ev2d.js","./app/dentro-Ctl9WlhR.css","./app/dinero-CZ5Xc1lC.css","./app/download-IK2T2feA.js","./app/eighth-notes-CdH8HBGI.js","./app/external-link-3HsrRn7s.js","./app/firebase-BYu7bvRA.js","./app/gift-C-J5HD0v.js","./app/icono-180.png","./app/icono-192.png","./app/icono-512.png","./app/icono.svg","./app/imagen-n4GHtLbI.js","./app/index-BVoU4jMp.css","./app/index-S8AAmFhv.js","./app/lock-DZpWzCa-.js","./app/luna-COw7WXW9.js","./app/luna-CvR9DMhx.css","./app/mapa-BoBK9ZoD.js","./app/mapa-Dzhvafmp.css","./app/motion-Dv8VeoUC.js","./app/nube-BO0HNAdd.js","./app/objetos-BjcGm3AU.js","./app/onest-latin-wght-normal-BQU5jOw5.woff2","./app/pause-bUc9Y2SI.js","./app/pen-line-MORq8xf5.js","./app/pencil-7NUHW_R9.js","./app/plus-B4rD__oB.js","./app/react-C96bqq6F.js","./app/rolldown-runtime-BLXQ4ufn.js","./app/ruta-BEcIG0tL.js","./app/sansita-swashed-latin-wght-normal-TQOyHmYF.woff2","./app/search-zyBstDba.js","./app/settings-2-BL15EAC_.js","./app/sprout-DFXAkcxx.js","./app/textos-COx51k6r.js","./app/tiempo-BTeL9SDK.js","./app/trash-CXz7k5oj.js","./app/visto-Dp3oElju.js","./app/x-DXNNuHeP.js","./contenido/datos.js","./contenido/libros.js","./manifest.webmanifest"];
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
