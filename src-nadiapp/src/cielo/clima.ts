/* El clima de ahorita en la ciudad (open-meteo.com, gratis y sin cuenta).
   Si no hay internet, el cielo sale despejado y ya. */
import { useEffect, useState } from "react";
export interface Clima { grados: number; tipo: "despejado" | "nubes" | "nublado" | "neblina" | "lluvia" | "tormenta"; texto: string }
const LLAVE = "nadiapp-clima";

function leerCodigo(c: number): Pick<Clima, "tipo" | "texto"> {
  if (c >= 95) return { tipo: "tormenta", texto: "tormenta" };
  if (c >= 51 && c <= 86) return c >= 61 && c !== 80 ? { tipo: "lluvia", texto: "lluvia" } : { tipo: "lluvia", texto: "llovizna" };
  if (c === 45 || c === 48) return { tipo: "neblina", texto: "neblina" };
  if (c === 3) return { tipo: "nublado", texto: "nublado" };
  if (c === 2) return { tipo: "nubes", texto: "medio nublado" };
  return { tipo: "despejado", texto: "despejado" };
}
let memoria: Clima | null = null;
export function useClima() {
  const [c, poner] = useState<Clima | null>(() => {
    if (memoria) return memoria;
    try { const g = JSON.parse(localStorage.getItem(LLAVE) ?? "null"); if (g && Date.now() - g.t < 40 * 60e3) return (memoria = g.c); } catch { /* nada */ }
    return null;
  });
  useEffect(() => {
    let vivo = true;
    const pedir = async () => {
      try {
        const r = await fetch("https://api.open-meteo.com/v1/forecast?latitude=19.43&longitude=-99.13&current=temperature_2m,weather_code&timezone=America%2FMexico_City");
        const j = (await r.json()).current;
        memoria = { grados: Math.round(j.temperature_2m), ...leerCodigo(j.weather_code) };
        try { localStorage.setItem(LLAVE, JSON.stringify({ t: Date.now(), c: memoria })); } catch { /* nada */ }
        if (vivo) poner(memoria);
      } catch { /* sin clima, no pasa nada */ }
    };
    if (!memoria) pedir();
    const t = setInterval(pedir, 30 * 60e3);
    return () => { vivo = false; clearInterval(t); };
  }, []);
  return c;
}
