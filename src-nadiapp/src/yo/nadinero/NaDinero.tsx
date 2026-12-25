import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CalendarRange, ChartNoAxesColumn, Check, ChevronDown, CircleHelp, Copy, CreditCard, Plus, Settings2, Trash2, WalletMinimal, X } from "lucide-react";
import { Cabeza, Cargando, Llave } from "@/piezas/comunes";
import { Hoja } from "@/piezas/Hoja";
import { avisar } from "@/piezas/avisos";
import { chispasEn, fiesta } from "@/piezas/chispas";
import { useYo } from "@/nube/sesion";
import { nuevoId } from "@/util/azar";
import { toque } from "@/util/toque";
import { mayus } from "@/util/fechas";
import { activos, COLORES, D3, delMes, deMk, deQuincena, DIA, dias, dk, exacto, extraDe, festivosDe, fijosMes, hoy, M3, MES, meses13, mk, num, pagoDe, pesos, proximo, proximos30, quincenas, sueldoDe, termina, tintaPara, todos, VACIO, type Credito, type Estado, type Gasto, type Pago, type Quincena } from "./cuentas";
import { guardar, useDinero } from "./datos";
import { Frasco } from "./Frasco";
import "../dentro.css";
import "./dinero.css";

const TEMAS: Record<string, [string, string]> = { Verde: ["#1d7a4c", "#74d3a0"], Turquesa: ["#007c86", "#6fd0d6"], Azul: ["#295cb3", "#93b7f7"], Morado: ["#8c2e73", "#e795d1"], Rosa: ["#c22f70", "#ff8cb8"], Negro: ["#3d3559", "#cfc6ea"] };
const TABS = [["inicio", "Inicio", WalletMinimal], ["creditos", "Créditos", CreditCard], ["quincenas", "Quincenas", CalendarRange], ["meses", "Meses", ChartNoAxesColumn]] as const;
type Abrir = (h: { que: "credito" | "gasto" | "mes"; id?: string } | null) => void;
const enDias = (n: number) => (n === 0 ? "hoy" : n === 1 ? "mañana" : `en ${n} días`), nd = (n: number) => `${n} ${n === 1 ? "día" : "días"}`;
const larga = (d: Date) => `${DIA[d.getDay()]} ${d.getDate()} de ${MES[d.getMonth()]}`, corta = (d: Date) => `${D3[d.getDay()]} ${d.getDate()} ${M3[d.getMonth()]}`;

export default function NaDinero() {
  const s = useDinero(), [t, setT] = useState<string>("inicio"), [h, setH] = useState<Parameters<Abrir>[0]>(null), [guia, setGuia] = useState(false), ult = useRef(h); if (h) ult.current = h;
  const tema = TEMAS[s?.tema ?? "Verde"] ?? TEMAS.Verde;
  useEffect(() => { const e = document.documentElement; e.dataset.dinero = ""; e.style.setProperty("--d1", tema[0]); e.style.setProperty("--d2", tema[1]); return () => { delete e.dataset.dinero; }; }, [tema]);
  if (s === undefined) return <main className="pagina"><Cabeza casa="yo" /><Cargando /></main>;
  if (!s) return <Empezar />;
  const va = (k: string) => { toque(5); setT(k); scrollTo(0, 0); }, a = ult.current;
  return (
    <main className="dinero">
      <div className={`pagina sin-barra t-${t}`}>
        <Cabeza casa="yo" centro={<b className="marca-luna">NaDinero</b>} alRegresar={t === "ajustes" ? () => va("inicio") : undefined} derecha={t === "ajustes" ? <span style={{ width: "2.75rem", display: "block" }} /> : <button type="button" className="redondo" aria-label="Ajustes de NaDinero" onClick={() => va("ajustes")}><Settings2 /></button>} />
        {t === "inicio" && <Inicio s={s} va={va} abrir={setH} />}{t === "creditos" && <Creditos s={s} abrir={setH} />}{t === "quincenas" && <Quincenas s={s} />}{t === "meses" && <Meses s={s} abrir={setH} />}{t === "ajustes" && <Ajustes s={s} guia={() => setGuia(true)} />}
      </div>
      <nav className="luna-nav" aria-label="NaDinero">{TABS.map(([k, n, I]) => <button key={k} type="button" aria-current={t === k ? "page" : undefined} onClick={() => va(k)}><I /><span>{n}</span></button>)}</nav>
      <Hoja abierta={h?.que === "credito"} cerrar={() => setH(null)} clase="ancha" titulo={a?.id ? "Cambiar crédito" : "Nuevo crédito"}>{a?.que === "credito" && <EditarCredito key={a.id ?? "n"} s={s} id={a.id} listo={() => setH(null)} />}</Hoja>
      <Hoja abierta={h?.que === "gasto"} cerrar={() => setH(null)} titulo={a?.id ? "Cambiar gasto" : "Nuevo gasto fijo"}>{a?.que === "gasto" && <EditarGasto key={a.id ?? "n"} s={s} id={a.id} listo={() => setH(null)} />}</Hoja>
      <Hoja abierta={h?.que === "mes"} cerrar={() => setH(null)} titulo={a?.que === "mes" && a.id ? mayus(`${MES[deMk(a.id).getMonth()]} ${deMk(a.id).getFullYear()}`) : ""}>{a?.que === "mes" && <EditarMes key={a.id} s={s} k={a.id!} listo={() => setH(null)} />}</Hoja>
      <Hoja abierta={guia} cerrar={() => setGuia(false)} titulo="Cómo se usa"><Guia /></Hoja>
    </main>
  );
}

