/* Lo nuevo y los "¿Sabías que…?": las funciones recientes y los detallitos escondidos de la app */
import { useState } from "react";
import { BookOpenText, CalendarDays, ChevronRight, Headphones, Lightbulb, Sparkles } from "lucide-react";
import { useYo } from "@/nube/sesion";
import { ir } from "@/ruta";
import { Hoja } from "@/piezas/Hoja";
import { diasJuntos, hoy0, miles } from "@/util/fechas";
import { usePC } from "@/util/pc";
import { toque } from "@/util/toque";

/** Cambia este número cada vez que haya algo nuevo, para que vuelva a salir el puntito */
const VERSION = "2026-12-31";
const LLAVE = "nadiapp-lo-nuevo";
const yaLoVio = () => { try { return localStorage.getItem(LLAVE) === VERSION; } catch { return true; } };

interface Nuevo { t: string; x: string; icono: React.ReactNode; ir?: string; link?: string; boton: string; soloNadia?: boolean }
const NUEVOS: Nuevo[] = [
  { t: "Escuchar juntos", x: "En Para dormir, si el otro está escuchando te sale Unirse, y suenan lo mismo los dos.", icono: <Headphones />, ir: "dormir", boton: "Ir a Para dormir" },
  { t: "Un narrador para los libros", x: "Todos los libros y cuentos se pueden escuchar. Escoges la voz y la velocidad, y se acuerda dónde te quedaste.", icono: <BookOpenText />, ir: "biblioteca", boton: "Ir a la biblioteca" },
  { t: "Tu agenda 2027", x: "Tu propia app para el año: tu montaña de metas, tu calendario con tu compañerito y tu tablero de sueños. Se pone en la pantalla de inicio.", icono: <CalendarDays />, link: "./agenda2027/", boton: "Abrir mi agenda", soloNadia: true },
  { t: "¿Sabías que…?", x: "Ahora en Hoy te cuento un detallito escondido de la app cada día.", icono: <Lightbulb />, boton: "Ver todos" },
];

/** Los detallitos escondidos; algunos cambian según si es compu o teléfono */
export function sabias(pc: boolean, esLuis: boolean): { t: string; ir?: string }[] {
  const dias = miles(diasJuntos().total);
  return [
    { t: `En el cielo de Hoy hay una estrella por cada día que llevan juntos. Ahorita son ${dias}.` },
    { t: pc ? "Si pasas el mouse por una estrella del cielo, te dice qué día es." : "Si tocas una estrella del cielo, te dice qué día es." },
    { t: "Las estrellas doradas que forman un corazón son sus recuerdos de la historia. Tócalas y te llevan a ese día." },
    { t: pc ? "Si arrastras el cielo de lado con el mouse, adelantas o regresas la hora del día." : "Si deslizas el cielo de lado con el dedo, adelantas o regresas la hora del día." },
    { t: "El cielo copia el clima de verdad de la ciudad: si allá afuera llueve, aquí también." },
    { t: "La luna del cielo sale en la misma fase que la luna de hoy, y el sol y la luna van por donde van de verdad." },
    { t: "Las flores cambian con la temporada: nochebuenas en diciembre, jacarandas en primavera, cempasúchil en Día de Muertos y bugambilias el resto del año." },
    { t: "De vez en cuando cruza una estrella fugaz por el cielo. Si la ves, pide un deseo." },
    { t: "A las 22:22 el saludo de Hoy les dice que pidan un deseo." },
    { t: `En su aniversario, ${esLuis ? "en el cumpleaños de Nadia" : "en tu cumpleaños"}, el 31 de diciembre y en Año Nuevo, el cielo se llena de cohetes.` },
    { t: "Si tocas al hijito que está en el cielo, lo puedes cuidar ahí mismo." },
    { t: "Los dos que están de espaldas viendo los volcanes en el dibujo son ustedes." },
    { t: "En los deseos, lo que marques como «Ya lo tengo» o «Ya está envuelto» en un regalo para el otro, el otro no lo puede ver.", ir: "deseos" },
  ];
}

/** Los dos botones que van en el cielo de Hoy: Lo nuevo y, para Nadia, su calendario */
export function BotonesDelCielo() {
  const yo = useYo(), [abre, setAbre] = useState(false), [visto, setVisto] = useState(yaLoVio);
  const abrir = () => { toque(8); setAbre(true); if (!visto) { try { localStorage.setItem(LLAVE, VERSION); } catch { /* nada */ } setVisto(true); } };
  return (
    <>
      <div className="cielo-botones">
        <button type="button" className={`cielo-boton nuevo${visto ? "" : " sin-ver"}`} onClick={abrir}><Sparkles /><span>Lo nuevo</span>{!visto && <i aria-label="sin ver" />}</button>
        {!yo.esLuis && <a className="cielo-boton" href="./agenda2027/#calendario" onClick={() => toque(6)}><CalendarDays /><span>Mi calendario</span></a>}
      </div>
      <LoNuevo abierta={abre} cerrar={() => setAbre(false)} />
    </>
  );
}

export function LoNuevo({ abierta, cerrar, aSabias }: { abierta: boolean; cerrar: () => void; aSabias?: boolean }) {
  const yo = useYo(), pc = !!usePC(), lista = NUEVOS.filter(n => !n.soloNadia || !yo.esLuis), datos = sabias(pc, yo.esLuis);
  const ve = (n: Nuevo) => {
    if (n.link) { location.href = n.link; return; }
    if (n.ir) { cerrar(); setTimeout(() => ir(n.ir!), 220); return; }
    document.getElementById("sabias-todos")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  return (
    <Hoja abierta={abierta} cerrar={cerrar} titulo={aSabias ? "¿Sabías que…?" : "Lo nuevo"} clase="lo-nuevo">
      {!aSabias && <ul className="ln-lista">{lista.map(n => (
        <li key={n.t}>
          <span className="ln-icono">{n.icono}</span>
          <span className="ln-texto"><b>{n.t}</b><small>{n.x}</small>
            <button type="button" className="ln-ir" onClick={() => ve(n)}>{n.boton}<ChevronRight /></button>
          </span>
        </li>
      ))}</ul>}
      <h3 className="ln-sabias-t" id="sabias-todos"><Lightbulb />¿Sabías que…?</h3>
      <ol className="ln-sabias">{datos.map((d, i) => <li key={i}>{d.t}{d.ir && <button type="button" className="ln-ir" onClick={() => { cerrar(); setTimeout(() => ir(d.ir!), 220); }}>Ver<ChevronRight /></button>}</li>)}</ol>
    </Hoja>
  );
}

/** La tarjeta de Hoy: un "¿Sabías que…?" distinto cada día, y otro si tocas */
export function SabiasHoy() {
  const yo = useYo(), pc = !!usePC(), datos = sabias(pc, yo.esLuis), base = Math.floor(+hoy0() / 864e5), [mas, setMas] = useState(0), [todos, setTodos] = useState(false);
  const d = datos[(base + mas) % datos.length];
  return (
    <section className="sabias-hoy" aria-live="polite">
      <span className="sh-foco" aria-hidden="true"><Lightbulb /></span>
      <span className="sh-texto"><small>¿Sabías que…?</small><p key={mas}>{d.t}</p>
        <span className="sh-botones">
          <button type="button" onClick={() => { toque(6); setMas(m => m + 1); }}>Otro dato</button>
          <button type="button" onClick={() => { toque(6); setTodos(true); }}>Ver todos</button>
        </span>
      </span>
      <LoNuevo abierta={todos} cerrar={() => setTodos(false)} aSabias />
    </section>
  );
}
