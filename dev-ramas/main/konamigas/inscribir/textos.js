/*
 * web/konamigas/inscribir/textos.js · T0816 (copia de la de T0335) · Los textos de la página de inscripciones de Konamigas,
 * en cada idioma. Los legales (casillas, aviso básico, privacidad, tutor) salen de la base (inscribir.textos): los de aquí son
 * solo por si faltan. Lo nuevo de T0816, al final (los avisos de la base, el tutor y lo que aún no abre).
 *
 * Copiados de los formularios de Google que se usaban hasta la temporada 26-27 («INSCRIPCIONES EQUIPOS» e «INSCRIPCIONES
 * JUGADORAS», de konamigasbarcelona) y de la normativa (PDF «2026-05_Konamigas_Normativa_v1»). Lo que depende de la
 * temporada (competiciones, precio, lo que incluye, días, sedes, horas, señal, equipos) no está aquí: sale de los Excel.
 * Javi: castellano, catalán e inglés (window.INS_TEXTOS.es, .ca y .en, con las mismas claves). Un texto que falta en un
 * idioma sale en castellano. {X} es un hueco que rellena la página.
 * WHATSAPP: el número de Konamigas para dudas (solo cifras, con el 34; Javi, 02/11/2026). Vacío: el botón de WhatsApp no sale.
 */
window.INS_TEXTOS = {
  WHATSAPP: '34613072544',
  INSTAGRAM: 'https://www.instagram.com/konamigasbarcelona/',
  idiomas: { es: 'Castellano', ca: 'Català', en: 'English' }
};

