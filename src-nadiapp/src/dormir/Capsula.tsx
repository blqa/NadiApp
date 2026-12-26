/* Mientras suena algo para dormir y se anda por el resto de la app: qué es, cuánto falta y la pausa.
   En el teléfono es una capsulita sobre la barra (y el hijito se duerme encima); en la computadora vive en el menú. */
import { Pause, Play } from "lucide-react";
import { ir } from "@/ruta";
import { useYo } from "@/nube/sesion";
import { toque } from "@/util/toque";
import { faltan, pausa, toca, useDormir } from "./motor";
import { Racimo } from "./iconos";
import { deLaCasa, nombreDe, type Id } from "./sonidos";
import { cuanto, useCadaSegundo } from "./tiempo";
import "./capsula.css";

export function Capsula({ donde }: { donde: "barra" | "riel" | "menu" }) {
  const d = useDormir(), yo = useYo(), falta = faltan(d); useCadaSegundo(d.suena && !d.pausa); if (!d.suena) return null;
  const ids = (Object.entries(d.mezcla) as [Id, number][]).sort((a, b) => b[1] - a[1]).map(([k]) => k), nombre = nombreDe(d.mezcla, deLaCasa(yo.otro)), queda = falta == null ? "Sin apagar" : cuanto(Math.max(1, Math.ceil(falta / 60e3)));
  return (
    <div className={`capsula c-${donde}${d.pausa ? " callada" : ""}`} role="group" aria-label="Sonidos para dormir">
      <button type="button" className="c-abre" onClick={() => { toque(5); ir("dormir", { paso: donde === "barra" ? "adelante" : "tab" }); }} aria-label={`${nombre}. ${d.pausa ? "En pausa" : falta == null ? "Sin apagar" : `Se apaga en ${queda}`}`}><Racimo ids={ids.slice(0, 1)} />{donde !== "riel" && <span>{donde === "menu" && <b>{nombre}</b>}<small>{d.pausa ? "En pausa" : donde === "menu" && falta != null ? `${queda} y se apaga` : queda}</small></span>}</button>
      {donde !== "riel" && <button type="button" className="c-pausa" onClick={() => { toque(8); if (d.pausa) toca(); else pausa(); }} aria-label={d.pausa ? "Que suene" : "Ponerle pausa"}>{d.pausa ? <Play fill="currentColor" strokeWidth={1.500} /> : <Pause fill="currentColor" strokeWidth={1} />}</button>}
    </div>
  );
}
