/** Número "al azar" entre 0 y 1 que siempre sale igual para la misma semilla. */
export function semilla(n: number) {
  let x = Math.imul((n + 1) ^ 0x9e3779b9, 0x85ebca6b);
  x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}
export const entre = (a: number, b: number) => a + Math.random() * (b - a);
export const alguno = <T,>(xs: T[]): T => xs[Math.floor(Math.random() * xs.length)];
export const nuevoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
export function revolver<T>(xs: T[], s = Math.random() * 1e9): T[] {
  const r = [...xs];
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(semilla(s + i) * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
}
