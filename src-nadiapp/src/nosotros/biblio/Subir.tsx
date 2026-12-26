/* Subir un libro o un cuento: con un archivo o escribiéndolo ahí mismo */
import { useEffect, useRef, useState } from "react";
import { BookPlus, FileUp, ImagePlus, Pencil, Plus, RotateCcw, Trash2, X } from "lucide-react";
import type { Con } from "@/nube";
import { useYo } from "@/nube/sesion";
import { Hoja, Seguro } from "@/piezas/Hoja";
import { avisar, intentar } from "@/piezas/avisos";
import { fiesta } from "@/piezas/chispas";
import { achicar } from "@/util/imagen";
import { idDia, masDias, miles } from "@/util/fechas";
import { alguno } from "@/util/azar";
import { toque } from "@/util/toque";
import { capitulos, guardarTomo, minutos, quitarTomo, traerTexto, type Tomo, type Voz } from "./datos";
import { ACEPTA, leerArchivo, NoSePudo } from "./leerArchivo";
import { DibujoCuento, Motivo, MOTIVOS, nombreMotivo, Portada, TINTAS } from "./Portada";
import { contarle } from "@/avisos/cartero";

type Tipo = Tomo["tipo"];
const LARGO = 60_000; // más que esto no se edita a mano: el cuadro se pone lento en el teléfono
const BORRADOR = (t: Tipo) => `nadiapp-borrador-${t}`;
const leerB = (t: Tipo) => { try { return JSON.parse(localStorage.getItem(BORRADOR(t)) ?? "null") as { titulo: string; texto: string } | null; } catch { return null; } };

