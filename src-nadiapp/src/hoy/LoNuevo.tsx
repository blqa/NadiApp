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
const VERSION = "2026-12-31b";
const LLAVE = "nadiapp-lo-nuevo";
const yaLoVio = () => { try { return localStorage.getItem(LLAVE) === VERSION; } catch { return true; } };

interface Nuevo { t: string; x: string; icono: React.ReactNode; ir?: string; link?: string; boton: string; soloNadia?: boolean }
const NUEVOS: Nuevo[] = [
  { t: "Escuchar juntos", x: "En Para dormir, si el otro está escuchando te sale Unirse, y suenan lo mismo los dos.", icono: <Headphones />, ir: "dormir", boton: "Ir a Para dormir" },
  { t: "Un narrador para los libros", x: "Todos los libros y cuentos se pueden escuchar. Escoges la voz y la velocidad, y se acuerda dónde te quedaste.", icono: <BookOpenText />, ir: "biblioteca", boton: "Ir a la biblioteca" },
  { t: "Tu agenda 2027", x: "Tu propia app para el año: tu montaña de metas, tu calendario con tu compañerito y tu tablero de sueños. Se pone en la pantalla de inicio.", icono: <CalendarDays />, link: "./agenda2027/", boton: "Abrir mi agenda", soloNadia: true },
  { t: "¿Sabías que…?", x: "Ahora en Hoy te cuento un detallito escondido de la app cada día. Ya son más de 45.", icono: <Lightbulb />, boton: "Ver todos" },
];

