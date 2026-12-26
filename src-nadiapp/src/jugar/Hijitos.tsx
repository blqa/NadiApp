import { useEffect, useRef, useState } from "react";
import { Check, Gamepad2, Heart, Pencil, Plus } from "lucide-react";
import { agregar, cambiar, mas } from "@/nube";
import { useYo } from "@/nube/sesion";
import { Cabeza, Cargando } from "@/piezas/comunes";
import { Hoja } from "@/piezas/Hoja";
import { avisar, intentar } from "@/piezas/avisos";
import { chispasEn, fiesta } from "@/piezas/chispas";
import { alguno } from "@/util/azar";
import { cuando, fechaLarga } from "@/util/fechas";
import { toque } from "@/util/toque";
import { suena } from "@/util/suena";
import { esPC } from "@/util/pc";
import { cieloDe } from "@/cielo/astro";
import { COLORES, COMIDAS, ESPECIES, pancita } from "./hijito";
import { ACOMPANANTE, apapachar, darDeComer, estadoPanza, guardar, useAcompanante, useHijitos, type Hijo } from "./cuidar";
import { Comida, Mascota, type Modo } from "./Mascota";
import { Atrapa } from "./Atrapa";
import "./cuidar.css";
import "./hijitos.css";

const TOPE = 4;
const CUARTO: Record<string, [string, string, string]> = { lila: ["#ddd0f8", "#b79be0", "#8b6fd6"], rosa: ["#fbd3e2", "#e8a0bf", "#d0608e"], menta: ["#c9efe0", "#8fd0b6", "#3fa381"], cielo: ["#cfe5fb", "#97c2ec", "#4b8fd6"], durazno: ["#ffdcc6", "#f0ab82", "#d97845"], limon: ["#fbf0bb", "#dcc566", "#b0952a"] };