/* ---------- Marcar un pago ---------- */
function marcar(s: Estado, p: Pago, el?: Element | null) {
  toque(p.listo ? 6 : [10, 40, 14]);
  const pagados = { ...s.pagados }; if (p.listo) delete pagados[p.clave]; else pagados[p.clave] = true;
  const n = { ...s, pagados }, c = s.creditos.find(x => x.id === p.id), debe = c && num(c.debo); guardar(n);
  if (p.listo) return avisar("Quedó como pendiente");
  chispasEn(el, { cuantas: 14, formas: ["estrella", "corazon"], fuerza: .7 });
  if (p.tipo === "credito" && c && debe) avisar(`Pagado: ${p.que}`, { texto: "Restar a mi deuda", hacer: () => { const debo = Math.max(0, Math.round((debe - p.monto) * 100) / 100); guardar({ ...n, creditos: n.creditos.map(x => (x.id === c.id ? { ...x, debo } : x)) }); if (debo === 0) { fiesta(); avisar(`Terminaste de pagar ${c.nombre}`); } else avisar(`Ahora debes ${exacto(debo)}`); } });
  else avisar(`Pagado: ${p.que}`);
}
const Palomita = ({ s, p }: { s: Estado; p: Pago }) => <button type="button" className="palomita" aria-pressed={p.listo} aria-label={p.listo ? `${p.que}: pagado` : `Ya pagué ${p.que}`} onClick={e => marcar(s, p, e.currentTarget)}><i><Check strokeWidth={3.2} /></i></button>;

/* ---------- Inicio ---------- */
function Inicio({ s, va, abrir }: { s: Estado; va: (k: string) => void; abrir: Abrir }) {
  const t = hoy(), d = delMes(s, t), p = proximos30(s), falta = p.filter(x => !x.listo).reduce((n, x) => n + x.monto, 0), l = useMemo(() => todos(s), [s]), qs = quincenas(s), q = qs.find(x => x.pago >= t), r = q && deQuincena(s, q, l);
  const usa = Object.keys(s.pagados ?? {}).length > 0, atras = usa ? l.filter(x => { const n = dias(x.fecha, t); return n > 0 && n <= 6 && !x.listo; }) : [];
  return (
    <>
      <section className="del-mes"><Frasco cred={d.cred} fijos={d.fijos} entra={d.entra} />
        <div><p>{d.queda < 0 ? `En ${MES[t.getMonth()]} te faltan` : `En ${MES[t.getMonth()]} te quedan`}</p><strong className={d.queda < 0 ? "falta" : ""}>{pesos(Math.abs(d.queda))}</strong><small>de {pesos(d.entra)} que te entran</small>
          <dl>{d.queda > 0 && <div className="m"><dt>Te queda</dt><dd>{pesos(d.queda)}</dd></div>}<div className="g"><dt>Gastos fijos</dt><dd>{pesos(d.fijos)}</dd></div><div className="c"><dt>Créditos</dt><dd>{pesos(d.cred)}</dd></div></dl></div></section>
      <div className="d-pagos">{atras.length > 0 && <section className="seccion"><h2>¿Ya pagaste esto?</h2><ul className="pagos">{atras.map(x => <FilaPago key={x.clave} s={s} p={x} falta={-dias(x.fecha, t)} />)}</ul></section>}
      <section className="seccion"><div className="renglon"><h2>Lo que sigue por pagar</h2></div>
        {p.length ? <><p className="tenue" style={{ margin: "-.5rem 0 .8rem" }}>{falta ? `${pesos(falta)} en los próximos 30 días` : "Ya pagaste todo lo de los próximos 30 días"}</p><ul className="pagos">{p.map(x => <FilaPago key={x.clave} s={s} p={x} falta={x.falta} />)}</ul></>
          : <div className="sin-pagos"><p className="tenue">No tienes pagos en los próximos 30 días.</p><button type="button" className="boton suave" onClick={() => abrir({ que: "credito" })}><Plus />Agregar un crédito</button></div>}</section></div>
      {q && r && <button type="button" className="quincena-sig" onClick={() => va("quincenas")}><h2>Tu próxima quincena</h2><p>{mayus(larga(q.pago))}, {enDias(dias(t, q.pago))}</p><Tres e={r.entra} p={r.total} q={r.queda} /></button>}
    </>
  );
}
const Tres = ({ e, p, q }: { e: number; p: number; q: number }) => <span className="tres"><span><small>Te entra</small><b>{pesos(e)}</b></span><span><small>Pagas</small><b>{pesos(p)}</b></span><span><small>{q < 0 ? "Te falta" : "Te queda"}</small><b className={q < 0 ? "falta" : "bien"}>{pesos(Math.abs(q))}</b></span></span>;
function FilaPago({ s, p, falta }: { s: Estado; p: Pago; falta: number }) {
  return <li className={`${p.listo ? "listo" : falta < 0 ? "tarde" : falta <= 4 ? `f${falta}` : ""}`}><span className="dia-d" aria-hidden="true"><small>{M3[p.fecha.getMonth()]}</small><b>{p.fecha.getDate()}</b></span><span className="medio"><b>{p.que}</b><small>{p.listo ? "Pagado" : falta < 0 ? `Tocaba hace ${nd(-falta)}` : mayus(falta < 2 ? enDias(falta) : `${DIA[p.fecha.getDay()]}, ${enDias(falta)}`)}</small></span><b className="monto">{exacto(p.monto)}</b><Palomita s={s} p={p} /></li>;
}

