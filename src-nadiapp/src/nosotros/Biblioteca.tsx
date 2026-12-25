import { useEffect, useMemo, useState } from "react";
import { Lock } from "lucide-react";
import { cargarLibros, libros, type Cuento, type Libro } from "@/contenido";
import { useYo } from "@/nube/sesion";
import { Cabeza, Cargando } from "@/piezas/comunes";
import { escapar, Lector } from "@/piezas/Lector";
import { avisar } from "@/piezas/avisos";
import { difDias, fechaLarga } from "@/util/fechas";
import "./biblioteca.css";

const leido = (k: string) => { try { return Number(localStorage.getItem("nyl-leido-" + k)) || 0; } catch { return 0; } };
/** Los cuentos vienen en un solo bloque: se parten para que se lean cómodo */
function parrafos(t: string) {
  let p = t.replace(/^"|"$/g, "").split(/\n+/).filter(Boolean);
  if (p.length === 1 && p[0].length > 500) { const o = p[0].match(/[^.!?…]+[.!?…]+["”]?\s*/g) ?? [p[0]]; p = []; for (let i = 0; i < o.length; i += 3) p.push(o.slice(i, i + 3).join("").trim()); }
  return p.map(x => `<p>${escapar(x)}</p>`).join("");
}
const bonito = (t: string) => (t === t.toUpperCase() && !/\./.test(t) && /[A-Z]{3}/.test(t) && t !== "WALL-E" ? t.charAt(0) + t.slice(1).toLowerCase().replace(/ (\w)/g, (_, c) => " " + c.toUpperCase()) : t);

export default function Biblioteca() {
  const yo = useYo(), [listo, setListo] = useState(!!window.LIBROS), [falla, setFalla] = useState(false), [abierto, setAbierto] = useState<Libro | Cuento | null>(null), [nodo, setNodo] = useState("");
  useEffect(() => { if (!listo) cargarLibros().then(() => setListo(true), () => setFalla(true)); }, [listo]);
  const cerrado = (l: Libro) => l.type === "timeCapsule" && new Date() < new Date(l.unlockDate!);
  const sigue = useMemo(() => (listo ? libros().libros.filter(l => leido(l.id) > .02 && !cerrado(l)).sort((a, b) => leido(b.id) - leido(a.id))[0] : null), [listo, abierto]);
  const abrir = (l: Libro) => { if (cerrado(l) && !yo.esLuis) { avisar(`Todavía se está escribiendo. Se abre el ${fechaLarga(new Date(l.unlockDate!), true)}`); return; } setNodo(l.startNode ?? ""); setAbierto(l); };
  const L = abierto && "pages" in abierto || (abierto && "nodes" in abierto) ? (abierto as Libro) : null, C = abierto && !L ? (abierto as Cuento) : null, n = L?.type === "interactive" ? L.nodes![nodo] : null;
  return (
    <main className="pagina biblioteca">
      <Cabeza casa="nosotros" />
      <h1 className="titulo">Biblioteca</h1>
      <p className="entrada">Los libros que Luis escribió para Nadia, y los cuentos para dormir.</p>
      {falla ? <div className="vacio"><h2>No cargaron los libros</h2><p>Revisa tu internet.</p><button type="button" className="boton" onClick={() => setFalla(false)}>Reintentar</button></div> : !listo ? <Cargando /> : <>
        {sigue && <button type="button" className="sigue-leyendo" onClick={() => abrir(sigue)}><Portada l={sigue} /><span><small>Te quedaste aquí</small><strong>{sigue.title}</strong><i style={{ ["--p" as any]: leido(sigue.id) }} /></span></button>}
        <div className="estante">{libros().libros.map(l => { const c = cerrado(l), p = leido(l.id); return (
          <button key={l.id} type="button" onClick={() => abrir(l)} aria-label={c ? "Cápsula cerrada" : l.title}><Portada l={l} cerrado={c} marca={p > .02} /><small>{c ? `En ${difDias(new Date(), new Date(l.unlockDate!))} días` : l.type === "interactive" ? "Tú eliges qué pasa" : l.coverDate.replace(/, \d+:\d+.*$/, "")}</small></button>); })}</div>
        <section className="seccion"><h2>Cuentos para dormir</h2><div className="cuentos">{libros().cuentos.map((c, i) => <button key={c.id} type="button" onClick={() => setAbierto(c)}><Dibujito i={i} /><span><strong>{bonito(c.title)}</strong><small>{c.summary}</small></span></button>)}</div></section>
      </>}
      {L && !n && <Lector titulo={L.title === "¿?¿?¿?" ? "Cápsula del tiempo" : L.title} sobre={`${L.author}. ${L.coverDate}`} html={L.pages!.map(p => `<section>${p}</section>`).join("")} clave={L.id} noche={L.nightMode} cerrar={() => setAbierto(null)} />}
      {L && n && <Lector key={nodo} titulo={L.title} sobre="Tú eliges qué pasa" html={n.text} tipo="carta" cerrar={() => setAbierto(null)}><div className="opciones">{n.choices.length ? n.choices.map(c => <button key={c.text} type="button" className="boton" onClick={() => setNodo(c.nextNode)}>{c.text}</button>) : <button type="button" className="boton suave" onClick={() => setNodo(L.startNode!)}>Volver a empezar</button>}</div></Lector>}
      {C && <Lector titulo={bonito(C.title)} sobre="Cuento para dormir" html={parrafos(C.body)} clave={"cuento-" + libros().cuentos.indexOf(C)} noche cerrar={() => setAbierto(null)} />}
    </main>
  );
}
function Portada({ l, cerrado, marca }: { l: Libro; cerrado?: boolean; marca?: boolean }) {
  return <span className="portada" style={{ ["--f" as any]: l.color, ["--t" as any]: l.textColor }}>{cerrado ? <Lock /> : <><strong style={{ fontSize: l.title.length > 34 ? ".98rem" : l.title.length > 20 ? "1.16rem" : "1.42rem" }}>{l.title === "¿?¿?¿?" ? "Cápsula del tiempo" : l.title}</strong><Motivo id={l.id} /><em>{l.author}</em></>}{marca && <i />}</span>;
}
/* La ilustración de cada portada, a una tinta */
const Motivo = ({ id }: { id: string }) => {
  const g = (hijos: React.ReactNode) => <svg className="motivo" viewBox="0 0 100 80" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{hijos}</svg>;
  switch (id) {
    case "book1": return g(<><path d="M4 62Q14 52 25 62T46 62T67 62T88 62T100 60" /><path d="M10 74Q20 66 31 74T52 74T73 74T94 74" opacity=".5" /><path d="M24 50H72L64 60H32Z" /><path d="M48 50V12L68 42H48M48 18L32 42H48" /></>);
    case "book2": return g(<><circle cx="34" cy="42" r="17" /><circle cx="34" cy="42" r="6" />{Array.from({ length: 8 }, (_, i) => <path key={i} d="M34 21V15" transform={`rotate(${i * 45} 34 42)`} />)}<circle cx="70" cy="30" r="11" /><circle cx="70" cy="30" r="3" />{Array.from({ length: 8 }, (_, i) => <path key={i} d="M70 15.500V11" transform={`rotate(${22 + i * 45} 70 30)`} />)}</>);
    case "book3": return g(<><circle cx="50" cy="42" r="30" /><path d="M50 42V22M50 42L64 52" /><path d="M50 12V16M50 68V72M20 42H24M76 42H80" /></>);
    case "book4": return g(<><circle cx="37" cy="42" r="22" /><path d="M58 20A22 22 0 1 1 48 59M46 28A22 22 0 0 1 52 22" /></>);
    case "book5": return g(<><path d="M12 24C28 18 42 24 48 34C48 54 38 64 30 64C18 62 10 44 12 24Z" /><path d="M20 38Q26 33 32 38M24 51Q29 55 35 50" /><path d="M54 30C62 18 78 16 90 24C90 46 82 62 70 66C62 66 56 60 53 50" opacity=".6" /><path d="M66 38Q72 33 78 38M66 54Q72 49 78 53" opacity=".6" /></>);
    case "book6": return g(<g strokeWidth="0" fill="currentColor">{Array.from({ length: 40 }, (_, i) => <circle key={i} cx={8 + (i % 10) * 9.300} cy={18 + Math.floor(i / 10) * 15} r={i === 27 ? 5 : 2.600} opacity={i === 27 ? 1 : .5} />)}</g>);
    case "book7": return g(<><path d="M10 60L30 28L50 46L70 14L90 36" />{[[10, 60], [30, 28], [50, 46], [70, 14], [90, 36]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="4.500" fill="currentColor" />)}</>);
    case "book8": return g(<><path d="M50 76V52C50 40 24 40 24 20M50 52C50 40 76 40 76 20" /><path d="M15 28L24 18L33 28M67 28L76 18L85 28" /></>);
    case "book11": return g(<><path d="M50 14L55 34L74 40L55 46L50 66L45 46L26 40L45 34Z" fill="currentColor" /><path d="M14 20V26M11 23H17M86 56V62M83 59H89" opacity=".6" /></>);
    default: return g(<g transform="rotate(-24 50 40)"><rect x="34" y="12" width="32" height="58" rx="16" /><path d="M34 41H66" /><path d="M42 24V31" opacity=".6" /></g>);
  }
};
/* Un dibujito para cada cuento */
const Dibujito = ({ i }: { i: number }) => (
  <svg viewBox="0 0 60 60" aria-hidden="true"><rect width="60" height="60" rx="18" fill={["#1f5f8f", "#4a6b3a", "#3a2f63", "#8a5a3c", "#a62a3f"][i % 5]} />
    {i % 5 === 0 && <><path d="M12 31C18 20 34 20 41 30L50 22V40L41 32C34 42 18 42 12 31Z" fill="#ff9a4d" /><path d="M24 23C26 28 26 34 24 39M33 24C35 28 35 34 33 38" stroke="#fff" strokeWidth="3" fill="none" /><circle cx="18" cy="29" r="2" fill="#221a4d" /></>}
    {i % 5 === 1 && <><path d="M20 38H40L37 52H23Z" fill="#c98b55" /><path d="M30 38V22" stroke="#8fdc6f" strokeWidth="3" strokeLinecap="round" /><path d="M30 28C20 28 17 21 18 16C26 16 30 21 30 28ZM30 24C38 24 42 18 41 12C34 12 30 17 30 24Z" fill="#8fdc6f" /></>}
    {i % 5 === 2 && <><rect x="10" y="20" width="40" height="24" rx="3" fill="#fff" /><path d="M20 20V44M30 20V44M40 20V44" stroke="#cbbfe6" strokeWidth="1.600" /><path d="M17 20h6v13h-6zM27 20h6v13h-6zM37 20h6v13h-6z" fill="#221a4d" /></>}
    {i % 5 === 3 && <><path d="M8 39C16 34 44 34 52 39C48 46 12 46 8 39Z" fill="#e0b27a" /><path d="M19 37C19 24 23 17 27 19C29 20 31 20 33 19C37 17 41 24 41 37Z" fill="#f0c890" /><path d="M19 33H41V37H19Z" fill="#7a3a24" /></>}
    {i % 5 === 4 && <><path d="M17 50V11" stroke="#e9e3f7" strokeWidth="3" strokeLinecap="round" /><path d="M18 12H46V34H18Z" fill="#fff" /><path d="M18 12h7v5.500h-7zM32 12h7v5.500h-7zM25 17.500h7v5.500h-7zM39 17.500h7v5.500h-7zM18 23h7v5.500h-7zM32 23h7v5.500h-7zM25 28.500h7V34h-7zM39 28.500h7V34h-7z" fill="#221a4d" /></>}
  </svg>
);
