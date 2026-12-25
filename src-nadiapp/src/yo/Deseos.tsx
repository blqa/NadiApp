/* NadiWish: lo que se les antoja a los dos. Usa la misma lista de siempre. */
import { useMemo, useRef, useState } from "react";
import { ClipboardPaste, ExternalLink, ImagePlus, Lock, Pencil, Plus, Search, Share2, Trash2, X } from "lucide-react";
import { agregar, ahora, cambiar, mio, NUESTRO, poner, quitar, useCol, type Con } from "@/nube";
import { useYo } from "@/nube/sesion";
import { Cabeza, Cargando } from "@/piezas/comunes";
import { Hoja, Seguro } from "@/piezas/Hoja";
import { FotoNube, Visor } from "@/piezas/Visor";
import { avisar, intentar } from "@/piezas/avisos";
import { fiesta } from "@/piezas/chispas";
import { nuevoId } from "@/util/azar";
import { achicar } from "@/util/imagen";
import { difDias, faltan, hoy0, mayus, miles } from "@/util/fechas";
import { toque } from "@/util/toque";
import { usePC } from "@/util/pc";
import { DibujoDeseo } from "./dibujosDeseo";
import "./deseos.css";

type Dueno = "p1" | "p2" | "both";
interface Deseo { owner: Dueno; title: string; occasion: string; category: string; price?: number | null; store?: string; url?: string; image?: string; priority: number; notes?: string; received?: boolean; createdAtMs?: number; foto?: string; mini?: string }
const COL = "artifacts/nadiwish/public/data/deseos";
const CATS: [string, string][] = [["moda", "Ropa"], ["belleza", "Belleza"], ["tech", "Tecnología"], ["hogar", "Para la casa"], ["experiencia", "Una salida"], ["arte", "Libros y arte"]];
const OCAS: [string, string][] = [["general", "Cuando sea"], ["navidad", "Navidad"], ["cumple", "Cumpleaños"], ["plan", "Plan de los dos"]];
const GANAS: [number, string][] = [[1, "Un caprichito"], [2, "Me encanta"], [3, "Es mi sueño"]];
const SECRETOS: [string, string][] = [["pensando", "Se lo quiero dar"], ["comprado", "Ya lo tengo"], ["envuelto", "Ya está envuelto"]];
const segura = (u?: string) => { try { const x = new URL((u ?? "").trim()); return /^https?:$/.test(x.protocol) ? x.href : ""; } catch { return ""; } };
const TIENDAS: Record<string, string> = { amazon: "Amazon", mercadolibre: "Mercado Libre", zara: "Zara", shein: "Shein", sephora: "Sephora", liverpool: "Liverpool", hm: "H&M", ikea: "IKEA", gandhi: "Gandhi", pullandbear: "Pull&Bear", bershka: "Bershka", nike: "Nike", adidas: "adidas", miniso: "Miniso", coppel: "Coppel", walmart: "Walmart", temu: "Temu", etsy: "Etsy" };
const tiendaDe = (u: string) => { try { const p = new URL(u).hostname.replace(/^www\d?\./, "").split("."); return p.map(x => TIENDAS[x]).find(Boolean) ?? mayus(p[p.length > 2 && p[p.length - 2].length <= 3 ? p.length - 3 : p.length - 2] ?? ""); } catch { return ""; } };

/** La siguiente fecha en que toca dar regalos */
function proxima(yo: string) {
  const h = hoy0(), en = (m: number, d: number) => { const x = new Date(h.getFullYear(), m, d); return x < h ? new Date(h.getFullYear() + 1, m, d) : x; };
  const l: [Date, string][] = [[en(0, 6), "Reyes"], [en(1, 14), "San Valentín"], [en(5, 11), "su aniversario"], [en(9, 15), yo === "Nadia" ? "tu cumpleaños" : "el cumpleaños de Nadia"], [en(11, 25), "Navidad"]];
  const [f, t] = l.sort((a, b) => +a[0] - +b[0])[0], n = difDias(h, f); return n === 0 ? `Hoy es ${t}.` : `${mayus(faltan(n))} para ${t}.`;
}

