import { ir } from "@/ruta";
import { useGuardado } from "@/jugar/cuidar";
import { mayus } from "@/util/fechas";
import { DIA, pesos, proximos30 } from "./cuentas";
import { useDinero } from "./datos";
import "./dinero.css";
/** El siguiente pago, en la pantalla de Hoy (solo en el teléfono de Nadia) */
export default function Mini() {
  const s = useDinero(), no = useGuardado("nadiapp-hoy-dinero") === "no";
  if (no || !s) return null;
  const p = proximos30(s).find(x => !x.listo);
  return <button type="button" className={`mini mini-dinero ${p && p.falta <= 4 ? `f${p.falta}` : ""}`} onClick={() => ir("nadinero")}><span className="monedita" aria-hidden="true"><i /><i /><i /></span>{p ? <span><b>{pesos(p.monto)}</b><small>{p.que}, {p.falta === 0 ? "hoy" : p.falta === 1 ? "mañana" : p.falta < 7 ? `el ${DIA[p.fecha.getDay()]}` : `en ${p.falta} días`}</small></span> : <span><b>NaDinero</b><small>{mayus("sin pagos en 30 días")}</small></span>}</button>;
}
