/* Adoptar: se escoge el huevito, se calienta con toquecitos, sale el hijito y se le pone nombre */
import { useRef, useState } from "react";
import { motion } from "motion/react";
import { agregar } from "@/nube";
import { useYo } from "@/nube/sesion";
import { avisar, intentar } from "@/piezas/avisos";
import { chispasEn, fiesta } from "@/piezas/chispas";
import { alguno } from "@/util/azar";
import { suena } from "@/util/suena";
import { toque } from "@/util/toque";
import { COLORES, ESPECIES } from "./hijito";
import { anotar } from "./cuidar";
import { Mascota } from "./Mascota";
import { contarle } from "@/avisos/cartero";

const TOQUES = 9;
/** El cascarón, con más grietas mientras más se calienta (n de 0 a 1) */
const Huevo = ({ color, n }: { color: string; n: number }) => { const k = COLORES[color] ?? COLORES.cielo; return (
  <svg viewBox="0 0 120 140" aria-hidden="true"><ellipse cx="60" cy="132" rx="34" ry="6" fill="#2b1d2c" opacity=".16" /><path d="M60 8C90 8 110 50 110 82C110 114 88 130 60 130C32 130 10 114 10 82C10 50 30 8 60 8Z" fill="#fffaf0" /><g fill={k.c}><circle cx="38" cy="50" r="10" /><circle cx="82" cy="66" r="13" /><circle cx="42" cy="98" r="13" /><circle cx="72" cy="32" r="7" /><circle cx="84" cy="106" r="8" /><circle cx="22" cy="78" r="6" /></g><path d="M60 8C90 8 110 50 110 82C110 114 88 130 60 130C78 116 90 60 60 8Z" fill={k.oscuro} opacity=".14" />
    <g fill="none" stroke="#5c4030" strokeWidth="2.600" strokeLinecap="round" strokeLinejoin="round">{n > .2 && <path d="M58 40L66 50L56 58L64 66" />}{n > .45 && <path d="M64 66L76 70L80 82M56 58L42 62L36 74" />}{n > .7 && <path d="M36 74L22 78L14 88M80 82L94 82L106 90M64 66L58 80" />}</g>
    {n > .55 && <g><circle cx="50" cy="69" r="3" fill="#2b1d2c" /><circle cx="50.900" cy="68" r="1" fill="#fff" /></g>}</svg>); };

export function Adoptar({ primero, listo }: { primero: boolean; listo: (id: string) => void }) {
  const yo = useYo(), [v, setV] = useState({ color: "cielo", especie: "sorpresa" }), [paso, setPaso] = useState<"escoge" | "calienta" | "nacio">("escoge"), [t, setT] = useState(0), [n, setN] = useState(""), [va, setVa] = useState(false), huevo = useRef<HTMLButtonElement>(null);
  function calienta() {
    if (t >= TOQUES) return; const k = t + 1; setT(k); toque([8, 20, 8]); suena(k % 3 ? "tic" : "salto");
    huevo.current?.animate([{ transform: "none" }, { transform: `rotate(${-6 - k}deg)` }, { transform: `rotate(${6 + k}deg)` }, { transform: `rotate(${-4 - k / 2}deg)` }, { transform: "none" }], { duration: 420 }); chispasEn(huevo.current, { cuantas: 4, fuerza: .5 });
    if (k === TOQUES) setTimeout(() => { if (v.especie === "sorpresa") setV(x => ({ ...x, especie: alguno(Object.keys(ESPECIES)) })); setPaso("nacio"); fiesta(8); suena("fiesta"); setTimeout(() => suena("marcianito"), 700); toque([20, 60, 20, 60, 40]); }, 620);
  }
  async function adoptar() {
    if (!n.trim()) return avisar("Primero un nombre"); setVa(true); const h = Date.now();
    const id = await intentar(agregar("hijitos", { nombre: n.trim().slice(0, 20), ...v, creadoAt: h, creadoPor: yo.nombre, nacioAt: h, comidaAt: h, comidaPor: yo.nombre, ultimaComida: "🥛", banoAt: h, luz: true, carino: 10 })); setVa(false);
    if (id) { contarle("nace", { nombre: n.trim(), id }); anotar({ id }, "nace"); avisar(`Bienvenido a la casa, ${n.trim()}`); listo(id); }
  }
  return (
    <section className="adoptar">
      {paso === "escoge" && <>
        <h1>{primero ? "Adopten a su primer hijito" : "Escoge un huevito"}</h1>
        <div className="muestra huevo-m"><Huevo color={v.color} n={0} /></div>
        <div className="colores-h" role="radiogroup" aria-label="Color">{Object.entries(COLORES).map(([k, x]) => <button key={k} type="button" role="radio" aria-checked={v.color === k} aria-label={x.nombre} style={{ ["--c" as any]: x.c }} onClick={() => { setV({ ...v, color: k }); toque(5); }} />)}</div>
        <div className="especies" role="radiogroup" aria-label="Quién viene adentro"><button type="button" role="radio" aria-checked={v.especie === "sorpresa"} onClick={() => setV({ ...v, especie: "sorpresa" })}><i className="sorpresa">?</i>Sorpresa</button>{Object.entries(ESPECIES).map(([k, x]) => <button key={k} type="button" role="radio" aria-checked={v.especie === k} onClick={() => setV({ ...v, especie: k })}><i><Mascota color={v.color} especie={k} /></i>{x}</button>)}</div>
        <button type="button" className="boton ancho" onClick={() => { suena("prende"); setPaso("calienta"); }}>Este mero</button>
      </>}
      {paso === "calienta" && <>
        <h1>{t === 0 ? "Caliéntalo con toquecitos" : t < 5 ? "Algo se mueve…" : t < TOQUES ? "¡Ya viene!" : "¡Crac!"}</h1>
        <button ref={huevo} type="button" data-mudo className="huevo-vivo" onClick={calienta} aria-label="Tocar el huevito"><Huevo color={v.color} n={t / TOQUES} /></button>
        <i className="calorcito" style={{ ["--p" as any]: t / TOQUES }} /><p className="tenue">Tócalo hasta que nazca</p>
      </>}
      {paso === "nacio" && <>
        <h1>¡Es un {ESPECIES[v.especie].toLowerCase()}!</h1>
        <motion.div className="muestra grande" initial={{ scale: .2, y: 40 }} animate={{ scale: 1, y: 0 }} transition={{ type: "spring", damping: 9, stiffness: 130 }}><Mascota h={{ ...v, nacioAt: Date.now() }} modo="feliz" /></motion.div>
        <form onSubmit={e => { e.preventDefault(); adoptar(); }}><input className="caja" value={n} maxLength={20} onChange={e => setN(e.target.value)} placeholder="¿Cómo se va a llamar?" aria-label="Nombre del hijito" enterKeyHint="done" /><button type="submit" className="boton ancho" disabled={va}>{va ? "Guardando…" : "Llevarlo a su cuarto"}</button></form>
        <p className="chico tenue">Va a ser bebé tres días, con todo y chupón.</p>
      </>}
    </section>
  );
}