window.INS_TEXTOS.es = {
  dias: { Lunes: 'Lunes', Martes: 'Martes', Miércoles: 'Miércoles', Jueves: 'Jueves', Viernes: 'Viernes', Sábado: 'Sábado', Domingo: 'Domingo' },
  meses: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
  general: {
    cabecera: 'Inscripciones', privacidad: 'Leer la política de privacidad', privacidadPie: 'Privacidad', faltaDato: 'Falta este dato.', y: 'y', o: 'o', cargando: 'Cargando…', volver: 'Volver al inicio', falta: 'Falta', opcional: 'opcional', resumen: 'Resumen', faltan: 'Faltan {N}', faltaUno: 'Falta 1', ver: 'Ver',
    listo: 'Todo listo para enviar', enviando: 'Enviando… puede tardar unos segundos', revisa: 'Revisa lo que está marcado en rojo.',
    sinConexion: 'No hay conexión. Comprueba internet y vuelve a enviarlo.', reintentar: 'Volver a intentarlo', errorTecnico: 'Ahora no hemos podido cargarlo. Vuelve a intentarlo en un momento; si sigue igual, escríbenos por WhatsApp.',
    noAbierta: 'Las inscripciones todavía no están abiertas. Vuelve a mirar pronto o escríbenos por Instagram.',
    sinCompeticiones: 'Ahora mismo no hay ninguna competición con inscripciones abiertas.',
    borrador: 'Seguimos donde lo dejaste.', deCero: 'Empezar de cero', copiar: 'Copiar', copiado: 'Copiado', porWhatsapp: 'Enviarlo por WhatsApp',
    temporada: 'Temporada {T}', porEquipo: 'por equipo', iva: '+ IVA', precioConfirmar: 'Precio por confirmar', buscar: 'Escribe para buscarlo',
    nada: 'No encontramos ese equipo.', si: 'Sí', no: 'No', cambiar: 'Cambiar', contacto: 'Escríbenos por WhatsApp', instagram: 'Instagram',
    dia: 'Día', mes: 'Mes', ano: 'Año', idiomaPregunta: '¿En qué idioma prefieres que te escribamos?'
  },
  plazas: { libre: 'Quedan plazas', ultimas: 'Últimas plazas', completo: 'Completo, con lista de espera' },
  sedes: { SCS: 'Sagrado Corazón' }, // T1197 · la sigla de la base, como se dice fuera (vale para los tres idiomas)
  detalle: { precio: 'Precio', incluye: 'Incluye', fechas: 'Fechas', dias: 'Días', horario: 'Horario', del: 'Del {A} al {B}' },
  incluye: { partidos: '{N} partidos de liga por equipo', copa: 'Copa eliminatoria incluida', otra: '{X} incluida', equipacion: 'Equipación oficial para cada jugadora' },
  horarios: 'Un día fijo a la semana. Los horarios son rotativos: cada semana a una hora distinta{HORAS}, para que todas juguéis a todas las horas.',
  horasEntre: ', entre las {A} y las {B}', horasA: ', a las {A}',

  portada: {
    // T1197 · Con quién vienes, qué noches hay plaza y lo elegido, en la barra de abajo.
    entrada: 'Ligas de fútbol para jugar con tus amigas en Barcelona. Una noche fija a la semana, cinco contra cinco y con equipos de vuestro nivel.',
    quien: '¿A qué te apuntas?', desde: 'desde {M}',
    grupos: { amigas: ['Con mis amigas', 'Para equipos de amigas, de cualquier nivel.'], mayores: ['Con amigas de +23', 'Si todas tenéis más de 23 años.'], empresa: ['Con mi empresa', 'Para equipos de empresa.'] },
    llenas: "Completas esta temporada", llenaPara: "Está completo: os apuntamos en la lista de espera y no pagáis nada hasta que haya plaza.",
    hayPlazas: 'Hay plazas', abierto: 'Abierto', completo: 'Completo', espera: 'Lista de espera', ultima: 'última plaza', ultimas: 'últimas plazas',
    noches: '¿Qué noches podéis?', nochesPara: 'Tocad todas las que os vayan bien: jugaréis una, siempre la misma.',
    unaNoche: 'Jugáis los {D}', unaNochePara: 'La misma noche toda la temporada.', haySitio: 'Hay sitio los {D}', haySitioPara: 'Si os va mejor otra noche, tocadla y entráis en su lista de espera.',
    bien: 'Nos va bien', bienUna: 'Nos va bien, queda 1 plaza', bienQuedan: 'Nos va bien, quedan {N} plazas', bienEspera: 'Nos va bien, en lista de espera',
    enCorto: 'Estas son sus fechas', enCortoPara: 'Apuntad al equipo y os decimos cuándo jugáis.', temporadaEntera: 'toda la temporada', seJuega: 'Se juega en {S}.',
    apuntar: 'Apuntar al equipo', entrarLista: 'Entrar en la lista', yEspera: 'y lista de espera: {D}', soloEspera: 'en lista de espera: no pagáis nada hasta que haya plaza',
    sola: 'Vengo sola', solaCorto: 'Te buscamos equipo', solaPara: 'Apúntate tú y te ponemos con un equipo de tu nivel al que le falte gente. Si prefieres elegir, mira qué equipos buscan jugadora.', solaBoton: 'Apuntarme sola', solaBanco: 'Ver equipos que buscan',
    cerrado: 'Ahora no hay ninguna liga abierta', proximas: 'Lo próximo',
    pasosTitulo: 'Apuntaros es cosa de minutos',
    pasos: [['La capitana apunta al equipo', 'Elige las noches y rellena el formulario, una sola vez.'], ['Pasa el enlace a sus amigas', 'Cada una se apunta desde su móvil y elige dorsal y talla.'], ['Os confirmamos la noche', 'Reserváis la plaza con la paga y señal, y a jugar.']],
    jugadora: '¿Tu equipo ya está inscrito?', jugadoraBoton: 'Apúntate como jugadora',
    // T1198 · Sin ligas abiertas: deja su correo y con quién viene (los nombres, los de «grupos» y «sola»). Y ?borrar=, el enlace de su correo.
    avisame: {
      para: 'Déjanos tu correo y te avisamos en cuanto abra la tuya.', quien: '¿Con quién vienes?', correo: 'Tu correo', boton: 'Avisadme',
      solo: 'Te escribimos solo para esto y puedes borrarte cuando quieras.', privacidad: 'Privacidad',
      faltaQuien: 'Dinos con quién vienes, para avisarte solo de lo tuyo.', malCorreo: 'Revisa el correo: no parece completo.',
      hecho: 'Apuntado, te avisamos', hechoPara: 'Escribiremos a {E} en cuanto abra una liga para ti.',
      borrar: '¿Borramos tu correo?', borrarPara: 'Dejaremos de tenerlo y no te avisaremos cuando abra tu liga.', borrarBoton: 'Borrar mi correo',
      borrado: 'Borrado', borradoPara: 'Ya no tenemos tu correo y no te avisaremos. Si cambias de idea, vuelve a dejarlo en Inscripciones.',
      noEsta: 'Este enlace ya no vale', noEstaPara: 'Puede que ya borraras tu correo o que ya te hayamos avisado. Si crees que lo seguimos teniendo, escríbenos.'
    },
    faq: 'Dudas frecuentes',
    preguntas: [
      ['¿Y si todavía no somos suficientes?', 'Inscribid el equipo igual: se juega con 5 (y hacen falta 4 para empezar). Podéis buscar refuerzos en «Buscar equipo», y os ayudamos.'],
      ['¿Cuándo empieza?', 'Las fechas de cada competición están arriba, debajo de las noches. Cuando confirmemos vuestra plaza, os decimos la liga, el día y el calendario.'],
      ['¿Cómo se paga?', 'Al inscribir el equipo os pedimos la paga y señal para reservar la plaza. El resto, más adelante. Lo paga el equipo, no cada jugadora.'],
      ['¿Y si un día no podemos ir?', 'Avisad cuanto antes a vuestro gestor. Los partidos no se anulan: mirad las normas para los aplazamientos y las sanciones.'],
      ['Soy jugadora y no tengo equipo', 'Inscríbete como jugadora y marca «No tengo equipo»: te buscamos uno de tu nivel. También puedes mirar «Buscar equipo».']
    ]
  },

  equipo: {
    titulo: 'Inscribir a mi equipo', para: 'Lo rellena la capitana, una vez por equipo.',
    competicion: 'Competición', competicionAyuda: '¿En qué liga os queréis inscribir?',
    jugado: '¿Qué quieres hacer?', jugadoSi: 'Volver a inscribir a mi equipo', jugadoNo: 'Inscribir a un equipo nuevo', yaEsta: 'Apuntarme a un equipo ya inscrito', yaEstaAyuda: 'Soy jugadora. Juego la noche de mi equipo, sin elegir días.',
    jugadoSiAyuda: 'Te mandamos un código al correo y os salen vuestros datos y vuestras jugadoras.', jugadoSiManual: 'Elegid vuestro equipo de la lista.', jugadoNoAyuda: 'Rellenáis la inscripción entera.',
    anterior: '¿Cuál era vuestro equipo?', anteriorAyuda: 'Sale con la última temporada y la liga en que jugó, por si hay dos con el mismo nombre. Si sois la unión de varios equipos, elegid uno y contadlo en los comentarios.',
    buscarAnterior: 'Escribe el nombre de tu equipo', yaInscrito: 'Ya está inscrito en esta competición', sinTemporadas: 'Sin temporadas jugadas', noAnterior: 'No encontramos ese equipo. Escribe otra parte del nombre o vuelve atrás y elige «Inscribir a un equipo nuevo».',
    nombre: 'Nombre del equipo', nombreAyuda: 'Máximo 20 caracteres, espacios incluidos. Se podrá cambiar más adelante. Si dos equipos eligen el mismo nombre, se queda el que antes complete la inscripción. Por ejemplo, AMIGAS DEL COLE o PELOTUDAS caben; LAS MAS AMAS DE BCN FC no (22 caracteres).',
    capitana: 'Nombre y apellido de la capitana', telefono: 'Teléfono de la capitana', email: 'Email de la capitana', emailAyuda: 'Te enviaremos aquí lo de la inscripción.',
    cuantas: '¿Cuántas sois?', cuantasAyuda: 'Más o menos: nos ayuda a saber si os llega y a prever las camisetas.',
    nivel: 'Nivel del equipo', nivelAyuda: 'La idea es agruparos con equipos de vuestro mismo nivel :)', nivelExtremos: ['Empezando', 'Muy competitivas'],
    dias: 'Día e instalación', diasAyuda: 'Marca el día o los días que os iría bien jugar.', esperaAyuda: 'Un día completo también se puede marcar: os apuntamos en la lista de espera por si queda un hueco.',
    horasAyuda: 'Si hay algo que tengamos que saber sobre vuestros horarios, escríbelo en los comentarios.', disponible: 'Disponible',
    busca: '¿Buscáis jugadoras?', buscaAyuda: 'Si decís que sí, vuestro equipo sale en el banco y las que buscan equipo os pueden encontrar.', buscaCuantas: '¿Cuántas os faltan?',
    factura: '¿Necesitáis factura?', facturaAyuda: 'Por ejemplo, si lo paga una empresa.', facturaNombre: 'Nombre o razón social', facturaNif: 'NIF o CIF', facturaDireccion: 'Dirección fiscal', facturaEmail: 'Email para la factura',
    comentarios: '¿Algo que comentar?', comentariosAyuda: 'Cualquier comentario, propuesta o crítica es bienvenida.',
    boton: 'Inscribir al equipo', enviando: 'Inscribiendo…',
    gracias: 'Gracias infinitas', inscrito: 'Equipo inscrito', enEspera: 'Estáis en la lista de espera',
    esperaTodo: 'Los días que habéis elegido ({D}) están completos: estáis en la lista de espera y os escribimos en cuanto haya plaza.', esperaAlgunos: 'Algún día de los que habéis elegido está completo ({D}): para ese, estáis en la lista de espera.',
    graciasEspera: 'Todavía no os pedimos la paga y señal: os escribimos a la capitana en cuanto haya plaza.',
    graciasTexto: 'Nos pondremos en breve en contacto con la capitana para confirmar la disponibilidad. Entonces os pediremos la paga y señal{SENAL} para confirmar la plaza y la inscripción.',
    siguiente: 'Ahora, cada jugadora del equipo (también la capitana) tiene que rellenar su inscripción. Pásales este enlace:',
    mensaje: '¡Hola equipo! Para completar la inscripción de {EQUIPO} en Konamigas, cada una tiene que rellenar la suya aquí: {URL}',
    laMia: 'Rellenar ahora la mía',
    errores: { largo: 'Tiene {N} caracteres: como mucho 20.', yaInscrito: 'Ya hay un equipo «{E}» inscrito en esta competición. Si es el vuestro, no hace falta volver a hacerlo; si no, elegid otro nombre.',
      nif: 'Revisa el NIF o CIF: de 8 a 12 letras y cifras.', capitana: 'Escribe su nombre y su apellido.', dias: 'Marca al menos un día.', anterior: 'Elige vuestro equipo de la lista o busca su nombre.', jugado: 'Elige sí o no.', nivel: 'Elige el nivel.' },
    resumen: { competicion: 'Competición', otros: 'Equipo anterior', nuevas: 'Somos nuevas', buscan: 'Os faltan', factura: 'Factura', nombre: 'Nombre', capitana: 'Capitana', telefono: 'Teléfono', email: 'Email', nivel: 'Nivel', dias: 'Días', confirmacion: 'Confirmación', confirmada: 'Confirmada', precio: 'Precio' }
  },

  jugadora: {
    titulo: 'Inscribirme como jugadora', para: 'Obligatorio para cada jugadora, también la capitana.', paga: 'La inscripción la paga el equipo: tú no tienes que pagar nada aquí.',
    repetir: '¿Necesitas cambiar algo? Vuelve a rellenarlo con el mismo teléfono y guardaremos tu última respuesta.',
    competicionAyuda: '¿En qué competición quieres jugar?', teInscribes: 'Te inscribes en', enlaceOtro: '¿No es tu equipo?',
    tienes: '¿Tienes equipo?', conEquipo: 'Tengo equipo', conEquipoAyuda: 'Lo eliges de la lista de equipos inscritos.',
    sinEquipo: 'No tengo equipo: busco uno', sinEquipoAyuda: 'Solo tus datos de contacto: Konamigas te busca un equipo de tu nivel.',
    equipo: 'Tu equipo', equipoAyuda: 'Busca tu equipo por su nombre.', noSale: '¿No sale tu equipo? Tu capitana tiene que inscribirlo primero.', noSaleCapitana: 'Soy la capitana: inscribir al equipo',
    todaviaNadie: 'Todavía no hay equipos inscritos en esta competición.',
    datos: 'Tus datos', nombre: 'Nombre', nombreAyuda: 'Solo el nombre; los apellidos, abajo.', apellido1: 'Primer apellido', apellido2: 'Segundo apellido',
    nacimiento: 'Fecha de nacimiento', documento: 'DNI, NIE o pasaporte', telefono: 'Teléfono (móvil)', email: 'Email', emailAyuda: 'Con este email podrás entrar más adelante a ver tu perfil.',
    email2: 'Repite tu email', email2Ayuda: 'Para que no se cuele ninguna errata.', instagram: 'Usuario de Instagram', instagramAyuda: 'Síguenos en @konamigasbarcelona, que queremos crear mucho mucho contenido sobre vosotras.',
    camiseta: 'Tu camiseta', eligeEquipo: 'Elige primero tu equipo.', mirando: 'Mirando los dorsales libres…',
    inscritas: 'Ya inscritas ({N})', primera: 'Todavía no se ha inscrito nadie de tu equipo: eres la primera.', capitanaEt: 'capitana',
    dorsal: 'Dorsal y talla', dorsalAyuda: 'Con tu inscripción tienes incluida tu camiseta oficial. Estas son las combinaciones de dorsal y talla que quedan libres en tu equipo.',
    dorsalOtro: 'Otra combinación de dorsal y talla', dorsalOtroAyuda: 'Cualquier camiseta fuera de las combinaciones de la lista tiene un suplemento de 10 €.', cogidos: 'Ya están cogidos: {L}.',
    dorsalSolo: 'Dorsal', talla: 'Talla', tallaElige: 'Elige tu talla', tallaEt: 'Talla {T}', camElige: 'Elige tu dorsal', camDorsal: 'Dorsal {D}', camTallaSin: 'La talla va con el dorsal',
    packIncluida: 'El {D} con talla {T} está incluido en tu inscripción, no se paga: lo hemos marcado en la lista.',
    packOtraTalla: 'El {D} solo va incluido en talla {T}. En talla {U} pagas 10 € más.', suplemento: 'Esta combinación no está en el pack: pagas 10 € más.',
    suplementoHecho: 'Tu camiseta va fuera del pack: lleva un suplemento de 10 €.', verTodos: 'Ver los {N} equipos', aceptado: 'Aceptado',
    sinColor: 'El color, cuando el equipo esté confirmado', tuColor: 'Vuestro color',
    busco: 'Para buscarte equipo', buscoAyuda: 'Con esto te buscamos un equipo de tu nivel y de tus días. Cuando lo tengamos, te enviamos el enlace para completar la inscripción (camiseta, normas y lo demás).',
    tuNivel: 'Tu nivel', tusDias: 'Días que te van bien', portera: 'Juego de portera', enBanco: 'Que los equipos que buscan jugadoras me vean en el banco (mi nombre con la inicial del apellido, mi edad aproximada, mi nivel y mis días)',
    bancoTelefono: 'Y que me puedan escribir por WhatsApp (se verá mi teléfono)',
    interesan: 'Te interesan estos equipos: se lo diremos.', quitar: 'Quitar',
    derechos: 'Derechos y responsabilidades', aceptarTodo: 'Aceptar normas, datos y exención', seguro: 'Quiero información del seguro médico opcional',
    ultimo: 'Por último', temporadas: '¿Cuántas temporadas llevas en Konamigas?', temporadasOpciones: ['Es mi primera', '1', '2', '3', '4 o más'], conocio: '¿Cómo conociste Konamigas?', conocioElige: 'Elige una', conocioOpciones: ['Amigas', 'Redes sociales', 'Internet', 'Otro'],
    comentarios: '¿Algo más que contarnos?', comentariosAyuda: 'Propuestas nuevas, críticas constructivas, piropos a los árbitros, reflexiones personales, dudas, consejos… etcétera.',
    boton: 'Enviar mi inscripción', botonBusco: 'Apuntarme para buscar equipo',
    gracias: 'Gracias', inscrita: 'Ya estás inscrita en {EQUIPO}', apuntadaTitulo: 'Apuntada', apuntada: 'Te escribiremos en cuanto tengamos un equipo para ti, con el enlace para completar la inscripción.',
    guardada: 'Hemos guardado tu última respuesta.', tuCamiseta: 'Tu camiseta: dorsal {D}, talla {T}.',
    ahora: 'Y ahora', ahoraTexto: ['La inscripción la paga el equipo: lo habla Konamigas con vuestra capitana.', 'Tu camiseta va en el pedido del equipo: te la damos en la pista.', 'Te escribiremos al teléfono y al email que has puesto.'],
    compartir: '¿Falta alguien de tu equipo? Pásale el enlace:', mensaje: '¡Hola! Para inscribirte en {EQUIPO} en Konamigas, rellena esto: {URL}',
    otra: 'Inscribir a otra jugadora',
    resumen: { competicion: 'Competición', temporadas: 'Temporadas', equipo: 'Equipo', busco: 'Busco equipo', nombre: 'Nombre', nacimiento: 'Nacimiento', documento: 'Documento', dias: 'Días', interesan: 'Te interesan', mas10: '+10 €', telefono: 'Teléfono', email: 'Email', nivel: 'Nivel', camiseta: 'Camiseta', camisetaV: 'Dorsal {D}, talla {T}', datos: 'Datos', aceptado: 'Aceptado', todo: 'Todo', deN: '{A} de {B}' },
    errores: {
      dorsalNumero: 'El dorsal es un número del 0 al 99.', dorsalCogido: 'El {D} ya lo tiene otra jugadora de tu equipo. Elige otro.',
      temporadas: 'Dinos cuántas temporadas llevas en Konamigas.', fecha: 'Revisa tu fecha de nacimiento.', fechaNoExiste: 'Esa fecha no existe.', tienes: 'Dinos si tienes equipo.', equipo: 'Elige tu equipo de la lista.', combinacion: 'Elige tu dorsal y tu talla.', nivel: 'Elige tu nivel.', dias: 'Marca al menos un día.', aceptaUna: 'Hay que aceptarlo para inscribirse.', edad: 'Para jugar en Konamigas hay que tener {N} años cumplidos.',
      email: 'Revisa tu email: tiene que ser como nombre@dominio.com, sin espacios.', email2: 'Los dos emails no son iguales.',
      telEs: 'Un móvil de España tiene 9 cifras y empieza por 6 o 7 (o un fijo, por 8 o 9).', telOtro: 'Revisa el número: solo cifras, sin el prefijo.',
      docLetra: 'La letra de tu {T} no cuadra con el número: revísalo.', docSinLetra: 'A tu DNI le falta la letra.', doc: 'Revisa tu DNI, NIE o pasaporte.',
      acepta: 'Para que la inscripción valga tienes que aceptar la normativa, tus datos y la exención de responsabilidad.', aceptaDatos: 'Para apuntarte tienes que aceptar el tratamiento de tus datos.'
    }
  },

  acepta: {
    ACEPTA_NORMAS: { titulo: 'Normas Konamigas', texto: 'Importante leer este apartado: se explican, entre otras cosas, las sanciones por faltas de asistencia. Si no la aceptas, la inscripción no vale.',
      leer: 'Leer la normativa', si: 'He leído y acepto la normativa', obligatoria: true },
    ACEPTA_DERECHOS_IMAGEN: { titulo: 'Derechos de imagen', texto: 'Para destacar la emoción de la liga Konamigas, hacemos fotos y vídeos de los partidos y actividades para nuestras redes sociales y para contenido promocional en nuestras plataformas. Si lo aceptas, podremos publicar las imágenes en las que salgas.',
      si: 'Acepto que se publiquen mis fotos y vídeos', obligatoria: false, no: 'Si no lo aceptas, no publicaremos fotos en las que salgas.' },
    ACEPTA_DATOS: { titulo: 'Tus datos', texto: 'Para enriquecer la experiencia de Konamigas, vuestros datos de participación (nombres, resultados, estadísticas) podrán ser utilizados en comunicaciones internas y contenido promocional. Vuestros números de teléfono y correos electrónicos también podrán usarse para futuros comunicados importantes y novedades de la liga.',
      si: 'Consiento el tratamiento de mis datos personales según la política de privacidad', obligatoria: true },
    ACEPTA_RESPONSABILIDAD: { titulo: 'Exención de responsabilidad', texto: 'Konamigas S.L. no se hace responsable de las lesiones físicas o daños corporales que puedan producirse durante los entrenamientos, partidos o cualquier actividad relacionada con la liga, a menos que el seguro médico opcional ofrecido por Konamigas S.L. haya sido contratado expresamente por el participante y se encuentren cubiertas por dicho seguro. La intención de contratar este seguro deberá ser comunicada explícitamente al equipo gestor de Konamigas S.L. para su formalización. Si no la aceptas, la inscripción no vale.',
      si: 'Acepto la exención de responsabilidad', obligatoria: true }
  },

  normativa: {
    titulo: "Normas de Konamigas para disfrutar del fútbol",
    // T0872 · Cada norma, [título, texto]; el título va en negrita. Debajo de la 1, sus apartados: «siempre» y, según la
    // competición tenga o no carta de aplazamiento (su dato «carta», T0972; sin el dato, con carta), «conCarta» o «sinCarta».
    puntos: [
      ["Los partidos no se anulan.", "Solo en caso de lluvia, nieve, huracán o tsunami podrá el árbitro suspender un partido, si lo considera necesario, y se fijará otro día para jugarlo."],
      ["Jugadoras.", "Para empezar un partido hacen falta al menos 4 jugadoras. En el campo juegan 5, portera incluida. Los cambios son ilimitados, pero se harán de forma ordenada y nunca en mitad de una jugada."],
      ["Puntualidad.", "Los partidos empiezan a su hora. Por cada 7 minutos de retraso, el equipo que ya esté preparado podrá pedir un gol en contra del equipo que llegue tarde o que no tenga 4 jugadoras listas."],
      ["Saques de banda y córneres.", "Se hacen con el pie y con el balón parado en el suelo; si no, el árbitro podrá mandar repetirlos. La portera puede sacar con el pie o con la mano."],
      ["Duración.", "Los partidos duran 45 minutos y no se alargan en ningún caso, porque a continuación empieza otro. Por eso pedimos la máxima puntualidad."],
      ["No hay cesión.", "Si una jugadora pasa el balón a su portera, esta puede cogerlo con la mano sin ningún problema."],
      ["Faltas por mano.", "Se sacan siempre como tiro directo."],
      ["Barrera.", "Solo se pone si la jugadora que va a sacar la falta la pide, y se coloca a 5 pasos del balón; en ese caso, hay que esperar al pitido del árbitro para chutar. Si no la pide, basta con colocar bien el balón para chutar o pasar cuando quiera."],
      ["Gol de saque de banda.", "No se puede marcar directamente de saque de banda: para que el gol valga, alguna jugadora tiene que tocar el balón, aunque sea mínimamente, antes de que entre en la portería."],
      ["Techo.", "Si el balón toca la red que cubre la pista, se saca de banda."],
      ["Eliminatorias.", "En las eliminatorias solo pueden jugar jugadoras inscritas en la liga. El resto de la temporada pueden venir amigas o conocidas, siempre que conozcan esta normativa."],
      ["Regla de oro.", "Cualquier sospecha de falta de alegría o de actitud pesimista se castigará con la expatriación konamicense. La sonrisa desenfrenada y la coleta alegre son condición sine qua non para jugar en esta liga. Queda dicho."]
    ],
    primera: {
      siempre: [["No presentarse.", "El equipo que no se presente a un partido será sancionado con 60 €, que pagará a la liga antes de jugar el siguiente: 50 € son para el equipo perjudicado, como compensación, y 10 € para quien arbitre el partido."]],
      conCarta: [["Carta de aplazamiento.", "Cada equipo tiene una por temporada. Para usarla hay que avisar a Konamigas con al menos 7 días de antelación, y el partido se jugará otro día."], ["Aplazar tarde o sin carta.", "Si se avisa con menos de 7 días, o el equipo ya ha gastado su carta, se sanciona igual que no presentarse (60 €), y Konamigas decide si el partido se juega otro día."]],
      sinCarta: [["Sin aplazamientos.", "En esta competición no hay carta de aplazamiento: si un equipo no puede jugar un partido, se sanciona igual que no presentarse (60 €)."]]
    },
    firma: "¡Muchas gracias y a disfrutar! Firmado: el C.A.P.K. (Comité de Árbitros Profesionales de Konamigas)."
  },

  banco: {
    titulo: 'Banco de jugadoras y equipos', para: 'Equipos que buscan jugadoras y jugadoras que buscan equipo. Cada una enseña lo que quiere: si no deja su teléfono, Konamigas os pone en contacto.',
    anos: '{N} años', puede: 'Puede: {D}', desdeHoy: 'Busca equipo desde hoy', desdeAyer: 'Busca equipo desde ayer', desdeHace: 'Busca equipo desde hace {N} días',
    escribirle: 'Escribirle por WhatsApp', copiarTel: 'Copiar teléfono', hola: '¡Hola {N}! Te escribimos desde el banco de Konamigas: buscamos jugadora para nuestro equipo.',
    pedirContacto: 'Pedir su contacto a Konamigas', pedirContactoIg: 'Para contactarla, escríbenos con su referencia ({REF}):',
    equipos: 'Equipos que buscan jugadoras', jugadoras: 'Jugadoras que buscan equipo', todas: 'Todas las competiciones',
    buscan: 'Buscan {N}', buscanAlgunas: 'Buscan jugadoras', inscritas: '{N} inscritas', nivel: 'Nivel {N}', portera: 'Portera', 
    meInteresa: 'Me interesa', sinEquipos: 'Ahora mismo ningún equipo busca jugadoras.', sinJugadoras: 'Ahora mismo no hay jugadoras buscando equipo.',
    mensaje: '¡Hola Konamigas! Somos el equipo ____ y nos interesa la jugadora {REF} del banco (nivel {NIVEL}, {DIAS}).',
    salir: '¿Ya no buscas? Salir del banco', salirTexto: 'Si ya tienes equipo o has cambiado de idea, entra con el correo con que te apuntaste: te mandamos un código. Si eres capitana, tu equipo deja de salir como que busca jugadoras.',
    salirBoton: 'Salir del banco', salidaJugadora: 'Hecho: ya no sales en el banco ni te buscamos equipo. Si cambias de idea, vuelve a apuntarte.', salidaEquipo: 'Hecho: tu equipo ya no sale como que busca jugadoras.',
    siEncuentras: 'Si encuentras equipo por tu cuenta o cambias de idea, puedes salir cuando quieras:',
    marcado: 'Te interesa', teInteresaUno: 'Te interesa 1 equipo', teInteresan: 'Te interesan {N} equipos', apuntarme: 'Apuntarme',
    otraComp: 'Solo puedes marcar equipos de una competición a la vez: hemos empezado de nuevo con este.',
    apuntate: '¿Buscas equipo?', apuntateBoton: 'Apuntarme sin equipo', equipoBusca: '¿A tu equipo le faltan jugadoras?', equipoBuscaTexto: 'Márcalo al inscribir el equipo («¿Buscáis jugadoras?») o pídenoslo y os sacamos aquí.'
  },

  // T0343 · La capitana elige el color de su equipo (?f=color&e=…&k=…, el enlace que le manda Konamigas).
  color: {
    titulo: 'El color de vuestra camiseta', mirando: 'Mirando los colores de tu liga…',
    sinLiga: 'Vuestra liga todavía no está cerrada. Cuando lo esté, Konamigas os dirá cuándo se eligen los colores.',
    sinHora: 'Todavía no sabemos cuándo se abren los colores de vuestra liga. Lo anunciaremos en Instagram.',
    pronto: 'Los colores de vuestra liga se abren el {D} a las {H}. Volved a este enlace a esa hora: el primer equipo que coge un color se lo queda.',
    sinColores: 'Todavía no hay colores para elegir en vuestra liga. Escríbenos y lo miramos.',
    elige: 'Elegid el color de vuestro equipo entre los que quedan libres en vuestra liga. El primero que coge un color se lo queda.',
    vuestro: 'Vuestro color: {C}', cambiar: 'Podéis cambiarlo mientras no se pidan las camisetas.', fijo: 'Vuestras camisetas ya están pedidas: el color ya no se puede cambiar.',
    libre: 'Libre', cogido: 'Lo tiene {E}', vuestroCorto: 'El vuestro', boton: 'Quedarnos el {C}', guardando: 'Guardando…', hecho: 'Hecho: vuestro color es el {C}.',
    actualizar: 'Ver cómo está ahora', noEnlace: 'Este enlace no es válido. Pedid el vuestro a Konamigas.', cogidoYa: 'Otro equipo acaba de coger ese color. Elegid otro.', aunNo: 'Los colores de vuestra liga aún no se han abierto.'
  },

  // T0836 · El equipo que ya juega: la capitana entra con un código a su correo.
  codigo: {
    correo: 'Correo de la capitana', pedir: 'Mandarme el código', enviando: 'Enviando…', enviado: 'Te hemos mandado un código a {C}.',
    codigo: 'Código del correo', llega: 'Llega en un minuto. Mira también en Promociones.', entrar: 'Entrar', entrando: 'Entrando…', otro: 'Mandarme otro código',
    noLlega: '¿No te llega? Si con este correo no tenemos a ninguna capitana, no se manda: prueba con otro.', entera: 'Rellenar la inscripción entera',
    buzon: 'Ver el buzón de pruebas', sinBuzon: 'Aquí no hay buzón de pruebas para este correo (solo los de @ejemplo.com; en DEV, después de entrar con tu Google en la app Utilo DEV).', buzonVacio: 'No ha llegado nada a este correo: si no es de ninguna capitana, no se manda.',
    cifras: 'El código son las cifras que te han llegado al correo.', mal: 'Ese código no vale: puede que te hayas equivocado en una cifra o que haya caducado. Pide otro si hace falta.',
    muchos: 'Has pedido muchos códigos seguidos: espera unos minutos y vuelve a probar.', caducada: 'Tu sesión ha caducado: pide otro código.', eligeComp: 'Elige primero la competición.',
    dentro: 'Has entrado con {C}.', seguir: 'Seguir', otroCorreo: 'Usar otro correo', atras: 'Volver',
    sinTitulo: 'No sale ningún equipo con este correo', sinTexto: 'Con {C} no eres capitana de ningún equipo de esta temporada ni de la pasada.',
    sinOtra: 'Soy la capitana, pero uso otro.', soyJugadora: 'Apuntarme como jugadora', soyJugadoraAyuda: 'La capitana ya ha inscrito al equipo.', probarOtro: 'Probar con otro correo',
    enteraAyuda: 'Ahora la capitana soy yo, y el equipo todavía no está inscrito.',
    elegir: 'Hola, {N}. ¿Qué equipo apuntas?', yaEn: 'Ya está en {C}', jugadoras: '{N} jugadoras',
    jugaisDia: 'Jugáis en la liga los {D}', jugaisEn: 'Jugasteis en {C}', nivel: 'nivel {N}',
    yaTitulo: '{E} ya está en {C}', yaTexto: 'Lo apuntasteis el {F}. No hace falta volver a hacerlo.', dentroN: 'Jugadoras dentro',
    nuevas: 'Si se une alguna nueva, que se apunte con vuestro enlace:', otroEquipo: 'Apuntar a otro equipo', cambiado: '¿Algo ha cambiado?',
    dias: '¿Qué días os va bien el año que viene?', diasOtra: '¿Qué días os va bien?', diasAyuda: 'Salen marcados los de este año.', sinFactura: 'Sin factura', factura: 'Factura',
    quienViene: '¿Quién viene a {C}?', quienSigue: '¿Quién sigue?', capitana: 'Capitana', menor: 'Menor de 18: su madre, padre o tutor lo autoriza por correo',
    sinTutor: 'Menor de 18 sin su tutor: que se apunte ella con vuestro enlace', conOtro: 'Ya va a {C} con {E}: solo con un equipo',
    capitanaOtro: 'Tú ya vas a {C} con {E}: cada jugadora, solo con un equipo. Si tenéis que cambiar algo, escríbenos.',
    vienen: 'Vienen {N} de {T}', pocas: 'Solo vienen {N}', pocasTexto: 'Un equipo necesita al menos {M} jugadoras. Podéis apuntaros igual y que las demás se unan con vuestro enlace.',
    apuntar: 'Apuntar a {E}', apuntando: 'Apuntando…', senalPlaza: 'Señal de {S} para reservar la plaza',
    hecho: 'Dentro', hechoEn: '{E}, en {C}', hechoSenal: 'Para confirmar la plaza os escribiremos por WhatsApp para pedir la señal de {S}.', hechoSin: 'Os escribiremos por WhatsApp para confirmar la plaza.',
    hechoCorreo: 'Te lo hemos mandado todo a {C}.', dentroUna: '1 jugadora ya está dentro', dentroVarias: 'Las {N} jugadoras ya están dentro',
    pendientes: '{L}: cuando su madre, padre o tutor lo autorice. Ya le hemos escrito.'
  },
  // T0944 · La que ya está en Konamigas entra con un código a su correo antes de seguir (maqueta con el visto bueno de Javi).
  entrar: {
    titulo: 'Ya estás en Konamigas', texto: 'Para que nadie se pueda inscribir en tu nombre, entra con un código que te mandamos a tu correo, {C}. Lo que has rellenado no se pierde: se envía en cuanto entras.',
    tituloCap: 'La capitana ya está en Konamigas', textoCap: 'Para inscribir el equipo con ella de capitana, que entre con un código que le mandamos a su correo, {C}.',
    tituloBanco: 'Entra con tu correo',
    correo: 'Tu correo', correoCap: 'Correo de la capitana', enviar: 'Entrar y enviar la inscripción', salir: 'Entrar y salir del banco',
    noLlega: '¿No te llega? Si ese no es el correo que tenemos, no se manda: prueba con el otro o escríbenos por WhatsApp.',
    cambiado: '¿Ya no usas ese correo? Escríbenos por WhatsApp y lo cambiamos.', otroCorreo: 'Usar otro correo'
  },
  confirmar: {
    gracias: 'Recibida', titulo: 'Te confirmamos por WhatsApp',
    texto: 'Ya estabas en Konamigas y no tenemos un correo tuyo para confirmar que eres tú. Antes de activar tu inscripción en {E} te escribimos por WhatsApp.',
    textoBanco: 'Ya estabas en Konamigas y no tenemos un correo tuyo para confirmar que eres tú. Antes de buscarte equipo te escribimos por WhatsApp.',
    dorsal: 'Tu dorsal (el {D}) queda guardado mientras tanto.'
  },
  despedida: "¡VIVA LA VIDA! ¡VIVA KONAMIGAS Y, SOBRE TODO, VIVA VOSOTRAS!", // T0872 · el lema de Konamigas, en mayúsculas y con exclamaciones: excepción a su ficha de estilo,
  animo: 'Asegura la plaza de tu equipo.'
};

