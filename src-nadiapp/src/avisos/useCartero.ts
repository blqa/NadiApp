/* Lo que hace la app con los avisos mientras está abierta (se usa una vez, en App) */
import { useEffect } from "react";
import { NUESTRO, useCol } from "@/nube";
import { useCartas } from "@/corazon/novedades";
import { idDia } from "@/util/fechas";
import { alAbrir, programar } from "./cartero";

export function useCartero() {
  const cartas = useCartas().valor, libros = useCol<{ abre?: string; por: string }>(`${NUESTRO}/biblioteca`).valor;
  useEffect(alAbrir, []);
  /* Se espera tantito para no mandar la lista que estaba guardada en el teléfono sino la buena */
  useEffect(() => { if (!cartas) return; const t = setTimeout(() => programar("cartas", cartas.filter(c => c.abre && c.abre > idDia()).map(c => ({ id: c.id, abre: c.abre!, de: c.de, dos: c.para === "Los dos" }))), 8000); return () => clearTimeout(t); }, [cartas]);
  useEffect(() => { if (!libros) return; const t = setTimeout(() => programar("libros", libros.filter(l => l.abre && l.abre > idDia()).map(l => ({ id: l.id, abre: l.abre!, de: l.por, dos: false }))), 9000); return () => clearTimeout(t); }, [libros]);
}
