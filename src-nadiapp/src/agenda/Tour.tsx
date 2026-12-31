/* El tour de la primera vez: va señalando cada parte de la agenda con una lucecita */
import { useEffect, useLayoutEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft } from "lucide-react";
import { poner } from "@/nube";
import { useYo } from "@/nube/sesion";
import { intentar } from "@/piezas/avisos";
import { fiesta } from "@/piezas/chispas";
import { Mascota } from "@/jugar/Mascota";
import { toque } from "@/util/toque";
import { ESPECIES_COMPA, R, compaDe, type Plan } from "./datos";
import type { Tab } from "./Agenda";
import { Instalar } from "./Instalar";

interface Paso { sel?: string; tab?: Tab; t: string; x: string }

export function Tour({ plan, ir, cerrar }: { plan: Plan; ir: (t: Tab) => void; cerrar: () => void }) {
  const yo = useYo(), compa = compaDe(plan.aj), nombre = plan.aj.apodo || yo.nombre, [i, setI] = useState(0), [caja, setCaja] = useState<DOMRect | null>(null);
  const PASOS: Paso[] = [
    { t: `¡Hola, ${nombre}!`, x: "Esta es tu agenda para 2027. Es solo tuya: nadie más la ve. Primero, escoge quién te va a acompañar." },
    { sel: "monte", tab: "hoy", t: "Tu montaña del año", x: `Cada meta es una banderita en el caminito. Mientras más avanzas, más sube ${compa.n}, hasta la cima.` },
    { sel: "prioridad", tab: "hoy", t: "Lo más importante del día", x: "Escribe una sola cosa. Cuando la hagas, palomeala: te da 25 puntos." },
    { sel: "agregar", tab: "hoy", t: "Apunta lo que tengas que hacer", x: "Para hoy, para mañana o para dentro de una semana. Cada cosa hecha suma 10 puntos." },
    { sel: "marcas", t: "Tu racha y tus puntos", x: "El fueguito cuenta los días seguidos que haces algo. Con los puntos subes de nivel." },
    { sel: "calendario", tab: "calendario", t: "Tu calendario", x: `${compa.n} brinca al día que toques, y abajo ves lo de ese día. También puedes ver todo el año en cuadritos.` },
    { sel: "tab-metas", tab: "metas", t: "Tus metas", x: "Divide cada meta en pasos chiquitos. Al cumplir una, llega su banderita a la montaña." },
    { sel: "tab-suenos", tab: "suenos", t: "Tu tablero de sueños", x: "Lo que quieres ver en tu año: lugares, cosas y cómo te quieres sentir." },
    { sel: "tu-compa", tab: "tu", t: "Hazla tuya", x: "Aquí cambias cómo te saludo, tus colores, quién te acompaña y el cielo de tu montaña." },
    { t: "¡Lista para tu 2027!", x: "Ponla en tu pantalla de inicio para abrirla como una app." },
  ];
  const p = PASOS[i], ult = i === PASOS.length - 1;
  useEffect(() => { if (p.tab) ir(p.tab); }, [i]); // eslint-disable-line
  /* Dónde está lo que se señala */
  useLayoutEffect(() => {
    if (!p.sel) { setCaja(null); return; }
    let vivo = true; const busca = (n = 0) => { const el = document.querySelector<HTMLElement>(`[data-tour="${p.sel}"]`); if (!el) { if (n < 20 && vivo) setTimeout(() => busca(n + 1), 80); else setCaja(null); return; } el.scrollIntoView({ block: "center", behavior: n ? "auto" : "smooth" }); setTimeout(() => { if (vivo) setCaja(el.getBoundingClientRect()); }, 380); };
    busca();
    const f = () => { const el = document.querySelector<HTMLElement>(`[data-tour="${p.sel}"]`); if (el) setCaja(el.getBoundingClientRect()); };
    addEventListener("resize", f); addEventListener("scroll", f, { passive: true });
    return () => { vivo = false; removeEventListener("resize", f); removeEventListener("scroll", f); };
  }, [i]); // eslint-disable-line
  const sig = () => { toque(6); if (ult) { fiesta(5); cerrar(); } else setI(i + 1); };
  const arriba = caja && caja.top + caja.height / 2 > innerHeight / 2, m = 8;
  return createPortal(
    <div className="tour" role="dialog" aria-modal="true" aria-label="Cómo funciona tu agenda">
      {caja ? <div className="tour-luz" style={{ left: caja.left - m, top: caja.top - m, width: caja.width + m * 2, height: caja.height + m * 2 }} /> : <div className="tour-velo" />}
      <div className={`tour-tarjeta${caja ? (arriba ? " arriba" : " abajo") : " centro"}`} style={caja ? (arriba ? { bottom: Math.max(12, innerHeight - caja.top + m + 12) } : { top: Math.min(innerHeight - 220, caja.bottom + m + 12) }) : undefined} key={i}>
        {i === 0 && <div className="tour-compa"><Mascota color={compa.c} especie={compa.e} modo="feliz" /></div>}
        <small>{i + 1} de {PASOS.length}</small>
        <h2>{p.t}</h2>
        <p>{p.x}</p>
        {i === 0 && <div className="a-especies tour-especies">{ESPECIES_COMPA.map(([k, n]) => <button key={k} type="button" aria-pressed={compa.e === k} onClick={() => { toque(5); intentar(poner(R.ajustes(), { compaE: k })); }}><span><Mascota color={compa.c} especie={k} /></span>{n}</button>)}</div>}
        {ult && <div className="tour-instalar"><Instalar /></div>}
        <div className="tour-botones">
          {i > 0 ? <button type="button" className="redondo" onClick={() => setI(i - 1)} aria-label="Atrás"><ChevronLeft /></button> : <button type="button" className="boton suave chiquito" onClick={cerrar}>Saltar</button>}
          <button type="button" className="boton" onClick={sig}>{ult ? "¡Empezar!" : i === 0 ? `Vamos, ${compa.n}` : "Siguiente"}</button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
