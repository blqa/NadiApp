/* Mi 2027: el planeador de cada quien. Todo es de cada uno (nadie más lo ve).
   ajustes: la palabra del año, quién te acompaña y la hora del dibujo.
   Se guarda en  artifacts/nadiapp/users/<tu cuenta>/plan…  */
import { useMemo } from "react";
import { mio, useCol, useDoc, type Con } from "@/nube";
import { DIA, deId, idDia, masDias } from "@/util/fechas";

export type Hora = "auto" | "alba" | "dia" | "tarde" | "noche";
export interface Ajustes { palabra?: string; compa?: string; hora?: Hora }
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
