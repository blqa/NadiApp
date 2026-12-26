/* El motor de los sonidos para dormir.

   Suena de dos maneras:
   - EN VIVO, mientras se mueven los sonidos: cada uno por su cuenta (Web Audio), así el cambio se oye al instante.
   - LISTO, un momento después y solo en teléfono y tablet: todo ya junto en un archivo de 3 minutos que toca una
     etiqueta <audio>. El iPhone calla lo que suena en vivo cuando se bloquea la pantalla, pero no un <audio>.
     Hay dos (A y B) con el mismo archivo: antes de que uno acabe entra el otro, encimados, y no se nota la vuelta.

   En iPhone tampoco se le puede bajar el volumen a un <audio>. Por eso, para apagarse poquito a poco, el final se
   hace aparte (F): otro archivo que ya trae la bajada, y que entra solo cuando le toca. */
import { useSyncExternalStore } from "react";
import { aWav, ganancias, ORILLA, relevo, ruido, silencio, SR, suave, type Canales, type Golpe, type Pista } from "./mezclar";
import { deLaCasa, nombreDe, SONIDOS, TRUENOS, type Id, type Mezcla } from "./sonidos";
import { sesion } from "@/nube/sesion";

/** Segundos: cuánto dura el archivo, cuánto se enciman las vueltas y cuánto tarda en apagarse */
const T = { vuelta: 186, cruce: 6, baja: 180 };
const ENSAYO = import.meta.env.MODE === "prueba" ? (globalThis as any).__dormir ?? JSON.parse(localStorage.getItem("prueba-dormir") ?? "null") : null;
if (ENSAYO) Object.assign(T, ENSAYO);
const SALTO = () => T.vuelta - T.cruce;
/** Solo lo que se bloquea con la mano: teléfonos y tablets */
export const TACTIL = matchMedia("(pointer: coarse)").matches || !!ENSAYO?.tactil;

export interface Dormir {
  suena: boolean; pausa: boolean;
  /** "listo": ya se puede bloquear el teléfono */
  fase: "" | "vivo" | "listo";
  mezcla: Mezcla;
  /** En cuántos minutos se apaga. null: no se apaga */
  minutos: number | null;
  /** A qué hora se apaga (ms) y de cuánto era la cuenta */
  fin: number | null; cuenta: number;
  /** Lo que faltaba cuando se le puso pausa */
  queda: number | null;
  bajando: Id[];
  /** Cuándo se apagó solo */
  seApago: number | null;
}
const GUARDA = "nadiapp-dormir";
const antes = (() => { try { return JSON.parse(localStorage.getItem(GUARDA) ?? "null") as { m?: Mezcla; min?: number | null } | null; } catch { return null; } })();
const limpia = (m?: Mezcla): Mezcla => Object.fromEntries(Object.entries(m ?? {}).filter(([k, v]) => k in SONIDOS && typeof v === "number" && v > 0 && v <= 1));
let e: Dormir = { suena: false, pausa: false, fase: "", mezcla: Object.keys(limpia(antes?.m)).length ? limpia(antes?.m) : { lluvia: .65, cafe: .3 }, minutos: antes?.min === undefined ? 45 : antes.min, fin: null, cuenta: 0, queda: null, bajando: [], seApago: null };
const oyentes = new Set<() => void>();
const pon = (c: Partial<Dormir>) => { e = { ...e, ...c }; oyentes.forEach(f => f()); };
const recuerda = () => { try { localStorage.setItem(GUARDA, JSON.stringify({ m: e.mezcla, min: e.minutos })); } catch { /* sin espacio */ } };
export const useDormir = () => useSyncExternalStore(f => { oyentes.add(f); return () => oyentes.delete(f); }, () => e);
export const dormir = () => e;
/** Cuánto falta para apagarse, en ms. null: no se apaga */
export const faltan = (d = e) => (d.pausa ? d.queda : d.fin == null ? null : Math.max(0, d.fin - Date.now()));

