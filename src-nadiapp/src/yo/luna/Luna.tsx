import { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CalendarDays, ChartNoAxesColumn, Check, ChevronLeft, ChevronRight, Download, Droplet, Heart, Minus, Plus, Settings2, Trash2 } from "lucide-react";
import { Cabeza, Cargando, Llave } from "@/piezas/comunes";
import { Hoja } from "@/piezas/Hoja";
import { intentar } from "@/piezas/avisos";
import { Cara } from "@/corazon/caras";
import { toque } from "@/util/toque";
import { mayus } from "@/util/fechas";
import { aDate, aFecha, bonita, dif, frecuencias, hoy, marcas, partes, sumar, ventanaQueSigue, estadoDe, type Ajustes, type Fecha, type Objetivo, type Registro } from "./ciclo";
import { ANIMOS, CERVICAL, consejo, FASES, FLUJOS, OBJETIVOS, PROTECCION, SINTOMAS } from "./opciones";
import { actualizarCiclo, borrarCiclo, guardarAjustes, guardarRegistro, nuevoCiclo, useLuna, type Luna as L } from "./datos";
import { Anillo } from "./Anillo";
import "../dentro.css";
import "./luna.css";

const Lunita = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.400 14.600A8.500 8.500 0 0 1 9.400 3.600a8.500 8.500 0 1 0 11 11Z" fill="currentColor" stroke="currentColor" strokeWidth="1.900" strokeLinejoin="round" /></svg>;
const TABS = [["hoy", "Hoy", Lunita], ["calendario", "Calendario", CalendarDays], ["patrones", "Patrones", ChartNoAxesColumn], ["ajustes", "Ajustes", Settings2]] as const;
const dd = (n: number) => `${n} ${n === 1 ? "día" : "días"}`;

export default function Luna() {
  const d = useLuna(), [t, setT] = useState<string>("hoy"), [dia, setDia] = useState<Fecha | null>(null);
  if (d.cargando) return <main className="pagina"><Cabeza casa="yo" /><Cargando /></main>;
  if (!d.ciclos.length) return <Bienvenida d={d} />;
  return (
    <main className="luna">
      <div className={`pagina sin-barra t-${t}`}>
        <Cabeza casa="yo" centro={<b className="marca-luna">LuNad</b>} derecha={<span style={{ width: "2.75rem", display: "block" }} />} />
        {t === "hoy" && <Hoy d={d} dia={setDia} />}{t === "calendario" && <Calendario d={d} dia={setDia} />}{t === "patrones" && <Patrones d={d} />}{t === "ajustes" && <AjustesL d={d} />}
      </div>
      <nav className="luna-nav" aria-label="LuNad">{TABS.map(([k, n, I]) => <button key={k} type="button" aria-current={t === k ? "page" : undefined} onClick={() => { toque(5); setT(k); scrollTo(0, 0); }}><I /><span>{n}</span></button>)}</nav>
      <Hoja abierta={!!dia} cerrar={() => setDia(null)} clase="ancha" titulo={dia ? (dia === hoy() ? "Hoy" : mayus(bonita(dia, { weekday: "long", day: "numeric", month: "long" }))) : ""}>{dia && <Registrar key={dia} d={d} f={dia} listo={() => setDia(null)} />}</Hoja>
    </main>
  );
}

