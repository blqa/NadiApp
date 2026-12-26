/* Las portadas: su color, su dibujo a una tinta o una foto */
import type { ReactNode } from "react";
import { Lock } from "lucide-react";

export const TINTAS: [string, string][] = [["#c2255c", "#ffe9f0"], ["#6c50c0", "#f1ebff"], ["#1f7a57", "#e6fbf1"], ["#2a78c4", "#e9f5ff"], ["#e59400", "#2f1c00"], ["#d1552f", "#fff0e6"], ["#221a4d", "#ffe08a"], ["#f7c4d6", "#7a1240"], ["#c9e7d6", "#154a36"], ["#fdeac0", "#5c3a00"], ["#6e4433", "#ffeedd"], ["#101019", "#e6e1f0"]];
export const MOTIVOS = ["luna", "corazon", "flor", "gato", "book1", "montana", "book11", "casa", "cohete", "arbol", "pez", "taza", "globo", "llave", "sol", "book5"];
const DICEN: Record<string, string> = { luna: "Luna", corazon: "Corazón", flor: "Flor", gato: "Gato", book1: "Barco", montana: "Montaña", book11: "Estrella", casa: "Casa", cohete: "Cohete", arbol: "Árbol", pez: "Pez", taza: "Taza", globo: "Globo", llave: "Llave", sol: "Sol", book5: "Máscaras" };
export const nombreMotivo = (m: string) => DICEN[m] ?? m;

