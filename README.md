# NadiApp

La app de Nadia y Luis, en [nadiapp.site](https://nadiapp.site).

Es una sola app con una sola sesión: eliges quién eres, escribes tu contraseña
y ya. Se puede instalar en el teléfono y abre sin internet.

| Pestaña | Qué hay |
|---|---|
| **Hoy** | El cielo de la ciudad a esa hora, cómo anda cada quien, la pregunta del día, un recuerdo y lo que viene |
| **Nosotros** | Historia con fotos, cartas y cápsulas, biblioteca, razones, canciones, mapa, sueños, vales, números y el resumen del año |
| **El corazón** | Mandar un "pienso en ti", una nota, un dibujo o un ramo. Todo llega al buzón |
| **Jugar** | La granjita, los hijitos, atrapa la comida, ruleta de planes, esto o aquello, match de pelis, el prado y personalidad |
| **Tu cuarto** | LuNad, NaDinero, deseos, películas, ánimos, diario y ajustes |

## Qué hay en este repo

- `contenido/`: los textos (historia, cartas, razones, libros). **Esto es lo que se edita a mano.**
- `src-nadiapp/`: el código. Cómo correrlo y publicarlo: [LEEME.md](src-nadiapp/LEEME.md).
- `index.html`, `app/`, `sw.js`, `manifest.webmanifest`: la app ya compilada. No se editan a mano.
- `lunad.html`, `nadinero.html`, `nadiayluis/`, `escritos/`…: las direcciones de antes. Solo mandan a su pantalla nueva.
- `invite.html`: una invitación aparte. No pide sesión.
- `finanad/sincronizar-hoja.gs`: copia NaDinero a la hoja de Google "Mis pagos".
- `firestore.rules`: las reglas de seguridad. Cómo dejar Firebase listo: [LEEME-FIREBASE.md](LEEME-FIREBASE.md).

La versión anterior completa está en la rama `respaldo-antes-del-rediseno`.
