import { useRef, useState } from "react";
import { Heart } from "lucide-react";
import { Hoja } from "@/piezas/Hoja";
import { intentar } from "@/piezas/avisos";
import { chispasEn } from "@/piezas/chispas";
import { ir } from "@/ruta";
import { toque } from "@/util/toque";
import { suena } from "@/util/suena";
import { alguno } from "@/util/azar";
import { cuando } from "@/util/fechas";
import { COMIDAS, pancita } from "./hijito";
import { apapachar, comoAnda, darDeComer, favorita, urge, yaSabe, type Hijo } from "./cuidar";
import { Comida, Mascota, type Modo } from "./Mascota";
import "./cuidar.css";

/** La hoja para cuidar a un hijito: comida y apapachos */
export function Cuidar({ h, abierta, cerrar, verTodos = true }: { h: Hijo | null; abierta: boolean; cerrar: () => void; verTodos?: boolean }) {
  return <Hoja abierta={abierta && !!h} cerrar={cerrar} titulo={h?.nombre}>{h && <Cuidado h={h} verTodos={verTodos} />}</Hoja>;
}
export function Cuidado({ h, verTodos }: { h: Hijo; verTodos?: boolean }) {
  const [modo, setModo] = useState<Modo>("quieto"), [dice, setDice] = useState(""), [cor, setCor] = useState(0);
  const reloj = useRef(0), cara = useRef<HTMLButtonElement>(null), p = pancita(h.comidaAt), u = urge(h);
  const hacer = (m: Modo, t: string, ms = 1300) => { clearTimeout(reloj.current); setModo(m); setDice(t); reloj.current = window.setTimeout(() => { setModo("quieto"); setDice(""); }, ms); };

  function comer(e: string, b: HTMLElement) {
    toque(8);
    const a = b.getBoundingClientRect(), c = cara.current!.getBoundingClientRect(), v = b.firstElementChild!.cloneNode(true) as HTMLElement;
    v.style.cssText = `position:fixed;left:${a.left}px;top:${a.top}px;width:${a.width}px;z-index:400;pointer-events:none`;
    document.body.append(v);
    v.animate([{ transform: "none" }, { transform: `translate(${(c.left + c.width / 2 - a.left - a.width / 2) / 2}px, ${c.top - a.top - 40}px) scale(.9) rotate(-20deg)`, offset: .55 }, { transform: `translate(${c.left + c.width / 2 - a.left - a.width / 2}px, ${c.top + c.height * .58 - a.top - a.height / 2}px) scale(.25) rotate(30deg)`, opacity: .4 }], { duration: 560, easing: "ease-in" }).onfinish = () => {
      v.remove(); hacer("come", "Ñam, ñam…", 1500); suena("come"); setTimeout(() => suena("come"), 620);
      setTimeout(() => { setCor(x => x + 1); const f = e === favorita(h); hacer("feliz", f ? "¡ES MI FAVORITA!" : alguno(["¡Qué rico!", "¡Otra, otra!", "¡Gracias!"]), f ? 2200 : 1500); toque(12); suena("marcianito"); if (f) chispasEn(cara.current, { cuantas: 24 }); }, 1500);
      intentar(darDeComer(h, e));
    };
  }
  function mimo() { toque([6, 40, 6]); suena("corazon"); setCor(x => x + 1); hacer("feliz", alguno(["Prrr…", "¡Más apapachos!", "Te quiero", "Aquí me quedo"])); chispasEn(cara.current, { cuantas: 7, fuerza: .7 }); intentar(apapachar(h)); }

  return (
    <div className="cuidado">
      <button ref={cara} type="button" className="su-cara" onClick={mimo} aria-label={`Apapachar a ${h.nombre}`}>
        <Mascota h={h} modo={modo} hambre={!!u} sucio={u === "limpio"} corazones={cor} />
        {dice && <span className="globito" role="status">{dice}</span>}
      </button>
      <div className="su-panza"><span>{comoAnda(h)}</span><i style={{ ["--p" as any]: p }} data-poca={p < .5 || undefined} /></div>
      <div className="comidas corre-c">{COMIDAS.map(([e, n]) => <button key={e} type="button" className={yaSabe(h) && e === favorita(h) ? "fav" : ""} onClick={ev => comer(e, ev.currentTarget)}><Comida e={e} /><span>{n}</span></button>)}</div>
      <button type="button" className="boton ancho" onClick={mimo}><Heart fill="currentColor" />Apapachar</button>
      {h.comidaAt ? <p className="chico tenue centro">{h.comidaPor ? `${h.comidaPor} le dio de comer ${cuando(h.comidaAt)}` : `Comió ${cuando(h.comidaAt)}`}</p> : null}
      {verTodos && <button type="button" className="boton suave ancho" onClick={() => ir("hijitos/" + h.id)}>{u === "limpio" ? "Llevarlo a bañar" : u === "energia" ? "Llevarlo a dormir" : u === "animo" ? "Jugar con él" : "Ir a su cuarto"}</button>}
    </div>
  );
}
