/* Match de pelis: cada quien desliza en su teléfono y, cuando a los dos les
   gusta la misma, la app les avisa y la guarda en "Por ver". */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, animate, motion, useMotionValue, useTransform } from "motion/react";
import { ChevronLeft, Undo2, X } from "lucide-react";
import { useCol } from "@/nube";
import { useYo } from "@/nube/sesion";
import { atras, ir, rutaActual } from "@/ruta";
import { Cargando, Corazon, Quien } from "@/piezas/comunes";
import { Hoja } from "@/piezas/Hoja";
import { avisar, intentar } from "@/piezas/avisos";
import { fiesta } from "@/piezas/chispas";
import { revolver } from "@/util/azar";
import { sinMovimiento, toque } from "@/util/toque";
import { suena } from "@/util/suena";
import { usePC, useTeclas } from "@/util/pc";
import { useCorazones } from "./corazones";
import { Corazones } from "./Corazones";
import { Poster } from "./Poster";
import { descubrir, detalle, duracion, GENEROS, type Peli } from "./tmdb";
import "./pelis.css";

let yaDijo = false; // la primera vez de cada visita se dice dónde quedó guardada
/** El póster vuela hasta donde se guarda */
function volar(p: string, a: Element | null | undefined) {
  const de = document.querySelector(".mazo")?.getBoundingClientRect(), q = a?.getBoundingClientRect(); if (!p || !de || !q || sinMovimiento()) return;
  const e = document.createElement("img"), x = de.left + de.width / 2, y = de.top + de.height / 2; e.src = p; e.alt = ""; e.className = "vuela-p"; e.style.left = `${x}px`; e.style.top = `${y}px`; document.body.append(e);
  e.animate([{ transform: "translate(-50%, -50%) scale(1.250) rotate(7deg)", opacity: 0 }, { transform: "translate(-50%, -50%) scale(1) rotate(-3deg)", opacity: 1, offset: .22 }, { transform: `translate(-50%, -50%) translate(${q.left + q.width / 2 - x}px, ${q.top + Math.min(q.height, 90) / 2 - y}px) scale(.200) rotate(12deg)`, opacity: .85 }], { duration: 640, easing: "cubic-bezier(.45, 0, .25, 1)" }).finished.catch(() => {}).finally(() => e.remove());
}
export default function Match() {
  const yo = useYo(), { mio, suyo, mias, votar: guardar, olvidar, cargando } = useCorazones(), pc = usePC(), notas = useCol<{ movieId: number; userId: string }>("artifacts/nadiapp-b44ae/public/data/community_ratings").valor;
  const [g, setG] = useState(""), [mazo, setMazo] = useState<Peli[]>([]), [mal, setMal] = useState(false), [fin, setFin] = useState(false), [match, setMatch] = useState<Peli | null>(null), [ult, setUlt] = useState<Peli | null>(null), [lista, setLista] = useState(false), pag = useRef(0), pidiendo = useRef(false), vistos = useRef(new Set<number>());
  const datos = useRef({ mio, suyo, notas }); datos.current = { mio, suyo, notas };
  const listo = !cargando && notas !== undefined;
  const pedir = useCallback(async (gen: string) => {
    if (pidiendo.current) return; pidiendo.current = true; setMal(false);
    try {
      const { mio, suyo, notas } = datos.current, ya = (id: number) => !!mio?.si?.[id] || !!mio?.no?.[id] || vistos.current.has(id) || !!notas?.some(n => n.movieId === id && n.userId === yo.uid);
      let nuevas: Peli[] = [], vueltas = 0, hay = true;
      if (!pag.current && !gen) nuevas = revolver(Object.entries(suyo?.si ?? {}).filter(([id]) => !ya(+id)).map(([id, m]) => ({ id: +id, ...m })).filter(m => m.p)).slice(0, 5);
      while (nuevas.length < 14 && hay && vueltas++ < 6) { const r = await descubrir(gen, ++pag.current); hay = r.hay; nuevas.push(...r.pelis.filter(m => !ya(m.id) && !nuevas.some(x => x.id === m.id))); }
      nuevas.forEach(m => vistos.current.add(m.id)); if (!nuevas.length) setFin(true); setMazo(v => [...v, ...revolver(nuevas)]);
    } catch { setMal(true); } finally { pidiendo.current = false; }
  }, [yo.uid]);
  useEffect(() => { if (!listo) return; pag.current = 0; vistos.current = new Set(); setMazo([]); setFin(false); setUlt(null); pedir(g); }, [listo, g, pedir]);
  useEffect(() => { if (listo && mazo.length && mazo.length < 5 && !fin) pedir(g); }, [mazo.length]); // eslint-disable-line

  function votar(m: Peli, si: boolean) {
    const [p, coinciden] = guardar(m, si); intentar(p); setMazo(v => v.filter(x => x.id !== m.id)); setUlt(m); toque(si ? [10, 30, 12] : 6); suena(si ? "corazon" : "pasa");
    if (coinciden) { setMatch(m); setTimeout(() => fiesta(10), 250); }
    else if (si) { volar(m.p, document.querySelector(pc === "grande" ? ".coinciden ul, .coinciden p" : ".juntos")); if (!yaDijo && pc !== "grande") { yaDijo = true; avisar("Se guardó en tus corazones", { texto: "Ver", hacer: () => (rutaActual() === "match" ? setLista(true) : ir("pelis")) }); } }
  }
  function deshacer() { if (!ult) return; const m = ult; setUlt(null); setMazo(v => [m, ...v]); intentar(olvidar(m.id)); }
  const arriba = mazo.slice(0, 3), voto = (n: 1 | -1) => document.dispatchEvent(new CustomEvent("voto", { detail: n }));
  useTeclas(k => { if (match) { if (k === "Escape" || k === "Enter") setMatch(null); return; } if (k === "ArrowRight") voto(1); else if (k === "ArrowLeft") voto(-1); else if (k === "Backspace") deshacer(); });
  return (
    <main className="match">
      <header><button type="button" className="redondo" onClick={() => atras("pelis")} aria-label="Regresar"><ChevronLeft strokeWidth={2.4} /></button><h1>¿Qué vemos hoy?</h1><button type="button" className="juntos" onClick={() => setLista(true)} aria-label={`Tus corazones: ${mias.length}`}><Corazon /><b key={mias.length}>{mias.length}</b></button></header>
      <div className="fichas corre">{GENEROS.map(([k, n]) => <button key={k} type="button" className="ficha" aria-pressed={g === k} onClick={() => setG(k)}>{n}</button>)}</div>
      <div className="mazo">
        {!listo || (!mazo.length && !mal && !fin) ? <Cargando /> : mal && !mazo.length ? <div className="vacio"><p>No se pudieron traer las películas. Revisa tu internet.</p><button type="button" className="boton suave" onClick={() => pedir(g)}>Reintentar</button></div> : fin && !mazo.length ? <div className="vacio"><p>Ya viste todas las de este tipo. Prueba con otro.</p></div>
          : <AnimatePresence>{arriba.map((m, i) => <Carta key={m.id} m={m} i={i} votar={votar} />).reverse()}</AnimatePresence>}
      </div>
      <div className="botones-m"><button type="button" data-mudo className="no" disabled={!mazo.length} onClick={() => document.dispatchEvent(new CustomEvent("voto", { detail: -1 }))} aria-label="No"><X strokeWidth={2.8} /></button><button type="button" className="otra-vez" disabled={!ult} onClick={deshacer} aria-label="Regresar la última"><Undo2 /></button><button type="button" data-mudo className="si" disabled={!mazo.length} onClick={() => document.dispatchEvent(new CustomEvent("voto", { detail: 1 }))} aria-label="Sí"><Corazon /></button></div>
      {pc === "grande" ? <aside className="coinciden"><h2>Tus corazones{mias.length > 0 && <small>{mias.length}</small>}</h2><Corazones /><p className="tenue chico">También con el teclado: ← es no y → es sí.</p></aside>
        : <Hoja abierta={lista} cerrar={() => setLista(false)} titulo="Tus corazones"><Corazones /></Hoja>}
      <AnimatePresence>{match && (
        <motion.div className="es-match" role="dialog" aria-modal="true" aria-label="Coincidieron" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.div className="m-poster" initial={{ scale: .5, rotate: -14 }} animate={{ scale: 1, rotate: -3 }} transition={{ type: "spring", damping: 12, stiffness: 160 }}><Poster m={match} /></motion.div>
          <div className="m-quienes" aria-hidden="true"><Quien n="Nadia" tam="3.4rem" /><Quien n="Luis" tam="3.4rem" /></div>
          <h2>A los dos les late {match.t}</h2><p>Ya está en su lista de Por ver.</p>
          <button type="button" className="boton" onClick={() => ir("pelis")}>Ver la lista</button><button type="button" className="boton suave" onClick={() => setMatch(null)}>Seguir deslizando</button>
        </motion.div>)}</AnimatePresence>
    </main>
  );
}

