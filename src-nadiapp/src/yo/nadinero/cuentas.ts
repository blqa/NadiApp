/* =========================================================
   LAS CUENTAS DE NADINERO (sin nada de diseño)
   Hace las mismas cuentas que la hoja "Mis pagos":
   - Me pagan los 5 y los 20, o el siguiente día hábil.
   - Cada pago sale de la quincena que cae antes.
   - Un crédito en pausa no cuenta en nada.
   ========================================================= */
export interface Credito { id: string; tipo: "Préstamo" | "Tarjeta"; nombre: string; dia: number | null; color: string; debo: number | null; limite: number | null; pausado: boolean; pagos: Record<string, number> }
export interface Gasto { id: string; nombre: string; monto: number; dia: number | null; nota?: string }
export interface Estado {
  version?: number; inicio: string; tema?: string; sueldoBase: number; creditos: Credito[]; gastos: Gasto[];
  meses?: Record<string, { sueldo?: number; extra?: number }>; extraQ?: Record<string, number>; festivos?: { f: string; n: string }[];
  /** Lo que ya se pagó: "AAAA-MM-DD~id" */
  pagados?: Record<string, true>; actualizado?: number;
}
export const COLORES = ["#c8961e", "#38bdf8", "#0ea5e9", "#5a8cf2", "#bf73e6", "#009ee3", "#e11d48", "#16a34a", "#f97316", "#64748b"];
/** Para empezar de cero, sin ninguna cuenta inventada */
export const VACIO = (): Estado => ({ version: 1, inicio: mk(new Date()), tema: "Verde", sueldoBase: 0, creditos: [], gastos: [], meses: {}, extraQ: {}, festivos: festivosDe(new Date().getFullYear()) });
const lunes = (a: number, m: number, n: number) => { const d = new Date(a, m, 1); d.setDate(1 + ((8 - d.getDay()) % 7) + (n - 1) * 7); return dk(d); };
export function festivosDe(a: number) {
  return [a, a + 1].flatMap(y => [{ f: `${y}-01-01`, n: "Año Nuevo" }, { f: lunes(y, 1, 1), n: "Día de la Constitución" }, { f: lunes(y, 2, 3), n: "Natalicio de Benito Juárez" }, { f: `${y}-05-01`, n: "Día del Trabajo" }, { f: `${y}-09-16`, n: "Día de la Independencia" }, { f: lunes(y, 10, 3), n: "Día de la Revolución" }, { f: `${y}-12-25`, n: "Navidad" }]);
}

/* ---------- Fechas y números ---------- */
const D = (a: number, m: number, d: number) => new Date(a, m, d), dos = (n: number) => String(n).padStart(2, "0");
export const hoy = () => { const t = new Date(); return D(t.getFullYear(), t.getMonth(), t.getDate()); };
export const mk = (d: Date) => `${d.getFullYear()}-${dos(d.getMonth() + 1)}`;
export const dk = (d: Date) => `${mk(d)}-${dos(d.getDate())}`;
export const deMk = (k: string) => { const [a, m] = k.split("-").map(Number); return D(a, m - 1, 1); };
export const masMeses = (d: Date, n: number) => D(d.getFullYear(), d.getMonth() + n, 1);
export const dias = (a: Date, b: Date) => Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5);
export const M3 = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
export const MES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
export const D3 = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];
export const DIA = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
export const num = (v: unknown): number | null => { const x = parseFloat(String(v ?? "").replace(/[^0-9.-]/g, "")); return Number.isNaN(x) ? null : x; };
const f0 = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 }), f2 = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 2, minimumFractionDigits: 2 });
/** Sin centavos: $1,240 */
export const pesos = (n: number) => f0.format(Math.round(n) || 0);
/** Con centavos solo si los hay: $1,240 o $1,240.50 */
export const exacto = (n: number) => (Math.abs(n - Math.round(n)) < .005 ? f0.format(Math.round(n) || 0) : f2.format(n));

