import { ir } from "@/ruta";
import { useGuardado } from "@/jugar/cuidar";
import { useLuna } from "./datos";
import { Anillo } from "./Anillo";
import "./luna.css";
/** Lo de su ciclo en la pantalla de Hoy (solo en el teléfono de Nadia) */
export default function Mini() {
  const { est, st, cargando } = useLuna(), no = useGuardado("nadiapp-hoy-luna") === "no";
  if (no) return null;
  const f = est ? (est.fase === "menstrual" ? `Día ${est.diaCiclo} de tu periodo` : est.fase === "retraso" ? `${-est.diasParaPeriodo} ${est.diasParaPeriodo === -1 ? "día" : "días"} de retraso` : est.diasParaPeriodo === 0 ? "Podría llegar hoy" : `Periodo en ${est.diasParaPeriodo} ${est.diasParaPeriodo === 1 ? "día" : "días"}`) : cargando ? "" : "Registra tu primer periodo";
  return <button type="button" className="mini mini-luna" onClick={() => ir("luna")}>{est ? <Anillo est={est} st={st} g={34}><strong>{est.diaCiclo}</strong></Anillo> : <span />}<span><b>LuNad</b><small>{f}</small></span></button>;
}