/* Avisos para el dibujo: cae un rayo; o para la pantalla: un sonido no se pudo bajar */
type Que = "rayo" | "falla"; const escuchan = new Map<Que, Set<(id?: Id) => void>>([["rayo", new Set()], ["falla", new Set()]]);
export const al = (q: Que, f: (id?: Id) => void) => { escuchan.get(q)!.add(f); return () => { escuchan.get(q)!.delete(f); }; };
const avisa = (q: Que, id?: Id) => escuchan.get(q)!.forEach(f => f(id));

/* ---------- Los sonidos ---------- */
interface Dato { d: Canales; ini: number; n: number; buf: AudioBuffer; golpes?: { d: Canales; ini: number; n: number; buf: AudioBuffer }[] }
const MP3 = import.meta.glob<string>("./mp3/*.mp3", { eager: true, query: "?url", import: "default" });
const datos = new Map<Id, Promise<Dato>>();
async function abre(n: string): Promise<AudioBuffer> {
  const r = await fetch(MP3[`./mp3/${n}.mp3`]); if (!r.ok) throw new Error(n + ": " + r.status);
  return new OfflineAudioContext(2, 1, SR).decodeAudioData(await r.arrayBuffer());
}
const lados = (b: AudioBuffer): Canales => [b.getChannelData(0), b.getChannelData(b.numberOfChannels > 1 ? 1 : 0)];
async function baja(id: Id): Promise<Dato> {
  const s = SONIDOS[id];
  if (s.ruido) { const r = ruido(s.ruido, s.seg), buf = new AudioBuffer({ numberOfChannels: 2, length: r.d[0].length, sampleRate: SR }); r.d.forEach((x, i) => buf.copyToChannel(x as Float32Array<ArrayBuffer>, i)); return { ...r, buf }; }
  const [buf, tr] = await Promise.all([abre(id), id === "tormenta" ? abre("truenos") : null]);
  return { d: lados(buf), ini: Math.floor(ORILLA * SR), n: Math.round(s.seg * SR), buf, golpes: tr ? Array.from({ length: TRUENOS.cuantos }, (_, i) => ({ d: lados(tr), ini: i * TRUENOS.cada * SR, n: TRUENOS.dura * SR, buf: tr })) : undefined };
}
/** Baja un sonido (o lo inventa) y lo deja a la mano. Los que ya no se usan se sueltan para no llenar la memoria */
export function trae(id: Id): Promise<Dato> {
  let p = datos.get(id);
  if (p) { datos.delete(id); datos.set(id, p); return p; }
  p = baja(id); datos.set(id, p); p.catch(() => datos.delete(id));
  for (const k of [...datos.keys()]) { if (datos.size <= 6) break; if (!e.mezcla[k] && k !== id) datos.delete(k); }
  return p;
}
/** Adelanta la bajada de lo que ya estaba escogido */
export const calienta = () => { (Object.keys(e.mezcla) as Id[]).forEach(id => { trae(id).catch(() => {}); }); };

/* ---------- En vivo ---------- */
interface Capa { dato: Dato; g: GainNode; f: AudioBufferSourceNode; t0: number; fase: number; reloj: number; golpe?: AudioBufferSourceNode }
let ctx: AudioContext | null = null, maestro: GainNode | null = null, vivo = false, dormirCtx = 0, otroCtx = 0;
const capas = new Map<Id, Capa>(), pidiendo = new Set<Id>();

