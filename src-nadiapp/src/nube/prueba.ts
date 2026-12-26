/* =========================================================
   NUBE DE PRUEBA (solo con  npm run prueba)
   Una copia chiquita de Firestore en memoria, con datos
   INVENTADOS, para ver y probar la app sin entrar a Firebase.
   Nunca se publica: la app de verdad usa firebase.ts.
   Abre con  ?como=Luis  o  ?como=nadie  para cambiar de cuenta.
   ========================================================= */
import { semillaDatos } from "./prueba-datos";

export const APP_ID = "prueba";
export const DE_PRUEBA = true;
export const db = { tipo: "db" };

type D = Record<string, any>;
const docs = new Map<string, D>();
const oyentes = new Set<() => void>();
const copia = <T,>(x: T): T => (x === undefined ? x : structuredClone(x));
const idNuevo = () => Math.random().toString(36).slice(2, 12) + Math.random().toString(36).slice(2, 10);
class Sello { constructor(public ms: number) {} toDate() { return new Date(this.ms); } toMillis() { return this.ms; } }
const revivir = (x: any): any => (x && typeof x === "object" ? (typeof x.__ts === "number" ? new Sello(x.__ts) : Array.isArray(x) ? x.map(revivir) : Object.fromEntries(Object.entries(x).map(([k, v]) => [k, revivir(v)]))) : x);

const unir = (a: any, s: string[]) => [...(a.path ? [a.path] : []), ...s].join("/");
const doc = (a: any, ...s: string[]) => { const path = s.length ? unir(a, s) : `${a.path}/${idNuevo()}`; return { tipo: "doc", path, id: path.split("/").pop()! }; };
const collection = (a: any, ...s: string[]) => ({ tipo: "col", path: unir(a, s) });
const query = (c: any, ...r: any[]) => ({ tipo: "col", path: c.path, r: [...(c.r ?? []), ...r] });
const orderBy = (campo: string, dir = "asc") => ({ q: "orden", campo, dir });
const limit = (n: number) => ({ q: "tope", n });
const where = (campo: string, op: string, v: any) => ({ q: "donde", campo, op, v });
const increment = (n: number) => ({ __op: "inc", n });
const serverTimestamp = () => ({ __op: "ts" });
const deleteField = () => ({ __op: "del" });

function resolver(v: any, previo: any): any {
  if (v && typeof v === "object") {
    if (v.__op === "inc") return (typeof previo === "number" ? previo : 0) + v.n;
    if (v.__op === "ts") return { __ts: Date.now() };
    if (Array.isArray(v)) return v.map(x => resolver(x, undefined));
    if (v instanceof Sello) return { __ts: v.ms };
    const o: D = {}; for (const [k, x] of Object.entries(v)) if ((x as any)?.__op !== "del" && x !== undefined) o[k] = resolver(x, previo?.[k]);
    return o;
  }
  return v;
}
function mezclar(base: D, cambios: D): D {
  const r: D = { ...base };
  for (const [k, v] of Object.entries(cambios)) {
    if (v === undefined) continue;
    if ((v as any)?.__op === "del") delete r[k];
    else if (v && typeof v === "object" && !Array.isArray(v) && !(v as any).__op && !("__ts" in v)) r[k] = mezclar(r[k] && typeof r[k] === "object" ? r[k] : {}, v);
    else r[k] = resolver(v, r[k]);
  }
  return r;
}
function escribir(path: string, datos: D, modo: "poner" | "juntar" | "cambiar") {
  const antes = docs.get(path);
  if (modo === "poner") docs.set(path, resolver(datos, {}));
  else if (modo === "juntar") docs.set(path, mezclar(antes ?? {}, datos));
  else {
    if (!antes) throw Object.assign(new Error("no existe " + path), { code: "not-found" });
    const r = copia(antes);
    for (const [k, v] of Object.entries(datos)) {
      const p = k.split("."); let o: D = r;
      p.slice(0, -1).forEach(q => { o = o[q] = o[q] && typeof o[q] === "object" ? o[q] : {}; });
      const u = p[p.length - 1];
      if ((v as any)?.__op === "del") delete o[u]; else if (v !== undefined) o[u] = resolver(v, o[u]);
    }
    docs.set(path, r);
  }
}
let pend = false;
const avisar = () => { if (pend) return; pend = true; queueMicrotask(() => { pend = false; oyentes.forEach(f => f()); }); };

