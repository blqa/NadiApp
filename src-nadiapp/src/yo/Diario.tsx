/* El diario de cada quien. Se guarda en su propia cuenta: ni el otro lo puede leer. */
import { useEffect, useMemo, useRef, useState } from "react";
import { Lock, PenLine, Trash2 } from "lucide-react";
import { mio, poner, quitar, useCol, type Con } from "@/nube";
import { useYo } from "@/nube/sesion";
import { atras, ir } from "@/ruta";
import { Cabeza, Cargando } from "@/piezas/comunes";
import { Seguro } from "@/piezas/Hoja";
import { avisar, intentar } from "@/piezas/avisos";
import { ANIMOS, Cara } from "@/corazon/caras";
import { nuevoId } from "@/util/azar";
import { deId, DIAS, difDias, fechaLarga, idDia, masDias, mayus, MESES } from "@/util/fechas";
import { toque } from "@/util/toque";
import "./diario.css";

interface Hojita { fecha: string; texto: string; animo?: string; creado: number }
const IDEAS = ["¿Qué fue lo mejor de hoy?", "¿Qué te hizo reír?", "¿Qué te gustaría recordar de este día?", "¿Qué te tiene pensando?", "¿A quién le darías las gracias hoy?", "¿Qué comiste rico?", "¿Qué te salió bien?", "¿Qué te gustaría que pasara mañana?", "¿Qué canción traes en la cabeza?", "¿Qué te costó trabajo hoy?", "¿Qué le dirías a la persona que eras hace un año?", "¿Qué te dio calma?", "¿De qué te diste cuenta hoy?", "¿Qué se te antoja hacer pronto?", "¿Qué viste hoy que te gustó?", "¿Qué te preocupa y qué puedes hacer con eso?", "¿Con quién te gustaría platicar?", "¿Qué te hizo sentir orgullo?", "¿Qué dejaste para después?", "¿Cómo estuvo tu cuerpo hoy?", "¿Qué cosa chiquita te hizo el día?"];
const ideaDe = (f: string) => IDEAS[Math.floor(+deId(f) / 864e5) % IDEAS.length];

export default function Diario({ partes }: { partes: string[] }) { return partes[0] ? <Escribir id={partes[0]} /> : <Lista />; }

function Lista() {
  const { valor, cargando } = useCol<Hojita>(`${mio()}/diario`), l = useMemo(() => [...(valor ?? [])].sort((a, b) => b.fecha.localeCompare(a.fecha) || b.creado - a.creado), [valor]), hoy = idDia(), de = l.find(x => x.fecha === hoy);
  const antes = [365, 180, 30].map(n => l.find(x => x.fecha === idDia(masDias(new Date(), -n)))).find(Boolean);
  const meses = useMemo(() => { const m = new Map<string, Con<Hojita>[]>(); l.forEach(x => { const k = x.fecha.slice(0, 7); m.set(k, [...(m.get(k) ?? []), x]); }); return [...m]; }, [l]);
  return (
    <main className="pagina diario">
      <Cabeza casa="yo" /><h1 className="titulo">Tu diario</h1><p className="entrada con-candado"><Lock />Solo tú lo puedes leer.</p>
      <div className="d-izq"><button type="button" className="hoja-hoy" onClick={() => ir(de ? `diario/${de.id}` : "diario/nuevo")}><small>{mayus(`${DIAS[new Date().getDay()]} ${fechaLarga(new Date(), false)}`)}</small><strong>{de ? de.texto.slice(0, 90) + (de.texto.length > 90 ? "…" : "") : ideaDe(hoy)}</strong><span><PenLine />{de ? "Seguir escribiendo" : "Escribir la página de hoy"}</span></button>
      {antes && <button type="button" className="hace-rato" onClick={() => ir(`diario/${antes.id}`)}><Cara a={antes.animo} tam="2.6rem" /><span><b>{difDias(deId(antes.fecha), new Date()) > 300 ? "Hace un año escribiste" : difDias(deId(antes.fecha), new Date()) > 100 ? "Hace seis meses escribiste" : "Hace un mes escribiste"}</b><small>{antes.texto.slice(0, 80)}{antes.texto.length > 80 ? "…" : ""}</small></span></button>}</div>
      <div className="d-der">{cargando ? <Cargando /> : !l.length ? <p className="tenue">Todavía no hay páginas. No tiene que ser bonito ni largo: con una línea basta.</p>
        : meses.map(([k, xs]) => <section key={k} className="seccion"><h2>{mayus(MESES[+k.slice(5) - 1])} {k.slice(0, 4)}</h2><ul className="paginas">{xs.map(x => <li key={x.id}><button type="button" onClick={() => ir(`diario/${x.id}`)}><span className="d-dia"><b>{+x.fecha.slice(8)}</b><small>{DIAS[deId(x.fecha).getDay()].slice(0, 3)}</small></span><span className="d-txt">{x.texto}</span>{x.animo && <Cara a={x.animo} tam="2.1rem" />}</button></li>)}</ul></section>)}
      {l.length > 0 && l[0].fecha === hoy && <button type="button" className="boton suave ancho" style={{ marginTop: "1.4rem" }} onClick={() => ir("diario/nuevo")}>Empezar otra página de hoy</button>}</div>
    </main>
  );
}

