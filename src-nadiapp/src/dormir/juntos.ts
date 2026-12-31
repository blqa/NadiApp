/* Escuchar juntos. Mientras uno tiene prendidos los sonidos para dormir, el otro lo ve en la app
   y puede unirse: le suena la misma mezcla y se apaga a la misma hora.
   Se guarda en  juntos/dormir  (lo ven los dos): qué suena, a qué hora se apaga y con quién se unió.
   No hay avisos al teléfono: solo se ve dentro de la app, igual para los dos. */
import { useEffect, useRef, useSyncExternalStore } from "react";
import { NUESTRO, nada, poner, useDoc } from "@/nube";
import { sesion, useYo, type Nombre } from "@/nube/sesion";
import { avisar } from "@/piezas/avisos";
import { apagarEn, cambia, dormir, useDormir } from "./motor";
import { deLaCasa, iguales, nombreDe, type Mezcla } from "./sonidos";

const DOC = `${NUESTRO}/juntos/dormir`;
export interface Oyendo { m: Mezcla; n: string; desde: number; fin: number | null; latido: number; con?: Nombre | null }
type Casa = Partial<Record<Nombre, Oyendo | null>>;

/** Cada cuánto se dice "sigo aquí", y cuánto tiempo sin noticias se cree todavía */
const CADA = 2 * 60e3, CREE = 25 * 60e3;
/** Si de verdad está escuchando: con hora de apagado, hasta esa hora; sin ella, mientras dé señales */
export const activo = (o?: Oyendo | null, t = Date.now()): o is Oyendo => !!o?.m && Object.keys(o.m).length > 0 && (o.fin != null ? t < o.fin && t - o.latido < o.fin - o.desde + CREE : t - o.latido < CREE);

/* Con quién me uní: se borra si cambio la mezcla a mano */
let con: Nombre | null = null, siguiendo = false;
const oyentes = new Set<() => void>(), avisa = () => oyentes.forEach(f => f());
const useCon = () => useSyncExternalStore(f => { oyentes.add(f); return () => oyentes.delete(f); }, () => con);

/** Lo de los dos, ya limpio */
export function useJuntos() {
  const yo = useYo(), d = useDormir(), casa = useDoc<Casa>(DOC).valor, c = useCon();
  const otro = casa?.[yo.otro], suyo = activo(otro) ? otro : null, yoVa = d.suena && !d.pausa;
  return {
    otro: yo.otro, suyo, yoVa,
    /** Ya estamos los dos escuchando lo mismo */
    juntos: !!suyo && yoVa && (c === yo.otro || suyo.con === yo.nombre || iguales(suyo.m, d.mezcla)),
    /** Quién se unió a quién */
    seUnio: suyo && yoVa ? (suyo.con === yo.nombre ? yo.otro : c === yo.otro ? yo.nombre : null) : null,
  };
}

/** Me uno a lo que está escuchando el otro */
export function unirme(o: Oyendo, quien: Nombre) {
  const falta = o.fin == null ? null : Math.max(1, Math.round((o.fin - Date.now()) / 60e3));
  apagarEn(falta); siguiendo = true; cambia({ ...o.m }); siguiendo = false;
  con = quien; avisa(); escribe(true);
}

/* ---------- Lo que se escribe (vive en App, con la sesión abierta) ---------- */
let ultimo = "", ultimoT = 0;
function escribe(ya = false) {
  const s = sesion(); if (s.uid === "nadie") return;
  const d = dormir(), va = d.suena && !d.pausa;
  if (!va) { if (ultimo !== "fuera") { ultimo = "fuera"; poner(DOC, { [s.nombre]: nada() }).catch(() => { ultimo = ""; }); } return; }
  const t = Date.now(), firma = JSON.stringify([d.mezcla, d.fin, con]);
  if (!ya && firma === ultimo && t - ultimoT < CADA) return;
  const yaIba = ultimo !== "fuera" && ultimo !== "";
  ultimo = firma; ultimoT = t;
  const o: Oyendo = { m: d.mezcla, n: nombreDe(d.mezcla, deLaCasa(s.otro)), desde: yaIba ? desde : (desde = t), fin: d.fin, latido: t, con };
  poner(DOC, { [s.nombre]: o }).catch(() => { ultimo = ""; });
}
let desde = 0;

/** Avisa lo que hace falta y sigue al otro si me uní */
export function useEscribirJuntos() {
  const yo = useYo(), d = useDormir(), casa = useDoc<Casa>(DOC).valor, antes = useRef<{ m: Mezcla; con?: Nombre | null } | null | undefined>(undefined);
  /* Lo mío: cada cambio, y cada rato mientras suena */
  useEffect(() => {
    if (!siguiendo && con && !d.suena) { con = null; avisa(); }
    escribe();
  }, [d.suena, d.pausa, d.fin, d.mezcla]);
  useEffect(() => {
    const t = setInterval(() => escribe(), 30e3), v = () => { if (!document.hidden) escribe(); };
    document.addEventListener("visibilitychange", v);
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", v); };
  }, []);
  /* Si cambio la mezcla a mano, ya no voy "con" nadie */
  const mia = useRef(d.mezcla);
  useEffect(() => {
    if (mia.current !== d.mezcla && !siguiendo && con) { const suyo = casa?.[con]; if (!activo(suyo) || !iguales(suyo.m, d.mezcla)) { con = null; avisa(); escribe(true); } }
    mia.current = d.mezcla;
  }, [d.mezcla]); // eslint-disable-line
  /* Lo del otro */
  const suyo = casa?.[yo.otro];
  useEffect(() => {
    if (casa === undefined) return;
    const a = antes.current, va = d.suena && !d.pausa, ahora = activo(suyo) ? suyo : null;
    antes.current = ahora ? { m: ahora.m, con: ahora.con } : null;
    if (!ahora) return;
    /* Se unió conmigo */
    if (va && ahora.con === yo.nombre && a !== undefined && a?.con !== yo.nombre) avisar(`${yo.otro} se unió. Están escuchando juntos`, undefined, null);
    /* Me uní y cambió la mezcla: la sigo */
    if (va && con === yo.otro && !iguales(ahora.m, d.mezcla)) { siguiendo = true; cambia({ ...ahora.m }); siguiendo = false; }
  }, [casa === undefined, suyo?.m, suyo?.con, suyo?.latido]); // eslint-disable-line
  /* Al cerrar sesión o cambiar de persona */
  useEffect(() => () => { ultimo = ""; }, [yo.nombre]);
}
