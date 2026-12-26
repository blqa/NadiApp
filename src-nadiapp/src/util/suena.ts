/* Los sonidos de la app. No hay archivos: cada uno se arma en el momento con unas cuantas notas.
   Vienen apagados; se prenden en Ajustes y cada teléfono se acuerda del suyo.

   Casi nadie tiene que llamar a esto: al final de este archivo se escucha cualquier toque a un botón
   y suena lo que le toca. Solo lo especial (regar, comer, resbalarse…) dice  suena("agua").  */
import { useSyncExternalStore } from "react";

export type Timbre = "burbuja" | "cristal" | "madera" | "marciano";
export interface Sonido { si: boolean; timbre: Timbre; vol: 1 | 2 | 3 }
const LLAVE = "nadiapp-sonido";
let e: Sonido = (() => { const d: Sonido = { si: false, timbre: "burbuja", vol: 2 }; try { return { ...d, ...JSON.parse(localStorage.getItem(LLAVE) ?? "{}") }; } catch { return d; } })();
const oyentes = new Set<() => void>();
export const useSonido = () => useSyncExternalStore(f => { oyentes.add(f); return () => oyentes.delete(f); }, () => e);
export const conSonido = () => e.si;
export function ponSonido(c: Partial<Sonido>, muestra: Que = "listo") {
  const antes = e.si; e = { ...e, ...c }; try { localStorage.setItem(LLAVE, JSON.stringify(e)); } catch { /* nada */ }
  if (sale) sale.gain.value = NIVEL[e.vol]; oyentes.forEach(f => f());
  if (e.si) suena(antes ? muestra : "listo"); else van++;
}

/* ---------- La bocina ---------- */
const NIVEL = { 1: .4, 2: .95, 3: 1.75 };
let ctx: AudioContext | null = null, sale: GainNode, siseo: AudioBuffer, dormir = 0;
function abre() {
  if (!ctx || ctx.state === "closed") {
    ctx = new AudioContext({ latencyHint: "interactive" }); sale = ctx.createGain(); sale.gain.value = NIVEL[e.vol];
    const c = ctx.createWaveShaper(); c.curve = Float32Array.from({ length: 1025 }, (_, i) => { const x = i / 512 - 1, q = Math.abs(x); return q < .7 ? x : Math.sign(x) * (.7 + .3 * Math.tanh((q - .7) / .3)); }); sale.connect(c); c.connect(ctx.destination); // redondea los picos
    siseo = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = siseo.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state !== "running") ctx.resume().catch(() => {});
  /* Sin nada que sonar se duerme, para no gastar pila */
  clearTimeout(dormir); dormir = window.setTimeout(() => { if (ctx?.state === "running") ctx.suspend().catch(() => {}); }, 14e3);
  return ctx;
}
interface N { /** cuándo (segundos) */ t?: number; /** cuánto dura */ d?: number; /** volumen */ v?: number; /** hasta qué nota se resbala */ a?: number; tipo?: OscillatorType; /** qué tan suave empieza */ sube?: number }
function nota(f: number, { t = 0, d = .1, v = .2, a = f, tipo = "sine", sube = .003 }: N = {}) {
  const c = ctx!, o = c.createOscillator(), g = c.createGain(), i = c.currentTime + .004 + t; o.type = tipo;
  o.frequency.setValueAtTime(f, i); if (a !== f) o.frequency.exponentialRampToValueAtTime(a, i + d); g.gain.setValueAtTime(0, i); g.gain.linearRampToValueAtTime(v, i + sube); g.gain.exponentialRampToValueAtTime(.0004, i + Math.max(d, sube + .01));
  o.connect(g); g.connect(sale); o.start(i); o.stop(i + d + .03); return o;
}
/** Aire, papel, agua, tierra: puro siseo pasado por un filtro */
function soplo(f: number, { t = 0, d = .1, v = .2, a = f, sube = .004 }: N = {}, q = 1, tipo: BiquadFilterType = "bandpass") {
  const c = ctx!, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(), i = c.currentTime + .004 + t; s.buffer = siseo; b.type = tipo; b.Q.value = q;
  b.frequency.setValueAtTime(f, i); if (a !== f) b.frequency.exponentialRampToValueAtTime(a, i + d); g.gain.setValueAtTime(0, i); g.gain.linearRampToValueAtTime(v, i + sube); g.gain.exponentialRampToValueAtTime(.0004, i + d);
  s.connect(b); b.connect(g); g.connect(sale); s.start(i, Math.random() * .8, d + .03);
}
const poco = (n: number) => 1 + (Math.random() - .5) * n;
const campana = (f: number, o: N = {}) => { const { t = 0, d = .5, v = .12 } = o; nota(f, { t, d, v }); nota(f * 2.756, { t, d: d * .4, v: v * .3 }); nota(f * 5.4, { t, d: d * .16, v: v * .14 }); };

