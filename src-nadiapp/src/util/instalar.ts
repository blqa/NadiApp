/* "Agregar a la pantalla de inicio": en Android se puede con un botón; en iPhone hay que hacerlo desde Safari */
import { useSyncExternalStore } from "react";
let ev: any = null;
const oyentes = new Set<() => void>(), avisa = () => oyentes.forEach(f => f());
addEventListener("beforeinstallprompt", e => { e.preventDefault(); ev = e; avisa(); });
addEventListener("appinstalled", () => { ev = null; avisa(); });
export const usePuedeInstalar = () => useSyncExternalStore(f => { oyentes.add(f); return () => oyentes.delete(f); }, () => !!ev);
export const instalar = async () => { const e = ev; ev = null; await e?.prompt?.(); avisa(); };
export const instalada = () => matchMedia("(display-mode: standalone)").matches || (navigator as any).standalone === true;
export const esIphone = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
