import { useEffect, useRef, useState } from "react";
import { ImagePlus, MapPin, X } from "lucide-react";
import { NUESTRO, poner, quitar, type Con } from "@/nube";
import { useYo } from "@/nube/sesion";
import { Hoja, Seguro } from "@/piezas/Hoja";
import { avisar, intentar } from "@/piezas/avisos";
import { fiesta } from "@/piezas/chispas";
import { nuevoId } from "@/util/azar";
import { idDia } from "@/util/fechas";
import { achicar } from "@/util/imagen";
import type { Recuerdo } from "@/hoy/doradas";
import { buscarLugar } from "./buscarLugar";
import { ElegirLugar } from "./ElegirLugar";
import { contarle } from "@/avisos/cartero";

const TOPE = 6;
interface F { id: string; mini: string; grande?: string }
/** Para guardar un recuerdo nuevo (o cambiar uno que ya subieron) */
export function FormaRecuerdo({ abierta, cerrar, r, listo }: { abierta: boolean; cerrar: () => void; r?: Con<Recuerdo>; listo: (id: string) => void }) {
  return <Hoja abierta={abierta} cerrar={cerrar} clase="ancha" titulo={r ? "Cambiar el recuerdo" : "Guardar un recuerdo"}><Forma r={r} cerrar={cerrar} listo={listo} /></Hoja>;
}
function Forma({ r, cerrar, listo }: { r?: Con<Recuerdo>; cerrar: () => void; listo: (id: string) => void }) {
  const yo = useYo(), entrada = useRef<HTMLInputElement>(null);
  const [t, setT] = useState(r?.titulo ?? ""), [d, setD] = useState(r?.fecha ?? idDia()), [x, setX] = useState(r?.texto ?? ""), [lugar, setLugar] = useState<Recuerdo["lugar"]>(r?.lugar ?? null);
  const [fs, setFs] = useState<F[]>((r?.fotos ?? []).map((id, i) => ({ id, mini: r?.minis?.[i] ?? "" }))), [va, setVa] = useState(""), [mapa, setMapa] = useState(false), [seguro, setSeguro] = useState(false);
  useEffect(() => { if (!r) try { const b = JSON.parse(sessionStorage.getItem("nadiapp-recuerdo") ?? "null"); if (b) { setT(b.t); setX(b.x); } } catch { /* nada */ } }, []); // eslint-disable-line
  useEffect(() => { if (!r) try { sessionStorage.setItem("nadiapp-recuerdo", JSON.stringify({ t, x })); } catch { /* nada */ } }, [t, x]); // eslint-disable-line

  async function meter(l: FileList | null) {
    const as = [...(l ?? [])].slice(0, TOPE - fs.length); if (!as.length) return;
    setVa("Acomodando las fotos…");
    for (const a of as) { try { const { grande, mini } = await achicar(a); setFs(v => [...v, { id: nuevoId(), mini, grande }]); } catch { avisar("Una foto no se pudo abrir"); } }
    setVa(""); if (entrada.current) entrada.current.value = "";
  }
  async function guardar() {
    if (!t.trim()) { avisar("Ponle un título"); return; }
    setVa("Guardando…"); let bien = false; const id = r?.id ?? nuevoId();
    await intentar((async () => {
      for (const f of fs) if (f.grande) await poner(`${NUESTRO}/fotos/${f.id}`, { d: f.grande, r: id });
      await poner(`${NUESTRO}/recuerdos/${id}`, { titulo: t.trim(), fecha: d || idDia(), texto: x.trim(), lugar: lugar?.nombre ? lugar : null, por: r?.por ?? yo.nombre, fotos: fs.map(f => f.id), minis: fs.map(f => f.mini), creado: r?.creado ?? Date.now() }, false);
      for (const f of r?.fotos ?? []) if (!fs.some(y => y.id === f)) quitar(`${NUESTRO}/fotos/${f}`).catch(() => {});
      bien = true;
    })());
    setVa(""); if (!bien) return; if (!r) contarle("recuerdo", { id });
    try { sessionStorage.removeItem("nadiapp-recuerdo"); } catch { /* nada */ }
    cerrar(); avisar(r ? "Recuerdo cambiado" : "Ya hay una estrella nueva en su cielo"); if (!r) fiesta(5); setTimeout(() => listo(id), 350);
  }
  /* Al abrir el mapa busca solito el nombre que ya escribieron */
  const abrirMapa = () => { setMapa(m => !m); const n = lugar?.nombre?.trim(); if (!mapa && n && lugar?.lat == null) buscarLugar(n).then(([h]) => { if (h) setLugar(l => (l?.lat != null ? l : { nombre: l?.nombre || h.nombre, lat: h.lat, lng: h.lng })); }).catch(() => {}); };
  const borrar = () => intentar((async () => { await quitar(`${NUESTRO}/recuerdos/${r!.id}`); for (const f of r!.fotos ?? []) quitar(`${NUESTRO}/fotos/${f}`).catch(() => {}); })(), "Recuerdo quitado").then(cerrar);

  return (
    <div className="forma-recuerdo">
      <div className="subir-fotos">
        {fs.map(f => <span key={f.id}><img src={f.mini} alt="" /><button type="button" onClick={() => setFs(fs.filter(y => y !== f))} aria-label="Quitar esta foto"><X /></button></span>)}
        {fs.length < TOPE && <button type="button" className="mas" onClick={() => entrada.current?.click()}><ImagePlus /><span>{fs.length ? "Otra foto" : "Poner fotos"}</span></button>}
        <input ref={entrada} type="file" accept="image/*" multiple hidden onChange={e => meter(e.target.files)} />
      </div>
      <label className="campo"><span>¿Qué pasó?</span><input className="caja" value={t} onChange={e => setT(e.target.value)} maxLength={90} placeholder="Ponle un título" /></label>
      <label className="campo"><span>¿Cuándo?</span><input className="caja" type="date" value={d} max={idDia()} onChange={e => setD(e.target.value)} /></label>
      <label className="campo"><span>Cuéntalo</span><textarea className="caja" value={x} onChange={e => setX(e.target.value)} maxLength={2500} placeholder="Si quieres, con detalles" /></label>
      <div className="campo"><span>¿Dónde?</span><div className="con-boton"><input className="caja" value={lugar?.nombre ?? ""} onChange={e => setLugar({ ...(lugar ?? {}), nombre: e.target.value } as any)} maxLength={80} placeholder="Opcional" aria-label="Lugar" /><button type="button" className="boton suave" onClick={abrirMapa}><MapPin />{lugar?.lat != null ? "Cambiar" : "Mapa"}</button></div>
        {mapa && <ElegirLugar v={lugar?.lat != null ? [lugar.lat, lugar.lng!] : null} elegir={([lat, lng]) => setLugar({ nombre: lugar?.nombre ?? "", lat, lng })} />}</div>
      <button type="button" className="boton ancho" disabled={!!va} onClick={guardar}>{va || "Guardar"}</button>
      {r && <button type="button" className="boton peligro ancho" style={{ marginTop: ".6rem" }} onClick={() => setSeguro(true)}>Quitar este recuerdo</button>}
      <Seguro abierta={seguro} cerrar={() => setSeguro(false)} titulo="¿Quitar el recuerdo?" texto="Se borra para los dos, con todo y sus fotos." si="Sí, quitarlo" hacer={borrar} />
    </div>
  );
}
