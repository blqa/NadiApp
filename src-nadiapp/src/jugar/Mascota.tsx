import { useMemo } from "react";
import { dibujo, esBebe } from "./hijito";
import type { Puesta } from "./ropa";
import "./hijito.css";

export type Modo = "quieto" | "camina" | "duerme" | "come" | "feliz";
export interface Figura { color: string; especie?: string; ropa?: Puesta; nacioAt?: number }
/** Un hijito dibujado, haciendo algo. Con  h  sale completo, con su ropa puesta */
export function Mascota({ h, color, especie, ropa, modo = "quieto", hambre, sucio, corazones = 0 }: { h?: Figura | null; color?: string; especie?: string; ropa?: Puesta; modo?: Modo; hambre?: boolean; sucio?: boolean; corazones?: number }) {
  const c = color ?? h?.color ?? "cielo", e = especie ?? (h ? h.especie ?? "lunito" : "marcianito"), r = ropa ?? h?.ropa, b = !!h && esBebe(h), k = JSON.stringify(r ?? {});
  const svg = useMemo(() => dibujo(c, e, { ropa: r, bebe: b }), [c, e, k, b]); // eslint-disable-line
  return (
    <div className={`hj${modo !== "quieto" ? " hj-" + modo : ""}${hambre && (modo === "quieto" || modo === "camina") ? " hj-hambre" : ""}${sucio ? " hj-sucio" : ""}`}>
      <div style={{ height: "100%" }} dangerouslySetInnerHTML={{ __html: svg }} />
      {modo === "duerme" && <span className="hj-zzz"><i>z</i><i>z</i><i>Z</i></span>}
      {corazones > 0 && <span className="hj-corazones" key={corazones}>{[-14, 0, 14].map((x, i) => <i key={x} style={{ ["--x" as any]: `${x}px`, animationDelay: `${i * .12}s` }}>♥</i>)}</span>}
    </div>
  );
}

