/*
 * Equipos · plataforma de Konamigas sobre Supabase (T0819, K6) · clientes/konamigas/modulos/equipos de utilo-apps
 *
 * Los equipos y las jugadoras de la temporada, con lo que entra por la inscripción (T0816). Lo que se ve es la maqueta de la
 * operativa (T0813, https://claude.ai/artifact/6kmLxrKs3NDVgTaXd6CXHQ, partes 1 y 4) y la de lo que faltaba (T0819,
 * https://claude.ai/artifact/2pJWbepeUk2bUdqAcwvo27), aprobadas por Javi el 04/12/2026. Lo que lee y llama: el contrato con
 * la base (clientes/konamigas/modulos/equipos/CONTRATO.md).
 * - Equipos: «Piden algo» arriba (avisos y lo que deben) y «Al día» abajo. Buscar por equipo, capitana, jugadora o teléfono.
 *   Filtros: la liga (con buscador, por días), qué enseñar (todos, piden algo, sin liga, buscan jugadoras, de baja) y lo que
 *   se hace fuera de la app (sin grupo de WhatsApp, sin Xporty), con la casilla en cada fila. Con una liga, su cabecera:
 *   cifras y gestor con WhatsApp. La ficha, en lectura: avisos con su arreglo, «Dar por bueno» (con motivo) y «Posponer»,
 *   lo que debe, datos (quién lo lleva, días, edad y veteranía medias, comentario de la capitana), casillas, jugadoras,
 *   fotos y notas. «Editar» aparte; el reloj abre quién cambió qué (T0814). Dar de baja dice antes lo que pasará (T0340).
 * - Jugadoras: lista con «Piden algo» arriba y sus filtros (equipo, sin Xporty, sin guardar en Contactos, personalizada); la
 *   ficha con sus equipos y dorsales, su camiseta, datos (tapado el documento), lo que aceptó, casillas, fotos («No es
 *   ella») y notas internas. Cambiar el dorsal o de equipo (caso 31, con «Lo que pasará»: su camiseta nueva, si entra en el
 *   pack o cuánto se cobra, T0906), darla de baja de un equipo (T0906, con «Deshacer»), unir dos fichas (caso 12) y
 *   corregir sus datos (53).
 * - Fotos sin vincular (una a una; subir en tanda: se vinculan solas por el nombre del archivo), Buscan equipo (colocar, con
 *   los mensajes de WhatsApp ya escritos) y Por revisar (casos 11, 51 y 52).
 * El gestor ve solo los equipos de sus ligas, en lectura, sin casillas, fotos, notas, datos personales ni el desglose del
 * dinero: lo dicen las reglas de la base, y la pantalla no le ofrece lo que no puede.
 * Los cálculos (CALC) se prueban en node (herramientas/probar-equipos.js). Estilos: los de Ajustes (.aj5-*) y los suyos (.eq5-*).
 */
