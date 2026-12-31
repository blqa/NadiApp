/* El narrador: que el teléfono lea los libros y los cuentos con la voz más bonita que tenga.
   No cuesta nada: usa las voces que ya trae el teléfono o la computadora. Se escoge cuál en "Voz"
   y cada aparato se acuerda de la suya. También se acuerda de en qué parte ibas de cada libro. */
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";

const LLAVE = "nadiapp-narrador", VAS = "nadiapp-narra-";
export const VELOCIDADES: [string, number][] = [["Despacito", .82], ["Normal", .93], ["Más rápido", 1.06]];
type Gusto = { voz?: string; vel: number };
let gusto: Gusto = (() => { try { return { vel: 1, ...JSON.parse(localStorage.getItem(LLAVE) ?? "{}") }; } catch { return { vel: 1 }; } })();
const oyentes = new Set<() => void>(), avisa = () => oyentes.forEach(f => f());
export function ponGusto(g: Partial<Gusto>) { gusto = { ...gusto, ...g }; try { localStorage.setItem(LLAVE, JSON.stringify(gusto)); } catch { /* sin espacio */ } avisa(); }
export const hayVoz = () => typeof window !== "undefined" && "speechSynthesis" in window;

/* ---------- Las voces ---------- */
let voces: SpeechSynthesisVoice[] = [];
const leeVoces = () => { if (!hayVoz()) return; const v = speechSynthesis.getVoices().filter(x => /^es([-_]|$)/i.test(x.lang)); if (v.length !== voces.length || v.some((x, i) => x.name !== voces[i]?.name)) { voces = ordenar(v); avisa(); } };
if (hayVoz()) { leeVoces(); speechSynthesis.addEventListener?.("voiceschanged", leeVoces); setTimeout(leeVoces, 600); setTimeout(leeVoces, 2500); }

