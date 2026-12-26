/* Un prado para juntarle flores al otro y mandárselas en un florero */
import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, CloudSun, Download, Link2, Send, Sprout } from "lucide-react";
import { agregar, ahora } from "@/nube";
import { useYo } from "@/nube/sesion";
import { useClima } from "@/cielo/clima";
import { cabeza } from "@/corazon/flores";
import { atras, ir, sigoAqui } from "@/ruta";
import { Hoja } from "@/piezas/Hoja";
import { avisar, intentar } from "@/piezas/avisos";
import { fiesta } from "@/piezas/chispas";
import { toque } from "@/util/toque";
import { usePC } from "@/util/pc";
import { acomodar, aTexto, codificar, comoImagen, decodificar, JARRONES, MAX, svgRamo, tallo, type F, type RamoP } from "./florero";
import { Florero } from "./EnFlorero";
import { horaReal, montarPrado, type Hora, type Tiempo } from "./motor";
import "./prado.css";
import { contarle } from "@/avisos/cartero";

const HORAS: [string, string][] = [["ahora", "Ahorita"], ["amanecer", "Amanecer"], ["dia", "Día"], ["atardecer", "Atardecer"], ["noche", "Noche"]], TIEMPOS: [string, string][] = [["ahora", "Como está"], ["despejado", "Despejado"], ["nublado", "Nublado"], ["lluvia", "Lluvia"], ["neblina", "Neblina"], ["nieve", "Nieve"]];
const REAL: Record<string, Tiempo> = { despejado: "despejado", nubes: "despejado", nublado: "nublado", neblina: "neblina", lluvia: "lluvia", tormenta: "lluvia" };

