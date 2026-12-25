import { useMemo, useRef } from "react";
import type { Mundo, ModalId } from "./Granjita";
import { CULTIVOS, DECORACIONES, otro, type Jugador } from "./datos";
import { idCasilla } from "./nube";
import type { Parcela } from "./tipos";
import { duracionBonita, estaLista, faltante, progreso } from "./tiempo";
import { Avatar, Cabana, Cofre, Decoracion, Gato, Planta, Tablon } from "./Sprites";
import { cieloDe } from "@/cielo/astro";
import { semilla as hash } from "@/util/azar";

const PASO_GATO = 9000;
export function Escena({ mundo, ocupadas, pendientesCofre, abrir, tocar }: { mundo: Mundo; ocupadas: Set<string>; pendientesCofre: number; abrir: (m: ModalId) => void; tocar: (f: number, c: number, sigue?: boolean) => void }) {
  const { estado, parcelas, ahora, jugadores, yo, encargos, mascota } = mundo, n = estado.tamano;
  const cielo = useMemo(() => cieloDe(new Date(ahora)), [Math.floor(ahora / 60e3)]), noche = cielo.noche, luz = cielo.sol.alt < 4, p = cielo.p; // eslint-disable-line
  // El gatito cambia de lugar cada 9 s; los dos lo ven en el mismo sitio
  const paso = Math.floor(ahora / PASO_GATO), sentado = ahora % PASO_GATO > 3600;
  const gato = useMemo(() => { const pos = (k: number) => ({ x: (hash(k) * .86 + .07) * 100, y: (hash(k + 7777) * .8 + .12) * 100 }), a = pos(paso - 1), b = pos(paso); return { ...b, dir: (b.x >= a.x ? 1 : -1) as 1 | -1 }; }, [paso]);
  const luciernagas = useMemo(() => Array.from({ length: 14 }, (_, i) => ({ x: hash(i + 11) * 100, y: hash(i + 99) * 100, d: 4 + hash(i + 5) * 6, r: hash(i + 3) * 6 })), []);
  const pendientes = encargos.filter(e => !e.hechoPor).length;
  const presencia = (j: Jugador) => { const q = jugadores[j]; return !q || q.fila == null || q.col == null || (j !== yo && ahora - q.vistoAt > 120_000) ? null : { fila: q.fila, col: q.col }; };
  const pa = presencia(otro(yo)), mia = presencia(yo);
  /* Se puede pasar el dedo por varias casillas de un jalón */
  const ult = useRef("");
  const en = (e: React.PointerEvent) => { const b = (document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null)?.closest<HTMLElement>("[data-c]"); return b?.dataset.c; };
  const baja = (e: React.PointerEvent) => { const c = en(e); if (!c) return; ult.current = c; const [f, k] = c.split("_").map(Number); tocar(f, k); };
  const mueve = (e: React.PointerEvent) => { if (!ult.current || !e.buttons) return; const c = en(e); if (!c || c === ult.current) return; ult.current = c; const [f, k] = c.split("_").map(Number); tocar(f, k, true); };

  return (
    <>
      <div className="g-cielo" aria-hidden="true" style={{ background: `linear-gradient(${p.c1}, ${p.c2} 45%, ${p.c3} 80%)` }}>
        <svg viewBox="0 0 390 260" preserveAspectRatio="xMidYMax slice">
          {noche && luciernagas.map((l, i) => <circle key={i} cx={l.x * 3.9} cy={l.y * 1.1} r={1 + (i % 3) * .3} fill="#fff" opacity=".8" />)}
          <circle cx={noche ? 70 : 318} cy={noche ? 66 : 74} r={noche ? 17 : 21} fill={noche ? "#fff6d8" : "#ffe08a"} />
          <path d="M170 214C214 190 236 150 254 118L286 116C304 150 340 190 400 210V260H170Z" fill={p.popo} /><path d="M254 118L286 116L296 136L286 131L279 142L271 131L262 143L255 131L246 134Z" fill={p.nieve} />
          <path d="M-10 214C10 190 30 176 50 178C70 160 92 158 112 172C140 172 170 196 220 214V260H-10Z" fill={p.monte} /><path d="M50 178C70 160 92 158 112 172L102 176L94 171L86 181L76 173L66 183Z" fill={p.nieve} />
          <path d="M-10 214Q90 176 190 204T400 192V262H-10Z" className="g-loma-1" /><path d="M-10 236Q110 208 230 228T400 218V262H-10Z" className="g-loma-2" />
        </svg>
      </div>
      <div className="g-patio">
        <button type="button" className="cabana-b" onClick={() => abrir("cabana")} aria-label="Cabaña: cocinar"><Cabana luz={luz} /><span>Cocinar</span></button>
        <button type="button" onClick={() => abrir("tablon")} aria-label={`Encargos, ${pendientes} pendientes`}><Tablon pendientes={pendientes} /><span>Encargos</span></button>
        <button type="button" onClick={() => abrir("cofre")} aria-label={`Cofre, ${pendientesCofre} regalos nuevos`}><Cofre nuevos={pendientesCofre} /><span>Cofre</span></button>
      </div>
      <div className="g-campo"><div className="g-terreno" style={{ ["--n" as any]: n }}>
        <div className="g-rejilla" role="grid" aria-label={`Terreno de ${n} por ${n}`} onPointerDown={baja} onPointerMove={mueve} onPointerUp={() => { ult.current = ""; }} onPointerCancel={() => { ult.current = ""; }}>
          {Array.from({ length: n * n }, (_, i) => { const f = Math.floor(i / n), c = i % n, id = idCasilla(f, c), q: Parcela = parcelas[id] ?? { estado: "vacia" }, aqui = (x: { fila: number; col: number } | null) => !!x && x.fila === f && x.col === c;
            return <Casilla key={id} id={id} p={q} ahora={ahora} ocupada={ocupadas.has(id)} teclado={() => tocar(f, c)} pareja={aqui(pa) ? otro(yo) : null} yo={aqui(mia) && !aqui(pa) ? yo : null} />; })}
        </div>
        <button type="button" className="g-gato" style={{ left: `${gato.x}%`, top: `${gato.y}%` }} onClick={() => abrir("gatito")} aria-label={`${mascota?.nombre ?? "Michi"}, el gatito`}><Gato sentado={sentado} dir={gato.dir} />{mascota && mascota.carino >= 60 && sentado && <i>♥</i>}</button>
        {noche && <div className="g-luciernagas" aria-hidden="true">{luciernagas.map((l, i) => <i key={i} style={{ left: `${l.x}%`, top: `${l.y}%`, animationDuration: `${l.d}s`, animationDelay: `-${l.r}s` }} />)}</div>}
      </div></div>
    </>
  );
}

