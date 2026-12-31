/* La barrita de abajo de un libro o un cuento: oírlo (con la voz de alguno de los dos o con el narrador),
   escoger la voz del narrador, ponerle sonidos de fondo y, en los cuentos, grabarlo. */
import { useEffect, useMemo, useRef, useState } from "react";
import { AudioLines, Check, CloudRain, FileAudio, Mic, Pause, Play, RotateCcw, Sparkles, Square, Trash2, Volume2, X } from "lucide-react";
import { Hoja } from "@/piezas/Hoja";
import { comoMejorar, esBonita, nombreVoz, ponGusto, probar, useLeer, useNarrador, VELOCIDADES } from "./narrador";
import { useYo } from "@/nube/sesion";
import { avisar, intentar } from "@/piezas/avisos";
import { fiesta } from "@/piezas/chispas";
import { cambia, dormir, pausa, toca, useDormir } from "@/dormir/motor";
import { toque } from "@/util/toque";
import { guardarVoz, quitarVoz, traerVoz, type Voz } from "./datos";
import { contarle } from "@/avisos/cartero";

const reloj = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const TOPE_MIN = 15, TOPE_MB = 7;

/* ---------- Con su voz ---------- */
function useVoz(clave: string, voz: Voz | undefined, titulo: string) {
  const a = useRef<HTMLAudioElement | null>(null), [e, setE] = useState({ listo: false, va: false, t: 0, mal: false });
  useEffect(() => {
    if (!voz) return; let vivo = true, url = ""; const x = new Audio(); a.current = x; x.preload = "auto"; setE({ listo: false, va: false, t: 0, mal: false });
    const pon = (y: Partial<typeof e>) => { if (vivo) setE(v => ({ ...v, ...y })); };
    x.onplay = () => pon({ va: true }); x.onpause = () => pon({ va: false }); x.ontimeupdate = () => pon({ t: x.currentTime }); x.onended = () => { x.currentTime = 0; pon({ va: false, t: 0 }); };
    traerVoz(clave, voz).then(b => { if (!vivo) return; url = URL.createObjectURL(b); x.src = url; pon({ listo: true }); }, () => pon({ mal: true }));
    return () => { vivo = false; x.pause(); x.removeAttribute("src"); if (url) URL.revokeObjectURL(url); a.current = null; };
  }, [clave, voz?.v]); // eslint-disable-line
  const toca = () => {
    const x = a.current; if (!x || !e.listo) return; if (!x.paused) return x.pause();
    x.play().catch(() => avisar("No se pudo reproducir", undefined, "error"));
    if ("mediaSession" in navigator) { navigator.mediaSession.metadata = new MediaMetadata({ title: titulo, artist: `Con la voz de ${voz!.por}`, album: "Cuentos para dormir" }); navigator.mediaSession.setActionHandler("play", () => { x.play(); }); navigator.mediaSession.setActionHandler("pause", () => x.pause()); }
  };
  return { ...e, toca, ir: (p: number) => { if (a.current && voz) a.current.currentTime = p * voz.seg; } };
}

export function Escuchar({ clave, titulo, texto, voz, grabar = true }: { clave: string; titulo: string; texto: string; voz?: Voz; grabar?: boolean }) {
  const yo = useYo(), l = useLeer(texto, clave), v = useVoz(clave, voz, titulo), d = useDormir(), [graba, setGraba] = useState(false), [voces, setVoces] = useState(false), { elegida } = useNarrador(), fondo = d.suena && !d.pausa;
  if (graba) return <Grabadora clave={clave} vieja={voz} cerrar={() => setGraba(false)} />;
  const va = voz ? v.va : l.va, p = voz ? v.t / Math.max(1, voz.seg) : l.p, quien = elegida ? nombreVoz(elegida).n : "el teléfono";
  return (
    <div className="oir">
      {(voz || l.hay) && <button type="button" className="oir-toca" data-mudo disabled={!!voz && !v.listo} onClick={() => { toque(8); voz ? v.toca() : l.toca(); }} aria-label={va ? "Pausa" : grabar ? "Oír el cuento" : "Oír el libro"}>{va ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}</button>}
      <div className="oir-medio">
        <b>{voz ? (voz.por === yo.nombre ? "Con tu voz" : `Con la voz de ${voz.por}`) : l.hay ? (l.va ? `Te lo lee ${quien}` : l.empezado ? "Seguir donde ibas" : grabar ? "Que me lo lea" : "Que me lo lean") : "Grábalo con tu voz"}</b>
        {voz ? <input type="range" className="oir-barra" min={0} max={1000} value={Math.round(Math.min(1, p) * 1000)} style={{ ["--p" as any]: Math.min(1, p) }} onChange={e => v.ir(Number(e.target.value) / 1000)} aria-label="Avance" />
          : l.hay ? <input type="range" className="oir-barra" min={0} max={1000} value={Math.round(Math.min(1, p) * 1000)} style={{ ["--p" as any]: Math.min(1, p) }} onChange={e => l.ir(Number(e.target.value) / 1000)} aria-label="Avance" /> : <i className="oir-barra" style={{ ["--p" as any]: p }} />}
        <small>{voz ? (v.mal ? "No cargó. Revisa tu internet" : v.listo ? `${reloj(v.t)} de ${reloj(voz.seg)}` : "Cargando…") : l.hay ? (l.va ? `Va en ${Math.round(p * 100)}%` : `Con la voz de ${quien}${grabar ? `, o grábalo para ${yo.otro}` : ""}`) : `O grábalo para que ${yo.otro} lo oiga con tu voz`}</small>
      </div>
      {!voz && l.hay && <button type="button" className="redondo" onClick={() => { toque(5); setVoces(true); }} aria-label="Escoger la voz del narrador"><Volume2 /></button>}
      <button type="button" className="redondo" data-mudo aria-pressed={fondo} onClick={() => { if (fondo) pausa(); else if (Object.keys(d.mezcla).length) toca(); else cambia({ lluvia: .5 }); }} aria-label={fondo ? "Quitar el sonido de fondo" : "Poner sonido de fondo"}><CloudRain /></button>
      {grabar && <button type="button" className="redondo" onClick={() => { if (l.va) l.toca(); if (v.va) v.toca(); setGraba(true); }} aria-label={voz ? "Cambiar la grabación" : "Grabarlo con tu voz"}><Mic /></button>}
      <Voces abierta={voces} cerrar={() => setVoces(false)} />
    </div>
  );
}

