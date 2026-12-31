/* Mi 2027: un planeador para el año. La montaña de tus metas, lo de hoy, el año en cuadritos
   y un tablero de sueños. Es solo de quien lo usa. */
import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronLeft, ChevronRight, Flame, Moon, Pencil, Plus, Star, Sun, Sunrise, Sunset, Trash2, X } from "lucide-react";
import { agregar, ahora, cambiar, poner, quitar, useCol, type Con } from "@/nube";
import { useYo } from "@/nube/sesion";
import { ir } from "@/ruta";
import { Cabeza, Cargando } from "@/piezas/comunes";
import { Hoja, Seguro } from "@/piezas/Hoja";
import { avisar, intentar } from "@/piezas/avisos";
import { chispasEn, fiesta } from "@/piezas/chispas";
import { useAcompanante } from "@/jugar/cuidar";
import { Mascota } from "@/jugar/Mascota";
import { DIAS, MESES, deId, fechaLarga, idDia, mayus, miles, saludo } from "@/util/fechas";
import { toque } from "@/util/toque";
import { usePC } from "@/util/pc";
import { CATS, COLORES_NOTA, EMOJIS, R, avance, catDe, enDias, horaDe, usePlan, type Ajustes, type Hora, type Meta, type Nota, type Plan as P, type Reinicio, type Tarea } from "./datos";
import { COMPAS, Monte } from "./Monte";
import "./plan.css";

type Tab = "hoy" | "metas" | "ano" | "tablero";
const TABS: [Tab, string][] = [["hoy", "Hoy"], ["metas", "Metas"], ["ano", "El año"], ["tablero", "Tablero de sueños"]];
const HORAS: [Hora, string, React.ReactNode][] = [["auto", "Auto", null], ["alba", "Amanecer", <Sunrise key="a" />], ["dia", "Día", <Sun key="d" />], ["tarde", "Atardecer", <Sunset key="t" />], ["noche", "Noche", <Moon key="n" />]];
const ANO = new Date().getMonth() === 11 && new Date().getDate() >= 20 ? new Date().getFullYear() + 1 : new Date().getFullYear();

export default function Plan({ partes }: { partes: string[] }) {
  const [tab, setTab] = useState<Tab>(TABS.some(t => t[0] === partes[0]) ? (partes[0] as Tab) : "hoy"), [dia, setDia] = useState(idDia()), plan = usePlan(), pc = usePC();
  const cambiaTab = (t: Tab) => { toque(5); setTab(t); history.replaceState(history.state, "", `#/plan${t === "hoy" ? "" : "/" + t}`); };
  return (
    <main className="pagina plan">
      <Cabeza casa="yo" centro={<span className="p-logo">Mi {ANO}</span>} derecha={<Marcas plan={plan} />} />
      <div className="p-tabs fichas corre" role="tablist" aria-label="Partes del planeador">{TABS.map(([k, n]) => <button key={k} type="button" role="tab" className="ficha" aria-selected={tab === k} onClick={() => cambiaTab(k)}>{n}</button>)}</div>
      {plan.cargando ? <Cargando /> : tab === "hoy" ? <Hoy plan={plan} dia={dia} setDia={setDia} pc={!!pc} /> : tab === "metas" ? <Metas plan={plan} /> : tab === "ano" ? <ElAno plan={plan} abrir={d => { setDia(d); cambiaTab("hoy"); scrollTo({ top: 0 }); }} /> : <Tablero />}
    </main>
  );
}

/** Racha, puntos y nivel */
function Marcas({ plan }: { plan: P }) {
  return <div className="p-marcas" aria-label={`Racha de ${plan.racha} días, ${plan.puntos} puntos, nivel ${plan.nivel}`}><span><Flame />{plan.racha}</span><span><Star />{miles(plan.puntos)}</span><span className="p-nivel" style={{ ["--n" as any]: plan.enNivel }}>Nivel {plan.nivel}</span></div>;
}