/* ---------- Créditos y gastos fijos ---------- */
function Creditos({ s, abrir }: { s: Estado; abrir: Abrir }) {
  const [g, setG] = useState(false), t = hoy(), act = activos(s), pau = s.creditos.filter(c => c.pausado), debo = (l: Credito[]) => l.reduce((n, c) => n + (num(c.debo) || 0), 0);
  return (
    <>
      <div className="fichas" role="tablist" style={{ marginBottom: "1.4rem" }}><button type="button" className="ficha" role="tab" aria-selected={!g} onClick={() => setG(false)}>Créditos</button><button type="button" className="ficha" role="tab" aria-selected={g} onClick={() => setG(true)}>Gastos fijos</button></div>
      {!g ? <>
        <div className="d-total"><p className="tenue">Debes en total</p><p className="cifra">{pesos(debo(s.creditos))}</p>{pau.length > 0 && <p className="tenue">{pesos(debo(act))} sin contar lo que está en pausa.</p>}</div>
        {act.length > 0 && <div className="cartera">{act.map(c => <Tarjeta key={c.id} c={c} t={t} abrir={abrir} />)}</div>}
        {!s.creditos.length && <p className="tenue" style={{ margin: "1.2rem 0" }}>Agrega lo que debes (una tarjeta, un préstamo) y aquí ves cuánto pagas cada mes y cuándo terminas.</p>}
        <button type="button" className="boton ancho" style={{ marginTop: "1.2rem" }} onClick={() => abrir({ que: "credito" })}><Plus />Agregar crédito</button>
        {pau.length > 0 && <section className="seccion"><h2>En pausa</h2><p className="tenue" style={{ margin: "-.5rem 0 .8rem" }}>No cuentan en ninguna cuenta hasta que los actives.</p><div className="lista">{pau.map(c => <button key={c.id} type="button" className="fila" onClick={() => abrir({ que: "credito", id: c.id })}><i className="pinta" style={{ background: c.color }} /><span className="medio"><b>{c.nombre}</b>{num(c.debo) != null && <small>Debes {exacto(num(c.debo)!)}</small>}</span></button>)}</div></section>}
      </> : <>
        <p className="tenue">Cada mes se van</p><p className="cifra">{pesos(fijosMes(s))}</p>
        {s.gastos.length > 0 && <div className="lista" style={{ marginTop: "1.2rem" }}>{s.gastos.map(x => <button key={x.id} type="button" className="fila" onClick={() => abrir({ que: "gasto", id: x.id })}><span className="medio"><b>{x.nombre}</b><small>{x.dia ? `Cada día ${x.dia}, ${enDias(dias(t, proximo(x.dia)))}` : "Sin día de pago"}{x.nota ? `. ${x.nota}` : ""}</small></span><b>{exacto(num(x.monto) || 0)}</b></button>)}</div>}
        <button type="button" className="boton ancho" style={{ margin: "1.2rem 0" }} onClick={() => abrir({ que: "gasto" })}><Plus />Agregar gasto fijo</button>
        <p className="chico tenue">Los que no tienen día de pago se reparten mitad y mitad entre las dos quincenas.</p>
      </>}
    </>
  );
}
function Tarjeta({ c, t, abrir }: { c: Credito; t: Date; abrir: Abrir }) {
  const f = c.dia ? proximo(c.dia) : null, m = f ? pagoDe(c, f) : 0, debe = num(c.debo), lim = num(c.limite), tar = c.tipo === "Tarjeta", pct = lim && debe != null ? Math.max(0, Math.min(1, tar ? debe / lim : 1 - debe / lim)) : null, fin = termina(c), color = /^#[0-9a-f]{6}$/i.test(c.color ?? "") ? c.color : "#5a8cf2", ti = tintaPara(color);
  return (
    <button type="button" className={`tarjeta ${ti === "#fff" ? "clara" : ""}`} style={{ background: color, color: ti }} onClick={() => abrir({ que: "credito", id: c.id })}>
      <span className="t1"><b>{c.nombre}</b><b>{m > 0 ? exacto(m) : "Sin pago"}</b></span>
      <span className="t2"><span>{m > 0 && f ? `${mayus(corta(f))}, ${enDias(dias(t, f))}` : c.dia ? `Se paga los días ${c.dia}` : ""}</span>{debe != null && <span>Debes {pesos(debe)}</span>}</span>
      {pct != null && <span className="t3"><i><i style={{ width: `${Math.max(3, pct * 100)}%` }} /></i><small>{tar ? `Usas ${Math.round(pct * 100)}% de tu límite` : `Llevas ${Math.round(pct * 100)}% pagado`}</small></span>}
      {fin && "mes" in fin && <small className="t4">Con tus pagos apuntados lo terminas en {MES[fin.mes.getMonth()]} de {fin.mes.getFullYear()}, sin contar intereses</small>}
    </button>
  );
}

