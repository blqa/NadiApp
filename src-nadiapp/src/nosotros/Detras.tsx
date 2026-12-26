/* Detrás del código: una compu contenta. Tocas un renglón y en su pantalla se ve lo que hace.
   La carta del final la puede cambiar Luis desde aquí mismo. */
import { useEffect, useMemo, useRef, useState, type FC } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Pencil, Play, Square } from "lucide-react";
import { datos, foto, fotosDe } from "@/contenido";
import { NUESTRO, poner, useDoc } from "@/nube";
import { useYo } from "@/nube/sesion";
import { ir } from "@/ruta";
import { useLinea } from "@/hoy/doradas";
import { useAcompanante } from "@/jugar/cuidar";
import { Mascota } from "@/jugar/Mascota";
import { Cabeza } from "@/piezas/comunes";
import { Hoja } from "@/piezas/Hoja";
import { aParrafos } from "@/piezas/Lector";
import { avisar, intentar } from "@/piezas/avisos";
import { chispasEn, fiesta } from "@/piezas/chispas";
import { diasJuntos, inicio, miles, regreso } from "@/util/fechas";
import { useTeclas } from "@/util/pc";
import { suena } from "@/util/suena";
import { toque } from "@/util/toque";
import "./detras.css";

const CARTA = `Nadia:

Antes de esta página yo no sabía programar. Ni un botón. La empecé para ti, y cada cosa que aquí brilla, brinca o se mueve la aprendí imaginando tu cara al verla.

Claro que hubo ratos en que nada servía y la culpa era de una coma. Pero cuando por fin jalaba, lo primero que pensaba era: esto le va a encantar.

Ahora tiene un marcianito que se avienta por una resbaladilla, una granja, un cielo que cambia con el de verdad y un lugar para todo lo que nos pasa. Y le falta, porque a nosotros también nos falta un montón de cosas por vivir.

Así que esta página nunca se va a terminar. Cada vez que la abras, acuérdate de que alguien la sigue mejorando nomás para verte sonreír.`;

