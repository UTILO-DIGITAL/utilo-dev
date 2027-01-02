/*
 * Hoy de la plataforma de Konamigas · T0823 (K6) · clientes/konamigas/modulos/hoy de utilo-apps
 *
 * Lo primero que ve cada persona del staff al entrar, como la maqueta aprobada en T0813 (partes 1 y 5):
 * - Lo que le pide algo, de todas las secciones, por urgencia: «Lo primero» (T1007), «Atrasado», «Esta semana» (con sus partidos y las
 *   jornadas que gestiona), «Esperando a otros» y «Más adelante» (plegado). T1007: en el ordenador, a la izquierda «Lo primero» (lo que para algo de hoy o mañana, lo
 *   primero en grande con su botón) y lo atrasado (sin rojo, por sección); a la derecha, la semana, la caja y las tareas. Rojo, solo lo de «Lo primero» y lo que vence en 3
 *   días. Al tocar una fila, a su ficha (Ligas, Equipos, Camisetas, Economía, Tareas; T0864: el paso que toca de cada
 *   competición, a su tarjeta de Temporada). Muchas cosas iguales (las 102
 *   señales sin pagar de una socia), en una fila que lo dice y lleva a su lista.
 * - El árbitro sin partidos esta semana: lo dice y le da el siguiente. T1244: lo que se le debe, que lleva a su perfil.
 * - Su caja, hasta que la entrega, y sus tareas (las 5 siguientes, con «Ver todas en Tareas»).
 * - «Tu perfil» (perfil(el, ctx), en el Perfil del marco bajo su nombre; T1244, maqueta aprobada por Javi el 01/01/2027): lo que
 *   se le debe, en grande, con «Pedir el cobro por WhatsApp», y cuatro apartados que se abren dentro: «Partidos y pagos» (lo
 *   generado partido a partido, qué está sin pagar y qué cubrió cada pago), «Tu caja» (todos los movimientos), «Cuándo puedes»
 *   (las horas a las que se juega, que se tocan, y los días sueltos que no) y «Tus datos». El detalle lo da hoy_perfil.
 * - Las socias: «Ver lo que ve» otra persona, solo para mirar (su Hoy y su perfil, con una franja que no se pasa por alto). Se
 *   abre desde su ficha de Ajustes › Personas (?s=hoy&como=<persona>, T0863); en Hoy no hay lista para elegir (T0868).
 * - T0875 · A las socias, los premios por entregar: una fila por competición («Kopa di Mondo 2026: 3 premios por entregar»),
 *   en «Atrasado» si la competición acabó («Acabó hace 14 días»); si sigue, en «Más adelante». Lleva a
 *   Ligas › Premios de esa competición (maqueta aprobada por Javi el 13/12/2026, opción A).
 * - T1192 (maqueta aprobada por Javi el 31/12/2026): una sola cosa en grande, siempre: lo que para algo de hoy o mañana o, si no
 *   hay nada, lo que más lleva esperando. Lo atrasado, una caja por sección (Ligas, Equipos, Por cobrar…), una fila por tipo con
 *   la cifra delante y el dinero a la derecha; dos o tres iguales se abren ahí mismo. En rojo, solo el cuándo de lo primero.
 * Todo lo calcula la base (public.hoy, 20261207123317_hoy.sql); aquí solo se ordena y se pinta. Se pinta al momento con lo
 * guardado en este dispositivo y se pone al día por detrás. Prueba: herramientas/probar-hoy.js.
 */
