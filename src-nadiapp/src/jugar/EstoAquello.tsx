import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Dices, Mail, RefreshCw } from "lucide-react";
import { ahora, agregar } from "@/nube";
import { ir } from "@/ruta";
import { Cabeza, Cargando, Quien } from "@/piezas/comunes";
import { avisar, intentar } from "@/piezas/avisos";
import { chispas, chispasEn } from "@/piezas/chispas";
import { toque } from "@/util/toque";
import { suena } from "@/util/suena";
import { revolver } from "@/util/azar";
import { deId, fechaLarga } from "@/util/fechas";
import { usePC, useTeclas } from "@/util/pc";
import { alReves, BANCO, cruzada, dicho, iguales, lados, pregunta, TEMAS, type Tema } from "./esto/preguntas";
import { coinciden, diaPerfecto, frase, guardarAdivina, guardarEsto, guardarMoneda, juntosDe, POR_DIA, useCuentas, useEsto } from "./esto/datos";
import "./esto.css";
import { contarle } from "@/avisos/cartero";

type E = ReturnType<typeof useEsto>;
export default function EstoAquello({ partes }: { partes: string[] }) {
  const e = useEsto(), [a, b] = partes;
  if (!e.listo) return <main className="pagina"><Cabeza casa="jugar" /><Cargando /></main>;
  if (a === "hoy") return <DeHoy e={e} />;
  if (a === "dia" && e.dias[b]) return <main className="pagina esto-dia"><Cabeza casa="esto" honda /><DelDia e={e} dia={b} /></main>;
  if (a === "adivina") return <Adivina e={e} />;
  if (a === "resumen") return <Resumen e={e} />;
  if (a === "libre" || (a === "tema" && TEMAS[b as Tema])) return <Libre key={b} e={e} tema={a === "tema" ? (b as Tema) : undefined} />;
  return <Casa e={e} />;
}

/* ---------- La entrada ---------- */
function Casa({ e }: { e: E }) {
  const { yo, m, s, deHoy, hoy, dias } = e, c = useCuentas(m, s), q = deHoy?.q ?? [], mias = q.filter(i => m[i] != null).length, suyas = q.filter(i => s[i] != null).length, igual = coinciden(q, m, s).length, acabe = q.length > 0 && mias === q.length, faltan = BANCO.length - Object.keys(m).length;
  const antes = Object.keys(dias).filter(k => /^\d{4}-/.test(k) && k < hoy && juntosDe(dias[k].q, m, s).length).sort().reverse(), p = q.find(i => m[i] == null) ?? q[0], [l0, l1] = p != null ? lados(p, yo.otro) : ["", ""], [mas, setMas] = useState(5);
  return (
    <main className="pagina esto-casa">
      <Cabeza casa="jugar" /><h1 className="titulo">¿Esto o aquello?</h1>
      {q.length > 0 ? <button type="button" className="e-hoy" onClick={() => ir(acabe ? "esto/dia/" + hoy : "esto/hoy")}>
        {acabe ? <span className="e-hoy-fin"><Venn p={suyas === q.length ? igual / q.length : 0} chico /><strong>{suyas === q.length ? `${igual} de ${q.length} iguales` : "Las tuyas ya están"}</strong></span> : <span className="e-mitades"><i>{pregunta(p!) || l0}</i><i>{pregunta(p!) ? `¿${yo.nombre} o ${yo.otro}?` : l1}</i><b>o</b></span>}
        <span className="e-hoy-pie"><span><b>Las {q.length} de hoy</b><small>{acabe ? (suyas === q.length ? "Ver su resumen de hoy" : suyas ? `${yo.otro} lleva ${suyas}` : `Falta que conteste ${yo.otro}`) : mias ? `Te faltan ${q.length - mias}` : suyas === q.length ? `${yo.otro} ya contestó. Te toca` : "Las mismas para los dos"}</small></span><span className="e-puntos" aria-hidden="true">{q.map(i => <i key={i} className={m[i] != null && s[i] != null ? (iguales(i, m[i], s[i]) ? "si" : "no") : m[i] != null ? "yo" : ""} />)}</span></span>
      </button> : <div className="papel e-fin"><h2>{faltan ? "Preparando las de hoy…" : `¡Contestaron las ${BANCO.length}!`}</h2></div>}

      <button type="button" className="e-resumen" onClick={() => ir("esto/resumen")}><Venn p={c.p} chico vacio={!c.jun.length} /><span><strong>{c.jun.length ? frase(c.p) : "Su resumen"}</strong><small>{c.jun.length ? `Coinciden en ${c.si.length} de ${c.jun.length}. Mira su día perfecto` : "Contesten unas cuantas los dos y aquí sale qué tan iguales son"}</small></span></button>

      <button type="button" className="e-adivina" onClick={() => ir("esto/adivina")}><Quien n={yo.otro} tam="3.400rem" /><span><strong>¿Qué tanto conoces a {yo.otro}?</strong><small>Adivina qué eligió antes de contestar tú</small></span></button>

      <section className="seccion"><h2>Jugar por tema</h2><div className="e-temas">
        <button type="button" className="todas" onClick={() => ir("esto/libre")}><Dices /><b>Revueltas</b><small>{faltan ? `Te faltan ${faltan} de ${BANCO.length}` : "¡Las contestaste todas!"}</small></button>
        {(Object.keys(TEMAS) as Tema[]).map(t => { const l = BANCO.map((_, i) => i).filter(i => BANCO[i].t === t), ya = l.filter(i => m[i] != null).length; return <button key={t} type="button" onClick={() => ir("esto/tema/" + t)}><b>{TEMAS[t].n}</b><i style={{ ["--p" as any]: ya / l.length }} /><small>{ya === l.length ? "Completo" : `${ya} de ${l.length}`}</small></button>; })}
      </div></section>
      {antes.length > 0 && <section className="seccion"><h2>Los días de antes</h2><div className="lista">{antes.slice(0, mas).map(k => { const j = juntosDe(dias[k].q, m, s), g = coinciden(dias[k].q, m, s).length; return <button key={k} type="button" className="fila" onClick={() => ir("esto/dia/" + k)}><span className="medio"><b>{fechaLarga(deId(k))}</b><small>{frase(g / j.length)}</small></span><span className="e-cuenta">{g}/{j.length}</span></button>; })}</div>{antes.length > mas && <button type="button" className="boton suave ancho" style={{ marginTop: ".8rem" }} onClick={() => setMas(x => x + 15)}>Ver más</button>}</section>}
    </main>
  );
}

