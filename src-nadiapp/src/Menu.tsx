/* El menú de la computadora: las mismas pestañas del teléfono, pero con
   todo a un clic, y abajo el pastito donde vive el hijito que te acompaña. */
import { useState, type ReactNode } from "react";
import { ir } from "./ruta";
import { useYo } from "./nube/sesion";
import { Corazon, Quien } from "./piezas/comunes";
import { Mandar } from "./corazon/Mandar";
import { useNovedades } from "./corazon/novedades";
import { Paseo } from "./jugar/Paseo";
import { Hoy, Jugar, Nosotros } from "./Barra";
import { Capsula } from "./dormir/Capsula";

type Grupo = { id: string; n: string; i: (on: boolean) => ReactNode; subs: [ruta: string, nombre: string][] };
/** Pantallas que viven dentro de otra */
const DENTRO: Record<string, string> = { cumple: "codigo", resumen: "numeros" };

export function Menu({ ruta }: { ruta: string }) {
  const yo = useYo(), nuevo = useNovedades(), [mandar, setMandar] = useState(false), n0 = ruta.split("/")[0], n = DENTRO[n0] ?? n0;
  const G: Grupo[] = [
    { id: "hoy", n: "Hoy", i: on => <Hoy on={on} />, subs: [["pregunta", "La pregunta"], ["animos", "Cómo andamos"], ["buzon", "El buzón"]] },
    { id: "nosotros", n: "Nosotros", i: on => <Nosotros on={on} />, subs: [["historia", "Nuestra historia"], ["mapa", "Mapa"], ["cartas", "Cartas"], ["biblioteca", "Biblioteca"], ["razones", "Razones"], ["canciones", "Canciones"], ["suenos", "Sueños"], ["vales", "Vales"], ["numeros", "Números"], ["codigo", "Regalos"]] },
    { id: "jugar", n: "Jugar", i: on => <Jugar on={on} />, subs: [["granjita", "La granjita"], ["hijitos", "Hijitos"], ["ruleta", "Ruleta de planes"], ["esto", "Esto o aquello"], ["match", "Match de pelis"], ["personalidad", "Personalidad"], ["prado", "El prado"]] },
    { id: "yo", n: "Tu cuarto", i: () => <Quien n={yo.nombre} tam="1.700rem" />, subs: [...(yo.esLuis ? [] : [["luna", "LuNad"] as [string, string]]), ["plan", "Mi 2027"], ["nadinero", "NaDinero"], ["diario", "Diario"], ["pelis", "Películas"], ["deseos", "Deseos"], ["dormir", "Para dormir"], ["avisos", "Avisos"], ["ajustes", "Ajustes"]] },
  ];
  const abierto = G.find(g => g.id === n || g.subs.some(s => s[0] === n))?.id ?? "hoy";
  const punto: Record<string, boolean> = { buzon: nuevo.buzon, cartas: nuevo.cartas, pelis: nuevo.pelis };
  const va = (r: string) => ir(r, { paso: "tab" });
  return (
    <>
      <nav className="menu" aria-label="Principal">
        <button type="button" className="menu-logo" onClick={() => va("hoy")} aria-label="NadiApp, inicio">NadiApp</button>
        <div className="menu-lista">
          {G.map(g => (
            <div key={g.id} className="menu-grupo" data-abierto={abierto === g.id || undefined}>
              <button type="button" className="menu-tab" aria-current={n === g.id ? "page" : undefined} aria-expanded={abierto === g.id} onClick={() => va(g.id)}>
                {g.i(abierto === g.id)}<span>{g.n}</span>{abierto !== g.id && g.subs.some(s => punto[s[0]]) && <i className="punto-m" aria-label="Hay algo nuevo" />}
              </button>
              <div className="menu-subs" inert={abierto !== g.id}><div>
                {g.subs.map(([r, t]) => <button key={r} type="button" aria-current={n === r ? "page" : undefined} onClick={() => va(r)}><span>{t}</span>{punto[r] && <i className="punto-m" aria-label="Hay algo nuevo" />}</button>)}
              </div></div>
            </div>
          ))}
        </div>
        <div className="menu-abajo">
          <div className="menu-pasto">
            <svg viewBox="0 0 248 44" preserveAspectRatio="none" aria-hidden="true"><path d="M0 16C40 2 78 4 122 12C168 20 210 6 248 10V44H0Z" fill="var(--nopal-suave)" /><path d="M0 31C52 21 104 27 150 30C190 32 222 25 248 27V44H0Z" fill="color-mix(in srgb, var(--nopal) 17%, var(--nopal-suave))" /></svg>
            <Paseo enMenu />
          </div>
          {n !== "dormir" && <Capsula donde="menu" />}
          <button type="button" className="menu-corazon" onClick={() => setMandar(true)}><Corazon /><span>Mandarle algo a {yo.otro}</span></button>
        </div>
      </nav>
      <Mandar abierta={mandar} cerrar={() => setMandar(false)} />
    </>
  );
}
