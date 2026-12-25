/* Nuestra repisa: las fotos colgadas y, abajo, cada cosa en su lugar */
import { useMemo, useRef, type ReactNode } from "react";
import { Plus } from "lucide-react";
import { datos, foto, fotosDe } from "@/contenido";
import { NUESTRO, useCol, useDoc } from "@/nube";
import { useYo } from "@/nube/sesion";
import { ir } from "@/ruta";
import { linea, type Recuerdo } from "@/hoy/doradas";
import { leidas, sePuedeAbrir, useCartas } from "@/corazon/novedades";
import { diasJuntos, miles } from "@/util/fechas";
import { semilla } from "@/util/azar";
import { usePC } from "@/util/pc";
import { Flechas } from "@/piezas/corre";
import { Boletos, Calendario, Frasco, Libros, Luna, Mapita, Regalo, Sobres, Tele, Tocadiscos } from "./objetos";
import type { Vale } from "./Vales";
import "./nosotros.css";

export default function Nosotros() {
  const yo = useYo(), recs = useCol<Recuerdo>(`${NUESTRO}/recuerdos`).valor, cartas = useCartas().valor, vales = useCol<Vale>(`${NUESTRO}/vales`).valor, sue = useDoc<any>("compartido/suenos").valor;
  const puntos = useMemo(() => linea(recs ?? []), [recs]), total = diasJuntos().total, l = leidas(), hoy = new Date();
  const colgadas = useMemo(() => puntos.filter(p => p.rec?.minis?.length || fotosDe(p.hito ?? {}).length).reverse().slice(0, 12), [puntos]);
  const nuevas = cartas?.filter(c => c.de !== yo.nombre && sePuedeAbrir(c) && !l.includes(c.id)).length ?? 0;
  const suenos = [...datos().suenos.map(s => s.texto), ...(sue?.extra ?? [])], hechos = suenos.filter(s => sue?.marcas?.[s] ?? datos().suenos.find(x => x.texto === s)?.hecho).length;
  const mios = vales?.filter(v => v.para === yo.nombre && !v.usado).length ?? 0;
  const ano = hoy.getMonth() >= 10 ? hoy.getFullYear() : hoy.getFullYear() - 1;

  const porRepisa = usePC() ? 5 : 2, cosas = [
    <Cosa key="cartas" a="cartas" n="Cartas" d={nuevas ? `${nuevas} sin abrir` : "Para leer y escribir"} nuevo={nuevas > 0}><Sobres /></Cosa>,
    <Cosa key="biblioteca" a="biblioteca" n="Biblioteca" d="Libros y cuentos"><Libros /></Cosa>,
    <Cosa key="razones" a="razones" n="Razones" d="Saca un papelito"><Frasco /></Cosa>,
    <Cosa key="canciones" a="canciones" n="Canciones" d="Nuestra playlist"><Tocadiscos /></Cosa>,
    <Cosa key="mapa" a="mapa" n="Mapa" d="Donde hemos estado"><Mapita /></Cosa>,
    <Cosa key="suenos" a="suenos" n="Sueños" d={`${hechos} de ${suenos.length} cumplidos`}><Luna /></Cosa>,
    <Cosa key="vales" a="vales" n="Vales" d={mios ? `Tienes ${mios} por usar` : "Para regalar favores"}><Boletos /></Cosa>,
    <Cosa key="numeros" a="numeros" n="Números" d={`${miles(total)} días y contando`}><Calendario n={total} /></Cosa>,
    <Cosa key="resumen" a={`resumen/${ano}`} n={`Su ${ano}`} d="El año en un minuto"><Tele ano={ano} /></Cosa>,
    <Cosa key="codigo" a="codigo" n="Regalos" d="Lo que Luis te hizo"><Regalo /></Cosa>,
  ];

  return (
    <main className="pagina nosotros-tab">
      <h1 className="titulo">Nosotros</h1>
      <Tendedero>
        {colgadas.map((p, i) => (
          <button key={p.clave} type="button" className="colgada" style={{ ["--g" as any]: `${(semilla(i + 5) - .5) * 5}deg` }} onClick={() => ir("historia/" + p.clave)}>
            <i className="pinza" /><img src={p.rec?.minis?.[0] ?? foto(fotosDe(p.hito!)[0])} alt="" loading="lazy" onError={e => { (e.currentTarget.parentElement as HTMLElement).classList.add("sin"); }} /><span>{p.titulo}</span>
          </button>
        ))}
        <button type="button" className="colgada nueva" onClick={() => ir("historia/nuevo")}><i className="pinza" /><b><Plus /></b><span>Colgar otra</span></button>
      </Tendedero>
      <button type="button" className="a-historia" onClick={() => ir("historia")}><strong>Nuestra historia</strong><span>{puntos.length} momentos, desde el primer “hola”</span></button>

      <div className="repisas">{Array.from({ length: Math.ceil(cosas.length / porRepisa) }, (_, i) => <Repisa key={i}>{cosas.slice(i * porRepisa, (i + 1) * porRepisa)}</Repisa>)}</div>
    </main>
  );
}

/** Las fotos cuelgan de un hilo y se columpian al deslizar */
function Tendedero({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null), x = useRef(0), t = useRef(0);
  return (
    <div className="marco-tendedero"><div ref={ref} className="tendedero" onScroll={() => {
      const e = ref.current!, d = e.scrollLeft - x.current; x.current = e.scrollLeft;
      e.style.setProperty("--v", `${Math.max(-11, Math.min(11, d * .5))}deg`); clearTimeout(t.current); t.current = window.setTimeout(() => e.style.setProperty("--v", "0deg"), 70);
    }}><div>{children}</div></div><Flechas de={ref} /></div>
  );
}
const Repisa = ({ children }: { children: ReactNode }) => <div className="repisa">{children}</div>;
const Cosa = ({ a, n, d, children, nuevo }: { a: string; n: string; d: string; children: ReactNode; nuevo?: boolean }) => (
  <button type="button" onClick={() => ir(a)}><span className="objeto">{children}{nuevo && <em aria-hidden="true" />}</span><strong>{n}</strong><small>{d}</small></button>
);
