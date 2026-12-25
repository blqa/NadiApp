/* Las flores del mirador cambian con la temporada, como en la ciudad:
   nochebuenas en diciembre, jacarandas en primavera, cempasúchil en
   otoño y bugambilias el resto del año. */
import type { Temporada } from "./astro";

const petalo = (l: number, a: number) => `M0 0C${a} ${-l * .25} ${a} ${-l * .7} 0 ${-l}C${-a} ${-l * .7} ${-a} ${-l * .25} 0 0Z`;
const gira = (n: number, d: string, relleno: string, desde = 0, op = 1) => Array.from({ length: n }, (_, i) => <path key={relleno + i + desde} d={d} fill={relleno} opacity={op} transform={`rotate(${desde + (360 / n) * i})`} />);

export const Nochebuena = () => (
  <g>
    {gira(5, petalo(27, 9), "#2f7a55", 12)}
    {gira(6, petalo(25, 8), "#c81e3a", 30)}
    {gira(6, petalo(19, 6.5), "#e23a50", 0)}
    {gira(5, petalo(11, 4), "#ef5c69", 18)}
    {[[0, -2], [2.6, 1], [-2.6, 1], [0, 3]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.7" fill={i % 2 ? "#ffcf4a" : "#f2a922"} />)}
  </g>
);
export const Bugambilia = ({ tono = 0 }: { tono?: number }) => {
  const [a, b, c] = [["#d42d75", "#e9549a", "#f58abd"], ["#b81e63", "#d43a80", "#ec76ab"], ["#e24a8d", "#f277ac", "#fbaed0"]][tono % 3];
  return <g>{gira(3, "M0 0C9 -3 13 -14 0 -22C-13 -14 -9 -3 0 0Z", a, 0)}{gira(3, "M0 0C6 -3 9 -11 0 -17C-9 -11 -6 -3 0 0Z", b, 0)}{gira(3, "M0 -3V-13", "none", 0)}{gira(3, "M-.5 -2h1l-.2 -11h-.6z", c, 0)}<circle r="2" fill="#fff5d6" /></g>;
};
export const Cempasuchil = () => (
  <g>
    {gira(12, petalo(19, 6), "#e8860a", 0)}{gira(11, petalo(15.5, 5.4), "#f59d15", 14)}{gira(9, petalo(12, 4.800), "#ffb62e", 4)}{gira(7, petalo(8, 4), "#ffc95a", 20)}{gira(5, petalo(4.500, 2.600), "#ffdc8c", 8)}
  </g>
);
const Campanita = () => (<g><path d="M-3 0C-4 5-6 8-8 12C-5 11-4 13-2.500 14.500C-1 13 1 13 2.500 14.500C4 13 5 11 8 12C6 8 4 5 3 0C1.500-2-1.500-2-3 0Z" fill="#8d72dc" /><path d="M-1.500 1C-2 5-3 8-4 11C-2.500 11-1.500 12.500 0 13V0Z" fill="#a992ec" /></g>);
export const Jacaranda = () => (
  <g>{[[-14, -4, 30], [-6, -13, 8], [5, -14, -10], [13, -5, -32], [-9, 4, 18], [1, 0, 0], [9, 5, -20], [-2, -22, 4]].map(([x, y, r], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${r}) scale(${.86 + (i % 3) * .08})`}><Campanita /></g>)}</g>
);
const Hoja = ({ x, y, r, k = 1, c = "#2f7a55" }: { x: number; y: number; r: number; k?: number; c?: string }) => <path d="M0 0C8 -4 9 -15 0 -24C-9 -15 -8 -4 0 0Z" fill={c} transform={`translate(${x} ${y}) rotate(${r}) scale(${k})`} />;

/** Los dos macizos de las esquinas, sobre el muro */
export function Macizos({ t, lado }: { t: Temporada; lado?: "izq" | "der" }) {
  const F = (i: number) => (t === "nochebuena" ? <Nochebuena /> : t === "cempasuchil" ? <Cempasuchil /> : t === "jacaranda" ? <Jacaranda /> : <Bugambilia tono={i} />);
  const izq = [[8, 500, 1.15, -8], [42, 519, 1, 14], [-4, 540, 1.1, 30], [70, 541, .82, -20], [30, 553, 1.02, 40], [22, 474, .74, 10]];
  const der = [[380, 512, 1.12, 8], [350, 535, .94, -16], [392, 549, 1, 30], [366, 484, .7, -12], [322, 553, .8, 22]];
  const hojas = [[20, 520, -40], [55, 530, 30], [4, 518, 10], [48, 552, 80], [84, 552, 40], [12, 482, -20], [36, 486, 34], [372, 532, 20], [340, 548, -50], [386, 496, 28], [360, 506, -30], [310, 558, -70], [352, 488, 40]];
  const va = (x: number) => !lado || (lado === "izq") === x < 195;
  return (
    <g className="macizos">
      {hojas.filter(h => va(h[0])).map(([x, y, r], i) => <Hoja key={i} x={x} y={y} r={r} k={1.05 + (i % 3) * .12} c={i % 2 ? "#2f7a55" : "#3c8f66"} />)}
      {[...izq, ...der].filter(f => va(f[0])).map(([x, y, k, r], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${r}) scale(${k})`}><g className="flor" style={{ animationDelay: `${-i * .7}s` }}>{F(i)}</g></g>)}
    </g>
  );
}
