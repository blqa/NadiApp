/* Los ánimos: ocho caritas dibujadas para NadiApp */
export interface Animo { id: string; nombre: (fem: boolean) => string; color: string; ojos: "punto" | "feliz" | "corazon" | "cerrado" | "triste" | "enojo" | "brillo" | "espiral"; boca: string; chapas?: boolean }
const g = (a: string, o: string) => (fem: boolean) => (fem ? a : o);
export const ANIMOS: Animo[] = [
  { id: "contento", nombre: g("Contenta", "Contento"), color: "#ffc94a", ojos: "punto", boca: "M-6 5Q0 11 6 5", chapas: true },
  { id: "carinoso", nombre: g("Cariñosa", "Cariñoso"), color: "#ff8fb4", ojos: "corazon", boca: "M-5 5.500Q0 10 5 5.500", chapas: true },
  { id: "emocionado", nombre: g("Emocionada", "Emocionado"), color: "#ff9a5c", ojos: "brillo", boca: "M-6 4Q0 14 6 4Z" },
  { id: "tranquilo", nombre: g("Tranquila", "Tranquilo"), color: "#8fd8b8", ojos: "feliz", boca: "M-4.500 5.500Q0 8.500 4.500 5.500", chapas: true },
  { id: "cansado", nombre: g("Cansada", "Cansado"), color: "#a9b6e8", ojos: "cerrado", boca: "M-3 7.500Q0 5.500 3 7.500" },
  { id: "estresado", nombre: g("Estresada", "Estresado"), color: "#c3a6f0", ojos: "espiral", boca: "M-6 7L-3 5L0 7L3 5L6 7" },
  { id: "triste", nombre: () => "Triste", color: "#82b9ee", ojos: "triste", boca: "M-5 8.500Q0 3.500 5 8.500" },
  { id: "enojado", nombre: g("Enojada", "Enojado"), color: "#f2776f", ojos: "enojo", boca: "M-5 8Q0 4 5 8" },
];
/** Una más, que solo se usa en LuNad */
const SENSIBLE: Animo = { id: "sensible", nombre: () => "Sensible", color: "#f7b2c4", ojos: "brillo", boca: "M-4.500 7.500Q-2 5.500 0 7.500T4.500 7", chapas: true };
export const animo = (id?: string) => (id === "sensible" ? SENSIBLE : ANIMOS.find(a => a.id === id));

const T = "#2b1b3d";
function Ojos({ t }: { t: Animo["ojos"] }) {
  const par = (f: (x: number, s: number) => React.ReactNode) => <>{f(-6, -1)}{f(6, 1)}</>;
  switch (t) {
    case "punto": return par(x => <circle cx={x} cy="-3" r="2" fill={T} />);
    case "brillo": return par(x => <><circle cx={x} cy="-3.500" r="3.400" fill={T} /><circle cx={x + 1.100} cy="-4.700" r="1.200" fill="#fff" /><circle cx={x - 1.100} cy="-2.400" r=".6" fill="#fff" /></>);
    case "feliz": return par(x => <path d={`M${x - 3} -2.500Q${x} -6 ${x + 3} -2.500`} />);
    case "cerrado": return par(x => <path d={`M${x - 3} -3.500Q${x} -.5 ${x + 3} -3.500`} />);
    case "corazon": return par(x => <path d="M0 3.200C-4.800 0 -3.800 -3.200 -1.800 -3.200C-.8 -3.200 0 -2 0 -2C0 -2 .8 -3.200 1.800 -3.200C3.800 -3.200 4.800 0 0 3.200Z" transform={`translate(${x} -3)`} fill="#c21d55" stroke="none" />);
    case "triste": return par((x, s) => <><circle cx={x} cy="-2" r="2" fill={T} /><path d={`M${x - 3 * s} -7.500L${x + 2 * s} -6`} /></>);
    case "enojo": return par((x, s) => <><circle cx={x} cy="-1.500" r="2" fill={T} /><path d={`M${x - 3.500 * s} -4.500L${x + 2.500 * s} -7`} /></>);
    case "espiral": return par(x => <path d={`M${x} -3a1 1 0 0 1 1.200 1a2.200 2.200 0 0 1-3.400-1a3 3 0 0 1 5.300-1.400`} strokeWidth="1.300" />);
  }
}
export function Cara({ a, tam = "3rem", clase }: { a?: string | null; tam?: string; clase?: string }) {
  const k = animo(a ?? undefined);
  return (
    <svg className={clase} viewBox="-18 -18 36 36" width={tam} height={tam} style={{ width: tam, height: tam }} aria-hidden="true">
      {k ? (
        <>
          <path d="M0 -16.500C10 -16.800 16.800 -9.500 16.500 0C16.300 10.500 9.500 16.700 -.5 16.500C-10.500 16.300 -16.700 9.500 -16.500 -.5C-16.300 -10 -9.500 -16.300 0 -16.500Z" fill={k.color} />
          {k.chapas && <><ellipse cx="-10.500" cy="3" rx="2.600" ry="1.700" fill="#f2557c" opacity=".45" /><ellipse cx="10.500" cy="3" rx="2.600" ry="1.700" fill="#f2557c" opacity=".45" /></>}
          <g fill="none" stroke={T} strokeWidth="1.900" strokeLinecap="round" strokeLinejoin="round"><Ojos t={k.ojos} /><path d={k.boca} fill={k.boca.endsWith("Z") ? "#8a1e44" : "none"} /></g>
        </>
      ) : (
        <g fill="none" stroke="currentColor" strokeWidth="1.700" strokeLinecap="round" opacity=".55"><circle r="15.500" strokeDasharray="3.200 4.200" /><path d="M0 -5V5M-5 0H5" /></g>
      )}
    </svg>
  );
}
