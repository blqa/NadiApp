/* Cuidar a los hijitos: darles de comer, apapacharlos y elegir quién te acompaña */
import { useSyncExternalStore } from "react";
import { cambiar, mas, useCol, type Con } from "@/nube";
import { sesion } from "@/nube/sesion";
import type { Hijito } from "./hijito";

export type Hijo = Con<Hijito>;
export const useHijitos = () => {
  const c = useCol<Hijito>("hijitos");
  return { ...c, valor: c.valor && [...c.valor].sort((a, b) => (a.creadoAt ?? 0) - (b.creadoAt ?? 0)) };
};
export const darDeComer = (h: Hijo, comida: string) => cambiar(`hijitos/${h.id}`, { comidaAt: Date.now(), comidaPor: sesion().nombre, ultimaComida: comida, carino: mas(4) });
export const apapachar = (h: Hijo, cuanto = 2) => cambiar(`hijitos/${h.id}`, { carino: mas(cuanto), mimoAt: Date.now() });

/* ---------- El que te acompaña (se recuerda en cada teléfono) ---------- */
const oyentes = new Set<() => void>();
const leer = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const avisa = () => oyentes.forEach(f => f());
export const useGuardado = (llave: string) => useSyncExternalStore(f => { oyentes.add(f); return () => oyentes.delete(f); }, () => leer(llave));
export function guardar(llave: string, valor: string | null) { try { valor == null ? localStorage.removeItem(llave) : localStorage.setItem(llave, valor); } catch { /* nada */ } avisa(); }
export const ACOMPANANTE = "nadiapp-acompanante", PASEO = "nadiapp-paseo"; // PASEO: null = sí, "no" = no
export function useAcompanante(): Hijo | null | undefined {
  const l = useHijitos().valor, id = useGuardado(ACOMPANANTE);
  return l === undefined ? undefined : l.find(h => h.id === id) ?? l[0] ?? null;
}
export const estadoPanza = (p: number) => (p < .2 ? "Tiene mucha hambre" : p < .5 ? "Ya le está dando hambre" : p < .85 ? "Está contento" : "Tiene la pancita llena");
