/* El cuarto de un hijito: arriba él en su lugar, abajo todo lo que se puede hacer con él */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Bath, Check, Gamepad2, Gift, Heart, House, Lock, Map as Mapa, Moon, NotebookPen, Pencil, Shirt, Sun, Utensils } from "lucide-react";
import { cambiar, nada } from "@/nube";
import { useYo } from "@/nube/sesion";
import { Quien } from "@/piezas/comunes";
import { Hoja, Seguro } from "@/piezas/Hoja";
import { avisar, intentar } from "@/piezas/avisos";
import { chispasEn, fiesta } from "@/piezas/chispas";
import { useLinea } from "@/hoy/doradas";
import { cieloDe } from "@/cielo/astro";
import { alguno, revolver } from "@/util/azar";
import { cuando, difDias, fechaLarga } from "@/util/fechas";
import { esPC } from "@/util/pc";
import { suena } from "@/util/suena";
import { toque } from "@/util/toque";
import { COLORES, COMIDAS, ESPECIES, esBebe } from "./hijito";
import { ROPA, ZONAS } from "./ropa";
import { ESCENAS, Escena } from "./Cuartos";
import { ACOMPANANTE, aLugar, apapachar, banar, caracterDe, comoAnda, comoEsta, cumpleMes, darDeComer, decorar, duerme, esNoche, favorita, fuera, guardar, jugo, luz, MAL, nivelDe, noLeGusta, platica, podarDiario, recibir, salir, useAcompanante, useDiario, urge, useGuardado, vestir, yaSabe, type Falta, type Hijo, type Nota } from "./cuidar";
import { Comida, Mascota, type Modo } from "./Mascota";
import { escogerTesoro, SALIDAS, Tesoro, TESOROS } from "./tesoros";
import { contarle, descontar } from "@/avisos/cartero";

