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
const VERSION = "9f4aa6387c", ARCHIVOS = ["./app/Ajustes-CrsycPIM.js","./app/Animos-CXqzGxuU.css","./app/Animos-CbKv-oy0.js","./app/Biblioteca-C4WGbboh.css","./app/Biblioteca-DpdoVr_a.js","./app/Buzon-BNxDj-U5.js","./app/Buzon-CGFrORvK.css","./app/Canciones-DYXVkhqS.css","./app/Canciones-DkOyTe9j.js","./app/Cartas-C1BocG8W.css","./app/Cartas-Devy_bEB.js","./app/Codigo-9VooPME_.css","./app/Codigo-R4NqutBd.js","./app/Cumple-DT242o_W.js","./app/Cumple-Df8VDso5.css","./app/Deseos-B6CLg-mS.css","./app/Deseos-BMK9M4X0.js","./app/Detras-DVes134C.js","./app/Detras-Gzt63j_v.css","./app/Diario-Bklwafli.css","./app/Diario-D93I_KOu.js","./app/Dormir-BQt6SlYE.js","./app/Dormir-D9BB9TCV.css","./app/EnFlorero-B1kRW7Jc.css","./app/EnFlorero-D9SX40qc.js","./app/EstoAquello-DkyeFkC2.js","./app/Frasco-CyCQYvaQ.js","./app/Granjita-BkcMXhVU.js","./app/Granjita-C2hp-ytW.css","./app/Hijitos-CNLj2VBZ.css","./app/Hijitos-DzHlAMvA.js","./app/Historia-RODzGzty.js","./app/Hoy-DRx5VJsD.js","./app/Jugar-BDzgJEvr.css","./app/Jugar-DbTNN-hf.js","./app/Lector-BhqYNnie.css","./app/Lector-DkEIZkxO.js","./app/Luna-BX5ABmJ2.js","./app/Mapa-BhQj1wXw.css","./app/Mapa-CV1UkCHB.js","./app/Match-BUtsn5fD.js","./app/Mini-CaXhNpKV.js","./app/Mini-LVufu26Q.js","./app/NaDinero-Bnq59Mhz.js","./app/Nosotros-B5XpN1_Y.css","./app/Nosotros-DOrHb34S.js","./app/Numeros-B70UTzyF.js","./app/Numeros-Dqz5uS1k.css","./app/Pantalla-DY7rW_3X.js","./app/Patio-Dj87v2OA.css","./app/Patio-YtKoNzqv.js","./app/Pelis-GvHw7zZ2.js","./app/Personalidad-Be1MukC8.css","./app/Personalidad-DHmdkm37.js","./app/Prado-3tkKGQc8.js","./app/Prado-DUI9PIAH.css","./app/Pregunta-DJpoVS6K.css","./app/Pregunta-DV7HVD5c.js","./app/Razones-QWMg4OGM.js","./app/Razones-lOd1qWi_.css","./app/Resumen-3sb_Ordf.css","./app/Resumen-BIXqcPNh.js","./app/Ruleta-C-GAZfPE.js","./app/Ruleta-uPBByFM2.css","./app/Suenos-CCJsAzw8.css","./app/Suenos-CYLhTDyj.js","./app/Tarjeta-YkdmnRaF.js","./app/Vales-B-QJQZG1.css","./app/Vales-CQ8DoCgw.js","./app/Visor-BdjPHUbM.js","./app/Yo-CTll9rfZ.css","./app/Yo-CVIyjHlS.js","./app/agenda-Duv6ePwl.css","./app/agenda-WYePgB8D.js","./app/ajustes-LXtbe4FZ.css","./app/alegreya-latin-wght-italic-Ds_lMQrr.woff2","./app/alegreya-latin-wght-normal-DHpfxS28.woff2","./app/base-B5l9CN5y.js","./app/base-DnzcYdAr.css","./app/browser-truu5G0E.js","./app/calendar-days-DTzFuBvz.js","./app/cartero-LrWQAmdn.js","./app/check-CsAAC3u_.js","./app/chevron-right-CC5sMSH6.js","./app/corre-6XYfk7zr.js","./app/createLucideIcon-CIjdtEJ7.js","./app/datos-Si4vAZ2o.js","./app/dentro-CoqbIY1_.css","./app/dentro-NIokIzjO.js","./app/dices-eG6bzakP.js","./app/dinero-BlYf78m0.css","./app/dormir-512.png","./app/download-IK2T2feA.js","./app/eighth-notes-CdH8HBGI.js","./app/esto-Bh7Ljwpc.css","./app/esto-DTNDGHrI.js","./app/external-link-3HsrRn7s.js","./app/firebase-BYu7bvRA.js","./app/gift-C-J5HD0v.js","./app/historia-C2Td5eVr.js","./app/historia-bnU_stE4.css","./app/icono-180.png","./app/icono-192.png","./app/icono-512.png","./app/icono.svg","./app/imagen-SNFCSEju.js","./app/insignia.png","./app/lock-DZpWzCa-.js","./app/log-out-Cz7jiST4.js","./app/luna-Dom-kAQ5.js","./app/luna-qdSeQYcq.css","./app/mapa-3yXkQQW8.css","./app/mapa-Dxr6Vbhv.js","./app/moon-BNVDglYZ.js","./app/motion-Dv8VeoUC.js","./app/nadiapp-DKxjQUoq.js","./app/nadiapp-Dm3LMwQa.css","./app/objetos-BjcGm3AU.js","./app/onest-latin-wght-normal-BQU5jOw5.woff2","./app/pelis-CBA4oGq2.css","./app/pelis-DkkWts_X.js","./app/pen-line-MORq8xf5.js","./app/pencil-7NUHW_R9.js","./app/plus-B4rD__oB.js","./app/preguntas-DTNNE911.js","./app/react-C96bqq6F.js","./app/rolldown-runtime-BLXQ4ufn.js","./app/sansita-swashed-latin-wght-normal-TQOyHmYF.woff2","./app/search-zyBstDba.js","./app/settings-2-BL15EAC_.js","./app/sparkles-Be-nRbS0.js","./app/sprout-DFXAkcxx.js","./app/square-CNGURK-2.js","./app/square-plus-CrSKO99l.js","./app/sun-CI9E_o30.js","./app/textos-COx51k6r.js","./app/tiempo-BTeL9SDK.js","./app/trash-CXz7k5oj.js","./app/utensils-40eBBW6P.js","./app/visto-Dp3oElju.js","./contenido/datos.js","./contenido/libros.js","./manifest.webmanifest"], MP3 = ["./app/cajita-5AuGgmLf.mp3","./app/fogata-D3pJmew8.mp3","./app/grillos-BmZii6VI.mp3","./app/latido-lD3oSf2X.mp3","./app/lluvia-KlSIiRft.mp3","./app/mar-Dm-comTL.mp3","./app/pajaritos-D18YTzUF.mp3","./app/rio-Bzt20b0E.mp3","./app/ronroneo-B3U11764.mp3","./app/tormenta-C93d9ahd.mp3","./app/tren-ChgyLtnB.mp3","./app/truenos-MyL3XLMb.mp3","./app/ventilador-Dmlef1Z4.mp3","./app/viento-D_aPhdQY.mp3"];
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
