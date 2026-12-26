/* Las cuentas de los sonidos para dormir. Aquí no se toca nada de la pantalla:
   - inventa los ruidos (blanco, rosa y café),
   - dice qué tan fuerte va cada sonido según la mezcla,
   - y junta todo en un solo archivo de audio (WAV). Ese archivo es el truco para que siga
     sonando con el teléfono bloqueado: el iPhone calla lo que se mezcla en vivo, pero no
     un archivo que ya está hecho. */

/** Muestras por segundo de todos los sonidos */
export const SR = 32000;
/** Cada archivo trae un pedacito de más en cada orilla, para que la vuelta quede sin costura */
export const ORILLA = .25;

export type Canales = [Float32Array, Float32Array];
export interface Golpe { t: number; d: Canales; ini: number; n: number; g: number }
/** Un sonido listo para mezclarse: de  ini  a  ini+n  da la vuelta perfecta */
export interface Pista {
  d: Canales; ini: number; n: number; g: number;
  /** En qué segundo de su vuelta va cuando empieza la mezcla */
  fase: number;
  /** Los que llevan compás (latido, tren…): cada cuántos segundos y en qué momento está callado.
      Esos no se encima uno con otro al cambiar de vuelta: el relevo se hace en un silencio. */
  ritmo?: { p: number; q: number };
  golpes?: Golpe[];
}

/** Volumen de cada sonido. Entre más haya, un poquito menos cada uno: así prender otro no asusta */
export function ganancias(m: Record<string, number>): Record<string, number> {
  const g = Object.entries(m).filter(([, v]) => v > 0).map(([k, v]) => [k, Math.pow(v, 1.5)] as const);
  const junto = Math.sqrt(g.reduce((s, [, v]) => s + v * v, 0)), k = 1.7 / Math.max(1, junto / 1.1);
  return Object.fromEntries(g.map(([id, v]) => [id, v * k]));
}
/** Redondea los picos en lugar de cortarlos (así no truena la bocina) */
export const suave = (x: number) => { const a = Math.abs(x); return a <= .75 ? x : Math.sign(x) * (.75 + .25 * Math.tanh((a - .75) / .25)); };

/** El momento callado más cercano antes de  hasta  */
export const relevo = (p: Pick<Pista, "fase" | "ritmo">, hasta: number) => { const { p: per, q } = p.ritmo!, x = (((p.fase + hasta - .12 - q) % per) + per) % per; return hasta - .12 - x; };

export interface Corte { seg: number; entra: number; sale: number; /** true: se va apagando poquito a poco */ final?: boolean; sr?: number }

