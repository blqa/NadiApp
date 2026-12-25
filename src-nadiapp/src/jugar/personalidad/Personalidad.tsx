import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronRight, Check } from "lucide-react";
import { poner, useCol } from "@/nube";
import { useYo, type Nombre } from "@/nube/sesion";
import { atras, ir } from "@/ruta";
import { Cabeza, Quien } from "@/piezas/comunes";
import { avisar, intentar } from "@/piezas/avisos";
import { fiesta } from "@/piezas/chispas";
import { toque } from "@/util/toque";
import { usePC, useTeclas } from "@/util/pc";
import { BIG, BIG_REL, EJES_REL, ENE, ENE_REL, LUIS_INICIAL, MBTI, RASGOS, TIPOS_ENE, TIPOS_MBTI } from "./textos";
import { calcBig, calcEne, calcMbti, EJES, g, NIVEL, nivel, type Res, type Test } from "./cuentas";
import "./personalidad.css";

const T: Record<Test, { n: string; t: string; d: string; de: number }> = {
  mbti: { n: "MBTI", t: "Tu tipo de personalidad", d: "24 preguntas", de: MBTI.length }, ene: { n: "Eneagrama", t: "Lo que te mueve por dentro", d: "27 frases", de: ENE.length }, big: { n: "Big Five", t: "Tus cinco grandes rasgos", d: "20 frases", de: BIG.length },
};
const RUTA = "artifacts/personalidad/public/data/resultados";
function useResultados() {
  const c = useCol<Res>(RUTA).valor;
  return useMemo(() => { const de = (n: Nombre): Res => ({ ...(n === "Luis" ? LUIS_INICIAL : {}), ...(c?.find(x => x.id === n) ?? {}) }); return { Nadia: de("Nadia"), Luis: de("Luis"), crudos: c }; }, [c]);
}

export default function Personalidad({ partes }: { partes: string[] }) {
  const t = partes[0] as Test, yo = useYo(), r = useResultados();
  if (t in T && partes[1] === "test") return <Hacer key={t} t={t} />;
  if (t in T) return <Resultado t={t} r={r[yo.nombre]} todos={r} />;
  return <Inicio r={r} />;
}

function Inicio({ r }: { r: ReturnType<typeof useResultados> }) {
  const yo = useYo(), mios = r.crudos?.find(x => x.id === yo.nombre) ?? {}, [tab, setTab] = useState<Test>("mbti");
  return (
    <main className="pagina personalidad">
      <Cabeza casa="jugar" />
      <h1 className="titulo">Personalidad</h1>
      <div className="p-izq"><div className="cara-a-cara">{(["Nadia", "Luis"] as Nombre[]).map(n => { const d = r[n]; return <div key={n} className={n.toLowerCase()}><Quien n={n} /><strong>{d.mbti?.tipo ?? "¿?"}</strong><small>{d.mbti ? TIPOS_MBTI[d.mbti.tipo][0] : "Le falta el MBTI"}</small>{d.ene && <small>{d.ene.tipo}w{d.ene.ala}, {TIPOS_ENE[d.ene.tipo][0].toLowerCase()}</small>}</div>; })}</div>
      <ul className="lista">{(Object.keys(T) as Test[]).map(k => <li key={k}><button type="button" className="fila" onClick={() => ir(`personalidad/${k}${(mios as Res)[k] ? "" : "/test"}`)}><span className="medio"><b>{T[k].n}</b><small>{T[k].t}. {T[k].d}</small></span>{(mios as Res)[k] ? <Check style={{ color: "var(--nopal)" }} /> : <span className="boton chiquito">Empezar</span>}{(mios as Res)[k] && <ChevronRight />}</button></li>)}</ul></div>
      <section className="seccion">
        <h2>Qué significa para ustedes</h2>
        <div className="fichas" role="tablist" style={{ marginBottom: "1.2rem" }}>{(Object.keys(T) as Test[]).map(k => <button key={k} type="button" role="tab" className="ficha" aria-selected={tab === k} onClick={() => setTab(k)}>{T[k].n}</button>)}</div>
        <Relacion t={tab} a={r.Nadia} b={r.Luis} />
      </section>
      <p className="tenue chico centro" style={{ marginTop: "1.6rem" }}>Ningún tipo es mejor que otro. Sirve para entenderse, no para etiquetarse, y no es un diagnóstico.</p>
    </main>
  );
}

