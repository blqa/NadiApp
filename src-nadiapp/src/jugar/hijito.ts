/* Los hijitos: sus colores y su dibujo (diseños originales de NadiApp). */
import { ROPA, type Puesta } from "./ropa";
export const COLORES: Record<string, { nombre: string; c: string; panza: string; oscuro: string }> = {
  lila:    { nombre: "Lila",    c: "#b79cf2", panza: "#e4d8fd", oscuro: "#8b6fd6" },
  rosa:    { nombre: "Rosa",    c: "#f5a3c4", panza: "#fdd9e7", oscuro: "#dc6f9a" },
  menta:   { nombre: "Menta",   c: "#8fdcc2", panza: "#d2f4e8", oscuro: "#56b994" },
  cielo:   { nombre: "Cielo",   c: "#90c6f5", panza: "#d6eafd", oscuro: "#5a9be0" },
  durazno: { nombre: "Durazno", c: "#ffb98f", panza: "#ffe3d1", oscuro: "#ec8a5a" },
  limon:   { nombre: "Limón",   c: "#f0d96a", panza: "#fbf0bb", oscuro: "#cdb033" },
  coral:   { nombre: "Coral",   c: "#ff9a8f", panza: "#ffdcd6", oscuro: "#e06a5e" },
  choco:   { nombre: "Chocolate", c: "#bd8a68", panza: "#f0d8c2", oscuro: "#8f5f40" },
  nieve:   { nombre: "Nieve",   c: "#f4f1fc", panza: "#ffffff", oscuro: "#c9c0e4" },
  noche:   { nombre: "Noche",   c: "#6f66c4", panza: "#b9b2ee", oscuro: "#4b438f" },
};

/* ---------- El dibujo ----------
   Todos comparten el mismo molde (64 × 66, los ojos y los pies en el mismo lugar): por eso
   la ropa y los movimientos le quedan a cualquiera. Cada especie pone sus orejas, su cuerpo y sus detalles. */
