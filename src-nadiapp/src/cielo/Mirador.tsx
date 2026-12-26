import type { Figura } from "@/jugar/Mascota";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { cieloDe, formaLuna, temporada, type Cielo } from "./astro";
import { useClima } from "./clima";
import { Flores, Paisaje } from "./Paisaje";
import { cielitoDorado, corre, FloresPanorama, medir, Panorama, PISO, type Medida } from "./Panorama";
import { semilla } from "@/util/azar";
import { sinMovimiento, toque } from "@/util/toque";
import { fechaConDia, fechaDelDia } from "@/util/fechas";
import { ponerCieloTema } from "@/tema";
import { ir } from "@/ruta";
import { usePC } from "@/util/pc";
import "./mirador.css";
import "../jugar/hijito.css";

export interface Dorada { dia: number | null; fecha: string; titulo: string; ruta: string }
const TAU = Math.PI * 2;
/** Un corazón de estrellas: el recuerdo número i de n */
function enCorazon(i: number, n: number) {
  const t = Math.PI + ((i + .5) / n) * TAU, x = 16 * Math.sin(t) ** 3, y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
  return { x: x / 17, y: -y / 17 };
}

export function Mirador({ dias, doradas = [], mascota, children, alto, quieto, fiesta, alTocarMascota }: {
  dias: number; doradas?: Dorada[]; mascota?: Figura | null; children?: ReactNode; alto?: string; quieto?: boolean; fiesta?: boolean; alTocarMascota?: () => void;
}) {
  const caja = useRef<HTMLDivElement>(null), lienzo = useRef<HTMLCanvasElement>(null), frente = useRef<HTMLCanvasElement>(null);
  const sol = useRef<HTMLDivElement>(null), luna = useRef<HTMLDivElement>(null), sombraLuna = useRef<SVGPathElement>(null), horaEl = useRef<HTMLDivElement>(null);
  const toca = useRef<HTMLButtonElement>(null), cielo = useRef<Cielo>(null as any), desfase = useRef(0), clima = useClima();
  const [moviendo, setMoviendo] = useState(false);
  const [elegida, setElegida] = useState<{ x: number; y: number; titulo?: string; texto: string; ruta?: string; flota?: boolean } | null>(null);
  const t = useMemo(() => temporada(), []);

  /* En la computadora el dibujo es panorámico: se mide el espacio para saber cuánta ciudad cabe */
  const pc = !!usePC(), [medida, setMedida] = useState<Medida | null>(null), md = useRef<Medida | null>(null);
  useLayoutEffect(() => {
    if (!pc) { md.current = null; setMedida(null); return; }
    const c = caja.current!, ver = () => { const n = medir(c.clientWidth, c.clientHeight, quieto); if (md.current?.w !== n.w || md.current.a !== n.a) setMedida((md.current = n)); };
    ver(); const ro = new ResizeObserver(ver); ro.observe(c); return () => ro.disconnect();
  }, [pc, quieto]);

  /* Pone los colores, el sol y la luna para una hora */
  const aplicar = useCallback(() => {
    const c = caja.current; if (!c) return;
    const f = new Date(Date.now() + desfase.current), k = (cielo.current = cieloDe(f)), s = c.style, w = c.clientWidth, h = c.clientHeight;
    for (const [n, v] of Object.entries(k.p)) s.setProperty("--s-" + n, String(v));
    /* panorámico: salen detrás del Izta y se meten a la derecha, sin pasar por el saludo */
    const m = md.current, va = (p: { x: number; y: number }) => m ? `translate(${((.36 + .62 * p.x) * w).toFixed(1)}px, ${(((375 - ((.665 - p.y) / .255) * (375 - PISO + m.a * .84) - PISO + m.a) / m.a) * h).toFixed(1)}px)` : `translate(${(p.x * w).toFixed(1)}px, ${(p.y * h).toFixed(1)}px)`;
    sol.current!.style.transform = va(k.sol);
    sol.current!.classList.toggle("bajo", k.sol.alt < 9);
    luna.current!.style.transform = va(k.luna);
    luna.current!.style.opacity = String(Math.max(0, Math.min(1, (4 - k.sol.alt) / 9)) * .85 + .15 * (k.sol.alt < 12 ? 1 : 0));
    sombraLuna.current!.setAttribute("d", formaLuna(k.luna.fase, k.luna.luz));
    ponerCieloTema(k.noche, k.p.c1);
    s.setProperty("--fin", w + 40 + "px");
    if (toca.current) { const W = m?.w ?? 390, z = Math.max(w / W, h / (m?.a ?? 560)); Object.assign(toca.current.style, { left: `${(w - W * z) / 2 + (192 + (m ? corre(W) : 0)) * z}px`, top: `${h - ((m ? PISO : 560) - 438) * z}px`, width: `${46 * z}px`, height: `${48 * z}px` }); }
    if (horaEl.current && desfase.current) horaEl.current.textContent = f.toLocaleTimeString("es-MX", { hour: "numeric", minute: "2-digit" });
  }, []);
  useEffect(() => {
    aplicar();
    const r = setInterval(() => { if (!desfase.current) aplicar(); }, 30e3);
    const ro = new ResizeObserver(aplicar); ro.observe(caja.current!);
    return () => { clearInterval(r); ro.disconnect(); };
  }, [aplicar, !!mascota, medida]);

  /* Dónde va cada estrella: una por día juntos; las doradas son recuerdos */
  const campo = useMemo(() => {
    const conDia = new Set(doradas.map(d => d.dia).filter(d => d != null));
    const chicas = Array.from({ length: Math.max(0, dias) }, (_, i) => i).filter(i => !conDia.has(i)).map(i => ({ dia: i, x: semilla(i * 3 + 1), y: Math.pow(semilla(i * 7 + 2), 1.25) * .62 + .01, r: .55 + Math.pow(semilla(i * 5 + 3), 3) * 1.15, f: semilla(i + 9) * TAU, v: .4 + semilla(i + 17) * 1.4 }));
    return { chicas, doradas: doradas.map((d, i) => ({ ...d, ...enCorazon(i, doradas.length), f: semilla(i + 77) * TAU })) };
  }, [dias, doradas]);
  /* El corazón se acomoda a la derecha, sobre los volcanes */
  const lugarDorada = (d: { x: number; y: number }, w: number, h: number) => {
    const m = md.current; if (!m) return { x: w * .66 + d.x * Math.min(w * .27, 118), y: h * .388 + d.y * Math.min(w * .24, 104) };
    const c = cielitoDorado(m), z = Math.max(w / m.w, h / m.a); return { x: (w - m.w * z) / 2 + (c.x + d.x * c.rx) * z, y: h - (PISO - c.y - d.y * c.ry) * z };
  };
  const bajaChica = (y: number) => (md.current ? y * .74 : y);

  /* Lienzos: atrás las estrellas, al frente la lluvia, los pétalos y los cohetes */
  useEffect(() => {
    const c = caja.current!, a = lienzo.current!, b = frente.current!, xa = a.getContext("2d")!, xb = b.getContext("2d")!;
    let w = 0, h = 0, vivo = true, visible = true, antes = 0, fugaz: { x: number; y: number; v: number } | null = null, sigFugaz = 2500, id = 0;
    const gotas: { x: number; y: number; v: number; l: number }[] = [], petalos: { x: number; y: number; vy: number; f: number; g: number; t: number; c: string }[] = [];
    let cohetes: { x: number; y: number; vx: number; vy: number; vida: number; c: string }[] = [], sigCohete = 600, relampago = 0;
    const medir = () => { const k = Math.min(2, devicePixelRatio || 1); w = c.clientWidth; h = c.clientHeight; for (const l of [a, b]) { l.width = w * k; l.height = h * k; l.getContext("2d")!.setTransform(k, 0, 0, k, 0, 0); } };
    medir();
    const ro = new ResizeObserver(medir); ro.observe(c);
    const io = new IntersectionObserver(e => { visible = e[0].isIntersecting; }, { threshold: .02 }); io.observe(c);
    const llueve = clima?.tipo === "lluvia" || clima?.tipo === "tormenta";
    const mas = Math.max(1, w / 430);
    if (llueve) for (let i = 0; i < 90 * mas; i++) gotas.push({ x: Math.random() * w * 1.2, y: Math.random() * h, v: 9 + Math.random() * 6, l: 9 + Math.random() * 11 });
    const tonos = t === "jacaranda" ? ["#a992ec", "#8d72dc"] : t === "cempasuchil" ? ["#ffb62e", "#f08c12"] : t === "nochebuena" ? [] : ["#f277ac", "#d42d75"];
    if (!llueve && tonos.length) for (let i = 0; i < 9 * Math.sqrt(mas) * (mas > 1 ? 1.3 : 1); i++) petalos.push({ x: Math.random() * w, y: Math.random() * h, vy: .35 + Math.random() * .5, f: Math.random() * TAU, g: Math.random() * TAU, t: 3 + Math.random() * 3, c: tonos[i % tonos.length] });
    const quietos = sinMovimiento();

    const cuadro = (ahora: number) => {
      if (!vivo) return; id = requestAnimationFrame(cuadro);
      if (!visible || document.hidden || ahora - antes < 32) return;
      const d = Math.min(3, (ahora - antes) / 16.7); antes = ahora;
      const op = cielo.current?.p.estrellas ?? 0;
      xa.clearRect(0, 0, w, h);
      if (op > .02) {
        const gris = clima?.tipo === "nublado" || llueve ? .35 : 1;
        xa.fillStyle = "#fff";
        for (const e of campo.chicas) { xa.globalAlpha = op * gris * (.32 + .5 * e.r / 1.7 + (quietos ? 0 : .22 * Math.sin(ahora * .001 * e.v + e.f))); xa.beginPath(); xa.arc(e.x * w, bajaChica(e.y) * h, e.r, 0, TAU); xa.fill(); }
        const ds = campo.doradas.map(e => ({ ...lugarDorada(e, w, h), f: e.f }));
        if (ds.length > 2) { xa.globalAlpha = op * gris * .3; xa.strokeStyle = "#ffd98a"; xa.lineWidth = .9; xa.beginPath(); ds.forEach((p, i) => (i ? xa.lineTo(p.x, p.y) : xa.moveTo(p.x, p.y))); xa.closePath(); xa.stroke(); }
        for (const p of ds) {
          const br = quietos ? .8 : .72 + .28 * Math.sin(ahora * .0013 + p.f);
          const g = xa.createRadialGradient(p.x, p.y, 0, p.x, p.y, 9); g.addColorStop(0, "#ffe7a8"); g.addColorStop(.25, "#ffcf6a88"); g.addColorStop(1, "#ffcf6a00");
          xa.globalAlpha = op * gris * br; xa.fillStyle = g; xa.beginPath(); xa.arc(p.x, p.y, 9, 0, TAU); xa.fill();
          xa.fillStyle = "#fffbe9"; xa.beginPath(); xa.arc(p.x, p.y, 1.9, 0, TAU); xa.fill();
        }
        sigFugaz -= d * 16.7;
        if (!fugaz && sigFugaz < 0 && !quietos) { fugaz = { x: w * (.35 + Math.random() * .6), y: h * (.04 + Math.random() * .2), v: 0 }; sigFugaz = 7000 + Math.random() * 9000; }
        if (fugaz) { fugaz.v += .035 * d; const q = fugaz.v, x = fugaz.x - q * 190, y = fugaz.y + q * 78, g = xa.createLinearGradient(x, y, x + 62, y - 26); g.addColorStop(0, "#fff"); g.addColorStop(1, "#fff0"); xa.globalAlpha = op * Math.sin(Math.min(1, q) * Math.PI); xa.strokeStyle = g; xa.lineWidth = 1.8; xa.lineCap = "round"; xa.beginPath(); xa.moveTo(x, y); xa.lineTo(x + 62, y - 26); xa.stroke(); if (q >= 1) fugaz = null; }
      }
      xa.globalAlpha = 1;

      xb.clearRect(0, 0, w, h);
      if (gotas.length) {
        xb.strokeStyle = "#e6efff"; xb.lineWidth = 1.1; xb.globalAlpha = .5; xb.beginPath();
        for (const g of gotas) { g.y += g.v * d; g.x -= g.v * .16 * d; if (g.y > h) { g.y = -20; g.x = Math.random() * w * 1.2; } xb.moveTo(g.x, g.y); xb.lineTo(g.x + g.l * .16, g.y - g.l); }
        xb.stroke();
        if (clima?.tipo === "tormenta") { if (relampago <= 0 && Math.random() < .003 * d) relampago = 1; if (relampago > 0) { xb.globalAlpha = relampago * .35; xb.fillStyle = "#fff"; xb.fillRect(0, 0, w, h * .8); relampago -= .07 * d; } }
      }
      for (const p of petalos) {
        if (!quietos) { p.f += .02 * d; p.g += .018 * d; p.y += p.vy * d; p.x += Math.sin(p.f) * .5 * d; }
        if (p.y > h * .92) { p.y = -10; p.x = Math.random() * w; }
        xb.save(); xb.globalAlpha = .85; xb.translate(p.x, p.y); xb.rotate(p.g); xb.scale(1, .45 + .5 * Math.abs(Math.sin(p.f * 1.3))); xb.fillStyle = p.c; xb.beginPath(); xb.ellipse(0, 0, p.t * .62, p.t, 0, 0, TAU); xb.fill(); xb.restore();
      }
      if (fiesta && op > .4 && !quietos) {
        sigCohete -= d * 16.7;
        if (sigCohete < 0) { sigCohete = 900 + Math.random() * 1500; const cx = w * (.12 + Math.random() * .76), cy = h * (.28 + Math.random() * .22), col = ["#ff7da9", "#ffc555", "#b39bff", "#8ce8c0", "#fff"][Math.floor(Math.random() * 5)]; for (let i = 0; i < 34; i++) { const an = (i / 34) * TAU, v = 1.1 + (i % 2) * .7; cohetes.push({ x: cx, y: cy, vx: Math.cos(an) * v, vy: Math.sin(an) * v, vida: 1, c: col }); } }
        cohetes = cohetes.filter(p => p.vida > 0);
        for (const p of cohetes) { p.x += p.vx * d; p.y += p.vy * d; p.vy += .012 * d; p.vx *= .988; p.vy *= .988; p.vida -= .012 * d; xb.globalAlpha = Math.max(0, p.vida); xb.fillStyle = p.c; xb.beginPath(); xb.arc(p.x, p.y, 1.6, 0, TAU); xb.fill(); }
      }
      xb.globalAlpha = 1;
    };
    id = requestAnimationFrame(cuadro);
    return () => { vivo = false; cancelAnimationFrame(id); ro.disconnect(); io.disconnect(); };
  }, [campo, clima?.tipo, t, fiesta, pc]); // eslint-disable-line

  /* Arrastrar el cielo adelanta o regresa la hora; tocar una estrella cuenta su día */
  useEffect(() => {
    if (quieto) return;
    const c = caja.current!; let x0 = 0, y0 = 0, base = 0, modo: "" | "espera" | "mueve" = "", vuelve = 0, cuadro = 0;
    const baja = (e: PointerEvent) => { if ((e.target as HTMLElement).closest("a,button")) return; modo = "espera"; x0 = e.clientX; y0 = e.clientY; base = desfase.current; clearTimeout(vuelve); };
    /* La estrella más cercana a ese punto */
    const cerca = (x: number, y: number, w: number, h: number, r1: number, r2: number): { x: number; y: number; titulo: string; texto: string; ruta?: string } | null => {
      if ((cielo.current?.p.estrellas ?? 0) < .35 || y > h * (md.current ? .5 : .64)) return null;
      let mejor: { d: number; p: { x: number; y: number }; g?: Dorada; dia?: number } | null = null;
      for (const g of campo.doradas) { const p = lugarDorada(g, w, h), d = Math.hypot(p.x - x, p.y - y); if (d < r1 && (!mejor || d < mejor.d)) mejor = { d, p, g }; }
      if (!mejor) for (const s of campo.chicas) { const p = { x: s.x * w, y: bajaChica(s.y) * h }, d = Math.hypot(p.x - x, p.y - y); if (d < r2 && (!mejor || d < mejor.d)) mejor = { d, p, dia: s.dia }; }
      return mejor && (mejor.g ? { ...mejor.p, titulo: mejor.g.titulo, texto: mejor.g.fecha, ruta: mejor.g.ruta } : { ...mejor.p, titulo: `Día ${(mejor.dia! + 1).toLocaleString("es-MX")}`, texto: fechaConDia(fechaDelDia(mejor.dia!)) });
    };
    let sobre = "";
    const suelto = () => { if (!sobre) return; sobre = ""; c.classList.remove("sobre-estrella"); setElegida(null); };
    const mueve = (e: PointerEvent) => {
      if (!modo) { // con el mouse, la estrella dice su día al pasar por encima
        if (e.pointerType !== "mouse" || !md.current) return;
        const r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, s = (e.target as HTMLElement).closest("a,button") ? null : cerca(x, y, r.width, r.height, 22, 11);
        if (!s) return suelto();
        const k = s.x + "-" + s.y; if (k !== sobre) { sobre = k; c.classList.add("sobre-estrella"); setElegida({ ...s, flota: true }); }
        return;
      }
      const dx = e.clientX - x0;
      if (modo === "espera" && Math.abs(dx) > 14 && Math.abs(dx) > Math.abs(e.clientY - y0) * 1.4) { modo = "mueve"; setMoviendo(true); setElegida(null); toque(6); try { c.setPointerCapture(e.pointerId); } catch { /* nada */ } }
      if (modo === "mueve") { desfase.current = Math.max(-14, Math.min(14, base / 36e5 - (dx / c.clientWidth) * 15)) * 36e5 || 1; if (!cuadro) cuadro = requestAnimationFrame(() => { cuadro = 0; aplicar(); }); }
    };
    const suelta = (e: PointerEvent) => {
      const era = modo; modo = "";
      if (era === "mueve") {
        vuelve = window.setTimeout(() => { const ini = desfase.current, t0 = performance.now(); const paso = (n: number) => { if (modo) return; const q = Math.min(1, (n - t0) / 1100), s = 1 - Math.pow(1 - q, 3); desfase.current = ini * (1 - s); if (q < 1) { aplicar(); requestAnimationFrame(paso); } else { desfase.current = 0; aplicar(); setMoviendo(false); } }; requestAnimationFrame(paso); }, 1900);
      } else if (era === "espera" && e.type === "pointerup") {
        const r = c.getBoundingClientRect(), s = cerca(e.clientX - r.left, e.clientY - r.top, r.width, r.height, 24, 26);
        if (!s) { setElegida(null); return; }
        toque(8);
        if (sobre && s.ruta) { ir(s.ruta); return; }
        setElegida(s);
      }
    };
    c.addEventListener("pointerdown", baja); c.addEventListener("pointermove", mueve); c.addEventListener("pointerup", suelta); c.addEventListener("pointercancel", suelta); c.addEventListener("pointerleave", suelto);
    return () => { clearTimeout(vuelve); c.removeEventListener("pointerleave", suelto); c.removeEventListener("pointerdown", baja); c.removeEventListener("pointermove", mueve); c.removeEventListener("pointerup", suelta); c.removeEventListener("pointercancel", suelta); };
  }, [campo, aplicar, quieto]);

  const cuantas = Math.round({ despejado: 2, nubes: 5, nublado: 7, neblina: 4, lluvia: 7, tormenta: 7 }[clima?.tipo ?? "despejado"] * (medida ? 1 + medida.w / 900 : 1));
  const gris = { despejado: 0, nubes: .06, nublado: .42, neblina: .3, lluvia: .5, tormenta: .62 }[clima?.tipo ?? "despejado"];

  return (
    <div ref={caja} className={`mirador${moviendo ? " moviendo" : ""}${clima?.tipo === "neblina" ? " con-neblina" : ""}`} style={{ ...(alto ? { height: alto } : {}), ["--gris" as any]: gris }}>
      <div className="escena">
      <canvas ref={lienzo} className="estrellas" aria-hidden="true" />
      <div ref={sol} className="astro sol" aria-hidden="true"><i /></div>
      <div ref={luna} className="astro luna" aria-hidden="true">
        <svg viewBox="-1.05 -1.05 2.1 2.1"><circle r="1" fill="#6d67a8" opacity=".35" /><path ref={sombraLuna} fill="#fff8e2" /><g fill="#e6dcc0" opacity=".55"><circle cx="-.35" cy="-.2" r=".2" /><circle cx=".25" cy=".3" r=".26" /><circle cx=".35" cy="-.4" r=".13" /><circle cx="-.3" cy=".45" r=".12" /></g></svg>
      </div>
      <div className="gris" />
      <div className="nubes" aria-hidden="true">
        {Array.from({ length: cuantas }, (_, i) => { const w = 5 + semilla(i + 40) * 6, d = (80 + semilla(i + 50) * 90) * (medida ? 2 : 1); return <svg key={i} viewBox="0 0 120 50" style={{ width: `${w}rem`, top: `${medida ? 3 + semilla(i + 60) * 62 : 40 + semilla(i + 60) * 36}%`, opacity: .55 + semilla(i + 3) * .35, animationDuration: `${d}s`, animationDelay: `${-semilla(i + 70) * d}s` }}><path d="M18 46C4 46 2 30 15 28C14 14 32 9 40 19C47 4 72 4 77 21C89 14 104 21 101 32C114 33 114 46 101 46Z" /></svg>; })}
      </div>
      {!pc ? <Paisaje t={t} mascota={mascota} /> : medida && <Panorama {...medida} t={t} mascota={mascota} />}
      <div className="neblina" />
      <canvas ref={frente} className="frente" aria-hidden="true" />
      </div>
      {!pc ? <Flores t={t} /> : medida && <FloresPanorama {...medida} t={t} />}
      {mascota && alTocarMascota && <button ref={toca} type="button" className="toca" onClick={alTocarMascota} aria-label="Cuidar al hijito" />}
      <div className="saluda">{children}</div>
      <div ref={horaEl} className="hora" aria-hidden="true" />
      <AnimatePresence>
        {elegida && (
          <motion.button key={elegida.x + "-" + elegida.y} type="button" className={`estrella-dice${elegida.flota ? " flota" : ""}`} onClick={() => (elegida.ruta ? ir(elegida.ruta) : setElegida(null))}
            initial={{ opacity: 0, scale: .7, y: 8 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: .9 }} transition={{ type: "spring", damping: 20, stiffness: 420 }}
            style={{ left: Math.max(12, Math.min((caja.current?.clientWidth ?? 390) - 262, elegida.x - 20)), top: elegida.y + 14, transformOrigin: "20px 0" }}>
            {elegida.titulo && <b>{elegida.titulo}</b>}{elegida.texto}{elegida.ruta && <><br /><span>Ver ese recuerdo</span></>}
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