function Relacion({ t, a, b }: { t: Test; a: Res; b: Res }) {
  if (!a[t] || !b[t]) return <p className="tenue">Cuando los dos terminen el {T[t].n}, aquí aparece.</p>;
  const P = ({ n, k, x }: { n: Nombre; k: string; x: string }) => <p className="cada"><Quien n={n} tam="1.8rem" /><span><b>{k}</b> {x}</span></p>;
  if (t === "mbti") return <>{EJES.map((e, i) => { const d = EJES_REL[e], la = a.mbti!.tipo[i], lb = b.mbti!.tipo[i]; return <article key={e} className="rel"><h3>{d.nombre.split(":")[0]}</h3><P n="Nadia" k={g(d[la][0], "Nadia") + "."} x={g(d[la][1], "Nadia")} /><P n="Luis" k={g(d[lb][0], "Luis") + "."} x={g(d[lb][1], "Luis")} /><blockquote>{la === lb ? d.igual[la] : d.dif}</blockquote></article>; })}</>;
  if (t === "ene") return <article className="rel">{([["Nadia", a.ene!], ["Luis", b.ene!]] as const).map(([n, e]) => <div key={n} className="ene"><P n={n} k={`${e.tipo}w${e.ala}, ${TIPOS_ENE[e.tipo][0]}.`} x={g(TIPOS_ENE[e.tipo][1], n)} /><p><b>Aporta:</b> {g(ENE_REL[e.tipo][0], n)}</p><p><b>Necesita:</b> {g(ENE_REL[e.tipo][1], n)}</p></div>)}<blockquote>{a.ene!.tipo === b.ene!.tipo ? "Tienen el mismo tipo: se entienden muy bien porque los mueve lo mismo, pero comparten los mismos puntos débiles. Ayúdense a crecer en eso." : "Son tipos distintos, así que cada quien necesita cosas diferentes para sentirse querido. Lean qué necesita el otro y dénselo, aunque a ustedes no les haga falta lo mismo."}</blockquote></article>;
  return <><div className="leyenda-p"><span><i className="n" />Nadia</span><span><i className="l" />Luis</span></div>{Object.entries(BIG_REL).map(([k, [def, igual, dif]]) => { const x = a.big!.pct[k], y = b.big!.pct[k]; return <article key={k} className="rel"><h3>{RASGOS[k][0]}</h3><p className="tenue">{def}</p>
    <div className="mancuerna" role="img" aria-label={`Nadia ${x} por ciento, Luis ${y} por ciento`}><i style={{ left: `${Math.min(x, y)}%`, width: `${Math.abs(x - y)}%` }} /><b className="n" style={{ left: `${x}%` }} /><b className="l" style={{ left: `${y}%` }} /></div><div className="puntas"><span>Poco</span><span>Nadia {x}%, Luis {y}%</span><span>Mucho</span></div>
    <blockquote>{Math.abs(x - y) < 25 ? igual[nivel((x + y) / 2)] : dif}</blockquote></article>; })}</>;
}

function Hacer({ t }: { t: Test }) {
  const yo = useYo(), total = T[t].de, llave = "nadiapp-test-" + t, [r, setR] = useState<number[]>(() => { try { return JSON.parse(sessionStorage.getItem(llave) ?? "[]"); } catch { return []; } }), [i, setI] = useState(() => Math.min(r.length, total - 1)), [listo, setListo] = useState(false), pc = usePC();
  useEffect(() => { try { sessionStorage.setItem(llave, JSON.stringify(r)); } catch { /* nada */ } }, [r, llave]);
  function elegir(v: number) {
    if (listo) return; const n = [...r]; n[i] = v; setR(n); toque(7);
    setTimeout(() => {
      if (i < total - 1) { setI(i + 1); return; }
      setListo(true); const res = t === "mbti" ? calcMbti(n) : t === "ene" ? calcEne(n) : calcBig(n); try { sessionStorage.removeItem(llave); } catch { /* nada */ }
      intentar(poner(`${RUTA}/${yo.nombre}`, { [t]: { ...res, fecha: Date.now() } })).then(() => { fiesta(6); ir(`personalidad/${t}`, { reemplazar: true }); });
    }, 190);
  }
  useTeclas(k => { const n = t === "mbti" ? 2 : 5, v = t === "mbti" && k === "ArrowLeft" ? 0 : t === "mbti" && k === "ArrowRight" ? 1 : Number(k) - 1; if (Number.isInteger(v) && v >= 0 && v < n) elegir(v); else if (k === "Backspace" && i > 0) setI(i - 1); });
  const m = t === "mbti" ? MBTI[i] : null, frase = t === "ene" ? ENE[i][1] : t === "big" ? BIG[i][1] : "";
  return (
    <main className="pagina haciendo">
      <Cabeza honda casa="personalidad" alRegresar={() => (i > 0 ? setI(i - 1) : atras("personalidad"))} centro={<div className="avance-test"><i style={{ width: `${((i + (listo ? 1 : 0)) / total) * 100}%` }} /></div>} derecha={<small className="tenue">{i + 1} de {total}</small>} />
      <AnimatePresence mode="wait" initial={false}>
        <motion.section key={i} initial={{ x: 50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -40, opacity: 0 }} transition={{ duration: .18 }}>
          {m ? <><h1>{g(m[1], yo.nombre)}</h1><div className="dos-caminos">{[m[2], m[3]].map((o, k) => <button key={k} type="button" aria-pressed={r[i] === k} onClick={() => elegir(k)}><strong>{g(o[0], yo.nombre)}</strong><span>{g(o[1], yo.nombre)}</span></button>)}</div></>
            : <><p className="tenue">¿Qué tanto se parece a ti?</p><h1>{g(frase, yo.nombre)}</h1><div className="cuanto-es">{["Nada", "Poco", "Más o menos", "Bastante", "Mucho"].map((n, k) => <button key={n} type="button" aria-pressed={r[i] === k} onClick={() => elegir(k)}><i style={{ ["--t" as any]: `${1.2 + k * .42}rem` }} /><span>{n}</span></button>)}</div></>}
          {pc && <p className="tenue chico centro pista-t">{m ? "También con las flechas del teclado" : "También con los números del 1 al 5"}</p>}
        </motion.section>
      </AnimatePresence>
    </main>
  );
}

