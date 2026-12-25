import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { NUESTRO, useCol } from "@/nube";
import { useYo } from "@/nube/sesion";
import { Cabeza, Quien } from "@/piezas/comunes";
import { Hoja } from "@/piezas/Hoja";
import { avisar } from "@/piezas/avisos";
import { DIAS, fechaConDia, idDia, mayus, MESES } from "@/util/fechas";
import { animo, Cara } from "./caras";
import { ElegirAnimo, type DiaAnimo } from "./PonerAnimo";
import "./animos.css";

/** El mes en caritas: cómo ha andado cada quien */
export default function Animos() {
  const yo = useYo(), l = useCol<DiaAnimo>(`${NUESTRO}/animo`).valor, hoy = new Date();
  const [m, setM] = useState(new Date(hoy.getFullYear(), hoy.getMonth(), 1)), [dia, setDia] = useState<Date | null>(null), [poner, setPoner] = useState(false);
  const por = useMemo(() => new Map((l ?? []).map(x => [x.id, x])), [l]);
  const n = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate(), hueco = (m.getDay() + 6) % 7, esEste = m.getMonth() === hoy.getMonth() && m.getFullYear() === hoy.getFullYear();
  const cuenta = (q: "Nadia" | "Luis") => {
    const c: Record<string, number> = {}; for (let d = 1; d <= n; d++) { const a = por.get(idDia(new Date(m.getFullYear(), m.getMonth(), d)))?.[q]?.a; if (a) c[a] = (c[a] ?? 0) + 1; }
    return Object.entries(c).sort((a, b) => b[1] - a[1]);
  };
  const D = dia && por.get(idDia(dia));
  return (
    <main className="pagina animos-mes">
      <Cabeza casa="hoy" />
      <h1 className="titulo">Cómo hemos andado</h1>
      <div className="mes"><button type="button" className="redondo" onClick={() => setM(new Date(m.getFullYear(), m.getMonth() - 1, 1))} aria-label="Mes anterior"><ChevronLeft /></button><h2>{mayus(MESES[m.getMonth()])} {m.getFullYear()}</h2><button type="button" className="redondo" disabled={esEste} onClick={() => setM(new Date(m.getFullYear(), m.getMonth() + 1, 1))} aria-label="Mes siguiente"><ChevronRight /></button></div>
      <div className="calendario">
        {["l", "m", "m", "j", "v", "s", "d"].map((d, i) => <span key={i} className="dsem" aria-hidden="true">{d}</span>)}
        {Array.from({ length: hueco }, (_, i) => <i key={"h" + i} />)}
        {Array.from({ length: n }, (_, i) => {
          const f = new Date(m.getFullYear(), m.getMonth(), i + 1), x = por.get(idDia(f)), futuro = f > hoy;
          return <button key={i} type="button" disabled={futuro} className={idDia(f) === idDia() ? "es-hoy" : ""} onClick={() => (idDia(f) === idDia() && !x?.[yo.nombre] ? setPoner(true) : setDia(f))} aria-label={fechaConDia(f)}><small>{i + 1}</small>{x && <span>{x[yo.nombre] ? <Cara a={x[yo.nombre]!.a} tam="1.550rem" /> : <em />}{x[yo.otro] ? <Cara a={x[yo.otro]!.a} tam="1.550rem" /> : <em />}</span>}</button>;
        })}
      </div>
      <section className="seccion resumen-animo">
        {([yo.nombre, yo.otro] as const).map(q => { const c = cuenta(q); return (
          <div key={q}><Quien n={q} /><p>{c.length ? c.slice(0, 3).map(([a, v], i) => <span key={a}>{i ? ", " : ""}{v} {v === 1 ? "día" : "días"} {animo(a)?.nombre(q === "Nadia").toLowerCase()}</span>) : "Sin caritas este mes"}</p></div>
        ); })}
      </section>
      <button type="button" className="boton ancho" onClick={() => setPoner(true)}>Decir cómo ando hoy</button>
      <Hoja abierta={!!dia} cerrar={() => setDia(null)} titulo={dia ? mayus(`${DIAS[dia.getDay()]} ${dia.getDate()}`) : ""}>
        <div className="ese-dia">{([yo.nombre, yo.otro] as const).map(q => { const x = D?.[q]; return <div key={q}><Cara a={x?.a} tam="4rem" /><span><b>{q}</b><small>{x ? `${animo(x.a)?.nombre(q === "Nadia")}${x.t ? `. ${x.t}` : ""}` : "No dijo nada ese día"}</small></span></div>; })}</div>
      </Hoja>
      <Hoja abierta={poner} cerrar={() => setPoner(false)} titulo="¿Cómo andas?"><ElegirAnimo listo={() => { setPoner(false); avisar("Listo"); }} /></Hoja>
    </main>
  );
}