export default function Deseos({ partes }: { partes: string[] }) {
  const yo = useYo(), pc = usePC(), miP: Dueno = yo.esLuis ? "p2" : "p1", { valor, cargando } = useCol<Deseo>(COL), sec = useCol<{ e: string }>(`${mio()}/secretos`).valor;
  const [de, setDe] = useState<Dueno>(partes[0] === "suyos" ? (miP === "p1" ? "p2" : "p1") : miP), [oc, setOc] = useState(""), [q, setQ] = useState<string | null>(null), [ver, setVer] = useState<string | null>(null), [forma, setForma] = useState<{ d?: Con<Deseo> } | null>(null), ult = useRef<Con<Deseo> | undefined>(undefined), uf = useRef(forma); if (forma) uf.current = forma;
  const todos = valor ?? [], cuantos = (o: Dueno) => todos.filter(d => (d.owner || "p1") === o && !d.received).length, NOM: Record<Dueno, string> = { p1: "Nadia", p2: "Luis", both: "Los dos" };
  const l = useMemo(() => todos.filter(d => (d.owner || "p1") === de && (!oc || (d.occasion || "general") === oc) && (!q || `${d.title} ${d.store} ${d.notes}`.toLowerCase().includes(q.toLowerCase()))).sort((a, b) => (b.priority || 2) - (a.priority || 2) || (b.createdAtMs ?? 0) - (a.createdAtMs ?? 0)), [valor, de, oc, q]), pend = l.filter(d => !d.received), dados = l.filter(d => d.received), total = pend.reduce((n, d) => n + (Number(d.price) || 0), 0);
  const v = todos.find(d => d.id === ver); if (v) ult.current = v;
  const orden: Dueno[] = [miP, miP === "p1" ? "p2" : "p1", "both"], ocs = OCAS.filter(([k]) => todos.some(d => (d.owner || "p1") === de && (d.occasion || "general") === k));
  async function mandar() {
    const t = `Lista de deseos de ${NOM[de]}\n\n${pend.map(d => `- ${d.title}${d.price ? ` ($${miles(Number(d.price))})` : ""}${d.store ? `, ${d.store}` : ""}${segura(d.url) ? `\n  ${segura(d.url)}` : ""}`).join("\n")}`;
    try { if (navigator.share) await navigator.share({ title: "NadiWish", text: t }); else { await navigator.clipboard.writeText(t); avisar("Lista copiada"); } } catch { /* cambió de idea */ }
  }
  return (
    <main className="pagina deseos">
      <Cabeza casa="yo" derecha={<div style={{ display: "flex", alignItems: "center", gap: pc ? ".3rem" : undefined }}><button type="button" className="redondo" aria-label="Buscar" aria-pressed={q != null} onClick={() => setQ(q == null ? "" : null)}>{q == null ? <Search /> : <X />}</button>{pend.length > 0 && <button type="button" className="redondo" aria-label="Compartir la lista" onClick={mandar}><Share2 /></button>}{pc && <button type="button" className="boton chiquito" onClick={() => setForma({})}><Plus />{de === miP ? "Pedir un deseo" : "Agregar"}</button>}</div>} />
      <h1 className="titulo">Deseos</h1><p className="entrada" style={{ marginBottom: "1.1rem" }}>{proxima(yo.nombre)}</p>
      <div className="duenos" role="tablist" aria-label="De quién">{orden.map(o => <button key={o} type="button" role="tab" aria-selected={de === o} className={o} onClick={() => { setDe(o); setOc(""); toque(5); }}><b>{NOM[o]}</b><small>{cuantos(o) || "nada"}</small></button>)}</div>
      {q != null && <input className="caja" autoFocus value={q} onChange={e => setQ(e.target.value)} placeholder="Buscar un deseo o una tienda" aria-label="Buscar" style={{ marginBottom: "1rem" }} />}
      {ocs.length > 1 && <div className="fichas corre" style={{ marginBottom: "1.1rem" }}><button type="button" className="ficha" aria-pressed={!oc} onClick={() => setOc("")}>Todo</button>{ocs.map(([k, n]) => <button key={k} type="button" className="ficha" aria-pressed={oc === k} onClick={() => setOc(oc === k ? "" : k)}>{n}</button>)}</div>}
      {cargando ? <Cargando /> : pend.length ? <><div className="etiquetas">{pend.map(d => <Etiqueta key={d.id} d={d} secreto={de !== miP ? sec?.find(s => s.id === d.id)?.e : undefined} abrir={() => setVer(d.id)} />)}</div>{total > 0 && <p className="tenue centro" style={{ marginTop: "1.2rem" }}>Todo junto son como ${miles(Math.round(total))}.</p>}</>
        : <div className="vacio"><svg className="dibujo" viewBox="0 0 120 100" aria-hidden="true"><path d="M22 46H98V88C98 92 95 95 91 95H29C25 95 22 92 22 88Z" fill="#8e78d9" /><path d="M14 32H106V48H14Z" fill="#a892ea" /><path d="M53 32H67V95H53Z" fill="#ffc555" /><path d="M60 32C44 34 30 27 33 17C36 8 52 11 60 32ZM60 32C76 34 90 27 87 17C84 8 68 11 60 32Z" fill="none" stroke="#ffc555" strokeWidth="7" strokeLinejoin="round" /></svg><p>{q || oc ? "No hay nada con eso." : de === miP ? "Aquí van las cosas que se te antojan, con su enlace y tu talla. Así nunca te regalan un suéter que no querías." : de === "both" ? "Lo que quieren tener o hacer juntos." : `${NOM[de]} todavía no ha puesto nada.`}</p></div>}
      <button type="button" className="boton ancho pedir" onClick={() => setForma({})}><Plus />{de === miP ? "Pedir un deseo" : de === "both" ? "Agregar algo de los dos" : `Apuntar algo para ${NOM[de]}`}</button>
      {dados.length > 0 && <section className="seccion"><h2>Ya cumplidos</h2><div className="cumplidos">{dados.map(d => <button key={d.id} type="button" onClick={() => setVer(d.id)}><Imagen d={d} /><span>{d.title}</span></button>)}</div></section>}
      <Hoja abierta={!!v} cerrar={() => setVer(null)} clase="ancha" titulo={ult.current?.title ?? ""}>{ult.current && <Ver key={ult.current.id} d={v ?? ult.current} mio={(ult.current.owner || "p1") === miP} e={sec?.find(s => s.id === ult.current!.id)?.e} editar={() => { const d = ult.current; setVer(null); setTimeout(() => setForma({ d }), 380); }} cerrar={() => setVer(null)} />}</Hoja>
      <Hoja abierta={!!forma} cerrar={() => setForma(null)} clase="ancha" titulo={uf.current?.d ? "Cambiar el deseo" : "Un deseo nuevo"}><Forma key={uf.current?.d?.id ?? "n"} d={uf.current?.d} de={de} listo={() => setForma(null)} /></Hoja>
    </main>
  );
}
const Imagen = ({ d, grande }: { d: Deseo; grande?: boolean }) => { const u = segura(d.image); return d.mini || u ? (grande && d.foto ? <FotoNube f={{ id: d.foto, mini: d.mini }} ya /> : <img src={d.mini || u} alt="" loading="lazy" onError={e => e.currentTarget.classList.add("rota")} />) : <DibujoDeseo c={d.category} t={d.title} />; };

