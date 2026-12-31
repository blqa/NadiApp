import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { existsSync, readFileSync } from "node:fs";

const ruta = (p: string) => fileURLToPath(new URL(p, import.meta.url));

/* En desarrollo, /contenido/* sale de la carpeta contenido/ de la raíz del repo
   (es la que se edita a mano en GitHub). */
const contenido = (): Plugin => ({
  name: "contenido",
  configureServer(s) {
    s.middlewares.use((req, res, sig) => {
      const m = /^\/contenido\/([\w.-]+)/.exec(req.url ?? "");
      if (!m) return sig();
      const f = ruta("../contenido/" + m[1]);
      if (!existsSync(f)) return sig();
      res.setHeader("content-type", "text/javascript; charset=utf-8");
      res.end(readFileSync(f));
    });
  },
});

export default defineConfig(({ mode }) => ({
  base: "./",
  plugins: [react(), contenido()],
  resolve: {
    alias: {
      // "prueba" usa datos inventados en memoria: sirve para ver la app sin entrar a Firebase
      "@nube": ruta(mode === "prueba" ? "./src/nube/prueba.ts" : "./src/nube/firebase.ts"),
      "@": ruta("./src"),
    },
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
    assetsDir: "app",
    target: ["safari16", "chrome105"],
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      input: { nadiapp: ruta("./index.html"), agenda: ruta("./agenda2027/index.html") },
      output: {
        manualChunks(id: string) {
          if (id.includes("node_modules/@firebase") || id.includes("node_modules/firebase")) return "firebase";
          if (/node_modules\/(react|react-dom|scheduler)\//.test(id)) return "react";
          if (/node_modules\/(motion|framer-motion|motion-dom|motion-utils)\//.test(id)) return "motion";
        },
      },
    },
  },
}));
