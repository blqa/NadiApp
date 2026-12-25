/* El mirador en la computadora: es el mismo lugar que en el teléfono,
   pero aquí cabe toda la ciudad. El centro (volcanes y nosotros dos) usa los
   mismos trazos del teléfono, corridos  corre(w)  unidades a la derecha. */
import { memo, useMemo } from "react";
import { semilla } from "@/util/azar";
import { dibujo } from "@/jugar/hijito";
import { Macizos } from "./flores";
import { DefsPaisaje, fila, Fumarola, Nosotros, ventanas, Volcanes } from "./Paisaje";
import type { Temporada } from "./astro";

/** Cuánto del dibujo cabe: w de ancho y a de alto. El piso siempre queda en 556 */
export interface Medida { w: number; a: number }
export const PISO = 556;
export function medir(w: number, h: number, puerta?: boolean): Medida {
  const r = Math.max(.6, w / Math.max(1, h)), a = Math.round(Math.max(puerta ? 430 : 350, Math.min(560, (puerta ? 640 : 560) / r)));
  return { w: Math.round((a * r) / 10) * 10, a };
}
export const corre = (w: number) => Math.round(w * .7 - 319);
/** Dónde va el corazón de estrellas, en unidades del dibujo */
export const cielitoDorado = ({ w, a }: Medida) => ({ x: Math.min(corre(w) + 436, w - 78), y: 276 - (a - 350) * .66, rx: 62, ry: 54 });
/* De poniente a oriente. En ventanas menos anchas se juntan: el Ángel queda enfrente de las torres, como en Reforma */
const castillo = (w: number) => Math.max(62, w * .075);
const angel = (w: number) => Math.max(castillo(w) + 98, w * .182);
const reforma = (w: number) => Math.max(angel(w) + 52, w * .27);

type P = [number, number];
const lomas = (p: P[]) => p.slice(1).reduce((d, [x, y], i) => { const [a, b] = p[i], m = (a + x) / 2; return d + `C${m} ${b} ${m} ${y} ${x} ${y}`; }, `M${p[0][0]} ${p[0][1]}`);
const cierra = (p: P[], y: number) => `${lomas(p)}V${y}H${p[0][0]}Z`;
/* Las sierras de los lados, medidas desde el dibujo del teléfono */
const SIERRA_I: P[] = [[14, 352], [-30, 343], [-74, 325], [-112, 331], [-160, 350], [-214, 354], [-276, 337], [-322, 329], [-366, 340], [-428, 355], [-500, 347], [-560, 338], [-624, 351], [-700, 345], [-790, 353], [-900, 348]];
const SIERRA_D: P[] = [[392, 372], [440, 368], [492, 350], [540, 343], [592, 355], [652, 362], [716, 348], [790, 356], [880, 345], [980, 356]];
const LUZ = ["#ff9f6b", "#ffd98a", "#fff0c2"], CASITA = ["#f2739f", "#ffc555", "#6fc3b0", "#8cb8f0", "#ef7b52", "#c3a6f0", "#f7efe2"];