/* ---------- Quincenas ---------- */
function Quincenas({ s }: { s: Estado }) {
  const t = hoy(), l = useMemo(() => todos(s), [s]), qs = quincenas(s), sig = qs.findIndex(q => q.pago >= t), [viejas, setViejas] = useState(false), [ab, setAb] = useState<string | null>(sig >= 0 ? dk(qs[sig].nominal) : null); let ac = 0;
  const filas = qs.map((q, i) => { const r = deQuincena(s, q, l); ac += r.queda; return { q, r, ac, i }; }), pasadas = filas.filter(x => x.q.fin <= t), max = Math.max(1, ...filas.map(x => Math.max(x.r.entra, x.r.total)));
  return (
    <>
      <h1 className="titulo">Por quincena</h1><p className="entrada">Te pagan los días 5 y 20, o el siguiente día hábil.</p>
      {pasadas.length > 0 && <button type="button" className="enlace" onClick={() => setViejas(!viejas)}>{viejas ? "Esconder lo que ya pasó" : pasadas.length === 1 ? "Ver la que ya pasó" : `Ver las ${pasadas.length} que ya pasaron`}</button>}
      <p className="q-leyenda"><span>Te entra</span><span>Pagas</span></p><ul className="quincenas">{filas.filter(x => viejas || x.q.fin > t).map(x => <Quin key={dk(x.q.nominal)} s={s} {...x} max={max} sig={x.i === sig} on={ab === dk(x.q.nominal)} abre={() => { toque(4); setAb(ab === dk(x.q.nominal) ? null : dk(x.q.nominal)); }} />)}</ul>
    </>
  );
}
function Quin({ s, q, r, ac, max, sig, on, abre }: { s: Estado; q: Quincena; r: ReturnType<typeof deQuincena>; ac: number; max: number; sig: boolean; on: boolean; abre: () => void }) {
  const k = dk(q.nominal), [e, setE] = useState(r.extra ? String(r.extra) : ""), pon = () => { const v = num(e), x = { ...s.extraQ }; if (v) x[k] = v; else delete x[k]; if ((s.extraQ?.[k] ?? 0) !== (v ?? 0)) guardar({ ...s, extraQ: x }, "Guardado"); };
  return (
    <li className={sig ? "sig" : ""}>
      <button type="button" className="q-cabeza" aria-expanded={on} onClick={abre}><span className="q-dia"><b>{q.pago.getDate()}</b><small>{M3[q.pago.getMonth()]}</small></span><span className="q-barras" aria-hidden="true"><i style={{ width: `${(r.entra / max) * 100}%` }} /><i style={{ width: `${Math.max(.5, (r.total / max) * 100)}%` }} /></span><span className="q-queda"><small>{r.queda < 0 ? "Te falta" : "Te queda"}</small><b className={r.queda < 0 ? "falta" : ""}>{pesos(Math.abs(r.queda))}</b></span><ChevronDown /></button>
      <AnimatePresence initial={false}>{on && <motion.div className="q-dentro" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: .26, ease: [.2, .75, .2, 1] }}><div>
        <p className="tenue">{sig ? "La que sigue: " : ""}{larga(q.pago)}</p><Tres e={r.entra} p={r.total} q={r.queda} />
        <ul className="pagos chicos">{r.items.map(p => <li key={p.clave} className={p.listo ? "listo" : ""}><i className="pinta" style={{ background: p.color }} /><span className="medio"><b>{p.que}</b><small>{mayus(corta(p.fecha))}</small></span><b className="monto">{exacto(p.monto)}</b><Palomita s={s} p={p} /></li>)}{r.sd > 0 && <li><i className="pinta" style={{ background: "var(--fijos)" }} /><span className="medio"><b>Gastos fijos sin día</b><small>La mitad del mes</small></span><b className="monto">{exacto(r.sd)}</b><span style={{ width: "2.75rem" }} /></li>}{!r.items.length && !r.sd && <li><span className="medio tenue">Nada que pagar en esta quincena.</span></li>}</ul>
        <label className="extra"><span>Dinero extra que te llega</span><span className="con-peso"><input className="caja" inputMode="decimal" value={e} placeholder="0" onChange={x => setE(x.target.value)} onBlur={pon} onKeyDown={x => x.key === "Enter" && x.currentTarget.blur()} /></span></label>
        <p className="chico tenue">Si guardas lo que te sobra desde que empezó tu plan, aquí llevarías {ac < 0 ? `${pesos(-ac)} en contra` : pesos(ac)}.</p></div></motion.div>}</AnimatePresence>
    </li>
  );
}