function Hoy({ d, dia }: { d: L; dia: (f: Fecha) => void }) {
  const h = hoy(), { est, st } = d, sem = useMemo(() => Array.from({ length: 7 }, (_, i) => sumar(h, i - 3)), [h]), m = useMemo(() => marcas(d.ciclos, st, sem[0], sem[6]), [d.ciclos, st, sem]);
  if (!est) return null;
  const f = FASES[est.fase], v = ventanaQueSigue(est, st, h), retraso = Math.max(0, -est.diasParaPeriodo), tip = consejo(est.fase, d.ajustes.goal, retraso), r = d.registros[h];
  const sub = est.fase === "menstrual" ? `Vas en el día ${est.diaCiclo} de tu periodo` : est.fase === "retraso" ? `${dd(retraso)} de retraso` : est.diasParaPeriodo === 0 ? "Tu periodo podría llegar hoy" : `Tu periodo llega en ${dd(est.diasParaPeriodo)}`;
  return (
    <>
      <div className="semana">{sem.map(x => { const i = m.get(x); return <button key={x} type="button" className={`${x === h ? "es-hoy " : ""}${i?.marca ?? ""}`} onClick={() => dia(x)} aria-label={bonita(x, { weekday: "long", day: "numeric", month: "long" })}><small>{aDate(x).toLocaleDateString("es-MX", { weekday: "short" }).slice(0, 3)}</small><b>{partes(x).d}</b><i className={d.registros[x] ? "tiene" : ""} /></button>; })}</div>
      <div className="l-izq"><Anillo est={est} st={st}><small>Día</small><strong>{est.diaCiclo}</strong><span style={{ color: f.color }}>{f.nombre}</span></Anillo>
      <p className="luna-sub">{sub}</p>
      <div className="luna-botones">
        {est.fase === "menstrual" && est.enPeriodoAbierto ? <button type="button" className="boton ancho" onClick={() => { toque(12); intentar(actualizarCiclo(est.ciclo.id, { endDate: dif(h, est.inicio) < 0 ? est.inicio : h }), "Anotado: terminó tu periodo"); }}><Check />Ya terminó mi periodo</button>
          : !d.ciclos.some(c => c.startDate === h) && <button type="button" className="boton ancho" onClick={() => { toque(12); intentar(nuevoCiclo(h), "Anotado. Cuídate mucho"); }}><Droplet />Me llegó el periodo</button>}
        <button type="button" className="boton suave ancho" onClick={() => dia(h)}><Plus />{r ? "Cambiar lo de hoy" : "¿Cómo te sientes hoy?"}</button>
      </div></div>
      <div className="l-der">{r && <button type="button" className="hoy-anote" onClick={() => dia(h)}>{r.mood && <Cara a={ANIMOS.find(a => a.id === r.mood)?.cara} tam="2.600rem" />}<span>{[r.mood && ANIMOS.find(a => a.id === r.mood)?.nombre, r.flow && `flujo ${r.flow.toLowerCase()}`, ...(r.symptoms ?? []).map(s => s.toLowerCase()), r.cervical?.toLowerCase(), r.notes && "una nota"].filter(Boolean).join(", ")}</span></button>}
      <dl className="luna-datos"><div><dt>Próximo periodo</dt><dd>{est.fase === "retraso" ? "Se esperaba el " : ""}{bonita(est.siguiente)}</dd></div><div><dt>Días fértiles</dt><dd>{bonita(v.fertilIni, partes(v.fertilIni).m === partes(v.fertilFin).m ? { day: "numeric" } : undefined)} al {bonita(v.fertilFin)}</dd></div><div><dt>Ovulación</dt><dd>cerca del {bonita(v.ovulacion)}</dd></div>{d.ajustes.goal !== "track" && est.fase !== "retraso" && <div><dt>Probabilidad de embarazo hoy</dt><dd>{est.probabilidad}</dd></div>}</dl>
      <article className="luna-consejo" style={{ ["--c" as any]: f.color }}><h2>{tip.titulo}</h2><p>{tip.texto}</p></article>
      <p className="chico tenue centro">Solo tú puedes ver esto.</p></div>
    </>
  );
}