function Resultado({ t, r, todos }: { t: Test; r: Res; todos: ReturnType<typeof useResultados> }) {
  const yo = useYo(), n = yo.nombre, mios = (todos.crudos?.find(x => x.id === n) ?? {}) as Res, falta = (Object.keys(T) as Test[]).find(k => k !== t && !mios[k]);
  if (!r[t]) return <main className="pagina"><Cabeza honda casa="personalidad" /><div className="vacio"><h2>Todavía no lo haces</h2><button type="button" className="boton" onClick={() => ir(`personalidad/${t}/test`, { reemplazar: true })}>Empezar</button></div></main>;
  const B = ({ n: a, p, d }: { n: string; p: number; d?: string }) => <div className="rasgo"><p><b>{a}</b><span>{p}%</span></p><div><i style={{ width: `${Math.max(2, p)}%` }} /></div>{d && <small>{d}</small>}</div>;
  return (
    <main className="pagina resultado-p">
      <Cabeza honda casa="personalidad" />
      {t === "mbti" && (() => { const m = r.mbti!, [no, de, fu, re] = TIPOS_MBTI[m.tipo], L: Record<string, [string, string]> = { EI: ["Extrovertida(o)", "Introvertida(o)"], SN: ["Sensorial", "Intuitiva(o)"], TF: ["Pensamiento", "Sentimiento"], JP: ["Planeadora(or)", "Espontánea(o)"] }; return <><div className="r-soy"><b className="enorme">{m.tipo}</b><h1>{no}</h1><p className="desc">{g(de, n)}</p></div><div className="r-mas">{EJES.map(e => { const p = m.pct[e], iz = p >= 50; return <B key={e} n={g(L[e][iz ? 0 : 1], n)} p={iz ? p : 100 - p} />; })}<h2>Tu fuerza</h2><p>{g(fu, n)}</p><h2>A cuidar</h2><p>{g(re, n)}</p></div></>; })()}
      {t === "ene" && (() => { const e = r.ene!, [no, de, mi, cr] = TIPOS_ENE[e.tipo]; return <><div className="r-soy"><b className="enorme">{e.tipo}w{e.ala}</b><h1>{no}</h1><p className="desc">{g(de, n)}</p></div><div className="r-mas"><h2>En el fondo</h2><p>{g(mi, n)}</p><h2>Para crecer</h2><p>{g(cr, n)}</p><h2>Con ala {e.ala}, {TIPOS_ENE[e.ala][0].toLowerCase()}</h2><p>{g(TIPOS_ENE[e.ala][1], n)}</p><h2>Lo que más salió</h2>{Object.keys(e.pct).sort((a, b) => e.pct[b] - e.pct[a]).slice(0, 4).map(k => <B key={k} n={TIPOS_ENE[k][0]} p={Math.max(0, e.pct[k])} />)}</div></>; })()}
      {t === "big" && <><div className="r-soy"><h1 style={{ marginTop: ".3rem" }}>Tus cinco grandes rasgos</h1></div><div className="r-mas">{Object.entries(RASGOS).map(([k, [no, , , tx]]) => <B key={k} n={`${no}, ${NIVEL[nivel(r.big!.pct[k])]}`} p={r.big!.pct[k]} d={g(tx[nivel(r.big!.pct[k])], n)} />)}</div></>}
      <div className="r-sigue" style={{ display: "grid", gap: ".6rem", marginTop: "2rem" }}>
        <button type="button" className="boton ancho" onClick={() => (falta ? ir(`personalidad/${falta}/test`) : atras("personalidad"))}>{falta ? `Sigue el ${T[falta].n}` : "Ver qué significa para ustedes"}</button>
        <button type="button" className="boton suave ancho" onClick={() => { avisar("Va de nuevo"); ir(`personalidad/${t}/test`); }}>Repetir este test</button>
      </div>
    </main>
  );
}