window.INS_TEXTOS.ca = {
  dias: { Lunes: 'Dilluns', Martes: 'Dimarts', Miércoles: 'Dimecres', Jueves: 'Dijous', Viernes: 'Divendres', Sábado: 'Dissabte', Domingo: 'Diumenge' },
  meses: ['gener', 'febrer', 'març', 'abril', 'maig', 'juny', 'juliol', 'agost', 'setembre', 'octubre', 'novembre', 'desembre'],
  general: {
    cabecera: 'Inscripcions', privacidad: 'Llegir la política de privacitat', privacidadPie: 'Privacitat', faltaDato: 'Falta aquesta dada.', y: 'i', o: 'o', cargando: 'Carregant…', volver: "Tornar a l'inici", falta: 'Falta', opcional: 'opcional', resumen: 'Resum', faltan: 'Falten {N}', faltaUno: 'Falta 1', ver: 'Veure',
    listo: 'Tot a punt per enviar', enviando: 'Enviant… pot trigar uns segons', revisa: 'Revisa el que està marcat en vermell.',
    sinConexion: 'No hi ha connexió. Comprova internet i torna-ho a enviar.', reintentar: 'Tornar-ho a provar', errorTecnico: "Ara no ho hem pogut carregar. Torna-ho a provar d'aquí a un moment; si continua igual, escriu-nos per WhatsApp.",
    noAbierta: "Les inscripcions encara no estan obertes. Torna-hi aviat o escriu-nos per Instagram.",
    sinCompeticiones: 'Ara mateix no hi ha cap competició amb inscripcions obertes.',
    borrador: 'Continuem on ho vas deixar.', deCero: 'Començar de zero', copiar: 'Copiar', copiado: 'Copiat', porWhatsapp: 'Enviar-ho per WhatsApp',
    temporada: 'Temporada {T}', porEquipo: 'per equip', iva: '+ IVA', precioConfirmar: 'Preu per confirmar', buscar: 'Escriu per buscar-lo',
    nada: 'No trobem aquest equip.', si: 'Sí', no: 'No', cambiar: 'Canviar', contacto: 'Escriu-nos per WhatsApp', instagram: 'Instagram',
    dia: 'Dia', mes: 'Mes', ano: 'Any', idiomaPregunta: 'En quin idioma prefereixes que t\'escriguem?'
  },
  plazas: { libre: 'Queden places', ultimas: 'Últimes places', completo: "Complet, amb llista d'espera" },
  detalle: { precio: 'Preu', incluye: 'Inclou', fechas: 'Dates', dias: 'Dies', horario: 'Horari', del: 'Del {A} al {B}' },
  incluye: { partidos: '{N} partits de lliga per equip', copa: 'Copa eliminatòria inclosa', otra: '{X} inclosa', equipacion: 'Equipació oficial per a cada jugadora' },
  horarios: 'Un dia fix a la setmana. Els horaris són rotatius: cada setmana a una hora diferent{HORAS}, perquè totes jugueu a totes les hores.',
  horasEntre: ', entre les {A} i les {B}', horasA: ', a les {A}',

  portada: {
    entrada: "Lligues de futbol per jugar amb les teves amigues a Barcelona. Una nit fixa a la setmana, cinc contra cinc i amb equips del vostre nivell.",
    quien: "A què t'apuntes?", desde: 'des de {M}',
    grupos: { amigas: ['Amb les meves amigues', "Per a equips d'amigues, de qualsevol nivell."], mayores: ['Amb amigues de +23', 'Si totes teniu més de 23 anys.'], empresa: ['Amb la meva empresa', "Per a equips d'empresa."] },
    llenas: "Completes aquesta temporada", llenaPara: "Està complet: us apuntem a la llista d'espera i no pagueu res fins que hi hagi plaça.",
    hayPlazas: 'Hi ha places', abierto: 'Obert', completo: 'Complet', espera: "Llista d'espera", ultima: 'última plaça', ultimas: 'últimes places',
    noches: 'Quines nits podeu?', nochesPara: 'Toqueu totes les que us vagin bé: en jugareu una, sempre la mateixa.',
    unaNoche: 'Jugueu els {D}', unaNochePara: 'La mateixa nit tota la temporada.', haySitio: 'Hi ha lloc els {D}', haySitioPara: "Si us va millor una altra nit, toqueu-la i entreu a la seva llista d'espera.",
    bien: 'Ens va bé', bienUna: 'Ens va bé, queda 1 plaça', bienQuedan: 'Ens va bé, queden {N} places', bienEspera: "Ens va bé, en llista d'espera",
    enCorto: 'Aquestes són les seves dates', enCortoPara: "Apunteu l'equip i us diem quan jugueu.", temporadaEntera: 'tota la temporada', seJuega: 'Es juga a {S}.',
    apuntar: "Apuntar l'equip", entrarLista: 'Entrar a la llista', yEspera: "i llista d'espera: {D}", soloEspera: "en llista d'espera: no pagueu res fins que hi hagi plaça",
    sola: 'Vinc sola', solaCorto: 'Et busquem equip', solaPara: "Apunta't tu i et posem amb un equip del teu nivell on falti gent. Si prefereixes triar, mira quins equips busquen jugadora.", solaBoton: 'Apuntar-me sola', solaBanco: 'Veure equips que busquen',
    cerrado: 'Ara no hi ha cap lliga oberta', proximas: 'El que ve',
    pasosTitulo: 'Apuntar-vos és cosa de minuts',
    pasos: [["La capitana apunta l'equip", 'Tria les nits i omple el formulari, una sola vegada.'], ["Passa l'enllaç a les amigues", "Cadascuna s'apunta des del mòbil i tria dorsal i talla."], ['Us confirmem la nit', 'Reserveu la plaça amb la paga i senyal, i a jugar.']],
    jugadora: 'El teu equip ja està inscrit?', jugadoraBoton: "Apunta't com a jugadora",
    avisame: {
      para: "Deixa'ns el teu correu i t'avisem així que obri la teva.", quien: 'Amb qui véns?', correo: 'El teu correu', boton: "Aviseu-me",
      solo: "T'escrivim només per a això i et pots esborrar quan vulguis.", privacidad: 'Privacitat',
      faltaQuien: "Digue'ns amb qui véns, per avisar-te només del que és teu.", malCorreo: 'Revisa el correu: no sembla complet.',
      hecho: "Apuntat, t'avisem", hechoPara: 'Escriurem a {E} així que obri una lliga per a tu.',
      borrar: 'Esborrem el teu correu?', borrarPara: "Deixarem de tenir-lo i no t'avisarem quan obri la teva lliga.", borrarBoton: 'Esborrar el meu correu',
      borrado: 'Esborrat', borradoPara: "Ja no tenim el teu correu i no t'avisarem. Si canvies d'idea, torna a deixar-lo a Inscripcions.",
      noEsta: 'Aquest enllaç ja no val', noEstaPara: "Pot ser que ja esborressis el teu correu o que ja t'hàgim avisat. Si creus que encara el tenim, escriu-nos."
    },
    faq: 'Dubtes freqüents',
    preguntas: [
      ['I si encara no som prou?', "Inscriviu l'equip igualment: es juga amb 5 (i en calen 4 per començar). Podeu buscar reforços a «Buscar equip», i us ajudem."],
      ['Quan comença?', 'Les dates de cada competició són a dalt, sota les nits. Quan confirmem la vostra plaça, us diem la lliga, el dia i el calendari.'],
      ['Com es paga?', "En inscriure l'equip us demanem la paga i senyal per reservar la plaça. La resta, més endavant. Ho paga l'equip, no cada jugadora."],
      ['I si un dia no podem anar-hi?', 'Aviseu com més aviat millor el vostre gestor. Els partits no s\'anul·len: mireu les normes per als ajornaments i les sancions.'],
      ['Soc jugadora i no tinc equip', "Inscriu-te com a jugadora i marca «No tinc equip»: te'n busquem un del teu nivell. També pots mirar «Buscar equip»."]
    ]
  },

  equipo: {
    titulo: 'Inscriure el meu equip', para: 'Ho omple la capitana, una vegada per equip.',
    competicion: 'Competició', competicionAyuda: 'A quina lliga us voleu inscriure?',
    jugado: 'Què vols fer?', jugadoSi: 'Tornar a inscriure el meu equip', jugadoNo: 'Inscriure un equip nou', yaEsta: 'Apuntar-me a un equip ja inscrit', yaEstaAyuda: "Soc jugadora. Jugo la nit del meu equip, sense triar dies.",
    jugadoSiAyuda: "T'enviem un codi al correu i us surten les vostres dades i les vostres jugadores.", jugadoSiManual: "Trieu el vostre equip de la llista.", jugadoNoAyuda: "Ompliu la inscripció sencera.",
    anterior: 'Quin era el vostre equip?', anteriorAyuda: "Surt amb l'última temporada i la lliga on va jugar, per si n'hi ha dos amb el mateix nom. Si sou la unió de diversos equips, trieu-ne un i expliqueu-ho als comentaris.",
    buscarAnterior: 'Escriu el nom del teu equip', yaInscrito: 'Ja està inscrit en aquesta competició', sinTemporadas: 'Sense temporades jugades', noAnterior: "No trobem aquest equip. Escriu una altra part del nom o torna enrere i tria «Inscriure un equip nou».",
    nombre: "Nom de l'equip", nombreAyuda: "Màxim 20 caràcters, espais inclosos. Es podrà canviar més endavant. Si dos equips trien el mateix nom, es queda el que abans completi la inscripció. Per exemple, AMIGAS DEL COLE o PELOTUDAS hi caben; LAS MAS AMAS DE BCN FC no (22 caràcters).",
    capitana: 'Nom i cognom de la capitana', telefono: 'Telèfon de la capitana', email: 'Email de la capitana', emailAyuda: "T'enviarem aquí tot el de la inscripció.",
    cuantas: 'Quantes sou?', cuantasAyuda: 'Més o menys: ens ajuda a saber si us arriba i a preveure les samarretes.',
    nivel: "Nivell de l'equip", nivelAyuda: 'La idea és agrupar-vos amb equips del vostre mateix nivell :)', nivelExtremos: ['Començant', 'Molt competitives'],
    dias: 'Dia i instal·lació', diasAyuda: 'Marca el dia o els dies que us aniria bé jugar.', esperaAyuda: "Un dia complet també es pot marcar: us apuntem a la llista d'espera per si queda un forat.",
    horasAyuda: 'Si hi ha alguna cosa que hàgim de saber dels vostres horaris, escriu-ho als comentaris.', disponible: 'Disponible',
    busca: 'Busqueu jugadores?', buscaAyuda: "Si dieu que sí, el vostre equip surt a la borsa i les que busquen equip us poden trobar.", buscaCuantas: 'Quantes us en falten?',
    factura: 'Necessiteu factura?', facturaAyuda: 'Per exemple, si ho paga una empresa.', facturaNombre: 'Nom o raó social', facturaNif: 'NIF o CIF', facturaDireccion: 'Adreça fiscal', facturaEmail: 'Email per a la factura',
    comentarios: 'Alguna cosa a comentar?', comentariosAyuda: 'Sempre benvinguts qualsevol tipus de comentaris, propostes, crítiques constructives o el que sigui.',
    boton: "Inscriure l'equip", enviando: 'Inscrivint…',
    gracias: 'Gràcies infinites', inscrito: 'Equip inscrit', enEspera: "Sou a la llista d'espera",
    esperaTodo: "Els dies que heu triat ({D}) són complets: sou a la llista d'espera i us escrivim quan hi hagi plaça.", esperaAlgunos: "Algun dels dies que heu triat és complet ({D}): per a aquest, sou a la llista d'espera.",
    graciasEspera: 'Encara no us demanem la paga i senyal: escrivim a la capitana quan hi hagi plaça.',
    graciasTexto: "Ens posarem en contacte aviat amb la capitana per confirmar la disponibilitat. Llavors us demanarem la paga i senyal{SENAL} per confirmar la plaça i la inscripció.",
    siguiente: "Ara, cada jugadora de l'equip (també la capitana) ha d'omplir la seva inscripció. Passa'ls aquest enllaç:",
    mensaje: "Hola equip! Per completar la inscripció de {EQUIPO} a Konamigas, cadascuna ha d'omplir la seva aquí: {URL}",
    laMia: 'Omplir ara la meva',
    errores: { largo: 'Té {N} caràcters: com a màxim 20.', yaInscrito: "Ja hi ha un equip «{E}» inscrit en aquesta competició. Si és el vostre, no cal tornar-ho a fer; si no, trieu un altre nom.",
      nif: 'Revisa el NIF o CIF: de 8 a 12 lletres i xifres.', capitana: 'Escriu el seu nom i el seu cognom.', dias: 'Marca almenys un dia.', anterior: 'Tria el vostre equip de la llista o busca el seu nom.', jugado: 'Tria sí o no.', nivel: 'Tria el nivell.' },
    resumen: { competicion: 'Competició', otros: 'Equip anterior', nuevas: 'Som noves', buscan: 'Us en falten', factura: 'Factura', nombre: 'Nom', capitana: 'Capitana', telefono: 'Telèfon', email: 'Email', nivel: 'Nivell', dias: 'Dies', confirmacion: 'Confirmació', confirmada: 'Confirmada', precio: 'Preu' }
  },

  jugadora: {
    titulo: "Inscriure'm com a jugadora", para: 'Obligatori per a cada jugadora, també la capitana.', paga: "La inscripció la paga l'equip: tu no has de pagar res aquí.",
    repetir: "Necessites canviar alguna cosa? Torna-ho a omplir amb el mateix telèfon i guardarem la teva última resposta.",
    competicionAyuda: 'En quina competició vols jugar?', teInscribes: "T'inscrius a", enlaceOtro: 'No és el teu equip?',
    tienes: 'Tens equip?', conEquipo: 'Tinc equip', conEquipoAyuda: "El tries de la llista d'equips inscrits.",
    sinEquipo: "No tinc equip: en busco un", sinEquipoAyuda: "Només les teves dades de contacte: Konamigas et busca un equip del teu nivell.",
    equipo: 'El teu equip', equipoAyuda: 'Busca el teu equip pel nom.', noSale: "No surt el teu equip? La teva capitana l'ha d'inscriure primer.", noSaleCapitana: "Soc la capitana: inscriure l'equip",
    todaviaNadie: 'Encara no hi ha equips inscrits en aquesta competició.',
    datos: 'Les teves dades', nombre: 'Nom', nombreAyuda: 'Només el nom: el cognom va després.', apellido1: 'Primer cognom', apellido2: 'Segon cognom',
    nacimiento: 'Data de naixement', documento: 'DNI, NIE o passaport', telefono: 'Telèfon (mòbil)', email: 'Email', emailAyuda: 'Amb aquest email podràs entrar més endavant a veure el teu perfil.',
    email2: 'Repeteix el teu email', email2Ayuda: 'Perquè no s\'escoli cap errada.', instagram: "Usuari d'Instagram", instagramAyuda: 'Segueix-nos a @konamigasbarcelona, que volem crear molt molt contingut sobre vosaltres.',
    camiseta: 'La teva samarreta', eligeEquipo: 'Tria primer el teu equip.', mirando: 'Mirant els dorsals lliures…',
    inscritas: 'Ja inscrites ({N})', primera: "Encara no s'ha inscrit ningú del teu equip: ets la primera.", capitanaEt: 'capitana',
    dorsal: 'Dorsal i talla', dorsalAyuda: 'Amb la teva inscripció tens inclosa la samarreta oficial. Aquestes són les combinacions de dorsal i talla que queden lliures al teu equip.',
    dorsalOtro: 'Una altra combinació de dorsal i talla', dorsalOtroAyuda: 'Qualsevol samarreta fora de les combinacions de la llista té un suplement de 10 €.', cogidos: 'Ja estan agafats: {L}.',
    dorsalSolo: 'Dorsal', talla: 'Talla', tallaElige: 'Tria la teva talla', tallaEt: 'Talla {T}', camElige: 'Tria el teu dorsal', camDorsal: 'Dorsal {D}', camTallaSin: 'La talla va amb el dorsal',
    packIncluida: "El {D} amb talla {T} està inclòs a la teva inscripció, no es paga: l'hem marcat a la llista.",
    packOtraTalla: 'El {D} només va inclòs en talla {T}. En talla {U} pagues 10 € més.', suplemento: 'Aquesta combinació no és al pack: pagues 10 € més.',
    suplementoHecho: 'La teva samarreta va fora del pack: porta un suplement de 10 €.', verTodos: 'Veure els {N} equips', aceptado: 'Acceptat',
    sinColor: "El color, quan l'equip estigui confirmat", tuColor: 'El vostre color',
    busco: 'Per buscar-te equip', buscoAyuda: "Amb això et busquem un equip del teu nivell i dels teus dies. Quan el tinguem, t'enviem l'enllaç per completar la inscripció (samarreta, normes i la resta).",
    tuNivel: 'El teu nivell', tusDias: "Dies que et van bé", portera: 'Jugo de portera', enBanco: "Que els equips que busquen jugadores em vegin a la borsa (el meu nom amb la inicial del cognom, la meva edat aproximada, el meu nivell i els meus dies)",
    bancoTelefono: "I que em puguin escriure per WhatsApp (es veurà el meu telèfon)",
    interesan: "T'interessen aquests equips: els ho direm.", quitar: 'Treure',
    derechos: 'Drets i responsabilitats', aceptarTodo: 'Acceptar normes, dades i exempció', seguro: "Vull informació de l'assegurança mèdica opcional",
    ultimo: 'Per acabar', temporadas: 'Quantes temporades portes a Konamigas?', temporadasOpciones: ['És la primera', '1', '2', '3', '4 o més'], conocio: 'Com vas conèixer Konamigas?', conocioElige: "Tria'n una", conocioOpciones: ['Amigues', 'Xarxes socials', 'Internet', 'Altres'],
    comentarios: 'Alguna cosa més a explicar-nos?', comentariosAyuda: 'Propostes noves, crítiques constructives, piropos als àrbitres, reflexions personals, dubtes, consells… etcètera.',
    boton: 'Enviar la meva inscripció', botonBusco: "Apuntar-me per buscar equip",
    gracias: 'Gràcies', inscrita: 'Ja estàs inscrita a {EQUIPO}', apuntadaTitulo: 'Apuntada', apuntada: "T'escriurem quan tinguem un equip per a tu, amb l'enllaç per completar la inscripció.",
    guardada: "Hem guardat la teva última resposta.", tuCamiseta: 'La teva samarreta: dorsal {D}, talla {T}.',
    ahora: 'I ara', ahoraTexto: ["La inscripció la paga l'equip: ho parla Konamigas amb la vostra capitana.", "La teva samarreta va a la comanda de l'equip: te la donem a la pista.", "T'escriurem al telèfon i a l'email que has posat."],
    compartir: "Falta algú del teu equip? Passa-li l'enllaç:", mensaje: "Hola! Per inscriure't a {EQUIPO} a Konamigas, omple això: {URL}",
    otra: 'Inscriure una altra jugadora',
    resumen: { competicion: 'Competició', temporadas: 'Temporades', equipo: 'Equip', busco: 'Busco equip', nombre: 'Nom', nacimiento: 'Naixement', documento: 'Document', dias: 'Dies', interesan: "T'interessen", mas10: '+10 €', telefono: 'Telèfon', email: 'Email', nivel: 'Nivell', camiseta: 'Samarreta', camisetaV: 'Dorsal {D}, talla {T}', datos: 'Dades', aceptado: 'Acceptat', todo: 'Tot', deN: '{A} de {B}' },
    errores: {
      dorsalNumero: 'El dorsal és un número del 0 al 99.', dorsalCogido: "El {D} ja el té una altra jugadora del teu equip. Tria'n un altre.",
      temporadas: 'Digues-nos quantes temporades portes a Konamigas.', fecha: 'Revisa la teva data de naixement.', fechaNoExiste: 'Aquesta data no existeix.', tienes: 'Digues-nos si tens equip.', equipo: 'Tria el teu equip de la llista.', combinacion: 'Tria el teu dorsal i la teva talla.', nivel: 'Tria el teu nivell.', dias: 'Marca almenys un dia.', aceptaUna: "Cal acceptar-ho per inscriure's.", edad: 'Per jugar a Konamigas cal tenir {N} anys complerts.',
      email: 'Revisa el teu email: ha de ser com nom@domini.com, sense espais.', email2: 'Els dos emails no són iguals.',
      telEs: "Un mòbil d'Espanya té 9 xifres i comença per 6 o 7 (o un fix, per 8 o 9).", telOtro: 'Revisa el número: només xifres, sense el prefix.',
      docLetra: 'La lletra del teu {T} no quadra amb el número: revisa-ho.', docSinLetra: 'Al teu DNI li falta la lletra.', doc: 'Revisa el teu DNI, NIE o passaport.',
      acepta: "Perquè la inscripció sigui vàlida has d'acceptar la normativa, les teves dades i l'exempció de responsabilitat.", aceptaDatos: "Per apuntar-te has d'acceptar el tractament de les teves dades."
    }
  },

  acepta: {
    ACEPTA_NORMAS: { titulo: 'Normes Konamigas', texto: "Important llegir aquest apartat: s'hi expliquen, entre altres coses, les sancions per faltes d'assistència. Si no l'acceptes, la inscripció no és vàlida.",
      leer: 'Llegir la normativa', si: "He llegit i accepto la normativa" },
    ACEPTA_DERECHOS_IMAGEN: { titulo: "Drets d'imatge", texto: "Per destacar l'emoció de la lliga Konamigas, fem fotos i vídeos dels partits i activitats per a les nostres xarxes socials i per a contingut promocional a les nostres plataformes. Si ho acceptes, podrem publicar les imatges on surtis.",
      si: 'Accepto que es publiquin les meves fotos i vídeos', no: 'Si no ho acceptes, no publicarem fotos on surtis.' },
    ACEPTA_DATOS: { titulo: 'Les teves dades', texto: "Per enriquir l'experiència de Konamigas, les vostres dades de participació (noms, resultats, estadístiques) es podran fer servir en comunicacions internes i contingut promocional. Els vostres telèfons i correus electrònics també es podran fer servir per a futurs comunicats importants i novetats de la lliga.",
      si: 'Consento el tractament de les meves dades personals segons la política de privacitat' },
    ACEPTA_RESPONSABILIDAD: { titulo: 'Exempció de responsabilitat', texto: "Konamigas S.L. no es fa responsable de les lesions físiques o danys corporals que es puguin produir durant els entrenaments, partits o qualsevol activitat relacionada amb la lliga, tret que l'assegurança mèdica opcional oferta per Konamigas S.L. hagi estat contractada expressament pel participant i estiguin cobertes per aquesta assegurança. La intenció de contractar aquesta assegurança s'haurà de comunicar explícitament a l'equip gestor de Konamigas S.L. per formalitzar-la. Si no l'acceptes, la inscripció no és vàlida.",
      si: "Accepto l'exempció de responsabilitat" }
  },

  normativa: {
    titulo: "Normes de Konamigas per gaudir del futbol",
    // T0872 · Cada norma, [título, texto]; el título va en negrita. Debajo de la 1, sus apartados: «siempre» y, según la
    // competición tenga o no carta de aplazamiento (su dato «carta», T0972; sin el dato, con carta), «conCarta» o «sinCarta».
    puntos: [
      ["Els partits no s'anul·len.", "Només en cas de pluja, neu, huracà o tsunami l'àrbitre podrà suspendre un partit, si ho considera necessari, i es fixarà un altre dia per jugar-lo."],
      ["Jugadores.", "Per començar un partit calen almenys 4 jugadores. Al camp en juguen 5, portera inclosa. Els canvis són il·limitats, però s'han de fer de manera ordenada i mai enmig d'una jugada."],
      ["Puntualitat.", "Els partits comencen a l'hora. Per cada 7 minuts de retard, l'equip que ja estigui preparat podrà demanar un gol en contra de l'equip que arribi tard o que no tingui 4 jugadores a punt."],
      ["Serveis de banda i córners.", "Es fan amb el peu i amb la pilota aturada a terra; si no, l'àrbitre els podrà fer repetir. La portera pot treure amb el peu o amb la mà."],
      ["Durada.", "Els partits duren 45 minuts i no s'allarguen en cap cas, perquè tot seguit en comença un altre. Per això demanem la màxima puntualitat."],
      ["No hi ha cessió.", "Si una jugadora passa la pilota a la seva portera, aquesta la pot agafar amb la mà sense cap problema."],
      ["Faltes per mans.", "Es treuen sempre com a xut directe."],
      ["Barrera.", "Només es posa si la jugadora que ha de treure la falta la demana, i es col·loca a 5 passes de la pilota; en aquest cas, cal esperar el xiulet de l'àrbitre per xutar. Si no la demana, n'hi ha prou de col·locar bé la pilota per xutar o passar quan vulgui."],
      ["Gol de servei de banda.", "No es pot marcar directament de servei de banda: perquè el gol valgui, alguna jugadora ha de tocar la pilota, encara que sigui mínimament, abans que entri a la porteria."],
      ["Sostre.", "Si la pilota toca la xarxa que cobreix la pista, es fa servei de banda."],
      ["Eliminatòries.", "A les eliminatòries només hi poden jugar jugadores inscrites a la lliga. La resta de la temporada poden venir amigues o conegudes, sempre que coneguin aquesta normativa."],
      ["Regla d'or.", "Qualsevol sospita de manca d'alegria o d'actitud pessimista es castigarà amb l'expatriació konamicense. El somriure desfermat i la cua alegre són condició sine qua non per jugar en aquesta lliga. Queda dit."]
    ],
    primera: {
      siempre: [["No presentar-se.", "L'equip que no es presenti a un partit serà sancionat amb 60 €, que pagarà a la lliga abans de jugar el següent: 50 € són per a l'equip perjudicat, com a compensació, i 10 € per a qui arbitri el partit."]],
      conCarta: [["Carta d'ajornament.", "Cada equip en té una per temporada. Per fer-la servir cal avisar Konamigas amb almenys 7 dies d'antelació, i el partit es jugarà un altre dia."], ["Ajornar tard o sense carta.", "Si s'avisa amb menys de 7 dies, o l'equip ja ha gastat la seva carta, se sanciona igual que no presentar-se (60 €), i Konamigas decideix si el partit es juga un altre dia."]],
      sinCarta: [["Sense ajornaments.", "En aquesta competició no hi ha carta d'ajornament: si un equip no pot jugar un partit, se sanciona igual que no presentar-se (60 €)."]]
    },
    firma: "Moltes gràcies i a gaudir! Signat: el C.A.P.K. (Comitè d'Àrbitres Professionals de Konamigas)."
  },

  banco: {
    titulo: 'Borsa de jugadores i equips', para: "Equips que busquen jugadores i jugadores que busquen equip. Cadascuna ensenya el que vol: si no deixa el seu telèfon, Konamigas us posa en contacte.",
    anos: '{N} anys', puede: 'Pot: {D}', desdeHoy: "Busca equip des d'avui", desdeAyer: "Busca equip des d'ahir", desdeHace: 'Busca equip des de fa {N} dies',
    escribirle: 'Escriure-li per WhatsApp', copiarTel: 'Copiar el telèfon', hola: "Hola {N}! T'escrivim des de la borsa de Konamigas: busquem jugadora per al nostre equip.",
    pedirContacto: 'Demanar el seu contacte a Konamigas', pedirContactoIg: 'Per contactar-la, escriu-nos amb la seva referència ({REF}):',
    equipos: 'Equips que busquen jugadores', jugadoras: 'Jugadores que busquen equip', todas: 'Totes les competicions',
    buscan: 'En busquen {N}', buscanAlgunas: 'Busquen jugadores', inscritas: '{N} inscrites', nivel: 'Nivell {N}', portera: 'Portera', 
    meInteresa: "M'interessa", sinEquipos: 'Ara mateix cap equip busca jugadores.', sinJugadoras: 'Ara mateix no hi ha jugadores buscant equip.',
    mensaje: 'Hola Konamigas! Som l\'equip ____ i ens interessa la jugadora {REF} de la borsa (nivell {NIVEL}, {DIAS}).',
    salir: 'Ja no busques? Sortir de la borsa', salirTexto: "Si ja tens equip o has canviat d'idea, entra amb el correu amb què et vas apuntar: t'enviem un codi. Si ets capitana, el teu equip deixa de sortir com que busca jugadores.",
    salirBoton: 'Sortir de la borsa', salidaJugadora: "Fet: ja no surts a la borsa ni et busquem equip. Si canvies d'idea, torna-t'hi a apuntar.", salidaEquipo: 'Fet: el teu equip ja no surt com que busca jugadores.',
    siEncuentras: "Si trobes equip pel teu compte o canvies d'idea, pots sortir quan vulguis:",
    marcado: "T'interessa", teInteresaUno: "T'interessa 1 equip", teInteresan: "T'interessen {N} equips", apuntarme: "Apuntar-me",
    otraComp: "Només pots marcar equips d'una competició alhora: hem tornat a començar amb aquest.",
    apuntate: 'Busques equip?', apuntateBoton: "Apuntar-me sense equip", equipoBusca: 'Al teu equip li falten jugadores?', equipoBuscaTexto: "Marca-ho en inscriure l'equip («Busqueu jugadores?») o demana-ho i us hi traiem."
  },

  // T0343 · La capitana tria el color del seu equip.
  color: {
    titulo: 'El color de la vostra samarreta', mirando: 'Mirant els colors de la teva lliga…',
    sinLiga: 'La vostra lliga encara no està tancada. Quan ho estigui, Konamigas us dirà quan es trien els colors.',
    sinHora: 'Encara no sabem quan s’obren els colors de la vostra lliga. Ho anunciarem a Instagram.',
    pronto: 'Els colors de la vostra lliga s’obren el {D} a les {H}. Torneu a aquest enllaç a aquella hora: el primer equip que agafa un color se’l queda.',
    sinColores: 'Encara no hi ha colors per triar a la vostra lliga. Escriviu-nos i ho mirem.',
    elige: 'Trieu el color del vostre equip entre els que queden lliures a la vostra lliga. El primer que agafa un color se’l queda.',
    vuestro: 'El vostre color: {C}', cambiar: 'El podeu canviar mentre no es demanin les samarretes.', fijo: 'Les vostres samarretes ja estan demanades: el color ja no es pot canviar.',
    libre: 'Lliure', cogido: 'El té {E}', vuestroCorto: 'El vostre', boton: 'Quedar-nos el {C}', guardando: 'Desant…', hecho: 'Fet: el vostre color és el {C}.',
    actualizar: 'Veure com està ara', noEnlace: 'Aquest enllaç no és vàlid. Demaneu el vostre a Konamigas.', cogidoYa: 'Un altre equip acaba d’agafar aquest color. Trieu-ne un altre.', aunNo: 'Els colors de la vostra lliga encara no s’han obert.'
  },

  // T0836 · L'equip que ja juga: la capitana entra amb un codi al seu correu.
  codigo: {
    correo: 'Correu de la capitana', pedir: "Envia'm el codi", enviando: 'Enviant…', enviado: "T'hem enviat un codi a {C}.",
    codigo: 'Codi del correu', llega: 'Arriba en un minut. Mira també a Promocions.', entrar: 'Entrar', entrando: 'Entrant…', otro: "Envia'm un altre codi",
    noLlega: "No t'arriba? Si amb aquest correu no tenim cap capitana, no s'envia: prova amb un altre.", entera: 'Omplir la inscripció sencera',
    buzon: 'Veure la bústia de proves', sinBuzon: "Aquí no hi ha bústia de proves per a aquest correu (només els de @ejemplo.com; a DEV, després d'entrar amb el teu Google a l'app Utilo DEV).", buzonVacio: "No ha arribat res a aquest correu: si no és de cap capitana, no s'envia.",
    cifras: "El codi són les xifres que t'han arribat al correu.", mal: "Aquest codi no val: potser t'has equivocat en una xifra o ha caducat. Demana'n un altre si cal.",
    muchos: "Has demanat molts codis seguits: espera uns minuts i torna-ho a provar.", caducada: 'La sessió ha caducat: demana un altre codi.', eligeComp: 'Tria primer la competició.',
    dentro: 'Has entrat amb {C}.', seguir: 'Continuar', otroCorreo: 'Fer servir un altre correu', atras: 'Tornar',
    sinTitulo: 'No surt cap equip amb aquest correu', sinTexto: "Amb {C} no ets capitana de cap equip d'aquesta temporada ni de la passada.",
    sinOtra: "Soc la capitana, però en faig servir un altre.", soyJugadora: 'Apuntar-me com a jugadora', soyJugadoraAyuda: "La capitana ja ha inscrit l'equip.", probarOtro: 'Provar amb un altre correu',
    enteraAyuda: "Ara la capitana soc jo, i l'equip encara no està inscrit.",
    elegir: 'Hola, {N}. Quin equip apuntes?', yaEn: 'Ja és a {C}', jugadoras: '{N} jugadores',
    jugaisDia: 'Jugueu a la lliga els {D}', jugaisEn: 'Vau jugar a {C}', nivel: 'nivell {N}',
    yaTitulo: '{E} ja és a {C}', yaTexto: "El vau apuntar el {F}. No cal tornar-ho a fer.", dentroN: 'Jugadores dins',
    nuevas: "Si se n'hi afegeix alguna de nova, que s'apunti amb el vostre enllaç:", otroEquipo: 'Apuntar un altre equip', cambiado: 'Ha canviat alguna cosa?',
    dias: "Quins dies us va bé l'any que ve?", diasOtra: 'Quins dies us va bé?', diasAyuda: "Surten marcats els d'aquest any.", sinFactura: 'Sense factura', factura: 'Factura',
    quienViene: 'Qui ve a {C}?', quienSigue: 'Qui continua?', capitana: 'Capitana', menor: 'Menor de 18: la seva mare, pare o tutor ho autoritza per correu',
    sinTutor: "Menor de 18 sense el seu tutor: que s'apunti ella amb el vostre enllaç", conOtro: 'Ja va a {C} amb {E}: només amb un equip',
    capitanaOtro: "Tu ja vas a {C} amb {E}: cada jugadora, només amb un equip. Si heu de canviar alguna cosa, escriu-nos.",
    vienen: 'Hi venen {N} de {T}', pocas: 'Només hi venen {N}', pocasTexto: "Un equip necessita almenys {M} jugadores. Us podeu apuntar igualment i que les altres s'hi afegeixin amb el vostre enllaç.",
    apuntar: 'Apuntar {E}', apuntando: 'Apuntant…', senalPlaza: 'Paga i senyal de {S} per reservar la plaça',
    hecho: 'Dins', hechoEn: '{E}, a {C}', hechoSenal: 'Per confirmar la plaça us escriurem per WhatsApp per demanar-vos la paga i senyal de {S}.', hechoSin: 'Us escriurem per WhatsApp per confirmar la plaça.',
    hechoCorreo: "T'ho hem enviat tot a {C}.", dentroUna: '1 jugadora ja hi és dins', dentroVarias: 'Les {N} jugadores ja hi són dins',
    pendientes: "{L}: quan la seva mare, pare o tutor ho autoritzi. Ja li hem escrit."
  },
  entrar: {
    titulo: 'Ja ets a Konamigas', texto: "Perquè ningú no es pugui inscriure en nom teu, entra amb un codi que t'enviem al teu correu, {C}. El que has omplert no es perd: s'envia quan entres.",
    tituloCap: 'La capitana ja és a Konamigas', textoCap: "Per inscriure l'equip amb ella de capitana, que entri amb un codi que li enviem al seu correu, {C}.",
    tituloBanco: 'Entra amb el teu correu',
    correo: 'El teu correu', correoCap: 'Correu de la capitana', enviar: 'Entrar i enviar la inscripció', salir: 'Entrar i sortir de la borsa',
    noLlega: "No t'arriba? Si aquest no és el correu que tenim, no s'envia: prova amb l'altre o escriu-nos per WhatsApp.",
    cambiado: 'Ja no fas servir aquest correu? Escriu-nos per WhatsApp i el canviem.', otroCorreo: 'Fer servir un altre correu'
  },
  confirmar: {
    gracias: 'Rebuda', titulo: 'Et confirmem per WhatsApp',
    texto: "Ja eres a Konamigas i no tenim cap correu teu per confirmar que ets tu. Abans d'activar la teva inscripció a {E} t'escriurem per WhatsApp.",
    textoBanco: "Ja eres a Konamigas i no tenim cap correu teu per confirmar que ets tu. Abans de buscar-te equip t'escriurem per WhatsApp.",
    dorsal: 'El teu dorsal (el {D}) queda guardat mentrestant.'
  },
  despedida: "VISCA LA VIDA! VISCA KONAMIGAS I, SOBRETOT, VISQUEU VOSALTRES!", // T0872 · el lema de Konamigas, en mayúsculas y con exclamaciones: excepción a su ficha de estilo,
  animo: "Assegura la plaça del teu equip."
};

