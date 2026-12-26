/* El corazón del centro: todo lo que le puedes mandar a la otra persona */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, Send } from "lucide-react";
import { agregar, ahora, mas, poner, useDoc } from "@/nube";
import { useYo } from "@/nube/sesion";
import { Hoja } from "@/piezas/Hoja";
import { avisar, intentar } from "@/piezas/avisos";
import { chispas } from "@/piezas/chispas";
import { cerrarCapa, ir } from "@/ruta";
import { toque } from "@/util/toque";
import { suena } from "@/util/suena";
import { cuando, idDia, miles } from "@/util/fechas";
import { useCol } from "@/nube";
import { Cara } from "./caras";
import { ElegirAnimo } from "./PonerAnimo";
import { Cuaderno, type DatosDibujo } from "./Dibujo";
import { cabeza, FLORES } from "./flores";
import { escribirRamo, PAPELES, Ramo, TOPE, type Flores } from "./Ramo";
import { useEnVivo } from "./novedades";
import "./mandar.css";
import { contarle } from "@/avisos/cartero";

type Paso = "inicio" | "nota" | "dibujo" | "ramo" | "animo";
interface Pienso { nombre?: string; n?: number; ultimo?: any; fuerza?: number }
export const PAPEL = ["#fff6d8", "#fde1ea", "#e5dcfb", "#d8f0e4", "#dcebfa"];

export function Mandar({ abierta, cerrar }: { abierta: boolean; cerrar: () => void }) {
  const yo = useYo(), [paso, setPaso] = useState<Paso>("inicio");
  useEnVivo();
  useEffect(() => { if (abierta) setPaso("inicio"); }, [abierta]);
  const titulos: Record<Paso, string> = { inicio: `Para ${yo.otro}`, nota: "Una notita", dibujo: "Un dibujito", ramo: "Un ramo", animo: "¿Cómo andas?" };
  const listo = (t: string) => { cerrarCapa(); setTimeout(() => { avisar(t, undefined, "envia"); chispas(innerWidth / 2, innerHeight - 60, { cuantas: 26, fuerza: 1.2 }); }, 180); toque([8, 50, 14]); };
  return (
    <Hoja abierta={abierta} cerrar={cerrar} clase={`mandar m-${paso}`} titulo={<span className="con-atras">{paso !== "inicio" && <button type="button" className="redondo" onClick={() => setPaso("inicio")} aria-label="Regresar"><ChevronLeft strokeWidth={2.400} /></button>}{titulos[paso]}</span>}>
      {paso === "inicio" && <Inicio elegir={setPaso} />}
      {paso === "nota" && <Nota listo={listo} />}
      {paso === "dibujo" && <Dibujar listo={listo} />}
      {paso === "ramo" && <HacerRamo listo={listo} />}
      {paso === "animo" && <ElegirAnimo listo={() => listo("Listo, ya sabe cómo andas")} />}
    </Hoja>
  );
}

