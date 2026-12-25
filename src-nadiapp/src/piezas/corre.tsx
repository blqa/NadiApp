/* Filas que se recorren a lo ancho. En el teléfono se deslizan con el dedo;
   en la computadora se jalan con el mouse y llevan una flecha a cada lado. */
import { useEffect, useState, type RefObject } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { usePC } from "@/util/pc";

export function Flechas({ de }: { de: RefObject<HTMLElement | null> }) {
  const pc = !!usePC(), [hay, setHay] = useState({ a: false, b: false });
  useEffect(() => {
    const c = de.current; if (!pc || !c) return;
    const ver = () => setHay(v => { const a = c.scrollLeft > 6, b = c.scrollLeft < c.scrollWidth - c.clientWidth - 6; return v.a === a && v.b === b ? v : { a, b }; });
    let x0 = 0, s0 = 0, jala = false, movio = false;
    const baja = (e: PointerEvent) => { if (e.pointerType !== "mouse" || e.button) return; jala = true; movio = false; x0 = e.clientX; s0 = c.scrollLeft; };
    const mueve = (e: PointerEvent) => { if (!jala) return; const d = e.clientX - x0; if (!movio && Math.abs(d) > 5) { movio = true; c.classList.add("jalando"); } if (movio) c.scrollLeft = s0 - d; };
    const sube = () => { if (!jala) return; jala = false; c.classList.remove("jalando"); setTimeout(() => { movio = false; }, 0); };
    const clic = (e: MouseEvent) => { if (movio) { e.preventDefault(); e.stopPropagation(); } }, no = (e: Event) => e.preventDefault();
    ver(); const ro = new ResizeObserver(ver); ro.observe(c); if (c.firstElementChild) ro.observe(c.firstElementChild);
    c.addEventListener("scroll", ver, { passive: true }); c.addEventListener("pointerdown", baja); c.addEventListener("click", clic, true); c.addEventListener("dragstart", no);
    addEventListener("pointermove", mueve); addEventListener("pointerup", sube); addEventListener("pointercancel", sube);
    return () => {
      ro.disconnect(); c.removeEventListener("scroll", ver); c.removeEventListener("pointerdown", baja); c.removeEventListener("click", clic, true); c.removeEventListener("dragstart", no);
      removeEventListener("pointermove", mueve); removeEventListener("pointerup", sube); removeEventListener("pointercancel", sube);
    };
  }, [pc]); // eslint-disable-line
  if (!pc) return null;
  const va = (d: number) => de.current?.scrollBy({ left: d * de.current.clientWidth * .8, behavior: "smooth" });
  return <>
    <button type="button" className="flecha izq" hidden={!hay.a} onClick={() => va(-1)} aria-label="Ver los de antes"><ChevronLeft /></button>
    <button type="button" className="flecha der" hidden={!hay.b} onClick={() => va(1)} aria-label="Ver más"><ChevronRight /></button>
  </>;
}
