/*
 * Ajustes · plataforma de Konamigas sobre Supabase (T0815, K6) · clientes/konamigas/modulos/configuracion de utilo-apps
 *
 * Lo que casi no cambia, solo para las socias y los socios (las reglas de la base no dejan cambiar nada a nadie más), con la
 * maqueta aprobada por Javi el 04/12/2026 (https://claude.ai/artifact/88mbM9qLEHn7fq6FBjtEuk). Tres pestañas, cada una una
 * lista con su ficha (a la derecha en el ordenador; en el móvil, en su lugar):
 * - Personas: el staff y los socios (vista personas_ajustes): qué hace, si ya entra y lo que guarda en su caja. Arriba, «Piden
 *   algo»: el invitado que aún no ha entrado y quien lleva dinero en su caja más de dos semanas. Dar de alta le da su acceso,
 *   su invitación y su caja de una vez (ajustes_persona, caso 43); dar de baja no deja con dinero en la caja (ajustes_baja,
 *   caso 44); el árbitro habitual de un horario se cambia desde una fecha (ajustes_arbitro_horario, caso 6).
 * - Instalaciones: cada una con sus campos y, de la temporada elegida, si se usa, su precio por hora con sus cambios por
 *   fecha (ajustes_precio_campo, caso 3), cuándo se puede jugar y los días que está cerrado (ajustes_cerrar_campo). Borrar lo
 *   que se usa no deja y dice dónde (ajustes_usos).
 * - Dinero: las tarifas de la temporada, por grupos, con las que no tienen IVA arriba («Falta el IVA»); las del árbitro, por
 *   niveles (tramos de partidos pitados). Cambiar un precio desde una fecha cierra la tarifa de antes y abre la nueva.
 * Temporada › Campos y Tarifas traen aquí con la temporada elegida (?pestana=…&temporada=…).
 * Los cálculos (CALC) se prueban en node (herramientas/probar-configuracion.js). Estilos: los de Konamigas de estilos/base.css (.aj5-*).
 */
