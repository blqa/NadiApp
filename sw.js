/* =========================================================
   Para que NadiApp abra rápido y también sin internet.
   - La página: primero la red; si tarda o falla, la guardada.
   - El código (carpeta app/): lo guardado, porque cada versión
     trae nombres nuevos.
   - Los sonidos para dormir (app/*.mp3): se guardan la primera vez
     que se oyen, en su propia caja, para no bajarlos otra vez.
   - contenido/ (lo que se edita a mano): primero la red.
   Todo lo demás (invite.html, Firebase, fotos…) no se toca.
   publicar.mjs llena la versión y la lista de archivos.
   ========================================================= */
const VERSION = "b9031fc2ad", ARCHIVOS = ["./app/Ajustes-DDrL4_gG.js","./app/Ajustes-LXtbe4FZ.css","./app/Animos-CXqzGxuU.css","./app/Animos-CtA0SZWW.js","./app/Biblioteca-98SzGRW4.css","./app/Biblioteca-Bfvx6ffu.js","./app/Buzon-CGFrORvK.css","./app/Buzon-DwopVdGn.js","./app/Canciones-DYXVkhqS.css","./app/Canciones-_WTqZrW1.js","./app/Cartas-C1BocG8W.css","./app/Cartas-CZ4eLY7K.js","./app/Codigo-DA8fg7Q2.css","./app/Codigo-DCo9SEXF.js","./app/Cumple-BH76p4Rw.js","./app/Cumple-Df8VDso5.css","./app/Deseos-B6CLg-mS.css","./app/Deseos-CkozDwnL.js","./app/Diario-Bklwafli.css","./app/Diario-CRk130-7.js","./app/Dormir-DRFMMvyY.css","./app/Dormir-aHYwqA67.js","./app/EnFlorero-B1kRW7Jc.css","./app/EnFlorero-CuitPJw3.js","./app/EstoAquello-B6uXxJxn.css","./app/EstoAquello-z4dUmP8K.js","./app/Frasco-yZqNgQqB.js","./app/Granjita-B8YXfBJM.js","./app/Granjita-C2hp-ytW.css","./app/Hijitos-DSTQp9eL.css","./app/Hijitos-DfOx96qF.js","./app/Historia-Bz85qWzQ.js","./app/Historia-bnU_stE4.css","./app/Jugar-BDzgJEvr.css","./app/Jugar-CWKTQEiJ.js","./app/Lector-DFEvS3zs.js","./app/Lector-DN6RSbBG.css","./app/Luna-CY6VR-Qa.js","./app/Mapa-BPfv1oQ4.js","./app/Mapa-zYJroki0.css","./app/Match-kmjfT5JK.js","./app/Mini-25BIORiL.js","./app/Mini-C9TfXKd6.js","./app/NaDinero-BJkltK3s.js","./app/Nosotros-B5XpN1_Y.css","./app/Nosotros-DQChaZFu.js","./app/Numeros-C-Ff1rXf.js","./app/Numeros-Dqz5uS1k.css","./app/Patio-CATlg6pc.js","./app/Patio-Dj87v2OA.css","./app/Pelis-BBFpTdFg.js","./app/Personalidad-Be1MukC8.css","./app/Personalidad-htaV-SGI.js","./app/Prado-DUI9PIAH.css","./app/Prado-QA7PGSEV.js","./app/Pregunta-BquI1zhx.js","./app/Pregunta-DJpoVS6K.css","./app/Razones-D8rIuyA1.js","./app/Razones-lOd1qWi_.css","./app/Resumen-3sb_Ordf.css","./app/Resumen-B86_TDKX.js","./app/Ruleta-Dc1ridYW.js","./app/Ruleta-uPBByFM2.css","./app/Suenos-CCJsAzw8.css","./app/Suenos-DpjP3zhG.js","./app/Vales-7X21DIuk.js","./app/Vales-B-QJQZG1.css","./app/Yo-CTll9rfZ.css","./app/Yo-CfKdF2Pd.js","./app/alegreya-latin-wght-italic-Ds_lMQrr.woff2","./app/alegreya-latin-wght-normal-DHpfxS28.woff2","./app/azar-B7TMXomD.js","./app/check-CsAAC3u_.js","./app/chevron-right-CC5sMSH6.js","./app/contenido-DM0S3FJR.js","./app/corre-te_4ffkz.js","./app/createLucideIcon-CIjdtEJ7.js","./app/datos-Dz1sjz2S.js","./app/dentro-CoqbIY1_.css","./app/dentro-NIokIzjO.js","./app/dinero-BlYf78m0.css","./app/dormir-512.png","./app/download-IK2T2feA.js","./app/eighth-notes-CdH8HBGI.js","./app/external-link-3HsrRn7s.js","./app/firebase-BYu7bvRA.js","./app/gift-C-J5HD0v.js","./app/hijito-Dj2M-ELD.js","./app/icono-180.png","./app/icono-192.png","./app/icono-512.png","./app/icono.svg","./app/imagen-lYekXZUi.js","./app/index-35Z9Hv2u.js","./app/index-CQkgNAkT.css","./app/lock-DZpWzCa-.js","./app/luna-B2TEkhyr.js","./app/luna-qdSeQYcq.css","./app/mapa-3yXkQQW8.css","./app/mapa-Dxr6Vbhv.js","./app/moon-BNVDglYZ.js","./app/motion-Dv8VeoUC.js","./app/nube-BO0HNAdd.js","./app/objetos-BjcGm3AU.js","./app/onest-latin-wght-normal-BQU5jOw5.woff2","./app/pc-BD2mEbbV.js","./app/pelis-CBA4oGq2.css","./app/pelis-D3hAj_WN.js","./app/pen-line-MORq8xf5.js","./app/pencil-7NUHW_R9.js","./app/plus-B4rD__oB.js","./app/react-C96bqq6F.js","./app/rolldown-runtime-BLXQ4ufn.js","./app/ruta-HAVBo_IQ.js","./app/sansita-swashed-latin-wght-normal-TQOyHmYF.woff2","./app/search-zyBstDba.js","./app/settings-2-BL15EAC_.js","./app/sprout-DFXAkcxx.js","./app/suena-Cw_bwdqR.js","./app/textos-COx51k6r.js","./app/tiempo-BTeL9SDK.js","./app/trash-CXz7k5oj.js","./app/visto-Dp3oElju.js","./app/x-DXNNuHeP.js","./contenido/datos.js","./contenido/libros.js","./manifest.webmanifest"], MP3 = ["./app/cajita-5AuGgmLf.mp3","./app/fogata-D3pJmew8.mp3","./app/grillos-BmZii6VI.mp3","./app/latido-lD3oSf2X.mp3","./app/lluvia-KlSIiRft.mp3","./app/mar-Dm-comTL.mp3","./app/pajaritos-D18YTzUF.mp3","./app/rio-Bzt20b0E.mp3","./app/ronroneo-B3U11764.mp3","./app/tormenta-C93d9ahd.mp3","./app/tren-ChgyLtnB.mp3","./app/truenos-MyL3XLMb.mp3","./app/ventilador-Dmlef1Z4.mp3","./app/viento-D_aPhdQY.mp3"];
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
  if (r.mode === "navigate") { if (p === "" || p === "index.html") e.respondWith(red(r, BASE, false)); return; }
  if (/^app\/[\w.-]+\.mp3$/.test(p)) e.respondWith(sonido(e, r, p));
  else if (p.startsWith("app/")) e.respondWith(caches.match(r, { ignoreSearch: true }).then(x => x || fetch(r).then(n => {
    if (n.ok) { const copia = n.clone(); e.waitUntil(caches.open(CAJA).then(c => c.put(BASE + p, copia))); }
    return n;
  })));
  else if (/^contenido\/[\w.-]+\.js$/.test(p)) e.respondWith(red(r, BASE + p, true));
});
