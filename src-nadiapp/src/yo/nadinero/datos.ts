import { poner, useDoc } from "@/nube";
import { avisar, intentar } from "@/piezas/avisos";
import type { Estado } from "./cuentas";

const RUTA = "artifacts/finanad/public/data/estado/nadia", CACHE = "finanad-v2";
let copia: Estado | null | undefined;
const guardada = () => { if (copia === undefined) { try { copia = JSON.parse(localStorage.getItem(CACHE) ?? "null"); } catch { copia = null; } } return copia; };
/** undefined = todavía no llega · null = no hay cuentas */
export function useDinero(): Estado | null | undefined {
  const { valor } = useDoc<Estado>(RUTA);
  if (valor === undefined) return guardada() ?? undefined;
  if (valor) { const { id: _, ...s } = valor; copia = s as Estado; try { localStorage.setItem(CACHE, JSON.stringify(s)); } catch { /* da igual */ } return copia; }
  return null;
}
/** Se guarda completo, igual que siempre: así la hoja de Google lo sigue leyendo */
export function guardar(s: Estado, bien?: string) {
  const n = JSON.parse(JSON.stringify({ ...s, actualizado: Date.now() }));
  if (bien) avisar(bien);
  return intentar(poner(RUTA, n, false));
}