function abreCtx() {
  if (!ctx || ctx.state === "closed") {
    ctx = new AudioContext({ latencyHint: "playback" }); maestro = ctx.createGain(); maestro.gain.value = 0;
    const w = ctx.createWaveShaper(); w.curve = Float32Array.from({ length: 2049 }, (_, i) => suave(i / 1024 - 1)); maestro.connect(w); w.connect(ctx.destination); capas.clear();
  }
  clearTimeout(dormirCtx); const c = ctx;
  if (c.state !== "running") {
    c.resume().catch(() => {});
    /* A veces el iPhone, al volver de otra app, ya no lo despierta: se cambia por uno nuevo */
    setTimeout(() => { if (ctx === c && vivo && c.state !== "running" && !document.hidden && Date.now() - otroCtx > 8000) { otroCtx = Date.now(); [...capas.values()].forEach(k => clearTimeout(k.reloj)); capas.clear(); c.close().catch(() => {}); ctx = null; vivo = false; aVivo(); } }, 1300);
  }
  return c;
}
/** Espera a que lo de en vivo de verdad esté sonando */
const corriendo = async () => { for (let i = 0; i < 28 && ctx?.state !== "running"; i++) await new Promise(ok => setTimeout(ok, 50)); };
const sube = (p: AudioParam, a: number, seg: number) => { const t = ctx!.currentTime; p.cancelScheduledValues(t); p.setValueAtTime(p.value, t); p.linearRampToValueAtTime(a, t + seg); };
/** En qué segundo de su vuelta va un sonido */
const donde = (id: Id, k: Capa, en = 0) => (((k.fase + ctx!.currentTime - k.t0 + en) % SONIDOS[id].seg) + SONIDOS[id].seg) % SONIDOS[id].seg;

function ponCapa(id: Id, dato: Dato, g: number) {
  const c = ctx!, k: Capa = { dato, g: c.createGain(), f: c.createBufferSource(), t0: c.currentTime, fase: vieneDe(id) ?? (SONIDOS[id].ritmo ? 0 : Math.random() * SONIDOS[id].seg), reloj: 0 };
  k.f.buffer = dato.buf; k.f.loop = true; k.f.loopStart = dato.ini / SR; k.f.loopEnd = (dato.ini + dato.n) / SR; k.g.gain.value = 0;
  k.f.connect(k.g); k.g.connect(maestro!); k.f.start(0, dato.ini / SR + k.fase); sube(k.g.gain, g, SONIDOS[id].ritmo ? .12 : .5); capas.set(id, k);
  if (dato.golpes) truena(k, 1.4 + Math.random());
}
/** Los truenos en vivo caen cuando quieren. Primero se ve la luz y luego se oye */
function truena(k: Capa, espera: number) {
  k.reloj = window.setTimeout(() => {
    avisa("rayo");
    k.reloj = window.setTimeout(() => {
      const q = k.dato.golpes![Math.floor(Math.random() * k.dato.golpes!.length)], f = ctx!.createBufferSource(), g = ctx!.createGain();
      f.buffer = q.buf; g.gain.value = .7 + Math.random() * .3; f.connect(g); g.connect(k.g); f.start(0, q.ini / SR, q.n / SR); k.golpe = f; truena(k, 15 + Math.random() * 22);
    }, 900);
  }, espera * 1000);
}
function quitaCapa(id: Id, seg = .35) {
  const k = capas.get(id); if (!k) return; capas.delete(id); clearTimeout(k.reloj); sube(k.g.gain, 0, seg);
  setTimeout(() => { try { k.f.stop(); k.golpe?.stop(); } catch { /* ya */ } k.g.disconnect(); }, seg * 1000 + 80);
}
/** Deja lo que suena en vivo igual que la mezcla */
function afina() {
  if (!vivo) return; const g = ganancias(e.mezcla);
  [...capas.keys()].forEach(id => { if (!g[id]) quitaCapa(id); });
  for (const id of Object.keys(g) as Id[]) {
    const k = capas.get(id); if (k) { sube(k.g.gain, g[id], .12); if (k.dato.golpes && !k.reloj) truena(k, 2 + Math.random() * 4); continue; }
    if (pidiendo.has(id)) continue; pidiendo.add(id); let ya = false; setTimeout(() => { if (!ya) pon({ bajando: [...pidiendo] }); }, 160);
    trae(id).then(d => { if (vivo && e.suena && !e.pausa && e.mezcla[id] && !capas.has(id)) ponCapa(id, d, ganancias(e.mezcla)[id]); },
      er => { console.warn("sonido", id, er); const m = { ...e.mezcla }; delete m[id]; pon({ mezcla: m }); avisa("falla", id); if (!Object.keys(m).length) apaga(); })
      .finally(() => { ya = true; pidiendo.delete(id); if (e.bajando.length) pon({ bajando: [...pidiendo] }); });
  }
}
function aVivo() {
  abreCtx(); if (!vivo) { vivo = true; sube(maestro!.gain, 1, .1); } if (e.fase !== "vivo") pon({ fase: "vivo" }); afina();
}
/** Calla lo que suena en vivo. seg: en cuánto tiempo */
function callaVivo(seg = .25) {
  if (!vivo || !ctx) return; vivo = false; sube(maestro!.gain, 0, seg); const c = ctx;
  setTimeout(() => { if (!vivo) [...capas.keys()].forEach(id => quitaCapa(id, .01)); }, seg * 1000 + 40);
  clearTimeout(dormirCtx); dormirCtx = window.setTimeout(() => { if (!vivo && c.state === "running") c.suspend().catch(() => {}); }, seg * 1000 + 400);
}

