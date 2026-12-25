import type { ReactNode } from "react";
import { dif, type Estado, type Stats } from "./ciclo";
import { FASES } from "./opciones";

/** El ciclo como un anillo: cada fase es un tramo y la lunita es hoy */
export function Anillo({ est, st, children, g = 26 }: { est: Estado; st: Stats; children?: ReactNode; g?: number }) {
  const C = 150, R = 132 - g / 2, total = dif(est.siguiente, est.inicio), largo = Math.max(est.diaCiclo, total, st.largoCiclo), dia = (f: string) => dif(f, est.inicio);
  const pt = (t: number, r = R) => { const a = t * 2 * Math.PI - Math.PI / 2; return [C + Math.cos(a) * r, C + Math.sin(a) * r]; };
  const arco = (a: number, b: number) => { const [x0, y0] = pt(a), [x1, y1] = pt(b); return `M${x0.toFixed(2)} ${y0.toFixed(2)}A${R} ${R} 0 ${b - a > .5 ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`; };
  const fp = dia(est.finPeriodo) + 1, fi = dia(est.fertilIni), ff = dia(est.fertilFin) + 1, ts = [[0, fp, FASES.menstrual.color], [fp, fi, FASES.folicular.color], [fi, ff, FASES.fertil.color], [ff, total, FASES.lutea.color], ...(est.diaCiclo > total ? [[total, largo, FASES.retraso.color]] : [])] as [number, number, string][];
  const h = (g / 2 + 3) / (2 * Math.PI * R), t = (est.diaCiclo - .5) / largo, [mx, my] = pt(t), [ox, oy] = pt((dia(est.ovulacion) + .5) / largo);
  return (
    <div className="anillo">
      <svg viewBox="0 0 300 300" role="img" aria-label={`Día ${est.diaCiclo} de tu ciclo, ${FASES[est.fase].nombre}`}>
        {ts.filter(x => x[1] > x[0]).map(([a, b, c], i) => { const x = a / largo + h, y = Math.max(x + .001, b / largo - h); return <g key={i} fill="none" stroke={c} strokeWidth={g} strokeLinecap="round"><path d={arco(x, y)} opacity=".28" />{t > a / largo && <path d={arco(x, Math.max(x + .001, Math.min(y, t)))} />}</g>; })}
        <circle cx={ox} cy={oy} r={g * .2} fill="var(--fondo)" />
        <g transform={`translate(${mx} ${my})`}><circle r={g * .78} fill="var(--fondo)" /><circle r={g * .62} fill="var(--tinta)" /><path d={`M${g * .16} ${-g * .34}A${g * .36} ${g * .36} 0 1 0 ${g * .34} ${g * .16}A${g * .3} ${g * .3} 0 0 1 ${g * .16} ${-g * .34}Z`} fill="var(--fondo)" /></g>
      </svg>
      <div className="dentro-anillo">{children}</div>
    </div>
  );
}