(function () {
  'use strict';

  /* ======================= cálculos (sin pantalla: los prueba probar-hoy.js) ======================= */

  var DIAS = ['do', 'lu', 'ma', 'mi', 'ju', 'vi', 'sá']; // T1005 · protocolo de diseño: dos letras y en minúscula
  var DIAS_L = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  var GRUPOS = [['atrasado', 'Atrasado'], ['semana', 'Esta semana'], ['esperando', 'Esperando a otros'], ['adelante', 'Más adelante']];
  var JUNTAR = 3; // más de 3 cosas iguales en un grupo: una fila que lo dice y lleva a su lista
  /** Cómo se llama un montón de cosas iguales (tipo → [uno, varios]); lo que no está aquí, con su título. */
  var MONTON = {
    pide_acta: ['cambio pedido en un acta', 'cambios pedidos en actas'], pide_aplazar: ['equipo que pide aplazar', 'equipos que piden aplazar'], // T1254
    acta: ['acta sin cerrar', 'actas sin cerrar'], aplazado: ['aplazado sin fecha', 'aplazados sin fecha'], sin_arbitro: ['partido sin árbitro', 'partidos sin árbitro'],
    doble_arbitro: ['árbitro con partidos a la vez', 'árbitros con partidos a la vez'], doble_equipo: ['equipo con dos partidos el mismo día', 'equipos con dos partidos el mismo día'],
    sin_gestor: ['jornada sin gestor', 'jornadas sin gestor'], sancion: ['sanción sin pagar', 'sanciones sin pagar'], tarea: ['tarea', 'tareas'],
    cobro_senal: ['señal sin pagar', 'señales sin pagar'], cobro_resto: ['inscripción por cobrar', 'inscripciones por cobrar'],
    cobro_camisetas: ['camiseta por cobrar', 'camisetas por cobrar'], cobro_sancion: ['sanción sin pagar', 'sanciones sin pagar'],
    cobro_de_mas: ['pago de más', 'pagos de más'], cobro_devolver: ['devolución pendiente', 'devoluciones pendientes'],
    temporada: ['cosa por preparar en Temporada', 'cosas por preparar en Temporada'],
    premio: ['competición con premios por entregar', 'competiciones con premios por entregar'], // T0875
    avisar_cambio: ['cambio de hora sin avisar', 'cambios de hora sin avisar'], // T0831
    no_puede_dia: ['equipo que no puede y juega', 'equipos que no pueden y juegan'], // T0832
    arbitro_no_puede: ['árbitro que no puede y pita', 'árbitros que no pueden y pitan'], // T0301
    equipos_deuda_anterior: ['equipo debe de otros años', 'equipos deben de otros años'], // T0295
    // T1120 · Los avisos de Equipos que urgen (hoy.equipos)
    equipos_pocas: ['equipo con pocas jugadoras', 'equipos con pocas jugadoras'], equipos_sin_capitana: ['equipo sin capitana', 'equipos sin capitana'],
    equipos_capitana_fuera: ['equipo con la capitana de baja', 'equipos con la capitana de baja'],
    equipos_edad: ['jugadora por debajo de la edad mínima', 'jugadoras por debajo de la edad mínima'],
    equipos_misma_liga: ['jugadora en dos equipos de la misma liga', 'jugadoras en dos equipos de la misma liga'],
    equipos_tutor: ['jugadora sin la firma del tutor', 'jugadoras sin la firma del tutor'],
    equipos_sin_contacto: ['equipo sin persona adulta', 'equipos sin persona adulta'] // T1168
  };
  /**
   * T1007 · Lo que para algo de hoy o mañana (un partido sin árbitro, una jornada sin gestor, un cambio sin avisar…), con el
   * botón de lo que toca hacer; va arriba, en «Lo primero», con lo que más para en grande.
   */
  var BLOQUEA = { sin_arbitro: 'Buscar árbitro', doble_arbitro: 'Cambiar el árbitro', doble_equipo: 'Mover el partido', sin_gestor: 'Poner gestor',
    avisar_cambio: 'Avisar del cambio', no_puede_dia: 'Mover el partido', arbitro_no_puede: 'Cambiar el árbitro', pide_aplazar: 'Ver qué piden' };
  /** T1007 · El orden de las secciones en lo atrasado y cómo se llaman. */
  var SECCIONES = [['LIGAS', 'Ligas'], ['EQUIPOS', 'Equipos'], ['COBRAR', 'Por cobrar'], ['CAMISETAS', 'Camisetas'], ['ECONOMIA', 'Economía'], ['TEMPORADA', 'Temporada'], ['TAREAS', 'Tareas']];
  /** T1192 · Lo que se cobra va en «Por cobrar», no en Equipos (lo que hay que devolver, no: es al revés). */
  var COBRAR = /^(cobro_(?!de_mas|devolver)|sancion$)/;
  /** T1192 · Lo atrasado que se dice con su cifra también cuando es uno («1 acta sin cerrar»); lo demás, con su título. */
  var CON_CIFRA = /^(acta|aplazado|sancion|cobro_.*|equipos_.*)$/;
  /** T1192 · El botón de lo atrasado cuando va en grande: [uno, varios]. */
  var BOTON = [[/^aplazado$/, 'Ponerle fecha', 'Ponerles fecha'], [/^acta$/, 'Cerrar el acta', 'Cerrar las actas'], [/^pide_acta$/, 'Ver qué piden', 'Ver qué piden'], [/^sancion$/, 'Ver la sanción', 'Ver las sanciones'],
    [/^cobro_/, 'Ver el cobro', 'Ver los cobros'], [/^equipos_/, 'Ver el equipo', 'Ver los equipos'], [/^tarea$/, 'Abrir la tarea', 'Ver las tareas']];
  /** Adónde lleva un montón (la lista de su sección). */
  var LISTA = { EQUIPOS: { seccion: 'EQUIPOS', vista: 'cobros' } };

  function texto(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  /** T1006 · Un fallo dicho para ella: lo técnico no se enseña, se dice qué hacer (UN.fallo, en el núcleo). */
  function fallo(e) { return typeof window !== 'undefined' && window.UN && typeof window.UN.fallo === 'function' ? window.UN.fallo(e) : String((e && e.message) || e || ''); }
  function deIso(s) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || '')); return m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])) : null; }
  function dias(a, b) { var x = deIso(a), y = deIso(b); return x && y ? Math.round((y - x) / 864e5) : null; } // de a hasta b
  function hoyIso() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  /** «mi 9/12» */
  function diaCorto(iso) { var d = deIso(iso); return d ? DIAS[d.getUTCDay()] + ' ' + d.getUTCDate() + '/' + (d.getUTCMonth() + 1) : ''; }
  function hora(h) { return h ? String(h).slice(0, 5) : ''; }
  /** «18 €», «12,50 €» (sin decimales si no los tiene). */
  function euros(n) {
    n = Math.round(Number(n || 0) * 100) / 100 + 0; // T0852: + 0 quita el −0 (toLocaleString lo pinta «-0»)
    var ent = Math.round(n * 100) % 100 === 0;
    return n.toLocaleString('es-ES', { minimumFractionDigits: ent ? 0 : 2, maximumFractionDigits: ent ? 0 : 2, useGrouping: true }).replace(/^(-?\d)(\d{3})(?=$|,)/, '$1.$2') + ' €';
  }
  function plural(n, uno, varios) { return n + ' ' + (n === 1 ? uno : varios); }
  function mayus(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }
  function nombreMes(iso) { var d = deIso(iso); return d ? MESES[d.getUTCMonth()] : ''; }

  /**
   * Lo de la derecha de una fila: cuándo, en palabras. Lo de antes, «Hace 4 días» (ayer, hoy); lo de después, «Mañana»,
   * «El mié 9/12»; lo que vence, «Vence…». { texto, rojo }.
   */
  function cuando(a, h) {
    if (!a.cuando) return { texto: '', rojo: false };
    var d = dias(h, a.cuando), vence = /^cobro_|^tarea$|^sancion$/.test(a.tipo);
    var t;
    // T0864 · El paso de una competición: cuándo empieza.
    if (a.tipo === 'temporada') return { texto: d <= 0 ? 'Empieza hoy' : d === 1 ? 'Empieza mañana' : 'Empieza el ' + diaCorto(a.cuando), rojo: !!a.rojo };
    // T0875 · Los premios de una competición: cuándo acabó (o acaba). Lo de hace más de dos meses, por su mes.
    if (a.tipo === 'premio') return { texto: premioCuando(d, a.cuando, h), rojo: !!a.rojo };
    if (d < 0) t = vence ? (d === -1 ? 'Venció ayer' : 'Venció hace ' + (-d) + ' días') : (d === -1 ? 'Ayer' : 'Hace ' + (-d) + ' días');
    else if (d === 0) t = vence ? 'Vence hoy' : 'Hoy';
    else if (d === 1) t = vence ? 'Vence mañana' : 'Mañana';
    else t = (vence ? 'Vence el ' : 'El ') + diaCorto(a.cuando);
    if (a.hora && d >= 0) t += ', ' + hora(a.hora);
    return { texto: t, rojo: !!a.rojo };
  }

  /** «Acabó hace 14 días», «Acabó ayer», «Acabó en junio» (más de 60 días; con el año si es de otro), «Acaba hoy», «Acaba el lun 15/6». */
  function premioCuando(d, iso, h) {
    if (d > 0) return 'Acaba el ' + diaCorto(iso);
    if (d === 0) return 'Acaba hoy';
    if (d === -1) return 'Acabó ayer';
    if (d >= -60) return 'Acabó hace ' + (-d) + ' días';
    var a = deIso(iso), b = deIso(h);
    return 'Acabó en ' + nombreMes(iso) + (a && b && a.getUTCFullYear() !== b.getUTCFullYear() && dias(iso, h) > 300 ? ' de ' + a.getUTCFullYear() : '');
  }

  /** Una fila de un aviso: { id, titulo, detalle, der, rojo, ir }. El importe va en el título si lo tiene. */
  function fila(a, h) {
    var c = cuando(a, h);
    var tit = a.titulo + (a.importe != null && a.tipo !== 'pedido' && !/\d €/.test(a.titulo) ? ': ' + euros(a.importe) : '');
    return { id: a.id, tipo: a.tipo, titulo: tit, detalle: a.detalle || '', der: c.texto, rojo: c.rojo, ir: a.ir || null, cuando: a.cuando || '' };
  }

  function minus(s) { s = String(s || ''); return s.charAt(0).toLowerCase() + s.slice(1); }
  /** El equipo o la jugadora de un aviso de Equipos, o la competición de unos premios: lo de antes de «: » en su título. */
  function deQuien(a) { return String(a.titulo).split(': ')[0]; }
  /** Varias cosas iguales (xs, del mismo tipo) en una fila: su cifra (n), cómo se llaman, cuánto suman y desde cuándo. */
  function monton(xs, h) {
    var t = xs[0].tipo, nom = MONTON[t] || [xs[0].titulo, xs[0].titulo];
    var total = xs.reduce(function (s, a) { return s + (a.importe != null ? Number(a.importe) : 0); }, 0);
    var con = xs.some(function (a) { return a.importe != null; });
    var sec = (xs[0].ir || {}).seccion;
    var ir = LISTA[sec] && /^cobro_/.test(t) ? LISTA[sec] : t === 'premio' ? { seccion: 'LIGAS', pestana: 'premios' } : (sec ? { seccion: sec } : null);
    // T0875 · De los premios, el nombre de la competición; T1120 · de los avisos de Equipos, el del equipo o la jugadora; de lo
    // demás, lo primero del detalle.
    var nombres = xs.slice(0, 2).map(function (a) { return t === 'premio' || /^equipos_/.test(t) ? deQuien(a) : a.detalle ? String(a.detalle).split(',')[0] : a.titulo; });
    return {
      id: 'monton:' + t + ':' + xs[0].grupo, tipo: t, monton: xs.length, n: xs.length, nombre: xs.length === 1 ? nom[0] : nom[1], importe: con ? total : null,
      titulo: mayus(plural(xs.length, nom[0], nom[1])) + (con ? ': ' + euros(total) : ''),
      detalle: nombres.join(', ') + (xs.length > 2 ? ' y ' + (xs.length - 2) + ' más' : ''),
      der: desde(xs, h), rojo: xs.some(function (a) { return a.rojo; }), ir: ir, cuando: xs[0].cuando || ''
    };
  }

  /**
   * T1192 · Lo atrasado, una fila por tipo: con más de JUNTAR, su montón (lleva a la lista); con dos o tres, el montón con ellas
   * dentro (filas), que se abre ahí mismo y cada una lleva a su ficha; con una, ella. Cada fila, con su sección (sec) y con lo
   * que hace falta para elegir la que va en grande (primera: la fecha más antigua).
   */
  function atrasados(avisos, h) {
    var por = {}, orden = [], r = [];
    avisos.forEach(function (a) { if (!por[a.tipo]) { por[a.tipo] = []; orden.push(a.tipo); } por[a.tipo].push(a); });
    orden.forEach(function (t) {
      var xs = por[t], f, cobrar = COBRAR.test(t);
      var poner = function (y, ys) {
        y.rojo = false; y.primera = ys.map(function (a) { return a.cuando; }).filter(Boolean).sort()[0] || '';
        y.clave = cobrar ? 'COBRAR' : String(((ys[0].ir || {}).seccion) || '').toUpperCase();
        if (cobrar && y.n) y.nombre = y.nombre.replace(/ (sin pagar|por cobrar)$/, ''); // lo dice la sección
        r.push(y);
      };
      if (xs.length > 1 && (xs.length > JUNTAR || MONTON[t])) {
        f = monton(xs, h);
        f.detalle = '';
        if (xs.length <= JUNTAR) f.filas = xs.map(function (a) { var y = fila(a, h); y.rojo = false; return y; });
        poner(f, xs);
        return;
      }
      xs.forEach(function (a) {
        var y = fila(a, h);
        if (CON_CIFRA.test(t)) {
          var eq = /^equipos_/.test(t);
          y.n = 1; y.importe = a.importe == null ? null : Number(a.importe);
          y.nombre = eq && MONTON[t] ? MONTON[t][0] : minus(a.titulo);
          y.detalle = eq ? [deQuien(a), a.detalle].filter(Boolean).join('. ') : a.detalle || '';
        }
        poner(y, [a]);
      });
    });
    return porSeccion(r);
  }

  /** T1192 · De lo atrasado, lo que va en grande si no hay nada de hoy: lo que más lleva esperando (sin fechas, lo primero que hay). */
  function masEspera(fs) {
    return fs.filter(function (f) { return f.ir || f.filas; }).reduce(function (m, f) {
      return !m || (f.primera && (!m.primera || f.primera < m.primera)) ? f : m;
    }, null);
  }
  /** El botón de una fila de lo atrasado, en grande. */
  function botonDe(f) {
    var b = BOTON.filter(function (x) { return x[0].test(f.tipo); })[0];
    return !b ? 'Abrir' : b[f.n > 1 ? 2 : 1];
  }

  /**
   * Junta en una fila las cosas iguales de un grupo cuando pasan de JUNTAR: «102 señales sin pagar: 5.100 €», con las dos
   * primeras de detalle y la más urgente a la derecha; lleva a la lista de su sección (Equipos › Cobros) o a la sección.
   */
  function juntar(filas, avisos, h) {
    var porTipo = {}, orden = [];
    avisos.forEach(function (a, i) { if (!porTipo[a.tipo]) { porTipo[a.tipo] = []; orden.push(a.tipo); } porTipo[a.tipo].push(i); });
    var fuera = {}, juntas = {};
    orden.forEach(function (t) {
      var ix = porTipo[t];
      if (ix.length <= JUNTAR) return;
      ix.forEach(function (i) { fuera[i] = true; });
      juntas[ix[0]] = monton(ix.map(function (i) { return avisos[i]; }), h);
    });
    var r = [];
    filas.forEach(function (f, i) { if (juntas[i]) r.push(juntas[i]); else if (!fuera[i]) r.push(f); });
    return r;
  }

  /** Lo de la derecha de un montón: lo pasado, «Desde hace 156 días» (el más antiguo); lo que viene, lo más cercano. */
  function desde(xs, h) {
    var fs = xs.map(function (a) { return a.cuando; }).filter(Boolean).sort();
    if (!fs.length) return '';
    var d = dias(h, fs[0]);
    if (d < 0) return d === -1 ? 'Desde ayer' : 'Desde hace ' + (-d) + ' días';
    return cuando({ cuando: fs[0], tipo: xs[0].tipo }, h).texto;
  }

  /** «Pitas el mi 9/12, 21:00», «Gestionas el lu 7/12», «ma 8/12, festivo»: lo de la agenda de la semana, como fila. */
  function filaSemana(x, h, como) { // T1125: como, de otra persona («Pita el…»)
    var d = dias(h, x.cuando), dia = d === 0 ? 'hoy' : d === 1 ? 'mañana' : 'el ' + diaCorto(x.cuando);
    if (x.tipo === 'pitas') {
      return { id: x.id, tipo: x.tipo, titulo: (como ? 'Pita ' : 'Pitas ') + dia + ', ' + hora(x.hora), rojo: false, cuando: x.cuando, ir: x.ir,
        detalle: x.detalle + (x.campo ? ', ' + x.campo : '') + (x.camisetas ? ', con ' + plural(Number(x.camisetas), 'camiseta', 'camisetas') + ' por entregar' : ''), der: '' };
    }
    if (x.tipo === 'gestionas') {
      return { id: x.id, tipo: x.tipo, titulo: (como ? 'Gestiona ' : 'Gestionas ') + dia, rojo: false, cuando: x.cuando, ir: x.ir,
        detalle: x.liga + ': ' + plural(Number(x.partidos), 'partido', 'partidos') + ' desde las ' + hora(x.hora) +
          (x.sin_arbitro ? ', ' + plural(Number(x.sin_arbitro), 'sin árbitro', 'sin árbitro') : ''), der: '' };
    }
    if (x.tipo === 'no_juega') {
      return { id: x.id, tipo: x.tipo, titulo: diaCorto(x.cuando) + ', ' + (x.festivo ? 'festivo' : 'descanso'), rojo: false, cuando: x.cuando, ir: null,
        detalle: x.liga + ' no juega esta semana' + (x.motivo ? ' (' + x.motivo + ')' : ''), der: '' };
    }
    return null;
  }

  /**
   * T1007 · Si un aviso va en «Lo primero»: lo que para algo de hoy o mañana (BLOQUEA), el paso de una competición que empieza
   * hoy o mañana (o ya ha empezado) y lo que vence hoy. Lo que espera a otros, nunca.
   */
  function esPrimero(a, h) {
    if (!a || a.grupo === 'esperando' || !a.cuando) return false;
    var d = dias(h, a.cuando);
    if (d == null) return false;
    if (BLOQUEA[a.tipo]) return d >= 0 && d <= 1;
    if (a.tipo === 'temporada') return d <= 1;
    return d === 0;
  }

  /** T1007 · Las filas de lo atrasado, por sección (en el orden de SECCIONES; lo demás, al final), cada una con su `sec`. */
  function porSeccion(fs) {
    var orden = SECCIONES.map(function (s) { return s[0]; });
    return fs.map(function (f, i) {
      var j = orden.indexOf(f.clave);
      return { f: Object.assign({}, f, { sec: j < 0 ? 'Otras' : SECCIONES[j][1] }), j: j < 0 ? orden.length : j, i: i };
    }).sort(function (a, b) { return a.j - b.j || a.i - b.i; }).map(function (x) { return x.f; });
  }

  /**
   * Los grupos de Hoy, en orden: [{ id, titulo, cifra, filas, plegado }]. Dentro de cada uno, lo rojo arriba y por fecha;
   * en «Esta semana», detrás de los avisos, su agenda por día. Un grupo sin nada no sale.
   */
  function grupos(d, h, como) {
    h = h || d.hoy || hoyIso();
    var por = {};
    GRUPOS.forEach(function (g) { por[g[0]] = []; });
    // T1007 · Lo que para algo de hoy o mañana sale aparte, en «Lo primero»; no se repite en su grupo.
    var pri = [];
    (d.avisos || []).forEach(function (a) { if (esPrimero(a, h)) pri.push(a); else (por[a.grupo] || por.adelante).push(a); });
    var r = [];
    if (pri.length) {
      pri.sort(function (a, b) {
        return (BLOQUEA[b.tipo] ? 1 : 0) - (BLOQUEA[a.tipo] ? 1 : 0) || String(a.cuando).localeCompare(String(b.cuando)) ||
          String(a.hora || '99').localeCompare(String(b.hora || '99')) || String(a.id).localeCompare(String(b.id));
      });
      r.push({ id: 'primero', titulo: 'Lo primero', plegado: false,
        boton: BLOQUEA[pri[0].tipo] || 'Abrir', filas: pri.map(function (a) { var f = fila(a, h); f.rojo = true; return f; }) });
    }
    GRUPOS.forEach(function (g) {
      // Lo rojo arriba; lo atrasado, lo más reciente primero (lo de hace días se junta en su montón); lo demás, lo más cercano.
      var atr = g[0] === 'atrasado';
      // T0864 · El paso de la temporada se hace ya (su fecha es cuándo empieza): va como lo de hoy.
      var k = function (x) { return String((x.tipo === 'temporada' ? h : x.cuando) || '9999'); };
      var xs = por[g[0]].slice().sort(function (a, b) {
        var f = k(a).localeCompare(k(b));
        // T1007 · En lo atrasado ya no manda el rojo (lo urgente está en «Lo primero»): lo más reciente primero.
        return (atr ? 0 : (b.rojo ? 1 : 0) - (a.rojo ? 1 : 0)) || (atr ? -f : f) || String(a.id).localeCompare(String(b.id));
      });
      var fs = atr ? atrasados(xs, h) : juntar(xs.map(function (a) { return fila(a, h); }), xs, h);
      // T1192 · Sin nada de hoy ni mañana, en grande va lo atrasado que más lleva esperando, y no se repite debajo.
      if (atr && !pri.length) {
        var uno = masEspera(fs);
        if (uno) {
          fs = fs.filter(function (f) { return f !== uno; });
          r.push({ id: 'primero', titulo: 'Lo primero', plegado: false, boton: botonDe(uno), filas: [Object.assign({}, uno, { rojo: true })] });
        }
      }
      var cifra = '';
      if (g[0] === 'semana') {
        var ag = (d.semana || []).slice().sort(function (a, b) { return String(a.cuando).localeCompare(String(b.cuando)) || String(a.hora || '').localeCompare(String(b.hora || '')); })
          .map(function (x) { return filaSemana(x, h, como); }).filter(Boolean);
        var np = (d.semana || []).filter(function (x) { return x.tipo === 'pitas'; }).length;
        fs = fs.concat(ag);
        cifra = np ? plural(np, 'partido', 'partidos') : '';
      }
      if (!fs.length) return;
      r.push({ id: g[0], titulo: g[0] === 'adelante' ? g[1] + ' (' + xs.length + ')' : g[1], cifra: cifra || String(fs.length === xs.length ? xs.length : fs.length),
        filas: fs, plegado: g[0] === 'adelante' });
    });
    return r;
  }

  /**
   * Su nivel de árbitro: el tramo en el que cae su próximo partido (los que lleva + 1), y el siguiente.
   * { lleva, nivel, desde, hasta, precio, siguiente: { nivel, desde, precio } | null } o null sin tramos.
   */
  function nivel(nv) {
    if (!nv || !(nv.tramos || []).length) return null;
    var lleva = Number(nv.partidos || 0), prox = lleva + 1, ts = nv.tramos;
    var i = -1;
    ts.forEach(function (t, k) { if ((t.desde == null || prox >= Number(t.desde)) && (t.hasta == null || prox <= Number(t.hasta))) i = k; });
    if (i < 0) return { lleva: lleva, nivel: null };
    var t = ts[i], s = ts[i + 1];
    return { lleva: lleva, nivel: t.nivel, desde: t.desde == null ? 1 : Number(t.desde), hasta: t.hasta == null ? null : Number(t.hasta), precio: Number(t.precio),
      siguiente: s ? { nivel: s.nivel, desde: Number(s.desde), precio: Number(s.precio) } : null };
  }

  /** «Cobras 18 € por partido. Desde el partido 31, nivel 2 y 20 €. Llevas 24.» */
  function porQue(n, como) {
    if (!n || n.nivel == null) return '';
    return (como ? 'Cobra ' : 'Cobras ') + euros(n.precio) + ' por partido.' +
      (n.siguiente ? ' Desde el partido ' + n.siguiente.desde + ', nivel ' + n.siguiente.nivel + ' y ' + euros(n.siguiente.precio) + '.' : '') +
      (n.lleva ? (como ? ' Lleva ' : ' Llevas ') + n.lleva + '.' : (como ? ' Aún no ha pitado ninguno.' : ' Aún no has pitado ninguno.'));
  }

  /** «Árbitro de nivel 1 y gestor de Martes, nivel 3»: sus papeles, en una línea. */
  function papeles(d) {
    var p = d.persona || {}, xs = [], n = nivel(d.nivel);
    if (p.socia) xs.push('socio');
    if (p.arbitro) xs.push('árbitro' + (n && n.nivel != null ? ' de nivel ' + n.nivel : ''));
    if (p.gestor) {
      var ls = (p.ligas || []).map(function (l) { return l.nombre; });
      xs.push('gestor' + (ls.length ? ' de ' + (ls.length > 2 ? ls.length + ' ligas' : ls.join(' y ')) : ''));
    }
    return mayus(xs.length > 2 ? xs.slice(0, -1).join(', ') + ' y ' + xs[xs.length - 1] : xs.join(' y '));
  }

  /** El mensaje de WhatsApp para pedir lo que se le debe (E56), o el resumen que una socia le manda (L81). */
  function mensajeCobro(d, deSocia) {
    var p = d.persona || {}, st = p.staff || {}, de = d.deuda || {};
    var partes = [];
    if (Number(de.debe_arbitraje) > 0) partes.push(euros(de.debe_arbitraje) + ' de arbitraje');
    if (Number(de.debe_gestion) > 0) partes.push(euros(de.debe_gestion) + ' de gestión');
    var hoyT = (function () { var x = deIso(d.hoy); return x ? x.getUTCDate() + '/' + (x.getUTCMonth() + 1) + '/' + x.getUTCFullYear() : ''; })();
    if (deSocia) {
      return 'Hola, ' + (st.apodo || p.nombre) + ': según la app de Konamigas, a ' + hoyT + ' te debemos ' + (partes.join(' y ') || euros(de.debe)) + '. ' +
        'Lo puedes ver en tu perfil (bajo tu nombre). ¡Gracias por tu trabajo!';
    }
    return 'Hola, soy ' + (st.apodo || p.nombre) + '. Según la app de Konamigas, a ' + hoyT + ' me debéis ' + (partes.join(' y ') || euros(de.debe)) + '. ¿Me lo podéis pagar? ¡Gracias!';
  }
  /** wa.me con el mensaje: al teléfono (solo cifras) o sin él (WhatsApp deja elegir a quién). */
  function enlaceWhatsApp(msg, tel) {
    var t = String(tel || '').replace(/\D/g, '');
    return 'https://wa.me/' + t + '?text=' + encodeURIComponent(msg);
  }

  /**
   * T0950 · El compromiso de confidencialidad del staff (LOPIVI), arriba de Hoy hasta que lo acepta: el texto de la base
   * (párrafos, una línea por punto, **negrita**) con la casilla y «Aceptar». Viendo lo que ve otra persona, una línea que lo dice.
   */
  function htmlCompromiso(c, como) {
    if (!c || !c.texto) return '';
    if (como) return '<section class="hy-grupo hy-compromiso hy-comp-linea"><b>Le falta aceptar el compromiso</b><span>Le sale entero, arriba de su Hoy.</span></section>'; // T1125
    var linea = function (x) { return texto(x).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>'); };
    var cuerpo = String(c.texto).split(/\n\s*\n/).map(function (p) { return '<p>' + linea(p.trim()).replace(/\n/g, '<br>') + '</p>'; }).join('');
    return '<section class="hy-grupo hy-compromiso" aria-labelledby="hy-comp-t"><h2 class="hy-grupo-t" id="hy-comp-t"><span>' + 'Antes de seguir: tu compromiso' + '</span></h2>' +
      '<p class="hy-comp-intro">' + ('Como parte del staff de Konamigas ves datos de jugadoras, algunas menores. Léelo y acéptalo una vez.') + '</p>' +
      '<div class="hy-comp-texto">' + cuerpo + '</div>' +
      ('<label class="hy-comp-si"><input type="checkbox" data-hy-comp-si> <span>Lo he leído y lo acepto</span></label>' +
        '<p class="hy-error" role="alert"></p><button type="button" class="u-btn u-btn-accion" data-hy-aceptar="' + texto(c.version) + '" disabled>Aceptar el compromiso</button>') + '</section>';
  }

  /* ---------- T1125 · «Ver lo que ve»: la franja y su menú ---------- */

  function nombreCorto(d) { var p = (d && d.persona) || {}; return (p.staff && p.staff.apodo) || String(p.nombre || '').split(' ')[0] || 'esta persona'; }
  function htmlFranja(volver) {
    return '<div class="va-franja" role="status"><span>Estás viendo lo que ve <b></b>. No puedes cambiar nada.</span><button type="button" class="u-btn" data-hy-volver>' + texto(volver) + '</button></div>';
  }
  /** Lo que sale en su menú: Hoy, sus partidos (con el título que tiene para esa persona: Partidos o Ligas) y su perfil, si lo tiene. */
  function vistasDe(d, ligas) {
    return [['hoy', 'Hoy']].concat(ligas ? [['ligas', ligas]] : [], ((d || {}).persona || {}).staff ? [['perfil', 'Su perfil']] : []);
  }
  var ICO_VISTA = { hoy: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 9.5h17M8 3v4M16 3v4M9 14.8l2.2 2.2 4-4.2"/>',
    ligas: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4"/><path d="M12 13v4M9 20h6"/>',
    perfil: '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c.9-3.6 3.7-5.5 7-5.5s6.1 1.9 7 5.5"/>' };
  function htmlMenu(vistas, vista, nombre) {
    return '<nav class="sx u-sx va-sx" aria-label="' + texto('Lo que ve ' + nombre) + '"><div class="sx-in">' + vistas.map(function (v) {
      return '<a href="#" draggable="false" data-hy-vista="' + v[0] + '"' + (v[0] === vista ? ' aria-current="page"' : '') + '><svg viewBox="0 0 24 24" aria-hidden="true">' + ICO_VISTA[v[0]] + '</svg><span>' + texto(v[1]) + '</span></a>';
    }).join('') + '</div></nav>';
  }

  /* ---------- T1244 · Lo que ha generado, lo pagado y su caja (hoy_perfil) ---------- */

  /** «6 oct», con el año si no es el de hoy. */
  function diaMes(iso, hoyI) { var d = deIso(iso), h = deIso(hoyI); return d ? d.getUTCDate() + ' ' + MESES[d.getUTCMonth()].slice(0, 3) + (h && h.getUTCFullYear() !== d.getUTCFullYear() ? ' ' + d.getUTCFullYear() : '') : ''; }
  /** «12 de noviembre», con el año si no es el de hoy. */
  function diaLargo(iso, hoyI) { var d = deIso(iso), h = deIso(hoyI); return d ? d.getUTCDate() + ' de ' + MESES[d.getUTCMonth()] + (h && h.getUTCFullYear() !== d.getUTCFullYear() ? ' de ' + d.getUTCFullYear() : '') : ''; }
  function centimos(n) { return Math.round(Number(n || 0) * 100); }
  function suma(l, f) { return l.reduce(function (a, x) { return a + centimos(f(x)); }, 0) / 100; }
  /** Lo generado y lo pagado en total: { generado, pagado, dos (arbitra y gestiona: hay que poder separarlo) }. */
  function totales(c) {
    var l = (c && c.lineas) || [], pg = (c && c.pagos) || [];
    var hay = function (de) { return l.some(function (x) { return x.de === de; }) || pg.some(function (x) { return x.de === de; }); };
    return { generado: suma(l, function (x) { return x.importe; }), pagado: suma(l, function (x) { return x.pagado; }), dos: hay('Arbitraje') && hay('Gestión') };
  }
  /** Una línea en palabras: { titulo: «Arbitrado el 6 oct», detalle: «Las Rayos y Chutazo» }. */
  function lineaEnClaro(x, hoyI) {
    if (x.tipo === 'Antes') return { titulo: 'De temporadas anteriores', detalle: x.de === 'Gestión' ? 'Gestión' : 'Arbitraje' };
    var el = ' el ' + diaMes(x.fecha, hoyI);
    if (x.tipo === 'Multa') return { titulo: 'Parte de una multa' + el, detalle: x.cruce || '' };
    if (x.tipo === 'Arbitrado') return { titulo: 'Arbitrado' + el, detalle: x.cruce || x.liga || '' };
    return { titulo: 'Gestionado' + el, detalle: (x.liga || '') + (x.jornada != null ? (x.liga ? ', jornada ' : 'Jornada ') + Number(x.jornada) : '') + ': ' + plural(Number(x.n), 'partido', 'partidos') };
  }
  /** Lo que está sin pagar (o sin tarifa todavía), por meses, lo último arriba: [{ titulo, total, lineas }]. de: '' todo. */
  function sinPagar(c, de, hoyI) {
    var r = [], h = deIso(hoyI);
    ((c && c.lineas) || []).filter(function (x) { return (!de || x.de === de) && (centimos(x.importe) > centimos(x.pagado) || Number(x.sin) > 0); }).forEach(function (x) {
      var d = deIso(x.fecha), k = d ? mayus(MESES[d.getUTCMonth()]) + (h && h.getUTCFullYear() !== d.getUTCFullYear() ? ' de ' + d.getUTCFullYear() : '') : 'Antes';
      var u = r[r.length - 1];
      if (!u || u.titulo !== k) r.push(u = { titulo: k, total: 0, lineas: [] });
      u.lineas.push(x); u.total = (centimos(u.total) + centimos(x.importe) - centimos(x.pagado)) / 100;
    });
    return r;
  }
  /**
   * Los pagos recibidos, el último arriba; el arbitraje y la gestión pagados el mismo día, en uno: [{ fecha, importe, otra,
   * concepto, sobra, cubre: [{ linea (la línea entera), importe }] }]. sobra: lo que aún no tiene partido.
   */
  function pagosEnClaro(c, de) {
    var por = {}, r = [], ls = {};
    ((c && c.lineas) || []).forEach(function (x, i) { ls[x.id] = { x: x, i: i }; });
    ((c && c.pagos) || []).filter(function (p) { return !de || p.de === de; }).forEach(function (p) {
      var k = (p.fecha || 'antes') + '|' + !!p.otra, u = por[k];
      if (!u) { u = por[k] = { fecha: p.fecha, importe: 0, otra: !!p.otra, concepto: p.concepto, sobra: 0, cubre: [] }; r.push(u); }
      u.importe = (centimos(u.importe) + centimos(p.importe)) / 100; u.sobra = (centimos(u.sobra) + centimos(p.sobra)) / 100;
      (p.cubre || []).forEach(function (q) { if (ls[q.linea]) u.cubre.push({ linea: ls[q.linea].x, importe: Number(q.importe), i: ls[q.linea].i }); });
    });
    r.forEach(function (u) { u.cubre.sort(function (a, b) { return a.i - b.i; }); });
    return r;
  }

  /** «Cubre del 6 oct al 3 nov»: de qué días es lo que paga. */
  function queCubre(u, hoyI) {
    var fs = u.cubre.map(function (q) { return q.linea.fecha; }).filter(Boolean).sort();
    if (!u.cubre.length) return 'Aún no cubre ningún partido';
    if (!fs.length) return 'Cubre lo de temporadas anteriores';
    return fs[0] === fs[fs.length - 1] ? 'Cubre lo del ' + diaMes(fs[0], hoyI) : 'Cubre del ' + diaMes(fs[0], hoyI) + ' al ' + diaMes(fs[fs.length - 1], hoyI);
  }

  /* ---------- T0301 y T1244 · «Cuándo puedes» (DISPONIBILIDAD_STAFF y STAFF_NO_PUEDE) ---------- */

  var SEMANA = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
  /** Su semana en una línea, para la fila del perfil: «Martes y jueves», «A cualquier hora». */
  function resumenSemana(s) {
    if (!s || s.siempre) return 'A cualquier hora';
    var ds = (s.dias || []).filter(function (d) { return d.horas.some(function (x) { return x.si; }); }).map(function (d) { return d.dia.toLowerCase(); });
    if (!ds.length) return 'Ningún día';
    return mayus(ds.length > 1 ? ds.slice(0, -1).join(', ') + ' y ' + ds[ds.length - 1] : ds[0]);
  }
  /** Lo que se manda a guardar: [{ dia, horas: ['21:00'] }], con todos los días de la pantalla. */
  function semanaParaGuardar(s) { return ((s && s.dias) || []).map(function (d) { return { dia: d.dia, horas: d.horas.filter(function (x) { return x.si; }).map(function (x) { return x.hora; }) }; }); }
  /** Unos días sueltos: «Del 15 al 19 de febrero», «Del 30 de enero al 2 de febrero», «Jueves 4 de marzo». */
  function diasSueltos(n, hoyI) {
    var a = deIso(n.desde), b = deIso(n.hasta);
    if (!a || !b) return '';
    if (String(n.desde) === String(n.hasta)) return mayus(DIAS_L[a.getUTCDay()]) + ' ' + diaLargo(n.desde, hoyI);
    var mismo = a.getUTCMonth() === b.getUTCMonth() && a.getUTCFullYear() === b.getUTCFullYear();
    return 'Del ' + (mismo ? a.getUTCDate() : diaLargo(n.desde, hoyI)) + ' al ' + diaLargo(n.hasta, hoyI);
  }
  /** Lo que avisa antes de guardar: los partidos que ya arbitra y quedarían fuera. { fuerte, resto }. */
  function avisoFuera(l) {
    if (!l || !l.length) return null;
    var uno = function (p) { var d = deIso(p.fecha); return 'el ' + DIAS_L[d.getUTCDay()] + ' ' + d.getUTCDate() + ' de ' + MESES[d.getUTCMonth()] + (p.hora ? ' a las ' + hora(p.hora) : ''); };
    return { fuerte: 'Ya arbitras ' + (l.length === 1 ? uno(l[0]) : plural(l.length, 'partido', 'partidos') + ': ' + l.slice(0, 3).map(uno).join('; ') + (l.length > 3 ? ' y ' + (l.length - 3) + ' más' : '')) + '.',
      resto: 'Si guardas, avisamos a tu gestor para que busque a otra persona.' };
  }

  var CALC = { htmlFranja: htmlFranja, htmlMenu: htmlMenu, vistasDe: vistasDe, avisoFuera: avisoFuera, resumenSemana: resumenSemana, semanaParaGuardar: semanaParaGuardar, diasSueltos: diasSueltos, totales: totales, lineaEnClaro: lineaEnClaro, sinPagar: sinPagar, pagosEnClaro: pagosEnClaro, queCubre: queCubre, diaMes: diaMes, diaLargo: diaLargo, SEMANA: SEMANA, htmlCompromiso: htmlCompromiso, grupos: grupos, esPrimero: esPrimero, porSeccion: porSeccion, atrasados: atrasados, BLOQUEA: BLOQUEA, fila: fila, cuando: cuando, juntar: juntar, filaSemana: filaSemana, nivel: nivel, porQue: porQue,
    papeles: papeles, mensajeCobro: mensajeCobro, enlaceWhatsApp: enlaceWhatsApp, euros: euros, diaCorto: diaCorto, nombreMes: nombreMes, JUNTAR: JUNTAR };
  if (typeof window === 'undefined' || !window.UN) { if (typeof module !== 'undefined') module.exports = CALC; return; }

  /* ======================= pantalla ======================= */

  var ICO_IR = '<svg class="hy-ir" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
  var ICO_ABAJO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  var ICO_HOY = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 9.5h17M8 3v4M16 3v4M9 14.5l2 2 4-4"/></svg>';
  var CLAVE = 'konamigas_hoy_';
  var ULTIMO = {}; // persona → { t, d }: lo último que ha dicho la base en esta página (Hoy y el Perfil lo comparten)

  function leerLocal(k) { try { return JSON.parse(localStorage.getItem(CLAVE + k) || 'null'); } catch (e) { return null; } }
  function guardarLocal(k, v) { try { localStorage.setItem(CLAVE + k, JSON.stringify(v)); } catch (e) { /* el navegador no deja guardar: solo no se recuerda */ } }

  /** Lo de una persona (yo, o «como»): lo último guardado al momento y la base por detrás. */
  function pedir(ctx, como, cada) {
    var k = (como || 'yo') + ':' + (ctx.correo || ctx.persona || '');
    var g = ULTIMO[k] || (como ? null : leerLocal(k));
    if (g && cada) cada(g.d, true);
    if (ULTIMO[k] && Date.now() - ULTIMO[k].t < 20000) return Promise.resolve(ULTIMO[k].d);
    return ctx.llamar('hoy', [como ? { como: como } : {}]).then(function (d) {
      // La sesión de este navegador es de otra persona (otra pestaña ha entrado con otra cuenta): no se enseña lo suyo con
      // tu nombre (prueba en DEV de T0823). Se recarga una vez para que el marco vuelva a leer quién eres.
      if (!como && otraCuenta(ctx, d)) return Promise.reject(new Error('OTRA_CUENTA'));
      ULTIMO[k] = { t: Date.now(), d: d };
      if (!como) guardarLocal(k, { d: d });
      if (cada) cada(d, false);
      return d;
    });
  }

  /** Si lo que da la base es de otra persona que la que sale en pantalla; la primera vez, recarga la página. */
  function otraCuenta(ctx, d) {
    var suya = d && d.persona && d.persona.id, mia = ctx.personaId;
    if (!suya || !mia || suya === mia) { try { sessionStorage.removeItem(CLAVE + 'recarga'); } catch (e) { /* sin almacenamiento, nada que quitar */ } return false; }
    var ya = false;
    try { ya = !!sessionStorage.getItem(CLAVE + 'recarga'); sessionStorage.setItem(CLAVE + 'recarga', '1'); } catch (e) { /* el navegador no deja guardar: solo no se recuerda */ }
    if (!ya) location.reload();
    return true;
  }
  var AVISO_OTRA = 'Este navegador ha entrado con otra cuenta en otra pestaña. Vuelve a cargar la página y comprueba que arriba sale tu nombre.';

  function href(ir) {
    if (!ir || !ir.seccion) return '';
    var q = '?s=' + encodeURIComponent(String(ir.seccion).toLowerCase());
    Object.keys(ir).forEach(function (k) { if (k !== 'seccion') q += '&' + encodeURIComponent(k) + '=' + encodeURIComponent(ir[k]); });
    return q;
  }
  /** T1192 · Una fila con la cifra delante, el cuándo debajo y el dinero a la derecha. */
  function htmlCifra(f, icono) {
    var bajo = [f.detalle, f.detalle ? minus(f.der) : f.der].filter(Boolean).join(', ');
    return '<span class="hy-n">' + f.n + '</span><span class="hy-tx"><b>' + texto(f.nombre) + '</b>' + (bajo ? '<span>' + texto(bajo) + '</span>' : '') + '</span>' +
      (f.importe != null ? '<span class="hy-imp">' + euros(f.importe) + '</span>' : '') + (icono || '');
  }
  function htmlFila(f, ves) {
    // T1192 · Dos o tres iguales: la fila las cuenta y se abre ahí mismo; cada una lleva a su ficha.
    if (f.filas) return '<li><details class="hy-varias"><summary class="hy-fila hy-con-n">' + htmlCifra(f, '<span class="hy-abajo">' + ICO_ABAJO + '</span>') + '</summary><ul class="hy-lista">' +
      f.filas.map(function (x) { return htmlFila(x, ves); }).join('') + '</ul></details></li>';
    // T1103 · f.completar: el código de su tarea; el círculo la completa, y deslizar la fila lo pulsa.
    var ci = f.completar ? '<button type="button" class="tk-hecha" data-desliza-boton data-hy-completar="' + texto(f.completar) + '" data-antes="' + texto(f.antes) + '" data-titulo="' + texto(f.titulo) + '" aria-label="Completar: ' + texto(f.titulo) + '">' + window.UN.icono('ok') + '</button>' : '';
    var li = ci ? '<li class="hy-f" data-desliza="Completada">' + ci : '<li>';
    // T1192 · En rojo, solo el cuándo de lo que va en grande.
    var cl = 'hy-fila' + (f.n ? ' hy-con-n' : '');
    var dentro = f.n ? htmlCifra(f) : '<span class="hy-tx"><b>' + texto(f.titulo) + '</b>' + (f.detalle ? '<span>' + texto(f.detalle) + '</span>' : '') + '</span>' +
      (f.der ? '<span class="hy-der">' + texto(f.der) + '</span>' : '');
    var sec = f.ir && f.ir.seccion;
    // T1125 · Mirando lo que ve otra persona (ves.mira): lo de Ligas se abre dentro de su vista, no en la de quien mira.
    if (ves.mira) return li + (sec && ves(sec) ? '<button type="button" class="' + cl + '" data-hy-abre="' + texto(f.ir.partido || '') + '">' + dentro + ICO_IR + '</button>' : '<div class="' + cl + '">' + dentro + '</div>') + '</li>';
    if (sec && ves(sec)) return li + '<a class="' + cl + '" href="' + texto(href(f.ir)) + '" data-sx="' + texto(sec) + '">' + dentro + ICO_IR + '</a></li>';
    return li + '<div class="' + cl + '">' + dentro + '</div></li>';
  }
  function htmlGrupo(g, ves) {
    var cab = '<span>' + texto(g.titulo) + '</span>' + (g.cifra && !g.plegado ? '<span class="hy-cifra">' + texto(g.cifra) + '</span>' : '');
    var lista = '<ul class="hy-lista">' + g.filas.map(function (f) { return htmlFila(f, ves); }).join('') + '</ul>';
    if (g.plegado) return '<details class="hy-grupo hy-plegado"><summary class="hy-grupo-t">' + cab + '<span class="hy-abajo">' + ICO_ABAJO + '</span></summary>' + lista + '</details>';
    return '<section class="hy-grupo" aria-label="' + texto(g.titulo) + '"><h2 class="hy-grupo-t">' + cab + '</h2>' + lista + '</section>';
  }
  /** T1192 · Lo atrasado: una caja por sección (Ligas, Equipos, Por cobrar…), con su nombre encima. */
  function htmlAtrasado(g, ves) {
    var secs = [];
    g.filas.forEach(function (f) { var u = secs[secs.length - 1]; if (!u || u.titulo !== f.sec) secs.push(u = { id: g.id, titulo: f.sec, filas: [] }); u.filas.push(f); });
    return '<div class="hy-atrasado">' + secs.map(function (x) { return htmlGrupo(x, ves); }).join('') + '</div>';
  }
  /**
   * T1007 · «Lo primero»: una sola cosa en grande, con el botón de lo que toca (en el color de acción salvo que la pantalla ya
   * tenga otro, el del compromiso). T1192 · Con su cifra delante si son varias; si son dos o tres, cada una debajo. Lo demás de hoy
   * y mañana, en su caja.
   */
  function htmlPrimero(g, ves, accion) {
    var f = g.filas[0], ir = f.filas ? f.filas[f.filas.length - 1].ir : f.ir, sec = ir && ir.seccion, va = sec && ves(sec); // de varias, la más antigua
    var detalle = f.detalle;
    var uno = '<div class="hy-uno' + (f.n > 1 ? ' hy-uno-n' : '') + '">' + (f.n > 1 ? '<span class="hy-n">' + f.n + '</span>' : '') +
      '<div class="hy-uno-t"><b>' + texto(f.n > 1 ? f.nombre : f.n ? mayus(f.nombre) : f.titulo) + (f.n && f.importe != null ? ': ' + euros(f.importe) : '') + '</b>' +
        (detalle ? '<span class="hy-uno-d">' + texto(detalle) + '</span>' : '') + (f.der ? '<span class="hy-uno-c">' + texto(f.der) + '</span>' : '') + '</div>' +
      (va && ves.mira ? '<button type="button" class="u-btn" data-hy-abre="' + texto(ir.partido || '') + '">' + (ir.partido ? 'Ver el partido' : 'Abrir ' + texto(ves.mira)) + '</button>' :
        va ? '<a class="u-btn' + (accion ? ' u-btn-accion' : '') + '" href="' + texto(href(ir)) + '" data-sx="' + texto(sec) + '">' + texto(g.boton) + '</a>' : '') + '</div>';
    var resto = g.filas.slice(1);
    return '<section class="hy-primero" aria-labelledby="hy-pri-t"><h2 class="hy-primero-t" id="hy-pri-t">' + texto(g.titulo) + '</h2>' +
      uno + (f.filas ? '<ul class="hy-lista">' + f.filas.map(function (x) { return htmlFila(x, ves); }).join('') + '</ul>' : '') + '</section>' +
      (resto.length ? htmlGrupo({ id: 'hoy', titulo: 'También hoy y mañana', cifra: String(resto.length), filas: resto }, ves) : '');
  }
  function esqueleto() {
    return window.UN.esqueleto('bloques', ['t', 52, 52, 't', 52], 'Buscando lo tuyo…'); // T0990: el común del núcleo
  }

  /** Hoy de una persona (d), en el. ves(id): si quien mira ve esa sección (para el enlace). */
  function htmlHoy(d, ves, ctx, accion, como) {
    var h = d.hoy, gs = grupos(d, h, como), p = d.persona || {}, html = '', izq = '';
    // El árbitro que no pita esta semana: lo dice y le da el siguiente (o que aún no tiene).
    var pita = (d.semana || []).some(function (x) { return x.tipo === 'pitas'; });
    var atrasado = gs.filter(function (g) { return g.id === 'atrasado'; })[0];
    // T1007 · Lo que hay que hacer, a la izquierda: «Lo primero» y lo atrasado. Lo que se consulta, a la derecha (en el móvil, debajo).
    var primero = gs.filter(function (g) { return g.id === 'primero'; })[0];
    if (primero) izq += htmlPrimero(primero, ves, accion !== false);
    if (atrasado) izq += htmlAtrasado(atrasado, ves); // lo urgente, siempre arriba
    if (p.arbitro && !pita) {
      var pr = d.proximo;
      html += '<div class="hy-nada"><b>Esta semana no ' + (como ? 'pita' : 'pitas') + '</b><span>' + (pr ?
        (como ? 'Su' : 'Tu') + ' próximo partido es el ' + DIAS_L[deIso(pr.cuando).getUTCDay()] + ' ' + deIso(pr.cuando).getUTCDate() + '/' + (deIso(pr.cuando).getUTCMonth() + 1) +
          ' a las ' + hora(pr.hora) + (pr.campo ? ', en ' + texto(pr.campo) : '') + ': ' + texto(pr.detalle) + '.' :
        como ? 'No tiene ningún partido más asignado. Cuando le asignen uno, le sale aquí.' : 'No tienes ningún partido más asignado. Cuando te asignen uno, sale aquí.') + '</span></div>';
    }
    // Su caja, hasta que la entrega. T1007: arriba de la semana, que puede ser larga: son pocas filas y es dinero suyo.
    var cj = d.caja;
    if (cj && Number(cj.saldo) !== 0) {
      var pe = cj.por_entregar || [];
      html += '<section class="hy-grupo"><h2 class="hy-grupo-t"><span>' + (como ? 'Su' : 'Tu') + ' caja</span><span class="hy-cifra hy-dinero">' + euros(cj.saldo) + '</span></h2><ul class="hy-lista">' +
        (pe.length ? pe.slice(0, 3).map(function (m) {
          return '<li><div class="hy-fila"><span class="hy-tx"><b>' + texto(m.concepto) + '</b><span>Cobrado el ' + texto(diaCorto(m.fecha)) + '. ' + (como ? 'Lo entrega' : 'Entrégalo') + ' a un socio esta semana.</span></span>' +
            '<span class="hy-der">' + euros(m.importe) + '</span></div></li>';
        }).join('') + (pe.length > 3 ? '<li><div class="hy-fila hy-mas"><span class="hy-tx"><span>Y ' + plural(pe.length - 3, 'cobro más', 'cobros más') + '</span></span></div></li>' : '') :
          '<li><div class="hy-fila"><span class="hy-tx"><b>' + (como ? 'Guarda ' : 'Guardas ') + euros(cj.saldo) + ' de Konamigas</b><span>' + (como ? 'Lo entrega' : 'Entrégalo') + ' a un socio.</span></span></div></li>') +
        '</ul></section>';
    }
    html += gs.filter(function (g) { return g.id !== 'adelante' && g.id !== 'atrasado' && g.id !== 'primero'; }).map(function (g) { return htmlGrupo(g, ves); }).join('');
    // T1244 · Lo que se le debe, que lleva a su perfil (partido a partido). Sin deuda, no sale.
    var de = d.deuda || {};
    if (p.staff && Number(de.debe) > 0) {
      var deb = '<span class="hy-tx"><b>' + (como ? 'Le' : 'Te') + ' debemos ' + euros(de.debe) + '</b><span>' + (como ? 'Sus' : 'Tus') + ' partidos y pagos</span></span>' + ICO_IR;
      html += '<section class="hy-grupo"><ul class="hy-lista"><li>' + (como ? '<button type="button" class="hy-fila" data-hy-vista="perfil">' + deb + '</button>' :
        '<a class="hy-fila" href="?s=perfil" data-sx="PERFIL">' + deb + '</a>') + '</li></ul></section>';
    }
    // Sus tareas (las 5 siguientes) y «Ver todas en Tareas».
    var ta = d.tareas || {}, sig = ta.siguientes || [];
    if (sig.length) {
      html += '<section class="hy-grupo"><h2 class="hy-grupo-t"><span>' + (como ? 'Sus' : 'Tus') + ' tareas</span></h2><ul class="hy-lista">' +
        sig.map(function (t) {
          return htmlFila({ titulo: t.titulo, detalle: t.estado + (t.deadline ? ', para el ' + diaCorto(t.deadline) : ''), ir: { seccion: 'TAREAS', t: t.id },
            completar: ctx.disenoNuevo && !como && t.estado !== 'Bloqueada' ? t.id : '', antes: t.estado }, ves);
        }).join('') + (ves('TAREAS') ? htmlFila({ titulo: 'Ver todas en Tareas' + (Number(ta.total) > sig.length ? ' (' + ta.total + ')' : ''), ir: { seccion: 'TAREAS' } }, ves) : '') + '</ul></section>';
    }
    var adelante = gs.filter(function (g) { return g.id === 'adelante'; })[0];
    if (adelante) html += htmlGrupo(adelante, ves);
    if (!html && !izq) {
      return '<div class="hy-nada hy-todo">' + ICO_HOY + '<b>Todo al día</b><span>No hay nada que ' + (como ? 'le' : 'te') + ' pida algo. Lo que llegue (un acta, un cobro, una tarea) ' + (como ? 'le ' : '') + 'sale aquí, lo más urgente arriba.</span></div>';
    }
    // T1007 · Con las dos partes, dos columnas en el ordenador (konamigas.css); con una sola, como siempre.
    return izq && html ? '<div class="hy-cols"><div class="hy-col">' + izq + '</div><div class="hy-col">' + html + '</div></div>' : izq + html;
  }

  /* ---------- T1244 · «Tu perfil» y sus apartados ---------- */

  var ICO_ATRAS = '<svg class="hy-ir" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>';
  function htmlIr(sub, titulo, detalle) {
    return '<li><button type="button" class="hy-fila" data-hy-sub="' + sub + '"><span class="hy-tx"><b>' + texto(titulo) + '</b><span>' + texto(detalle) + '</span></span>' + ICO_IR + '</button></li>';
  }
  function htmlMov(titulo, lineas, importe, bajo) {
    return '<li><div class="hy-mov"><span class="hy-tx"><b>' + texto(titulo) + '</b>' + lineas.filter(Boolean).map(function (x) { return '<span>' + texto(x) + '</span>'; }).join('') + '</span>' +
      '<span class="hy-num">' + texto(importe) + (bajo ? '<small>' + texto(bajo) + '</small>' : '') + '</span></div></li>';
  }
  function htmlBotones(attr, ops, v, etiqueta) {
    return '<div class="hy-sel" role="group" aria-label="' + texto(etiqueta) + '">' + ops.map(function (o) {
      return '<button type="button" ' + attr + '="' + o[0] + '" aria-pressed="' + (o[0] === v) + '">' + texto(o[1]) + '</button>';
    }).join('') + '</div>';
  }

  /** La portada: lo que se le debe y los cuatro apartados. V: lo que hay en pantalla (d, de hoy; p, de hoy_perfil). */
  function htmlPerfil(V, como) {
    var d = V.d, P = V.p, p = d.persona || {}, st = p.staff, de = d.deuda || {}, cj = d.caja, tr = p.arbitro || p.gestor;
    var h = '<p class="hy-papeles">' + texto(papeles(d)) + '</p>', debe = Number(de.debe) > 0, mas = Number(de.de_mas) > 0;
    var nota = [];
    if (Number(de.sin_tarifa) > 0) nota.push(plural(Number(de.sin_tarifa), 'partido sin tarifa todavía: no cuenta.', 'partidos sin tarifa todavía: no cuentan.'));
    if (debe) {
      var partes = [[de.debe_arbitraje, 'arbitraje'], [de.debe_gestion, 'gestión']].filter(function (x) { return Number(x[0]) > 0; }).map(function (x) { return euros(x[0]) + ' de ' + x[1]; });
      if (mas) nota.push((como ? 'Le' : 'Te') + ' hemos pagado ' + euros(de.de_mas) + ' de más de lo otro: se descuenta de lo próximo.');
      h += '<section class="hy-azul"><h3>' + (como ? 'Le debemos' : 'Te debemos') + '</h3><p class="hy-gran">' + euros(de.debe) + '</p><p>' + texto((partes.length > 1 ? partes.join(' y ') : 'De ' + partes[0].split(' de ')[1]) + '.') + '</p>' +
        nota.map(function (x) { return '<p>' + texto(x) + '</p>'; }).join('') +
        (!como ? '<a class="u-btn u-btn-accion" target="_blank" rel="noopener" href="' + texto(enlaceWhatsApp(mensajeCobro(d, false))) + '">Pedir el cobro por WhatsApp</a>' :
          st.telefono ? '<a class="u-btn u-btn-accion" target="_blank" rel="noopener" href="' + texto(enlaceWhatsApp(mensajeCobro(d, true), st.telefono)) + '">Mandarle el resumen por WhatsApp</a>' : '') + '</section>';
    } else if (tr || mas) {
      if (mas) nota.unshift((como ? 'Le' : 'Te') + ' hemos pagado ' + euros(de.de_mas) + ' de más: se descuenta de lo próximo.');
      h += '<section class="hy-azul"><h3>Ahora no ' + (como ? 'le' : 'te') + ' debemos nada</h3>' + nota.map(function (x) { return '<p>' + texto(x) + '</p>'; }).join('') + '</section>';
    }
    var falta = V.error ? 'No se ha podido leer. Ábrelo para probar otra vez.' : 'Leyendo…';
    var c = P && P.cuentas, t = c && totales(c), filas = '';
    if (tr || (c && (c.lineas.length || c.pagos.length))) filas += htmlIr('pagos', 'Partidos y pagos', !c ? falta : !c.lineas.length && !c.pagos.length ? 'Aún no hay ningún partido' :
      (c.esta_temporada ? 'Esta temporada' : 'Desde el ' + diaLargo(c.desde, d.hoy)) + ': ' + euros(t.generado) + ' generados, ' + euros(t.pagado) + ' pagados');
    if (cj) filas += htmlIr('caja', como ? 'Su caja' : 'Tu caja', Number(cj.saldo) !== 0 ? (como ? 'Guarda ' : 'Guardas ') + euros(cj.saldo) + ' de Konamigas' : 'Nada por entregar');
    if (tr) filas += htmlIr('cuando', como ? 'Cuándo puede' : 'Cuándo puedes', V.semana ? 'Tienes cambios sin guardar' : P ? resumenSemana(P.semana) : falta);
    filas += htmlIr('datos', como ? 'Sus datos' : 'Tus datos', 'Teléfono y talla');
    h += '<ul class="hy-lista">' + filas + '</ul>';
    var n = p.arbitro ? nivel(d.nivel) : null;
    if (n && n.nivel != null) h += '<p class="hy-pie">' + texto(porQue(n, como)) + '</p>';
    return h;
  }

  function htmlPagos(V, como) {
    var c = V.p.cuentas, hoyI = V.d.hoy, t = totales(c), de = t.dos ? V.de : '', te = como ? 'le' : 'te';
    if (!c.lineas.length && !c.pagos.length) return '<div class="hy-nada"><b>Aún no hay ningún partido</b><span>Cada partido que ' + (como ? 'arbitre o gestione' : 'arbitres o gestiones') + ' sale aquí con lo que vale, y cada pago con los partidos que cubre.</span></div>';
    var h = htmlBotones('data-hy-est', [['no', 'Sin pagar'], ['si', 'Pagado']], V.est, 'Qué ver') +
      (t.dos ? htmlBotones('data-hy-de', [['', 'Todo'], ['Arbitraje', 'Arbitrados'], ['Gestión', 'Gestionados']], de, 'De qué').replace('hy-sel', 'hy-sel hy-sel-2') : '');
    if (V.est === 'no') {
      var ms = sinPagar(c, de, hoyI);
      if (!ms.length) return h + '<div class="hy-nada"><b>Todo pagado</b><span>Lo próximo que ' + (como ? 'arbitre o gestione' : 'arbitres o gestiones') + ' sale aquí hasta que se ' + te + ' pague.</span></div>';
      return h + '<section class="hy-azul"><h3>Sin pagar</h3><p class="hy-gran">' + euros(suma(ms, function (m) { return m.total; })) + '</p></section>' + ms.map(function (m) {
        return '<section class="hy-grupo"><h3 class="hy-grupo-t"><span>' + texto(m.titulo) + '</span><span class="hy-num">' + euros(m.total) + '</span></h3><ul class="hy-lista">' + m.lineas.map(function (x) {
          var y = lineaEnClaro(x, hoyI), resta = (centimos(x.importe) - centimos(x.pagado)) / 100;
          return htmlMov(y.titulo, [y.detalle, Number(x.pagado) > 0 ? 'De ' + euros(x.importe) + ', ya ' + te + ' pagamos ' + euros(x.pagado) : '',
            Number(x.sin) > 0 && resta ? plural(Number(x.sin), 'sin tarifa todavía', 'sin tarifa todavía') : ''], resta ? euros(resta) : 'Sin tarifa');
        }).join('') + '</ul></section>';
      }).join('');
    }
    var ps = pagosEnClaro(c, de);
    if (!ps.length) return h + '<div class="hy-nada"><b>Ningún pago todavía</b><span>Cuando se ' + te + ' pague, sale aquí con los partidos que cubre.</span></div>';
    return h + '<p class="hy-pie">Cada pago cubre primero lo que lleva más tiempo sin pagar.</p><ul class="hy-lista">' + ps.map(function (u, i) {
      var tit = u.fecha ? 'Pago del ' + diaLargo(u.fecha, hoyI) : 'Pagado de más antes';
      if (!u.cubre.length && !u.sobra) return htmlMov(tit, [u.otra ? 'De una temporada anterior' : u.concepto], euros(u.importe));
      var k = (u.fecha || 'antes');
      return '<li><details data-hy-cubre="' + texto(k) + '"' + (V.abiertos[k] || (V.abiertos[k] === undefined && i === 0) ? ' open' : '') + '><summary class="hy-mov"><span class="hy-tx"><b>' + texto(tit) + '</b><span>' +
        texto(queCubre(u, hoyI)) + '</span></span><span class="hy-num">' + euros(u.importe) + '</span><span class="hy-abajo">' + ICO_ABAJO + '</span></summary><ul class="hy-dentro">' +
        u.cubre.map(function (q) {
          var y = lineaEnClaro(q.linea, hoyI);
          return htmlMov(y.titulo, [y.detalle, centimos(q.importe) < centimos(q.linea.importe) ? 'Una parte: vale ' + euros(q.linea.importe) : ''], euros(q.importe));
        }).join('') + (u.sobra > 0 ? htmlMov('De más', ['Se descuenta de lo próximo'], euros(u.sobra)) : '') + '</ul></details></li>';
    }).join('') + '</ul>';
  }

  function htmlCaja(V, como) {
    var c = V.p.caja || { saldo: 0, movimientos: [] }, hoyI = V.d.hoy, s = Number(c.saldo);
    return '<section class="hy-azul"><h3>' + (como ? 'Guarda' : 'Guardas') + '</h3><p class="hy-gran">' + euros(s) + '</p><p>' +
      (s > 0 ? 'Es dinero de Konamigas que ' + (como ? 'ha cobrado esta persona. Lo entrega' : 'has cobrado tú. Entrégalo') + ' a un socio.' : 'Nada por entregar.') + '</p></section>' +
      (c.movimientos.length ? '<section class="hy-grupo"><h3 class="hy-grupo-t"><span>Todos los movimientos</span></h3><ul class="hy-lista">' + c.movimientos.map(function (m) {
        var n = Number(m.importe);
        return htmlMov(String(m.concepto || '').replace(/ · /g, ', ') || (n > 0 ? 'Cobro' : 'Entrega'), [(n > 0 ? 'Entró' : 'Salió') + ' el ' + diaMes(m.fecha, hoyI)], (n > 0 ? '+' : '−') + euros(Math.abs(n)), 'Quedan ' + euros(m.quedan));
      }).join('') + '</ul></section>' : '<div class="hy-nada"><b>Ningún movimiento todavía</b><span>Lo que ' + (como ? 'cobre' : 'cobres') + ' en mano (una sanción, una camiseta) sale aquí hasta que se entrega.</span></div>');
  }

  /** Las horas a las que se juega, por día: se tocan (mirando como otra, no). El nombre del día marca o quita el día entero. */
  function htmlCuando(V, como) {
    var s = V.semana || V.p.semana, hoyI = V.d.hoy, no = V.p.no_puede || [], quien = ((V.d.persona || {}).staff || {}).apodo || 'esta persona';
    var h = '<p class="hy-pie">' + texto(como ? (s.siempre ? 'No ha dicho cuándo puede: cuentan con ' + quien + ' a cualquier hora.' : 'Fuera de estas horas no cuentan con ' + quien + '.') :
      V.p.semana.siempre ? 'Ahora cuentan contigo a cualquier hora. Quita las que no puedas una semana normal.' : 'Toca las horas a las que puedes una semana normal. Fuera de ellas no cuentan contigo.') + '</p>';
    h += s.dias.length ? '<div class="hy-semana">' + s.dias.map(function (d, i) {
      var todo = d.horas.every(function (x) { return x.si; });
      var fechas = d.desde ? 'Desde el ' + diaMes(d.desde, hoyI) : d.hasta ? 'Hasta el ' + diaMes(d.hasta, hoyI) : '';
      return '<div class="hy-dia" role="group" aria-label="' + texto(d.dia) + '">' + (como ? '<span class="hy-dia-n"><b>' + texto(d.dia) + '</b>' : '<button type="button" class="hy-dia-n" data-hy-dia="' + i + '" aria-pressed="' + todo + '" aria-label="Todo el ' + texto(d.dia.toLowerCase()) + '"><b>' + texto(d.dia) + '</b>') +
        (fechas ? '<small>' + texto(fechas) + '</small>' : '') + (como ? '</span>' : '</button>') + '<div class="hy-horas">' + d.horas.map(function (x, j) {
          var dentro = window.UN.icono('ok') + '<span>' + texto(x.hora) + '</span>';
          return como ? '<span class="hy-h" data-si="' + !!x.si + '">' + dentro + '<span class="hy-oculto">' + (x.si ? 'puede' : 'no puede') + '</span></span>' :
            '<button type="button" class="hy-h" data-hy-h="' + i + '-' + j + '" aria-pressed="' + !!x.si + '" aria-label="' + texto(d.dia + ' a las ' + x.hora) + '">' + dentro + '</button>';
        }).join('') + '</div></div>';
    }).join('') + '</div>' : '<p class="hy-pie">Aún no hay horarios de liga puestos.</p>';
    if (!como && s.dias.length) h += '<p class="hy-aviso" role="status" data-hy-av="semana"' + (V.fuera ? '' : ' hidden') + '>' + htmlFuera(V.fuera) + '</p><p class="hy-error" role="alert" data-hy-err="semana"></p>' +
      '<button type="button" class="u-btn' + (V.nuevo ? '' : ' u-btn-accion') + ' hy-ancho" data-hy-guardar>' + (V.fuera ? 'Guardar igual' : 'Guardar tu semana') + '</button>';
    h += '<section class="hy-grupo hy-sueltos"><h3 class="hy-grupo-t"><span>Días que no ' + (como ? 'puede' : 'puedes') + '</span></h3>' +
      (no.length ? '<ul class="hy-lista">' + no.map(function (n) {
        return '<li><div class="hy-mov"><span class="hy-tx"><b>' + texto(diasSueltos(n, hoyI)) + '</b>' + (n.motivo ? '<span>' + texto(n.motivo) + '</span>' : '') + '</span>' +
          (como ? '' : '<button type="button" class="u-btn-texto" data-hy-quitar="' + texto(n.id) + '" aria-label="Quitar: ' + texto(diasSueltos(n, hoyI)) + '">Quitar</button>') + '</div></li>';
      }).join('') + '</ul>' : '<p class="hy-pie">' + (como ? 'No ha apuntado ninguno.' : 'Un viaje o un examen: apúntalo aquí sin tocar tu semana.') + '</p>');
    if (!como) h += V.nuevo ? '<form class="hy-form hy-nuevo" novalidate><div class="hy-dos"><label class="u-campo"><span class="u-etiqueta">Primer día</span><input type="date" name="desde" min="' + texto(hoyI) + '"></label>' +
      '<label class="u-campo"><span class="u-etiqueta">Último día</span><input type="date" name="hasta" min="' + texto(hoyI) + '"></label></div>' +
      '<label class="u-campo"><span class="u-etiqueta">Motivo (si quieres)</span><input type="text" name="motivo" maxlength="120"></label><p class="u-nota">El motivo solo lo ven los socios.</p>' +
      '<p class="hy-aviso" role="status" hidden></p><p class="hy-error" role="alert"></p><div class="n-botones"><button type="button" class="u-btn" data-hy-cancelar>Cancelar</button><button type="submit" class="u-btn u-btn-accion">Añadir estos días</button></div></form>' :
      '<button type="button" class="u-btn hy-ancho" data-hy-nuevo>Añadir días que no puedes</button>';
    return h + '</section>';
  }
  function htmlFuera(l) { var a = avisoFuera(l); return a ? '<b>' + texto(a.fuerte) + '</b> ' + texto(a.resto) : ''; }

  /** El formulario de sus datos (teléfono y talla). */
  function editarDatos(caja, d, ctx, alGuardar) {
    var st = (d.persona || {}).staff || {};
    caja.innerHTML = '<form class="hy-form" novalidate>' +
      '<label class="u-campo"><span class="u-etiqueta">Teléfono</span><input type="tel" name="tel" autocomplete="tel" inputmode="tel" value="' + texto(st.telefono || '') + '"></label>' +
      '<p class="u-nota">Con su prefijo si no es de España (+44…).</p>' +
      '<label class="u-campo"><span class="u-etiqueta">Talla</span><select name="talla"><option value="">Sin talla</option>' +
      ['XS', 'S', 'M', 'L', 'XL', 'XXL'].map(function (t) { return '<option' + (t === st.talla ? ' selected' : '') + '>' + t + '</option>'; }).join('') + '</select></label>' +
      '<p class="hy-error" role="alert"></p><button type="submit" class="u-btn u-btn-accion hy-ancho">Guardar tus datos</button>' +
      '<p class="u-nota">Los correos con los que entras, en tu perfil, en «Tus correos».</p></form>';
    var f = caja.querySelector('form'), err = caja.querySelector('.hy-error'), b = f.querySelector('[type=submit]');
    f.onsubmit = function (e) {
      e.preventDefault();
      b.disabled = true; b.textContent = 'Guardando…'; err.textContent = '';
      ctx.llamar('hoy_mis_datos', [{ telefono: f.tel.value, talla: f.talla.value, staff: st.id }]).then(function (r) {
        st.telefono = r.telefono; st.talla = r.talla;
        ctx.aviso('Tus datos, guardados.');
        alGuardar(r);
      }, function (x) {
        b.disabled = false; b.textContent = 'Guardar tus datos';
        err.textContent = x ? fallo(x) : 'No se ha podido guardar.';
      });
    };
  }

  var TITULOS = { pagos: ['Partidos y pagos', 'Partidos y pagos'], caja: ['Tu caja', 'Su caja'], cuando: ['Cuándo puedes', 'Cuándo puede'], datos: ['Tus datos', 'Sus datos'] };

  /**
   * El perfil en el: la portada y sus apartados, que se abren dentro (Atrás vuelve a la portada: la pila del marco, T1130).
   * como: el id de la persona a la que se mira (''; lo tuyo). { poner(d), soltar() }.
   */
  function montarPerfil(el, ctx, como) {
    var V = { d: null, p: null, error: '', sub: '', est: 'no', de: '', abiertos: {}, semana: null, fuera: null, nuevo: false }, quitar = null, mira = null, pidiendo = false;
    function vivo() { return document.body.contains(el); }
    function soltar() {
      if (mira) { mira.disconnect(); mira = null; }
      if (quitar) { var q = quitar; quitar = null; q(); }
    }
    function pintar() {
      if (!vivo() || !V.d) return;
      if (!V.sub) { el.innerHTML = htmlPerfil(V, como); return; }
      var h = '<div class="hy-sub"><div class="hy-sub-cab"><button type="button" class="hy-atras" data-hy-atras aria-label="Volver al perfil">' + ICO_ATRAS + '</button><h2 tabindex="-1">' + texto(TITULOS[V.sub][como ? 1 : 0]) + '</h2></div><div class="hy-sub-c">';
      var st = (V.d.persona || {}).staff || {};
      if (V.sub === 'datos') h += como ? '<ul class="hy-lista">' + htmlMov('Teléfono', [], st.telefono || 'Sin teléfono') + htmlMov('Talla', [], st.talla || 'Sin talla') + '</ul>' : '';
      else if (!V.p) h += V.error ? '<div class="hy-nada"><b>No se ha podido cargar</b><span>' + texto(V.error) + '</span><button type="button" class="u-btn" data-hy-otra>Probar otra vez</button></div>' : window.UN.esqueleto('bloques', [96, 't', 52, 52], 'Leyendo…');
      else h += V.sub === 'pagos' ? htmlPagos(V, como) : V.sub === 'caja' ? htmlCaja(V, como) : htmlCuando(V, como);
      el.innerHTML = h + '</div></div>';
      if (V.sub === 'datos' && !como) editarDatos(el.querySelector('.hy-sub-c'), V.d, ctx, function () { volver(); });
    }
    function leer() {
      if (pidiendo) return;
      pidiendo = true; V.error = '';
      ctx.llamar('hoy_perfil', [como ? { como: como } : {}]).then(function (p) { pidiendo = false; V.p = p; V.error = ''; repintar(); },
        function (e) { pidiendo = false; if (!V.p) { V.error = fallo(e); repintar(); } });
    }
    /** Al llegar lo de la base: sin borrar lo que se esté escribiendo. */
    function repintar() { if (V.sub === 'datos' || V.nuevo || (V.sub === 'cuando' && V.semana)) return; pintar(); }
    function abrir(sub) {
      V.sub = sub; pintar();
      var pila = window.TELAS_ATRAS;
      if (pila && !quitar) quitar = pila.poner(function () { volver(); });
      // Si se cierra la ventana del perfil con un apartado abierto, se quita su paso del historial.
      if (!mira && window.MutationObserver) { mira = new MutationObserver(function () { if (!vivo()) soltar(); }); mira.observe(document.body, { childList: true, subtree: true }); }
      var t = el.querySelector('.hy-sub-cab');
      if (t) { t.scrollIntoView({ block: 'start' }); t.querySelector('h2').focus({ preventScroll: true }); }
    }
    function volver() {
      var de = V.sub;
      soltar();
      V.sub = ''; V.nuevo = false; V.fuera = null;
      pintar();
      var b = el.querySelector('[data-hy-sub="' + de + '"]'); if (b) b.focus();
    }
    function cambiada() { Object.keys(ULTIMO).forEach(function (k) { delete ULTIMO[k]; }); }
    /** Guarda: primero pregunta qué partidos quedarían fuera (probar); si hay, lo dice y espera a «Guardar igual». */
    function guardar(datos, igual) {
      datos.staff = ((V.d.persona || {}).staff || {}).id;
      var manda = function (probar) { return ctx.llamar('hoy_disponibilidad', [{ datos: Object.assign({}, datos, probar ? { probar: true } : {}) }]); };
      return (igual ? manda(false) : manda(true).then(function (r) { return r.fuera && r.fuera.length ? { espera: r.fuera } : manda(false); })).then(function (r) {
        if (r.espera) return r;
        V.p.semana = r.semana; V.p.no_puede = r.no_puede; cambiada();
        return r;
      });
    }
    function tocada() {
      V.fuera = null;
      var a = el.querySelector('[data-hy-av]'), b = el.querySelector('[data-hy-guardar]');
      a.hidden = true; b.textContent = 'Guardar tu semana'; el.querySelector('[data-hy-err]').textContent = '';
      [].forEach.call(el.querySelectorAll('[data-hy-h]'), function (x) { var k = x.getAttribute('data-hy-h').split('-'); x.setAttribute('aria-pressed', String(!!V.semana.dias[k[0]].horas[k[1]].si)); });
      [].forEach.call(el.querySelectorAll('[data-hy-dia]'), function (x) { x.setAttribute('aria-pressed', String(V.semana.dias[x.getAttribute('data-hy-dia')].horas.every(function (y) { return y.si; }))); });
    }
    function guardarSemana(b) {
      var err = el.querySelector('[data-hy-err]'), igual = !!V.fuera;
      b.disabled = true; b.textContent = igual ? 'Guardando…' : 'Mirando tus partidos…'; err.textContent = '';
      guardar({ semana: semanaParaGuardar(V.semana || V.p.semana) }, igual).then(function (r) {
        if (r.espera) { V.fuera = r.espera; } else { V.semana = null; V.fuera = null; ctx.aviso('Tu semana, guardada.' + ((r.fuera || []).length ? ' Avisamos a tu gestor.' : '')); }
        if (!vivo()) return;
        pintar();
        var x = el.querySelector('[data-hy-guardar]'); if (x) x.focus();
      }, function (e) { if (!vivo()) return; b.disabled = false; b.textContent = igual ? 'Guardar igual' : 'Guardar tu semana'; err.textContent = fallo(e); });
    }
    function nuevos(f) {
      var b = f.querySelector('[type=submit]'), av = f.querySelector('.hy-aviso'), err = f.querySelector('.hy-error'), igual = !av.hidden;
      err.textContent = '';
      if (!f.desde.value) { err.textContent = 'Pon el primer día que no puedes.'; f.desde.focus(); return; }
      b.disabled = true; b.textContent = igual ? 'Guardando…' : 'Mirando tus partidos…';
      guardar({ no: { desde: f.desde.value, hasta: f.hasta.value || f.desde.value, motivo: f.motivo.value } }, igual).then(function (r) {
        if (r.espera) { av.innerHTML = htmlFuera(r.espera); av.hidden = false; b.disabled = false; b.textContent = 'Guardar igual'; return; }
        V.nuevo = false; ctx.aviso('Apuntado.' + ((r.fuera || []).length ? ' Avisamos a tu gestor.' : ''));
        if (!vivo()) return;
        pintar();
        var x = el.querySelector('[data-hy-nuevo]'); if (x) x.focus();
      }, function (e) { b.disabled = false; b.textContent = igual ? 'Guardar igual' : 'Añadir estos días'; err.textContent = fallo(e); });
    }
    function quitarDias(b) {
      var id = b.getAttribute('data-hy-quitar'), n = V.p.no_puede.filter(function (x) { return x.id === id; })[0];
      b.disabled = true;
      guardar({ no: { id: id, quitar: true } }, true).then(function () {
        if (vivo()) pintar();
        ctx.aviso('Quitado: ' + minus(diasSueltos(n, V.d.hoy)) + '.', function () {
          guardar({ no: { desde: n.desde, hasta: n.hasta, motivo: n.motivo } }, true).then(function () { ctx.aviso('Deshecho.'); if (vivo()) pintar(); }, function (e) { ctx.aviso('No se ha deshecho: ' + fallo(e)); });
        });
      }, function (e) { b.disabled = false; ctx.aviso('No se ha quitado: ' + fallo(e)); });
    }
    el.addEventListener('click', function (e) {
      var t = e.target.closest ? e.target.closest('button') : null, v;
      if (!t || !V.d) return;
      var es = function (a) { v = t.getAttribute(a); return v !== null; };
      if (es('data-hy-sub')) abrir(v);
      else if (es('data-hy-atras')) volver();
      else if (es('data-hy-otra')) { leer(); pintar(); }
      else if (es('data-hy-est') || es('data-hy-de')) {
        var at = t.hasAttribute('data-hy-est') ? 'data-hy-est' : 'data-hy-de';
        if (at === 'data-hy-est') V.est = v; else V.de = v;
        pintar();
        var x = el.querySelector('[' + at + '="' + v + '"]'); if (x) x.focus();
      } else if (como) return; // mirando, lo demás no está
      else if (es('data-hy-h') || es('data-hy-dia')) {
        if (!V.semana) V.semana = JSON.parse(JSON.stringify(V.p.semana));
        var k = v.split('-'), hs = V.semana.dias[k[0]].horas;
        if (k.length > 1) hs[k[1]].si = !hs[k[1]].si; else { var todo = hs.every(function (y) { return y.si; }); hs.forEach(function (y) { y.si = !todo; }); }
        tocada();
      } else if (es('data-hy-guardar')) guardarSemana(t);
      else if (es('data-hy-nuevo')) { V.nuevo = true; pintar(); el.querySelector('.hy-nuevo [name=desde]').focus(); }
      else if (es('data-hy-cancelar')) { V.nuevo = false; pintar(); el.querySelector('[data-hy-nuevo]').focus(); }
      else if (es('data-hy-quitar')) quitarDias(t);
    });
    el.addEventListener('submit', function (e) { if (e.target.classList.contains('hy-nuevo')) { e.preventDefault(); nuevos(e.target); } });
    el.addEventListener('input', function (e) { // al cambiar las fechas, el aviso de antes ya no vale
      var f = e.target.closest && e.target.closest('.hy-nuevo');
      if (!f) return;
      f.querySelector('.hy-aviso').hidden = true; f.querySelector('[type=submit]').textContent = 'Añadir estos días';
      if (e.target.name === 'desde') f.hasta.min = f.desde.value || V.d.hoy;
    });
    el.addEventListener('toggle', function (e) { var k = e.target.getAttribute && e.target.getAttribute('data-hy-cubre'); if (k) V.abiertos[k] = e.target.open; }, true);
    return { poner: function (d) { V.d = d; repintar(); leer(); }, soltar: soltar };
  }

  function vesDe(ctx) {
    var ids = (ctx.secciones || []).map(function (s) { return s.id; });
    return function (id) { return ids.indexOf(String(id).toUpperCase()) >= 0; };
  }
  function esSocia(ctx) { return !!ctx.admin || (ctx.roles || []).some(function (r) { return r.rol === 'socio' || r.rol === 'admin'; }); }

  window.UN.registrar('HOY', {
    abrir: function (el, ctx) {
      var ves = vesDe(ctx), SOCIA = esSocia(ctx);
      var url = new URL(location.href), S = { como: url.searchParams.get('como') || '', d: null, viva: true };
      if (S.como) { url.searchParams.delete('como'); history.replaceState(history.state, '', url.pathname + url.search); }
      if (!SOCIA) S.como = '';
      // T0863: desde la ficha de Ajustes › Personas, «Volver» lleva a esa ficha (con el marco: atrás).
      S.desde = S.como && ctx.desde && ctx.desde.id !== 'HOY' ? ctx.desde : null;
      el.classList.add('hy-hoy');
      el.innerHTML = '<div id="hy-franja"></div><div id="hy-cuerpo">' + esqueleto() + '</div><div id="hy-menu"></div>';
      var $ = function (id) { return el.querySelector('#' + id); };

      /* T1125 · Mirando lo que ve otra persona: la franja, su menú en vez del tuyo (Hoy, sus partidos y su perfil) y nada que
       * cambie algo. Ligas se abre dentro, con sus permisos (ctx.mirar). La franja y el menú se pintan una vez (T0980). */
      var suLigas = null; // lo abierto de Ligas ({ cerrar })
      S.vista = 'hoy'; S.mira = null;
      var suPerfil = null; // T1244: su perfil, con sus apartados
      function soltarPerfil() { if (suPerfil) { suPerfil.soltar(); suPerfil = null; } }
      function franja(nombre) {
        var f = $('hy-franja');
        if (!f.firstChild) f.innerHTML = htmlFranja(S.desde ? 'Volver a ' + S.desde.titulo : 'Volver a lo tuyo');
        if (nombre) f.querySelector('b').textContent = nombre;
      }
      function tituloLigas() { return S.mira ? (S.mira.secciones.filter(function (s) { return s.id === 'LIGAS'; })[0] || {}).titulo || '' : ''; }
      function pintarMenu() {
        if (!S.como || !S.d || S.mira === null) return; // cuando se sabe qué ve: así no baila
        var vs = vistasDe(S.d, tituloLigas());
        if (!vs.some(function (v) { return v[0] === S.vista; })) S.vista = 'hoy';
        $('hy-menu').innerHTML = htmlMenu(vs, S.vista, nombreCorto(S.d));
      }
      function soltarLigas() { if (suLigas) { suLigas.cerrar(); suLigas = null; } }
      function ver(vista, partido) {
        soltarLigas(); soltarPerfil();
        S.vista = vista;
        el.classList.toggle('hy-ligas', vista === 'ligas'); // a lo ancho, como en su sección
        [].forEach.call(el.querySelectorAll('[data-hy-vista]'), function (b) { if (b.getAttribute('data-hy-vista') === vista) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
        ctx.ponerTitulo(vista === 'ligas' ? tituloLigas() : vista === 'perfil' ? 'Su perfil' : ctx.titulo);
        window.scrollTo(0, 0);
        if (vista !== 'ligas') { pintar(S.d); return; }
        var caja = document.createElement('div');
        $('hy-cuerpo').innerHTML = ''; $('hy-cuerpo').appendChild(caja);
        suLigas = S.mira.abrir('LIGAS', caja, { partido: partido || '' });
      }
      function dejarDeMirar() {
        soltarLigas(); soltarPerfil();
        document.body.classList.remove('va-mirando');
        el.classList.remove('hy-ligas');
        S.como = ''; S.d = null; S.mira = null; S.vista = 'hoy';
        $('hy-franja').innerHTML = ''; $('hy-menu').innerHTML = '';
        ctx.ponerTitulo(ctx.titulo);
      }
      this._cerrar = function () { S.viva = false; if (S.como) dejarDeMirar(); };

      function pintar(d) {
        if (!ctx.abierta() || !S.viva) return;
        S.d = d;
        if (!S.como) {
          $('hy-cuerpo').innerHTML = htmlCompromiso(d.compromiso, false) + htmlHoy(d, ves, ctx, !(d.compromiso && d.compromiso.texto), false);
          return;
        }
        franja((d.persona || {}).nombre);
        if (S.vista === 'ligas') return;
        var suyo = function (id) { return !!tituloLigas() && String(id).toUpperCase() === 'LIGAS'; };
        suyo.mira = tituloLigas() || 'Ligas';
        if (S.vista === 'perfil') {
          if (!suPerfil) { $('hy-cuerpo').innerHTML = '<div class="hy-perfil"></div>'; suPerfil = montarPerfil($('hy-cuerpo').firstChild, ctx, S.como); }
          suPerfil.poner(d);
          return;
        }
        $('hy-cuerpo').innerHTML = htmlCompromiso(d.compromiso, true) + (S.mira && S.mira.error ? '<p class="u-nota">' + texto('No se han podido abrir sus partidos. ' + S.mira.error) + '</p>' : '') + htmlHoy(d, suyo, ctx, false, true);
      }
      if (S.como) {
        document.body.classList.add('va-mirando');
        franja('');
        var quien = S.como;
        (ctx.mirar ? ctx.mirar(quien) : Promise.reject(new Error('Vuelve a cargar la página.'))).then(function (m) { return m; }, function (e) { return { secciones: [], error: fallo(e) }; }).then(function (m) {
          if (!S.viva || S.como !== quien) return;
          S.mira = m;
          pintarMenu();
          if (S.d) pintar(S.d);
        });
      }
      function cargar() {
        $('hy-cuerpo').setAttribute('aria-busy', 'true');
        pedir(ctx, S.como, function (d) { pintar(d); pintarMenu(); }).then(function () { $('hy-cuerpo').removeAttribute('aria-busy'); }, function (e) {
          $('hy-cuerpo').removeAttribute('aria-busy');
          if (!ctx.abierta() || !S.viva) return;
          var otra = e.message === 'OTRA_CUENTA';
          if (S.d && !otra) { ctx.aviso('No se ha podido poner al día. ' + fallo(e)); return; }
          $('hy-cuerpo').innerHTML = otra ? '<div class="hy-nada"><b>Otra cuenta en este navegador</b><span>' + texto(AVISO_OTRA) + '</span></div>' :
            '<div class="hy-nada"><b>No se ha podido cargar Hoy</b><span>' + texto(fallo(e)) + '</span></div>';
        });
      }

      /** T1103 · Completa una de sus tareas, con «Deshacer». Si falla, la fila sigue ahí y se dice. */
      function completar(b) {
        var id = b.getAttribute('data-hy-completar'), antes = b.getAttribute('data-antes'), titulo = b.getAttribute('data-titulo');
        function otraVez() { Object.keys(ULTIMO).forEach(function (k) { delete ULTIMO[k]; }); if (ctx.abierta()) cargar(); }
        b.disabled = true;
        ctx.llamar('tareas_mover', [{ id: id, estado: 'Completada' }]).then(function () {
          otraVez();
          if (ctx.abierta()) ctx.aviso('Completada: ' + titulo, function () {
            ctx.llamar('tareas_mover', [{ id: id, estado: antes }]).then(function () { ctx.aviso('Deshecho.'); otraVez(); }, function (x) { ctx.aviso('No se ha deshecho: ' + fallo(x)); });
          });
        }, function (x) { b.disabled = false; if (ctx.abierta()) ctx.aviso('No se ha completado: ' + fallo(x)); });
      }
      el.addEventListener('click', function (e) {
        var t = e.target.closest ? e.target.closest('button, a') : null;
        if (!t) return;
        if (t.hasAttribute('data-hy-volver') && S.desde) { ctx.volver(); return; }
        if (t.hasAttribute('data-hy-vista')) { e.preventDefault(); if (S.d) ver(t.getAttribute('data-hy-vista')); return; }
        if (t.hasAttribute('data-hy-abre')) { ver('ligas', t.getAttribute('data-hy-abre')); return; }
        if (t.hasAttribute('data-hy-volver')) { dejarDeMirar(); $('hy-cuerpo').innerHTML = esqueleto(); cargar(); return; }
        if (t.hasAttribute('data-hy-completar') && !S.como) { completar(t); return; }
        // T0950 · Aceptar el compromiso de confidencialidad (con la versión que ha leído).
        if (t.hasAttribute('data-hy-aceptar') && !S.como) {
          var caja = t.closest('.hy-compromiso'), err = caja.querySelector('.hy-error');
          t.disabled = true; t.textContent = 'Guardando…'; err.textContent = '';
          ctx.llamar('proteccion_aceptar', [{ version: t.getAttribute('data-hy-aceptar') }]).then(function () {
            ctx.aviso('Compromiso aceptado. Gracias.');
            Object.keys(ULTIMO).forEach(function (k) { delete ULTIMO[k]; });
            cargar();
          }, function (x) {
            t.disabled = false; t.textContent = 'Aceptar el compromiso';
            err.textContent = x ? fallo(x) : 'No se ha podido guardar.';
          });
        }
      });
      el.addEventListener('change', function (e) {
        if (!e.target.hasAttribute || !e.target.hasAttribute('data-hy-comp-si')) return;
        var b = el.querySelector('[data-hy-aceptar]');
        if (b) b.disabled = !e.target.checked;
      });
      cargar();
      // Lo que cambia en la base mientras está abierta (un acta, un cobro, una tarea): se vuelve a pedir, sin moverse.
      if (ctx.enDirecto) {
        var reloj = null;
        ctx.enDirecto(['partidos', 'sanciones', 'tareas_equipo'], function () { // las que la base publica en tiempo real
          clearTimeout(reloj);
          reloj = setTimeout(function () { if (!ctx.abierta()) return; Object.keys(ULTIMO).forEach(function (k) { delete ULTIMO[k]; }); cargar(); }, 800);
        });
      }
    },
    cerrar: function () { if (this._cerrar) this._cerrar(); }, // T1125: deja de mirar (el menú vuelve a ser el tuyo)
    /** T0823 · «Tu perfil», en el Perfil del marco (bajo su nombre). Sin ficha del staff (una socia), no pinta nada. */
    perfil: function (el, ctx) {
      el.classList.add('hy-perfil');
      el.innerHTML = window.UN.esqueleto('bloques', [52, 52]);
      var suyo = null;
      pedir(ctx, '', function (d) {
        if (!document.body.contains(el)) return;
        el.hidden = !((d.persona || {}).staff);
        if (el.hidden) { el.innerHTML = ''; return; }
        if (!suyo) suyo = montarPerfil(el, ctx, '');
        suyo.poner(d);
      }).catch(function (e) {
        if (!document.body.contains(el) || (suyo && e.message !== 'OTRA_CUENTA')) return;
        el.hidden = false;
        if (suyo) suyo.soltar();
        el.innerHTML = '<p class="u-nota">' + (e.message === 'OTRA_CUENTA' ? texto(AVISO_OTRA) : 'No se ha podido leer lo que te debemos ni tu caja. ' + texto(fallo(e))) + '</p>';
      });
    }
  });
})();