export default function Prado({ partes }: { partes: string[] }) {
  const yo = useYo(), pc = usePC(), clima = useClima(), raiz = useRef<HTMLElement>(null), dock = useRef<HTMLSpanElement>(null), motor = useRef<ReturnType<typeof montarPrado> | null>(null), ramoRef = useRef<F[]>([]);
  const [ramo, setRamo] = useState<F[]>([]), [v, setV] = useState(0), [nota, setNota] = useState(""), [ver, setVer] = useState(false), [cielo, setCielo] = useState(false), [salta, setSalta] = useState(0), [va, setVa] = useState(false);
  const recibido = useMemo(() => { const m = /^r=([\w-]+)/.exec(partes[0] ?? ""); return m ? decodificar(m[1]) : null; }, [partes[0]]), [lee, setLee] = useState(!!recibido);
  const [c, setC] = useState<{ hora: string; clima: string }>(() => { try { return { hora: "ahora", clima: "ahora", ...JSON.parse(localStorage.getItem("nyl-prado") ?? "{}") }; } catch { return { hora: "ahora", clima: "ahora" }; } });
  ramoRef.current = ramo;
  useEffect(() => { const m = (motor.current = montarPrado(raiz.current!, { destino: () => dock.current, cabe: () => { const si = ramoRef.current.length < MAX; if (!si) avisar("Tu ramo ya está lleno"); return si; }, juntar: (t, cc) => { ramoRef.current = [...ramoRef.current, { t, c: cc }]; setRamo(ramoRef.current); }, llego: () => setSalta(n => n + 1) })); return () => { m.desmontar(); motor.current = null; }; }, []);
  useEffect(() => { const p = () => motor.current?.cielo(c.hora === "ahora" ? horaReal() : (c.hora as Hora), c.clima === "ahora" ? REAL[clima?.tipo ?? "despejado"] : (c.clima as Tiempo)); p(); try { localStorage.setItem("nyl-prado", JSON.stringify(c)); } catch { /* nada */ } const t = setInterval(p, 60e3); return () => clearInterval(t); }, [c, clima]);
  const abrir = () => { setRamo(acomodar(ramo.map(f => ({ ...f })))); setVer(true); }, r: RamoP = { v, n: nota.trim().slice(0, 280), d: yo.nombre, f: ramo };
  const vaciar = () => { setVer(false); setNota(""); setRamo([]); };
  async function mandar() { setVa(true); const ok = await intentar(agregar("buzon", { uid: yo.uid, nombre: yo.nombre, texto: r.n || "Un ramo del prado", creado: ahora(), florero: aTexto(r) })); setVa(false); if (ok) { contarle("ramo"); fiesta(6); avisar(`${yo.otro} lo va a encontrar en el buzón`); vaciar(); } }
  async function enlace() { const url = `${location.origin}${location.pathname}#/prado/r=${codificar(r)}`; try { if (navigator.share) await navigator.share({ title: "Un ramo para ti", text: `${yo.nombre} te juntó un ramo`, url }); else { await navigator.clipboard.writeText(url); avisar("Enlace copiado"); } } catch { /* cambió de idea */ } }
  async function bajar(x: RamoP, firma: string) { try { const b = await comoImagen(x, firma), a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "ramo-para-ti.jpg"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); } catch { avisar("No se pudo guardar la imagen"); } }
  const ult = ramo.slice(-3);
  return (
    <main className="prado" ref={raiz} data-hora={horaReal()} data-clima="despejado">
      {["amanecer", "dia", "atardecer", "noche"].map(h => <div key={h} className={`cielo c-${h}`} />)}<div className="gris" /><div className="estrellas-p" aria-hidden="true">{ESTRELLAS.map((s, i) => <i key={i} style={s} />)}</div><div className="astro sol" /><div className="astro luna-p" /><div className="nubes" aria-hidden="true" />
      <div className="paisaje-p" aria-hidden="true"><svg viewBox="0 0 400 320" preserveAspectRatio="none"><path className="m1" d="M0 70L22 50L40 58L66 26L84 38L104 22L128 46L150 40L176 12L198 30L214 26L240 50L262 34L290 8L314 30L330 26L356 44L378 32L400 42V110H0Z" /><path className="nv" d="M58 33L66 26L72 31L68 30L64 34ZM170 18L176 12L183 18L178 17L174 21ZM282 15L290 8L298 16L293 14L288 18Z" /><path className="m2" d="M0 76L30 58L58 70L92 44L120 62L150 56L184 36L214 58L244 50L276 62L306 42L338 60L370 52L400 64V120H0Z" /><path className="l1" d="M0 74C60 56 120 60 190 72C260 84 330 58 400 66V320H0Z" /><path className="l2" d="M0 98C80 80 160 96 240 90C310 85 360 74 400 82V320H0Z" /><path className="l3" d="M0 132C110 116 220 126 300 118C350 114 380 110 400 112V320H0Z" /></svg></div>
      <div className="niebla atras" /><div className="flores" /><div className="tinte" /><div className="tinte-clima" /><div className="niebla frente" /><canvas aria-hidden="true" /><div className="relampago" />
      <header><button type="button" className="redondo" onClick={() => atras("jugar")} aria-label="Regresar"><ChevronLeft strokeWidth={2.4} /></button><button type="button" className="redondo" onClick={() => setCielo(true)} aria-label="Cambiar la hora y el clima"><CloudSun /></button></header>
      <div className={`guia-p ${ramo.length ? "ya" : ""}`}><h1>Un ramo para {yo.otro}</h1><p>{pc ? "Dales clic a las flores, o arrastra el mouse sobre ellas para juntar varias." : "Pasa el dedo sobre las flores para juntarlas."}</p></div>
      <button type="button" className="dock" disabled={!ramo.length} onClick={abrir}><span className="ramito" ref={dock} key={salta}><svg viewBox="-30 -40 60 60" aria-hidden="true"><path d="M-6 18L-14 -6M0 18L0 -12M6 18L14 -6" stroke="#5b8a37" strokeWidth="2.400" strokeLinecap="round" />{[[-14, -10, .42], [14, -10, .42], [0, -18, .5]].map(([x, y, k], i) => ult[i] && <g key={i} transform={`translate(${x} ${y}) scale(${k})`} dangerouslySetInnerHTML={{ __html: cabeza(ult[i].t, ult[i].c) }} />)}<path d="M-12 6H12L8 20H-8Z" fill="var(--yo)" /></svg></span><span><strong>{ramo.length ? "Ver tu ramo" : "Tu ramo"}</strong><small>{ramo.length ? `${ramo.length} ${ramo.length === 1 ? "flor" : "flores"}` : "Todavía sin flores"}</small></span></button>

      <Hoja abierta={cielo} cerrar={() => setCielo(false)} titulo="El cielo del prado"><p style={{ fontWeight: 600, marginBottom: ".5rem" }}>Hora</p><div className="fichas" role="radiogroup" aria-label="Hora">{HORAS.map(([k, n]) => <button key={k} type="button" role="radio" className="ficha" aria-checked={c.hora === k} onClick={() => { setC({ ...c, hora: k }); toque(4); }}>{n}</button>)}</div><p style={{ fontWeight: 600, margin: "1.2rem 0 .5rem" }}>Clima</p><div className="fichas" role="radiogroup" aria-label="Clima">{TIEMPOS.map(([k, n]) => <button key={k} type="button" role="radio" className="ficha" aria-checked={c.clima === k} onClick={() => { setC({ ...c, clima: k }); toque(4); }}>{n}</button>)}</div></Hoja>

      <Hoja abierta={ver} cerrar={() => setVer(false)} titulo={`Para ${yo.otro}`}>
        <p className="tenue" style={{ marginTop: "-.4rem" }}>Arrastra las flores para acomodarlas. Tócalas para girarlas.</p>
        <Lienzo ramo={ramo} v={v} cambia={x => { setRamo(x); if (!x.length) setVer(false); }} />
        <div className="jarrones" role="radiogroup" aria-label="Florero">{JARRONES.map((j, i) => <button key={j.nombre} type="button" role="radio" aria-checked={v === i} onClick={() => { setV(i); toque(5); }}><svg viewBox="120 320 160 180" aria-hidden="true" dangerouslySetInnerHTML={{ __html: (j.atras ?? "") + j.frente }} /><span>{j.nombre}</span></button>)}</div>
        <textarea className="caja" style={{ minHeight: "4.400rem" }} value={nota} onChange={e => setNota(e.target.value)} maxLength={280} placeholder="Una tarjetita, si quieres" aria-label="Tarjetita" />
        <div style={{ display: "grid", gap: ".6rem", marginTop: ".9rem" }}><button type="button" className="boton ancho" disabled={va} onClick={mandar}><Send />Dejárselo en el buzón</button><div className="dos"><button type="button" className="boton suave" onClick={enlace}><Link2 />Enlace</button><button type="button" className="boton suave" onClick={() => bajar(r, `Para ${yo.otro}, de ${yo.nombre}`)}><Download />Imagen</button></div><button type="button" className="enlace" style={{ justifySelf: "center" }} onClick={vaciar}><Sprout />Empezar otro ramo</button></div>
      </Hoja>
      <Hoja abierta={lee && !!recibido} cerrar={() => { setLee(false); if (sigoAqui()) ir("prado", { reemplazar: true, paso: "nada" }); }} titulo="Un ramo para ti">{recibido && <><Florero v={recibido.v} f={recibido.f} abre />{recibido.n && <p className="nota-ramo">{recibido.n}</p>}<p className="tenue centro" style={{ margin: ".4rem 0 1rem" }}>{recibido.d || "Alguien"} juntó {recibido.f.length} {recibido.f.length === 1 ? "flor" : "flores"} para ti.</p><button type="button" className="boton suave ancho" onClick={() => bajar(recibido, `Con amor, ${recibido.d}`)}><Download />Guardarlo como imagen</button></>}</Hoja>
    </main>
  );
}
const ESTRELLAS = Array.from({ length: 60 }, (_, i) => ({ left: `${(i * 61.8) % 100}%`, top: `${(i * 37.3 + (i % 7) * 9) % 100}%`, animationDelay: `${(i % 9) * .35}s`, opacity: .35 + (i % 6) * .11, ...(i % 9 ? {} : { width: 3, height: 3 }) }));