window.INS_TEXTOS.en = {
  dias: { Lunes: 'Monday', Martes: 'Tuesday', Miércoles: 'Wednesday', Jueves: 'Thursday', Viernes: 'Friday', Sábado: 'Saturday', Domingo: 'Sunday' },
  meses: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  general: {
    cabecera: 'Registration', privacidad: 'Read the privacy policy', privacidadPie: 'Privacy', faltaDato: 'This is missing.', y: 'and', o: 'or', cargando: 'Loading…', volver: 'Back to start', falta: 'Missing', opcional: 'optional', resumen: 'Summary', faltan: '{N} missing', faltaUno: '1 missing', ver: 'Go',
    listo: 'All set to send', enviando: 'Sending… this may take a few seconds', revisa: 'Please check what is marked in red.',
    sinConexion: 'No connection. Check your internet and send it again.', reintentar: 'Try again', errorTecnico: "We couldn't load it just now. Try again in a moment; if it keeps happening, message us on WhatsApp.",
    noAbierta: 'Registration is not open yet. Check back soon or message us on Instagram.',
    sinCompeticiones: 'There are no competitions open for registration right now.',
    borrador: 'We kept what you had filled in.', deCero: 'Start over', copiar: 'Copy', copiado: 'Copied', porWhatsapp: 'Send it on WhatsApp',
    temporada: 'Season {T}', porEquipo: 'per team', iva: '+ VAT', precioConfirmar: 'Price to be confirmed', buscar: 'Type to search',
    nada: "We can't find that team.", si: 'Yes', no: 'No', cambiar: 'Change', contacto: 'Message us on WhatsApp', instagram: 'Instagram',
    dia: 'Day', mes: 'Month', ano: 'Year', idiomaPregunta: 'Which language would you like us to write to you in?'
  },
  plazas: { libre: 'Places left', ultimas: 'Last places', completo: 'Full, with a waiting list' },
  detalle: { precio: 'Price', incluye: 'Includes', fechas: 'Dates', dias: 'Days', horario: 'Times', del: 'From {A} to {B}' },
  incluye: { partidos: '{N} league matches per team', copa: 'Knockout cup included', otra: '{X} included', equipacion: 'Official kit for every player' },
  horarios: 'One fixed day a week. Times rotate: each week at a different time{HORAS}, so every team gets every time slot.',
  horasEntre: ', between {A} and {B}', horasA: ', at {A}',

  portada: {
    entrada: 'Football leagues to play with your friends in Barcelona. One fixed night a week, five-a-side, against teams at your level.',
    quien: 'What are you signing up for?', desde: 'from {M}',
    grupos: { amigas: ['With my friends', 'For teams of friends, at any level.'], mayores: ['With friends over 23', 'If all of you are over 23.'], empresa: ['With my company', 'For company teams.'] },
    llenas: "Full this season", llenaPara: "It's full: we'll put you on the waiting list and you pay nothing until a place opens up.",
    hayPlazas: 'Places left', abierto: 'Open', completo: 'Full', espera: 'Waiting list', ultima: 'last place', ultimas: 'last places',
    noches: 'Which nights suit you?', nochesPara: 'Tap every night that works: you will play one, always the same.',
    unaNoche: 'You play on {D}', unaNochePara: 'The same night all season.', haySitio: 'There is room on {D}', haySitioPara: 'If another night suits you better, tap it to join its waiting list.',
    bien: 'Works for us', bienUna: 'Works for us, 1 place left', bienQuedan: 'Works for us, {N} places left', bienEspera: 'Works for us, on the waiting list',
    enCorto: 'These are the dates', enCortoPara: 'Sign up your team and we will tell you when you play.', temporadaEntera: 'the whole season', seJuega: 'Played at {S}.',
    apuntar: 'Sign up our team', entrarLista: 'Join the list', yEspera: 'and waiting list: {D}', soloEspera: 'on the waiting list: you pay nothing until there is a place',
    sola: 'On my own', solaCorto: 'We find you a team', solaPara: 'Sign up yourself and we will match you with a team at your level that needs players. If you would rather choose, see which teams are looking.', solaBoton: 'Sign up on my own', solaBanco: 'See teams looking',
    cerrado: 'No league is open right now', proximas: 'Coming up',
    pasosTitulo: 'Signing up takes minutes',
    pasos: [['The captain signs up the team', 'She picks the nights and fills in the form, just once.'], ['She sends the link to her friends', 'Each one signs up on her phone and picks her number and size.'], ['We confirm your night', 'You hold your place with the deposit, and off you play.']],
    jugadora: 'Is your team already registered?', jugadoraBoton: 'Sign up as a player',
    avisame: {
      para: 'Leave us your email and we will let you know as soon as yours opens.', quien: 'Who are you coming with?', correo: 'Your email', boton: 'Let me know',
      solo: 'We only write to you for this, and you can delete your email whenever you want.', privacidad: 'Privacy',
      faltaQuien: 'Tell us who you are coming with, so we only write about what you want.', malCorreo: 'Check the email: it looks incomplete.',
      hecho: 'Done, we will let you know', hechoPara: 'We will write to {E} as soon as a league opens for you.',
      borrar: 'Delete your email?', borrarPara: 'We will no longer have it and will not tell you when your league opens.', borrarBoton: 'Delete my email',
      borrado: 'Deleted', borradoPara: 'We no longer have your email and will not write to you. If you change your mind, leave it again in Registration.',
      noEsta: 'This link no longer works', noEstaPara: 'You may have already deleted your email, or we have already told you. If you think we still have it, message us.'
    },
    faq: 'FAQ',
    preguntas: [
      ["What if we don't have enough players yet?", 'Register the team anyway: games are 5-a-side (and you need 4 to start). You can look for players in "Find a team", and we will help you.'],
      ['When does it start?', 'The dates of each competition are above, below the nights. Once we confirm your place, we will tell you the league, the day and the fixtures.'],
      ['How do we pay?', 'When you register the team we ask for a deposit to hold your place. The rest comes later. The team pays, not each player.'],
      ["What if we can't make it one day?", "Tell your league manager as soon as possible. Matches aren't cancelled: check the rules for postponements and penalties."],
      ["I'm a player without a team", 'Register as a player and choose "I don\'t have a team": we will find you one at your level. You can also check "Find a team".']
    ]
  },

  equipo: {
    titulo: 'Register my team', para: 'Captains only, once per team.',
    competicion: 'Competition', competicionAyuda: 'Which league do you want to join?',
    jugado: 'What do you want to do?', jugadoSi: 'Register my team again', jugadoNo: 'Register a new team', yaEsta: 'Join a team that is already registered', yaEstaAyuda: "I'm a player. I play on my team's night, no need to pick days.",
    jugadoSiAyuda: "We'll email you a code and your details and players will appear.", jugadoSiManual: 'Choose your team from the list.', jugadoNoAyuda: 'You fill in the whole form.',
    anterior: 'What was your team called?', anteriorAyuda: 'Shown with its last season and league, in case two share a name. If you are several teams joining together, choose one and tell us in the comments.',
    buscarAnterior: 'Type your team\'s name', yaInscrito: 'Already registered in this competition', sinTemporadas: 'No seasons played', noAnterior: 'We can\'t find that team. Type another part of the name or go back and choose "Register a new team".',
    nombre: 'Team name', nombreAyuda: 'Up to 20 characters, spaces included. You can change it later. If two teams choose the same name, the first to complete the registration keeps it. For example, AMIGAS DEL COLE or PELOTUDAS fit; LAS MAS AMAS DE BCN FC does not (22 characters).',
    capitana: "Captain's first and last name", telefono: "Captain's phone", email: "Captain's email", emailAyuda: "We'll send the registration details here.",
    cuantas: 'How many of you are there?', cuantasAyuda: "Roughly: it helps us know if you have enough players and plan the shirts.",
    nivel: 'Team level', nivelAyuda: 'The idea is to group you with teams of your level :)', nivelExtremos: ['Just starting', 'Very competitive'],
    dias: 'Day and venue', diasAyuda: 'Tick the day or days that would suit you.', esperaAyuda: "You can also tick a full day: we'll put you on the waiting list in case a place opens up.",
    horasAyuda: "If there is anything we should know about your times, write it in the comments.", disponible: 'Available',
    busca: 'Are you looking for players?', buscaAyuda: 'If you say yes, your team appears on the board and players looking for a team can find you.', buscaCuantas: 'How many do you need?',
    factura: 'Do you need an invoice?', facturaAyuda: 'For example, if a company pays.', facturaNombre: 'Name or company name', facturaNif: 'Tax ID (NIF / CIF)', facturaDireccion: 'Billing address', facturaEmail: 'Email for the invoice',
    comentarios: 'Anything to add?', comentariosAyuda: 'Any comments, ideas, constructive criticism or whatever are always very welcome.',
    boton: 'Register the team', enviando: 'Registering…',
    gracias: 'Thank you so much', inscrito: 'Team registered', enEspera: "You're on the waiting list",
    esperaTodo: "The days you chose ({D}) are full: you're on the waiting list and we'll write as soon as a place opens up.", esperaAlgunos: "One of the days you chose is full ({D}): for that one, you're on the waiting list.",
    graciasEspera: "We won't ask for the deposit yet: we'll write to the captain as soon as there's a place.",
    graciasTexto: "We'll get in touch with the captain shortly to confirm availability. Then we'll ask you for the deposit{SENAL} to confirm your place and registration.",
    siguiente: 'Now every player on the team (the captain too) has to fill in her registration. Send them this link:',
    mensaje: 'Hi team! To complete the registration of {EQUIPO} in Konamigas, each of us has to fill in ours here: {URL}',
    laMia: 'Fill in mine now',
    errores: { largo: 'It has {N} characters: 20 at most.', yaInscrito: 'There is already a team "{E}" registered in this competition. If it is yours, there is no need to do it again; if not, choose another name.',
      nif: 'Check the tax ID: 8 to 12 letters and digits.', capitana: 'Write her first and last name.', dias: 'Tick at least one day.', anterior: 'Choose your team from the list or search for its name.', jugado: 'Choose yes or no.', nivel: 'Choose the level.' },
    resumen: { competicion: 'Competition', otros: 'Previous team', nuevas: "We're new", buscan: 'You need', factura: 'Invoice', nombre: 'Name', capitana: 'Captain', telefono: 'Phone', email: 'Email', nivel: 'Level', dias: 'Days', confirmacion: 'Confirmation', confirmada: 'Done', precio: 'Price' }
  },

  jugadora: {
    titulo: 'Register as a player', para: 'Required for every player, the captain too.', paga: "The team pays the registration: you don't pay anything here.",
    repetir: 'Need to change something? Fill it in again with the same phone number and we will keep your latest answer.',
    competicionAyuda: 'Which competition do you want to play in?', teInscribes: "You're registering with", enlaceOtro: 'Not your team?',
    tienes: 'Do you have a team?', conEquipo: 'I have a team', conEquipoAyuda: 'Choose it from the list of registered teams.',
    sinEquipo: "I don't have a team: I'm looking for one", sinEquipoAyuda: 'Just your contact details: Konamigas will find you a team at your level.',
    equipo: 'Your team', equipoAyuda: 'Search for your team by name.', noSale: "Can't see your team? Your captain has to register it first.", noSaleCapitana: "I'm the captain: register the team",
    todaviaNadie: 'No teams registered in this competition yet.',
    datos: 'Your details', nombre: 'First name', nombreAyuda: 'Just your first name: the surname comes next.', apellido1: 'Surname', apellido2: 'Second surname',
    nacimiento: 'Date of birth', documento: 'ID card, NIE or passport', telefono: 'Phone (mobile)', email: 'Email', emailAyuda: 'With this email you will be able to log in later to see your profile.',
    email2: 'Repeat your email', email2Ayuda: 'So no typos slip in.', instagram: 'Instagram username', instagramAyuda: 'Follow us at @konamigasbarcelona, we want to create lots and lots of content about you.',
    camiseta: 'Your shirt', eligeEquipo: 'Choose your team first.', mirando: 'Checking free numbers…',
    inscritas: 'Already registered ({N})', primera: "Nobody from your team has registered yet: you're the first.", capitanaEt: 'captain',
    dorsal: 'Number and size', dorsalAyuda: 'Your official shirt is included in your registration. These are the number and size combinations still free in your team.',
    dorsalOtro: 'Another number and size', dorsalOtroAyuda: 'Any shirt outside the combinations on the list costs €10 extra.', cogidos: 'Already taken: {L}.',
    dorsalSolo: 'Number', talla: 'Size', tallaElige: 'Choose your size', tallaEt: 'Size {T}', camElige: 'Choose your number', camDorsal: 'Number {D}', camTallaSin: 'The size comes with the number',
    packIncluida: "Number {D} in size {T} is included in your registration, at no cost: we've ticked it on the list.",
    packOtraTalla: 'Number {D} is only included in size {T}. In size {U} it costs €10 extra.', suplemento: 'This combination is not in the pack: it costs €10 extra.',
    suplementoHecho: 'Your shirt is outside the pack: it has a €10 supplement.', verTodos: 'See all {N} teams', aceptado: 'Accepted',
    sinColor: 'The colour, once the team is confirmed', tuColor: 'Your colour',
    busco: 'To find you a team', buscoAyuda: "With this we look for a team at your level and on your days. When we have one, we'll send you the link to complete your registration (shirt, rules and the rest).",
    tuNivel: 'Your level', tusDias: 'Days that suit you', portera: "I'm a goalkeeper", enBanco: 'Let teams looking for players see me on the board (my first name and surname initial, approximate age, level and days)',
    bancoTelefono: 'And let them message me on WhatsApp (my phone number will be shown)',
    interesan: "You're interested in these teams: we'll let them know.", quitar: 'Remove',
    derechos: 'Rights and responsibilities', aceptarTodo: 'Accept rules, privacy and waiver', seguro: "I'd like information about the optional medical insurance",
    ultimo: 'Finally', temporadas: 'How many seasons have you played with Konamigas?', temporadasOpciones: ['This is my first', '1', '2', '3', '4 or more'], conocio: 'How did you hear about Konamigas?', conocioElige: 'Choose one', conocioOpciones: ['Friends', 'Social media', 'Internet', 'Other'],
    comentarios: 'Anything else to tell us?', comentariosAyuda: 'New ideas, constructive criticism, compliments for the referees, personal thoughts, questions, advice… and so on.',
    boton: 'Send my registration', botonBusco: 'Sign me up to find a team',
    gracias: 'Thank you', inscrita: "You're registered with {EQUIPO}", apuntadaTitulo: "You're signed up", apuntada: "We'll message you as soon as we have a team for you, with the link to complete your registration.",
    guardada: 'We have saved your latest answer.', tuCamiseta: 'Your shirt: number {D}, size {T}.',
    ahora: 'What happens now', ahoraTexto: ['The team pays the registration: Konamigas sorts it out with your captain.', "Your shirt goes in the team's order: we'll give it to you at the pitch.", "We'll contact you on the phone and email you gave us."],
    compartir: 'Is someone from your team missing? Send them the link:', mensaje: 'Hi! To register with {EQUIPO} in Konamigas, fill this in: {URL}',
    otra: 'Register another player',
    resumen: { competicion: 'Competition', temporadas: 'Seasons', equipo: 'Team', busco: 'Looking for a team', nombre: 'Name', nacimiento: 'Date of birth', documento: 'ID', dias: 'Days', interesan: 'Interested in', mas10: '+€10', telefono: 'Phone', email: 'Email', nivel: 'Level', camiseta: 'Shirt', camisetaV: 'Number {D}, size {T}', datos: 'Data', aceptado: 'Accepted', todo: 'All', deN: '{A} of {B}' },
    errores: {
      dorsalNumero: 'The number must be between 0 and 99.', dorsalCogido: 'Number {D} is already taken by another player on your team. Choose another.',
      temporadas: "Tell us how many seasons you've played with Konamigas.", fecha: 'Please check your date of birth.', fechaNoExiste: "That date doesn't exist.", tienes: 'Tell us if you have a team.', equipo: 'Choose your team from the list.', combinacion: 'Choose your number and size.', nivel: 'Choose your level.', dias: 'Tick at least one day.', aceptaUna: 'You must accept this to register.', edad: 'You must be at least {N} to play in Konamigas.',
      email: 'Please check your email: it should look like name@domain.com, with no spaces.', email2: "The two emails don't match.",
      telEs: 'A Spanish mobile has 9 digits and starts with 6 or 7 (or a landline, with 8 or 9).', telOtro: 'Please check the number: digits only, without the prefix.',
      docLetra: "The letter of your {T} doesn't match the number: please check it.", docSinLetra: 'Your DNI is missing its letter.', doc: 'Please check your ID card, NIE or passport.',
      acepta: 'For the registration to count you must accept the rules, the processing of your data and the liability waiver.', aceptaDatos: 'To sign up you must accept the processing of your data.'
    }
  },

  acepta: {
    ACEPTA_NORMAS: { titulo: 'Konamigas rules', texto: "Important to read: among other things, it explains the penalties for not turning up. If you don't accept them, the registration doesn't count.",
      leer: 'Read the rules', si: 'I have read and accept the rules' },
    ACEPTA_DERECHOS_IMAGEN: { titulo: 'Image rights', texto: 'To showcase the excitement of the Konamigas league, we may take photos and videos of matches and activities for our social media and promotional content on our platforms. If you accept, we may publish images you appear in.',
      si: 'I agree to my photos and videos being published', no: "If you don't agree, we won't publish photos you appear in." },
    ACEPTA_DATOS: { titulo: 'Your data', texto: 'To enrich the Konamigas experience, your participation data (names, results, statistics) may be used in internal communications and promotional content. Your phone numbers and emails may also be used for important future announcements and league news.',
      si: 'I consent to the processing of my personal data in accordance with the privacy policy' },
    ACEPTA_RESPONSABILIDAD: { titulo: 'Liability waiver', texto: "Konamigas S.L. is not responsible for physical injuries or bodily harm that may occur during training, matches or any league-related activity, unless the optional medical insurance offered by Konamigas S.L. has been expressly taken out by the participant and the injuries are covered by it. The intention to take out this insurance must be explicitly communicated to the Konamigas S.L. management team for it to be arranged. If you don't accept it, the registration doesn't count.",
      si: 'I accept the liability waiver' }
  },

  normativa: {
    titulo: "Konamigas rules for enjoying football",
    // T0872 · Cada norma, [título, texto]; el título va en negrita. Debajo de la 1, sus apartados: «siempre» y, según la
    // competición tenga o no carta de aplazamiento (su dato «carta», T0972; sin el dato, con carta), «conCarta» o «sinCarta».
    puntos: [
      ["Matches are not cancelled.", "Only in case of rain, snow, hurricane or tsunami may the referee suspend a match, if they consider it necessary, and another day will be set to play it."],
      ["Players.", "At least 4 players are needed to start a match. 5 play on the pitch, goalkeeper included. Substitutions are unlimited, but they must be made in an orderly way and never in the middle of a play."],
      ["Punctuality.", "Matches start on time. For every 7 minutes of delay, a team that is ready may claim a goal against the team that arrives late or does not have 4 players ready."],
      ["Throw-ins and corners.", "They are taken with the foot, with the ball still on the ground; otherwise the referee may order a retake. The goalkeeper may restart with her foot or her hand."],
      ["Duration.", "Matches last 45 minutes and are never extended, because another match starts straight after. That is why we ask for strict punctuality."],
      ["No back-pass rule.", "If a player passes the ball to her goalkeeper, the goalkeeper may pick it up with no problem."],
      ["Handball.", "Free kicks for handball are always direct."],
      ["Wall.", "A wall is only set if the player taking the free kick asks for one, and it stands 5 steps from the ball; in that case, she must wait for the referee's whistle to shoot. If she does not ask for one, she just needs to place the ball properly and can shoot or pass whenever she likes."],
      ["Scoring from a throw-in.", "You cannot score directly from a throw-in: for the goal to count, a player must touch the ball, however slightly, before it goes in."],
      ["Roof.", "If the ball touches the net covering the pitch, it is a throw-in."],
      ["Knockout stages.", "In the knockout stages only players registered in the league may play. During the rest of the season, friends and acquaintances are welcome, as long as they know these rules."],
      ["Golden rule.", "Any hint of joylessness or a pessimistic attitude will be punished with Konamigas expatriation. A wild smile and a happy ponytail are a sine qua non for playing in this league. That is all."]
    ],
    primera: {
      siempre: [["No-shows.", "A team that does not turn up for a match will be fined €60, payable to the league before its next match: €50 goes to the other team as compensation and €10 to the referee."]],
      conCarta: [["Postponement card.", "Each team has one per season. To use it, let Konamigas know at least 7 days in advance, and the match will be played on another day."], ["Late postponement or no card.", "If you give less than 7 days' notice, or your team has already used its card, the fine is the same as for a no-show (€60), and Konamigas decides whether the match is played on another day."]],
      sinCarta: [["No postponements.", "There is no postponement card in this competition: if a team cannot play a match, the fine is the same as for a no-show (€60)."]]
    },
    firma: "Thank you, and enjoy! Signed: the C.A.P.K. (Konamigas Professional Referees Committee)."
  },

  banco: {
    titulo: 'Players & teams board', para: "Teams looking for players and players looking for a team. Each player shows what she wants: if she doesn't share her phone, Konamigas puts you in touch.",
    anos: '{N} years old', puede: 'Available: {D}', desdeHoy: 'Looking for a team since today', desdeAyer: 'Looking for a team since yesterday', desdeHace: 'Looking for a team for {N} days',
    escribirle: 'Message her on WhatsApp', copiarTel: 'Copy phone', hola: "Hi {N}! We're writing from the Konamigas board: we're looking for a player for our team.",
    pedirContacto: 'Ask Konamigas for her contact', pedirContactoIg: 'To contact her, message us with her reference ({REF}):',
    equipos: 'Teams looking for players', jugadoras: 'Players looking for a team', todas: 'All competitions',
    buscan: 'Looking for {N}', buscanAlgunas: 'Looking for players', inscritas: '{N} registered', nivel: 'Level {N}', portera: 'Goalkeeper', 
    meInteresa: "I'm interested", sinEquipos: 'No teams are looking for players right now.', sinJugadoras: 'No players are looking for a team right now.',
    mensaje: "Hi Konamigas! We're the team ____ and we're interested in player {REF} from the board (level {NIVEL}, {DIAS}).",
    salir: 'Not looking any more? Leave the board', salirTexto: "If you already have a team or changed your mind, sign in with the email you signed up with: we send you a code. If you're a captain, your team stops showing as looking for players.",
    salirBoton: 'Leave the board', salidaJugadora: "Done: you're no longer on the board and we won't look for a team for you. If you change your mind, sign up again.", salidaEquipo: 'Done: your team no longer shows as looking for players.',
    siEncuentras: 'If you find a team yourself or change your mind, you can leave whenever you want:',
    marcado: 'Interested', teInteresaUno: "You're interested in 1 team", teInteresan: "You're interested in {N} teams", apuntarme: 'Sign me up',
    otraComp: 'You can only pick teams from one competition at a time: we started again with this one.',
    apuntate: 'Looking for a team?', apuntateBoton: 'Sign me up without a team', equipoBusca: 'Is your team short of players?', equipoBuscaTexto: 'Tick it when registering the team ("Are you looking for players?") or ask us and we\'ll list you here.'
  },

  // T0343 · The captain chooses her team's colour.
  color: {
    titulo: 'Your shirt colour', mirando: 'Looking at the colours in your league…',
    sinLiga: 'Your league is not closed yet. When it is, Konamigas will tell you when colours are chosen.',
    sinHora: 'We don’t know yet when colours open in your league. We will announce it on Instagram.',
    pronto: 'Colours in your league open on {D} at {H}. Come back to this link then: the first team to take a colour keeps it.',
    sinColores: 'There are no colours to choose in your league yet. Write to us and we will look into it.',
    elige: 'Choose your team’s colour from the ones still free in your league. The first team to take a colour keeps it.',
    vuestro: 'Your colour: {C}', cambiar: 'You can change it until the shirts are ordered.', fijo: 'Your shirts are already ordered: the colour can no longer be changed.',
    libre: 'Free', cogido: '{E} has it', vuestroCorto: 'Yours', boton: 'Take {C}', guardando: 'Saving…', hecho: 'Done: your colour is {C}.',
    actualizar: 'See how it is now', noEnlace: 'This link is not valid. Ask Konamigas for yours.', cogidoYa: 'Another team has just taken that colour. Choose another one.', aunNo: 'Colours in your league are not open yet.'
  },

  // T0836 · The team that already plays: the captain gets in with a code sent to her email.
  codigo: {
    correo: "Captain's email", pedir: 'Send me the code', enviando: 'Sending…', enviado: "We've sent a code to {C}.",
    codigo: 'Code from the email', llega: 'It arrives within a minute. Check Promotions too.', entrar: 'Enter', entrando: 'Entering…', otro: 'Send me another code',
    noLlega: "Not arriving? If no captain has this email, nothing is sent: try another one.", entera: 'Fill in the whole form',
    buzon: 'See the test inbox', sinBuzon: 'There is no test inbox here for this email (only @ejemplo.com; in DEV, after signing in with your Google in the Utilo DEV app).', buzonVacio: "Nothing has arrived for this email: if it isn't a captain's, nothing is sent.",
    cifras: 'The code is the digits you received by email.', mal: "That code doesn't work: you may have mistyped a digit or it has expired. Ask for another if needed.",
    muchos: "You've asked for many codes in a row: wait a few minutes and try again.", caducada: 'Your session has expired: ask for another code.', eligeComp: 'Choose the competition first.',
    dentro: "You're in with {C}.", seguir: 'Continue', otroCorreo: 'Use another email', atras: 'Back',
    sinTitulo: 'No team comes up with this email', sinTexto: "With {C} you aren't the captain of any team this season or last.",
    sinOtra: "I'm the captain, but I use a different one.", soyJugadora: 'Sign up as a player', soyJugadoraAyuda: 'The captain has already registered the team.', probarOtro: 'Try another email',
    enteraAyuda: "I'm the captain now, and the team isn't registered yet.",
    elegir: 'Hi {N}. Which team are you signing up?', yaEn: 'Already in {C}', jugadoras: '{N} players',
    jugaisDia: 'You play in the league on {D}s', jugaisEn: 'You played in {C}', nivel: 'level {N}',
    yaTitulo: '{E} is already in {C}', yaTexto: "You signed up on {F}. There's no need to do it again.", dentroN: 'Players in',
    nuevas: 'If anyone new joins, she signs up with your link:', otroEquipo: 'Sign up another team', cambiado: 'Has something changed?',
    dias: 'Which days suit you next year?', diasOtra: 'Which days suit you?', diasAyuda: "This year's are ticked.", sinFactura: 'No invoice', factura: 'Invoice',
    quienViene: "Who's coming to {C}?", quienSigue: "Who's staying?", capitana: 'Captain', menor: 'Under 18: her parent or guardian authorises it by email',
    sinTutor: 'Under 18 with no guardian on file: she signs up herself with your link', conOtro: 'Already going to {C} with {E}: only one team',
    capitanaOtro: "You're already going to {C} with {E}: each player, only one team. If something needs changing, write to us.",
    vienen: '{N} of {T} coming', pocas: 'Only {N} coming', pocasTexto: 'A team needs at least {M} players. You can sign up anyway and the rest can join with your link.',
    apuntar: 'Sign up {E}', apuntando: 'Signing up…', senalPlaza: '{S} deposit to hold your place',
    hecho: "You're in", hechoEn: '{E}, in {C}', hechoSenal: "To confirm your place we'll message you on WhatsApp to ask for the {S} deposit.", hechoSin: "We'll message you on WhatsApp to confirm your place.",
    hechoCorreo: "We've sent everything to {C}.", dentroUna: '1 player is already in', dentroVarias: 'All {N} players are already in',
    pendientes: "{L}: once her parent or guardian authorises it. We've already written to them."
  },
  entrar: {
    titulo: "You're already in Konamigas", texto: "So that nobody can register in your name, sign in with a code we send to your email, {C}. What you've filled in isn't lost: it's sent as soon as you sign in.",
    tituloCap: 'The captain is already in Konamigas', textoCap: 'To register the team with her as captain, she signs in with a code we send to her email, {C}.',
    tituloBanco: 'Sign in with your email',
    correo: 'Your email', correoCap: "Captain's email", enviar: 'Sign in and send the registration', salir: 'Sign in and leave the board',
    noLlega: "Not arriving? If that isn't the email we have, it isn't sent: try the other one or message us on WhatsApp.",
    cambiado: "Don't use that email any more? Message us on WhatsApp and we'll change it.", otroCorreo: 'Use another email'
  },
  confirmar: {
    gracias: 'Received', titulo: "We'll confirm on WhatsApp",
    texto: "You were already in Konamigas and we don't have an email of yours to confirm it's you. Before activating your registration with {E} we'll message you on WhatsApp.",
    textoBanco: "You were already in Konamigas and we don't have an email of yours to confirm it's you. Before looking for a team for you we'll message you on WhatsApp.",
    dorsal: 'Your number ({D}) is kept for you in the meantime.'
  },
  despedida: "LONG LIVE LIFE! LONG LIVE KONAMIGAS AND, ABOVE ALL, LONG LIVE YOU!", // T0872 · el lema de Konamigas, en mayúsculas y con exclamaciones: excepción a su ficha de estilo,
  animo: "Secure your team's place."
};

