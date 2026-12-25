/* =========================================================
   Para que NadiApp abra rápido y también sin internet.
   - La página: primero la red; si tarda o falla, la guardada.
   - El código (carpeta app/): lo guardado, porque cada versión
     trae nombres nuevos.
   - contenido/ (lo que se edita a mano): primero la red.
   Todo lo demás (invite.html, Firebase, fotos…) no se toca.
   publicar.mjs llena la versión y la lista de archivos.
   ========================================================= */
const VERSION = "8f4c165ea0", ARCHIVOS = ["./app/Ajustes-DJNAoRYN.css","./app/Ajustes-w-tIyaun.js","./app/Animos-BzubOuhR.js","./app/Animos-CXqzGxuU.css","./app/Biblioteca-98SzGRW4.css","./app/Biblioteca-BApr2Uja.js","./app/Buzon-Bze3M_A9.js","./app/Buzon-CGFrORvK.css","./app/Canciones-Bur5ni_E.js","./app/Canciones-DYXVkhqS.css","./app/Cartas-C1BocG8W.css","./app/Cartas-nrhetijy.js","./app/Codigo-DA8fg7Q2.css","./app/Codigo-DkZ2Llgg.js","./app/Cumple-Df8VDso5.css","./app/Cumple-DwS5lHtp.js","./app/Deseos-B6CLg-mS.css","./app/Deseos-BZNwLGoV.js","./app/Diario-Bklwafli.css","./app/Diario-D0YOVGmW.js","./app/EnFlorero-B1kRW7Jc.css","./app/EnFlorero-CclrPRRX.js","./app/EstoAquello-B6uXxJxn.css","./app/EstoAquello-o5Y-qnpf.js","./app/Frasco-yZqNgQqB.js","./app/Granjita-C2hp-ytW.css","./app/Granjita-CG_F_Jkk.js","./app/Hijitos-CsHmcG6I.js","./app/Hijitos-DSTQp9eL.css","./app/Historia-CK6veSv8.js","./app/Historia-bnU_stE4.css","./app/Jugar-BDzgJEvr.css","./app/Jugar-dJ79sK1M.js","./app/Lector-Cx629M-p.js","./app/Lector-DN6RSbBG.css","./app/Luna-B-l-0Xfm.js","./app/Mapa-CMY32Kfg.js","./app/Mapa-zYJroki0.css","./app/Match-BsNchttZ.js","./app/Mini-DNLo46MI.js","./app/Mini-DsPDy5mZ.js","./app/NaDinero-CS_xDiIQ.js","./app/Nosotros-B5XpN1_Y.css","./app/Nosotros-Cbcyg20a.js","./app/Numeros-DCwL5cR1.js","./app/Numeros-Dqz5uS1k.css","./app/Patio-DVD0gh_V.js","./app/Patio-Dj87v2OA.css","./app/Pelis-CJ45AkAh.css","./app/Pelis-DC9bOWou.js","./app/Personalidad-Be1MukC8.css","./app/Personalidad-Mqla2LQS.js","./app/Prado-DUI9PIAH.css","./app/Prado-DfNlSjOA.js","./app/Pregunta-DJpoVS6K.css","./app/Pregunta-MPtSEJfs.js","./app/Razones-lOd1qWi_.css","./app/Razones-nth8-q4U.js","./app/Resumen-3sb_Ordf.css","./app/Resumen-BKP_LvWk.js","./app/Ruleta-YNZbirCA.js","./app/Ruleta-uPBByFM2.css","./app/Suenos-BBRiolhR.js","./app/Suenos-CCJsAzw8.css","./app/Vales-B-QJQZG1.css","./app/Vales-ofSPey7N.js","./app/Yo-B52dcMCn.css","./app/Yo-C_1L5Ov_.js","./app/alegreya-latin-wght-italic-Ds_lMQrr.woff2","./app/alegreya-latin-wght-normal-DHpfxS28.woff2","./app/azar-B7TMXomD.js","./app/check-CsAAC3u_.js","./app/chevron-right-CC5sMSH6.js","./app/contenido-DM0S3FJR.js","./app/corre-D7CCZ80i.js","./app/createLucideIcon-CIjdtEJ7.js","./app/datos-C4wxqQPF.js","./app/dentro-CoqbIY1_.css","./app/dentro-NIokIzjO.js","./app/dinero-BlYf78m0.css","./app/download-IK2T2feA.js","./app/eighth-notes-CdH8HBGI.js","./app/external-link-3HsrRn7s.js","./app/firebase-BYu7bvRA.js","./app/gift-C-J5HD0v.js","./app/icono-180.png","./app/icono-192.png","./app/icono-512.png","./app/icono.svg","./app/imagen-nvlYHgB0.js","./app/index-C-L_7V9f.js","./app/index-FhSwOjq_.css","./app/lock-DZpWzCa-.js","./app/luna-B2TEkhyr.js","./app/luna-qdSeQYcq.css","./app/mapa-Dew9cEG-.js","./app/mapa-KVJrOoxQ.css","./app/motion-Dv8VeoUC.js","./app/nube-BO0HNAdd.js","./app/objetos-BjcGm3AU.js","./app/onest-latin-wght-normal-BQU5jOw5.woff2","./app/pause-bUc9Y2SI.js","./app/pc-BD2mEbbV.js","./app/pen-line-MORq8xf5.js","./app/pencil-7NUHW_R9.js","./app/plus-B4rD__oB.js","./app/react-C96bqq6F.js","./app/rolldown-runtime-BLXQ4ufn.js","./app/ruta-B4vtofTJ.js","./app/sansita-swashed-latin-wght-normal-TQOyHmYF.woff2","./app/search-zyBstDba.js","./app/settings-2-BL15EAC_.js","./app/sprout-DFXAkcxx.js","./app/textos-COx51k6r.js","./app/tiempo-BTeL9SDK.js","./app/trash-CXz7k5oj.js","./app/visto-Dp3oElju.js","./app/x-DXNNuHeP.js","./contenido/datos.js","./contenido/libros.js","./manifest.webmanifest"];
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
