import { useEffect, useMemo, useState } from "react";
import { MapPin, Pencil, Plus } from "lucide-react";
import { foto, fotosDe } from "@/contenido";
import { NUESTRO, useCol } from "@/nube";
import { ir } from "@/ruta";
import { linea, type Punto, type Recuerdo } from "@/hoy/doradas";
import { Cabeza } from "@/piezas/comunes";
import { FotoNube, Visor, type Foto } from "@/piezas/Visor";
import { useVisto } from "@/util/visto";
import { FormaRecuerdo } from "./FormaRecuerdo";
import "./historia.css";

const fotosPunto = (p: Punto): Foto[] => (p.rec ? (p.rec.fotos ?? []).map((id, i) => ({ id, mini: p.rec!.minis?.[i] })) : fotosDe(p.hito!).map(u => ({ url: foto(u, "h") })));

export default function Historia({ partes }: { partes: string[] }) {
  const recs = useCol<Recuerdo>(`${NUESTRO}/recuerdos`), puntos = useMemo(() => linea(recs.valor ?? []), [recs.valor]);
  const [forma, setForma] = useState<{ abre: boolean; r?: Punto["rec"] }>({ abre: partes[0] === "nuevo" }), [ver, setVer] = useState<{ f: Foto[]; i: number; t: string } | null>(null), [alReves, setAlReves] = useState(false);
  const meta = partes[0] && partes[0] !== "nuevo" ? partes[0] : null, listo = !!recs.valor;
  useEffect(() => {
    if (!meta || !listo) return;
    const ir = () => document.getElementById("m-" + meta)?.scrollIntoView({ block: "center" });
    ir(); const t = [120, 500, 1100].map(ms => setTimeout(ir, ms)); // las fotos van llegando y mueven las cosas
    const para = () => t.forEach(clearTimeout); addEventListener("touchstart", para, { once: true, passive: true });
    return () => { para(); removeEventListener("touchstart", para); };
  }, [meta, listo]);
  const anos = useMemo(() => { const m = new Map<number, Punto[]>(); for (const p of alReves ? [...puntos].reverse() : puntos) { const a = p.d.getFullYear(); (m.get(a) ?? m.set(a, []).get(a)!).push(p); } return [...m]; }, [puntos, alReves]);

  return (
    <main className="pagina historia">
      <Cabeza casa="nosotros" derecha={<button type="button" className="boton chiquito" onClick={() => setForma({ abre: true })}><Plus />Recuerdo</button>} />
      <h1 className="titulo">Nuestra historia</h1>
      <p className="entrada">Cada momento de aquí es una estrella dorada en el cielo de la entrada.</p>
      <div className="fichas"><button type="button" className="ficha" aria-pressed={!alReves} onClick={() => setAlReves(false)}>Desde el principio</button><button type="button" className="ficha" aria-pressed={alReves} onClick={() => setAlReves(true)}>Lo más nuevo</button></div>
      {anos.map(([a, l]) => (
        <section key={a} className="ano"><h2>{a}</h2><div className="hilo">{l.map(p => <Momento key={p.clave} p={p} meta={p.clave === meta} ver={(f, i) => setVer({ f, i, t: p.titulo })} editar={() => setForma({ abre: true, r: p.rec })} />)}</div></section>
      ))}
      <div className="sigue"><p>Y lo que falta.</p><button type="button" className="boton" onClick={() => setForma({ abre: true })}><Plus />Guardar un recuerdo</button></div>
      <FormaRecuerdo abierta={forma.abre} r={forma.r} cerrar={() => setForma(f => ({ ...f, abre: false }))} listo={id => { if (partes[0] === "nuevo" || !forma.r) ir("historia/" + id, { reemplazar: true, paso: "nada" }); }} />
      {ver && <Visor fotos={ver.f} desde={ver.i} pie={ver.t} cerrar={() => setVer(null)} />}
    </main>
  );
}

function Momento({ p, meta, ver, editar }: { p: Punto; meta: boolean; ver: (f: Foto[], i: number) => void; editar: () => void }) {
  const [ref, visto] = useVisto<HTMLElement>("-30%"), f = useMemo(() => fotosPunto(p), [p]), lugar = p.hito?.lugar?.[2] ?? p.rec?.lugar?.nombre;
  if (p.hito?.pausa) return <article id={"m-" + p.clave} className="momento pausa"><small>{p.cuando}</small><p>{p.titulo}. {p.texto}</p></article>;
  return (
    <article ref={ref} id={"m-" + p.clave} className={`momento${visto ? " visto" : ""}${p.hito?.especial || p.rec?.especial ? " especial" : ""}${meta ? " meta" : ""}`}>
      <svg className="estrella" viewBox="-12 -12 24 24" aria-hidden="true"><path d="M0 -11C1.500 -4 4 -1.500 11 0C4 1.500 1.500 4 0 11C-1.500 4 -4 1.500 -11 0C-4 -1.500 -1.500 -4 0 -11Z" /></svg>
      <small>{p.cuando}</small>
      <h3>{p.titulo}</h3>
      {p.texto && <p>{p.texto}</p>}
      {f.length > 0 && <div className={`fotos${f.length > 1 ? " varias" : ""}`}>{f.map((x, i) => <button key={i} type="button" onClick={() => ver(f, i)} aria-label={`Ver foto ${i + 1} de ${p.titulo}`}><FotoNube f={x} /></button>)}</div>}
      {(lugar || p.rec) && <footer>{lugar && <button type="button" onClick={() => ir("mapa/" + p.clave)}><MapPin />{lugar}</button>}{p.rec && <button type="button" onClick={editar}><Pencil />Editar</button>}</footer>}
    </article>
  );
}
