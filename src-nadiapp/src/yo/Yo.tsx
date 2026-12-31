/* Tu cuarto: cada cosa del cuarto abre algo tuyo */
import { useMemo } from "react";
import { ChevronRight, Settings2 } from "lucide-react";
import { NUESTRO, mio, useCol, useDoc } from "@/nube";
import { useYo } from "@/nube/sesion";
import { ir } from "@/ruta";
import { useNovedades } from "@/corazon/novedades";
import { cieloDe, formaLuna } from "@/cielo/astro";
import { Cara } from "@/corazon/caras";
import type { DiaAnimo } from "@/corazon/PonerAnimo";
import { useAcompanante } from "@/jugar/cuidar";
import { Mascota } from "@/jugar/Mascota";
import { pancita } from "@/jugar/hijito";
import { LUIS_INICIAL } from "@/jugar/personalidad/textos";
import { idDia } from "@/util/fechas";
import { toque } from "@/util/toque";
import { useMedia } from "@/util/pc";
import { Frasco } from "./nadinero/Frasco";
import "./nadinero/dinero.css";
import "./yo.css";

const Cosa = ({ c, a, n, nota, nuevo, children }: { c: string; a: string; n: string; nota?: string; nuevo?: boolean; children: React.ReactNode }) => <button type="button" className={`cosa ${c}`} onClick={() => { toque(6); ir(a); }} aria-label={nota ? `${n}: ${nota}` : n}><span className="dib">{children}</span><span className="letrero">{n}{nuevo && <i aria-label="Hay algo nuevo" />}</span></button>;
/* Los muebles son los mismos en el teléfono y en la computadora */
const ESCRITORIO = <g><path d="M14 392H204V406H14Z" fill="var(--mueble)" /><path d="M24 406H194V436H24Z" fill="var(--mueble-2)" /><path d="M96 421H122" stroke="var(--mueble)" strokeWidth="5" strokeLinecap="round" /><path d="M30 436V508M188 436V508" stroke="var(--mueble)" strokeWidth="10" strokeLinecap="round" /></g>;
const MUEBLE = <g><rect x="226" y="424" width="152" height="68" rx="8" fill="var(--mueble)" /><rect x="236" y="434" width="62" height="48" rx="4" fill="var(--mueble-2)" /><rect x="306" y="434" width="62" height="48" rx="4" fill="var(--mueble-2)" /><circle cx="289" cy="458" r="3.500" fill="var(--mueble)" /><circle cx="315" cy="458" r="3.500" fill="var(--mueble)" /><path d="M240 492V503M364 492V503" stroke="var(--mueble)" strokeWidth="8" strokeLinecap="round" /></g>;
const REPISA = <><path d="M288 254H382V264H288Z" fill="var(--mueble)" /><path d="M300 264V278M370 264V278" stroke="var(--mueble)" strokeWidth="6" strokeLinecap="round" /></>;
const LAMPARA = <g><path d="M40 392H78" stroke="var(--lampara)" strokeWidth="9" strokeLinecap="round" /><path d="M59 388L50 360L70 340" fill="none" stroke="var(--lampara)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" /><path className="luz-l" d="M68 356L104 392H172L100 334Z" fill="#ffe9a8" /><path d="M58 346L80 322L100 338L78 362Z" fill="var(--lampara)" strokeLinejoin="round" stroke="var(--lampara)" strokeWidth="5" /></g>;

