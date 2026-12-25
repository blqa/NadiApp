import { useEffect, useRef } from "react";
/** Un mapa chiquito para tocar dónde fue */
export function ElegirLugar({ v, elegir }: { v: [number, number] | null; elegir: (p: [number, number]) => void }) {
  const ref = useRef<HTMLDivElement>(null), f = useRef(elegir); f.current = elegir;
  useEffect(() => {
    let m: any, vivo = true;
    import("./mapa").then(({ nuevoMapa, corazon, L, CDMX }) => {
      if (!vivo || !ref.current) return;
      m = nuevoMapa(ref.current).setView(v ?? CDMX, v ? 13 : 9);
      let p = v ? L.marker(v, { icon: corazon() }).addTo(m) : null;
      m.on("click", (e: any) => { const q: [number, number] = [+e.latlng.lat.toFixed(5), +e.latlng.lng.toFixed(5)]; p ? p.setLatLng(q) : (p = L.marker(q, { icon: corazon() }).addTo(m)); f.current(q); });
    }).catch(() => {});
    return () => { vivo = false; m?.remove(); };
  }, []); // eslint-disable-line
  return <div className="elegir-lugar"><div ref={ref} role="application" aria-label="Mapa: toca dónde fue" /><small>Toca el mapa donde fue</small></div>;
}
