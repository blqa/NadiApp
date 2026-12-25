/* Lo de LuNad vive en la cuenta de quien la usa: nadie más lo puede leer */
import { useMemo } from "react";
import { APP_ID } from "@nube";
import { agregar, cambiar, nada, poner, quitar, useCol, useDoc } from "@/nube";
import { useYo } from "@/nube/sesion";
import { sesion } from "@/nube/sesion";
import { AJUSTES_BASE, estadisticas, estadoDe, hoy, ordenar, type Ajustes, type Ciclo, type Fecha, type Registro } from "./ciclo";

const base = (uid = sesion().uid) => `artifacts/${APP_ID}/users/${uid}`;
export function useLuna() {
  const { uid } = useYo(), a = useDoc<Ajustes>(`${base(uid)}/settings/userSettings`).valor, c = useCol<Ciclo>(`${base(uid)}/cycles`), l = useCol<Registro>(`${base(uid)}/logs`).valor;
  return useMemo(() => {
    const ajustes: Ajustes = { cycleLength: a?.cycleLength ?? AJUSTES_BASE.cycleLength, periodLength: a?.periodLength ?? AJUSTES_BASE.periodLength, goal: a?.goal ?? AJUSTES_BASE.goal, autoPromedio: a?.autoPromedio ?? true };
    const ciclos = ordenar(c.valor ?? []), registros: Record<Fecha, Registro> = Object.fromEntries((l ?? []).map(({ id, ...r }) => [id, r])), st = estadisticas(ciclos, ajustes);
    return { ajustes, ciclos, registros, st, est: estadoDe(hoy(), ciclos, st), cargando: c.valor === undefined };
  }, [a, c.valor, l]);
}
export type Luna = ReturnType<typeof useLuna>;
export const guardarAjustes = (a: Ajustes) => poner(`${base()}/settings/userSettings`, a, false);
export const nuevoCiclo = (inicio: Fecha) => agregar(`${base()}/cycles`, { startDate: inicio, timestamp: Date.now() });
export const actualizarCiclo = (id: string, c: Partial<Ciclo>) => cambiar(`${base()}/cycles/${id}`, Object.fromEntries(Object.entries(c).map(([k, v]) => [k, v === undefined ? nada() : v])));
export const borrarCiclo = (id: string) => quitar(`${base()}/cycles/${id}`);
export const guardarRegistro = (f: Fecha, r: Registro | null) => (r ? poner(`${base()}/logs/${f}`, { ...r, updatedAt: Date.now() }, false) : quitar(`${base()}/logs/${f}`));
