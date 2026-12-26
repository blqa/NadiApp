/* Lo que llegó y todavía no se ve: notas y cartas de la otra persona.
   No hay "visto" ni rachas: nadie sabe si ya leíste, y así está bien. */
import { useEffect, useRef, useSyncExternalStore } from "react";
import { NUESTRO, useCol, type Con } from "@/nube";
import { useYo } from "@/nube/sesion";
import { avisar } from "@/piezas/avisos";
import { chispas } from "@/piezas/chispas";
import { ir } from "@/ruta";
import { idDia } from "@/util/fechas";

export interface Nota { uid: string; nombre?: string; texto: string; creado: any; dibujo?: string; color?: string }
export interface Carta { de: string; para: string; tipo: "carta" | "poema" | "cuando" | "capsula"; titulo: string; texto: string; abre?: string | null; creado: number }
export const useNotas = () => useCol<Nota>("buzon", { por: "creado", desc: true, tope: 100 });
export const useCartas = () => useCol<Carta>(`${NUESTRO}/cartas`);

let version = 0; const oyentes = new Set<() => void>();
const cambio = () => { version++; oyentes.forEach(f => f()); };
const useVersion = () => useSyncExternalStore(f => { oyentes.add(f); return () => oyentes.delete(f); }, () => version);
const leer = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const VISTO = "nyl-buzon-visto", LEIDAS = "nadiapp-cartas-leidas", MATCH = "nadiapp-match-visto";
interface EnFila { t: string; por?: string; quien?: string; creado: number }
const useFila = () => useCol<EnFila>(`${NUESTRO}/pelis_ver`);
export const marcarMatch = () => { try { localStorage.setItem(MATCH, String(Date.now())); } catch { /* nada */ } cambio(); };
export const buzonVisto = () => Number(leer(VISTO)) || 0;
export const marcarBuzon = () => { try { localStorage.setItem(VISTO, String(Date.now())); } catch { /* nada */ } cambio(); };
export const leidas = (): string[] => { try { return JSON.parse(leer(LEIDAS) ?? "[]"); } catch { return []; } };
export const marcarLeida = (id: string) => { try { localStorage.setItem(LEIDAS, JSON.stringify([...new Set([...leidas(), id])].slice(-300))); } catch { /* nada */ } cambio(); };
export const msDe = (t: any): number => (typeof t === "number" ? t : t?.toMillis?.() ?? 0);
export const sePuedeAbrir = (c: Carta) => !c.abre || c.abre <= idDia();

export function useNovedades() {
  const yo = useYo(), notas = useNotas().valor, cartas = useCartas().valor, fila = useFila().valor; useVersion();
  const v = buzonVisto(), l = leidas(), vm = Number(leer(MATCH)) || 0;
  return {
    buzon: !!notas?.some(n => n.uid !== yo.uid && msDe(n.creado) > v),
    cartas: !!cartas?.some(c => c.de !== yo.nombre && sePuedeAbrir(c) && !l.includes(c.id)),
    pelis: !!fila?.some(m => m.por === "match" && m.quien && m.quien !== yo.nombre && m.creado > vm),
    hoy: false,
  };
}
/** Avisa en vivo si llega algo con la app abierta */
export function useEnVivo() {
  const yo = useYo(), pienso = useCol<{ nombre?: string; n?: number; fuerza?: number }>("pienso").valor, notas = useNotas().valor;
  const antes = useRef<number | null>(null), nota = useRef<string | null>(null), fila = useFila().valor, enFila = useRef<Set<string> | null>(null);
  useEffect(() => {
    if (!fila) return;
    const n = enFila.current && fila.find(m => !enFila.current!.has(m.id) && m.por === "match" && m.quien === yo.otro && m.creado > Date.now() - 60e3);
    if (n) avisar(`A ${yo.otro} también le late ${n.t}`, { texto: "Ver", hacer: () => ir("pelis") }, "llega");
    enFila.current = new Set(fila.map(m => m.id));
  }, [fila, yo.otro]);
  useEffect(() => {
    const o = pienso?.find(p => p.id !== yo.uid); if (!pienso) return;
    const n = o?.n ?? 0;
    if (antes.current != null && n > antes.current) {
      avisar(`${yo.otro} está pensando en ti`, undefined, "llega");
      const f = Math.min(6, 1 + Math.round((o?.fuerza ?? 1) / 2));
      for (let i = 0; i < f; i++) setTimeout(() => chispas(innerWidth * (.15 + Math.random() * .7), innerHeight * .92, { cuantas: 14, fuerza: 1.5 }), i * 160);
    }
    antes.current = n;
  }, [pienso, yo.uid]);
  useEffect(() => {
    if (!notas) return;
    const u = notas.find((n: Con<Nota>) => n.uid !== yo.uid)?.id ?? "";
    if (nota.current != null && u && u !== nota.current && msDe(notas.find(n => n.id === u)?.creado) > Date.now() - 60e3) avisar(`${yo.otro} te dejó una nota`, { texto: "Leer", hacer: () => ir("buzon") }, "llega");
    nota.current = u;
  }, [notas, yo.uid]);
}
