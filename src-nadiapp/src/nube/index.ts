/* Leer y guardar en la nube, en palabras sencillas.
   Todo lo que se escucha se comparte entre pantallas y se queda
   vivo unos minutos: así, al regresar a una pantalla, ya está ahí. */
import { useEffect, useRef, useState } from "react";
import { db, F } from "@nube";
import { sesion } from "./sesion";

/** Lo nuevo de los dos */
export const NUESTRO = "artifacts/nadiapp/public/data";
/** Lo que solo ve cada quien */
export const mio = () => `artifacts/nadiapp/users/${sesion().uid}`;

export type Con<T> = T & { id: string };
type Estado<T> = { valor: T | undefined; error: unknown };
interface Escucha { estado: Estado<any>; oyentes: Set<() => void>; quitar: () => void; reloj: number }
const escuchas = new Map<string, Escucha>();

const ref = (ruta: string) => F.doc(db, ...(ruta.split("/") as [string]));
const col = (ruta: string) => F.collection(db, ...(ruta.split("/") as [string]));

export interface Orden { por?: string; desc?: boolean; tope?: number }
function abrir(ruta: string, esCol: boolean, o?: Orden): Escucha {
  const clave = ruta + (o ? JSON.stringify(o) : "");
  let e = escuchas.get(clave);
  if (e) { clearTimeout(e.reloj); return e; }
  const n: Escucha = { estado: { valor: undefined, error: null }, oyentes: new Set(), quitar: () => {}, reloj: 0 };
  escuchas.set(clave, n);
  const avisa = () => n.oyentes.forEach(f => f());
  const mal = (er: unknown) => { console.warn("nube", ruta, er); n.estado = { valor: n.estado.valor ?? (esCol ? [] : null), error: er }; avisa(); };
  if (esCol) {
    const partes: any[] = [];
    if (o?.por) partes.push(F.orderBy(o.por, o.desc ? "desc" : "asc"));
    if (o?.tope) partes.push(F.limit(o.tope));
    n.quitar = F.onSnapshot(partes.length ? F.query(col(ruta), ...partes) : col(ruta), (s: any) => {
      n.estado = { valor: s.docs.map((d: any) => ({ ...d.data({ serverTimestamps: "estimate" }), id: d.id })), error: null }; avisa();
    }, mal);
  } else {
    n.quitar = F.onSnapshot(ref(ruta), (s: any) => {
      n.estado = { valor: s.exists() ? { ...s.data({ serverTimestamps: "estimate" }), id: s.id } : null, error: null }; avisa();
    }, mal);
  }
  return n;
}
function soltar(clave: string, e: Escucha) {
  clearTimeout(e.reloj);
  e.reloj = window.setTimeout(() => { if (!e.oyentes.size) { e.quitar(); escuchas.delete(clave); } }, 4 * 60_000);
}
/** Al cerrar sesión se suelta todo */
export function olvidarTodo() { escuchas.forEach(e => { clearTimeout(e.reloj); e.quitar(); }); escuchas.clear(); }

function useEscucha<T>(ruta: string | null, esCol: boolean, o?: Orden) {
  const clave = ruta ? ruta + (o ? JSON.stringify(o) : "") : "";
  const [, mover] = useState(0);
  const act = useRef<Escucha | null>(null);
  if (ruta && (!act.current || escuchas.get(clave) !== act.current)) act.current = abrir(ruta, esCol, o);
  useEffect(() => {
    if (!ruta) return;
    const e = (act.current = abrir(ruta, esCol, o));
    const f = () => mover(n => n + 1);
    e.oyentes.add(f); f();
    return () => { e.oyentes.delete(f); if (!e.oyentes.size) soltar(clave, e); };
  }, [clave]); // eslint-disable-line
  const est: Estado<T> = ruta ? act.current!.estado : { valor: undefined, error: null };
  return { valor: est.valor as T | undefined, cargando: est.valor === undefined, error: est.error };
}
/** Un documento. valor = undefined mientras carga, null si no existe */
export const useDoc = <T,>(ruta: string | null) => useEscucha<Con<T> | null>(ruta, false);
/** Una colección. valor = undefined mientras carga */
export const useCol = <T,>(ruta: string | null, o?: Orden) => useEscucha<Con<T>[]>(ruta, true, o);

/* ---------- Guardar ---------- */
export const poner = (ruta: string, datos: object, juntar = true): Promise<void> => F.setDoc(ref(ruta), datos, { merge: juntar });
export const cambiar = (ruta: string, datos: object): Promise<void> => F.updateDoc(ref(ruta), datos);
export const agregar = (ruta: string, datos: object): Promise<string> => F.addDoc(col(ruta), datos).then((r: any) => r.id);
export const quitar = (ruta: string): Promise<void> => F.deleteDoc(ref(ruta));
export const leer = async <T,>(ruta: string): Promise<Con<T> | null> => { const s = await F.getDoc(ref(ruta)); return s.exists() ? { ...s.data(), id: s.id } : null; };
export const mas = (n: number) => F.increment(n);
export const ahora = () => F.serverTimestamp();
export const nada = () => F.deleteField();
export { db, F };

/** Qué decir cuando algo no se pudo guardar */
export function porque(e: unknown) {
  const c = String((e as any)?.code ?? (e as any)?.message ?? e);
  if (/permission|insufficient/.test(c)) return "Firebase no dio permiso. Falta publicar las reglas (firestore.rules).";
  if (!navigator.onLine || /network|unavailable|offline/.test(c)) return "Sin internet. Se guarda cuando vuelva la conexión.";
  if (/exhausted|quota/.test(c)) return "Firebase llegó a su límite de hoy. Mañana se puede otra vez.";
  return "No se pudo guardar. Intenta otra vez.";
}
