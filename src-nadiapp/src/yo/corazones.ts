/* Los corazones del match de pelis: lo que le gustó a cada quien y en cuáles coinciden.
   Al coincidir, la película pasa sola a "Por ver". */
import { useMemo } from "react";
import { nada, NUESTRO, poner, quitar, useCol } from "@/nube";
import { useYo } from "@/nube/sesion";
import type { Peli } from "./tmdb";
import { contarle } from "@/avisos/cartero";

export interface Guardada { t: string; p: string; y: string; c?: number }
export interface Voto { id: string; si?: Record<string, Guardada>; no?: Record<string, number | true> }
export interface Mia extends Peli { c: number; juntos: boolean }
export interface EnFila { id: string; t: string; p: string; y: string; por: string; quien?: string; creado: number }
export const VOTOS = `${NUESTRO}/pelis_match`, COLA = `${NUESTRO}/pelis_ver`;

export function useCorazones() {
  const yo = useYo(), { valor, cargando } = useCol<Voto>(VOTOS), mio = valor?.find(v => v.id === yo.nombre), suyo = valor?.find(v => v.id === yo.otro), fila = useCol<EnFila>(COLA).valor;
  const mias = useMemo<Mia[]>(() => Object.entries(mio?.si ?? {}).map(([id, m]) => ({ id: +id, t: m.t, p: m.p ?? "", y: m.y ?? "", c: m.c ?? 0, juntos: !!suyo?.si?.[id] })).sort((a, b) => b.c - a.c), [mio, suyo]);
  /** Guarda el corazón (o el no). Dice si con este coincidieron */
  const votar = (m: Peli, si: boolean): [Promise<unknown>, boolean] => {
    const d = { t: m.t, p: m.p ?? "", y: m.y ?? "" }, coinciden = si && !!suyo?.si?.[m.id];
    return [Promise.all([
      poner(`${VOTOS}/${yo.nombre}`, si ? { si: { [m.id]: { ...d, c: Date.now() } } } : { no: { [m.id]: Date.now() } }),
      coinciden && poner(`${COLA}/${m.id}`, { ...d, por: "match", quien: yo.nombre, creado: Date.now() }),
    ]).then(() => { if (coinciden) contarle("match"); }), coinciden];
  };
  /** Como si nunca hubiera votado por ella. Si estaba en "Por ver" solo porque coincidieron, también sale de ahí */
  const olvidar = (id: number) => Promise.all([poner(`${VOTOS}/${yo.nombre}`, { si: { [id]: nada() }, no: { [id]: nada() } }), fila?.find(x => x.id === String(id))?.por === "match" && quitar(`${COLA}/${id}`)]);
  /** "Por ver": lo que guardaron a mano y todo en lo que coinciden */
  const porVer = useMemo<EnFila[]>(() => [...(fila ?? []), ...mias.filter(m => m.juntos && !fila?.some(x => x.id === String(m.id))).map(m => ({ id: String(m.id), t: m.t, p: m.p, y: m.y, por: "match", creado: m.c }))].sort((a, b) => b.creado - a.creado), [fila, mias]);
  return { mio, suyo, mias, porVer, votar, olvidar, cargando };
}
