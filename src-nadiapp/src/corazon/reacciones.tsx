import { Cara } from "./caras";
export const REACCIONES = [
  { id: "amor", nombre: "Me encantó" }, { id: "carinoso", nombre: "Awww" }, { id: "emocionado", nombre: "¡Sí!" }, { id: "risa", nombre: "Jajaja" }, { id: "triste", nombre: "Ay, no" },
];
export function Reaccion({ id, tam }: { id: string; tam: string }) {
  if (id === "amor") return <svg viewBox="-18 -18 36 36" style={{ width: tam, height: tam }} aria-hidden="true"><path d="M0 15C-14 6 -16.500 -1 -16 -6C-15.400 -12 -10.500 -14.500 -6.500 -13.800C-3.500 -13.300 -1 -11 0 -8.500C1 -11 3.500 -13.300 6.500 -13.800C10.500 -14.500 15.400 -12 16 -6C16.500 -1 14 6 0 15Z" fill="#e8365f" /><path d="M-11.500 -5C-11 -8 -9 -9.600 -6.500 -9.600" fill="none" stroke="#ffb3c6" strokeWidth="2.600" strokeLinecap="round" /></svg>;
  if (id === "risa") return <svg viewBox="-18 -18 36 36" style={{ width: tam, height: tam }} aria-hidden="true"><path d="M0 -16.500C10 -16.800 16.800 -9.500 16.500 0C16.300 10.500 9.500 16.700 -.5 16.500C-10.500 16.300 -16.700 9.500 -16.500 -.5C-16.300 -10 -9.500 -16.300 0 -16.500Z" fill="#ffc94a" /><g fill="none" stroke="#2b1b3d" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M-9.500 -6L-5 -3.500L-9.500 -1M9.500 -6L5 -3.500L9.500 -1" /><path d="M-7.500 2.500Q0 4.500 7.500 2.500Q6.500 12 0 12Q-6.500 12 -7.500 2.500Z" fill="#8a1e44" /></g><path d="M-3.500 10.500Q0 8 3.500 10.500Q0 12.500 -3.500 10.500Z" fill="#ff8fa8" /></svg>;
  return <Cara a={id} tam={tam} />;
}