function Etiqueta({ d, secreto, abrir }: { d: Con<Deseo>; secreto?: string; abrir: () => void }) {
  return (
    <button type="button" className={`etiqueta ${d.category || "moda"} ${d.priority === 3 ? "grande" : ""}`} onClick={abrir}>
      <i className="cordon" aria-hidden="true" /><span className="cuerpo-e"><span className="img-e"><Imagen d={d} /></span><span className="txt-e"><strong>{d.title}</strong><small>{[d.price ? `$${miles(Number(d.price))}` : "", d.store].filter(Boolean).join(", ") || GANAS.find(g => g[0] === (d.priority || 2))?.[1]}</small></span></span>
      {secreto && <em><Lock />{SECRETOS.find(s => s[0] === secreto)?.[1]}</em>}
    </button>
  );
}

function Ver({ d, mio: esMio, e, editar, cerrar }: { d: Con<Deseo>; mio: boolean; e?: string; editar: () => void; cerrar: () => void }) {
  const yo = useYo(), u = segura(d.url), [seg, setSeg] = useState(false), [foto, setFoto] = useState(false), hay = !!d.mini || !!segura(d.image);
  const listo = () => { toque([10, 40, 16]); intentar(cambiar(`${COL}/${d.id}`, { received: !d.received, updatedAt: ahora() }), d.received ? "Vuelve a la lista" : undefined); if (!d.received) { fiesta(6); avisar("Deseo cumplido"); cerrar(); } };
  const guarda = (k: string) => { toque(8); intentar(e === k ? quitar(`${mio()}/secretos/${d.id}`) : poner(`${mio()}/secretos/${d.id}`, { e: k, t: Date.now() })); };
  return (
    <div className="ver-deseo">
      <button type="button" className={`foto-d ${d.category || "moda"}`} disabled={!hay} onClick={() => setFoto(true)} aria-label="Ver la foto"><Imagen d={d} grande /></button>
      <p className="precio-d">{d.price ? <b>${miles(Number(d.price))}</b> : null}<span>{d.store}</span></p>
      {d.notes && <p className="notas-d">{d.notes}</p>}
      <p className="tenue">{GANAS.find(g => g[0] === (d.priority || 2))?.[1]}, {({ navidad: "para Navidad", cumple: "para un cumpleaños", plan: "un plan de los dos" } as Record<string, string>)[d.occasion] ?? "para cuando sea"}</p>
      {u && <a className="boton ancho" href={u} target="_blank" rel="noopener noreferrer"><ExternalLink />Verlo en la tienda</a>}
      {!esMio && d.owner !== "both" && !d.received && <section className="secreto"><h3><Lock />Solo para ti</h3><p>{yo.otro} no puede ver lo que marques aquí.</p><div className="fichas">{SECRETOS.map(([k, n]) => <button key={k} type="button" className="ficha" aria-pressed={e === k} onClick={() => guarda(k)}>{n}</button>)}</div></section>}
      <button type="button" className={`boton ancho ${u ? "suave" : ""}`} onClick={listo}>{d.received ? "Todavía no se cumple" : "Ya se cumplió"}</button>
      <div className="dos"><button type="button" className="boton suave" onClick={editar}><Pencil />Cambiar</button><button type="button" className="boton peligro" onClick={() => setSeg(true)}><Trash2 />Quitar</button></div>
      <Seguro abierta={seg} cerrar={() => setSeg(false)} titulo="¿Quitar este deseo?" texto="Se borra de la lista de los dos." si="Sí, quitarlo" hacer={() => { intentar(quitar(`${COL}/${d.id}`), "Deseo quitado"); if (d.foto) quitar(`${NUESTRO}/fotos/${d.foto}`).catch(() => {}); cerrar(); }} />
      {foto && <Visor fotos={[{ id: d.foto, mini: d.mini, url: d.foto ? undefined : segura(d.image) }]} desde={0} cerrar={() => setFoto(false)} pie={d.title} />}
    </div>
  );
}

