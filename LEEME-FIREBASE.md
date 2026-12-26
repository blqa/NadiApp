# Firebase de NadiApp (proyecto `nadiapp-b44ae`)

Todo NadiApp usa **una sola sesión**: al abrirla aparece
“¿Quién eres?”, eliges **Nadia** o **Luis** y escribes tu contraseña.
Luis es el admin (por ejemplo, puede leer los libros de la Biblioteca
que todavía no se abren).

La configuración de Firebase en el código es pública a propósito.
Lo que protege los datos son **las reglas** (`firestore.rules`).

## Lo que hay que hacer una sola vez (https://console.firebase.google.com)

1. Entra al proyecto **nadiapp-b44ae**.
2. **Authentication → Sign-in method**: que esté activado **Correo electrónico/Contraseña**.
3. **Authentication → Users**: tienen que existir estas dos cuentas:
   - `nadia@godsplan.site`
   - `luis@godsplan.site`

   Si alguna no existe, dale **Add user**, escribe el correo y su contraseña.
   (Son correos de mentira: solo sirven como usuario, nunca llega nada ahí.)
4. **Firestore Database → Reglas**: borra todo, pega completo el archivo
   `firestore.rules` y dale **Publicar**.
5. Listo. Ya no se pueden crear cuentas nuevas desde la página.

## Si no te acuerdas de una contraseña

Firebase no deja cambiarla desde la consola para estos correos de mentira.
Opciones: borrar el usuario y crearlo otra vez con la misma dirección
(ojo: lo guardado “de esa persona” en LuNad y Películas queda con la cuenta
vieja), o pedirle a Claude que haga una página temporal para cambiarla
estando dentro de la sesión.

## Qué guarda cada pantalla

| Pantalla | Dónde lo guarda en Firestore | Quién lo ve |
|---|---|---|
| LuNad | `artifacts/1:458286198231:web:…/users/{uid}/…` (`settings`, `cycles`, `logs`) | Solo su dueña |
| Diario | `artifacts/nadiapp/users/{uid}/diario` | Solo quien lo escribe |
| Regalos en secreto (Deseos) | `artifacts/nadiapp/users/{uid}/secretos` | Solo quien lo marca |
| Películas | `artifacts/nadiapp-b44ae/users/{uid}/ratings` y `…/public/data/community_ratings` | Los dos |
| Match y "Por ver" | `artifacts/nadiapp/public/data/pelis_match` y `pelis_ver` | Los dos |
| Deseos | `artifacts/nadiwish/public/data/deseos` | Los dos |
| NaDinero | `artifacts/finanad/public/data/estado/nadia` (un solo documento) | Los dos |
| Personalidad | `artifacts/personalidad/public/data/resultados/{Nadia o Luis}` | Los dos |
| Buzón, "pienso en ti", pregunta del día | `buzon`, `pienso`, `respuestas` | Los dos |
| Sueños y canciones de antes | `compartido/suenos`, `compartido/dedicadas` | Los dos |
| Granjita e hijitos | `granjita/…`, `hijitos/{id}` | Los dos |
| Recuerdos, fotos, cartas, ánimos, vales, razones, canciones, juegos | `artifacts/nadiapp/public/data/…` | Los dos |
| Cambios a los lugares del mapa | `artifacts/nadiapp/public/data/lugares/historia` (los de un recuerdo, en el propio recuerdo) | Los dos |
| Libros y cuentos que suben | `…/biblioteca/{id}` (la portada), `…/biblioteca_texto` (el texto, en pedazos) | Los dos; los que tienen fecha se abren ese día |
| Cuentos grabados con su voz | `…/biblioteca_voces` y `…/biblioteca_voz` (el audio, en pedazos) | Los dos |
| La carta de Detrás del código | `…/textos/detras` | Los dos |
| Esto o aquello | `…/juegos/esto_dias` (las 10 de cada día), `…/juegos/estoaquello` (respuestas), `…/juegos/esto_adivina` | Los dos |
| Diario y tesoros de los hijitos | `…/hijitos_diario/{id}` | Los dos |
| Invitación (`invite.html`) | Nada, y **no pide sesión** | Quien tenga el enlace |

Las fotos se achican en el teléfono antes de subirse y se guardan en
Firestore (`…/fotos/{id}`), así que no hace falta activar Storage.

## Los avisos del teléfono

No viven en Firebase sino en un programita de Cloudflare: está explicado en
`avisos-cloudflare/LEEME.md`. Usa la misma sesión de Firebase para saber
quién pide, así que solo funciona con las cuentas de Nadia y Luis.
