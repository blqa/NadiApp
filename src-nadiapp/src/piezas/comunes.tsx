import { ChevronLeft } from "lucide-react";
import type { ReactNode } from "react";
import { atras } from "@/ruta";
import type { Nombre } from "@/nube/sesion";

/** Encabezado de una pantalla de adentro: regresar, y a la derecha lo que haga falta.
    honda: pantalla que vive dentro de otra; en la computadora esas sí llevan el botón de regresar */
export function Cabeza({ casa = "hoy", derecha, alRegresar, centro, honda }: { casa?: string; derecha?: ReactNode; alRegresar?: () => void; centro?: ReactNode; honda?: boolean }) {
  return (
    <header className={honda ? "cabeza honda" : "cabeza"}>
      <button type="button" className="redondo" onClick={alRegresar ?? (() => atras(casa))} aria-label="Regresar"><ChevronLeft strokeWidth={2.4} /></button>
      <div className="hueco">{centro}</div>
      <div>{derecha}</div>
    </header>
  );
}
export const Quien = ({ n, tam }: { n: Nombre | string; tam?: string }) => (
  <span className={`quien ${n.toLowerCase()}`} style={tam ? { ["--tam" as any]: tam } : undefined} aria-hidden="true">{n[0]}</span>
);
export const Cargando = () => <div className="cargando" role="status" aria-label="Cargando"><i /></div>;

export function Llave({ si, cambiar, nombre }: { si: boolean; cambiar: (v: boolean) => void; nombre: string }) {
  return <button type="button" role="switch" aria-checked={si} aria-label={nombre} className="llave" onClick={() => cambiar(!si)} />;
}
export const Corazon = ({ lleno = true }: { lleno?: boolean }) => (
  <svg viewBox="0 0 24 24" fill={lleno ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" aria-hidden="true"><path d="M12 20.6S3.400 15.600 2.300 9.900C1.600 6.300 4 3.700 7 3.700c2 0 3.800 1.100 5 3 1.200-1.900 3-3 5-3 3 0 5.400 2.600 4.700 6.200C20.600 15.600 12 20.600 12 20.600Z" /></svg>
);
