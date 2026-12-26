/* En Hoy, mientras no estén prendidos: una invitación que se puede quitar */
import { useState } from "react";
import { X } from "lucide-react";
import { useYo } from "@/nube/sesion";
import { ir } from "@/ruta";
import { useAvisos } from "./cartero";
import { usePrender } from "./usePrender";
import "./avisos.css";

const LUEGO = "nadiapp-avisos-luego";
export default function Tarjeta() {
  const yo = useYo(), { aqui } = useAvisos(), [no, setNo] = useState(() => { try { return Date.now() - Number(localStorage.getItem(LUEGO) ?? 0) < 21 * 864e5; } catch { return true; } }), [va, prende] = usePrender(yo.otro);
  if (no || (aqui !== "apagados" && aqui !== "sin-instalar")) return null;
  return (
    <section className="av-tarjeta">
      <svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 10V6" stroke="#8a5a00" strokeWidth="4" strokeLinecap="round" /><path d="M13 45C18 40 17 34 17 27C17 17 23 10 32 10C41 10 47 17 47 27C47 34 46 40 51 45Z" fill="#ffb62e" /><path d="M23 27C23 21 26 17 30 16" fill="none" stroke="#fff3cf" strokeWidth="4" strokeLinecap="round" /><path d="M26 50A6 6 0 0 0 38 50Z" fill="#c2255c" /><path d="M7 19C8 14 10 11 13 8M57 19C56 14 54 11 51 8" fill="none" stroke="#c2255c" strokeWidth="3.500" strokeLinecap="round" /></svg>
      <div><b>Que te suene cuando {yo.otro} te mande algo</b><span><button type="button" className="boton chiquito" disabled={va} onClick={aqui === "apagados" ? prende : () => ir("avisos")}>{va ? "Prendiendo…" : aqui === "apagados" ? "Prender" : "Ver cómo"}</button></span></div>
      <button type="button" className="redondo" onClick={() => { try { localStorage.setItem(LUEGO, String(Date.now())); } catch { /* nada */ } setNo(true); }} aria-label="Ahora no"><X /></button>
    </section>
  );
}
