/* El año en historias: se pasan solas, tocando a los lados o dejando apretado para pausar.
   2025 sale del Rewind; los demás años se cuentan solos con lo que hay en la app. */
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { foto, fotosDe } from "@/contenido";
import { NUESTRO, useCol, useDoc } from "@/nube";
import { useYo } from "@/nube/sesion";
import { atras } from "@/ruta";
import { LUGARES, linea, type Recuerdo } from "@/hoy/doradas";
import { useRespuestas } from "@/hoy/pregunta";
import { animo, Cara } from "@/corazon/caras";
import type { DiaAnimo } from "@/corazon/PonerAnimo";
import { msDe, useNotas } from "@/corazon/novedades";
import { fiesta } from "@/piezas/chispas";
import { Corazon } from "@/piezas/comunes";
import { barraDeColor } from "@/tema";
import { hoy0, masDias, miles, numeroDeDia } from "@/util/fechas";
import { semilla } from "@/util/azar";
import { usePC } from "@/util/pc";
import { suena } from "@/util/suena";
import "./resumen.css";

interface Hoja { fondo: string; tinta?: string; dice: ReactNode; n?: number; u?: string; abajo?: ReactNode; adorno?: ReactNode }
const C = { b: "#c2255c", j: "#5a3fb0", o: "#ffb62e", n: "#1a1547", v: "#17684a", a: "#1f66b0", r: "#f7c4d6" };
/** Cuenta desde cero hasta n */
function Sube({ n }: { n: number }) {
  const [v, setV] = useState(0);
  useEffect(() => { let id = 0, t0 = 0; const f = (t: number) => { t0 ||= t; const q = Math.min(1, (t - t0) / 1100); setV(Math.round(n * (1 - Math.pow(1 - q, 4)))); if (q < 1) id = requestAnimationFrame(f); }; id = requestAnimationFrame(f); return () => cancelAnimationFrame(id); }, [n]);
  return <b className={`numerote${n >= 10000 ? " de-cinco" : n >= 1000 ? " de-cuatro" : ""}`}>{miles(v)}</b>;
}
const Fotos = ({ l }: { l: string[] }) => <div className="monton">{l.slice(0, 7).map((u, i) => <motion.img key={u.slice(-40) + i} src={u} alt="" initial={{ y: 420, rotate: 40 * (i % 2 ? 1 : -1), opacity: 0 }} animate={{ y: 0, rotate: (semilla(i + 3) - .5) * 22, x: `${(semilla(i + 9) - .5) * 40}%`, opacity: 1 }} transition={{ delay: .25 + i * .32, type: "spring", damping: 15, stiffness: 120 }} style={{ top: `${(semilla(i + 21)) * 22}%` }} />)}</div>;