/* T0816 · Lo nuevo de la página sobre Supabase (maqueta aprobada): los avisos de la base al enviar (por su «hint»), el padre,
   la madre o el tutor de las jugadoras de 15 a 17 y las competiciones que aún no abren. Se mezcla con lo de arriba. */
(function () {
  var NUEVO = {
    es: {
      portada: { abre: 'Abre el {F}' },
      avisos: {
        cerrada: 'La inscripción de {C} se ha cerrado mientras rellenabas y no hemos guardado nada. Escríbenos por WhatsApp y miramos si hay hueco.',
        dorsal: 'El {D} se lo acaba de quedar otra jugadora de {E}. Elige otro: quedan libres {LIBRES}.',
        dorsalSin: 'El {D} se lo acaba de quedar otra jugadora de {E}. Elige otro.',
        limite: 'Hemos recibido muchas inscripciones seguidas desde esta conexión. Espera unos minutos y vuelve a enviarla; lo que has escrito sigue aquí.',
        edad: 'Para inscribirte tienes que tener {EDAD} años. Si tienes dudas, escríbenos por WhatsApp.',
        escribir: 'Escribir por WhatsApp'
      },
      equipo: { capitanaConfirma: 'Confirmo que puedo dar los datos de factura del equipo y que mis compañeras se inscribirán cada una con su formulario.',
        errores: { capitanaConfirma: 'Hay que confirmarlo para inscribir al equipo.' } },
      jugadora: { opcionales: 'Lo que quieras', nombrePublico: 'Quiero que mi nombre salga en las clasificaciones, goleadoras y plantillas públicas. Si no la marcas, saldrás como «Ana G.».',
        sinNovedades: 'No quiero recibir novedades de otras competiciones de Konamigas.',
        errores: { edad: 'Para inscribirte tienes que tener {N} años. Si tienes dudas, escríbenos por WhatsApp.' } },
      tutor: {
        titulo: 'Autorización de tu padre, madre o tutor', aviso: 'Como tienes menos de 18 años, necesitamos la autorización de tu padre, madre o tutor. Le enviaremos un correo para que la confirme; hasta entonces tu inscripción queda pendiente.',
        nombre: 'Nombre y apellidos', documento: 'DNI o NIE', email: 'Correo', emailAyuda: 'Tiene que ser el suyo, no el tuyo.', resumen: 'Tutor',
        errores: { nombre: 'Escribe su nombre y su apellido.', mismoEmail: 'Tiene que ser el correo de tu padre, madre o tutor, no el tuyo.', marca: 'Marca la casilla para autorizarla.' },
        casi: 'Casi', falta: 'Te falta un paso, {NOMBRE}', mandado: 'Hemos mandado un correo a {EMAIL} para que {TUTOR} autorice tu inscripción en {EQUIPO}.',
        guardado: 'Hasta que lo haga, tu dorsal {D} queda guardado y tu inscripción, pendiente. Si en 3 días no lo ha hecho, le volvemos a escribir.',
        noLlega: '¿No le llega? Que mire en Promociones o Spam, o escríbenos por WhatsApp.',
        autorizarTitulo: 'Autorizar a {NOMBRE}', jugadora: 'Jugadora', equipo: 'Equipo', liga: 'Liga', anos: '{N} años', dorsal: 'dorsal {D}',
        autoriza: 'Autorizo a {JUGADORA} a inscribirse en {COMPETICION} y he leído la política de privacidad y las normas.',
        fotos: 'Autorizo que se publiquen fotos en las que sale, solo en las redes y la web de Konamigas.',
        boton: 'Autorizar a {NOMBRE}', siNo: 'Si no conoces a {NOMBRE} o no quieres autorizarla, no hagas nada: su inscripción no sigue adelante.',
        hecho: 'Hecho', yaEsta: '{NOMBRE} ya está en {EQUIPO}', leMandamos: 'Le hemos mandado un correo para que lo sepa.',
        conFotos: 'Con fotos: has autorizado que se publiquen.', sinFotos: 'Sin fotos: no has autorizado que se publiquen.',
        retirar: 'Puedes retirar la autorización cuando quieras escribiendo a konamigasbarcelona@gmail.com.',
        caducadaTitulo: 'Este enlace ya no vale', caducada: 'Han pasado más de 30 días y la inscripción ya no sigue adelante. Si quieres que juegue, que vuelva a inscribirse o escríbenos por WhatsApp.'
      }
    },
    ca: {
      portada: { abre: "S'obre el {F}" },
      avisos: {
        cerrada: "La inscripció de {C} s'ha tancat mentre omplies el formulari i no hem desat res. Escriu-nos per WhatsApp i mirem si hi ha lloc.",
        dorsal: "El {D} se l'acaba de quedar una altra jugadora de {E}. Tria'n un altre: queden lliures {LIBRES}.",
        dorsalSin: "El {D} se l'acaba de quedar una altra jugadora de {E}. Tria'n un altre.",
        limite: "Hem rebut moltes inscripcions seguides des d'aquesta connexió. Espera uns minuts i torna-la a enviar; el que has escrit continua aquí.",
        edad: "Per inscriure't has de tenir {EDAD} anys. Si tens dubtes, escriu-nos per WhatsApp.",
        escribir: 'Escriure per WhatsApp'
      },
      equipo: { capitanaConfirma: "Confirmo que puc donar les dades de factura de l'equip i que les meves companyes s'inscriuran cadascuna amb el seu formulari.",
        errores: { capitanaConfirma: "Cal confirmar-ho per inscriure l'equip." } },
      jugadora: { opcionales: 'El que vulguis', nombrePublico: 'Vull que el meu nom surti a les classificacions, golejadores i plantilles públiques. Si no la marques, sortiràs com «Ana G.».',
        sinNovedades: "No vull rebre novetats d'altres competicions de Konamigas.",
        errores: { edad: "Per inscriure't has de tenir {N} anys. Si tens dubtes, escriu-nos per WhatsApp." } },
      tutor: {
        titulo: 'Autorització del teu pare, mare o tutor', aviso: "Com que tens menys de 18 anys, necessitem l'autorització del teu pare, mare o tutor. Li enviarem un correu perquè la confirmi; fins aleshores la teva inscripció queda pendent.",
        nombre: 'Nom i cognoms', documento: 'DNI o NIE', email: 'Correu', emailAyuda: 'Ha de ser el seu, no el teu.', resumen: 'Tutor',
        errores: { nombre: 'Escriu el seu nom i el seu cognom.', mismoEmail: 'Ha de ser el correu del teu pare, mare o tutor, no el teu.', marca: 'Marca la casella per autoritzar-la.' },
        casi: 'Gairebé', falta: 'Et falta un pas, {NOMBRE}', mandado: 'Hem enviat un correu a {EMAIL} perquè {TUTOR} autoritzi la teva inscripció a {EQUIPO}.',
        guardado: "Fins que ho faci, el teu dorsal {D} queda reservat i la teva inscripció, pendent. Si en 3 dies no ho ha fet, li tornem a escriure.",
        noLlega: "No li arriba? Que miri a Promocions o Correu brossa, o escriu-nos per WhatsApp.",
        autorizarTitulo: 'Autoritzar {NOMBRE}', jugadora: 'Jugadora', equipo: 'Equip', liga: 'Lliga', anos: '{N} anys', dorsal: 'dorsal {D}',
        autoriza: "Autoritzo {JUGADORA} a inscriure's a {COMPETICION} i he llegit la política de privacitat i les normes.",
        fotos: 'Autoritzo que es publiquin fotos on surt, només a les xarxes i la web de Konamigas.',
        boton: 'Autoritzar {NOMBRE}', siNo: "Si no coneixes {NOMBRE} o no la vols autoritzar, no facis res: la seva inscripció no tira endavant.",
        hecho: 'Fet', yaEsta: '{NOMBRE} ja és a {EQUIPO}', leMandamos: "Li hem enviat un correu perquè ho sàpiga.",
        conFotos: "Amb fotos: has autoritzat que es publiquin.", sinFotos: "Sense fotos: no has autoritzat que es publiquin.",
        retirar: "Pots retirar l'autorització quan vulguis escrivint a konamigasbarcelona@gmail.com.",
        caducadaTitulo: 'Aquest enllaç ja no val', caducada: "Han passat més de 30 dies i la inscripció ja no tira endavant. Si vols que jugui, que torni a inscriure's o escriu-nos per WhatsApp."
      }
    },
    en: {
      portada: { abre: 'Opens on {F}' },
      avisos: {
        cerrada: "Registration for {C} closed while you were filling in the form, and nothing has been saved. Message us on WhatsApp and we'll see if there's room.",
        dorsal: 'Another player in {E} has just taken number {D}. Choose another one: {LIBRES} are still free.',
        dorsalSin: 'Another player in {E} has just taken number {D}. Choose another one.',
        limite: "We've received a lot of registrations in a row from this connection. Wait a few minutes and send it again; what you've written is still here.",
        edad: 'You must be {EDAD} to register. If you have any questions, message us on WhatsApp.',
        escribir: 'Message us on WhatsApp'
      },
      equipo: { capitanaConfirma: "I confirm that I can give the team's invoice details and that each of my teammates will register with her own form.",
        errores: { capitanaConfirma: 'You must confirm this to register the team.' } },
      jugadora: { opcionales: 'Up to you', nombrePublico: "I want my full name to appear in the public standings, top scorers and squads. If you don't tick it, you'll appear as \"Ana G.\".",
        sinNovedades: "I don't want to receive news about other Konamigas competitions.",
        errores: { edad: 'You must be {N} to register. If you have any questions, message us on WhatsApp.' } },
      tutor: {
        titulo: "Your parent's or guardian's permission", aviso: "As you are under 18, we need permission from your parent or guardian. We'll email them to confirm it; until then your registration is pending.",
        nombre: 'Full name', documento: 'DNI or NIE', email: 'Email', emailAyuda: "It must be theirs, not yours.", resumen: 'Guardian',
        errores: { nombre: 'Write their first name and surname.', mismoEmail: "It must be your parent's or guardian's email, not yours.", marca: 'Tick the box to give permission.' },
        casi: 'Almost', falta: 'One more step, {NOMBRE}', mandado: "We've emailed {EMAIL} so that {TUTOR} can give permission for your registration in {EQUIPO}.",
        guardado: "Until they do, your number {D} is kept for you and your registration is pending. If they haven't done it in 3 days, we'll write to them again.",
        noLlega: "Didn't they get it? Ask them to check Promotions or Spam, or message us on WhatsApp.",
        autorizarTitulo: 'Give permission for {NOMBRE}', jugadora: 'Player', equipo: 'Team', liga: 'League', anos: '{N} years old', dorsal: 'number {D}',
        autoriza: 'I give permission for {JUGADORA} to register in {COMPETICION} and I have read the privacy policy and the rules.',
        fotos: 'I give permission for photos in which she appears to be published, only on the Konamigas website and social media.',
        boton: 'Give permission for {NOMBRE}', siNo: "If you don't know {NOMBRE} or don't want to give permission, do nothing: her registration won't go ahead.",
        hecho: 'Done', yaEsta: '{NOMBRE} is now in {EQUIPO}', leMandamos: "We've emailed her to let her know.",
        conFotos: 'With photos: you have allowed them to be published.', sinFotos: "No photos: you haven't allowed them to be published.",
        retirar: 'You can withdraw your permission at any time by writing to konamigasbarcelona@gmail.com.',
        caducadaTitulo: 'This link has expired', caducada: "More than 30 days have passed and the registration won't go ahead. If you want her to play, she can register again or message us on WhatsApp."
      }
    }
  };
  function mezclar(a, b) {
    Object.keys(b).forEach(function (k) {
      if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k])) { a[k] = a[k] && typeof a[k] === 'object' ? a[k] : {}; mezclar(a[k], b[k]); }
      else a[k] = b[k];
    });
  }
  Object.keys(NUEVO).forEach(function (l) { if (window.INS_TEXTOS[l]) mezclar(window.INS_TEXTOS[l], NUEVO[l]); });
})();

