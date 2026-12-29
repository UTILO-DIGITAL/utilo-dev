/*
 * Partidos y «Tú» del área de jugadora de Konamigas · T0338 (K7) · clientes/konamigas/modulos/miarea de utilo-apps
 *
 * Lo primero que ve una jugadora o una capitana al entrar con su código, como la maqueta aprobada por Javi el 11/12/2026
 * (https://claude.ai/artifact/J58fi5SmxG25f2Q7kTkwhL):
 * - Partidos: «Próximos» (el siguiente, grande, con el puesto del rival; debajo, los demás de todos sus equipos por fecha)
 *   y «Jugados» (esta temporada, con el resultado y sus goles). Al tocar uno, su ficha: cuándo, dónde (con «Cómo llegar»),
 *   la liga y cómo viene el rival (puesto, puntos, últimos resultados, goles por partido, su goleadora y la última vez).
 * - «¿Vas?» (T0955): en el próximo, Voy / No puedo a un toque y cuántas van; en la lista, su respuesta en cada partido; en la
 *   ficha, quién va, quién no puede y quién no ha dicho nada (solo las de su equipo: lo decide la base). Se cambia hasta la
 *   hora del partido; lo de sus compañeras llega en directo. La capitana, en Equipo, copia un recordatorio para el grupo.
 * - Sin calendario todavía (inscrita, con la liga sin cerrar) o sin equipo esta temporada: lo dice, con qué hacer.
 * - «Tú», en el Perfil del marco (bajo su nombre): sus goles y los partidos de su equipo esta temporada, el puesto de cada
 *   equipo, todas sus temporadas y su ficha (solo leer; los correos, en «Tus correos» del marco). Con la asistencia, sus
 *   partidos son a los que dijo que iba («de los 12 de tu equipo»).
 * Todo lo calcula la base (public.mi_area, 20261211200000_mi_area.sql); aquí solo se ordena y se pinta. Se pinta al momento
 * con lo guardado en este dispositivo y se pone al día por detrás. El equipo, en miequipo.js. Prueba: herramientas/probar-miarea.js.
 */