function Calendario({ d, dia }: { d: L; dia: (f: Fecha) => void }) {
  const h = hoy(), [m, setM] = useState(() => ({ y: partes(h).y, m: partes(h).m })), [dir, setDir] = useState(0), x0 = useRef<number | null>(null);
  const mover = (n: number) => { setDir(n); setM(p => { const t = new Date(p.y, p.m + n, 1); return { y: t.getFullYear(), m: t.getMonth() }; }); toque(4); };
  const { celdas, info, lista } = useMemo(() => {
    const vac = (new Date(m.y, m.m, 1).getDay() + 6) % 7, tot = new Date(m.y, m.m + 1, 0).getDate(), info = marcas(d.ciclos, d.st, aFecha(m.y, m.m, 1), aFecha(m.y, m.m, tot)), celdas: (Fecha | null)[] = [...Array(vac).fill(null), ...Array.from({ length: tot }, (_, i) => aFecha(m.y, m.m, i + 1))], lista: [Fecha, string, string][] = []; let pr = "";
    celdas.forEach(f => { if (!f) return; const i = info.get(f); if (i?.inicio) lista.push([f, "Empezó tu periodo", "periodo"]); else if (i?.marca === "previsto" && pr !== "previsto") lista.push([f, "Periodo previsto", "previsto"]); else if (i?.marca === "ovulacion") lista.push([f, "Ovulación estimada", "ovulacion"]); else if (i?.marca === "fertil" && pr !== "fertil" && pr !== "ovulacion") lista.push([f, "Empiezan los días fértiles", "fertil"]); pr = i?.marca ?? ""; });
    return { celdas, info, lista };
  }, [m, d.ciclos, d.st]);
  return (
    <>
      <div className="l-izq"><div className="mes"><button type="button" className="redondo" onClick={() => mover(-1)} aria-label="Mes anterior"><ChevronLeft /></button><h2>{mayus(new Date(m.y, m.m, 1).toLocaleDateString("es-MX", { month: "long", year: "numeric" }).replace(" de ", " "))}</h2><button type="button" className="redondo" onClick={() => mover(1)} aria-label="Mes siguiente"><ChevronRight /></button></div>
      <div className="cal-luna" onTouchStart={e => { x0.current = e.touches[0].clientX; }} onTouchEnd={e => { if (x0.current == null) return; const q = e.changedTouches[0].clientX - x0.current; x0.current = null; if (Math.abs(q) > 55) mover(q < 0 ? 1 : -1); }}>
        <div className="sem">{["l", "m", "m", "j", "v", "s", "d"].map((x, i) => <span key={i}>{x}</span>)}</div>
        <AnimatePresence mode="popLayout" initial={false}><motion.div key={`${m.y}-${m.m}`} className="celdas" initial={{ x: dir * 90, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: dir * -90, opacity: 0 }} transition={{ duration: .22 }}>
          {celdas.map((f, i) => { if (!f) return <i key={"v" + i} />; const q = info.get(f), r = d.registros[f], an = (k: number) => { const z = celdas[i + k]; return !!z && Math.floor((i + k) / 7) === Math.floor(i / 7) && (info.get(z)?.marca === q?.marca || (q?.marca === "fertil" && info.get(z)?.marca === "ovulacion") || (q?.marca === "ovulacion" && info.get(z)?.marca === "fertil")); };
            return <button key={f} type="button" className={[q?.marca, q?.marca && an(-1) && "pega-i", q?.marca && an(1) && "pega-d", f === h && "es-hoy"].filter(Boolean).join(" ")} onClick={() => dia(f)} aria-label={`${bonita(f, { weekday: "long", day: "numeric", month: "long" })}${q?.marca ? ", " + { periodo: "periodo", previsto: "periodo previsto", fertil: "día fértil", ovulacion: "ovulación" }[q.marca] : ""}`}><b>{partes(f).d}</b><span>{r?.intimate && <Heart fill="currentColor" />}{(r?.mood || r?.symptoms?.length || r?.notes || r?.cervical) && <i />}</span></button>; })}
        </motion.div></AnimatePresence>
      </div>
      <div className="leyenda-l"><span className="periodo">Periodo</span><span className="previsto">Previsto</span><span className="fertil">Fértil</span><span className="ovulacion">Ovulación</span></div></div>
      <div className="l-der"><ul className="lista-luna">{lista.map(([f, t, k]) => <li key={f + k}><i className={k} /><span>{t}</span><time>{bonita(f, { weekday: "short", day: "numeric" })}</time></li>)}</ul>
      <p className="chico tenue centro">Toca cualquier día para anotar o corregir algo.</p></div>
    </>
  );
}

