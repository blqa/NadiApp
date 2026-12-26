/* Los avisos que suenan en el teléfono aunque la app esté cerrada.
   Cuando uno guarda algo para el otro, la app le dice al cartero
   (un programita en Cloudflare: ../../../avisos-cloudflare) y él
   hace sonar sus teléfonos. Solo se le dice QUÉ es (una carta, un
   vale…), nunca lo que dice. */
import { useSyncExternalStore } from "react";
import { credencial, DE_PRUEBA } from "@nube";
import { sesion } from "@/nube/sesion";
import { esIphone, instalada } from "@/util/instalar";
import { ir } from "@/ruta";

const CARTERO = "https://nadiapp-avisos.godsplan.workers.dev/";
/** La mitad pública de la llave del cartero. Se puede ver sin problema; la otra mitad solo está en Cloudflare */
const LLAVE = "BM0nLPnclv7v7UKmdF-aSiw6F9PRL2D7tBsovE89O-o_dcqNTj_ViWTMHRhKHUBgae-ARQKtJRbAGF7OvzvkVDc";

export type Tipo = "carta" | "poema" | "cuando" | "capsula" | "nota" | "dibujo" | "ramo" | "reaccion" | "pienso" | "animo" | "esto" | "pregunta" | "match" | "recuerdo" | "cancion" | "vale" | "usado" | "razon" | "libro" | "cuento" | "voz" | "regreso" | "nace";
export type Grupo = "cartas" | "buzon" | "pienso" | "juegos" | "cosas" | "hijitos";
export type Gustos = Record<Grupo, boolean> & { noche: { si: boolean; de: number; a: number } };
interface Casa { gustos: Gustos; otro: boolean; telefonos: { id: number; aparato: string; desde: number; este: boolean }[] }
/** Cómo están los avisos en este aparato */
export type Aqui = "viendo" | "prendidos" | "apagados" | "bloqueados" | "sin-instalar" | "vieja" | "no";

const MARCA = "nadiapp-avisos", SITIO = "nadiapp-avisos-sitio", VISTA = "nadiapp-avisos-t", PENDIENTES = "nadiapp-avisos-pend", PROGRAMADO = "nadiapp-avisos-prog";
const lee = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const pon = (k: string, v: string | null) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { /* nada */ } };

let est: { aqui: Aqui; casa: Casa | null } = { aqui: "viendo", casa: null };
const oyentes = new Set<() => void>(), cambia = (e: Partial<typeof est>) => { est = { ...est, ...e }; oyentes.forEach(f => f()); };
export const useAvisos = () => useSyncExternalStore(f => { oyentes.add(f); return () => oyentes.delete(f); }, () => est);

/* ---------- Hablar con el cartero ---------- */
class SinRespuesta extends Error {}
async function pide<T>(que: string, datos: object = {}): Promise<T> {
  let r: Response;
  try { const pase = await credencial(); r = await fetch(CARTERO + que, { method: "POST", keepalive: true, headers: { authorization: "Bearer " + pase, "content-type": "application/json" }, body: JSON.stringify(datos) }); }
  catch (e) { throw new SinRespuesta(String(e)); }
  if (r.status >= 500) throw new SinRespuesta(String(r.status));
  const x = await r.json().catch(() => ({})); if (!r.ok || x.mal) throw new Error(x.mal ?? String(r.status)); return x as T;
}

