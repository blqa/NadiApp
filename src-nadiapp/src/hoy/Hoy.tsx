import { lazy, Suspense, useEffect, useMemo, useState, type ReactNode } from "react";
import { Mirador } from "@/cielo/Mirador";
import { useClima } from "@/cielo/clima";
import { datos, foto, fotosDe } from "@/contenido";
import { NUESTRO, useCol, useDoc } from "@/nube";
import { useYo } from "@/nube/sesion";
import { ir } from "@/ruta";
import { Quien } from "@/piezas/comunes";
import { Hoja } from "@/piezas/Hoja";
import { avisar } from "@/piezas/avisos";
import { Cara, animo } from "@/corazon/caras";
import { ElegirAnimo, type DiaAnimo } from "@/corazon/PonerAnimo";
import { useCartas } from "@/corazon/novedades";
import { useAcompanante } from "@/jugar/cuidar";
import { Cuidar } from "@/jugar/Cuidar";
import { deId, diasJuntos, difDias, fechaLarga, hoy0, idDia, miles, proximoAniversario, proximoMesiversario, saludo, son2222 } from "@/util/fechas";
import { semilla } from "@/util/azar";
import { useMedia, usePC } from "@/util/pc";
import { YaDormir } from "@/dormir/YaDormir";
import { doradasDe, linea, type Punto, type Recuerdo } from "./doradas";
import { preguntaDe, useRespuestas } from "./pregunta";
import { BotonesDelCielo, SabiasHoy } from "./LoNuevo";
import "./hoy.css";
import "./lo-nuevo.css";

const MiLuna = lazy(() => import("@/yo/luna/Mini"));
const MiDinero = lazy(() => import("@/yo/nadinero/Mini"));
const EstoHoy = lazy(() => import("@/jugar/esto/Hoy"));
const Invita = lazy(() => import("@/avisos/Tarjeta"));
const Patio = lazy(() => import("./Patio"));

/* En qué orden va cada cosa: en el teléfono una debajo de otra, en la computadora por columnas */
const COLUMNAS: Record<string, string[][]> = {
  enorme: [["pregunta", "sabias", "esto", "razon"], ["recuerdo"], ["viene"], ["avisos", "dormir", "plan", "animos", "minis", "patio"]],
  grande: [["pregunta", "sabias", "esto", "viene"], ["recuerdo", "razon"], ["avisos", "dormir", "plan", "animos", "minis", "patio"]],
  media: [["pregunta", "sabias", "esto", "recuerdo", "razon"], ["avisos", "dormir", "plan", "animos", "minis", "patio", "viene"]],
};

/** La frase debajo del saludo: lo más importante de este momento */
function useFrase(otro: string, nombre: string) {
  const [, mover] = useState(0), clima = useClima(), total = diasJuntos().total;
  useEffect(() => { const t = setInterval(() => mover(n => n + 1), 20e3); return () => clearInterval(t); }, []);
  const h = new Date(), md = `${h.getMonth() + 1}-${h.getDate()}`, mes = proximoMesiversario(), an = proximoAniversario();
  const cielo = clima ? `${clima.grados}° y ${clima.texto}.` : "";
  let f = `Llevan ${miles(total)} días juntos.`;
  if (son2222()) f = "Son las 22:22. Pidan un deseo.";
  else if (an.faltan === 0) f = `¡Feliz aniversario! Hoy cumplen ${an.anos} ${an.anos === 1 ? "año" : "años"}.`;
  else if (mes.faltan === 0) f = `Hoy cumplen ${mes.meses} meses.`;
  else if (md === "10-15") f = nombre === "Nadia" ? "Hoy es tu cumpleaños. El cielo está de fiesta." : `Hoy es el cumpleaños de ${otro}.`;
  else if (md === "12-24") f = "Feliz Nochebuena a los dos.";
  else if (md === "12-25") f = `Feliz Navidad. Llevan ${miles(total)} días juntos.`;
  else if (md === "1-1") f = "Feliz año nuevo a los dos.";
  else if (md === "2-14") f = "Feliz San Valentín.";
  return { f, cielo, fiesta: an.faltan === 0 || md === "10-15" || md === "1-1" || md === "12-31" };
}

