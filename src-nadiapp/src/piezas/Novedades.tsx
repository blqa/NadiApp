/* Lo nuevo de la app, una sola vez en cada teléfono */
import { useEffect, useState } from "react";
import { ir, useRuta } from "@/ruta";
import { useYo } from "@/nube/sesion";
import { toque } from "@/util/toque";
import { ponSonido, useSonido } from "@/util/suena";
import { useAcompanante } from "@/jugar/cuidar";
import { Mascota } from "@/jugar/Mascota";
import { Llave } from "./comunes";
import { Hoja } from "./Hoja";
import "./novedades.css";

const LLAVE = "nadiapp-novedad", CUAL = "sonidos-1";
const vista = () => { try { return localStorage.getItem(LLAVE) === CUAL; } catch { return true; } };
export function Novedades() {
  const ruta = useRuta(), yo = useYo(), s = useSonido(), h = useAcompanante(), [abierta, setAbierta] = useState(false);
  useEffect(() => {
    if (ruta !== "hoy" || vista() || (import.meta.env.MODE === "prueba" && !location.search.includes("novedad"))) return;
    const t = setTimeout(() => { if (document.querySelector(".hoja, .visor, .lector")) return; try { localStorage.setItem(LLAVE, CUAL); } catch { /* nada */ } setAbierta(true); }, 2600);
    return () => clearTimeout(t);
  }, [ruta]);
  return (
    <Hoja abierta={abierta} cerrar={() => setAbierta(false)} titulo="Hay algo nuevo">
      <div className="nuevo-n">
        <div className="n-fila"><span className="n-dib"><Mascota color={h?.color ?? "cielo"} especie={h?.especie ?? "marcianito"} modo={s.si ? "feliz" : "quieto"} />{s.si && <i aria-hidden="true"><b /><b /><b /></i>}</span><span><b>La app ya puede sonar</b><small>Los botones, los corazones, la granjita y hasta {h?.nombre ?? "tu hijito"}.</small></span><Llave nombre="Que suene la app" si={s.si} cambiar={v => { ponSonido({ si: v }); toque(8); }} /></div>
        <button type="button" className="n-fila n-dormir" onClick={() => { setAbierta(false); ir("dormir"); }}><span className="n-dib"><svg viewBox="0 0 96 96" aria-hidden="true"><rect width="96" height="96" rx="28" fill="#1b1555" /><path d="M20 24v.1M74 20v.1M82 44v.1M30 14v.1" stroke="#fff" strokeWidth="3.200" strokeLinecap="round" /><path d="M56 20A24 24 0 1 0 74 58 20 20 0 0 1 56 20Z" fill="#ffe08a" /><path d="M22 66L18 77M38 72L34 83M56 74L52 85M74 68L70 79" stroke="#8cb8ff" strokeWidth="4.500" strokeLinecap="round" /></svg></span><span><b>Sonidos para dormir</b><small>Lluvia, mar, viento, un gatito o el corazón de {yo.otro}. Se apagan solos.</small></span></button>
        <button type="button" className="boton ancho" onClick={() => { setAbierta(false); ir("dormir"); }}>Ver los de dormir</button>
        <p className="chico tenue centro">Los de dormir están en Tu cuarto y los de la app en Ajustes.</p>
      </div>
    </Hoja>
  );
}
