/* Los hijitos: sus colores y su dibujo (diseños originales de NadiApp). */
export const COLORES: Record<string, { nombre: string; c: string; panza: string; oscuro: string }> = {
  lila:    { nombre: "Lila",    c: "#b79cf2", panza: "#e4d8fd", oscuro: "#8b6fd6" },
  rosa:    { nombre: "Rosa",    c: "#f5a3c4", panza: "#fdd9e7", oscuro: "#dc6f9a" },
  menta:   { nombre: "Menta",   c: "#8fdcc2", panza: "#d2f4e8", oscuro: "#56b994" },
  cielo:   { nombre: "Cielo",   c: "#90c6f5", panza: "#d6eafd", oscuro: "#5a9be0" },
  durazno: { nombre: "Durazno", c: "#ffb98f", panza: "#ffe3d1", oscuro: "#ec8a5a" },
  limon:   { nombre: "Limón",   c: "#f0d96a", panza: "#fbf0bb", oscuro: "#cdb033" },
};

/* ---------- El dibujo (original: "Lunito") ----------
   Redondito, con orejitas largas que brillan en la punta,
   panza con estrellita y cachetes rosados. */
let n = 0;
export const ESPECIES: Record<string, string> = { marcianito: "Marcianito", lunito: "Lunito" };
export function dibujo(color: string, especie?: string): string {
  if (especie !== "lunito") return marcianito(color);
  const k = COLORES[color] || COLORES.lila;
  const id = "hj" + (++n);
  return `<svg class="hj-svg" viewBox="0 0 64 66" aria-hidden="true">
    <defs><radialGradient id="${id}b" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
    <ellipse class="hj-sombra" cx="32" cy="63" rx="15" ry="2.6" fill="#2b1d2c" opacity=".16"/>
    <g class="hj-cuerpo-todo">
      <g class="hj-pie hj-pie-i"><ellipse cx="23.5" cy="59" rx="6" ry="3.8" fill="${k.oscuro}"/></g>
      <g class="hj-pie hj-pie-d"><ellipse cx="40.5" cy="59" rx="6" ry="3.8" fill="${k.oscuro}"/></g>
      <g class="hj-oreja hj-oreja-i"><ellipse cx="21" cy="15" rx="5.8" ry="12" transform="rotate(-20 21 15)" fill="${k.c}"/><ellipse cx="21" cy="16" rx="3" ry="8" transform="rotate(-20 21 16)" fill="${k.panza}"/><circle class="hj-luz" cx="17.2" cy="4.4" r="2.6" fill="#fff3a6"/></g>
      <g class="hj-oreja hj-oreja-d"><ellipse cx="43" cy="15" rx="5.8" ry="12" transform="rotate(20 43 15)" fill="${k.c}"/><ellipse cx="43" cy="16" rx="3" ry="8" transform="rotate(20 43 16)" fill="${k.panza}"/><circle class="hj-luz" cx="46.8" cy="4.4" r="2.6" fill="#fff3a6"/></g>
      <g class="hj-brazo hj-brazo-i"><ellipse cx="10" cy="42" rx="4" ry="6.5" transform="rotate(25 10 42)" fill="${k.oscuro}"/></g>
      <g class="hj-brazo hj-brazo-d"><ellipse cx="54" cy="42" rx="4" ry="6.5" transform="rotate(-25 54 42)" fill="${k.oscuro}"/></g>
      <path d="M32 16 C49 16 56 28 56 39 C56 52 46 60 32 60 C18 60 8 52 8 39 C8 28 15 16 32 16Z" fill="${k.c}"/>
      <path d="M32 16 C49 16 56 28 56 39 C56 52 46 60 32 60 C18 60 8 52 8 39 C8 28 15 16 32 16Z" fill="url(#${id}b)"/>
      <ellipse cx="32" cy="48" rx="13" ry="9.5" fill="${k.panza}"/>
      <path d="M32 44.2 L33.1 46.8 L35.9 47 L33.8 48.8 L34.4 51.5 L32 50.1 L29.6 51.5 L30.2 48.8 L28.1 47 L30.9 46.8Z" fill="#fff" opacity=".85"/>
      <ellipse class="hj-cachete" cx="17" cy="40" rx="3.6" ry="2.3" fill="#ff7aa0" opacity=".45"/>
      <ellipse class="hj-cachete" cx="47" cy="40" rx="3.6" ry="2.3" fill="#ff7aa0" opacity=".45"/>
      <g class="hj-ojos">
        <ellipse cx="24" cy="33" rx="5" ry="6" fill="#fff"/><ellipse cx="40" cy="33" rx="5" ry="6" fill="#fff"/>
        <g class="hj-pupilas"><circle cx="24.8" cy="34" r="3.3" fill="#2b1d2c"/><circle cx="40.8" cy="34" r="3.3" fill="#2b1d2c"/>
        <circle cx="26" cy="32.4" r="1.2" fill="#fff"/><circle cx="42" cy="32.4" r="1.2" fill="#fff"/></g>
      </g>
      <g class="hj-ojos-felices" fill="none" stroke="#2b1d2c" stroke-width="2.2" stroke-linecap="round"><path d="M19.5 34 Q24 29 28.5 34"/><path d="M35.5 34 Q40 29 44.5 34"/></g>
      <g class="hj-ojos-dormidos" fill="none" stroke="#2b1d2c" stroke-width="2" stroke-linecap="round"><path d="M19.5 33 Q24 36.5 28.5 33"/><path d="M35.5 33 Q40 36.5 44.5 33"/></g>
      <path class="hj-boca" d="M29 40.5 Q32 43.5 35 40.5" fill="none" stroke="#2b1d2c" stroke-width="1.8" stroke-linecap="round"/>
      <g class="hj-boca-abierta"><ellipse cx="32" cy="41.8" rx="3.2" ry="2.8" fill="#6b2a3a"/><ellipse cx="32" cy="43.2" rx="2" ry="1.2" fill="#ff8fab"/></g>
      <path class="hj-boca-triste" d="M29 42.5 Q32 40 35 42.5" fill="none" stroke="#2b1d2c" stroke-width="1.8" stroke-linecap="round"/>
    </g>
  </svg>`;
}