/* ---------- Mes por mes ---------- */
function Meses({ s, abrir }: { s: Estado; abrir: Abrir }) {
  let ac = 0; const f = meses13(s).map(m => { const d = delMes(s, m); ac += d.queda; return { m, k: mk(m), ...d, ac }; }), act = mk(hoy()), [k, setK] = useState(f.some(x => x.k === act) ? act : f[0].k), x = f.find(z => z.k === k) ?? f[0];
  const top = Math.max(0, ...f.map(z => z.queda)), bajo = Math.max(0, ...f.map(z => -z.queda)), tot = top + bajo || 1, A = 168, cero = (top / tot) * A;
  return (
    <>
      <h1 className="titulo">Mes por mes</h1><p className="entrada">Lo que te queda cada mes. Toca uno para verlo.</p>
      <div className="g-meses" style={{ height: A + 26 }}><i className="cero" style={{ top: cero }} />{f.map(z => { const h = Math.max(3, (Math.abs(z.queda) / tot) * A); return <button key={z.k} type="button" aria-pressed={z.k === k} aria-label={`${MES[z.m.getMonth()]}: ${pesos(z.queda)}`} onClick={() => { toque(4); setK(z.k); }}><i className={z.queda < 0 ? "neg" : ""} style={z.queda < 0 ? { top: cero + 1, height: h } : { top: cero - h, height: h }} /><small>{M3[z.m.getMonth()].slice(0, 1)}</small></button>; })}</div>
      <div className="d-mes"><section className="un-mes"><h2>{mayus(MES[x.m.getMonth()])} {x.m.getFullYear()}</h2><dl className="luna-datos"><div><dt>Te entra</dt><dd>{pesos(x.entra)}</dd></div><div><dt>Créditos</dt><dd>{pesos(x.cred)}</dd></div><div><dt>Gastos fijos</dt><dd>{pesos(x.fijos)}</dd></div><div><dt>{x.queda < 0 ? "Te falta" : "Te queda"}</dt><dd className={x.queda < 0 ? "falta" : "bien"}>{pesos(Math.abs(x.queda))}</dd></div><div><dt>Juntado hasta ahí</dt><dd className={x.ac < 0 ? "falta" : ""}>{pesos(x.ac)}</dd></div></dl><button type="button" className="boton suave ancho" onClick={() => abrir({ que: "mes", id: x.k })}>Cambiar sueldo o extra</button></section>
      <section className="seccion"><h2>Todo el plan</h2><table className="plan"><thead><tr><th>Mes</th><th>Te queda</th><th>Juntado</th></tr></thead><tbody>{f.map(z => <tr key={z.k} className={z.k === act ? "ahora" : ""}><th>{mayus(M3[z.m.getMonth()])} {z.m.getFullYear()}</th><td className={z.queda < 0 ? "falta" : ""}>{pesos(z.queda)}</td><td className={z.ac < 0 ? "falta" : ""}>{pesos(z.ac)}</td></tr>)}</tbody></table><p className="chico tenue" style={{ marginTop: ".8rem" }}>“Juntado” es lo que llevarías si guardas todo lo que te sobra.</p></section></div>
    </>
  );
}

