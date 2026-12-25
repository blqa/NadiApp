/* El dibujo del mirador: el Izta y el Popo, los cerros, la ciudad,
   el muro y nosotros dos. Los colores llegan por variables CSS (--s-…),
   que cambian con la hora. */
import { memo } from "react";
import { semilla } from "@/util/azar";
import { dibujo } from "@/jugar/hijito";
import { Macizos } from "./flores";
import type { Temporada } from "./astro";

/* ---------- La ciudad ---------- */
export const fila = (n: number, base: number, min: number, max: number, sem: number, desde = -8, hasta = 398) => {
  const r: { x: number; y: number; w: number; h: number }[] = [];
  let x = desde, i = 0;
  while (x < hasta && i < n) { const w = 9 + semilla(sem + i) * 15, h = min + Math.pow(semilla(sem + i * 3 + 1), 1.7) * (max - min); r.push({ x, y: base - h, w: w + .6, h: h + 4 }); x += w; i++; }
  return r;
};
const ATRAS = fila(60, 436, 8, 40, 11), FRENTE = fila(60, 462, 9, 38, 400);
export const ventanas = (cs: { x: number; y: number; w: number; h: number }[], sem: number, p: number) => cs.flatMap((c, i) => {
  const r: { x: number; y: number; f: number }[] = [];
  for (let y = c.y + 4, k = 0; y < c.y + c.h - 5; y += 5) for (let x = c.x + 2.4; x < c.x + c.w - 2.6; x += 4, k++) { const s = semilla(sem + i * 97 + k); if (s < p) r.push({ x, y, f: s / p }); }
  return r;
});
const VA = ventanas(ATRAS, 5000, .32), VF = ventanas(FRENTE, 9000, .36);
const Luces = ({ v }: { v: typeof VA }) => (
  <g className="ventanas">{v.map((w, i) => <rect key={i} x={w.x.toFixed(1)} y={w.y.toFixed(1)} width="1.700" height="2.100" fill={w.f > .82 ? "#ff9f6b" : w.f > .5 ? "#ffd98a" : "#fff0c2"} className={i % 17 === 0 ? "tita" : undefined} style={i % 17 === 0 ? { animationDelay: `${-(i % 9)}s` } : undefined} />)}</g>
);

/* ---------- Nosotros, de espaldas ---------- */
export function Nosotros() {
  return (
    <g className="nosotros" transform="translate(276 477)">
      {/* Luis */}
      <g>
        <path d="M-37 0C-40 -20 -38 -36 -25 -41L-9 -41C3 -36 6 -20 4 0Z" fill="#6c50c0" />
        <path d="M-21.500 -48h9v10c-3 2.500-6 2.500-9 0Z" fill="#b97f5f" />
        <circle cx="-28.200" cy="-56" r="2.700" fill="#c48a68" /><circle cx="-5.800" cy="-56" r="2.700" fill="#c48a68" />
        <path d="M-28 -53C-31 -70 -24 -76 -16.500 -76C-8 -76 -3 -69 -6 -53C-7 -47 -12 -45 -17 -45C-22 -45 -27 -47 -28 -53Z" fill="#2a1a1e" />
        <path d="M-22 -73C-17 -77 -9 -74 -7.500 -66" fill="none" stroke="#4b3036" strokeWidth="1.600" strokeLinecap="round" />
      </g>
      {/* Nadia, recargada en su hombro */}
      <g transform="translate(17 0)">
        <path d="M-17 0C-20 -18 -17 -32 -7 -36L6 -36C16 -32 19 -17 17 0Z" fill="#c2255c" />
        <g transform="rotate(-13 0 -38)">
          <path d="M-12 -50C-14 -65 -6 -70 .5 -70C9 -70 14 -63 13 -50C13 -37 15.500 -26 11 -15C5 -10.500 -5 -10.500 -10 -15C-15 -25 -12 -38 -12 -50Z" fill="#5a3428" />
          <path d="M-5 -62C-8 -46 -7 -30 -6 -16M2 -64C1 -46 2 -30 2 -13.500M8 -58C8 -44 9 -31 8 -17" fill="none" stroke="#7a4b38" strokeWidth="1.300" strokeLinecap="round" opacity=".75" />
          <g transform="translate(9.500 -62) scale(.26)"><path d="M0 0C10 -4 12 -18 0 -26C-12 -18 -10 -4 0 0Z" fill="#ffb62e" /><path d="M0 0C10 -4 12 -18 0 -26C-12 -18 -10 -4 0 0Z" fill="#ffb62e" transform="rotate(72)" /><path d="M0 0C10 -4 12 -18 0 -26C-12 -18 -10 -4 0 0Z" fill="#ffb62e" transform="rotate(144)" /><path d="M0 0C10 -4 12 -18 0 -26C-12 -18 -10 -4 0 0Z" fill="#ffb62e" transform="rotate(216)" /><path d="M0 0C10 -4 12 -18 0 -26C-12 -18 -10 -4 0 0Z" fill="#ffb62e" transform="rotate(288)" /><circle r="7" fill="#fff3cf" /></g>
        </g>
      </g>
      {/* El abrazo */}
      <path d="M-9 -34C4 -27 18 -20 31 -22" fill="none" stroke="#5d43ad" strokeWidth="8.500" strokeLinecap="round" />
      <circle cx="32.500" cy="-21.500" r="4.200" fill="#c48a68" />
    </g>
  );
}

