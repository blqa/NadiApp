/* La pregunta del día. Las primeras 50 son las de siempre (datos.js);
   desde el 26 de diciembre de 2026 se suman las de aquí abajo. */
import { datos } from "@/contenido";
import { useCol } from "@/nube";
import { DIA } from "@/util/fechas";

export interface Respuesta { uid: string; nombre: string; dia: string; texto: string; pregunta?: string; creado: any }
export const useRespuestas = () => useCol<Respuesta>("respuestas", { por: "creado", desc: true, tope: 500 });

const DESDE = "2026-12-26";
const numero = (id: string) => { const [a, m, d] = id.split("-").map(Number); return Math.floor(Date.UTC(a, m - 1, d) / DIA); };
export function preguntaDe(id: string): string {
  const viejas = datos().preguntas, n = numero(id);
  if (id < DESDE) return viejas[n % viejas.length];
  const todas = [...NUEVAS, ...viejas];
  return todas[(n - numero(DESDE)) % todas.length];
}
const NUEVAS = [
  "¿Qué olor te lleva directo a un día conmigo?",
  "Si mañana amaneciéramos en otra ciudad, ¿cuál quieres que sea?",
  "¿Qué fue lo más bonito de este año para ti?",
  "¿Qué quieres que hagamos más seguido el año que viene?",
  "¿Qué te gustaría soltar antes de que acabe el año?",
  "Primer deseo del año: ¿qué pides para nosotros?",
  "¿Qué comida te sabe a tu casa de chiquita o de chiquito?",
  "¿Cuál fue la última vez que te reíste hasta que te dolió la panza?",
  "¿Qué parte de tu cuerpo te gusta más hoy?",
  "Si pudieras congelar un minuto de esta semana, ¿cuál sería?",
  "¿Qué canción pondrías de fondo cuando entro a un lugar?",
  "¿A qué lugar de México quieres que te lleve primero?",
  "¿Qué cosa de mi familia te cae mejor?",
  "¿Qué superpoder me quedaría bien?",
  "¿Qué harías con un día entero sin teléfono?",
  "¿Cuál es tu peor película favorita?",
  "¿Qué quieres que nos pase antes de los 30?",
  "¿En qué te gustaría que te echara la mano esta semana?",
  "¿Qué te da miedo contarle a la gente, pero a mí no?",
  "¿Qué animal soy cuando tengo hambre?",
  "¿Qué día de la escuela volverías a vivir?",
  "¿Cuál es el mejor consejo que te han dado?",
  "¿Qué foto nuestra pondrías en la pared más grande de la casa?",
  "¿Qué haces cuando estás triste y nadie te ve?",
  "¿Qué sabor de agua serías?",
  "¿Qué me dirías si solo pudieras usar cinco palabras?",
  "¿Qué cosa cara te comprarías sin sentir culpa?",
  "¿Cómo te das cuenta de que estoy de malas?",
  "¿Qué fue lo primero que le contaste a alguien sobre mí?",
  "¿Qué quieres que recordemos de este mes?",
  "¿Playa con lluvia o bosque con sol? ¿Por qué?",
  "¿Qué te gustaba hacer de niña o de niño y ya no haces?",
  "¿Cuál es tu hora favorita del día?",
  "¿Qué nombre le pondrías a un perro nuestro?",
  "¿Qué cita repetirías igualita?",
  "¿Qué te gustaría que te preguntara más?",
  "¿Qué cosa haces igualito a tu mamá o a tu papá?",
  "¿Qué te da paz?",
  "Si escribieras un libro, ¿de qué sería?",
  "¿Qué te gusta de cómo discutimos y qué cambiarías?",
  "¿Qué mensaje mío tienes guardado?",
  "¿Cuál es la mejor salsa y no aceptas discusión?",
  "¿Qué momento de los dos contarías en nuestra boda?",
  "¿Qué quieres aprender este año?",
  "¿Qué cosa sencilla te arregla el día?",
  "¿Qué crees que hago cuando no estoy contigo?",
  "¿Qué te gustaría que te dijera antes de dormir?",
  "¿Qué rincón de tu cuarto te gusta más?",
  "¿Qué es lo más raro que has soñado de nosotros?",
  "¿A quién quieres que conozca?",
  "¿Qué ropa mía te robarías para siempre?",
  "¿Qué te hace sentir orgullo de ti?",
  "¿Cuál sería nuestro puesto de comida y qué venderíamos?",
  "¿Qué quieres que haga cuando te enojes?",
  "¿Qué aroma tendría una vela que se llamara como nosotros?",
  "¿Qué has aprendido de ti este mes?",
  "¿Cuál es tu plan ideal para un día de lluvia?",
  "¿Qué te gustaría cocinar conmigo?",
  "¿Qué canción no puedes oír sin cantar?",
  "¿Qué tendría que haber en nuestra casa, sí o sí?",
  "¿Qué fue lo último que te dio ternura?",
  "¿Cómo sería un día perfecto que no cueste nada?",
  "¿Qué haríamos si nos quedamos sin luz toda la noche?",
  "¿Cuál es la palabra que más usas y no te das cuenta?",
  "¿Qué juego de mesa ganarías siempre?",
  "¿Qué te gusta de cómo te quiero?",
  "¿Qué te gustaría que hiciéramos en nuestro próximo mes juntos?",
  "¿Qué cosa te gustaría no volver a hacer nunca?",
  "¿Cuál ha sido tu mejor cumpleaños?",
  "¿Qué fue lo más difícil de la semana y cómo saliste?",
];
