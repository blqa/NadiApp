/* Preguntas y textos de los tres tests (los de siempre). “(o)” y “(a)” se acomodan solos según quién lee. */
/* eslint-disable */

export const MBTI: [string, string, [string, string], [string, string]][] = [
  ["EI","Después de un día pesado, ¿qué te recarga más?",["Salir o platicar con gente","Ver a mis amigos, hacer planes"],["Estar en mi espacio","Tranquilidad, poca gente"]],
  ["SN","Cuando aprendes algo nuevo, ¿cómo te gusta más?",["Paso a paso","Con ejemplos concretos"],["La idea general","Entender el porqué y lo que se puede hacer"]],
  ["TF","Al tomar una decisión importante, ¿qué pesa más?",["Lo lógico","Pros, contras y lo que es justo"],["Lo que siento","Y cómo les afecta a los demás"]],
  ["JP","¿Cómo prefieres llevar tus días?",["Con plan","Saber qué voy a hacer"],["Sobre la marcha","Ver qué sale"]],
  ["EI","En una reunión con gente que casi no conoces…",["Hablo y conozco a varios","Me sale fácil"],["Observo primero","Hablo con una o dos personas"]],
  ["SN","¿En qué te fijas más?",["En los detalles","Lo que pasa, lo que veo"],["En el significado","Lo que hay detrás o lo que podría pasar"]],
  ["TF","Una amiga te cuenta un problema. ¿Qué haces primero?",["Le doy soluciones","Le digo qué haría yo"],["La escucho","Primero la apoyo y la entiendo"]],
  ["JP","Si te cambian los planes a último momento…",["Me molesta","Ya tenía todo pensado"],["Me adapto","Hasta puede salir mejor"]],
  ["EI","Cuando piensas un problema, se te aclara más…",["Hablándolo","En voz alta con alguien"],["En mi cabeza","Lo digo cuando ya lo tengo armado"]],
  ["SN","¿Qué prefieres?",["Lo práctico y probado","Lo que ya sé que funciona"],["Lo nuevo","Imaginar cosas que todavía no existen"]],
  ["TF","¿Qué te parece peor?",["Ser injusta(o)","Aunque sea con buena intención"],["Ser fría(o)","Aunque tenga la razón"]],
  ["JP","Con una fecha de entrega…",["Lo termino con tiempo","Para estar tranquila(o)"],["Lo hago al último","La presión me activa"]],
  ["EI","Un fin de semana ideal es…",["Con planes y gente","Fiesta, reunión, salir"],["Tranquilo","Casa, series, poca gente"]],
  ["SN","Tu mente se va más…",["Al presente","Lo que tengo enfrente"],["Al futuro","Ideas, sueños, posibilidades"]],
  ["TF","Si alguien critica lo que hiciste, ¿qué te importa más?",["Si tiene razón","Quiero ver sus argumentos"],["Cómo me lo dijo","Me afecta el tono"]],
  ["JP","Tus cosas (cuarto, bolsa, celular) normalmente están…",["Ordenadas","Cada cosa en su lugar"],["En caos controlado","Pero sé dónde está todo"]],
  ["EI","La gente que acabas de conocer te ve…",["Platicadora(or) y abierta(o)","Me conocen rápido"],["Reservada(o)","Me abro cuando hay confianza"]],
  ["SN","En una película o serie, ¿qué te gusta más?",["La historia y la acción","Que sea clara y se sienta real"],["Los mensajes ocultos","Las teorías y qué quiso decir"]],
  ["TF","En una discusión con tu pareja, ¿qué buscas?",["Aclarar las cosas","Ver quién tiene la razón"],["Que estemos bien","Aunque yo ceda"]],
  ["JP","Antes de un viaje…",["Hago itinerario","Lugares, horarios, todo"],["Voy viendo allá","Lo mejor sale improvisado"]],
  ["EI","¿Qué te cansa más?",["Estar mucho tiempo sola(o)","Me aburro"],["Estar mucho con gente","Necesito mi espacio después"]],
  ["SN","Al explicar algo, tú…",["Das los pasos exactos","En orden y con detalles"],["Das la idea","Con comparaciones o metáforas"]],
  ["TF","Te describen más como…",["Directa(o) y objetiva(o)","Digo las cosas como son"],["Cálida(o) y empática(o)","Cuido cómo se sienten"]],
  ["JP","Te sientes mejor cuando…",["Ya está todo decidido","Me da paz cerrar pendientes"],["Hay opciones abiertas","No me gusta amarrarme"]]
];

