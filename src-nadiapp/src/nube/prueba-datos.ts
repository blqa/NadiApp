/* Datos INVENTADOS para probar la app. Nada de esto es real. */
const ts = (h: number) => ({ __ts: Date.now() - h * 3600e3 });
const hace = (d: number) => { const x = new Date(Date.now() - d * 864e5); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`; };
const N = "artifacts/nadiapp/public/data";

export function semillaDatos(): Record<string, any> {
  const P = "artifacts/nadiapp/users/uid-nadia", hoyP = hace(0);
  const plan: Record<string, any> = {
    [`${P}/plan/ajustes`]: { palabra: "calma", compa: "ajolote", hora: "auto" },
    [`${P}/planMetas/m1`]: { t: "Terminar la prepa", cat: "estudio", pasos: [{ t: "Inscribirme", si: true }, { t: "Pasar el módulo 1", si: true }, { t: "Pasar el módulo 2", si: false }, { t: "Examen final", si: false }], at: ts(200) },
    [`${P}/planMetas/m2`]: { t: "Ahorrar para la cabaña", cat: "dinero", pasos: [{ t: "Juntar $1,000", si: true }, { t: "Juntar $2,800", si: false }], at: ts(150) },
    [`${P}/planMetas/m3`]: { t: "Caminar 3 veces por semana", cat: "salud", pasos: [], hecha: true, at: ts(100) },
    [`${P}/planTareas/t1`]: { t: "Llamar a mi abuelita", dia: hoyP, hecha: true, hechaDia: hoyP, at: ts(5) },
    [`${P}/planTareas/t2`]: { t: "Comprar uvas para las 12", dia: hoyP, hecha: false, at: ts(4) },
    [`${P}/planTareas/t3`]: { t: "Lavar la ropa", dia: hace(2), hecha: false, at: ts(50) },
    [`${P}/planTareas/t4`]: { t: "Leer 20 páginas", dia: hace(1), hecha: true, hechaDia: hace(1), at: ts(30) },
    [`${P}/planTareas/t5`]: { t: "Tarea de mate", dia: hace(3), hecha: true, hechaDia: hace(3), at: ts(80) },
    [`${P}/planDias/${hoyP}`]: { prio: "Escribir mi carta de fin de año", prioHecha: false },
    [`${P}/planTablero/v1`]: { t: "Viajar a la playa juntos", e: "🌊", c: 4, at: ts(10) },
    [`${P}/planTablero/v2`]: { t: "Sentirme en calma", e: "🌸", c: 0, at: ts(9) },
    [`${P}/planTablero/v3`]: { t: "Mi propio cuartito con plantas", e: "🏡", c: 2, at: ts(8) },
    [`${P}/planTablero/v4`]: { t: "Graduarme", e: "🎓", c: 3, at: ts(7) },
  };
  /* ?juntos=1: Luis está escuchando para dormir */
  if (/juntos=1/.test(location.search)) plan[`${N}/juntos/dormir`] = { Luis: { m: { lluvia: .65, cafe: .3 }, n: "Lluvia en la ventana", desde: Date.now() - 6e5, fin: Date.now() + 40 * 6e4, latido: Date.now() - 6e4, con: null } };
  if (/plan=vacio/.test(location.search)) Object.keys(plan).forEach(k => { if (k.includes("/plan")) delete plan[k]; });
  const d: Record<string, any> = {
    ...plan,
    "hijitos/h3": { nombre: "Xolo", color: "menta", especie: "ajolote", creadoAt: Date.now() - 1 * 864e5, creadoPor: "Luis", nacioAt: Date.now() - 1 * 864e5, comidaAt: Date.now() - 1e6, carino: 30, escena: "playa", ropa: { cuello: "paliacate" } },
    "hijitos/h4": { nombre: "Chispa", color: "coral", especie: "dragon", creadoAt: Date.now() - 40 * 864e5, creadoPor: "Nadia", comidaAt: Date.now() - 1e6, banoAt: Date.now() - 70 * 3600e3, carino: 1600, escena: "bosque", ropa: { cabeza: "corona", cuello: "capa" }, tesoros: { concha: 2, piedra: 1, estrella: 1 }, cuidados: { Nadia: 40, Luis: 31 }, gustos: { "🍓": 3 } },
    "hijitos/h5": { nombre: "Michi", color: "noche", especie: "gatito", creadoAt: Date.now() - 30 * 864e5, creadoPor: "Nadia", comidaAt: Date.now() - 1e6, carino: 700, escena: "espacio", paseo: { lugar: "Cuetzalan", desde: Date.now() - 1e6, hasta: Date.now() + 5e6, trae: "concha", por: "Luis" } },
    "hijitos/h1": { nombre: "Copito", color: "cielo", especie: "marcianito", creadoAt: Date.now() - 20 * 864e5, creadoPor: "Nadia", comidaAt: Date.now() - 5 * 3600e3, comidaPor: "Luis", ultimaComida: "🍓", carino: 62 },
    "hijitos/h2": { nombre: "Pancha", color: "rosa", especie: "lunito", creadoAt: Date.now() - 9 * 864e5, creadoPor: "Luis", comidaAt: Date.now() - 1 * 3600e3, comidaPor: "Nadia", ultimaComida: "🍪", carino: 34 },
    "buzon/b1": { uid: "uid-luis", nombre: "Luis", texto: "Dejé pan dulce en tu casa. El de concha es tuyo.", creado: ts(3) },
    "buzon/b2": { uid: "uid-nadia", nombre: "Nadia", texto: "Hoy vi un perrito con suéter y me acordé de ti", creado: ts(20) },
    "buzon/b3": { uid: "uid-luis", nombre: "Luis", texto: "Suerte en tu día. Aquí estoy.", creado: ts(52) },
    "pienso/uid-luis": { nombre: "Luis", n: 143, ultimo: ts(6) },
    "pienso/uid-nadia": { nombre: "Nadia", n: 88, ultimo: ts(30) },
    [`respuestas/${hace(0)}_uid-luis`]: { uid: "uid-luis", nombre: "Luis", dia: hace(0), texto: "El día del zoológico, cuando el lobo se nos quedó viendo.", creado: ts(2) },
    "compartido/suenos": { marcas: { "Ir a ver las luciérnagas": false }, extra: ["Ir a ver las luciérnagas", "Adoptar un gatito"] },
    "compartido/dedicadas": { lista: [{ id: "c1", titulo: "Canción de prueba", artista: "Artista", parte: "Aquí va la parte que le dedicas.", link: "https://youtu.be/dQw4w9WgXcQ?t=43", fecha: new Date().toISOString() }] },
    "granjita/estado": { monedas: 128, tamano: 6, inv: { semillas: { fresa: 5, girasol: 3, lavanda: 1 }, cosechas: { fresa: 4, girasol: 2 }, doradas: { fresa: 1 }, items: { mermelada: 1 }, decor: { farol: 1 } }, herbario: { fresa: { normal: 9, dorada: 1 }, girasol: { normal: 3 } }, recetas: { mermelada: 2 }, creadoAt: Date.now() - 2e9 },
    "granjita/mascota": { nombre: "Michi", carino: 64, caricias: {}, comidas: {} },
    "granjita/estado/jugadores/luis": { vistoAt: Date.now() - 40e3, fila: 2, col: 3, accion: "regó" },
    "artifacts/personalidad/public/data/resultados/Nadia": { mbti: { tipo: "ENFP", pct: { EI: 67, SN: 33, TF: 33, JP: 33 } }, ene: { tipo: 7, ala: 6, pct: { 1: 30, 2: 60, 3: 40, 4: 55, 5: 20, 6: 58, 7: 88, 8: 30, 9: 50 } }, big: { pct: { O: 80, C: 55, E: 70, A: 75, N: 60 } } },
    "artifacts/nadiwish/public/data/deseos/w1": { owner: "p1", title: "Suéter tejido color vino", occasion: "general", category: "moda", price: 690, store: "Zara", url: "https://example.com", image: "", priority: 3, notes: "Talla M", received: false, createdAtMs: Date.now() - 5e7 },
    "artifacts/nadiwish/public/data/deseos/w2": { owner: "p2", title: "Audífonos", occasion: "cumple", category: "tech", price: 1200, store: "Amazon", url: "", image: "", priority: 2, notes: "Que tapen el ruido", received: false, createdAtMs: Date.now() - 9e7 },
    "artifacts/nadiwish/public/data/deseos/w3": { owner: "both", title: "Fin de semana en una cabaña", occasion: "plan", category: "experiencia", price: 2800, store: "Huasca", url: "", image: "", priority: 3, notes: "", received: false, createdAtMs: Date.now() - 2e8 },
    "artifacts/nadiwish/public/data/deseos/w4": { owner: "p1", title: "Vela de lavanda", occasion: "navidad", category: "hogar", price: 180, store: "", url: "", image: "", priority: 1, notes: "", received: true, createdAtMs: Date.now() - 3e8 },
    "artifacts/nadiwish/public/data/deseos/x1": { owner: "p2", title: "Taza del Rayo Macuin", occasion: "general", category: "hogar", price: 250, store: "", url: "", image: "", priority: 2, notes: "", received: false, createdAtMs: Date.now() - 6e8 },
    "artifacts/nadiwish/public/data/deseos/x2": { owner: "p2", title: "Libro de Cortázar", occasion: "general", category: "arte", price: 250, store: "", url: "", image: "", priority: 2, notes: "", received: false, createdAtMs: Date.now() - 7e8 },
    "artifacts/nadiwish/public/data/deseos/x3": { owner: "p2", title: "Tenis Converse", occasion: "general", category: "moda", price: 250, store: "", url: "", image: "", priority: 2, notes: "", received: false, createdAtMs: Date.now() - 8e8 },
    "artifacts/nadiwish/public/data/deseos/x4": { owner: "p2", title: "Peluche de capibara", occasion: "general", category: "arte", price: 250, store: "", url: "", image: "", priority: 2, notes: "", received: false, createdAtMs: Date.now() - 9e8 },
    "artifacts/nadiwish/public/data/deseos/x5": { owner: "p2", title: "Ramo de tulipanes", occasion: "general", category: "experiencia", price: 250, store: "", url: "", image: "", priority: 2, notes: "", received: false, createdAtMs: Date.now() - 10e8 },
    "artifacts/nadiwish/public/data/deseos/x6": { owner: "p2", title: "Videojuego nuevo", occasion: "general", category: "tech", price: 250, store: "", url: "", image: "", priority: 2, notes: "", received: false, createdAtMs: Date.now() - 11e8 },
    "artifacts/nadiwish/public/data/deseos/x7": { owner: "p2", title: "Mochila de mezclilla", occasion: "general", category: "moda", price: 250, store: "", url: "", image: "", priority: 2, notes: "", received: false, createdAtMs: Date.now() - 12e8 },
    "artifacts/nadiwish/public/data/deseos/w5": { owner: "p1", title: "Bálsamos con olor a vainilla", occasion: "general", category: "belleza", price: 240, store: "Sephora", url: "https://example.com", image: "", priority: 2, notes: "", received: false, createdAtMs: Date.now() - 5e8 },
    "artifacts/nadiwish/public/data/deseos/w6": { owner: "p1", title: "Un libro de poemas de Jaime Sabines", occasion: "cumple", category: "arte", price: 210, store: "Gandhi", url: "", image: "", priority: 2, notes: "", received: false, createdAtMs: Date.now() - 6e8 },
    "artifacts/nadiwish/public/data/deseos/w7": { owner: "p1", title: "Subirnos a un globo", occasion: "general", category: "experiencia", price: null, store: "", url: "", image: "", priority: 1, notes: "", received: false, createdAtMs: Date.now() - 7e8 },
    "artifacts/nadiwish/public/data/deseos/w8": { owner: "p1", title: "Tenis blancos", occasion: "general", category: "moda", price: 1399, store: "Nike", url: "", image: "https://i.imgur.com/tenis.jpg", priority: 1, notes: "", received: false, createdAtMs: Date.now() - 8e8 },
    "artifacts/finanad/public/data/estado/nadia": {
      version: 1, inicio: hace(0).slice(0, 7), tema: "Rosa", sueldoBase: 9000,
      creditos: [
        { id: "c1", tipo: "Tarjeta", nombre: "Tarjeta azul", dia: new Date(Date.now() + 3 * 864e5).getDate(), color: "#0ea5e9", debo: 4200, limite: 9000, pausado: false, pagos: {} },
        { id: "c2", tipo: "Préstamo", nombre: "Préstamo", dia: new Date(Date.now() + 9 * 864e5).getDate(), color: "#c8961e", debo: 2600, limite: 5000, pausado: false, pagos: {} },
        { id: "c3", tipo: "Tarjeta", nombre: "Tarjeta morada", dia: 28, color: "#bf73e6", debo: 1500, limite: 6000, pausado: true, pagos: {} },
      ],
      gastos: [{ id: "g1", nombre: "Celular", monto: 299, dia: new Date(Date.now() + 1 * 864e5).getDate(), nota: "" }, { id: "g2", nombre: "Gimnasio", monto: 400, dia: null, nota: "" }],
      meses: {}, extraQ: {}, festivos: [{ f: "2027-01-01", n: "Año Nuevo" }],
    },
    [`${N}/animo/${hace(0)}`]: { Luis: { a: "contento", t: "ya comí", h: Date.now() - 2e7 } },
    [`${N}/animo/${hace(1)}`]: { Luis: { a: "cansado", h: 1 }, Nadia: { a: "carinoso", h: 1 } },
    [`${N}/animo/${hace(2)}`]: { Nadia: { a: "contento", h: 1 } },
    [`${N}/animo/${hace(4)}`]: { Luis: { a: "tranquilo", h: 1 }, Nadia: { a: "triste", h: 1 } },
    [`${N}/cartas/k1`]: { de: "Luis", para: "Nadia", tipo: "carta", titulo: "Una de prueba", texto: "Esta es una carta inventada para ver cómo se ve.\n\nTiene dos párrafos, para revisar los espacios.", creado: Date.now() - 6e7 },
    [`${N}/cartas/k2`]: { de: "Luis", para: "Nadia", tipo: "capsula", titulo: "Para tu cumpleaños", texto: "Todavía no.", abre: "2027-10-15", creado: Date.now() - 2e8 },
    [`${N}/cartas/k3`]: { de: "Nadia", para: "Luis", tipo: "cuando", titulo: "Abre cuando tengas un mal día", texto: "Respira. Mañana va a estar mejor.", creado: Date.now() - 9e7 },
    [`${N}/vales/v1`]: { de: "Luis", para: "Nadia", titulo: "Un masaje de 20 minutos", icono: "manos", creado: Date.now() - 9e8 },
    [`${N}/vales/v2`]: { de: "Luis", para: "Nadia", titulo: "Hoy tú eliges la peli", icono: "peli", creado: Date.now() - 8e8, usado: Date.now() - 1e8 },
    [`${N}/vales/v3`]: { de: "Nadia", para: "Luis", titulo: "Desayuno en la cama", icono: "comida", creado: Date.now() - 7e8 },
    [`${N}/recuerdos/r1`]: { fecha: hace(12), titulo: "Tarde de prueba", texto: "Un recuerdo inventado para ver cómo queda en la historia.", por: "Nadia", fotos: [], creado: Date.now() - 1e9 },
    [`${N}/juegos/estoaquello`]: { Luis: Object.fromEntries(Array.from({ length: 300 }, (_, i) => [String((i * 2) % 581), (i * 7 % 11) < 6 ? 0 : 1])), Nadia: Object.fromEntries(Array.from({ length: 170 }, (_, i) => [String((i * 3) % 581), (i * 5 % 13) < 8 ? 0 : 1]).concat(Array.from({ length: 41 }, (_, i) => [String(540 + i), i % 3 ? 0 : 1]))) },
    [`${N}/juegos/esto_dias`]: { [hace(1)]: { q: [0, 6, 12, 18, 24, 30, 36, 42, 48, 54] }, [hace(2)]: { q: [60, 66, 72, 78, 84, 90, 96, 102, 108, 114], m: { i: 66, v: 1, por: "Luis" } } },
    [`${N}/juegos/esto_adivina`]: { Luis: { "0": 0, "3": 1, "6": 0, "9": 1 } },
    [`${N}/pelis_match/Luis`]: { si: { 1001: { t: "Orgullo y prejuicio", y: "2005" }, 1003: { t: "La La Land", y: "2007" } }, no: { 1002: true } },
    "artifacts/nadiapp-b44ae/users/uid-nadia/ratings/1000": { movieId: 1000, title: "Coco", posterUrl: "", year: "2017", rating: 5, review: "Lloré con la abuelita", timestamp: Date.now() - 4e8 },
    "artifacts/nadiapp-b44ae/public/data/community_ratings/1000_uid-nadia": { movieId: 1000, title: "Coco", posterUrl: "", year: "2017", rating: 5, review: "Lloré con la abuelita", timestamp: Date.now() - 4e8, userId: "uid-nadia", username: "Nadia" },
    "artifacts/nadiapp-b44ae/public/data/community_ratings/1000_uid-luis": { movieId: 1000, title: "Coco", posterUrl: "", year: "2017", rating: 4, review: "", timestamp: Date.now() - 3e8, userId: "uid-luis", username: "Luis" },
    "artifacts/nadiapp-b44ae/public/data/community_ratings/1008_uid-luis": { movieId: 1008, title: "Wall-E", posterUrl: "", year: "2008", rating: 5, review: "La mejor", timestamp: Date.now() - 2e8, userId: "uid-luis", username: "Luis" },
    [`artifacts/nadiapp/users/uid-nadia/diario/x1`]: { fecha: hace(1), texto: "Entrada inventada del diario.", animo: "tranquilo", creado: Date.now() - 9e7 },
    "artifacts/prueba/users/uid-nadia/settings/userSettings": { cycleLength: 29, periodLength: 5, goal: "track", autoPromedio: true },
    "artifacts/prueba/users/uid-nadia/cycles/a": { startDate: hace(75), endDate: hace(71) },
    "artifacts/prueba/users/uid-nadia/cycles/b": { startDate: hace(46), endDate: hace(42) },
    "artifacts/prueba/users/uid-nadia/cycles/c": { startDate: hace(17), endDate: hace(13) },
    [`artifacts/prueba/users/uid-nadia/logs/${hace(16)}`]: { mood: "sensible", symptoms: ["Cólicos", "Fatiga"], flow: "Medio" },
    [`artifacts/prueba/users/uid-nadia/logs/${hace(3)}`]: { mood: "feliz", symptoms: ["Mucha energía"] },
  };
  const mk = (i: number) => { const x = new Date(); x.setDate(1); x.setMonth(x.getMonth() + i); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}`; };
  const fin = d["artifacts/finanad/public/data/estado/nadia"];
  for (let i = 0; i < 13; i++) { fin.creditos[0].pagos[mk(i)] = 700; if (i < 6) fin.creditos[1].pagos[mk(i)] = 450; fin.creditos[2].pagos[mk(i)] = 300; }
  const etapas: any[] = [["0_0", { estado: "arada" }], ["0_1", { estado: "sembrada", cultivo: "fresa", plantedAt: 1, wateredBy: [] }], ["1_1", { estado: "regada", cultivo: "girasol", crecido: 0, desde: Date.now() - 20 * 6e4, velocidad: 1, wateredBy: ["luis"] }], ["1_2", { estado: "regada", cultivo: "lavanda", crecido: 0, desde: Date.now() - 200 * 6e4, velocidad: 2, amor: true, wateredBy: ["luis", "nadia"] }], ["2_2", { estado: "regada", cultivo: "calabaza", crecido: 0, desde: Date.now() - 30 * 36e5, velocidad: 1, wateredBy: ["nadia"] }], ["3_4", { estado: "decoracion", decor: "farol" }], ["4_4", { estado: "decoracion", decor: "banca" }], ["2_4", { estado: "regada", cultivo: "rosa", crecido: 0, desde: Date.now() - 3 * 36e5, velocidad: 1, wateredBy: ["nadia"] }]];
  etapas.forEach(([k, v]) => { d[`granjita/estado/parcelas/${k}`] = v; });
  for (let i = 1; i < 9; i++) { d[`respuestas/${hace(i * 2)}_uid-luis`] = { uid: "uid-luis", nombre: "Luis", dia: hace(i * 2), texto: "Respuesta inventada " + i, creado: ts(i * 48) }; d[`respuestas/${hace(i * 2)}_uid-nadia`] = { uid: "uid-nadia", nombre: "Nadia", dia: hace(i * 2), texto: "Otra respuesta inventada " + i, creado: ts(i * 48) }; }
  return d;
}