/* ---------- Los cuatro timbres de los toques ---------- */
const VOZ: Record<Timbre, (k: number, t: number, v: number) => void> = {
  burbuja: (k, t, v) => { const f = 400 * k * poco(.05); nota(f, { t, a: f * 1.9, d: .07, v: .3 * v }); nota(f * 2, { t, a: f * 3.6, d: .045, v: .06 * v }); },
  cristal: (k, t, v) => { const f = 1175 * k; nota(f, { t, d: .26, v: .15 * v }); nota(f * 2.01, { t, d: .14, v: .05 * v }); nota(f * 3.02, { t, d: .07, v: .025 * v }); },
  madera: (k, t, v) => { const f = 620 * k * poco(.04); nota(f, { t, a: f * .82, d: .055, v: .34 * v, tipo: "triangle" }); soplo(1900 * k, { t, d: .02, v: .3 * v }, 2.500); },
  marciano: (k, t, v) => { const f = 560 * k * poco(.08); nota(f, { t, a: f * 1.7, d: .05, v: .25 * v, tipo: "triangle" }); nota(f * 1.5, { t: t + .045, a: f * 2.3, d: .055, v: .2 * v, tipo: "triangle" }); },
};
const voz = (ks: number[], paso = .055, v = 1) => ks.forEach((k, i) => VOZ[e.timbre](k, i * paso, v * (i ? .8 : 1)));
const PENTA = [1, 1.125, 1.25, 1.5, 1.6667, 2, 2.25, 2.5];

const S = {
  /* Lo de siempre */
  toca: () => voz([1], 0, .8), elige: () => voz([1.26], 0, .85), boton: () => voz([1, 1.5], .05), regresa: () => voz([1.12, .84], .05, .8),
  prende: () => voz([1, 1.5], .06), apaga: () => voz([1.26, .84], .06, .85), abre: () => voz([1, 1.26, 1.68], .038, .8), cierra: () => voz([1.26, .94], .045, .65),
  pestana: (i = 0) => voz([[1, 1.26, 1.5, 1.68, 2][i] ?? 1], 0, .95),
  /* Avisos */
  aviso: () => { campana(880, { d: .35, v: .09 }); }, listo: () => { [523, 659, 784, 1047].forEach((f, i) => campana(f, { t: i * .065, d: .42, v: .1 })); }, error: () => { nota(233, { d: .16, v: .32, tipo: "triangle" }); nota(185, { t: .13, d: .26, v: .32, tipo: "triangle" }); },
  llega: () => { campana(988, { d: .5, v: .12 }); campana(1319, { t: .13, d: .7, v: .12 }); },
  /* Corazones y fiesta */
  carga: (n = 0) => { nota(70, { a: 48, d: .13, v: .34 }); nota(262 * Math.pow(2, n / 7), { d: .15, v: .1 + n * .006 }); },
  corazon: () => { nota(76, { a: 50, d: .14, v: .42 }); nota(68, { t: .16, a: 46, d: .17, v: .32 }); nota(660, { a: 1175, d: .11, v: .15 }); campana(1319, { t: .07, d: .45, v: .07 }); },
  envia: () => { soplo(500, { a: 3400, d: .32, v: .2, sube: .1 }, 1.100); campana(1175, { t: .22, d: .5, v: .09 }); campana(1760, { t: .3, d: .6, v: .07 }); },
  brillo: () => { for (let i = 0; i < 7; i++) nota(1568 * PENTA[Math.floor(Math.random() * 6)], { t: i * .042 + Math.random() * .03, d: .22, v: .045 }); },
  fiesta: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => campana(f, { t: i * .075, d: .5, v: .1 })); [1047, 1319, 1568].forEach(f => campana(f, { t: .42, d: 1.1, v: .06 })); for (let i = 0; i < 12; i++) nota(1568 * PENTA[Math.floor(Math.random() * 8)], { t: .45 + i * .07 + Math.random() * .04, d: .25, v: .03 }); },
  /* Papel */
  pagina: () => { soplo(1800, { a: 5200, d: .1, v: .34, sube: .03 }, .8); soplo(4200, { t: .07, a: 1500, d: .13, v: .28, sube: .02 }, .7); },
  sobre: () => { soplo(1400, { a: 4000, d: .16, v: .3, sube: .05 }, .8); nota(420, { t: .15, a: 700, d: .07, v: .16 }); soplo(2600, { t: .3, a: 6000, d: .22, v: .24, sube: .07 }, .7); },
  /* La granjita y el prado */
  agua: () => { soplo(2400, { a: 1500, d: .42, v: .14, sube: .06 }, .7); for (let i = 0; i < 6; i++) { const f = 700 + Math.random() * 900; nota(f, { t: i * .06 + Math.random() * .03, a: f * 1.7, d: .05, v: .15 }); } },
  tierra: () => { soplo(420, { d: .09, v: 1, a: 240 }, 1.200); soplo(700, { t: .1, d: .1, v: .75, a: 300 }, 1); }, semilla: () => [0, .06, .115].forEach((t, i) => { nota(900 + i * 160, { t, a: 620 + i * 120, d: .035, v: .2, tipo: "triangle" }); }),
  cosecha: () => { nota(330, { a: 760, d: .08, v: .26 }); campana(1319, { t: .06, d: .3, v: .08 }); }, monedas: () => [0, .06, .13, .19].forEach((t, i) => campana([1976, 2637, 2349, 3136][i], { t, d: .28, v: .07 })),
  tijera: () => { soplo(5200, { d: .03, v: .2 }, 3); soplo(6400, { t: .055, d: .035, v: .22 }, 3); }, flor: (n = 0) => { const f = 440 * PENTA[n % 8]; nota(f, { a: f * 1.5, d: .09, v: .2 }); nota(f * 2, { t: .02, d: .18, v: .05 }); },
  /* El marcianito */
  come: () => [0, .13, .26].forEach(t => { soplo(1500 * poco(.3), { t, d: .055, v: .85 }, 1.400); nota(190 * poco(.2), { t, a: 130, d: .05, v: .3 }); }),
  marcianito: () => { const f = 640 * poco(.2); nota(f, { a: f * 1.6, d: .07, v: .24, tipo: "triangle" }); nota(f * 1.4, { t: .08, a: f * 1.05, d: .07, v: .22, tipo: "triangle" }); nota(f * 1.25, { t: .16, a: f * 2.1, d: .1, v: .22, tipo: "triangle" }); },
  salto: () => nota(290, { a: 620, d: .12, v: .22 }), pof: () => { nota(170, { a: 62, d: .13, v: .4 }); soplo(500, { d: .08, v: .2, a: 200 }, .8); },
  resbala: (ms = 750) => { const d = ms / 1000, o = nota(1320, { a: 430, d: d + .05, v: .13, sube: .05 }), l = ctx!.createOscillator(), g = ctx!.createGain(); l.frequency.value = 8; g.gain.value = 26; l.connect(g); g.connect(o.frequency); l.start(); l.stop(ctx!.currentTime + d + .1); soplo(900, { a: 2600, d, v: .05, sube: .1 }, .8); },
  /* Juegos */
  tic: () => { nota(1500, { a: 1100, d: .018, v: .3, tipo: "triangle" }); soplo(3000, { d: .012, v: .12 }, 2); }, atrapa: (n = 0) => { const f = 523 * PENTA[n % 8]; nota(f, { a: f * 1.35, d: .08, v: .2 }); }, chile: () => { nota(330, { a: 120, d: .3, v: .16, tipo: "sawtooth" }); soplo(3200, { d: .22, v: .08 }, .8); },
  pasa: () => { soplo(1100, { a: 420, d: .17, v: .42, sube: .03 }, 1.200); nota(300, { a: 210, d: .1, v: .09 }); },
} satisfies Record<string, (n?: number) => void>;
export type Que = keyof typeof S;

