/* La granjita: un juego para los dos, al mismo tiempo */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BookOpen, ChevronLeft, Store } from "lucide-react";
import { atras } from "@/ruta";
import { avisar } from "@/piezas/avisos";
import { chispas } from "@/piezas/chispas";
import { Cargando } from "@/piezas/comunes";
import { cuando } from "@/util/fechas";
import { toque } from "@/util/toque";
import { suena } from "@/util/suena";
import { useTeclas } from "@/util/pc";
import { conectar, idCasilla, type Granja, type Herramienta, type Resultado } from "./nube";
import { CULTIVOS, NOMBRE, otro, type CultivoId, type DecorId, type Jugador } from "./datos";
import type { Encargo, EstadoGranja, Mascota, Parcela, Presencia, Regalo } from "./tipos";
import { estaLista } from "./tiempo";
import { Escena } from "./Escena";
import { Herramientas } from "./Herramientas";
import { Moneda } from "./Sprites";
import { Ventanas } from "./Ventanas";
import "./granjita.css";

export type ModalId = "tienda" | "cabana" | "cofre" | "herbario" | "tablon" | "gatito" | null;
export interface Mundo { g: Granja; yo: Jugador; estado: EstadoGranja; parcelas: Record<string, Parcela>; cofre: Regalo[]; encargos: Encargo[]; jugadores: Partial<Record<Jugador, Presencia>>; mascota: Mascota | null; ahora: number; hacer: (p: Promise<Resultado>, callado?: boolean) => Promise<Resultado | null> }