/* ---------- Pienso en ti: mientras más lo aprietas, más fuerte llega ---------- */
function Latido() {
  const yo = useYo(), mios = useDoc<Pienso>(`pienso/${yo.uid}`).valor, todos = useCol<Pienso>("pienso").valor, suyo = todos?.find(p => p.id !== yo.uid);
  const [carga, setCarga] = useState(0), [listo, setListo] = useState(false), b = useRef<HTMLButtonElement>(null), r = useRef({ id: 0, ini: 0, v: 0 });
  const empieza = () => {
    setListo(false); toque(8); suena("carga", 0); r.current.ini = performance.now(); let previo = 0;
    const f = (t: number) => { const v = Math.min(1, (t - r.current.ini) / 2300); r.current.v = v; setCarga(v); const q = Math.floor(v * 9); if (q > previo) { previo = q; toque(4 + q * 2); suena("carga", q); } if (v < 1) r.current.id = requestAnimationFrame(f); };
    cancelAnimationFrame(r.current.id); r.current.id = requestAnimationFrame(f);
  };
  const suelta = () => {
    if (!r.current.ini) return; cancelAnimationFrame(r.current.id); r.current.ini = 0;
    const fuerza = 1 + Math.round(r.current.v * 9), q = b.current!.getBoundingClientRect(); setCarga(0); r.current.v = 0;
    for (let i = 0; i < Math.min(5, Math.ceil(fuerza / 2)); i++) setTimeout(() => chispas(q.left + q.width / 2, q.top + q.height * .45, { cuantas: 8 + fuerza * 3, fuerza: .8 + fuerza * .08 }), i * 110);
    toque([10, 40, 10 + fuerza * 5]); suena("corazon");
    intentar(poner(`pienso/${yo.uid}`, { nombre: yo.nombre, n: mas(1), ultimo: ahora(), fuerza }).then(() => contarle("pienso"))).then(() => setListo(true));
  };
  useEffect(() => () => cancelAnimationFrame(r.current.id), []);
  return (
    <div className="latido">
      <button ref={b} type="button" style={{ ["--c" as any]: carga }} aria-label={`Decirle a ${yo.otro} que piensas en ${yo.esLuis ? "ella" : "él"}`}
        onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); empieza(); }} onPointerUp={suelta} onPointerCancel={suelta} onContextMenu={e => e.preventDefault()}
        onKeyDown={e => { if ((e.key === "Enter" || e.key === " ") && !e.repeat) { e.preventDefault(); empieza(); } }} onKeyUp={e => { if (e.key === "Enter" || e.key === " ") suelta(); }}>
        <svg viewBox="0 0 120 112" aria-hidden="true">
          <defs><clipPath id="lt"><path d="M60 106C22 82 6 60 6 37C6 18 20 6 36 6C47 6 55 12 60 21C65 12 73 6 84 6C100 6 114 18 114 37C114 60 98 82 60 106Z" /></clipPath></defs>
          <g clipPath="url(#lt)"><rect width="120" height="112" className="vacia" /><path className="ola" style={{ transform: `translateY(${(100 - carga * 104 - (listo ? 104 : 0)).toFixed(1)}px)` }} d="M-60 6Q-45 -4 -30 6T0 6T30 6T60 6T90 6T120 6T150 6T180 6V130H-60Z" /></g>
          <path d="M60 106C22 82 6 60 6 37C6 18 20 6 36 6C47 6 55 12 60 21C65 12 73 6 84 6C100 6 114 18 114 37C114 60 98 82 60 106Z" fill="none" className="orilla" />
          <path d="M22 34C22 26 27 20 34 19" className="brillo" />
        </svg>
      </button>
      <p><b>{listo ? "Ya le llegó" : `Pienso en ${yo.esLuis ? "ella" : "él"}`}</b><span>{listo ? `Van ${miles(mios?.n ?? 1)} ${mios?.n === 1 ? "vez" : "veces"} que se lo dices.` : "Déjalo apretado para que llegue más fuerte."}</span></p>
      {suyo?.ultimo && <p className="chico tenue">{yo.otro} lleva {miles(suyo.n ?? 1)}. La última fue {cuando(suyo.ultimo)}</p>}
    </div>
  );
}

