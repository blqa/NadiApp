/* Para dormir: una mezcla de sonidos que se apaga sola */
import { useEffect, useMemo, useRef, useState } from "react";
import { AlarmClock, Bookmark, BookmarkCheck, ChevronLeft, LockKeyhole, Moon, Pause, Play } from "lucide-react";
import { agregar, ahora, mio, quitar, useCol } from "@/nube";
import { useYo } from "@/nube/sesion";
import { ir } from "@/ruta";
import { atras } from "@/ruta";
import { avisar, intentar } from "@/piezas/avisos";
import { Hoja, Seguro } from "@/piezas/Hoja";
import { useAcompanante } from "@/jugar/cuidar";
import { toque } from "@/util/toque";
import { usePC } from "@/util/pc";
import { al, apagarEn, calienta, cambia, faltan, nivel, pausa, TACTIL, toca, useDormir } from "./motor";
import { COLOR, Icono, Racimo } from "./iconos";
import { CREDITOS, deLaCasa, GRUPOS, iguales, nombreDe, SONIDOS, type Hecha, type Id, type Mezcla } from "./sonidos";
import { aLas, cuanto, useCadaSegundo } from "./tiempo";
import { Ventanal } from "./Ventanal";
import { Juntos } from "./Juntos";
import "./dormir.css";

const TIEMPOS = [15, 30, 45, 60, 90, 120, 240, 480];
type Guardada = { n: string; m: Mezcla; at?: unknown };

