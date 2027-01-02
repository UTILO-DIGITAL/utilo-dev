/*
 * Ligas · plataforma de Konamigas sobre Supabase (T0394, K5) · clientes/konamigas/modulos/competicion de utilo-apps
 *
 * Las ligas de Konamigas para todo el que entra, cada uno con lo suyo (sus roles, T0390; quién ve qué lo dicen las reglas
 * por fila de la base, y aquí solo se ofrece lo que sus roles le dejan hacer):
 * - Arriba, la barra de la plataforma: buscar un equipo y «Filtros» (la hoja de siempre: Temporada, Liga y, a quien arbitra o
 *   gestiona, Solo mis partidos). Debajo, tres pestañas: Partidos, Clasificación y Goleadoras; a los socios, también Premios.
 * - Partidos: los días de juego de la liga en una tira (J1, J2… y JR, los de recuperación), con una barrita de cómo va cada
 *   uno; debajo, los partidos del día elegido con su marcador, hora, campo y árbitro, quién descansa y lo que hay que saber
 *   (aplazado y cuándo se recupera, no presentado, quién debe una multa). Con «Todas» las ligas, como el calendario de un
 *   árbitro. Arriba, lo pendiente: actas por cerrar, aplazados por recuperar y anulados sin su sanción.
 * - Clasificación y Goleadoras salen de las vistas de la base (clasificacion, goleadoras, ligas_resumen), que cuentan todos
 *   los partidos aunque quien mira solo vea los suyos.
 * - La fase final (T0313): bloques fijos de 4 por la clasificación (Oro, Plata…), semifinales una semana y final y tercer
 *   puesto la siguiente, en los horarios de la liga. Sus partidos van atados al puesto: quien lleva la liga los crea cuando
 *   quiera (ligas_fase_final) y cada puesto pasa a ser su equipo al acabar la liga (lo hace la base). Hasta entonces se ve
 *   quién iría si la liga acabara hoy. Sale en Partidos («Semis» y «Final» en la tira) y en Clasificación, debajo de la
 *   tabla, que solo cuenta la liga. Un empate se decide por penaltis, en el acta.
 * - Fichas: la del partido (marcador con los colores, quién marcó, datos, sanciones y lo que se puede hacer), la del equipo
 *   (cómo va, próximo partido, últimos resultados, plantilla, su carta de aplazamiento y sus sanciones) y la de una jugadora
 *   (sus goles por temporada).
 * - Hacer (lo que dejan sus roles; la base lo vuelve a mirar):
 *   - El árbitro de un partido, desde ese día: el acta (resultado y quién marcó), un equipo no se presentó o se suspendió.
 *   - Quien gestiona la liga o el partido: además, aplazar (con la carta del equipo, ligas_carta), anular, campo libre,
 *     árbitro y notas; mover a otro hueco del día, intercambiar dos jornadas y recuperar aplazados en huecos libres, con la
 *     lista de capitanas para avisarlas por WhatsApp con el mensaje escrito; «No pueden a esta hora» (T0831: la base propone
 *     con qué partido de la jornada intercambiar la hora, por turno, y las capitanas sin avisar salen en Hoy); y las sanciones: apuntarlas, cobrar la multa
 *     (factura en Economía) y pagar al rival (justificante en PDF, la función del servidor justificante).
 *   - Lo interno (admin, socio): todo, también el importe de una multa y los premios (T0298): la pestaña Premios, con los de toda
 *     la temporada (lo que falta primero) y su coste frente al presupuesto de premios de Economía; se apunta cada premio una
 *     vez para varias ligas o fases (sale uno en cada una), la base propone la ganadora con lo jugado y se apunta la entrega.
 *   - La capitana y la jugadora: mirar la liga entera, como en la web pública. T1170: la base les da la fila entera solo de
 *     sus partidos; los demás les llegan de las vistas públicas (PARTIDOS_PUBLICOS, GOLES_PUBLICOS), marcados con _publico: sin
 *     árbitro ni motivo, y la pantalla no los da por vacíos. Lo mismo a quien arbitra o gestiona, con las ligas que no lleva.
 * Escribe con las funciones ligas_* de la base (T0392); la pantalla cambia al momento y, al acabar, vuelve a leer lo que ha
 * cambiado. En directo (Realtime): partidos, goles y sanciones. Sin ↻.
 * Los cálculos (CALC) se prueban en node (herramientas/probar-competicion.js). Estilos: estilos/base.css (.lg-*) y la barra y
 * la hoja de estilos/kanban.css, como el resto de la plataforma.
 */
(function () {
  'use strict';

  var TABLAS = ['TEMPORADAS', 'COMPETICIONES', 'LIGAS', 'PARTIDOS', 'GOLES', 'CAMPOS', 'INSTALACIONES', 'CALENDARIO', 'HUECOS', 'SANCIONES',
    'EQUIPOS_INSCRITOS', 'STAFF', 'STAFF_NOMBRES', 'COLORES', 'CONFIG', 'CLASIFICACION', 'GOLEADORAS', 'LIGAS_RESUMEN', 'KOPA_CONJUNTA'];
  /** Lo que cambia en la base al escribir con cada función: se vuelve a leer al acabar (la base no devuelve las filas). */
  var CAMBIA = {
    ligas_acta: ['PARTIDOS', 'GOLES', 'CLASIFICACION', 'GOLEADORAS', 'LIGAS_RESUMEN', 'KOPA_CONJUNTA'],
    ligas_partido: ['PARTIDOS', 'GOLES', 'SANCIONES', 'CLASIFICACION', 'GOLEADORAS', 'LIGAS_RESUMEN', 'KOPA_CONJUNTA'],
    ligas_mover: ['PARTIDOS'], ligas_jornadas: ['PARTIDOS'], ligas_recuperar: ['PARTIDOS', 'CLASIFICACION'], ligas_no_pueden: ['PARTIDOS'], ligas_no_pueden_avisada: [], ligas_nunca_pueden_quitar: [], ligas_peticion_contestar: [], // T0831, T1254 (lo demás lo guarda la pantalla)
    ligas_sancion: ['SANCIONES'], ligas_sancion_quitar: ['SANCIONES'], ligas_sanciones_faltan: ['SANCIONES'],
    ligas_sancion_pagar: ['SANCIONES'], ligas_sancion_despagar: ['SANCIONES'], justificante: ['SANCIONES'],
    ligas_fase_final: ['PARTIDOS', 'EQUIPOS_INSCRITOS'], ligas_fase_final_quitar: ['PARTIDOS', 'EQUIPOS_INSCRITOS'],
    // T0298 · Los premios (solo los socios leen sus vistas).
    ligas_premios_apuntar: ['PREMIOS_DETALLE', 'ECONOMIA_PREMIOS'], ligas_premio_cambiar: ['PREMIOS_DETALLE', 'ECONOMIA_PREMIOS'],
    ligas_premio_ganadora: ['PREMIOS_DETALLE', 'ECONOMIA_PREMIOS'], ligas_premio_entregar: ['PREMIOS_DETALLE', 'ECONOMIA_PREMIOS'],
    ligas_premio_quitar: ['PREMIOS_DETALLE', 'ECONOMIA_PREMIOS']
  };
  /** T0298 · Lo que leen los premios: solo a los socios (para los demás, la base no da nada). */
  // T1244 · El contorno de la camiseta de la web pública (competiciones/tela.js · CUERPO), para las listas de árbitros y gestores.
  var CUERPO_CAM = 'M204 40C222 80 338 80 356 40C398 48 438 58 466 84C500 124 530 196 552 262C528 284 488 302 456 308C448 286 440 268 432 250C434 330 435 430 438 524C340 536 220 536 122 524C125 430 126 330 128 250C120 268 112 286 104 308C72 302 32 284 8 262C30 196 60 124 94 84C122 58 162 48 204 40Z';
  var TABLAS_PREMIOS = ['PREMIOS_DETALLE', 'ECONOMIA_PREMIOS'];
  var DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  var DIAS_CORTOS = ['do', 'lu', 'ma', 'mi', 'ju', 'vi', 'sá']; // T0829 · protocolo de diseño 1.5: dos letras (con una, martes y miércoles son iguales)
  var MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  var MESES_LARGOS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  var FUERA = ['Aplazado', 'Suspendido', 'Anulado'];   // no ocupan su hueco y llevan motivo
  var POR_RECUPERAR = ['Aplazado', 'Suspendido'];     // se vuelven a jugar otro día (normativa)
  var MOTIVOS_SUSPENDER = ['Lluvia', 'Lesión', 'Pista en mal estado', 'Otro'];
  var TIPOS_SANCION = ['No presentado', 'Aplazamiento fuera de plazo', 'Aplazamiento sin carta', 'Retraso', 'Alineación indebida', 'Conducta', 'Otro'];
  var EN_PROPIA = 'En propia', PUNTUALIDAD = 'Puntualidad';
  /** La configuración de Ligas que lee la pantalla, de CONFIG de la base; sin ella (la jugadora no la ve), la de siempre. */
  var CONFIG_LIGAS = { PUNTOS: { GANAR: 3, EMPATAR: 1, PERDER: 0 }, RESULTADO_ANULADO: 5, CARTA_DIAS: 7, SIN_CLASIFICACION: ['Copa', 'Supercopa'],
    SANCION_MULTAS: { 'No presentado': { MULTA: 60, RIVAL: 50, ARBITRO: 10 }, 'Aplazamiento fuera de plazo': { MULTA: 60, RIVAL: 50, ARBITRO: 10 },
      'Aplazamiento sin carta': { MULTA: 60, RIVAL: 50, ARBITRO: 10 }, 'Alineación indebida': { MULTA: 60, RIVAL: 50, ARBITRO: 10 } } };

  /* ======================= cálculos (sin pantalla; se prueban en node) ======================= */

  /* ---------- fechas y números ---------- */

  function dos(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + dos(d.getMonth() + 1) + '-' + dos(d.getDate()); }
  function hoy() { return iso(new Date()); }
  function deIso(s) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || '')); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  function sumarDias(s, n) { var d = deIso(s); if (!d) return ''; d.setDate(d.getDate() + n); return iso(d); }
  /** «2026-11-03» → «03/11/2026»; corta: «03/11». */
  function fecha(s, corta) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || '')); return m ? m[3] + '/' + m[2] + (corta ? '' : '/' + m[1]) : String(s || ''); }
  /** «2026-11-03» → «Martes 3 nov». */
  function fechaDia(s) { var d = deIso(s); return d ? DIAS[d.getDay()] + ' ' + d.getDate() + ' ' + MESES[d.getMonth()] : String(s || ''); }
  /** «2026-11-09» → «lunes 9 de noviembre». */
  function fechaLarga(s) { var d = deIso(s); return d ? DIAS[d.getDay()].toLowerCase() + ' ' + d.getDate() + ' de ' + MESES_LARGOS[d.getMonth()] : String(s || ''); }
  function num(v) { return typeof v === 'number' ? v : String(v == null ? '' : v).trim() === '' ? NaN : Number(v); }
  function orden(a, b) { return a < b ? -1 : a > b ? 1 : 0; }
  function indice(filas, k) { var o = {}; (filas || []).forEach(function (f) { o[String(f[k || 'ID'])] = f; }); return o; }
  function cuando(p) { return String(p.FECHA || '') + ' ' + String(p.HORA || ''); }
  /** 60 → «60 €»; 20.5 → «20,50 €». */
  function euros(n) { n = Math.round(num(n) * 100) / 100 + 0; if (isNaN(n)) return ''; var p = Math.abs(n).toFixed(n % 1 ? 2 : 0).split('.'); return (n < 0 ? '−' : '') + p[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (p[1] ? ',' + p[1] : '') + ' €'; } // T1005: con el punto de los miles

  /* ---------- la configuración ---------- */

  /** La configuración de Ligas: la de CONFIG de la base (texto o JSON) sobre la de siempre; lo que no se entiende, la de siempre. */
  function configuracion(filas) {
    var out = JSON.parse(JSON.stringify(CONFIG_LIGAS));
    (filas || []).forEach(function (f) {
      var c = String(f.ID || ''), v = f.VALOR, x = v;
      if (!(c in CONFIG_LIGAS) || v === '' || v == null) return;
      try { x = JSON.parse(v); } catch (e) { /* texto */ }
      if (c === 'SIN_CLASIFICACION' && typeof x === 'string') x = x.split(',').map(function (s) { return s.trim(); }).filter(String);
      var numero = c === 'RESULTADO_ANULADO' || c === 'CARTA_DIAS';
      var bien = numero ? isFinite(num(x)) : c === 'SIN_CLASIFICACION' ? Array.isArray(x) : !!x && typeof x === 'object' && !Array.isArray(x);
      if (bien) out[c] = numero ? num(x) : x;
    });
    return out;
  }

  /* ---------- temporadas y ligas ---------- */

  /** Las temporadas, de la más nueva a la más vieja; la de hoy (o, si no hay, la más nueva). */
  function temporadas(filas) { return (filas || []).slice().sort(function (a, b) { return orden(String(b.FECHA_INICIO || b.ID), String(a.FECHA_INICIO || a.ID)); }); }
  function temporadaActual(filas, h) {
    var l = temporadas(filas);
    return l.filter(function (t) { return t.FECHA_INICIO && t.FECHA_FIN && t.FECHA_INICIO <= h && h <= t.FECHA_FIN; })[0] || l[0] || null;
  }
  /** Las ligas de una temporada, [{ liga, comp }], por competición (la que empieza antes) y por día de la semana. */
  function ligasDe(comps, ligas, temp) {
    var ci = indice((comps || []).filter(function (c) { return String(c.ID_TEMPORADA) === String(temp); }));
    var dia = function (l) { var i = DIAS.indexOf(l.DIA_SEMANA); return i < 0 ? 9 : (i + 6) % 7; };
    return (ligas || []).filter(function (l) { return ci[l.ID_COMPETICION]; }).map(function (l) { return { liga: l, comp: ci[l.ID_COMPETICION] }; })
      .sort(function (a, b) {
        return orden(String(a.comp.FECHA_INICIO || ''), String(b.comp.FECHA_INICIO || '')) || orden(String(a.comp.NOMBRE), String(b.comp.NOMBRE)) ||
          dia(a.liga) - dia(b.liga) || String(a.liga.NOMBRE).localeCompare(String(b.liga.NOMBRE), 'es');
      });
  }

  /* ---------- partidos ---------- */

  /** ¿Lleva marcador? Jugado o anulado por culpa de un equipo (la base le pone el 0-5 que cuenta), con los dos equipos. */
  function conMarcador(p) { return (p.ESTADO === 'Jugado' || (p.ESTADO === 'Anulado' && !!p.ANULADO_POR)) && !!p.ID_INSCRIPCION_LOCAL && !!p.ID_INSCRIPCION_VISITANTE && isFinite(num(p.GOLES_LOCAL)) && isFinite(num(p.GOLES_VISITANTE)); }
  /** Un partido visto desde un equipo: { p, rival, hay (tiene marcador), a (sus goles), b (los del rival), r ('G', 'E', 'P' o '') }. */
  function resultadoDe(p, ie) {
    var loc = String(p.ID_INSCRIPCION_LOCAL) === String(ie), gl = num(p.GOLES_LOCAL), gv = num(p.GOLES_VISITANTE), hay = conMarcador(p);
    var a = loc ? gl : gv, b = loc ? gv : gl;
    return { p: p, rival: loc ? p.ID_INSCRIPCION_VISITANTE : p.ID_INSCRIPCION_LOCAL, hay: hay, a: a, b: b, r: !hay ? '' : a > b ? 'G' : a < b ? 'P' : 'E' };
  }
  /** ¿Le falta un equipo por un fallo de los datos? En una eliminatoria (elim), uno sin jugar puede tener un equipo por decidir. */
  function incompleto(p, elim) {
    if (p.ESTADO === 'Libre' || !p.ID_INSCRIPCION_LOCAL === !p.ID_INSCRIPCION_VISITANTE) return false;
    return !elim || p.ESTADO === 'Jugado';
  }
  function jornadas(ps) {
    var o = {};
    ps.forEach(function (p) { var j = num(p.JORNADA); if (isFinite(j)) o[j] = 1; });
    return Object.keys(o).map(Number).sort(function (a, b) { return a - b; });
  }
  /**
   * Los días de juego, en orden: [{ fecha, jornadas (sin las recuperaciones), jr (solo recuperaciones), ff, ps }]. ff (T0313):
   * un día de la fase final, «Semifinales» o «Finales» (con final o tercer puesto); vacío si es de la liga.
   */
  function diasDeJuego(ps) {
    var o = {};
    ps.forEach(function (p) { if (p.FECHA) (o[p.FECHA] = o[p.FECHA] || []).push(p); });
    return Object.keys(o).sort().map(function (f) {
      var base = o[f].filter(function (p) { return !p.ID_PARTIDO_ORIGEN; }), js = jornadas(base.filter(function (p) { return !p.FASE; }));
      var ff = base.length > 0 && base.every(function (p) { return !!p.FASE; }) ? (base.every(function (p) { return p.RONDA === 'Semifinal'; }) ? 'Semifinales' : 'Finales') : '';
      return { fecha: f, jornadas: js, jr: !js.length && !ff, ff: ff, ps: o[f] };
    });
  }
  /** Cómo va un día: { jugado, anulado, aplazado (o suspendido), pendiente, total }, sin los de campo libre. */
  function resumenDia(ps) {
    var r = { jugado: 0, anulado: 0, aplazado: 0, pendiente: 0, total: 0 };
    ps.forEach(function (p) {
      if (p.ESTADO === 'Libre' || !p.ID_INSCRIPCION_LOCAL || !p.ID_INSCRIPCION_VISITANTE) return;
      r.total++;
      if (p.ESTADO === 'Jugado') r.jugado++;
      else if (p.ESTADO === 'Anulado') r.anulado++;
      else if (POR_RECUPERAR.indexOf(p.ESTADO) >= 0) r.aplazado++;
      else r.pendiente++;
    });
    return r;
  }
  /* ---------- T1123 · la semana, sin elegir liga ---------- */

  /** El lunes de la semana de un día. */
  function lunesDe(s) { var d = deIso(s); return d ? sumarDias(s, -((d.getDay() + 6) % 7)) : ''; }
  /** ¿Se ha aplazado y aún no tiene cuándo jugarse? recuperados: { id de un partido con su recuperación puesta: 1 }. */
  function sinFechaNueva(p, recuperados) { return POR_RECUPERAR.indexOf(p.ESTADO) >= 0 && !recuperados[p.ID]; }
  /** ¿Es un partido de verdad, con sus dos equipos o por decidir en una eliminatoria? (un hueco libre o uno a medias, no) */
  function esPartido(p) { return p.ESTADO !== 'Libre' && ((!!p.ID_INSCRIPCION_LOCAL && !!p.ID_INSCRIPCION_VISITANTE) || !!p.FASE || !!p.CRUCE); }
  /** ¿Ya ha pasado su día, con sus dos equipos, y nadie ha cerrado el acta? */
  function sinActa(p, h) { return p.ESTADO === 'Programado' && !!p.FECHA && p.FECHA < h && !!p.ID_INSCRIPCION_LOCAL && !!p.ID_INSCRIPCION_VISITANTE; }
  /**
   * Cómo van unos partidos: { jugado, acta (sin cerrar), aplazado (sin fecha nueva), pendiente, total, anulado, movido }. Los
   * anulados y los que ya se juegan otro día no van en el total: no se esperan ese día.
   */
  function cuentaPartidos(ps, h, recuperados) {
    var r = { jugado: 0, acta: 0, aplazado: 0, pendiente: 0, total: 0, anulado: 0, movido: 0 };
    ps.filter(esPartido).forEach(function (p) {
      var k = p.ESTADO === 'Jugado' ? 'jugado' : p.ESTADO === 'Anulado' ? 'anulado' : POR_RECUPERAR.indexOf(p.ESTADO) >= 0 ? (sinFechaNueva(p, recuperados) ? 'aplazado' : 'movido') : sinActa(p, h) ? 'acta' : 'pendiente';
      r[k]++;
      if (k !== 'anulado' && k !== 'movido') r.total++;
    });
    return r;
  }
  /**
   * Cómo va una liga en la semana que empieza en sem, con todos sus partidos: { fase: 'antes', 'marcha' o 'acabada', txt }
   * («Jornada 9 de 22», «Semifinales», «Final»; en la Kopa, «Grupos» y «Eliminatoria»; «Sin empezar», «Sin calendario»).
   */
  function vaLiga(ps, sem, recuperados, kopa) {
    ps = ps.filter(function (p) { return p.FECHA && esPartido(p); });
    var suyos = ps.filter(function (p) { return !p.ID_PARTIDO_ORIGEN; }).sort(function (a, b) { return orden(cuando(a), cuando(b)); }), fin = sumarDias(sem, 6);
    if (!suyos.length) return { fase: 'antes', txt: 'Sin calendario' };
    if (suyos[0].FECHA > fin) return { fase: 'antes', txt: 'Sin empezar' };
    var abierta = ps.some(function (p) { return p.ESTADO === 'Programado' || sinFechaNueva(p, recuperados); });
    if (!abierta && !ps.some(function (p) { return p.FECHA >= sem; })) return { fase: 'acabada', txt: 'Acabada' };
    var ya = suyos.filter(function (p) { return p.FECHA <= fin; }), u = ya[ya.length - 1], js = function (l) { return jornadas(l.filter(function (p) { return !p.FASE && !p.CRUCE; })); };
    var j = js(ya.filter(function (p) { return p.FECHA === u.FECHA; })).pop(), tot = js(suyos).pop();
    return { fase: 'marcha', txt: u.CRUCE ? 'Eliminatoria' : u.FASE ? (u.RONDA === 'Semifinal' ? 'Semifinales' : 'Final') : kopa ? 'Grupos' : j ? 'Jornada ' + j + ' de ' + tot : 'En marcha' };
  }
  /** El nombre de una liga debajo de su día, sin repetirlo: «Lunes Oro» → «Oro»; «Liga del lunes», igual. */
  function nombreEnDia(l) {
    var n = nombreLiga(l), m = l && l.DIA_SEMANA && new RegExp('^' + l.DIA_SEMANA + '\\s*[:,-]?\\s+(.+)$', 'i').exec(n);
    return m ? m[1].charAt(0).toUpperCase() + m[1].slice(1) : n;
  }
  /** El día que se abre: el primero de hoy en adelante; si no hay, el último. */
  function diaInicial(dias, h) { var x = dias.filter(function (d) { return d.fecha >= h; })[0] || dias[dias.length - 1]; return x ? x.fecha : ''; }
  /**
   * T1170 · Las filas que la base da enteras a quien mira y, detrás, las públicas que no están entre ellas, marcadas con
   * _publico. vale(f): si esa fila pública cuenta (sin ella, todas).
   */
  function conPublicas(filas, publicas, vale) {
    var ya = indice(filas);
    return (filas || []).concat((publicas || []).filter(function (f) { return !ya[String(f.ID)] && (!vale || vale(f)); })
      .map(function (f) { return Object.assign({}, f, { _publico: true }); }));
  }
  /**
   * T1170 · La liga que se le abre a quien juega (o arbitra): la de su próximo partido; si no le queda ninguno, la del último; y
   * si su liga aún no tiene partidos, la de su equipo. lis: las de ligasDe. suyos: solo sus partidos. equipos: los IDs de sus
   * equipos. eq: EQUIPOS_INSCRITOS. entrada(idLiga): la liga con la que sale en la lista (la de la eliminatoria, en la Kopa).
   */
  function ligaMia(lis, suyos, equipos, eq, dia, entrada) {
    var en = function (id) { return id ? lis.filter(function (x) { return String(x.liga.ID) === String(entrada ? entrada(id) : id); })[0] || null : null; };
    var ps = (suyos || []).filter(function (p) { return p.FECHA && en(p.ID_LIGA); }).sort(function (a, b) { return orden(cuando(a), cuando(b)); });
    var p = ps.filter(function (x) { return x.FECHA >= dia && FUERA.indexOf(x.ESTADO) < 0; })[0] || ps[ps.length - 1];
    if (p) return en(p.ID_LIGA);
    var e = (eq || []).filter(function (x) { return equipos.indexOf(String(x.ID)) >= 0 && x.ESTADO !== 'Baja' && en(x.ID_LIGA); })[0];
    return e ? en(e.ID_LIGA) : null;
  }
  /** Los equipos de una liga que no juegan esa jornada. ps: todos los partidos de la jornada, no solo los de quien mira (T1170). */
  function descansan(ps, equipos) {
    var juega = {};
    ps.forEach(function (p) { juega[p.ID_INSCRIPCION_LOCAL] = 1; juega[p.ID_INSCRIPCION_VISITANTE] = 1; });
    return (equipos || []).filter(function (id) { return !juega[id]; });
  }
  /** Los equipos de unos partidos, sin repetir. */
  function equiposDe(ps) {
    var r = [];
    ps.forEach(function (p) { [p.ID_INSCRIPCION_LOCAL, p.ID_INSCRIPCION_VISITANTE].forEach(function (e) { if (e && r.indexOf(e) < 0) r.push(e); }); });
    return r;
  }
  /** Los goles de un equipo en un partido, juntos: [{ jugadora, tipo ('jugadora', 'nadie': en propia, 'puntualidad'), goles }]. */
  function golesEquipo(goles, eq) {
    var o = {}, l = [], peso = { jugadora: 0, nadie: 1, puntualidad: 2 };
    (goles || []).forEach(function (g) {
      if (String(g.ID_INSCRIPCION_EQUIPO) !== String(eq)) return;
      var tipo = g.ID_INSCRIPCION_JUGADORA ? 'jugadora' : String(g.NOTAS || '').trim() === PUNTUALIDAD ? 'puntualidad' : 'nadie', k = tipo + '|' + String(g.ID_INSCRIPCION_JUGADORA || '');
      if (!o[k]) { o[k] = { jugadora: String(g.ID_INSCRIPCION_JUGADORA || ''), tipo: tipo, goles: 0 }; l.push(o[k]); }
      o[k].goles++;
    });
    return l.sort(function (a, b) { return peso[a.tipo] - peso[b.tipo] || b.goles - a.goles; });
  }
  /**
   * Lo que es ahora un partido, con las claves de «Acta y estado» (las de PARTIDOS_DETALLE · PUEDE): la opción marcada.
   * indebida (PARTIDOS_DETALLE · INDEBIDA, T0907): lo perdió su culpable por alineación indebida, no por no presentarse.
   */
  function queEs(p, indebida) {
    if (p.ESTADO === 'Anulado' && p.ANULADO_POR && indebida) return 'indebida';
    if (p.ESTADO === 'Anulado' && p.APLAZADO_POR && p.APLAZADO_POR === p.ANULADO_POR) return 'aplazado'; // pidió aplazarlo y no se aceptó
    return { Jugado: 'jugado', Suspendido: 'suspendido', Aplazado: 'aplazado', Libre: 'libre' }[p.ESTADO] || (p.ESTADO === 'Anulado' ? (p.ANULADO_POR ? 'nopresentado' : 'anulado') : 'porjugar');
  }

  /* ---------- la fase final (T0313) ---------- */

  var RONDAS = ['Dieciseisavos', 'Octavos', 'Cuartos', 'Semifinal', 'Final', 'Tercer puesto'];
  /** Lo que es un partido de la fase final, «Semifinal de Oro» (T0849: dicho, no encadenado con «·»); vacío si es de la liga. */
  function faseDe(p) { return p.FASE ? (p.RONDA ? p.RONDA + ' de ' + p.FASE : String(p.FASE)) : ''; }
  /** Quién gana un partido con marcador ('l', 'v' o ''): el que marca más y, en un empate, el de los penaltis. */
  function ganaLado(p) {
    if (!conMarcador(p)) return '';
    var gl = num(p.GOLES_LOCAL), gv = num(p.GOLES_VISITANTE), pl = num(p.PENALTIS_LOCAL), pv = num(p.PENALTIS_VISITANTE);
    return gl > gv ? 'l' : gl < gv ? 'v' : isFinite(pl) && isFinite(pv) && pl !== pv ? (pl > pv ? 'l' : 'v') : '';
  }
  /** Los bloques de la fase final de una liga, en el orden en que se crearon: [{ fase, ps }] (semifinales, final y tercer puesto). */
  function bloquesFase(ps) {
    var orden1 = [], o = {};
    (ps || []).filter(function (p) { return !!p.FASE; }).sort(function (a, b) { return orden(String(a.ID), String(b.ID)); }).forEach(function (p) {
      if (!o[p.FASE]) { o[p.FASE] = []; orden1.push(p.FASE); }
      o[p.FASE].push(p);
    });
    return orden1.map(function (f) {
      return { fase: f, ps: o[f].sort(function (a, b) { return RONDAS.indexOf(a.RONDA) - RONDAS.indexOf(b.RONDA) || orden(cuando(a), cuando(b)); }) };
    });
  }
  /**
   * Lo que le queda a la liga antes de su fase final (como ligas.lados): { porJugar (programados), aplazados (aplazados o
   * suspendidos sin una recuperación que no esté anulada) }. Solo los partidos de la liga, sin la fase final.
   */
  function quedaLiga(ps) {
    var liga = (ps || []).filter(function (p) { return !p.FASE && p.ID_INSCRIPCION_LOCAL && p.ID_INSCRIPCION_VISITANTE; });
    var recuperado = function (p) { return liga.some(function (r) { return String(r.ID_PARTIDO_ORIGEN) === String(p.ID) && r.ESTADO !== 'Anulado'; }); };
    return { porJugar: liga.filter(function (p) { return p.ESTADO === 'Programado'; }).length,
      aplazados: liga.filter(function (p) { return (p.ESTADO === 'Aplazado' || p.ESTADO === 'Suspendido') && !recuperado(p); }).length };
  }
  /** Los bloques de la fase final de una liga con n equipos (como ligas.bloques_fase): [{ fase, desde, hasta }]; si sobra uno, descansa. */
  function bloquesPuestos(n) {
    var r = [], nombres = ['Oro', 'Plata', 'Bronce'];
    for (var b = 1; 4 * b - 3 <= n; b++) if (Math.min(4 * b, n) > 4 * b - 3) r.push({ fase: nombres[b - 1] || 'Bloque ' + b, desde: 4 * b - 3, hasta: Math.min(4 * b, n) });
    return r;
  }
  /**
   * Los partidos de un bloque, como los crea la base: [{ FASE, RONDA, PUESTO_LOCAL, PUESTO_VISITANTE }]; la final y el tercer
   * puesto de un bloque de 4 salen de las semifinales (sin puestos). De 3: semifinal 2.ª–3.ª y final contra la 1.ª. De 2: la final.
   */
  function crucesBloque(b) {
    var d = b.desde, k = b.hasta - d + 1, x = function (r, l, v) { return { FASE: b.fase, RONDA: r, PUESTO_LOCAL: l, PUESTO_VISITANTE: v, ESTADO: 'Programado' }; };
    if (k === 4) return [x('Semifinal', d, d + 3), x('Semifinal', d + 1, d + 2), x('Final', '', ''), x('Tercer puesto', '', '')];
    if (k === 3) return [x('Semifinal', d + 1, d + 2), x('Final', d, '')];
    return [x('Final', d, d + 1)];
  }
  /**
   * Quién juega en un lado ('l' o 'v') de un partido de la fase final sin equipo: «1.ª» o, en una final o un tercer puesto, de
   * qué semifinal sale («Ganadora 1.ª–4.ª»). semis: las semifinales de su bloque, por su orden. { puesto (número o NaN), txt }.
   */
  function huecoFase(p, lado, semis) {
    var n = num(lado === 'l' ? p.PUESTO_LOCAL : p.PUESTO_VISITANTE);
    if (isFinite(n)) return { puesto: n, txt: n + '.ª' };
    var s = (semis || []).length === 1 ? semis[0] : (semis || [])[lado === 'l' ? 0 : 1];
    return { puesto: NaN, txt: s ? (p.RONDA === 'Tercer puesto' ? 'Perdedora ' : 'Ganadora ') + num(s.PUESTO_LOCAL) + '.ª–' + num(s.PUESTO_VISITANTE) + '.ª' : 'Por decidir' };
  }

  /* ---------- sanciones ---------- */

  /** Las sanciones de un partido o de un equipo (o: { partido, equipo }), de la más nueva a la más vieja. */
  function sancionesDe(sans, o) {
    return (sans || []).filter(function (s) {
      return (!o.partido || String(s.ID_PARTIDO || '') === String(o.partido)) && (!o.equipo || String(s.ID_INSCRIPCION_EQUIPO || '') === String(o.equipo));
    }).sort(function (a, b) { return orden(String(b.FECHA || ''), String(a.FECHA || '')) || orden(String(b.ID), String(a.ID)); });
  }
  /** El dinero de una sanción en una línea: «Multa de 60 €: la debe» o «pagada el …» y lo del rival. */
  function dineroSancion(s, nomRival) {
    var m = num(s.IMPORTE), r = num(s.COMPENSACION);
    if (!(m > 0)) return '';
    var t = 'Multa de ' + euros(m) + ': ' + (s.FECHA_PAGO ? 'pagada el ' + fecha(s.FECHA_PAGO) : 'la debe');
    if (s.FECHA_PAGO && r > 0) t += s.FECHA_COMPENSACION ? '; ' + euros(r) + ' dados a ' + (nomRival || 'el rival') + ' el ' + fecha(s.FECHA_COMPENSACION) : '; debemos ' + euros(r) + ' a ' + (nomRival || 'el rival');
    return t;
  }
  /** La multa de la normativa para un tipo (SANCION_MULTAS): { IMPORTE, COMPENSACION, PARA_ARBITRO }, vacía si no tiene. */
  function multaDe(multas, tipo) {
    var m = (multas || {})[tipo] || {}, v = function (x) { return x === undefined ? '' : x; };
    return { IMPORTE: v(m.MULTA), COMPENSACION: v(m.RIVAL), PARA_ARBITRO: v(m.ARBITRO) };
  }

  /* ---------- lo que dan las vistas y las tablas de la base ---------- */

  /** El staff: { yo (su ID_STAFF, por su persona), staff: [{ ID, APODO, ARBITRO, GESTOR, ACTIVO, TELEFONO }] } (el teléfono, de las fichas que ve). */
  function staffDe(nombres, fichas, personaId) {
    var tel = {}, yo = '';
    (fichas || []).forEach(function (s) { tel[s.ID] = String(s.TELEFONO || ''); if (personaId && String(s.PERSONA) === String(personaId)) yo = String(s.ID); });
    return {
      yo: yo,
      staff: (nombres || []).map(function (s) {
        return { ID: String(s.ID), APODO: String(s.APODO || s.ID), ARBITRO: s.ES_ARBITRO === true, GESTOR: s.ES_GESTOR === true, ACTIVO: s.ACTIVO === true, TELEFONO: tel[s.ID] || '' };
      }).sort(function (a, b) { return a.APODO.localeCompare(b.APODO, 'es'); })
    };
  }
  /** Los colores: { ID: { NOMBRE, HEX } } (un HEX que no lo es, vacío). */
  function coloresDe(filas) {
    var r = {};
    (filas || []).forEach(function (c) { var hex = String(c.COLOR_HEX || '').trim(); r[c.ID] = { NOMBRE: String(c.NOMBRE || ''), HEX: /^#[0-9a-f]{6}$/i.test(hex) ? hex : '' }; });
    return r;
  }
  /** Las jugadoras de cada inscripción (PLANTILLAS y NOMBRES_JUGADORAS): { IJ: { ID, JUGADORA, EQUIPO, NOMBRE, DORSAL, ACTIVA, CAPITANA } }. */
  function jugadorasDe(plantillas, nombres) {
    var nom = {}, r = {};
    (nombres || []).forEach(function (n) { nom[n.ID] = String(n.NOMBRE || ''); });
    (plantillas || []).forEach(function (i) {
      r[i.ID] = { ID: String(i.ID), JUGADORA: String(i.ID_JUGADORA || ''), EQUIPO: String(i.ID_INSCRIPCION_EQUIPO || ''),
        NOMBRE: nom[i.ID_JUGADORA] || 'Sin nombre', DORSAL: String(i.DORSAL == null ? '' : i.DORSAL), ACTIVA: i.ESTADO !== 'Baja',
        CAPITANA: i.ES_CAPITANA === true || i.ES_CAPITANA === 'true' };
    });
    return r;
  }
  /** La plantilla de un equipo, por dorsal (las sin dorsal, al final, por nombre). */
  function plantilla(jugadoras, ie) {
    return Object.keys(jugadoras).map(function (k) { return jugadoras[k]; }).filter(function (j) { return j.EQUIPO === String(ie); }).sort(function (a, b) {
      var x = parseInt(a.DORSAL, 10), y = parseInt(b.DORSAL, 10);
      if (isFinite(x) && isFinite(y) && x !== y) return x - y;
      if (isFinite(x) !== isFinite(y)) return isFinite(x) ? -1 : 1;
      return a.NOMBRE.localeCompare(b.NOMBRE, 'es');
    });
  }
  /**
   * T0829 · Quien solo arbitra ve «Mis partidos»: todos sus roles son árbitro o «staff» (T0815: el de todo el staff en activo,
   * que solo deja entrar; solo con él, alguien recién dado de alta que aún no pita). Con gestor, capitana o admin, Ligas.
   * Lo mismo que dice seccion.titulos del modulo.json para el título.
   */
  function esSoloArbitro(roles) {
    return (roles || []).length > 0 && roles.every(function (r) { return r.rol === 'arbitro' || r.rol === 'staff'; });
  }

  /**
   * T1244 · «Tus partidos» de un árbitro o un gestor (yo: su ID_STAFF), con los suyos: { actas: los jugados sin cerrar que arbitra,
   * del más antiguo al último; proximo: el siguiente que arbitra; dias: [{ fecha, ps, ligas }] desde hoy, sin el próximo: ps, los que
   * arbitra; ligas, lo que gestiona ese día, [{ liga, n, hora, jornadas }] con todos sus partidos; antes: los días pasados, del último
   * al primero }. entrada(idLiga): la liga con la que sale (la Kopa, la de su eliminatoria). cierra(p): si puede cerrar su
   * acta. lleva(idLiga): el gestor de la liga, para el partido que no dice el suyo.
   */
  function tusPartidos(ps, yo, h, entrada, cierra, lleva) {
    var gestiona = function (p) { return String(p.ID_GESTOR || (lleva && lleva(String(p.ID_LIGA))) || '') === yo; };
    var arbitra = function (p) { return String(p.ID_ARBITRO_REAL || p.ID_ARBITRO || '') === yo; };
    var suyos = !yo ? [] : ps.filter(function (p) { return p.FECHA && p.ESTADO !== 'Libre' && (arbitra(p) || gestiona(p)); })
      .sort(function (a, b) { return orden(cuando(a), cuando(b)) || orden(String(a.ID), String(b.ID)); });
    var actas = suyos.filter(function (p) { return arbitra(p) && sinActa(p, h) && cierra(p); });
    var prox = suyos.filter(function (p) { return arbitra(p) && p.FECHA >= h && p.ESTADO === 'Programado'; })[0] || null, dias = {};
    suyos.forEach(function (p) {
      var d = dias[p.FECHA] = dias[p.FECHA] || { fecha: p.FECHA, ps: [], ligas: [] };
      if (arbitra(p) && p !== prox && actas.indexOf(p) < 0) d.ps.push(p);
      if (!gestiona(p) || FUERA.indexOf(p.ESTADO) >= 0) return;
      var id = entrada(String(p.ID_LIGA)), l = d.ligas.filter(function (x) { return x.liga === id; })[0];
      if (!l) d.ligas.push(l = { liga: id, n: 0, hora: String(p.HORA || ''), jornadas: [] });
      l.n++;
      if (!p.FASE && !p.CRUCE && l.jornadas.indexOf(num(p.JORNADA)) < 0) l.jornadas.push(num(p.JORNADA));
    });
    var todos = Object.keys(dias).sort().map(function (f) { return dias[f]; }).filter(function (d) { return d.ps.length || d.ligas.length; });
    return { actas: actas, proximo: prox, dias: todos.filter(function (d) { return d.fecha >= h; }), antes: todos.filter(function (d) { return d.fecha < h; }).reverse() };
  }

  /**
   * T0829 · Las ligas de quien solo arbitra (las de sus partidos; yo: su ID_STAFF, vacío = todos los que ve) y la que se
   * enseña en Clasificación y Goleadoras: la elegida entre las suyas o, si no, la de su próximo partido desde hoy (o la del
   * último, si ya no le queda ninguno). lis: las de ligasDe. Vuelve { ligas, actual } (actual null sin ligas suyas).
   */
  function ligasArbitro(lis, partidos, yo, dia, elegida) {
    var suyo = function (p) { return !yo || [p.ID_ARBITRO, p.ID_ARBITRO_REAL, p.ID_GESTOR].indexOf(yo) >= 0; };
    var ligas = lis.filter(function (x) { return partidos.some(function (p) { return p.ID_LIGA === x.liga.ID && suyo(p); }); });
    var de = function (id) { return ligas.filter(function (x) { return x.liga.ID === id; })[0] || null; };
    var ps = partidos.filter(function (p) { return suyo(p) && de(p.ID_LIGA); }).sort(function (a, b) { return orden(cuando(a), cuando(b)); });
    var prox = ps.filter(function (p) { return String(p.FECHA || '') >= dia; })[0] || ps[ps.length - 1];
    return { ligas: ligas, actual: de(elegida) || (prox && de(prox.ID_LIGA)) || ligas[0] || null };
  }

  /**
   * La clasificación de una liga (vista CLASIFICACION), por puesto: [{ pos, id, pj, pg, pe, pp, gf, gc, dg, pts, jugar, racha, baja,
   * desempate, provisional }]. T0913: desempate, lo que la separa de la empatada a puntos de al lado (vacío sin empate);
   * provisional, aún quedan partidos entre las empatadas.
   */
  function clasificacion(filas, idLiga) {
    return (filas || []).filter(function (f) { return String(f.ID_LIGA) === String(idLiga); }).map(function (f) {
      var n = function (k) { return num(f[k]) || 0; };
      return { pos: n('PUESTO'), id: String(f.ID_INSCRIPCION_EQUIPO), pj: n('PJ'), pg: n('PG'), pe: n('PE'), pp: n('PP'), gf: n('GF'), gc: n('GC'), dg: n('DG'),
        pts: n('PTS'), jugar: n('POR_JUGAR'), racha: String(f.RACHA || ''), baja: f.BAJA === true || f.BAJA === 'true',
        desempate: String(f.DESEMPATE || ''), provisional: f.DESEMPATE_PROVISIONAL === true || f.DESEMPATE_PROVISIONAL === 'true' };
    }).sort(function (a, b) { return a.pos - b.pos; });
  }
  /** Goles y partidos jugados de unas ligas (vista LIGAS_RESUMEN, sin el 0-5 de los anulados): { goles, jugados, media }. */
  function resumenGoles(filas, ligas) {
    var g = 0, j = 0;
    (filas || []).forEach(function (f) { if (ligas.indexOf(String(f.ID_LIGA)) >= 0) { g += num(f.GOLES) || 0; j += num(f.JUGADOS) || 0; } });
    return { goles: g, jugados: j, media: j ? Math.round(g / j * 10) / 10 : 0 };
  }
  /** Las goleadoras de unas ligas por persona (vista GOLEADORAS): [{ jugadora (ID_JUGADORA), ijs, equipos, goles }], de más a menos. */
  function goleadoras(filas, ligas) {
    var g = {}, l = [];
    (filas || []).forEach(function (f) {
      if (ligas.indexOf(String(f.ID_LIGA)) < 0) return;
      var k = String(f.ID_JUGADORA), ij = String(f.ID_INSCRIPCION_JUGADORA), e = String(f.ID_INSCRIPCION_EQUIPO || '');
      if (!g[k]) { g[k] = { jugadora: k, ijs: [], equipos: [], goles: 0 }; l.push(g[k]); }
      g[k].goles += num(f.GOLES) || 0;
      if (g[k].ijs.indexOf(ij) < 0) g[k].ijs.push(ij);
      if (e && g[k].equipos.indexOf(e) < 0) g[k].equipos.push(e);
    });
    return l.sort(function (a, b) { return b.goles - a.goles || orden(a.jugadora, b.jugadora); });
  }
  /** Los goles de una jugadora (su ID_JUGADORA) por temporada, con sus equipos y los partidos que jugaron: { total, temporadas }. */
  function golesJugadora(gol, clas, jugadora) {
    var t = {}, total = 0, pj = {};
    (clas || []).forEach(function (c) { pj[c.ID_INSCRIPCION_EQUIPO] = num(c.PJ) || 0; });
    (gol || []).forEach(function (f) {
      if (String(f.ID_JUGADORA) !== String(jugadora)) return;
      var tem = String(f.ID_TEMPORADA || ''), x = t[tem] || (t[tem] = { temporada: tem, equipos: [], ligas: [], goles: 0, jugados: 0 }), n = num(f.GOLES) || 0;
      x.goles += n; total += n;
      if (x.equipos.indexOf(f.ID_INSCRIPCION_EQUIPO) < 0) { x.equipos.push(f.ID_INSCRIPCION_EQUIPO); x.jugados += pj[f.ID_INSCRIPCION_EQUIPO] || 0; }
      if (x.ligas.indexOf(f.ID_LIGA) < 0) x.ligas.push(f.ID_LIGA);
    });
    return { total: total, temporadas: Object.keys(t).map(function (k) { return t[k]; }).sort(function (a, b) { return orden(b.temporada, a.temporada); }) };
  }

  /* ---------- avisar a las capitanas ---------- */

  /** T1168 · Cómo se escribe a un equipo con la capitana menor (VIA de CONTACTOS_CAPITANAS). */
  var NOTA_VIA = { Grupo: 'Es menor: escríbele en el grupo de capitanas', Contacto: 'Persona adulta del equipo', Falta: 'Es menor y falta la persona adulta: díselo a un socio' };

  /**
   * El WhatsApp para la capitana de un equipo cuando cambian sus partidos: un bloque por partido con cómo estaba y cómo queda
   * (lo que cambia, en negrita). a: { capitana, liga, partidos: [{ titulo, jornada, antes, ahora: { dia, hora, campo }, recupera }] }.
   */
  function textoAviso(a) {
    var ps = a.partidos || [], nombre = String(a.capitana || '').trim().split(/\s+/)[0];
    var l = ['Hola' + (nombre ? ' ' + nombre : '') + ', te escribo de Konamigas.', '',
      (ps.length && ps.every(function (p) { return p.recupera; }) ? (ps.length === 1 ? 'Se recupera vuestro partido aplazado de ' : 'Se recuperan ' + ps.length + ' partidos aplazados vuestros de ')
        : ps.length === 1 ? 'Cambia vuestro partido de ' : 'Cambian ' + ps.length + ' partidos vuestros de ') + a.liga + ':'];
    ps.forEach(function (p) {
      var c = { dia: p.antes.dia !== p.ahora.dia, hora: p.antes.hora !== p.ahora.hora, campo: p.antes.campo !== p.ahora.campo };
      var que = [c.dia ? 'el día' : '', c.hora ? 'la hora' : '', c.campo ? 'el campo' : ''].filter(String);
      var cosa = function (x, k) { return k === 'dia' ? fechaLarga(x.dia) : k === 'hora' ? 'a las ' + x.hora : 'en ' + x.campo; };
      l.push('', '*' + p.titulo + '* (jornada ' + p.jornada + ')',
        p.recupera ? 'Estaba aplazado.' : 'Cambia ' + (que.length > 1 ? que.slice(0, -1).join(', ') + ' y ' + que[que.length - 1] : que[0] || 'nada') + '.',
        (p.recupera ? 'Era: ' : 'Antes: ') + ['dia', 'hora', 'campo'].map(function (k) { return cosa(p.antes, k); }).join(', '),
        'Ahora: ' + ['dia', 'hora', 'campo'].map(function (k) { return c[k] ? '*' + cosa(p.ahora, k) + '*' : cosa(p.ahora, k); }).join(', '));
    });
    l.push('', '¡Gracias! Cualquier duda, me dices.');
    return l.join('\n');
  }

  /* ---------- T1246 · los mensajes del gestor al grupo de capitanas de su liga ---------- */

  /** «LAS VAQUERIZADAS FC» → «Las Vaquerizadas FC»: en un mensaje, sin gritar. Lo que no está todo en mayúsculas, tal cual. */
  function nombreDicho(n) {
    n = String(n || '').trim();
    if (n !== n.toUpperCase() || n.length < 4) return n;
    return n.toLowerCase().split(/\s+/).map(function (x, i) {
      if (/^(fc|cf|ue|cd|ce|ud|ii|iii|iv)$/.test(x)) return x.toUpperCase();
      return i && /^(de|del|la|las|los|el|y|i|les|els|en|a)$/.test(x) ? x : x.replace(/[a-zà-ÿ]/, function (c) { return c.toUpperCase(); });
    }).join(' ');
  }
  /** { sitio, campo } de un partido, en una frase: «Sagrado Corazón, campo Fuente». */
  function dondeDicho(x) { return [x && x.sitio, x && x.campo].filter(Boolean).join(', '); }
  /**
   * Lo que se manda al grupo, con la negrita de WhatsApp y el enlace (o.enlace, el de su miniatura) al final. que:
   * - 'partidos': { titulo («Jornada 10»), dia, partidos: [{ a, b, hora, sitio, campo, fuera («aplazado») }] }. El campo, una vez si es el mismo.
   * - 'resultados': { titulo, partidos: [{ a, b, ga, gb, pen («4 - 3») } o { a, b, fuera («aplazado», «falta el acta») }] }.
   * - 'clasificacion': { jornada, filas: [{ pos, n, pts }] }.
   * - 'cambio': { partidos: [{ a, b, antes, ahora: { dia, hora, sitio, campo } }] }.
   * - 'aplazado': { a, b, dia, hora }.
   * Sin nada que decir, ''.
   */
  function mensajeGrupo(que, o) {
    var l = [], ps = o.partidos || [], dia = function (d) { return d ? fechaLarga(d).replace(/^./, function (c) { return c.toUpperCase(); }) : ''; };
    var cierre = function (ns) {
      ns = ns.filter(function (n, i) { return ns.indexOf(n) === i; });
      l.push('', (ns.length > 1 ? ns.slice(0, -1).join(', ') + ' y ' + ns[ns.length - 1] : ns[0]) + ', contestad OK cuando lo hayáis visto. Los demás partidos no cambian.');
    };
    if (que === 'partidos') {
      if (!ps.length) return '';
      var juegan = ps.filter(function (p) { return !p.fuera; }), sitios = [], campos = [];
      juegan.forEach(function (p) { if (sitios.indexOf(p.sitio || '') < 0) sitios.push(p.sitio || ''); if (campos.indexOf(dondeDicho(p)) < 0) campos.push(dondeDicho(p)); });
      l.push('*' + o.titulo + (o.dia ? ', ' + fechaLarga(o.dia) : '') + '*');
      var arriba = campos.length === 1 ? campos[0] : sitios.length === 1 ? sitios[0] : '';
      if (arriba) l.push(arriba);
      l.push('');
      ps.forEach(function (p) {
        var suyo = campos.length < 2 ? '' : sitios.length === 1 ? p.campo : dondeDicho(p);
        l.push(p.fuera ? p.a + ' - ' + p.b + ', ' + p.fuera : (p.hora ? '*' + p.hora + '* ' : '') + p.a + ' - ' + p.b + (suyo ? ' (' + suyo + ')' : ''));
      });
    } else if (que === 'resultados') {
      if (!ps.some(function (p) { return !p.fuera; })) return '';
      l.push('*' + o.titulo + '*', '');
      ps.forEach(function (p) { l.push(p.fuera ? p.a + ' - ' + p.b + ', ' + p.fuera : p.a + ' *' + p.ga + ' - ' + p.gb + '* ' + p.b + (p.pen ? ' (penaltis, ' + p.pen + ')' : '')); });
      l.push('', 'Si alguno no cuadra, escribidme.');
    } else if (que === 'clasificacion') {
      if (!(o.filas || []).length) return '';
      l.push('*Clasificación' + (o.jornada ? ', jornada ' + o.jornada : '') + '*', '');
      o.filas.forEach(function (f) { l.push(f.pos + '. ' + f.n + ', *' + f.pts + '*'); });
    } else if (que === 'cambio') {
      if (!ps.length) return '';
      ps.forEach(function (p, i) {
        var x = p.antes, y = p.ahora, otroDia = x.dia !== y.dia, otroCampo = dondeDicho(x) !== dondeDicho(y);
        var dice = function (q) { return [otroDia ? dia(q.dia) : '', q.hora, otroCampo ? dondeDicho(q) : ''].filter(Boolean).join(', '); };
        var igual = [otroDia ? '' : dia(y.dia), otroCampo ? '' : dondeDicho(y)].filter(Boolean).join(', ');
        if (i) l.push('', '');
        l.push('*' + p.a + ' - ' + p.b + '*');
        if (igual) l.push(igual);
        l.push('', 'Antes: ' + dice(x), '*Ahora: ' + dice(y) + '*');
      });
      cierre([].concat.apply([], ps.map(function (p) { return [p.a, p.b]; })));
    } else {
      var era = [dia(o.dia), o.hora].filter(Boolean).join(', ');
      l.push('*' + o.a + ' - ' + o.b + '*');
      if (era) l.push('~' + era + '~');
      l.push('', '*No se juega.* Nueva fecha por decidir.');
      cierre([o.a, o.b]);
    }
    return l.join('\n') + (o.enlace ? '\n\n' + o.enlace : '');
  }

  /**
   * T1172 · El WhatsApp para un árbitro al cambiar quién pita un partido. a: { nombre, entra (le toca; si no, deja de pitarlo),
   * titulo, cual («jornada 14», «Semifinal de Oro»), dia (aaaa-mm-dd), hora, campo }.
   */
  function textoArbitro(a) {
    var donde = [a.dia ? fechaLarga(a.dia) : '', a.hora ? 'a las ' + a.hora : '', a.campo ? 'en ' + a.campo : ''].filter(String).join(', ');
    return ['Hola' + (a.nombre ? ' ' + a.nombre : '') + ', te escribo de Konamigas.', '', a.entra ? 'Te toca pitar un partido:' : 'Ya no te toca pitar este partido:',
      '*' + a.titulo + '*' + (a.cual ? ' (' + a.cual + ')' : '')].concat(donde ? [donde] : [], ['', a.entra ? '¿Te va bien? ¡Gracias!' : '¡Gracias!']).join('\n');
  }
  /**
   * T1172 · A quién avisar tras guardar un partido: [{ id, entra }], primero quien entra. Nadie si el árbitro no cambia, si el
   * partido no está por jugar o ya ha pasado; quien guarda (yo) no se avisa a sí misma. antes y ahora: los ID_ARBITRO.
   */
  function arbitrosAvisar(antes, ahora, p, yo, dia) {
    antes = String(antes || ''); ahora = String(ahora || '');
    if (antes === ahora || p.ESTADO !== 'Programado' || !p.FECHA || String(p.FECHA) < dia) return [];
    return [{ id: ahora, entra: true }, { id: antes, entra: false }].filter(function (x) { return x.id && x.id !== String(yo || ''); });
  }

  /* ---------- T0423 · LA HOJA DE FILTROS: igual en tablero.js y entregas.js (probar-plataforma.js comprueba que no se separan) ----------
   * Cada filtro es un grupo de botones. Los de «varias» (iniciativa, entrega, persona…) dejan elegir más de uno: «Todas» quita lo
   * elegido (con sinTodas, T1208, sin ese botón: sin ninguno elegido, todas). Un filtro largo (entrega, épica) es una línea con lo elegido y «›»
   * (lineaHoja), que abre su lista dentro de la hoja (listaHoja; abiertos.sub dice cuál). Un grupo con más de HOJA_MAX opciones enseña las primeras (y las elegidas), «Ver las otras N» y un buscador; las
   * opciones «al buscar» (p. ej. las entregas ya cerradas) solo salen buscándolas. */
  var HOJA_MAX = 8;
  function sinTildes(s) { return String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  /** Lo elegido en un filtro, siempre en lista (antes de T0423 se guardaba un texto: '' era «Todas»). */
  function lista(v) { return (Array.isArray(v) ? v : v === '' || v == null ? [] : [v]).filter(function (x) { return x !== '' && x != null; }).map(String); }
  /** Lo elegido tras pulsar «v»: con varias, se añade o se quita («» quita todo); si no, solo ese. */
  function elegirEn(actual, v, varias) {
    if (!varias) return v;
    if (v === '') return [];
    var l = lista(actual), i = l.indexOf(String(v));
    if (i >= 0) l.splice(i, 1); else l.push(String(v));
    return l;
  }
  /** Un grupo de la hoja. o: { k, t, vs: [[valor, texto, alBuscar]], sel, varias, sinTodas, abierto, buscar }. */
  function grupoHoja(o) {
    var sel = o.varias ? lista(o.sel) : [String(o.sel)];
    var larga = o.vs.filter(function (x) { return !x[2]; }).length > HOJA_MAX, mas = 0, k = 0;
    var vs = !larga ? o.vs : o.vs.slice().sort(function (a, b) { return (sel.indexOf(String(b[0])) >= 0) - (sel.indexOf(String(a[0])) >= 0); }); // larga: las elegidas, primero
    var bs = vs.map(function (x) {
      var p = sel.indexOf(String(x[0])) >= 0, oculta = false;
      if (!p && x[2]) oculta = true;
      else if (!x[2] && k++ >= HOJA_MAX && larga && !o.abierto && !p) { oculta = true; mas++; }
      return '<button type="button" class="en-chip" data-g="' + texto(o.k) + '" data-v="' + texto(x[0]) + '" data-txt="' + texto(sinTildes(x[1])) + '"' +
        ' aria-pressed="' + p + '"' + (oculta ? ' data-oculta hidden' : '') + '>' + texto(x[1]) + '</button>';
    });
    if (o.varias && !o.sinTodas) bs.unshift('<button type="button" class="en-chip" data-g="' + texto(o.k) + '" data-v="" aria-pressed="' + !sel.length + '">Todas</button>');
    var buscador = larga || vs.some(function (x) { return x[2]; });
    return '<div class="en-grupo" data-grupo="' + texto(o.k) + '"><h3 class="en-hoja-h">' + texto(o.t) +
        (o.varias && sel.length ? ' <span class="en-hoja-cu">' + (sel.length === 1 ? '1 elegida' : sel.length + ' elegidas') + '</span>' : '') + '</h3>' +
      (buscador ? '<input type="search" class="en-hoja-busca" data-gbusca="' + texto(o.k) + '" placeholder="' + texto(o.buscar || 'Buscar') + '" aria-label="' + texto(o.buscar || 'Buscar') + '" autocomplete="off">' : '') +
      '<div class="en-chips' + (o.varias ? ' varias' : '') + '" role="group" aria-label="' + texto(o.t) + '">' + bs.join('') + '</div>' +
      (mas ? '<button type="button" class="en-hoja-mas" data-gmas="' + texto(o.k) + '">' + (mas === 1 ? 'Ver otra' : 'Ver las otras ' + mas) + '</button>' : '') +
      '<p class="en-hoja-nada" hidden>Ninguna con ese nombre.</p></div>';
  }
  /** T1208 · Un filtro largo, en una línea: su nombre, lo elegido («Todas», una por su nombre o «2 elegidas») y «›». o: { k, t, vs, sel }. */
  function lineaHoja(o) {
    var sel = lista(o.sel), una = o.vs.filter(function (x) { return String(x[0]) === sel[0]; })[0];
    return '<button type="button" class="en-linea" data-sub="' + texto(o.k) + '"><span>' + texto(o.t) + '</span><span class="en-linea-v' + (sel.length ? ' puesto' : '') + '">' +
      texto(!sel.length ? 'Todas' : sel.length > 1 ? sel.length + ' elegidas' : una ? una[1] : sel[0]) + '</span><span class="en-linea-f" aria-hidden="true">›</span></button>';
  }
  /** T1208 · La lista de un filtro largo: una casilla por opción, con su dato a la derecha. o: { k, t, vs: [[valor, texto, alBuscar, dato]], sel, buscar }. */
  function listaHoja(o) {
    var sel = lista(o.sel), buscador = o.vs.length > HOJA_MAX || o.vs.some(function (x) { return x[2]; });
    return '<div class="en-grupo en-sub" data-grupo="' + texto(o.k) + '">' +
      (buscador ? '<input type="search" class="en-hoja-busca" data-gbusca="' + texto(o.k) + '" placeholder="' + texto(o.buscar || 'Buscar') + '" aria-label="' + texto(o.buscar || 'Buscar') + '" autocomplete="off">' : '') +
      '<div role="group" aria-label="' + texto(o.t) + '">' + o.vs.map(function (x) {
        var p = sel.indexOf(String(x[0])) >= 0;
        return '<button type="button" class="en-op" data-g="' + texto(o.k) + '" data-v="' + texto(x[0]) + '" data-txt="' + texto(sinTildes(x[1])) + '" aria-pressed="' + p + '"' + (x[2] && !p ? ' data-oculta hidden' : '') + '>' +
          '<span class="en-op-t">' + texto(x[1]) + '</span><span class="en-op-n">' + texto(x[3] == null ? '' : x[3]) + '</span><span class="en-op-c" aria-hidden="true"></span></button>';
      }).join('') + '</div><p class="en-hoja-nada" hidden>Ninguna con ese nombre.</p></div>';
  }
  /** Buscar dentro de un grupo: salen las que coinciden (también las «al buscar») y las elegidas. */
  function buscarEnGrupo(input) {
    var q = sinTildes(input.value.trim()), g = input.closest('.en-grupo'), n = 0;
    [].forEach.call(g.querySelectorAll('[data-txt]'), function (b) {
      var ve = q ? b.getAttribute('aria-pressed') === 'true' || q.split(/\s+/).every(function (p) { return b.getAttribute('data-txt').indexOf(p) >= 0; }) : !b.hasAttribute('data-oculta');
      b.hidden = !ve; if (ve) n++;
    });
    var m = g.querySelector('.en-hoja-mas'); if (m) m.hidden = !!q;
    g.querySelector('.en-hoja-nada').hidden = !q || n > 0;
  }
  /** Vuelve a pintar la hoja sin perder lo buscado, por dónde iba ni el foco. */
  function repintarHoja(form, pintar, foco) {
    var bs = {}, y = form.scrollTop;
    [].forEach.call(form.querySelectorAll('[data-gbusca]'), function (i) { if (i.value) bs[i.getAttribute('data-gbusca')] = i.value; });
    pintar();
    form.scrollTop = y;
    Object.keys(bs).forEach(function (k) { var i = form.querySelector('[data-gbusca="' + k + '"]'); if (i) { i.value = bs[k]; buscarEnGrupo(i); } });
    var x = foco && form.querySelector(foco); if (x) try { x.focus({ preventScroll: true }); } catch (e) { x.focus(); }
  }
  /** Los botones de la hoja: elegir(k, v) cambia el filtro; «Ver las otras» abre el grupo; el buscador filtra sin volver a pintar. */
  function atenderHoja(form, velo, o) {
    form.addEventListener('click', function (ev) {
      if (!velo.classList.contains('en-hoja')) return;
      var m = ev.target.closest('[data-gmas]');
      if (m) { var g = m.getAttribute('data-gmas'); o.abiertos[g] = 1; repintarHoja(form, o.pintar, ''); return; }
      var sub = ev.target.closest('[data-sub]'), atras = ev.target.closest('[data-atras]');
      if (sub || atras) { // T1208: entrar en la lista de un filtro, o volver a los filtros
        var de = o.abiertos.sub; o.abiertos.sub = sub ? sub.getAttribute('data-sub') : '';
        o.pintar(); form.scrollTop = 0;
        var f = form.querySelector(sub ? '[data-atras]' : '[data-sub="' + de + '"]'); if (f) f.focus();
        return;
      }
      var b = ev.target.closest('.en-chip[data-g], .en-op[data-g]');
      if (b) {
        var k = b.getAttribute('data-g'), v = b.getAttribute('data-v');
        o.elegir(k, v);
        repintarHoja(form, o.pintar, '[data-g="' + k + '"][data-v="' + (window.CSS && CSS.escape ? CSS.escape(v) : v) + '"]');
      } else if (ev.target.closest('[data-quitar-filtros]')) { o.quitar(); repintarHoja(form, o.pintar, '.pri'); }
    });
    form.addEventListener('input', function (ev) { if (ev.target.hasAttribute('data-gbusca')) buscarEnGrupo(ev.target); });
    form.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' && ev.target.hasAttribute && ev.target.hasAttribute('data-gbusca')) ev.preventDefault(); });
  }
  /* ---------- FIN DE LA HOJA DE FILTROS ---------- */


  /* ---------- T0820 · la Kopa: grupos y eliminatoria ---------- */

  function siEs(v) { return v === true || v === 'true'; }
  /** El formato de una competición por grupos, con lo que vale cuando está vacío (kopa.formato de la base). */
  function formatoKopa(c) {
    c = c || {};
    var n = function (v, d) { return String(v == null ? '' : v).trim() === '' ? d : Math.floor(num(v)); };
    return { equipos: n(c.GRUPO_EQUIPOS, 4), pasan: n(c.GRUPO_PASAN, 1), mejores: n(c.MEJORES_SIGUIENTES, 0), consolacion: siEs(c.CONSOLACION), tercer: siEs(c.TERCER_PUESTO),
      minutos: n(c.MINUTOS_PARTIDO, 45), descanso: n(c.DESCANSO_MINUTOS, 0), empate: c.EMPATE_ELIMINATORIA || 'Penaltis' };
  }
  var ORD_KOPA = ['primera', 'segunda', 'tercera', 'cuarta', 'quinta', 'sexta'];
  var NOMBRE_DIA = ['', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']; // como reglas.dia de la base (1 lunes)
  /** Un cruce en palabras: «Final», «Martes: cuartos 1», «Miércoles, consolación: final». */
  function nombreCruce(cod) {
    var m = /^(\d?)(Z?)([FSCODT])(\d*)$/.exec(String(cod || ''));
    if (!m) return String(cod || '');
    var r = { F: 'Final', S: 'Semifinal', C: 'Cuartos', O: 'Octavos', D: 'Dieciseisavos', T: 'Tercer puesto' }[m[3]] + (m[4] ? ' ' + m[4] : '');
    var dia = m[1] ? NOMBRE_DIA[+m[1]] : '';
    if (!dia && !m[2]) return r;
    return dia + (m[2] ? (dia ? ', consolación' : 'Consolación') : '') + ': ' + r.charAt(0).toLowerCase() + r.slice(1);
  }
  /** El día de la semana de un origen o un cruce («S3@2», «2C1»): 'Martes', o ''. */
  function diaDe(s) { var m = /@(\d)$/.exec(String(s || '')) || /^(\d)/.exec(String(s || '')); return m ? NOMBRE_DIA[+m[1]] : ''; }
  /** De dónde sale un lado de un cruce: «Mejor primera», «2.ª mejor segunda», «Mejor eliminada», «Ganadora de cuartos 1». */
  function origenKopa(o, f, grupos) {
    var m = /^([SZ])(\d+)(?:@\d)?$/.exec(String(o || ''));
    if (m) {
      var k = +m[2];
      if (m[1] === 'Z') return k === 1 ? 'Mejor eliminada' : k + '.ª mejor eliminada';
      var g = Math.max(1, grupos), p = Math.min(Math.ceil(k / g), f.pasan + 1), x = p <= f.pasan ? k - (p - 1) * g : k - f.pasan * g;
      return (x === 1 ? 'Mejor ' : x + '.ª mejor ') + ORD_KOPA[p - 1];
    }
    var d = /^([GP]):(.+)$/.exec(String(o || ''));
    if (d) return (d[1] === 'G' ? 'Ganadora de ' : 'Perdedora de ') + nombreCruce(d[2]).toLowerCase();
    return 'Por decidir';
  }
  /**
   * T0820 · Las selecciones de la Kopa con su bandera (Javi, 05/12/2026: «que se vea más a formato mundial»). El nombre se
   * escribe como aquí aunque se teclee «brasil» o «BRASIL»; una que no está en la lista vale igual, sin bandera.
   */
  var SELECCIONES = ('Alemania:DE,Arabia Saudí:SA,Argelia:DZ,Argentina:AR,Australia:AU,Austria:AT,Bélgica:BE,Bolivia:BO,Brasil:BR,Camerún:CM,' +
    'Canadá:CA,Chile:CL,China:CN,Colombia:CO,Corea del Sur:KR,Costa de Marfil:CI,Costa Rica:CR,Croacia:HR,Cuba:CU,Dinamarca:DK,Ecuador:EC,' +
    'Egipto:EG,Escocia:gbsct,España:ES,Estados Unidos:US,Filipinas:PH,Francia:FR,Gales:gbwls,Ghana:GH,Grecia:GR,Holanda:NL,India:IN,' +
    'Inglaterra:gbeng,Irán:IR,Irlanda:IE,Islandia:IS,Italia:IT,Jamaica:JM,Japón:JP,Marruecos:MA,México:MX,Nigeria:NG,Noruega:NO,' +
    'Nueva Zelanda:NZ,Países Bajos:NL,Paraguay:PY,Perú:PE,Polonia:PL,Portugal:PT,Senegal:SN,Serbia:RS,Sudáfrica:ZA,Suecia:SE,Suiza:CH,' +
    'Túnez:TN,Turquía:TR,Ucrania:UA,Uruguay:UY,Venezuela:VE').split(',').map(function (x) { var p = x.split(':'); return { nombre: p[0], codigo: p[1] }; });
  function claveSel(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim(); }
  function seleccionDe(s) { var k = claveSel(s); return SELECCIONES.filter(function (x) { return claveSel(x.nombre) === k; })[0] || null; }
  /** «Brasil» → la bandera en emoji (dos letras del país; Inglaterra, Escocia y Gales, la suya); '' si no está en la lista. */
  function bandera(s) {
    var x = seleccionDe(s);
    if (!x) return '';
    if (/^gb/.test(x.codigo)) return String.fromCodePoint.apply(null, [0x1F3F4].concat(x.codigo.split('').map(function (c) { return 0xE0000 + c.charCodeAt(0); }), [0xE007F]));
    return String.fromCodePoint.apply(null, x.codigo.split('').map(function (c) { return 0x1F1E6 + c.charCodeAt(0) - 65; }));
  }
  /** Como se guarda: el nombre de la lista si es una de ellas («brasil» → «Brasil»); si no, tal cual, sin espacios de más. */
  function seleccionLimpia(s) { var x = seleccionDe(s); return x ? x.nombre : String(s || '').replace(/\s+/g, ' ').trim(); }
  /** La selección con su bandera delante, para enseñarla: «🇧🇷 Brasil». */
  function conBandera(s) { var b = bandera(s); return (b ? b + ' ' : '') + String(s || ''); }
  /**
   * Quién pasa y quién va a la consolación con la clasificación conjunta de ahora (kopa.cabezas de la base): s, las cabezas
   * de la eliminatoria (las GRUPO_PASAN primeras de cada grupo y las mejores siguientes), z, las demás; sin las de baja.
   */
  function cabezasKopa(conj, comp, f, grupos, categoria, dia) {
    var l = (conj || []).filter(function (x) { return String(x.ID_COMPETICION) === String(comp) && String(x.CATEGORIA || '') === String(categoria || '') && (!dia || x.DIA_SEMANA === dia) && !siEs(x.BAJA); })
      .map(function (x) { return { id: String(x.ID_INSCRIPCION_EQUIPO), t: num(x.PUESTO) <= f.pasan ? 0 : 1, o: num(x.ORDEN) }; })
      .sort(function (a, b) { return a.t - b.t || a.o - b.o; }).map(function (x) { return x.id; });
    var q = grupos * f.pasan + f.mejores;
    return { s: l.slice(0, q), z: l.slice(q) };
  }
  /**
   * Como kopa.sin_repetir de la base: en la primera ronda de un día (los cruces con los dos lados de «S3@2», o «Z…» en la
   * consolación), si se juntan dos del mismo grupo, la visitante se cambia por la de otro cruce de esa ronda, el más cercano,
   * cuando así ninguno de los dos repite. eqs: las cabezas en orden; ps: los partidos de la eliminatoria; grupoDe(id).
   */
  function sinRepetirKopa(eqs, ps, letra, d, grupoDe) {
    eqs = (eqs || []).slice();
    var re = new RegExp('^' + letra + '(\\d+)@' + d + '$'), a = [], b = [];
    (ps || []).filter(function (p) { return !p.ID_PARTIDO_ORIGEN && re.test(String(p.ORIGEN_LOCAL || '')) && re.test(String(p.ORIGEN_VISITANTE || '')); })
      .map(function (p) { return [+re.exec(p.ORIGEN_LOCAL)[1], +re.exec(p.ORIGEN_VISITANTE)[1]]; })
      .sort(function (x, y) { return x[0] - y[0]; }).forEach(function (x) { a.push(x[0] - 1); b.push(x[1] - 1); });
    var g = eqs.map(function (id) { return grupoDe(id) || null; });
    for (var i = 0; i < a.length; i++) {
      if (g[a[i]] == null || g[b[i]] == null || g[a[i]] !== g[b[i]]) continue;
      var otros = [];
      for (var o = 0; o < a.length; o++) if (o !== i) otros.push(o);
      otros.sort(function (x, y) { return Math.abs(x - i) - Math.abs(y - i) || y - x; });
      for (var k = 0; k < otros.length; k++) {
        var j = otros[k];
        if (g[a[i]] !== g[b[j]] && g[a[j]] !== g[b[i]]) {
          var t = eqs[b[i]]; eqs[b[i]] = eqs[b[j]]; eqs[b[j]] = t;
          t = g[b[i]]; g[b[i]] = g[b[j]]; g[b[j]] = t;
          break;
        }
      }
    }
    return eqs;
  }
  /**
   * Los cruces por partes y rondas, en el orden en que se juegan: lo de cada día («Martes»), la fase final y la consolación de
   * cada día. [{ fase, dia, rondas: [{ ronda, ps }] }].
   */
  function rondasCuadro(ps) {
    var out = [], parte = function (p) { var d = diaDe(p.CRUCE); return (p.FASE === 'Consolación' ? 2 : d ? 0 : 1) * 10 + NOMBRE_DIA.indexOf(d); };
    (ps || []).filter(function (p) { return p.CRUCE && !p.ID_PARTIDO_ORIGEN; }).sort(function (a, b) {
      return parte(a) - parte(b) || num(a.JORNADA) - num(b.JORNADA) || RONDAS.indexOf(a.RONDA) - RONDAS.indexOf(b.RONDA) || orden(String(a.CRUCE), String(b.CRUCE));
    }).forEach(function (p) {
      var dia = diaDe(p.CRUCE), f = out.filter(function (x) { return x.fase === p.FASE && x.dia === dia; })[0];
      if (!f) { f = { fase: p.FASE, dia: dia, rondas: [] }; out.push(f); }
      var r = f.rondas.filter(function (x) { return x.ronda === p.RONDA; })[0];
      if (!r) { r = { ronda: p.RONDA, ps: [] }; f.rondas.push(r); }
      r.ps.push(p);
    });
    return out;
  }

  /* ---------- premios (T0298) ---------- */

  var ORDEN_FASES = ['Oro', 'Plata', 'Bronce'];
  function ordenFase(a, b) { var x = ORDEN_FASES.indexOf(a), y = ORDEN_FASES.indexOf(b); return (x < 0 ? 99 : x) - (y < 0 ? 99 : y) || orden(String(a), String(b)); }
  /** Las fases de una liga para sus premios: las de sus partidos de la fase final o, si aún no tiene, las que saldrían con sus equipos. */
  function fasesLiga(partidos, idsL, nEquipos) {
    var f = [];
    (partidos || []).forEach(function (p) { if (p.FASE && idsL.indexOf(String(p.ID_LIGA)) >= 0 && f.indexOf(String(p.FASE)) < 0) f.push(String(p.FASE)); });
    if (!f.length) f = bloquesPuestos(nEquipos || 0).map(function (b) { return b.fase; });
    return f.sort(ordenFase);
  }
  /** Lo que se deduce del nombre de un premio al escribirlo: { para, puesto } (puesto '' = a mano) o null. */
  function premioPorNombre(n) {
    var s = sinTildes(n);
    if (/goleadora|pichichi/.test(s)) return { para: 'Jugadora', puesto: 1 };
    if (/mvp|portera|jugadora/.test(s)) return { para: 'Jugadora', puesto: '' };
    if (/subcampeon|finalista|segunda/.test(s)) return { para: 'Equipo', puesto: 2 };
    if (/tercer/.test(s)) return { para: 'Equipo', puesto: 3 };
    if (/campeon|ganadora|primera/.test(s)) return { para: 'Equipo', puesto: 1 };
    return null;
  }
  /** Lo que hay que hacer con un premio de premios_detalle: 'entregar' (ya tiene ganadora), 'elegir' (sin ganadora) o '' (entregado). */
  function quePremio(p) { return p.ESTADO === 'Entregado' ? '' : p.ESTADO === 'Por entregar' ? 'entregar' : 'elegir'; }
  /**
   * Los premios de una temporada (premios_detalle), por competición y liga: [{ id, comp, liga, titulo, premios }]. Primero lo de
   * toda la competición, después cada liga por nombre; dentro, por fase (Oro, Plata…; lo de la liga, al final) y puesto.
   * pendientes: solo lo que falta (sin ganadora o por entregar). busca: el texto ya sin tildes.
   */
  function premiosAgrupados(filas, temp, pendientes, busca) {
    var g = {}, l = [];
    (filas || []).filter(function (p) {
      return p.ID_TEMPORADA === temp && (!pendientes || quePremio(p)) &&
        (!busca || sinTildes([p.NOMBRE, p.QUE, p.FASE, p.LIGA, p.COMPETICION, p.GANADORA, p.PROPUESTA].join(' ')).indexOf(busca) >= 0);
    }).forEach(function (p) {
      var k = p.ID_COMPETICION + '|' + (p.ID_LIGA || '');
      if (!g[k]) { g[k] = { id: k, comp: String(p.ID_COMPETICION), liga: String(p.ID_LIGA || ''), titulo: p.ID_LIGA ? String(p.LIGA || p.ID_LIGA) : 'Toda la competición', competicion: String(p.COMPETICION || ''), premios: [] }; l.push(g[k]); }
      g[k].premios.push(p);
    });
    l.forEach(function (x) {
      x.premios.sort(function (a, b) {
        return (a.FASE ? 0 : 1) - (b.FASE ? 0 : 1) || ordenFase(a.FASE || '', b.FASE || '') || (num(a.PUESTO) || 9) - (num(b.PUESTO) || 9) || orden(String(a.NOMBRE), String(b.NOMBRE));
      });
    });
    return l.sort(function (a, b) { return orden(a.competicion, b.competicion) || (a.liga ? 1 : 0) - (b.liga ? 1 : 0) || a.titulo.localeCompare(b.titulo, 'es'); });
  }
  /**
   * Las cifras de los premios de una temporada: { premios, porEntregar, tarde, sinGanadora, conPropuesta, coste, sinCoste,
   * presupuesto (null si no hay), gastado, pasa (lo apuntado pasa del presupuesto) }. det: premios_detalle; eco: economia_premios.
   */
  function resumenPremios(det, eco, temp) {
    var r = { premios: 0, porEntregar: 0, tarde: 0, tardeEntregar: 0, tardeSin: 0, sinGanadora: 0, conPropuesta: 0, coste: 0, sinCoste: 0, presupuesto: null, gastado: 0, pasa: false };
    (det || []).filter(function (p) { return p.ID_TEMPORADA === temp; }).forEach(function (p) {
      r.premios++;
      if (quePremio(p) === 'entregar') r.porEntregar++;
      if (quePremio(p) === 'elegir') { r.sinGanadora++; if (p.PROPUESTA) r.conPropuesta++; }
      if (quePremio(p) && siEs(p.TARDE)) { r.tarde++; if (quePremio(p) === 'entregar') r.tardeEntregar++; else r.tardeSin++; }
      if (isFinite(num(p.COSTE))) r.coste += num(p.COSTE); else r.sinCoste++;
    });
    (eco || []).filter(function (e) { return e.ID_TEMPORADA === temp; }).forEach(function (e) {
      if (isFinite(num(e.PRESUPUESTO))) r.presupuesto = (r.presupuesto || 0) + num(e.PRESUPUESTO);
      r.gastado += num(e.GASTADO) || 0;
    });
    r.coste = Math.round(r.coste * 100) / 100; r.gastado = Math.round(r.gastado * 100) / 100;
    r.pasa = r.presupuesto !== null && r.coste > r.presupuesto + 0.5;
    return r;
  }
  /**
   * Los destinos de un premio nuevo desde lo marcado ({ 'LIG0001|Oro': 1, 'LIG0001|': 1, 'COM0002|*': 1 }), para
   * ligas_premios_apuntar: [{ competicion, liga, fase }]. A una jugadora, sin fases (la liga sí). ligasIx: { ID: fila de LIGAS }.
   */
  function destinosPremio(marcas, ligasIx, para) {
    return Object.keys(marcas || {}).filter(function (k) { return marcas[k]; }).sort().map(function (k) {
      var x = k.split('|');
      if (x[1] === '*') return { competicion: x[0], liga: null, fase: null };
      var l = ligasIx[x[0]];
      if (!l || (para === 'Jugadora' && x[1])) return null;
      return { competicion: String(l.ID_COMPETICION), liga: x[0], fase: x[1] || null };
    }).filter(Boolean);
  }

  /** «Liga del lunes»; si el nombre no dice el día, entre paréntesis: «Liga +30 (martes)» (T0849: sin «·»). */
  function nombreLiga(l) {
    // T0312 · La Supercopa es toda eliminatoria y lleva su nombre; la de una Kopa se llama «Eliminatoria…» y sale con sus grupos.
    if (siEs(l.ELIMINATORIA) && l.NOMBRE && !/^eliminatoria/i.test(l.NOMBRE)) return String(l.NOMBRE);
    if (siEs(l.ELIMINATORIA)) return (l.CATEGORIA ? l.CATEGORIA + ': g' : 'G') + 'rupos y eliminatoria';
    var n = String(l.NOMBRE || l.ID), d = String(l.DIA_SEMANA || '');
    return n + (d && sinTildes(n).indexOf(sinTildes(d)) < 0 ? ' (' + d.toLowerCase() + ')' : '');
  }

  /**
   * T0301 · ¿Puede este árbitro ese día a esa hora? Con sus franjas de DISPONIBILIDAD_STAFF, la regla del calendario (y de la
   * base, disponibilidad.puede): sin franjas, siempre; si tiene, una de ese día, vigente esa fecha y con la hora dentro (si
   * HORA_HASTA < HORA_DESDE, pasa de medianoche). { puede, porque }: el porqué, corto, para la lista de árbitros.
   */
  function puedeArbitrar(disp, staffId, fechaIso, hora, ausencias) {
    // T1244 · Los días sueltos que no puede (STAFF_AUSENCIAS), antes que su semana.
    var fa = String(fechaIso || '').slice(0, 10), corta = function (x) { var y = deIso(x); return y ? y.getDate() + '/' + (y.getMonth() + 1) : ''; };
    var no = fa && (ausencias || []).filter(function (a) { return a.ID_STAFF === staffId && fa >= String(a.FECHA_DESDE).slice(0, 10) && fa <= String(a.FECHA_HASTA).slice(0, 10); })[0];
    if (no) return { puede: false, porque: String(no.FECHA_DESDE).slice(0, 10) === String(no.FECHA_HASTA).slice(0, 10) ? 'no puede el ' + corta(no.FECHA_DESDE) : 'no puede del ' + corta(no.FECHA_DESDE) + ' al ' + corta(no.FECHA_HASTA) };
    var fr = (disp || []).filter(function (d) { return d.ID_STAFF === staffId; });
    if (!fr.length) return { puede: true, porque: 'no ha dicho cuándo puede' };
    var d0 = deIso(fechaIso), dia = d0 ? DIAS[d0.getDay()] : '', f = String(fechaIso || '').slice(0, 10), h = String(hora || '').slice(0, 5);
    var hm = function (x) { return String(x || '').slice(0, 5); };
    var delDia = fr.filter(function (d) { return d.DIA_SEMANA === dia; });
    var vigentes = delDia.filter(function (d) { return (!d.FECHA_DESDE || f >= String(d.FECHA_DESDE).slice(0, 10)) && (!d.FECHA_HASTA || f <= String(d.FECHA_HASTA).slice(0, 10)); });
    var dentro = vigentes.filter(function (d) {
      var x = hm(d.HORA_DESDE), y = hm(d.HORA_HASTA);
      return !h || (x <= y ? h >= x && h <= y : h >= x || h <= y);
    });
    if (dentro.length) return { puede: true, porque: '' };
    var los = 'los ' + dia.toLowerCase() + (/s$/.test(dia) ? '' : 's');
    if (!delDia.length) return { puede: false, porque: 'no apunta ' + los };
    if (!vigentes.length) {
      var dm = function (x) { var y = deIso(x); return y ? y.getDate() + '/' + (y.getMonth() + 1) : ''; };
      var antes = delDia.filter(function (d) { return d.FECHA_HASTA && f > String(d.FECHA_HASTA).slice(0, 10); })[0];
      return { puede: false, porque: antes ? los + ' hasta el ' + dm(antes.FECHA_HASTA) : los + ' desde el ' + dm(delDia[0].FECHA_DESDE) };
    }
    return { puede: false, porque: los + ' solo ' + vigentes.map(function (d) { return 'de ' + hm(d.HORA_DESDE) + ' a ' + hm(d.HORA_HASTA); }).join(' y ') };
  }

  // T1125 · Los botones que solo mueven la pantalla: los que quedan al mirar lo que ve otra persona (quitarBotones).
  // T1254 · También «Acta y estado» y «Corregir el acta»: se abren para ver cómo son, sin guardar (sinGuardar).
  var NAVEGA = ['estado', 'pide-acta', 'tab', 'sem', 'diasem', 'pend', 'entrar', 'volver-semana', 'fecha', 'dias', 'eqf', 'jug', 'vista', 'tus', 'irdia', 'pendab', 'elegir-liga', 'ligarb', 'golamb', 'p', 'ir-actas', 'premios-ver', 'premios-comp',
    'cerrar', 'cancelar-alta', 'quitar-filtros', 'cab-filtrar', 'v', 'todas', 'g', 'gmas'].map(function (x) { return '[data-' + x + ']'; }).join(',') + ',.en-hoja-x,.en-chip,.en-hoja-mas,.pri';
  var CALC = { NAVEGA: NAVEGA, htmlTiene: htmlTiene, htmlVan: htmlVan, htmlPide: htmlPide, puedeArbitrar: puedeArbitrar, nombreLiga: nombreLiga, esqueleto: esqueleto, esqueletoLista: esqueletoLista, minus: minus, fasesLiga: fasesLiga, premioPorNombre: premioPorNombre, quePremio: quePremio, premiosAgrupados: premiosAgrupados, resumenPremios: resumenPremios, destinosPremio: destinosPremio,
    diaDe: diaDe, formatoKopa: formatoKopa, nombreCruce: nombreCruce, origenKopa: origenKopa, cabezasKopa: cabezasKopa, sinRepetirKopa: sinRepetirKopa, rondasCuadro: rondasCuadro, hoy: hoy, sumarDias: sumarDias, fecha: fecha, fechaDia: fechaDia, fechaLarga: fechaLarga, euros: euros, configuracion: configuracion,
    temporadaActual: temporadaActual, ligasDe: ligasDe, conMarcador: conMarcador, resultadoDe: resultadoDe, incompleto: incompleto, jornadas: jornadas,
    diasDeJuego: diasDeJuego, resumenDia: resumenDia, diaInicial: diaInicial, lunesDe: lunesDe, cuentaPartidos: cuentaPartidos, sinActa: sinActa, vaLiga: vaLiga, nombreEnDia: nombreEnDia, descansan: descansan, conPublicas: conPublicas, ligaMia: ligaMia, equiposDe: equiposDe, golesEquipo: golesEquipo,
    queEs: queEs, faseDe: faseDe, ganaLado: ganaLado, bloquesFase: bloquesFase, bloquesPuestos: bloquesPuestos, quedaLiga: quedaLiga, crucesBloque: crucesBloque, huecoFase: huecoFase, sancionesDe: sancionesDe, dineroSancion: dineroSancion, multaDe: multaDe, staffDe: staffDe, coloresDe: coloresDe, jugadorasDe: jugadorasDe,
    plantilla: plantilla, tusPartidos: tusPartidos, ligasArbitro: ligasArbitro, esSoloArbitro: esSoloArbitro, clasificacion: clasificacion, resumenGoles: resumenGoles, goleadoras: goleadoras, golesJugadora: golesJugadora, textoAviso: textoAviso, mensajeGrupo: mensajeGrupo, nombreDicho: nombreDicho, textoArbitro: textoArbitro, arbitrosAvisar: arbitrosAvisar,
    grupoHoja: grupoHoja, lista: lista, elegirEn: elegirEn, conBandera: conBandera, TABLAS: TABLAS, CAMBIA: CAMBIA };
  if (typeof window === 'undefined' || !window.UN) { if (typeof module !== 'undefined') module.exports = CALC; return; }

  /* ======================= pantalla ======================= */

  var RAIZ = (function () { var s = document.currentScript && document.currentScript.src; return s ? s.replace(/konamigas\/secciones\/[^/]*$/, '') : '../../'; })();
  var VERSION = (function () { var s = document.currentScript && document.currentScript.src; var m = s && /[?&]v=([^&]+)/.exec(s); return m ? m[1] : '1'; })();
  var ICO_FILTROS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4"/></svg>';
  var ICO_CERRAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  var PESTANAS = { PARTIDOS: 'Partidos', CLASIFICACION: 'Clasificación', CUADRO: 'Cuadro', GOLEADORAS: 'Goleadoras', PREMIOS: 'Premios' };
  var ESTADOS = { Programado: 'ni', Jugado: 'co', Aplazado: 'pr', Suspendido: 'pr', Anulado: 'bl', Libre: 'x' };
  /** Lo que se vuelve a leer, además de lo que cambia cada función: lo que la base calcula de los partidos. */
  var DETALLE = ['PARTIDOS_DETALLE', 'JORNADAS', 'EQUIPOS_DETALLE', 'LIGAS_GESTIONADAS'];

  function texto(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function leerLocal(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } }
  function guardarLocal(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var LEER = leerLocal, GUARDAR = guardarLocal;

  /**
   * T1125 · Mirando lo que ve otra persona («Ver lo que ve»), solo quedan los botones que llevan a otra vista (esta lista): lo
   * demás que haya en raiz se quita, también lo que se añada mañana sin acordarse de esto. En una ficha se dice cuáles tiene
   * esa persona («Aquí Marc tiene «Acta y estado».»), para poder guiarla.
   */
  function quitarBotones(raiz, vent, nombre) {
    var tiene = [], prueba = vent.querySelector('[data-prueba]'); // T1254 · un formulario abierto para probarlo: se queda entero (sin guardar)
    [].forEach.call(raiz.querySelectorAll('button'), function (b) {
      if (b.matches(NAVEGA) || (prueba && vent.contains(b))) return;
      if (vent.contains(b)) tiene.push(String(b.textContent || '').trim());
      b.remove();
    });
    if (!prueba) [].forEach.call(vent.querySelectorAll('input, select, textarea'), function (x) { x.disabled = true; });
    if (!tiene.length) return;
    var p = vent.querySelector('.va-tiene'), pie = vent.querySelectorAll('.n-botones');
    if (!p) {
      p = document.createElement('p'); p.className = 'va-tiene'; p._tiene = [];
      if (pie.length) pie[pie.length - 1].parentNode.insertBefore(p, pie[pie.length - 1]); else vent.appendChild(p);
    }
    tiene.forEach(function (t) { if (t && p._tiene.indexOf(t) < 0) p._tiene.push(t); });
    p.innerHTML = htmlTiene(nombre, p._tiene);
  }
  /** T1254 · Cuántas van de un equipo: una barra y, al tocarla, los nombres. x: { van, no, sin }. */
  function htmlVan(x, nombre, hex, abierta) {
    var v = x.van || [], s = x.sin || [], n = x.no || [], t = v.length + s.length + n.length;
    if (!t) return '<p class="u-nota">' + texto(nombre + ' aún no tiene jugadoras inscritas.') + '</p>';
    return '<details class="lg-va" data-va="' + texto(x.equipo) + '"' + (abierta ? ' open' : '') + '><summary><span class="lg-va-t"><b>' + texto(nombre) + '</b><span><strong class="u-cifra">' + v.length + '</strong> de ' + t + (v.length === 1 ? ' va' : ' van') + '</span></span>' +
      '<span class="lg-va-b"><i style="width:' + Math.round(100 * v.length / t) + '%' + (hex ? ';background:' + texto(hex) : '') + '"></i></span></summary><dl>' +
      [['Van', v], ['Sin decir', s], ['No pueden', n]].filter(function (g) { return g[1].length; }).map(function (g) { return '<div><dt>' + g[0] + ', ' + g[1].length + '</dt><dd>' + texto(g[1].join(', ')) + '</dd></div>'; }).join('') + '</dl></details>';
  }
  /** T1254 · Lo que pide una capitana, con lo que puede hacer quien lo lee. */
  function htmlPide(x, nombre) {
    var acta = x.que !== 'aplazar', c = x.carta || {};
    var QUE = { resultado: 'cambiar el resultado', goles: 'cambiar quién marcó', otra: 'un cambio en el acta', aplazar: 'aplazar el partido' };
    var paga = acta ? '' : !c.tipo ? 'Avisó con ' + c.dias + ' días y tiene su carta de aplazamiento: es gratis.'
      : (c.usada ? 'Ya usó su carta de aplazamiento esta temporada' : 'Avisó con ' + c.dias + (c.dias === 1 ? ' día' : ' días') + ' y el mínimo son ' + c.min) + ': paga su multa' + (c.importe ? ' de ' + euros(c.importe) : '') + '.';
    return '<div class="lg-pide"><b>' + texto(nombre + ' pide ' + QUE[x.que]) + '</b>' + (x.texto ? '<blockquote class="lg-cita">«' + texto(x.texto) + '»</blockquote>' : '') + (paga ? '<p>' + texto(paga) + '</p>' : '') +
      (x.contesta ? '<div class="n-botones">' + (acta ? '<button type="button" class="u-btn" data-pide-acta>Corregir el acta</button><button type="button" class="u-btn" data-pide-no="' + texto(x.id) + '">Dejarla como está</button>'
        : '<button type="button" class="u-btn" data-pide-dia="' + texto(x.id) + '">Buscar otro día</button><button type="button" class="u-btn" data-pide-no="' + texto(x.id) + '">Contestar</button>') + '</div>'
        : '<p class="u-nota">' + (acta ? 'Lo contesta quien arbitró.' : 'Lo contesta quien gestiona la liga.') + '</p>') + '</div>';
  }
  function htmlTiene(nombre, ts) {
    var l = ts.map(function (t) { return '<b>«' + texto(t) + '»</b>'; });
    return 'Aquí ' + texto(nombre) + ' tiene ' + (l.length > 1 ? l.slice(0, -1).join(', ') + ' y ' + l[l.length - 1] : l[0]) + '.';
  }
  function limpio(e) { return typeof window !== 'undefined' && window.UN && typeof window.UN.fallo === 'function' ? window.UN.fallo(e) : String((e && e.message) || e || '').replace(/^\w+:\s*/, ''); } // T1006: lo técnico, no
  function opciones(vs, sel, vacio) {
    return (vacio !== undefined ? '<option value="">' + texto(vacio) + '</option>' : '') + vs.map(function (o) {
      return '<option value="' + texto(o[0]) + '"' + (String(o[0]) === String(sel == null ? '' : sel) ? ' selected' : '') + '>' + texto(o[1]) + '</option>';
    }).join('');
  }
  /** Enlace de WhatsApp con el mensaje escrito, a un grupo o a un teléfono: la app en el móvil y WhatsApp Web en el ordenador. */
  function waGrupo(msg) { return (/Android|iPhone|iPad/i.test(navigator.userAgent) ? 'whatsapp://send?text=' : 'https://web.whatsapp.com/send?text=') + encodeURIComponent(msg); } // sin teléfono: se elige el grupo allí
  function wa(tel, msg) {
    var t = String(tel || '').replace(/[^\d+]/g, '').replace(/^\+/, '');
    if (!t) return '';
    if (t.length === 9) t = '34' + t;
    return (/Android|iPhone|iPad/i.test(navigator.userAgent) ? 'whatsapp://send?phone=' : 'https://web.whatsapp.com/send?phone=') + t + (msg ? '&text=' + encodeURIComponent(msg) : '');
  }
  /** «Jornada 2» → «jornada 2», para decirlo dentro de una frase. */
  function minus(s) { s = String(s || ''); return s.charAt(0).toLowerCase() + s.slice(1); }
  function mayus(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }
  /**
   * T0849 · Mientras se lee, bloques del color de bloque con la forma de lo que va a salir en cada pestaña (protocolo de
   * diseño 1.5, «Cargando»): así la pantalla no salta al llegar. El indicador de la marca queda para las acciones cortas.
   * T0990: sobre el esqueleto común del núcleo (u-esq: el color, el pulso y los 150 ms); aquí, solo la forma de Ligas.
   */
  function esqueleto(tab, aviso, sinCab) {
    var n = function (k, cl) { var h = ''; for (var i = 0; i < k; i++) h += '<i class="' + cl + '"></i>'; return h; };
    var cuerpo = tab === 'CLASIFICACION' ? n(1, 'lg-esq-cab') + n(8, 'lg-esq-fila') :
      tab === 'GOLEADORAS' ? '<span class="lg-esq-cifras">' + n(4, 'lg-esq-cifra') + '</span>' + n(8, 'lg-esq-fila') :
      tab === 'SEMANA' ? n(1, 'lg-esq-cab') + '<span class="lg-esq-semana">' + n(5, 'lg-esq-p') + '</span>' + n(4, 'lg-esq-fila') :
      tab === 'PREMIOS' ? '<span class="lg-esq-cifras">' + n(3, 'lg-esq-cifra') + '</span>' + n(6, 'lg-esq-fila') :
      (sinCab ? '' : n(1, 'lg-esq-cab')) + '<span class="lg-esq-dias">' + n(6, 'lg-esq-dia') + '</span>' + n(1, 'lg-esq-t') + n(4, 'lg-esq-p');
    return '<div class="u-esq lg-esq" aria-hidden="true">' + cuerpo + '</div><p class="u-oculto" role="status">' + texto(aviso || 'Leyendo las ligas…') + '</p>';
  }
  /** T0849 · Lo mismo en pequeño, para una lista que llega dentro de una ventana (huecos, días, la plantilla). */
  function esqueletoLista(k, aviso) {
    var h = ''; for (var i = 0; i < k; i++) h += '<i class="lg-esq-fila"></i>';
    return '<div class="u-esq lg-esq" aria-hidden="true">' + h + '</div><p class="u-oculto" role="status">' + texto(aviso) + '</p>';
  }
  /** T0849 · Un nombre que aún no ha llegado: una barrita del color de bloque en su sitio. */
  var ESQ_NOMBRE = '<span class="u-esq"><i class="lg-esq-txt" aria-label="Leyendo"></i></span>';
  /** La hoja de la plataforma (kanban.css: la barra y la hoja de filtros), una vez por página; mientras llega, la sección no se ve. */
  function estilos(el) {
    var l = document.getElementById('kb-css');
    if (l && l.getAttribute('data-lista')) return;
    if (!l) {
      l = document.createElement('link');
      l.id = 'kb-css'; l.rel = 'stylesheet'; l.href = RAIZ + 'estilos/kanban.css?v=' + encodeURIComponent(VERSION);
      l.addEventListener('load', function () { l.setAttribute('data-lista', '1'); });
      document.head.appendChild(l);
    }
    el.style.visibility = 'hidden';
    var ver = function () { el.style.visibility = ''; };
    l.addEventListener('load', ver); l.addEventListener('error', ver);
    setTimeout(ver, 3000);
  }

  window.UN.registrar('LIGAS', {
    calc: CALC, // T1137: la web pública pinta con su pantalla (competiciones/publica.js) y hace las cuentas con estas
    abrir: function (el, ctx) {
      estilos(el);
      var T = ctx.tablas, nada = function () {};
      // T1125 · mira: lo que ve otra persona, solo para mirar ({ nombre, partido }). Ni lee ni guarda lo recordado de quien mira.
      var mira = ctx.mirando || null, leerLocal = mira ? function (k, d) { return d; } : LEER, guardarLocal = mira ? nada : GUARDAR;
      var CLAVE = 'lg_' + String(ctx.correo || ctx.persona || '').toLowerCase().replace(/\W+/g, '');
      // Filtros (la hoja): temporada, liga ('*': todas, solo en Partidos) y solo mis partidos. S: lo demás de la pantalla.
      var F = leerLocal(CLAVE + '_f', {});
      F.busca = '';
      // Lo interno (admin, socio) cambia el importe de una multa; lo demás que puede cada uno lo dice la base (PARTIDOS_DETALLE…).
      // T0395 · La consulta pública (nucleo/publica-supabase.js): sin entrar no se enseña el staff (árbitro, gestor).
      var publica = !!ctx.publica;
      var interno = (ctx.roles || []).some(function (r) { return (r.rol === 'admin' || r.rol === 'socio') && r.ambito === 'todo'; });
      // T1123 · Los socios entran sin liga, en la semana de todas (htmlSemana), y desde ahí van a un día o a una liga. La liga
      // elegida solo se recuerda mientras la app está abierta.
      var conSemana = interno && !publica;
      if (conSemana) F.liga = '';
      if (ctx.recordar) ctx.recordar(F, conSemana ? ['busca', 'liga'] : ['busca']); // T1085
      // T1244 · Árbitros y gestores entran en «Tus partidos» (S.vista 'tus'); en «Ligas» ('lig'), las ligas con el aspecto de la web pública.
      var portal = !publica && !interno && (ctx.roles || []).some(function (r) { return ['arbitro', 'staff', 'gestor'].indexOf(r.rol) >= 0; });
      var S = { tab: !conSemana && PESTANAS[leerLocal(CLAVE + '_tab', '')] ? leerLocal(CLAVE + '_tab', '') : 'PARTIDOS', sem: '', diaSem: '', pend: '', fecha: '', golAmbito: leerLocal(CLAVE + '_gol', 'liga'), leido: false, ligaArb: '', vista: portal ? 'tus' : 'lig', mas: false, antes: false, actasAb: false, pendAb: false };
      if (portal) F.mios = false; // lo suyo es «Tus partidos»
      function enTus() { return S.vista === 'tus'; }
      if (ctx.recordar) ctx.recordar(S, ['fecha', 'ligaArb', 'vista', 'premiosTodos', 'premiosComp'].concat(conSemana ? ['tab', 'sem', 'diaSem', 'pend'] : [])); // T1085
      // T0829 · Para quien solo arbitra, la sección es «Mis partidos» (seccion.titulos): sus partidos de todas las ligas, sin
      // elegir liga ni «Todos / Solo los míos»; Clasificación y Goleadoras, de la liga de su próximo partido o de la que toque
      // entre las suyas. Un árbitro que también gestiona ve Ligas como el gestor.
      var soloArbitro = !publica && esSoloArbitro(ctx.roles);
      // T0298 · La pestaña Premios, solo a los socios (su coste es del negocio).
      var conPremios = interno && !publica;
      if (S.tab === 'PREMIOS' && !conPremios) S.tab = 'PARTIDOS';
      // T1170 · A quien no es interno, la base le da solo sus partidos (y los de las ligas que lleva): los demás, de lo público.
      var PUBLICAS = interno || publica ? [] : ['PARTIDOS_PUBLICOS', 'GOLES_PUBLICOS'];
      // A quien solo juega, los goles le llegan todos de lo público: GOLES, que para sus roles es la lectura más lenta, no se pide.
      var soloJuega = !publica && (ctx.roles || []).length > 0 && (ctx.roles || []).every(function (r) { return r.rol === 'capitana' || r.rol === 'jugadora'; });
      var leo = function (ts) { return ts.filter(function (t) { return !(soloJuega && t === 'GOLES'); }); };
      // Desde otra sección (?partido=PAR…) se abre la ficha de ese partido.
      var url = new URL(location.href), pedido = mira ? mira.partido || '' : url.searchParams.get('partido') || '', avisarPedido = mira ? '' : url.searchParams.get('avisar') || '';
      if (!mira && (pedido || avisarPedido)) { url.searchParams.delete('partido'); url.searchParams.delete('avisar'); history.replaceState(history.state, '', url.pathname + url.search); }
      // T0875 · Desde Hoy o desde el paso Cierre de Temporada (?pestana=premios&temporada=…&comp=…): Premios, lo que falta de esa
      // temporada y, con comp, solo esa competición (con «Ver toda la temporada» para quitarlo).
      if (url.searchParams.get('pestana') === 'premios') {
        if (conPremios) {
          S.tab = 'PREMIOS'; F.liga = ''; S.premiosTodos = false; S.premiosComp = url.searchParams.get('comp') || '';
          if (url.searchParams.get('temporada')) F.temp = url.searchParams.get('temporada');
        }
        ['pestana', 'temporada', 'comp'].forEach(function (k) { url.searchParams.delete(k); });
        history.replaceState(history.state, '', url.pathname + url.search);
      }

      el.classList.add('kb', 'tb');
      el.innerHTML = '<div class="filtros tb-fil">' +
          '<label class="busca" data-cab-buscar><span class="u-oculto">Buscar un equipo o una jugadora</span><input type="search" id="lg-busca" placeholder="Buscar equipo o jugadora" autocomplete="off"></label>' +
          '<button id="lg-fil" data-cab-filtrar class="sec en-filtros" type="button" aria-haspopup="dialog">' + ICO_FILTROS + '<span>Filtros</span><span id="lg-fil-n" class="k-fil-n" hidden></span></button>' +
        '</div><div class="lg-cuerpo"><div id="lg-volver"></div>' +
        (portal ? '<div class="hy-sel lg-vista" role="group" aria-label="Qué partidos">' + [['tus', mira ? 'Sus partidos' : 'Tus partidos'], ['lig', 'Ligas']].map(function (v) { return '<button type="button" data-vista="' + v[0] + '" aria-pressed="' + (S.vista === v[0]) + '">' + v[1] + '</button>'; }).join('') + '</div>' : '') +
        '<p class="lg-viendo" id="lg-viendo"><span class="u-esq"><i class="lg-esq-txt"></i><i class="lg-esq-txt lg-esq-corto"></i></span></p>' +
        '<div class="u-pestanas" role="tablist"' + (enTus() ? ' hidden' : '') + '>' + Object.keys(PESTANAS).filter(function (p) { return p !== 'PREMIOS' || conPremios; }).map(function (p) { return '<button type="button" role="tab" data-tab="' + p + '"' + (p === 'CUADRO' || (conSemana && !pedido && (F.liga ? p === 'PREMIOS' : p !== 'PARTIDOS' && p !== 'PREMIOS')) ? ' hidden' : '') + '>' + (p === 'PARTIDOS' && conSemana && !pedido && !F.liga ? 'La semana' : PESTANAS[p]) + '</button>'; }).join('') + '</div>' +
        '<div id="lg-cont" class="lg-cont">' + esqueleto(pedido ? 'PARTIDOS' : conSemana && !F.liga && S.tab === 'PARTIDOS' ? 'SEMANA' : S.tab, pedido ? 'Abriendo el partido…' : '', enTus()) + '</div></div>' +
        '<div id="alta-velo"><form id="alta-form" novalidate></form></div>' +
        '<div class="u-velo" id="lg-velo"><div class="u-ventana" role="dialog" aria-modal="true" aria-labelledby="lg-vt"><div class="n-ventana" id="lg-vent"></div></div></div>';
      var $ = function (id) { return el.querySelector('#' + id); };
      var cont = $('lg-cont'), velo = $('lg-velo'), vent = $('lg-vent'), altaVelo = $('alta-velo'), altaForm = $('alta-form');
      // T1125 · Mirando, fuera los botones en cuanto se pinta algo (antes de que se vea): la lista, una ficha o la hoja de filtros.
      var vigia = null;
      if (mira) {
        var limpia = function () { quitarBotones(el, vent, apodoMira()); };
        vigia = new MutationObserver(limpia);
        vigia.observe(el, { childList: true, subtree: true });
      }

      function apodoMira() { return (staff.staff.filter(function (s) { return s.ID === staff.yo; })[0] || {}).APODO || String(mira.nombre).split(' ')[0]; }
      /** T1254 · Mirando, el acta y el estado se abren como los tiene esa persona y se pueden probar; guardar, no. */
      function sinGuardar(que) { return mira ? '<p class="u-nota" data-prueba>' + texto('Aquí ' + apodoMira() + ' guarda ' + que + '. Tú solo miras.') + '</p>' : ''; }

      /* ---------- los datos ---------- */

      // M: lo leído, preparado para pintar; se rehace en cada pintar().
      var M = {}, cfg = configuracion([]), staff = { yo: '', staff: [] }, colores = {};
      function preparar() {
        cfg = configuracion(T.filas('CONFIG'));
        staff = staffDe(T.filas('STAFF_NOMBRES'), T.filas('STAFF'), ctx.personaId);
        colores = coloresDe(T.filas('COLORES'));
        M = { temp: T.filas('TEMPORADAS'), comp: T.filas('COMPETICIONES'), ligas: T.filas('LIGAS'), propios: T.filas('PARTIDOS'),
          cal: T.filas('CALENDARIO'), eq: T.filas('EQUIPOS_INSCRITOS'), san: T.filas('SANCIONES'), clas: T.filas('CLASIFICACION'), goleadoras: T.filas('GOLEADORAS'),
          conj: T.filas('KOPA_CONJUNTA') };
        M.ix = { comp: indice(M.comp), liga: indice(M.ligas), cam: indice(T.filas('CAMPOS')), ins: indice(T.filas('INSTALACIONES')), cal: indice(M.cal, 'FECHA'),
          eq: indice(M.eq), staff: indice(staff.staff), det: indice(T.filas('PARTIDOS_DETALLE')), eqd: indice(T.filas('EQUIPOS_DETALLE')),
          jor: indice(T.filas('JORNADAS')), gest: indice(T.filas('LIGAS_GESTIONADAS')) };
        M.par = PUBLICAS.length ? conPublicas(M.propios, T.filas('PARTIDOS_PUBLICOS'), function (p) { return completa(p.ID_LIGA); }) : M.propios;
        M.ix.par = indice(M.par);
        M.gol = PUBLICAS.length ? conPublicas(T.filas('GOLES'), T.filas('GOLES_PUBLICOS'), function (g) { return !!M.ix.par[String(g.ID_PARTIDO)]; }) : T.filas('GOLES');
        M.jug = jugadorasDe(T.filas('PLANTILLAS'), T.filas('NOMBRES_JUGADORAS'));
        M.mios = misEquipos();
        var ts = temporadas(M.temp);
        M.temporadas = ts;
        M.tempo = ts.filter(function (t) { return t.ID === F.temp; })[0] || temporadaActual(M.temp, hoy());
        // T0820 · Una competición por grupos (la Kopa) con sus grupos cerrados es una sola entrada, la de su eliminatoria: sus
        // grupos no salen sueltos. M.kopas: { id de la eliminatoria: [ella y sus grupos] }; M.grupoDe: { grupo: su eliminatoria }.
        M.kopas = {}; M.grupoDe = {};
        M.ligas.forEach(function (l) { if (siEs(l.ELIMINATORIA)) M.kopas[l.ID] = [String(l.ID)]; });
        M.ligas.forEach(function (l) {
          if (siEs(l.ELIMINATORIA)) return;
          var e = M.ligas.filter(function (x) { return siEs(x.ELIMINATORIA) && x.ID_COMPETICION === l.ID_COMPETICION && String(x.CATEGORIA || '') === String(l.CATEGORIA || ''); })[0];
          if (e) { M.grupoDe[l.ID] = e.ID; M.kopas[e.ID].push(String(l.ID)); }
        });
        var entrada = function (idL) { return M.grupoDe[idL] || idL; };
        M.lis = M.tempo ? ligasDe(M.comp, M.ligas, M.tempo.ID).filter(function (x) { return !M.grupoDe[x.liga.ID]; }) : [];
        // La liga: la elegida; si no, una que lleva (el gestor) o la suya (árbitro, capitana, jugadora; T1170: ligaMia).
        var suya = M.lis.filter(function (x) { return M.ix.gest[x.liga.ID]; })[0] || ligaMia(M.lis, M.propios, M.mios, M.eq, hoy(), entrada);
        // T1123 · Los socios, sin liga: la semana de todas. Al buscar, los partidos de ese equipo en cualquiera, por días.
        if (conSemana && S.leido && F.liga && !M.lis.some(function (x) { return x.liga.ID === entrada(F.liga); })) F.liga = '';
        M.semana = conSemana && !F.liga;
        M.todas = (F.liga === '*' || (M.semana && !!F.busca)) && S.tab === 'PARTIDOS';
        M.actual = M.lis.filter(function (x) { return x.liga.ID === entrada(F.liga); })[0] || suya || M.lis[0] || null;
        if (soloArbitro) {
          var A = ligasArbitro(M.lis, M.propios.map(function (p) { return M.grupoDe[p.ID_LIGA] ? Object.assign({}, p, { ID_LIGA: M.grupoDe[p.ID_LIGA] }) : p; }), staff.yo, hoy(), S.ligaArb);
          M.ligasArb = A.ligas;
          M.todas = false;
          M.actual = A.actual || M.lis[0] || null;
        }
        M.kopa = null;
        if (M.actual && M.kopas[M.actual.liga.ID]) {
          var c = M.actual.comp, ids = M.kopas[M.actual.liga.ID], grupos = ids.slice(1).map(function (id) { return M.ix.liga[id]; }).filter(Boolean)
            .sort(function (a, b) { return String(a.NOMBRE).localeCompare(String(b.NOMBRE), 'es'); });
          var f = formatoKopa(c), ps = M.par.filter(function (p) { return ids.indexOf(String(p.ID_LIGA)) >= 0; });
          // T0820 · Por días: cada día sus grupos, sus cabezas y si ya ha acabado.
          var dias = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'].filter(function (d) { return grupos.some(function (l) { return l.DIA_SEMANA === d; }); });
          var acabados = {}, hoyEn = {};
          dias.forEach(function (d) {
            var gd = grupos.filter(function (l) { return l.DIA_SEMANA === d; }).map(function (l) { return String(l.ID); }), pd = ps.filter(function (p) { return gd.indexOf(String(p.ID_LIGA)) >= 0; });
            acabados[d] = pd.length > 0 && !pd.some(function (p) { return p.ESTADO === 'Programado' || (POR_RECUPERAR.indexOf(p.ESTADO) >= 0 && !pd.some(function (r) { return String(r.ID_PARTIDO_ORIGEN) === String(p.ID) && r.ESTADO !== 'Anulado'; })); });
            hoyEn[d] = cabezasKopa(M.conj, c.ID, f, gd.length, M.actual.liga.CATEGORIA, d);
            // Como la base (kopa.sin_repetir): en la primera ronda de ese día, nunca dos del mismo grupo.
            var el = ps.filter(function (p) { return String(p.ID_LIGA) === String(M.actual.liga.ID); }), nd = NOMBRE_DIA.indexOf(d);
            var gr = function (id) { var e = M.ix.eq[String(id)]; return e ? String(e.ID_LIGA || '') : ''; };
            hoyEn[d] = { s: sinRepetirKopa(hoyEn[d].s, el, 'S', nd, gr), z: sinRepetirKopa(hoyEn[d].z, el, 'Z', nd, gr) };
          });
          M.kopa = { comp: c, sc: c.TIPO === 'Supercopa', elim: M.actual.liga.ID, cat: M.actual.liga.CATEGORIA || '', ids: ids, grupos: grupos, dias: dias, f: f, acabados: acabados, hoyEn: hoyEn };
        }
      }
      /** Las ligas de una entrada de la lista: la de la eliminatoria de la Kopa trae sus grupos. */
      function idsEntrada(idL) { return M.kopas && M.kopas[idL] ? M.kopas[idL] : [String(idL)]; }
      /** Quién va hoy en un lado de un cruce de la Kopa que aún no tiene equipo («S3»: la 3.ª cabeza de ahora). */
      /** Quién va hoy en un lado de un cruce que sale de los grupos («S3@2»), mientras su día no ha acabado; si no, ''. */
      function kopaHoy(o) {
        var m = /^([SZ])(\d+)@(\d)$/.exec(String(o || '')), d = m && NOMBRE_DIA[+m[3]];
        if (!m || !M.kopa || !M.kopa.hoyEn[d] || M.kopa.acabados[d]) return '';
        return (m[1] === 'S' ? M.kopa.hoyEn[d].s : M.kopa.hoyEn[d].z)[+m[2] - 1] || '';
      }
      function ladoKopa(p, lado) {
        var o = lado === 'l' ? p.ORIGEN_LOCAL : p.ORIGEN_VISITANTE, k = M.kopa || { f: formatoKopa(M.ix.comp[(M.ix.liga[p.ID_LIGA] || {}).ID_COMPETICION]), grupos: [] }, d = diaDe(o);
        return origenKopa(o, k.f, k.grupos.filter(function (l) { return !d || l.DIA_SEMANA === d; }).length || 1);
      }
      function det(p) { return M.ix.det[p.ID] || { PUEDE: '' }; }
      /** Las claves de «Acta y estado» (un text[] de la base): desde T0819 la capa lo da en JSON («["jugado",…]»); antes, con comas. */
      function puede(p) {
        var x = det(p).PUEDE;
        if (typeof x === 'string' && x.charAt(0) === '[') { try { x = JSON.parse(x); } catch (e) { /* con comas */ } }
        return (Array.isArray(x) ? x : String(x || '').split(',')).map(String).filter(String);
      }
      var nomLiga = nombreLiga;
      function nomComp(c) { return c ? String(c.NOMBRE_COMERCIAL || c.NOMBRE || c.ID) : ''; }
      /** De qué liga es algo, para decirlo debajo: su nombre; en la Kopa, el de la competición (el grupo lo dice la jornada). */
      function ligaCompleta(idL) {
        var l = M.ix.liga[idL];
        if (!l) return '';
        return siEs(l.ELIMINATORIA) || (M.grupoDe && M.grupoDe[l.ID]) ? nomComp(M.ix.comp[l.ID_COMPETICION]) : nomLiga(l);
      }
      /** Dónde se juega un partido, dicho: «Liga del lunes: jornada 2», «Kopa di Mondo: grupo A» (hay ligas con coma en el nombre). */
      function dondeJuega(p) { return ligaCompleta(p.ID_LIGA) + ': ' + minus(nomJornada(p)); }
      /** Cuándo y dónde, dicho: «Lunes 19 oct a las 21:00 en Campo 1». */
      function cuandoDonde(p) { return (p.FECHA ? fechaDia(p.FECHA) : 'Sin fecha') + (p.HORA ? ' a las ' + p.HORA : '') + (p.ID_CAMPO ? ' en ' + campo(p.ID_CAMPO) : ''); }
      /** El nombre de un equipo; en la Kopa, su selección con el de siempre al lado («Brasil (Pelotazo FC)», T0820). */
      function equipo(id) {
        var e = M.ix.eq[String(id || '')];
        if (!e) return id ? String(id) : '';
        if (!e.SELECCION) return String(e.NOMBRE_EQUIPO || e.ID);
        // Sin entrar (la web pública), solo la selección; el equipo, discreto, con deQuien (Javi, 05/12/2026).
        return conBandera(String(e.SELECCION)) + (publica ? '' : ' (' + String(e.NOMBRE_EQUIPO || e.ID) + ')');
      }
      /** En la web pública, de qué equipo es una selección, pequeño debajo («Las Invencibles»); si no, nada. */
      function deQuien(id) { var e = M.ix.eq[String(id || '')]; return publica && e && e.SELECCION ? '<small class="lg-de">' + texto(e.NOMBRE_EQUIPO || e.ID) + '</small>' : ''; }
      function persona(id) { var s = M.ix.staff[String(id || '')]; return s ? s.APODO : id ? String(id) : ''; }
      function campo(id) { var c = M.ix.cam[String(id || '')]; return c ? String(c.NOMBRE || c.ABREVIACION) : String(id || ''); }
      function campoLargo(id) { var c = M.ix.cam[String(id || '')], i = c && M.ix.ins[String(c.ID_INSTALACION || '')]; return campo(id) + (i && i.NOMBRE ? ' (' + i.NOMBRE + ')' : ''); }
      function color(id) { var e = M.ix.eq[String(id || '')]; return (e && colores[e.ID_COLOR]) || { NOMBRE: '', HEX: '' }; }
      /** El punto con el color de la camiseta de un equipo (gris con borde si no se sabe). */
      function punto(id) {
        var c = color(id);
        return '<span class="lg-color' + (c.HEX ? '' : ' lg-color-no') + '"' + (c.HEX ? ' style="--c:' + texto(c.HEX) + '"' : '') + (c.NOMBRE ? ' title="' + texto(c.NOMBRE) + '"' : '') + ' aria-hidden="true"></span>';
      }
      function partidosLiga(idL) { var ids = idsEntrada(idL); return M.par.filter(function (p) { return ids.indexOf(String(p.ID_LIGA)) >= 0; }); }
      function equiposLiga(idL) { return M.eq.filter(function (e) { return String(e.ID_LIGA) === String(idL) && e.ESTADO !== 'Baja'; }).map(function (e) { return String(e.ID); }); }
      /** T1170 · Un partido por su ID: el suyo, con todo, o el público. */
      function elPartido(id) { return T.fila('PARTIDOS', id) || (M.ix && M.ix.par && M.ix.par[String(id || '')]) || null; }
      /** T1170 · ¿Se ven todos los partidos de esta liga? No, en una competición que no sale en la web, a quien no la lleva: solo los suyos. */
      function completa(idL) {
        var l = M.ix.liga[idL], c = l && M.ix.comp[l.ID_COMPETICION];
        return interno || publica || !!M.ix.gest[idL] || !!(c && !siEs(c.OCULTA_WEB));
      }
      /** T1170 · Los equipos de quien mira (sus inscripciones): los que capitanea y los que juega, sin los que dejó. */
      function misEquipos() {
        return deRol('capitana').concat(T.filas('PLANTILLAS').filter(function (i) { return deRol('jugadora').indexOf(String(i.ID_JUGADORA)) >= 0 && i.ESTADO !== 'Baja'; })
          .map(function (i) { return String(i.ID_INSCRIPCION_EQUIPO); }));
      }
      function deRol(rol) { return (ctx.roles || []).filter(function (r) { return r.rol === rol && r.ambito_id; }).map(function (r) { return String(r.ambito_id); }); }
      function golesDe(id) { return M.gol.filter(function (g) { return String(g.ID_PARTIDO) === String(id); }); }
      /** Solo los partidos de quien entra: «Solo los míos» en Filtros. */
      function soloMios() { return !!F.mios; }
      function esMio(p) { return !!staff.yo && [p.ID_ARBITRO, p.ID_ARBITRO_REAL, p.ID_GESTOR].indexOf(staff.yo) >= 0; }
      /** T0972 · ¿La competición de esta liga no tiene carta de aplazamiento (COMPETICIONES.SIN_CARTA)? */
      function sinCarta(idL) { var l = M.ix.liga[idL], c = l && M.ix.comp[l.ID_COMPETICION]; return !!c && (c.SIN_CARTA === true || c.SIN_CARTA === 'true'); }
      /** T0312 · La competición de esta liga, si es una Supercopa. */
      function supercopaDe(idL) { var l = M.ix.liga[idL], c = l && M.ix.comp[l.ID_COMPETICION]; return c && c.TIPO === 'Supercopa' ? c : null; }
      function copa(idL) { var l = M.ix.liga[idL], c = l && M.ix.comp[l.ID_COMPETICION]; return !!c && cfg.SIN_CLASIFICACION.indexOf(String(c.TIPO || '')) >= 0; }
      function falta(p) { return incompleto(p, copa(p.ID_LIGA) || !!p.FASE); } // la final de la fase final, por decidir
      function titulo(p) {
        if (p.FASE) return [['l', p.ID_INSCRIPCION_LOCAL], ['v', p.ID_INSCRIPCION_VISITANTE]].map(function (x) { return x[1] ? equipo(x[1]) : p.CRUCE ? ladoKopa(p, x[0]) : huecoFase(p, x[0], semisDe(p)).txt; }).join(' – ');
        if (!p.ID_INSCRIPCION_LOCAL && !p.ID_INSCRIPCION_VISITANTE) return 'Campo libre';
        var x = falta(p) ? '(falta el equipo)' : 'Por decidir';
        return (equipo(p.ID_INSCRIPCION_LOCAL) || x) + ' – ' + (equipo(p.ID_INSCRIPCION_VISITANTE) || x);
      }
      /** Las semifinales del bloque de un partido de la fase final, por su orden (las recuperaciones, no). */
      function semisDe(p) {
        if (p._semis) return p._semis;   // los cruces de «si acabara hoy», que aún no son partidos
        return M.par.filter(function (x) { return x.FASE === p.FASE && x.RONDA === 'Semifinal' && !x.ID_PARTIDO_ORIGEN && String(x.ID_LIGA) === String(p.ID_LIGA); })
          .sort(function (a, b) { return orden(String(a.ID), String(b.ID)); });
      }
      /** Quién va hoy en cada puesto de una liga (sin los de baja): ['', id del 1.º, id del 2.º…]. */
      function puestosHoy(idL) { return [''].concat(clasificacion(M.clas, idL).filter(function (e) { return !e.baja; }).map(function (e) { return e.id; })); }
      /** «Jornada 3» (corta, «J3») o, en la fase final, «Oro · Semifinal». */
      function nomJornada(p, corta) { return p.CRUCE ? nombreCruce(p.CRUCE) : p.FASE ? faseDe(p) : M.grupoDe && M.grupoDe[p.ID_LIGA] ? String((M.ix.liga[p.ID_LIGA] || {}).NOMBRE || '') : (corta ? 'J' : 'Jornada ') + p.JORNADA; }
      function buscado(txt) { var q = sinTildes(F.busca).trim(); return !q || sinTildes(txt).indexOf(q) >= 0; }

      /**
       * Escribe con una función de la base (args: sus argumentos por nombre). Con fila ({ tabla, id, cambios }), la pantalla
       * cambia al momento y, si la base dice que no, vuelve a como estaba. Al acabar bien, vuelve a leer lo que ha cambiado.
       */
      function guardar(fn, args, fila) {
        var h = fila ? T.actualizar(fila.tabla, fila.id, fila.cambios, { fn: fn, args: [args] }) : ctx.llamar(fn, [args]);
        // T0298 · Un acta o un partido cambian la ganadora que proponen los premios.
        h.then(function () { T.refrescar((CAMBIA[fn] || []).concat(DETALLE).concat(conPremios && /^ligas_(acta|partido|fase_final)/.test(fn) ? ['PREMIOS_DETALLE'] : []), true).catch(nada); }, nada);
        if (!fila) h.catch(function (e) { if (ctx.abierta()) ctx.aviso('No se ha guardado: ' + limpio(e)); });
        return h;
      }
      var leidas = {}; // { inscripción de equipo: true } las plantillas ya leídas enteras
      /** Las plantillas de unos equipos (o unas inscripciones: col 'ID') y los nombres de sus jugadoras, solo las que faltan. */
      function cargarJugadoras(col, valores) {
        // T1170 · Una plantilla está leída si se ha pedido entera: por una goleadora suelta (o por la propia jugadora) ya hay
        // alguna fila de su equipo, y se daba por completa.
        var faltan = valores.filter(function (v) {
          return v && !(col === 'ID' ? T.filas('PLANTILLAS').some(function (i) { return String(i.ID) === String(v); }) : leidas[v]);
        });
        if (!faltan.length) return Promise.resolve();
        var parte = function (n, c, vs) { var p = {}; p[n] = { clave: c + ':' + vs.slice().sort().join(','), col: c, valores: vs }; return T.leer([n], { partes: p }); };
        return parte('PLANTILLAS', col, faltan).then(function () {
          if (col === 'ID_INSCRIPCION_EQUIPO') faltan.forEach(function (v) { leidas[v] = true; });
          var js = T.filas('PLANTILLAS').filter(function (i) { return faltan.indexOf(String(i[col])) >= 0; }).map(function (i) { return String(i.ID_JUGADORA); })
            .filter(function (j, i, l) { return j && l.indexOf(j) === i; });
          return js.length ? parte('NOMBRES_JUGADORAS', 'ID', js) : null;
        }).then(function () { M.jug = jugadorasDe(T.filas('PLANTILLAS'), T.filas('NOMBRES_JUGADORAS')); });
      }

      /* ---------- pintar ---------- */

      function pintar() {
        if (mira && !ctx.abierta()) return; // T1125: ya no se mira y su sitio se ha vaciado
        if (!S.leido) return;
        preparar();
        if (S.tab === 'CUADRO' && !M.kopa) S.tab = 'PARTIDOS';
        if (S.tab === 'CLASIFICACION' && M.kopa && M.kopa.sc) S.tab = 'CUADRO'; // T0312 · la Supercopa no tiene grupos
        if (conSemana && M.semana !== (S.tab === 'PREMIOS')) S.tab = 'PARTIDOS'; // sin liga, la semana o Premios; en una liga, lo suyo
        var enSemana = M.semana && S.tab === 'PARTIDOS' && !F.busca, dentro = enSemana && !!(S.diaSem || S.pend); // un día o lo que falta, abierto desde la semana
        el.querySelector('.u-pestanas').hidden = dentro || enTus();
        [].forEach.call(el.querySelectorAll('[data-vista]'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-vista') === S.vista)); });
        $('lg-volver').innerHTML = dentro || (conSemana && !M.semana) ? '<button type="button" class="lg-volver" data-volver-semana="' + (dentro ? 'dia' : 'liga') + '">‹ ' + (dentro ? 'Toda la semana' : 'Todas las ligas') + '</button>' : '';
        [].forEach.call(el.querySelectorAll('[data-tab]'), function (b) {
          var t = b.getAttribute('data-tab');
          b.setAttribute('aria-selected', t === S.tab ? 'true' : 'false');
          if (t === 'CUADRO') b.hidden = !M.kopa || M.semana;
          if (conSemana) {
            if (t === 'PARTIDOS') b.textContent = M.semana ? 'La semana' : PESTANAS.PARTIDOS;
            if (t === 'CLASIFICACION' || t === 'GOLEADORAS') b.hidden = M.semana;
            if (t === 'PREMIOS') b.hidden = !M.semana;
          }
          if (t === 'CLASIFICACION') { b.textContent = M.kopa ? 'Grupos' : PESTANAS.CLASIFICACION; b.hidden = (conSemana && M.semana) || !!(M.kopa && M.kopa.sc); }
        });
        var n = (F.temp && M.tempo && F.temp !== (temporadaActual(M.temp, hoy()) || {}).ID ? 1 : 0) + (!soloArbitro && !enTus() && F.liga ? 1 : 0) + (F.mios ? 1 : 0), fn = $('lg-fil-n');
        fn.textContent = n ? String(n) : ''; fn.hidden = !n;
        $('lg-fil').style.display = (soloArbitro || enTus()) && M.temporadas.length < 2 ? 'none' : ''; // ahí, Filtros solo deja elegir temporada
        // T0849 · Lo que se ve, en negrita, y debajo, más pequeño, de qué competición y temporada (sin encadenar con «·»).
        var tempo = M.tempo ? 'Temporada ' + M.tempo.NOMBRE : '', mios = F.mios && staff.yo && S.tab === 'PARTIDOS' ? (mira ? ', solo sus partidos' : ', solo tus partidos') : '';
        viendo(!M.tempo ? null : enTus() ? (F.temp && F.temp !== (temporadaActual(M.temp, hoy()) || {}).ID ? [tempo, ''] : null) :
          soloArbitro && !M.ligasArb.length ? [tempo, ''] : // sin ligas suyas, no se nombra una que no es suya
          M.todas ? ['Todas las ligas', tempo + mios] : M.actual ? [nomLiga(M.actual.liga), (nomLiga(M.actual.liga) === nomComp(M.actual.comp) ? tempo : nomComp(M.actual.comp) + ', ' + minus(tempo)) + mios] : ['Sin ligas', tempo]);
        if (!M.tempo) { cont.innerHTML = '<p class="u-vacio">Todavía no hay temporadas.</p>'; return; }
        if (enTus()) { cont.innerHTML = '<div class="lg-tus">' + htmlTus() + '</div>'; return; }
        if (S.tab === 'PREMIOS') { viendo(['Premios', tempo]); cont.innerHTML = htmlPremios(); return; }
        if (!M.actual) { cont.innerHTML = '<p class="u-vacio">Esta temporada todavía no tiene ligas.</p>'; return; }
        if (enSemana) { viendo(F.temp || mios ? [tempo, mios ? (mira ? 'Solo sus partidos' : 'Solo tus partidos') : ''] : null); cont.innerHTML = htmlSemana(); return; }
        if (soloArbitro && !M.ligasArb.length) { cont.innerHTML = '<p class="u-vacio">Esta temporada todavía no ' + (mira ? 'tiene partidos. Cuando tenga, aquí verá ' : 'tienes partidos. Cuando tengas, aquí verás ') + ({ GOLEADORAS: 'las goleadoras', PARTIDOS: 'los partidos' }[S.tab] || 'la clasificación') + ' de ' + (mira ? 'su' : 'tu') + ' liga.</p>'; return; }
        cont.innerHTML = htmlLigasArb() + ({ PARTIDOS: htmlPartidos, CLASIFICACION: M.kopa ? htmlGruposKopa : function () { return htmlClasificacion() + htmlFaseFinal(); }, CUADRO: htmlCuadro, GOLEADORAS: htmlGoleadoras })[S.tab]();
        var tira = cont.querySelector('.lg-dias-tira'), abierto = tira && tira.querySelector('[aria-pressed=true]');
        if (abierto) tira.scrollLeft = Math.max(0, abierto.offsetLeft - tira.offsetLeft - (tira.clientWidth - abierto.offsetWidth) / 2);
        if (S.tab === 'GOLEADORAS') cargarGoleadoras();
      }

      /** La línea de arriba: [lo que se ve, de dónde] o null (nada). */
      function viendo(x) { $('lg-viendo').innerHTML = x && x[0] ? '<b>' + texto(x[0]) + '</b>' + (x[1] ? '<small>' + texto(x[1]) + '</small>' : '') : ''; }

      /** T0829 · A quien solo arbitra y pita en varias ligas, un botón por cada una de las suyas. T1244: a un gestor, el que abre la lista de ligas. */
      function htmlLigasArb() {
        if (portal && !soloArbitro && M.lis.length > 1) return '<button type="button" class="lg-pill" data-elegir-liga aria-haspopup="dialog">' + texto(M.todas ? 'Todas las ligas' : 'Cambiar de liga') + '<span aria-hidden="true">▾</span></button>';
        if (!soloArbitro || M.ligasArb.length < 2) return '';
        return '<div class="lg-fila-chips lg-ligas-arb" role="group" aria-label="Liga">' + M.ligasArb.map(function (x) {
          return '<button type="button" data-ligarb="' + texto(x.liga.ID) + '" aria-pressed="' + (x.liga.ID === M.actual.liga.ID) + '">' + texto(nomLiga(x.liga)) + '</button>';
        }).join('') + '</div>';
      }

      /* ---------- Partidos ---------- */

      function chipEstado(p) {
        if (p._pendiente) return '<span class="u-chip">Guardando</span>';
        return '<span class="n-estado n-e-' + (ESTADOS[p.ESTADO] || 'x') + '">' + texto(p.ESTADO === 'Anulado' && p.ANULADO_POR ? (p._publico ? 'Lo pierde' : det(p).INDEBIDA ? 'Alineación indebida' : p.APLAZADO_POR === p.ANULADO_POR ? 'Lo pierde' : 'No presentado') : p.ESTADO || 'Sin estado') + '</span>';
      }
      /** T1170 · El partido en el que se recupera uno aplazado, si ya está puesto. */
      function recuperacion(p) { return M.par.filter(function (x) { return String(x.ID_PARTIDO_ORIGEN || '') === String(p.ID) && x.ESTADO !== 'Anulado'; }).pop() || null; }
      /** Lo que hay que saber de un partido que no se juega como estaba, en una línea: { clase, texto } o null. */
      function avisoPartido(p) {
        var d = det(p);
        // T1170 · De un partido público no se sabe por qué lo pierde ni si paga multa: solo lo que se ve en la web.
        if (p._publico && p.ESTADO === 'Anulado' && p.ANULADO_POR) return { clase: 'lg-av-no', texto: equipo(p.ANULADO_POR) + ' lo pierde: no se jugó' };
        if (p._publico && POR_RECUPERAR.indexOf(p.ESTADO) >= 0) {
          var rec = recuperacion(p);
          return { clase: 'lg-av-si', texto: p.ESTADO + ': se recuperará ' + (rec && rec.FECHA ? 'el ' + minus(cuandoDonde(rec)) : '(pendiente de fecha)') };
        }
        if (p.ESTADO === 'Anulado') return p.ANULADO_POR
          ? { clase: 'lg-av-no', texto: (d.INDEBIDA ? 'Alineación indebida: ' + equipo(p.ANULADO_POR) + ' lo' : p.APLAZADO_POR === p.ANULADO_POR ? 'Aplazamiento no aceptado: ' + equipo(p.ANULADO_POR) + ' lo' : 'No presentado: ' + equipo(p.ANULADO_POR)) + ' pierde y paga su multa' }
          : { clase: 'lg-av-no', texto: 'Anulado: no se recuperará ni cuenta' };
        if (POR_RECUPERAR.indexOf(p.ESTADO) >= 0) return { clase: 'lg-av-si', texto: p.ESTADO + ': se recuperará ' +
          (d.RECUPERACION ? 'el ' + fechaDia(d.RECUPERA_FECHA).toLowerCase() + ' a las ' + d.RECUPERA_HORA + ' en ' + campo(d.RECUPERA_CAMPO) : '(pendiente de fecha)') };
        if (p.ID_PARTIDO_ORIGEN) { var o = elPartido(p.ID_PARTIDO_ORIGEN); return { clase: 'lg-av-rec', texto: 'Recupera la J' + p.JORNADA + (o ? ' (' + (o.ESTADO === 'Suspendido' ? 'suspendido' : 'aplazado') + ' del ' + fechaDia(o.FECHA).toLowerCase() + ')' : '') }; }
        return null;
      }
      /** Lo que debe cada equipo antes de jugar (lo calcula la base): «X debe 60 €: tiene que pagarlo antes de jugar». */
      function avisoMultas(p) {
        var d = det(p);
        return [[p.ID_INSCRIPCION_LOCAL, d.DEBE_LOCAL], [p.ID_INSCRIPCION_VISITANTE, d.DEBE_VISITANTE]].filter(function (x) { return num(x[1]) > 0; })
          .map(function (x) { return equipo(x[0]) + ' debe ' + euros(x[1]) + ' de multas: tiene que pagarlas antes de jugar'; });
      }
      /** T1244 · La camiseta de un equipo en una lista, la misma que la de la web pública (competiciones/tela.js · mini). */
      function camiseta(id) {
        var K = window.KN_CAMISETA, hex = K && K.color(color(id).HEX);
        if (!K) return punto(id);
        K.piezas();
        return '<svg class="lg-cam' + (hex ? '' : ' lg-cam-sin') + '" viewBox="0 30 560 502" aria-hidden="true"><path d="' + CUERPO_CAM + '"' + (hex ? ' fill="' + texto(hex) + '"/><use href="#kc-K" fill="' + K.tinta(hex) + '" transform="translate(212 170) scale(.18)"/>' : '/>') + '</svg>';
      }
      /** T1244 · Lo que hace en un partido quien mira: «Arbitras», «Arbitra Pau», «Sin árbitro»; de uno público no se sabe. */
      function quienArbitra(p) {
        var a = p.ID_ARBITRO_REAL || p.ID_ARBITRO;
        return p._publico ? '' : !a ? 'Sin árbitro' : (p.ESTADO === 'Jugado' || (p.ESTADO === 'Anulado' && p.ANULADO_POR)) ? (a !== staff.yo ? 'Arbitró ' + persona(a) : mira ? 'Arbitró' : 'Arbitraste') : a !== staff.yo ? 'Arbitra ' + persona(a) : mira ? 'Arbitra' : 'Arbitras';
      }
      /** Un partido en una lista (T1244: a árbitros y gestores, con camisetas, como en la web pública): el marcador en el centro, la hora, el campo y el árbitro a un lado y, debajo, lo que hay que saber. */
      function htmlPartido(p, conLiga) {
        var res = conMarcador(p), gl = num(p.GOLES_LOCAL), gv = num(p.GOLES_VISITANTE), av = avisoPartido(p), d = det(p), gana = ganaLado(p);
        var pen = res && isFinite(num(p.PENALTIS_LOCAL)) && isFinite(num(p.PENALTIS_VISITANTE)) ? num(p.PENALTIS_LOCAL) + '-' + num(p.PENALTIS_VISITANTE) : '';
        var roto = falta(p), libre = p.ESTADO === 'Libre' || (!p.ID_INSCRIPCION_LOCAL && !p.ID_INSCRIPCION_VISITANTE && !p.FASE);
        var hoyEn = p.FASE && !p.CRUCE ? puestosHoy(p.ID_LIGA) : null;
        var eq = function (id, lado, gana) {
          if (!id && p.CRUCE) {
            var hk = kopaHoy(lado === 'l' ? p.ORIGEN_LOCAL : p.ORIGEN_VISITANTE);
            return '<span class="lg-p' + lado + '"><span class="lg-nom"><b>' + texto(ladoKopa(p, lado)) + '</b>' + (hk ? '<br><small>' + texto(equipo(hk)) + '</small>' : '') + '</span></span>';
          }
          if (!id && p.FASE) {
            var hu = huecoFase(p, lado, semisDe(p)), ya = isFinite(hu.puesto) && hoyEn[hu.puesto];
            return '<span class="lg-p' + lado + '"><span class="lg-nom"><b>' + texto(hu.txt) + '</b>' + (ya ? '<br><small>' + texto(equipo(ya)) + '</small>' : '') + '</span></span>';
          }
          if (!id) return '<span class="lg-p' + lado + (roto ? ' lg-falta' : '') + '"><span class="lg-nom">' + (roto ? 'Falta el equipo' : 'Por decidir') + '</span></span>';
          return '<span class="lg-p' + lado + (gana ? ' lg-gana' : '') + '">' + (portal ? camiseta(id) + '<span class="lg-nom">' + texto(equipo(id)) + '</span>' : lado === 'l' ? '<span class="lg-nom">' + texto(equipo(id)) + deQuien(id) + '</span>' + punto(id) : punto(id) + '<span class="lg-nom">' + texto(equipo(id)) + deQuien(id) + '</span>') + '</span>';
        };
        var arb = p.ID_ARBITRO_REAL || p.ID_ARBITRO;
        var papel = portal && p.ID && !libre ? quienArbitra(p) : '';
        var info = portal ? '' : !p.ID ? '<span class="lg-pi"></span>' : '<span class="lg-pi"><b class="u-cifra">' + texto(p.HORA || '--:--') + '</b><small>' + texto(campo(p.ID_CAMPO)) + '</small>' +
          (libre || publica || p._publico ? '' : '<small class="lg-parb" title="Árbitro">' + texto(arb ? persona(arb) : 'Sin árbitro') + '</small>') + '</span>';
        var kp = !!M.grupoDe[p.ID_LIGA] || !!p.CRUCE;   // T0820 · de la Kopa: su grupo o su cruce
        // T0849 · De qué liga es (con «Todas»): la liga en negrita y la jornada al lado, dichas, sin «·».
        var debajo = [papel ? '<span class="lg-papel">' + texto(papel) + '</span>' : '', conLiga ? '<span class="lg-pliga"><b>' + texto(ligaCompleta(p.ID_LIGA)) + '</b>: ' + texto(minus(nomJornada(p))) + '</span>' : '',
          !conLiga && kp ? '<span class="lg-pliga">' + texto(nomJornada(p)) + '</span>' : '',
          p.FASE && !p.CRUCE && !conLiga ? '<span class="lg-pav lg-av-rec">' + texto(faseDe(p) + (p.FECHA ? ', el ' + fechaDia(p.FECHA).toLowerCase() : '')) + '</span>' : '',
          p.FASE && !p.CRUCE && p.ESTADO === 'Programado' && (!p.ID_INSCRIPCION_LOCAL || !p.ID_INSCRIPCION_VISITANTE) && [p.PUESTO_LOCAL, p.PUESTO_VISITANTE].some(function (x) { return isFinite(num(x)); })
            && p.ID ? '<span class="lg-pav">Si la liga acabara hoy</span>' : '',
          p.CRUCE && p.ESTADO === 'Programado' && M.kopa && [p.ORIGEN_LOCAL, p.ORIGEN_VISITANTE].some(function (o) { return /^[SZ][0-9]/.test(String(o || '')) && !M.kopa.acabados[diaDe(o)]; }) && (!p.ID_INSCRIPCION_LOCAL || !p.ID_INSCRIPCION_VISITANTE)
            ? '<span class="lg-pav">Si los grupos acabaran hoy</span>' : '',
          pen ? '<span class="lg-pav lg-av-si">' + texto('Penaltis: ' + pen + ', gana ' + equipo(gana === 'l' ? p.ID_INSCRIPCION_LOCAL : p.ID_INSCRIPCION_VISITANTE)) + '</span>' : '',
          p._pendiente ? '<span class="u-chip">Guardando</span>' : '',
          roto ? '<span class="lg-pav lg-av-no">Le falta el ' + (p.ID_INSCRIPCION_LOCAL ? 'visitante' : 'local') + ': no cuenta en la clasificación</span>' : '',
          av ? '<span class="lg-pav ' + av.clase + '">' + texto(av.texto + (p.MOTIVO && FUERA.indexOf(p.ESTADO) >= 0 ? '. ' + p.MOTIVO : '')) + '</span>' : '',
          avisoMultas(p).map(function (t) { return '<span class="lg-pav lg-av-no">' + texto(t) + '</span>'; }).join(''),
          d.SIN_SANCION && d.GESTIONA ? '<span class="lg-pav lg-av-si">Sin su sanción de no presentado</span>' : ''].join('');
        var tag = p.ID ? 'button' : 'div';
        return '<' + tag + (p.ID ? ' type="button"' : '') + ' class="lg-p' + (portal ? ' lg-par' : '') + (esMio(p) && !enTus() ? ' lg-mio' : '') + (FUERA.indexOf(p.ESTADO) >= 0 ? ' lg-p-fuera' : '') + '"' + (p.ID ? ' data-p="' + texto(p.ID) + '"' : '') +
          ' aria-label="' + texto(titulo(p) + ', ' + (p.HORA || '') + ', ' + campo(p.ID_CAMPO) + (res ? ', ' + gl + ' a ' + gv : '') + (pen ? ', penaltis ' + pen : '') + (papel ? ', ' + minus(papel) : '')) + '">' + info +
          (libre ? '<span class="lg-pl"></span><span class="lg-pc lg-pvs">' + texto(equipo(p.ID_INSCRIPCION_LOCAL || p.ID_INSCRIPCION_VISITANTE) || 'Campo libre') + '</span><span class="lg-pv"></span>'
            : eq(p.ID_INSCRIPCION_LOCAL, 'l', gana === 'l') + '<span class="lg-pc' + (res ? '' : ' lg-pvs') + (p.ESTADO === 'Anulado' ? ' lg-pc-an' : '') + '">' +
              (res ? '<b class="u-cifra">' + gl + '<span>–</span>' + gv + '</b>' : portal ? '<b class="u-cifra">' + texto(p.HORA || '--:--') + '</b>' : 'vs') +
              (portal ? '<small>' + texto((res && p.HORA ? p.HORA + ', ' : '') + campo(p.ID_CAMPO)) + '</small>' : '') + '</span>' + eq(p.ID_INSCRIPCION_VISITANTE, 'v', gana === 'v')) +
          (debajo ? '<span class="lg-pa">' + debajo + '</span>' : '') + '</' + tag + '>';
      }
      /** La barrita de un día: verde lo jugado, rojo lo anulado, gris lo aplazado y vacío lo que falta. */
      function barraDia(ps) {
        var r = resumenDia(ps);
        if (!r.total) return '';
        var trozo = function (n, c) { return n ? '<i class="lg-s-' + c + '" style="flex-grow:' + n + '"></i>' : ''; };
        return '<span class="lg-barrita" role="img" aria-label="' + texto([r.jugado + ' jugados', r.anulado ? r.anulado + ' anulados' : '', r.aplazado ? r.aplazado + ' aplazados' : '', r.pendiente ? r.pendiente + ' por jugar' : ''].filter(String).join(', ')) + '">' +
          trozo(r.jugado, 'jugado') + trozo(r.anulado, 'anulado') + trozo(r.aplazado, 'aplazado') + trozo(r.pendiente, 'pendiente') + '</span>';
      }
      function especial(f) { var c = M.ix.cal[f]; return c && (c.FESTIVO || c.DESCANSO) ? (c.FESTIVO ? 'Festivo' : 'Descanso') + (c.MOTIVO ? ': ' + c.MOTIVO : '') : ''; }
      /** El aviso de un día festivo o de descanso; si tiene partidos, en rojo. */
      function avisoEspecial(d) {
        var esp = especial(d.f), juegan = d.ps.filter(function (p) { return FUERA.indexOf(p.ESTADO) < 0 && p.ESTADO !== 'Libre'; }).length;
        return !esp ? '' : '<p class="lg-pav lg-pav-ficha ' + (juegan ? 'lg-av-no" role="alert">Ojo: este día es ' + texto(esp.toLowerCase()) + ' y tiene ' + juegan + (juegan === 1 ? ' partido.' : ' partidos.') + ' Si no se juega, aplázalos o cambia la jornada de fecha.' : 'lg-av-si">' + texto(esp)) + '</p>';
      }
      /**
       * Nivel y gestor de la liga (con su WhatsApp, si se ve su teléfono). T0849 · Cada dato con su etiqueta pequeña encima, no
       * encadenados con «·»; el día ya lo dice el nombre de la liga, arriba.
       */
      function cabLiga(l) {
        var g = M.ix.staff[l.ID_GESTOR], tel = !publica && g && wa(g.TELEFONO);
        return htmlCab([l.NIVEL ? ['Nivel', texto(l.NIVEL)] : null,
          l.ID_GESTOR && !publica ? ['Gestor', texto(persona(l.ID_GESTOR)) + (tel ? ' <a href="' + texto(tel) + '" target="_blank" rel="noopener">WhatsApp</a>' : '')] : null]);
      }
      /** Unos datos [etiqueta, html] en fila, con la etiqueta pequeña y gris y el dato en tinta; sin datos, nada. */
      function htmlCab(datos) {
        datos = datos.filter(Boolean);
        return datos.length ? '<dl class="lg-cab">' + datos.map(function (d) { return '<div><dt>' + d[0] + '</dt><dd>' + d[1] + '</dd></div>'; }).join('') + '</dl>' : '';
      }
      /** Lo pendiente de la liga, arriba: aplazados por recuperar y anulados sin su sanción (lo que dice la base). */
      function htmlPendiente(idL) {
        var ps = partidosLiga(idL), h = '';
        var sinSan = ps.filter(function (p) { return det(p).SIN_SANCION && det(p).GESTIONA; });
        if (sinSan.length) h += '<div class="lg-pend-rec"><span><b>' + sinSan.length + (sinSan.length === 1 ? ' anulado por culpa de un equipo sin su sanción' : ' anulados por culpa de un equipo sin su sanción') + '</b>' +
          '<small>' + texto(sinSan.map(function (p) { return 'J' + p.JORNADA + ' ' + equipo(p.ANULADO_POR); }).join(', ')) + '</small></span>' +
          '<button type="button" class="u-btn" data-accion="sanciones"' + (S.apuntando ? ' disabled' : '') + '>' + (S.apuntando ? 'Apuntando…' : 'Apuntar sus sanciones') + '</button></div>';
        var pend = ps.filter(function (p) { return p._publico ? POR_RECUPERAR.indexOf(p.ESTADO) >= 0 && !recuperacion(p) : det(p).POR_RECUPERAR; }).sort(function (a, b) { return num(a.JORNADA) - num(b.JORNADA) || orden(cuando(a), cuando(b)); });
        // T1244 · A un árbitro o un gestor, una línea que se abre; antes era un párrafo encima de los partidos.
        if (pend.length && portal) h += '<div class="lg-plega"><button type="button" class="lg-abre" data-pendab aria-expanded="' + !!S.pendAb + '"><b>' + pend.length + (pend.length === 1 ? ' partido por recuperar' : ' partidos por recuperar') + '</b></button>' +
          (S.pendAb ? '<div class="lg-lista">' + pend.map(function (p) { return htmlPartido(p, true); }).join('') + '</div>' + (!supercopaDe(idL) && pend.some(function (p) { return det(p).RECUPERAR; }) ? '<button type="button" class="u-btn" data-accion="recuperar">Recuperar en huecos libres</button>' : '') : '') + '</div>';
        else if (pend.length) h += '<div class="lg-pend-rec"><span><b>' + pend.length + (pend.length === 1 ? ' partido por recuperar' : ' partidos por recuperar') + '</b>' +
          '<small>' + texto(pend.map(function (p) { return 'J' + p.JORNADA + ' ' + titulo(p); }).join(', ')) + '</small></span>' +
          (!supercopaDe(idL) && pend.some(function (p) { return det(p).RECUPERAR; }) ? '<button type="button" class="u-btn" data-accion="recuperar">Recuperar en huecos libres</button>' : '') + '</div>';
        return h;
      }
      /**
       * Partidos: arriba lo pendiente; luego la tira de días de juego (J1, J2… y JR, los de solo recuperaciones), que se abre en
       * el de hoy o el siguiente, y los partidos de ese día. Con «Todas» las ligas, los días de todas (el calendario de un árbitro).
       */
      function htmlPartidos() {
        var h = '', todas = M.todas, idL = M.actual.liga.ID, porDia = todas || !!M.kopa; // T0820 · la Kopa, por días como la lista de todas
        var actas = staff.yo && !portal ? M.par.filter(function (p) { return p.ESTADO === 'Programado' && p.FECHA < hoy() && (p.ID_ARBITRO_REAL || p.ID_ARBITRO) === staff.yo && puede(p).indexOf('jugado') >= 0; }) : [];
        if (actas.length) h += '<p class="u-bloque lg-pend">' + (mira ? 'Tiene ' : 'Tienes ') + actas.length + (actas.length === 1 ? ' acta por cerrar' : ' actas por cerrar') + ' de partidos ya jugados. ' +
          '<button type="button" class="u-btn u-btn-texto" data-ir-actas="' + texto(actas[0].FECHA) + '">Ver las actas</button></p>';
        if (!todas) {
          h += (M.kopa ? cabKopa() : cabLiga(M.actual.liga)) + htmlPendiente(idL);
          var rotos = partidosLiga(idL).filter(function (p) { return !p._publico && falta(p); });
          if (rotos.length) h += '<p class="lg-pav lg-pav-ficha lg-av-no" role="alert">' + rotos.length + (rotos.length === 1 ? ' partido de esta liga no tiene' : ' partidos de esta liga no tienen') +
            ' uno de los dos equipos: no cuentan en la clasificación. Avisa a Konamigas para completarlos.</p>';
        }
        var ligasIds = [].concat.apply([], M.lis.map(function (x) { return idsEntrada(x.liga.ID); })), deAqui = idsEntrada(idL);
        var ps = M.par.filter(function (p) {
          return (todas ? ligasIds.indexOf(String(p.ID_LIGA)) >= 0 : deAqui.indexOf(String(p.ID_LIGA)) >= 0) && (!soloMios() || !staff.yo || esMio(p)) &&
            (!F.busca || buscado([p.ID_INSCRIPCION_LOCAL, p.ID_INSCRIPCION_VISITANTE].map(function (x) { var e = M.ix.eq[String(x || '')]; return equipo(x) + ' ' + (e ? e.NOMBRE_EQUIPO || '' : ''); }).join(' ')));
        });
        var dias = diasDeJuego(ps), parcial = !todas && !completa(idL); // T1170: solo los suyos, y se dice
        if (parcial && !dias.length && !F.busca) return h + '<p class="u-vacio">Esta competición no sale en la web: aquí solo ' + (mira ? 've sus partidos, y no tiene ninguno.' : 'ves tus partidos, y no tienes ninguno.') + '</p>';
        if (parcial) h += '<p class="u-nota">Esta competición no sale en la web: aquí solo ' + (mira ? 've sus partidos.' : 'ves tus partidos.') + '</p>';
        if (!dias.length) return h + '<p class="u-vacio">' + (F.busca ? 'Ningún partido de «' + texto(F.busca) + '».' : F.mios && staff.yo ? (mira ? 'No tiene' : 'No tienes') + ' partidos aquí. Quita «Solo mis partidos» en Filtros para ver todos.' : 'Todavía no hay partidos.') + '</p>';
        if (!dias.some(function (x) { return x.fecha === S.fecha; })) S.fecha = diaInicial(dias, hoy());
        var dia = dias.filter(function (x) { return x.fecha === S.fecha; })[0];
        h += '<div class="lg-dias"><button type="button" class="u-btn u-btn-icono" data-dias="-1" aria-label="Días anteriores">‹</button><div class="lg-dias-tira" role="group" aria-label="Días de juego">' +
          dias.map(function (x) {
            var dt = deIso(x.fecha), r = resumenDia(x.ps), completa = r.total > 0 && !r.pendiente && !r.aplazado;
            return '<button type="button" data-fecha="' + x.fecha + '" aria-pressed="' + (x.fecha === S.fecha) + '" class="' + [x.jr ? 'lg-jr' : '', completa ? 'lg-completa' : '', x.fecha === hoy() ? 'lg-hoy' : '', especial(x.fecha) ? 'lg-choque' : ''].join(' ').trim() + '"' +
              ' aria-label="' + texto((porDia ? '' : x.ff ? 'Fase final, ' + x.ff.toLowerCase() : x.jr ? 'Jornada de recuperación' : 'Jornada ' + x.jornadas.join(' y ')) + ' ' + fechaDia(x.fecha)) + '"><b>' +
              texto(porDia ? DIAS_CORTOS[dt.getDay()] : x.ff ? (x.ff === 'Semifinales' ? 'Semis' : 'Final') : x.jr ? 'JR' : 'J' + x.jornadas.join('/')) + '</b><small>' + dt.getDate() + ' ' + MESES[dt.getMonth()] + '</small>' + barraDia(x.ps) + '</button>';
          }).join('') + '</div><button type="button" class="u-btn u-btn-icono" data-dias="1" aria-label="Días siguientes">›</button></div>' +
          '<p class="lg-leyenda" aria-hidden="true"><span><i class="lg-s-jugado"></i>Jugado</span><span><i class="lg-s-anulado"></i>Anulado</span><span><i class="lg-s-aplazado"></i>Aplazado</span><span><i class="lg-s-pendiente"></i>Por jugar</span></p>';
        var jornada = !porDia && !dia.ff && dia.jornadas.length === 1 ? dia.jornadas[0] : null, jor = jornada !== null && M.ix.jor[idL + '·' + jornada];
        var sub = (porDia ? '' : fechaDia(dia.fecha)) + (dia.fecha === hoy() ? (porDia ? 'Hoy' : ', hoy') : '');
        h += '<div class="lg-jcab"><h2 class="n-grupo' + (dia.jr ? ' lg-jr-t' : '') + '">' + texto(porDia ? fechaDia(dia.fecha) : dia.ff ? 'Fase final: ' + dia.ff.toLowerCase() : dia.jr ? 'Jornada de recuperación' : 'Jornada ' + dia.jornadas.join(' y ')) + '</h2>' +
          (sub || (jor && jor.MOVIBLE) ? '<p class="lg-jfecha">' + (sub ? '<span>' + texto(sub) + '</span>' : '') +
            (jor && jor.MOVIBLE ? '<button type="button" class="lg-jcambiar" data-jornadas="' + jornada + '" title="Intercambiar la fecha con otra jornada">' + window.UN.icono('cambiar') + ' Cambiar de fecha</button>' : '') + '</p>' : '') +
          (!porDia && !F.busca && !parcial ? botonGrupo(idL, '') : '') + '</div>';
        h += avisoEspecial({ f: dia.fecha, ps: dia.ps });
        if (dia.jr && !porDia) h += '<p class="u-nota">Día sin jornada: aquí se juegan partidos aplazados de otras jornadas.</p>';
        h += '<div class="lg-lista">' + dia.ps.slice().sort(function (a, b) { return orden(cuando(a), cuando(b)) || campo(a.ID_CAMPO).localeCompare(campo(b.ID_CAMPO), 'es', { numeric: true }); })
          .map(function (p) { return htmlPartido(p, todas); }).join('');
        if (jornada !== null && !F.busca && !parcial) { // T1170: quién descansa, solo con todos los partidos de la jornada
          var pj = partidosLiga(idL).filter(function (p) { return num(p.JORNADA) === jornada && !p.ID_PARTIDO_ORIGEN && !p.FASE; });
          if (!pj.some(falta)) h += descansan(pj, equiposLiga(idL)).sort(function (a, b) { return equipo(a).localeCompare(equipo(b), 'es'); }).map(function (e) {
            return '<div class="lg-p lg-p-descansa"><span class="lg-pi"><b>Descansa</b></span><span class="lg-pdes">' + punto(e) + '<span class="lg-nom">' + texto(equipo(e)) + '</span></span></div>';
          }).join('');
        }
        return h + '</div>';
      }

      /* ---------- T1244 · tus partidos ---------- */

      /**
       * Lo primero de un árbitro o un gestor: sus actas sin cerrar, su próximo partido en grande y los demás por día, con lo que
       * gestiona ese día en una fila que lo abre en Ligas. Lo jugado, al final, plegado.
       */
      function htmlTus() {
        if (!staff.yo) return '<p class="u-vacio">' + (mira ? 'No tiene ficha en el staff.' : 'Tu usuario no está unido a tu ficha del staff. Avisa a Konamigas.') + '</p>';
        var ids = [].concat.apply([], M.lis.map(function (x) { return idsEntrada(x.liga.ID); }));
        var X = tusPartidos(M.propios.filter(function (p) { return ids.indexOf(String(p.ID_LIGA)) >= 0 && (!F.busca || buscado(equipo(p.ID_INSCRIPCION_LOCAL) + ' ' + equipo(p.ID_INSCRIPCION_VISITANTE))); }),
          staff.yo, hoy(), function (id) { return M.grupoDe[id] || id; }, function (p) { return puede(p).indexOf('jugado') >= 0; }, function (id) { return (M.ix.liga[id] || {}).ID_GESTOR; });
        if (!X.actas.length && !X.proximo && !X.dias.length && !X.antes.length) return '<p class="u-vacio">' + (F.busca ? 'Ningún partido ' + (mira ? 'suyo' : 'tuyo') + ' de «' + texto(F.busca) + '».' : 'Esta temporada todavía no ' + (mira ? 'tiene' : 'tienes') + ' partidos.') + '</p>';
        var abre = function (k, ab, t) { return '<button type="button" class="lg-abre" data-tus="' + k + '" aria-expanded="' + !!ab + '"><b>' + texto(t) + '</b></button>'; };
        var dia = function (d) {
          return '<h2 class="lg-dia-t">' + texto(mayus(fechaLarga(d.fecha))) + (d.fecha === hoy() ? ', hoy' : '') + '</h2><div class="lg-lista">' + d.ps.map(function (p) { return htmlPartido(p, true); }).join('') +
            d.ligas.map(function (l) {
              var j = l.jornadas.length === 1 ? 'Jornada ' + l.jornadas[0] + ': ' : '';
              return '<button type="button" class="lg-gest" data-irdia="' + texto(l.liga + '|' + d.fecha) + '"><span><b>' + (mira ? 'Gestiona ' : 'Gestionas ') + texto(ligaCompleta(l.liga)) + '</b><small>' + texto(j + l.n + (l.n === 1 ? ' partido' : ' partidos') + (l.hora ? (l.n === 1 ? ' a las ' : ' desde las ') + l.hora : '')) + '</small></span><span aria-hidden="true">›</span></button>';
            }).join('') + '</div>';
        };
        var h = '', p = X.proximo, n = X.actas.length, VE = 4;
        if (n) h += '<div class="lg-plega">' + abre('actas', S.actasAb, n + (n === 1 ? ' acta por cerrar' : ' actas por cerrar')) +
          (S.actasAb ? '<div class="lg-lista">' + X.actas.map(function (x) { return '<h2 class="lg-dia-t">' + texto(mayus(fechaLarga(x.FECHA))) + '</h2>' + htmlPartido(x, true); }).join('') + '</div>' : '') + '</div>';
        if (p) h += '<section class="hy-azul lg-prox"><h3>' + (mira ? 'Su' : 'Tu') + ' próximo partido</h3><p>' + texto(mayus(fechaLarga(p.FECHA)) + (p.FECHA === hoy() ? ', hoy' : '')) + '</p>' +
          '<div class="lg-duelo"><span>' + camiseta(p.ID_INSCRIPCION_LOCAL) + '<b>' + texto(equipo(p.ID_INSCRIPCION_LOCAL) || 'Por decidir') + '</b></span><span class="lg-med"><b class="u-cifra">' + texto(p.HORA || '--:--') + '</b><small>' + texto(campo(p.ID_CAMPO)) + '</small></span><span>' + camiseta(p.ID_INSCRIPCION_VISITANTE) + '<b>' + texto(equipo(p.ID_INSCRIPCION_VISITANTE) || 'Por decidir') + '</b></span></div>' +
          '<p>' + texto(dondeJuega(p)) + '</p>' + avisoMultas(p).map(function (t) { return '<p><b>' + texto(t) + '</b></p>'; }).join('') + '<button type="button" class="u-btn" data-p="' + texto(p.ID) + '">Abrir el partido</button></section>';
        else if (!F.busca) h += '<p class="u-nota">Ahora no ' + (mira ? 'tiene' : 'tienes') + ' ningún partido por arbitrar.</p>';
        h += (S.mas ? X.dias : X.dias.slice(0, VE)).map(dia).join('');
        if (X.dias.length > VE) h += '<div class="lg-plega">' + abre('mas', S.mas, S.mas ? 'Ver menos días' : (X.dias.length - VE === 1 ? 'Ver un día más' : 'Ver ' + (X.dias.length - VE) + ' días más')) + '</div>';
        if (X.antes.length) h += '<div class="lg-plega">' + abre('antes', S.antes, 'Ya jugados') + '</div>' + (S.antes ? X.antes.map(dia).join('') : '');
        return h;
      }

      /* ---------- T1123 · la semana, con todas las ligas ---------- */

      /** Los días de la semana que se ve, con sus partidos: [{ f, ps }]. */
      function diasSemana(ps) { return [0, 1, 2, 3, 4, 5, 6].map(function (i) { var f = sumarDias(S.sem, i); return { f: f, ps: ps.filter(function (p) { return p.FECHA === f; }) }; }); }
      function nDe(n, uno, varios) { return n + ' ' + (n === 1 ? uno : varios); }
      /** «11 de 12 jugados», «12 jugados», «12 partidos»; sin ninguno que esperar, lo que ha pasado con ellos. */
      function comoVa(r) {
        return !r.total ? (r.anulado ? nDe(r.anulado, 'anulado', 'anulados') : r.movido ? nDe(r.movido, 'aplazado', 'aplazados') : 'Sin partidos') :
          r.jugado === r.total ? nDe(r.total, 'jugado', 'jugados') : r.jugado ? r.jugado + ' de ' + r.total + ' jugados' : nDe(r.total, 'partido', 'partidos');
      }
      /** La barrita de unos partidos: verde lo jugado, ocre lo que está sin resolver y vacío lo que falta. */
      function barraSemana(r) {
        if (!r.total) return '';
        return '<span class="lg-sbarra" aria-hidden="true"><i class="lg-s-jugado" style="width:' + (100 * r.jugado / r.total) + '%"></i><i class="lg-s-falta" style="width:' + (100 * (r.acta + r.aplazado) / r.total) + '%"></i></span>';
      }
      function listaTodas(ps) {
        return '<div class="lg-lista">' + ps.slice().sort(function (a, b) { return orden(cuando(a), cuando(b)) || campo(a.ID_CAMPO).localeCompare(campo(b.ID_CAMPO), 'es', { numeric: true }); })
          .map(function (p) { return htmlPartido(p, true); }).join('') + '</div>';
      }
      /**
       * Lo que ve un socio al entrar: la semana, con cada liga debajo de su día y cómo va; arriba, cuánto se ha jugado y lo que
       * está sin resolver. Tocar un día abre sus partidos; una liga, entra en ella. Si no se juega, dice cuándo se vuelve.
       */
      function htmlSemana() {
        var h = hoy(), rec = {};
        M.par.forEach(function (p) { if (p.ID_PARTIDO_ORIGEN && p.ESTADO !== 'Anulado') rec[p.ID_PARTIDO_ORIGEN] = 1; });
        var ligas = M.lis.map(function (x) {
          var ps = partidosLiga(x.liga.ID).filter(function (p) { return p.FECHA; });
          return { x: x, todos: ps, ps: soloMios() && staff.yo ? ps.filter(esMio) : ps, kopa: !!M.kopas[x.liga.ID] };
        });
        if (soloMios() && staff.yo) ligas = ligas.filter(function (l) { return l.ps.length; });
        var ps = [].concat.apply([], ligas.map(function (l) { return l.ps; })), fechas = ps.map(function (p) { return p.FECHA; }).sort();
        if (!fechas.length && soloMios() && staff.yo) return '<p class="u-vacio">' + (mira ? 'No tiene' : 'No tienes') + ' partidos esta temporada. Quita «' + (mira ? 'Solo los suyos' : 'Solo los míos') + '» en Filtros para ver todos.</p>';
        var primera = fechas[0] || '', ultima = fechas[fechas.length - 1] || '', aqui = lunesDe(h);
        // Se abre en la semana de hoy; en otra temporada, en su última semana (o la primera, si aún no ha llegado).
        if (!S.sem) S.sem = (temporadaActual(M.temp, h) || {}).ID === M.tempo.ID || !primera ? aqui : lunesDe(primera > h ? primera : ultima);
        var actas = ps.filter(function (p) { return sinActa(p, h); }), sinFecha = ps.filter(function (p) { return sinFechaNueva(p, rec); });

        if (S.pend) {
          var faltan = S.pend === 'actas' ? actas : sinFecha;
          return '<h2 class="n-grupo">' + (S.pend === 'actas' ? 'Actas sin cerrar' : 'Aplazados sin fecha') + '</h2>' + (faltan.length ? diasDeJuego(faltan).map(function (d) {
            return '<h3 class="lg-dia">' + texto(fechaDia(d.fecha)) + '</h3>' + listaTodas(d.ps);
          }).join('') : '<p class="u-vacio">' + (S.pend === 'actas' ? 'Ya no queda ningún acta sin cerrar.' : 'Ya no queda ningún aplazado sin fecha.') + '</p>');
        }

        var dias = diasSemana(ps), fin = sumarDias(S.sem, 6);
        if (S.diaSem) {
          var d = dias.filter(function (x) { return x.f === S.diaSem; })[0] || { f: S.diaSem, ps: [] }, rd = cuentaPartidos(d.ps, h, rec);
          var frase = [rd.jugado ? nDe(rd.jugado, 'jugado', 'jugados') : '', rd.pendiente ? rd.pendiente + ' por jugar' : '', rd.acta ? nDe(rd.acta, 'acta sin cerrar', 'actas sin cerrar') : '',
            rd.aplazado + rd.movido ? nDe(rd.aplazado + rd.movido, 'aplazado', 'aplazados') : '', rd.anulado ? nDe(rd.anulado, 'anulado', 'anulados') : ''].filter(String).join(', ');
          return '<div class="lg-stira" role="group" aria-label="Días de la semana">' + dias.map(function (x) {
              var r = cuentaPartidos(x.ps, h, rec), dt = deIso(x.f);
              return '<button type="button" data-diasem="' + x.f + '" aria-pressed="' + (x.f === d.f) + '"' + (x.f === h ? ' class="lg-hoy"' : '') + (x.ps.length ? '' : ' disabled') + ' aria-label="' + texto(mayus(fechaLarga(x.f)) + ', ' + comoVa(r).toLowerCase()) + '">' +
                '<small>' + DIAS_CORTOS[dt.getDay()] + '</small><b>' + dt.getDate() + '</b><small>' + (r.total || '–') + '</small>' + barraSemana(r) + '</button>';
            }).join('') + '</div><div class="lg-jcab"><h2 class="n-grupo">' + texto(mayus(fechaLarga(d.f))) + '</h2><p class="lg-jfecha"><span>' + (d.f === h ? 'Hoy: ' : '') + texto(d.f === h ? frase || 'sin partidos' : mayus(frase)) + '</span></p></div>' +
            avisoEspecial(d) + (d.ps.length ? listaTodas(d.ps) : '<p class="u-vacio">Ese día no hay partidos.</p>');
        }

        // Arriba: qué semana es, cuánto se ha jugado y lo que está sin resolver en toda la temporada.
        var esta = S.sem === aqui, a = deIso(S.sem), b = deIso(fin), dif = Math.round((deIso(S.sem) - deIso(aqui)) / 864e5);
        var out = '<div class="lg-scab"><button type="button" class="u-btn u-btn-icono" data-sem="' + sumarDias(S.sem, -7) + '" aria-label="Semana anterior"' + (S.sem <= aqui && (!primera || S.sem <= lunesDe(primera)) ? ' disabled' : '') + '>‹</button>' +
          '<div><h2 class="n-grupo">' + (esta ? 'Esta semana' : dif === 7 ? 'La semana que viene' : dif === -7 ? 'La semana pasada' : 'Semana del ' + a.getDate() + ' de ' + MESES_LARGOS[a.getMonth()]) + '</h2>' +
          '<small>Del ' + a.getDate() + (a.getMonth() === b.getMonth() ? '' : ' de ' + MESES_LARGOS[a.getMonth()]) + ' al ' + b.getDate() + ' de ' + MESES_LARGOS[b.getMonth()] + (b.getFullYear() === deIso(h).getFullYear() ? '' : ' de ' + b.getFullYear()) + '</small></div>' +
          '<button type="button" class="u-btn u-btn-icono" data-sem="' + sumarDias(S.sem, 7) + '" aria-label="Semana siguiente"' + (S.sem >= aqui && (!ultima || S.sem >= lunesDe(ultima)) ? ' disabled' : '') + '>›</button>' +
          (esta ? '' : '<button type="button" class="u-btn u-btn-texto" data-sem="' + aqui + '">Volver a esta semana</button>') + '</div>';
        var r = cuentaPartidos([].concat.apply([], dias.map(function (x) { return x.ps; })), h, rec), hay = dias.some(function (x) { return x.ps.length; }), motivo = '';
        var pend = (actas.length ? '<button type="button" data-pend="actas">' + nDe(actas.length, 'acta sin cerrar', 'actas sin cerrar') + '</button>' : '') +
          (sinFecha.length ? '<button type="button" data-pend="aplazados">' + nDe(sinFecha.length, 'aplazado sin fecha', 'aplazados sin fecha') + '</button>' : '');
        // T1211 · Es de toda la temporada: lo dice, y en una semana que aún no ha llegado no sale.
        pend = pend && S.sem <= aqui ? '<div class="lg-spend"><small>Pendiente de toda la temporada</small>' + pend + '</div>' : '';
        if (hay) out += '<div class="lg-sres"><div class="lg-sjug"><b class="u-cifra">' + r.jugado + ' de ' + r.total + '</b> ' + (r.total === 1 ? 'partido jugado' : 'partidos jugados') + barraSemana(r) + '</div>' + pend + '</div>';
        else {
          var sig = fechas.filter(function (f) { return f > fin; })[0];
          motivo = sig && dias.map(function (x) { return (M.ix.cal[x.f] || {}).MOTIVO; }).filter(Boolean)[0];
          out += '<div class="lg-svuelve"><div><b>' + texto(sig ? (motivo ? motivo + ': no hay partidos' : 'No hay partidos esta semana') : !primera ? 'Todavía no hay partidos' : actas.length || sinFecha.length ? 'No quedan más partidos con fecha' : 'La temporada ha acabado') + '</b>' +
            (sig ? '<span>' + (primera > fin ? 'La temporada empieza el ' : 'Se vuelve a jugar el ') + texto(fechaLarga(sig)) + '</span>' : !primera ? '<span>El calendario de cada liga se hace en Temporada.</span>' : '') + '</div>' +
            (sig ? '<button type="button" class="u-btn" data-sem="' + lunesDe(sig) + '">Ver la semana del ' + deIso(lunesDe(sig)).getDate() + '</button>' : '') + '</div>' + pend;
        }

        // Cada liga, debajo de su día. Con ligas en marcha, las que no han empezado y las acabadas van abajo, en una línea.
        ligas.forEach(function (l) {
          var x = l.x.liga, casa = DIAS.indexOf(x.DIA_SEMANA);
          l.va = vaLiga(l.todos, S.sem, rec, l.kopa);
          l.dias = {};
          l.ps.forEach(function (p) { if (p.FECHA >= S.sem && p.FECHA <= fin) (l.dias[p.FECHA] = l.dias[p.FECHA] || []).push(p); });
          if (casa < 0 && l.kopa && l.todos.length) casa = deIso(l.todos.map(function (p) { return p.FECHA; }).sort()[0]).getDay();
          // Su día se enseña aunque no juegue; una Kopa con partidos esta semana, solo donde los tiene.
          l.casa = casa < 0 || (l.kopa && Object.keys(l.dias).length) ? '' : sumarDias(S.sem, (casa + 6) % 7);
          // T1211 · Lo pendiente de cada liga es lo de la semana que se ve, no lo de toda la temporada.
          var deSem = l.ps.filter(function (p) { return p.FECHA >= S.sem && p.FECHA <= fin; });
          l.av = [deSem.filter(function (p) { return sinActa(p, h); }).length, deSem.filter(function (p) { return sinFechaNueva(p, rec); }).length];
        });
        var enMarcha = ligas.some(function (l) { return l.va.fase === 'marcha'; });
        var enSuDia = function (l) { return Object.keys(l.dias).length || ((!enMarcha || l.va.fase === 'marcha') && l.casa); };
        var nombre = function (l, f) {
          var x = l.x.liga, n = l.kopa || /^grupo\b/i.test(x.NOMBRE) ? nomComp(l.x.comp) + (l.kopa ? (x.CATEGORIA ? ' ' + x.CATEGORIA : '') : ': ' + minus(x.NOMBRE)) : f && f === l.casa ? nombreEnDia(x) : nomLiga(x);
          return n;
        };
        var fila = function (l, f, repes) {
          var del = l.dias[f] || [], soloRec = del.length > 0 && del.every(function (p) { return p.ID_PARTIDO_ORIGEN; }), n = nombre(l, f);
          var como = soloRec && f !== l.casa ? 'Recupera la jornada ' + jornadas(del).join(' y ') : l.kopa && del.length ? vaLiga(l.todos.filter(function (p) { return p.FECHA <= f; }), S.sem, rec, true).txt : l.va.txt;
          var c = l.va.fase === 'acabada' && campeonas(l);
          return '<button type="button" class="lg-sliga" data-entrar="' + texto(l.x.liga.ID) + '"><span><b>' + texto(n) + '</b>' + (repes[n] > 1 ? '<small>' + texto(nomComp(l.x.comp)) + '</small>' : '') + '<small>' + texto(c ? 'Campeonas: ' + c : como) + '</small></span>' +
            (f === l.casa || !l.casa ? (l.av[0] ? '<small class="lg-sav">' + nDe(l.av[0], 'acta sin cerrar', 'actas sin cerrar') + '</small>' : '') + (l.av[1] ? '<small class="lg-sav">' + nDe(l.av[1], 'aplazado sin fecha', 'aplazados sin fecha') + '</small>' : '') : '') + '</button>';
        };
        var ya = 0, vacios = [], anchos = [];
        var cols = dias.map(function (x) {
          var ls = ligas.filter(function (l) { return enSuDia(l) && (l.dias[x.f] || l.casa === x.f); }), rx = cuentaPartidos(x.ps, h, rec), dt = deIso(x.f), repes = {}, pasado = esta && hay && x.f < h;
          ls.forEach(function (l) { var n = nombre(l, x.f); repes[n] = (repes[n] || 0) + 1; });
          anchos.push(ls.length ? 'minmax(0, 1fr)' : x.f === h ? '104px' : '64px');
          if (!ls.length) vacios.push(DIAS[dt.getDay()].toLowerCase()); else if (pasado) ya++;
          var prox = x.ps.length ? '' : ls.map(function (l) { return l.ps.map(function (p) { return p.FECHA; }).filter(function (f) { return f > x.f; }).sort()[0]; }).filter(Boolean).sort()[0];
          var dice = x.ps.length ? comoVa(rx) : prox ? (ls.every(function (l) { return l.va.fase === 'antes'; }) ? 'Empieza' : 'Vuelve') + ' el ' + deIso(prox).getDate() + ' de ' + MESES_LARGOS[deIso(prox).getMonth()] : ls.length ? 'Sin partidos' : '';
          var esp = !hay && motivo && (M.ix.cal[x.f] || {}).MOTIVO === motivo ? '' : especial(x.f); // T1211: ya lo dice el aviso de arriba
          return '<div class="lg-sdia' + (x.f === h ? ' lg-hoy' : '') + (pasado ? ' lg-sya' : '') + (ls.length ? '' : ' lg-svacio') + '"><button type="button" class="lg-sdia-cab" data-diasem="' + x.f + '"' + (x.ps.length ? '' : ' disabled') + '>' +
            '<span><b><span class="' + (ls.length ? '' : 'lg-slargo') + '">' + DIAS[dt.getDay()] + '</span>' + (ls.length ? '' : '<span class="lg-scorto">' + mayus(DIAS_CORTOS[dt.getDay()]) + '</span>') + ' ' + dt.getDate() + '</b>' + (x.f === h ? '<em>Hoy</em>' : '') + '</span>' +
            '<small>' + texto(dice) + '</small>' + (esp ? '<small class="lg-sfest">' + texto(ls.length ? esp : esp.split(':')[0]) + '</small>' : '') + barraSemana(rx) + '</button>' +
            ls.map(function (l) { return fila(l, x.f, repes); }).join('') + '</div>';
        });
        out += '<div class="lg-scal" style="--cols:' + anchos.join(' ') + '">' + cols.join('') + (ya ? '<h3 class="lg-sub lg-sya-t">Ya jugado</h3>' : '') + '</div>';
        if (vacios.length && vacios.length < 7) out += '<p class="u-nota lg-svacios">' + mayus(vacios.length > 1 ? vacios.slice(0, -1).join(', ') + ' y ' + vacios[vacios.length - 1] : vacios[0]) + ', sin partidos.</p>';
        var fuera = ligas.filter(function (l) { return !enSuDia(l); });
        return out + [['antes', 'Sin empezar'], ['marcha', 'Sin día'], ['acabada', 'Acabadas']].map(function (g) {
          var ls = fuera.filter(function (l) { return l.va.fase === g[0]; });
          return ls.length ? '<h3 class="lg-sub">' + g[1] + '</h3><div class="lg-sfuera">' + ls.map(function (l) { return '<button type="button" class="u-btn" data-entrar="' + texto(l.x.liga.ID) + '">' + texto(nombre(l, '')) + '</button>'; }).join('') + '</div>' : '';
        }).join('');
      }
      /** Quién ha ganado una liga acabada: la final de Oro de su fase final o la de la eliminatoria de la Kopa (si es una sola). */
      function campeonas(l) {
        var fs = l.todos.filter(function (p) { return p.CRUCE ? /^\d?F$/.test(p.CRUCE) : p.FASE === 'Oro' && p.RONDA === 'Final'; }), g = fs.length === 1 && ganaLado(fs[0]);
        return g ? equipo(g === 'l' ? fs[0].ID_INSCRIPCION_LOCAL : fs[0].ID_INSCRIPCION_VISITANTE) : '';
      }

      /* ---------- Clasificación ---------- */

      function htmlRacha(r) {
        if (!r) return '';
        var nombre = { G: 'ganado', E: 'empatado', P: 'perdido' };
        return '<span class="lg-racha" aria-label="Últimos partidos: ' + texto(r.split('').map(function (x) { return nombre[x]; }).join(', ')) + '">' +
          r.split('').map(function (x) { return '<span class="lg-ef-r lg-ef-' + x + '">' + x + '</span>'; }).join('') + '</span>';
      }
      /** La clasificación de la vista de la base (cuenta todos los partidos de la liga, también los que no ves). */
      function htmlClasificacion(lx, corta) {
        var l = lx || M.actual.liga, h = corta ? '' : cabLiga(l);
        if (copa(l.ID)) return h + '<p class="u-vacio">' + texto(nomComp(M.actual.comp)) + ' se juega por eliminatorias: no tiene clasificación. Los cruces están en Partidos.</p>';
        var cl = clasificacion(M.clas, l.ID).filter(function (e) { return buscado(equipo(e.id)); });
        if (!cl.length) return h + '<p class="u-vacio">' + (F.busca ? 'Ningún equipo de «' + texto(F.busca) + '» en esta liga.' : 'Esta liga todavía no tiene equipos ni partidos.') + '</p>';
        var P = cfg.PUNTOS, R = resumenGoles(T.filas('LIGAS_RESUMEN'), [l.ID]), nAn = num(cfg.RESULTADO_ANULADO);
        var sinJugar = !clasificacion(M.clas, l.ID).some(function (e) { return e.pj > 0; }); // T1170: sin ningún partido, el orden es un sorteo: no hay puestos
        return h + '<div class="u-tabla-caja"><table class="u-tabla lg-clas"><thead><tr><th class="num">#</th><th>Equipo</th><th class="num" title="Jugados">PJ</th>' +
          '<th class="num" title="Ganados">G</th><th class="num" title="Empatados">E</th><th class="num" title="Perdidos">P</th>' +
          '<th class="num u-solo-ancho" title="Goles a favor">GF</th><th class="num u-solo-ancho" title="Goles en contra">GC</th><th class="num" title="Diferencia de goles">DG</th><th class="num">Pts</th>' +
          '<th class="u-solo-ancho" title="Los últimos 5 partidos, del más viejo al más nuevo">Últimos</th></tr></thead><tbody>' +
          cl.map(function (e) {
            var ed = M.ix.eqd[e.id] || {}, ra = htmlRacha(e.racha);
            return '<tr><td class="num">' + (e.baja || sinJugar ? '–' : e.pos) + '</td><td class="u-tabla-t"><button type="button" class="lg-eqf" data-eqf="' + texto(e.id) + '"><span class="lg-eqt">' + punto(e.id) + '<span>' + texto(equipo(e.id)) + deQuien(e.id) + '</span></span></button>' +
              (e.baja ? ' <span class="u-chip">Baja</span>' : '') +
              (ra ? '<div class="u-solo-movil">' + ra + '</div>' : '') + (num(ed.DEBE) > 0 ? '<div class="u-nota lg-san-nota">Debe ' + euros(ed.DEBE) + ' de multas</div>' : '') +
              (e.desempate && !e.baja && !sinJugar ? '<div class="u-nota">Desempate: ' + texto(e.desempate) + (e.provisional ? ' (provisional)' : '') + '</div>' : '') +
              (e.jugar && !e.baja ? '<div class="u-nota u-solo-ancho">' + e.jugar + ' por jugar</div>' : '') + '</td>' +
              '<td class="num">' + e.pj + '</td><td class="num">' + e.pg + '</td><td class="num">' + e.pe + '</td><td class="num">' + e.pp + '</td>' +
              '<td class="num u-solo-ancho">' + e.gf + '</td><td class="num u-solo-ancho">' + e.gc + '</td><td class="num">' + (e.dg > 0 ? '+' : e.dg < 0 ? '−' : '') + Math.abs(e.dg) + '</td><td class="num"><b>' + e.pts + '</b></td>' +
              '<td class="u-solo-ancho">' + ra + '</td></tr>';
          }).join('') + '</tbody></table></div>' +
          (corta || sinJugar || F.busca ? '' : botonGrupo(l.ID, 'clasificacion')) +
          (corta ? '' : '<p class="u-nota">' + (sinJugar ? 'Todavía no se ha jugado ningún partido' : R.jugados + (R.jugados === 1 ? ' partido jugado' : ' partidos jugados')) + '. ' + num(P.GANAR) + ' puntos por ganar y ' + num(P.EMPATAR) + ' por empatar; ' +
          'a igualdad de puntos, primero los puntos entre ellas, después la diferencia de goles entre ellas, la diferencia de goles y los goles a favor; empatadas en todo, un sorteo fijo.' +
          (cl.some(function (e) { return e.provisional && !e.baja && !sinJugar; }) ? ' Un desempate provisional puede cambiar: aún quedan partidos entre las empatadas.' : '') +
          (nAn > 0 ? ' Un partido anulado cuenta como 0-' + nAn + ' para el equipo que lo provoca.' : '') +
          (cl.some(function (e) { return e.baja; }) ? ' Los equipos de baja van al final, con lo que jugaron.' : '') +
          ' Los últimos partidos van del más viejo al más nuevo. Toca un equipo para ver su ficha.</p>');
      }

      /* ---------- la fase final (T0313) ---------- */

      /**
       * Debajo de la clasificación, la fase final: sus partidos por bloques o, si aún no están, cómo quedaría si la liga acabara
       * hoy. A quien lleva la liga, crearla o deshacerla.
       */
      function htmlFaseFinal() {
        if (M.kopa) return '';
        var l = M.actual.liga, ps = partidosLiga(l.ID).filter(function (p) { return !!p.FASE; }), gest = !publica && !!M.ix.gest[l.ID];
        if (copa(l.ID) || F.busca || !completa(l.ID)) return '';
        var hoyEn = puestosHoy(l.ID), n = hoyEn.length - 1, bl = bloquesPuestos(n);
        // T1170 · Sin ningún partido jugado, «si acabara hoy» sería un sorteo: solo a quien la lleva, para ponerla.
        if (!ps.length && (!bl.length || (!gest && !clasificacion(M.clas, l.ID).some(function (e) { return e.pj > 0; })))) return '';
        var lista = function (fase, xs) { return '<h3 class="lg-sub">' + texto(fase) + '</h3><div class="lg-lista">' + xs.map(function (p) { return htmlPartido(p, false); }).join('') + '</div>'; };
        var sinEquipos = ps.some(function (p) { return p.ESTADO === 'Programado' && (!p.ID_INSCRIPCION_LOCAL || !p.ID_INSCRIPCION_VISITANTE) && isFinite(num(p.PUESTO_LOCAL)); });
        var descansa = n % 4 === 1 && n > 1 && hoyEn[n] ? '<p class="u-nota">' + texto('Descansa la ' + n + '.ª' + (sinEquipos || !ps.length ? ' (hoy, ' + equipo(hoyEn[n]) + ')' : '') + '.') + '</p>' : '';
        var h = '<h2 class="n-grupo">Fase final</h2>';
        if (!ps.length) {
          return h + '<p class="u-nota">Al acabar la liga, dos semanas más en bloques de 4 por la clasificación: semifinales y, la semana siguiente, final y tercer puesto. Así quedaría si la liga acabara hoy:</p>' +
            bl.map(function (b) {
              var xs = crucesBloque(b), semis = xs.filter(function (p) { return p.RONDA === 'Semifinal'; });
              xs.forEach(function (p) { p.ID_LIGA = l.ID; p._semis = semis; });
              return lista(b.fase, xs);
            }).join('') + descansa +
            (gest ? '<p class="u-nota">Al ponerlos, cada partido tiene ya su día y su hora; los equipos se ponen solos al jugarse el último partido de la liga.</p>' +
              '<div class="n-botones"><button type="button" class="u-btn u-btn-accion" data-accion="fasefinal">Poner los partidos de la fase final</button></div>' : '');
        }
        if (sinEquipos) h += '<p class="u-nota">Los equipos se ponen solos al jugarse el último partido de la liga. Mientras, sale quién iría si acabara hoy.</p>';
        h += bloquesFase(ps).map(function (b) { return lista(b.fase, b.ps); }).join('') + descansa;
        var deshacer = gest && ps.every(function (p) { return p.ESTADO === 'Programado' && !p.ID_PARTIDO_ORIGEN; });
        return h + (deshacer ? '<div class="n-botones"><button type="button" class="u-btn" data-accion="ffquitar">Deshacer la fase final</button></div>' : '');
      }
      /**
       * Pone la fase final. Si a la liga aún le quedan partidos por jugar o aplazados sin recuperar, primero avisa (las fechas
       * van después del último partido de ahora y no se mueven solas) y hay que pulsar otra vez.
       */
      function crearFaseFinal(b) {
        var q = quedaLiga(partidosLiga(M.actual.liga.ID));
        if ((q.porJugar || q.aplazados) && !b.getAttribute('data-ok')) {
          var partes = [q.porJugar ? (q.porJugar === 1 ? 'queda 1 partido' : 'quedan ' + q.porJugar + ' partidos') + ' por jugar' : '',
            q.aplazados ? (q.aplazados === 1 ? 'hay 1 aplazado' : 'hay ' + q.aplazados + ' aplazados') + ' sin recuperar' : ''].filter(String);
          var av = document.createElement('p');
          av.className = 'lg-pav lg-pav-ficha lg-av-si';
          av.textContent = 'Ojo: a la liga aún le ' + partes.join(' y ') + '. La fase final va después del último partido de ahora: si la liga se alarga (una recuperación más tarde), sus fechas no se mueven solas y tendrás que deshacerla y ponerla otra vez.';
          b.parentNode.parentNode.insertBefore(av, b.parentNode);
          b.setAttribute('data-ok', '1'); b.textContent = 'Ponerla igualmente';
          return;
        }
        b.disabled = true; b.textContent = 'Poniendo…';
        guardar('ligas_fase_final', { liga: M.actual.liga.ID }).then(function (z) {
          if (ctx.abierta()) ctx.aviso('Fase final puesta: ' + z.partidos + ' partidos, el ' + fechaLarga(z.semana_1) + ' y el ' + fechaLarga(z.semana_2) + '.');
        }, function () { b.disabled = false; b.textContent = b.getAttribute('data-ok') ? 'Ponerla igualmente' : 'Poner los partidos de la fase final'; });
      }
      function quitarFaseFinal(b) {
        confirmar('¿Deshacer la fase final?', 'Se borran sus partidos.', 'Deshacer la fase final', function () {
          b.disabled = true; b.textContent = 'Deshaciendo…';
          guardar('ligas_fase_final_quitar', { liga: M.actual.liga.ID }).then(function () { if (ctx.abierta()) ctx.aviso('Fase final deshecha.'); },
            function () { b.disabled = false; b.textContent = 'Deshacer la fase final'; });
        });
      }


      /* ---------- T0298 · Premios (solo los socios) ---------- */

      // Los premios de toda la temporada, sin mirar la liga elegida: lo que falta primero (sin ganadora o por entregar), por
      // competición y liga; el coste frente al presupuesto de premios de Economía. La base propone la ganadora con lo jugado.
      function htmlPremios() {
        var det = T.filas('PREMIOS_DETALLE'), r = resumenPremios(det, T.filas('ECONOMIA_PREMIOS'), M.tempo.ID);
        var falta = r.porEntregar + r.sinGanadora, pend = !S.premiosTodos;
        var cab = '<div class="lg-pr-cab"><div class="lg-stats lg-pr-stats">' +
          '<div><span>Por entregar</span><b>' + r.porEntregar + '</b><span' + (r.tardeEntregar ? ' class="lg-pr-rojo"' : '') + '>' +
            (r.tardeEntregar ? (r.tardeEntregar === 1 ? 'Uno, de una competición acabada' : r.tardeEntregar + ' de competiciones acabadas') : r.porEntregar ? 'Con su ganadora elegida' : 'Nada pendiente') + '</span></div>' +
          '<div><span>Sin ganadora</span><b>' + r.sinGanadora + '</b><span' + (r.tardeSin ? ' class="lg-pr-rojo"' : '') + '>' +
            (r.tardeSin ? (r.tardeSin === 1 ? 'Uno, de una competición acabada' : r.tardeSin + ' de competiciones acabadas')
              : r.conPropuesta ? (r.conPropuesta === 1 ? 'Una propuesta por lo jugado' : r.conPropuesta + ' propuestas por lo jugado') : 'Se eligen al jugarse la final') + '</span></div>' +
          '<div><span>Coste</span><b' + (r.pasa ? ' class="lg-pr-rojo"' : '') + '>' + euros(r.coste) + '</b><span' + (r.pasa ? ' class="lg-pr-rojo"' : '') + '>' +
            (r.presupuesto === null ? 'Sin presupuesto de premios' : (r.pasa ? 'Pasa del presupuesto: ' : 'De un presupuesto de ') + euros(r.presupuesto)) +
            (r.sinCoste ? '. ' + r.sinCoste + ' sin coste' : '') + '</span></div>' +
          '</div><div class="n-botones lg-pr-acc"><button type="button" class="u-btn u-btn-accion" data-premio-nuevo>Apuntar un premio</button></div></div>';
        if (!r.premios) return cab + '<p class="u-vacio">Todavía no hay premios en ' + texto(M.tempo.NOMBRE) + '. Apunta cada uno cuando se decida (Campeonas, Finalistas, Máxima goleadora…), eligiendo a qué ligas o fases va: sale uno en cada una.</p>';
        var grupos = premiosAgrupados(det, M.tempo.ID, pend, sinTildes(F.busca).trim());
        // T0875 · Desde Hoy o Temporada, solo una competición, hasta «Ver toda la temporada».
        var soloComp = S.premiosComp && det.filter(function (p) { return p.ID_COMPETICION === S.premiosComp && p.ID_TEMPORADA === M.tempo.ID; })[0];
        if (soloComp) grupos = grupos.filter(function (g) { return g.comp === S.premiosComp; });
        var solo = soloComp ? '<p class="u-nota lg-pr-solo">Solo ' + texto(soloComp.COMPETICION) + '. <button type="button" class="u-btn u-btn-texto" data-premios-comp>Ver toda la temporada</button></p>' : '';
        var chips = '<div class="lg-fila-chips" role="group" aria-label="Qué premios">' +
          [['', 'Lo que falta' + (falta ? ' (' + falta + ')' : '')], ['todos', 'Todos (' + r.premios + ')']].map(function (o) {
            return '<button type="button" data-premios-ver="' + o[0] + '" aria-pressed="' + ((o[0] === 'todos') === !pend) + '">' + o[1] + '</button>';
          }).join('') + '</div>';
        chips += solo;
        if (!grupos.length) return cab + chips + '<p class="u-vacio">' + (F.busca ? 'Ningún premio con «' + texto(F.busca) + '».' : 'Todos los premios están entregados.') + '</p>';
        var compAnt = '';
        return cab + chips + '<div class="u-tabla-caja"><table class="u-tabla lg-pr"><thead><tr><th>Premio</th><th>Ganadora</th><th class="u-solo-ancho">Cómo está</th><th class="num">Coste</th></tr></thead>' +
          grupos.map(function (g) {
            var ct = g.competicion !== compAnt ? (compAnt = g.competicion, true) : false;
            return '<tbody><tr class="lg-pr-grp"><th colspan="4" scope="rowgroup">' + texto(g.titulo) + (ct || !g.liga ? '<small>' + texto(g.competicion) + '</small>' : '') + '</th></tr>' +
              g.premios.map(filaPremio).join('') + '</tbody>';
          }).join('') + '</table></div><p class="u-nota">Toca un premio para elegir quién lo gana, apuntar el día de la entrega o cambiarlo. El coste, sin IVA como el presupuesto de Economía.</p>';
      }
      function nomPremio(p) { return String(p.NOMBRE || '') + (p.FASE ? ' de ' + p.FASE : ''); }
      function estadoPremio(p) {
        var q = quePremio(p), tarde = q && siEs(p.TARDE);
        if (!q) return '<span class="n-estado n-e-co">Entregado</span><small>' + texto(fecha(p.FECHA_ENTREGA)) + '</small>';
        return '<span class="n-estado ' + (tarde ? 'n-e-bl' : q === 'entregar' ? 'n-e-pr' : 'n-e-ni') + '">' + (q === 'entregar' ? 'Por entregar' : 'Sin ganadora') + '</span>' +
          (tarde ? '<small class="lg-pr-rojo">La competición ya acabó</small>' : '');
      }
      function filaPremio(p) {
        var gan = p.GANADORA ? '<span class="lg-eqt">' + punto(p.EQUIPO_GANADORA) + texto(p.GANADORA) + '</span>'
          : p.PROPUESTA ? '<span class="lg-pr-prop">' + (p.PROPUESTA_EQUIPO ? punto(p.PROPUESTA_EQUIPO) : '') + texto(p.PROPUESTA) + '</span><small>Propuesta: ' + texto(String(p.POR_QUE || '').toLowerCase()) + '</small>'
          : '<span class="lg-pr-nadie">' + (p.PUESTO ? 'Al jugarse ' + (p.PARA === 'Jugadora' ? 'todo' : p.FASE ? 'la final' : 'la liga') : 'Se elige a mano') + '</span>';
        return '<tr class="lg-pr-fila' + (quePremio(p) && siEs(p.TARDE) ? ' lg-pr-tarde' : '') + '" tabindex="0" data-premio="' + texto(p.ID) + '"><td class="u-tabla-t"><b>' + texto(nomPremio(p)) + '</b>' +
          (p.QUE ? '<small>' + texto(p.QUE) + '</small>' : '') + '<div class="u-solo-movil lg-pr-est">' + estadoPremio(p) + '</div></td>' +
          '<td>' + gan + '</td><td class="u-solo-ancho lg-pr-est">' + estadoPremio(p) + '</td>' +
          '<td class="num">' + (isFinite(num(p.COSTE)) ? euros(p.COSTE) : '<span class="lg-pr-nadie">—</span>') + '</td></tr>';
      }
      function filaPremioDet(id) { return T.filas('PREMIOS_DETALLE').filter(function (x) { return String(x.ID) === String(id); })[0]; }
      /** Dónde va un premio, en palabras: «Liga del lunes, Liga Konamigas». */
      function dondePremio(p) { return (p.ID_LIGA ? String(p.LIGA || '') + ', ' : 'Toda la competición, ') + String(p.COMPETICION || ''); }

      /** La ficha de un premio: lo que es, quién lo gana y lo que toca (elegir la ganadora o apuntar la entrega). */
      function fichaPremio(id) {
        var p = filaPremioDet(id);
        if (!p) { cerrar(true); if (ctx.abierta()) ctx.aviso('Ese premio ya no está.'); return; }
        var q = quePremio(p), dato = function (et, v) { return '<div class="lg-pr-dato"><span>' + et + '</span><b>' + v + '</b></div>'; };
        var lo = p.PUESTO ? (p.PARA === 'Jugadora' ? (num(p.PUESTO) === 1 ? 'La máxima goleadora' : 'La ' + p.PUESTO + '.ª en goleadoras')
          : p.FASE ? ['', 'La que gana la final', 'La que pierde la final', 'La que gana el tercer puesto', 'La que pierde el tercer puesto'][num(p.PUESTO)] : 'La ' + p.PUESTO + '.ª de la liga') : 'Se elige a mano';
        var html = '<h2 id="lg-vt">' + texto(nomPremio(p)) + '</h2><p class="u-nota">' + texto(dondePremio(p)) + '</p>' +
          '<div class="lg-pr-datos">' + dato('Qué se da', texto(p.QUE || 'Sin decir')) + dato('Coste', isFinite(num(p.COSTE)) ? euros(p.COSTE) : 'Sin poner') +
            dato('Para', p.PARA === 'Jugadora' ? 'Una jugadora' : 'Un equipo') + dato('Lo gana', texto(lo)) + '</div>' +
          '<div class="lg-pr-quien">' + (p.GANADORA ? '<span class="lg-eqt">' + punto(p.EQUIPO_GANADORA) + '<b>' + texto(p.GANADORA) + '</b></span>' + estadoPremio(p)
            : p.PROPUESTA ? '<span class="lg-eqt">' + (p.PROPUESTA_EQUIPO ? punto(p.PROPUESTA_EQUIPO) : '') + '<b>' + texto(p.PROPUESTA) + '</b></span><small>Propuesta: ' + texto(String(p.POR_QUE || '').toLowerCase()) + '</small>'
            : '<span class="lg-pr-nadie">Todavía sin ganadora</span>') + '</div>' +
          botones((q === 'elegir' ? '<button type="button" class="u-btn u-btn-accion" data-pr="ganadora">' + (p.PROPUESTA ? 'Elegir la ganadora' : 'Elegir quién lo gana') + '</button>'
              : q === 'entregar' ? '<button type="button" class="u-btn u-btn-accion" data-pr="entregar">Apuntar la entrega</button><button type="button" class="u-btn" data-pr="ganadora">Cambiar la ganadora</button>'
              : '<button type="button" class="u-btn" data-pr="deshacer">Deshacer la entrega</button>') +
            '<button type="button" class="u-btn" data-pr="cambiar">Cambiar el premio</button><button type="button" class="u-btn u-btn-texto" data-cerrar>Volver</button>') +
          (q ? '<div class="lg-pr-pie"><button type="button" class="u-btn u-btn-texto lg-pr-borrar" data-pr="quitar">Quitar el premio</button></div>' : '');
        ventana(html, function () {
          vent.onclick = function (e) {
            var b = e.target.closest('[data-pr]'); if (!b) return;
            var k = b.getAttribute('data-pr'), volver = function () { fichaPremio(id); };
            if (k === 'ganadora') formGanadora(p, volver);
            else if (k === 'entregar') formEntrega(p, volver);
            else if (k === 'cambiar') formPremio(p, volver);
            else if (k === 'quitar') quitarPremio(p, volver);
            else if (k === 'deshacer') { b.disabled = true; b.textContent = 'Deshaciendo…'; guardar('ligas_premio_entregar', { premio: p.ID, fecha: null }).then(function () { if (ctx.abierta()) { ctx.aviso('Entrega deshecha.'); volverA(id); } }, function () { b.disabled = false; b.textContent = 'Deshacer la entrega'; }); }
          };
        });
      }
      /** Vuelve a la ficha de un premio cuando la base ya ha releído lo que cambió. */
      function volverA(id) { T.refrescar(['PREMIOS_DETALLE', 'ECONOMIA_PREMIOS'], true).then(function () { if (ctx.abierta() && velo.classList.contains('abierto')) fichaPremio(id); }, nada); }
      /** Guarda con una función de premios: el botón dice que se guarda y, al acabar, cierra (o vuelve a la ficha) con su aviso. */
      function enviarPremio(b, fn, args, hecho, despues) {
        b.disabled = true; var antes = b.textContent; b.textContent = 'Guardando…';
        var h = ctx.llamar(fn, [args]);
        h.then(function (r) {
          T.refrescar(CAMBIA[fn] || [], true).then(function () { if (!ctx.abierta()) return; ctx.aviso(typeof hecho === 'function' ? hecho(r) : hecho); if (despues) despues(r); else cerrar(true); }, nada);
        }, function (e) { b.disabled = false; b.textContent = antes; verError([limpio(e)]); });
      }
      /** Los equipos que pueden ganar un premio: los de su liga (en la Kopa, los de sus grupos) o los de su competición, sin los de baja. */
      function equiposPremio(p) {
        var ids = p.ID_LIGA ? idsEntrada(p.ID_LIGA) : null;
        return M.eq.filter(function (e) { return e.ESTADO !== 'Baja' && String(e.ID_COMPETICION) === String(p.ID_COMPETICION) && (!ids || ids.indexOf(String(e.ID_LIGA)) >= 0); })
          .map(function (e) { var c = e.ID_LIGA ? clasificacion(M.clas, e.ID_LIGA).filter(function (x) { return x.id === String(e.ID); })[0] : null; return { id: String(e.ID), pos: c && c.pj ? c.pos : 999, txt: equipo(e.ID) + (c && c.pj ? ' (' + c.pos + '.ª)' : '') }; })
          .sort(function (a, b) { return a.pos - b.pos || a.txt.localeCompare(b.txt, 'es'); });
      }
      /** Elegir quién gana (la propuesta, elegida de entrada) y, si ya se dio, el día. */
      function formGanadora(p, volver) {
        var eqs = equiposPremio(p), jug = p.PARA === 'Jugadora';
        var selJug = function (cargando) {
          if (cargando) return '<select id="lg-pr-g" disabled><option>Cargando las jugadoras…</option></select>';
          var ids = eqs.map(function (e) { return e.id; }), ligas = p.ID_LIGA ? idsEntrada(p.ID_LIGA) : M.ligas.filter(function (l) { return String(l.ID_COMPETICION) === String(p.ID_COMPETICION); }).map(function (l) { return String(l.ID); });
          var goles = {};
          M.goleadoras.forEach(function (f) { if (ligas.indexOf(String(f.ID_LIGA)) >= 0) goles[f.ID_INSCRIPCION_JUGADORA] = (goles[f.ID_INSCRIPCION_JUGADORA] || 0) + (num(f.GOLES) || 0); });
          var js = Object.keys(M.jug).map(function (k) { return M.jug[k]; }).filter(function (j) { return j.ACTIVA && ids.indexOf(j.EQUIPO) >= 0; })
            .sort(function (a, b) { return (goles[b.ID] || 0) - (goles[a.ID] || 0) || a.NOMBRE.localeCompare(b.NOMBRE, 'es'); })
            .map(function (j) { var n = goles[j.ID] || 0; return [j.ID, j.NOMBRE + ' (' + equipo(j.EQUIPO) + ')' + (n ? ', ' + n + (n === 1 ? ' gol' : ' goles') : '')]; });
          return '<select id="lg-pr-g">' + opciones(js, p.ID_INSCRIPCION_JUGADORA || p.PROPUESTA_JUGADORA || '', js.length ? 'Elige la jugadora' : 'No hay jugadoras inscritas') + '</select>';
        };
        var html = '<h2 id="lg-vt">' + texto(nomPremio(p)) + '</h2><p class="u-nota">' + texto(dondePremio(p)) + '</p>' +
          (p.PROPUESTA ? '<p class="lg-pr-ayuda">Propuesta: <b>' + texto(p.PROPUESTA) + '</b>. ' + texto(p.POR_QUE || '') + '.</p>' : '') +
          '<div class="u-campos">' + campoF(jug ? 'Jugadora' : 'Equipo', jug ? selJug(true)
            : '<select id="lg-pr-g">' + opciones(eqs.map(function (e) { return [e.id, e.txt]; }), p.ID_INSCRIPCION_EQUIPO || p.PROPUESTA_EQUIPO || '', eqs.length ? 'Elige el equipo' : 'No hay equipos inscritos') + '</select>', 'u-ancho') +
          campoF('Entregado el', '<input type="date" id="lg-pr-f" max="' + hoy() + '" value="' + texto(p.FECHA_ENTREGA || '') + '"><small class="u-ayuda">Déjalo vacío si todavía no se ha dado.</small>') + '</div>' +
          botones('<button type="button" class="u-btn u-btn-accion" id="lg-pr-ok">Guardar la ganadora</button>' +
            (p.GANADORA ? '<button type="button" class="u-btn" id="lg-pr-sin">Quitar la ganadora</button>' : '') + '<button type="button" class="u-btn u-btn-texto" id="lg-pr-vol">Volver</button>');
        ventana(html, function () {
          if (jug) cargarJugadoras('ID_INSCRIPCION_EQUIPO', eqs.map(function (e) { return e.id; })).then(function () {
            var s = vent.querySelector('#lg-pr-g'); if (s) s.outerHTML = selJug(false);
          }, function () { var s = vent.querySelector('#lg-pr-g'); if (s) s.outerHTML = '<p class="u-nota">No se han podido leer las jugadoras. Vuelve a abrir el premio.</p>'; });
          vent.onclick = function (e) {
            if (e.target.closest('#lg-pr-vol')) { volver(); return; }
            var b = e.target.closest('#lg-pr-ok, #lg-pr-sin'); if (!b) return;
            if (b.id === 'lg-pr-sin') { if (p.FECHA_ENTREGA) { verError(['Ya está entregado: deshaz antes la entrega.']); return; } enviarPremio(b, 'ligas_premio_ganadora', { premio: p.ID }, 'Premio sin ganadora.', function () { fichaPremio(p.ID); }); return; }
            var g = val('lg-pr-g'), f = val('lg-pr-f');
            if (!g) { verError([jug ? 'Elige la jugadora.' : 'Elige el equipo.']); return; }
            if (f && f > hoy()) { verError(['La fecha de entrega no puede ser después de hoy.']); return; }
            enviarPremio(b, 'ligas_premio_ganadora', { premio: p.ID, equipo: jug ? null : g, jugadora: jug ? g : null, entregado: f || null },
              f ? 'Premio entregado.' : 'Ganadora elegida: queda por entregar.', function () { fichaPremio(p.ID); });
          };
        });
      }
      /** El día en que se entregó (hoy, de entrada). */
      function formEntrega(p, volver) {
        ventana('<h2 id="lg-vt">' + texto(nomPremio(p)) + '</h2><p class="u-nota">Para ' + texto(p.GANADORA) + '. ' + texto(dondePremio(p)) + '.</p>' +
          '<div class="u-campos">' + campoF('Entregado el', '<input type="date" id="lg-pr-f" max="' + hoy() + '" value="' + hoy() + '">') + '</div>' +
          botones('<button type="button" class="u-btn u-btn-accion" id="lg-pr-ok">Apuntar la entrega</button><button type="button" class="u-btn u-btn-texto" id="lg-pr-vol">Volver</button>'), function () {
          vent.onclick = function (e) {
            if (e.target.closest('#lg-pr-vol')) { volver(); return; }
            var b = e.target.closest('#lg-pr-ok'); if (!b) return;
            var f = val('lg-pr-f');
            if (!f) { verError(['Pon el día en que se entregó.']); return; }
            if (f > hoy()) { verError(['La fecha de entrega no puede ser después de hoy.']); return; }
            enviarPremio(b, 'ligas_premio_entregar', { premio: p.ID, fecha: f }, 'Premio entregado.', function () { fichaPremio(p.ID); });
          };
        });
      }
      /** «¿Quitar el premio?»: la ventana de lo que no tiene vuelta atrás. */
      function quitarPremio(p, volver) {
        ventana('<h2 id="lg-vt">¿Quitar el premio?</h2><p>Se quita «' + texto(nomPremio(p)) + '» de ' + texto(dondePremio(p)) + (p.GANADORA ? ', con su ganadora' : '') +
          (isFinite(num(p.COSTE)) ? ', y sus ' + texto(euros(p.COSTE)) + ' dejan de contar en Economía' : '') + '. No se puede deshacer.</p>' +
          botones('<button type="button" class="u-btn" id="lg-pr-vol">Cancelar</button><button type="button" class="u-btn lg-pr-quitar" id="lg-pr-ok">Quitar el premio</button>'), function () {
          vent.onclick = function (e) {
            if (e.target.closest('#lg-pr-vol')) { volver(); return; }
            var b = e.target.closest('#lg-pr-ok'); if (b) enviarPremio(b, 'ligas_premio_quitar', { premio: p.ID }, 'Premio quitado.');
          };
        });
      }
      /**
       * Apuntar un premio (p vacío) en varias ligas o fases a la vez, o cambiar uno (p: la fila de premios_detalle). Al escribir el
       * nombre se proponen a quién va y qué puesto lo gana (Campeonas: la que gana la final; Máxima goleadora: una jugadora).
       */
      function formPremio(p, volver) {
        var nuevo = !p, x = p || {}, para = x.PARA || 'Equipo', marcas = {}, tocado = !nuevo;
        var lis = M.lis.map(function (y) { return y; }), comps = [];
        lis.forEach(function (y) { if (comps.indexOf(y.comp) < 0) comps.push(y.comp); });
        M.comp.forEach(function (c) { if (c.ID_TEMPORADA === M.tempo.ID && comps.indexOf(c) < 0) comps.push(c); });
        var fasesDe = function (l) { var ids = idsEntrada(l.ID); return fasesLiga(M.par, ids, M.eq.filter(function (e) { return ids.indexOf(String(e.ID_LIGA)) >= 0 && e.ESTADO !== 'Baja'; }).length); };
        var todasFases = [];
        lis.forEach(function (y) { if (!copa(y.liga.ID)) fasesDe(y.liga).forEach(function (f) { if (todasFases.indexOf(f) < 0) todasFases.push(f); }); });
        todasFases.sort(ordenFase);
        var opPuesto = function () {
          return para === 'Jugadora' ? [['1', 'La máxima goleadora'], ['', 'Se elige a mano']]
            : [['1', 'La campeona: gana la final o es 1.ª de la liga'], ['2', 'La finalista: pierde la final o es 2.ª'], ['3', 'La tercera'], ['', 'Se elige a mano']];
        };
        var chip = function (k, txt) { return '<button type="button" data-marca="' + texto(k) + '" aria-pressed="' + !!marcas[k] + '">' + texto(txt) + '</button>'; };
        var htmlDonde = function () {
          if (!nuevo) return '';
          var fases = para === 'Jugadora' ? [] : todasFases;
          return '<fieldset class="lg-pr-donde"><legend class="u-etiqueta">Dónde va</legend><p class="u-ayuda">Sale un premio en cada sitio marcado, con lo mismo y el mismo coste.</p>' +
            (lis.length > 1 ? '<div class="lg-fila-chips lg-pr-todas" role="group" aria-label="En todas las ligas"><span>En todas:</span>' +
              fases.map(function (f) { return '<button type="button" data-todas="' + texto(f) + '">' + texto(f) + '</button>'; }).join('') +
              '<button type="button" data-todas="">La liga</button></div>' : '') +
            comps.map(function (c) {
              var ls = lis.filter(function (y) { return y.comp === c; });
              return '<div class="lg-pr-comp"><b>' + texto(nomComp(c)) + '</b>' + '<div class="lg-pr-lin"><span>Toda la competición</span><div class="lg-fila-chips">' + chip(c.ID + '|*', 'Sí') + '</div></div>' +
                ls.map(function (y) {
                  var fs = para === 'Jugadora' || copa(y.liga.ID) ? [] : fasesDe(y.liga);
                  return '<div class="lg-pr-lin"><span>' + texto(nomLiga(y.liga)) + '</span><div class="lg-fila-chips">' + fs.map(function (f) { return chip(y.liga.ID + '|' + f, f); }).join('') + chip(y.liga.ID + '|', 'La liga') + '</div></div>';
                }).join('') + '</div>';
            }).join('') + '</fieldset>';
        };
        var cuantos = function () { return destinosPremio(marcas, M.ix.liga, para).length; };
        var pie = function () {
          if (!nuevo) return 'Guardar los cambios';
          var n = cuantos(), c = num(String(val('lg-pr-c') || '').replace(',', '.'));
          return n ? 'Apuntar ' + (n === 1 ? 'el premio' : n + ' premios') + (isFinite(c) && c > 0 ? ' (' + euros(c * n) + ')' : '') : 'Apuntar el premio';
        };
        var html = '<h2 id="lg-vt">' + (nuevo ? 'Apuntar un premio' : 'Cambiar ' + texto(nomPremio(x))) + '</h2>' + (nuevo ? '' : '<p class="u-nota">' + texto(dondePremio(x)) + '</p>') +
          '<div class="u-campos">' +
          campoF('Nombre', '<input id="lg-pr-n" list="lg-pr-nombres" autocomplete="off" value="' + texto(x.NOMBRE || '') + '" placeholder="Campeonas"><datalist id="lg-pr-nombres">' +
            ['Campeonas', 'Finalistas', 'Terceras', 'Máxima goleadora', 'MVP', 'Mejor portera'].map(function (n) { return '<option value="' + n + '">'; }).join('') + '</datalist>', 'u-ancho') +
          '<div class="u-campo u-ancho"><span class="u-etiqueta">Para</span><div class="lg-fila-chips" role="group" aria-label="Para">' +
            [['Equipo', 'Un equipo'], ['Jugadora', 'Una jugadora']].map(function (o) { return '<button type="button" data-para="' + o[0] + '" aria-pressed="' + (para === o[0]) + '"' + (!nuevo && x.GANADORA ? ' disabled' : '') + '>' + o[1] + '</button>'; }).join('') + '</div></div>' +
          campoF('Lo gana', '<select id="lg-pr-p">' + opciones(opPuesto(), isFinite(num(x.PUESTO)) ? String(num(x.PUESTO)) : '') + '</select><small class="u-ayuda">Con un puesto, se propone la ganadora al jugarse la final (o al acabar la liga).</small>', 'u-ancho') +
          campoF('Qué se da', '<input id="lg-pr-q" autocomplete="off" value="' + texto(x.QUE || '') + '" placeholder="Llaveros y cena">', 'u-ancho') +
          campoF('Coste' + (nuevo ? ' de cada uno' : ''), '<input id="lg-pr-c" inputmode="decimal" autocomplete="off" value="' + texto(x.COSTE == null || x.COSTE === '' ? '' : String(num(x.COSTE)).replace('.', ',')) + '" placeholder="0,00"><small class="u-ayuda">En euros y sin IVA, como el presupuesto de Economía. Si aún no se sabe, déjalo vacío.</small>') +
          '</div><div id="lg-pr-donde">' + htmlDonde() + '</div>' +
          botones('<button type="button" class="u-btn u-btn-accion" id="lg-pr-ok">' + pie() + '</button><button type="button" class="u-btn u-btn-texto" id="lg-pr-vol">' + (nuevo ? 'Cancelar' : 'Volver') + '</button>');
        ventana(html, function () {
          var ok = vent.querySelector('#lg-pr-ok');
          var repintar = function () { vent.querySelector('#lg-pr-donde').innerHTML = htmlDonde(); ok.textContent = pie(); };
          var ponPara = function (v) {
            para = v;
            [].forEach.call(vent.querySelectorAll('[data-para]'), function (y) { y.setAttribute('aria-pressed', String(y.getAttribute('data-para') === v)); });
            var s = vent.querySelector('#lg-pr-p'), antes = s.value, d = nuevo && !tocado ? premioPorNombre(val('lg-pr-n')) : null;
            s.innerHTML = opciones(opPuesto(), d && d.para === v ? String(d.puesto) : v === 'Jugadora' ? (antes === '1' || antes === '' ? antes : '1') : antes);
            if (v === 'Jugadora') Object.keys(marcas).forEach(function (k) { if (!/\|(\*|)$/.test(k)) delete marcas[k]; });
            repintar();
          };
          vent.oninput = function (e) {
            if (e.target.id === 'lg-pr-c') ok.textContent = pie();
            if (e.target.id === 'lg-pr-n' && nuevo && !tocado) {
              var d = premioPorNombre(e.target.value);
              if (d) { if (d.para !== para) ponPara(d.para); vent.querySelector('#lg-pr-p').value = String(d.puesto); }
            }
          };
          vent.onchange = function (e) { if (e.target.id === 'lg-pr-p') tocado = true; };
          vent.onclick = function (e) {
            if (e.target.closest('#lg-pr-vol')) { if (volver) volver(); else cerrar(true); return; }
            var b = e.target.closest('[data-para]'); if (b && !b.disabled) { ponPara(b.getAttribute('data-para')); return; }
            b = e.target.closest('[data-marca]'); if (b) { var k = b.getAttribute('data-marca'); marcas[k] = !marcas[k]; b.setAttribute('aria-pressed', String(!!marcas[k])); ok.textContent = pie(); verError([]); return; }
            b = e.target.closest('[data-todas]');
            if (b) {
              var f = b.getAttribute('data-todas'), ks = lis.filter(function (y) { return f ? !copa(y.liga.ID) && fasesDe(y.liga).indexOf(f) >= 0 : true; }).map(function (y) { return y.liga.ID + '|' + f; });
              var todo = ks.every(function (k) { return marcas[k]; });
              ks.forEach(function (k) { marcas[k] = !todo; });
              repintar(); verError([]); return;
            }
            if (!e.target.closest('#lg-pr-ok')) return;
            var c = String(val('lg-pr-c')).replace(/\s|€/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.');
            var datos = { nombre: val('lg-pr-n'), para: para, puesto: val('lg-pr-p'), que: val('lg-pr-q'), coste: c };
            var mal = [];
            if (!datos.nombre) mal.push('Ponle nombre al premio.');
            if (c && !(isFinite(Number(c)) && Number(c) >= 0)) mal.push('El coste es un importe en euros (120 o 120,50).');
            if (nuevo && !cuantos()) mal.push('Marca al menos una liga, una fase o toda la competición.');
            if (mal.length) { verError(mal); return; }
            if (nuevo) enviarPremio(ok, 'ligas_premios_apuntar', { x: Object.assign(datos, { destinos: destinosPremio(marcas, M.ix.liga, para) }) },
              function (r) { var n = r && r.premios; return n > 1 ? 'Apuntados ' + n + ' premios.' : 'Premio apuntado.'; }, function () { cerrar(true); });
            else enviarPremio(ok, 'ligas_premio_cambiar', { premio: x.ID, x: datos }, 'Premio cambiado.', function () { fichaPremio(x.ID); });
          };
        });
      }

      /* ---------- T0820 · la Kopa: Grupos y Cuadro ---------- */

      function cabKopa() {
        var k = M.kopa, l = M.actual.liga;
        var n = M.eq.filter(function (e) { return k.ids.indexOf(String(e.ID_LIGA)) >= 0 && e.ESTADO !== 'Baja'; }).length;
        return htmlCab([k.cat ? ['Nivel', texto(k.cat)] : null, k.sc ? null : ['Grupos', String(k.grupos.length)], ['Equipos', String(n)],
          l.ID_GESTOR && !publica ? ['Gestor', texto(persona(l.ID_GESTOR))] : null]);
      }
      function resumenKopa(g) {
        var f = M.kopa.f;
        var pasan = f.pasan === 1 ? 'las primeras' : 'las ' + f.pasan + ' primeras';
        var mej = f.mejores ? ' y ' + (f.mejores === 1 ? 'la mejor ' + ORD_KOPA[f.pasan] : 'las ' + f.mejores + ' mejores ' + ORD_KOPA[f.pasan] + 's') : '';
        return 'Pasan ' + pasan + ' de cada grupo' + mej + ' y juegan en su día hasta semifinales; semifinales y final, todos juntos.' + (f.consolacion ? ' Las demás juegan la consolación en su día.' : '');
      }
      /** Grupos: la clasificación de cada grupo y la conjunta, que dice quién pasa (si los grupos acabaran hoy, mientras se juegan). */
      function htmlGruposKopa() {
        var k = M.kopa, h = cabKopa();
        if (!k.grupos.length) return h + '<p class="u-vacio">Todavía no hay grupos.</p>';
        return h + k.dias.map(function (d) { return htmlDiaKopa(d); }).join('');
      }
      /** Un día de la Kopa en Grupos: sus grupos y su clasificación conjunta (de ahí salen sus cruces). */
      function htmlDiaKopa(dia) {
        var k = M.kopa, gs = k.grupos.filter(function (l) { return l.DIA_SEMANA === dia; }), h = k.dias.length > 1 ? '<h2 class="lg-k-dia">' + texto(dia) + '</h2>' : '';
        h += '<div class="lg-k-grupos">' + gs.map(function (l) { return '<section><h2 class="n-grupo">' + texto(l.NOMBRE) + '</h2>' + htmlClasificacion(l, true) + '</section>'; }).join('') + '</div>';
        var ids = gs.map(function (l) { return String(l.ID); }), s = k.hoyEn[dia].s, z = k.hoyEn[dia].z, conj = M.conj.filter(function (x) { return ids.indexOf(String(x.ID_LIGA)) >= 0; })
          .filter(function (x) { return buscado(equipo(x.ID_INSCRIPCION_EQUIPO)); }).sort(function (a, b) { return num(a.ORDEN) - num(b.ORDEN); });
        var dec = function (v) { var x = num(v); return isFinite(x) ? (Math.round(x * 100) / 100).toFixed(2).replace('.', ',').replace(/,00$/, '') : '–'; };
        var nomG = {}; gs.forEach(function (l) { nomG[l.ID] = String(l.NOMBRE || '').replace(/^Grupo /, ''); });
        var empates = conj.some(function (x) { return siEs(x.EMPATE); });
        return h + '<h2 class="n-grupo">' + texto('Clasificación conjunta' + (k.dias.length > 1 ? ' del ' + dia.toLowerCase() : '')) + '</h2><p class="u-nota">' + texto(resumenKopa(gs.length) + (k.acabados[dia] ? '' : ' Así quedaría si los grupos acabaran hoy.')) + '</p>' +
          '<div class="u-tabla-caja"><table class="u-tabla lg-clas lg-k-conj"><thead><tr><th class="num">#</th><th>Equipo</th><th class="num" title="Puesto en su grupo">En su grupo</th><th class="num" title="Jugados">PJ</th>' +
          '<th class="num" title="Puntos por partido">Pts/PJ</th><th class="num u-solo-ancho" title="Diferencia de goles por partido">DG/PJ</th><th class="num u-solo-ancho" title="Goles a favor por partido">GF/PJ</th><th></th></tr></thead><tbody>' +
          conj.map(function (x) {
            var id = String(x.ID_INSCRIPCION_EQUIPO), baja = siEs(x.BAJA), pasa = s.indexOf(id) >= 0, cons = z.indexOf(id) >= 0 && k.f.consolacion;
            return '<tr' + (pasa ? ' class="lg-k-pasa"' : '') + '><td class="num">' + (baja ? '–' : num(x.ORDEN)) + '</td><td class="u-tabla-t"><button type="button" class="lg-eqf" data-eqf="' + texto(id) + '"><span class="lg-eqt">' + punto(id) + '<span>' + texto(equipo(id)) + deQuien(id) + '</span></span></button>' +
              (siEs(x.EMPATE) ? ' <span class="u-chip" title="Empatada en todo con otra: decide el sorteo">Sorteo</span>' : '') + '</td>' +
              '<td class="num">' + (baja ? 'Baja' : num(x.PUESTO) + '.º ' + texto(nomG[x.ID_LIGA] || '')) + '</td><td class="num">' + num(x.PJ) + '</td><td class="num"><b>' + dec(x.PTS_PARTIDO) + '</b></td>' +
              '<td class="num u-solo-ancho">' + dec(x.DG_PARTIDO) + '</td><td class="num u-solo-ancho">' + dec(x.GF_PARTIDO) + '</td>' +
              '<td>' + (baja ? '' : pasa ? '<span class="lg-k-tag lg-k-si">Pasa</span>' : cons ? '<span class="lg-k-tag">Consolación</span>' : '') + '</td></tr>';
          }).join('') + '</tbody></table></div>' +
          '<p class="u-nota">Primero cuenta el puesto en el grupo; a igual puesto, los puntos, la diferencia y los goles a favor por partido jugado (así un grupo de 3 y uno de 4 se comparan igual).' +
          (empates ? ' «Sorteo»: empatadas en todo; las ordena un sorteo hecho una vez.' : '') + '</p>';
      }
      /** Cuadro: cada ronda con su día; los cruces se rellenan solos con cada acta y lo que aún no se sabe va con borde discontinuo. */
      function htmlCuadro() {
        var k = M.kopa, ps = partidosLiga(M.actual.liga.ID).filter(function (p) { return p.CRUCE; });
        if (!ps.length) return cabKopa() + '<p class="u-vacio">El cuadro sale al guardar el calendario de la competición (Temporada).</p>';
        // Un empate sin penaltis en una Kopa que lo decide por la mejor clasificada: pasa la que va antes en las cabezas.
        var ganaK = function (p) {
          var w = ganaLado(p);
          if (w || !conMarcador(p) || num(p.GOLES_LOCAL) !== num(p.GOLES_VISITANTE) || k.f.empate === 'Penaltis' || isFinite(num(p.PENALTIS_LOCAL))) return w;
          var pos = function (id) { var r = 999; k.dias.forEach(function (d) { var x = k.hoyEn[d].s.indexOf(String(id)); if (x < 0 && k.hoyEn[d].z.indexOf(String(id)) >= 0) x = 100 + k.hoyEn[d].z.indexOf(String(id)); if (x >= 0) r = Math.min(r, x); }); return r; };
          var a = pos(p.ID_INSCRIPCION_LOCAL), b = pos(p.ID_INSCRIPCION_VISITANTE);
          return a <= b ? 'l' : 'v';
        };
        var linea = function (p, lado) {
          var id = lado === 'l' ? p.ID_INSCRIPCION_LOCAL : p.ID_INSCRIPCION_VISITANTE, g = lado === 'l' ? p.GOLES_LOCAL : p.GOLES_VISITANTE, gana = ganaK(p) === lado;
          var hk = !id ? kopaHoy(lado === 'l' ? p.ORIGEN_LOCAL : p.ORIGEN_VISITANTE) : '';
          return '<span class="lg-cu-l' + (id ? '' : ' lg-cu-fut') + (gana ? ' lg-gana' : '') + '"><span>' + (id ? punto(id) + texto(equipo(id)) : texto(ladoKopa(p, lado)) + (hk ? ' <small>(hoy, ' + texto(equipo(hk)) + ')</small>' : '')) + '</span>' +
            '<b class="u-cifra">' + (conMarcador(p) ? num(g) : '') + '</b></span>';
        };
        // La campeona (y la de la consolación de cada día), arriba, en cuanto se juega su final.
        var campeonas = ps.filter(function (p) { return p.RONDA === 'Final' && conMarcador(p) && ganaK(p); }).sort(function (a, b) { return (a.FASE === 'Consolación') - (b.FASE === 'Consolación') || orden(String(a.CRUCE), String(b.CRUCE)); })
          .map(function (p) {
            var id = ganaK(p) === 'l' ? p.ID_INSCRIPCION_LOCAL : p.ID_INSCRIPCION_VISITANTE, dia = diaDe(p.CRUCE);
            return '<p class="lg-k-campeona"><span>' + texto(p.FASE === 'Consolación' ? 'Gana la consolación' + (dia ? ' del ' + dia.toLowerCase() : '') : 'Campeona' + (k.cat ? ' ' + k.cat : '')) + ': <b>' + texto(equipo(id)) + '</b>' + deQuien(id) + '</span></p>';
          }).join('');
        return cabKopa() + campeonas + rondasCuadro(ps).map(function (f) {
          return (k.sc ? '' : '<h2 class="n-grupo">' + texto(f.fase === 'Consolación' ? (f.dia ? f.dia + ', consolación' : 'Consolación') : f.dia ? f.dia + ': hasta semifinales' : 'Fase final') + '</h2>') + '<div class="lg-cu">' + f.rondas.map(function (r) {
            var p0 = r.ps.slice().sort(function (a, b) { return orden(cuando(a), cuando(b)); })[0];
            return '<section class="lg-cu-r"><h3 class="lg-sub">' + texto((r.ronda === 'Semifinal' ? 'Semifinales' : r.ronda) + (k.sc && r.ps.length > 1 ? '' : ': ' + fechaDia(p0.FECHA).toLowerCase() + (r.ps.length === 1 ? ', ' + String(p0.HORA || '').slice(0, 5) : ''))) + '</h3>' +
              r.ps.map(function (p) {
                var pen = conMarcador(p) && isFinite(num(p.PENALTIS_LOCAL)) && isFinite(num(p.PENALTIS_VISITANTE)) ? num(p.PENALTIS_LOCAL) + '–' + num(p.PENALTIS_VISITANTE) : '';
                var w = ganaK(p), quien = w ? equipo(w === 'l' ? p.ID_INSCRIPCION_LOCAL : p.ID_INSCRIPCION_VISITANTE) : '';
                var mejor = !pen && w && !ganaLado(p) ? (p.RONDA === 'Final' ? 'Empate: gana ' : 'Empate: pasa ') + quien + ', la mejor clasificada' : '';
                return '<button type="button" class="lg-cu-p" data-p="' + texto(p.ID) + '" aria-label="' + texto(nombreCruce(p.CRUCE) + ': ' + titulo(p)) + '">' + linea(p, 'l') + linea(p, 'v') +
                  (p.ESTADO === 'Libre' ? '<small class="lg-cu-pen">Pasa sin jugar</small>' : mejor ? '<small class="lg-cu-pen">' + texto(mejor) + '</small>' : pen ? '<small class="lg-cu-pen">' + texto('Penaltis ' + pen + (quien ? (p.RONDA === 'Final' ? ': gana ' : ': pasa ') + quien : '')) + '</small>' : '') +
                  // T0312 · Una ronda de la Supercopa puede ir en varios días: cada partido dice el suyo.
                  (k.sc && r.ps.length > 1 && p.FECHA ? '<small class="lg-cu-pen">' + texto(fechaDia(p.FECHA) + ', ' + String(p.HORA || '').slice(0, 5)) + '</small>' : '') + '</button>';
              }).join('') + '</section>';
          }).join('') + '</div>';
        }).join('') + '<p class="u-nota">Se rellena solo con cada acta. ' + texto(k.f.empate === 'Penaltis' ? 'Un empate pide los penaltis en el acta.' : 'Un empate lo gana la mejor clasificada.') + '</p>';
      }

      /* ---------- Goleadoras ---------- */

      /** De dónde: la liga, toda la temporada o el histórico (todas las ligas). */
      function ambito() {
        var a = ['temporada', 'historico'].indexOf(S.golAmbito) >= 0 ? S.golAmbito : 'liga';
        return { a: a, ligas: a === 'historico' ? M.ligas.map(function (l) { return String(l.ID); }) : a === 'temporada' ? [].concat.apply([], M.lis.map(function (x) { return idsEntrada(x.liga.ID); })) : idsEntrada(M.actual.liga.ID) };
      }
      function nomJug(ij) { var j = M.jug[ij]; return j ? j.NOMBRE : ''; }
      /** T0849 · El nombre o, mientras llega, su barrita (no «Cargando…» en cada fila). */
      function nomJugHtml(ij) { var j = M.jug[ij]; return j ? texto(j.NOMBRE) : ESQ_NOMBRE; }
      function htmlGoleadoras() {
        var A = ambito(), op = [['liga', M.kopa ? nomComp(M.kopa.comp) : nomLiga(M.actual.liga)], ['temporada', 'Toda la temporada'], ['historico', 'Histórico']];
        return '<div class="lg-fila-chips lg-chips-liga" role="group" aria-label="De dónde">' + op.map(function (o) {
            return '<button type="button" data-golamb="' + o[0] + '" aria-pressed="' + (A.a === o[0]) + '">' + texto(o[1]) + '</button>';
          }).join('') + '</div><div id="lg-gol-res">' + htmlGolRes() + '</div>' +
          '<p class="u-nota">Cuentan los goles apuntados en las actas. Los que no marca nadie del equipo (en propia) y los de puntualidad no son de ninguna jugadora. Toca una jugadora para ver sus temporadas.</p>';
      }
      function htmlGolRes() {
        var A = ambito(), rk = goleadoras(M.goleadoras, A.ligas), R = resumenGoles(T.filas('LIGAS_RESUMEN'), A.ligas);
        var puesto = function (n) { return 1 + rk.filter(function (x) { return x.goles > n; }).length; };
        var conColor = function (eqs) { for (var i = eqs.length - 1; i >= 0; i--) if (color(eqs[i]).HEX) return eqs[i]; return eqs[eqs.length - 1]; };
        var vistas = rk.filter(function (x) { return buscado(nomJug(x.ijs[0]) + ' ' + x.equipos.map(equipo).join(' ')); });
        var h = '<div class="lg-stats"><div><b class="u-cifra">' + R.goles + '</b><span>' + (R.goles === 1 ? 'gol' : 'goles') + '</span></div><div><b class="u-cifra">' + R.jugados + '</b><span>' + (R.jugados === 1 ? 'partido jugado' : 'partidos jugados') + '</span></div>' +
          '<div><b class="u-cifra">' + String(R.media).replace('.', ',') + '</b><span>goles por partido</span></div>' +
          '<div><b>' + (rk[0] ? nomJugHtml(rk[0].ijs[0]) : '—') + '</b><span>' + (rk[0] ? 'máxima goleadora, con ' + rk[0].goles + (rk[0].goles === 1 ? ' gol' : ' goles') : 'máxima goleadora') + '</span></div></div>';
        if (!rk.length) return h + '<p class="u-vacio">Todavía no hay goles apuntados en las actas.</p>';
        if (!vistas.length) return h + '<p class="u-vacio">Ninguna jugadora ni equipo con «' + texto(F.busca) + '».</p>';
        return h + '<ol class="lg-ranking">' + vistas.slice(0, 100).map(function (x) {
          var j = M.jug[x.ijs[0]];
          return '<li><span class="lg-pos u-cifra">' + puesto(x.goles) + '</span><button type="button" class="lg-jug" data-jug="' + texto(x.jugadora) + '"><span class="lg-eqt">' + punto(conColor(x.equipos)) + '<span><b>' +
            (A.a === 'liga' && j && j.DORSAL ? '<span class="lg-dorsal u-cifra">' + texto(j.DORSAL) + '</span> ' : '') + nomJugHtml(x.ijs[0]) + '</b>' +
            '<small>' + texto(x.equipos.map(equipo).filter(function (n, i, l) { return l.indexOf(n) === i; }).join(', ')) + '</small></span></span></button>' +
            '<span class="lg-n"><span class="u-cifra">' + x.goles + '</span><small>' + (x.goles === 1 ? 'gol' : 'goles') + '</small></span></li>';
        }).join('') + '</ol>' + (vistas.length > 100 ? '<p class="u-nota">Y ' + (vistas.length - 100) + ' más: búscalas por su nombre.</p>' : '');
      }
      /** Los nombres de las que han marcado en el ámbito, de 500 en 500; después se vuelve a pintar el resultado. */
      function cargarGoleadoras() {
        var ijs = [];
        goleadoras(M.goleadoras, ambito().ligas).forEach(function (x) { if (!M.jug[x.ijs[0]]) ijs.push(x.ijs[0]); });
        if (!ijs.length) return;
        var trozos = [];
        for (var i = 0; i < ijs.length; i += 500) trozos.push(ijs.slice(i, i + 500));
        Promise.all(trozos.map(function (t) { return cargarJugadoras('ID', t); })).then(function () {
          var r = cont.querySelector('#lg-gol-res');
          if (r && ctx.abierta() && S.tab === 'GOLEADORAS') r.innerHTML = htmlGolRes();
        }, nada);
      }

      /* ---------- ventanas ---------- */

      var antesDeCerrar = null, abierta = ''; // abierta: la ficha que se ve ('P:' partido, 'E:' equipo), para volver a pintarla
      function ventana(html, alAbrir) {
        abierta = '';
        vent.innerHTML = html;
        vent.onclick = vent.oninput = vent.onchange = null;
        velo.classList.add('abierto');
        if (alAbrir) alAbrir();
        var b = vent.querySelector('h2'); if (b) { b.setAttribute('tabindex', '-1'); b.focus(); }
      }
      function cerrar(forzar) {
        if (!forzar && antesDeCerrar && !antesDeCerrar()) return;
        var estaba = velo.classList.contains('abierto');
        antesDeCerrar = null; abierta = '';
        velo.classList.remove('abierto'); vent.innerHTML = ''; vent.onclick = vent.oninput = vent.onchange = null;
        if (estaba && ctx.abierta()) pintar();
      }
      function campoF(et, html, extra) { return '<label class="u-campo' + (extra ? ' ' + extra : '') + '"><span class="u-etiqueta">' + et + '</span>' + html + '</label>'; }
      function val(id) { var e = vent.querySelector('#' + id); return e ? String(e.value).trim() : ''; }
      function verError(mal) { var e = vent.querySelector('.u-error'); e.textContent = mal.join(' '); e.hidden = !mal.length; }
      /** T1009 · Lo que no tiene vuelta atrás, en la ventana común del núcleo (UN.confirmar), en vez de dos toques al mismo
       *  botón: «Cancelar» a la izquierda y la acción en el color de error. luego(), al confirmar (lo de antes, tal cual). */
      function confirmar(titulo, sub, accion, luego) { UN.confirmar({ titulo: titulo, texto: sub, accion: accion, hecho: luego }); }
      function botones(h) { return '<p class="u-error" role="alert" hidden></p><div class="n-botones">' + h + '</div>'; }

      /* ---------- ficha de un partido ---------- */

      /** Un equipo en el marcador de la ficha: su color, su nombre y quién marcó sus goles. */
      function ladoMarcador(p, eq, rival, que) {
        var gs = golesEquipo(golesDe(p.ID), eq), c = color(eq);
        return '<div class="lg-mlado"' + (c.HEX ? ' style="--c:' + texto(c.HEX) + '"' : '') + '><span class="lg-mcolor' + (c.HEX ? '' : ' lg-color-no') + '" aria-hidden="true"></span>' +
          '<button type="button" class="lg-eqf" data-eqf="' + texto(eq) + '">' + texto(equipo(eq)) + '</button><small>' + texto(que + (c.NOMBRE ? ', de ' + c.NOMBRE.toLowerCase() : '')) + '</small>' +
          (gs.length ? '<ul class="lg-mgoles">' + gs.map(function (g) {
            var j = M.jug[g.jugadora];
            return '<li' + (g.tipo !== 'jugadora' ? ' class="lg-gol-otro"' : '') + '>' + (g.tipo === 'jugadora' ? '<span class="lg-dorsal u-cifra">' + texto(j ? j.DORSAL : '') + '</span><span>' + (j ? texto(j.NOMBRE) : ESQ_NOMBRE) + '</span>'
              : g.tipo === 'puntualidad' ? '<span class="lg-dorsal">P</span><span>Puntualidad (llegó tarde ' + texto(equipo(rival)) + ')</span>' : '<span class="lg-dorsal">–</span><span>En propia</span>') +
              (g.goles > 1 ? '<span class="lg-veces u-cifra">×' + g.goles + '</span>' : '') + '</li>';
          }).join('') + '</ul>' : '') + '</div>';
      }
      function ficha(id) {
        var p = elPartido(id);
        if (!p) return;
        var d = det(p), c = M.ix.cam[p.ID_CAMPO], ins = c && M.ix.ins[c.ID_INSTALACION], ges = M.ix.staff[p.ID_GESTOR], tel = ges && wa(ges.TELEFONO);
        var L = p.ID_INSCRIPCION_LOCAL, V = p.ID_INSCRIPCION_VISITANTE, gs = golesDe(p.ID), av = avisoPartido(p);
        var fila = function (dt, dd) { return dd ? '<dt>' + dt + '</dt><dd>' + dd + '</dd>' : ''; };
        var html = '<h2 id="lg-vt">' + texto(titulo(p)) + '</h2><p class="u-nota">' + texto(dondeJuega(p)) + '</p>' +
          (L && V ? '<div class="lg-marcador">' + ladoMarcador(p, L, V, 'Local') + '<div class="lg-mcentro">' +
            (conMarcador(p) ? '<b class="u-cifra' + (p.ESTADO === 'Anulado' ? ' lg-mcentro-an' : '') + '">' + num(p.GOLES_LOCAL) + '<span>–</span>' + num(p.GOLES_VISITANTE) + '</b>' : '<b class="lg-mhora u-cifra">' + texto(p.HORA || '--:--') + '</b>') +
            chipEstado(p) + '</div>' + ladoMarcador(p, V, L, 'Visitante') + '</div>' : '') +
          (av ? '<p class="lg-pav lg-pav-ficha ' + av.clase + '">' + texto(av.texto) + '</p>' : '') +
          avisoMultas(p).map(function (t) { return '<p class="lg-pav lg-pav-ficha lg-av-no" role="alert">' + texto(t) + '</p>'; }).join('') +
          (p.ESTADO === 'Jugado' && !gs.length ? '<p class="u-nota">El acta no dice quién marcó.</p>' : '') +
          '<div id="lg-piden" class="lg-piden"></div><dl class="lg-datos">' + fila('Cuándo', texto(p.FECHA ? mayus(fechaLarga(p.FECHA)) + (p.HORA ? ' a las ' + p.HORA : '') : 'Sin fecha')) +
          fila('Campo', texto(campoLargo(p.ID_CAMPO)) + (ins && ins.UBICACION_URL ? ' <a href="' + texto(ins.UBICACION_URL) + '" target="_blank" rel="noopener">Cómo llegar</a>' : '')) +
          (publica || p._publico ? '' : fila('Árbitro', texto(p.ID_ARBITRO ? persona(p.ID_ARBITRO) : 'Sin asignar') + (p.ID_ARBITRO_REAL ? ' (arbitró ' + texto(persona(p.ID_ARBITRO_REAL)) + ')' : ''))) +
          (publica ? '' : fila('Gestor', p.ID_GESTOR ? texto(persona(p.ID_GESTOR)) + (tel ? ' <a href="' + texto(tel) + '" target="_blank" rel="noopener">WhatsApp</a>' : '') : '')) +
          fila('Motivo', texto(p.MOTIVO)) + fila('Pidió aplazarlo', texto(p.APLAZADO_POR ? equipo(p.APLAZADO_POR) + (p.AVISO_APLAZAMIENTO ? ', avisó el ' + fecha(p.AVISO_APLAZAMIENTO) : '') : '')) +
          fila('Notas', texto(p.NOTAS)) + '</dl><div id="lg-van" class="lg-van"></div>';
        var sp = sancionesDe(M.san, { partido: p.ID });
        if (d.SIN_SANCION && d.GESTIONA) html += '<div class="lg-pend-rec"><span><b>' + texto(equipo(p.ANULADO_POR) + ' no se presentó y aún no tiene su sanción') + '</b><small>Se apunta con la multa de la normativa.</small></span>' +
          '<button type="button" class="u-btn" data-san-nueva>Apuntar su sanción</button></div>';
        if (sp.length) html += '<h3 class="lg-sub">' + (sp.length === 1 ? 'Sanción' : 'Sanciones') + '</h3>' + htmlSanciones(sp, 'partido');
        var ops = puede(p), sc = supercopaDe(p.ID_LIGA); // T0312 · sus horas se cambian en Temporada (no tiene campos reservados)
        if (!ops.length && p.ESTADO === 'Programado' && p.FECHA > hoy() && (p.ID_ARBITRO_REAL || p.ID_ARBITRO) === staff.yo && staff.yo)
          html += '<p class="u-nota">El día del partido ' + (mira ? 'podrá' : 'podrás') + ' cerrar el acta o decir si un equipo no se presentó o si se suspendió.</p>';
        var pa = pendienteDe(p.ID);
        if (pa) html += '<div class="lg-pend-rec"><span><b>' + texto('Falta avisar a ' + (pa.por_avisar.length === 1 ? equipo(pa.por_avisar[0]) : pa.por_avisar.length + ' capitanas')) + '</b>' +
          '<small>Del cambio de hora de este partido.</small></span><button type="button" class="u-btn" data-avisar="' + texto(pa.aviso) + '">Avisar</button></div>';
        html += '<div class="n-botones">' + (ops.length && !p._pendiente ? '<button type="button" class="u-btn u-btn-accion" data-estado>Acta y estado</button>' : '') +
          (d.MOVER && !sc && L && V && p.HORA ? '<button type="button" class="u-btn" data-nopueden>No pueden a esta hora</button>' : '') +
          (d.MOVER && !sc ? '<button type="button" class="u-btn" data-mover>Mover dentro del día</button>' : '') +
          (sc && conSemana && !mira && (d.MOVER || d.RECUPERAR) ? '<a class="u-btn" data-sx="TEMPORADA" href="?s=temporada&amp;temporada=' + encodeURIComponent(sc.ID_TEMPORADA) + '&amp;comp=' + encodeURIComponent(sc.ID) + '&amp;paso=sc-cruces">' + (d.RECUPERAR ? 'Ponerle otro día' : 'Cambiar el día o la hora') + '</a>' : '') +
          (d.RECUPERAR && !sc ? '<button type="button" class="u-btn" data-recuperar>Recuperar en un hueco libre</button>' : '') +
          (gestionaLiga(p.ID_LIGA) && paraGrupo(p) ? '<button type="button" class="u-btn" data-aplazado>Mensaje para el grupo</button>' : '') +
          (d.GESTIONA && (L || V) ? '<button type="button" class="u-btn u-btn-texto" data-san-nueva>Apuntar una sanción</button>' : '') +
          '<button type="button" class="u-btn u-btn-texto" data-cerrar>Cerrar</button></div>';
        ventana(html, function () {
          abierta = 'P:' + p.ID;
          var volver = function () { ficha(p.ID); };
          verEquipos(p);
          vent.onclick = function (e) {
            if (e.target.closest('[data-pide-acta]')) { formActa(T.fila('PARTIDOS', p.ID) || p); return; }
            var pd = e.target.closest('[data-pide-dia], [data-pide-no]'); if (pd) { atenderPeticion(p, pd); return; }
            if (e.target.closest('[data-estado]')) { formEstado(T.fila('PARTIDOS', p.ID) || p); return; }
            if (e.target.closest('[data-mover]')) { formMover(p); return; }
            if (e.target.closest('[data-nopueden]')) { formNoPueden(p); return; }
            var av = e.target.closest('[data-avisar]'); if (av) { avisarPendiente(av.getAttribute('data-avisar')); return; }
            if (e.target.closest('[data-aplazado]')) { grupoAplazado(p); return; }
            if (e.target.closest('[data-recuperar]')) { formRecuperar(p.ID_LIGA, [p.ID]); return; }
            if (e.target.closest('[data-san-nueva]')) { formSancion(null, { partido: p.ID }, volver); return; }
            clicFicha(e, volver);
          };
          var eqs = gs.filter(function (g) { return g.ID_INSCRIPCION_JUGADORA && !M.jug[g.ID_INSCRIPCION_JUGADORA]; }).map(function (g) { return g.ID_INSCRIPCION_EQUIPO; });
          if (eqs.length) cargarJugadoras('ID_INSCRIPCION_EQUIPO', eqs).then(function () { if (abierta === 'P:' + p.ID) ficha(p.ID); }, nada);
        });
      }
      /* ---------- T1254 · quién va y lo que piden las capitanas ---------- */

      var deEquipos = {}; // { partido: lo último de ligas_partido_equipos }
      /** Quién va de los dos equipos y lo que han pedido, al abrir la ficha: a quien lo arbitra, lo gestiona o es socio. Lo ya leído, al momento. */
      function verEquipos(p) {
        if (publica || p._publico || !p.ID_INSCRIPCION_LOCAL || !(det(p).GESTIONA || interno || (staff.yo && (p.ID_ARBITRO_REAL || p.ID_ARBITRO) === staff.yo))) return;
        var van = vent.querySelector('#lg-van');
        if (deEquipos[p.ID]) pintarEquipos(p);
        else if (van && p.ESTADO === 'Programado') van.innerHTML = '<h3 class="lg-sub">Quién va</h3>' + esqueletoLista(2, 'Mirando quién va…');
        ctx.llamar('ligas_partido_equipos', [{ partido: p.ID }]).then(function (r) { deEquipos[p.ID] = r; if (abierta === 'P:' + p.ID) pintarEquipos(p); },
          function (e) { if (abierta === 'P:' + p.ID && !deEquipos[p.ID] && van) van.innerHTML = p.ESTADO === 'Programado' ? '<p class="u-nota">' + texto('No se ha podido mirar quién va. ' + limpio(e)) + '</p>' : ''; });
      }
      function pintarEquipos(p) {
        var r = deEquipos[p.ID] || {}, van = vent.querySelector('#lg-van'), piden = vent.querySelector('#lg-piden');
        if (!van || !piden) return;
        var abiertos = [].map.call(van.querySelectorAll('details[open]'), function (d) { return d.getAttribute('data-va'); });
        van.innerHTML = (r.equipos || []).length ? '<h3 class="lg-sub">Quién va</h3>' + r.equipos.map(function (e) { return htmlVan(e, equipo(e.equipo), color(e.equipo).HEX, abiertos.indexOf(e.equipo) >= 0); }).join('') : '';
        piden.innerHTML = (r.peticiones || []).map(function (x) { return htmlPide(x, equipo(x.equipo)); }).join('');
      }
      /** «Buscar otro día» abre el aplazamiento ya relleno; «Dejarla como está» y «Contestar», la respuesta para la capitana. */
      function atenderPeticion(p, b) {
        var id = b.getAttribute('data-pide-dia') || b.getAttribute('data-pide-no');
        var x = ((deEquipos[p.ID] || {}).peticiones || []).filter(function (y) { return String(y.id) === id; })[0];
        if (!x) return;
        if (b.hasAttribute('data-pide-dia')) { formEstado(T.fila('PARTIDOS', p.ID) || p, x); return; }
        var acta = x.que !== 'aplazar';
        ventana('<h2 id="lg-vt">' + (acta ? 'Dejar el acta como está' : 'Contestar a ' + texto(equipo(x.equipo))) + '</h2><p class="u-nota">' + texto(titulo(p)) + (acta ? '' : '. El partido se queda como está.') + '</p>' +
          (x.texto ? '<blockquote class="lg-cita">«' + texto(x.texto) + '»</blockquote>' : '') +
          '<div class="u-campos">' + campoF(acta ? 'Por qué' : 'Tu respuesta', '<textarea id="lg-respuesta" rows="3" maxlength="300"></textarea>', 'u-ancho') + '</div><p class="u-nota">Lo ve todo su equipo, en la página del partido.</p>' +
          botones('<button type="button" class="u-btn u-btn-accion" id="lg-guardar">Enviar la respuesta</button><button type="button" class="u-btn" data-volver-p>Cancelar</button>'), function () {
          var g = vent.querySelector('#lg-guardar');
          vent.onclick = function (e) { if (e.target.closest('[data-volver-p]')) ficha(p.ID); };
          g.onclick = function () {
            var t = val('lg-respuesta').trim();
            verError(t ? [] : ['Escribe qué le contestas a la capitana.']);
            if (!t) return;
            g.disabled = true;
            ctx.llamar('ligas_peticion_contestar', [{ peticion: x.id, respuesta: t }]).then(function (r) {
              deEquipos[p.ID] = r;
              if (!ctx.abierta()) return;
              if (vent.contains(g)) ficha(p.ID);
              ctx.aviso('Contestado. Lo ven en la página del partido.');
            }, function (e) { if (vent.contains(g)) { g.disabled = false; verError([limpio(e)]); } });
          };
        });
      }

      /** Clics comunes en una ficha: un equipo abre la suya, un partido la suya y una sanción, su formulario (y luego vuelve). */
      function clicFicha(e, volver) {
        var b = e.target.closest('[data-san]');
        if (b) { var s = T.fila('SANCIONES', b.getAttribute('data-san')); if (s) formSancion(s, null, volver); return; }
        b = e.target.closest('[data-eqf]'); if (b) { fichaEquipo(b.getAttribute('data-eqf')); return; }
        b = e.target.closest('[data-p]'); if (b) ficha(b.getAttribute('data-p'));
      }

      /* ---------- sanciones ---------- */

      /** ¿Apunta y cambia esta sanción? La de un partido, quien lo gestiona; sin partido, quien lleva la liga del equipo (lo dice la base). */
      function sanciona(s) { return mira ? false : s.ID_PARTIDO ? !!(M.ix.det[s.ID_PARTIDO] || {}).GESTIONA : !!(M.ix.eqd[s.ID_INSCRIPCION_EQUIPO] || {}).GESTIONA; }
      function rivalDe(s) { var p = s.ID_PARTIDO && elPartido(s.ID_PARTIDO); return p ? (String(p.ID_INSCRIPCION_LOCAL) === String(s.ID_INSCRIPCION_EQUIPO) ? p.ID_INSCRIPCION_VISITANTE : p.ID_INSCRIPCION_LOCAL) : ''; }
      /** Una lista de sanciones: en la ficha del partido dice el equipo; en la del equipo, el partido. */
      function htmlSanciones(ss, que) {
        return '<ul class="lg-san">' + ss.map(function (s) {
          var p = s.ID_PARTIDO ? elPartido(s.ID_PARTIDO) : null, din = dineroSancion(s, equipo(rivalDe(s)));
          var de = [que === 'partido' ? equipo(s.ID_INSCRIPCION_EQUIPO) : p ? nomJornada(p) + ': ' + titulo(p) : 'Sin partido', s.FECHA ? 'el ' + fecha(s.FECHA) : ''].filter(String).join(', ');
          var dentro = '<span class="lg-san-tipo">' + texto(s.TIPO || 'Sanción') + '</span><span class="lg-san-txt"><b>' + texto(s.MOTIVO) + '</b><small>' + texto(de) + '</small>' +
            (din ? '<small class="lg-san-din' + (!s.FECHA_PAGO ? ' lg-san-debe' : '') + '">' + texto(din) + '</small>' : '') + '</span>';
          var attr = s._nueva ? '' : sanciona(s) ? ' data-san="' + texto(s.ID) + '"' : que === 'equipo' && p ? ' data-p="' + texto(p.ID) + '"' : '';
          var cl = 'lg-san-i' + (num(s.IMPORTE) > 0 && !s.FECHA_PAGO ? ' lg-san-i-debe' : '');
          return '<li>' + (attr ? '<button type="button" class="' + cl + ' lg-san-b"' + attr + '>' + dentro + '</button>' : '<div class="' + cl + '">' + dentro + '</div>') + '</li>';
        }).join('') + '</ul>';
      }
      /**
       * Apuntar (s = null) o cambiar una sanción, desde un partido (base.partido: se elige uno de sus dos equipos) o desde un
       * equipo (base.equipo: se elige su partido o ninguno). El importe lo pone la base (el de la normativa); lo interno lo
       * cambia. Al cambiarla, debajo, cobrar la multa y pagar al rival o deshacerlo.
       */
      function formSancion(s, base, volver) {
        base = base || {};
        var pFijo = !s && base.partido ? T.fila('PARTIDOS', base.partido) : null;
        var anulo = pFijo && det(pFijo).SIN_SANCION ? pFijo.ANULADO_POR : '';
        var idEq = s ? String(s.ID_INSCRIPCION_EQUIPO || '') : pFijo ? anulo : base.equipo || '', idP = s ? String(s.ID_PARTIDO || '') : pFijo ? pFijo.ID : '';
        var tipo = s ? s.TIPO : anulo ? 'No presentado' : '', motivo = s ? s.MOTIVO : anulo ? pFijo.MOTIVO || '' : '';
        var fechaDe = function (id) { var p = id && T.fila('PARTIDOS', id); return (p && p.FECHA) || hoy(); };
        var suyos = M.par.filter(function (p) { return p.ID_INSCRIPCION_LOCAL === idEq || p.ID_INSCRIPCION_VISITANTE === idEq; }).sort(function (a, b) { return orden(cuando(b), cuando(a)); });
        var nomP = function (p) { return nomJornada(p, true) + ': ' + titulo(p) + (p.FECHA ? ', ' + fecha(p.FECHA) : '') + (p.ESTADO !== 'Jugado' && p.ESTADO !== 'Programado' ? ' (' + String(p.ESTADO).toLowerCase() + ')' : ''); };
        var ini = s ? { IMPORTE: s.IMPORTE, COMPENSACION: s.COMPENSACION, PARA_ARBITRO: s.PARA_ARBITRO } : multaDe(cfg.SANCION_MULTAS, tipo);
        var importe = function (k, fijo) { return '<input type="text" inputmode="decimal" id="lg-s-' + k + '" value="' + texto(ini[k] === '' || ini[k] == null ? '' : String(ini[k]).replace('.', ',')) + '" placeholder="0"' + (fijo ? ' disabled' : '') + '>'; };
        var precio = function (m) {
          var x = num(m.IMPORTE);
          if (!(x > 0)) return 'Este tipo de sanción no lleva multa.';
          var partes = [num(m.COMPENSACION) > 0 ? euros(m.COMPENSACION) + ' para el rival' : '', num(m.PARA_ARBITRO) > 0 ? euros(m.PARA_ARBITRO) + ' para el árbitro' : ''].filter(String);
          return 'Multa: ' + euros(x) + (partes.length ? ' (' + partes.join(' y ') + ')' : '') + ', la de la normativa. Solo un socio la cambia.';
        };
        var html = '<h2 id="lg-vt">' + (s ? 'Cambiar la sanción' : 'Apuntar una sanción') + '</h2>' +
          '<p class="u-nota">' + texto(pFijo ? titulo(pFijo) + ', ' + minus(nomJornada(pFijo)) : equipo(idEq) + ' (' + ligaCompleta((M.ix.eq[idEq] || {}).ID_LIGA) + ')') + '</p><div class="u-campos">' +
          (pFijo ? campoF('Equipo sancionado', '<select id="lg-s-eq">' + opciones([pFijo.ID_INSCRIPCION_LOCAL, pFijo.ID_INSCRIPCION_VISITANTE].filter(Boolean).map(function (x) { return [x, equipo(x)]; }), idEq, 'Elige el equipo') + '</select>')
            : campoF('Partido', '<select id="lg-s-par">' + opciones(suyos.map(function (p) { return [p.ID, nomP(p)]; }), idP, 'Sin partido') + '</select>', 'u-ancho')) +
          campoF('Tipo', '<select id="lg-s-tipo">' + opciones(TIPOS_SANCION.concat(tipo && TIPOS_SANCION.indexOf(tipo) < 0 ? [tipo] : []).map(function (x) { return [x, x]; }), tipo, 'Elige el tipo') + '</select>') +
          campoF('Fecha', '<input type="date" id="lg-s-fecha" value="' + texto(s && s.FECHA ? s.FECHA : fechaDe(idP)) + '">') +
          campoF('Motivo', '<textarea id="lg-s-motivo" rows="2" maxlength="300">' + texto(motivo) + '</textarea>', 'u-ancho') +
          (interno ? campoF('Multa (€)', importe('IMPORTE', s && s.FECHA_PAGO)) + campoF('Para el rival (€)', importe('COMPENSACION', s && s.FECHA_COMPENSACION)) + campoF('Para el árbitro (€)', importe('PARA_ARBITRO', s && s.FECHA_PAGO)) : '') +
          '</div><p class="u-nota" id="lg-s-precio">' + texto(interno ? 'De la multa, lo que se da al equipo rival y lo que gana el árbitro. Por defecto, el de la normativa.' : precio(ini)) + '</p>' +
          (s && !s._nueva ? htmlPagos(s) : '') +
          botones('<button type="button" class="u-btn u-btn-accion" id="lg-guardar">' + (s ? 'Guardar cambios' : 'Apuntar la sanción') + '</button>' +
            (s && !s.FECHA_PAGO && !s.FECHA_COMPENSACION ? '<button type="button" class="u-btn" id="lg-s-quitar">Quitar la sanción</button>' : '') +
            '<button type="button" class="u-btn u-btn-texto" id="lg-s-volver">Volver</button>');
        ventana(html, function () {
          if (s) abierta = 'S:' + s.ID;
          var fechaMano = !!(s && s.FECHA && s.FECHA !== fechaDe(idP));
          vent.oninput = function (e) { if (e.target.id === 'lg-s-fecha') fechaMano = true; };
          vent.onchange = function (e) {
            if (e.target.id === 'lg-s-par' && !fechaMano) vent.querySelector('#lg-s-fecha').value = fechaDe(e.target.value);
            if (e.target.id === 'lg-s-tipo' && !interno) vent.querySelector('#lg-s-precio').textContent = precio(multaDe(cfg.SANCION_MULTAS, e.target.value));
          };
          vent.onclick = function (e) {
            var b = e.target.closest('[data-pago]'); if (b) { formPago(s, b.getAttribute('data-pago'), function () { formSancion(T.fila('SANCIONES', s.ID) || s, null, volver); }); return; }
            b = e.target.closest('[data-despagar]'); if (b) despagar(s, b.getAttribute('data-despagar'), b, volver);
          };
          vent.querySelector('#lg-s-volver').onclick = volver;
          vent.querySelector('#lg-guardar').onclick = function () {
            var v = { id_partido: pFijo ? pFijo.ID : val('lg-s-par'), id_inscripcion_equipo: pFijo ? val('lg-s-eq') : idEq, tipo: val('lg-s-tipo'), motivo: val('lg-s-motivo'), fecha: val('lg-s-fecha') }, mal = [];
            if (interno) ['IMPORTE', 'COMPENSACION', 'PARA_ARBITRO'].forEach(function (k) { v[k.toLowerCase()] = val('lg-s-' + k).replace(/\s*€$/, '').replace(',', '.'); });
            if (!v.id_inscripcion_equipo) mal.push('Elige el equipo sancionado.');
            if (!v.tipo) mal.push('Elige el tipo de sanción.');
            if (!v.motivo) mal.push('Di el motivo.');
            verError(mal);
            if (mal.length) return;
            if (s) { // solo lo que cambia
              Object.keys(v).forEach(function (k) { if (String(s[k.toUpperCase()] == null ? '' : s[k.toUpperCase()]) === String(v[k])) delete v[k]; });
              if (!Object.keys(v).length) { volver(); return; }
            }
            var bt = vent.querySelector('#lg-guardar'); bt.disabled = true; bt.textContent = 'Guardando…';
            guardar('ligas_sancion', { sancion: s ? s.ID : null, valores: v }).then(function () {
              if (ctx.abierta()) ctx.aviso(s ? 'Sanción cambiada.' : 'Sanción apuntada.');
              volver();
            }, function (e) { bt.disabled = false; bt.textContent = s ? 'Guardar cambios' : 'Apuntar la sanción'; verError([limpio(e)]); });
          };
          var q = vent.querySelector('#lg-s-quitar');
          if (q) q.onclick = function () {
            confirmar('¿Quitar la sanción?', 'Se quita del todo.', 'Quitar la sanción', function () {
              q.disabled = true; q.textContent = 'Quitando…';
              guardar('ligas_sancion_quitar', { sancion: s.ID }).then(function () { if (ctx.abierta()) ctx.aviso('Sanción quitada.'); volver(); },
                function (e) { q.disabled = false; q.textContent = 'Quitar la sanción'; verError([limpio(e)]); });
            });
          };
        });
      }
      /** El dinero de una sanción apuntada: la multa (cobrarla o deshacer) y lo del rival (pagarlo con su justificante o deshacer). */
      function htmlPagos(s) {
        var m = num(s.IMPORTE), r = num(s.COMPENSACION), p = s.ID_PARTIDO ? elPartido(s.ID_PARTIDO) : null, rival = equipo(rivalDe(s));
        if (!(m > 0)) return '';
        var linea = function (txt, debe, boton) { return '<li' + (debe ? ' class="lg-san-debe"' : '') + '><span>' + texto(txt) + '</span>' + boton + '</li>'; };
        var h = linea('Multa de ' + euros(m) + (s.FECHA_PAGO ? ': pagada el ' + fecha(s.FECHA_PAGO) : ': la debe ' + equipo(s.ID_INSCRIPCION_EQUIPO)), !s.FECHA_PAGO,
          s.FECHA_PAGO ? (s.FECHA_COMPENSACION ? '' : '<button type="button" class="u-btn u-btn-texto" data-despagar="multa">Deshacer el cobro</button>') : '<button type="button" class="u-btn" data-pago="multa">La ha pagado</button>');
        if (r > 0 && s.FECHA_PAGO) h += linea(euros(r) + ' para ' + (rival || 'el rival') + (s.FECHA_COMPENSACION ? ': dados el ' + fecha(s.FECHA_COMPENSACION) : ': se los debemos'), !s.FECHA_COMPENSACION,
          s.FECHA_COMPENSACION ? '<button type="button" class="u-btn u-btn-texto" data-despagar="rival">Deshacer el pago</button>' : '<button type="button" class="u-btn" data-pago="rival">Ya se los hemos dado</button>');
        if (num(s.PARA_ARBITRO) > 0 && p && (p.ID_ARBITRO_REAL || p.ID_ARBITRO)) h += linea(euros(s.PARA_ARBITRO) + ' para ' + persona(p.ID_ARBITRO_REAL || p.ID_ARBITRO) + ', el árbitro: ' +
          (s.FECHA_PAGO ? 'en sus cobros, con su arbitraje' : 'cuando se pague la multa'), false, '');
        return '<h3 class="lg-sub">Dinero</h3><ul class="lg-san-pagos">' + h + '</ul>';
      }
      /**
       * Cobrar la multa (que = 'multa': ingreso con su factura en Economía) o pagar al rival ('rival': gasto con su justificante
       * en PDF, la función del servidor). La cuenta, por defecto la caja del gestor de la liga (ligas_sancion_cuentas).
       */
      function formPago(s, que, volver) {
        var multa = que === 'multa';
        ventana('<h2 id="lg-vt">' + (multa ? 'Cobrar la multa' : 'Pagar al rival') + '</h2>' +
          '<p class="u-nota">' + texto(euros(multa ? s.IMPORTE : s.COMPENSACION) + (multa ? ' de ' + equipo(s.ID_INSCRIPCION_EQUIPO) + '. Se apunta como ingreso en Economía, con su factura sin IVA.' : '. Se apunta como gasto en Economía, con un justificante en PDF para que lo firme quien lo recibe.')) + '</p>' +
          '<p class="u-nota" id="lg-pg-gestor"></p><div class="u-campos">' + campoF('Día', '<input type="date" id="lg-pg-fecha" value="' + hoy() + '" max="' + hoy() + '">') +
          campoF(multa ? 'Dónde entra el dinero' : 'De dónde sale el dinero', '<select id="lg-pg-cuenta"><option value="">Cargando…</option></select>') + '</div>' +
          botones('<button type="button" class="u-btn u-btn-accion" id="lg-pg-ok" disabled>' + (multa ? 'Apuntar el cobro' : 'Apuntar el pago') + '</button><button type="button" class="u-btn u-btn-texto" id="lg-pg-volver">Volver</button>'), function () {
          var sel = vent.querySelector('#lg-pg-cuenta'), ok = vent.querySelector('#lg-pg-ok');
          vent.querySelector('#lg-pg-volver').onclick = volver;
          ctx.llamar('ligas_sancion_cuentas', [{ sancion: s.ID }]).then(function (r) {
            if (!vent.contains(sel)) return;
            sel.innerHTML = opciones((r.cuentas || []).map(function (x) { return [x.id, x.nombre]; }), r.defecto, 'Elige la cuenta');
            vent.querySelector('#lg-pg-gestor').innerHTML = r.aviso ? '<span class="u-mal">' + texto(r.aviso) + '</span>'
              : texto(multa ? 'La multa se le paga a ' + r.gestor.apodo + ', el gestor de la liga: entra en su caja de Konamigas.' : 'Se los da ' + r.gestor.apodo + ', el gestor de la liga, de su caja de Konamigas.');
            ok.disabled = false;
          }, function (e) { if (vent.contains(sel)) { sel.innerHTML = '<option value="">—</option>'; verError(['No se han podido leer las cuentas: ' + limpio(e)]); } });
          ok.onclick = function () {
            var f = val('lg-pg-fecha'), c = val('lg-pg-cuenta');
            if (!f || !c) { verError([!f ? 'Pon el día.' : multa ? 'Di dónde entra el dinero.' : 'Di de dónde sale el dinero.']); return; }
            var hecho = guardar(multa ? 'ligas_sancion_pagar' : 'justificante', multa ? { sancion: s.ID, que: 'multa', fecha: f, cuenta: c } : { sancion: s.ID, fecha: f, cuenta: c },
              { tabla: 'SANCIONES', id: s.ID, cambios: multa ? { FECHA_PAGO: f } : { FECHA_COMPENSACION: f } });
            volver();
            hecho.then(function (r) {
              if (ctx.abierta()) ctx.aviso((multa ? 'Multa cobrada: factura ' + ((r && r.factura) || '') + ' apuntada en Economía.' : 'Pago al rival apuntado en Economía, con su justificante en PDF.') +
                (r && r.avisos && r.avisos.length ? ' ' + r.avisos.join(' ') : ''));
            }, nada);
          };
        });
      }
      /** Deshacer un cobro o un pago (con la ventana común, T1009): quita su movimiento de Economía y su papel queda Anulado. */
      function despagar(s, que, b, volver) {
        var accion = String(b.textContent || '').trim() || 'Deshacer';
        confirmar('¿' + accion + '?', 'Se quita de Economía y su papel queda anulado.', accion, function () {
          guardar('ligas_sancion_despagar', { sancion: s.ID, que: que }, { tabla: 'SANCIONES', id: s.ID, cambios: que === 'multa' ? { FECHA_PAGO: '' } : { FECHA_COMPENSACION: '' } })
            .then(function () { if (ctx.abierta()) ctx.aviso('Pago deshecho.'); }, nada);
          formSancion(T.fila('SANCIONES', s.ID) || s, null, volver);
        });
      }

      /* ---------- ficha de un equipo y de una jugadora ---------- */

      /** La ficha de un equipo: cómo va (de la clasificación), su próximo partido, sus últimos resultados, su plantilla, su carta y sus sanciones. */
      function fichaEquipo(id) {
        var e = M.ix.eq[String(id || '')];
        if (!e) return;
        var ed = M.ix.eqd[e.ID] || {}, ss = sancionesDe(M.san, { equipo: e.ID }), c = color(e.ID);
        var fe = copa(e.ID_LIGA) ? null : clasificacion(M.clas, e.ID_LIGA).filter(function (x) { return x.id === String(e.ID); })[0];
        // T1170 · Sus partidos, si se ven todos; y sus sanciones, solo a quien la base se las da (su capitana, quien la lleva).
        var suyo = M.mios.indexOf(String(e.ID)) >= 0, veSan = interno || !!ed.GESTIONA || deRol('capitana').indexOf(String(e.ID)) >= 0;
        var ps = !completa(e.ID_LIGA) && !suyo ? [] : M.par.filter(function (p) { return p.ID_INSCRIPCION_LOCAL === e.ID || p.ID_INSCRIPCION_VISITANTE === e.ID; });
        var jugados = ps.map(function (p) { return resultadoDe(p, e.ID); }).filter(function (x) { return x.hay; }).sort(function (x, y) { return orden(cuando(y.p), cuando(x.p)); });
        var proximo = ps.filter(function (p) { return p.ESTADO === 'Programado' && String(p.FECHA || '') >= hoy(); }).sort(function (a, b) { return orden(cuando(a), cuando(b)); })[0];
        var linea = function (x) {
          return '<li><button type="button" class="lg-ef-p" data-p="' + texto(x.p.ID) + '"><span class="lg-ef-r lg-ef-' + x.r + '">' + x.r + '</span><span class="lg-ef-txt"><b>' + texto('Contra ' + equipo(x.rival)) + '</b>' +
            '<small>' + texto(nomJornada(x.p, true) + (x.p.ID_INSCRIPCION_LOCAL === e.ID ? ' en casa' : ' fuera') + ', el ' + fecha(x.p.FECHA) + (x.p.ESTADO === 'Anulado' ? ' (anulado)' : '')) + '</small></span>' +
            '<b class="u-cifra">' + x.a + '–' + x.b + '</b></button></li>';
        };
        var cifra = function (v, t, html) { return '<div><b class="u-cifra">' + (html ? v : texto(v)) + '</b><span>' + texto(t) + '</span></div>'; };
        var gep = function (n, l) { return n + '<small class="lg-ud">' + l + '</small>'; }; // T0849 · la unidad, pequeña junto al número
        var html = '<h2 id="lg-vt"><span class="lg-eqt">' + punto(e.ID) + texto(equipo(e.ID)) + '</span></h2>' + deQuien(e.ID) +
          '<p class="u-nota">' + texto(ligaCompleta(e.ID_LIGA) + (c.NOMBRE ? '. Juega de ' + c.NOMBRE.toLowerCase() + '.' : '')) + (e.ESTADO === 'Baja' ? ' <span class="u-chip">De baja</span>' : '') + '</p>' +
          (num(ed.DEBE) > 0 ? '<p class="lg-pav lg-pav-ficha lg-av-no">Debe ' + euros(ed.DEBE) + ' de multas.</p>' : '') +
          (fe && !fe.pj && !fe.baja ? '<p class="u-nota">Todavía no ha jugado ningún partido' + (fe.jugar ? ': le ' + (fe.jugar === 1 ? 'queda 1' : 'quedan ' + fe.jugar) + ' por jugar' : '') + '.</p>' : fe ? '<div class="pf-cifras lg-ef-cifras">' + (fe.baja ? cifra('–', 'de baja') : cifra(fe.pos + '.º', 'de ' + clasificacion(M.clas, e.ID_LIGA).filter(function (x) { return !x.baja; }).length)) + cifra(fe.pts, fe.pts === 1 ? 'punto' : 'puntos') +
            cifra(gep(fe.pg, 'G') + ' ' + gep(fe.pe, 'E') + ' ' + gep(fe.pp, 'P'), 'ganados, empatados y perdidos', true) + cifra(fe.gf + '–' + fe.gc, 'goles a favor y en contra') + '</div>' +
            '<p class="u-nota">' + fe.pj + (fe.pj === 1 ? ' partido jugado' : ' partidos jugados') + (fe.jugar ? ' y ' + fe.jugar + ' por jugar' : '') + '.</p>' : '') +
          (proximo ? '<h3 class="lg-sub">Próximo partido</h3><ul class="lg-ef-ps"><li><button type="button" class="lg-ef-p" data-p="' + texto(proximo.ID) + '"><span class="lg-ef-txt"><b>' +
            texto('Contra ' + (equipo(proximo.ID_INSCRIPCION_LOCAL === e.ID ? proximo.ID_INSCRIPCION_VISITANTE : proximo.ID_INSCRIPCION_LOCAL) || 'por decidir')) + '</b><small>' +
            texto(nomJornada(proximo, true) + ', ' + minus(cuandoDonde(proximo))) + '</small></span></button></li></ul>' : '') +
          (jugados.length ? '<h3 class="lg-sub">Últimos resultados</h3><ul class="lg-ef-ps">' + jugados.slice(0, 5).map(linea).join('') + '</ul>' +
            (jugados.length > 5 ? '<details><summary class="u-nota">Ver los ' + jugados.length + ' resultados</summary><ul class="lg-ef-ps">' + jugados.slice(5).map(linea).join('') + '</ul></details>' : '') : '') +
          '<h3 class="lg-sub">Plantilla</h3><div id="lg-ef-plantilla">' + htmlPlantilla(e.ID) + '</div>' +
          '<h3 class="lg-sub">Carta de aplazamiento</h3><p>' + texto(sinCarta(e.ID_LIGA) ? 'Esta competición no tiene carta: si no juega un partido, se sanciona como no presentado.' : ed.CARTA_USADA ? 'Ya la ha gastado esta temporada: aplazó el partido del ' + fecha(ed.CARTA_USADA_FECHA) + '. Otro aplazamiento le cuesta su multa.'
            : 'La tiene: puede aplazar un partido esta temporada avisando con ' + num(cfg.CARTA_DIAS) + ' días como mínimo.') + '</p>' +
          '<div id="lg-ef-nunca">' + (ed.GESTIONA ? htmlNunca(e) : '') + '</div>' +
          (ss.length || veSan ? '<h3 class="lg-sub">Sanciones</h3>' + (ss.length ? htmlSanciones(ss, 'equipo') : '<p class="u-vacio">No tiene sanciones.</p>') : '') +
          '<div class="n-botones">' + (ed.GESTIONA ? '<button type="button" class="u-btn" data-san-nueva>Apuntar una sanción</button>' : '') + '<button type="button" class="u-btn u-btn-texto" data-cerrar>Cerrar</button></div>';
        ventana(html, function () {
          abierta = 'E:' + e.ID;
          var volver = function () { fichaEquipo(e.ID); };
          vent.onclick = function (ev) {
            if (ev.target.closest('[data-san-nueva]')) { formSancion(null, { equipo: e.ID }, volver); return; }
            var nq = ev.target.closest('[data-nunca-quitar]');
            if (nq) {
              nq.disabled = true;
              ctx.llamar('ligas_nunca_pueden_quitar', [{ equipo: e.ID, hora: nq.getAttribute('data-nunca-quitar') }]).then(function () {
                delete nunca[e.ID_LIGA];
                return leerNunca(e.ID_LIGA);
              }).then(function () { var x = vent.querySelector('#lg-ef-nunca'); if (x && abierta === 'E:' + e.ID) x.innerHTML = htmlNunca(e); },
                function (er) { nq.disabled = false; if (ctx.abierta()) ctx.aviso('No se ha quitado: ' + limpio(er)); });
              return;
            }
            clicFicha(ev, volver);
          };
          if (ed.GESTIONA && !nunca[e.ID_LIGA]) leerNunca(e.ID_LIGA).then(function () { var x = vent.querySelector('#lg-ef-nunca'); if (x && abierta === 'E:' + e.ID) x.innerHTML = htmlNunca(e); }, nada);
          cargarJugadoras('ID_INSCRIPCION_EQUIPO', [e.ID]).then(function () { var x = vent.querySelector('#lg-ef-plantilla'); if (x && abierta === 'E:' + e.ID) x.innerHTML = htmlPlantilla(e.ID); },
            function () { var x = vent.querySelector('#lg-ef-plantilla'); if (x) x.innerHTML = '<p class="u-nota">No se ha podido leer la plantilla.</p>'; });
        });
      }
      /** La plantilla: las activas por dorsal, con sus goles en la liga (de la vista de goleadoras); las de baja, contadas. */
      function htmlPlantilla(ie) {
        var js = plantilla(M.jug, ie);
        if (!leidas[ie]) return esqueletoLista(5, 'Leyendo la plantilla…');
        var goles = {};
        M.goleadoras.forEach(function (f) { if (String(f.ID_INSCRIPCION_EQUIPO) === String(ie)) goles[f.ID_INSCRIPCION_JUGADORA] = num(f.GOLES) || 0; });
        var act = js.filter(function (j) { return j.ACTIVA; }), baja = js.length - act.length;
        if (!act.length) return '<p class="u-vacio">No tiene jugadoras inscritas' + (baja ? ' (' + baja + ' de baja)' : '') + '.</p>';
        return '<p class="u-nota">' + act.length + (act.length === 1 ? ' jugadora' : ' jugadoras') + (baja ? ' (y ' + baja + ' de baja)' : '') + '.</p><ol class="lg-ranking lg-ef-plantilla">' + act.map(function (j) {
          var n = goles[j.ID] || 0;
          return '<li><span class="lg-dorsal u-cifra">' + texto(j.DORSAL || '–') + '</span><span class="lg-ef-nom">' + texto(j.NOMBRE) + '</span>' + (n ? '<span class="u-cifra lg-ef-gol">' + n + (n === 1 ? ' gol' : ' goles') + '</span>' : '') + '</li>';
        }).join('') + '</ol>';
      }
      /** La ficha de una jugadora: sus goles por temporada (de la vista de goleadoras), con sus equipos y los partidos que jugaron. */
      function fichaJugadora(jugadora) {
        var G = golesJugadora(M.goleadoras, M.clas, jugadora), ij = M.goleadoras.filter(function (f) { return String(f.ID_JUGADORA) === String(jugadora); }).map(function (f) { return f.ID_INSCRIPCION_JUGADORA; })[0];
        var nomTemp = function (id) { var t = M.temp.filter(function (x) { return x.ID === id; })[0]; return t ? t.NOMBRE : id; };
        ventana('<h2 id="lg-vt">' + texto(nomJug(ij)) + '</h2>' +
          '<div class="lg-stats"><div><b class="u-cifra">' + G.total + '</b><span>' + (G.total === 1 ? 'gol' : 'goles') + ' en total</span></div>' +
          '<div><b class="u-cifra">' + G.temporadas.length + '</b><span>' + (G.temporadas.length === 1 ? 'temporada marcando' : 'temporadas marcando') + '</span></div></div>' +
          '<div class="u-tabla-caja"><table class="u-tabla lg-clas"><thead><tr><th>Temporada</th><th>Equipo</th><th class="num">Goles</th><th class="num u-solo-ancho">Partidos</th><th class="num">Por partido</th></tr></thead><tbody>' +
          G.temporadas.map(function (t) {
            return '<tr><td class="u-tabla-t">' + texto(nomTemp(t.temporada)) + '<div class="u-nota">' + texto(t.ligas.map(ligaCompleta).join(', ')) + '</div></td>' +
              '<td><span class="lg-eqt">' + punto(t.equipos[t.equipos.length - 1]) + texto(t.equipos.map(equipo).join(', ')) + '</span></td><td class="num"><b>' + t.goles + '</b></td>' +
              '<td class="num u-solo-ancho">' + t.jugados + '</td><td class="num">' + (t.jugados ? String(Math.round(t.goles / t.jugados * 100) / 100).replace('.', ',') : '–') + '</td></tr>';
          }).join('') + '</tbody></table></div><p class="u-nota">«Partidos» son los que jugó su equipo, contando los anulados: el acta no dice qué jugadoras jugaron.</p>' +
          '<div class="n-botones"><button type="button" class="u-btn" data-cerrar>Cerrar</button></div>');
      }

      /* ---------- el acta y el estado ---------- */

      /** El acta: el marcador y, por cada gol, quién lo marcó (una jugadora, en propia o puntualidad), quién arbitró y notas. */
      function formActa(p) {
        var L = p.ID_INSCRIPCION_LOCAL, V = p.ID_INSCRIPCION_VISITANTE, elegidos = {}, marcador = {};
        elegidos[L] = []; elegidos[V] = [];
        golesDe(p.ID).forEach(function (g) { if (elegidos[g.ID_INSCRIPCION_EQUIPO]) elegidos[g.ID_INSCRIPCION_EQUIPO].push(g.ID_INSCRIPCION_JUGADORA || (String(g.NOTAS || '').trim() === PUNTUALIDAD ? '_puntualidad' : '_nadie')); });
        marcador[L] = p.ESTADO === 'Jugado' ? num(p.GOLES_LOCAL) : elegidos[L].length; marcador[V] = p.ESTADO === 'Jugado' ? num(p.GOLES_VISITANTE) : elegidos[V].length;
        var arbs = staff.staff.filter(function (s) { return s.ARBITRO && s.ACTIVO; }).map(function (s) { return s.ID; });
        // Penaltis en un empate de la fase final; en una Kopa que lo decide la mejor clasificada, no (T0820).
        var compK = p.CRUCE ? M.ix.comp[(M.ix.liga[p.ID_LIGA] || {}).ID_COMPETICION] : null;
        var conPen = !!p.FASE && !(compK && formatoKopa(compK).empate !== 'Penaltis');
        [p.ID_ARBITRO, p.ID_ARBITRO_REAL].forEach(function (x) { if (x && arbs.indexOf(x) < 0) arbs.push(x); });
        var lado = function (e, k) {
          var c = color(e);
          return '<div class="lg-lado"' + (c.HEX ? ' style="--c:' + texto(c.HEX) + '"' : '') + '><span class="u-etiqueta">' + k + '</span><b class="lg-eqt">' + punto(e) + texto(equipo(e)) + '</b>' +
            '<div class="lg-paso"><button type="button" class="u-btn u-btn-icono" data-paso="-1" data-e="' + texto(e) + '" aria-label="Un gol menos de ' + texto(equipo(e)) + '">−</button>' +
            '<input type="number" inputmode="numeric" min="0" step="1" id="lg-g-' + texto(e) + '" value="' + marcador[e] + '" aria-label="Goles de ' + texto(equipo(e)) + '">' +
            '<button type="button" class="u-btn u-btn-icono" data-paso="1" data-e="' + texto(e) + '" aria-label="Un gol más de ' + texto(equipo(e)) + '">+</button></div><div class="lg-quien" id="lg-q-' + texto(e) + '"></div></div>';
        };
        ventana('<h2 id="lg-vt">Acta: ' + texto(titulo(p)) + '</h2><p class="u-nota">' + texto(cuandoDonde(p)) + '. Apunta el resultado y quién marcó cada gol.</p>' +
          '<div class="lg-acta">' + lado(L, 'Local') + lado(V, 'Visitante') + '</div>' +
          (conPen ? '<div class="u-campos" id="lg-pen" hidden><p class="u-nota u-ancho">Empate en la fase final: se decide por penaltis.</p>' +
            campoF('Penaltis de ' + texto(equipo(L)), '<input type="number" inputmode="numeric" min="0" step="1" id="lg-pen-l" value="' + texto(p.PENALTIS_LOCAL == null ? '' : p.PENALTIS_LOCAL) + '">') +
            campoF('Penaltis de ' + texto(equipo(V)), '<input type="number" inputmode="numeric" min="0" step="1" id="lg-pen-v" value="' + texto(p.PENALTIS_VISITANTE == null ? '' : p.PENALTIS_VISITANTE) + '">') + '</div>' : '') +
          '<div class="u-campos">' +
          campoF('Arbitró', '<select id="lg-real">' + opciones(arbs.map(function (x) { return [x, persona(x)]; }), p.ID_ARBITRO_REAL || p.ID_ARBITRO, 'Sin árbitro') + '</select>') +
          campoF('Notas', '<textarea id="lg-notas" rows="2">' + texto(p.NOTAS) + '</textarea>', 'u-ancho') + '</div>' +
          sinGuardar('el acta') + botones('<button type="button" class="u-btn u-btn-accion" id="lg-guardar"' + (mira ? ' disabled' : '') + '>Guardar el acta</button><button type="button" class="u-btn" data-cerrar>Cancelar</button>'), function () {
          function quien(e) {
            var caja = vent.querySelector('#lg-q-' + e), n = Math.max(0, Math.min(40, parseInt(vent.querySelector('#lg-g-' + e).value, 10) || 0));
            [].forEach.call(caja.querySelectorAll('select'), function (s, i) { elegidos[e][i] = s.value; });
            var js = plantilla(M.jug, e), cargada = !!leidas[e], h = '';
            for (var i = 0; i < n; i++) {
              var v = elegidos[e][i] || '', ops = js.filter(function (j) { return j.ACTIVA || j.ID === v; }).map(function (j) { return [j.ID, (j.DORSAL ? j.DORSAL + ' ' : '') + j.NOMBRE]; });
              h += '<label class="u-campo"><span class="u-oculto">Gol ' + (i + 1) + ' de ' + texto(equipo(e)) + '</span><select data-gol="' + i + '">' +
                opciones(ops.concat([['_nadie', 'En propia'], ['_puntualidad', 'Puntualidad (llega tarde ' + equipo(e === L ? V : L) + ')']]), v, cargada ? 'Gol ' + (i + 1) + ': ¿quién marcó?' : 'Cargando jugadoras…') + '</select></label>';
            }
            caja.innerHTML = h;
          }
          function empate() { return parseInt(vent.querySelector('#lg-g-' + L).value, 10) === parseInt(vent.querySelector('#lg-g-' + V).value, 10); }
          function todo() { quien(L); quien(V); var pn = vent.querySelector('#lg-pen'); if (pn) pn.hidden = !empate(); }
          todo();
          cargarJugadoras('ID_INSCRIPCION_EQUIPO', [L, V]).then(function () { if (velo.classList.contains('abierto')) todo(); }, function (e) { verError(['No se han podido leer las jugadoras: ' + limpio(e)]); });
          vent.oninput = function (e) { if (/^lg-g-/.test(e.target.id || '')) { quien(e.target.id.slice(5)); var pn = vent.querySelector('#lg-pen'); if (pn) pn.hidden = !empate(); } };
          vent.onclick = function (e) {
            var b = e.target.closest('[data-paso]');
            if (!b) return;
            var k = b.getAttribute('data-e'), inp = vent.querySelector('#lg-g-' + k);
            inp.value = Math.max(0, (parseInt(inp.value, 10) || 0) + Number(b.getAttribute('data-paso')));
            quien(k);
            var pn = vent.querySelector('#lg-pen'); if (pn) pn.hidden = !empate();
          };
          vent.querySelector('#lg-guardar').onclick = function () {
            if (mira) return;
            todo();
            var gl = parseInt(vent.querySelector('#lg-g-' + L).value, 10), gv = parseInt(vent.querySelector('#lg-g-' + V).value, 10), mal = [], goles = [];
            if (!(gl >= 0) || !(gv >= 0)) mal.push('Pon los goles de los dos equipos (0 si no marcó).');
            [[L, gl], [V, gv]].forEach(function (x) {
              for (var i = 0; i < (x[1] || 0); i++) {
                var v = elegidos[x[0]][i];
                if (!v) { mal.push('Falta quién marcó algún gol de ' + equipo(x[0]) + ': una jugadora, en propia o puntualidad.'); break; }
                goles.push({ id_inscripcion_equipo: x[0], id_inscripcion_jugadora: v.charAt(0) === '_' ? null : v, tipo: v === '_puntualidad' ? PUNTUALIDAD : v === '_nadie' ? EN_PROPIA : null });
              }
            });
            var pl = null, pv = null;
            if (conPen && gl === gv && gl >= 0) {
              pl = parseInt(val('lg-pen-l'), 10); pv = parseInt(val('lg-pen-v'), 10);
              if (!(pl >= 0) || !(pv >= 0)) mal.push('Empate: apunta cómo acabaron los penaltis.');
              else if (pl === pv) mal.push('En los penaltis gana alguien: no pueden acabar empatados.');
            }
            verError(mal);
            if (mal.length) return;
            var real = val('lg-real'), notas = val('lg-notas');
            cerrar(true);
            guardar('ligas_acta', { partido: p.ID, goles_local: gl, goles_visitante: gv, goles: goles, arbitro_real: real || null, notas: notas, penaltis_local: pl, penaltis_visitante: pv },
              { tabla: 'PARTIDOS', id: p.ID, cambios: { GOLES_LOCAL: gl, GOLES_VISITANTE: gv, ESTADO: 'Jugado', ID_ARBITRO_REAL: real === p.ID_ARBITRO ? '' : real, MOTIVO: '', ANULADO_POR: '', NOTAS: notas,
                PENALTIS_LOCAL: pl === null ? '' : pl, PENALTIS_VISITANTE: pv === null ? '' : pv } })
              .then(function () { if (ctx.abierta()) ctx.aviso('Acta guardada: ' + equipo(L) + ' ' + gl + ' – ' + gv + ' ' + equipo(V) + (pl !== null ? ' (penaltis ' + pl + '-' + pv + ')' : '') + '.'); }, nada);
          };
        });
      }
      /** La carta de un equipo para aplazar un partido, de la base (ligas_carta): guardada mientras se ve el formulario. */
      var cartas = {};
      function cartaDe(p, ie, aviso, alLlegar) {
        var k = p.ID + '|' + ie + '|' + aviso;
        if (cartas[k] && cartas[k].ya) return cartas[k].ya;
        if (!cartas[k]) {
          cartas[k] = ctx.llamar('ligas_carta', [{ partido: p.ID, equipo: ie, aviso: aviso }]);
          cartas[k].then(function (r) { cartas[k].ya = r; if (alLlegar) alLlegar(); }, function (e) { delete cartas[k]; if (ctx.abierta()) ctx.aviso('No se ha podido mirar la carta: ' + limpio(e)); });
        }
        return null;
      }
      /**
       * «Acta y estado»: qué pasó (lo que deja la base a quien mira: PARTIDOS_DETALLE · PUEDE) y, a quien lo gestiona, árbitro y
       * notas. «Se jugó» sigue con el acta; lo demás lo escribe ligas_partido (que apunta sola la sanción del no presentado).
       */
      function formEstado(p, pide) {
        var ops = puede(p), ya = pide ? 'aplazado' : queEs(p, det(p).INDEBIDA), gestiona = !!det(p).GESTIONA, nAn = num(cfg.RESULTADO_ANULADO);
        var TXT = { jugado: p.ESTADO === 'Jugado' ? 'Se jugó: cambiar el acta' : 'Se jugó: cerrar el acta', nopresentado: 'Un equipo no se presentó o avisó demasiado tarde' + (nAn > 0 ? ' (pierde 0-' + nAn + ')' : '') + ' y paga su multa',
          indebida: 'Un equipo jugó con una jugadora que no podía (alineación indebida)' + (nAn > 0 ? ': pierde 0-' + nAn : ': lo pierde') + ' y paga su multa',
          suspendido: 'Se suspendió por lluvia u otra causa (se vuelve a jugar otro día)', aplazado: 'Se aplaza a otro día (el equipo avisó con tiempo, u otra causa)',
          anulado: 'Anulado sin culpable, por algo excepcional (no cuenta)', porjugar: 'Por jugar', libre: 'Campo libre' };
        var dos = [p.ID_INSCRIPCION_LOCAL, p.ID_INSCRIPCION_VISITANTE].filter(Boolean).map(function (e) { return [e, equipo(e)]; });
        /** T0301 · Los árbitros: primero los que pueden ese día a esa hora; después, los que no, con el porqué (se pueden elegir igual). */
        var opcionesArbitro = function (p, l) {
          var disp = T.filas('DISPONIBILIDAD_STAFF'), aus = T.filas('STAFF_AUSENCIAS'), si = [], no = [];
          l.forEach(function (o) { var r = puedeArbitrar(disp, o[0], p.FECHA, p.HORA, aus); (r.puede ? si : no).push([o[0], o[1] + (r.porque ? ' (' + r.porque + ')' : '')]); });
          if (!(disp.length || aus.length) || !p.FECHA) return opciones(l, p.ID_ARBITRO, 'Sin asignar');
          return opciones([], p.ID_ARBITRO, 'Sin asignar') +
            (si.length ? '<optgroup label="Pueden ese día a esa hora">' + opciones(si, p.ID_ARBITRO) + '</optgroup>' : '') +
            (no.length ? '<optgroup label="No pueden">' + opciones(no, p.ID_ARBITRO) + '</optgroup>' : '');
        };
        var conStaff = function (f, yaEsta) {
          var l = staff.staff.filter(function (s) { return f(s) && s.ACTIVO; }).map(function (s) { return s.ID; });
          if (yaEsta && l.indexOf(yaEsta) < 0) l.push(yaEsta);
          return l.map(function (x) { return [x, persona(x)]; });
        };
        ventana('<h2 id="lg-vt">' + texto(titulo(p)) + '</h2><p class="u-nota">' + texto(cuandoDonde(p)) + (det(p).MOVER ? '. Para cambiar la hora o el campo, usa «Mover dentro del día».' : '.') + '</p>' +
          '<fieldset class="lg-que"><legend class="u-etiqueta">¿Qué pasó?</legend>' + ops.map(function (o) {
            return '<label class="u-check"><input type="radio" name="lg-que" value="' + o + '"' + (o === ya ? ' checked' : '') + '> ' + texto(TXT[o]) + '</label>';
          }).join('') + '</fieldset><div class="u-campos">' +
          campoF('Qué equipo', '<select id="lg-ANULADO_POR">' + opciones(dos, p.ANULADO_POR, 'Elige el equipo') + '</select>', 'lg-si-np') +
          (gestiona ? campoF('¿Lo pide un equipo?', '<select id="lg-APLAZADO_POR">' + opciones(dos, pide ? pide.equipo : p.APLAZADO_POR, 'No: por otra causa (sin carta ni multa)') + '</select>', 'lg-si-apl') +
            campoF('Avisó el', '<input type="date" id="lg-AVISO_APLAZAMIENTO" value="' + texto((pide && pide.cuando) || p.AVISO_APLAZAMIENTO || hoy()) + '">', 'lg-si-apl lg-si-pide') +
            '<p class="u-nota u-ancho lg-si-apl lg-si-pide" id="lg-veredicto"></p>' +
            '<fieldset class="lg-que u-ancho lg-si-paga"><legend class="u-etiqueta">Paga su multa. ¿Y el partido?</legend>' +
              '<label class="u-check"><input type="radio" name="lg-decide" value="aplaza"' + (p.ESTADO !== 'Anulado' ? ' checked' : '') + '> Se aplaza igual</label>' +
              '<label class="u-check"><input type="radio" name="lg-decide" value="pierde"' + (p.ESTADO === 'Anulado' ? ' checked' : '') + '> No se aplaza: lo pierde' + (nAn > 0 ? ' 0-' + nAn : '') + '</label></fieldset>' : '') +
          campoF('Motivo', '<input type="text" id="lg-MOTIVO" maxlength="200" value="' + texto(p.MOTIVO) + '">', 'u-ancho lg-si-motivo') +
          '<div class="lg-fila-chips lg-chips-liga lg-si-susp u-ancho" role="group" aria-label="Motivo">' + MOTIVOS_SUSPENDER.map(function (m) { return '<button type="button" data-motivo="' + texto(m) + '">' + texto(m) + '</button>'; }).join('') + '</div>' +
          (gestiona ? campoF('Árbitro', '<select id="lg-ID_ARBITRO">' + opcionesArbitro(p, conStaff(function (s) { return s.ARBITRO; }, p.ID_ARBITRO)) + '</select>') +
            campoF('Notas', '<textarea id="lg-NOTAS" rows="2">' + texto(p.NOTAS) + '</textarea>', 'u-ancho') : '') + '</div>' +
          '<p class="u-nota lg-si-jugado">Al seguir, el marcador y quién marcó cada gol.</p><p class="u-nota lg-si-np lg-si-npsolo">Su sanción de no presentado se apunta sola, con la multa de la normativa.</p>' +
          '<p class="u-nota lg-si-ind">Se le apunta su sanción de alineación indebida, con su multa, en vez de la de no presentado.</p>' +
          sinGuardar('el partido') + botones('<button type="button" class="u-btn u-btn-accion" id="lg-guardar">Guardar el partido</button><button type="button" class="u-btn u-btn-texto" data-cerrar>Cancelar</button>'), function () {
          var g = vent.querySelector('#lg-guardar'), mo = vent.querySelector('#lg-MOTIVO');
          var que = function () { var r = vent.querySelector('input[name="lg-que"]:checked'); return r ? r.value : ''; };
          var ver = function (sel, si) { [].forEach.call(vent.querySelectorAll(sel), function (x) { x.hidden = !si; }); };
          function marcarMotivo() { [].forEach.call(vent.querySelectorAll('[data-motivo]'), function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-motivo') === mo.value ? 'true' : 'false'); }); }
          /** La carta del equipo que pide aplazarlo (de la base) y, si paga, qué decide el gestor. */
          function verCarta() {
            var apl = que() === 'aplazado', sel = vent.querySelector('#lg-APLAZADO_POR'), pide = apl && sel && sel.value, v = vent.querySelector('#lg-veredicto');
            ver('.lg-si-apl', apl); ver('.lg-si-pide', !!pide);
            var c = pide ? cartaDe(p, sel.value, val('lg-AVISO_APLAZAMIENTO'), verCarta) : null;
            if (v) {
              v.textContent = !pide ? '' : !c ? 'Mirando si tiene su carta…' : c.sin_carta ? 'Esta competición no tiene carta de aplazamiento: ' + equipo(pide) + ' paga su multa, como un no presentado.' : !c.tipo ? equipo(pide) + ' avisó con ' + c.dias + (c.dias === 1 ? ' día' : ' días') + ' y tiene su carta de aplazamiento: se aplaza sin multa (y la gasta).'
                : c.usada ? equipo(pide) + ' ya gastó su carta de aplazamiento de esta temporada (el ' + fecha(c.usada_fecha) + '): paga su multa.'
                : equipo(pide) + ' avisó con ' + c.dias + (c.dias === 1 ? ' día' : ' días') + ' (el mínimo son ' + c.min + '): paga su multa.';
              v.classList.toggle('u-mal', !!(c && c.tipo));
            }
            ver('.lg-si-paga', !!(c && c.tipo));
          }
          function todo() {
            var q = que();
            ver('.lg-si-np', q === 'nopresentado' || q === 'indebida'); ver('.lg-si-npsolo', q === 'nopresentado'); ver('.lg-si-ind', q === 'indebida');
            ver('.lg-si-motivo', ['nopresentado', 'indebida', 'suspendido', 'aplazado', 'anulado'].indexOf(q) >= 0); ver('.lg-si-susp', q === 'suspendido'); ver('.lg-si-jugado', q === 'jugado');
            if (q === 'suspendido' && (!mo.value || mo.getAttribute('data-auto'))) { mo.value = MOTIVOS_SUSPENDER[0]; mo.setAttribute('data-auto', '1'); }
            else if (q !== 'suspendido' && mo.getAttribute('data-auto')) { mo.value = ''; mo.removeAttribute('data-auto'); }
            marcarMotivo(); verCarta();
            g.textContent = q === 'jugado' ? 'Seguir con el acta' : 'Guardar el partido'; g.removeAttribute('data-ok'); g.disabled = !!mira && q !== 'jugado';
          }
          todo();
          vent.onchange = function (e) { if (e.target.name === 'lg-que') todo(); else if (e.target.id === 'lg-APLAZADO_POR' || e.target.id === 'lg-AVISO_APLAZAMIENTO') verCarta(); };
          vent.oninput = function (e) { if (e.target === mo) { mo.removeAttribute('data-auto'); marcarMotivo(); } };
          vent.onclick = function (e) {
            var b = e.target.closest('[data-motivo]');
            if (!b) return;
            var m = b.getAttribute('data-motivo');
            mo.removeAttribute('data-auto'); mo.value = m === 'Otro' ? '' : m; marcarMotivo();
            if (m === 'Otro') mo.focus();
          };
          g.onclick = function () {
            var q = que(), c = {}, mal = [], motivo = mo.value.trim();
            if (!q) { verError(['Elige qué pasó.']); return; }
            if (q === 'jugado') { // si estaba anulado, primero vuelve a por jugar (un anulado no tiene acta); luego el acta
              if (p.ESTADO === 'Anulado' && !mira) guardar('ligas_partido', { partido: p.ID, cambios: { estado: 'Programado', anulado_por: '', motivo: '' } }, { tabla: 'PARTIDOS', id: p.ID, cambios: { ESTADO: 'Programado', ANULADO_POR: '', MOTIVO: '' } });
              formActa(T.fila('PARTIDOS', p.ID) || p); return;
            }
            if (mira) return;
            c.estado = { nopresentado: 'Anulado', indebida: 'Anulado', suspendido: 'Suspendido', aplazado: 'Aplazado', anulado: 'Anulado', porjugar: 'Programado', libre: 'Libre' }[q];
            c.anulado_por = q === 'nopresentado' || q === 'indebida' ? val('lg-ANULADO_POR') : '';
            // T0907 · Por qué lo pierde: la base apunta la sanción de esa causa (y quita la otra, si no tiene nada pagado).
            if (q === 'indebida') c.causa = 'Alineación indebida';
            else if (q === 'nopresentado' && ya === 'indebida') c.causa = 'No presentado';
            if (gestiona) { c.id_arbitro = val('lg-ID_ARBITRO'); c.notas = val('lg-NOTAS'); c.aplazado_por = ''; c.aviso_aplazamiento = ''; }
            var pide = q === 'aplazado' && gestiona ? val('lg-APLAZADO_POR') : '';
            if (pide) {
              c.aplazado_por = pide; c.aviso_aplazamiento = val('lg-AVISO_APLAZAMIENTO');
              var cc = cartaDe(p, pide, c.aviso_aplazamiento), dec = vent.querySelector('input[name="lg-decide"]:checked');
              if (!cc) mal.push('Espera a ver si tiene su carta de aplazamiento.');
              else if (cc.tipo && dec && dec.value === 'pierde') { c.estado = 'Anulado'; c.anulado_por = pide; }
              if (!motivo) motivo = 'Lo pide ' + equipo(pide);
            }
            c.motivo = q === 'nopresentado' ? motivo || 'No se presentó' : q === 'indebida' ? motivo || 'Jugó con una jugadora que no podía jugar' : ['suspendido', 'aplazado', 'anulado'].indexOf(q) >= 0 ? motivo : '';
            if (q === 'nopresentado' && !c.anulado_por) mal.push('Di qué equipo no se presentó.');
            if (q === 'indebida' && !c.anulado_por) mal.push('Di qué equipo jugó con quien no podía.');
            if (['suspendido', 'aplazado', 'anulado'].indexOf(q) >= 0 && !motivo) mal.push('Di el motivo.');
            verError(mal);
            if (mal.length) return;
            if (p.ESTADO === 'Jugado' && !g.getAttribute('data-ok')) {
              confirmar('¿Borrar el resultado?', 'Se borran el resultado y sus goles.', 'Borrar el resultado', function () { g.setAttribute('data-ok', '1'); g.click(); });
              return;
            }
            var pantalla = {};
            Object.keys(c).forEach(function (k) { if (k !== 'causa') pantalla[k.toUpperCase()] = c[k]; });
            var queda = Object.assign({}, p, pantalla), quienes = gestiona ? arbitrosAvisar(p.ID_ARBITRO, c.id_arbitro, queda, staff.yo, hoy()) : [];
            cerrar(true);
            var guardando = guardar('ligas_partido', { partido: p.ID, cambios: c }, { tabla: 'PARTIDOS', id: p.ID, cambios: pantalla });
            if (quienes.length) { avisarArbitros(queda, quienes, guardando); return; }
            guardando.then(function (r) {
              // T1254 · Lo pidió su capitana y se aplaza: lo siguiente es buscarle día.
              if (pide && c.estado === 'Aplazado' && ctx.abierta() && !velo.classList.contains('abierto')) T.refrescar(DETALLE.concat('PARTIDOS'), true).then(function () { if (ctx.abierta() && !velo.classList.contains('abierto')) { preparar(); formRecuperar(p.ID_LIGA, [p.ID]); } }).catch(nada);
              if (ctx.abierta()) ctx.aviso(r && r.sanciones && c.estado === 'Anulado' ? 'Partido guardado: apuntada su sanción.' : 'Partido guardado.');
            }, nada);
          };
        });
      }

      /**
       * T1172 · Al cambiar el árbitro de un partido: el mensaje escrito para quien entra y para quien deja de pitarlo, con su
       * WhatsApp (o para copiarlo, sin teléfono en su ficha). Lo manda la persona; «Ahora no» solo cierra. No queda apuntado.
       */
      function avisarArbitros(p, quienes, guardando) {
        var l = quienes.map(function (x) {
          var s = M.ix.staff[x.id] || {}, m = textoArbitro({ nombre: persona(x.id), entra: x.entra, titulo: titulo(p), cual: faseDe(p) || (num(p.JORNADA) ? 'jornada ' + p.JORNADA : ''),
            dia: p.FECHA, hora: p.HORA, campo: p.ID_CAMPO ? campoLargo(p.ID_CAMPO) : '' });
          return { nombre: persona(x.id), entra: x.entra, m: m, enlace: wa(s.TELEFONO, m) };
        });
        ventana('<h2 id="lg-vt">' + texto('Avisa a ' + l.map(function (x) { return x.nombre; }).join(' y a ')) + '</h2><p class="lg-avisar-ya" role="status" id="lg-guardado"><b>Guardando el partido…</b></p>' +
          '<ul class="lg-capitanas" id="lg-arbs">' + l.map(function (x, i) {
            var cl = 'u-btn' + (i ? '' : ' u-btn-accion');
            return '<li><span class="lg-arb"><b>' + texto(x.nombre) + '</b><small>' + (x.entra ? 'Le toca pitar' : 'Ya no lo pita') + (x.enlace ? '' : '. Sin teléfono en su ficha') + '</small></span>' +
              (x.enlace ? '<a class="' + cl + '" href="' + texto(x.enlace) + '" target="_blank" rel="noopener" data-arb="' + i + '">WhatsApp</a>' : '<button type="button" class="' + cl + '" data-arb="' + i + '">Copiar</button>') +
              '<p class="lg-msg">' + texto(x.m).replace(/\*([^*\n]+)\*/g, '<b>$1</b>') + '</p></li>';
          }).join('') + '</ul>' + botones('<button type="button" class="u-btn" data-cerrar>Ahora no</button>'), function () {
          var g = vent.querySelector('#lg-guardado'), lista = vent.querySelector('#lg-arbs'), cierra = vent.querySelector('[data-cerrar]');
          vent.onclick = function (e) {
            var b = e.target.closest('[data-arb]'); if (!b) return;
            var x = l[+b.getAttribute('data-arb')], hecho = function () { cierra.textContent = 'Cerrar'; };
            if (x.enlace) { hecho(); return; }
            (navigator.clipboard ? navigator.clipboard.writeText(x.m) : Promise.reject()).then(function () { b.textContent = 'Copiado'; hecho(); }, function () { ctx.aviso('No se ha podido copiar: selecciónalo a mano'); });
          };
          guardando.then(function () { if (g.isConnected) g.querySelector('b').textContent = 'Partido guardado'; else if (ctx.abierta()) ctx.aviso('Partido guardado.'); }, function (e) {
            if (!g.isConnected) return;
            g.className = 'lg-avisar-ya lg-avisar-mal';
            vent.querySelector('h2').textContent = 'No se ha guardado el partido';
            g.innerHTML = '<b>Sigue como estaba: no avises a nadie.</b><span>' + texto(limpio(e)) + '</span>';
            lista.remove(); cierra.textContent = 'Cerrar';
          });
        });
      }

      /* ---------- mover, jornadas y recuperar, y avisar a las capitanas ---------- */

      function foto(p) { return { FECHA: p.FECHA, HORA: p.HORA, ID_CAMPO: p.ID_CAMPO }; }
      /** El resumen de un cambio y cuántas capitanas habrá que avisar, antes de guardar. */
      function htmlCambios(cambios) {
        var eqs = equiposDe(cambios.map(function (c) { return c.p; }));
        var deA = function (a, b) { return [a.FECHA !== b.FECHA ? fechaDia(a.FECHA) : '', a.HORA, campo(a.ID_CAMPO)].filter(String).join(' ') + ' → ' + [a.FECHA !== b.FECHA ? fechaDia(b.FECHA).toLowerCase() : '', b.HORA, campo(b.ID_CAMPO)].filter(String).join(' '); };
        return '<div class="lg-cambios"><h3 class="lg-sub">Qué cambia</h3><ul>' + cambios.map(function (c) {
          return '<li><b>' + texto(titulo(c.p) + ' (J' + c.p.JORNADA + ')') + '</b><span class="u-cifra">' + texto((c.recupera ? 'Aplazado ' : '') + deA(c.antes, c.nuevo)) + '</span></li>';
        }).join('') + '</ul></div><div class="lg-avisar-ya" role="note"><b>Tendrás que avisar a ' + eqs.length + (eqs.length === 1 ? ' capitana' : ' capitanas') + '</b>' +
          '<span>' + texto(eqs.map(equipo).join(', ')) + '. Al guardar te saldrá la lista con el mensaje ya escrito para enviárselo por WhatsApp.</span></div>';
      }
      /**
       * Guarda un cambio de partidos y enseña la lista de capitanas afectadas, cada una con su WhatsApp y el mensaje escrito (de
       * la vista CONTACTOS_CAPITANAS: las de las ligas y partidos que lleva quien mira) y una casilla para marcarla avisada.
       * T0831 · Con o.aviso (una promesa con el id del cambio de «No pueden a esta hora»), cada casilla se guarda en la base
       * (ligas_no_pueden_avisada): las que quedan sin marcar salen en Hoy. o.yaAvisadas: las que ya lo estaban; o.reabrir: la
       * lista de un cambio ya guardado (sin «Guardando…»).
       */
      function copiarMsg(t) {
        var mal = function () { ctx.aviso('No se ha podido copiar: selecciónalo a mano'); };
        try { navigator.clipboard.writeText(t).then(function () { ctx.aviso('Copiado: pégalo en el grupo de capitanas'); }, mal); } catch (e) { mal(); }
      }
      /* T1246 · Para el grupo de WhatsApp de las capitanas de una liga: lo manda quien la lleva, con el enlace que enseña su miniatura. */
      function gestionaLiga(idL) { return !publica && !mira && (interno || !!M.ix.gest[idL]); }
      function botonGrupo(idL, que) { return gestionaLiga(idL) ? '<p class="lg-grupo"><button type="button" class="u-btn" data-para-grupo="' + que + '">Mensaje para el grupo</button></p>' : ''; }
      /** Un aplazado (o suspendido) que aún no tiene otra fecha. */
      function paraGrupo(p) { return POR_RECUPERAR.indexOf(p.ESTADO) >= 0 && !!p.ID_INSCRIPCION_LOCAL && !!p.ID_INSCRIPCION_VISITANTE && !recuperacion(p); }
      function dicho(id) { return nombreDicho(equipo(id)); }
      function lugar(id) {
        var c = M.ix.cam[String(id || '')], i = c && M.ix.ins[String(c.ID_INSTALACION || '')], n = c ? campo(id) : '';
        return { sitio: i && i.NOMBRE ? String(i.NOMBRE) : '', campo: n ? (/^(campo|pista)/i.test(n) ? n.charAt(0).toLowerCase() + n.slice(1) : 'campo ' + n) : '' };
      }
      /** El enlace de la liga para ese tema; una competición que no sale en la web no lo lleva. */
      function enlaceGrupo(idL, tema) {
        var l = M.ix.liga[idL], c = l && M.ix.comp[l.ID_COMPETICION], D = window.DIRECCIONES;
        if (!c || siEs(c.OCULTA_WEB) || !D || !D.enlaceLiga) return '';
        var clave = D.claveLiga(l, c, T.filas('LIGAS').filter(function (x) { var y = M.ix.comp[x.ID_COMPETICION]; return y && y.ID_TEMPORADA === c.ID_TEMPORADA; }));
        return D.enlaceLiga(clave, l.ID, tema);
      }
      /** El mensaje de unos cambios, si son de una sola liga; si cambia el día, con la miniatura de los partidos y no la de la hora. */
      function grupoCambios(cambios) {
        var idL = cambios.length ? cambios[0].p.ID_LIGA : '', x = function (q) { return Object.assign({ dia: q.FECHA, hora: q.HORA }, lugar(q.ID_CAMPO)); };
        if (!gestionaLiga(idL) || cambios.some(function (c) { return c.p.ID_LIGA !== idL || !c.p.ID_INSCRIPCION_LOCAL || !c.p.ID_INSCRIPCION_VISITANTE; })) return '';
        return mensajeGrupo('cambio', { enlace: enlaceGrupo(idL, cambios.every(function (c) { return c.antes.FECHA === c.nuevo.FECHA && c.antes.HORA !== c.nuevo.HORA; }) ? 'cambio' : 'partidos'),
          partidos: cambios.map(function (c) { return { a: dicho(c.p.ID_INSCRIPCION_LOCAL), b: dicho(c.p.ID_INSCRIPCION_VISITANTE), antes: x(c.antes), ahora: x(c.nuevo) }; }) });
      }
      /** Los tres de una liga: los partidos y los resultados del día elegido y la clasificación; '' el que no toca. */
      function mensajesLiga(l) {
        var ps = partidosLiga(l.ID), d = diasDeJuego(ps).filter(function (x) { return x.fecha === S.fecha; })[0], r = {};
        var tit = !d ? '' : d.ff ? d.ff : d.jr ? 'Partidos que se recuperan' : 'Jornada ' + d.jornadas.join(' y ');
        var suyos = (d ? d.ps : []).filter(function (p) { return p.ID_INSCRIPCION_LOCAL && p.ID_INSCRIPCION_VISITANTE && p.ESTADO !== 'Libre'; }).sort(function (a, b) { return orden(cuando(a), cuando(b)); })
          .map(function (p) { return Object.assign({ p: p, a: dicho(p.ID_INSCRIPCION_LOCAL), b: dicho(p.ID_INSCRIPCION_VISITANTE), hora: p.HORA }, lugar(p.ID_CAMPO)); });
        var fuera = function (p) { return p.ESTADO === 'Programado' || p.ESTADO === 'Jugado' ? '' : p.ESTADO.toLowerCase(); };
        if (suyos.some(function (x) { return x.p.ESTADO === 'Programado'; })) r.partidos = mensajeGrupo('partidos', { titulo: tit, dia: d.fecha, enlace: enlaceGrupo(l.ID, 'partidos'),
          partidos: suyos.map(function (x) { return Object.assign({}, x, { fuera: fuera(x.p) }); }) });
        r.resultados = d && d.fecha <= hoy() ? mensajeGrupo('resultados', { titulo: 'Resultados' + (d.ff ? ', ' + d.ff.toLowerCase() : d.jr ? ' del ' + fechaLarga(d.fecha) : ' de la ' + tit.toLowerCase()), enlace: enlaceGrupo(l.ID, 'resultados'),
          partidos: suyos.map(function (x) { var m = conMarcador(x.p); return Object.assign({}, x, { pen: isFinite(num(x.p.PENALTIS_LOCAL)) && isFinite(num(x.p.PENALTIS_VISITANTE)) ? num(x.p.PENALTIS_LOCAL) + ' - ' + num(x.p.PENALTIS_VISITANTE) : '', ga: num(x.p.GOLES_LOCAL), gb: num(x.p.GOLES_VISITANTE), fuera: m ? '' : fuera(x.p) || 'falta el acta' }); }) }) : '';
        var cl = copa(l.ID) ? [] : clasificacion(M.clas, l.ID), js = ps.filter(function (p) { return conMarcador(p) && !p.FASE; }).map(function (p) { return num(p.JORNADA) || 0; });
        if (js.length && cl.some(function (e) { return e.pj > 0; })) r.clasificacion = mensajeGrupo('clasificacion', { jornada: Math.max.apply(null, js), enlace: enlaceGrupo(l.ID, 'clasificacion'),
          filas: cl.filter(function (e) { return !e.baja; }).map(function (e) { return { pos: e.pos, n: dicho(e.id), pts: e.pts }; }) });
        return r;
      }
      /** El mensaje tal como se verá, para abrirlo en WhatsApp o copiarlo. */
      function htmlGrupo(m) {
        return '<p class="lg-msg lg-msg-grupo">' + texto(m).replace(/\*([^*\n]+)\*/g, '<b>$1</b>').replace(/~([^~\n]+)~/g, '<s>$1</s>') + '</p>' +
          '<div class="n-botones"><a class="u-btn u-btn-accion" href="' + texto(waGrupo(m)) + '" target="_blank" rel="noopener">Abrir WhatsApp</a><button type="button" class="u-btn" data-copiar-msg="' + texto(m) + '">Copiar</button></div>';
      }
      function paraElGrupo(l, que) {
        var ms = mensajesLiga(l), TITULOS = { partidos: 'Los partidos', resultados: 'Los resultados', clasificacion: 'La clasificación' }, hay = Object.keys(TITULOS).filter(function (k) { return ms[k]; });
        var cual = ms[que] ? que : ms.partidos ? 'partidos' : hay[0];
        var dentro = function () {
          return (hay.length > 1 ? '<div class="hy-sel lg-vista" role="group" aria-label="Qué mandas">' + hay.map(function (k) { return '<button type="button" data-cual="' + k + '" aria-pressed="' + (k === cual) + '">' + TITULOS[k] + '</button>'; }).join('') + '</div>' : '') + htmlGrupo(ms[cual]);
        };
        ventana('<h2 id="lg-vt">Mensaje para el grupo</h2><p class="u-nota">Para las capitanas: ' + texto(ligaCompleta(l.ID)) + '.</p><div id="lg-gr">' + (cual ? dentro() : '<p class="u-vacio">Este día no tiene partidos que contar.</p>') + '</div>' + botones('<button type="button" class="u-btn u-btn-texto" data-cerrar>Cerrar</button>'), function () {
          vent.onclick = function (e) {
            var b = e.target.closest('[data-cual]');
            if (b) { cual = b.getAttribute('data-cual'); vent.querySelector('#lg-gr').innerHTML = dentro(); vent.querySelector('[data-cual="' + cual + '"]').focus(); return; }
            b = e.target.closest('[data-copiar-msg]'); if (b) copiarMsg(b.getAttribute('data-copiar-msg'));
          };
        });
      }
      function grupoAplazado(p) {
        var m = mensajeGrupo('aplazado', { a: dicho(p.ID_INSCRIPCION_LOCAL), b: dicho(p.ID_INSCRIPCION_VISITANTE), dia: p.FECHA, hora: p.HORA, enlace: enlaceGrupo(p.ID_LIGA, 'aplazado') });
        ventana('<h2 id="lg-vt">Mensaje para el grupo</h2><p class="u-nota">Para las capitanas: ' + texto(ligaCompleta(p.ID_LIGA)) + '.</p>' + htmlGrupo(m) + botones('<button type="button" class="u-btn u-btn-texto" data-cerrar>Cerrar</button>'), function () {
          vent.onclick = function (e) { var b = e.target.closest('[data-copiar-msg]'); if (b) copiarMsg(b.getAttribute('data-copiar-msg')); };
        });
      }
      function avisar(cambios, guardando, ok, o) {
        o = o || {};
        var grupo = grupoCambios(cambios);
        var eqs = equiposDe(cambios.map(function (c) { return c.p; })), fallo = false;
        var apuntar = function (eq, si) {
          if (!o.aviso) return;
          o.aviso.then(function (id) {
            if (!id) return;
            ctx.llamar('ligas_no_pueden_avisada', [{ aviso: String(id), equipo: eq, avisada: si }]).then(function () {
              pendAvisar.forEach(function (x) { if (String(x.aviso) === String(id)) x.por_avisar = (x.por_avisar || []).filter(function (e) { return e !== eq; }).concat(si ? [] : [eq]); });
            }, function (e) { if (ctx.abierta()) ctx.aviso('No se ha apuntado que está avisada: ' + limpio(e)); });
          }, nada);
        };
        var mensaje = function (eq, capitana) {
          var suyos = cambios.filter(function (c) { return c.p.ID_INSCRIPCION_LOCAL === eq || c.p.ID_INSCRIPCION_VISITANTE === eq; }), l = M.ix.liga[suyos[0].p.ID_LIGA];
          var cuando = function (x) { return { dia: x.FECHA, hora: x.HORA, campo: campoLargo(x.ID_CAMPO) }; };
          return textoAviso({ capitana: capitana, liga: 'la ' + (l ? nomComp(M.ix.comp[l.ID_COMPETICION]) + ' (' + l.NOMBRE + ')' : 'liga'),
            partidos: suyos.map(function (c) { return { titulo: titulo(c.p), jornada: c.p.JORNADA, antes: cuando(c.antes), ahora: cuando(c.nuevo), recupera: !!c.recupera }; }) });
        };
        var lista = function (caps) {
          return '<ul class="lg-capitanas">' + eqs.map(function (eq) {
            var c = caps ? caps[eq] || {} : {}, m = mensaje(eq, c.A_QUIEN || c.NOMBRE), grupo = c.VIA === 'Grupo', enlace = grupo ? '' : wa(c.TELEFONO, m);
            return '<li><label class="u-check"><input type="checkbox" data-avisada="' + texto(eq) + '"><span class="lg-eqt">' + punto(eq) + '<span><b>' + texto(equipo(eq)) + '</b>' +
              '<small>' + texto(!caps ? 'Buscando a su capitana…' : c.NOMBRE ? (c.A_QUIEN || c.NOMBRE) + (c.TELEFONO ? ', ' + c.TELEFONO : grupo ? '' : ', sin teléfono') : 'Sin capitana en la inscripción') + '</small>' +
              // T1168 · Con capitana menor: en el grupo si su tutor da permiso; si no, a la persona adulta del equipo.
              (NOTA_VIA[c.VIA] ? '<small>' + NOTA_VIA[c.VIA] + '</small>' : '') + '</span></span></label>' +
              (enlace ? '<a class="u-btn" href="' + texto(enlace) + '" target="_blank" rel="noopener" data-wa="' + texto(eq) + '">WhatsApp</a>' : grupo ? '<button type="button" class="u-btn" data-wa="' + texto(eq) + '" data-copiar-msg="' + texto(m) + '">Copiar para el grupo</button>' : '') + '<p class="lg-msg">' + texto(m).replace(/\*([^*\n]+)\*/g, '<b>$1</b>') + '</p></li>';
          }).join('') + '</ul>';
        };
        ventana('<h2 id="lg-vt">Avisa a las capitanas</h2><p class="lg-avisar-ya" role="status" id="lg-guardado"><b>' + (o.reabrir ? 'Falta avisar a alguna capitana' : 'Guardando el cambio…') + '</b><span>' +
          (o.reabrir ? 'Avisa a cada una de lo que cambia y márcala cuando lo hayas hecho.' : 'Mientras, avisa a cada capitana de lo que cambia y márcala cuando lo hayas hecho.') + '</span></p>' +
          '<div id="lg-caps">' + lista(null) + '</div>' + (grupo ? '<details class="lg-gr-mas" id="lg-gr"><summary>Mensaje para el grupo de la liga</summary>' + htmlGrupo(grupo) + '</details>' : '') + botones('<button type="button" class="u-btn u-btn-accion" id="lg-hecho">Cerrar</button>'), function () {
          var marcadas = {}, avisado = false;
          (o.yaAvisadas || []).forEach(function (eq) { marcadas[eq] = 1; var c = vent.querySelector('[data-avisada="' + eq + '"]'); if (c) c.checked = true; });
          vent.onclick = function (e) { var gm = e.target.closest('#lg-gr [data-copiar-msg]'); if (gm) { copiarMsg(gm.getAttribute('data-copiar-msg')); return; } var a = e.target.closest('[data-wa]'); if (a) { if (a.hasAttribute('data-copiar-msg')) copiarMsg(a.getAttribute('data-copiar-msg')); var eq = a.getAttribute('data-wa'), c = vent.querySelector('[data-avisada="' + eq + '"]'); if (c) { if (!c.checked) apuntar(eq, true); c.checked = true; marcadas[eq] = 1; } } };
          vent.onchange = function (e) { var c = e.target.closest('[data-avisada]'); if (c) { marcadas[c.getAttribute('data-avisada')] = c.checked ? 1 : 0; apuntar(c.getAttribute('data-avisada'), c.checked); } };
          T.leer(['CONTACTOS_CAPITANAS']).then(function () {
            var caja = vent.querySelector('#lg-caps');
            if (!caja || fallo) return;
            caja.innerHTML = lista(indice(T.filas('CONTACTOS_CAPITANAS'), 'ID_INSCRIPCION_EQUIPO'));
            Object.keys(marcadas).forEach(function (k) { var c = caja.querySelector('[data-avisada="' + k + '"]'); if (c) c.checked = !!marcadas[k]; });
          }, function (e) { var caja = vent.querySelector('#lg-caps'); if (caja) caja.insertAdjacentHTML('afterbegin', '<p class="u-nota">No se han podido leer las capitanas: ' + texto(limpio(e)) + '. Los mensajes sí están.</p>'); });
          guardando.then(function () { var g = vent.querySelector('#lg-guardado'); if (o.reabrir) return; if (g) g.querySelector('b').textContent = ok; else if (ctx.abierta()) ctx.aviso(ok); }, function (e) {
            fallo = true;
            var g = vent.querySelector('#lg-guardado');
            if (!g) return;
            g.className = 'lg-avisar-ya lg-avisar-mal';
            g.innerHTML = '<b>No se ha guardado el cambio.</b><span>' + texto(limpio(e)) + ' Los partidos siguen como estaban: no avises a nadie.</span>';
            vent.querySelector('#lg-caps').innerHTML = '';
            if (vent.querySelector('#lg-gr')) vent.querySelector('#lg-gr').remove();
          });
          antesDeCerrar = function () {
            var faltan = fallo ? 0 : [].filter.call(vent.querySelectorAll('[data-avisada]'), function (c) { return !c.checked; }).length;
            if (!faltan || avisado) return true;
            avisado = true;
            verError(['Te ' + (faltan === 1 ? 'queda 1 capitana' : 'quedan ' + faltan + ' capitanas') + ' por avisar. ' +
              (o.aviso ? 'Si cierras, te saldrá' + (faltan === 1 ? '' : 'n') + ' en Hoy hasta que ' + (faltan === 1 ? 'la' : 'las') + ' marques; vuelve a pulsar para cerrar.' : 'Si ya lo has hecho por otro lado, vuelve a pulsar para cerrar.')]);
            return false;
          };
          vent.querySelector('#lg-hecho').onclick = function () { cerrar(); };
        });
      }
      /** Mover un partido a otro hueco de su liga el mismo día (las opciones, de la base); si lo ocupa otro de la liga, se intercambian. */
      function formMover(p) {
        ventana('<h2 id="lg-vt">Mover dentro del día</h2><p class="u-nota">' + texto(titulo(p) + ', el ' + fechaDia(p.FECHA).toLowerCase() + ': ahora a las ' + p.HORA + ' en ' + campo(p.ID_CAMPO)) + '</p>' +
          '<p class="lg-regla">Solo a los campos reservados para ' + texto(ligaCompleta(p.ID_LIGA)) + ' esta temporada. Si eliges uno ocupado, los dos partidos se intercambian. Cada partido se lleva el árbitro de su campo y hora nuevos.</p>' +
          '<div id="lg-huecos">' + esqueletoLista(4, 'Buscando huecos…') + '</div><div id="lg-conf" class="lg-conf"></div>' +
          botones('<button type="button" class="u-btn u-btn-accion" id="lg-guardar" disabled>Mover el partido</button><button type="button" class="u-btn" data-cerrar>Cancelar</button>'), function () {
          var hs = [];
          ctx.llamar('ligas_huecos_mover', [{ partido: p.ID }]).then(function (r) {
            hs = r || [];
            var caja = vent.querySelector('#lg-huecos');
            if (!caja) return;
            caja.innerHTML = hs.length ? '<div class="lg-huecos" role="radiogroup" aria-label="Hueco">' + hs.map(function (x, i) {
              var otro = x.otro && T.fila('PARTIDOS', x.otro), que = { actual: 'Ahora está aquí', libre: 'Libre', cambio: 'Se intercambia con ' + (otro ? titulo(otro) : 'otro partido'), ocupado: 'Ocupado' + (otro ? ': ' + titulo(otro) : ' por otra liga'),
                // T0328 · su campo está cerrado ese día (obras…): no se elige
                cerrado: x.motivo ? x.motivo.charAt(0).toUpperCase() + x.motivo.slice(1) : 'Cerrado ese día' }[x.estado];
              return '<button type="button" role="radio" aria-checked="false" data-h="' + i + '"' + (x.estado === 'actual' || x.estado === 'ocupado' || x.estado === 'cerrado' ? ' disabled' : '') + ' class="lg-h lg-h-' + x.estado + '">' +
                '<b class="u-cifra">' + texto(x.hora) + '</b><span>' + texto(campoLargo(x.campo)) + '</span><small>' + texto(que) + '</small></button>';
            }).join('') + '</div>' : '<p class="u-vacio">Esta liga no tiene horarios para ese día: no se puede mover.</p>';
          }, function (e) { verError([limpio(e)]); });
          vent.onclick = function (e) {
            var b = e.target.closest('[data-h]');
            if (!b || b.disabled) return;
            [].forEach.call(vent.querySelectorAll('[data-h]'), function (x) { x.setAttribute('aria-checked', x === b ? 'true' : 'false'); });
            var x = hs[Number(b.getAttribute('data-h'))], otro = x.otro && T.fila('PARTIDOS', x.otro);
            var cambios = [{ p: p, antes: foto(p), nuevo: { FECHA: p.FECHA, HORA: x.hora, ID_CAMPO: x.campo } }];
            if (otro) cambios.push({ p: otro, antes: foto(otro), nuevo: foto(p) });
            vent.querySelector('#lg-conf').innerHTML = htmlCambios(cambios);
            var g = vent.querySelector('#lg-guardar');
            g.disabled = false; g.textContent = otro ? 'Intercambiar los dos partidos' : 'Mover el partido';
            g.onclick = function () {
              var h = guardar('ligas_mover', { partido: p.ID, hueco: x.hueco }, { tabla: 'PARTIDOS', id: p.ID, cambios: { HORA: x.hora, ID_CAMPO: x.campo, ID_HUECO: x.hueco } });
              h.catch(nada);
              avisar(cambios, h, otro ? 'Partidos intercambiados.' : 'Partido movido.');
            };
          };
        });
      }
      /* ---------- T0831 · «No pueden a esta hora» ---------- */

      /**
       * Un equipo no puede a la hora de su partido: se elige cuál, a qué horas sí puede, el motivo y si vale para todos los
       * días de su liga; la base propone con qué partido de la jornada intercambiar la hora, por turno (ligas_no_pueden_opciones:
       * primero el que menos veces ha jugado a esa hora), y al aceptar lo intercambia (ligas_no_pueden) y se avisa a las cuatro
       * capitanas por WhatsApp. Los equipos no ven quién lo pidió: el mensaje solo dice lo que cambia.
       */
      function formNoPueden(p, antes) {
        antes = antes || {};
        var L = p.ID_INSCRIPCION_LOCAL, V = p.ID_INSCRIPCION_VISITANTE, dia = DIAS[(deIso(p.FECHA) || new Date()).getDay()];
        var horas = T.filas('HUECOS').filter(function (h) { return String(h.ID_LIGA) === String(p.ID_LIGA) && String(h.DIA_SEMANA) === dia; })
          .map(function (h) { return String(h.HORA || '').slice(0, 5); }).filter(function (h, i, l) { return h && h !== p.HORA && l.indexOf(h) === i; }).sort();
        var eq = antes.equipo || '', si = antes.horas || horas.slice();
        var radio = function (ie) {
          return '<button type="button" role="radio" class="lg-h" data-eq="' + texto(ie) + '" aria-checked="' + (eq === ie) + '"><b>' + texto(equipo(ie)) + '</b></button>';
        };
        ventana('<h2 id="lg-vt">No pueden a esta hora</h2><p class="u-nota">' + texto(titulo(p) + ', ' + fechaLarga(p.FECHA) + ' a las ' + p.HORA) + '</p>' +
          '<div class="n-grupo"><span class="u-etiqueta" id="lg-np-eq">¿Qué equipo no puede?</span><div class="lg-huecos" role="radiogroup" aria-labelledby="lg-np-eq">' + radio(L) + radio(V) + '</div></div>' +
          (horas.length ? '<div class="n-grupo"><span class="u-etiqueta">¿A qué horas sí pueden?</span><div class="lg-np-horas">' + horas.map(function (h) {
            return '<label class="u-check"><input type="checkbox" data-hora="' + texto(h) + '"' + (si.indexOf(h) >= 0 ? ' checked' : '') + '><span class="u-cifra">' + texto(h) + '</span></label>';
          }).join('') + '</div><p class="u-nota">Solo se proponen partidos de esas horas.</p></div>' : '') +
          campoF('Motivo', '<input type="text" id="lg-np-motivo" maxlength="200" value="' + texto(antes.motivo || '') + '">') +
          '<p class="u-nota lg-np-ayuda">Opcional. Solo lo ve el staff.</p>' +
          '<label class="u-check lg-np-todos"><input type="checkbox" id="lg-np-todos"' + (antes.todos ? ' checked' : '') + '><span>Vale para todos los ' + texto(dia.toLowerCase()) + (/s$/.test(dia) ? '' : 's') +
            '<small>No se les volverá a proponer las ' + texto(p.HORA) + ' esta temporada.</small></span></label>' +
          botones('<button type="button" class="u-btn u-btn-accion" id="lg-guardar">Ver intercambios</button><button type="button" class="u-btn" data-cerrar>Cancelar</button>'), function () {
          vent.onclick = function (e) {
            var b = e.target.closest('[data-eq]');
            if (b) { eq = b.getAttribute('data-eq'); [].forEach.call(vent.querySelectorAll('[data-eq]'), function (x) { x.setAttribute('aria-checked', x === b ? 'true' : 'false'); }); verError([]); return; }
            if (e.target.closest('#lg-guardar')) {
              si = [].filter.call(vent.querySelectorAll('[data-hora]'), function (c) { return c.checked; }).map(function (c) { return c.getAttribute('data-hora'); });
              var mal = [];
              if (!eq) mal.push('Elige qué equipo no puede.');
              if (horas.length && !si.length) mal.push('Marca al menos una hora a la que sí pueden.');
              if (mal.length) { verError(mal); return; }
              opcionesNoPueden(p, { equipo: eq, horas: si, motivo: val('lg-np-motivo'), todos: vent.querySelector('#lg-np-todos').checked });
            }
          };
        });
      }
      /** Paso 2: los partidos con los que intercambiar, por turno; al elegir uno, qué cambia y «Intercambiar». */
      function opcionesNoPueden(p, q) {
        var dia = DIAS[(deIso(p.FECHA) || new Date()).getDay()].toLowerCase();
        ventana('<h2 id="lg-vt">Con quién intercambiar</h2><p class="u-nota">' + texto('Las ' + p.HORA + ' le tocarían a otro partido de la jornada. ' + equipo(q.equipo) + ' pueden a las ' + (q.horas.length ? lista2(q.horas) : 'demás horas') + '.') + '</p>' +
          '<div id="lg-np-ops">' + esqueletoLista(3, 'Buscando partidos…') + '</div><div id="lg-conf" class="lg-conf"></div>' +
          botones('<button type="button" class="u-btn u-btn-accion" id="lg-guardar" disabled>Intercambiar</button><button type="button" class="u-btn" id="lg-np-volver">Volver</button>'), function () {
          var ops = [];
          ctx.llamar('ligas_no_pueden_opciones', [{ partido: p.ID, equipo: q.equipo, horas: q.horas }]).then(function (r) {
            ops = (r && r.opciones) || [];
            var caja = vent.querySelector('#lg-np-ops');
            if (!caja) return;
            var bien = ops.filter(function (x) { return !x.no; }), mal = ops.filter(function (x) { return x.no; });
            var veces = function (x) { return 'A las ' + p.HORA + ' han ido ' + (x.veces[0] === x.veces[1] ? x.veces[0] + ' veces cada uno' : x.veces[0] + ' y ' + x.veces[1] + ' veces') + ' de ' + Math.max(x.de[0], x.de[1]); };
            var porque = function (x) {
              return x.no.motivo === 'nunca_puede' ? equipo(x.no.equipo) + ' no pueden a las ' + x.no.hora + ' ningún ' + dia + '.' : 'No está en un horario de la liga.';
            };
            caja.innerHTML = (bien.length ? '<div class="lg-huecos lg-una" role="radiogroup" aria-label="Partido con el que intercambiar">' + bien.map(function (x) {
              var o = T.fila('PARTIDOS', x.otro) || {};
              return '<button type="button" role="radio" aria-checked="false" class="lg-h" data-op="' + texto(x.otro) + '"><b>' + texto(titulo(o)) + (x.propuesta ? ' <span class="u-chip">Les toca</span>' : '') + '</b>' +
                '<span>' + texto('Ahora a las ' + x.hora + ' en ' + campo(x.campo)) + '</span><small>' + texto(veces(x)) + '</small></button>';
            }).join('') + '</div>' : '<div class="lg-avisar-ya"><b>No hay ningún partido con el que intercambiar</b><span>' +
              texto(ops.length ? 'Los de esas horas no pueden a las ' + p.HORA + '.' : 'No hay ningún otro partido de la jornada a esas horas.') + ' Puedes moverlo a un hueco libre o aplazarlo.</span></div>') +
            (mal.length ? '<h3 class="lg-sub">No se proponen</h3><ul class="lg-np-no">' + mal.map(function (x) {
              return '<li><b>' + texto(titulo(T.fila('PARTIDOS', x.otro) || {})) + '.</b> ' + texto(porque(x)) + '</li>';
            }).join('') + '</ul>' : '');
            if (!bien.length && det(p).MOVER) vent.querySelector('.n-botones').insertAdjacentHTML('afterbegin', '<button type="button" class="u-btn" data-mover>Mover dentro del día</button>');
            var b1 = caja.querySelector('[data-op]'); if (b1) b1.click();
          }, function (e) { var caja = vent.querySelector('#lg-np-ops'); if (caja) caja.innerHTML = ''; verError([limpio(e)]); });
          vent.onclick = function (e) {
            if (e.target.closest('#lg-np-volver')) { formNoPueden(p, q); return; }
            if (e.target.closest('[data-mover]')) { formMover(p); return; }
            var b = e.target.closest('[data-op]');
            if (!b) return;
            [].forEach.call(vent.querySelectorAll('[data-op]'), function (x) { x.setAttribute('aria-checked', x === b ? 'true' : 'false'); });
            var x = ops.filter(function (y) { return y.otro === b.getAttribute('data-op'); })[0], otro = T.fila('PARTIDOS', x.otro);
            var cambios = [{ p: p, antes: foto(p), nuevo: { FECHA: p.FECHA, HORA: x.hora, ID_CAMPO: x.campo } }, { p: otro, antes: foto(otro), nuevo: foto(p) }];
            vent.querySelector('#lg-conf').innerHTML = htmlCambios(cambios);
            var g = vent.querySelector('#lg-guardar');
            g.disabled = false;
            g.onclick = function () {
              var h = guardar('ligas_no_pueden', { partido: p.ID, equipo: q.equipo, otro: x.otro, todos: !!q.todos, motivo: q.motivo || null },
                { tabla: 'PARTIDOS', id: p.ID, cambios: { HORA: x.hora, ID_CAMPO: x.campo, ID_HUECO: x.hueco } });
              h.catch(nada);
              var id = h.then(function (r) {
                if (r && r.aviso) pendAvisar.push({ aviso: r.aviso, partido: p.ID, otro: x.otro, equipo: q.equipo, hora: p.HORA, antes: {}, por_avisar: equiposDe([p, otro]) });
                if (q.todos) delete nunca[p.ID_LIGA];
                return r && r.aviso;
              });
              avisar(cambios, h, 'Partidos intercambiados.', { aviso: id });
            };
          };
        });
      }
      function lista2(xs) { return xs.length > 1 ? xs.slice(0, -1).join(', ') + ' y ' + xs[xs.length - 1] : xs[0] || ''; }

      /** T0831 · Los cambios de hora con capitanas por avisar (de quien gestiona) y los equipos que nunca pueden a una hora (por liga). */
      var pendAvisar = [], nunca = {};
      function leerPendientes() {
        if (publica || soloArbitro) return Promise.resolve();
        return ctx.llamar('ligas_no_pueden_pendientes', [{}]).then(function (r) { pendAvisar = r || []; }, function () { pendAvisar = []; });
      }
      function pendienteDe(idP) { return pendAvisar.filter(function (x) { return (x.partido === idP || x.otro === idP) && (x.por_avisar || []).length; })[0]; }
      /** Vuelve a abrir la lista de capitanas de un cambio ya hecho, con las que faltan sin marcar. */
      function avisarPendiente(aviso) {
        var x = pendAvisar.filter(function (y) { return String(y.aviso) === String(aviso); })[0];
        if (!x) return false;
        var ps = [T.fila('PARTIDOS', x.partido), T.fila('PARTIDOS', x.otro)].filter(Boolean);
        if (ps.length < 2) return false;
        var de = function (q) { var a = (x.antes || {})[q.ID]; return a ? { FECHA: q.FECHA, HORA: a.HORA, ID_CAMPO: a.ID_CAMPO } : foto(q); };
        var cambios = ps.map(function (q) { return { p: q, antes: de(q), nuevo: foto(q) }; });
        var ya = equiposDe(ps).filter(function (e) { return (x.por_avisar || []).indexOf(e) < 0; });
        avisar(cambios, Promise.resolve(), '', { aviso: Promise.resolve(x.aviso), yaAvisadas: ya, reabrir: true });
        return true;
      }
      /** En la ficha del equipo: a qué horas no puede nunca (quien lleva la liga), con «Quitar». */
      function htmlNunca(e) {
        var l = nunca[e.ID_LIGA];
        if (!l) return '';
        var suyas = l.filter(function (x) { return x.equipo === e.ID; });
        if (!suyas.length) return '';
        var dia = (T.filas('HUECOS').filter(function (h) { return String(h.ID_LIGA) === String(e.ID_LIGA); })[0] || {}).DIA_SEMANA;
        return '<h3 class="lg-sub">Horas a las que no puede</h3><ul class="lg-np-no">' + suyas.map(function (x) {
          return '<li class="lg-np-nunca"><span><b class="u-cifra">' + texto(x.hora) + '</b> ' + texto((dia ? 'ningún ' + String(dia).toLowerCase() : 'ningún día de la liga') + (x.motivo ? ': ' + x.motivo : '') + '.') + '</span>' +
            '<button type="button" class="u-btn u-btn-texto" data-nunca-quitar="' + texto(x.hora) + '">Quitar la hora</button></li>';
        }).join('') + '</ul>';
      }
      function leerNunca(idL) {
        if (nunca[idL]) return Promise.resolve();
        return ctx.llamar('ligas_nunca_pueden', [{ liga: idL }]).then(function (r) { nunca[idL] = r || []; });
      }
      /** Intercambiar la fecha de una jornada con otra de la liga (las que se pueden, de la vista JORNADAS). */
      function formJornadas(a) {
        var idL = M.actual.liga.ID, A = M.ix.jor[idL + '·' + a], ps = partidosLiga(idL);
        var otras = T.filas('JORNADAS').filter(function (j) { return j.ID_LIGA === idL && num(j.JORNADA) !== a; }).sort(function (x, y) { return num(x.JORNADA) - num(y.JORNADA); });
        var si = otras.filter(function (j) { return j.MOVIBLE; }), no = otras.filter(function (j) { return !j.MOVIBLE; }), porQue = {};
        no.forEach(function (j) { (porQue[j.MOTIVO] = porQue[j.MOTIVO] || []).push('J' + j.JORNADA); });
        var deJ = function (n) { return ps.filter(function (p) { return num(p.JORNADA) === n && FUERA.indexOf(p.ESTADO) < 0 && !p.ID_PARTIDO_ORIGEN; }); };
        ventana('<h2 id="lg-vt">Intercambiar la fecha de la jornada ' + a + '</h2><p class="u-nota">' + texto(ligaCompleta(idL) + ': jornada ' + a + ', el ' + fechaLarga(A.FECHA)) + '</p>' +
          '<p class="lg-regla">Los partidos de las dos jornadas cambian de día y se quedan en su hora y su campo, con el árbitro que tiene ese campo a esa hora. Solo jornadas sin jugar, de hoy en adelante y en un solo día.</p>' +
          (si.length ? '<div class="lg-huecos" role="radiogroup" aria-label="Jornada">' + si.map(function (j) {
            return '<button type="button" role="radio" aria-checked="false" data-j="' + num(j.JORNADA) + '" class="lg-h"><b>J' + num(j.JORNADA) + '</b><span>' + texto(fechaDia(j.FECHA)) + '</span><small>' + texto(especial(j.FECHA)) + '</small></button>';
          }).join('') + '</div>' : '<p class="u-vacio">No hay ninguna otra jornada con la que se pueda intercambiar.</p>') +
          (no.length ? '<p class="u-nota">' + texto(Object.keys(porQue).map(function (k) { return porQue[k].join(', ') + ': ' + k; }).join('. ')) + '.</p>' : '') +
          '<div id="lg-conf" class="lg-conf"></div>' + botones('<button type="button" class="u-btn u-btn-accion" id="lg-guardar" disabled>Intercambiar las fechas</button><button type="button" class="u-btn" data-cerrar>Cancelar</button>'), function () {
          vent.onclick = function (e) {
            var b = e.target.closest('[data-j]');
            if (!b) return;
            [].forEach.call(vent.querySelectorAll('[data-j]'), function (x) { x.setAttribute('aria-checked', x === b ? 'true' : 'false'); });
            var bj = Number(b.getAttribute('data-j')), B = M.ix.jor[idL + '·' + bj];
            var cambios = deJ(a).map(function (p) { return { p: p, antes: foto(p), nuevo: { FECHA: B.FECHA, HORA: p.HORA, ID_CAMPO: p.ID_CAMPO } }; })
              .concat(deJ(bj).map(function (p) { return { p: p, antes: foto(p), nuevo: { FECHA: A.FECHA, HORA: p.HORA, ID_CAMPO: p.ID_CAMPO } }; }));
            vent.querySelector('#lg-conf').innerHTML = '<p class="lg-regla"><b>J' + a + '</b> pasa al ' + texto(fechaDia(B.FECHA).toLowerCase()) + ' y <b>J' + bj + '</b> al ' + texto(fechaDia(A.FECHA).toLowerCase()) + '.</p>' + htmlCambios(cambios);
            var g = vent.querySelector('#lg-guardar');
            g.disabled = false;
            g.onclick = function () {
              var h = guardar('ligas_jornadas', { liga: idL, a: a, b: bj }, { tabla: 'PARTIDOS', id: cambios[0].p.ID, cambios: { FECHA: B.FECHA } });
              h.catch(nada);
              S.fecha = B.FECHA;
              avisar(cambios, h, 'Jornadas ' + a + ' y ' + bj + ' intercambiadas.');
            };
          };
        });
      }
      /**
       * Recuperar aplazados en huecos libres: se marcan los partidos, se elige un día (los que da la base, con por qué no se
       * puede) y, para cada uno, su hueco entre los libres (propuesto: el siguiente por hora). Es un partido nuevo; el aplazado se queda.
       */
      function formRecuperar(idL, elegidos) {
        var pend = partidosLiga(idL).filter(function (p) { return det(p).RECUPERAR; }).sort(function (a, b) { return num(a.JORNADA) - num(b.JORNADA) || orden(cuando(a), cuando(b)); });
        if (!pend.length) return;
        var marcados = {}, dias = [], dia = null, horas = {};
        pend.forEach(function (p) { marcados[p.ID] = elegidos ? elegidos.indexOf(p.ID) >= 0 : num(p.JORNADA) === num(pend[0].JORNADA); });
        var hasta = M.tempo && M.tempo.FECHA_FIN ? M.tempo.FECHA_FIN : sumarDias(hoy(), 180);
        ventana('<h2 id="lg-vt">Recuperar aplazados</h2><p class="u-nota">' + texto(ligaCompleta(idL)) + '</p>' +
          '<p class="lg-regla">Solo en los campos reservados para la liga esta temporada. Eliges el día y, para cada partido, su hora y su campo entre los libres. El aplazado se queda como estaba y la recuperación es un partido nuevo.</p>' +
          '<h3 class="lg-sub">1. Qué partidos</h3><div class="lg-rec-ps">' + pend.map(function (p) {
            return '<label class="u-check"><input type="checkbox" data-rec="' + texto(p.ID) + '"' + (marcados[p.ID] ? ' checked' : '') + '><span class="lg-eqt"><span><b>' + texto(nomJornada(p, true) + ': ' + titulo(p)) + '</b>' +
              '<small>' + texto('Era el ' + minus(cuandoDonde(p)) + (p.MOTIVO ? '. ' + p.MOTIVO : '')) + '</small></span></span></label>';
          }).join('') + '</div><h3 class="lg-sub">2. Qué día</h3><div id="lg-rec-dias"></div><div id="lg-conf" class="lg-conf"></div>' +
          botones('<button type="button" class="u-btn u-btn-accion" id="lg-guardar" disabled>Recuperar</button><button type="button" class="u-btn" data-cerrar>Cancelar</button>'), function () {
          var sel = function () { return pend.filter(function (p) { return marcados[p.ID]; }); };
          var vez = 0;
          function pedirDias() {
            var caja = vent.querySelector('#lg-rec-dias'), ids = sel().map(function (p) { return p.ID; }), esta = ++vez;
            dia = null; horas = {}; confirmar();
            if (!ids.length) { caja.innerHTML = '<p class="u-vacio">Marca al menos un partido.</p>'; return; }
            caja.innerHTML = esqueletoLista(4, 'Buscando días…');
            ctx.llamar('ligas_dias_recuperar', [{ partidos: ids, desde: hoy(), hasta: hasta, max: 9 }]).then(function (r) {
              if (esta !== vez || !vent.contains(caja)) return;
              dias = (r || []).slice().sort(function (a, b) { return (a.ok ? 0 : 1) - (b.ok ? 0 : 1) || (a.sin_partidos ? 0 : 1) - (b.sin_partidos ? 0 : 1) || orden(a.fecha, b.fecha); });
              caja.innerHTML = dias.length ? '<div class="lg-huecos" role="radiogroup" aria-label="Día">' + dias.map(function (x, i) {
                return '<button type="button" role="radio" aria-checked="false" data-dia="' + i + '"' + (x.ok ? '' : ' disabled') + ' class="lg-h' + (x.ok && x.sin_partidos ? ' lg-h-libre' : '') + '">' +
                  '<b>' + texto(fechaDia(x.fecha)) + '</b><span>' + texto(x.ok ? x.libres.length + (x.libres.length === 1 ? ' hueco libre' : ' huecos libres') : 'No se puede') + '</span>' +
                  '<small>' + texto(x.ok ? (x.sin_partidos ? 'La liga no juega: día para recuperar' : 'La liga ya juega ese día') : x.equipo ? equipo(x.equipo) + ' ya juega ese día' : x.motivo) + '</small></button>';
              }).join('') + '</div>' : '<p class="u-vacio">La liga no tiene horarios: no se puede recuperar aquí.</p>';
            }, function (e) { if (esta === vez) caja.innerHTML = '<p class="u-error">' + texto(limpio(e)) + '</p>'; });
          }
          function confirmar() {
            var g = vent.querySelector('#lg-guardar'), conf = vent.querySelector('#lg-conf'), ps = sel();
            if (!dia || !ps.length) { conf.innerHTML = ''; g.disabled = true; g.textContent = 'Recuperar'; return; }
            var hi = indice(dia.libres, 'hueco'), usados = {}, repetido = false;
            dia.propuesta.forEach(function (a) { if (!horas[a.partido]) horas[a.partido] = a.hueco; });
            ps.forEach(function (p) { if (usados[horas[p.ID]]) repetido = true; usados[horas[p.ID]] = 1; });
            var cambios = ps.map(function (p) { var h = hi[horas[p.ID]]; return { p: p, hueco: h.hueco, recupera: true, antes: foto(p), nuevo: { FECHA: dia.fecha, HORA: h.hora, ID_CAMPO: h.campo } }; });
            conf.innerHTML = '<h3 class="lg-sub">3. A qué hora</h3><div class="lg-rec-horas">' + ps.map(function (p) {
              return '<label class="u-campo"><span class="u-etiqueta">' + texto(titulo(p) + ' (J' + p.JORNADA + ')') + '</span><select data-hora="' + texto(p.ID) + '">' +
                opciones(dia.libres.map(function (h) { return [h.hueco, h.hora + ' en ' + campoLargo(h.campo)]; }), horas[p.ID]) + '</select></label>';
            }).join('') + '</div>' + (repetido ? '<p class="lg-pav lg-pav-ficha lg-av-no">Dos partidos no pueden ir al mismo hueco: cambia la hora de uno.</p>' : htmlCambios(cambios));
            g.disabled = repetido;
            g.textContent = 'Recuperar ' + (ps.length === 1 ? 'el partido' : 'los ' + ps.length + ' partidos') + ' el ' + fechaDia(dia.fecha).toLowerCase();
            g.onclick = function () {
              var h = guardar('ligas_recuperar', { fecha: dia.fecha, asignaciones: cambios.map(function (c) { return { partido: c.p.ID, hueco: c.hueco }; }) });
              avisar(cambios, h, cambios.length === 1 ? 'Partido recuperado.' : cambios.length + ' partidos recuperados.');
            };
          }
          vent.onchange = function (e) {
            var c = e.target;
            if (c.hasAttribute('data-hora')) { horas[c.getAttribute('data-hora')] = c.value; confirmar(); }
            else if (c.hasAttribute('data-rec')) { marcados[c.getAttribute('data-rec')] = c.checked; pedirDias(); }
          };
          vent.onclick = function (e) {
            var b = e.target.closest('[data-dia]');
            if (!b || b.disabled) return;
            [].forEach.call(vent.querySelectorAll('[data-dia]'), function (x) { x.setAttribute('aria-checked', x === b ? 'true' : 'false'); });
            dia = dias[Number(b.getAttribute('data-dia'))]; horas = {}; confirmar();
          };
          pedirDias();
        });
      }
      /** Las sanciones que les faltan a los anulados de la liga, de una vez. */
      function apuntarSanciones() {
        var ids = partidosLiga(M.actual.liga.ID).filter(function (p) { return det(p).SIN_SANCION && det(p).GESTIONA; }).map(function (p) { return p.ID; });
        if (S.apuntando || !ids.length) return;
        S.apuntando = true; pintar();
        guardar('ligas_sanciones_faltan', { partidos: ids }).then(function (r) {
          if (ctx.abierta()) ctx.aviso(r.creadas === 1 ? 'Apuntada 1 sanción.' : 'Apuntadas ' + r.creadas + ' sanciones.');
        }, nada).then(function () { S.apuntando = false; if (ctx.abierta()) pintar(); });
      }

      /* ---------- filtros: la hoja de siempre ---------- */

      var ABIERTOS = {};
      function abrirVelo() { altaVelo.classList.add('abierto'); document.documentElement.classList.add('fv-abierta'); }
      function cerrarVelo() { altaVelo.classList.remove('abierto', 'en-hoja'); document.documentElement.classList.remove('fv-abierta'); altaForm.onsubmit = null; }
      altaVelo.addEventListener('click', function (ev) { if (ev.target === altaVelo || ev.target.closest('[data-cancelar-alta]')) cerrarVelo(); });
      altaVelo.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') { ev.stopPropagation(); cerrarVelo(); } });
      function pintarHoja() {
        preparar();
        var ligasHoja = M.lis.map(function (x) { var c = nomComp(x.comp), l = nomLiga(x.liga); return [x.liga.ID, c === l ? c : c + ': ' + l]; });
        altaForm.innerHTML = '<div class="en-hoja-cab"><h2>Filtros</h2><button type="button" class="en-hoja-x" data-cancelar-alta aria-label="Cerrar" title="Cerrar">' + ICO_CERRAR + '</button></div>' +
          (M.temporadas.length > 1 ? grupoHoja({ k: 'temp', t: 'Temporada', vs: M.temporadas.map(function (t) { return [t.ID, t.NOMBRE]; }), sel: M.tempo ? M.tempo.ID : '' }) : '') +
          (soloArbitro || enTus() ? '' : grupoHoja({ k: 'liga', t: 'Liga', vs: [conSemana ? ['', 'Todas'] : ['*', 'Todas (en Partidos)']].concat(ligasHoja), sel: M.semana ? '' : F.liga === '*' ? '*' : M.actual ? M.actual.liga.ID : '', abierto: ABIERTOS.liga, buscar: 'Buscar liga' }) +
            (staff.yo && !portal ? grupoHoja({ k: 'mios', t: 'Partidos', vs: [['', 'Todos'], ['si', mira ? 'Solo los suyos' : 'Solo los míos']], sel: F.mios ? 'si' : '' }) : '')) +
          '<div class="botones"><button type="button" class="sec" data-quitar-filtros' + (F.temp || (!soloArbitro && !enTus() && (F.liga || F.mios)) ? '' : ' disabled') + '>Quitar filtros</button><button type="submit" class="pri">Ver los partidos</button></div>';
      }
      atenderHoja(altaForm, altaVelo, {
        abiertos: ABIERTOS, pintar: pintarHoja,
        elegir: function (k, v) {
          if (k === 'temp') { F.temp = v; F.liga = ''; } else if (k === 'liga') F.liga = v; else if (k === 'mios') F.mios = v === 'si';
          S.fecha = ''; S.diaSem = ''; S.pend = ''; if (k === 'temp') S.sem = ''; if (conSemana && k === 'liga') S.tab = 'PARTIDOS';
          guardarLocal(CLAVE + '_f', { temp: F.temp, liga: F.liga, mios: F.mios }); pintar();
        },
        quitar: function () { F.temp = ''; F.liga = ''; F.mios = false; S.fecha = ''; S.sem = ''; S.diaSem = ''; S.pend = ''; guardarLocal(CLAVE + '_f', {}); pintar(); }
      });
      $('lg-fil').onclick = function () {
        Object.keys(ABIERTOS).forEach(function (k) { delete ABIERTOS[k]; });
        pintarHoja();
        altaForm.onsubmit = function (ev) { ev.preventDefault(); cerrarVelo(); };
        altaVelo.classList.add('en-hoja'); abrirVelo();
        var b = altaForm.querySelector('.en-chip[aria-pressed=true]'); if (b) b.focus();
      };
      /** T0980 · Si la hoja está abierta cuando llegan (o cambian) las ligas, se rehace con ellas sin perder lo buscado ni el foco. */
      function rehacerHoja() {
        if (altaVelo.classList.contains('abierto') && altaVelo.classList.contains('en-hoja')) repintarHoja(altaForm, pintarHoja, altaForm.contains(document.activeElement) ? '.en-chip[aria-pressed=true]' : '');
      }
      $('lg-busca').value = F.busca; // T1085
      var tBusca = 0;
      $('lg-busca').addEventListener('input', function () {
        var v = this.value; clearTimeout(tBusca);
        tBusca = setTimeout(function () { F.busca = v.trim(); if (S.tab === 'GOLEADORAS') { var r = cont.querySelector('#lg-gol-res'); if (r) { r.innerHTML = htmlGolRes(); return; } } pintar(); }, 150);
      });

      /* ---------- eventos ---------- */

      /** T1123 · Al entrar en un día o en una liga, arriba del todo y con el foco en «volver». */
      function abrirDentro() { pintar(); window.scrollTo(0, 0); var v = el.querySelector('[data-volver-semana]'); if (v) v.focus({ preventScroll: true }); }

      el.addEventListener('click', function (e) {
        var t = e.target;
        if (t.closest('[data-cerrar]')) { cerrar(); return; }
        if (velo.contains(t) || altaVelo.contains(t)) return;
        var b = t.closest('[data-tab]'); if (b) { S.tab = b.getAttribute('data-tab'); guardarLocal(CLAVE + '_tab', S.tab); pintar(); window.scrollTo(0, 0); return; }
        // T1123 · La semana: otra semana, un día, lo que está sin resolver, una liga o volver.
        b = t.closest('[data-sem]'); if (b) { var iba = b.getAttribute('aria-label'); S.sem = b.getAttribute('data-sem'); pintar(); b = iba && cont.querySelector('[aria-label="' + iba + '"]'); if (b) b.focus({ preventScroll: true }); return; }
        b = t.closest('[data-diasem]'); if (b) { S.diaSem = b.getAttribute('data-diasem'); abrirDentro(); return; }
        b = t.closest('[data-pend]'); if (b) { S.pend = b.getAttribute('data-pend'); abrirDentro(); return; }
        b = t.closest('[data-entrar]'); if (b) { F.liga = b.getAttribute('data-entrar'); S.fecha = ''; abrirDentro(); return; }
        b = t.closest('[data-volver-semana]');
        if (b) {
          if (b.getAttribute('data-volver-semana') === 'liga') { F.liga = ''; S.tab = 'PARTIDOS'; } else { S.diaSem = ''; S.pend = ''; }
          pintar(); window.scrollTo(0, 0); return;
        }
        b = t.closest('[data-fecha]'); if (b) { S.fecha = b.getAttribute('data-fecha'); pintar(); return; }
        b = t.closest('[data-dias]');
        if (b) { var tira = cont.querySelector('.lg-dias-tira'), una = tira && tira.firstElementChild; if (una) tira.scrollBy({ left: Number(b.getAttribute('data-dias')) * 3 * (una.offsetWidth + 8), behavior: 'smooth' }); return; }
        b = t.closest('[data-eqf]'); if (b) { fichaEquipo(b.getAttribute('data-eqf')); return; }
        b = t.closest('[data-jug]'); if (b) { fichaJugadora(b.getAttribute('data-jug')); return; }
        // T1244 · Árbitros y gestores: tus partidos o las ligas, lo que se pliega y el día de una liga que gestiona.
        b = t.closest('[data-vista]'); if (b) { S.vista = b.getAttribute('data-vista'); pintar(); window.scrollTo(0, 0); return; }
        b = t.closest('[data-tus]'); if (b) { var q = b.getAttribute('data-tus'), kq = q === 'actas' ? 'actasAb' : q; S[kq] = !S[kq]; pintar(); b = cont.querySelector('[data-tus="' + q + '"]'); if (b) b.focus({ preventScroll: true }); return; }
        b = t.closest('[data-pendab]'); if (b) { S.pendAb = !S.pendAb; pintar(); b = cont.querySelector('[data-pendab]'); if (b) b.focus({ preventScroll: true }); return; }
        b = t.closest('[data-irdia]'); if (b) { var ir = b.getAttribute('data-irdia').split('|'); S.vista = 'lig'; S.tab = 'PARTIDOS'; F.liga = ir[0]; S.ligaArb = ir[0]; S.fecha = ir[1]; pintar(); window.scrollTo(0, 0); return; }
        if (t.closest('[data-elegir-liga]')) { ABIERTOS.liga = true; $('lg-fil').onclick(); return; }
        b = t.closest('[data-ligarb]'); if (b) { S.ligaArb = b.getAttribute('data-ligarb'); pintar(); return; }
        b = t.closest('[data-golamb]'); if (b) { S.golAmbito = b.getAttribute('data-golamb'); guardarLocal(CLAVE + '_gol', S.golAmbito); pintar(); return; }
        b = t.closest('[data-jornadas]'); if (b) { formJornadas(Number(b.getAttribute('data-jornadas'))); return; }
        b = t.closest('[data-para-grupo]'); if (b) { paraElGrupo(M.actual.liga, b.getAttribute('data-para-grupo')); return; }
        b = t.closest('[data-accion="recuperar"]'); if (b) { formRecuperar(M.actual.liga.ID, null); return; }
        b = t.closest('[data-accion="sanciones"]'); if (b) { apuntarSanciones(); return; }
        b = t.closest('[data-accion="fasefinal"]'); if (b) { crearFaseFinal(b); return; }
        b = t.closest('[data-accion="ffquitar"]'); if (b) { quitarFaseFinal(b); return; }
        b = t.closest('[data-premio-nuevo]'); if (b) { formPremio(null, null); return; }
        b = t.closest('[data-premios-ver]'); if (b) { S.premiosTodos = !!b.getAttribute('data-premios-ver'); pintar(); return; }
        b = t.closest('[data-premios-comp]'); if (b) { S.premiosComp = ''; pintar(); return; }
        b = t.closest('[data-premio]'); if (b) { fichaPremio(b.getAttribute('data-premio')); return; }
        b = t.closest('[data-ir-actas]'); if (b) { F.liga = conSemana ? '' : '*'; F.mios = true; S.fecha = b.getAttribute('data-ir-actas'); if (conSemana) S.pend = 'actas'; pintar(); return; }
        b = t.closest('[data-p]'); if (b) ficha(b.getAttribute('data-p'));
      });
      el.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && velo.classList.contains('abierto')) cerrar();
        else if (e.key === 'Enter' && e.target.matches && e.target.matches('tr[data-premio]')) fichaPremio(e.target.getAttribute('data-premio'));
      });
      velo.addEventListener('click', function (e) { if (e.target === velo) cerrar(); });
      // Lo que cambia mientras se ve: la lista, o la ficha abierta (si no hay un formulario a medias).
      ctx.alCambiar(function (t) {
        if (TABLAS.indexOf(t) < 0 && DETALLE.indexOf(t) < 0 && TABLAS_PREMIOS.indexOf(t) < 0 && PUBLICAS.indexOf(t) < 0 && t !== 'DISPONIBILIDAD_STAFF' && t !== 'STAFF_AUSENCIAS') return;
        rehacerHoja();
        if (!velo.classList.contains('abierto')) pintar();
        else if (/^[PE]:/.test(abierta)) { preparar(); (abierta.charAt(0) === 'P' ? ficha : fichaEquipo)(abierta.slice(2)); }
      });
      // T1170 · En qué equipos juega, para abrirle su liga aunque aún no tenga partidos; si no llega, se abre sin eso.
      var yoJuego = publica ? [] : deRol('jugadora').sort();
      Promise.all([ctx.tablas.leer(leo(TABLAS).concat(DETALLE).concat(PUBLICAS).concat(conPremios ? TABLAS_PREMIOS : []).concat(publica ? [] : ['DISPONIBILIDAD_STAFF', 'STAFF_AUSENCIAS'])),
        yoJuego.length ? T.leer(['PLANTILLAS'], { partes: { PLANTILLAS: { clave: 'ID_JUGADORA:' + yoJuego.join(','), col: 'ID_JUGADORA', valores: yoJuego } } }).catch(nada) : null]).then(function () { // T0301: cuándo puede cada árbitro, solo dentro
        if (mira && !ctx.abierta()) return; // T1125: ha salido antes de que llegaran
        S.leido = true;
        preparar();
        var p = pedido && elPartido(pedido);
        if (p) { F.liga = p.ID_LIGA; S.tab = 'PARTIDOS'; S.fecha = String(p.FECHA || ''); }
        pintar(); rehacerHoja();
        if (p) ficha(pedido); else if (pedido) ctx.aviso('Ese partido ya no está en Ligas.');
        // T0831 · Desde Hoy (?avisar=…): la lista de capitanas que faltan por avisar de ese cambio de hora.
        leerPendientes().then(function () {
          if (!avisarPedido || !ctx.abierta()) { if (p && abierta === 'P:' + p.ID && pendienteDe(p.ID)) ficha(p.ID); return; }
          if (!avisarPendiente(avisarPedido) && p) ctx.aviso('Ya están todas avisadas.');
        });
      }, function (e) {
        cont.innerHTML = '<p class="u-error">No se han podido leer las ligas.</p><p class="u-nota">' + texto(limpio(e)) + ' Vuelve a abrir la sección para probar otra vez.</p>';
      });
      // En directo: un partido, un gol o una sanción que cambia en otro sitio (el acta que cierra el árbitro…).
      var directo = null, tDirecto = null;
      if (ctx.enDirecto && !ctx.enDirectoTodo) directo = ctx.enDirecto(['partidos', 'goles', 'sanciones'], function () {
        if (tDirecto) return;
        tDirecto = setTimeout(function () { tDirecto = null; if (ctx.abierta()) T.refrescar(leo(['PARTIDOS', 'GOLES', 'SANCIONES', 'CLASIFICACION', 'GOLEADORAS', 'LIGAS_RESUMEN']).concat(PUBLICAS).concat(DETALLE).concat(conPremios ? ['PREMIOS_DETALLE'] : []), true).catch(nada); }, 800);
      });
      this._cerrar = function () {
        cerrar(true); cerrarVelo();
        if (vigia) vigia.disconnect();
        el.classList.remove('kb', 'tb');
        if (directo) { directo.cerrar(); directo = null; }
        if (tDirecto) { clearTimeout(tDirecto); tDirecto = null; }
      };
    },
    cerrar: function () { if (this._cerrar) this._cerrar(); }
  });
})();