/* ---------- Este aparato ---------- */
const hay = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
export function aparato() {
  const u = navigator.userAgent; if (/iPhone|iPod/.test(u)) return "iPhone"; if (esIphone()) return "iPad"; if (/Android/.test(u)) return /Mobile/.test(u) ? "Android" : "Tablet";
  return /Windows/.test(u) ? "Computadora con Windows" : /Mac/.test(u) ? "Mac" : "Computadora";
}
const registro = () => Promise.race([navigator.serviceWorker.ready, new Promise<never>((_, mal) => setTimeout(() => mal(new Error("sw")), 15_000))]);
const bytes = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
const letras = (b: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
/** La suscripción de este aparato. Con  hacer  la crea si no existe (o si es de otra llave) */
async function suscripcion(hacer: boolean) {
  const m = (await registro()).pushManager; let s = await m.getSubscription(); const k = s?.options.applicationServerKey;
  if (s && k && letras(k) !== LLAVE) { await s.unsubscribe(); s = null; }
  return s ?? (hacer ? m.subscribe({ userVisibleOnly: true, applicationServerKey: bytes(LLAVE) }) : null);
}
async function apuntar(s: PushSubscription) {
  const j = s.toJSON(), casa = await pide<Casa>("telefono", { sitio: j.endpoint, p256dh: j.keys!.p256dh, auth: j.keys!.auth, aparato: aparato(), antes: lee(SITIO) ?? undefined });
  pon(MARCA, sesion().nombre); pon(SITIO, j.endpoint!); pon(VISTA, String(Date.now())); cambia({ aqui: "prendidos", casa });
}
async function mirar(): Promise<Aqui> {
  if (DE_PRUEBA) return (new URLSearchParams(location.search).get("avisos") as Aqui) ?? "prendidos";
  if (esIphone() && !instalada()) return "sin-instalar"; if (!hay()) return esIphone() ? "vieja" : "no";
  if (Notification.permission === "denied") return "bloqueados";
  return Notification.permission === "granted" && lee(MARCA) === sesion().nombre && (await suscripcion(false).catch(() => null)) ? "prendidos" : "apagados";
}

/** Lo prende aquí. Hay que llamarla justo al tocar un botón: el teléfono solo pregunta así */
export async function prender(): Promise<"ok" | "no-quiso" | "bloqueados" | "falla"> {
  if (DE_PRUEBA) { await new Promise(r => setTimeout(r, 500)); cambia({ aqui: "prendidos", casa: await pide<Casa>("mio") }); return "ok"; }
  const p = await Notification.requestPermission();
  if (p !== "granted") { cambia({ aqui: await mirar() }); return p === "denied" ? "bloqueados" : "no-quiso"; }
  try { await apuntar((await suscripcion(true))!); return "ok"; } catch (e) { console.error("avisos", e); return "falla"; }
}
/** Lo apaga aquí (y también al cerrar sesión, para que no suenen los avisos de otra persona) */
export async function apagar() {
  const sitio = lee(SITIO); pon(MARCA, null); pon(SITIO, null); pon(VISTA, null);
  if (DE_PRUEBA) return cambia({ aqui: "apagados" });
  await Promise.allSettled([sitio && pide("quitar", { sitio }), hay() && suscripcion(false).then(s => s?.unsubscribe())]); cambia({ aqui: await mirar() });
}
export const quitarTelefono = async (id: number) => { await pide("quitar", { id }); await traer(); };
export const traer = async () => cambia({ casa: await pide<Casa>("mio", { sitio: lee(SITIO) }) });
export async function guardarGustos(g: Gustos) { const antes = est.casa; if (antes) cambia({ casa: { ...antes, gustos: g } }); try { cambia({ casa: await pide<Casa>("gustos", { gustos: g, sitio: lee(SITIO) }) }); } catch (e) { cambia({ casa: antes }); throw e; } }
export const probar = () => pide<{ llego: boolean; por: string }>("prueba", { sitio: lee(SITIO) });

/* ---------- Avisarle al otro ---------- */
interface Extra { nombre?: string; id?: string; abre?: string; listos?: boolean; dos?: boolean }
interface Recado { tipo: Tipo; x?: Extra; dos?: boolean; clave?: string; cuando?: number }
const pendientes = (): { d: Recado; t: number; de: string }[] => { try { return JSON.parse(lee(PENDIENTES) ?? "[]"); } catch { return []; } };
/** Se llama después de guardar algo para el otro. Nunca estorba: si no hay internet, lo intenta cuando regrese */
export function contarle(tipo: Tipo, x?: Extra, mas: Omit<Recado, "tipo" | "x"> = {}) { mandar({ tipo, x, ...mas }); }
async function mandar(d: Recado, t = Date.now()) {
  const de = sesion().nombre;
  try { await pide("avisar", d); } catch (e) { if (e instanceof SinRespuesta) pon(PENDIENTES, JSON.stringify([...pendientes(), { d, t, de }].slice(-20))); else console.warn("avisos", e); }
}
export const descontar = (clave: string) => { pide("cancelar", { clave }).catch(() => {}); };
function pendientesYa() { const l = pendientes(); if (!l.length || !navigator.onLine) return; pon(PENDIENTES, null); l.filter(p => p.de === sesion().nombre && Date.now() - p.t < 6 * 36e5).forEach(p => mandar(p.d, p.t)); }

/** Las cápsulas y los libros con fecha: el cartero avisa la mañana en que se abren */
export interface ConFecha { id: string; abre: string; de: string; dos: boolean }
export async function programar(grupo: "cartas" | "libros", lista: ConFecha[]) {
  const l = [...lista].sort((a, b) => (a.id < b.id ? -1 : 1)), k = `${PROGRAMADO}-${grupo}`, v = JSON.stringify(l); if (lee(k) === v) return;
  try { await pide("programar", { grupo, lista: l }); pon(k, v); } catch { /* la próxima vez que se abra */ }
}

/* ---------- Al abrir la app ---------- */
let visto = 0;
function yaVio() {
  if (document.hidden) return; pendientesYa();
  (navigator as any).clearAppBadge?.()?.catch?.(() => {});
  if (hay()) navigator.serviceWorker.getRegistration().then(r => r?.getNotifications?.()).then(l => l?.forEach(n => n.close())).catch(() => {});
  if (lee(MARCA) === sesion().nombre && Date.now() - visto > 60e3) { visto = Date.now(); pide("visto").catch(() => {}); }
}
export function alAbrir() {
  let vivo = true; const llega = (e: MessageEvent) => { if (typeof e.data?.ir === "string") ir(e.data.ir); };
  document.addEventListener("visibilitychange", yaVio); addEventListener("online", pendientesYa); navigator.serviceWorker?.addEventListener("message", llega);
  (async () => {
    const de = lee(MARCA), yo = sesion().nombre; if (de && de !== yo) await apagar(); // entró la otra persona en este teléfono
    let aqui = await mirar();
    /* A veces el teléfono cambia su dirección solo: si ya había dicho que sí, se vuelve a apuntar */
    if (!DE_PRUEBA && de === yo && hay() && Notification.permission === "granted" && (aqui !== "prendidos" || Date.now() - Number(lee(VISTA)) > 2 * 864e5)) { try { await apuntar((await suscripcion(true))!); aqui = "prendidos"; } catch (e) { console.warn("avisos", e); } }
    if (vivo) cambia({ aqui }); yaVio();
  })();
  return () => { vivo = false; document.removeEventListener("visibilitychange", yaVio); removeEventListener("online", pendientesYa); navigator.serviceWorker?.removeEventListener("message", llega); };
}
