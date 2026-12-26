/* =========================================================
   EL CARTERO de NadiApp (vive en Cloudflare, plan gratis)
   Cuando uno le manda algo al otro, la app le avisa a este
   programita y él hace sonar los teléfonos de la otra persona.

   - Solo le hace caso a las dos cuentas de NadiApp: revisa la
     sesión de Firebase de quien pide, igual que firestore.rules.
   - No sabe qué dice la carta o la nota. Solo le llega "es una
     carta" y él arma la frase.
   - Guarda: a qué teléfonos mandar, qué quiere oír cada quien,
     las horas de silencio y lo que toca avisar después.
   - La llave con la que firma está en Cloudflare como secreto
     (LLAVE). No está en este archivo ni en GitHub.
   ========================================================= */
import { DurableObject } from "cloudflare:workers";

const PROYECTO = "nadiapp-b44ae", SITIO = "https://nadiapp.site";
const PERMITIDOS = [SITIO, "https://www.nadiapp.site"];
const CUENTAS = { "nadia@godsplan.site": "Nadia", "luis@godsplan.site": "Luis" };
const OTRO = { Nadia: "Luis", Luis: "Nadia" };
const MIN = 60e3, HORA = 60 * MIN, DIA = 24 * HORA;
const MEX = -6 * HORA; // la Ciudad de México ya no cambia de horario
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

/* ---------- Qué se dice en cada caso ----------
   g: en qué grupo cae (se prenden y apagan por grupo)   t: título   c: abajo   r: qué pantalla abre
   s: cómo se cuenta en el resumen de la mañana          tag: el nuevo reemplaza al anterior */
