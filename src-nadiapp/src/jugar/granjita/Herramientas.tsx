import { Armchair, Droplets, Hand, Shovel, Sprout, Wheat, type LucideIcon } from "lucide-react";
import { toque } from "@/util/toque";
import { CULTIVOS, DECORACIONES, ORDEN_CULTIVOS, ORDEN_DECOR, type CultivoId, type DecorId } from "./datos";
import type { Herramienta } from "./nube";
import type { EstadoGranja } from "./tipos";
import { duracionBonita } from "./tiempo";
import { Decoracion, Planta } from "./Sprites";

const H: [Herramienta, string, LucideIcon][] = [["mano", "Mano", Hand], ["arar", "Arar", Shovel], ["sembrar", "Sembrar", Sprout], ["regar", "Regar", Droplets], ["cosechar", "Cosechar", Wheat], ["decorar", "Decorar", Armchair]];
export function Herramientas({ herr, setHerr, semilla, setSemilla, decor, setDecor, estado, tienda }: { herr: Herramienta; setHerr: (h: Herramienta) => void; semilla: CultivoId; setSemilla: (c: CultivoId) => void; decor: DecorId; setDecor: (d: DecorId) => void; estado: EstadoGranja; tienda: () => void }) {
  const ss = ORDEN_CULTIVOS.filter(c => (estado.inv.semillas?.[c] ?? 0) > 0 || c === semilla), ds = ORDEN_DECOR.filter(d => (estado.inv.decor?.[d] ?? 0) > 0);
  return (
    <div className="g-abajo">
      {herr === "decorar" ? (
        <div className="g-elige" role="radiogroup" aria-label="Decoración">{ds.map(d => <button key={d} type="button" role="radio" aria-checked={decor === d} onClick={() => { setDecor(d); toque(5); }}><i><Decoracion id={d} /></i><span><b>{DECORACIONES[d].nombre}</b><small>Tienen {estado.inv.decor?.[d]}</small></span></button>)}<button type="button" className="mas-g" onClick={tienda}>{ds.length ? "Comprar más" : "Comprar decoraciones"}</button></div>
      ) : (herr === "mano" || herr === "sembrar") && (
        <div className="g-elige" role="radiogroup" aria-label="Semilla para sembrar">{ss.map(c => { const n = estado.inv.semillas?.[c] ?? 0; return <button key={c} type="button" role="radio" aria-checked={semilla === c} className={n ? "" : "agotada"} onClick={() => { setSemilla(c); toque(5); }}><i><Planta cultivo={c} etapa={3} /></i><span><b>{CULTIVOS[c].nombre}</b><small>{n ? `${n}, ${duracionBonita(CULTIVOS[c].duracion)}` : "No hay"}</small></span></button>; })}<button type="button" className="mas-g" onClick={tienda}>Más semillas</button></div>
      )}
      <nav className="g-herramientas" aria-label="Herramientas">{H.map(([id, n, I]) => <button key={id} type="button" aria-pressed={herr === id} onClick={() => { toque(6); setHerr(id); if (id === "decorar" && ds.length && !ds.includes(decor)) setDecor(ds[0]); }}><I /><span>{n}</span></button>)}</nav>
    </div>
  );
}