/** Escoger la voz del narrador y qué tan rápido lee */
function Voces({ abierta, cerrar }: { abierta: boolean; cerrar: () => void }) {
  const { gusto, voces, elegida } = useNarrador(), bonitas = voces.filter(esBonita).length;
  return (
    <Hoja abierta={abierta} cerrar={cerrar} titulo="La voz del narrador">
      <div className="fichas" role="radiogroup" aria-label="Velocidad" style={{ marginBottom: "1rem" }}>{VELOCIDADES.map(([n], i) => <button key={n} type="button" role="radio" className="ficha" aria-checked={gusto.vel === i} onClick={() => { toque(5); ponGusto({ vel: i }); }}>{n}</button>)}</div>
      {voces.length ? <ul className="narra-voces">{voces.map(v => { const { n, lugar } = nombreVoz(v), si = v.name === elegida?.name; return (
        <li key={v.name + v.lang}><button type="button" className="narra-voz" aria-pressed={si} onClick={() => { toque(6); ponGusto({ voz: v.name }); probar(v); }}>
          <span className="narra-palomita">{si && <Check strokeWidth={3} />}</span>
          <span className="narra-n"><b>{n}</b><small>{lugar}{esBonita(v) && <em><Sparkles />Muy natural</em>}</small></span>
          <Play className="narra-oir" fill="currentColor" />
        </button></li>); })}</ul>
        : <p className="tenue">Este aparato no tiene voces en español.</p>}
      <p className="tenue narra-tip">{bonitas ? "Toca una para oírla. Las que dicen Muy natural son las más bonitas. " : ""}{comoMejorar()}</p>
    </Hoja>
  );
}