/* ---------- Ajustes ---------- */
function Ajustes({ s, guia }: { s: Estado; guia: () => void }) {
  const [su, setSu] = useState(String(s.sueldoBase || "")), [f, setF] = useState(""), [n, setN] = useState(""), fs = [...(s.festivos ?? [])].sort((a, b) => a.f.localeCompare(b.f)), faltan = festivosDe(hoy().getFullYear()).filter(x => !fs.some(y => y.f === x.f));
  return (
    <>
      <h1 className="titulo">Ajustes de NaDinero</h1>
      <div className="en-dos"><div>
      <label className="campo" style={{ marginTop: "1.2rem" }}><span>Tu sueldo normal al mes</span><span className="con-peso"><input className="caja" inputMode="decimal" value={su} onChange={e => setSu(e.target.value)} onBlur={() => { const v = num(su); if (v != null && v !== s.sueldoBase) guardar({ ...s, sueldoBase: v }, "Sueldo guardado"); }} /></span><small>Si un mes te cae diferente, lo cambias en Meses.</small></label>
      <label className="campo"><span>Mes en que empieza tu plan</span><input className="caja" type="month" value={s.inicio} onChange={e => e.target.value && guardar({ ...s, inicio: e.target.value }, "Listo")} /></label>
      <p style={{ fontWeight: 600, fontSize: ".92rem", marginBottom: ".5rem" }}>Color de tu NaDinero</p>
      <div className="d-temas" role="radiogroup" aria-label="Color">{Object.entries(TEMAS).map(([k, c]) => <button key={k} type="button" role="radio" aria-checked={(s.tema ?? "Verde") === k} aria-label={k} style={{ background: c[0] }} onClick={() => { toque(6); guardar({ ...s, tema: k }); }} />)}</div></div>
      <section className="seccion"><h2>Días festivos</h2><p className="tenue" style={{ margin: "-.5rem 0 .8rem" }}>Si tu quincena cae en uno, se pasa al siguiente día hábil.</p>
        <div className="lista">{fs.map(x => { const d = new Date(x.f + "T12:00"); return <div key={x.f} className="fila" style={{ minHeight: "3rem", padding: ".3rem .4rem .3rem 1rem" }}><span className="medio"><b>{x.n}</b><small>{mayus(corta(d))} {d.getFullYear()}</small></span><button type="button" className="redondo" aria-label={`Quitar ${x.n}`} onClick={() => { guardar({ ...s, festivos: s.festivos!.filter(y => y.f !== x.f) }); avisar("Se quitó", { texto: "Deshacer", hacer: () => guardar(s) }); }}><X style={{ width: "1.1rem" }} /></button></div>; })}</div>
        {faltan.length > 0 && <button type="button" className="boton suave ancho" style={{ marginTop: ".8rem" }} onClick={() => guardar({ ...s, festivos: [...fs, ...faltan] }, "Festivos agregados")}>Poner los festivos que faltan</button>}
        <div className="dos" style={{ marginTop: "1rem" }}><input className="caja" type="date" value={f} onChange={e => setF(e.target.value)} aria-label="Fecha del festivo" /><input className="caja" value={n} onChange={e => setN(e.target.value)} placeholder="Qué se celebra" aria-label="Nombre del festivo" /></div><button type="button" className="boton linea ancho" style={{ marginTop: ".6rem" }} disabled={!f} onClick={() => { guardar({ ...s, festivos: [...(s.festivos ?? []).filter(x => x.f !== f), { f, n: n.trim() || "Festivo" }] }, "Festivo agregado"); setF(""); setN(""); }}>Agregar otro festivo</button></section></div>
      <button type="button" className="boton suave ancho" style={{ marginTop: "2rem" }} onClick={guia}><CircleHelp />Cómo se usa NaDinero</button>
    </>
  );
}
const Guia = () => <div className="guia-d">
  <h3>Inicio</h3><p>Lo que te queda este mes y lo que tienes que pagar en los próximos 30 días. Mientras más cerca está un pago, más fuerte se pinta. Cuando pagues algo, toca su palomita.</p>
  <h3>Créditos</h3><p>Toca una tarjeta para poner lo que pagas cada mes, lo que debes y su día de pago. Si por ahora no la vas a pagar, ponla en pausa y deja de contar.</p>
  <h3>Quincenas</h3><p>Cada pago sale de la quincena que te cae antes. Si en una te llega un extra, escríbelo ahí.</p>
  <h3>Meses</h3><p>Toca un mes para ver sus cuentas o cambiar el sueldo si te cayó diferente.</p><p className="tenue">Todo se guarda solo, aunque cierres la app o cambies de celular.</p></div>;

