/* Agregar la agenda a la pantalla de inicio: en Android con un botón, en iPhone desde Safari */
import { Share, SquarePlus } from "lucide-react";
import { esIphone, instalada, instalar, usePuedeInstalar } from "@/util/instalar";

export function Instalar() {
  const puede = usePuedeInstalar();
  if (instalada()) return <p className="tenue">Ya la tienes en tu pantalla de inicio. Ábrela desde ahí, como cualquier app.</p>;
  if (puede) return <><p className="tenue a-ayuda">Así la abres de un toque, como una app, con su propio ícono.</p><button type="button" className="boton ancho" onClick={() => instalar()}><SquarePlus />Agregar a mi pantalla de inicio</button></>;
  if (esIphone()) return (
    <ol className="a-pasos">
      <li>Ábrela en <b>Safari</b>.</li>
      <li>Toca <b>Compartir</b> <Share className="a-ico" aria-label="(el cuadrito con la flecha)" /> abajo.</li>
      <li>Escoge <b>Agregar a inicio</b> y luego <b>Agregar</b>.</li>
    </ol>
  );
  return <p className="tenue">En el menú del navegador (los tres puntitos) escoge <b>Agregar a la pantalla principal</b> o <b>Instalar app</b>.</p>;
}
