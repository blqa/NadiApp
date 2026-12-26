/* =========================================================
   Moverse por la app sin recargar nada.
   Las direcciones son  #/nosotros/cartas  para que funcionen
   en GitHub Pages y también si se abre desde la pantalla de inicio.
   ========================================================= */
import { useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { sinMovimiento } from "@/util/toque";

export type Paso = "adelante" | "atras" | "tab" | "nada";
const leer = () => decodeURI(location.hash.replace(/^#\/?/, "")).split("?")[0] || "hoy";

let actual = leer();
let indice: number = history.state?.i ?? 0;
const scrolls = new Map<number, number>();
const oyentes = new Set<() => void>();
let preparar: (ruta: string) => Promise<unknown> = async () => {};
export const alPreparar = (f: typeof preparar) => { preparar = f; };
history.scrollRestoration = "manual";
history.replaceState({ i: indice }, "");

export const useRuta = () => useSyncExternalStore(f => { oyentes.add(f); return () => oyentes.delete(f); }, () => actual);
export const rutaActual = () => actual;
/** La dirección todavía es la de esta pantalla (no va ya en camino a otra) */
export const sigoAqui = () => leer() === actual;

/** Se acomoda a la altura  y . Si la pantalla todavía está creciendo la va alcanzando,
    a menos que la persona ya esté moviendo algo. */
let dejar = () => {};
function acomodar(y: number) {
  dejar(); scrollTo(0, y);
  if (Math.abs(scrollY - y) < 2) return;
  const fin = Date.now() + 1500; let cuadro = 0;
  const paso = () => { scrollTo(0, y); if (Math.abs(scrollY - y) < 2 || Date.now() > fin) dejar(); else cuadro = requestAnimationFrame(paso); };
  const evs = ["touchstart", "wheel", "keydown", "pointerdown"] as const;
  dejar = () => { cancelAnimationFrame(cuadro); evs.forEach(e => removeEventListener(e, dejar)); dejar = () => {}; };
  evs.forEach(e => addEventListener(e, dejar, { passive: true }));
  cuadro = requestAnimationFrame(paso);
}
/* La altura se cambia junto con la pantalla: antes sería sobre la anterior, que puede ser más corta */
function pintar(paso: Paso, fn: () => void, y?: number) {
  const raiz = document.documentElement, doc = document as any;
  const todo = () => { flushSync(() => { fn(); oyentes.forEach(f => f()); }); if (y != null) acomodar(y); };
  if (paso === "nada" || !doc.startViewTransition || document.hidden || sinMovimiento()) return todo();
  raiz.dataset.paso = paso;
  const t = doc.startViewTransition(todo);
  t.finished.catch(() => {}).finally(() => { if (raiz.dataset.paso === paso) delete raiz.dataset.paso; });
  t.ready?.catch(() => {});
}
/** Espera a que baje el código de la pantalla, pero no más de medio segundo */
const lista = (r: string) => Promise.race([preparar(r).catch(() => {}), new Promise(ok => setTimeout(ok, 600))]);

/* ---------- Capas: hojas y pantallas completas que se cierran con "atrás" ---------- */
interface Capa { cerrar: () => void }
const capas: Capa[] = [];
let despues: (() => void) | null = null;
let saliendo = false; // ya va un "atrás" en camino
let destino = ""; // la pantalla a la que se está regresando, mientras se pinta
export function abrirCapa(cerrar: () => void): Capa {
  const c = { cerrar };
  capas.push(c);
  history.pushState({ i: indice, capa: capas.length }, "");
  return c;
}
/** Quita una capa que la pantalla ya cerró por su cuenta */
export function quitarCapa(c: Capa) {
  if (!capas.includes(c) || saliendo) return;
  saliendo = true; history.back();
}
/** Cierra la capa de arriba, como si se tocara atrás */
export function cerrarCapa() { if (capas.length && !saliendo) { saliendo = true; history.back(); } }

export async function ir(ruta: string, op: { paso?: Paso; reemplazar?: boolean } = {}) {
  ruta = ruta.replace(/^#?\/?/, "");
  if (capas.length) { despues = () => ir(ruta, op); if (!saliendo) { saliendo = true; history.go(-capas.length); } return; }
  if (ruta === actual) { scrollTo({ top: 0, behavior: "smooth" }); return; }
  scrolls.set(indice, scrollY);
  await lista(ruta);
  if (op.reemplazar) history.replaceState({ i: indice }, "", "#/" + ruta);
  else { indice++; history.pushState({ i: indice }, "", "#/" + ruta); }
  pintar(op.paso ?? "adelante", () => { actual = ruta; }, 0);
}
/** Regresa a donde estaba; si no había nada antes, va a  casa  */
export function atras(casa = "hoy") {
  if (capas.length) return cerrarCapa();
  if (indice > 0) history.back(); else ir(casa, { paso: "atras", reemplazar: true });
}

let orilla = 0; // el gesto de regresar del iPhone ya trae su propia animación
addEventListener("touchstart", e => { const x = e.touches[0]?.clientX ?? 99; if (x < 28 || x > innerWidth - 28) orilla = Date.now(); }, { passive: true });

addEventListener("popstate", async e => {
  if (!e.state) { scrolls.delete(indice + 1); history.replaceState({ i: indice + 1 }, ""); } // dirección escrita a mano o un enlace normal: empieza arriba
  const st = (e.state ?? { i: indice + 1 }) as { i?: number; capa?: number };
  const queda = st.capa ?? 0;
  saliendo = false;
  while (capas.length > queda) capas.pop()!.cerrar();
  const nueva = leer(), i = st.i ?? 0;
  if (nueva !== actual || i !== indice) {
    const paso: Paso = i < indice ? "atras" : "adelante"; destino = nueva;
    scrolls.set(indice, scrollY); indice = i;
    await lista(nueva);
    const propio = (e as any).hasUAVisualTransition || Date.now() - orilla < 1400;
    pintar(propio ? "nada" : paso, () => { actual = nueva; destino = ""; }, scrolls.get(i) ?? 0);
  }
  if (despues) {
    if (capas.length) { saliendo = true; history.go(-capas.length); }
    else { const f = despues; despues = null; f(); }
  }
});
addEventListener("hashchange", () => { const n = leer(); if (n !== actual && n !== destino && !capas.length) pintar("nada", () => { actual = n; }); });