function Patrones({ d }: { d: L }) {
  const h = hoy(), cs = d.ciclos, hist = cs.map((c, i) => { const s = cs[i + 1]; return { c, l: s ? dif(s.startDate, c.startDate) : dif(h, c.startDate) + 1, p: c.endDate ? dif(c.endDate, c.startDate) + 1 : d.st.largoPeriodo, act: !s }; }).reverse().slice(0, 10), max = Math.max(35, ...hist.map(x => x.l)), sin = frecuencias(d.registros, "symptoms").slice(0, 6), ani = frecuencias(d.registros, "mood").slice(0, 5);
  return (
    <>
      <h1 className="titulo">Tus patrones</h1>
      <div className="patrones"><div><div className="promedios"><div><strong>{d.st.largoCiclo}</strong><small>días dura tu ciclo{d.st.usandoPromedio ? "" : ", según tus ajustes"}</small></div><div><strong>{d.st.largoPeriodo}</strong><small>días dura tu periodo</small></div></div>
      <p className="tenue">{d.st.regular == null ? "Con dos ciclos más se sabe si eres regular." : d.st.regular ? (d.st.variacion ? `Tu ciclo es regular: varía ${dd(d.st.variacion)}.` : "Tu ciclo es muy regular: siempre te dura lo mismo.") : `Tu ciclo es variable: cambia hasta ${dd(d.st.variacion!)}.`}</p></div>
      <section className="seccion"><h2>Tus ciclos</h2><div className="leyenda-l" style={{ justifyContent: "flex-start", marginBottom: ".6rem" }}><span className="periodo">Periodo</span><span className="resto">Resto del ciclo</span></div>
        <ul className="ciclos-b">{hist.map(x => <li key={x.c.id}><time>{bonita(x.c.startDate, { day: "numeric", month: "short" })}</time><div style={{ width: `${(x.l / max) * 100}%` }}><i style={{ width: `${Math.min(100, (Math.min(x.p, x.l) / x.l) * 100)}%` }} /></div><b>{x.l}{x.act ? " y sigue" : ""}</b></li>)}</ul></section>
      <section className="seccion"><h2>Lo que más sientes</h2>{sin.length ? <ul className="frec">{sin.map(([n, c]) => <li key={n}><span>{n}</span><div><i style={{ width: `${(c / sin[0][1]) * 100}%` }} /></div><b>{c}</b></li>)}</ul> : <p className="tenue">Cuando anotes síntomas, aquí ves cuáles se repiten.</p>}</section>
      <section className="seccion"><h2>Tus ánimos</h2>{ani.length ? <div className="ani-l">{ani.map(([n, c]) => { const a = ANIMOS.find(x => x.id === n); return <span key={n}><Cara a={a?.cara} tam="3rem" /><b>{c}</b><small>{a?.nombre ?? n}</small></span>; })}</div> : <p className="tenue">Anota cómo te sientes para ver tus patrones.</p>}<p className="chico tenue" style={{ marginTop: "1rem" }}>De los últimos 90 días. LuNad no sustituye a un médico.</p></section></div>
    </>
  );
}

const Paso = ({ n, s, v, min, max, c }: { n: string; s?: string; v: number; min: number; max: number; c: (v: number) => void }) => <div className="fila"><span className="medio"><b>{n}</b>{s && <small>{s}</small>}</span><span className="pasito"><button type="button" className="redondo" disabled={v <= min} onClick={() => c(v - 1)} aria-label={`Menos, ${n}`}><Minus /></button><output>{v}</output><button type="button" className="redondo" disabled={v >= max} onClick={() => c(v + 1)} aria-label={`Más, ${n}`}><Plus /></button></span></div>;
const Metas = ({ v, c }: { v: Objetivo; c: (o: Objetivo) => void }) => <div className="metas" role="radiogroup">{OBJETIVOS.map(o => <button key={o.id} type="button" role="radio" aria-checked={v === o.id} onClick={() => { c(o.id); toque(6); }}><b>{o.nombre}</b><small>{o.nota}</small></button>)}</div>;
function AjustesL({ d }: { d: L }) {
  const [a, setA] = useState<Ajustes>(d.ajustes), pon = (c: Partial<Ajustes>) => { const n = { ...a, ...c }; setA(n); intentar(guardarAjustes(n)); };
  const bajar = () => { const e = document.createElement("a"); e.href = URL.createObjectURL(new Blob([JSON.stringify({ exportado: new Date().toISOString(), ajustes: d.ajustes, ciclos: d.ciclos, registros: d.registros }, null, 2)], { type: "application/json" })); e.download = "lunad-mis-datos.json"; e.click(); setTimeout(() => URL.revokeObjectURL(e.href), 3000); };
  return <><h1 className="titulo">Ajustes de LuNad</h1><div className="en-dos"><section><h2 style={{ margin: "1.2rem 0 .8rem" }}>¿Para qué la usas?</h2><Metas v={a.goal} c={goal => pon({ goal })} /></section><section><h2 style={{ margin: "1.8rem 0 .8rem" }}>Tu ciclo</h2>
    <div className="lista"><div className="fila"><span className="medio"><b>Calcular con mi historial</b><small>{d.st.largos.length ? `Usa el promedio de tus últimos ciclos: ${d.st.largoCiclo} días` : "Se activa con dos periodos anotados"}</small></span><Llave nombre="Calcular con mi historial" si={a.autoPromedio !== false} cambiar={v => pon({ autoPromedio: v })} /></div><Paso n="Duración del ciclo" s="De un periodo al siguiente" v={a.cycleLength} min={18} max={60} c={cycleLength => pon({ cycleLength })} /><Paso n="Duración del periodo" s="Días de sangrado" v={a.periodLength} min={1} max={12} c={periodLength => pon({ periodLength })} /></div>
    <button type="button" className="boton suave ancho" style={{ margin: "1.4rem 0" }} onClick={bajar}><Download />Descargar mis datos</button><p className="chico tenue">Lo que anotas aquí se guarda en tu cuenta y nadie más lo puede ver, ni Luis. Las predicciones son aproximadas: no son un método anticonceptivo ni sustituyen a un médico.</p></section></div></>;
}

