import { useEffect, useMemo, useState } from "react";
import { Mic, Pencil, Plus } from "lucide-react";
import { cargarLibros, libros, type Cuento, type Libro } from "@/contenido";
import type { Con } from "@/nube";
import { useYo } from "@/nube/sesion";
import { Cabeza, Cargando } from "@/piezas/comunes";
import { escapar, Lector } from "@/piezas/Lector";
import { avisar } from "@/piezas/avisos";
import { deId, difDias, fechaLarga, hoy0, idDia } from "@/util/fechas";
import { aHojas, minutos, traerTexto, useTomos, useVoces, type Tomo } from "./biblio/datos";
import { Dibujito, DibujoCuento, Portada } from "./biblio/Portada";
import { Subir } from "./biblio/Subir";
import { Escuchar } from "./biblio/Escuchar";
import "./biblioteca.css";

const leido = (k: string) => { try { return Number(localStorage.getItem("nyl-leido-" + k)) || 0; } catch { return 0; } };
/** Los cuentos vienen en un solo bloque: se parten para que se lean cómodo */
function parrafos(t: string) {
  let p = t.replace(/^"|"$/g, "").split(/\n+/).filter(Boolean);
  if (p.length === 1 && p[0].length > 500) { const o = p[0].match(/[^.!?…]+[.!?…]+["”]?\s*/g) ?? [p[0]]; p = []; for (let i = 0; i < o.length; i += 3) p.push(o.slice(i, i + 3).join("").trim()); }
  return p.map(x => `<p>${escapar(x)}</p>`).join("");
}
const bonito = (t: string) => (t === t.toUpperCase() && !/\./.test(t) && /[A-Z]{3}/.test(t) && t !== "WALL-E" ? t.charAt(0) + t.slice(1).toLowerCase().replace(/ (\w)/g, (_, c) => " " + c.toUpperCase()) : t);

const tituloDe = (l: Libro) => (l.title === "¿?¿?¿?" ? "Cápsula del tiempo" : l.title);
const DeLibro = ({ l, cerrado, marca }: { l: Libro; cerrado?: boolean; marca?: boolean }) => <Portada t={tituloDe(l)} autor={l.author} color={l.color} tinta={l.textColor} motivo={l.id} cerrado={cerrado} marca={marca} />;
const DeTomo = ({ x, cerrado, marca }: { x: Tomo; cerrado?: boolean; marca?: boolean }) => <Portada t={x.titulo} autor={x.autor} color={x.color} tinta={x.tinta} motivo={x.motivo} mini={x.mini} cerrado={cerrado} marca={marca} />;

export default function Biblioteca({ partes }: { partes: string[] }) {
  const yo = useYo(), [listo, setListo] = useState(!!window.LIBROS), [falla, setFalla] = useState(false), [abierto, setAbierto] = useState<Libro | Cuento | null>(null), [nodo, setNodo] = useState("");
  const tomos = useTomos().valor, voces = useVoces().valor, [leyendo, setLeyendo] = useState<{ x: Con<Tomo>; t: string | null } | null>(null), [sube, setSube] = useState<{ que: Tomo["tipo"] | null; x?: Con<Tomo> }>({ que: partes[0] === "subir" ? (partes[1] === "cuento" ? "cuento" : "libro") : null }), [pendiente, setPendiente] = useState("");
  useEffect(() => { if (!listo) cargarLibros().then(() => setListo(true), () => setFalla(true)); }, [listo]);
  const deEllos = useMemo(() => [...(tomos ?? [])].sort((a, b) => b.creado - a.creado), [tomos]), susLibros = deEllos.filter(x => x.tipo === "libro"), susCuentos = deEllos.filter(x => x.tipo === "cuento");
  const cerrado = (l: Libro) => l.type === "timeCapsule" && new Date() < new Date(l.unlockDate!), guardadito = (x: Tomo) => !!x.abre && x.abre > idDia();
  const sigue = useMemo(() => { const l = [...susLibros.filter(x => !guardadito(x)).map(x => ({ x, l: null as Libro | null, p: leido(x.id) })), ...(listo ? libros().libros.filter(l => !cerrado(l)).map(l => ({ x: null, l, p: leido(l.id) })) : [])]; return l.filter(y => y.p > .02).sort((a, b) => b.p - a.p)[0]; }, [listo, abierto, leyendo, tomos]); // eslint-disable-line
  const abrir = (l: Libro) => { if (cerrado(l) && !yo.esLuis) { avisar(`Todavía se está escribiendo. Se abre el ${fechaLarga(new Date(l.unlockDate!), true)}`); return; } setNodo(l.startNode ?? ""); setAbierto(l); };
  function leer(x: Con<Tomo>) {
    if (guardadito(x) && x.por !== yo.nombre) return avisar(`Se abre el ${fechaLarga(deId(x.abre!), true)}`);
    setLeyendo({ x, t: null }); traerTexto(x).then(t => setLeyendo(l => (l?.x.id === x.id ? { x, t } : l)), () => { setLeyendo(null); avisar(navigator.onLine ? "No cargó. Intenta otra vez" : "Este no lo has abierto antes en este aparato y no hay internet", undefined, "error"); });
  }
  useEffect(() => { if (listo && partes[0] === "cuentos") { const t = [60, 420].map(ms => setTimeout(() => document.getElementById("cuentos")?.scrollIntoView({ block: "start" }), ms)); return () => t.forEach(clearTimeout); } }, [listo, partes[0]]);
  /* Lo que se acaba de subir se abre solo */
  useEffect(() => { const x = pendiente && tomos?.find(t => t.id === pendiente); if (x) { setPendiente(""); setTimeout(() => leer(x), 450); } }, [tomos, pendiente]); // eslint-disable-line
  const vozDe = (k: string) => voces?.find(v => v.id === k), L = abierto && "pages" in abierto || (abierto && "nodes" in abierto) ? (abierto as Libro) : null, C = abierto && !L ? (abierto as Cuento) : null, n = L?.type === "interactive" ? L.nodes![nodo] : null, claveC = C ? "cuento-" + libros().cuentos.indexOf(C) : "", T = leyendo?.x;
  const html = useMemo(() => (leyendo?.t ? aHojas(leyendo.t) : ""), [leyendo?.t]);
  return (
    <main className="pagina biblioteca">
      <Cabeza casa="nosotros" derecha={<button type="button" className="boton chiquito" onClick={() => setSube({ que: "libro" })}><Plus />Subir</button>} />
      <h1 className="titulo">Biblioteca</h1>
      <p className="entrada">Los libros de los dos y los cuentos para dormir.</p>
      {falla ? <div className="vacio"><h2>No cargaron los libros</h2><p>Revisa tu internet.</p><button type="button" className="boton" onClick={() => setFalla(false)}>Reintentar</button></div> : !listo ? <Cargando /> : <>
        {sigue && <button type="button" className="sigue-leyendo" onClick={() => (sigue.l ? abrir(sigue.l) : leer(sigue.x!))}>{sigue.l ? <DeLibro l={sigue.l} /> : <DeTomo x={sigue.x!} />}<span><small>Te quedaste aquí</small><strong>{sigue.l ? sigue.l.title : sigue.x!.titulo}</strong><i style={{ ["--p" as any]: sigue.p }} /></span></button>}
        <div className="estante">
          <button type="button" className="mas-libro" onClick={() => setSube({ que: "libro" })}><span className="portada hueca"><Plus /><strong>Subir un libro</strong></span><small>PDF, Word, EPUB o escrito por ustedes</small></button>
          {susLibros.map(x => { const c = guardadito(x), p = leido(x.id); return <button key={x.id} type="button" onClick={() => leer(x)} aria-label={x.titulo}><DeTomo x={x} cerrado={c && x.por !== yo.nombre} marca={p > .02} /><small>{c ? `Se abre en ${difDias(hoy0(), deId(x.abre!))} días` : `${x.mini ? x.titulo + ". " : ""}Lo subió ${x.por === yo.nombre ? "tú" : x.por}`.replace("Lo subió tú", "Lo subiste tú")}</small></button>; })}
          {libros().libros.map(l => { const c = cerrado(l), p = leido(l.id); return (
            <button key={l.id} type="button" onClick={() => abrir(l)} aria-label={c ? "Cápsula cerrada" : l.title}><DeLibro l={l} cerrado={c} marca={p > .02} /><small>{c ? `En ${difDias(new Date(), new Date(l.unlockDate!))} días` : l.type === "interactive" ? "Tú eliges qué pasa" : l.coverDate.replace(/, \d+:\d+.*$/, "")}</small></button>); })}
        </div>
        <section className="seccion" id="cuentos"><div className="renglon"><h2>Cuentos para dormir</h2></div>
          <div className="cuentos">
            <button type="button" className="mas-cuento" onClick={() => setSube({ que: "cuento" })}><span className="dibujo-c hueco"><Plus /></span><span><strong>Subir un cuento</strong><small>Escríbelo, pégalo o sube el archivo. Luego grábalo con tu voz.</small></span></button>
            {susCuentos.map(x => <button key={x.id} type="button" onClick={() => leer(x)}><DibujoCuento color={x.color} tinta={x.tinta} motivo={x.motivo} mini={x.mini} /><span><strong>{x.titulo}</strong><small>{x.resumen || `De ${x.autor}, ${minutos(x.palabras)}`}</small>{vozDe(x.id) && <em className="con-voz"><Mic />Con la voz de {vozDe(x.id)!.por}</em>}</span></button>)}
            {libros().cuentos.map((c, i) => <button key={c.id} type="button" onClick={() => setAbierto(c)}><Dibujito i={i} /><span><strong>{bonito(c.title)}</strong><small>{c.summary}</small>{vozDe("cuento-" + i) && <em className="con-voz"><Mic />Con la voz de {vozDe("cuento-" + i)!.por}</em>}</span></button>)}
          </div></section>
      </>}
      {L && !n && <Lector titulo={tituloDe(L)} sobre={`${L.author}. ${L.coverDate}`} html={L.pages!.map(p => `<section>${p}</section>`).join("")} clave={L.id} noche={L.nightMode} cerrar={() => setAbierto(null)} barra={<Escuchar clave={"libro-" + L.id} titulo={tituloDe(L)} texto={L.pages!.join("\n")} grabar={false} />} />}
      {L && n && <Lector key={nodo} titulo={L.title} sobre="Tú eliges qué pasa" html={n.text} tipo="carta" cerrar={() => setAbierto(null)} barra={<Escuchar clave={`libro-${L.id}-${nodo}`} titulo={L.title} texto={n.text} grabar={false} />}><div className="opciones">{n.choices.length ? n.choices.map(c => <button key={c.text} type="button" className="boton" onClick={() => setNodo(c.nextNode)}>{c.text}</button>) : <button type="button" className="boton suave" onClick={() => setNodo(L.startNode!)}>Volver a empezar</button>}</div></Lector>}
      {C && <Lector titulo={bonito(C.title)} sobre="Cuento para dormir" html={parrafos(C.body)} clave={claveC} noche cerrar={() => setAbierto(null)} barra={<Escuchar clave={claveC} titulo={bonito(C.title)} texto={C.body} voz={vozDe(claveC)} />} />}
      {T && <Lector titulo={T.titulo} sobre={T.tipo === "cuento" ? `Cuento para dormir, de ${T.autor}` : `${T.autor}. ${T.por === T.autor ? "" : `Lo subió ${T.por} el `}${fechaLarga(new Date(T.creado), true)}`} html={html} clave={T.id} noche={T.tipo === "cuento"} cerrar={() => setLeyendo(null)}
        accion={<button type="button" className="redondo" onClick={() => { const x = T; setLeyendo(null); setTimeout(() => setSube({ que: x.tipo, x }), 60); }} aria-label={T.tipo === "cuento" ? "Cambiar el cuento" : "Cambiar el libro"}><Pencil /></button>}
        barra={leyendo.t ? (T.tipo === "cuento" ? <Escuchar clave={T.id} titulo={T.titulo} texto={leyendo.t} voz={vozDe(T.id)} /> : <Escuchar clave={"libro-" + T.id} titulo={T.titulo} texto={leyendo.t} grabar={false} />) : undefined}>{leyendo.t == null && <Cargando />}</Lector>}
      <Subir que={sube.que} x={sube.x} voz={sube.x && vozDe(sube.x.id)} cerrar={() => setSube({ que: null })} listo={id => { if (!sube.x) setPendiente(id); }} />
    </main>
  );
}
