# NadiApp · nadiapp.site

Todo lo de Nadia y Luis en un solo sitio.

**Sesión única:** `sesion.js` pone la puerta “¿Eres Nadia o Luis?” en todas las páginas (menos `invite.html`). Luis es admin. Cómo dejar Firebase listo: [LEEME-FIREBASE.md](LEEME-FIREBASE.md).

| Ruta | Qué es | Antes estaba en |
|---|---|---|
| `/` | Menú de NadiApp | — |
| `/lunad` | Lunad: rastreador de ciclo | — |
| `/personalidad` | Mi Personalidad: tests MBTI, Eneagrama y Big Five (guarda en `artifacts/personalidad/public/data/resultados`) | — |
| `/nadinero` | NaDinero: créditos, gastos fijos, próximos pagos, quincenas y mes por mes (las mismas funciones que la hoja "Mis pagos"). Guarda en `artifacts/finanad/public/data/estado/nadia`. Para copiarlo a la hoja: `finanad/sincronizar-hoja.gs` | — |
| `/peliculas`, `/pelitest` | Mis Películas: tracker y comunidad | — |
| `/cumple28`, `/invite` | Páginas de cumpleaños e invitación | — |
| `/nadiayluis/` | Página "Nadia y Luis": historia, cartas, canciones, sueños, mapa, biblioteca, buzón | repo blqa/nadiayluis |
| `/escritos/` | Mis Escritos | repo blqa/nadiayluis-escritos |
