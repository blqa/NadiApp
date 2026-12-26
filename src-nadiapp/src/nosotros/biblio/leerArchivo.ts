/* Saca el texto de un libro que se sube: PDF, Word (.docx), EPUB o texto.
   Todo pasa dentro del teléfono; el archivo no se manda a ningún lado.
   Lo que sale es texto normal: un renglón que empieza con "# " es el título de un capítulo. */
export interface Leido { titulo?: string; autor?: string; texto: string; portada?: Blob }
export class NoSePudo extends Error {}
export const ACEPTA = ".pdf,.epub,.docx,.txt,.md,application/pdf,application/epub+zip,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain,text/markdown";
const TOPE = 1_600_000; // letras: como mil páginas

export async function leerArchivo(a: File, avance: (t: string) => void): Promise<Leido> {
  const ext = /\.(\w+)$/.exec(a.name)?.[1]?.toLowerCase() ?? "", b = new Uint8Array(await a.arrayBuffer());
  const zip = b[0] === 0x50 && b[1] === 0x4b, pdf = b[0] === 0x25 && b[1] === 0x50;
  if (!zip && !pdf && /^(doc|rtf|mobi|azw3?|pages|odt)$/.test(ext)) throw new NoSePudo(`Los .${ext} no los puedo leer. Guárdalo como PDF, Word nuevo (.docx) o EPUB y súbelo otra vez.`);
  const r = pdf ? await dePDF(b, avance) : zip ? await deZip(b) : deTexto(b);
  r.texto = limpio(r.texto); r.titulo = (r.titulo ?? "").trim() || a.name.replace(/\.\w+$/, "").replace(/[_-]+/g, " ").trim();
  if (r.texto.length < 20) throw new NoSePudo(pdf ? "Ese PDF son puras fotos de las hojas y no trae letras. Prueba con otro archivo." : "Ese archivo viene vacío.");
  if (r.texto.length > TOPE) throw new NoSePudo("Ese libro es larguísimo y no cabe. Pártelo en dos tomos.");
  return r;
}
const limpio = (t: string) => t.replace(/\r\n?/g, "\n").replace(/[\u00ad\u200b\ufeff\u0000]/g, "").replace(/[ \t\u00a0]+/g, " ").replace(/ *\n */g, "\n").replace(/\n{3,}/g, "\n\n").trim();
const CAP = /^(cap[ií]tulo|pr[oó]logo|ep[ií]logo|introducci[oó]n|prefacio|parte|primera parte|segunda parte|tercera parte|agradecimientos|dedicatoria)\b[^.!?]{0,60}$/i;
const esCap = (t: string) => t.length < 80 && (CAP.test(t) || /^[IVXLC]{1,6}\.?$/.test(t));

