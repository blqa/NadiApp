/* Atrapa la comida: el hijito sigue tu dedo. 40 segundos, tres vidas; los chiles pican. */
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { NUESTRO, cambiar, mas, poner, useDoc } from "@/nube";
import { useYo } from "@/nube/sesion";
import { abrirCapa, cerrarCapa, quitarCapa } from "@/ruta";
import { trabar, usePC } from "@/util/pc";
import { fiesta } from "@/piezas/chispas";
import { intentar } from "@/piezas/avisos";
import { toque } from "@/util/toque";
import { suena } from "@/util/suena";
import { Comida, Mascota, type Modo } from "./Mascota";
import type { Hijo } from "./cuidar";
import "./atrapa.css";

type Que = "🍓" | "🍪" | "🍙" | "estrella" | "chile";
interface C { id: number; q: Que; x: number; y: number; v: number; g: number; e?: HTMLElement | null }
const Dib = ({ q }: { q: Que }) => q === "chile" ? <svg viewBox="0 0 48 48"><path d="M14 13C26 10 36 20 34 42C24 40 10 30 14 13Z" fill="#e02b2b" /><path d="M18 17C22 26 26 33 31 37" stroke="#ff8a7a" strokeWidth="2.500" fill="none" strokeLinecap="round" /><path d="M9 14C12 8 21 8 22 14C18 17 13 17 9 14ZM15 9C14 6 12 4 9 4" fill="#3c9a5c" stroke="#3c9a5c" strokeWidth="2.500" strokeLinecap="round" /></svg>
  : q === "estrella" ? <svg viewBox="0 0 48 48"><path d="M24 3L30 17L45 18L34 28L37 43L24 35L11 43L14 28L3 18L18 17Z" fill="#ffcf4a" stroke="#fff3c4" strokeWidth="2" strokeLinejoin="round" /></svg> : <Comida e={q} />;

