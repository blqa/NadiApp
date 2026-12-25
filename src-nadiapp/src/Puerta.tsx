import { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, Eye, EyeOff } from "lucide-react";
import { Mirador } from "./cielo/Mirador";
import { doradasDe } from "./hoy/doradas";
import { diasJuntos } from "./util/fechas";
import { CORREOS, entrar, pista, porqueNoEntro, type Nombre } from "./nube/sesion";
import { Quien } from "./piezas/comunes";
import "./puerta.css";

/** La entrada: ¿eres Nadia o Luis? y tu contraseña */
export function Puerta({ esperando }: { esperando: boolean }) {
  const [quien, setQuien] = useState<Nombre | null>(null), [ver, setVer] = useState(false), [ocupado, setOcupado] = useState(false), [error, setError] = useState("");
  const campo = useRef<HTMLInputElement>(null), estrellas = useMemo(() => doradasDe([]), []);
  const conocido = esperando && pista();

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    const clave = campo.current!.value;
    if (!quien) return;
    if (!clave) { setError("Escribe tu contraseña."); return; }
    setOcupado(true); setError("");
    try { await entrar(quien, clave); }
    catch (er) { setError(porqueNoEntro(er)); setOcupado(false); campo.current?.select(); }
  }
  return (
    <main className="puerta">
      <Mirador dias={diasJuntos().total} doradas={estrellas} alto="100%" quieto>
        <h1>{conocido ? `Hola, ${conocido}` : "NadiApp"}</h1>
      </Mirador>
      <motion.div className="umbral" layout transition={{ type: "spring", damping: 30, stiffness: 320 }}>
        <AnimatePresence mode="popLayout" initial={false}>
          {esperando ? (
            <motion.div key="e" className="espera" exit={{ opacity: 0 }} role="status" aria-label="Abriendo"><i /><i /><i /></motion.div>
          ) : !quien ? (
            <motion.div key="q" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -30 }}>
              <h2>¿Quién eres?</h2>
              <div className="personas">
                {(Object.keys(CORREOS) as Nombre[]).map(n => (
                  <button key={n} type="button" className={n.toLowerCase()} onClick={() => { setQuien(n); setError(""); setTimeout(() => campo.current?.focus(), 120); }}>
                    <Quien n={n} tam="3.6rem" /><span>{n}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          ) : (
            <motion.form key="c" onSubmit={enviar} noValidate initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 40 }} data-yo={quien.toLowerCase()}>
              <div className="de-quien">
                <button type="button" className="redondo" onClick={() => setQuien(null)} aria-label="Elegir a otra persona"><ChevronLeft strokeWidth={2.400} /></button>
                <h2>Hola, {quien}</h2>
              </div>
              <input type="email" name="usuario" autoComplete="username" value={CORREOS[quien]} readOnly hidden />
              <motion.div className="clave" key={error} animate={error ? { x: [0, -9, 8, -5, 3, 0] } : {}} transition={{ duration: .36 }}>
                <input ref={campo} className="caja" type={ver ? "text" : "password"} name="clave" autoComplete="current-password" placeholder="Tu contraseña" aria-label="Tu contraseña" enterKeyHint="go" autoCapitalize="none" autoCorrect="off" />
                <button type="button" className="redondo" onClick={() => setVer(v => !v)} aria-label={ver ? "Ocultar la contraseña" : "Ver la contraseña"}>{ver ? <EyeOff /> : <Eye />}</button>
              </motion.div>
              <p className="mal" role="alert">{error}</p>
              <button className="boton ancho" type="submit" disabled={ocupado}>{ocupado ? "Entrando…" : "Entrar"}</button>
            </motion.form>
          )}
        </AnimatePresence>
      </motion.div>
    </main>
  );
}
