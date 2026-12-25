/** Un toquecito de vibración (Android). En iPhone no pasa nada, y está bien. */
export function toque(patron: number | number[] = 8) {
  try { navigator.vibrate?.(patron); } catch { /* da igual */ }
}
export const sinMovimiento = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
