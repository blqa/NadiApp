/* El ramo puesto en su florero: cómo se acomodan las flores y cómo se dibuja.
   (Viene del prado que Luis hizo primero; los ramos viejos se siguen abriendo igual.) */
import { cabeza, hoja } from "@/corazon/flores";

export interface F { t: number; c: number; x?: number; y?: number; g?: number; s?: number }
export interface RamoP { v: number; n: string; d: string; f: F[] }
export const MAX = 30, BOCA = { x: 200, y: 352 };
const azar = (a: number, b: number) => a + Math.random() * (b - a);
export const JARRONES: { nombre: string; frente: string; atras?: string; boca: { y: number; a: number } }[] = [ { nombre: "Vidrio", frente: `<path d="M150 340 C146 380 140 420 148 470 C152 492 248 492 252 470 C260 420 254 380 250 340Z" fill="#cfe8f2" fill-opacity=".38" stroke="#ffffff" stroke-opacity=".8" stroke-width="2.5"/><path d="M152 392 C190 386 214 398 249 391 L251 420 C256 450 254 466 250 474 C246 490 154 490 150 474 C146 462 145 440 149 420Z" fill="#9fd0e6" fill-opacity=".35"/><path d="M162 352 C158 390 156 430 162 468" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="4" stroke-linecap="round"/><ellipse cx="200" cy="340" rx="50" ry="7" fill="none" stroke="#ffffff" stroke-opacity=".85" stroke-width="2.5"/>`, boca: { y: 340, a: 44 } }, { nombre: "Barro", frente: `<path d="M168 334 L232 334 C232 346 228 352 240 362 C276 388 276 452 246 480 C236 492 164 492 154 480 C124 452 124 388 160 362 C172 352 168 346 168 334Z" fill="#c8704a"/><path d="M131 418 C170 428 230 428 269 418 L268 432 C230 442 170 442 132 432Z" fill="#a8532f"/><path d="M150 372 C138 392 136 420 144 446" fill="none" stroke="#ffffff" stroke-opacity=".28" stroke-width="5" stroke-linecap="round"/>
`, atras: `<ellipse cx="200" cy="334" rx="33" ry="6" fill="#6e321a"/><ellipse cx="200" cy="333" rx="33" ry="6" fill="none" stroke="#a8532f" stroke-width="2"/>`, boca: { y: 334, a: 30 } }, { nombre: "Porcelana", frente: `<path d="M176 330 L224 330 C224 344 220 350 232 360 C262 382 270 430 252 466 C244 486 156 486 148 466 C130 430 138 382 168 360 C180 350 176 344 176 330Z" fill="#fbf8f4" stroke="#e2dad2" stroke-width="1.5"/><path d="M141 410 C180 420 220 420 259 410" fill="none" stroke="#3f6fd1" stroke-width="3"/><path d="M146 440 C182 448 218 448 254 440" fill="none" stroke="#3f6fd1" stroke-width="2"/><g fill="none" stroke="#3f6fd1" stroke-width="1.6"><path d="M170 425 q6 -8 12 0 q6 8 12 0 q6 -8 12 0 q6 8 12 0 q6 -8 12 0"/></g>
`, atras: `<ellipse cx="200" cy="330" rx="24" ry="5" fill="#cfc4ba"/><ellipse cx="200" cy="329.5" rx="24" ry="5" fill="none" stroke="#e2dad2" stroke-width="1.5"/>`, boca: { y: 330, a: 21 } }, ];

/* ---------- Acomodar en forma de domo: las nuevas caen en los huecos ---------- */
const ANG = 62, angulo = (f: F) => (Math.atan2(f.x! - BOCA.x, BOCA.y - 48 - f.y!) * 180) / Math.PI;
export function acomodar(l: F[]) {
  l.filter(f => f.x == null).sort(() => Math.random() - .5).forEach(f => {
    const a = l.filter(o => o.x != null).map(angulo).sort((p, q) => p - q); let ang = azar(-12, 12);
    if (a.length) { const p = [-ANG - 14, ...a, ANG + 14]; let mejor = 0, c = 0; for (let i = 0; i < p.length - 1; i++) if (p[i + 1] - p[i] > mejor) { mejor = p[i + 1] - p[i]; c = (p[i] + p[i + 1]) / 2; } ang = Math.max(-ANG, Math.min(ANG, c + azar(-4, 4))); }
    const rad = (ang * Math.PI) / 180, r = (Math.random() < .5 ? azar(150, 185) : azar(105, 140)) - (Math.abs(ang) / ANG) * 22;
    f.x = Math.round(BOCA.x + Math.sin(rad) * r * 1.1); f.y = Math.round(BOCA.y - 48 - Math.cos(rad) * r); f.g = Math.round(azar(-20, 20) + ang * .4); f.s = +azar(1.35, 1.65).toFixed(2);
    separar(f, l);
  });
  l.sort((a, b) => a.y! - b.y!); // las más altas van atrás
  return l;
}
function separar(f: F, l: F[]) {
  for (let v = 0; v < 14; v++) {
    let movio = false;
    l.forEach(o => { if (o === f || o.x == null) return; const dx = f.x! - o.x, dy = f.y! - o.y!, d = Math.hypot(dx, dy) || 1, m = 15.5 * (f.s! + o.s!); if (d < m) { const e = (m - d) / 2 + 1; f.x! += (dx / d) * e; f.y! += (dy / d) * e; movio = true; } });
    f.x = Math.round(Math.max(52, Math.min(348, f.x!))); f.y = Math.round(Math.max(70, Math.min(300, f.y!)));
    if (!movio) break;
  }
}