const fecha = a => { const [, m, d] = a.split("-").map(Number); return `${d} de ${MESES[m - 1]}`; };
const TIPOS = {
  carta: { g: "cartas", t: q => `${q} te escribió una carta`, c: () => "Está en tu cajón, esperándote.", r: () => "cartas", s: () => "una carta" },
  poema: { g: "cartas", t: q => `${q} te escribió un poema`, c: () => "Léelo con calma.", r: () => "cartas", s: () => "un poema" },
  cuando: { g: "cartas", t: q => `${q} te dejó una carta para después`, c: () => "Ábrela cuando llegue ese momento.", r: () => "cartas", s: () => "una carta para después" },
  capsula: { g: "cartas", t: (q, x) => `${q} enterró una cápsula para ${x.dos ? "los dos" : "ti"}`, c: x => (x.abre ? `Se abre el ${fecha(x.abre)}.` : "Todavía no se puede abrir."), r: () => "cartas", s: () => "una cápsula" },
  abre: { g: "cartas", t: (q, x, para) => (q === para ? "Hoy se abre tu cápsula" : `Hoy se abre la cápsula de ${q}`), c: () => "Ya la puedes leer.", r: () => "cartas", s: () => "ya se abre una cápsula" },
  nota: { g: "buzon", t: q => `${q} te dejó una notita`, c: () => "Está en tu buzón.", r: () => "buzon", s: () => "una notita" },
  dibujo: { g: "buzon", t: q => `${q} te hizo un dibujito`, c: () => "Está en tu buzón.", r: () => "buzon", s: () => "un dibujito" },
  ramo: { g: "buzon", t: q => `${q} te mandó flores`, c: () => "Hay un ramo en tu buzón.", r: () => "buzon", s: () => "unas flores" },
  reaccion: { g: "buzon", t: q => `${q} reaccionó a lo que le dejaste`, c: () => "Mira qué le puso.", r: () => "buzon", s: () => "una reacción", tag: "reaccion" },
  pienso: { g: "pienso", t: q => `${q} está pensando en ti`, c: () => "Ahorita, en este momento.", r: () => "hoy", s: () => "que pensó en ti", tag: "pienso", junta: 90e3, dura: 6 * HORA },
  animo: { g: "pienso", t: q => `${q} puso cómo anda hoy`, c: () => "Entra a ver qué carita escogió.", r: () => "animos", s: () => "cómo anda", tag: "animo", junta: 10 * MIN, dura: 12 * HORA },
  esto: { g: "juegos", t: (q, x) => (x.listos ? "Ya está su resumen de hoy" : `${q} ya contestó las 10 de hoy`), c: x => (x.listos ? "A ver en cuántas coincidieron." : "¿Esto o aquello? Te toca a ti."), r: () => "esto", s: () => "sus respuestas de esto o aquello", tag: "esto", dura: 12 * HORA },
  pregunta: { g: "juegos", t: q => `${q} contestó la pregunta de hoy`, c: x => (x.listos ? "Ya se ven las dos respuestas." : "Contesta la tuya y se ven las dos."), r: () => "pregunta", s: () => "su respuesta de hoy", tag: "pregunta", dura: 12 * HORA },
  match: { g: "juegos", t: q => `A ${q} también le late una de tus pelis`, c: () => "Ya está en Por ver.", r: () => "pelis", s: () => "una peli que les late a los dos" },
  recuerdo: { g: "cosas", t: q => `${q} guardó un recuerdo de los dos`, c: () => "Hay una estrella nueva en su cielo.", r: x => (x.id ? "historia/" + x.id : "historia"), s: () => "un recuerdo" },
  cancion: { g: "cosas", t: q => `${q} te dedicó una canción`, c: () => "Ponte los audífonos.", r: () => "canciones", s: () => "una canción" },
  vale: { g: "cosas", t: q => `${q} te dio un vale`, c: () => "Úsalo cuando quieras.", r: () => "vales", s: () => "un vale" },
  usado: { g: "cosas", t: q => `${q} quiere usar su vale`, c: () => "Te toca cumplir.", r: () => "vales", s: () => "que quiere usar un vale" },
  razon: { g: "cosas", t: q => `${q} metió un papelito al frasco`, c: () => "Es una razón nueva.", r: () => "razones", s: () => "una razón nueva" },
  libro: { g: "cosas", t: q => `${q} subió un libro`, c: x => (x.abre ? `Se abre el ${fecha(x.abre)}.` : "Ya está en su estante."), r: () => "biblioteca", s: () => "un libro" },
  cuento: { g: "cosas", t: q => `${q} subió un cuento para dormir`, c: () => "Guárdalo para la noche.", r: () => "biblioteca/cuentos", s: () => "un cuento" },
  voz: { g: "cosas", t: q => `${q} te grabó un cuento con su voz`, c: () => "Está con los cuentos para dormir.", r: () => "biblioteca/cuentos", s: () => "un cuento con su voz" },
  libroabre: { g: "cosas", t: (q, x, para) => (q === para ? "Hoy se abre tu libro" : `Hoy se abre el libro de ${q}`), c: () => "Ya lo pueden leer.", r: () => "biblioteca", s: () => "ya se abre un libro" },
  regreso: { g: "hijitos", t: (q, x) => `${x.nombre || "Tu hijito"} ya regresó del paseo`, c: () => "Trae algo en la mochila.", r: x => (x.id ? "hijitos/" + x.id : "hijitos"), s: x => `${x.nombre || "tu hijito"} regresó del paseo`, solo: true },
  nace: { g: "hijitos", t: q => `${q} adoptó un hijito`, c: x => (x.nombre ? `Se llama ${x.nombre}.` : "Ven a conocerlo."), r: x => (x.id ? "hijitos/" + x.id : "hijitos"), s: () => "un hijito nuevo" },
};
const GRUPOS = ["cartas", "buzon", "pienso", "juegos", "cosas", "hijitos"];
const DE_FABRICA = { ...Object.fromEntries(GRUPOS.map(g => [g, true])), noche: { si: false, de: 23 * 60, a: 7 * 60 } };