/* ---------- Lo que sale en la pantalla con cada renglón ---------- */
const Conocer: FC = () => {
  const [n, setN] = useState(0);
  useEffect(() => { const t = setInterval(() => setN(x => { const y = Math.min(100, x + 2 + Math.round(Math.random() * 7)); if (y === 100) { clearInterval(t); suena("listo"); } return y; }), 70); return () => clearInterval(t); }, []);
  return <div className="s-conocer"><motion.b animate={n === 100 ? { scale: [1, 1.35, 1], rotate: [0, -8, 0] } : {}}>N</motion.b><i><u style={{ width: n + "%" }} /></i><p>{n < 100 ? `Conociendo a Nadia… ${n}%` : "Listo. Salió mejor que en el instructivo."}</p></div>;
};
const Desde: FC = () => {
  const [, mover] = useState(0); useEffect(() => { const t = setInterval(() => mover(n => n + 1), 1000); return () => clearInterval(t); }, []);
  const d = new Date(), t = diasJuntos().total, r = regreso(), base = d >= r ? r : inicio(), s = Math.floor((+d - +base) / 1000) % 86400, p = (n: number) => String(n).padStart(2, "0");
  return <div className="s-desde"><strong>{miles(t)}</strong><span>días juntos</span><em>{p(Math.floor(s / 3600))}:{p(Math.floor(s / 60) % 60)}:{p(s % 60)}</em></div>;
};
const TeQuiero: FC = () => {
  const [n, setN] = useState(1), [p, setP] = useState({ x: 0, y: 0, veces: 0 });
  useEffect(() => { let id = 0, v = 1; const f = () => { v = Math.min(9e14, v * 1.012 + 1); setN(Math.floor(v)); id = requestAnimationFrame(f); }; id = requestAnimationFrame(f); return () => cancelAnimationFrame(id); }, []);
  const huye = () => { toque(6); suena("salto"); setP(o => ({ x: (Math.random() - .5) * 190, y: (Math.random() - .5) * 26, veces: o.veces + 1 })); };
  return <div className="s-quiero"><span>teQuiero =</span><strong style={{ fontSize: `${Math.min(2.6, 27 / miles(n).length)}rem` }}>{miles(n)}</strong><motion.button type="button" data-mudo animate={{ x: p.x, y: p.y }} transition={{ type: "spring", damping: 13, stiffness: 320 }} onPointerEnter={e => { if (e.pointerType === "mouse") huye(); }} onClick={huye}><Square fill="currentColor" />Detener</motion.button><p>{p.veces > 2 ? "No tiene botón de apagado. Así lo programé." : "\u00a0"}</p></div>;
};
const Carita = ({ c, feliz }: { c: string; feliz?: boolean }) => <svg viewBox="-50 -50 100 100" aria-hidden="true"><circle r="44" fill={c} /><circle cx="-24" cy="8" r="7" fill="#fff" opacity=".3" /><circle cx="24" cy="8" r="7" fill="#fff" opacity=".3" />{feliz ? <path d="M-22 -8Q-15 -18 -8 -8M8 -8Q15 -18 22 -8" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" /> : <><circle cx="-15" cy="-10" r="5" fill="#fff" /><circle cx="15" cy="-10" r="5" fill="#fff" /></>}<path d={feliz ? "M-18 8Q0 34 18 8Z" : "M-10 14Q0 20 10 14"} fill={feliz ? "#fff" : "none"} stroke="#fff" strokeWidth="4.500" strokeLinecap="round" strokeLinejoin="round" /></svg>;
const Derretir: FC = () => {
  const [f, setF] = useState(false), t = useRef(0); useEffect(() => { t.current = window.setTimeout(() => setF(true), 900); return () => clearTimeout(t.current); }, []);
  const sonrie = () => { clearTimeout(t.current); toque(10); suena("corazon"); setF(false); t.current = window.setTimeout(() => setF(true), 120); };
  return <div className="s-derrite"><button type="button" data-mudo onClick={sonrie} aria-label="Que sonría Nadia"><motion.span animate={f ? { scale: [1, 1.12, 1] } : { scale: 1 }}><Carita c="#c2255c" feliz={f} /></motion.span></button><span className={f ? "luis se-derrite" : "luis"}><Carita c="#6c50c0" feliz={f} /><i /><i /><i /></span><p>{f ? "Luis se derritió otra vez." : "Esperando una sonrisa…"}</p></div>;
};
const Colgar: FC = () => {
  const { puntos } = useLinea(), l = useMemo(() => puntos.map(p => ({ k: p.clave, t: p.titulo, u: p.rec?.minis?.[0] ?? (p.hito && fotosDe(p.hito)[0] ? foto(fotosDe(p.hito)[0]) : "") })).filter(x => x.u).sort(() => Math.random() - .5).slice(0, 5), [puntos.length]); // eslint-disable-line
  return <div className="s-fotos"><i className="hilo-f" />{l.map((x, i) => <motion.button key={x.k} type="button" onClick={() => ir("historia/" + x.k)} aria-label={x.t} initial={{ y: -190, rotate: 0 }} animate={{ y: 0, rotate: [0, 9, -6, (i % 2 ? 1 : -1) * 3] }} transition={{ delay: i * .28, duration: .8, ease: "easeOut" }} onAnimationStart={() => { if (i < 3) suena("pagina"); }}><img src={x.u} alt="" /></motion.button>)}</div>;
};
const Abrazo: FC = () => {
  const [n, setN] = useState(0), aprieta = useRef(false), v = useRef(0), ref = useRef<HTMLButtonElement>(null);
  useEffect(() => { let id = 0; const f = () => { v.current = Math.max(0, Math.min(1, v.current + (aprieta.current ? .014 : -.03))); setN(v.current); id = requestAnimationFrame(f); }; id = requestAnimationFrame(f); return () => cancelAnimationFrame(id); }, []);
  const suelta = () => { if (!aprieta.current) return; aprieta.current = false; if (v.current > .55) { toque([12, 40, 24]); suena("corazon"); chispasEn(ref.current, { cuantas: 26 }); } };
  return <button ref={ref} type="button" className="s-abrazo" data-mudo onContextMenu={e => e.preventDefault()} onPointerDown={() => { aprieta.current = true; toque(5); }} onPointerUp={suelta} onPointerLeave={suelta} onPointerCancel={suelta} onKeyDown={e => { if (e.key === " " || e.key === "Enter") aprieta.current = true; }} onKeyUp={suelta}>
    <span className="los-dos" style={{ ["--n" as any]: n }}><i><Carita c="#c2255c" feliz={n > .4} /></i><i><Carita c="#6c50c0" feliz={n > .4} /></i></span><p>{n > .97 ? "Ya, ya. No respiro." : n > .4 ? "Más fuerte…" : "Mantén apretado para abrazar"}</p></button>;
};
const Bailar: FC = () => {
  const h = useAcompanante(); useEffect(() => { const t = [0, 260, 520, 900, 1160, 1420].map((ms, i) => setTimeout(() => suena("flor", i * 2), ms)); return () => t.forEach(clearTimeout); }, []);
  return <div className="s-baila"><i className="luz-1" /><i className="luz-2" /><button type="button" data-mudo onClick={e => { suena("marcianito"); chispasEn(e.currentTarget, { cuantas: 14, formas: ["estrella", "corazon"] }); }} aria-label="Celebrarle"><Mascota h={h} modo="feliz" /></button>{["♪", "♫", "♪", "♫"].map((x, i) => <b key={i} style={{ left: `${14 + i * 22}%`, animationDelay: `${i * .35}s` }}>{x}</b>)}</div>;
};
const Errores: FC = () => {
  const l: [boolean, string][] = [[true, "Se acuerda de tu cumpleaños"], [true, "Le gustas recién despierta"], [true, "Le gustas de malas"], [false, "Se te queda viendo como menso"]];
  useEffect(() => { const t = l.map((_, i) => setTimeout(() => suena(l[i][0] ? "elige" : "error"), 300 + i * 420)); return () => t.forEach(clearTimeout); }, []); // eslint-disable-line
  return <div className="s-errores"><ul>{l.map(([si, t], i) => <motion.li key={t} className={si ? "" : "mal"} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: .3 + i * .42 }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={si ? "M5 13L10 18L19 7" : "M7 7L17 17M17 7L7 17"} fill="none" stroke="currentColor" strokeWidth="3.500" strokeLinecap="round" strokeLinejoin="round" /></svg>{t}</motion.li>)}</ul><motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.2 }}>1 error. No se va a corregir.</motion.p></div>;
};
const Sigue: FC = () => {
  const s = useDoc<any>("compartido/suenos").valor, l = useMemo(() => [...datos().suenos.filter(x => !(s?.marcas?.[x.texto] ?? x.hecho)).map(x => x.texto), ...((s?.extra ?? []) as string[]).filter(x => !s?.marcas?.[x])].sort(() => Math.random() - .5), [s]), [i, setI] = useState(0);
  useEffect(() => { const t = setInterval(() => setI(x => x + 1), 2600); return () => clearInterval(t); }, []);
  return <button type="button" className="s-sigue" onClick={() => ir("suenos")}><span>Lo que sigue</span><AnimatePresence mode="wait"><motion.strong key={i} initial={{ y: 22, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -22, opacity: 0 }}>{l.length ? l[i % l.length] : "Inventarse otro sueño"}</motion.strong></AnimatePresence><small>Ver los sueños de los dos</small></button>;
};

