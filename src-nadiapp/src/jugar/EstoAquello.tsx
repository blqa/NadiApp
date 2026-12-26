import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { NUESTRO, poner, useDoc } from "@/nube";
import { useYo } from "@/nube/sesion";
import { Cabeza, Cargando, Quien } from "@/piezas/comunes";
import { intentar } from "@/piezas/avisos";
import { chispas } from "@/piezas/chispas";
import { toque } from "@/util/toque";
import { suena } from "@/util/suena";
import { usePC, useTeclas } from "@/util/pc";
import "./esto.css";

type D = Partial<Record<"Nadia" | "Luis", Record<string, number>>>;
/** Agrega más al final (nunca en medio, para que no se revuelvan las respuestas) */
export const PARES: [string, string][] = [
  ["Playa", "Montaña"], ["Tacos de pastor", "Sushi"], ["Mandar audios", "Mandar mensajes"], ["Dormir tarde", "Despertar temprano"], ["Peli en casa", "Ir al cine"], ["Lluvia", "Sol"], ["Café", "Chocolate caliente"], ["Perritos", "Gatitos"],
  ["Abrazo largo", "Beso corto"], ["Cocinar", "Pedir a domicilio"], ["Planear todo", "Ver qué sale"], ["Maruchan", "Carl's Jr."], ["Correr", "Caminar"], ["Regalo hecho a mano", "Regalo comprado"], ["Pedir perdón primero", "Esperar a que se pase"], ["Concierto", "Museo"],
  ["Dulce", "Salado"], ["Dormir de cucharita", "Cada quien su lado"], ["Six Flags", "Balneario"], ["Leer", "Ver una serie"], ["Foto posada", "Foto movida"], ["Con chile", "Sin chile"], ["Navidad", "Día de Muertos"], ["Cantar en el coche", "Dormir en el coche"],
  ["Casa con jardín", "Depa con vista"], ["Boda grande", "Boda chiquita"], ["Viajar en camión", "Viajar en avión"], ["Mañanitas a las 12", "Mañanitas al despertar"], ["Decir “te amo”", "Demostrarlo"], ["Ver el atardecer", "Ver el amanecer"], ["Palomitas de mantequilla", "Palomitas acarameladas"], ["Terror", "Romance"],
  ["Calcetines puestos", "Pies al aire"], ["Tres hijos", "Tres gatos"], ["Guardar secretos", "Contar todo"], ["Llegar temprano", "Llegar justo"], ["Tortilla de maíz", "Tortilla de harina"], ["Cobija pesada", "Ventilador"], ["Pueblo mágico", "Ciudad enorme"], ["Escribir cartas", "Recibir cartas"],
  ["Bailar", "Ver bailar"], ["Juegos de mesa", "Videojuegos"], ["Ducha larga", "Ducha rápida"], ["Helado en invierno", "Sopa en verano"], ["Mil fotos", "Ninguna, solo vivirlo"], ["Sorpresas", "Saber todo antes"], ["Pan de muerto", "Rosca de Reyes"], ["Ir en Metro", "Ir en Uber"],
  ["Hablar en la noche", "Hablar en la mañana"], ["Domingo de cama", "Domingo de calle"], ["Pizza", "Hamburguesa"], ["El mar de noche", "El bosque de día"], ["Un tatuaje juntos", "Un viaje juntos"], ["Ganar", "Que ganes tú"], ["Quesadilla con queso", "Quesadilla sin queso"], ["Pasado: revivir un día", "Futuro: ver un día"],
  ["Playera suya", "Sudadera suya"], ["Cumplir en fiesta", "Cumplir en familia"], ["Apodos cursis", "Apodos chistosos"], ["Primera cita otra vez", "Primer beso otra vez"],
];