(function () {
  'use strict';

  var COMUNES = ['EQUIPOS_LISTA', 'LIGAS_RESUMEN_EQUIPOS', 'EQUIPOS_AVISOS', 'TEMPORADAS', 'LIGAS', 'CAMISETAS_DISENOS'];
  var DE_SOCIO = ['JUGADORAS_LISTA', 'BUSCAN_EQUIPO', 'POR_REVISAR', 'FOTOS', 'FOTOS_SIN_VINCULAR', 'COLORES', 'STAFF_NOMBRES'];
  var DE_GESTOR = ['PLANTILLAS', 'NOMBRES_JUGADORAS'];
  /** T0821 · Cobros (solo las socias), cuando se abren. */
  var DE_COBROS = ['COBROS_EQUIPOS', 'COBROS_PENDIENTES', 'COBROS_LISTA', 'ECONOMIA_SALDOS', 'COBROS_DESCUENTOS'];
  /** Lo que cambia en la base con cada función: se vuelve a leer al acabar. */
  var CAMBIA = {
    equipos_aviso: ['EQUIPOS_AVISOS', 'EQUIPOS_LISTA'], equipos_aviso_deshacer: ['EQUIPOS_AVISOS', 'EQUIPOS_LISTA'],
    equipos_casilla: ['EQUIPOS_LISTA', 'JUGADORAS_LISTA'], equipos_editar: ['EQUIPOS_LISTA', 'EQUIPOS_AVISOS', 'LIGAS_RESUMEN_EQUIPOS', 'JUGADORAS_LISTA'],
    equipos_permiso_grupo: ['EQUIPOS_LISTA', 'EQUIPOS_AVISOS'], // T1168
    equipos_jugadora: ['JUGADORAS_LISTA', 'EQUIPOS_AVISOS', 'EQUIPOS_LISTA'], equipos_dorsal: ['JUGADORAS_LISTA', 'EQUIPOS_AVISOS'],
    equipos_cambiar: ['JUGADORAS_LISTA', 'EQUIPOS_LISTA', 'EQUIPOS_AVISOS', 'LIGAS_RESUMEN_EQUIPOS'], equipos_cambiar_previo: [],
    equipos_baja_jugadora: ['JUGADORAS_LISTA', 'EQUIPOS_LISTA', 'EQUIPOS_AVISOS', 'LIGAS_RESUMEN_EQUIPOS'],
    equipos_baja_deshacer: ['JUGADORAS_LISTA', 'EQUIPOS_LISTA', 'EQUIPOS_AVISOS', 'LIGAS_RESUMEN_EQUIPOS'],
    equipos_unir: ['JUGADORAS_LISTA', 'EQUIPOS_AVISOS', 'FOTOS', 'EQUIPOS_LISTA'], equipos_revision: ['POR_REVISAR', 'EQUIPOS_LISTA', 'JUGADORAS_LISTA', 'EQUIPOS_AVISOS'],
    equipos_colocar: ['BUSCAN_EQUIPO'], equipos_ya_no_busca: ['BUSCAN_EQUIPO', 'JUGADORAS_LISTA'],
    equipos_fotos_subidas: ['FOTOS', 'FOTOS_SIN_VINCULAR', 'EQUIPOS_LISTA', 'JUGADORAS_LISTA'], equipos_foto: ['FOTOS', 'FOTOS_SIN_VINCULAR', 'EQUIPOS_LISTA', 'JUGADORAS_LISTA'],
    cobros_apuntar: ['COBROS_EQUIPOS', 'COBROS_PENDIENTES', 'COBROS_LISTA', 'ECONOMIA_SALDOS', 'EQUIPOS_LISTA', 'EQUIPOS_AVISOS', 'LIGAS_RESUMEN_EQUIPOS'],
    cobros_anular: ['COBROS_EQUIPOS', 'COBROS_PENDIENTES', 'COBROS_LISTA', 'ECONOMIA_SALDOS', 'EQUIPOS_LISTA', 'EQUIPOS_AVISOS', 'LIGAS_RESUMEN_EQUIPOS'],
    cobros_de_mas: ['COBROS_EQUIPOS', 'COBROS_PENDIENTES', 'COBROS_LISTA', 'EQUIPOS_LISTA'], cobros_senal_baja: ['COBROS_EQUIPOS', 'COBROS_PENDIENTES'],
    cobros_baja: ['COBROS_EQUIPOS', 'COBROS_PENDIENTES', 'EQUIPOS_LISTA', 'EQUIPOS_AVISOS'],
    cobros_devolver: ['COBROS_EQUIPOS', 'COBROS_PENDIENTES', 'COBROS_LISTA', 'ECONOMIA_SALDOS'], cobros_confirmar_sin_senal: ['COBROS_EQUIPOS', 'COBROS_PENDIENTES', 'EQUIPOS_LISTA'],
    ligas_cambiar_liga: ['EQUIPOS_LISTA', 'EQUIPOS_AVISOS', 'LIGAS_RESUMEN_EQUIPOS', 'JUGADORAS_LISTA'],
    ligas_deshacer_cambio: ['EQUIPOS_LISTA', 'EQUIPOS_AVISOS', 'LIGAS_RESUMEN_EQUIPOS', 'JUGADORAS_LISTA'],
    // T0303 · meter en una liga ya empezada: el equipo pasa a la liga y puede apuntarse un descuento
    ligas_meter_en_liga: ['EQUIPOS_LISTA', 'EQUIPOS_AVISOS', 'LIGAS_RESUMEN_EQUIPOS', 'JUGADORAS_LISTA', 'COBROS_DESCUENTOS', 'COBROS_EQUIPOS', 'COBROS_PENDIENTES'],
    ligas_deshacer_entrada: ['EQUIPOS_LISTA', 'EQUIPOS_AVISOS', 'LIGAS_RESUMEN_EQUIPOS', 'JUGADORAS_LISTA', 'COBROS_DESCUENTOS', 'COBROS_EQUIPOS', 'COBROS_PENDIENTES'],
    // T0832 · los días que no puede un equipo: se leen y se guardan en la ficha (NOPUEDEN); mover cambia sus partidos (PARTIDOS, al pedirlos)
    ligas_dias_no_pueden: [], ligas_dia_no_pueden: [], ligas_dia_no_pueden_quitar: [], ligas_dia_no_pueden_opciones: [], ligas_dia_no_pueden_mover: [],
    cobros_mensaje: [], cobros_enviar: ['COBROS_EQUIPOS'], cobros_facturar: ['COBROS_EQUIPOS', 'COBROS_LISTA'], factura: [],
    cobros_descuento: ['COBROS_DESCUENTOS', 'COBROS_EQUIPOS', 'COBROS_PENDIENTES', 'EQUIPOS_LISTA', 'LIGAS_RESUMEN_EQUIPOS'],
    cobros_descuento_quitar: ['COBROS_DESCUENTOS', 'COBROS_EQUIPOS', 'COBROS_PENDIENTES', 'EQUIPOS_LISTA', 'LIGAS_RESUMEN_EQUIPOS']
  };
  var DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
  var QUE = [['todos', 'Todos'], ['piden', 'Piden algo'], ['sinliga', 'Sin liga', 'Inscritos que aún no están en ninguna'], ['buscan', 'Buscan jugadoras'], ['baja', 'De baja']];
  var QUE_J = [['todas', 'Todas'], ['piden', 'Piden algo'], ['sinXporty', 'Sin Xporty'], ['sinContactos', 'Sin guardar en Contactos'], ['personalizada', 'Camiseta personalizada'], ['sinDatos', 'Sin permiso para sus datos']];
  /** T0985 · No aceptó el tratamiento de datos: rellenó su formulario (aceptó algo) y dijo que no a los datos. Las que aún no
   *  lo han rellenado (capitana que la apunta, nada aceptado) no cuentan. Las que buscan equipo lo aceptan siempre. */
  function sinDatos(j) { return !si(j.ACEPTA_DATOS) && !si(j.BUSCA_EQUIPO) && (si(j.ACEPTA_NORMAS) || si(j.ACEPTA_RESPONSABILIDAD) || si(j.ACEPTA_DERECHOS_IMAGEN)); }
  /** T1168 · Cómo se escribe a un equipo con la capitana menor (VIA de la base), para el gestor. */
  var NOTA_VIA = { Grupo: 'Es menor: escríbele en el grupo de capitanas', Contacto: 'Persona adulta del equipo', Falta: 'Es menor y falta la persona adulta: díselo a un socio' };
  /** Los motivos para dar un aviso por bueno (Javi, 04/12/2026: de una lista, con una línea opcional). */
  var MOTIVOS = {
    pocas: ['Lo están arreglando ellas', 'Juegan así, lo sabemos'],
    sin_capitana: ['Lo están arreglando ellas', 'Lo lleva otra persona del equipo'],
    capitana_fuera: ['Sigue llevando el equipo', 'Lo están arreglando ellas'],
    sin_contacto: ['Lo están arreglando ellas', 'Lo sabemos'], // T1168
    color_repetido: ['Lo sabemos, no se cruzan', 'Lo están arreglando ellas'],
    nombre_repetido: ['Son equipos distintos', 'Lo sabemos'],
    dorsal_repetido: ['Lo están arreglando ellas', 'Llevan camisetas distintas'],
    sin_dorsal: ['Lo está eligiendo', 'Juega sin camiseta del pack'],
    edad: ['Tiene permiso para jugar', 'Lo sabemos'],
    tutor: ['El tutor ya ha firmado en papel', 'Lo están arreglando ellas'],
    telefono: ['El teléfono es así', 'Lo sabemos'],
    duplicada: ['Son personas distintas', 'Lo sabemos'],
    // T0900 · la misma jugadora en dos equipos de una liga
    misma_liga: ['Juega en los dos, lo sabemos', 'Lo están arreglando ellas'],
    // T0295 · lo que un equipo que vuelve quedó a deber en una competición ya acabada
    deuda_anterior: ['Se lo perdonamos', 'Ya lo pagaron y no se apuntó']
  };
  var OTRO = 'Otro motivo';
  /** T0821 · Lo que vence en estos días sale en «Vence pronto». */
  var DIAS_PRONTO = 14;
  var QUE_C = [['todo', 'Todo'], ['piden', 'Piden algo'], ['senal', 'Señales'], ['inscripcion', 'Inscripciones'], ['camisetas', 'Camisetas'], ['devolver', 'De más y por devolver'], ['sanciones', 'Sanciones', 'Se cobran en Ligas']];
  var FORMAS = ['Bizum', 'Transferencia', 'Efectivo'];
  var PARAS = [['Lo que toque', 'Lo que toque', 'De lo más antiguo a lo más nuevo'], ['Señal', 'La señal'], ['Inscripción', 'La inscripción'], ['Camisetas', 'Las camisetas']];
  /** Los avisos que el gestor no ve (datos personales y lo que se debe de otros años, que cobran las socias). */
  var SOLO_SOCIO = ['telefono', 'duplicada', 'tutor', 'sin_dorsal', 'deuda_anterior'];

  /* ======================= cálculos (sin pantalla; se prueban en node) ======================= */

  function dos(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + dos(d.getMonth() + 1) + '-' + dos(d.getDate()); }
  function hoy() { return iso(new Date()); }
  function deIso(s) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || '')); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  function sumarDias(s, n) { var d = deIso(s); if (!d) return ''; d.setDate(d.getDate() + n); return iso(d); }
  function diasEntre(a, b) { var x = deIso(a), y = deIso(b); return x && y ? Math.round((y - x) / 864e5) : null; }
  /** «2027-01-12» → «12/01/2027»; corta: «12/01». */
  function fecha(s, corta) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || '')); return m ? m[3] + '/' + m[2] + (corta ? '' : '/' + m[1]) : String(s || ''); }
  /** «Lunes 7/12». */
  function diaCorto(s) { var d = deIso(s); return d ? DIAS[(d.getDay() + 6) % 7] + ' ' + d.getDate() + '/' + (d.getMonth() + 1) : ''; }
  function num(v) { return typeof v === 'number' ? v : String(v == null ? '' : v).trim() === '' ? NaN : Number(String(v).replace(',', '.')); }
  function euros(n) {
    n = Math.round(num(n) * 100) / 100;
    if (isNaN(n)) return '';
    var p = Math.abs(n).toFixed(n % 1 ? 2 : 0).split('.');
    return (n < 0 ? '−' : '') + p[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (p[1] ? ',' + p[1] : '') + ' €';
  }
  /** Un descuento, con su «−» delante; a cero, «0 €» sin signo (T0852). */
  function menos(n) { n = num(n); return isNaN(n) ? '' : euros(-Math.abs(n)); }
  function si(v) { return v === true || v === 'true'; }
  function indice(filas, k) { var o = {}; (filas || []).forEach(function (f) { o[String(f[k || 'ID'])] = f; }); return o; }
  function norm(s) { return String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim(); }
  function digitos(s) { return String(s == null ? '' : s).replace(/\D/g, ''); }
  function nombreOrden(a, b) { return String(a).localeCompare(String(b), 'es'); }
  function plural(n, uno, varios) { return n + ' ' + (n === 1 ? uno : varios); }

  /** La temporada de un día: la que lo tiene entre sus fechas; entre dos, la siguiente; si no, la última. */
  function temporadaDe(temps, h) {
    var l = (temps || []).slice().sort(function (a, b) { return String(a.FECHA_INICIO).localeCompare(String(b.FECHA_INICIO)); });
    return l.filter(function (t) { return t.FECHA_INICIO <= h && (!t.FECHA_FIN || t.FECHA_FIN >= h); })[0] ||
      l.filter(function (t) { return t.FECHA_INICIO > h; })[0] || l[l.length - 1] || null;
  }
  function esBaja(e) { return /^Baja/.test(String(e && e.ESTADO || '')); }

  /* ---------- avisos ---------- */

  /** Los avisos que piden algo hoy: los activos y los pospuestos cuyo día ya ha llegado. */
  function activos(avisos, h, socio) {
    return (avisos || []).filter(function (a) {
      if (!socio && SOLO_SOCIO.indexOf(a.TIPO) >= 0) return false;
      return a.ESTADO !== 'Pospuesto' || (a.HASTA && a.HASTA <= (h || hoy()));
    });
  }
  function pospuestos(avisos, h) { return (avisos || []).filter(function (a) { return a.ESTADO === 'Pospuesto' && !(a.HASTA && a.HASTA <= (h || hoy())); }); }
  function avisosEquipo(avs, ie) { return (avs || []).filter(function (a) { return a.ID_INSCRIPCION_EQUIPO === ie; }); }
  function avisosJugadora(avs, j) {
    return (avs || []).filter(function (a) { return (j.ID_JUGADORA && a.ID_JUGADORA === j.ID_JUGADORA) || (j.ID && a.ID_INSCRIPCION_JUGADORA === j.ID); });
  }
  /** Los motivos para «Dar por bueno» de un tipo de aviso, con «Otro motivo» al final. */
  function motivos(tipo) { return (MOTIVOS[tipo] || ['Es correcto así', 'Ya está hablado']).concat([OTRO]); }
  /** El motivo que se guarda: el elegido y, si hay, la línea («Lo están arreglando ellas: traen a tres el lunes 14»). */
  function motivoTexto(elegido, linea) {
    elegido = String(elegido || '').trim(); linea = String(linea || '').trim();
    if (elegido === OTRO) return linea;
    return elegido && linea ? elegido + ': ' + linea : elegido || linea;
  }
  /** Las tres maneras de posponer: hasta su próximo partido (si lo hay), una semana o el día que se elija. */
  function opcionesPosponer(h, proximo) {
    var l = [];
    if (proximo && proximo > h) l.push({ valor: proximo, t: 'Hasta su próximo partido', d: diaCorto(proximo) });
    l.push({ valor: sumarDias(h, 7), t: 'Una semana', d: diaCorto(sumarDias(h, 7)) });
    l.push({ valor: '', t: 'Elegir el día', d: '' });
    return l;
  }
  /** La fecha de su próximo partido (desde mañana), o ''. */
  function proximoPartido(partidos, ie, h) {
    var l = (partidos || []).filter(function (p) {
      return (p.ID_INSCRIPCION_LOCAL === ie || p.ID_INSCRIPCION_VISITANTE === ie) && p.FECHA && p.FECHA > h && !/^(Jugado|Anulado|Suspendido)/.test(String(p.ESTADO || ''));
    }).map(function (p) { return p.FECHA; }).sort();
    return l[0] || '';
  }
  function partidosPorJugar(partidos, ie, h) {
    return (partidos || []).filter(function (p) { return (p.ID_INSCRIPCION_LOCAL === ie || p.ID_INSCRIPCION_VISITANTE === ie) && (!p.FECHA || p.FECHA >= h) && !/^(Jugado|Anulado)/.test(String(p.ESTADO || '')); }).length;
  }

  /**
   * T0905 · Los partidos de su calendario y los jugados, como los cuenta la base al darlo de baja (cobros.partidos_jugados):
   * cada partido de la liga una vez (su recuperación, con él), sin la fase final ni los libres; jugado si está jugado o
   * anulado, o si su hora ya pasó aunque falte el resultado. ahora: «AAAA-MM-DD HH:MM».
   */
  function jugadosBaja(partidos, ie, ahora) {
    var ps = partidos || [], cuando = function (p) { return String(p.FECHA || '').slice(0, 10) + ' ' + String(p.HORA || '').slice(0, 5); };
    var hecho = function (p) { return /^(Jugado|Anulado)$/.test(String(p.ESTADO || '')) || (p.ESTADO === 'Programado' && p.FECHA && cuando(p) <= ahora); };
    var suyos = ps.filter(function (p) { return (p.ID_INSCRIPCION_LOCAL === ie || p.ID_INSCRIPCION_VISITANTE === ie) && !p.ID_PARTIDO_ORIGEN && !p.FASE && p.ESTADO !== 'Libre'; });
    var jugados = suyos.filter(function (p) { return hecho(p) || ps.some(function (r) { return r.ID_PARTIDO_ORIGEN === p.ID && hecho(r); }); }).length;
    return { jugados: jugados, partidos: suyos.length };
  }
  /**
   * T0905 · Lo que se le cobraría con cada opción (como cobros.estado): e, su fila de COBROS_EQUIPOS. La inscripción (con su
   * descuento; la señal, dentro), lo jugado = eso × jugados ÷ partidos y, si ya pagaron más, lo pagado. { pagado, todo, jugado,
   * lo: lo que se cobra de la inscripción con «Lo jugado», perdona, faltaTodo, faltaJugado, camisetas: lo que falta de ellas }.
   */
  function cuentaBaja(e, jugados, partidos) {
    var n = function (v) { return num(v) || 0; }, r2 = function (x) { return Math.round(x * 100) / 100; };
    var todo = Math.max(n(e.INSCRIPCION) - n(e.DESCUENTO), n(e.SENAL)), pagado = n(e.SENAL_PAGADA) + n(e.INSCRIPCION_PAGADA);
    var jugado = partidos > 0 ? r2(todo * jugados / partidos) : todo, lo = Math.min(todo, Math.max(jugado, pagado));
    var cam = Math.max(0, n(e.CAMISETAS) - n(e.CAMISETAS_PAGADAS));
    return { pagado: r2(pagado), todo: r2(todo), jugado: jugado, lo: r2(lo), perdona: r2(todo - lo), camisetas: r2(cam),
      faltaTodo: r2(Math.max(0, todo - pagado) + cam), faltaJugado: r2(Math.max(0, lo - pagado) + cam) };
  }

  /**
   * T1056 · Lo que pasaría al decir «Devolver» con un equipo de baja, como cobros.estado: lo que hay por devolver (dif) se
   * descuenta primero de lo que debe y solo se devuelve lo que sobre. { descuenta, devuelve, queda: lo que seguirá debiendo }.
   */
  function compensa(e, dif) {
    var n = function (v) { return num(v) || 0; }, r2 = function (x) { return Math.round(x * 100) / 100; };
    var debe = Math.max(0, n(e.SENAL) - n(e.SENAL_PAGADA)) + Math.max(0, n(e.RESTO) - n(e.INSCRIPCION_PAGADA)) +
      Math.max(0, n(e.CAMISETAS) - n(e.CAMISETAS_PAGADAS)) - n(e.COMPENSADO);
    var d = r2(Math.min(dif, Math.max(0, debe)));
    return { descuenta: d, devuelve: r2(dif - d), queda: r2(Math.max(0, debe - d)) };
  }

  /* ---------- cobros (T0821) ---------- */

  /** Lo que pide algo ya (lo vencido, lo de más, lo que hay que devolver, las sanciones), lo que vence pronto (en dos semanas) o más adelante. */
  function grupoCobro(p, h) {
    if (/^(de_mas|devolver|sancion)$/.test(p.TIPO) || (p.VENCE && p.VENCE < h)) return 'piden';
    return p.VENCE && diasEntre(h, p.VENCE) <= DIAS_PRONTO ? 'pronto' : 'luego';
  }
  /** Cuándo, en palabras: «Hace 3 días», «Vence hoy», «En 4 días», «31/01» (lo de más y las sanciones, desde cuándo). */
  function cuandoCobro(p, h) {
    var d = p.VENCE ? diasEntre(h, p.VENCE) : null;
    if (d === null) return '';
    var desde = /^(de_mas|devolver|sancion)$/.test(p.TIPO);
    if (d === 0) return desde ? 'Hoy' : 'Vence hoy';
    if (d < 0) return d === -1 ? (desde ? 'Ayer' : 'Venció ayer') : (desde ? 'Hace ' : 'Venció hace ') + (-d) + ' días';
    return d === 1 ? 'Mañana' : d <= DIAS_PRONTO ? 'En ' + d + ' días' : fecha(p.VENCE, true);
  }
  function casaCobro(p, q) { q = norm(q); return !q || norm(p.EQUIPO).indexOf(q) >= 0 || norm(p.DONDE).indexOf(q) >= 0; }
  /** Lo de Cobros en tres grupos (Piden algo, Vence pronto, Más adelante), con el filtro de qué enseñar y el buscador. */
  function gruposCobros(pend, h, que, q) {
    var l = (pend || []).filter(function (p) {
      if (!casaCobro(p, q)) return false;
      if (que === 'senal') return p.TIPO === 'senal';
      if (que === 'inscripcion') return p.TIPO === 'resto';
      if (que === 'camisetas') return p.TIPO === 'camisetas';
      if (que === 'devolver') return p.TIPO === 'devolver' || p.TIPO === 'de_mas';
      if (que === 'sanciones') return p.TIPO === 'sancion';
      return true;
    }).sort(function (a, b) { return String(a.VENCE || '').localeCompare(String(b.VENCE || '')) || nombreOrden(a.EQUIPO, b.EQUIPO); });
    if (que === 'piden') l = l.filter(function (p) { return grupoCobro(p, h) === 'piden'; });
    return [['piden', 'Piden algo'], ['pronto', 'Vence pronto'], ['luego', 'Más adelante']].map(function (g) {
      return { clave: g[0], titulo: g[1], filas: l.filter(function (p) { return grupoCobro(p, h) === g[0]; }) };
    }).filter(function (g) { return g.filas.length; });
  }
  /** Las cifras de arriba: por cobrar (señal, inscripción y camisetas; no las sanciones, que cobra el gestor), de cuántos equipos, por devolver y lo que hay en cajas de gestores. */
  function resumenCobros(pend, saldos) {
    var cobrar = (pend || []).filter(function (p) { return /^(senal|resto|camisetas)$/.test(p.TIPO); });
    var eqs = {}; cobrar.forEach(function (p) { eqs[p.ID_INSCRIPCION_EQUIPO] = 1; });
    var suma = function (l) { return Math.round(l.reduce(function (t, p) { return t + (num(p.IMPORTE) || 0); }, 0) * 100) / 100; };
    var cajas = (saldos || []).filter(function (c) { return c.ID_STAFF && num(c.SALDO) > 0; });
    return { porCobrar: suma(cobrar), equipos: Object.keys(eqs).length,
      porDevolver: suma((pend || []).filter(function (p) { return p.TIPO === 'devolver'; })),
      deMas: suma((pend || []).filter(function (p) { return p.TIPO === 'de_mas'; })),
      enCajas: Math.round(cajas.reduce(function (t, c) { return t + num(c.SALDO); }, 0) * 100) / 100, cajas: cajas.length };
  }
  var ORDEN_PARA = { 'Lo que toque': ['senal', 'resto', 'camisetas'], 'Señal': ['senal'], 'Inscripción': ['senal', 'resto'], 'Camisetas': ['camisetas'] };
  var NOMBRE_PARTE = { senal: 'Señal', resto: 'Resto de la inscripción', camisetas: 'Camisetas' };
  /**
   * Lo que cubriría un cobro, como lo reparte la base (cobros.repartir): de lo más antiguo a lo más nuevo, lo que dice «para»
   * primero; lo que sobra, de más. pend: lo que debe el equipo (COBROS_PENDIENTES). Devuelve { partes: [{ tipo, que, importe }],
   * sobra, queda } (queda: lo que seguirá debiendo, sin sanciones).
   */
  function cubre(pend, importe, para) {
    importe = Math.round((num(importe) || 0) * 100) / 100;
    var debe = {}; (pend || []).forEach(function (p) { if (NOMBRE_PARTE[p.TIPO]) debe[p.TIPO] = { importe: num(p.IMPORTE) || 0, que: p.QUE }; });
    var queda = importe, partes = [];
    (ORDEN_PARA[para] || ORDEN_PARA['Lo que toque']).forEach(function (t) {
      var x = debe[t] ? Math.min(queda, debe[t].importe) : 0;
      if (x > 0) { partes.push({ tipo: t, que: t === 'camisetas' ? debe[t].que : t === 'resto' ? debe[t].que : NOMBRE_PARTE[t], importe: Math.round(x * 100) / 100 }); debe[t].importe -= x; queda -= x; }
    });
    var resto = Object.keys(debe).reduce(function (t, k) { return t + debe[k].importe; }, 0);
    return { partes: partes, sobra: Math.round(queda * 100) / 100, queda: Math.round(resto * 100) / 100 };
  }
  /**
   * T1172 · El banco que se usa: el que más sale en los últimos ULTIMOS_COBROS cobros que entraron en un banco (a igualdad, el del
   * más reciente). Sin cobros, el primero que se dio de alta, como en la base. cobros: filas de COBROS_LISTA, de cualquier temporada.
   */
  var ULTIMOS_COBROS = 10;
  function bancoHabitual(cuentas, cobros) {
    var bancos = (cuentas || []).filter(function (c) { return c.TIPO === 'Banco'; }).sort(function (a, b) { return a.ID < b.ID ? -1 : a.ID > b.ID ? 1 : 0; });
    var veces = {}, mejor = bancos[0];
    (cobros || []).filter(function (c) { return c.TIPO === 'Cobro' && !c.ANULADO && bancos.some(function (b) { return b.ID === c.ID_CUENTA; }); })
      .sort(function (a, b) { return String(a.FECHA) < String(b.FECHA) ? 1 : String(a.FECHA) > String(b.FECHA) ? -1 : 0; }).slice(0, ULTIMOS_COBROS)
      .forEach(function (c, i) { var v = veces[c.ID_CUENTA] = veces[c.ID_CUENTA] || { n: 0, orden: i }; v.n++; });
    bancos.forEach(function (b) {
      var v = veces[b.ID], m = veces[mejor.ID];
      if (v && (!m || v.n > m.n || (v.n === m.n && v.orden < m.orden))) mejor = b;
    });
    return mejor;
  }
  /** La cuenta en la que entra un cobro si no se elige: en efectivo, la caja de Konamigas (la que no es de nadie); si no, el banco que se usa. */
  function cuentaDe(forma, cuentas, cobros) {
    var l = cuentas || [];
    var caja = l.filter(function (c) { return c.TIPO === 'Caja' && !c.ID_STAFF; })[0], banco = bancoHabitual(l, cobros);
    return ((forma === 'Efectivo' ? caja : banco) || banco || caja || l[0] || {}).ID || '';
  }
  var PARTE_TXT = { 'Señal': 'Señal', 'Inscripción': 'Inscripción', 'Redondeo': 'Inscripción', 'Camisetas': 'Camisetas', 'Redondeo camisetas': 'Camisetas', 'De más': 'De más', 'Devolución': 'Devolución' };
  /** Un cobro en palabras: { titulo: «Señal e inscripción», detalle: «100 € el 26/01, Bizum al Banco principal» }. */
  function cobroTxt(c) {
    var ps = c.PARTES || [];
    if (typeof ps === 'string') { try { ps = JSON.parse(ps); } catch (e) { ps = []; } }
    var nombres = []; ps.forEach(function (x) { var n = PARTE_TXT[x.parte] || x.parte; if (nombres.indexOf(n) < 0) nombres.push(n); });
    var titulo = c.TIPO === 'Devolución' ? 'Devolución' : nombres.length ? nombres.map(function (n, i) { return i ? n.toLowerCase() : n; }).join(', ').replace(/, ([^,]*)$/, function (x, n) { return (/^h?i/i.test(n) ? ' e ' : ' y ') + n; }) : 'Cobro';
    if (c.PARA === 'Señal' && nombres.length === 1 && nombres[0] === 'De más') titulo = 'Señal (repetida)';
    var facturas = ps.map(function (x) { return x.factura; }).filter(Boolean).filter(function (f, i, a) { return a.indexOf(f) === i; });
    return { titulo: titulo, detalle: euros(Math.abs(num(c.IMPORTE))) + ' el ' + fecha(c.FECHA, true) + ', ' + (c.FORMA ? (c.FORMA === 'Bizum' ? c.FORMA : c.FORMA.toLowerCase()) + ' a ' : 'de ') + (c.CUENTA || 'la cuenta') +
      (facturas.length ? '. Factura ' + facturas.join(', ') : ''), anulado: !!c.ANULADO };
  }

  /* ---------- equipos ---------- */

  /* ---------- descuentos (T0299) ---------- */

  function tipoIva(t) { var m = /(\d+(?:[.,]\d+)?)/.exec(String(t || '')); return m ? Number(m[1].replace(',', '.')) / 100 : 0; }
  function cent(n) { return Math.round(n * 100) / 100; }
  /**
   * Lo que pasaría con un descuento nuevo de imp € sin IVA, como lo cuenta la base (cobros.debido): e, su fila de
   * COBROS_EQUIPOS; ya, lo que suman sin IVA los que tiene. { conIva: lo que baja la inscripción, cabe: lo que aún se puede
   * descontar sin IVA, pasa: si se pasa, debe: lo que deberá, sobra: lo que ya pagó y saldrá de más }.
   */
  function trasDescuento(e, ya, imp) {
    var insc = num(e.INSCRIPCION) || 0, senal = num(e.SENAL) || 0, pagada = num(e.INSCRIPCION_PAGADA) || 0, iva = tipoIva(e.TIPO_IVA);
    var cabe = Math.max(0, cent(cent(insc / (1 + iva)) - (ya || 0)));
    var desc = Math.min(insc, cent(((ya || 0) + (imp || 0)) * (1 + iva)));
    var resto = Math.max(0, cent(insc - desc - senal)), antes = num(e.RESTO) || 0;
    var debe = Math.max(0, cent((num(e.DEBE) || 0) - Math.max(0, antes - pagada) + Math.max(0, resto - pagada)));
    return { conIva: Math.max(0, cent(desc - (num(e.DESCUENTO) || 0))), cabe: cabe, pasa: (imp || 0) > cabe, debe: debe,
      sobra: cent(Math.max(0, pagada - resto) - Math.max(0, pagada - antes)) };
  }

  function nJug(e) { var n = num(e.JUGADORAS); return isNaN(n) ? 0 : n; }
  function faltan(e) { var m = num(e.MINIMO); return isNaN(m) || esBaja(e) ? 0 : Math.max(0, m - nJug(e)); }
  /** «15», «7 (faltan 3)», «—» si es de baja. Lo que falta, solo si la base avisa (pocas: cerca de empezar). */
  function jugadorasTxt(e, avisa) { if (esBaja(e)) return '—'; var f = avisa === false ? 0 : faltan(e); return nJug(e) + (f ? ' (falta' + (f > 1 ? 'n ' : ' ') + f + ')' : ''); }
  /** «Debe 15 €» o «Al día». */
  function debeTxt(e) { return num(e.DEBE) > 0 ? 'Debe ' + euros(e.DEBE) : 'Al día'; }
  /** ¿Pide algo? Un aviso activo o algo que debe. */
  /** Por qué pide algo un equipo, en la fila del ordenador, si no lo dicen ya sus columnas (faltan jugadoras, lo que debe):
   *  «Sin capitana», «Sin capitana y 1 más», o ''. */
  function motivoEquipo(e, avs) {
    var l = avisosEquipo(avs, e.ID).filter(function (a) { return a.TIPO !== 'pocas'; });
    if (!l.length) return '';
    return l[0].TITULO + (l.length > 1 ? ' y ' + (l.length - 1) + ' más' : '');
  }
  /** Los datos de un aviso (DATOS), que pueden llegar como texto. */
  function datosAviso(a) {
    var d = (a && a.DATOS) || {};
    if (typeof d === 'string') { try { d = JSON.parse(d); } catch (e) { d = {}; } }
    return d || {};
  }
  /** T0295 · Lo que se debe de otro año, como lo pide cubre(): una línea por parte («Inscripción de 25-26», con la señal dentro). */
  function pendAntes(d) {
    return [['senal', 'Señal de '], ['resto', num(d.senal) > 0 ? 'Resto de la inscripción de ' : 'Inscripción de '], ['camisetas', 'Camisetas de ']]
      .filter(function (x) { return num(d[x[0]]) > 0; })
      .map(function (x) { return { TIPO: x[0], QUE: x[1] + d.cual, IMPORTE: num(d[x[0]]) }; });
  }
  /** «Este año, al día» si el equipo no debe nada de ahora pero sí de otro año (T0295): «Al día» a secas lo contradiría. */
  function alDiaTxt(e, avs) { return avisosEquipo(avs, e.ID).some(function (a) { return a.TIPO === 'deuda_anterior'; }) ? 'Este año, al día' : 'Al día'; }
  var CAMPOS_REVISION = { NOMBRE: 'Nombre', APELLIDO_1: 'Primer apellido', APELLIDO_2: 'Segundo apellido', FECHA_NACIMIENTO: 'Nacimiento',
    TIPO_DOCUMENTO: 'Tipo de documento', NUM_DOCUMENTO: 'Documento', TELEFONO: 'Teléfono', EMAIL: 'Correo', INSTAGRAM: 'Instagram', IDIOMA: 'Idioma' };
  /** El detalle de una revisión, con los nombres de las columnas que trae la inscripción («INSTAGRAM:») en palabras. */
  function detalleRevision(t) {
    return String(t || '').replace(/\b([A-Z][A-Z0-9_]{2,})(?=:)/g, function (k) {
      return CAMPOS_REVISION[k] || k.charAt(0) + k.slice(1).toLowerCase().replace(/_/g, ' ');
    });
  }
  /** ¿Pide algo? Un aviso activo o algo que debe y ya ha vencido (T0821: lo que aún tiene tiempo para pagar, no). */
  function pideEquipo(e, avs) { return num(e.VENCIDO === undefined ? e.DEBE : e.VENCIDO) > 0 || avisosEquipo(avs, e.ID).length > 0; }
  /** Lo que se dice de un equipo en la línea del móvil: «Miércoles, nivel 2. 15 jugadoras», «De baja. Martes, nivel 1». */
  function lineaEquipo(e) {
    var liga = e.LIGA || (e.ID_LIGA ? '' : 'Sin liga');
    if (esBaja(e)) return 'De baja' + (liga ? '. ' + liga : '');
    return liga + (liga ? '. ' : '') + plural(nJug(e), 'jugadora', 'jugadoras');
  }
  /** Lo que se busca: nombre, capitana, teléfono (cifras) o el nombre de una de sus jugadoras. */
  function casaEquipo(e, q, nombresJug) {
    if (!q) return true;
    var n = norm(q), d = digitos(q);
    if (norm(e.NOMBRE).indexOf(n) >= 0 || norm(e.CAPITANA).indexOf(n) >= 0) return true;
    if (d.length >= 3 && digitos(e.CAPITANA_TELEFONO).indexOf(d) >= 0) return true;
    return (nombresJug || []).some(function (x) { return norm(x).indexOf(n) >= 0; });
  }
  /** Los equipos que dejan pasar los filtros. F: { que, liga, sinGrupo, sinXporty }. */
  function filtrarEquipos(equipos, F, q, nombresPorEquipo) {
    F = F || {};
    return (equipos || []).filter(function (e) {
      var baja = esBaja(e);
      if (F.que === 'baja' ? !baja : baja) return false;
      if (F.que === 'sinliga' && e.ID_LIGA) return false;
      if (F.que === 'buscan' && !si(e.BUSCA_JUGADORAS)) return false;
      if (F.liga && e.ID_LIGA !== F.liga) return false;
      if (F.sinGrupo && si(e.GRUPO_CREADO)) return false;
      if (F.sinXporty && si(e.EN_XPORTY)) return false;
      return casaEquipo(e, q, nombresPorEquipo && nombresPorEquipo[e.ID]);
    });
  }
  function ordenLiga(a, b) {
    var da = DIAS.indexOf(a.DIA), db = DIAS.indexOf(b.DIA);
    return (da < 0 ? 9 : da) - (db < 0 ? 9 : db) || (num(a.NIVEL) || 9) - (num(b.NIVEL) || 9) || nombreOrden(a.NOMBRE, b.NOMBRE);
  }
  /** Los equipos en sus grupos: «Piden algo» arriba y «Al día» abajo (de baja, solo «De baja»). */
  function gruposEquipos(lista, avs, F) {
    var l = (lista || []).slice().sort(ordenLiga);
    if (F && F.que === 'baja') return l.length ? [{ titulo: 'De baja', filas: l }] : [];
    var piden = l.filter(function (e) { return pideEquipo(e, avs); }), resto = l.filter(function (e) { return !pideEquipo(e, avs); });
    if (F && F.que === 'piden') resto = [];
    return [{ titulo: 'Piden algo', filas: piden }, { titulo: 'Al día', filas: resto }].filter(function (g) { return g.filas.length; });
  }
  /** Las ligas para elegir, por día, con cuántos equipos tienen y lo que se ha escrito para buscar. */
  function ligasPorDia(ligas, equipos, q) {
    var n = {}, qq = norm(q);
    (equipos || []).forEach(function (e) { if (!esBaja(e) && e.ID_LIGA) n[e.ID_LIGA] = (n[e.ID_LIGA] || 0) + 1; });
    var l = (ligas || []).filter(function (x) { return !qq || norm([x.NOMBRE, x.DIA].join(' ')).indexOf(qq) >= 0; }).slice().sort(ordenLiga);
    var grupos = [];
    l.forEach(function (x) {
      var g = grupos.filter(function (y) { return y.dia === (x.DIA || 'Sin día'); })[0];
      if (!g) grupos.push(g = { dia: x.DIA || 'Sin día', ligas: [] });
      g.ligas.push({ id: x.ID, nombre: x.NOMBRE, n: n[x.ID] || 0 });
    });
    return grupos;
  }
  /** Las ligas de la temporada (de LIGAS_RESUMEN_EQUIPOS) con su día y nivel, en el orden de la semana. */
  function ligasTemporada(resumen) { return (resumen || []).slice().sort(ordenLiga); }

  /* ---------- jugadoras ---------- */

  function edad(nac, h) {
    var a = deIso(nac), b = deIso(h || hoy());
    if (!a || !b) return null;
    var e = b.getFullYear() - a.getFullYear();
    if (b.getMonth() < a.getMonth() || (b.getMonth() === a.getMonth() && b.getDate() < a.getDate())) e--;
    return e;
  }
  /** El documento tapado hasta tocarlo: «4••••••2L». */
  function tapar(doc) { var s = String(doc || ''); return s.length <= 3 ? s : s.charAt(0) + new Array(s.length - 2).join('•') + s.slice(-2); }
  /** «+34612345678» → «612 345 678»; otro país, con su prefijo. */
  function telefono(t) {
    var s = String(t || '').replace(/\s+/g, ''), d = digitos(s);
    if (!d) return '';
    if (/^(\+|00)?34\d{9}$/.test(s)) d = d.slice(-9);
    else if (/^[6789]\d{8}$/.test(d) && s.charAt(0) !== '+') { /* ya está en nacional */ }
    else return (s.charAt(0) === '+' ? '+' : '') + d;
    return d.slice(0, 3) + ' ' + d.slice(3, 6) + ' ' + d.slice(6);
  }
  /** Los prefijos del desplegable del teléfono, los mismos que en la inscripción (web/konamigas/inscribir/inscripciones.js). */
  var PREFIJOS = [['34', 'España +34'], ['33', 'France +33'], ['351', 'Portugal +351'], ['39', 'Italia +39'], ['49', 'Deutschland +49'], ['44', 'UK +44'],
    ['31', 'Nederland +31'], ['32', 'Belgique +32'], ['353', 'Ireland +353'], ['41', 'Schweiz +41'], ['1', 'USA / Canada +1'], ['52', 'México +52'], ['54', 'Argentina +54'],
    ['57', 'Colombia +57'], ['56', 'Chile +56'], ['58', 'Venezuela +58'], ['55', 'Brasil +55']];
  /**
   * T0982 · Un teléfono guardado, para el formulario: [prefijo, número]. «+34612345678» → ['34', '612345678']; «+5492214817696»
   * → ['54', '92214817696']; uno de un país que no está en la lista → ['', '+51953769723'] («Otro», con su +); vacío o sin
   * prefijo (de antes, de España) → ['34', …].
   */
  function partirTelefono(t) {
    var s = String(t || '').replace(/[\s().-]/g, '');
    if (!/^(\+|00)/.test(s)) return ['34', s];
    var d = s.replace(/^\+|^00/, '').replace(/\D/g, '');
    var p = PREFIJOS.map(function (x) { return x[0]; }).filter(function (x) { return d.indexOf(x) === 0; }).sort(function (a, b) { return b.length - a.length; })[0];
    return p ? [p, d.slice(p.length)] : ['', '+' + d];
  }
  /** El enlace de WhatsApp a ese teléfono con el mensaje escrito. */
  function whatsapp(t, msg) {
    var d = digitos(t);
    if (!d) return '';
    if (/^00/.test(String(t).replace(/\s/g, ''))) d = d.slice(2);
    else if (d.length === 9 && /^[6789]/.test(d)) d = '34' + d;
    return 'https://wa.me/' + d + (msg ? '?text=' + encodeURIComponent(msg) : '');
  }
  function casaJugadora(j, q) {
    if (!q) return true;
    var n = norm(q), d = digitos(q);
    if (norm(j.NOMBRE).indexOf(n) >= 0 || norm(j.EMAIL).indexOf(n) >= 0) return true;
    if (norm(j.NUM_DOCUMENTO).replace(/[\s-]/g, '') === n.replace(/[\s-]/g, '') && n.length >= 5) return true;
    if (/^\d{1,2}$/.test(String(q).trim())) return String(j.DORSAL) === String(q).trim();
    return d.length >= 3 && digitos(j.TELEFONO).indexOf(d) >= 0;
  }
  function pideJugadora(j, avs) { return avisosJugadora(avs, j).length > 0; }
  /** Las jugadoras que dejan pasar los filtros. F: { que, equipo }. */
  function filtrarJugadoras(filas, F, q) {
    F = F || {};
    return (filas || []).filter(function (j) {
      if (String(j.ESTADO || '') === 'Baja' && F.que !== 'todas') return false;
      if (F.equipo && j.ID_INSCRIPCION_EQUIPO !== F.equipo) return false;
      if (F.que === 'sinXporty' && (si(j.EN_XPORTY) || si(j.BUSCA_EQUIPO))) return false;
      if (F.que === 'sinContactos' && si(j.EN_CONTACTOS_GOOGLE)) return false;
      if (F.que === 'personalizada' && !si(j.PERSONALIZADA)) return false;
      if (F.que === 'sinDatos' && !sinDatos(j)) return false;
      return casaJugadora(j, q);
    });
  }
  /** Las jugadoras en sus grupos: «Piden algo» arriba y, abajo, las del filtro («Sin guardar en Contactos») o «Todas». */
  function gruposJugadoras(lista, avs, F) {
    var l = (lista || []).slice().sort(function (a, b) { return nombreOrden(a.NOMBRE, b.NOMBRE); });
    var piden = l.filter(function (j) { return pideJugadora(j, avs); }), resto = l.filter(function (j) { return !pideJugadora(j, avs); });
    if (F && F.que === 'piden') resto = [];
    var t = (QUE_J.filter(function (x) { return F && x[0] === F.que && x[0] !== 'piden'; })[0] || [0, 'Todas'])[1];
    return [{ titulo: 'Piden algo', filas: piden }, { titulo: t, filas: resto }].filter(function (g) { return g.filas.length; });
  }
  /**
   * Lo que aceptó, en palabras: [{ t, si, d, no }]. Con menos de 18, su tutor. Las tres casillas de la inscripción van en una
   * línea si todas dicen lo mismo (aceptadas, o aún sin rellenar su formulario); si falta alguna, cada una en la suya y la
   * que falta, marcada (no: true). T0985 (Javi): quien no acepta el tratamiento de datos juega igual, pero sus datos no se
   * usan para nada más.
   */
  function acepto(j, h) {
    var n = si(j.ACEPTA_NORMAS), da = si(j.ACEPTA_DATOS), r = si(j.ACEPTA_RESPONSABILIDAD), l = [];
    if (n === da && da === r) l.push({ t: 'Normas, datos y responsabilidad', si: n });
    else {
      if (n === r) l.push(n ? { t: 'Normas y responsabilidad', si: true } : { t: 'No aceptó las normas ni la responsabilidad', si: false, no: true });
      else {
        l.push(n ? { t: 'Normas', si: true } : { t: 'No aceptó las normas', si: false, no: true });
        l.push(r ? { t: 'Responsabilidad', si: true } : { t: 'No aceptó la responsabilidad', si: false, no: true });
      }
      l.push(da ? { t: 'Tratamiento de datos', si: true } : { t: 'No aceptó el tratamiento de datos', si: false, no: true, d: 'Solo para la competición: ni envíos ni sponsors' });
    }
    var pub = publicable(j, h), e = edad(j.FECHA_NACIMIENTO, h), menor = e != null && e < 18;
    // Si ella lo aceptó y no se publica, es por su tutor: se dice por qué (falta su firma o no deja fotos).
    var porTutor = si(j.ACEPTA_DERECHOS_IMAGEN) && menor ? (si(j.TUTOR_AUTORIZA) ? 'Su tutor no deja publicarlas' : 'Hasta que firme su tutor') : 'Sus fotos no se publican';
    l.push({ t: 'Derecho de imagen', si: si(j.ACEPTA_DERECHOS_IMAGEN), d: pub ? '' : porTutor });
    if (menor) l.push({ t: 'Autorización de su tutor', si: si(j.TUTOR_AUTORIZA), d: si(j.TUTOR_AUTORIZA) ? (si(j.TUTOR_FOTOS) ? '' : 'Sin fotos') : 'Falta la firma' });
    return l;
  }
  /** ¿Se pueden publicar sus fotos? Lo que diga la base; si no lo dice, su derecho de imagen y, si es menor, el de su tutor. */
  function publicable(j, h) {
    if (j.PUBLICABLE !== undefined && j.PUBLICABLE !== null && j.PUBLICABLE !== '') return si(j.PUBLICABLE);
    var e = edad(j.FECHA_NACIMIENTO, h);
    return si(j.ACEPTA_DERECHOS_IMAGEN) && (e == null || e >= 18 || si(j.TUTOR_FOTOS));
  }
  /** «4 temporadas, desde 2023»; «La primera». */
  function veterania(n, h) {
    n = num(n);
    if (isNaN(n) || n <= 0) return '';
    if (n === 1) return 'La primera';
    var a = deIso(h || hoy()).getFullYear() - n + 1;
    return n + ' temporadas, desde ' + a;
  }
  /** «Hace un rato», «Hoy 18:40», «Ayer 18:40», «02/11 18:40». */
  function cuando(ts, h) {
    var m = /^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2})/.exec(String(ts || ''));
    if (!m) return '';
    var n = diasEntre(m[1], h || hoy());
    return (n === 0 ? 'Hoy' : n === 1 ? 'Ayer' : fecha(m[1], true)) + ' ' + m[2];
  }
  /** Lo que cambió en una línea del historial: «Cambio: liga y color». */
  function cambioTxt(r) {
    var ks = Object.keys(r.despues || r.antes || {}).filter(function (k) { return k !== 'log' && k !== 'id'; });
    var nombre = function (k) { return k.replace(/^id_/, '').replace(/_/g, ' '); };
    var que = ks.slice(0, 4).map(nombre);
    var t = que.length > 1 ? que.slice(0, -1).join(', ') + ' y ' + que[que.length - 1] : que[0] || '';
    return (r.que || 'Cambio') + (t && r.que === 'Cambio' ? ': ' + t + (ks.length > 4 ? ' y más' : '') : '');
  }
  /** Para colocar a una jugadora: primero los equipos que buscan y juegan el día que puede, después los demás. */
  function equiposParaColocar(equipos, b) {
    var dias = norm(b && b.DISPONIBILIDAD), interes = String(b && b.EQUIPOS_INTERES || '');
    return (equipos || []).filter(function (e) { return !esBaja(e); }).map(function (e) {
      var p = (interes.indexOf(e.ID) >= 0 ? 4 : 0) + (si(e.BUSCA_JUGADORAS) ? 2 : 0) + (e.DIA && dias.indexOf(norm(e.DIA)) >= 0 ? 1 : 0);
      return { e: e, p: p };
    }).sort(function (a, b2) { return b2.p - a.p || ordenLiga(a.e, b2.e); }).map(function (x) { return x.e; });
  }
  /** Las fotos de una jugadora o de un equipo. */
  function fotosDe(fotos, o) {
    return (fotos || []).filter(function (f) { return f.ESTADO !== 'Sin vincular' && (o.jugadora ? f.ID_JUGADORA === o.jugadora : f.ID_INSCRIPCION_EQUIPO === o.equipo && !f.ID_JUGADORA); });
  }
  /** Para una foto sin vincular: las jugadoras que casan con lo escrito, primero las sugeridas por el nombre del archivo. */
  function candidatasFoto(foto, jugadoras, q) {
    // SUGERIDAS: lo que casa con el nombre del archivo, { jugadoras: [{ id, ie }], parecidas: [...], equipos: [{ ie }] } (o una lista de ids).
    var sug = foto.SUGERIDAS;
    try { if (typeof sug === 'string') sug = JSON.parse(sug || '[]'); } catch (e) { sug = []; }
    if (sug && !Array.isArray(sug)) sug = [].concat(sug.jugadoras || [], sug.parecidas || [], (sug.equipos || []).map(function (x) { return { id: x.ie }; }));
    sug = (sug || []).map(function (x) { return typeof x === 'string' ? x : x && (x.id || x.ID); }).filter(Boolean);
    var vistas = {};
    var l = (jugadoras || []).filter(function (j) {
      if (si(j.BUSCA_EQUIPO) || !j.ID_JUGADORA || vistas[j.ID_JUGADORA]) return false;
      var ok = q ? casaJugadora(j, q) || norm(j.EQUIPO).indexOf(norm(q)) >= 0 : sug.indexOf(j.ID_JUGADORA) >= 0 || sug.indexOf(j.ID_INSCRIPCION_EQUIPO) >= 0;
      if (ok) vistas[j.ID_JUGADORA] = 1;
      return ok;
    });
    return l.sort(function (a, b) { return (sug.indexOf(b.ID_JUGADORA) >= 0) - (sug.indexOf(a.ID_JUGADORA) >= 0) || nombreOrden(a.NOMBRE, b.NOMBRE); }).slice(0, 8);
  }
  /** Lo que se dice al acabar de subir: «3 fotos vinculadas; 2 sin vincular». */
  function subidasTxt(r) {
    var v = num(r && r.vinculadas) || 0, sv = r && r.sin_vincular, s = Array.isArray(sv) ? sv.length : num(sv) || 0;
    if (!v && !s) return 'No se ha subido ninguna foto';
    return [v ? plural(v, 'foto vinculada', 'fotos vinculadas') : '', s ? plural(s, 'sin vincular', 'sin vincular') : ''].filter(String).join('; ');
  }
  /** Ruta de una foto en el cubo: «<temporada>/<hora>-<nombre limpio>». */
  function rutaFoto(temp, nombre, ahora) {
    var limpio = norm(nombre).replace(/[^a-z0-9._-]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '') || 'foto.jpg';
    return (temp || 'sin-temporada') + '/' + (ahora || Date.now()) + '-' + limpio;
  }
  function limpio(e) {
    // T1006: lo técnico no se enseña (UN.fallo, en el núcleo); lo que es para ella, sin su prefijo.
    var s = typeof window !== 'undefined' && window.UN && typeof window.UN.fallo === 'function' ? window.UN.fallo(e) : String((e && e.message) || e || '').replace(/^\w+:\s*/, '');
    var m = /^([A-Z_]+(?: o [A-Z_]+)?(?:, [A-Z_]+)*(?: y [A-Z_]+)?):\s*(.*)$/.exec(s);
    if (m) s = /^(es obligatoria|no es|«)/.test(m[2]) ? m[1].toLowerCase().replace(/^id_/, '').replace(/_/g, ' ') + ': ' + m[2] : m[2];
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  /* ---------- T0830 · cambiar de liga ---------- */

  /** «Lunes: Oro» → «Oro»; sin dos puntos, tal cual. */
  function ligaCorta(n) { var m = /:\s*(.+)$/.exec(String(n || '')); return m ? m[1] : String(n || ''); }
  function puestoTxt(c, n) {
    var ord = ['', 'Primera', 'Segunda', 'Tercera', 'Cuarta', 'Quinta', 'Sexta', 'Séptima', 'Octava', 'Novena', 'Décima'];
    var p = Number(c.puesto), pts = plural(Number(c.pts) || 0, 'punto', 'puntos');
    return (p === n ? 'Última' : ord[p] || p + 'ª') + ': ' + pts + ' en ' + plural(Number(c.pj) || 0, 'partido', 'partidos');
  }
  /** Lo de dentro de la ventana: la liga, con quién (si es par) y qué va a pasar (v: lo que dice la base; null si aún no). */
  function cambioHtml(b, liga, v, tx) {
    if (!b) return window.UN.esqueleto('bloques', [52, 52, 52]);
    var html = '';
    if (b.cambio) {
      html += '<div class="aj5-toca"><span><b>Viene de ' + tx(b.cambio.de) + '</b>Desde el ' + tx(b.cambio.desde) + (b.cambio.por ? ', por ' + tx(b.cambio.por) : '') +
        '. Lo jugado allí no cuenta.' + (b.cambio.deshacer ? ' Se puede deshacer hasta ese partido.' : '') + '</span>' +
        (b.cambio.deshacer ? '<div class="n-botones eq5-arreglo"><button type="button" class="u-btn" data-cl-deshacer>Deshacer el cambio</button></div>' : '') + '</div>';
    }
    var ligas = b.ligas || [];
    if (!ligas.length) return html + '<p class="aj5-nota">No hay otra liga de su competición con jornadas por jugar.</p>';
    html += '<label class="u-campo"><span class="u-etiqueta">Liga nueva</span><select id="cl-liga"><option value="">Elige la liga</option>' + ligas.map(function (l) {
      return '<option value="' + tx(l.id) + '"' + (l.id === liga ? ' selected' : '') + '>' + tx(l.nombre) + ' (' + plural(l.equipos, 'equipo', 'equipos') + ')</option>';
    }).join('') + '</select><small class="aj5-ayuda">Las ligas en juego de su competición. Las de su día, primero.</small></label>';
    if (!v) return html + '<div id="cl-pasa"></div>';
    if (v.desde) html += '<p class="aj5-nota">Desde el ' + tx(v.desde) + ': la próxima jornada sin jugar.</p>';
    var cand = v.candidatos || [], n = Math.max.apply(null, cand.map(function (c) { return Number(c.puesto) || 0; }).concat(0)), con = v.con ? v.con.id : '';
    if (v.modo === 'cambio') {
      var dos = cand.slice(0, 2), otro = dos.every(function (c) { return c.id !== con; });
      html += '<fieldset class="u-campo"><legend class="u-etiqueta">Se cambia con</legend><div class="eq5-radios" role="radiogroup">' + dos.map(function (c) {
        return '<label class="eq5-radio"><input type="radio" name="cl-con" value="' + tx(c.id) + '"' + (c.id === con ? ' checked' : '') + '><span>' + tx(c.nombre) + '<small>' + tx(puestoTxt(c, n)) + '</small></span></label>';
      }).join('') + (cand.length > 2 ? '<label class="eq5-radio"><input type="radio" name="cl-con" value=""' + (otro ? ' checked' : '') + '><span>Otro equipo de ' + tx(ligaCorta(v.destino)) +
        '<select id="cl-otro"><option value="">Elige</option>' + cand.slice(2).map(function (c) {
          return '<option value="' + tx(c.id) + '"' + (c.id === con ? ' selected' : '') + '>' + tx(c.nombre) + ' (' + tx(puestoTxt(c, n).toLowerCase()) + ')</option>';
        }).join('') + '</select></span></label>' : '') + '</div><small class="aj5-ayuda">' + tx(v.destino) + ' tiene ' + plural(v.equipos_destino, 'equipo', 'equipos') +
        ': para no rehacer su calendario, una baja a ' + tx(ligaCorta(v.origen)) + '.</small></fieldset>';
    }
    return html + '<div id="cl-pasa">' + quePasaHtml(v, tx) + '</div>';
  }
  /** «Qué va a pasar» en filas: lo que hará la base, dicho antes de confirmar. */
  function quePasaHtml(v, tx) {
    var eq = v.equipo, d = ligaCorta(v.destino), o = ligaCorta(v.origen), filas = [];
    var horas = function (l) { return (l || []).join(' y '); };
    var difHoras = (v.horas_antes || []).join() !== (v.horas_nuevas || []).join() && (v.horas_antes || []).length;
    if (v.modo === 'cambio') {
      filas.push([eq + ' juega en ' + d + ' los ' + plural(v.partidos, 'partido', 'partidos') + ' de ' + v.con.nombre,
        (v.proximo ? 'El primero, el ' + v.proximo + '.' : '') + (difHoras ? ' A otra hora que en ' + o + ' (' + horas(v.horas_antes) + ').' : '')]);
      filas.push([v.con.nombre + ' juega en ' + o + ' los ' + plural(v.partidos_con, 'partido', 'partidos') + ' de ' + eq, v.proximo_con ? 'El primero, el ' + v.proximo_con + '.' : '']);
      filas.push(['Sus partidos jugados dejan de contar', (v.dejan ? 'Los ' + v.dejan + ' de ' + eq + ' en ' + o : 'Ninguno de ' + eq) + ' y ' +
        (v.dejan_con ? 'los ' + v.dejan_con + ' de ' + v.con.nombre + ' en ' + d : 'ninguno de ' + v.con.nombre) + '. Los goles siguen en Goleadoras.']);
    } else {
      filas.push([eq + ' juega en ' + d + ' contra el equipo que descansa', plural(v.partidos, 'partido', 'partidos') + ', uno por jornada, en un hueco libre de la liga.' +
        (v.proximo ? ' El primero, el ' + v.proximo + '.' : '')]);
      if (v.quitados) filas.push(['En ' + o + ', sus ' + plural(v.quitados, 'partido por jugar sale', 'partidos por jugar salen') + ' del calendario', 'Sus rivales descansan esas jornadas, como en una baja.']);
      filas.push(['Sus partidos jugados dejan de contar', (v.dejan ? 'Los ' + v.dejan + ' de ' + eq + ' en ' + o + ', también para sus rivales' : 'No había jugado ninguno') + '. Los goles siguen en Goleadoras.']);
    }
    (v.aplazados || []).forEach(function (a) {
      filas.push(['El aplazado ' + (a.equipo !== eq ? 'de ' + a.equipo + ' ' : '') + 'con ' + a.rival + ' no se recupera', 'Era del ' + fechaCorta(a.fecha) + (a.recupera ? ' y se iba a jugar el ' + fechaCorta(a.recupera) : '') + ': se anula, sin culpable.']);
    });
    (v.colores || []).forEach(function (c) {
      filas.push(['En ' + (c.equipo === eq ? d : o) + ', ' + c.rival + ' viste del mismo color que ' + c.equipo, 'Cuando se enfrenten (' + fechaCorta(c.fecha) + '), una juega con petos. Díselo al árbitro.']);
    });
    filas.push(['Se avisa por correo', 'A las capitanas ' + (v.modo === 'cambio' ? 'de los dos equipos' : 'del equipo') + ' y a los gestores de las dos ligas.']);
    filas.push(['El dinero no cambia', 'Es la misma competición y la misma inscripción.']);
    return '<section class="aj5-ap"><h3>Qué va a pasar</h3>' + filas.map(function (f) {
      return '<div class="aj5-per"><span><b>' + tx(f[0]) + '</b>' + (f[1] ? '<small>' + tx(f[1]) + '</small>' : '') + '</span></div>';
    }).join('') + '</section>';
  }
  function fechaCorta(iso) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || '')); return m ? Number(m[3]) + '/' + m[2] : String(iso || ''); }

  /* ---------- T0303 · meter en una liga ya empezada ---------- */

  /**
   * Lo de dentro de la ventana «Meter en una liga» (maqueta https://claude.ai/artifact/TTw7WU58a2hiW1LSwRjZUz): la liga y,
   * elegida, qué va a pasar y lo que paga (el descuento propuesto, que se cambia). b: ligas_meter_en_liga sin liga;
   * v: con la liga (null si aún no); dto: el descuento escrito (null: el propuesto).
   */
  function entradaHtml(b, liga, v, dto, tx) {
    if (!b) return window.UN.esqueleto('bloques', [52, 52, 52]);
    var html = entradaEnPieHtml(b.entrada, tx);
    var ligas = b.ligas || [];
    if (!ligas.length) return html + '<p class="aj5-nota">No hay ninguna liga empezada de su competición, de un día que pueda, con jornadas por jugar.</p>';
    html += '<label class="u-campo"><span class="u-etiqueta">Liga</span><select id="ml-liga"><option value="">Elige la liga</option>' + ligas.map(function (l) {
      return '<option value="' + tx(l.id) + '"' + (l.id === liga ? ' selected' : '') + '>' + tx(l.nombre) + ' (' + plural(Number(l.equipos) || 0, 'equipo', 'equipos') +
        ', ' + (Number(l.quedan) === 1 ? 'queda 1 jornada' : 'quedan ' + l.quedan + ' jornadas') + ')</option>';
    }).join('') + '</select><small class="aj5-ayuda">Las ligas ya empezadas de su competición, de un día que puede.</small></label>';
    if (!v) return html + '<div id="ml-pasa"></div>';
    return html + '<div id="ml-pasa">' + entradaPasaHtml(v, dto, tx) + '</div>';
  }
  /** La entrada en pie de un equipo que llegó tarde (en «Meter en una liga» y en «Cambiar de liga»), con «Deshacer la entrada» hasta su primer partido. */
  function entradaEnPieHtml(en, tx) {
    if (!en) return '';
    return '<div class="aj5-toca"><span><b>Entró en ' + tx(en.liga) + ' ya empezada</b>Desde el ' + tx(en.desde) + '.' +
      (en.deshacer ? ' Se puede deshacer hasta ese partido.' : '') + '</span>' +
      (en.deshacer ? '<div class="n-botones eq5-arreglo"><button type="button" class="u-btn" data-ml-deshacer>Deshacer la entrada</button></div>' : '') + '</div>';
  }
  /** «Qué va a pasar» y «Lo que paga» al meter un equipo en una liga empezada. */
  function entradaPasaHtml(v, dto, tx) {
    var eq = v.equipo, l = ligaCorta(v.liga), filas = [], plan = v.plan || [], desc = v.descansan || [];
    filas.push([eq + ' juega ' + plural(Number(v.partidos) || 0, 'partido', 'partidos') + ' en ' + l,
      'Uno por jornada de las ' + v.quedan + ' que quedan' + (v.proximo ? '. El primero, el ' + v.proximo + '.' : '.')]);
    var huecos = plan.filter(function (p) { return p.tipo === 'hueco'; }).length;
    if (huecos) filas.push([(huecos === plan.length ? 'Siempre' : plural(huecos, 'jornada', 'jornadas')) + ' contra el equipo que descansa', 'En un hueco libre: no se toca a nadie.']);
    if (desc.length) {
      filas.push([plural(desc.length, 'equipo descansa', 'equipos descansan') + ' una jornada',
        desc.map(function (d) { return d.nombre + (Number(d.veces) > 1 ? ' (' + d.veces + ' veces)' : ''); }).join(', ') +
        ': su partido lo juega ' + eq + ' en su lugar, a la misma hora y en el mismo campo. Así nadie juega partidos de más.']);
    }
    (v.no_juega || []).forEach(function (n) { filas.push(['El ' + n.dia + ' no juega', n.motivo]); });
    if ((v.repite || []).length) filas.push(['Repite rival: ' + v.repite.join(', '), 'No había otra forma con las horas que pueden.']);
    filas.push(['Lo jugado se queda', 'Las ' + v.jugadas + ' jornadas jugadas cuentan como siempre; ' + eq + ' empieza con 0 puntos. La liga sigue cerrada.']);
    filas.push(['Se avisa por correo', 'A ' + plural(Number(v.capitanas) || 1, 'capitana', 'capitanas') + ' (a cada una, lo que le cambia) y al gestor de la liga.']);
    var tabla = '<table class="u-tabla eq5-plan"><thead><tr><th>Día</th><th>Hora</th><th>Contra</th><th>Descansa</th></tr></thead><tbody>' + plan.map(function (p) {
      return '<tr><td>' + tx(p.dia) + '</td><td>' + tx(p.hora) + '</td><td>' + tx(p.rival) + '</td><td>' + (p.sale ? tx(p.sale) : '<span class="aj5-nota">Nadie</span>') + '</td></tr>';
    }).join('') + '</tbody></table>';
    var paga = '';
    if (v.cobrable) {
      var d = dto == null ? Number(v.descuento) || 0 : dto;
      paga = '<section class="aj5-ap"><h3>Lo que paga</h3><label class="u-campo"><span class="u-etiqueta">Descuento por llegar tarde (sin IVA)</span>' +
        '<input id="ml-dto" type="text" inputmode="decimal" value="' + tx(String(d).replace('.', ',')) + '">' +
        '<small class="aj5-ayuda">Propuesto: ' + tx(euros(Number(v.descuento) || 0)) + ', la parte de las ' + v.jugadas + ' jornadas jugadas de ' + v.jornadas +
        ' (tarifa ' + tx(euros(Number(v.precio) || 0)) + ' sin IVA). Se apunta en sus Descuentos; 0, sin descuento.</small></label></section>';
    } else {
      paga = '<p class="aj5-nota">Lo que paga no cambia: su competición no tiene la tarifa con su IVA, o no paga aquí.</p>';
    }
    return '<section class="aj5-ap"><h3>Sus partidos</h3>' + tabla + '</section><section class="aj5-ap"><h3>Qué va a pasar</h3>' + filas.map(function (f) {
      return '<div class="aj5-per"><span><b>' + tx(f[0]) + '</b>' + (f[1] ? '<small>' + tx(f[1]) + '</small>' : '') + '</span></div>';
    }).join('') + '</section>' + paga;
  }

  /* ---------- T0832 · los días que no puede un equipo ---------- */

  var DIAS_CORTOS = ['lu', 'ma', 'mi', 'ju', 'vi', 'sá', 'do'];
  /** «ma 9/02»: el día de la semana con dos letras y el día. */
  function diaCortoNp(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || ''));
    if (!m) return String(iso || '');
    return DIAS_CORTOS[(new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])).getUTCDay() + 6) % 7] + ' ' + Number(m[3]) + '/' + m[2];
  }
  /** Qué pasa con un día que no puede un equipo (de ligas_dias_no_pueden): { titulo, detalle, tono ('pr' si hay que moverlo), mover }. */
  function diaNoPuede(d, h) {
    var motivo = d.motivo ? String(d.motivo) : '';
    if (d.fecha < h) return { titulo: 'Ya pasó', detalle: motivo, tono: 'suave', mover: false };
    if (d.partido) return { titulo: 'Juegan con ' + d.partido.rival, detalle: [motivo, d.partido.hora ? 'a las ' + d.partido.hora + (d.partido.campo ? ' en ' + d.partido.campo : '') : ''].filter(Boolean).join(', '), tono: 'pr', mover: true };
    if (d.movido) return { titulo: 'Movido al ' + diaCortoNp(d.movido.fecha), detalle: motivo, tono: '', mover: false };
    if (d.aplazado) return { titulo: 'Aplazado, sin día aún', detalle: motivo || 'Ponle día en Ligas.', tono: '', mover: false };
    return { titulo: 'Sin partido ese día', detalle: motivo, tono: '', mover: false };
  }
  /** Lo que cuesta mover el partido: la carta de aplazamiento de ligas_dia_no_pueden_opciones. */
  function cartaNoPuede(c) {
    c = c || {};
    if (c.tipo === 'Aplazamiento sin carta') return { texto: 'Ya han gastado su carta de aplazamiento: se apunta su multa, como un aplazamiento sin carta.', tono: 'pr' };
    if (c.tipo) return { texto: 'Avisaron con ' + c.dias + (Number(c.dias) === 1 ? ' día' : ' días') + ' (el mínimo son ' + c.min + '): se apunta su multa, como un aplazamiento fuera de plazo.', tono: 'pr' };
    return { texto: 'Es su aplazamiento de la temporada: avisaron con ' + c.dias + (Number(c.dias) === 1 ? ' día' : ' días') + ', gastan su carta, sin multa.', tono: '' };
  }
  /** El mensaje para la capitana cuando su partido se mueve. */
  function mensajeMovido(eq, p, o) {
    return 'Hola, somos Konamigas. Vuestro partido ' + p.local + ' – ' + p.visitante + ' del ' + diaCortoNp(p.fecha) + ' pasa al ' + diaCortoNp(o.fecha) +
      ' a las ' + o.hora + (o.campo ? ' en ' + o.campo : '') + ', porque ' + eq + ' no puede ese día. ¡Gracias!';
  }

  var CALC = { diaCortoNp: diaCortoNp, diaNoPuede: diaNoPuede, cartaNoPuede: cartaNoPuede, mensajeMovido: mensajeMovido, ligaCorta: ligaCorta, cambioHtml: cambioHtml, quePasaHtml: quePasaHtml, entradaHtml: entradaHtml, entradaPasaHtml: entradaPasaHtml, entradaEnPieHtml: entradaEnPieHtml, menos: menos, euros: euros, motivoEquipo: motivoEquipo, detalleRevision: detalleRevision, temporadaDe: temporadaDe, esBaja: esBaja, activos: activos, pospuestos: pospuestos, avisosEquipo: avisosEquipo, avisosJugadora: avisosJugadora,
    motivos: motivos, motivoTexto: motivoTexto, opcionesPosponer: opcionesPosponer, proximoPartido: proximoPartido, partidosPorJugar: partidosPorJugar,
    jugadorasTxt: jugadorasTxt, debeTxt: debeTxt, pideEquipo: pideEquipo, lineaEquipo: lineaEquipo, filtrarEquipos: filtrarEquipos, gruposEquipos: gruposEquipos,
    ligasPorDia: ligasPorDia, edad: edad, tapar: tapar, telefono: telefono, partirTelefono: partirTelefono, PREFIJOS: PREFIJOS, whatsapp: whatsapp, casaJugadora: casaJugadora, filtrarJugadoras: filtrarJugadoras,
    gruposJugadoras: gruposJugadoras, acepto: acepto, publicable: publicable, veterania: veterania, cuando: cuando, cambioTxt: cambioTxt,
    equiposParaColocar: equiposParaColocar, fotosDe: fotosDe, candidatasFoto: candidatasFoto, subidasTxt: subidasTxt, rutaFoto: rutaFoto, limpio: limpio,
    euros: euros, fecha: fecha, diaCorto: diaCorto, faltan: faltan, OTRO: OTRO, CAMBIA: CAMBIA, COMUNES: COMUNES, DE_SOCIO: DE_SOCIO, DE_GESTOR: DE_GESTOR,
    grupoCobro: grupoCobro, cuandoCobro: cuandoCobro, gruposCobros: gruposCobros, resumenCobros: resumenCobros, cubre: cubre, cuentaDe: cuentaDe, cobroTxt: cobroTxt, DE_COBROS: DE_COBROS, trasDescuento: trasDescuento,
    jugadosBaja: jugadosBaja, cuentaBaja: cuentaBaja, compensa: compensa, datosAviso: datosAviso, pendAntes: pendAntes, alDiaTxt: alDiaTxt };
  if (typeof module !== 'undefined' && module.exports) { module.exports = CALC; return; }

  /* ======================= pantalla ======================= */

  function texto(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  /** T1132 · Dónde está la inscripción (konamigas/direcciones.js); sin él, donde está en app.konamigas.com. */
  function inscripcion() { return (typeof window !== 'undefined' && window.DIRECCIONES && window.DIRECCIONES.inscripcion) || '/inscripciones/'; }
  function opciones(vs, sel, vacio) {
    return (vacio !== undefined ? '<option value="">' + texto(vacio) + '</option>' : '') + vs.map(function (o) {
      if (!Array.isArray(o)) o = [o, o];
      return '<option value="' + texto(o[0]) + '"' + (String(o[0]) === String(sel == null ? '' : sel) ? ' selected' : '') + '>' + texto(o[1]) + '</option>';
    }).join('');
  }
  function svg(d) { return '<svg class="u-icono" viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>'; }
  var ICO = {
    mas: svg('<path d="M12 5v14M5 12h14"/>'), atras: svg('<path d="M15 6l-6 6 6 6"/>'), filtro: svg('<path d="M4 6.5h16M7 12h10M10 17.5h4"/>'),
    lapiz: svg('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>'), msj: svg('<path d="M4 19.5l1.3-3.8A8 8 0 1 1 8.3 19z"/>'),
    historial: svg('<path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.5"/><path d="M4 4v4.5h4.5M12 8v4.5l3 1.5"/>'), flecha: svg('<path d="M9 6l6 6-6 6"/>'),
    camara: svg('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>')
  };
  var CLAVE = 'konamigas-equipos';
  function nada() {}

  window.UN.registrar('EQUIPOS', {
    abrir: function (el, ctx) {
      var T = ctx.tablas;
      var roles = (ctx.roles || []).map(function (r) { return r.rol; });
      var SOCIO = !!ctx.admin || roles.indexOf('socio') >= 0 || roles.indexOf('admin') >= 0;
      var TABLAS = COMUNES.concat(SOCIO ? DE_SOCIO : DE_GESTOR);
      var url = new URL(location.href);
      var S = { vista: 'equipos', temp: '', sel: '', busca: '', todas: false, verDoc: false, fotoI: 0, fotoQ: '', buscanDia: '',
        F: { que: 'todos', liga: url.searchParams.get('liga') || '', sinGrupo: false, sinXporty: false }, FJ: { que: 'todas', equipo: '' }, FC: { que: 'todo' }, masC: {} };
      var guardada = leerLocal('vista');
      if (SOCIO && (guardada === 'jugadoras' || guardada === 'cobros')) S.vista = guardada;
      if (ctx.recordar) ctx.recordar(S, ['vista', 'temp', 'sel', 'busca', 'todas', 'verDoc', 'buscanDia', 'fotoQ', 'F', 'FJ', 'FC', 'masC']); // T1085
      // T1212 · Desde Temporada: su temporada y, en Cobros, lo que se pide (?temporada=…&vista=cobros&que=senal).
      if (url.searchParams.get('temporada')) { S.temp = url.searchParams.get('temporada'); S.sel = ''; S.vista = 'equipos'; url.searchParams.delete('temporada'); history.replaceState(history.state, '', url.pathname + url.search); }
      if (url.searchParams.get('que')) { S.FC.que = QUE_C.some(function (x) { return x[0] === url.searchParams.get('que'); }) ? url.searchParams.get('que') : 'todo'; url.searchParams.delete('que'); history.replaceState(history.state, '', url.pathname + url.search); }
      if (SOCIO && url.searchParams.get('vista') === 'cobros') { S.vista = 'cobros'; url.searchParams.delete('vista'); history.replaceState(history.state, '', url.pathname + url.search); }
      // T1249 · Desde las inscripciones de Temporada (data-encima): solo una ventana de aquí (?abrir=cobro|senal&ie=…) y, al cerrarla, se vuelve.
      var abrirV = url.searchParams.get('abrir') || '', abrirIe = url.searchParams.get('ie') || '', deFuera = false;
      if (abrirV) { url.searchParams.delete('abrir'); url.searchParams.delete('ie'); history.replaceState(history.state, '', url.pathname + url.search); }
      if (url.searchParams.get('ficha')) { S.sel = url.searchParams.get('ficha'); if (/^(J|JUG|IJ|SE)[0-9]/.test(S.sel) && SOCIO) S.vista = 'jugadoras'; }
      if (url.searchParams.get('liga') || url.searchParams.get('ficha')) {
        url.searchParams.delete('liga'); url.searchParams.delete('ficha'); history.replaceState(history.state, '', url.pathname + url.search);
      }
      function leerLocal(k) { try { return localStorage.getItem(CLAVE + '_' + k) || ''; } catch (e) { return ''; } }
      function guardarLocal(k, v) { try { localStorage.setItem(CLAVE + '_' + k, v); } catch (e) { /* el navegador no deja guardar: solo no se recuerda */ } }

      el.classList.add('aj5', 'eq5');
      el.innerHTML = '<div class="aj5-barra eq5-barra">' +
          (SOCIO ? '<div class="u-pestanas" role="tablist"><button type="button" role="tab" data-vista="equipos">Equipos</button><button type="button" role="tab" data-vista="jugadoras">Jugadoras</button>' +
            '<button type="button" role="tab" data-vista="cobros">Cobros</button></div>' : '') +
          '<label class="aj5-busca eq5-busca" data-cab-buscar><span class="u-oculto">Buscar</span><input type="search" id="eq-busca" autocomplete="off"></label>' +
          '<button type="button" class="u-btn" id="eq-filtros" data-cab-filtrar>' + ICO.filtro + '<span>Filtros</span></button>' +
          '<label class="aj5-temp" id="eq-temp-l"' + (ctx.disenoNuevo ? ' hidden' : '') + '><span class="u-oculto">Temporada</span><select id="eq-temp"></select></label>' +
          (SOCIO ? '<a class="u-btn u-btn-accion eq5-mas" id="eq-mas" data-barra-mas href="' + texto(inscripcion()) + '?f=equipo" target="_blank" rel="noopener">' + ICO.mas + '<span>Añadir equipo</span></a>' +
            '<button type="button" class="u-btn u-btn-accion eq5-mas" id="eq-cobro" data-barra-mas data-apuntar="" hidden>' + ICO.mas + '<span>Apuntar cobro</span></button>' : '') +
        '</div><div class="eq5-chips" id="eq-chips"></div>' +
        '<div class="aj5-cuerpo" id="eq-cuerpo">' + window.UN.esqueleto('lista', 8, 'Buscando los equipos…') + '</div>' +
        '<input type="file" id="eq-subir" accept="image/*" multiple hidden>' +
        '<div class="u-velo" id="eq-velo"><div class="u-ventana" role="dialog" aria-modal="true" aria-labelledby="eq-vt"><div class="n-ventana" id="eq-vent"></div></div></div>';
      var $ = function (id) { return el.querySelector('#' + id); };
      var cuerpo = $('eq-cuerpo'), velo = $('eq-velo'), vent = $('eq-vent');

      /* ---------- datos ---------- */

      var M = {}, URLS = {}, PARTIDOS = null, NOPUEDEN = {}; // NOPUEDEN: T0832, los días de cada equipo, al abrir su ficha
      function filas(t) { try { return T.filas(t) || []; } catch (e) { return []; } }
      function preparar() {
        var h = hoy();
        M.temps = filas('TEMPORADAS');
        M.temp = M.temps.filter(function (t) { return t.ID === S.temp; })[0] || temporadaDe(M.temps, h);
        if (M.temp) S.temp = M.temp.ID;
        var deT = function (x) { return !M.temp || !x.ID_TEMPORADA || x.ID_TEMPORADA === M.temp.ID; };
        M.equipos = filas('EQUIPOS_LISTA').filter(deT);
        M.ixEq = indice(M.equipos);
        M.resumen = ligasTemporada(filas('LIGAS_RESUMEN_EQUIPOS').filter(deT));
        M.ixLiga = indice(M.resumen);
        M.avisos = filas('EQUIPOS_AVISOS').filter(deT);
        M.act = activos(M.avisos, h, SOCIO);
        M.jug = SOCIO ? filas('JUGADORAS_LISTA').filter(deT) : [];
        M.nombres = {};
        if (SOCIO) M.jug.forEach(function (j) { if (j.ID_INSCRIPCION_EQUIPO) (M.nombres[j.ID_INSCRIPCION_EQUIPO] = M.nombres[j.ID_INSCRIPCION_EQUIPO] || []).push(j.NOMBRE); });
        else {
          var ixN = indice(filas('NOMBRES_JUGADORAS'));
          M.plant = filas('PLANTILLAS').filter(function (p) { return M.ixEq[p.ID_INSCRIPCION_EQUIPO] && !/^(Baja|Pendiente)/.test(String(p.ESTADO || '')); })
            .map(function (p) { return { ID: p.ID, ID_JUGADORA: p.ID_JUGADORA, ID_INSCRIPCION_EQUIPO: p.ID_INSCRIPCION_EQUIPO, DORSAL: p.DORSAL, NOMBRE: (ixN[p.ID_JUGADORA] || {}).NOMBRE || '' }; });
          M.plant.forEach(function (j) { (M.nombres[j.ID_INSCRIPCION_EQUIPO] = M.nombres[j.ID_INSCRIPCION_EQUIPO] || []).push(j.NOMBRE); });
        }
        M.fotos = SOCIO ? filas('FOTOS') : [];
        M.sinVincular = SOCIO ? filas('FOTOS_SIN_VINCULAR').filter(deT) : [];
        M.buscan = SOCIO ? filas('BUSCAN_EQUIPO').filter(deT) : [];
        M.revisar = SOCIO ? filas('POR_REVISAR') : [];
        M.colores = SOCIO ? filas('COLORES') : [];
        M.ixColor = indice(M.colores);
        M.disenos = window.KN_CAMISETA.porCompeticion(filas('CAMISETAS_DISENOS')); // T1118
        M.staff = SOCIO ? filas('STAFF_NOMBRES').filter(function (s) { return s.ACTIVO !== false && s.ACTIVO !== 'false'; }) : [];
        M.ligas = filas('LIGAS');
        M.cobListo = SOCIO && cobrosLeidos;
        M.cobEq = {}; M.pend = []; M.cobros = []; M.cuentas = []; M.desc = [];
        if (M.cobListo) {
          M.cobEq = indice(filas('COBROS_EQUIPOS').filter(deT));
          M.pend = filas('COBROS_PENDIENTES').filter(deT);
          M.cobros = filas('COBROS_LISTA').filter(deT);
          M.cuentas = filas('ECONOMIA_SALDOS');
          M.desc = filas('COBROS_DESCUENTOS').filter(deT);
        }
      }
      /** Cobros se lee al abrirlo (o al apuntar un cobro desde un equipo): no hace falta para lo demás. */
      // T1006: si falla, cobrosFallo dice qué hacer y Cobros lo enseña en su sitio con «Volver a buscar los cobros» (sin la rueda girando).
      var leyendoCobros = null, cobrosLeidos = false, cobrosFallo = '';
      function cargarCobros() {
        if (!SOCIO) return Promise.resolve();
        if (!leyendoCobros) leyendoCobros = T.leer(DE_COBROS).then(function () { cobrosLeidos = true; cobrosFallo = ''; pintar(); }, function (er) { leyendoCobros = null; cobrosFallo = limpio(er); pintar(); });
        return leyendoCobros;
      }
      function llamar(fn, args) {
        return ctx.llamar(fn, [args]).then(function (r) { return T.refrescar(CAMBIA[fn] || [], true).catch(nada).then(function () { return r; }); });
      }
      /** Los partidos de las ligas de la temporada, solo cuando hacen falta (posponer, dar de baja). */
      function partidos() {
        if (PARTIDOS) return Promise.resolve(PARTIDOS);
        var ids = M.resumen.map(function (l) { return l.ID; });
        if (!ids.length) return Promise.resolve(PARTIDOS = []);
        return T.leer(['PARTIDOS'], { partes: { PARTIDOS: { clave: 'EQ:' + S.temp, col: 'ID_LIGA', valores: ids } } })
          .then(function () { return (PARTIDOS = filas('PARTIDOS')); }, function () { return (PARTIDOS = []); });
      }
      /** Los enlaces de las fotos (el cubo es privado: caducan en una hora). Pinta otra vez cuando llegan. */
      function firmar(rutas) {
        var faltan2 = rutas.filter(function (r) { return r && !URLS[r]; });
        if (!faltan2.length) return;
        faltan2.forEach(function (r) { URLS[r] = '…'; });
        ctx.llamar('archivo_firmar', [{ cubo: 'fotos', rutas: faltan2 }]).then(function (m) {
          faltan2.forEach(function (r) { URLS[r] = (m && m[r]) || ''; });
          [].forEach.call(el.querySelectorAll('[data-ruta]'), function (img) { var u = URLS[img.getAttribute('data-ruta')]; if (u && u !== '…') img.style.backgroundImage = 'url("' + u + '")'; });
        }, function () { faltan2.forEach(function (r) { URLS[r] = ''; }); });
      }
      function foto(f, grande) {
        var r = f.ARCHIVO_URL, u = URLS[r];
        return '<button type="button" class="eq5-foto' + (grande ? ' eq5-foto-g' : '') + '" data-foto="' + texto(f.ID) + '" data-ruta="' + texto(r) + '"' +
          (u && u !== '…' ? ' style="background-image:url(&quot;' + texto(u) + '&quot;)"' : '') + ' aria-label="Ver la foto">' + (grande ? '<span class="eq5-foto-et">' + texto(f.NOMBRE_ORIGINAL || '') + '</span>' : '') + '</button>';
      }

      /* ---------- piezas ---------- */

      function pill(t, c) { return '<span class="aj5-pill" style="--c:var(--estado-' + c + ')">' + texto(t) + '</span>'; }
      function vacio(t, d, boton) { return '<div class="aj5-vacio"><b>' + texto(t) + '</b>' + (d ? '<span>' + texto(d) + '</span>' : '') + (boton || '') + '</div>'; }
      function ap(titulo, sub, cuerpoHtml) { return '<section class="aj5-ap"><h3>' + texto(titulo) + (sub ? ' <span>' + texto(sub) + '</span>' : '') + '</h3>' + cuerpoHtml + '</section>'; }
      function dl(pares) { return '<dl class="aj5-dl">' + pares.filter(function (x) { return x[1] !== '' && x[1] != null; }).map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + x[1] + '</dd></div>'; }).join('') + '</dl>'; }
      function sw(e) {
        var c = e && e.COLOR_HEX;
        return '<span class="eq5-sw' + (c ? '' : ' sin') + (c && /^#?f{3,6}$/i.test(String(c).replace('#', '')) ? ' blanco' : '') + '"' + (c ? ' style="--eq:' + texto(c.charAt(0) === '#' ? c : '#' + c) + '"' : '') + '></span>';
      }
      /** T1118 · La camiseta de un equipo, por delante, y la de una jugadora, por detrás con su dorsal: el diseño del modelo que
       *  lleva su competición, con el color del equipo. mini: para una lista (sin él, entera). */
      function camiseta(e, mini, j) {
        e = e || {};
        return window.KN_CAMISETA.dibujo({ hex: e.COLOR_HEX, tinta: (M.ixColor[e.ID_COLOR] || {}).ESTAMPADO, diseno: M.disenos[e.ID_COMPETICION], lado: j ? 'e' : 'f', dorsal: j ? j.DORSAL : null, mini: mini, capitana: !!j && !!e.ID_CAPITANA && j.ID_JUGADORA === e.ID_CAPITANA });
      }
      function camisetaJ(j, mini) { return camiseta(M.ixEq[j.ID_INSCRIPCION_EQUIPO], mini, j); }
      function wa(tel, msg, etq) {
        var u = whatsapp(tel, msg);
        return u ? '<a class="eq5-wa" href="' + texto(u) + '" target="_blank" rel="noopener">' + ICO.msj + texto(etq || telefono(tel)) + '</a>' : '';
      }
      function copiarMsg(t) {
        var mal = function () { ctx.aviso('No se ha podido copiar: selecciónalo a mano'); };
        try { navigator.clipboard.writeText(t).then(function () { ctx.aviso('Copiado: pégalo en el grupo de capitanas'); }, mal); } catch (e) { mal(); }
      }
      /** T1168 · El botón para escribir a un equipo: por WhatsApp o, con capitana menor y permiso de su tutor, copiar para el grupo. */
      function escribir(via, tel, msg, etq, clase) {
        if (via === 'Grupo') return '<button type="button" class="u-btn ' + (clase || '') + '" data-copiar-msg="' + texto(msg) + '">Copiar para el grupo</button>';
        return wa(tel, msg, etq).replace('class="eq5-wa"', 'class="u-btn ' + (clase ? clase + ' ' : '') + 'eq5-wa-b"');
      }
      /** T1168 · La capitana, y con una menor si puede estar en el grupo y la persona adulta. Lo que cambia, con su botón. */
      function filasCapitana(e) {
        if (!e.CAPITANA) return [['Capitana', '<span class="aj5-suave">Ninguna</span>']];
        if (!si(e.CAPITANA_MENOR)) return [['Capitana', texto(e.CAPITANA)], ['Contacto', wa(e.CAPITANA_TELEFONO)]];
        var p = e.PERMISO_GRUPO, adulta = [e.CONTACTO_NOMBRE ? texto(e.CONTACTO_NOMBRE) : '', wa(e.CONTACTO_TELEFONO), e.CONTACTO_EMAIL ? texto(e.CONTACTO_EMAIL) : ''].filter(Boolean).join('<br>');
        return [['Capitana', texto(e.CAPITANA) + '<br><small class="aj5-suave">Es menor</small>'],
          ['Grupo de capitanas', (p === 'Sí' ? 'Con permiso' : p === 'No' ? 'Sin permiso: en el grupo, la persona adulta' : 'Su tutor no ha contestado: en el grupo, la persona adulta') +
            (e.PERMISO_NOTA ? '<br><small class="aj5-suave">' + texto(e.PERMISO_NOTA) + '</small>' : '') +
            '<br><button type="button" class="u-btn u-btn-texto eq5-cambia" data-permiso="' + texto(e.ID) + '">' + (p ? 'Cambiar el permiso' : 'Apuntar el permiso') + '</button>'],
          ['Persona adulta', (adulta || '<span class="aj5-suave">Falta</span>') + '<br><button type="button" class="u-btn u-btn-texto eq5-cambia" data-adulta="' + texto(e.ID) + '">' + (adulta ? 'Cambiar' : 'Poner') + '</button>']];
      }
      function casilla(ie, ij, campo2, valor, et, d) {
        return '<label class="aj5-check eq5-casilla"><input type="checkbox" data-casilla="' + texto(campo2) + '" data-ie="' + texto(ie || '') + '" data-ij="' + texto(ij || '') + '"' + (si(valor) ? ' checked' : '') + '>' +
          '<span>' + texto(et) + '</span>' + (d ? '<small>' + texto(d) + '</small>' : '') + '</label>';
      }
      function lista(cab, grupos, fila, vacioHtml) {
        if (!grupos.length) return '<div class="aj5-lista">' + vacioHtml + '</div>';
        return '<div class="aj5-lista"><table class="u-tabla aj5-t eq5-t"><thead><tr>' + cab.map(function (c) { return '<th class="' + (c.r ? 'num' : '') + (c.m ? ' eq5-pc' : '') + '">' + c.t + '</th>'; }).join('') +
          '</tr></thead><tbody>' + grupos.map(function (g) {
            return '<tr class="aj5-grp"><td colspan="' + cab.length + '">' + texto(g.titulo) + ' (' + g.filas.length + ')</td></tr>' + g.filas.map(fila).join('');
          }).join('') + '</tbody></table></div>';
      }
      function marco(listaHtml, fichaHtml) {
        return '<div class="aj5-partida' + (fichaHtml ? ' aj5-con' : '') + '">' + listaHtml + (fichaHtml ? '<aside class="aj5-ficha" aria-label="Ficha"><button type="button" class="u-btn u-btn-texto aj5-volver" data-volver>' +
          ICO.atras + 'Volver a la lista</button>' + fichaHtml + '</aside>' : '') + '</div>';
      }

      /* ---------- pintar ---------- */

      function pintar() {
        if (!ctx.abierta()) return;
        preparar();
        [].forEach.call(el.querySelectorAll('[data-vista]'), function (b) { var v = b.getAttribute('data-vista'); b.setAttribute('aria-selected', v === S.vista || (v === 'equipos' && ['jugadoras', 'cobros'].indexOf(S.vista) < 0) ? 'true' : 'false'); });
        if (SOCIO) { $('eq-mas').hidden = S.vista === 'cobros'; $('eq-cobro').hidden = S.vista !== 'cobros'; }
        var ts = $('eq-temp');
        ts.innerHTML = opciones(M.temps.slice().sort(function (a, b) { return String(b.FECHA_INICIO).localeCompare(String(a.FECHA_INICIO)); }).map(function (t) { return [t.ID, 'Temporada ' + t.NOMBRE]; }), S.temp);
        $('eq-temp-l').hidden = ctx.disenoNuevo || M.temps.length < 2; // T1087: en el diseño nuevo, dentro de Filtros
        var b = $('eq-busca'); b.placeholder = S.vista === 'jugadoras' ? 'Nombre, teléfono, DNI o dorsal' : S.vista === 'cobros' ? 'Buscar equipo' : 'Buscar equipo, jugadora o teléfono';
        if (document.activeElement !== b) b.value = S.busca;
        var sub = ['fotos', 'buscan', 'revisar'].indexOf(S.vista) >= 0;
        el.querySelector('.eq5-barra').hidden = sub;
        var nf = S.vista === 'jugadoras' ? (S.FJ.que !== 'todas') + !!S.FJ.equipo : S.vista === 'cobros' ? +(S.FC.que !== 'todo') : (S.F.que !== 'todos') + !!S.F.liga + S.F.sinGrupo + S.F.sinXporty;
        if (otraTemp()) nf++;
        $('eq-filtros').querySelector('span').textContent = 'Filtros' + (nf ? ' (' + nf + ')' : '');
        $('eq-chips').innerHTML = sub ? '' : chips();
        var html = S.vista === 'jugadoras' ? htmlJugadoras() : S.vista === 'cobros' ? htmlCobros() : S.vista === 'fotos' ? htmlFotos() : S.vista === 'buscan' ? htmlBuscan() : S.vista === 'revisar' ? htmlRevisar() : htmlEquipos();
        cuerpo.innerHTML = html;
        el.classList.toggle('aj5-con-ficha', !!S.sel && !!cuerpo.querySelector('.aj5-ficha'));
        firmar([].map.call(cuerpo.querySelectorAll('[data-ruta]'), function (x) { return x.getAttribute('data-ruta'); }));
      }
      /** T1087 · En el diseño nuevo la temporada se elige en Filtros: si no es la de ahora, cuenta como un filtro y se ve su nombre. */
      function otraTemp() { return !!ctx.disenoNuevo && !!M.temp && M.temp.ID !== (temporadaDe(M.temps, hoy()) || {}).ID; }
      /** T1087 · Lo que más se filtra, a la vista y a un toque (otro toque lo quita); solo en el móvil del diseño nuevo. */
      function frecuentes(ops, que) {
        return ops.map(function (o) { return '<button type="button" class="eq5-chip n-frec" data-frec="' + o[0] + '" aria-pressed="' + (o[0] === que) + '">' + texto(o[1]) + '</button>'; }).join('');
      }
      function chips() {
        var l = [], frec = '';
        if (otraTemp()) l.push(['temp', 'Temporada ' + M.temp.NOMBRE]);
        if (ctx.disenoNuevo) frec = S.vista === 'jugadoras' ? frecuentes(QUE_J.slice(1, 4), S.FJ.que) : S.vista === 'equipos' ? frecuentes(QUE.slice(1, 4), S.F.que) : '';
        if (S.vista === 'cobros') {
          if (!M.cobListo) return '';
          var r = resumenCobros(M.pend, M.cuentas);
          var c = '<span class="eq5-chip eq5-cifra">Por cobrar <b>' + texto(euros(r.porCobrar)) + '</b> <i>de ' + texto(plural(r.equipos, 'equipo', 'equipos')) + '</i></span>' +
            (r.porDevolver ? '<span class="eq5-chip eq5-cifra">Por devolver <b>' + texto(euros(r.porDevolver)) + '</b></span>' : '') +
            (r.deMas ? '<span class="eq5-chip eq5-cifra">De más, por decidir <b>' + texto(euros(r.deMas)) + '</b></span>' : '') +
            (r.enCajas ? '<span class="eq5-chip eq5-cifra">En cajas de gestores <b>' + texto(euros(r.enCajas)) + '</b></span>' : '');
          if (S.FC.que !== 'todo') l.push(['fc-que', QUE_C.filter(function (x) { return x[0] === S.FC.que; })[0][1]]);
          return c + l.map(function (x) { return '<button type="button" class="eq5-chip" data-quitar="' + x[0] + '">' + texto(x[1]) + ' <span aria-hidden="true">' + window.UN.icono('x') + '</span><span class="u-oculto">Quitar</span></button>'; }).join('');
        }
        if (S.vista === 'jugadoras') {
          if (S.FJ.que !== 'todas') l.push(['fj-que', QUE_J.filter(function (x) { return x[0] === S.FJ.que; })[0][1]]);
          if (S.FJ.equipo && M.ixEq[S.FJ.equipo]) l.push(['fj-equipo', 'Equipo: ' + M.ixEq[S.FJ.equipo].NOMBRE]);
        } else {
          if (S.F.liga) { var lg = M.ixLiga[S.F.liga] || M.ligas.filter(function (x) { return x.ID === S.F.liga; })[0]; l.push(['f-liga', 'Liga: ' + (lg ? lg.NOMBRE : S.F.liga)]); }
          if (S.F.que !== 'todos') l.push(['f-que', QUE.filter(function (x) { return x[0] === S.F.que; })[0][1]]);
          if (S.F.sinGrupo) l.push(['f-grupo', 'Sin grupo de WhatsApp']);
          if (S.F.sinXporty) l.push(['f-xporty', 'Sin Xporty']);
        }
        return frec + l.map(function (c) { return '<button type="button" class="eq5-chip' + (frec && /que$/.test(c[0]) ? ' n-ya' : '') + '" data-quitar="' + c[0] + '">' + texto(c[1]) + ' <span aria-hidden="true">' + window.UN.icono('x') + '</span><span class="u-oculto">Quitar</span></button>'; }).join('');
      }

      /* ---------- Equipos ---------- */

      function htmlEquipos() {
        if (!M.temp) return vacio('No hay ninguna temporada', 'Los equipos son de una temporada: créala en Temporada.');
        var lst = filtrarEquipos(M.equipos, S.F, S.busca, M.nombres);
        var grupos = gruposEquipos(lst, M.act, S.F);
        var conCasilla = SOCIO && (S.F.sinGrupo || S.F.sinXporty);
        var porLiga = !!S.F.liga;
        var cab = [{ t: 'Equipo' }, { t: porLiga ? 'Color' : 'Liga', m: 1 }, { t: 'Jugadoras', r: 1, m: 1 }, { t: 'Lo que debe', r: 1 }];
        if (conCasilla) cab.push({ t: S.F.sinGrupo ? 'En el grupo' : 'En Xporty', r: 1 });
        var nada2 = M.equipos.length ? vacio('Ningún equipo con estos filtros', '', '<div class="n-botones"><button type="button" class="u-btn" data-quitar-todo>Quitar filtros</button></div>')
          : vacio('Aún no hay equipos en ' + M.temp.NOMBRE, 'Los que se apunten en la página de inscripción aparecen aquí en cuanto entran.');
        var l = lista(cab, grupos, function (e) {
          var pocas = avisosEquipo(M.act, e.ID).some(function (a) { return a.TIPO === 'pocas'; });
          var f = pocas ? faltan(e) : 0, baja = esBaja(e);
          var segunda = porLiga ? (e.COLOR || 'Sin color') : (e.LIGA || 'Sin liga') + (baja ? ' ' + pill('Baja', 'x') : '');
          return '<tr tabindex="0" data-sel="' + texto(e.ID) + '"' + (S.sel === e.ID ? ' aria-current="true"' : '') + (baja ? ' class="aj5-baja"' : '') + '>' +
            '<td class="u-tabla-t">' + window.UN.fila({ imagen: camiseta(e, true), nombre: texto(e.NOMBRE), linea: '<span class="aj5-movil">' + texto(lineaEquipo(e)) + '</span>',
              mas: motivoEquipo(e, M.act) ? '<small class="eq5-motivo">' + texto(motivoEquipo(e, M.act)) + '</small>' : '' }) + '</td>' +
            '<td class="eq5-pc">' + (porLiga ? texto(segunda) : segunda.replace(/^([^<]*)/, function (x) { return texto(x); })) + '</td>' +
            '<td class="num eq5-pc' + (f ? ' eq5-pr' : '') + '">' + texto(jugadorasTxt(e, pocas)) + '</td>' +
            '<td class="num">' + datoEquipo(e, window.innerWidth < 900 ? f : 0) + '</td>' +
            (conCasilla ? '<td class="num"><input type="checkbox" class="eq5-ck" aria-label="' + texto(S.F.sinGrupo ? 'En el grupo de WhatsApp' : 'En Xporty') + '" data-casilla="' + (S.F.sinGrupo ? 'GRUPO_CREADO' : 'EN_XPORTY') +
              '" data-ie="' + texto(e.ID) + '" data-ij=""' + (si(S.F.sinGrupo ? e.GRUPO_CREADO : e.EN_XPORTY) ? ' checked' : '') + '></td>' : '') + '</tr>';
        }, nada2);
        var cabLiga = porLiga ? cabeceraLiga(M.ixLiga[S.F.liga]) : '';
        var e2 = M.ixEq[S.sel];
        return cabLiga + marco('<div class="eq5-izq">' + l + (S.F.que === 'todos' && !S.busca ? tambien() : '') + '</div>', e2 ? fichaEquipo(e2) : '');
      }
      /** T1086 · El dato de un equipo, a la derecha: lo que debe (en rojo solo si ya ha vencido), las que le faltan o «Al día». */
      function datoEquipo(e, faltan) {
        var debe = num(e.DEBE) > 0;
        return window.UN.filaDato(debe ? { dato: texto(euros(e.DEBE)), bajo: 'Debe', tono: num(e.VENCIDO === undefined ? e.DEBE : e.VENCIDO) > 0 ? 'tarde' : '' }
          : faltan ? { dato: String(faltan), bajo: 'Falta' + (faltan > 1 ? 'n' : '') } : { dato: alDiaTxt(e, M.act), tono: 'suave' });
      }
      function cabeceraLiga(l) {
        if (!l) return '';
        return '<div class="eq5-liga"><b>' + texto(l.NOMBRE) + '</b>' +
          '<span><b>' + texto(l.EQUIPOS || 0) + '</b><small>equipos</small></span><span><b>' + texto(l.JUGADORAS || 0) + '</b><small>jugadoras</small></span>' +
          (num(l.EDAD_MEDIA) ? '<span><b>' + texto(Math.round(num(l.EDAD_MEDIA))) + ' años</b><small>de media</small></span>' : '') +
          '<span><b>' + (num(l.DEBEN) ? plural(num(l.DEBEN), 'debe', 'deben') : 'Todos') + '</b><small>' + (num(l.DEBEN) ? 'el resto, al día' : 'al día') + '</small></span>' +
          '<span class="eq5-gestor">' + (l.GESTOR ? 'Gestor: <b>' + texto(l.GESTOR) + '</b> ' + wa(l.GESTOR_TELEFONO, '', 'WhatsApp') : '<span class="aj5-suave">Sin gestor</span>') + '</span></div>';
      }
      function tambien() {
        if (!SOCIO) return '';
        var l = [['fotos', 'Fotos sin vincular', M.sinVincular.length], ['buscan', 'Buscan equipo', M.buscan.length], ['revisar', 'Por revisar', M.revisar.length]].filter(function (x) { return x[2]; });
        if (!l.length) return '';
        return '<section class="aj5-ap eq5-tambien">' + l.map(function (x) {
          return '<button type="button" class="aj5-per eq5-ir" data-ir="' + x[0] + '"><span>' + x[1] + '</span><span class="aj5-fin"><b>' + x[2] + '</b> ' + ICO.flecha + '</span></button>';
        }).join('') + '</section>';
      }
      function avisoHtml(a, primero) {
        var d = datosAviso(a);
        var arreglo = [];
        if (SOCIO) {
          if (a.TIPO === 'deuda_anterior') arreglo.push('<button type="button" class="u-btn' + (primero && !(num((M.ixEq[a.ID_INSCRIPCION_EQUIPO] || {}).VENCIDO) > 0) ? ' u-btn-accion' : '') + '" data-apuntar-antes="' + texto(a.ID) + '">Apuntar cobro</button>');
          if (a.TIPO === 'dorsal_repetido' || a.TIPO === 'sin_dorsal') {
            var capi = d.capitana && !/^JUG/.test(d.capitana) ? d.capitana : (M.ixEq[a.ID_INSCRIPCION_EQUIPO] || {}).CAPITANA;
            var quien = d.a_quien || capi;
            if (d.mensaje && (d.telefono || d.via === 'Grupo')) arreglo.push(escribir(d.via, d.telefono, d.mensaje, 'Enviar a ' + (quien ? String(quien).split(' ')[0] : 'la capitana'), primero ? 'u-btn-accion' : ''));
            if (a.ID_INSCRIPCION_JUGADORA) arreglo.push('<button type="button" class="u-btn" data-dorsal="' + texto(a.ID_INSCRIPCION_JUGADORA) + '">' + (a.TIPO === 'sin_dorsal' ? 'Poner el dorsal' : 'Cambiar el dorsal') + '</button>');
          }
          if (a.TIPO === 'sin_capitana' || a.TIPO === 'capitana_fuera') arreglo.push('<button type="button" class="u-btn" data-capitana="' + texto(a.ID_INSCRIPCION_EQUIPO) + '">' + (a.TIPO === 'sin_capitana' ? 'Poner de capitana' : 'Poner otra capitana') + '</button>');
          if (a.TIPO === 'sin_contacto') arreglo.push('<button type="button" class="u-btn' + (primero ? ' u-btn-accion' : '') + '" data-adulta="' + texto(a.ID_INSCRIPCION_EQUIPO) + '">Poner la persona adulta</button>'); // T1168
          if (a.TIPO === 'pocas' && (num(d.buscan) > 0 || (d.buscan === undefined && M.buscan.length))) {
            arreglo.push('<button type="button" class="u-btn" data-ir="buscan" data-dia="' + texto(d.dia || (M.ixEq[a.ID_INSCRIPCION_EQUIPO] || {}).DIA || '') + '">' + (num(d.buscan) > 0 ? (num(d.buscan) === 1 ? 'Ver la que busca equipo' : 'Ver las ' + num(d.buscan) + ' que buscan equipo') : 'Ver quién busca equipo') + '</button>');
          }
          if (a.TIPO === 'duplicada' && d.candidatos && d.candidatos.length) arreglo.push('<button type="button" class="u-btn" data-unir="' + texto(a.ID_JUGADORA) + '">Unir las dos fichas</button>');
          // T0900 · En dos equipos de la misma liga: se cambia de equipo o se da de baja en este.
          if (a.TIPO === 'misma_liga' && a.ID_INSCRIPCION_JUGADORA) arreglo.push('<button type="button" class="u-btn" data-cambiar="' + texto(a.ID_INSCRIPCION_JUGADORA) + '">Cambiar de equipo</button>' +
            '<button type="button" class="u-btn" data-baja-j="' + texto(a.ID_INSCRIPCION_JUGADORA) + '">Dar de baja en este</button>');
          if (a.TIPO === 'telefono' || a.TIPO === 'edad') arreglo.push('<button type="button" class="u-btn" data-editar-j="' + texto(a.ID_JUGADORA) + '">Corregir sus datos</button>');
          if (a.TIPO === 'color_repetido' || a.TIPO === 'nombre_repetido') arreglo.push('<button type="button" class="u-btn" data-editar="' + texto(a.ID_INSCRIPCION_EQUIPO) + '">Cambiar ' + (a.TIPO === 'color_repetido' ? 'el color' : 'el nombre') + '</button>');
          if (a.TIPO === 'tutor' && d.correo) arreglo.push('<span class="aj5-suave">Su tutor: ' + texto([d.tutor, d.correo].filter(Boolean).join(', ')) + '</span>');
        }
        var msg = SOCIO && (a.TIPO === 'dorsal_repetido' || a.TIPO === 'sin_dorsal') && d.mensaje ? '<p class="eq5-msg">' + texto(d.mensaje) + '</p>' : '';
        return '<div class="aj5-toca eq5-aviso"><span><b>' + texto(a.TITULO) + '</b>' + texto(a.DETALLE || '') + '</span>' + msg +
          (arreglo.length || SOCIO ? '<div class="n-botones eq5-arreglo">' + arreglo.join('') +
            (SOCIO ? '<button type="button" class="u-btn u-btn-texto" data-bueno="' + texto(a.ID) + '">Dar por bueno</button><button type="button" class="u-btn u-btn-texto" data-posponer="' + texto(a.ID) + '">Posponer</button>' : '') +
            '</div>' : '') + '</div>';
      }
      function pospuestosHtml(lst) {
        if (!lst.length || !SOCIO) return '';
        return '<details class="eq5-pospuestos"><summary>' + plural(lst.length, 'aviso pospuesto', 'avisos pospuestos') + '</summary>' + lst.map(function (a) {
          return '<div class="aj5-per"><span>' + texto(a.TITULO) + '<small>Hasta el ' + texto(fecha(a.HASTA, true)) + '</small></span><span class="aj5-fin"><button type="button" class="u-btn u-btn-texto" data-deshacer="' + texto(a.ID) + '">Que vuelva ya</button></span></div>';
        }).join('') + '</details>';
      }
      function plantilla(ie) {
        if (SOCIO) return M.jug.filter(function (j) { return j.ID_INSCRIPCION_EQUIPO === ie && !si(j.BUSCA_EQUIPO) && !/^(Baja)/.test(String(j.ESTADO || '')); });
        return (M.plant || []).filter(function (j) { return j.ID_INSCRIPCION_EQUIPO === ie; });
      }
      /** T1192 · Lo que se hace con el equipo, al final de su ficha: filas con su flecha y «Dar de baja», aparte y en rojo. */
      function accionesEquipo(e, baja) {
        var f = function (dato, t) { return '<button type="button" class="aj5-per eq5-ir" ' + dato + '="' + texto(e.ID) + '"><span>' + t + '</span><span class="aj5-fin">' + ICO.flecha + '</span></button>'; };
        var l = (num(e.DEBE) > 0 ? '' : f('data-ir-cobros', 'Sus cobros')) + (!baja && e.ID_LIGA ? f('data-cambiar-liga', 'Cambiar de liga') : '') +
          (!baja && !e.ID_LIGA && e.ESTADO === 'Confirmada' ? f('data-meter-liga', 'Meter en una liga') : '');
        return (l ? '<section class="aj5-ap eq5-acciones" aria-label="Más de este equipo">' + l + '</section>' : '') +
          (baja ? '' : '<section class="aj5-ap eq5-acciones"><button type="button" class="aj5-per eq5-rojo" data-baja="' + texto(e.ID) + '"><span>Dar de baja</span></button></section>');
      }
      function fichaEquipo(e) {
        var h = hoy(), baja = esBaja(e);
        var avs = avisosEquipo(M.act, e.ID), posp = avisosEquipo(pospuestos(M.avisos, h), e.ID);
        var pl = plantilla(e.ID).sort(function (a, b) { return (a.ID_JUGADORA === e.ID_CAPITANA ? -1 : 0) - (b.ID_JUGADORA === e.ID_CAPITANA ? -1 : 0) || (num(a.DORSAL) || 999) - (num(b.DORSAL) || 999); });
        var conCami = pl.filter(function (j) { return /Entregada/.test(String(j.CAMISETA_ESTADO || '')); }).length;
        var estado = baja ? pill('Baja', 'x') : e.ESTADO === 'Solicitada' ? pill('Solicitada', 'pr') : pill(e.ESTADO || 'Confirmado', 'co');
        var fotos = SOCIO ? fotosDe(M.fotos, { equipo: e.ID }) : [];
        return '<div class="aj5-fcab eq5-fcab">' + camiseta(e) + '<div><span class="aj5-cod">' + texto(e.ID_EQUIPO || e.ID) + (SOCIO ? '' : ' ' + texto(e.LIGA || '')) + '</span><h2>' + texto(e.NOMBRE) + '</h2>' + estado + '</div>' +
            (SOCIO ? '<span class="n-botones eq5-fbot"><button type="button" class="u-btn" data-historial="inscripciones_equipos:' + texto(e.ID) + '" aria-label="Quién cambió qué">' + ICO.historial + '</button>' +
              '<button type="button" class="u-btn" data-editar="' + texto(e.ID) + '">' + ICO.lapiz + 'Editar el equipo</button></span>' : '') + '</div>' +
          avs.map(function (a, i) { return avisoHtml(a, i === 0); }).join('') +
          (num(e.DEBE) > 0 ? '<div class="aj5-toca"><span><b>Debe ' + euros(e.DEBE) + '</b>' + texto(e.DEBE_TEXTO || '') + '</span>' +
            (SOCIO ? '<div class="n-botones eq5-arreglo"><button type="button" class="u-btn' + (num(e.VENCIDO) > 0 ? ' u-btn-accion' : '') + '" data-apuntar="' + texto(e.ID) + '">Apuntar cobro</button>' +
              '<button type="button" class="u-btn u-btn-texto" data-ir-cobros="' + texto(e.ID) + '">Ver sus cobros</button></div>' : '') + '</div>' : '') +
          (SOCIO ? ap('Datos', e.LIGA ? 'Liga del ' + String(e.DIA || '').toLowerCase() : 'Sin liga', dl([
              ['Liga', texto(e.LIGA || 'Sin liga')], ['Color', '<span class="eq5-eq">' + sw(e) + texto(e.COLOR || 'Sin color') + '</span>'],
            ].concat(filasCapitana(e), [
              ['Lo lleva', texto(e.RESPONSABLE || '')], ['Pueden', texto(e.DISPONIBILIDAD || '')],
              ['Edad media', num(e.EDAD_MEDIA) ? texto(Math.round(num(e.EDAD_MEDIA)) + ' años') : ''],
              ['Con nosotras', num(e.VETERANIA_MEDIA) ? texto(String(Math.round(num(e.VETERANIA_MEDIA) * 10) / 10).replace('.', ',') + (num(e.VETERANIA_MEDIA) === 1 ? ' temporada' : ' temporadas') + ' de media') : ''],
              ['Busca', si(e.BUSCA_JUGADORAS) ? texto(num(e.CUANTAS_BUSCA) ? plural(num(e.CUANTAS_BUSCA), 'jugadora', 'jugadoras') : 'Jugadoras') : '']
            ])) + (e.COMENTARIOS ? '<blockquote class="eq5-cita">«' + texto(e.COMENTARIOS) + '»<small>' + texto(e.CAPITANA || 'La capitana') + ', al inscribirse</small></blockquote>' : ''))
            : ap('Capitana', '', e.CAPITANA ? '<div class="aj5-per"><span>' + texto(e.VIA === 'Contacto' ? e.A_QUIEN : e.CAPITANA) + (NOTA_VIA[e.VIA] ? '<small>' + NOTA_VIA[e.VIA] + '</small>' : '') + '</span><span class="aj5-fin">' + (e.VIA === 'Grupo' ? '' : wa(e.CAPITANA_TELEFONO, '', 'WhatsApp')) + '</span></div>' : '<p class="aj5-nota">Sin capitana</p>')) +
          (!baja && e.ID_LIGA ? diasNoPuedenHtml(e, h) : '') +
          (SOCIO && !baja ? ap('Fuera de la app', [si(e.GRUPO_CREADO), si(e.EN_XPORTY)].filter(Boolean).length + ' de 2',
            casilla(e.ID, '', 'GRUPO_CREADO', e.GRUPO_CREADO, 'En el grupo de capitanas de WhatsApp') + casilla(e.ID, '', 'EN_XPORTY', e.EN_XPORTY, 'Dado de alta en Xporty', 'Hasta sep. 2027')) : '') +
          ap('Jugadoras', pl.length + (SOCIO && pl.length ? '; ' + conCami + ' con camiseta' : ''), (pl.length ? '<div class="eq5-vest">' + pl.map(function (j) {
            var c = SOCIO ? String(j.CAMISETA_ESTADO || '') : '';
            var bajo = [j.ID_JUGADORA === e.ID_CAPITANA ? '<small class="eq5-capi">Capitana</small>' : '', !j.DORSAL ? '<small class="eq5-pr">Sin dorsal</small>' : c && !/Entregada/.test(c) ? '<small class="eq5-pr">' + texto(c) + '</small>' : '',
              SOCIO && j.DESDE && j.DESDE > (M.temp ? M.temp.FECHA_INICIO : '') && diasEntre(j.DESDE, h) < 60 ? '<small>Desde ' + texto(fecha(j.DESDE, true)) + '</small>' : ''].join('');
            return '<' + (SOCIO ? 'button type="button" data-ir-j="' + texto(j.ID) + '"' : 'div') + ' class="eq5-jug">' + camiseta(e, false, j) + '<span>' + texto(j.NOMBRE) + (j.DORSAL ? '<span class="u-oculto">, dorsal ' + texto(j.DORSAL) + '</span>' : '') + '</span>' + bajo + '</' + (SOCIO ? 'button' : 'div') + '>';
          }).join('') + '</div>' : '<p class="aj5-nota">Aún no se ha inscrito ninguna.</p>')) +
          (SOCIO ? ap('Fotos', fotos.length ? String(fotos.length) : '', '<div class="eq5-fotos">' + fotos.map(function (f) { return foto(f); }).join('') +
            '<button type="button" class="eq5-foto eq5-foto-mas" data-subir="' + texto(e.ID) + '" aria-label="Subir fotos">' + ICO.camara + '</button></div>') : '') +
          (SOCIO && e.NOTAS ? ap('Notas', '', '<p class="eq5-nota">' + texto(e.NOTAS) + '</p>') : '') +
          (SOCIO && (e.FACTURA_NOMBRE || e.FACTURA_NIF) ? ap('Factura', '', dl([['A nombre de', texto(e.FACTURA_NOMBRE || '')], ['NIF', texto(e.FACTURA_NIF || '')], ['Dirección', texto(e.FACTURA_DIRECCION || '')], ['Correo', texto(e.FACTURA_EMAIL || '')]])) : '') +
          pospuestosHtml(posp) +
          (SOCIO ? '' : '<p class="aj5-nota">Sin datos personales ni pagos: eso lo llevan los socios.</p>') +
          (SOCIO ? accionesEquipo(e, baja) : '');
      }

      /**
       * T0832 · Los días que no puede un equipo (caso 49; maqueta https://claude.ai/artifact/85dtmCdzVWLR1dub1gX13P): se leen de
       * la base al abrir su ficha (ligas_dias_no_pueden). El que tiene partido, en ocre y con «Mover».
       */
      function diasNoPuedenHtml(e, h) {
        var l = NOPUEDEN[e.ID];
        if (l === undefined) {
          NOPUEDEN[e.ID] = null;
          ctx.llamar('ligas_dias_no_pueden', [{ equipo: e.ID }]).then(function (r) { NOPUEDEN[e.ID] = r || []; }, function (er) { NOPUEDEN[e.ID] = { error: limpio(er) }; }).then(pintar);
        }
        if (!l) return ap('Días que no pueden', '', '<div class="u-esq" role="status" aria-label="Cargando"><i class="u-esq-t"></i><i class="u-esq-t"></i></div>');
        if (l.error) return ap('Días que no pueden', '', '<p class="aj5-nota">' + texto(l.error) + '</p>');
        return ap('Días que no pueden', l.length ? String(l.length) : '', (l.length ? l.map(function (d) {
          var x = CALC.diaNoPuede(d, h);
          return '<div class="aj5-per eq5-np' + (x.tono === 'suave' ? ' aj5-suave' : '') + '"><span class="eq5-np-f">' + texto(CALC.diaCortoNp(d.fecha)) + '</span>' +
            '<span><b' + (x.tono === 'pr' ? ' class="eq5-pr"' : '') + '>' + texto(x.titulo) + '</b>' + (x.detalle ? '<small>' + texto(x.detalle) + '</small>' : '') + '</span>' +
            '<span class="aj5-fin">' + (x.mover ? '<button type="button" class="u-btn" data-np-mover="' + texto(e.ID + '|' + d.fecha) + '">Mover</button>' : '') +
            (d.fecha >= h && !x.mover ? '<button type="button" class="u-btn u-btn-texto" data-np-quitar="' + texto(e.ID + '|' + d.fecha) + '" aria-label="Quitar el ' + texto(CALC.diaCortoNp(d.fecha)) + '">Quitar el día</button>' : '') + '</span></div>';
        }).join('') : '<p class="aj5-nota">Sin días apuntados. Si la capitana avisa de que un día no pueden, apúntalo aquí y el calendario lo tendrá en cuenta.</p>') +
          '<div class="n-botones"><button type="button" class="u-btn" data-np-anadir="' + texto(e.ID) + '">' + ICO.mas + 'Añadir día</button></div>');
      }
      function releerNoPueden(ie) {
        return ctx.llamar('ligas_dias_no_pueden', [{ equipo: ie }]).then(function (r) { NOPUEDEN[ie] = r || []; }, function () { delete NOPUEDEN[ie]; });
      }
      function formDiaNoPuede(e) {
        formulario('Añadir día', e.NOMBRE + ' no pueden', campo('Día', inp('f-np-dia', '', 'date', ' min="' + hoy() + '" required'), 'Solo los ' + texto(String(e.DIA || 'días de su liga').toLowerCase()) + ', mientras dure su liga.') +
          campo('Motivo (opcional)', inp('f-np-motivo', '', 'text', ' maxlength="140" autocomplete="off"'), 'Lo ven los socios y el gestor, no las rivales.') +
          '<p class="aj5-nota">Antes de que salga el calendario, los 2 primeros no gastan la carta: el calendario no les pone partido. Después, es un aplazamiento.</p>', 'Guardar el día', function () {
            var f = val('f-np-dia');
            if (!f) throw new Error('Elige el día.');
            return ctx.llamar('ligas_dia_no_pueden', [{ equipo: e.ID, fecha: f, motivo: val('f-np-motivo') || null }]).then(function (r) {
              NOPUEDEN[e.ID] = r || [];
              var d = (r || []).filter(function (x) { return x.fecha === f; })[0];
              return d && d.partido ? 'Apuntado: ese día juegan con ' + d.partido.rival + '. Muévelo desde aquí.' : 'Apuntado el ' + CALC.diaCortoNp(f);
            });
          });
      }
      function quitarDiaNoPuede(ie, f) {
        ctx.llamar('ligas_dia_no_pueden_quitar', [{ equipo: ie, fecha: f }]).then(function (r) { NOPUEDEN[ie] = r || []; ctx.aviso('Quitado el ' + CALC.diaCortoNp(f)); pintar(); }, function (er) { ctx.aviso(limpio(er)); });
      }
      /** «Mover»: los días libres en que pueden los dos (ligas_dia_no_pueden_opciones), lo que cuesta y, al acabar, el mensaje a las capitanas. */
      function formMoverNoPuede(e, f) {
        ventana('<form novalidate><h2 id="eq-vt">Mover el partido</h2><div class="aj5-form" id="np-cuerpo">' + window.UN.esqueleto('bloques', ['t', 52, 52, 52], 'Buscando huecos…') + '</div>' + pie('Mover') + '</form>', function () {
          var fo = vent.querySelector('form'), btn = fo.querySelector('[type=submit]'), cuerpo = vent.querySelector('#np-cuerpo'), O = null;
          btn.disabled = true;
          ctx.llamar('ligas_dia_no_pueden_opciones', [{ equipo: e.ID, fecha: f }]).then(function (r) {
            O = r; var p = r.partido, ops = r.opciones || [], c = CALC.cartaNoPuede(r.carta);
            cuerpo.innerHTML = '<p class="u-nota"><b>' + texto(p.local + ' – ' + p.visitante) + '</b><br>Jornada ' + texto(p.jornada) + ', ' + texto(CALC.diaCortoNp(p.fecha)) + (p.hora ? ' a las ' + texto(p.hora) : '') + '. ' + texto(e.NOMBRE) + ' no pueden.</p>' +
              (ops.length ? '<fieldset class="u-campo"><legend class="u-etiqueta">Se juega</legend>' + radios('f-np-op', ops.map(function (o, i) {
                return [i, CALC.diaCortoNp(o.fecha) + ', ' + o.hora + (o.campo ? ', ' + o.campo : ''), o.arbitro ? 'Pita ' + o.arbitro : 'Sin árbitro: ponlo luego en Ligas'];
              }), 0) + '<small class="aj5-ayuda">Solo los días en que pueden los dos equipos y hay campo libre.</small></fieldset>' +
                '<div class="aj5-toca"><span><b' + (c.tono === 'pr' ? ' class="eq5-pr"' : '') + '>' + texto(c.texto) + '</b></span></div>'
                : '<div class="aj5-vacio"><b>No hay ningún día libre</b><span>Hasta el final de la competición no hay un día en que puedan los dos y haya campo. Aplázalo en Ligas.</span></div>');
            if (ops.length) { btn.textContent = 'Mover al ' + CALC.diaCortoNp(ops[0].fecha); btn.disabled = false; }
          }, function (er) { cuerpo.innerHTML = ''; verError(limpio(er)); });
          fo.onchange = function () { var o = O && O.opciones[Number(marcado('f-np-op'))]; if (o) btn.textContent = 'Mover al ' + CALC.diaCortoNp(o.fecha); };
          fo.onsubmit = function (ev) {
            ev.preventDefault();
            var o = O && O.opciones[Number(marcado('f-np-op'))];
            if (!o) return;
            btn.disabled = true; btn.textContent = 'Moviendo…'; verError('');
            ctx.llamar('ligas_dia_no_pueden_mover', [{ equipo: e.ID, fecha: f, dia: o.fecha, hueco: o.hueco }]).then(function () {
              PARTIDOS = null;
              return releerNoPueden(e.ID).then(function () {
                var p = O.partido, msg = CALC.mensajeMovido(e.NOMBRE, p, o);
                var caps = [p.id_local, p.id_visitante].map(function (id) { return M.ixEq[id]; }).filter(function (x) { return x && (x.CAPITANA_TELEFONO || x.VIA === 'Grupo'); });
                ventana('<div><h2 id="eq-vt">Movido al ' + texto(CALC.diaCortoNp(o.fecha)) + '</h2><p class="u-nota">' + texto(p.local + ' – ' + p.visitante + ', a las ' + o.hora + (o.campo ? ' en ' + o.campo : '')) + '.</p>' +
                  (caps.length ? '<p class="eq5-msg">' + texto(msg) + '</p><div class="n-botones">' + caps.map(function (x) { return escribir(x.VIA, x.CAPITANA_TELEFONO, msg, 'Avisar a ' + x.NOMBRE); }).filter(function (x, i, l) { return l.indexOf(x) === i; }).join('') + '</div>'
                    : '<p class="aj5-nota">Avisa a las dos capitanas y al árbitro.</p>') +
                  '<div class="n-botones"><button type="button" class="u-btn" data-cerrar>Cerrar</button></div></div>');
                pintar();
              });
            }, function (er) { btn.disabled = false; btn.textContent = 'Mover al ' + CALC.diaCortoNp(o.fecha); verError(limpio(er)); });
          };
        });
      }

      /* ---------- Jugadoras ---------- */

      function htmlJugadoras() {
        var lst = filtrarJugadoras(M.jug.filter(function (j) { return !si(j.BUSCA_EQUIPO) || S.busca; }), S.FJ, S.busca);
        var grupos = gruposJugadoras(lst, M.act, S.FJ);
        var hJ = hoy();
        var l = lista([{ t: 'Jugadora' }, { t: 'Equipo', m: 1 }, { t: 'Edad', r: 1 }, { t: 'Qué pasa', m: 1 }], grupos, function (j) {
          var e = M.ixEq[j.ID_INSCRIPCION_EQUIPO], av = avisosJugadora(M.act, j)[0];
          var eqTxt = si(j.BUSCA_EQUIPO) ? '<span class="aj5-suave">Busca equipo</span>' : texto(j.EQUIPO || (e && e.NOMBRE) || '') + (j.DORSAL ? '' : '<span class="u-oculto">, sin dorsal</span>');
          var ed = j.EDAD != null && j.EDAD !== '' ? j.EDAD : edad(j.FECHA_NACIMIENTO, hJ);
          return '<tr tabindex="0" data-sel="' + texto(j.ID) + '"' + (S.sel === j.ID ? ' aria-current="true"' : '') + '>' +
            '<td class="u-tabla-t">' + window.UN.fila({ imagen: si(j.BUSCA_EQUIPO) ? camiseta(null, true) : camisetaJ(j, true), nombre: texto(j.NOMBRE) + (j.DORSAL && !si(j.BUSCA_EQUIPO) ? '<span class="u-oculto">, dorsal ' + texto(j.DORSAL) + '</span>' : ''),
              linea: '<span class="aj5-movil">' + texto(si(j.BUSCA_EQUIPO) ? 'Busca equipo' : j.EQUIPO || '') + '</span>', mas: av ? '<small class="aj5-movil eq5-motivo">' + texto(av.TITULO) + '</small>' : '' }) + '</td>' +
            '<td class="eq5-pc">' + eqTxt + '</td><td class="num">' + texto(ed == null ? '' : ed) + '</td>' +
            '<td class="eq5-pc">' + (av ? '<span class="eq5-pr">' + texto(av.TITULO) + '</span>' : j.DESDE && diasEntre(j.DESDE, hJ) < 30 ? '<span class="aj5-suave">Entró el ' + texto(fecha(j.DESDE, true)) + '</span>' : '') + '</td></tr>';
        }, M.jug.length ? vacio('Ninguna jugadora con estos filtros', '', '<div class="n-botones"><button type="button" class="u-btn" data-quitar-todo>Quitar filtros</button></div>')
          : vacio('Aún no hay jugadoras', 'Se inscriben con el enlace de su equipo.'));
        var j = M.jug.filter(function (x) { return x.ID === S.sel; })[0];
        return marco(l, j ? fichaJugadora(j) : '');
      }
      function fichaJugadora(j) {
        var h = hoy();
        var suyas = M.jug.filter(function (x) { return x.ID_JUGADORA && x.ID_JUGADORA === j.ID_JUGADORA && !si(x.BUSCA_EQUIPO); });
        var avs = avisosJugadora(M.act, j), posp = avisosJugadora(pospuestos(M.avisos, h), j);
        var ed = edad(j.FECHA_NACIMIENTO, h);
        var fotos = fotosDe(M.fotos, { jugadora: j.ID_JUGADORA });
        // T0906 · Las camisetas ya en su mano de los equipos que ha dejado: a recuperar (Camisetas).
        // Su camiseta de ahora: la del equipo en que está (si se abre la fila de un equipo que dejó, la del de ahora).
        var viejas = SOCIO ? suyas.filter(function (x) { return esBajaJ(x) && /^(Preparada|Entregada|No aparece)$/.test(String(x.CAMISETA_ESTADO || '')); }) : [];
        var jc = esBajaJ(j) ? suyas.filter(function (x) { return !esBajaJ(x); })[0] || null : j;
        var cami = SOCIO && jc && jc.CAMISETA_ESTADO ? (ctx.secciones || []).some(function (s) { return s.id === 'CAMISETAS'; }) && jc.ID_CAMISETA
          ? '<a class="aj5-per eq5-ir" href="?s=camisetas&ficha=' + encodeURIComponent(jc.ID_CAMISETA) + '" data-sx="CAMISETAS"><span>' + texto(camisetaTxt(jc)) + '</span><span class="aj5-fin eq5-pr">' + texto(jc.CAMISETA_ESTADO) + ' ' + ICO.flecha + '</span></a>'
          : '<div class="aj5-per"><span>' + texto(camisetaTxt(jc)) + '</span><span class="aj5-fin eq5-pr">' + texto(jc.CAMISETA_ESTADO) + '</span></div>' : '';
        return '<div class="aj5-fcab eq5-fcab">' + (si(j.BUSCA_EQUIPO) ? '' : camisetaJ(j)) + '<div><span class="aj5-cod">' + texto(j.ID_JUGADORA || j.ID) + '</span><h2>' + texto(j.NOMBRE) + '</h2>' + (si(j.BUSCA_EQUIPO) ? pill('Busca equipo', 'ni') : '') + '</div>' +
            // T0959 · «Ver su área»: lo que ve ella, para mirar (solo socias; la base tampoco deja a nadie más).
            '<span class="n-botones eq5-fbot">' + (j.ID_JUGADORA && SOCIO ? '<button type="button" class="u-btn" data-ver-area="' + texto(j.ID_JUGADORA) + '">Ver su área</button>' : '') +
            (j.ID_JUGADORA ? '<button type="button" class="u-btn" data-historial="jugadoras:' + texto(j.ID_JUGADORA) + '" aria-label="Quién cambió qué">' + ICO.historial + '</button>' : '') +
            (j.ID_JUGADORA ? '<button type="button" class="u-btn" data-editar-j="' + texto(j.ID_JUGADORA) + '">' + ICO.lapiz + 'Editar la jugadora</button>' : '') + '</span></div>' +
          avs.map(function (a, i) { return avisoHtml(a, i === 0); }).join('') +
          (suyas.length ? ap('Equipos', '', equiposDe(suyas)) : '') +
          (cami || viejas.length ? ap('Camiseta', '', (cami || '') + viejas.map(function (x) {
            return '<div class="aj5-per aj5-baja"><span>' + texto(camisetaTxt(x)) + '<small>' + texto('De ' + (x.EQUIPO || 'su equipo de antes')) + '</small></span><span class="aj5-fin">' + pill('A recuperar', 'pr') + '</span></div>';
          }).join('')) : '') +
          ap('Datos', 'solo socios', dl([
            ['Nacimiento', j.FECHA_NACIMIENTO ? texto(fecha(j.FECHA_NACIMIENTO) + (ed != null ? ', ' + ed + ' años' : '')) : ''],
            [texto(j.TIPO_DOCUMENTO || 'Documento'), j.NUM_DOCUMENTO ? '<button type="button" class="eq5-doc" data-doc>' + texto(S.verDoc ? j.NUM_DOCUMENTO : tapar(j.NUM_DOCUMENTO)) + '</button>' : ''],
            ['Teléfono', wa(j.TELEFONO)], ['Correo', texto(j.EMAIL || '')],
            ['Escribirle en', j.IDIOMA && !/^Castellano$/i.test(j.IDIOMA) ? texto(j.IDIOMA) : ''],
            ['Con nosotras', texto(veterania(j.TEMPORADAS, h))]
          ])) +
          (si(j.BUSCA_EQUIPO) ? '' : ap('Lo que aceptó', j.DESDE ? 'el ' + fecha(j.DESDE, true) : '', acepto(j, h).map(function (x) {
            return '<div class="aj5-per eq5-acepto' + (x.no ? ' no' : '') + '"><span class="eq5-si' + (x.si ? ' on' : '') + '" aria-label="' + (x.si ? 'Sí' : 'No') + '"></span><span>' + texto(x.t) + '</span>' + (x.d ? '<span class="aj5-fin aj5-suave">' + texto(x.d) + '</span>' : '') + '</div>';
          }).join(''))) +
          (si(j.BUSCA_EQUIPO) ? '' : ap('Fuera de la app', '', casilla('', j.ID, 'EN_XPORTY', j.EN_XPORTY, 'Dada de alta en Xporty') + casilla('', j.ID, 'EN_CONTACTOS_GOOGLE', j.EN_CONTACTOS_GOOGLE, 'Guardada en Contactos de Google'))) +
          ap('Fotos', fotos.length ? fotos.length + (publicable(j, h) ? '' : ', no se publica' + (fotos.length > 1 ? 'n' : '')) : '', '<div class="eq5-fotos">' + fotos.map(function (f) { return foto(f); }).join('') +
            (j.ID_JUGADORA ? '<button type="button" class="eq5-foto eq5-foto-mas" data-subir-j="' + texto(j.ID_JUGADORA) + '" aria-label="Subir una foto">' + ICO.camara + '</button>' : '') + '</div>') +
          (j.NOTAS ? ap('Notas internas', '', '<p class="eq5-nota">' + texto(j.NOTAS) + '</p>') : '') +
          pospuestosHtml(posp);
      }
      function esBajaJ(x) { return String(x && x.ESTADO || '') === 'Baja'; }
      /** T0906 · Sus equipos: los de ahora con Dorsal, Cambiar de equipo y Dar de baja (en rojo, la última); los que ha dejado, en gris. */
      function equiposDe(suyas) {
        return suyas.slice().sort(function (a, b) { return esBajaJ(a) - esBajaJ(b) || String(b.DESDE || '').localeCompare(String(a.DESDE || '')); }).map(function (x) {
          if (esBajaJ(x)) return '<div class="aj5-per aj5-baja"><span>' + texto(x.EQUIPO || '') + ' ' + pill('Baja', 'x') + '<small>' + texto([x.LIGA, 'lo jugado allí se queda'].filter(Boolean).join(', ')) + '</small></span></div>';
          var e = M.ixEq[x.ID_INSCRIPCION_EQUIPO] || {};
          return '<div class="aj5-per eq5-jeq"><span>' + texto((x.EQUIPO || '') + (x.DORSAL ? ', dorsal ' + x.DORSAL : '')) + (e.ID_CAPITANA && e.ID_CAPITANA === x.ID_JUGADORA ? ' <small class="eq5-peq">capitana</small>' : '') +
            '<small>' + texto([x.LIGA, x.DESDE ? 'desde ' + fecha(x.DESDE, true) : ''].filter(String).join(', ')) + '</small></span>' +
            '<span class="aj5-fin"><button type="button" class="u-btn u-btn-texto" data-dorsal="' + texto(x.ID) + '">Dorsal</button><button type="button" class="u-btn u-btn-texto" data-cambiar="' + texto(x.ID) + '">Cambiar de equipo</button>' +
            '<button type="button" class="u-btn u-btn-texto eq5-rojo" data-baja-j="' + texto(x.ID) + '">Dar de baja</button></span></div>';
        }).join('');
      }
      function camisetaTxt(j) { var e = M.ixEq[j.ID_INSCRIPCION_EQUIPO]; return [e && e.COLOR, j.DORSAL, j.TALLA ? 'talla ' + j.TALLA : ''].filter(function (x) { return x !== '' && x != null; }).join(', ') || 'Su camiseta'; }

      /* ---------- Fotos sin vincular, Buscan equipo y Por revisar ---------- */

      function cabSub(t, n) { return '<div class="eq5-sub"><button type="button" class="u-btn u-btn-texto aj5-atras" data-ir="equipos">' + ICO.atras + 'Equipos</button><h2>' + texto(t) + '</h2>' + (n ? '<span class="aj5-suave">' + n + '</span>' : '') + '</div>'; }
      function htmlFotos() {
        var l = M.sinVincular;
        var subir = '<div class="n-botones"><button type="button" class="u-btn" data-subir="">' + ICO.camara + 'Subir fotos</button></div>';
        if (!l.length) return cabSub('Fotos sin vincular') + vacio('Todas las fotos tienen dueña', 'Las que subas con el nombre de la jugadora o del equipo en el archivo se vinculan solas.', subir);
        if (S.fotoI >= l.length) S.fotoI = 0;
        var f = l[S.fotoI];
        var cands = candidatasFoto(f, M.jug, S.fotoQ);
        return cabSub('Fotos sin vincular', (S.fotoI + 1) + ' de ' + l.length) + '<div class="eq5-fotosv">' + foto(f, true) +
          '<div><p class="aj5-nota">' + texto(f.MOTIVO || 'No casa con ningún nombre.') + '</p>' +
          '<label class="aj5-busca"><span class="u-oculto">Buscar jugadora</span><input type="search" id="eq-fotoq" placeholder="Nombre, equipo o dorsal" autocomplete="off" value="' + texto(S.fotoQ) + '"></label>' +
          '<section class="aj5-ap">' + (cands.length ? cands.map(function (j) {
            return '<div class="aj5-per"><span class="eq5-eq">' + camisetaJ(j, true) + '<span>' + texto(j.NOMBRE) + '<small>' + texto((j.EQUIPO || '') + (j.DORSAL ? ', ' + j.DORSAL : '')) + '</small></span></span>' +
              '<span class="aj5-fin"><button type="button" class="u-btn" data-es-ella="' + texto(j.ID_JUGADORA) + '">Es ella</button></span></div>';
          }).join('') : '<p class="aj5-nota">' + (S.fotoQ ? 'Nadie con ese nombre.' : 'Escribe su nombre o su equipo.') + '</p>') + '</section>' +
          '<div class="n-botones"><button type="button" class="u-btn u-btn-texto" data-es-equipo>Es del equipo</button><button type="button" class="u-btn u-btn-texto" data-saltar>Saltar</button>' +
          '<button type="button" class="u-btn u-btn-texto" data-quitar-foto="' + texto(f.ID) + '">Quitarla</button></div>' + subir + '</div></div>';
      }
      function htmlBuscan() {
        var dias = {};
        M.buscan.forEach(function (b) { DIAS.forEach(function (d) { if (norm(b.DISPONIBILIDAD).indexOf(norm(d)) >= 0) dias[d] = 1; }); });
        var l = M.buscan.filter(function (b) { return !S.buscanDia || norm(b.DISPONIBILIDAD).indexOf(norm(S.buscanDia)) >= 0 || !b.DISPONIBILIDAD; })
          .sort(function (a, b) { return String(a.FECHA).localeCompare(String(b.FECHA)); });
        var hB = hoy();
        return cabSub('Buscan equipo', M.buscan.length) +
          '<label class="aj5-temp eq5-dia"><span class="u-etiqueta">Pueden</span><select id="eq-buscan-dia">' + opciones(DIAS.filter(function (d) { return dias[d]; }), S.buscanDia, 'Cualquier día') + '</select></label>' +
          (l.length ? '<section class="aj5-ap">' + l.map(function (b) {
            var ed = b.EDAD != null && b.EDAD !== '' ? b.EDAD : '';
            return '<button type="button" class="aj5-per eq5-ir" data-colocar="' + texto(b.ID) + '"><span>' + texto(b.NOMBRE) + '<small>' + texto([si(b.PORTERA) ? 'Portera' : ed ? ed + ' años' : '', b.NIVEL ? 'nivel ' + b.NIVEL : '', b.DISPONIBILIDAD || '', b.FECHA ? 'desde el ' + fecha(b.FECHA, true) : ''].filter(String).join(', ')) + '</small></span>' +
              (b.INTERESA ? '<span class="aj5-fin aj5-suave">Le interesa<br>' + texto(b.INTERESA) + '</span>' : '<span class="aj5-fin">' + ICO.flecha + '</span>') + '</button>';
          }).join('') + '</section>' : vacio('Nadie busca equipo' + (S.buscanDia ? ' los ' + S.buscanDia.toLowerCase() : ''), 'Las que se apunten a «Busco equipo» salen aquí.'));
      }
      function htmlRevisar() {
        return cabSub('Por revisar', M.revisar.length) + (M.revisar.length ? M.revisar.map(function (r, n) {
          var ops = r.OPCIONES;
          if (typeof ops === 'string') { try { ops = JSON.parse(ops); } catch (e) { ops = []; } }
          return '<section class="aj5-ap eq5-revisar"><h3>' + texto(r.TITULO) + ' <span>' + texto(fecha(r.FECHA, true)) + '</span></h3><p>' + texto(detalleRevision(r.DETALLE)) + '</p>' +
            '<div class="n-botones aj5-bots">' + (ops || []).map(function (o, i) {
              return '<button type="button" class="u-btn' + (n === 0 && i === 0 ? ' u-btn-accion' : '') + '" data-revision="' + texto(r.ID) + '" data-valor="' + texto(o.valor) + '">' + texto(o.texto) + '</button>';
            }).join('') + '</div></section>';
        }).join('') : vacio('Nada por revisar', 'Lo que llega de la inscripción y no se decide solo sale aquí.'));
      }

      /* ---------- Cobros (T0821) ---------- */

      function htmlCobros() {
        if (!M.temp) return vacio('No hay ninguna temporada', 'Los cobros son de una temporada: créala en Temporada.');
        if (!M.cobListo && cobrosFallo) return vacio('No se han podido traer los cobros', cobrosFallo, '<button type="button" class="u-btn" data-cob-otra>Volver a buscar los cobros</button>');
        if (!M.cobListo) { cargarCobros(); return window.UN.esqueleto('bloques', [62, 't', 52, 52, 52], 'Buscando los cobros…'); }
        var h = hoy(), grupos = gruposCobros(M.pend, h, S.FC.que, S.busca);
        var cab = [{ t: 'Equipo' }, { t: 'Qué', m: 1 }, { t: 'Cuándo', m: 1 }, { t: 'Importe', r: 1 }];
        var l;
        if (!grupos.length) {
          l = '<div class="aj5-lista">' + (M.pend.length ? vacio('Nada con estos filtros', '', '<div class="n-botones"><button type="button" class="u-btn" data-quitar-todo>Quitar filtros</button></div>')
            : vacio('Nadie debe nada', 'Cuando un equipo se inscribe, su señal sale aquí hasta que la paga.')) + '</div>';
        } else {
          l = '<div class="aj5-lista"><table class="u-tabla aj5-t eq5-t"><thead><tr>' + cab.map(function (c) { return '<th class="' + (c.r ? 'num' : '') + (c.m ? ' eq5-pc' : '') + '">' + c.t + '</th>'; }).join('') +
            '</tr></thead><tbody>' + grupos.map(function (g) {
              var ver = g.clave === 'piden' || S.masC[g.clave] || S.busca ? g.filas : g.filas.slice(0, 8);
              return '<tr class="aj5-grp"><td colspan="4">' + texto(g.titulo) + ' (' + g.filas.length + ')</td></tr>' + ver.map(function (p) {
                var rojo = g.clave === 'piden' && /^(senal|resto|camisetas|sancion)$/.test(p.TIPO);
                var imp = p.TIPO === 'devolver' ? 'Devolver ' + euros(p.IMPORTE) : p.TIPO === 'de_mas' ? 'De más ' + euros(p.IMPORTE) : euros(p.IMPORTE);
                return '<tr tabindex="0" data-sel="' + texto(p.ID_INSCRIPCION_EQUIPO) + '"' + (S.sel === p.ID_INSCRIPCION_EQUIPO ? ' aria-current="true"' : '') + '>' +
                  '<td class="u-tabla-t"><b>' + texto(p.EQUIPO) + '</b> <small class="eq5-peq">' + texto(p.DONDE || '') + '</small>' +
                  '<small class="aj5-movil">' + texto(p.QUE) + '</small><small class="aj5-movil"><span class="' + (rojo ? 'aj5-debe' : '') + '">' + texto(cuandoCobro(p, h)) + '</span></small></td>' +
                  '<td class="eq5-pc">' + texto(p.QUE) + '</td><td class="eq5-pc' + (rojo ? ' aj5-debe' : '') + '">' + texto(cuandoCobro(p, h)) + '</td>' +
                  '<td class="num' + (/^(devolver|de_mas)$/.test(p.TIPO) ? ' eq5-pr' : rojo ? ' aj5-debe' : '') + '">' + texto(imp) + '</td></tr>';
              }).join('') + (ver.length < g.filas.length ? '<tr><td colspan="4"><button type="button" class="u-btn u-btn-texto" data-mas-c="' + g.clave + '">y ' + (g.filas.length - ver.length) + ' más</button></td></tr>' : '');
            }).join('') + '</tbody></table></div>';
        }
        return marco(l, S.sel && (M.cobEq[S.sel] || M.ixEq[S.sel]) ? fichaCobros(S.sel) : '');
      }
      function partePer(t, valor, fin, cls) { return '<div class="aj5-per"><span>' + t + (valor ? '<small>' + valor + '</small>' : '') + '</span><span class="aj5-fin ' + (cls || '') + '">' + fin + '</span></div>'; }
      function fichaCobros(id) {
        var e = M.cobEq[id], eq = M.ixEq[id] || {}, h = hoy();
        var pend = M.pend.filter(function (p) { return p.ID_INSCRIPCION_EQUIPO === id; });
        var cobs = M.cobros.filter(function (c) { return c.ID_INSCRIPCION_EQUIPO === id; }).sort(function (a, b) { return String(a.FECHA).localeCompare(String(b.FECHA)) || String(a.ID).localeCompare(String(b.ID)); });
        var nombre = (e && e.NOMBRE) || eq.NOMBRE || id, estado = (e && e.ESTADO) || eq.ESTADO;
        var pillE = /^Baja/.test(String(estado || '')) ? pill('Baja', 'x') : estado === 'Solicitada' ? pill('Solicitada', 'pr') : pill(estado || 'Confirmada', 'co');
        var html = '<div class="aj5-fcab"><div><span class="aj5-cod">' + texto([(e && e.COMPETICION) || eq.COMPETICION, eq.ID_EQUIPO || (e && e.ID_EQUIPO)].filter(Boolean).join(', ')) + '</span><h2>' + texto(nombre) + '</h2>' + pillE + '</div>' +
          '<span class="n-botones eq5-fbot"><button type="button" class="u-btn" data-ir-equipo="' + texto(id) + '">Ver el equipo</button></span></div>';
        if (!e) {
          return html + '<p class="aj5-nota">' + texto(nombre) + ' juega una competición incluida en otra: no paga aquí.</p>' +
            (pend.length ? ap('Sanciones', '', pend.map(function (p) { return partePer(texto(p.QUE), 'Se cobra en Ligas', texto(euros(p.IMPORTE)), 'aj5-debe'); }).join('')) : '');
        }
        var deMas = pend.filter(function (p) { return p.TIPO === 'de_mas'; });
        var senalP = pend.filter(function (p) { return p.TIPO === 'senal'; })[0];
        var baja = /^Baja/.test(String(e.ESTADO || ''));
        // T0905 · De baja a mitad: qué se le cobra y cambiarlo (sin confirmar: el importe nuevo se ve al momento y se puede volver).
        var cb = baja ? e.COBRO_BAJA : '', lj = cb === 'Lo jugado', comp = num(e.COMPENSADO) || 0;
        var deMasJ = lj ? Math.round((num(e.SENAL_PAGADA) + num(e.INSCRIPCION_PAGADA) - num(e.JUGADO)) * 100) / 100 : 0;
        if (cb) {
          html += '<div class="aj5-toca"><span><b>De baja: cobráis ' + (lj ? 'lo jugado' : 'todo') + '</b>' +
            texto(lj ? (num(e.PERDONADO) > 0 ? 'Se perdonan ' + euros(e.PERDONADO) + ' de inscripción.' + (deMasJ > 0 ? ' ' : '') : '') + (!(num(e.PERDONADO) > 0) || deMasJ > 0 ? 'Ya habían pagado ' + euros(num(e.SENAL_PAGADA) + num(e.INSCRIPCION_PAGADA)) + ' y lo jugado son ' + euros(e.JUGADO) + (e.SENAL_BAJA !== 'Devolver' ? ': lo pagado se queda.' : comp > 0 ? ': la diferencia se descuenta de lo que debe.' : ': se devuelve la diferencia.') : '')
              : 'La inscripción entera, aunque no juegue más.') + '</span>' +
            '<div class="n-botones eq5-arreglo"><button type="button" class="u-btn u-btn-texto" data-cobro-baja="' + texto(id) + '" data-valor="' + (lj ? 'Todo' : 'Lo jugado') + '">' + (lj ? 'Cobrar todo' : 'Cobrar lo jugado') + '</button>' +
            (deMasJ > 0 && e.SENAL_BAJA !== 'Devolver' ? '<button type="button" class="u-btn u-btn-texto" data-senal-baja="' + texto(id) + '" data-valor="Devolver">' + texto(devolverTxt(compensa(e, deMasJ))) + '</button>' : '') +
            // T1056 · Todo descontado: sin nada por devolver, «Que se quede» va aquí.
            (comp > 0 && e.SENAL_BAJA === 'Devolver' && !(num(e.POR_DEVOLVER) > 0) && !num(e.DEVUELTO) ? '<button type="button" class="u-btn u-btn-texto" data-senal-baja="' + texto(id) + '" data-valor="Se queda">No descontarlo</button>' : '') + '</div></div>';
        }
        // Lo que pide algo, arriba.
        if (deMas.length) {
          var t = deMas.reduce(function (x, p) { return x + num(p.IMPORTE); }, 0), dos = deMas.some(function (p) { return p.QUE === 'Señal pagada dos veces'; });
          var deSenal = cobs.filter(function (c) { return !c.ANULADO && c.PARA === 'Señal'; });
          html += '<div class="aj5-toca eq5-aviso"><span><b>' + (dos ? 'Han pagado ' + euros(num(e.SENAL_PAGADA) + t) + ' de señal' : 'Han pagado ' + euros(t) + ' de más') + '</b>' +
            texto(dos ? (deSenal.length > 1 ? deSenal.length + ' pagos de la señal: ' + deSenal.map(function (c) { return euros(c.IMPORTE) + ' el ' + fecha(c.FECHA, true); }).join(' y ') + '. ' : '') + 'La señal es de ' + euros(e.SENAL) + '.'
              : 'Han pagado más de lo que debían.') + '</span>' +
            '<div class="eq5-radios eq5-dm" role="radiogroup">' +
              '<label class="eq5-radio"><input type="radio" name="dm" value="A cuenta" checked><span>Dejarlos a cuenta' + (num(e.DEBE) > 0 ? ' del resto' : '') + (num(e.DEBE) > 0 ? '<small>Debe ' + texto(euros(e.DEBE)) + '</small>' : '<small>Cubren lo siguiente que deba (una camiseta)</small>') + '</span></label>' +
              '<label class="eq5-radio"><input type="radio" name="dm" value="Devolver"><span>Devolverlos<small>' + (cb && num(e.DEBE) > 0 ? 'Se descuentan primero de lo que debe' : 'Salen por devolver hasta que apuntes la devolución') + '</small></span></label></div>' +
            '<div class="n-botones eq5-arreglo"><button type="button" class="u-btn u-btn-accion" data-de-mas="' + texto(id) + '" data-importe="' + t + '">Dejar ' + texto(euros(t)) + ' a cuenta</button></div></div>';
        }
        if (num(e.POR_DEVOLVER) > 0) {
          html += '<div class="aj5-toca eq5-aviso"><span><b>Por devolver ' + euros(e.POR_DEVOLVER) + '</b>' +
            texto(baja && e.SENAL_BAJA === 'Devolver' ? (lj ? 'Se dio de baja y pagaron más que lo jugado: se devuelve la diferencia.' : 'Se dio de baja y su señal se devuelve.') : 'Lo que pagaron de más.') + (comp > 0 ? texto(' Ya descontados ' + euros(comp) + ' que debía.') : '') + texto(devuelveCon(e)) + '</span>' +
            '<div class="n-botones eq5-arreglo"><button type="button" class="u-btn u-btn-accion" data-devolver="' + texto(id) + '">Apuntar la devolución</button>' +
            (baja && e.SENAL_BAJA === 'Devolver' && !num(e.DEVUELTO) ? '<button type="button" class="u-btn u-btn-texto" data-senal-baja="' + texto(id) + '" data-valor="Se queda">Que se quede</button>' : '') + '</div></div>';
        } else if (baja && !cb && num(e.SENAL_PAGADA) > 0) {
          html += '<div class="aj5-toca"><span><b>Su señal (' + euros(e.SENAL_PAGADA) + ') se queda</b>Se dio de baja: la señal no se devuelve salvo que lo digáis. En Economía va aparte.</span>' +
            '<div class="n-botones eq5-arreglo"><button type="button" class="u-btn u-btn-texto" data-senal-baja="' + texto(id) + '" data-valor="Devolver">Devolverla</button></div></div>';
        }
        if (senalP && e.ESTADO === 'Solicitada') {
          var venc = senalP.VENCE && senalP.VENCE < h;
          html += '<div class="aj5-toca eq5-aviso"><span><b>Falta la señal: ' + euros(senalP.IMPORTE) + '</b>' +
            texto((venc ? 'Venció el ' : 'Vence el ') + fecha(senalP.VENCE, true) + '. La plaza no se pierde sola: decidís vosotras.' +
              (e.RECORDATORIO_SENAL ? ' Recordada el ' + fecha(e.RECORDATORIO_SENAL, true) + '.' : '') + (e.AVISO_SENAL ? ' Aviso a ' + (e.RESPONSABLE || 'los socios') + ' el ' + fecha(e.AVISO_SENAL, true) + '.' : '')) + '</span>' +
            '<div class="n-botones eq5-arreglo"><button type="button" class="u-btn' + (venc ? ' u-btn-accion' : '') + '" data-mensaje="senal" data-ie="' + texto(id) + '">Recordar la señal</button>' +
            '<button type="button" class="u-btn u-btn-texto" data-sin-senal="' + texto(id) + '">Confirmar sin señal</button></div></div>';
        }
        if (si(e.FACTURABLE)) {
          html += '<div class="aj5-toca"><span><b>Pidió factura y ha pagado la inscripción</b>A nombre de ' + texto(e.FACTURA_NOMBRE || '') + (e.FACTURA_NIF ? ' (' + texto(e.FACTURA_NIF) + ')' : '') + '. La señal no va en ella; las camisetas pagadas, sí.</span>' +
            '<div class="n-botones eq5-arreglo"><button type="button" class="u-btn u-btn-accion" data-facturar="' + texto(id) + '">Emitir la factura</button></div></div>';
        }
        // Lo que debe, por partes.
        var lineas = '';
        // T0901 · Solo en lista de espera: no se le pide nada hasta que le den liga.
        var esp = si(e.ESPERA);
        if (num(e.SENAL) > 0) lineas += partePer('Señal', 'Sin IVA' + (e.SIN_SENAL ? '. Confirmado sin ella: ' + texto(e.SIN_SENAL) : ''),
          num(e.SENAL_PAGADA) >= num(e.SENAL) ? 'Pagada, ' + texto(euros(e.SENAL)) : esp ? 'Se pide al darle liga' : 'Faltan ' + texto(euros(num(e.SENAL) - num(e.SENAL_PAGADA))) + ' de ' + texto(euros(e.SENAL)),
          num(e.SENAL_PAGADA) >= num(e.SENAL) || esp ? 'aj5-suave' : 'aj5-debe');
        if (si(e.SIN_TARIFA) || si(e.FALTA_IVA)) lineas += partePer('Inscripción', '', si(e.SIN_TARIFA) ? 'Sin precio: ponlo en Temporada, en su competición' : 'Falta el IVA de su precio (en Temporada)', 'eq5-pr');
        else if (num(e.INSCRIPCION) > 0 && lj) lineas += partePer('Inscripción, lo jugado',
          texto(euros(e.JUGADO) + ' de ' + euros(num(e.INSCRIPCION) - num(e.DESCUENTO)) + ': ' + num(e.BAJA_JUGADOS) + ' de ' + num(e.BAJA_PARTIDOS) + ' partidos' + (num(e.DESCUENTO) ? ', con su descuento' : '') + (num(e.SENAL) ? '; la señal, dentro' : '')) +
            '<span class="eq5-jugado" aria-hidden="true"><i style="width:' + Math.round(100 * num(e.BAJA_JUGADOS) / Math.max(1, num(e.BAJA_PARTIDOS))) + '%"></i></span>',
          num(e.INSCRIPCION_PAGADA) >= num(e.RESTO) ? 'Pagada' : 'Faltan ' + texto(euros(num(e.RESTO) - num(e.INSCRIPCION_PAGADA))) + ' de ' + texto(euros(e.RESTO)), num(e.INSCRIPCION_PAGADA) >= num(e.RESTO) ? 'aj5-suave' : '');
        else if (num(e.INSCRIPCION) > 0) lineas += partePer('Inscripción', texto(euros(e.INSCRIPCION) + ' con IVA' + (num(e.DESCUENTO) ? ', menos ' + euros(e.DESCUENTO) + ' de descuento' : '') + (num(e.SENAL) ? '; la señal, aparte' : '')),
          num(e.INSCRIPCION_PAGADA) >= num(e.RESTO) ? 'Pagada' : esp ? 'Se pide al darle liga' : 'Faltan ' + texto(euros(num(e.RESTO) - num(e.INSCRIPCION_PAGADA))) + ' de ' + texto(euros(e.RESTO)), num(e.INSCRIPCION_PAGADA) >= num(e.RESTO) ? 'aj5-suave' : '');
        if (num(e.N_CAMISETAS) > 0) lineas += partePer(texto(plural(num(e.N_CAMISETAS), 'camiseta personalizada', 'camisetas personalizadas')), cb ? 'Fuera del pack. Se cobran siempre' : 'Fuera del pack',
          num(e.CAMISETAS_PAGADAS) >= num(e.CAMISETAS) ? 'Pagadas, ' + texto(euros(e.CAMISETAS)) : esp ? 'Se piden al darle liga' : 'Faltan ' + texto(euros(num(e.CAMISETAS) - num(e.CAMISETAS_PAGADAS))), num(e.CAMISETAS_PAGADAS) >= num(e.CAMISETAS) ? 'aj5-suave' : '');
        if (num(e.A_CUENTA) > 0) lineas += partePer('A cuenta', 'Pagado de más: cubre lo siguiente que deba', texto(euros(e.A_CUENTA)), 'aj5-suave');
        if (comp > 0) lineas += partePer('Pagado de más', 'Se descuenta de lo que debe', texto(menos(comp)), 'aj5-suave');
        pend.filter(function (p) { return p.TIPO === 'sancion'; }).forEach(function (p) { lineas += partePer(texto(p.QUE), 'Se cobra en Ligas', texto(euros(p.IMPORTE)), 'aj5-debe'); });
        html += ap('Lo que debe', baja && !cb ? 'De baja: nada más' : esp && !(num(e.DEBE) > 0) ? 'En lista de espera: nada por ahora' : num(e.DEBE) > 0 ? 'Debe ' + euros(e.DEBE) : 'Al día', lineas || '<p class="aj5-nota">Nada.</p>');
        // T0299 · Sus descuentos, cada uno con su motivo; se quitan aquí.
        var descs = descuentosDe(id), puedeDesc = !baja && num(e.INSCRIPCION) > 0 && !si(e.SIN_TARIFA) && !si(e.FALTA_IVA);
        if (descs.length) html += ap('Descuentos', '', descs.map(function (d) {
          var quien = [d.QUIEN, d.CUANDO ? 'el ' + String(d.CUANDO).slice(0, 5) : ''].filter(Boolean).join(' ');
          return '<div class="aj5-per"><span>' + texto(d.MOTIVO || 'Descuento') + '<small>' + texto(euros(d.IMPORTE) + ' sin IVA' + (quien ? '. ' + quien : '')) + '</small></span>' +
            '<span class="aj5-fin eq5-nw">' + texto(menos(num(d.IMPORTE_IVA) || d.IMPORTE)) + (baja ? '' : ' <button type="button" class="u-btn u-btn-texto" data-quitar-descuento="' + texto(d.ID) + '">Quitar el descuento</button>') + '</span></div>';
        }).join(''));
        // T0904 · Sus facturas emitidas: el PDF y mandarlo (lo demás de cada una, en Economía › Facturas).
        var facs = String(e.FACTURAS || '').split(/,\s*/).filter(Boolean), correoFac = eq.FACTURA_EMAIL || '';
        if (facs.length) html += ap(facs.length > 1 ? 'Sus facturas' : 'Su factura', correoFac ? 'Correo de factura: ' + correoFac : 'Sin correo de factura', facs.map(function (n) {
          return '<div class="aj5-per"><span><b>' + texto(n) + '</b>' + (/^FR/.test(n) ? '<small>Rectificativa</small>' : '') + '</span><span class="aj5-fin eq5-nw">' +
            '<button type="button" class="u-btn u-btn-texto" data-ver-fac="' + texto(n) + '">Ver el PDF</button><button type="button" class="u-btn u-btn-texto" data-mandar-fac="' + texto(n) + '">Mandar la factura</button></span></div>';
        }).join('') + (correoFac ? '' : '<p class="aj5-nota">No dio correo para la factura. Ponlo en Editar › Datos de la factura, o ábrela y mándala tú por WhatsApp.</p>'));
        html += ap('Cobros de ' + nombre, '', cobs.length ? cobs.map(function (c) {
          var x = cobroTxt(c);
          return '<div class="aj5-per' + (x.anulado ? ' aj5-baja' : '') + '"><span>' + texto(x.titulo) + '<small>' + texto(x.detalle) + (x.anulado ? '. Anulado: ' + texto(c.MOTIVO_ANULADO || '') : '') + (c.NOTAS && !x.anulado ? '. ' + texto(c.NOTAS) : '') + '</small></span>' +
            '<span class="aj5-fin">' + (x.anulado ? pill('Anulado', 'x') : c.TIPO === 'Cobro' ? '<button type="button" class="u-btn u-btn-texto" data-anular-cobro="' + texto(c.ID) + '">Anular el cobro</button>' : '') + '</span></div>';
        }).join('') : '<p class="aj5-nota">Aún no ha pagado nada.</p>');
        html += '<div class="n-botones aj5-pie eq5-pie"><button type="button" class="u-btn u-btn-accion" data-apuntar="' + texto(id) + '">' + ICO.mas + 'Apuntar cobro</button>' +
          (puedeDesc ? '<button type="button" class="u-btn" data-descuento="' + texto(id) + '">Apuntar descuento</button>' : '') +
          '<button type="button" class="u-btn" data-mensaje="estado" data-ie="' + texto(id) + '">Estado del equipo</button></div>';
        return html;
      }

      /* ---------- ventanas ---------- */

      function ventana(html, alAbrir) {
        vent.innerHTML = html; vent.onclick = vent.onsubmit = vent.oninput = vent.onchange = null;
        velo.classList.add('abierto');
        if (alAbrir) alAbrir();
        var b = vent.querySelector('h2'); if (b) { b.setAttribute('tabindex', '-1'); b.focus(); }
      }
      function cerrar() { velo.classList.remove('abierto'); vent.innerHTML = ''; if (deFuera) setTimeout(volverFuera, 0); }
      /** T1249 · Cerrada la ventana que se pidió desde otra sección, atrás a ella (si no se ha abierto otra detrás). */
      function volverFuera() { if (deFuera && ctx.abierta() && !velo.classList.contains('abierto')) { deFuera = false; ctx.volver(); } }
      function abrirDeFuera() {
        if (!abrirV) return;
        var que = abrirV; abrirV = '';
        if (!SOCIO || !ctx.desde) { if (ctx.quitarFondo) ctx.quitarFondo(); return; }
        deFuera = true;
        (que === 'senal' ? verMensaje(abrirIe, 'senal') : formApuntar(abrirIe)).then(volverFuera, volverFuera);
      }
      function campo(et, html, ayuda) { return '<label class="u-campo"><span class="u-etiqueta">' + et + '</span>' + html + (ayuda ? '<small class="aj5-ayuda">' + ayuda + '</small>' : '') + '</label>'; }
      function inp(id, v, tipo, extra) { return '<input id="' + id + '" type="' + (tipo || 'text') + '" value="' + texto(v == null ? '' : v) + '"' + (extra || '') + '>'; }
      function sel(id, ops, v, vac) { return '<select id="' + id + '">' + opciones(ops, v, vac) + '</select>'; }
      function val(id) { var e = vent.querySelector('#' + id); return !e ? '' : e.type === 'checkbox' ? e.checked : String(e.value).trim(); }
      function marcado(nombre) { var e = vent.querySelector('input[name="' + nombre + '"]:checked'); return e ? e.value : ''; }
      function verError(t) { var e = vent.querySelector('.u-error'); if (e) { e.textContent = t || ''; e.hidden = !t; } }
      function pie(boton) { return '<p class="u-error" role="alert" hidden></p><div class="n-botones"><button type="submit" class="u-btn u-btn-accion">' + texto(boton) + '</button><button type="button" class="u-btn" data-cerrar>Cancelar</button></div>'; }
      function formulario(titulo, sub, cuerpoHtml, boton, guardar, alAbrir) {
        ventana('<form novalidate><h2 id="eq-vt">' + texto(titulo) + '</h2>' + (sub ? '<p class="u-nota">' + texto(sub) + '</p>' : '') + '<div class="aj5-form">' + cuerpoHtml + '</div>' + pie(boton) + '</form>', function () {
          var f = vent.querySelector('form');
          f.onsubmit = function (ev) {
            ev.preventDefault();
            var b = f.querySelector('[type=submit]'); b.disabled = true; verError('');
            Promise.resolve().then(guardar).then(function (msg) { cerrar(); if (msg) ctx.aviso(msg); pintar(); }, function (err) { b.disabled = false; verError(limpio(err)); });
          };
          if (alAbrir) alAbrir();
        });
      }
      /** T1009 · Lo que no tiene vuelta atrás, en la ventana común del núcleo (UN.confirmar): al acabar, cierra la de aquí si
       *  estaba abierta, dice lo hecho y vuelve a pintar. o: { titulo, texto, accion, cuerpo, alAbrir, hacer(f) }. */
      function confirmar(o) {
        UN.confirmar(Object.assign({ hecho: function (msg) { cerrar(); if (msg) ctx.aviso(msg); pintar(); } }, o));
      }
      function valDe(f, id) { var e = f.querySelector('#' + id); return e ? String(e.value).trim() : ''; }
      function radios(nombre, ops, v) {
        return '<div class="eq5-radios" role="radiogroup">' + ops.map(function (o) {
          return '<label class="eq5-radio"><input type="radio" name="' + nombre + '" value="' + texto(o[0]) + '"' + (String(o[0]) === String(v) ? ' checked' : '') + '><span>' + texto(o[1]) + (o[2] ? '<small>' + texto(o[2]) + '</small>' : '') + '</span>' + (o[3] ? '<b class="eq5-imp">' + texto(o[3]) + '</b>' : '') + '</label>';
        }).join('') + '</div>';
      }
      function aviso(id) { return M.avisos.filter(function (a) { return a.ID === id; })[0]; }
      function sujetoAviso(a) {
        var e = M.ixEq[a.ID_INSCRIPCION_EQUIPO], j = a.ID_JUGADORA ? M.jug.filter(function (x) { return x.ID_JUGADORA === a.ID_JUGADORA; })[0] : null;
        return a.TITULO + (j && a.ID_INSCRIPCION_JUGADORA ? ' (' + j.NOMBRE + ')' : e && a.TITULO.indexOf(e.NOMBRE) < 0 ? ' en ' + e.NOMBRE : '');
      }

      function formBueno(a) {
        var ms = motivos(a.TIPO);
        formulario('Dar por bueno', sujetoAviso(a), radios('f-motivo', ms.map(function (m) { return [m, m]; }), ms[0]) +
          campo('Una línea, si quieres', inp('f-linea', '', 'text', ' maxlength="140" autocomplete="off"')) +
          '<p class="aj5-nota">No vuelve a avisar de esto. Si cambia lo que avisa, avisa otra vez.</p>', 'Dar por bueno', function () {
            var m = motivoTexto(marcado('f-motivo'), val('f-linea'));
            if (!m) throw new Error('Di por qué: con una línea basta.');
            return llamar('equipos_aviso', { clave: a.ID, accion: 'bueno', motivo: m, hasta: null }).then(function () { deshacerAviso('Dado por bueno', a.ID); return null; });
          });
      }
      /** Lo que sale bien, abajo unos segundos con «Deshacer» (la maqueta, piezas): vuelve a avisar ya. */
      var tDeshacer = 0;
      function deshacerAviso(t, clave) {
        deshacer(t, function () { return llamar('equipos_aviso_deshacer', { clave: clave }).then(function () { return 'Deshecho: vuelve a avisar'; }); });
      }
      /** Abajo unos segundos con «Deshacer»: al pulsarlo, hace(), que devuelve lo que se dice al acabar. */
      function deshacer(t, hace) {
        var d = el.querySelector('.cm-deshacer');
        if (!d) { d = document.createElement('div'); d.className = 'cm-deshacer'; d.setAttribute('role', 'status'); el.appendChild(d); }
        d.innerHTML = '<span>' + texto(t) + '</span><button type="button" class="u-btn u-btn-texto" data-deshacer-aviso>Deshacer</button>';
        d.hidden = false;
        clearTimeout(tDeshacer);
        tDeshacer = setTimeout(function () { d.hidden = true; }, 15000);
        d.querySelector('button').onclick = function (ev) {
          ev.stopPropagation(); clearTimeout(tDeshacer); d.hidden = true;
          Promise.resolve().then(hace).then(function (msg) { ctx.aviso(msg || 'Deshecho'); pintar(); }, function (er) { ctx.aviso(limpio(er)); });
        };
      }
      function formPosponer(a) {
        var h = hoy();
        partidos().then(function (ps) {
          var ops = opcionesPosponer(h, a.ID_INSCRIPCION_EQUIPO ? proximoPartido(ps, a.ID_INSCRIPCION_EQUIPO, h) : '');
          formulario('Posponer', sujetoAviso(a), radios('f-cuando', ops.map(function (o) { return [o.valor, o.t, o.d]; }), ops[0].valor) +
            '<div id="f-dia-l" hidden>' + campo('Hasta el día', inp('f-dia', sumarDias(h, 14), 'date', ' min="' + sumarDias(h, 1) + '"')) + '</div>' +
            '<p class="aj5-nota">Hasta entonces no sale en Equipos ni en Hoy. Ese día vuelve arriba.</p>', 'Posponer', function () {
              var v = marcado('f-cuando'); if (v === '') v = val('f-dia');
              if (!v || v <= h) throw new Error('Elige un día a partir de mañana.');
              return llamar('equipos_aviso', { clave: a.ID, accion: 'posponer', motivo: null, hasta: v }).then(function () { deshacerAviso('Pospuesto hasta el ' + fecha(v, true), a.ID); return null; });
            }, function () { vent.onchange = function () { vent.querySelector('#f-dia-l').hidden = marcado('f-cuando') !== ''; }; });
        });
      }
      function formEditar(e) {
        var pl = plantilla(e.ID);
        var ligas = M.resumen.filter(function (l) { return !e.ID_COMPETICION || !l.ID_COMPETICION || l.ID_COMPETICION === e.ID_COMPETICION; });
        formulario('Editar ' + e.NOMBRE, '', campo('Nombre', inp('f-nombre', e.NOMBRE, 'text', ' maxlength="20" autocomplete="off"')) +
          '<div class="aj5-dos">' + campo('Liga', sel('f-liga', ligas.map(function (l) { return [l.ID, l.NOMBRE]; }), e.ID_LIGA, 'Sin liga')) +
          campo('Color', sel('f-color', M.colores.map(function (c) { return [c.ID, c.NOMBRE]; }), e.ID_COLOR, 'Sin color')) + '</div>' +
          '<div class="aj5-dos">' + campo('Capitana', sel('f-capi', pl.map(function (j) { return [j.ID_JUGADORA, j.NOMBRE + (j.DORSAL ? ', ' + j.DORSAL : '')]; }), e.ID_CAPITANA, 'Ninguna'), 'Una de su plantilla.') +
          campo('Lo lleva', sel('f-resp', M.staff.map(function (s) { return [s.ID, s.APODO]; }), e.ID_RESPONSABLE, 'Nadie')) + '</div>' +
          '<label class="aj5-check"><input type="checkbox" id="f-busca"' + (si(e.BUSCA_JUGADORAS) ? ' checked' : '') + '><span>Buscan jugadoras</span></label>' +
          campo('Cuántas buscan', inp('f-cuantas', e.CUANTAS_BUSCA, 'number', ' min="0" max="20"')) +
          campo('Notas', '<textarea id="f-notas" rows="3">' + texto(e.NOTAS || '') + '</textarea>') +
          '<details class="eq5-det"><summary>Datos de la factura</summary><div class="aj5-form">' + campo('A nombre de', inp('f-fn', e.FACTURA_NOMBRE)) +
          '<div class="aj5-dos">' + campo('NIF', inp('f-fnif', e.FACTURA_NIF)) + campo('Correo', inp('f-fmail', e.FACTURA_EMAIL, 'email')) + '</div>' + campo('Dirección', inp('f-fdir', e.FACTURA_DIRECCION)) + '</div></details>',
          'Guardar el equipo', function () {
            var d = { nombre: val('f-nombre'), id_liga: val('f-liga') || null, id_color: val('f-color') || null, id_capitana: val('f-capi') || null, id_responsable: val('f-resp') || null,
              busca_jugadoras: val('f-busca'), cuantas_busca: val('f-cuantas') === '' ? null : Number(val('f-cuantas')), notas: val('f-notas'),
              factura_nombre: val('f-fn'), factura_nif: val('f-fnif'), factura_email: val('f-fmail'), factura_direccion: val('f-fdir') };
            if (!d.nombre) throw new Error('El nombre no puede quedar vacío.');
            return llamar('equipos_editar', { ie: e.ID, datos: d }).then(function () { return 'Guardado'; });
          });
      }
      /** T1168 · El permiso del tutor para el grupo de capitanas, cuando lo dice a Konamigas o cambia de opinión. */
      function formPermiso(e) {
        formulario('Permiso para el grupo', (e.CAPITANA || 'La capitana') + ', capitana de ' + e.NOMBRE + ', es menor: lo decide su madre, padre o tutor.',
          radios('f-permiso', [['Sí', 'Puede estar en el grupo', 'Los avisos, en el grupo de capitanas'], ['No', 'No puede estar', 'Los avisos, a la persona adulta del equipo']], e.PERMISO_GRUPO || '') +
          campo('Quién lo ha dicho', inp('f-quien', '', 'text', ' maxlength="200" autocomplete="off"'), 'Por ejemplo: Laura, su madre, por teléfono. Queda apuntado con la fecha.'), 'Guardar el permiso', function () {
            var p = marcado('f-permiso'), q = val('f-quien');
            if (!p) throw new Error('Di si puede estar en el grupo.');
            if (!q) throw new Error('Escribe quién lo ha dicho.');
            return llamar('equipos_permiso_grupo', { ie: e.ID, permiso: p, quien: q }).then(function () { return p === 'Sí' ? 'Con permiso: añádela al grupo de capitanas' : 'Sin permiso: quítala del grupo de capitanas'; });
          });
      }
      function formAdulta(e) {
        formulario('Persona adulta de ' + e.NOMBRE, 'Con ella se habla de los cobros y, si la capitana no tiene permiso para el grupo, también de los partidos.',
          campo('Nombre y apellidos', inp('f-cn', e.CONTACTO_NOMBRE, 'text', ' maxlength="120" autocomplete="off"')) +
          campo('Teléfono', inp('f-ct', e.CONTACTO_TELEFONO, 'tel', ' autocomplete="off"')) + campo('Correo', inp('f-ce', e.CONTACTO_EMAIL, 'email', ' autocomplete="off"')), 'Guardar', function () {
            var d = { contacto_nombre: val('f-cn'), contacto_telefono: val('f-ct'), contacto_email: val('f-ce') };
            if (!d.contacto_nombre || !d.contacto_telefono) throw new Error('Hacen falta su nombre y su teléfono.');
            return llamar('equipos_editar', { ie: e.ID, datos: d }).then(function () { return 'Guardado'; });
          });
      }
      function formCapitana(e) {
        var pl = plantilla(e.ID);
        if (!pl.length) { ctx.aviso('Aún no hay jugadoras en ' + e.NOMBRE + ': cuando se inscriba alguna, ponla de capitana.'); return; }
        formulario('Capitana de ' + e.NOMBRE, '', radios('f-capi', pl.map(function (j) { return [j.ID_JUGADORA, j.NOMBRE + (j.DORSAL ? ', ' + j.DORSAL : '')]; }), e.ID_CAPITANA), 'Poner de capitana', function () {
          var c = marcado('f-capi'); if (!c) throw new Error('Elige a una.');
          return llamar('equipos_editar', { ie: e.ID, datos: { id_capitana: c } }).then(function () { return 'Capitana cambiada'; });
        });
      }
      /** Corregir los datos de una jugadora. Nombre y apellidos van por separado (antes, el nombre entero en NOMBRE duplicaba
       *  los apellidos al guardar, T0982); el teléfono, con su prefijo (otro país, escrito con su +); el Instagram, sin @. */
      function formJugadora(id) {
        var j = M.jug.filter(function (x) { return x.ID_JUGADORA === id; })[0];
        if (!j) return;
        var partes = 'NOMBRE_PILA' in j, tel = partirTelefono(j.TELEFONO);
        formulario('Corregir a ' + j.NOMBRE, 'Lo que se cambia aquí vale para todos sus equipos.',
          (partes ? campo('Nombre', inp('f-nombre', j.NOMBRE_PILA, 'text', ' autocomplete="off"')) +
            '<div class="aj5-dos">' + campo('Primer apellido', inp('f-ape1', j.APELLIDO_1, 'text', ' autocomplete="off"')) +
            campo('Segundo apellido', inp('f-ape2', j.APELLIDO_2, 'text', ' autocomplete="off" placeholder="Si tiene"')) + '</div>'
            : '<p class="aj5-nota">El nombre se corrige cuando esté puesta la actualización de la base.</p>') +
          '<div class="aj5-dos">' + campo('Nacimiento', inp('f-nac', j.FECHA_NACIMIENTO, 'date')) + campo('Escribirle en', sel('f-idioma', ['Castellano', 'Català', 'English'], j.IDIOMA || 'Castellano')) + '</div>' +
          '<div class="aj5-dos">' + campo('Documento', sel('f-tdoc', ['DNI', 'NIE', 'Pasaporte', 'Otro'], j.TIPO_DOCUMENTO, '—')) + campo('Número', inp('f-ndoc', j.NUM_DOCUMENTO, 'text', ' autocomplete="off"')) + '</div>' +
          '<div class="u-campo"><label class="u-etiqueta" for="f-tel">Teléfono</label><div class="eq5-tel">' +
            '<select id="f-pre" aria-label="Prefijo">' + opciones(PREFIJOS.concat([['', 'Otro país']]), tel[0]) + '</select>' +
            inp('f-tel', tel[0] === '34' ? telefono(j.TELEFONO) : tel[1], 'tel', ' inputmode="tel" autocomplete="off"') + '</div>' +
            '<small class="aj5-ayuda">Si lo pegas con su +, el país se pone solo. Uno de un país que no está, escrito con el + delante.</small></div>' +
          '<div class="aj5-dos">' + campo('Correo', inp('f-mail', j.EMAIL, 'email')) +
            ('INSTAGRAM' in j ? campo('Instagram', '<span class="eq5-arroba"><span aria-hidden="true">@</span>' + inp('f-ig', j.INSTAGRAM, 'text', ' autocomplete="off" autocapitalize="none" spellcheck="false"') + '</span>',
              'El usuario, o pega el enlace de su perfil. Vacío, si no tiene.') : '') + '</div>' +
          campo('Notas internas', '<textarea id="f-notas" rows="3">' + texto(j.NOTAS || '') + '</textarea>', 'Solo las ven los socios.'), 'Guardar la corrección', function () {
            var d = { fecha_nacimiento: val('f-nac') || null, idioma: val('f-idioma'), tipo_documento: val('f-tdoc') || null,
              num_documento: val('f-ndoc'), email: val('f-mail'), notas: val('f-notas') };
            if (partes) {
              d.nombre = val('f-nombre'); d.apellido_1 = val('f-ape1'); d.apellido_2 = val('f-ape2');
              if (!d.nombre) throw new Error('Falta el nombre.');
            }
            var pre = val('f-pre'), t = val('f-tel');
            if (t && !pre && !/^(\+|00)/.test(t.replace(/[\s().-]/g, ''))) throw new Error('De otro país, escribe el teléfono con su + delante (+51 953 769 723).');
            d.prefijo = pre || null; d.telefono = t;
            if ('INSTAGRAM' in j) d.instagram = val('f-ig');
            return llamar('equipos_jugadora', { id_jugadora: id, datos: d }).then(function () { return 'Guardado'; });
          }, function () {
            // Si pega el número con su prefijo (+54 …, 0034 …), el desplegable se pone en ese país (como en la inscripción).
            vent.querySelector('#f-tel').oninput = function () {
              var p = partirTelefono(this.value);
              if (/^(\+|00)/.test(this.value.replace(/[\s().-]/g, ''))) vent.querySelector('#f-pre').value = p[0];
            };
          });
      }
      function formDorsal(ij) {
        var j = M.jug.filter(function (x) { return x.ID === ij; })[0];
        if (!j) return;
        var usados = M.jug.filter(function (x) { return x.ID_INSCRIPCION_EQUIPO === j.ID_INSCRIPCION_EQUIPO && x.ID !== ij && !/^Baja/.test(String(x.ESTADO || '')); }).map(function (x) { return String(x.DORSAL); });
        var libres = []; for (var i = 1; i <= 99 && libres.length < 12; i++) if (usados.indexOf(String(i)) < 0) libres.push(i);
        formulario('Dorsal de ' + j.NOMBRE, j.EQUIPO || '', campo('Dorsal', inp('f-dorsal', j.DORSAL, 'text', ' inputmode="numeric" maxlength="3" autocomplete="off"'), 'Libres: ' + libres.join(', ') + '…'), 'Cambiar el dorsal', function () {
          var d = val('f-dorsal'); if (!d) throw new Error('Escribe el dorsal.');
          if (usados.indexOf(d) >= 0) throw new Error('El ' + d + ' ya lo lleva otra del equipo.');
          return llamar('equipos_dorsal', { ij: ij, dorsal: d }).then(function () { return 'Dorsal ' + d; });
        });
      }
      function formCambiar(ij) {
        var j = M.jug.filter(function (x) { return x.ID === ij; })[0];
        if (!j) return;
        var e0 = M.ixEq[j.ID_INSCRIPCION_EQUIPO] || {};
        if (e0.ID_CAPITANA && e0.ID_CAPITANA === j.ID_JUGADORA) { esCapitana(j, 'cambiarla de equipo'); return; }
        var otros = M.equipos.filter(function (e) { return !esBaja(e) && e.ID !== j.ID_INSCRIPCION_EQUIPO; }).sort(ordenLiga);
        formulario('Cambiar a ' + j.NOMBRE + ' de equipo', 'Ahora en ' + (j.EQUIPO || 'su equipo') + (j.DORSAL ? ', con el ' + j.DORSAL : '') + '. Lo jugado allí se queda.',
          campo('Equipo nuevo', sel('f-eq', otros.map(function (e) { return [e.ID, e.NOMBRE + (e.LIGA ? ' (' + e.LIGA + ')' : '')]; }), '', 'Elige')) +
          '<div class="aj5-dos">' + campo('Desde', inp('f-desde', hoy(), 'date')) + campo('Dorsal', inp('f-dorsal', j.DORSAL, 'text', ' inputmode="numeric" maxlength="2" autocomplete="off"'), '<span id="eq-dor-ayuda">Elige antes el equipo.</span>') + '</div>' +
          '<section class="eq5-pasara" id="eq-pasara" aria-live="polite" hidden></section>',
          'Cambiar de equipo', function () {
            if (!val('f-eq')) throw new Error('Elige el equipo nuevo.');
            return llamar('equipos_cambiar', { ij: ij, ie_nuevo: val('f-eq'), desde: val('f-desde') || hoy(), dorsal: val('f-dorsal') || null }).then(function () {
              S.sel = ''; return j.NOMBRE + ', en ' + ((M.ixEq[val('f-eq')] || {}).NOMBRE || 'su equipo nuevo');
            });
          }, function () {
            var t = 0, n = 0;
            function mirar() {
              clearTimeout(t);
              t = setTimeout(function () {
                var ie = val('f-eq'), yo = ++n;
                if (!ie) { pasara(null); return; }
                ctx.llamar('equipos_cambiar_previo', [{ ij: ij, ie_nuevo: ie, dorsal: val('f-dorsal') || null }]).then(function (r) { if (yo === n) pasara(r || {}); }, function (er) { if (yo === n) verError(limpio(er)); });
              }, 250);
            }
            function pasara(r) {
              var caja = vent.querySelector('#eq-pasara'), ay = vent.querySelector('#eq-dor-ayuda'), b = vent.querySelector('[type=submit]');
              if (!caja) return;
              if (!r) { caja.hidden = true; ay.textContent = 'Elige antes el equipo.'; return; }
              var libres = (r.libres || []).join(', ');
              ay.innerHTML = r.ocupado ? '<span class="eq5-mal">El ' + texto(r.dorsal) + ' ya lo lleva ' + texto(r.ocupado) + '.</span> Libres: ' + texto(libres || 'ninguno del pack')
                : libres ? 'Libres: ' + texto(libres) + '…' : '';
              b.disabled = !!r.ocupado;
              if (r.ocupado) { caja.hidden = true; return; }
              var eq = M.ixEq[val('f-eq')] || {}, l = [];
              l.push(['Sale de ' + (j.EQUIPO || 'su equipo') + (j.DORSAL ? ' y queda libre el ' + j.DORSAL : ''), '']);
              if (r.camiseta_vieja === 'recuperar') l.push(['Su camiseta de ahora, que ya tiene, pasa a «A recuperar» en Camisetas', 'Si la devuelve, se da a otra.']);
              else if (r.camiseta_vieja === 'pedida') l.push(['Su camiseta de ahora va en un pedido: queda para otra de ' + (j.EQUIPO || 'su equipo') + ' que encaje', '']);
              else if (r.camiseta_vieja === 'quitada') l.push(['Su camiseta de ahora, aún sin pedir, se quita', '']);
              var nueva = [r.color ? String(r.color).toLowerCase() : '', r.dorsal, r.talla ? 'talla ' + r.talla : ''].filter(Boolean).join(', ');
              if (r.falta === 'color') l.push(['En ' + (eq.NOMBRE || 'el equipo nuevo') + ' aún no han elegido color', 'Su camiseta se crea sola cuando lo elijan.']);
              else if (r.falta === 'modelo') l.push(['Su competición aún no tiene modelo de camiseta', 'Su camiseta se crea cuando lo tenga (Camisetas).']);
              else if (r.falta === 'talla') l.push(['No sabemos su talla', 'Su camiseta se crea cuando se sepa.']);
              else if (!r.dorsal) l.push(['Sin dorsal, su camiseta ' + (r.color ? String(r.color).toLowerCase() : '') + ' será personalizada', 'Ponle un dorsal del pack para que entre.']);
              else if (r.incluida) l.push(['Se crea su camiseta <b>' + texto(nueva) + '</b>, por pedir', 'Entra en el pack: no se cobra.', true]);
              else l.push(['Se crea su camiseta <b>' + texto(nueva) + '</b>, por pedir', 'En su pack, el ' + r.dorsal + ' no va con la talla ' + (r.talla || '') + ': es personalizada.', true]);
              if (r.precio != null) l.push(['<span class="eq5-mal">' + texto(eq.NOMBRE || 'El equipo') + ' debe <b>' + texto(euros(r.precio)) + '</b> más</span>', 'Con IVA. Sube lo que le queda por pagar.', true]);
              caja.innerHTML = '<h3>Lo que pasará</h3>' + l.map(function (x) { return '<div class="aj5-per"><span>' + (x[2] ? x[0] : texto(x[0])) + (x[1] ? '<small>' + texto(x[1]) + '</small>' : '') + '</span></div>'; }).join('') +
                (r.sugerido ? '<p class="aj5-nota">Con el ' + texto(r.sugerido) + ' entraría en el pack. <button type="button" class="u-btn u-btn-texto" data-poner-dorsal="' + texto(r.sugerido) + '">Ponerle el ' + texto(r.sugerido) + '</button></p>' : '');
              caja.hidden = false;
            }
            vent.onchange = function (ev) { if (ev.target.id === 'f-eq') mirar(); };
            vent.oninput = function (ev) { if (ev.target.id === 'f-dorsal') mirar(); };
            vent.onclick = function (ev) {
              var p = ev.target.closest('[data-poner-dorsal]');
              if (p) { ev.preventDefault(); vent.querySelector('#f-dorsal').value = p.getAttribute('data-poner-dorsal'); mirar(); }
            };
          });
      }
      /** T0906 · La capitana no se cambia ni se da de baja: antes, otra capitana (es quien recibe los avisos del equipo). */
      function esCapitana(j, que) {
        var e = M.ixEq[j.ID_INSCRIPCION_EQUIPO] || {};
        ventana('<h2 id="eq-vt">' + texto(j.NOMBRE + ' es la capitana de ' + (e.NOMBRE || 'su equipo')) + '</h2><p class="u-nota">' + texto('Para ' + que + ', pon antes otra capitana: es quien recibe los avisos del equipo.') + '</p>' +
          '<div class="n-botones"><button type="button" class="u-btn u-btn-accion" data-capitana="' + texto(e.ID || '') + '">Poner otra capitana</button><button type="button" class="u-btn" data-cerrar>Cancelar</button></div>');
      }
      /** T0906 · Dar de baja a una jugadora de un equipo: dice antes qué pasa con su dorsal y su camiseta; después, «Deshacer». */
      function formBajaJugadora(ij) {
        var j = M.jug.filter(function (x) { return x.ID === ij; })[0];
        if (!j) return;
        var e = M.ixEq[j.ID_INSCRIPCION_EQUIPO] || {};
        if (e.ID_CAPITANA && e.ID_CAPITANA === j.ID_JUGADORA) { esCapitana(j, 'darla de baja'); return; }
        var c = String(j.CAMISETA_ESTADO || ''), equipo = j.EQUIPO || e.NOMBRE || 'su equipo';
        var cami = /^(Preparada|Entregada|No aparece)$/.test(c) ? 'Su camiseta, que ya tiene, pasa a «A recuperar» en Camisetas' + (si(j.PERSONALIZADA) ? ' y se le sigue cobrando al equipo (ya está hecha).' : '.')
          : c === 'Por pedir' ? 'Su camiseta, aún sin pedir, se quita.'
          : c && c !== 'Sin camiseta' ? 'Su camiseta va en un pedido: queda para otra de ' + equipo + ' que encaje.' : '';
        confirmar({ titulo: '¿Dar de baja a ' + j.NOMBRE + ' de ' + equipo + '?', accion: 'Dar de baja',
          texto: (j.DORSAL ? 'Deja libre el ' + j.DORSAL + '. ' : '') + (cami ? cami + ' ' : '') + 'Lo jugado se queda y su ficha sigue en Jugadoras.',
          hacer: function () { return llamar('equipos_baja_jugadora', { ij: ij }); },
          // Hecha, «Deshacer» unos segundos abajo.
          hecho: function (r) {
            cerrar(); pintar();
            deshacer(j.NOMBRE + ', de baja de ' + equipo, function () {
              return llamar('equipos_baja_deshacer', { ij: ij, dorsal: (r && r.dorsal) || null, estado: (r && r.estado) || 'Activa' }).then(function (x) {
                return 'Deshecho: ' + j.NOMBRE + ' vuelve a ' + equipo + (j.DORSAL && !(x && x.dorsal) ? ', sin dorsal (el ' + j.DORSAL + ' ya lo lleva otra)' : '');
              });
            });
          } });
      }
      function formUnir(id) {
        var j = M.jug.filter(function (x) { return x.ID_JUGADORA === id; })[0];
        var a = M.act.filter(function (x) { return x.ID_JUGADORA === id && x.TIPO === 'duplicada'; })[0];
        var d = a && (typeof a.DATOS === 'string' ? JSON.parse(a.DATOS || '{}') : a.DATOS) || {};
        var cands = (d.candidatos || []).map(function (c) { return typeof c === 'string' ? { id: c } : c; });
        if (!j || !cands.length) return;
        formulario('Unir dos fichas', 'Se queda la de ' + j.NOMBRE + ' (' + id + ') con todo lo de la otra: equipos, fotos, correos y camisetas. Lo que esté vacío en esta se rellena con lo de la otra. No se deshace.',
          radios('f-otra', cands.map(function (c) { return [c.id, (c.nombre || c.id) + (c.id ? ' (' + c.id + ')' : ''), c.detalle || '']; }), cands[0].id), 'Unir las dos fichas', function () {
            var o = marcado('f-otra'); if (!o) throw new Error('Elige cuál se une.');
            return llamar('equipos_unir', { id_buena: id, id_otra: o }).then(function () { return 'Fichas unidas'; });
          });
      }
      function formBaja(e) {
        // T0905 · Con los cobros leídos, el dinero: cobrar todo (sale marcado) o lo jugado, con lo que falta de cada opción.
        Promise.all([partidos(), SOCIO ? cargarCobros() : null]).then(function (r) {
          var ps = r[0], h = hoy(), n = partidosPorJugar(ps, e.ID, h), pl = plantilla(e.ID).length;
          var d = new Date(), ahora = h + ' ' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
          var jp = jugadosBaja(ps, e.ID, ahora), ce = M.cobEq[e.ID], cu = ce && jp.jugados ? cuentaBaja(ce, jp.jugados, jp.partidos) : null;
          var boton = function (v) { return 'Dar de baja' + (cu ? ' y cobrar ' + euros(v === 'Lo jugado' ? cu.faltaJugado : cu.faltaTodo) : ' a ' + e.NOMBRE); };
          var dinero = cu ? '<section class="aj5-ap"><h3>El dinero</h3>' +
            radios('f-cobro', [
              ['Todo', 'Cobrar todo', cu.camisetas ? 'La inscripción entera y las camisetas' : 'La inscripción entera', euros(cu.faltaTodo)],
              ['Lo jugado', 'Cobrar lo jugado', plural(jp.jugados, 'partido', 'partidos') + ' de ' + jp.partidos + ': ' + euros(cu.lo) + ' de inscripción' +
                (cu.camisetas ? ', y las camisetas' : '') + (cu.perdona ? '. Se perdonan ' + euros(cu.perdona) : '. Ya lo habían pagado'), euros(cu.faltaJugado)]], 'Todo') +
            '<p class="aj5-nota">' + texto('Lo que falta por pagar' + (cu.pagado ? ' (ya han pagado ' + euros(cu.pagado) + ' de inscripción)' : '') + '. Se puede cambiar después en su ficha de Cobros.') + '</p></section>' : '';
          confirmar({ titulo: '¿Dar de baja a ' + e.NOMBRE + '?', texto: e.LIGA || '', cuerpo: '<section class="aj5-ap"><h3>Qué pasa al darlo de baja</h3>' +
            (n ? '<div class="aj5-per"><span><b>' + plural(n, 'partido por jugar se quita', 'partidos por jugar se quitan') + '</b><small>Sus rivales descansan esas jornadas. Lo jugado se queda en la clasificación.</small></span></div>' : '') +
            '<div class="aj5-per"><span><b>' + plural(pl, 'jugadora sale', 'jugadoras salen') + ' del equipo</b><small>Siguen en Konamigas; pueden apuntarse a otro.</small></span></div></section>' +
            dinero + campo('Motivo', inp('f-motivo', '', 'text', ' maxlength="140" autocomplete="off"')), accion: boton('Todo'), hacer: function (f) {
              var m = valDe(f, 'f-motivo'); if (!m) throw new Error('Di el motivo: queda en su historial.');
              var mc = f.querySelector('input[name="f-cobro"]:checked'), cobro = cu && mc ? mc.value : '';
              // La baja es la de Ligas (T0340): ESTADO Baja y la base quita sus partidos por jugar. El motivo, en sus notas.
              // T0905: la base cuenta antes sus partidos y, si jugó alguno, cobra todo; «Lo jugado», después.
              var nota = (e.NOTAS ? e.NOTAS + '\n' : '') + 'Baja el ' + fecha(h) + ': ' + m;
              return ctx.llamar('equipos_editar', [{ ie: e.ID, datos: { notas: nota } }])
                .then(function () { return T.leer(['INSCRIPCIONES_EQUIPOS'], { partes: { INSCRIPCIONES_EQUIPOS: { clave: 'IE:' + e.ID, col: 'ID', valores: [e.ID] } } }); })
                .then(function () { return T.actualizar('INSCRIPCIONES_EQUIPOS', e.ID, { ESTADO: 'Baja' }); })
                .then(function () { return cobro === 'Lo jugado' ? ctx.llamar('cobros_baja', [{ ie: e.ID, decision: cobro }]) : null; })
                .then(function () { return T.refrescar(['EQUIPOS_LISTA', 'EQUIPOS_AVISOS', 'LIGAS_RESUMEN_EQUIPOS', 'JUGADORAS_LISTA'].concat(SOCIO ? ['COBROS_EQUIPOS', 'COBROS_PENDIENTES'] : []), true).catch(nada); })
                .then(function () { return e.NOMBRE + ', de baja' + (cu ? (cobro === 'Lo jugado' ? ': se cobra lo jugado' : ': se cobra todo') : ''); });
            }, alAbrir: function (f) {
              [].forEach.call(f.querySelectorAll('input[name="f-cobro"]'), function (x) {
                x.onchange = function () { f.querySelector('[type=submit]').textContent = boton(x.value); };
              });
            } });
        });
      }
      /**
       * T0830 · Cambiar de liga a mitad de temporada (caso 23; maqueta https://claude.ai/artifact/9CEuTsxqbmvBCY9vm2wGTm). Se
       * elige la liga y, si es par, con quién se cambia (la última, de entrada); la base dice qué va a pasar
       * (ligas_cambiar_liga sin «hacer») y, con el botón, lo hace. Al acabar, «Deshacer» unos segundos; después, desde aquí
       * mismo hasta el primer partido movido. Solo las socias.
       */
      function formCambiarLiga(e) {
        var V = { liga: '', con: '', vista: null, pide: 0 };
        ventana('<form novalidate><h2 id="eq-vt">Cambiar de liga a ' + texto(e.NOMBRE) + '</h2><p class="u-nota" id="cl-ahora">Ahora en ' + texto(e.LIGA || '') + '</p>' +
          '<div class="aj5-form" id="cl-cuerpo">' + window.UN.esqueleto('bloques', [52, 52]) + '</div>' + pie('Cambiar de liga') + '</form>', function () {
          var f = vent.querySelector('form'), btn = f.querySelector('[type=submit]'), cuerpo = vent.querySelector('#cl-cuerpo');
          btn.disabled = true;
          function pedir(hacer) {
            return ctx.llamar('ligas_cambiar_liga', [{ equipo: e.ID, liga: V.liga || null, con: V.con || null, hacer: !!hacer }]);
          }
          function previa() {
            var n = ++V.pide, zona = vent.querySelector('#cl-pasa');
            btn.disabled = true; verError('');
            if (zona) zona.innerHTML = window.UN.esqueleto('bloques', [52, 52, 52]);
            pedir(false).then(function (v) {
              if (n !== V.pide) return;
              V.vista = v; V.con = v.con ? v.con.id : '';
              pintarCuerpo();
              btn.textContent = 'Cambiar ' + e.NOMBRE + ' a ' + CALC.ligaCorta(v.destino);
              btn.disabled = false;
            }, function (er) {
              if (n !== V.pide) return;
              V.vista = null; pintarCuerpo(); verError(limpio(er));
            });
          }
          function pintarCuerpo() {
            var b = V.base, v = V.vista;
            cuerpo.innerHTML = CALC.entradaEnPieHtml(V.entrada, texto) + CALC.cambioHtml(b, V.liga, v, texto);
          }
          cuerpo.onchange = function (ev) {
            var t = ev.target;
            if (t.id === 'cl-liga') { V.liga = t.value; V.con = ''; V.vista = null; if (V.liga) previa(); else { pintarCuerpo(); btn.disabled = true; } }
            else if (t.name === 'cl-con' || t.id === 'cl-otro') { V.con = t.value; if (V.con) previa(); else btn.disabled = true; }
          };
          cuerpo.onclick = function (ev) {
            if (ev.target.closest('[data-ml-deshacer]')) { ev.preventDefault(); deshacerEntrada(e, true); return; }
            if (!ev.target.closest('[data-cl-deshacer]')) return;
            ev.preventDefault();
            deshacerCambio(e, true);
          };
          f.onsubmit = function (ev) {
            ev.preventDefault();
            if (!V.vista) return;
            btn.disabled = true; verError('');
            pedir(true).then(function (r) {
              cerrar();
              T.refrescar(CAMBIA.ligas_cambiar_liga, true).catch(nada).then(pintar);
              PARTIDOS = null;
              avisoDeshacerCambio(e, e.NOMBRE + ', a ' + r.destino);
            }, function (er) { btn.disabled = false; verError(limpio(er)); });
          };
          // T0303 · si entró tarde en esta liga, su entrada en pie, para deshacerla hasta su primer partido
          ctx.llamar('ligas_meter_en_liga', [{ equipo: e.ID, liga: null, descuento: null, hacer: false }]).then(function (m) {
            V.entrada = m && m.entrada && m.entrada.deshacer ? m.entrada : null;
            if (V.base) pintarCuerpo();
          }, nada);
          pedir(false).then(function (b) {
            V.base = b;
            var ahora = vent.querySelector('#cl-ahora'); if (ahora && b.origen) ahora.textContent = 'Ahora en ' + b.origen;
            pintarCuerpo();
          }, function (er) { cuerpo.innerHTML = ''; verError(limpio(er)); });
        });
      }
      function deshacerCambio(e, enVentana) {
        return ctx.llamar('ligas_deshacer_cambio', [{ equipo: e.ID }]).then(function (r) {
          if (enVentana) cerrar();
          PARTIDOS = null;
          T.refrescar(CAMBIA.ligas_deshacer_cambio, true).catch(nada).then(pintar);
          ctx.aviso('Deshecho: ' + e.NOMBRE + ' sigue en ' + r.liga);
        }, function (er) { if (enVentana) verError(limpio(er)); else ctx.aviso(limpio(er)); });
      }
      /**
       * T0303 · Meter en una liga ya empezada a un equipo que llega tarde (maqueta https://claude.ai/artifact/TTw7WU58a2hiW1LSwRjZUz).
       * Se elige la liga; la base dice qué va a pasar (ligas_meter_en_liga sin «hacer») y el descuento propuesto, que se
       * cambia; con el botón, lo hace. Al acabar, «Deshacer» unos segundos; después, desde aquí mismo hasta su primer partido.
       */
      function formMeterEnLiga(e) {
        var V = { liga: '', vista: null, base: null, dto: null, pide: 0 };
        ventana('<form novalidate><h2 id="eq-vt">Meter a ' + texto(e.NOMBRE) + ' en una liga</h2><p class="u-nota">Ya empezada: juega las jornadas que quedan.</p>' +
          '<div class="aj5-form" id="ml-cuerpo">' + window.UN.esqueleto('bloques', [52, 52]) + '</div>' + pie('Meter en la liga') + '</form>', function () {
          var f = vent.querySelector('form'), btn = f.querySelector('[type=submit]'), cuerpo = vent.querySelector('#ml-cuerpo');
          btn.disabled = true;
          function pedir(hacer) {
            return ctx.llamar('ligas_meter_en_liga', [{ equipo: e.ID, liga: V.liga || null, descuento: hacer ? (V.dto == null ? null : V.dto) : null, hacer: !!hacer }]);
          }
          function pintarCuerpo() { cuerpo.innerHTML = CALC.entradaHtml(V.base, V.liga, V.vista, V.dto, texto); }
          function previa() {
            var n = ++V.pide, zona = vent.querySelector('#ml-pasa');
            btn.disabled = true; verError('');
            if (zona) zona.innerHTML = window.UN.esqueleto('bloques', [52, 52, 52]);
            pedir(false).then(function (v) {
              if (n !== V.pide) return;
              V.vista = v; V.dto = null; pintarCuerpo();
              btn.textContent = 'Meter en ' + CALC.ligaCorta(v.liga);
              btn.disabled = false;
            }, function (er) {
              if (n !== V.pide) return;
              V.vista = null; pintarCuerpo(); verError(limpio(er));
            });
          }
          cuerpo.onchange = function (ev) {
            if (ev.target.id !== 'ml-liga') return;
            V.liga = ev.target.value; V.vista = null;
            if (V.liga) previa(); else { pintarCuerpo(); btn.disabled = true; }
          };
          cuerpo.oninput = function (ev) {
            if (ev.target.id !== 'ml-dto') return;
            var x = num(ev.target.value);
            V.dto = String(ev.target.value).trim() === '' ? 0 : x;
          };
          cuerpo.onclick = function (ev) {
            if (!ev.target.closest('[data-ml-deshacer]')) return;
            ev.preventDefault();
            deshacerEntrada(e, true);
          };
          f.onsubmit = function (ev) {
            ev.preventDefault();
            if (!V.vista) return;
            if (V.dto != null && (isNaN(V.dto) || V.dto < 0)) { verError('El descuento tiene que ser un importe, 0 o más.'); return; }
            btn.disabled = true; verError('');
            pedir(true).then(function (r) {
              cerrar();
              T.refrescar(CAMBIA.ligas_meter_en_liga, true).catch(nada).then(pintar);
              PARTIDOS = null;
              avisoDeshacer(e, e.NOMBRE + ', en ' + r.liga, deshacerEntrada);
            }, function (er) { btn.disabled = false; verError(limpio(er)); });
          };
          pedir(false).then(function (b) { V.base = b; pintarCuerpo(); }, function (er) { cuerpo.innerHTML = ''; verError(limpio(er)); });
        });
      }
      function deshacerEntrada(e, enVentana) {
        return ctx.llamar('ligas_deshacer_entrada', [{ equipo: e.ID }]).then(function (r) {
          if (enVentana) cerrar();
          PARTIDOS = null;
          T.refrescar(CAMBIA.ligas_deshacer_entrada, true).catch(nada).then(pintar);
          ctx.aviso('Deshecho: ' + e.NOMBRE + ' vuelve a estar sin liga');
        }, function (er) { if (enVentana) verError(limpio(er)); else ctx.aviso(limpio(er)); });
      }
      function avisoDeshacerCambio(e, t) { avisoDeshacer(e, t, deshacerCambio); }
      function avisoDeshacer(e, t, deshacer) {
        var d = el.querySelector('.cm-deshacer');
        if (!d) { d = document.createElement('div'); d.className = 'cm-deshacer'; d.setAttribute('role', 'status'); el.appendChild(d); }
        d.innerHTML = '<span>' + texto(t) + '</span><button type="button" class="u-btn u-btn-texto">Deshacer</button>';
        d.hidden = false;
        clearTimeout(tDeshacer);
        tDeshacer = setTimeout(function () { d.hidden = true; }, 15000);
        d.querySelector('button').onclick = function (ev) { ev.stopPropagation(); clearTimeout(tDeshacer); d.hidden = true; deshacer(e, false); };
      }
      function formColocar(id) {
        var b = M.buscan.filter(function (x) { return x.ID === id; })[0];
        if (!b) return;
        var eqs = equiposParaColocar(M.equipos, b);
        formulario('Colocar a ' + b.NOMBRE, [b.DISPONIBILIDAD, b.NIVEL ? 'nivel ' + b.NIVEL : ''].filter(String).join(', '),
          campo('En qué equipo', sel('f-eq', eqs.map(function (e) { return [e.ID, e.NOMBRE + (e.LIGA ? ' (' + e.LIGA + ')' : '') + (si(e.BUSCA_JUGADORAS) ? ', buscan' : '')]; }), eqs[0] ? eqs[0].ID : '')) +
          '<div class="n-botones"><button type="button" class="u-btn u-btn-texto" data-ya-no>Ya no busca</button></div>', 'Colocar y escribirle', function () {
            if (!val('f-eq')) throw new Error('Elige el equipo.');
            return ctx.llamar('equipos_colocar', [{ id_sin_equipo: id, ie: val('f-eq') }]).then(function (r) {
              T.refrescar(CAMBIA.equipos_colocar, true).catch(nada);
              mensajes(b, r || {});
              return null;
            });
          }, function () {
            vent.onclick = function (ev) {
              if (!ev.target.closest('[data-ya-no]')) return;
              llamar('equipos_ya_no_busca', { id_sin_equipo: id }).then(function () { cerrar(); ctx.aviso(b.NOMBRE + ' ya no sale en el banco'); pintar(); }, function (er) { verError(limpio(er)); });
            };
          });
      }
      function mensajes(b, r) {
        setTimeout(function () {
          ventana('<h2 id="eq-vt">Escribirles</h2><p class="u-nota">' + texto(b.NOMBRE) + ' ya tiene su enlace para inscribirse. Al hacerlo, sale del banco sola.</p>' +
            (r.mensaje_jugadora ? '<section class="aj5-ap"><h3>A ' + texto(b.NOMBRE) + '</h3><p class="eq5-msg">' + texto(r.mensaje_jugadora) + '</p><div class="n-botones aj5-bots">' + wa(r.telefono_jugadora, r.mensaje_jugadora, 'Enviar a ' + b.NOMBRE).replace('class="eq5-wa"', 'class="u-btn u-btn-accion eq5-wa-b"') + '</div></section>' : '') +
            (r.mensaje_capitana ? '<section class="aj5-ap"><h3>' + (r.via === 'Contacto' ? 'A ' + texto(r.a_quien) + ', la persona adulta del equipo' : 'A la capitana') + '</h3><p class="eq5-msg">' + texto(r.mensaje_capitana) + '</p><div class="n-botones aj5-bots">' + escribir(r.via, r.telefono_capitana, r.mensaje_capitana, r.via === 'Contacto' ? 'Avisar a ' + String(r.a_quien).split(' ')[0] : 'Avisar a la capitana') + '</div></section>' : '') +
            '<div class="n-botones"><button type="button" class="u-btn" data-cerrar>Cerrar</button></div>');
        }, 0);
      }
      function verHistorial(clave) {
        var p = clave.split(':');
        ventana('<h2 id="eq-vt">Quién cambió qué</h2><div id="eq-hist">' + window.UN.esqueleto('lista', 4, 'Buscando los cambios…') + '</div><div class="n-botones"><button type="button" class="u-btn" data-cerrar>Cerrar</button></div>');
        ctx.llamar('historial_fila', [{ tabla: p[0], fila: p[1], limite: 50 }]).then(function (l) {
          var h = hoy(), x = vent.querySelector('#eq-hist'); if (!x) return;
          x.innerHTML = (l || []).length ? '<section class="aj5-ap">' + l.map(function (r) {
            return '<div class="aj5-per"><span>' + texto(cambioTxt(r)) + '<small>' + texto(si(r.sistema) ? 'Sistema' : r.quien || '') + '</small></span><span class="aj5-fin aj5-suave">' + texto(cuando(r.cuando, h)) + '</span></div>';
          }).join('') + '</section>' : '<p class="aj5-nota">Aún no ha cambiado nada.</p>';
        }, function (er) { var x = vent.querySelector('#eq-hist'); if (x) x.innerHTML = '<p class="aj5-nota">' + texto(limpio(er)) + '</p>'; });
      }
      function verFoto(id) {
        var f = M.fotos.filter(function (x) { return x.ID === id; })[0] || M.sinVincular.filter(function (x) { return x.ID === id; })[0];
        if (!f) return;
        var j = f.ID_JUGADORA ? M.jug.filter(function (x) { return x.ID_JUGADORA === f.ID_JUGADORA; })[0] : null, e = M.ixEq[f.ID_INSCRIPCION_EQUIPO];
        var pub = j ? publicable(j) : si(f.PUBLICABLE);
        ventana('<h2 id="eq-vt">' + texto(j ? j.NOMBRE : e ? e.NOMBRE : 'Foto') + '</h2>' + foto(f, true).replace('<button', '<div').replace('</button>', '</div>') +
          '<p class="u-nota">' + texto([j ? j.EQUIPO : e ? e.LIGA : '', M.temp ? 'temporada ' + M.temp.NOMBRE : ''].filter(String).join(', ')) + '</p>' +
          (j && !pub ? '<div class="aj5-toca"><span><b>No se publica</b>' + (edad(j.FECHA_NACIMIENTO) < 18 && si(j.ACEPTA_DERECHOS_IMAGEN) ? 'Su tutor no ha dado permiso para las fotos.' : 'No aceptó el derecho de imagen.') + '</span></div>' : '') +
          '<div class="n-botones">' + (f.ID_JUGADORA || f.ID_INSCRIPCION_EQUIPO ? '<button type="button" class="u-btn" data-no-es="' + texto(f.ID) + '">' + (f.ID_JUGADORA ? 'No es ella' : 'No es este equipo') + '</button>' : '') +
          '<button type="button" class="u-btn u-btn-texto" data-quitar-foto="' + texto(f.ID) + '">Quitar la foto</button><button type="button" class="u-btn" data-cerrar>Cerrar</button></div>' +
          '<p class="aj5-nota">«' + (f.ID_JUGADORA ? 'No es ella' : 'No es este equipo') + '» la devuelve a fotos sin vincular.</p>');
        firmar([f.ARCHIVO_URL]);
      }
      function fotoAccion(id, accion, extra) {
        return llamar('equipos_foto', Object.assign({ id: id, accion: accion, id_jugadora: null, ie: null }, extra || {}));
      }
      function quitarFoto(id) {
        var f = M.fotos.filter(function (x) { return x.ID === id; })[0] || M.sinVincular.filter(function (x) { return x.ID === id; })[0];
        if (!f) return;
        confirmar({ titulo: '¿Quitar la foto?', texto: 'Se borra para siempre. No se puede deshacer.', accion: 'Quitar la foto', hacer: function () {
          return fotoAccion(id, 'quitar').then(function () {
            return ctx.llamar('archivo_borrar', [{ cubo: 'fotos', rutas: [f.ARCHIVO_URL] }]).catch(nada);
          }).then(function () { return 'Foto quitada'; });
        } });
      }
      /** Subir en tanda: al cubo, y la base vincula las que casan por el nombre del archivo. */
      function subir(archivos, para) {
        var l = [].slice.call(archivos || []).filter(function (f) { return /^image\//.test(f.type || 'image/'); });
        if (!l.length) return;
        ctx.aviso('Subiendo ' + plural(l.length, 'foto', 'fotos') + '…');
        var subidas = [], ahora = Date.now();
        var cadena = l.reduce(function (p, f, i) {
          return p.then(function () {
            var ruta = rutaFoto(S.temp, f.name, ahora + i);
            return ctx.llamar('archivo_subir', [{ cubo: 'fotos', ruta: ruta, archivo: f, tipo: f.type }]).then(function () {
              subidas.push({ ruta: ruta, nombre: f.name });
            }, function (er) { ctx.aviso(f.name + ': ' + limpio(er)); });
          });
        }, Promise.resolve());
        cadena.then(function () {
          if (!subidas.length) return null;
          return ctx.llamar('equipos_fotos_subidas', [{ fotos: subidas }]).then(function (r) {
            // Desde una ficha: las que no se vinculan solas por el nombre, a esa jugadora o a ese equipo.
            var sin = para && r && Array.isArray(r.sin_vincular) ? r.sin_vincular : [];
            return Promise.all(sin.map(function (x) { return ctx.llamar('equipos_foto', [{ id: x.id, accion: 'asignar', id_jugadora: para.jugadora || null, ie: para.equipo || null }]); }))
              .then(function () { return T.refrescar(CAMBIA.equipos_fotos_subidas, true).catch(nada); })
              .then(function () { ctx.aviso(sin.length ? plural(subidas.length, 'foto subida', 'fotos subidas') : subidasTxt(r)); pintar(); });
          });
        }).catch(function (er) { ctx.aviso(limpio(er)); });
      }

      /* ---------- ventanas de Cobros (T0821) ---------- */

      function cuentasCobro() {
        return (M.cuentas || []).filter(function (c) { return c.TIPO === 'Banco' || c.TIPO === 'Caja'; })
          .filter(function (c) { return !c.ID_STAFF || c.STAFF_ACTIVO !== false; })
          .sort(function (a, b) { return (a.TIPO === 'Banco' ? 0 : a.ID_STAFF ? 2 : 1) - (b.TIPO === 'Banco' ? 0 : b.ID_STAFF ? 2 : 1) || nombreOrden(a.NOMBRE, b.NOMBRE); });
      }
      /** Apuntar cobro (casos 9, 31 y 37): desde la ficha del equipo o con el «+» de Cobros. Lo que cubre sale solo, como lo reparte la base. */
      function formApuntar(ie) {
        return cargarCobros().then(function () {
          if (!M.cobListo) { if (cobrosFallo) ctx.aviso('No se han podido traer los cobros. ' + cobrosFallo); return; }
          var h = hoy();
          var eqs = M.equipos.filter(function (e) { return M.cobEq[e.ID]; }).sort(function (a, b) { return nombreOrden(a.NOMBRE, b.NOMBRE); });
          var pendDe = function (x) { return M.pend.filter(function (p) { return p.ID_INSCRIPCION_EQUIPO === x; }); };
          var propuesto = function (x) {
            var e = M.cobEq[x]; if (!e) return '';
            var sp = pendDe(x).filter(function (p) { return p.TIPO === 'senal'; })[0];
            var v = e.ESTADO === 'Solicitada' && sp ? num(sp.IMPORTE) : num(e.DEBE);
            return v > 0 ? String(v) : '';
          };
          var cuentas = cuentasCobro(), tocada = false;
          formulario('Apuntar cobro', '', campo('Equipo', sel('f-eq', eqs.map(function (e) { return [e.ID, e.NOMBRE + (e.LIGA ? ', ' + e.LIGA : '')]; }), ie || '', 'Elige el equipo')) +
            campo('Importe', inp('f-imp', propuesto(ie), 'number', ' step="0.01" min="0.01" inputmode="decimal"'), 'Lo que ha pagado, con IVA.') +
            '<div class="u-campo"><span class="u-etiqueta">Cómo</span>' + radios('f-forma', FORMAS.map(function (f) { return [f, f]; }), 'Bizum').replace('eq5-radios', 'eq5-radios eq5-seg') + '</div>' +
            campo('A qué cuenta', sel('f-cuenta', cuentas.map(function (c) { return [c.ID, c.NOMBRE]; }), cuentaDe('Bizum', cuentas, filas('COBROS_LISTA'))), 'Si lo cobró un gestor, su caja: sale en su Hoy hasta que lo pasa al banco.') +
            '<div class="u-campo"><span class="u-etiqueta">Qué cubre</span><div id="eq-cubre" class="eq5-cubre"></div>' +
              '<details class="eq5-det"><summary>Se reparte solo, de lo más antiguo a lo más nuevo. Cambiarlo</summary>' + radios('f-para', PARAS, 'Lo que toque') + '</details></div>' +
            '<div class="aj5-dos">' + campo('Fecha', inp('f-fecha', h, 'date', ' max="' + h + '"')) + campo('Notas', inp('f-notas', '', 'text', ' maxlength="140" autocomplete="off"')) + '</div>',
            'Apuntar el cobro', function () {
              var x = val('f-eq'), imp = num(val('f-imp'));
              if (!x) throw new Error('Elige el equipo.');
              if (!(imp > 0)) throw new Error('Di cuánto ha pagado.');
              return llamar('cobros_apuntar', { x: { ie: x, importe: imp, forma: marcado('f-forma') || 'Bizum', cuenta: val('f-cuenta') || null, fecha: val('f-fecha') || h,
                para: marcado('f-para') || 'Lo que toque', notas: val('f-notas') || null } }).then(function (r) {
                var n = (M.cobEq[x] || {}).NOMBRE || 'El equipo';
                S.sel = x;
                return r && r.confirmado ? 'Apuntado: ' + n + ' queda confirmado' : r && num(r.debe) > 0 ? 'Apuntado. ' + n + ' aún debe ' + euros(r.debe) : 'Apuntado: ' + n + ' queda al día';
              });
            }, function () {
              function ver() {
                var x = val('f-eq'), imp = num(val('f-imp')), c = cubre(pendDe(x), imp, marcado('f-para') || 'Lo que toque');
                var n = (M.cobEq[x] || {}).NOMBRE || '';
                var cb = vent.querySelector('#eq-cubre'); if (cb) cb.innerHTML = !x ? '<p class="aj5-nota">Elige el equipo.</p>' : !(imp > 0) ? '<p class="aj5-nota">Escribe el importe.</p>' :
                  c.partes.map(function (p) { return '<div class="aj5-per"><span>' + texto(p.que) + '</span><span class="aj5-fin"><b>' + texto(euros(p.importe)) + '</b></span></div>'; }).join('') +
                  (c.sobra > 0 ? '<div class="aj5-per"><span>De más</span><span class="aj5-fin eq5-pr"><b>' + texto(euros(c.sobra)) + '</b></span></div>' : '') +
                  '<p class="aj5-nota">' + texto(c.sobra > 0 ? 'Paga más de lo que debe: lo de más se decide después (a cuenta o devolverlo).' : c.queda > 0 ? 'Con esto, ' + n + ' aún debe ' + euros(c.queda) + '.' : 'Con esto, ' + n + ' queda al día.') + '</p>';
                var b = vent.querySelector('[type=submit]'); if (b) b.textContent = imp > 0 ? 'Apuntar ' + euros(imp) : 'Apuntar el cobro';
              }
              ver();
              vent.oninput = function (ev) { if (ev.target.id === 'f-imp') ver(); };
              vent.onchange = function (ev) {
                if (ev.target.id === 'f-eq') { var i = vent.querySelector('#f-imp'); i.value = propuesto(ev.target.value); }
                if (ev.target.name === 'f-forma' && !tocada) vent.querySelector('#f-cuenta').value = cuentaDe(ev.target.value, cuentas, filas('COBROS_LISTA'));
                if (ev.target.id === 'f-cuenta') tocada = true;
                ver();
              };
            });
        });
      }
      /** T0295 · Apuntar lo que se debe de otro año, desde su aviso: va a la inscripción de entonces y, en Economía, a aquella temporada. */
      function formApuntarAntes(clave) {
        var a = aviso(clave); if (!a) return;
        cargarCobros().then(function () {
          if (!M.cobListo) { if (cobrosFallo) ctx.aviso('No se han podido traer los cobros. ' + cobrosFallo); return; }
          var d = datosAviso(a), n = (M.ixEq[a.ID_INSCRIPCION_EQUIPO] || {}).NOMBRE || 'El equipo', h = hoy(), total = num(d.total), pend = pendAntes(d);
          var cuentas = cuentasCobro(), tocada = false;
          formulario('Apuntar cobro de ' + d.cual, n + ' debe ' + euros(total) + ' de esa temporada.',
            campo('Importe', inp('f-imp', total, 'number', ' step="0.01" min="0.01" max="' + total + '" inputmode="decimal"'), 'Lo que ha pagado, con IVA.') +
            '<div class="u-campo"><span class="u-etiqueta">Cómo</span>' + radios('f-forma', FORMAS.map(function (f) { return [f, f]; }), 'Bizum').replace('eq5-radios', 'eq5-radios eq5-seg') + '</div>' +
            campo('A qué cuenta', sel('f-cuenta', cuentas.map(function (c) { return [c.ID, c.NOMBRE]; }), cuentaDe('Bizum', cuentas, filas('COBROS_LISTA')))) +
            '<div class="u-campo"><span class="u-etiqueta">Qué cubre</span><div id="eq-cubre" class="eq5-cubre"></div></div>' +
            '<div class="aj5-dos">' + campo('Fecha', inp('f-fecha', h, 'date', ' max="' + h + '"')) + campo('Notas', inp('f-notas', '', 'text', ' maxlength="140" autocomplete="off"')) + '</div>' +
            '<p class="aj5-nota">En Economía cuenta para ' + texto(d.cual) + ', no para este año.</p>',
            'Apuntar el cobro', function () {
              var imp = num(val('f-imp'));
              if (!(imp > 0)) throw new Error('Di cuánto ha pagado.');
              if (imp > total) throw new Error('De ' + d.cual + ' debe ' + euros(total) + '. Si ha pagado también algo de este año, apúntalo en otro cobro.');
              return llamar('cobros_apuntar', { x: { ie: d.ie, importe: imp, forma: marcado('f-forma') || 'Bizum', cuenta: val('f-cuenta') || null, fecha: val('f-fecha') || h,
                para: 'Lo que toque', notas: val('f-notas') || null } }).then(function () {
                var queda = cubre(pend, imp, 'Lo que toque').queda;
                return queda > 0 ? 'Apuntado. ' + n + ' aún debe ' + euros(queda) + ' de ' + d.cual : 'Apuntado: ' + n + ' ya no debe nada de ' + d.cual;
              });
            }, function () {
              function ver() {
                var imp = num(val('f-imp')), c = cubre(pend, imp, 'Lo que toque'), cb = vent.querySelector('#eq-cubre');
                if (cb) cb.innerHTML = !(imp > 0) ? '<p class="aj5-nota">Escribe el importe.</p>' :
                  c.partes.map(function (p) { return '<div class="aj5-per"><span>' + texto(p.tipo === 'senal' ? 'Señal de ' + d.cual : p.que) + '</span><span class="aj5-fin"><b>' + texto(euros(p.importe)) + '</b></span></div>'; }).join('') +
                  '<p class="aj5-nota">' + texto(c.sobra > 0 ? 'Es más de lo que debe de ' + d.cual + '.' : c.queda > 0 ? 'Con esto, aún debe ' + euros(c.queda) + ' de ' + d.cual + '.' : 'Con esto, no debe nada de ' + d.cual + '.') + '</p>';
                var b = vent.querySelector('[type=submit]'); if (b) b.textContent = imp > 0 ? 'Apuntar ' + euros(imp) : 'Apuntar el cobro';
              }
              ver();
              vent.oninput = function (ev) { if (ev.target.id === 'f-imp') ver(); };
              vent.onchange = function (ev) {
                if (ev.target.name === 'f-forma' && !tocada) vent.querySelector('#f-cuenta').value = cuentaDe(ev.target.value, cuentas, filas('COBROS_LISTA'));
                if (ev.target.id === 'f-cuenta') tocada = true;
              };
            });
        });
      }
      /** T1029 · Cómo sale la devolución: lo facturado, con la rectificativa de su factura; lo demás (de más, la señal), como gasto. */
      function devuelveCon(e) {
        var rect = num(e.POR_RECTIFICAR), todo = num(e.POR_DEVOLVER);
        if (!(rect > 0)) return ' Sale como gasto en Economía.';
        if (rect >= todo) return ' Con la rectificativa de su factura ' + e.FACTURAS + '.';
        return ' ' + euros(rect) + ', con la rectificativa de su factura ' + e.FACTURAS + '; ' + euros(todo - rect) + ', como gasto (no estaban facturados).';
      }
      function formDevolver(ie) {
        var e = M.cobEq[ie]; if (!e) return;
        var cuentas = cuentasCobro();
        formulario('Devolver a ' + e.NOMBRE, devuelveCon(e).trim(),
          campo('Importe', inp('f-imp', num(e.POR_DEVOLVER), 'number', ' step="0.01" min="0.01" inputmode="decimal"'), 'Hay ' + euros(e.POR_DEVOLVER) + ' por devolver.') +
          '<div class="aj5-dos">' + campo('De qué cuenta', sel('f-cuenta', cuentas.map(function (c) { return [c.ID, c.NOMBRE]; }), cuentaDe('Bizum', cuentas, filas('COBROS_LISTA')))) + campo('Fecha', inp('f-fecha', hoy(), 'date', ' max="' + hoy() + '"')) + '</div>' +
          campo('Por qué', inp('f-motivo', e.SENAL_BAJA === 'Devolver' ? 'Se dio de baja antes de empezar' : 'Pagó de más', 'text', ' maxlength="140" autocomplete="off"')), 'Apuntar la devolución', function () {
            var imp = num(val('f-imp'));
            if (!(imp > 0)) throw new Error('Di cuánto se devuelve.');
            if (!val('f-motivo')) throw new Error('Di por qué se devuelve.');
            return llamar('cobros_devolver', { ie: ie, importe: imp, cuenta: val('f-cuenta'), motivo: val('f-motivo'), fecha: val('f-fecha') || null })
              .then(function (r) { return 'Devolución apuntada' + (r && r.factura ? ', con la rectificativa ' + r.factura : ', como gasto'); });
          });
      }
      function formSinSenal(ie) {
        var e = M.cobEq[ie]; if (!e) return;
        formulario('Confirmar sin señal', e.NOMBRE + ' queda confirmado y la señal sigue debiéndose, sin la alarma de los 7 días.',
          campo('Por qué', inp('f-motivo', '', 'text', ' maxlength="140" autocomplete="off" placeholder="La paga en mano el primer día"')), 'Confirmar sin señal', function () {
            if (!val('f-motivo')) throw new Error('Di por qué: queda en su historial.');
            return llamar('cobros_confirmar_sin_senal', { ie: ie, motivo: val('f-motivo') }).then(function () { return e.NOMBRE + ', confirmado'; });
          });
      }
      function devolverTxt(k) { return k.devuelve > 0 ? 'Devolver ' + euros(k.devuelve) : 'Descontar ' + euros(k.descuenta) + ' de lo que debe'; }
      function formSenalBaja(ie, valor) {
        var e = M.cobEq[ie]; if (!e) return;
        var dev = valor === 'Devolver', lj = e.COBRO_BAJA === 'Lo jugado';
        var dif = Math.round((num(e.SENAL_PAGADA) + num(e.INSCRIPCION_PAGADA) - num(e.JUGADO)) * 100) / 100, k = compensa(e, lj ? dif : 0);
        // T0905 · Con «Lo jugado», lo que se devuelve es lo pagado de más que lo jugado, no la señal. T1056: antes, lo que debe.
        formulario(lj ? (dev ? devolverTxt(k) : 'Que se quede lo pagado') : dev ? 'Devolver su señal' : 'Que su señal se quede', e.NOMBRE + ', de baja.',
          '<p class="aj5-nota">' + texto(lj ? (dev && k.descuenta > 0 ? 'Han pagado ' + euros(dif) + ' más que lo jugado: ' + (k.devuelve > 0 ? euros(k.descuenta) + ' se descuentan de lo que debe y ' + euros(k.devuelve) + ' salen en Cobros como dinero por devolver hasta que apuntes la devolución.'
              : 'se descuentan de lo que debe' + (k.queda > 0 ? ' y le quedan ' + euros(k.queda) + ' por pagar.' : ' y queda al día.'))
            : dev ? 'Lo pagado de más que lo jugado (' + euros(dif) + ') sale en Cobros como dinero por devolver hasta que apuntes la devolución.' : 'Lo pagado se queda como inscripción.')
            : dev ? 'Su señal (' + euros(e.SENAL_PAGADA) + ') sale en Cobros como dinero por devolver hasta que apuntes la devolución.' : 'La señal se queda como ingreso, aparte en Economía.') + '</p>',
          dev ? (lj ? devolverTxt(k) : 'Devolverla') : 'Que se quede', function () {
            return llamar('cobros_senal_baja', { ie: ie, decision: valor }).then(function () { return !dev ? (lj ? 'Lo pagado se queda' : 'La señal se queda') : lj && !(k.devuelve > 0) ? 'Descontado de lo que debe' : 'Sale por devolver'; });
          });
      }
      function descuentosDe(ie) { return (M.desc || []).filter(function (d) { return d.ID_INSCRIPCION_EQUIPO === ie; }).sort(function (a, b) { return String(a.ID).localeCompare(String(b.ID)); }); }
      /** T0299 · Apuntar un descuento (caso 18): sin IVA, como la tarifa; antes de apuntarlo, lo que es con IVA y lo que deberá. */
      function formDescuento(ie) {
        var e = M.cobEq[ie]; if (!e) return;
        var ya = descuentosDe(ie).reduce(function (t, d) { return t + (num(d.IMPORTE) || 0); }, 0);
        formulario('Descuento a ' + e.NOMBRE, 'Inscripción de ' + euros(e.INSCRIPCION) + ' con IVA' + (e.TIPO_IVA ? ' (' + e.TIPO_IVA + ')' : '') + (num(e.DESCUENTO) ? ', con ' + euros(e.DESCUENTO) + ' ya descontados' : '') + '.',
          campo('Importe', inp('f-imp', '', 'number', ' step="0.01" min="0.01" inputmode="decimal"'), 'Sin IVA, como el precio de la inscripción en Temporada.') +
          campo('Por qué', inp('f-motivo', '', 'text', ' maxlength="140" autocomplete="off" placeholder="Tercer año seguido con nosotras"')) +
          '<div class="u-campo"><span class="u-etiqueta">Cómo queda</span><div id="eq-cubre" class="eq5-cubre"></div></div>', 'Apuntar el descuento', function () {
            var imp = num(val('f-imp')), t = trasDescuento(e, ya, imp);
            if (!(imp > 0)) throw new Error('Di cuánto se le descuenta.');
            if (t.pasa) throw new Error(t.cabe > 0 ? 'Como mucho, ' + euros(t.cabe) + ' sin IVA: no puede pasar de la inscripción.' : 'Ya tiene descontada toda la inscripción.');
            if (!val('f-motivo')) throw new Error('Di por qué: queda en su historial.');
            return llamar('cobros_descuento', { ie: ie, importe: imp, motivo: val('f-motivo') }).then(function (r) {
              S.sel = ie;
              return 'Descuento apuntado. ' + (r && num(r.debe) > 0 ? e.NOMBRE + ' debe ' + euros(r.debe) : e.NOMBRE + ' queda al día');
            });
          }, function () {
            function ver() {
              var imp = num(val('f-imp')), t = trasDescuento(e, ya, imp), cb = vent.querySelector('#eq-cubre');
              if (cb) cb.innerHTML = !(imp > 0) ? '<p class="aj5-nota">' + texto(t.cabe > 0 ? 'Escribe el importe: como mucho, ' + euros(t.cabe) + ' sin IVA.' : 'Ya tiene descontada toda la inscripción.') + '</p>' :
                t.pasa ? '<p class="aj5-nota aj5-debe">' + texto(t.cabe > 0 ? 'Se pasa de la inscripción: como mucho, ' + euros(t.cabe) + ' sin IVA.' : 'Ya tiene descontada toda la inscripción.') + '</p>' :
                '<div class="aj5-per"><span>Descuento con IVA</span><span class="aj5-fin"><b>' + texto(menos(t.conIva)) + '</b></span></div>' +
                '<div class="aj5-per"><span>Deberá</span><span class="aj5-fin"><b>' + texto(t.debe > 0 ? euros(t.debe) : 'Nada') + '</b></span></div>' +
                (t.sobra > 0 ? '<p class="aj5-nota">' + texto('Ya lo había pagado: ' + euros(t.sobra) + ' saldrán de más en Cobros, para dejarlos a cuenta o devolverlos.') + '</p>' : '');
              var b = vent.querySelector('[type=submit]'); if (b) b.textContent = imp > 0 && !t.pasa ? 'Apuntar ' + euros(imp) + ' sin IVA' : 'Apuntar el descuento';
            }
            ver();
            vent.oninput = function (ev) { if (ev.target.id === 'f-imp') ver(); };
          });
      }
      function formQuitarDescuento(id) {
        var d = (M.desc || []).filter(function (x) { return x.ID === id; })[0]; if (!d) return;
        var e = M.cobEq[d.ID_INSCRIPCION_EQUIPO] || {};
        formulario('Quitar el descuento', (d.MOTIVO ? String(d.MOTIVO).replace(/[.\s]+$/, '') + ': ' : '') + euros(d.IMPORTE) + ' sin IVA.',
          '<p class="aj5-nota">' + texto('La inscripción de ' + (e.NOMBRE || 'el equipo') + ' vuelve a subir ' + euros(num(d.IMPORTE_IVA) || d.IMPORTE) + '. Queda en su historial.') + '</p>', 'Quitar el descuento', function () {
            return llamar('cobros_descuento_quitar', { id: id }).then(function (r) {
              return 'Descuento quitado. ' + (e.NOMBRE || 'El equipo') + (r && num(r.debe) > 0 ? ' debe ' + euros(r.debe) : ' queda al día');
            });
          });
      }
      function formAnular(id) {
        var c = M.cobros.filter(function (x) { return x.ID === id; })[0]; if (!c) return;
        var x = cobroTxt(c), e = M.cobEq[c.ID_INSCRIPCION_EQUIPO] || {};
        confirmar({ titulo: '¿Anular el cobro?', texto: x.titulo + ': ' + x.detalle + '. Sus partes quedan borradas en Economía, con el motivo. Si ' +
          (e.NOMBRE || 'el equipo') + ' ya estaba confirmado, sigue confirmado.', accion: 'Anular el cobro',
          cuerpo: campo('Por qué', inp('f-motivo', '', 'text', ' maxlength="140" autocomplete="off" placeholder="El banco devolvió el Bizum"')), hacer: function (f) {
            var m = valDe(f, 'f-motivo');
            if (!m) throw new Error('Di por qué se anula: queda en Economía.');
            return llamar('cobros_anular', { id: id, motivo: m }).then(function () { return 'Cobro anulado'; });
          } });
      }
      function formFacturar(ie) {
        var e = M.cobEq[ie]; if (!e) return;
        var correoFac = (M.ixEq[ie] || {}).FACTURA_EMAIL || '';
        formulario('Emitir la factura', e.NOMBRE, dl([['A nombre de', texto(e.FACTURA_NOMBRE || '')], ['NIF', texto(e.FACTURA_NIF || '')],
          ['Importe', texto(euros(e.INSCRIPCION_PAGADA)) + ' <small>con IVA (' + texto(e.TIPO_IVA || '') + ')</small>']]) +
          (correoFac ? '<label class="aj5-check ec5-mandar"><input type="checkbox" id="f-mandar" checked><span><b>Mandarla ahora al equipo</b><small>A ' + texto(correoFac) + ', el correo de factura que dieron al inscribirse.</small></span></label>'
            : '<p class="aj5-nota">No dieron correo para la factura: después de emitirla, ábrela y mándala tú.</p>') +
          '<p class="aj5-nota">Con el siguiente número de la serie. La señal no va en ella; las camisetas pagadas, sí. Una factura no se borra: se anula en Economía.</p>',
          correoFac ? 'Emitir y mandar' : 'Emitir la factura', function () {
            var mandar = val('f-mandar') === true;
            return llamar('cobros_facturar', { ie: ie }).then(function (r) {
              var hecho = 'Factura ' + ((r && r.numero) || '') + ' emitida';
              if (!r || !r.id) return hecho;
              // T0904 · Su PDF y, si se ha pedido, mandarlo. La factura ya está emitida: si esto falla, se dice y se sigue.
              return llamar('factura', mandar ? { factura: r.id, mandar: {} } : { factura: r.id }).then(function (x) {
                return mandar ? hecho + (x && x.buzon ? ' y dejada en el buzón de pruebas' : ' y mandada a ' + (x && x.para || 'su correo')) : hecho;
              }, function (er) { return hecho + (mandar ? ', pero no se ha mandado: ' : ', pero su PDF no se ha hecho: ') + limpio(er); });
            });
          }, function () {
            vent.onchange = function (ev) { if (ev.target.id === 'f-mandar') vent.querySelector('[type=submit]').textContent = ev.target.checked ? 'Emitir y mandar' : 'Emitir la factura'; };
          });
      }
      /** T0904 · Abre el PDF de una factura emitida (por su número): la pestaña, al pulsar; el enlace firmado, cuando llega. */
      function verFactura(numero) {
        var w = window.open('', '_blank');
        if (w) w.document.title = 'Preparando…';
        llamar('factura', { factura: numero }).then(function (r) {
          return ctx.llamar('archivo_firmar', [{ cubo: 'facturas', rutas: [r.ruta] }]).then(function (m) {
            var u = m && m[r.ruta];
            if (!u) throw new Error('No se ha podido abrir: vuelve a intentarlo.');
            if (w) w.location.href = u; else window.location.href = u;
          });
        }).catch(function (er) { if (w) w.close(); ctx.aviso(limpio(er)); });
      }
      /** T0904 · Mandar una factura emitida adjunta: el correo y el texto, los de la base; se pueden cambiar. */
      function formMandarFactura(numero) {
        ctx.llamar('economia_papel', [{ factura: numero }]).then(function (d) {
          d = d || {};
          if (d.estado === 'Anulada') { ctx.aviso(numero + ' está anulada: ya no se manda.'); return; }
          formulario('Mandar la ' + numero, euros(d.total) + (d.cliente && d.cliente.nombre ? ', a ' + d.cliente.nombre : ''), // T1006: dicho, sin «·»
            campo('Para', inp('f-para', d.correo || '', 'email', ' autocomplete="off" inputmode="email"'), d.correo ? 'El correo de factura del equipo. Puedes poner otro.' : 'No dieron correo para la factura: escribe uno.') +
            campo('Mensaje', '<textarea id="f-texto" rows="6">' + texto(d.texto || '') + '</textarea>') +
            '<p class="aj5-nota">Va adjunto: ' + texto(d.archivo || numero + '.pdf') + '.</p>',
            'Mandar la factura', function () {
              return llamar('factura', { factura: numero, mandar: { para: val('f-para'), texto: val('f-texto'), asunto: d.asunto } }).then(function (r) {
                return r && r.buzon ? 'Dejada en el buzón de pruebas: aquí no salen correos' : 'Mandada a ' + (r && r.para || val('f-para'));
              });
            });
        }, function (er) { ctx.aviso(limpio(er)); });
      }
      /** El mensaje a la capitana, escrito por la base: por WhatsApp, por correo o copiado. */
      function verMensaje(ie, tipo) {
        return ctx.llamar('cobros_mensaje', [{ ie: ie, tipo: tipo }]).then(function (m) {
          m = m || {};
          var e = M.cobEq[ie] || M.ixEq[ie] || {};
          var wa2 = whatsapp(m.telefono, m.texto);
          ventana('<h2 id="eq-vt">' + (tipo === 'senal' ? 'Recordar la señal' : 'Estado del equipo') + '</h2><p class="u-nota">' + texto('Para ' + (m.capitana_menor ? (m.a_quien ? m.a_quien + ', la persona adulta de ' : 'la persona adulta de ') : m.capitana ? m.capitana + ', capitana de ' : '') + (e.NOMBRE || '')) + '</p>' +
            '<p class="eq5-msg eq5-msg-l">' + texto(m.texto || '') + '</p><p class="u-error" role="alert" hidden></p>' +
            '<div class="n-botones">' + (wa2 ? '<a class="u-btn u-btn-accion" href="' + texto(wa2) + '" target="_blank" rel="noopener" data-cerrar>' + ICO.msj + 'Por WhatsApp</a>' : '') +
            (m.correo ? '<button type="button" class="u-btn' + (wa2 ? '' : ' u-btn-accion') + '" id="f-correo">Por correo</button>' : '') +
            '<button type="button" class="u-btn" id="f-copiar">Copiar el mensaje</button><button type="button" class="u-btn u-btn-texto" data-cerrar>Cerrar</button></div>' +
            (!wa2 && !m.correo ? '<p class="aj5-nota">' + (m.capitana_menor ? 'La capitana es menor y falta la persona adulta: ponla en la ficha del equipo.' : 'La capitana no tiene teléfono ni correo: cópialo y mándaselo como puedas.') + '</p>' : ''), function () {
              vent.onclick = function (ev) {
                if (ev.target.closest('#f-copiar')) { try { navigator.clipboard.writeText(m.texto || ''); ctx.aviso('Copiado'); } catch (x) { ctx.aviso('No se ha podido copiar'); } }
                if (ev.target.closest('#f-correo')) {
                  ev.target.disabled = true;
                  llamar('cobros_enviar', { ie: ie, tipo: tipo }).then(function (r) { cerrar(); ctx.aviso('Enviado a ' + ((r && r.para) || 'la capitana')); pintar(); },
                    function (er) { ev.target.disabled = false; verError(limpio(er)); });
                }
              };
            });
        }, function (er) { ctx.aviso(limpio(er)); });
      }

      /* T1087 · En el diseño nuevo, la temporada dentro de Filtros (casi nunca se cambia). guardarTemp dice si ha cambiado: la liga
         y el equipo elegidos eran de la otra. */
      function htmlTemp() {
        if (!ctx.disenoNuevo || M.temps.length < 2) return '';
        return campo('Temporada', sel('f-temp', M.temps.slice().sort(function (a, b) { return String(b.FECHA_INICIO).localeCompare(String(a.FECHA_INICIO)); }).map(function (t) { return [t.ID, t.NOMBRE]; }), S.temp));
      }
      function ponerTemp(id) { S.temp = id; S.sel = ''; PARTIDOS = null; }
      function guardarTemp() {
        var x = vent.querySelector('#f-temp');
        if (!x || !x.value || x.value === S.temp) return false;
        ponerTemp(x.value); return true;
      }
      function formFiltros() {
        var temp = htmlTemp();
        if (S.vista === 'cobros') {
          formulario('Filtros', '', temp + '<div class="u-campo"><span class="u-etiqueta">Qué enseñar</span>' + radios('f-que', QUE_C, S.FC.que) + '</div>', 'Ver los cobros', function () {
            S.FC = { que: marcado('f-que') || 'todo' }; S.sel = ''; guardarTemp(); return null;
          });
          return;
        }
        if (S.vista === 'jugadoras') {
          formulario('Filtros', '', temp + campo('Equipo', sel('f-equipo', M.equipos.filter(function (e) { return !esBaja(e); }).sort(function (a, b) { return nombreOrden(a.NOMBRE, b.NOMBRE); }).map(function (e) { return [e.ID, e.NOMBRE]; }), S.FJ.equipo, 'Todos')) +
            '<div class="u-campo"><span class="u-etiqueta">Qué enseñar</span>' + radios('f-que', QUE_J, S.FJ.que) + '</div>', 'Ver las jugadoras', function () {
              S.FJ = { equipo: val('f-equipo'), que: marcado('f-que') || 'todas' }; S.sel = ''; if (guardarTemp()) S.FJ.equipo = ''; return null;
            });
          return;
        }
        var q = '', liga = S.F.liga;
        function ligasHtml() {
          return '<div class="eq5-ligas">' + '<button type="button" class="eq5-opl' + (!liga ? ' on' : '') + '" data-liga=""><span>Todas</span></button>' + ligasPorDia(M.resumen.length ? M.resumen : M.ligas, M.equipos, q).map(function (g) {
            return '<div class="eq5-gd">' + texto(g.dia) + '</div>' + g.ligas.map(function (x) {
              return '<button type="button" class="eq5-opl' + (liga === x.id ? ' on' : '') + '" data-liga="' + texto(x.id) + '"><span>' + texto(x.nombre) + '</span><small>' + plural(x.n, 'equipo', 'equipos') + '</small></button>';
            }).join('');
          }).join('') + '</div>';
        }
        function cuantos() {
          var F = { liga: liga, que: marcado('f-que') || 'todos', sinGrupo: val('f-grupo') === true, sinXporty: val('f-xporty') === true };
          var n = filtrarEquipos(M.equipos, F, S.busca, M.nombres).length;
          var b = vent.querySelector('[type=submit]'); if (b) b.textContent = temp && val('f-temp') !== S.temp ? 'Ver los equipos' : 'Ver ' + plural(n, 'equipo', 'equipos');
        }
        formulario('Filtros', '', temp + '<div class="u-campo"><span class="u-etiqueta">Liga</span><input type="search" id="f-ligaq" placeholder="Buscar liga" autocomplete="off"><div id="f-ligas">' + ligasHtml() + '</div></div>' +
          '<div class="u-campo"><span class="u-etiqueta">Qué enseñar</span>' + radios('f-que', QUE, S.F.que) + '</div>' +
          (SOCIO ? '<div class="u-campo"><span class="u-etiqueta">Fuera de la app</span><label class="aj5-check"><input type="checkbox" id="f-grupo"' + (S.F.sinGrupo ? ' checked' : '') + '><span>Sin grupo de WhatsApp</span></label>' +
            '<label class="aj5-check"><input type="checkbox" id="f-xporty"' + (S.F.sinXporty ? ' checked' : '') + '><span>Sin Xporty</span></label></div>' : ''), 'Ver los equipos', function () {
            S.F = { liga: liga, que: marcado('f-que') || 'todos', sinGrupo: val('f-grupo') === true, sinXporty: val('f-xporty') === true }; S.sel = ''; if (guardarTemp()) S.F.liga = ''; return null;
          }, function () {
            cuantos();
            vent.oninput = function (ev) { if (ev.target.id === 'f-ligaq') { q = ev.target.value; vent.querySelector('#f-ligas').innerHTML = ligasHtml(); } };
            vent.onchange = cuantos;
            vent.onclick = function (ev) { var b = ev.target.closest('[data-liga]'); if (b) { liga = b.getAttribute('data-liga'); vent.querySelector('#f-ligas').innerHTML = ligasHtml(); cuantos(); } };
            var pieB = vent.querySelector('[data-cerrar]');
            if (pieB) { pieB.textContent = 'Quitar filtros'; pieB.removeAttribute('data-cerrar'); pieB.setAttribute('data-quitar-todo', ''); }
          });
      }

      /* ---------- eventos ---------- */

      /** T0959 · «Ver su área». T1199 · Es la página de su equipo en Competiciones, solo para mirar; «Volver» trae aquí. */
      function verArea(id) {
        // T1250 · El teclado se cierra antes de salir: en la app instalada, la otra web se abre encima y no tiene que heredar su hueco.
        if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
        location.href = window.DIRECCIONES.mirar(id, 'equipos');
      }

      el.addEventListener('click', function (ev) {
        var t = ev.target, b;
        if (t.closest('[data-cob-otra]')) { cobrosFallo = ''; pintar(); return; }
        if ((b = t.closest('[data-ver-area]'))) { verArea(b.getAttribute('data-ver-area')); return; }
        if (t.closest('[data-cerrar]') && velo.contains(t)) { cerrar(); return; }
        if (t === velo) { cerrar(); return; }
        if (t.closest('[data-quitar-todo]')) { S.F = { que: 'todos', liga: '', sinGrupo: false, sinXporty: false }; S.FJ = { que: 'todas', equipo: '' }; S.FC = { que: 'todo' }; S.busca = ''; if (otraTemp()) ponerTemp(''); cerrar(); pintar(); return; }
        if (velo.contains(t)) {
          if ((b = t.closest('[data-no-es]'))) { var id0 = b.getAttribute('data-no-es'); fotoAccion(id0, 'no_es').then(function () { cerrar(); ctx.aviso('Vuelve a fotos sin vincular'); pintar(); }, function (er) { ctx.aviso(limpio(er)); }); }
          else if ((b = t.closest('[data-quitar-foto]'))) quitarFoto(b.getAttribute('data-quitar-foto'));
          return;
        }
        if ((b = t.closest('[data-vista]'))) { S.vista = b.getAttribute('data-vista'); S.sel = ''; S.busca = ''; S.masC = {}; guardarLocal('vista', S.vista); pintar(); return; }
        if (t.closest('#eq-filtros')) { formFiltros(); return; }
        if ((b = t.closest('[data-frec]'))) { // T1087
          var fq = b.getAttribute('data-frec');
          if (S.vista === 'jugadoras') S.FJ.que = S.FJ.que === fq ? 'todas' : fq; else S.F.que = S.F.que === fq ? 'todos' : fq;
          S.sel = ''; pintar(); return;
        }
        if ((b = t.closest('[data-quitar]'))) {
          var k = b.getAttribute('data-quitar');
          if (k === 'f-liga') S.F.liga = ''; if (k === 'f-que') S.F.que = 'todos'; if (k === 'f-grupo') S.F.sinGrupo = false; if (k === 'f-xporty') S.F.sinXporty = false;
          if (k === 'temp') ponerTemp('');
          if (k === 'fj-que') S.FJ.que = 'todas'; if (k === 'fj-equipo') S.FJ.equipo = ''; if (k === 'fc-que') S.FC.que = 'todo';
          pintar(); return;
        }
        if (t.matches && t.matches('input[data-casilla]')) {
          var ie = t.getAttribute('data-ie'), ij = t.getAttribute('data-ij'), c = t.getAttribute('data-casilla'), v = t.checked;
          llamar('equipos_casilla', { ie: ie || null, ij: ij || null, campo: c, valor: v }).then(function () { if (!(S.F.sinGrupo || S.F.sinXporty)) pintar(); else ctx.aviso(v ? 'Marcado' : 'Desmarcado'); },
            function (er) { t.checked = !v; ctx.aviso(limpio(er)); });
          return;
        }
        if (t.closest('label.eq5-casilla')) return;
        if ((b = t.closest('[data-ir]'))) { S.vista = b.getAttribute('data-ir'); S.sel = ''; S.fotoQ = ''; if (b.hasAttribute('data-dia')) S.buscanDia = b.getAttribute('data-dia'); pintar(); window.scrollTo(0, 0); return; }
        if ((b = t.closest('[data-ir-j]'))) { S.vista = 'jugadoras'; S.sel = b.getAttribute('data-ir-j'); S.busca = ''; pintar(); window.scrollTo(0, 0); return; }
        if ((b = t.closest('[data-apuntar-antes]'))) { formApuntarAntes(b.getAttribute('data-apuntar-antes')); return; }
        if ((b = t.closest('[data-apuntar]'))) { formApuntar(b.getAttribute('data-apuntar')); return; }
        if ((b = t.closest('[data-ir-cobros]'))) { S.vista = 'cobros'; S.sel = b.getAttribute('data-ir-cobros'); S.busca = ''; guardarLocal('vista', 'cobros'); pintar(); window.scrollTo(0, 0); return; }
        if ((b = t.closest('[data-ir-equipo]'))) { S.vista = 'equipos'; S.sel = b.getAttribute('data-ir-equipo'); S.busca = ''; guardarLocal('vista', 'equipos'); pintar(); window.scrollTo(0, 0); return; }
        if ((b = t.closest('[data-mas-c]'))) { S.masC[b.getAttribute('data-mas-c')] = true; pintar(); return; }
        if ((b = t.closest('[data-de-mas]'))) {
          var dm = el.querySelector('input[name="dm"]:checked'), dec = dm ? dm.value : 'A cuenta';
          b.disabled = true;
          llamar('cobros_de_mas', { ie: b.getAttribute('data-de-mas'), decision: dec, cobro: null }).then(function () { ctx.aviso(dec === 'A cuenta' ? 'Dejado a cuenta' : 'Sale por devolver'); pintar(); },
            function (er) { b.disabled = false; ctx.aviso(limpio(er)); });
          return;
        }
        if (t.matches && t.matches('input[name="dm"]')) {
          var bd = el.querySelector('[data-de-mas]');
          if (bd) bd.textContent = t.value === 'A cuenta' ? 'Dejar ' + euros(bd.getAttribute('data-importe')) + ' a cuenta' : 'Devolver ' + euros(bd.getAttribute('data-importe'));
          return;
        }
        if ((b = t.closest('[data-devolver]'))) { formDevolver(b.getAttribute('data-devolver')); return; }
        if ((b = t.closest('[data-cobro-baja]'))) {
          var cbv = b.getAttribute('data-valor'); b.disabled = true;
          llamar('cobros_baja', { ie: b.getAttribute('data-cobro-baja'), decision: cbv })
            .then(function () { ctx.aviso(cbv === 'Todo' ? 'Se cobra todo' : 'Se cobra lo jugado'); pintar(); }, function (er) { b.disabled = false; ctx.aviso(limpio(er)); });
          return;
        }
        if ((b = t.closest('[data-senal-baja]'))) { formSenalBaja(b.getAttribute('data-senal-baja'), b.getAttribute('data-valor')); return; }
        if ((b = t.closest('[data-sin-senal]'))) { formSinSenal(b.getAttribute('data-sin-senal')); return; }
        if ((b = t.closest('[data-facturar]'))) { formFacturar(b.getAttribute('data-facturar')); return; }
        if ((b = t.closest('[data-ver-fac]'))) { verFactura(b.getAttribute('data-ver-fac')); return; }
        if ((b = t.closest('[data-mandar-fac]'))) { formMandarFactura(b.getAttribute('data-mandar-fac')); return; }
        if ((b = t.closest('[data-anular-cobro]'))) { formAnular(b.getAttribute('data-anular-cobro')); return; }
        if ((b = t.closest('[data-descuento]'))) { formDescuento(b.getAttribute('data-descuento')); return; }
        if ((b = t.closest('[data-quitar-descuento]'))) { formQuitarDescuento(b.getAttribute('data-quitar-descuento')); return; }
        if ((b = t.closest('[data-mensaje]'))) { verMensaje(b.getAttribute('data-ie'), b.getAttribute('data-mensaje')); return; }
        var f = t.closest('[data-sel]');
        if (f) { S.sel = f.getAttribute('data-sel'); S.todas = false; S.verDoc = false; pintar(); if (window.innerWidth < 900 && !(ctx.disenoNuevo && window.innerWidth < 700)) window.scrollTo(0, 0); return; }
        if (t.closest('[data-volver]')) { S.sel = ''; pintar(); return; }
        if (t.closest('[data-doc]')) { S.verDoc = !S.verDoc; pintar(); return; }
        if ((b = t.closest('[data-bueno]'))) { var a1 = aviso(b.getAttribute('data-bueno')); if (a1) formBueno(a1); return; }
        if ((b = t.closest('[data-posponer]'))) { var a2 = aviso(b.getAttribute('data-posponer')); if (a2) formPosponer(a2); return; }
        if ((b = t.closest('[data-deshacer]'))) { llamar('equipos_aviso_deshacer', { clave: b.getAttribute('data-deshacer') }).then(function () { ctx.aviso('Vuelve a avisar'); pintar(); }, function (er) { ctx.aviso(limpio(er)); }); return; }
        if ((b = t.closest('[data-editar]'))) { var e1 = M.ixEq[b.getAttribute('data-editar')]; if (e1) formEditar(e1); return; }
        if ((b = t.closest('[data-copiar-msg]'))) { copiarMsg(b.getAttribute('data-copiar-msg')); return; }
        if ((b = t.closest('[data-permiso]'))) { var e3 = M.ixEq[b.getAttribute('data-permiso')]; if (e3) formPermiso(e3); return; } // T1168
        if ((b = t.closest('[data-adulta]'))) { var e4 = M.ixEq[b.getAttribute('data-adulta')]; if (e4) formAdulta(e4); return; }
        if ((b = t.closest('[data-capitana]'))) { var e2 = M.ixEq[b.getAttribute('data-capitana')]; if (e2) formCapitana(e2); return; }
        if ((b = t.closest('[data-baja]'))) { var e3 = M.ixEq[b.getAttribute('data-baja')]; if (e3) formBaja(e3); return; }
        if ((b = t.closest('[data-np-anadir]'))) { var e6 = M.ixEq[b.getAttribute('data-np-anadir')]; if (e6) formDiaNoPuede(e6); return; } // T0832
        if ((b = t.closest('[data-np-quitar]'))) { var q6 = b.getAttribute('data-np-quitar').split('|'); quitarDiaNoPuede(q6[0], q6[1]); return; }
        if ((b = t.closest('[data-np-mover]'))) { var m6 = b.getAttribute('data-np-mover').split('|'); if (M.ixEq[m6[0]]) formMoverNoPuede(M.ixEq[m6[0]], m6[1]); return; }
        if ((b = t.closest('[data-cambiar-liga]'))) { var e4 = M.ixEq[b.getAttribute('data-cambiar-liga')]; if (e4) formCambiarLiga(e4); return; }
        if ((b = t.closest('[data-meter-liga]'))) { var e5 = M.ixEq[b.getAttribute('data-meter-liga')]; if (e5) formMeterEnLiga(e5); return; }
        if ((b = t.closest('[data-editar-j]'))) { formJugadora(b.getAttribute('data-editar-j')); return; }
        if ((b = t.closest('[data-dorsal]'))) { formDorsal(b.getAttribute('data-dorsal')); return; }
        if ((b = t.closest('[data-cambiar]'))) { formCambiar(b.getAttribute('data-cambiar')); return; }
        if ((b = t.closest('[data-baja-j]'))) { formBajaJugadora(b.getAttribute('data-baja-j')); return; }
        if ((b = t.closest('[data-unir]'))) { formUnir(b.getAttribute('data-unir')); return; }
        if ((b = t.closest('[data-historial]'))) { verHistorial(b.getAttribute('data-historial')); return; }
        if ((b = t.closest('[data-colocar]'))) { formColocar(b.getAttribute('data-colocar')); return; }
        if ((b = t.closest('[data-revision]'))) {
          b.disabled = true;
          llamar('equipos_revision', { id: b.getAttribute('data-revision'), valor: b.getAttribute('data-valor') }).then(function () { ctx.aviso('Hecho'); pintar(); }, function (er) { b.disabled = false; ctx.aviso(limpio(er)); });
          return;
        }
        if ((b = t.closest('[data-subir]')) || (b = t.closest('[data-subir-j]'))) {
          var inp2 = $('eq-subir');
          inp2.multiple = !b.hasAttribute('data-subir-j');
          inp2.onchange = function () { subir(inp2.files, b.hasAttribute('data-subir-j') ? { jugadora: b.getAttribute('data-subir-j') } : b.getAttribute('data-subir') ? { equipo: b.getAttribute('data-subir') } : null); inp2.value = ''; };
          inp2.click(); return;
        }
        if ((b = t.closest('[data-foto]'))) { if (S.vista !== 'fotos') verFoto(b.getAttribute('data-foto')); return; }
        if ((b = t.closest('[data-es-ella]'))) {
          var fv = M.sinVincular[S.fotoI];
          if (fv) fotoAccion(fv.ID, 'asignar', { id_jugadora: b.getAttribute('data-es-ella') }).then(function () { S.fotoQ = ''; ctx.aviso('Foto vinculada'); pintar(); }, function (er) { ctx.aviso(limpio(er)); });
          return;
        }
        if (t.closest('[data-es-equipo]')) {
          var fv2 = M.sinVincular[S.fotoI];
          if (!fv2) return;
          var eqs = M.equipos.filter(function (e) { return !esBaja(e); }).sort(function (a, b2) { return nombreOrden(a.NOMBRE, b2.NOMBRE); });
          formulario('¿De qué equipo es?', fv2.NOMBRE_ORIGINAL || '', campo('Equipo', sel('f-eq', eqs.map(function (e) { return [e.ID, e.NOMBRE + (e.COLOR ? ', ' + e.COLOR.toLowerCase() : '')]; }), '', 'Elige')), 'Es de este equipo', function () {
            if (!val('f-eq')) throw new Error('Elige el equipo.');
            return fotoAccion(fv2.ID, 'asignar', { ie: val('f-eq') }).then(function () { S.fotoQ = ''; return 'Foto vinculada'; });
          });
          return;
        }
        if (t.closest('[data-saltar]')) { S.fotoI++; S.fotoQ = ''; pintar(); return; }
        if ((b = t.closest('[data-quitar-foto]'))) { quitarFoto(b.getAttribute('data-quitar-foto')); return; }
      });
      el.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' && ev.target.matches && ev.target.matches('tr[data-sel]')) ev.target.click();
        if (ev.key === 'Escape' && velo.classList.contains('abierto')) cerrar();
      });
      el.addEventListener('input', function (ev) {
        var id = ev.target.id;
        if (id !== 'eq-busca' && id !== 'eq-fotoq') return;
        if (id === 'eq-busca') S.busca = ev.target.value; else S.fotoQ = ev.target.value;
        var pos = ev.target.selectionStart; pintar();
        var b = $(id); if (b) { b.focus(); try { b.setSelectionRange(pos, pos); } catch (x) { /* ese campo no lo admite: solo es comodidad */ } }
      });
      el.addEventListener('change', function (ev) {
        if (ev.target.id === 'eq-temp') { S.temp = ev.target.value; S.sel = ''; PARTIDOS = null; pintar(); }
        if (ev.target.id === 'eq-buscan-dia') { S.buscanDia = ev.target.value; pintar(); }
      });

      ctx.alCambiar(function (t) { if ((TABLAS.indexOf(t) >= 0 || DE_COBROS.indexOf(t) >= 0) && !velo.classList.contains('abierto')) pintar(); });
      T.leer(TABLAS).then(function () { pintar(); abrirDeFuera(); }, function (er) { if (abrirV && ctx.quitarFondo) ctx.quitarFondo(); cuerpo.innerHTML = vacio('No se han podido traer los equipos', limpio(er)); });
    }
  });
})();