export function Portada({ t, autor, color, tinta, motivo, mini, cerrado, marca }: { t: string; autor: string; color: string; tinta: string; motivo: string; mini?: string; cerrado?: boolean; marca?: boolean }) {
  const foto = mini && !cerrado;
  return <span className={`portada${foto ? " con-foto" : ""}`} style={{ ["--f" as any]: color, ["--t" as any]: tinta }}>{cerrado ? <Lock /> : foto ? <img src={mini} alt="" /> : <><strong style={{ fontSize: t.length > 34 ? ".98rem" : t.length > 20 ? "1.16rem" : "1.42rem" }}>{t}</strong><Motivo id={motivo} /><em>{autor}</em></>}{marca && <i />}</span>;
}
/* La ilustración de cada portada, a una tinta */
export const Motivo = ({ id }: { id: string }) => {
  const g = (hijos: ReactNode) => <svg className="motivo" viewBox="0 0 100 80" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{hijos}</svg>;
  switch (id) {
    case "book1": return g(<><path d="M4 62Q14 52 25 62T46 62T67 62T88 62T100 60" /><path d="M10 74Q20 66 31 74T52 74T73 74T94 74" opacity=".5" /><path d="M24 50H72L64 60H32Z" /><path d="M48 50V12L68 42H48M48 18L32 42H48" /></>);
    case "book2": return g(<><circle cx="34" cy="42" r="17" /><circle cx="34" cy="42" r="6" />{Array.from({ length: 8 }, (_, i) => <path key={i} d="M34 21V15" transform={`rotate(${i * 45} 34 42)`} />)}<circle cx="70" cy="30" r="11" /><circle cx="70" cy="30" r="3" />{Array.from({ length: 8 }, (_, i) => <path key={i} d="M70 15.500V11" transform={`rotate(${22 + i * 45} 70 30)`} />)}</>);
    case "book3": return g(<><circle cx="50" cy="42" r="30" /><path d="M50 42V22M50 42L64 52" /><path d="M50 12V16M50 68V72M20 42H24M76 42H80" /></>);
    case "book4": return g(<><circle cx="37" cy="42" r="22" /><path d="M58 20A22 22 0 1 1 48 59M46 28A22 22 0 0 1 52 22" /></>);
    case "book5": return g(<><path d="M12 24C28 18 42 24 48 34C48 54 38 64 30 64C18 62 10 44 12 24Z" /><path d="M20 38Q26 33 32 38M24 51Q29 55 35 50" /><path d="M54 30C62 18 78 16 90 24C90 46 82 62 70 66C62 66 56 60 53 50" opacity=".6" /><path d="M66 38Q72 33 78 38M66 54Q72 49 78 53" opacity=".6" /></>);
    case "book6": return g(<g strokeWidth="0" fill="currentColor">{Array.from({ length: 40 }, (_, i) => <circle key={i} cx={8 + (i % 10) * 9.300} cy={18 + Math.floor(i / 10) * 15} r={i === 27 ? 5 : 2.600} opacity={i === 27 ? 1 : .5} />)}</g>);
    case "book7": return g(<><path d="M10 60L30 28L50 46L70 14L90 36" />{[[10, 60], [30, 28], [50, 46], [70, 14], [90, 36]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="4.500" fill="currentColor" />)}</>);
    case "book8": return g(<><path d="M50 76V52C50 40 24 40 24 20M50 52C50 40 76 40 76 20" /><path d="M15 28L24 18L33 28M67 28L76 18L85 28" /></>);
    case "book11": return g(<><path d="M50 14L55 34L74 40L55 46L50 66L45 46L26 40L45 34Z" fill="currentColor" /><path d="M14 20V26M11 23H17M86 56V62M83 59H89" opacity=".6" /></>);
    case "luna": return g(<><path d="M62 14A28 28 0 1 0 78 56A24 24 0 0 1 62 14Z" /><path d="M20 18V24M17 21H23M84 20V28M80 24H88M26 58V62M24 60H28" opacity=".7" /></>);
    case "corazon": return g(<><path d="M50 68C26 52 16 40 18 27C20 14 38 10 50 25C62 10 80 14 82 27C84 40 74 52 50 68Z" /><path d="M29 28C30 23 35 21 39 23" opacity=".6" /></>);
    case "flor": return g(<><circle cx="50" cy="28" r="7" />{[0, 72, 144, 216, 288].map(a => <path key={a} d="M50 21C42 14 43 4 50 4C57 4 58 14 50 21Z" transform={`rotate(${a} 50 28)`} />)}<path d="M50 48V76M50 66C40 66 34 60 32 52C42 52 48 58 50 66ZM50 72C58 71 64 66 66 58" /></>);
    case "gato": return g(<><path d="M30 34L28 12L42 22Q50 19 58 22L72 12L70 34C78 50 68 66 50 66C32 66 22 50 30 34Z" /><path d="M39 40V44M61 40V44M46 50Q50 54 54 50M50 47V50M20 46L32 48M20 56L33 54M80 46L68 48M80 56L67 54" /></>);
    case "montana": return g(<><path d="M4 70L34 22L50 46L62 30L96 70Z" /><path d="M26 35L34 40L41 33M57 37L62 42L68 38" opacity=".7" /><circle cx="78" cy="16" r="7" /></>);
    case "casa": return g(<><path d="M20 38L50 12L80 38V70H20Z" /><path d="M42 70V50H58V70M66 22V12H74V32" /><path d="M28 46H36M64 46H72" opacity=".7" /></>);
    case "cohete": return g(<g transform="rotate(28 50 40)"><path d="M50 4C62 14 64 32 60 52H40C36 32 38 14 50 4Z" /><circle cx="50" cy="28" r="6" /><path d="M40 40L28 56H40M60 40L72 56H60M45 60V70M50 60V76M55 60V70" /></g>);
    case "arbol": return g(<><path d="M50 76V44M50 58L38 48M50 52L62 44" /><path d="M50 46C30 50 20 40 26 30C18 18 34 8 44 14C50 2 68 6 68 16C82 18 82 36 72 38C70 46 58 48 50 46Z" /></>);
    case "pez": return g(<><path d="M14 40C26 20 56 20 70 40C56 60 26 60 14 40Z" /><path d="M70 40L90 24V56ZM34 30Q40 40 34 50" /><circle cx="26" cy="37" r="1.500" fill="currentColor" /><path d="M8 20Q12 16 16 20M80 70Q84 66 88 70" opacity=".6" /></>);
    case "taza": return g(<><path d="M24 34H70V54C70 66 62 72 47 72S24 66 24 54Z" /><path d="M70 40H78C86 40 86 58 70 58M36 24Q32 18 36 12T36 2M48 24Q44 18 48 12T48 2M60 24Q56 18 60 12T60 2" /></>);
    case "globo": return g(<><path d="M50 4C70 4 80 20 74 34C70 44 60 50 58 56H42C40 50 30 44 26 34C20 20 30 4 50 4Z" /><path d="M50 4C40 16 40 40 46 56M50 4C60 16 60 40 54 56M43 56L45 66M57 56L55 66M43 66H57V76H43Z" /></>);
    case "llave": return g(<><circle cx="30" cy="40" r="16" /><path d="M30 34C27 31 23 34 26 38L30 42L34 38C37 34 33 31 30 34ZM46 40H88M76 40V52M86 40V50" /></>);
    case "sol": return g(<><circle cx="50" cy="40" r="15" />{Array.from({ length: 10 }, (_, i) => <path key={i} d="M50 18V8" transform={`rotate(${i * 36} 50 40)`} />)}<path d="M44 38V40M56 38V40M44 45Q50 50 56 45" /></>);
    default: return g(<g transform="rotate(-24 50 40)"><rect x="34" y="12" width="32" height="58" rx="16" /><path d="M34 41H66" /><path d="M42 24V31" opacity=".6" /></g>);
  }
};
/* Un dibujito para cada cuento */
export const Dibujito = ({ i }: { i: number }) => (
  <svg viewBox="0 0 60 60" aria-hidden="true"><rect width="60" height="60" rx="18" fill={["#1f5f8f", "#4a6b3a", "#3a2f63", "#8a5a3c", "#a62a3f"][i % 5]} />
    {i % 5 === 0 && <><path d="M12 31C18 20 34 20 41 30L50 22V40L41 32C34 42 18 42 12 31Z" fill="#ff9a4d" /><path d="M24 23C26 28 26 34 24 39M33 24C35 28 35 34 33 38" stroke="#fff" strokeWidth="3" fill="none" /><circle cx="18" cy="29" r="2" fill="#221a4d" /></>}
    {i % 5 === 1 && <><path d="M20 38H40L37 52H23Z" fill="#c98b55" /><path d="M30 38V22" stroke="#8fdc6f" strokeWidth="3" strokeLinecap="round" /><path d="M30 28C20 28 17 21 18 16C26 16 30 21 30 28ZM30 24C38 24 42 18 41 12C34 12 30 17 30 24Z" fill="#8fdc6f" /></>}
    {i % 5 === 2 && <><rect x="10" y="20" width="40" height="24" rx="3" fill="#fff" /><path d="M20 20V44M30 20V44M40 20V44" stroke="#cbbfe6" strokeWidth="1.600" /><path d="M17 20h6v13h-6zM27 20h6v13h-6zM37 20h6v13h-6z" fill="#221a4d" /></>}
    {i % 5 === 3 && <><path d="M8 39C16 34 44 34 52 39C48 46 12 46 8 39Z" fill="#e0b27a" /><path d="M19 37C19 24 23 17 27 19C29 20 31 20 33 19C37 17 41 24 41 37Z" fill="#f0c890" /><path d="M19 33H41V37H19Z" fill="#7a3a24" /></>}
    {i % 5 === 4 && <><path d="M17 50V11" stroke="#e9e3f7" strokeWidth="3" strokeLinecap="round" /><path d="M18 12H46V34H18Z" fill="#fff" /><path d="M18 12h7v5.500h-7zM32 12h7v5.500h-7zM25 17.500h7v5.500h-7zM39 17.500h7v5.500h-7zM18 23h7v5.500h-7zM32 23h7v5.500h-7zM25 28.500h7V34h-7zM39 28.500h7V34h-7z" fill="#221a4d" /></>}
  </svg>
);
/** El dibujo de un cuento que subieron ustedes */
export const DibujoCuento = ({ color, tinta, motivo, mini }: { color: string; tinta: string; motivo: string; mini?: string }) => <span className="dibujo-c" style={{ background: color, color: tinta }}>{mini ? <img src={mini} alt="" /> : <Motivo id={motivo} />}</span>;
