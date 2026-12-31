/* Pasa la app ya compilada (dist/) a la raíz del repo, que es lo que
   publica GitHub Pages en nadiapp.site. Se corre solo con  npm run build. */
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const aqui = dirname(fileURLToPath(import.meta.url)), raiz = join(aqui, ".."), dist = join(aqui, "dist");
if (!existsSync(join(dist, "index.html"))) throw new Error("Falta dist/: corre  npm run build");

/* 1. La app */
rmSync(join(raiz, "app"), { recursive: true, force: true });
cpSync(join(dist, "app"), join(raiz, "app"), { recursive: true });
for (const f of ["index.html", "manifest.webmanifest"]) cpSync(join(dist, f), join(raiz, f));
/* La agenda de Nadia: su propia app en /agenda2027/, con su ícono para la pantalla de inicio */
rmSync(join(raiz, "agenda2027"), { recursive: true, force: true });
cpSync(join(dist, "agenda2027"), join(raiz, "agenda2027"), { recursive: true });

/* 2. Lo que se guarda en el teléfono para abrir sin internet */
const sirve = f => !/latin-ext|vietnamese|cyrillic|greek/.test(f);
const todos = readdirSync(join(raiz, "app")).filter(sirve).sort().map(f => `./app/${f}`), sonidos = todos.filter(f => f.endsWith(".mp3")), archivos = todos.filter(f => !f.endsWith(".mp3") && !f.startsWith("./app/pdf")); // los sonidos y el lector de PDF pesan: se bajan solo si se usan
const contenido = readdirSync(join(raiz, "contenido")).filter(f => f.endsWith(".js")).map(f => `./contenido/${f}`);
const huella = createHash("sha256"); for (const f of ["./index.html", "./agenda2027/index.html", ...archivos]) huella.update(readFileSync(join(raiz, f)));
const version = huella.digest("hex").slice(0, 10);
writeFileSync(join(raiz, "sw.js"), readFileSync(join(dist, "sw.js"), "utf8").replace("__VERSION__", version).replace('["__ARCHIVOS__"]', JSON.stringify([...archivos, ...contenido, "./manifest.webmanifest"])).replace('["__SONIDOS__"]', JSON.stringify(sonidos)));

/* 3. Las direcciones de antes siguen funcionando: mandan a su pantalla nueva */
const VIEJAS = {
  "lunad.html": "luna", "nadinero.html": "nadinero", "granjita.html": "granjita", "hijitos.html": "hijitos", "personalidad.html": "personalidad",
  "peliculas.html": "pelis", "pelitest.html": "pelis", "wishlist.html": "deseos", "cumple28.html": "cumple", "escritos/index.html": "cartas",
  "nadiayluis/index.html": "nosotros", "nadiayluis/historia.html": "historia", "nadiayluis/cartas.html": "cartas", "nadiayluis/biblioteca.html": "biblioteca",
  "nadiayluis/mapa.html": "mapa", "nadiayluis/razones.html": "razones", "nadiayluis/canciones.html": "canciones", "nadiayluis/suenos.html": "suenos",
  "nadiayluis/numeros.html": "numeros", "nadiayluis/hoy.html": "pregunta", "nadiayluis/buzon.html": "buzon", "nadiayluis/secreto.html": "codigo", "nadiayluis/ramo.html": "prado",
};
for (const [archivo, ruta] of Object.entries(VIEJAS)) {
  const a = `${archivo.includes("/") ? "../" : "./"}#/${ruta}`, destino = join(raiz, archivo);
  // los ramos que ya se habían mandado llevan las flores dentro del enlace
  const ir = ruta === "prado" ? `var r=/r=[\\w-]+/.exec(location.hash);location.replace("${a}"+(r?"/"+r[0]:""))` : `location.replace("${a}")`;
  mkdirSync(dirname(destino), { recursive: true });
  writeFileSync(destino, `<!doctype html>
<html lang="es">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>NadiApp</title>
<script>${ir}</script>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#efedf8;color:#2b2147;font:600 1.1rem system-ui,sans-serif}a{color:#c2255c}</style>
<p>Esto ahora vive dentro de la app. <a href="${a}">Abrir NadiApp</a></p>
</html>
`);
}
const peso = archivos.reduce((n, f) => n + statSync(join(raiz, f)).size, 0);
console.log(`✓ Publicada la versión ${version}: ${archivos.length} archivos, ${(peso / 1048576).toFixed(1)} MB, y ${sonidos.length} sonidos aparte`);