export default function Dormir() {
  const yo = useYo(), d = useDormir(), pc = usePC(), h = useAcompanante(), [otro, setOtro] = useState(false), [guardar, setGuardar] = useState(false), [borra, setBorra] = useState(false), [negro, setNegro] = useState(false);
  useCadaSegundo(d.suena && !d.pausa);
  const mias = useCol<Guardada>(`${mio()}/dormir`).valor, casa = useMemo(() => deLaCasa(yo.otro), [yo.otro]);
  const hechas: Hecha[] = [...(mias ?? []).filter(x => x.m && x.n), ...casa], nombre = nombreDe(d.mezcla, hechas), mia = mias?.find(x => x.m && iguales(x.m, d.mezcla));
  const falta = faltan(d), va = d.suena && !d.pausa, vacia = !Object.keys(d.mezcla).length;
  /* Que lo escogido se vea aunque esté al final del renglón */
  useEffect(() => { document.querySelectorAll<HTMLElement>(".d-mezclas, .d-controles .fichas").forEach(r => { const x = r.querySelector<HTMLElement>("[aria-pressed=true], [aria-checked=true]"); if (x) r.scrollLeft = x.offsetLeft - r.offsetLeft - (r.clientWidth - x.offsetWidth) / 2; }); }, [mias === undefined]);
  useEffect(() => { calienta(); return al("falla", id => avisar(`No se pudo bajar ${SONIDOS[id!].n.toLowerCase()}. Revisa tu internet.`)); }, []);

  const estado = d.pausa ? "En pausa" : d.suena ? (d.fin == null ? "Suena hasta que tú la apagues" : `Se apaga ${aLas(d.fin)}`) : vacia ? "Toca un sonido para empezar" : d.seApago && Date.now() - d.seApago < 10 * 36e5 ? `Se apagó sola ${aLas(d.seApago)}` : d.minutos == null ? "Suena hasta que tú la apagues" : `Suena ${cuanto(d.minutos)} y se apaga sola`;
  const mando = (
    <div className={pc ? "d-mando" : "d-mando abajo"}>
      <button type="button" className="d-lado" onClick={() => { toque(6); setOtro(true); }}><AlarmClock /><span><b>{d.suena && falta != null ? cuanto(Math.ceil(falta / 60e3)) : d.minutos == null ? "Sin apagar" : cuanto(d.minutos)}</b><small>{d.minutos == null ? "Ponerle tiempo" : "y se apaga"}</small></span></button>
      <button type="button" className="d-play" disabled={vacia} onClick={() => { toque(12); if (va) pausa(); else toca(); }} aria-label={va ? "Ponerle pausa" : "Que suene"}>{va ? <Pause fill="currentColor" strokeWidth={1} /> : <Play fill="currentColor" strokeWidth={1.500} />}</button>
      <button type="button" className="d-lado" disabled={vacia} onClick={() => { toque(6); if (mia) setBorra(true); else setGuardar(true); }}>{mia ? <BookmarkCheck /> : <Bookmark />}<span><b>{mia ? "Guardada" : "Guardar"}</b><small>{mia ? "en tus mezclas" : "esta mezcla"}</small></span></button>
    </div>
  );
  return (
    <main className={va ? "dormir va" : "dormir"}>
      <div className="d-cuarto">
        <Ventanal m={d.mezcla} suena={va} p={d.suena && falta != null && d.cuenta ? 1 - falta / d.cuenta : null} hijo={h}>
          {!pc && <header><button type="button" className="redondo" onClick={() => atras("yo")} aria-label="Regresar"><ChevronLeft strokeWidth={2.400} /></button><button type="button" className="redondo" onClick={() => { toque(6); setNegro(true); }} aria-label="Oscurecer la pantalla"><Moon /></button></header>}
        </Ventanal>
        <div className="d-dice"><h1>{vacia ? "Para dormir" : nombre}</h1><p>{estado}</p>
          {TACTIL && !pc && va && <p className="d-candado" data-listo={d.fase === "listo" || undefined}><LockKeyhole />{d.fase === "listo" ? "Ya puedes bloquear el teléfono" : "Espera tantito para bloquear el teléfono"}</p>}
          <Juntos />
        </div>
        {pc && mando}
      </div>
      <div className="d-controles">
        <section><h2>Que se apague en</h2>
          <div className="fichas corre" role="radiogroup" aria-label="Que se apague en">
            {TIEMPOS.map(t => <button key={t} type="button" role="radio" className="ficha" aria-checked={d.minutos === t} onClick={() => { toque(6); apagarEn(t); }}>{cuanto(t)}</button>)}
            <button type="button" role="radio" className="ficha" aria-checked={d.minutos != null && !TIEMPOS.includes(d.minutos)} onClick={() => { toque(6); setOtro(true); }}>{d.minutos != null && !TIEMPOS.includes(d.minutos) ? cuanto(d.minutos) : "Otro tiempo"}</button>
            <button type="button" role="radio" className="ficha" aria-checked={d.minutos == null} onClick={() => { toque(6); apagarEn(null); }}>Que no se apague</button>
          </div>
        </section>
        <section><h2>Mezclas</h2>
          <div className="d-mezclas">{hechas.map(x => <button key={x.id} type="button" aria-pressed={iguales(x.m, d.mezcla)} onClick={() => { toque(8); cambia(x.m); }}><Racimo ids={(Object.entries(x.m) as [Id, number][]).sort((a, b) => b[1] - a[1]).map(([k]) => k)} /><span>{x.n}</span></button>)}</div>
        </section>
        <button type="button" className="d-cuento" onClick={() => ir("biblioteca/cuentos")}><svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 18C24 11 13 10 5 12V50C13 48 24 49 32 56C40 49 51 48 59 50V12C51 10 40 11 32 18Z" fill="#fff6dc" /><path d="M32 18V56" stroke="#c9b48a" strokeWidth="2.500" /><path d="M46 21A8 8 0 1 0 51 34A7 7 0 0 1 46 21Z" fill="#ffb62e" /><path d="M12 24H24M12 31H24M12 38H20" stroke="#c9b48a" strokeWidth="2.500" strokeLinecap="round" /></svg><span><b>¿Un cuento antes?</b><small>Que te lo lean con sonidos de fondo</small></span></button>
        <section className="d-hazla"><h2>Haz la tuya</h2><p className="tenue">Toca un sonido para prenderlo. Deslízalo para subirle o bajarle.</p>
          {GRUPOS.map(g => <div key={g.n} className="d-grupo"><h3>{g.n}</h3><div className="d-sonidos">{g.ids.map(id => <Sonido key={id} id={id} v={d.mezcla[id] ?? 0} baja={d.bajando.includes(id)} />)}</div></div>)}
        </section>
        <details className="d-creditos"><summary>De quién son las grabaciones</summary><ul>{CREDITOS.map(([s, a, l, u]) => <li key={s}><a href={u} target="_blank" rel="noopener noreferrer">{s}</a>, de {a} ({/^CC/.test(l) ? <a href="https://creativecommons.org/licenses/" target="_blank" rel="noopener noreferrer">{l}</a> : l})</li>)}</ul><p>Las juntaron en Blanket, con ediciones de Porrumentzio. Aquí se volvieron a recortar y se emparejaron. Todo lo demás se inventó para NadiApp.</p></details>
      </div>
      {!pc && mando}
      <Cuando abierta={otro} cerrar={() => setOtro(false)} />
      <Guardar abierta={guardar} cerrar={() => setGuardar(false)} m={d.mezcla} sugiere={nombreDe(d.mezcla)} />
      <Seguro abierta={borra} cerrar={() => setBorra(false)} titulo={`¿Quitar “${mia?.n ?? ""}”?`} texto="Se quita de tus mezclas. Los sonidos se quedan como están." si="Quitarla" hacer={() => { if (mia) intentar(quitar(`${mio()}/dormir/${mia.id}`), "Ya no está en tus mezclas"); }} />
      {negro && <Negro salir={() => setNegro(false)} />}
    </main>
  );
}