export function Subir({ que, cerrar, x, voz, listo }: { que: Tipo | null; cerrar: () => void; x?: Con<Tomo>; voz?: Voz; listo: (id: string) => void }) {
  const n = que === "cuento" ? "cuento" : "libro";
  return <Hoja abierta={!!que} cerrar={cerrar} clase="ancha subir-tomo" titulo={x ? `Cambiar el ${n}` : `Subir un ${n}`}>{que && <Forma key={x?.id ?? que} tipo={que} x={x} voz={voz} cerrar={cerrar} listo={listo} />}</Hoja>;
}
function Forma({ tipo, x, voz, cerrar, listo }: { tipo: Tipo; x?: Con<Tomo>; voz?: Voz; cerrar: () => void; listo: (id: string) => void }) {
  const yo = useYo(), cuento = tipo === "cuento", b = x ? null : leerB(tipo), archivo = useRef<HTMLInputElement>(null), foto = useRef<HTMLInputElement>(null), area = useRef<HTMLTextAreaElement>(null), guardado = useRef(false);
  const [f, setF] = useState(() => { const [color, tinta] = x ? [x.color, x.tinta] : alguno(TINTAS); return { titulo: x?.titulo ?? b?.titulo ?? "", autor: x?.autor ?? yo.nombre, resumen: x?.resumen ?? "", color, tinta, motivo: x?.motivo ?? (cuento ? "luna" : alguno(MOTIVOS)), mini: x?.mini ?? "", abre: x?.abre ?? "" }; });
  const [texto, setTexto] = useState<string | null>(b?.texto || null), [toco, setToco] = useState(!!b?.texto), [va, setVa] = useState(""), [seguro, setSeguro] = useState(false), [fecha, setFecha] = useState(!!f.abre), p = (y: Partial<typeof f>) => setF(v => ({ ...v, ...y }));
  useEffect(() => { if (x) { setVa("Abriendo…"); traerTexto(x).then(setTexto, () => avisar("El texto no cargó. Puedes cambiar lo demás")).finally(() => setVa("")); } }, []); // eslint-disable-line
  /* Lo que se escribe a mano se queda en este teléfono hasta que se guarda */
  useEffect(() => { if (x || texto == null || texto.length > LARGO) return; const t = setTimeout(() => { if (guardado.current) return; try { localStorage.setItem(BORRADOR(tipo), JSON.stringify({ titulo: f.titulo, texto })); } catch { /* nada */ } }, 500); return () => clearTimeout(t); }, [texto, f.titulo]); // eslint-disable-line

  async function abrir(a?: File) {
    if (!a) return; setVa("Abriendo el archivo…");
    try {
      const r = await leerArchivo(a, setVa); setTexto(r.texto); setToco(true); let mini = f.mini;
      if (r.portada) try { mini = (await achicar(r.portada, 300_000)).mini; } catch { /* sin portada */ }
      p({ titulo: (r.titulo || f.titulo).slice(0, 120), autor: (r.autor?.trim() || f.autor).slice(0, 80), mini }); toque([10, 40, 14]);
    } catch (e) { console.error(e); avisar(e instanceof NoSePudo ? e.message : "Ese archivo no se pudo leer. Prueba con otro", undefined, "error"); }
    setVa(""); if (archivo.current) archivo.current.value = "";
  }
  async function ponerFoto(a?: File) { if (!a) return; try { p({ mini: (await achicar(a, 300_000)).mini }); } catch { avisar("Esa foto no se pudo abrir"); } if (foto.current) foto.current.value = ""; }
  function capitulo() {
    const e = area.current, t = texto ?? "", i = e?.selectionStart ?? t.length, antes = t.slice(0, i).trimEnd(), n = capitulos(t) + 1, mete = `${antes ? "\n\n" : ""}# Capítulo ${n}\n\n`;
    const nuevo = antes + mete + t.slice(i).trimStart(); setTexto(nuevo); setToco(true); requestAnimationFrame(() => { e?.focus(); e?.setSelectionRange(antes.length + mete.length, antes.length + mete.length); });
  }
  async function guardar() {
    if (!f.titulo.trim()) return avisar("Ponle título"); if (!x && !(texto ?? "").trim()) return avisar(cuento ? "Falta el cuento" : "Falta el libro");
    if (toco && !(texto ?? "").trim()) return avisar("Se quedó sin texto"); if (!navigator.onLine) return avisar("Sin internet no se puede subir. Lo que escribiste aquí se queda", undefined, "error");
    setVa("Guardando…");
    const id = await intentar(guardarTomo({ tipo, titulo: f.titulo.trim().slice(0, 120), autor: f.autor.trim().slice(0, 80) || yo.nombre, resumen: f.resumen.trim().slice(0, 300), color: f.color, tinta: f.tinta, motivo: f.motivo, mini: f.mini, abre: fecha ? f.abre : "", por: x?.por ?? yo.nombre, creado: x?.creado ?? Date.now() }, toco ? texto!.trim() : null, x, setVa));
    setVa(""); if (!id) return; guardado.current = true; try { localStorage.removeItem(BORRADOR(tipo)); } catch { /* nada */ }
    if (!x) { contarle(tipo, fecha && f.abre ? { abre: f.abre } : undefined); fiesta(5); } avisar(x ? "Guardado" : cuento ? `Listo, ya está con los cuentos de los dos` : "Listo, ya está en el estante de los dos", undefined, "listo"); cerrar(); listo(id);
  }
  const entradas = <><input ref={archivo} type="file" accept={ACEPTA} hidden onChange={e => abrir(e.target.files?.[0])} /><input ref={foto} type="file" accept="image/*" hidden onChange={e => ponerFoto(e.target.files?.[0])} /></>;

  if (texto == null && !x) return (
    <div className="como-subir">{entradas}
      <button type="button" disabled={!!va} onClick={() => archivo.current?.click()}><FileUp /><span><b>{va || "Subir un archivo"}</b><small>PDF, Word, EPUB o texto</small></span></button>
      <button type="button" disabled={!!va} onClick={() => setTexto("")}><Pencil /><span><b>Escribirlo aquí</b><small>{cuento ? "O pegarlo de donde lo tengas" : "Por capítulos, o pegarlo completo"}</small></span></button>
    </div>
  );
  const caps = texto ? capitulos(texto) : 0, pal = texto ? texto.split(/\s+/).filter(Boolean).length : 0, larguisimo = (texto?.length ?? 0) > LARGO;
  return (
    <div className="forma-tomo">{entradas}
      <div className="su-portada">
        <div className={cuento ? "previa cuadro" : "previa"}>{cuento ? <DibujoCuento color={f.color} tinta={f.tinta} motivo={f.motivo} mini={f.mini} /> : <Portada t={f.titulo || "Sin título"} autor={f.autor} color={f.color} tinta={f.tinta} motivo={f.motivo} mini={f.mini} />}</div>
        <div className="colores-p" role="radiogroup" aria-label="Color">{TINTAS.map(([c, t]) => <button key={c} type="button" role="radio" aria-checked={f.color === c && !f.mini} aria-label={`Color ${c}`} style={{ background: c }} onClick={() => p({ color: c, tinta: t, mini: "" })} />)}</div>
        <div className="motivos" role="radiogroup" aria-label="Dibujo">{MOTIVOS.map(m => <button key={m} type="button" role="radio" aria-checked={f.motivo === m && !f.mini} aria-label={nombreMotivo(m)} onClick={() => p({ motivo: m, mini: "" })}><Motivo id={m} /></button>)}</div>
        {f.mini ? <button type="button" className="boton suave chiquito" onClick={() => p({ mini: "" })}><X />Quitar la foto</button> : <button type="button" className="boton suave chiquito" onClick={() => foto.current?.click()}><ImagePlus />Usar una foto</button>}
      </div>
      <div>
        <label className="campo"><span>Título</span><input className="caja" value={f.titulo} onChange={e => p({ titulo: e.target.value })} maxLength={120} placeholder={cuento ? "El conejo que no podía dormir" : "Cómo se llama el libro"} /></label>
        <label className="campo"><span>{cuento ? "¿Quién lo escribió?" : "Autor"}</span><input className="caja" value={f.autor} onChange={e => p({ autor: e.target.value })} maxLength={80} /></label>
        <label className="campo"><span>¿De qué trata?</span><input className="caja" value={f.resumen} onChange={e => p({ resumen: e.target.value })} maxLength={300} placeholder="Opcional" /></label>
        <div className="campo"><span>{cuento ? "El cuento" : "El texto"}</span>
          {va === "Abriendo…" ? <p className="tenue">Abriendo…</p> : larguisimo ? <p className="ya-leido"><BookPlus /><span><b>{miles(pal)} palabras</b><small>{caps ? `${caps} ${caps === 1 ? "capítulo" : "capítulos"}, ` : ""}{minutos(pal)} de lectura</small></span></p>
            : <><textarea ref={area} className="caja carta" value={texto ?? ""} onChange={e => { setTexto(e.target.value); setToco(true); }} placeholder={cuento ? "Había una vez…" : "Escribe o pega aquí"} /><small>{pal > 0 ? `${miles(pal)} palabras, ${minutos(pal)} de lectura.` : ""} {cuento ? "" : "Un renglón que empieza con # es el título de un capítulo."}</small></>}
          <div className="acciones-t">{!cuento && !larguisimo && <button type="button" className="boton suave chiquito" onClick={capitulo}><Plus />Capítulo</button>}<button type="button" className="boton suave chiquito" disabled={!!va} onClick={() => archivo.current?.click()}><FileUp />{(texto ?? "").trim() ? "Cambiarlo por un archivo" : "Subir un archivo"}</button>{!x && (texto ?? "").trim() && <button type="button" className="boton suave chiquito" onClick={() => { const antes = { texto, titulo: f.titulo, mini: f.mini }; setTexto(null); p({ titulo: "", mini: "" }); try { localStorage.removeItem(BORRADOR(tipo)); } catch { /* nada */ } avisar("Empezamos de cero", { texto: "Deshacer", hacer: () => { setTexto(antes.texto); p({ titulo: antes.titulo, mini: antes.mini }); } }); }}><RotateCcw />Empezar de cero</button>}</div>
        </div>
        {!cuento && <div className="campo"><span>¿Cuándo se puede abrir?</span><div className="fichas"><button type="button" className="ficha" aria-pressed={!fecha} onClick={() => setFecha(false)}>Desde ya</button><button type="button" className="ficha" aria-pressed={fecha} onClick={() => { setFecha(true); if (!f.abre) p({ abre: idDia(masDias(new Date(), 30)) }); }}>Hasta una fecha</button></div>{fecha && <input className="caja" type="date" value={f.abre} min={idDia(masDias(new Date(), 1))} onChange={e => p({ abre: e.target.value })} aria-label="Se abre el" />}</div>}
        <button type="button" className="boton ancho" disabled={!!va} onClick={guardar}>{va || (x ? "Guardar" : cuento ? "Subir el cuento" : "Ponerlo en el estante")}</button>
        {x && <button type="button" className="boton peligro ancho" style={{ marginTop: ".6rem" }} onClick={() => setSeguro(true)}><Trash2 />Quitar {cuento ? "el cuento" : "el libro"}</button>}
      </div>
      {x && <Seguro abierta={seguro} cerrar={() => setSeguro(false)} titulo={`¿Quitar “${x.titulo}”?`} texto="Se borra para los dos y no se puede recuperar." si="Sí, quitarlo" hacer={() => { intentar(quitarTomo(x, voz).then(() => true), "Ya no está").then(r => { if (r) cerrar(); }); }} />}
    </div>
  );
}