const fotoDoc = (path: string) => { const d = docs.get(path); return { id: path.split("/").pop()!, exists: () => !!d, data: () => (d ? revivir(copia(d)) : undefined), ref: { tipo: "doc", path }, metadata: { hasPendingWrites: false } }; };
const val = (x: any) => (x && typeof x === "object" && "__ts" in x ? x.__ts : x);
function fotoCol(c: any) {
  const n = c.path.split("/").length + 1;
  let l = [...docs.keys()].filter(k => k.startsWith(c.path + "/") && k.split("/").length === n);
  for (const r of c.r ?? []) {
    if (r.q === "donde") l = l.filter(k => { const v = val(docs.get(k)![r.campo]); return r.op === "==" ? v === r.v : r.op === ">=" ? v >= r.v : r.op === "<=" ? v <= r.v : true; });
    if (r.q === "orden") l = l.filter(k => docs.get(k)![r.campo] !== undefined).sort((a, b) => { const x = val(docs.get(a)![r.campo]), y = val(docs.get(b)![r.campo]); return (x < y ? -1 : x > y ? 1 : 0) * (r.dir === "desc" ? -1 : 1); });
    if (r.q === "tope") l = l.slice(0, r.n);
  }
  const ds = l.map(fotoDoc);
  return { docs: ds, size: ds.length, empty: !ds.length, forEach: (f: any) => ds.forEach(f), docChanges: () => [], metadata: { hasPendingWrites: false } };
}
const espera = () => new Promise(r => setTimeout(r, 25));
function onSnapshot(r: any, cb: (s: any) => void) {
  let ultimo = "", vivo = true;
  const f = () => {
    if (!vivo) return;
    const s = r.tipo === "doc" ? fotoDoc(r.path) : fotoCol(r);
    const h = r.tipo === "doc" ? JSON.stringify(docs.get(r.path) ?? null) : JSON.stringify((s as any).docs.map((d: any) => [d.id, docs.get(d.ref.path)]));
    if (h === ultimo) return; ultimo = h; cb(s);
  };
  oyentes.add(f); setTimeout(f, 30);
  return () => { vivo = false; oyentes.delete(f); };
}
async function runTransaction(_: any, fn: (t: any) => Promise<any>) {
  const cola: (() => void)[] = [];
  const r = await fn({
    get: async (x: any) => fotoDoc(x.path),
    set: (x: any, d: D, o?: any) => cola.push(() => escribir(x.path, d, o?.merge ? "juntar" : "poner")),
    update: (x: any, d: D) => cola.push(() => escribir(x.path, d, "cambiar")),
    delete: (x: any) => cola.push(() => docs.delete(x.path)),
  });
  cola.forEach(f => f()); avisar(); return r;
}
export const F = {
  doc, collection, query, orderBy, limit, where, increment, serverTimestamp, deleteField, onSnapshot, runTransaction,
  getDoc: async (r: any) => { await espera(); return fotoDoc(r.path); },
  getDocs: async (r: any) => { await espera(); return fotoCol(r); },
  setDoc: async (r: any, d: D, o?: any) => { await espera(); escribir(r.path, d, o?.merge ? "juntar" : "poner"); avisar(); },
  updateDoc: async (r: any, d: D) => { await espera(); escribir(r.path, d, "cambiar"); avisar(); },
  deleteDoc: async (r: any) => { await espera(); docs.delete(r.path); avisar(); },
  addDoc: async (c: any, d: D) => { await espera(); const x = doc(c); escribir(x.path, d, "poner"); avisar(); return x; },
  writeBatch: () => { const q: (() => void)[] = []; return { set: (r: any, d: D, o?: any) => q.push(() => escribir(r.path, d, o?.merge ? "juntar" : "poner")), update: (r: any, d: D) => q.push(() => escribir(r.path, d, "cambiar")), delete: (r: any) => q.push(() => docs.delete(r.path)), commit: async () => { q.forEach(f => f()); avisar(); } }; },
} as any;

