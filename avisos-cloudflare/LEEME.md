# El cartero de NadiApp

Es el programita que hace sonar el teléfono cuando uno le manda algo al otro.
Vive en la cuenta de Cloudflare de Luis, en el plan gratis:

- **Nombre:** `nadiapp-avisos` (dash.cloudflare.com → Workers)
- **Dirección:** https://nadiapp-avisos.godsplan.workers.dev
  (si está bien, dice “El cartero de NadiApp está despierto”)

## Cómo funciona

1. Al prender los avisos, el teléfono da una dirección para mandarle avisos y
   la app se la pasa al cartero.
2. Cuando alguien guarda algo para el otro, la app le dice al cartero qué es
   (“una carta”, “un vale”…). **Nunca le dice qué dice.**
3. El cartero revisa que quien pide tenga la sesión de Nadia o de Luis, arma
   la frase, la cifra y se la manda a Apple o a Google, que la hacen sonar.

También guarda de qué quiere avisos cada quien, las horas de silencio y lo que
toca avisar después: una cápsula que se abre (8:30 de la mañana) o un hijito
que regresa de su paseo.

## Qué guarda

En su propia base de datos (un Durable Object llamado `Casa`): las direcciones
de los teléfonos, los gustos de cada quien y la lista de lo que falta avisar.
Nada de cartas, notas ni fotos: eso sigue en Firebase.

## La llave

Para firmar los avisos usa una llave que se creó en Cloudflare y está guardada
ahí como secreto (`LLAVE`). No está en GitHub ni se puede ver. La mitad pública
está en `src-nadiapp/src/avisos/cartero.ts`. Si algún día se cambia la llave,
hay que cambiar las dos, y cada teléfono se vuelve a apuntar solo al abrir la app.

## Cambiar algo

Las frases están en `TIPOS`, al principio de `worker.js`. Después de editar hay
que volver a subirlo a Cloudflare (conservando el secreto `LLAVE` y la clase
`Casa`); subirlo a GitHub no basta.

## Quitarlo

Se borra `nadiapp-avisos` en Cloudflare. La app sigue funcionando igual, solo
que ya no suena el teléfono.
