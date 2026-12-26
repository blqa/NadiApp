/* ¿Dónde quedó?  El hijito se mete en una cajita, se revuelven y hay que seguirle la pista */
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { NUESTRO, poner, useDoc } from "@/nube";
import { useYo } from "@/nube/sesion";
import { abrirCapa, cerrarCapa, quitarCapa } from "@/ruta";
import { trabar } from "@/util/pc";
import { chispasEn, fiesta } from "@/piezas/chispas";
import { intentar } from "@/piezas/avisos";
import { suena } from "@/util/suena";
import { toque } from "@/util/toque";
import { jugo, type Hijo } from "./cuidar";
import { Mascota } from "./Mascota";
import "./atrapa.css";

const espera = (ms: number) => new Promise(r => setTimeout(r, ms));
export function Cajitas({ h, cerrar }: { h: Hijo; cerrar: () => void }) {
  const yo = useYo(), ruta = `${NUESTRO}/juegos/cajitas`, rec = useDoc<Record<string, number>>(ruta).valor, cer = useRef(cerrar), vivo = useRef(true); cer.current = cerrar;
  const [fase, setFase] = useState<"listo" | "mira" | "revuelve" | "escoge" | "ve" | "fin">("listo"), [ronda, setRonda] = useState(0), [abiertas, setAbiertas] = useState<number[]>([]), [con, setCon] = useState(1), [nuevo, setNuevo] = useState(false), cajas = useRef<(HTMLButtonElement | null)[]>([]), pos = useRef([0, 1, 2]);
  useEffect(() => { vivo.current = true; const c = abrirCapa(() => cer.current()), suelta = trabar(), t = (e: KeyboardEvent) => { if (e.key === "Escape") cerrarCapa(); }; addEventListener("keydown", t); return () => { vivo.current = false; suelta(); removeEventListener("keydown", t); quitarCapa(c); }; }, []);
  const x = (s: number) => `${(s - 1) * 108}%`, acomoda = () => cajas.current.forEach((e, i) => { if (e) e.style.transform = `translateX(${x(pos.current[i])})`; });
  async function empezar(r: number) {
    const quien = Math.floor(Math.random() * 3); pos.current = [0, 1, 2]; acomoda(); setRonda(r); setCon(quien); setAbiertas([quien]); setFase("mira"); suena("marcianito"); await espera(r ? 850 : 1500); if (!vivo.current) return;
    setAbiertas([]); suena("pof"); await espera(480); if (!vivo.current) return; setFase("revuelve"); const dur = Math.max(165, 500 - r * 42), veces = 3 + r; let antes = -1;
    for (let k = 0; k < veces; k++) {
      let q = Math.floor(Math.random() * 3); if (q === antes) q = (q + 1) % 3; antes = q; const [a, b] = [[0, 1], [1, 2], [0, 2]][q], pa = pos.current[a], pb = pos.current[b]; suena("pasa");
      const mueve = (i: number, de: number, a2: number, y: number, z: string) => { const e = cajas.current[i]!; e.style.zIndex = z; return e.animate([{ transform: `translateX(${x(de)})` }, { transform: `translateX(${x((de + a2) / 2)}) translateY(${y}%) scale(${y > 0 ? 1.070 : .93})` }, { transform: `translateX(${x(a2)})` }], { duration: dur, easing: "ease-in-out", fill: "forwards" }).finished; };
      await Promise.all([mueve(a, pa, pb, 20, "3"), mueve(b, pb, pa, -20, "1")]).catch(() => {}); if (!vivo.current) return; pos.current[a] = pb; pos.current[b] = pa; acomoda(); cajas.current.forEach(e => e?.getAnimations().forEach(z => z.cancel())); await espera(28);
    }
    setFase("escoge");
  }
  async function escoger(i: number) {
    if (fase !== "escoge") return; setFase("ve"); setAbiertas(i === con ? [i] : [i, con]); const bien = i === con; toque(bien ? [10, 40, 16] : [30, 40, 30]); suena(bien ? "listo" : "error"); if (bien) chispasEn(cajas.current[i], { cuantas: 20 }); await espera(bien ? 1150 : 1700); if (!vivo.current) return;
    if (bien) return void empezar(ronda + 1); const r = ronda, record = r > (rec?.[yo.nombre] ?? 0); setNuevo(record && r > 0); setFase("fin"); if (record && r) { fiesta(7); intentar(poner(ruta, { [yo.nombre]: r })); } if (r) intentar(jugo(h, Math.min(6, 1 + r)));
  }
  return createPortal(
    <div className="atrapa cajitas" role="dialog" aria-modal="true" aria-label="¿Dónde quedó?">
      <svg className="fondo-a" viewBox="0 0 390 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M0 0H390V800H0Z" fill="#ffd98a" />{Array.from({ length: 12 }, (_, i) => <path key={i} d="M195 330L150 -420H240Z" fill="#ffe7b0" transform={`rotate(${i * 30} 195 330)`} />)}<path d="M0 560Q195 520 390 560V800H0Z" fill="#e5813a" /><path d="M0 590Q195 550 390 590V800H0Z" fill="#f09a55" /></svg>
      <header><button type="button" className="redondo" onClick={() => cerrarCapa()} aria-label="Salir"><X /></button><b>{ronda}</b><span /></header>
      <p className="que-hago" role="status">{fase === "mira" ? "Fíjate bien…" : fase === "revuelve" ? "No le quites la vista" : fase === "escoge" ? `¿Dónde quedó ${h.nombre}?` : fase === "ve" ? (abiertas.length > 1 ? "¡Ahí no era!" : "¡Lo encontraste!") : ""}</p>
      <div className="mesa-c">{[0, 1, 2].map(i => <button key={i} ref={e => { cajas.current[i] = e; }} type="button" data-mudo className={abiertas.includes(i) ? "abierta" : ""} disabled={fase !== "escoge"} onClick={() => escoger(i)} style={{ transform: `translateX(${x(i)})` }} aria-label={`Cajita ${i + 1}`}>
        {i === con && <span className="adentro-c"><Mascota h={h} modo={fase === "ve" ? "feliz" : "quieto"} /></span>}
        <svg className="tapa" viewBox="0 0 100 100" aria-hidden="true"><path d="M8 26H92V92C92 95 90 97 87 97H13C10 97 8 95 8 92Z" fill="#c2255c" /><path d="M42 26H58V97H42Z" fill="#ffcf4a" /><path d="M3 14H97V32H3Z" fill="#d9447a" /><path d="M42 14H58V32H42Z" fill="#ffe08a" /><path d="M50 14C34 14 26 2 38 1C46 0 50 8 50 14C50 8 54 0 62 1C74 2 66 14 50 14Z" fill="none" stroke="#ffcf4a" strokeWidth="5" /></svg></button>)}</div>
      {(fase === "listo" || fase === "fin") && <div className="cartel"><h2>{fase === "listo" ? "¿Dónde quedó?" : nuevo ? "¡Récord!" : "¡Se te escondió!"}</h2>{fase === "listo" ? <p>{h.nombre} se mete en una cajita y se revuelven. Cada vez van más rápido.</p> : <p className="marcador"><b>{ronda}</b> {ronda === 1 ? "vez" : "veces"}</p>}<p className="records">Récord de {yo.nombre}: {Math.max(rec?.[yo.nombre] ?? 0, fase === "fin" ? ronda : 0)}. De {yo.otro}: {rec?.[yo.otro] ?? 0}.</p><button type="button" className="boton ancho" onClick={() => empezar(0)}>{fase === "listo" ? "Empezar" : "Otra vez"}</button></div>}
    </div>, document.body);
}
