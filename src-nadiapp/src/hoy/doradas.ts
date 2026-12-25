/* Los recuerdos que brillan en el cielo: la historia de siempre
   (contenido/datos.js) más los que ustedes van subiendo. */
import { datos, type Hito } from "@/contenido";
import { deId, fechaLarga, hoy0, leerFecha, numeroDeDia } from "@/util/fechas";
import type { Dorada } from "@/cielo/Mirador";

export interface Recuerdo { fecha: string; titulo: string; texto?: string; por: string; fotos?: string[]; minis?: string[]; lugar?: { nombre: string; lat?: number; lng?: number } | null; creado: number; especial?: boolean }
export interface Punto { clave: string; d: Date; exacta: boolean; cuando: string; titulo: string; texto: string; hito?: Hito; rec?: Recuerdo & { id: string } }

/** Todo junto y en orden, del más viejo al más nuevo */
export function linea(recuerdos: (Recuerdo & { id: string })[] = []): Punto[] {
  let previo = 0;
  const viejos = datos().historia.map((h, i): Punto => {
    const f = leerFecha(h.fecha); const d = f?.d ?? new Date(previo); previo = Math.max(previo, +d);
    // Si solo dice el mes ("Julio de 2025"), se queda en el lugar donde lo escribiste
    return { clave: "h" + i, d: f?.exacta ? d : new Date(Math.max(+d, previo)), exacta: !!f?.exacta, cuando: h.fecha, titulo: h.titulo, texto: h.texto ?? "", hito: h };
  });
  const nuevos = recuerdos.map((r): Punto => ({ clave: r.id, d: deId(r.fecha), exacta: true, cuando: fechaLarga(deId(r.fecha), true), titulo: r.titulo, texto: r.texto ?? "", rec: r }));
  return [...viejos, ...nuevos].map((p, i) => ({ p, i })).sort((a, b) => +a.p.d - +b.p.d || a.i - b.i).map(x => x.p);
}
export const doradasDe = (recuerdos: (Recuerdo & { id: string })[]): Dorada[] =>
  linea(recuerdos).filter(p => !p.hito?.pausa && p.d <= hoy0()).map(p => ({ dia: p.exacta ? numeroDeDia(p.d) : null, fecha: p.cuando, titulo: p.titulo, ruta: "historia/" + p.clave }));
