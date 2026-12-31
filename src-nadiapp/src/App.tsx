import { Component, useEffect, useState, type ComponentType, type ReactNode } from "react";
import { MotionConfig } from "motion/react";
import { cieloDe } from "./cielo/astro";
import { alPreparar, useRuta } from "./ruta";
import { useSesion } from "./nube/sesion";
import { olvidarTodo } from "./nube";
import { aOscuras, barraDeColor, ponerCieloTema } from "./tema";
import { Barra } from "./Barra";
import { Menu } from "./Menu";
import { usePC } from "./util/pc";
import { Puerta } from "./Puerta";
import { Avisos } from "./piezas/avisos";
import { Cargando } from "./piezas/comunes";
import { Paseo } from "./jugar/Paseo";
import { Capsula } from "./dormir/Capsula";
import { Novedades } from "./piezas/Novedades";
import { useCartero } from "./avisos/useCartero";
import { useEscribirJuntos } from "./dormir/juntos";
import Hoy from "./hoy/Hoy";

type Pantalla = ComponentType<{ partes: string[] }>;
interface Lugar { traer: () => Promise<{ default: Pantalla }>; barra?: boolean; paseo?: boolean; cielo?: boolean }

/* Todas las pantallas. Cada una baja su código solo cuando se necesita.
   barra: false → pantalla completa, sin la barra de abajo.
   cielo: true → el dibujo llega hasta arriba, detrás del reloj del teléfono. */
const LUGARES: Record<string, Lugar> = {
  hoy: { traer: async () => ({ default: Hoy }), cielo: true },
  nosotros: { traer: () => import("./nosotros/Nosotros") },
  historia: { traer: () => import("./nosotros/Historia") },
  mapa: { traer: () => import("./nosotros/Mapa") },
  numeros: { traer: () => import("./nosotros/Numeros") },
  resumen: { traer: () => import("./nosotros/Resumen"), barra: false, paseo: false, cielo: true },
  suenos: { traer: () => import("./nosotros/Suenos") },
  cartas: { traer: () => import("./nosotros/Cartas") },
  biblioteca: { traer: () => import("./nosotros/Biblioteca") },
  razones: { traer: () => import("./nosotros/Razones") },
  canciones: { traer: () => import("./nosotros/Canciones") },
  vales: { traer: () => import("./nosotros/Vales") },
  codigo: { traer: () => import("./nosotros/Codigo") },
  detras: { traer: () => import("./nosotros/Detras") },
  buzon: { traer: () => import("./corazon/Buzon") },
  pregunta: { traer: () => import("./hoy/Pregunta") },
  animos: { traer: () => import("./corazon/Animos") },
  jugar: { traer: () => import("./jugar/Jugar") },
  hijitos: { traer: () => import("./jugar/Hijitos"), paseo: false },
  ruleta: { traer: () => import("./jugar/Ruleta") },
  esto: { traer: () => import("./jugar/EstoAquello") },
  personalidad: { traer: () => import("./jugar/personalidad/Personalidad") },
  prado: { traer: () => import("./jugar/prado/Prado"), barra: false, paseo: false, cielo: true },
  cumple: { traer: () => import("./nosotros/Cumple"), cielo: true },
  granjita: { traer: () => import("./jugar/granjita/Granjita"), barra: false, paseo: false, cielo: true },
  yo: { traer: () => import("./yo/Yo"), paseo: false },
  dormir: { traer: () => import("./dormir/Dormir"), barra: false, paseo: false, cielo: true },
  ajustes: { traer: () => import("./yo/Ajustes") },
  avisos: { traer: () => import("./avisos/Pantalla") },
  diario: { traer: () => import("./yo/Diario") },
  deseos: { traer: () => import("./yo/Deseos") },
  pelis: { traer: () => import("./yo/Pelis") },
  match: { traer: () => import("./yo/Match"), barra: false, paseo: false },
  luna: { traer: () => import("./yo/luna/Luna"), barra: false, paseo: false },
  nadinero: { traer: () => import("./yo/nadinero/NaDinero"), barra: false, paseo: false },
  plan: { traer: async () => ({ default: AAgenda }), paseo: false },
};
/** Mi 2027 ahora es su propia app: la agenda de Nadia */
function AAgenda() { useEffect(() => { location.replace("./agenda2027/"); }, []); return <Cargando />; }
const listas = new Map<string, Pantalla>([["hoy", Hoy]]);
const traer = async (n: string) => { if (!listas.has(n) && LUGARES[n]) listas.set(n, (await LUGARES[n].traer()).default); };
alPreparar(ruta => traer(ruta.split("/")[0]));

/** A qué pestaña pertenece cada pantalla */
const TAB: Record<string, string> = {
  hoy: "hoy", pregunta: "hoy", animos: "hoy",
  nosotros: "nosotros", historia: "nosotros", mapa: "nosotros", numeros: "nosotros", suenos: "nosotros", cartas: "nosotros", biblioteca: "nosotros", razones: "nosotros", canciones: "nosotros", vales: "nosotros", codigo: "nosotros", detras: "nosotros", cumple: "nosotros",
  jugar: "jugar", hijitos: "jugar", ruleta: "jugar", esto: "jugar", personalidad: "jugar", granjita: "jugar", prado: "jugar", match: "jugar",
  yo: "yo", ajustes: "yo", avisos: "yo", diario: "yo", deseos: "yo", pelis: "yo", luna: "yo", nadinero: "yo", dormir: "yo", plan: "yo",
};