/* ---------- Una pregunta en grande: media pantalla para cada cosa ---------- */
function Partida({ e, i, titulo, cuenta, elegido, suyo, dice, elegir }: { e: E; i: number; titulo: string; cuenta?: string; elegido: number | null; suyo: number | null; dice: string; elegir: (v: number, x: number, y: number) => void }) {
  const pc = usePC(), t = lados(i, e.yo.otro), q = pregunta(i);
  useTeclas(k => { const v = k === "ArrowLeft" ? 0 : k === "ArrowRight" ? 1 : -1, b = v < 0 ? null : document.querySelectorAll<HTMLElement>(".partida:last-of-type .lado")[v]; if (!b) return; const r = b.getBoundingClientRect(); elegir(v, r.left + r.width / 2, r.top + r.height / 2); });
  return (
    <main className="esto">
      <div className="encabeza"><Cabeza casa="esto" centro={<h1>{q || titulo}</h1>} derecha={cuenta && <span className="e-cuantas">{cuenta}</span>} /></div>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div key={i + titulo} className="partida" initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }} transition={{ type: "spring", damping: 30, stiffness: 260 }}>
          {t.map((x, v) => <button key={x} type="button" data-mudo className={`lado${elegido === v ? " mio" : elegido != null ? " no" : ""}`} onClick={ev => elegir(v, ev.clientX, ev.clientY)}><strong className={x.length > 22 ? "largo" : ""}>{x}</strong><span className="quien-eligio">{elegido === v && <motion.i initial={{ scale: 0 }} animate={{ scale: 1 }}><Quien n={e.yo.nombre} tam="3rem" /></motion.i>}{suyo === v && <motion.i initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: .3, type: "spring", damping: 12 }}><Quien n={e.yo.otro} tam="3rem" /></motion.i>}</span></button>)}
          {pc && <><kbd className="tecla-i" aria-hidden="true">←</kbd><kbd className="tecla-d" aria-hidden="true">→</kbd></>}
          <b className="o">{dice}</b>
        </motion.div>
      </AnimatePresence>
    </main>
  );
}
/** Va pasando una lista de preguntas. Si el otro ya contestó, se ve qué eligió */
function Jugada({ e, cola, titulo, alFin }: { e: E; cola: number[]; titulo: string; alFin: () => void }) {
  const [k, setK] = useState(0), [v, setV] = useState<number | null>(null), i = cola[k], t = useRef(0); useEffect(() => () => clearTimeout(t.current), []);
  function elegir(x: number, px: number, py: number) {
    if (v != null) return; setV(x); const s = e.s[i], c = s != null && iguales(i, x, s); toque(c ? [10, 40, 16] : 8); suena(c ? "listo" : "elige"); if (c) chispas(px, py, { cuantas: 24, arriba: false }); intentar(guardarEsto(e.yo.nombre, i, x));
    t.current = window.setTimeout(() => { setV(null); if (k + 1 >= cola.length) alFin(); else setK(k + 1); }, s == null ? 620 : 1500);
  }
  const s = v != null ? e.s[i] ?? null : null;
  return <Partida e={e} i={i} titulo={titulo} cuenta={`${k + 1} de ${cola.length}`} elegido={v} suyo={s == null ? null : lado(i, s)} dice={s != null ? (iguales(i, v!, s) ? "¡Igual!" : "Uy") : "o"} elegir={elegir} />;
}
function DeHoy({ e }: { e: E }) {
  const [cola] = useState(() => (e.deHoy?.q ?? []).filter(i => e.m[i] == null)), fin = () => ir("esto/dia/" + e.hoy, { reemplazar: true });
  useEffect(() => { if (!cola.length) ir(e.deHoy ? "esto/dia/" + e.hoy : "esto", { reemplazar: true, paso: "nada" }); }, []); // eslint-disable-line
  return cola.length ? <Jugada e={e} cola={cola} titulo="Las de hoy" alFin={() => { suena("fiesta"); contarle("esto", { listos: (e.deHoy?.q ?? []).every(i => e.s[i] != null) }); fin(); }} /> : <Cargando />;
}
function Libre({ e, tema }: { e: E; tema?: Tema }) {
  const nueva = () => { const hoy = new Set(e.deHoy?.q ?? []), l = BANCO.map((_, i) => i).filter(i => e.m[i] == null && !hoy.has(i) && (!tema || BANCO[i].t === tema)); return revolver(l).sort((a, b) => +(e.s[b] != null) - +(e.s[a] != null)).slice(0, POR_DIA); };
  const [cola, setCola] = useState(nueva), [fin, setFin] = useState(!cola.length), t = tema ? TEMAS[tema].n : "Revueltas";
  if (!fin) return <Jugada key={cola[0]} e={e} cola={cola} titulo={t} alFin={() => { suena("listo"); setFin(true); }} />;
  const g = coinciden(cola, e.m, e.s).length, j = juntosDe(cola, e.m, e.s).length, sig = nueva();
  return <main className="pagina esto-dia"><Cabeza casa="esto" honda /><h1 className="titulo">{t}</h1>{cola.length ? <><p className="entrada">{j ? `Coincidieron en ${g} de ${j}.` : `Guardadas. Cuando ${e.yo.otro} las conteste, ven en cuáles coinciden.`}</p><Lista e={e} l={cola} /></> : <p className="entrada">Ya contestaste todas las de este tema.</p>}<div className="e-botones">{sig.length > 0 && <button type="button" className="boton ancho" onClick={() => { setCola(sig); setFin(false); }}>Otras {sig.length}</button>}<button type="button" className="boton suave ancho" onClick={() => ir("esto")}>Ver los temas</button></div></main>;
}

