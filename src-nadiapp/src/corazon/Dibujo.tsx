/* Los dibujitos se guardan como trazos, no como foto: pesan poquito
   y al abrirlos se dibujan solos, como los hizo el otro. */
import { useEffect, useRef, useState } from "react";
import { Eraser, Undo2 } from "lucide-react";
import { sinMovimiento, toque } from "@/util/toque";

export type Trazo = [color: number, grosor: number, puntos: number[]];
export interface DatosDibujo { f: number; t: Trazo[] }
export const TINTAS = ["#2b2147", "#c2255c", "#ff7da9", "#e2382f", "#f08c12", "#ffc94a", "#2f9e6e", "#2a78c4", "#8cc4ff", "#6c50c0", "#8a5a3c", "#fffdf6"];
export const HOJAS = ["#fffdf6", "#fde4ec", "#e6defb", "#fff0c9", "#d9f1e6", "#1d1945"];

export const leerDibujo = (s?: string): DatosDibujo | null => { try { const d = JSON.parse(s ?? ""); return Array.isArray(d.t) ? d : null; } catch { return null; } };

function linea(x: CanvasRenderingContext2D, k: number, [c, g, p]: Trazo, hasta = p.length) {
  x.strokeStyle = x.fillStyle = TINTAS[c] ?? TINTAS[0]; x.lineWidth = g * k; x.lineCap = x.lineJoin = "round";
  if (p.length <= 2 || hasta <= 2) { x.beginPath(); x.arc(p[0] * k, p[1] * k, (g * k) / 2, 0, 7); x.fill(); return; }
  x.beginPath(); x.moveTo(p[0] * k, p[1] * k);
  let i = 2;
  for (; i < hasta - 2; i += 2) x.quadraticCurveTo(p[i] * k, p[i + 1] * k, ((p[i] + p[i + 2]) / 2) * k, ((p[i + 1] + p[i + 3]) / 2) * k);
  x.lineTo(p[i] * k, p[i + 1] * k); x.stroke();
}

/** Muestra un dibujo; al tocarlo se vuelve a dibujar */
export function Dibujo({ d, animar = true }: { d: DatosDibujo; animar?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null), [otra, setOtra] = useState(0);
  useEffect(() => {
    const c = ref.current!, x = c.getContext("2d")!, w = Math.round(c.clientWidth * Math.min(2, devicePixelRatio || 1)), k = w / 1000;
    c.width = w; c.height = w;
    const puntos = d.t.reduce((n, t) => n + t[2].length + 24, 0);
    const pinta = (n: number) => { x.fillStyle = HOJAS[d.f] ?? HOJAS[0]; x.fillRect(0, 0, w, w); let q = n; for (const t of d.t) { if (q <= 0) break; linea(x, k, t, Math.max(2, Math.min(t[2].length, 2 * Math.floor(q / 2)))); q -= t[2].length + 24; } };
    if ((!animar && !otra) || sinMovimiento()) { pinta(Infinity); return; }
    const dura = Math.min(5200, Math.max(900, puntos * 5)); let id = 0, ini = 0;
    const cuadro = (t: number) => { ini ||= t; const q = Math.min(1, (t - ini) / dura); pinta(puntos * (q < .5 ? 2 * q * q : 1 - 2 * (1 - q) ** 2) + 2); if (q < 1) id = requestAnimationFrame(cuadro); else pinta(Infinity); };
    id = requestAnimationFrame(cuadro);
    return () => cancelAnimationFrame(id);
  }, [d, otra, animar]);
  return <canvas ref={ref} className="dibujo" onClick={() => setOtra(n => n + 1)} role="img" aria-label="Un dibujo. Tócalo para verlo dibujarse otra vez" />;
}

/** El cuadernito para dibujar con el dedo */
export function Cuaderno({ d, cambiar }: { d: DatosDibujo; cambiar: (d: DatosDibujo) => void }) {
  const ref = useRef<HTMLCanvasElement>(null), act = useRef<Trazo | null>(null), dd = useRef(d); dd.current = d;
  const [tinta, setTinta] = useState(1), [grueso, setGrueso] = useState(12);
  const pinta = () => { const c = ref.current; if (!c) return; const x = c.getContext("2d")!, k = c.width / 1000; x.fillStyle = HOJAS[dd.current.f]; x.fillRect(0, 0, c.width, c.height); dd.current.t.forEach(t => linea(x, k, t)); if (act.current) linea(x, k, act.current); };
  useEffect(() => { const c = ref.current!, w = Math.round(c.clientWidth * Math.min(2, devicePixelRatio || 1)); c.width = w; c.height = w; pinta(); }, []); // eslint-disable-line
  useEffect(pinta, [d]); // eslint-disable-line
  const punto = (e: React.PointerEvent | PointerEvent) => { const r = ref.current!.getBoundingClientRect(); return [Math.round(((e.clientX - r.left) / r.width) * 1000), Math.round(((e.clientY - r.top) / r.height) * 1000)]; };

  return (
    <div className="cuaderno">
      <div className="hojota">
      <canvas ref={ref} style={{ touchAction: "none" }} aria-label="Hoja para dibujar"
        onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); act.current = [tinta, grueso, punto(e)]; pinta(); }}
        onPointerMove={e => {
          if (!act.current) return; const p = act.current[2];
          for (const ev of (e.nativeEvent as any).getCoalescedEvents?.() ?? [e]) { const [a, b] = punto(ev), n = p.length; if (Math.hypot(a - p[n - 2], b - p[n - 1]) > 5) p.push(a, b); }
          pinta();
        }}
        onPointerUp={() => { if (act.current) { const t = act.current; act.current = null; cambiar({ ...dd.current, t: [...dd.current.t, t] }); } }}
        onPointerCancel={() => { act.current = null; pinta(); }} />
        {d.t.length > 0 && <div className="borrar">
          <button type="button" className="redondo lleno" onClick={() => cambiar({ ...d, t: d.t.slice(0, -1) })} aria-label="Deshacer"><Undo2 /></button>
          <button type="button" className="redondo lleno" onClick={() => cambiar({ ...d, t: [] })} aria-label="Borrar todo"><Eraser /></button>
        </div>}
      </div>
      <div className="tintas" role="radiogroup" aria-label="Color">
        {TINTAS.map((c, i) => <button key={c} type="button" role="radio" aria-checked={tinta === i} aria-label={`Color ${i + 1}`} style={{ ["--c" as any]: c }} onClick={() => { setTinta(i); toque(5); }} />)}
      </div>
      <div className="utiles">
        <div className="gruesos" role="radiogroup" aria-label="Grosor">{[6, 12, 26, 52].map(g => <button key={g} type="button" role="radio" aria-checked={grueso === g} aria-label={`Grosor ${g}`} onClick={() => setGrueso(g)}><i style={{ width: 5 + g * .4, height: 5 + g * .4 }} /></button>)}</div>
        <div className="hojitas" role="radiogroup" aria-label="Color de la hoja">{HOJAS.map((h, i) => <button key={h} type="button" role="radio" aria-checked={d.f === i} aria-label={`Hoja ${i + 1}`} style={{ ["--c" as any]: h }} onClick={() => cambiar({ ...d, f: i })} />)}</div>
      </div>
    </div>
  );
}
