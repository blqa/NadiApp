/* Un pedacito de pantalla bloqueada: así se ve un aviso cuando llega */
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { DIAS, fechaLarga, mayus } from "@/util/fechas";
import type { Grupo } from "./cartero";
import "./avisos.css";

export const EJEMPLO: Record<Grupo, (q: string) => [string, string]> = {
  cartas: q => [`${q} te escribió una carta`, "Está en tu cajón, esperándote."], buzon: q => [`${q} te mandó flores`, "Hay un ramo en tu buzón."], pienso: q => [`${q} está pensando en ti`, "Ahorita, en este momento."],
  juegos: q => [`${q} ya contestó las 10 de hoy`, "¿Esto o aquello? Te toca a ti."], cosas: q => [`${q} te grabó un cuento con su voz`, "Está con los cuentos para dormir."], hijitos: () => ["Chispa ya regresó del paseo", "Trae algo en la mochila."],
};
export function Bloqueada({ otro, grupo = "cartas", apagada }: { otro: string; grupo?: Grupo; apagada?: boolean }) {
  const [t, setT] = useState(() => new Date()), [a, b] = EJEMPLO[grupo](otro);
  useEffect(() => { const i = setInterval(() => setT(new Date()), 10e3); return () => clearInterval(i); }, []);
  return (
    <div className={`bloqueada${apagada ? " apagada" : ""}`} aria-hidden="true">
      <svg className="b-monte" viewBox="0 0 400 130" preserveAspectRatio="none"><path d="M0 84Q46 60 92 74T176 50Q214 26 244 52L282 24Q292 18 302 24L344 62Q372 78 400 70V130H0Z" fill="#4a37a0" /><path d="M282 24Q292 18 302 24L314 38L304 35L296 43L286 36L272 40Z" fill="#e9e2ff" /><path d="M0 104Q90 82 190 100T400 94V130H0Z" fill="#33257c" /></svg>
      <p><span>{mayus(DIAS[t.getDay()])} {fechaLarga(t)}</span><b>{t.getHours()}:{String(t.getMinutes()).padStart(2, "0")}</b></p>
      <div className="b-caja"><AnimatePresence mode="popLayout" initial={false}>
        <motion.div key={apagada ? "no" : grupo} className="b-aviso" initial={{ y: -34, opacity: 0, scale: .92 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .95 }} transition={{ type: "spring", damping: 22, stiffness: 320 }}>
          {!apagada && <><img src="./app/icono-192.png" alt="" /><span><strong>{a}</strong><small>{b}</small></span><em>ahora</em></>}
        </motion.div>
      </AnimatePresence></div>
    </div>
  );
}