type Que = "comer" | "vestir" | "cuarto" | "paseo" | "cosas" | "jugar" | null;
const prendaN = (k: string) => ROPA[k]?.n.toLowerCase() ?? "ropa", comidaN = (k: string) => COMIDAS.find(c => c[0] === k)?.[1].toLowerCase() ?? "algo rico";
export function Cuarto({ h, cerca, jugar }: { h: Hijo; cerca: boolean; jugar: (cual: "atrapa" | "cajitas") => void }) {
  const [ahora, setAhora] = useState(Date.now()), c = comoEsta(h, ahora), noche = esNoche(ahora), va = fuera(h, ahora), llego = !!h.paseo && !va, dormido = duerme(h, ahora) && !h.paseo, oscuro = noche || h.luz === false;
  const [modo, setModo] = useState<Modo | null>(null), [dice, setDice] = useState(""), [cor, setCor] = useState(0), [x, setX] = useState(0), [edita, setEdita] = useState(false), [que, setQue] = useState<Que>(null), [bano, setBano] = useState(false), cara = useRef<HTMLButtonElement>(null), r = useRef(0), pelota = useRef<HTMLElement>(null), timbres = useRef<number[]>([]);
  const acomp = useAcompanante()?.id === h.id, cielo = cieloDe(new Date(ahora)).p, niv = nivelDe(h.carino);
  useEffect(() => { const t = setInterval(() => setAhora(Date.now()), va ? 5e3 : 30e3); return () => clearInterval(t); }, [va]);
  useEffect(() => () => { clearTimeout(r.current); timbres.current.forEach(clearTimeout); }, []);
  const luego = (f: () => void, ms: number) => { timbres.current.push(window.setTimeout(f, ms)); }, hacer = (m: Modo, t: string, ms: number) => { clearTimeout(r.current); setModo(m); setDice(t); r.current = window.setTimeout(() => { setModo(null); setDice(""); }, ms); };
  /* Cada tanto dice algo solito */
  useEffect(() => { if (!cerca || va || dormido || bano) return; const f = () => { if (!document.hidden) { setDice(d => d || platica(h)); setTimeout(() => setDice(""), 3200); } }, a = setTimeout(f, 1800), b = setInterval(f, 17e3); return () => { clearTimeout(a); clearInterval(b); }; }, [cerca, va, dormido, bano, h.id]); // eslint-disable-line
  /* Lo que se ganó al subir de nivel se celebra una vez en cada aparato */
  const visto = useGuardado("nadiapp-nivel-" + h.id);
  const nuevos = (de: number) => [...Object.values(ROPA), ...Object.values(ESCENAS)].filter(p => p.nivel > de && p.nivel <= niv.n && p.nivel > 1).map(p => p.n), [sube, setSube] = useState<string[] | null>(null);
  useEffect(() => { if (!cerca || Number(visto ?? 0) >= niv.n) return; const t = setTimeout(() => { const l = nuevos(Number(visto ?? 0)); guardar("nadiapp-nivel-" + h.id, String(niv.n)); if (niv.n > 1) { setSube(l); fiesta(6); suena("fiesta"); } }, 900); return () => clearTimeout(t); }, [cerca, niv.n, visto]); // eslint-disable-line

  function comer(e: string) {
    const f = e === favorita(h), no = e === noLeGusta(h); toque(9); suena("come"); luego(() => suena("come"), 640); hacer("come", "Ñam, ñam…", 1500); intentar(darDeComer(h, e));
    luego(() => { setCor(v => v + 1); hacer("feliz", f ? "¡ES MI FAVORITA!" : no ? "Mmm… bueno, porque eres tú" : alguno(["¡Qué rico!", "¡Otra, otra!", "¡Gracias!"]), f ? 2400 : 1600); suena("marcianito"); if (f) { chispasEn(cara.current, { cuantas: 30 }); suena("listo"); if (!yaSabe(h)) avisar(`Descubriste su favorita: ${comidaN(e)}`); } }, 1500);
  }
  function mimo() { if (llego) return abrirRegalo(); toque([6, 40, 6]); suena("corazon"); setCor(v => v + 1); chispasEn(cara.current, { cuantas: 9, fuerza: .8 }); hacer("feliz", dormido ? alguno(["¿Eh? ¡Hola!", "¿Ya es de día?"]) : alguno(["Prrr…", "¡Más apapachos!", "Te quiero", "Ay, qué rico"]), 1400); intentar(apapachar(h)); }
  function bola() {
    setQue(null); const k = esPC() ? 1.7 : 1, mv = (x: number, y: number, g: number) => `translate(${x * k}rem, ${y * k}rem) rotate(${g}deg)`; // en la computadora el cuarto es más grande
    toque(8); suena("salto"); [780, 1430, 2080].forEach(t => luego(() => suena("pof"), t)); clearTimeout(r.current); setDice(""); pelota.current?.animate([{ transform: "none" }, { transform: mv(-7, -7, -200), offset: .3 }, { transform: mv(-12.5, 0, -420), offset: .55 }, { transform: mv(-6, -4, -200), offset: .8 }, { transform: "none" }], { duration: 2600, easing: "ease-in-out" });
    setModo("camina"); setX(-74 * k); luego(() => setX(46 * k), 1300); luego(() => { setX(0); setCor(v => v + 1); hacer("feliz", "¡Otra vez!", 1400); }, 2300); intentar(jugo(h));
  }
  function apagador() { const si = h.luz === false || (noche && dormido); toque(8); suena(si ? "prende" : "apaga"); setQue(null); intentar(luz(h, si)); if (si) hacer("feliz", alguno(["¡Buenos días!", "Dormí riquísimo"]), 1600); else { setDice(alguno(["Buenas noches…", "Uaaah… hasta mañana"])); r.current = window.setTimeout(() => setDice(""), 1800); } }
  function abrirRegalo() { const t = h.paseo!.trae; suena("sobre"); toque([10, 40, 20]); intentar(recibir(h)); setTraje(t); fiesta(5); }
  const [traje, setTraje] = useState(""), abre = (q: Que) => { toque(6); setBano(false); setQue(v => (v === q ? null : q)); };
  /* Al abrir algo, se acomoda para que se vea completo */
  const datosRef = useRef<HTMLDivElement>(null);
  useEffect(() => { if (!que) return; const t = setTimeout(() => { const d = datosRef.current, p = d?.querySelector<HTMLElement>(".panel-h"); if (d && p) d.scrollTo({ top: Math.max(0, Math.min(p.offsetTop - 12, p.offsetTop + p.offsetHeight - d.clientHeight + parseFloat(getComputedStyle(d).paddingBottom))), behavior: "smooth" }); }, 260); return () => clearTimeout(t); }, [que]);
  const Boton = ({ n, icono, f, si, hacer: hz }: { n: string; icono: ReactNode; f?: Falta; si?: boolean; hacer: () => void }) => <button type="button" className="b-cuida" aria-pressed={si} disabled={va || llego} onClick={hz} data-falta={(f && !dormido && c[f] < MAL[f]) || undefined}><span>{f && <svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="28.500" /><circle cx="32" cy="32" r="28.500" pathLength="100" strokeDasharray={`${Math.max(2, c[f] * 100)} 100`} /></svg>}{icono}</span>{n}{f && <em className="solo-lector">{Math.round(c[f] * 100)}%</em>}</button>;

  return (
    <section className="cuarto" aria-label={h.nombre}>
      <div className="escena-h" data-noche={(oscuro && h.escena !== "espacio") || undefined} data-luz={h.luz === false ? "no" : undefined}>
        <Escena que={h.escena} id={h.id} color={h.color} c={cielo} noche={noche} />
        {va ? <div className="anda-fuera"><span className="letrero-h"><b>Fui {aLugar(h.paseo!.lugar)}</b><small>Vuelvo {vuelve(h.paseo!.hasta)}</small></span></div>
          : <><button ref={cara} type="button" className="el-hijo" onClick={mimo} style={{ transform: `translateX(calc(-50% + ${x}px))` }} aria-label={llego ? `${h.nombre} ya llegó: abre su regalo` : `Apapachar a ${h.nombre}`}>{cerca && <Mascota h={h} modo={modo ?? (dormido ? "duerme" : llego ? "feliz" : "quieto")} hambre={!!urge(h, ahora)} sucio={c.limpio < MAL.limpio} corazones={cor} />}{llego && <i className="regalito"><svg viewBox="0 0 48 48" aria-hidden="true"><rect x="6" y="19" width="36" height="24" rx="4" fill="#e8364f" /><rect x="4" y="13" width="40" height="10" rx="3" fill="#ff6f85" /><path d="M20 13H28V43H20Z" fill="#ffcf4a" /><path d="M24 13C14 14 10 4 17 4C22 4 24 10 24 13C24 10 26 4 31 4C38 4 34 14 24 13Z" fill="none" stroke="#ffcf4a" strokeWidth="3.500" /></svg></i>}{(dice || llego) && <span className="globito">{llego ? "¡Te traje algo!" : dice}</span>}</button>
            {!bano && !dormido && !llego && <button type="button" className="pelota" onClick={bola} aria-label="Jugar a la pelota"><i ref={pelota as any}><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="#ffcf4a" /><path d="M4 12C14 18 26 18 36 12M4 28C14 22 26 22 36 28" stroke="#ef7b52" strokeWidth="4" fill="none" /></svg></i></button>}</>}
        {bano && <Bano listo={() => { setBano(false); setCor(v => v + 1); hacer("feliz", alguno(["¡Rechinando de limpio!", "¡Huelo a burbuja!"]), 2200); suena("listo"); chispasEn(cara.current, { cuantas: 22, formas: ["estrella", "corazon"], colores: ["#fff", "#8fd8ff", "#ffe08a"] }); intentar(banar(h)); }} />}
      </div>
      <div ref={datosRef} className="datos-h">
        <div className="nombre-h"><div><h1>{h.nombre}</h1><p>{comoAnda(h, ahora)}{cumpleMes(h, ahora) ? `. Hoy cumple ${cumpleMes(h, ahora)} ${cumpleMes(h, ahora) === 1 ? "mes" : "meses"} con ustedes` : ""}</p></div><button type="button" className="redondo" onClick={() => setEdita(true)} aria-label={`Cambiar a ${h.nombre}`}><Pencil /></button></div>
        <div className="su-nivel"><Heart fill="currentColor" /><b>Nivel {niv.n}</b><i style={{ ["--p" as any]: niv.p }} /><small>{niv.faltan} para el {niv.n + 1}</small></div>
        <div className="cuida-fila"><Boton n="Comer" f="panza" icono={<Utensils />} si={que === "comer"} hacer={() => abre("comer")} /><Boton n="Bañar" f="limpio" icono={<Bath />} si={bano} hacer={() => { toque(6); setQue(null); setBano(b => !b); if (!bano) suena("agua"); }} /><Boton n={dormido ? "Despertar" : "Dormir"} f="energia" icono={dormido ? <Sun /> : <Moon />} hacer={apagador} /><Boton n="Jugar" f="animo" icono={<Gamepad2 />} si={que === "jugar"} hacer={() => abre("jugar")} /></div>
        <div className="cuida-fila chica"><Boton n="Vestir" icono={<Shirt />} si={que === "vestir"} hacer={() => abre("vestir")} /><Boton n="Su lugar" icono={<House />} si={que === "cuarto"} hacer={() => abre("cuarto")} /><Boton n="De paseo" icono={<Mapa />} si={que === "paseo"} hacer={() => abre("paseo")} /><Boton n="Sus cosas" icono={<Gift />} si={que === "cosas"} hacer={() => abre("cosas")} /></div>
        <AnimatePresence mode="wait" initial={false}>
          {que && !va && !llego && <motion.div key={que} className="panel-h" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: .18 }}>
            {que === "comer" && <><div className="comidas">{COMIDAS.map(([e, n]) => <button key={e} type="button" data-mudo disabled={modo === "come"} onClick={() => comer(e)} className={yaSabe(h) && e === favorita(h) ? "fav" : ""}><Comida e={e} /><span>{n}</span></button>)}</div><p className="chico tenue centro">{yaSabe(h) ? `Su favorita es: ${comidaN(favorita(h))}.` : "Tiene una comida favorita. ¿Cuál será?"} {h.comidaAt ? `Comió ${cuando(h.comidaAt)}${h.comidaPor ? ` con ${h.comidaPor}` : ""}.` : ""}</p></>}
            {que === "jugar" && <div className="juegos-h"><button type="button" onClick={bola}><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="#ffcf4a" /><path d="M4 12C14 18 26 18 36 12M4 28C14 22 26 22 36 28" stroke="#ef7b52" strokeWidth="4" fill="none" /></svg><b>Pelota</b><small>Aquí mismo</small></button><button type="button" onClick={() => jugar("atrapa")}><Comida e="🍓" /><b>Atrapa la comida</b><small>40 segundos</small></button><button type="button" onClick={() => jugar("cajitas")}><Cajita /><b>¿Dónde quedó?</b><small>No le pierdas la vista</small></button></div>}
            {que === "vestir" && ZONAS.map(([z, n]) => <div key={z} className="ropero"><h3>{n}</h3><div>{[["", null] as const, ...Object.entries(ROPA).filter(([, p]) => p.z === z)].map(([k, p]) => { const cerrado = !!p && p.nivel > niv.n, puesta = (h.ropa?.[z] ?? "") === k; return <button key={k || "nada"} type="button" role="radio" aria-checked={puesta} className={cerrado ? "cerrado" : ""} onClick={() => { if (cerrado) return avisar(`Se gana en el nivel ${p!.nivel}`); toque(6); suena("elige"); intentar(vestir(h, z, k)); hacer("feliz", k ? alguno(["¿Qué tal me veo?", "¡Guapísimo!", "Me encanta"]) : "Al natural", 1400); }} aria-label={p ? `${p.n}${cerrado ? `, se gana en el nivel ${p.nivel}` : ""}` : "Sin nada"}>{p ? <svg viewBox={CORTE[z]} aria-hidden="true" dangerouslySetInnerHTML={{ __html: (p.atras ?? "") + (p.bajo ?? "") + p.sobre }} /> : <em>Nada</em>}{cerrado ? <i><Lock />{p!.nivel}</i> : puesta && k && <i><Check /></i>}</button>; })}</div></div>)}
            {que === "cuarto" && <div className="lugares-h">{Object.entries(ESCENAS).map(([k, e]) => { const cerrado = e.nivel > niv.n, si = (h.escena ?? "cuarto") === k; return <button key={k} type="button" role="radio" aria-checked={si} className={cerrado ? "cerrado" : ""} onClick={() => { if (cerrado) return avisar(`Se gana en el nivel ${e.nivel}`); toque(6); suena("pagina"); intentar(decorar(h, k)); }}><span><Escena que={k} id={h.id + k} color={h.color} c={cielo} noche={noche} /></span><b>{e.n}</b>{cerrado ? <small><Lock />Nivel {e.nivel}</small> : si ? <small>Aquí vive</small> : null}</button>; })}</div>}
            {que === "paseo" && <Pasear h={h} listo={() => { setQue(null); }} />}
            {que === "cosas" && <Cosas h={h} />}
          </motion.div>}
        </AnimatePresence>
        {acomp ? <p className="acomp"><Check />Es quien te acompaña por la app</p> : !va && <button type="button" className="boton suave ancho" onClick={() => { guardar(ACOMPANANTE, h.id); avisar(`${h.nombre} te va a acompañar`); }}>Que me acompañe por la app</button>}
      </div>
      <Hoja abierta={edita} cerrar={() => setEdita(false)} titulo={`Cambiar a ${h.nombre}`}><Editar h={h} listo={() => setEdita(false)} /></Hoja>
      <Hoja abierta={!!sube} cerrar={() => setSube(null)} titulo={`¡${h.nombre} es nivel ${niv.n}!`}><div className="sube-nivel"><div className="muestra"><Mascota h={h} modo="feliz" /></div><p>{sube?.length ? "De tanto cariño se ganó:" : "De tanto cariño. Síganle, que hay más sorpresas."}</p>{!!sube?.length && <div className="fichas">{sube.slice(-10).map(x => <span key={x} className="ficha">{x}</span>)}{sube.length > 10 && <span className="ficha">y {sube.length - 10} más</span>}</div>}<button type="button" className="boton ancho" onClick={() => { setSube(null); setTimeout(() => setQue("vestir"), 350); }}>{sube?.length ? "Probárselo" : "Seguir"}</button></div></Hoja>
      <Hoja abierta={!!traje} cerrar={() => setTraje("")} titulo="Te trajo esto"><div className="sube-nivel"><motion.span className="gran-tesoro" initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", damping: 9, delay: .15 }}>{traje && <Tesoro id={traje} />}</motion.span><h3>{TESOROS[traje]?.[0]}</h3><p>Queda guardado en sus cosas. Lleva {Object.keys(h.tesoros ?? {}).length} de {Object.keys(TESOROS).length} tesoros.</p><button type="button" className="boton ancho" onClick={() => setTraje("")}>¡Gracias, {h.nombre}!</button></div></Hoja>
    </section>
  );
}
const CORTE = { cabeza: "3 -10 60 38", cara: "9 20 46 30", cuello: "4 36 56 32" };
const vuelve = (t: number) => { const m = Math.max(1, Math.ceil((t - Date.now()) / 60e3)); return m < 60 ? `en ${m} min` : `a las ${new Date(t).toLocaleTimeString("es-MX", { hour: "numeric", minute: "2-digit" })}`; };
const Cajita = () => <svg viewBox="0 0 48 48" aria-hidden="true"><path d="M6 18L24 26L42 18V36L24 45L6 36Z" fill="#d9a05c" /><path d="M24 26V45L42 36V18Z" fill="#b97f3f" /><path d="M6 18L24 10L42 18L24 26Z" fill="#7a4d22" /><path d="M6 18L-1 24L17 32L24 26ZM42 18L49 24L31 32L24 26Z" fill="#edbd80" /></svg>;

