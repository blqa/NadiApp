import { useEffect, useState } from "react";
import { NUESTRO, agregar } from "@/nube";
import { useYo } from "@/nube/sesion";
import { ir } from "@/ruta";
import { Cabeza } from "@/piezas/comunes";
import { avisar, intentar } from "@/piezas/avisos";
import { fiesta } from "@/piezas/chispas";
import { idDia, masDias } from "@/util/fechas";
import { usePC } from "@/util/pc";
import { contarle } from "@/avisos/cartero";

const BORRADOR = "nadiapp-carta";
const TIPOS = [
  { id: "carta", n: "Carta", d: "La abre cuando quiera." }, { id: "poema", n: "Poema", d: "Se guarda con los demás poemas." },
  { id: "cuando", n: "Abre cuando", d: "Para un momento en especial, como “cuando no puedas dormir”." }, { id: "capsula", n: "Cápsula", d: "Nadie la abre hasta la fecha que elijas." },
];
export function EscribirCarta() {
  const yo = useYo(), pc = usePC(), b = (() => { try { return JSON.parse(localStorage.getItem(BORRADOR) ?? "null") ?? {}; } catch { return {}; } })();
  const [tipo, setTipo] = useState<string>(b.tipo ?? "carta"), [t, setT] = useState<string>(b.t ?? ""), [x, setX] = useState<string>(b.x ?? ""), [abre, setAbre] = useState<string>(b.abre ?? ""), [dos, setDos] = useState(false), [va, setVa] = useState(false);
  useEffect(() => { const r = setTimeout(() => { try { t || x ? localStorage.setItem(BORRADOR, JSON.stringify({ tipo, t, x, abre })) : localStorage.removeItem(BORRADOR); } catch { /* nada */ } }, 300); return () => clearTimeout(r); }, [tipo, t, x, abre]);
  const manana = idDia(masDias(new Date(), 1));
  async function mandar() {
    if (!x.trim()) return avisar("La carta está en blanco");
    if (!t.trim()) return avisar(tipo === "cuando" ? "Di cuándo la puede abrir" : "Ponle un título");
    if (tipo === "capsula" && (!abre || abre < manana)) return avisar("Elige una fecha de mañana en adelante");
    setVa(true);
    const r = await intentar(agregar(`${NUESTRO}/cartas`, { de: yo.nombre, para: tipo === "capsula" && dos ? "Los dos" : yo.otro, tipo, titulo: t.trim(), texto: x.trim(), abre: tipo === "capsula" ? abre : null, creado: Date.now() }));
    setVa(false); if (!r) return; contarle(tipo as "carta", tipo === "capsula" ? { abre, dos } : undefined);
    try { localStorage.removeItem(BORRADOR); } catch { /* nada */ }
    fiesta(4); avisar(tipo === "capsula" ? "Cápsula enterrada" : `Ya está en el cajón de ${yo.otro}`); ir("cartas", { reemplazar: true, paso: "atras" });
  }
  return (
    <main className="pagina escribir">
      <Cabeza honda casa="cartas" derecha={<button type="button" className="boton chiquito" disabled={va} onClick={mandar}>{tipo === "capsula" ? "Enterrar" : "Mandar"}</button>} />
      <div className="que-escribes">
      <div className="fichas corre" role="radiogroup" aria-label="Qué vas a escribir">{TIPOS.map(k => <button key={k.id} type="button" role="radio" className="ficha" aria-checked={tipo === k.id} onClick={() => setTipo(k.id)}>{k.n}</button>)}</div>
      <p className="tenue chico" style={{ margin: ".7rem 0 1.1rem" }}>{TIPOS.find(k => k.id === tipo)!.d}</p>
      {tipo === "capsula" && <div className="de-capsula"><label className="campo"><span>Se abre el</span><input className="caja" type="date" min={manana} value={abre} onChange={e => setAbre(e.target.value)} /></label>
        <div className="fichas"><button type="button" className="ficha" aria-pressed={!dos} onClick={() => setDos(false)}>Para {yo.otro}</button><button type="button" className="ficha" aria-pressed={dos} onClick={() => setDos(true)}>Para los dos</button></div>{dos && <small>Tú tampoco la podrás leer hasta ese día.</small>}</div>}
      </div>
      <div className="papel-carta">
        <input value={t} onChange={e => setT(e.target.value)} maxLength={90} placeholder={tipo === "cuando" ? "Abre cuando…" : tipo === "poema" ? "Nombre del poema" : "Título"} aria-label="Título" />
        <textarea value={x} onChange={e => setX(e.target.value)} maxLength={20000} placeholder={`${yo.otro === "Nadia" ? "Querida" : "Querido"} ${yo.otro}:`} aria-label="El texto" />
        <span className="firma">{yo.nombre}</span>
      </div>
      <p className="chico tenue centro" style={{ marginTop: "1rem" }}>Se guarda como borrador en {pc ? "esta computadora" : "este teléfono"} mientras escribes.</p>
    </main>
  );
}