function Casilla({ id, p, ahora, ocupada, teclado, pareja, yo }: { id: string; p: Parcela; ahora: number; ocupada: boolean; teclado: () => void; pareja: Jugador | null; yo: Jugador | null }) {
  const lista = p.cultivo ? estaLista(p, ahora) : false, prog = progreso(p, ahora), regada = p.estado === "regada" && !lista;
  const etapa = (!p.cultivo || p.estado === "sembrada" ? 0 : lista ? 3 : prog < .4 ? 1 : 2) as 0 | 1 | 2 | 3;
  const nombre = p.cultivo ? `${CULTIVOS[p.cultivo].nombre}, ${p.estado === "sembrada" ? "falta regar" : lista ? "lista para cosechar" : `faltan ${duracionBonita(faltante(p, ahora))}`}` : p.estado === "decoracion" && p.decor ? DECORACIONES[p.decor].nombre : p.estado === "arada" ? "Tierra arada" : "Tierra vacía";
  return (
    <button type="button" role="gridcell" data-c={id} className={["g-c", p.estado, regada && "mojada", p.amor && "amor", lista && "madura-c", ocupada && "ocupada"].filter(Boolean).join(" ")} aria-label={nombre} onKeyDown={e => { if (e.key === "Enter" || e.key === " ") teclado(); }}>
      {p.estado === "decoracion" && p.decor && <Decoracion id={p.decor} />}{p.cultivo && <Planta cultivo={p.cultivo} etapa={etapa} />}
      {p.estado === "sembrada" && <svg className="gota" viewBox="0 0 12 16" aria-hidden="true"><path d="M6 0C9 5 12 7.500 12 10.500A6 5.500 0 0 1 0 10.500C0 7.500 3 5 6 0Z" fill="#4aa3e8" /></svg>}
      {regada && <span className="avance-c"><i style={{ width: `${Math.max(5, prog * 100)}%` }} /></span>}
      {lista && <span className="destellos"><i /><i /><i /></span>}
      {pareja && <span className="aqui p"><Avatar quien={pareja} /></span>}{yo && <span className="aqui y"><Avatar quien={yo} /></span>}
    </button>
  );
}
