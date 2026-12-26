/* La casita de los hijitos: cada quien en su cuarto. Se toca uno para entrar */
import { useEffect, useRef, useState } from "react";
import { Bath, Gamepad2, Gift, House, Moon, Utensils } from "lucide-react";
import { ir } from "@/ruta";
import { Cabeza, Cargando } from "@/piezas/comunes";
import { cieloDe } from "@/cielo/astro";
import { COLORES } from "./hijito";
import { aLugar, comoAnda, duerme, esNoche, fuera, nivelDe, TOPE, urge, useHijitos, type Falta, type Hijo } from "./cuidar";
import { Mascota } from "./Mascota";
import { Escena } from "./Cuartos";
import { Cuarto } from "./Cuarto";
import { Adoptar } from "./Adoptar";
import { Atrapa } from "./Atrapa";
import { Cajitas } from "./Cajitas";
import "./cuidar.css";
import "./hijitos.css";

const ICONO: Record<Falta, typeof Moon> = { panza: Utensils, limpio: Bath, energia: Moon, animo: Gamepad2 };
export default function Hijitos({ partes }: { partes: string[] }) {
  const { valor: l, cargando } = useHijitos(), [juega, setJuega] = useState<{ h: Hijo; q: "atrapa" | "cajitas" } | null>(null), listo = !!l?.length, a = partes[0];
  useEffect(() => { if (listo && (a === "atrapa" || a === "cajitas")) setJuega({ h: l!.find(h => !fuera(h)) ?? l![0], q: a }); }, [listo, a]); // eslint-disable-line
  if (cargando) return <main className="pagina"><Cabeza casa="jugar" /><Cargando /></main>;
  const juego = juega && (juega.q === "atrapa" ? <Atrapa h={juega.h} cerrar={() => setJuega(null)} /> : <Cajitas h={juega.h} cerrar={() => setJuega(null)} />), adentro = l!.some(h => h.id === a);
  if (a === "nuevo" || !l!.length) return <main className="hijitos"><div className="arriba-h fuera"><Cabeza casa={l!.length ? "hijitos" : "jugar"} honda /></div><Adoptar primero={!l!.length} listo={id => ir("hijitos/" + id, { reemplazar: true })} /></main>;
  return <>{adentro ? <Tira l={l!} a={a} jugar={(h, q) => setJuega({ h, q })} /> : <Casita l={l!} />}{juego}</>;
}

