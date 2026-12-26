# Cómo está hecha NadiApp

Es una sola app: **TypeScript + React + Vite**, con animaciones de `motion`.
La idea es un mirador: el cielo de la pantalla de Hoy es el de la Ciudad de
México a esa hora, con el sol, la luna y el clima de verdad, y una estrella
por cada día juntos.

## Correrla y publicarla

```bash
cd src-nadiapp
npm install
npm run prueba     # con datos inventados, sin tocar Firebase
npm run build      # compila y deja todo listo en la raíz del repo
```

Después de `npm run build` se sube todo a `main` y GitHub Pages lo publica en
nadiapp.site en uno o dos minutos. No hay que editar a mano `index.html`,
`app/`, `sw.js` ni las páginas viejas: los escribe `publicar.mjs`.

En `npm run prueba` se cambia de persona con `?como=Luis` o `?como=nadie`, y de
clima con `&clima=61`.

## Dónde está cada cosa (`src/`)

| Carpeta | Qué tiene |
|---|---|
| `App.tsx` | La lista de pantallas y a qué pestaña pertenece cada una |
| `estilos/base.css` | Colores, letras, botones, hojas. Para cambiar un color, se cambia ahí |
| `cielo/` | El cielo, los volcanes, la ciudad y las flores de temporada |
| `hoy/` | La pantalla de inicio y la pregunta del día |
| `corazon/` | Lo que sale del botón del corazón: notas, dibujos, ramos, ánimos, buzón |
| `nosotros/biblio/` | Subir y leer libros (PDF, Word, EPUB, texto), portadas y cuentos con voz |
| `nosotros/` | Historia, cartas, biblioteca, mapa, canciones, razones, vales, sueños, números |
| `jugar/` | Granjita, hijitos, ruleta, esto o aquello, prado, personalidad |
| `jugar/esto/preguntas.ts` | Las preguntas de esto o aquello. Las nuevas van **al final** de la lista, porque las respuestas se guardan por número |
| `jugar/hijito.ts`, `ropa.ts`, `Cuartos.tsx`, `tesoros.tsx` | Especies, colores, comida, ropa, lugares y tesoros de los hijitos |
| `yo/` | El cuarto: LuNad, NaDinero, deseos, películas, diario y ajustes |
| `dormir/` | Los sonidos para dormir. `motor.ts` explica cómo siguen sonando con el teléfono bloqueado |
| `util/suena.ts` | Los sonidos de los botones (se prenden en Ajustes) |
| `avisos/` | Los avisos del teléfono: prenderlos, escoger cuáles y avisarle al otro (`contarle`). Quien los manda está en `/avisos-cloudflare` |
| `nube/` | Firebase. `prueba.ts` es la nube de mentiras para probar |

Las fuentes de los textos (historia, cartas, poemas, libros) están en
`/contenido/datos.js` y `/contenido/libros.js`. Se pueden editar directo en
GitHub: la app los lee cada vez que abre, sin compilar.

## Si algo se queda atorado en un teléfono

La app se guarda para abrir sin internet (`sw.js`). Cada versión nueva borra a
la anterior. Si alguna vez hiciera falta quitarlo, basta con publicar un
`sw.js` que diga `self.registration.unregister()`.
