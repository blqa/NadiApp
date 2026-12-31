/* El calendario: el mes en grande, y quien te acompaña brinca al día que tocas.
   Debajo, lo de ese día. También se puede ver todo el año en cuadritos. */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Mascota } from "@/jugar/Mascota";
import { DIAS, MESES, deId, idDia, mayus } from "@/util/fechas";
import { toque } from "@/util/toque";
import { compaDe, type Plan } from "./datos";
import { DelDia, ElAno, Prioridad, Rapido } from "./Agenda";

export function Calendario({ plan, dia, setDia }: { plan: Plan; dia: string; setDia: (d: string) => void }) {
  const [vista, setVista] = useState<"mes" | "ano">("mes"), d = deId(dia), [mes, setMes] = useState({ a: d.getFullYear(), m: d.getMonth() }), compa = compaDe(plan.aj), hoy = idDia();
  useEffect(() => { const x = deId(dia); setMes({ a: x.getFullYear(), m: x.getMonth() }); }, [dia]);
  const celdas = useMemo(() => { const ini = (new Date(mes.a, mes.m, 1).getDay() + 6) % 7, n = new Date(mes.a, mes.m + 1, 0).getDate(); return { ini, dias: Array.from({ length: n }, (_, i) => idDia(new Date(mes.a, mes.m, i + 1))) }; }, [mes]);
  const porDia = useMemo(() => { const m = new Map<string, { n: number; hechas: number; prio: boolean }>(); plan.tareas.forEach(t => { const x = m.get(t.dia) ?? { n: 0, hechas: 0, prio: false }; x.n++; if (t.hecha) x.hechas++; m.set(t.dia, x); }); plan.dias.forEach(x => { if (x.prio) { const y = m.get(x.id) ?? { n: 0, hechas: 0, prio: false }; y.prio = true; m.set(x.id, y); } }); return m; }, [plan.tareas, plan.dias]);
  const red = useRef<HTMLDivElement>(null), [donde, setDonde] = useState<{ x: number; y: number; w: number } | null>(null), [brinca, setBrinca] = useState(0);
  /* Dónde se para quien te acompaña: encima del día escogido */
  useLayoutEffect(() => {
    const f = () => { const b = red.current?.querySelector<HTMLElement>(`[data-dia="${dia}"]`); if (!b || !red.current) return setDonde(null); setDonde({ x: b.offsetLeft + b.offsetWidth / 2, y: b.offsetTop, w: b.offsetWidth }); };
    f(); const o = new ResizeObserver(f); if (red.current) o.observe(red.current); return () => o.disconnect();
  }, [dia, mes, vista]);
  const mueve = (n: number) => { toque(4); setMes(x => { const f = new Date(x.a, x.m + n, 1); return { a: f.getFullYear(), m: f.getMonth() }; }); };
  const escoge = (x: string) => { toque(6); setDia(x); setBrinca(b => b + 1); };
  return (
    <div className="a-cal">
      <div className="fichas a-vista" role="tablist" aria-label="Cómo ver el calendario"><button type="button" role="tab" className="ficha" aria-selected={vista === "mes"} onClick={() => setVista("mes")}>El mes</button><button type="button" role="tab" className="ficha" aria-selected={vista === "ano"} onClick={() => setVista("ano")}>Todo el año</button></div>
      {vista === "ano" ? <ElAno plan={plan} abrir={x => { escoge(x); setVista("mes"); }} /> : <>
        <section className="p-tarjeta a-mes" data-tour="calendario">
          <div className="a-mes-arriba"><button type="button" className="redondo" onClick={() => mueve(-1)} aria-label="Mes anterior"><ChevronLeft /></button><h2>{mayus(MESES[mes.m])} <small>{mes.a}</small></h2><button type="button" className="redondo" onClick={() => mueve(1)} aria-label="Mes siguiente"><ChevronRight /></button></div>
          <div className="a-rejilla" ref={red}>
            {["L", "M", "M", "J", "V", "S", "D"].map((x, i) => <b key={i}>{x}</b>)}
            {Array.from({ length: celdas.ini }, (_, i) => <span key={"v" + i} />)}
            {celdas.dias.map((x, i) => { const c = porDia.get(x), listo = !!c && c.n > 0 && c.hechas === c.n; return (
              <button key={x} type="button" data-dia={x} aria-pressed={x === dia} data-hoy={x === hoy || undefined} data-listo={listo || undefined} onClick={() => escoge(x)} aria-label={`${DIAS[deId(x).getDay()]} ${i + 1}${c ? `: ${c.n} ${c.n === 1 ? "cosa" : "cosas"}${c.prio ? " y una prioridad" : ""}` : ""}`}>
                <span>{i + 1}</span>{c && <i>{Array.from({ length: Math.min(3, c.n + (c.prio ? 1 : 0)) }, (_, k) => <em key={k} />)}</i>}
              </button>); })}
            {donde && <div key={brinca} className="a-compa" style={{ left: donde.x, top: donde.y, width: donde.w * 0.95 }} aria-hidden="true"><Mascota color={compa.c} especie={compa.e} modo={brinca ? "feliz" : "quieto"} /></div>}
          </div>
          <p className="tenue a-pista">{compa.n} se va a donde toques. Los puntitos son lo que tienes ese día.</p>
        </section>
        <div className="p-pila a-dia">
          <Prioridad dia={dia} del={plan.dias.find(x => x.id === dia)} esHoy={dia === hoy} />
          <Rapido dia={dia} />
          <DelDia plan={plan} dia={dia} />
        </div>
      </>}
    </div>
  );
}