(function () {
  'use strict';

  /* ======================= cálculos (sin pantalla: los prueba probar-miarea.js) ======================= */

  var DIAS = ['do', 'lu', 'ma', 'mi', 'ju', 'vi', 'sá']; // T1005 · protocolo de diseño: dos letras y en minúscula
  var DIAS_L = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  var MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  var MESES_L = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

  function texto(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  /** T1132 · Dónde está la inscripción (konamigas/direcciones.js); sin él, donde está en app.konamigas.com. */
  function inscripcion() { return (typeof window !== 'undefined' && window.DIRECCIONES && window.DIRECCIONES.inscripcion) || '/inscripciones/'; }
  /** T1138 · Compartir en historias: la pantalla de Competiciones, con lo suyo ya puesto (competiciones/historia.js). */
  function historia(que) { return ((typeof window !== 'undefined' && window.DIRECCIONES && window.DIRECCIONES.ligas) || '/competiciones/') + '#historia-' + que; }
  /** Si un partido ya tiene algo que contar: por jugar, con resultado o aplazado (uno de antes sin resultado, no). */
  function compartible(p, d) { return !!p.fecha && (!!resultado(p) || /^(Aplazado|Suspendido)$/.test(p.estado) || (p.estado === 'Programado' && String(p.fecha) >= d.hoy)); }
  /** «Mi temporada» con cada equipo en que ha marcado, gol a gol: lo que lee la pantalla de compartir (solo en su móvil). */
  function misTemporadas(d) {
    return (d.equipos || []).map(function (e) {
      var ps = (d.partidos || []).filter(function (p) { return p.equipo === e.id && resultado(p); }).sort(function (a, b) { return (a.fecha + (a.hora || '')).localeCompare(b.fecha + (b.hora || '')); });
      return { equipo: e.id, equipo_nombre: e.nombre, nombre: (d.ficha && d.ficha.publico) || '', dorsal: e.dorsal || '', partidos: ps.map(function (p) { return { j: p.fase ? '' : p.jornada || '', goles: p.mis_goles || 0 }; }) };
    }).filter(function (t) { return t.nombre && t.partidos.some(function (p) { return p.goles; }); });
  }
  /** T1006 · Un fallo dicho para ella: lo técnico no se enseña, se dice qué hacer (UN.fallo, en el núcleo). */
  function fallo(e) { return typeof window !== 'undefined' && window.UN && typeof window.UN.fallo === 'function' ? window.UN.fallo(e) : String((e && e.message) || e || ''); }
  function fecha(s) { var m = /^(\d{4})-(\d\d)-(\d\d)/.exec(String(s || '')); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  function dias(a, b) { var x = fecha(a), y = fecha(b); return x && y ? Math.round((y - x) / 864e5) : null; }
  /** «lu 8 mar». */
  function corta(s) { var d = fecha(s); return d ? DIAS[d.getDay()] + ' ' + d.getDate() + ' ' + MESES[d.getMonth()] : ''; }
  /** «lunes 8 de marzo». */
  function larga(s) { var d = fecha(s); return d ? DIAS_L[d.getDay()] + ' ' + d.getDate() + ' de ' + MESES_L[d.getMonth()] : ''; }
  /** Cuándo es, en palabras, desde hoy: «Hoy», «Mañana», «Este sábado» (en 6 días o menos) o «Sábado 13 de marzo». */
  function cuando(f, hoy) {
    var n = dias(hoy, f), d = fecha(f);
    if (n === null) return '';
    if (n === 0) return 'Hoy';
    if (n === 1) return 'Mañana';
    if (n > 1 && n <= 6) return 'Este ' + DIAS_L[d.getDay()];
    var l = larga(f);
    return l.charAt(0).toUpperCase() + l.slice(1);
  }
  function plural(n, uno, varios) { return n + ' ' + (n === 1 ? uno : varios); }
  /** «2,4»: goles por partido con una cifra decimal. */
  function media(goles, pj) { return pj ? (Math.round(goles / pj * 10) / 10).toString().replace('.', ',') : null; }
  function puesto(p) { return p ? p + '.ª' : ''; }
  /** «611 00 00 02»: un teléfono español para leerlo (sin el +34); otro, tal cual. */
  function telefono(t) { var n = String(t || '').replace(/[^\d+]/g, '').replace(/^\+34/, ''); return /^\d{9}$/.test(n) ? n.replace(/(\d{3})(\d{2})(\d{2})(\d{2})/, '$1 $2 $3 $4') : String(t || ''); }

  /** Los próximos: programados de hoy en adelante, por fecha y hora. */
  function proximos(d) {
    var hoy = d.hoy;
    return (d.partidos || []).filter(function (p) { return p.estado === 'Programado' && String(p.fecha) >= hoy; })
      .sort(function (a, b) { return (a.fecha + (a.hora || '')).localeCompare(b.fecha + (b.hora || '')); });
  }
  /** Los jugados (y los que ya pasaron sin resultado, aplazados o suspendidos), del más nuevo al más viejo. */
  function jugados(d) {
    var hoy = d.hoy;
    return (d.partidos || []).filter(function (p) { return !(p.estado === 'Programado' && String(p.fecha) >= hoy); })
      .sort(function (a, b) { return (b.fecha + (b.hora || '')).localeCompare(a.fecha + (a.hora || '')); });
  }
  /** Ganado, empate o perdido (G, E, P) de un partido jugado, o '' si no tiene resultado. */
  function resultado(p) {
    if (p.estado !== 'Jugado' || p.mios == null || p.suyos == null) return '';
    return p.mios > p.suyos ? 'G' : p.mios < p.suyos ? 'P' : 'E';
  }
  /** Lo que se dice de un partido sin resultado: «Aplazado», «Suspendido» o «Sin resultado todavía». */
  function sinResultado(p) {
    if (p.estado === 'Aplazado') return 'Aplazado';
    if (p.estado === 'Suspendido') return 'Suspendido';
    return 'Sin resultado todavía';
  }
  /** «Ganasteis 3–1», «Empatasteis 2–2», «Perdisteis 1–4» (con la fecha, para «la última vez»). */
  function frase(mios, suyos) {
    // T0959: mirando un socio, «Ganaron», «Empataron», «Perdieron».
    return (mios > suyos ? (ELLA ? 'Ganaron ' : 'Ganasteis ') : mios < suyos ? (ELLA ? 'Perdieron ' : 'Perdisteis ') : (ELLA ? 'Empataron ' : 'Empatasteis ')) + mios + '–' + suyos;
  }
  /** Sus equipos de ahora que aún no tienen partidos (sin liga o sin calendario): «sin calendario». */
  function sinCalendario(d) {
    return (d.equipos || []).filter(function (e) {
      return e.estado !== 'Baja' && !(d.partidos || []).some(function (p) { return p.equipo === e.id; });
    });
  }
  /** Sus números de esta temporada: goles, partidos de su equipo y puestos (T1170: de un equipo que aún no ha jugado, no: es un sorteo). */
  function numeros(d) {
    var t = (d.temporadas || []).filter(function (x) { return d.temporada && x.id === d.temporada.id; })[0] || { goles: 0, partidos: 0 };
    return { goles: t.goles || 0, partidos: t.partidos || 0, partidos_equipo: t.partidos_equipo == null ? null : t.partidos_equipo,
      puestos: (d.equipos || []).filter(function (e) { return e.puesto && ((e.pts || 0) > 0 || (d.partidos || []).some(function (p) { return p.equipo === e.id && p.estado === 'Jugado'; })); }).map(function (e) { return { equipo: e.nombre, puesto: e.puesto, liga: e.liga_nombre }; }) };
  }

  /* ---------- «¿Vas?» (T0955) ---------- */

  /** T0959 · Si lo está mirando un socio («Ver su área», d.viendo): en tercera persona y sin botones. Lo ponen las funciones
   *  que pintan una pantalla entera (htmlPartidos, htmlFicha, htmlTu) antes de pintar. */
  var ELLA = false;
  function voz(d) { ELLA = !!(d && d.viendo); }
  /** El texto en segunda persona o, si mira un socio, en tercera. */
  function tu(t, ella) { return ELLA ? ella : t; }

  /** «A, B y C». */
  function lista(xs) { return xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' y ' + xs[xs.length - 1]; }
  /** Su respuesta en un partido: 'voy', 'no', 'sin' (puede decirlo y no lo ha dicho) o '' (no es de las que dicen si van). */
  function respuesta(p) {
    var a = p && p.asistencia;
    if (!a) return '';
    if (a.yo === true) return 'voy';
    if (a.yo === false) return 'no';
    if (ELLA) return (a.sin || []).some(function (x) { return x.yo; }) ? 'sin' : ''; // T0959: el socio no puede, ella sí
    return a.puedo ? 'sin' : '';
  }
  /** «Vais 7, 1 no puede y 3 sin decir» (sin las partes a cero); '' si el equipo no tiene a nadie. */
  function cuantas(a) {
    if (!a) return '';
    var v = (a.van || []).length, n = (a.no || []).length, s = (a.sin || []).length, partes = [];
    if (v) partes.push(v === 1 ? 'Va 1' : tu('Vais ', 'Van ') + v);
    if (n) partes.push(n + (n === 1 ? ' no puede' : ' no pueden'));
    if (s) partes.push(s + ' sin decir');
    var t = lista(partes);
    return t && !v ? t.charAt(0).toUpperCase() + t.slice(1) : t;
  }
  /** La asistencia después de decir ella que va (voy true) o que no puede: se pinta al momento, antes de que conteste la base. */
  function marcar(a, voy) {
    var b = { yo: voy, puedo: a.puedo, van: (a.van || []).slice(), no: (a.no || []).slice(), sin: (a.sin || []).slice() };
    var yo = null;
    ['van', 'no', 'sin'].forEach(function (k) { b[k] = b[k].filter(function (x) { if (x.yo) yo = x; return !x.yo; }); });
    (voy ? b.van : b.no).unshift(yo || { nombre: 'Tú', yo: true });
    return b;
  }
  /** El texto para el grupo de WhatsApp de la capitana: cuándo, contra quién, dónde y quién no ha dicho si va. */
  function recordatorio(p, enlaceApp) {
    var a = p.asistencia || {}, sin = (a.sin || []).filter(function (x) { return !x.yo; }).map(function (x) { return x.nombre; });
    var donde = [p.campo, p.instalacion_nombre || p.instalacion].filter(Boolean).join(', ');
    return '¡Hola! El ' + larga(p.fecha) + (p.hora ? ' a las ' + p.hora : '') +
      ' jugamos contra ' + p.rival_nombre + (donde ? ', en ' + donde : '') + '. ' +
      (sin.length ? 'Aún no ' + (sin.length === 1 ? 'ha dicho si viene ' : 'han dicho si vienen ') + lista(sin) + ': decidlo en «¿Vas?» de la app' + (enlaceApp ? ', ' + enlaceApp : '') + '.' : '¡Ya habéis dicho todas si venís!');
  }
  /** Para la capitana (Equipo): el próximo partido del equipo, cuántas van y quién no lo ha dicho, con el recordatorio para copiar. */
  function htmlRecordar(e, d) {
    var p = proximos(d).filter(function (x) { return x.equipo === e.id && x.asistencia; })[0];
    if (!p) return '';
    var a = p.asistencia, sin = (a.sin || []).length, l = larga(p.fecha), ella = !!d.viendo; // T0959: lo mira un socio, sin copiar
    return '<div class="ma-sin ma-recordar"><b>' + texto(l.charAt(0).toUpperCase() + l.slice(1) + ', contra ' + p.rival_nombre) + '</b><span>' +
      texto((a.van || []).length ? ((a.van.length === 1 ? 'Va 1.' : (ella ? 'Van ' : 'Vais ') + a.van.length + '.')) : 'Aún no ha dicho nadie que vaya.') + ' ' +
      texto(sin ? (sin === 1 ? 'Falta 1 por decir si va.' : 'Faltan ' + sin + ' por decir si van.') : 'Todas han dicho si van.') + '</span>' +
      (sin && !ella ? '<button type="button" class="u-btn" data-ma-recordar="' + texto(p.id) + '">Copiar recordatorio para el grupo</button>' : '') + '</div>';
  }

  /* ======================= pantalla ======================= */

  var ICO = {
    mapa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-6.1-6.5-11a6.5 6.5 0 0 1 13 0c0 4.9-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/></svg>',
    flecha: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
    atras: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>'
  };

  function chip(p, d) {
    // Solo si juega en más de un equipo: con uno, decirlo en cada fila es ruido.
    if ((d.equipos || []).length < 2) return '';
    var e = (d.equipos || []).filter(function (x) { return x.id === p.equipo; })[0] || {};
    return '<span class="ma-chip' + (e.kopa ? ' ma-chip-k' : '') + '">' + texto(e.kopa ? 'Kopa' : (p.liga || e.liga_nombre || '')) + '</span>';
  }

  /** Voy / No puedo (si aún puede decirlo) o lo que dijo (si ya no). claro: el de la ficha, sobre blanco. */
  function htmlVas(p, claro) {
    var a = p.asistencia, r = respuesta(p);
    if (!a || !r) return '';
    if (ELLA) return '<p class="ma-vas-dicho">' + { voy: 'Ha dicho que va.', no: 'Ha dicho que no puede.', sin: 'Aún no ha dicho si va.' }[r] + '</p>'; // T0959
    if (!a.puedo) return '<p class="ma-vas-dicho">' + (r === 'voy' ? 'Dijiste que ibas.' : 'Dijiste que no podías.') + '</p>';
    var b = function (voy, t) {
      var on = (voy && r === 'voy') || (!voy && r === 'no');
      return '<button type="button" aria-pressed="' + on + '" data-ma-vas="' + texto(p.id) + '" data-ma-voy="' + (voy ? '1' : '0') + '">' + t + '</button>';
    };
    return '<div class="ma-vas' + (claro ? ' ma-vas-claro' : '') + '" role="group" aria-label="¿Vas a este partido?"><b>¿Vas?</b>' + b(true, 'Voy') + b(false, 'No puedo') + '</div>';
  }

  /** Quién va, quién no puede y quién no ha dicho nada (la ficha del partido): nombres cortos, sin contar nada más. */
  function htmlQuien(p) {
    var a = p.asistencia;
    if (!a) return '';
    var g = [['van', 'Van'], ['no', 'No pueden'], ['sin', 'Sin decir']].filter(function (x) { return (a[x[0]] || []).length; });
    return g.map(function (x) {
      var l = a[x[0]];
      return '<h3 class="ma-grupo">' + x[1] + ' <span class="ma-c">' + l.length + '</span></h3><div class="ma-noms' + (x[0] === 'sin' ? ' ma-noms-sin' : '') + '">' +
        l.map(function (n) { return '<span class="ma-nom">' + texto(n.nombre) + (n.yo && !ELLA ? ' (tú)' : '') + '</span>'; }).join('') + '</div>';
    }).join('');
  }

  function htmlProximo(p, d) {
    var cv = p.como_viene || {}, c = cuantas(p.asistencia);
    return '<div class="ma-prox"><button type="button" class="ma-prox-btn" data-ma-ficha="' + texto(p.id) + '">' +
      '<span class="ma-prox-cuando">' + texto(cuando(p.fecha, d.hoy)) + '</span>' +
      '<span class="ma-prox-hora">' + texto(p.hora || '--:--') + '</span>' +
      '<span class="ma-prox-vs">contra ' + texto(p.rival_nombre) + '</span>' +
      (cv.puesto && cv.pj !== 0 ? '<span class="ma-prox-l">' + texto(puesto(cv.puesto) + ' de ' + (p.liga || 'la liga')) + '</span>' : '') +
      '<span class="ma-prox-l">' + texto([p.campo, p.instalacion_nombre || p.instalacion].filter(Boolean).join(', ')) + '</span>' +
      ((d.equipos || []).length > 1 ? '<span class="ma-prox-eq">' + texto(p.equipo_nombre) + '</span>' : '') + '</button>' +
      htmlVas(p, false) + (c ? '<p class="ma-cuantas">' + texto(c) + '</p>' : '') + '</div>';
  }

  function fila(p, d, jugado) {
    var r = resultado(p);
    var izq = jugado
      ? '<span class="ma-f-d">' + texto(corta(p.fecha)) + '<b class="' + (r ? 'ma-r-' + r : '') + '">' + (r ? texto(p.mios + '–' + p.suyos) : '—') + '</b></span>'
      : '<span class="ma-f-d">' + texto(corta(p.fecha)) + '<b>' + texto(p.hora || '--:--') + '</b></span>';
    var abajo = jugado && !r ? sinResultado(p) : [p.campo, p.instalacion].filter(Boolean).join(', ');
    // T0955: en los próximos, a la derecha su respuesta (Vas, No vas, ¿Vas?), y el equipo abajo.
    var r = jugado ? '' : respuesta(p);
    var der = jugado && p.mis_goles ? '<span class="ma-gol">' + texto(plural(p.mis_goles, 'gol', 'goles')) + '</span>'
      : r ? '<span class="ma-r ma-r-' + (ELLA && r === 'sin' ? 'nada' : r) + '">' + (ELLA ? { voy: 'Va', no: 'No va', sin: 'Sin decir' } : { voy: 'Vas', no: 'No vas', sin: '¿Vas?' })[r] + '</span>' : chip(p, d);
    return '<li><button type="button" class="ma-f" data-ma-ficha="' + texto(p.id) + '">' + izq +
      '<span class="ma-f-q">contra ' + texto(p.rival_nombre) + '<small>' + texto(abajo) + (r ? ' ' + chip(p, d) : '') + '</small></span>' + der + '</button></li>';
  }

  function htmlPartidos(d, S) {
    voz(d);
    var eqs = d.equipos || [];
    if (!eqs.length) {
      if (ELLA) return '<div class="ma-vacio"><h2>Esta temporada no está en ningún equipo</h2><p>Ella ve cómo inscribirse en un equipo o pedir que le busquen uno.</p>' +
        ((d.temporadas || []).length ? '<p class="u-nota">Sus temporadas pasadas, en Su perfil.</p>' : '') + '</div>';
      return '<div class="ma-vacio"><h2>Esta temporada no estás en ningún equipo</h2>' +
        '<p>Si tu equipo ya está inscrito, inscríbete en él con el enlace que te pase tu capitana. Si no tienes equipo, apúntate y Konamigas te ayuda a encontrar uno.</p>' +
        '<div class="n-botones"><a class="u-btn u-btn-accion" href="' + texto(inscripcion()) + '?f=jugadora">Inscribirme en un equipo</a><a class="u-btn" href="' + texto(inscripcion()) + '?f=banco">Busco equipo</a></div>' +
        ((d.temporadas || []).length ? '<p class="u-nota">Tus temporadas pasadas siguen en tu perfil.</p>' : '') + '</div>';
    }
    var prox = proximos(d), jug = jugados(d), sin = sinCalendario(d);
    var h = '<div class="ma-seg" role="tablist">' + [['prox', 'Próximos'], ['jug', 'Jugados']].map(function (x) {
      return '<button type="button" role="tab" aria-selected="' + (S.vista === x[0]) + '" data-ma-vista="' + x[0] + '">' + x[1] + '</button>';
    }).join('') + '</div>';
    var avisoSin = sin.map(function (e) {
      return '<div class="ma-sin"><b>' + texto(e.nombre) + ': aún sin calendario</b><span>' +
        texto((e.liga ? 'Konamigas está preparando los partidos de ' + (e.liga_nombre || 'vuestra liga') : 'Konamigas está haciendo las ligas de ' + (e.competicion || 'la competición')) +
          '. Cuando estén, ' + tu('los verás', 'saldrán') + ' aquí con el día, la hora y el campo.' + (e.empieza && e.empieza >= d.hoy ? ' Empieza el ' + larga(e.empieza) + '.' : '')) + '</span></div>';
    }).join('');
    if (S.vista === 'jug') {
      h += jug.length ? '<ul class="ma-lista">' + jug.map(function (p) { return fila(p, d, true); }).join('') + '</ul>'
        : '<p class="u-vacio">' + tu('Aún no has jugado', 'Aún no ha jugado') + ' ningún partido esta temporada.</p>';
      return h;
    }
    if (!prox.length) {
      h += avisoSin || '<p class="u-vacio">' + tu('No tienes', 'No tiene') + ' partidos programados. Cuando Konamigas ponga los siguientes, saldrán aquí.</p>';
      return h;
    }
    h += htmlProximo(prox[0], d);
    if (prox.length > 1) h += '<h3 class="ma-grupo">Después</h3><ul class="ma-lista">' + prox.slice(1).map(function (p) { return fila(p, d, false); }).join('') + '</ul>';
    h += avisoSin;
    if (!ELLA) h += '<a class="ma-enl" href="?s=ligas">Clasificación y resultados ' + ICO.flecha + '</a>';
    return h;
  }

  function htmlRival(p) {
    var cv = p.como_viene || {}, u = p.ultimo;
    var filas = [];
    var gf = media(cv.gf, cv.pj), gc = media(cv.gc, cv.pj);
    if (gf !== null) filas.push(['Marca', '<b>' + texto(gf) + '</b> goles por partido']);
    if (gc !== null) filas.push(['Encaja', '<b>' + texto(gc) + '</b> goles por partido']);
    if (cv.goleadora) filas.push(['Su goleadora', texto(cv.goleadora.nombre) + ', ' + texto(plural(cv.goleadora.goles, 'gol', 'goles'))]);
    filas.push(['La última vez', u ? texto(frase(u.mios, u.suyos)) + '<small>' + texto(larga(u.fecha)) + '</small>' : 'Primer partido contra ellas']);
    var racha = String(cv.racha || '').split('').filter(Boolean);
    return '<section class="ma-rival"><h3 class="ma-grupo">El rival</h3><div class="ma-caja">' +
      '<div class="ma-rival-cab"><b>' + texto(p.rival_nombre) + '</b>' + (cv.puesto && cv.pj !== 0 ? '<span>' + texto(puesto(cv.puesto) + ' de ' + (p.liga || 'la liga') + ', ' + plural(cv.pts || 0, 'punto', 'puntos')) + '</span>' : '<span>Aún sin partidos en ' + texto(p.liga || 'esta liga') + '</span>') + '</div>' +
      (racha.length ? '<div class="ma-racha"><span>Últimos</span>' + racha.map(function (r) {
        return '<i class="ma-r-' + r + '" title="' + ({ G: 'Ganado', E: 'Empate', P: 'Perdido' }[r]) + '">' + r + '</i>';
      }).join('') + '</div>' : '') +
      '<dl class="ma-dl">' + filas.map(function (f) { return '<div><dt>' + f[0] + '</dt><dd>' + f[1] + '</dd></div>'; }).join('') + '</dl></div></section>';
  }

  function htmlFicha(p, d) {
    voz(d);
    var r = resultado(p), jugado = p.estado !== 'Programado' || String(p.fecha) < d.hoy;
    var mio = p.equipo_nombre, suyo = p.rival_nombre;
    var centro = r ? p.mios + '–' + p.suyos : (jugado ? '—' : (p.hora || '--:--'));
    var vs = p.local ? [mio, centro, suyo] : [suyo, r ? p.suyos + '–' + p.mios : centro, mio];
    var donde = [p.campo, p.instalacion_nombre || p.instalacion].filter(Boolean).join(', ');
    return '<button type="button" class="ma-atras" data-ma-volver>' + ICO.atras + tu('Tus partidos', 'Sus partidos') + '</button>' +
      '<div class="ma-vs"><span>' + texto(vs[0]) + '</span><b>' + texto(vs[1]) + '</b><span>' + texto(vs[2]) + '</span></div>' +
      '<p class="ma-vs-l">' + texto([p.liga, p.jornada ? 'jornada ' + p.jornada : '', p.ronda || ''].filter(Boolean).join(', ')) + '</p>' +
      (jugado && !r ? '<p class="ma-estado">' + texto(sinResultado(p) + (p.motivo ? ': ' + p.motivo : '')) + '</p>' : '') +
      (r && p.mis_goles ? '<p class="ma-estado ma-estado-gol">' + tu('Marcaste ', 'Marcó ') + texto(plural(p.mis_goles, 'gol', 'goles')) + '</p>' : '') +
      (jugado ? '' : htmlVas(p, true)) +
      '<div class="ma-caja"><dl class="ma-dl">' +
        '<div><dt>Cuándo</dt><dd>' + texto(cuando(p.fecha, d.hoy) === 'Hoy' || cuando(p.fecha, d.hoy) === 'Mañana' ? cuando(p.fecha, d.hoy) + ', ' + larga(p.fecha) : larga(p.fecha).replace(/^./, function (c) { return c.toUpperCase(); })) + (p.hora ? '<small>a las ' + texto(p.hora) + '</small>' : '') + '</dd></div>' +
        (donde ? '<div><dt>Dónde</dt><dd>' + texto(donde) + (p.direccion ? '<small>' + texto(p.direccion) + '</small>' : '') + '</dd></div>' : '') +
      '</dl></div>' +
      (!jugado || !r ? htmlRival(p) : '') +
      (jugado ? '' : htmlQuien(p)) +
      '<div class="n-botones ma-botones">' + (p.mapa && !jugado ? '<a class="u-btn" href="' + texto(p.mapa) + '" target="_blank" rel="noopener">' + ICO.mapa + 'Cómo llegar</a>' : '') +
      (!ELLA && compartible(p, d) ? '<a class="u-btn" href="' + texto(historia('partido-' + p.id + '-' + p.equipo)) + '">Compartir en historias</a>' : '') +
      (ELLA ? '' : '<a class="u-btn" href="?s=ligas">Ver ' + texto(p.liga || 'la liga') + '</a>') + '</div>';
  }

  /** T0990 · Cargando: el esqueleto común del núcleo con la forma de Mi área (el selector, el próximo y tres filas). */
  var ESQ_MIAREA = [46, 170, 56, 56, 56];

  /* ======================= «Tú», en el Perfil ======================= */

  /** T1171 · Quién ve su nombre entero: el de la web (f.publico) es el que ve quien no ha entrado. */
  function enLaWeb(f) {
    if (!f.publico) return f.espera_tutor ? 'Cuando ' + tu('tu', 'su') + ' tutor lo autorice.' : '';
    return f.nombre_publico ? tu('Tu nombre entero, como elegiste al inscribirte.', 'Su nombre entero, como eligió al inscribirse.')
      : tu('Tu equipo y Konamigas ven tu nombre entero.', 'Su equipo y Konamigas ven su nombre entero.');
  }
  /** T1171 · Cómo escribir a Konamigas (KANBAN.contacto, el mismo de la entrada). */
  function htmlContacto() {
    var c = typeof window !== 'undefined' && window.KANBAN && window.KANBAN.contacto;
    if (!c || !c.whatsapp) return '';
    return '<div class="n-botones ma-botones"><a class="u-btn" href="https://wa.me/' + texto(c.whatsapp) + '" target="_blank" rel="noopener">Escribir por WhatsApp</a></div>' +
      '<p class="u-nota">' + texto(telefono('+' + c.whatsapp)) + (c.correo ? ', o <a href="mailto:' + texto(c.correo) + '">' + texto(c.correo) + '</a>' : '') + '</p>';
  }

  function htmlTu(d) {
    voz(d);
    if (!d.ficha && !(d.equipos || []).length && !(d.temporadas || []).length) return '';
    var n = numeros(d), h = '';
    // Cada cifra con su palabra y su ayuda: [cifra, palabra, ayuda].
    var cifras = [[n.goles, n.goles === 1 ? 'gol' : 'goles', 'esta temporada'], [n.partidos, n.partidos === 1 ? 'partido' : 'partidos',
      n.partidos_equipo > n.partidos ? 'de los ' + n.partidos_equipo + ' de ' + tu('tu', 'su') + ' equipo' : 'de ' + tu('tu', 'su') + ' equipo']];
    if (n.puestos.length === 1) cifras.push([puesto(n.puestos[0].puesto), n.puestos[0].equipo, 'en ' + (n.puestos[0].liga || 'su liga')]);
    if ((d.equipos || []).length || (d.temporadas || []).length) {
      h += '<div class="ma-cifras">' + cifras.map(function (c) {
        return '<div><b>' + texto(c[0]) + '</b><span>' + texto(c[1]) + '</span><small>' + texto(c[2]) + '</small></div>';
      }).join('') + '</div>';
      if (n.puestos.length > 1) h += '<ul class="ma-puestos">' + n.puestos.map(function (x) { return '<li><b>' + texto(puesto(x.puesto)) + '</b> ' + texto(x.equipo) + '<small>' + texto(x.liga || '') + '</small></li>'; }).join('') + '</ul>';
    }
    var mias = ELLA ? [] : misTemporadas(d);
    if (mias.length) h += '<div class="n-botones ma-botones">' + mias.map(function (t) {
      return '<a class="u-btn" href="' + texto(historia('temporada')) + '" data-ma-temporada="' + texto(t.equipo) + '">Compartir mi temporada' + (mias.length > 1 ? ' con ' + texto(t.equipo_nombre) : '') + '</a>';
    }).join('') + '</div>';
    var ts = d.temporadas || [];
    h += '<h3 class="ma-grupo">' + tu('Todas tus temporadas', 'Todas sus temporadas') + '</h3>' + (ts.length ? '<ul class="ma-lista ma-temps">' + ts.map(function (t) {
      return '<li><span class="ma-f-q">' + texto(t.nombre) + '<small>' + texto((t.equipos || []).map(function (e) { return e.nombre + (e.liga ? ', ' + e.liga : ''); }).join(' y ')) + '</small></span>' +
        '<span class="ma-t-n"><b>' + texto(t.goles || 0) + '</b> ' + ((t.goles || 0) === 1 ? 'gol' : 'goles') + '<small>' + texto(plural(t.partidos || 0, 'partido', 'partidos')) + '</small></span></li>';
    }).join('') + '</ul>' : '<p class="u-vacio">' + tu('Aún no tienes', 'Aún no tiene') + ' ninguna temporada.</p>') +
      '<p class="u-nota">Las temporadas de antes salen cuando Konamigas cargue el histórico.</p>';
    var f = d.ficha;
    if (f) {
      var datos = [['Teléfono', telefono(f.telefono)], ['Correo', f.email], ['Instagram', f.instagram ? '@' + String(f.instagram).replace(/^@/, '') : ''], ['Idioma', f.idioma],
        ['Documento', f.documento ? (f.tipo_documento || 'Documento') + ' •••••' + f.documento : ''], ['En la web', f.publico || 'Aún no ' + tu('sales', 'sale'), enLaWeb(f)]].filter(function (x) { return x[1]; });
      h += '<h3 class="ma-grupo">' + tu('Tus datos', 'Sus datos') + '</h3><div class="ma-caja"><dl class="ma-dl">' + datos.map(function (x) { return '<div><dt>' + texto(x[0]) + '</dt><dd>' + texto(x[1]) + (x[2] ? '<small>' + texto(x[2]) + '</small>' : '') + '</dd></div>'; }).join('') + '</dl></div>' +
        '<p class="u-nota">' + tu('¿Algo está mal? Díselo a tu capitana o escribe a Konamigas: aquí no se cambia.', 'Sus datos se cambian en su ficha de Equipos.') + '</p>' + (ELLA ? '' : htmlContacto());
    }
    return h;
  }

  /* ======================= datos ======================= */

  var CLAVE = 'konamigas-miarea:';
  var ULTIMO = {};
  function leerLocal(k) { try { return JSON.parse(localStorage.getItem(CLAVE + k) || 'null'); } catch (e) { return null; } }
  function guardarLocal(k, v) { try { localStorage.setItem(CLAVE + k, JSON.stringify(v)); } catch (e) {} }
  /** Lo de mi_area(): al momento lo guardado (si hay) y después lo de la base. Lo comparten Partidos, Equipo y el Perfil. */
  function clave(ctx) { return String(ctx.personaId || ctx.correo || ctx.persona || ''); }
  /** Guarda lo que ha dado la base (mi_area o asistencia_decir) para Partidos, Equipo y el Perfil. */
  function poner(ctx, d) { var k = clave(ctx); ULTIMO[k] = { t: Date.now(), d: d }; guardarLocal(k, { d: d }); return d; }
  /** Lo de mi_area(): al momento lo guardado (si hay) y después lo de la base. Lo comparten Partidos, Equipo y el Perfil.
   *  forzar: a la base aunque lo de hace un momento valga (un cambio en directo). */
  function pedir(ctx, cada, forzar) {
    var k = clave(ctx);
    var g = ULTIMO[k] || leerLocal(k);
    if (g && cada && !forzar) cada(g.d, true);
    if (!forzar && ULTIMO[k] && Date.now() - ULTIMO[k].t < 20000) return Promise.resolve(ULTIMO[k].d);
    return ctx.llamar('mi_area', [{}]).then(function (d) {
      poner(ctx, d);
      if (cada) cada(d, false);
      return d;
    });
  }
  /** «¿Vas?»: lo pinta al momento (pintar) y lo guarda en la base; si la base no puede, vuelve a como estaba y lo dice. */
  function decir(ctx, S, id, voy, pintar) {
    var p = (S.d && S.d.partidos || []).filter(function (x) { return x.id === id; })[0];
    if (!p || !p.asistencia || !p.asistencia.puedo || p.asistencia.yo === voy) return Promise.resolve(null);
    var antes = p.asistencia;
    p.asistencia = marcar(antes, voy);
    pintar(S.d);
    // Si aún se guarda otro toque, este espera y se guarda después: siempre cuenta el último (T0955, A-08).
    if (S.enviando) { S.siguiente = { id: id, voy: voy }; return Promise.resolve(null); }
    return enviar(ctx, S, id, voy, pintar, antes);
  }
  function enviar(ctx, S, id, voy, pintar, antes) {
    S.enviando = true;
    S.siguiente = null;
    return ctx.llamar('asistencia_decir', [{ partido: id, voy: voy }]).then(function (d) {
      S.enviando = false;
      var sig = S.siguiente;
      S.siguiente = null;
      var q = sig && (d && d.partidos || []).filter(function (x) { return x.id === sig.id; })[0];
      if (q && q.asistencia && q.asistencia.puedo && q.asistencia.yo !== sig.voy) {
        poner(ctx, d);
        return enviar(ctx, S, sig.id, sig.voy, pintar, q.asistencia);
      }
      poner(ctx, d);
      pintar(d);
      return d;
    }, function (e) {
      S.enviando = false;
      S.siguiente = null;
      var p = (S.d && S.d.partidos || []).filter(function (x) { return x.id === id; })[0];
      if (p) p.asistencia = antes;
      pintar(S.d);
      ctx.aviso('No se ha podido guardar si vas. ' + fallo(e));
      return null;
    });
  }
  /** Lo de sus compañeras, en directo: vuelve a pedir el área cuando cambia una respuesta de su equipo (la base solo avisa de esas). */
  function enDirecto(ctx, cada) {
    if (!ctx.enDirecto) return null;
    var t = null;
    var d = ctx.enDirecto(['asistencia.respuestas'], function () {
      if (t) return;
      t = setTimeout(function () { t = null; if (ctx.abierta()) pedir(ctx, cada, true).catch(function () {}); }, 800);
    });
    return { cerrar: function () { if (t) clearTimeout(t); if (d) d.cerrar(); } };
  }

  /**
   * T1110 · Pinta el sin que se pierda un toque. Lo que llega de la base (la respuesta de «¿Vas?», la lectura inicial, lo de
   * sus compañeras en directo) rehacía los botones, y si ella estaba tocando uno, desaparecía a media pulsación y no pasaba nada.
   * Devuelve pinta(html): si es lo que ya hay, no toca nada; si hay un dedo (o el ratón) apretando dentro, espera a que suelte
   * y a que se atienda su clic, y pinta entonces lo último que haya llegado; si no, pinta ya.
   * abierta(): si la sección sigue abierta. despues() (opcional): tras cada pintado.
   */
  function pintor(el, abierta, despues) {
    var puesto = null, espera = null, apretando = false, t = null;
    function poner(html) {
      espera = null;
      if (html === puesto) return;
      puesto = html;
      el.innerHTML = html;
      if (despues) despues();
    }
    function acabar() {
      if (t) clearTimeout(t);
      t = null;
      apretando = false;
      document.removeEventListener('pointerup', soltar, true);
      document.removeEventListener('pointercancel', acabar, true);
      document.removeEventListener('click', clic, true);
      if (espera !== null && abierta()) poner(espera);
    }
    // El clic llega justo después de soltar (en un móvil, algo más tarde): si no llega (ha soltado fuera), se sigue igual.
    function soltar() { if (t) clearTimeout(t); t = setTimeout(acabar, 400); }
    // Primero lo atiende la sección, que ya puede pintar; lo que esperaba, después.
    function clic() { apretando = false; if (t) clearTimeout(t); t = setTimeout(acabar, 0); }
    el.addEventListener('pointerdown', function (e) {
      if (e.button) return; // solo el botón principal
      if (t) clearTimeout(t);
      t = null;
      apretando = true;
      document.addEventListener('pointerup', soltar, true);
      document.addEventListener('pointercancel', acabar, true); // era para desplazarse
      document.addEventListener('click', clic, true);
    });
    return function (html) { if (apretando) espera = html; else poner(html); };
  }

  var API = {
    proximos: proximos, jugados: jugados, resultado: resultado, sinResultado: sinResultado, frase: frase, cuando: cuando, corta: corta,
    larga: larga, media: media, sinCalendario: sinCalendario, numeros: numeros, htmlPartidos: htmlPartidos, htmlFicha: htmlFicha,
    htmlRival: htmlRival, htmlTu: htmlTu, pedir: pedir, texto: texto,
    respuesta: respuesta, cuantas: cuantas, marcar: marcar, recordatorio: recordatorio, htmlRecordar: htmlRecordar, htmlVas: htmlVas,
    htmlQuien: htmlQuien, lista: lista, poner: poner, decir: decir, enDirecto: enDirecto, pintor: pintor,
    historia: historia, compartible: compartible, misTemporadas: misTemporadas,
    voz: voz, ella: function () { return ELLA; }
  };
  if (typeof module !== 'undefined') module.exports = API;
  if (typeof window === 'undefined') return;
  window.MIAREA = API;
  if (!window.UN) return;

  window.UN.registrar('MIAREA', {
    abrir: function (el, ctx) {
      var S = { vista: 'prox', ficha: '', d: null, enviando: false };
      if (ctx.recordar) ctx.recordar(S, ['vista', 'ficha']); // T1085
      el.classList.add('ma');
      el.innerHTML = window.UN.esqueleto('bloques', ESQ_MIAREA);
      var pinta = pintor(el, function () { return ctx.abierta(); }); // T1110
      function pintar(d) {
        if (!ctx.abierta()) return;
        S.d = d;
        var p = S.ficha && (d.partidos || []).filter(function (x) { return x.id === S.ficha; })[0];
        pinta(p ? htmlFicha(p, d) : htmlPartidos(d, S));
      }
      pedir(ctx, pintar).catch(function (e) {
        if (!ctx.abierta()) return;
        if (S.d) { ctx.aviso('No se ha podido poner al día. ' + fallo(e)); return; }
        el.innerHTML = '<div class="ma-vacio"><h2>No se han podido cargar tus partidos</h2><p>' + texto(fallo(e)) + '</p></div>';
      });
      var directo = enDirecto(ctx, function (d) { if (!S.enviando) pintar(d); });
      this._cerrar = function () { if (directo) { directo.cerrar(); directo = null; } };
      el.addEventListener('click', function (e) {
        var t = e.target.closest ? e.target.closest('[data-ma-vista], [data-ma-ficha], [data-ma-volver], [data-ma-vas]') : null;
        if (!t || !S.d) return;
        if (t.hasAttribute('data-ma-vas')) { decir(ctx, S, t.getAttribute('data-ma-vas'), t.getAttribute('data-ma-voy') === '1', pintar); return; }
        if (t.hasAttribute('data-ma-vista')) { S.vista = t.getAttribute('data-ma-vista'); pintar(S.d); return; }
        if (t.hasAttribute('data-ma-ficha')) { S.ficha = t.getAttribute('data-ma-ficha'); pintar(S.d); window.scrollTo(0, 0); return; }
        if (t.hasAttribute('data-ma-volver')) { S.ficha = ''; pintar(S.d); }
      });
    },
    cerrar: function () { if (this._cerrar) this._cerrar(); },
    perfil: function (el, ctx) {
      el.classList.add('ma', 'ma-perfil');
      el.innerHTML = window.UN.esqueleto('bloques', [56, 56]);
      var D = null;
      el.addEventListener('click', function (e) {
        var b = e.target.closest ? e.target.closest('[data-ma-temporada]') : null;
        if (!b || !D) return;
        var t = misTemporadas(D).filter(function (x) { return x.equipo === b.getAttribute('data-ma-temporada'); })[0];
        try { sessionStorage.setItem('kn_mi_temporada', JSON.stringify(t)); } catch (x) { /* sin guardar, la pantalla dice que no hay nada */ }
      });
      pedir(ctx, function (d) {
        if (!document.body.contains(el)) return;
        D = d;
        var h = htmlTu(d);
        el.hidden = !h;
        el.innerHTML = h;
      }).catch(function (e) {
        if (!document.body.contains(el) || D) return;
        el.innerHTML = '<p class="u-nota">No se han podido leer tus números. ' + texto(fallo(e)) + '</p>';
      });
    }
  });
})();
