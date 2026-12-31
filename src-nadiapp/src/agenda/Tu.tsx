/* Tú: todo lo que se puede personalizar de la agenda */
import { useEffect, useState } from "react";
import { Heart, LogOut, Moon, PlayCircle, Sun, SunMoon, Sunrise, Sunset } from "lucide-react";
import { poner } from "@/nube";
import { salir, useYo } from "@/nube/sesion";
import { intentar } from "@/piezas/avisos";
import { Mascota } from "@/jugar/Mascota";
import { COLORES } from "@/jugar/hijito";
import { toque } from "@/util/toque";
import { COLORES_AGENDA, COLORES_COMPA, ESPECIES_COMPA, R, compaDe, type Ajustes, type Hora, type Plan, type Tema } from "./datos";
import { Instalar } from "./Instalar";

const HORAS: [Hora, string, React.ReactNode][] = [["auto", "Según la hora", null], ["alba", "Amanecer", <Sunrise key="a" />], ["dia", "Día", <Sun key="d" />], ["tarde", "Atardecer", <Sunset key="t" />], ["noche", "Noche", <Moon key="n" />]];
const TEMAS: [Tema, string, React.ReactNode][] = [["dia", "Clarita", <Sun key="d" />], ["noche", "Oscurita", <Moon key="n" />], ["auto", "Según la hora", <SunMoon key="a" />]];

/** Pone el color y el tema en toda la página (y se acuerda para la próxima vez que abra) */
export function aplicar(a: Ajustes) {
  const r = document.documentElement, c = COLORES_AGENDA[a.color ?? "rosa"] ?? COLORES_AGENDA.rosa, t = a.tema ?? "dia", h = new Date().getHours();
  r.dataset.color = a.color ?? "rosa"; r.style.setProperty("--yo", c.yo); r.style.setProperty("--yo-suave", c.suave); r.style.setProperty("--a-fondo", c.fondo);
  r.dataset.tema = t === "auto" ? (h >= 19 || h < 7 ? "noche" : "dia") : t;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", r.dataset.tema === "noche" ? "#1d1636" : c.suave);
  try { localStorage.setItem("agenda-color", a.color ?? "rosa"); localStorage.setItem("agenda-tema", t); } catch { /* nada */ }
}

export function Tu({ plan, tour }: { plan: Plan; tour: () => void }) {
  const yo = useYo(), a = plan.aj, compa = compaDe(a), [apodo, setApodo] = useState(a.apodo ?? ""), [nombre, setNombre] = useState(a.compaN ?? "");
  const pon = (x: Partial<Ajustes>) => { toque(5); intentar(poner(R.ajustes(), x)); };
  useEffect(() => setApodo(a.apodo ?? ""), [a.apodo]); useEffect(() => setNombre(a.compaN ?? ""), [a.compaN]);
  return (
    <div className="a-tu">
      <section className="p-tarjeta a-yo">
        <div className="a-yo-compa"><Mascota color={compa.c} especie={compa.e} modo="feliz" /></div>
        <div><h2>Tu agenda</h2><p className="tenue">Hazla a tu gusto. Todo lo de aquí es solo tuyo.</p></div>
      </section>

      <section className="p-tarjeta" data-tour="tu-nombre">
        <h2>¿Cómo te saludo?</h2>
        <form className="p-fila" onSubmit={e => { e.preventDefault(); pon({ apodo: apodo.trim().slice(0, 24) }); (document.activeElement as HTMLElement)?.blur?.(); }}>
          <input className="caja" value={apodo} maxLength={24} placeholder={yo.nombre} onChange={e => setApodo(e.target.value)} onBlur={() => { if ((a.apodo ?? "") !== apodo.trim()) pon({ apodo: apodo.trim().slice(0, 24) }); }} enterKeyHint="done" aria-label="Cómo te saludo" />
        </form>
      </section>

      <section className="p-tarjeta" data-tour="tu-compa">
        <h2>Quién te acompaña</h2>
        <p className="tenue a-ayuda">Sube tu montaña y brinca por tu calendario contigo.</p>
        <div className="a-especies">{ESPECIES_COMPA.map(([k, n]) => <button key={k} type="button" aria-pressed={compa.e === k} onClick={() => pon({ compaE: k, ...(a.compaN ? {} : { compaN: "" }) })}><span><Mascota color={compa.c} especie={k} /></span>{n}</button>)}</div>
        <div className="a-bolitas" role="radiogroup" aria-label="Su color">{COLORES_COMPA.map(k => <button key={k} type="button" role="radio" aria-checked={compa.c === k} style={{ background: COLORES[k]?.c }} onClick={() => pon({ compaC: k })} aria-label={COLORES[k]?.nombre ?? k} />)}</div>
        <label className="campo" style={{ marginTop: "1rem", marginBottom: 0 }}><span>Su nombre</span><input className="caja" value={nombre} maxLength={18} placeholder={compa.n} onChange={e => setNombre(e.target.value)} onBlur={() => { if ((a.compaN ?? "") !== nombre.trim()) pon({ compaN: nombre.trim().slice(0, 18) }); }} enterKeyHint="done" /></label>
      </section>

      <section className="p-tarjeta">
        <h2>Tus colores</h2>
        <div className="a-colores">{Object.entries(COLORES_AGENDA).map(([k, c]) => <button key={k} type="button" aria-pressed={(a.color ?? "rosa") === k} onClick={() => { pon({ color: k }); aplicar({ ...a, color: k }); }}><i style={{ background: `linear-gradient(135deg, ${c.suave}, ${c.yo})` }} />{c.n}</button>)}</div>
        <h3 className="p-sub">La agenda</h3>
        <div className="fichas">{TEMAS.map(([k, n, i]) => <button key={k} type="button" className="ficha" aria-pressed={(a.tema ?? "dia") === k} onClick={() => { pon({ tema: k }); aplicar({ ...a, tema: k }); }}>{i}{n}</button>)}</div>
        <h3 className="p-sub">El cielo de tu montaña</h3>
        <div className="fichas">{HORAS.map(([k, n, i]) => <button key={k} type="button" className="ficha" aria-pressed={(a.hora ?? "auto") === k} onClick={() => pon({ hora: k })}>{i}{n}</button>)}</div>
      </section>

      <section className="p-tarjeta" data-tour="tu-instalar"><h2>En tu pantalla de inicio</h2><Instalar /></section>

      <div className="lista a-mas">
        <button type="button" className="fila" onClick={tour}><PlayCircle /><span className="medio"><b>Ver el tour otra vez</b><small>Cómo funciona cada parte</small></span></button>
        <a className="fila" href="../"><Heart /><span className="medio"><b>Ir a NadiApp</b><small>La app de los dos</small></span></a>
        <button type="button" className="fila" onClick={() => salir()}><LogOut /><span className="medio"><b>Cerrar sesión</b><small>En este aparato</small></span></button>
      </div>
    </div>
  );
}
