/* El renglón de "escuchar juntos" en la pantalla de dormir */
import { Headphones, Play } from "lucide-react";
import { useYo } from "@/nube/sesion";
import { Quien } from "@/piezas/comunes";
import { toque } from "@/util/toque";
import { toca, useDormir } from "./motor";
import { Racimo } from "./iconos";
import { unirme, useJuntos } from "./juntos";
import type { Id } from "./sonidos";
import "./juntos.css";

export function Juntos() {
  const yo = useYo(), d = useDormir(), j = useJuntos(), vacia = !Object.keys(d.mezcla).length;
  const ids = (m: object) => (Object.entries(m) as [Id, number][]).sort((a, b) => b[1] - a[1]).map(([k]) => k);
  /* Estamos los dos */
  if (j.suyo && j.juntos) return (
    <div className="juntos uno" role="status">
      <span className="j-caras"><Quien n={yo.nombre} tam="1.900rem" /><Quien n={j.otro} tam="1.900rem" /></span>
      <span className="j-texto"><b>{j.seUnio === j.otro ? `${j.otro} se unió` : j.seUnio === yo.nombre ? `Te uniste con ${j.otro}` : `${j.otro} también está escuchando`}</b><small>Están escuchando juntos</small></span>
    </div>
  );
  /* Solo el otro (o el otro con otra mezcla) */
  if (j.suyo) return (
    <button type="button" className="juntos unirse" onClick={() => { toque([10, 40, 14]); unirme(j.suyo!, j.otro); }}>
      <span className="j-caras"><Quien n={j.otro} tam="2.100rem" /><i className="j-ondas" aria-hidden="true" /></span>
      <span className="j-texto"><b>Unirse con {j.otro}</b><small>{j.yoVa ? "Cambia a lo que está escuchando: " : "Está escuchando "}«{j.suyo.n}»</small></span>
      <Racimo ids={ids(j.suyo.m).slice(0, 2)} />
    </button>
  );
  /* Nadie está escuchando */
  if (!d.suena) return (
    <button type="button" className="juntos empezar" disabled={vacia} onClick={() => { toque(12); toca(); }}>
      <span className="j-play"><Play fill="currentColor" strokeWidth={1.500} /></span>
      <span className="j-texto"><b>Empezar a escuchar</b><small>{vacia ? "Primero toca un sonido de abajo" : `Si ${j.otro} entra, le sale para unirse contigo`}</small></span>
    </button>
  );
  return <p className="juntos solo"><Headphones aria-hidden="true" />Si {j.otro} entra, le sale para unirse contigo</p>;
}