function Lienzo({ ramo, v, cambia }: { ramo: F[]; v: number; cambia: (f: F[]) => void }) {
  const svg = useRef<SVGSVGElement>(null), m = useRef<{ i: number; g: SVGGElement; dx: number; dy: number; x0: number; y0: number; mov: boolean; f: F } | null>(null), [quita, setQuita] = useState(false), html = useMemo(() => svgRamo(ramo, v), [ramo, v]);
  const punto = (e: React.PointerEvent) => { const s = svg.current!, p = s.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(s.getScreenCTM()!.inverse()); };
  const baja = (e: React.PointerEvent) => { const g = (e.target as Element).closest<SVGGElement>(".fl"); if (!g) return; const i = +g.dataset.i!, p = punto(e); m.current = { i, g, dx: ramo[i].x! - p.x, dy: ramo[i].y! - p.y, x0: e.clientX, y0: e.clientY, mov: false, f: { ...ramo[i] } }; g.parentNode!.append(g); svg.current!.setPointerCapture(e.pointerId); };
  const mueve = (e: React.PointerEvent) => { const k = m.current; if (!k) return; if (Math.hypot(e.clientX - k.x0, e.clientY - k.y0) > 5) k.mov = true; if (!k.mov) return; const p = punto(e); k.f.x = Math.round(Math.max(40, Math.min(360, p.x + k.dx))); k.f.y = Math.round(Math.max(24, Math.min(506, p.y + k.dy))); k.g.setAttribute("transform", `translate(${k.f.x} ${k.f.y}) rotate(${k.f.g}) scale(${k.f.s})`); svg.current!.querySelector(`[data-s="${k.i}"]`)?.setAttribute("d", tallo({ ...k.f, y: Math.min(k.f.y!, 330) }, v)); setQuita(k.f.y! > 440); };
  const suelta = () => { const k = m.current; if (!k) return; m.current = null; setQuita(false); const l = ramo.slice(); toque(6); if (!k.mov) { l[k.i] = { ...k.f, g: ((k.f.g ?? 0) + 35) % 360 }; cambia(l); } else if (k.f.y! > 440) { l.splice(k.i, 1); cambia(l); avisar("Flor quitada"); } else { l[k.i] = { ...k.f, y: Math.min(k.f.y!, 330) }; cambia(l.sort((a, b) => a.y! - b.y!)); } };
  return <div className={`lienzo-r ${quita ? "quita" : ""}`}><svg ref={svg} className="florero" viewBox="30 0 340 512" onPointerDown={baja} onPointerMove={mueve} onPointerUp={suelta} onPointerCancel={suelta} dangerouslySetInnerHTML={{ __html: html }} /><p>Suéltala aquí para quitarla</p></div>;
}
