/*
 * Tareas · plataforma de Konamigas sobre Supabase (T0838, K6) · clientes/konamigas/modulos/tablero de utilo-apps
 *
 * El tablero de tareas del equipo (socias, gestores y árbitros), que sustituye al kanban de la 4.1 sobre el Excel DAILY
 * KONAMIGAS, con la maqueta aprobada por Javi el 04/12/2026 (https://claude.ai/artifact/4Taty5METjuUgL4o2Gau8P):
 * - En el ordenador, las cinco columnas de siempre (Bloqueada, No iniciada, En curso, Pendiente de revisión, Completada), con
 *   la barra de la plataforma (buscar, Filtros, Tablero o Calendario, Añadir tarea). Se arrastra una tarjeta a otra columna.
 *   En cada tarjeta, lo justo: quién, épica, la prioridad solo si es Alta o Urgente y la fecha si hay que vigilarla (rojo
 *   vencida, naranja dos días o menos). Las programadas («no antes del») van al final de Bloqueada con el borde discontinuo.
 * - En el móvil, una lista por estado (En curso, Pendiente de revisión, No iniciada; Bloqueada y Completada plegadas) y
 *   «Mover a», sin arrastrar.
 * - La ficha, a la derecha (en el móvil, en su lugar): lo que pide algo arriba (quién espera a esta, a qué espera), qué hay
 *   que hacer, los datos, documentos, «Empezar con Claude» (sin empezar) y el historial con cuánto lleva en cada estado.
 * - Calendario: lo que vence, lo que se puede empezar y lo hecho, seis semanas desde la pasada.
 * Quién ve qué lo dice la base (niveles; las sin asignar, solo las socias); también a quién se puede asignar
 * (PERSONAS_TAREAS) y a qué espera cada una (TAREAS_ESPERAS). Escribe con tareas_*; el título vacío lo propone titulo_tarea.
 * Los cálculos (CALC) se prueban en node (herramientas/probar-tablero.js). Estilos: .tk-* de la hoja de Konamigas, las
 * piezas .aj5-* de Ajustes y la barra y la hoja de filtros de estilos/kanban.css.
 */