function Bienvenida({ d }: { d: L }) {
  const [p, setP] = useState(0), [goal, setGoal] = useState<Objetivo>(d.ajustes.goal), [ini, setIni] = useState(sumar(hoy(), -7)), [c, setC] = useState(d.ajustes.cycleLength), [s, setS] = useState(d.ajustes.periodLength), [va, setVa] = useState(false);
  const fin = async () => { setVa(true); await intentar((async () => { await guardarAjustes({ ...d.ajustes, goal, cycleLength: c, periodLength: s, autoPromedio: true }); await nuevoCiclo(ini); })(), "Listo, bienvenida a LuNad"); setVa(false); };
  return <main className="pagina sin-barra luna"><Cabeza casa="yo" alRegresar={p ? () => setP(p - 1) : undefined} /><div className="lunota-b"><Lunita /></div>
    {p === 0 && <><h1 className="titulo">Bienvenida a LuNad</h1><p className="entrada">Para empezar, ¿para qué la quieres usar?</p><Metas v={goal} c={setGoal} /></>}
    {p === 1 && <><h1 className="titulo">¿Cuándo empezó tu último periodo?</h1><p className="entrada">Si no te acuerdas bien, pon una fecha aproximada. Después la cambias.</p><input className="caja" type="date" value={ini} max={hoy()} onChange={e => e.target.value && setIni(e.target.value)} aria-label="Fecha" /></>}
    {p === 2 && <><h1 className="titulo">Casi listo</h1><p className="entrada">Si no sabes, déjalo así. LuNad aprende con lo que vayas anotando.</p><div className="lista"><Paso n="Días entre periodos" v={c} min={18} max={60} c={setC} /><Paso n="Días de sangrado" v={s} min={1} max={12} c={setS} /></div></>}
    <button type="button" className="boton ancho" style={{ marginTop: "1.5rem" }} disabled={va} onClick={() => (p < 2 ? setP(p + 1) : fin())}>{p < 2 ? "Siguiente" : "Empezar"}</button></main>;
}

