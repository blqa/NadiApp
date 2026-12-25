/* =========================================================
   Lo que ya estaba escrito: historia, cartas, poemas, razones,
   libros y cuentos. Vive en la carpeta  contenido/  del repo
   (datos.js y libros.js) y se puede editar a mano en GitHub:
   la app lo lee cada vez que abre, sin volver a compilar.
   ========================================================= */
export interface Hito { fecha: string; titulo: string; texto?: string; foto?: string | string[]; lugar?: [number, number, string]; especial?: boolean; pausa?: boolean }
export interface Escrito { titulo: string; texto: string; fecha?: string }
export interface Datos {
  fechas: { inicio: string; pausa: string; regreso: string };
  historia: Hito[];
  sobres: Escrito[];
  poemas: Escrito[];
  cartas: Escrito[];
  razones: Escrito[];
  suenos: { texto: string; hecho: boolean }[];
  playlist: string;
  preguntas: string[];
  proximos: { fecha: string; titulo: string; nota?: string }[];
  canciones: { titulo: string; artista?: string; porque?: string }[];
  dedicadas: any[];
}
export interface Libro {
  id: string; title: string; author: string; color: string; textColor: string; coverDate: string; nightMode?: boolean;
  type?: "interactive" | "timeCapsule"; unlockDate?: string; pages?: string[];
  startNode?: string; nodes?: Record<string, { text: string; choices: { text: string; nextNode: string }[] }>;
}
export interface Cuento { id: number; title: string; summary: string; body: string }

declare global { interface Window { DATOS?: Datos; LIBROS?: { libros: Libro[]; cuentos: Cuento[] } } }

const poner = (nombre: string) => new Promise<void>((ok, mal) => {
  const s = document.createElement("script");
  // el número cambia cada 10 minutos: así, lo que se edita en GitHub se ve pronto
  s.src = new URL(`contenido/${nombre}?h=${Math.floor(Date.now() / 6e5)}`, document.baseURI).href;
  s.onload = () => ok(); s.onerror = () => { s.remove(); mal(new Error("sin contenido")); };
  document.head.append(s);
});

export const cargarDatos = () => (window.DATOS ? Promise.resolve() : poner("datos.js"));
let pLibros: Promise<void> | null = null;
export const cargarLibros = () => (window.LIBROS ? Promise.resolve() : (pLibros ??= poner("libros.js").catch(e => { pLibros = null; throw e; })));
export const datos = (): Datos => window.DATOS!;
export const libros = () => window.LIBROS!;

/** Las fotos de imgur se piden en tamaño de teléfono (l = 640, h = 1024) para que no pesen tanto */
export function foto(url: string, tam: "l" | "h" = "l") {
  const m = /^https:\/\/i\.imgur\.com\/(\w{5,7})\.(png|jpe?g|webp)$/i.exec(url);
  if (!m) return url;
  const chica = `https://i.imgur.com/${m[1]}${tam}.jpg`; originales.set(chica, url); return chica;
}
/* Si la versión chica no carga, se pone la foto original antes de darla por perdida */
const originales = new Map<string, string>();
document.addEventListener("error", e => {
  const i = e.target as HTMLImageElement; if (i?.tagName !== "IMG") return;
  const o = originales.get(i.src);
  if (o) { e.stopImmediatePropagation(); i.src = o; } else i.classList.add("rota"); // sin internet: que no salga el cuadrito roto
}, true);
document.addEventListener("load", e => { const i = e.target as HTMLImageElement; if (i?.tagName === "IMG") i.classList.remove("rota"); }, true);
export const fotosDe = (h: { foto?: string | string[] }) => (h.foto ? ([] as string[]).concat(h.foto) : []);