/* ===================== Hoy ===================== */
function Hoy({ plan, dia, setDia, pc }: { plan: P; dia: string; setDia: (d: string) => void; pc: boolean }) {
  const yo = useYo(), hijo = useAcompanante(), [palabra, setPalabra] = useState(false), [ajustes, setAjustes] = useState(false), [rein, setRein] = useState(false), [, mover] = useState(0);
  useEffect(() => { const t = setInterval(() => mover(n => n + 1), 60e3); return () => clearInterval(t); }, []);
  const hoy = idDia(), esHoy = dia === hoy, d = deId(dia), del = plan.dias.find(x => x.id === dia), mias = plan.tareas.filter(t => t.dia === dia).sort((a, b) => Number(!!a.hecha) - Number(!!b.hecha) || String(a.id).localeCompare(String(b.id)));
  const antes = esHoy ? plan.tareas.filter(t => !t.hecha && t.dia < hoy) : [], total = mias.length + (del?.prio ? 1 : 0), hechas = mias.filter(t => t.hecha).length + (del?.prioHecha ? 1 : 0), pct = total ? hechas / total : 0;
  const mes = new Date(), idMes = `${mes.getFullYear()}-${String(mes.getMonth() + 1).padStart(2, "0")}`, yaRein = plan.rein.some(r => r.id === idMes), siguiente = MESES[(mes.getMonth() + 1) % 12];
  const hora = horaDe(plan.aj.hora), feliz = plan.metas.some(m => avance(m) >= 1) && plan.monte >= 1;
  const ponAj = (a: Partial<Ajustes>) => intentar(poner(R.ajustes(), a));
  return (
    <div className="p-hoy">
      <section className="p-cabecera">
        <Monte hora={hora} metas={plan.metas} p={plan.monte} compa={plan.aj.compa} hijo={hijo} feliz={feliz} />
        <div className="p-saludo">
          <div className="p-fecha"><button type="button" className="redondo" onClick={() => { toque(4); setDia(enDias(dia, -1)); }} aria-label="Día anterior"><ChevronLeft /></button><button type="button" className="p-fecha-t" onClick={() => setDia(hoy)} aria-label="Ir a hoy">{esHoy ? "Hoy, " : ""}{DIAS[d.getDay()]} {fechaLarga(d, d.getFullYear() !== new Date().getFullYear())}</button><button type="button" className="redondo" onClick={() => { toque(4); setDia(enDias(dia, 1)); }} aria-label="Día siguiente"><ChevronRight /></button></div>
          <h1>{saludo()},<br />{yo.nombre}</h1>
          <button type="button" className="p-palabra" onClick={() => setPalabra(true)}>Mi palabra para {ANO} es <em>{plan.aj.palabra || "tú decides"}</em><Pencil /></button>
        </div>
        <div className="p-anillo" style={{ ["--p" as any]: pct }} role="img" aria-label={`Llevas ${Math.round(pct * 100)} por ciento del día`}><i><b>{Math.round(pct * 100)}%</b></i><span><b>{total ? (pct >= 1 ? "¡Día completo!" : `${hechas} de ${total}`) : "Nada planeado"}</b><small>{total ? (esHoy ? "de lo de hoy" : "de ese día") : "Agrega un primer paso"}</small></span></div>
        <button type="button" className="p-ajustar redondo" onClick={() => setAjustes(true)} aria-label="Cambiar la hora del dibujo y quién te acompaña"><Pencil /></button>
      </section>

      <div className="p-pila">
        <div className="p-pila">
          {(!yaRein || new Date().getDate() >= 24) && esHoy && (
            <section className={`p-tarjeta p-rein${yaRein ? " listo" : ""}`}>
              <div><h2>Mi reinicio de {MESES[mes.getMonth()]}</h2><p>{yaRein ? "Ya lo hiciste. Puedes releerlo o cambiarlo." : `Mira cómo te fue en el mes y planea ${siguiente}.`}</p></div>
              <button type="button" className="boton chiquito" onClick={() => setRein(true)}>{yaRein ? "Verlo" : "Empezar"}</button>
            </section>
          )}
          <Prioridad dia={dia} del={del} esHoy={esHoy} />
          <Rapido dia={dia} />
        </div>
        <div className="p-pila">
          <section className="p-tarjeta">
            <h2>{esHoy ? "Lo de hoy" : `Lo del ${d.getDate()} de ${MESES[d.getMonth()]}`}</h2>
            {mias.length ? <ul className="p-tareas">{mias.map(t => <Renglon key={t.id} t={t} />)}</ul> : <p className="tenue p-nada">{esHoy ? "Nada todavía. Lo que agregues aquí suma puntos al hacerlo." : "Nada para ese día."}</p>}
            {antes.length > 0 && <><h3 className="p-antes">Se quedaron de antes</h3><ul className="p-tareas">{antes.slice(0, 8).map(t => <Renglon key={t.id} t={t} pasar />)}</ul></>}
          </section>
          <section className="p-tarjeta p-atajos">
            <h2>Lo demás de tu año</h2>
            <div>
              {!yo.esLuis && <button type="button" onClick={() => ir("luna")}><span>🌙</span>Ciclo</button>}
              <button type="button" onClick={() => ir("nadinero")}><span>🪙</span>Dinero</button>
              <button type="button" onClick={() => ir("diario")}><span>📔</span>Diario</button>
              <button type="button" onClick={() => ir("animos")}><span>💗</span>Ánimos</button>
            </div>
          </section>
        </div>
      </div>

      <Hoja abierta={palabra} cerrar={() => setPalabra(false)} titulo={`Tu palabra para ${ANO}`}><Palabra antes={plan.aj.palabra} listo={p => { ponAj({ palabra: p }); setPalabra(false); }} /></Hoja>
      <Hoja abierta={ajustes} cerrar={() => setAjustes(false)} titulo="Tu montaña">
        <h3 className="p-sub">La hora del dibujo</h3>
        <div className="fichas">{HORAS.map(([k, n, i]) => <button key={k} type="button" className="ficha" aria-pressed={(plan.aj.hora ?? "auto") === k} onClick={() => { toque(5); ponAj({ hora: k }); }}>{i}{n}</button>)}</div>
        <h3 className="p-sub">Quién sube contigo</h3>
        <div className="p-compas">
          {COMPAS.map(c => <button key={c.id} type="button" aria-pressed={(plan.aj.compa ?? "ajolote") === c.id} onClick={() => { toque(6); ponAj({ compa: c.id }); }}><span><Mascota color={c.c} especie={c.e} /></span>{c.n}</button>)}
          {hijo && <button type="button" aria-pressed={plan.aj.compa === "hijo"} onClick={() => { toque(6); ponAj({ compa: "hijo" }); }}><span><Mascota h={hijo} /></span>{hijo.nombre}</button>}
        </div>
        <p className="tenue p-nota">Sube por el caminito según lo que llevas de tus metas. Cada banderita es una meta.</p>
      </Hoja>
      <Hoja abierta={rein} cerrar={() => setRein(false)} titulo={`Reinicio de ${MESES[mes.getMonth()]}`}><Reiniciar id={idMes} antes={plan.rein.find(r => r.id === idMes)} siguiente={siguiente} listo={() => setRein(false)} /></Hoja>
    </div>
  );
}