export default function Hijitos({ partes }: { partes: string[] }) {
  const { valor: l, cargando } = useHijitos(), tira = useRef<HTMLDivElement>(null), [i, setI] = useState(0), [juega, setJuega] = useState<Hijo | null>(null), listo = !!l?.length;
  useEffect(() => { if (!listo) return; const k = partes[0] === "atrapa" ? 0 : Math.max(0, l!.findIndex(h => h.id === partes[0])); tira.current?.scrollTo({ left: k * tira.current.clientWidth }); if (partes[0] === "atrapa") setJuega(l![0]); }, [listo, partes[0]]); // eslint-disable-line
  if (cargando) return <main className="pagina"><Cabeza casa="jugar" /><Cargando /></main>;
  const ve = (k: number) => tira.current?.scrollTo({ left: k * tira.current.clientWidth, behavior: "smooth" });
  return (
    <main className="hijitos">
      <div className="arriba-h"><Cabeza casa="jugar" centro={<div className="caritas" role="tablist">{l!.map((h, k) => <button key={h.id} type="button" role="tab" aria-selected={i === k} aria-label={h.nombre} onClick={() => ve(k)} style={{ ["--c" as any]: COLORES[h.color]?.c }}><Mascota color={h.color} especie={h.especie ?? "lunito"} /></button>)}{l!.length < TOPE && <button type="button" role="tab" aria-selected={i === l!.length} aria-label="Adoptar" className="otro-h" onClick={() => ve(l!.length)}><Plus /></button>}</div>} /></div>
      <div ref={tira} className="tira-h" onScroll={e => setI(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
        {l!.map((h, k) => <Cuarto key={h.id} h={h} cerca={Math.abs(i - k) < 2} jugar={() => setJuega(h)} />)}
        {l!.length < TOPE && <Adoptar primero={!l!.length} listo={() => setTimeout(() => ve(l!.length), 300)} />}
      </div>
      {juega && <Atrapa h={juega} cerrar={() => setJuega(null)} />}
    </main>
  );
}

function Cuarto({ h, cerca, jugar }: { h: Hijo; cerca: boolean; jugar: () => void }) {
  const [ahora, setAhora] = useState(Date.now()), hora = new Date(ahora).getHours(), p = pancita(h.comidaAt, ahora), noche = hora >= 21 || hora < 7, duerme = noche && ahora - (h.mimoAt || 0) > 10 * 60e3 && ahora - (h.comidaAt || 0) > 10 * 60e3;
  const [modo, setModo] = useState<Modo | null>(null), [dice, setDice] = useState(""), [cor, setCor] = useState(0), [x, setX] = useState(0), [edita, setEdita] = useState(false), cara = useRef<HTMLButtonElement>(null), r = useRef(0), pelota = useRef<HTMLElement>(null);
  const acomp = useAcompanante()?.id === h.id, [pared, piso, fuerte] = CUARTO[h.color] ?? CUARTO.lila, c = cieloDe(new Date(ahora)).p;
  useEffect(() => { const t = setInterval(() => setAhora(Date.now()), 30e3); return () => clearInterval(t); }, []);
  const hacer = (m: Modo, t: string, ms: number) => { clearTimeout(r.current); setModo(m); setDice(t); r.current = window.setTimeout(() => { setModo(null); setDice(""); }, ms); };
  function comer(e: string) { toque(9); suena("come"); setTimeout(() => suena("come"), 640); hacer("come", "Ñam, ñam…", 1500); intentar(darDeComer(h, e)); setTimeout(() => { setCor(v => v + 1); hacer("feliz", alguno(["¡Qué rico!", "¡Mi favorito!", "¡Otra, otra!"]), 1500); suena("marcianito"); }, 1500); }
  function mimo() { toque([6, 40, 6]); suena("corazon"); setCor(v => v + 1); chispasEn(cara.current, { cuantas: 9, fuerza: .8 }); hacer("feliz", alguno(["Prrr…", "¡Más apapachos!", "Te quiero", "Ay, qué rico"]), 1400); intentar(apapachar(h)); }
  function bola() {
    const k = esPC() ? 1.7 : 1, va = (x: number, y: number, g: number) => `translate(${x * k}rem, ${y * k}rem) rotate(${g}deg)`; // en la computadora el cuarto es más grande
    toque(8); suena("salto"); [780, 1430, 2080].forEach(t => setTimeout(() => suena("pof"), t)); clearTimeout(r.current); setDice(""); pelota.current!.animate([{ transform: "none" }, { transform: va(-7, -7, -200), offset: .3 }, { transform: va(-12.5, 0, -420), offset: .55 }, { transform: va(-6, -4, -200), offset: .8 }, { transform: "none" }], { duration: 2600, easing: "ease-in-out" });
    setModo("camina"); setX(-74 * k); setTimeout(() => setX(46 * k), 1300); setTimeout(() => { setX(0); setCor(v => v + 1); hacer("feliz", "¡Otra vez!", 1400); }, 2300); intentar(cambiar(`hijitos/${h.id}`, { carino: mas(1), mimoAt: Date.now() }));
  }
  return (
    <section className="cuarto" aria-label={h.nombre}>
      <div className="escena-h" style={{ ["--pared" as any]: pared, ["--piso" as any]: piso, ["--fuerte" as any]: fuerte }} data-noche={noche || undefined}>
        <svg viewBox="0 0 390 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <defs><linearGradient id={"v" + h.id} x1="0" y1="0" x2="0" y2="1"><stop stopColor={c.c1} /><stop offset=".7" stopColor={c.c2} /><stop offset="1" stopColor={c.c3} /></linearGradient></defs>
          <rect width="390" height="420" fill="var(--pared)" /><path d="M0 312H390V420H0Z" fill="var(--piso)" /><path d="M0 306H390V314H0Z" fill="#fff" opacity=".55" />
          <g><rect x="42" y="112" width="112" height="128" rx="56" fill="#fff" /><path d="M50 234V168A48 48 0 0 1 146 168V234Z" fill={`url(#v${h.id})`} /><path d="M50 234L82 200L104 222L122 206L146 234Z" fill={c.popo} opacity=".9" />{noche && [[74, 150], [118, 142], [98, 168], [130, 176], [66, 184]].map(([a, b]) => <circle key={a} cx={a} cy={b} r="1.600" fill="#fff" />)}<path d="M98 116V236M46 182H150" stroke="#fff" strokeWidth="6" /><rect x="34" y="236" width="128" height="10" rx="5" fill="#fff" /></g>
          <g><rect x="250" y="176" width="112" height="9" rx="3" fill="var(--fuerte)" /><path d="M268 176V146H282V176ZM284 176V152H296V176ZM298 176V140H308V176Z" fill="var(--fuerte)" opacity=".6" /><path d="M326 176L322 158H350L346 176Z" fill="#fff" /><path d="M336 158C326 148 328 134 336 126C344 134 346 148 336 158ZM336 156C348 154 356 144 356 134C346 136 338 144 336 156Z" fill="#3f9a63" /></g>
          <ellipse cx="195" cy="368" rx="132" ry="27" fill="var(--fuerte)" opacity=".5" /><ellipse cx="195" cy="368" rx="104" ry="19" fill="#fff" opacity=".4" />
        </svg>
        <button ref={cara} type="button" className="el-hijo" onClick={mimo} style={{ transform: `translateX(calc(-50% + ${x}px))` }} aria-label={`Apapachar a ${h.nombre}`}>{cerca && <Mascota color={h.color} especie={h.especie ?? "lunito"} modo={modo ?? (duerme ? "duerme" : "quieto")} hambre={p < .5} corazones={cor} />}{dice && <span className="globito">{dice}</span>}</button>
        <button type="button" className="pelota" onClick={bola} aria-label="Jugar a la pelota"><i ref={pelota as any}><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="#ffcf4a" /><path d="M4 12C14 18 26 18 36 12M4 28C14 22 26 22 36 28" stroke="#ef7b52" strokeWidth="4" fill="none" /></svg></i></button>
      </div>
      <div className="datos-h">
        <div className="nombre-h"><h1>{h.nombre}</h1><button type="button" className="redondo" onClick={() => setEdita(true)} aria-label={`Cambiar a ${h.nombre}`}><Pencil /></button></div>
        <p className="tenue">{duerme ? "Está dormidito. Si lo tocas, despierta." : h.comidaAt ? `Comió ${cuando(h.comidaAt)}${h.comidaPor ? ` con ${h.comidaPor}` : ""}.` : "Todavía no come nada."}</p>
        <div className="medidas"><div className="su-panza"><span>{estadoPanza(p)}</span><i style={{ ["--p" as any]: p }} data-poca={p < .5 || undefined} /></div><div className="carino-h"><Heart fill="currentColor" /><b>{h.carino ?? 0}</b><small>de cariño</small></div></div>
        <div className="comidas">{COMIDAS.map(([e, n]) => <button key={e} type="button" onClick={() => comer(e)}><Comida e={e} /><span>{n}</span></button>)}</div>
        <button type="button" className="boton ancho" onClick={jugar}><Gamepad2 />Jugar a atrapar comida</button>
        {acomp ? <p className="acomp"><Check />Es quien te acompaña por la app</p> : <button type="button" className="boton suave ancho" onClick={() => { guardar(ACOMPANANTE, h.id); avisar(`${h.nombre} te va a acompañar`); }}>Que me acompañe por la app</button>}
        <p className="chico tenue centro">{h.creadoAt ? `Llegó el ${fechaLarga(new Date(h.creadoAt))}${h.creadoPor ? `, lo adoptó ${h.creadoPor}` : ""}` : ""}</p>
      </div>
      <Hoja abierta={edita} cerrar={() => setEdita(false)} titulo={`Cambiar a ${h.nombre}`}><Editar h={h} listo={() => setEdita(false)} /></Hoja>
    </section>
  );
}
function Elegir({ v, cambiar: c }: { v: { color: string; especie: string }; cambiar: (x: { color: string; especie: string }) => void }) {
  return <><div className="fichas" role="radiogroup" aria-label="Especie" style={{ justifyContent: "center" }}>{Object.entries(ESPECIES).map(([k, n]) => <button key={k} type="button" role="radio" className="ficha" aria-checked={v.especie === k} onClick={() => c({ ...v, especie: k })}>{n}</button>)}</div>
    <div className="colores-h" role="radiogroup" aria-label="Color">{Object.entries(COLORES).map(([k, x]) => <button key={k} type="button" role="radio" aria-checked={v.color === k} aria-label={x.nombre} style={{ ["--c" as any]: x.c }} onClick={() => { c({ ...v, color: k }); toque(5); }} />)}</div></>;
}
function Editar({ h, listo }: { h: Hijo; listo: () => void }) {
  const [v, setV] = useState({ color: h.color, especie: h.especie ?? "lunito" }), [n, setN] = useState(h.nombre);
  return <div style={{ display: "grid", gap: "1rem" }}><div className="muestra"><Mascota color={v.color} especie={v.especie} modo="feliz" /></div><Elegir v={v} cambiar={setV} /><input className="caja" value={n} maxLength={20} onChange={e => setN(e.target.value)} aria-label="Nombre" /><button type="button" className="boton ancho" disabled={!n.trim()} onClick={() => { intentar(cambiar(`hijitos/${h.id}`, { ...v, nombre: n.trim().slice(0, 20) }), "Listo"); listo(); }}>Guardar</button></div>;
}
function Adoptar({ primero, listo }: { primero: boolean; listo: () => void }) {
  const yo = useYo(), [v, setV] = useState({ color: "cielo", especie: "marcianito" }), [n, setN] = useState(""), [va, setVa] = useState(false);
  const adoptar = async () => {
    if (!n.trim()) return avisar("Primero un nombre"); setVa(true);
    const id = await intentar(agregar("hijitos", { nombre: n.trim().slice(0, 20), ...v, creadoAt: Date.now(), creadoPor: yo.nombre, comidaAt: Date.now(), comidaPor: yo.nombre, ultimaComida: "🍼", carino: 10 })); setVa(false);
    if (id) { fiesta(6); avisar(`Bienvenido a la casa, ${n.trim()}`); setN(""); listo(); }
  };
  return <section className="cuarto adoptar"><h1>{primero ? "Adopten a su primer hijito" : "Adoptar otro hijito"}</h1><div className="muestra"><Mascota key={v.color + v.especie} color={v.color} especie={v.especie} modo="feliz" /></div><Elegir v={v} cambiar={setV} /><input className="caja" value={n} maxLength={20} onChange={e => setN(e.target.value)} placeholder="¿Cómo se va a llamar?" aria-label="Nombre del hijito" enterKeyHint="done" /><button type="button" className="boton ancho" disabled={va} onClick={adoptar}>Adoptar</button></section>;
}
