import { useMemo, useRef, useState } from "react";
import { animate, useMotionValue, useMotionValueEvent, motion } from "motion/react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { NUESTRO, poner, useDoc } from "@/nube";
import { Cabeza } from "@/piezas/comunes";
import { Hoja } from "@/piezas/Hoja";
import { avisar, intentar } from "@/piezas/avisos";
import { fiesta } from "@/piezas/chispas";
import { nuevoId } from "@/util/azar";
import { sinMovimiento, toque } from "@/util/toque";
import { suena } from "@/util/suena";
import { usePC } from "@/util/pc";
import "./ruleta.css";

interface L { id: string; n: string; ops: string[] }
const BASE: L[] = [
  { id: "hacer", n: "¿Qué hacemos?", ops: ["Ir por un café", "Caminar en el centro", "Museo", "Picnic", "Peli y cobija", "Correr juntos", "Cocinar algo nuevo", "Juego de mesa", "Dibujar en el parque", "Salir sin rumbo"] },
  { id: "comer", n: "¿Qué comemos?", ops: ["Tacos", "Sushi", "Pizza", "Hamburguesas", "Maruchan", "Quesadillas", "Alitas", "Lo que haya en casa"] },
  { id: "quien", n: "¿Quién…?", ops: ["Nadia", "Luis", "Nadia", "Luis", "Los dos", "Nadia", "Luis", "Nadie, mejor dormir"] },
];
const TONOS = ["#c2255c", "#ffb62e", "#6c50c0", "#2f9e6e", "#f2739f", "#2a78c4", "#ef7b52", "#a892ea"], CLARO = ["#fff", "#3a2400", "#fff", "#fff", "#4a0f2a", "#fff", "#3a1200", "#231650"];
const cuna = (i: number, n: number, r: number) => { const a = (i / n) * 2 * Math.PI - Math.PI / 2, b = ((i + 1) / n) * 2 * Math.PI - Math.PI / 2; return `M0 0L${r * Math.cos(a)} ${r * Math.sin(a)}A${r} ${r} 0 ${b - a > Math.PI ? 1 : 0} 1 ${r * Math.cos(b)} ${r * Math.sin(b)}Z`; };

