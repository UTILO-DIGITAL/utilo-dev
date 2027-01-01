/*
 * Cómo se hace · guías del staff de Konamigas (T1116) · clientes/konamigas/modulos/guias de utilo-apps
 *
 * Una guía es una cosa que hacer, en tres o cuatro pasos, con la captura de la pantalla que se va a ver y un botón al final
 * que lleva a la pantalla de verdad. Van en el Perfil, en su caja «Cómo se hace», y cada persona ve las de su rol.
 * - GUIAS: el texto. roles: quién la ve (arbitro, gestor, socio). pasos: que (en negrita), mas (lo demás) y sinFoto (sin
 *   captura). Lo que va entre «» es lo que se lee en la pantalla, tal cual: pantallas/konamigas/guias.prueba.js sigue cada
 *   paso con los datos de ejemplo y comprueba que está. Si una pantalla cambia de palabras, la prueba falla y se corrige aquí.
 * - Las capturas, guias/<id>-<paso>.jpg, las hace esa misma prueba: cómo, en su cabecera.
 * - No lee ni escribe en la base. ?s=guias&guia=<id> abre una guía; sin guia, la lista.
 */
(function () {
  'use strict';

  var GUIAS = [
    { id: 'hoy-arbitro', titulo: 'Qué ves en Hoy', roles: ['arbitro'], cuando: 'Es lo primero que sale al entrar.',
      pasos: [
        { que: 'La primera vez, acepta tu compromiso.', mas: 'Léelo, marca «Lo he leído y lo acepto» y toca «Aceptar el compromiso». Solo sale una vez.' },
        { que: 'Mira qué pitas esta semana.', mas: 'En «Esta semana» están tus partidos, con su hora, su campo y las camisetas que llevas.' },
        { que: 'Cierra lo que falte.', mas: 'Si un partido ya jugado no tiene su acta, aquí sale «Acta sin cerrar».' }
      ], ir: { s: 'hoy', texto: 'Ir a Hoy' } },
    { id: 'hoy-gestora', titulo: 'Qué ves en Hoy', roles: ['gestor'], cuando: 'Es lo primero que sale al entrar.',
      pasos: [
        { que: 'La primera vez, acepta tu compromiso.', mas: 'Léelo, marca «Lo he leído y lo acepto» y toca «Aceptar el compromiso». Solo sale una vez.' },
        { que: 'Empieza por «Lo primero».', mas: 'Es lo de hoy y mañana de tu liga (un partido sin árbitro, por ejemplo) o, si no hay nada, lo que más lleva esperando. El botón te lleva a arreglarlo.' },
        { que: 'Sigue con lo atrasado.', mas: 'Debajo, por secciones: las actas sin cerrar, los aplazados sin fecha y las multas por cobrar, con cuántas son.' }
      ], ir: { s: 'hoy', texto: 'Ir a Hoy' } },
    { id: 'hoy-socia', titulo: 'Qué ves en Hoy', roles: ['socio'], cuando: 'Es lo primero que sale al entrar.',
      pasos: [
        { que: 'Empieza por «Lo primero».', mas: 'Es lo de hoy y mañana de todas las ligas o, si no hay nada, lo que más lleva esperando. El botón te lleva a arreglarlo.' },
        { que: 'Sigue con lo atrasado.', mas: 'Debajo, lo que se ha pasado de fecha, por secciones y con cuántas cosas son. El dinero, en «Por cobrar».' }
      ], ir: { s: 'hoy', texto: 'Ir a Hoy' } },

    { id: 'acta', titulo: 'Cerrar un acta', roles: ['arbitro', 'gestor'], cuando: 'Al acabar el partido. Un minuto.',
      pasos: [
        { que: 'Abre el partido.', mas: 'En Hoy, toca «Acta sin cerrar». También está en tu lista de partidos.' },
        { que: 'Toca «Acta y estado».', mas: '' },
        { que: 'Marca «Se jugó: cerrar el acta».', mas: 'Después, toca «Seguir con el acta».' },
        { que: 'Pon los goles.', mas: 'Los de cada equipo y quién los marcó. Para acabar, «Guardar el acta».' }
      ], ojo: { que: '¿No se jugó?', mas: 'En el paso 3 elige si un equipo no se presentó o si se suspendió, y guarda el partido.' },
      ir: { s: 'ligas', texto: 'Ir a los partidos' } },
    { id: 'camisetas', titulo: 'Entregar camisetas en el campo', roles: ['arbitro', 'gestor'], cuando: 'Antes o después del partido, con la bolsa delante.',
      pasos: [
        { que: 'Abre tu partido en Camisetas.', mas: 'Toca el partido del que llevas la bolsa.' },
        { que: 'Marca cada camiseta que des.', mas: 'Toca el círculo de la jugadora: se guarda al momento.' }
      ], ojo: { que: '¿Ha faltado alguna?', mas: 'No la marques. Vuelve al local y se la lleva quien arbitre su próximo partido.' },
      ir: { s: 'camisetas', texto: 'Ir a Camisetas' } },
    { id: 'puedes', titulo: 'Decir qué días puedes', roles: ['arbitro'], cuando: 'Cuando cambie tu horario. Sin decir nada, cuentan contigo cualquier día.',
      pasos: [
        { que: 'En tu Perfil, abre «Cuándo puedes».', mas: 'Salen los días y las horas a las que se juega.' },
        { que: 'Deja marcadas las que puedes.', mas: 'Un toque marca o quita; el nombre del día, el día entero. Para acabar, «Guardar tu semana».' },
        { que: '¿Un viaje o un examen?', mas: 'Más abajo, «Añadir días que no puedes»: tu semana se queda como está.' }
      ], ojo: { que: '¿Ya tienes un partido ese día?', mas: 'Guardarlo no te lo quita: avisa a la gestora de la liga para que ponga a otra persona.' },
      ir: { s: 'perfil', texto: 'Ir a mi Perfil' } },
    { id: 'cobrar', titulo: 'Ver lo que te debemos y pedirlo', roles: ['arbitro'], cuando: 'Cuando quieras.',
      pasos: [
        { que: 'En tu Perfil, arriba, está lo que «Te debemos».', mas: 'Abre «Partidos y pagos»: lo que está sin pagar, partido a partido, y qué cubrió cada pago.' },
        { que: 'Pídelo cuando quieras.', mas: 'Toca «Pedir el cobro por WhatsApp»: se abre el mensaje ya escrito y solo tienes que enviarlo.' }
      ], ojo: { que: '¿No cuadra un partido?', mas: 'Solo cuentan los que tienen el acta cerrada. Mira si te falta alguna.' },
      ir: { s: 'perfil', texto: 'Ir a mi Perfil' } },

    { id: 'arbitro', titulo: 'Poner árbitro a un partido', roles: ['gestor'], cuando: 'En cuanto veas un partido sin árbitro.',
      pasos: [
        { que: 'En Hoy, toca «Buscar árbitro».', mas: 'También puedes abrir el partido desde Partidos.' },
        { que: 'Toca «Acta y estado».', mas: '' },
        { que: 'Elige a alguien en «Árbitro».', mas: 'Quien no puede ese día sale debajo, con el motivo. Para acabar, «Guardar el partido».' }
      ], ir: { s: 'ligas', texto: 'Ir a Partidos' } },
    { id: 'recuperar', titulo: 'Recuperar un partido aplazado', roles: ['gestor'], cuando: 'Cuando los dos equipos saben qué día pueden.',
      pasos: [
        { que: 'En Hoy, toca «Aplazado sin fecha».', mas: '' },
        { que: 'Toca «Recuperar en un hueco libre».', mas: '' },
        { que: 'Elige el día y la hora.', mas: 'Solo salen los huecos libres. Para acabar, «Recuperar el partido».' },
        { que: 'Avisa a las dos capitanas.', mas: 'Al guardar sale la lista, con el mensaje ya escrito para WhatsApp.', sinFoto: true }
      ], ojo: { que: 'El partido aplazado no se borra.', mas: 'Se queda como estaba y la recuperación es un partido nuevo.' },
      ir: { s: 'ligas', texto: 'Ir a Partidos' } },
    { id: 'multa', titulo: 'Cobrar una multa y entregar tu caja', roles: ['gestor'], cuando: 'Antes de que el equipo vuelva a jugar.',
      pasos: [
        { que: 'En Partidos, abre el partido y toca la multa.', mas: 'Pone «la debe».' },
        { que: 'Toca «La ha pagado».', mas: '' },
        { que: 'Mira el día y dónde entra el dinero.', mas: 'Si te lo dan a ti, entra en tu caja. Para acabar, «Apuntar el cobro».' },
        { que: 'Entrega el dinero a una socia.', mas: 'En tu Perfil, «Tu caja» dice cuánto tienes y todo lo que ha entrado y salido. Baja a cero cuando ella apunta que lo ha pasado al banco.' }
      ], ir: { s: 'ligas', texto: 'Ir a Partidos' } },
    { id: 'capitana', titulo: 'Hablar con una capitana', roles: ['gestor'], cuando: 'Para un cambio de partido, un aplazamiento o una multa.',
      pasos: [
        { que: 'En Equipos, abre el equipo.', mas: 'Salen los de tus ligas.' },
        { que: 'Al lado de su capitana, toca «WhatsApp».', mas: 'Se abre el chat con ella. Si es menor, la ficha dice si le escribes en el grupo de capitanas o a la persona adulta del equipo.' }
      ], ojo: { que: 'A una capitana menor no se le escribe en privado: solo en el grupo.', mas: 'Y solo para cosas de la liga. A las jugadoras no se les escribe.' },
      ir: { s: 'equipos', texto: 'Ir a Equipos' } },

    { id: 'inscribir', titulo: 'Inscribir un equipo', roles: ['socio'], cuando: 'Si la capitana no lo hace desde la web.',
      pasos: [
        { que: 'En Equipos, toca «Añadir equipo».', mas: 'En el móvil es el botón rosa con un +. Se abre el mismo formulario que rellenan las capitanas.' },
        { que: 'Elige la liga y rellena los datos.', mas: 'Va por pasos cortos, con «Seguir». En el último lo repasas todo y tocas «Inscribir al equipo».' },
        { que: 'La capitana lo confirma en su correo.', mas: 'Hasta que no pulse el enlace, el equipo no tiene plaza. El enlace vale 48 horas.', sinFoto: true }
      ], ir: { s: 'equipos', texto: 'Ir a Equipos' } },
    { id: 'cobro', titulo: 'Apuntar un cobro', roles: ['socio'], cuando: 'Cuando un equipo paga la señal o la inscripción.',
      pasos: [
        { que: 'En Equipos, abre «Cobros» y toca el equipo.', mas: '' },
        { que: 'Mira lo que debe y toca «Apuntar cobro».', mas: '' },
        { que: 'Pon cuánto, cómo y a qué cuenta.', mas: 'Se reparte solo entre la señal y la inscripción. Para acabar, toca el botón rosa: lleva el importe.' }
      ], ir: { s: 'equipos', texto: 'Ir a Equipos' } },
    { id: 'preparar', titulo: 'Preparar y entregar camisetas', roles: ['socio'], cuando: 'Antes de cada jornada.',
      pasos: [
        { que: 'En Camisetas, abre el equipo.', mas: 'Arriba salen los que piden algo.' },
        { que: 'Toca «Preparar» en cada camiseta que metas en su bolsa.', mas: 'El árbitro de su próximo partido la ve en su móvil.' },
        { que: '¿Las recogen en el local?', mas: 'Toca «Entregar todo el equipo», quita las que no se lleven y toca «Entregarlas».' }
      ], ir: { s: 'camisetas', texto: 'Ir a Camisetas' } },
    { id: 'pagar', titulo: 'Pagar al staff y recoger las cajas', roles: ['socio'], cuando: 'A fin de mes, o cuando alguien lo pide.',
      pasos: [
        { que: 'En Economía, abre «Caja» y después «Staff».', mas: 'Sale lo que se debe a cada persona.' },
        { que: 'Toca a la persona y el botón de pagar.', mas: 'Pone el importe, que puedes cambiar, y de qué cuenta sale.' },
        { que: 'Para recoger una caja, abre «Cajas» y toca la suya.', mas: 'Cuando el dinero esté en el banco, toca el botón de pasarlo al banco: se apunta al momento.' }
      ], ir: { s: 'economia', texto: 'Ir a Economía' } },
    { id: 'verlo', titulo: 'Ver lo que ve otra persona', roles: ['socio'], cuando: 'Cuando alguien te dice que no le sale algo.',
      pasos: [
        { que: 'En Ajustes, abre «Personas» y toca su nombre.', mas: '' },
        { que: 'Toca «Ver lo que ve».', mas: 'Ves su Hoy, sus partidos y su perfil, pero no puedes cambiar nada.' },
        { que: 'Para salir, toca «Volver a Ajustes».', mas: '' }
      ], ir: { s: 'ajustes', texto: 'Ir a Ajustes' } }
  ];
  var GRUPOS = [{ rol: 'arbitro', titulo: 'Si arbitras' }, { rol: 'gestor', titulo: 'Si llevas una liga' }, { rol: 'socio', titulo: 'Si eres socia' }];

  /**
   * Las guías de una persona: [{ rol, titulo, guias }], sin grupos vacíos. roles: ['gestor', 'arbitro']; admin: todas.
   * Una socia ve las tres: es quien resuelve las dudas del staff. La que es de dos roles sale una vez, en el primero.
   */
  function guiasDe(roles, admin) {
    var todo = !!admin || (roles || []).indexOf('socio') >= 0, vistas = {};
    return GRUPOS.filter(function (g) { return todo || (roles || []).indexOf(g.rol) >= 0; }).map(function (g) {
      return { rol: g.rol, titulo: g.titulo, guias: GUIAS.filter(function (x) {
        if (x.roles.indexOf(g.rol) < 0 || vistas[x.id]) return false;
        return (vistas[x.id] = true);
      }) };
    }).filter(function (g) { return g.guias.length; });
  }
  function guia(id) { return GUIAS.filter(function (g) { return g.id === id; })[0] || null; }
  function foto(g, i) { return g.id + '-' + (i + 1) + '.jpg'; }

  // En node (las pruebas), el texto y lo que se calcula.
  if (typeof window === 'undefined' || !window.UN) {
    if (typeof module !== 'undefined') module.exports = { GUIAS: GUIAS, guiasDe: guiasDe, guia: guia, foto: foto };
    return;
  }

  var CARPETA = (function () { var s = document.currentScript && document.currentScript.src; return s ? new URL('guias/', s).href : '../secciones/guias/'; })();
  function texto(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function rolesDe(ctx) { return (ctx.roles || []).map(function (r) { return r.rol; }); }
  var FLECHA = '<svg class="gu-flecha" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
  var ATRAS = '<svg class="gu-flecha" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>';

  function lista(grupos) {
    return '<ul class="gu-lista">' + grupos.map(function (g) {
      return (grupos.length > 1 ? '<li class="gu-grupo">' + texto(g.titulo) + '</li>' : '') + g.guias.map(function (x) {
        return '<li><a href="?s=guias&amp;guia=' + texto(x.id) + '" data-sx="GUIAS"><span>' + texto(x.titulo) + '</span>' + FLECHA + '</a></li>';
      }).join('');
    }).join('') + '</ul>';
  }

  function pintarGuia(g) {
    return '<article class="gu-guia"><a class="gu-volver" href="?s=guias" data-sx="GUIAS">' + ATRAS + 'Todas las guías</a>' +
      '<h2 tabindex="-1">' + texto(g.titulo) + '</h2><p class="gu-cuando">' + texto(g.cuando) + '</p>' +
      '<ol class="gu-pasos">' + g.pasos.map(function (p, i) {
        return '<li><p><b>' + texto(p.que) + '</b>' + (p.mas ? ' ' + texto(p.mas) : '') + '</p>' +
          (p.sinFoto ? '' : '<img src="' + texto(CARPETA + foto(g, i)) + '" alt="La pantalla del paso ' + (i + 1) + ', con datos de ejemplo" width="390" height="260" loading="lazy" decoding="async">') + '</li>';
      }).join('') + '</ol>' +
      (g.ojo ? '<p class="gu-ojo"><b>' + texto(g.ojo.que) + '</b> ' + texto(g.ojo.mas) + '</p>' : '') +
      '<a class="u-btn u-btn-accion gu-ir" href="?s=' + texto(g.ir.s) + '" data-sx="' + texto(g.ir.s.toUpperCase()) + '">' + texto(g.ir.texto) + '</a></article>';
  }

  window.UN.registrar('GUIAS', {
    /** La caja del Perfil: la lista de sus guías. */
    perfil: function (el, ctx) {
      var gs = guiasDe(rolesDe(ctx), ctx.admin);
      if (!gs.length) { el.hidden = true; return; }
      el.classList.add('gu-perfil');
      // Con las de varios roles la lista es larga para el Perfil: una fila que abre su pantalla.
      if (gs.length > 1) el.innerHTML = '<ul class="gu-lista"><li><a href="?s=guias" data-sx="GUIAS"><span><b>' + texto(ctx.titulo) + '</b></span>' + FLECHA + '</a></li></ul>';
      else el.innerHTML = '<div class="gu-caja"><h3>' + texto(ctx.titulo) + '</h3>' + lista(gs) + '</div>';
    },
    abrir: function (el, ctx) {
      var gs = guiasDe(rolesDe(ctx), ctx.admin), id = new URL(location.href).searchParams.get('guia') || '';
      var suya = gs.some(function (g) { return g.guias.some(function (x) { return x.id === id; }); }) ? guia(id) : null;
      el.innerHTML = '<div class="gu-pan">' + (suya ? pintarGuia(suya) :
        gs.length ? '<p class="gu-cuando">Cada guía es una cosa que hacer, paso a paso.</p>' + lista(gs) : '<p class="u-nota">Todavía no hay guías para tu perfil.</p>') + '</div>';
    }
  });
})();
