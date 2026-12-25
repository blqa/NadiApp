import { createRoot } from "react-dom/client";
import { cargarDatos } from "./contenido";
import { App } from "./App";
import "./util/instalar";
import "./estilos/base.css";
import "./estilos/pc.css";

const raiz = createRoot(document.getElementById("app")!);
cargarDatos()
  .then(() => raiz.render(<App />))
  .catch(() => raiz.render(
    <div className="pagina centro" style={{ display: "grid", placeContent: "center", justifyItems: "center", gap: "1rem" }}>
      <h1>No hay internet</h1>
      <p className="tenue">Revisa tu conexión y vuelve a abrir la app.</p>
      <button className="boton" type="button" onClick={() => location.reload()}>Reintentar</button>
    </div>,
  ));

// Para que abra rápido y también sin internet
if ("serviceWorker" in navigator && import.meta.env.PROD && import.meta.env.MODE !== "prueba") {
  addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
}
