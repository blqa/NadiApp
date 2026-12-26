/* El prado: siembra las flores, deja juntarlas pasando el dedo y pinta
   la lluvia, la nieve, las luciérnagas o los pétalos encima. */
import { cabeza, FLORES, hoja } from "@/corazon/flores";
import { sinMovimiento, toque } from "@/util/toque";
import { suena } from "@/util/suena";
import { alguno } from "@/util/azar";

const azar = (a: number, b: number) => a + Math.random() * (b - a), entero = (a: number, b: number) => Math.floor(azar(a, b + 1));
const PIROPOS = ["¡Esa!", "Qué bonita", "Para ti", "Otra más", "Preciosa", "Linda", "Huele rico"];
export type Hora = "amanecer" | "dia" | "atardecer" | "noche";
export type Tiempo = "despejado" | "nublado" | "lluvia" | "neblina" | "nieve";
export function horaReal(d = new Date()): Hora { const h = d.getHours() + d.getMinutes() / 60; return h >= 5.5 && h < 8 ? "amanecer" : h >= 8 && h < 17.5 ? "dia" : h >= 17.5 && h < 19.2 ? "atardecer" : "noche"; }

export function montarPrado(prado: HTMLElement, o: { destino: () => Element | null; cabe: () => boolean; juntar: (t: number, c: number) => void; llego: () => void }) {
  const capa = prado.querySelector<HTMLElement>(".flores")!, cv = prado.querySelector("canvas")!, ctx = cv.getContext("2d")!, rayoEl = prado.querySelector<HTMLElement>(".relampago")!, nubesEl = prado.querySelector<HTMLElement>(".nubes")!;
  const pausas = new Set<number>(), luego = (f: () => void, ms: number) => { const t = window.setTimeout(() => { pausas.delete(t); f(); }, ms); pausas.add(t); return t; };

  /* ---------- Sembrar ---------- */
  const lugar = (y: number, fin = 1.02) => { const H = prado.clientHeight; return H * .36 + y * (H * fin - H * .36); };
  function planta(html: string, x: number, y: number, w: number, h: number, esc: number, clase: string, d: [number, number], fin?: number) {
    const el = document.createElement("div"); el.className = `flor ${clase}`;
    el.style.cssText = `left:${x - (w / 2) * esc}px;top:${lugar(y, fin) - h * esc}px;width:${w * esc}px;height:${h * esc}px;z-index:${Math.round(y * 100)};--d:${azar(...d).toFixed(2)}s;--r:${-azar(0, 5).toFixed(2)}s`;
    el.innerHTML = `<svg viewBox="${-w / 2} ${-h} ${w} ${h}" aria-hidden="true"><g class="mece">${html}</g></svg>`; capa.append(el); return el;
  }
  const escala = () => Math.min(1.3, Math.max(.9, prado.clientWidth / 650));
  function flor(y: number, x: number, nace = false) {
    const t = entero(0, FLORES.length - 1), c = entero(0, 9), tallo = azar(70, 135), k = azar(-14, 14), lado = Math.random() < .5 ? -28 : 208;
    const el = planta(`<path d="M0 0Q${k} ${-tallo / 2} ${k * .4} ${-tallo}" fill="none" stroke="var(--tallo)" stroke-width="2.6" stroke-linecap="round"/><g transform="translate(${k * .35} ${-tallo * .42}) rotate(${lado})">${hoja(azar(14, 20), "var(--tallo)")}</g><g class="cabeza" transform="translate(${k * .4} ${-tallo}) rotate(${azar(-14, 14).toFixed(1)})">${cabeza(t, c)}</g><circle class="toque" cx="${k * .4}" cy="${-tallo - 6}" r="30" fill="transparent"/>`, x, y, 90, tallo + 60, (.5 + y) * escala(), nace ? "nace" : "", [3, 5.5]);
    Object.assign(el.dataset, { t, c, y }); if (nace) luego(() => el.classList.remove("nace"), 1200);
  }
  function pasto(y: number, x: number) { let h = ""; for (let i = 0; i < 7; i++) { const b = azar(-14, 14), a = azar(18, 38), c = b + azar(-10, 10); h += `<path d="M${b - 1.6} 0Q${c} ${-a * .6} ${c + azar(-6, 6)} ${-a}Q${c + 1} ${-a * .55} ${b + 1.6} 0Z" fill="${i % 2 ? "var(--pasto)" : "var(--pasto-2)"}"/>`; } planta(h, x, y, 60, 40, .5 + y * .9, "mata", [2.5, 4], 1.04); }
  function arbol(y: number, x: number) {
    const k = entero(0, 2), d = k === 0 ? `<path d="M-3 0L-2 -34L2 -34L3 0Z" fill="var(--tronco)"/><circle cx="-12" cy="-42" r="16" fill="var(--arbol-2)"/><circle cx="12" cy="-44" r="17" fill="var(--arbol-2)"/><circle cx="0" cy="-58" r="19" fill="var(--arbol)"/><circle cx="-8" cy="-46" r="14" fill="var(--arbol)"/><circle cx="10" cy="-50" r="13" fill="var(--arbol)"/>`
      : k === 1 ? `<rect x="-2.5" y="-12" width="5" height="12" fill="var(--tronco)"/><path d="M0 -84L14 -56L8 -56L20 -34L12 -34L24 -12L-24 -12L-12 -34L-20 -34L-8 -56L-14 -56Z" fill="var(--arbol-2)"/><path d="M0 -84L14 -56L8 -56L20 -34L12 -34L24 -12L0 -12Z" fill="var(--arbol)" opacity=".55"/>`
        : `<ellipse cx="-12" cy="-10" rx="16" ry="12" fill="var(--arbol-2)"/><ellipse cx="10" cy="-12" rx="18" ry="14" fill="var(--arbol)"/><ellipse cx="-2" cy="-18" rx="13" ry="11" fill="var(--arbol)"/>`;
    planta(d, x, y, 70, k === 2 ? 40 : 90, (.45 + y * 1.2) * escala(), "mata arbolito", [5, 8]);
  }
  let ancho = 0;
  function sembrar() {
    capa.innerHTML = ""; const W = (ancho = prado.clientWidth), H = prado.clientHeight, n = Math.round(Math.min(110, Math.max(66, (W * H) / 5200)));
    for (let i = 0; i < Math.round(Math.max(7, W / 55)); i++) arbol(azar(-.02, .2), azar(-20, W + 20));
    for (let i = 0; i < n; i++) flor(Math.pow((i + Math.random()) / n, .85) * .82 + .04, azar(W * .04, W * .96));
    for (let i = 0; i < Math.round(W / 26); i++) pasto(azar(.55, 1), azar(0, W));
  }

  /* ---------- Juntar ---------- */
  function cortar(el: HTMLElement | null) {
    if (!el || el.classList.contains("cortada") || !o.cabe()) return;
    el.classList.add("cortada"); const t = +el.dataset.t!, c = +el.dataset.c!, y = +el.dataset.y!, a = el.querySelector(".cabeza")!.getBoundingClientRect(), b = o.destino()?.getBoundingClientRect(); o.juntar(t, c); toque(8); suena("flor", t);
    if (b && !sinMovimiento()) {
      const v = document.createElement("div"), k = Math.max(a.width, a.height, 30), dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
      v.className = "flor-vuela"; v.style.cssText = `left:${a.left + a.width / 2 - k / 2}px;top:${a.top + a.height / 2 - k / 2}px;width:${k}px;height:${k}px`; v.innerHTML = `<svg viewBox="-30 -30 60 60">${cabeza(t, c)}</svg>`; prado.append(v);
      v.animate([{ transform: "none" }, { transform: `translate(${dx * .5}px,${dy * .5 - 60}px) scale(.9) rotate(90deg)`, offset: .5 }, { transform: `translate(${dx}px,${dy}px) scale(.35) rotate(200deg)`, opacity: .2 }], { duration: 640, easing: "cubic-bezier(.4,0,.2,1)" }).onfinish = () => { v.remove(); o.llego(); };
      if (Math.random() < .4) { const p = document.createElement("div"); p.className = "piropo"; p.textContent = alguno(PIROPOS); p.style.left = `${Math.max(56, Math.min(innerWidth - 56, a.left + a.width / 2))}px`; p.style.top = `${a.top - 6}px`; prado.append(p); luego(() => p.remove(), 1300); }
    } else o.llego();
    luego(() => el.remove(), 480); luego(() => flor(Math.min(.86, Math.max(.04, y + azar(-.08, .08))), azar(prado.clientWidth * .04, prado.clientWidth * .96), true), azar(2500, 6000));
  }
  const en = (x: number, y: number) => { const e = document.elementFromPoint(x, y); return e?.classList?.contains("toque") ? e.closest<HTMLElement>(".flor") : null; };
  let arrastra = false;
  const baja = (e: PointerEvent) => { if ((e.target as Element).closest("button")) return; arrastra = true; try { prado.setPointerCapture(e.pointerId); } catch { /* nada */ } cortar(en(e.clientX, e.clientY)); };
  const mueve = (e: PointerEvent) => { if (!arrastra) return; const l = e.getCoalescedEvents?.() ?? []; (l.length ? l : [e]).forEach(p => cortar(en(p.clientX, p.clientY))); };
  const sube = () => { arrastra = false; };
  prado.addEventListener("pointerdown", baja); prado.addEventListener("pointermove", mueve); prado.addEventListener("pointerup", sube); prado.addEventListener("pointercancel", sube);

  /* ---------- Lo que cae o vuela ---------- */
  let l: any[] = [], tipo = "", W = 0, H = 0, id = 0, rayo = 0, hora: Hora = "dia", tiempo: Tiempo = "despejado";
  const medir = () => { const k = Math.min(2, devicePixelRatio || 1); W = prado.clientWidth; H = prado.clientHeight; cv.width = W * k; cv.height = H * k; ctx.setTransform(k, 0, 0, k, 0, 0); };
  const nueva = (ini: boolean): any => tipo === "lluvia" ? { x: azar(-50, W + 50), y: ini ? azar(-H, H) : azar(-60, -10), v: azar(13, 20), l: azar(12, 22), a: azar(.25, .55), f: H * azar(.6, 1.05) } : tipo === "nieve" ? { x: azar(0, W), y: ini ? azar(-H, H) : -10, v: azar(.6, 1.6), r: azar(1.2, 3.4), f: azar(0, 6.3), a: azar(.6, 1) }
    : tipo === "luciernagas" ? { x: azar(0, W), y: azar(H * .45, H * .95), vx: azar(-.3, .3), vy: azar(-.3, .3), f: azar(0, 6.3), r: azar(1.4, 2.6) } : { x: azar(-40, W), y: ini ? azar(0, H) : azar(-30, H * .4), vx: azar(.4, 1.1), vy: azar(.2, .6), g: azar(0, 6.3), vg: azar(-.04, .04), c: alguno(["#ffc2d4", "#ffe0ea", "#fff3c4", "#ffd6e7"]), f: azar(0, 6.3) };
  const truena = () => { rayo = luego(() => { if (tiempo !== "lluvia") return; rayoEl.classList.remove("brilla"); void rayoEl.offsetWidth; rayoEl.classList.add("brilla"); truena(); }, azar(7000, 16000)); };
  function nubes() { nubesEl.innerHTML = Array.from({ length: { despejado: 4, nublado: 9, lluvia: 11, neblina: 6, nieve: 8 }[tiempo] }, () => { const w = azar(90, 200) * (tiempo === "lluvia" || tiempo === "nublado" ? 1.4 : 1); return `<div class="nube" style="top:${azar(2, tiempo === "despejado" ? 26 : 34)}%;width:${w}px;height:${w * .38}px;--d:${azar(90, 200).toFixed(0)}s;--r:${-azar(0, 200).toFixed(0)}s;opacity:${azar(.7, .98).toFixed(2)}"><svg viewBox="0 0 110 40" preserveAspectRatio="none"><rect x="14" y="20" width="84" height="16" rx="8"/>${Array.from({ length: entero(4, 6) }, (_, k) => `<ellipse cx="${20 + k * 14 + azar(-4, 4)}" cy="${azar(14, 22)}" rx="${azar(14, 22)}" ry="${azar(11, 17)}"/>`).join("")}</svg></div>`; }).join(""); }
  function cielo(h: Hora, t: Tiempo) {
    const otro = tiempo !== t || !nubesEl.children.length; hora = h; tiempo = t; prado.dataset.hora = h; prado.dataset.clima = t; if (otro) nubes();
    const n = t === "lluvia" ? "lluvia" : t === "nieve" ? "nieve" : h === "noche" && t !== "nublado" ? "luciernagas" : (h === "dia" || h === "atardecer") && t === "despejado" ? "petalos" : ""; if (n === tipo && l.length) return;
    tipo = n; medir(); l = tipo ? Array.from({ length: Math.round(({ lluvia: 130, nieve: 90, luciernagas: 22, petalos: 14 } as any)[tipo] * Math.max(.8, Math.min(2.4, (W * H) / 3e5))) }, () => nueva(true)) : [];
    cancelAnimationFrame(id); ctx.clearRect(0, 0, W, H); if (tipo && !sinMovimiento()) id = requestAnimationFrame(cuadro); clearTimeout(rayo); if (t === "lluvia") truena();
  }
  let antes = 0;
  function cuadro(ts: number) {
    id = requestAnimationFrame(cuadro); if (document.hidden) return; const d = Math.min(3, (ts - (antes || ts)) / 16.7); antes = ts; ctx.clearRect(0, 0, W, H);
    l.forEach((p, i) => {
      if (tipo === "lluvia") { p.x -= p.v * .22 * d; p.y += p.v * d; ctx.strokeStyle = `rgba(220,230,245,${p.a})`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + p.l * .22, p.y - p.l); ctx.stroke(); if (p.y > p.f) { ctx.beginPath(); ctx.ellipse(p.x, p.y, 4, 1.4, 0, 0, 7); ctx.stroke(); l[i] = nueva(false); } }
      else if (tipo === "nieve") { p.f += .02 * d; p.x += Math.sin(p.f) * .5 * d; p.y += p.v * d; ctx.fillStyle = `rgba(255,255,255,${p.a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); if (p.y > H + 5) l[i] = nueva(false); }
      else if (tipo === "luciernagas") { p.f += .03 * d; p.vx = Math.max(-.5, Math.min(.5, p.vx + azar(-.04, .04))); p.vy = Math.max(-.4, Math.min(.4, p.vy + azar(-.04, .04))); p.x += p.vx * d; p.y += p.vy * d; if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < H * .4 || p.y > H) p.vy *= -1; const b = (Math.sin(p.f) + 1) / 2, g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 6); g.addColorStop(0, `rgba(255,246,160,${.9 * b})`); g.addColorStop(1, "rgba(255,246,160,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 6, 0, 7); ctx.fill(); }
      else { p.f += .03 * d; p.g += p.vg * d; p.x += (p.vx + Math.sin(p.f) * .4) * d; p.y += (p.vy + Math.cos(p.f * .7) * .2) * d; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.g); ctx.scale(1, Math.abs(Math.sin(p.f)) * .6 + .4); ctx.fillStyle = p.c; ctx.beginPath(); ctx.ellipse(0, 0, 5, 3, 0, 0, 7); ctx.fill(); ctx.restore(); if (p.x > W + 20 || p.y > H + 20) l[i] = nueva(false); }
    });
  }
  let tr = 0; const cambio = () => { clearTimeout(tr); tr = window.setTimeout(() => { if (Math.abs(prado.clientWidth - ancho) > 60) sembrar(); medir(); }, 250); }; addEventListener("resize", cambio);
  sembrar();
  return { cielo, desmontar() { cancelAnimationFrame(id); clearTimeout(tr); pausas.forEach(clearTimeout); removeEventListener("resize", cambio); prado.removeEventListener("pointerdown", baja); prado.removeEventListener("pointermove", mueve); prado.removeEventListener("pointerup", sube); prado.removeEventListener("pointercancel", sube); capa.innerHTML = ""; nubesEl.innerHTML = ""; } };
}