function hacer(w: number) {
  const X = corre(w), centro = reforma(w);
  const alta = (cs: ReturnType<typeof fila>, base: number, k: number) => cs.map(c => { const h = (base - c.y) * (.78 + k * Math.exp(-(((c.x - centro) / 95) ** 2))); return { ...c, y: base - h, h: h + 4 }; });
  const atras = alta(fila(400, 436, 8, 40, 11, -8, w + 8), 436, .75), frente = alta(fila(400, 462, 9, 38, 400, -8, X + 330), 462, .5);
  /* Los edificios de enfrente no tapan los lugares conocidos */
  if (w > 700) for (const [x0, x1, tope] of [[X + 33, X + 111, 9], [angel(w) - 13, angel(w) + 13, 25], ...(w > 900 ? [[centro + 82, centro + 126, 14]] : [])]) for (const c of frente) if (c.x < x1 && c.x + c.w > x0 && 462 - c.y > tope) { c.y = 462 - tope; c.h = tope + 4; }
  const torres = [[-62, 11, 46], [-46, 16, 70], [-24, 20, 74], [5, 16, 70], [28, 19, 78], [52, 12, 52]].map(([x, a, h]) => ({ x: centro + x + 1, y: 462 - h + 4, w: a - 1, h: h - 20 }));
  const junta = (v: ReturnType<typeof ventanas>) => { const t = ["", "", ""]; for (const q of v) t[q.f > .82 ? 0 : q.f > .5 ? 1 : 2] += `M${q.x.toFixed(1)} ${q.y.toFixed(1)}h1.700v2.100h-1.700z`; return t; };
  const va = junta(ventanas(atras, 5000, .32)), vf = junta([...ventanas(frente, 9000, .36), ...ventanas(torres, 700, .5)]);
  const titila = ventanas(frente, 9000, .36).filter((_, i) => i % 41 === 0);
  const cerros: P[] = []; for (let x = -20, i = 0; x < w + 90; x += 74, i++) cerros.push([x, 380 + semilla(i * 5 + 3) * 25]);
  const claro: P[] = cerros.map(([x], i) => [x, 412 + semilla(i + 60) * 12]);
  const mata: P[] = []; for (let x = -16, i = 0; x < w + 60; x += 34 + semilla(i + 5) * 26, i++) mata.push([x, 456 + semilla(i * 3 + 8) * 15]);
  /* Las casitas de colores del cerro, abajo del Cablebús */
  const c0 = X + 344, casas = Array.from({ length: Math.max(10, Math.round((w - c0) / 4.200)) }, (_, i) => { const u = semilla(i * 7 + 21), k = semilla(i * 3 + 5), x = c0 + 10 + u * (w - c0 + 6), techo = 462 - 40 * Math.pow(u, .8); return { x, y: techo + k * (470 - techo) * .92, a: 7 + semilla(i + 31) * 6, h: 6 + semilla(i + 47) * 5, c: CASITA[i % CASITA.length], v: semilla(i + 71) }; }).sort((a, b) => a.y - b.y);
  const cerroD = `M${c0 - 30} 474C${c0} 462 ${c0 + 22} 456 ${c0 + 46} 450C${c0 + (w - c0) * .5} 432 ${w - 40} 424 ${w + 14} 414V476Z`;
  /* La serie de luces: de poste a poste, sin pasar enfrente de nosotros */
  const tramo = (a: number, b: number) => { const n = Math.max(1, Math.round((b - a) / 150)), p = (b - a) / n; return Array.from({ length: n }, (_, i) => { const x0 = a + i * p, x1 = x0 + p; return { x0, x1, f: Array.from({ length: 8 }, (_, k) => { const t = (k + .7) / 8.400; return [x0 + p * t, 452 + 4 * 13 * t * (1 - t)] as P; }) }; }); };
  const luces = [...tramo(-30, X + 178), ...tramo(X + 356, w + 60)];
  const juntas = Array.from({ length: Math.ceil(w / 91) + 1 }, (_, i) => `M${i * 91 - 31} 488V508M${i * 91 + 14} 508V531M${i * 91 - 31} 531V556`).join("");
  return { X, centro, atras, frente, va, vf, titila, cerros, claro, mata, casas, cerroD, luces, juntas };
}

