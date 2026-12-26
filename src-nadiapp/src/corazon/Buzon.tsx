import { useEffect, useMemo, useState } from "react";
import { SmilePlus, Trash2 } from "lucide-react";
import { NUESTRO, poner, quitar, useCol, type Con } from "@/nube";
import { useYo } from "@/nube/sesion";
import { Cabeza, Cargando } from "@/piezas/comunes";
import { Hoja, Seguro } from "@/piezas/Hoja";
import { intentar } from "@/piezas/avisos";
import { chispasEn } from "@/piezas/chispas";
import { semilla } from "@/util/azar";
import { cuando, difDias, fechaConDia, idDia, mayus } from "@/util/fechas";
import { usePC } from "@/util/pc";
import { useVisto } from "@/util/visto";
import { toque } from "@/util/toque";
import { Dibujo, leerDibujo } from "./Dibujo";
import { Florero } from "@/jugar/prado/EnFlorero";
import { deTexto } from "@/jugar/prado/florero";
import { leerRamo, Ramo } from "./Ramo";
import { PAPEL } from "./Mandar";
import { REACCIONES, Reaccion } from "./reacciones";
import { buzonVisto, marcarBuzon, msDe, useNotas, type Nota } from "./novedades";
import "./mandar.css";
import "./buzon.css";
import { contarle } from "@/avisos/cartero";

type N = Con<Nota & { ramo?: string; florero?: string; papel?: number; color?: number }>;
type Reac = Partial<Record<"Nadia" | "Luis", string>>;

export default function Buzon() {
  const yo = useYo(), pc = usePC(), { valor, cargando } = useNotas(), reac = useCol<Reac>(`${NUESTRO}/reacciones`).valor;
  const [borrar, setBorrar] = useState<N | null>(null), [reaccionar, setReaccionar] = useState<N | null>(null), [visto] = useState(buzonVisto);
  useEffect(() => { marcarBuzon(); return marcarBuzon; }, [valor?.length]);
  const dias = useMemo(() => {
    const m = new Map<string, N[]>();
    for (const n of (valor ?? []) as N[]) { const k = idDia(new Date(msDe(n.creado) || Date.now())); (m.get(k) ?? m.set(k, []).get(k)!).push(n); }
    return [...m];
  }, [valor]);
  const de = (id: string) => reac?.find(r => r.id === id);

  return (
    <main className="pagina buzon">
      <Cabeza casa="hoy" />
      <h1 className="titulo">El buzón</h1>
      <p className="entrada">Notitas, dibujos y ramos. Para dejar uno, toca {pc === "grande" ? `“Mandarle algo a ${yo.otro}”` : pc ? "el corazón" : "el corazón de abajo"}.</p>
      {cargando ? <Cargando /> : !dias.length ? (
        <div className="vacio"><svg className="dibujo" viewBox="0 0 120 110" aria-hidden="true"><path d="M20 48C20 32 32 22 46 22H88C102 22 112 34 112 48V82H20Z" fill="var(--otro)" /><path d="M20 48C20 32 32 22 46 22S72 32 72 48V82H20Z" fill="var(--yo)" /><rect x="58" y="82" width="12" height="26" fill="var(--cafe)" /><path d="M32 52H60" stroke="var(--fondo)" strokeWidth="5" strokeLinecap="round" /><path d="M94 22V6H108V14H98" fill="none" stroke="var(--cempa)" strokeWidth="5" strokeLinejoin="round" /></svg><h2>Está vacío</h2><p>La primera notita la puedes dejar tú.</p></div>
      ) : dias.map(([d, l]) => {
        const f = new Date(msDe(l[0].creado) || Date.now()), n = difDias(f, new Date());
        return (
          <section key={d} className="dia">
            <h2>{n === 0 ? "Hoy" : n === 1 ? "Ayer" : mayus(fechaConDia(f))}</h2>
            <div className="notas">{l.map(x => <Papelito key={x.id} n={x} mio={x.uid === yo.uid} nuevo={x.uid !== yo.uid && msDe(x.creado) > visto} r={de(x.id)} borrar={() => setBorrar(x)} reaccionar={() => setReaccionar(x)} />)}</div>
          </section>
        );
      })}
      <Seguro abierta={!!borrar} cerrar={() => setBorrar(null)} titulo="¿Quitar esta nota?" texto={`También se quita del buzón de ${yo.otro}.`} si="Quitarla" hacer={() => borrar && intentar(quitar(`buzon/${borrar.id}`), "Nota quitada")} />
      <Hoja abierta={!!reaccionar} cerrar={() => setReaccionar(null)} titulo="¿Qué te pareció?">
        <div className="reacciona">{REACCIONES.map(r => <button key={r.id} type="button" aria-label={r.nombre} onClick={e => { const n = reaccionar!; toque(10); chispasEn(e.currentTarget, { cuantas: 9, fuerza: .7 }); setReaccionar(null); intentar(poner(`${NUESTRO}/reacciones/${n.id}`, { [yo.nombre]: r.id }).then(() => { if (n.uid !== yo.uid) contarle("reaccion"); })); }}><Reaccion id={r.id} tam="3.200rem" /><span>{r.nombre}</span></button>)}</div>
      </Hoja>
    </main>
  );
}

function Papelito({ n, mio, nuevo, r, borrar, reaccionar }: { n: N; mio: boolean; nuevo: boolean; r?: Reac; borrar: () => void; reaccionar: () => void }) {
  const yo = useYo(), [ref, visto] = useVisto<HTMLElement>(), d = useMemo(() => leerDibujo(n.dibujo), [n.dibujo]), f = useMemo(() => leerRamo(n.ramo), [n.ramo]), fl = useMemo(() => deTexto(n.florero), [n.florero]);
  const h = n.id.split("").reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7), giro = (semilla(Math.abs(h)) - .5) * 2.6, suya = r?.[mio ? yo.otro : yo.nombre];
  return (
    <article ref={ref} className={`nota${mio ? " mia" : ""}${d ? " con-dibujo" : f.length || fl ? " con-ramo" : ""}${nuevo ? " nueva" : ""}`} style={{ ["--giro" as any]: `${giro}deg`, ["--papel" as any]: PAPEL[n.color ?? (mio ? 1 : 2)] }}>
      <div className="hojita">
        {d && (visto ? <Dibujo d={d} /> : <div className="espera-dibujo" />)}
        {f.length > 0 && <div className="espera-ramo">{visto && <Ramo f={f} papel={n.papel} abre liston={n.nombre === "Luis" ? "#6c50c0" : "#c2255c"} />}</div>}
        {fl && <div className="espera-ramo">{visto && <Florero v={fl.v} f={fl.f} abre />}</div>}
        {!(d && n.texto === "Un dibujito") && !(fl && n.texto === "Un ramo del prado") && !(f.length && n.texto === "Un ramo para ti") && <p>{n.texto}</p>}
      </div>
      <footer>
        <span>{mio ? "Tú" : n.nombre ?? yo.otro}, {cuando(n.creado)}</span>
        {mio ? <button type="button" onClick={borrar} aria-label="Quitar esta nota"><Trash2 /></button> : !suya && <button type="button" onClick={reaccionar} aria-label="Reaccionar"><SmilePlus /></button>}
      </footer>
      {suya && (mio ? <span className="reaccion"><Reaccion id={suya} tam="2rem" /></span> : <button type="button" className="reaccion" onClick={reaccionar} aria-label="Cambiar tu reacción"><Reaccion id={suya} tam="2rem" /></button>)}
    </article>
  );
}
