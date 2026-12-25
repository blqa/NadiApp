import { useEffect, useMemo, useRef, useState } from "react";
import { Maximize } from "lucide-react";
import { foto, fotosDe } from "@/contenido";
import { NUESTRO, useCol } from "@/nube";
import { ir } from "@/ruta";
import { linea, type Punto, type Recuerdo } from "@/hoy/doradas";
import { Cabeza } from "@/piezas/comunes";
import { toque } from "@/util/toque";
import { esPC, usePC } from "@/util/pc";
import "./mapa-pagina.css";

interface Sitio { lat: number; lng: number; nombre: string; ps: Punto[] }
export default function Mapa({ partes }: { partes: string[] }) {
  const recs = useCol<Recuerdo>(`${NUESTRO}/recuerdos`).valor, ref = useRef<HTMLDivElement>(null), tira = useRef<HTMLDivElement>(null), api = useRef<any>(null);
  const sitios = useMemo(() => {
    const r: Sitio[] = [];
    for (const p of linea(recs ?? [])) {
      const l = p.hito?.lugar ? { lat: p.hito.lugar[0], lng: p.hito.lugar[1], n: p.hito.lugar[2] } : p.rec?.lugar?.lat != null ? { lat: p.rec.lugar.lat, lng: p.rec.lugar.lng!, n: p.rec.lugar.nombre || p.titulo } : null;
      if (!l) continue; const s = r.find(x => Math.hypot(x.lat - l.lat, x.lng - l.lng) < .004); s ? s.ps.push(p) : r.push({ lat: l.lat, lng: l.lng, nombre: l.n, ps: [p] });
    }
    return r;
  }, [recs]);
  const [i, setI] = useState(-1), [falla, setFalla] = useState(false), pc = usePC();
  const img = (s: Sitio) => { for (const p of [...s.ps].reverse()) { const u = p.rec?.minis?.[0] ?? (fotosDe(p.hito ?? {})[0] && foto(fotosDe(p.hito!)[0])); if (u) return u; } };

  useEffect(() => {
    if (!sitios.length) return; let vivo = true;
    import("./mapa").then(({ nuevoMapa, corazon, L }) => {
      if (!vivo || !ref.current) return;
      const m = nuevoMapa(ref.current), pts = sitios.map(s => [s.lat, s.lng] as [number, number]);
      L.polyline(pts, { color: getComputedStyle(document.documentElement).getPropertyValue("--bugambilia"), weight: 3, opacity: .75, dashArray: "1 9", lineCap: "round" }).addTo(m);
      const ms = sitios.map((s, k) => L.marker([s.lat, s.lng], { icon: corazon(s.ps.length, img(s)), title: s.nombre, zIndexOffset: k * 10 }).addTo(m).on("click", () => { toque(7); elegir(k); }));
      const todos = (anima = true) => m.fitBounds(L.latLngBounds(pts), { paddingTopLeft: esPC() ? [400, 90] : [36, 110], paddingBottomRight: esPC() ? [80, 60] : [36, 250], maxZoom: 11, animate: anima });
      if (esPC()) L.control.zoom({ position: "bottomright", zoomInTitle: "Acercar", zoomOutTitle: "Alejar" }).addTo(m);
      api.current = { m, ms, todos }; todos(false);
      const k = sitios.findIndex(s => s.ps.some(p => p.clave === partes[0])); if (k >= 0) setTimeout(() => elegir(k), 350);
    }).catch(() => setFalla(true));
    return () => { vivo = false; api.current?.m.remove(); api.current = null; };
  }, [sitios]); // eslint-disable-line

  useEffect(() => { const k = sitios.findIndex(s => s.ps.some(p => p.clave === partes[0])); if (k >= 0 && api.current) elegir(k); }, [partes[0]]); // eslint-disable-line
  const vuela = (k: number) => { const a = api.current; if (!a) return; const s = sitios[k], z = Math.max(a.m.getZoom(), 11), p = a.m.project([s.lat, s.lng], z).add(esPC() ? [-180, 0] : [0, 70]); a.m.flyTo(a.m.unproject(p, z), z, { duration: .9 }); a.ms.forEach((x: any, j: number) => x.getElement()?.classList.toggle("elegido", j === k)); };
  function elegir(k: number) { setI(k); vuela(k); (tira.current?.children[k] as HTMLElement)?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" }); }
  const reloj = useRef(0);
  const alDeslizar = () => { if (pc) return; clearTimeout(reloj.current); reloj.current = window.setTimeout(() => { const t = tira.current!, c = t.scrollLeft + t.clientWidth / 2; let k = 0, d = 1e9; [...t.children].forEach((e, j) => { const x = Math.abs((e as HTMLElement).offsetLeft + (e as HTMLElement).offsetWidth / 2 - c); if (x < d) { d = x; k = j; } }); if (k !== i && i >= 0) { setI(k); vuela(k); } }, 130); };

  return (
    <main className="mapa-pagina">
      <div ref={ref} className="el-mapa" role="region" aria-label="Mapa con los lugares donde han estado" />
      {falla && <div className="vacio" style={{ position: "absolute", inset: "30% 0 auto" }}><p>El mapa no cargó. {pc ? "A la izquierda" : "Abajo"} están los lugares.</p></div>}
      <div className="encima"><Cabeza casa="nosotros" centro={<h1>{sitios.length} lugares</h1>} derecha={<button type="button" className="redondo lleno" onClick={() => { setI(-1); api.current?.todos(); }} aria-label="Ver todos"><Maximize /></button>} /></div>
      <div ref={tira} className="sitios" onScroll={alDeslizar}>
        {sitios.map((s, k) => (
          <article key={k} aria-current={i === k || undefined}>
            <button type="button" onClick={() => elegir(k)}>{img(s) && <img src={img(s)} alt="" loading="lazy" onError={e => e.currentTarget.remove()} />}<span><strong>{s.nombre}</strong><small>{s.ps.map(p => p.titulo).slice(-2).join(" y ")}</small></span></button>
            <button type="button" className="enlace" onClick={() => ir("historia/" + s.ps[s.ps.length - 1].clave)}>Ver en la historia</button>
          </article>
        ))}
      </div>
    </main>
  );
}