/* ---------- Limpiar lo que llega ---------- */
const corto = (v, n) => (typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f<>]/g, "").trim().slice(0, n) : "");
const limpiaX = x => {
  const r = {}; if (!x || typeof x !== "object") return r;
  if (corto(x.nombre, 24)) r.nombre = corto(x.nombre, 24);
  if (typeof x.id === "string" && /^[\w-]{1,60}$/.test(x.id)) r.id = x.id;
  if (typeof x.abre === "string" && /^\d{4}-(0[1-9]|1[0-2])-([0-2]\d|3[01])$/.test(x.abre)) r.abre = x.abre;
  if (x.listos === true) r.listos = true; if (x.dos === true) r.dos = true; return r;
};
const minuto = (v, d) => (Number.isInteger(v) && v >= 0 && v < 1440 ? v : d);
const limpiaGustos = g => { const r = {}; for (const k of GRUPOS) r[k] = g?.[k] !== false; const n = g?.noche ?? {}; r.noche = { si: n.si === true, de: minuto(n.de, DE_FABRICA.noche.de), a: minuto(n.a, DE_FABRICA.noche.a) }; return r; };
/** Solo se manda a los servicios de avisos de verdad (Apple, Google, Mozilla y Microsoft) */
const deVerdad = u => { try { const x = new URL(u); return x.protocol === "https:" && !x.port && /(^|\.)(push\.apple\.com|fcm\.googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com)$/.test(x.hostname) && u.length < 1200; } catch { return false; } };

/* ---------- Horas de silencio ---------- */
const minutoLocal = t => Math.floor((((t + MEX) % DIA) + DIA) % DIA / MIN);
const enSilencio = (g, t) => { const n = g.noche; if (!n?.si || n.de === n.a) return false; const m = minutoLocal(t); return n.de < n.a ? m >= n.de && m < n.a : m >= n.de || m < n.a; };
const finSilencio = (g, t) => { const f = (g.noche.a - minutoLocal(t) + 1440) % 1440 || 1440; return Math.floor(t / MIN) * MIN + f * MIN; };

/* ---------- Letras y bytes ---------- */
const txt = new TextEncoder();
const de64 = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
const a64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const junta = (...l) => { const r = new Uint8Array(l.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of l) { r.set(x, i); i += x.length; } return r; };
const hkdf = async (sal, ikm, info, n) => new Uint8Array(await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt: sal, info }, await crypto.subtle.importKey("raw", ikm, "HKDF", false, ["deriveBits"]), n * 8));

/** Cifra el aviso para que solo lo pueda abrir ese teléfono (RFC 8291) */
async function cifrar(texto, p256dh, auth) {
  const suya = de64(p256dh), EC = { name: "ECDH", namedCurve: "P-256" };
  const par = await crypto.subtle.generateKey(EC, true, ["deriveBits"]), mia = new Uint8Array(await crypto.subtle.exportKey("raw", par.publicKey));
  const secreto = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: await crypto.subtle.importKey("raw", suya, EC, false, []) }, par.privateKey, 256));
  const ikm = await hkdf(de64(auth), secreto, junta(txt.encode("WebPush: info\0"), suya, mia), 32), sal = crypto.getRandomValues(new Uint8Array(16));
  const k = await crypto.subtle.importKey("raw", await hkdf(sal, ikm, txt.encode("Content-Encoding: aes128gcm\0"), 16), "AES-GCM", false, ["encrypt"]), iv = await hkdf(sal, ikm, txt.encode("Content-Encoding: nonce\0"), 12);
  const c = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, k, junta(txt.encode(texto), new Uint8Array([2]))));
  return junta(sal, new Uint8Array([0, 0, 16, 0, mia.length]), mia, c);
}

/* ---------- ¿Quién pide? La sesión de Firebase ---------- */
const LLAVES = "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";
let llaves = new Map(), traidas = 0;
async function llaveDe(kid) {
  const edad = Date.now() - traidas;
  if (edad > 6 * HORA || (!llaves.has(kid) && edad > MIN)) {
    const r = await fetch(LLAVES); if (!r.ok) throw new Error("llaves " + r.status);
    const m = new Map(); for (const k of (await r.json()).keys ?? []) m.set(k.kid, await crypto.subtle.importKey("jwk", k, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]));
    llaves = m; traidas = Date.now();
  }
  return llaves.get(kid);
}
async function quienEs(pase) {
  const p = String(pase ?? "").split("."); if (p.length !== 3 || pase.length > 4000) return null;
  let cab, d; try { cab = JSON.parse(new TextDecoder().decode(de64(p[0]))); d = JSON.parse(new TextDecoder().decode(de64(p[1]))); } catch { return null; }
  const t = Date.now() / 1000;
  if (cab.alg !== "RS256" || !cab.kid || d.aud !== PROYECTO || d.iss !== "https://securetoken.google.com/" + PROYECTO || !d.sub || !(d.exp > t) || !(d.iat < t + 300)) return null;
  const k = await llaveDe(cab.kid); if (!k) return null;
  let firma; try { firma = de64(p[2]); } catch { return null; }
  if (!(await crypto.subtle.verify("RSASSA-PKCS1-v1_5", k, firma, txt.encode(p[0] + "." + p[1])))) return null;
  const c = String(d.email ?? "").toLowerCase(); return Object.hasOwn(CUENTAS, c) ? CUENTAS[c] : null;
}

