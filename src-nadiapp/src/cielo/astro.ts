/* El cielo de la Ciudad de México a cualquier hora: dónde van el sol
   y la luna (de verdad) y de qué color está todo. */
import { getMoonIllumination, getMoonPosition, getPosition } from "suncalc";
const LAT = 19.43, LON = -99.13;

export interface Paleta { c1: string; c2: string; c3: string; monte: string; popo: string; nieve: string; cerro: string; ciudad: string; mata: string; muro: string; canto: string; nube: string; ropa: number; ventanas: number; estrellas: number }
export interface Cielo { sol: { x: number; y: number; alt: number }; luna: { x: number; y: number; alt: number; fase: number; luz: number; crece: boolean }; p: Paleta; noche: boolean }

const hex = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export function mezcla(a: string, b: string, t: number) {
  const x = hex(a), y = hex(b);
  return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join("");
}

/* altura del sol → colores */
const CUADROS: [number, Paleta][] = [
  [-16, { c1: "#0c0a29", c2: "#1c1754", c3: "#4b3480", monte: "#2a2164", popo: "#31276f", nieve: "#8f8bd0", cerro: "#1a1547", ciudad: "#130f36", mata: "#0f1a33", muro: "#15122e", canto: "#3a3170", nube: "#3c3478", ropa: .66, ventanas: 1, estrellas: 1 }],
  [-9, { c1: "#17124c", c2: "#40297f", c3: "#ab4f92", monte: "#3a2873", popo: "#432f7e", nieve: "#bb9bd8", cerro: "#241a56", ciudad: "#1b1446", mata: "#14203d", muro: "#15122e", canto: "#46387e", nube: "#6d4490", ropa: .74, ventanas: 1, estrellas: .75 }],
  [-3, { c1: "#3a2f90", c2: "#a84b95", c3: "#ff9868", monte: "#563781", popo: "#62408c", nieve: "#ffc0b2", cerro: "#3a2865", ciudad: "#2c1e55", mata: "#22314f", muro: "#2c2454", canto: "#6a5296", nube: "#ec7f96", ropa: .86, ventanas: .9, estrellas: .12 }],
  [3, { c1: "#5468c0", c2: "#e091b0", c3: "#ffcf96", monte: "#7a68b0", popo: "#8773ba", nieve: "#ffe6da", cerro: "#665f9c", ciudad: "#544f88", mata: "#4c6a72", muro: "#cfc4e6", canto: "#e6dcf5", nube: "#ffd3cc", ropa: .96, ventanas: .35, estrellas: 0 }],
  [12, { c1: "#3582cf", c2: "#8fc3ec", c3: "#f6e2d2", monte: "#7a97cb", popo: "#88a5d6", nieve: "#ffffff", cerro: "#7199a6", ciudad: "#8494bd", mata: "#4f9079", muro: "#efedf8", canto: "#cbc0e6", nube: "#ffffff", ropa: 1, ventanas: 0, estrellas: 0 }],
  [38, { c1: "#2673c4", c2: "#74b4e8", c3: "#dcecf7", monte: "#6a8fc6", popo: "#799dd1", nieve: "#ffffff", cerro: "#5f9c84", ciudad: "#8f9fc6", mata: "#3f8f6c", muro: "#efedf8", canto: "#c9bee6", nube: "#ffffff", ropa: 1, ventanas: 0, estrellas: 0 }],
];
function paleta(alt: number): Paleta {
  if (alt <= CUADROS[0][0]) return CUADROS[0][1];
  const u = CUADROS[CUADROS.length - 1]; if (alt >= u[0]) return u[1];
  const i = CUADROS.findIndex(c => c[0] > alt), [a, pa] = CUADROS[i - 1], [b, pb] = CUADROS[i];
  const t = (alt - a) / (b - a), r: any = {};
  for (const k of Object.keys(pa) as (keyof Paleta)[]) r[k] = typeof pa[k] === "number" ? (pa[k] as number) + ((pb[k] as number) - (pa[k] as number)) * t : mezcla(pa[k] as string, pb[k] as string, t);
  return r;
}
/* El mirador ve hacia el oriente: el sol y la luna salen por la izquierda, detrás del Izta */
const HORIZONTE = 0.665, TECHO = 0.41; // nunca pasan detrás del saludo
const lugar = (az: number, alt: number) => ({ x: (az - 62) / 236, y: HORIZONTE - Math.sign(alt) * Math.pow(Math.abs(alt) / 78, .82) * (HORIZONTE - TECHO), alt });

export function cieloDe(f: Date): Cielo {
  const s = getPosition(f, LAT, LON) as any, l = getMoonPosition(f, LAT, LON) as any, i = getMoonIllumination(f) as any;
  return { sol: lugar(s.azimuth, s.altitude), luna: { ...lugar(l.azimuth, l.altitude), fase: i.phase, luz: i.fraction, crece: i.phase < .5 }, p: paleta(s.altitude), noche: s.altitude < -4 };
}
export function nombreLuna(fase: number, luz: number) {
  if (luz > .97) return "luna llena"; if (luz < .03) return "luna nueva";
  if (luz > .4 && luz < .6) return fase < .5 ? "cuarto creciente" : "cuarto menguante";
  return fase < .5 ? "luna creciente" : "luna menguante";
}
/** El pedazo iluminado de la luna, en un círculo de radio 1 */
export function formaLuna(fase: number, luz: number) {
  const k = Math.abs(1 - 2 * luz), panza = luz > .5 ? 1 : 0, d = fase < .5 ? 1 : 0;
  return `M0 -1A1 1 0 0 ${d} 0 1A${k.toFixed(3)} 1 0 0 ${panza ? d : 1 - d} 0 -1Z`;
}

export type Temporada = "nochebuena" | "jacaranda" | "cempasuchil" | "bugambilia";
export function temporada(f = new Date()): Temporada {
  const m = f.getMonth() + 1, d = f.getDate();
  if (m === 12 || (m === 1 && d <= 6)) return "nochebuena";
  if ((m === 2 && d >= 15) || m === 3 || (m === 4 && d <= 20)) return "jacaranda";
  if ((m === 10 && d >= 18) || (m === 11 && d <= 4)) return "cempasuchil";
  return "bugambilia";
}