export const TIPOS_MBTI: Record<string, string[]> = {
  "INTJ": ["El Arquitecto","Estratega y visionaria(o). Ve a dónde quiere llegar y arma el plan para lograrlo. Independiente, exigente y muy capaz.","Visión, planeación y determinación.","Puede parecer fría(o) o perfeccionista."],
  "INTP": ["El Lógico","Curiosa(o) y analítica(o). Quiere entender cómo funciona todo y siempre tiene ideas nuevas. Piensa mucho por dentro.","Creatividad, lógica y aprender sola(o).","Empezar muchas cosas y no terminarlas."],
  "ENTJ": ["El Comandante","Líder nata(o), segura(o) y directa(o). Le encanta organizar, decidir y lograr metas grandes.","Liderazgo, decisión y eficiencia.","Puede ser impaciente o mandona(ón)."],
  "ENTP": ["El Innovador","Ingeniosa(o), rápida(o) y debatidora(or). Le encantan los retos mentales y las ideas locas.","Ingenio, creatividad y carisma.","Aburrirse rápido y discutir por deporte."],
  "INFJ": ["El Consejero","Profunda(o), intuitiva(o) e idealista. Entiende a la gente por dentro y quiere hacer del mundo un lugar mejor.","Empatía, visión y lealtad.","Cargar con todo sola(o) y agotarse."],
  "INFP": ["El Mediador","Soñadora(or), sensible y auténtica(o). Se guía por sus valores y tiene un mundo interior enorme.","Creatividad, empatía y autenticidad.","Idealizar las cosas y guardarse lo que siente."],
  "ENFJ": ["El Protagonista","Cálida(o), inspiradora(or) y entregada(o). Saca lo mejor de los demás y los une.","Carisma, empatía y motivar a otros.","Olvidarse de sí misma(o) por ayudar."],
  "ENFP": ["El Activista","Alegre, creativa(o) y llena(o) de energía. Ve posibilidades en todo y contagia entusiasmo.","Entusiasmo, imaginación y conectar con la gente.","Dispersarse y dejar cosas a medias."],
  "ISTJ": ["El Inspector","Responsable, seria(o) y confiable. Cumple lo que promete y hace las cosas bien y en orden.","Responsabilidad, constancia y orden.","Cuesta salirse de la rutina."],
  "ISFJ": ["El Defensor","Cariñosa(o), atenta(o) y protectora(or). Recuerda los detalles de la gente que quiere y siempre está ahí.","Lealtad, cuidado y paciencia.","Decir que sí a todo y no pedir ayuda."],
  "ESTJ": ["El Ejecutivo","Práctica(o), organizada(o) y firme. Pone orden y hace que las cosas pasen.","Organización, liderazgo y claridad.","Puede ser rígida(o) con las reglas."],
  "ESFJ": ["El Cónsul","Sociable, atenta(o) y servicial. Le importa que todos estén bien y en armonía.","Calidez, apoyo y trabajo en equipo.","Preocuparse mucho por lo que piensan los demás."],
  "ISTP": ["El Virtuoso","Tranquila(o), práctica(o) y hábil. Resuelve problemas con las manos y con calma.","Calma bajo presión y resolver cosas.","Guardarse las emociones."],
  "ISFP": ["El Aventurero","Sensible, artística(o) y libre. Vive el momento y expresa lo que siente con lo que crea.","Sensibilidad, estética y autenticidad.","Evitar los conflictos y los planes a largo plazo."],
  "ESTP": ["El Emprendedor","Atrevida(o), energética(o) y de acción. Le gusta el riesgo y resolver en el momento.","Valentía, energía y adaptarse rápido.","Actuar sin pensar en las consecuencias."],
  "ESFP": ["El Animador","Divertida(o), espontánea(o) y cálida(o). Llena de vida cualquier lugar.","Alegría, carisma y disfrutar la vida.","Aburrirse con lo serio o lo rutinario."]
};