export const Panorama = memo(function Panorama({ w, a, t, mascota }: Medida & { t: Temporada; mascota?: { color: string; especie?: string } | null }) {
  const { X, centro, atras, frente, va, vf, titila, cerros, claro, mata, casas, cerroD, luces, juntas } = useMemo(() => hacer(w), [w]);
  const rect = (c: { x: number; y: number; w: number; h: number }, i: number) => <rect key={i} x={c.x.toFixed(1)} y={c.y.toFixed(1)} width={c.w.toFixed(1)} height={c.h.toFixed(1)} />;
  /* En tres capas: solo la de enfrente se mueve, así la ciudad se dibuja una sola vez */
  const vista = { viewBox: `0 ${PISO - a} ${w} ${a}`, preserveAspectRatio: "xMidYMax slice", "aria-hidden": true } as const;
  const cb = { x0: X + 366, y0: 425, x1: w + 60, y1: 370 }, amplio = w > 700, puerta = a >= 430, gy = puerta ? -26 : 0;
  return (
    <>
      <svg className="paisaje panorama" {...vista}><g transform={`translate(${X} 0)`}><Fumarola /></g></svg>

      <svg className="paisaje panorama" {...vista}>
        <DefsPaisaje />
        {/* sierras lejanas */}
        <g fill="color-mix(in srgb, var(--s-monte) 66%, var(--s-c3))">
          <path d={cierra(SIERRA_I.map(([x, y]) => [x + X, y] as P).reverse(), 402)} /><path d={cierra(SIERRA_D.map(([x, y]) => [x + X, y] as P), 402)} />
        </g>
        <g transform={`translate(${X} 0)`}>
          <path fill="var(--s-monte)" d="M-19 402V355.500C-46 366 -84 380 -128 402Z" /><path fill="var(--s-popo)" d="M429 402V375.500C450 385 474 394 500 402Z" />
          <Volcanes />
        </g>
        <rect x="-10" y="318" width={w + 20} height="90" fill="url(#bruma)" />

        {/* cerros cercanos */}
        <path fill="var(--s-cerro)" d={cierra(cerros, 470)} /><path fill="var(--s-c3)" opacity=".16" d={cierra(claro, 470)} />

        {/* la ciudad */}
        <g fill="color-mix(in srgb, var(--s-cerro) 45%, var(--s-ciudad))">{atras.map(rect)}
          <g transform={`translate(${X} 0)`}><path d="M118 440V398H121V382H124V370H126.500V346H127.500V370H130V382H133V398H136V440Z" /><path d="M204 440V392H202V386H204V382H216V386H218V392H216V440Z" /></g></g>
        <g className="ventanas" opacity=".72">{va.map((d, i) => <path key={i} d={d} fill={LUZ[i]} />)}</g>
        {amplio && <Lugares X={X} w={w} centro={centro} />}
        <g fill="var(--s-ciudad)">{frente.map(rect)}</g>
        <g className="ventanas">{vf.map((d, i) => <path key={i} d={d} fill={LUZ[i]} />)}</g>

        {/* el cerro de casitas y el Cablebús */}
        <path d={cerroD} fill="color-mix(in srgb, var(--s-mata) 62%, var(--s-ciudad))" />
        <g className="casitas">{casas.map((c, i) => <g key={i}><rect x={c.x.toFixed(1)} y={c.y.toFixed(1)} width={c.a.toFixed(1)} height={c.h.toFixed(1)} fill={c.c} /><path d={`M${c.x.toFixed(1)} ${(c.y + .6).toFixed(1)}h${c.a.toFixed(1)}`} stroke="#0002" strokeWidth="1.200" /></g>)}</g>
        <g className="ventanas" fill="#ffe2a0">{casas.filter(c => c.v > .3).map((c, i) => <rect key={i} x={(c.x + c.a * .3).toFixed(1)} y={(c.y + 2.400).toFixed(1)} width="2.200" height="2.400" />)}</g>
        <g fill="none" stroke="color-mix(in srgb, var(--s-ciudad) 60%, #1a1436)"><path d={`M${cb.x0} ${cb.y0}L${cb.x1} ${cb.y1}`} strokeWidth=".9" />{[.36, .8].map(u => { const x = cb.x0 + (cb.x1 - cb.x0) * u, y = cb.y0 + (cb.y1 - cb.y0) * u; return <path key={u} d={`M${x - 5} ${y}H${x + 5}M${x} ${y}V${466 - u * 34}`} strokeWidth="2" />; })}</g>

        {/* matorral y muro */}
        <path fill="var(--s-mata)" d={cierra(mata, 500)} />
        <path fill="var(--s-canto)" d={`M-10 477H${w + 10}V488H-10Z`} />
        <rect x="-10" y="486" width={w + 20} height="90" fill="var(--s-muro)" />
        <g stroke="var(--s-canto)" strokeWidth="1.300" opacity=".5" fill="none"><path d={`M-10 508H${w + 10}M-10 531H${w + 10}${juntas}`} /></g>
        <rect x="-10" y="498" width={w + 20} height="62" fill="url(#caida)" />
        {t === "nochebuena" && <g className="alambre">{luces.map((l, k) => <g key={k}><path d={`M${l.x0} 452Q${(l.x0 + l.x1) / 2} 478 ${l.x1} 452`} fill="none" stroke="#2c1e4a" strokeWidth="1.200" opacity=".7" /><path d={`M${l.x1} 452V480M${l.x0} 452V480`} stroke="var(--s-canto)" strokeWidth="2.200" /></g>)}</g>}
      </svg>

      <svg className="paisaje panorama" {...vista}>
        {/* globos de Teotihuacán: salen de día */}
        {amplio && <g className="globos">{[[X + 212, 266 + gy, .84, "#e2447f", "#ffc555"], [X + 180, 284 + gy, .5, "#6c50c0", "#ff8fb4"], [X + 238, 292 + gy, .42, "#2f9e6e", "#fff3cf"]].map(([x, y, k, c1, c2], i) => <g key={i} transform={`translate(${x} ${y}) scale(${k})`}><g className="globo" style={{ animationDelay: `${-i * 5}s` }}><path d="M0 -22C12 -22 17 -13 17 -5C17 4 7 11 4 16H-4C-7 11 -17 4 -17 -5C-17 -13 -12 -22 0 -22Z" fill={c1 as string} /><path d="M0 -22C6 -22 8 -13 8 -5C8 4 3.500 11 2 16H-2C-3.500 11 -8 4 -8 -5C-8 -13 -6 -22 0 -22Z" fill={c2 as string} /><path d="M-3.500 16L-2.500 21M3.500 16L2.500 21" stroke="#5d3422" strokeWidth=".9" /><rect x="-3.200" y="21" width="6.400" height="4.600" rx="1" fill="#a5623e" /></g></g>)}</g>}
        {amplio && <g transform={`translate(${castillo(w)} 462)`}><g className="banderita"><path d="M.5 -91H4V-85.500H.5Z" fill="#1f7a57" /><path d="M4 -91H7.500V-85.500H4Z" fill="#fff" /><path d="M7.500 -91H11V-85.500H7.500Z" fill="#c8283a" /></g></g>}
        <g className="ventanas" fill="var(--s-ciudad)">{titila.map((q, i) => <rect key={i} className="apaga" x={q.x - .2} y={q.y - .2} width="2.100" height="2.500" style={{ animationDelay: `${-i * 1.700}s` }} />)}</g>
        {[0, 1, 2].map(i => <g key={i} className="cabina" style={{ ["--x0" as any]: `${cb.x0}px`, ["--y0" as any]: `${cb.y0}px`, ["--x1" as any]: `${cb.x1}px`, ["--y1" as any]: `${cb.y1}px`, animationDelay: `${-i * 15}s` }}><path d="M0 0V4" stroke="#2a2148" strokeWidth="1" /><rect x="-5.500" y="4" width="11" height="8.500" rx="2.600" fill={["#e2447f", "#ffb62e", "#1f9a7c"][i]} /><path d="M-3.900 6H-.500V9.400H-3.900ZM.500 6H3.900V9.400H.500Z" fill="#eaf6ff" opacity=".9" /></g>)}
        <g transform={`translate(${cb.x0} ${cb.y0})`}><path d="M-15 24V2C-15 -5 -9 -8 0 -8H12V24Z" fill="color-mix(in srgb, #c2255c 82%, var(--s-ciudad))" /><path d="M-15 8H12V13H-15Z" fill="#fff" opacity=".8" /><path d="M-9 24V16H-2V24Z" fill="#0004" /></g>

        <g className="gente" transform={`translate(${X} 0)`}>
          <Nosotros />
          {mascota && <g className="mascota hj" transform="translate(196 443)" dangerouslySetInnerHTML={{ __html: dibujo(mascota.color, mascota.especie).replace('class="hj-svg"', 'class="hj-svg" width="35" height="36"') }} />}
          {/* dos cafecitos */}
          {[[322, "#fff6e6"], [333, "#ffc555"]].map(([x, c]) => <g key={x} transform={`translate(${x} 469)`}><path d="M7 1.500H9A2 2 0 0 1 9 5.500H7" fill="none" stroke={c as string} strokeWidth="1.300" /><path d="M0 0H7.600V5.600C7.600 7.400 6.600 8 5.400 8H2.200C1 8 0 7.400 0 5.600Z" fill={c as string} /><path className="vaporcito" d="M2.600 -2C1.400 -4 3.800 -5 2.600 -7M5.200 -2C4 -4 6.400 -5 5.200 -7" fill="none" stroke="#fff" strokeWidth=".9" strokeLinecap="round" /></g>)}
        </g>
        {t === "nochebuena" && <g className="foquitos">{luces.map((l, k) => <g key={k}>{l.f.map(([x, y], i) => <circle key={i} cx={x.toFixed(1)} cy={(y + 3).toFixed(1)} r="2.700" fill={["#ff5b7f", "#ffc94a", "#6fe0b0", "#7db8ff"][(i + k) % 4]} style={{ animationDelay: `${-(i + k * 3) * .45}s` }} />)}</g>)}</g>}
      </svg>
    </>
  );
});