/* ---------- Listo para bloquear (teléfono y tablet) ---------- */
let A: HTMLAudioElement, B: HTMLAudioElement, F: HTMLAudioElement, S: HTMLAudioElement, actual: HTMLAudioElement | null = null;
let hecho: { url: string; fases: Partial<Record<Id, number>>; golpes: number[] } | null = null, finalF: { url: string; seg: number } | null = null;
let turno = 0, turnoF = 0, luego = 0, aliviar = 0, cita = 0, tarda = 900, sonaban: HTMLAudioElement[] = [], despierto = 0;

/** Se llama al tocar: el iPhone solo deja sonar después lo que ya sonó una vez con un dedo encima */
const libres = new Set<HTMLAudioElement>(); let nada = "";
function destraba() {
  if (!TACTIL || libres.size === 4) return;
  if (!A) creaAudios();
  for (const a of [A, B, F, S]) if (!libres.has(a) && a.src === nada) a.play().then(() => { libres.add(a); if (a !== S && a.src === nada) a.pause(); }, () => {});
}
function creaAudios() {
  nada = URL.createObjectURL(silencio());
  [A, B, F, S] = [0, 1, 2, 3].map(() => { const a = new Audio(); a.src = nada; a.preload = "auto"; a.loop = true; return a; }) as [HTMLAudioElement, HTMLAudioElement, HTMLAudioElement, HTMLAudioElement];
  for (const a of [A, B, F]) {
    a.addEventListener("timeupdate", pulso);
    a.addEventListener("ended", () => { if (a === F && actual === F) apaga(true); });
    /* Una llamada, una alarma o quitarse los audífonos también le ponen pausa */
    a.addEventListener("pause", () => { if (a === actual && e.fase === "listo" && !e.pausa && !a.ended && e.suena) pausa([a]); });
    a.addEventListener("play", () => { if (a === actual && e.pausa && e.fase === "listo") reanuda(); });
  }
}
/** Dónde iba en el archivo un sonido, para que al pasar a vivo no brinque */
const vieneDe = (id: Id) => { const f = hecho?.fases[id]; return f == null || !actual || actual === S ? null : (f + actual.currentTime) % SONIDOS[id].seg; };
const HORAS_TRUENO = [9, 38, 71, 109, 143];
const truenosHasta = (seg: number) => { const r: number[] = []; for (let v = 0; v * SALTO() < seg; v++) for (const t of HORAS_TRUENO) { const x = v * SALTO() + t; if (t < SALTO() - 12 && x < seg - 14) r.push(x); } return r; };

