/* La sesión: solo existen dos cuentas, la de Nadia y la de Luis.
   Son las mismas de siempre; no hay registro. */
import { useSyncExternalStore } from "react";
import { alCambiarCuenta, entrar as entrarNube, salir as salirNube } from "@nube";

export type Nombre = "Nadia" | "Luis";
export const CORREOS: Record<Nombre, string> = { Nadia: "nadia@godsplan.site", Luis: "luis@godsplan.site" };
export interface Sesion { nombre: Nombre; otro: Nombre; uid: string; esLuis: boolean }
type Estado = { fase: "abriendo" | "fuera" | "dentro"; s: Sesion | null };

const PISTA = "nadiapp-sesion"; // guarda solo el nombre, para saludar sin esperar
export const pista = (): Nombre | null => { try { const p = localStorage.getItem(PISTA); return p === "Nadia" || p === "Luis" ? p : null; } catch { return null; } };

let estado: Estado = { fase: "abriendo", s: null };
const oyentes = new Set<() => void>();
const poner = (e: Estado) => { estado = e; document.documentElement.dataset.yo = (e.s?.nombre ?? pista() ?? "Nadia").toLowerCase(); oyentes.forEach(f => f()); };

alCambiarCuenta(u => {
  const nombre = u && (Object.keys(CORREOS) as Nombre[]).find(n => CORREOS[n] === u.email);
  if (u && nombre) {
    try { localStorage.setItem(PISTA, nombre); } catch { /* da igual */ }
    poner({ fase: "dentro", s: { nombre, otro: nombre === "Luis" ? "Nadia" : "Luis", uid: u.uid, esLuis: nombre === "Luis" } });
  } else {
    if (u) salirNube(); // una cuenta vieja que ya no se usa
    try { localStorage.removeItem(PISTA); } catch { /* da igual */ }
    poner({ fase: "fuera", s: null });
  }
});

export const sesion = (): Sesion => estado.s ?? { nombre: "Nadia", otro: "Luis", uid: "nadie", esLuis: false };
export const useSesion = () => useSyncExternalStore(f => { oyentes.add(f); return () => oyentes.delete(f); }, () => estado);
/** Quién soy, ya con la sesión abierta */
export const useYo = () => useSesion().s ?? sesion();

export const entrar = (n: Nombre, clave: string) => entrarNube(CORREOS[n], clave);
export async function salir() {
  try { localStorage.removeItem(PISTA); } catch { /* da igual */ }
  await salirNube();
}
export function porqueNoEntro(e: unknown) {
  const c = String((e as any)?.code ?? (e as any)?.message ?? "");
  if (/invalid-credential|wrong-password|invalid-login/.test(c)) return "Esa no es la contraseña. Prueba otra vez.";
  if (/user-not-found/.test(c)) return "Esa cuenta todavía no existe en Firebase.";
  if (/too-many-requests/.test(c)) return "Fueron muchos intentos. Espera unos minutos.";
  if (/network|failed to fetch/i.test(c)) return "No hay internet. Revisa tu conexión.";
  if (/user-disabled/.test(c)) return "Esa cuenta está desactivada en Firebase.";
  return "No se pudo entrar. Intenta otra vez.";
}
