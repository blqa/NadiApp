/* Leer en grande: cartas, poemas, libros y cuentos.
   Recuerda el tamaño de letra y en qué parte te quedaste. */
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { AArrowUp, List, X } from "lucide-react";
import { abrirCapa, cerrarCapa, quitarCapa } from "@/ruta";
import "./lector.css";

export const escapar = (t: string) => t.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
/** Texto normal → párrafos (un salto de línea se respeta, dos hacen párrafo) */
export const aParrafos = (t: string) => t.trim().split(/\n{2,}/).map(p => `<p>${escapar(p).replace(/\n/g, "<br>")}</p>`).join("");
const guardado = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const guardar = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* nada */ } };

export function Lector({ titulo, sobre, html, clave, noche, tipo = "libro", cerrar, pie, firma, children }: {
  titulo: string; sobre?: string; html?: string; clave?: string; noche?: boolean; tipo?: "libro" | "carta" | "poema"; cerrar: () => void; pie?: ReactNode; firma?: string; children?: ReactNode;
}) {
  const caja = useRef<HTMLDivElement>(null), dentro = useRef<HTMLDivElement>(null), cer = useRef(cerrar), reloj = useRef(0); cer.current = cerrar;
  const [baja, setBaja] = useState(false), [tam, setTam] = useState(() => Number(guardado("nyl-letra")) || 2), [r, setR] = useState(0), [min, setMin] = useState(0), [indice, setIndice] = useState(false), [caps, setCaps] = useState<string[]>([]);
  const cuerpo = useMemo(() => (html ? <div className="texto" dangerouslySetInnerHTML={{ __html: html }} /> : null), [html]);

  useEffect(() => {
    const c = abrirCapa(() => cer.current()), h = document.documentElement, o = h.style.overflow; h.style.overflow = "hidden";
    const t = (e: KeyboardEvent) => { if (e.key === "Escape") cerrarCapa(); }; addEventListener("keydown", t);
    return () => { h.style.overflow = o; removeEventListener("keydown", t); quitarCapa(c); };
  }, []);
  useLayoutEffect(() => {
    const e = caja.current!, cs = [...dentro.current!.querySelectorAll<HTMLElement>(".texto strong")].filter(x => /cap[ií]tulo|pr[oó]logo|introducci|ep[ií]logo|parte|d[ií]a/i.test(x.textContent ?? "") || tipo === "libro");
    cs.forEach((x, i) => { x.id = "cap-" + i; }); setCaps(tipo === "libro" ? cs.map(x => x.textContent ?? "") : []);
    const q = clave ? Number(guardado("nyl-leido-" + clave)) || 0 : 0; e.scrollTop = q * (e.scrollHeight - e.clientHeight); medir();
  }, [html]); // eslint-disable-line
  function medir() {
    const e = caja.current!, m = e.scrollHeight - e.clientHeight, q = m > 8 ? Math.min(1, e.scrollTop / m) : 1; setR(q); setBaja(e.scrollTop > 80);
    setMin(Math.max(1, Math.round(((dentro.current!.textContent ?? "").split(/\s+/).length * (1 - q)) / 200)));
    if (clave) { clearTimeout(reloj.current); reloj.current = window.setTimeout(() => guardar("nyl-leido-" + clave, q >= .995 ? "0" : q.toFixed(4)), 250); }
  }
  const letra = () => { const e = caja.current!, q = e.scrollTop / Math.max(1, e.scrollHeight - e.clientHeight), n = tam >= 4 ? 1 : tam + 1; setTam(n); guardar("nyl-letra", String(n)); requestAnimationFrame(() => { e.scrollTop = q * (e.scrollHeight - e.clientHeight); }); };

  return createPortal(
    <motion.div className={`lector ${tipo} t${tam}`} data-noche={noche || undefined} role="dialog" aria-modal="true" aria-label={titulo} initial={{ y: "7%", opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: "spring", damping: 32, stiffness: 300 }}>
      <header>
        <button type="button" className="redondo" onClick={() => cerrarCapa()} aria-label="Cerrar"><X /></button>
        <span>{baja ? titulo : ""}</span>
        {caps.length > 1 && <button type="button" className="redondo" onClick={() => setIndice(v => !v)} aria-expanded={indice} aria-label="Capítulos"><List /></button>}
        <button type="button" className="redondo" onClick={letra} aria-label="Cambiar el tamaño de la letra"><AArrowUp /></button>
      </header>
      <div className="hojas" ref={caja} onScroll={medir}>
        <div ref={dentro} className="adentro">
          {sobre && <small className="sobre-titulo">{sobre}</small>}
          <h1>{titulo}</h1>
          {cuerpo}{children}
          {firma && <p className="firma">{firma}</p>}
          {pie && <div className="al-pie">{pie}</div>}
        </div>
      </div>
      {tipo === "libro" && html && <footer><i style={{ transform: `scaleX(${r})` }} /><span>{r >= .995 ? "Terminaste" : `Faltan como ${min} min`}</span></footer>}
      <AnimatePresence>{indice && <motion.nav className="indice" initial={{ opacity: 0, y: -10, scale: .97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .18 }}>{caps.map((c, i) => <button key={i} type="button" onClick={() => { setIndice(false); document.getElementById("cap-" + i)?.scrollIntoView({ block: "start" }); }}>{c}</button>)}</motion.nav>}</AnimatePresence>
    </motion.div>, document.body);
}