export function Atrapa({ h, cerrar }: { h: Hijo; cerrar: () => void }) {
  const yo = useYo(), ruta = `${NUESTRO}/juegos/atrapa`, rec = useDoc<Record<string, number>>(ruta).valor, cer = useRef(cerrar), pc = usePC(), flecha = useRef(0); cer.current = cerrar;
  const [fase, setFase] = useState<"listo" | "juego" | "fin">("listo"), [puntos, setPuntos] = useState(0), [vidas, setVidas] = useState(3), [seg, setSeg] = useState(40), [cosas, setCosas] = useState<C[]>([]), [modo, setModo] = useState<Modo>("quieto"), [nuevo, setNuevo] = useState(false);
  const caja = useRef<HTMLDivElement>(null), pet = useRef<HTMLDivElement>(null), s = useRef({ x: 0, meta: 0, cs: [] as C[], pts: 0, vid: 3, t: 0, sig: 0, n: 0 });
  useEffect(() => { const c = abrirCapa(() => cer.current()), suelta = trabar(); return () => { suelta(); quitarCapa(c); }; }, []);
  useEffect(() => {
    const t = (e: KeyboardEvent) => { const d = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0; if (e.key === "Escape" && e.type === "keydown") cerrarCapa(); if (!d) return; e.preventDefault(); if (e.type === "keydown") flecha.current = d; else if (flecha.current === d) flecha.current = 0; };
    addEventListener("keydown", t); addEventListener("keyup", t); return () => { removeEventListener("keydown", t); removeEventListener("keyup", t); };
  }, []);
  useEffect(() => {
    if (fase !== "juego") return; const z = s.current, W = caja.current!.clientWidth, H = caja.current!.clientHeight; Object.assign(z, { x: W / 2, meta: W / 2, cs: [], pts: 0, vid: 3, t: 0, sig: 300 }); setPuntos(0); setVidas(3); setSeg(40); setCosas([]);
    let id = 0, antes = performance.now(), cara = 0; const pon = (m: Modo, ms: number) => { setModo(m); clearTimeout(cara); cara = window.setTimeout(() => setModo("quieto"), ms); };
    const fin = () => { cancelAnimationFrame(id); setFase("fin"); setModo("feliz"); toque([20, 60, 30]); suena("listo"); };
    const f = (t: number) => {
      const d = Math.min(40, t - antes); antes = t; z.t += d; z.sig -= d; if (flecha.current) z.meta = Math.max(30, Math.min(W - 30, z.meta + flecha.current * d * .62)); z.x += (z.meta - z.x) * Math.min(1, d * .018);
      pet.current!.style.transform = `translateX(${z.x - 44}px)`;
      const dif = Math.min(1, z.t / 34000);
      if (z.sig <= 0) { z.sig = 760 - dif * 400 + Math.random() * 180; const a = Math.random(); z.cs.push({ id: z.n++, q: a < .17 + dif * .1 ? "chile" : a > .955 ? "estrella" : (["🍓", "🍪", "🍙"] as Que[])[Math.floor(Math.random() * 3)], x: 34 + Math.random() * (W - 68), y: -50, v: .15 + dif * .17 + Math.random() * .07, g: Math.random() * 360 }); setCosas([...z.cs]); }
      let cambio = false; const suelo = H - 128;
      for (const c of z.cs) {
        c.y += c.v * d; c.g += d * .09; if (c.e) c.e.style.transform = `translate(${c.x - 23}px, ${c.y - 23}px) rotate(${c.g}deg)`;
        if (c.y > suelo - 12 && c.y < suelo + 56 && Math.abs(c.x - z.x) < 45) { c.y = 9999; cambio = true; if (c.q === "chile") { z.vid--; setVidas(z.vid); pon("come", 500); toque([30, 30, 30]); suena("chile"); caja.current!.animate([{ transform: "translateX(-7px)" }, { transform: "translateX(7px)" }, { transform: "none" }], { duration: 190 }); } else { z.pts += c.q === "estrella" ? 5 : 1; setPuntos(z.pts); pon("feliz", 380); toque(c.q === "estrella" ? 20 : 7); suena(c.q === "estrella" ? "listo" : "atrapa", z.pts); } } else if (c.y > H + 60) cambio = true;
      }
      if (cambio) { z.cs = z.cs.filter(c => c.y < H + 60); setCosas([...z.cs]); }
      const q = Math.max(0, 40 - Math.floor(z.t / 1000)); setSeg(q); if (z.vid <= 0 || z.t >= 40000) return fin(); id = requestAnimationFrame(f);
    };
    id = requestAnimationFrame(f); return () => { cancelAnimationFrame(id); clearTimeout(cara); };
  }, [fase]);
  useEffect(() => {
    if (fase !== "fin") return; const p = s.current.pts, r = p > (rec?.[yo.nombre] ?? 0); setNuevo(r && p > 0); if (r) { fiesta(7); intentar(poner(ruta, { [yo.nombre]: p })); }
    if (p > 0) intentar(cambiar(`hijitos/${h.id}`, { carino: mas(Math.min(6, 1 + Math.floor(p / 8))), mimoAt: Date.now(), ...(p >= 8 ? { comidaAt: Date.now(), comidaPor: yo.nombre, ultimaComida: "🍓" } : {}) }));
  }, [fase]); // eslint-disable-line
  return createPortal(
    <div ref={caja} className="atrapa" role="dialog" aria-modal="true" aria-label="Atrapa la comida" onPointerMove={e => { s.current.meta = e.clientX - caja.current!.getBoundingClientRect().left; }} onPointerDown={e => { s.current.meta = e.clientX - caja.current!.getBoundingClientRect().left; }}>
      <svg className="fondo-a" viewBox="0 0 390 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M0 620Q100 570 200 610T390 590V800H0Z" fill="#8fd08a" /><path d="M0 690Q120 650 230 682T390 670V800H0Z" fill="#5fae6a" /><g fill="#fff" opacity=".85"><path d="M40 150C24 150 22 130 38 128C38 110 62 106 70 120C80 104 106 108 108 128C122 126 126 150 108 150Z" /><path d="M250 240C236 240 234 224 248 222C250 206 272 204 278 216C288 204 308 208 310 224C322 224 324 240 310 240Z" /></g></svg>
      <header><button type="button" className="redondo" onClick={() => cerrarCapa()} aria-label="Salir"><X /></button><b>{puntos}</b><span aria-label={`${vidas} vidas`}>{[0, 1, 2].map(i => <svg key={i} viewBox="0 0 24 24" className={i < vidas ? "" : "sin"}><path d="M12 20.600S3.400 15.600 2.300 9.900C1.600 6.300 4 3.700 7 3.700c2 0 3.800 1.100 5 3 1.200-1.900 3-3 5-3 3 0 5.400 2.600 4.700 6.200C20.600 15.600 12 20.600 12 20.600Z" /></svg>)}</span></header>
      {fase === "juego" && <i className="tiempo" style={{ transform: `scaleX(${seg / 40})` }} />}
      {cosas.map(c => <span key={c.id} className="cae" ref={e => { c.e = e; }} style={{ transform: `translate(${c.x - 23}px, ${c.y - 23}px)` }}><Dib q={c.q} /></span>)}
      <div ref={pet} className="el-que-atrapa" style={fase === "juego" ? undefined : { left: "calc(50% - 44px)" }}><Mascota color={h.color} especie={h.especie ?? "lunito"} modo={modo} /></div>
      {fase !== "juego" && <div className="cartel"><h2>{fase === "listo" ? "Atrapa la comida" : nuevo ? "¡Récord!" : s.current.vid <= 0 ? "Mucho picante" : "¡Se acabó el tiempo!"}</h2>
        {fase === "listo" ? <p>Mueve a {h.nombre} con {pc ? "el mouse o con las flechas" : "el dedo"}. La estrella vale cinco. Los chiles quitan una vida.</p> : <p className="marcador"><b>{puntos}</b> {puntos === 1 ? "punto" : "puntos"}</p>}
        <p className="records">Récord de {yo.nombre}: {Math.max(rec?.[yo.nombre] ?? 0, fase === "fin" ? puntos : 0)}. De {yo.otro}: {rec?.[yo.otro] ?? 0}.</p>
        <button type="button" className="boton ancho" onClick={() => setFase("juego")}>{fase === "listo" ? "Empezar" : "Otra vez"}</button></div>}
    </div>, document.body);
}