/** Lo que comen */
export function Comida({ e }: { e: string }) {
  if (e === "🍓") return (
    <svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 43C13 38 6 27 8 18C10 11 18 11 24 14C30 11 38 11 40 18C42 27 35 38 24 43Z" fill="#e8364f" /><path d="M12 19C13 15 17 14 20 15" fill="none" stroke="#ff8a97" strokeWidth="2.400" strokeLinecap="round" />{[[17, 22], [24, 21], [31, 22], [14, 28], [21, 28], [28, 28], [34, 28], [18, 34], [25, 35], [31, 33]].map(([x, y]) => <ellipse key={x + "-" + y} cx={x} cy={y} rx="1" ry="1.700" fill="#ffd9a0" />)}<path d="M24 15C20 17 15 16 13 12C17 10 20 10 22 12C22 9 22 7 24 5C26 7 26 9 26 12C28 10 31 10 35 12C33 16 28 17 24 15Z" fill="#3c9a5c" /></svg>
  );
  if (e === "🍪") return (
    <svg viewBox="0 0 48 48" aria-hidden="true"><path d="M41 21C43 33 35 43 24 43C13 43 5 35 5 24C5 13 13 5 23 5C22 9 25 12 29 11C28 16 32 19 36 17C37 19 39 21 41 21Z" fill="#dda05a" /><path d="M9 27C10 34 16 39 24 39.500" fill="none" stroke="#f2c388" strokeWidth="2.200" strokeLinecap="round" />{[[17, 15, 2.600], [14, 25, 3], [24, 22, 2.400], [22, 33, 3], [32, 30, 2.600], [31, 37, 1.700]].map(([x, y, r]) => <circle key={x + "-" + y} cx={x} cy={y} r={r} fill="#6b3a24" />)}</svg>
  );
  if (e === "🌮") return (
    <svg viewBox="0 0 48 48" aria-hidden="true"><path d="M7 33C7 18 15 10 26 10C37 10 43 19 43 31Z" fill="#c98b3c" /><path d="M9 27C10 22 13 24 14 20C17 21 18 17 21 17C24 19 26 14 30 17C33 16 34 20 37 21C39 23 41 24 41 29" fill="none" stroke="#5fae46" strokeWidth="5" strokeLinecap="round" /><circle cx="19" cy="20" r="2.600" fill="#e8364f" /><circle cx="31" cy="19" r="2.600" fill="#e8364f" /><path d="M4 37C4 23 12 16 22 16C33 16 40 24 40 37C40 39 38 39 36 39H8C6 39 4 39 4 37Z" fill="#f4c25a" /><path d="M13 27V27.100M21 23V23.100M29 28V28.100M18 32V32.100M26 34V34.100" stroke="#d99a34" strokeWidth="2.600" strokeLinecap="round" /></svg>
  );
  if (e === "🥐") return (
    <svg viewBox="0 0 48 48" aria-hidden="true"><path d="M4 31C4 18 13 9 24 9C35 9 44 18 44 31C44 38 37 40 24 40C11 40 4 38 4 31Z" fill="#d9974f" /><path d="M7 27C8 17 15 11 24 11C33 11 40 17 41 27C38 32 32 31 24 31C16 31 10 32 7 27Z" fill="#ffe3ea" /><path d="M24 11V31M24 12C17 15 14 22 15 31M24 12C31 15 34 22 33 31M10 20C15 22 33 22 38 20" stroke="#f0a3b8" strokeWidth="1.900" fill="none" strokeLinecap="round" /></svg>
  );
  if (e === "🍉") return (
    <svg viewBox="0 0 48 48" aria-hidden="true"><path d="M4 15H44C44 30 35 41 24 41C13 41 4 30 4 15Z" fill="#2f9e5e" /><path d="M7.500 15H40.500C40 28 33 37 24 37C15 37 8 28 7.500 15Z" fill="#eafbe0" /><path d="M10 15H38C37.500 26 32 34 24 34C16 34 10.500 26 10 15Z" fill="#f0506a" /><g fill="#3a1520"><ellipse cx="18" cy="21" rx="1.300" ry="2" /><ellipse cx="30" cy="21" rx="1.300" ry="2" /><ellipse cx="24" cy="24" rx="1.300" ry="2" /><ellipse cx="20" cy="28.500" rx="1.200" ry="1.800" /><ellipse cx="28" cy="28.500" rx="1.200" ry="1.800" /></g></svg>
  );
  if (e === "🌽") return (
    <svg viewBox="0 0 48 48" aria-hidden="true"><path d="M23 36L22 47" stroke="#c99a5b" strokeWidth="3.500" strokeLinecap="round" /><path d="M24 4C31 4 34 13 33 23C32 32 29 37 24 37C19 37 16 32 15 23C14 13 17 4 24 4Z" fill="#ffcf4a" /><path d="M20 7V35M24 5V36M28 7V35M15.500 13H32.500M15 19H33M15.500 25H32.500M17 31H31" stroke="#e0a21f" strokeWidth="1.300" /><path d="M17 12C22 15 27 9 32 13" stroke="#fff" strokeWidth="3.600" strokeLinecap="round" fill="none" /><g fill="#e8364f"><circle cx="20" cy="19" r="1.200" /><circle cx="28" cy="22" r="1.200" /><circle cx="22" cy="27" r="1.200" /></g><path d="M23 39C14 38 9 30 9 21C16 24 21 30 23 39ZM25 39C34 38 39 30 39 21C32 24 27 30 25 39Z" fill="#5fae46" /></svg>
  );
  if (e === "🥛") return (
    <svg viewBox="0 0 48 48" aria-hidden="true"><path d="M13 8H35L32 42C32 43.500 30 44 24 44C18 44 16 43.500 16 42Z" fill="#dff0fb" /><path d="M13.800 17C19 20 29 14 34.200 17L32 41C31.500 42.500 28 43 24 43C20 43 16.500 42.500 16 41Z" fill="#fff" /><path d="M30 8L35 1" stroke="#ff7da9" strokeWidth="3" strokeLinecap="round" /><path d="M24 34C20 31 19 28 21 26.700C22.500 25.800 23.700 26.700 24 27.800C24.300 26.700 25.500 25.800 27 26.700C29 28 28 31 24 34Z" fill="#ff7da9" /><path d="M13 8H35" stroke="#b9d9ee" strokeWidth="2.400" strokeLinecap="round" /></svg>
  );
  if (e === "🍦") return (
    <svg viewBox="0 0 48 48" aria-hidden="true"><path d="M14 24H34L25.500 46C25 47 23 47 22.500 46Z" fill="#e5b268" /><path d="M17 31L30 26M19 37L32 30M22 43L31 33M31 31L18 26" stroke="#c98f45" strokeWidth="1.300" /><path d="M10 24C8 20 11 16 14 16C14 9 19 5 24 5C29 5 34 9 34 16C37 16 40 20 38 24C36 28 32 26 30 25C28 28 25 28 24 25C22 28 19 28 17 25C15 27 12 27 10 24Z" fill="#ffb7cf" /><path d="M18 13C19 10 21 9 23 9" stroke="#fff" strokeWidth="2.400" strokeLinecap="round" fill="none" /><circle cx="25" cy="4" r="3" fill="#e8364f" /></svg>
  );
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 5C29 5 42 27 43 34C44 40 39 42 24 42C9 42 4 40 5 34C6 27 19 5 24 5Z" fill="#fffdf6" stroke="#dcd3c4" strokeWidth="1.400" /><path d="M15.500 27H32.500V42C28 42.300 20 42.300 15.500 42Z" fill="#26352d" /><circle cx="24" cy="19" r="3" fill="#f0697f" /><path d="M12 25C14 20 17 15 19 12" fill="none" stroke="#efe6d8" strokeWidth="1.800" strokeLinecap="round" /></svg>
  );
}