export default function Hoy() {
  const yo = useYo(), recs = useCol<Recuerdo>(`${NUESTRO}/recuerdos`).valor, h = useAcompanante(), fr = useFrase(yo.otro, yo.nombre);
  const doradas = useMemo(() => doradasDe(recs ?? []), [recs]), puntos = useMemo(() => linea(recs ?? []), [recs]);
  const [cuidar, setCuidar] = useState(false), pc = usePC(), enorme = useMedia("(min-width: 150rem)") && pc === "grande", justa = !useMedia("(min-width: 78rem)") && pc !== "", columnas = COLUMNAS[enorme ? "enorme" : justa ? "media" : pc];
  const P: Record<string, ReactNode> = {
    avisos: <Suspense key="avisos" fallback={null}><Invita /></Suspense>,
    animos: <Animos key="animos" />,
    dormir: <YaDormir key="dormir" />,
    plan: !yo.esLuis && <a key="plan" className="ir-agenda" href="./agenda2027/"><svg viewBox="0 0 64 50" aria-hidden="true"><path d="M2 48L32 4L62 48Z" fill="#f6b4cf" /><path d="M32 4L25 14Q28 12 30 15Q32 12 34 15Q36 12 39 14Z" fill="#fff" /><path d="M12 46Q24 40 22 32T34 22" fill="none" stroke="#fff" strokeWidth="2" strokeDasharray=".1 5" strokeLinecap="round" /></svg><span><b>Tu agenda 2027</b><small>Tus metas, tu calendario y tus sueños</small></span></a>,
    minis: !yo.esLuis && <Suspense key="minis" fallback={<div className="minis" />}><div className="minis"><MiLuna /><MiDinero /></div></Suspense>,
    pregunta: <PreguntaDeHoy key="pregunta" />,
    sabias: <SabiasHoy key="sabias" />,
    esto: <Suspense key="esto" fallback={null}><EstoHoy /></Suspense>,
    recuerdo: <RecuerdoDeHoy key="recuerdo" puntos={puntos} />,
    patio: <Suspense key="patio" fallback={<div style={{ height: "17rem" }} />}><Patio /></Suspense>,
    viene: <LoQueViene key="viene" />,
    razon: <Razon key="razon" />,
  };
  return (
    <main className="hoy">
      <Mirador dias={diasJuntos().total} doradas={doradas} mascota={h} fiesta={fr.fiesta} alTocarMascota={() => setCuidar(true)}>
        <h1>{saludo()}, {yo.nombre}</h1>
        <p>{fr.f} {fr.cielo}</p>
        <BotonesDelCielo />
      </Mirador>
      <div className="hoy-abajo">
        {columnas ? columnas.map((c, i) => <div key={i} className="col">{c.map(k => P[k])}</div>) : ["avisos", "animos", "dormir", "plan", "minis", "pregunta", "sabias", "esto", "recuerdo", "patio", "viene", "razon"].map(k => P[k])}
      </div>
      <Cuidar h={h ?? null} abierta={cuidar} cerrar={() => setCuidar(false)} />
    </main>
  );
}

function Animos() {
  const yo = useYo(), d = useDoc<DiaAnimo>(`${NUESTRO}/animo/${idDia()}`).valor, [abre, setAbre] = useState(false);
  const mio = d?.[yo.nombre], suyo = d?.[yo.otro];
  return (
    <section className="animos" aria-label="Cómo andan hoy">
      <button type="button" onClick={() => setAbre(true)}>
        <Cara a={mio?.a} tam="4.300rem" />
        <span><b>{mio ? animo(mio.a)?.nombre(!yo.esLuis) : "¿Cómo andas?"}</b><small>{mio?.t || (mio ? "Tú, hoy" : "Toca para decirle")}</small></span>
      </button>
      <button type="button" onClick={() => ir("animos")}>
        <Cara a={suyo?.a} tam="4.300rem" />
        <span><b>{suyo ? animo(suyo.a)?.nombre(yo.esLuis) : yo.otro}</b><small>{suyo?.t || (suyo ? `${yo.otro}, hoy` : "Todavía no dice cómo anda")}</small></span>
      </button>
      <Hoja abierta={abre} cerrar={() => setAbre(false)} titulo="¿Cómo andas?"><ElegirAnimo listo={() => { setAbre(false); avisar(`Listo, ${yo.otro} ya lo puede ver`); }} /></Hoja>
    </section>
  );
}

function PreguntaDeHoy() {
  const yo = useYo(), hoy = idDia(), rs = useRespuestas().valor;
  const mia = rs?.find(r => r.dia === hoy && r.uid === yo.uid), suya = rs?.find(r => r.dia === hoy && r.uid !== yo.uid);
  return (
    <button type="button" className="pregunta-hoy" onClick={() => ir("pregunta")}>
      <span className="globo"><small>La pregunta de hoy</small><strong>{preguntaDe(hoy)}</strong></span>
      <span className="quienes">
        <span className={mia ? "si" : ""}><Quien n={yo.nombre} tam="2.200rem" /></span><span className={suya ? "si" : ""}><Quien n={yo.otro} tam="2.200rem" /></span>
        <em>{mia && suya ? "Ya contestaron los dos. Ver respuestas" : mia ? `Falta ${yo.otro}` : suya ? `${yo.otro} ya contestó. Te toca` : "Contestar"}</em>
      </span>
    </button>
  );
}