export const ENE: [number, string][] = [
  [1,"Me molesta cuando las cosas no se hacen bien."],
  [5,"Necesito tiempo a solas para recargarme."],
  [2,"Me nace ayudar a los demás aunque no me lo pidan."],
  [7,"Me aburro fácil y busco cosas nuevas."],
  [4,"Siento que soy diferente a los demás."],
  [9,"Evito los conflictos y las peleas."],
  [3,"Me importa mucho lograr mis metas y destacar."],
  [6,"Pienso en lo que podría salir mal para estar preparada(o)."],
  [8,"Digo lo que pienso aunque incomode."],
  [1,"Soy muy exigente conmigo misma(o)."],
  [5,"Antes de actuar prefiero entender bien las cosas."],
  [2,"Me duele cuando no valoran lo que hago por ellos."],
  [7,"Prefiero ver el lado bonito y evitar lo triste."],
  [4,"Mis emociones son muy intensas y profundas."],
  [9,"Me adapto a lo que quieren los demás."],
  [3,"Me adapto para dar una buena impresión."],
  [6,"Me cuesta confiar hasta conocer bien a alguien."],
  [8,"No me gusta que me controlen."],
  [1,"Tengo una vocecita que me dice qué está bien y qué está mal."],
  [5,"Me cuesta mostrar lo que siento."],
  [2,"Me cuesta decir que no o pedir ayuda."],
  [7,"Tengo muchos planes e ideas al mismo tiempo."],
  [4,"Me atrae lo auténtico, lo artístico y hasta lo melancólico."],
  [9,"Me cuesta saber qué quiero yo."],
  [3,"Me siento mal cuando siento que no avanzo."],
  [6,"Me da mucha seguridad tener a alguien de confianza."],
  [8,"Defiendo con todo a los que quiero."]
];

export const TIPOS_ENE: Record<string, string[]> = {
  "1": ["El Perfeccionista","Busca hacer las cosas bien y ser una buena persona. Tiene principios firmes y mejora todo lo que toca.","Le da miedo equivocarse o ser mala(o).","Aprender que los errores también están bien."],
  "2": ["El Ayudador","Cariñosa(o) y generosa(o). Se siente bien cuando ayuda y cuando la gente la(o) necesita.","Le da miedo no ser querida(o).","Cuidarse a sí misma(o) igual que cuida a otros."],
  "3": ["El Triunfador","Ambiciosa(o) y trabajadora(or). Quiere lograr cosas, salir adelante y ser valiosa(o).","Le da miedo fracasar o no valer.","Saber que vale por quien es, no solo por lo que logra."],
  "4": ["El Individualista","Sensible, creativa(o) y auténtica(o). Busca su identidad y vive las emociones a fondo.","Le da miedo no tener identidad o no ser especial.","Ver lo bonito que ya tiene en lugar de lo que le falta."],
  "5": ["El Investigador","Observadora(or) y curiosa(o). Necesita entender el mundo y cuida mucho su energía y su espacio.","Le da miedo ser inútil o incapaz.","Salir de la cabeza y compartir lo que siente."],
  "6": ["El Leal","Fiel, responsable y protectora(or). Piensa en todo para que nada salga mal.","Le da miedo quedarse sin apoyo.","Confiar más en sí misma(o)."],
  "7": ["El Entusiasta","Alegre, aventurera(o) y llena(o) de planes. Quiere disfrutar la vida al máximo.","Le da miedo sufrir o perderse algo.","Quedarse con lo difícil en vez de escapar."],
  "8": ["El Desafiador","Fuerte, directa(o) y protectora(or). Toma el control y defiende a los suyos.","Le da miedo ser controlada(o) o lastimada(o).","Dejarse ver vulnerable con quien quiere."],
  "9": ["El Pacificador","Tranquila(o), amable y fácil de querer. Busca paz y armonía con todos.","Le da miedo el conflicto y la separación.","Decir lo que quiere sin miedo a molestar."]
};

