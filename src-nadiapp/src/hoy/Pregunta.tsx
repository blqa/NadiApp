import { useMemo, useState } from "react";
import { Lock, PenLine } from "lucide-react";
import { ahora, poner } from "@/nube";
import { useYo } from "@/nube/sesion";
import { Cabeza, Cargando, Quien } from "@/piezas/comunes";
import { intentar } from "@/piezas/avisos";
import { chispasEn } from "@/piezas/chispas";
import { deId, fechaConDia, fechaLarga, idDia, mayus } from "@/util/fechas";
import { toque } from "@/util/toque";
import { preguntaDe, useRespuestas, type Respuesta } from "./pregunta";
import "./pregunta.css";
import { contarle } from "@/avisos/cartero";

export default function Pregunta() {
  const yo = useYo(), { valor: rs, cargando } = useRespuestas(), hoy = idDia(), [cuantas, setCuantas] = useState(8);
  const dias = useMemo(() => {
    const m = new Map<string, { mia?: Respuesta; suya?: Respuesta }>();
    for (const r of rs ?? []) { const d = m.get(r.dia) ?? m.set(r.dia, {}).get(r.dia)!; if (r.uid === yo.uid) d.mia = r; else d.suya = r; }
    return [...m].filter(([d]) => d < hoy).sort((a, b) => (a[0] < b[0] ? 1 : -1));
  }, [rs, yo.uid, hoy]);
  const mia = rs?.find(r => r.dia === hoy && r.uid === yo.uid), suya = rs?.find(r => r.dia === hoy && r.uid !== yo.uid);
  const juntas = dias.filter(([, d]) => d.mia && d.suya).length + (mia && suya ? 1 : 0);
  return (
    <main className="pagina pregunta">
      <Cabeza casa="hoy" />
      <div className="hoy-y-par">
        <section className="de-hoy">
          <small>{mayus(fechaConDia(deId(hoy)))}</small>
          <h1>{preguntaDe(hoy)}</h1>
        </section>
        {cargando ? <Cargando /> : <Par dia={hoy} mia={mia} suya={suya} />}
      </div>
      {dias.length > 0 && (
        <section className="seccion">
          <h2>Las de antes</h2>
          {juntas > 0 && <p className="tenue" style={{ margin: "-.5rem 0 1rem" }}>Los dos han contestado {juntas} {juntas === 1 ? "pregunta" : "preguntas"}.</p>}
          <div className="antes">{dias.slice(0, cuantas).map(([d, x]) => (
            <details key={d}><summary><span><strong>{(x.mia ?? x.suya)?.pregunta ?? preguntaDe(d)}</strong><small>{fechaLarga(deId(d))}{!x.mia ? ". Todavía puedes contestarla" : ""}</small></span></summary><Par dia={d} mia={x.mia} suya={x.suya} /></details>
          ))}</div>
          {dias.length > cuantas && <button type="button" className="boton suave ancho" onClick={() => setCuantas(c => c + 15)}>Ver más</button>}
        </section>
      )}
    </main>
  );
}

function Par({ dia, mia, suya }: { dia: string; mia?: Respuesta; suya?: Respuesta }) {
  const yo = useYo(), [t, setT] = useState<string | null>(null), [va, setVa] = useState(false), escribe = t != null || !mia;
  async function guardar(b: HTMLElement) {
    const texto = (t ?? "").trim(); if (!texto) return;
    setVa(true); let bien = false;
    await intentar(poner(`respuestas/${dia}_${yo.uid}`, { uid: yo.uid, nombre: yo.nombre, dia, texto: texto.slice(0, 1200), pregunta: preguntaDe(dia), creado: mia?.creado ?? ahora() }).then(() => { bien = true; }), suya ? undefined : `Listo. Cuando conteste ${yo.otro}, se ven las dos`);
    setVa(false); if (bien) { if (!mia && dia === idDia()) contarle("pregunta", { listos: !!suya }); setT(null); toque([8, 40, 12]); if (suya) chispasEn(b, { cuantas: 22 }); }
  }
  return (
    <div className="par">
      {escribe ? (
        <form onSubmit={e => { e.preventDefault(); guardar(e.currentTarget); }}>
          <textarea className="caja" value={t ?? ""} onChange={e => setT(e.target.value)} maxLength={1200} placeholder="Tu respuesta" aria-label="Tu respuesta" />
          <button className="boton ancho" type="submit" disabled={!(t ?? "").trim() || va}>{suya ? `Guardar y ver la de ${yo.otro}` : "Guardar"}</button>
        </form>
      ) : (
        <div className="dijo mio"><p>{mia!.texto}</p><footer><Quien n={yo.nombre} tam="1.700rem" />{yo.nombre}<button type="button" onClick={() => setT(mia!.texto)} aria-label="Cambiar tu respuesta"><PenLine /></button></footer></div>
      )}
      {suya ? (mia ? <div className="dijo suyo"><p>{suya.texto}</p><footer><Quien n={yo.otro} tam="1.700rem" />{yo.otro}</footer></div>
        : <div className="dijo suyo tapado"><p aria-hidden="true">Aquí está lo que contestó, pero primero te toca a ti decir algo.</p><span><Lock />{yo.otro} ya contestó. La ves cuando contestes tú.</span></div>)
        : <p className="chico tenue centro" style={{ padding: ".4rem" }}>{yo.otro} todavía no contesta.</p>}
    </div>
  );
}