/** Un sonido: se toca para prenderlo y se desliza para subirle */
const ultimo: Partial<Record<Id, number>> = {};
function Sonido({ id, v, baja }: { id: Id; v: number; baja: boolean }) {
  const de = useRef<{ x: number; y: number; v: number; w: number; mueve: boolean } | null>(null), jalo = useRef(false), [agarra, setAgarra] = useState(false), s = SONIDOS[id];
  if (v) ultimo[id] = v;
  const alterna = () => { toque(v ? 5 : 10); nivel(id, v ? 0 : ultimo[id] ?? .6); };
  return (
    <button type="button" className={`d-sonido${v ? " si" : ""}${baja ? " baja" : ""}${agarra ? " agarra" : ""}`} role="slider" aria-label={s.n} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(v * 100)} aria-valuetext={v ? `${Math.round(v * 100)} por ciento` : "apagado"}
      style={{ ["--v" as any]: v, ...(v ? { ["--a" as any]: COLOR[id][0], ["--b" as any]: COLOR[id][1] } : {}) }}
      onPointerDown={e => { if (e.button) return; jalo.current = false; de.current = { x: e.clientX, y: e.clientY, v, w: e.currentTarget.clientWidth, mueve: false }; }}
      onPointerMove={e => {
        const p = de.current; if (!p) return; const dx = e.clientX - p.x;
        if (!p.mueve) { if (Math.abs(dx) < 7 || Math.abs(dx) < Math.abs(e.clientY - p.y)) return; p.mueve = jalo.current = true; p.x = e.clientX; setAgarra(true); try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* ya se soltó */ } return; }
        const n = Math.min(1, Math.max(0, p.v + dx / p.w)), z = n < .05 ? 0 : Math.round(n * 100) / 100; if ((z === 0) !== (v === 0) || (z === 1 && v !== 1)) toque(5); if (z !== v) nivel(id, z);
      }}
      onPointerUp={() => { de.current = null; setAgarra(false); setTimeout(() => { jalo.current = false; }, 60); }} onPointerCancel={() => { de.current = null; setAgarra(false); }}
      onClick={() => { if (jalo.current) { jalo.current = false; return; } alterna(); }}
      onKeyDown={e => { const a = e.key === "ArrowRight" || e.key === "ArrowUp" ? .05 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -.05 : 0; if (!a) return; e.preventDefault(); const n = Math.min(1, v + a); nivel(id, n < .05 ? 0 : Math.round(n * 100) / 100); }}>
      <Icono id={id} /><span>{s.n}</span>
    </button>
  );
}