/* ---------- Cuentas de prueba ---------- */
const UID: Record<string, string> = { "nadia@godsplan.site": "uid-nadia", "luis@godsplan.site": "uid-luis" };
type U = { uid: string; email: string } | null;
const como = new URLSearchParams(location.search).get("como") ?? "Nadia";
let yo: U = como === "nadie" ? null : { uid: `uid-${como.toLowerCase()}`, email: `${como.toLowerCase()}@godsplan.site` };
const cbs = new Set<(u: U) => void>();
export const alCambiarCuenta = (cb: (u: U) => void) => { cbs.add(cb); setTimeout(() => cb(yo), 20); return () => cbs.delete(cb); };
export const entrar = async (correo: string, clave: string) => { await new Promise(r => setTimeout(r, 500)); if (clave !== "prueba") throw Object.assign(new Error("no"), { code: "auth/invalid-credential" }); yo = { uid: UID[correo], email: correo }; cbs.forEach(f => f(yo)); };
export const salir = async () => { yo = null; cbs.forEach(f => f(null)); };

Object.entries(semillaDatos()).forEach(([k, v]) => docs.set(k, v));

/* Un cartero de mentiras: apunta en window.__avisos lo que se le pidió */
export const credencial = async () => "prueba";
const casa = { gustos: { cartas: true, buzon: true, pienso: true, juegos: true, cosas: true, hijitos: true, noche: { si: false, de: 1380, a: 420 } }, otro: !new URLSearchParams(location.search).has("solo"), telefonos: [{ id: 1, aparato: "iPhone", desde: Date.now() - 3e8, este: true }, { id: 2, aparato: "Computadora con Windows", desde: Date.now() - 9e8, este: false }] };
const cartero = (q: string, d: any, j: (x: any) => Response) => {
  ((window as any).__avisos ??= []).push([q, d]); if (new URLSearchParams(location.search).has("sincartero")) throw new TypeError("sin red");
  if (q === "gustos") casa.gustos = d.gustos; if (q === "quitar") casa.telefonos = casa.telefonos.filter(t => t.id !== d.id);
  return j(q === "prueba" ? { llego: true, por: "ok" } : q === "avisar" ? { llego: 1 } : structuredClone(casa));
};

/* Respuestas de mentira para lo que viene de internet */
const real = window.fetch.bind(window);
const PELIS = ["Coco", "Orgullo y prejuicio", "Intensa-Mente", "La La Land", "El castillo ambulante", "Cuestión de tiempo", "Antes del amanecer", "Encanto", "Wall-E", "Amélie", "Interestelar", "Soul"];
const poster = (i: number) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 300'><rect width='200' height='300' fill='hsl(${i * 47 % 360} 45% 42%)'/><circle cx='${60 + i * 13 % 90}' cy='110' r='48' fill='hsl(${i * 47 % 360 + 40} 70% 65%)'/><path d='M0 220q60-60 110-20t90-30v130H0z' fill='hsl(${i * 47 % 360} 50% 26%)'/></svg>`)}`;
window.fetch = async (u: any, o?: any) => {
  const s = String(u?.url ?? u);
  const j = (x: any) => new Response(JSON.stringify(x), { headers: { "content-type": "application/json" } });
  if (s.includes("api.open-meteo.com")) return j({ current: { temperature_2m: 17.4, weather_code: Number(new URLSearchParams(location.search).get("clima") ?? 1), cloud_cover: 30, precipitation: 0 } });
  if (s.includes("nadiapp-avisos.")) return cartero(s.split("/").pop()!, JSON.parse(o?.body ?? "{}"), j);
  if (s.includes("nominatim.openstreetmap.org")) return j([{ name: "Santiago Xonacatlán", display_name: "Santiago Xonacatlán, Cuyoaco, Puebla, México", lat: "19.6227780", lon: "-97.6094440", address: { village: "Santiago Xonacatlán", county: "Cuyoaco", state: "Puebla", country: "México", country_code: "mx" } }, { name: "Xonacatlán", display_name: "Xonacatlán, Estado de México, México", lat: "19.4087", lon: "-99.5298", address: { town: "Xonacatlán", county: "Xonacatlán", state: "Estado de México", country: "México", country_code: "mx" } }]);
  if (s.includes("api.themoviedb.org")) {
    if (/\/movie\/\d+\?/.test(s)) return j({ runtime: 112, genres: [{ name: "Romance" }, { name: "Comedia" }] });
    return j({ total_pages: 3, results: PELIS.map((t, i) => ({ id: 1000 + i, title: t, release_date: `${2004 + i}-05-01`, poster_path: null, _p: poster(i), overview: "Dos personas se encuentran en el momento menos pensado y aprenden a mirar el mundo de otra manera.", vote_average: 7.4 + i / 10 })) });
  }
  return real(u, o);
};
