import { useEffect } from "react";
import { createPortal } from "react-dom";
import { motion } from "motion/react";
import { sinMovimiento, toque } from "@/util/toque";
import { suena } from "@/util/suena";

export const Lacre = ({ c = "#c2255c" }: { c?: string }) => (
  <svg viewBox="-20 -20 40 40" aria-hidden="true"><path d="M0 -18C5 -19 8 -15 12 -14C17 -12 17 -7 18 -2C20 3 16 7 14 11C12 16 7 16 2 18C-3 20 -7 16 -12 14C-16 12 -17 7 -18 2C-20 -3 -16 -7 -14 -12C-11 -17 -5 -17 0 -18Z" fill={c} /><circle r="11.500" fill="none" stroke="#fff" strokeOpacity=".28" strokeWidth="1.600" /><path d="M0 7.500C-9 1.500 -9.500 -3.500 -7 -6C-4.500 -8 -1 -6.500 0 -3.500C1 -6.500 4.500 -8 7 -6C9.500 -3.500 9 1.500 0 7.500Z" fill="#fff" fillOpacity=".82" /></svg>
);
/** El sobre se abre, sale la carta y se queda leyéndola */
export function SobreAbre({ color, lacre, listo }: { color: string; lacre?: string; listo: () => void }) {
  useEffect(() => { if (sinMovimiento()) { listo(); return; } toque(8); setTimeout(() => suena("sobre"), 330); const a = setTimeout(() => toque([6, 30, 10]), 380), t = setTimeout(listo, 1500); return () => { clearTimeout(a); clearTimeout(t); }; }, []); // eslint-disable-line
  return createPortal(
    <motion.div className="abriendo" style={{ ["--c" as any]: color }} onClick={listo} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: .2 }}>
      <motion.div className="entero" initial={{ y: 60, scale: .7, rotate: -5 }} animate={{ y: 0, scale: 1, rotate: 0 }} transition={{ type: "spring", damping: 17, stiffness: 240 }}>
        <div className="atras" />
        <motion.div className="solapa" style={{ zIndex: 1 }} initial={{ rotateX: 0 }} animate={{ rotateX: 180 }} transition={{ delay: .5, duration: .38, ease: "easeInOut" }} />
        <motion.div className="papel-sale" style={{ zIndex: 2 }} initial={{ y: 0 }} animate={{ y: "-74%", scale: 1.03 }} transition={{ delay: .84, duration: .5, ease: [.2, .8, .2, 1] }}><i /><i /><i /><i /></motion.div>
        <div className="frente" style={{ zIndex: 3 }} />
        <motion.div className="lacre" style={{ zIndex: 4 }} initial={{ scale: 1 }} animate={{ scale: [1, 1.250, .2], opacity: [1, 1, 0], rotate: [0, -8, 30] }} transition={{ delay: .3, duration: .32 }}><Lacre c={lacre} /></motion.div>
      </motion.div>
    </motion.div>, document.body);
}