function Palabra({ antes, listo }: { antes?: string; listo: (p: string) => void }) {
  const [t, setT] = useState(antes ?? ""), ideas = ["calma", "valiente", "crecer", "juntos", "luz", "constancia", "disfrutar", "libre"];
  return (
    <form onSubmit={e => { e.preventDefault(); listo(t.trim().slice(0, 24)); toque([10, 40, 14]); }}>
      <label className="campo"><span>Una palabra que te guíe este año</span><input className="caja" value={t} maxLength={24} onChange={e => setT(e.target.value)} placeholder="Por ejemplo: calma" autoComplete="off" enterKeyHint="done" /></label>
      <div className="fichas" style={{ marginBottom: "1.1rem" }}>{ideas.map(i => <button key={i} type="button" className="ficha" aria-pressed={t === i} onClick={() => setT(i)}>{i}</button>)}</div>
      <button type="submit" className="boton ancho">Guardar</button>
    </form>
  );
}

/** Lo más importante del día */
function Prioridad({ dia, del, esHoy }: { dia: string; del?: { prio?: string; prioHecha?: boolean }; esHoy: boolean }) {
  const [t, setT] = useState(""), [cambia, setCambia] = useState(false), ref = useRef<HTMLDivElement>(null);
  useEffect(() => { setT(""); setCambia(false); }, [dia]);
  const ruta = `${R.dias()}/${dia}`;
  if (del?.prio && !cambia) return (
    <section className={`p-tarjeta p-prio${del.prioHecha ? " hecha" : ""}`} ref={ref}>
      <h2>{esHoy ? "Mi prioridad de hoy" : "La prioridad de ese día"}</h2>
      <div className="p-prio-una">
        <button type="button" className="p-caja" role="checkbox" aria-checked={!!del.prioHecha} aria-label={del.prio} onClick={() => { const si = !del.prioHecha; toque(si ? [10, 40, 14] : 5); intentar(poner(ruta, { prioHecha: si })); if (si) { chispasEn(ref.current); avisar("¡Lo más importante, hecho! +25"); } }}><Check strokeWidth={3} /></button>
        <p>{del.prio}</p>
        <button type="button" className="redondo" onClick={() => { setT(del.prio ?? ""); setCambia(true); }} aria-label="Cambiar la prioridad"><Pencil /></button>
      </div>
    </section>
  );
  return (
    <section className="p-tarjeta">
      <h2>{esHoy ? "Mi prioridad de hoy" : "La prioridad de ese día"}</h2>
      <form className="p-fila" onSubmit={e => { e.preventDefault(); const x = t.trim(); if (!x) return; toque(8); intentar(poner(ruta, { prio: x.slice(0, 140), prioHecha: false })); setCambia(false); }}>
        <input className="caja" value={t} onChange={e => setT(e.target.value)} placeholder="Lo único que más importa" maxLength={140} enterKeyHint="done" aria-label="La prioridad" />
        <button type="submit" className="boton chiquito" disabled={!t.trim()}>Listo</button>
      </form>
    </section>
  );
}

