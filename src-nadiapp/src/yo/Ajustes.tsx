import { useState } from "react";
import { Download, LogOut, PawPrint, Share, SquarePlus } from "lucide-react";
import { salir, useYo } from "@/nube/sesion";
import { ir } from "@/ruta";
import { ponerModo, useModo, type Modo } from "@/tema";
import { Cabeza, Llave, Quien } from "@/piezas/comunes";
import { Seguro } from "@/piezas/Hoja";
import { guardar, PASEO, useAcompanante, useGuardado } from "@/jugar/cuidar";
import { Mascota } from "@/jugar/Mascota";
import { esIphone, instalada, instalar, usePuedeInstalar } from "@/util/instalar";
import { toque } from "@/util/toque";
import { usePC } from "@/util/pc";
import "./ajustes.css";

const Cielito = ({ m }: { m: Modo }) => <svg viewBox="0 0 100 70" aria-hidden="true">
  {(m === "auto" ? [["#8fc3ec", 0, 50], ["#1c1754", 50, 50]] : [[m === "dia" ? "#8fc3ec" : "#1c1754", 0, 100]]).map(([c, x, w]) => <rect key={x} x={x} width={w} height="70" fill={c as string} />)}
  {m !== "noche" && <circle cx={m === "dia" ? 68 : 24} cy="22" r="9" fill="#ffd45e" />}{m !== "dia" && <><path d={`M${m === "noche" ? 72 : 80} 14a9 9 0 1 0 6 14 8 8 0 0 1-6-14Z`} fill="#fff3cf" /><path d="M58 12v.1M92 40v.1M64 34v.1M56 44v.1" stroke="#fff" strokeWidth="2.400" strokeLinecap="round" /></>}
  <path d="M0 58L26 34L40 48L62 28L100 58V70H0Z" fill={m === "noche" ? "#2a2164" : "#6a8fc6"} />{m === "auto" && <path d="M50 39L62 28L100 58V70H50Z" fill="#2a2164" />}</svg>;

export default function Ajustes() {
  const yo = useYo(), pc = usePC(), modo = useModo(), h = useAcompanante(), pasea = useGuardado(PASEO) !== "no", luna = useGuardado("nadiapp-hoy-luna") !== "no", din = useGuardado("nadiapp-hoy-dinero") !== "no", puede = usePuedeInstalar(), [seg, setSeg] = useState(false);
  return (
    <main className="pagina ajustes">
      <Cabeza casa="yo" /><h1 className="titulo">Ajustes</h1>
      <div className="partes-a"><section className="seccion"><h2>De día o de noche</h2><div className="modos" role="radiogroup" aria-label="Aspecto">{([["auto", "Como esté el cielo"], ["dia", "Siempre de día"], ["noche", "Siempre de noche"]] as const).map(([k, n]) => <button key={k} type="button" role="radio" aria-checked={modo === k} onClick={() => { ponerModo(k); toque(6); }}><Cielito m={k} /><span>{n}</span></button>)}</div></section>
      <section className="seccion"><h2>Tu compañía</h2><div className="compania"><i>{h ? <Mascota color={h.color} especie={h.especie ?? "lunito"} /> : <PawPrint />}</i><div><b>{h?.nombre ?? "Aún no hay hijitos"}</b><button type="button" className="enlace" onClick={() => ir("hijitos")}>{h ? "Elegir a otro" : "Adoptar al primero"}</button></div></div>
        <div className="lista"><div className="fila"><span className="medio"><b>Que pasee por la app</b><small>{pc === "grande" ? "Camina en el pastito del menú y te pide comida" : pc ? "Camina hasta abajo y te pide comida" : "Camina arriba de la barra y te pide comida"}</small></span><Llave nombre="Que pasee por la app" si={pasea} cambiar={v => guardar(PASEO, v ? null : "no")} /></div></div></section>
      {!yo.esLuis && <section className="seccion"><h2>En tu pantalla de Hoy</h2><div className="lista"><div className="fila"><span className="medio"><b>LuNad</b><small>En qué día vas de tu ciclo</small></span><Llave nombre="Ver LuNad en Hoy" si={luna} cambiar={v => guardar("nadiapp-hoy-luna", v ? null : "no")} /></div><div className="fila"><span className="medio"><b>NaDinero</b><small>Tu siguiente pago</small></span><Llave nombre="Ver NaDinero en Hoy" si={din} cambiar={v => guardar("nadiapp-hoy-dinero", v ? null : "no")} /></div></div><p className="chico tenue" style={{ marginTop: ".7rem" }}>Solo salen en tu cuenta. Apágalos si alguien más ve tu {pc ? "pantalla" : "teléfono"}.</p></section>}
      {!instalada() && <section className="seccion"><h2>Tenla como app</h2><p className="tenue" style={{ margin: "-.4rem 0 .9rem" }}>Se abre a pantalla completa, con su icono y también sin internet.</p>
        {puede ? <button type="button" className="boton ancho" onClick={instalar}><Download />Instalar NadiApp</button> : esIphone() ? <ol className="pasos-i"><li><Share /><span>En Safari, toca el botón de compartir.</span></li><li><SquarePlus /><span>Baja y toca “Agregar a inicio”.</span></li></ol> : <p>Abre el menú de tu navegador y toca “Agregar a la pantalla principal” o “Instalar app”.</p>}</section>}
      <section className="seccion"><h2>Tu cuenta</h2><div className="compania"><Quien n={yo.nombre} tam="3.2rem" /><div><b>Estás como {yo.nombre}</b><small className="tenue">Tu diario{yo.esLuis ? "" : " y LuNad"} solo se ve{yo.esLuis ? "" : "n"} con tu contraseña.</small></div></div><button type="button" className="boton suave ancho" onClick={() => setSeg(true)}><LogOut />Cerrar sesión</button></section></div>
      <Seguro abierta={seg} cerrar={() => setSeg(false)} titulo="¿Cerrar sesión?" texto="Nada se borra. Para volver a entrar necesitas tu contraseña." si="Cerrar sesión" hacer={() => { salir(); }} />
    </main>
  );
}