async function pistas(m: Mezcla, fases: Partial<Record<Id, number>>, seg: number): Promise<Pista[]> {
  const g = ganancias(m);
  return Promise.all((Object.keys(g) as Id[]).map(async id => {
    const d = await trae(id);
    const golpes: Golpe[] | undefined = d.golpes && truenosHasta(seg).map((t, i) => ({ t, ...d.golpes![[0, 1, 2, 3, 1, 2, 0][i % 7]], g: [.9, .75, 1, .8, .7][i % 5] }));
    return { d: d.d, ini: d.ini, n: d.n, g: g[id], fase: fases[id] ?? 0, ritmo: SONIDOS[id].ritmo, golpes };
  }));
}
const pronto = (ms = 1300) => { if (!TACTIL) return; clearTimeout(luego); luego = window.setTimeout(prepara, ms); };

/** Junta todo en un archivo y le pasa el relevo */
async function prepara() {
  clearTimeout(luego); if (!TACTIL || !e.suena || e.pausa || !vivo) return;
  const t = ++turno, sigue = () => t === turno && e.suena && !e.pausa, m = { ...e.mezcla };
  try {
    await Promise.all((Object.keys(m) as Id[]).map(trae)); if (!sigue()) return;
    const queda = e.fin == null ? Infinity : (e.fin - Date.now()) / 1000, corto = queda < SALTO() + T.baja + T.cruce + 9;
    const inicio = performance.now(), cuando = inicio + tarda, fases: Partial<Record<Id, number>> = {};
    for (const id of Object.keys(m) as Id[]) { const k = capas.get(id), s = SONIDOS[id]; fases[id] = s.ritmo ? (k ? donde(id, k, tarda / 1000) : 0) : Math.random() * s.seg; }
    const seg = corto ? Math.max(T.cruce * 2, queda - tarda / 1000) : T.vuelta, sale = corto ? Math.min(T.baja, seg * .6) : T.cruce;
    const wav = await aWav(await pistas(m, fases, seg), { seg, entra: T.cruce, sale, final: corto, sr: corto ? 24000 : SR }, sigue); if (!wav || !sigue()) return;
    tarda = Math.min(4000, Math.max(450, (performance.now() - inicio) * 1.25 + 150));
    const url = URL.createObjectURL(wav), el = corto ? F : A; el.src = url; el.loop = !corto; el.volume = 1;
    /* Los que llevan compás entran justo en su tiempo */
    const conRitmo = (Object.keys(m) as Id[]).map(id => SONIDOS[id].ritmo).find(Boolean); await listoPara(el); let falta = cuando - performance.now(); if (falta < 0 && conRitmo) falta += Math.ceil(-falta / 1000 / conRitmo.p) * conRitmo.p * 1000;
    if (falta > 60) await new Promise(ok => setTimeout(ok, falta - 40)); if (!sigue()) { URL.revokeObjectURL(url); return; }
    const viejo = hecho?.url; actual = el; await el.play(); if (!sigue()) { el.pause(); return; }
    hecho = { url, fases, golpes: m.tormenta ? truenosHasta(seg) : [] }; rayos = 0; if (viejo) setTimeout(() => URL.revokeObjectURL(viejo), 2000);
    relevaVivo(m, fases); S.pause(); if (!corto) { B.src = url; B.loop = true; B.load(); }
    pon({ fase: "listo" }); if (!corto) await preparaFinal(); clearTimeout(aliviar); aliviar = window.setTimeout(() => { if (e.fase === "listo") datos.clear(); }, 25e3); // ya no hacen falta: toda la noche con la memoria libre
  } catch (er) { console.warn("dormir", er); if (e.fase !== "listo" && actual) { actual.src = nada; actual.loop = true; libres.delete(actual); actual = null; } if (sigue()) pronto(6000); }
}
const listoPara = (a: HTMLAudioElement) => new Promise<void>(ok => { if (a.readyState >= 3) return ok(); const f = () => { a.removeEventListener("canplay", f); ok(); }; a.addEventListener("canplay", f); a.load(); setTimeout(f, 2500); });

