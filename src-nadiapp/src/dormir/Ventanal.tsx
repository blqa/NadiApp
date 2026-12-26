/* La ventana de noche: lo que suena es lo que se ve. Y la luna es el reloj: sale cuando le pones play
   y se mete detrás de los cerros justo cuando todo se apaga. */
import type { Figura } from "@/jugar/Mascota";
import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { cieloDe, formaLuna } from "@/cielo/astro";
import { semilla } from "@/util/azar";
import { dibujoDe } from "@/jugar/hijito";
import { al } from "./motor";
import { COLOR } from "./iconos";
import type { Id, Mezcla } from "./sonidos";
import "./ventanal.css";

const Z = 366; // la altura de la repisa
const V = { viewBox: "0 0 390 400", preserveAspectRatio: "xMidYMax slice", "aria-hidden": true } as const;
const s = (n: number) => semilla(7300 + n);

const Cielo = memo(() => (
  <svg {...V} className="lz">
    <defs>
      <linearGradient id="d-cielo" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="330"><stop offset="0" stopColor="#0a0822" /><stop offset=".42" stopColor="#17114a" /><stop offset=".78" stopColor="#38286f" /><stop offset="1" stopColor="#604089" /></linearGradient>
      <linearGradient id="d-mar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3b4f9e" /><stop offset=".35" stopColor="#26367e" /><stop offset="1" stopColor="#141d52" /></linearGradient>
      <radialGradient id="d-lumbre"><stop offset="0" stopColor="#ff9d4a" stopOpacity=".62" /><stop offset=".45" stopColor="#ff7a3d" stopOpacity=".2" /><stop offset="1" stopColor="#ff7a3d" stopOpacity="0" /></radialGradient>
      <radialGradient id="d-halo"><stop offset="0" stopColor="#fff3cf" stopOpacity=".5" /><stop offset=".4" stopColor="#fff3cf" stopOpacity=".15" /><stop offset="1" stopColor="#fff3cf" stopOpacity="0" /></radialGradient>
    </defs>
    <rect x="-400" y="-700" width="1190" height="1100" fill="url(#d-cielo)" />
    <g fill="#fff">{Array.from({ length: 120 }, (_, i) => <circle key={i} className={i % 6 === 0 ? "tita-d" : undefined} style={i % 6 === 0 ? { animationDelay: `${-s(i * 5) * 5}s` } : undefined} cx={(s(i * 3) * 1000 - 305).toFixed(1)} cy={(s(i * 3 + 1) * 420 - 180).toFixed(1)} r={(.5 + s(i * 3 + 2) * 1).toFixed(2)} opacity={(.35 + s(i * 7) * .6).toFixed(2)} />)}</g>
  </svg>
));
const Lejos = memo(() => (
  <svg {...V} className="lz">
    <path d="M-420 320L-250 262L-170 276L-60 306L6 270L34 250L58 258L90 232L122 252L148 246L196 276L250 300L262 302L316 220Q328 208 341 220L420 306L520 270L640 300L800 320V400H-420Z" fill="#30266a" />
    <path d="M62 260L90 232L122 252L148 246L166 257L150 262L137 256L122 268L104 254L92 264L78 256ZM300 244L316 220Q328 208 341 220L364 246L350 243L341 253L329 243L317 254L309 243Z" fill="#7d6bb8" opacity=".62" />
    <path d="M-420 330C-300 290 -200 300 -100 312C-20 296 60 288 120 302C180 316 240 296 300 292C360 288 420 302 480 312C600 300 700 296 800 320V400H-420Z" fill="#1f194f" />
    <g fill="#ffd98a">{Array.from({ length: 34 }, (_, i) => <rect key={i} x={(s(300 + i * 2) * 1100 - 360).toFixed(1)} y={(310 + s(301 + i * 2) * 14).toFixed(1)} width="1.800" height="2.200" opacity={(.4 + s(350 + i) * .5).toFixed(2)} />)}</g>
  </svg>
));
const ola = (y: number, a: number, p: number) => { let d = `M-480 ${y}`; for (let x = -480; x < 860; x += p) d += `q${p / 4} ${-a} ${p / 2} 0t${p / 2} 0`; return d + "V420H-480Z"; };
const Mar = memo(() => (
  <g className="cosa-d de-mar">
    <rect x="-420" y="303" width="1240" height="100" fill="url(#d-mar)" />
    <g className="reflejo" fill="#fff3cf">{[0, 1, 2, 3, 4, 5].map(i => <rect key={i} x={-9 - i * 3.500 + (i % 2 ? 4 : -3)} y={307 + i * 8} width={18 + i * 7} height="2" rx="1" opacity={.62 - i * .08} style={{ animationDelay: `${i * -.6}s` }} />)}</g>
    <path className="ola" d={ola(318, 3, 64)} fill="#5f7ccb" opacity=".28" /><path className="ola b" d={ola(330, 4.500, 88)} fill="#7c97dd" opacity=".22" /><path className="ola c" d={ola(343, 6, 120)} fill="#a9c0f2" opacity=".2" />
  </g>
));
const Tren = memo(() => (
  <g className="cosa-d de-tren">
    <path d="M-420 325H820" stroke="#0e0a2b" strokeWidth="4" /><path d={Array.from({ length: 22 }, (_, i) => `M${-400 + i * 56} 325V372`).join("")} stroke="#0e0a2b" strokeWidth="5" /><path d={Array.from({ length: 22 }, (_, i) => `M${-400 + i * 56} 346Q${-372 + i * 56} 318 ${-344 + i * 56} 346`).join("")} stroke="#0e0a2b" strokeWidth="4" fill="none" />
    <g className="tren-d"><path d="M0 323V312Q0 306 7 306H40V323Z" fill="#ef7199" /><rect x="6" y="309.500" width="9" height="6" rx="2" fill="#ffe9a8" />{[0, 1, 2, 3, 4].map(i => <g key={i} transform={`translate(${44 + i * 46} 0)`}><rect y="306" width="43" height="17" rx="3.500" fill={i % 2 ? "#8e78d9" : "#6c50c0"} />{[5, 14.500, 24, 33.500].map(x => <rect key={x} x={x} y="310" width="6" height="6" rx="1.500" fill="#ffe9a8" />)}</g>)}<path d="M-2 316L-60 311V325Z" fill="#ffe9a8" opacity=".3" /></g>
  </g>
));
const Cerca = memo(() => <path d="M-420 366C-300 340 -160 338 -60 352C20 326 90 334 160 346C230 357 300 334 360 330C430 326 560 344 820 350V402H-420Z" fill="#130f38" />);
const Rio = memo(() => (
  <g className="cosa-d de-rio"><path d="M226 322C206 326 252 331 232 338C204 347 176 346 170 356C165 366 178 376 128 396H226C234 376 214 368 224 358C234 348 276 346 268 336C262 328 226 328 234 322Z" fill="#4468b8" /><path className="agua" d="M229 323C220 328 256 332 246 340C230 350 194 350 194 360C194 372 196 380 168 396" fill="none" stroke="#b9d6fa" strokeWidth="2.400" strokeLinecap="round" strokeDasharray="9 13" /><path className="agua" d="M231 323C230 329 264 333 254 341C238 351 208 352 208 362C208 374 212 384 198 396" fill="none" stroke="#b9d6fa" strokeWidth="1.800" strokeLinecap="round" strokeDasharray="6 15" opacity=".7" /></g>
));
const Fogata = memo(() => (
  <g className="cosa-d de-fogata"><circle className="lumbre" cx="284" cy="342" r="112" fill="url(#d-lumbre)" />
    <path d="M266 360L302 351M266 351L302 360" stroke="#5a3a33" strokeWidth="6" strokeLinecap="round" />
    <g transform="translate(284 356)"><path className="flama" d="M1 -46C4 -34 17 -27 17 -13C17 -3 9 3 0 3C-9 3 -17 -3 -17 -13C-17 -22 -11 -26 -9 -34C-6 -31 -5 -28 -4 -25C-1 -31 2 -38 1 -46Z" fill="#ff8a3d" /><path className="flama b" d="M0 -27C2 -20 9 -17 9 -8C9 -2 5 1 0 1C-5 1 -9 -2 -9 -8C-9 -15 -2 -19 0 -27Z" fill="#ffd45e" /></g>
    {[0, 1, 2, 3, 4].map(i => <circle key={i} className="brasa" cx={276 + i * 4.500} cy="330" r="1.500" fill="#ffd45e" style={{ animationDelay: `${i * -.7}s`, ["--x" as any]: `${(i - 2) * 9}px` }} />)}</g>
));
const Luciernagas = memo(() => <g className="cosa-d de-grillos">{Array.from({ length: 15 }, (_, i) => <g key={i} transform={`translate(${(s(500 + i * 2) * 620 - 110).toFixed(0)} ${(296 + s(501 + i * 2) * 62).toFixed(0)})`}><g className="lucier" style={{ animationDelay: `${-s(540 + i) * 9}s`, animationDuration: `${7 + s(560 + i) * 5}s` }}><circle r="5" fill="#d9ff8a" opacity=".22" /><circle r="1.700" fill="#ecffb8" /></g></g>)}</g>);
const Pajaros = memo(() => (
  <g className="cosa-d de-pajaritos"><path d="M430 178C390 172 350 184 304 176C288 173 280 166 272 156M330 180C324 189 316 195 306 198" fill="none" stroke="#120d30" strokeWidth="6" strokeLinecap="round" />
    <path d="M276 160C266 157 260 147 264 137C275 139 281 149 276 160ZM308 197C296 201 286 195 284 185C295 181 306 187 308 197ZM360 178C354 167 358 156 368 151C375 160 372 172 360 178Z" fill="#2f7d55" />
    {[[306, 176, "#ffc555", "#f58a4e", 0], [336, 179, "#ff9cc0", "#ffd45e", 1]].map(([x, y, a, b, i]) => <g key={i as number} transform={`translate(${x} ${y})`}><g className="pajaro" style={{ animationDelay: `${(i as number) * -1.7}s` }}><path d="M12 -2C17 0 19 4 20 8C13 7 9 4 6 0Z" fill={b as string} /><path d="M-11 -13C-11 -21 -5 -25 1 -25C8 -25 13 -20 13 -12C13 -4 8 0 0 0C-7 0 -11 -5 -11 -13Z" fill={a as string} /><path d="M-10.500 -17L-18 -14L-10.500 -11Z" fill="#ff8a3d" /><circle cx="-4.500" cy="-16" r="1.700" fill="#15122e" /><path d="M0 -13C6 -15 11 -12 11 -7C6 -3 0 -5 0 -13Z" fill={b as string} /></g></g>)}
    {[0, 1, 2].map(i => <path key={i} className="nota-d" transform={`translate(${284 - i * 12} ${142 - i * 4})`} style={{ animationDelay: `${i * -1.1}s` }} d="M0 8V-3L6 -5V5M0 8A2.400 2 0 1 1 -2.400 6A2.400 2 0 0 1 0 8M6 5A2.400 2 0 1 1 3.600 3A2.400 2 0 0 1 6 5" fill="#fff" stroke="#fff" strokeWidth="1.300" strokeLinejoin="round" />)}</g>
));
const Nubes = memo(() => <g className="cosa-d de-nubes">{[[-60, 34, 120, 40, .9], [70, 14, 130, 46, .96], [215, 26, 130, 44, .9], [350, 10, 130, 48, .96], [500, 34, 130, 40, .9], [-190, 16, 130, 46, .95]].map(([x, y, a, b, o], i) => <ellipse key={i} className="nube-d" style={{ animationDelay: `${i * -7}s` }} cx={x} cy={y} rx={a} ry={b} fill={i % 2 ? "#1b1646" : "#241d57"} opacity={o} />)}</g>);
const Aire = memo(() => (
  <g className="cosa-d de-viento">{[[60, 118, 0], [190, 196, 1], [20, 262, 2]].map(([x, y, i]) => <path key={i} className="racha" style={{ animationDelay: `${i * -1.9}s` }} transform={`translate(${x} ${y})`} d="M0 0H84C104 0 110 -14 102 -23C94 -31 80 -26 82 -15M22 13H112C128 13 134 24 127 32C120 39 108 35 109 26" fill="none" stroke="#dcd6ff" strokeWidth="2.600" strokeLinecap="round" strokeDasharray="150" />)}
    {[0, 1, 2, 3, 4].map(i => <g key={i} className="hoja-d" style={{ animationDelay: `${i * -1.700}s`, animationDuration: `${6 + (i % 3) * 1.600}s`, ["--y" as any]: `${70 + i * 52}px` }}><path d="M0 0C7 -7 15 -5 18 2C11 7 4 6 0 0Z" fill={["#ffb62e", "#ff8fb4", "#8fd98a"][i % 3]} opacity=".85" /></g>)}</g>
));

