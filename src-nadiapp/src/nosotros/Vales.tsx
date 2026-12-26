import { useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import { Bath, Clapperboard, Coffee, Gift, HandHeart, Heart, IceCreamCone, MapPinned, Moon, Music, Plus, ShoppingBag, Sparkles, Trash2, Utensils, type LucideIcon } from "lucide-react";
import { NUESTRO, agregar, cambiar, quitar, useCol, type Con } from "@/nube";
import { useYo } from "@/nube/sesion";
import { ir, sigoAqui } from "@/ruta";
import { Cabeza, Cargando } from "@/piezas/comunes";
import { Hoja, Seguro } from "@/piezas/Hoja";
import { avisar, intentar } from "@/piezas/avisos";
import { fiesta } from "@/piezas/chispas";
import { fechaLarga } from "@/util/fechas";
import { toque } from "@/util/toque";
import "./vales.css";
import { contarle } from "@/avisos/cartero";

export interface Vale { de: string; para: string; titulo: string; nota?: string; icono: string; creado: number; usado?: number }
const ICONOS: Record<string, LucideIcon> = { manos: HandHeart, comida: Utensils, cafe: Coffee, peli: Clapperboard, abrazo: Heart, helado: IceCreamCone, paseo: MapPinned, dormir: Moon, musica: Music, bano: Bath, compra: ShoppingBag, regalo: Gift, sorpresa: Sparkles };
const IDEAS: [string, string][] = [["manos", "Un masaje de 20 minutos"], ["peli", "Hoy tú eliges la peli y no me quejo"], ["comida", "Te cocino lo que se te antoje"], ["abrazo", "Un abrazo de cinco minutos"], ["paseo", "Una cita sorpresa"], ["helado", "Una nieve cuando tú digas"], ["dormir", "Una siesta juntos, sin celular"], ["cafe", "Desayuno en la cama"], ["musica", "Te canto tu canción (sin burlas)"], ["regalo", "Un regalito porque sí"], ["sorpresa", "Un sí a lo que me pidas"], ["compra", "Te acompaño de compras y cargo todo"]];

export default function Vales({ partes }: { partes: string[] }) {
  const yo = useYo(), { valor, cargando } = useCol<Vale>(`${NUESTRO}/vales`), [forma, setForma] = useState(partes[0] === "nuevo"), [usar, setUsar] = useState<Con<Vale> | null>(null), [roto, setRoto] = useState("");
  useEffect(() => { if (partes[0] === "nuevo") setForma(true); }, [partes[0]]);
  const l = useMemo(() => [...(valor ?? [])].sort((a, b) => b.creado - a.creado), [valor]), mios = l.filter(v => v.para === yo.nombre && (!v.usado || v.id === roto)), dados = l.filter(v => v.de === yo.nombre && !v.usado), usados = l.filter(v => v.usado && v.id !== roto).sort((a, b) => b.usado! - a.usado!);
  function gastar(v: Con<Vale>) { setRoto(v.id); toque([12, 60, 20]); intentar(cambiar(`${NUESTRO}/vales/${v.id}`, { usado: Date.now() }).then(() => contarle("usado"))); setTimeout(() => { fiesta(4); avisar(`Listo. Enséñaselo a ${yo.otro}`); }, 420); setTimeout(() => setRoto(""), 1500); }
  return (
    <main className="pagina vales">
      <Cabeza casa="nosotros" derecha={<button type="button" className="boton chiquito" onClick={() => setForma(true)}><Plus />Regalar</button>} />
      <h1 className="titulo">Vales</h1>
      <p className="entrada">Se regalan, se guardan y se cobran cuando uno quiera.</p>
      {cargando ? <Cargando /> : <div className="grupos-vales">
        <section><h2 className="de-quien-vale">Los tuyos</h2>
        {mios.length ? mios.map(v => <Boleto key={v.id} v={v} roto={roto === v.id} accion={<button type="button" onClick={() => setUsar(v)}>Usar</button>} />) : <p className="tenue">No tienes vales por ahora. Échale una indirecta a {yo.otro}.</p>}</section>
        <section><h2 className="de-quien-vale">Los que le diste a {yo.otro}</h2>
        {dados.length ? dados.map(v => <Boleto key={v.id} v={v} accion={<button type="button" onClick={() => intentar(quitar(`${NUESTRO}/vales/${v.id}`), "Vale quitado")} aria-label="Quitar este vale"><Trash2 /></button>} />) : <button type="button" className="boton suave" onClick={() => setForma(true)}><Plus />Regalarle uno</button>}</section>
        {usados.length > 0 && <section className="ya"><h2 className="de-quien-vale">Ya cobrados</h2><ul className="cobrados">{usados.slice(0, 20).map(v => <li key={v.id}><s>{v.titulo}</s><small>{v.para === yo.nombre ? "Lo usaste" : `Lo usó ${v.para}`} el {fechaLarga(new Date(v.usado!))}</small></li>)}</ul></section>}
      </div>}
      <Hoja abierta={forma} cerrar={() => { setForma(false); if (partes[0] && sigoAqui()) ir("vales", { reemplazar: true, paso: "nada" }); }} titulo={`Un vale para ${yo.otro}`}><Forma listo={() => setForma(false)} /></Hoja>
      <Seguro abierta={!!usar} cerrar={() => setUsar(null)} titulo="¿Lo usas ahora?" texto={usar ? `“${usar.titulo}”. Solo se puede una vez.` : ""} si="Sí, cobrarlo" hacer={() => usar && gastar(usar)} />
    </main>
  );
}
function Boleto({ v, accion, roto }: { v: Con<Vale>; accion: React.ReactNode; roto?: boolean }) {
  const I = ICONOS[v.icono] ?? Sparkles;
  return (
    <div className={`boleto ${v.de.toLowerCase()}`}>
      <motion.div className="grande" animate={roto ? { x: -26, rotate: -5, opacity: 0, y: 20 } : {}} transition={{ delay: .5, duration: .7 }}><I /><span><strong>{v.titulo}</strong><small>{v.nota || `De ${v.de}`}</small></span></motion.div>
      <motion.div className="talon" animate={roto ? { x: 44, rotate: 16, y: 26, opacity: 0 } : {}} transition={{ duration: .8, ease: [.3, .1, .3, 1] }}>{accion}</motion.div>
    </div>
  );
}
function Forma({ listo }: { listo: () => void }) {
  const yo = useYo(), [t, setT] = useState(""), [ic, setIc] = useState("sorpresa"), [n, setN] = useState("");
  const dar = async () => { if (!t.trim()) return avisar("¿Vale por qué?"); if (await intentar(agregar(`${NUESTRO}/vales`, { de: yo.nombre, para: yo.otro, titulo: t.trim(), nota: n.trim(), icono: ic, creado: Date.now() }))) { contarle("vale"); listo(); fiesta(3); avisar(`${yo.otro} ya tiene su vale`); } };
  return (
    <>
      <label className="campo"><span>Vale por…</span><input className="caja" value={t} onChange={e => setT(e.target.value)} maxLength={80} placeholder="Escríbelo o elige una idea" /></label>
      <div className="fichas corre" style={{ marginBottom: "1.1rem" }}>{IDEAS.map(([i, x]) => <button key={x} type="button" className="ficha" aria-pressed={t === x} onClick={() => { setT(x); setIc(i); toque(5); }}>{x}</button>)}</div>
      <div className="iconos" role="radiogroup" aria-label="Dibujito">{Object.entries(ICONOS).map(([k, I]) => <button key={k} type="button" role="radio" aria-checked={ic === k} aria-label={k} onClick={() => setIc(k)}><I /></button>)}</div>
      <label className="campo"><span>Letras chiquitas</span><input className="caja" value={n} onChange={e => setN(e.target.value)} maxLength={90} placeholder="Opcional: no válido en lunes" /></label>
      <button type="button" className="boton ancho" onClick={dar}><Gift />Regalárselo</button>
    </>
  );
}
