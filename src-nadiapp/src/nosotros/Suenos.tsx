import { useEffect, useMemo, useRef, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { datos } from "@/contenido";
import { poner, useDoc, F, db } from "@/nube";
import { Cabeza } from "@/piezas/comunes";
import { avisar, intentar } from "@/piezas/avisos";
import { chispasEn } from "@/piezas/chispas";
import { semilla } from "@/util/azar";
import { deId, fechaLarga, idDia } from "@/util/fechas";
import { toque } from "@/util/toque";
import { usePC } from "@/util/pc";
import "./suenos.css";

interface S { marcas?: Record<string, boolean>; extra?: string[]; cuando?: Record<string, string> }
const RUTA = "compartido/suenos";
/** Cada sueño es una estrella: cuando se cumple, se prende */
export default function Suenos() {
  const d = useDoc<S>(RUTA).valor, [t, setT] = useState(""), juntado = useRef(false), pc = usePC(), alto = pc ? 400 : 190;
  const l = useMemo(() => [...datos().suenos.map(s => ({ t: s.texto, fijo: true, h: d?.marcas?.[s.texto] ?? s.hecho })), ...(d?.extra ?? []).map(x => ({ t: x, fijo: false, h: !!d?.marcas?.[x] }))], [d]);
  const hechos = l.filter(s => s.h).length;
  /* Lo que se haya marcado antes en este teléfono sin sesión, se junta una vez */
  useEffect(() => {
    if (d === undefined || juntado.current) return; juntado.current = true;
    try { const g = JSON.parse(localStorage.getItem("nyl-suenos") ?? "null"); if (!g) return; const e = [...new Set([...(d?.extra ?? []), ...(g.extra ?? [])])], m = { ...(g.marcas ?? {}), ...(d?.marcas ?? {}) }; if (e.length !== (d?.extra ?? []).length) poner(RUTA, { extra: e, marcas: m }).catch(() => {}); localStorage.removeItem("nyl-suenos"); } catch { /* nada */ }
  }, [d]);
  function marcar(s: (typeof l)[number], b: HTMLElement) { toque(s.h ? 5 : [8, 40, 14]); if (!s.h) chispasEn(b, { formas: ["estrella"], colores: ["#ffc94a", "#ffe7a8", "#ff7da9"], cuantas: 18, arriba: false, fuerza: .8 }); intentar(poner(RUTA, { marcas: { [s.t]: !s.h }, cuando: { [s.t]: s.h ? "" : idDia() } })); }
  const agregar = (e: React.FormEvent) => { e.preventDefault(); const x = t.trim(); if (!x) return; if (l.some(s => s.t.toLowerCase() === x.toLowerCase())) return avisar("Ese ya está en la lista"); setT(""); intentar(poner(RUTA, { extra: [...(d?.extra ?? []), x] }), "Ya brilla con los demás"); };
  const quitar = (x: string) => { const viejo = d?.extra ?? []; intentar(F.setDoc(F.doc(db, "compartido", "suenos"), { extra: viejo.filter(y => y !== x) }, { merge: true })); avisar("Sueño quitado", { texto: "Deshacer", hacer: () => intentar(poner(RUTA, { extra: viejo })) }); };
  return (
    <main className="pagina suenos">
      <Cabeza casa="nosotros" />
      <section className="cielito"><svg viewBox={`0 0 340 ${alto}`} preserveAspectRatio={pc ? "xMidYMin slice" : undefined} aria-hidden="true"><path d="M288 26A24 24 0 1 0 306 66A27 27 0 0 1 288 26Z" fill="#ffe7a0" />{l.map((s, i) => { const x = 22 + ((i * 61 + semilla(i) * 26) % 250), y = pc ? 70 + semilla(i + 40) * 210 : 52 + semilla(i + 40) * 112, r = s.h ? 11 : 7; return <g key={s.t} transform={`translate(${x} ${y})`}><path d={`M0 ${-y}V${-r}`} stroke="#8e83c4" strokeWidth=".8" opacity=".5" /><path className={s.h ? "tita-lenta" : ""} style={{ animationDelay: `${-i * .7}s` }} d="M0 -1C.14 -.36 .36 -.14 1 0C.36 .14 .14 .36 0 1C-.14 .36 -.36 .14 -1 0C-.36 -.14 -.14 -.36 0 -1Z" transform={`scale(${r})`} fill={s.h ? "#ffd257" : "none"} stroke={s.h ? "none" : "#a99fdc"} strokeWidth=".16" /></g>; })}</svg>
        <h1>{hechos} de {l.length} sueños cumplidos</h1></section>
      <div className="lista-suenos"><form onSubmit={agregar} className="con-boton"><input className="caja" value={t} onChange={e => setT(e.target.value)} maxLength={120} placeholder="¿Qué más quieren hacer?" aria-label="Un sueño nuevo" enterKeyHint="done" /><button type="submit" className="boton" aria-label="Agregar"><Plus /></button></form>
      <ul>{[...l].sort((a, b) => +a.h - +b.h).map(s => (
        <li key={s.t} className={s.h ? "hecho" : ""}><button type="button" role="checkbox" aria-checked={s.h} onClick={e => marcar(s, e.currentTarget.firstElementChild as HTMLElement)}><svg viewBox="-12 -12 24 24" aria-hidden="true"><path d="M0 -10.500C1.500 -3.800 3.800 -1.500 10.500 0C3.800 1.500 1.500 3.800 0 10.500C-1.500 3.800 -3.800 1.500 -10.500 0C-3.800 -1.500 -1.500 -3.800 0 -10.500Z" /></svg><span>{s.t}{s.h && d?.cuando?.[s.t] && <small>Se cumplió el {fechaLarga(deId(d.cuando[s.t]))}</small>}</span></button>{!s.fijo && <button type="button" className="quita" onClick={() => quitar(s.t)} aria-label={`Quitar ${s.t}`}><Trash2 /></button>}</li>
      ))}</ul></div>
    </main>
  );
}