export const BIG: [string, string, boolean][] = [
  ["O","Me encanta imaginar y pensar en ideas nuevas.",false],
  ["C","Cumplo lo que prometo.",false],
  ["E","Me da energía estar con mucha gente.",false],
  ["A","Me importa que los demás estén bien.",false],
  ["N","Me preocupo con facilidad.",false],
  ["O","Disfruto mucho el arte, la música o la poesía.",false],
  ["C","Tengo mis cosas y mi tiempo en orden.",false],
  ["E","Me gusta ser el centro de atención.",false],
  ["A","Confío en la gente.",false],
  ["N","Me cambia mucho el humor.",false],
  ["O","Prefiero la rutina a probar cosas nuevas.",true],
  ["C","Dejo las cosas para después.",true],
  ["E","Prefiero la calma y el silencio.",true],
  ["A","Me cuesta perdonar.",true],
  ["N","Me afectan mucho las críticas.",false],
  ["O","Me gusta probar comidas, lugares y experiencias nuevas.",false],
  ["C","Trabajo duro hasta terminar lo que empiezo.",false],
  ["E","Hago amigos con facilidad.",false],
  ["A","Evito pelear y busco llegar a acuerdos.",false],
  ["N","Casi siempre me siento en calma.",true]
];

export const RASGOS: Record<string, [string, string, string, string[]]> = {
  "O": ["Apertura","#f59e0b","Curiosidad, imaginación y gusto por lo nuevo.",["Prefieres lo conocido y práctico.","Te gusta lo nuevo, pero también lo conocido.","Eres muy curiosa(o), creativa(o) e imaginativa(o)."]],
  "C": ["Responsabilidad","#16a34a","Orden, disciplina y cumplir metas.",["Eres flexible y espontánea(o); el orden no es lo tuyo.","Cumples, aunque a veces te cuesta el orden.","Eres muy organizada(o), constante y confiable."]],
  "E": ["Extroversión","#e11d48","Energía social y gusto por estar con gente.",["Eres introvertida(o): te recargas a solas.","Disfrutas la gente, pero también tu espacio.","Eres muy sociable y te llenas de energía con otros."]],
  "A": ["Amabilidad","#8b5cf6","Empatía, confianza y cooperación.",["Eres directa(o) y no te dejas.","Eres amable, pero sabes poner límites.","Eres muy empática(o), confiada(o) y generosa(o)."]],
  "N": ["Sensibilidad emocional","#0ea5e9","Qué tanto te afectan el estrés y las emociones.",["Eres muy estable y tranquila(o).","A veces te estresas, pero te recuperas bien.","Sientes todo muy intenso y te preocupas fácil."]]
};