/* ---------- La casa por fuera, sin pared ---------- */
function Casita({ l }: { l: Hijo[] }) {
  const [ahora, setAhora] = useState(Date.now()), c = cieloDe(new Date(ahora)).p, noche = esNoche(ahora), quieren = l.filter(h => h.paseo ? !fuera(h, ahora) : h.luz !== false && urge(h, ahora));
  useEffect(() => { const t = setInterval(() => setAhora(Date.now()), 20e3); return () => clearInterval(t); }, []);
  return (
    <main className="casita-h" data-noche={noche || undefined} style={{ ["--c1" as any]: c.c1, ["--c2" as any]: c.c2 }}>
      <div className="arriba-h fuera"><Cabeza casa="jugar" /></div>
      <header><h1>La casita</h1><p>{quieren.length ? `${quieren.map(h => h.nombre).join(quieren.length === 2 ? " y " : ", ")} ${quieren.length === 1 ? "te necesita" : "te necesitan"}` : l.length === 1 ? `${l[0].nombre} está de maravilla` : "Todos están de maravilla"}</p></header>
      <div className="casa-h">
        <svg className="techo" viewBox="0 0 360 128" preserveAspectRatio="none" aria-hidden="true"><path d="M262 78V16H298V100Z" fill="#c98b6a" /><path d="M256 10H304V24H256Z" fill="#a5694a" /><path d="M0 128L166 14Q180 5 194 14L360 128Z" fill="var(--bugambilia)" /><path d="M30 107H330M66 82H294M102 57H258M140 32H220" stroke="#fff" strokeWidth="2.500" opacity=".22" /></svg>
        <span className="ventana-techo" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 20.600S3.400 15.600 2.300 9.900C1.600 6.300 4 3.700 7 3.700c2 0 3.800 1.100 5 3 1.200-1.900 3-3 5-3 3 0 5.400 2.600 4.700 6.200C20.600 15.600 12 20.600 12 20.600Z" /></svg></span>
        <div className="cuartos-h">
          {l.map(h => { const va = fuera(h, ahora), llego = !!h.paseo && !va, u = !h.paseo && h.luz !== false ? urge(h, ahora) : null, I = llego ? Gift : u ? ICONO[u] : null; return (
            <button key={h.id} type="button" onClick={() => ir("hijitos/" + h.id)} data-oscuro={((noche || h.luz === false) && h.escena !== "espacio") || undefined} aria-label={`${h.nombre}: ${comoAnda(h, ahora)}`}>
              <Escena que={h.escena} id={"m" + h.id} color={h.color} c={c} noche={noche} />
              {va ? <em className="de-paseo">Fui {aLugar(h.paseo!.lugar)}</em> : <i className="quien-vive"><Mascota h={h} modo={duerme(h, ahora) ? "duerme" : llego ? "feliz" : "quieto"} hambre={!!u} sucio={u === "limpio"} /></i>}
              {I && <b className="pide"><I /></b>}
              <span><strong>{h.nombre}</strong><small>Nivel {nivelDe(h.carino).n}</small></span>
            </button>); })}
          {l.length < TOPE && <button type="button" className="cuarto-libre" onClick={() => ir("hijitos/nuevo")}><Huevito /><span><strong>Adoptar</strong><small>{TOPE - l.length} {TOPE - l.length === 1 ? "libre" : "libres"}</small></span></button>}
        </div>
      </div>
      <div className="pastito" aria-hidden="true" />
      <div className="debajo-h"><button type="button" onClick={() => ir("hijitos/atrapa")}><strong>Atrapa la comida</strong><small>40 segundos y tres vidas</small></button><button type="button" onClick={() => ir("hijitos/cajitas")}><strong>¿Dónde quedó?</strong><small>Se esconde en una cajita</small></button></div>
    </main>
  );
}
const Huevito = () => <svg className="huevito" viewBox="0 0 60 70" aria-hidden="true"><path d="M30 4C46 4 56 26 56 42C56 58 45 66 30 66C15 66 4 58 4 42C4 26 14 4 30 4Z" fill="#fff6e6" /><g fill="#ff9dbd"><circle cx="20" cy="28" r="5" /><circle cx="42" cy="38" r="6" /><circle cx="24" cy="50" r="6" /><circle cx="36" cy="18" r="3.500" /></g></svg>;

/* ---------- Adentro: los cuartos se pasan deslizando ---------- */
function Tira({ l, a, jugar }: { l: Hijo[]; a: string; jugar: (h: Hijo, q: "atrapa" | "cajitas") => void }) {
  const tira = useRef<HTMLDivElement>(null), [i, setI] = useState(() => Math.max(0, l.findIndex(h => h.id === a))), reloj = useRef(0);
  const ve = (k: number, suave = true) => tira.current?.scrollTo({ left: k * tira.current.clientWidth, behavior: suave ? "smooth" : "instant" as ScrollBehavior });
  useEffect(() => { ve(Math.max(0, l.findIndex(h => h.id === a)), false); }, [a]); // eslint-disable-line
  return (
    <main className="hijitos">
      <div className="arriba-h"><Cabeza casa="hijitos" centro={<div className="caritas" role="tablist">{l.map((h, k) => <button key={h.id} type="button" role="tab" aria-selected={i === k} aria-label={h.nombre} onClick={() => ve(k)} style={{ ["--c" as any]: COLORES[h.color]?.c }}><Mascota h={h} /></button>)}</div>} derecha={<button type="button" className="redondo" onClick={() => ir("hijitos")} aria-label="Ver la casita"><House /></button>} /></div>
      <div ref={tira} className="tira-h" onScroll={e => { const k = Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth); clearTimeout(reloj.current); reloj.current = window.setTimeout(() => { if (k !== i) { setI(k); scrollTo({ top: 0, behavior: "smooth" }); } }, 60); }}>
        {l.map((h, k) => <Cuarto key={h.id} h={h} cerca={Math.abs(i - k) < 1} jugar={q => jugar(h, q)} />)}
      </div>
    </main>
  );
}
