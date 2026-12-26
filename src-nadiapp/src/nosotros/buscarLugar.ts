/* Buscar un pueblo o un lugar por su nombre (OpenStreetMap). Solo busca cuando se toca "Buscar" */
export interface Hallado { nombre: string; detalle: string; lat: number; lng: number }
const EDO: Record<string, string> = { "Ciudad de México": "CDMX", "Estado de México": "Estado de México", "México": "Estado de México", "Veracruz de Ignacio de la Llave": "Veracruz", "Michoacán de Ocampo": "Michoacán", "Coahuila de Zaragoza": "Coahuila" };
export async function buscarLugar(q: string): Promise<Hallado[]> {
  const pide = async (x: string) => { const r = await fetch(`https://nominatim.openstreetmap.org/search?${new URLSearchParams({ q: x, format: "jsonv2", addressdetails: "1", limit: "8", "accept-language": "es" })}`); if (!r.ok) throw new Error("no contestó"); return (await r.json()) as any[]; };
  const l = await pide(/m[eé]xico/i.test(q) ? q : q + ", México"), otros = l.length ? l : await pide(q), vistos = new Set<string>();
  return otros.map((x): Hallado => {
    const a = x.address ?? {}, edo = EDO[a.state] ?? a.state ?? "", muni = a.city ?? a.town ?? a.county ?? a.municipality ?? "", nombre = String(x.name || x.display_name.split(",")[0]);
    return { nombre: edo && nombre !== edo ? `${nombre}, ${edo}` : a.country && a.country_code !== "mx" ? `${nombre}, ${a.country}` : nombre, detalle: [muni !== nombre ? muni : "", edo, a.country_code !== "mx" ? a.country : ""].filter(Boolean).join(", "), lat: Number(x.lat), lng: Number(x.lon) };
  }).filter(h => { const k = h.nombre + h.detalle; if (vistos.has(k)) return false; vistos.add(k); return true; }).slice(0, 5);
}
