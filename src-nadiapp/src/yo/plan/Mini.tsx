/* La tarjeta de Hoy para Mi 2027: tu prioridad y cómo va tu montaña */
import { ChevronRight } from "lucide-react";
import { ir } from "@/ruta";
import { toque } from "@/util/toque";
import { idDia } from "@/util/fechas";
import { usePlan } from "./datos";
import "./mini.css";

export default function MiPlan() {
  const p = usePlan(), hoy = idDia(), d = p.dias.find(x => x.id === hoy), pend = p.tareas.filter(t => t.dia === hoy && !t.hecha).length;
  if (p.cargando) return <div className="p-mini" />;
  const titulo = d?.prio ? (d.prioHecha ? "Lo más importante, hecho" : d.prio) : "¿Qué es lo más importante hoy?";
  const sub = !p.metas.length ? "Pon tus metas del año y súbelas como montaña" : `Tu montaña va en ${Math.round(p.monte * 100)}%${pend ? ` · ${pend} por hacer hoy` : ""}`;
  return (
    <button type="button" className="p-mini" onClick={() => { toque(6); ir("plan"); }} style={{ ["--p" as any]: p.monte }}>
      <svg viewBox="0 0 80 60" aria-hidden="true"><path d="M2 58L40 6L78 58Z" fill="color-mix(in srgb, var(--yo) 30%, #fff)" /><path d="M40 6L31 18Q35 16 38 20Q41 16 44 20Q47 17 49 18Z" fill="#fff" /><path d="M40 6V-6" stroke="var(--yo)" strokeWidth="1.600" /><path d="M40 -6L49 -3L40 0Z" fill={p.monte >= 1 ? "#ffc555" : "var(--yo)"} /><path d="M14 56Q30 50 26 42T44 30T40 14" fill="none" stroke="#fff" strokeWidth="2" strokeDasharray=".1 5" strokeLinecap="round" /></svg>
      <span><small>Mi {new Date().getMonth() === 11 && new Date().getDate() >= 20 ? new Date().getFullYear() + 1 : new Date().getFullYear()}</small><b>{titulo}</b><small>{sub}</small></span>
      <ChevronRight />
    </button>
  );
}