(function () {
  'use strict';

  var TABLAS = ['TAREAS_EQUIPO', 'EPICAS_EQUIPO', 'HISTORIAL_TAREAS', 'TAREAS_ESPERAS', 'PERSONAS_TAREAS'];
  /** Lo que cambia en la base con cada función: se vuelve a leer al acabar. */
  var CAMBIA = {
    tareas_crear: ['TAREAS_EQUIPO', 'TAREAS_ESPERAS', 'HISTORIAL_TAREAS'], tareas_editar: ['TAREAS_EQUIPO', 'TAREAS_ESPERAS', 'HISTORIAL_TAREAS'],
    tareas_mover: ['TAREAS_EQUIPO', 'TAREAS_ESPERAS', 'HISTORIAL_TAREAS'], tareas_eliminar: ['TAREAS_EQUIPO', 'TAREAS_ESPERAS', 'HISTORIAL_TAREAS'],
    tareas_recuperar: ['TAREAS_EQUIPO', 'TAREAS_ESPERAS', 'HISTORIAL_TAREAS']
  };
  var COLUMNAS = ['Bloqueada', 'No iniciada', 'En curso', 'Pendiente de revisión', 'Completada'];
  /** En el móvil, lo que está en marcha arriba; bloqueadas y completadas, plegadas. */
  var MOVIL = ['En curso', 'Pendiente de revisión', 'No iniciada', 'Bloqueada', 'Completada'];
  var CLASE = { 'Bloqueada': 'bl', 'No iniciada': 'ni', 'En curso': 'ec', 'Pendiente de revisión': 'pr', 'Completada': 'co', 'Eliminada': 'ni' };
  var PRIORIDAD = { '!': 'Baja', '!!': 'Media', '!!!': 'Alta', '!!!!': 'Urgente' };
  var TAMANO = { XS: 'Muy pequeña', S: 'Pequeña', M: 'Mediana', L: 'Grande', XL: 'Muy grande' };
  var ORDENES = { recomendado: 'Recomendado', prioridad: 'Prioridad', fecha: 'Fecha límite', recientes: 'Más recientes', antiguas: 'Más antiguas' };
  var DIAS_COMPLETADAS = [7, 30, 90, 365];
  var DIAS = ['do', 'lu', 'ma', 'mi', 'ju', 'vi', 'sá']; // T1005 · protocolo de diseño: dos letras y en minúscula
  var MAX_TITULO = 50;
  var SEMANAS = 6;

  /* ======================= cálculos (sin pantalla; se prueban en node) ======================= */

  function dos(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + dos(d.getMonth() + 1) + '-' + dos(d.getDate()); }
  function hoy() { return iso(new Date()); }
  function deIso(s) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || '')); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  function sumarDias(s, n) { var d = deIso(s); if (!d) return ''; d.setDate(d.getDate() + n); return iso(d); }
  function diasEntre(a, b) { var x = deIso(a), y = deIso(b); return x && y ? Math.round((y - x) / 864e5) : null; }
  function soloFecha(s) { return String(s || '').slice(0, 10); }
  function sinTildes(s) { return String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function si(v) { return v === true || v === 'true'; }
  /** «2026-12-04 18:40» (la hora de pared de la capa de tablas) o ISO → Date. */
  function momento(s) { return s instanceof Date ? s : new Date(String(s || '').replace(' ', 'T')); }

  /** «vie 11/12», con el año si no es el de hoy. */
  function diaCorto(s, h) {
    var d = deIso(s); if (!d) return '';
    return DIAS[d.getDay()] + ' ' + d.getDate() + '/' + (d.getMonth() + 1) + (String(s).slice(0, 4) !== String(h || hoy()).slice(0, 4) ? '/' + d.getFullYear() : '');
  }
  /** «hace 3 días», «hoy», «ayer». */
  function hace(n) { return n <= 0 ? 'hoy' : n === 1 ? 'ayer' : 'hace ' + n + ' días'; }
  /** «2 días», «1 día», «menos de un día». */
  function duracion(dias) { return dias < 1 ? 'menos de un día' : dias === 1 ? '1 día' : dias + ' días'; }

  /** Abierta: ni Completada ni Eliminada. */
  function abierta(t) { return t.ESTADO !== 'Completada' && t.ESTADO !== 'Eliminada'; }
  /** Programada: con un «no antes del» que aún no ha llegado (y sin cerrar). */
  function programada(t, h) { return abierta(t) && !!t.DISPONIBLE_DESDE && soloFecha(t.DISPONIBLE_DESDE) > (h || hoy()); }
  /** En qué columna va: la de su estado; una programada, al final de Bloqueada. Una eliminada, en ninguna. */
  function columnaDe(t, h) { return t.ESTADO === 'Eliminada' ? null : programada(t, h) ? 'Bloqueada' : t.ESTADO; }
  /** Alta o Urgente: lo único de la prioridad que sale en la tarjeta. */
  function prioridadVisible(t) { return t.P === '!!!' || t.P === '!!!!' ? PRIORIDAD[t.P] : ''; }

  /**
   * La fecha de la tarjeta, si hay que vigilarla: { texto, clase } (rojo vencida, naranja hoy o en dos días, gris más tarde),
   * «Cerrada el …» en las completadas, «No antes del …» en las programadas. Sin fecha, null.
   */
  function fechaTarjeta(t, h) {
    h = h || hoy();
    if (t.ESTADO === 'Completada') return t.FECHA_CIERRE ? { texto: 'Cerrada el ' + diaCorto(t.FECHA_CIERRE, h), clase: 'co' } : null;
    if (programada(t, h)) return { texto: 'No antes del ' + diaCorto(t.DISPONIBLE_DESDE, h), clase: '' };
    if (!t.DEADLINE || t.ESTADO === 'Eliminada') return null;
    var n = diasEntre(h, soloFecha(t.DEADLINE)), d = diaCorto(t.DEADLINE, h);
    if (n < 0) return { texto: (n === -1 ? 'Vencida ayer, ' : 'Vencida hace ' + (-n) + ' días, ') + d, clase: 'bl' };
    if (n === 0) return { texto: 'Vence hoy', clase: 'pr' };
    if (n === 1) return { texto: 'Vence mañana, ' + d, clase: 'pr' };
    if (n === 2) return { texto: 'Vence el ' + d, clase: 'pr' };
    return { texto: 'Vence el ' + d, clase: '' };
  }

  /** Los nombres cortos del equipo: el apodo del staff (el de Ligas) o el nombre de pila; si dos coinciden, con la inicial del apellido. */
  function nombresCortos(personas) {
    var pila = {}, out = {};
    var corto = function (p) { return String(p.APODO || '').trim() || String(p.NOMBRE || '').trim().split(/\s+/)[0] || ''; };
    (personas || []).forEach(function (p) { var n = corto(p); pila[n] = (pila[n] || 0) + 1; });
    (personas || []).forEach(function (p) {
      var ps = String(p.NOMBRE || '').trim().split(/\s+/), n = corto(p);
      out[p.ID] = pila[n] > 1 && ps[1] ? n + ' ' + ps[1].charAt(0) + '.' : n;
    });
    return out;
  }

  /** El número de una tarea escrito de cualquier forma (73, T73, t0073) → T0073; si no lo es, ''. */
  function idDe(q) { var m = /^\s*t?\s*(\d{1,6})\s*$/i.exec(String(q || '')); return m ? 'T' + (m[1].length >= 4 ? m[1] : ('0000' + m[1]).slice(-4)) : ''; }

  /** Si una tarea sale con lo buscado: el número exacto, o todas las palabras en el número, el título o lo que pide. */
  function casaBusca(t, q) {
    q = String(q || '').trim(); if (!q) return true;
    var id = idDe(q); if (id) return t.ID === id;
    var txt = sinTildes([t.ID, t.TITULO, t.DESCRIPCION].join(' '));
    return sinTildes(q).split(/\s+/).every(function (p) { return txt.indexOf(p) >= 0; });
  }

  /**
   * Las que salen con los filtros. F: { persona: '' todas | '-' sin asignar | id, epica, completadas (días), busca }.
   * Buscando, también las completadas de antes y las eliminadas (para recuperarlas).
   */
  function filtrar(ts, F, h) {
    h = h || hoy(); F = F || {};
    var dias = Number(F.completadas) || 30, desde = sumarDias(h, -dias);
    return (ts || []).filter(function (t) {
      if (F.persona === '-' ? !!t.ASIGNADO : F.persona && t.ASIGNADO !== F.persona) return false;
      if (F.epica && t.EPICA !== F.epica) return false;
      if (F.busca) return casaBusca(t, F.busca);
      if (t.ESTADO === 'Eliminada') return false;
      if (t.ESTADO === 'Completada' && soloFecha(t.FECHA_CIERRE || '') < desde) return false;
      return true;
    });
  }

  var PESO = { '!': 1, '!!': 2, '!!!': 3, '!!!!': 4 };
  /** Orden de una columna. Recomendado: lo que vence en 7 días (lo vencido, primero), después prioridad y fecha límite. */
  function ordenar(ts, orden, h) {
    h = h || hoy();
    var pronto = function (t) { return t.DEADLINE && diasEntre(h, soloFecha(t.DEADLINE)) <= 7 ? 0 : 1; };
    var dl = function (t) { return t.DEADLINE ? soloFecha(t.DEADLINE) : '9999'; };
    var cmp = {
      recomendado: function (a, b) { return pronto(a) - pronto(b) || (pronto(a) ? 0 : dl(a) < dl(b) ? -1 : dl(a) > dl(b) ? 1 : 0) || (PESO[b.P] || 0) - (PESO[a.P] || 0) || (dl(a) < dl(b) ? -1 : dl(a) > dl(b) ? 1 : 0); },
      prioridad: function (a, b) { return (PESO[b.P] || 0) - (PESO[a.P] || 0) || (dl(a) < dl(b) ? -1 : dl(a) > dl(b) ? 1 : 0); },
      fecha: function (a, b) { return dl(a) < dl(b) ? -1 : dl(a) > dl(b) ? 1 : (PESO[b.P] || 0) - (PESO[a.P] || 0); },
      recientes: function (a, b) { return String(b.CREADA || b.ID) < String(a.CREADA || a.ID) ? -1 : String(b.CREADA || b.ID) > String(a.CREADA || a.ID) ? 1 : 0; },
      antiguas: function (a, b) { return String(a.CREADA || a.ID) < String(b.CREADA || b.ID) ? -1 : String(a.CREADA || a.ID) > String(b.CREADA || b.ID) ? 1 : 0; }
    }[orden] || null;
    return ts.slice().sort(function (a, b) { return (cmp ? cmp(a, b) : 0) || (a.ID < b.ID ? -1 : a.ID > b.ID ? 1 : 0); });
  }

  /** Las columnas: { estado: [tareas] }, en su orden; en Bloqueada, las programadas al final. Las completadas, las últimas cerradas arriba. */
  function columnas(ts, orden, h) {
    h = h || hoy();
    var out = {};
    COLUMNAS.forEach(function (c) { out[c] = []; });
    (ts || []).forEach(function (t) { var c = columnaDe(t, h); if (c && out[c]) out[c].push(t); });
    COLUMNAS.forEach(function (c) {
      if (c === 'Completada') out[c] = out[c].slice().sort(function (a, b) { return String(b.FECHA_CIERRE || '') < String(a.FECHA_CIERRE || '') ? -1 : String(b.FECHA_CIERRE || '') > String(a.FECHA_CIERRE || '') ? 1 : (a.ID < b.ID ? 1 : -1); });
      else out[c] = ordenar(out[c], orden, h);
      if (c === 'Bloqueada') out[c] = out[c].filter(function (t) { return !programada(t, h); }).concat(out[c].filter(function (t) { return programada(t, h); }));
    });
    return out;
  }

  /** A qué estados puede pasar una tarea con «Mover a» (no al suyo; Eliminada, solo con Eliminar). */
  function destinos(t) { return t.ESTADO === 'Eliminada' ? [] : COLUMNAS.filter(function (e) { return e !== t.ESTADO || (e === 'Bloqueada' && si(t.BLOQUEO_AUTO)); }); }

  /**
   * A qué espera (las que siguen abiertas) y quién espera a esta. esperas: filas de TAREAS_ESPERAS. tareas: por ID.
   * { espera: [{ id, titulo, de }], bloquea: [{ id, titulo, asignado }] }; la que no se ve, con «de» («las socias») y sin título.
   */
  function relaciones(id, esperas, tareas) {
    var espera = [], bloquea = [];
    (esperas || []).forEach(function (e) {
      if (e.ID_TAREA === id && si(e.ABIERTA)) espera.push({ id: e.DEPENDE_DE, titulo: si(e.LA_VES) ? e.TITULO : '', de: si(e.LA_VES) ? '' : e.DE_QUIEN });
      if (e.DEPENDE_DE === id) { var o = tareas[e.ID_TAREA]; if (o && abierta(o)) bloquea.push({ id: o.ID, titulo: o.TITULO, asignado: o.ASIGNADO }); }
    });
    return { espera: espera, bloquea: bloquea };
  }

  /** «Espera a T0416, de Laura» / «Espera a una tarea de las socias» / «Espera la oferta…» (a mano): lo que dice la tarjeta de una bloqueada. */
  function textoEspera(t, rel, nombres, tareas) {
    if (t.ESTADO !== 'Bloqueada') return '';
    if (!si(t.BLOQUEO_AUTO) && t.MOTIVO_BLOQUEO) {
      var mo = String(t.MOTIVO_BLOQUEO).trim();
      return /^espera/i.test(mo) ? mo.charAt(0).toUpperCase() + mo.slice(1) : 'Espera: ' + mo.charAt(0).toLowerCase() + mo.slice(1);
    }
    var e = (rel && rel.espera) || [];
    if (!e.length) return si(t.BLOQUEO_AUTO) ? 'Espera a otra tarea' : 'Bloqueada a mano';
    var x = e[0], o = tareas && tareas[x.id];
    var una = x.titulo ? x.id + (o && o.ASIGNADO && nombres[o.ASIGNADO] ? ', de ' + nombres[o.ASIGNADO] : '') : 'una tarea de ' + (x.de || 'otro nivel');
    return 'Espera a ' + una + (e.length > 1 ? ' y ' + (e.length - 1) + ' más' : '');
  }

  /**
   * El tiempo en cada estado, del historial (filas de HISTORIAL_TAREAS de esa tarea): { actual: «Sin empezar desde hace 7 días»,
   * por: [[estado, días]] } con los días que ha pasado en cada uno (el actual, hasta ahora).
   */
  function tiempos(t, hist, ahora) {
    ahora = ahora ? momento(ahora) : new Date();
    var cambios = (hist || []).filter(function (x) { return x.ID_TAREA === t.ID && (x.TIPO === 'Estado' || x.TIPO === 'Creada'); })
      .slice().sort(function (a, b) { return String(a.CUANDO) < String(b.CUANDO) ? -1 : String(a.CUANDO) > String(b.CUANDO) ? 1 : 0; });
    var tramos = [], desde = t.CREADA ? momento(t.CREADA) : null, estado = 'No iniciada';
    cambios.forEach(function (c) {
      var cu = momento(c.CUANDO);
      if (c.TIPO === 'Creada') { desde = cu; estado = c.ESTADO_DESPUES || estado; return; }
      if (desde) tramos.push([c.ESTADO_ANTES || estado, (cu - desde) / 864e5]);
      desde = cu; estado = c.ESTADO_DESPUES || estado;
    });
    var dias = desde ? Math.floor((ahora - desde) / 864e5) : null;
    if (desde) tramos.push([t.ESTADO, (ahora - desde) / 864e5]);
    var por = {}, orden = [];
    tramos.forEach(function (x) { if (!(x[0] in por)) { por[x[0]] = 0; orden.push(x[0]); } por[x[0]] += x[1]; });
    var nombre = { 'No iniciada': 'Sin empezar', 'En curso': 'En curso', 'Bloqueada': 'Bloqueada', 'Pendiente de revisión': 'Pendiente de revisión', 'Completada': 'Completada', 'Eliminada': 'Eliminada' }[t.ESTADO];
    return {
      actual: dias == null ? '' : nombre + ' desde ' + (dias === 0 ? 'hoy' : dias === 1 ? 'ayer' : 'hace ' + dias + ' días'),
      por: orden.map(function (e) { return [e, Math.floor(por[e])]; })
    };
  }

  /**
   * El calendario: SEMANAS semanas de lunes a domingo desde el lunes de la semana pasada (más «desplazar» semanas). Cada día,
   * { fecha, hoy, pasado, cosas: [{ tipo: vencida|vence|empezar|hecha, t }] }.
   */
  function calendario(ts, h, desplazar, semanas) {
    h = h || hoy();
    var d = deIso(h), lunes = sumarDias(h, -((d.getDay() + 6) % 7) - 7 + 7 * (desplazar || 0)), n = 7 * (semanas || SEMANAS), dias = [], ix = {};
    for (var i = 0; i < n; i++) { var f = sumarDias(lunes, i); ix[f] = dias.length; dias.push({ fecha: f, hoy: f === h, pasado: f < h, cosas: [] }); }
    (ts || []).forEach(function (t) {
      if (t.ESTADO === 'Eliminada') return;
      var dl = soloFecha(t.DEADLINE), dd = soloFecha(t.DISPONIBLE_DESDE), fc = soloFecha(t.FECHA_CIERRE);
      if (abierta(t) && dl && dl in ix) dias[ix[dl]].cosas.push({ tipo: dl < h ? 'vencida' : 'vence', t: t });
      if (abierta(t) && dd && dd in ix) dias[ix[dd]].cosas.push({ tipo: 'empezar', t: t });
      if (t.ESTADO === 'Completada' && fc && fc in ix) dias[ix[fc]].cosas.push({ tipo: 'hecha', t: t });
    });
    return dias;
  }

  /**
   * T0823 · Las tareas de alguien para Hoy: las suyas abiertas, sin las bloqueadas ni las programadas. Las vencidas aparte (van
   * con lo atrasado) y, de las demás, las 5 primeras por el orden recomendado. { vencidas, siguientes, total }.
   */
  function tusTareas(ts, yo, h, max) {
    h = h || hoy();
    var mias = (ts || []).filter(function (t) { return t.ASIGNADO === yo && abierta(t) && t.ESTADO !== 'Bloqueada' && !programada(t, h); });
    var venc = mias.filter(function (t) { return t.DEADLINE && soloFecha(t.DEADLINE) < h; });
    var resto = ordenar(mias.filter(function (t) { return venc.indexOf(t) < 0; }), 'recomendado', h);
    return { vencidas: ordenar(venc, 'fecha', h), siguientes: resto.slice(0, max || 5), total: mias.length };
  }

  /** «COP · T0416 Cerrar los grupos de la Kopa»: el nombre del chat con Claude, con el código de la épica. */
  function nombreChat(t, epicas) {
    var e = (epicas || []).filter(function (x) { return x.EPICA === t.EPICA; })[0];
    return (e ? e.ID + ' · ' : '') + t.ID + ' ' + t.TITULO;
  }

  /** Los documentos («Nombre: enlace», uno por línea): [{ nombre, url }]; una línea sin enlace, como texto. */
  function documentos(s) {
    return String(s || '').split(/\n+/).map(function (l) { return l.trim(); }).filter(Boolean).map(function (l) {
      var m = /^(.*?)\s*[:–-]?\s*(https?:\/\/\S+)\s*$/.exec(l);
      return m ? { nombre: m[1].replace(/[:\s]+$/, '') || m[2], url: m[2] } : { nombre: l, url: '' };
    });
  }

  /** El título provisional si la IA no contesta (como functions/titulo_tarea/flujo.mjs): «[Sin título] » y el principio de lo que pide. */
  function tituloProvisional(solicitud) {
    var pre = '[Sin título] ', hueco = MAX_TITULO - pre.length;
    var r = String(solicitud || '').replace(/^SOLICITUD:\s*/i, '').replace(/\s+/g, ' ').trim();
    if (r.length > hueco) { r = r.slice(0, hueco + 1); r = r.slice(0, Math.max(r.lastIndexOf(' '), 0)) || r.slice(0, hueco); }
    r = r.replace(/[.,;:\s]+$/, '');
    return (pre + r.charAt(0).toUpperCase() + r.slice(1)).trim();
  }

  /** Lo que se guarda: el aviso de lo que falta, o ''. d: { titulo, descripcion, epica, asignado }, conTitulo: si es obligatorio. */
  function validar(d, conTitulo) {
    if (!String(d.descripcion || '').trim()) return 'Di qué hay que hacer.';
    if (!d.epica) return 'Elige la épica.';
    if (conTitulo && !String(d.titulo || '').trim()) return 'Escribe el título.';
    if (String(d.titulo || '').trim().length > MAX_TITULO) return 'El título, como mucho ' + MAX_TITULO + ' letras (tiene ' + String(d.titulo).trim().length + ').';
    if (d.deadline && d.disponible_desde && d.disponible_desde > d.deadline) return '«No antes del» es después de la fecha límite.';
    return '';
  }

  /** Quita «VALIDAR:», «P0001:» y el nombre de la columna en mayúsculas del aviso de la base. */
  function limpio(e) {
    // T1006: lo técnico no se enseña (UN.fallo, en el núcleo); lo que es para ella, sin su prefijo.
    var s = typeof window !== 'undefined' && window.UN && typeof window.UN.fallo === 'function' ? window.UN.fallo(e) : String((e && e.message) || e || '').replace(/^(P0001|VALIDAR|ERROR):\s*/, '');
    var m = /^([A-Z_]+):\s*(.*)$/.exec(s);
    if (m) s = /^(es obligatoria)/.test(m[2]) ? m[1].toLowerCase().replace(/_/g, ' ') + ': ' + m[2] : m[2];
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  var CALC = { hoy: hoy, sumarDias: sumarDias, diaCorto: diaCorto, abierta: abierta, programada: programada, columnaDe: columnaDe,
    prioridadVisible: prioridadVisible, fechaTarjeta: fechaTarjeta, nombresCortos: nombresCortos, idDe: idDe, casaBusca: casaBusca,
    filtrar: filtrar, ordenar: ordenar, columnas: columnas, destinos: destinos, relaciones: relaciones, textoEspera: textoEspera,
    tiempos: tiempos, calendario: calendario, tusTareas: tusTareas, tituloProvisional: tituloProvisional, nombreChat: nombreChat, documentos: documentos, validar: validar,
    limpio: limpio, duracion: duracion, hace: hace, TABLAS: TABLAS, CAMBIA: CAMBIA, COLUMNAS: COLUMNAS, MOVIL: MOVIL, PRIORIDAD: PRIORIDAD, TAMANO: TAMANO };
  if (typeof window === 'undefined' || !window.UN) { if (typeof module !== 'undefined') module.exports = CALC; return; }

  /* ======================= pantalla ======================= */

  var RAIZ = (function () { var s = document.currentScript && document.currentScript.src; return s ? s.replace(/konamigas\/secciones\/[^/]*$/, '') : '../../'; })();
  var VERSION = (function () { var s = document.currentScript && document.currentScript.src; var m = s && /[?&]v=([^&]+)/.exec(s); return m ? m[1] : '1'; })();
  var ICO_FILTROS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4"/></svg>';
  var ICO_CERRAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  var ICO_MAS = '<svg class="u-icono" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
  var ICO_ATRAS = '<svg class="u-icono" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>';
  var ICO_ADELANTE = '<svg class="u-icono" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
  var ICO_TABLERO = '<svg class="u-icono" viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="4" width="5" height="16" rx="1.2"/><rect x="9.5" y="4" width="5" height="11" rx="1.2"/><rect x="15.5" y="4" width="5" height="7" rx="1.2"/></svg>';
  var ICO_CAL = '<svg class="u-icono" viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/></svg>';
  var ICO_LAPIZ = '<svg class="u-icono" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>';
  var ICO_COPIAR = '<svg class="u-icono" viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8"/></svg>';
  var ICO_ABAJO = '<svg class="u-icono" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  var MOVIL_MQ = '(max-width: 899px)';

  function texto(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function leerLocal(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } }
  function guardarLocal(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* el navegador no deja guardar: solo no se recuerda */ } }
  function opciones(vs, sel, vacio) {
    return (vacio !== undefined ? '<option value="">' + texto(vacio) + '</option>' : '') + vs.map(function (o) {
      if (!Array.isArray(o)) o = [o, o];
      return '<option value="' + texto(o[0]) + '"' + (String(o[0]) === String(sel == null ? '' : sel) ? ' selected' : '') + '>' + texto(o[1]) + '</option>';
    }).join('');
  }
  function pill(e) { return '<span class="aj5-pill" style="--c:var(--estado-' + (CLASE[e] || 'ni') + ')">' + texto(e) + '</span>'; }
  function esMovil() { return !!(window.matchMedia && window.matchMedia(MOVIL_MQ).matches); }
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

  /* ---------- LA HOJA DE FILTROS: la de Ligas (competicion.js), igual ---------- */
  var HOJA_MAX = 8;
  function grupoHoja(o) {
    var sel = [String(o.sel)];
    var larga = o.vs.length > HOJA_MAX, mas = 0, k = 0;
    var bs = o.vs.map(function (x) {
      var p = sel.indexOf(String(x[0])) >= 0, oculta = false;
      if (k++ >= HOJA_MAX && larga && !o.abierto && !p) { oculta = true; mas++; }
      return '<button type="button" class="en-chip" data-g="' + texto(o.k) + '" data-v="' + texto(x[0]) + '" data-txt="' + texto(sinTildes(x[1])) + '"' +
        ' aria-pressed="' + p + '"' + (oculta ? ' data-oculta hidden' : '') + '>' + texto(x[1]) + '</button>';
    });
    return '<div class="en-grupo" data-grupo="' + texto(o.k) + '"><h3 class="en-hoja-h">' + texto(o.t) + '</h3>' +
      (larga ? '<input type="search" class="en-hoja-busca" data-gbusca="' + texto(o.k) + '" placeholder="' + texto(o.buscar || 'Buscar') + '" aria-label="' + texto(o.buscar || 'Buscar') + '" autocomplete="off">' : '') +
      '<div class="en-chips" role="group" aria-label="' + texto(o.t) + '">' + bs.join('') + '</div>' +
      (mas ? '<button type="button" class="en-hoja-mas" data-gmas="' + texto(o.k) + '">' + (mas === 1 ? 'Ver otra' : 'Ver las otras ' + mas) + '</button>' : '') +
      '<p class="en-hoja-nada" hidden>Ninguna con ese nombre.</p></div>';
  }
  function buscarEnGrupo(input) {
    var q = sinTildes(input.value.trim()), g = input.closest('.en-grupo'), n = 0;
    [].forEach.call(g.querySelectorAll('.en-chip[data-txt]'), function (b) {
      var ve = q ? b.getAttribute('aria-pressed') === 'true' || q.split(/\s+/).every(function (p) { return b.getAttribute('data-txt').indexOf(p) >= 0; }) : !b.hasAttribute('data-oculta');
      b.hidden = !ve; if (ve) n++;
    });
    var m = g.querySelector('.en-hoja-mas'); if (m) m.hidden = !!q;
    g.querySelector('.en-hoja-nada').hidden = !q || n > 0;
  }
  function repintarHoja(form, pintarH, foco) {
    var bs = {}, y = form.scrollTop;
    [].forEach.call(form.querySelectorAll('[data-gbusca]'), function (i) { if (i.value) bs[i.getAttribute('data-gbusca')] = i.value; });
    pintarH();
    form.scrollTop = y;
    Object.keys(bs).forEach(function (k) { var i = form.querySelector('[data-gbusca="' + k + '"]'); if (i) { i.value = bs[k]; buscarEnGrupo(i); } });
    var x = foco && form.querySelector(foco); if (x) try { x.focus({ preventScroll: true }); } catch (e) { x.focus(); }
  }

  window.UN.registrar('TAREAS', {
    abrir: function (el, ctx) {
      estilos(el);
      var T = ctx.tablas, nada = function () {};
      var CLAVE = 'tk_' + String(ctx.correo || ctx.persona || '').toLowerCase().replace(/\W+/g, '');
      var yo = ctx.personaId || '';
      var F = leerLocal(CLAVE + '_f', {});
      F.busca = '';
      if (ctx.recordar) ctx.recordar(F, ['busca']); // T1085
      if (!ORDENES[F.orden]) F.orden = 'recomendado';
      if (DIAS_COMPLETADAS.indexOf(Number(F.completadas)) < 0) F.completadas = 30;
      var S = { vista: leerLocal(CLAVE + '_vista', 'tablero') === 'calendario' ? 'calendario' : 'tablero', sel: '', semanas: 0, leido: false,
        plegadas: leerLocal(CLAVE + '_pl', { 'Bloqueada': 1, 'Completada': 1 }), verHistorial: false };
      if (ctx.recordar) ctx.recordar(S, ['sel', 'semanas']); // T1085
      var url = new URL(location.href), pedida = url.searchParams.get('t') || '';
      if (pedida) { url.searchParams.delete('t'); history.replaceState(history.state, '', url.pathname + url.search); }

      el.classList.add('tk');
      el.innerHTML = '<div class="filtros tb-fil tk-barra">' +
          '<label class="busca" data-cab-buscar><span class="u-oculto">Buscar por número o palabra</span><input type="search" id="tk-busca" placeholder="Buscar" autocomplete="off"></label>' +
          '<button id="tk-fil" data-cab-filtrar class="sec en-filtros" type="button" aria-haspopup="dialog">' + ICO_FILTROS + '<span>Filtros</span><span id="tk-fil-n" class="k-fil-n" hidden></span></button>' +
          '<div class="tk-vista" role="group" aria-label="Vista"><button type="button" data-vista="tablero">' + ICO_TABLERO + '<span>Tablero</span></button><button type="button" data-vista="calendario">' + ICO_CAL + '<span>Calendario</span></button></div>' +
          '<button type="button" class="u-btn u-btn-accion tk-anadir" id="tk-mas">' + ICO_MAS + '<span>Añadir tarea</span></button>' +
        '</div><div class="aj5 tk-cuerpo" id="tk-cuerpo">' + (esMovil() ? window.UN.esqueleto('lista', 6, 'Buscando las tareas…') : '<div class="tk-cols">' + window.UN.esqueleto('tablero', 4, 'Buscando las tareas…') + '</div>') + '</div>' +
        '<button type="button" class="tk-fab" data-barra-mas id="tk-fab" aria-label="Añadir tarea">' + ICO_MAS + '</button>' +
        '<div id="alta-velo"><form id="alta-form" novalidate></form></div>' +
        '<div class="u-velo" id="tk-velo"><div class="u-ventana" role="dialog" aria-modal="true" aria-labelledby="tk-vt"><div class="n-ventana aj5" id="tk-vent"></div></div></div>';
      var $ = function (id) { return el.querySelector('#' + id); };
      var cuerpo = $('tk-cuerpo'), velo = $('tk-velo'), vent = $('tk-vent'), altaVelo = $('alta-velo'), altaForm = $('alta-form');

      /* ---------- datos ---------- */

      var M = {};
      function preparar() {
        var h = hoy();
        M = { h: h, tareas: T.filas('TAREAS_EQUIPO'), epicas: T.filas('EPICAS_EQUIPO').slice().sort(function (a, b) { return a.EPICA < b.EPICA ? -1 : 1; }),
          hist: T.filas('HISTORIAL_TAREAS'), esperas: T.filas('TAREAS_ESPERAS'), personas: T.filas('PERSONAS_TAREAS').slice().sort(function (a, b) { return String(a.NOMBRE) < String(b.NOMBRE) ? -1 : 1; }) };
        M.ix = {}; M.tareas.forEach(function (t) { M.ix[t.ID] = t; });
        M.nombres = nombresCortos(M.personas);
        M.nombresYo = Object.assign({}, M.nombres); if (yo) M.nombresYo[yo] = 'ti';
        M.ixP = {}; M.personas.forEach(function (p) { M.ixP[p.ID] = p; });
        M.miNivel = M.ixP[yo] ? Number(M.ixP[yo].NIVEL) : (ctx.admin ? 3 : 0);
        if (!M.miNivel && (ctx.roles || []).some(function (r) { return r.rol === 'admin' || r.rol === 'socio'; })) M.miNivel = 3;
      }
      function nombre(id) { return id ? (id === yo ? 'Tú' : M.nombres[id] || 'Alguien sin acceso') : 'Sin asignar'; }
      function llamar(fn, args) {
        return ctx.llamar(fn, [args]).then(function (r) { return T.refrescar(CAMBIA[fn] || [], true).catch(nada).then(function () { return r; }); });
      }

      /* ---------- pintar ---------- */

      function cuantosFiltros() { return (F.persona ? 1 : 0) + (F.epica ? 1 : 0) + (F.orden !== 'recomendado' ? 1 : 0) + (Number(F.completadas) !== 30 ? 1 : 0); }
      function pintar() {
        if (!ctx.abierta()) return;
        preparar();
        var n = cuantosFiltros(), b = $('tk-fil-n');
        b.hidden = !n; b.textContent = n || '';
        [].forEach.call(el.querySelectorAll('[data-vista]'), function (x) { x.setAttribute('aria-pressed', x.getAttribute('data-vista') === S.vista ? 'true' : 'false'); });
        if (!S.leido) return;
        var ficha = S.sel && M.ix[S.sel] ? htmlFicha(M.ix[S.sel]) : '';
        if (S.sel && !ficha) S.sel = '';
        var lista = S.vista === 'calendario' ? htmlCalendario() : esMovil() ? htmlListaMovil() : htmlTablero();
        cuerpo.innerHTML = '<div class="aj5-partida tk-partida' + (ficha ? ' aj5-con' : '') + '"><div class="tk-lista">' + lista + '</div>' +
          (ficha ? '<aside class="aj5-ficha tk-ficha" aria-label="Ficha de la tarea"><button type="button" class="u-btn u-btn-texto aj5-volver" data-volver>' + ICO_ATRAS + 'Volver a Tareas</button>' + ficha + '</aside>' : '') + '</div>';
        el.classList.toggle('aj5-con-ficha', !!ficha);
        el.classList.toggle('tk-con-ficha', !!ficha);
      }

      function visibles() { return filtrar(M.tareas, F, M.h); }
      function vacioGeneral() {
        if (!M.tareas.length) return '<div class="aj5-vacio"><b>Aún no hay tareas</b><span>Las que añadas aparecen aquí, en No iniciada.</span></div>';
        return '<div class="aj5-vacio"><b>' + (F.busca ? 'Ninguna tarea con «' + texto(F.busca) + '»' : 'Ninguna tarea con estos filtros') + '</b>' +
          '<div class="n-botones"><button type="button" class="u-btn" data-quitar>' + (F.busca ? 'Quitar la búsqueda' : 'Quitar filtros') + '</button></div></div>';
      }
      function tarjeta(t, movil) {
        var f = fechaTarjeta(t, M.h), pri = abierta(t) ? prioridadVisible(t) : '';
        var esp = t.ESTADO === 'Bloqueada' ? textoEspera(t, relaciones(t.ID, M.esperas, M.ix), M.nombresYo, M.ix) : '';
        var quien = nombre(t.ASIGNADO) + ', ' + epicaBonita(t.EPICA);
        var lineas = (esp && !programada(t, M.h) ? '<span class="tk-fe">' + texto(esp) + '</span>' : '') +
          (pri || f ? '<span class="tk-fe">' + (pri ? '<span class="tk-pri">' + texto(pri) + '</span>' + (f ? ' ' : '') : '') +
            (f ? '<span class="' + (f.clase ? 'tk-' + f.clase : '') + '">' + texto(pri ? f.texto.charAt(0).toLowerCase() + f.texto.slice(1) : f.texto) + '</span>' : '') + '</span>' : '');
        if (movil) {
          // T1103 · Con el diseño nuevo, el círculo la completa, y deslizar la fila lo pulsa.
          var ci = completable(t);
          return (ci ? '<div class="tk-f" data-desliza="Completada"><button type="button" class="tk-hecha" data-desliza-boton data-completar="' + texto(t.ID) + '"' + (COMPLETANDO[t.ID] ? ' disabled' : '') + ' aria-label="Completar: ' + texto(t.TITULO) + '">' + UN.icono('ok') + '</button>' : '') +
            '<button type="button" class="tk-fila' + (S.sel === t.ID ? ' sel' : '') + '" data-t="' + texto(t.ID) + '"><span class="tk-marca" style="--c:var(--estado-' + CLASE[t.ESTADO] + ')"></span>' +
            '<span class="tk-tx"><b>' + texto(t.TITULO) + '</b><span>' + texto(quien) + '</span>' + lineas + '</span></button>' + (ci ? '</div>' : '');
        }
        return '<div class="tk-card' + (programada(t, M.h) ? ' prog' : '') + (S.sel === t.ID ? ' sel' : '') + (t.ESTADO === 'Eliminada' ? ' elim' : '') + '" data-t="' + texto(t.ID) + '"' + (t.ESTADO !== 'Eliminada' ? ' draggable="true"' : '') + ' tabindex="0" role="button" aria-label="' + texto(t.ID + ' ' + t.TITULO) + '">' +
          '<span class="tk-cod">' + texto(t.ID) + (t.ESTADO === 'Eliminada' ? ' · Eliminada' : '') + '</span><b>' + texto(t.TITULO) + '</b><span class="tk-quien">' + texto(quien) + '</span>' + lineas + '</div>';
      }
      /** Una bloqueada o programada no se completa de un toque: su ficha dice a qué espera. */
      function completable(t) { return !!ctx.disenoNuevo && abierta(t) && t.ESTADO !== 'Bloqueada' && !programada(t, M.h); }
      function epicaBonita(e) { e = String(e || '').toLowerCase(); return e.charAt(0).toUpperCase() + e.slice(1); }
      function htmlTablero() {
        var ts = visibles();
        if (!ts.length) return vacioGeneral();
        if (F.busca) {
          var el2 = ts.filter(function (t) { return t.ESTADO === 'Eliminada'; });
          if (el2.length === ts.length) return '<div class="tk-cols"><section class="tk-col"><h2 class="tk-ch">' + pill('Eliminada') + '<span class="n">' + el2.length + '</span></h2>' + el2.map(function (t) { return tarjeta(t); }).join('') + '</section></div>';
        }
        var cs = columnas(ts, F.orden, M.h);
        var elim = F.busca ? ts.filter(function (t) { return t.ESTADO === 'Eliminada'; }) : [];
        return '<div class="tk-cols">' + COLUMNAS.map(function (c) {
          var l = cs[c], prog = c === 'Bloqueada' ? l.filter(function (t) { return programada(t, M.h); }).length : 0;
          return '<section class="tk-col" data-col="' + texto(c) + '"><h2 class="tk-ch">' + pill(c) + '<span class="n"' + (prog ? ' title="' + prog + (prog > 1 ? ' programadas' : ' programada') + ', al final"' : '') + '>' + l.length + '</span></h2>' +
            (l.length ? l.map(function (t) { return tarjeta(t); }).join('') : '<p class="tk-nada">Ninguna</p>') +
            (c === 'Completada' && !F.busca ? '<p class="tk-pie">De los últimos ' + F.completadas + ' días</p>' : '') + '</section>';
        }).join('') + (elim.length ? '<section class="tk-col"><h2 class="tk-ch">' + pill('Eliminada') + '<span class="n">' + elim.length + '</span></h2>' + elim.map(function (t) { return tarjeta(t); }).join('') + '</section>' : '') + '</div>';
      }
      function htmlListaMovil() {
        var ts = visibles();
        if (!ts.length) return vacioGeneral();
        var cs = columnas(ts, F.orden, M.h);
        var elim = ts.filter(function (t) { return t.ESTADO === 'Eliminada'; });
        return MOVIL.map(function (c) {
          var l = cs[c]; if (!l.length) return '';
          var pl = !!S.plegadas[c] && !F.busca;
          return '<section class="tk-grupo"><button type="button" class="tk-grupo-t" data-plegar="' + texto(c) + '" aria-expanded="' + !pl + '"><span>' + texto(c) + '</span><span>' + l.length + ICO_ABAJO + '</span></button>' +
            (pl ? '' : '<div class="tk-caja">' + l.map(function (t) { return tarjeta(t, true); }).join('') + '</div>') + '</section>';
        }).join('') + (elim.length ? '<section class="tk-grupo"><div class="tk-grupo-t"><span>Eliminada</span><span>' + elim.length + '</span></div><div class="tk-caja">' + elim.map(function (t) { return tarjeta(t, true); }).join('') + '</div></section>' : '');
      }
      function htmlCalendario() {
        var ts = filtrar(M.tareas, { persona: F.persona, epica: F.epica, completadas: 3650 }, M.h);
        var dias = calendario(ts, M.h, S.semanas), movil = esMovil();
        var tit = { vencida: 'Vencida', vence: 'Vence', empezar: 'Se puede empezar', hecha: 'Hecha' }, col = { vencida: 'bl', vence: 'pr', empezar: 'ec', hecha: 'co' };
        var nav = '<div class="tk-cal-nav"><button type="button" class="u-btn u-btn-texto" data-sem="-1" aria-label="Semana anterior">' + ICO_ATRAS + '</button>' +
          '<b>Del ' + diaCorto(dias[0].fecha, M.h) + ' al ' + diaCorto(dias[dias.length - 1].fecha, M.h) + '</b>' +
          '<button type="button" class="u-btn u-btn-texto" data-sem="1" aria-label="Semana siguiente">' + ICO_ADELANTE + '</button>' +
          (S.semanas ? '<button type="button" class="u-btn u-btn-texto" data-sem="0">Hoy</button>' : '') + '</div>' +
          '<div class="tk-cal-ley">' + ['vencida', 'vence', 'empezar', 'hecha'].map(function (k) { return '<span><i style="--c:var(--estado-' + col[k] + ')"></i>' + tit[k] + '</span>'; }).join('') + '</div>';
        function ev(c) { return '<button type="button" class="tk-ev" style="--c:var(--estado-' + col[c.tipo] + ')" data-t="' + texto(c.t.ID) + '" title="' + texto(tit[c.tipo] + ': ' + c.t.ID + ' ' + c.t.TITULO) + '">' + texto(c.t.TITULO) + '<small>' + texto(nombre(c.t.ASIGNADO)) + '</small></button>'; }
        if (movil) {
          var con = dias.filter(function (d) { return d.cosas.length; });
          return nav + (con.length ? con.map(function (d) {
            return '<section class="tk-grupo"><div class="tk-grupo-t' + (d.hoy ? ' hoy' : '') + '"><span>' + (d.hoy ? 'Hoy, ' : '') + diaCorto(d.fecha, M.h) + '</span></div><div class="tk-caja tk-cal-dia">' + d.cosas.map(ev).join('') + '</div></section>';
          }).join('') : '<div class="aj5-vacio"><b>Nada en estas semanas</b><span>Ni vence nada, ni se puede empezar nada, ni se ha cerrado nada.</span></div>');
        }
        return nav + '<div class="tk-cal" role="grid">' + ['lu', 'ma', 'mi', 'ju', 'vi', 'sá', 'do'].map(function (d) { return '<div class="tk-dh" role="columnheader">' + d + '</div>'; }).join('') +
          dias.map(function (d) {
            return '<div class="tk-d' + (d.hoy ? ' hoy' : '') + (d.pasado ? ' pas' : '') + '" role="gridcell"><span class="tk-nd">' + Number(d.fecha.slice(8)) + (d.fecha.slice(8) === '01' || d === dias[0] ? ' ' + ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'][Number(d.fecha.slice(5, 7)) - 1] : '') + '</span>' + d.cosas.map(ev).join('') + '</div>';
          }).join('') + '</div><p class="aj5-nota">Seis semanas, desde la pasada. Los títulos se acortan: el entero está en la ficha.</p>';
      }

      /* ---------- la ficha ---------- */

      function htmlFicha(t) {
        var rel = relaciones(t.ID, M.esperas, M.ix), elim = t.ESTADO === 'Eliminada', h = M.h;
        var toca = '';
        if (rel.bloquea.length) {
          var quien = rel.bloquea.map(function (b) { return b.asignado ? nombre(b.asignado) : 'Una sin asignar'; });
          quien = quien.filter(function (x, i) { return quien.indexOf(x) === i; });
          toca += '<div class="aj5-toca"><span><b>' + texto(quien.join(', ').replace(/, ([^,]*)$/, ' y $1')) + (quien.length > 1 || quien[0] === 'Tú' ? ' esperáis' : ' espera') + ' a esta</b>' +
            rel.bloquea.map(function (b) { return '<a href="#" data-t="' + texto(b.id) + '">' + texto(b.id + ' ' + b.titulo) + '</a>'; }).join('<br>') + '</span></div>';
        }
        if (t.ESTADO === 'Bloqueada' || rel.espera.length) {
          var esp = rel.espera.map(function (x) { return x.titulo ? '<a href="#" data-t="' + texto(x.id) + '">' + texto(x.id + ' ' + x.titulo) + '</a>' : 'Una tarea de ' + texto(x.de || 'otro nivel'); });
          if (!si(t.BLOQUEO_AUTO) && t.MOTIVO_BLOQUEO) esp.unshift(texto(t.MOTIVO_BLOQUEO));
          if (esp.length) toca += '<div class="aj5-toca tk-toca-bl"><span><b>' + (t.ESTADO === 'Bloqueada' ? 'Bloqueada: espera' : 'Espera') + (si(t.BLOQUEO_AUTO) || !t.MOTIVO_BLOQUEO ? ' a' : '') + '</b>' + esp.join('<br>') + '</span></div>';
        }
        if (programada(t, h)) toca += '<div class="aj5-toca"><span><b>No se empieza antes del ' + diaCorto(t.DISPONIBLE_DESDE, h) + '</b>Hasta entonces va al final de Bloqueada.</span></div>';
        var f = fechaTarjeta(t, h), dl = t.DEADLINE ? diaCorto(t.DEADLINE, h) + (abierta(t) ? ', ' + (function (n) { return n < 0 ? 'vencida ' + hace(-n) : n === 0 ? 'hoy' : n === 1 ? 'mañana' : 'en ' + n + ' días'; })(diasEntre(h, soloFecha(t.DEADLINE))) : '') : '';
        var dlCls = f && /^Venc/.test(f.texto) && f.clase ? ' class="tk-' + f.clase + '"' : '';
        var datos = [['Épica', epicaBonita(t.EPICA)], ['Para', t.ASIGNADO ? (t.ASIGNADO === yo ? 'Ti' : M.nombres[t.ASIGNADO] || 'Alguien sin acceso') : 'Sin asignar'],
          ['Prioridad', '<span class="' + (t.P === '!!!!' || t.P === '!!!' ? 'tk-bl' : '') + '">' + texto(PRIORIDAD[t.P] || t.P) + '</span>', true], ['Tamaño', TAMANO[t.T] || t.T],
          t.DEADLINE ? ['Vence', '<span' + dlCls + '>' + texto(dl.charAt(0).toUpperCase() + dl.slice(1)) + '</span>', true] : null,
          t.DISPONIBLE_DESDE && !programada(t, h) ? ['Se podía empezar', diaCorto(t.DISPONIBLE_DESDE, h)] : null,
          t.FECHA_CIERRE ? ['Cerrada', diaCorto(t.FECHA_CIERRE, h)] : null,
          ['Creada', (t.CREADA_POR && M.nombres[t.CREADA_POR] ? 'Por ' + (t.CREADA_POR === yo ? 'ti' : M.nombres[t.CREADA_POR]) + ', el ' : 'El ') + diaCorto(soloFecha(t.CREADA) || h, h)]].filter(Boolean);
        var docs = documentos(t.DOCUMENTOS_RELEVANTES);
        var ti = tiempos(t, M.hist, new Date());
        var hist = M.hist.filter(function (x) { return x.ID_TAREA === t.ID; }).slice().sort(function (a, b) { return String(b.CUANDO) < String(a.CUANDO) ? -1 : String(b.CUANDO) > String(a.CUANDO) ? 1 : (b.ID < a.ID ? -1 : 1); });
        var verH = S.verHistorial ? hist : hist.slice(0, 3);
        var chat = t.ESTADO === 'No iniciada' ? nombreChat(t, M.epicas) : '';
        return '<div class="aj5-fcab"><div><span class="aj5-cod">' + texto(t.ID) + '</span><h2>' + texto(t.TITULO) + '</h2>' + pill(t.ESTADO) + (si(t.BLOQUEO_AUTO) ? ' <small class="aj5-suave">por otra tarea</small>' : '') + '</div>' +
            (elim ? '' : '<button type="button" class="u-btn" data-editar>' + ICO_LAPIZ + 'Editar la tarea</button>') + '</div>' +
          (elim ? '<div class="aj5-toca"><span><b>Eliminada</b>No sale en el tablero. Se puede recuperar.</span><button type="button" class="u-btn" data-recuperar>Recuperar</button></div>'
            : '<label class="tk-mover"><span>Mover a</span><select id="tk-mover">' + opciones(destinos(t).map(function (e) { return [e, e === 'Bloqueada' && si(t.BLOQUEO_AUTO) ? 'Bloqueada a mano' : e]; }), '', t.ESTADO) + '</select></label>') +
          toca +
          '<section class="aj5-ap"><h3>Qué hay que hacer</h3><p class="tk-pre">' + texto(t.DESCRIPCION) + '</p></section>' +
          '<section class="aj5-ap"><h3>Datos</h3><dl class="aj5-dl">' + datos.map(function (d) { return '<div><dt>' + d[0] + '</dt><dd>' + (d[2] ? d[1] : texto(d[1])) + '</dd></div>'; }).join('') + '</dl></section>' +
          (docs.length ? '<section class="aj5-ap"><h3>Documentos</h3>' + docs.map(function (d) { return '<div class="aj5-per">' + (d.url ? '<a href="' + texto(d.url) + '" target="_blank" rel="noopener">' + texto(d.nombre) + '</a>' : texto(d.nombre)) + '</div>'; }).join('') + '</section>' : '') +
          (t.CONCLUSIONES ? '<section class="aj5-ap"><h3>Conclusiones</h3><p class="tk-pre">' + texto(t.CONCLUSIONES) + '</p></section>' : '') +
          (chat ? '<section class="aj5-ap"><h3>Empezar con Claude</h3><div class="aj5-per"><span class="aj5-suave">' + texto(chat) + '</span><span class="aj5-fin"><button type="button" class="u-btn u-btn-texto" data-chat>' + ICO_COPIAR + 'Copiar el nombre</button></span></div></section>' : '') +
          '<section class="aj5-ap"><h3>Historial' + (ti.actual ? ' <span>' + texto(ti.actual) + '</span>' : '') + '</h3>' +
            (verH.length ? verH.map(function (x) {
              var c = String(x.CUANDO || ''), d = deIso(c.slice(0, 10)), hh = c.slice(11, 16);
              var quien = x.QUIEN ? (x.QUIEN === yo ? 'Tú' : M.nombres[x.QUIEN] || x.NOMBRE) : x.NOMBRE;
              return '<div class="aj5-per tk-h"><span><small>' + (d ? DIAS[d.getDay()] + ' ' + d.getDate() + '/' + (d.getMonth() + 1) + (hh ? ', ' + hh : '') : '') + '</small>' +
                '<b>' + texto(quien) + '</b> ' + texto(x.TEXTO) + '</span></div>';
            }).join('') : '<p class="aj5-nota">Sin cambios todavía.</p>') +
            (hist.length > 3 || (S.verHistorial && ti.por.length > 1) ? '<div class="aj5-bots">' + (S.verHistorial && ti.por.length > 1 ? '<p class="aj5-nota" style="margin:0 0 8px">Tiempo en cada estado: ' + ti.por.map(function (x) { return x[0] + ', ' + duracion(x[1]); }).join('; ') + '.</p>' : '') +
              '<button type="button" class="u-btn u-btn-texto" data-historial>' + (S.verHistorial ? 'Ver menos' : 'Ver todo (' + hist.length + ')') + '</button></div>' : '') + '</section>' +
          (elim ? '' : '<div class="aj5-pie"><button type="button" class="u-btn u-btn-texto tk-eliminar" data-eliminar>Eliminar tarea</button></div>');
      }
      function abrirFicha(id) {
        S.sel = id; S.verHistorial = false; pintar();
        var a = cuerpo.querySelector('.tk-ficha h2'); if (a) { a.setAttribute('tabindex', '-1'); try { a.focus({ preventScroll: !esMovil() }); } catch (e) { a.focus(); } }
        if (esMovil() && !(ctx.disenoNuevo && window.innerWidth < 700)) window.scrollTo(0, 0);
      }
      function cerrarFicha() { var id = S.sel; S.sel = ''; pintar(); var c = id && cuerpo.querySelector('[data-t="' + id + '"]'); if (c) c.focus(); }

      /* ---------- mover ---------- */

      function mover(id, estado) {
        var t = M.ix[id]; if (!t || !estado || (estado === t.ESTADO && !(estado === 'Bloqueada' && si(t.BLOQUEO_AUTO)))) return;
        if (estado === 'Bloqueada') { formBloquear(t); return; }
        llamar('tareas_mover', { id: id, estado: estado }).then(function () {
          var n = M.ix[id];
          if (ctx.abierta()) ctx.aviso(n && n.ESTADO === 'Bloqueada' && estado === 'No iniciada' ? id + ' sigue esperando a otra tarea: queda en Bloqueada' : id + ' pasa a ' + estado);
        }, function (e) { ctx.aviso(limpio(e)); pintar(); });
      }

      /** T1103 · Completa la tarea y lo dice con «Deshacer», que la devuelve a como estaba. Si falla, la fila sigue y se dice. */
      var COMPLETANDO = {};
      function completar(id) {
        var t = M.ix[id], antes = t && t.ESTADO;
        if (!t || !completable(t) || COMPLETANDO[id]) return;
        COMPLETANDO[id] = 1;
        llamar('tareas_mover', { id: id, estado: 'Completada' }).then(function () {
          delete COMPLETANDO[id];
          if (!ctx.abierta()) return;
          pintar();
          ctx.aviso('Completada: ' + t.TITULO, function () {
            llamar('tareas_mover', { id: id, estado: antes }).then(function () { if (ctx.abierta()) { pintar(); ctx.aviso('Deshecho.'); } }, function (e) { ctx.aviso('No se ha deshecho: ' + limpio(e)); });
          });
        }, function (e) { delete COMPLETANDO[id]; if (ctx.abierta()) { ctx.aviso('No se ha completado: ' + limpio(e)); pintar(); } });
      }

      /* ---------- ventanas y formularios ---------- */

      function ventana(html, alAbrir) {
        vent.innerHTML = html; vent.onclick = vent.onsubmit = vent.oninput = vent.onchange = null;
        velo.classList.add('abierto');
        if (alAbrir) alAbrir();
        var b = vent.querySelector('textarea, input:not([type=hidden]), select'); if (b) b.focus();
      }
      function cerrarVentana() { velo.classList.remove('abierto'); vent.innerHTML = ''; }
      function campo(et, html, ayuda) { return '<label class="u-campo"><span class="u-etiqueta">' + et + '</span>' + html + (ayuda ? '<small class="aj5-ayuda">' + ayuda + '</small>' : '') + '</label>'; }
      function val(id) { var e = vent.querySelector('#' + id); return !e ? '' : String(e.value).trim(); }
      function verError(t) { var e = vent.querySelector('.u-error'); e.textContent = t || ''; e.hidden = !t; }
      function pie(boton) { return '<p class="u-error" role="alert" hidden></p><div class="n-botones"><button type="submit" class="u-btn u-btn-accion">' + boton + '</button><button type="button" class="u-btn" data-cerrar>Cancelar</button></div>'; }
      function formulario(titulo, sub, cuerpoHtml, boton, guardar) {
        ventana('<form novalidate><h2 id="tk-vt">' + texto(titulo) + '</h2>' + (sub ? '<p class="u-nota">' + sub + '</p>' : '') + '<div class="aj5-form">' + cuerpoHtml + '</div>' + pie(boton) + '</form>', function () {
          var f = vent.querySelector('form');
          f.onsubmit = function (e) {
            e.preventDefault();
            var b = f.querySelector('[type=submit]'); b.disabled = true; verError('');
            Promise.resolve().then(guardar).then(function (msg) { cerrarVentana(); if (msg) ctx.aviso(msg); pintar(); }, function (err) { b.disabled = false; verError(limpio(err)); });
          };
        });
      }
      function seg(nombreG, ops, sel1) {
        return '<div class="aj5-seg" role="radiogroup">' + ops.map(function (o) {
          return '<label><input type="radio" name="' + nombreG + '" value="' + texto(o[0]) + '"' + (o[0] === sel1 ? ' checked' : '') + '><span>' + texto(o[1]) + '</span></label>';
        }).join('') + '</div>';
      }
      function radio(nombreG) { var x = vent.querySelector('input[name="' + nombreG + '"]:checked'); return x ? x.value : ''; }

      /** Añadir (t vacía) o editar una tarea, con los mismos campos que la 4.1. */
      function formTarea(t) {
        var asignables = M.personas.filter(function (p) { return si(p.PUEDO_ASIGNAR); });
        var para = t ? (t.ASIGNADO || '') : yo && M.ixP[yo] ? yo : '';
        if (t && t.ASIGNADO && !asignables.some(function (p) { return p.ID === t.ASIGNADO; })) asignables = asignables.concat([{ ID: t.ASIGNADO, NOMBRE: M.nombres[t.ASIGNADO] || 'Alguien sin acceso' }]);
        var deps = t ? M.esperas.filter(function (e) { return e.ID_TAREA === t.ID && si(e.LA_VES); }).map(function (e) { return e.DEPENDE_DE; }) : [];
        var candidatas = M.tareas.filter(function (x) { return (!t || x.ID !== t.ID) && x.ESTADO !== 'Eliminada'; })
          .sort(function (a, b) { return (abierta(b) - abierta(a)) || (a.ID < b.ID ? 1 : -1); });
        var masAbierto = t && (t.DEADLINE || t.DISPONIBLE_DESDE || deps.length || t.DOCUMENTOS_RELEVANTES);
        formulario(t ? 'Editar ' + t.ID : 'Añadir tarea', t ? '' : 'Entra en No iniciada.',
          campo('Qué hay que hacer', '<textarea id="f-desc" rows="4">' + texto(t ? t.DESCRIPCION : '') + '</textarea>') +
          campo('Título', '<input id="f-tit" type="text" maxlength="' + MAX_TITULO + '" autocomplete="off" value="' + texto(t ? t.TITULO : '') + '">',
            '<span id="f-tit-n">' + (t ? t.TITULO.length : 0) + '</span>/' + MAX_TITULO + '. Empieza por un verbo: «Cerrar los grupos de la Kopa».' + (t ? '' : ' Si lo dejas vacío, lo propone la app.')) + // T1005: la ayuda, debajo
          '<div class="aj5-dos">' + campo('Épica', '<select id="f-epica">' + opciones(M.epicas.map(function (e) { return [e.EPICA, epicaBonita(e.EPICA)]; }), t ? t.EPICA : '', 'Elige…') + '</select>') +
          campo('Para', '<select id="f-para">' + (M.miNivel >= 3 ? '<option value="">Sin asignar</option>' : '') + opciones(asignables.map(function (p) { return [p.ID, p.ID === yo ? 'Ti' : p.NOMBRE]; }), para) + '</select>') + '</div>' +
          '<div class="u-campo"><span class="u-etiqueta">Prioridad</span>' + seg('f-p', [['!', 'Baja'], ['!!', 'Media'], ['!!!', 'Alta'], ['!!!!', 'Urgente']], t ? t.P : '!!') + '</div>' +
          '<div class="u-campo"><span class="u-etiqueta">Tamaño</span>' + seg('f-t', [['XS', 'XS'], ['S', 'S'], ['M', 'M'], ['L', 'L'], ['XL', 'XL']], t ? t.T : 'S') + '</div>' +
          '<details class="tk-mas"' + (masAbierto ? ' open' : '') + '><summary>Fecha, de qué depende y documentos</summary><div class="aj5-form">' +
            '<div class="aj5-dos">' + campo('Fecha límite', '<input id="f-dl" type="date" value="' + texto(t && t.DEADLINE ? soloFecha(t.DEADLINE) : '') + '">') +
            campo('No antes del', '<input id="f-dd" type="date" value="' + texto(t && t.DISPONIBLE_DESDE ? soloFecha(t.DISPONIBLE_DESDE) : '') + '">', 'Di el motivo en lo que hay que hacer.') + '</div>' +
            '<div class="u-campo"><span class="u-etiqueta">Depende de</span><div class="tk-deps" id="f-deps">' + deps.map(function (d) { return chipDep(d); }).join('') + '</div>' +
              '<select id="f-dep-mas"><option value="">Añadir una tarea…</option>' + opciones(candidatas.map(function (x) { return [x.ID, x.ID + ' ' + x.TITULO + (abierta(x) ? '' : ' (' + x.ESTADO.toLowerCase() + ')')]; }), '') + '</select>' +
              '<small class="aj5-ayuda">Mientras alguna no esté completada, la tarea espera en Bloqueada.</small></div>' +
            campo('Documentos', '<textarea id="f-docs" rows="2">' + texto(t ? t.DOCUMENTOS_RELEVANTES || '' : '') + '</textarea>', 'Uno por línea: «Nombre: enlace».') +
          '</div></details>',
          t ? 'Guardar los cambios' : 'Añadir la tarea', function () {
            var d = { descripcion: val('f-desc'), titulo: val('f-tit'), epica: val('f-epica'), asignado: val('f-para') || null, p: radio('f-p'), t: radio('f-t'),
              deadline: val('f-dl') || null, disponible_desde: val('f-dd') || null, documentos: val('f-docs') || null,
              depende_de: [].map.call(vent.querySelectorAll('#f-deps [data-dep]'), function (x) { return x.getAttribute('data-dep'); }) };
            var aviso = validar(d, !!t);
            if (aviso) throw new Error(aviso);
            if (t) {
              var cambios = {};
              if (d.titulo !== t.TITULO) cambios.titulo = d.titulo;
              if (d.descripcion !== t.DESCRIPCION) cambios.descripcion = d.descripcion;
              if (d.epica !== t.EPICA) cambios.epica = d.epica;
              if ((d.asignado || '') !== (t.ASIGNADO || '')) cambios.asignado = d.asignado;
              if (d.p !== t.P) cambios.p = d.p;
              if (d.t !== t.T) cambios.t = d.t;
              if ((d.deadline || '') !== soloFecha(t.DEADLINE)) cambios.deadline = d.deadline;
              if ((d.disponible_desde || '') !== soloFecha(t.DISPONIBLE_DESDE)) cambios.disponible_desde = d.disponible_desde;
              if ((d.documentos || '') !== (t.DOCUMENTOS_RELEVANTES || '')) cambios.documentos = d.documentos;
              if (d.depende_de.slice().sort().join() !== deps.slice().sort().join()) cambios.depende_de = d.depende_de;
              if (!Object.keys(cambios).length) return '';
              return llamar('tareas_editar', { id: t.ID, d: cambios }).then(function () { return t.ID + ' guardada'; });
            }
            var titulo = d.titulo ? Promise.resolve({ titulo: d.titulo, origen: '' }) : ctx.llamar('titulo_tarea', [{ descripcion: d.descripcion, epica: d.epica }]).catch(function () { return { titulo: tituloProvisional(d.descripcion), origen: 'provisional' }; });
            return titulo.then(function (r) {
              d.titulo = (r && r.titulo) || '';
              return llamar('tareas_crear', { d: d });
            }).then(function (id) {
              S.sel = id || '';
              return (id || 'La tarea') + ' creada' + (d.asignado && d.asignado !== yo ? ' para ' + (M.nombres[d.asignado] || '') : '');
            });
          });
        vent.oninput = function (e) { if (e.target.id === 'f-tit') vent.querySelector('#f-tit-n').textContent = e.target.value.length; };
        vent.onchange = function (e) {
          if (e.target.id !== 'f-dep-mas' || !e.target.value) return;
          var v = e.target.value, ya = vent.querySelector('#f-deps [data-dep="' + v + '"]');
          if (!ya) vent.querySelector('#f-deps').insertAdjacentHTML('beforeend', chipDep(v));
          e.target.value = '';
        };
        vent.onclick = function (e) {
          var q = e.target.closest('[data-quitar-dep]'); if (q) { q.closest('[data-dep]').remove(); return; }
          if (e.target.closest('[data-cerrar]')) cerrarVentana();
        };
      }
      function chipDep(id) {
        var x = M.ix[id];
        return '<span class="tk-dep" data-dep="' + texto(id) + '">' + texto(id + (x ? ' ' + x.TITULO : '')) + '<button type="button" data-quitar-dep aria-label="Quitar ' + texto(id) + '">' + ICO_CERRAR + '</button></span>';
      }
      function formBloquear(t) {
        formulario('Bloquear ' + t.ID, texto(t.TITULO),
          campo('Qué espera', '<input id="f-motivo" type="text" maxlength="200" autocomplete="off" placeholder="La oferta de la aseguradora">', 'Sale en la tarjeta y en el historial. Se puede dejar vacío.'),
          'Bloquear', function () {
            return llamar('tareas_mover', { id: t.ID, estado: 'Bloqueada', motivo: val('f-motivo') || null }).then(function () { return t.ID + ' bloqueada'; });
          });
        vent.onclick = function (e) { if (e.target.closest('[data-cerrar]')) { cerrarVentana(); pintar(); } };
      }
      /** T1009 · En la ventana común del núcleo para lo que no tiene vuelta atrás (UN.confirmar), sin escribir el código. */
      function formEliminar(t) {
        var esperan = relaciones(t.ID, M.esperas, M.ix).bloquea;
        UN.confirmar({ titulo: '¿Eliminar ' + t.ID + '?', texto: t.TITULO + '. No se borra: queda como Eliminada y se puede recuperar desde el buscador.', accion: 'Eliminar la tarea',
          cuerpo: '<div class="aj5-form">' + (esperan.length ? '<div class="aviso tk-aviso"><b>' + (esperan.length === 1 ? 'Una tarea espera a esta' : esperan.length + ' tareas esperan a esta') + '</b>' + esperan.map(function (b) { return texto(b.id + ' ' + b.titulo); }).join('<br>') + '<br>Al eliminarla, dejan de esperar.</div>' : '') +
            campo('Motivo', '<input id="f-motivo" type="text" maxlength="200" autocomplete="off">', 'Opcional. Queda en el historial.') + '</div>',
          hacer: function (f) {
            var m = String((f.querySelector('#f-motivo') || {}).value || '').trim();
            return llamar('tareas_eliminar', { id: t.ID, motivo: m || null }).then(function () { S.sel = ''; return t.ID + ' eliminada'; });
          },
          hecho: function (msg) { cerrarVentana(); if (msg) ctx.aviso(msg); pintar(); } });
      }

      /* ---------- filtros: la hoja de siempre ---------- */

      var ABIERTOS = {};
      function abrirHoja() { altaVelo.classList.add('abierto', 'en-hoja'); document.documentElement.classList.add('fv-abierta'); }
      function cerrarHoja() { altaVelo.classList.remove('abierto', 'en-hoja'); document.documentElement.classList.remove('fv-abierta'); altaForm.onsubmit = null; }
      altaVelo.addEventListener('click', function (ev) { if (ev.target === altaVelo || ev.target.closest('[data-cancelar-alta]')) cerrarHoja(); });
      altaVelo.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') { ev.stopPropagation(); cerrarHoja(); } });
      function pintarHoja() {
        preparar();
        var ps = [['', 'Todas']].concat(yo && M.ixP[yo] ? [[yo, 'Las tuyas']] : [])
          .concat(M.personas.filter(function (p) { return p.ID !== yo; }).map(function (p) { return [p.ID, M.nombres[p.ID]]; }))
          .concat(M.miNivel >= 3 ? [['-', 'Sin asignar']] : []);
        altaForm.innerHTML = '<div class="en-hoja-cab"><h2>Filtros</h2><button type="button" class="en-hoja-x" data-cancelar-alta aria-label="Cerrar" title="Cerrar">' + ICO_CERRAR + '</button></div>' +
          grupoHoja({ k: 'persona', t: 'Persona', vs: ps, sel: F.persona || '', abierto: ABIERTOS.persona, buscar: 'Buscar persona' }) +
          grupoHoja({ k: 'epica', t: 'Épica', vs: [['', 'Todas']].concat(M.epicas.map(function (e) { return [e.EPICA, epicaBonita(e.EPICA)]; })), sel: F.epica || '', abierto: ABIERTOS.epica, buscar: 'Buscar épica' }) +
          (S.vista === 'tablero' ? grupoHoja({ k: 'orden', t: 'Orden', vs: Object.keys(ORDENES).map(function (k) { return [k, ORDENES[k]]; }), sel: F.orden }) +
            grupoHoja({ k: 'completadas', t: 'Completadas de los últimos', vs: DIAS_COMPLETADAS.map(function (d) { return [String(d), d === 365 ? 'Un año' : d + ' días']; }), sel: String(F.completadas) }) : '') +
          '<div class="botones"><button type="button" class="sec" data-quitar-filtros' + (cuantosFiltros() ? '' : ' disabled') + '>Quitar filtros</button><button type="submit" class="pri">Ver las tareas</button></div>';
      }
      function guardarFiltros() { guardarLocal(CLAVE + '_f', { persona: F.persona, epica: F.epica, orden: F.orden, completadas: F.completadas }); }
      altaForm.addEventListener('click', function (ev) {
        if (!altaVelo.classList.contains('en-hoja')) return;
        var m = ev.target.closest('[data-gmas]');
        if (m) { ABIERTOS[m.getAttribute('data-gmas')] = 1; repintarHoja(altaForm, pintarHoja, ''); return; }
        var b = ev.target.closest('.en-chip[data-g]');
        if (b) {
          var k = b.getAttribute('data-g'), v = b.getAttribute('data-v');
          if (k === 'completadas') F.completadas = Number(v); else F[k] = v;
          guardarFiltros(); pintar();
          repintarHoja(altaForm, pintarHoja, '[data-g="' + k + '"][data-v="' + (window.CSS && CSS.escape ? CSS.escape(v) : v) + '"]');
        } else if (ev.target.closest('[data-quitar-filtros]')) { quitarFiltros(); repintarHoja(altaForm, pintarHoja, '.pri'); }
      });
      altaForm.addEventListener('input', function (ev) { if (ev.target.hasAttribute('data-gbusca')) buscarEnGrupo(ev.target); });
      altaForm.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' && ev.target.hasAttribute && ev.target.hasAttribute('data-gbusca')) ev.preventDefault(); });
      function quitarFiltros() { F.persona = ''; F.epica = ''; F.orden = 'recomendado'; F.completadas = 30; guardarFiltros(); pintar(); }
      $('tk-fil').onclick = function () {
        Object.keys(ABIERTOS).forEach(function (k) { delete ABIERTOS[k]; });
        pintarHoja();
        altaForm.onsubmit = function (ev) { ev.preventDefault(); cerrarHoja(); };
        abrirHoja();
        var b = altaForm.querySelector('.en-chip[aria-pressed=true]'); if (b) b.focus();
      };
      $('tk-busca').value = F.busca; // T1085
      var tBusca = 0, busca = $('tk-busca');
      busca.addEventListener('input', function () { var v = this.value; clearTimeout(tBusca); tBusca = setTimeout(function () { F.busca = v.trim(); pintar(); }, 150); });
      busca.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter') return;
        var id = idDe(busca.value); if (id && M.ix[id]) { e.preventDefault(); F.busca = busca.value.trim(); abrirFicha(id); }
      });

      /* ---------- eventos ---------- */

      $('tk-mas').onclick = $('tk-fab').onclick = function () { if (S.leido) formTarea(null); };
      el.addEventListener('click', function (e) {
        var t = e.target;
        if (velo.contains(t) || altaVelo.contains(t)) return;
        var b = t.closest('[data-vista]'); if (b) { S.vista = b.getAttribute('data-vista'); guardarLocal(CLAVE + '_vista', S.vista); pintar(); return; }
        if (t.closest('[data-volver]')) { cerrarFicha(); return; }
        b = t.closest('[data-completar]'); if (b) { completar(b.getAttribute('data-completar')); return; }
        if (t.closest('[data-quitar]')) { F.busca = ''; busca.value = ''; quitarFiltros(); return; }
        b = t.closest('[data-plegar]'); if (b) { var c = b.getAttribute('data-plegar'); if (S.plegadas[c]) delete S.plegadas[c]; else S.plegadas[c] = 1; guardarLocal(CLAVE + '_pl', S.plegadas); pintar(); return; }
        b = t.closest('[data-sem]'); if (b) { var s = Number(b.getAttribute('data-sem')); S.semanas = s === 0 ? 0 : S.semanas + s; pintar(); return; }
        if (t.closest('[data-editar]')) { formTarea(M.ix[S.sel]); return; }
        if (t.closest('[data-eliminar]')) { formEliminar(M.ix[S.sel]); return; }
        if (t.closest('[data-recuperar]')) { var r = S.sel; llamar('tareas_recuperar', { id: r }).then(function () { ctx.aviso(r + ' recuperada'); }, function (x) { ctx.aviso(limpio(x)); }); return; }
        if (t.closest('[data-historial]')) { S.verHistorial = !S.verHistorial; pintar(); return; }
        if (t.closest('[data-chat]')) {
          var nm = nombreChat(M.ix[S.sel], M.epicas);
          (navigator.clipboard ? navigator.clipboard.writeText(nm) : Promise.reject()).then(function () { ctx.aviso('Copiado: ' + nm); }, function () { ctx.aviso(nm); });
          return;
        }
        b = t.closest('[data-t]'); if (b) { e.preventDefault(); abrirFicha(b.getAttribute('data-t')); }
      });
      el.addEventListener('keydown', function (e) {
        if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('tk-card')) { e.preventDefault(); abrirFicha(e.target.getAttribute('data-t')); }
        if (e.key === 'Escape' && velo.classList.contains('abierto')) cerrarVentana();
        else if (e.key === 'Escape' && S.sel) cerrarFicha();
      });
      el.addEventListener('change', function (e) { if (e.target.id === 'tk-mover' && e.target.value) mover(S.sel, e.target.value); });
      velo.addEventListener('click', function (e) { if (e.target === velo) cerrarVentana(); });

      // Arrastrar en el ordenador: la tarjeta a otra columna.
      var arr = '';
      cuerpo.addEventListener('dragstart', function (e) {
        var c = e.target.closest && e.target.closest('.tk-card[draggable]'); if (!c) return;
        arr = c.getAttribute('data-t'); c.classList.add('arrastrando'); el.classList.add('tk-arrastre');
        try { e.dataTransfer.setData('text/plain', arr); e.dataTransfer.effectAllowed = 'move'; } catch (x) { /* el navegador no lo admite: se sigue igual */ }
      });
      cuerpo.addEventListener('dragend', function () { arr = ''; el.classList.remove('tk-arrastre'); [].forEach.call(cuerpo.querySelectorAll('.arrastrando,.destino'), function (x) { x.classList.remove('arrastrando', 'destino'); }); });
      cuerpo.addEventListener('dragover', function (e) {
        var c = arr && e.target.closest && e.target.closest('.tk-col[data-col]'); if (!c) return;
        e.preventDefault();
        [].forEach.call(cuerpo.querySelectorAll('.destino'), function (x) { if (x !== c) x.classList.remove('destino'); }); c.classList.add('destino');
      });
      cuerpo.addEventListener('drop', function (e) {
        var c = arr && e.target.closest && e.target.closest('.tk-col[data-col]'); if (!c) return;
        e.preventDefault(); var id = arr; arr = '';
        mover(id, c.getAttribute('data-col'));
      });

      // Lo que cambia mientras se ve (también lo que hace otra persona: en directo).
      ctx.alCambiar(function (t) { if (TABLAS.indexOf(t) >= 0 && !velo.classList.contains('abierto')) pintar(); });
      var mq = window.matchMedia && window.matchMedia(MOVIL_MQ), alCambiarMq = function () { pintar(); };
      if (mq && mq.addEventListener) mq.addEventListener('change', alCambiarMq);
      ctx.tablas.leer(TABLAS).then(function () {
        S.leido = true;
        pintar();
        if (pedida) { if (M.ix[pedida]) abrirFicha(pedida); else ctx.aviso('No encuentro la tarea ' + pedida + '.'); }
      }, function (e) {
        cuerpo.innerHTML = '<p class="u-error">No se han podido leer las tareas.</p><p class="u-nota">' + texto(limpio(e)) + ' Vuelve a abrir la sección para probar otra vez.</p>';
      });
      var directo = null, tDirecto = null;
      if (ctx.enDirecto && !ctx.enDirectoTodo) directo = ctx.enDirecto(['tareas_equipo', 'dependencias_tareas', 'historial_tareas'], function () {
        if (tDirecto) return;
        tDirecto = setTimeout(function () { tDirecto = null; if (ctx.abierta()) T.refrescar(['TAREAS_EQUIPO', 'TAREAS_ESPERAS', 'HISTORIAL_TAREAS'], true).catch(nada); }, 800);
      });
      this._cerrar = function () {
        cerrarVentana(); cerrarHoja();
        el.classList.remove('tk', 'aj5-con-ficha', 'tk-con-ficha');
        if (mq && mq.removeEventListener) mq.removeEventListener('change', alCambiarMq);
        if (directo) { directo.cerrar(); directo = null; }
        if (tDirecto) { clearTimeout(tDirecto); tDirecto = null; }
      };
    },
    cerrar: function () { if (this._cerrar) this._cerrar(); }
  });
})();