export const EJES_REL: Record<string, any> = {
  "EI": {"nombre":"Energía: ¿de dónde sacan energía?","E":["Extrovertida(o)","Se recarga estando con gente. Piensa hablando y le gusta salir y convivir."],"I":["Introvertida(o)","Se recarga a solas o en calma. Piensa por dentro antes de hablar y prefiere poca gente."],"igual":{"E":"Los dos se llenan de energía con la gente, así que les va a gustar salir, ver amigos y hacer planes juntos. Hay que cuidar que no se les olvide tener tiempo a solas como pareja, solo ustedes dos.","I":"Los dos se recargan en calma. Sus mejores planes son tranquilos: en casa, series, juegos, comida o salidas con poca gente, y se entienden cuando el otro necesita su espacio. Hay que cuidar que no se encierren demasiado y que no se guarden lo que piensan; sí hay que decirlo en voz alta."},"dif":"Uno se recarga con gente y el otro en calma. Lo bueno es que el extrovertido ayuda al otro a salir y vivir cosas nuevas, y el introvertido le enseña a disfrutar la tranquilidad. Hay que cuidar no tomarlo personal cuando uno quiere salir y el otro quedarse en casa; pueden turnarse los planes."},
  "SN": {"nombre":"Información: ¿en qué se fijan?","S":["Sensorial","Se fija en lo concreto: los detalles, lo que ve y lo que ya pasó. Es práctica(o) y aterrizada(o)."],"N":["Intuitiva(o)","Se fija en las ideas: el significado, lo que podría pasar y el futuro. Es soñadora(or) e imaginativa(o)."],"igual":{"S":"Los dos son prácticos y aterrizados, así que se organizan fácil en el día a día y hablan el mismo idioma. Hay que cuidar que no todo se vuelva rutina; dense tiempo para soñar juntos.","N":"Los dos son soñadores, así que pueden platicar horas de ideas, planes, teorías y del futuro juntos. Hay que aterrizar esos planes y no olvidar lo práctico, como pagos, fechas y pendientes."},"dif":"Uno ve los detalles y el otro el panorama completo. Lo bueno es que juntos ven todo: uno sueña y el otro lo hace realidad. A veces van a sentir que hablan idiomas distintos; el intuitivo puede explicar con ejemplos y el sensorial tener paciencia con las ideas."},
  "TF": {"nombre":"Decisiones: ¿con qué deciden?","T":["Pensamiento","Decide con lógica, busca lo justo y dice las cosas directo."],"F":["Sentimiento","Decide pensando en cómo se sienten las personas y busca la armonía."],"igual":{"T":"Los dos son lógicos, así que resuelven los problemas rápido y sin mucho drama. Hay que cuidar no olvidar el cariño: las palabras bonitas y preguntar cómo se siente el otro, aunque parezca obvio.","F":"Los dos son muy cariñosos y empáticos, así que se cuidan mucho y se sienten entendidos. Hay que cuidar no guardarse las cosas por no lastimar; también hay que decir lo que molesta."},"dif":"Uno decide con la cabeza y el otro con el corazón. Lo bueno es que juntos toman decisiones completas, lógicas y humanas a la vez. En las peleas, el lógico debe cuidar el tono y primero validar lo que siente el otro, y el sentimental decir claro qué necesita."},
  "JP": {"nombre":"Estilo: ¿cómo llevan la vida?","J":["Planeadora(or)","Le gusta el orden, decidir pronto y tener todo planeado."],"P":["Espontánea(o)","Le gusta improvisar, adaptarse y dejar opciones abiertas."],"igual":{"J":"Los dos son organizados, así que los planes salen a tiempo y se cumplen. Hay que cuidar no pelear por quién manda en el plan y dejar espacio para las sorpresas.","P":"Los dos son espontáneos, así que la relación se siente libre y divertida, con planes de último momento. Hay que cuidar que lo importante (dinero, fechas, mudarse) no se quede para después; pónganle fecha juntos."},"dif":"Uno planea y el otro improvisa. Lo bueno es que el planeador da estructura y el espontáneo da aventura. Hay que cuidar que el planeador no presione de más y que el espontáneo respete los planes importantes."}
};

export const ENE_REL: Record<string, [string, string]> = {
  "1": ["Responsabilidad, honestidad y ganas de mejorar juntos.","Que le digan que lo está haciendo bien y le recuerden que no todo tiene que ser perfecto."],
  "2": ["Mucho cariño, detalles y apoyo incondicional.","Que le demuestren que la(o) quieren de vuelta y que valoren lo que hace."],
  "3": ["Motivación, metas y ganas de construir un futuro juntos.","Que la(o) apoyen en sus metas y la(o) quieran por quien es, no solo por lo que logra."],
  "4": ["Profundidad, romanticismo y una conexión emocional muy fuerte.","Sentirse entendida(o) y especial, y que no minimicen lo que siente."],
  "5": ["Calma, inteligencia y una lealtad tranquila.","Su espacio y su tiempo a solas, y que no la(o) presionen a hablar antes de estar lista(o)."],
  "6": ["Lealtad total y compromiso.","Seguridad: que le cumplan, le hablen claro y la(o) tranquilicen."],
  "7": ["Alegría, aventuras y planes divertidos.","Libertad, no sentirse atrapada(o) y que la(o) acompañen en lo difícil sin juzgar."],
  "8": ["Protección, fuerza y honestidad directa.","Confianza total y poder bajar la guardia sin miedo a que la(o) lastimen."],
  "9": ["Paz, paciencia y aceptación.","Que le pregunten qué quiere, la(o) animen a decirlo y le hablen sin gritos."]
};

