/* Todo lo que se pide a The Movie Database (los pósters y los datos de las pelis) */
const LLAVE = "88627d2755d09e92764f9c2cb1e201b1", API = "https://api.themoviedb.org/3/";
export interface Peli { id: number; t: string; p: string; y: string; r?: string; v?: number }
const cache = new Map<string, Promise<any>>();
function pedir(ruta: string, q: Record<string, string | number> = {}) {
  const u = `${API}${ruta}?${new URLSearchParams({ api_key: LLAVE, language: "es-MX", ...Object.fromEntries(Object.entries(q).map(([k, v]) => [k, String(v)])) })}`;
  if (!cache.has(u)) { const p = fetch(u).then(r => { if (!r.ok) throw new Error("tmdb " + r.status); return r.json(); }); cache.set(u, p); p.catch(() => cache.delete(u)); }
  return cache.get(u)!;
}
const aPeli = (m: any): Peli => ({ id: m.id, t: m.title, p: m._p ?? (m.poster_path ? `https://image.tmdb.org/t/p/w342${m.poster_path}` : ""), y: (m.release_date ?? "").slice(0, 4), r: m.overview ?? "", v: m.vote_average });
export const buscarPelis = async (q: string) => ((await pedir("search/movie", { query: q, include_adult: "false" })).results ?? []).slice(0, 18).map(aPeli) as Peli[];
export const GENEROS: [string, string, Record<string, string>][] = [["", "Lo que sea", {}], ["amor", "De amor", { with_genres: "10749" }], ["risa", "Para reír", { with_genres: "35" }], ["miedo", "De miedo", { with_genres: "27" }], ["anim", "Animadas", { with_genres: "16" }], ["accion", "De acción", { with_genres: "28" }], ["misterio", "De misterio", { with_genres: "9648" }], ["llorar", "Para llorar", { with_genres: "18", "vote_average.gte": "7.5" }], ["mx", "Mexicanas", { with_origin_country: "MX", "vote_count.gte": "30" }]];
export async function descubrir(g: string, pag: number) {
  const x = GENEROS.find(y => y[0] === g)?.[2] ?? {}, r = await pedir("discover/movie", { sort_by: "popularity.desc", "vote_count.gte": 400, include_adult: "false", ...x, page: pag });
  return { pelis: ((r.results ?? []) as any[]).filter(m => !m.softcore && !m.adult).map(aPeli).filter(m => m.p), hay: pag < (r.total_pages ?? 1) };
}
export async function detalle(id: number) {
  const r = await pedir(`movie/${id}`); return { min: r.runtime as number, generos: ((r.genres ?? []) as any[]).map(g => g.name as string), texto: (r.overview as string) || "" };
}
export const duracion = (m: number) => (m ? `${Math.floor(m / 60) ? `${Math.floor(m / 60)} h ` : ""}${m % 60 ? `${m % 60} min` : ""}`.trim() : "");