/** Si se publicó una versión nueva mientras la app estaba abierta, el código viejo ya no existe: se recarga una vez */
function recargarUnaVez() {
  try { const k = "nadiapp-recarga", n = Number(sessionStorage.getItem(k) ?? 0); if (!navigator.onLine || Date.now() - n < 30e3) return false; sessionStorage.setItem(k, String(Date.now())); } catch { return false; }
  location.reload(); return true;
}

/** Si una pantalla truena, no se cae toda la app */
class Red extends Component<{ children: ReactNode }, { mal: boolean }> {
  state = { mal: false };
  static getDerivedStateFromError() { return { mal: true }; }
  componentDidCatch(e: unknown) { console.error(e); }
  render() {
    return this.state.mal ? <main className="pagina"><div className="vacio" style={{ paddingTop: "8rem" }}><h2>Esta pantalla se atoró</h2><p>Lo que tenían guardado sigue a salvo.</p><button className="boton" type="button" onClick={() => { location.hash = "#/hoy"; location.reload(); }}>Volver al inicio</button></div></main> : this.props.children;
  }
}

function Vista({ ruta }: { ruta: string }) {
  const [n, ...partes] = ruta.split("/");
  const [, mover] = useState(0);
  const nombre = LUGARES[n] ? n : "hoy", P = listas.get(nombre);
  const [falla, setFalla] = useState(false);
  useEffect(() => { if (!P) { setFalla(false); traer(nombre).then(() => mover(x => x + 1), () => { if (!recargarUnaVez()) setFalla(true); }); } }, [nombre, P]);
  if (falla) return (
    <main className="pagina"><div className="vacio"><h2>Esta parte no cargó</h2><p>Revisa tu internet y vuelve a intentar.</p><button className="boton" type="button" onClick={() => location.reload()}>Reintentar</button></div></main>
  );
  return P ? <P key={nombre === "resumen" ? ruta : nombre} partes={partes} /> : <Cargando />;
}

/** Los avisos del teléfono: solo con la sesión abierta */
function Cartero() { useCartero(); return null; }
/** Escuchar juntos: dice si estoy escuchando para dormir, para que el otro se pueda unir */
function Juntos() { useEscribirJuntos(); return null; }

export function App() {
  const { fase } = useSesion(), ruta = useRuta(), n = ruta.split("/")[0], lugar = LUGARES[n] ?? LUGARES.hoy, pc = usePC();

  useEffect(() => {
    const ver = () => { const c = cieloDe(new Date()); ponerCieloTema(c.noche, c.p.c1); if (n === "dormir") barraDeColor("#0a0822"); };
    aOscuras(n === "dormir");
    if (n !== "hoy") ver();
    const t = setInterval(() => { if (n !== "hoy") ver(); }, 60e3);
    return () => clearInterval(t);
  }, [n]);

  /* Mientras se escribe, la barra se quita y las hojas suben con el teclado */
  useEffect(() => {
    const v = visualViewport, h = document.documentElement;
    const f = () => { const k = v ? Math.max(0, innerHeight - v.height - v.offsetTop) : 0; h.style.setProperty("--teclado", (k > 90 ? k : 0) + "px"); };
    const foco = () => { const e = document.activeElement; h.toggleAttribute("data-escribiendo", !!e && /^(INPUT|TEXTAREA)$/.test(e.tagName) && !/^(checkbox|radio|range|color|date|file)$/.test((e as HTMLInputElement).type)); };
    v?.addEventListener("resize", f); v?.addEventListener("scroll", f);
    document.addEventListener("focusin", foco); const sale = () => setTimeout(foco, 60); document.addEventListener("focusout", sale);
    return () => { v?.removeEventListener("resize", f); v?.removeEventListener("scroll", f); document.removeEventListener("focusin", foco); document.removeEventListener("focusout", sale); };
  }, []);
  useEffect(() => { if (fase === "fuera") olvidarTodo(); }, [fase]);
  /* Con la app abierta y tranquila, se adelanta el código de las pestañas */
  useEffect(() => { if (fase !== "dentro") return; const t = setTimeout(() => ["nosotros", "jugar", "yo", "buzon"].forEach(x => traer(x).catch(() => {})), 2500); return () => clearTimeout(t); }, [fase]);

  if (fase !== "dentro") return <MotionConfig reducedMotion="user"><Puerta esperando={fase === "abriendo"} /><Avisos /></MotionConfig>;
  return (
    <MotionConfig reducedMotion="user">
      {!lugar.cielo && <div className="cejilla" aria-hidden="true" />}
      {pc === "grande" && <Menu ruta={ruta} />}
      <Red key={n}><Vista ruta={ruta} /></Red>
      {pc !== "grande" && (pc || lugar.barra !== false) && <Barra tab={TAB[n] ?? (pc && n === "buzon" ? "hoy" : "")} />}
      {n !== "dormir" && (pc === "media" ? <Capsula donde="riel" /> : !pc && lugar.barra !== false && <Capsula donde="barra" />)}
      {pc !== "grande" && lugar.paseo !== false && <Paseo />}
      <Cartero />
      <Juntos />
      <Novedades />
      <Avisos />
    </MotionConfig>
  );
}
