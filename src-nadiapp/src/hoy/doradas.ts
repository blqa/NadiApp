/* Los recuerdos que brillan en el cielo: la historia de siempre
   (contenido/datos.js) más los que ustedes van subiendo. */
import { useMemo } from "react";
import { datos, type Hito } from "@/contenido";
import { NUESTRO, useCol, useDoc, type Con } from "@/nube";
import { deId, fechaLarga, hoy0, leerFecha, numeroDeDia } from "@/util/fechas";
import type { Dorada } from "@/cielo/Mirador";

export interface Recuerdo { fecha: string; titulo: string; texto?: string; por: string; fotos?: string[]; minis?: string[]; lugar?: { nombre: string; lat?: number; lng?: number } | null; creado: number; especial?: boolean }
export interface Punto { clave: string; d: Date; exacta: boolean; cuando: string; titulo: string; texto: string; hito?: Hito; rec?: Recuerdo & { id: string }; lugar?: Lugar | null }
export interface Lugar { nombre: string; lat?: number; lng?: number }
/** Los lugares de la historia de siempre que ustedes corrigen desde el mapa. La llave sale de la fecha y el título del momento */
/* La nube junta los campos en vez de reemplazarlos: por eso "quitado" siempre se guarda, en sí o en no */
export type Lugares = Record<string, (Lugar & { quitado?: false }) | { quitado: true }>;
export const LUGARES = `${NUESTRO}/lugares/historia`;
export const llaveDe = (h: Hito) => `${h.fecha} ${h.titulo}`.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Todo junto y en orden, del más viejo al más nuevo */
export function linea(recuerdos: (Recuerdo & { id: string })[] = [], lugares?: Lugares | null): Punto[] {
  let previo = 0;
  const deHito = (h: Hito): Lugar | null => { const c = lugares?.[llaveDe(h)]; return c ? (c.quitado ? null : c) : h.lugar ? { lat: h.lugar[0], lng: h.lugar[1], nombre: h.lugar[2] } : null; };
  const viejos = datos().historia.map((h, i): Punto => {
    const f = leerFecha(h.fecha); const d = f?.d ?? new Date(previo); previo = Math.max(previo, +d);
    // Si solo dice el mes ("Julio de 2025"), se queda en el lugar donde lo escribiste
    return { clave: "h" + i, d: f?.exacta ? d : new Date(Math.max(+d, previo)), exacta: !!f?.exacta, cuando: h.fecha, titulo: h.titulo, texto: h.texto ?? "", hito: h, lugar: deHito(h) };
  });
  const nuevos = recuerdos.map((r): Punto => ({ clave: r.id, d: deId(r.fecha), exacta: true, cuando: fechaLarga(deId(r.fecha), true), titulo: r.titulo, texto: r.texto ?? "", rec: r, lugar: r.lugar?.nombre || r.lugar?.lat != null ? r.lugar : null }));
  return [...viejos, ...nuevos].map((p, i) => ({ p, i })).sort((a, b) => +a.p.d - +b.p.d || a.i - b.i).map(x => x.p);
}
export const doradasDe = (recuerdos: (Recuerdo & { id: string })[]): Dorada[] =>
  linea(recuerdos).filter(p => !p.hito?.pausa && p.d <= hoy0()).map(p => ({ dia: p.exacta ? numeroDeDia(p.d) : null, fecha: p.cuando, titulo: p.titulo, ruta: "historia/" + p.clave }));

/** La historia completa, con lo que se ha ido corrigiendo */
export function useLinea() {
  const recs = useCol<Recuerdo>(`${NUESTRO}/recuerdos`).valor, lug = useDoc<Lugares>(LUGARES).valor as Con<any> | null | undefined;
  return { puntos: useMemo(() => linea(recs ?? [], lug), [recs, lug]), listo: !!recs && lug !== undefined };
}