(function () {
  'use strict';

  var TABLAS = ['PERSONAS_AJUSTES', 'STAFF', 'HUECOS', 'LIGAS', 'COMPETICIONES', 'TEMPORADAS', 'INSTALACIONES', 'CAMPOS', 'CAMPOS_TEMPORADA',
    'CAMPOS_PRECIOS', 'DISPONIBILIDAD_CAMPOS', 'TARIFAS', 'EPICAS_EQUIPO', 'TAREAS_EQUIPO', 'CATEGORIAS', 'CATEGORIAS_USO'];
  /** Lo que cambia en la base con cada función: se vuelve a leer al acabar. */
  var CAMBIA = {
    ajustes_persona: ['PERSONAS_AJUSTES', 'STAFF'], ajustes_baja: ['PERSONAS_AJUSTES', 'STAFF'], ajustes_unir: ['PERSONAS_AJUSTES', 'STAFF'], ajustes_arbitro_horario: ['HUECOS', 'PERSONAS_AJUSTES'],
    proteccion_certificado: ['PERSONAS_AJUSTES'],
    ajustes_precio_campo: ['CAMPOS_TEMPORADA', 'CAMPOS_PRECIOS'], ajustes_cerrar_campo: ['DISPONIBILIDAD_CAMPOS'],
    ajustes_partidos_cerrados: [] // T0328 · solo lee
  };
  var PESTANAS = { personas: 'Personas', instalaciones: 'Instalaciones', dinero: 'Dinero', tareas: 'Tareas' };
  // T0838 · Las áreas de las épicas de Tareas (EPICAS.AREA).
  var AREAS = ['Competición', 'Operaciones', 'Comunicación', 'Crecimiento', 'Empresa', 'Herramientas'];
  var DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
  var IVAS = ['21%', '10%', '4%', '0%'];
  var TALLAS = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
  var CONCEPTOS = ['Inscripción equipo', 'Árbitro partido', 'Gestor partido', 'Gestor jornada', 'Camiseta'];
  var NOMBRE_CONCEPTO = { 'Inscripción equipo': 'Inscripción de equipo', 'Árbitro partido': 'Árbitro por partido', 'Gestor partido': 'Gestor por partido',
    'Gestor jornada': 'Gestor por jornada', 'Camiseta': 'Camiseta para quien entra a mitad' };
  var PIDE_DIAS = 14; // dinero en la caja más de dos semanas: «Piden algo»

  /* ======================= cálculos (sin pantalla; se prueban en node) ======================= */

  function dos(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + dos(d.getMonth() + 1) + '-' + dos(d.getDate()); }
  function hoy() { return iso(new Date()); }
  function deIso(s) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || '')); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  function sumarDias(s, n) { var d = deIso(s); if (!d) return ''; d.setDate(d.getDate() + n); return iso(d); }
  function diasEntre(a, b) { var x = deIso(a), y = deIso(b); return x && y ? Math.round((y - x) / 864e5) : null; }
  /** «2027-01-12» → «12/01/2027»; corta: «12/01». */
  function fecha(s, corta) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || '')); return m ? m[3] + '/' + m[2] + (corta ? '' : '/' + m[1]) : String(s || ''); }
  function num(v) { return typeof v === 'number' ? v : String(v == null ? '' : v).trim() === '' ? NaN : Number(String(v).replace(',', '.')); }
  function euros(n) { n = Math.round(num(n) * 100) / 100 + 0; if (isNaN(n)) return ''; var p = Math.abs(n).toFixed(n % 1 ? 2 : 0).split('.'); return (n < 0 ? '−' : '') + p[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (p[1] ? ',' + p[1] : '') + ' €'; } // T1005: con el punto de los miles
  /** T1005 · Para buscar: «jose» encuentra «José». */
  function sinAcentos(v) { return String(v == null ? '' : v).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim(); }
  function orden(a, b) { return a < b ? -1 : a > b ? 1 : 0; }
  function indice(filas, k) { var o = {}; (filas || []).forEach(function (f) { o[String(f[k || 'ID'])] = f; }); return o; }
  function si(v) { return v === true || v === 'true'; }
  function hora(h) { return String(h || '').slice(0, 5); }

  /* ---------- personas ---------- */

  /** «hace 23 días», «hoy», «ayer». */
  function hace(desde, h) {
    var n = diasEntre(desde, h || hoy());
    return n == null ? '' : n <= 0 ? 'hoy' : n === 1 ? 'ayer' : 'hace ' + n + ' días';
  }
  /** Lo que hace alguien, en una línea: «Árbitro de nivel 2 y gestor de Liga del lunes», «Socio», «Árbitro, de baja desde el 30/10». */
  function queHace(p) {
    var partes = [];
    if (si(p.ES_SOCIO)) partes.push('socio');
    if (si(p.ES_ARBITRO)) partes.push('árbitro' + (si(p.ACTIVO) && p.NIVEL ? ' de nivel ' + p.NIVEL : ''));
    if (si(p.ES_GESTOR)) partes.push('gestor' + (si(p.ACTIVO) && p.LIGAS ? ' de ' + p.LIGAS : ''));
    var mayus = function (x) { return x.charAt(0).toUpperCase() + x.slice(1); };
    if (!si(p.ACTIVO)) return mayus((partes[0] || 'staff').replace(/ de .*/, '')) + (p.FECHA_BAJA ? ', de baja desde el ' + fecha(p.FECHA_BAJA, true) : ', de baja');
    return partes.length ? mayus(partes.slice(0, -1).join(', ') + (partes.length > 1 ? ' y ' : '') + partes[partes.length - 1]) : '';
  }
  /** «Invitado hoy», «Invitado hace 3 días»; si hace más de dos semanas, «Aún no ha entrado». */
  function invitado(p, h) {
    var n = diasEntre(p.FECHA_ALTA, h || hoy());
    return n == null || n > PIDE_DIAS ? 'Aún no ha entrado' : 'Invitado ' + hace(p.FECHA_ALTA, h);
  }
  /** ¿Pide algo? El invitado que aún no ha entrado y quien guarda dinero desde hace dos semanas o más. */
  function pide(p, h) {
    if (!si(p.ACTIVO)) return false;
    if (p.ENTRAR === 'Invitado') return true;
    if (p.MENORES && p.MENORES !== 'Al día') return true; // T0950 · protección de menores (LOPIVI)
    return num(p.SALDO) > 0 && diasEntre(p.SALDO_DESDE, h || hoy()) >= PIDE_DIAS;
  }
  /** Las personas en sus grupos: [{ titulo, filas }], los que piden algo arriba; los de baja, al final. */
  function gruposPersonas(filas, h, busca) {
    var q = sinAcentos(busca);
    var l = (filas || []).filter(function (p) { return !q || sinAcentos([p.NOMBRE, p.NOMBRE_COMPLETO, p.CORREO].join(' ')).indexOf(q) >= 0; })
      .slice().sort(function (a, b) { return (si(b.ACTIVO) - si(a.ACTIVO)) || String(a.NOMBRE).localeCompare(String(b.NOMBRE), 'es'); });
    var piden = l.filter(function (p) { return pide(p, h); }), resto = l.filter(function (p) { return !pide(p, h); });
    return [{ titulo: 'Piden algo', filas: piden }, { titulo: 'Al día', filas: resto }].filter(function (g) { return g.filas.length; });
  }
  /** Lo que tiene que saber quien abre la ficha, o null. */
  function avisoPersona(p, h) {
    if (!si(p.ACTIVO)) return null;
    if (p.ENTRAR === 'Invitado') {
      return { t: (p.PROXIMO_PARTIDO ? 'Pita el ' + fecha(p.PROXIMO_PARTIDO, true) + ' y aún no ha entrado' : 'Aún no ha entrado'),
        d: 'Entra con su Google (' + (p.CORREO || 'su correo') + '). Si no encuentra la invitación, mándale el enlace.', copiar: true };
    }
    var m = avisoMenores(p);
    if (m) return m;
    if (num(p.SALDO) > 0) return { t: 'Guarda ' + euros(p.SALDO) + ' desde ' + hace(p.SALDO_DESDE, h), d: 'Cuando lo entregue, se apunta en Economía.' };
    return null;
  }
  /**
   * T0950 · Lo que le falta de protección de menores (LOPIVI), o null: el certificado negativo de delitos sexuales de la
   * temporada (lo apunta un socio al verlo, sin copia) y el compromiso de confidencialidad (lo acepta él desde su Hoy).
   */
  function avisoMenores(p) {
    var m = p.MENORES;
    if (!si(p.ACTIVO) || !m || m === 'Al día') return null;
    var temp = p.MENORES_TEMPORADA ? ' de ' + p.MENORES_TEMPORADA : '';
    var cert = 'Pídele el certificado negativo de delitos sexuales' + temp + ' antes de que trate con menores.';
    var comp = 'El compromiso de confidencialidad lo acepta al abrir su Hoy.';
    if (m === 'Falta el certificado') return { t: 'Falta el certificado' + temp, d: cert };
    if (m === 'Falta el compromiso') return { t: 'Falta que acepte el compromiso', d: comp };
    return { t: 'Falta el certificado' + temp + ' y el compromiso', d: cert + ' ' + comp };
  }
  /** T0950 · La columna Menores de la lista: { t, mas } ('Al día', o lo que falta en corto). */
  function menoresCorto(p) {
    var m = p.MENORES;
    if (!si(p.ACTIVO) || !m) return { t: '', mas: '' };
    if (m === 'Falta el certificado y el compromiso') return { t: 'Falta el certificado', mas: 'y el compromiso' };
    return { t: m, mas: '' };
  }
  /** Si quien mira es socia (o administra): «Ver lo que ve» es solo para ellas (T0863; la base tampoco deja a nadie más). */
  function esSocia(ctx) {
    return !!(ctx && (ctx.admin || (ctx.roles || []).some(function (r) { return r && (r.rol === 'socio' || r.rol === 'admin'); })));
  }
  /**
   * T0863 · «Ver lo que ve» en la ficha de una persona: el enlace a su Hoy (?s=hoy&como=<persona>) o '' si no toca. Solo a
   * las socias, con Hoy en su menú, y de alguien en activo con acceso (PERSONA) que no sea ella misma.
   */
  function enlaceVerComo(p, ctx) {
    if (!p || !esSocia(ctx) || !si(p.ACTIVO) || !p.PERSONA || String(p.PERSONA) === String((ctx && ctx.personaId) || '')) return '';
    if (!((ctx && ctx.secciones) || []).some(function (s) { return s && s.id === 'HOY'; })) return '';
    return '?s=hoy&como=' + encodeURIComponent(p.PERSONA);
  }

  /* ---------- T1125 · dos fichas con el mismo correo ---------- */

  /** La ficha (distinta de la suya, id) que ya tiene ese correo, o null: la del staff antes que la de un socio. */
  function deQuienEs(personas, correo, id) {
    var c = String(correo || '').trim().toLowerCase();
    var xs = !c ? [] : (personas || []).filter(function (p) { return String(p.CORREO || '').trim().toLowerCase() === c && String(p.ID) !== String(id || ''); });
    return xs.filter(function (p) { return String(p.ID) !== String(p.PERSONA); })[0] || xs[0] || null;
  }
  function haciendo(p) { return [si(p.ES_ARBITRO) && 'arbitraba', si(p.ES_GESTOR) && 'gestionaba'].filter(Boolean).join(' y '); }
  function pitados(p) { var n = num(p.PITADOS) || 0; return si(p.ES_ARBITRO) && n > 0 ? n + (n === 1 ? ' partido pitado' : ' partidos pitados') : ''; }
  /** «De cuando arbitraba: 14 partidos pitados, de baja desde el 30/06/2025.»: qué es la ficha antigua del staff. */
  function queEs(v) {
    if (si(v.ACTIVO)) return 'En activo' + (pitados(v) ? ', con ' + pitados(v) : '') + ' y sin acceso propio.';
    var baja = 'de baja' + (v.FECHA_BAJA ? ' desde el ' + fecha(v.FECHA_BAJA) : ''), hacia = haciendo(v), pi = pitados(v);
    return hacia ? 'De cuando ' + hacia + ': ' + (pi ? pi + ', ' : '') + baja + '.' : baja.charAt(0).toUpperCase() + baja.slice(1) + '.';
  }
  /** Lo que se dice al guardar un correo que ya es de otra ficha: { titulo, texto, unir }. p, la que se guarda (null, alguien nuevo). */
  function avisoCorreo(p, otra, correo) {
    if (p && si(otra.OTRA_UNE) && String(otra.OTRA_FICHA) === String(p.ID)) {
      return { unir: true, titulo: 'Este correo ya está en otra ficha de ' + otra.NOMBRE,
        texto: queEs(otra).replace(/\.$/, '') + (si(otra.ACTIVO) ? '' : ' y sin acceso') + '. Si es la misma persona, únelas' +
          (si(otra.ES_ARBITRO) ? ' y arbitrará con sus partidos de siempre.' : ' y se queda con su historial.') };
    }
    var hace = [si(otra.ES_ARBITRO) && 'arbitra', si(otra.ES_GESTOR) && 'gestiona ligas', si(otra.ES_SOCIO) && 'es socio'].filter(Boolean).join(' y ');
    return { unir: false, titulo: String(correo || '').trim().toLowerCase() + ' ya es de ' + (otra.NOMBRE_COMPLETO || otra.NOMBRE),
      texto: si(otra.ACTIVO) ? 'Está en activo' + (hace ? ' y ' + hace : '') + '. ' + (p ? 'Dos personas no pueden entrar con el mismo correo.' : 'Si es la misma persona, no hace falta otra alta.')
        : 'Está ' + 'de baja' + (otra.FECHA_BAJA ? ' desde el ' + fecha(otra.FECHA_BAJA) : '') + '. Si es la misma persona, abre su ficha y vuelve a darle de alta.' };
  }
  /** La pregunta antes de unir: qué queda. v, la ficha antigua del staff; mas, lo que se acaba de marcar ({ arbitra, gestiona }). */
  function textoUnir(v, mas) {
    var hara = [(si(v.ES_ARBITRO) || (mas && mas.arbitra)) && (si(v.ES_ARBITRO) ? 'vuelve a arbitrar' : 'arbitra'), (si(v.ES_GESTOR) || (mas && mas.gestiona)) && (si(v.ES_GESTOR) ? 'vuelve a gestionar' : 'gestiona')].filter(Boolean);
    var pi = pitados(v);
    return 'Queda una: entra con su cuenta de ahora, sigue siendo socio y ' + (hara.length ? hara.join(' y ') + ' con ' : 'se queda con ') + (pi ? 'sus ' + pi + ' y sus cobros' : 'su historial') +
      '. La ficha antigua deja de salir. No se puede deshacer.';
  }

  /* ---------- campos ---------- */

  /** Los precios de un campo en la temporada, del primero al último: [{ desde, hasta, precio, iva }]. */
  function preciosCampo(ct, precios, temp) {
    if (!ct || ct.PRECIO_HORA === '' || ct.PRECIO_HORA == null) return [];
    var l = [{ desde: '', precio: num(ct.PRECIO_HORA), iva: ct.TIPO_IVA }].concat((precios || []).filter(function (p) { return p.ID_CAMPO_TEMPORADA === ct.ID; })
      .sort(function (a, b) { return orden(a.FECHA_DESDE, b.FECHA_DESDE); }).map(function (p) { return { desde: p.FECHA_DESDE, precio: num(p.PRECIO_HORA), iva: p.TIPO_IVA }; }));
    return l.map(function (x, i) { return { desde: x.desde, hasta: l[i + 1] ? sumarDias(l[i + 1].desde, -1) : '', precio: x.precio, iva: x.iva }; });
  }
  /** El precio que vale un día (o hoy). */
  function precioDia(lista, dia) {
    var d = dia || hoy(), x = null;
    lista.forEach(function (p) { if (!p.desde || p.desde <= d) x = p; });
    return x;
  }
  /** «Lunes a jueves», «Martes», «Lunes y miércoles». */
  function dias(l) {
    var ix = l.map(function (d) { return DIAS.indexOf(d); }).filter(function (i) { return i >= 0; }).sort();
    if (!ix.length) return '';
    var seguidos = ix.length > 2 && ix[ix.length - 1] - ix[0] === ix.length - 1;
    if (seguidos) return DIAS[ix[0]] + ' a ' + DIAS[ix[ix.length - 1]].toLowerCase();
    return ix.map(function (i, n) { return n ? DIAS[i].toLowerCase() : DIAS[i]; }).join(', ').replace(/, ([^,]*)$/, ' y $1');
  }
  /** Cuándo se puede jugar en un campo: las franjas iguales juntas (por días) y los días que está cerrado (huecos entre las
   *  franjas partidas): { franjas: [{ dias, desde, hasta, cuando }], cierres: [{ desde, hasta, motivo }] }. */
  function horarioCampo(ct, disp, temp) {
    var mias = (disp || []).filter(function (d) { return d.ID_CAMPO_TEMPORADA === ct.ID; });
    var porHoras = {};
    mias.forEach(function (d) {
      var k = hora(d.HORA_DESDE) + '-' + hora(d.HORA_HASTA) + '|' + (d.FECHA_DESDE || '') + '|' + (d.FECHA_HASTA || '');
      (porHoras[k] = porHoras[k] || []).push(d);
    });
    // Un cierre: dos trozos de la misma franja, uno acaba y el otro empieza unos días después.
    var cierres = [], vistos = {};
    var porFranja = {};
    mias.forEach(function (d) { var k = d.DIA_SEMANA + hora(d.HORA_DESDE) + hora(d.HORA_HASTA); (porFranja[k] = porFranja[k] || []).push(d); });
    Object.keys(porFranja).forEach(function (k) {
      var l = porFranja[k].slice().sort(function (a, b) { return orden(a.FECHA_DESDE || '', b.FECHA_DESDE || ''); });
      for (var i = 1; i < l.length; i++) {
        if (!l[i - 1].FECHA_HASTA || !l[i].FECHA_DESDE) continue;
        var a = sumarDias(l[i - 1].FECHA_HASTA, 1), b = sumarDias(l[i].FECHA_DESDE, -1);
        if (a > b || vistos[a + b]) continue;
        vistos[a + b] = 1;
        var m = /Cerrado del [^:.]*(?::\s*([^.]*))?/.exec(String(l[i].NOTAS || ''));
        cierres.push({ desde: a, hasta: b, motivo: m && m[1] ? m[1].trim() : '' });
      }
    });
    // Las franjas para leer: los trozos de un cierre cuentan como la franja entera.
    var enteras = {};
    Object.keys(porFranja).forEach(function (k) {
      // T0311 · De la primera a la última: una franja partida puede no llegar al final (el campo deja de darse).
      var l = porFranja[k].slice().sort(function (a, b) { return orden(a.FECHA_DESDE || '', b.FECHA_DESDE || ''); }), d = l[0];
      var fd = d.FECHA_DESDE || '', fh = l[l.length - 1].FECHA_HASTA || '';
      var kk = hora(d.HORA_DESDE) + '-' + hora(d.HORA_HASTA) + '|' + fd + '|' + fh;
      (enteras[kk] = enteras[kk] || { desde: hora(d.HORA_DESDE), hasta: hora(d.HORA_HASTA), fd: fd, fh: fh, dias: [] }).dias.push(d.DIA_SEMANA);
    });
    var franjas = Object.keys(enteras).map(function (k) {
      var e = enteras[k];
      return { dias: dias(e.dias), desde: e.desde, hasta: e.hasta, primero: Math.min.apply(null, e.dias.map(function (x) { return DIAS.indexOf(x); })),
        cuando: e.fd && e.fh ? 'del ' + fecha(e.fd, true) + ' al ' + fecha(e.fh, true) : e.fd ? 'desde el ' + fecha(e.fd, true) : e.fh ? 'hasta el ' + fecha(e.fh, true) : '' };
    }).sort(function (a, b) { return a.primero - b.primero || orden(a.desde, b.desde); });
    return { franjas: franjas, cierres: cierres.sort(function (a, b) { return orden(a.desde, b.desde); }) };
  }

  /* ---------- tarifas ---------- */

  /** Las tarifas de una temporada como se piensan: una por concepto y competición, con sus tramos (los de la tarifa que vale
   *  hoy o, si no vale ninguna, la última) y sus cambios por fecha. Grupos: Por revisar (sin IVA), Inscripción de equipo,
   *  Staff y Camisetas. */
  function tarifasDe(filas, temp, comps, h) {
    var d = h || hoy(), ci = indice(comps);
    var por = {};
    (filas || []).filter(function (t) { return t.ID_TEMPORADA === temp; }).forEach(function (t) {
      var k = t.CONCEPTO + '|' + (t.REF_ID || '');
      (por[k] = por[k] || { concepto: t.CONCEPTO, ref: t.REF_ID || '', filas: [] }).filas.push(t);
    });
    var l = Object.keys(por).map(function (k) {
      var x = por[k];
      var vale = function (t) { return t.FECHA_DESDE <= d && (!t.FECHA_HASTA || t.FECHA_HASTA >= d); };
      var hoyVale = x.filas.filter(vale);
      var ult = x.filas.slice().sort(function (a, b) { return orden(b.FECHA_DESDE, a.FECHA_DESDE); })[0];
      var actuales = hoyVale.length ? hoyVale : x.filas.filter(function (t) { return t.FECHA_DESDE === ult.FECHA_DESDE; });
      var tramos = actuales.slice().sort(function (a, b) { return (num(a.UNIDADES_DESDE) || 0) - (num(b.UNIDADES_DESDE) || 0); })
        .map(function (t, i) { return { id: t.ID, nivel: i + 1, desde: num(t.UNIDADES_DESDE), hasta: num(t.UNIDADES_HASTA), precio: num(t.PRECIO), iva: t.TIPO_IVA || '' }; });
      var comp = ci[x.ref];
      var precios = tramos.map(function (t) { return t.precio; });
      var minimo = Math.min.apply(null, precios), maximo = Math.max.apply(null, precios);
      return {
        clave: x.concepto + '|' + x.ref, concepto: x.concepto, ref: x.ref, filas: x.filas, tramos: tramos,
        nombre: x.concepto === 'Inscripción equipo' ? (comp ? comp.NOMBRE_COMERCIAL || comp.NOMBRE : x.ref) : NOMBRE_CONCEPTO[x.concepto] || x.concepto,
        para: x.concepto === 'Inscripción equipo' ? 'Por equipo' + (comp && num(comp.SENAL) > 0 ? ', señal de ' + euros(comp.SENAL) : '')
          : x.concepto === 'Camiseta' ? 'Por jugadora' : tramos.length > 1 ? tramos.length + ' niveles' : 'Todas las ligas',
        precio: tramos.length > 1 && minimo !== maximo ? 'de ' + euros(minimo).replace(' €', '') + ' a ' + euros(maximo) : euros(minimo),
        sinIva: tramos.some(function (t) { return !t.iva; }),
        desde: actuales[0] ? actuales[0].FECHA_DESDE : ''
      };
    });
    // Las competiciones incluidas: su inscripción, a 0 € (no se cobra).
    (comps || []).filter(function (c) { return c.ID_TEMPORADA === temp && si(c.INCLUIDA); }).forEach(function (c) {
      l.push({ clave: 'inc|' + c.ID, concepto: 'Inscripción equipo', ref: c.ID, filas: [], tramos: [], incluida: true,
        nombre: c.NOMBRE_COMERCIAL || c.NOMBRE, para: 'Incluida en otra competición', precio: '0 €', sinIva: false, desde: '' });
    });
    var grupos = [
      { titulo: 'Por revisar', filas: l.filter(function (t) { return t.sinIva; }) },
      { titulo: 'Inscripción de equipo', filas: l.filter(function (t) { return !t.sinIva && t.concepto === 'Inscripción equipo'; }) },
      { titulo: 'Staff', filas: l.filter(function (t) { return !t.sinIva && /^(Árbitro|Gestor)/.test(t.concepto); }) },
      { titulo: 'Camisetas', filas: l.filter(function (t) { return !t.sinIva && t.concepto === 'Camiseta'; }) }
    ];
    grupos.forEach(function (g) { g.filas.sort(function (a, b) { return CONCEPTOS.indexOf(a.concepto) - CONCEPTOS.indexOf(b.concepto) || String(a.nombre).localeCompare(String(b.nombre), 'es'); }); });
    return grupos.filter(function (g) { return g.filas.length; });
  }
  /** «del 1 al 20», «desde el 301». */
  function tramo(t) {
    if (isNaN(t.desde) && isNaN(t.hasta)) return '';
    if (isNaN(t.hasta)) return 'desde el ' + (isNaN(t.desde) ? 1 : t.desde);
    return 'del ' + (isNaN(t.desde) ? 1 : t.desde) + ' al ' + t.hasta;
  }

  /* ---------- temporadas ---------- */

  function temporadas(filas) { return (filas || []).slice().sort(function (a, b) { return orden(String(b.FECHA_INICIO), String(a.FECHA_INICIO)); }); }
  function temporadaDe(filas, h) {
    var l = temporadas(filas), d = h || hoy();
    return l.filter(function (t) { return t.FECHA_INICIO <= d && d <= t.FECHA_FIN; })[0] || l[0] || null;
  }

  /** «VALIDAR: HORA: a esa hora…» → «A esa hora…». */
  function limpio(e) {
    // T1006: lo técnico no se enseña (UN.fallo, en el núcleo); lo que es para ella, sin su prefijo.
    var s = typeof window !== 'undefined' && window.UN && typeof window.UN.fallo === 'function' ? window.UN.fallo(e) : String((e && e.message) || e || '').replace(/^\w+:\s*/, '');
    // «HORA: a esa hora el Campo 2…» → «A esa hora…»; pero «HORA: es obligatoria.» dice qué falta: la columna, en palabras.
    var m = /^([A-Z_]+(?: o [A-Z_]+)?(?:, [A-Z_]+)*(?: y [A-Z_]+)?):\s*(.*)$/.exec(s);
    if (m) s = /^(es obligatoria|no es|«)/.test(m[2]) ? m[1].toLowerCase().replace(/^id_/, '').replace(/_/g, ' ') + ': ' + m[2] : m[2];
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  /* ---------- Tareas (T0838): las épicas ---------- */

  /** Las épicas por área (en el orden de AREAS), cada una con sus tareas abiertas y todas: [{ titulo, filas: [{ e, abiertas, total }] }]. */
  function gruposEpicas(epicas, tareas, busca) {
    var q = String(busca || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
    var n = {};
    (tareas || []).forEach(function (t) {
      var x = n[t.EPICA] = n[t.EPICA] || { abiertas: 0, total: 0 };
      x.total++; if (t.ESTADO !== 'Completada' && t.ESTADO !== 'Eliminada') x.abiertas++;
    });
    return AREAS.concat(['Sin área']).map(function (a) {
      var fs = (epicas || []).filter(function (e) { return (AREAS.indexOf(e.AREA) >= 0 ? e.AREA : 'Sin área') === a; })
        .filter(function (e) { return !q || (e.ID + ' ' + e.EPICA + ' ' + (e.QUE_ENTRA || '')).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').indexOf(q) >= 0; })
        .sort(function (x, y) { return String(x.EPICA).localeCompare(String(y.EPICA), 'es'); })
        .map(function (e) { var c = n[e.EPICA] || { abiertas: 0, total: 0 }; return { e: e, abiertas: c.abiertas, total: c.total }; });
      return { titulo: a, filas: fs };
    }).filter(function (g) { return g.filas.length; });
  }
  /** El código de una épica: tres letras en mayúsculas (LIG, COP); el aviso si no lo es, o ''. */
  function codigoEpica(c, epicas, propio) {
    c = String(c || '').trim().toUpperCase();
    if (!/^[A-ZÑ]{3}$/.test(c)) return 'El código son tres letras (LIG, COP…): es el del nombre del chat con Claude.';
    if ((epicas || []).some(function (e) { return e.ID === c && e.ID !== propio; })) return 'Ya hay una épica con el código ' + c + '.';
    return '';
  }

  /* ---------- T0982 · categorías de Economía (Ajustes › Dinero › Categorías) ---------- */

  function norm(s) { return String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim(); }
  /**
   * Las categorías en dos grupos, Ingresos y Gastos, por nombre; cada una con sus movimientos (todas las temporadas, sin los
   * borrados), todos (con los borrados: con alguno no se quita ni cambia de tipo) y lo que suman sin IVA en la temporada idTemp.
   */
  function gruposCategorias(cats, uso, idTemp, busca) {
    var q = norm(busca), n = {};
    (uso || []).forEach(function (u) {
      var x = n[u.ID_CATEGORIA] = n[u.ID_CATEGORIA] || { movs: 0, todos: 0, base: 0 };
      x.movs += Number(u.MOVIMIENTOS) || 0; x.todos += Number(u.TODOS) || 0;
      if (u.ID_TEMPORADA === idTemp) x.base += Number(u.BASE) || 0;
    });
    return [['Ingreso', 'Ingresos'], ['Gasto', 'Gastos']].map(function (t) {
      return { titulo: t[1], filas: (cats || []).filter(function (c) { return c.TIPO === t[0] && (!q || norm(c.NOMBRE + ' ' + (c.GRUPO || '')).indexOf(q) >= 0); })
        .sort(function (a, b) { return String(a.NOMBRE).localeCompare(String(b.NOMBRE), 'es'); })
        .map(function (c) { var u = n[c.ID] || { movs: 0, todos: 0, base: 0 }; return { c: c, movs: u.movs, todos: u.todos, base: u.base }; }) };
    }).filter(function (g) { return g.filas.length; });
  }
  /** La categoría a la que van las devoluciones de Equipos › Cobros, como economia.cfg('DEVOLUCIONES') en la base (sin CONFIG). */
  function categoriaDevoluciones(cats) {
    var g = (cats || []).filter(function (c) { return c.TIPO === 'Gasto'; });
    return g.filter(function (c) { return norm(c.NOMBRE) === 'devoluciones'; })[0] || g.filter(function (c) { return norm(c.NOMBRE) === 'devoluciones de inscripcion'; })[0] || null;
  }
  /** Los grupos que ya se usan, para elegir uno al crear o cambiar una categoría. */
  function gruposDeCategorias(cats) {
    return (cats || []).map(function (c) { return String(c.GRUPO || '').trim(); }).filter(function (g, i, l) { return g && l.indexOf(g) === i; })
      .sort(function (a, b) { return a.localeCompare(b, 'es'); });
  }
  /** El aviso al guardar una categoría, o '': falta el nombre, ya hay otra igual (sin mirar mayúsculas ni tildes), falta el grupo. */
  function avisoCategoria(nombre, grupo, cats, propio) {
    if (!String(nombre || '').trim()) return 'Escribe el nombre.';
    var otra = (cats || []).filter(function (c) { return c.ID !== propio && norm(c.NOMBRE) === norm(nombre); })[0];
    if (otra) return 'Ya hay una categoría «' + otra.NOMBRE + '» (de ' + String(otra.TIPO).toLowerCase() + ').';
    if (!String(grupo || '').trim()) return 'Elige el grupo: es la partida del Resumen y del Presupuesto.';
    return '';
  }

  var CALC = { gruposCategorias: gruposCategorias, categoriaDevoluciones: categoriaDevoluciones, gruposDeCategorias: gruposDeCategorias, avisoCategoria: avisoCategoria, gruposEpicas: gruposEpicas, codigoEpica: codigoEpica, AREAS: AREAS, hace: hace, invitado: invitado, queHace: queHace, pide: pide, gruposPersonas: gruposPersonas, avisoPersona: avisoPersona, avisoMenores: avisoMenores, menoresCorto: menoresCorto, esSocia: esSocia, enlaceVerComo: enlaceVerComo, preciosCampo: preciosCampo,
    precioDia: precioDia, dias: dias, horarioCampo: horarioCampo, tarifasDe: tarifasDe, tramo: tramo, temporadaDe: temporadaDe, limpio: limpio,
    euros: euros, fecha: fecha, TABLAS: TABLAS, CAMBIA: CAMBIA, deQuienEs: deQuienEs, queEs: queEs, avisoCorreo: avisoCorreo, textoUnir: textoUnir };
  if (typeof module !== 'undefined' && module.exports) { module.exports = CALC; return; }

  /* ======================= pantalla ======================= */

  function texto(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function opciones(vs, sel, vacio) {
    return (vacio !== undefined ? '<option value="">' + texto(vacio) + '</option>' : '') + vs.map(function (o) {
      if (!Array.isArray(o)) o = [o, o];
      return '<option value="' + texto(o[0]) + '"' + (String(o[0]) === String(sel == null ? '' : sel) ? ' selected' : '') + '>' + texto(o[1]) + '</option>';
    }).join('');
  }
  var ICO_MAS = '<svg class="u-icono" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
  var ICO_ATRAS = '<svg class="u-icono" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>';
  var CLAVE = 'konamigas-ajustes';
  function nada() {}

  window.UN.registrar('AJUSTES', {
    abrir: function (el, ctx) {
      var T = ctx.tablas;
      var url = new URL(location.href);
      // T0863: ?persona=<ID> abre su ficha (al volver de «Ver lo que ve», se queda donde estaba).
      var S = { din: leerLocal('din') === 'categorias' ? 'categorias' : 'tarifas', tab: url.searchParams.get('pestana') || leerLocal('tab') || 'personas', temp: url.searchParams.get('temporada') || '', sel: url.searchParams.get('persona') || '', busca: '' };
      if (ctx.recordar) ctx.recordar(S, ['din', 'tab', 'temp', 'sel', 'busca']); // T1085
      if (!PESTANAS[S.tab]) S.tab = 'personas';
      // T0328 · Los partidos por jugar que han quedado en un campo cerrado (ajustes_partidos_cerrados), de la temporada que se ve.
      var CERR = { temp: null, lista: [] };
      if (S.sel) S.tab = 'personas';
      if (url.searchParams.get('pestana') || url.searchParams.get('temporada') || url.searchParams.get('persona')) {
        url.searchParams.delete('pestana'); url.searchParams.delete('temporada'); url.searchParams.delete('persona'); history.replaceState(history.state, '', url.pathname + url.search);
      }
      function leerLocal(k) { try { return localStorage.getItem(CLAVE + '_' + k) || ''; } catch (e) { return ''; } }
      function guardarLocal(k, v) { try { localStorage.setItem(CLAVE + '_' + k, v); } catch (e) {} }

      el.classList.add('aj5');
      el.innerHTML = '<div class="aj5-barra"><div class="u-pestanas" role="tablist">' + Object.keys(PESTANAS).map(function (p) {
          return '<button type="button" role="tab" data-tab="' + p + '">' + PESTANAS[p] + '</button>'; }).join('') + '</div>' +
        '<label class="aj5-temp" id="aj-temp-l"><span class="u-oculto">Temporada</span><select id="aj-temp"></select></label>' +
        '<button type="button" class="u-btn u-btn-accion aj5-fab" data-barra-mas id="aj-mas">' + ICO_MAS + '<span></span></button></div>' +
        '<div class="aj5-cuerpo" id="aj-cuerpo">' + window.UN.esqueleto('lista', 8) + '</div>' +
        '<div class="u-velo" id="aj-velo"><div class="u-ventana" role="dialog" aria-modal="true" aria-labelledby="aj-vt"><div class="n-ventana" id="aj-vent"></div></div></div>';
      var $ = function (id) { return el.querySelector('#' + id); };
      var cuerpo = $('aj-cuerpo'), velo = $('aj-velo'), vent = $('aj-vent');

      /* ---------- datos ---------- */

      var M = {};
      function preparar() {
        M = { personas: T.filas('PERSONAS_AJUSTES'), staff: indice(T.filas('STAFF')), huecos: T.filas('HUECOS'), ligas: indice(T.filas('LIGAS')),
          comps: T.filas('COMPETICIONES'), temps: temporadas(T.filas('TEMPORADAS')), ins: T.filas('INSTALACIONES'), campos: T.filas('CAMPOS'),
          ct: T.filas('CAMPOS_TEMPORADA'), precios: T.filas('CAMPOS_PRECIOS'), disp: T.filas('DISPONIBILIDAD_CAMPOS'), tarifas: T.filas('TARIFAS'),
          epicas: T.filas('EPICAS_EQUIPO'), tareas: T.filas('TAREAS_EQUIPO'), cats: T.filas('CATEGORIAS'), uso: T.filas('CATEGORIAS_USO') };
        M.ixComp = indice(M.comps); M.ixCampos = indice(M.campos);
        M.temp = M.temps.filter(function (t) { return t.ID === S.temp; })[0] || temporadaDe(M.temps, hoy());
        if (M.temp) S.temp = M.temp.ID;
      }
      function llamar(fn, args) {
        return ctx.llamar(fn, [args]).then(function (r) { return T.refrescar(CAMBIA[fn] || [], true).catch(nada).then(function () { return r; }); });
      }

      /* ---------- pintar ---------- */

      function pintar() {
        if (!ctx.abierta()) return;
        preparar();
        [].forEach.call(el.querySelectorAll('[data-tab]'), function (b) { b.setAttribute('aria-selected', b.getAttribute('data-tab') === S.tab ? 'true' : 'false'); });
        var ts = $('aj-temp');
        $('aj-temp-l').hidden = S.tab === 'personas' || S.tab === 'tareas' || !M.temps.length;
        ts.innerHTML = opciones(M.temps.map(function (t) { return [t.ID, 'Temporada ' + t.NOMBRE]; }), S.temp);
        $('aj-mas').querySelector('span').textContent = { personas: 'Añadir persona', instalaciones: 'Añadir instalación', dinero: S.din === 'categorias' ? 'Nueva categoría' : 'Añadir tarifa', tareas: 'Añadir épica' }[S.tab];
        $('aj-mas').hidden = S.tab === 'dinero' && S.din === 'tarifas' && !M.temp;
        var html = S.tab === 'personas' ? htmlPersonas() : S.tab === 'instalaciones' ? htmlInstalaciones() : S.tab === 'tareas' ? htmlEpicas() : htmlDinero();
        // T0837 (L27) · Una temporada que ya acabó se puede corregir, avisando.
        var vieja = S.tab !== 'personas' && S.tab !== 'tareas' && M.temp && M.temp.FECHA_FIN < hoy();
        cuerpo.innerHTML = (vieja ? '<div class="aj5-toca"><span><b>La temporada ' + texto(M.temp.NOMBRE) + ' ya acabó</b>Se puede corregir, pero lo que cambies aquí cambia lo que pasó.</span></div>' : '') + html;
        el.classList.toggle('aj5-con-ficha', !!S.sel && !!cuerpo.querySelector('.aj5-ficha'));
      }
      function lista(cab, grupos, fila, vacio, clase) {
        if (!grupos.length) return '<div class="aj5-lista">' + vacio + '</div>';
        return '<div class="aj5-lista"><table class="u-tabla aj5-t' + (clase ? ' ' + clase : '') + '"><thead><tr>' + cab.map(function (c) { return '<th' + (c.r ? ' class="num"' : '') + '>' + c.t + '</th>'; }).join('') +
          '</tr></thead><tbody>' + grupos.map(function (g) {
            return '<tr class="aj5-grp"><td colspan="' + cab.length + '">' + texto(g.titulo) + ' (' + g.filas.length + ')</td></tr>' + g.filas.map(fila).join('');
          }).join('') + '</tbody></table></div>';
      }
      function marco(listaHtml, fichaHtml) {
        return '<div class="aj5-partida' + (fichaHtml ? ' aj5-con' : '') + '">' + listaHtml + (fichaHtml ? '<aside class="aj5-ficha" aria-label="Ficha"><button type="button" class="u-btn u-btn-texto aj5-volver" data-volver>' +
          ICO_ATRAS + 'Volver a la lista</button>' + fichaHtml + '</aside>' : '') + '</div>';
      }
      function pill(t, c) { return '<span class="aj5-pill" style="--c:var(--estado-' + c + ')">' + texto(t) + '</span>'; }
      function vacio(t, d, boton) { return '<div class="aj5-vacio"><b>' + texto(t) + '</b>' + (d ? '<span>' + texto(d) + '</span>' : '') + (boton || '') + '</div>'; }
      function ap(titulo, sub, cuerpoHtml) { return '<section class="aj5-ap"><h3>' + texto(titulo) + (sub ? ' <span>' + texto(sub) + '</span>' : '') + '</h3>' + cuerpoHtml + '</section>'; }
      function fila(et, v) { return v === '' || v == null ? '' : '<div class="aj5-per"><span>' + et + '</span><span class="aj5-fin">' + v + '</span></div>'; }

      /* ---------- Personas ---------- */

      function htmlPersonas() {
        var h = hoy();
        var grupos = gruposPersonas(M.personas, h, S.busca);
        var busca = '<label class="aj5-busca"><span class="u-oculto">Buscar</span><input type="search" id="aj-busca" placeholder="Buscar a alguien" autocomplete="off" value="' + texto(S.busca) + '"></label>';
        var l = lista([{ t: 'Persona' }, { t: 'Hace' }, { t: 'Entrar' }, { t: 'Menores' }, { t: 'Su caja', r: 1 }], grupos, function (p) {
          var mn = menoresCorto(p);
          var baja = !si(p.ACTIVO);
          var caja = p.CAJA ? (num(p.SALDO) > 0 ? '<b class="' + (pide(p, h) ? 'aj5-debe' : '') + '">' + euros(p.SALDO) + '</b>' + (pide(p, h) ? '<small>' + texto(hace(p.SALDO_DESDE, h)) + '</small>' : '') : euros(0)) : '—';
          return '<tr tabindex="0" data-sel="' + texto(p.ID) + '"' + (S.sel === p.ID ? ' aria-current="true"' : '') + (baja ? ' class="aj5-baja"' : '') + '>' +
            '<td class="u-tabla-t">' + texto(p.NOMBRE) + '<small class="aj5-movil">' + texto(queHace(p)) + '</small>' + // T1006: en el móvil, un dato por línea, sin «·»
              (mn.t && mn.t !== 'Al día' ? '<small class="aj5-movil">' + texto(mn.t + (mn.mas ? ' ' + mn.mas : '')) + '</small>' : '') +
              (p.ENTRAR === 'Invitado' ? '<small class="aj5-movil">' + texto(invitado(p, h)) + '</small>' : '') + '</td><td>' + texto(queHace(p)) + '</td>' +
            '<td>' + (p.ENTRAR === 'Invitado' ? pill(invitado(p, h), 'pr') : '<span class="aj5-suave">' + texto(p.ENTRAR) + '</span>') + '</td>' +
            '<td>' + (!mn.t ? '—' : mn.t === 'Al día' ? '<span class="aj5-suave">Al día</span>' : pill(mn.t, 'pr') + (mn.mas ? '<small>' + texto(mn.mas) + '</small>' : '')) + '</td>' +
            '<td class="num">' + caja + '</td></tr>';
        }, vacio(S.busca ? 'Nadie con ese nombre' : 'Aún no hay nadie', S.busca ? '' : 'Añade a los socios, los gestores y los árbitros: cada uno entrará con su Google.'), 'aj5-ocultar2 aj5-ocultar3 aj5-ocultar4');
        var p = M.personas.filter(function (x) { return x.ID === S.sel; })[0];
        return busca + marco(l, p ? fichaPersona(p, h) : '');
      }
      function deId(id) { return id ? M.personas.filter(function (x) { return String(x.ID) === String(id); })[0] || null : null; }
      /** T1125 · Si otra ficha tiene su mismo correo: cuál es y unirlas (o verla, si no se pueden unir). */
      function htmlOtraFicha(p) {
        var o = deId(p.OTRA_FICHA);
        if (!o) return '';
        var antigua = M.staff[o.ID]; // la otra es la del staff: esta es la del socio
        return '<div class="aj5-toca"><span><b>' + texto(antigua ? 'Tiene otra ficha con el mismo correo' : 'Es el mismo correo que el de ' + (o.NOMBRE_COMPLETO || o.NOMBRE)) + '</b>' +
          texto(antigua ? queEs(o) : 'Esa es la ficha con la que entra.') + '</span>' + (si(p.OTRA_UNE) ? '<button type="button" class="u-btn" data-unir>Unir las dos fichas</button>' :
            '<button type="button" class="u-btn" data-ver-ficha="' + texto(o.ID) + '">Ver la otra ficha</button>') + '</div>';
      }
      function verFicha(id) { cerrar(); S.sel = id; S.busca = ''; pintar(); window.scrollTo(0, 0); }
      /** Pregunta y une: a y b, en cualquier orden, la del socio y la antigua del staff. mas: lo marcado al editarla. */
      function unir(a, b, mas) {
        var vieja = M.staff[a.ID] ? a : b, socio = vieja === a ? b : a, nombre = vieja.NOMBRE;
        confirmar('¿Unir las dos fichas de ' + nombre + '?', textoUnir(vieja, mas), '', 'Unir las dos fichas', function () {
          return llamar('ajustes_unir', { persona: socio.ID, staff: vieja.ID, arbitra: !!(mas && mas.arbitra), gestiona: !!(mas && mas.gestiona) }).then(function (r) {
            S.sel = (r && r.id) || vieja.ID;
            return 'Unidas: ' + nombre + (si(vieja.ES_ARBITRO) || (mas && mas.arbitra) ? ' ya arbitra' : ' tiene una sola ficha');
          });
        });
      }
      /** El aviso de un correo que ya es de otra ficha, en el formulario: de quién es, ir a ella y, si se puede, unirlas. */
      function verCorreoDe(p, otra, d) {
        var a = avisoCorreo(p, otra, d.correo), caja = document.createElement('div');
        caja.className = 'aj5-mal'; caja.setAttribute('role', 'alert');
        caja.innerHTML = '<b>' + texto(a.titulo) + '</b>' + texto(a.texto) + '<div class="n-botones">' + (a.unir ? '<button type="button" class="u-btn" data-unir>Unir las dos fichas</button>' : '') +
          '<button type="button" class="u-btn' + (a.unir ? ' u-btn-texto' : '') + '" data-ver-ficha="' + texto(otra.ID) + '">Ver ' + (a.unir ? 'la otra ficha' : 'la ficha de ' + texto(otra.NOMBRE)) + '</button></div>';
        var pie = vent.querySelector('.u-error');
        pie.parentNode.insertBefore(caja, pie);
        caja.onclick = function (e) {
          if (e.target.closest('[data-unir]')) unir(p, otra, d);
          else if (e.target.closest('[data-ver-ficha]')) verFicha(otra.ID);
        };
        if (caja.scrollIntoView) caja.scrollIntoView({ block: 'nearest' });
      }
      function fichaPersona(p, h) {
        var av = avisoPersona(p, h);
        var horarios = M.huecos.filter(function (x) { return x.ID_ARBITRO === p.ID; }).map(function (x) {
          var l = M.ligas[x.ID_LIGA], c = M.ixCampos[x.ID_CAMPO], comp = l && M.ixComp[l.ID_COMPETICION];
          return { x: x, l: l, c: c, comp: comp };
        }).filter(function (o) { return o.comp && o.comp.FECHA_FIN >= h && (!o.x.FECHA_HASTA || o.x.FECHA_HASTA >= h); })
          .sort(function (a, b) { return DIAS.indexOf(a.x.DIA_SEMANA) - DIAS.indexOf(b.x.DIA_SEMANA) || orden(a.x.HORA, b.x.HORA); });
        var estado = !si(p.ACTIVO) ? pill(p.FECHA_BAJA ? 'De baja desde el ' + fecha(p.FECHA_BAJA, true) : 'De baja', 'x')
          : p.ENTRAR === 'Invitado' ? pill(invitado(p, h), 'pr') : pill(p.ENTRAR, 'co');
        var s = M.staff[p.ID], ver = enlaceVerComo(p, ctx);
        return '<div class="aj5-fcab"><div><h2>' + texto(p.NOMBRE_COMPLETO || p.NOMBRE) + '</h2>' + estado + '</div>' +
            '<div class="n-botones">' + (ver ? '<a class="u-btn" href="' + texto(ver) + '" data-sx="HOY" data-aj-como="' + texto(p.ID) + '">Ver lo que ve</a>' : '') +
            '<button type="button" class="u-btn" data-editar>Editar la persona</button></div></div>' +
          (av ? '<div class="aj5-toca"><span><b>' + texto(av.t) + '</b>' + texto(av.d) + '</span>' + (av.copiar ? '<button type="button" class="u-btn" data-copiar>Copiar enlace</button>' : '') + '</div>' : '') + htmlOtraFicha(p) +
          ap('Qué hace', '', fila('Hace', texto(queHace(p)) || '—') + (si(p.ES_ARBITRO) && (si(p.ACTIVO) || num(p.PITADOS) > 0) ? fila('Partidos pitados', texto(p.PITADOS || 0)) : '') +
            (p.CAJA ? fila('Su caja', euros(p.SALDO || 0) + (num(p.SALDO) > 0 ? ' <small>desde el ' + fecha(p.SALDO_DESDE, true) + '</small>' : '')) : '')) +
          (si(p.ACTIVO) && p.MENORES ? ap('Protección de menores', '', fichaMenores(p)) : '') +
          (si(p.ES_ARBITRO) ? ap('Horarios habituales', horarios.length ? '' : 'ninguno', horarios.map(function (o) {
            return '<div class="aj5-per"><span>' + texto(o.x.DIA_SEMANA + ' ' + hora(o.x.HORA) + ', ' + (o.c ? o.c.NOMBRE : '') + (o.x.FECHA_DESDE > h ? ', desde el ' + fecha(o.x.FECHA_DESDE, true) : o.x.FECHA_HASTA && o.x.FECHA_HASTA < o.comp.FECHA_FIN ? ', hasta el ' + fecha(o.x.FECHA_HASTA, true) : '')) + '</span><span class="aj5-fin"><small>' + texto(o.l ? o.l.NOMBRE : '') +
              '</small> <button type="button" class="u-btn u-btn-texto" data-arbitro="' + texto(o.x.ID) + '">Cambiar el árbitro</button></span></div>';
          }).join('')) : '') +
          ap('Datos', '', '<dl class="aj5-dl">' + [['Correo para entrar', p.CORREO], ['Teléfono', p.TELEFONO], ['Talla', p.TALLA], ['Alta', fecha(p.FECHA_ALTA)],
            ['Documento', s && s.NUM_DOCUMENTO ? s.TIPO_DOCUMENTO + ' ' + s.NUM_DOCUMENTO : '']].filter(function (x) { return x[1]; })
            .map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + texto(x[1]) + '</dd></div>'; }).join('') + '</dl>') +
          '<div class="n-botones aj5-pie">' + (si(p.ACTIVO) ? '<button type="button" class="u-btn" data-baja>' + (s ? 'Dar de baja' : 'Quitarle el papel de socio') + '</button>'
            : '<button type="button" class="u-btn" data-alta>Volver a darle de alta</button>') + '</div>';
      }

      /** T0950 · El certificado (fecha y si vale para la temporada) y el compromiso, con «Apuntar que lo he visto». */
      function fichaMenores(p) {
        var falta = /certificado/.test(p.MENORES), temp = p.MENORES_TEMPORADA || '';
        var cert = p.CERTIFICADO_FECHA ? (falta ? '<b class="aj5-debe">Falta ' + texto(temp) + '</b> <small>el último, del ' + fecha(p.CERTIFICADO_FECHA) + '</small>' :
          'Visto, del ' + fecha(p.CERTIFICADO_FECHA, true) + (temp ? ' <small>vale para ' + texto(temp) + '</small>' : '')) : '<b class="aj5-debe">Falta</b>';
        var comp = /compromiso/.test(p.MENORES) ? (p.COMPROMISO_ACEPTADO ? '<b class="aj5-debe">Falta aceptar el de ahora</b> <small>el texto ha cambiado</small>' : '<b class="aj5-debe">Falta</b> <small>lo acepta en su Hoy</small>') :
          'Aceptado el ' + fecha(String(p.COMPROMISO_ACEPTADO).slice(0, 10), true);
        return fila('Certificado', cert) + fila('Compromiso', comp) +
          fila('', '<button type="button" class="u-btn u-btn-texto" data-certificado>' + (falta ? 'Apuntar que lo he visto' : 'Apuntar uno nuevo') + '</button>');
      }

      /* ---------- Instalaciones ---------- */

      function campoTemp(campo) { return M.ct.filter(function (x) { return x.ID_CAMPO === campo && x.ID_TEMPORADA === S.temp; })[0] || null; }
      function htmlInstalaciones() {
        var h = hoy();
        var filas = M.ins.map(function (i) {
          var cs = M.campos.filter(function (c) { return c.ID_INSTALACION === i.ID; });
          var cts = cs.map(function (c) { return campoTemp(c.ID); }).filter(Boolean);
          var estados = cts.map(function (x) { return x.ESTADO; });
          var uso = estados.indexOf('Contratado') >= 0 ? 'Contratado' : estados.indexOf('Negociando') >= 0 ? 'Negociando' : estados.indexOf('Candidato') >= 0 ? 'Candidato' : estados.length ? 'Descartado' : '';
          var precios = cts.map(function (x) { var p = precioDia(preciosCampo(x, M.precios), h); return p ? p.precio : NaN; }).filter(function (x) { return !isNaN(x); });
          // El próximo cambio de precio (o el último, si ya pasó), para decir cuándo.
          var cambios = [].concat.apply([], cts.map(function (x) { return preciosCampo(x, M.precios).slice(1).map(function (p) { return p.desde; }); })).sort();
          var prox = cambios.filter(function (d) { return d > h; })[0], ult = cambios.filter(function (d) { return d <= h; }).pop();
          var sube = prox ? 'cambia el ' + fecha(prox, true) : ult ? 'desde el ' + fecha(ult, true) : '';
          return { i: i, cs: cs, uso: uso, precio: precios.length ? Math.max.apply(null, precios) : NaN, sube: sube };
        }).sort(function (a, b) { return String(a.i.NOMBRE).localeCompare(String(b.i.NOMBRE), 'es'); });
        var grupos = [
          { titulo: 'En uso', filas: filas.filter(function (f) { return f.uso === 'Contratado'; }) },
          { titulo: 'Por cerrar', filas: filas.filter(function (f) { return f.uso === 'Negociando' || f.uso === 'Candidato'; }) },
          { titulo: 'Sin usar', filas: filas.filter(function (f) { return f.uso === 'Descartado' || !f.uso; }) }
        ].filter(function (g) { return g.filas.length; });
        var l = lista([{ t: 'Instalación y campos' }, { t: M.temp ? 'Temporada ' + M.temp.NOMBRE : 'Temporada' }, { t: 'Precio por hora', r: 1 }], grupos, function (f) {
          var col = { Contratado: 'co', Negociando: 'pr', Candidato: 'ni', Descartado: 'x' }[f.uso];
          return '<tr tabindex="0" data-sel="' + texto(f.i.ID) + '"' + (S.sel === f.i.ID ? ' aria-current="true"' : '') + (f.uso === 'Descartado' || !f.uso ? ' class="aj5-baja"' : '') + '>' +
            '<td><b>' + texto(f.i.NOMBRE) + '</b><small>' + texto(f.cs.map(function (c) { return c.NOMBRE; }).join(', ') || 'Sin campos') + '</small>' +
              (f.uso === 'Negociando' || f.uso === 'Candidato' ? '<small class="aj5-movil">' + pill(f.uso, col) + '</small>' : '') + '</td>' +
            '<td>' + (f.uso ? pill(f.uso, col) : '<span class="aj5-suave">No se usa</span>') + '</td>' +
            '<td class="num">' + (isNaN(f.precio) ? '—' : euros(f.precio) + (f.sube ? '<small>' + texto(f.sube) + '</small>' : '')) + '</td></tr>';
        }, vacio('Aún no hay instalaciones', 'Añade los polideportivos donde se juega, con sus campos.'), 'aj5-ocultar2'); // T0859 · en el móvil lo dice su grupo
        var i = M.ins.filter(function (x) { return x.ID === S.sel; })[0];
        return marco(l, i ? fichaInstalacion(i, h) : '');
      }
      /** T0328 · El aviso de los partidos que han quedado en un campo cerrado, cada uno con su enlace para moverlo en Ligas. */
      function htmlPorMover(ps) {
        if (!ps.length) return '';
        return '<div class="tp-aviso aj5-por-mover" role="status" style="--c:var(--estado-pr)"><b>' + (ps.length === 1 ? '1 partido' : ps.length + ' partidos') + ' en los días cerrados</b>' +
          '<span>Siguen aquí: muévelos a otro campo o a otro día.</span><ul>' + ps.map(function (p) {
            var d = DIAS[(new Date(p.fecha + 'T12:00:00').getDay() + 6) % 7].slice(0, 3);
            return '<li><span><b class="u-cifra">' + texto(d + ' ' + fecha(p.fecha, true) + ' · ' + p.hora) + '</b> ' + texto(p.local + (p.visitante ? ' – ' + p.visitante : '')) +
              ' <small>' + texto(p.liga) + '</small></span><a class="u-btn u-btn-texto" href="?s=ligas&amp;partido=' + encodeURIComponent(p.id) + '" data-sx="LIGAS">Moverlo en Ligas ›</a></li>';
          }).join('') + '</ul></div>';
      }
      function cargarPorMover() {
        if (!M.temp || CERR.temp === M.temp.ID) return;
        var t = CERR.temp = M.temp.ID;
        ctx.llamar('ajustes_partidos_cerrados', [{ temporada: t }]).then(function (r) {
          if (CERR.temp !== t) return;
          CERR.lista = r || [];
          if (CERR.lista.length && S.tab === 'instalaciones') pintar();
        }, nada);
      }
      function fichaInstalacion(i, h) {
        cargarPorMover();
        var cs = M.campos.filter(function (c) { return c.ID_INSTALACION === i.ID; }).sort(function (a, b) { return String(a.NOMBRE).localeCompare(String(b.NOMBRE), 'es'); });
        return '<div class="aj5-fcab"><div>' + (i.NOMBRE_CORTO ? '<span class="aj5-cod">' + texto(i.NOMBRE_CORTO) + '</span>' : '') + '<h2>' + texto(i.NOMBRE) + '</h2>' +
            '<span class="aj5-suave">' + texto([i.DIRECCION, i.ENTIDAD].filter(String).join(', ')) + '</span></div>' +
            '<button type="button" class="u-btn" data-ins="' + texto(i.ID) + '">Editar la instalación</button></div>' +
          cs.map(function (c) {
            var ct = campoTemp(c.ID);
            var cuerpoC = '';
            if (!ct) cuerpoC = '<p class="aj5-nota">No se usa en ' + texto(M.temp ? M.temp.NOMBRE : 'esta temporada') + '.</p>';
            else {
              var ps = preciosCampo(ct, M.precios), hc = horarioCampo(ct, M.disp, M.temp), actual = precioDia(ps, h);
              cuerpoC = '<table class="aj5-mini">' +
                (ct.ESTADO !== 'Contratado' ? '<tr><td>Estado</td><td class="num">' + texto(ct.ESTADO) + '</td></tr>' : '') +
                ps.map(function (p) {
                  var pasado = p.hasta && p.hasta < h, es = p === actual;
                  var cuando = p.desde && p.hasta ? 'Del ' + fecha(p.desde, true) + ' al ' + fecha(p.hasta, true) : p.desde ? 'Desde el ' + fecha(p.desde, true) : p.hasta ? 'Hasta el ' + fecha(p.hasta, true) : 'Toda la temporada';
                  return '<tr' + (pasado ? ' class="aj5-pasado"' : '') + '><td>' + (es ? '<b>' + cuando + '</b>' : cuando) + '</td><td class="num">' + (pasado ? '<s>' + euros(p.precio) + '</s>' : (es ? '<b>' + euros(p.precio) + '</b>' : euros(p.precio))) +
                    ' <small>' + (p.iva ? '+ ' + texto(p.iva) + ' IVA' : 'sin IVA') + '</small></td></tr>';
                }).join('') +
                (!ps.length ? '<tr><td>Precio</td><td class="num">Sin precio</td></tr>' : '') +
                hc.franjas.map(function (f) { return '<tr><td>' + texto(f.dias + (f.cuando ? ', ' + f.cuando : '')) + '</td><td class="num">' + texto(f.desde + ' a ' + f.hasta) + '</td></tr>'; }).join('') +
                hc.cierres.map(function (x) { return '<tr class="aj5-cerrado"><td>Cerrado del ' + fecha(x.desde, true) + ' al ' + fecha(x.hasta, true) + '</td><td class="num">' + texto(x.motivo) + '</td></tr>'; }).join('') +
                (!hc.franjas.length ? '<tr><td>Cuándo se juega</td><td class="num">Sin franjas</td></tr>' : '') + '</table>' +
                htmlPorMover(CERR.lista.filter(function (p) { return p.id_campo === c.ID; }));
            }
            return ap(c.NOMBRE, c.TIPO + ', ' + String(c.SUPERFICIE || '').toLowerCase(), cuerpoC + '<div class="n-botones aj5-bots">' +
              (ct ? '<button type="button" class="u-btn" data-precio="' + texto(ct.ID) + '">Cambiar el precio desde una fecha</button>' +
                '<button type="button" class="u-btn" data-cierre="' + texto(ct.ID) + '">Cerrar unos días</button>' +
                '<button type="button" class="u-btn" data-estado="' + texto(ct.ID) + '">' + (ct.ESTADO === 'Descartado' ? 'Volver a usarlo' : 'Estado') + '</button>'
                : M.temp ? '<button type="button" class="u-btn" data-usar="' + texto(c.ID) + '">Usarlo en ' + texto(M.temp.NOMBRE) + '</button>' : '') +
              '<button type="button" class="u-btn u-btn-texto" data-borrar-campo="' + texto(c.ID) + '">Borrar el campo</button></div>');
          }).join('') +
          '<div class="n-botones aj5-pie"><button type="button" class="u-btn" data-campo-nuevo="' + texto(i.ID) + '">' + ICO_MAS + 'Añadir campo</button></div>' +
          (i.CONTACTO_NOMBRE || i.CONTACTO_TELEFONO || i.CONTACTO_EMAIL ? ap('Contacto', '', '<dl class="aj5-dl">' + [['Persona', i.CONTACTO_NOMBRE], ['Teléfono', i.CONTACTO_TELEFONO], ['Correo', i.CONTACTO_EMAIL]]
            .filter(function (x) { return x[1]; }).map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + texto(x[1]) + '</dd></div>'; }).join('') + '</dl>') : '') +
          '<div class="n-botones aj5-pie"><button type="button" class="u-btn u-btn-texto" data-borrar-ins="' + texto(i.ID) + '">Borrar la instalación</button></div>';
      }

      /* ---------- Tareas (T0838): las épicas, con su área y su código de chat ---------- */

      function htmlEpicas() {
        var gs = gruposEpicas(M.epicas, M.tareas, S.busca);
        var sel = M.epicas.filter(function (e) { return e.ID === S.sel; })[0];
        // T1211 · El buscador, fuera de la rejilla de lista y ficha: dentro, la lista se iba a la columna de la ficha.
        var busca = '<label class="aj5-busca"><span class="u-oculto">Buscar épica</span><input type="search" id="aj-busca" placeholder="Buscar épica" value="' + texto(S.busca) + '" autocomplete="off"></label>';
        var lista = (gs.length ? '<div class="aj5-lista"><table class="u-tabla aj5-t"><thead><tr><th>Épica</th><th>Código</th><th class="num">Tareas abiertas</th></tr></thead><tbody>' + gs.map(function (g) {
            return '<tr class="aj5-grp"><td colspan="3">' + texto(g.titulo) + ' (' + g.filas.length + ')</td></tr>' + g.filas.map(function (f) {
              return '<tr tabindex="0" data-sel="' + texto(f.e.ID) + '"' + (S.sel === f.e.ID ? ' aria-current="true"' : '') + '><td>' + texto(f.e.EPICA) + (f.e.QUE_ENTRA ? '<small>' + texto(f.e.QUE_ENTRA) + '</small>' : '') + '</td><td>' + texto(f.e.ID) + '</td><td class="num">' + (f.abiertas || '<span class="aj5-suave">Ninguna</span>') + '</td></tr>';
            }).join('');
          }).join('') + '</tbody></table></div>' : M.epicas.length ? '<div class="aj5-lista">' + vacio('Ninguna épica con «' + S.busca + '»') + '</div>' : '<div class="aj5-lista">' + vacio('Aún no hay épicas', 'Cada tarea va en una: añade las que uséis (Ligas, Camisetas, Sponsors…).') + '</div>');
        var ficha = '';
        if (sel) {
          var n = M.tareas.filter(function (t) { return t.EPICA === sel.EPICA; }), ab = n.filter(function (t) { return t.ESTADO !== 'Completada' && t.ESTADO !== 'Eliminada'; }).length;
          ficha = '<div class="aj5-fcab"><div><span class="aj5-cod">' + texto(sel.ID) + '</span><h2>' + texto(sel.EPICA) + '</h2><span class="aj5-suave">' + texto(sel.AREA) + '</span></div>' +
            '<button type="button" class="u-btn" data-epica="' + texto(sel.ID) + '">Editar la épica</button></div>' +
            ap('Qué entra', '', '<p>' + (sel.QUE_ENTRA ? texto(sel.QUE_ENTRA) : '<span class="aj5-suave">Sin decir.</span>') + '</p>') +
            ap('Tareas', n.length ? ab + (ab === 1 ? ' abierta' : ' abiertas') + ' de ' + n.length : '', '<p class="aj5-nota">' + (n.length ? 'Se ven en Tareas, con el filtro de esta épica.' : 'Ninguna todavía.') + '</p>') +
            ap('Nombre del chat con Claude', '', '<p class="aj5-nota">' + texto(sel.ID) + ' · T0xxx y el título de la tarea</p>') +
            '<div class="n-botones aj5-pie"><button type="button" class="u-btn u-btn-texto" data-borrar-epica="' + texto(sel.ID) + '">Borrar la épica</button></div>';
        }
        return busca + marco(lista, ficha);
      }
      function formEpica(e) {
        formulario(e ? 'Editar ' + e.EPICA : 'Épica nueva', e ? 'Cambiar el nombre lo cambia en todas sus tareas.' : 'Las tareas se agrupan por épicas; el código va en el nombre del chat con Claude.',
          campo('Nombre', '<input id="f-nombre" type="text" value="' + texto(e ? e.EPICA : '') + '" autocomplete="off">') +
          '<div class="aj5-dos">' + campo('Código', '<input id="f-cod" type="text" maxlength="3" value="' + texto(e ? e.ID : '') + '" autocomplete="off" style="text-transform:uppercase">', 'Tres letras: LIG, COP…') +
          campo('Área', sel('f-area', AREAS, e ? e.AREA : '', 'Elige…')) + '</div>' +
          campo('Qué entra', '<textarea id="f-que" rows="3">' + texto(e ? e.QUE_ENTRA || '' : '') + '</textarea>', 'Qué tareas van aquí, para que se elija bien.'),
          e ? 'Guardar la épica' : 'Añadir épica', function () {
            var nombre = val('f-nombre').toUpperCase(), cod = val('f-cod').toUpperCase(), area = val('f-area');
            if (!nombre) throw new Error('Escribe el nombre de la épica.');
            var av = codigoEpica(cod, M.epicas, e && e.ID); if (av) throw new Error(av);
            if (!area) throw new Error('Elige el área.');
            if (M.epicas.some(function (x) { return x.EPICA === nombre && (!e || x.ID !== e.ID); })) throw new Error('Ya hay una épica que se llama ' + nombre + '.');
            var v = { ID: cod, EPICA: nombre, AREA: area, QUE_ENTRA: val('f-que') };
            return (e ? T.actualizar('EPICAS_EQUIPO', e.ID, v) : T.crear('EPICAS_EQUIPO', v)).then(function () { S.sel = cod; return e ? 'Guardada' : 'Épica añadida'; });
          });
      }

      /* ---------- Dinero ---------- */

      /** T0982 · Dinero tiene dos vistas: las tarifas de la temporada y las categorías de Economía. */
      function htmlDinero() {
        var conm = '<div class="aj5-seg aj5-din" role="group" aria-label="Qué ver">' + [['tarifas', 'Tarifas'], ['categorias', 'Categorías']].map(function (o) {
          return '<label><input type="radio" name="aj-din" value="' + o[0] + '"' + (S.din === o[0] ? ' checked' : '') + '><span>' + o[1] + '</span></label>'; }).join('') + '</div>';
        return conm + (S.din === 'categorias' ? htmlCategorias() : htmlTarifas());
      }
      function htmlCategorias() {
        var grupos = gruposCategorias(M.cats, M.uso, S.temp, S.busca);
        var busca = M.cats.length > 12 ? '<label class="aj5-busca"><span class="u-oculto">Buscar</span><input type="search" id="aj-busca" placeholder="Buscar una categoría" autocomplete="off" value="' + texto(S.busca) + '"></label>' : '';
        var l = lista([{ t: 'Categoría' }, { t: 'Grupo' }, { t: 'Movimientos', r: 1 }], grupos, function (x) {
          return '<tr tabindex="0" data-sel="' + texto(x.c.ID) + '"' + (S.sel === x.c.ID ? ' aria-current="true"' : '') + '>' +
            '<td class="u-tabla-t">' + texto(x.c.NOMBRE) + '<small class="aj5-movil">' + texto(x.c.GRUPO || 'Sin grupo') + '</small></td><td>' + texto(x.c.GRUPO || '—') + '</td>' +
            '<td class="num' + (x.movs ? '' : ' aj5-suave') + '">' + x.movs + '</td></tr>';
        }, vacio(S.busca ? 'Ninguna con ese nombre' : 'Aún no hay categorías', S.busca ? '' : 'Cada ingreso y cada gasto de Economía va a una: créalas con «Nueva categoría».'), 'aj5-ocultar2');
        var x = [].concat.apply([], grupos.map(function (g) { return g.filas; })).filter(function (y) { return y.c.ID === S.sel; })[0];
        return busca + marco(l, x ? fichaCategoria(x) : '');
      }
      function fichaCategoria(x) {
        var c = x.c, dev = categoriaDevoluciones(M.cats);
        return '<div class="aj5-fcab"><div><span class="aj5-suave">' + texto(c.TIPO + (c.GRUPO ? ' del grupo ' + c.GRUPO : '')) + '</span><h2>' + texto(c.NOMBRE) + '</h2></div>' +
          '<button type="button" class="u-btn" data-cat-cambiar>Cambiar la categoría</button></div>' +
          ap('Uso', '', fila('Movimientos', String(x.movs)) + (M.temp ? fila('Temporada ' + texto(M.temp.NOMBRE), euros(x.base)) : '') +
          (c.TIPO === 'Gasto' ? fila('En el Histórico cuenta como', texto(String(c.CUENTA_COMO || 'Estructura'))) : '')) + // T0306, en su línea (T1006)
          (dev && dev.ID === c.ID ? '<div class="aj5-toca aj5-toca-ok"><span><b>Para las devoluciones</b>Las devoluciones de Equipos › Cobros van aquí.</span></div>' : '') +
          '<p class="aj5-nota">' + (x.todos ? 'Tiene movimientos: se puede cambiar el nombre y el grupo, pero no pasarla de ' + String(c.TIPO).toLowerCase() + ' a ' + (c.TIPO === 'Gasto' ? 'ingreso' : 'gasto') + '. Solo se quita una sin movimientos.'
            : 'Aún no tiene movimientos: se puede cambiar todo, o quitarla.') + '</p>' +
          (x.todos ? '' : '<div class="n-botones aj5-pie"><button type="button" class="u-btn u-btn-texto" data-cat-quitar>Quitar la categoría</button></div>');
      }
      function formCategoria(c) {
        var x = c && gruposCategorias([c], M.uso, S.temp)[0].filas[0], fija = !!(x && x.todos), grupos = gruposDeCategorias(M.cats);
        var tipo = c ? c.TIPO : 'Gasto';
        formulario(c ? 'Cambiar ' + c.NOMBRE : 'Nueva categoría', c ? '' : 'Cada ingreso y cada gasto de Economía va a una categoría.',
          campo('Nombre', inp('f-nombre', c ? c.NOMBRE : '', 'text', ' autocomplete="off"')) +
          '<div class="u-campo"><span class="u-etiqueta">Es de</span>' + (fija ? '<p class="aj5-ayuda">' + texto(tipo === 'Gasto' ? 'Gasto' : 'Ingreso') + ': ya tiene movimientos, no cambia.</p>'
            : '<div class="aj5-seg" role="radiogroup">' + ['Ingreso', 'Gasto'].map(function (t) { return '<label><input type="radio" name="f-tipo" value="' + t + '"' + (t === tipo ? ' checked' : '') + '><span>' + t + '</span></label>'; }).join('') + '</div>') + '</div>' +
          campo('Grupo', sel('f-grupo', grupos.concat([['+', 'Otro grupo…']]), c ? c.GRUPO : '', '—'), 'El grupo es la partida del Resumen y del Presupuesto.') +
          // T0306 · Cómo cuenta un gasto en el Histórico de Economía.
          campo('En el Histórico cuenta como', sel('f-cuenta-como', [['Jugar', 'Jugar: lo que cuesta cada partido'], ['Estructura', 'Estructura: lo que cuesta la empresa'], ['Impuestos', 'Impuestos: el de Sociedades, debajo del resultado']],
            c ? c.CUENTA_COMO || 'Estructura' : 'Estructura')).replace('<label class="u-campo">', '<label class="u-campo" id="f-cuenta-como-l">') +
          '<label class="u-campo" id="f-grupo-n-l" hidden><span class="u-etiqueta">Grupo nuevo</span>' + inp('f-grupo-n', '', 'text', ' autocomplete="off"') + '</label>',
          c ? 'Guardar la categoría' : 'Crear la categoría', function () {
            var t = fija ? tipo : (vent.querySelector('[name=f-tipo]:checked') || {}).value || tipo;
            var g = val('f-grupo') === '+' ? val('f-grupo-n') : val('f-grupo');
            var av = avisoCategoria(val('f-nombre'), g, M.cats, c && c.ID);
            if (av) throw new Error(av);
            var v = { NOMBRE: val('f-nombre'), TIPO: t, GRUPO: g, CUENTA_COMO: t === 'Gasto' ? val('f-cuenta-como') : '' };
            return (c ? T.actualizar('CATEGORIAS', c.ID, v) : T.crear('CATEGORIAS', v)).then(function (r) {
              return T.refrescar(['CATEGORIAS', 'CATEGORIAS_USO'], true).catch(nada).then(function () {
                if (!c) { var n = T.filas('CATEGORIAS').filter(function (y) { return norm(y.NOMBRE) === norm(v.NOMBRE); })[0]; if (n) S.sel = n.ID; }
                return c ? 'Guardada' : 'Categoría creada';
              });
            });
          });
        var ver = function () {
          vent.querySelector('#f-grupo-n-l').hidden = val('f-grupo') !== '+';
          vent.querySelector('#f-cuenta-como-l').hidden = (fija ? tipo : (vent.querySelector('[name=f-tipo]:checked') || {}).value || tipo) !== 'Gasto';
        };
        vent.onchange = ver; ver();
      }
      function htmlTarifas() {
        if (!M.temp) return vacio('No hay ninguna temporada', 'Las tarifas son de una temporada: créala en Temporada.');
        var grupos = tarifasDe(M.tarifas, S.temp, M.comps, hoy());
        var l = lista([{ t: 'Tarifa' }, { t: 'Para' }, { t: 'Precio sin IVA', r: 1 }], grupos, function (t) {
          return '<tr' + (t.incluida ? '' : ' tabindex="0" data-sel="' + texto(t.clave) + '"') + (S.sel === t.clave ? ' aria-current="true"' : '') + '>' +
            '<td class="u-tabla-t">' + texto(t.nombre) + '<small class="aj5-movil">' + texto(t.para) + '</small></td><td>' + texto(t.para) + '</td><td class="num' + (t.incluida ? ' aj5-suave' : '') + '">' + texto(t.precio) +
            (t.sinIva ? '<small>' + pill('Falta el IVA', 'pr') + '</small>' : '') + '</td></tr>';
        }, vacio('Aún no hay tarifas en ' + M.temp.NOMBRE, 'Lo que se cobra a los equipos y lo que se paga al staff. Con «Traer la temporada anterior», vienen solas.'), 'aj5-ocultar2');
        var t = [].concat.apply([], grupos.map(function (g) { return g.filas; })).filter(function (x) { return x.clave === S.sel; })[0];
        return marco(l, t ? fichaTarifa(t) : '');
      }
      function fichaTarifa(t) {
        var arbitros = t.concepto === 'Árbitro partido' ? M.personas.filter(function (p) { return si(p.ES_ARBITRO) && si(p.ACTIVO); }) : [];
        var quien = t.tramos.map(function (x) {
          var ns = arbitros.filter(function (p) { return num(p.NIVEL) === x.nivel; }).map(function (p) { return p.NOMBRE; });
          return ns.length ? 'Nivel ' + x.nivel + ': ' + ns.join(', ').replace(/, ([^,]*)$/, ' y $1') + '.' : '';
        }).filter(String).join(' ');
        var historia = t.filas.slice().sort(function (a, b) { return String(b.FECHA_DESDE).localeCompare(String(a.FECHA_DESDE)); })
          .filter(function (x, i, l) { return l.findIndex(function (y) { return y.FECHA_DESDE === x.FECHA_DESDE; }) === i; });
        return '<div class="aj5-fcab"><div><h2>' + texto(t.nombre) + '</h2><span class="aj5-suave">Temporada ' + texto(M.temp.NOMBRE) + (t.desde ? ', desde el ' + fecha(t.desde, true) : '') + '</span></div></div>' +
          (t.sinIva ? '<div class="aj5-toca"><span><b>Falta el IVA</b>Hasta que se diga, no se usa para cobrar ni para pagar.</span><button type="button" class="u-btn" data-tarifa-precio>Decir el IVA</button></div>' : '') +
          ap(t.tramos.length > 1 ? 'Niveles' : 'Precio', t.concepto === 'Árbitro partido' ? 'por partidos pitados' : '', '<table class="aj5-mini">' + t.tramos.map(function (x) {
            return '<tr><td>' + (t.tramos.length > 1 ? '<b>Nivel ' + x.nivel + '</b> ' + texto(tramo(x)) : texto(tramo(x) || 'Precio')) + '</td><td class="num">' + euros(x.precio) +
              ' <small>' + (x.iva ? '+ ' + texto(x.iva) + ' IVA' : 'sin IVA') + '</small></td></tr>';
          }).join('') + '</table>') +
          (quien ? '<div class="aj5-toca aj5-toca-ok"><span><b>Quién está en cada nivel</b>' + texto(quien) + '</span></div>' : '') +
          (historia.length > 1 ? ap('Antes', '', historia.slice(1).map(function (x) { return fila('Desde el ' + fecha(x.FECHA_DESDE, true), euros(x.PRECIO)); }).join('')) : '') +
          '<div class="n-botones aj5-pie"><button type="button" class="u-btn" data-tarifa-precio>Cambiar ' + (t.tramos.length > 1 ? 'los precios' : 'el precio') + ' desde una fecha</button>' +
          '<button type="button" class="u-btn u-btn-texto" data-tarifa-quitar>Quitar la tarifa</button></div>';
      }

      /* ---------- ventanas ---------- */

      function ventana(html, alAbrir) {
        vent.innerHTML = html; vent.onclick = vent.onsubmit = null;
        velo.classList.add('abierto');
        if (alAbrir) alAbrir();
        var b = vent.querySelector('h2'); if (b) { b.setAttribute('tabindex', '-1'); b.focus(); }
      }
      function cerrar() { velo.classList.remove('abierto'); vent.innerHTML = ''; }
      function campo(et, html, ayuda) { return '<label class="u-campo"><span class="u-etiqueta">' + et + '</span>' + html + (ayuda ? '<small class="aj5-ayuda">' + ayuda + '</small>' : '') + '</label>'; }
      function inp(id, v, tipo, extra) { return '<input id="' + id + '" type="' + (tipo || 'text') + '" value="' + texto(v == null ? '' : v) + '"' + (extra || '') + '>'; }
      function sel(id, ops, v, vac) { return '<select id="' + id + '">' + opciones(ops, v, vac) + '</select>'; }
      function val(id) { var e = vent.querySelector('#' + id); return !e ? '' : e.type === 'checkbox' ? e.checked : String(e.value).trim(); }
      function verError(t) { var e = vent.querySelector('.u-error'); e.textContent = t || ''; e.hidden = !t; }
      function pie(boton) { return '<p class="u-error" role="alert" hidden></p><div class="n-botones"><button type="submit" class="u-btn u-btn-accion">' + texto(boton) + '</button><button type="button" class="u-btn" data-cerrar>Cancelar</button></div>'; }
      /** T1009 · Borrar, quitar o dar de baja, en la ventana común del núcleo (UN.confirmar): «Cancelar» a la izquierda y la
       *  acción en el color de error. guardar(f) recibe esa ventana, para leer sus campos. */
      function confirmar(titulo, sub, cuerpoHtml, boton, guardar) {
        UN.confirmar({ titulo: titulo, texto: sub, accion: boton, cuerpo: cuerpoHtml ? '<div class="aj5-form">' + cuerpoHtml + '</div>' : '', hacer: guardar,
          hecho: function (msg) { cerrar(); if (msg) ctx.aviso(msg); pintar(); } });
      }
      function formulario(titulo, sub, cuerpoHtml, boton, guardar) {
        ventana('<form novalidate><h2 id="aj-vt">' + texto(titulo) + '</h2>' + (sub ? '<p class="u-nota">' + texto(sub) + '</p>' : '') + '<div class="aj5-form">' + cuerpoHtml + '</div>' + pie(boton) + '</form>', function () {
          var f = vent.querySelector('form');
          f.onsubmit = function (e) {
            e.preventDefault();
            var b = f.querySelector('[type=submit]'), mal = f.querySelector('.aj5-mal'); b.disabled = true; verError(''); if (mal) mal.remove();
            Promise.resolve().then(guardar).then(function (msg) { cerrar(); if (msg) ctx.aviso(msg); pintar(); }, function (err) { b.disabled = false; if (!err || !err.dicho) verError(limpio(err)); });
          };
        });
      }
      function elegirChips(id, ops, sel1) {
        return '<div class="aj5-chips" role="group">' + ops.map(function (o) {
          return '<label><input type="checkbox" id="' + id + '-' + o[0] + '"' + (sel1.indexOf(o[0]) >= 0 ? ' checked' : '') + '><span>' + texto(o[1]) + '</span></label>';
        }).join('') + '</div>';
      }
      function enlace() { return location.origin + location.pathname; }

      function formPersona(p) {
        var s = p && M.staff[p.ID];
        var hace1 = p ? [si(p.ES_ARBITRO) && 'arbitra', si(p.ES_GESTOR) && 'gestiona', si(p.ES_SOCIO) && 'socio'].filter(Boolean) : [];
        formulario(p ? 'Editar a ' + p.NOMBRE : 'Persona nueva', p ? '' : 'Lo que haga le da su acceso.',
          campo('Nombre y apellidos', inp('f-nombre', p ? p.NOMBRE_COMPLETO : '', 'text', ' autocomplete="off"')) +
          (!p || s ? campo('Cómo le llamáis', inp('f-apodo', p ? p.NOMBRE : ''), 'Así sale en Ligas y en su caja.') : '') +
          campo('Correo para entrar', inp('f-correo', p ? p.CORREO : '', 'email', ' autocomplete="off"'), p ? '' : 'El de su Google. Le llega la invitación al guardar.') +
          (!p || s ? campo('Teléfono', inp('f-tel', p ? p.TELEFONO : '', 'tel')) : '') +
          '<div class="u-campo"><span class="u-etiqueta">Qué hace</span>' + elegirChips('f-hace', [['arbitra', 'Arbitra'], ['gestiona', 'Gestiona ligas'], ['socio', 'Socio']], hace1) + '</div>' +
          '<label class="aj5-check" id="f-dinero-l"><input type="checkbox" id="f-dinero"' + (p && si(p.GUARDA_DINERO) ? ' checked' : '') + '><span>Guarda dinero de Konamigas (tendrá su caja)</span></label>' +
          (p && s ? campo('Talla', sel('f-talla', TALLAS, p.TALLA, '—')) +
            '<div class="aj5-dos">' + campo('Documento', sel('f-tdoc', ['DNI', 'NIE', 'Pasaporte', 'Otro'], s.TIPO_DOCUMENTO, '—')) + campo('Número', inp('f-ndoc', s.NUM_DOCUMENTO)) + '</div>' +
            campo('Fecha de nacimiento', inp('f-nac', s.FECHA_NACIMIENTO, 'date')) : ''),
          p ? 'Guardar la persona' : 'Dar de alta e invitar', function () {
            var d = { nombre: val('f-nombre'), correo: val('f-correo'), arbitra: val('f-hace-arbitra'), gestiona: val('f-hace-gestiona'), socio: val('f-hace-socio'), guarda_dinero: val('f-dinero') };
            if (vent.querySelector('#f-apodo')) d.apodo = val('f-apodo');
            if (vent.querySelector('#f-tel')) d.telefono = val('f-tel');
            if (vent.querySelector('#f-talla')) { d.talla = val('f-talla'); d.tipo_documento = val('f-tdoc'); d.num_documento = val('f-ndoc'); d.fecha_nacimiento = val('f-nac'); }
            if (!d.nombre) throw new Error('Escribe su nombre y apellidos.');
            if (!d.correo) throw new Error('Hace falta el correo con el que entrará (el de su Google).');
            if (!d.arbitra && !d.gestiona && !d.socio) throw new Error('Di qué hace: arbitra, gestiona ligas o es socio.');
            return llamar('ajustes_persona', { staff: p ? p.ID : null, datos: d, enlace: enlace() }).then(function (r) {
              if (r && r.id) S.sel = r.id;
              return r && r.invitado ? 'Le hemos mandado la invitación a ' + d.correo : 'Guardado';
            }, function (err) {
              // T1125 · El correo ya es de otra ficha: de quién, con el camino a ella.
              var otra = /ya es de /.test(String(err && err.message)) && deQuienEs(M.personas, d.correo, p && p.ID);
              if (otra) { verCorreoDe(p, otra, d); err.dicho = true; }
              throw err;
            });
          });
        var dinero = function () { var st = val('f-hace-arbitra') || val('f-hace-gestiona'); vent.querySelector('#f-dinero-l').hidden = !st; };
        vent.onchange = dinero; dinero();
      }
      function formBaja(p) {
        var s = M.staff[p.ID];
        if (s && num(p.SALDO) > 0) {
          ventana('<h2 id="aj-vt">No se puede dar de baja todavía</h2><p>Tiene ' + euros(p.SALDO) + ' en su caja. Cuando los entregue (Economía, su caja, Entregar), se le podrá dar de baja.</p>' +
            '<div class="n-botones"><button type="button" class="u-btn" data-cerrar>Entendido</button></div>');
          return;
        }
        confirmar(s ? '¿Dar de baja a ' + p.NOMBRE + '?' : '¿Quitarle el papel de socio a ' + p.NOMBRE + '?', s ? 'Desde ese día deja de entrar y de salir para elegir en Ligas. Lo que hizo se queda.' : 'Deja de entrar en la plataforma.',
          s ? campo('Desde', inp('f-desde', hoy(), 'date', ' max="' + hoy() + '"'), 'Hoy o un día que ya pasó.') : '', s ? 'Dar de baja' : 'Quitarle el papel', function (f) {
            var d = f.querySelector('#f-desde');
            return llamar('ajustes_baja', { staff: p.ID, fecha: s ? (d ? d.value : '') : null }).then(function (r) {
              var q = [];
              if (r && r.horarios) q.push(r.horarios === 1 ? '1 horario' : r.horarios + ' horarios');
              if (r && r.ligas) q.push(r.ligas === 1 ? '1 liga' : r.ligas + ' ligas');
              if (r && r.partidos) q.push(r.partidos === 1 ? '1 partido' : r.partidos + ' partidos');
              return q.length ? 'De baja. Tenía ' + q.join(', ').replace(/, ([^,]*)$/, ' y $1') + ': dáselos a otra persona.' : 'De baja';
            });
          });
      }
      /** T0950 · Un socio apunta que ha visto el certificado negativo de delitos sexuales: la fecha, sin copia. */
      function formCertificado(p) {
        formulario('Apuntar que has visto el certificado', 'El certificado negativo de ' + (p.NOMBRE_COMPLETO || p.NOMBRE) + ' del Registro Central de Delincuentes Sexuales. Solo se apunta la fecha y quién lo vio: no guardes ni subas ninguna copia.',
          campo('Fecha del certificado', inp('f-cert', hoy(), 'date', ' max="' + hoy() + '"'), 'La que pone el certificado. Tiene que ser de la temporada ' + texto(p.MENORES_TEMPORADA || '') + ' o de los 3 meses antes de que empiece.'),
          'Apuntar el certificado', function () {
            if (!val('f-cert')) throw new Error('Di la fecha del certificado.');
            return llamar('proteccion_certificado', { persona: p.ID, fecha: val('f-cert') }).then(function (r) {
              return r === 'Al día' ? 'Apuntado: ' + p.NOMBRE + ' está al día' : 'Apuntado. ' + r + '.';
            });
          });
      }
      function formArbitro(huecoId) {
        var x = M.huecos.filter(function (h) { return h.ID === huecoId; })[0], c = x && M.ixCampos[x.ID_CAMPO];
        var arbs = M.personas.filter(function (p) { return si(p.ES_ARBITRO) && si(p.ACTIVO) && M.staff[p.ID]; }).map(function (p) { return [p.ID, p.NOMBRE]; });
        formulario('Cambiar el árbitro', x.DIA_SEMANA + ' a las ' + hora(x.HORA) + ', ' + (c ? c.NOMBRE : ''),
          campo('Nuevo árbitro', sel('f-arb', arbs, '', 'Sin árbitro')) + campo('Desde', inp('f-desde', hoy(), 'date'), 'Pasan al nuevo los partidos por jugar desde ese día. Los de antes se quedan como están.'),
          'Cambiar el árbitro', function () {
            if (!val('f-desde')) throw new Error('Di desde qué día.');
            return llamar('ajustes_arbitro_horario', { hueco: x.ID, arbitro: val('f-arb') || null, desde: val('f-desde') }).then(function (n) {
              T.refrescar(['PARTIDOS'], true).catch(nada);
              return n ? (n === 1 ? 'Cambiado, con 1 partido' : 'Cambiado, con ' + n + ' partidos') : 'Cambiado';
            });
          });
      }
      function formPrecio(ctId) {
        var ct = M.ct.filter(function (x) { return x.ID === ctId; })[0], c = M.ixCampos[ct.ID_CAMPO];
        var actual = precioDia(preciosCampo(ct, M.precios), hoy());
        formulario('Cambiar el precio', (c ? c.NOMBRE : '') + ', temporada ' + M.temp.NOMBRE,
          campo('Precio por hora, sin IVA', inp('f-precio', actual ? actual.precio : '', 'number', ' step="0.01" min="0" inputmode="decimal"')) +
          campo('Desde', inp('f-desde', actual ? sumarDias(hoy(), 1) : M.temp.FECHA_INICIO, 'date', ' min="' + M.temp.FECHA_INICIO + '" max="' + M.temp.FECHA_FIN + '"'),
            actual ? 'Hasta el día antes se queda en ' + euros(actual.precio) + '.' : '') +
          campo('IVA', sel('f-iva', IVAS, actual ? actual.iva : '21%')),
          'Guardar el precio', function () {
            if (isNaN(num(val('f-precio')))) throw new Error('Escribe el precio por hora.');
            return llamar('ajustes_precio_campo', { campo_temporada: ct.ID, precio: num(val('f-precio')), iva: val('f-iva'), desde: val('f-desde') || null }).then(function () { return 'Precio guardado'; });
          });
      }
      function formCerrar(ctId) {
        var ct = M.ct.filter(function (x) { return x.ID === ctId; })[0], c = M.ixCampos[ct.ID_CAMPO];
        formulario('Cerrar ' + (c ? c.NOMBRE : 'el campo') + ' unos días', 'Esos días no sale para jugar.',
          '<div class="aj5-dos">' + campo('Del', inp('f-desde', '', 'date', ' min="' + M.temp.FECHA_INICIO + '" max="' + M.temp.FECHA_FIN + '"')) +
            campo('Al', inp('f-hasta', '', 'date', ' min="' + M.temp.FECHA_INICIO + '" max="' + M.temp.FECHA_FIN + '"')) + '</div>' + campo('Por qué', inp('f-motivo', '', 'text', ' placeholder="Obras"')),
          'Cerrar esos días', function () {
            if (!val('f-desde') || !val('f-hasta')) throw new Error('Di del día al día.');
            return llamar('ajustes_cerrar_campo', { campo_temporada: ct.ID, desde: val('f-desde'), hasta: val('f-hasta'), motivo: val('f-motivo') }).then(function (n) {
              // T0328 · Los partidos de esos días salen en el campo, cada uno con su enlace a Ligas.
              CERR.temp = null; CERR.lista = [];
              return n ? 'Cerrado. Ya había ' + (n === 1 ? '1 partido' : n + ' partidos') + ' esos días: los tienes en el campo para moverlos.' : 'Cerrado';
            });
          });
      }
      function formEstado(ctId) {
        var ct = M.ct.filter(function (x) { return x.ID === ctId; })[0];
        formulario('Estado en ' + M.temp.NOMBRE, '', campo('Estado', sel('f-estado', ['Candidato', 'Negociando', 'Contratado', 'Descartado'], ct.ESTADO === 'Descartado' ? 'Contratado' : ct.ESTADO)) +
          campo('Condiciones', inp('f-cond', ct.CONDICIONES)), 'Guardar el estado', function () {
            return T.actualizar('CAMPOS_TEMPORADA', ct.ID, { ESTADO: val('f-estado'), CONDICIONES: val('f-cond') }).then(function () { return 'Guardado'; });
          });
      }
      function formUsar(campoId) {
        var c = M.ixCampos[campoId];
        formulario('Usar ' + c.NOMBRE + ' en ' + M.temp.NOMBRE, '', campo('Estado', sel('f-estado', ['Candidato', 'Negociando', 'Contratado'], 'Contratado')) +
          '<div class="aj5-dos">' + campo('Precio por hora, sin IVA', inp('f-precio', '', 'number', ' step="0.01" min="0" inputmode="decimal"')) + campo('IVA', sel('f-iva', IVAS, '21%')) + '</div>' +
          '<div class="aj5-dos">' + campo('Días', sel('f-dia1', DIAS, 'Lunes')) + campo('a', sel('f-dia2', DIAS, 'Jueves')) + '</div>' +
          '<div class="aj5-dos">' + campo('De', inp('f-hd', '20:00', 'time')) + campo('A', inp('f-hh', '23:30', 'time')) + '</div>', 'Usar el campo', function () {
            var precio = num(val('f-precio'));
            return T.crear('CAMPOS_TEMPORADA', { ID_TEMPORADA: S.temp, ID_CAMPO: c.ID, ESTADO: val('f-estado'), PRECIO_HORA: isNaN(precio) ? '' : precio, TIPO_IVA: isNaN(precio) ? '' : val('f-iva') })
              .then(function (r) {
                var ct = (r && (r.fila || r)) || {};
                var id = ct.ID || (T.filas('CAMPOS_TEMPORADA').filter(function (x) { return x.ID_CAMPO === c.ID && x.ID_TEMPORADA === S.temp; })[0] || {}).ID;
                var a = DIAS.indexOf(val('f-dia1')), b = DIAS.indexOf(val('f-dia2'));
                var ps = [];
                for (var i = a; i <= (b < a ? a : b); i++) ps.push(T.crear('DISPONIBILIDAD_CAMPOS', { ID_CAMPO_TEMPORADA: id, DIA_SEMANA: DIAS[i], HORA_DESDE: val('f-hd'), HORA_HASTA: val('f-hh') }));
                return Promise.all(ps);
              }).then(function () { return 'Guardado'; });
          });
      }
      function formInstalacion(i) {
        formulario(i ? 'Editar ' + i.NOMBRE : 'Instalación nueva', '',
          campo('Nombre', inp('f-nombre', i && i.NOMBRE)) + '<div class="aj5-dos">' + campo('Sigla', inp('f-corto', i && i.NOMBRE_CORTO, 'text', ' maxlength="6"'), 'La de los nombres de las ligas.') +
            campo('Quién la gestiona', inp('f-entidad', i && i.ENTIDAD)) + '</div>' + campo('Dirección', inp('f-dir', i && i.DIRECCION)) + campo('Enlace de Google Maps', inp('f-mapa', i && i.UBICACION_URL, 'url')) +
            '<div class="aj5-dos">' + campo('Persona de contacto', inp('f-cnom', i && i.CONTACTO_NOMBRE)) + campo('Teléfono', inp('f-ctel', i && i.CONTACTO_TELEFONO, 'tel')) + '</div>' +
            campo('Correo', inp('f-cmail', i && i.CONTACTO_EMAIL, 'email')) + campo('Material', inp('f-mat', i && i.MATERIAL)),
          i ? 'Guardar la instalación' : 'Añadir la instalación', function () {
            var v = { NOMBRE: val('f-nombre'), NOMBRE_CORTO: val('f-corto'), ENTIDAD: val('f-entidad'), DIRECCION: val('f-dir'), UBICACION_URL: val('f-mapa'),
              CONTACTO_NOMBRE: val('f-cnom'), CONTACTO_TELEFONO: val('f-ctel'), CONTACTO_EMAIL: val('f-cmail'), MATERIAL: val('f-mat') };
            if (!v.NOMBRE) throw new Error('Escribe su nombre.');
            if (!v.DIRECCION) throw new Error('Escribe su dirección.');
            return (i ? T.actualizar('INSTALACIONES', i.ID, v) : T.crear('INSTALACIONES', v).then(function (r) {
              var f = (r && (r.fila || r)) || {}; S.sel = f.ID || (T.filas('INSTALACIONES').filter(function (x) { return x.NOMBRE === v.NOMBRE; })[0] || {}).ID || ''; return r;
            })).then(function () { return 'Guardado'; });
          });
      }
      function formCampo(insId) {
        formulario('Campo nuevo', (M.ins.filter(function (x) { return x.ID === insId; })[0] || {}).NOMBRE,
          '<div class="aj5-dos">' + campo('Nombre', inp('f-nombre', '', 'text', ' placeholder="Campo 3"')) + campo('Abreviatura', inp('f-abr', '', 'text', ' maxlength="6"'), 'Para los calendarios.') + '</div>' +
          '<div class="aj5-dos">' + campo('Tamaño', sel('f-tipo', ['F7', 'F11', 'Sala'], 'F7')) +
            campo('Superficie', sel('f-sup', ['Césped artificial', 'Césped natural', 'Cemento', 'Parquet', 'Tierra', 'Otro'], 'Césped artificial')) + '</div>',
          'Añadir el campo', function () {
            if (!val('f-nombre') || !val('f-abr')) throw new Error('Escribe su nombre y su abreviatura.');
            return T.crear('CAMPOS', { ID_INSTALACION: insId, NOMBRE: val('f-nombre'), ABREVIACION: val('f-abr'), TIPO: val('f-tipo'), SUPERFICIE: val('f-sup') }).then(function () { return 'Campo añadido'; });
          });
      }
      /** Borrar: antes se mira dónde se usa (la base tampoco dejaría) y se dice. */
      function borrar(tabla, id, nombre, alBorrar) {
        ctx.llamar('ajustes_usos', [{ tabla: tabla, id: id }]).then(function (usos) {
          usos = usos || [];
          if (usos.length) {
            ventana('<h2 id="aj-vt">No se puede borrar ' + texto(nombre) + '</h2><p>Lo usan ' + texto(usos.map(function (u) { return u.filas + ' ' + u.nombre; }).join(', ').replace(/, ([^,]*)$/, ' y $1')) + '.</p>' +
              (tabla === 'CAMPOS' ? '<p class="u-nota">Para que no salga más, márcalo Descartado en la temporada: los partidos jugados no cambian.</p>' : '') +
              '<div class="n-botones"><button type="button" class="u-btn" data-cerrar>Entendido</button></div>');
            return;
          }
          confirmar('¿Borrar ' + nombre + '?', 'No se usa en ningún sitio.', '', 'Borrar ' + ({ CAMPOS: 'el campo', INSTALACIONES: 'la instalación', CATEGORIAS: 'la categoría' }[tabla] || nombre), function () { return T.borrar(tabla, id).then(function () { if (alBorrar) alBorrar(); return 'Borrado'; }); });
        }, function (e) { ctx.aviso(limpio(e)); });
      }
      function tarifaSel() { return [].concat.apply([], tarifasDe(M.tarifas, S.temp, M.comps, hoy()).map(function (g) { return g.filas; })).filter(function (x) { return x.clave === S.sel; })[0]; }
      function formTarifaPrecio(t) {
        var nivel = t.tramos.length > 1;
        formulario(nivel ? 'Cambiar los precios' : 'Cambiar el precio', t.nombre + ', temporada ' + M.temp.NOMBRE,
          t.tramos.map(function (x) { return campo(nivel ? 'Nivel ' + x.nivel + ' (' + tramo(x) + ')' : 'Precio sin IVA', inp('f-p-' + x.nivel, x.precio, 'number', ' step="0.01" min="0" inputmode="decimal"')); }).join('') +
          campo('IVA', sel('f-iva', IVAS, t.tramos[0] && t.tramos[0].iva, '—')) +
          campo('Desde', inp('f-desde', t.sinIva ? t.desde : sumarDias(hoy(), 1), 'date'), t.sinIva ? 'Para decir solo el IVA, deja la misma fecha.' : 'Hasta el día antes se queda el precio de ahora.'),
          nivel ? 'Guardar los precios' : 'Guardar el precio', function () {
            var desde = val('f-desde'), iva = val('f-iva');
            if (!desde) throw new Error('Di desde qué día.');
            if (!iva) throw new Error('Di su IVA.');
            // El mismo día que empieza: se cambia esa tarifa; si no, se cierra la de ahora el día antes y se abre otra.
            var ps = t.tramos.map(function (x) {
              var f = T.fila('TARIFAS', x.id), precio = num(val('f-p-' + x.nivel));
              if (isNaN(precio)) return Promise.reject(new Error('Escribe todos los precios.'));
              if (f.FECHA_DESDE === desde) return T.actualizar('TARIFAS', x.id, { PRECIO: precio, TIPO_IVA: iva });
              return T.actualizar('TARIFAS', x.id, { FECHA_HASTA: sumarDias(desde, -1) }).then(function () {
                return T.crear('TARIFAS', { ID_TEMPORADA: f.ID_TEMPORADA, CONCEPTO: f.CONCEPTO, REF_ID: f.REF_ID, UNIDADES_DESDE: f.UNIDADES_DESDE, UNIDADES_HASTA: f.UNIDADES_HASTA,
                  PRECIO: precio, TIPO_IVA: iva, FECHA_DESDE: desde, FECHA_HASTA: '' });
              });
            });
            return Promise.all(ps).then(function () { return 'Guardado'; });
          });
      }
      function formTarifaNueva() {
        var comps = M.comps.filter(function (c) { return c.ID_TEMPORADA === S.temp && !si(c.INCLUIDA); }).map(function (c) { return [c.ID, c.NOMBRE_COMERCIAL || c.NOMBRE]; });
        formulario('Tarifa nueva', 'Temporada ' + M.temp.NOMBRE,
          campo('Qué', sel('f-concepto', CONCEPTOS.map(function (c) { return [c, NOMBRE_CONCEPTO[c]]; }), 'Inscripción equipo')) +
          '<div id="f-comp-l">' + campo('Competición', sel('f-comp', comps, '', comps.length ? undefined : 'No hay ninguna que se pague aparte')) + '</div>' +
          '<div class="aj5-dos">' + campo('Precio sin IVA', inp('f-precio', '', 'number', ' step="0.01" min="0" inputmode="decimal"')) + campo('IVA', sel('f-iva', IVAS, '21%', '—')) + '</div>' +
          '<div class="aj5-dos" id="f-tramo-l">' + campo('Desde el partido', inp('f-ud', '', 'number', ' min="0"')) + campo('Hasta el partido', inp('f-uh', '', 'number', ' min="0"'), 'Vacío: sin tope.') + '</div>' +
          campo('Desde', inp('f-desde', M.temp.FECHA_INICIO, 'date')),
          'Añadir la tarifa', function () {
            var c = val('f-concepto'), precio = num(val('f-precio'));
            if (isNaN(precio)) throw new Error('Escribe el precio.');
            return T.crear('TARIFAS', { ID_TEMPORADA: S.temp, CONCEPTO: c, REF_ID: c === 'Inscripción equipo' ? val('f-comp') : '', PRECIO: precio, TIPO_IVA: val('f-iva'),
              UNIDADES_DESDE: val('f-ud') === '' ? '' : num(val('f-ud')), UNIDADES_HASTA: val('f-uh') === '' ? '' : num(val('f-uh')), FECHA_DESDE: val('f-desde') })
              .then(function () { S.sel = c + '|' + (c === 'Inscripción equipo' ? val('f-comp') : ''); return 'Tarifa añadida'; });
          });
        var ver = function () { var c = val('f-concepto'); vent.querySelector('#f-comp-l').hidden = c !== 'Inscripción equipo'; vent.querySelector('#f-tramo-l').hidden = c === 'Inscripción equipo'; };
        vent.onchange = ver; ver();
      }

      /* ---------- eventos ---------- */

      el.addEventListener('click', function (e) {
        var t = e.target;
        var tab = t.closest('[data-tab]');
        if (tab) { S.tab = tab.getAttribute('data-tab'); S.sel = ''; guardarLocal('tab', S.tab); pintar(); return; }
        if (t.closest('#aj-mas')) {
          if (S.tab === 'personas') formPersona(null); else if (S.tab === 'instalaciones') formInstalacion(null); else if (S.tab === 'tareas') formEpica(null); else if (S.din === 'categorias') formCategoria(null); else formTarifaNueva();
          return;
        }
        if (t.closest('[data-cerrar]') && velo.contains(t)) { cerrar(); return; }
        if (t === velo) { cerrar(); return; }
        if (velo.contains(t)) return;
        var f = t.closest('[data-sel]');
        if (f) { S.sel = f.getAttribute('data-sel'); pintar(); var a = cuerpo.querySelector('.aj5-ficha'); if (a && window.innerWidth < 900 && !(ctx.disenoNuevo && window.innerWidth < 700)) window.scrollTo(0, 0); return; }
        if (t.closest('[data-volver]')) { S.sel = ''; pintar(); return; }
        // T0863: «Ver lo que ve» lo abre el marco (a[data-sx]); antes, esta dirección guarda la ficha para volver a ella.
        var vc = t.closest('[data-aj-como]');
        if (vc) { history.replaceState(history.state, '', '?s=ajustes&pestana=personas&persona=' + encodeURIComponent(vc.getAttribute('data-aj-como'))); return; }
        var p = M.personas.filter(function (x) { return x.ID === S.sel; })[0];
        if (t.closest('[data-editar]') && p) { formPersona(p); return; }
        if (t.closest('[data-baja]') && p) { formBaja(p); return; }
        if (t.closest('[data-unir]') && p && deId(p.OTRA_FICHA)) { unir(p, deId(p.OTRA_FICHA)); return; }
        var vf = t.closest('[data-ver-ficha]'); if (vf) { verFicha(vf.getAttribute('data-ver-ficha')); return; }
        if (t.closest('[data-certificado]') && p) { formCertificado(p); return; }
        if (t.closest('[data-alta]') && p) { llamar('ajustes_persona', { staff: p.ID, datos: { activo: true }, enlace: enlace() }).then(function () { ctx.aviso('De alta otra vez'); pintar(); }, function (er) { ctx.aviso(limpio(er)); }); return; }
        if (t.closest('[data-copiar]')) {
          var u = enlace();
          (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { ctx.aviso('Enlace copiado: mándaselo por WhatsApp'); }, function () { ctx.aviso(u); });
          return;
        }
        var b;
        if ((b = t.closest('[data-arbitro]'))) { formArbitro(b.getAttribute('data-arbitro')); return; }
        if ((b = t.closest('[data-precio]'))) { formPrecio(b.getAttribute('data-precio')); return; }
        if ((b = t.closest('[data-cierre]'))) { formCerrar(b.getAttribute('data-cierre')); return; }
        if ((b = t.closest('[data-estado]'))) { formEstado(b.getAttribute('data-estado')); return; }
        if ((b = t.closest('[data-usar]'))) { formUsar(b.getAttribute('data-usar')); return; }
        if ((b = t.closest('[data-epica]'))) { formEpica(M.epicas.filter(function (x) { return x.ID === b.getAttribute('data-epica'); })[0]); return; }
        if ((b = t.closest('[data-borrar-epica]'))) {
          var ep = M.epicas.filter(function (x) { return x.ID === b.getAttribute('data-borrar-epica'); })[0], nt = M.tareas.filter(function (x) { return x.EPICA === ep.EPICA; }).length;
          if (nt) { ventana('<h2 id="aj-vt">No se puede borrar ' + texto(ep.EPICA) + '</h2><p>Tiene ' + (nt === 1 ? '1 tarea' : nt + ' tareas') + ' (también las cerradas). Pásalas a otra épica desde Tareas, o cámbiale el nombre.</p><div class="n-botones"><button type="button" class="u-btn" data-cerrar>Entendido</button></div>'); return; }
          confirmar('¿Borrar ' + ep.EPICA + '?', 'No tiene ninguna tarea.', '', 'Borrar la épica', function () { return T.borrar('EPICAS_EQUIPO', ep.ID).then(function () { S.sel = ''; return 'Borrada'; }); });
          return;
        }
        if ((b = t.closest('[data-ins]'))) { formInstalacion(M.ins.filter(function (x) { return x.ID === b.getAttribute('data-ins'); })[0]); return; }
        if ((b = t.closest('[data-campo-nuevo]'))) { formCampo(b.getAttribute('data-campo-nuevo')); return; }
        if ((b = t.closest('[data-borrar-campo]'))) { var c = M.ixCampos[b.getAttribute('data-borrar-campo')]; borrar('CAMPOS', c.ID, c.NOMBRE); return; }
        if ((b = t.closest('[data-borrar-ins]'))) { var i = M.ins.filter(function (x) { return x.ID === b.getAttribute('data-borrar-ins'); })[0]; borrar('INSTALACIONES', i.ID, i.NOMBRE, function () { S.sel = ''; }); return; }
        if (S.tab === 'dinero' && S.din === 'categorias') {
          var ca = M.cats.filter(function (x) { return x.ID === S.sel; })[0];
          if (t.closest('[data-cat-cambiar]') && ca) { formCategoria(ca); return; }
          if (t.closest('[data-cat-quitar]') && ca) { borrar('CATEGORIAS', ca.ID, ca.NOMBRE, function () { S.sel = ''; }); return; }
        }
        var tf = S.tab === 'dinero' && S.din === 'tarifas' && tarifaSel();
        if (t.closest('[data-tarifa-precio]') && tf) { formTarifaPrecio(tf); return; }
        if (t.closest('[data-tarifa-quitar]') && tf) {
          var ultimas = tf.tramos.map(function (x) { return x.id; });
          confirmar('¿Quitar ' + tf.nombre + '?', 'Se quita la de ahora; los cobros y pagos ya hechos no cambian.', '', 'Quitar la tarifa', function () {
            return Promise.all(ultimas.map(function (id) { return T.borrar('TARIFAS', id); })).then(function () { S.sel = ''; return 'Quitada'; });
          });
        }
      });
      el.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.matches && e.target.matches('tr[data-sel]')) e.target.click(); if (e.key === 'Escape' && velo.classList.contains('abierto')) cerrar(); });
      el.addEventListener('input', function (e) { if (e.target.id === 'aj-busca') { S.busca = e.target.value; var pos = e.target.selectionStart; pintar(); var b = $('aj-busca'); if (b) { b.focus(); try { b.setSelectionRange(pos, pos); } catch (x) {} } } });
      el.addEventListener('change', function (e) {
        if (e.target.id === 'aj-temp') { S.temp = e.target.value; S.sel = ''; pintar(); }
        if (e.target.name === 'aj-din') { S.din = e.target.value; S.sel = ''; S.busca = ''; guardarLocal('din', S.din); pintar(); }
      });

      ctx.alCambiar(function (t) { if (TABLAS.indexOf(t) >= 0 && !velo.classList.contains('abierto')) pintar(); });
      T.leer(TABLAS).then(pintar, function (e) { cuerpo.innerHTML = vacio('No se han podido traer los ajustes', limpio(e)); });
    }
  });
})();