/** La fumarola del Popo */
export const Fumarola = () => <g className="fumarola">{[0, 1, 2, 3, 4].map(i => <circle key={i} cx="319" cy="244" r={7 + i * 1.600} style={{ animationDelay: `${-i * 2.200}s` }} />)}</g>;
/** El Popo y el Izta, la mujer dormida */
export const Volcanes = () => (
  <>

      {/* Popocatépetl */}
      <g>
        <path fill="var(--s-popo)" d={POPO} />
        <g clipPath="url(#recorte-popo)">
          <path fill="var(--s-nieve)" d="M296 240H340L352 296L343 283L338 298L331 280L326 303L319 282L313 300L307 284L300 296L295 287L286 303Z" />
          <path fill="#120c36" opacity=".13" d="M320 240C326 270 318 300 330 330C338 350 330 380 340 410H440V240Z" />
          <path fill="#120c36" opacity=".08" d="M274 306L262 340L280 322L276 352L300 320L286 299Z" />
        </g>
        <path fill="#3a2a5a" opacity=".55" d="M308 249.500C313 247.500 325 248 330 251C325 253.500 313 253 308 249.500Z" />
      </g>

      {/* Iztaccíhuatl, la mujer dormida */}
      <g>
        <path fill="var(--s-monte)" d="M-20 402V356C-4 350 12 336 26 321C33 313 41 309 48 312C53 314 56 319 61 321C67 323 73 309 83 297C91 287 100 285 108 290C117 296 123 305 133 308C141 310 149 307 157 308C165 310 169 316 177 319C185 321 191 320 198 326C209 336 223 351 242 360C262 370 280 380 300 402Z" />
        <path fill="var(--s-nieve)" d="M71 313C75 307 78 303 83 297C91 287 100 285 108 290C117 296 123 305 133 308C141 310 149 307 157 308C163 309 167 313 171 316L162 318L157 325L150 316L142 324L136 315L128 327L121 312L114 330L107 309L100 326L95 308L88 322L84 312L78 320Z" />
        <path fill="var(--s-nieve)" d="M33 315C39 310 44 310.500 48 312C52 314 55 317 58 319.500L53 323L48 317L43 325L39 317L34 322Z" />
        <path fill="#120c36" opacity=".1" d="M108 290C117 296 123 305 133 308C141 310 149 307 157 308C165 310 169 316 177 319C185 321 191 320 198 326C209 336 223 351 242 360C262 370 280 380 300 402H150C140 372 126 330 108 290Z" />
      </g>
  </>
);
const POPO = "M186 402C214 386 234 366 250 344C260 330 268 320 274 308C277 301 281 300 285 299C291 285 299 263 307 249C309 246 311 245 314 246L324 247C327 247 329 248 331 251C340 269 350 293 364 315C378 337 398 358 430 376V402Z";
export const DefsPaisaje = () => (
  <defs>
    <linearGradient id="bruma" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--s-c3)" stopOpacity="0" /><stop offset="1" stopColor="var(--s-c3)" stopOpacity=".92" /></linearGradient>
    <linearGradient id="caida" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--fondo)" stopOpacity="0" /><stop offset="1" stopColor="var(--fondo)" /></linearGradient>
    <clipPath id="recorte-popo"><path d={POPO} /></clipPath>
  </defs>
);

