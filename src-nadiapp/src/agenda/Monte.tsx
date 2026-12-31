/* La montaña del año: el caminito de puntos sube hasta la cima, con una banderita por cada meta.
   Quien te acompaña va subiendo según lo que llevas de tus metas. */
import { memo, useMemo } from "react";
import { Mascota } from "@/jugar/Mascota";
import type { Hijo } from "@/jugar/cuidar";
import type { Con } from "@/nube";
import { avance, type Meta } from "./datos";

/** El caminito, de abajo a la izquierda hasta la cima */
const CAMINO: [number, number][] = [[118, 352], [168, 348], [226, 344], [276, 336], [298, 322], [282, 306], [236, 296], [204, 282], [200, 266], [226, 252], [262, 238], [282, 222], [276, 204], [248, 190], [226, 174], [230, 156], [252, 140], [262, 124], [254, 108]];
const largos = (() => { const l = [0]; for (let i = 1; i < CAMINO.length; i++) l.push(l[i - 1] + Math.hypot(CAMINO[i][0] - CAMINO[i - 1][0], CAMINO[i][1] - CAMINO[i - 1][1])); return l; })();
/** El punto del camino que va en  p  (0 = abajo, 1 = la cima) */
function punto(p: number): [number, number] {
  const L = largos[largos.length - 1] * Math.min(1, Math.max(0, p)); let i = 1; while (i < largos.length - 1 && largos[i] < L) i++;
  const a = CAMINO[i - 1], b = CAMINO[i], k = (L - largos[i - 1]) / (largos[i] - largos[i - 1] || 1); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
}
const CAMINO_D = "M" + CAMINO.map(([x, y]) => `${x} ${y}`).join("L");

/** Colores de cada hora */
const HORAS = {
  alba: { c1: "#ffd3c4", c2: "#ffe9e0", sol: "#ffb59a", m: ["#f2a9c4", "#e6a0c9", "#d6a3dc", "#c9b0ea"], pasto: "#f6cfe0", nube: "#fff4f2" },
  dia: { c1: "#ffd6e7", c2: "#fff1f6", sol: "#ffe9a0", m: ["#f3b2cf", "#e7a6cc", "#d4a6de", "#c8b6ee"], pasto: "#f9d9e7", nube: "#ffffff" },
  tarde: { c1: "#f7a8b8", c2: "#ffd8b8", sol: "#ffb36b", m: ["#e791b1", "#d986b2", "#bf87c8", "#a78fd6"], pasto: "#f1c3d4", nube: "#ffe6dc" },
  noche: { c1: "#2a2160", c2: "#5a4592", sol: "#fff1c9", m: ["#6e5aa8", "#5f4c9b", "#4f408c", "#43397d"], pasto: "#3d3175", nube: "#7b6bb5" },
} as const;

export const COMPAS: { id: string; n: string; c: string; e: string }[] = [{ id: "ajolote", n: "Ajolotito", c: "rosa", e: "ajolote" }, { id: "gatito", n: "Gatito", c: "lila", e: "gatito" }, { id: "osito", n: "Osito", c: "menta", e: "osito" }];

