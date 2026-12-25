/* Las películas que han visto, lo que opinó cada quien y las que siguen.
   Usa las mismas calificaciones que ya tenían. */
import { useEffect, useMemo, useRef, useState } from "react";
import { BookmarkPlus, Check, Dices, Search, Trash2, X } from "lucide-react";
import { NUESTRO, poner, quitar, useCol, useDoc } from "@/nube";
import { sesion, useYo } from "@/nube/sesion";
import { ir } from "@/ruta";
import { Cabeza, Cargando, Quien } from "@/piezas/comunes";
import { Hoja } from "@/piezas/Hoja";
import { avisar, intentar } from "@/piezas/avisos";
import { chispasEn } from "@/piezas/chispas";
import { alguno } from "@/util/azar";
import { toque } from "@/util/toque";
import { Flechas } from "@/piezas/corre";
import { buscarPelis, detalle, duracion, type Peli } from "./tmdb";
import "./pelis.css";

interface Nota { movieId: number; title: string; posterUrl: string; year: string; rating: number; review?: string; timestamp: number; userId: string; username: string }
export interface PorVer { t: string; p: string; y: string; por: string; creado: number }
const PUB = "artifacts/nadiapp-b44ae/public/data/community_ratings", PRI = () => `artifacts/nadiapp-b44ae/users/${sesion().uid}/ratings`;
const Estrella = ({ si }: { si: boolean }) => <svg viewBox="0 0 24 24" className={si ? "si" : ""} aria-hidden="true"><path d="M12 2.600l2.850 5.900 6.500.900-4.700 4.500 1.150 6.450L12 17.250l-5.800 3.100 1.150-6.450-4.700-4.500 6.500-.9Z" /></svg>;
export const Poster = ({ m }: { m: { t: string; p: string } }) => (m.p && !m.p.includes("placehold.co") ? <img src={m.p.replace("/w200/", "/w342/")} alt="" loading="lazy" draggable={false} onError={e => e.currentTarget.classList.add("rota")} /> : <span className="sin-poster">{m.t}</span>);