/** Se talla con el dedo hasta que hay espuma por todos lados, y luego se enjuaga */
function Bano({ listo }: { listo: () => void }) {
  const caja = useRef<HTMLDivElement>(null), n = useRef(0), [p, setP] = useState(0), [agua, setAgua] = useState(false), ult = useRef({ x: 0, y: 0, t: 0 }), META = 34;
  function burbuja(x: number, y: number) {
    if (agua) return; const e = document.createElement("i"), t = 26 + Math.random() * 34; e.className = "espuma"; e.style.cssText = `left:${x - t / 2}px;top:${y - t / 2}px;width:${t}px;height:${t}px`; caja.current!.append(e); n.current++; if (n.current % 5 === 0) { suena("agua"); toque(4); }
    setP(Math.min(1, n.current / META)); if (n.current >= META) { setAgua(true); suena("agua"); setTimeout(() => suena("agua"), 450); setTimeout(listo, 1500); }
  }
  const talla = (ev: { clientX: number; clientY: number }) => { const b = caja.current!.getBoundingClientRect(), x = ev.clientX - b.left, y = ev.clientY - b.top, u = ult.current; if (Math.hypot(x - u.x, y - u.y) < 13 || Date.now() - u.t < 28) return; const w = b.width / 2, sobre = Math.abs(x - w) < Math.min(150, b.width * .3) && y > b.height * .32; if (!sobre) return; ult.current = { x, y, t: Date.now() }; burbuja(x + (Math.random() - .5) * 14, y + (Math.random() - .5) * 14); };
  return <div ref={caja} className="bano" data-agua={agua || undefined} role="button" tabIndex={0} aria-label="Tállalo con el dedo" onPointerDown={talla} onPointerMove={talla} onKeyDown={e => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); const b = caja.current!.getBoundingClientRect(); for (let i = 0; i < 3; i++) burbuja(b.width / 2 + (Math.random() - .5) * 130, b.height * (.5 + Math.random() * .38)); } }}><span className="bano-dice">{agua ? "A enjuagar…" : p < .5 ? "Tállalo con el dedo" : "¡Ya casi!"}<u style={{ ["--p" as any]: p }} /></span>{agua && Array.from({ length: 26 }, (_, i) => <b key={i} style={{ left: `${22 + (i * 37) % 57}%`, animationDelay: `${(i * 53) % 700}ms` }} />)}</div>;
}
/** A dónde lo mandan: lugares de su propio mapa */
function Pasear({ h, listo }: { h: Hijo; listo: () => void }) {
  const { puntos } = useLinea(), [cual, setCual] = useState(1), [todos] = useState(() => revolver([...new Set(puntos.map(p => p.lugar?.nombre?.split(",")[0]).filter(Boolean) as string[])]).slice(0, 5)), l = [...todos, "la tiendita", "la Luna"].slice(0, 6), [a, setA] = useState(l[0]);
  return <div className="pasear"><p className="tenue">Se va con su mochila y regresa con un tesoro. Mientras más tarda, más raro.</p><div className="fichas">{l.map(x => <button key={x} type="button" className="ficha" aria-pressed={a === x} onClick={() => setA(x)}>{x}</button>)}</div><div className="tiempos">{SALIDAS.map((s, i) => <button key={s.n} type="button" aria-pressed={cual === i} onClick={() => setCual(i)}><b>{s.n}</b><small>{s.dice}</small></button>)}</div><button type="button" className="boton ancho" onClick={() => { suena("salto"); intentar(salir(h, a, SALIDAS[cual].horas, escogerTesoro(cual, h.tesoros)).then(() => true)).then(r => { if (r) { contarle("regreso", { nombre: h.nombre, id: h.id }, { cuando: Date.now() + SALIDAS[cual].horas * 36e5, clave: "paseo:" + h.id, dos: true }); avisar(`${h.nombre} se fue ${aLugar(a)}`); } }); listo(); }}>Que se vaya {aLugar(a)}</button></div>;
}
const DICE: Record<Nota["q"], (x: string) => string> = { come: x => `le dio ${comidaN(x)}`, favorita: x => `descubrió su favorita: ${comidaN(x)}`, bano: () => "lo bañó", duerme: () => "le apagó la luz", despierta: () => "lo despertó", juega: () => "jugó con él", viste: x => `le puso ${prendaN(x)}`, sale: x => `lo mandó de paseo ${aLugar(x)}`, llega: x => `lo recibió. Trajo: ${TESOROS[x]?.[0].toLowerCase() ?? "algo"}`, nace: () => "lo vio nacer", cuarto: x => `lo mudó a: ${ESCENAS[x]?.n.toLowerCase() ?? "otro lugar"}` };
function Cosas({ h }: { h: Hijo }) {
  const d = useDiario(h.id), t = h.tesoros ?? {}, ni = h.cuidados?.Nadia ?? 0, lu = h.cuidados?.Luis ?? 0, [mas, setMas] = useState(6); useEffect(() => podarDiario(h.id, d), [d.length]); // eslint-disable-line
  const k = caracterDe(h);
  return <div className="cosas-h">
    <p className="como-es"><span>{k.n}</span><span>{esBebe(h) ? "Recién nacido" : ESPECIES[h.especie ?? "lunito"]}</span>{h.creadoAt && <span>{difDias(new Date(h.creadoAt), new Date())} días con ustedes</span>}</p>
    {ni + lu > 0 && <div className="quien-cuida"><h3>Quién lo consiente más</h3><div><u className="nadia" style={{ flexGrow: Math.max(ni, .001) }} /><u className="luis" style={{ flexGrow: Math.max(lu, .001) }} /></div><p><span><Quien n="Nadia" tam="1.500rem" />{ni}</span><span>{lu}<Quien n="Luis" tam="1.500rem" /></span></p></div>}
    <h3>Tesoros de sus paseos</h3><div className="tesoros">{Object.keys(TESOROS).map(x => <span key={x} className={t[x] ? "" : "falta"} title={t[x] ? TESOROS[x][0] : "Todavía no lo encuentra"}>{t[x] ? <Tesoro id={x} /> : <b>?</b>}{t[x] > 1 && <i>{t[x]}</i>}{t[x] ? <small>{TESOROS[x][0]}</small> : null}</span>)}</div>
    <h3><NotebookPen />Su diario</h3>{d.length ? <ul className="diario-h">{d.slice(0, mas).map(x => <li key={x.t}><Quien n={x.de} tam="1.600rem" /><span>{x.de} {DICE[x.q]?.(x.x ?? "")}<small>{cuando(x.t)}</small></span></li>)}</ul> : <p className="chico tenue">Aquí se apunta quién lo cuida y qué hacen juntos.</p>}{d.length > mas && <button type="button" className="boton suave ancho chiquito" onClick={() => setMas(m => m + 14)}>Ver más</button>}
    <p className="chico tenue centro">{h.creadoAt ? `Llegó el ${fechaLarga(new Date(h.creadoAt), true)}${h.creadoPor ? `, lo adoptó ${h.creadoPor}` : ""}.` : ""}</p>
  </div>;
}

