/* El patio: cómo están el hijito y la granjita ahorita */
import { useEffect, useState } from "react";
import { useCol, useDoc } from "@/nube";
import { ir } from "@/ruta";
import { useAcompanante } from "@/jugar/cuidar";
import { Cuidar } from "@/jugar/Cuidar";
import { Mascota } from "@/jugar/Mascota";
import { pancita } from "@/jugar/hijito";
import { Gato, Planta } from "@/jugar/granjita/Sprites";
import { estaLista, progreso } from "@/jugar/granjita/tiempo";
import type { EstadoGranja, Mascota as Gatito, Parcela } from "@/jugar/granjita/tipos";
import "./patio.css";

export default function Patio() {
  const h = useAcompanante(), [cuidar, setCuidar] = useState(false), [ahora, setAhora] = useState(Date.now());
  const ps = useCol<Parcela>("granjita/estado/parcelas").valor, e = useDoc<EstadoGranja>("granjita/estado").valor, g = useDoc<Gatito>("granjita/mascota").valor;
  useEffect(() => { const t = setInterval(() => setAhora(Date.now()), 30e3); return () => clearInterval(t); }, []);
  const vivas = (ps ?? []).filter(p => p.cultivo), listas = vivas.filter(p => estaLista(p, ahora)), secas = vivas.filter(p => p.estado === "sembrada");
  const muestra = [...vivas].sort((a, b) => +estaLista(b, ahora) - +estaLista(a, ahora)).slice(0, 6);
  const p = h ? pancita(h.comidaAt, ahora) : 1;
  const granja = !e ? "Todavía no la estrenan" : listas.length ? `${listas.length} ${listas.length === 1 ? "planta lista" : "plantas listas"} para cosechar` : secas.length ? `Falta regar ${secas.length}` : vivas.length ? `${vivas.length} ${vivas.length === 1 ? "planta creciendo" : "plantas creciendo"}` : "No hay nada sembrado";
  return (
    <section className="patio" aria-label="El patio">
      <svg className="loma" viewBox="0 0 390 230" preserveAspectRatio="none" aria-hidden="true"><path d="M0 62C70 20 130 30 200 46C270 62 330 28 390 40V212C320 232 250 214 180 220C110 226 60 214 0 222Z" fill="var(--nopal-suave)" /><path d="M0 146C90 118 170 138 240 142C310 146 350 128 390 134V212C320 232 250 214 180 220C110 226 60 214 0 222Z" fill="color-mix(in srgb, var(--nopal) 17%, var(--nopal-suave))" /></svg>
      <button type="button" className="de-hijito" onClick={() => (h ? setCuidar(true) : ir("hijitos"))}>
        <span className="figura">{h && <Mascota color={h.color} especie={h.especie ?? "lunito"} hambre={p < .5} />}</span>
        <strong>{h ? h.nombre : "Los hijitos"}</strong><small>{!h ? "Adopten al primero" : p < .2 ? "Tiene mucha hambre" : p < .5 ? "Ya quiere comer" : p < .85 ? "Está contento" : "Pancita llena"}</small>
      </button>
      <button type="button" className="de-granjita" onClick={() => ir("granjita")}>
        <span className="figura">
          <span className="surcos">{Array.from({ length: 6 }, (_, i) => { const x = muestra[i]; return <i key={i} style={{ animationDelay: `${i * -.6}s` }} data-lista={x && estaLista(x, ahora) ? "" : undefined}>{x?.cultivo && <Planta cultivo={x.cultivo} etapa={(estaLista(x, ahora) ? 3 : x.estado === "sembrada" ? 0 : progreso(x, ahora) < .45 ? 1 : 2) as 0} />}</i>; })}</span>
          {g && <span className="gatito"><Gato sentado /></span>}
        </span>
        <strong>La granjita</strong><small>{granja}</small>
      </button>
      <Cuidar h={h ?? null} abierta={cuidar} cerrar={() => setCuidar(false)} />
    </section>
  );
}