function RecuerdoDeHoy({ puntos }: { puntos: Punto[] }) {
  const p = useMemo(() => {
    const h = hoy0(), con = puntos.filter(x => !x.hito?.pausa && x.d < h);
    const igual = con.filter(x => x.exacta && x.d.getMonth() === h.getMonth() && x.d.getDate() === h.getDate());
    const fotos = con.filter(x => fotosDe(x.hito ?? {}).length || x.rec?.minis?.length);
    const l = igual.length ? igual : fotos.length ? fotos : con;
    return l.length ? { p: l[Math.floor(semilla(+h / 864e5) * l.length)], hoy: !!igual.length } : null;
  }, [puntos]);
  const [mal, setMal] = useState(false);
  if (!p) return null;
  const img = p.p.rec?.minis?.[0] ?? (p.p.hito && fotosDe(p.p.hito)[0] ? foto(fotosDe(p.p.hito)[0]) : null);
  const meses = Math.max(1, Math.round(difDias(p.p.d, new Date()) / 30.44));
  const hace = p.hoy ? `Un día como hoy, hace ${new Date().getFullYear() - p.p.d.getFullYear() || ""} ${new Date().getFullYear() - p.p.d.getFullYear() === 1 ? "año" : "años"}` : meses < 12 ? `Hace ${meses} ${meses === 1 ? "mes" : "meses"}` : meses < 24 ? `Hace un año${meses > 13 ? ` y ${meses - 12} meses` : ""}` : `Hace ${Math.floor(meses / 12)} años`;
  return (
    <button type="button" className="recuerdo-hoy" onClick={() => ir("historia/" + p.p.clave)}>
      <span className={img && !mal ? "polaroid" : "sin-foto"}>
        {img && !mal ? <img src={img} alt="" loading="lazy" onError={() => setMal(true)} /> : null}
        <small>{hace}</small><strong>{p.p.titulo}</strong><span>{p.p.cuando}</span>
      </span>
    </button>
  );
}

function LoQueViene() {
  const yo = useYo(), cartas = useCartas().valor;
  const l = useMemo(() => {
    const h = hoy0(), mes = proximoMesiversario(), an = proximoAniversario();
    const r: { d: Date; t: string; n?: string; ruta?: string }[] = datos().proximos.map(p => ({ d: deId(p.fecha), t: yo.esLuis ? p.titulo.replace(/^Tu cumpleaños$/, "El cumpleaños de Nadia") : p.titulo, n: p.nota }));
    if (an.faltan > 0) r.push({ d: an.fecha, t: `${an.anos} ${an.anos === 1 ? "año" : "años"} juntos`, n: "Su aniversario" });
    if (mes.meses % 12) r.push({ d: mes.fecha, t: `${mes.meses} meses juntos`, n: "Otro mes, otra vez" });
    cartas?.filter(c => c.tipo === "capsula" && c.abre && c.abre > idDia()).forEach(c => r.push({ d: deId(c.abre!), t: c.titulo, n: c.para === yo.nombre ? `Cápsula de ${c.de} para ti` : `Cápsula que le dejaste a ${c.para}`, ruta: "cartas" }));
    return r.filter(x => x.d >= h).sort((a, b) => +a.d - +b.d).slice(0, 4).map(x => ({ ...x, f: difDias(h, x.d) }));
  }, [cartas, yo.nombre]);
  if (!l.length) return null;
  return (
    <section className="viene">
      <h2>Lo que viene</h2>
      <ol>{l.map((x, i) => {
        const C = <><span className="cuanto"><b>{x.f === 0 ? "Hoy" : miles(x.f)}</b>{x.f > 0 && <small>{x.f === 1 ? "día" : "días"}</small>}</span><span><strong>{x.t}</strong><small>{fechaLarga(x.d)}{x.n ? `. ${x.n}` : ""}</small></span></>;
        return <li key={i}>{x.ruta ? <button type="button" onClick={() => ir(x.ruta!)}>{C}</button> : <div>{C}</div>}</li>;
      })}</ol>
    </section>
  );
}

function Razon() {
  const l = datos().razones, i = Math.floor(+hoy0() / 864e5) % l.length, r = l[i], yo = useYo();
  if (yo.esLuis) return null;
  return (
    <button type="button" className="razon-hoy" onClick={() => ir("razones")}>
      <svg viewBox="0 0 90 110" aria-hidden="true"><path d="M20 22H70V32C80 38 82 46 82 56V92C82 101 76 106 68 106H22C14 106 8 101 8 92V56C8 46 10 38 20 32Z" fill="var(--cielo-suave)" /><g fill="var(--bugambilia)">{[[26, 88, -20], [44, 92, 10], [62, 86, 30], [32, 70, 15], [54, 72, -14], [42, 56, 6], [66, 64, -30], [22, 60, 26]].map(([x, y, a], k) => <path key={k} d="M0 7C-9 1 -8 -6 -4 -6C-2 -6 0 -4 0 -3C0 -4 2 -6 4 -6C8 -6 9 1 0 7Z" transform={`translate(${x} ${y}) rotate(${a}) scale(1.150)`} opacity={k % 3 ? 1 : .6} />)}</g><path d="M16 56C16 48 18 43 24 39" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".8" /><rect x="16" y="8" width="58" height="16" rx="5" fill="var(--jacaranda)" /></svg>
      <span><small>Razón {i + 1} de {l.length}</small><strong>{r.titulo}</strong><span>{r.texto}</span></span>
    </button>
  );
}
