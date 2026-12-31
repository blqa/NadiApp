/* La tarjeta de Hoy que sale en la noche: play y a dormir */
import { useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";
import { ir } from "@/ruta";
import { useYo } from "@/nube/sesion";
import { toque } from "@/util/toque";
import { faltan, pausa, toca, useDormir } from "./motor";
import { deLaCasa, nombreDe } from "./sonidos";
import { cuanto, useCadaSegundo } from "./tiempo";
import { unirme, useJuntos } from "./juntos";
import "./yadormir.css";

export const esTarde = (d = new Date()) => d.getHours() >= 20 || d.getHours() < 5;
export function YaDormir() {
  const d = useDormir(), yo = useYo(), va = d.suena && !d.pausa, falta = faltan(d), nombre = nombreDe(d.mezcla, deLaCasa(yo.otro)), [si, setSi] = useState(esTarde); useCadaSegundo(va);
  useEffect(() => { const t = setInterval(() => setSi(esTarde()), 60e3); return () => clearInterval(t); }, []);
  const j = useJuntos(), unirse = j.suyo && !j.juntos ? j.suyo : null;
  if (!si && !d.suena && !j.suyo) return null;
  const titulo = unirse ? `${j.otro} está escuchando` : j.juntos ? `Escuchando con ${j.otro}` : va ? "Que descanses" : "¿Ya a dormir?";
  const sub = unirse ? `«${unirse.n}». Toca para unirte` : `${nombre}${va ? (falta == null ? "" : `, ${cuanto(Math.max(1, Math.ceil(falta / 60e3)))} más`) : d.minutos == null ? "" : `, ${cuanto(d.minutos)}`}`;
  return (
    <section className={`ya-dormir${va ? " va" : ""}`} aria-label="Para dormir">
      <svg viewBox="0 0 358 104" preserveAspectRatio="xMaxYMid slice" aria-hidden="true"><defs><linearGradient id="yd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#15104a" /><stop offset="1" stopColor="#4a3685" /></linearGradient></defs><rect x="-700" width="1500" height="104" fill="url(#yd)" /><path d="M150 20v.1M184 46v.1M212 16v.1M236 34v.1M332 22v.1M346 52v.1M120 34v.1M270 60v.1M60 14v.1M20 40v.1M90 22v.1" stroke="#fff" strokeWidth="2.200" strokeLinecap="round" opacity=".8" /><path d="M-700 104V88C-300 70 40 96 130 84S300 66 358 80V104Z" fill="#241b5c" /><path d="M-700 104V97C-200 86 90 100 190 94S320 86 358 92V104Z" fill="#191246" /></svg>
      <button type="button" className="yd-abre" onClick={() => { toque(6); ir("dormir"); }}><b>{titulo}</b><small>{sub}</small></button>
      <button type="button" className="yd-play" onClick={() => { toque(12); if (unirse) unirme(unirse, j.otro); else if (va) pausa(); else toca(); }} aria-label={unirse ? `Unirse con ${j.otro}` : va ? "Ponerle pausa" : `Empezar a escuchar ${nombre}`}><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="31" fill="#fff3cf" opacity=".14" /><circle cx="32" cy="32" r="25" fill="#ffe08a" /><circle cx="19" cy="24" r="4" fill="#f0c862" /><circle cx="45" cy="43" r="5" fill="#f0c862" /><circle cx="24" cy="46" r="2.600" fill="#f0c862" /><circle cx="46" cy="22" r="2.200" fill="#f0c862" /></svg>{unirse ? <span className="yd-unirse">Unirse</span> : va ? <Pause fill="currentColor" strokeWidth={1} /> : <Play fill="currentColor" strokeWidth={1.500} />}</button>
    </section>
  );
}