/** Lo de en vivo se va bajando mientras el archivo va subiendo */
function relevaVivo(m: Mezcla, fases: Partial<Record<Id, number>>) {
  if (!ctx) return; const x = T.cruce, t = ctx.currentTime; vivo = false;
  capas.forEach((k, id) => {
    clearTimeout(k.reloj); k.reloj = 0; const g = k.g.gain, v = g.value, r = SONIDOS[id].ritmo; g.cancelScheduledValues(t); g.setValueAtTime(v, t);
    if (r && m[id]) { const y = relevo({ fase: fases[id] ?? 0, ritmo: r }, x); g.setValueAtTime(v, t + y); g.linearRampToValueAtTime(0, t + y + .05); }
    else for (let i = 1; i <= 12; i++) g.linearRampToValueAtTime(v * Math.cos(Math.PI / 2 * i / 12), t + x * i / 12);
  });
  const c = ctx; clearTimeout(dormirCtx);
  dormirCtx = window.setTimeout(() => { if (vivo) return; [...capas.keys()].forEach(id => quitaCapa(id, .01)); maestro!.gain.value = 0; setTimeout(() => { if (!vivo && c.state === "running") c.suspend().catch(() => {}); }, 200); }, x * 1000 + 150);
}
/** Hace el archivo del final, el que se va apagando. Mide lo justo para acabar a la hora que se pidió */
async function preparaFinal() {
  const t = ++turnoF, sigue = () => t === turnoF && e.fase === "listo" && e.suena;
  const viejo = finalF?.url; finalF = null; if (viejo) { if (F.src === viejo && F !== actual) F.removeAttribute("src"); URL.revokeObjectURL(viejo); }
  if (!hecho || !actual || actual === F || faltan() == null) return;
  const queda = faltan()! / 1000, primero = T.vuelta - T.cruce - actual.currentTime, minimo = T.baja + T.cruce + 4, k = Math.floor((queda - primero - minimo) / SALTO());
  if (k < 0) { aVivo(); paraArchivos(); pronto(300); return; } // falta tan poquito que mejor se hace todo de una vez
  const seg = queda - primero - k * SALTO();
  const wav = await aWav(await pistas(e.mezcla, hecho.fases, seg), { seg, entra: T.cruce, sale: T.baja, final: true, sr: 24000 }, sigue); if (!wav || !sigue()) return;
  finalF = { url: URL.createObjectURL(wav), seg }; F.src = finalF.url; F.loop = false; F.load();
}
let rayos = 0;
/** Corre unas cuatro veces por segundo mientras suena, también con el teléfono bloqueado */
function pulso() {
  if (e.fase !== "listo" || e.pausa || !actual || actual.paused) return;
  const t = actual.currentTime, h = hecho?.golpes ?? [];
  if (h.length && !document.hidden) { const x = h.find(g => t > g - .95 && t < g - .3); if (x && x !== rayos) { rayos = x; avisa("rayo"); } else if (!x) rayos = 0; }
  if (actual !== F && !cita) { const resta = (actual.duration || T.vuelta) - t - T.cruce; if (resta < .75) cita = window.setTimeout(pasa, Math.max(0, resta * 1000 - 30)); }
  if (e.fin != null && Date.now() > e.fin + 12e3) apaga(true);
}
/** El relevo entre una vuelta y la que sigue */
async function pasa() {
  cita = 0; const va = actual; if (!va || e.fase !== "listo" || e.pausa || !e.suena || va === F) return;
  const toca = finalF && e.fin != null && (e.fin - Date.now()) / 1000 <= finalF.seg + SALTO() / 2 ? F : va === A ? B : A;
  try { toca.currentTime = 0; toca.loop = toca !== F; actual = toca; await toca.play(); va.loop = false; rayos = 0; } // el que ya iba termina su bajada y se calla solo
  catch (er) { console.warn("relevo", er); actual = va; va.loop = true; } // si no se pudo, el mismo vuelve a empezar: nunca se queda callado
}
function paraArchivos() {
  clearTimeout(cita); cita = 0; actual = null; if (!A) return;
  for (const a of [A, B, F]) if (!a.paused) {
    if (a.volume !== 1 || esIOS) { a.pause(); continue; }
    let n = 5; const t = setInterval(() => { n--; a.volume = Math.max(0, n / 5); if (n <= 0) { clearInterval(t); a.pause(); a.volume = 1; } }, 30);
  }
}
const esIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1);

