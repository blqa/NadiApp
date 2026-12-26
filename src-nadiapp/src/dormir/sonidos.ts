/* Todo lo que puede sonar para dormir. Los mp3 están en  mp3/  y se bajan solo cuando se usan.
   seg: cuánto dura la vuelta. ritmo: ver mezclar.ts */
import type { Ruido } from "./mezclar";

export type Id = "lluvia" | "tormenta" | "mar" | "rio" | "viento" | "fogata" | "grillos" | "pajaritos" | "tren" | "ventilador" | "ronroneo" | "latido" | "cajita" | "blanco" | "rosa" | "cafe";
export type Mezcla = Partial<Record<Id, number>>;
export interface Sonido { n: string; con: string; seg: number; ritmo?: { p: number; q: number }; ruido?: Ruido }

export const SONIDOS: Record<Id, Sonido> = {
  lluvia: { n: "Lluvia", con: "lluvia", seg: 49 },
  tormenta: { n: "Tormenta", con: "tormenta", seg: 47 },
  viento: { n: "Viento", con: "viento", seg: 48 },
  mar: { n: "Mar", con: "mar", seg: 88 },
  rio: { n: "Río", con: "río", seg: 44 },
  fogata: { n: "Fogata", con: "fogata", seg: 46 },
  grillos: { n: "Grillos", con: "grillos", seg: 40.255 },
  pajaritos: { n: "Pajaritos", con: "pajaritos", seg: 50 },
  tren: { n: "Tren", con: "tren", seg: 45, ritmo: { p: 45 / 28, q: 0 } },
  ventilador: { n: "Ventilador", con: "ventilador", seg: 43 },
  ronroneo: { n: "Ronroneo", con: "ronroneo", seg: 45, ritmo: { p: 45 / 14, q: 3.19 } },
  latido: { n: "Latido", con: "latidos", seg: 45, ritmo: { p: 45 / 42, q: .95 } },
  cajita: { n: "Cajita", con: "cajita de música", seg: 90, ritmo: { p: 2.5 / 3, q: .3 } },
  blanco: { n: "Ruido blanco", con: "ruido blanco", seg: 29, ruido: "blanco" },
  rosa: { n: "Ruido rosa", con: "ruido rosa", seg: 29, ruido: "rosa" },
  cafe: { n: "Ruido café", con: "ruido café", seg: 29, ruido: "cafe" },
};
export const GRUPOS: { n: string; ids: Id[] }[] = [
  { n: "Afuera", ids: ["lluvia", "tormenta", "viento", "mar", "rio", "grillos", "pajaritos", "tren"] },
  { n: "Cerquita", ids: ["fogata", "ronroneo", "latido", "cajita"] },
  { n: "Ruido parejo", ids: ["ventilador", "blanco", "rosa", "cafe"] },
];
/** Los truenos vienen aparte, para que no caigan siempre igual: cuatro, uno cada 14 segundos */
export const TRUENOS = { cuantos: 4, cada: 14, dura: 11.5 };

export interface Hecha { id: string; n: string; m: Mezcla }
/** Mezclas de la casa */
export const deLaCasa = (otro: string): Hecha[] => [
  { id: "ventana", n: "Lluvia en la ventana", m: { lluvia: .65, cafe: .3 } },
  { id: "tormenta", n: "Tormenta a lo lejos", m: { tormenta: .6, viento: .35 } },
  { id: "playa", n: "Fogata en la playa", m: { fogata: .6, mar: .5 } },
  { id: "abrazo", n: `En el pecho de ${otro}`, m: { latido: .6, lluvia: .35 } },
  { id: "campo", n: "Noche en el campo", m: { grillos: .4, viento: .35, rio: .3 } },
  { id: "gato", n: "Siesta con un gatito", m: { ronroneo: .55, lluvia: .35 } },
  { id: "tren", n: "Tren de noche", m: { tren: .55, lluvia: .35 } },
  { id: "cuna", n: "Cajita de música", m: { cajita: .5, lluvia: .3 } },
  { id: "parejo", n: "Ruido suavecito", m: { cafe: .6, rosa: .35 } },
];

const orden = (m: Mezcla) => (Object.entries(m) as [Id, number][]).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
export const iguales = (a: Mezcla, b: Mezcla) => { const x = orden(a), y = orden(b); return x.length === y.length && x.every(([k, v]) => Math.abs((b[k] ?? 0) - v) < .02); };
/** "Lluvia con fogata", "Lluvia, mar y grillos"… */
export function nombreDe(m: Mezcla, hechas: Hecha[] = []): string {
  const h = hechas.find(x => iguales(x.m, m)); if (h) return h.n;
  const l = orden(m).map(([k]) => SONIDOS[k].con); if (!l.length) return "Silencio";
  const t = l.length === 1 ? l[0] : l.length === 2 ? `${l[0]} con ${l[1]}` : l.length === 3 ? `${l[0]}, ${l[1]} y ${l[2]}` : `${l[0]}, ${l[1]} y ${l.length - 2} más`;
  return t[0].toUpperCase() + t.slice(1);
}
/** De quién son las grabaciones (hay que decirlo: así lo piden sus licencias): nombre, autor, licencia y de dónde salió */
const FS = "https://freesound.org/people/", BY = "CC BY", CERO = "CC0", LIBRE = "dominio público";
export const CREDITOS: [string, string, string, string][] = [
  ["Lluvia", "alex36917", BY, FS + "alex36917/sounds/524605/"], ["Truenos", "Digifish music", BY, FS + "digifishmusic/sounds/41739/"], ["Mar", "Luftrum", BY, FS + "Luftrum/sounds/48412/"], ["Tren", "SDLx", "CC BY 3.0", FS + "SDLx/sounds/259988/"],
  ["Viento", "felix.blume", CERO, FS + "felix.blume/sounds/217506/"], ["Río", "gluckose", CERO, FS + "gluckose/sounds/333987/"], ["Pajaritos", "kvgarlic", CERO, FS + "kvgarlic/sounds/156826/"], ["Fogata", "ezwa", LIBRE, "https://soundbible.com/1543-Fireplace.html"], ["Grillos", "Lisa Redfern", LIBRE, "https://soundbible.com/2083-Crickets-Chirping-At-Night.html"],
];