/* ---------- La puerta ---------- */
const HACE = new Set(["mio", "telefono", "quitar", "gustos", "avisar", "programar", "cancelar", "visto", "prueba"]);
export default {
  async fetch(req, env) {
    const u = new URL(req.url), origen = req.headers.get("origin"), bien = PERMITIDOS.includes(origen);
    const cors = bien ? { "access-control-allow-origin": origen, "access-control-allow-headers": "authorization, content-type", "access-control-allow-methods": "POST", "access-control-max-age": "86400", vary: "origin" } : {};
    const di = (x, s = 200) => Response.json(x, { status: s, headers: { ...cors, "cache-control": "no-store" } });
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (req.method === "GET" && u.pathname === "/") return new Response("El cartero de NadiApp está despierto.\n", { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" } });
    const que = u.pathname.slice(1); if (req.method !== "POST" || !HACE.has(que)) return di({ mal: "no existe" }, 404);
    if (origen && !bien) return di({ mal: "de otro sitio" }, 403);
    let quien; try { quien = await quienEs((req.headers.get("authorization") ?? "").replace(/^Bearer /, "")); } catch (e) { console.error("sesión", e); return di({ mal: "no se pudo revisar la sesión" }, 503); }
    if (!quien) return di({ mal: "sin sesión" }, 401);
    let d = {}; try { const t = await req.text(); if (t.length > 20_000) return di({ mal: "muy grande" }, 413); if (t) d = JSON.parse(t); } catch { return di({ mal: "no se entiende" }, 400); }
    if (!d || typeof d !== "object") d = {};
    try { return di(await env.CASA.getByName("nadia-y-luis")[que](quien, d)); }
    catch (e) { console.error(que, e); return di({ mal: "algo falló" }, 500); }
  },
};

/* ---------- La casa: donde se guarda todo (una sola, para los dos) ---------- */
export class Casa extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.sql = ctx.storage.sql; this.pases = new Map();
    ctx.blockConcurrencyWhile(async () => {
      this.sql.exec(`CREATE TABLE IF NOT EXISTS telefonos (id INTEGER PRIMARY KEY AUTOINCREMENT, sitio TEXT UNIQUE NOT NULL, de TEXT NOT NULL, p256dh TEXT NOT NULL, auth TEXT NOT NULL, aparato TEXT NOT NULL, desde INTEGER NOT NULL);
        CREATE TABLE IF NOT EXISTS gustos (de TEXT PRIMARY KEY, j TEXT NOT NULL);
        CREATE TABLE IF NOT EXISTS cola (clave TEXT PRIMARY KEY, para TEXT NOT NULL, de TEXT NOT NULL, tipo TEXT NOT NULL, x TEXT NOT NULL, cuando INTEGER NOT NULL, noche INTEGER NOT NULL DEFAULT 0, veces INTEGER NOT NULL DEFAULT 0);
        CREATE TABLE IF NOT EXISTS mandados (id INTEGER PRIMARY KEY AUTOINCREMENT, de TEXT NOT NULL, tipo TEXT NOT NULL, t INTEGER NOT NULL);
        CREATE TABLE IF NOT EXISTS sinver (de TEXT PRIMARY KEY, n INTEGER NOT NULL);`);
    });
  }
  filas(q, ...a) { return this.sql.exec(q, ...a).toArray(); }
  susGustos(de) { const [f] = this.filas("SELECT j FROM gustos WHERE de = ?", de); return f ? limpiaGustos(JSON.parse(f.j)) : DE_FABRICA; }

  /* ---- Lo que pide la app ---- */
  mio(yo, d) {
    return {
      gustos: this.susGustos(yo), otro: this.filas("SELECT 1 FROM telefonos WHERE de = ? LIMIT 1", OTRO[yo]).length > 0,
      telefonos: this.filas("SELECT id, aparato, desde, sitio FROM telefonos WHERE de = ? ORDER BY desde DESC", yo).map(({ sitio, ...t }) => ({ ...t, este: sitio === d.sitio })),
    };
  }
  telefono(yo, d) {
    if (!deVerdad(d.sitio) || !/^[\w-]{80,100}={0,2}$/.test(d.p256dh ?? "") || !/^[\w-]{16,32}={0,2}$/.test(d.auth ?? "")) return { mal: "teléfono raro" };
    if (d.antes && d.antes !== d.sitio) this.sql.exec("DELETE FROM telefonos WHERE sitio = ? AND de = ?", String(d.antes), yo);
    this.sql.exec("INSERT INTO telefonos (sitio, de, p256dh, auth, aparato, desde) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT (sitio) DO UPDATE SET de = excluded.de, p256dh = excluded.p256dh, auth = excluded.auth, aparato = excluded.aparato", d.sitio, yo, d.p256dh, d.auth, corto(d.aparato, 30) || "Un aparato", Date.now());
    this.sql.exec("DELETE FROM telefonos WHERE de = ? AND id NOT IN (SELECT id FROM telefonos WHERE de = ? ORDER BY id DESC LIMIT 8)", yo, yo);
    return this.mio(yo, d);
  }
  quitar(yo, d) { if (Number.isInteger(d.id)) this.sql.exec("DELETE FROM telefonos WHERE id = ? AND de = ?", d.id, yo); else this.sql.exec("DELETE FROM telefonos WHERE sitio = ? AND de = ?", String(d.sitio ?? ""), yo); return this.mio(yo, {  }); }
  gustos(yo, d) { this.sql.exec("INSERT INTO gustos (de, j) VALUES (?, ?) ON CONFLICT (de) DO UPDATE SET j = excluded.j", yo, JSON.stringify(limpiaGustos(d.gustos))); return this.mio(yo, d); }
  visto(yo) { this.sql.exec("DELETE FROM sinver WHERE de = ?", yo); return { ok: true }; }
  async prueba(yo, d) {
    const [t] = this.filas("SELECT * FROM telefonos WHERE sitio = ? AND de = ?", String(d.sitio ?? ""), yo); if (!t) return { llego: false, por: "sin-telefono" };
    const s = await this.tocar(t, { title: "Así te van a llegar", body: `Cuando ${OTRO[yo]} te mande algo, suena.`, r: "avisos", tag: "prueba" }, 10 * MIN); return { llego: s === "ok", por: s };
  }
  async avisar(yo, d) {
    const k = Object.hasOwn(TIPOS, d.tipo) ? TIPOS[d.tipo] : null; if (!k) return { mal: "no sé qué es eso" };
    const x = limpiaX(d.x), t = Date.now();
    if (Number.isFinite(d.cuando) && d.cuando > t + MIN) { // para después
      if (d.cuando > t + 400 * DIA || typeof d.clave !== "string" || !/^[\w:-]{1,80}$/.test(d.clave)) return { mal: "esa fecha no" };
      for (const p of k.solo || d.dos === true ? ["Nadia", "Luis"] : [OTRO[yo]]) this.encolar(`${d.clave}:${p}`, p, yo, d.tipo, x, d.cuando);
      await this.despertador(); return { luego: true };
    }
    this.sql.exec("DELETE FROM mandados WHERE t < ?", t - 2 * HORA);
    if (this.filas("SELECT count(*) n FROM mandados WHERE de = ? AND t > ?", yo, t - HORA)[0].n >= 90) return { llego: 0, calma: true };
    if (k.junta && this.filas("SELECT 1 FROM mandados WHERE de = ? AND tipo = ? AND t > ? LIMIT 1", yo, d.tipo, t - k.junta).length) return { llego: 0, junto: true };
    this.sql.exec("INSERT INTO mandados (de, tipo, t) VALUES (?, ?, ?)", yo, d.tipo, t);
    const r = await this.mandar(OTRO[yo], yo, d.tipo, x); await this.despertador(); return r;
  }
  /** Lo que se abre en una fecha (cápsulas y libros). La app manda la lista completa y aquí se acomoda */
  async programar(yo, d) {
    if (!["cartas", "libros"].includes(d.grupo) || !Array.isArray(d.lista)) return { mal: "no se entiende" };
    const pre = d.grupo + ":", t = Date.now(), hay = new Set();
    for (const e of d.lista.slice(0, 60)) {
      const x = limpiaX(e), q = OTRO[e.de] ? e.de : yo; if (!x.id || !x.abre) continue;
      const cuando = Date.parse(x.abre + "T00:00:00Z") - MEX + 8.5 * HORA; if (!(cuando > t) || cuando > t + 4000 * DIA) continue; // 8:30 de la mañana
      for (const p of e.dos === true ? ["Nadia", "Luis"] : [OTRO[q]]) { const c = `${pre}${x.id}:${p}`; hay.add(c); this.encolar(c, p, q, d.grupo === "cartas" ? "abre" : "libroabre", {}, cuando); }
    }
    for (const f of this.filas("SELECT clave FROM cola WHERE substr(clave, 1, ?) = ?", pre.length, pre)) if (!hay.has(f.clave)) this.sql.exec("DELETE FROM cola WHERE clave = ?", f.clave);
    await this.despertador(); return { van: hay.size };
  }
  async cancelar(yo, d) { for (const p of ["Nadia", "Luis"]) this.sql.exec("DELETE FROM cola WHERE clave = ?", `${String(d.clave ?? "")}:${p}`); await this.despertador(); return { ok: true }; }

  /* ---- Mandar ---- */
  encolar(clave, para, de, tipo, x, cuando, noche = 0, veces = 0) { this.sql.exec("INSERT INTO cola (clave, para, de, tipo, x, cuando, noche, veces) VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT (clave) DO UPDATE SET de = excluded.de, tipo = excluded.tipo, x = excluded.x, cuando = excluded.cuando, noche = excluded.noche, veces = excluded.veces", clave, para, de, tipo, JSON.stringify(x), Math.round(cuando), noche, veces); }
  async despertador() { const [f] = this.filas("SELECT min(cuando) c FROM cola"); if (f?.c == null) await this.ctx.storage.deleteAlarm(); else await this.ctx.storage.setAlarm(Math.max(Date.now() + 500, f.c)); }
  async mandar(para, de, tipo, x, veces = 0) {
    const k = TIPOS[tipo], g = this.susGustos(para), t = Date.now(); if (g[k.g] === false) return { llego: 0 };
    if (!this.filas("SELECT 1 FROM telefonos WHERE de = ? LIMIT 1", para).length) return { llego: 0 };
    if (enSilencio(g, t)) { this.encolar(k.tag ? `noche:${k.tag}:${para}` : `noche:${crypto.randomUUID()}`, para, de, tipo, x, finSilencio(g, t), 1); return { llego: 0, luego: true }; }
    const r = await this.aTodos(para, { title: k.t(de, x, para), body: k.c(x), r: k.r(x), tag: k.tag ?? `${tipo}-${t}` }, k.dura ?? 3 * DIA);
    if (!r.ok && r.otra && veces < 4) this.encolar(`otra:${crypto.randomUUID()}`, para, de, tipo, x, t + [1, 5, 20, 60][veces] * MIN, 0, veces + 1);
    return { llego: r.ok };
  }
  async aTodos(para, n, dura) {
    this.sql.exec("INSERT INTO sinver (de, n) VALUES (?, 1) ON CONFLICT (de) DO UPDATE SET n = n + 1", para);
    const cuantos = Math.min(99, this.filas("SELECT n FROM sinver WHERE de = ?", para)[0].n), l = this.filas("SELECT * FROM telefonos WHERE de = ?", para);
    const r = await Promise.all(l.map(f => this.tocar(f, { ...n, cuantos }, dura)));
    return { ok: r.filter(s => s === "ok").length, otra: r.includes("otra") };
  }
  /** Las horas de silencio se juntan en un solo aviso */
  async alarm() {
    const t = Date.now(), l = this.filas("SELECT * FROM cola WHERE cuando <= ? ORDER BY noche, cuando LIMIT 40", t + 1000).map(f => ({ ...f, x: JSON.parse(f.x) }));
    for (const f of l) this.sql.exec("DELETE FROM cola WHERE clave = ?", f.clave);
    for (const para of ["Nadia", "Luis"]) {
      const g = this.susGustos(para), n = l.filter(f => f.noche && f.para === para && g[TIPOS[f.tipo]?.g] !== false);
      try {
        if (n.length === 1) await this.mandar(para, n[0].de, n[0].tipo, n[0].x);
        else if (n.length) { const s = [...new Set(n.map(f => TIPOS[f.tipo].s(f.x)))], c = s.length > 3 ? `${s.slice(0, 3).join(", ")} y más.` : `${s.slice(0, -1).join(", ")}${s.length > 1 ? " y " : ""}${s.at(-1)}.`; await this.aTodos(para, { title: `Mientras dormías, ${n.every(f => TIPOS[f.tipo].solo) ? "pasaron cosas" : `${OTRO[para]} te dejó cositas`}`, body: c[0].toUpperCase() + c.slice(1), r: "hoy", tag: "noche" }, DIA); }
      } catch (e) { console.error("noche", e); }
    }
    for (const f of l) if (!f.noche && TIPOS[f.tipo]) try { await this.mandar(f.para, f.de, f.tipo, f.x, f.veces); } catch (e) { console.error("cola", e); }
    await this.despertador();
  }
  /** La firma con la que Apple y Google saben que somos nosotros (VAPID). Una sirve varias horas */
  async pase(origen) {
    const y = this.pases.get(origen); if (y && y.hasta > Date.now()) return y.v;
    const j = JSON.parse(this.env.LLAVE), k = await crypto.subtle.importKey("jwk", { kty: "EC", crv: "P-256", x: j.x, y: j.y, d: j.d }, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
    const c = [{ typ: "JWT", alg: "ES256" }, { aud: origen, exp: Math.floor((Date.now() + 12 * HORA) / 1000), sub: SITIO }].map(o => a64(txt.encode(JSON.stringify(o)))).join(".");
    const v = `vapid t=${c}.${a64(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, k, txt.encode(c)))}, k=${a64(junta(new Uint8Array([4]), de64(j.x), de64(j.y)))}`;
    this.pases.set(origen, { v, hasta: Date.now() + 8 * HORA }); return v;
  }
  /** Hace sonar un teléfono. ok | fuera (ya no existe) | otra (intentar al rato) | mal */
  async tocar(f, n, dura) {
    /* Con este formato el iPhone lo enseña aunque la app esté dormida; en lo demás lo enseña sw.js */
    const cuerpo = JSON.stringify({ web_push: 8030, mutable: true, ...(n.cuantos ? { app_badge: n.cuantos } : {}), notification: { title: n.title, body: n.body, lang: "es-MX", dir: "ltr", tag: n.tag, navigate: `${SITIO}/#/${n.r}`, data: { r: n.r }, ...(n.cuantos ? { app_badge: String(n.cuantos) } : {}) } });
    let r; try {
      r = await fetch(f.sitio, { method: "POST", headers: { authorization: await this.pase(new URL(f.sitio).origin), "content-encoding": "aes128gcm", "content-type": "application/octet-stream", ttl: String(Math.round(dura / 1000)), urgency: "high" }, body: await cifrar(cuerpo, f.p256dh, f.auth), signal: AbortSignal.timeout(12_000) });
    } catch (e) { console.warn("no contestó", String(e)); return "otra"; }
    if (r.ok) return "ok";
    const dice = (await r.text().catch(() => "")).slice(0, 200); console.warn("aviso", r.status, new URL(f.sitio).hostname, dice);
    if (r.status === 404 || r.status === 410 || /VapidPkHashMismatch|BadDeviceToken|Unregistered/.test(dice)) { this.sql.exec("DELETE FROM telefonos WHERE id = ?", f.id); return "fuera"; }
    return r.status === 429 || r.status >= 500 ? "otra" : "mal";
  }
}
