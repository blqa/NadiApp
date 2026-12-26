/* Las respuestas de los dos, las 10 de cada día y las cuentas del resumen */
import { useEffect, useMemo } from "react";
import { db, F, NUESTRO, poner, useDoc } from "@/nube";
import { useYo } from "@/nube/sesion";
import { idDia } from "@/util/fechas";
import { revolver, semilla } from "@/util/azar";
import { BANCO, DIA, indiceDe, iguales, TEMAS, type Tema } from "./preguntas";

type Mapa = Record<string, number>;
type DeLosDos = Partial<Record<"Nadia" | "Luis", Mapa>>;
export interface Dia { q: number[]; m?: { i: number; v: number; por: string } }
export const RESP = `${NUESTRO}/juegos/estoaquello`, DIAS = `${NUESTRO}/juegos/esto_dias`, ADIV = `${NUESTRO}/juegos/esto_adivina`;
export const POR_DIA = 10;

/** Diez que ninguno ha contestado, de temas revueltos */
function escoger(m: Mapa, s: Mapa, dia: string): number[] {
  const sem = [...dia].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 1e7, 7), todas = revolver(BANCO.map((_, i) => i), sem), nadie = todas.filter(i => m[i] == null && s[i] == null), alguno = todas.filter(i => (m[i] == null) !== (s[i] == null)), r: number[] = [], de: Partial<Record<Tema, number>> = {};
  /* Dos de cada día sirven para armar su día perfecto */
  for (const i of todas) if (r.length < 2 && DEL_DIA.has(i) && m[i] == null && s[i] == null && !de[BANCO[i].t]) { r.push(i); de[BANCO[i].t] = 1; }
  for (const tope of [1, 2, 99]) for (const l of [nadie, alguno]) for (const i of l) { if (r.length >= POR_DIA) break; if (r.includes(i) || (de[BANCO[i].t] ?? 0) >= tope || (tope < 99 && l === alguno)) continue; r.push(i); de[BANCO[i].t] = (de[BANCO[i].t] ?? 0) + 1; }
  return revolver(r, sem);
}
const DEL_DIA = new Set(DIA.flatMap(x => x.de.map(([a]) => indiceDe(a))));
export function useEsto() {
  const yo = useYo(), d = useDoc<DeLosDos>(RESP).valor, dias = useDoc<Record<string, Dia>>(DIAS).valor, ad = useDoc<DeLosDos>(ADIV).valor, hoy = idDia(), listo = d !== undefined && dias !== undefined;
  const m = d?.[yo.nombre] ?? {}, s = d?.[yo.otro] ?? {}, deHoy = dias?.[hoy];
  /* Al primero que entra en el día le toca escoger las diez; el otro ve las mismas */
  useEffect(() => {
    if (!listo || deHoy) return; const q = escoger(m, s, hoy); if (!q.length) return; const ref = F.doc(db, ...(DIAS.split("/") as [string]));
    if (!navigator.onLine) return; F.runTransaction(db, async (t: any) => { const x = await t.get(ref); if (!x.data()?.[hoy]) t.set(ref, { [hoy]: { q } }, { merge: true }); }).catch((e: unknown) => console.warn("esto", e));
  }, [listo, !deHoy, hoy]); // eslint-disable-line
  return { yo, listo, m, s, hoy, deHoy, dias: (dias ?? {}) as Record<string, Dia>, adivMia: ad?.[yo.nombre] ?? {}, adivSuya: ad?.[yo.otro] ?? {} };
}
export const guardarEsto = (nombre: string, i: number, v: number) => poner(RESP, { [nombre]: { [i]: v } });
export const guardarAdivina = (nombre: string, i: number, v: number) => poner(ADIV, { [nombre]: { [i]: v } });
export const guardarMoneda = (dia: string, x: Dia["m"]) => poner(DIAS, { [dia]: { m: x } });

export const juntosDe = (l: number[], m: Mapa, s: Mapa) => l.filter(i => m[i] != null && s[i] != null);
export const coinciden = (l: number[], m: Mapa, s: Mapa) => juntosDe(l, m, s).filter(i => iguales(i, m[i], s[i]));
export function frase(p: number): string {
  return p >= .95 ? "Son la misma persona" : p >= .8 ? "Almas gemelas" : p >= .65 ? "Se entienden sin hablar" : p >= .5 ? "Más parecidos de lo que creen" : p >= .35 ? "Se complementan" : p > 0 ? "Los opuestos se atraen" : "Agua y aceite, pero se quieren";
}
export interface PorTema { t: Tema; n: string; en: string; de: number; si: number; p: number }
export function useCuentas(m: Mapa, s: Mapa) {
  return useMemo(() => {
    const todos = BANCO.map((_, i) => i), jun = juntosDe(todos, m, s), si = coinciden(jun, m, s), temas = (Object.keys(TEMAS) as Tema[]).map((t): PorTema => { const l = jun.filter(i => BANCO[i].t === t), c = l.filter(i => iguales(i, m[i], s[i])).length; return { t, ...TEMAS[t], de: l.length, si: c, p: l.length ? c / l.length : 0 }; });
    return { jun, si, no: jun.filter(i => !iguales(i, m[i], s[i])), p: jun.length ? si.length / jun.length : 0, temas };
  }, [m, s]);
}
/** El día perfecto: en cada momento, algo que los dos escogieron igual */
export function diaPerfecto(m: Mapa, s: Mapa, vez: number) {
  return DIA.map((x, k) => {
    const l = x.de.map(([a, si, no]) => { const i = indiceDe(a); return i >= 0 && m[i] != null && m[i] === s[i] ? (m[i] ? no : si) : ""; }).filter(Boolean);
    return { h: x.h, t: l.length ? l[Math.floor(semilla(vez * 13 + k * 7) * l.length)] : "" };
  }).filter(x => x.t);
}
