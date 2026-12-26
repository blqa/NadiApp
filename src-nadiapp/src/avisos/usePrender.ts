import { useState } from "react";
import { avisar } from "@/piezas/avisos";
import { fiesta } from "@/piezas/chispas";
import { toque } from "@/util/toque";
import { prender } from "./cartero";

export const NO_JALO = "No se pudo. Revisa tu internet e intenta otra vez";
/** El botón de prender, con todo lo que puede pasar */
export function usePrender(otro: string, listo?: () => void) {
  const [va, setVa] = useState(false);
  return [va, () => {
    toque(8); setVa(true);
    prender().then(r => {
      setVa(false);
      if (r === "ok") { fiesta(5); avisar(`Listo. Aquí te va a sonar lo que te mande ${otro}`, undefined, "listo"); listo?.(); }
      else if (r === "falla") avisar(NO_JALO, undefined, "error"); else if (r === "no-quiso") avisar("Está bien. Se quedan apagados");
    }, () => { setVa(false); avisar(NO_JALO, undefined, "error"); });
  }] as const;
}