/** Qué tan bonita suena: las neuronales y las "mejoradas" primero, luego las de México */
export function puntos(v: SpeechSynthesisVoice) {
  const n = `${v.name} ${v.voiceURI}`.toLowerCase(); let p = 0;
  if (/premium|natural|neural|online|enhanced|mejorada|wavenet|studio|siri/.test(n)) p += 50;
  if (/google/.test(n)) p += 22;
  if (/paulina|m[oó]nica|dalia|marina|sabina|elvira|helena|lupe|valentina|camila|ximena|renata|ana\b/.test(n)) p += 8;
  if (/mx/i.test(v.lang)) p += 12; else if (/us|419/i.test(v.lang)) p += 8; else if (/es[-_]es/i.test(v.lang)) p += 3;
  if (/compact|eloquence|grandma|grandpa|abuel|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|albert|fred|junior|ralph|kathy|rocko|reed|sandy|shelley|flo|eddy/.test(n)) p -= 60;
  if (!v.localService) p += 4;
  return p;
}
const ordenar = (v: SpeechSynthesisVoice[]) => { const l = [...v].sort((a, b) => puntos(b) - puntos(a) || a.name.localeCompare(b.name)), buenas = l.filter(x => puntos(x) > -10); return buenas.length ? buenas : l; };
export const esBonita = (v: SpeechSynthesisVoice) => puntos(v) >= 50;
/** El nombre sin lo técnico: "Paulina (Mejorada)" en vez de "com.apple.voice.enhanced.es-MX.Paulina" */
export function nombreVoz(v: SpeechSynthesisVoice) {
  const lugar = /mx/i.test(v.lang) ? "México" : /us/i.test(v.lang) ? "Estados Unidos" : /419/i.test(v.lang) ? "Latinoamérica" : /es[-_]es/i.test(v.lang) ? "España" : /ar/i.test(v.lang) ? "Argentina" : /co/i.test(v.lang) ? "Colombia" : "";
  const n = v.name.replace(/^Microsoft\s+/i, "").replace(/\s*-\s*Spanish.*$/i, "").replace(/Google\s+español(\s+de\s+Estados\s+Unidos)?/i, "Google").replace(/\s*\(.*(Spanish|español).*\)/i, "").trim();
  return { n, lugar };
}
const voz = () => voces.find(v => v.name === gusto.voz) ?? voces[0];
export function useNarrador() {
  const g = useSyncExternalStore(f => { oyentes.add(f); return () => oyentes.delete(f); }, () => gusto), lista = useSyncExternalStore(f => { oyentes.add(f); return () => oyentes.delete(f); }, () => voces);
  return { gusto: g, voces: lista, elegida: lista.find(v => v.name === g.voz) ?? lista[0] };
}
/** Una frase de muestra con la voz que se está viendo */
export function probar(v: SpeechSynthesisVoice) {
  if (!hayVoz()) return; speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance("Había una vez, en una noche tranquila, alguien que se quedó dormido escuchando este cuento."); u.voice = v; u.lang = v.lang; u.rate = VELOCIDADES[gusto.vel]?.[1] ?? .93; speechSynthesis.speak(u);
}
/** Qué decirle a cada quien para conseguir una voz más bonita, gratis */
export function comoMejorar() {
  const u = navigator.userAgent;
  if (/iPhone|iPad|iPod/.test(u) || (/Mac/.test(u) && navigator.maxTouchPoints > 1)) return "En el iPhone hay voces más bonitas gratis: Ajustes › Accesibilidad › Contenido leído › Voces › Español › México, y descarga Paulina o Mónica (Mejorada). Luego cierra y abre NadiApp.";
  if (/Android/.test(u)) return "En Android: Ajustes › Sistema › Idiomas › Salida de texto a voz › Motor de Google › Instalar datos de voz › Español (Estados Unidos) o (México). Luego cierra y abre NadiApp.";
  if (/Edg\//.test(u)) return "Las voces que dicen Natural son las más bonitas.";
  return "En la computadora, las voces más bonitas salen en Microsoft Edge (las que dicen Natural).";
}

/* ---------- Leer ---------- */
/** Parte el texto en frases cortas: así se puede pausar y seguir donde iba */
const enFrases = (t: string) => t.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/^#+ /gm, "").replace(/[*_~]/g, "").split(/\n+/)
  .flatMap(p => (p.match(/[^.!?…]+[.!?…]*["”»)]*\s*/g) ?? [p]).reduce<string[]>((r, x) => { const u = r[r.length - 1]; if (u && (u + x).length < 190) r[r.length - 1] = u + x; else r.push(x); return r; }, []))
  .map(x => x.replace(/\s+/g, " ").trim()).filter(x => /[\p{L}\p{N}]/u.test(x));

export function useLeer(texto: string, clave: string) {
  const hay = hayVoz(), frases = useMemo(() => enFrases(texto), [texto]), { gusto: g, elegida } = useNarrador();
  const ibas = () => { const n = Number(localStorage.getItem(VAS + clave) ?? 0); return n > 0 && n < frases.length ? n : 0; };
  const [i, setI] = useState(ibas), [va, setVa] = useState(false), turno = useRef(0), aqui = useRef(i);
  const guarda = (n: number) => { aqui.current = n; setI(n); try { if (n > 0) localStorage.setItem(VAS + clave, String(n)); else localStorage.removeItem(VAS + clave); } catch { /* nada */ } };
  const para = () => { turno.current++; speechSynthesis.cancel(); setVa(false); };
  const lee = (de: number) => {
    const t = ++turno.current; speechSynthesis.cancel(); if (de >= frases.length) { setVa(false); guarda(0); return; } setVa(true); guarda(de);
    const u = new SpeechSynthesisUtterance(frases[de]), v = voz(); if (v) { u.voice = v; u.lang = v.lang; } else u.lang = "es-MX"; u.rate = VELOCIDADES[gusto.vel]?.[1] ?? .93; u.pitch = 1;
    u.onend = () => { if (t === turno.current) setTimeout(() => { if (t === turno.current) lee(de + 1); }, /[.!?…]["”»)]*$/.test(frases[de]) ? 180 : 40); };
    u.onerror = e => { if (t === turno.current && (e as SpeechSynthesisErrorEvent).error !== "interrupted" && (e as SpeechSynthesisErrorEvent).error !== "canceled") setVa(false); };
    speechSynthesis.speak(u);
  };
  /* Si cambian la voz o la velocidad mientras lee, sigue en la misma frase con la nueva */
  useEffect(() => { if (va) lee(aqui.current); }, [g.voz, g.vel, elegida?.name]); // eslint-disable-line
  useEffect(() => { setI(ibas()); aqui.current = ibas(); }, [clave, frases.length]); // eslint-disable-line
  useEffect(() => () => { turno.current++; if (hay) speechSynthesis.cancel(); }, []); // eslint-disable-line
  return {
    hay: hay && frases.length > 0, va, p: frases.length ? i / frases.length : 0, empezado: i > 0,
    toca: () => (va ? para() : lee(aqui.current)), deNuevo: () => lee(0),
    atras: () => lee(Math.max(0, aqui.current - 2)), adelante: () => lee(Math.min(frases.length - 1, aqui.current + 2)),
    ir: (p: number) => { const n = Math.min(frases.length - 1, Math.max(0, Math.round(p * frases.length))); if (va) lee(n); else guarda(n); },
  };
}
