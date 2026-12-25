/* Cómo se califican los tests (igual que siempre, para que los resultados viejos sirvan) */
import { BIG, ENE, MBTI } from "./textos";
export interface ResMbti { tipo: string; pct: Record<string, number>; fecha?: number }
export interface ResEne { tipo: number; ala: number; pct: Record<string, number>; fecha?: number }
export interface ResBig { pct: Record<string, number>; fecha?: number }
export interface Res { mbti?: ResMbti; ene?: ResEne; big?: ResBig }
export type Test = "mbti" | "ene" | "big";
export const EJES = ["EI", "SN", "TF", "JP"];

export function calcMbti(r: number[]): ResMbti {
  const s: Record<string, number> = { E: 0, I: 0, S: 0, N: 0, T: 0, F: 0, J: 0, P: 0 }, pct: Record<string, number> = {}; let tipo = "";
  MBTI.forEach(([eje], i) => { if (r[i] != null) s[eje[r[i]]]++; });
  for (const e of EJES) { const a = s[e[0]], b = s[e[1]]; pct[e] = Math.round((a / (a + b || 1)) * 100); tipo += a > b ? e[0] : b > a ? e[1] : e === "EI" ? "I" : e === "SN" ? "N" : e === "TF" ? "F" : "P"; }
  return { tipo, pct };
}
export function calcEne(r: number[]): ResEne {
  const s: Record<string, number> = {}; for (let t = 1; t <= 9; t++) s[t] = 0;
  ENE.forEach(([t], i) => { s[t] += (r[i] ?? 2) + 1; });
  const tipo = +Object.keys(s).sort((a, b) => s[b] - s[a])[0], izq = tipo === 1 ? 9 : tipo - 1, der = tipo === 9 ? 1 : tipo + 1;
  return { tipo, ala: s[izq] >= s[der] ? izq : der, pct: Object.fromEntries(Object.entries(s).map(([t, v]) => [t, Math.round(((v - 3) / 12) * 100)])) };
}
export function calcBig(r: number[]): ResBig {
  const s: Record<string, number> = { O: 0, C: 0, E: 0, A: 0, N: 0 };
  BIG.forEach(([k, , inv], i) => { const v = (r[i] ?? 2) + 1; s[k] += inv ? 6 - v : v; });
  return { pct: Object.fromEntries(Object.entries(s).map(([k, v]) => [k, Math.round(((v - 4) / 16) * 100)])) };
}
export const nivel = (p: number) => (p < 35 ? 0 : p < 65 ? 1 : 2);
export const NIVEL = ["bajo", "medio", "alto"];
/** “curiosa(o)” → curiosa para Nadia, curioso para Luis */
export const g = (t: string, n: string) => t.replace(/(\p{L}+)\((\p{L}+)\)/gu, (_, a: string, b: string) => {
  if (n !== "Luis") return a;
  if (b === "o" && a.endsWith("a")) return a.slice(0, -1) + "o"; if (b === "or" && a.endsWith("ora")) return a.slice(0, -1); if (b === "ón" && a.endsWith("ona")) return a.slice(0, -3) + "ón"; return a;
});