export default function Granjita() {
  const [g] = useState(conectar), [error, setError] = useState(false), [estado, setEstado] = useState<EstadoGranja | null>(null), [parcelas, setParcelas] = useState<Record<string, Parcela>>({}), [cofre, setCofre] = useState<Regalo[]>([]), [encargos, setEncargos] = useState<Encargo[]>([]), [jugadores, setJugadores] = useState<Mundo["jugadores"]>({}), [mascota, setMascota] = useState<Mascota | null>(null), [ahora, setAhora] = useState(Date.now());
  const [herr, setHerr] = useState<Herramienta>("mano"), [semilla, setSemilla] = useState<CultivoId>("fresa"), [decor, setDecor] = useState<DecorId>("camino"), [modal, setModal] = useState<ModalId>(null), [ocupadas, setOcupadas] = useState<Set<string>>(new Set()), arrastre = useRef<Herramienta | null>(null), ps = useRef(parcelas); ps.current = parcelas;

  useEffect(() => {
    let quitar = () => {}, vivo = true;
    g.inicializar().catch(() => {}).then(() => { if (!vivo) return; quitar = g.escuchar({ estado: setEstado, parcelas: setParcelas, cofre: setCofre, encargos: setEncargos, jugadores: setJugadores, mascota: setMascota, error: () => setError(true) }); g.presencia({ accion: "llegó" }); });
    const r = setInterval(() => setAhora(Date.now()), 1000), aqui = () => { if (!document.hidden) g.presencia({}); }, t = setInterval(aqui, 45e3); document.addEventListener("visibilitychange", aqui);
    return () => { vivo = false; quitar(); clearInterval(r); clearInterval(t); document.removeEventListener("visibilitychange", aqui); };
  }, [g]);

  const hacer = useCallback(async (p: Promise<Resultado>, callado = false) => {
    try { const r = await p; if (r.msg && !(callado && !r.dorada && !r.amor)) avisar(r.msg, undefined, !r.ok ? "aviso" : /moneditas$|^\+\d+ semillas? de|comprada$|creció/.test(r.msg) ? "monedas" : null); return r; }
    catch (e) { console.error(e); if (!callado) avisar(navigator.onLine ? "No se pudo. Intenta otra vez" : "La granjita necesita internet"); return null; }
  }, []);

  const tocar = useCallback(async (f: number, c: number, sigue = false) => {
    const id = idCasilla(f, c), p: Parcela = ps.current[id] ?? { estado: "vacia" }; if (ocupadas.has(id)) return;
    let h = herr;
    if (h === "mano") {
      h = p.estado === "vacia" ? "arar" : p.estado === "arada" ? "sembrar" : p.estado === "sembrada" ? "regar" : p.estado === "regada" ? (estaLista(p) ? "cosechar" : "regar") : "decorar";
      if (h === "decorar") { if (!sigue) avisar("Para quitarla, usa Decorar"); return; }
      if (sigue && arrastre.current && h !== arrastre.current) return; // al pasar el dedo, solo repite lo mismo
    }
    if (!sigue) arrastre.current = h;
    setOcupadas(s => new Set(s).add(id));
    const caja = document.querySelector(`[data-c="${id}"]`)?.getBoundingClientRect(), r = await hacer(g.casilla(f, c, h, { cultivo: semilla, decor }), sigue || (herr === "mano" && h === "arar"));
    setOcupadas(s => { const n = new Set(s); n.delete(id); return n; });
    if (!r?.ok) return;
    g.presencia({ fila: f, col: c, accion: { arar: "aró la tierra", sembrar: `sembró ${CULTIVOS[semilla].nombre.toLowerCase()}`, regar: "regó", cosechar: "cosechó", decorar: "decoró", mano: "" }[h] });
    toque(r.dorada ? [20, 40, 20] : 8); suena(({ arar: "tierra", sembrar: "semilla", regar: "agua", cosechar: "cosecha", decorar: "pof", mano: "toca" } as const)[h]);
    if (caja && (h === "cosechar" || r.amor)) chispas(caja.left + caja.width / 2, caja.top + caja.height / 2, { cuantas: r.dorada ? 26 : 9, formas: r.amor && h === "regar" ? ["corazon"] : ["petalo", "estrella"], colores: r.dorada ? ["#ffcf4a", "#ffe7a8", "#f2b632"] : undefined, arriba: false, fuerza: r.dorada ? .9 : .55 });
  }, [g, herr, semilla, decor, ocupadas, hacer]);

  useTeclas(k => { const h = (["mano", "arar", "sembrar", "regar", "cosechar", "decorar"] as const)[Number(k) - 1]; if (h) { setHerr(h); toque(6); } });
  const pendientes = useMemo(() => cofre.filter(r => r.para === g.yo && !r.abiertoAt).length, [cofre, g]);
  if (error && !estado) return <main className="pagina"><div className="vacio" style={{ paddingTop: "9rem" }}><h2>No abrió la granjita</h2><p>Revisa tu internet y vuelve a intentar.</p><button type="button" className="boton" onClick={() => location.reload()}>Reintentar</button></div></main>;
  if (!estado) return <main className="pagina"><Cargando /></main>;
  const mundo: Mundo = { g, yo: g.yo, estado, parcelas, cofre, encargos, jugadores, mascota, ahora, hacer }, pa = jugadores[otro(g.yo)], aqui = pa && ahora - pa.vistoAt < 120_000, n = NOMBRE[otro(g.yo)];
  return (
    <main className="granjita">
      <header>
        <button type="button" className="redondo lleno" onClick={() => atras("jugar")} aria-label="Salir de la granjita"><ChevronLeft strokeWidth={2.400} /></button>
        <p className={aqui ? "aqui-esta" : ""}>{pa ? (aqui ? `${n} está aquí${pa.accion ? `: ${pa.accion}` : ""}` : `${n} vino ${cuando(pa.vistoAt)}`) : `${n} todavía no viene`}</p>
        <span className="g-monedas" aria-label={`${estado.monedas} moneditas`}><Moneda />{estado.monedas}</span>
        <button type="button" className="redondo lleno" onClick={() => setModal("herbario")} aria-label="Herbario"><BookOpen /></button>
        <button type="button" className="redondo lleno" onClick={() => setModal("tienda")} aria-label="Tienda"><Store /></button>
      </header>
      <Escena mundo={mundo} ocupadas={ocupadas} pendientesCofre={pendientes} abrir={setModal} tocar={tocar} />
      <Herramientas {...{ herr, setHerr, semilla, setSemilla, decor, setDecor, estado }} tienda={() => setModal("tienda")} />
      <Ventanas mundo={mundo} cual={modal} abrir={setModal} />
    </main>
  );
}
