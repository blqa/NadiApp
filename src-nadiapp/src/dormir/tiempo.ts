import { useEffect, useState } from "react";
/** 45 → "45 min", 90 → "1 h 30", 120 → "2 horas" */
export const cuanto = (min: number) => { const h = Math.floor(min / 60), m = min % 60; return !h ? `${m} min` : !m ? `${h} ${h === 1 ? "hora" : "horas"}` : `${h} h ${m}`; };
/** "a las 11:52 p. m.", "a la 1:05 a. m." */
export const aLas = (ms: number) => { const t = new Date(ms).toLocaleTimeString("es-MX", { hour: "numeric", minute: "2-digit" }); return `${/^0?1:/.test(t) ? "a la" : "a las"} ${t}`; };
/** Vuelve a pintar cada segundo mientras  si  */
export function useCadaSegundo(si: boolean) { const [, f] = useState(0); useEffect(() => { if (!si) return; const t = setInterval(() => { if (!document.hidden) f(n => n + 1); }, 1000); return () => clearInterval(t); }, [si]); }