/** Agregar algo rápido */
function Rapido({ dia }: { dia: string }) {
  const [t, setT] = useState(""), [cuando, setCuando] = useState<"este" | "manana" | "semana">("este");
  const destino = cuando === "este" ? dia : enDias(idDia(), cuando === "manana" ? 1 : 7);
  return (
    <section className="p-tarjeta">
      <h2>Agregar algo</h2>
      <form className="p-fila" onSubmit={e => { e.preventDefault(); const x = t.trim(); if (!x) return; toque(8); intentar(agregar(R.tareas(), { t: x.slice(0, 160), dia: destino, hecha: false, at: ahora() } satisfies Tarea)); setT(""); if (destino !== dia) avisar(cuando === "manana" ? "Quedó para mañana" : "Quedó para dentro de una semana"); }}>
        <input className="caja" value={t} onChange={e => setT(e.target.value)} placeholder="Una cosa por hacer" maxLength={160} enterKeyHint="done" aria-label="Una cosa por hacer" />
        <select className="caja p-cuando" value={cuando} onChange={e => setCuando(e.target.value as typeof cuando)} aria-label="Para cuándo"><option value="este">{dia === idDia() ? "Hoy" : "Ese día"}</option><option value="manana">Mañana</option><option value="semana">En 1 semana</option></select>
        <button type="submit" className="boton chiquito" disabled={!t.trim()} aria-label="Agregar"><Plus /></button>
      </form>
    </section>
  );
}

function Renglon({ t, pasar }: { t: Con<Tarea>; pasar?: boolean }) {
  const ref = useRef<HTMLLIElement>(null), ruta = `${R.tareas()}/${t.id}`;
  return (
    <li ref={ref} className={t.hecha ? "hecha" : undefined}>
      <button type="button" className="p-caja" role="checkbox" aria-checked={!!t.hecha} aria-label={t.t} onClick={() => { const si = !t.hecha; toque(si ? [8, 30, 10] : 5); intentar(cambiar(ruta, si ? { hecha: true, hechaDia: idDia() } : { hecha: false })); if (si) chispasEn(ref.current?.querySelector(".p-caja"), { cuantas: 10 }); }}><Check strokeWidth={3} /></button>
      <span>{t.t}{pasar && <small> · del {deId(t.dia).getDate()} de {MESES[deId(t.dia).getMonth()]}</small>}</span>
      {pasar ? <button type="button" className="boton chiquito suave" onClick={() => { toque(5); intentar(cambiar(ruta, { dia: idDia() })); }}>A hoy</button>
        : <button type="button" className="redondo p-quita" onClick={() => intentar(quitar(ruta))} aria-label={`Quitar ${t.t}`}><X /></button>}
    </li>
  );
}