/* T0855 · Apuntarse a la Kopa: la selección (de una lista cerrada; la primera que la coge se la queda), los días que puede el
   equipo (jugará uno) y, si es nuevo, cómo se ve en corto. Se mezcla con lo de arriba. */
(function () {
  var NUEVO = {
    es: {
      avisos: { seleccion: '{S} se la acaba de quedar otro equipo. Elige otra.' },
      kopa: {
        seleccion: '¿Con qué selección jugáis?', seleccionAyuda: 'Cada selección es de un solo equipo: la primera que la elige se la queda.',
        buscar: 'Busca un país', cogida: 'Ya tiene equipo', ninguna: 'Ninguna con «{Q}». Si la vuestra no está en la lista, escríbenos por WhatsApp.',
        nivel: '¿Cómo os veis?', nivelAyuda: 'Para poneros con equipos parecidos al hacer los grupos. Si no lo sabéis, dejadlo: empezáis en el nivel más bajo.',
        niveles: [['1', 'Principiantes', 'Estamos empezando'], ['3', 'Intermedio', 'Llevamos un tiempo jugando'], ['5', 'Avanzado', 'Competimos y nos sale bien']],
        dias: '¿Qué días podéis jugar?', diasAyuda: 'Marcad todos los que podáis. Jugaréis solo uno, con un partido a la semana: os lo decimos al hacer los grupos.',
        conSeleccion: 'Con {S}', resumen: 'Selección', horas: 'Los partidos empiezan entre las {A} y las {B}.', errores: { seleccion: 'Elegid vuestra selección.' }
      }
    },
    ca: {
      avisos: { seleccion: "{S} se l'acaba de quedar un altre equip. Tria'n una altra." },
      kopa: {
        seleccion: 'Amb quina selecció jugueu?', seleccionAyuda: "Cada selecció és d'un sol equip: la primera que la tria se la queda.",
        buscar: 'Busca un país', cogida: 'Ja té equip', ninguna: "Cap amb «{Q}». Si la vostra no és a la llista, escriu-nos per WhatsApp.",
        nivel: 'Com us veieu?', nivelAyuda: "Per posar-vos amb equips semblants en fer els grups. Si no ho sabeu, deixeu-ho: comenceu al nivell més baix.",
        niveles: [['1', 'Principiants', 'Estem començant'], ['3', 'Intermedi', 'Fa temps que juguem'], ['5', 'Avançat', 'Competim i ens surt bé']],
        dias: 'Quins dies podeu jugar?', diasAyuda: "Marqueu tots els que pugueu. En jugareu només un, amb un partit a la setmana: us ho diem en fer els grups.",
        conSeleccion: 'Amb {S}', resumen: 'Selecció', horas: 'Els partits comencen entre les {A} i les {B}.', errores: { seleccion: 'Trieu la vostra selecció.' }
      }
    },
    en: {
      avisos: { seleccion: 'Another team has just taken {S}. Choose another one.' },
      kopa: {
        seleccion: 'Which national team will you play as?', seleccionAyuda: 'Each national team goes to one team only: the first to choose it keeps it.',
        buscar: 'Search for a country', cogida: 'Already taken', ninguna: "None with \"{Q}\". If yours isn't on the list, message us on WhatsApp.",
        nivel: 'How would you describe your team?', nivelAyuda: "So we can group you with similar teams. If you're not sure, leave it: you'll start at the lowest level.",
        niveles: [['1', 'Beginners', "We're just starting"], ['3', 'Intermediate', "We've been playing for a while"], ['5', 'Advanced', 'We compete and do well']],
        dias: 'Which days can you play?', diasAyuda: "Tick all the days you can. You'll play on just one, one match a week: we'll tell you which when we make the groups.",
        conSeleccion: 'As {S}', resumen: 'National team', horas: 'Matches start between {A} and {B}.', errores: { seleccion: 'Choose your national team.' }
      }
    }
  };
  function mezclar(a, b) {
    Object.keys(b).forEach(function (k) {
      if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k])) { a[k] = a[k] && typeof a[k] === 'object' ? a[k] : {}; mezclar(a[k], b[k]); }
      else a[k] = b[k];
    });
  }
  Object.keys(NUEVO).forEach(function (l) { if (window.INS_TEXTOS[l]) mezclar(window.INS_TEXTOS[l], NUEVO[l]); });
})();