/* ---------- Adivina qué eligió ---------- */
function Adivina({ e }: { e: E }) {
  const { yo, m, s, adivMia, adivSuya } = e, arma = () => revolver(BANCO.map((_, i) => i).filter(i => s[i] != null && m[i] == null)).slice(0, 8), [cola, setCola] = useState(arma), [k, setK] = useState(0), [paso, setPaso] = useState<"el" | "yo">("el"), [v, setV] = useState<number | null>(null), [bien, setBien] = useState(0), t = useRef(0); useEffect(() => () => clearTimeout(t.current), []);
  const i = cola[k], total = Object.keys(adivMia).filter(x => s[x] != null), ac = total.filter(x => adivMia[x] === s[x]).length, tSuya = Object.keys(adivSuya).filter(x => m[x] != null), acS = tSuya.filter(x => adivSuya[x] === m[x]).length;
  function elegir(x: number, px: number, py: number) {
    if (v != null) return; setV(x);
    if (paso === "el") { const c = lado(i, x) === s[i]; if (c) { setBien(n => n + 1); chispas(px, py, { cuantas: 24, arriba: false }); } toque(c ? [10, 40, 16] : 8); suena(c ? "listo" : "error"); intentar(guardarAdivina(yo.nombre, i, lado(i, x))); t.current = window.setTimeout(() => { setV(null); setPaso("yo"); }, 1500); }
    else { toque(8); suena("elige"); intentar(guardarEsto(yo.nombre, i, x)); t.current = window.setTimeout(() => { setV(null); setPaso("el"); setK(k + 1); }, 620); }
  }
  if (i == null) return (
    <main className="pagina esto-dia"><Cabeza casa="esto" honda />
      <h1 className="titulo">{cola.length ? `Le atinaste a ${bien} de ${cola.length}` : `¿Qué tanto conoces a ${yo.otro}?`}</h1>
      <p className="entrada">{cola.length ? (bien / cola.length >= .75 ? `Conoces a ${yo.otro} mejor que nadie.` : bien / cola.length >= .5 ? "Nada mal. Más de la mitad." : `Buen pretexto para preguntarle más cosas a ${yo.otro}.`) : `Aquí adivinas lo que ${yo.otro} ya contestó y tú todavía no. Ahorita no hay ninguna: espera a que conteste más.`}</p>
      {(total.length > 0 || tSuya.length > 0) && <div className="e-atina">{total.length > 0 && <span><Quien n={yo.nombre} /><b>{Math.round((ac / total.length) * 100)}%</b><small>le atinas a {yo.otro}</small></span>}{tSuya.length > 0 && <span><Quien n={yo.otro} /><b>{Math.round((acS / tSuya.length) * 100)}%</b><small>te atina a ti</small></span>}</div>}
      <div className="e-botones">{arma().length > 0 && cola.length > 0 && <button type="button" className="boton ancho" onClick={() => { setCola(arma()); setK(0); setBien(0); }}>Otra ronda</button>}<button type="button" className="boton suave ancho" onClick={() => ir("esto")}>Volver a ¿Esto o aquello?</button></div>
    </main>
  );
  const ve = paso === "el" && v != null;
  return <Partida key={paso} e={e} i={i} titulo={paso === "el" ? `¿Qué eligió ${yo.otro}?` : "¿Y tú?"} cuenta={`${k + 1} de ${cola.length}`} elegido={v} suyo={ve ? lado(i, s[i]) : null} dice={ve ? (lado(i, v!) === s[i] ? "¡Eso!" : "No") : "o"} elegir={elegir} />;
}
/* En "quién es más…" los lados dicen Yo y el otro nombre: lo que para uno es "yo", para el otro es "tú" */
const lado = (i: number, v: number) => (alReves(i) ? 1 - v : v);