/* ---------- Cálculos ---------- */
export const meses13 = (s: Estado) => { const a = deMk(s.inicio); return Array.from({ length: 13 }, (_, i) => masMeses(a, i)); };
export const enMes = (dia: number, m: Date) => D(m.getFullYear(), m.getMonth(), Math.min(dia, D(m.getFullYear(), m.getMonth() + 1, 0).getDate()));
export function proximo(dia: number) { const t = hoy(), m = D(t.getFullYear(), t.getMonth(), 1), a = enMes(dia, m); return a >= t ? a : enMes(dia, masMeses(m, 1)); }
export const pagoDe = (c: Credito, m: Date) => num(c.pagos?.[mk(m)]) || 0;
export const activos = (s: Estado) => s.creditos.filter(c => !c.pausado);
export const sueldoDe = (s: Estado, m: Date) => s.meses?.[mk(m)]?.sueldo ?? s.sueldoBase;
export const extraDe = (s: Estado, m: Date) => s.meses?.[mk(m)]?.extra || 0;
export const fijosMes = (s: Estado) => s.gastos.reduce((t, g) => t + (num(g.monto) || 0), 0);
export const credMes = (s: Estado, m: Date) => activos(s).reduce((t, c) => t + pagoDe(c, m), 0);
export function delMes(s: Estado, m: Date) { const cred = credMes(s, m), fijos = fijosMes(s), entra = sueldoDe(s, m) + extraDe(s, m); return { cred, fijos, entra, queda: entra - cred - fijos }; }
function habil(s: Estado, d: Date) { const fs = new Set((s.festivos ?? []).map(x => x.f)); let x = new Date(d); while (x.getDay() === 0 || x.getDay() === 6 || fs.has(dk(x))) x = D(x.getFullYear(), x.getMonth(), x.getDate() + 1); return x; }
export interface Pago { fecha: Date; que: string; monto: number; tipo: "credito" | "gasto"; color: string; id: string; clave: string; listo: boolean }
const pago = (s: Estado, fecha: Date, o: { id: string; nombre: string }, monto: number, tipo: Pago["tipo"], color: string): Pago => { const clave = `${dk(fecha)}~${o.id}`; return { fecha, que: o.nombre, monto, tipo, color, id: o.id, clave, listo: !!s.pagados?.[clave] }; };
export interface Quincena { nominal: Date; pago: Date; fin: Date; mes: Date }
export function quincenas(s: Estado): Quincena[] {
  const a = deMk(s.inicio), l = Array.from({ length: 27 }, (_, i) => { const mes = masMeses(a, Math.floor(i / 2)), nominal = D(mes.getFullYear(), mes.getMonth(), i % 2 ? 20 : 5); return { nominal, pago: habil(s, nominal), mes }; });
  return l.slice(0, 26).map((q, i) => ({ ...q, fin: l[i + 1].pago }));
}
/** Todos los pagos de los 13 meses: créditos sin pausa y gastos con día */
export function todos(s: Estado): Pago[] {
  const l: Pago[] = [];
  for (const m of meses13(s)) {
    for (const c of activos(s)) { const n = pagoDe(c, m); if (n > 0 && c.dia) l.push(pago(s, enMes(c.dia, m), c, n, "credito", c.color)); }
    for (const g of s.gastos) if (g.dia && num(g.monto)) l.push(pago(s, enMes(g.dia, m), g, num(g.monto)!, "gasto", "var(--fijos)"));
  }
  return l.sort((a, b) => +a.fecha - +b.fecha);
}
export function proximos30(s: Estado): (Pago & { falta: number })[] {
  const t = hoy(), l: (Pago & { falta: number })[] = [];
  for (const c of activos(s)) { if (!c.dia) continue; const f = proximo(c.dia), n = pagoDe(c, f); if (n > 0 && dias(t, f) <= 30) l.push({ ...pago(s, f, c, n, "credito", c.color), falta: dias(t, f) }); }
  for (const g of s.gastos) { if (!g.dia || !num(g.monto)) continue; const f = proximo(g.dia); if (dias(t, f) <= 30) l.push({ ...pago(s, f, g, num(g.monto)!, "gasto", "var(--fijos)"), falta: dias(t, f) }); }
  return l.sort((a, b) => +a.fecha - +b.fecha);
}
/** Los gastos fijos sin día de pago se reparten mitad y mitad */
export const sinDia = (s: Estado) => s.gastos.filter(g => !g.dia).reduce((t, g) => t + (num(g.monto) || 0), 0);
export function deQuincena(s: Estado, q: Quincena, l = todos(s)) {
  const items = l.filter(p => p.fecha >= q.pago && p.fecha < q.fin), sd = sinDia(s) / 2, extra = num(s.extraQ?.[dk(q.nominal)]) || 0, total = items.reduce((t, p) => t + p.monto, 0) + sd, entra = sueldoDe(s, q.mes) / 2 + extra;
  return { items, sd, extra, total, entra, queda: entra - total };
}
/** Con los pagos que ya están apuntados, ¿cuándo se termina? (sin contar intereses) */
export function termina(c: Credito): { mes: Date } | { falta: number } | null {
  const d = num(c.debo); if (!d || d <= 0) return null;
  let r = d; const h = mk(hoy());
  for (const k of Object.keys(c.pagos ?? {}).filter(k => k >= h).sort()) { r -= num(c.pagos[k]) || 0; if (r <= .5) return { mes: deMk(k) }; }
  return { falta: r };
}
/** Tinta oscura o clara, la que se lea mejor encima de un color */
export function tintaPara(hex: string) {
  const n = parseInt(hex.slice(1), 16), l = [n >> 16 & 255, n >> 8 & 255, n & 255].map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }), y = .2126 * l[0] + .7152 * l[1] + .0722 * l[2];
  return 1.05 / (y + .05) > 4.3 ? "#fff" : "#1a1436";
}
