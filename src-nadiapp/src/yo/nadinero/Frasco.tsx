import { useId } from "react";
import { motion } from "motion/react";
import { semilla } from "@/util/azar";

/** El frasco del mes: abajo lo que se va y arriba, en monedas, lo que queda */
export function Frasco({ cred, fijos, entra }: { cred: number; fijos: number; entra: number }) {
  const id = useId().replace(/:/g, ""), alto = 150, piso = 178, total = Math.max(entra, cred + fijos, 1), h = (n: number) => (Math.max(0, n) / total) * alto, hc = h(cred), hf = h(fijos), hq = h(entra - cred - fijos), r = (k: number) => semilla(k + 71);
  const filas = Math.ceil(hq / 9) + 1, m: [number, number, number][] = [];
  for (let f = 0; f < filas; f++) for (let c = 0; c < 10; c++) m.push([4 + c * 17 + (f % 2 ? 8 : 0) + r(f * 10 + c) * 3, piso - hc - hf - 5 - f * 9, r(f * 10 + c + 400) * 40 - 20]);
  return (
    <svg viewBox="0 0 160 200" className="frasco-d" aria-hidden="true">
      <defs><clipPath id={id + "v"}><path d="M22 40h116c9 5 14 12 14 23v100c0 12-9 21-21 21H29c-12 0-21-9-21-21V63c0-11 5-18 14-23Z" /></clipPath><clipPath id={id + "m"}><rect x="0" y={piso - hc - hf - hq + 1} width="160" height={hq + 8} /></clipPath></defs>
      <path d="M22 40h116c9 5 14 12 14 23v100c0 12-9 21-21 21H29c-12 0-21-9-21-21V63c0-11 5-18 14-23Z" fill="var(--hoja)" />
      <g clipPath={`url(#${id}v)`}>
        <motion.rect x="0" width="160" fill="var(--creditos)" initial={{ y: 190, height: 0 }} animate={{ y: piso - hc, height: hc + 10 }} transition={{ type: "spring", damping: 20, stiffness: 90 }} />
        {hf > 0 && <motion.rect x="0" width="160" fill="var(--fijos)" initial={{ y: 190, height: 0 }} animate={{ y: piso - hc - hf, height: Math.max(0, hf - 2) }} transition={{ type: "spring", damping: 20, stiffness: 90, delay: .08 }} />}
        {hq > 3 && <g clipPath={`url(#${id}m)`}>{m.map(([x, y, g], i) => <motion.g key={i} initial={{ y: -190, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: "spring", damping: 15, stiffness: 130, delay: .22 + (i / m.length) * .5 }}><g transform={`translate(${x} ${y}) rotate(${g})`}><ellipse rx="10.500" ry="7" fill="var(--moneda-2)" cy="1.700" /><ellipse rx="10.500" ry="7" fill="var(--moneda)" /><ellipse rx="6.700" ry="4.100" fill="none" stroke="var(--moneda-2)" strokeWidth="1.500" /></g></motion.g>)}</g>}
      </g>
      <path d="M22 40h116c9 5 14 12 14 23v100c0 12-9 21-21 21H29c-12 0-21-9-21-21V63c0-11 5-18 14-23Z" fill="none" stroke="var(--tinta)" strokeWidth="3.600" strokeLinejoin="round" />
      <path d="M20 70v64" stroke="#fff" strokeOpacity=".6" strokeWidth="5" strokeLinecap="round" /><rect x="17" y="17" width="126" height="21" rx="7" fill="var(--tapa)" stroke="var(--tinta)" strokeWidth="3.600" /><path d="M36 24v8M54 24v8M72 24v8M90 24v8M108 24v8M126 24v8" stroke="var(--tinta)" strokeOpacity=".35" strokeWidth="2.500" strokeLinecap="round" />
    </svg>
  );
}