/* ---------- Dibujarlo ---------- */
function puntos(f: F, v: number) { const B = (JARRONES[v] ?? JARRONES[0]).boca, mx = BOCA.x + Math.max(-B.a * .8, Math.min(B.a * .8, (f.x! - BOCA.x) * .22)), my = B.y + 4; return { fx: BOCA.x + (mx - BOCA.x) * .35, mx, my, cx: mx + (f.x! - mx) * .08, cy: my - (my - f.y!) * .5 }; }
export function tallo(f: F, v: number) { const p = puntos(f, v); return `M${p.fx.toFixed(1)} 470L${p.mx.toFixed(1)} ${p.my}Q${p.cx.toFixed(1)} ${p.cy.toFixed(1)} ${f.x} ${f.y}`; }
function hojaDe(f: F, i: number, v: number) {
  const p = puntos(f, v); if (i % 3 || p.my - f.y! < 90) return "";
  const t = .45, u = 1 - t, x = u * u * p.mx + 2 * u * t * p.cx + t * t * f.x!, y = u * u * p.my + 2 * u * t * p.cy + t * t * f.y!;
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${f.x! < BOCA.x ? 200 : -20}) scale(1.25)">${hoja(16, "#5f9140")}</g>`;
}
export function svgRamo(l: F[], v: number, sinId = false) {
  const J = JARRONES[v] ?? JARRONES[0];
  return `<ellipse cx="200" cy="492" rx="92" ry="9" fill="#2b183022"/>${J.atras ?? ""}${l.map((f, i) => `<path ${sinId ? "" : `data-s="${i}" `}d="${tallo(f, v)}" fill="none" stroke="#4f8a33" stroke-width="3.2" stroke-linecap="round"/>${hojaDe(f, i, v)}`).join("")}${J.frente}<g class="cabezas">${l.map((f, i) => `<g class="fl"${sinId ? "" : ` data-i="${i}"`} transform="translate(${f.x} ${f.y}) rotate(${f.g}) scale(${f.s})"><g class="fl-d" style="animation-delay:${i * 45}ms">${cabeza(f.t, f.c)}</g><circle r="26" fill="transparent"/></g>`).join("")}</g>`;
}

/* ---------- El ramo dentro de un enlace (igual que antes) ---------- */
const aLista = (f: any[]): F[] => (f ?? []).slice(0, MAX).map(a => ({ t: +a[0] || 0, c: +a[1] || 0, x: +a[2] || 200, y: +a[3] || 200, g: +a[4] || 0, s: +a[5] || 1.2 }));
export const aDatos = (r: RamoP) => ({ v: r.v, n: r.n, d: r.d, f: r.f.map(f => [f.t, f.c, f.x, f.y, f.g, f.s]) });
export function codificar(r: RamoP) { let b = ""; new TextEncoder().encode(JSON.stringify(aDatos(r))).forEach(x => (b += String.fromCharCode(x))); return btoa(b).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
export function decodificar(t: string): RamoP | null {
  try { const b = atob(t.replace(/-/g, "+").replace(/_/g, "/")), d = JSON.parse(new TextDecoder().decode(Uint8Array.from(b, c => c.charCodeAt(0)))); return { v: +d.v || 0, n: String(d.n ?? "").slice(0, 280), d: String(d.d ?? "").slice(0, 20), f: aLista(d.f) }; } catch { return null; }
}
/** En el buzón se guarda como texto: Firestore no acepta listas dentro de listas */
export const aTexto = (r: RamoP) => `${r.v}|${r.f.map(f => [f.t, f.c, f.x, f.y, f.g, f.s].join(";")).join(",")}`;
export const deTexto = (s?: string): { v: number; f: F[] } | null => { if (!s) return null; const [v, l] = s.split("|"); return { v: +v || 0, f: aLista((l ?? "").split(",").filter(Boolean).map(x => x.split(";"))) }; };

/* ---------- Guardarlo como imagen ---------- */
export async function comoImagen(r: RamoP, firma: string): Promise<Blob> {
  const esc = (t: string) => t.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!), lin: string[] = []; let l = "";
  r.n.trim().split(/\s+/).forEach(p => { if ((l + " " + p).trim().length > 32) { lin.push(l.trim()); l = p; } else l += " " + p; }); if (l.trim()) lin.push(l.trim());
  const H = 640 + Math.min(8, lin.length) * 29, svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 ${H}" width="1200" height="${H * 3}"><rect width="400" height="${H}" fill="#fffdf8"/><rect width="400" height="520" fill="#f8dbe6"/>${svgRamo(r.f, r.v, true)}${lin.slice(0, 8).map((x, i) => `<text x="200" y="${562 + i * 29}" text-anchor="middle" font-size="21" fill="#2b2147" font-family="Georgia, serif">${esc(x)}</text>`).join("")}<text x="372" y="${H - 34}" text-anchor="end" font-size="18" font-style="italic" fill="#c2255c" font-family="Georgia, serif">${esc(firma)}</text></svg>`;
  const img = new Image(); img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg.replace(/var\(--tallo\)/g, "#5b8a37")); await img.decode();
  const c = document.createElement("canvas"); c.width = 1200; c.height = H * 3; c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
  return new Promise((ok, mal) => c.toBlob(b => (b ? ok(b) : mal(new Error("sin imagen"))), "image/jpeg", .92));
}
