/* Todas las cuentas de fechas de la app. Los días son texto "AAAA-MM-DD"
   (hora del teléfono) para no pelear con zonas horarias. */
import { datos } from "@/contenido";

export const DIA = 864e5;
export const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
export const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const dos = (n: number) => String(n).padStart(2, "0");

export const idDia = (d = new Date()) => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
export const deId = (id: string) => { const [a, m, d] = id.split("-").map(Number); return new Date(a, (m || 1) - 1, d || 1); };
export const hoy0 = (d = new Date()) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
export const masDias = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const difDias = (a: Date, b: Date) => Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / DIA);
export const miles = (n: number) => n.toLocaleString("es-MX");
export const mayus = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/** 23 de octubre · 23 de octubre de 2025 (si no es este año) */
export function fechaLarga(d: Date, conAno?: boolean) {
  const t = `${d.getDate()} de ${MESES[d.getMonth()]}`;
  return conAno ?? d.getFullYear() !== new Date().getFullYear() ? `${t} de ${d.getFullYear()}` : t;
}
export const fechaConDia = (d: Date) => `${DIAS[d.getDay()]} ${fechaLarga(d)}`;

export function cuando(t: unknown): string {
  if (!t) return "ahora";
  const d: Date = typeof (t as any)?.toDate === "function" ? (t as any).toDate() : new Date(t as any);
  const seg = (Date.now() - d.getTime()) / 1000;
  if (seg < 60) return "ahora";
  if (seg < 3600) return `hace ${Math.max(1, Math.round(seg / 60))} min`;
  const n = difDias(d, new Date());
  const hora = d.toLocaleTimeString("es-MX", { hour: "numeric", minute: "2-digit" });
  if (n === 0) return `hoy, ${hora}`;
  if (n === 1) return `ayer, ${hora}`;
  if (n < 7) return `el ${DIAS[d.getDay()]}`;
  return `el ${fechaLarga(d)}`;
}

export function faltan(n: number) {
  return n === 0 ? "es hoy" : n === 1 ? "mañana" : `faltan ${miles(n)} días`;
}

/* ---------- Los días juntos (la pausa no cuenta) ---------- */
const f = () => datos().fechas;
export const inicio = () => new Date(f().inicio);
export const pausa = () => new Date(f().pausa);
export const regreso = () => new Date(f().regreso);

export function diasJuntos(ahora = new Date()) {
  const uno = Math.floor((+pausa() - +inicio()) / DIA);
  const dos = Math.max(0, Math.floor((+ahora - +regreso()) / DIA));
  return { uno, dos, total: uno + dos, pausa: Math.round((+regreso() - +pausa()) / DIA) };
}
/** La fecha del día número n (0 = el 11 de junio de 2025) */
export function fechaDelDia(n: number) {
  const { uno } = diasJuntos();
  return n <= uno ? masDias(inicio(), n) : masDias(regreso(), n - uno);
}
/** Qué número de día es una fecha, o null si cae antes o en la pausa */
export function numeroDeDia(d: Date): number | null {
  const { uno } = diasJuntos();
  const a = difDias(inicio(), d);
  if (a < 0) return null;
  if (d < hoy0(pausa())) return Math.min(a, uno);
  const b = difDias(regreso(), d);
  return b < 0 ? null : uno + b;
}
function inicioSinPausa() {
  const i = inicio();
  return new Date(i.getFullYear(), i.getMonth(), i.getDate() + diasJuntos().pausa);
}
const diaDelMes = (a: number, m: number, d: number) => new Date(a, m, Math.min(d, new Date(a, m + 1, 0).getDate()));

export function proximoMesiversario(ahora = new Date()) {
  const i = inicioSinPausa(), h = hoy0(ahora);
  let s = diaDelMes(h.getFullYear(), h.getMonth(), i.getDate());
  if (s < h) s = diaDelMes(h.getFullYear(), h.getMonth() + 1, i.getDate());
  return { fecha: s, meses: (s.getFullYear() - i.getFullYear()) * 12 + (s.getMonth() - i.getMonth()), faltan: difDias(h, s) };
}
export function proximoAniversario(ahora = new Date()) {
  const i = inicioSinPausa(), h = hoy0(ahora);
  let a = new Date(h.getFullYear(), i.getMonth(), i.getDate());
  if (a < h) a = new Date(h.getFullYear() + 1, i.getMonth(), i.getDate());
  return { fecha: a, anos: a.getFullYear() - i.getFullYear(), faltan: difDias(h, a) };
}

/** Lee fechas escritas como en la historia: "23 al 25 de octubre de 2026", "Junio de 2025"… */
export function leerFecha(texto: string): { d: Date; exacta: boolean } | null {
  const m = texto.toLowerCase().match(new RegExp(`(?:(\\d{1,2})[^a-z]*(?:al \\d{1,2} )?de )?(${MESES.join("|")}) de (\\d{4})`));
  if (!m) return null;
  return { d: new Date(+m[3], MESES.indexOf(m[2]), m[1] ? +m[1] : 1), exacta: !!m[1] };
}

export type Momento = "madrugada" | "mañana" | "tarde" | "noche";
export function saludo(d = new Date()) {
  const h = d.getHours();
  return h < 5 ? "Buenas noches" : h < 12 ? "Buenos días" : h < 19 ? "Buenas tardes" : "Buenas noches";
}
/** Las 22:22, la hora en que empezó todo */
export const son2222 = (d = new Date()) => d.getHours() === 22 && d.getMinutes() === 22;