/* ---------- Lo que se puede hacer ---------- */
let latido = 0;
/** En la computadora no hay archivo: se baja el volumen aquí */
function cadaRato() {
  pulso(); if (!e.suena || e.pausa || e.fin == null) return; const q = (e.fin - Date.now()) / 1000;
  if (e.fase === "vivo" && maestro && vivo) { const baja = Math.min(T.baja, e.cuenta / 1000 * .4); if (q < baja) maestro.gain.setTargetAtTime(Math.pow(Math.max(0, q / baja), 1.6), ctx!.currentTime, .4); }
  if (q <= 0 && e.fase === "vivo") apaga(true);
}
const cuentaNueva = () => (e.minutos == null ? { fin: null, queda: null, cuenta: 0 } : { fin: Date.now() + e.minutos * 60e3, queda: null, cuenta: e.minutos * 60e3 });

function arranca() {
  bocina("playback"); destraba(); if (TACTIL) S.play().catch(() => {}); clearTimeout(despierto);
  pon({ suena: true, pausa: false, seApago: null, ...cuentaNueva() }); aVivo(); pronto(); control();
  clearInterval(latido); latido = window.setInterval(cadaRato, 500);
}
/** Prende lo que está escogido (o lo sigue, si estaba en pausa) */
export function toca() { if (e.pausa) reanuda(); else if (!e.suena && Object.keys(e.mezcla).length) arranca(); }
export function pausa(callados?: HTMLAudioElement[]) {
  if (!e.suena || e.pausa) return; const queda = faltan();
  turno++; clearTimeout(luego); clearTimeout(cita); cita = 0;
  sonaban = e.fase === "listo" ? callados ?? [A, B, F].filter(a => !a.paused) : []; pon({ pausa: true, queda, fin: null });
  sonaban.forEach(a => a.pause()); callaVivo(); control();
  /* Con puro silencio sonando, el botón de seguir de la pantalla bloqueada todavía funciona un rato */
  if (TACTIL) { S.play().catch(() => {}); clearTimeout(despierto); despierto = window.setTimeout(() => { if (e.pausa) S.pause(); }, 600e3); }
}
export function reanuda() {
  if (!e.pausa) return; bocina("playback"); clearTimeout(despierto);
  pon({ pausa: false, fin: e.queda == null ? null : Date.now() + e.queda, queda: null }); control();
  if (e.fase === "listo" && sonaban.length) { const v = sonaban; sonaban = []; Promise.all(v.map(a => (a.paused ? a.play() : null))).then(() => S.pause(), () => { aVivo(); paraArchivos(); pronto(); }); }
  else { aVivo(); pronto(700); }
}
export function apaga(solo = false) {
  if (!e.suena) return; turno++; turnoF++; clearTimeout(luego); clearTimeout(despierto); clearInterval(latido);
  callaVivo(solo ? .05 : .5); paraArchivos(); if (TACTIL) S.pause();
  const u = [hecho?.url, finalF?.url]; hecho = null; finalF = null; setTimeout(() => u.forEach(x => x && URL.revokeObjectURL(x)), 1500);
  pon({ suena: false, pausa: false, fase: "", fin: null, queda: null, bajando: [], seApago: solo ? Date.now() : null }); control(); setTimeout(() => { if (!e.suena) bocina("auto"); }, 900);
}
/** Sube, baja, prende (v > 0) o quita (0) un sonido */
export function nivel(id: Id, v: number) {
  const m = { ...e.mezcla }; if (v > 0) m[id] = Math.min(1, Math.max(.05, v)); else delete m[id]; cambia(m);
}
/** Cambia toda la mezcla de un jalón */
export function cambia(m: Mezcla) {
  const nada = !Object.keys(m).length, sonaba = (Object.keys(e.mezcla) as Id[]).filter(id => m[id]); pon({ mezcla: m }); if (!nada) recuerda();
  if (nada) { if (e.suena) apaga(); return; }
  if (!e.suena) return arranca();
  if (e.pausa) { sonaban = []; actual = null; if (e.fase === "listo") pon({ fase: "vivo" }); return reanuda(); }
  const t = ++turno; turnoF++; const deArchivo = e.fase === "listo"; if (TACTIL) S.play().catch(() => {}); aVivo(); pronto(); control();
  /* El archivo se calla hasta que en vivo ya suena lo mismo */
  if (deArchivo) Promise.race([Promise.all([corriendo(), ...sonaba.map(trae)]).catch(() => {}), new Promise(ok => setTimeout(ok, 1500))]).then(() => setTimeout(() => { if (vivo || t === turno) paraArchivos(); }, 110));
}
/** En cuántos minutos se apaga, contando desde ahorita. null: no se apaga */
export function apagarEn(min: number | null) {
  pon({ minutos: min }); recuerda(); if (!e.suena) return;
  const c = cuentaNueva(); pon(e.pausa ? { ...c, fin: null, queda: c.fin == null ? null : c.cuenta } : c); control();
  if (maestro && vivo) sube(maestro.gain, 1, .3); if (e.fase === "listo") { if (actual === F) { aVivo(); paraArchivos(); pronto(400); } else preparaFinal(); }
}