/** Toca un sonido, si están prendidos */
export function suena(q: Que, n?: number) {
  van++; if (!e.si || document.hidden) return;
  if (import.meta.env.MODE === "prueba") ((globalThis as any).__sono ??= []).push(n == null ? q : q + n);
  try { abre(); (S[q] as (n?: number) => void)(n); } catch { /* sin audio, ni modo */ }
}

/* ---------- Cualquier botón ---------- */
const TOCABLE = "button, a[href], label, summary, [role=button], [role=radio], [role=tab], [role=switch], [role=slider], .velo";
let previo: { el: Element; si: boolean; van: number } | null = null, van = 0;
/* En cuanto baja el dedo se despierta la bocina, para que al soltarlo ya esté lista */
addEventListener("pointerdown", () => { if (e.si) try { abre(); } catch { /* nada */ } }, { capture: true, passive: true });
addEventListener("click", ev => { const el = (ev.target as Element | null)?.closest?.(TOCABLE); previo = el ? { el, si: el.getAttribute("aria-checked") === "true" || Number(el.getAttribute("aria-valuenow")) > 0, van } : null; }, { capture: true });
addEventListener("click", ev => {
  const p = previo; previo = null; if (!e.si || !p || van !== p.van) return; // si ya sonó algo especial con este toque, con eso basta
  const el = p.el as HTMLElement, rol = el.getAttribute("role"), es = (s: string) => el.matches(s); if ((el as HTMLButtonElement).disabled || es("[data-mudo], [data-c]") || (es("label") && ev.detail === 0)) return;
  if (rol === "switch" || rol === "slider") return suena(p.si ? "apaga" : "prende");
  if (es(".tab, .menu-tab")) { const l = [...el.parentElement!.closest(".barra, .menu-lista, nav")!.querySelectorAll(".tab, .menu-tab")]; return suena("pestana", l.indexOf(el)); }
  if (rol === "radio" || rol === "tab" || es(".ficha, [aria-pressed]")) return suena("elige");
  if (es('[aria-label="Regresar"]')) return suena("regresa"); if (es(".velo") || (es('[aria-label="Cerrar"]') && el.closest(".hoja"))) return; // la hoja ya suena al cerrarse
  if (es('[aria-label="Cerrar"]')) return suena("cierra");
  suena(es(".boton") ? "boton" : "toca");
});
if (import.meta.env.MODE === "prueba") (globalThis as any).__suena = { suena, ponSonido, cuales: Object.keys(S), nuevo: () => { ctx = null; } };
