/* Ráfagas de corazones, pétalos o confeti: salen de donde tocaste.
   Usan un solo lienzo encima de todo, que solo existe mientras hay algo que pintar. */
import { entre } from "@/util/azar";
import { suena } from "@/util/suena";
import { sinMovimiento } from "@/util/toque";

type Forma = "corazon" | "petalo" | "estrella" | "papel";
interface P { x: number; y: number; vx: number; vy: number; g: number; vg: number; t: number; vida: number; baja: number; color: string; forma: Forma; peso: number }
const FORMAS: Record<Exclude<Forma, "papel">, Path2D> = {
  corazon: new Path2D("M0,-.3C-.9,-1.1-1.9,.1 0,1.5C1.9,.1 .9,-1.1 0,-.3Z"),
  petalo: new Path2D("M0,-1.4C1.1,-.8 1.1,.8 0,1.4C-1.1,.8-1.1,-.8 0,-1.4Z"),
  estrella: new Path2D("M0,-1.6L.4,-.45L1.6,-.35L.65,.35L1,1.5L0,.85L-1,1.5L-.65,.35L-1.6,-.35L-.4,-.45Z"),
};
let callar = 0; // hasta cuándo no suenan: en una ráfaga basta con la primera
let ps: P[] = [], lienzo: HTMLCanvasElement | null = null, x: CanvasRenderingContext2D, antes = 0;

export const colorDe = (v: string) => getComputedStyle(document.documentElement).getPropertyValue(v).trim() || "#c2255c";

export function chispas(px: number, py: number, o: { cuantas?: number; formas?: Forma[]; colores?: string[]; fuerza?: number; arriba?: boolean } = {}) {
  if (performance.now() > callar) { callar = performance.now() + 260; suena("brillo"); }
  if (sinMovimiento()) return;
  const { cuantas = 20, formas = ["corazon", "corazon", "petalo"], fuerza = 1, arriba = true } = o;
  const colores = o.colores ?? [colorDe("--bugambilia"), colorDe("--jacaranda"), colorDe("--cempa-vivo")];
  for (let i = 0; i < cuantas; i++) {
    const a = arriba ? entre(-Math.PI * .92, -Math.PI * .08) : entre(0, Math.PI * 2), v = entre(3, 9.5) * fuerza;
    ps.push({ x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: entre(-.5, .5), vg: entre(-.13, .13), t: entre(5, 11), vida: 1, baja: entre(.011, .019), color: colores[i % colores.length], forma: formas[Math.floor(Math.random() * formas.length)], peso: entre(.14, .24) });
  }
  if (!lienzo) {
    lienzo = document.createElement("canvas");
    lienzo.setAttribute("aria-hidden", "true");
    lienzo.style.cssText = "position:fixed;inset:0;width:100%;height:100%;z-index:300;pointer-events:none";
    const k = Math.min(2, devicePixelRatio || 1);
    lienzo.width = innerWidth * k; lienzo.height = innerHeight * k;
    document.body.append(lienzo); x = lienzo.getContext("2d")!; x.scale(k, k);
    antes = performance.now(); requestAnimationFrame(cuadro);
  }
}
/** Desde un botón */
export function chispasEn(el: Element | null | undefined, o?: Parameters<typeof chispas>[2]) {
  const r = el?.getBoundingClientRect(); if (r) chispas(r.left + r.width / 2, r.top + r.height / 2, o);
}
/** Lluvia de confeti por toda la pantalla */
export function fiesta(olas = 9) {
  callar = performance.now() + olas * 130 + 300; suena("fiesta");
  for (let i = 0; i < olas; i++) setTimeout(() => chispas(entre(innerWidth * .08, innerWidth * .92), innerHeight * entre(.55, .98), { cuantas: 14, formas: ["papel", "papel", "corazon", "estrella"], fuerza: 1.35 }), i * 130);
}
function cuadro(t: number) {
  if (!lienzo) return;
  const d = Math.min(2.4, (t - antes) / 16.7); antes = t;
  x.clearRect(0, 0, innerWidth, innerHeight);
  ps = ps.filter(p => p.vida > 0 && p.y < innerHeight + 40);
  for (const p of ps) {
    p.vida -= p.baja * d; p.vy += p.peso * d; p.vx *= Math.pow(.985, d); p.x += p.vx * d; p.y += p.vy * d; p.g += p.vg * d;
    x.save(); x.globalAlpha = Math.max(0, Math.min(1, p.vida * 1.8)); x.translate(p.x, p.y); x.rotate(p.g); x.fillStyle = p.color;
    if (p.forma === "papel") { x.scale(1, Math.cos(p.g * 5)); x.fillRect(-p.t * .5, -p.t * .32, p.t, p.t * .64); }
    else { x.scale(p.t, p.t); x.fill(FORMAS[p.forma]); }
    x.restore();
  }
  if (ps.length) requestAnimationFrame(cuadro); else { lienzo.remove(); lienzo = null; }
}
