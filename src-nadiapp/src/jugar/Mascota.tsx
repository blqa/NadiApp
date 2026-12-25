import { useMemo } from "react";
import { dibujo } from "./hijito";
import "./hijito.css";

export type Modo = "quieto" | "camina" | "duerme" | "come" | "feliz";
/** Un hijito dibujado, haciendo algo */
export function Mascota({ color, especie, modo = "quieto", hambre, corazones = 0 }: { color: string; especie?: string; modo?: Modo; hambre?: boolean; corazones?: number }) {
  const svg = useMemo(() => dibujo(color, especie), [color, especie]);
  return (
    <div className={`hj${modo !== "quieto" ? " hj-" + modo : ""}${hambre && (modo === "quieto" || modo === "camina") ? " hj-hambre" : ""}`}>
      <div style={{ height: "100%" }} dangerouslySetInnerHTML={{ __html: svg }} />
      {modo === "duerme" && <span className="hj-zzz"><i>z</i><i>z</i><i>Z</i></span>}
      {corazones > 0 && <span className="hj-corazones" key={corazones}>{[-14, 0, 14].map((x, i) => <i key={x} style={{ ["--x" as any]: `${x}px`, animationDelay: `${i * .12}s` }}>♥</i>)}</span>}
    </div>
  );
}

/** Fresa, galleta y onigiri */
export function Comida({ e }: { e: string }) {
  if (e === "🍓") return (
    <svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 43C13 38 6 27 8 18C10 11 18 11 24 14C30 11 38 11 40 18C42 27 35 38 24 43Z" fill="#e8364f" /><path d="M12 19C13 15 17 14 20 15" fill="none" stroke="#ff8a97" strokeWidth="2.400" strokeLinecap="round" />{[[17, 22], [24, 21], [31, 22], [14, 28], [21, 28], [28, 28], [34, 28], [18, 34], [25, 35], [31, 33]].map(([x, y]) => <ellipse key={x + "-" + y} cx={x} cy={y} rx="1" ry="1.700" fill="#ffd9a0" />)}<path d="M24 15C20 17 15 16 13 12C17 10 20 10 22 12C22 9 22 7 24 5C26 7 26 9 26 12C28 10 31 10 35 12C33 16 28 17 24 15Z" fill="#3c9a5c" /></svg>
  );
  if (e === "🍪") return (
    <svg viewBox="0 0 48 48" aria-hidden="true"><path d="M41 21C43 33 35 43 24 43C13 43 5 35 5 24C5 13 13 5 23 5C22 9 25 12 29 11C28 16 32 19 36 17C37 19 39 21 41 21Z" fill="#dda05a" /><path d="M9 27C10 34 16 39 24 39.500" fill="none" stroke="#f2c388" strokeWidth="2.200" strokeLinecap="round" />{[[17, 15, 2.600], [14, 25, 3], [24, 22, 2.400], [22, 33, 3], [32, 30, 2.600], [31, 37, 1.700]].map(([x, y, r]) => <circle key={x + "-" + y} cx={x} cy={y} r={r} fill="#6b3a24" />)}</svg>
  );
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 5C29 5 42 27 43 34C44 40 39 42 24 42C9 42 4 40 5 34C6 27 19 5 24 5Z" fill="#fffdf6" stroke="#dcd3c4" strokeWidth="1.400" /><path d="M15.500 27H32.500V42C28 42.300 20 42.300 15.500 42Z" fill="#26352d" /><circle cx="24" cy="19" r="3" fill="#f0697f" /><path d="M12 25C14 20 17 15 19 12" fill="none" stroke="#efe6d8" strokeWidth="1.800" strokeLinecap="round" /></svg>
  );
}