/** Junta las pistas en un WAV. Va por pedazos para no trabar la pantalla; si  sigue()  dice que no, lo deja a medias. */
export async function aWav(ps: Pista[], { seg, entra, sale, final, sr = SR }: Corte, sigue: () => boolean = () => true): Promise<Blob | null> {
  const total = Math.round(seg * sr), pedazo = sr * 2, paso = SR / sr, partes: BlobPart[] = [cabezal(total, sr)];
  const iz = new Float32Array(pedazo), de = new Float32Array(pedazo), env = new Float32Array(pedazo);
  const cambio = ps.map(p => (p.ritmo ? relevo(p, entra) : 0));
  let reloj = ahora();
  for (let a = 0; a < total; a += pedazo) {
    const n = Math.min(pedazo, total - a); iz.fill(0); de.fill(0);
    /* Cómo sube al principio y baja al final (lo comparten todos los sonidos sin compás) */
    for (let i = 0; i < n; i++) {
      const t = (a + i) / sr; let e = t < entra ? Math.sin(Math.PI / 2 * t / entra) : 1;
      const u = (t - (seg - sale)) / sale; if (u > 0) e *= final ? Math.pow(1 - Math.min(1, u), 1.6) : Math.cos(Math.PI / 2 * Math.min(1, u));
      env[i] = e;
    }
    ps.forEach((p, k) => {
      const [L, R] = p.d, fin = p.ini + p.n; let x = p.ini + ((p.fase * SR + a * paso) % p.n);
      if (paso === 1) x = Math.round(x);
      if (!p.ritmo) for (let i = 0; i < n; i++) {
        const g = env[i] * p.g, j = x | 0; iz[i] += L[j] * g; de[i] += R[j] * g; x += paso; if (x >= fin) x -= p.n;
      }
      else for (let i = 0; i < n; i++) {
        const t = (a + i) / sr, j = x | 0; let g = Math.min(1, Math.max(0, (t - cambio[k]) / .05));
        if (final) { const u = (t - (seg - sale)) / sale; if (u > 0) g *= Math.pow(1 - Math.min(1, u), 1.6); }
        else g *= Math.min(1, Math.max(0, (seg - entra + cambio[k] + .05 - t) / .05));
        if (g) { iz[i] += L[j] * g * p.g; de[i] += R[j] * g * p.g; } x += paso; if (x >= fin) x -= p.n;
      }
      for (const h of p.golpes ?? []) {
        const ini = Math.round(h.t * sr) - a, largo = Math.floor(h.n / paso); if (ini >= n || ini + largo <= 0) continue;
        for (let i = Math.max(0, ini), f = Math.min(n, ini + largo); i < f; i++) { const j = h.ini + ((i - ini) * paso | 0), g = env[i] * p.g * h.g; iz[i] += h.d[0][j] * g; de[i] += h.d[1][j] * g; }
      }
    });
    const s = new Int16Array(n * 2);
    for (let i = 0; i < n; i++) { s[i * 2] = suave(iz[i]) * 32767; s[i * 2 + 1] = suave(de[i]) * 32767; }
    partes.push(s);
    if (ahora() - reloj > 10) { await respiro(); if (!sigue()) return null; reloj = ahora(); }
  }
  return sigue() ? new Blob(partes, { type: "audio/wav" }) : null;
}
const ahora = () => performance.now();
/** Deja pintar la pantalla. Con mensajes en lugar de setTimeout, porque con la pantalla apagada ese se hace lento */
const respiro = () => new Promise<void>(ok => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); ok(); }; c.port2.postMessage(0); });

function cabezal(total: number, sr: number, canales = 2) {
  const b = new ArrayBuffer(44), v = new DataView(b), txt = (p: number, s: string) => { for (let i = 0; i < s.length; i++) v.setUint8(p + i, s.charCodeAt(i)); }, peso = total * canales * 2;
  txt(0, "RIFF"); v.setUint32(4, 36 + peso, true); txt(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, canales, true); v.setUint32(24, sr, true); v.setUint32(28, sr * canales * 2, true); v.setUint16(32, canales * 2, true); v.setUint16(34, 16, true); txt(36, "data"); v.setUint32(40, peso, true);
  return b;
}
/** Un archivo de puro silencio: mantiene despierta la app mientras se prepara lo demás */
export const silencio = (seg = 20) => new Blob([cabezal(seg * 8000, 8000, 1), new Int16Array(seg * 8000)], { type: "audio/wav" });

export type Ruido = "blanco" | "rosa" | "cafe";
/** Ruido parejo hecho aquí mismo: no se baja nada. La vuelta se cierra encimando el final con el principio */
export function ruido(tipo: Ruido, seg = 29): { d: Canales; ini: number; n: number } {
  const n = seg * SR, x = SR, d = [0, 1].map(() => {
    const y = new Float32Array(n + x); let a = 0, b = 0, c = 0, e = 0, h = 0, k = 0;
    for (let i = 0; i < y.length; i++) {
      const w = Math.random() * 2 - 1;
      if (tipo === "blanco") { a += .62 * (w - a); b += .012 * (a - b); y[i] = (a * .8 + w * .2 - b) * .0861; }
      else if (tipo === "rosa") { a = .99765 * a + w * .099046; b = .963 * b + w * .2965164; c = .57 * c + w * 1.0526913; e += .02 * (a + b + c + w * .1848 - e); y[i] = (a + b + c + w * .1848 - e * .35) * .0321; }
      else { a += .028 * (w - a); h += .16 * (w - h); b += .006 * (a - b); k += .5 * (a + h * .05 - b * .8 - k); y[i] = k * .967; }
    }
    for (let i = 0; i < x; i++) { const u = i / x * Math.PI / 2; y[i] = y[i] * Math.sin(u) + y[n + i] * Math.cos(u); }
    return y;
  }) as Canales;
  return { d, ini: 0, n };
}