/* ---------- Marcianito (diseño original) ----------
   Gordito tipo gomita, dos antenitas curvas con bolitas de luz,
   ojotes brillantes y pecas de estrellitas en la cabeza. */
function marcianito(color: string): string {
  const k = COLORES[color] || COLORES.cielo;
  const id = "hj" + (++n);
  const estrella = (x: number, y: number, r: number) => `<path d="M${x} ${y - r} L${x + r * .3} ${y - r * .3} L${x + r} ${y} L${x + r * .3} ${y + r * .3} L${x} ${y + r} L${x - r * .3} ${y + r * .3} L${x - r} ${y} L${x - r * .3} ${y - r * .3}Z" fill="#fff" opacity=".75"/>`;
  return `<svg class="hj-svg" viewBox="0 0 64 66" aria-hidden="true">
    <defs><radialGradient id="${id}b" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".4"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
    <ellipse class="hj-sombra" cx="32" cy="63" rx="16" ry="2.6" fill="#2b1d2c" opacity=".16"/>
    <g class="hj-cuerpo-todo">
      <g class="hj-pie hj-pie-i"><ellipse cx="23" cy="59.5" rx="6.5" ry="3.6" fill="${k.oscuro}"/></g>
      <g class="hj-pie hj-pie-d"><ellipse cx="41" cy="59.5" rx="6.5" ry="3.6" fill="${k.oscuro}"/></g>
      <g class="hj-oreja hj-oreja-i"><path d="M26 19 C24 12 18 10 15 6" fill="none" stroke="${k.oscuro}" stroke-width="2.4" stroke-linecap="round"/><circle class="hj-luz" cx="14.5" cy="5.5" r="3.4" fill="#ffe680"/><circle cx="13.6" cy="4.6" r="1.1" fill="#fff"/></g>
      <g class="hj-oreja hj-oreja-d"><path d="M38 19 C40 12 46 10 49 6" fill="none" stroke="${k.oscuro}" stroke-width="2.4" stroke-linecap="round"/><circle class="hj-luz" cx="49.5" cy="5.5" r="3.4" fill="#ffb3d1"/><circle cx="48.6" cy="4.6" r="1.1" fill="#fff"/></g>
      <g class="hj-brazo hj-brazo-i"><ellipse cx="8.5" cy="44" rx="4.2" ry="6" transform="rotate(30 8.5 44)" fill="${k.c}"/></g>
      <g class="hj-brazo hj-brazo-d"><ellipse cx="55.5" cy="44" rx="4.2" ry="6" transform="rotate(-30 55.5 44)" fill="${k.c}"/></g>
      <path d="M32 17 C46 17 54 27 55.5 41 C57 54 48 61 32 61 C16 61 7 54 8.5 41 C10 27 18 17 32 17Z" fill="${k.c}"/>
      <path d="M32 17 C46 17 54 27 55.5 41 C57 54 48 61 32 61 C16 61 7 54 8.5 41 C10 27 18 17 32 17Z" fill="url(#${id}b)"/>
      ${estrella(22, 24, 1.8)}${estrella(43, 22.5, 1.4)}${estrella(32, 21, 1.1)}
      <ellipse cx="32" cy="51" rx="11" ry="7.5" fill="${k.panza}" opacity=".9"/>
      <ellipse class="hj-cachete" cx="15.5" cy="42" rx="3.4" ry="2.2" fill="#ff7aa0" opacity=".5"/>
      <ellipse class="hj-cachete" cx="48.5" cy="42" rx="3.4" ry="2.2" fill="#ff7aa0" opacity=".5"/>
      <g class="hj-ojos">
        <ellipse cx="23.5" cy="34" rx="6.2" ry="6.8" fill="#fff"/><ellipse cx="40.5" cy="34" rx="6.2" ry="6.8" fill="#fff"/>
        <g class="hj-pupilas"><ellipse cx="24.3" cy="35" rx="4.3" ry="4.8" fill="#2b1d2c"/><ellipse cx="41.3" cy="35" rx="4.3" ry="4.8" fill="#2b1d2c"/>
        <circle cx="25.9" cy="33" r="1.6" fill="#fff"/><circle cx="42.9" cy="33" r="1.6" fill="#fff"/><circle cx="23" cy="37" r=".7" fill="#fff"/><circle cx="40" cy="37" r=".7" fill="#fff"/></g>
      </g>
      <g class="hj-ojos-felices" fill="none" stroke="#2b1d2c" stroke-width="2.3" stroke-linecap="round"><path d="M18 35 Q23.5 29 29 35"/><path d="M35 35 Q40.5 29 46 35"/></g>
      <g class="hj-ojos-dormidos" fill="none" stroke="#2b1d2c" stroke-width="2" stroke-linecap="round"><path d="M18 34 Q23.5 38 29 34"/><path d="M35 34 Q40.5 38 46 34"/></g>
      <path class="hj-boca" d="M28.5 43 Q32 46.5 35.5 43" fill="none" stroke="#2b1d2c" stroke-width="1.8" stroke-linecap="round"/>
      <g class="hj-boca-abierta"><path d="M28 42.5 Q32 49 36 42.5Z" fill="#6b2a3a"/><ellipse cx="32" cy="45.6" rx="2" ry="1.1" fill="#ff8fab"/></g>
      <path class="hj-boca-triste" d="M28.5 45 Q32 42.5 35.5 45" fill="none" stroke="#2b1d2c" stroke-width="1.8" stroke-linecap="round"/>
    </g>
  </svg>`;
}

export const COMIDAS: [string, string][] = [["🍓", "Fresa"], ["🍪", "Galleta"], ["🍙", "Onigiri"]];
const HAMBRE_H = 4; // a las 4 horas sin comer ya tiene hambre
/** Qué tan llena está la pancita, de 0 a 1 */
export function pancita(comidaAt?: number, ahora = Date.now()) {
  if (!comidaAt) return 0.3;
  return Math.max(0, 1 - (ahora - comidaAt) / (HAMBRE_H * 2 * 3600e3));
}
export interface Hijito { nombre: string; color: string; especie?: string; creadoAt?: number; creadoPor?: string; comidaAt?: number; comidaPor?: string; ultimaComida?: string; carino?: number; mimoAt?: number }
