import { useEffect, useMemo, useState } from "react";
import { useCol, useDoc, NUESTRO } from "@/nube";
import { useYo } from "@/nube/sesion";
import { ir } from "@/ruta";
import { cabeza } from "@/corazon/flores";
import { BANCO, lados, pregunta } from "./esto/preguntas";
import { comoAnda, fuera, urge, useHijitos } from "./cuidar";
import { Comida, Mascota } from "./Mascota";
import { Cabana, Gato, Planta } from "./granjita/Sprites";
import { estaLista } from "./granjita/tiempo";
import type { Parcela } from "./granjita/tipos";
import { LUIS_INICIAL } from "./personalidad/textos";
import { usePC } from "@/util/pc";
import "./jugar.css";

const P = ({ t, c, x, y, k = 1 }: { t: number; c: number; x: number; y: number; k?: number }) => <g transform={`translate(${x} ${y}) scale(${k})`}><path d="M0 0V60" stroke="#3f7a2e" strokeWidth="4" /><g dangerouslySetInnerHTML={{ __html: cabeza(t, c) }} /></g>;
export default function Jugar() {
  const yo = useYo(), pc = !!usePC(), [ahora, setAhora] = useState(Date.now()), ps = useCol<Parcela>("granjita/estado/parcelas").valor, hj = useHijitos().valor, eo = useDoc<any>(`${NUESTRO}/juegos/estoaquello`).valor, at = useDoc<any>(`${NUESTRO}/juegos/atrapa`).valor, per = useCol<any>("artifacts/personalidad/public/data/resultados").valor, mt = useCol<any>(`${NUESTRO}/pelis_match`).valor;
  useEffect(() => { const t = setInterval(() => setAhora(Date.now()), 30e3); return () => clearInterval(t); }, []);
  const vivas = (ps ?? []).filter(p => p.cultivo), listas = vivas.filter(p => estaLista(p, ahora)).length, casa = (hj ?? []).filter(h => !fuera(h, ahora)), hambre = casa.filter(h => h.paseo || urge(h, ahora));
  const sig = useMemo(() => { const m = eo?.[yo.nombre] ?? {}, i = BANCO.findIndex((_, k) => m[k] == null && !pregunta(k)); return lados(i < 0 ? 0 : i, yo.otro); }, [eo, yo.nombre]);
  const tipo = (n: string) => per?.find((x: any) => x.id === n)?.mbti?.tipo ?? (n === "Luis" ? LUIS_INICIAL.mbti.tipo : "¿?");
  const a = mt?.find((x: any) => x.id === "Nadia")?.si ?? {}, b = mt?.find((x: any) => x.id === "Luis")?.si ?? {}, matches = Object.keys(a).filter(k => b[k]).length;
  return (
    <main className="pagina jugar">
      <h1 className="titulo">Jugar</h1>
      <button type="button" className="j-granja" onClick={() => ir("granjita")}>
        <svg viewBox="0 0 390 250" preserveAspectRatio={pc ? "xMidYMid slice" : "xMidYMax slice"} aria-hidden="true"><rect width="390" height="250" fill="#9fd4f2" /><circle cx="318" cy="48" r="24" fill="#ffe08a" /><path d="M0 128Q80 84 170 118T390 100V250H0Z" fill="#9ccf72" /><path d="M0 164Q110 128 230 158T390 146V250H0Z" fill="#78b552" /></svg>
        <span className="casita"><Cabana luz={false} /></span><span className="hilera">{(["fresa", "girasol", "lavanda", "calabaza", "rosa"] as const).map((c, i) => <i key={c} style={{ animationDelay: `${-i * .5}s` }}><Planta cultivo={c} etapa={3} /></i>)}</span><span className="michi"><Gato sentado /></span>
        <span className="texto-j"><strong>La granjita</strong><small>{listas ? `${listas} ${listas === 1 ? "planta lista" : "plantas listas"}` : vivas.length ? `${vivas.length} creciendo` : "Siembren algo"}</small></span>
      </button>

      <button type="button" className="j-hijitos" onClick={() => ir("hijitos")}>
        <span className="fila-h">{casa.slice(0, 4).map(h => <i key={h.id}><Mascota h={h} hambre={!!urge(h, ahora)} /></i>)}{!hj?.length && <i><Mascota color="rosa" especie="marcianito" /></i>}</span>
        <span className="texto-j"><strong>Hijitos</strong><small>{hambre.length === 1 ? `${hambre[0].nombre}: ${comoAnda(hambre[0], ahora).toLowerCase()}` : hambre.length ? `${hambre.length} te necesitan` : hj?.length ? "Todos contentos en su casita" : "Adopten al primero"}</small></span>
      </button>

      <div className="par-j">
        <button type="button" className="j-ruleta" onClick={() => ir("ruleta")}><svg viewBox="-54 -54 108 108" aria-hidden="true"><circle r="54" fill="#3a2f63" /><g className="gira">{["#c2255c", "#ffb62e", "#6c50c0", "#2f9e6e", "#f2739f", "#2a78c4"].map((c, i) => <path key={c} d="M0 0L-25 -43.300A50 50 0 0 1 25 -43.300Z" fill={c} transform={`rotate(${i * 60})`} />)}</g><circle r="13" fill="#fffdf8" /><path d="M0 -58L-8 -46Q0 -34 8 -46Z" fill="#2b2147" /></svg><strong>Ruleta de planes</strong><small>Que decida ella</small></button>
        <button type="button" className="j-atrapa" onClick={() => ir("hijitos/atrapa")}><span aria-hidden="true"><i><Comida e="🍓" /></i><i><Comida e="🍪" /></i><i><Comida e="🍙" /></i></span><strong>Atrapa la comida</strong><small>{at?.[yo.nombre] ? `Tu récord: ${at[yo.nombre]}` : "40 segundos"}</small></button>
      </div>

      <div className="marco-esto"><button type="button" className="j-esto" onClick={() => ir("esto")}><span>{sig[0]}</span><span>{sig[1]}</span><b>o</b></button>
      <p className="pie-j"><strong>¿Esto o aquello?</strong><small>Diez nuevas cada día y su resumen de pareja</small></p></div>

      <button type="button" className="j-match" onClick={() => ir("match")}><span aria-hidden="true"><i /><i /><i><svg viewBox="0 0 24 24"><path d="M12 20.600S3.400 15.600 2.300 9.900C1.600 6.300 4 3.700 7 3.700c2 0 3.800 1.100 5 3 1.200-1.900 3-3 5-3 3 0 5.400 2.600 4.700 6.200C20.600 15.600 12 20.600 12 20.600Z" fill="#fff" /></svg></i></span><span className="texto-j"><strong>Match de pelis</strong><small>{matches ? `${matches} que los dos quieren ver` : "Deslicen hasta que a los dos les guste la misma"}</small></span></button>

      <button type="button" className="j-persona" onClick={() => ir("personalidad")}><b>{tipo("Nadia")}</b><b>{tipo("Luis")}</b><span className="texto-j"><strong>Personalidad</strong><small>Tres tests y qué significa para ustedes</small></span></button>

      <button type="button" className="j-prado" onClick={() => ir("prado")}><svg viewBox="0 0 390 130" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><P t={1} c={0} x={48} y={66} k={1.1} /><P t={6} c={0} x={104} y={80} /><P t={0} c={0} x={158} y={60} k={1.1} /><P t={2} c={0} x={214} y={78} /><P t={12} c={0} x={268} y={62} k={1.1} /><P t={4} c={0} x={322} y={78} /><P t={8} c={0} x={366} y={60} k={.9} /></svg><span className="texto-j"><strong>El prado</strong><small>Corta flores y arma un ramo</small></span></button>
    </main>
  );
}
