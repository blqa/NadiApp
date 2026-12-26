/* El hijito que te acompaña camina encima de la barra de abajo.
   Pide comida, se duerme si lo dejas solo y despierta cuando vuelves.
   En el teléfono, del botón del corazón sale una resbaladilla y se avienta. */
import { useEffect, useRef, useState } from "react";
import { alguno } from "@/util/azar";
import { sinMovimiento } from "@/util/toque";
import { suena } from "@/util/suena";
import { ir, useRuta } from "@/ruta";
import { anchoMenu, usePC } from "@/util/pc";
import { useDormir } from "@/dormir/motor";
import { pancita } from "./hijito";
import { PASEO, useAcompanante, useGuardado } from "./cuidar";
import { Mascota, type Modo } from "./Mascota";
import { Cuidar } from "./Cuidar";

const SUENO = 75e3;
/* Por dónde baja, en pixeles desde el centro del corazón y hacia arriba de la barra. Es la misma curva del dibujo */
const PISO = 47, LARGO = 116;
const curva = (u: number): [number, number, number] => {
  const a = 1 - u, P = [[4, PISO], [38, PISO], [50, 1], [LARGO, 0]], b = [a * a * a, 3 * a * a * u, 3 * a * u * u, u * u * u], d = [3 * a * a, 6 * a * u, 3 * u * u];
  const x = b.reduce((s, k, i) => s + k * P[i][0], 0), y = b.reduce((s, k, i) => s + k * P[i][1], 0), dx = d.reduce((s, k, i) => s + k * (P[i + 1][0] - P[i][0]), 0), dy = d.reduce((s, k, i) => s + k * (P[i + 1][1] - P[i][1]), 0);
  return [x, y, Math.atan2(-dy, dx) * 180 / Math.PI];
};
const Resbaladilla = () => (
  <svg viewBox="-24 -72 156 74" aria-hidden="true">
    <path d="M57 -14V2" stroke="var(--jacaranda)" strokeWidth="4.500" strokeLinecap="round" /><path d="M-10 -42V0M8 -42V0" stroke="var(--jacaranda)" strokeWidth="4.500" strokeLinecap="round" />
    <path d="M-15 -39H4C38 -39 50 7 116 7" fill="none" stroke="#e0800c" strokeWidth="6" strokeLinecap="round" /><path d="M-15 -43H4C38 -43 50 3 119 3" fill="none" stroke="#ffc12e" strokeWidth="7" strokeLinecap="round" /><path d="M2 -45C36 -44 49 0 112 1" fill="none" stroke="#ffe7a0" strokeWidth="2" strokeLinecap="round" />
    <path d="M-15 -44V-60M8 -44V-60M-15 -60H8" stroke="var(--jacaranda)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" /><path className="bandera" d="M-15 -60V-71L-2 -66.500L-15 -62" fill="var(--bugambilia)" stroke="var(--bugambilia)" strokeWidth="2" strokeLinejoin="round" />
  </svg>
);
let ultimaVez = -1e9; // la última vez que se aventó: para que no sea a cada rato