function Forma({ d, de, listo }: { d?: Con<Deseo>; de: Dueno; listo: () => void }) {
  const yo = useYo(), ent = useRef<HTMLInputElement>(null), [f, setF] = useState({ owner: d?.owner ?? de, title: d?.title ?? "", occasion: d?.occasion ?? "general", category: d?.category ?? "moda", price: d?.price ? String(d.price) : "", store: d?.store ?? "", url: d?.url ?? "", priority: d?.priority ?? 2, notes: d?.notes ?? "", image: d?.image ?? "" }), [foto, setFoto] = useState<{ mini: string; grande?: string } | null>(d?.mini ? { mini: d.mini } : null), [va, setVa] = useState("");
  const p = (x: Partial<typeof f>) => setF({ ...f, ...x }), enlace = (url: string) => p({ url, store: f.store || (segura(url) ? tiendaDe(segura(url)) : "") });
  const pegar = async () => { try { const t = await navigator.clipboard.readText(), m = t.match(/https?:\/\/\S+/); if (m) enlace(m[0]); else avisar("No hay un enlace copiado"); } catch { avisar("Pégalo en el cuadro"); } };
  async function meter(a?: File) { if (!a) return; setVa("Acomodando la foto…"); try { const { grande, mini } = await achicar(a, 420_000); setFoto({ grande, mini }); } catch { avisar("Esa foto no se pudo abrir"); } setVa(""); if (ent.current) ent.current.value = ""; }
  async function guardar() {
    if (!f.title.trim()) return avisar("¿Qué es lo que quieres?"); if (f.url.trim() && !segura(f.url)) return avisar("Ese enlace no se ve bien. Cópialo otra vez."); setVa("Guardando…"); let bien = false, id = d?.foto;
    await intentar((async () => {
      if (foto?.grande) { const n = nuevoId(); await poner(`${NUESTRO}/fotos/${n}`, { d: foto.grande, r: "deseo" }); if (id) quitar(`${NUESTRO}/fotos/${id}`).catch(() => {}); id = n; }
      const x = { ...f, title: f.title.trim().slice(0, 120), price: Number(f.price.replace(/[^\d.]/g, "")) || null, store: f.store.trim(), url: segura(f.url), notes: f.notes.trim(), image: foto ? "" : f.image, ...(foto ? { foto: id ?? "", mini: foto.mini } : { foto: "", mini: "" }) };
      if (d) await cambiar(`${COL}/${d.id}`, { ...x, updatedAt: ahora() }); else await agregar(COL, { ...x, received: false, createdAtMs: Date.now(), createdAt: ahora() }); bien = true;
    })()); setVa(""); if (bien) { avisar(d ? "Deseo cambiado" : "Deseo pedido"); listo(); }
  }
  const Chips = ({ l, v, c, n }: { l: [string | number, string][]; v: string | number; c: (k: any) => void; n: string }) => <div className="fichas" role="radiogroup" aria-label={n}>{l.map(([k, t]) => <button key={k} type="button" role="radio" className="ficha" aria-checked={v === k} onClick={() => { c(k); toque(4); }}>{t}</button>)}</div>;
  return (
    <div className="forma-deseo">
      <label className="campo"><span>¿Qué se te antoja?</span><input className="caja" value={f.title} onChange={e => p({ title: e.target.value })} maxLength={120} placeholder="Un suéter calientito, unos audífonos…" /></label>
      <div className="campo"><span>Enlace de la tienda</span><div className="con-boton"><input className="caja" type="url" inputMode="url" value={f.url} onChange={e => enlace(e.target.value)} placeholder="Opcional" aria-label="Enlace" /><button type="button" className="boton suave" onClick={pegar} aria-label="Pegar el enlace que copiaste"><ClipboardPaste /></button></div></div>
      <div className="dos"><label className="campo"><span>Precio</span><input className="caja" inputMode="decimal" value={f.price} onChange={e => p({ price: e.target.value })} placeholder="$ más o menos" /></label><label className="campo"><span>Tienda</span><input className="caja" value={f.store} onChange={e => p({ store: e.target.value })} maxLength={60} placeholder="Opcional" /></label></div>
      <label className="campo"><span>Talla, color, detalles</span><textarea className="caja" style={{ minHeight: "4.4rem" }} value={f.notes} onChange={e => p({ notes: e.target.value })} maxLength={300} placeholder="Todo lo que ayude a atinarle" /></label>
      <div className="campo"><span>¿Qué tanto lo quieres?</span><Chips n="Ganas" l={GANAS} v={f.priority} c={priority => p({ priority })} /></div>
      <div className="campo"><span>¿Para quién?</span><Chips n="Para quién" l={[["p1", "Nadia"], ["p2", "Luis"], ["both", "Los dos"]]} v={f.owner} c={owner => p({ owner })} /></div>
      <div className="campo"><span>¿Qué es?</span><div className="cats" role="radiogroup" aria-label="Categoría">{CATS.map(([k, n]) => <button key={k} type="button" role="radio" aria-checked={f.category === k} className={k} onClick={() => { p({ category: k }); toque(4); }}><DibujoDeseo c={k} /><span>{n}</span></button>)}</div></div>
      <div className="campo"><span>¿Para cuándo?</span><Chips n="Ocasión" l={OCAS} v={f.occasion} c={occasion => p({ occasion })} /></div>
      <div className="campo"><span>Foto</span>{foto || segura(f.image) ? <div className="foto-elegida"><img src={foto?.mini || segura(f.image)} alt="" /><button type="button" className="boton suave chiquito" onClick={() => { setFoto(null); p({ image: "" }); }}>Quitar la foto</button></div> : <button type="button" className="boton linea ancho" onClick={() => ent.current?.click()}><ImagePlus />Poner una foto o captura</button>}<input ref={ent} type="file" accept="image/*" hidden onChange={e => meter(e.target.files?.[0])} /></div>
      <button type="button" className="boton ancho" disabled={!!va} onClick={guardar}>{va || (d ? "Guardar" : f.owner === (yo.esLuis ? "p2" : "p1") ? "Pedir el deseo" : "Agregar")}</button>
    </div>
  );
}