const TIPOS = ["audio/mp4;codecs=mp4a.40.2", "audio/mp4", "audio/webm;codecs=opus", "audio/webm"];
/** Mientras graba se queda abajo, para poder ir leyendo el cuento */
function Grabadora({ clave, vieja, cerrar }: { clave: string; vieja?: Voz; cerrar: () => void }) {
  const yo = useYo(), [fase, setFase] = useState<"nada" | "graba" | "hecho">("nada"), [seg, setSeg] = useState(0), [va, setVa] = useState(""), [suena, setSuena] = useState(false), [nivel, setNivel] = useState(0);
  const m = useRef<MediaRecorder | null>(null), sale = useRef<() => void>(() => {}), blob = useRef<Blob | null>(null), a = useRef<HTMLAudioElement | null>(null), archivo = useRef<HTMLInputElement>(null), puede = typeof MediaRecorder !== "undefined" && !!navigator.mediaDevices?.getUserMedia;
  const tirar = () => { a.current?.pause(); if (a.current?.src) URL.revokeObjectURL(a.current.src); a.current = null; blob.current = null; setSuena(false); };
  useEffect(() => () => { sale.current(); m.current?.state === "recording" && m.current.stop(); tirar(); }, []); // eslint-disable-line
  const hecho = (b: Blob, s: number) => { blob.current = b; const x = new Audio(URL.createObjectURL(b)); x.onended = () => setSuena(false); a.current = x; setSeg(s); setFase("hecho"); };

  async function empezar() {
    tirar(); let s: MediaStream; try { s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); } catch { avisar("Falta darle permiso al micrófono", undefined, "error"); return; }
    if (dormir().suena && !dormir().pausa) pausa(); // que no se grabe la lluvia de fondo
    const tipo = TIPOS.find(t => MediaRecorder.isTypeSupported(t)), r = new MediaRecorder(s, { ...(tipo ? { mimeType: tipo } : {}), audioBitsPerSecond: 40_000 }), ps: Blob[] = [], t0 = Date.now(); m.current = r;
    let candado: any = null; (navigator as any).wakeLock?.request("screen").then((w: any) => { candado = w; }, () => {}); // que no se apague la pantalla mientras lee
    const ctx = new AudioContext(), an = ctx.createAnalyser(); an.fftSize = 256; ctx.createMediaStreamSource(s).connect(an); const d = new Uint8Array(an.frequencyBinCount);
    const id = window.setInterval(() => { const x = (Date.now() - t0) / 1000; setSeg(x); an.getByteTimeDomainData(d); let q = 0; for (const y of d) q = Math.max(q, Math.abs(y - 128)); setNivel(Math.min(1, q / 60)); if (x > TOPE_MIN * 60) r.stop(); }, 100);
    sale.current = () => { clearInterval(id); s.getTracks().forEach(t => t.stop()); ctx.close().catch(() => {}); candado?.release?.().catch?.(() => {}); sale.current = () => {}; };
    r.ondataavailable = e => { if (e.data.size) ps.push(e.data); }; r.onstop = () => { const x = (Date.now() - t0) / 1000; sale.current(); if (ps.length && x > .8) hecho(new Blob(ps, { type: r.mimeType || tipo || "audio/mp4" }), x); else setFase("nada"); };
    r.start(1000); toque(14); setSeg(0); setFase("graba");
  }
  async function deArchivo(f?: File) {
    if (!f) return; if (archivo.current) archivo.current.value = ""; if (f.size > TOPE_MB * 1048576) return avisar(`Ese audio pesa mucho. Que sea de menos de ${TOPE_MB} MB`, undefined, "error");
    const x = new Audio(), u = URL.createObjectURL(f); x.onloadedmetadata = () => { URL.revokeObjectURL(u); hecho(f, Number.isFinite(x.duration) ? x.duration : 60); }; x.onerror = () => avisar("Ese audio no se pudo abrir", undefined, "error"); x.src = u;
  }
  async function guardar() {
    if (!blob.current) return; if (!navigator.onLine) return avisar("Sin internet no se puede guardar. No cierres el cuento", undefined, "error"); a.current?.pause(); setSuena(false); setVa("Guardando…");
    const r = await intentar(guardarVoz(clave, blob.current, seg, yo.nombre, vieja, setVa).then(() => true)); setVa(""); if (r) { contarle("voz"); fiesta(5); avisar(`Listo. ${yo.otro} ya puede oírlo con tu voz`, undefined, "listo"); cerrar(); }
  }
  return (
    <div className="oir grabando" data-fase={fase}>
      <input ref={archivo} type="file" accept="audio/*,.m4a,.mp3" hidden onChange={e => deArchivo(e.target.files?.[0])} />
      {fase === "graba" ? <button type="button" className="oir-toca roja" data-mudo onClick={() => m.current?.stop()} aria-label="Terminar de grabar" style={{ ["--n" as any]: nivel }}><Square fill="currentColor" /></button>
        : fase === "hecho" ? <button type="button" className="oir-toca" data-mudo onClick={() => { const x = a.current!; if (suena) { x.pause(); setSuena(false); } else { x.currentTime = 0; x.play().then(() => setSuena(true), () => {}); } }} aria-label={suena ? "Pausa" : "Oír cómo quedó"}>{suena ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}</button>
          : <button type="button" className="oir-toca roja" data-mudo disabled={!puede} onClick={empezar} aria-label="Empezar a grabar"><Mic /></button>}
      <div className="oir-medio">
        <b>{fase === "graba" ? reloj(seg) : fase === "hecho" ? "¿Cómo quedó?" : "Grábalo con tu voz"}</b>
        <small>{fase === "graba" ? "Léelo con calma. Toca el cuadro al terminar" : fase === "hecho" ? `Dura ${reloj(seg)}` : puede ? `Toca el micrófono y ve leyendo. ${yo.otro} lo oye antes de dormir` : "Aquí no se puede grabar, pero puedes subir un audio"}</small>
        {fase === "hecho" && <div className="oir-botones"><button type="button" className="boton chiquito" disabled={!!va} onClick={guardar}>{va || "Guardar"}</button><button type="button" className="boton suave chiquito" disabled={!!va} onClick={() => { tirar(); setFase("nada"); }}><RotateCcw />Otra vez</button></div>}
        {fase === "nada" && <div className="oir-botones"><button type="button" className="boton suave chiquito" onClick={() => archivo.current?.click()}><FileAudio />Subir un audio</button>{vieja && <button type="button" className="boton peligro chiquito" onClick={() => { intentar(quitarVoz(clave, vieja).then(() => true), "Grabación quitada").then(r => { if (r) cerrar(); }); }}><Trash2 />Quitar la de ahora</button>}</div>}
      </div>
      {fase !== "graba" && <button type="button" className="redondo" onClick={cerrar} aria-label="Dejar de grabar"><X /></button>}
      {fase === "graba" && <AudioLines className="ondas" style={{ opacity: .35 + nivel * .65 }} aria-hidden="true" />}
    </div>
  );
}
