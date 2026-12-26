/* Los libros y cuentos que suben ustedes. La ficha (título, portada…) va en  biblioteca/ ,
   el texto en pedazos en  biblioteca_texto/  y la voz grabada en  biblioteca_voz/  */
import { NUESTRO, leer, poner, quitar, useCol, type Con } from "@/nube";
import type { Nombre } from "@/nube/sesion";
import { nuevoId } from "@/util/azar";
import { escapar } from "@/piezas/Lector";

export interface Tomo { tipo: "libro" | "cuento"; titulo: string; autor: string; por: Nombre; resumen?: string; color: string; tinta: string; motivo: string; mini?: string; creado: number; abre?: string; v: string; n: number; palabras: number }
export interface Voz { por: Nombre; tipo: string; seg: number; v: string; n: number; creado: number }
const FICHAS = `${NUESTRO}/biblioteca`, TEXTO = `${NUESTRO}/biblioteca_texto`, VOCES = `${NUESTRO}/biblioteca_voces`, AUDIO = `${NUESTRO}/biblioteca_voz`;
const PEDAZO = 300_000, PEDAZO_VOZ = 900_000; // cada documento aguanta 1 MB
export const useTomos = () => useCol<Tomo>(FICHAS);
export const useVoces = () => useCol<Voz>(VOCES);

const pedazos = (t: string, n: number) => Array.from({ length: Math.max(1, Math.ceil(t.length / n)) }, (_, i) => t.slice(i * n, (i + 1) * n));
async function subir(donde: string, id: string, v: string, t: string, tam: number, avance?: (t: string) => void) {
  const l = pedazos(t, tam); for (let i = 0; i < l.length; i++) { if (l.length > 1) avance?.(`Guardando ${i + 1} de ${l.length}…`); await poner(`${donde}/${id}_${v}_${i}`, { t: l[i] }, false); } return l.length;
}
async function bajar(donde: string, id: string, x: { v: string; n: number }) {
  const l = await Promise.all(Array.from({ length: x.n }, (_, i) => leer<{ t: string }>(`${donde}/${id}_${x.v}_${i}`))); if (l.some(p => !p)) throw new Error("unavailable"); return l.map(p => p!.t).join("");
}
const tirar = (donde: string, id: string, x?: { v: string; n: number }) => { for (let i = 0; i < (x?.n ?? 0); i++) quitar(`${donde}/${id}_${x!.v}_${i}`).catch(() => {}); };

/** Primero el texto y al final la ficha: así nunca sale en el estante un libro a medias */
export async function guardarTomo(f: Omit<Tomo, "v" | "n" | "palabras">, texto: string | null, viejo?: Con<Tomo>, avance?: (t: string) => void) {
  const id = viejo?.id ?? nuevoId(); let v = viejo?.v ?? "", n = viejo?.n ?? 0, palabras = viejo?.palabras ?? 0;
  if (texto != null) { v = nuevoId(); n = await subir(TEXTO, id, v, texto, PEDAZO, avance); palabras = texto.split(/\s+/).length; }
  await poner(`${FICHAS}/${id}`, { ...f, v, n, palabras }, false); if (texto != null && viejo) tirar(TEXTO, id, viejo);
  textos.delete(id); return id;
}
const textos = new Map<string, { v: string; t: string }>();
export async function traerTexto(x: Con<Tomo>) { const y = textos.get(x.id); if (y?.v === x.v) return y.t; const t = await bajar(TEXTO, x.id, x); textos.set(x.id, { v: x.v, t }); return t; }
export async function quitarTomo(x: Con<Tomo>, voz?: Voz) { await quitar(`${FICHAS}/${x.id}`); tirar(TEXTO, x.id, x); if (voz) quitarVoz(x.id, voz).catch(() => {}); }

/* ---------- La voz ---------- */
const aBase = (b: Blob) => new Promise<string>((ok, mal) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(",")[1] ?? ""); r.onerror = () => mal(r.error); r.readAsDataURL(b); });
export async function guardarVoz(id: string, b: Blob, seg: number, por: Nombre, vieja?: Voz, avance?: (t: string) => void) {
  const v = nuevoId(), n = await subir(AUDIO, id, v, await aBase(b), PEDAZO_VOZ, avance); await poner(`${VOCES}/${id}`, { por, tipo: b.type.split(";")[0] || "audio/mp4", seg: Math.round(seg), v, n, creado: Date.now() }, false); tirar(AUDIO, id, vieja);
}
export async function traerVoz(id: string, x: Voz) { const t = atob(await bajar(AUDIO, id, x)), b = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) b[i] = t.charCodeAt(i); return new Blob([b], { type: x.tipo }); }
export async function quitarVoz(id: string, x: Voz) { await quitar(`${VOCES}/${id}`); tirar(AUDIO, id, x); }

/* ---------- De texto normal a hojas ---------- */
const parrafo = (p: string) => `<p>${escapar(p).replace(/\*([^*\n]+)\*/g, "<em>$1</em>").replace(/\n/g, "<br>")}</p>`;
export function aHojas(t: string) {
  const r: string[] = []; let dentro = "";
  for (const p of t.trim().split(/\n{2,}|\n(?=# )/)) {
    if (p.startsWith("# ")) { if (dentro) r.push(dentro); const [c, ...resto] = p.slice(2).split("\n"); dentro = `<strong>${escapar(c)}</strong>${resto.join("\n").trim() ? parrafo(resto.join("\n").trim()) : ""}`; }
    else if (/^[*\s·•~-]{1,9}$/.test(p)) dentro += '<p class="corte">⁂</p>';
    else if (p.trim()) dentro += parrafo(p.trim());
  }
  if (dentro) r.push(dentro); return r.map(x => `<section>${x}</section>`).join("");
}
export const capitulos = (t: string) => (t.match(/^# .+$/gm) ?? []).length;
export const minutos = (palabras: number) => { const m = Math.max(1, Math.round(palabras / 200)); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 > 9 ? ` ${m % 60} min` : ""}`; };