type Acto = "nace" | "brinca" | "baja" | "frena";
/** En la computadora no pasea sobre la página: vive en el pastito del menú (enMenu) o del riel de botones */
export function Paseo({ enMenu }: { enMenu?: boolean }) {
  const h = useAcompanante(), no = useGuardado(PASEO) === "no", ruta = useRuta(), pc = usePC(), dor = useDormir();
  const [modo, setModo] = useState<Modo>("quieto"), [dice, setDice] = useState(""), [cuidar, setCuidar] = useState(false), [izq, setIzq] = useState(false);
  const caja = useRef<HTMLDivElement>(null), giro = useRef<HTMLDivElement>(null), cuerpo = useRef<HTMLButtonElement>(null), resb = useRef<HTMLDivElement>(null);
  const e = useRef({ x: 20 + Math.random() * 90, meta: 0, modo: "quieto" as Modo, espera: 0, visto: Date.now(), hambre: false, acto: null as Acto | null, desde: 0, dir: 1, v: 0, va: false });
  const hambre = !!h && pancita(h.comidaAt) < .5; e.current.hambre = hambre;
  const arrullado = !pc && dor.suena && !dor.pausa; // con los sonidos para dormir se acuesta en la capsulita
  const visible = !!h && !no && ruta !== "hoy" && !(enMenu && (ruta === "yo" || ruta.startsWith("hijitos")));

  useEffect(() => {
    if (!visible) return;
    const largo = () => (enMenu ? caja.current?.parentElement?.clientWidth ?? 200 : pc ? anchoMenu() : Math.min(innerWidth, 480));
    const s = e.current, quieto = sinMovimiento(); let id = 0, antes = performance.now(), hablar = 0, tR = 0;
    const poner = (m: Modo) => { s.modo = m; setModo(m); };
    const decir = (t: string, ms = 2800) => { clearTimeout(hablar); setDice(t); hablar = window.setTimeout(() => setDice(""), ms); };
    const mira = (d: number) => { giro.current!.style.transform = `scaleX(${d})`; };
    const saca = (si: boolean) => { const r = resb.current; if (!r) return; r.style.setProperty("--d", String(s.dir)); r.toggleAttribute("data-sale", si); };
    const acto = (a: Acto | null, t: number) => { s.acto = a; s.desde = t; caja.current?.setAttribute("data-va", a ?? ""); };
    const conRuido = () => Date.now() - s.visto < 15e3; // si nadie está tocando la app, se avienta calladito
    acto(null, 0); s.va = false; saca(false); caja.current!.style.opacity = ""; cuerpo.current!.style.transform = "";
    s.espera = antes + 1200; poner("quieto");
    /* La primera vez que aparece, sale del corazón y se avienta */
    if (!pc && !quieto && !arrullado && antes - ultimaVez > 90e3) { ultimaVez = antes; s.dir = Math.random() < .5 ? -1 : 1; acto("nace", antes + 650); poner("feliz"); caja.current!.style.opacity = "0"; }
    if (arrullado) { s.x = 38; poner("duerme"); mira(1); }
    const cuadro = (t: number) => {
      id = requestAnimationFrame(cuadro);
      const d = Math.min(.05, (t - antes) / 1000), todo = largo(), max = todo - 52, c = todo / 2 - 23; antes = t;
      if (document.hidden || !caja.current) return;
      let alto = 0, gira = 0, tam = 1; const u = (t - s.desde) / 1000;
      if (arrullado) { s.x += (38 - s.x) * Math.min(1, d * 7); alto = 37; }
      else if (s.acto === "nace") { // asoma del corazón mientras se arma la resbaladilla
        s.x = c; if (u >= 0) { saca(true); mira(s.dir); } const k = Math.max(0, Math.min(1, (u - .42) / .34)), q = 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2); caja.current.style.opacity = k > 0 ? "" : "0"; tam = Math.max(.05, q); alto = -6 + (PISO + 6) * q;
        if (u > .42 && !s.va) { s.va = true; if (conRuido()) suena("salto"); } if (u > 1.05) { s.va = false; acto("baja", t); poner("feliz"); decir(alguno(["¡Wiii!", "¡Ahí voy!", "¡Yujuuu!"]), 1500); if (conRuido()) suena("resbala", 760); }
      } else if (s.acto === "brinca") { // de arriba del corazón a la resbaladilla
        s.x = c; const k = Math.max(0, Math.min(1, (u - .4) / .28)); alto = 29.5 + (PISO - 29.5) * k + Math.sin(Math.PI * k) * 14; if (u > .4 && !s.va) { s.va = true; if (conRuido()) suena("salto"); }
        if (u > .95) { s.va = false; acto("baja", t); poner("feliz"); decir(alguno(["¡Wiii!", "¡Otra vez!", "¡Mírame!", "¡Sin manos!"]), 1500); if (conRuido()) suena("resbala", 760); }
      } else if (s.acto === "baja") {
        const k = Math.min(1, Math.pow(u / .76, 1.75)), [x, y, a] = curva(k); s.x = c + s.dir * x; alto = y; gira = s.dir * (a * .85 - 13 * Math.min(1, u * 5));
        if (k >= 1) { s.v = 250; acto("frena", t); if (conRuido()) suena("pof"); polvo(caja.current, s.dir); }
      } else if (s.acto === "frena") {
        s.v *= Math.exp(-d * 5.500); s.x = Math.max(6, Math.min(max, s.x + s.dir * s.v * d)); gira = s.dir * (-13 * Math.exp(-u * 7) + 9 * Math.exp(-u * 3.500) * Math.sin(u * 15)); alto = Math.max(0, Math.sin(Math.min(Math.PI, u * 9)) * 7 * Math.exp(-u * 2));
        if (u > .22) saca(false); if (u > 1.150) { acto(null, 0); poner("quieto"); s.espera = t + 1800 + Math.random() * 3000; }
      } else if (s.modo === "camina") {
        const v = (s.hambre ? 17 : 29) * d;
        if (Math.abs(s.meta - s.x) <= v) { s.x = s.meta; if (s.va) { s.va = false; ultimaVez = t; s.dir = Math.random() < .5 ? -1 : 1; mira(s.dir); poner("feliz"); acto("brinca", t); saca(true); } else { poner("quieto"); s.espera = t + 2200 + Math.random() * 6000; } } else s.x += Math.sign(s.meta - s.x) * v;
      } else if (s.modo === "quieto" && t > s.espera) {
        if (Date.now() - s.visto > SUENO) { poner("duerme"); decir("Me dio sueñito…", 2200); }
        else if (quieto) s.espera = t + 9000;
        else {
          s.va = !pc && t - ultimaVez > 24e3 && Math.random() < (s.hambre ? .22 : .42); // ¿va por la resbaladilla?
          if (s.va) s.meta = c; else { s.meta = Math.max(6, Math.min(max, s.x + (Math.random() - .5) * 340)); if (!pc && Math.abs(s.meta - c) < 46) s.meta = c + (s.meta < c ? -52 : 52); }
          mira(s.meta >= s.x ? 1 : -1); poner("camina");
        }
      }
      s.x = Math.min(s.x, max);
      if (!s.acto && !arrullado) { const dx = s.x - c; if (!pc && Math.abs(dx) < 40) alto = Math.max(0, Math.sqrt(1681 - dx * dx) - 11.5); } // se trepa al botón del corazón
      caja.current.style.transform = `translate(${s.x.toFixed(1)}px, ${(-alto).toFixed(1)}px)`;
      cuerpo.current!.style.transform = gira || tam !== 1 ? `rotate(${gira.toFixed(1)}deg) scale(${tam.toFixed(3)})` : "";
      const z = !pc && s.x > max / 2; setIzq(o => (o === z ? o : z));
      const g = enMenu ? caja.current.querySelector<HTMLElement>(".dice") : null; // que no se salga del menú
      if (g) { const w = g.offsetWidth; g.style.left = `${Math.max(8 - s.x, Math.min(todo - 8 - w - s.x, 23 - w / 2)).toFixed(1)}px`; }
    };
    id = requestAnimationFrame(cuadro);
    const vivo = () => { s.visto = Date.now(); if (s.modo === "duerme" && !arrullado) { poner("feliz"); decir(alguno(["¡Ya volviste!", "¡Holi!", "¿Ya es de día?"])); tR = window.setTimeout(() => poner("quieto"), 1100); } };
    const evs = ["pointerdown", "scroll", "keydown"]; evs.forEach(n => addEventListener(n, vivo, { passive: true }));
    const pide = () => { if (s.hambre && s.modo !== "duerme" && !s.acto) decir(alguno(["Tengo hambre…", "¿Me das algo de comer?", "Mi pancita hace grrr"]), 3400); };
    const a = setTimeout(pide, 7000), b = setInterval(pide, 90e3);
    return () => { cancelAnimationFrame(id); clearTimeout(a); clearTimeout(tR); clearInterval(b); clearTimeout(hablar); setDice(""); evs.forEach(n => removeEventListener(n, vivo)); };
  }, [visible, pc, enMenu, arrullado]);

  if (!visible || !h) return null;
  return (
    <>
      {!pc && <div ref={resb} className="resbaladilla"><Resbaladilla /></div>}
      <div ref={caja} className="paseo">
        {dice && !cuidar && <span className={`dice${izq ? " izq" : ""}`}>{dice}</span>}
        <button ref={cuerpo} type="button" onClick={() => { if (arrullado) { ir("dormir"); return; } suena("marcianito"); setCuidar(true); }} aria-label={arrullado ? `${h.nombre} está dormido. Ir a Para dormir` : `${h.nombre}: tócalo para cuidarlo`}><div ref={giro} className="giro"><Mascota color={h.color} especie={h.especie ?? "lunito"} modo={modo} hambre={hambre} /></div></button>
      </div>
      <Cuidar h={h} abierta={cuidar} cerrar={() => setCuidar(false)} />
    </>
  );
}
/** El polvito del derrapón */
function polvo(e: HTMLElement, dir: number) {
  for (let i = 0; i < 4; i++) {
    const p = document.createElement("i"); p.className = "polvo"; e.append(p);
    p.animate([{ transform: "translate(0, 0) scale(.4)", opacity: .75 }, { transform: `translate(${-dir * (10 + i * 9)}px, ${-5 - Math.random() * 11}px) scale(${1.100 + i * .2})`, opacity: 0 }], { duration: 480 + i * 70, delay: i * 45, easing: "ease-out", fill: "both" }).onfinish = () => p.remove();
  }
}