/* Con el teléfono bloqueándose antes de tiempo, se apura; al volver, se despierta lo de en vivo */
document.addEventListener("visibilitychange", () => {
  if (!e.suena || e.pausa) return;
  if (document.hidden) { if (e.fase === "vivo") prepara(); } else if (vivo && ctx && ctx.state !== "running") ctx.resume().catch(() => {});
});
/* Si el primer toque fue deslizando, el teléfono todavía no dejaba sonar: en cuanto se levanta el dedo, ya */
for (const n of ["touchend", "pointerup", "click", "keydown"]) addEventListener(n, () => { if (vivo && ctx && ctx.state !== "running") ctx.resume().catch(() => {}); if (!TACTIL || !e.suena || e.pausa || e.fase !== "vivo") return; if (libres.size < 4) { destraba(); pronto(); } if (S.paused) S.play().catch(() => {}); }, { passive: true });
/** "playback": se oye aunque el teléfono esté en silencio, y sigue con la pantalla apagada (iPhone) */
function bocina(tipo: "playback" | "auto") { try { const s = (navigator as any).audioSession; if (s) s.type = tipo; } catch { /* no hay */ } }

/* ---------- Los botones de la pantalla bloqueada ---------- */
function control() {
  const s = navigator.mediaSession; if (!s || !TACTIL) return;
  try {
    if (!e.suena) { s.playbackState = "none"; s.metadata = null; return; }
    s.metadata = new MediaMetadata({ title: nombreDe(e.mezcla, deLaCasa(sesion().otro)), artist: "Para dormir", album: "NadiApp", artwork: [{ src: new URL("app/dormir-512.png", location.href).href, sizes: "512x512", type: "image/png" }] });
    s.playbackState = e.pausa ? "paused" : "playing";
    s.setActionHandler("play", () => reanuda()); s.setActionHandler("pause", () => pausa()); s.setActionHandler("stop", () => apaga());
    for (const x of ["seekbackward", "seekforward", "seekto", "previoustrack", "nexttrack"] as const) try { s.setActionHandler(x, null); } catch { /* no la conoce */ }
    const q = faltan(); if (q != null && e.cuenta) s.setPositionState({ duration: e.cuenta / 1000, position: Math.min(e.cuenta, Math.max(0, e.cuenta - q)) / 1000, playbackRate: 1 }); else s.setPositionState();
  } catch { /* este navegador no lo trae */ }
}

if (import.meta.env.MODE === "prueba") (globalThis as any).__motor = { ver: () => ({ ...e, suenaEnVivo: vivo, capas: [...capas.keys()], ctx: ctx?.state }), apagarEn, nivel, cambia, pausa, reanuda, toca, apaga };
