import { useEffect, useState } from "react";
import { BellOff, BellRing, Share, SquarePlus, Smartphone, Monitor, X } from "lucide-react";
import { useYo } from "@/nube/sesion";
import { Cabeza, Cargando, Llave, Quien } from "@/piezas/comunes";
import { avisar } from "@/piezas/avisos";
import { esIphone } from "@/util/instalar";
import { fechaLarga } from "@/util/fechas";
import { toque } from "@/util/toque";
import { usePC } from "@/util/pc";
import { apagar, aparato, guardarGustos, probar, quitarTelefono, traer, useAvisos, type Grupo } from "./cartero";
import { Bloqueada } from "./Bloqueada";
import { NO_JALO, usePrender } from "./usePrender";
import "../yo/ajustes.css";

const GRUPOS: [Grupo, string, string][] = [
  ["cartas", "Cartas y cápsulas", "Cuando te escriba y el día que se abra una"], ["buzon", "Notitas, dibujos y flores", "Todo lo que cae en tu buzón"], ["pienso", "Pienso en ti", "Y cuando diga cómo anda"],
  ["juegos", "Juegos", "Esto o aquello, la pregunta del día y las pelis"], ["cosas", "Cosas nuevas de los dos", "Recuerdos, canciones, vales y cuentos"], ["hijitos", "Los hijitos", "Cuando regresen de su paseo"],
];
const ESTE: Record<string, string> = { iPhone: "este iPhone", iPad: "este iPad", Android: "este teléfono", Tablet: "esta tablet", Mac: "esta Mac" };
const aHora = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`, aDecir = (m: number) => `${Math.floor(m / 60) % 12 || 12}${m % 60 ? ":" + String(m % 60).padStart(2, "0") : ""} ${m < 720 ? "am" : "pm"}`, aMin = (t: string) => { const [h, m] = t.split(":").map(Number); return h * 60 + (m || 0); };

/** Lo que hay que hacer cuando no basta con un botón */
export function ComoSePone({ aqui }: { aqui: string }) {
  if (aqui === "sin-instalar") return <><p>En {aparato()} solo suenan si NadiApp está en tu pantalla de inicio. Se hace una vez:</p><ol className="pasos-i"><li><Share /><span>Toca el botón de compartir de Safari.</span></li><li><SquarePlus /><span>Baja y toca “Agregar a inicio”.</span></li><li><BellRing /><span>Ábrela desde su icono nuevo, entra con tu contraseña y prende los avisos.</span></li></ol></>;
  if (aqui === "vieja") return <p>Tu {aparato()} necesita iOS 16.4 o más nuevo. Se actualiza en Ajustes, General, Actualización de software.</p>;
  if (aqui === "bloqueados") return <p>{esIphone() ? `Los apagaste desde el ${aparato()}. Ábrelo en Ajustes, Notificaciones, NadiApp, y prende “Permitir notificaciones”.` : "El navegador los tiene bloqueados. Toca el icono junto a la dirección de la página, permite las notificaciones y recarga."}</p>;
  return <p>Este navegador no puede recibir avisos. Prueba con Chrome, Edge o Safari.</p>;
}

export default function Avisos() {
  const yo = useYo(), pc = usePC(), { aqui, casa } = useAvisos(), [ve, setVe] = useState<Grupo>("cartas"), [prueba, setPrueba] = useState(false), si = aqui === "prendidos", g = casa?.gustos, [va, prende] = usePrender(yo.otro, () => { traer().catch(() => {}); });
  useEffect(() => { if (aqui !== "viendo") traer().catch(() => {}); }, [aqui]);
  const pon = (n: NonNullable<typeof g>, dice: string) => { toque(8); guardarGustos(n).then(() => avisar(dice, undefined, "listo"), () => avisar(NO_JALO, undefined, "error")); };
  const mandaPrueba = async () => { setPrueba(true); try { const r = await probar(); avisar(r.llego ? "Va en camino. Si no lo ves, bloquea la pantalla y prueba otra vez" : r.por === "fuera" || r.por === "sin-telefono" ? "Este aparato ya no estaba apuntado. Apágalos y préndelos otra vez" : "No salió. Intenta en un minuto", undefined, r.llego ? "envia" : "error"); } catch { avisar(NO_JALO, undefined, "error"); } setPrueba(false); };
  const en = ESTE[aparato()] ?? "esta computadora";
  return (
    <main className="pagina ajustes avisos-p">
      <Cabeza casa="ajustes" honda /><h1 className="titulo">Avisos</h1>
      <div className="av-dos">
        <div className="av-ver"><Bloqueada otro={yo.otro} grupo={ve} apagada={!si && aqui !== "viendo"} /></div>
        <div className="av-pon">
          <section className="av-estado" aria-live="polite">
            {aqui === "viendo" ? <Cargando /> : si ? <>
              <h2><BellRing />Prendidos en {en}</h2><p className="tenue">Suenan aunque la app esté cerrada. Se ve quién y qué te mandó, nunca lo que dice.</p>
              <div className="av-botones"><button type="button" className="boton suave" disabled={prueba} onClick={mandaPrueba}>{prueba ? "Mandando…" : "Mándame uno de prueba"}</button><button type="button" className="enlace" onClick={() => { toque(6); apagar().then(() => avisar(`Ya no suenan en ${en}`)); }}><BellOff />Apagarlos aquí</button></div>
            </> : aqui === "apagados" ? <><p className="av-dice">Cuando {yo.otro} te mande algo, te suena aunque la app esté cerrada.</p><button type="button" className="boton ancho" disabled={va} onClick={prende}><BellRing />{va ? "Prendiendo…" : "Prender los avisos"}</button></> : <ComoSePone aqui={aqui} />}
          </section>
          {casa && <p className="av-otro"><Quien n={yo.otro} /><span>{casa.otro ? <><b>{yo.otro} ya los prendió.</b> Lo que le mandes le suena.</> : <><b>{yo.otro} todavía no los prende.</b> Dile que entre aquí: Ajustes, Avisos.</>}</span></p>}
          {g && (si || casa.telefonos.length > 0) && <>
            <section className="seccion"><h2>De qué te aviso</h2><div className="lista">{GRUPOS.map(([k, n, d]) => <div key={k} className="fila"><span className="medio"><b>{n}</b><small>{d}</small></span><Llave nombre={n} si={g[k]} cambiar={v => { if (v) setVe(k); pon({ ...g, [k]: v }, v ? `Sí te aviso: ${n.toLowerCase()}` : `Ya no te aviso: ${n.toLowerCase()}`); }} /></div>)}</div></section>
            <section className="seccion"><h2>Horas de silencio</h2><div className="lista"><div className="fila"><span className="medio"><b>No molestar en la noche</b><small>Lo que llegue se junta y te suena todo al terminar</small></span><Llave nombre="Horas de silencio" si={g.noche.si} cambiar={v => pon({ ...g, noche: { ...g.noche, si: v } }, v ? `Silencio de ${aDecir(g.noche.de)} a ${aDecir(g.noche.a)}` : "Ya sin horas de silencio")} /></div></div>
              {g.noche.si && <div className="dos av-horas"><label className="campo"><span>Desde</span><input className="caja" type="time" value={aHora(g.noche.de)} onChange={e => e.target.value && pon({ ...g, noche: { ...g.noche, de: aMin(e.target.value) } }, `Silencio de ${aDecir(aMin(e.target.value))} a ${aDecir(g.noche.a)}`)} /></label><label className="campo"><span>Hasta</span><input className="caja" type="time" value={aHora(g.noche.a)} onChange={e => e.target.value && pon({ ...g, noche: { ...g.noche, a: aMin(e.target.value) } }, `Silencio de ${aDecir(g.noche.de)} a ${aDecir(aMin(e.target.value))}`)} /></label></div>}</section>
            {casa.telefonos.some(t => !t.este) && <section className="seccion"><h2>Dónde te suenan</h2><div className="lista">{casa.telefonos.map(t => <div key={t.id} className="fila">{/Compu|Mac/.test(t.aparato) ? <Monitor /> : <Smartphone />}<span className="medio"><b>{t.aparato}</b><small>{t.este ? (pc ? "Es esta" : "Es este") : `Desde el ${fechaLarga(new Date(t.desde))}`}</small></span>{!t.este && <button type="button" className="redondo" onClick={() => quitarTelefono(t.id).then(() => avisar(`Ya no suena en: ${t.aparato}`), () => avisar(NO_JALO, undefined, "error"))} aria-label={`Quitar ${t.aparato}`}><X /></button>}</div>)}</div></section>}
          </>}
        </div>
      </div>
    </main>
  );
}
