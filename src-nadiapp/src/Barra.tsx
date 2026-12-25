import { useRef, useState } from "react";
import { ir } from "./ruta";

import { useYo } from "./nube/sesion";
import { Corazon, Quien } from "./piezas/comunes";
import { Mandar } from "./corazon/Mandar";
import { useNovedades } from "./corazon/novedades";
import { toque } from "./util/toque";

/* Iconos propios: el mirador, la cajita de fotos y el rehilete */
export const Hoy = ({ on }: { on: boolean }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
    <circle cx="6.800" cy="6.400" r="2.300" fill={on ? "currentColor" : "none"} /><path d="M2.300 19.700 8.600 11.200l3.300 4.100L16.300 8l5.400 11.700Z" fill={on ? "currentColor" : "none"} />
  </svg>
);
export const Nosotros = ({ on }: { on: boolean }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
    <path d="M8.200 5.600 15.300 3.300a1.300 1.300 0 0 1 1.640.84l3.300 10.200a1.300 1.300 0 0 1-.84 1.640L17 16.700" /><rect x="3.200" y="6.900" width="11.800" height="13.800" rx="1.500" fill={on ? "currentColor" : "none"} />
    <path d="M9.100 14.900s-2.700-1.600-2.700-3.300c0-.95.7-1.550 1.450-1.550.55 0 1 .3 1.250.75.25-.45.7-.75 1.250-.75.75 0 1.450.6 1.450 1.550 0 1.700-2.700 3.300-2.700 3.300Z" stroke={on ? "var(--hoja)" : "currentColor"} strokeWidth="1.400" fill={on ? "var(--hoja)" : "none"} />
  </svg>
);
export const Jugar = ({ on }: { on: boolean }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
    {[0, 90, 180, 270].map(r => <path key={r} d="M12 10.400V2.600c3.700.2 5.700 2.500 5.700 5.300Z" fill={on ? "currentColor" : "none"} transform={`rotate(${r} 12 10.400)`} />)}<path d="M12 14v7.800" />
  </svg>
);

export function Barra({ tab }: { tab: string }) {
  const yo = useYo(), [mandar, setMandar] = useState(false), nuevo = useNovedades(), b = useRef<HTMLButtonElement>(null);
  const T = ({ id, nombre, children, punto }: { id: string; nombre: string; children: React.ReactNode; punto?: boolean }) => (
    <button type="button" className="tab" aria-current={tab === id ? "page" : undefined} onClick={() => { toque(5); ir(id, { paso: "tab" }); }}>
      {children}<span>{nombre}</span>{punto && <i className="punto" aria-label="Hay algo nuevo" />}
    </button>
  );
  return (
    <>
      <nav className="barra" aria-label="Principal">
        <T id="hoy" nombre="Hoy" punto={nuevo.hoy}><Hoy on={tab === "hoy"} /></T>
        <T id="nosotros" nombre="Nosotros" punto={nuevo.cartas}><Nosotros on={tab === "nosotros"} /></T>
        <button ref={b} type="button" className="corazon" aria-label={`Mandarle algo a ${yo.otro}`} onClick={() => { toque(10); setMandar(true); }}><Corazon />{nuevo.buzon && <i className="punto" style={{ top: 2, left: "auto", right: 2 }} aria-label="Hay notas nuevas" />}</button>
        <T id="jugar" nombre="Jugar"><Jugar on={tab === "jugar"} /></T>
        <T id="yo" nombre={yo.nombre} punto={nuevo.pelis}><Quien n={yo.nombre} tam="1.72rem" /></T>
      </nav>
      <Mandar abierta={mandar} cerrar={() => setMandar(false)} />
    </>
  );
}
