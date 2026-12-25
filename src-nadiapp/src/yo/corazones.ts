/* Los corazones del match de pelis: lo que le gustó a cada quien y en cuáles coinciden.
   Al coincidir, la película pasa sola a "Por ver". */
import { useMemo } from "react";
import { nada, NUESTRO, poner, quitar, useCol } from "@/nube";
import { useYo } from "@/nube/sesion";
import type { Peli } from "./tmdb";

export interface Guardada { t: string; p: string; y: string; c?: number }
export interface Voto { id: string; si?: Record<string, Guardada>; no?: Record<string, number | true> }
export interface Mia extends Peli { c: number; juntos: boolean }
export const VOTOS = `${NUESTRO}/pelis_match`, COLA = `${NUESTRO}/pelis_ver`;

export function useCorazones() {
  const yo = useYo(), { valor, cargando } = useCol<Voto>(VOTOS), mio = valor?.find(v => v.id === yo.nombre), suyo = valor?.find(v => v.id === yo.otro);
  const mias = useMemo<Mia[]>(() => Object.entries(mio?.si ?? {}).map(([id, m]) => ({ id: +id, t: m.t, p: m.p ?? "", y: m.y ?? "", c: m.c ?? 0, juntos: !!suyo?.si?.[id] })).sort((a, b) => b.c - a.c), [mio, suyo]);
  /** Guarda el corazón (o el no). Dice si con este coincidieron */
  const votar = (m: Peli, si: boolean): [Promise<unknown>, boolean] => {
    const d = { t: m.t, p: m.p ?? "", y: m.y ?? "" }, coinciden = si && !!suyo?.si?.[m.id];
    return [Promise.all([
      poner(`${VOTOS}/${yo.nombre}`, si ? { si: { [m.id]: { ...d, c: Date.now() } } } : { no: { [m.id]: Date.now() } }),
      coinciden && poner(`${COLA}/${m.id}`, { ...d, por: "match", quien: yo.nombre, creado: Date.now() }),
    ]), coinciden];
  };
  /** Como si nunca hubiera votado por ella */
  const olvidar = (id: number, eraMatch = false) => Promise.all([poner(`${VOTOS}/${yo.nombre}`, { si: { [id]: nada() }, no: { [id]: nada() } }), eraMatch && quitar(`${COLA}/${id}`)]);
  return { mio, suyo, mias, votar, olvidar, cargando };
}
