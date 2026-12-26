/* Día y noche. En automático, la app se pone de noche cuando de verdad
   oscurece en la ciudad (y también si arrastras el cielo hasta la noche). */
import { useSyncExternalStore } from "react";
export type Modo = "auto" | "dia" | "noche";
const LLAVE = "nadiapp-tema";
let modo: Modo = (() => { try { return (localStorage.getItem(LLAVE) as Modo) || "auto"; } catch { return "auto"; } })();
let deNoche: boolean | null = null, oscuras = false;
const oyentes = new Set<() => void>();
const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');

function aplicar() {
  const noche = oscuras || (modo === "auto" ? deNoche ?? document.documentElement.dataset.tema === "noche" : modo === "noche");
  const v = noche ? "noche" : "dia";
  if (document.documentElement.dataset.tema !== v) document.documentElement.dataset.tema = v;
}
export function ponerCieloTema(noche: boolean, color: string) {
  if (deNoche !== noche) { deNoche = noche; aplicar(); }
  if (meta && meta.content !== color) meta.content = color;
}
/** Le apaga la luz a toda la app aunque sea de día (en Para dormir) */
export function aOscuras(si: boolean) {
  if (oscuras === si) return; oscuras = si;
  const h = document.documentElement; h.dataset.corte = ""; aplicar(); void h.offsetWidth; setTimeout(() => delete h.dataset.corte, 60); // de golpe: el cambio de pantalla ya lo suaviza
}
export function barraDeColor(color?: string) { if (meta) meta.content = color ?? getComputedStyle(document.documentElement).getPropertyValue("--fondo").trim(); }
export function ponerModo(m: Modo) { modo = m; try { localStorage.setItem(LLAVE, m); } catch { /* nada */ } aplicar(); oyentes.forEach(f => f()); }
export const useModo = () => useSyncExternalStore(f => { oyentes.add(f); return () => oyentes.delete(f); }, () => modo);
export const esNoche = () => document.documentElement.dataset.tema === "noche";