let n = 0;
export const ESPECIES: Record<string, string> = { marcianito: "Marcianito", lunito: "Lunito", ajolote: "Ajolotito", gatito: "Gatito", dragon: "Dragoncito", osito: "Osito", fantasma: "Fantasmita" };
type K = { c: string; panza: string; oscuro: string };
interface Molde { orejas: (k: K) => string; cuerpo: string; brazos?: (k: K) => string; panza: (k: K) => string; marcas?: (k: K) => string; nariz?: (k: K) => string; ojos?: "lunito"; sinPies?: boolean; relleno?: (k: K) => string }
const lado = (i: string, d: string) => `<g class="hj-oreja hj-oreja-i">${i}</g><g class="hj-oreja hj-oreja-d">${d}</g>`, espejo = (t: string) => `<g transform="matrix(-1 0 0 1 64 0)">${t}</g>`;
const estrella = (x: number, y: number, r: number) => `<path d="M${x} ${y - r} L${x + r * .3} ${y - r * .3} L${x + r} ${y} L${x + r * .3} ${y + r * .3} L${x} ${y + r} L${x - r * .3} ${y + r * .3} L${x - r} ${y} L${x - r * .3} ${y - r * .3}Z" fill="#fff" opacity=".75"/>`;
const GORDITO = "M32 17 C46 17 54 27 55.5 41 C57 54 48 61 32 61 C16 61 7 54 8.5 41 C10 27 18 17 32 17Z", BRAZOS = (k: K) => `<g class="hj-brazo hj-brazo-i"><ellipse cx="8.5" cy="44" rx="4.2" ry="6" transform="rotate(30 8.5 44)" fill="${k.c}"/></g><g class="hj-brazo hj-brazo-d"><ellipse cx="55.5" cy="44" rx="4.2" ry="6" transform="rotate(-30 55.5 44)" fill="${k.c}"/></g>`, PANZA = (k: K) => `<ellipse cx="32" cy="51" rx="11" ry="7.5" fill="${k.panza}" opacity=".9"/>`;
const MOLDES: Record<string, Molde> = {
  /* Redondito, con orejitas largas que brillan en la punta y panza con estrellita */
  lunito: {
    ojos: "lunito", cuerpo: "M32 16 C49 16 56 28 56 39 C56 52 46 60 32 60 C18 60 8 52 8 39 C8 28 15 16 32 16Z",
    orejas: k => lado(`<ellipse cx="21" cy="15" rx="5.8" ry="12" transform="rotate(-20 21 15)" fill="${k.c}"/><ellipse cx="21" cy="16" rx="3" ry="8" transform="rotate(-20 21 16)" fill="${k.panza}"/><circle class="hj-luz" cx="17.2" cy="4.4" r="2.6" fill="#fff3a6"/>`, `<ellipse cx="43" cy="15" rx="5.8" ry="12" transform="rotate(20 43 15)" fill="${k.c}"/><ellipse cx="43" cy="16" rx="3" ry="8" transform="rotate(20 43 16)" fill="${k.panza}"/><circle class="hj-luz" cx="46.8" cy="4.4" r="2.6" fill="#fff3a6"/>`),
    brazos: k => `<g class="hj-brazo hj-brazo-i"><ellipse cx="10" cy="42" rx="4" ry="6.5" transform="rotate(25 10 42)" fill="${k.oscuro}"/></g><g class="hj-brazo hj-brazo-d"><ellipse cx="54" cy="42" rx="4" ry="6.5" transform="rotate(-25 54 42)" fill="${k.oscuro}"/></g>`,
    panza: k => `<ellipse cx="32" cy="48" rx="13" ry="9.5" fill="${k.panza}"/><path d="M32 44.2 L33.1 46.8 L35.9 47 L33.8 48.8 L34.4 51.5 L32 50.1 L29.6 51.5 L30.2 48.8 L28.1 47 L30.9 46.8Z" fill="#fff" opacity=".85"/>`,
  },
  /* Gordito tipo gomita, dos antenitas con bolitas de luz y pecas de estrellitas */
  marcianito: {
    cuerpo: GORDITO, panza: PANZA, marcas: () => estrella(22, 24, 1.8) + estrella(43, 22.5, 1.4) + estrella(32, 21, 1.1),
    orejas: k => lado(`<path d="M26 19 C24 12 18 10 15 6" fill="none" stroke="${k.oscuro}" stroke-width="2.4" stroke-linecap="round"/><circle class="hj-luz" cx="14.5" cy="5.5" r="3.4" fill="#ffe680"/><circle cx="13.6" cy="4.6" r="1.1" fill="#fff"/>`, `<path d="M38 19 C40 12 46 10 49 6" fill="none" stroke="${k.oscuro}" stroke-width="2.4" stroke-linecap="round"/><circle class="hj-luz" cx="49.5" cy="5.5" r="3.4" fill="#ffb3d1"/><circle cx="48.6" cy="4.6" r="1.1" fill="#fff"/>`),
  },
  /* Cabezón, con sus branquias de plumita y cola de agua */
  ajolote: {
    cuerpo: "M32 18C48 18 57 28 57 41C57 54 47 61 32 61C17 61 7 54 7 41C7 28 16 18 32 18Z", panza: PANZA, marcas: k => `<g fill="${k.oscuro}" opacity=".5"><circle cx="27" cy="22.500" r="1.100"/><circle cx="33" cy="21" r="1.300"/><circle cx="38.500" cy="23" r="1"/></g>`,
    orejas: k => { const a = `<g fill="none" stroke="#ff7fa8" stroke-width="3.400" stroke-linecap="round"><path d="M16 27C11 23 8 19 8 13"/><path d="M12 33C7 31 3 28 1.500 23"/><path d="M9.500 40C5 40 1 38.500 -1.500 35"/></g><g fill="#ffb8d0"><circle cx="8" cy="12.500" r="2.300"/><circle cx="1.300" cy="22.500" r="2.300"/><circle cx="-1.800" cy="34.500" r="2.200"/><circle cx="11.500" cy="19.500" r="1.400"/><circle cx="6" cy="28" r="1.400"/><circle cx="4" cy="38" r="1.300"/></g>`; return `<path class="hj-cola" d="M47 57C58 58 65 51 64 41C60 46 54 47 49 47Z" fill="${k.oscuro}"/>` + lado(a, espejo(a)); },
  },
  gatito: {
    cuerpo: GORDITO, panza: PANZA, marcas: k => `<path d="M32 18.500V24M26.500 20V24M37.500 20V24" stroke="${k.oscuro}" stroke-width="2.200" stroke-linecap="round"/>`,
    orejas: k => { const a = `<path d="M10.500 32L9.500 9.500C9.500 7 12 6 14 7.300L30 18Z" fill="${k.c}"/><path d="M13.500 25L13 12.500L22.500 19Z" fill="#ffb3c9"/>`; return `<path class="hj-cola" d="M50 57C62 58 65 47 59 40" fill="none" stroke="${k.oscuro}" stroke-width="5.400" stroke-linecap="round"/>` + lado(a, espejo(a)); },
    nariz: k => `<path d="M29.900 39.300H34.100L32 41.700Z" fill="#ff6f96"/><path d="M13 39L5 37.500M13 42.500L5.500 43.500M51 39L59 37.500M51 42.500L58.500 43.500" stroke="${k.oscuro}" stroke-width="1.300" stroke-linecap="round" opacity=".8"/>`,
  },
  /* Alitas que se mueven, cuernitos y una cola que termina en corazón */
  dragon: {
    cuerpo: GORDITO, panza: k => `<ellipse cx="32" cy="50.500" rx="12" ry="8.500" fill="${k.panza}"/><path d="M22.500 47.500Q32 50.500 41.500 47.500M21.500 52Q32 55 42.500 52" stroke="${k.oscuro}" stroke-width="1.200" fill="none" opacity=".45"/>`,
    orejas: k => { const c = `<path d="M22 21L14.500 7.500C14 6 16 5 17.500 6L29 17Z" fill="#fff0c2"/><path d="M17 12L22 10.500M19.500 16L25.500 14" stroke="#e5c983" stroke-width="1.300"/>`, w = `<path d="M13 45C1 41 -4 31 -2 21C4 23 6 25 8 29C10 26 13 28 15 33Z" fill="${k.oscuro}"/>`; return `<path class="hj-cola" d="M49 58C60 59 63 53 61.500 47" fill="none" stroke="${k.c}" stroke-width="5.200" stroke-linecap="round"/><path class="hj-cola" d="M61 48.500C56 45.500 55.500 41 58.500 40.500C60 40.300 61 41.800 61 41.800C61 41.800 62 40.300 63.500 40.500C66.500 41 66 45.500 61 48.500Z" fill="#ff6f96"/><g class="hj-ala hj-ala-i">${w}</g><g class="hj-ala hj-ala-d">${espejo(w)}</g>` + lado(c, espejo(c)); },
    marcas: k => `<path d="M28.500 18.300L30.500 13.500L32.500 18L34.500 13.500L36 18.500Z" fill="${k.oscuro}"/>`, nariz: k => `<g fill="${k.oscuro}"><circle cx="30.200" cy="40.300" r=".9"/><circle cx="33.800" cy="40.300" r=".9"/></g>`,
  },
  osito: {
    cuerpo: GORDITO, panza: PANZA, orejas: k => { const a = `<circle cx="14.500" cy="19.500" r="8" fill="${k.c}"/><circle cx="14.500" cy="19.500" r="4.400" fill="${k.panza}"/>`; return lado(a, espejo(a)); },
    nariz: k => `<ellipse cx="32" cy="43" rx="8.600" ry="6.200" fill="${k.panza}"/><ellipse cx="32" cy="39.800" rx="2.700" ry="1.900" fill="#2b1d2c"/>`,
  },
  /* Flota, y abajo es de olitas */
  fantasma: {
    cuerpo: "M32 13C47 13 55 25 55 41V57C55 62.500 51 63 48.300 59.500C46 56.500 43 57 40.500 60C38 63 35 63 32 59.500C29 63 26 63 23.500 60C21 57 18 56.500 15.700 59.500C13 63 9 62.500 9 57V41C9 25 17 13 32 13Z", sinPies: true, panza: () => "", orejas: () => "",
    brazos: k => `<g class="hj-brazo hj-brazo-i"><ellipse cx="8" cy="43" rx="4" ry="5.500" transform="rotate(38 8 43)" fill="${k.c}"/></g><g class="hj-brazo hj-brazo-d"><ellipse cx="56" cy="43" rx="4" ry="5.500" transform="rotate(-38 56 43)" fill="${k.c}"/></g>`, relleno: k => `<path d="M32 13C47 13 55 25 55 41V57C55 62.500 51 63 48.300 59.500C50 45 47 22 32 13Z" fill="${k.oscuro}" opacity=".22"/>`,
  },
};
const OJOS = {
  lunito: `<g class="hj-ojos"><ellipse cx="24" cy="33" rx="5" ry="6" fill="#fff"/><ellipse cx="40" cy="33" rx="5" ry="6" fill="#fff"/><g class="hj-pupilas"><circle cx="24.8" cy="34" r="3.3" fill="#2b1d2c"/><circle cx="40.8" cy="34" r="3.3" fill="#2b1d2c"/><circle cx="26" cy="32.4" r="1.2" fill="#fff"/><circle cx="42" cy="32.4" r="1.2" fill="#fff"/></g></g><g class="hj-ojos-felices" fill="none" stroke="#2b1d2c" stroke-width="2.2" stroke-linecap="round"><path d="M19.5 34 Q24 29 28.5 34"/><path d="M35.5 34 Q40 29 44.5 34"/></g><g class="hj-ojos-dormidos" fill="none" stroke="#2b1d2c" stroke-width="2" stroke-linecap="round"><path d="M19.5 33 Q24 36.5 28.5 33"/><path d="M35.5 33 Q40 36.5 44.5 33"/></g>`,
  todos: `<g class="hj-ojos"><ellipse cx="23.5" cy="34" rx="6.2" ry="6.8" fill="#fff"/><ellipse cx="40.5" cy="34" rx="6.2" ry="6.8" fill="#fff"/><g class="hj-pupilas"><ellipse cx="24.3" cy="35" rx="4.3" ry="4.8" fill="#2b1d2c"/><ellipse cx="41.3" cy="35" rx="4.3" ry="4.8" fill="#2b1d2c"/><circle cx="25.9" cy="33" r="1.6" fill="#fff"/><circle cx="42.9" cy="33" r="1.6" fill="#fff"/><circle cx="23" cy="37" r=".7" fill="#fff"/><circle cx="40" cy="37" r=".7" fill="#fff"/></g></g><g class="hj-ojos-felices" fill="none" stroke="#2b1d2c" stroke-width="2.3" stroke-linecap="round"><path d="M18 35 Q23.5 29 29 35"/><path d="M35 35 Q40.5 29 46 35"/></g><g class="hj-ojos-dormidos" fill="none" stroke="#2b1d2c" stroke-width="2" stroke-linecap="round"><path d="M18 34 Q23.5 38 29 34"/><path d="M35 34 Q40.5 38 46 34"/></g>`,
};
export interface Extra { ropa?: Puesta; bebe?: boolean }
export function dibujo(color: string, especie?: string, x: Extra = {}): string {
  const k = COLORES[color] || COLORES.cielo, m = MOLDES[especie ?? "marcianito"] ?? MOLDES.marcianito, id = "hj" + (++n), lu = m.ojos === "lunito", r = (z: "cabeza" | "cara" | "cuello") => ROPA[x.ropa?.[z] ?? ""], p = [r("cuello"), r("cara"), r("cabeza")], cy = lu ? 40 : 42, cx = lu ? 17 : 15.5;
  const dentro = `${p.map(y => y?.atras ?? "").join("")}${m.sinPies ? "" : `<g class="hj-pie hj-pie-i"><ellipse cx="23" cy="59.300" rx="6.300" ry="3.700" fill="${k.oscuro}"/></g><g class="hj-pie hj-pie-d"><ellipse cx="41" cy="59.300" rx="6.300" ry="3.700" fill="${k.oscuro}"/></g>`}${m.orejas(k)}${(m.brazos ?? BRAZOS)(k)}
    <path d="${m.cuerpo}" fill="${k.c}"/>${m.relleno?.(k) ?? ""}<path d="${m.cuerpo}" fill="url(#${id}b)"/>${m.marcas?.(k) ?? ""}${m.panza(k)}
    <g class="hj-mugre" fill="#6b4a30"><path d="M15 50C13 46 18 44 20 47C24 46 25 51 21 52C19 55 15 54 15 50Z"/><path d="M44 25C43 22 47 21 48 23.500C51 23 51.500 27 48.500 27.500C46.500 29 44 28 44 25Z"/><path d="M43 55C41.500 52 46 50.500 47.500 53C50 53 50 57 47 57C45 58.500 43 57.500 43 55Z"/><circle cx="19" cy="27" r="1.700"/><circle cx="52" cy="38" r="1.500"/></g>
    ${p[0]?.sobre ?? ""}<ellipse class="hj-cachete" cx="${cx}" cy="${cy}" rx="3.5" ry="2.25" fill="#ff7aa0" opacity=".5"/><ellipse class="hj-cachete" cx="${64 - cx}" cy="${cy}" rx="3.5" ry="2.25" fill="#ff7aa0" opacity=".5"/>
    ${p[1]?.bajo ?? ""}${m.nariz?.(k) ?? ""}${lu ? OJOS.lunito : OJOS.todos}
    <g${lu ? "" : ' transform="translate(0 2.500)"'}><path class="hj-boca" d="M28.800 40.500 Q32 43.800 35.200 40.500" fill="none" stroke="#2b1d2c" stroke-width="1.8" stroke-linecap="round"/><g class="hj-boca-abierta"><path d="M28 40 Q32 46.500 36 40Z" fill="#6b2a3a" stroke="#6b2a3a" stroke-width="1.200" stroke-linejoin="round"/><ellipse cx="32" cy="42.900" rx="2" ry="1.100" fill="#ff8fab"/></g><path class="hj-boca-triste" d="M28.800 42.500 Q32 40 35.200 42.500" fill="none" stroke="#2b1d2c" stroke-width="1.8" stroke-linecap="round"/></g>
    ${x.bebe ? `<g class="hj-chupon"><ellipse cx="32" cy="44" rx="5.600" ry="3.700" fill="#fff"/><circle cx="32" cy="44" r="2.300" fill="#ffcf4a"/><circle cx="32" cy="48" r="2.700" fill="none" stroke="#7fd0b5" stroke-width="1.500"/></g>` : ""}${p[1]?.sobre ?? ""}${p[2]?.sobre ?? ""}`;
  return `<svg class="hj-svg${m.sinPies ? " hj-flota" : ""}" viewBox="0 0 64 66" aria-hidden="true"><defs><radialGradient id="${id}b" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".4"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
    <ellipse class="hj-sombra" cx="32" cy="63" rx="${x.bebe ? 12 : 16}" ry="2.6" fill="#2b1d2c" opacity=".16"/>${x.bebe ? '<g transform="translate(32 62) scale(.76) translate(-32 -62)">' : ""}<g class="hj-cuerpo-todo">${dentro}</g>${x.bebe ? "</g>" : ""}</svg>`;
}
/** Un hijito con todo y su ropa */
export const esBebe = (h: { nacioAt?: number }) => !!h.nacioAt && Date.now() - h.nacioAt < 3 * 864e5;
export const dibujoDe = (h: { color: string; especie?: string; ropa?: Puesta; nacioAt?: number }) => dibujo(h.color, h.especie ?? "lunito", { ropa: h.ropa, bebe: esBebe(h) });