const claro = (n: string) => n.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "") || "marcianito";
/** Le pone sus colores al código */
const Pinta = ({ t }: { t: string }) => <>{t.split(/("[^"]*"|\b(?:const|await|while|if|true|Infinity)\b|\w+(?=\())/).map((x, i) => <span key={i} className={/^"/.test(x) ? "c-t" : /^(const|await|while|if|true|Infinity)$/.test(x) ? "c-p" : i % 2 ? "c-f" : undefined}>{x}</span>)}</>;

export default function Detras() {
  const yo = useYo(), h = useAcompanante(), d = useDoc<{ t: string }>(`${NUESTRO}/textos/detras`).valor, [va, setVa] = useState(-1), [vez, setVez] = useState(0), [vistos, setVistos] = useState<number[]>([]), [todo, setTodo] = useState(false), [edita, setEdita] = useState(false), [t, setT] = useState(""), [mira, setMira] = useState(false);
  const pasos = useMemo<[string, FC, string][]>(() => [["const nadia = await conocer();", Conocer, "#ffd1e0"], ['juntos.desde("11/06/2025");', Desde, "#ffe08a"], ["while (true) teQuiero++;", TeQuiero, "#c9f2dd"], ["if (sonries) luis.derretir();", Derretir, "#fff3dc"], ["fotos.forEach(colgar);", Colgar, "#bfe3fb"], ["abrazo.apretar(Infinity);", Abrazo, "#ffd9c7"], [`${claro(h?.nombre ?? "")}.bailar();`, Bailar, "#2a2068"], ["buscarErrores();", Errores, "#e2d9fa"], ["suenos.siguiente();", Sigue, "#c9f2dd"]], [h?.nombre]);
  function corre(i: number, solo = true) {
    if (solo) setTodo(false); toque(8); suena("tic"); setVa(i); setVez(v => v + 1);
    setVistos(v => { if (v.includes(i)) return v; const n = [...v, i]; if (n.length === pasos.length) setTimeout(() => { fiesta(8); suena("fiesta"); avisar("Corriste todo el programa. Resultado: te quiere"); }, 2600); return n; });
  }
  useEffect(() => { if (!todo) return; const x = setTimeout(() => { if (va + 1 < pasos.length) corre(va + 1, false); else { setTodo(false); } }, va < 0 ? 0 : 4300); return () => clearTimeout(x); }, [todo, va]); // eslint-disable-line
  useEffect(() => { const x = setInterval(() => setMira(v => !v), 2300); return () => clearInterval(x); }, []);
  useTeclas(k => { if (k === "ArrowDown" || k === "ArrowUp") corre((va + (k === "ArrowDown" ? 1 : pasos.length - 1) + pasos.length) % pasos.length); });
  const Sale = va >= 0 ? pasos[va][1] : null, carta = d?.t || CARTA;
  return (
    <main className="pagina detras">
      <Cabeza casa="codigo" derecha={yo.esLuis ? <button type="button" className="redondo" onClick={() => { setT(carta); setEdita(true); }} aria-label="Cambiar la carta"><Pencil /></button> : undefined} />
      <h1 className="titulo">Detrás del código</h1>
      <p className="entrada">Así funciona esta página por dentro. Toca un renglón.</p>
      <div className="programa">
        <div className="compu" data-corre={va >= 0 || undefined}>
          <span className="pantalla" style={{ background: va >= 0 ? pasos[va][2] : "#2a2068" }}>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span key={va + "-" + vez} className="sale" initial={{ opacity: 0, scale: .94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: .2 }}>
                {Sale ? <Sale /> : <svg className="su-cara-c" viewBox="0 0 200 130" aria-hidden="true"><g fill="#ffe08a"><g className="ojitos"><rect x="58" y="34" width="16" height="30" rx="8" /><rect x="126" y="34" width="16" height="30" rx="8" /></g><path d={mira ? "M72 82Q100 112 128 82" : "M78 84Q100 102 122 84"} fill="none" stroke="#ffe08a" strokeWidth="8" strokeLinecap="round" /></g><circle cx="46" cy="78" r="9" fill="#ff7da9" opacity=".8" /><circle cx="154" cy="78" r="9" fill="#ff7da9" opacity=".8" /></svg>}
              </motion.span>
            </AnimatePresence>
          </span>
          <span className="barbilla" aria-hidden="true"><i /><i /><svg viewBox="0 0 24 24"><path d="M12 20.600S3.400 15.600 2.300 9.900C1.600 6.300 4 3.700 7 3.700c2 0 3.800 1.100 5 3 1.200-1.900 3-3 5-3 3 0 5.400 2.600 4.700 6.200C20.600 15.600 12 20.600 12 20.600Z" /></svg><b /></span>
          <span className="pata" aria-hidden="true" />
        </div>
        <div className="codigo-d">
          <ol>{pasos.map(([c], i) => <li key={i}><button type="button" data-mudo aria-current={va === i || undefined} className={vistos.includes(i) ? "visto" : ""} onClick={() => corre(i)}><i>{i + 1}</i><code><Pinta t={c} /></code><Play fill="currentColor" aria-hidden="true" /></button></li>)}</ol>
          <button type="button" className="boton ancho" onClick={() => { if (todo) setTodo(false); else { setVa(-1); setTodo(true); } }}>{todo ? <Square fill="currentColor" /> : <Play fill="currentColor" />}{todo ? "Parar" : "Correr todo"}</button>
        </div>
      </div>
      <article className="carta-d"><div dangerouslySetInnerHTML={{ __html: aParrafos(carta) }} /><p className="firma-d">Luis</p></article>
      <Hoja abierta={edita} cerrar={() => setEdita(false)} titulo="Tu carta" clase="ancha"><textarea className="caja carta" style={{ minHeight: "19rem" }} value={t} onChange={e => setT(e.target.value)} maxLength={6000} aria-label="Tu carta" /><div style={{ display: "grid", gap: ".6rem", marginTop: "1rem" }}><button type="button" className="boton ancho" disabled={!t.trim()} onClick={() => { intentar(poner(`${NUESTRO}/textos/detras`, { t: t.trim() }), "Carta guardada"); setEdita(false); }}>Guardar</button></div></Hoja>
    </main>
  );
}
