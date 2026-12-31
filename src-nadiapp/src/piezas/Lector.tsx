/* Leer en grande: cartas, poemas, libros y cuentos.
   Recuerda el tamaño de letra y en qué parte te quedaste. */
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { AArrowUp, List, X } from "lucide-react";
import { abrirCapa, cerrarCapa, quitarCapa } from "@/ruta";
import { trabar, usePC } from "@/util/pc";
import { suena } from "@/util/suena";
import "./lector.css";

export const escapar = (t: string) => t.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
/** Texto normal → párrafos (un salto de línea se respeta, dos hacen párrafo) */
export const aParrafos = (t: string) => t.trim().split(/\n{2,}/).map(p => `<p>${escapar(p).replace(/\n/g, "<br>")}</p>`).join("");
const guardado = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const guardar = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* nada */ } };

export function Lector({ titulo, sobre, html, clave, noche, tipo = "libro", cerrar, pie, firma, accion, barra, children }: {
  titulo: string; sobre?: string; html?: string; clave?: string; noche?: boolean; tipo?: "libro" | "carta" | "poema"; cerrar: () => void; pie?: ReactNode; firma?: string; accion?: ReactNode; barra?: ReactNode; children?: ReactNode;
}) {
  const caja = useRef<HTMLDivElement>(null), dentro = useRef<HTMLDivElement>(null), cer = useRef(cerrar), reloj = useRef(0), palabras = useRef(0), cuadro = useRef(0); cer.current = cerrar;
  const [baja, setBaja] = useState(false), [tam, setTam] = useState(() => Number(guardado("nyl-letra")) || 2), [r, setR] = useState(0), [min, setMin] = useState(0), [indice, setIndice] = useState(false), [caps, setCaps] = useState<string[]>([]), [voy, setVoy] = useState(0);
  const pc = usePC(), fijo = pc === "grande" && caps.length > 1; // en la computadora el índice se queda a la vista
  const cuerpo = useMemo(() => (html ? <div className="texto" dangerouslySetInnerHTML={{ __html: html }} /> : null), [html]);

  useEffect(() => {
    const c = abrirCapa(() => cer.current()), suelta = trabar(); suena("pagina");
    const t = (e: KeyboardEvent) => { if (e.key === "Escape") cerrarCapa(); }; addEventListener("keydown", t);
    return () => { suelta(); removeEventListener("keydown", t); quitarCapa(c); };
  }, []);
  useLayoutEffect(() => {
    const e = caja.current!, cs = [...dentro.current!.querySelectorAll<HTMLElement>(".texto strong")].filter(x => /cap[ií]tulo|pr[oó]logo|introducci|ep[ií]logo|parte|d[ií]a/i.test(x.textContent ?? "") || tipo === "libro");
    cs.forEach((x, i) => { x.id = "cap-" + i; }); setCaps(tipo === "libro" ? cs.map(x => x.textContent ?? "") : []); palabras.current = (dentro.current!.textContent ?? "").split(/\s+/).length;
    const q = clave ? Number(guardado("nyl-leido-" + clave)) || 0 : 0; e.scrollTop = q * (e.scrollHeight - e.clientHeight); medir();
  }, [html]); // eslint-disable-line
  function medir() {
    const e = caja.current!, m = e.scrollHeight - e.clientHeight, q = m > 8 ? Math.min(1, e.scrollTop / m) : 1; setR(q); setBaja(e.scrollTop > 80);
    if (tipo === "libro") { let v = 0; const y = e.getBoundingClientRect().top + 140; dentro.current!.querySelectorAll<HTMLElement>("[id^=cap-]").forEach((x, i) => { if (x.getBoundingClientRect().top < y) v = i; }); setVoy(v); }
    setMin(Math.max(1, Math.round((palabras.current * (1 - q)) / 200)));
    if (clave) { clearTimeout(reloj.current); reloj.current = window.setTimeout(() => guardar("nyl-leido-" + clave, q >= .995 ? "0" : q.toFixed(4)), 250); }
  }
  const letra = () => { const e = caja.current!, q = e.scrollTop / Math.max(1, e.scrollHeight - e.clientHeight), n = tam >= 4 ? 1 : tam + 1; setTam(n); guardar("nyl-letra", String(n)); requestAnimationFrame(() => { e.scrollTop = q * (e.scrollHeight - e.clientHeight); }); };

  const capitulo = (i: number) => document.getElementById("cap-" + i)?.scrollIntoView({ block: "start", behavior: fijo ? "smooth" : "auto" });
  return createPortal(<>
    {pc && <motion.div className="velo tras-lector" initial={{ opacity: 0 }} animate={{ opacity: 1 }} onClick={() => cerrarCapa()} />}
    <motion.div className={`lector ${tipo} t${tam}${fijo ? " con-indice" : ""}`} data-noche={noche || undefined} role="dialog" aria-modal="true" aria-label={titulo} initial={{ y: "7%", opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: "spring", damping: 32, stiffness: 300 }}>
      <header>
        <button type="button" className="redondo" onClick={() => cerrarCapa()} aria-label="Cerrar"><X /></button>
        <span>{baja ? titulo : ""}</span>
        {caps.length > 1 && !fijo && <button type="button" className="redondo" onClick={() => setIndice(v => !v)} aria-expanded={indice} aria-label="Capítulos"><List /></button>}
        {accion}
        <button type="button" className="redondo" onClick={letra} aria-label="Cambiar el tamaño de la letra"><AArrowUp /></button>
      </header>
      <div className="hojas" ref={caja} onScroll={() => { if (!cuadro.current) cuadro.current = requestAnimationFrame(() => { cuadro.current = 0; if (caja.current) medir(); }); }}>
        <div ref={dentro} className="adentro">
          {sobre && <small className="sobre-titulo">{sobre}</small>}
          <h1>{titulo}</h1>
          {cuerpo}{children}
          {firma && <p className="firma">{firma}</p>}
          {pie && <div className="al-pie">{pie}</div>}
        </div>
      </div>
      {tipo === "libro" && html && <footer className={barra ? "con-barra" : undefined}><i style={{ transform: `scaleX(${r})` }} /><span>{r >= .995 ? "Terminaste" : (min > 90 ? `Faltan como ${Math.round(min / 60)} horas` : `Faltan como ${min} min`)}</span></footer>}
      {barra}
      {fijo && <nav className="indice fijo" aria-label="Capítulos">{caps.map((c, i) => <button key={i} type="button" aria-current={voy === i || undefined} onClick={() => capitulo(i)}>{c}</button>)}</nav>}
      <AnimatePresence>{indice && !fijo && <motion.nav className="indice" initial={{ opacity: 0, y: -10, scale: .97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .18 }}>{caps.map((c, i) => <button key={i} type="button" onClick={() => { setIndice(false); capitulo(i); }}>{c}</button>)}</motion.nav>}</AnimatePresence>
    </motion.div></>, document.body);
}
