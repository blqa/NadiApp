/* El regalo de cumpleaños de Nadia: la carta y el boleto que se voltea */
import { useRef, useState } from "react";
import { motion } from "motion/react";
import { Music, Pause } from "lucide-react";
import { Cabeza } from "@/piezas/comunes";
import { avisar } from "@/piezas/avisos";
import { chispas } from "@/piezas/chispas";
import { foto } from "@/contenido";
import { ir } from "@/ruta";
import { toque } from "@/util/toque";
import "./cumple.css";

const ORO = ["#d4af37", "#f3d677", "#fbf0d9", "#e6b2a6", "#ffd700"], CANCION = "https://docs.google.com/uc?export=download&id=1ezlf9g26wmG5uWrB6uOkRfHvH_jY-pUb";
export default function Cumple() {
  const [vuelta, setVuelta] = useState(false), [suena, setSuena] = useState(false), audio = useRef<HTMLAudioElement>(null);
  const girar = () => { toque([10, 40, 18]); setVuelta(!vuelta); if (!vuelta) for (let i = 0; i < 6; i++) setTimeout(() => chispas(innerWidth * (.12 + Math.random() * .76), innerHeight * (.35 + Math.random() * .3), { cuantas: 16, formas: ["papel", "estrella", "papel"], colores: ORO, fuerza: 1.2 }), 260 + i * 130); };
  const musica = () => { const a = audio.current!; if (!a.paused) { a.pause(); setSuena(false); } else a.play().then(() => setSuena(true), () => avisar("La canción no cargó")); };
  return (
    <main className="pagina cumple">
      <div className="portada-c"><img src={foto("https://i.imgur.com/zmiN40B.jpeg", "h")} alt="Nadia y Luis" onError={e => e.currentTarget.classList.add("rota")} />
        <Cabeza honda casa="codigo" derecha={<button type="button" className="redondo" onClick={musica} aria-label={suena ? "Pausar la música" : "Poner la música"}>{suena ? <Pause /> : <Music />}</button>} />
        <h1>¡Feliz cumpleaños, mi amor!</h1><p>Hoy celebramos a la mujer más increíble y el inicio de una nueva aventura juntos.</p></div>
      <audio ref={audio} loop preload="none" src={CANCION} onEnded={() => setSuena(false)} />
      <article className="carta-c"><i aria-hidden="true">N y L</i><p>Nadia, me encanta compartir la vida contigo. Amo nuestras risas, nuestras aventuras y cada momento que pasamos juntos. Para celebrar tu cumpleaños, quiero regalarte algo especial para que nos desconectemos de todo y solo disfrutemos nosotros dos.</p><footer>Con todo mi amor,<b>Luis Ángel</b></footer></article>
      <section className="seccion"><h2>Tu regalo</h2><p className="tenue" style={{ margin: "-.5rem 0 1.2rem" }}>{vuelta ? "Tócalo otra vez para voltearlo." : "Toca el boleto para ver a dónde vas."}</p>
        <button type="button" className="boleto-c" onClick={girar} aria-label={vuelta ? "Boleto: fin de semana en Morelos" : "Voltear el boleto"}>
          <motion.span className="gira-c" animate={{ rotateY: vuelta ? 180 : 0 }} transition={{ type: "spring", damping: 15, stiffness: 70 }}>
            <span className="frente-c"><small>Pase VIP dorado</small><strong>Nadia</strong><small>Número 26, primera clase</small><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 15.500v-1.700l-7.400-4.600V4.200a1.600 1.600 0 0 0-3.200 0v5L3 13.800v1.700l7.400-2.300v4.700l-2 1.500V21l3.600-1 3.600 1v-1.600l-2-1.500v-4.700Z" fill="currentColor" /></svg></span>
            <span className="atras-c"><b>Escapada de cumpleaños</b><dl><div><dt>Pasajera</dt><dd>Nadia</dd></div><div><dt>Destino</dt><dd>Fin de semana en Morelos</dd></div><div><dt>Incluye</dt><dd>Alberca privada, relajación total y gastos pagados</dd></div><div><dt>Acompañante</dt><dd>Luis Ángel, tu chofer, chef y novio</dd></div><div><dt>Salida</dt><dd>16 de octubre de 2026, 6 de la tarde</dd></div></dl></span>
          </motion.span></button></section>
      <button type="button" className="boton suave ancho" style={{ marginTop: "2rem" }} onClick={() => ir("historia")}>Ver todo lo que han vivido</button>
    </main>
  );
}