export default function Pelis() {
  const yo = useYo(), { valor, cargando } = useCol<Nota>(PUB), ver = useCol<PorVer>(`${NUESTRO}/pelis_ver`).valor ?? [], mt = useCol<any>(`${NUESTRO}/pelis_match`).valor;
  const [q, setQ] = useState(""), [res, setRes] = useState<Peli[] | null | "mal">(null), [abre, setAbre] = useState<Peli | null>(null), [ult, setUlt] = useState<Peli | null>(null), [de, setDe] = useState("ambos"), tira = useRef<HTMLDivElement>(null);
  useEffect(() => { if (abre) setUlt(abre); }, [abre]);
  useEffect(() => { const t = q.trim(); if (t.length < 2) { setRes(null); return; } let v = true; const k = setTimeout(() => buscarPelis(t).then(r => v && setRes(r), () => v && setRes("mal")), 350); return () => { v = false; clearTimeout(k); }; }, [q]);
  const nombre = (n: Nota) => (/luis/i.test(n.username) ? "Luis" : /nadia/i.test(n.username) ? "Nadia" : n.username);
  const vistas = useMemo(() => { const m = new Map<number, { m: Peli; n: Record<string, Nota>; ts: number }>(); (valor ?? []).forEach(n => { const x = m.get(n.movieId) ?? { m: { id: n.movieId, t: n.title, p: n.posterUrl, y: n.year }, n: {}, ts: 0 }; x.n[nombre(n)] = n; x.ts = Math.max(x.ts, n.timestamp ?? 0); m.set(n.movieId, x); }); return [...m.values()].sort((a, b) => b.ts - a.ts); }, [valor]);
  const juntos = vistas.filter(v => v.n.Nadia && v.n.Luis), igual = juntos.filter(v => Math.abs(v.n.Nadia.rating - v.n.Luis.rating) <= 1).length, l = de === "ambos" ? vistas : vistas.filter(v => v.n[de]), cola = [...ver].sort((a, b) => b.creado - a.creado);
  const faltan = useMemo(() => { const o = mt?.find(x => x.id === yo.otro)?.si ?? {}, y = mt?.find(x => x.id === yo.nombre) ?? {}; return Object.keys(o).filter(k => !y.si?.[k] && !y.no?.[k]).length; }, [mt, yo]);
  return (
    <main className="pagina pelis">
      <Cabeza casa="yo" /><h1 className="titulo">Películas</h1>
      <label className="buscar"><Search /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Busca la que acaban de ver" aria-label="Buscar una película" enterKeyHint="search" />{q && <button type="button" className="redondo" aria-label="Borrar" onClick={() => setQ("")}><X /></button>}</label>
      {q.trim().length > 1 ? (res === null ? <Cargando /> : res === "mal" ? <p className="vacio">No se pudo buscar. Revisa tu internet.</p> : res.length ? <div className="posters">{res.map(m => <button key={m.id} type="button" onClick={() => setAbre(m)}><Poster m={m} /><strong>{m.t}</strong><small>{m.y}</small></button>)}</div> : <p className="vacio">No apareció ninguna con ese nombre.</p>) : <>
        <button type="button" className="ir-match" onClick={() => ir("match")}><span aria-hidden="true">{[null, null, null, ...(cola.length ? cola : vistas.map(v => v.m)).slice(0, 3)].slice(-3).map((m, i) => <i key={i}>{m && <Poster m={m} />}</i>)}</span><span><strong>¿Qué vemos hoy?</strong><small>{faltan ? `${yo.otro} ya eligió ${faltan}. A ver si coinciden` : "Deslicen y vean en cuál coinciden"}</small></span></button>
        {cola.length > 0 && <section className="seccion"><div className="renglon"><h2>Por ver</h2>{cola.length > 1 && <button type="button" className="enlace" onClick={() => { const m = alguno(cola); toque([8, 30, 8]); avisar(`Hoy toca ${m.t}`); setAbre({ id: +m.id, t: m.t, p: m.p, y: m.y }); }}><Dices />Elige una</button>}</div><div className="marco-tira"><div className="tira" ref={tira}>{cola.map(m => <button key={m.id} type="button" onClick={() => setAbre({ id: +m.id, t: m.t, p: m.p, y: m.y })}><Poster m={m} /><strong>{m.t}</strong></button>)}</div><Flechas de={tira} /></div></section>}
        <section className="seccion ya-vieron"><h2>Las que ya vieron</h2>
          {cargando ? <Cargando /> : vistas.length ? <>
            {juntos.length > 1 && <p className="tenue" style={{ margin: "-.5rem 0 .9rem" }}>De {juntos.length} que vieron los dos, coinciden en {igual}.</p>}
            <div className="fichas" style={{ marginBottom: "1.1rem" }}>{[["ambos", "Todas"], [yo.nombre, "Las mías"], [yo.otro, `Las de ${yo.otro}`]].map(([k, n]) => <button key={k} type="button" className="ficha" aria-pressed={de === k} onClick={() => setDe(k)}>{n}</button>)}</div>
            <div className="posters">{l.map(v => <button key={v.m.id} type="button" onClick={() => setAbre(v.m)}><Poster m={v.m} /><strong>{v.m.t}</strong><span className="puntos">{(["Nadia", "Luis"] as const).filter(n => v.n[n]).map(n => <span key={n} className={n.toLowerCase()}>{v.n[n].rating}<Estrella si /></span>)}</span></button>)}</div></>
            : <div className="vacio"><p>Busca arriba la última que vieron y pónganle estrellas. Aquí se van juntando.</p></div>}</section>
        <p className="chico tenue centro" style={{ marginTop: "2rem" }}>Los pósters y datos son de TMDB. Esta app usa su API, pero no está avalada ni certificada por TMDB.</p></>}
      <Hoja abierta={!!abre} cerrar={() => setAbre(null)} clase="ancha una-p" titulo={(abre ?? ult)?.t ?? ""}>{(abre ?? ult) && <UnaPeli key={(abre ?? ult)!.id} m={(abre ?? ult)!} notas={vistas.find(v => v.m.id === (abre ?? ult)!.id)?.n ?? {}} listo={() => { setAbre(null); setQ(""); }} />}</Hoja>
    </main>
  );
}