function Reiniciar({ id, antes, siguiente, listo }: { id: string; antes?: Reinicio; siguiente: string; listo: () => void }) {
  const [r, setR] = useState<Reinicio>({ bien: antes?.bien ?? "", soltar: antes?.soltar ?? "", enfoque: antes?.enfoque ?? "" });
  const C: [keyof Reinicio, string, string][] = [["bien", "¿Qué salió bonito este mes?", "Algo de lo que estés orgullosa u orgulloso"], ["soltar", "¿Qué quieres soltar?", "Lo que ya no quieres cargar"], ["enfoque", `¿En qué te vas a enfocar en ${siguiente}?`, "Una o dos cosas, no más"]];
  return (
    <form onSubmit={e => { e.preventDefault(); intentar(poner(`${R.reinicio()}/${id}`, { ...r, at: ahora() }), antes ? "Guardado" : "Reinicio listo. +50"); if (!antes) fiesta(4); listo(); }}>
      {C.map(([k, n, p]) => <label key={k} className="campo"><span>{n}</span><textarea className="caja" rows={3} value={r[k] ?? ""} placeholder={p} maxLength={800} onChange={e => setR({ ...r, [k]: e.target.value })} /></label>)}
      <button type="submit" className="boton ancho" disabled={!Object.values(r).some(x => x?.trim())}>Guardar mi reinicio</button>
    </form>
  );
}

/* ===================== Metas ===================== */
function Metas({ plan }: { plan: P }) {
  const [forma, setForma] = useState<{ m?: Con<Meta> } | null>(null), [borra, setBorra] = useState<Con<Meta> | null>(null), uf = useRef(forma); if (forma) uf.current = forma;
  const l = [...plan.metas].sort((a, b) => avance(a) - avance(b) || String(a.id).localeCompare(String(b.id)));
  return (
    <div className="p-metas">
      <p className="entrada">Cada meta es una banderita en tu montaña. Divídela en pasos chiquitos y ve palomeándolos.</p>
      {l.length ? <div className="p-lista-metas">{l.map(m => <MetaTarjeta key={m.id} m={m} editar={() => setForma({ m })} />)}</div>
        : <div className="vacio"><p>Todavía no hay metas. Empieza con una que te emocione.</p></div>}
      <button type="button" className="boton ancho" style={{ marginTop: "1.2rem" }} onClick={() => setForma({})}><Plus />Una meta nueva</button>
      <Hoja abierta={!!forma} cerrar={() => setForma(null)} titulo={uf.current?.m ? "Cambiar la meta" : "Una meta nueva"} clase="ancha"><FormaMeta key={uf.current?.m?.id ?? "n"} m={uf.current?.m} listo={() => setForma(null)} borrar={m => { setForma(null); setTimeout(() => setBorra(m), 380); }} /></Hoja>
      <Seguro abierta={!!borra} cerrar={() => setBorra(null)} titulo={`¿Quitar “${borra?.t ?? ""}”?`} texto="Se quita la meta con sus pasos." si="Quitarla" hacer={() => { if (borra) intentar(quitar(`${R.metas()}/${borra.id}`), "Meta quitada"); }} />
    </div>
  );
}
function MetaTarjeta({ m, editar }: { m: Con<Meta>; editar: () => void }) {
  const c = catDe(m.cat), p = avance(m), ref = useRef<HTMLElement>(null), ruta = `${R.metas()}/${m.id}`;
  const palomea = (i: number) => { const pasos = m.pasos.map((x, k) => (k === i ? { ...x, si: !x.si } : x)), antes = p; const nuevo = avance({ ...m, pasos }); toque(pasos[i].si ? [8, 30, 10] : 5); intentar(cambiar(ruta, { pasos })); if (nuevo >= 1 && antes < 1) { fiesta(6); avisar(`¡Meta cumplida! Llegó una banderita a tu montaña. +100`); } else if (pasos[i].si) chispasEn(ref.current?.querySelectorAll(".p-caja")[i], { cuantas: 9 }); };
  return (
    <article className={`p-tarjeta p-meta${p >= 1 ? " lista" : ""}`} ref={ref} style={{ ["--p" as any]: p }}>
      <header><span className="p-cat">{c[2]}</span><div><h3>{m.t}</h3><small>{c[1]} · {Math.round(p * 100)}%</small></div><button type="button" className="redondo" onClick={editar} aria-label={`Cambiar ${m.t}`}><Pencil /></button></header>
      <i className="p-barra" aria-hidden="true" />
      {m.pasos?.length ? <ul className="p-tareas">{m.pasos.map((x, i) => <li key={i} className={x.si ? "hecha" : undefined}><button type="button" className="p-caja" role="checkbox" aria-checked={!!x.si} aria-label={x.t} onClick={() => palomea(i)}><Check strokeWidth={3} /></button><span>{x.t}</span></li>)}</ul>
        : <button type="button" className="boton chiquito suave" onClick={() => { const si = !m.hecha; intentar(cambiar(ruta, { hecha: si })); if (si) { fiesta(6); avisar("¡Meta cumplida! +100"); } }}>{m.hecha ? "Todavía no" : "¡Ya la cumplí!"}</button>}
    </article>
  );
}
function FormaMeta({ m, listo, borrar }: { m?: Con<Meta>; listo: () => void; borrar: (m: Con<Meta>) => void }) {
  const [t, setT] = useState(m?.t ?? ""), [cat, setCat] = useState(m?.cat ?? "yo"), [pasos, setPasos] = useState(m?.pasos?.length ? m.pasos : [{ t: "" }, { t: "" }, { t: "" }]);
  const limpios = pasos.map(p => ({ t: p.t.trim().slice(0, 120), si: !!p.si })).filter(p => p.t);
  return (
    <form onSubmit={e => { e.preventDefault(); if (!t.trim()) return; const d = { t: t.trim().slice(0, 100), cat, pasos: limpios }; toque([10, 40, 14]); intentar<unknown>(m ? cambiar(`${R.metas()}/${m.id}`, d) : agregar(R.metas(), { ...d, hecha: false, at: ahora() }), m ? "Meta guardada" : "Nueva banderita en tu montaña"); listo(); }}>
      <label className="campo"><span>¿Qué quieres lograr?</span><input className="caja" value={t} maxLength={100} onChange={e => setT(e.target.value)} placeholder="Por ejemplo: terminar la prepa" autoComplete="off" /></label>
      <div className="campo"><span>¿De qué es?</span><div className="fichas">{CATS.map(([k, n, e]) => <button key={k} type="button" className="ficha" aria-pressed={cat === k} onClick={() => setCat(k)}>{e} {n}</button>)}</div></div>
      <div className="campo"><span>Los pasos</span><small>Cosas chiquitas que puedas palomear. Puedes dejarla sin pasos.</small>
        {pasos.map((p, i) => <div key={i} className="p-fila"><input className="caja" value={p.t} maxLength={120} placeholder={`Paso ${i + 1}`} onChange={e => setPasos(pasos.map((x, k) => (k === i ? { ...x, t: e.target.value } : x)))} aria-label={`Paso ${i + 1}`} />{pasos.length > 1 && <button type="button" className="redondo" onClick={() => setPasos(pasos.filter((_, k) => k !== i))} aria-label={`Quitar el paso ${i + 1}`}><X /></button>}</div>)}
        {pasos.length < 12 && <button type="button" className="boton chiquito suave" onClick={() => setPasos([...pasos, { t: "" }])}><Plus />Otro paso</button>}
      </div>
      <button type="submit" className="boton ancho" disabled={!t.trim()}>{m ? "Guardar" : "Poner la banderita"}</button>
      {m && <button type="button" className="boton peligro ancho" style={{ marginTop: ".6rem" }} onClick={() => borrar(m)}><Trash2 />Quitar la meta</button>}
    </form>
  );
}

