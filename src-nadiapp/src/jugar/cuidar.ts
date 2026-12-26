/* Cuidar a los hijitos: qué necesitan, qué tanto se han encariñado, cómo son y quién te acompaña */
import { useSyncExternalStore } from "react";
import { cambiar, mas, nada, NUESTRO, poner, useCol, useDoc, type Con } from "@/nube";
import { sesion } from "@/nube/sesion";
import { alguno, semilla } from "@/util/azar";
import { COMIDAS, pancita, type Hijito, type Salida } from "./hijito";

export type Hijo = Con<Hijito>;
export const TOPE = 6;
export const useHijitos = () => {
  const c = useCol<Hijito>("hijitos");
  return { ...c, valor: c.valor && [...c.valor].sort((a, b) => (a.creadoAt ?? 0) - (b.creadoAt ?? 0)) };
};
const H = 3600e3, uno = (n: number) => Math.max(0, Math.min(1, n));

/* ---------- Lo que necesitan, de 0 a 1 ---------- */
export type Falta = "panza" | "limpio" | "energia" | "animo";
export function comoEsta(h: Hijito, ahora = Date.now()): Record<Falta, number> {
  const s = new Date(ahora); if (s.getHours() < 7) s.setDate(s.getDate() - 1); s.setHours(7, 0, 0, 0); // en la noche duerme solito: a las 7 amanece descansado
  return {
    panza: pancita(h.comidaAt, ahora), limpio: h.banoAt ? uno(1 - (ahora - h.banoAt) / (60 * H)) : .5,
    energia: uno(1 - (ahora - Math.max(h.suenoAt ?? 0, +s)) / (18 * H)), animo: Math.max(h.mimoAt ?? 0, h.jugoAt ?? 0) ? uno(1 - (ahora - Math.max(h.mimoAt ?? 0, h.jugoAt ?? 0)) / (40 * H)) : .6,
  };
}
export const MAL: Record<Falta, number> = { panza: .5, limpio: .3, energia: .22, animo: .3 };
/** Lo que más le hace falta ahorita, o null si está bien. Dormido no pide nada */
export function urge(h: Hijito, ahora = Date.now()): Falta | null { if (duerme(h, ahora)) return null; const c = comoEsta(h, ahora), l = (Object.keys(MAL) as Falta[]).filter(k => c[k] < MAL[k]).sort((a, b) => c[a] / MAL[a] - c[b] / MAL[b]); return l[0] ?? null; }
export const esNoche = (ahora = Date.now()) => { const h = new Date(ahora).getHours(); return h >= 21 || h < 7; };
/** Duerme con la luz apagada, o de noche si nadie lo ha tocado en un rato */
export const duerme = (h: Hijito, ahora = Date.now()) => h.luz === false || (esNoche(ahora) && ahora - (h.mimoAt || 0) > 10 * 60e3 && ahora - (h.comidaAt || 0) > 10 * 60e3 && ahora - (h.jugoAt || 0) > 10 * 60e3 && ahora - (h.banoAt || 0) > 10 * 60e3);
export const estadoPanza = (p: number) => (p < .2 ? "Tiene mucha hambre" : p < .5 ? "Ya le está dando hambre" : p < .85 ? "Está contento" : "Tiene la pancita llena");
export function comoAnda(h: Hijito, ahora = Date.now()): string {
  if (fuera(h, ahora)) return `Anda de paseo ${enLugar(h.paseo!.lugar)}`; if (h.paseo) return "Ya llegó de su paseo"; if (duerme(h, ahora)) return "Está dormidito";
  const u = urge(h, ahora); return u === "panza" ? estadoPanza(pancita(h.comidaAt, ahora)) : u === "limpio" ? "Ya le toca un baño" : u === "energia" ? "Se le cierran los ojitos" : u === "animo" ? "Quiere jugar" : "Está contento";
}

/* ---------- Cariño y nivel ---------- */
const hasta = (n: number) => 10 * (n - 1) ** 2 + 10 * (n - 1); // cuánto cariño pide cada nivel: 0, 20, 60, 120, 200…
export function nivelDe(carino = 0) { const n = Math.floor((-10 + Math.sqrt(100 + 40 * Math.max(0, carino))) / 20) + 1, a = hasta(n), b = hasta(n + 1); return { n, p: (carino - a) / (b - a), faltan: b - carino }; }