export default function Yo() {
  const yo = useYo(), ancho = useMedia("(min-width: 48rem) and (min-height: 28rem) and (min-aspect-ratio: 11/10)"), c = useMemo(() => cieloDe(new Date()), []), h = useAcompanante(), an = useDoc<DiaAnimo>(`${NUESTRO}/animo/${idDia()}`).valor?.[yo.nombre], diario = useCol<{ fecha: string }>(`${mio()}/diario`).valor, per = useDoc<any>(`artifacts/personalidad/public/data/resultados/${yo.nombre}`).valor, tipo = per?.mbti?.tipo ?? (yo.esLuis ? LUIS_INICIAL.mbti.tipo : null), hoyEscribio = diario?.some(d => d.fecha === idDia());
  const O = {
    ventana: yo.esLuis ? <span className="cosa ventana" aria-hidden="true"><span className="dib"><Ventana c={c} /></span></span> : <Cosa c="ventana" a="luna" n="LuNad"><Ventana c={c} /></Cosa>,
    espejo: <Cosa c="espejo" a="animos" n="Ánimos" nota={an ? undefined : "todavía no dices cómo andas hoy"}><svg viewBox="0 0 100 120" aria-hidden="true"><path d="M50 2V14" stroke="var(--mueble)" strokeWidth="4" /><ellipse cx="50" cy="66" rx="46" ry="52" fill="var(--mueble)" /><ellipse cx="50" cy="66" rx="37" ry="43" fill="var(--vidrio)" /><path d="M24 58L52 32M28 76L70 36" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".45" /></svg><Cara a={an?.a} tam="46%" /></Cosa>,
    frasco: <Cosa c="frasco-c" a="nadinero" n="NaDinero"><Frasco cred={28} fijos={16} entra={100} /></Cosa>,
    libreta: <Cosa c="libreta" a="diario" n="Diario" nota={hoyEscribio ? undefined : "la página de hoy está en blanco"}><svg viewBox="0 0 120 92" aria-hidden="true"><path d="M14 74L30 22H106L92 74Z" fill="#8f1743" /><path d="M16 70L31 24H103L90 70Z" fill="#fffdf6" /><path d="M12 68L28 16H104L90 68Z" fill="var(--yo-obj)" /><path d="M28 16L12 68H22L38 16Z" fill="#00000024" /><path d="M66 50C57 45 55 38 59 35C62 33 66 35 66.500 38C68 35 72 33 75 35.500C78 39 74 46 66 50Z" fill="#ffe3ec" /><path d="M84 68V86L88 82L93 85V68Z" fill="#ffc555" /><g transform="rotate(-24 100 60)"><rect x="96" y="30" width="8" height="42" fill="#ffc555" /><path d="M96 72H104L100 82Z" fill="#f3d3b0" /><rect x="96" y="24" width="8" height="7" rx="2" fill="#ff8fb4" /></g></svg></Cosa>,
    tele: <Cosa c="tele" a="pelis" n="Películas" nuevo={useNovedades().pelis}><svg viewBox="0 0 160 118" aria-hidden="true"><rect x="6" y="6" width="128" height="84" rx="10" fill="#1f1838" /><rect x="13" y="13" width="114" height="70" rx="5" fill="#4a35a0" /><path d="M13 62Q42 42 70 58T127 46V78Q127 83 122 83H18Q13 83 13 78Z" fill="#c2255c" /><circle cx="100" cy="32" r="9" fill="#ffd45e" /><path d="M61 34L86 48L61 62Z" fill="#fff" stroke="#fff" strokeWidth="5" strokeLinejoin="round" /><path d="M56 90H84V104H96V110H44V104H56Z" fill="#1f1838" /><path d="M120 74H154L149 110H125Z" fill="#fff" /><path d="M127 74L130 110M137 74V110M147 74L144 110" stroke="#e2447f" strokeWidth="5" /><path d="M117 74C113 66 120 60 126 63C127 55 138 54 140 61C147 57 156 62 154 68C159 70 158 76 154 76H120Z" fill="#ffe9a8" /></svg></Cosa>,
    luna: <Cosa c="luna-c" a="dormir" n="Dormir"><svg viewBox="0 0 96 92" aria-hidden="true"><path d="M50 -40V14M16 -40V30M82 -40V40" stroke="var(--zoclo)" strokeWidth="2" /><path d="M58 12A30 30 0 1 0 78 58 24 24 0 0 1 58 12Z" fill="var(--luna-c)" /><path d="M33 45Q37.500 49 42 45.500" fill="none" stroke="#8a5a1c" strokeWidth="2.600" strokeLinecap="round" /><path d="M43 59Q47 61.500 50.500 58.500" fill="none" stroke="#8a5a1c" strokeWidth="2.400" strokeLinecap="round" /><circle cx="33" cy="55" r="3.400" fill="#ff8fb4" opacity=".7" /><path d="M16 26L18.700 32.300L25.500 32.900L20.300 37.300L21.900 44L16 40.400L10.100 44L11.700 37.300L6.500 32.900L13.300 32.300ZM82 36L84.100 41L89.500 41.400L85.400 44.900L86.700 50.200L82 47.300L77.300 50.200L78.600 44.900L74.500 41.400L79.900 41Z" fill="#ffc555" stroke="#ffc555" strokeWidth="1.500" strokeLinejoin="round" /></svg></Cosa>,
    bolsa: <Cosa c="bolsa" a="deseos" n="Deseos"><svg viewBox="0 0 110 118" aria-hidden="true"><path d="M36 42C36 14 74 14 74 42" fill="none" stroke="#5f49ad" strokeWidth="5" strokeLinecap="round" /><path d="M24 34L38 24L46 34L58 20L68 33L82 25L88 38V52H22Z" fill="#ffd3e1" /><path d="M14 42H96L102 110H8Z" fill="#8e78d9" /><path d="M82 42H96L102 110H86Z" fill="#7863c4" /><path d="M46 42H62L64 110H44Z" fill="#ffc555" /><path d="M54 84C42 77 40 68 45 64C49 61 53 64 54 68C55 64 59 61 63 64C68 68 66 77 54 84Z" fill="#c2255c" /></svg></Cosa>,
    hijo: h && <button type="button" className="cosa hijo" onClick={() => ir("hijitos/" + h.id)} aria-label={h.nombre}><span className="dib"><Mascota h={h} modo={c.noche && pancita(h.comidaAt) >= .5 ? "duerme" : "quieto"} hambre={pancita(h.comidaAt) < .5} /></span></button>,
  };
  const quien = tipo ? `${tipo}${per?.ene?.tipo ? ` y eneatipo ${per.ene.tipo}` : ""}` : "Tres tests cortos";
  if (ancho) return (
    <main className={`yo cuarto-ancho ${c.noche ? "de-noche" : ""}`}>
      <div className="pared-a" aria-hidden="true" /><div className="zoclo-a" aria-hidden="true" />
      <svg className="piso-a" aria-hidden="true"><defs><pattern id="duela" width="420" height="96" patternUnits="userSpaceOnUse"><path d="M0 47H420M0 95H420M120 0V47M330 47V95" stroke="var(--piso-2)" strokeWidth="3" /></pattern></defs><rect width="100%" height="100%" fill="var(--piso)" /><rect width="100%" height="100%" fill="url(#duela)" /></svg>
      <div className="luces-a" aria-hidden="true">{[0, 1, 2, 3, 4, 5].map(k => <svg key={k} viewBox="0 0 390 56" style={{ ["--k" as any]: k }}><path d="M0 8Q65 52 130 8Q195 52 260 8Q325 52 390 8" fill="none" stroke="var(--zoclo)" strokeWidth="2.200" />{[[22, 22], [54, 29], [87, 26], [152, 22], [184, 29], [217, 26], [282, 22], [314, 29], [347, 26]].map(([x, y], i) => <g key={i} className="foquito" style={{ animationDelay: `${(i + k * 4) * -.37}s` }}><path d={`M${x} ${y - 3}V${y + 3}`} stroke="var(--zoclo)" strokeWidth="3" /><circle cx={x} cy={y + 8} r="5" fill={["#ffc555", "#ff8fb4", "#8fd8b8", "#8cc4ff", "#c3a6f0"][(i + k) % 5]} /></g>)}</svg>)}</div>
      <header><h1>Tu cuarto</h1><div style={{ display: "flex", gap: ".5rem", alignItems: "center" }}><button type="button" className="boton chiquito" onClick={() => ir("plan")}>Mi 2027</button><button type="button" className="redondo" onClick={() => ir("ajustes")} aria-label="Ajustes"><Settings2 /></button></div></header>
      <svg className="tapete-a" viewBox="0 0 400 96" aria-hidden="true"><ellipse cx="200" cy="48" rx="198" ry="46" fill="var(--tapete)" /><ellipse cx="200" cy="48" rx="166" ry="35" fill="none" stroke="var(--tapete-2)" strokeWidth="5" strokeDasharray="2 14" strokeLinecap="round" /></svg>
      {O.ventana}{O.luna}{O.espejo}
      <div className="g-escritorio"><svg viewBox="4 318 210 194" aria-hidden="true">{ESCRITORIO}{LAMPARA}</svg>{O.libreta}</div>
      <div className="g-repisa">{O.frasco}<svg viewBox="284 252 102 28" aria-hidden="true">{REPISA}</svg></div>
      <button type="button" className="cosa cuadro" onClick={() => { toque(6); ir("personalidad"); }} aria-label={`Quién eres: ${quien}`}><span className="dib"><svg viewBox="0 0 120 150" aria-hidden="true"><path d="M60 2L34 24M60 2L86 24" stroke="var(--mueble)" strokeWidth="3" /><rect x="6" y="22" width="108" height="122" rx="6" fill="var(--mueble)" /><rect x="15" y="31" width="90" height="104" rx="2" fill="#fffdf6" /><circle cx="60" cy="66" r="22" fill="var(--yo-obj)" opacity=".16" /><path d="M60 80C46 71 44 62 49 57C53 53 58 56 60 61C62 56 67 53 71 57C76 62 74 71 60 80Z" fill="var(--yo-obj)" /><text x="60" y="117" textAnchor="middle" fontSize="25" fill="#2b2147">{tipo ?? "¿?"}</text></svg></span><span className="letrero">Quién eres</span></button>
      <div className="g-mueble"><svg viewBox="220 306 164 202" aria-hidden="true">{MUEBLE}</svg>{O.tele}</div>
      <svg className="planta-a" viewBox="0 0 120 190" aria-hidden="true"><path d="M60 140C58 100 60 70 58 40M60 140C50 110 30 96 22 78M60 140C72 112 92 100 98 84" stroke="#2f7d55" strokeWidth="5" fill="none" strokeLinecap="round" /><path d="M58 48C34 44 30 18 48 4C68 14 76 36 58 48ZM24 84C2 84 -6 62 4 46C24 48 34 66 24 84ZM96 90C84 74 92 54 112 50C124 66 116 86 96 90ZM52 92C36 86 34 70 44 60C58 66 62 82 52 92ZM66 84C62 70 70 58 84 56C90 70 82 82 66 84Z" fill="#3f9a6b" /><path d="M34 138H86L79 184H41Z" fill="#ef7b52" /><path d="M30 130H90V144H30Z" fill="#f4946f" /></svg>
      {O.bolsa}{O.hijo}
    </main>
  );
  return (
    <main className={`pagina yo ${c.noche ? "de-noche" : ""}`}>
      <div className="mi-cuarto"><div className="escena-c">
        <svg className="fondo-c" viewBox="0 0 390 640" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <defs><pattern id="tapiz" width="44" height="44" patternUnits="userSpaceOnUse">{yo.esLuis ? <path d="M22 0V44" stroke="var(--pared-2)" strokeWidth="11" /> : <g fill="var(--pared-2)"><circle cx="11" cy="11" r="3.400" /><circle cx="33" cy="33" r="3.400" /></g>}</pattern></defs>
          <rect y="-90" width="390" height="730" fill="var(--pared)" /><rect y="-88" width="390" height="588" fill="url(#tapiz)" /><path d="M0 478H390V492H0Z" fill="var(--zoclo)" /><path d="M0 492H390V640H0Z" fill="var(--piso)" /><path d="M0 527H390M0 570H390M64 492V527M210 492V527M330 492V527M128 527V570M282 527V570M46 570V640M196 570V640M344 570V640" stroke="var(--piso-2)" strokeWidth="2.500" />
          <ellipse cx="256" cy="592" rx="120" ry="33" fill="var(--tapete)" /><ellipse cx="256" cy="592" rx="98" ry="25" fill="none" stroke="var(--tapete-2)" strokeWidth="4" strokeDasharray="2 12" strokeLinecap="round" />
          <path d="M-6 92Q48 128 100 100T206 98T312 102T398 88" fill="none" stroke="var(--zoclo)" strokeWidth="2.200" />{[[22, 105], [58, 111], [96, 102], [134, 97], [172, 102], [210, 98], [248, 96], [288, 103], [326, 101], [364, 95]].map(([x, y], i) => <g key={i} className="foquito" style={{ animationDelay: `${i * -.37}s` }}><path d={`M${x} ${y}V${y + 4}`} stroke="var(--zoclo)" strokeWidth="3" /><circle cx={x} cy={y + 9} r="5" fill={["#ffc555", "#ff8fb4", "#8fd8b8", "#8cc4ff", "#c3a6f0"][i % 5]} /></g>)}
          {ESCRITORIO}
          {MUEBLE}
          <g transform="translate(0 25)">{REPISA}</g>
          {LAMPARA}
        </svg>
        <header><h1>Tu cuarto</h1><button type="button" className="redondo" onClick={() => ir("ajustes")} aria-label="Ajustes"><Settings2 /></button></header>

        {O.ventana}{O.espejo}{O.luna}{O.frasco}{O.libreta}{O.tele}{O.bolsa}{O.hijo}
      </div></div>
      <div className="lista bajo-cuarto">
        <button type="button" className="fila" onClick={() => ir("plan")}><span className="medio"><b>Mi 2027</b><small>Tus metas, lo de hoy y tu tablero de sueños</small></span><ChevronRight /></button>
        <button type="button" className="fila" onClick={() => ir("personalidad")}><span className="medio"><b>Quién eres</b><small>{quien}</small></span><ChevronRight /></button>
        <button type="button" className="fila" onClick={() => ir("ajustes")}><span className="medio"><b>Ajustes</b><small>Avisos, sonidos, día o noche y tu cuenta</small></span><ChevronRight /></button>
      </div>
    </main>
  );
}
/** La ventana deja ver el cielo de ahorita, con la luna como está hoy */
function Ventana({ c }: { c: ReturnType<typeof cieloDe> }) {
  return <svg viewBox="0 0 150 176" aria-hidden="true"><defs><linearGradient id="cielo-v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c.p.c1} /><stop offset=".6" stopColor={c.p.c2} /><stop offset="1" stopColor={c.p.c3} /></linearGradient></defs>
    <rect x="17" y="16" width="116" height="142" rx="8" fill="var(--mueble)" /><rect x="25" y="24" width="100" height="126" rx="3" fill="url(#cielo-v)" />{c.p.estrellas > .1 && <path d="M40 40v.1M108 52v.1M52 92v.1M112 98v.1M36 116v.1M98 34v.1" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity={c.p.estrellas} />}
    <g transform="translate(76 66)" opacity={c.noche ? 1 : .82}><circle r="22" fill="#ffffff" opacity=".16" /><g transform="rotate(-28)"><path d={formaLuna(c.luna.fase, Math.max(.16, c.luna.luz))} transform="scale(20)" fill={c.noche ? "#fff3cf" : "#ffffff"} /></g></g>
    <path d="M25 128L52 104L68 120L92 98L125 130V147Q125 150 122 150H28Q25 150 25 147Z" fill={c.p.monte} /><path d="M75 24V150M25 88H125" stroke="var(--mueble)" strokeWidth="5" /><path d="M8 10H142" stroke="var(--lampara)" strokeWidth="6" strokeLinecap="round" />
    <path className="cortina" d="M12 12H46C46 60 40 96 18 132C12 128 10 124 10 118Z" fill="var(--cortina)" /><path className="cortina der" d="M138 12H104C104 60 110 96 132 132C138 128 140 124 140 118Z" fill="var(--cortina)" /><rect x="8" y="154" width="134" height="11" rx="4" fill="var(--mueble)" />
    <g transform="translate(104 154)"><path d="M-10 0L-7 -15H9L12 0Z" fill="#ef7b52" /><path d="M1 -15V-34M1 -22C-9 -22 -9 -32 -8 -34M1 -26C10 -26 11 -34 10 -37" stroke="#2f9e6e" strokeWidth="6.500" strokeLinecap="round" fill="none" /></g></svg>;
}