/* ===================== El año en cuadritos ===================== */
function ElAno({ plan, abrir }: { plan: P; abrir: (d: string) => void }) {
  const hoy = idDia(), [ano, setAno] = useState(new Date().getFullYear());
  const dias = useMemo(() => Array.from({ length: 12 }, (_, m) => { const n = new Date(ano, m + 1, 0).getDate(), ini = (new Date(ano, m, 1).getDay() + 6) % 7; return { m, ini, dias: Array.from({ length: n }, (_, i) => idDia(new Date(ano, m, i + 1))) }; }), [ano]);
  const nivel = (d: string) => Math.min(3, plan.hechasPorDia.get(d) ?? 0), conAlgo = [...plan.hechasPorDia.keys()].filter(k => k.startsWith(String(ano))).length;
  return (
    <div className="p-ano">
      <div className="p-ano-arriba"><button type="button" className="redondo" onClick={() => setAno(ano - 1)} aria-label="Año anterior"><ChevronLeft /></button><h2>{ano}</h2><button type="button" className="redondo" onClick={() => setAno(ano + 1)} aria-label="Año siguiente"><ChevronRight /></button></div>
      <p className="tenue centro">{conAlgo ? `${conAlgo} ${conAlgo === 1 ? "día" : "días"} con algo hecho. Toca un día para verlo.` : "Cada día que hagas algo se pinta. Toca un día para verlo."}</p>
      <div className="p-meses">{dias.map(({ m, ini, dias: ds }) => (
        <section key={m} className="p-mes"><h3>{mayus(MESES[m])}</h3>
          <div className="p-cuadros">{["L", "M", "M", "J", "V", "S", "D"].map((x, i) => <b key={i}>{x}</b>)}{Array.from({ length: ini }, (_, i) => <span key={"v" + i} />)}{ds.map((d, i) => <button key={d} type="button" data-n={nivel(d)} data-hoy={d === hoy || undefined} onClick={() => abrir(d)} aria-label={`${i + 1} de ${MESES[m]}: ${plan.hechasPorDia.get(d) ?? 0} ${(plan.hechasPorDia.get(d) ?? 0) === 1 ? "cosa hecha" : "cosas hechas"}`}>{i + 1}</button>)}</div>
        </section>
      ))}</div>
      <div className="p-leyenda" aria-hidden="true"><span>Nada</span>{[0, 1, 2, 3].map(n => <i key={n} data-n={n} />)}<span>Mucho</span></div>
    </div>
  );
}