export default function Ruleta() {
  const ruta = `${NUESTRO}/planes/ruleta`, d = useDoc<{ listas?: L[] }>(ruta).valor, ls = d?.listas?.length ? d.listas : BASE, [cual, setCual] = useState("hacer"), l = ls.find(x => x.id === cual) ?? ls[0];
  const giro = useMotionValue(0), [rueda, setRueda] = useState(false), [sale, setSale] = useState<string | null>(null), [edita, setEdita] = useState(false), aguja = useRef<HTMLElement>(null), ultimo = useRef(0), n = l.ops.length, pc = usePC() === "grande";
  useMotionValueEvent(giro, "change", v => { const k = Math.floor(v / (360 / n)); if (k !== ultimo.current) { ultimo.current = k; if (rueda) { toque(4); suena("tic"); aguja.current?.animate([{ transform: "translateX(-50%) rotate(-16deg)" }, { transform: "translateX(-50%)" }], { duration: 110 }); } } });
  function girar(fuerza = 1) {
    if (rueda || n < 2) return; setSale(null); setRueda(true); const g = Math.floor(Math.random() * n), paso = 360 / n, meta = giro.get() - (giro.get() % 360) + 360 * Math.round(4 + fuerza * 2) + (360 - (g + .16 + Math.random() * .68) * paso);
    animate(giro, meta, { duration: sinMovimiento() ? .1 : 4.4, ease: [.12, .72, .12, 1] }).then(() => { setRueda(false); setSale(l.ops[g]); fiesta(4); toque([14, 50, 24]); });
  }
  const guardar = (x: L[]) => intentar(poner(ruta, { listas: x }));
  const cambiaL = (c: Partial<L>) => guardar(ls.map(x => (x.id === l.id ? { ...x, ...c } : x)));
  const ini = useRef<{ x: number; y: number; t: number } | null>(null), tam = n > 9 ? 8.2 : n > 6 ? 9.4 : 11;
  const editor = <Editar key={l.id} l={l} cambiar={cambiaL} quitar={ls.length > 1 ? () => { const v = ls; guardar(ls.filter(x => x.id !== l.id)); setEdita(false); setCual(ls[0].id); avisar("Ruleta quitada", { texto: "Deshacer", hacer: () => guardar(v) }); } : undefined} />;
  return (
    <main className="pagina ruleta">
      <Cabeza casa="jugar" derecha={!pc && <button type="button" className="redondo" onClick={() => setEdita(true)} aria-label="Cambiar las opciones"><Pencil /></button>} />
      <div className="fichas corre">{ls.map(x => <button key={x.id} type="button" className="ficha" aria-pressed={x.id === l.id} onClick={() => { if (rueda) return; setCual(x.id); setSale(null); }}>{x.n}</button>)}<button type="button" className="ficha" onClick={() => { const x = { id: nuevoId(), n: "Lista nueva", ops: ["Sí", "No"] }; guardar([...ls, x]); setCual(x.id); setEdita(!pc); }} aria-label="Otra ruleta"><Plus /></button></div>
      <h1 aria-live="polite" className={sale ? "salio" : ""}>{sale ?? (rueda ? "A ver…" : l.n)}</h1>
      <div className="rueda" onPointerDown={e => { ini.current = { x: e.clientX, y: e.clientY, t: performance.now() }; }} onPointerUp={e => { const o = ini.current; ini.current = null; if (!o) return; const v = Math.hypot(e.clientX - o.x, e.clientY - o.y) / Math.max(16, performance.now() - o.t); girar(Math.min(2.2, .6 + v)); }}>
        <motion.svg viewBox="-104 -104 208 208" style={{ rotate: giro }} aria-hidden="true">
          <circle r="103" fill="#3a2f63" />{l.ops.map((o, i) => { const c = n % TONOS.length === 1 && i === n - 1 ? 3 : i % TONOS.length, m = ((i + .5) / n) * 360 - 90; return <g key={i}><path d={cuna(i, n, 97)} fill={TONOS[c]} /><text x="91" y="0" textAnchor="end" dominantBaseline="central" fontSize={Math.min(tam, 58 / (Math.min(21, o.length) * .53))} fontWeight="640" fill={CLARO[c]} transform={`rotate(${m})`}>{o.length > 21 ? o.slice(0, 20) + "…" : o}</text></g>; })}
          {Array.from({ length: n }, (_, i) => <circle key={i} r="2.4" cx={100 * Math.cos((i / n) * 2 * Math.PI - Math.PI / 2)} cy={100 * Math.sin((i / n) * 2 * Math.PI - Math.PI / 2)} fill="#ffe7a8" />)}
        </motion.svg>
        <i ref={aguja as any} className="aguja" /><button type="button" onClick={e => { e.stopPropagation(); girar(1.2); }} onPointerDown={e => e.stopPropagation()} onPointerUp={e => e.stopPropagation()} disabled={rueda}>Girar</button>
      </div>
      {pc ? <section className="lado-ruleta" aria-label="Opciones">{editor}</section> : <Hoja abierta={edita} cerrar={() => setEdita(false)} titulo="Opciones">{editor}</Hoja>}
    </main>
  );
}
function Editar({ l, cambiar, quitar }: { l: L; cambiar: (c: Partial<L>) => void; quitar?: () => void }) {
  const [n, setN] = useState(l.n), [t, setT] = useState(""), ops = useMemo(() => l.ops, [l]);
  return (
    <>
      <label className="campo"><span>Nombre</span><input className="caja" value={n} maxLength={40} onChange={e => setN(e.target.value)} onBlur={() => n.trim() && n !== l.n && cambiar({ n: n.trim() })} /></label>
      <form className="con-boton" onSubmit={e => { e.preventDefault(); if (!t.trim()) return; if (ops.length >= 16) return avisar("Ya no caben más"); cambiar({ ops: [...ops, t.trim().slice(0, 40)] }); setT(""); }}><input className="caja" value={t} onChange={e => setT(e.target.value)} placeholder="Otra opción" aria-label="Otra opción" enterKeyHint="done" /><button type="submit" className="boton" aria-label="Agregar"><Plus /></button></form>
      <ul className="ops">{ops.map((o, i) => <li key={i + o}><span>{o}</span><button type="button" className="redondo" disabled={ops.length <= 2} onClick={() => cambiar({ ops: ops.filter((_, k) => k !== i) })} aria-label={`Quitar ${o}`}><X /></button></li>)}</ul>
      {quitar && <button type="button" className="boton peligro ancho" onClick={quitar}><Trash2 />Quitar esta ruleta</button>}
    </>
  );
}