export const Monte = memo(function Monte({ hora, metas, p, compa, hijo, feliz }: { hora: keyof typeof HORAS; metas: Con<Meta>[]; p: number; compa?: string; hijo?: Hijo | null; feliz?: boolean }) {
  const k = HORAS[hora], noche = hora === "noche", [sx, sy] = { alba: [64, 236], dia: [340, 118], tarde: [342, 232], noche: [338, 112] }[hora], [x, y] = punto(p), banderas = useMemo(() => metas.slice(0, 8).map((m, i, l) => ({ m, en: punto((i + 1) / (l.length + 1)), lista: avance(m) >= 1 })), [metas]);
  const c = compa === "hijo" && hijo ? null : COMPAS.find(z => z.id === compa) ?? COMPAS[0];
  return (
    <div className="p-monte" data-hora={hora}>
      <svg viewBox="0 0 400 380" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <defs>
          <linearGradient id="pm-cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={k.c1} /><stop offset="1" stopColor={k.c2} /></linearGradient>
          <radialGradient id="pm-sol"><stop offset="0" stopColor={k.sol} /><stop offset=".55" stopColor={k.sol} stopOpacity=".55" /><stop offset="1" stopColor={k.sol} stopOpacity="0" /></radialGradient>
          <linearGradient id="pm-nieve" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor={noche ? "#cfc6f0" : "#fde7f0"} /></linearGradient>
        </defs>
        <rect x="-300" y="-200" width="1000" height="600" fill="url(#pm-cielo)" />
        {noche && <g fill="#fff">{Array.from({ length: 40 }, (_, i) => <circle key={i} className={i % 5 ? undefined : "pm-tita"} cx={(i * 97) % 640 - 120} cy={(i * 53) % 170 + 6} r={i % 3 ? .9 : 1.500} opacity={.5 + (i % 4) * .12} />)}</g>}
        <circle className="pm-sol" cx={sx} cy={sy} r="58" fill="url(#pm-sol)" />
        <circle cx={sx} cy={sy} r={noche ? 16 : 24} fill={k.sol} opacity={noche ? 1 : .9} />
        {noche && <circle cx={sx + 8} cy={sy - 6} r="14" fill={k.c1} />}
        <g className="pm-nubes" fill={k.nube} opacity={noche ? .35 : .95}><path d="M300 74a14 14 0 0 1 26-6a11 11 0 0 1 18 9H296a6 6 0 0 1 4-3Z" /><path className="b" d="M20 128a12 12 0 0 1 22-5a9 9 0 0 1 15 8H17a5 5 0 0 1 3-3Z" /><path className="c" d="M180 52a10 10 0 0 1 18-4a8 8 0 0 1 13 6H177a4 4 0 0 1 3-2Z" /></g>
        <path d="M-200 360L-40 196L60 272L120 230L200 330Z" fill={k.m[3]} />
        <path d="M250 340L360 210L520 360Z" fill={k.m[2]} />
        <path d="M-60 370L70 234L190 362Z" fill={k.m[1]} />
        <path d="M120 366L256 92L400 366Z" fill={k.m[0]} />
        <path d="M256 92L400 366H310L250 240Z" fill="#000" opacity=".06" />
        <path d="M256 92L226 152Q238 146 246 156Q256 146 266 156Q276 148 286 152Z" fill="url(#pm-nieve)" />
        <path d="M-200 352Q100 336 200 346T600 350V400H-200Z" fill={k.pasto} />
        {[[30, 338], [62, 344], [330, 342], [364, 336], [8, 346]].map(([a, b], i) => <g key={i} transform={`translate(${a} ${b})`}><path d="M0 0V-12" stroke={noche ? "#5d4b98" : "#c792b5"} strokeWidth="2" /><circle cy="-17" r="8" fill={["#f6b4cf", "#d7b9f2", "#f6c0d6", "#cdb5f5", "#f7c4dc"][i]} opacity={noche ? .55 : 1} /></g>)}
        <path d={CAMINO_D} fill="none" stroke="#fff" strokeWidth="3" strokeDasharray=".1 9" strokeLinecap="round" opacity={noche ? .55 : .95} />
        <g className="pm-cima" transform="translate(254 92)"><path d="M0 0V-34" stroke="#7a3a5e" strokeWidth="2.400" /><path className="pm-tela" d="M0 -34L20 -27L0 -20Z" fill={p >= 1 ? "#ffc555" : "#fff"} stroke="#c2255c" strokeWidth="1.400" strokeLinejoin="round" /></g>
        {banderas.map(({ m, en, lista }, i) => <g key={m.id ?? i} transform={`translate(${en[0]} ${en[1]})`} className={lista ? "pm-lista" : undefined}><path d="M0 0V-16" stroke="#7a3a5e" strokeWidth="1.600" /><path d="M0 -16L11 -12L0 -8Z" fill={lista ? "var(--yo)" : "#fff"} stroke="var(--yo)" strokeWidth="1" /></g>)}
        <g transform="translate(300 316)"><path d="M0 18V-2L22 -18L44 -2V18Z" fill="#fff6fa" /><path d="M-5 0L22 -22L49 0" fill="none" stroke="#f08db4" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" /><rect x="7" y="2" width="12" height="16" rx="5" fill="#d9779f" /><rect x="26" y="1" width="11" height="9" rx="2" fill={noche ? "#ffd98a" : "#ffe8a8"} /><path d="M33 -22c-2-3 1-6 3-4c2-2 5 1 3 4l-3 3Z" fill="#ff7aa8" /></g>
      </svg>
      <div className="pm-quien" style={{ left: `${(x / 400) * 100}%`, top: `${(y / 380) * 100}%` }}>
        <span className="pm-pct">{Math.round(p * 100)}%</span>
        <div className="pm-figura">{c ? <Mascota color={c.c} especie={c.e} modo={feliz ? "feliz" : "quieto"} /> : <Mascota h={hijo} modo={feliz ? "feliz" : "quieto"} />}</div>
      </div>
    </div>
  );
});