/* De 5 minutos a 10 horas: al principio de 5 en 5 y luego con pasos más grandes */
const ESCALA = [...Array.from({ length: 12 }, (_, i) => 5 + i * 5), ...Array.from({ length: 12 }, (_, i) => 70 + i * 10), ...Array.from({ length: 28 }, (_, i) => 195 + i * 15)];
function Cuando({ abierta, cerrar }: { abierta: boolean; cerrar: () => void }) {
  const d = useDormir(), [min, setMin] = useState(45), i = ESCALA.reduce((m, x, k) => (Math.abs(x - min) < Math.abs(ESCALA[m] - min) ? k : m), 0), dos = (n: number) => String(n).padStart(2, "0"), f = new Date(Date.now() + min * 60e3);
  useEffect(() => { if (abierta) setMin(d.minutos ?? 45); }, [abierta]); // eslint-disable-line
  return (
    <Hoja abierta={abierta} cerrar={cerrar} titulo="¿En cuánto se apaga?" clase="d-hoja">
      <p className="d-reloj"><b>{cuanto(min)}</b><span>Se apaga {aLas(+f)}</span></p>
      <input type="range" className="d-rango" min={0} max={ESCALA.length - 1} value={i} style={{ ["--v" as any]: i / (ESCALA.length - 1) }} aria-label="En cuánto se apaga" aria-valuetext={cuanto(min)} onChange={e => { const n = ESCALA[+e.target.value]; if (n !== min) { setMin(n); toque(3); } }} />
      <label className="campo"><span>O dile a qué hora</span><input type="time" className="caja" value={`${dos(f.getHours())}:${dos(f.getMinutes())}`} onChange={e => { const [a, b] = e.target.value.split(":").map(Number); if (Number.isNaN(a) || Number.isNaN(b)) return; const x = new Date(); x.setHours(a, b, 0, 0); let n = Math.round((+x - Date.now()) / 60e3); if (n <= 0) n += 1440; setMin(n); }} /></label>
      <button type="button" className="boton ancho" onClick={() => { apagarEn(min); toque(10); cerrar(); avisar(`Se apaga en ${cuanto(min)}`); }}>Listo</button>
    </Hoja>
  );
}
function Guardar({ abierta, cerrar, m, sugiere }: { abierta: boolean; cerrar: () => void; m: Mezcla; sugiere: string }) {
  const [n, setN] = useState("");
  useEffect(() => { if (abierta) setN(sugiere); }, [abierta]); // eslint-disable-line
  return (
    <Hoja abierta={abierta} cerrar={cerrar} titulo="Guardar mezcla" clase="d-hoja">
      <form onSubmit={e => { e.preventDefault(); const t = n.trim(); if (!t) return; intentar(agregar(`${mio()}/dormir`, { n: t.slice(0, 40), m, at: ahora() }), "Guardada en tus mezclas"); toque([10, 40, 14]); cerrar(); }}>
        <label className="campo"><span>¿Cómo se llama?</span><input className="caja" value={n} maxLength={40} onChange={e => setN(e.target.value)} enterKeyHint="done" autoComplete="off" /></label>
        <button type="submit" className="boton ancho" disabled={!n.trim()}>Guardar</button>
      </form>
    </Hoja>
  );
}

/** La pantalla negra con un relojito: para dejar el teléfono en el buró sin que alumbre */
function Negro({ salir }: { salir: () => void }) {
  const d = useDormir(), [pista, setPista] = useState(true), una = useRef(0), falta = faltan(d); useCadaSegundo(true);
  useEffect(() => { const t = setTimeout(() => setPista(false), 3500); return () => clearTimeout(t); }, [pista]);
  useEffect(() => {
    let w: any = null, vive = true; const pide = () => (navigator as any).wakeLock?.request("screen").then((x: any) => { if (vive) w = x; else x.release(); }).catch(() => {}); pide();
    const v = () => { if (!document.hidden) pide(); }, t = (e: KeyboardEvent) => { if (e.key === "Escape") salir(); }; document.addEventListener("visibilitychange", v); addEventListener("keydown", t); const o = document.documentElement.style.overflow; document.documentElement.style.overflow = "hidden";
    return () => { vive = false; w?.release?.(); document.removeEventListener("visibilitychange", v); removeEventListener("keydown", t); document.documentElement.style.overflow = o; };
  }, []); // eslint-disable-line
  const f = new Date();
  return <button type="button" className="d-negro" data-mudo onClick={() => { const n = Date.now(); if (n - una.current < 450) salir(); else { una.current = n; setPista(true); } }} aria-label="Pantalla oscura. Toca dos veces para salir"><span style={{ transform: `translate(${(f.getMinutes() % 7) * 4 - 12}px, ${(f.getMinutes() % 11) * 6 - 30}px)` }}><b>{f.toLocaleTimeString("es-MX", { hour: "numeric", minute: "2-digit" }).replace(/\s*[ap]\.?\s*m\.?/i, "")}</b><small data-ver={pista || undefined}>{d.suena && falta != null ? `Se apaga en ${cuanto(Math.ceil(falta / 60e3))}. ` : ""}Toca dos veces para salir</small></span></button>;
}