/** La llave es la que se guarda; el dibujo está en Mascota.tsx */
export const COMIDAS: [string, string][] = [["🍓", "Fresa"], ["🍪", "Galleta"], ["🍙", "Onigiri"], ["🌮", "Taco"], ["🥐", "Concha"], ["🍉", "Sandía"], ["🌽", "Elote"], ["🥛", "Leche"], ["🍦", "Helado"]];
const HAMBRE_H = 4; // a las 4 horas sin comer ya tiene hambre
/** Qué tan llena está la pancita, de 0 a 1 */
export function pancita(comidaAt?: number, ahora = Date.now()) {
  if (!comidaAt) return 0.3;
  return Math.max(0, 1 - (ahora - comidaAt) / (HAMBRE_H * 2 * 3600e3));
}
export interface Hijito { nombre: string; color: string; especie?: string; creadoAt?: number; creadoPor?: string; comidaAt?: number; comidaPor?: string; ultimaComida?: string; carino?: number; mimoAt?: number; mimoPor?: string;
  nacioAt?: number; banoAt?: number; banoPor?: string; suenoAt?: number; suenoPor?: string; luz?: boolean; jugoAt?: number; jugoPor?: string;
  ropa?: Puesta; escena?: string; gustos?: Record<string, number>; cuidados?: Record<string, number>; tesoros?: Record<string, number>; paseo?: Salida | null }
export interface Salida { lugar: string; desde: number; hasta: number; trae: string; por: string }
