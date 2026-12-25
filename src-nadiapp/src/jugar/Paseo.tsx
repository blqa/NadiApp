/* El hijito que te acompaña camina encima de la barra de abajo.
   Pide comida, se duerme si lo dejas solo y despierta cuando vuelves. */
import { useEffect, useRef, useState } from "react";
import { alguno } from "@/util/azar";
import { sinMovimiento } from "@/util/toque";
import { useRuta } from "@/ruta";
import { anchoMenu, usePC } from "@/util/pc";
import { pancita } from "./hijito";
import { PASEO, useAcompanante, useGuardado } from "./cuidar";
import { Mascota, type Modo } from "./Mascota";
import { Cuidar } from "./Cuidar";

const SUENO = 75e3;
/** En la computadora no pasea sobre la página: vive en el pastito del menú (enMenu) o del riel de botones */
export function Paseo({ enMenu }: { enMenu?: boolean }) {
  const h = useAcompanante(), no = useGuardado(PASEO) === "no", ruta = useRuta(), pc = usePC();
  const [modo, setModo] = useState<Modo>("quieto"), [dice, setDice] = useState(""), [cuidar, setCuidar] = useState(false), [izq, setIzq] = useState(false);
  const caja = useRef<HTMLDivElement>(null), giro = useRef<HTMLDivElement>(null);
  const e = useRef({ x: 20 + Math.random() * 90, meta: 0, modo: "quieto" as Modo, espera: 0, visto: Date.now(), hambre: false });
  const hambre = !!h && pancita(h.comidaAt) < .5; e.current.hambre = hambre;
  const visible = !!h && !no && ruta !== "hoy" && !(enMenu && (ruta === "yo" || ruta.startsWith("hijitos")));

  useEffect(() => {
    if (!visible) return;
    const largo = () => (enMenu ? caja.current?.parentElement?.clientWidth ?? 200 : pc ? anchoMenu() : Math.min(innerWidth, 480));
    const s = e.current, quieto = sinMovimiento(); let id = 0, antes = performance.now(), hablar = 0;
    const poner = (m: Modo) => { s.modo = m; setModo(m); };
    const decir = (t: string, ms = 2800) => { clearTimeout(hablar); setDice(t); hablar = window.setTimeout(() => setDice(""), ms); };
    s.espera = antes + 1200; poner("quieto");
    const cuadro = (t: number) => {
      id = requestAnimationFrame(cuadro);
      const d = Math.min(.05, (t - antes) / 1000), todo = largo(), max = todo - 52; antes = t;
      if (document.hidden || !caja.current) return;
      if (s.modo === "camina") {
        const v = (s.hambre ? 17 : 29) * d;
        if (Math.abs(s.meta - s.x) <= v) { s.x = s.meta; poner("quieto"); s.espera = t + 2200 + Math.random() * 6000; } else s.x += Math.sign(s.meta - s.x) * v;
      } else if (s.modo === "quieto" && t > s.espera) {
        if (Date.now() - s.visto > SUENO) { poner("duerme"); decir("Me dio sueñito…", 2200); }
        else if (quieto) s.espera = t + 9000;
        else { s.meta = Math.max(6, Math.min(max, s.x + (Math.random() - .5) * 340)); const c = todo / 2 - 23; if (!pc && Math.abs(s.meta - c) < 46) s.meta = c + (s.meta < c ? -52 : 52); giro.current!.style.transform = `scaleX(${s.meta >= s.x ? 1 : -1})`; poner("camina"); }
      }
      s.x = Math.min(s.x, max);
      const dx = s.x + 23 - todo / 2, sube = !pc && Math.abs(dx) < 40 ? Math.max(0, Math.sqrt(1681 - dx * dx) - 11.5) : 0; // se trepa al botón del corazón
      caja.current!.style.transform = `translate(${s.x.toFixed(1)}px, ${(-sube).toFixed(1)}px)`;
      const z = !pc && s.x > max / 2; setIzq(o => (o === z ? o : z));
      const g = enMenu ? caja.current!.querySelector<HTMLElement>(".dice") : null; // que no se salga del menú
      if (g) { const w = g.offsetWidth; g.style.left = `${Math.max(8 - s.x, Math.min(todo - 8 - w - s.x, 23 - w / 2)).toFixed(1)}px`; }
    };
    id = requestAnimationFrame(cuadro);
    const vivo = () => { s.visto = Date.now(); if (s.modo === "duerme") { poner("feliz"); decir(alguno(["¡Ya volviste!", "¡Holi!", "¿Ya es de día?"])); setTimeout(() => poner("quieto"), 1100); } };
    const evs = ["pointerdown", "scroll", "keydown"]; evs.forEach(n => addEventListener(n, vivo, { passive: true }));
    const pide = () => { if (s.hambre && s.modo !== "duerme") decir(alguno(["Tengo hambre…", "¿Me das algo de comer?", "Mi pancita hace grrr"]), 3400); };
    const a = setTimeout(pide, 7000), b = setInterval(pide, 90e3);
    return () => { cancelAnimationFrame(id); clearTimeout(a); clearInterval(b); clearTimeout(hablar); evs.forEach(n => removeEventListener(n, vivo)); };
  }, [visible, pc, enMenu]);

  if (!visible || !h) return null;
  return (
    <>
      <div ref={caja} className="paseo">
        {dice && !cuidar && <span className={`dice${izq ? " izq" : ""}`}>{dice}</span>}
        <button type="button" onClick={() => setCuidar(true)} aria-label={`${h.nombre}: tócalo para cuidarlo`}><div ref={giro} className="giro"><Mascota color={h.color} especie={h.especie ?? "lunito"} modo={modo} hambre={hambre} /></div></button>
      </div>
      <Cuidar h={h} abierta={cuidar} cerrar={() => setCuidar(false)} />
    </>
  );
}