const D: Record<string, ReactNode> = {
  nota: <svg viewBox="0 0 64 64"><path d="M11 13L49 9L54 47L41 55L15 57Z" fill="#ffe08a" /><path d="M54 47L41 55L42 45Z" fill="#e5b73f" /><path d="M20 23L43 20.500M21 32L44 29.500M22 41L35 39.500" stroke="#8a6410" strokeWidth="2.600" strokeLinecap="round" /></svg>,
  dibujo: <svg viewBox="0 0 64 64"><path d="M9 44C16 30 22 52 30 40C37 29 40 46 48 38" fill="none" stroke="#2a78c4" strokeWidth="4" strokeLinecap="round" /><path d="M29 33L47 9L56 16L38 39L28 43Z" fill="#ff8f6b" /><path d="M29 33L38 39L28 43Z" fill="#ffe2c2" /><path d="M43 14L52 21L56 16L47 9Z" fill="#c2255c" /></svg>,
  ramo: <svg viewBox="0 0 64 64"><path d="M32 60L19 34H45Z" fill="#b8a4ec" /><path d="M32 60L19 34Q30 40 38 38Z" fill="#d9cdf7" /><g transform="translate(32 18) scale(.52)" dangerouslySetInnerHTML={{ __html: cabeza(4, 0) }} /><g transform="translate(18 28) scale(.46)" dangerouslySetInnerHTML={{ __html: cabeza(0, 0) }} /><g transform="translate(46 28) scale(.46)" dangerouslySetInnerHTML={{ __html: cabeza(12, 0) }} /></svg>,
  carta: <svg viewBox="0 0 64 64"><path d="M7 20L32 5L57 20V54H7Z" fill="#c2255c" /><path d="M13 12H51V44H13Z" fill="#fffaf0" /><path d="M20 21H44M20 28H38" stroke="#b9a2ae" strokeWidth="2.400" strokeLinecap="round" /><path d="M7 20L32 40L57 20V56H7Z" fill="#ef6a9b" /><path d="M7 56L27 36M57 56L37 36" stroke="#c2255c" strokeWidth="1.600" opacity=".5" /><path d="M32 47C26 43 25 39 28 37.500C30 36.700 31.500 38 32 39C32.500 38 34 36.700 36 37.500C39 39 38 43 32 47Z" fill="#fff" /></svg>,
  vale: <svg viewBox="0 0 64 64"><path d="M6 18H58V27A5 5 0 0 0 58 37V46H6V37A5 5 0 0 0 6 27Z" fill="#2f9e6e" transform="rotate(-8 32 32)" /><g transform="rotate(-8 32 32)"><path d="M43 20V44" stroke="#cfeee0" strokeWidth="2.200" strokeDasharray="2.600 3.400" /><path d="M24 40C15 34 13 28 17 25.500C20 24 23 26 24 28.500C25 26 28 24 31 25.500C35 28 33 34 24 40Z" fill="#fff" /></g></svg>,
};

function Inicio({ elegir }: { elegir: (p: Paso) => void }) {
  const yo = useYo(), an = useDoc<any>(`artifacts/nadiapp/public/data/animo/${idDia()}`).valor?.[yo.nombre];
  const B = ({ d, n, hacer }: { d: ReactNode; n: string; hacer: () => void }) => <button type="button" onClick={() => { toque(5); hacer(); }}>{d}<span>{n}</span></button>;
  return (
    <>
      <Latido />
      <div className="cosas">
        <B d={D.nota} n="Notita" hacer={() => elegir("nota")} />
        <B d={D.dibujo} n="Dibujito" hacer={() => elegir("dibujo")} />
        <B d={D.ramo} n="Ramo" hacer={() => elegir("ramo")} />
        <B d={D.carta} n="Carta" hacer={() => ir("cartas/nueva")} />
        <B d={D.vale} n="Vale" hacer={() => ir("vales/nuevo")} />
        <B d={<Cara a={an?.a ?? "contento"} tam="3.200rem" />} n="Mi ánimo" hacer={() => elegir("animo")} />
      </div>
      <button type="button" className="boton suave ancho" onClick={() => ir("buzon")}>Ver el buzón</button>
    </>
  );
}

