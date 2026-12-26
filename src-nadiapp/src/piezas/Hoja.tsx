import { AnimatePresence, motion, useDragControls } from "motion/react";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { abrirCapa, cerrarCapa, quitarCapa } from "@/ruta";
import { trabar, usePC } from "@/util/pc";
import { suena } from "@/util/suena";

/** Hoja que sube desde abajo. Se cierra jalándola, tocando afuera o con "atrás".
    En la computadora es una ventana al centro. */
const SUBE = { initial: { y: "100%" }, animate: { y: 0 }, exit: { y: "100%" }, transition: { type: "spring", damping: 34, stiffness: 380, mass: .9 } } as const;
const APARECE = { initial: { opacity: 0, scale: .95, y: 26 }, animate: { opacity: 1, scale: 1, y: 0 }, exit: { opacity: 0, scale: .97, y: 14, transition: { duration: .16 } }, transition: { type: "spring", damping: 30, stiffness: 430 } } as const;
export function Hoja({ abierta, cerrar, titulo, children, pie, clase = "" }: {
  abierta: boolean; cerrar: () => void; titulo?: ReactNode; children: ReactNode; pie?: ReactNode; clase?: string;
}) {
  const jala = useDragControls(), pc = usePC();
  const ref = useRef<HTMLDivElement>(null);
  const cer = useRef(cerrar); cer.current = cerrar;
  const idT = useId();

  useEffect(() => {
    if (!abierta) return;
    suena("abre");
    const antes = document.activeElement as HTMLElement | null;
    const c = abrirCapa(() => cer.current());
    const suelta = trabar();
    const t = setTimeout(() => { if (!ref.current?.contains(document.activeElement)) ref.current?.focus({ preventScroll: true }); }, 60);
    const tecla = (e: KeyboardEvent) => { if (e.key === "Escape") cerrarCapa(); };
    addEventListener("keydown", tecla);
    return () => { suena("cierra"); clearTimeout(t); removeEventListener("keydown", tecla); suelta(); quitarCapa(c); antes?.focus?.({ preventScroll: true }); };
  }, [abierta]);

  return createPortal(
    <AnimatePresence>
      {abierta && [
        <motion.div key="velo" className="velo" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .22 }} onClick={() => cerrarCapa()} />,
        <motion.div key="hoja" ref={ref} className={`hoja ${clase}`} role="dialog" aria-modal="true" aria-labelledby={titulo ? idT : undefined} tabIndex={-1}
          style={{ x: "-50%", bottom: pc ? 0 : "var(--teclado, 0px)" }} {...(pc ? APARECE : SUBE)}
          drag={pc ? false : "y"} dragControls={jala} dragListener={false} dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0.04, bottom: .92 }}
          onDragEnd={(_, i) => { if (i.offset.y > 110 || i.velocity.y > 520) cerrarCapa(); }}>
          <div className="asa" onPointerDown={e => jala.start(e)} aria-hidden="true" />
          {pc && !titulo && <button type="button" className="redondo cierra-pc" onClick={() => cerrarCapa()} aria-label="Cerrar"><X /></button>}
          {titulo && (
            <div className="arriba" onPointerDown={e => { if (!pc && !(e.target as HTMLElement).closest("button")) jala.start(e); }}>
              <h2 id={idT}>{titulo}</h2>
              <button type="button" className="redondo" onClick={() => cerrarCapa()} aria-label="Cerrar"><X /></button>
            </div>
          )}
          <div className="cuerpo">{children}</div>
          {pie}
        </motion.div>,
      ]}
    </AnimatePresence>,
    document.body,
  );
}

/** Pregunta corta antes de algo que no se puede deshacer */
export function Seguro({ abierta, cerrar, titulo, texto, si, hacer }: { abierta: boolean; cerrar: () => void; titulo: string; texto: string; si: string; hacer: () => void }) {
  return (
    <Hoja abierta={abierta} cerrar={cerrar} titulo={titulo}>
      <p className="tenue" style={{ marginBottom: "1.2rem" }}>{texto}</p>
      <div style={{ display: "grid", gap: ".6rem" }}>
        <button type="button" className="boton peligro ancho" onClick={() => { hacer(); cerrar(); }}>{si}</button>
        <button type="button" className="boton suave ancho" onClick={cerrar}>Mejor no</button>
      </div>
    </Hoja>
  );
}