function use2025(): Hoja[] {
  return [
    { fondo: C.n, tinta: "#ffd98a", dice: "Su primer año", n: 2025, abajo: "contado en mensajes" },
    { fondo: C.b, dice: "Se escribieron", n: 44725, u: "mensajes", abajo: "Son unos 140 al día." },
    { fondo: C.o, tinta: "#3a2400", dice: "Hablaron", n: 319, u: "días seguidos", abajo: "Sin saltarse ni uno." },
    { fondo: C.j, dice: "Su día más platicador fue el 29 de septiembre", n: 427, u: "mensajes", abajo: "El día del esguince. Luis no soltó el teléfono." },
    { fondo: C.n, dice: "Su hora favorita", abajo: "De 11 a 12 de la noche. Los sábados, más.", adorno: <svg className="lunota" viewBox="0 0 200 200"><path d="M128 22A84 84 0 1 0 178 146A94 94 0 0 1 128 22Z" fill="#ffe7a0" />{[[150, 60, 9], [172, 96, 6], [140, 104, 5]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r / 2} fill="#fff" />)}</svg> },
    { fondo: C.v, dice: "Quién dijo más “te extraño”", abajo: <><span className="versus"><i>Luis</i><b>173</b></span><span className="versus"><i>Nadia</i><b>25</b></span></> },
    { fondo: C.r, tinta: "#7a1240", dice: "“Te amo” en septiembre", n: 209, u: "veces", abajo: "El primero fue el 7 de junio." },
    { fondo: C.a, dice: "Nadia mandó más audios y más preguntas", abajo: <><span className="versus"><i>Preguntas</i><b>2,609</b></span><span className="versus"><i>Audios</i><b>1,246</b></span></> },
    { fondo: C.b, dice: "Y todo empezó con un", abajo: <strong className="frasota">“¡Holaa! Soy Nadia :)”</strong> },
  ];
}
function useAno(a: number): Hoja[] | null {
  const yo = useYo(), recs = useCol<Recuerdo>(`${NUESTRO}/recuerdos`).valor, notas = useNotas().valor, rs = useRespuestas().valor, an = useCol<DiaAnimo>(`${NUESTRO}/animo`).valor, pi = useCol<any>("pienso").valor, pelis = useCol<any>("artifacts/nadiapp-b44ae/public/data/community_ratings").valor, gr = useDoc<any>("granjita/estado").valor, lug = useDoc<any>(LUGARES).valor;
  return useMemo(() => {
    if (!recs || !notas || !rs || !an || !pi || !pelis) return null;
    const ini = new Date(a, 0, 1), fin = new Date(Math.min(+new Date(a, 11, 31), +hoy0())), del = (t: any) => new Date(msDe(t) || 0).getFullYear() === a;
    let dias = 0; for (let d = ini; d <= fin; d = masDias(d, 1)) if (numeroDeDia(d) != null) dias++;
    const ps = linea(recs, lug).filter(p => p.d.getFullYear() === a && !p.hito?.pausa), fs = ps.flatMap(p => (p.rec ? (p.rec.minis ?? []).slice(0, 1) : fotosDe(p.hito!).slice(0, 1).map(u => foto(u)))).reverse(), lugares = [...new Set(ps.map(p => p.lugar?.nombre).filter(Boolean))] as string[];
    const nn = notas.filter(n => del(n.creado)), par = new Map<string, number>(); rs.filter(r => r.dia.startsWith(String(a))).forEach(r => par.set(r.dia, (par.get(r.dia) ?? 0) + 1)); const juntas = [...par.values()].filter(x => x > 1).length;
    const top = (q: "Nadia" | "Luis") => { const c: Record<string, number> = {}; an.filter(x => x.id.startsWith(String(a))).forEach(x => { const m = x[q]?.a; if (m) c[m] = (c[m] ?? 0) + 1; }); return Object.entries(c).sort((x, y) => y[1] - x[1])[0]; };
    const tn = top("Nadia"), tl = top("Luis"), pp = pelis.filter(p => del(p.timestamp)), cinco = pp.filter(p => p.rating === 5), pt = pi.reduce((s: number, p: any) => s + (p.n ?? 0), 0);
    const r: Hoja[] = [{ fondo: C.n, tinta: "#ffd98a", dice: a === new Date().getFullYear() ? "Esto llevan de" : "Así fue su", n: a }];
    if (dias) r.push({ fondo: C.b, dice: "Estuvieron juntos", n: dias, u: dias === 1 ? "día" : "días", abajo: a === 2026 ? "Con todo y la pausa. Y volvieron." : undefined });
    if (fs.length > 2) r.push({ fondo: C.r, tinta: "#7a1240", dice: `Guardaron ${ps.length} momentos`, adorno: <Fotos l={fs} /> });
    if (lugares.length > 1) r.push({ fondo: C.v, dice: "Anduvieron por", abajo: <ul className="por">{lugares.slice(0, 7).map((l, i) => <motion.li key={l} initial={{ x: -40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: .3 + i * .2 }}>{l.split(",")[0]}</motion.li>)}</ul> });
    if (a === 2026) r.push({ fondo: C.o, tinta: "#3a2400", dice: "Su récord: 9 de febrero", n: 440, u: "mensajes", abajo: "En un solo día." });
    if (tn || tl) r.push({ fondo: C.a, dice: "Casi siempre andaban", abajo: <div className="andaban">{tn && <span><Cara a={tn[0]} tam="6rem" /><i>Nadia, {animo(tn[0])?.nombre(true).toLowerCase()}</i></span>}{tl && <span><Cara a={tl[0]} tam="6rem" /><i>Luis, {animo(tl[0])?.nombre(false).toLowerCase()}</i></span>}</div> });
    if (pt > 5) r.push({ fondo: C.j, dice: "Se han dicho “pienso en ti”", n: pt, u: "veces", adorno: <span className="late"><Corazon /></span> });
    if (nn.length > 1) r.push({ fondo: C.r, tinta: "#7a1240", dice: "En el buzón dejaron", n: nn.length, u: "notitas", abajo: (() => { const t = nn.filter(n => n.uid === yo.uid).length; return `${t} ${t === 1 ? "tuya" : "tuyas"} y ${nn.length - t} de ${yo.otro}.`; })() });
    if (juntas) r.push({ fondo: C.v, dice: "Contestaron los dos", n: juntas, u: juntas === 1 ? "pregunta" : "preguntas" });
    if (pp.length > 1) r.push({ fondo: C.n, dice: "Calificaron", n: pp.length, u: "películas", abajo: cinco.length ? `Con cinco estrellas: ${[...new Set(cinco.map(p => p.title))].slice(0, 3).join(", ")}.` : undefined });
    if (gr && a >= 2026) { const c = Object.values(gr.herbario ?? {}).reduce((s: number, x: any) => s + (x.normal ?? 0) + (x.dorada ?? 0), 0) as number; if (c > 4) r.push({ fondo: C.o, tinta: "#3a2400", dice: "En la granjita cosecharon", n: c, u: "plantas" }); }
    r.push({ fondo: C.b, dice: a === new Date().getFullYear() ? "Y lo que falta" : "Y siguen", abajo: <strong className="frasota">Gracias por este año, {yo.nombre}.</strong>, adorno: <span className="late"><Corazon /></span> });
    return r;
  }, [a, recs, notas, rs, an, pi, pelis, gr, lug, yo]);
}