/* ---------- Cómo les fue en un día ---------- */
function Lista({ e, l }: { e: E; l: number[] }) {
  const { yo, m, s } = e;
  return <div className="todas-esto">{l.map(i => { const si = m[i] != null && s[i] != null && iguales(i, m[i], s[i]), q = pregunta(i), t = lados(i, yo.otro); return <div key={i} className={si ? "si" : ""}>{q && <h3>{q}</h3>}{t.map((x, v) => <span key={x}><em>{m[i] === v && <Quien n={yo.nombre} tam="1.500rem" />}{s[i] != null && lado(i, s[i]) === v && <Quien n={yo.otro} tam="1.500rem" />}</em>{x}</span>)}</div>; })}</div>;
}
function DelDia({ e, dia }: { e: E; dia: string }) {
  const { yo, m, s, hoy } = e, d = e.dias[dia], q = d.q, mias = q.filter(i => m[i] != null).length, j = juntosDe(q, m, s), g = coinciden(q, m, s), no = j.filter(i => !iguales(i, m[i], s[i]) && !cruzada(i)), completo = j.length === q.length, p = j.length ? g.length / j.length : 0, [avise, setAvise] = useState(false), [gira, setGira] = useState(false), moneda = useRef<HTMLButtonElement>(null);
  const i = d.m?.i ?? no[0];
  function volado() {
    if (d.m || gira || i == null) return; const v = Math.random() < .5 ? 0 : 1; setGira(true); toque([10, 60, 10, 60, 20]); [0, 180, 360, 540, 760].forEach(ms => setTimeout(() => suena("tic"), ms));
    setTimeout(() => { setGira(false); intentar(guardarMoneda(dia, { i, v, por: yo.nombre })); suena("listo"); chispasEn(moneda.current, { cuantas: 18 }); }, 1100);
  }
  const recado = () => intentar(agregar("buzon", { uid: yo.uid, nombre: yo.nombre, texto: `Ya contesté las ${q.length} de hoy en ¿Esto o aquello? Te toca.`, creado: ahora() }).then(() => { setAvise(true); contarle("nota"); }), `Listo, le dejaste un recado a ${yo.otro}`);
  return <>
    <section className="e-del-dia">
      <small>{dia === hoy ? "Hoy" : fechaLarga(deId(dia))}</small>
      <Venn p={p} vacio={!j.length} />
      <h1>{!j.length ? "Las tuyas ya están" : completo ? frase(p) : `Van ${g.length} de ${j.length}`}</h1>
      <p>{!j.length ? `Cuando ${yo.otro} conteste, aquí sale en qué coincidieron.` : completo ? `Coincidieron en ${g.length} de ${q.length}.` : mias < q.length ? "Todavía te faltan algunas." : `A ${yo.otro} le faltan ${q.length - j.length}.`}</p>
      {dia === hoy && mias < q.length && <button type="button" className="boton" onClick={() => ir("esto/hoy")}>Terminar las mías</button>}
      {dia === hoy && mias === q.length && !completo && <button type="button" className="boton" disabled={avise} onClick={recado}>{avise ? <Check /> : <Mail />}{avise ? "Ya le avisaste" : `Avisarle a ${yo.otro}`}</button>}
    </section>
    {completo && i != null && <section className="e-volado"><button ref={moneda} type="button" data-mudo onClick={volado} disabled={!!d.m} className={gira ? "gira" : ""} aria-label="Echar un volado">{d.m ? <Check /> : "$"}</button><span><strong>{d.m ? `Hoy toca: ${dicho(d.m.i, d.m.v)}` : "En una no se pusieron de acuerdo"}</strong><small>{d.m ? `Lo decidió el volado de ${d.m.por}. ${m[i] === d.m.v ? `Ganaste tú` : `Ganó ${yo.otro}`}.` : `¿${dicho(i, 0)} o ${dicho(i, 1)}? Toca la moneda y que decida ella.`}</small></span></section>}
    <Lista e={e} l={q} />
    <div className="e-botones"><button type="button" className="boton ancho" onClick={() => ir("esto/libre")}>Seguir jugando</button><button type="button" className="boton suave ancho" onClick={() => ir("esto/resumen")}>Ver el resumen de todo</button></div>
  </>;
}

