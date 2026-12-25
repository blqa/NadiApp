/* Un ramo de flores para mandar: se guarda como "tipo.color,tipo.color…" */
import { useMemo } from "react";
import { cabeza, FLORES, hoja } from "./flores";

export type Flores = [tipo: number, color: number][];
export const TOPE = 13;
export const leerRamo = (s?: string): Flores => (s ?? "").split(",").filter(Boolean).map(x => x.split(".").map(Number) as [number, number]).filter(([a]) => FLORES[a]);
export const escribirRamo = (f: Flores) => f.map(x => x.join(".")).join(",");
export const PAPELES = [["#f6cfdc", "#e9a9bf"], ["#d9cdf7", "#b8a4ec"], ["#e2c39a", "#c69f6e"], ["#fbf6ea", "#e4dac4"], ["#c3e6d5", "#94cdb3"]];

/* En qué lugar cae cada flor: del centro hacia afuera */
const SITIOS: [number, number][] = [[120, 106], [85, 96], [155, 96], [104, 62], [138, 62], [66, 126], [174, 126], [120, 142], [58, 80], [182, 80], [78, 46], [163, 46], [120, 30]];

export function Ramo({ f, papel = 0, abre, liston = "#c2255c" }: { f: Flores; papel?: number; abre?: boolean; liston?: string }) {
  const [p1, p2] = PAPELES[papel] ?? PAPELES[0];
  const puestas = useMemo(() => f.map(([t, c], i) => ({ i, x: SITIOS[i % TOPE][0], y: SITIOS[i % TOPE][1], svg: cabeza(t, c) })).sort((a, b) => a.y - b.y), [f]);
  return (
    <svg className={`ramo${abre ? " abre" : ""}`} viewBox="0 0 240 290" role="img" aria-label={`Un ramo de ${f.length} flores`}>
      <path d="M38 142C52 128 188 128 202 142L140 268C132 274 108 274 100 268Z" fill={p2} />
      <g fill="none" stroke="#5b8a37" strokeWidth="3" strokeLinecap="round">{puestas.map(({ i, x, y }) => <path key={i} d={`M120 236Q${(x + 120) / 2} ${(y + 220) / 2} ${x} ${y}`} />)}</g>
      {[[-150, 62, 128], [-30, 178, 128], [-122, 84, 84], [-58, 158, 84], [-95, 112, 56], [180, 60, 150], [0, 180, 150]].map(([a, x, y], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${a}) scale(1.900)`} dangerouslySetInnerHTML={{ __html: hoja(17, i % 2 ? "#6c9a43" : "#548a3d") }} />)}
      {puestas.map(({ i, x, y, svg }) => <g key={i} transform={`translate(${x} ${y}) rotate(${(x - 120) * .28})`}><g className="fl" style={{ animationDelay: `${.12 + i * .09}s` }} dangerouslySetInnerHTML={{ __html: svg }} /></g>)}
      <path d="M38 142C62 168 96 178 124 172L112 270C108 271 103 270 100 268Z" fill={p1} />
      <path d="M202 142C180 170 142 182 104 172L128 271C133 271 138 270 140 268Z" fill={p1} />
      <path d="M202 142C180 170 142 182 104 172L107 184C146 192 178 176 196 154Z" fill="#fff" opacity=".28" />
      <g fill={liston}><path d="M96 220C110 226 130 226 144 220L141 231C130 236 110 236 99 231Z" /><path d="M120 227C102 208 84 212 88 224C91 234 108 234 120 227Z" /><path d="M120 227C138 208 156 212 152 224C149 234 132 234 120 227Z" /><path d="M118 229L104 258L112 254L117 262L123 230ZM122 229L136 258L128 254L124 262L118 230Z" /><circle cx="120" cy="227" r="5.500" /></g>
    </svg>
  );
}
