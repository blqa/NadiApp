import { useState } from "react";
import { NUESTRO, poner, useDoc } from "@/nube";
import { useYo } from "@/nube/sesion";
import { intentar } from "@/piezas/avisos";
import { idDia } from "@/util/fechas";
import { toque } from "@/util/toque";
import { ANIMOS, Cara } from "./caras";
import { contarle } from "@/avisos/cartero";

export interface UnAnimo { a: string; t?: string; h: number }
export type DiaAnimo = Partial<Record<"Nadia" | "Luis", UnAnimo>>;

/** Ocho caritas y, si quieres, unas palabras */
export function ElegirAnimo({ listo }: { listo: () => void }) {
  const yo = useYo(), ruta = `${NUESTRO}/animo/${idDia()}`, previo = useDoc<DiaAnimo>(ruta).valor?.[yo.nombre];
  const [a, setA] = useState(previo?.a ?? ""), [t, setT] = useState(previo?.t ?? ""), [va, setVa] = useState(false);
  const guardar = async () => { setVa(true); let bien = false; await intentar(poner(ruta, { [yo.nombre]: { a, t: t.trim().slice(0, 120), h: Date.now() } }).then(() => { bien = true; })); setVa(false); if (bien) { if (a !== previo?.a) contarle("animo"); listo(); } };
  return (
    <div className="hacer">
      <div className="caras" role="radiogroup" aria-label="Tu ánimo">
        {ANIMOS.map(x => <button key={x.id} type="button" role="radio" aria-checked={a === x.id} onClick={() => { setA(x.id); toque(7); }}><Cara a={x.id} tam="3.500rem" /><span>{x.nombre(!yo.esLuis)}</span></button>)}
      </div>
      <input className="caja" value={t} onChange={e => setT(e.target.value)} maxLength={120} placeholder="¿Por qué? (si quieres contarlo)" aria-label="Unas palabras" />
      <button type="button" className="boton ancho" disabled={!a || va} onClick={guardar}>Guardar</button>
      <p className="chico tenue centro">{yo.otro} lo ve en su pantalla de Hoy.</p>
    </div>
  );
}