/* ---------- El resumen de los dos ---------- */
function Resumen({ e }: { e: E }) {
  const { yo, m, s } = e, c = useCuentas(m, s), [vez, setVez] = useState(() => Math.floor(Date.now() / 864e5)), dia = useMemo(() => diaPerfecto(m, s, vez), [m, s, vez]), [otros, setOtros] = useState(0);
  const temas = c.temas.filter(t => t.de >= 2).sort((a, b) => b.p - a.p || b.de - a.de), no = useMemo(() => revolver(c.no.filter(i => !cruzada(i)), otros + 3).slice(0, 5), [c.no, otros]), N = yo.nombre, quien = c.jun.filter(alReves), nombre = (v: number) => (v ? yo.otro : N);
  if (!c.jun.length) return <main className="pagina esto-dia"><Cabeza casa="esto" honda /><h1 className="titulo">Su resumen</h1><div className="vacio"><Venn p={0} vacio /><p>Todavía no hay ninguna que hayan contestado los dos. Empiecen con las de hoy.</p><button type="button" className="boton" onClick={() => ir("esto")}>Ir a las de hoy</button></div></main>;
  return (
    <main className="pagina e-gran-resumen"><Cabeza casa="esto" honda />
      <section className="e-del-dia grande"><Venn p={c.p} /><h1>{frase(c.p)}</h1><p>De {c.jun.length} que han contestado los dos, coinciden en {c.si.length}.</p></section>
      {dia.length >= 3 && <section className="e-perfecto"><h2>Un día perfecto, según los dos</h2><AnimatePresence mode="wait"><motion.ol key={vez} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .22 }}>{dia.map(x => <li key={x.h}><small>{x.h}</small><strong>{x.t}</strong></li>)}</motion.ol></AnimatePresence><button type="button" className="boton suave" onClick={() => setVez(v => v + 1)}><RefreshCw />Inventar otro</button></section>}
      {dia.length < 3 && <section className="e-perfecto"><h2>Un día perfecto, según los dos</h2><p>Se arma con lo que escogen igual: qué desayunan, a dónde van, qué ven. Les faltan unas cuantas para que salga completo.</p></section>}
      {temas.length > 1 && <section className="seccion"><h2>En qué se parecen más</h2><p className="tenue e-dice">{temas[0].en} {temas[0].p >= .7 ? "son casi la misma persona" : "es donde más coinciden"}{temas[temas.length - 1].p < .5 ? `. ${temas[temas.length - 1].en}, cada quien su mundo` : ""}.</p><ul className="e-barras">{temas.map((t, k) => <li key={t.t}><span>{t.n}</span><i><motion.u initial={{ scaleX: 0 }} animate={{ scaleX: Math.max(.015, t.p) }} transition={{ delay: .25 + k * .05, duration: .7, ease: [.2, .75, .2, 1] }} /></i><b>{Math.round(t.p * 100)}%</b><small>{t.si} de {t.de}</small></li>)}</ul></section>}
      {quien.length > 0 && <section className="seccion"><h2>Quién es quién</h2><ul className="e-quien">{quien.slice(0, 14).map(i => { const mio = nombre(m[i]), suyo = s[i] ? N : yo.otro; return <li key={i}><span>{pregunta(i)}</span>{mio === suyo ? <em><Quien n={mio} tam="1.900rem" />{mio}, dicen los dos</em> : <em className="pleito"><Quien n={N} tam="1.900rem" /><Quien n={yo.otro} tam="1.900rem" />{m[i] === 0 ? "Los dos dicen que ellos" : "Los dos se lo pasan al otro"}</em>}</li>; })}</ul></section>}
      {no.length > 0 && <section className="seccion"><div className="renglon"><h2>Polos opuestos</h2>{c.no.length > 5 && <button type="button" className="enlace" onClick={() => setOtros(x => x + 1)}><RefreshCw />Otras</button>}</div><ul className="e-polos">{no.map(i => <li key={i}><span className={N.toLowerCase()}>{dicho(i, m[i])}</span><span className={yo.otro.toLowerCase()}>{dicho(i, s[i])}</span></li>)}</ul></section>}
      <div className="e-botones"><button type="button" className="boton ancho" onClick={() => ir("esto/libre")}>Contestar más</button></div>
    </main>
  );
}
/** Dos círculos que se enciman tanto como se parecen */
function Venn({ p, chico, vacio }: { p: number; chico?: boolean; vacio?: boolean }) {
  const d = vacio ? 44 : 6 + (1 - p) * 44;
  return <span className={chico ? "venn chico" : "venn"} role="img" aria-label={vacio ? "Todavía sin respuestas" : `${Math.round(p * 100)}% iguales`}><svg viewBox="-104 -58 208 116"><motion.circle r="50" fill="var(--marca-nadia)" initial={{ cx: -52 }} animate={{ cx: -d }} transition={{ type: "spring", damping: 14, stiffness: 60, delay: .15 }} /><motion.circle r="50" fill="var(--marca-luis)" style={{ mixBlendMode: "multiply" }} className="v-luis" initial={{ cx: 52 }} animate={{ cx: d }} transition={{ type: "spring", damping: 14, stiffness: 60, delay: .15 }} /></svg>{!vacio && <b>{Math.round(p * 100)}%</b>}</span>;
}