export const Paisaje = memo(function Paisaje({ t, mascota }: { t: Temporada; mascota?: { color: string; especie?: string } | null }) {
  return (
    <svg className="paisaje" viewBox="0 0 390 560" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <DefsPaisaje />
      <Fumarola />
      <Volcanes />
      <rect x="-10" y="318" width="410" height="90" fill="url(#bruma)" />

      {/* cerros cercanos */}
      <path fill="var(--s-cerro)" d="M-10 470V404C20 396 38 382 66 385C96 388 110 404 142 403C178 402 196 378 232 377C262 376 282 396 312 397C342 398 366 388 400 390V470Z" />
      <path fill="var(--s-c3)" opacity=".16" d="M-10 470V424C40 414 80 420 130 416C200 410 260 420 400 412V470Z" />

      {/* la ciudad */}
      <g fill="color-mix(in srgb, var(--s-cerro) 45%, var(--s-ciudad))" className="ciudad-atras">{ATRAS.map((c, i) => <rect key={i} x={c.x} y={c.y} width={c.w} height={c.h} />)}
        <path d="M118 440V398H121V382H124V370H126.500V352H127.500V370H130V382H133V398H136V440Z" />
        <path d="M204 440V392H202V386H204V382H216V386H218V392H216V440Z" />
      </g>
      <g opacity=".72"><Luces v={VA} /></g>
      <g fill="var(--s-ciudad)">{FRENTE.map((c, i) => <rect key={i} x={c.x} y={c.y} width={c.w} height={c.h} />)}</g>
      <Luces v={VF} />

      {/* matorral y muro */}
      <path fill="var(--s-mata)" d="M-10 500V462C-2 452 8 456 14 460C20 448 34 450 40 459C50 452 60 458 66 465C80 462 92 468 104 471C140 474 180 470 214 472C250 470 300 474 330 470C338 461 350 458 358 463C364 452 380 450 400 458V500Z" />
      <path fill="var(--s-canto)" d="M-10 477H400V488H-10Z" />
      <rect x="-10" y="486" width="410" height="90" fill="var(--s-muro)" />
      <g stroke="var(--s-canto)" strokeWidth="1.300" opacity=".5" fill="none"><path d="M-10 508H400M-10 531H400M60 488V508M150 488V508M243 488V508M334 488V508M18 508V531M106 508V531M198 508V531M289 508V531M372 508V531" /></g>
      <rect x="-10" y="500" width="410" height="70" fill="url(#caida)" />

      <g className="gente">
        <Nosotros />
        {mascota && <g className="mascota hj" transform="translate(196 443)" dangerouslySetInnerHTML={{ __html: dibujo(mascota.color, mascota.especie).replace('class="hj-svg"', 'class="hj-svg" width="35" height="36"') }} />}
      </g>

      {t === "nochebuena" && (
        <g className="foquitos">
          <path d="M-6 446C60 470 120 470 178 452" fill="none" stroke="#2c1e4a" strokeWidth="1.200" opacity=".7" /><path d="M178 452V480" stroke="var(--s-canto)" strokeWidth="2.200" />
          {[[14, 453.500], [38, 460], [64, 465], [92, 467], [120, 465.500], [146, 461], [168, 455]].map(([x, y], i) => <circle key={i} cx={x} cy={y + 3} r="2.700" fill={["#ff5b7f", "#ffc94a", "#6fe0b0", "#7db8ff"][i % 4]} style={{ animationDelay: `${-i * .45}s` }} />)}
        </g>
      )}
    </svg>
  );
});

/** Las flores van aparte para que cuelguen sobre la página */
export const Flores = memo(function Flores({ t }: { t: Temporada }) {
  return <svg className="paisaje flores-muro" viewBox="0 0 390 560" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><Macizos t={t} /></svg>;
});
