import { useEffect, useMemo, useState } from "react";
import { PenLine } from "lucide-react";
import { datos } from "@/contenido";
import { NUESTRO, quitar, type Con } from "@/nube";
import { useYo } from "@/nube/sesion";
import { ir } from "@/ruta";
import { Cabeza } from "@/piezas/comunes";
import { aParrafos, Lector } from "@/piezas/Lector";
import { Seguro } from "@/piezas/Hoja";
import { avisar, intentar } from "@/piezas/avisos";
import { cabeza as flor, FLORES } from "@/corazon/flores";
import { leidas, marcarLeida, sePuedeAbrir, useCartas, type Carta } from "@/corazon/novedades";
import { deId, difDias, fechaLarga, hoy0, miles } from "@/util/fechas";
import { toque } from "@/util/toque";
import { usePC } from "@/util/pc";
import { EscribirCarta } from "./EscribirCarta";
import { Lacre, SobreAbre } from "./SobreAbre";
import "./cartas.css";

export interface Una { id: string; tipo: Carta["tipo"] | "poema"; titulo: string; texto: string; fecha: string; de: string; para: string; nueva?: boolean; cerrada?: boolean; abre?: string | null; mia?: boolean; propia?: Con<Carta> }
const COLOR = ["#f7c9d8", "#d9cdf7", "#fde3a7", "#c6e8d7", "#cbe0f7", "#fbd0bd"];
const TIPOS = [["carta", "Cartas"], ["cuando", "Abre cuando"], ["poema", "Poemas"], ["capsula", "Cápsulas"]] as const;
let ultima: string = "carta";