/* ---------- Cómo es cada quien (sale de su id: siempre es igual) ---------- */
const num = (id: string) => [...id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);
export const CARACTER: { n: string; dice: string[] }[] = [
  { n: "Dormilón", dice: ["Cinco minutitos más…", "¿Y si nos dormimos?", "Soñé que volaba"] }, { n: "Glotón", dice: ["¿Eso se come?", "Huele a pan…", "Yo opino que otra galleta"] }, { n: "Juguetón", dice: ["¡A que no me alcanzas!", "¡La pelota, la pelota!", "¿Jugamos?"] },
  { n: "Penoso", dice: ["Hola… quedito", "No me veas tanto", "Me caes muy bien, pero shh"] }, { n: "Cariñoso", dice: ["Abrázame", "Te guardé un lugarcito", "Hoy también te quiero"] }, { n: "Travieso", dice: ["Yo no fui", "Escondí tu calcetín", "Jijiji"] },
];
export const caracterDe = (h: { id: string }) => CARACTER[num(h.id) % CARACTER.length];
export const favorita = (h: { id: string }) => COMIDAS[Math.floor(semilla(num(h.id)) * COMIDAS.length)][0];
export const noLeGusta = (h: { id: string }) => { const f = favorita(h), l = COMIDAS.filter(c => c[0] !== f); return l[Math.floor(semilla(num(h.id) + 9) * l.length)][0]; };
/** ¿Ya saben cuál es su favorita? Se descubre dándosela */
export const yaSabe = (h: Hijo) => (h.gustos?.[favorita(h)] ?? 0) > 0;
export function platica(h: Hijo, ahora = Date.now()): string {
  const u = urge(h, ahora), yo = sesion().nombre, otro = yo === "Nadia" ? "Luis" : "Nadia", l = [...caracterDe(h).dice, `¿Y ${otro}?`, "Aquí estoy"];
  if (u === "panza") return alguno(["Tengo hambre…", "Mi pancita hace grrr", "¿Me das algo?"]); if (u === "limpio") return alguno(["Creo que huelo a pies", "¿Hay burbujas hoy?", "Me metí en un charco"]); if (u === "energia") return alguno(["Se me cierran los ojitos", "¿Apagas la luz?", "Uaaaah…"]); if (u === "animo") return alguno(["Estoy aburrido", "¿Jugamos tantito?", "Te extrañé"]);
  if (h.comidaPor === otro && ahora - (h.comidaAt ?? 0) < 6 * H) l.push(`${otro} ya me dio de comer`, `${otro} me consintió hoy`); if (h.banoPor && ahora - (h.banoAt ?? 0) < 8 * H) l.push(`${h.banoPor === yo ? "Quedé" : h.banoPor + " me dejó"} rechinando de limpio`);
  if (h.creadoAt && new Date(ahora).getDate() === new Date(h.creadoAt).getDate() && ahora - h.creadoAt > 25 * 24 * H) l.push("¡Hoy cumplo mes con ustedes!"); return alguno(l);
}
/** El mismo día del mes en que llegó, cumple mes */
export const cumpleMes = (h: Hijito, ahora = Date.now()) => (h.creadoAt && new Date(h.creadoAt).getDate() === new Date(ahora).getDate() && ahora - h.creadoAt > 25 * 24 * H ? Math.round((ahora - h.creadoAt) / (30.44 * 24 * H)) : 0);

/* ---------- Guardar ---------- */
const doc = (h: { id: string }) => `hijitos/${h.id}`, cuenta = (n: number) => ({ carino: mas(n), [`cuidados.${sesion().nombre}`]: mas(1) });
export type Suceso = "come" | "bano" | "duerme" | "despierta" | "juega" | "viste" | "sale" | "llega" | "nace" | "cuarto" | "favorita";
export interface Nota { q: Suceso; de: string; x?: string }
const DIARIO = (id: string) => `${NUESTRO}/hijitos_diario/${id}`, ultimos = new Map<string, number>();
/** Su diario. Lo mismo dos veces seguidas en media hora se apunta una sola */
export function anotar(h: { id: string }, q: Suceso, x?: string) { const k = h.id + q + sesion().nombre, t = Date.now(); if (t - (ultimos.get(k) ?? 0) < 30 * 60e3 && q !== "llega" && q !== "sale") return; ultimos.set(k, t); poner(DIARIO(h.id), { e: { [t]: { q, de: sesion().nombre, ...(x ? { x } : {}) } } }).catch(() => {}); }
export function useDiario(id: string) { const e = useDoc<{ e: Record<string, Nota> }>(DIARIO(id)).valor?.e; return e ? Object.entries(e).map(([t, n]) => ({ t: Number(t), ...n })).sort((a, b) => b.t - a.t) : []; }
/** Cuando ya es muy largo se olvidan los días más viejos */
export const podarDiario = (id: string, l: { t: number }[]) => { if (l.length > 90) poner(DIARIO(id), { e: Object.fromEntries(l.slice(60).map(x => [x.t, nada()])) }).catch(() => {}); };

