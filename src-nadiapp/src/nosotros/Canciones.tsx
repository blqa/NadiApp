import { useMemo, useState } from "react";
import { ExternalLink, Pause, Play, Plus, Trash2 } from "lucide-react";
import { datos } from "@/contenido";
import { NUESTRO, poner, quitar, useCol, useDoc } from "@/nube";
import { useYo, type Nombre } from "@/nube/sesion";
import { Cabeza } from "@/piezas/comunes";
import { Hoja, Seguro } from "@/piezas/Hoja";
import { avisar, intentar } from "@/piezas/avisos";
import { fechaLarga } from "@/util/fechas";
import { nuevoId } from "@/util/azar";
import { esNoche } from "@/tema";
import { aReloj, aSegundos, leerYoutube } from "./youtube";
import "./canciones.css";
import { contarle } from "@/avisos/cartero";

interface C { id: string; de?: Nombre; titulo: string; artista?: string; parte?: string; link: string; fecha?: string; creado?: number; desde?: number; hasta?: number }
export default function Canciones() {
  const yo = useYo(), vieja = useDoc<{ lista?: C[] }>("compartido/dedicadas").valor, nuevas = useCol<C>(`${NUESTRO}/canciones`).valor;
  const [suena, setSuena] = useState(""), [forma, setForma] = useState(false), [borrar, setBorrar] = useState<C | null>(null), [lista, setLista] = useState(false);
  const l = useMemo(() => [...(nuevas ?? []), ...(vieja?.lista ?? []).map(c => ({ ...c, de: "Luis" as Nombre })), ...(datos().dedicadas ?? []).map((c: any, i: number) => ({ ...c, id: "f" + i, de: "Luis" as Nombre, fija: true }))].map(c => { const y = leerYoutube(c.link); return { ...c, y, ini: Number.isFinite(c.desde) ? c.desde! : y?.inicio ?? 0, t: c.creado ?? (c.fecha ? +new Date(c.fecha) : 0) }; }).sort((a, b) => b.t - a.t), [nuevas, vieja]);
  const quita = (c: C) => (nuevas?.some(n => n.id === c.id) ? quitar(`${NUESTRO}/canciones/${c.id}`) : poner("compartido/dedicadas", { lista: (vieja?.lista ?? []).filter(x => x.id !== c.id) }));
  return (
    <main className="pagina canciones">
      <Cabeza casa="nosotros" derecha={<button type="button" className="boton chiquito" onClick={() => setForma(true)}><Plus />Dedicar</button>} />
      <h1 className="titulo">Canciones</h1>
      <section className={`playlist${lista ? " sonando" : ""}`}>
        <div className="vinil" aria-hidden="true"><i /></div>
        <div><h2>Nuestra playlist</h2><p>Desde el 23 de marzo de 2025</p></div>
        {lista ? <iframe title="Nuestra playlist en Spotify" src={`https://open.spotify.com/embed/playlist/${datos().playlist}?theme=${esNoche() ? 0 : 1}`} allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy" />
          : <button type="button" className="boton ancho" onClick={() => setLista(true)}><Play fill="currentColor" />Ponerla</button>}
      </section>
      <section className="seccion">
        <h2>Dedicadas</h2>
        {!l.length ? <div className="vacio"><p>Dedica una canción: pega el link de YouTube y di qué parte es.</p><button type="button" className="boton" onClick={() => setForma(true)}>Dedicarle una a {yo.otro}</button></div> : l.map(c => (
          <article key={c.id} className={`dedicada ${(c.de ?? "Luis").toLowerCase()}`}>
            {c.parte && <blockquote>{c.parte}</blockquote>}
            <div className="cual">
              {c.y && <button type="button" className="toca-disco" onClick={() => setSuena(suena === c.id ? "" : c.id)} aria-label={suena === c.id ? "Quitar" : `Escuchar ${c.titulo}`}>{suena === c.id ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}</button>}
              <span><strong>{c.titulo}</strong><small>{c.artista}{c.artista && c.ini ? ", " : ""}{c.ini ? `desde el ${aReloj(c.ini)}` : ""}</small></span>
            </div>
            {suena === c.id && c.y && <iframe title={c.titulo} src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(c.y.id)}?${new URLSearchParams({ autoplay: "1", rel: "0", playsinline: "1", start: String(c.ini), ...(c.hasta ? { end: String(c.hasta) } : {}) })}`} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />}
            <footer><span>{c.de === yo.nombre ? `Se la dedicaste a ${yo.otro}` : `Te la dedicó ${c.de ?? "Luis"}`}{c.t ? ` el ${fechaLarga(new Date(c.t))}` : ""}</span>{c.y && <a href={`https://www.youtube.com/watch?v=${c.y.id}${c.ini ? `&t=${c.ini}s` : ""}`} target="_blank" rel="noopener" aria-label="Abrir en YouTube"><ExternalLink /></a>}{c.de === yo.nombre && !(c as any).fija && <button type="button" onClick={() => setBorrar(c)} aria-label="Quitar"><Trash2 /></button>}</footer>
          </article>
        ))}
      </section>
      {(datos().canciones ?? []).length > 0 && <section className="seccion"><h2>Las nuestras</h2><ul className="lista">{datos().canciones.map((c, i) => <li key={i} className="fila"><span className="medio"><b>{c.titulo}</b><small>{[c.artista, c.porque].filter(Boolean).join(". ")}</small></span></li>)}</ul></section>}
      <Hoja abierta={forma} cerrar={() => setForma(false)} titulo={`Para ${yo.otro}`}><Forma listo={() => setForma(false)} /></Hoja>
      <Seguro abierta={!!borrar} cerrar={() => setBorrar(null)} titulo="¿Quitar la canción?" texto={`Ya no la verán ni tú ni ${yo.otro}.`} si="Quitarla" hacer={() => borrar && intentar(quita(borrar), "Canción quitada")} />
    </main>
  );
}
function Forma({ listo }: { listo: () => void }) {
  const yo = useYo(), [f, setF] = useState({ link: "", titulo: "", artista: "", parte: "", desde: "", hasta: "" }), [mal, setMal] = useState(""), [va, setVa] = useState(false);
  const c = (k: keyof typeof f) => ({ value: f[k], onChange: (e: any) => setF({ ...f, [k]: e.target.value }) });
  async function guardar(e: React.FormEvent) {
    e.preventDefault(); const y = leerYoutube(f.link), d = aSegundos(f.desde), h = aSegundos(f.hasta);
    if (!y) return setMal("Ese link no parece de YouTube. Cópialo desde “Compartir”.");
    if (!f.titulo.trim()) return setMal("Falta el nombre de la canción.");
    if (Number.isNaN(d) || Number.isNaN(h)) return setMal("Escribe el tiempo así: 1:15");
    if (h != null && h <= (d ?? y.inicio ?? 0)) return setMal("“Termina en” va después de donde empieza.");
    setMal(""); setVa(true); let bien = false;
    await intentar(poner(`${NUESTRO}/canciones/${nuevoId()}`, { de: yo.nombre, titulo: f.titulo.trim(), artista: f.artista.trim(), parte: f.parte.trim().slice(0, 600), link: f.link.trim(), creado: Date.now(), ...(d != null ? { desde: d } : {}), ...(h != null ? { hasta: h } : {}) }).then(() => { bien = true; }));
    setVa(false); if (bien) { contarle("cancion"); listo(); avisar("Ya está su canción"); }
  }
  return (
    <form onSubmit={guardar} noValidate>
      <label className="campo"><span>Link de YouTube</span><input className="caja" inputMode="url" autoCapitalize="none" {...c("link")} placeholder="https://youtu.be/…" /></label>
      <div className="dos"><label className="campo"><span>Canción</span><input className="caja" {...c("titulo")} maxLength={90} /></label><label className="campo"><span>Artista</span><input className="caja" {...c("artista")} maxLength={90} /></label></div>
      <label className="campo"><span>¿Por qué se la dedicas?</span><textarea className="caja" {...c("parte")} maxLength={600} placeholder={`Qué parte es para ${yo.esLuis ? "ella" : "él"}, o qué quieres decirle`} /></label>
      <div className="dos"><label className="campo"><span>Empieza en</span><input className="caja" {...c("desde")} placeholder="1:15" /></label><label className="campo"><span>Termina en</span><input className="caja" {...c("hasta")} placeholder="Opcional" /></label></div>
      {mal && <p role="alert" style={{ color: "#c0304a", fontWeight: 560, marginBottom: ".8rem" }}>{mal}</p>}
      <button type="submit" className="boton ancho" disabled={va}>Dedicársela</button>
    </form>
  );
}