function Carta({ m, i, votar }: { m: Peli; i: number; votar: (m: Peli, si: boolean) => void }) {
  const x = useMotionValue(0), y = useMotionValue(0), giro = useTransform(x, [-220, 220], [-15, 15]), si = useTransform(x, [25, 110], [0, 1]), no = useTransform(x, [-110, -25], [1, 0]), [mas, setMas] = useState(false), [d, setD] = useState<Awaited<ReturnType<typeof detalle>> | null>(null), salio = useRef(false);
  const v = useMemo(() => votar, [votar]);
  const irse = (s: 1 | -1, vel = 0) => { if (salio.current) return; salio.current = true; animate(x, s * Math.max(520, innerWidth * 1.3), { type: "spring", velocity: vel, damping: 34, stiffness: 190 }); setTimeout(() => v(m, s > 0), 170); };
  useEffect(() => { if (i) return; const f = (e: Event) => irse((e as CustomEvent).detail); document.addEventListener("voto", f); return () => document.removeEventListener("voto", f); }); // la de arriba
  useEffect(() => { if (i < 2) detalle(m.id).then(setD, () => {}); }, [m.id, i]);
  return (
    <motion.article className="carta-m" style={{ x, y, rotate: giro, zIndex: 9 - i }} initial={{ scale: .88, y: 30, opacity: 0 }} animate={{ scale: 1 - i * .05, y: i * 15, opacity: 1 }} exit={{ opacity: 0, transition: { duration: .12, delay: .1 } }} transition={{ type: "spring", damping: 24, stiffness: 260 }}
      drag={i === 0} dragSnapToOrigin dragElastic={.85} dragMomentum={false} dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }} onDragEnd={(_, k) => { const p = k.offset.x + k.velocity.x * .22; if (Math.abs(p) > 125) irse(p > 0 ? 1 : -1, k.velocity.x); }}
      onTap={() => i === 0 && setMas(z => !z)}>
      <Poster m={m} />
      <motion.span className="sello s" style={{ opacity: si }}>Sí</motion.span><motion.span className="sello n" style={{ opacity: no }}>No</motion.span>
      <div className={`pie-m ${mas ? "mas" : ""}`}><h2>{m.t}</h2><p>{[m.y, d && duracion(d.min), d?.generos.slice(0, 2).join(" y ").toLowerCase()].filter(Boolean).join(", ")}</p>{(m.r || d?.texto) && <p className="sino">{m.r || d?.texto}</p>}</div>
    </motion.article>
  );
}
