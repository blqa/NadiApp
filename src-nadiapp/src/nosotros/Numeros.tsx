import { useEffect, useState } from "react";
import { datos } from "@/contenido";
import { NUESTRO, useCol, useDoc } from "@/nube";
import { ir } from "@/ruta";
import { Cabeza } from "@/piezas/comunes";
import { useNotas } from "@/corazon/novedades";
import { useRespuestas } from "@/hoy/pregunta";
import type { Recuerdo } from "@/hoy/doradas";
import { useVisto } from "@/util/visto";
import { diasJuntos, miles, regreso } from "@/util/fechas";
import "./numeros.css";

/* Lo que salió al contar el chat (hasta 2026) y el Rewind 2025 */
const MESES = ["Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"], VALS = [1094, 3847, 3192, 3091, 4671, 4935, 5625, 5744, 4689, 3317, 4520];
const DUELO: [string, number, number, string?][] = [["Mensajes", 57.4, 42.6, "%"], ["Preguntas", 2176, 2609], ["Fotos", 3019, 1652], ["Stickers", 2687, 779], ["Audios", 1025, 1246], ["Buenos días", 131, 133], ["Buenas noches", 149, 200], ["Te extraño", 173, 25], ["Perdones", 156, 68], ["Todo en mayúsculas", 81, 17], ["Links", 167, 46], ["Groserías", 2, 0]];

function Reloj() {
  const [, mover] = useState(0); useEffect(() => { const t = setInterval(() => mover(n => n + 1), 1000); return () => clearInterval(t); }, []);
  const { uno, total } = diasJuntos(), s = uno * 86400 + Math.max(0, (Date.now() - +regreso()) / 1000), h = Math.floor(s / 3600) % 24, m = Math.floor(s / 60) % 60, g = Math.floor(s) % 60;
  return <div className="reloj"><b>{miles(total)}</b><p>días juntos, {h} {h === 1 ? "hora" : "horas"}, {m} min y <i>{String(g).padStart(2, "0")}</i> segundos</p></div>;
}
export default function Numeros() {
  const t = diasJuntos(), horas = t.total * 24, notas = useNotas().valor, pi = useCol<{ n?: number }>("pienso").valor, rs = useRespuestas().valor, re = useCol<Recuerdo>(`${NUESTRO}/recuerdos`).valor, gr = useDoc<any>("granjita/estado").valor, hj = useCol<any>("hijitos").valor;
  const [mes, setMes] = useState(7), [ref, visto] = useVisto<HTMLDivElement>(), [ref2, visto2] = useVisto<HTMLDivElement>(), max = Math.max(...VALS);
  const pares = new Map<string, number>(); rs?.forEach(r => pares.set(r.dia, (pares.get(r.dia) ?? 0) + 1));
  const cosechas = Object.values(gr?.herbario ?? {}).reduce((a: number, x: any) => a + (x.normal ?? 0) + (x.dorada ?? 0), 0);
  const D = ({ l }: { l: [number | string, string][] }) => <ul className="cuentas">{l.map(([n, x]) => <li key={x}><b>{typeof n === "number" ? miles(n) : n}</b><span>{x}</span></li>)}</ul>;
  return (
    <main className="pagina numeros">
      <Cabeza casa="nosotros" />
      <h1 className="solo-lector">Nuestros números</h1>
      <Reloj />
      <p className="tenue">{t.uno} días del capítulo uno y {t.dos} del capítulo dos. Los {t.pausa} de la pausa no cuentan.</p>
      <section className="seccion"><h2>Dicho de otra manera</h2><D l={[[Math.round(t.total / 7), "semanas"], [horas, "horas"], [Math.round(horas * 60 * 75), "latidos, más o menos"], [t.total * 8, "abrazos, a ocho por día"]]} /></section>
      <section className="seccion"><h2>Dentro de NadiApp</h2><D l={[[(pi ?? []).reduce((a, p) => a + (p.n ?? 0), 0), "veces que se han dicho “pienso en ti”"], [(notas ?? []).length, "notitas en el buzón"], [[...pares.values()].filter(n => n > 1).length, "preguntas contestadas por los dos"], [datos().historia.length + (re?.length ?? 0), "momentos guardados"], [cosechas, "cosechas en la granjita"], [(hj ?? []).reduce((a: number, h: any) => a + (h.carino ?? 0), 0), "puntos de cariño para los hijitos"]]} /></section>
      <section className="seccion"><h2>Lo que hemos escrito</h2><p className="tenue nota">Desde el primer “¡Holaa! Soy Nadia” del 15 de febrero de 2025, según su chat.</p><D l={[[77266, "mensajes"], [8130, "fotos"], [4208, "audios"], [409, "días seguidos hablando, su racha más larga"], [440, "mensajes en un solo día, el 9 de febrero de 2026"]]} /></section>

      <section className="seccion">
        <h2>Mensajes por mes en 2025</h2>
        <p className="tenue nota" aria-live="polite">{MESES[mes]}: {miles(VALS[mes])} mensajes. En todo el año, 44,725.</p>
        <div ref={ref} className={`barras-mes${visto ? " ya" : ""}`}>{VALS.map((v, i) => <button key={i} type="button" aria-label={`${MESES[i]}: ${miles(v)} mensajes`} aria-pressed={mes === i} onClick={() => setMes(i)}><i style={{ height: `${(v / max) * 100}%`, transitionDelay: `${i * 40}ms` }} /><small>{MESES[i]}</small></button>)}</div>
        <D l={[["Sábado", "el día que más hablaban"], ["11 a 12", "de la noche, su hora favorita"], ["29 de sep.", "su día más activo: 427 mensajes"]]} />
      </section>

      <section className="seccion">
        <h2>Cara a cara, 2025</h2>
        <div className="leyenda"><span><i className="l" />Luis</span><span><i className="n" />Nadia</span></div>
        <div ref={ref2} className={`duelo${visto2 ? " ya" : ""}`}>{DUELO.map(([n, a, b, u]) => { const m = Math.max(a, b); return <div key={n}><p><b>{miles(a)}{u}</b><span>{n}</span><b>{miles(b)}{u}</b></p><div><i className="l" style={{ width: `${(a / m) * 50}%` }} /><i className="n" style={{ width: `${(b / m) * 50}%` }} /></div></div>; })}</div>
      </section>

      <section className="seccion"><h2>Te amo</h2><D l={[["7 de junio", "de 2025, el primero (lo dijo Luis)"], [79, "en junio"], [209, "en septiembre"], [170, "en diciembre"]]} /><p className="emojis">{[["🥰", 1731], ["👀", 1168], ["❤️", 990], ["🥺", 914], ["😌", 885]].map(([e, n]) => <span key={e}>{e}<small>{miles(n as number)}</small></span>)}</p></section>
      <button type="button" className="boton ancho" style={{ marginTop: "2rem" }} onClick={() => ir("resumen/2025")}>Ver su 2025 en historias</button>
    </main>
  );
}
