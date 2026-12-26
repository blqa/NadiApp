import { useState } from "react";
import { ChevronRight, Download, LogOut, PawPrint, Share, SquarePlus } from "lucide-react";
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
import { ponSonido, useSonido, type Timbre } from "@/util/suena";
import "./ajustes.css";
import { apagar, useAvisos } from "@/avisos/cartero";

const Cielito = ({ m }: { m: Modo }) => <svg viewBox="0 0 100 70" aria-hidden="true">
  {(m === "auto" ? [["#8fc3ec", 0, 50], ["#1c1754", 50, 50]] : [[m === "dia" ? "#8fc3ec" : "#1c1754", 0, 100]]).map(([c, x, w]) => <rect key={x} x={x} width={w} height="70" fill={c as string} />)}
  {m !== "noche" && <circle cx={m === "dia" ? 68 : 24} cy="22" r="9" fill="#ffd45e" />}{m !== "dia" && <><path d={`M${m === "noche" ? 72 : 80} 14a9 9 0 1 0 6 14 8 8 0 0 1-6-14Z`} fill="#fff3cf" /><path d="M58 12v.1M92 40v.1M64 34v.1M56 44v.1" stroke="#fff" strokeWidth="2.400" strokeLinecap="round" /></>}
  <path d="M0 58L26 34L40 48L62 28L100 58V70H0Z" fill={m === "noche" ? "#2a2164" : "#6a8fc6"} />{m === "auto" && <path d="M50 39L62 28L100 58V70H50Z" fill="#2a2164" />}</svg>;

/* Los cuatro timbres, dibujados como suenan */
const TIMBRES: [Timbre, string, React.ReactNode][] = [
  ["burbuja", "Burbujita", <><circle cx="20" cy="27" r="12" fill="#8cc4ff" /><circle cx="36" cy="14" r="7" fill="#8cc4ff" opacity=".75" /><circle cx="37" cy="33" r="3.500" fill="#8cc4ff" opacity=".55" /><path d="M13 25C13.500 21.500 16 19 19 18.500M32.500 12.500C33 11 34.300 9.800 36 9.600" fill="none" stroke="#fff" strokeWidth="2.600" strokeLinecap="round" /></>],
  ["cristal", "Cristalito", <><path d="M24 5L38 17L24 43L10 17Z" fill="#b39bff" /><path d="M24 5L30 17L24 43L18 17Z" fill="#e2d9fa" /><path d="M10 17H38" stroke="#fff" strokeWidth="1.800" /><path d="M41 6V12M38 9H44M7 33V38M4.500 35.500H9.500" stroke="#ffc555" strokeWidth="2.400" strokeLinecap="round" /></>],
  ["madera", "Maderita", <><rect x="5" y="20" width="29" height="18" rx="6" fill="#c98a5c" /><ellipse cx="32" cy="29" rx="6" ry="9" fill="#f0c79b" /><ellipse cx="32" cy="29" rx="2.800" ry="4.500" fill="none" stroke="#c98a5c" strokeWidth="1.600" /><path d="M14 6L26 17" stroke="#8a5a43" strokeWidth="3.600" strokeLinecap="round" /><circle cx="28" cy="18" r="4" fill="#8a5a43" /></>],
  ["marciano", "Marcianito", <><path d="M17 17C15 10 12 7 9 6M31 17C33 10 36 7 39 6" fill="none" stroke="#5fb98c" strokeWidth="2.800" strokeLinecap="round" /><circle cx="8.500" cy="6" r="3" fill="#ffd45e" /><circle cx="39.500" cy="6" r="3" fill="#ffd45e" /><path d="M24 13C36 13 41 22 41 29C41 38 34 43 24 43C14 43 7 38 7 29C7 22 12 13 24 13Z" fill="#7fd0a6" /><circle cx="17.500" cy="27" r="4" fill="#fff" /><circle cx="30.500" cy="27" r="4" fill="#fff" /><circle cx="18.300" cy="27.800" r="2.300" fill="#2b1d2c" /><circle cx="31.300" cy="27.800" r="2.300" fill="#2b1d2c" /><path d="M20.500 34.500Q24 38 27.500 34.500" fill="none" stroke="#2b1d2c" strokeWidth="2" strokeLinecap="round" /></>],
];
function Sonidos() {
  const s = useSonido();
  return (
    <section className="seccion"><h2>Sonidos</h2>
      <div className="lista"><div className="fila"><span className="medio"><b>Que suene lo que tocas</b><small>Botones, corazones, la granjita, la ruleta…</small></span><Llave nombre="Que suene lo que tocas" si={s.si} cambiar={v => { ponSonido({ si: v }); toque(8); }} /></div></div>
      {s.si && <><div className="timbres" role="radiogroup" aria-label="A qué suena">{TIMBRES.map(([k, n, d]) => <button key={k} type="button" role="radio" aria-checked={s.timbre === k} onClick={() => { ponSonido({ timbre: k }, "boton"); toque(6); }}><svg viewBox="0 0 48 48" aria-hidden="true">{d}</svg><span>{n}</span></button>)}</div>
        <div className="fichas" role="radiogroup" aria-label="Qué tan fuerte">{([[1, "Bajito"], [2, "Normal"], [3, "Fuerte"]] as const).map(([v, n]) => <button key={v} type="button" role="radio" className="ficha" aria-checked={s.vol === v} onClick={() => { ponSonido({ vol: v }, "boton"); toque(6); }}>{n}</button>)}</div>
        {esIphone() && <p className="chico tenue" style={{ marginTop: ".7rem" }}>Si tu iPhone está en silencio, no se oyen.</p>}</>}
    </section>
  );
}

