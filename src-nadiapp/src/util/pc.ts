/* ¿Hay espacio para la versión de computadora?
   "media": tablet parada o ventana mediana (riel de botones a la izquierda)
   "grande": laptop, monitor o tablet acostada (menú completo)
   index.html pone lo mismo en <html data-pc> antes de pintar; aquí se usa desde el código. */
import { useEffect, useMemo, useRef, useSyncExternalStore } from "react";
export type Espacio = "" | "media" | "grande";
const a = matchMedia("(min-width: 48rem) and (min-height: 28rem)"), b = matchMedia("(min-width: 70rem) and (min-height: 28rem)");
const leer = (): Espacio => (b.matches ? "grande" : a.matches ? "media" : "");
const oir = (f: () => void) => { a.addEventListener("change", f); b.addEventListener("change", f); return () => { a.removeEventListener("change", f); b.removeEventListener("change", f); }; };
export const usePC = () => useSyncExternalStore(oir, leer);
export const esPC = () => leer() !== "";
/** true mientras la ventana cumpla la condición, por ejemplo "(min-width: 80rem)" */
export function useMedia(q: string) {
  const m = useMemo(() => matchMedia(q), [q]);
  return useSyncExternalStore(f => { m.addEventListener("change", f); return () => m.removeEventListener("change", f); }, () => m.matches);
}
/** Teclas del teclado mientras la pantalla está abierta (no cuando se escribe ni con una ventana encima) */
export function useTeclas(f: (tecla: string, e: KeyboardEvent) => void) {
  const r = useRef(f); r.current = f;
  useEffect(() => {
    const t = (e: KeyboardEvent) => { if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target as HTMLElement)?.tagName) || document.querySelector(".hoja, .visor, .lector")) return; r.current(e.key, e); };
    addEventListener("keydown", t); return () => removeEventListener("keydown", t);
  }, []);
}
/* Con el mouse encima, un botón que solo tiene dibujo dice para qué es */
addEventListener("pointerover", e => {
  if (e.pointerType !== "mouse") return; const b = (e.target as Element).closest?.("button[aria-label], a[aria-label]") as HTMLElement | null;
  if (b && (b.dataset.dice != null || (!b.title && !b.textContent?.trim()))) { b.dataset.dice = ""; b.title = b.getAttribute("aria-label")!; }
}, { passive: true });
/** Lo que ocupa el menú de la izquierda, en pixeles */
export const anchoMenu = () => (b.matches ? 15.5 : a.matches ? 5.5 : 0) * parseFloat(getComputedStyle(document.documentElement).fontSize);

/** Detiene la página de atrás mientras hay una ventana encima. En la computadora la
    barrita de desplazamiento ocupa lugar: se guarda su hueco para que nada brinque. */
export function trabar() {
  const h = document.documentElement, o = h.style.overflow, b = h.style.getPropertyValue("--barrita"), hueco = innerWidth - h.clientWidth;
  if (hueco > 0) h.style.setProperty("--barrita", hueco + "px");
  h.style.overflow = "hidden";
  return () => { h.style.overflow = o; if (b) h.style.setProperty("--barrita", b); else h.style.removeProperty("--barrita"); };
}
