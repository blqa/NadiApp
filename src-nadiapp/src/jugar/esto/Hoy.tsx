/* Las diez de hoy, en la pantalla de inicio */
import { Quien } from "@/piezas/comunes";
import { ir } from "@/ruta";
import { coinciden, useEsto } from "./datos";
import { lados, pregunta } from "./preguntas";
import "../esto.css";
export default function EstoHoy() {
  const { yo, m, s, deHoy, hoy } = useEsto(), q = deHoy?.q ?? []; if (!q.length) return null;
  const mias = q.filter(i => m[i] != null).length, suyas = q.filter(i => s[i] != null).length, acabe = mias === q.length, fin = acabe && suyas === q.length, i = q.find(x => m[x] == null) ?? q[0], [a, b] = lados(i, yo.otro);
  return (
    <button type="button" className="esto-hoy" onClick={() => ir(acabe ? "esto/dia/" + hoy : "esto/hoy")}>
      <span className="e-mitades"><i>{pregunta(i) || a}</i><i>{pregunta(i) ? `¿${yo.nombre} o ${yo.otro}?` : b}</i><b>{fin ? `${coinciden(q, m, s).length}/${q.length}` : "o"}</b></span>
      <span className="quienes"><span className={acabe ? "si" : ""}><Quien n={yo.nombre} tam="2.200rem" /></span><span className={suyas === q.length ? "si" : ""}><Quien n={yo.otro} tam="2.200rem" /></span><em>{fin ? "Ver en cuántas coincidieron hoy" : acabe ? `Falta ${yo.otro}` : mias ? `Te faltan ${q.length - mias}` : suyas === q.length ? `${yo.otro} ya contestó. Te toca` : `Las ${q.length} de hoy`}</em></span>
    </button>
  );
}