/* ---------- Hojas para cambiar cosas ---------- */
const Peso = ({ v, c, ph = "0", l }: { v: string; c: (v: string) => void; ph?: string; l?: string }) => <span className="con-peso"><input className="caja" inputMode="decimal" value={v} onChange={e => c(e.target.value)} placeholder={ph} aria-label={l} /></span>;
const Pie = ({ borrar, listo }: { borrar?: () => void; listo: () => void }) => <div className="guardar-l">{borrar && <button type="button" className="redondo" aria-label="Borrar" onClick={borrar}><Trash2 /></button>}<button type="button" className="boton ancho" onClick={listo}>Guardar</button></div>;
const txt = (n: unknown) => (n == null || n === "" ? "" : String(n));
function EditarCredito({ s, id, listo }: { s: Estado; id?: string; listo: () => void }) {
  const c = s.creditos.find(x => x.id === id), ms = meses13(s), [n, setN] = useState(c?.nombre ?? ""), [tipo, setTipo] = useState<Credito["tipo"]>(c?.tipo === "Tarjeta" ? "Tarjeta" : "Préstamo"), [dia, setDia] = useState(txt(c?.dia)), [debo, setDebo] = useState(txt(c?.debo)), [lim, setLim] = useState(txt(c?.limite)), [color, setColor] = useState(c?.color ?? COLORES[s.creditos.length % COLORES.length]), [pau, setPau] = useState(!!c?.pausado), [p, setP] = useState<Record<string, string>>(() => Object.fromEntries(ms.map(m => [mk(m), txt(c?.pagos?.[mk(m)])])));
  const ok = () => {
    const d = parseInt(dia, 10); if (!n.trim()) return avisar("Ponle un nombre"); if (!(d >= 1 && d <= 31)) return avisar("El día de pago va del 1 al 31");
    const pagos: Record<string, number> = {}; for (const [k, v] of Object.entries(c?.pagos ?? {})) if (!(k in p)) pagos[k] = v; for (const [k, v] of Object.entries(p)) { const x = num(v); if (x) pagos[k] = x; }
    const x: Credito = { ...(c ?? {}), id: c?.id ?? nuevoId(), tipo, nombre: n.trim(), dia: d, color, debo: num(debo), limite: num(lim), pausado: pau, pagos };
    guardar({ ...s, creditos: c ? s.creditos.map(y => (y.id === c.id ? x : y)) : [...s.creditos, x] }, "Guardado"); listo();
  };
  const copiar = () => { const v = ms.map(m => p[mk(m)]).find(x => num(x)); if (!v) return avisar("Escribe primero un pago"); setP(Object.fromEntries(Object.entries(p).map(([k, x]) => [k, num(x) ? x : v]))); toque(8); };
  return (
    <div className="un-credito"><div>
      <label className="campo"><span>Nombre</span><input className="caja" value={n} onChange={e => setN(e.target.value)} placeholder="Por ejemplo, BBVA" maxLength={40} /></label>
      <div className="fichas" role="radiogroup" aria-label="Tipo" style={{ marginBottom: "1.05rem" }}>{(["Tarjeta", "Préstamo"] as const).map(x => <button key={x} type="button" role="radio" className="ficha" aria-checked={tipo === x} onClick={() => setTipo(x)}>{x}</button>)}</div>
      <div className="dos"><label className="campo"><span>Día de pago</span><input className="caja" inputMode="numeric" value={dia} onChange={e => setDia(e.target.value.replace(/\D/g, "").slice(0, 2))} placeholder="1 al 31" /></label><label className="campo"><span>Lo que debes hoy</span><Peso v={debo} c={setDebo} /></label></div>
      <label className="campo"><span>{tipo === "Tarjeta" ? "Límite de la tarjeta" : "Cuánto te prestaron"}</span><Peso v={lim} c={setLim} ph="Opcional" /></label></div>
      <div><h3 style={{ margin: ".6rem 0 .3rem" }}>Lo que vas a pagar cada mes</h3><div className="p-meses">{ms.map(m => <label key={mk(m)}><span>{mayus(M3[m.getMonth()])} {m.getFullYear()}</span><Peso v={p[mk(m)] ?? ""} c={v => setP({ ...p, [mk(m)]: v })} /></label>)}</div>
      <button type="button" className="enlace" onClick={copiar}><Copy />Repetir el primer pago en los vacíos</button></div>
      <div><div className="d-colores" role="radiogroup" aria-label="Color de la tarjeta">{COLORES.map(k => <button key={k} type="button" role="radio" aria-checked={color === k} aria-label={k} style={{ background: k }} onClick={() => { setColor(k); toque(4); }} />)}</div>
      <div className="lista"><div className="fila"><span className="medio"><b>En pausa</b><small>Deja de contar en todas las cuentas</small></span><Llave nombre="En pausa" si={pau} cambiar={setPau} /></div></div></div>
      <Pie listo={ok} borrar={c && (() => { guardar({ ...s, creditos: s.creditos.filter(x => x.id !== c.id) }); listo(); avisar(`Se borró ${c.nombre}`, { texto: "Deshacer", hacer: () => guardar(s) }); })} />
    </div>
  );
}
function EditarGasto({ s, id, listo }: { s: Estado; id?: string; listo: () => void }) {
  const g = s.gastos.find(x => x.id === id), [n, setN] = useState(g?.nombre ?? ""), [m, setM] = useState(txt(g?.monto)), [d, setD] = useState(txt(g?.dia)), [nota, setNota] = useState(g?.nota ?? "");
  const ok = () => { const v = num(m), dia = parseInt(d, 10); if (!n.trim()) return avisar("Ponle un nombre"); if (!v) return avisar("Escribe cuánto es"); if (d && !(dia >= 1 && dia <= 31)) return avisar("El día va del 1 al 31"); const x: Gasto = { ...(g ?? {}), id: g?.id ?? nuevoId(), nombre: n.trim(), monto: v, dia: dia >= 1 ? dia : null, nota: nota.trim() }; guardar({ ...s, gastos: g ? s.gastos.map(y => (y.id === g.id ? x : y)) : [...s.gastos, x] }, "Guardado"); listo(); };
  return <div><label className="campo"><span>Qué es</span><input className="caja" value={n} onChange={e => setN(e.target.value)} placeholder="Por ejemplo, el celular" maxLength={60} /></label><div className="dos"><label className="campo"><span>Cuánto al mes</span><Peso v={m} c={setM} /></label><label className="campo"><span>Día de pago</span><input className="caja" inputMode="numeric" value={d} onChange={e => setD(e.target.value.replace(/\D/g, "").slice(0, 2))} placeholder="Opcional" /></label></div><label className="campo"><span>Nota</span><input className="caja" value={nota} onChange={e => setNota(e.target.value)} placeholder="Opcional" maxLength={120} /></label><Pie listo={ok} borrar={g && (() => { guardar({ ...s, gastos: s.gastos.filter(x => x.id !== g.id) }); listo(); avisar(`Se borró ${g.nombre}`, { texto: "Deshacer", hacer: () => guardar(s) }); })} /></div>;
}
function EditarMes({ s, k, listo }: { s: Estado; k: string; listo: () => void }) {
  const m = deMk(k), [su, setSu] = useState(txt(sueldoDe(s, m))), [ex, setEx] = useState(txt(extraDe(s, m) || ""));
  const ok = () => { const a = num(su), e = num(ex), o: { sueldo?: number; extra?: number } = {}, ms = { ...s.meses }; if (a != null && a !== s.sueldoBase) o.sueldo = a; if (e) o.extra = e; if (Object.keys(o).length) ms[k] = o; else delete ms[k]; guardar({ ...s, meses: ms }, "Guardado"); listo(); };
  return <div><label className="campo"><span>Tu sueldo de este mes</span><Peso v={su} c={setSu} /></label><label className="campo"><span>Dinero extra</span><Peso v={ex} c={setEx} /><small>Aguinaldo, bonos, ventas.</small></label><Pie listo={ok} /></div>;
}

/* ---------- La primera vez ---------- */
function Empezar() {
  const { nombre } = useYo(), [v, setV] = useState("");
  return <main className="pagina sin-barra dinero"><Cabeza casa="yo" /><div style={{ width: "9rem", margin: "0 0 1rem" }}><Frasco cred={34} fijos={16} entra={100} /></div><h1 className="titulo">{nombre === "Nadia" ? "Tu dinero, sin sorpresas" : "El dinero de Nadia"}</h1><p className="entrada">Apunta cuánto te entra al mes y después agregas lo que pagas.</p><label className="campo"><span>Sueldo al mes</span><Peso v={v} c={setV} /></label><button type="button" className="boton ancho" disabled={!num(v)} onClick={() => guardar({ ...VACIO(), sueldoBase: num(v)! }, "Listo")}>Empezar</button></main>;
}
