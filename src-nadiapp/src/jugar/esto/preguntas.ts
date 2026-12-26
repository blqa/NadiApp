/* El banco de ¿Esto o aquello?
   Cada pregunta se guarda por su NÚMERO: lo nuevo se agrega hasta abajo de todo (un tema nuevo al final),
   nunca en medio ni borrando, para que no se revuelvan las respuestas de los dos. */
export type Tema = "comida" | "dulce" | "amor" | "casa" | "viajes" | "finde" | "pantalla" | "loco" | "diario" | "futuro" | "ninez" | "dilema" | "estilo" | "mexico" | "dosdos";
export const TEMAS: Record<Tema, { n: string; en: string }> = {
  comida: { n: "Comida", en: "En comida" }, dulce: { n: "Dulces y bebidas", en: "En dulces y bebidas" }, amor: { n: "Amor", en: "En el amor" }, casa: { n: "Vivir juntos", en: "Viviendo juntos" }, viajes: { n: "Viajes", en: "Viajando" },
  finde: { n: "Fin de semana", en: "El fin de semana" }, pantalla: { n: "Pelis y música", en: "En pelis y música" }, loco: { n: "Puras locuras", en: "En locuras" }, diario: { n: "Día a día", en: "En el día a día" }, futuro: { n: "Futuro", en: "Pensando en el futuro" },
  ninez: { n: "De chiquitos", en: "En cosas de la infancia" }, dilema: { n: "Dilemas", en: "En dilemas" }, estilo: { n: "Estilo", en: "En estilo" }, mexico: { n: "Muy mexicano", en: "En lo mexicano" }, dosdos: { n: "Ustedes dos", en: "Hablando de ustedes" },
};
/* Las primeras 60, las de siempre, con su tema */
const DE_SIEMPRE: [string, string, Tema][] = [
  ["Playa", "Montaña", "viajes"], ["Tacos de pastor", "Sushi", "comida"], ["Mandar audios", "Mandar mensajes", "diario"], ["Dormir tarde", "Despertar temprano", "diario"], ["Peli en casa", "Ir al cine", "finde"], ["Lluvia", "Sol", "diario"], ["Café", "Chocolate caliente", "dulce"], ["Perritos", "Gatitos", "casa"],
  ["Abrazo largo", "Beso corto", "amor"], ["Cocinar", "Pedir a domicilio", "comida"], ["Planear todo", "Ver qué sale", "diario"], ["Maruchan", "Carl's Jr.", "comida"], ["Correr", "Caminar", "finde"], ["Regalo hecho a mano", "Regalo comprado", "amor"], ["Pedir perdón primero", "Esperar a que se pase", "amor"], ["Concierto", "Museo", "finde"],
  ["Dulce", "Salado", "dulce"], ["Dormir de cucharita", "Cada quien su lado", "amor"], ["Six Flags", "Balneario", "finde"], ["Leer", "Ver una serie", "pantalla"], ["Foto posada", "Foto movida", "estilo"], ["Con chile", "Sin chile", "comida"], ["Navidad", "Día de Muertos", "mexico"], ["Cantar en el coche", "Dormir en el coche", "viajes"],
  ["Casa con jardín", "Depa con vista", "futuro"], ["Boda grande", "Boda chiquita", "futuro"], ["Viajar en camión", "Viajar en avión", "viajes"], ["Mañanitas a las 12", "Mañanitas al despertar", "mexico"], ["Decir “te amo”", "Demostrarlo", "amor"], ["Ver el atardecer", "Ver el amanecer", "finde"], ["Palomitas de mantequilla", "Palomitas acarameladas", "dulce"], ["Terror", "Romance", "pantalla"],
  ["Calcetines puestos", "Pies al aire", "estilo"], ["Tres hijos", "Tres gatos", "futuro"], ["Guardar secretos", "Contar todo", "amor"], ["Llegar temprano", "Llegar justo", "diario"], ["Tortilla de maíz", "Tortilla de harina", "comida"], ["Cobija pesada", "Ventilador", "casa"], ["Pueblo mágico", "Ciudad enorme", "viajes"], ["Escribir cartas", "Recibir cartas", "amor"],
  ["Bailar", "Ver bailar", "pantalla"], ["Juegos de mesa", "Videojuegos", "finde"], ["Ducha larga", "Ducha rápida", "diario"], ["Helado en invierno", "Sopa en verano", "dulce"], ["Mil fotos", "Ninguna, solo vivirlo", "viajes"], ["Sorpresas", "Saber todo antes", "amor"], ["Pan de muerto", "Rosca de Reyes", "mexico"], ["Ir en Metro", "Ir en Uber", "diario"],
  ["Hablar en la noche", "Hablar en la mañana", "dosdos"], ["Domingo de cama", "Domingo de calle", "finde"], ["Pizza", "Hamburguesa", "comida"], ["El mar de noche", "El bosque de día", "viajes"], ["Un tatuaje juntos", "Un viaje juntos", "dosdos"], ["Ganar", "Que ganes tú", "dosdos"], ["Quesadilla con queso", "Quesadilla sin queso", "mexico"], ["Pasado: revivir un día", "Futuro: ver un día", "dilema"],
  ["Playera suya", "Sudadera suya", "estilo"], ["Cumplir en fiesta", "Cumplir en familia", "finde"], ["Apodos cursis", "Apodos chistosos", "dosdos"], ["Primera cita otra vez", "Primer beso otra vez", "dosdos"],
];
/* Lo demás, por tema.  esto|aquello */
const MAS: [Tema, string][] = [
["comida", `Chilaquiles verdes|Chilaquiles rojos
Bolillo|Telera
Tacos de suadero|Tacos de canasta
Ramen|Pozole
Pizza con piña|Pizza sin piña
Papas a la francesa|Papas de bolsa
Desayuno en la cama|Desayuno en la fonda
Limón en todo|Salsa en todo
Aguacate extra|Queso extra
Enchiladas|Flautas
Hot cakes|Huevos con frijoles
Comer despacio|Comer volando
Alitas|Boneless
Ensalada grande|Torta gigante
Mariscos|Carne asada
Pasta con crema|Pasta con tomate
Compartir plato|Cada quien su plato
Sobras de ayer|Algo recién hecho
Sopa de fideo|Sopa de tortilla
Cocinar juntos|Que cocine uno solo
Buffet|A la carta
Comer viendo una serie|Comer platicando
Tacos a las 2 am|Cereal a las 2 am
Catsup|Mayonesa
Sándwich|Quesadilla
Pollo rostizado|Pollo frito
Arroz rojo|Arroz blanco
Cenar temprano|Cenar tardísimo
Picar de todo|Un solo platillo
Hot dog de la calle|Hot dog del cine
Esquites|Elote entero
Ir al súper con hambre|Ir al súper con lista
Comida china|Comida italiana
Tamal verde|Tamal de rajas
Birria|Barbacoa
Orilla de la pizza sí|Orilla de la pizza no
Pedir lo de siempre|Probar algo nuevo
Robarle papas al otro|Pedir papas dobles`],
["dulce", `Dona de chocolate|Dona glaseada
Helado en cono|Helado en vaso
Pastel de chocolate|Pastel de tres leches
Agua de jamaica|Agua de horchata
Gomitas|Chocolates
Flan|Gelatina
Pay de queso|Pay de limón
Refresco|Agua simple
Galletas suavecitas|Galletas crujientes
Malteada|Frappé
Té|Café
Mazapán|Paleta de caramelo
Concha de chocolate|Concha de vainilla
Churros con cajeta|Churros con chocolate
Nieve de limón|Helado de vainilla
Chocolate amargo|Chocolate blanco
Brownie calientito|Pastel frío
Algodón de azúcar|Manzana acaramelada
Fresas con crema|Plátano con lechera
Paleta de hielo|Paleta de crema
Café con leche|Café negro
Bubble tea|Licuado de plátano
Pastel de cumpleaños|Pay de cumpleaños
Dulce enchilado|Dulce dulce
Merengues|Alegrías
Nutella|Cajeta
Postre antes de comer|Postre después de comer
Lamer la cuchara|Lamer la tapa del yogurt
Crepa dulce|Crepa salada
Hielo extra|Sin hielo
Cereal con leche|Cereal solito
Tascalate|Champurrado
Chicle de menta|Chicle de frutas
El último pedazo es mío|El último pedazo es tuyo`],
["amor", `Tomarse de la mano|Ir abrazados
Beso en la frente|Beso en la mejilla
Flores|Chocolates
Carta a mano|Mensaje larguísimo
Cita elegante|Cita en pants
Decirlo primero|Que me lo digan
Serenata|Playlist dedicada
Buenos días bonitos|Buenas noches bonitas
Celos chiquitos|Cero celos
Presumirnos|Guardarnos
Mil detalles chiquitos|Un detallote
Que me cuiden enfermo|Cuidar al otro
Hablar del problema ya|Hablarlo mañana
Reconciliarse con comida|Reconciliarse con abrazos
Quedarse callados juntos|Hablar de todo
Mirarse fijo|Reírse a carcajadas
Amor a primera vista|Amor de poquito a poco
Dormir abrazados|Despertar abrazados
Beso bajo la lluvia|Beso en el elevador
Hacer reír|Hacer sentir seguro
Llamada|Videollamada
Regalar algo útil|Regalar algo cursi
Aniversario a lo grande|Aniversario tranquilito
Oler su perfume|Oír su voz
Cosquillas|Masaje
Que me peinen|Que me rasquen la espalda
Extrañar tantito|Verse diario
Foto en la cartera|Foto de fondo de pantalla
Apapacho sin razón|Apapacho cuando hace falta
Decir la verdad aunque duela|Decirla con cuidado
Bailar en la cocina|Bailar en una fiesta
Mirar las estrellas|Mirar la lluvia
Un beso largo|Diez besitos
Que me lean la mente|Que me pregunten
Cita sorpresa|Cita planeada
Escuchar|Aconsejar`],
["casa", `Lavar trastes|Barrer
Tender la cama|Dejarla así
Lado de la pared|Lado de la orilla
Una almohada|Cuatro almohadas
Cortinas abiertas|Cortinas cerradas
Muchas plantas|Muchos cuadros
Refri lleno|Alacena llena
Silencio total|Música de fondo
Casa ordenada|Casa vivida
Sala grande|Cocina grande
Despertador fuerte|Despertador suavecito
Ropa doblada|Ropa en la silla
Tele en el cuarto|Cuarto sin tele
Cobijas aparte|Una sola cobija
Lavar los domingos|Lavar cuando ya no hay
Luz blanca|Luz amarillita
Hacer el súper juntos|Pedir el súper
Baño con música|Baño en silencio
Paredes blancas|Paredes de colores
Sillón gigante|Cama gigante
Perro en la cama|Perro en su camita
Invitar gente|Nadie, solo nosotros
Desayunar juntos|Cenar juntos
Tapete peludo|Piso frío
Incienso|Velas
Un cuarto para jugar|Un cuarto para leer
Cocinar yo, lavas tú|Cocinas tú, lavo yo
Vecinos amigos|Vecinos desconocidos
Azotea|Patio
Guardar todo|Tirar lo que no sirve
Mudarse a otra ciudad|Quedarse cerca de la familia
Casa vieja con historia|Casa nueva
Control remoto tuyo|Control remoto mío
Ventana abierta al dormir|Ventana cerrada al dormir`],
["viajes", `Mochila|Maleta
Hotel bonito|Cabaña perdida
Japón|Italia
Nueva York|París
Carretera|Vuelo largo
Ventanilla|Pasillo
Playa vacía|Playa con fiesta
Acampar|Glamping
Itinerario por horas|Caminar sin rumbo
Oaxaca|Yucatán
Nieve|Desierto
Comer en la calle|Comer en restaurante famoso
Viaje de un mes|Diez viajes cortos
Museo de arte|Zoológico
Crucero|Tren
Souvenirs|Puras fotos
Viajar en pareja|Viajar con amigos
Ver ballenas|Ver luciérnagas
Cascada|Alberca
Lago|Río
Disney|Universal
Selva|Bosque
Dormir en hamaca|Dormir en litera
Salir a las 5 am|Salir a mediodía
Globo aerostático|Paracaídas
Mapa de papel|GPS
Pueblito con neblina|Pueblito con sol
Grutas|Pirámides
Playlist del camino|Platicar todo el camino
Aurora boreal|Eclipse total
Regresar al mismo lugar|Ir siempre a uno nuevo
Cuetzalan otra vez|Huasca otra vez
Maleta hecha días antes|Maleta la misma noche
Tirolesa|Caballo
Isla desierta|Ciudad que no duerme
Canadá|Argentina`],
["finde", `Tianguis|Plaza comercial
Picnic|Restaurante
Fiesta|Maratón de series
Boliche|Karaoke
Parque|Centro histórico
Siesta|Salir a caminar
Bici|Patines
Feria|Circo
Desvelarse|Levantarse temprano
Ver el futbol|Jugar futbol
Rompecabezas|Lotería
Cita de café|Cita de helados
Museo gratis|Cine de miércoles
Plan con amigos|Plan de dos
Limpiar la casa|Hacerse güey
Tianguis de pulgas|Librería
Lucha libre|Teatro
Fogata|Parrillada
Obra de teatro|Stand up
Nadar|Escalar
Ir al mirador|Ir al acuario
Escape room|Casa del terror
Hacer pan|Hacer sushi
Pintar|Tomar fotos
Karaoke en casa|Karaoke en un bar
Quedarse en pijama|Arreglarse aunque sea poquito
Visitar a la familia|Visitar un lugar nuevo
Domingo de futbol|Domingo de pelis
Sábado temprano|Sábado de noche
Trajinera|Bicitaxi
Correr 5K|Caminar 10 mil pasos
Curso nuevo|No hacer nada
Comprar plantitas|Comprar libros
Partido en el estadio|Partido en la sala`],
["pantalla", `Doblada|Con subtítulos
Pixar|Studio Ghibli
Comedia|Acción
Marvel|Star Wars
Cars|Toy Story
Stranger Things|Friends
Harry Potter|El Señor de los Anillos
Final feliz|Final inesperado
Llorar con una peli|Reír con una peli
Peli vieja|Estreno
Un capítulo diario|Toda la serie hoy
Banda|Pop
Rock|Reguetón
Corridos|Baladas
Canción triste|Canción para brincar
Audífonos|Bocina
Cantar en la regadera|Cantar en el Metro
Saberse la letra|Inventar la letra
Documental|Reality
Anime|Caricaturas
Papel de héroe|Papel de villano
Spoilers sí|Spoilers jamás
Hablar durante la peli|Silencio absoluto
Musical|Peli muda
Vinilo|Playlist
Concierto hasta adelante|Concierto sentados
Podcast|Música
TikTok|YouTube
Dormirse a media peli|Verla hasta los créditos
Shrek|Buscando a Nemo
Navidad: Mi pobre angelito|Navidad: El Grinch
Canción de los ochenta|Canción de este año
Leer el libro primero|Ver la peli primero
Luis Miguel|Juan Gabriel
Bailar cumbia|Bailar salsa
Orgullo y prejuicio|Diario de una pasión`],
["loco", `Volar|Ser invisible
Hablar con animales|Hablar todos los idiomas
Viajar al pasado|Viajar al futuro
Ser gigante|Ser chiquitito
Vivir en el mar|Vivir en las nubes
Tener cola|Tener orejas de gato
Dragón de mascota|Unicornio de mascota
Leer mentes|Mover cosas con la mente
Nunca dormir|Nunca tener hambre
Zombis|Extraterrestres
Ser un pato|Ser un pingüino
Un clon tuyo|Un robot que limpie
Llover tacos|Llover chocolate
Vivir en un castillo|Vivir en una nave
Reír como pato|Estornudar brillitos
Dedos de papas|Pelo de espagueti
Vivir en Minecraft|Vivir en una peli de Pixar
Ser famoso un día|Ser invisible un día
Pausar el tiempo|Regresar cinco minutos
Un elefante chiquito|Un hámster gigante
Pies de aleta|Manos de tenedor
Solo cantar para hablar|Solo bailar para caminar
Casa en un árbol|Casa bajo tierra
Nunca más pizza|Nunca más tacos
Saber cuándo te mienten|Siempre salir bien en las fotos
Sombra que habla|Reflejo que baila
Capa|Varita
Ser vampiro|Ser hombre lobo
Hablar con los bebés|Hablar con las plantas
Un minuto en la luna|Una hora en el fondo del mar
Sudar mayonesa|Llorar limonada
Piratas|Astronautas
Ganarle a un ganso|Correr del ganso
Que todo huela a pan|Que todo sepa a mango
Diez mil patitos|Una vaca filósofa`],
["diario", `Alarma única|Quince alarmas
Baño en la mañana|Baño en la noche
Contestar rápido|Contestar cuando puedo
Trabajar de día|Trabajar de noche
Llevar lunch|Comprar comida
Agenda|Todo en la cabeza
Batería al 100|Vivir al 5%
Elevador|Escaleras
Oficina|Desde casa
Lunes tranquilos|Viernes ligeros
Frío|Calor
Paraguas siempre|Mojarse
Efectivo|Tarjeta
Llamar|Escribir
Emojis|Stickers
Modo oscuro|Modo claro
Gastar en comida|Gastar en ropa
Ahorrar|Darse el gusto
Mañanas platicadoras|Mañanas en silencio
Hacer la tarea ya|Hacerla al final
Llavero con mil cosas|Una sola llave
Audios de 10 segundos|Audios de 5 minutos
Meme|Reel
Siesta de 20 minutos|Siesta de 3 horas
Caminar rápido|Caminar viendo todo
Apagar el cel|Nunca apagarlo
Lista de pendientes|Improvisar
Desayunar siempre|Solo café
Cumplir horarios|Hora mexicana
Otoño|Primavera
Verano|Invierno
Ruido de la ciudad|Puro silencio
Tomar agua|Acordarse en la noche
Mil pestañas abiertas|Una sola pestaña
Ordenar por color|Ordenar por tamaño`],
["futuro", `Ciudad|Pueblito
Negocio propio|Trabajo seguro
Coche|Moto
Vivir en otro país|Vivir en México
Boda en la playa|Boda en el campo
Un perro grande|Un perro chiquito
Muchos amigos|Pocos amigos
Ser jefe|Ser tu propio jefe
Casa propia primero|Viajar primero
Aprender a cocinar|Aprender a tocar guitarra
Envejecer en la playa|Envejecer en la montaña
Ser abuelitos cool|Ser abuelitos regañones
Luna de miel en Europa|Luna de miel en la playa
Biblioteca en casa|Cine en casa
Tener una cafetería|Tener una pastelería
Otro idioma|Otra carrera
Saber el futuro|Que sea sorpresa
Ser ricos y ocupados|Tener poquito y tiempo
Jardín con flores|Huerto con verduras
Dos hijos|Un hijo
Mamá o papá estricto|Mamá o papá consentidor
Vestido o traje blanco|De cualquier color
Votos escritos|Votos improvisados
Fiesta hasta amanecer|Fugarse a escondidas
Ahorrar para la casa|Ahorrar para un viajezote
Coche nuevo|Coche con historia
Un año sabático|Jubilarse antes
Escribir un libro|Salir en una peli
Tener alberca|Tener chimenea
Adoptar un gatito|Adoptar un perrito
Mudarse en enero|Mudarse sin fecha
Aprender a manejar juntos|Aprender a bailar juntos
Terminar la escuela|Poner el negocio
Casa cerca del trabajo|Casa cerca de la familia`],
["ninez", `Escondidas|Las traes
Dibujar|Armar cosas
Recreo|Clase de educación física
Lonchera|Comprar en la cooperativa
Muñecos|Peluches
Resbaladilla|Columpios
Piñata|Pastel
Papalote|Canicas
Reyes Magos|Santa
Caricaturas del sábado|Jugar en la calle
Mochila con ruedas|Mochila colgada
Colores|Plumones
Ser niño otra vez|Seguir de grande
Primaria|Secundaria
Dormir con la luz prendida|Dormir a oscuras
Miedo a los payasos|Miedo a la oscuridad
Trompo|Yoyo
Leche con chocolate|Leche con fresa
Jugar a la casita|Jugar a la guerra de agua
Brincolín|Alberca de pelotas
Estampas|Tazos
Festival de primavera|Kermés
Salir de árbol en la obra|Ser protagonista de la obra
Niño tranquilo|Niño travieso
Casa de los abuelos|Casa de los primos
Cuento antes de dormir|Canción antes de dormir
Matatena|Avioncito
Globo de helio|Burbujas de jabón
Olor a crayolas|Olor a plastilina
Disfraz de superhéroe|Disfraz de animal
Boing de mango|Frutsi congelado
Maestra regañona|Maestra que dejaba tarea
Sentarse adelante|Sentarse hasta atrás`],
["dilema", `Perder el celular|Perder la cartera
Decir siempre la verdad|Nunca poder decir que no
Solo dulce para siempre|Solo salado para siempre
Sin música|Sin películas
Sin internet un mes|Sin café un año
Llegar una hora antes|Llegar 20 minutos tarde
Saber todo|Ser feliz sin saber
Vivir 200 años|Vivir 80 increíbles
Ser el más listo|Ser el más chistoso
Perdonar rápido|Pensarlo mucho
Dar el consejo|Dar el abrazo
Frío para siempre|Calor para siempre
Tener razón|Tener paz
Un amigo de verdad|Mil conocidos
Olvidar un mal día|Recordar mejor los buenos
Suerte|Talento
Hablar de más|Quedarse callado
Un millón hoy|Diez mil al mes siempre
Comer lo mismo diario|Nunca repetir comida
Sin aire acondicionado|Sin calentador
Repetir tu mejor día|Vivir uno nuevo
Reírte cuando no debes|Llorar cuando no debes
Conocer a tu yo de niño|Conocer a tu yo de viejo
Ayudar en secreto|Que te lo agradezcan
Corazón|Cabeza
Arriesgarse|Ir a la segura
Trabajar en lo que amas|Ganar muchísimo
Ser puntual siempre|Nunca hacer fila
Cambiar el pasado|Asegurar el futuro
Que todos te oigan|Oír lo que dicen de ti
Escoger con volado|Escoger con lista
Pedir ayuda|Intentarlo solo
Una mentira piadosa|Una verdad incómoda`],
["estilo", `Tenis|Botas
Mezclilla|Pants
Negro|Colores
Pelo largo|Pelo corto
Lentes|Pupilentes
Gorra|Gorro
Anillos|Pulseras
Tatuaje chiquito|Tatuaje grande
Combinar outfits|Cada quien su onda
Suéter tejido|Chamarra de cuero
Perfume dulce|Perfume fresco
Oro|Plata
Playera lisa|Playera con dibujo
Rosa|Morado
Azul|Verde
Rojo|Vino
Reloj|Sin reloj
Pijama completa|Playera vieja
Calcetas largas|Calcetas cortas
Bolsa grande|Bolsa chiquita
Uñas de color|Uñas naturales
Arreglarse para nada|Arreglarse solo si toca
Disfraz en pareja|Disfraz distinto
Rayas|Cuadros
Sudadera con gorro|Sudadera sin gorro
Zapatos cómodos|Zapatos bonitos
Chongo|Pelo suelto
Selfie|Que alguien nos la tome
Foto en blanco y negro|Foto a color
Ropa de paca|Ropa de tienda
Aretes grandes|Aretes chiquitos
Planchar|Que se estire sola
Estrenar en Navidad|Estrenar en Año Nuevo`],
["mexico", `Posada|Cena de Navidad
Ponche|Chocolate con pan
Mole|Pozole
Mariachi|Norteño
Lotería|Dominó
Salsa verde|Salsa roja
Tianguis los domingos|Mercado entre semana
Pulque|Tepache
Día de Reyes|Día del Niño
Quesadillas de comal|Quesadillas fritas
15 de septiembre en el Zócalo|15 de septiembre en casa
Tacos de guisado|Tacos dorados
Chapultepec|Xochimilco
Cempasúchil|Nochebuena
Sope|Huarache
Alebrije|Catrina
Chamoy|Tajín
Torta ahogada|Torta de tamal
“Ahorita” en 5 minutos|“Ahorita” en 3 horas
Coyoacán|Roma
Pambazo|Gordita
Chelada|Agüita de sabor
Romeritos|Bacalao
Subir a la pirámide|Verla desde abajo
Doña Florinda|Don Ramón
Marimba|Banda
Piñata de estrella|Piñata de personaje
Dulces de la rosca|El muñequito de la rosca
Tacos con todo|Tacos sin cebolla
Puesto de siempre|Puesto nuevo
Ver la telenovela|Ver la lucha libre
Quincena: tacos|Quincena: ahorro
Tortas de la escuela|Tacos de la escuela
Regatear|Pagar lo que digan`],
["dosdos", `Ser los cursis|Ser los chistosos
Contar cómo nos conocimos|Guardarlo en secreto
Foto diaria|Foto solo en días especiales
Playeras iguales|Tenis iguales
Un perro juntos|Un negocio juntos
Que manejes tú|Que maneje yo
Escoger la peli tú|Escoger la peli yo
Pelear por comida|Pelear por la cobija
Mensaje al despertar|Mensaje al dormir
Yo hago el desayuno|Tú haces el desayuno
Nuestra canción lenta|Nuestra canción movida
Repetir Six Flags|Repetir el zoológico
Bailar pegados|Bailar haciendo el ridículo
Contarnos los sueños|Contarnos los chismes
Quién se duerme primero: yo|Quién se duerme primero: tú
Quién es más terco: yo|Quién es más terco: tú
Quién es más celoso: yo|Quién es más celoso: tú
Quién come más: yo|Quién come más: tú
Quién cocina mejor: yo|Quién cocina mejor: tú
Quién se ríe más feo: yo|Quién se ríe más feo: tú
Quién es más puntual: yo|Quién es más puntual: tú
Quién llora más en las pelis: yo|Quién llora más en las pelis: tú
Quién se enoja más rápido: yo|Quién se enoja más rápido: tú
Quién pide perdón primero: yo|Quién pide perdón primero: tú
Quién baila mejor: yo|Quién baila mejor: tú
Quién se acuerda de las fechas: yo|Quién se acuerda de las fechas: tú
Quién sobreviviría a los zombis: yo|Quién sobreviviría a los zombis: tú
Quién gasta más: yo|Quién gasta más: tú
Quién da los mejores abrazos: yo|Quién da los mejores abrazos: tú
Adoptar otro hijito|Consentir a los que hay
Un baile secreto|Un saludo secreto
Volver a ver Cars|Volver a comer Maruchan
Carta en papel|Carta en la app
Un fin de semana sin celular|Un fin de semana de puros juegos
Nos ganó la risa|Nos ganó el sueño
Que nos hagan una canción|Que nos hagan una peli`],
];
interface P { a: string; b: string; t: Tema }
export const BANCO: P[] = [...DE_SIEMPRE.map(([a, b, t]) => ({ a, b, t })), ...MAS.flatMap(([t, l]) => l.split("\n").map(x => { const [a, b] = x.split("|"); return { a, b, t }; }))];
/** En las de "quién es más…", yo para uno es tú para el otro: coinciden cuando eligen distinto */
export const alReves = (i: number) => /: yo$/.test(BANCO[i].a);
/** Otras que dependen de quién contesta: "que manejes tú" y "que maneje yo" son lo mismo */
const CRUZADAS = new Set(["Que manejes tú", "Escoger la peli tú", "Control remoto tuyo", "Cocinar yo, lavas tú", "Yo hago el desayuno", "El último pedazo es mío"]);
export const cruzada = (i: number) => alReves(i) || CRUZADAS.has(BANCO[i].a);
export const pregunta = (i: number) => (alReves(i) ? BANCO[i].a.replace(/: yo$/, "") : "");
/** Lo que va escrito en cada lado */
export const lados = (i: number, otro: string): [string, string] => (alReves(i) ? ["Yo", otro] : [BANCO[i].a, BANCO[i].b]);
export const iguales = (i: number, mia: number, suya: number) => (cruzada(i) ? mia !== suya : mia === suya);
/** Lo que se dice de alguien que eligió  v  */
export const dicho = (i: number, v: number) => (v ? BANCO[i].b : BANCO[i].a);

