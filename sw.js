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
const VERSION = "f3c4591d73", ARCHIVOS = ["./app/Ajustes-FlC8JMKW.js","./app/Animos-BcvEQn0S.js","./app/Animos-CXqzGxuU.css","./app/Biblioteca-C4WGbboh.css","./app/Biblioteca-DMZ5GjAz.js","./app/Buzon-CGFrORvK.css","./app/Buzon-DXKyfHkf.js","./app/Canciones-DYXVkhqS.css","./app/Canciones-Do831JdG.js","./app/Cartas-C1BocG8W.css","./app/Cartas-LbihGW33.js","./app/Codigo-9VooPME_.css","./app/Codigo-DluKAGf3.js","./app/Cumple-B7FETfJ0.js","./app/Cumple-Df8VDso5.css","./app/Deseos-B6CLg-mS.css","./app/Deseos-DTb6-2yt.js","./app/Detras-CSYO9_ph.js","./app/Detras-Gzt63j_v.css","./app/Diario-B1hT25Ob.js","./app/Diario-Bklwafli.css","./app/Dormir-D9BB9TCV.css","./app/Dormir-Uq4Gocgm.js","./app/EnFlorero-B1kRW7Jc.css","./app/EnFlorero-C9kuL6mU.js","./app/EstoAquello-CTlOXeCw.js","./app/Frasco-yZqNgQqB.js","./app/Granjita-C2hp-ytW.css","./app/Granjita-CfzWlQN6.js","./app/Hijitos-CNLj2VBZ.css","./app/Hijitos-QZiaVPKf.js","./app/Historia-BGnd3Bz7.js","./app/Hoy-IpL0aEH0.js","./app/Jugar-BDzgJEvr.css","./app/Jugar-DjlCkwPn.js","./app/Lector-BhqYNnie.css","./app/Lector-DU6sx9Yd.js","./app/Luna-DcfjJo1T.js","./app/Mapa-BPSp4Lyl.js","./app/Mapa-BhQj1wXw.css","./app/Match-DMZ8Ykhr.js","./app/Mini-B7tbCFVD.js","./app/Mini-BdPoGec0.js","./app/Mini-X3I05SLB.css","./app/Mini-f6XkIl3G.js","./app/NaDinero-D_feJbJK.js","./app/Nosotros-B2psZFsX.js","./app/Nosotros-B5XpN1_Y.css","./app/Numeros-Dqz5uS1k.css","./app/Numeros-DvyuQv0j.js","./app/Pantalla-SFbGMHJt.js","./app/Patio-Dj87v2OA.css","./app/Patio-Oq61SLqI.js","./app/Pelis-0IWQcTmL.js","./app/Personalidad-Be1MukC8.css","./app/Personalidad-C_WqxDFY.js","./app/Plan-B3aJAylj.js","./app/Plan-CZoQpqIJ.css","./app/Prado-D9cFxUJd.js","./app/Prado-DUI9PIAH.css","./app/Pregunta-DJSyk6P4.js","./app/Pregunta-DJpoVS6K.css","./app/Razones-BcF4rdoJ.js","./app/Razones-lOd1qWi_.css","./app/Resumen-3sb_Ordf.css","./app/Resumen-DUNOhMQb.js","./app/Ruleta-4UrPruo_.js","./app/Ruleta-uPBByFM2.css","./app/Suenos-BpHL0GZe.js","./app/Suenos-CCJsAzw8.css","./app/Tarjeta-C6UysXid.js","./app/Vales-B-QJQZG1.css","./app/Vales-Bne76dIM.js","./app/Visor-FVUt8ynW.js","./app/Yo-BjNZU7A6.js","./app/Yo-CTll9rfZ.css","./app/ajustes-DW25LLmP.js","./app/ajustes-LXtbe4FZ.css","./app/alegreya-latin-wght-italic-Ds_lMQrr.woff2","./app/alegreya-latin-wght-normal-DHpfxS28.woff2","./app/avisos-BfEU5v4E.js","./app/azar-B7TMXomD.js","./app/browser-truu5G0E.js","./app/cartero-B4b-GG_A.js","./app/check-CsAAC3u_.js","./app/chevron-right-CC5sMSH6.js","./app/chispas-D-NvjDW5.js","./app/contenido-DM0S3FJR.js","./app/corre-D7D415bz.js","./app/createLucideIcon-CIjdtEJ7.js","./app/cuidar-C6ZSmsOz.js","./app/datos-D6lWNBpY.js","./app/datos-xZSlRm1r.js","./app/dentro-CoqbIY1_.css","./app/dentro-NIokIzjO.js","./app/dices-eG6bzakP.js","./app/dinero-BlYf78m0.css","./app/dormir-512.png","./app/download-IK2T2feA.js","./app/eighth-notes-CdH8HBGI.js","./app/esto-Bh7Ljwpc.css","./app/esto-DGQsvw8G.js","./app/external-link-3HsrRn7s.js","./app/firebase-BYu7bvRA.js","./app/gift-C-J5HD0v.js","./app/historia-C2Td5eVr.js","./app/historia-bnU_stE4.css","./app/icono-180.png","./app/icono-192.png","./app/icono-512.png","./app/icono.svg","./app/imagen-SNFCSEju.js","./app/index-BSo-MPiX.js","./app/index-CAZteEVz.css","./app/insignia.png","./app/lock-DZpWzCa-.js","./app/luna-Dg7llaC1.js","./app/luna-qdSeQYcq.css","./app/mapa-3yXkQQW8.css","./app/mapa-Dxr6Vbhv.js","./app/moon-BNVDglYZ.js","./app/motion-Dv8VeoUC.js","./app/nube-m405-bBO.js","./app/objetos-BjcGm3AU.js","./app/onest-latin-wght-normal-BQU5jOw5.woff2","./app/pc-BD2mEbbV.js","./app/pelis-CBA4oGq2.css","./app/pelis-Epdq-Jw7.js","./app/pen-line-MORq8xf5.js","./app/pencil-7NUHW_R9.js","./app/plus-B4rD__oB.js","./app/preguntas-DTNNE911.js","./app/react-C96bqq6F.js","./app/rolldown-runtime-BLXQ4ufn.js","./app/ruta-HAVBo_IQ.js","./app/sansita-swashed-latin-wght-normal-TQOyHmYF.woff2","./app/search-zyBstDba.js","./app/settings-2-BL15EAC_.js","./app/sparkles-Be-nRbS0.js","./app/sprout-DFXAkcxx.js","./app/square-CNGURK-2.js","./app/suena-Cw_bwdqR.js","./app/sun-CI9E_o30.js","./app/textos-COx51k6r.js","./app/tiempo-BTeL9SDK.js","./app/trash-CXz7k5oj.js","./app/utensils-40eBBW6P.js","./app/visto-Dp3oElju.js","./app/x-DXNNuHeP.js","./contenido/datos.js","./contenido/libros.js","./manifest.webmanifest"], MP3 = ["./app/cajita-5AuGgmLf.mp3","./app/fogata-D3pJmew8.mp3","./app/grillos-BmZii6VI.mp3","./app/latido-lD3oSf2X.mp3","./app/lluvia-KlSIiRft.mp3","./app/mar-Dm-comTL.mp3","./app/pajaritos-D18YTzUF.mp3","./app/rio-Bzt20b0E.mp3","./app/ronroneo-B3U11764.mp3","./app/tormenta-C93d9ahd.mp3","./app/tren-ChgyLtnB.mp3","./app/truenos-MyL3XLMb.mp3","./app/ventilador-Dmlef1Z4.mp3","./app/viento-D_aPhdQY.mp3"];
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
