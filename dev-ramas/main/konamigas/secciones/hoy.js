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
 * - El árbitro sin partidos esta semana: lo dice y le da el siguiente. Lo que cobra este mes, con «Ver por partido».
 * - Su caja, hasta que la entrega, y sus tareas (las 5 siguientes, con «Ver todas en Tareas»).
 * - «Tu perfil» (perfil(el, ctx), en el Perfil del marco bajo su nombre): su nivel de árbitro con los tramos de la tarifa,
 *   lo que cobra este mes y por qué, lo que se le debe (con «Pedir el cobro por WhatsApp»), sus pagos, su caja y sus datos
 *   (teléfono y talla, que cambia él).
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
    acta: ['acta sin cerrar', 'actas sin cerrar'], aplazado: ['aplazado sin fecha', 'aplazados sin fecha'], sin_arbitro: ['partido sin árbitro', 'partidos sin árbitro'],
    doble_arbitro: ['árbitro con partidos a la vez', 'árbitros con partidos a la vez'], doble_equipo: ['equipo con dos partidos el mismo día', 'equipos con dos partidos el mismo día'],
    sin_gestor: ['jornada sin gestor', 'jornadas sin gestor'], sancion: ['sanción sin pagar', 'sanciones sin pagar'], tarea: ['tarea', 'tareas'],
    cobro_senal: ['señal sin pagar', 'señales sin pagar'], cobro_resto: ['inscripción por cobrar', 'inscripciones por cobrar'],
    cobro_camisetas: ['camiseta por cobrar', 'camisetas por cobrar'], cobro_sancion: ['sanción sin pagar', 'sanciones sin pagar'],
    cobro_de_mas: ['pago de más', 'pagos de más'], cobro_devolver: ['devolución pendiente', 'devoluciones pendientes'],
    temporada: ['competición por preparar', 'competiciones por preparar'],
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
    avisar_cambio: 'Avisar del cambio', no_puede_dia: 'Mover el partido', arbitro_no_puede: 'Cambiar el árbitro' };
  /** T1007 · El orden de las secciones en lo atrasado y cómo se llaman. */
  var SECCIONES = [['LIGAS', 'Ligas'], ['EQUIPOS', 'Equipos'], ['COBRAR', 'Por cobrar'], ['CAMISETAS', 'Camisetas'], ['ECONOMIA', 'Economía'], ['TEMPORADA', 'Temporada'], ['TAREAS', 'Tareas']];
  /** T1192 · Lo que se cobra va en «Por cobrar», no en Equipos (lo que hay que devolver, no: es al revés). */
  var COBRAR = /^(cobro_(?!de_mas|devolver)|sancion$)/;
  /** T1192 · Lo atrasado que se dice con su cifra también cuando es uno («1 acta sin cerrar»); lo demás, con su título. */
  var CON_CIFRA = /^(acta|aplazado|sancion|cobro_.*|equipos_.*)$/;
  /** T1192 · El botón de lo atrasado cuando va en grande: [uno, varios]. */
  var BOTON = [[/^aplazado$/, 'Ponerle fecha', 'Ponerles fecha'], [/^acta$/, 'Cerrar el acta', 'Cerrar las actas'], [/^sancion$/, 'Ver la sanción', 'Ver las sanciones'],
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

  /** Lo que cobra en un mes, por concepto y precio: [{ texto, importe }] y el total; «Partidos pitados: 4 × 18 €». */
  function cobroMes(c) {
    var filas = (c && c.filas) || [], por = {}, orden = [];
    var NOM = { 'Árbitro partido': ['Partido pitado', 'Partidos pitados'], 'Gestor partido': ['Partido gestionado', 'Partidos gestionados'],
      'Gestor jornada': ['Jornada gestionada', 'Jornadas gestionadas'], 'Multa': ['Parte de una multa', 'Parte de multas'] };
    filas.forEach(function (f) {
      var k = f.concepto + '|' + (f.importe == null ? '' : Number(f.importe));
      if (!por[k]) { por[k] = { concepto: f.concepto, precio: f.importe == null ? null : Number(f.importe), n: 0, importe: 0 }; orden.push(k); }
      por[k].n++; por[k].importe += Number(f.importe || 0);
    });
    var lineas = orden.map(function (k) {
      var x = por[k], nom = NOM[x.concepto] || [x.concepto, x.concepto];
      var t = (x.n === 1 ? nom[0] : nom[1]);
      if (x.concepto === 'Multa') return { texto: t, importe: x.importe, sin: false };
      if (x.precio == null) return { texto: t + ': ' + x.n + ', sin tarifa todavía', importe: 0, sin: true };
      return { texto: t + ': ' + x.n + ' × ' + euros(x.precio), importe: x.importe, sin: false };
    });
    var pitados = filas.filter(function (f) { return f.concepto === 'Árbitro partido'; }).length;
    return { lineas: lineas, total: lineas.reduce(function (s, l) { return s + l.importe; }, 0), partidos: filas.filter(function (f) { return f.concepto !== 'Multa'; }).length, pitados: pitados };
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

  /** «Llevas 4 partidos en Konamigas: el siguiente es de nivel 1, que va del 1 al 20 y se paga a 18 €. Desde el 21, nivel 2 y 20 €.» */
  function porQue(n, como) {
    if (!n || n.nivel == null) return '';
    var t = (n.lleva ? (como ? 'Lleva ' : 'Llevas ') + plural(n.lleva, 'partido pitado', 'partidos pitados') + ' en Konamigas: el siguiente es de ' : (como ? 'Aún no ha pitado en Konamigas: empieza en el ' : 'Aún no has pitado en Konamigas: empiezas en el ')) +
      'nivel ' + n.nivel + ', que va ' + (n.hasta == null ? 'desde el ' + n.desde : 'del ' + n.desde + ' al ' + n.hasta) + ' y se paga a ' + euros(n.precio) + '.';
    if (n.siguiente) t += ' Desde el ' + n.siguiente.desde + ', nivel ' + n.siguiente.nivel + ' y ' + euros(n.siguiente.precio) + '.';
    return t;
  }

  /** «Árbitro de nivel 1 y gestor de Martes, nivel 3»: sus papeles, en una línea. */
  function papeles(d) {
    var p = d.persona || {}, xs = [], n = nivel(d.nivel);
    if (p.socia) xs.push('socia');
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
  /** Lo que sale en su menú: Hoy, sus partidos (con el título que tiene para esa persona: Mis partidos o Ligas) y su perfil, si lo tiene. */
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

  /* ---------- T0301 · «Cuándo puedes» (DISPONIBILIDAD_STAFF) ---------- */

  var SEMANA = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
  function fechaCorta(iso) { var d = deIso(iso); return d ? d.getUTCDate() + '/' + (d.getUTCMonth() + 1) : ''; }
  /** Una franja en una línea: «Jueves» y «de 20:00 a 23:30, hasta el 31/1» (con «desde el …» si aún no ha empezado). */
  function franja(f, hoyIso) {
    var x = [];
    x.push('de ' + f.desde + ' a ' + f.hasta + (String(f.hasta) < String(f.desde) ? ' (del día siguiente)' : ''));
    if (f.fecha_desde && hoyIso && String(f.fecha_desde) > String(hoyIso)) x.push('desde el ' + fechaCorta(f.fecha_desde));
    if (f.fecha_hasta) x.push((hoyIso && String(f.fecha_hasta) < String(hoyIso) ? 'acabó el ' : 'hasta el ') + fechaCorta(f.fecha_hasta));
    return { dia: f.dia, detalle: x.join(', '), pasada: !!(f.fecha_hasta && hoyIso && String(f.fecha_hasta) < String(hoyIso)) };
  }
  /** Las franjas, por día de la semana (de lunes a domingo) y hora; las que ya acabaron, al final. */
  function franjas(l, hoyIso) {
    return (l || []).map(function (f) { var y = franja(f, hoyIso); y.f = f; return y; }).sort(function (a, b) {
      return (a.pasada - b.pasada) || (SEMANA.indexOf(a.dia) - SEMANA.indexOf(b.dia)) || String(a.f.desde).localeCompare(String(b.f.desde));
    });
  }
  /** Lo que avisa antes de guardar: los partidos que ya pita y quedarían fuera. */
  function avisoFuera(l) {
    if (!l || !l.length) return '';
    return (l.length === 1 ? 'Pitas 1 partido que queda fuera' : 'Pitas ' + l.length + ' partidos que quedan fuera') + ': ' +
      l.slice(0, 3).map(function (p) { return p.cruce + ', ' + diaCorto(p.fecha) + (p.hora ? ' a las ' + p.hora : ''); }).join('; ') +
      (l.length > 3 ? ' y ' + (l.length - 3) + ' más' : '') + '. Si guardas, se avisa a tu gestor para que busque otro árbitro.';
  }

  var CALC = { htmlFranja: htmlFranja, htmlMenu: htmlMenu, vistasDe: vistasDe, franja: franja, franjas: franjas, avisoFuera: avisoFuera, SEMANA: SEMANA, htmlCompromiso: htmlCompromiso, grupos: grupos, esPrimero: esPrimero, porSeccion: porSeccion, atrasados: atrasados, BLOQUEA: BLOQUEA, fila: fila, cuando: cuando, juntar: juntar, filaSemana: filaSemana, cobroMes: cobroMes, nivel: nivel, porQue: porQue,
    papeles: papeles, mensajeCobro: mensajeCobro, enlaceWhatsApp: enlaceWhatsApp, euros: euros, diaCorto: diaCorto, nombreMes: nombreMes, JUNTAR: JUNTAR };
  if (typeof window === 'undefined' || !window.UN) { if (typeof module !== 'undefined') module.exports = CALC; return; }

  /* ======================= pantalla ======================= */

  var ICO_IR = '<svg class="hy-ir" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
  var ICO_ABAJO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  var ICO_HOY = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 9.5h17M8 3v4M16 3v4M9 14.5l2 2 4-4"/></svg>';
  var CLAVE = 'konamigas_hoy_';
  var ULTIMO = {}; // persona → { t, d }: lo último que ha dicho la base en esta página (Hoy y el Perfil lo comparten)

  function leerLocal(k) { try { return JSON.parse(localStorage.getItem(CLAVE + k) || 'null'); } catch (e) { return null; } }
  function guardarLocal(k, v) { try { localStorage.setItem(CLAVE + k, JSON.stringify(v)); } catch (e) {} }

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
    if (!suya || !mia || suya === mia) { try { sessionStorage.removeItem(CLAVE + 'recarga'); } catch (e) {} return false; }
    var ya = false;
    try { ya = !!sessionStorage.getItem(CLAVE + 'recarga'); sessionStorage.setItem(CLAVE + 'recarga', '1'); } catch (e) {}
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
          return '<li><div class="hy-fila"><span class="hy-tx"><b>' + texto(m.concepto) + '</b><span>Cobrado el ' + texto(diaCorto(m.fecha)) + '. ' + (como ? 'Lo entrega' : 'Entrégalo') + ' a una socia esta semana.</span></span>' +
            '<span class="hy-der">' + euros(m.importe) + '</span></div></li>';
        }).join('') + (pe.length > 3 ? '<li><div class="hy-fila hy-mas"><span class="hy-tx"><span>Y ' + plural(pe.length - 3, 'cobro más', 'cobros más') + '</span></span></div></li>' : '') :
          '<li><div class="hy-fila"><span class="hy-tx"><b>' + (como ? 'Guarda ' : 'Guardas ') + euros(cj.saldo) + ' de Konamigas</b><span>' + (como ? 'Lo entrega' : 'Entrégalo') + ' a una socia.</span></span></div></li>') +
        '</ul></section>';
    }
    html += gs.filter(function (g) { return g.id !== 'adelante' && g.id !== 'atrasado' && g.id !== 'primero'; }).map(function (g) { return htmlGrupo(g, ves); }).join('');
    // Lo que cobra este mes (árbitro y gestor): «Diciembre: 4 partidos, 72 €», con «Ver por partido».
    var cm = cobroMes(d.cobro), mes = mayus(nombreMes(h));
    if (p.staff && (p.arbitro || (p.gestor && cm.partidos))) { // sin nada este mes, solo al árbitro (la maqueta: «Este mes no has pitado»)
      html += '<section class="hy-grupo"><h2 class="hy-grupo-t"><span>' + texto(mes) + '</span><span class="hy-cifra">' +
        (cm.partidos ? texto(plural(cm.partidos, 'partido', 'partidos') + ': ' + euros(cm.total)) : '') + '</span></h2>' +
        (cm.partidos ? '<details class="hy-caja hy-por"><summary><span>Ver por partido</span><span class="hy-abajo">' + ICO_ABAJO + '</span></summary><ul class="hy-lista">' +
          ((d.cobro || {}).filas || []).map(function (f) {
            return '<li><div class="hy-fila"><span class="hy-tx"><b>' + texto(diaCorto(f.fecha)) + ', ' + texto(f.concepto === 'Árbitro partido' ? 'pitado' : f.concepto === 'Multa' ? 'parte de una multa' : 'gestionado') +
              '</b><span>' + texto(f.detalle || '') + '</span></span><span class="hy-der">' + (f.importe == null ? 'Sin tarifa' : euros(f.importe)) + '</span></div></li>';
          }).join('') + '</ul></details>' :
          '<p class="hy-caja hy-nota">Este mes no ' + (como ? 'ha ' : 'has ') + (p.arbitro ? 'pitado' : 'gestionado') + ' ningún partido todavía.</p>') + '</section>';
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

  /** «Tu perfil» de una persona: sus papeles, lo que cobra y por qué, lo que se le debe, su caja, sus pagos y sus datos. */
  function htmlPerfil(d, o) {
    var p = d.persona || {}, st = p.staff;
    if (!st) return '';
    var n = nivel(d.nivel), cm = cobroMes(d.cobro), de = d.deuda || {}, html = '';
    html += '<p class="hy-papeles">' + texto(papeles(d)) + '</p>';
    html += htmlCuando(d, o);
    // Lo que cobra este mes.
    html += '<section class="hy-ap"><h3><span>Lo que ' + (o.como ? 'cobra' : 'cobras') + '</span><small>' + texto(nombreMes(d.hoy)) + '</small></h3>' +
      (cm.lineas.length ? cm.lineas.map(function (l) { return '<p class="hy-per' + (l.sin ? ' hy-gris' : '') + '"><span>' + texto(l.texto) + '</span><span class="hy-num">' + (l.sin ? '' : euros(l.importe)) + '</span></p>'; }).join('') +
        '<p class="hy-per hy-total"><span>Total</span><span class="hy-num">' + euros(cm.total) + '</span></p>' :
        '<p class="hy-per hy-gris"><span>Este mes no ' + (o.como ? 'ha ' : 'has ') + (p.arbitro ? 'pitado' : 'gestionado') + ' ningún partido.</span></p>') + '</section>';
    // Por qué cobra lo que cobra.
    if (p.arbitro && n && n.nivel != null) html += '<section class="hy-ap"><h3><span>Por qué ' + euros(n.precio) + ' por partido</span></h3><p class="hy-per hy-texto">' + texto(porQue(n, o.como)) + '</p></section>';
    // Lo que se le debe (y pedirlo por WhatsApp).
    if (Number(de.debe) > 0) {
      html += '<section class="hy-ap"><h3><span>' + (o.como ? 'Le debemos' : 'Te debemos') + '</span></h3>' +
        (Number(de.debe_arbitraje) > 0 ? '<p class="hy-per"><span>De arbitraje</span><span class="hy-num">' + euros(de.debe_arbitraje) + '</span></p>' : '') +
        (Number(de.debe_gestion) > 0 ? '<p class="hy-per"><span>De gestión</span><span class="hy-num">' + euros(de.debe_gestion) + '</span></p>' : '') +
        (Number(de.sin_tarifa) > 0 ? '<p class="hy-per hy-gris"><span>' + texto(plural(Number(de.sin_tarifa), 'partido sin tarifa todavía: no cuenta', 'partidos sin tarifa todavía: no cuentan')) + '</span></p>' : '') +
        (o.como ? (st.telefono ? '<p class="hy-boton"><a class="u-btn" target="_blank" rel="noopener" href="' + texto(enlaceWhatsApp(mensajeCobro(d, true), st.telefono)) + '">Mandarle el resumen por WhatsApp</a></p>' : '') :
          '<p class="hy-boton"><a class="u-btn" target="_blank" rel="noopener" href="' + texto(enlaceWhatsApp(mensajeCobro(d, false))) + '">Pedir el cobro por WhatsApp</a></p>') +
        '</section>';
    }
    // T1114 · Lo pagado de más, aparte de lo que se le debe.
    if (Number(de.de_mas) > 0) {
      html += '<section class="hy-ap"><h3><span>Pagado de más</span></h3>' +
        '<p class="hy-per"><span>Se descuenta de lo próximo</span><span class="hy-num">' + euros(de.de_mas) + '</span></p></section>';
    }
    // Su caja.
    var cj = d.caja;
    if (cj) {
      var pe = cj.por_entregar || [];
      html += '<section class="hy-ap"><h3><span>' + (o.como ? 'Su caja' : 'Tu caja') + '</span></h3><p class="hy-per"><span>' +
        (Number(cj.saldo) > 0 ? texto(plural(pe.length, 'cobro por entregar', 'cobros por entregar')) : 'Nada por entregar') +
        (cj.ultima_entrega ? '<small>Última entrega el ' + texto(diaCorto(cj.ultima_entrega)) + '</small>' : '') + '</span><span class="hy-num hy-grande">' + euros(cj.saldo) + '</span></p></section>';
    }
    // Sus pagos.
    var pg = d.pagos || [];
    if (pg.length) {
      html += '<details class="hy-ap hy-pagos"><summary><h3><span>Pagos recibidos</span><span class="hy-abajo">' + ICO_ABAJO + '</span></h3></summary>' +
        pg.map(function (x) { return '<p class="hy-per"><span>' + texto(x.concepto) + '<small>' + texto(diaCorto(x.fecha)) + ', ' + texto(String(x.de || '').toLowerCase()) + '</small></span><span class="hy-num">' + euros(x.importe) + '</span></p>'; }).join('') +
        '</details>';
    }
    // Sus datos (los cambia él; mirando como otra, solo se ven).
    html += '<section class="hy-ap hy-datos"><h3><span>' + (o.como ? 'Sus datos' : 'Tus datos') + '</span>' + (o.como ? '' : '<button type="button" class="u-btn-texto" data-hy-editar>Cambiar tus datos</button>') + '</h3>' +
      '<p class="hy-per"><span>Teléfono</span><span>' + texto(st.telefono || 'Sin teléfono') + '</span></p>' +
      '<p class="hy-per"><span>Talla</span><span>' + texto(st.talla || 'Sin talla') + '</span></p>' +
      (o.como ? '' : '<p class="hy-per hy-gris"><span>Los correos con los que entras, en «Tus correos», más abajo.</span></p>') + '</section>';
    return html;
  }

  /** T0301 · «Cuándo puedes»: una línea por franja, con «Cambiar»; mirando como otra, solo se ve. */
  function htmlCuando(d, o) {
    var p = d.persona || {}, l = franjas(p.disponibilidad, d.hoy);
    if (!p.arbitro && !p.gestor) return '';
    return '<section class="hy-ap hy-cuando"><h3><span>' + (o.como ? 'Cuándo puede' : 'Cuándo puedes') + '</span>' +
      (o.como ? '' : '<button type="button" class="u-btn-texto" data-hy-franja="">Añadir</button>') + '</h3>' +
      (l.length ? l.map(function (x) {
        return '<p class="hy-per' + (x.pasada ? ' hy-gris' : '') + '"><span>' + texto(x.dia) + '<small>' + texto(x.detalle) + (x.f.notas ? ' (' + texto(x.f.notas) + ')' : '') + '</small></span>' +
          (o.como ? '' : '<button type="button" class="u-btn-texto" data-hy-franja="' + texto(x.f.id) + '">Cambiar</button>') + '</p>';
      }).join('') + '<p class="hy-per hy-gris"><span>' + (o.como ? 'Los días que no están, no cuentan con ' + texto(((p.staff || {}).apodo) || 'esta persona') + '.' :
        'Los días que no están, no cuentan contigo' + (p.arbitro ? ' para pitar' : '') + '.') + '</span></p>' :
        '<p class="hy-per hy-gris"><span>' + (o.como ? 'No ha dicho cuándo puede: cuentan con ' + texto(((p.staff || {}).apodo) || 'esta persona') + ' cualquier día.' :
          'No has dicho cuándo puedes: cuentan contigo cualquier día.') + '</span></p>') + '</section>';
  }

  /**
   * T0301 · Añadir (varios días a la vez) o cambiar una franja, en la caja de «Cuándo puedes». Antes de guardar, pregunta a la
   * base qué partidos que ya pita quedarían fuera (hoy_disponibilidad con probar) y lo dice; «Guardar igual» lo guarda.
   */
  function editarFranja(caja, d, ctx, id, alGuardar) {
    var p = d.persona || {}, st = p.staff || {}, f = (p.disponibilidad || []).filter(function (x) { return x.id === id; })[0] || null;
    var sel = f ? [f.dia] : [];
    caja.innerHTML = '<h3><span>' + (f ? 'Cambiar cuándo puedes' : 'Añadir cuándo puedes') + '</span></h3><form class="hy-form" novalidate>' +
      '<fieldset class="u-campo hy-dias"><legend class="u-etiqueta">' + (f ? 'Día' : 'Días') + '</legend><div class="lg-fila-chips" role="group">' +
      SEMANA.map(function (x) { return '<button type="button" data-dia="' + x + '" aria-pressed="' + (sel.indexOf(x) >= 0) + '" aria-label="' + x + '">' + x.slice(0, 2).toLowerCase() + '</button>'; }).join('') + '</div></fieldset>' +
      '<div class="hy-dos"><label class="u-campo"><span class="u-etiqueta">Desde las</span><input type="time" name="desde" value="' + texto(f ? f.desde : '19:00') + '"></label>' +
      '<label class="u-campo"><span class="u-etiqueta">Hasta las</span><input type="time" name="hasta" value="' + texto(f ? f.hasta : '23:30') + '"></label></div>' +
      '<div class="hy-dos"><label class="u-campo"><span class="u-etiqueta">Desde el</span><input type="date" name="fd" value="' + texto(f ? f.fecha_desde : d.hoy) + '"></label>' +
      '<label class="u-campo"><span class="u-etiqueta">Hasta el (si acaba)</span><input type="date" name="fh" value="' + texto(f && f.fecha_hasta || '') + '"></label></div>' +
      '<p class="hy-aviso" role="status" hidden></p><p class="hy-error" role="alert"></p>' +
      '<div class="n-botones">' + (f ? '<button type="button" class="u-btn u-btn-texto" data-hy-quitar>Quitar este día</button>' : '') +
      '<button type="button" class="u-btn" data-hy-cancelar>Cancelar</button><button type="submit" class="u-btn u-btn-accion">Guardar los días</button></div></form>';
    var fo = caja.querySelector('form'), err = caja.querySelector('.hy-error'), av = caja.querySelector('.hy-aviso'), b = fo.querySelector('[type=submit]'), visto = null;
    function datos(extra) {
      var x = { staff: st.id, dias: sel.slice(), desde: fo.desde.value, hasta: fo.hasta.value, fecha_desde: fo.fd.value, fecha_hasta: fo.fh.value };
      if (f) x.id = f.id;
      Object.keys(extra || {}).forEach(function (k) { x[k] = extra[k]; });
      return x;
    }
    function nuevo() { visto = null; av.hidden = true; b.textContent = 'Guardar los días'; }
    function noSale(x, boton, txt) { // T1006: el error dice qué hacer (UN.fallo), no el texto de la base
      boton.disabled = false; boton.textContent = txt;
      err.textContent = x ? fallo(x) : 'No se ha podido guardar.';
    }
    function hecho(r, que) {
      p.disponibilidad = r.franjas || [];
      ctx.aviso(que + ((r.fuera || []).length ? ': se avisa a tu gestor de ' + plural(r.fuera.length, 'partido', 'partidos') + '.' : '.'));
      alGuardar(r);
    }
    caja.querySelector('.hy-dias').onclick = function (e) {
      var t = e.target.closest && e.target.closest('[data-dia]');
      if (!t) return;
      var x = t.getAttribute('data-dia');
      if (f) sel = [x]; else if (sel.indexOf(x) >= 0) sel.splice(sel.indexOf(x), 1); else sel.push(x);
      [].forEach.call(caja.querySelectorAll('[data-dia]'), function (y) { y.setAttribute('aria-pressed', String(sel.indexOf(y.getAttribute('data-dia')) >= 0)); });
      nuevo();
    };
    fo.oninput = nuevo;
    caja.querySelector('[data-hy-cancelar]').onclick = function () { alGuardar(null); };
    var q = caja.querySelector('[data-hy-quitar]');
    if (q) q.onclick = function () {
      q.disabled = true; q.textContent = 'Quitando…'; err.textContent = '';
      ctx.llamar('hoy_disponibilidad', [{ datos: datos({ quitar: true }) }]).then(function (r) { hecho(r, 'Quitado'); }, function (x) { noSale(x, q, 'Quitar este día'); });
    };
    fo.onsubmit = function (e) {
      e.preventDefault();
      err.textContent = '';
      if (!sel.length) { err.textContent = 'Elige al menos un día.'; return; }
      var guardar = visto !== null; // ya se ha dicho lo que queda fuera: «Guardar igual»
      b.disabled = true; b.textContent = guardar ? 'Guardando…' : 'Mirando tus partidos…';
      ctx.llamar('hoy_disponibilidad', [{ datos: datos(guardar ? {} : { probar: true }) }]).then(function (r) {
        if (guardar || !(r.fuera || []).length) {
          if (!guardar) return ctx.llamar('hoy_disponibilidad', [{ datos: datos() }]).then(function (r2) { hecho(r2, 'Guardado'); });
          return hecho(r, 'Guardado');
        }
        visto = r.fuera; av.textContent = avisoFuera(r.fuera); av.hidden = false;
        b.disabled = false; b.textContent = 'Guardar igual';
      }).catch(function (x) { noSale(x, b, visto !== null ? 'Guardar igual' : 'Guardar los días'); });
    };
    var primero = caja.querySelector('[data-dia]'); if (primero) primero.focus();
  }

  /** El formulario de sus datos (teléfono y talla), en la caja de «Tus datos». */
  function editarDatos(caja, d, ctx, alGuardar) {
    var st = (d.persona || {}).staff || {};
    caja.innerHTML = '<h3><span>Tus datos</span></h3><form class="hy-form" novalidate>' +
      '<label class="u-campo"><span class="u-etiqueta">Teléfono</span><input type="tel" name="tel" autocomplete="tel" inputmode="tel" value="' + texto(st.telefono || '') + '"></label>' +
      '<p class="u-nota">Con su prefijo si no es de España (+44…).</p>' +
      '<label class="u-campo"><span class="u-etiqueta">Talla</span><select name="talla"><option value="">Sin talla</option>' +
      ['XS', 'S', 'M', 'L', 'XL', 'XXL'].map(function (t) { return '<option' + (t === st.talla ? ' selected' : '') + '>' + t + '</option>'; }).join('') + '</select></label>' +
      '<p class="hy-error" role="alert"></p>' +
      '<div class="n-botones"><button type="button" class="u-btn" data-hy-cancelar>Cancelar</button><button type="submit" class="u-btn u-btn-accion">Guardar tus datos</button></div></form>';
    var f = caja.querySelector('form'), err = caja.querySelector('.hy-error'), b = f.querySelector('[type=submit]');
    caja.querySelector('[data-hy-cancelar]').onclick = function () { alGuardar(null); };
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
    f.tel.focus();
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
        soltarLigas();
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
        soltarLigas();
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
        $('hy-cuerpo').innerHTML = S.vista === 'perfil' ? '<div class="hy-perfil">' + htmlPerfil(d, { como: true }) + '</div>' :
          htmlCompromiso(d.compromiso, true) + (S.mira && S.mira.error ? '<p class="u-nota">' + texto('No se han podido abrir sus partidos. ' + S.mira.error) + '</p>' : '') + htmlHoy(d, suyo, ctx, false, true);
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
      var D = null;
      function pintar(d) {
        if (!document.body.contains(el)) return;
        D = d;
        var h = htmlPerfil(d, {});
        if (!h) { el.innerHTML = ''; el.hidden = true; return; }
        el.hidden = false;
        el.innerHTML = h;
      }
      pedir(ctx, '', function (d) { pintar(d); }).catch(function (e) {
        if (!document.body.contains(el) || (D && e.message !== 'OTRA_CUENTA')) return;
        el.hidden = false;
        el.innerHTML = '<p class="u-nota">' + (e.message === 'OTRA_CUENTA' ? texto(AVISO_OTRA) : 'No se ha podido leer lo que cobras ni tu caja. ' + texto(fallo(e))) + '</p>';
      });
      el.addEventListener('click', function (e) {
        var fr = e.target.closest && e.target.closest('[data-hy-franja]');
        if (fr && D) { // T0301 · añadir o cambiar cuándo puede
          var cj = fr.closest('.hy-cuando'), id = fr.getAttribute('data-hy-franja');
          editarFranja(cj, D, ctx, id, function () { Object.keys(ULTIMO).forEach(function (k) { delete ULTIMO[k]; }); pintar(D); var x = el.querySelector('.hy-cuando [data-hy-franja]'); if (x) x.focus(); });
          return;
        }
        var b = e.target.closest && e.target.closest('[data-hy-editar]');
        if (!b || !D) return;
        var caja = b.closest('.hy-datos');
        editarDatos(caja, D, ctx, function () { pintar(D); var x = el.querySelector('[data-hy-editar]'); if (x) x.focus(); });
      });
    }
  });
})();