/* ---------- Texto suelto ---------- */
function deTexto(b: Uint8Array): Leido {
  let t = new TextDecoder("utf-8").decode(b); if (t.includes("\ufffd")) t = new TextDecoder("windows-1252").decode(b);
  t = t.replace(/\r\n?/g, "\n"); const l = t.split("\n"), llenos = l.filter(x => x.trim()), largos = llenos.filter(x => x.length > 55 && x.length < 95).length;
  // algunos .txt cortan cada renglón a la misma medida: se vuelven a juntar
  if (largos > llenos.length * .6 && llenos.length > 12) t = t.split(/\n\s*\n/).map(p => p.replace(/-\n(?=[a-záéíóúñ])/g, "").replace(/\n/g, " ")).join("\n\n");
  else if (!/\n\s*\n/.test(t)) t = t.replace(/\n/g, "\n\n");
  t = t.replace(/^#{1,6}\s+/gm, "# ").replace(/\*\*(.+?)\*\*/g, "$1");
  return { texto: t.split("\n").map(x => (!x.startsWith("# ") && esCap(x.trim()) ? "\n# " + x.trim() + "\n" : x)).join("\n") };
}

/* ---------- Word y EPUB (los dos son un zip) ---------- */
async function deZip(b: Uint8Array): Promise<Leido> {
  const { unzipSync, strFromU8 } = await import("fflate"); let z: Record<string, Uint8Array>;
  try { z = unzipSync(b, { filter: f => f.originalSize < 40e6 && /\.(xml|x?html?|opf|jpe?g|png|webp)$/i.test(f.name) }); } catch { throw new NoSePudo("Ese archivo está dañado o tiene candado."); }
  const de = (n: string) => (z[n] ? strFromU8(z[n]) : ""), xml = (t: string, tipo: DOMParserSupportedType = "application/xml") => new DOMParser().parseFromString(t, tipo);
  if (z["word/document.xml"]) return deWord(xml(de("word/document.xml")), xml(de("docProps/core.xml") || "<a/>"));
  if (z["META-INF/container.xml"]) {
    const opf = xml(de("META-INF/container.xml")).querySelector("rootfile")?.getAttribute("full-path") ?? "", d = xml(de(opf)), base = opf.includes("/") ? opf.slice(0, opf.lastIndexOf("/") + 1) : "";
    const q = (n: string) => d.getElementsByTagNameNS("*", n), items = new Map([...q("item")].map(i => [i.getAttribute("id")!, i])), junta = (h: string) => { const r: string[] = []; for (const x of (base + decodeURIComponent(h.split("#")[0])).split("/")) x === ".." ? r.pop() : x !== "." && r.push(x); return r.join("/"); };
    const hojas = [...q("itemref")].map(i => items.get(i.getAttribute("idref")!)).filter(i => i && /html/.test(i.getAttribute("media-type") ?? "")).map(i => {
      const t = de(junta(i!.getAttribute("href")!)); let h = xml(t, "application/xhtml+xml"); if (h.querySelector("parsererror")) h = xml(t, "text/html"); return aTexto(h.body ?? h.documentElement);
    });
    const cv = [...q("meta")].find(m => m.getAttribute("name") === "cover")?.getAttribute("content"), ci = [...items.values()].find(i => /cover-image/.test(i.getAttribute("properties") ?? "")) ?? (cv ? items.get(cv) : undefined), img = ci && z[junta(ci.getAttribute("href")!)];
    return { titulo: q("title")[0]?.textContent ?? undefined, autor: q("creator")[0]?.textContent ?? undefined, texto: hojas.filter(Boolean).join("\n\n"), portada: img ? new Blob([img as BlobPart], { type: ci!.getAttribute("media-type") ?? "image/jpeg" }) : undefined };
  }
  throw new NoSePudo("Ese archivo no lo puedo leer. Sirven PDF, Word (.docx), EPUB y texto.");
}
function deWord(d: Document, core: Document): Leido {
  const W = "http://schemas.openxmlformats.org/wordprocessingml/2006/main", r: string[] = [];
  for (const p of d.getElementsByTagNameNS(W, "p")) {
    const estilo = p.getElementsByTagNameNS(W, "pStyle")[0]?.getAttributeNS(W, "val") ?? ""; let t = "";
    for (const run of p.getElementsByTagNameNS(W, "r")) {
      let x = ""; for (const h of run.children) { if (h.localName === "t") x += h.textContent; else if (h.localName === "br" || h.localName === "cr") x += "\n"; else if (h.localName === "tab") x += " "; }
      const it = run.getElementsByTagNameNS(W, "i")[0], si = it && !/^(0|false)$/.test(it.getAttributeNS(W, "val") ?? ""); t += si && x.trim() ? x.replace(/^(\s*)([\s\S]*?)(\s*)$/, "$1*$2*$3") : x;
    }
    t = t.replace(/\*\*/g, "").trim(); if (!t) continue;
    r.push(/^(heading|t[ií]?tulo|title|ttulo)/i.test(estilo) || esCap(t) ? "# " + t.replace(/\*/g, "").replace(/\n+/g, " ") : t);
  }
  return { titulo: core.getElementsByTagNameNS("*", "title")[0]?.textContent ?? undefined, autor: core.getElementsByTagNameNS("*", "creator")[0]?.textContent ?? undefined, texto: r.join("\n\n") };
}
const BLOQUE = /^(p|div|section|article|blockquote|li|ul|ol|pre|table|tr|figure|header|footer|aside|main|body|hr|dl|dd|dt|center)$/;
function aTexto(n: Element): string {
  let r = ""; const corta = () => { if (r && !r.endsWith("\n\n")) r = r.trimEnd() + "\n\n"; };
  const anda = (e: Node) => {
    if (e.nodeType === 3) { const t = e.textContent!.replace(/\s+/g, " "); r += r.endsWith("\n") || !r ? t.trimStart() : t; return; }
    if (e.nodeType !== 1) return; const el = e as Element, k = el.localName.toLowerCase();
    if (/^(script|style|head|svg|img|math|nav|audio|video)$/.test(k)) return; if (k === "br") { r = r.trimEnd() + "\n"; return; }
    if (/^h[1-4]$/.test(k)) { const t = el.textContent!.replace(/\s+/g, " ").trim(); if (t) { corta(); r += "# " + t + "\n\n"; } return; }
    if (/^(em|i|cite)$/.test(k)) { const t = el.textContent!.replace(/\s+/g, " "); r += t.trim() ? t.replace(/^(\s*)(.*?)(\s*)$/, "$1*$2*$3") : t; return; }
    const b = BLOQUE.test(k); if (b) corta(); el.childNodes.forEach(anda); if (b) corta();
  };
  anda(n); return r.trim();
}

/* ---------- PDF ---------- */
interface Renglon { t: string; x: number; y: number; h: number; fin: number }
async function dePDF(b: Uint8Array, avance: (t: string) => void): Promise<Leido> {
  const [pj, w] = await Promise.all([import("pdfjs-dist/legacy/build/pdf.mjs"), import("pdfjs-dist/legacy/build/pdf.worker.min.mjs?url")]); pj.GlobalWorkerOptions.workerSrc = w.default;
  let d: any; try { d = await pj.getDocument({ data: b, useSystemFonts: true }).promise; } catch (e: any) { throw new NoSePudo(/password/i.test(e?.name ?? "") ? "Ese PDF tiene contraseña. Quítasela y súbelo otra vez." : "Ese PDF está dañado y no se pudo abrir."); }
  const hojas: Renglon[][] = [];
  for (let i = 1; i <= d.numPages; i++) {
    if (i % 8 === 1) avance(`Leyendo la hoja ${i} de ${d.numPages}`);
    const pg = await d.getPage(i), c = await pg.getTextContent(), l: Renglon[] = []; let r: Renglon | null = null;
    for (const it of c.items as any[]) {
      if (it.str === undefined) continue; const [, , , sy, x, y] = it.transform, h = it.height || Math.abs(sy);
      if (it.str && (!r || Math.abs(r.y - y) > Math.max(2, r.h * .5))) { r = { t: "", x, y, h, fin: x }; l.push(r); }
      if (r) { r.t += it.str; if (it.str.trim()) { r.h = Math.max(r.h, h); r.fin = x + it.width; } if (it.hasEOL) r = null; }
    }
    hojas.push(l.map(x => ({ ...x, t: x.t.replace(/\s+/g, " ").trim() })).filter(x => x.t)); pg.cleanup();
  }
  /* Los encabezados y números de página se repiten en casi todas las hojas: no son parte del libro */
  const llave = (t: string) => t.replace(/\d+/g, "#").toLowerCase(), veces = new Map<string, number>(), orilla = (l: Renglon[]) => new Set([l[0], l[1], l[l.length - 1], l[l.length - 2]].filter(Boolean));
  hojas.forEach(l => new Set([...orilla(l)].map(x => llave(x.t))).forEach(k => veces.set(k, (veces.get(k) ?? 0) + 1)));
  const sobra = (l: Renglon[]) => { const o = orilla(l); return l.filter(x => !(o.has(x) && (/^[-–—\s]*\d{1,4}[-–—\s]*$/.test(x.t) || (hojas.length > 4 && (veces.get(llave(x.t)) ?? 0) > Math.max(3, hojas.length * .25))))); };
  const media = (v: number[]) => { const o = [...v].sort((a, c) => a - c); return o[o.length >> 1] ?? 0; }, buenas = hojas.map(sobra), todos = buenas.flat(), H = media(todos.map(x => x.h)) || 10;
  const saltos: number[] = []; buenas.forEach(l => l.forEach((x, i) => { if (i && l[i - 1].y > x.y) saltos.push(l[i - 1].y - x.y); })); const G = media(saltos) || H * 1.3, ancho = media(todos.map(x => x.fin)), izq = media(todos.map(x => x.x));
  let texto = "", prev: Renglon | null = null, cap = false;
  for (const l of buenas) for (let i = 0; i < l.length; i++) {
    const x = l[i], grande = x.h > H * 1.22 && x.t.length < 90 && /\p{L}/u.test(x.t), titulo = grande || esCap(x.t);
    if (titulo) { texto = cap ? texto.trimEnd() + " " + x.t + "\n\n" : texto.trimEnd() + "\n\n# " + x.t + "\n\n"; cap = grande; prev = null; continue; } cap = false;
    const acaba = !!prev && /[.!?…:»”"]$/.test(prev.t), corto = !!prev && prev.fin < ancho - H * 3, hueco = i > 0 && !!prev && prev.y - x.y > G * 1.45, sangria = x.x > izq + H * .7 && x.x < izq + H * 6;
    const nuevo = !prev || hueco || (acaba && (corto || sangria)) || /^[—–]\s?\S/.test(x.t);
    if (nuevo) texto = texto.trimEnd() + "\n\n" + x.t; else if (/[a-záéíóúñü]-$/.test(texto) && /^[a-záéíóúñü]/.test(x.t)) texto = texto.slice(0, -1) + x.t; else texto += " " + x.t;
    prev = x;
  }
  let portada: Blob | undefined;
  try { const pg = await d.getPage(1), v0 = pg.getViewport({ scale: 1 }), v = pg.getViewport({ scale: 480 / v0.width }), c = document.createElement("canvas"); c.width = Math.round(v.width); c.height = Math.round(v.height); await pg.render({ canvas: c, viewport: v }).promise; portada = await new Promise<Blob | undefined>(ok => c.toBlob(x => ok(x ?? undefined), "image/jpeg", .85)); } catch { /* sin portada, no pasa nada */ }
  const m = await d.getMetadata().catch(() => null), inf = m?.info ?? {}; d.cleanup?.(); d.loadingTask?.destroy?.();
  return { titulo: /\.(docx?|indd|pdf|rtf)$|^untitled|^microsoft word/i.test(inf.Title ?? "") ? undefined : inf.Title, autor: inf.Author, texto, portada };
}