export default function Resumen({ partes }: { partes: string[] }) {
  const a = Number(partes[0]) || new Date().getFullYear(), v = use2025(), o = useAno(a), hs = a === 2025 ? v : o, fijas = useRef<Hoja[] | null>(null);
  if (hs && (!fijas.current || fijas.current.length === 0)) fijas.current = hs; // que no cambien mientras las ves
  const l = fijas.current, [i, setI] = useState(0), [pausa, setPausa] = useState(false), t0 = useRef(0), DURA = 5200, h = l?.[i], pc = usePC();
  const paso = (d: number) => { if (!l) return; const n = i + d; if (n < 0) return; if (n >= l.length) return atras("nosotros"); suena("pagina"); setI(n); if (n === l.length - 1) setTimeout(() => fiesta(7), 500); };
  const pasoR = useRef(paso); pasoR.current = paso;
  useEffect(() => { if (!l || pausa) return; const t = setTimeout(() => { if (i < l.length - 1) pasoR.current(1); }, i === 0 ? 3600 : DURA); return () => clearTimeout(t); }, [i, !!l, pausa]); // eslint-disable-line
  useEffect(() => { if (h) barraDeColor(h.fondo); }, [h]);
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === "ArrowRight") pasoR.current(1); if (e.key === "ArrowLeft") pasoR.current(-1); if (e.key === "Escape") atras("nosotros"); }; addEventListener("keydown", k); return () => removeEventListener("keydown", k); }, []);
  return (
    <main className="resumen" style={{ background: h?.fondo ?? C.n, color: h?.tinta ?? "#fff" }}
      onPointerDown={e => { if ((e.target as HTMLElement).closest("button")) return; t0.current = performance.now(); setPausa(true); }}
      onPointerUp={e => { if (!t0.current) return; const largo = performance.now() - t0.current > 280; t0.current = 0; setPausa(false); if (!largo) paso(e.clientX < innerWidth * .3 ? -1 : 1); }} onPointerCancel={() => { t0.current = 0; setPausa(false); }}>
      <div className="rayitas" aria-hidden="true">{(l ?? []).map((_, k) => <i key={k}><b className={k < i ? "llena" : k === i ? "corre-raya" : ""} style={k === i ? { animationDuration: `${i === 0 ? 3600 : DURA}ms`, animationPlayState: pausa ? "paused" : "running" } : undefined} /></i>)}</div>
      <button type="button" className="redondo" onClick={() => atras("nosotros")} aria-label="Cerrar"><X /></button>
      {pc && l && <><button type="button" className="redondo va-atras" disabled={i === 0} onClick={() => paso(-1)} aria-label="Anterior"><ChevronLeft /></button><button type="button" className="redondo va-sig" onClick={() => paso(1)} aria-label="Siguiente"><ChevronRight /></button></>}
      <AnimatePresence mode="popLayout" initial={false}>
        {h && <motion.section key={i} aria-live="polite" initial={{ opacity: 0, y: 46 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -40 }} transition={{ duration: .38, ease: [.2, .8, .2, 1] }}>
          <h1>{h.dice}</h1>{h.n != null && (h.n === a ? <b className="numerote">{a}</b> : <Sube n={h.n} />)}{h.u && <h2>{h.u}</h2>}{h.adorno}{h.abajo && <div className="abajo">{h.abajo}</div>}
        </motion.section>}
      </AnimatePresence>
    </main>
  );
}