/* ---------- Un día perfecto con lo que coinciden ---------- */
export const DIA: { h: string; de: [string, string, string][] }[] = [
  { h: "En la mañana", de: [["Dormir tarde", "se despiertan tardísimo", "se levantan temprano"], ["Baño en la mañana", "se bañan con calma", "siguen en pijama"], ["Alarma única", "suena una sola alarma", "apagan quince alarmas"], ["Mañanas platicadoras", "platican todavía acostados", "no se hablan hasta despertar bien"]] },
  { h: "Para desayunar", de: [["Chilaquiles verdes", "chilaquiles verdes", "chilaquiles rojos"], ["Hot cakes", "hot cakes", "huevos con frijoles"], ["Café", "café", "chocolate caliente"], ["Concha de chocolate", "una concha de chocolate", "una concha de vainilla"], ["Desayuno en la cama", "desayuno en la cama", "desayuno en la fonda"]] },
  { h: "Salen a", de: [["Playa", "ver el mar", "subir una montaña"], ["Parque", "caminar por un parque", "perderse en el Centro"], ["Tianguis", "dar la vuelta al tianguis", "dar la vuelta a la plaza"], ["Concierto", "un concierto", "un museo"], ["Six Flags", "gritar en Six Flags", "nadar en un balneario"], ["Boliche", "jugar boliche", "cantar en un karaoke"], ["Bici", "andar en bici", "patinar"]] },
  { h: "Comen", de: [["Tacos de pastor", "tacos de pastor", "sushi"], ["Pizza", "una pizza completa", "hamburguesas"], ["Mariscos", "mariscos", "carne asada"], ["Alitas", "alitas", "boneless"], ["Maruchan", "una Maruchan como la primera", "Carl's Jr."], ["Ramen", "ramen", "pozole"]] },
  { h: "De postre", de: [["Fresas con crema", "fresas con crema", "plátano con lechera"], ["Pastel de chocolate", "pastel de chocolate", "tres leches"], ["Helado en cono", "un helado en cono", "un helado en vaso"], ["Churros con cajeta", "churros con cajeta", "churros con chocolate"], ["Dona de chocolate", "una dona de chocolate", "una dona glaseada"]] },
  { h: "Ya en la tarde", de: [["Ver el atardecer", "ven el atardecer", "prometen ver el amanecer"], ["Siesta", "toman una siesta", "caminan sin prisa"], ["Peli en casa", "ven una peli en casa", "van al cine"], ["Juegos de mesa", "sacan los juegos de mesa", "se pican con un videojuego"], ["Leer", "leen uno junto al otro", "ven su serie"]] },
  { h: "Y antes de dormir", de: [["Abrazo largo", "un abrazo larguísimo", "un beso chiquito"], ["Dormir de cucharita", "se duermen de cucharita", "cada quien a su lado, pero de la mano"], ["Cobija pesada", "la cobija pesada", "el ventilador prendido"], ["Tacos a las 2 am", "unos tacos a las 2 de la mañana", "un cereal a las 2 de la mañana"], ["Contarnos los sueños", "se cuentan lo que quieren soñar", "se cuentan el último chisme"], ["Mirar las estrellas", "miran las estrellas", "oyen la lluvia"]] },
];
const porTexto = new Map(BANCO.map((p, i) => [p.a, i]));
export const indiceDe = (a: string) => porTexto.get(a) ?? -1;