/* Lo que está en la repisa */
const Gato = () => (
  <g className="cosa-d de-ronroneo"><g className="gato">
    <path d="M250 367C240 344 256 330 288 329C318 328 334 343 332 358C331 365 327 367 320 367Z" fill="#ee9f56" /><path d="M285 330C288 337 287 343 284 348M301 331C305 338 305 344 303 349M316 335C321 341 322 346 321 351" stroke="#c4712d" strokeWidth="4.500" strokeLinecap="round" fill="none" />
    <path className="cola" d="M328 356C332 370 306 371 280 366" fill="none" stroke="#e38f43" strokeWidth="9.500" strokeLinecap="round" />
    <path d="M247 337C245 330 246 325 249 324C252 324 257 328 260 332C264 331 269 331 273 332C276 328 281 324 284 325C287 326 287 332 285 338C288 343 288 349 285 354C281 360 274 363 266 363C257 363 250 360 247 354C244 348 244 342 247 337Z" fill="#f4b06c" />
    <path d="M266 331.500V338M260 332.500V337M272 332.500V337" stroke="#c4712d" strokeWidth="2.600" strokeLinecap="round" /><path d="M253 346.500C255 349 259 349 261 346.500M271 346.500C273 349 277 349 279 346.500" stroke="#3d2314" strokeWidth="2" strokeLinecap="round" fill="none" /><path d="M264 351H268L266 353.200Z" fill="#c2255c" stroke="#c2255c" strokeWidth="1.200" strokeLinejoin="round" /><path d="M244 349L237 348M244 353L238 355M288 349L295 348M288 353L294 355" stroke="#fff" strokeWidth="1" strokeLinecap="round" opacity=".6" />
  </g>{[0, 1, 2].map(i => <text key={i} className="erre" x={292 + i * 5} y="322" style={{ animationDelay: `${i * -1.070}s` }}>r</text>)}</g>
);
const Lampara = () => <g className="cosa-d de-latido"><g className="corazon-d"><circle cx="216" cy="341" r="42" fill="url(#d-rosa)" /><path d="M216 358S199 348 197 336.500C195.600 329 200 324 206 324C210.500 324 213.800 326.500 216 330C218.200 326.500 221.500 324 226 324C232 324 236.400 329 235 336.500C233 348 216 358 216 358Z" fill="#ff7da9" /><path d="M204 330C201.500 332 201 335 202 338" stroke="#ffd3e1" strokeWidth="2.600" strokeLinecap="round" fill="none" /></g><path d="M208 367L211 355H221L224 367Z" fill="#8a5443" /></g>;
const Cajita = () => (
  <g className="cosa-d de-cajita"><path d="M146 345L139 322H179L183 345Z" fill="#ffd3e1" /><g className="baila"><path d="M163 344V332" stroke="#fff" strokeWidth="2.200" strokeLinecap="round" /><path d="M163 332C156 328 154.500 323.500 157 321C159 319.200 162 320 163 322.500C164 320 167 319.200 169 321C171.500 323.500 170 328 163 332Z" fill="#ff7da9" /></g><rect x="141" y="344" width="44" height="23" rx="3.500" fill="#9a82ea" /><path d="M147 356H179" stroke="#ffd45e" strokeWidth="2.600" strokeLinecap="round" strokeDasharray=".1 6" /><path className="manija" d="M185 356H190V349" fill="none" stroke="#ffd45e" strokeWidth="2.600" strokeLinecap="round" strokeLinejoin="round" />
    {[0, 1, 2].map(i => <path key={i} className="nota-d" transform={`translate(${166 + i * 7} 312)`} style={{ animationDelay: `${i * -1.1}s` }} d="M0 8V-3L6 -5V5M0 8A2.400 2 0 1 1 -2.400 6A2.400 2 0 0 1 0 8M6 5A2.400 2 0 1 1 3.600 3A2.400 2 0 0 1 6 5" fill="#ffd3e1" stroke="#ffd3e1" strokeWidth="1.300" strokeLinejoin="round" />)}</g>
);
const Ventilador = () => <g className="cosa-d de-ventilador"><path d="M356 340V362" stroke="#7f93bd" strokeWidth="6" /><path d="M340 367C340 360 346 358 356 358C366 358 372 360 372 367Z" fill="#7f93bd" /><circle cx="356" cy="316" r="26" fill="#a9bde0" opacity=".2" /><g className="aspas">{[0, 120, 240].map(r => <path key={r} d="M356 316C348 309 349 296 359 294C367 294 369 304 356 316Z" fill="#dfe9fb" opacity=".9" transform={`rotate(${r} 356 316)`} />)}</g><circle cx="356" cy="316" r="25" fill="none" stroke="#a9bde0" strokeWidth="3" /><circle cx="356" cy="316" r="17" fill="none" stroke="#a9bde0" strokeWidth="1.300" opacity=".7" /><circle cx="356" cy="316" r="4.500" fill="#7f93bd" /></g>;
const Bocina = ({ c }: { c: string }) => <g className="cosa-d de-ruido"><circle className="onda-r" cx="36" cy="343" r="24" fill="none" stroke={c} strokeWidth="2" /><circle className="onda-r b" cx="36" cy="343" r="24" fill="none" stroke={c} strokeWidth="2" /><circle cx="36" cy="343" r="24" fill="#3a2f78" /><circle cx="36" cy="343" r="20" fill="none" stroke={c} strokeWidth="3.500" /><g fill="#a99be8">{[[0, 0], [6, 0], [-6, 0], [0, 6], [0, -6], [4.300, 4.300], [-4.300, 4.300], [4.300, -4.300], [-4.300, -4.300], [11, 0], [-11, 0], [0, 11], [0, -11], [9.500, 5.500], [-9.500, 5.500], [9.500, -5.500], [-9.500, -5.500], [5.500, 9.500], [-5.500, 9.500], [5.500, -9.500], [-5.500, -9.500]].map(([x, y], i) => <circle key={i} cx={36 + x} cy={343 + y} r="1.300" />)}</g><path d="M22 367H50" stroke="#2a2260" strokeWidth="5" strokeLinecap="round" /></g>;

