/* Corregir, mover, agregar o quitar un lugar del mapa. Lo que se cambia aquí se cambia para los dos */
import { useState } from "react";
import { Check, MapPin, Search, Trash2 } from "lucide-react";
import { NUESTRO, cambiar, poner } from "@/nube";
import { LUGARES, llaveDe, type Lugar, type Punto } from "@/hoy/doradas";
import { Hoja } from "@/piezas/Hoja";
import { avisar, intentar } from "@/piezas/avisos";
import { ir } from "@/ruta";
import { toque } from "@/util/toque";
import { buscarLugar, type Hallado } from "./buscarLugar";
import { ElegirLugar } from "./ElegirLugar";

const guardarEn = (p: Punto, l: Lugar | null) => (p.rec ? cambiar(`${NUESTRO}/recuerdos/${p.rec.id}`, { lugar: l }) : poner(LUGARES, { [llaveDe(p.hito!)]: { ...l, quitado: !l } }));
/** ps: los momentos de ese lugar. Sin ellos es un lugar nuevo y se escoge de qué momento es (sueltos) */
export function EditarLugar({ abierta, cerrar, ps, sueltos, listo }: { abierta: boolean; cerrar: () => void; ps?: Punto[]; sueltos: Punto[]; listo: (clave: string) => void }) {
  return <Hoja abierta={abierta} cerrar={cerrar} titulo={ps ? "Cambiar el lugar" : "Agregar un lugar"} clase="ancha"><Forma key={ps?.[0]?.clave ?? "n"} ps={ps} sueltos={sueltos} cerrar={cerrar} listo={listo} /></Hoja>;
}
function Forma({ ps, sueltos, cerrar, listo }: { ps?: Punto[]; sueltos: Punto[]; cerrar: () => void; listo: (clave: string) => void }) {
  const de = ps?.[0]?.lugar, [q, setQ] = useState(""), [l, setL] = useState<Hallado[] | null>(null), [va, setVa] = useState(""), [n, setN] = useState(de?.nombre ?? ""), [v, setV] = useState<[number, number] | null>(de?.lat != null ? [de.lat, de.lng!] : null), [cuales, setCuales] = useState<string[]>(ps?.map(p => p.clave) ?? []);
  const lista = ps ?? sueltos;
  async function buscar() {
    if (!q.trim()) return; setVa("busca"); setL(null);
    try { const r = await buscarLugar(q.trim()); setL(r); if (!r.length) avisar("No lo encontré. Prueba con el nombre y el estado, o toca el mapa"); } catch { avisar(navigator.onLine ? "El buscador no contestó. Puedes tocar el mapa" : "Sin internet no se puede buscar", undefined, "error"); }
    setVa("");
  }
  const tomar = (h: Hallado) => { toque(8); setV([h.lat, h.lng]); setN(h.nombre); setL(null); setQ(""); };
  async function guardar() {
    if (!v) return avisar("Busca el lugar o toca el mapa"); if (!n.trim()) return avisar("Ponle nombre al lugar"); if (!cuales.length) return avisar("Escoge de qué momento es");
    setVa("guarda"); const x = { nombre: n.trim().slice(0, 80), lat: v[0], lng: v[1] }; let bien = false;
    await intentar(Promise.all(lista.filter(p => cuales.includes(p.clave)).map(p => guardarEn(p, x))).then(() => { bien = true; })); setVa("");
    if (bien) { avisar(`Listo: ${x.nombre}`, undefined, "listo"); listo(cuales[0]); cerrar(); }
  }
  function sacar() {
    const antes = ps!.map(p => [p, p.lugar] as const); cerrar();
    intentar(Promise.all(ps!.map(p => guardarEn(p, null)))).then(r => { if (r) avisar("Ya no está en el mapa", { texto: "Deshacer", hacer: () => { intentar(Promise.all(antes.map(([p, x]) => guardarEn(p, x ?? null)))); } }); });
  }
  if (!ps && !sueltos.length) return <div className="vacio"><p>Todos los momentos ya tienen su lugar. Guarda un recuerdo nuevo y ahí le pones dónde fue.</p><button type="button" className="boton" onClick={() => ir("historia/nuevo")}>Guardar un recuerdo</button></div>;
  return (
    <div className="editar-lugar">
      <div className="su-mapa"><ElegirLugar v={v} elegir={p => setV(p)} dice={v ? "Arrastra el corazón o toca otro punto" : "Toca el mapa donde fue"} /></div>
      <div>
        <form className="campo" onSubmit={e => { e.preventDefault(); buscar(); }}><span>Búscalo por su nombre</span><div className="con-boton"><input className="caja" value={q} onChange={e => setQ(e.target.value)} placeholder="Pueblo y estado" enterKeyHint="search" aria-label="Buscar un lugar" /><button type="submit" className="boton suave" disabled={va === "busca"}><Search />{va === "busca" ? "Buscando" : "Buscar"}</button></div></form>
        {l && l.length > 0 && <ul className="lista hallados">{l.map((h, i) => <li key={i}><button type="button" className="fila" onClick={() => tomar(h)}><MapPin /><span className="medio"><b>{h.nombre}</b>{h.detalle && <small>{h.detalle}</small>}</span></button></li>)}</ul>}
        <label className="campo"><span>Cómo se llama en su mapa</span><input className="caja" value={n} onChange={e => setN(e.target.value)} maxLength={80} placeholder="Xonacatlán, Puebla" /></label>
        {(!ps || ps.length > 1) && <div className="campo"><span>{ps ? "Se cambia en" : "¿De qué momento es?"}</span><div className="fichas momentos-l">{lista.map(p => <button key={p.clave} type="button" className="ficha" aria-pressed={cuales.includes(p.clave)} onClick={() => setCuales(c => (ps ? (c.includes(p.clave) ? c.filter(x => x !== p.clave) : [...c, p.clave]) : [p.clave]))}>{cuales.includes(p.clave) && <Check />}{p.titulo}</button>)}</div></div>}
        <button type="button" className="boton ancho" disabled={va === "guarda"} onClick={guardar}>{va === "guarda" ? "Guardando…" : ps ? "Guardar" : "Ponerlo en el mapa"}</button>
        {ps && <button type="button" className="boton peligro ancho" style={{ marginTop: ".6rem" }} onClick={sacar}><Trash2 />Quitar del mapa</button>}
      </div>
    </div>
  );
}