function Registrar({ d, f, listo }: { d: L; f: Fecha; listo: () => void }) {
  const est = estadoDe(f, d.ciclos, d.st), previo = d.registros[f] ?? {}, emp = d.ciclos.find(c => c.startDate === f), ciclo = est?.ciclo, desde = ciclo ? dif(f, ciclo.startDate) : -1, puede = !!ciclo && desde >= 0 && desde <= 14, futuro = dif(f, hoy()) > 0;
  const [empieza, setEmpieza] = useState(!!emp), [termina, setTermina] = useState(!!ciclo?.endDate && ciclo.endDate === f), [r, setR] = useState<Registro>({ ...previo, symptoms: [...(previo.symptoms ?? [])] }), [va, setVa] = useState(false);
  const alt = <K extends keyof Registro>(k: K, v: Registro[K]) => { toque(5); setR(x => ({ ...x, [k]: x[k] === v ? undefined : v })); }, vacio = !r.mood && !r.symptoms?.length && !r.flow && !r.cervical && !r.intimate && !r.notes?.trim(), habia = Object.keys(previo).some(k => k !== "updatedAt");
  async function guardar() {
    setVa(true); const t: Promise<unknown>[] = [];
    if (empieza && !emp) t.push(nuevoCiclo(f)); if (!empieza && emp) t.push(borrarCiclo(emp.id));
    if (ciclo && puede && !(emp && !empieza)) { const era = ciclo.endDate === f; if (termina && !era) t.push(actualizarCiclo(ciclo.id, { endDate: f })); if (!termina && era) t.push(actualizarCiclo(ciclo.id, { endDate: undefined })); }
    const l: Registro = {}; if (r.mood) l.mood = r.mood; if (r.symptoms?.length) l.symptoms = r.symptoms; if (r.flow) l.flow = r.flow; if (r.cervical) l.cervical = r.cervical; if (r.intimate) { l.intimate = true; l.protection = r.protection || "Condón"; } if (r.notes?.trim()) l.notes = r.notes.trim().slice(0, 1000);
    if (!vacio || habia) t.push(guardarRegistro(f, vacio ? null : l)); let bien = false; await intentar(Promise.all(t).then(() => { bien = true; }), t.length ? "Guardado" : undefined); setVa(false); if (bien) listo();
  }
  const F = ({ on, c, children }: { on: boolean; c: () => void; children: React.ReactNode }) => <button type="button" className="ficha" aria-pressed={on} onClick={c}>{children}</button>;
  return (
    <div className="registrar">
      <div>{est && <p className="tenue" style={{ marginTop: "-.4rem" }}>Día {est.diaCiclo}, {FASES[est.fase].nombre.toLowerCase()}</p>}{futuro && <p className="tenue">Todavía no llega ese día. Puedes marcar cuándo crees que empieza tu periodo.</p>}
      <div className="lista"><div className="fila"><span className="medio"><b>Empezó mi periodo</b><small>Este es el día 1</small></span><Llave nombre="Empezó mi periodo" si={empieza} cambiar={setEmpieza} /></div>{puede && !empieza && <div className="fila"><span className="medio"><b>Último día de periodo</b><small>Así LuNad aprende cuánto te dura</small></span><Llave nombre="Último día de periodo" si={termina} cambiar={setTermina} /></div>}</div>
      {!futuro && <><h3>¿Cómo te sientes?</h3><div className="caras">{ANIMOS.map(a => <button key={a.id} type="button" role="radio" aria-checked={r.mood === a.id} onClick={() => alt("mood", a.id)}><Cara a={a.cara} tam="3.100rem" /><span>{a.nombre}</span></button>)}</div>
        <h3>Sangrado</h3><div className="fichas">{FLUJOS.map(x => <F key={x} on={r.flow === x} c={() => alt("flow", x)}>{x}</F>)}</div></>}</div>
      {!futuro && <div><h3>Síntomas</h3><div className="fichas">{SINTOMAS.map(s => <F key={s.id} on={!!r.symptoms?.includes(s.id)} c={() => { toque(5); setR(x => ({ ...x, symptoms: x.symptoms?.includes(s.id) ? x.symptoms.filter(y => y !== s.id) : [...(x.symptoms ?? []), s.id] })); }}>{s.nombre}</F>)}</div>
        <h3>Flujo vaginal</h3><div className="fichas">{CERVICAL.map(c => <F key={c.id} on={r.cervical === c.id} c={() => alt("cervical", c.id)}>{c.id}</F>)}</div>{r.cervical && <p className="chico tenue">{CERVICAL.find(c => c.id === r.cervical)?.nota}</p>}
        <div className="lista"><div className="fila"><span className="medio"><b>Actividad íntima</b><small>Solo tú lo ves</small></span><Llave nombre="Actividad íntima" si={!!r.intimate} cambiar={v => setR(x => ({ ...x, intimate: v || undefined, protection: v ? x.protection || "Condón" : undefined }))} /></div></div>{r.intimate && <div className="fichas">{PROTECCION.map(p => <F key={p} on={r.protection === p} c={() => setR(x => ({ ...x, protection: p }))}>{p}</F>)}</div>}
        <h3>Nota</h3><textarea className="caja" style={{ minHeight: "5rem" }} maxLength={1000} value={r.notes ?? ""} onChange={e => setR(x => ({ ...x, notes: e.target.value }))} placeholder="Algo que quieras recordar de este día" aria-label="Nota" /></div>}
      <div className="guardar-l">{habia && <button type="button" className="redondo" aria-label="Borrar lo de este día" onClick={() => intentar(guardarRegistro(f, null), "Borrado").then(listo)}><Trash2 /></button>}<button type="button" className="boton ancho" disabled={va} onClick={guardar}>{va ? "Guardando…" : "Guardar"}</button></div>
    </div>
  );
}
