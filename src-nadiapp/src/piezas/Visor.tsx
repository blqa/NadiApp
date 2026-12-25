/* Ver fotos en grande: se deslizan, se cierran con "atrás", tocando o jalando hacia abajo */
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, useMotionValue, useTransform } from "motion/react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { abrirCapa, cerrarCapa, quitarCapa } from "@/ruta";
import { useDoc } from "@/nube";
import { NUESTRO } from "@/nube";
import { useVisto } from "@/util/visto";
import { trabar, usePC } from "@/util/pc";

export interface Foto { mini?: string; url?: string; id?: string }
/** Una foto que vive en la nube: primero la miniatura y luego la buena */
export function FotoNube({ f, clase, ya }: { f: Foto; clase?: string; ya?: boolean }) {
  const [ref, visto] = useVisto<HTMLImageElement>("30%"), d = useDoc<{ d: string }>(f.id && (visto || ya) ? `${NUESTRO}/fotos/${f.id}` : null).valor;
  return <img ref={ref} className={clase} src={d?.d ?? f.url ?? f.mini} alt="" loading="lazy" draggable={false} onError={e => { e.currentTarget.classList.add("rota"); }} />;
}
export function Visor({ fotos, desde, cerrar, pie }: { fotos: Foto[]; desde: number; cerrar: () => void; pie?: string }) {
  const caja = useRef<HTMLDivElement>(null), [i, setI] = useState(desde), y = useMotionValue(0), op = useTransform(y, [-260, 0, 260], [.2, 1, .2]), cer = useRef(cerrar), pc = usePC(); cer.current = cerrar;
  const mover = (d: number) => { const c = caja.current!; c.scrollTo({ left: c.clientWidth * (Math.round(c.scrollLeft / c.clientWidth) + d), behavior: "smooth" }); };
  useEffect(() => {
    const c = abrirCapa(() => cer.current()), suelta = trabar();
    caja.current!.scrollLeft = caja.current!.clientWidth * desde;
    const t = (e: KeyboardEvent) => { if (e.key === "Escape") cerrarCapa(); else if (e.key === "ArrowRight") mover(1); else if (e.key === "ArrowLeft") mover(-1); }; addEventListener("keydown", t);
    return () => { suelta(); removeEventListener("keydown", t); quitarCapa(c); };
  }, []); // eslint-disable-line
  return createPortal(
    <motion.div className="visor" role="dialog" aria-modal="true" aria-label="Foto" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: .2 }}>
      <motion.div className="visor-fondo" style={{ opacity: op }} />
      <motion.div className="visor-tira" ref={caja} style={{ y }} drag="y" dragDirectionLock dragConstraints={{ top: 0, bottom: 0 }} dragElastic={.8} onDragEnd={(_, d) => { if (Math.abs(d.offset.y) > 110 || Math.abs(d.velocity.y) > 600) cerrarCapa(); }}
        onScroll={e => setI(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
        {fotos.map((f, k) => <div key={k} onClick={e => { if (pc && e.target === e.currentTarget) cerrarCapa(); }}><motion.span initial={k === desde ? { scale: .86 } : false} animate={{ scale: 1 }} transition={{ type: "spring", damping: 26, stiffness: 300 }}><FotoNube f={f} ya={Math.abs(k - i) < 2} /></motion.span></div>)}
      </motion.div>
      <button type="button" className="redondo" onClick={() => cerrarCapa()} aria-label="Cerrar"><X /></button>
      {pc && i > 0 && <button type="button" className="redondo va-atras" onClick={() => mover(-1)} aria-label="La foto anterior"><ChevronLeft /></button>}
      {pc && i < fotos.length - 1 && <button type="button" className="redondo va-sig" onClick={() => mover(1)} aria-label="La foto siguiente"><ChevronRight /></button>}
      <p>{pie}{fotos.length > 1 && <small>{i + 1} de {fotos.length}</small>}</p>
    </motion.div>, document.body);
}
