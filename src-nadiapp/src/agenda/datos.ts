/* La agenda 2027: es de quien la usa (nadie más la ve).
   ajustes: cómo le decimos, sus colores, quién la acompaña, la palabra del año y si ya vio el tour.
   Se guarda en  artifacts/nadiapp/users/<tu cuenta>/plan…  */
import { useMemo } from "react";
import { mio, useCol, useDoc, type Con } from "@/nube";
import { DIA, deId, idDia, masDias } from "@/util/fechas";

export type Hora = "auto" | "alba" | "dia" | "tarde" | "noche";
export type Tema = "dia" | "noche" | "auto";
export interface Ajustes { palabra?: string; compa?: string; hora?: Hora; apodo?: string; color?: string; compaE?: string; compaC?: string; compaN?: string; tema?: Tema; tour?: boolean }
/** Los colores de la agenda */
export const COLORES_AGENDA: Record<string, { n: string; yo: string; suave: string; fondo: string }> = {
  rosa: { n: "Rosita", yo: "#d6417a", suave: "#ffd9e6", fondo: "#fff1f6" },
  lila: { n: "Lila", yo: "#8a5cd6", suave: "#e8dcff", fondo: "#f6f1ff" },
  menta: { n: "Menta", yo: "#2f9a77", suave: "#d2f4e8", fondo: "#effbf6" },
  durazno: { n: "Durazno", yo: "#e0703c", suave: "#ffe3d3", fondo: "#fff5ef" },
  cielo: { n: "Cielo", yo: "#3a82cf", suave: "#d6eaff", fondo: "#f0f7ff" },
};
/** Quién la acompaña: especie, color y nombre */
export const ESPECIES_COMPA: [string, string][] = [["ajolote", "Ajolotito"], ["gatito", "Gatito"], ["osito", "Osito"], ["lunito", "Lunito"], ["dragon", "Dragoncito"], ["fantasma", "Fantasmita"], ["marcianito", "Marcianito"]];
export const COLORES_COMPA = ["rosa", "lila", "menta", "cielo", "durazno", "limon", "coral", "choco", "nieve", "noche"];
const VIEJOS: Record<string, [string, string]> = { ajolote: ["ajolote", "rosa"], gatito: ["gatito", "lila"], osito: ["osito", "menta"] };
export function compaDe(a: Ajustes) { const v = VIEJOS[a.compa ?? ""] ?? VIEJOS.ajolote; return { e: a.compaE ?? v[0], c: a.compaC ?? v[1], n: a.compaN || (ESPECIES_COMPA.find(x => x[0] === (a.compaE ?? v[0]))?.[1] ?? "Ajolotito") }; }
export interface Tarea { t: string; dia: string; hecha?: boolean; hechaDia?: string; at?: unknown }
export interface Dia { prio?: string; prioHecha?: boolean }
export interface Paso { t: string; si?: boolean }
export interface Meta { t: string; cat: string; pasos: Paso[]; hecha?: boolean; at?: unknown }
export interface Nota { t: string; e: string; c: number; at?: unknown }
export interface Reinicio { bien?: string; soltar?: string; enfoque?: string }

export const R = {
  ajustes: () => `${mio()}/plan/ajustes`,
  tareas: () => `${mio()}/planTareas`,
  dias: () => `${mio()}/planDias`,
  metas: () => `${mio()}/planMetas`,
  tablero: () => `${mio()}/planTablero`,
  reinicio: () => `${mio()}/planReinicio`,
};

export const CATS: [string, string, string][] = [["yo", "Para mí", "🌷"], ["salud", "Salud", "💪"], ["dinero", "Dinero", "🪙"], ["estudio", "Estudio", "📚"], ["trabajo", "Trabajo", "💼"], ["nosotros", "Nosotros", "💞"], ["casa", "Casa", "🏡"]];
export const catDe = (k: string) => CATS.find(c => c[0] === k) ?? CATS[0];
export const COLORES_NOTA = ["#ffd6e5", "#e4d8fd", "#d2f4e8", "#fdeac0", "#d5e8f8", "#ffe1cf"];
export const EMOJIS = ["✨", "🌸", "🏡", "✈️", "📚", "💪", "🪙", "🎓", "💞", "🐾", "🌙", "☀️", "🎨", "🍓", "🌊", "🏆"];

/** Cuánto lleva una meta, de 0 a 1 */
export const avance = (m: Meta) => (m.hecha ? 1 : m.pasos?.length ? m.pasos.filter(p => p.si).length / m.pasos.length : 0);

/** Todo lo del planeador junto, con los puntos, la racha y el nivel ya contados */
export function usePlan() {
  const aj = useDoc<Ajustes>(R.ajustes()).valor, tareas = useCol<Tarea>(R.tareas()).valor, dias = useCol<Dia>(R.dias()).valor, metas = useCol<Meta>(R.metas()).valor, rein = useCol<Reinicio>(R.reinicio()).valor;
  const cuentas = useMemo(() => {
    const t = tareas ?? [], d = dias ?? [], m = metas ?? [];
    const hechasPorDia = new Map<string, number>();
    t.forEach(x => { if (x.hecha) { const k = x.hechaDia ?? x.dia; hechasPorDia.set(k, (hechasPorDia.get(k) ?? 0) + 1); } });
    d.forEach(x => { if (x.prioHecha) hechasPorDia.set(x.id, (hechasPorDia.get(x.id) ?? 0) + 1); });
    const puntos = t.filter(x => x.hecha).length * 10 + d.filter(x => x.prioHecha).length * 25 + m.reduce((n, x) => n + (x.pasos ?? []).filter(p => p.si).length * 30 + (avance(x) >= 1 ? 100 : 0), 0) + (rein ?? []).length * 50;
    /* La racha: días seguidos con algo hecho, contando desde hoy (o desde ayer, si hoy todavía no) */
    let racha = 0, dia = new Date();
    if (!hechasPorDia.get(idDia(dia))) dia = masDias(dia, -1);
    while (hechasPorDia.get(idDia(dia))) { racha++; dia = masDias(dia, -1); }
    const nivel = Math.floor(puntos / 250) + 1, enNivel = (puntos % 250) / 250;
    const monte = m.length ? m.reduce((n, x) => n + avance(x), 0) / m.length : 0;
    return { hechasPorDia, puntos, racha, nivel, enNivel, monte };
  }, [tareas, dias, metas, rein]);
  return { aj: (aj ?? {}) as Ajustes, cargando: tareas === undefined || metas === undefined, tareas: tareas ?? [], dias: dias ?? [], metas: (metas ?? []) as Con<Meta>[], rein: rein ?? [], ...cuentas };
}
export type Plan = ReturnType<typeof usePlan>;
export type ConTarea = Con<Tarea>;

/** La hora del dibujo: la escogida o la de ahorita */
export function horaDe(h: Hora | undefined, d = new Date()): Exclude<Hora, "auto"> {
  if (h && h !== "auto") return h;
  const x = d.getHours() + d.getMinutes() / 60;
  return x >= 5.5 && x < 8 ? "alba" : x >= 8 && x < 17.5 ? "dia" : x >= 17.5 && x < 20 ? "tarde" : "noche";
}
export const enDias = (a: string, n: number) => idDia(masDias(deId(a), n));
export const diasEntre = (a: string, b: string) => Math.round((+deId(b) - +deId(a)) / DIA);