const Cortina = ({ der }: { der?: boolean }) => (
  <svg className={der ? "cortina-d der" : "cortina-d"} viewBox="0 0 70 400" preserveAspectRatio={der ? "xMaxYMax slice" : "xMinYMax slice"} aria-hidden="true"><g transform={der ? "translate(70 0) scale(-1 1)" : undefined}><path d="M-6 -600H48C52 60 44 150 17 226H-6Z" fill="#a43c6e" /><path d="M-6 230H17C22 270 23 320 20 368H-6Z" fill="#93325f" /><path d="M10 -600C13 60 9 150 3 224M24 -600C27 60 23 140 9 224M37 -600C39 60 33 140 15 222M7 236C9 280 9 320 7 366" stroke="#7d2850" strokeWidth="2.600" fill="none" strokeLinecap="round" opacity=".6" /><path d="M-6 221H16Q21 221 21 227T16 233H-6Z" fill="#ffc555" /></g></svg>
);

export function Ventanal({ m, suena, p, hijo, children }: { m: Mezcla; suena: boolean; /** de 0 a 1: cuánto lleva de la noche. null: no se apaga */ p: number | null; hijo?: { ropa?: Figura["ropa"]; nacioAt?: number; color: string; especie?: string } | null; children?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null), [arriba, setArriba] = useState(0), luna = useMemo(() => cieloDe(new Date()).luna, []), [rayo, setRayo] = useState<{ k: number; x: number } | null>(null);
  const ids = (Object.keys(m) as Id[]).filter(k => (m[k] ?? 0) > 0), ruidos = (["blanco", "rosa", "cafe"] as Id[]).filter(k => m[k]).sort((a, b) => m[b]! - m[a]!);
  /* Hasta dónde se alcanza a ver el cielo: en pantallas anchas se recorta por arriba y la luna tiene que caber */
  useLayoutEffect(() => { const e = ref.current!, f = () => { const r = e.getBoundingClientRect(), k = Math.max(r.width / 390, r.height / 400); setArriba(400 - r.height / k); }; f(); const o = new ResizeObserver(f); o.observe(e); return () => o.disconnect(); }, []);
  useEffect(() => al("rayo", () => setRayo({ k: Date.now(), x: 70 + Math.random() * 230 })), []);
  const q = p == null ? .46 : .12 + .9 * p, alto = Math.max(arriba + 96, 86), x = 45 + 300 * q, y = 322 - Math.sin(Math.PI * Math.min(1, q)) * (322 - alto);
  const svg = useMemo(() => (hijo ? dibujoDe({ ...hijo, ropa: { ...hijo.ropa, cabeza: "dormir" } }).replace("<svg ", '<svg width="70" height="72" x="66" y="298" ') : ""), [hijo?.color, hijo?.especie, JSON.stringify(hijo?.ropa), hijo?.nacioAt]);
  return (
    <div ref={ref} className={`ventanal${suena ? " suena" : ""}${ids.map(i => " con-" + i).join("")}${m.lluvia || m.tormenta ? " con-nubes" : ""}${ruidos.length ? " con-ruido" : ""}`} style={{ ["--aire" as any]: Math.max(m.viento ?? 0, (m.tormenta ?? 0) * .6, .1), ["--agua" as any]: Math.max(m.lluvia ?? 0, m.tormenta ?? 0), ["--ruido" as any]: ruidos.length ? COLOR[ruidos[0]][0] : "#fff" }}>
      <Cielo />
      <svg {...V} className="lz"><g className="luna-d" style={{ transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)` }}><circle r="66" fill="url(#d-halo)" /><g transform="rotate(-24)"><path d={formaLuna(luna.fase, Math.max(.2, luna.luz))} transform="scale(24)" fill="#fff3cf" /></g></g></svg>
      <Lejos />
      <svg {...V} className="lz"><g style={{ ["--x-luna" as any]: `${x.toFixed(1)}px` }}><Mar /></g><Tren /><Cerca /><Rio /><Fogata /><Luciernagas /><Pajaros /><Nubes /><Aire />
        {rayo && <path key={rayo.k} className="rayo-d" transform={`translate(${rayo.x} ${Math.max(0, arriba)})`} d="M4 40L-14 112H2L-12 168L24 98H8L22 40Z" fill="#f6efff" />}</svg>
      {rayo && <i key={rayo.k} className="destello" />}
      <i className="gotas lejos" /><i className="gotas" />
      <svg {...V} className="lz vidrio">{Array.from({ length: 26 }, (_, i) => <ellipse key={i} cx={(s(700 + i * 2) * 640 - 120).toFixed(0)} cy={(40 + s(701 + i * 2) * 290).toFixed(0)} rx={(1.300 + s(760 + i) * 1.600).toFixed(1)} ry={(1.800 + s(760 + i) * 2.400).toFixed(1)} fill="#dfe8ff" opacity={(.16 + s(780 + i) * .3).toFixed(2)} />)}{[0, 1, 2, 3].map(i => <g key={i} transform={`translate(${[88, 176, 262, 330][i]} 0)`}><g className="resbala" style={{ animationDelay: `${i * -2.600}s` }}><path d="M0 -30V0" stroke="#dfe8ff" strokeWidth="1.500" strokeLinecap="round" opacity=".16" /><ellipse rx="1.900" ry="2.700" fill="#dfe8ff" opacity=".55" /></g></g>)}</svg>
      <Cortina /><Cortina der />
      <svg {...V} className="lz">
        <defs><radialGradient id="d-tibio"><stop offset="0" stopColor="#ffc07a" /><stop offset="1" stopColor="#ffb066" stopOpacity="0" /></radialGradient><radialGradient id="d-rosa"><stop offset="0" stopColor="#ff7da9" stopOpacity=".6" /><stop offset="1" stopColor="#ff7da9" stopOpacity="0" /></radialGradient><linearGradient id="d-rep" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8a5443" /><stop offset=".34" stopColor="#8a5443" /><stop offset=".36" stopColor="#6b3e34" /><stop offset="1" stopColor="#5a332c" /></linearGradient></defs>
        <rect x="-420" y={Z} width="1240" height="34" fill="url(#d-rep)" /><ellipse className="cosa-d de-fogata tibio" cx="284" cy={Z + 1} rx="190" ry="11" fill="url(#d-tibio)" />
        <Ventilador />{ruidos.length > 0 && <Bocina c={COLOR[ruidos[0]][0]} />}<Cajita /><Lampara /><Gato />
        {svg && <g className={`hj ${suena ? "hj-duerme" : ""}`} dangerouslySetInnerHTML={{ __html: svg }} />}{svg && suena && [0, 1, 2].map(i => <text key={i} className="zeta" x={122 + i * 6} y="312" style={{ animationDelay: `${i * -.9}s` }}>z</text>)}
      </svg>
      {children}
    </div>
  );
}
