/* La agenda 2027 de Nadia: su propia app en nadiapp.site/agenda2027 */
import { createRoot } from "react-dom/client";
import { useEffect, useState } from "react";
import { MotionConfig } from "motion/react";
import { entrar, porqueNoEntro, useSesion, type Nombre } from "@/nube/sesion";
import { Avisos } from "@/piezas/avisos";
import { Mascota } from "@/jugar/Mascota";
import "@/util/instalar";
import "@/estilos/base.css";
import Agenda, { ANO } from "./Agenda";
import { aplicar } from "./Tu";
import { R } from "./datos";
import { useDoc } from "@/nube";
import type { Ajustes } from "./datos";

/** Con la sesión abierta: los colores de ella y su agenda */
function Dentro() {
  const a = useDoc<Ajustes>(R.ajustes()).valor;
  useEffect(() => { if (a !== undefined) aplicar(a ?? {}); }, [a]);
  return <Agenda />;
}

function Puerta({ esperando }: { esperando: boolean }) {
  const [quien, setQuien] = useState<Nombre>("Nadia"), [clave, setClave] = useState(""), [mal, setMal] = useState(""), [va, setVa] = useState(false);
  if (esperando) return <div id="arranque" />;
  return (
    <main className="a-puerta">
      <div className="a-puerta-compa"><Mascota color="rosa" especie="ajolote" modo="feliz" /></div>
      <h1>Agenda {ANO}</h1>
      <p>{quien === "Nadia" ? "Hola, Nadia. Escribe tu contraseña de NadiApp." : "Escribe tu contraseña de NadiApp."}</p>
      <form onSubmit={async e => { e.preventDefault(); if (!clave) return; setVa(true); setMal(""); try { await entrar(quien, clave); } catch (er) { setMal(porqueNoEntro(er)); setVa(false); } }}>
        <input className="caja" type="password" autoComplete="current-password" value={clave} onChange={e => setClave(e.target.value)} placeholder="Contraseña" aria-label="Contraseña" autoFocus />
        {mal && <p className="a-mal" role="alert">{mal}</p>}
        <button type="submit" className="boton ancho" disabled={!clave || va}>{va ? "Entrando…" : "Entrar"}</button>
      </form>
      <button type="button" className="a-otro" onClick={() => { setQuien(quien === "Nadia" ? "Luis" : "Nadia"); setMal(""); }}>{quien === "Nadia" ? "¿Eres Luis?" : "¿Eres Nadia?"}</button>
    </main>
  );
}

function Raiz() {
  const { fase } = useSesion();
  return <MotionConfig reducedMotion="user">{fase === "dentro" ? <Dentro /> : <Puerta esperando={fase === "abriendo"} />}<Avisos /></MotionConfig>;
}
createRoot(document.getElementById("app")!).render(<Raiz />);

// Para que abra rápido, también sin internet (es el mismo de NadiApp)
if ("serviceWorker" in navigator && import.meta.env.PROD && import.meta.env.MODE !== "prueba") {
  addEventListener("load", () => navigator.serviceWorker.register("../sw.js").catch(() => {}));
}