/* Los lugares de la ciudad que se alcanzan a ver, de poniente a oriente */
const Lugares = ({ X, w, centro }: { X: number; w: number; centro: number }) => (
  <g fill="color-mix(in srgb, var(--s-cerro) 20%, var(--s-ciudad))">
    {/* Castillo de Chapultepec */}
    <g transform={`translate(${castillo(w)} 462)`}>
      <path d="M-96 6C-78 -12 -64 -30 -42 -39C-24 -46 24 -46 42 -39C64 -30 78 -12 96 6Z" fill="color-mix(in srgb, var(--s-mata) 74%, var(--s-cerro))" />
      <g fill="color-mix(in srgb, #d8c4a8 34%, var(--s-ciudad))"><path d="M-35 -40V-56H-31V-59H-27V-56H-23V-59H-19V-56H-15V-63H15V-56H19V-59H23V-56H27V-59H31V-56H35V-40Z" /><path d="M-8 -62V-75H-10V-78H-6V-76H-2V-78H2V-76H6V-78H10V-75H8V-62Z" /></g>
      <path d="M0 -78V-91" stroke="var(--s-ciudad)" strokeWidth="1.100" />
      <path className="ventanas" d="M-28 -50h3v5h-3zM-20 -50h3v5h-3zM-11 -56h3.500v7h-3.500zM-2 -56h4v7h-4zM7.500 -56h3.500v7h-3.500zM17 -50h3v5h-3zM25 -50h3v5h-3zM-2 -72h4v5h-4z" fill="#ffe2a0" />
    </g>
    {/* El Ángel */}
    <g transform={`translate(${angel(w)} 462)`}><path d="M-14 0V-4H-10V-8H-5V-14H5V-8H10V-4H14V0Z" /><path d="M-2.200 -14V-49H2.200V-14ZM-4 -49V-52H4V-49Z" /><g fill="color-mix(in srgb, #f6bf3c 78%, var(--s-ciudad))"><path d="M-2.600 -52C-2.600 -57 -1.600 -61 0 -64C1.600 -61 2.600 -57 2.600 -52Z" /><circle cy="-65.400" r="1.700" /><path d="M0 -60C-4 -66 -9 -67 -12 -64C-8 -63 -4 -60 0 -57C4 -60 8 -63 12 -64C9 -67 4 -66 0 -60Z" /><path d="M1 -62L5.500 -69" stroke="color-mix(in srgb, #f6bf3c 78%, var(--s-ciudad))" strokeWidth="1.200" strokeLinecap="round" /></g></g>
    {/* Las torres de Reforma */}
    <g transform={`translate(${centro} 462)`}><path d="M-62 0V-46H-51V0ZM-46 0V-60C-46 -70 -39 -76 -30 -76V0ZM-24 0V-74L-20 -79H-8L-4 -74V0ZM4 0V-70L22 -86V0ZM28 0V-78L33 -84H43L47 -78V0ZM52 0V-52H64V0Z" /><path d="M4 -70L22 -86V0H17V-80Z" fill="#fff" opacity=".07" /><path d="M-14 -79V-88" stroke="color-mix(in srgb, var(--s-cerro) 20%, var(--s-ciudad))" strokeWidth="1.200" /></g>
    {/* Monumento a la Revolución */}
    {w > 900 && <g transform={`translate(${centro + 104} 462)`}><path d="M-20 0V-30H-13V-34H13V-30H20V0H11V-15A11 11 0 0 0 -11 -15V0Z" /><path d="M-13 -34C-13 -45 -7 -50 0 -50C7 -50 13 -45 13 -34Z" fill="color-mix(in srgb, #d07a4a 52%, var(--s-ciudad))" /><path d="M-2.500 -50V-54H2.500V-50Z" /></g>}
    {/* Bellas Artes, junto a la Latino */}
    <g transform={`translate(${X + 72} 462)`}><path d="M-37 0V-15H-31V-18H-15V-22H15V-18H31V-15H37V0Z" fill="color-mix(in srgb, #f3ece2 32%, var(--s-ciudad))" /><g fill="color-mix(in srgb, #eaa03c 58%, var(--s-ciudad))"><path d="M-11.500 -22C-11.500 -33 -6 -38 0 -38C6 -38 11.500 -33 11.500 -22Z" /><path d="M-28 -18C-28 -24 -25 -26.500 -22 -26.500S-16 -24 -16 -18ZM16 -18C16 -24 19 -26.500 22 -26.500S28 -24 28 -18Z" /></g><path d="M-1 -38V-44H1V-38Z" /><path className="ventanas" d="M-30 -11h4v7h-4zM-21 -11h4v7h-4zM-10 -14h5v10h-5zM-2.500 -14h5v10h-5zM5 -14h5v10h-5zM17 -11h4v7h-4zM26 -11h4v7h-4z" fill="#ffe2a0" /></g>
  </g>
);

/** Las flores cuelgan sobre la página, una mata en cada esquina */
export const FloresPanorama = memo(function FloresPanorama({ w, a, t }: Medida & { t: Temporada }) {
  return (
    <svg className="paisaje flores-muro" viewBox={`0 ${PISO - a} ${w} ${a}`} preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <g transform="translate(-14 -92) scale(1.160)"><Macizos t={t} lado="izq" /></g>
      <g transform={`translate(${w + 14 - 390 * 1.160} -92) scale(1.160)`}><Macizos t={t} lado="der" /></g>
    </svg>
  );
});
