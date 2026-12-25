/* Leer links de YouTube y tiempos escritos a mano */
/** "1:15" → 75, "75" → 75, "1m15s" → 75, "1:02:03" → 3723. NaN si no se entiende, null si está vacío */
export function aSegundos(t?: string | null): number | null {
  t = String(t ?? "").trim().toLowerCase();
  if (!t) return null; if (/^\d+$/.test(t)) return +t;
  const h = t.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/);
  if (h && (h[1] || h[2] || h[3])) return (+h[1] || 0) * 3600 + (+h[2] || 0) * 60 + (+h[3] || 0);
  if (/^\d+(:\d{1,2}){1,2}$/.test(t)) return t.split(":").reduce((a, n) => a * 60 + +n, 0);
  return NaN;
}
export const aReloj = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
export function leerYoutube(link?: string): { id: string; inicio: number | null } | null {
  let u: URL; try { u = new URL(String(link ?? "").trim()); } catch { return null; }
  const host = u.hostname.replace(/^(www|m|music)\./, ""); let id: string | null = null;
  if (host === "youtu.be") id = u.pathname.slice(1).split("/")[0];
  else if (host === "youtube.com" || host === "youtube-nocookie.com") id = u.searchParams.get("v") ?? u.pathname.match(/^\/(?:embed|shorts|live|v)\/([\w-]{6,})/)?.[1] ?? null;
  if (!id || !/^[\w-]{6,}$/.test(id)) return null;
  const i = aSegundos(u.searchParams.get("t") ?? u.searchParams.get("start") ?? u.hash.match(/t=([\dhms]+)/)?.[1]);
  return { id, inicio: Number.isFinite(i) ? i : null };
}