/* T0943 · Los textos legales definitivos (T0411): la capitana menor con su persona de contacto mayor de edad, el aviso legal
   en el pie y el padre, la madre o el tutor legal. Los legales salen de la base; estos, por si faltan. Se mezcla con lo de arriba. */
(function () {
  var NUEVO = {
    es: {
      general: { avisoLegal: 'Aviso legal', proteccion: 'Protección de menores', proteccionLeer: 'Cómo protegemos a las menores' },
      equipo: {
        mayor: '¿Tienes 18 años o más?', mayorSi: 'Sí', mayorNo: 'No, soy menor',
        menorAviso: 'Como eres menor, tu equipo necesita una persona mayor de edad que dé los datos de factura. Para organizar los partidos hablaremos contigo en el grupo de capitanas si tu padre, madre o tutor lo autoriza; si no, con esa persona.',
        contactoNombre: 'Persona de contacto (nombre y apellidos)', contactoTelefono: 'Su teléfono', contactoEmail: 'Su correo', contactoEmailAyuda: 'El suyo, no el tuyo.',
        errores: { mayor: 'Dinos si tienes 18 años o más.', contactoNombre: 'Escribe su nombre y su apellido.', contactoEmail: 'Tiene que ser el correo de la persona de contacto, no el tuyo.' },
        resumen: { contacto: 'Contacto' }
      },
      tutor: { titulo: 'Autorización de tu padre, madre o tutor legal',
        // T1168 · La capitana menor y el grupo de WhatsApp de capitanas.
        grupo: '¿Puede estar {NOMBRE} en el grupo de WhatsApp de capitanas?',
        grupoTexto: '{NOMBRE} es la capitana de su equipo. En ese grupo avisamos a todas las capitanas de partidos, horarios y cambios.\nLas demás capitanas verán su número.\nNadie de Konamigas le escribirá en privado por WhatsApp.',
        grupoSi: 'Sí, doy permiso para que esté en el grupo.', grupoNo: 'No. Hablad con {CONTACTO}.', grupoContacto: '{NOMBRE}, la persona adulta del equipo', grupoAdulta: 'una persona adulta del equipo',
        grupoCambiar: 'Si contestas que no, {NOMBRE} juega igual. Puedes cambiarlo cuando quieras: escríbenos a konamigasbarcelona@gmail.com.',
        conGrupo: 'Estará en el grupo de WhatsApp de capitanas.', sinGrupo: 'No estará en el grupo de WhatsApp de capitanas.', errores: { grupo: 'Contesta si puede estar en el grupo.' } }
    },
    ca: {
      general: { avisoLegal: 'Avís legal', proteccion: 'Protecció de menors', proteccionLeer: 'Com protegim les menors' },
      equipo: {
        mayor: 'Tens 18 anys o més?', mayorSi: 'Sí', mayorNo: 'No, sóc menor',
        menorAviso: "Com que ets menor, el teu equip necessita una persona major d'edat que doni les dades de facturació. Per organitzar els partits parlarem amb tu al grup de capitanes si el teu pare, mare o tutor ho autoritza; si no, amb aquesta persona.",
        contactoNombre: 'Persona de contacte (nom i cognoms)', contactoTelefono: 'El seu telèfon', contactoEmail: 'El seu correu', contactoEmailAyuda: 'El seu, no el teu.',
        errores: { mayor: "Digues-nos si tens 18 anys o més.", contactoNombre: 'Escriu el seu nom i el seu cognom.', contactoEmail: 'Ha de ser el correu de la persona de contacte, no el teu.' },
        resumen: { contacto: 'Contacte' }
      },
      tutor: { titulo: 'Autorització del teu pare, mare o tutor legal',
        grupo: 'Pot ser {NOMBRE} al grup de WhatsApp de capitanes?',
        grupoTexto: '{NOMBRE} és la capitana del seu equip. En aquest grup avisem totes les capitanes de partits, horaris i canvis.\nLes altres capitanes veuran el seu número.\nNingú de Konamigas li escriurà en privat per WhatsApp.',
        grupoSi: 'Sí, dono permís perquè hi sigui.', grupoNo: 'No. Parleu amb {CONTACTO}.', grupoContacto: "{NOMBRE}, la persona adulta de l'equip", grupoAdulta: "una persona adulta de l'equip",
        grupoCambiar: 'Si contestes que no, {NOMBRE} juga igual. Ho pots canviar quan vulguis: escriu-nos a konamigasbarcelona@gmail.com.',
        conGrupo: 'Serà al grup de WhatsApp de capitanes.', sinGrupo: 'No serà al grup de WhatsApp de capitanes.', errores: { grupo: 'Contesta si pot ser al grup.' } }
    },
    en: {
      general: { avisoLegal: 'Legal notice', proteccion: 'Child protection', proteccionLeer: 'How we protect minors' },
      equipo: {
        mayor: 'Are you 18 or over?', mayorSi: 'Yes', mayorNo: "No, I'm under 18",
        menorAviso: 'As you are under 18, your team needs an adult who gives the billing details. To organise matches we will talk to you in the captains\' group if your parent or guardian allows it; if not, to that person.',
        contactoNombre: 'Contact person (full name)', contactoTelefono: 'Their phone', contactoEmail: 'Their email', contactoEmailAyuda: 'Theirs, not yours.',
        errores: { mayor: 'Tell us whether you are 18 or over.', contactoNombre: 'Write their first name and surname.', contactoEmail: "It must be the contact person's email, not yours." },
        resumen: { contacto: 'Contact' }
      },
      tutor: { titulo: "Your parent's or legal guardian's permission",
        grupo: "Can {NOMBRE} be in the captains' WhatsApp group?",
        grupoTexto: "{NOMBRE} is her team's captain. In that group we tell all the captains about matches, times and changes.\nThe other captains will see her number.\nNobody from Konamigas will message her privately on WhatsApp.",
        grupoSi: 'Yes, I give permission for her to be in the group.', grupoNo: 'No. Talk to {CONTACTO} instead.', grupoContacto: "{NOMBRE}, the team's adult", grupoAdulta: 'an adult from the team',
        grupoCambiar: "If you say no, {NOMBRE} can still play. You can change it whenever you like: write to konamigasbarcelona@gmail.com.",
        conGrupo: "She will be in the captains' WhatsApp group.", sinGrupo: "She won't be in the captains' WhatsApp group.", errores: { grupo: 'Tell us whether she can be in the group.' } }
    }
  };
  function mezclar(a, b) {
    Object.keys(b).forEach(function (k) {
      if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k])) { a[k] = a[k] && typeof a[k] === 'object' ? a[k] : {}; mezclar(a[k], b[k]); }
      else a[k] = b[k];
    });
  }
  Object.keys(NUEVO).forEach(function (l) { if (window.INS_TEXTOS[l]) mezclar(window.INS_TEXTOS[l], NUEVO[l]); });
})();

/* T0946 · Sin entrar, el equipo se confirma con un enlace al correo de la capitana: hasta entonces no ocupa plaza ni
   selección (inscripciones_confirmar). Lo que ve al enviarla y al abrir el enlace. Se mezcla con lo de arriba. */
(function () {
  var NUEVO = {
    es: {
      avisos: {
        sinConfirmar: 'Ahora mismo hay muchas inscripciones de {C} sin confirmar. Escríbenos por WhatsApp y te apuntamos.',
        confirmarNoVale: 'Este enlace ya no vale. Si ya has confirmado la inscripción, te lo hemos dicho en otro correo; si no, vuelve a inscribir al equipo.',
        caducada: 'Este enlace ha caducado: vuelve a inscribir al equipo.'
      },
      confirmarEquipo: {
        casi: 'Casi', titulo: 'Confírmalo en tu correo',
        mandado: 'Te hemos mandado un enlace a {EMAIL}. Ábrelo y pulsa «Confirmar» para que {EQUIPO} quede inscrito en {C}.',
        hasta: 'Hasta que no lo confirmes no os guardamos la plaza{SEL}. El enlace vale {H} horas.', sel: ' ni la selección',
        noLlega: '¿No te llega? Mira en Promociones o Spam, o escríbenos por WhatsApp.',
        abrirTitulo: 'Confirma la inscripción', equipo: 'Equipo', competicion: 'Competición', seleccion: 'Selección', capitana: 'Capitana',
        boton: 'Confirmar la inscripción', siNo: 'Si no has sido tú, no hagas nada: la inscripción no sigue adelante.',
        seleccionCogida: '{S} se la ha quedado otro equipo que confirmó antes. Vuelve a inscribir al equipo con otra selección.',
        caducadaTitulo: 'Este enlace ya no vale', caducada: 'Han pasado más de 48 horas sin confirmarla. Vuelve a inscribir al equipo y confírmalo al momento.'
      }
    },
    ca: {
      avisos: {
        sinConfirmar: "Ara mateix hi ha moltes inscripcions de {C} sense confirmar. Escriu-nos per WhatsApp i t'apuntem.",
        confirmarNoVale: "Aquest enllaç ja no val. Si ja has confirmat la inscripció, t'ho hem dit en un altre correu; si no, torna a inscriure l'equip.",
        caducada: "Aquest enllaç ha caducat: torna a inscriure l'equip."
      },
      confirmarEquipo: {
        casi: 'Gairebé', titulo: 'Confirma-ho al teu correu',
        mandado: "T'hem enviat un enllaç a {EMAIL}. Obre'l i prem «Confirmar» perquè {EQUIPO} quedi inscrit a {C}.",
        hasta: "Fins que no ho confirmis no us guardem la plaça{SEL}. L'enllaç val {H} hores.", sel: ' ni la selecció',
        noLlega: "No t'arriba? Mira a Promocions o Correu brossa, o escriu-nos per WhatsApp.",
        abrirTitulo: 'Confirma la inscripció', equipo: 'Equip', competicion: 'Competició', seleccion: 'Selecció', capitana: 'Capitana',
        boton: 'Confirmar la inscripció', siNo: 'Si no has estat tu, no facis res: la inscripció no tira endavant.',
        seleccionCogida: "{S} se l'ha quedat un altre equip que ha confirmat abans. Torna a inscriure l'equip amb una altra selecció.",
        caducadaTitulo: 'Aquest enllaç ja no val', caducada: "Han passat més de 48 hores sense confirmar-la. Torna a inscriure l'equip i confirma-ho de seguida."
      }
    },
    en: {
      avisos: {
        sinConfirmar: "There are a lot of unconfirmed registrations for {C} right now. Message us on WhatsApp and we'll sign you up.",
        confirmarNoVale: "This link is no longer valid. If you've already confirmed the registration, we told you in another email; if not, register the team again.",
        caducada: 'This link has expired: register the team again.'
      },
      confirmarEquipo: {
        casi: 'Almost there', titulo: 'Confirm it in your email',
        mandado: "We've sent a link to {EMAIL}. Open it and press \"Confirm\" so {EQUIPO} is registered for {C}.",
        hasta: "Until you confirm it, we don't hold your place{SEL}. The link is valid for {H} hours.", sel: ' or your national team',
        noLlega: "Not there? Check Promotions or Spam, or message us on WhatsApp.",
        abrirTitulo: 'Confirm the registration', equipo: 'Team', competicion: 'Competition', seleccion: 'National team', capitana: 'Captain',
        boton: 'Confirm the registration', siNo: "If it wasn't you, do nothing: the registration won't go ahead.",
        seleccionCogida: '{S} has been taken by another team that confirmed first. Register the team again with another national team.',
        caducadaTitulo: 'This link is no longer valid', caducada: "More than 48 hours have passed without confirming it. Register the team again and confirm it straight away."
      }
    }
  };
  function mezclar(a, b) {
    Object.keys(b).forEach(function (k) {
      if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k])) { a[k] = a[k] && typeof a[k] === 'object' ? a[k] : {}; mezclar(a[k], b[k]); }
      else a[k] = b[k];
    });
  }
  Object.keys(NUEVO).forEach(function (l) { if (window.INS_TEXTOS[l]) mezclar(window.INS_TEXTOS[l], NUEVO[l]); });
})();

/* T1217 · La inscripción del equipo por pasos y «Buscar equipo» por lo que se necesita (maqueta con el visto bueno de Javi).
   Se mezcla con lo de arriba. */