function Escribir({ id }: { id: string }) {
  const yo = useYo(), { valor, cargando } = useCol<Hojita>(`${mio()}/diario`), previo = valor?.find(x => x.id === id), miId = useRef(id === "nuevo" ? nuevoId() : id), nace = useRef(Date.now()), listo = useRef(false);
  const [t, setT] = useState(""), [f, setF] = useState(idDia()), [a, setA] = useState<string | undefined>(), [est, setEst] = useState<"" | "escribiendo" | "guardado">(""), [seg, setSeg] = useState(false), area = useRef<HTMLTextAreaElement>(null), pend = useRef(0), ultimo = useRef<{ t: string; f: string; a?: string }>({ t, f, a }); ultimo.current = { t, f, a };
  useEffect(() => { if (listo.current || (id !== "nuevo" && !previo)) return; listo.current = true; if (previo) { setT(previo.texto); setF(previo.fecha); setA(previo.animo); nace.current = previo.creado; } else setTimeout(() => area.current?.focus(), 400); }, [previo, id]);
  const guardar = () => { clearTimeout(pend.current); pend.current = 0; const u = ultimo.current; if (!u.t.trim()) return; intentar(poner(`${mio()}/diario/${miId.current}`, { texto: u.t.slice(0, 20000), fecha: u.f, animo: u.a ?? "", creado: nace.current }).then(() => setEst("guardado"))); };
  const cambia = (x: Partial<{ t: string; f: string; a?: string }>) => { if ("t" in x) setT(x.t!); if ("f" in x) setF(x.f!); if ("a" in x) setA(x.a); setEst("escribiendo"); clearTimeout(pend.current); pend.current = window.setTimeout(guardar, 1100); };
  useEffect(() => { const s = () => { if (pend.current) guardar(); }; document.addEventListener("visibilitychange", s); return () => { document.removeEventListener("visibilitychange", s); s(); }; }, []); // eslint-disable-line
  if (id !== "nuevo" && cargando) return <main className="pagina"><Cabeza honda casa="diario" /><Cargando /></main>;
  if (id !== "nuevo" && !previo && !listo.current) return <main className="pagina"><Cabeza honda casa="diario" /><p className="vacio">Esa página ya no existe.</p></main>;
  return (
    <main className="pagina diario escribir">
      <Cabeza honda casa="diario" derecha={<div className="d-estado" aria-live="polite"><small>{est === "guardado" ? "Guardado" : est === "escribiendo" ? "Escribiendo…" : ""}</small>{previo && <button type="button" className="redondo" aria-label="Arrancar esta página" onClick={() => setSeg(true)}><Trash2 /></button>}</div>} />
      <div className="hoja-diario">
        <label className="d-fecha"><span>{mayus(`${DIAS[deId(f).getDay()]} ${fechaLarga(deId(f))}`)}</span><input type="date" value={f} max={idDia()} onChange={e => e.target.value && cambia({ f: e.target.value })} aria-label="Fecha" /></label>
        <div className="d-caras" role="radiogroup" aria-label="Cómo te sientes">{ANIMOS.map(x => <button key={x.id} type="button" role="radio" aria-checked={a === x.id} aria-label={x.nombre(!yo.esLuis)} onClick={() => { cambia({ a: a === x.id ? undefined : x.id }); toque(5); }}><Cara a={x.id} tam="2.1rem" /></button>)}</div>
        <textarea ref={area} value={t} onChange={e => cambia({ t: e.target.value })} placeholder={ideaDe(f)} aria-label="Tu página" maxLength={20000} />
      </div>
      <button type="button" className="boton ancho" disabled={!t.trim()} onClick={() => { guardar(); atras("diario"); }}>Listo</button>
      <Seguro abierta={seg} cerrar={() => setSeg(false)} titulo="¿Arrancar esta página?" texto="Se borra y no se puede recuperar." si="Sí, arrancarla" hacer={() => { clearTimeout(pend.current); pend.current = 0; ultimo.current = { t: "", f }; intentar(quitar(`${mio()}/diario/${miId.current}`)).then(() => { avisar("Página arrancada"); atras("diario"); }); }} />
    </main>
  );
}
