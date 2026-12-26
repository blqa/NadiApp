import { useEffect, useRef } from "react";
/** Un mapa chiquito para tocar dónde fue. El pin también se puede arrastrar */
export function ElegirLugar({ v, elegir, dice = "Toca el mapa donde fue" }: { v: [number, number] | null; elegir: (p: [number, number]) => void; dice?: string }) {
  const ref = useRef<HTMLDivElement>(null), f = useRef(elegir), api = useRef<{ m: any; pon: (q: [number, number]) => void } | null>(null), puesto = useRef(""); f.current = elegir;
  useEffect(() => {
    let vivo = true, m: any;
    import("./mapa").then(({ nuevoMapa, corazon, L, CDMX }) => {
      if (!vivo || !ref.current) return;
      m = nuevoMapa(ref.current).setView(v ?? CDMX, v ? 13 : 9); let p: any = null;
      const avisa = (x: { lat: number; lng: number }) => { const q: [number, number] = [+x.lat.toFixed(5), +x.lng.toFixed(5)]; puesto.current = q.join(); f.current(q); };
      const pon = (q: [number, number]) => { if (p) p.setLatLng(q); else { p = L.marker(q, { icon: corazon(), draggable: true, autoPan: true }).addTo(m); p.on("dragend", () => avisa(p.getLatLng())); } };
      if (v) { pon(v); puesto.current = v.join(); }
      m.on("click", (e: any) => { pon([e.latlng.lat, e.latlng.lng]); avisa(e.latlng); });
      api.current = { m, pon };
    }).catch(() => {});
    return () => { vivo = false; api.current = null; m?.remove(); };
  }, []); // eslint-disable-line
  /* Si el lugar cambió desde afuera (por ejemplo, con el buscador), el mapa vuela hasta allá */
  useEffect(() => { if (!v || v.join() === puesto.current || !api.current) return; puesto.current = v.join(); api.current.pon(v); api.current.m.setView(v, 13, { animate: true }); }, [v?.[0], v?.[1]]); // eslint-disable-line
  return <div className="elegir-lugar"><div ref={ref} role="application" aria-label="Mapa: toca dónde fue" /><small>{dice}</small></div>;
}