(function () {
  var NUEVO = {
    es: {
      general: { atras: 'Atrás', seguir: 'Seguir', anadir: 'Añadir', cerrar: 'Cerrar' },
      equipo: {
        paso: 'Paso {N} de 3', paso1: 'Vuestro equipo', paso2: 'La capitana', paso2Para: 'Le escribiremos a ella.', paso3: 'Repasa y envía',
        jugadoSiAyuda: 'Soy la capitana y ya jugamos esta temporada o la pasada.', jugadoNoAyuda: 'Soy la capitana y es nuestra primera vez.',
        nombreAyuda: 'Hasta 20 letras. Se puede cambiar más adelante.', nivel: '¿Qué nivel tenéis?', diasAyuda: 'Marca todas las que os vayan bien.',
        busca: '¿Os faltan jugadoras?', buscaAyuda: 'Vuestro equipo saldrá en «Buscar equipo» para que os encuentren.', buscaCuantas: '¿Cuántas?', buscaCuantasLargo: '¿Cuántas os faltan?', cuantasAyuda: 'Más o menos.',
        capitana: 'Nombre y apellido', email: 'Correo', emailAyuda: 'Aquí te llega el enlace para confirmar la inscripción.', telefono: 'Móvil',
        contactoNombre: 'Su nombre y apellido', contactoTelefono: 'Su móvil',
        enIdioma: { es: 'Te escribimos en castellano.', ca: 'Te escribimos en catalán.', en: 'Te escribimos en inglés.' },
        ligaNoches: 'Liga y noches', buscaisUna: 'Buscáis 1 jugadora', buscais: 'Buscáis {N} jugadoras', buscaisAlgunas: 'Buscáis jugadoras',
        comentario: 'Comentario', ninguno: 'Ninguno', comentarios: '¿Algo que debamos saber?', facturaAMedias: 'Por completar',
        precioTemporada: 'Precio por equipo, toda la temporada', precioCorto: 'Precio por equipo', noSePaga: 'Ahora no se paga nada: os pediremos la paga y señal al confirmaros la plaza.',
        resumen: { equipo: 'Equipo' },
        errores: { largo: 'Tiene {N} letras: como mucho 20.', nombre: 'Escribe el nombre del equipo.', capitana: 'Escribe tu nombre y tu apellido.', telefono: 'Escribe el móvil: en España tiene 9 cifras.', nivel: 'Elige vuestro nivel.',
          dias: 'Marca al menos una noche.', email: 'Tiene que ser como nombre@dominio.com.', competicion: 'Elige en qué liga os inscribís.' }
      },
      codigo: {
        titulo: 'Entra con tu correo', para: 'El que usas como capitana. Te mandamos un código y salen vuestros datos.', paraFaltan: 'El que usas como capitana. Te mandamos un código.',
        nivelN: 'Nivel {N}', sinNivel: 'Por elegir', nivelAhora: '¿Qué nivel tenéis ahora?', nuevaLuego: 'Si se une alguna nueva, al acabar te damos un enlace para ella.'
      },
      confirmarEquipo: {
        casi: 'Casi está', mandado: 'Hemos escrito a {EMAIL}. Abre el enlace, pulsa «Confirmar» y {EQUIPO} queda inscrito.',
        hasta: 'Tienes {H} horas. Hasta que lo confirmes, no os guardamos la plaza{SEL}.', despues: 'Después',
        pasos: ['Te damos un enlace para que cada jugadora se inscriba.', 'Os escribimos para confirmar la plaza y pedir la paga y señal.']
      },
      jugadora: { nocheEquipo: 'Tu equipo juega los {D}: no tienes que elegir día.', nochePorConfirmar: 'La noche de tu equipo está por confirmar: no tienes que elegir día.', misDatos: 'Hola, {N}: ya están puestos tus datos. Repásalos.', noSoyYo: 'No soy yo', enBanco: 'Que los equipos que buscan jugadoras me vean en «Buscar equipo» (mi nombre con la inicial del apellido, mi edad aproximada, mi nivel y mis días)' },
      entrar: { salir: 'Entrar y dejar de salir' },
      banco: {
        que: '¿Qué necesitas?', busco: 'Busco equipo', buscoPara: 'Vengo sola y quiero jugar.', equiposUno: 'Ahora hay 1 equipo que busca jugadora.', equiposVarios: 'Ahora hay {N} equipos que buscan jugadora.',
        faltan: 'Nos faltan jugadoras', faltanPara: 'Tenemos equipo y no llegamos.', jugadorasUno: 'Ahora hay 1 jugadora que busca equipo.', jugadorasVarios: 'Ahora hay {N} jugadoras que buscan equipo.',
        buscoTexto: 'Apúntate y te buscamos uno, o elige tú.', sinEquipos: 'Ahora mismo ningún equipo busca jugadora. Apúntate y te buscamos uno:',
        buscoPasos: ['Nos dices tu nivel y las noches que puedes.', 'Te buscamos un equipo de tu nivel.', 'Te escribimos con el enlace para inscribirte en él.'],
        apuntarmeUno: 'Apuntarme (1 equipo)', apuntarmeVarios: 'Apuntarme ({N} equipos)', gratis: 'Apuntarte no cuesta nada: la inscripción la paga el equipo.',
        listaEquipos: 'Equipos que buscan jugadora', listaJugadoras: 'Jugadoras que buscan equipo', todas: 'Todas las ligas',
        faltanTexto: 'Poned que os faltan y os encuentran ellas, o escribidles vosotras.', sinJugadoras: 'Ahora mismo ninguna jugadora busca equipo. Poned que os faltan y las que entren os verán.',
        yaInscrito: '¿Vuestro equipo ya está inscrito?', yaInscritoSi: 'La capitana entra con su correo y dice cuántas faltan.', todaviaNo: 'Todavía no', todaviaNoPara: 'Inscribid al equipo; lo ponéis en el primer paso.',
        escribirle: 'Escribirle', pedirContacto: 'Pedir su contacto', pedirContactoAyuda: '«Pedir su contacto»: no ha querido enseñar su teléfono y os ponemos en contacto nosotras.',
        hola: '¡Hola {N}! Te escribimos desde «Buscar equipo» de Konamigas: nos falta una jugadora.', mensaje: '¡Hola Konamigas! Somos el equipo ____ y nos interesa la jugadora {REF} de «Buscar equipo» (nivel {NIVEL}, {DIAS}).',
        otraComp: 'Solo puedes marcar equipos de una liga a la vez: hemos empezado de nuevo con este.',
        enEquipo: 'En {E}, {C}.', queEquipo: '¿En qué equipo?', jugadorasEt: 'Jugadoras', queNosEncuentren: 'Que nos encuentren', errorEquipo: 'Elige el equipo.', errorCuantas: 'Di cuántas, de 1 a 15.',
        hecho: 'Hecho', yaSale: '{E} ya sale en «Buscar equipo»', yaSaleTexto: 'Si le interesáis a alguna, os escribimos. Cuando no os falte nadie, quitadlo desde la misma página.', verComoSale: 'Ver cómo sale',
        saldra: '{E} saldrá en cuanto tenga plaza', saldraTexto: 'Ahora estáis en lista de espera. Cuando os confirmemos la noche, las que buscan equipo os verán en «Buscar equipo».',
        sinInscrito: 'No sale ningún equipo inscrito con este correo', sinInscritoTexto: 'Con {C} no eres capitana de ningún equipo de las ligas abiertas. Prueba con otro correo o inscribid al equipo.',
        salir: '¿Ya no buscas? Dejar de salir aquí', salirTitulo: 'Dejar de salir en «Buscar equipo»', salirBoton: 'Dejar de salir',
        salidaJugadora: 'Hecho: ya no sales en «Buscar equipo» ni te buscamos uno. Si cambias de idea, vuelve a apuntarte.'
      }
    },
    ca: {
      general: { atras: 'Enrere', seguir: 'Continuar', anadir: 'Afegir', cerrar: 'Tancar' },
      equipo: {
        paso: 'Pas {N} de 3', paso1: 'El vostre equip', paso2: 'La capitana', paso2Para: 'Li escriurem a ella.', paso3: 'Repassa i envia',
        jugadoSiAyuda: 'Soc la capitana i ja vam jugar aquesta temporada o la passada.', jugadoNoAyuda: 'Soc la capitana i és la nostra primera vegada.',
        nombreAyuda: 'Fins a 20 lletres. Es pot canviar més endavant.', nivel: 'Quin nivell teniu?', diasAyuda: 'Marca totes les que us vagin bé.',
        busca: 'Us falten jugadores?', buscaAyuda: 'El vostre equip sortirà a «Buscar equip» perquè us trobin.', buscaCuantas: 'Quantes?', buscaCuantasLargo: 'Quantes us en falten?', cuantasAyuda: 'Més o menys.',
        capitana: 'Nom i cognom', email: 'Correu', emailAyuda: "Aquí t'arriba l'enllaç per confirmar la inscripció.", telefono: 'Mòbil',
        contactoNombre: 'El seu nom i cognom', contactoTelefono: 'El seu mòbil',
        enIdioma: { es: "T'escrivim en castellà.", ca: "T'escrivim en català.", en: "T'escrivim en anglès." },
        ligaNoches: 'Lliga i nits', buscaisUna: 'Busqueu 1 jugadora', buscais: 'Busqueu {N} jugadores', buscaisAlgunas: 'Busqueu jugadores',
        comentario: 'Comentari', ninguno: 'Cap', comentarios: 'Alguna cosa que hàgim de saber?', facturaAMedias: 'Per completar',
        precioTemporada: 'Preu per equip, tota la temporada', precioCorto: 'Preu per equip', noSePaga: 'Ara no es paga res: us demanarem la paga i senyal quan us confirmem la plaça.',
        resumen: { equipo: 'Equip' },
        errores: { largo: 'Té {N} lletres: com a màxim 20.', nombre: "Escriu el nom de l'equip.", capitana: 'Escriu el teu nom i el teu cognom.', telefono: 'Escriu el mòbil: a Espanya té 9 xifres.', nivel: 'Tria el vostre nivell.',
          dias: 'Marca almenys una nit.', email: 'Ha de ser com nom@domini.com.', competicion: 'Tria en quina lliga us inscriviu.' }
      },
      codigo: {
        titulo: 'Entra amb el teu correu', para: "El que fas servir com a capitana. T'enviem un codi i surten les vostres dades.", paraFaltan: "El que fas servir com a capitana. T'enviem un codi.",
        nivelN: 'Nivell {N}', sinNivel: 'Per triar', nivelAhora: 'Quin nivell teniu ara?', nuevaLuego: "Si s'hi afegeix alguna de nova, en acabar et donem un enllaç per a ella."
      },
      confirmarEquipo: {
        casi: 'Gairebé està', mandado: "Hem escrit a {EMAIL}. Obre l'enllaç, prem «Confirmar» i {EQUIPO} queda inscrit.",
        hasta: 'Tens {H} hores. Fins que ho confirmis, no us guardem la plaça{SEL}.', despues: 'Després',
        pasos: ["Et donem un enllaç perquè cada jugadora s'inscrigui.", 'Us escrivim per confirmar la plaça i demanar la paga i senyal.']
      },
      jugadora: { nocheEquipo: 'El teu equip juga els {D}: no has de triar dia.', nochePorConfirmar: 'La nit del teu equip està per confirmar: no has de triar dia.', misDatos: 'Hola, {N}: les teves dades ja hi són. Repassa-les.', noSoyYo: 'No soc jo', enBanco: 'Que els equips que busquen jugadores em vegin a «Buscar equip» (el meu nom amb la inicial del cognom, la meva edat aproximada, el meu nivell i els meus dies)' },
      entrar: { salir: 'Entrar i deixar de sortir' },
      banco: {
        que: 'Què necessites?', busco: 'Busco equip', buscoPara: 'Vinc sola i vull jugar.', equiposUno: 'Ara hi ha 1 equip que busca jugadora.', equiposVarios: 'Ara hi ha {N} equips que busquen jugadora.',
        faltan: 'Ens falten jugadores', faltanPara: 'Tenim equip i no hi arribem.', jugadorasUno: 'Ara hi ha 1 jugadora que busca equip.', jugadorasVarios: 'Ara hi ha {N} jugadores que busquen equip.',
        buscoTexto: "Apunta-t'hi i te'n busquem un, o tria tu.", sinEquipos: "Ara mateix cap equip busca jugadora. Apunta-t'hi i te'n busquem un:",
        buscoPasos: ['Ens dius el teu nivell i les nits que pots.', 'Et busquem un equip del teu nivell.', "T'escrivim amb l'enllaç per inscriure-t'hi."],
        apuntarmeUno: "Apuntar-m'hi (1 equip)", apuntarmeVarios: "Apuntar-m'hi ({N} equips)", gratis: "Apuntar-t'hi no costa res: la inscripció la paga l'equip.",
        listaEquipos: 'Equips que busquen jugadora', listaJugadoras: 'Jugadores que busquen equip', todas: 'Totes les lligues',
        faltanTexto: 'Poseu que us en falten i us troben elles, o escriviu-los vosaltres.', sinJugadoras: 'Ara mateix cap jugadora busca equip. Poseu que us en falten i les que entrin us veuran.',
        yaInscrito: 'El vostre equip ja està inscrit?', yaInscritoSi: 'La capitana entra amb el seu correu i diu quantes en falten.', todaviaNo: 'Encara no', todaviaNoPara: "Inscriviu l'equip; ho poseu al primer pas.",
        escribirle: 'Escriure-li', pedirContacto: 'Demanar el contacte', pedirContactoAyuda: '«Demanar el contacte»: no ha volgut ensenyar el telèfon i us posem en contacte nosaltres.',
        hola: "Hola {N}! T'escrivim des de «Buscar equip» de Konamigas: ens falta una jugadora.", mensaje: "Hola Konamigas! Som l'equip ____ i ens interessa la jugadora {REF} de «Buscar equip» (nivell {NIVEL}, {DIAS}).",
        otraComp: "Només pots marcar equips d'una lliga alhora: hem començat de nou amb aquest.",
        enEquipo: 'A {E}, {C}.', queEquipo: 'A quin equip?', jugadorasEt: 'Jugadores', queNosEncuentren: 'Que ens trobin', errorEquipo: "Tria l'equip.", errorCuantas: "Digues quantes, d'1 a 15.",
        hecho: 'Fet', yaSale: '{E} ja surt a «Buscar equip»', yaSaleTexto: 'Si interesseu a alguna, us escrivim. Quan no us falti ningú, traieu-ho des de la mateixa pàgina.', verComoSale: 'Veure com surt',
        saldra: '{E} sortirà quan tingui plaça', saldraTexto: "Ara sou a la llista d'espera. Quan us confirmem la nit, les que busquen equip us veuran a «Buscar equip».",
        sinInscrito: 'No surt cap equip inscrit amb aquest correu', sinInscritoTexto: "Amb {C} no ets capitana de cap equip de les lligues obertes. Prova amb un altre correu o inscriviu l'equip.",
        salir: 'Ja no busques? Deixar de sortir aquí', salirTitulo: 'Deixar de sortir a «Buscar equip»', salirBoton: 'Deixar de sortir',
        salidaJugadora: "Fet: ja no surts a «Buscar equip» ni te'n busquem un. Si canvies d'idea, torna a apuntar-t'hi."
      }
    },
    en: {
      general: { atras: 'Back', seguir: 'Continue', anadir: 'Add', cerrar: 'Close' },
      equipo: {
        paso: 'Step {N} of 3', paso1: 'Your team', paso2: 'The captain', paso2Para: "She's the one we'll write to.", paso3: 'Check and send',
        jugadoSiAyuda: "I'm the captain and we played this season or last.", jugadoNoAyuda: "I'm the captain and it's our first time.",
        nombreAyuda: 'Up to 20 letters. You can change it later.', nivel: 'What level are you?', diasAyuda: 'Tick all the ones that suit you.',
        busca: 'Are you short of players?', buscaAyuda: 'Your team will appear in "Find a team" so players can find you.', buscaCuantas: 'How many?', buscaCuantasLargo: 'How many players do you need?', cuantasAyuda: 'Roughly.',
        capitana: 'First name and surname', email: 'Email', emailAyuda: "We'll send the link to confirm the registration here.", telefono: 'Mobile',
        contactoNombre: 'Their first name and surname', contactoTelefono: 'Their mobile',
        enIdioma: { es: "We'll write to you in Spanish.", ca: "We'll write to you in Catalan.", en: "We'll write to you in English." },
        ligaNoches: 'League and nights', buscaisUna: 'Looking for 1 player', buscais: 'Looking for {N} players', buscaisAlgunas: 'Looking for players',
        comentario: 'Comment', ninguno: 'None', comentarios: 'Anything we should know?', facturaAMedias: 'To complete',
        precioTemporada: 'Price per team, whole season', precioCorto: 'Price per team', noSePaga: "You don't pay anything now: we'll ask for the deposit when we confirm your place.",
        resumen: { equipo: 'Team' },
        errores: { largo: 'It has {N} letters: 20 at most.', nombre: "Write the team's name.", capitana: 'Write your first name and surname.', telefono: 'Write the mobile number: in Spain it has 9 digits.', nivel: 'Choose your level.',
          dias: 'Tick at least one night.', email: 'It has to look like name@domain.com.', competicion: 'Choose which league you want to join.' }
      },
      codigo: {
        titulo: 'Log in with your email', para: "The one you use as captain. We'll send you a code and your details will appear.", paraFaltan: "The one you use as captain. We'll send you a code.",
        nivelN: 'Level {N}', sinNivel: 'To be chosen', nivelAhora: 'What level are you now?', nuevaLuego: "If anyone new joins, we'll give you a link for her at the end."
      },
      confirmarEquipo: {
        casi: 'Almost there', mandado: "We've written to {EMAIL}. Open the link, press \"Confirm\" and {EQUIPO} is registered.",
        hasta: "You have {H} hours. Until you confirm it, we don't hold your place{SEL}.", despues: 'Next',
        pasos: ['We give you a link so each player can register.', 'We write to you to confirm your place and ask for the deposit.']
      },
      jugadora: { nocheEquipo: 'Your team plays on {D}: no need to pick a day.', nochePorConfirmar: "Your team's night is still to be confirmed: no need to pick a day.", misDatos: 'Hi {N}, your details are already filled in. Please check them.', noSoyYo: "That's not me", enBanco: 'Let teams looking for players see me in "Find a team" (my first name and surname initial, approximate age, level and days)' },
      entrar: { salir: 'Log in and stop appearing' },
      banco: {
        que: 'What do you need?', busco: "I'm looking for a team", buscoPara: "I'm on my own and I want to play.", equiposUno: '1 team is looking for a player right now.', equiposVarios: '{N} teams are looking for players right now.',
        faltan: "We're short of players", faltanPara: "We have a team but there aren't enough of us.", jugadorasUno: '1 player is looking for a team right now.', jugadorasVarios: '{N} players are looking for a team right now.',
        buscoTexto: "Sign up and we'll find you one, or choose it yourself.", sinEquipos: "No team is looking for players right now. Sign up and we'll find you one:",
        buscoPasos: ['You tell us your level and the nights you can play.', 'We look for a team at your level.', 'We write to you with the link to register with it.'],
        apuntarmeUno: 'Sign up (1 team)', apuntarmeVarios: 'Sign up ({N} teams)', gratis: 'Signing up is free: the team pays the registration.',
        listaEquipos: 'Teams looking for players', listaJugadoras: 'Players looking for a team', todas: 'All leagues',
        faltanTexto: "Say you're short of players and they'll find you, or write to them yourselves.", sinJugadoras: "No player is looking for a team right now. Say you're short of players and the ones who come will see you.",
        yaInscrito: 'Is your team already registered?', yaInscritoSi: 'The captain logs in with her email and says how many you need.', todaviaNo: 'Not yet', todaviaNoPara: 'Register the team; you say it in the first step.',
        escribirle: 'Message her', pedirContacto: 'Ask for her contact', pedirContactoAyuda: '"Ask for her contact": she prefers not to show her phone number, so we put you in touch.',
        hola: 'Hi {N}! We found you in "Find a team" at Konamigas: we need a player.', mensaje: 'Hi Konamigas! We are the team ____ and we are interested in player {REF} from "Find a team" (level {NIVEL}, {DIAS}).',
        otraComp: "You can only pick teams from one league at a time: we've started again with this one.",
        enEquipo: 'In {E}, {C}.', queEquipo: 'Which team?', jugadorasEt: 'Players', queNosEncuentren: 'Let them find us', errorEquipo: 'Choose the team.', errorCuantas: 'Say how many, from 1 to 15.',
        hecho: 'Done', yaSale: '{E} now appears in "Find a team"', yaSaleTexto: "If a player is interested, we'll write to you. When you're no longer short, remove it from the same page.", verComoSale: 'See how it looks',
        saldra: '{E} will appear once it has a place', saldraTexto: 'You\'re on the waiting list now. When we confirm your night, players looking for a team will see you in "Find a team".',
        sinInscrito: 'No registered team comes up with this email', sinInscritoTexto: "With {C} you're not the captain of any team in the open leagues. Try another email or register the team.",
        salir: 'No longer looking? Stop appearing here', salirTitulo: 'Stop appearing in "Find a team"', salirBoton: 'Stop appearing',
        salidaJugadora: 'Done: you no longer appear in "Find a team" and we\'ve stopped looking for one. If you change your mind, sign up again.'
      }
    }
  };
  function mezclar(a, b) {
    Object.keys(b).forEach(function (k) {
      if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k])) { a[k] = a[k] && typeof a[k] === 'object' ? a[k] : {}; mezclar(a[k], b[k]); }
      else a[k] = b[k];
    });
  }
  Object.keys(NUEVO).forEach(function (l) { if (window.INS_TEXTOS[l]) mezclar(window.INS_TEXTOS[l], NUEVO[l]); });
})();