export function Elegir({ v, cambiar: c }: { v: { color: string; especie: string }; cambiar: (x: { color: string; especie: string }) => void }) {
  return <><div className="especies" role="radiogroup" aria-label="Qué es">{Object.entries(ESPECIES).map(([k, n]) => <button key={k} type="button" role="radio" aria-checked={v.especie === k} onClick={() => c({ ...v, especie: k })}><i><Mascota color={v.color} especie={k} /></i>{n}</button>)}</div>
    <div className="colores-h" role="radiogroup" aria-label="Color">{Object.entries(COLORES).map(([k, x]) => <button key={k} type="button" role="radio" aria-checked={v.color === k} aria-label={x.nombre} style={{ ["--c" as any]: x.c }} onClick={() => { c({ ...v, color: k }); toque(5); }} />)}</div></>;
}
function Editar({ h, listo }: { h: Hijo; listo: () => void }) {
  const yo = useYo(), [v, setV] = useState({ color: h.color, especie: h.especie ?? "lunito" }), [n, setN] = useState(h.nombre), [seg, setSeg] = useState(false);
  return <div className="editar-h"><div className="muestra"><Mascota h={h} color={v.color} especie={v.especie} modo="feliz" /></div><Elegir v={v} cambiar={setV} /><input className="caja" value={n} maxLength={20} onChange={e => setN(e.target.value)} aria-label="Nombre" /><button type="button" className="boton ancho" disabled={!n.trim()} onClick={() => { intentar(cambiar(`hijitos/${h.id}`, { ...v, nombre: n.trim().slice(0, 20) }), "Listo"); listo(); }}>Guardar</button>
    {h.paseo && fuera(h) && <button type="button" className="boton suave ancho" onClick={() => setSeg(true)}>Que se regrese ya</button>}
    <Seguro abierta={seg} cerrar={() => setSeg(false)} titulo={`¿Que ${h.nombre} regrese ya?`} texto="Vuelve sin tesoro." si="Sí, que vuelva" hacer={() => { descontar("paseo:" + h.id); intentar(cambiar(`hijitos/${h.id}`, { paseo: nada() }), `${h.nombre} ya está en casa, ${yo.nombre}`); listo(); }} /></div>;
}

