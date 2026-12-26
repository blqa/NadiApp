import { AnimatePresence, motion } from "motion/react";
import { useSyncExternalStore } from "react";
import { porque } from "@/nube";
import { suena, type Que } from "@/util/suena";

interface Aviso { n: number; texto: string; accion?: { texto: string; hacer: () => void } }
let actual: Aviso | null = null, reloj = 0, n = 0;
const oyentes = new Set<() => void>();
const poner = (a: Aviso | null) => { actual = a; oyentes.forEach(f => f()); };

/** Mensajito de abajo. Con acción (por ejemplo "Deshacer") dura un poco más. sonido: con qué suena (null, callado) */
export function avisar(texto: string, accion?: Aviso["accion"], sonido: Que | null = "aviso") {
  if (sonido) suena(sonido);
  clearTimeout(reloj);
  poner({ n: ++n, texto, accion });
  reloj = window.setTimeout(() => poner(null), accion ? 6000 : 2800 + Math.max(0, texto.length - 40) * 40);
}
/** Corre algo que guarda en la nube y, si falla, dice por qué */
export async function intentar<T>(p: Promise<T>, bien?: string): Promise<T | undefined> {
  try { const r = await p; if (bien) avisar(bien, undefined, "listo"); return r; }
  catch (e) { console.error(e); avisar(porque(e), undefined, "error"); return undefined; }
}

export function Avisos() {
  const a = useSyncExternalStore(f => { oyentes.add(f); return () => oyentes.delete(f); }, () => actual);
  return (
    <div className="avisos" role="status" aria-live="polite">
      <AnimatePresence mode="popLayout">
        {a && (
          <motion.div key={a.n} className="aviso" initial={{ y: 26, opacity: 0, scale: .94 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .96 }} transition={{ type: "spring", damping: 24, stiffness: 420 }}>
            <span>{a.texto}</span>
            {a.accion && <button type="button" onClick={() => { a.accion!.hacer(); poner(null); }}>{a.accion.texto}</button>}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