export default function Cartas({ partes }: { partes: string[] }) {
  const yo = useYo(), pc = usePC(), cajones = pc === "grande" ? 3 : pc ? 2 : 1, nuevas = useCartas().valor, [tab, setTab] = useState<string>(ultima), [abre, setAbre] = useState<Una | null>(null), [lee, setLee] = useState<Una | null>(null), [borrar, setBorrar] = useState<Una | null>(null);
  ultima = tab;
  const todas = useMemo(() => {
    const d = datos(), l = leidas(), de = "Luis", para = "Nadia";
    const n: Una[] = [...(nuevas ?? [])].sort((a, b) => b.creado - a.creado).map(c => { const mia = c.de === yo.nombre, cerrada = !sePuedeAbrir(c) && !(mia && c.para !== "Los dos"); return { id: c.id, tipo: c.tipo as Una["tipo"], titulo: c.titulo, texto: c.texto, fecha: fechaLarga(new Date(c.creado)), de: c.de, para: c.para, abre: c.abre, mia, cerrada, nueva: !mia && !cerrada && !l.includes(c.id), propia: c }; });
    const v = (t: Una["tipo"], xs: any[]): Una[] => xs.map((x, i) => ({ id: t + i, tipo: t, titulo: x.titulo, texto: x.texto, fecha: x.fecha ?? "", de, para, mia: yo.esLuis }));
    return [...n, ...v("carta", d.cartas), ...v("cuando", d.sobres), ...v("poema", d.poemas)];
  }, [nuevas, yo.nombre, lee]);
  const l = todas.filter(c => c.tipo === tab);
  // Si hay algo sin abrir en otra pestaña, empieza por ahí
  useEffect(() => { const n = todas.find(c => c.nueva); if (n && !partes[0]) setTab(n.tipo); }, [!!nuevas]); // eslint-disable-line

  function abrir(c: Una) {
    if (c.cerrada) { toque([10, 60, 10]); avisar(`Se abre el ${fechaLarga(deId(c.abre!), true)}`); return; }
    if (c.mia || c.tipo === "poema") { setLee(c); return; }
    setAbre(c);
  }
  const color = (c: Una) => COLOR[Math.max(0, todas.indexOf(c)) % COLOR.length];
  if (partes[0] === "nueva") return <EscribirCarta />;
  return (
    <main className="pagina cartas">
      <Cabeza casa="nosotros" derecha={<button type="button" className="boton chiquito" onClick={() => ir("cartas/nueva")}><PenLine />Escribir</button>} />
      <h1 className="titulo">Cartas</h1>
      <div className="fichas corre" role="tablist">{TIPOS.map(([t, n]) => <button key={t} type="button" role="tab" aria-selected={tab === t} className="ficha" onClick={() => setTab(t)}>{n}{todas.some(c => c.tipo === t && c.nueva) && <i className="hay" />}</button>)}</div>

      {tab === "carta" && <div className="cajones">{Array.from({ length: Math.min(cajones, Math.max(1, l.length)) }, (_, k) => <div key={k} className="cajon">{l.filter((_, i) => i % cajones === k).map(c => (
        <button key={c.id} type="button" className="sobre" style={{ ["--c" as any]: color(c) }} onClick={() => abrir(c)}>
          <span><strong>{c.titulo}</strong><small>{c.nueva ? <b>Sin abrir</b> : c.propia ? (c.mia ? `Para ${c.para}` : `De ${c.de}`) : null}{c.nueva || c.propia ? ". " : ""}{c.fecha}</small></span>
          <Estampilla n={todas.indexOf(c)} />
        </button>
      ))}<i className="frente-cajon" /></div>)}</div>}

      {tab === "cuando" && <><p className="entrada" style={{ marginTop: "1.2rem" }}>Para cuando haga falta. Ábrelas las veces que quieras.</p><div className="cuandos">{l.map(c => (
        <button key={c.id} type="button" style={{ ["--c" as any]: color(c) }} onClick={() => abrir(c)}><span className="sobrecito"><Lacre c={c.de === "Luis" ? "#6c50c0" : "#c2255c"} /></span><strong>{c.titulo}</strong>{c.propia && <small>{c.mia ? `Para ${c.para}` : c.nueva ? "Nueva" : `De ${c.de}`}</small>}</button>
      ))}</div></>}

      {tab === "poema" && <div className="poemas">{l.map(c => <button key={c.id} type="button" onClick={() => abrir(c)}><strong>{c.titulo}</strong><p>{c.texto.split("\n").filter(Boolean).slice(0, 3).join("\n")}</p><small>{c.propia ? `De ${c.de}. ` : ""}{c.fecha}</small></button>)}</div>}

      {tab === "capsula" && (l.length ? <div className="capsulas">{l.map(c => { const f = c.abre ? difDias(hoy0(), deId(c.abre)) : 0; return (
        <button key={c.id} type="button" onClick={() => abrir(c)}><Capsula abierta={f <= 0} /><span><strong>{c.titulo}</strong><small>{f > 0 ? `${c.mia && c.para !== "Los dos" ? `Tuya, para ${c.para}` : c.para === "Los dos" ? "Para los dos" : `De ${c.de}`}. Se abre el ${fechaLarga(deId(c.abre!), true)}` : c.nueva ? "Ya se puede abrir" : `De ${c.de}`}</small></span>{f > 0 && <em><b>{miles(f)}</b>{f === 1 ? "día" : "días"}</em>}</button>); })}</div>
        : <div className="vacio"><Capsula /><h2>Ninguna enterrada</h2><p>Escribe algo hoy y elige la fecha en que se podrá abrir.</p><button type="button" className="boton" onClick={() => ir("cartas/nueva")}>Hacer una cápsula</button></div>)}

      {abre && <SobreAbre color={color(abre)} lacre={abre.de === "Luis" ? "#6c50c0" : "#c2255c"} listo={() => { if (abre.propia) marcarLeida(abre.id); setLee(abre); setTimeout(() => setAbre(null), 260); }} />}
      {lee && <Lector tipo={lee.tipo === "poema" ? "poema" : "carta"} titulo={lee.titulo} sobre={lee.fecha} html={aParrafos(lee.texto)} firma={lee.tipo === "poema" ? undefined : lee.de} cerrar={() => setLee(null)}
        pie={lee.propia && (lee.mia ? <button type="button" className="boton linea" onClick={() => setBorrar(lee)}>Quitar esta carta</button> : <button type="button" className="boton" onClick={() => ir("cartas/nueva")}><PenLine />Contestarle a {lee.de}</button>)} />}
      <Seguro abierta={!!borrar} cerrar={() => setBorrar(null)} titulo="¿Quitar la carta?" texto="Se borra para los dos y no se puede recuperar." si="Quitarla" hacer={() => { const b = borrar!; setLee(null); intentar(quitar(`${NUESTRO}/cartas/${b.id}`), "Carta quitada"); }} />
    </main>
  );
}
const Estampilla = ({ n }: { n: number }) => { const i = (Math.max(0, n) * 5 + 2) % FLORES.length; return <span className="estampilla"><svg viewBox="-30 -36 60 72" aria-hidden="true"><g transform={`translate(0 ${[3, 5, 10, 11, 14].includes(i) ? 18 : 2})`} dangerouslySetInnerHTML={{ __html: flor(i, Math.max(0, n) % 3) }} /></svg></span>; };
export const Capsula = ({ abierta }: { abierta?: boolean }) => (
  <svg className="dibujo capsula" viewBox="0 0 80 80" aria-hidden="true"><g transform="rotate(-24 40 40)">{abierta && <path d="M30 26H50V54H30Z" fill="#fffcf4" />}<path d={abierta ? "M22 30V22A18 16 0 0 1 58 22V30Z" : "M22 38V24A18 18 0 0 1 58 24V38Z"} transform={abierta ? "translate(0 -9)" : undefined} fill="#b9b2d6" /><path d="M22 44H58V58A18 18 0 0 1 22 58Z" fill="#8f86b8" /><rect x="19" y="36" width="42" height="10" rx="4" fill="#ffc555" transform={abierta ? "translate(0 6)" : undefined} /><path d="M29 24V31M29 52V60" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".6" /></g></svg>
);