export const BIG_REL: Record<string, [string, string[], string]> = {
  "O": ["Qué tan curiosa es la persona con las ideas, el arte y las cosas nuevas.",["Los dos disfrutan lo conocido, así que tienen rutinas estables y cómodas. Hay que cuidar no aburrirse; prueben algo nuevo de vez en cuando.","Los dos tienen un equilibrio parecido entre lo nuevo y lo conocido, así que les es fácil ponerse de acuerdo en los planes.","Los dos son muy curiosos, así que siempre van a tener de qué platicar y cosas nuevas por probar juntos."],"Uno busca más novedad que el otro. Lo bueno es que el más curioso abre el mundo del otro. Hay que cuidar que no lo presione, y el otro puede animarse un poco a probar."],
  "C": ["Qué tan ordenada, disciplinada y cumplida es la persona.",["Los dos son relajados con el orden, así que no se presionan entre sí, pero los pendientes se pueden acumular. Repártanse las tareas y pongan recordatorios.","Los dos tienen un nivel de orden parecido, así que no van a chocar mucho por los pendientes.","Los dos son cumplidos, así que pueden confiar en que el otro hará lo que dice. Les va a ir bien en metas grandes, como ahorrar o vivir juntos."],"Uno es más ordenado que el otro, y esta es de las diferencias que más peleas causan en pareja (tareas, puntualidad, dinero). Lo bueno es que el ordenado ayuda a cumplir metas. Hay que poner reglas claras juntos en vez de reclamarse."],
  "E": ["Cuánta energía le da estar con gente.",["Los dos son de pocos amigos y planes tranquilos, y eso los une. Hay que cuidar no aislarse del resto del mundo.","Los dos disfrutan tanto salir como estar en casa, así que se adaptan fácil.","Los dos son muy sociables, así que van a tener una vida llena de amigos y planes. Hay que guardar tiempo solo para ustedes."],"Uno es más social que el otro. Pónganse de acuerdo con las salidas y los tiempos a solas; ninguno de los dos está mal, solo se recargan distinto."],
  "A": ["Qué tan empática, confiada y conciliadora es la persona.",["Los dos son directos y no se dejan, así que hay mucha honestidad, pero las discusiones pueden subir de tono. Cuiden las palabras cuando estén enojados.","Los dos son amables pero saben poner límites, y ese es un buen equilibrio.","Los dos son muy amables y buscan acuerdos, así que tendrán pocas peleas fuertes. Hay que cuidar no callarse las cosas por evitar el conflicto."],"Uno cede más fácil que el otro. Hay que cuidar que no sea siempre el mismo quien pide perdón o se aguanta; equilibren."],
  "N": ["Qué tanto le afectan el estrés, las preocupaciones y las emociones.",["Los dos son estables, así que la relación se siente tranquila y segura.","Los dos se estresan a veces pero se recuperan bien, y pueden apoyarse por turnos.","Los dos sienten todo muy intenso, así que cuando uno se estresa el otro se puede contagiar. Aprendan a calmarse juntos y a hablar las cosas cuando ya estén tranquilos."],"Uno se estresa más que el otro. Lo bueno es que el más tranquilo puede ser el apoyo y la calma. Hay que cuidar no minimizar lo que siente el otro (\"no es para tanto\"); mejor escuchar."]
};

export const LUIS_INICIAL: any = {
  "mbti": {"tipo":"INTP","pct":{"EI":15,"SN":25,"TF":60,"JP":35}},
  "ene": {"tipo":3,"ala":4,"pct":{"1":30,"2":30,"3":85,"4":60,"5":75,"6":35,"7":40,"8":45,"9":35}},
  "big": {"pct":{"O":60,"C":40,"E":10,"A":50,"N":35}}
};