function Nota({ listo }: { listo: (t: string) => void }) {
  const yo = useYo(), [t, setT] = useState(""), [c, setC] = useState(0), [va, setVa] = useState(false);
  const mandar = async () => { if (!t.trim()) return; setVa(true); const r = await intentar(agregar("buzon", { uid: yo.uid, nombre: yo.nombre, texto: t.trim().slice(0, 1500), creado: ahora(), color: c })); setVa(false); if (r) { contarle("nota"); listo("Notita en su buzón"); } };
  return (
    <div className="hacer">
      <textarea className="caja papelito" style={{ background: PAPEL[c] }} value={t} onChange={e => setT(e.target.value)} maxLength={1500} autoFocus placeholder={`Algo cortito para ${yo.otro}`} aria-label="Tu notita" />
      <div className="colores" role="radiogroup" aria-label="Color del papel">{PAPEL.map((p, i) => <button key={p} type="button" role="radio" aria-checked={c === i} aria-label={`Papel ${i + 1}`} style={{ ["--c" as any]: p }} onClick={() => setC(i)} />)}</div>
      <button type="button" className="boton ancho" disabled={!t.trim() || va} onClick={mandar}><Send />Dejarla en su buzón</button>
    </div>
  );
}
function Dibujar({ listo }: { listo: (t: string) => void }) {
  const yo = useYo(), [d, setD] = useState<DatosDibujo>({ f: 0, t: [] }), [t, setT] = useState(""), [va, setVa] = useState(false);
  const mandar = async () => {
    const s = JSON.stringify(d); if (s.length > 700_000) { avisar("Es demasiado dibujo. Quita unos trazos."); return; }
    setVa(true); const r = await intentar(agregar("buzon", { uid: yo.uid, nombre: yo.nombre, texto: t.trim() || "Un dibujito", creado: ahora(), dibujo: s })); setVa(false); if (r) { contarle("dibujo"); listo("Dibujito en su buzón"); }
  };
  return (
    <div className="hacer">
      <Cuaderno d={d} cambiar={setD} />
      <input className="caja" value={t} onChange={e => setT(e.target.value)} maxLength={140} placeholder="Ponle un título, si quieres" aria-label="Título del dibujo" />
      <button type="button" className="boton ancho" disabled={!d.t.length || va} onClick={mandar}><Send />Mandar el dibujo</button>
    </div>
  );
}
function HacerRamo({ listo }: { listo: (t: string) => void }) {
  const yo = useYo(), [f, setF] = useState<Flores>([]), [p, setP] = useState(0), [t, setT] = useState(""), [va, setVa] = useState(false), [tono, setTono] = useState<Record<number, number>>({});
  const pon = (i: number) => { if (f.length >= TOPE) { avisar("Ya no cabe ni una flor más"); return; } toque(7); suena("flor", i); const c = tono[i] ?? 0; setF([...f, [i, c]]); setTono({ ...tono, [i]: (c + 1) % FLORES[i].colores.length }); };
  const mandar = async () => { setVa(true); const r = await intentar(agregar("buzon", { uid: yo.uid, nombre: yo.nombre, texto: t.trim() || "Un ramo para ti", creado: ahora(), ramo: escribirRamo(f), papel: p })); setVa(false); if (r) { contarle("ramo"); listo("Tu ramo va en camino"); } };
  return (
    <div className="hacer">
      <div className="mesa"><Ramo f={f} papel={p} liston={yo.esLuis ? "#6c50c0" : "#c2255c"} />{!f.length && <p>Toca las flores para juntarlas</p>}{f.length > 0 && <button type="button" className="boton suave chiquito" onClick={() => setF(f.slice(0, -1))}>Quitar una</button>}</div>
      <div className="flores-corre">{FLORES.map((x, i) => <button key={x.id} type="button" onClick={() => pon(i)}><svg viewBox="-28 -46 56 72"><g dangerouslySetInnerHTML={{ __html: cabeza(i, tono[i] ?? 0) }} /></svg><span>{x.nombre}</span></button>)}</div>
      <div className="colores" role="radiogroup" aria-label="Color del papel">{PAPELES.map(([c], i) => <button key={c} type="button" role="radio" aria-checked={p === i} aria-label={`Papel ${i + 1}`} style={{ ["--c" as any]: c }} onClick={() => setP(i)} />)}</div>
      <input className="caja" value={t} onChange={e => setT(e.target.value)} maxLength={300} placeholder="La tarjetita: ¿qué le dices?" aria-label="Mensaje del ramo" />
      <button type="button" className="boton ancho" disabled={!f.length || va} onClick={mandar}><Send />Mandar el ramo</button>
    </div>
  );
}