/* ===================== Tablero de sueños ===================== */
function Tablero() {
  const plan = usePlanTablero(), [forma, setForma] = useState<{ n?: Con<Nota> } | null>(null), uf = useRef(forma); if (forma) uf.current = forma;
  return (
    <div className="p-tablero">
      <p className="entrada">Lo que quieres ver en tu año: lugares, cosas, cómo te quieres sentir.</p>
      {plan === undefined ? <Cargando /> : plan.length ? <div className="p-notas">{plan.map((n, i) => <button key={n.id} type="button" className="p-nota-t" style={{ background: COLORES_NOTA[n.c % COLORES_NOTA.length], ["--g" as any]: `${((i * 37) % 7) - 3}deg` }} onClick={() => setForma({ n })}><span className="p-emoji">{n.e}</span><span>{n.t}</span></button>)}</div>
        : <div className="vacio"><p>Tu tablero está en blanco. Pon lo primero que sueñas para este año.</p></div>}
      <button type="button" className="boton ancho" style={{ marginTop: "1.2rem" }} onClick={() => setForma({})}><Plus />Poner algo en el tablero</button>
      <Hoja abierta={!!forma} cerrar={() => setForma(null)} titulo={uf.current?.n ? "Cambiar" : "Algo para tu tablero"}><FormaNota key={uf.current?.n?.id ?? "n"} n={uf.current?.n} listo={() => setForma(null)} /></Hoja>
    </div>
  );
}
const usePlanTablero = () => useCol<Nota>(R.tablero(), { por: "at" }).valor;
function FormaNota({ n, listo }: { n?: Con<Nota>; listo: () => void }) {
  const [t, setT] = useState(n?.t ?? ""), [e, setE] = useState(n?.e ?? "✨"), [c, setC] = useState(n?.c ?? Math.floor(Math.random() * COLORES_NOTA.length));
  return (
    <form onSubmit={ev => { ev.preventDefault(); if (!t.trim()) return; const d = { t: t.trim().slice(0, 140), e, c }; toque(8); intentar<unknown>(n ? cambiar(`${R.tablero()}/${n.id}`, d) : agregar(R.tablero(), { ...d, at: ahora() })); listo(); }}>
      <div className="p-nota-t grande" style={{ background: COLORES_NOTA[c] }}><span className="p-emoji">{e}</span><span>{t || "Así se va a ver"}</span></div>
      <label className="campo"><span>¿Qué sueñas?</span><textarea className="caja" rows={2} value={t} maxLength={140} onChange={x => setT(x.target.value)} placeholder="Por ejemplo: viajar a la playa con Luis" /></label>
      <div className="campo"><span>Un dibujito</span><div className="p-emojis">{EMOJIS.map(x => <button key={x} type="button" aria-pressed={e === x} onClick={() => setE(x)}>{x}</button>)}</div></div>
      <div className="campo"><span>El color</span><div className="p-colores">{COLORES_NOTA.map((x, i) => <button key={x} type="button" aria-pressed={c === i} style={{ background: x }} onClick={() => setC(i)} aria-label={`Color ${i + 1}`} />)}</div></div>
      <button type="submit" className="boton ancho" disabled={!t.trim()}>Guardar</button>
      {n && <button type="button" className="boton peligro ancho" style={{ marginTop: ".6rem" }} onClick={() => { intentar(quitar(`${R.tablero()}/${n.id}`)); listo(); }}><Trash2 />Quitarlo del tablero</button>}
    </form>
  );
}