export function darDeComer(h: Hijo, comida: string) {
  const f = comida === favorita(h); if (f && !yaSabe(h)) anotar(h, "favorita", comida); else anotar(h, "come", comida);
  return cambiar(doc(h), { comidaAt: Date.now(), comidaPor: sesion().nombre, ultimaComida: comida, [`gustos.${comida}`]: mas(1), luz: true, ...cuenta(f ? 8 : 4) });
}
export const apapachar = (h: Hijo, cuanto = 2) => cambiar(doc(h), { mimoAt: Date.now(), mimoPor: sesion().nombre, luz: true, ...cuenta(cuanto) });
export const banar = (h: Hijo) => { anotar(h, "bano"); return cambiar(doc(h), { banoAt: Date.now(), banoPor: sesion().nombre, luz: true, ...cuenta(6) }); };
export const luz = (h: Hijo, si: boolean) => { anotar(h, si ? "despierta" : "duerme"); return cambiar(doc(h), si ? { luz: true, mimoAt: Date.now() } : { luz: false, suenoAt: Date.now(), suenoPor: sesion().nombre, ...cuenta(4) }); };
export const jugo = (h: Hijo, cuanto = 2) => { anotar(h, "juega"); return cambiar(doc(h), { jugoAt: Date.now(), jugoPor: sesion().nombre, luz: true, ...cuenta(cuanto) }); };
export const vestir = (h: Hijo, zona: string, prenda: string) => { if (prenda) anotar(h, "viste", prenda); return cambiar(doc(h), { [`ropa.${zona}`]: prenda }); };
export const decorar = (h: Hijo, escena: string) => { anotar(h, "cuarto", escena); return cambiar(doc(h), { escena }); };

/* ---------- Los paseos ---------- */
const conEl = (l: string) => /^(z[oó]calo|bosque|zool[oó]gico|parque|lago|mercado|museo|centro|jard[ií]n|estadio|teatro|cerro|mirador|balneario|acuario|hotel)\b/i.test(l);
/** "a Cuetzalan", "al Zócalo", "a la Luna" */
export const aLugar = (l: string) => (conEl(l) ? `al ${l}` : `a ${l}`);
export const enLugar = (l: string) => (conEl(l) ? `en el ${l}` : `en ${l}`);
export const fuera = (h: Hijito, ahora = Date.now()) => !!h.paseo && h.paseo.hasta > ahora;
export const salir = (h: Hijo, lugar: string, horas: number, trae: string) => { anotar(h, "sale", lugar); return cambiar(doc(h), { paseo: { lugar, desde: Date.now(), hasta: Date.now() + horas * H, trae, por: sesion().nombre } satisfies Salida, luz: true }); };
export const recibir = (h: Hijo) => { const p = h.paseo!; anotar(h, "llega", p.trae); return cambiar(doc(h), { paseo: nada(), [`tesoros.${p.trae}`]: mas(1), jugoAt: Date.now(), ...cuenta(8) }); };

/* ---------- El que te acompaña (se recuerda en cada teléfono) ---------- */
const oyentes = new Set<() => void>();
const leer = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const avisa = () => oyentes.forEach(f => f());
export const useGuardado = (llave: string) => useSyncExternalStore(f => { oyentes.add(f); return () => oyentes.delete(f); }, () => leer(llave));
export function guardar(llave: string, valor: string | null) { try { valor == null ? localStorage.removeItem(llave) : localStorage.setItem(llave, valor); } catch { /* nada */ } avisa(); }
export const ACOMPANANTE = "nadiapp-acompanante", PASEO = "nadiapp-paseo"; // PASEO: null = sí, "no" = no
/** El que escogiste. Si anda de paseo, lo cubre alguno que sí esté en casa */
export function useAcompanante(): Hijo | null | undefined {
  const l = useHijitos().valor, id = useGuardado(ACOMPANANTE);
  if (l === undefined) return undefined; const en = l.filter(h => !fuera(h));
  return en.find(h => h.id === id) ?? en[0] ?? null;
}