/** Los detallitos escondidos; algunos cambian según si es compu o teléfono, o según quién lee */
export interface Sabia { t: string; d: string; ir?: string }
export function sabias(pc: boolean, esLuis: boolean): Sabia[] {
  const dias = miles(diasJuntos().total), toca = pc ? "das clic en" : "tocas";
  const l: (Sabia | false)[] = [
    /* El cielo de Hoy */
    { d: "El cielo", t: `En el cielo de Hoy hay una estrella por cada día que llevan juntos. Ahorita son ${dias}.` },
    { d: "El cielo", t: pc ? "Si pasas el mouse por una estrella del cielo, te dice qué día es." : "Si tocas una estrella del cielo, te dice qué día es." },
    { d: "El cielo", t: "Las estrellas doradas que forman un corazón son sus recuerdos de la historia. Tócalas y te llevan a ese día." },
    { d: "El cielo", t: pc ? "Si arrastras el cielo de lado con el mouse, adelantas o regresas la hora del día." : "Si deslizas el cielo de lado con el dedo, adelantas o regresas la hora del día." },
    { d: "El cielo", t: "Si arrastras el cielo hasta la noche, toda la app se pone en modo noche." },
    { d: "El cielo", t: "En automático, la app se pone de noche justo cuando de verdad oscurece en la ciudad." },
    { d: "El cielo", t: "El cielo copia el clima de verdad de la ciudad: si allá afuera llueve, aquí también." },
    { d: "El cielo", t: "La luna del cielo sale en la misma fase que la luna de hoy, y el sol y la luna van por donde van de verdad." },
    { d: "El cielo", t: "Las flores cambian con la temporada: nochebuenas en diciembre, jacarandas en primavera, cempasúchil en Día de Muertos y bugambilias el resto del año." },
    { d: "El cielo", t: "De vez en cuando cruza una estrella fugaz por el cielo. Si la ves, pide un deseo." },
    { d: "El cielo", t: "A las 22:22 el saludo de Hoy les dice que pidan un deseo." },
    { d: "El cielo", t: `En su aniversario, ${esLuis ? "en el cumpleaños de Nadia" : "en tu cumpleaños"}, el 31 de diciembre y en Año Nuevo, el cielo se llena de cohetes.` },
    { d: "El cielo", t: "Los dos que están de espaldas viendo los volcanes en el dibujo son ustedes." },
    pc && { d: "El cielo", t: "En la computadora el cielo es panorámico: cabe toda la ciudad, no solo los volcanes." },
    { d: "Hoy", t: "Si hoy es el mismo día y mes de un recuerdo, en Hoy te sale «Un día como hoy» con ese recuerdo." },
    /* Los hijitos */
    { d: "Los hijitos", t: `Si ${toca} al hijito que está en el cielo, lo puedes cuidar ahí mismo.` },
    pc ? { d: "Los hijitos", t: "En la computadora, el hijito que te acompaña vive en el pastito de abajo del menú." }
       : { d: "Los hijitos", t: "El hijito que te acompaña camina encima de la barra de abajo, y a veces se avienta por una resbaladilla que sale del botón del corazón." },
    { d: "Los hijitos", t: "Si dejas solo al hijito que te acompaña, se queda dormido, y despierta cuando vuelves." },
    !pc && { d: "Los hijitos", t: "Si pones sonidos para dormir y andas por la app, el hijito se duerme encima de la cápsula de abajo." },
    { d: "Los hijitos", t: "Para que salga un hijito nuevo, hay que calentar su huevito con toquecitos.", ir: "hijitos" },
    { d: "Los hijitos", t: "Los hijitos traen tesoros de sus paseos. Mientras más largo el viaje, más raro el tesoro.", ir: "hijitos" },
    { d: "Los hijitos", t: "La ropa de los hijitos se va ganando con cariño: mientras más los cuidas, más cosas les puedes poner.", ir: "hijitos" },
    { d: "Los hijitos", t: "En Atrapa la comida tienes 40 segundos y tres vidas. Cuidado con los chiles, que pican.", ir: "jugar" },
    { d: "Los hijitos", t: "En ¿Dónde quedó? el hijito se mete en una cajita, se revuelven y hay que seguirle la pista.", ir: "hijitos" },
    /* Juegos */
    { d: "Juegos", t: "La granjita se juega entre los dos al mismo tiempo: lo que hace uno, el otro lo ve en vivo.", ir: "granjita" },
    { d: "Juegos", t: "En la granjita hay tienda, cabaña, cofre, encargos, herbario y hasta un gatito.", ir: "granjita" },
    { d: "Juegos", t: "En el prado juntas flores pasando el dedo encima, y se las mandas al otro en un florero.", ir: "prado" },
    { d: "Juegos", t: "En el prado puede llover, nevar, haber neblina o salir luciérnagas.", ir: "prado" },
    { d: "Juegos", t: "Los tests de personalidad cambian sus palabras según quién de los dos los lee.", ir: "personalidad" },
    /* Mandar algo */
    { d: "Mandar algo", t: "Los dibujitos que se mandan se guardan como trazos: al abrirlos se dibujan solos, como los hizo el otro. Y si los tocas, se vuelven a dibujar." },
    { d: "Mandar algo", t: "En NadiApp no hay «visto»: nadie sabe si ya leíste una nota o una carta, y así está bien." },
    { d: "Cartas", t: "Hay cartas tipo cápsula: nadie las puede abrir hasta la fecha que elijas.", ir: "cartas" },
    { d: "Cartas", t: "También hay cartas «Abre cuando», para un momento especial, como cuando no puedas dormir.", ir: "cartas" },
    /* Para dormir */
    { d: "Para dormir", t: "En Para dormir, lo que suena es lo que se ve en la ventana de noche.", ir: "dormir" },
    { d: "Para dormir", t: "En Para dormir la luna es el reloj: sale cuando le das play y se mete detrás de los cerros justo cuando todo se apaga.", ir: "dormir" },
    { d: "Para dormir", t: "Si el otro está escuchando sonidos para dormir, te sale Unirse y les suena lo mismo a los dos.", ir: "dormir" },
    /* Biblioteca */
    { d: "Biblioteca", t: "Los cuentos se pueden grabar con tu propia voz, para que el otro los escuche.", ir: "biblioteca" },
    { d: "Biblioteca", t: "Mientras lees o escuchas un libro, le puedes poner sonidos de fondo, como lluvia.", ir: "biblioteca" },
    { d: "Biblioteca", t: "Al leer, la app se acuerda del tamaño de letra y de en qué parte te quedaste.", ir: "biblioteca" },
    { d: "Biblioteca", t: "Puedes subir libros en PDF, Word o EPUB, y todo se lee dentro del teléfono: el archivo no se manda a ningún lado.", ir: "biblioteca" },
    /* Nosotros */
    { d: "Nosotros", t: "En el resumen del año, las historias se pasan solas. Tocas a los lados para brincar y dejas apretado para pausar.", ir: "resumen" },
    { d: "Nosotros", t: "En el mapa, el pin de un lugar se puede arrastrar, y lo que cambias se cambia para los dos.", ir: "mapa" },
    { d: "Nosotros", t: "En «Detrás del código», tocas un renglón y en la pantallita se ve lo que hace.", ir: "detras" },
    { d: "Nosotros", t: "Las fotos en grande se cierran jalándolas hacia abajo." },
    /* Lo de cada quien */
    { d: "Lo tuyo", t: "El diario es solo tuyo: ni el otro lo puede leer.", ir: "diario" },
    !esLuis && { d: "Lo tuyo", t: "Lo de LuNad vive solo en tu cuenta: nadie más lo puede ver.", ir: "luna" },
    { d: "Lo tuyo", t: "En los deseos, lo que marques como «Ya lo tengo» o «Ya está envuelto» en un regalo para el otro, el otro no lo puede ver.", ir: "deseos" },
    { d: "Lo tuyo", t: "En el match de pelis cada quien desliza en su teléfono, y cuando a los dos les gusta la misma, se guarda sola en «Por ver».", ir: "match" },
    /* La app */
    { d: "La app", t: "La app tiene sonidos que vienen apagados. Se prenden en Ajustes, y no son grabaciones: cada uno se arma con unas notitas.", ir: "ajustes" },
    !pc && { d: "La app", t: "En Android, la app da toquecitos de vibración cuando tocas algunas cosas." },
  ];
  return l.filter(Boolean) as Sabia[];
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
      <p className="ln-cuantos">{datos.length} detallitos escondidos en la app.</p>
      {[...new Set(datos.map(d => d.d))].map(g => <section key={g} className="ln-grupo"><h4>{g}</h4><ol className="ln-sabias">{datos.filter(d => d.d === g).map(d => <li key={d.t}>{d.t}{d.ir && <button type="button" className="ln-ir" onClick={() => { cerrar(); setTimeout(() => ir(d.ir!), 220); }}>Ver<ChevronRight /></button>}</li>)}</ol></section>)}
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
      <span className="sh-texto"><small>¿Sabías que…? · {d.d}</small><p key={mas}>{d.t}</p>
        <span className="sh-botones">
          <button type="button" onClick={() => { toque(6); setMas(m => m + 1); }}>Otro dato</button>
          {d.ir && <button type="button" onClick={() => { toque(6); ir(d.ir!); }}>Ir a ver</button>}
          <button type="button" onClick={() => { toque(6); setTodos(true); }}>Ver todos</button>
        </span>
      </span>
      <LoNuevo abierta={todos} cerrar={() => setTodos(false)} aSabias />
    </section>
  );
}