function UnaPeli({ m, notas, listo }: { m: Peli; notas: Record<string, Nota>; listo: () => void }) {
  const yo = useYo(), mia = notas[yo.nombre], suya = notas[yo.otro], [r, setR] = useState(mia?.rating ?? 0), [t, setT] = useState(mia?.review ?? ""), [d, setD] = useState<Awaited<ReturnType<typeof detalle>> | null>(null), [va, setVa] = useState(false), cola = useDoc<PorVer>(`${NUESTRO}/pelis_ver/${m.id}`).valor;
  useEffect(() => { let v = true; detalle(m.id).then(x => v && setD(x), () => {}); return () => { v = false; }; }, [m.id]);
  async function guardar() {
    setVa(true); let bien = false; const x = { movieId: m.id, title: m.t, posterUrl: m.p.replace("/w342/", "/w200/"), year: m.y, rating: r, review: t.trim(), timestamp: Date.now() };
    await intentar(Promise.all([poner(`${PRI()}/${m.id}`, x, false), poner(`${PUB}/${m.id}_${yo.uid}`, { ...x, userId: yo.uid, username: yo.nombre }, false), ...(cola ? [quitar(`${NUESTRO}/pelis_ver/${m.id}`)] : [])]).then(() => { bien = true; }), "Guardado"); setVa(false); if (bien) listo();
  }
  const borrar = () => { intentar(Promise.all([quitar(`${PRI()}/${m.id}`), quitar(`${PUB}/${m.id}_${yo.uid}`)]), "Se quitó tu calificación"); listo(); };
  const guardarla = () => { toque(8); if (cola) intentar(quitar(`${NUESTRO}/pelis_ver/${m.id}`), "Ya no está en la lista"); else intentar(poner(`${NUESTRO}/pelis_ver/${m.id}`, { t: m.t, p: m.p, y: m.y, por: yo.nombre, creado: Date.now() }), "Guardada para verla juntos"); };
  return (
    <div className="una-peli">
      <div className="arriba-p"><div className="p-img"><Poster m={m} /></div><div><p className="tenue">{[m.y, d && duracion(d.min)].filter(Boolean).join(", ")}</p><p>{d?.generos.slice(0, 3).join(", ")}</p><button type="button" className="boton suave chiquito" aria-pressed={!!cola} onClick={guardarla}>{cola ? <Check /> : <BookmarkPlus />}{cola ? "Por ver" : "Para verla luego"}</button></div></div>
      {(m.r || d?.texto) && <p className="sinopsis">{m.r || d?.texto}</p>}
      {suya && <div className="su-nota"><Quien n={yo.otro} /><div><span className="estrellitas chicas" aria-label={`${suya.rating} de 5`}>{[1, 2, 3, 4, 5].map(i => <Estrella key={i} si={i <= suya.rating} />)}</span>{suya.review && <p>“{suya.review}”</p>}</div></div>}
      <h3>{mia ? "Lo que opinaste" : "¿Ya la viste? ¿Qué te pareció?"}</h3>
      <div className="estrellitas" role="radiogroup" aria-label="Estrellas">{[1, 2, 3, 4, 5].map(i => <button key={i} type="button" role="radio" aria-checked={r === i} aria-label={`${i} de 5`} onClick={e => { setR(i); toque(6 + i * 2); if (i === 5) chispasEn(e.currentTarget, { cuantas: 12, formas: ["estrella"], colores: ["#ffc555", "#ffb62e"] }); }}><Estrella si={i <= r} /></button>)}</div>
      {r > 0 && <><textarea className="caja" style={{ minHeight: "4.6rem" }} value={t} onChange={e => setT(e.target.value)} maxLength={600} placeholder="Unas palabras (si quieres)" aria-label="Tu reseña" /><button type="button" className="boton ancho" disabled={va} onClick={guardar}>Guardar</button></>}
      {mia && <button type="button" className="boton peligro ancho" onClick={borrar}><Trash2 />Quitar mi calificación</button>}
    </div>
  );
}