export default function EstoAquello() {
  const yo = useYo(), ruta = `${NUESTRO}/juegos/estoaquello`, d = useDoc<D>(ruta).valor, [ver, setVer] = useState<number | null>(null), [lista, setLista] = useState(false), pc = usePC();
  const m = d?.[yo.nombre] ?? {}, s = d?.[yo.otro] ?? {}, faltan = useMemo(() => PARES.map((_, i) => i).filter(i => m[i] == null), [d, yo.nombre]);
  const juntos = PARES.map((_, i) => i).filter(i => m[i] != null && s[i] != null), igual = juntos.filter(i => m[i] === s[i]).length, i = ver ?? faltan.find(x => s[x] != null) ?? faltan[0], p = PARES[i];
  useTeclas(k => { const v = k === "ArrowLeft" ? 0 : k === "ArrowRight" ? 1 : -1, b = v < 0 || lista || !p ? null : document.querySelectorAll<HTMLElement>(".partida:last-of-type .lado")[v]; if (!b) return; const r = b.getBoundingClientRect(); elegir(v, { clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }); });
  if (d === undefined) return <main className="pagina"><Cabeza casa="jugar" /><Cargando /></main>;
  function elegir(v: number, e: { clientX: number; clientY: number }) {
    if (ver != null) return; setVer(i); const c = s[i] === v; toque(c ? [10, 40, 16] : 8); suena(c ? "listo" : "elige");
    if (c) chispas(e.clientX, e.clientY, { cuantas: 24, arriba: false }); intentar(poner(ruta, { [yo.nombre]: { [i]: v } }));
    setTimeout(() => setVer(null), s[i] == null ? 700 : 1700);
  }
  const mia = m[i];
  return (
    <main className="esto">
      <div className="encabeza"><Cabeza casa="jugar" centro={juntos.length ? <h1>Iguales en {igual} de {juntos.length}</h1> : <h1>¿Esto o aquello?</h1>} derecha={juntos.length > 0 && <button type="button" className="ficha" aria-pressed={lista} onClick={() => setLista(v => !v)}>{lista ? "Jugar" : "Ver"}</button>} /></div>
      {lista || !p ? (
        <div className="todas-esto">{!p && !lista && <div className="vacio"><h2>¡Las contestaste todas!</h2><p>{juntos.length ? `Coinciden en ${Math.round((igual / juntos.length) * 100)}%.` : `Falta que juegue ${yo.otro}.`}</p></div>}
          {juntos.map(k => <div key={k} className={m[k] === s[k] ? "si" : ""}>{PARES[k].map((t, v) => <span key={t}><em>{m[k] === v && <Quien n={yo.nombre} tam="1.500rem" />}{s[k] === v && <Quien n={yo.otro} tam="1.500rem" />}</em>{t}</span>)}</div>)}</div>
      ) : (
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div key={i} className="partida" initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }} transition={{ type: "spring", damping: 30, stiffness: 260 }}>
            {p.map((t, v) => <button key={t} type="button" className={`lado${mia === v ? " mio" : ver != null && mia != null ? " no" : ""}`} onClick={e => elegir(v, e)}><strong>{t}</strong><span className="quien-eligio">{mia === v && <motion.i initial={{ scale: 0 }} animate={{ scale: 1 }}><Quien n={yo.nombre} tam="3rem" /></motion.i>}{ver === i && s[i] === v && <motion.i initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: .35, type: "spring", damping: 12 }}><Quien n={yo.otro} tam="3rem" /></motion.i>}</span></button>)}
            {pc && <><kbd className="tecla-i" aria-hidden="true">←</kbd><kbd className="tecla-d" aria-hidden="true">→</kbd></>}
            <b className="o">{ver === i && s[i] != null && mia != null ? (mia === s[i] ? "¡Igual!" : "Uy") : "o"}</b>
          </motion.div>
        </AnimatePresence>
      )}
      {!lista && p && <p className="cuenta-esto">{PARES.length - faltan.length} de {PARES.length}</p>}
    </main>
  );
}
