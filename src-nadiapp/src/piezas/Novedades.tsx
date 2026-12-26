/* Lo nuevo de la app, una sola vez en cada teléfono */
import { useEffect, useState, type ReactNode } from "react";
import { ir, useRuta } from "@/ruta";
import { useYo } from "@/nube/sesion";
import { toque } from "@/util/toque";
import { ponSonido, useSonido } from "@/util/suena";
import { useAcompanante } from "@/jugar/cuidar";
import { Mascota } from "@/jugar/Mascota";
import { Llave } from "./comunes";
import { Hoja } from "./Hoja";
import { useAvisos } from "@/avisos/cartero";
import { usePrender } from "@/avisos/usePrender";
import { Bloqueada } from "@/avisos/Bloqueada";
import "./novedades.css";

const LLAVE = "nadiapp-novedad", CUAL = "avisos-1";
const vista = () => { try { return localStorage.getItem(LLAVE); } catch { return CUAL; } };
export function Novedades() {
  const ruta = useRuta(), yo = useYo(), s = useSonido(), h = useAcompanante(), [abierta, setAbierta] = useState(false), [antes, setAntes] = useState<string | null>(null), casita = antes !== "casita-1", { aqui } = useAvisos(), [va, prende] = usePrender(yo.otro, () => setAbierta(false));
  useEffect(() => {
    if (ruta !== "hoy" || vista() === CUAL || (import.meta.env.MODE === "prueba" && !location.search.includes("novedad"))) return;
    const t = setTimeout(() => { if (document.querySelector(".hoja, .visor, .lector")) return; setAntes(vista()); try { localStorage.setItem(LLAVE, CUAL); } catch { /* nada */ } setAbierta(true); }, 2600);
    return () => clearTimeout(t);
  }, [ruta]);
  const Fila = ({ a, dib, t, d }: { a: string; dib: ReactNode; t: string; d: string }) => <button type="button" className="n-fila" onClick={() => { setAbierta(false); ir(a); }}><span className="n-dib">{dib}</span><span><b>{t}</b><small>{d}</small></span></button>;
  return (
    <Hoja abierta={abierta} cerrar={() => setAbierta(false)} titulo={casita ? "Hay cosas nuevas" : "Ahora sí te avisa"}>
      <div className="nuevo-n">
        <div className="n-avisos"><Bloqueada otro={yo.otro} />
          <p>Cuando {yo.otro} te mande algo, te suena aunque la app esté cerrada.</p>
          {aqui === "apagados" ? <button type="button" className="boton ancho" disabled={va} onClick={prende}>{va ? "Prendiendo…" : "Prender los avisos"}</button> : <button type="button" className="boton ancho" onClick={() => { setAbierta(false); ir("avisos"); }}>{aqui === "prendidos" ? "Escoger de qué te avisa" : "Ver cómo se prenden"}</button>}
          {!casita && <button type="button" className="boton suave ancho" onClick={() => setAbierta(false)}>Después</button>}
        </div>
        {casita && <>
        <Fila a="hijitos" t="Los hijitos ya tienen casita" d="Se visten, se bañan, salen de paseo y te traen tesoros" dib={<Mascota h={h ?? { color: "cielo", especie: "marcianito" }} ropa={{ cabeza: "corona", cuello: "capa" }} modo="feliz" />} />
        <Fila a="esto" t="Diez preguntas cada día" d={`¿Esto o aquello? Y al final, qué tan iguales son ${yo.otro} y tú`} dib={<svg viewBox="0 0 96 96" aria-hidden="true"><rect width="96" height="96" rx="28" fill="#c2255c" /><path d="M48 0H68A28 28 0 0 1 96 28V68A28 28 0 0 1 68 96H48Z" fill="#ffb62e" /><circle cx="48" cy="48" r="19" fill="#fff" /><circle cx="48" cy="49" r="7" fill="none" stroke="#2b2147" strokeWidth="5" /></svg>} />
        <Fila a="biblioteca" t="Suban sus libros y cuentos" d="Y los cuentos se pueden grabar con su voz" dib={<svg viewBox="0 0 96 96" aria-hidden="true"><rect x="10" y="20" width="22" height="62" rx="4" fill="#6c50c0" /><rect x="35" y="12" width="20" height="70" rx="4" fill="#1f7a57" /><rect x="60" y="24" width="22" height="59" rx="4" fill="#e59400" transform="rotate(9 71 54)" /><path d="M16 32H26M16 70H26M40 24H50M40 70H50" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".7" /></svg>} />
        <Fila a="detras" t="Detrás del código" d="Ahora es una compu contenta. Tócale los renglones" dib={<svg viewBox="0 0 96 96" aria-hidden="true"><rect x="6" y="12" width="84" height="62" rx="15" fill="#ff9dbd" /><rect x="14" y="20" width="68" height="42" rx="8" fill="#2a2068" /><g fill="#ffe08a"><rect x="33" y="30" width="6" height="12" rx="3" /><rect x="57" y="30" width="6" height="12" rx="3" /></g><path d="M37 48Q48 58 59 48" fill="none" stroke="#ffe08a" strokeWidth="4" strokeLinecap="round" /><path d="M36 74H60L65 86H31Z" fill="#e0719a" /></svg>} />
        </>}
        {casita && antes !== "sonidos-1" && <div className="n-fila"><span className="n-dib"><Mascota h={h} modo={s.si ? "feliz" : "quieto"} />{s.si && <i aria-hidden="true"><b /><b /><b /></i>}</span><span><b>La app puede sonar</b><small>Los botones, los corazones y hasta {h?.nombre ?? "tu hijito"}.</small></span><Llave nombre="Que suene la app" si={s.si} cambiar={v => { ponSonido({ si: v }); toque(8); }} /></div>}
        {casita && antes !== "sonidos-1" && <button type="button" className="n-fila n-dormir" onClick={() => { setAbierta(false); ir("dormir"); }}><span className="n-dib"><svg viewBox="0 0 96 96" aria-hidden="true"><rect width="96" height="96" rx="28" fill="#1b1555" /><path d="M20 24v.1M74 20v.1M82 44v.1M30 14v.1" stroke="#fff" strokeWidth="3.200" strokeLinecap="round" /><path d="M56 20A24 24 0 1 0 74 58 20 20 0 0 1 56 20Z" fill="#ffe08a" /><path d="M22 66L18 77M38 72L34 83M56 74L52 85M74 68L70 79" stroke="#8cb8ff" strokeWidth="4.500" strokeLinecap="round" /></svg></span><span><b>Sonidos para dormir</b><small>Lluvia, mar, viento o el corazón de {yo.otro}. Se apagan solos.</small></span></button>}
      </div>
    </Hoja>
  );
}