function Avisos() {
  const { aqui } = useAvisos(), yo = useYo();
  return <section className="seccion"><h2>Avisos</h2><div className="lista"><button type="button" className="fila" onClick={() => ir("avisos")}><span className="medio"><b>{aqui === "prendidos" ? "Prendidos" : "Que te suene el teléfono"}</b><small>{aqui === "prendidos" ? "De qué te aviso y a qué horas no" : `Cuando ${yo.otro} te mande algo, aunque la app esté cerrada`}</small></span><ChevronRight /></button></div></section>;
}

export default function Ajustes() {
  const yo = useYo(), pc = usePC(), modo = useModo(), h = useAcompanante(), pasea = useGuardado(PASEO) !== "no", luna = useGuardado("nadiapp-hoy-luna") !== "no", din = useGuardado("nadiapp-hoy-dinero") !== "no", puede = usePuedeInstalar(), [seg, setSeg] = useState(false);
  return (
    <main className="pagina ajustes">
      <Cabeza casa="yo" /><h1 className="titulo">Ajustes</h1>
      <div className="partes-a"><section className="seccion"><h2>De día o de noche</h2><div className="modos" role="radiogroup" aria-label="Aspecto">{([["auto", "Como esté el cielo"], ["dia", "Siempre de día"], ["noche", "Siempre de noche"]] as const).map(([k, n]) => <button key={k} type="button" role="radio" aria-checked={modo === k} onClick={() => { ponerModo(k); toque(6); }}><Cielito m={k} /><span>{n}</span></button>)}</div></section>
      <Avisos />
      <Sonidos />
      <section className="seccion"><h2>Tu compañía</h2><div className="compania"><i>{h ? <Mascota h={h} /> : <PawPrint />}</i><div><b>{h?.nombre ?? "Aún no hay hijitos"}</b><button type="button" className="enlace" onClick={() => ir("hijitos")}>{h ? "Elegir a otro" : "Adoptar al primero"}</button></div></div>
        <div className="lista"><div className="fila"><span className="medio"><b>Que pasee por la app</b><small>{pc === "grande" ? "Camina en el pastito del menú y te pide comida" : pc ? "Camina hasta abajo y te pide comida" : "Camina arriba de la barra y te pide comida"}</small></span><Llave nombre="Que pasee por la app" si={pasea} cambiar={v => guardar(PASEO, v ? null : "no")} /></div></div></section>
      {!yo.esLuis && <section className="seccion"><h2>En tu pantalla de Hoy</h2><div className="lista"><div className="fila"><span className="medio"><b>LuNad</b><small>En qué día vas de tu ciclo</small></span><Llave nombre="Ver LuNad en Hoy" si={luna} cambiar={v => guardar("nadiapp-hoy-luna", v ? null : "no")} /></div><div className="fila"><span className="medio"><b>NaDinero</b><small>Tu siguiente pago</small></span><Llave nombre="Ver NaDinero en Hoy" si={din} cambiar={v => guardar("nadiapp-hoy-dinero", v ? null : "no")} /></div></div><p className="chico tenue" style={{ marginTop: ".7rem" }}>Solo salen en tu cuenta. Apágalos si alguien más ve tu {pc ? "pantalla" : "teléfono"}.</p></section>}
      {!instalada() && <section className="seccion"><h2>Tenla como app</h2><p className="tenue" style={{ margin: "-.4rem 0 .9rem" }}>Se abre a pantalla completa, con su icono y también sin internet.</p>
        {puede ? <button type="button" className="boton ancho" onClick={instalar}><Download />Instalar NadiApp</button> : esIphone() ? <ol className="pasos-i"><li><Share /><span>En Safari, toca el botón de compartir.</span></li><li><SquarePlus /><span>Baja y toca “Agregar a inicio”.</span></li></ol> : <p>Abre el menú de tu navegador y toca “Agregar a la pantalla principal” o “Instalar app”.</p>}</section>}
      <section className="seccion"><h2>Tu cuenta</h2><div className="compania"><Quien n={yo.nombre} tam="3.2rem" /><div><b>Estás como {yo.nombre}</b><small className="tenue">Tu diario{yo.esLuis ? "" : " y LuNad"} solo se ve{yo.esLuis ? "" : "n"} con tu contraseña.</small></div></div><button type="button" className="boton suave ancho" onClick={() => setSeg(true)}><LogOut />Cerrar sesión</button></section></div>
      <Seguro abierta={seg} cerrar={() => setSeg(false)} titulo="¿Cerrar sesión?" texto="Nada se borra. Para volver a entrar necesitas tu contraseña." si="Cerrar sesión" hacer={() => { Promise.race([apagar(), new Promise(ok => setTimeout(ok, 2500))]).finally(salir); }} />
    </main>
  );
}
