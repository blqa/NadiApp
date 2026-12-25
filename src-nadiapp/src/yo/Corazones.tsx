/* La lista de "Tus corazones": se abre desde el match y en la computadora siempre está a un lado */
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { useYo } from "@/nube/sesion";
import { avisar, intentar } from "@/piezas/avisos";
import { toque } from "@/util/toque";
import { useCorazones, type Mia } from "./corazones";
import { Poster } from "./Poster";

export function Corazones() {
  const yo = useYo(), { mias, votar, olvidar } = useCorazones(), juntas = mias.filter(m => m.juntos), solas = mias.filter(m => !m.juntos);
  const quita = (m: Mia) => { toque(6); intentar(olvidar(m.id)); avisar(`Se quitó ${m.t}`, { texto: "Deshacer", hacer: () => { intentar(votar(m, true)[0]); } }); };
  const lista = (l: Mia[]) => (
    <ul><AnimatePresence initial={false}>{l.map(m => (
      <motion.li key={m.id} layout initial={{ opacity: 0, scale: .8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .9, transition: { duration: .15 } }} transition={{ type: "spring", damping: 26, stiffness: 340 }}>
        <Poster m={m} /><span><b>{m.t}</b><small>{m.y}</small></span><button type="button" className="redondo" aria-label={`Quitar ${m.t}`} onClick={() => quita(m)}><X /></button>
      </motion.li>))}</AnimatePresence></ul>
  );
  if (!mias.length) return <p className="tenue">Dale corazón a las que se te antojen y aquí se van guardando. Cuando a {yo.otro} también le guste una, pasa a “Por ver”.</p>;
  return (
    <div className="corazones">
      {juntas.length > 0 && <><h3>Las quieren ver los dos</h3>{lista(juntas)}</>}
      {solas.length > 0 && <>{juntas.length > 0 && <h3>Falta que le guste a {yo.otro}</h3>}{lista(solas)}</>}
      {!juntas.length && <p className="chico tenue">Cuando a {yo.otro} también le guste una, pasa a “Por ver”.</p>}
    </div>
  );
}
