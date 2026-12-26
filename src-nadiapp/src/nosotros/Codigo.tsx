/* Los regalos: lo que Luis fue haciendo para Nadia, fuera de la app */
import { Cabeza } from "@/piezas/comunes";
import { ir } from "@/ruta";
import { cabeza } from "@/corazon/flores";
import { usePC } from "@/util/pc";
import { Libros } from "./objetos";
import "./regalos.css";

const F = (t: number, c: number, x: number, y: number, k = 1, r = 0) => <g key={`${t}${x}`}><path d={`M${x} ${y}Q${x + 5} ${y + 40} ${x} 172`} fill="none" stroke="#3f7a2e" strokeWidth="3.500" /><g transform={`translate(${x} ${y}) rotate(${r}) scale(${k})`} dangerouslySetInnerHTML={{ __html: cabeza(t, c) }} /></g>;
export default function Regalos() {
  const pc = usePC();
  return (
    <main className="pagina regalos">
      <Cabeza casa="nosotros" />
      <h1 className="titulo">Regalos</h1>
      <p className="entrada">Cosas que Luis hizo para Nadia y que siguen aquí.</p>
      <button type="button" className="regalo el-prado" onClick={() => ir("prado")}><svg viewBox="0 0 360 170" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M0 0H360V170H0Z" fill="#8cc6ee" /><path d="M0 100Q90 60 180 92T360 82V170H0Z" fill="#86bf5c" /><path d="M0 128Q100 96 200 122T360 112V170H0Z" fill="#5f9a3c" />{F(1, 0, 60, 96, 1.2)}{F(0, 0, 112, 112, 1)}{F(2, 0, 166, 90, 1.1)}{F(6, 0, 214, 110, 1.1)}{F(4, 0, 262, 92, 1.1)}{F(12, 0, 312, 108, 1.1)}{F(5, 0, 24, 120, .8)}{F(3, 1, 340, 134, .9)}</svg><span><strong>Un prado para cortar flores</strong><small>Junta un ramo, ponlo en un florero y mándaselo al buzón</small></span></button>
      <button type="button" className="regalo mes" onClick={() => ir("cumple")}><svg viewBox="0 0 360 150" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M0 0H360V150H0Z" fill="#f7c4d6" /><rect x="112" y="74" width="136" height="60" rx="10" fill="#fff6ec" /><path d="M112 94Q129 112 146 94T180 94T214 94T248 94V84A10 10 0 0 0 238 74H122A10 10 0 0 0 112 84Z" fill="#c2255c" /><rect x="96" y="132" width="168" height="10" rx="5" fill="#8a3a5c" />{[148, 180, 212].map((x, i) => <g key={x}><rect x={x - 3} y="46" width="6" height="28" rx="2" fill={["#6c50c0", "#ffb62e", "#2f9e6e"][i]} /><path d={`M${x} 24C${x + 8} 34 ${x + 5} 43 ${x} 43C${x - 5} 43 ${x - 8} 34 ${x} 24Z`} fill="#ff9a3c" className="llamita" style={{ transformOrigin: `${x}px 43px`, animationDelay: `${-i * .3}s` }} /></g>)}</svg><span><strong>La página de su cumpleaños</strong><small>Una carta y un boleto con sorpresa</small></span></button>
      <button type="button" className="regalo codigo" onClick={() => ir("detras")}><pre aria-hidden="true"><i>while</i> (<i>true</i>) {"{"}{"\n"}  teQuiero++;{"\n"}{"}"}</pre><svg className="compu-r" viewBox="0 0 120 110" aria-hidden="true"><rect x="6" y="6" width="108" height="80" rx="18" fill="#ff9dbd" /><rect x="15" y="15" width="90" height="56" rx="10" fill="#2a2068" /><g fill="#ffe08a"><rect x="40" y="28" width="8" height="15" rx="4" /><rect x="72" y="28" width="8" height="15" rx="4" /></g><path d="M46 50Q60 64 74 50" fill="none" stroke="#ffe08a" strokeWidth="4.500" strokeLinecap="round" /><circle cx="33" cy="49" r="4.500" fill="#ff7da9" /><circle cx="87" cy="49" r="4.500" fill="#ff7da9" /><path d="M44 86H76L82 102H38Z" fill="#e0719a" /></svg><span><strong>Detrás del código</strong><small>Una compu contenta que hace cosas si la tocas</small></span></button>
      <button type="button" className="regalo mira" onClick={() => ir("biblioteca")}>{pc && <Libros />}<span><strong>Sus libros</strong><small>Los libros y los cuentos, en la biblioteca</small></span></button>
    </main>
  );
}
