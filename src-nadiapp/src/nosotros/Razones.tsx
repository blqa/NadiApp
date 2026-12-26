import { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { PenLine, Search, Trash2 } from "lucide-react";
import { datos } from "@/contenido";
import { NUESTRO, agregar, quitar, useCol } from "@/nube";
import { useYo, type Nombre } from "@/nube/sesion";
import { Cabeza } from "@/piezas/comunes";
import { Hoja } from "@/piezas/Hoja";
import { avisar, intentar } from "@/piezas/avisos";
import { chispasEn } from "@/piezas/chispas";
import { toque } from "@/util/toque";
import { hoy0 } from "@/util/fechas";
import { Frasco } from "./objetos";
import "./razones.css";
import { contarle } from "@/avisos/cartero";

interface R { de: Nombre; titulo: string; texto: string; creado: number }
export default function Razones() {
  const yo = useYo(), nuevas = useCol<R>(`${NUESTRO}/razones`).valor, [de, setDe] = useState<Nombre>(yo.nombre); // para quién son
  const l = useMemo(() => {
    const n = (nuevas ?? []).filter(r => r.de !== de).sort((a, b) => a.creado - b.creado);
    return [...(de === "Nadia" ? datos().razones.map(r => ({ ...r, id: "", mia: false })) : []), ...n.map(r => ({ titulo: r.titulo, texto: r.texto, id: r.id, mia: r.de === yo.nombre }))];
  }, [nuevas, de, yo.nombre]);
  const [i, setI] = useState(-1), [q, setQ] = useState(""), [forma, setForma] = useState(false), [t, setT] = useState(""), [x, setX] = useState(""), fr = useRef<HTMLButtonElement>(null);
  const sacar = () => {
    if (!l.length) return; let n = i < 0 ? Math.floor(+hoy0() / 864e5) % l.length : Math.floor(Math.random() * l.length); if (n === i && l.length > 1) n = (n + 1) % l.length;
    toque([6, 30, 6]); chispasEn(fr.current, { cuantas: 7, formas: ["corazon"], fuerza: .8 }); setI(n);
  };
  const guardar = async () => { if (!t.trim() || !x.trim()) return avisar("Faltan el título o la razón"); if (await intentar(agregar(`${NUESTRO}/razones`, { de: yo.nombre, titulo: t.trim(), texto: x.trim(), creado: Date.now() }))) { contarle("razon"); setForma(false); setT(""); setX(""); setDe(yo.otro); avisar(`Un papelito más en el frasco de ${yo.otro}`); } };
  const busca = q.trim().toLowerCase(), ven = l.map((r, k) => ({ ...r, k })).filter(r => !busca || (r.titulo + " " + r.texto).toLowerCase().includes(busca)), r = l[i];
  return (
    <main className="pagina razones">
      <Cabeza casa="nosotros" derecha={<button type="button" className="boton chiquito" onClick={() => setForma(true)}><PenLine />Escribir</button>} />
      <h1 className="titulo">Razones para quererte</h1>
      <div className="fichas"><button type="button" className="ficha" aria-pressed={de === "Nadia"} onClick={() => { setDe("Nadia"); setI(-1); }}>El frasco de Nadia</button><button type="button" className="ficha" aria-pressed={de === "Luis"} onClick={() => { setDe("Luis"); setI(-1); }}>El de Luis</button></div>
      <div className="mesa-frasco">
        <AnimatePresence mode="popLayout">
          {r && <motion.article key={i + de} className="papel-razon" initial={{ y: 130, scale: .25, rotate: -24, opacity: 0 }} animate={{ y: 0, scale: 1, rotate: -1, opacity: 1 }} exit={{ x: -220, rotate: -18, opacity: 0, transition: { duration: .22 } }} transition={{ type: "spring", damping: 17, stiffness: 190 }}><small>Razón {i + 1} de {l.length}</small><h2>{r.titulo}</h2><p>{r.texto}</p></motion.article>}
        </AnimatePresence>
        <button ref={fr} type="button" className="frasco" onClick={sacar} disabled={!l.length} aria-label="Sacar una razón"><Frasco c={de === "Nadia" ? "#e2447f" : "#7d62d6"} /></button>
        <p>{!l.length ? (yo.nombre === de ? `Cuando ${yo.otro} escriba razones para ti, caen aquí.` : `Está vacío. Escríbele la primera a ${de}.`) : i < 0 ? `${l.length} papelitos. Toca el frasco.` : "Tócalo para sacar otro."}</p>
        {!l.length && yo.nombre !== de && <button type="button" className="boton" onClick={() => setForma(true)}>Escribir la primera</button>}
      </div>
      {l.length > 3 && <section className="seccion"><h2>Todas</h2><label className="buscador"><Search /><input className="caja" type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Buscar: ojitos, Huasca, abrazos" aria-label="Buscar una razón" /></label>
        <ol className="todas">{ven.map(r => <li key={r.k}><b>{r.k + 1}</b><span><strong>{r.titulo}</strong><p>{r.texto}</p></span>{r.mia && r.id && <button type="button" onClick={() => intentar(quitar(`${NUESTRO}/razones/${r.id}`), "Quitada")} aria-label="Quitar"><Trash2 /></button>}</li>)}</ol>{!ven.length && <p className="tenue centro">Ninguna dice eso. Prueba con otra palabra.</p>}</section>}
      <Hoja abierta={forma} cerrar={() => setForma(false)} titulo={`Una razón para ${yo.otro}`}>
        <label className="campo"><span>En pocas palabras</span><input className="caja" value={t} maxLength={70} onChange={e => setT(e.target.value)} placeholder="Cómo te ríes de tus propios chistes" /></label>
        <label className="campo"><span>La razón</span><textarea className="caja" value={x} maxLength={700} onChange={e => setX(e.target.value)} /></label>
        <button type="button" className="boton ancho" onClick={guardar}>Meterla al frasco</button>
      </Hoja>
    </main>
  );
}
