/*
 * Temporada · plataforma de Konamigas sobre Supabase (T0815, K6) · clientes/konamigas/modulos/temporada de utilo-apps
 *
 * Los pasos de «Preparar» la temporada, solo para las socias y los socios, con la maqueta aprobada por Javi el 04/12/2026
 * (https://claude.ai/artifact/88mbM9qLEHn7fq6FBjtEuk; los pasos, de la de T0813). Lo que se hace después (inscribir,
 * repartir, avisar, colores, calendario…) llega con T0818.
 * T1212 · Ordenada por fases (maqueta aprobada por Javi el 01/01/2027, https://claude.ai/artifact/YRmX2mBEpZw5WQnkWoqfdv):
 * - Arriba, una vez para toda la temporada: Fechas y festivos, y Campos contratados (en Ajustes, con la temporada elegida).
 * - Cada competición, una línea: sus fases (Preparar, Inscribir, Jugar y Cerrar), en cuál está y «Toca ahora», el primer
 *   paso sin hacer que ya se puede hacer. Primero las que piden algo. Al tocarla, todos sus pasos (fases).
 * - Precio: el de inscripción, su IVA, la señal y el pago final, en una ventana de la competición (formPrecio). En Ajustes
 *   solo quedan las tarifas de árbitros, gestores y camisetas.
 * - Fechas: cuándo empieza y acaba, y los días sin partidos (festivos y descansos, juntos si son seguidos), con los traídos
 *   que cambian cada año marcados «Revisar» (caso 4).
 * - Ligas: la competición (cómo se juega, si se paga aparte o va incluida, caso 2) y sus ligas, cada una con su día, nivel,
 *   gestor y horarios (día, hora, campo y árbitro). Dos horarios en el mismo campo a la vez no los deja la base.
 * - Temporada nueva: «Traer la temporada anterior» (caso 1: competiciones con su forma de jugar y sus días de
 *   la Kopa (T1032), ligas con horarios, campos con su último precio,
 *   festivos y tarifas, con sus fechas un año después; se puede deshacer) o empezar de cero.
 * - T0875 · El último paso, «Premios»: lo que falta de los premios de la competición (rojo si acabó), a Ligas › Premios.
 * - T1249 · «Equipos inscritos» abre las inscripciones de la competición: plazas por noche, lo que falta por cobrar y cada equipo por
 *   lo que le falta, con los que aún no han confirmado su correo (temporada_inscripciones). Cobrar y recordar, en las ventanas de Equipos.
 * - T0909 · En una incluida (sin cobro), el paso «Equipos inscritos» trae los equipos de su origen («Traer los equipos de …»,
 *   temporada_traer_equipos): con el criterio «Todos», confirmados, con sus jugadoras y sin cobro; repetirlo no duplica.
 * Los cálculos (CALC) se prueban en node (herramientas/probar-configuracion.js). Estilos: los de Konamigas de estilos/base.css (.aj5-*).
 */
(function () {
  'use strict';

  var TABLAS = ['TEMPORADAS', 'COMPETICIONES', 'COMPETICIONES_ORIGEN', 'FORMATOS', 'LIGAS', 'HUECOS', 'INSTALACIONES', 'CAMPOS', 'CAMPOS_TEMPORADA',
    'CAMPOS_PRECIOS', 'DISPONIBILIDAD_CAMPOS', 'CALENDARIO', 'TARIFAS', 'STAFF',
    // T0818 · lo de después de preparar
    'INSCRIPCIONES_EQUIPOS', 'PARTIDOS', 'TEMPORADA_NIVELES', 'TEMPORADA_CALENDARIOS_ANTERIORES', 'CONTACTOS_CAPITANAS', 'MODELOS_COMPETICION', 'CATALOGO',
    'COLORES', 'DISPONIBILIDAD_STAFF', 'STAFF_AUSENCIAS',
    // T0820 · la Kopa
    'DIAS_COMPETICION',
    // T0875 · el paso Cierre: los premios de cada competición (solo los socios leen la vista)
    'PREMIOS_DETALLE',
    // T0900 · Repartir avisa de la jugadora que queda en dos equipos de la misma liga (el aviso de Equipos)
    'EQUIPOS_AVISOS',
    // T1198 · cuántas esperan a que abra una liga y de qué competición se las puede avisar (nunca sus correos)
    'TEMPORADA_ESPERAN', 'TEMPORADA_AVISOS'];
  var CAMBIA = {
    ajustes_temporada_nueva: ['TEMPORADAS'],
    ajustes_traer_temporada: ['TEMPORADAS', 'COMPETICIONES', 'COMPETICIONES_ORIGEN', 'LIGAS', 'HUECOS', 'CAMPOS_TEMPORADA', 'CAMPOS_PRECIOS', 'CALENDARIO', 'TARIFAS', 'DIAS_COMPETICION'],
    ajustes_temporada_quitar: ['TEMPORADAS', 'COMPETICIONES', 'COMPETICIONES_ORIGEN', 'LIGAS', 'HUECOS', 'CAMPOS_TEMPORADA', 'CAMPOS_PRECIOS', 'CALENDARIO', 'TARIFAS', 'DIAS_COMPETICION'],
    ajustes_arbitro_horario: ['HUECOS'],
    temporada_horario: ['HUECOS', 'PARTIDOS'], temporada_franja: ['DISPONIBILIDAD_CAMPOS'], temporada_campos_deshacer: ['HUECOS', 'PARTIDOS', 'DISPONIBILIDAD_CAMPOS'], // T0311
    temporada_repartir: ['INSCRIPCIONES_EQUIPOS', 'TEMPORADA_NIVELES', 'EQUIPOS_AVISOS'],
    temporada_calendario: ['PARTIDOS', 'TEMPORADA_CALENDARIOS_ANTERIORES'], ligas_dias_no_pueden_liga: [], // T0832, solo leer
    temporada_calendario_deshacer: ['PARTIDOS', 'TEMPORADA_CALENDARIOS_ANTERIORES'],
    temporada_avisar: ['INSCRIPCIONES_EQUIPOS'],
    temporada_avisar_abierta: ['TEMPORADA_ESPERAN', 'TEMPORADA_AVISOS'], // T1198
    temporada_inscripciones: [], temporada_reenviar_confirmacion: [], // T1249, las trae la pantalla
    temporada_traer_equipos: ['INSCRIPCIONES_EQUIPOS', 'CONTACTOS_CAPITANAS', 'TEMPORADA_NIVELES'], // T0909
    kopa_grupos: ['LIGAS', 'INSCRIPCIONES_EQUIPOS'], kopa_calendario: ['PARTIDOS'], kopa_calendario_quitar: ['PARTIDOS'], kopa_mover_dia: ['PARTIDOS', 'DIAS_COMPETICION'],
    // T0312 · la Supercopa: ver y guardar el borrador no cambian tablas (si ya está publicada, la pantalla las trae)
    supercopa_ver: [], supercopa_guardar: [], supercopa_publicar: ['COMPETICIONES', 'LIGAS', 'INSCRIPCIONES_EQUIPOS', 'PARTIDOS']
  };
  var IVAS = ['21%', '10%', '4%', '0%'];
  var DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
  var TIPOS = ['Liga', 'Copa', 'Supercopa', 'Kopa di Mondo', 'Torneo'];
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

  /* ======================= cálculos (sin pantalla; se prueban en node) ======================= */

  function dos(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + dos(d.getMonth() + 1) + '-' + dos(d.getDate()); }
  function hoy() { return iso(new Date()); }
  function deIso(s) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || '')); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  function sumarDias(s, n) { var d = deIso(s); if (!d) return ''; d.setDate(d.getDate() + n); return iso(d); }
  function fecha(s, corta) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || '')); return m ? m[3] + '/' + m[2] + (corta ? '' : '/' + m[1]) : String(s || ''); }
  function diaSemana(s) { var d = deIso(s); return d ? DIAS[(d.getDay() + 6) % 7] : ''; }
  function num(v) { return typeof v === 'number' ? v : String(v == null ? '' : v).trim() === '' ? NaN : Number(String(v).replace(',', '.')); }
  function euros(n) { n = Math.round(num(n) * 100) / 100 + 0; if (isNaN(n)) return ''; var p = Math.abs(n).toFixed(n % 1 ? 2 : 0).split('.'); return (n < 0 ? '−' : '') + p[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (p[1] ? ',' + p[1] : '') + ' €'; } // T1005: con el punto de los miles
  function orden(a, b) { return a < b ? -1 : a > b ? 1 : 0; }
  function indice(filas, k) { var o = {}; (filas || []).forEach(function (f) { o[String(f[k || 'ID'])] = f; }); return o; }
  function si(v) { return v === true || v === 'true'; }
  function hora(h) { return String(h || '').slice(0, 5); }

  function temporadas(filas) { return (filas || []).slice().sort(function (a, b) { return orden(String(b.FECHA_INICIO), String(a.FECHA_INICIO)); }); }
  function temporadaDe(filas, h) {
    var l = temporadas(filas), d = h || hoy();
    return l.filter(function (t) { return t.FECHA_INICIO <= d && d <= t.FECHA_FIN; })[0] || l[0] || null;
  }
  /** «Marzo de 2027», «Del 14/09/2026 al 15/06/2027». */
  function cuando(c) {
    var a = deIso(c.FECHA_INICIO), b = deIso(c.FECHA_FIN);
    if (!a || !b) return '';
    if (a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear()) return MESES[a.getMonth()].replace(/^./, function (x) { return x.toUpperCase(); }) + ' de ' + a.getFullYear();
    return 'Del ' + fecha(c.FECHA_INICIO) + ' al ' + fecha(c.FECHA_FIN);
  }
  /** Un texto con años movidos n años («Liga 2026-2027» → «Liga 2027-2028»), como hace la base al traer la temporada. */
  function moverAnos(t, n) { return String(t || '').replace(/\b(20\d\d)\b/g, function (y) { return String(+y + n); }); }
  /** Un año después, en el mismo día de la semana (52 semanas). */
  function anoDespues(s) { return sumarDias(s, 364); }
  /** T0821 · El pago final en palabras: «14 días antes de empezar (31/08/2027)»; el mismo día, «El día que empieza». Vacío: 14. */
  function pagoFinal(c) {
    var n = num(c && c.DIAS_PAGO_FINAL); if (isNaN(n)) n = 14;
    var d = c && c.FECHA_INICIO ? sumarDias(c.FECHA_INICIO, -n) : '';
    return (n === 0 ? 'El día que empieza' : n + (n === 1 ? ' día' : ' días') + ' antes de empezar') + (d ? ' (' + fecha(d) + ')' : '');
  }

  /** Los días sin partidos de la temporada, juntos los seguidos con el mismo motivo: [{ desde, hasta, motivo, festivo, revisar, fechas }]. */
  function diasSinPartidos(cal, temp) {
    var l = (cal || []).filter(function (c) { return !temp || (c.FECHA >= temp.FECHA_INICIO && c.FECHA <= temp.FECHA_FIN); })
      .sort(function (a, b) { return orden(a.FECHA, b.FECHA); });
    var out = [];
    l.forEach(function (c) {
      var u = out[out.length - 1];
      if (u && u.motivo === c.MOTIVO && sumarDias(u.hasta, 1) === c.FECHA) { u.hasta = c.FECHA; u.fechas.push(c.FECHA); u.revisar = u.revisar || si(c.REVISAR); return; }
      out.push({ desde: c.FECHA, hasta: c.FECHA, motivo: c.MOTIVO, festivo: si(c.FESTIVO), revisar: si(c.REVISAR), fechas: [c.FECHA] });
    });
    return out;
  }
  /** «Del 21/12 al 06/01» o «Lunes 12/10». */
  function rango(d) { return d.desde === d.hasta ? diaSemana(d.desde) + ' ' + fecha(d.desde, true) : 'Del ' + fecha(d.desde, true) + ' al ' + fecha(d.hasta, true); }

  /** Lo que falta para cada paso de preparar de una competición: { ligas, precio }, cada uno { ok, texto, toca, boton }. Lo de toda
   *  la temporada (fechas y campos), en pasosTemporada. T0864: Hoy cuenta los mismos pasos en la base, con las mismas palabras
   *  en «toca» (hoy.pasos, 20270101180000_temporada_por_fases.sql): si cambia uno, allí también. */
  function pasos(c, M) {
    var ligas = M.ligas.filter(function (l) { return l.ID_COMPETICION === c.ID; });
    var sinHorarios = ligas.filter(function (l) { return !M.huecos.some(function (h) { return h.ID_LIGA === l.ID; }); });
    var px = preciosDe(M.tarifas, c, M.hoy || hoy()), p1 = px.actual, sinIva = px.todos.some(function (t) { return !t.TIPO_IVA; });
    var grupo = c.TIPO === 'Kopa di Mondo' || c.TIPO === 'Copa' || c.TIPO === 'Torneo' ? 'grupos' : 'ligas';
    var nombre = grupo === 'grupos' ? (ligas.length === 1 ? 'grupo' : 'grupos') : (ligas.length === 1 ? 'liga' : 'ligas');
    // T0820 · Por grupos (la Kopa): el paso es el formato y los días y campos; los grupos salen del sorteo.
    var kopa = porGrupos(c), diasK = kopa ? (M.diasComp || []).filter(function (d) { return d.ID_COMPETICION === c.ID; }).map(function (d) { return d.FECHA; }).filter(function (x, i, a) { return a.indexOf(x) === i; }) : [];
    var semK = kopa ? diasKopaSemana(M, c.ID) : [], ffK = kopa ? (M.diasComp || []).filter(function (d) { return d.ID_COMPETICION === c.ID && d.FASE === 'Fase final'; }).map(function (d) { return d.FECHA; }).sort()[0] : '';
    var semanasK = Math.max.apply(null, [0].concat(semK.map(function (sd) { return (M.diasComp || []).filter(function (d) { return d.ID_COMPETICION === c.ID && d.FASE !== 'Fase final' && diaSemana(d.FECHA) === sd; }).map(function (d) { return d.FECHA; }).filter(function (x, i, a) { return a.indexOf(x) === i; }).length; })));
    var deDonde = (M.origen || []).filter(function (o) { return o.ID_COMPETICION === c.ID; }).map(function (o) { var x = (M.comps || []).filter(function (y) { return y.ID === o.ID_COMPETICION_ORIGEN; })[0]; return x ? x.NOMBRE_COMERCIAL || x.NOMBRE : ''; }).filter(String);
    return {
      ligas: kopa ? { ok: semK.length > 0 && !!ffK, grupos: true, kopa: true, texto: (semK.length ? enLista(semK).toLowerCase().replace(/^./, function (x) { return x.toUpperCase(); }) + ', ' + pl(semanasK, 'semana', 'semanas') + (ffK ? '; fase final el ' + fecha(ffK, true) : '; falta el día de la fase final') : diasK.length ? 'Solo el día de la fase final' : 'Sin días ni campos'),
          toca: !diasK.length ? 'Poner los días y los campos' : !semK.length ? 'Poner los días de los grupos' : !ffK ? 'Poner el día de la fase final' : '', boton: 'Poner los días' }
        : { ok: ligas.length > 0 && !sinHorarios.length, grupos: grupo === 'grupos',
        texto: !ligas.length ? 'Sin ' + (grupo === 'grupos' ? 'grupos' : 'ligas') : ligas.length + ' ' + nombre + (sinHorarios.length ? ', ' + sinHorarios.length + ' sin horarios' : ligas.length === 1 ? ', con horarios' : ', con sus horarios'),
        toca: !ligas.length ? 'Crear ' + (grupo === 'grupos' ? 'los grupos' : 'las ligas') : sinHorarios.length ? 'Poner horarios a ' + pl(sinHorarios.length, grupo === 'grupos' ? 'grupo' : 'liga', grupo) : '',
        boton: !ligas.length ? 'Crear' + (grupo === 'grupos' ? 'los' : 'las') : 'Poner horarios' },
      // T1212 · El precio se pone aquí (formPrecio): lo que paga cada equipo, con IVA. El IVA de las otras tarifas, en pasosTemporada.
      precio: { ok: si(c.INCLUIDA) || (!!p1 && !sinIva),
        texto: si(c.INCLUIDA) ? 'Incluida' + (deDonde.length ? ' en ' + deDonde.join(' y ') : '') + ', sin cobro'
          : !p1 ? 'Sin precio de inscripción' : sinIva ? euros(p1.PRECIO) + ' sin IVA; falta decir el IVA'
          : euros(conIva(p1.PRECIO, p1.TIPO_IVA)) + ' por equipo' + (num(c.SENAL) > 0 ? ', señal de ' + euros(c.SENAL) : '') + (px.siguiente ? '; desde el ' + fecha(px.siguiente.FECHA_DESDE) + ', ' + euros(conIva(px.siguiente.PRECIO, px.siguiente.TIPO_IVA)) : ''),
        toca: si(c.INCLUIDA) ? '' : !p1 ? 'Poner el precio de inscripción' : sinIva ? 'Decir el IVA de la inscripción' : '', boton: p1 ? 'Decir el IVA' : 'Poner el precio' }
    };
  }
  /* ----- T1212 · el precio de una competición y lo de toda la temporada ----- */

  /** Lo que se paga con su IVA: conIva(420, '21%') → 508.2. Sin IVA dicho, el precio tal cual. */
  function conIva(precio, iva) { return Math.round(num(precio) * (100 + (parseFloat(iva) || 0))) / 100; }
  /** Los precios de inscripción de una competición, del primero al último: { todos, actual (el que vale hoy; si no vale ninguno, el que
   *  viene o el último), siguiente (el que ya está puesto para más adelante) }. */
  function preciosDe(tarifas, c, h) {
    var l = (tarifas || []).filter(function (t) { return t.CONCEPTO === 'Inscripción equipo' && t.REF_ID === c.ID; }).sort(function (a, b) { return orden(String(a.FECHA_DESDE), String(b.FECHA_DESDE)); });
    var vale = l.filter(function (t) { return cubre(t, h); })[0], luego = l.filter(function (t) { return t.FECHA_DESDE > h; });
    return { todos: l, actual: vale || luego[0] || l[l.length - 1] || null, siguiente: vale ? luego[0] || null : luego[1] || null };
  }
  function cubre(t, d) { return !!d && String(t.FECHA_DESDE) <= d && (!t.FECHA_HASTA || t.FECHA_HASTA >= d); }
  /**
   * Lo que hay que escribir en TARIFAS para que la inscripción valga «precio» e «iva» desde un día: [{ que: 'cambiar', id, v } o
   * { que: 'crear', v }]. El mismo día que empieza uno, se cambia en su sitio; si no, el que vale se cierra el día antes y el
   * nuevo acaba donde acababa él (o antes del que ya esté puesto después). Si no cambia nada, [].
   */
  function planPrecio(tarifas, c, precio, iva, desde) {
    var l = preciosDe(tarifas, c, desde).todos, t = l.filter(function (x) { return cubre(x, desde); })[0], sig = l.filter(function (x) { return x.FECHA_DESDE > desde; })[0];
    if (t && num(t.PRECIO) === precio && t.TIPO_IVA === iva) return [];
    if (t && t.FECHA_DESDE === desde) return [{ que: 'cambiar', id: t.ID, v: { PRECIO: precio, TIPO_IVA: iva } }];
    var nueva = { que: 'crear', v: { ID_TEMPORADA: c.ID_TEMPORADA, CONCEPTO: 'Inscripción equipo', REF_ID: c.ID, PRECIO: precio, TIPO_IVA: iva, FECHA_DESDE: desde,
      FECHA_HASTA: t ? t.FECHA_HASTA || '' : sig ? sumarDias(sig.FECHA_DESDE, -1) : '' } };
    return t ? [{ que: 'cambiar', id: t.ID, v: { FECHA_HASTA: sumarDias(desde, -1) }, antes: { FECHA_HASTA: t.FECHA_HASTA || '' } }, nueva] : [nueva];
  }
  /** «Cada equipo paga 508,20 €»: { total, resto, dia, error }. dia: hasta cuándo paga el resto; error, si la señal es más alta. */
  function cuentaPrecio(c, precio, iva, senal, dias) {
    var total = conIva(precio, iva), s = num(senal) || 0, d = num(dias);
    return { total: total, senal: s, resto: Math.round((total - s) * 100) / 100, dia: c.FECHA_INICIO ? sumarDias(c.FECHA_INICIO, -(isNaN(d) ? 14 : d)) : '', error: s > total ? 'La señal es más alta que lo que paga el equipo (' + euros(total) + ').' : '' };
  }
  /** Lo que vale para toda la temporada, una sola vez: [{ k: 'fechas' | 'campos' | 'ivas', ok, nombre, texto }]. Los IVA, solo si falta alguno. */
  function pasosTemporada(M, temp) {
    var rev = (M.cal || []).filter(function (c) { return si(c.REVISAR) && c.FECHA >= temp.FECHA_INICIO && c.FECHA <= temp.FECHA_FIN; }).length, sin = diasSinPartidos(M.cal, temp).reduce(function (t, d) { return t + d.fechas.length; }, 0);
    var nc = M.ct.filter(function (x) { return x.ID_TEMPORADA === temp.ID && x.ESTADO === 'Contratado'; }).length;
    var iva = M.tarifas.some(function (t) { return t.ID_TEMPORADA === temp.ID && t.CONCEPTO !== 'Inscripción equipo' && !t.TIPO_IVA; });
    return [{ k: 'fechas', ok: !rev, nombre: 'Fechas y festivos', texto: rev ? pl(rev, 'día por revisar', 'días por revisar') : sin ? pl(sin, 'día sin partidos', 'días sin partidos') : 'Aún sin festivos ni descansos' },
      { k: 'campos', ok: nc > 0, nombre: 'Campos contratados', texto: nc ? pl(nc, 'campo', 'campos') + ' para toda la temporada' : 'Ningún campo contratado' }]
      .concat(iva ? [{ k: 'ivas', ok: false, nombre: 'Árbitros, gestores y camisetas', texto: 'Falta el IVA de una tarifa' }] : []);
  }

  /** Los horarios de una liga, por día y hora. */
  function horarios(huecos, liga) {
    return (huecos || []).filter(function (h) { return h.ID_LIGA === liga; }).sort(function (a, b) { return DIAS.indexOf(a.DIA_SEMANA) - DIAS.indexOf(b.DIA_SEMANA) || orden(hora(a.HORA), hora(b.HORA)); });
  }
  /** Hasta qué minuto del día vale una franja: pasada la medianoche, del día siguiente; «23:59» es hasta las 24:00 (T0818: un
   *  partido a las 23:15 de 45 minutos cabe en una franja hasta las 23:59). */
  function hastaMin(desde, hastaH) {
    var m = function (x) { var r = /^(\d{1,2}):(\d{2})/.exec(String(x || '')); return r ? +r[1] * 60 + +r[2] : NaN; };
    var x = m(desde), y = m(hastaH);
    if (y % 60 === 59) y += 1;
    return y <= x ? y + 1440 : y;
  }
  /* ----- T0311 · los campos por periodos: qué da cada campo, qué horarios valen y lo que cuestan ----- */

  /** ¿Vale un horario ese día? (sin fechas, toda la competición; como ligas.hueco_vale en la base). */
  function rige(h, dia) { return (!h.FECHA_DESDE || h.FECHA_DESDE <= dia) && (!h.FECHA_HASTA || dia <= h.FECHA_HASTA); }
  /** Los horarios que una liga tiene a la vez: los de hoy o, si no ha empezado, los del primer día (como ligas.horarios_de). */
  function vigentes(M, l) {
    var c = M.ixComp[l.ID_COMPETICION] || {}, d = l.FECHA_INICIO || c.FECHA_INICIO || '', h1 = M.hoy || hoy();
    if (h1 > d) d = h1;
    if (c.FECHA_FIN && d > c.FECHA_FIN) d = c.FECHA_FIN;
    return M.huecos.filter(function (h) { return h.ID_LIGA === l.ID && rige(h, d); });
  }
  /** Las fechas de un horario que no vale toda la liga: «hasta el 09/01», «desde el 10/01», «del 10/01 al 31/03» o ''. */
  function fechasDe(h) {
    return h.FECHA_DESDE && h.FECHA_HASTA ? 'del ' + fecha(h.FECHA_DESDE, true) + ' al ' + fecha(h.FECHA_HASTA, true) : h.FECHA_DESDE ? 'desde el ' + fecha(h.FECHA_DESDE, true) : h.FECHA_HASTA ? 'hasta el ' + fecha(h.FECHA_HASTA, true) : '';
  }
  /** Los días que un campo está cerrado, de la nota que deja «Cerrar unos días»: [[desde, hasta]]. ini: cuando empieza la temporada. */
  function cierresDe(notas, ini) {
    var re = /Cerrado (?:del (\d\d)\/(\d\d) al|el) (\d\d)\/(\d\d)/g, m, out = [], ano = +String(ini || hoy()).slice(0, 4);
    while ((m = re.exec(String(notas || '')))) {
      var a = ano + '-' + (m[2] || m[4]) + '-' + (m[1] || m[3]);
      if (a < ini) a = (ano + 1) + a.slice(4);
      var b = a.slice(0, 4) + '-' + m[4] + '-' + m[3];
      if (b < a) b = (+a.slice(0, 4) + 1) + b.slice(4);
      out.push([a, b]);
    }
    return out;
  }
  /**
   * Lo que da cada campo de una temporada: [{ ct, campo, dia, a, b (minutos), d, f (fechas), ids }]. Cerrarlo unos días no lo
   * parte: los trozos de un cierre (su nota, o un salto de una semana como mucho) cuentan como uno, con los ID de todos.
   */
  function franjas(M, temp) {
    var t = M.temp && M.temp.ID === temp ? M.temp : (M.temps || []).filter(function (x) { return x.ID === temp; })[0] || {}, campos = {}, grupos = {}, out = [];
    var ini = t.FECHA_INICIO || '0000-00-00', fin = t.FECHA_FIN || '9999-12-31';
    M.ct.forEach(function (x) { if (x.ID_TEMPORADA === temp && x.ESTADO !== 'Descartado') campos[x.ID] = x.ID_CAMPO; });
    M.disp.forEach(function (d) {
      if (!campos[d.ID_CAMPO_TEMPORADA]) return;
      var x = { ct: d.ID_CAMPO_TEMPORADA, campo: campos[d.ID_CAMPO_TEMPORADA], dia: d.DIA_SEMANA, a: minutos(d.HORA_DESDE), b: hastaMin(d.HORA_DESDE, d.HORA_HASTA), d: d.FECHA_DESDE || ini, f: d.FECHA_HASTA || fin, ids: [d.ID] };
      cierresDe(d.NOTAS, ini).forEach(function (c) { if (sumarDias(c[1], 1) === x.d) x.d = c[0]; if (sumarDias(c[0], -1) === x.f) x.f = c[1]; });
      var k = [x.ct, x.dia, x.a, x.b].join('|');
      (grupos[k] = grupos[k] || []).push(x);
    });
    Object.keys(grupos).forEach(function (k) {
      var u = null;
      grupos[k].sort(function (x, y) { return orden(x.d, y.d); }).forEach(function (x) {
        if (u && x.d <= sumarDias(u.f, 8)) { if (x.f > u.f) u.f = x.f; u.ids = u.ids.concat(x.ids); } else out.push(u = x);
      });
    });
    return out;
  }
  /** Las horas que da un campo un día de la semana en una fecha, juntas las que se tocan: [[desde, hasta]] en minutos. Un campo de
   *  la temporada sin ninguna franja marcada no se mira: vale cualquier hora. fr: franjas(). */
  function horasCampo(M, temp, fr, campo, dia, cuando1) {
    if (!M.ct.some(function (x) { return x.ID_TEMPORADA === temp && x.ID_CAMPO === campo && x.ESTADO !== 'Descartado'; })) return [];
    var suyas = fr.filter(function (x) { return x.campo === campo; }), out = [];
    if (!suyas.length) return [[1140, 1455]];
    suyas.filter(function (x) { return x.dia === dia && x.d <= cuando1 && cuando1 <= x.f; }).sort(function (x, y) { return x.a - y.a; }).forEach(function (x) {
      var u = out[out.length - 1];
      if (u && x.a <= u[1]) u[1] = Math.max(u[1], x.b); else out.push([x.a, x.b]);
    });
    return out;
  }
  function cabeEn(horas, a, mins) { return horas.some(function (x) { return a >= x[0] && a + mins <= x[1]; }); }
  /**
   * T0837 (L39) · ¿Cae un horario fuera de lo que da su campo? Con sus fechas y las del campo (T0311). '' si cabe siempre; si no,
   * { t: el aviso, desde: el primer día que no cabe }. No se impide: Konamigas lo ve y decide.
   */
  function noCabe(M, h, l, fr) {
    var c = M.ixComp[l.ID_COMPETICION] || {}, temp = c.ID_TEMPORADA, mins = entero(l.MINUTOS_PARTIDO) || 45, a = minutos(h.HORA);
    var de = h.FECHA_DESDE || c.FECHA_INICIO || '2000-01-01', hasta = h.FECHA_HASTA || c.FECHA_FIN || '2999-12-31';
    if (!M.ct.some(function (x) { return x.ID_TEMPORADA === temp && x.ID_CAMPO === h.ID_CAMPO && x.ESTADO !== 'Descartado'; })) return { t: 'Ese campo no está en la temporada', desde: de };
    var suyas = (fr || franjas(M, temp)).filter(function (x) { return x.campo === h.ID_CAMPO; }), delDia = suyas.filter(function (x) { return x.dia === h.DIA_SEMANA; });
    if (!suyas.length) return '';
    if (!delDia.length) return { t: 'El campo no está disponible los ' + String(h.DIA_SEMANA || '').toLowerCase(), desde: de };
    var cortes = [de]; delDia.forEach(function (x) { cortes.push(x.d, sumarDias(x.f, 1)); });
    cortes = cortes.filter(function (x, i) { return x >= de && x <= hasta && cortes.indexOf(x) === i; }).sort();
    var mal = cortes.filter(function (x) { return !cabeEn(horasCampo(M, temp, suyas, h.ID_CAMPO, h.DIA_SEMANA, x), a, mins); });
    if (!mal.length) return '';
    if (mal.length < cortes.length) {
      var vuelve = cortes.filter(function (x) { return x > mal[0] && mal.indexOf(x) < 0; })[0];
      return { t: 'El campo no se da a esa hora ' + (vuelve ? 'del ' + fecha(mal[0], true) + ' al ' + fecha(sumarDias(vuelve, -1), true) : 'desde el ' + fecha(mal[0], true)), desde: mal[0] };
    }
    return { t: 'Fuera de las horas del campo (' + delDia.map(function (x) { return hhmm(x.a) + ' a ' + (x.b === 1440 ? '24:00' : hhmm(x.b % 1440)); }).filter(function (x, i, l1) { return l1.indexOf(x) === i; }).join(', ') + ')', desde: de };
  }
  /**
   * Los periodos de una temporada: cada vez que empieza o acaba una competición, cambia lo que da un campo o cambia un horario.
   * No se guardan: salen de esas fechas. Solo con alguna competición, y juntos los seguidos iguales. [{ d, f, comps }].
   */
  function periodos(M, temp) {
    var comps = M.comps.filter(function (c) { return c.ID_TEMPORADA === temp && c.FECHA_INICIO && c.FECHA_FIN; }).sort(function (a, b) { return orden(a.FECHA_INICIO, b.FECHA_INICIO) || orden(a.ID, b.ID); });
    var fr = franjas(M, temp), ix = indice(comps), hs = [], cortes = {}, out = [];
    M.huecos.forEach(function (h) { var l = M.ixLiga[h.ID_LIGA]; if (l && ix[l.ID_COMPETICION]) hs.push({ h: h, c: l.ID_COMPETICION }); });
    var corta = function (a, b) { if (a) cortes[a] = 1; if (b && b < '9999') cortes[sumarDias(b, 1)] = 1; };
    comps.forEach(function (c) { corta(c.FECHA_INICIO, c.FECHA_FIN); });
    fr.forEach(function (x) { corta(x.d > '0000-00-00' ? x.d : '', x.f); });
    hs.forEach(function (x) { corta(x.h.FECHA_DESDE, x.h.FECHA_HASTA); });
    var o = Object.keys(cortes).sort();
    o.slice(0, -1).forEach(function (d, i) {
      var f = sumarDias(o[i + 1], -1), cs = comps.filter(function (c) { return c.FECHA_INICIO <= d && f <= c.FECHA_FIN; }).map(function (c) { return c.ID; });
      if (!cs.length) return;
      var k = cs.join() + '#' + fr.filter(function (x) { return x.d <= d && f <= x.f; }).map(function (x) { return [x.ct, x.dia, x.a, x.b].join('|'); }).sort().join() +
        '#' + hs.filter(function (x) { return cs.indexOf(x.c) >= 0 && rige(x.h, d); }).map(function (x) { return [x.h.ID_LIGA, hora(x.h.HORA), x.h.ID_CAMPO, x.h.ID_ARBITRO || ''].join('|'); }).sort().join();
      var u = out[out.length - 1];
      if (u && u.k === k && sumarDias(u.f, 1) === d) u.f = f; else out.push({ d: d, f: f, comps: cs, k: k });
    });
    return out;
  }
  /** El periodo de una fecha; si no hay, el siguiente o el último. */
  function periodoDe(ps, dia) {
    return ps.filter(function (p) { return p.d <= dia && dia <= p.f; })[0] || ps.filter(function (p) { return p.d > dia; })[0] || ps[ps.length - 1] || null;
  }
  /** Los partidos de las competiciones por grupos (la Kopa) entre dos fechas: los de su calendario o, sin él, todos los que caben en sus
   *  días (paso Grupos). [{ comp, fecha, dia, hora, campo, mins, final }]. Aquí se ven y cuentan, pero no se mueven. */
  function usosKopa(M, p) {
    var out = [];
    p.comps.forEach(function (id) {
      var c = M.ixComp[id]; if (!porGrupos(c)) return;
      var gr = {}, mins = formatoKopa(c).minutos || 45, final = {};
      M.ligas.forEach(function (l) { if (l.ID_COMPETICION === id) gr[l.ID] = 1; });
      (M.diasComp || []).forEach(function (d) { if (d.ID_COMPETICION === id && d.FASE === 'Fase final') final[d.FECHA] = 1; });
      var ps = M.partidos.filter(function (x) { return gr[x.ID_LIGA] && ['Anulado', 'Aplazado', 'Suspendido'].indexOf(x.ESTADO) < 0 && x.FECHA && x.HORA && x.ID_CAMPO; });
      (ps.length ? ps.map(function (x) { return { fecha: x.FECHA, hora: hora(x.HORA), campo: x.ID_CAMPO }; }) : horariosKopa(M, id, mins)).forEach(function (x) {
        if (x.fecha >= p.d && x.fecha <= p.f) out.push({ comp: id, fecha: x.fecha, dia: diaSemana(x.fecha), hora: x.hora, campo: x.campo, mins: mins, final: !!final[x.fecha] });
      });
    });
    return out;
  }
  /**
   * Un día de la semana en un periodo: { ligas: [{ l, equipos, necesita, hs, ok, mal, falta }], horarios: [{ h, l, a, mins, cabe }],
   * kopa: [{ comp, a, mins, campo, veces }], horas(campo) → [[desde, hasta]], mal, falta }. Cada liga necesita la mitad de sus
   * equipos (sin equipos aún, los que tenga; sin ninguno, al menos uno).
   */
  function diaPeriodo(M, temp, p, dia, o) {
    o = o || {};
    var fr = o.fr || franjas(M, temp), kopa = {}, r = { ligas: [], horarios: [], kopa: [], mal: 0, falta: 0 }, memo = {};
    r.horas = function (campo) { return memo[campo] || (memo[campo] = horasCampo(M, temp, fr, campo, dia, p.d)); };
    M.ligas.filter(function (l) { return p.comps.indexOf(l.ID_COMPETICION) >= 0 && l.DIA_SEMANA === dia && !esElim(l) && !porGrupos(M.ixComp[l.ID_COMPETICION]); })
      .sort(function (a, b) { return entero(a.NIVEL) - entero(b.NIVEL) || String(a.NOMBRE).localeCompare(String(b.NOMBRE), 'es'); }).forEach(function (l) {
        var mins = entero(l.MINUTOS_PARTIDO) || 45, n = M.insc.filter(function (i) { return i.ID_LIGA === l.ID && i.ESTADO !== 'Baja'; }).length;
        var hs = M.huecos.filter(function (h) { return h.ID_LIGA === l.ID && rige(h, p.d); }).map(function (h) { var a = minutos(h.HORA); return { h: h, l: l, a: a, mins: mins, cabe: cabeEn(r.horas(h.ID_CAMPO), a, mins) }; });
        var ok = hs.filter(function (x) { return x.cabe; }).length, x = { l: l, equipos: n, hs: hs, ok: ok, mal: hs.length - ok, necesita: n > 1 ? Math.floor(n / 2) : hs.length || 1 };
        x.falta = x.necesita - ok; r.mal += x.mal; r.falta += Math.max(0, x.falta - x.mal);
        r.ligas.push(x); r.horarios = r.horarios.concat(hs);
      });
    (o.kopa || usosKopa(M, p)).forEach(function (u) {
      if (u.dia !== dia) return;
      var k = u.comp + '|' + u.hora + '|' + u.campo;
      if (!kopa[k]) r.kopa.push(kopa[k] = { comp: u.comp, a: minutos(u.hora), mins: u.mins, campo: u.campo, veces: 0 });
      kopa[k].veces++;
    });
    return r;
  }
  /** Los sitios libres de un campo ese día, uno detrás de otro mientras quepa el partido: [minuto]. Ninguno empieza antes de las 19:00 ni después de las 23:30. */
  function libresCampo(x, campo, mins) {
    var out = [], oc = x.horarios.filter(function (h) { return h.h.ID_CAMPO === campo; }).concat(x.kopa.filter(function (k) { return k.campo === campo; })).sort(function (a, b) { return a.a - b.a; });
    x.horas(campo).forEach(function (f) {
      var t = Math.max(f[0], 1140);
      while (t + mins <= f[1] && t <= 1410) {
        var c = oc.filter(function (h) { return h.a < t + mins && h.a + h.mins > t; })[0];
        if (c) t = c.a + c.mins; else { out.push(t); t += mins; }
      }
    });
    return out;
  }
  /** El precio por hora, sin IVA, de un campo un día: el último que ha empezado (CAMPOS_PRECIOS) o el de la temporada. NaN sin precio. */
  function precioCampo(M, ct, dia) {
    var p = (M.precios || []).filter(function (x) { return x.ID_CAMPO_TEMPORADA === ct.ID && (!x.FECHA_DESDE || x.FECHA_DESDE <= dia); }).sort(function (a, b) { return orden(b.FECHA_DESDE || '', a.FECHA_DESDE || ''); })[0];
    return num(p ? p.PRECIO_HORA : ct.PRECIO_HORA);
  }
  /**
   * Lo que cuestan los campos en un periodo, sin IVA: solo lo que se usa (cada horario que cabe y los partidos de la Kopa), sin los
   * días sin partidos ni los que el campo está cerrado. { semana, periodo, campos: [{ id, n (por semana), semana, periodo }], sinPrecio }.
   */
  function costePeriodo(M, temp, p, o) {
    o = o || {};
    var fr = o.fr || franjas(M, temp), kopa = usosKopa(M, p), h1 = M.hoy || hoy(), ref = h1 < p.d ? p.d : h1 > p.f ? p.f : h1;
    var r = { semana: 0, periodo: 0, campos: [], sinPrecio: [] }, ix = {}, cts = {}, sin = {};
    M.ct.forEach(function (x) { if (x.ID_TEMPORADA === temp && x.ESTADO !== 'Descartado') cts[x.ID_CAMPO] = x; });
    M.cal.forEach(function (x) { if (si(x.FESTIVO) || si(x.DESCANSO)) sin[x.FECHA] = 1; });
    var precio = function (campo, dia) { var v = cts[campo] ? precioCampo(M, cts[campo], dia) : NaN; if (isNaN(v)) { if (r.sinPrecio.indexOf(campo) < 0) r.sinPrecio.push(campo); return 0; } return v; };
    var suma = function (campo, n, sem, per) {
      var x = ix[campo]; if (!x) r.campos.push(x = ix[campo] = { id: campo, n: 0, semana: 0, periodo: 0 });
      x.n += n; x.semana += sem; x.periodo += per; r.semana += sem; r.periodo += per;
    };
    DIAS.forEach(function (dia) {
      var x = diaPeriodo(M, temp, p, dia, { fr: fr, kopa: kopa }), fechas = [], f = p.d;
      while (diaSemana(f) !== dia) f = sumarDias(f, 1);
      for (; f <= p.f; f = sumarDias(f, 7)) if (!sin[f]) fechas.push(f);
      x.horarios.forEach(function (h) {
        if (!h.cabe) return;
        var campo = h.h.ID_CAMPO, per = 0;
        fechas.forEach(function (d) { if (campoAbierto(M, temp, campo, d, h.h.HORA, h.mins)) per += precio(campo, d) * h.mins / 60; });
        suma(campo, 1, precio(campo, ref) * h.mins / 60, per);
      });
    });
    var vistos = {};
    kopa.forEach(function (u) {
      var e = precio(u.campo, u.fecha) * u.mins / 60, k = [u.comp, u.dia, u.hora, u.campo].join('|'), nuevo = !vistos[k] && !u.final;
      if (nuevo) vistos[k] = 1;
      suma(u.campo, nuevo ? 1 : 0, nuevo ? e : 0, e);
    });
    return r;
  }
  /** Qué cambia en un periodo respecto al de antes, en palabras: las competiciones, lo que da cada campo y los horarios. */
  function cambiaPeriodo(M, temp, ps, i, o) {
    var p = ps[i], a = ps[i - 1], r = [], fr = (o && o.fr) || franjas(M, temp);
    if (!a) return 'El primero de la temporada.';
    var nom = function (id) { var c = M.ixComp[id]; return c.NOMBRE_COMERCIAL || c.NOMBRE; }, los = function (ds) { return enLista(ds.map(function (d, k) { d = d.toLowerCase(); return k ? d : 'los ' + d + (/s$/.test(d) ? '' : 's'); })); };
    var em = p.comps.filter(function (c) { return a.comps.indexOf(c) < 0; }), ac = a.comps.filter(function (c) { return p.comps.indexOf(c) < 0; });
    if (em.length) r.push((em.length > 1 ? 'Empiezan ' : 'Empieza ') + enLista(em.map(nom)) + '.');
    if (ac.length) r.push((ac.length > 1 ? 'Han acabado ' : 'Ha acabado ') + enLista(ac.map(nom)) + '.');
    var de = function (q, campo, dia) { return fr.filter(function (x) { return x.campo === campo && x.dia === dia && x.d <= q.d && q.d <= x.f; }).map(function (x) { return x.a + '-' + x.b; }).sort().join(); };
    fr.map(function (x) { return x.campo; }).filter(function (x, k, l) { return l.indexOf(x) === k; }).forEach(function (campo) {
      var n = (M.ixCampos[campo] || {}).NOMBRE || campo, no = [], si1 = [], otra = [];
      DIAS.forEach(function (d) { var x = de(a, campo, d), y = de(p, campo, d); if (x && !y) no.push(d); else if (!x && y) si1.push(d); else if (x !== y) otra.push(d); });
      if (no.length) r.push('Sin ' + n + ' ' + los(no) + '.');
      if (si1.length) r.push('Con ' + n + ' ' + los(si1) + '.');
      if (otra.length) r.push(n + ' cambia de horas ' + los(otra) + '.');
    });
    var hs = function (q) { return M.huecos.filter(function (h) { var l = M.ixLiga[h.ID_LIGA]; return l && a.comps.indexOf(l.ID_COMPETICION) >= 0 && p.comps.indexOf(l.ID_COMPETICION) >= 0 && rige(h, q.d); }); };
    var clave = function (h) { return [h.ID_LIGA, hora(h.HORA), h.ID_CAMPO, h.ID_ARBITRO || ''].join('|'); }, antes = hs(a).map(clave), ahora = hs(p).map(clave), ls = {};
    antes.concat(ahora).forEach(function (k) { if (antes.indexOf(k) < 0 || ahora.indexOf(k) < 0) ls[k.split('|')[0]] = 1; });
    ls = Object.keys(ls).map(function (id) { return M.ixLiga[id].NOMBRE; }).sort();
    if (ls.length) r.push((ls.length > 1 ? 'Cambian los horarios de ' : 'Cambia algún horario de ') + (ls.length > 3 ? ls.length + ' ligas' : enLista(ls)) + '.');
    return r.join(' ') || 'Todo igual que antes.';
  }
  /** T0837 (L27) · Una temporada que ya acabó se puede corregir, avisando. */
  function acabada(temp, h) { return !!temp && !!temp.FECHA_FIN && temp.FECHA_FIN < (h || hoy()); }
  /** Lo que se trae de la temporada de origen: competiciones y campos (los descartados, sin marcar) y los festivos por revisar. */
  function propuestaTraer(M, origen) {
    var comps = M.comps.filter(function (c) { return c.ID_TEMPORADA === origen.ID; }).sort(function (a, b) { return orden(a.FECHA_INICIO, b.FECHA_INICIO); });
    var campos = M.ct.filter(function (x) { return x.ID_TEMPORADA === origen.ID; }).map(function (x) {
      var c = M.ixCampos[x.ID_CAMPO] || {}, i = M.ixIns[c.ID_INSTALACION] || {};
      // Su último precio: el de la última fila de CAMPOS_PRECIOS (desde una fecha) o, si no hay, el de la temporada.
      var ult = (M.precios || []).filter(function (p) { return p.ID_CAMPO_TEMPORADA === x.ID; }).sort(function (a, b) { return orden(b.FECHA_DESDE, a.FECHA_DESDE); })[0];
      return { id: x.ID_CAMPO, nombre: (i.NOMBRE ? i.NOMBRE + ', ' : '') + (c.NOMBRE || x.ID_CAMPO), estado: x.ESTADO, precio: num(ult ? ult.PRECIO_HORA : x.PRECIO_HORA), marcado: x.ESTADO !== 'Descartado' };
    }).sort(function (a, b) { return String(a.nombre).localeCompare(String(b.nombre), 'es'); });
    var dias1 = diasSinPartidos(M.cal, origen);
    var revisar = dias1.filter(function (d) { return /sant[ao]|pascua|pentecost|corpus|carnaval|ceniza|ramos/i.test(d.motivo) || !d.festivo; });
    return { comps: comps, campos: campos, festivos: dias1, revisar: revisar };
  }

  function limpio(e) {
    // T1006: lo técnico no se enseña (UN.fallo, en el núcleo); lo que es para ella, sin su prefijo.
    var s = typeof window !== 'undefined' && window.UN && typeof window.UN.fallo === 'function' ? window.UN.fallo(e) : String((e && e.message) || e || '').replace(/^\w+:\s*/, '');
    // «HORA: a esa hora el Campo 2…» → «A esa hora…»; pero «HORA: es obligatoria.» dice qué falta: la columna, en palabras.
    var m = /^([A-Z_]+(?: o [A-Z_]+)?(?:, [A-Z_]+)*(?: y [A-Z_]+)?):\s*(.*)$/.exec(s);
    if (m) s = /^(es obligatoria|no es|«)/.test(m[2]) ? m[1].toLowerCase().replace(/^id_/, '').replace(/_/g, ' ') + ': ' + m[2] : m[2];
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  /* ----- T0818 · después de preparar: repartir, avisar, colores, calendario y en juego ----- */

  var SIN_GENERAR = ['Copa', 'Supercopa']; // se juegan por eliminatorias: su calendario no se genera (ligas.sin_clasificacion)
  var GRUPOS = ['Kopa di Mondo', 'Copa', 'Torneo'];
  function entero(v) { var n = num(v); return isNaN(n) ? 0 : Math.floor(n); }
  function pl(n, uno, varios) { return n + ' ' + (n === 1 ? uno : varios); }
  function minutos(h) { var m = /^(\d{1,2}):(\d{2})/.exec(String(h || '')); return m ? +m[1] * 60 + +m[2] : NaN; }

  /** Cuántos equipos caben con h horarios y p partidos por equipo, a una o dos vueltas: { equipos, vueltas, jornadas } o null
   *  (como el núcleo, T0294, y la base, inscribir.caben). 8 horarios y 16 partidos: 17 equipos a una vuelta, 17 jornadas. */
  function ideal(h, p) {
    h = entero(h); p = entero(p);
    if (!h || !p) return null;
    for (var v = 1; v <= 2; v++) { if (p % v) continue; var n = p / v + 1; if (Math.floor(n / 2) <= h) return { equipos: n, vueltas: v, jornadas: v * (n % 2 ? n : n - 1) }; }
    return null;
  }
  /** ¿Cuadra una liga de n equipos con h horarios y p partidos por equipo? null si no se sabe; si no, { ok, texto }. */
  function cuadra(n, h, p) {
    p = entero(p); h = entero(h);
    if (!p || n < 2) return null;
    var porJ = Math.floor(n / 2);
    if (h && porJ > h) return { ok: false, texto: 'No caben: con ' + n + ' equipos se juegan ' + porJ + ' partidos cada jornada y hay ' + pl(h, 'horario', 'horarios') + '.' };
    for (var v = 1; v <= 2; v++) if ((n - 1) * v === p) return { ok: true, texto: n % 2 ? n + ' equipos: uno descansa cada jornada.' : '' };
    var id = ideal(h, p), vu = id ? id.vueltas : 2;
    return { ok: false, texto: 'Con ' + n + ' equipos salen ' + pl((n - 1) * vu, 'partido', 'partidos') + ' por equipo y se venden ' + p + (id ? ': lo ideal son ' + id.equipos + ' equipos.' : '.') };
  }
  /** Los días que puede un equipo, de su DISPONIBILIDAD («Martes · Norte, Jueves (lista de espera)»): [{ dia, espera }]. */
  function diasDe(disp) {
    return String(disp || '').split(',').map(function (x) {
      var t = x.trim(), espera = / \(lista de espera\)/.test(t);
      return { dia: t.replace(/ \(lista de espera\)/, '').split(' · ')[0].trim(), espera: espera };
    }).filter(function (x) { return DIAS.indexOf(x.dia) >= 0; });
  }
  /** ¿Puede ese día? Sin días dichos, cualquiera (como la base, temporada.puede_dia). */
  function puedeDia(disp, dia) { var d = diasDe(disp); return !d.length || d.some(function (x) { return x.dia === dia; }); }
  /**
   * El nivel con el que se reparte un equipo (L45, como el núcleo): el de su liga del año pasado; la campeona sube uno y la
   * última baja uno (con más de dos equipos); sin pasado, el que dice. h: su fila de TEMPORADA_NIVELES. { valor, txt, corto }.
   */
  function fuerza(declarado, h) {
    var lim = function (n) { return Math.max(1, Math.min(5, n)); }, d = entero(declarado);
    if (h && entero(h.NIVEL)) {
      var p = entero(h.PUESTO), n = entero(h.EQUIPOS), sube = p === 1 && n > 2 ? 1 : p && p === n && n > 2 ? -1 : 0, v = lim(entero(h.NIVEL) + sube);
      var en = h.LIGA + ' (' + h.TEMPORADA + ')';
      return { valor: v, txt: sube > 0 ? 'Ganó ' + en + ': sube a nivel ' + v : sube < 0 ? 'Quedó último en ' + en + ': baja a nivel ' + v : (p ? 'Quedó ' + p + '.º en ' + en : 'Jugó ' + en) + ': nivel ' + v,
        corto: sube > 0 ? 'ganó ' + h.LIGA : sube < 0 ? 'último en ' + h.LIGA : p ? p + '.º en ' + h.LIGA : 'jugó ' + h.LIGA };
    }
    return { valor: d ? lim(d) : null, txt: d ? 'Equipo nuevo: dice nivel ' + d : 'No dice su nivel', corto: d ? 'lo dice el equipo' : 'sin nivel' };
  }
  /** Un equipo de la competición, listo para repartir. */
  function equipo(i, niveles) {
    var fz = fuerza(i.NIVEL, niveles && niveles[i.ID]);
    return { ID: i.ID, nombre: i.NOMBRE_EQUIPO || i.ID, estado: i.ESTADO, conf: i.ESTADO === 'Confirmada', liga: i.ID_LIGA || '', nivel: fz.valor, nivelTxt: fz.txt,
      nivelCorto: fz.corto, decl: i.NIVEL, dias: diasDe(i.DISPONIBILIDAD), disp: i.DISPONIBILIDAD || '', alta: i.FECHA_INSCRIPCION || '', color: i.ID_COLOR || '',
      avisado: si(i.AVISO_LIGA_ENVIADO), grupo: si(i.GRUPO_CREADO) };
  }
  function porAlta(a, b) { return orden(a.alta, b.alta) || orden(a.ID, b.ID); }
  /** Los días de las ligas de una competición, en orden. */
  function diasComp(M, comp) {
    return DIAS.filter(function (d) { return M.ligas.some(function (l) { return l.ID_COMPETICION === comp && l.DIA_SEMANA === d; }); });
  }
  /**
   * El reparto de un día de una competición: { ligas: [{ l, cerrada, horarios, ideal, plazas, equipos, ocupadas, libres,
   * cuadra, faltan (sin confirmar), partidos }], sinLiga, espera } (los de lista de espera para ese día, aparte).
   */
  function repartoDia(M, comp, dia) {
    var c = M.ixComp[comp] || {}, ins = M.insc.filter(function (i) { return i.ID_COMPETICION === comp && i.ESTADO !== 'Baja'; }).map(function (i) { return equipo(i, M.niveles); });
    var ligas = M.ligas.filter(function (l) { return l.ID_COMPETICION === comp && l.DIA_SEMANA === dia; })
      .sort(function (a, b) { return entero(b.NIVEL) - entero(a.NIVEL) || String(a.NOMBRE).localeCompare(String(b.NOMBRE), 'es'); }).map(function (l) {
        var hs = vigentes(M, l).length, id = ideal(hs, c.PARTIDOS_EQUIPO);
        var eqs = ins.filter(function (e) { return e.liga === l.ID; }).sort(function (a, b) { return (b.nivel || 0) - (a.nivel || 0) || porAlta(a, b); });
        return { l: l, cerrada: !!l.FECHA_CIERRE, horarios: hs, ideal: id, plazas: id ? id.equipos : null, equipos: eqs, ocupadas: eqs.length,
          libres: id ? id.equipos - eqs.length : null, cuadra: cuadra(eqs.length, hs, c.PARTIDOS_EQUIPO), faltan: eqs.filter(function (e) { return !e.conf; }),
          partidos: M.partidos.filter(function (p) { return p.ID_LIGA === l.ID; }).length };
      });
    var libres = ins.filter(function (e) { return !e.liga && puedeDia(e.disp, dia); }).sort(porAlta);
    return { ligas: ligas, sinLiga: libres.filter(function (e) { return !e.dias.some(function (x) { return x.dia === dia && x.espera; }); }),
      espera: libres.filter(function (e) { return e.dias.some(function (x) { return x.dia === dia && x.espera; }); }) };
  }
  /** ¿Va un equipo a una liga? De su día y, si dice días, que pueda. */
  function vale(e, g) { return puedeDia(e.disp, g.l.DIA_SEMANA); }
  /**
   * La propuesta de reparto de un día (L46, como el núcleo): con los equipos que no están en una liga cerrada, de más a menos
   * nivel, cada uno a la liga abierta de más nivel que tiene plaza (a igual nivel, primero los que ya estaban; luego, por
   * orden de inscripción). Las ligas sin plazas sabidas no se llenan. { cambios: [{ inscripcion, liga, antes }], sinSitio }.
   */
  function proponer(rd) {
    var ligas = rd.ligas.filter(function (g) { return !g.cerrada && g.plazas !== null; }).sort(function (a, b) { return entero(b.l.NIVEL) - entero(a.l.NIVEL); });
    var out = { cambios: [], sinSitio: [] };
    if (!ligas.length) return out;
    var sitio = {}; ligas.forEach(function (g) { sitio[g.l.ID] = g.plazas; });
    var cand = rd.sinLiga.map(function (e) { return { e: e, antes: '', f: e.nivel || 0 }; });
    ligas.forEach(function (g) { g.equipos.forEach(function (e) { cand.push({ e: e, antes: g.l.ID, f: e.nivel || entero(g.l.NIVEL) || 0 }); }); });
    cand.sort(function (a, b) { return b.f - a.f || (a.antes ? 0 : 1) - (b.antes ? 0 : 1) || porAlta(a.e, b.e); });
    cand.forEach(function (x) {
      var g = ligas.filter(function (y) { return sitio[y.l.ID] > 0 && vale(x.e, y); })[0];
      if (!g) { out.sinSitio.push(x.e); if (x.antes) out.cambios.push({ inscripcion: x.e.ID, liga: '', antes: x.antes }); return; }
      sitio[g.l.ID]--;
      if (g.l.ID !== x.antes) out.cambios.push({ inscripcion: x.e.ID, liga: g.l.ID, antes: x.antes });
    });
    return out;
  }
  /** ¿Le iría mejor otra liga del mismo día a un equipo? (dos niveles o más de diferencia). El nivel de esa liga, o 0. */
  function mejorOtra(e, g, rd) {
    var nl = entero(g.l.NIVEL), f = e.nivel;
    if (!nl || !f || Math.abs(f - nl) < 2) return 0;
    var o = rd.ligas.filter(function (x) { return x.l.ID !== g.l.ID && entero(x.l.NIVEL) && Math.abs(f - entero(x.l.NIVEL)) < Math.abs(f - nl); })
      .sort(function (a, b) { return Math.abs(f - entero(a.l.NIVEL)) - Math.abs(f - entero(b.l.NIVEL)); })[0];
    return o ? entero(o.l.NIVEL) : 0;
  }

  /** ¿Está abierto un campo ese día a esa hora? (DISPONIBILIDAD_CAMPOS con sus fechas; un campo sin franjas no se mira). */
  function campoAbierto(M, temp, campo, fecha, hora, mins) {
    var ct = M.ct.filter(function (x) { return x.ID_TEMPORADA === temp && x.ID_CAMPO === campo; })[0];
    if (!ct) return true;
    var fr = M.disp.filter(function (d) { return d.ID_CAMPO_TEMPORADA === ct.ID; });
    if (!fr.length) return true;
    var a = minutos(hora), b = a + (entero(mins) || 0), dia = diaSemana(fecha);
    return fr.some(function (d) {
      if (d.DIA_SEMANA !== dia || (d.FECHA_DESDE && fecha < d.FECHA_DESDE) || (d.FECHA_HASTA && fecha > d.FECHA_HASTA)) return false;
      return a >= minutos(d.HORA_DESDE) && b <= hastaMin(d.HORA_DESDE, d.HORA_HASTA);
    });
  }
  /** ¿Puede un árbitro ese día a esa hora? (DISPONIBILIDAD_STAFF; quien no tiene ninguna franja, siempre). */
  function arbitroPuede(M, staff, fecha, hora) {
    if ((M.ausencias || []).some(function (a) { return a.ID_STAFF === staff && fecha >= a.FECHA_DESDE && fecha <= a.FECHA_HASTA; })) return false; // T1244: días sueltos que no puede
    var fr = M.dispStaff.filter(function (d) { return d.ID_STAFF === staff; });
    if (!fr.length) return true;
    var a = minutos(hora), dia = diaSemana(fecha);
    return fr.some(function (d) {
      if (d.DIA_SEMANA && d.DIA_SEMANA !== dia) return false;
      if ((d.FECHA_DESDE && fecha < d.FECHA_DESDE) || (d.FECHA_HASTA && fecha > d.FECHA_HASTA)) return false;
      var x = minutos(d.HORA_DESDE), y = minutos(d.HORA_HASTA);
      if (!isNaN(x) && !isNaN(y) && y < x) return a >= x || a <= y; // T0301 · pasa de medianoche (22:00 a 01:00), como la base
      return (isNaN(x) || a >= x) && (isNaN(y) || a <= y);
    });
  }
  /** Todos contra todos (método del círculo, como el núcleo de T0296): [[ [local, visitante], … ] por ronda]. */
  function rondas(eqs) {
    var t = eqs.slice();
    if (t.length < 2) return [];
    if (t.length % 2) t.push('');
    var n = t.length, R = [];
    for (var r = 0; r < n - 1; r++) {
      var ps = [r % 2 ? [t[n - 1], t[r]] : [t[r], t[n - 1]]];
      for (var i = 1; i < n / 2; i++) ps.push([t[(r + i) % (n - 1)], t[(r - i + n - 1) % (n - 1)]]);
      R.push(ps.filter(function (p) { return p[0] && p[1]; }));
    }
    return R;
  }
  /**
   * T0469 · El cuadro de la fase final por bloques de 4 (T0313, como ligas.cuadro_bloques de la base): [{ semana, fase, ronda,
   * l, v, de }]. l y v son puestos de la clasificación; sin puesto, sale de las semifinales del bloque (de: «ganadora» o
   * «perdedora», y semis: los puestos de cada semifinal, por orden). Oro del 1.º al 4.º, Plata del 5.º al 8.º…; si sobran 3,
   * semifinal 2.ª–3.ª y final contra la 1.ª; si sobran 2, la final; si sobra 1, descansa. La Kopa (T0820) trae su propio cuadro.
   */
  function cuadroBloques(n) {
    var out = [], nombres = ['Oro', 'Plata', 'Bronce'];
    for (var b = 1; 4 * b - 3 <= n; b++) {
      var d = 4 * b - 3, k = Math.min(4 * b, n) - d + 1, fase = nombres[b - 1] || 'Bloque ' + b;
      var x = function (s, r, l, v, de, semis) { return { semana: s, fase: fase, ronda: r, l: l || null, v: v || null, de: de || '', semis: semis || [] }; };
      if (k === 4) out.push(x(1, 'Semifinal', d, d + 3), x(1, 'Semifinal', d + 1, d + 2),
        x(2, 'Final', null, null, 'Ganadora', [[d, d + 3], [d + 1, d + 2]]), x(2, 'Tercer puesto', null, null, 'Perdedora', [[d, d + 3], [d + 1, d + 2]]));
      else if (k === 3) out.push(x(1, 'Semifinal', d + 1, d + 2), x(2, 'Final', d, null, 'Ganadora', [[d + 1, d + 2]]));
      else if (k === 2) out.push(x(2, 'Final', d, d + 1));
    }
    return out;
  }
  /** Los días de la fase final: los siguientes del día de la liga tras su último partido, sin festivos ni descansos (ligas.fase_final_dias). */
  function diasFase(ultima, dia, cal, cuantos) {
    var out = [], f = ultima;
    for (var i = 0; out.length < cuantos && i < 400; i++) { f = sumarDias(f, 1); if (diaSemana(f) === dia && !cal[f]) out.push(f); }
    return out;
  }
  /** La fase final de una liga de n equipos tras su última jornada: { semanas: [{ fecha, jornada, cruces }], descansa (puesto o 0) }. */
  function faseFinal(n, ultima, dia, cal, jornadas) {
    var cr = cuadroBloques(n), dias = diasFase(ultima, dia, cal || {}, 2);
    var semanas = [1, 2].map(function (s, i) { return { fecha: dias[i], jornada: jornadas + s, cruces: cr.filter(function (x) { return x.semana === s; }) }; })
      .filter(function (s) { return s.cruces.length && s.fecha; });
    return { semanas: semanas, descansa: n % 4 === 1 ? n : 0 };
  }
  /** Quién juega en un lado de un cruce de la fase final: «3.ª», «Ganadora 1.ª–4.ª» o, en un bloque de 3, la de la única semifinal. */
  function ladoFase(x, lado) {
    var p = lado === 'l' ? x.PUESTO_LOCAL : x.PUESTO_VISITANTE;
    if (p) return p + '.ª';
    var r = x.ref || {}, s = r.semis || [], k = s.length === 1 ? s[0] : s[lado === 'l' ? 0 : 1];
    return k ? r.de + ' ' + k[0] + '.ª–' + k[1] + '.ª' : 'Por decidir';
  }
  /**
   * A qué hueco va cada partido de una jornada (casos 46 y T0898): primero donde sus dos equipos han jugado menos veces a esa
   * hora (al cuadrado, para que nadie se dispare en una) y en ese hueco (las horas rotan) y, sobre todo, sin repetir la hora de
   * la jornada anterior: la última, casi nunca. Un primer reparto, de lo más barato a lo más caro, y después se cambian dos partidos de hueco mientras
   * salga mejor. hs: los huecos abiertos ({ ID, HORA }); veces: { equipo: { hora o ID: n } }, que se va sumando; antes: { equipo:
   * hora de la jornada anterior }; ultima: la hora más tardía. Devuelve el ID del hueco de cada partido.
   */
  function repartirHuecos(ronda, hs, veces, antes, ultima) {
    antes = antes || {};
    var v = function (e, k) { return (veces[e] || {})[k] || 0; };
    var coste = function (i, h) {
      var hh = hora(h.HORA);
      return ronda[i].reduce(function (s, e) {
        var n = v(e, 'h' + hh);
        return s + 10 * n * n + v(e, h.ID) + (antes[e] === hh ? (hh === ultima ? 1000 : 20) : 0);
      }, 0);
    };
    var out = [], sin = ronda.map(function (x, i) { return i; }), libres = hs.slice();
    while (sin.length && libres.length) {
      var mejor = null;
      sin.forEach(function (i) { libres.forEach(function (h) { var c = coste(i, h); if (!mejor || c < mejor.c) mejor = { i: i, h: h, c: c }; }); });
      out[mejor.i] = mejor.h;
      sin.splice(sin.indexOf(mejor.i), 1); libres.splice(libres.indexOf(mejor.h), 1);
    }
    for (var vuelta = 0, mejora = true; mejora && vuelta < 50; vuelta++) {
      mejora = false;
      for (var a = 0; a < ronda.length; a++) for (var b = a + 1; b < ronda.length; b++) {
        if (!out[a] || !out[b]) continue;
        if (coste(a, out[b]) + coste(b, out[a]) < coste(a, out[a]) + coste(b, out[b])) { var x = out[a]; out[a] = out[b]; out[b] = x; mejora = true; }
      }
    }
    return ronda.map(function (par, i) {
      var h = out[i]; if (!h) return undefined;
      par.forEach(function (e) { var w = veces[e] = veces[e] || {}; w['h' + hora(h.HORA)] = v(e, 'h' + hora(h.HORA)) + 1; w[h.ID] = v(e, h.ID) + 1; });
      return h.ID;
    });
  }
  /** Los equipos en otro orden, siempre el mismo con la misma semilla («Otro sorteo»). */
  function sorteo(eqs, semilla) {
    var a = eqs.slice(), s = Math.abs(Math.floor(semilla)) % 2147483647 || 1;
    var azar = function () { s = (s * 48271) % 2147483647; return s / 2147483647; };
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(azar() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; }
    return a;
  }
  /** Los huecos de una liga por preferencia: los de orden primero y en su orden; los demás, por hora y campo. */
  function porPreferencia(huecos, orden1) {
    var o = orden1 || [];
    return huecos.slice().sort(function (a, b) {
      var pa = o.indexOf(a.ID), pb = o.indexOf(b.ID);
      if (pa !== pb) return pa < 0 ? 1 : pb < 0 ? -1 : pa - pb;
      return orden(hora(a.HORA), hora(b.HORA)) || orden(String(a.ID_CAMPO), String(b.ID_CAMPO));
    });
  }
  /**
   * El calendario de una liga (casos 4, 5, 21 y 46; L42, L56 y L59), como el núcleo de T0296: todos contra todos, cada semana
   * el día de la liga desde su inicio (o el de su competición), sin festivos ni descansos, con una semana para recuperar cada
   * DESCANSO_CADA jornadas. Cada jornada usa los primeros huecos por preferencia que estén abiertos ese día (un campo cerrado
   * deja su sitio al siguiente libre) y deja libres los demás; cada equipo pasa por todos (las horas rotan). Un partido lleva el
   * árbitro de su hueco si puede ese día. o: { liga, orden (ID de HUECOS por preferencia), semilla, hoy, noPueden }.
   * T0832 · noPueden: [{ equipo, fecha, gratis }] (ligas_dias_no_pueden_liga): los días gratis que no puede un equipo. Con
   * descanso (liga impar), las jornadas se ordenan para que descanse ese día; si no, su partido de ese día va a la semana
   * para recuperar siguiente (jornada.movidos y saltado.partidos); si no queda ninguna, se queda en su día y lo dice.
   * { equipos, huecos (con USA), jornadas: [{ n, fecha, partidos, descansa, movidos }], saltados, problemas, avisos, bien, partidos }.
   */
  function generar(M, o) {
    var l = M.ligas.filter(function (x) { return x.ID === o.liga; })[0], c = l ? M.ixComp[l.ID_COMPETICION] || {} : {};
    var r = { equipos: [], huecos: [], jornadas: [], saltados: [], problemas: [], avisos: [], bien: [], partidos: [], ya: 0 };
    if (!l) { r.problemas.push('No está la liga.'); return r; }
    var temp = c.ID_TEMPORADA, hoy1 = o.hoy || hoy(), dia = l.DIA_SEMANA, mins = entero(l.MINUTOS_PARTIDO) || 45;
    var nomEq = {}; M.insc.forEach(function (i) { nomEq[i.ID] = i.NOMBRE_EQUIPO || i.ID; });
    var nomCampo = function (id) { var x = M.ixCampos[id]; return x ? x.NOMBRE : id; };
    if (SIN_GENERAR.indexOf(c.TIPO) >= 0) r.problemas.push((c.NOMBRE_COMERCIAL || c.NOMBRE) + ' se juega por eliminatorias: sus partidos dependen de quién pasa.');
    if (!l.FECHA_CIERRE) r.problemas.push('La liga no está cerrada: ciérrala en Repartir cuando tenga todos sus equipos confirmados.');
    var eqs = M.insc.filter(function (i) { return i.ID_LIGA === l.ID && i.ESTADO === 'Confirmada'; }).map(function (i) { return i.ID; }).sort();
    if (o.semilla) eqs = sorteo(eqs, o.semilla);
    r.equipos = eqs;
    if (eqs.length < 2) r.problemas.push('Hacen falta al menos dos equipos confirmados (tiene ' + eqs.length + ').');
    var hs = porPreferencia(M.huecos.filter(function (h) { return h.ID_LIGA === l.ID && h.DIA_SEMANA === dia; }), o.orden);
    var porJ = Math.floor(eqs.length / 2);
    // T0311 · Los de cada fecha: un horario que cambia a mitad de temporada son dos, cada uno con las suyas. «USA»: de los que valen a la
    // vez que él, va entre los primeros de la jornada.
    var inicio = l.FECHA_INICIO || c.FECHA_INICIO, fin = c.FECHA_FIN, deEse = function (f) { return hs.filter(function (h) { return rige(h, f); }); };
    var alEmpezar = deEse(inicio || '');
    if (eqs.length >= 2 && alEmpezar.length < porJ) r.problemas.push('Con ' + eqs.length + ' equipos se juegan ' + porJ + ' partidos cada jornada y la liga tiene ' + pl(alEmpezar.length, 'horario', 'horarios') + '.');
    r.huecos = hs.map(function (h) {
      var d = h.FECHA_DESDE && h.FECHA_DESDE > (inicio || '') ? h.FECHA_DESDE : inicio || '';
      return { ID: h.ID, HORA: hora(h.HORA), ID_CAMPO: h.ID_CAMPO, ID_ARBITRO: h.ID_ARBITRO || '', USA: deEse(d).indexOf(h) >= 0 && deEse(d).indexOf(h) < porJ, FECHAS: fechasDe(h) };
    });
    r.huecos = r.huecos.filter(function (h) { return h.USA; }).concat(r.huecos.filter(function (h) { return !h.USA; }));
    var R = rondas(eqs), pe = entero(c.PARTIDOS_EQUIPO), total = R.length, vueltas = 1;
    if (pe && eqs.length >= 2) { vueltas = Math.max(1, Math.round(pe / (eqs.length - 1))); total = Math.ceil(pe * R.length / (eqs.length - 1)); }
    var nj = entero(l.NUM_JORNADAS);
    if (nj && R.length && nj !== total) { r.avisos.push({ t: 'La liga dice ' + nj + ' jornadas', d: 'Con ' + eqs.length + ' equipos salen ' + total + ': se generan ' + nj + ' y no todos se cruzan las mismas veces.' }); total = nj; }
    if (!inicio) { r.problemas.push('La liga no tiene fecha de inicio ni su competición tampoco.'); return r; }
    var f = inicio, n = 0;
    while (diaSemana(f) !== dia && n++ < 7) f = sumarDias(f, 1);
    if (R.length && f < hoy1) r.problemas.push('La primera jornada sería el ' + fecha(f) + ', que ya ha pasado: cambia la fecha de inicio de la liga.');
    var cal = {}; M.cal.forEach(function (x) { if (si(x.FESTIVO) || si(x.DESCANSO)) cal[x.FECHA] = x; });
    var ocupado = {}; M.partidos.forEach(function (p) { if (p.ID_LIGA !== l.ID && ['Anulado', 'Aplazado', 'Suspendido'].indexOf(p.ESTADO) < 0) ocupado[p.FECHA + '|' + hora(p.HORA) + '|' + p.ID_CAMPO] = p; });
    var ultH = r.huecos.filter(function (h) { return h.USA; }).map(function (h) { return h.HORA; }).sort().pop() || '', antes = {};
    var veces = {}, cada = entero(c.DESCANSO_CADA), choques = [], cerrados = {}, sinArb = {};
    // T0832 · los días que no puede un equipo: np[fecha][equipo], los gratis; los demás, para decir que no se respetan
    var np = {}, deMas = {}, ord = [], pend = [];
    (o.noPueden || []).forEach(function (x) {
      if (eqs.indexOf(x.equipo) < 0) return;
      if (x.gratis) (np[x.fecha] = np[x.fecha] || {})[x.equipo] = 1; else (deMas[x.equipo] = deMas[x.equipo] || []).push(x.fecha);
    });
    var choca = function (ronda, fe) { return !!np[fe] && ronda.some(function (x) { return np[fe][x[0]] || np[fe][x[1]]; }); };
    for (var j = 0; j < total && R.length; j++) {
      for (var s = 0; cal[f] && s < 60; s++) { r.saltados.push({ fecha: f, motivo: cal[f].MOTIVO || (si(cal[f].FESTIVO) ? 'Festivo' : 'Descanso') }); f = sumarDias(f, 7); }
      var espejo = Math.floor(j / R.length) % 2 === 1, juegan = {}, pos = j % R.length;
      if (!pos) ord = R.map(function (x, i) { return i; });
      // T0832 · si ese día no puede alguien que juega, se trae la primera ronda que queda en la que descansa (liga impar)
      if (choca(R[ord[pos]], f)) for (var k = pos + 1; k < R.length; k++) if (!choca(R[ord[k]], f)) { var t0 = ord[pos]; ord[pos] = ord[k]; ord[k] = t0; break; }
      var ronda = R[ord[pos]].map(function (x) { return espejo ? [x[1], x[0]] : x; });
      var suyos = deEse(f), abiertos = suyos.filter(function (h) { return campoAbierto(M, temp, h.ID_CAMPO, f, h.HORA, mins); });
      var usa = abiertos.slice(0, porJ);
      suyos.slice(0, porJ).forEach(function (h) { if (usa.indexOf(h) < 0) { var k = nomCampo(h.ID_CAMPO); (cerrados[k] = cerrados[k] || []).push(f); } });
      if (usa.length < ronda.length) r.problemas.push('El ' + fecha(f) + ' solo hay ' + pl(usa.length, 'horario abierto', 'horarios abiertos') + ' para ' + pl(ronda.length, 'partido', 'partidos') + '.');
      var donde = repartirHuecos(ronda, usa, veces, antes, ultH);
      antes = {};
      var partidos = ronda.map(function (x, k) {
        juegan[x[0]] = juegan[x[1]] = 1;
        var h = hs.filter(function (y) { return y.ID === donde[k]; })[0];
        if (!h) return null;
        var arb = h.ID_ARBITRO || '';
        if (arb && !arbitroPuede(M, arb, f, h.HORA)) { (sinArb[arb] = sinArb[arb] || []).push(f); arb = ''; }
        var p = { FECHA: f, HORA: hora(h.HORA), ID_CAMPO: h.ID_CAMPO, ID_HUECO: h.ID, ID_ARBITRO: arb, LOCAL: x[0], VISITANTE: x[1], JORNADA: j + 1 };
        antes[x[0]] = antes[x[1]] = p.HORA;
        var otro = ocupado[f + '|' + p.HORA + '|' + p.ID_CAMPO];
        if (otro) choques.push(fecha(f, true) + ' a las ' + p.HORA + ' en ' + nomCampo(p.ID_CAMPO) + ' (' + ((M.ligas.filter(function (q) { return q.ID === otro.ID_LIGA; })[0] || {}).NOMBRE || 'otra liga') + ')');
        return p;
      }).filter(Boolean);
      // T0832 · el partido de quien no puede ese día sale de la jornada y espera a la semana para recuperar
      var movidos = choca(partidos.map(function (p) { return [p.LOCAL, p.VISITANTE]; }), f) ? partidos.filter(function (p) { return np[f][p.LOCAL] || np[f][p.VISITANTE]; }) : [];
      if (movidos.length) { partidos = partidos.filter(function (p) { return movidos.indexOf(p) < 0; }); movidos.forEach(function (p) { pend.push({ p: p, j: j, fecha: f }); }); }
      r.jornadas.push({ n: j + 1, fecha: f, partidos: partidos, descansa: eqs.filter(function (e) { return !juegan[e]; }), movidos: movidos });
      r.partidos = r.partidos.concat(partidos);
      f = sumarDias(f, 7);
      if (cada && (j + 1) % cada === 0 && j + 1 < total) {
        var sal = { fecha: f, motivo: 'Descanso para recuperar', recuperar: true, partidos: [] };
        if (pend.length) pend = recuperarEn(sal, pend);
        r.saltados.push(sal); f = sumarDias(f, 7);
      }
    }
    // T0832 · lo que no ha cabido en ninguna semana para recuperar se queda en su día (con el hueco que tenía)
    var noCaben = pend.map(function (x) { var jj = r.jornadas[x.j]; jj.partidos.push(x.p); jj.movidos.splice(jj.movidos.indexOf(x.p), 1); r.partidos.push(x.p); return x; });
    function recuperarEn(sal, lista) {
      var fr = sal.fecha, juega = {}, libres = deEse(fr).filter(function (h) { return campoAbierto(M, temp, h.ID_CAMPO, fr, h.HORA, mins) && !ocupado[fr + '|' + hora(h.HORA) + '|' + h.ID_CAMPO]; });
      return lista.filter(function (x) {
        var p = x.p, mio = libres.filter(function (h) { return h.ID === p.ID_HUECO; })[0] || libres[0];
        if (!mio || juega[p.LOCAL] || juega[p.VISITANTE] || (np[fr] && (np[fr][p.LOCAL] || np[fr][p.VISITANTE]))) return true;
        libres.splice(libres.indexOf(mio), 1); juega[p.LOCAL] = juega[p.VISITANTE] = 1;
        var arb = mio.ID_ARBITRO || '';
        if (arb && !arbitroPuede(M, arb, fr, mio.HORA)) arb = '';
        p.FECHA = fr; p.HORA = hora(mio.HORA); p.ID_CAMPO = mio.ID_CAMPO; p.ID_HUECO = mio.ID; p.ID_ARBITRO = arb;
        sal.partidos.push(p); r.partidos.push(p);
        return false;
      });
    }
    var ultima = r.jornadas.length ? r.jornadas[r.jornadas.length - 1].fecha : '';
    if (fin && ultima > fin) r.problemas.push('No cabe: la última jornada sería el ' + fecha(ultima) + ' y la competición acaba el ' + fecha(fin) + '.');
    // T0469 · La fase final va con el calendario: las dos semanas siguientes, en sus horarios y atada a los puestos (ligas.crear_fase).
    if (ultima && eqs.length >= 2) {
      var ff = faseFinal(eqs.length, ultima, dia, cal, r.jornadas.length);
      ff.semanas.forEach(function (sm) {
        var abiertos2 = deEse(sm.fecha).filter(function (h) { return campoAbierto(M, temp, h.ID_CAMPO, sm.fecha, h.HORA, mins); });
        if (abiertos2.length < sm.cruces.length) r.problemas.push('La fase final del ' + fecha(sm.fecha) + ' necesita ' + pl(sm.cruces.length, 'horario', 'horarios') + ' y hay ' + abiertos2.length + ' abiertos.');
        sm.partidos = sm.cruces.map(function (x, k) {
          var h = abiertos2[k]; if (!h) return null;
          var arb = h.ID_ARBITRO || '';
          if (arb && !arbitroPuede(M, arb, sm.fecha, h.HORA)) arb = '';
          return { FECHA: sm.fecha, HORA: hora(h.HORA), ID_CAMPO: h.ID_CAMPO, ID_HUECO: h.ID, ID_ARBITRO: arb, JORNADA: sm.jornada, FASE: x.fase, RONDA: x.ronda, PUESTO_LOCAL: x.l || '', PUESTO_VISITANTE: x.v || '', ref: x };
        }).filter(Boolean);
      });
      r.fase = ff;
      var ultFase = ff.semanas.length ? ff.semanas[ff.semanas.length - 1].fecha : '';
      if (fin && ultFase > fin) r.problemas.push('No cabe la fase final: acabaría el ' + fecha(ultFase) + ' y la competición acaba el ' + fecha(fin) + '.');
    }
    if (choques.length) r.problemas.push(pl(choques.length, 'campo ya está ocupado', 'campos ya están ocupados') + ' por otra liga: ' + choques.slice(0, 3).join(', ') + (choques.length > 3 ? ' y ' + (choques.length - 3) + ' más' : '') + '.');
    Object.keys(cerrados).forEach(function (k) {
      var fs = cerrados[k];
      r.avisos.push({ t: k + ' cerrado ' + (fs.length === 1 ? 'el ' + fecha(fs[0], true) : 'del ' + fecha(fs[0], true) + ' al ' + fecha(fs[fs.length - 1], true)),
        d: (fs.length === 1 ? 'Su partido de esa jornada va' : 'Sus partidos de esas ' + fs.length + ' jornadas van') + ' al siguiente horario libre.' });
    });
    Object.keys(sinArb).forEach(function (a) {
      var fs = sinArb[a], ap = (M.ixStaff[a] || {}).APODO || a;
      r.avisos.push({ t: ap + ' no puede ' + (fs.length === 1 ? 'el ' + fecha(fs[0], true) : pl(fs.length, 'día', 'días')), d: pl(fs.length, 'partido sale', 'partidos salen') + ' sin árbitro: ponlo luego en Ligas.' });
    });
    // T0832 · cómo ha quedado cada equipo que no puede algún día
    var npEq = {};
    Object.keys(np).forEach(function (fe) { Object.keys(np[fe]).forEach(function (e) { (npEq[e] = npEq[e] || []).push(fe); }); });
    var primera = r.jornadas.length ? r.jornadas[0].fecha : '', ultimaJ = r.jornadas.length ? r.jornadas[r.jornadas.length - 1].fecha : '';
    var enLaLiga = function (fe) { return fe >= primera && fe <= ultimaJ; };
    var unir = function (l) { return l.length > 1 ? l.slice(0, -1).join(', ') + ' y ' + l[l.length - 1] : l[0] || ''; };
    var rival = function (p, e) { return nomEq[p.LOCAL === e ? p.VISITANTE : p.LOCAL] || ''; };
    Object.keys(npEq).sort().forEach(function (e) {
      var fs = npEq[e].filter(enLaLiga).sort(), nc = noCaben.filter(function (x) { return x.p.LOCAL === e || x.p.VISITANTE === e; });
      if (!fs.length) return;
      var mov = [], movF = [];
      r.jornadas.forEach(function (jj) { jj.movidos.forEach(function (p) { if ((p.LOCAL === e || p.VISITANTE === e) && npEq[e].indexOf(jj.fecha) >= 0) { movF.push(jj.fecha); mov.push('el del ' + fecha(jj.fecha, true) + ' va al ' + fecha(p.FECHA, true) + ', contra ' + rival(p, e)); } }); });
      var bien = fs.filter(function (fe) { return !nc.some(function (x) { return x.fecha === fe; }); }), descansan = bien.filter(function (fe) { return movF.indexOf(fe) < 0; });
      if (bien.length) r.bien.push({ t: (nomEq[e] || e) + ', sin partido el ' + unir(bien.map(function (fe) { return fecha(fe, true); })),
        d: [mov.length ? (mov.length === 1 ? 'Su partido ' + mov[0].slice(3) + ', en la semana para recuperar.' : 'En las semanas para recuperar: ' + unir(mov) + '.') : '',
            descansan.length ? 'Descansan el ' + unir(descansan.map(function (fe) { return fecha(fe, true); })) + '.' : ''].filter(Boolean).join(' ') });
      nc.forEach(function (x) {
        r.avisos.push({ t: (nomEq[e] || e) + ' juegan el ' + fecha(x.fecha, true) + ' aunque no pueden', d: 'No cabe en ninguna semana para recuperar: si no pueden, aplazan ese partido con su carta.' });
      });
    });
    Object.keys(deMas).sort().forEach(function (e) {
      var no = deMas[e].filter(enLaLiga).sort(), si2 = (npEq[e] || []).filter(enLaLiga).sort();
      if (!no.length) return;
      var lista = function (l) { return unir(l.map(function (fe) { return 'el ' + fecha(fe, true); })); };
      r.avisos.push(si2.length ? { t: (nomEq[e] || e) + ' piden ' + (si2.length + no.length) + ' días: caben ' + si2.length, d: 'Cuentan ' + lista(si2) + '. ' + lista(no).replace(/^e/, 'E') + ', no: si no pueden, aplazan con su carta.' }
        : { t: (nomEq[e] || e) + ' no pueden ' + lista(no), d: 'Se apuntaron con el calendario ya hecho o pasan de los que caben: si no pueden, aplazan con su carta.' });
    });
    var sinA = r.huecos.filter(function (h) { return h.USA && !h.ID_ARBITRO; }).length;
    if (sinA) r.avisos.push({ t: pl(sinA, 'horario sin árbitro', 'horarios sin árbitro'), d: 'Sus partidos salen sin árbitro: ponlo en el horario (paso Ligas) antes de guardar, o luego en Ligas.' });
    if (porJ && alEmpezar.length > porJ) r.bien.push({ t: pl(alEmpezar.length - porJ, 'horario libre', 'horarios libres') + ' cada jornada', d: 'Para recuperar aplazados.' });
    // T0898 · Nadie a la última hora dos jornadas seguidas; si no se ha podido evitar, se dice quién y cuándo.
    if (ultH && r.jornadas.length > 2) {
      var repiten = [];
      eqs.forEach(function (e) {
        var js = [];
        r.jornadas.forEach(function (jj, i) {
          var tarde = function (q) { return q && q.partidos.some(function (x) { return x.HORA === ultH && (x.LOCAL === e || x.VISITANTE === e); }); };
          if (i && tarde(jj) && tarde(r.jornadas[i - 1])) js.push(r.jornadas[i - 1].n + ' y ' + jj.n);
        });
        if (js.length) repiten.push((nomEq[e] || e) + ' (jornadas ' + js.join(', ') + ')');
      });
      if (!repiten.length) r.bien.push({ t: 'Horas que rotan', d: 'Nadie juega a las ' + ultH + ' dos jornadas seguidas.' });
      else r.avisos.push({ t: pl(repiten.length, 'equipo juega', 'equipos juegan') + ' a las ' + ultH + ' dos jornadas seguidas',
        d: 'Con estos cruces no se ha podido evitar: ' + repiten.slice(0, 3).join(', ') + (repiten.length > 3 ? ' y ' + (repiten.length - 3) + ' más' : '') + '.' });
    }
    var fs2 = r.fase ? r.fase.semanas.map(function (sm) { return fecha(sm.fecha, true); }) : [], acaba = r.fase && r.fase.semanas.length ? r.fase.semanas[r.fase.semanas.length - 1].fecha : ultima;
    if (ultima) r.bien.push({ t: 'Acaba el ' + fecha(acaba, true), d: (fs2.length ? 'La liga, el ' + fecha(ultima, true) + '; la fase final, el ' + fs2.join(' y el ') + '. ' : '') + (fin ? 'Antes del final de la competición (' + fecha(fin, true) + ').' : '') });
    r.vueltas = vueltas;
    return r;
  }
  /** Los partidos del calendario como los guarda la base (temporada_calendario), con los de la fase final (T0469). */
  function paraGuardar(g) {
    var fase = [];
    ((g.fase || {}).semanas || []).forEach(function (sm) { fase = fase.concat(sm.partidos); });
    return g.partidos.map(function (p) { return { jornada: p.JORNADA, fecha: p.FECHA, hora: p.HORA, campo: p.ID_CAMPO, hueco: p.ID_HUECO, arbitro: p.ID_ARBITRO || null, local: p.LOCAL, visitante: p.VISITANTE }; })
      .concat(fase.map(function (p) {
        return { jornada: p.JORNADA, fecha: p.FECHA, hora: p.HORA, campo: p.ID_CAMPO, hueco: p.ID_HUECO, arbitro: p.ID_ARBITRO || null, fase: p.FASE, ronda: p.RONDA,
          puesto_local: p.PUESTO_LOCAL || null, puesto_visitante: p.PUESTO_VISITANTE || null };
      }));
  }
  /** ¿Se ha empezado a jugar el calendario de una liga? (como temporada.empezada de la base) */
  function empezada(M, liga, hoy1) {
    return M.partidos.some(function (p) { return p.ID_LIGA === liga && (p.ESTADO !== 'Programado' || p.GOLES_LOCAL !== '' && p.GOLES_LOCAL != null || p.FECHA < (hoy1 || hoy())); });
  }

  /** ¿Vale un correo para mandarlo? (como la base, inscribir.email_ok) */
  function correoOk(e) { return /^[^\]@\s"'<>()[,;:]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/.test(String(e || '')); }
  /** Avisar a las capitanas de una liga cerrada (L50 y L51): { equipos, avisados, sinCorreo, sinGrupo, hecho }. */
  function avisarLiga(M, l) {
    var eqs = M.insc.filter(function (i) { return i.ID_LIGA === l.ID && i.ESTADO !== 'Baja'; }).map(function (i) {
      var cap = M.capitanas[i.ID] || {};
      return { ID: i.ID, nombre: i.NOMBRE_EQUIPO, avisado: si(i.AVISO_LIGA_ENVIADO), grupo: si(i.GRUPO_CREADO), capitana: cap.A_QUIEN || cap.NOMBRE || '', enGrupo: cap.VIA === 'Grupo', tel: cap.TELEFONO || '', correo: correoOk(cap.EMAIL) };
    }).sort(function (a, b) { return String(a.nombre).localeCompare(String(b.nombre), 'es'); });
    var av = eqs.filter(function (e) { return e.avisado; }), sinG = eqs.filter(function (e) { return !e.grupo; });
    return { equipos: eqs, avisados: av, faltan: eqs.filter(function (e) { return !e.avisado && e.correo; }), sinCorreo: eqs.filter(function (e) { return !e.avisado && !e.correo; }),
      sinGrupo: sinG, hecho: eqs.length > 0 && av.length === eqs.length && !sinG.length };
  }
  /** El mensaje de WhatsApp para una capitana que no recibe el correo. */
  function mensajeLiga(e, l, c) {
    return 'Hola, ' + (String(e.capitana).split(' ')[0] || '') + '. ' + e.nombre + ' jugará en ' + l.NOMBRE + ', los ' + String(l.DIA_SEMANA).toLowerCase() +
      '. La primera jornada es el ' + fecha(l.FECHA_INICIO || c.FECHA_INICIO) + '. Konamigas';
  }
  /** Los colores de una liga (L52 y L53): { equipos, con, sin, colores (los del catálogo de su modelo), faltan (colores), iguales }. */
  function coloresLiga(M, l) {
    var mc = M.modComp.filter(function (x) { return x.ID_COMPETICION === l.ID_COMPETICION; })[0];
    var cols = mc ? M.catalogo.filter(function (x) { return x.ID_MODELO === mc.ID_MODELO && si(x.ACTIVO); }).map(function (x) { return x.ID_COLOR; }).filter(function (x, i, a) { return x && a.indexOf(x) === i; }) : [];
    var eqs = M.insc.filter(function (i) { return i.ID_LIGA === l.ID && i.ESTADO !== 'Baja'; });
    var por = {}; eqs.forEach(function (i) { if (i.ID_COLOR) (por[i.ID_COLOR] = por[i.ID_COLOR] || []).push(i.NOMBRE_EQUIPO); });
    return { equipos: eqs.length, con: eqs.filter(function (i) { return i.ID_COLOR; }).length, sin: eqs.filter(function (i) { return !i.ID_COLOR; }),
      colores: cols.length, sinModelo: !mc, iguales: Object.keys(por).filter(function (k) { return por[k].length > 1; }).map(function (k) { return { color: k, equipos: por[k] }; }) };
  }
  /** Los días sin partidos que ya tienen partidos programados (L30): [{ fecha, motivo, n, ligas: [{ id, nombre, n, jornada }] }]. */
  function diasConPartidos(M, temp) {
    var marcados = {}; M.cal.forEach(function (x) { if ((si(x.FESTIVO) || si(x.DESCANSO)) && (!temp || (x.FECHA >= temp.FECHA_INICIO && x.FECHA <= temp.FECHA_FIN))) marcados[x.FECHA] = x; });
    var por = {};
    M.partidos.forEach(function (p) {
      if (!marcados[p.FECHA] || ['Programado', 'Libre'].indexOf(p.ESTADO) < 0) return;
      var d = por[p.FECHA] = por[p.FECHA] || { fecha: p.FECHA, motivo: marcados[p.FECHA].MOTIVO, n: 0, ligas: {} };
      d.n++;
      var x = d.ligas[p.ID_LIGA] = d.ligas[p.ID_LIGA] || { id: p.ID_LIGA, nombre: ((M.ligas.filter(function (q) { return q.ID === p.ID_LIGA; })[0]) || {}).NOMBRE || p.ID_LIGA, n: 0, jornada: p.JORNADA };
      x.n++;
    });
    return Object.keys(por).sort().map(function (k) { var d = por[k]; d.ligas = Object.keys(d.ligas).map(function (i) { return d.ligas[i]; }); return d; });
  }
  /** Los partidos de cada día de la temporada: { fecha: [{ liga, nombre, n, jornada }] } (Fechas, L29). */
  function partidosPorDia(M, temp) {
    var ligas = {}; M.ligas.forEach(function (l) { var c = M.ixComp[l.ID_COMPETICION]; if (c && c.ID_TEMPORADA === temp.ID) ligas[l.ID] = l; });
    var por = {};
    M.partidos.forEach(function (p) {
      if (!ligas[p.ID_LIGA] || p.ESTADO === 'Anulado') return;
      var d = por[p.FECHA] = por[p.FECHA] || {}, x = d[p.ID_LIGA] = d[p.ID_LIGA] || { liga: p.ID_LIGA, nombre: ligas[p.ID_LIGA].NOMBRE, n: 0, jornada: p.JORNADA };
      x.n++;
    });
    var out = {}; Object.keys(por).forEach(function (f) { out[f] = Object.keys(por[f]).map(function (k) { return por[f][k]; }); });
    return out;
  }
  /**
   * El estado de una liga para la vista Semana (L62): { c: 'co' | 'pr' | 'bl', texto, gestor, confirmados, plazas, horarios,
   * calendario, inicio }. Verde, en marcha; naranja, le falta algo; rojo, solo si no está en marcha (sin equipos ni horarios).
   */
  function estadoLiga(M, l) {
    var c = M.ixComp[l.ID_COMPETICION] || {}, eqs = M.insc.filter(function (i) { return i.ID_LIGA === l.ID && i.ESTADO !== 'Baja'; });
    var conf = eqs.filter(function (i) { return i.ESTADO === 'Confirmada'; }).length, hs = vigentes(M, l).length;
    var id = ideal(hs, c.PARTIDOS_EQUIPO), np = M.partidos.filter(function (p) { return p.ID_LIGA === l.ID; }).length;
    var x = { gestor: (M.ixStaff[l.ID_GESTOR] || {}).APODO || '', equipos: eqs.length, confirmados: conf, plazas: id ? id.equipos : null, horarios: hs, partidos: np,
      cerrada: !!l.FECHA_CIERRE, inicio: l.FECHA_INICIO || c.FECHA_INICIO || '', c: 'co', texto: 'En marcha' };
    if (porGrupos(c)) { if (!x.cerrada) { x.c = 'pr'; x.texto = 'Sin sortear'; } else if (!np) { x.c = 'pr'; x.texto = 'Sin calendario'; } return x; }
    if (!eqs.length && !hs.length) { x.c = 'bl'; x.texto = 'Sin equipos ni horarios'; return x; }
    var falta = !hs ? 'Sin horarios' : id && eqs.length > id.equipos ? eqs.length + ' y caben ' + id.equipos : !id && entero(c.PARTIDOS_EQUIPO) ? 'Faltan horarios'
      : eqs.length - conf ? pl(eqs.length - conf, 'por confirmar', 'por confirmar') : !x.cerrada ? 'Sin cerrar' : !np && SIN_GENERAR.indexOf(c.TIPO) < 0 ? 'Sin calendario' : !l.ID_GESTOR ? 'Sin gestor' : '';
    if (falta) { x.c = 'pr'; x.texto = falta; }
    return x;
  }
  /**
   * Lo que no cuadra de las ligas de una competición, cada cosa con lo que la arregla (L61): [{ t, d, que, liga }] (que:
   * 'repartir', 'jornadas', 'horarios').
   */
  function enJuego(M, comp) {
    var c = M.ixComp[comp] || {}, out = [], grupos = {}, orden1 = [], fr = franjas(M, c.ID_TEMPORADA), h1 = M.hoy || hoy();
    M.ligas.filter(function (l) { return l.ID_COMPETICION === comp && !porGrupos(c); }).sort(function (a, b) { return DIAS.indexOf(a.DIA_SEMANA) - DIAS.indexOf(b.DIA_SEMANA) || entero(a.NIVEL) - entero(b.NIVEL); }).forEach(function (l) {
      var hs = vigentes(M, l), id = ideal(hs.length, c.PARTIDOS_EQUIPO);
      var n = M.insc.filter(function (i) { return i.ID_LIGA === l.ID && i.ESTADO === 'Confirmada'; }).length;
      if (id && n > id.equipos) out.push({ t: l.NOMBRE + ': ' + n + ' confirmados y caben ' + id.equipos, d: 'Con ' + pl(hs.length, 'horario', 'horarios') + ' y ' + c.PARTIDOS_EQUIPO + ' partidos por equipo', que: 'repartir', liga: l.ID });
      var esp = n >= 2 ? (function () { var v = id ? id.vueltas : 1; return v * (n % 2 ? n : n - 1); })() : 0;
      if (entero(l.NUM_JORNADAS) && esp && entero(l.NUM_JORNADAS) !== esp) out.push({ t: l.NOMBRE + ' dice ' + l.NUM_JORNADAS + ' jornadas y le salen ' + esp, d: pl(n, 'equipo', 'equipos') + (id && id.vueltas === 2 ? ' a dos vueltas' : ' a una vuelta'), que: 'jornadas', liga: l.ID, valor: esp });
      M.huecos.filter(function (h) { return h.ID_LIGA === l.ID && (!h.FECHA_HASTA || h.FECHA_HASTA >= h1); }).forEach(function (h) {
        var no = noCabe(M, h, l, fr), f = no && no.t;
        if (!f) return;
        // Juntos los del mismo campo y el mismo motivo: con 14 ligas, uno por horario sería una pared de avisos.
        var k = h.ID_CAMPO + '|' + f, g = grupos[k];
        if (!g) { g = grupos[k] = { campo: h.ID_CAMPO, motivo: f, desde: no.desde, n: 0, ligas: [], liga: l.ID }; orden1.push(k); }
        g.n++; if (g.ligas.indexOf(l.NOMBRE) < 0) g.ligas.push(l.NOMBRE);
      });
    });
    orden1.forEach(function (k) {
      var g = grupos[k], nom = (M.ixCampos[g.campo] || {}).NOMBRE || g.campo, fuera = /no está en la temporada/.test(g.motivo);
      out.push({ t: fuera ? nom + ' no está contratado en la temporada' : nom + ': ' + g.motivo.charAt(0).toLowerCase() + g.motivo.slice(1),
        d: pl(g.n, 'horario', 'horarios') + ' de ' + g.ligas.slice(0, 3).join(', ') + (g.ligas.length > 3 ? ' y ' + (g.ligas.length - 3) + ' más' : ''), que: fuera ? 'campos' : 'horarios', liga: g.liga, desde: g.desde });
    });
    return out;
  }
  /**
   * El cuadrante de una fecha («Una semana», L37 y L63): los campos de la temporada en columnas y las horas hacia abajo, con lo que
   * da cada campo ese día, los horarios que valen y sus partidos. { campos: [{ id, nombre, sitio }], horas: [hh:mm],
   * celda(hora, campo) → { hueco, liga, abierto, partido } }. Lo de toda la temporada va por periodos (diaPeriodo, T0311).
   */
  function cuadrante(M, temp, fechaX) {
    var dia = diaSemana(fechaX), ligas = {};
    M.ligas.forEach(function (l) { var c = M.ixComp[l.ID_COMPETICION]; if (c && c.ID_TEMPORADA === temp && l.DIA_SEMANA === dia && (!c.FECHA_INICIO || c.FECHA_INICIO <= fechaX) && (!c.FECHA_FIN || fechaX <= c.FECHA_FIN)) ligas[l.ID] = l; });
    var hs = M.huecos.filter(function (h) { return ligas[h.ID_LIGA] && h.DIA_SEMANA === dia && rige(h, fechaX); });
    var partidos = M.partidos.filter(function (p) { return p.FECHA === fechaX && ['Anulado', 'Aplazado', 'Suspendido'].indexOf(p.ESTADO) < 0 && p.ID_CAMPO && p.HORA; });
    var mins = 45; Object.keys(ligas).forEach(function (k) { mins = entero(ligas[k].MINUTOS_PARTIDO) || mins; });
    var horas = hs.concat(partidos).map(function (h) { return hora(h.HORA); }).filter(function (x, i, a) { return a.indexOf(x) === i; }).sort();
    return { dia: dia, campos: camposDia(M, temp, dia, hs.concat(partidos).map(function (h) { return h.ID_CAMPO; })), horas: horas, ligas: ligas, minutos: mins,
      celda: function (hh, cid) {
        var de = function (l) { return l.filter(function (x) { return hora(x.HORA) === hh && x.ID_CAMPO === cid; })[0] || null; }, h = de(hs);
        return { hueco: h, liga: h ? ligas[h.ID_LIGA] : null, partido: de(partidos),
          abierto: M.ct.some(function (x) { return x.ID_TEMPORADA === temp && x.ID_CAMPO === cid && x.ESTADO !== 'Descartado'; }) && campoAbierto(M, temp, cid, fechaX, hh, mins) };
      } };
  }
  /** Los campos que salen un día de la semana: los de la temporada que dan alguna hora ese día y los usados (también uno sin contratar,
   *  que sale marcado). todos: los de la temporada, den o no horas (para marcar lo que dan). [{ id, ct, nombre, sitio, fuera }]. */
  function camposDia(M, temp, dia, usados, todos) {
    var cts = M.ct.filter(function (x) { return x.ID_TEMPORADA === temp && x.ESTADO !== 'Descartado'; });
    var ids = cts.filter(function (ct) { return todos || usados.indexOf(ct.ID_CAMPO) >= 0 || M.disp.some(function (d) { return d.ID_CAMPO_TEMPORADA === ct.ID && d.DIA_SEMANA === dia; }); }).map(function (ct) { return ct.ID_CAMPO; });
    usados.forEach(function (id) { if (ids.indexOf(id) < 0) ids.push(id); });
    return ids.map(function (id) {
      var ct = cts.filter(function (x) { return x.ID_CAMPO === id; })[0], c = M.ixCampos[id] || {}, i = M.ixIns[c.ID_INSTALACION] || {};
      return { id: id, ct: ct || null, nombre: c.NOMBRE || id, sitio: i.NOMBRE_CORTO || i.NOMBRE || '', fuera: !ct };
    }).sort(function (a, b) { return String(a.sitio + a.nombre).localeCompare(String(b.sitio + b.nombre), 'es'); });
  }
  /** T0909 · Los orígenes de una incluida: los nombres de las competiciones de las que salen sus equipos, { todos, aMano }
   *  (los de «Todos» se traen con un botón; Campeones, No campeones y Manual, no). Vacíos si la competición se paga aparte. */
  function origenesDe(c, M) {
    var r = { todos: [], aMano: [] };
    if (!si(c.INCLUIDA)) return r;
    var ix = {}; (M.comps || []).forEach(function (x) { ix[x.ID] = x; });
    (M.origen || []).filter(function (o) { return o.ID_COMPETICION === c.ID && ix[o.ID_COMPETICION_ORIGEN]; })
      .sort(function (a, b) { return orden(ix[a.ID_COMPETICION_ORIGEN].FECHA_INICIO, ix[b.ID_COMPETICION_ORIGEN].FECHA_INICIO); })
      .forEach(function (o) { var x = ix[o.ID_COMPETICION_ORIGEN], n = x.NOMBRE_COMERCIAL || x.NOMBRE; (o.CRITERIO === 'Todos' ? r.todos : r.aMano).push(o.CRITERIO === 'Todos' ? n : n + ' (' + String(o.CRITERIO).toLowerCase() + ')'); });
    return r;
  }
  /** T0909 · Lo que dice el aviso tras traer los equipos (lo que devuelve temporada_traer_equipos). */
  function textoTraidos(r) {
    r = r || {};
    var n = +r.equipos || 0, ya = +r.ya || 0, am = (r.a_mano || []).map(function (x) { return x.competicion + ' (' + String(x.criterio).toLowerCase() + ')'; });
    var t = n ? 'Traídos ' + pl(n, 'equipo', 'equipos') + ' con ' + pl(+r.jugadoras || 0, 'jugadora', 'jugadoras') + (ya ? '; ' + (ya === 1 ? '1 ya estaba' : ya + ' ya estaban') : '')
      : ya ? 'Ya estaban todos: ' + pl(ya, 'equipo', 'equipos') : 'No hay equipos que traer';
    return t + (am.length ? '. ' + am.join(', ') + ', a mano' : '');
  }

  /** Lo que falta en cada paso de después de preparar (T0818): { inscribir, repartir, avisar, colores, calendario, enjuego }, cada uno
   *  { ok, texto, toca, boton }. T1212: «toca» es lo que hay que hacer ya; vacío y sin ok, aún no se puede (espera a otro paso).
   *  T0864: los de Inscribir a Calendario, también en hoy.pasos de la base, con el mismo «toca»: si cambia uno, allí también. */
  function pasosDespues(c, M) {
    var ligas = M.ligas.filter(function (l) { return l.ID_COMPETICION === c.ID && !esElim(l); }), ins = M.insc.filter(function (i) { return i.ID_COMPETICION === c.ID && i.ESTADO !== 'Baja'; });
    var sinSenal = ins.filter(function (i) { return i.ESTADO !== 'Confirmada'; }).length, sinLiga = ins.filter(function (i) { return !i.ID_LIGA; }).length;
    var cerradas = ligas.filter(function (l) { return l.FECHA_CIERRE; });
    var av = cerradas.map(function (l) { return avisarLiga(M, l); }), nAv = av.reduce(function (t, x) { return t + x.avisados.length; }, 0), nEq = av.reduce(function (t, x) { return t + x.equipos.length; }, 0);
    var nGr = av.reduce(function (t, x) { return t + x.sinGrupo.length; }, 0);
    var col = cerradas.map(function (l) { return coloresLiga(M, l); }), nCon = col.reduce(function (t, x) { return t + x.con; }, 0), nCol = col.reduce(function (t, x) { return t + x.equipos; }, 0);
    var sinModelo = col.some(function (x) { return x.sinModelo; }), avisoCol = col.some(function (x) { return x.iguales.length || x.sinModelo || x.colores < x.equipos; });
    var genera = SIN_GENERAR.indexOf(c.TIPO) < 0, conPartidos = function (l) { return M.partidos.some(function (p) { return p.ID_LIGA === l.ID; }); }, conCal = ligas.filter(conPartidos).length;
    var ej = enJuego(M, c.ID);
    // T0820 · Por grupos: Sortear en vez de Repartir y un solo calendario para todo.
    var kopa = porGrupos(c), conf = ins.filter(function (i) { return i.ESTADO === 'Confirmada'; }).length, todasC = M.ligas.filter(function (l) { return l.ID_COMPETICION === c.ID; });
    var nK = M.partidos.filter(function (p) { return todasC.some(function (l) { return l.ID === p.ID_LIGA; }); }).length, gCerr = ligas.length > 1 && cerradas.length === ligas.length && todasC.some(esElim);
    var nEsp = num(((M.avisos || {})[c.ID] || {}).POR_AVISAR) || 0; // T1198 · las que esperan a que abriera: lo primero, antes de que se llene
    var og = origenesDe(c, M), espera = kopa ? 'Cuando estén los grupos' : 'Cuando haya ligas cerradas';
    return {
      // T0909 · Una incluida no tiene inscripción: sus equipos se traen de su origen.
      inscribir: si(c.INCLUIDA) ? { ok: ins.length > 0, texto: (ins.length ? pl(ins.length, 'equipo', 'equipos') : 'Sin equipos aún') +
          (og.aMano.length ? '; ' + og.aMano.join(', ') + ', a mano' : !og.todos.length ? '; falta de dónde salen' : ''),
          toca: ins.length ? '' : og.todos.length ? 'Traer los equipos de ' + og.todos.join(' y ') : og.aMano.length ? 'Apuntar los equipos' : 'Decir de dónde salen sus equipos',
          boton: og.todos.length ? 'Traerlos' : og.aMano.length ? 'Ver los equipos' : 'Editar', va: og.todos.length ? 'traer' : og.aMano.length ? '' : 'editar' }
      // T0871 · Oculta en la web: nadie se puede inscribir, así que es lo primero que dice.
        : si(c.OCULTA_WEB) ? { ok: false, texto: 'No sale en konamigas.com' + (ins.length ? '; ' + pl(ins.length, 'equipo', 'equipos') : ''), toca: 'Enseñarla en konamigas.com', boton: 'Editar', va: 'editar' }
        : nEsp ? { ok: false, texto: (ins.length ? pl(ins.length, 'equipo', 'equipos') : 'Nadie inscrito aún') + '; ' + pl(nEsp, 'persona la espera', 'personas la esperan'),
          toca: 'Avisar a ' + pl(nEsp, 'persona que la espera', 'personas que la esperan'), boton: 'Avisar', va: 'esperan' }
        : { ok: ins.length > 0 && !sinSenal, texto: !ins.length ? 'Nadie inscrito aún' : pl(ins.length, 'equipo', 'equipos') + (sinSenal ? ', ' + sinSenal + (num(c.SENAL) > 0 ? ' sin pagar la señal' : ' por confirmar') : ', todos confirmados'),
          toca: !sinSenal ? '' : (num(c.SENAL) > 0 ? 'Cobrar la señal a ' : 'Confirmar ') + pl(sinSenal, 'equipo', 'equipos'), boton: 'Ver los equipos', va: num(c.SENAL) > 0 ? 'cobros' : '' },
      repartir: kopa ? { ok: gCerr && !sinLiga, texto: gCerr ? pl(ligas.length, 'grupo cerrado', 'grupos cerrados') + (sinLiga ? '; ' + pl(sinLiga, 'equipo sin grupo', 'equipos sin grupo') : '') : conf ? pl(conf, 'equipo', 'equipos') + ' por sortear' : 'Cuando haya equipos confirmados',
          toca: gCerr ? (sinLiga ? 'Dar grupo a ' + pl(sinLiga, 'equipo', 'equipos') : '') : conf ? 'Sortear los grupos' : '', boton: gCerr ? 'Dar grupo' : 'Sortear' }
        : { ok: ligas.length > 0 && cerradas.length === ligas.length && !sinLiga, texto: !ligas.length ? 'Cuando estén las ligas' : cerradas.length + ' de ' + pl(ligas.length, 'liga cerrada', 'ligas cerradas') + (sinLiga ? '; ' + pl(sinLiga, 'equipo sin liga', 'equipos sin liga') : ''),
          toca: !ligas.length || !ins.length ? '' : cerradas.length < ligas.length ? 'Repartir los equipos en ligas' : sinLiga ? 'Dar liga a ' + pl(sinLiga, 'equipo', 'equipos') : '', boton: cerradas.length < ligas.length ? 'Repartir' : 'Dar liga' },
      avisar: { ok: cerradas.length > 0 && nAv === nEq && !nGr, texto: !cerradas.length ? espera : nAv + ' de ' + nEq + ' avisadas' + (nGr ? '; ' + pl(nGr, 'grupo', 'grupos') + ' de WhatsApp por crear' : ''),
        toca: nAv < nEq ? 'Avisar a ' + pl(nEq - nAv, 'capitana', 'capitanas') : nGr ? 'Crear ' + pl(nGr, 'grupo', 'grupos') + ' de WhatsApp' : '', boton: nAv < nEq ? 'Avisar' : 'Ver los grupos' },
      colores: { ok: cerradas.length > 0 && nCon === nCol && !avisoCol, texto: !cerradas.length ? espera : nCon + ' de ' + nCol + ' con color' + (sinModelo ? '; sin modelo de camiseta' : avisoCol ? '; ojo, faltan colores' : ''),
        toca: !cerradas.length ? '' : sinModelo ? 'Elegir el modelo de camiseta' : nCon < nCol ? 'Elegir el color de ' + pl(nCol - nCon, 'equipo', 'equipos') : avisoCol ? 'Arreglar los colores que faltan' : '', boton: 'Ver los colores' },
      calendario: kopa ? { ok: nK > 0, texto: nK ? pl(nK, 'partido', 'partidos') : gCerr ? 'Por sacar' : espera, toca: !nK && gCerr ? 'Sacar el calendario de partidos' : '', boton: 'Sacarlo' }
        : { ok: !genera || (ligas.length > 0 && conCal === ligas.length), texto: !genera ? 'Por eliminatorias, en Ligas' : !conCal && !cerradas.length ? espera : conCal + ' de ' + pl(ligas.length, 'liga', 'ligas') + ' con calendario',
          toca: genera && cerradas.some(function (l) { return !conPartidos(l); }) ? 'Sacar el calendario de partidos' : '', boton: 'Sacarlo' },
      enjuego: { ok: ligas.length > 0 && !ej.length, texto: ej.length ? pl(ej.length, 'cosa que no cuadra', 'cosas que no cuadran') : ligas.length ? 'Todo cuadra' : kopa ? 'Cuando estén los grupos' : 'Cuando estén las ligas', toca: ej.length ? 'Arreglar ' + pl(ej.length, 'cosa que no cuadra', 'cosas que no cuadran') : '', boton: 'Ver qué es' }
    };
  }

  /* ----- T1249 · las inscripciones de una competición, juntas ----- */

  /** '20 de enero' (con el año si no es el de h). */
  function diaMes(s, h) { var d = deIso(s); return d ? d.getDate() + ' de ' + MESES[d.getMonth()] + (h && String(s).slice(0, 4) !== String(h).slice(0, 4) ? ' de ' + d.getFullYear() : '') : ''; }
  function diasEntre(a, b) { var x = deIso(a), y = deIso(b); return x && y ? Math.round((y - x) / 864e5) : 0; }
  function empieza(c, h) {
    var n = diasEntre(h, c.FECHA_INICIO);
    if (!c.FECHA_INICIO) return '';
    return n < 0 ? 'Empezó el ' + diaMes(c.FECHA_INICIO, h) : n === 0 ? 'Empieza hoy' : 'Empieza el ' + diaSemana(c.FECHA_INICIO).toLowerCase() + ' ' + diaMes(c.FECHA_INICIO, h) + ', ' + (n === 1 ? 'mañana' : 'dentro de ' + n + ' días');
  }
  /** Los grupos de «Por lo que falta», en su orden: lo primero que reclamar, arriba. Los dos últimos, plegados. */
  var GRUPOS_INS = [['senal', 'Falta la señal'], ['confirmar', 'Por confirmar'], ['correo', 'No han confirmado su correo'], ['espera', 'En lista de espera'],
    ['precio', 'Sin precio todavía'], ['resto', 'Falta el pago final'], ['listo', 'Todo pagado']];
  function enPlaza(t) { return t.g !== 'correo' && t.g !== 'espera'; }
  /** «Venció hace 4 días», «Vence hoy», «Vence en 2 días»; con lejos, «Antes del 20 de enero». */
  function venceTxt(v, h, lejos) {
    var n = diasEntre(h, v);
    if (!v) return '';
    return n < 0 ? 'Venció hace ' + pl(-n, 'día', 'días') : n === 0 ? 'Vence hoy' : lejos ? 'Antes del ' + diaMes(v, h) : 'Vence en ' + pl(n, 'día', 'días');
  }
  /**
   * v: lo de temporada_inscripciones; c: su competición; h: hoy; ahora: en milisegundos. Devuelve { noches: [{ k, nombre, hay, quedan, pagadas,
   * deben, ocupan, esperan }], hay, quedan, equipos: [{ id, n, g, noche, arriba, abajo, tono… }], grupos: [{ k, titulo, sub, equipos }], dinero }.
   * No calcula ni plazas ni lo que se debe: lo dice la base. Aquí solo se agrupa y se escribe.
   */
  function inscritos(v, c, h, ahora) {
    var kopa = porGrupos(c), porDiaN = {};
    var noches = (v.noches || []).map(function (x) { var p = String(x.noche).split(' · '); porDiaN[p[0]] = (porDiaN[p[0]] || 0) + 1; return { k: x.noche, dia: p[0], sede: p.slice(1).join(' · '), hay: num(x.hay) || 0, quedan: num(x.quedan) || 0 }; });
    noches.forEach(function (x) { x.nombre = porDiaN[x.dia] > 1 && x.sede ? x.dia + ', ' + x.sede : x.dia; });
    noches.sort(function (a, b) { return DIAS.indexOf(a.dia) - DIAS.indexOf(b.dia) || orden(a.sede, b.sede); });
    var ix = indice(noches, 'k'), pideTxt = function (p) { return String(p || '').split(',').map(function (x) { return x.replace(/ \(lista de espera\)/, '').trim(); }).filter(Boolean).map(function (x) { return ix[x] ? ix[x].nombre : x.split(' · ')[0]; }).filter(function (x, i, a) { return a.indexOf(x) === i; }); };
    var eqs = (v.equipos || []).map(function (e) {
      var de = function (k) { return (e.debe || []).filter(function (d) { return d.tipo === k; })[0]; }, sen = de('senal'), res = de('resto'), cam = de('camisetas');
      var t = { id: e.id, n: e.nombre || '', noche: ix[e.noche] ? e.noche : '', pide: pideTxt(e.pide), liga: e.liga || '', inscrita: e.inscrita, jug: num(e.jugadoras) || 0, son: num(e.son) || 0,
        senal: num(e.senal) || 0, debe: (e.debe || []).reduce(function (a, d) { return a + num(d.importe); }, 0), cobrado: num(e.cobrado) || 0, sen: sen, res: res, cam: cam, sinPrecio: si(e.sin_precio), confirmada: e.estado === 'Confirmada' };
      var fin = res || cam;
      t.g = si(e.espera) ? 'espera' : sen ? 'senal' : !t.confirmada ? 'confirmar' : t.sinPrecio ? 'precio' : fin ? 'resto' : 'listo';
      t.cuando = t.noche ? ix[t.noche].nombre : t.liga || t.pide.join(' o ') || 'Sin noche';
      t.tarde = !!(sen && sen.vence && sen.vence < h) || (t.g === 'resto' && !!fin.vence && fin.vence < h);
      if (t.g === 'senal') { t.arriba = venceTxt(sen.vence, h); t.abajo = 'Señal, ' + euros(sen.importe) + (si(e.sin_senal) ? '; confirmado sin ella' : ''); }
      else if (t.g === 'confirmar') { t.arriba = 'Falta confirmarlo'; t.abajo = 'Se apuntó el ' + diaMes(e.inscrita, h); }
      else if (t.g === 'espera') { t.arriba = 'Se apuntó el ' + diaMes(e.inscrita, h); t.abajo = 'No paga nada hasta entrar'; }
      else if (t.g === 'precio') { t.arriba = 'Falta el precio'; t.abajo = 'Aún no se sabe qué debe'; }
      else if (t.g === 'resto') { t.arriba = venceTxt(fin.vence, h, true); t.abajo = (res ? 'Pago final' + (cam ? ' y camisetas' : '') : 'Camisetas') + ', ' + euros((res ? num(res.importe) : 0) + (cam ? num(cam.importe) : 0)); }
      else { t.arriba = 'Todo pagado'; t.abajo = ''; }
      t.tono = t.tarde ? 'mal' : t.g === 'listo' ? 'bien' : '';
      return t;
    });
    (v.sin_confirmar || []).forEach(function (x) {
      var hs = (Date.parse(x.caduca) - ahora) / 36e5, p = pideTxt(x.pide);
      if (hs <= 0) return;
      eqs.push({ id: x.id, n: x.nombre || 'Sin nombre', g: 'correo', noche: '', pide: p, cuando: p.join(' o ') || 'Sin noche', capitana: x.capitana || '', inscrita: String(x.creada || '').slice(0, 10), jug: 0, son: 0, debe: 0, cobrado: 0, horas: hs,
        arriba: 'El enlace caduca en ' + (hs < 1 ? 'menos de 1 hora' : pl(Math.floor(hs), 'hora', 'horas')), abajo: 'Capitana: ' + (x.capitana || 'sin nombre'), tono: hs < 12 ? 'ojo' : '' });
    });
    noches.forEach(function (x) {
      var suyos = eqs.filter(function (t) { return t.noche === x.k; }), dentro = suyos.filter(enPlaza);
      x.ocupan = dentro.length; x.deben = dentro.filter(function (t) { return t.sen; }).length; x.pagadas = x.ocupan - x.deben; x.esperan = suyos.length - x.ocupan;
      // Una plaza suelta es de quien antes se puso a esperar: la página de inscripciones ya no se la da a nadie más.
      suyos.filter(function (t) { return t.g === 'espera'; }).sort(function (a, b) { return orden(a.inscrita, b.inscrita); }).slice(0, Math.max(0, x.hay - x.ocupan)).forEach(function (t) { t.hayPlaza = true; t.arriba = 'Ya hay plaza'; t.abajo = 'Dásela en su ficha de Equipos'; t.tono = 'bien'; });
    });
    // Dentro de cada grupo, primero lo que antes vence; en la lista de espera, por orden de llegada.
    var clave = function (t) { return t.g === 'correo' ? t.horas : t.g === 'senal' ? t.sen.vence || '9' : t.g === 'resto' ? (t.res || t.cam).vence || '9' : t.g === 'espera' ? t.inscrita || '9' : ''; };
    var grupos = GRUPOS_INS.map(function (g) {
      var l = eqs.filter(function (t) { return t.g === g[0]; }).sort(function (a, b) { return orden(clave(a), clave(b)) || (g[0] === 'espera' ? 0 : a.n.localeCompare(b.n, 'es')); });
      var vs = l.map(function (t) { return t.g === 'resto' ? (t.res || t.cam).vence || '' : ''; }).filter(function (x, i, a) { return a.indexOf(x) === i; });
      return { k: g[0], titulo: g[1], equipos: l, sub: g[0] === 'senal' ? (l.some(function (t) { return t.confirmada; }) ? 'Tienen plaza' : 'Tienen plaza, pero no están confirmados') : g[0] === 'confirmar' ? 'Tienen plaza, pero no están confirmados'
        : g[0] === 'correo' ? 'Aún no ocupan plaza' : g[0] === 'espera' ? (l.some(function (t) { return t.hayPlaza; }) ? 'No pagan nada hasta entrar' : kopa ? 'Su día está completo' : 'Su noche está completa') : g[0] === 'precio' ? 'Pon el precio en la competición' : g[0] === 'resto' && vs.length === 1 && vs[0] >= h ? 'Tienen hasta el ' + diaMes(vs[0], h) : '' };
    }).filter(function (g) { return g.equipos.length; });
    var suma = function (k) {
      var l = eqs.filter(function (t) { return t[k]; }), vs = l.map(function (t) { return t[k].vence; }).filter(Boolean).sort();
      return { n: l.length, importe: l.reduce(function (a, t) { return a + num(t[k].importe); }, 0), tarde: vs.filter(function (x) { return x < h; }).length, antes: vs.filter(function (x) { return x >= h; })[0] || '' };
    };
    return { noches: noches, hay: noches.reduce(function (a, x) { return a + x.hay; }, 0), quedan: noches.reduce(function (a, x) { return a + x.quedan; }, 0), equipos: eqs, grupos: grupos,
      dinero: { total: eqs.reduce(function (a, t) { return a + t.debe; }, 0), equipos: eqs.filter(function (t) { return t.debe > 0; }).length, senal: suma('sen'), resto: suma('res'), camisetas: suma('cam'),
        cobrado: eqs.reduce(function (a, t) { return a + t.cobrado; }, 0), sinPrecio: eqs.some(function (t) { return t.sinPrecio; }) } };
  }
  /** Los seis pasos de un equipo desde que se apunta, para su ficha: [{ n, d, e: 'ok' | 'toca' | '' }]. */
  function pasosInscrito(t, c, h) {
    var kopa = porGrupos(c), dentro = enPlaza(t), sen = t.sen, l = [
      { n: 'Se apunta', d: t.inscrita ? 'El ' + diaMes(t.inscrita, h) : '', ok: true },
      { n: 'Confirma su correo', d: t.g === 'correo' ? t.arriba : 'Hecho', ok: t.g !== 'correo' },
      { n: 'Tiene plaza', d: dentro ? (t.noche ? t.cuando : 'Plaza guardada') : t.hayPlaza ? 'Ya hay: dásela en su ficha de Equipos' : t.g === 'espera' ? 'En lista de espera: ' + (kopa ? 'el día está completo' : 'la noche está completa') : 'Cuando confirme su correo', ok: dentro }];
    if (num(c.SENAL) > 0 || sen || t.senal > 0) l.push({ n: 'Paga la señal' + (t.senal > 0 || num(c.SENAL) > 0 ? ', ' + euros(t.senal || num(c.SENAL)) : ''), d: sen ? t.arriba : dentro ? 'Pagada' : 'Cuando tenga plaza', ok: dentro && !sen });
    else if (dentro && !t.confirmada) l.push({ n: 'Se confirma', d: 'Falta confirmarlo', ok: false });
    l.push({ n: 'Paga el resto' + (t.res ? ', ' + euros(t.res.importe) : ''), d: t.sinPrecio ? 'Falta poner el precio' : t.res ? venceTxt(t.res.vence, h, true) : dentro ? 'Pagado' : 'Cuando tenga plaza', ok: dentro && !t.res && !t.sinPrecio });
    l.push({ n: kopa ? 'Entra en un grupo' : 'Entra en una liga', d: t.liga || (kopa ? 'Cuando sortees los grupos' : 'Cuando repartas los equipos'), ok: !!t.liga });
    var ya = false;
    return l.map(function (p) { var toca = !p.ok && !ya; if (toca) ya = true; return { n: p.n, d: p.d, e: p.ok ? 'ok' : toca ? 'toca' : '' }; });
  }
  /** Para quien espera: las noches con sitio que no son las que pidió, y el mensaje que se las ofrece. */
  function otrasNoches(t, r) { return r.noches.filter(function (x) { return x.quedan > 0 && t.pide.indexOf(x.nombre) < 0; }); }
  function mensajeOtraNoche(t, r, c, nombre, liga) {
    var dia = function (x) { return 'el ' + x.charAt(0).toLowerCase() + x.slice(1); }, ds = otrasNoches(t, r).map(function (x) { return dia(x.nombre); });
    return 'Hola' + (nombre ? ', ' + nombre : '') + '. ' + (t.pide.length ? enLista(t.pide.map(dia)).replace(/^./, function (x) { return x.toUpperCase(); }) + (t.pide.length === 1 ? ' está completo' : ' están completos') : 'Ahora mismo no hay sitio') + ' en ' + liga + ', pero quedan plazas ' + enLista(ds) +
      '. ¿Os iría bien ' + (ds.length === 1 ? 'esa noche' : 'alguna de esas noches') + '? Si no, ' + t.n + ' sigue en la lista de espera y te avisamos en cuanto haya sitio. Konamigas';
  }

  /* ----- T1212 · las fases de una competición y lo que toca ahora ----- */

  var FASES = ['Preparar', 'Inscribir', 'Jugar', 'Cerrar'];
  var SC_ANTES = 14; // la Supercopa se prepara desde dos semanas antes de que acaben las ligas (supercopa.toca de la base)
  /** ¿Toca ya la Supercopa? Según el último partido de las ligas de su temporada (supercopa.fin_ligas); sin ligas que esperar, sí. */
  function scToca(c, M, h) {
    var fin = finLigas(c, M);
    return !fin || h >= sumarDias(fin, -SC_ANTES);
  }
  function finLigas(c, M) {
    var ix = indice(M.comps.filter(function (x) { return x.ID_TEMPORADA === c.ID_TEMPORADA && x.TIPO === 'Liga'; })), ult = {};
    M.partidos.forEach(function (p) { if (p.ESTADO !== 'Anulado' && p.FECHA && !(ult[p.ID_LIGA] >= p.FECHA)) ult[p.ID_LIGA] = p.FECHA; });
    return M.ligas.filter(function (l) { return ix[l.ID_COMPETICION]; }).map(function (l) { return ult[l.ID] || (l.FECHA_CIERRE ? ix[l.ID_COMPETICION].FECHA_FIN : ''); }).filter(Boolean).sort().pop() || '';
  }
  /**
   * Una competición por fases: { pasos: [{ k, fase, nombre, estado, texto, toca, boton, va, no }], fase, hechas, toca, nada, sub }.
   * - estado: 'ok', 'falta' (se puede hacer ya), 'tarde' (premios sin dar de una acabada) o 'espera' (aún no se puede).
   * - toca: el primer paso que falta. Con la competición en juego solo cuenta desde Jugar; acabada, solo Cerrar: lo que
   *   quedó atrás se ve al abrirla, pero no manda. hechas: las fases de antes, con todo hecho (true) o algo sin hacer (false).
   * - nada y sub: lo que dice cuando no toca nada. v: lo de supercopa_ver, si es una Supercopa.
   */
  function fases(c, M, h, v) {
    var ci = cierre(c, M.premios, h), sc = esSupercopa(c, M), l = [], esperando = 'Un momento…';
    var pon = function (k, fase, nombre, x) { l.push({ k: k, fase: fase, nombre: nombre, estado: x.ok ? 'ok' : x.toca ? 'falta' : 'espera', texto: x.texto, toca: x.ok ? '' : x.toca || '', boton: x.boton || '', va: x.va || '', no: !!x.no }); };
    if (sc) {
      var p = v ? scPasos(v) : null, ya = scToca(c, M, h), de = function (k, toca, boton) { var x = p ? p[k] : { no: true, texto: esperando }; return { ok: x.ok, texto: x.texto, no: x.no, toca: p && ya && !x.no ? toca : '', boton: boton }; };
      var nSin = v ? scCuadro(v).filter(function (x) { return !(v.horas || {})[x.cruce]; }).length : 0;
      pon('sc-equipos', 0, 'Elegir los equipos', de('equipos', 'Elegir los equipos', 'Elegirlos'));
      pon('sc-cruces', 0, 'Cruces y horas', de('cruces', 'Poner la hora a ' + pl(nSin, 'partido', 'partidos'), 'Poner las horas'));
      pon('sc-publicar', 2, 'Publicarla', de('publicar', nSin ? '' : 'Publicar la Supercopa', 'Publicarla'));
    } else {
      var a = pasos(c, M), d = pasosDespues(c, M);
      pon('ligas', 0, a.ligas.grupos ? 'Grupos y días de juego' : 'Ligas y horarios', a.ligas); pon('precio', 0, 'Precio', a.precio);
      pon('inscribir', 1, 'Equipos inscritos', d.inscribir); pon('repartir', 1, porGrupos(c) ? 'Sortear los grupos' : 'Repartir en ligas', d.repartir);
      pon('avisar', 1, 'Avisar a las capitanas', d.avisar); pon('colores', 1, 'Colores de camiseta', d.colores);
      pon('calendario', 2, 'Calendario de partidos', d.calendario); pon('enjuego', 2, 'Comprobar que todo cuadra', d.enjuego);
    }
    var faltaG = (M.premios || []).some(function (x) { return x.ID_COMPETICION === c.ID && x.ESTADO === 'Por entregar'; });
    l.push({ k: 'premios', fase: 3, nombre: 'Premios', estado: ci.estado === 'nada' ? 'espera' : ci.estado, texto: ci.texto, va: '', no: false,
      toca: ci.estado !== 'falta' && ci.estado !== 'tarde' ? '' : faltaG ? 'Entregar los premios' : 'Elegir a las ganadoras de los premios', boton: 'Ver los premios' });
    var fin = !!c.FECHA_FIN && c.FECHA_FIN < h, jug = !fin && !!c.FECHA_INICIO && c.FECHA_INICIO <= h &&
      (sc ? !!(v && v.publicada) : M.ligas.some(function (x) { return x.ID_COMPETICION === c.ID && M.partidos.some(function (y) { return y.ID_LIGA === x.ID; }); }));
    var desde = fin ? 3 : jug ? 2 : 0, cuentan = l.filter(function (x) { return x.fase >= desde; }), r = { pasos: l, toca: cuentan.filter(function (x) { return x.toca; })[0] || null, nada: '', sub: '' };
    var pend = cuentan.filter(function (x) { return x.estado !== 'ok'; })[0];
    r.fase = r.toca ? r.toca.fase : fin ? 3 : jug ? 2 : pend ? Math.min(pend.fase, 2) : 2;
    r.hechas = FASES.map(function (_, i) { return l.every(function (x) { return x.fase !== i || x.estado === 'ok'; }); });
    if (r.toca) return r;
    var premios = l[l.length - 1].texto;
    if (fin) { r.nada = 'Acabada'; r.sub = ci.estado === 'ok' ? 'Premios entregados' : premios; }
    else if (jug) { r.nada = sc ? 'Publicada' : 'En juego, todo cuadra'; r.sub = premios; }
    else if (sc && !v) r.nada = esperando;
    else if (sc && !scToca(c, M, h)) { r.nada = 'Nada hasta que acaben las ligas'; r.sub = 'Acaban el ' + fecha(finLigas(c, M)); }
    else if (pend && pend.k === 'inscribir') { r.nada = 'Esperando inscripciones'; r.sub = avisadasTxt((M.avisos || {})[c.ID], h) || pend.texto; }
    else if (pend && pend.fase < 3) { r.nada = 'Nada por ahora'; r.sub = pend.nombre + ': ' + pend.texto.replace(/^./, function (x) { return x.toLowerCase(); }); }
    else { r.nada = 'Lista para empezar'; r.sub = c.FECHA_INICIO ? (c.FECHA_INICIO >= h ? 'Empieza el ' : 'Empezaba el ') + fecha(c.FECHA_INICIO) : ''; }
    return r;
  }

  /**
   * T0875 · El paso Premios (antes, Cierre) de una competición: sus premios (premios_detalle), con la maqueta aprobada por Javi el 13/12/2026
   * (https://claude.ai/artifact/5FHrmwr1vcooBWZvQ3JYBA). { estado, texto }: 'nada' (gris: sin premios, o la competición
   * sigue y aún no hay nada que entregar), 'falta' (ocre: la competición sigue y alguno ya tiene ganadora), 'tarde' (rojo:
   * acabada y falta entregar o elegir alguno) u 'ok' (todos entregados). h: hoy, «aaaa-mm-dd».
   */
  function cierre(c, premios, h) {
    var ps = (premios || []).filter(function (p) { return p.ID_COMPETICION === c.ID; });
    var n = ps.length, ent = ps.filter(function (p) { return p.ESTADO === 'Entregado'; }).length;
    var porEnt = ps.filter(function (p) { return p.ESTADO === 'Por entregar'; }).length, sinG = n - ent - porEnt;
    var acabada = !!c.FECHA_FIN && String(c.FECHA_FIN).slice(0, 10) < h;
    if (!n) return { estado: 'nada', texto: 'Sin premios apuntados' };
    if (ent === n) return { estado: 'ok', texto: n === 1 ? 'Entregado' : n + ' entregados' };
    if (acabada) {
      var f = porEnt + sinG;
      return { estado: 'tarde', texto: (f === 1 ? 'Falta 1' : 'Faltan ' + f) + ' de ' + pl(n, 'premio', 'premios') +
        (porEnt && sinG ? ': ' + porEnt + ' por entregar y ' + sinG + ' sin ganadora' : porEnt ? ' por entregar' : ' sin ganadora') };
    }
    if (porEnt) return { estado: 'falta', texto: porEnt + ' por entregar de ' + pl(n, 'premio', 'premios') + (sinG ? '. Lo demás, cuando acabe' : '') };
    return { estado: 'nada', texto: 'Cuando acabe: ' + pl(n, 'premio', 'premios') + (ent ? ', ' + pl(ent, 'entregado', 'entregados') : '') };
  }

  /* ----- T1198 · las que esperan a que abra una liga ----- */

  /** Con quién vienen: [clave de TEMPORADA_ESPERAN, en el bloque y en la ventana]. */
  var ESPERAN = [['amigas', 'con sus amigas'], ['mayores', 'con amigas de +23'], ['empresa', 'con su empresa'], ['sola', 'solas']];
  /** «5 personas avisadas hoy», «1 persona avisada el 3 de febrero»; '' si aún no se ha avisado. a: su fila de TEMPORADA_AVISOS. */
  function avisadasTxt(a, h) {
    var n = num((a || {}).AVISADAS) || 0;
    return n ? pl(n, 'persona avisada', 'personas avisadas') + (a.AVISADAS_EL === h ? ' hoy' : ' el ' + fecha(a.AVISADAS_EL)) : '';
  }
  /** Lo que dice la ventana de avisar: { grupo, solas, con (la casilla, marcada), sub, casilla } con a (TEMPORADA_AVISOS) y es (TEMPORADA_ESPERAN). */
  function avisoDe(a, es) {
    var de = function (g) { return num((es.filter(function (x) { return x.GRUPO === g; })[0] || {}).ESPERAN) || 0; };
    var n = de(a.GRUPO), s = de('sola'), con = (ESPERAN.filter(function (x) { return x[0] === a.GRUPO; })[0] || [])[1];
    return { grupo: n, solas: s, con: !n || si(a.CON_SOLAS),
      sub: n ? 'A ' + pl(n, 'persona que viene ', 'personas que vienen ') + con + '.' : 'A ' + pl(s, 'persona que viene sola', 'personas que vienen solas') + '.',
      casilla: n && s ? 'También a ' + pl(s, 'que viene sola', 'que vienen solas') : '' };
  }

  /* ----- T0820 · la Kopa: grupos y eliminatoria en pocos días ----- */

  var POR_GRUPOS = ['Kopa di Mondo', 'Torneo']; // como kopa.por_grupos de la base
  function porGrupos(c) { return !!c && POR_GRUPOS.indexOf(c.TIPO) >= 0; }
  function esElim(l) { return !!l && si(l.ELIMINATORIA); }
  /** El formato de una competición por grupos, con lo que vale cuando está vacío (kopa.formato de la base). */
  function formatoKopa(c) {
    c = c || {};
    var n = function (v, d) { var x = entero(v); return String(v == null ? '' : v).trim() === '' ? d : x; };
    return { equipos: n(c.GRUPO_EQUIPOS, 4), pasan: n(c.GRUPO_PASAN, 1), mejores: n(c.MEJORES_SIGUIENTES, 0), consolacion: si(c.CONSOLACION), tercer: si(c.TERCER_PUESTO),
      minutos: n(c.MINUTOS_PARTIDO, 45), descanso: n(c.DESCANSO_MINUTOS, 0), empate: c.EMPATE_ELIMINATORIA || 'Penaltis', categorias: n(c.CATEGORIAS, 0) };
  }
  var NIVELES_KOPA = ['Oro', 'Plata', 'Bronce'];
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
  /** En cuántos niveles se parte con n equipos (kopa.categorias): los del formato o, sin decir, 2 con más de 16 y 1 si no. */
  function categoriasKopa(f, n) { return Math.max(1, Math.min(3, f.categorias || (n > 16 ? 2 : 1))); }
  var ORD = ['primera', 'segunda', 'tercera', 'cuarta', 'quinta', 'sexta'];
  /** «Pasan las primeras de cada grupo y las 2 mejores segundas, a cuartos; las demás, a la consolación». */
  /** Lo mismo, con los días: cada día pasan…, juegan su día hasta semifinales y semifinales y final juntos. */
  function resumenDias(f, grupos, n, niveles, dias) {
    if (dias < 2) return resumenFormato(f, grupos, n, niveles);
    var t = resumenFormato(f, Math.max(1, Math.round(grupos / dias)), Math.round(n / dias), niveles);
    return t.replace(/(Pasan|pasan) ([^.]*?), a [^.(]*( \([^)]*\))?\./, function (x, p, r) { return (p === 'Pasan' ? 'Cada día pasan ' : 'pasan ') + r + ' y juegan en su día hasta semifinales; semifinales y final, todos juntos.'; })
      .replace('Las demás juegan la consolación.', 'Las demás juegan la consolación en su día.');
  }
  function resumenFormato(f, grupos, n, niveles) {
    if (niveles > 1) {
      return 'En ' + niveles + ' niveles (' + NIVELES_KOPA.slice(0, niveles).join(', ').replace(/, ([^,]*)$/, ' y $1') + '), cada uno con sus grupos, su eliminatoria y su campeona. ' +
        resumenFormato(f, Math.max(1, Math.round(grupos / niveles)), Math.round(n / niveles), 1).replace(/^Pasan/, 'En cada nivel pasan');
    }
    var q = Math.min(n || 0, grupos * f.pasan + f.mejores), b = 1; while (b < q) b *= 2;
    var pasan = f.pasan === 1 ? 'las primeras' : 'las ' + f.pasan + ' primeras';
    var mej = f.mejores ? ' y ' + (f.mejores === 1 ? 'la mejor ' + ORD[f.pasan] : 'las ' + f.mejores + ' mejores ' + ORD[f.pasan] + 's') : '';
    var ronda = { 2: 'la final', 4: 'semifinales', 8: 'cuartos', 16: 'octavos', 32: 'dieciseisavos' }[b] || '';
    return 'Pasan ' + pasan + ' de cada grupo' + mej + (grupos && n ? (ronda ? ', a ' + ronda : '') + (b > q ? ' (' + pl(b - q, 'pasa', 'pasan') + ' sin jugar la primera ronda)' : '') : '') + '.' +
      (f.consolacion ? ' Las demás juegan la consolación.' : '') + (f.tercer ? ' Con partido por el tercer puesto.' : '') +
      ' Empate en la eliminatoria: ' + (f.empate === 'Penaltis' ? 'penaltis.' : 'pasa la mejor clasificada.');
  }
  /** Los tamaños de los grupos: de «por» en «por» y, si no salen iguales, los últimos con uno menos (27 de 4: seis de 4 y uno de 3). */
  function tamanosGrupos(n, por) {
    por = Math.max(2, entero(por) || 4);
    if (n < 2) return [];
    var g = Math.ceil(n / por), base = Math.floor(n / g), extra = n % g, out = [];
    for (var i = 0; i < g; i++) out.push(base + (i < extra ? 1 : 0));
    return out;
  }
  function letra(i) { return String.fromCharCode(65 + i); }
  /**
   * El sorteo de los grupos (pregunta 2 de T0813): bombos por nivel (el de Repartir: su liga del año pasado o el que dice) y,
   * dentro de cada bombo, al azar; cada bombo da un equipo a cada grupo. eqs: [{ ID, nombre, nivel }]. Con la misma semilla,
   * el mismo sorteo. [{ nombre: 'Grupo A', equipos: [ID…] }].
   */
  function sortearGrupos(eqs, por, semilla) {
    var t = tamanosGrupos(eqs.length, por), g = t.length;
    if (!g) return [];
    var orden1 = sorteo(eqs.slice().sort(function (a, b) { return orden(a.ID, b.ID); }), semilla || 1).sort(function (a, b) { return (b.nivel || 0) - (a.nivel || 0); });
    var grupos = t.map(function (n, i) { return { nombre: 'Grupo ' + letra(i), equipos: [], cabe: n }; });
    for (var k = 0; k * g < orden1.length; k++) {
      var bombo = orden1.slice(k * g, (k + 1) * g), libres = grupos.filter(function (x) { return x.equipos.length < x.cabe; });
      libres = sorteo(libres, (semilla || 1) + k + 1);
      bombo.forEach(function (e, i) { if (libres[i]) libres[i].equipos.push(e.ID); });
    }
    return grupos.map(function (x) { return { nombre: x.nombre, equipos: x.equipos }; });
  }
  /** Los días de la semana con fechas de la Kopa (sin el de la fase final), en orden: ['Martes', 'Miércoles']. */
  function diasKopaSemana(M, comp) {
    // Un día suelto de otro día de la semana (un martes que llovió y pasó al jueves) no hace de la Kopa una de jueves: cuentan
    // los días de la semana con al menos la mitad de semanas que el que más tiene.
    var ds = {};
    (M.diasComp || []).forEach(function (d) { if (d.ID_COMPETICION === comp && d.FASE !== 'Fase final') (ds[diaSemana(d.FECHA)] = ds[diaSemana(d.FECHA)] || {})[d.FECHA] = 1; });
    var n = function (d) { return ds[d] ? Object.keys(ds[d]).length : 0 }, max = Math.max.apply(null, DIAS.map(n).concat([0]));
    return DIAS.filter(function (d) { return n(d) > 0 && n(d) >= Math.ceil(max / 2); });
  }
  /** «Martes», «Martes y miércoles», «Martes, miércoles y jueves». */
  function enLista(xs) { return xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' y ' + xs[xs.length - 1]; }
  /**
   * A qué día va cada equipo (Javi, 05/12/2026: cada uno se compromete a un día): de los que dice que puede (sin decir, cualquiera)
   * y que tiene fechas, el que menos equipos lleva; primero los que pueden menos días. { ID: 'Martes' } y los que no pueden ninguno.
   */
  function repartirDias(eqs, dias) {
    var out = {}, cuenta = {}, sin = [];
    dias.forEach(function (d) { cuenta[d] = 0; });
    var ops = function (e) { var x = (e.dias || []).filter(function (y) { return !y.espera; }).map(function (y) { return y.dia; }).filter(function (d) { return dias.indexOf(d) >= 0; }); return (e.dias || []).length ? x : dias.slice(); };
    eqs.slice().sort(function (a, b) { return ops(a).length - ops(b).length || orden(a.ID, b.ID); }).forEach(function (e) {
      var o = ops(e).sort(function (a, b) { return cuenta[a] - cuenta[b] || dias.indexOf(a) - dias.indexOf(b); })[0];
      if (!o) { sin.push(e); return; }
      out[e.ID] = o; cuenta[o]++;
    });
    return { dia: out, sinDia: sin };
  }
  /**
   * El sorteo de la Kopa (Javi, 05/12/2026): cada equipo a un día que puede (repartirDias) y, dentro de cada día, como las ligas,
   * los de más nivel juntos en tantos niveles como diga el formato (sin decir, 2 con más de 16 ese día) y, en cada nivel, grupos
   * por bombos (sortearGrupos). Las letras siguen de un grupo a otro. [{ nombre, dia, categoria ('' sin niveles), equipos }].
   */
  function sortearKopa(eqs, f, semilla, dias) {
    dias = dias && dias.length ? dias : [''];
    var rd = dias[0] === '' ? { dia: {}, sinDia: [] } : repartirDias(eqs, dias), out = [];
    var c = Math.max.apply(null, dias.map(function (d) { return categoriasKopa(f, eqs.filter(function (e) { return d === '' || rd.dia[e.ID] === d; }).length); }));
    dias.forEach(function (d, di) {
      var del = eqs.filter(function (e) { return d === '' || rd.dia[e.ID] === d; });
      var orden1 = sorteo(del.slice().sort(function (a, b) { return orden(a.ID, b.ID); }), (semilla || 1) + 7 + di).sort(function (a, b) { return (b.nivel || 0) - (a.nivel || 0); });
      var desde = 0, base = Math.floor(del.length / c), extra = del.length % c;
      for (var i = 0; i < c; i++) {
        var k = base + (i < extra ? 1 : 0), trozo = orden1.slice(desde, desde + k); desde += k;
        sortearGrupos(trozo, f.equipos, (semilla || 1) + i + 10 * di).forEach(function (g) { out.push({ nombre: 'Grupo ' + letra(out.length), dia: d, categoria: c > 1 ? NIVELES_KOPA[i] : '', equipos: g.equipos }); });
      }
    });
    out.sinDia = rd.sinDia;
    return out;
  }
  /** El orden de las cabezas de serie en un cuadro de b (kopa.posiciones): la 1.ª y la 2.ª solo se cruzan en la final. */
  function posiciones(b) {
    var o = [1, 2];
    if (b < 2) return [1];
    while (o.length < b) { var n = o.length * 2, x = []; o.forEach(function (s) { x.push(s, n + 1 - s); }); o = x; }
    return o;
  }
  var RONDA_DE = { 1: 'Final', 2: 'Semifinal', 4: 'Cuartos', 8: 'Octavos', 16: 'Dieciseisavos' };
  var LETRA_RONDA = { Final: 'F', Semifinal: 'S', Cuartos: 'C', Octavos: 'O', Dieciseisavos: 'D', 'Tercer puesto': 'T' };
  /** Las rondas desde unos sitios hasta que quedan «hasta» (kopa.rondas): { cruces, quedan, sitios, nivel }. */
  function rondasKopa(slots, pre, fase, tercer, hasta, nivel0, mult) {
    var out = [], nivel = nivel0, semis = [];
    while (slots.length > Math.max(hasta, 1)) {
      nivel++;
      var k = slots.length / 2, r = RONDA_DE[k * mult] || 'Dieciseisavos', n = 0, nuevos = [];
      for (var i = 0; i < k; i++) {
        var a = slots[2 * i], v = slots[2 * i + 1];
        if (!a || !v) { nuevos.push(a || v || null); continue; }
        n++;
        var cod = pre + LETRA_RONDA[r] + (k * mult === 1 ? '' : n);
        out.push({ cruce: cod, fase: fase, ronda: r, nivel: nivel, l: a, v: v });
        if (r === 'Semifinal') semis.push(cod);
        nuevos.push('G:' + cod);
      }
      slots = nuevos;
    }
    if (tercer && semis.length === 2) out.push({ cruce: pre + 'T', fase: fase, ronda: 'Tercer puesto', nivel: nivel, l: 'P:' + semis[0], v: 'P:' + semis[1] });
    return { cruces: out, quedan: slots.filter(Boolean), sitios: slots, nivel: nivel };
  }
  /** Los sitios de un cuadro de q cabezas de un día («S1@2»…), con los huecos de las que pasan sin jugar (kopa.sitios). */
  function sitiosKopa(q, cabeza, d) {
    if (q < 1) return [];
    var b = 1; while (b < q) b *= 2;
    return posiciones(b).map(function (i) { return i <= q ? cabeza + i + '@' + d : null; });
  }
  function numDia(dia) { return DIAS.indexOf(dia) + 1; }
  /** Cuántos de cada día llegan a la fase final (kopa.por_dia): con 1 día, 4; con 2, 2; con 4, 1; si no, 0. */
  function porDia(n) { return n === 1 ? 4 : n === 2 ? 2 : n === 4 ? 1 : 0; }
  /**
   * El cuadro de un nivel (kopa.cuadro): cada día, desde las cabezas de sus grupos hasta sus semifinalistas («2C1»); la fase
   * final con los de todos los días cruzados («S1», «F»); y la consolación de cada día («2ZF»). porDia1: [{ dia, grupos, n }].
   */
  function cuadroNivel(f, dias) {
    var nd = dias.length, k = porDia(nd), out = [], quedan = {}, maxn = 0, uno = [];
    if (!nd || !k) return out;
    dias.forEach(function (x) {
      var d = numDia(x.dia), q = Math.min(x.n, x.grupos * f.pasan + f.mejores);
      var r = rondasKopa(sitiosKopa(q, 'S', d), String(d), 'Eliminatoria', false, k, 0, nd);
      out = out.concat(r.cruces); quedan[d] = r.quedan; maxn = Math.max(maxn, r.nivel); uno = r.sitios;
      if (f.consolacion && x.n - q >= 2) out = out.concat(rondasKopa(sitiosKopa(x.n - q, 'Z', d), d + 'Z', 'Consolación', f.tercer, 1, 0, 1).cruces);
    });
    var e = [];
    for (var i = 0; i < k; i++) dias.forEach(function (x) { var y = quedan[numDia(x.dia)][i]; if (y) e.push(y); });
    if (e.length >= 2) {
      var sj;
      if (nd === 1) sj = uno;
      else { var p = 1; while (p < e.length) p *= 2; sj = posiciones(p).map(function (i) { return i <= e.length ? e[i - 1] : null; }); }
      out = out.concat(rondasKopa(sj, '', 'Eliminatoria', f.tercer, 1, maxn, 1).cruces);
    }
    return out;
  }
  function hhmm(m) { return dos(Math.floor(m / 60)) + ':' + dos(m % 60); }
  /** Los horarios de cada fecha (kopa.franja): cada tantos minutos desde que empieza la franja, mientras quepa entero. */
  function horariosKopa(M, comp, dura) {
    var out = [];
    (M.diasComp || []).filter(function (d) { return d.ID_COMPETICION === comp; }).forEach(function (d) {
      var a = minutos(d.HORA_DESDE), b = hastaMin(d.HORA_DESDE, d.HORA_HASTA);
      for (var t = a; t + dura <= b; t += dura) out.push({ fecha: d.FECHA, dia: diaSemana(d.FECHA), hora: hhmm(t), min: t, campo: d.ID_CAMPO, arbitro: d.ID_ARBITRO || '', fase: d.FASE || '' });
    });
    return out.sort(function (x, y) { return orden(x.fecha, y.fecha) || x.min - y.min || orden(String(x.campo), String(y.campo)); });
  }
  /**
   * El calendario entero de la Kopa (T0820, por días): cada grupo una jornada por semana en su día (la 1.ª fecha de ese día, la
   * 2.ª…); después, cada día su eliminatoria y su consolación, una ronda por semana en su día; y la fase final (semifinales y
   * final de cada nivel) en las fechas de «Fase final», con el descanso entre rondas. o: { comp, semilla, hoy }.
   * { grupos, partidos, cruces, problemas, avisos, bien, dias }.
   */
  function generarKopa(M, o) {
    var c = M.ixComp[o.comp] || {}, f = formatoKopa(c), r = { grupos: [], partidos: [], cruces: [], problemas: [], avisos: [], bien: [], dias: [] };
    var ligas = M.ligas.filter(function (l) { return l.ID_COMPETICION === c.ID; });
    var grupos = ligas.filter(function (l) { return !esElim(l); }).sort(function (a, b) { return String(a.NOMBRE).localeCompare(String(b.NOMBRE), 'es'); });
    var elims = ligas.filter(esElim).sort(function (a, b) { return NIVELES_KOPA.indexOf(a.CATEGORIA) - NIVELES_KOPA.indexOf(b.CATEGORIA); });
    if (!porGrupos(c)) { r.problemas.push((c.NOMBRE_COMERCIAL || c.NOMBRE || 'Esta competición') + ' no se juega por grupos.'); return r; }
    if (!elims.length || grupos.length < 2 || grupos.some(function (l) { return !l.FECHA_CIERRE; })) { r.problemas.push('Cierra los grupos antes (paso Sortear).'); return r; }
    var hs = horariosKopa(M, c.ID, f.minutos), hoy1 = o.hoy || hoy();
    if (!hs.length) { r.problemas.push('Faltan los días, campos y horas (paso Grupos).'); return r; }
    var usado = {}, juega = {};
    M.partidos.forEach(function (p) { if (!ligas.some(function (l) { return l.ID === p.ID_LIGA; }) && ['Anulado', 'Aplazado', 'Suspendido'].indexOf(p.ESTADO) < 0) usado[p.FECHA + '|' + hora(p.HORA) + '|' + p.ID_CAMPO] = 1; });
    var hecho = function (t, x) { return x && (x.fecha < t.fecha || (x.fecha === t.fecha && x.min + f.minutos + f.descanso <= t.min)); };
    var libre = function (t, fase) { return !usado[t.fecha + '|' + t.hora + '|' + t.campo] && t.fecha >= hoy1 && (fase === 'Fase final' ? t.fase === 'Fase final' : (!t.fase || t.fase === fase)); };
    var fechasDe = function (dia) { var x = {}; hs.forEach(function (t) { if (t.dia === dia && t.fase !== 'Fase final' && t.fecha >= hoy1) x[t.fecha] = 1; }); return Object.keys(x).sort(); };
    var poner = function (t) { usado[t.fecha + '|' + t.hora + '|' + t.campo] = 1; };
    // Los grupos: la jornada j de cada grupo, en la fecha j de su día; cada equipo, una vez por fecha.
    var rondasDia = {}, faltan = 0, sinFecha = 0, n = 0;
    grupos.forEach(function (l) {
      var eqs = M.insc.filter(function (i) { return i.ID_LIGA === l.ID && i.ESTADO === 'Confirmada'; }).map(function (i) { return i.ID; }).sort();
      if (o.semilla) eqs = sorteo(eqs, o.semilla + n++);
      r.grupos.push({ l: l, equipos: eqs });
      var R = rondas(eqs), fs = fechasDe(l.DIA_SEMANA);
      rondasDia[l.DIA_SEMANA] = Math.max(rondasDia[l.DIA_SEMANA] || 0, R.length);
      R.forEach(function (ronda, j) {
        var fe = fs[j];
        if (!fe) { sinFecha += ronda.length; return; }
        ronda.forEach(function (par) {
          var t = hs.filter(function (h) { return h.fecha === fe && libre(h, 'Grupos') && !juega[fe + '|' + par[0]] && !juega[fe + '|' + par[1]]; })[0];
          if (!t) { faltan++; return; }
          poner(t); juega[fe + '|' + par[0]] = juega[fe + '|' + par[1]] = 1;
          r.partidos.push({ GRUPO: l.ID, JORNADA: j + 1, FECHA: t.fecha, HORA: t.hora, ID_CAMPO: t.campo, ID_ARBITRO: t.arbitro, LOCAL: par[0], VISITANTE: par[1], min: t.min });
        });
      });
    });
    if (sinFecha) r.problemas.push('Faltan semanas: ' + pl(sinFecha, 'partido de los grupos se queda', 'partidos de los grupos se quedan') + ' sin fecha. Añade más fechas de sus días (paso Grupos).');
    if (faltan) r.problemas.push('No caben los grupos: faltan ' + pl(faltan, 'horario', 'horarios') + ' en alguna fecha. Añade campos u horas (paso Grupos).');
    // La eliminatoria de cada nivel: lo de cada día, una ronda por semana en su día; la fase final, en su día especial.
    var donde = {}, sinSitio = 0;
    elims.forEach(function (e) {
      var cat = e.CATEGORIA || '', gs = grupos.filter(function (l) { return (l.CATEGORIA || '') === cat; });
      var dias = DIAS.filter(function (d) { return gs.some(function (l) { return l.DIA_SEMANA === d; }); }).map(function (d) {
        var g2 = gs.filter(function (l) { return l.DIA_SEMANA === d; });
        return { dia: d, grupos: g2.length, n: r.grupos.filter(function (x) { return g2.indexOf(x.l) >= 0; }).reduce(function (t, x) { return t + x.equipos.length; }, 0) };
      });
      if (!porDia(dias.length)) { r.problemas.push('Con ' + dias.length + ' días en ' + (cat || 'la competición') + ', la fase final no sale pareja: usa 1, 2 o 4 días por nivel.'); return; }
      var ultG = {};
      dias.forEach(function (x) {
        var ids = gs.filter(function (l) { return l.DIA_SEMANA === x.dia; }).map(function (l) { return l.ID; });
        ultG[numDia(x.dia)] = r.partidos.filter(function (p) { return ids.indexOf(p.GRUPO) >= 0; }).reduce(function (m, p) { return !m || p.FECHA > m.fecha || (p.FECHA === m.fecha && p.min > m.min) ? { fecha: p.FECHA, min: p.min } : m; }, null);
      });
      var finalComun = dias.length > 1;
      cuadroNivel(f, dias).sort(function (a, b) { return a.nivel - b.nivel; }).forEach(function (x) {
        var m = /^(\d)/.exec(x.cruce), d = m ? +m[1] : (finalComun ? 0 : numDia(dias[0].dia));
        var deps = [x.l, x.v].map(function (s) { var z = /@(\d)$/.exec(s); return z ? ultG[+z[1]] : donde[cat + '|' + s.slice(2)]; });
        var cands;
        if (d) {
          var fs = fechasDe(DIAS[d - 1]), ix = (rondasDia[DIAS[d - 1]] || 0) + x.nivel - 1;
          cands = hs.filter(function (h) { return fs.indexOf(h.fecha) >= ix && libre(h, 'Eliminatoria'); });
        } else cands = hs.filter(function (h) { return libre(h, 'Fase final'); });
        var t = cands.filter(function (h) { return deps.every(function (z) { return !z || hecho(h, z); }); })[0];
        if (!t) { sinSitio++; return; }
        poner(t); donde[cat + '|' + x.cruce] = { fecha: t.fecha, min: t.min };
        r.cruces.push({ CRUCE: x.cruce, CATEGORIA: cat, FASE: x.fase, RONDA: x.ronda, NIVEL: x.nivel, ORIGEN_LOCAL: x.l, ORIGEN_VISITANTE: x.v, FECHA: t.fecha, HORA: t.hora, ID_CAMPO: t.campo, ID_ARBITRO: t.arbitro, min: t.min });
      });
    });
    if (sinSitio) r.problemas.push('No cabe la eliminatoria: ' + pl(sinSitio, 'cruce se queda', 'cruces se quedan') + ' sin sitio. Añade semanas de sus días o el día de la fase final (paso Grupos).');
    var todos = r.partidos.concat(r.cruces), pd = {};
    todos.forEach(function (p) { (pd[p.FECHA] = pd[p.FECHA] || []).push(p); });
    r.dias = Object.keys(pd).sort().map(function (d) { return { fecha: d, partidos: pd[d].sort(function (a, b) { return a.min - b.min || orden(String(a.ID_CAMPO), String(b.ID_CAMPO)); }) }; });
    var sinArb = todos.filter(function (p) { return !p.ID_ARBITRO; }).length;
    if (sinArb) r.avisos.push({ t: pl(sinArb, 'partido sin árbitro', 'partidos sin árbitro'), d: 'Ponlo en los días y campos (paso Grupos) antes de guardar, o luego en Ligas.' });
    if (todos.length && !r.problemas.length) {
      var ult = r.dias[r.dias.length - 1];
      r.bien.push({ t: 'Un partido por semana', d: 'Cada equipo juega solo su día: ' + Object.keys(rondasDia).map(function (d) { return d.toLowerCase() + ', ' + pl(rondasDia[d], 'semana', 'semanas') + ' de grupos'; }).join('; ') + '.' });
      r.bien.push({ t: 'Acaba el ' + fecha(ult.fecha, true), d: pl(r.partidos.length, 'partido', 'partidos') + ' de grupos y ' + pl(r.cruces.length, 'cruce', 'cruces') + '.' });
    }
    return r;
  }
  /** El calendario de la Kopa como lo guarda la base (kopa_calendario). */
  function paraGuardarKopa(g) {
    return g.partidos.map(function (p) { return { grupo: p.GRUPO, jornada: p.JORNADA, fecha: p.FECHA, hora: p.HORA, campo: p.ID_CAMPO, arbitro: p.ID_ARBITRO || null, local: p.LOCAL, visitante: p.VISITANTE }; })
      .concat(g.cruces.map(function (p) { return { cruce: p.CRUCE, categoria: p.CATEGORIA || null, fecha: p.FECHA, hora: p.HORA, campo: p.ID_CAMPO, arbitro: p.ID_ARBITRO || null }; }));
  }
  /** Un cruce en palabras: «Final», «Martes: cuartos 1», «Miércoles, consolación: final». */
  function nombreCruce(cod) {
    var m = /^(\d?)(Z?)([FSCODT])(\d*)$/.exec(String(cod || ''));
    if (!m) return String(cod || '');
    var r = { F: 'Final', S: 'Semifinal', C: 'Cuartos', O: 'Octavos', D: 'Dieciseisavos', T: 'Tercer puesto' }[m[3]] + (m[4] ? ' ' + m[4] : '');
    var dia = m[1] ? DIAS[+m[1] - 1] : '';
    if (!dia && !m[2]) return r;
    return (dia || '') + (m[2] ? (dia ? ', consolación' : 'Consolación') : '') + ': ' + r.charAt(0).toLowerCase() + r.slice(1);
  }
  /** De dónde sale un lado: «Mejor primera», «2.ª mejor segunda», «Mejor eliminada», «Ganadora de martes: cuartos 1». grupos: los de su día. */
  function origenKopa(o, f, grupos) {
    var m = /^([SZ])(\d+)(?:@\d)?$/.exec(String(o || ''));
    if (m) {
      var k = +m[2];
      if (m[1] === 'Z') return k === 1 ? 'Mejor eliminada' : k + '.ª mejor eliminada';
      var g = Math.max(1, grupos), p = Math.min(Math.ceil(k / g), f.pasan + 1), x = p <= f.pasan ? k - (p - 1) * g : k - f.pasan * g;
      return (x === 1 ? 'Mejor ' : x + '.ª mejor ') + ORD[p - 1];
    }
    var d = /^([GP]):(.+)$/.exec(String(o || ''));
    if (d) return (d[1] === 'G' ? 'Ganadora de ' : 'Perdedora de ') + nombreCruce(d[2]).toLowerCase();
    return 'Por decidir';
  }
  /** El día de la semana de un origen o un cruce («S3@2», «2C1»): 'Martes', o ''. */
  function diaDe(s) { var m = /@(\d)$/.exec(String(s || '')) || /^(\d)/.exec(String(s || '')); return m ? DIAS[+m[1] - 1] : ''; }

  /* ----- T0312 · la Supercopa: un mini torneo aparte con los equipos elegidos a mano. El cuadro es el de la Kopa (rondasKopa,
   *  como supercopa.cuadro en la base). d: { equipos, sitios, tercer, horas: { C1: { fecha, hora, campo, arbitro } } } ----- */

  var SC_MAX = 16, SC_MIN = 45; // equipos como mucho y minutos de cada partido
  var SC_RONDAS = { Final: 'Final', Semifinal: 'Semifinales', Cuartos: 'Cuartos', Octavos: 'Octavos' };
  /** ¿Se organiza a mano? Las Supercopas; no una de antes que se jugó como una liga. */
  function esSupercopa(c, M) { return !!c && c.TIPO === 'Supercopa' && !(M.ligas || []).some(function (l) { return l.ID_COMPETICION === c.ID && !esElim(l); }); }
  function scCuadro(d) { return (d.sitios || []).length ? rondasKopa(d.sitios, '', 'Eliminatoria', !!d.tercer, 1, 0, 1).cruces : []; }
  /** Las columnas del cuadro: [{ ronda, nivel, ps: [{ cruce… } o, en la primera, { solo: equipo, sitio }] }], con su sitio en la primera. */
  function scRondas(d) {
    var cr = scCuadro(d), out = [], n = 0, prim = { nivel: 1, ps: [] };
    if (!cr.length) return out;
    for (var i = 0; i < d.sitios.length; i += 2) {
      var a = d.sitios[i], b = d.sitios[i + 1];
      if (a && b) prim.ps.push(Object.assign({ sl: i, sv: i + 1 }, cr[n++])); else prim.ps.push({ solo: a || b, sitio: a ? i : i + 1 });
    }
    prim.ronda = RONDA_DE[d.sitios.length / 2]; out.push(prim);
    cr.slice(n).forEach(function (x) {
      var u = out[out.length - 1];
      if (u.nivel !== x.nivel) { u = { nivel: x.nivel, ronda: x.ronda, ps: [] }; out.push(u); }
      u.ps.push(x);
    });
    return out;
  }
  /** «Cuartos, semifinales y final: 8 partidos». */
  function scResumen(d) {
    var rs = scRondas(d);
    if (!rs.length) return '';
    var t = enLista(rs.map(function (r) { return SC_RONDAS[r.ronda].toLowerCase(); }));
    return t.charAt(0).toUpperCase() + t.slice(1) + ': ' + pl(scCuadro(d).length, 'partido', 'partidos');
  }
  /** El sorteo: los sitios del cuadro, con los que pasan sin jugar repartidos y, si se puede, sin dos de la misma liga en la
   *  primera ronda. ligaDe(equipo); azar: Math.random. */
  function scSortear(equipos, ligaDe, azar) {
    var n = equipos.length, b = 2, mejor = [], menos = Infinity;
    if (n < 2 || n > SC_MAX) return [];
    while (b < n) b *= 2;
    var k = b / 2, orden1 = [];
    for (var o = 0; o < k; o++) orden1.push(o);
    orden1.sort(function (x, y) { return (x % 2) - (y % 2) || x - y; });
    for (var t = 0; t < 80 && menos > 0; t++) {
      var e = equipos.slice(), s = [], choca = 0;
      for (var i = e.length - 1; i > 0; i--) { var j = Math.floor(azar() * (i + 1)), z = e[i]; e[i] = e[j]; e[j] = z; }
      for (i = 0; i < b; i++) s.push(null);
      e.forEach(function (x, q) { s[q < k ? 2 * q : 2 * orden1[q - k] + 1] = x; });
      for (i = 0; i < k; i++) if (s[2 * i] && s[2 * i + 1] && ligaDe(s[2 * i]) === ligaDe(s[2 * i + 1])) choca++;
      if (choca < menos) { menos = choca; mejor = s; }
    }
    return mejor;
  }
  /** Un momento en minutos, para comparar horas de días distintos. */
  function scMin(h) { var d = deIso(h.fecha); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 60000) + (+h.hora.slice(0, 2)) * 60 + (+h.hora.slice(3, 5)); }
  function scAntes(x) { return [x.l, x.v].filter(function (o) { return /^[GP]:/.test(o); }).map(function (o) { return o.slice(2); }); }
  /** Las horas libres para un cruce: después de los partidos de los que sale, antes de los que salen de él y sin otro en el campo. */
  function scLibres(d, cruce, huecos) {
    var cr = scCuadro(d), hs = d.horas || {}, yo = cr.filter(function (x) { return x.cruce === cruce; })[0], a = -Infinity, b = Infinity;
    if (!yo) return [];
    scAntes(yo).forEach(function (k) { if (hs[k]) a = Math.max(a, scMin(hs[k]) + SC_MIN); });
    cr.forEach(function (x) { if (hs[x.cruce] && scAntes(x).indexOf(cruce) >= 0) b = Math.min(b, scMin(hs[x.cruce]) - SC_MIN); });
    var otros = cr.filter(function (x) { return x.cruce !== cruce && hs[x.cruce]; }).map(function (x) { return { campo: hs[x.cruce].campo, m: scMin(hs[x.cruce]) }; });
    return (huecos || []).filter(function (h) {
      var m = scMin(h);
      return m >= a && m <= b && !otros.some(function (o) { return o.campo === h.campo && Math.abs(o.m - m) < SC_MIN; });
    });
  }
  /** Los días en los que se podría empezar: desde el de la competición si queda alguno; si no, desde el primero libre. */
  function scDias(huecos, desde) {
    var ds = [];
    (huecos || []).forEach(function (h) { if (ds[ds.length - 1] !== h.fecha) ds.push(h.fecha); });
    var x = ds.filter(function (f) { return !desde || f >= desde; });
    return x.length ? x : ds;
  }
  /** La hora a la que empieza la primera noche: con una ronda por semana, las 20:00 (o la primera, si ese día no hay). */
  function scPrimera(huecos, dia, modo) {
    var hs = (huecos || []).filter(function (h) { return h.fecha === dia; }).map(function (h) { return h.hora; }).sort();
    return (modo === 'semana' && hs.filter(function (h) { return h >= '20:00'; })[0]) || hs[0] || '';
  }
  /**
   * Rellena todas las horas. modo: 'semana' (una ronda por semana, el mismo día) o 'dia' (todo el mismo día).
   * { horas, partida (la ronda que no cabe en una noche o '' ), otro (el día al que pasa el resto, en «todo el mismo día»), faltan }.
   */
  function scProponer(d, huecos, modo, desde) {
    var r = { horas: {}, partida: '', otro: '', faltan: 0 }, dias = scDias(huecos, desde), rs = scRondas(d), arb = {};
    var tras = function (f) { // una semana después, el mismo día de la semana si se puede
      var x = dias.filter(function (y) { return y >= sumarDias(f, 7); });
      return x.filter(function (y) { return diaSemana(y) === diaSemana(f) && y < sumarDias(f, 29); })[0] || x[0] || '';
    };
    var cabenDos = function (f) {
      var ls = scLibres(Object.assign({}, d, { horas: r.horas }), 'T', huecos).filter(function (h) { return h.fecha === f && h.hora >= scPrimera(huecos, f, modo); });
      return ls.length > 1 && scMin(ls[ls.length - 1]) - scMin(ls[0]) >= SC_MIN;
    };
    var dia = dias[0] || '';
    rs.forEach(function (ro, i) {
      var ps = ro.ps.filter(function (p) { return p.cruce; });
      if (ro.ronda === 'Final') ps = ps.slice().sort(function (a, b) { return a.cruce === 'T' ? -1 : b.cruce === 'T' ? 1 : 0; });
      if (i && modo === 'semana' && Object.keys(r.horas).length) dia = tras(dia);
      var hoyD = dia, juntos = ro.ronda === 'Final' && ps.length === 2;
      // La final y el tercer puesto, la misma noche: si no caben los dos, los dos a la siguiente.
      if (juntos) {
        while (hoyD && !cabenDos(hoyD)) { if (modo === 'semana') hoyD = dias.filter(function (y) { return y > hoyD; })[0] || ''; else { hoyD = tras(hoyD); r.otro = r.otro || hoyD; } }
        hoyD = hoyD || dia;
      }
      ps.forEach(function (p) {
        var x = null, prueba = Object.assign({}, d, { horas: r.horas });
        while (hoyD && !x) {
          var libres = scLibres(prueba, p.cruce, huecos).filter(function (h) { return h.fecha === hoyD && h.hora >= scPrimera(huecos, hoyD, modo); });
          // La final, después del tercer puesto y en su mismo campo, si se puede.
          if (p.cruce === 'F' && r.horas.T && r.horas.T.fecha === hoyD) {
            var t = r.horas.T, luego = libres.filter(function (h) { return scMin(h) >= scMin(t) + SC_MIN; });
            libres = luego.filter(function (h) { return h.campo === t.campo; }).concat(luego);
          }
          x = libres[0] || null;
          if (x) break;
          if (modo === 'semana') { r.partida = r.partida || ro.ronda; hoyD = dias.filter(function (y) { return y > hoyD; })[0] || ''; }
          else { hoyD = tras(hoyD); r.otro = r.otro || hoyD; }
        }
        if (!x) { r.faltan++; return; }
        var k = x.fecha + ' ' + x.hora, a = x.arbitro && !(arb[k] || {})[x.arbitro] ? x.arbitro : '';
        if (a) (arb[k] = arb[k] || {})[a] = 1;
        r.horas[p.cruce] = { fecha: x.fecha, hora: x.hora, campo: x.campo, arbitro: a };
      });
      if (modo !== 'semana') dia = hoyD || dia;
    });
    return r;
  }
  /** Los pasos de su tarjeta. v: lo de supercopa_ver con lo que se está tocando. */
  function scPasos(v) {
    var n = (v.equipos || []).length, cr = scCuadro(v), np = cr.length, con = cr.filter(function (x) { return (v.horas || {})[x.cruce]; }).length;
    var ju = (v.partidos || []).filter(function (p) { return p.gana; }).length;
    return {
      equipos: { ok: n > 1 && n <= SC_MAX, texto: n ? pl(n, 'equipo elegido', 'equipos elegidos') : 'Sin elegir' },
      cruces: { no: !np, ok: np > 0 && con === np, texto: !np ? 'Cuando estén los equipos' : con < np ? con + ' de ' + np + ' partidos con hora' : np === 1 ? '1 partido con hora' : np + ' partidos con hora' },
      publicar: { no: !np && !v.publicada, ok: !!v.publicada, texto: !v.publicada ? 'Aún no la ve nadie más' : ju ? ju + ' de ' + pl(np, 'partido jugado', 'partidos jugados') : 'Publicada' }
    };
  }

  var CALC = { esSupercopa: esSupercopa, scCuadro: scCuadro, scRondas: scRondas, scResumen: scResumen, scSortear: scSortear, scLibres: scLibres, scProponer: scProponer, scDias: scDias, scPrimera: scPrimera, scPasos: scPasos,
    euros: euros, pagoFinal: pagoFinal, cuando: cuando, moverAnos: moverAnos, anoDespues: anoDespues, diasSinPartidos: diasSinPartidos, rango: rango, pasos: pasos,
    porGrupos: porGrupos, esElim: esElim, resumenDias: resumenDias, formatoKopa: formatoKopa, categoriasKopa: categoriasKopa, sortearKopa: sortearKopa, resumenFormato: resumenFormato, tamanosGrupos: tamanosGrupos, sortearGrupos: sortearGrupos,
    posiciones: posiciones, enLista: enLista, rondasKopa: rondasKopa, bandera: bandera, seleccionLimpia: seleccionLimpia, conBandera: conBandera, sitiosKopa: sitiosKopa, cuadroNivel: cuadroNivel, porDia: porDia, repartirDias: repartirDias, diasKopaSemana: diasKopaSemana, diaDe: diaDe, horariosKopa: horariosKopa, generarKopa: generarKopa, paraGuardarKopa: paraGuardarKopa,
    nombreCruce: nombreCruce, origenKopa: origenKopa,
    horarios: horarios, propuestaTraer: propuestaTraer, noCabe: noCabe, franjas: franjas, cierresDe: cierresDe, fechasDe: fechasDe, vigentes: vigentes, periodos: periodos, periodoDe: periodoDe, usosKopa: usosKopa,
    diaPeriodo: diaPeriodo, libresCampo: libresCampo, costePeriodo: costePeriodo, cambiaPeriodo: cambiaPeriodo, camposDia: camposDia, acabada: acabada, temporadaDe: temporadaDe, limpio: limpio, TABLAS: TABLAS, CAMBIA: CAMBIA,
    ideal: ideal, cuadra: cuadra, diasDe: diasDe, puedeDia: puedeDia, fuerza: fuerza, repartoDia: repartoDia, proponer: proponer, mejorOtra: mejorOtra,
    campoAbierto: campoAbierto, arbitroPuede: arbitroPuede, rondas: rondas, generar: generar, cuadroBloques: cuadroBloques, faseFinal: faseFinal, ladoFase: ladoFase, paraGuardar: paraGuardar, empezada: empezada, correoOk: correoOk,
    avisarLiga: avisarLiga, mensajeLiga: mensajeLiga, coloresLiga: coloresLiga, diasConPartidos: diasConPartidos, partidosPorDia: partidosPorDia,
    estadoLiga: estadoLiga, enJuego: enJuego, cuadrante: cuadrante, pasosDespues: pasosDespues, diasComp: diasComp, cierre: cierre,
    origenesDe: origenesDe, textoTraidos: textoTraidos,
    inscritos: inscritos, pasosInscrito: pasosInscrito, otrasNoches: otrasNoches, mensajeOtraNoche: mensajeOtraNoche, empieza: empieza, // T1249
    fases: fases, FASES: FASES, avisadasTxt: avisadasTxt, avisoDe: avisoDe, scToca: scToca, pasosTemporada: pasosTemporada, preciosDe: preciosDe, planPrecio: planPrecio, cuentaPrecio: cuentaPrecio, conIva: conIva };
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
  var ICO_OK = '<svg class="u-icono" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.5 2.5L16 9.5"/></svg>';
  var ICO_FALTA = '<svg class="u-icono" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.3v.2"/></svg>';
  function nada() {}

  window.UN.registrar('TEMPORADA', {
    abrir: function (el, ctx) {
      var T = ctx.tablas;
      // S.vista: '' (los pasos), 'fechas', 'ligas' (con S.comp y S.liga) o 'nueva' (traer o empezar de cero). T0818: 'semana', 'repartir'
      // (S.comp y S.dia), 'cuadrante' (S.comp, S.dia y S.liga), 'calendario' (S.liga), 'avisar' y 'colores' (S.comp y S.liga).
      var SC = {}; // T0312 · lo de cada Supercopa: { id: { v, pick, bus, ab, … } }
      var S = { temp: '', vista: '', comp: '', liga: '', deshacer: '', dia: '', prop: null, desRep: null, cal: null, mes: '', diaMes: '', cuFecha: '', semLiga: '', per: '', modoCu: '', hue: '', fra: '', ab: '', insQ: 'falta', insN: '', insAb: {}, insBus: '' }; // ins…: T1249; ab: la competición abierta (T1212)
      if (ctx.recordar) ctx.recordar(S, ['temp', 'vista', 'comp', 'liga', 'dia', 'mes', 'diaMes', 'cuFecha', 'semLiga', 'per', 'modoCu', 'ab', 'insQ', 'insN', 'insAb', 'insBus']); // T1085
      // T0312 · Con &paso=sc-cruces (desde un partido de la Supercopa en Ligas), sus cruces y horas.
      // T0864 · Desde Hoy («Kopa di Mondo: faltan 2 pasos»): ?temporada=…&comp=…, esa temporada y su competición abierta y a la vista.
      var urlT = new URL(location.href), irComp = urlT.searchParams.get('comp') || '', irPaso = urlT.searchParams.get('paso') || '';
      if (urlT.searchParams.get('temporada')) S.temp = urlT.searchParams.get('temporada');
      if (urlT.searchParams.has('temporada') || irComp) {
        urlT.searchParams.delete('temporada'); urlT.searchParams.delete('comp'); urlT.searchParams.delete('paso'); history.replaceState(history.state, '', urlT.pathname + urlT.search);
      }

      el.classList.add('aj5');
      el.innerHTML = '<div class="aj5-barra"><label class="aj5-temp"><span class="u-oculto">Temporada</span><select id="tp-temp"></select></label>' +
        '<div class="u-pestanas tp-modo" role="tablist" id="tp-modo" hidden><button type="button" role="tab" data-vista="">Competiciones</button><button type="button" role="tab" data-vista="semana">Ligas por día</button><button type="button" role="tab" data-vista="cuadrante">Campos y horarios</button></div>' +
        '<button type="button" class="u-btn" id="tp-nueva">' + ICO_MAS + '<span>Temporada nueva</span></button></div>' +
        '<div class="aj5-cuerpo" id="tp-cuerpo">' + window.UN.esqueleto('bloques', ['t', 56, 56, 56, 56], 'Buscando la temporada…') + '</div>' +
        '<div class="u-velo" id="tp-velo"><div class="u-ventana" role="dialog" aria-modal="true" aria-labelledby="tp-vt"><div class="n-ventana" id="tp-vent"></div></div></div>';
      var $ = function (id) { return el.querySelector('#' + id); };
      var cuerpo = $('tp-cuerpo'), velo = $('tp-velo'), vent = $('tp-vent');

      var M = {};
      function preparar() {
        M = { temps: temporadas(T.filas('TEMPORADAS')), comps: T.filas('COMPETICIONES'), origen: T.filas('COMPETICIONES_ORIGEN'), formatos: T.filas('FORMATOS'),
          ligas: T.filas('LIGAS'), huecos: T.filas('HUECOS'), ins: T.filas('INSTALACIONES'), campos: T.filas('CAMPOS'), ct: T.filas('CAMPOS_TEMPORADA'),
          cal: T.filas('CALENDARIO'), tarifas: T.filas('TARIFAS'), staff: T.filas('STAFF'), precios: T.filas('CAMPOS_PRECIOS'), disp: T.filas('DISPONIBILIDAD_CAMPOS'),
          insc: T.filas('INSCRIPCIONES_EQUIPOS'), partidos: T.filas('PARTIDOS'), modComp: T.filas('MODELOS_COMPETICION'), catalogo: T.filas('CATALOGO'),
          colores: T.filas('COLORES'), dispStaff: T.filas('DISPONIBILIDAD_STAFF'), ausencias: T.filas('STAFF_AUSENCIAS'), anteriores: indice(T.filas('TEMPORADA_CALENDARIOS_ANTERIORES'), 'ID_LIGA'),
          niveles: indice(T.filas('TEMPORADA_NIVELES'), 'ID_INSCRIPCION_EQUIPO'), capitanas: indice(T.filas('CONTACTOS_CAPITANAS'), 'ID_INSCRIPCION_EQUIPO'),
          esperan: T.filas('TEMPORADA_ESPERAN'), avisos: indice(T.filas('TEMPORADA_AVISOS'), 'ID_COMPETICION'), // T1198
          diasComp: T.filas('DIAS_COMPETICION'), premios: T.filas('PREMIOS_DETALLE'),
          dobles: T.filas('EQUIPOS_AVISOS').filter(function (a) { return a.TIPO === 'misma_liga' && a.ESTADO === 'Activo'; }) };
        M.ixCampos = indice(M.campos); M.ixIns = indice(M.ins); M.ixComp = indice(M.comps); M.ixStaff = indice(M.staff); M.ixLiga = indice(M.ligas); M.ixInsc = indice(M.insc);
        M.temp = M.temps.filter(function (t) { return t.ID === S.temp; })[0] || temporadaDe(M.temps, hoy());
        if (M.temp) S.temp = M.temp.ID;
      }
      function llamar(fn, args) {
        return ctx.llamar(fn, [args]).then(function (r) { return T.refrescar(CAMBIA[fn] || [], true).catch(nada).then(function () { return r; }); });
      }

      function pintar() {
        if (!ctx.abierta()) return;
        preparar();
        $('tp-temp').innerHTML = opciones(M.temps.map(function (t) { return [t.ID, 'Temporada ' + t.NOMBRE]; }), S.temp);
        $('tp-temp').parentNode.hidden = !M.temps.length;
        var V = { inscribir: htmlInscritos, fechas: htmlFechas, semana: htmlSemana, repartir: htmlRepartir, cuadrante: htmlCampos, calendario: htmlCalendario, avisar: htmlAvisar, colores: htmlColores, 'sc-equipos': htmlScEquipos, 'sc-cruces': htmlScCruces };
        var html = !M.temp || S.vista === 'nueva' ? htmlNueva() : S.vista === 'ligas' && M.ixComp[S.comp] ? htmlLigas() : V[S.vista] ? V[S.vista]() : htmlPasos();
        $('tp-modo').hidden = !M.temp || ['', 'semana', 'cuadrante'].indexOf(S.vista) < 0;
        $('tp-nueva').hidden = S.vista === 'cuadrante';
        [].forEach.call($('tp-modo').querySelectorAll('button'), function (b) { b.setAttribute('aria-selected', b.getAttribute('data-vista') === S.vista ? 'true' : 'false'); });
        var foco = (S.vista.indexOf('sc-') === 0 || S.vista === 'inscribir') && cuerpo.contains(document.activeElement) ? document.activeElement.id : ''; // T0312
        // El cuadro y las ligas, donde se habían dejado de lado (en el móvil no caben todos los campos).
        var lados = ['.tp-cp-w', '.tp-cp-ligas', '.ti-cols'].map(function (q) { var e = cuerpo.querySelector(q); return e ? e.scrollLeft : 0; });
        cuerpo.innerHTML = (M.temp && acabada(M.temp) && S.vista !== 'nueva' ? '<div class="aj5-toca"><span><b>La temporada ' + texto(M.temp.NOMBRE) + ' ya acabó</b>' +
          'Se puede corregir, pero lo que cambies aquí cambia lo que pasó.</span></div>' : '') + html;
        ['.tp-cp-w', '.tp-cp-ligas', '.ti-cols'].forEach(function (q, i) { var e = cuerpo.querySelector(q); if (e && lados[i]) e.scrollLeft = lados[i]; });
        if (foco) enfocar(foco);
        botonTraer();
        el.classList.toggle('aj5-con-ficha', S.vista === 'ligas' && !!S.liga && !!cuerpo.querySelector('.aj5-ficha'));
      }
      function pill(t, c) { return '<span class="aj5-pill" style="--c:var(--estado-' + c + ')">' + texto(t) + '</span>'; }
      function vacio(t, d, boton) { return '<div class="aj5-vacio"><b>' + texto(t) + '</b>' + (d ? '<span>' + texto(d) + '</span>' : '') + (boton || '') + '</div>'; }
      function ap(titulo, sub, html) { return '<section class="aj5-ap"><h3>' + texto(titulo) + (sub ? ' <span>' + texto(sub) + '</span>' : '') + '</h3>' + html + '</section>'; }
      function atras(t) { return '<button type="button" class="u-btn u-btn-texto aj5-atras" data-vista="">' + ICO_ATRAS + texto(t || 'Volver a la temporada') + '</button>'; }

      /* ---------- los pasos ---------- */

      function htmlPasos() {
        var comps = M.comps.filter(function (c) { return c.ID_TEMPORADA === M.temp.ID; }).sort(function (a, b) { return orden(a.FECHA_INICIO, b.FECHA_INICIO); });
        var aviso = S.deshacer === M.temp.ID ? '<div class="aj5-toca aj5-toca-ok"><span><b>Temporada ' + texto(M.temp.NOMBRE) + ' traída</b>Cambia lo que no siga igual. Mientras no haya nada inscrito, se puede deshacer.</span>' +
          '<button type="button" class="u-btn" data-deshacer>Deshacer</button></div>' : '';
        if (!comps.length) {
          return aviso + htmlEsperan() + vacio('Temporada ' + M.temp.NOMBRE + ' sin competiciones', 'Del ' + fecha(M.temp.FECHA_INICIO) + ' al ' + fecha(M.temp.FECHA_FIN) + '.',
            '<div class="n-botones"><button type="button" class="u-btn u-btn-accion" data-comp-nueva>' + ICO_MAS + 'Añadir competición</button>' +
            '<button type="button" class="u-btn" data-vista="fechas">Fechas y festivos</button></div>');
        }
        // T1212 · Arriba lo de toda la temporada; después, las que piden algo y las que no, cada una por su fecha.
        var h1 = hoy(), q = '&temporada=' + encodeURIComponent(M.temp.ID);
        var temp = pasosTemporada(M, M.temp).map(function (x) {
          return x.k === 'fechas' ? '<button type="button" class="tp-pa ' + (x.ok ? 'ok' : 'falta') + '" data-vista="fechas">' + dentroPaso(x) + '</button>'
            : '<a class="tp-pa ' + (x.ok ? 'ok' : 'falta') + '" href="?s=ajustes&pestana=' + (x.k === 'campos' ? 'instalaciones' : 'dinero') + q + '" data-sx="AJUSTES">' + dentroPaso(x) + '</a>';
        }).join('');
        var l = comps.map(function (c) { var x = esSupercopa(c, M) ? sc(c.ID) : {}, f = fases(c, M, h1, x.v); if (x.fallo && !x.v) { f.nada = 'No se ha podido traer'; f.sub = x.fallo; } return { c: c, f: f }; });
        var a = l.filter(function (x) { return x.f.toca; }), b = l.filter(function (x) { return !x.f.toca; });
        var grupo = function (t, xs, primero) { return xs.length ? '<h2 class="tp-gr">' + t + '</h2><div class="tp-caja">' + xs.map(function (x, i) { return htmlComp(x.c, x.f, primero && !i); }).join('') + '</div>' : ''; };
        return aviso + '<div class="tp-caja tp-tem">' + temp + '</div>' + htmlEsperan() + grupo('Te toca hacer algo', a, true) + grupo('Por ahora, nada que hacer', b) +
          '<div class="n-botones aj5-pie"><button type="button" class="u-btn" data-comp-nueva>' + ICO_MAS + 'Añadir competición</button></div>';
      }
      /** T1198 · Cuántas han dejado su correo en Inscripciones para que las avisemos; sin nadie, nada. En una temporada acabada, tampoco. */
      function htmlEsperan() {
        var de = function (g) { return num((M.esperan.filter(function (x) { return x.GRUPO === g; })[0] || {}).ESPERAN) || 0; };
        var tot = ESPERAN.reduce(function (t, x) { return t + de(x[0]); }, 0);
        return !tot || acabada(M.temp) ? '' : '<h2 class="tp-gr">Esperan a que abra una liga</h2><div class="tp-caja tp-esp"><div><strong>' + tot + '</strong><small>' + (tot === 1 ? 'persona' : 'personas') + '</small></div>' +
          ESPERAN.map(function (x) { return '<div><strong>' + de(x[0]) + '</strong><small>' + x[1] + '</small></div>'; }).join('') + '</div>';
      }
      function dentroPaso(x) { return '<i aria-hidden="true"></i><span><b>' + texto(x.nombre) + '</b><small>' + texto(x.texto) + '</small></span>'; }
      /** Una competición: su línea (nombre, fases y lo que toca) y, abierta, todos sus pasos. */
      function htmlComp(c, f, primero) {
        var ab = S.ab === c.ID, id = texto(c.ID), hay = FASES.map(function (n, i) { return { n: n, i: i, ps: f.pasos.filter(function (p) { return p.fase === i; }) }; }).filter(function (x) { return x.ps.length; });
        var fechas = c.FECHA_INICIO && c.FECHA_FIN ? 'Del ' + fecha(c.FECHA_INICIO, true) + ' al ' + fecha(c.FECHA_FIN, true) : '';
        return '<section class="tp-comp" data-tp-comp="' + id + '"><div class="tp-co"><h3><button type="button" class="tp-ab" data-tp-ab="' + id + '" aria-expanded="' + ab + '"><i aria-hidden="true"></i><span>' + texto(nomComp(c)) + '<small>' + texto(fechas) + '</small></span></button></h3>' +
          '<div class="tp-fas" role="img" aria-label="Está en ' + FASES[f.fase] + '">' + hay.map(function (x) { return '<span class="' + (x.i === f.fase ? 'ya' : x.i < f.fase ? (f.hechas[x.i] ? 'ok' : 'falta') : '') + '">' + x.n + '</span>'; }).join('') + '</div>' +
          '<div class="tp-toca">' + (f.toca ? '<span><small>Toca ahora</small><b>' + texto(f.toca.toca) + '</b></span>' + irPasoHtml(c, f.toca, 'u-btn' + (primero ? ' u-btn-accion' : ''), texto(f.toca.boton), true)
            : '<span><b>' + texto(f.nada) + '</b><small>' + texto(f.sub) + '</small></span>') + '</div></div>' +
          (ab ? '<div class="tp-den">' + hay.map(function (x) {
            return '<div class="tp-fa"><h4>' + x.n + '</h4><div>' + x.ps.map(function (p) { return irPasoHtml(c, p, 'tp-pa ' + p.estado, dentroPaso(p)); }).join('') + '</div></div>';
          }).join('') + '<div class="n-botones"><button type="button" class="u-btn" data-comp-editar="' + id + '">Editar la competición</button>' +
            // T0909 · Ya con equipos, traer los que se hayan apuntado después a su origen.
            (origenesDe(c, M).todos.length && f.pasos.some(function (p) { return p.k === 'inscribir' && p.estado === 'ok'; }) ? '<button type="button" class="u-btn u-btn-texto" data-traer-equipos="' + id + '">Traer los equipos de ' + texto(origenesDe(c, M).todos.join(' y ')) + '</button>' : '') + '</div></div>' : '') + '</section>';
      }
      /** El botón o el enlace que abre un paso. boton: el de «Toca ahora», que puede ir derecho a hacerlo (p.va). */
      function irPasoHtml(c, p, clase, dentro, boton) {
        var id = texto(c.ID), b = function (attr) { return '<button type="button" class="' + clase + '" ' + attr + '="' + id + '">' + dentro + '</button>'; };
        var a = function (sx, href) { return '<a class="' + clase + '" href="' + href + '&temporada=' + encodeURIComponent(c.ID_TEMPORADA) + '" data-sx="' + sx + '">' + dentro + '</a>'; };
        if (boton && p.va === 'traer') return b('data-traer-equipos');
        if (boton && p.va === 'esperan') return b('data-esperan');
        if (p.va === 'editar' && (boton || si(c.INCLUIDA))) return b('data-comp-editar');
        if (p.k === 'precio') return b('data-precio');
        if (p.k === 'inscribir' && si(c.INCLUIDA)) return a('EQUIPOS', '?s=equipos'); // T1249: las demás, en su pantalla
        if (p.k === 'premios') return '<a class="' + clase + '" href="?s=ligas&pestana=premios&temporada=' + encodeURIComponent(c.ID_TEMPORADA) + '&comp=' + encodeURIComponent(c.ID) + '" data-sx="LIGAS">' + dentro + '</a>';
        return '<button type="button" class="' + clase + '"' + (p.no ? ' disabled' : '') + ' data-paso="' + (p.k === 'enjuego' ? 'semana' : p.k === 'sc-publicar' ? 'sc-cruces' : p.k) + '" data-comp="' + id + '">' + dentro + '</button>';
      }

      /* ---------- T1249 · Inscripciones de una competición (maqueta con el visto bueno de Javi, 01/01/2027) ---------- */

      var INS = {}; // { id: { v, fallo, pide, vieja } }, lo de temporada_inscripciones
      function traerIns(id) {
        var x = INS[id] = INS[id] || { v: null, fallo: '' };
        x.vieja = false; x.fallo = '';
        x.pide = ctx.llamar('temporada_inscripciones', [{ competicion: id }]).then(function (r) { x.v = r || {}; }, function (e) { x.fallo = limpio(e); })
          .then(function () { x.pide = null; if (ctx.abierta() && S.vista === 'inscribir' && !velo.classList.contains('abierto')) pintar(); });
        return x.pide;
      }
      function deLaComp(c) { var n = nomComp(c); return /^(liga|kopa|copa|supercopa)(\s|$)/i.test(n) ? 'la ' + n : /^torneo(\s|$)/i.test(n) ? 'el ' + n : n; }
      function aEquipos(mas, dentro, clase, encima) {
        return '<a class="u-btn' + (clase ? ' ' + clase : '') + '" href="?s=equipos&temporada=' + encodeURIComponent(M.temp.ID) + mas + '" data-sx="EQUIPOS"' + (encima ? ' data-encima' : '') + '>' + dentro + '</a>';
      }
      function botonesIns(t, r) {
        var ie = encodeURIComponent(t.id), cobro = aEquipos('&abrir=cobro&ie=' + ie, 'Apuntar cobro', '', true);
        return t.g === 'senal' ? aEquipos('&abrir=senal&ie=' + ie, 'Recordar', '', true) + cobro : t.g === 'resto' ? cobro
          : t.g === 'correo' ? '<button type="button" class="u-btn" data-ti-reenviar="' + texto(t.id) + '">Reenviar el enlace</button>'
          : t.hayPlaza ? aEquipos('&ficha=' + ie, 'Ver en Equipos') : t.g === 'espera' && otrasNoches(t, r).length ? '<button type="button" class="u-btn" data-ti-otra="' + texto(t.id) + '">Ofrecer otra noche</button>'
          : t.g === 'confirmar' ? aEquipos('&ficha=' + ie, 'Ver en Equipos') : t.g === 'precio' ? '<button type="button" class="u-btn" data-precio="' + texto(S.comp) + '">Poner el precio</button>' : '';
      }
      function insDe() { var c = M.ixComp[S.comp], x = INS[S.comp]; return c && x && x.v ? inscritos(x.v, c, hoy(), Date.now()) : null; }
      function htmlInscritos() {
        var c = M.ixComp[S.comp];
        if (!c || c.ID_TEMPORADA !== M.temp.ID) { S.vista = ''; return htmlPasos(); }
        var x = INS[c.ID];
        if (!x || (x.vieja && !x.pide)) { traerIns(c.ID); x = INS[c.ID]; }
        var cabeza = atras() + '<div class="aj5-fcab"><div><h2>Inscripciones de ' + texto(deLaComp(c)) + '</h2><span class="aj5-suave">' + texto(empieza(c, hoy())) + '</span></div>';
        if (!x.v) return cabeza + '</div>' + (x.fallo ? vacio('No se han podido traer las inscripciones', x.fallo, '<div class="n-botones"><button type="button" class="u-btn" data-ti-otravez>Volver a buscarlas</button></div>') : window.UN.esqueleto('bloques', ['t', 56, 56, 56], 'Buscando las inscripciones…'));
        var r = insDe(), kopa = porGrupos(c), sel = r.noches.filter(function (n) { return n.k === S.insN; })[0];
        if (!sel) S.insN = '';
        cabeza += (r.equipos.length ? aEquipos('&abrir=cobro', 'Apuntar cobro', 'u-btn-accion', true) : '') + '</div>';
        var arriba = '<div class="ti-arriba">' + htmlPlazas(r, kopa) + htmlPorCobrar(r) + '</div>';
        if (!r.equipos.length) return cabeza + arriba + vacio('Nadie inscrito aún', 'Cuando se apunte un equipo en konamigas.com, sale aquí con lo que le falta.');
        var q = sinTildes(S.insBus).trim(), va = function (t) { return (!sel || t.noche === sel.k || (t.g === 'correo' && t.pide.indexOf(sel.nombre) >= 0)) && sinTildes(t.n).indexOf(q) >= 0; };
        var tab = function (k, t) { return '<button type="button" role="tab" id="ti-q-' + k + '" data-ti-q="' + k + '" aria-selected="' + (S.insQ === k) + '">' + t + '</button>'; };
        var mandos = '<div class="ti-mandos"><div class="u-pestanas" role="tablist">' + tab('falta', 'Por lo que falta') + tab('noche', kopa ? 'Por día' : 'Por noche') + '</div>' +
          '<label class="aj5-busca"><span class="u-oculto">Buscar equipo</span><input type="search" id="ti-bus" autocomplete="off" placeholder="Nombre del equipo" value="' + texto(S.insBus) + '"></label>' +
          (sel ? '<button type="button" class="u-btn" id="ti-todas" data-ti-n="' + texto(sel.k) + '">Solo ' + texto(sel.nombre.charAt(0).toLowerCase() + sel.nombre.slice(1)) + ' ×</button>' : '') + '</div>';
        var lista = S.insQ === 'noche' ? htmlPorNoche(r, sel, va, q, kopa) : htmlPorFalta(r, va, q);
        return cabeza + arriba + mandos + (lista || vacio(q ? 'Ningún equipo con ese nombre' : 'Ningún equipo ' + (kopa ? 'ese día' : 'esa noche'), ''));
      }
      function htmlPlazas(r, kopa) {
        if (!r.noches.length) return '<section class="tp-caja ti-caja"><h3>Aún no hay plazas que contar</h3><p class="aj5-nota">' + (kopa ? 'Salen de los días, los campos y las horas de los grupos.' : 'Salen de los horarios de cada liga.') + '</p></section>';
        var seguro = function (n, de) { return Math.min(100, de ? n / de * 100 : 0); };
        return '<section class="tp-caja ti-caja"><h3>' + (r.quedan ? (r.quedan === 1 ? 'Queda 1 plaza' : 'Quedan ' + r.quedan + ' plazas') + ' de ' + r.hay : 'Completo, ' + pl(r.hay, 'plaza', 'plazas')) + '</h3>' + r.noches.map(function (n, i) {
          // Si se ha liberado una plaza y hay quien espera, la web la guarda para la lista de espera.
          var sueltas = n.hay - n.ocupan, t = n.quedan ? (n.quedan === 1 ? 'Queda 1' : 'Quedan ' + n.quedan) : sueltas > 0 ? pl(sueltas, 'plaza', 'plazas') + ' para quien espera' : 'Completo';
          return '<button type="button" class="ti-noche" id="ti-n' + i + '" data-ti-n="' + texto(n.k) + '" aria-pressed="' + (S.insN === n.k) + '"><b>' + texto(n.nombre) + '</b><span class="ti-barra" aria-hidden="true"><i style="width:' + seguro(n.pagadas, n.hay) + '%"></i><i class="p" style="width:' + seguro(n.deben, n.hay) + '%"></i></span>' +
            '<span class="ti-cu"><b' + (n.quedan ? '' : ' class="ti-ojo"') + '>' + t + '</b><small>' + n.ocupan + ' de ' + n.hay + (n.esperan ? ', ' + n.esperan + ' en espera' : '') + '</small></span></button>';
        }).join('') + '<p class="ti-ley"><span><i></i>Con la señal pagada</span><span><i class="p"></i>Sin pagar la señal</span><span><i class="l"></i>Plaza libre</span></p></section>';
      }
      function htmlPorCobrar(r) {
        var d = r.dinero, f = function (n, sub, v) { return '<div class="ti-din"><span>' + n + (sub ? '<small>' + sub + '</small>' : '') + '</span><b>' + euros(v) + '</b></div>'; };
        var de = function (x) { return pl(x.n, 'equipo', 'equipos') + (x.tarde ? ', <span class="ti-mal">' + pl(x.tarde, 'vencido', 'vencidos') + '</span>' : x.antes ? ', antes del ' + diaMes(x.antes, hoy()) : ''); };
        return '<section class="tp-caja ti-caja"><h3>Por cobrar</h3><div class="ti-total">' + euros(d.total) + '</div><p class="aj5-suave">' + (d.sinPrecio ? 'Sin contar la inscripción: falta su precio' : d.equipos ? 'de ' + pl(d.equipos, 'equipo', 'equipos') : 'Nadie debe nada') + '</p>' +
          (d.senal.n ? f('Señales', pl(d.senal.n, 'equipo', 'equipos') + (d.senal.tarde ? ', <span class="ti-mal">' + pl(d.senal.tarde, 'vencida', 'vencidas') + '</span>' : ''), d.senal.importe) : '') +
          (d.resto.n ? f('Pagos finales', de(d.resto), d.resto.importe) : '') + (d.camisetas.n ? f('Camisetas', de(d.camisetas), d.camisetas.importe) : '') + f('Ya cobrado', '', d.cobrado) + '</section>';
      }
      function jugIns(t) { return !enPlaza(t) ? '' : '<small' + (t.son && t.jug < t.son / 2 ? ' class="ti-ojo"' : '') + '>' + (t.son ? t.jug + ' de ' + pl(t.son, 'jugadora', 'jugadoras') : pl(t.jug, 'jugadora', 'jugadoras')) + '</small>'; }
      function htmlPorFalta(r, va, q) {
        return r.grupos.map(function (g) {
          var l = g.equipos.filter(va);
          if (!l.length) return '';
          var ab = !!q || (S.insAb[g.k] === undefined ? g.k !== 'resto' && g.k !== 'listo' : S.insAb[g.k]);
          return '<section class="tp-caja ti-gr"><h3><button type="button" class="tp-ab" id="ti-g-' + g.k + '" data-ti-g="' + g.k + '" aria-expanded="' + ab + '"><i aria-hidden="true"></i><span>' + g.titulo + ' (' + l.length + ')' + (g.sub ? '<small>' + texto(g.sub) + '</small>' : '') + '</span></button></h3>' + (ab ? l.map(function (t) {
            return '<div class="ti-fila"><button type="button" class="ti-eq" data-ti-eq="' + texto(t.id) + '"><b>' + texto(t.n) + '</b><small>' + texto(t.cuando) + '</small></button>' +
              '<span class="ti-que"><b' + (t.tono ? ' class="ti-' + t.tono + '"' : '') + '>' + texto(t.arriba || t.abajo) + '</b>' + (t.arriba && t.abajo ? '<small>' + texto(t.abajo) + '</small>' : '') + '</span><span class="ti-ju">' + jugIns(t) + '</span><span class="ti-acc">' + botonesIns(t, r) + '</span></div>';
          }).join('') : '') + '</section>';
        }).join('');
      }
      function htmlPorNoche(r, sel, va, q, kopa) {
        var fila = function (t, k) {
          return '<button type="button" class="ti-pz" data-ti-eq="' + texto(t.id) + '"><i>' + k + '</i><span><b>' + texto(t.n) + '</b><small' + (t.tono ? ' class="ti-' + t.tono + '"' : '') + '>' +
            texto(t.g === 'senal' ? (t.tarde ? 'Señal vencida' : 'Falta la señal') : t.g === 'resto' ? (t.tarde ? 'Pago vencido' : t.res ? 'Falta el pago final' : 'Faltan las camisetas') : t.arriba) + '</small></span></button>';
        };
        var col = function (titulo, sub, l, libres, desde, resto) {
          return '<section class="tp-caja ti-col"><h3>' + texto(titulo) + '</h3><p>' + texto(sub) + '</p>' + l.map(function (t, i) { return fila(t, i + 1); }).join('') +
            Array.apply(null, Array(Math.max(0, libres))).map(function (x, i) { return '<div class="ti-pz ti-libre"><i>' + (desde + i + 1) + '</i><span>Libre</span></div>'; }).join('') + resto + '</section>';
        };
        var orden2 = []; r.grupos.forEach(function (g) { orden2 = orden2.concat(g.equipos); });
        var cols = r.noches.filter(function (n) { return !sel || n === sel; }).map(function (n) {
          var suyos = orden2.filter(function (t) { return t.noche === n.k && va(t); }), dentro = suyos.filter(enPlaza), esp = suyos.filter(function (t) { return t.g === 'espera'; });
          var cor = orden2.filter(function (t) { return t.g === 'correo' && t.pide.indexOf(n.nombre) >= 0 && va(t); });
          if (q && !suyos.length && !cor.length) return '';
          return col(n.nombre, n.hay > n.ocupan ? pl(n.hay - n.ocupan, 'plaza libre', 'plazas libres') + ' de ' + n.hay : 'Completo, ' + pl(n.ocupan, 'equipo', 'equipos'), dentro, q ? 0 : n.hay - n.ocupan, n.ocupan,
            (esp.length ? '<h4>En lista de espera</h4>' + esp.map(function (t, i) { return fila(t, i + 1); }).join('') : '') + (cor.length ? '<h4>Sin confirmar su correo</h4>' + cor.map(function (t) { return fila(t, ''); }).join('') : ''));
        });
        var sin = sel ? [] : orden2.filter(function (t) { return !t.noche && va(t) && !(t.g === 'correo' && r.noches.some(function (n) { return t.pide.indexOf(n.nombre) >= 0; })); });
        if (sin.length) cols.push(col(kopa ? 'Sin día' : 'Sin noche', 'No se sabe en cuál cuentan', sin, 0, 0, ''));
        cols = cols.filter(Boolean);
        return cols.length ? '<div class="ti-cols" tabindex="0" role="group" aria-label="' + (kopa ? 'Por día' : 'Por noche') + '">' + cols.join('') + '</div>' : '';
      }
      function fichaIns(t, r) {
        var c = M.ixComp[S.comp], k = M.capitanas[t.id] || {}, cap = t.capitana || k.NOMBRE || '';
        ventana('<button type="button" class="u-btn u-btn-texto aj5-atras" data-cerrar>' + ICO_ATRAS + 'Cerrar</button><h2 id="tp-vt">' + texto(t.n) + '</h2><p class="u-nota">' + texto((cap ? 'Capitana: ' + cap + '. ' : 'Sin capitana. ') +
          (enPlaza(t) ? (t.son ? t.jug + ' de ' + pl(t.son, 'jugadora apuntada', 'jugadoras apuntadas') : pl(t.jug, 'jugadora apuntada', 'jugadoras apuntadas')) + '.' : t.son ? 'Dice que son ' + t.son + '.' : '')) + '</p><ol class="ti-pasos">' + pasosInscrito(t, c, hoy()).map(function (p) {
          return '<li class="' + p.e + '"><i aria-hidden="true"></i><span><b>' + texto(p.n) + '</b><small>' + texto(p.d) + '</small>' + (p.e === 'ok' ? '<span class="u-oculto">Hecho</span>' : '') + '</span></li>';
        }).join('') + '</ol><div class="n-botones">' + botonesIns(t, r) + (t.g === 'correo' || t.g === 'confirmar' || t.hayPlaza ? '' : aEquipos('&ficha=' + encodeURIComponent(t.id), 'Ver en Equipos')) + '</div>');
        velo.classList.add('ti-lado');
      }
      function ofrecerOtra(t, r) {
        var c = M.ixComp[S.comp], k = M.capitanas[t.id] || {}, m = mensajeOtraNoche(t, r, c, String(k.A_QUIEN || k.NOMBRE || '').split(' ')[0], deLaComp(c)), tel = String(k.TELEFONO || '').replace(/\D/g, '');
        ventana('<h2 id="tp-vt">Ofrecer otra noche</h2><p class="u-nota">' + texto('Para ' + (k.NOMBRE ? k.NOMBRE + ', capitana de ' : '') + t.n) + '</p><div class="tp-cuenta"><p>' + texto(m) + '</p></div><div class="n-botones">' +
          (tel ? '<a class="u-btn u-btn-accion" href="https://wa.me/' + tel + '?text=' + encodeURIComponent(m) + '" target="_blank" rel="noopener" data-cerrar>' + ICO_MSJ + 'Por WhatsApp</a>' : '') +
          '<button type="button" class="u-btn" id="ti-copiar">Copiar el mensaje</button><button type="button" class="u-btn u-btn-texto" data-cerrar>Cerrar</button></div>' + (tel ? '' : '<p class="aj5-nota">No hay un teléfono al que mandarlo: cópialo y mándaselo por su grupo.</p>') +
          '<p class="aj5-nota">Si dice que sí, cambia sus días en su ficha de Equipos.</p>', function () {
          vent.querySelector('#ti-copiar').onclick = function () { Promise.resolve().then(function () { return navigator.clipboard.writeText(m); }).then(function () { ctx.aviso('Copiado'); }, function () { ctx.aviso('No se ha podido copiar'); }); };
        });
      }
      function clicInscritos(t) {
        if (S.vista !== 'inscribir') return false;
        var b, r, de = function (a) { r = insDe(); return r && r.equipos.filter(function (x) { return x.id === b.getAttribute(a); })[0]; }, e;
        if (t.closest('[data-ti-otravez]')) { traerIns(S.comp); pintar(); return true; }
        if ((b = t.closest('[data-ti-n]'))) { S.insN = S.insN === b.getAttribute('data-ti-n') ? '' : b.getAttribute('data-ti-n'); pintar(); return true; }
        if ((b = t.closest('[data-ti-q]'))) { S.insQ = b.getAttribute('data-ti-q'); pintar(); return true; }
        if ((b = t.closest('[data-ti-g]'))) { S.insAb[b.getAttribute('data-ti-g')] = b.getAttribute('aria-expanded') !== 'true'; pintar(); return true; }
        if ((b = t.closest('[data-ti-eq]'))) { e = de('data-ti-eq'); if (e) fichaIns(e, r); return true; }
        if ((b = t.closest('[data-ti-otra]'))) { e = de('data-ti-otra'); if (e) ofrecerOtra(e, r); return true; }
        if ((b = t.closest('[data-ti-reenviar]'))) {
          var bo = b, comp = S.comp; bo.disabled = true;
          llamar('temporada_reenviar_confirmacion', { id: bo.getAttribute('data-ti-reenviar') }).then(function (x) { cerrar(); ctx.aviso('Enlace nuevo mandado a la capitana de ' + x.equipo + '. Vale ' + pl(num(x.horas), 'hora', 'horas')); return traerIns(comp); },
            function (er) { bo.disabled = false; ctx.aviso(limpio(er)); });
          return true;
        }
        return false;
      }

      /* ---------- Fechas ---------- */

      function htmlFechas() {
        var dias1 = diasSinPartidos(M.cal, M.temp);
        return atras() + '<div class="aj5-fcab"><div><h2>Fechas de ' + texto(M.temp.NOMBRE) + '</h2><span class="aj5-suave">Del ' + fecha(M.temp.FECHA_INICIO) + ' al ' + fecha(M.temp.FECHA_FIN) + '</span></div>' +
          '<button type="button" class="u-btn" data-temp-editar>Editar la temporada</button></div>' + htmlMes() +
          ap('Sin partidos', dias1.length ? String(dias1.length) : '', dias1.length ? dias1.map(function (d) {
            return '<div class="aj5-per' + (d.revisar ? ' aj5-revisar' : '') + '"><span><b>' + texto(d.motivo) + '</b><small>' + texto(rango(d)) + (d.festivo ? ', festivo' : ', descanso') + '</small></span><span class="aj5-fin">' +
              (d.revisar ? pill('Revisar', 'pr') + ' <button type="button" class="u-btn u-btn-texto" data-dia-ok="' + texto(d.desde) + '">Está bien</button>' : '') +
              '<button type="button" class="u-btn u-btn-texto" data-dia-editar="' + texto(d.desde) + '">Cambiar los días</button></span></div>';
          }).join('') : '<p class="aj5-nota">Aún no hay festivos ni descansos.</p>') +
          '<div class="n-botones aj5-pie"><button type="button" class="u-btn u-btn-accion" data-dia-nuevo>' + ICO_MAS + 'Añadir días sin partidos</button></div>' +
          '<p class="aj5-nota">Un festivo solo quita los partidos de las ligas que juegan ese día. La semana para recuperar aplazados sale sola de cada competición (cada cuántas jornadas).</p>';
      }

      /* ---------- Ligas de una competición ---------- */

      function htmlLigas() {
        var c = M.ixComp[S.comp], p = pasos(c, M), grupos = p.ligas.grupos;
        if (porGrupos(c)) return htmlGruposKopa(c);
        var fmt = indice(M.formatos)[c.ID_FORMATO];
        var orig = M.origen.filter(function (o) { return o.ID_COMPETICION === c.ID; }).map(function (o) { var x = M.ixComp[o.ID_COMPETICION_ORIGEN]; return x ? (x.NOMBRE_COMERCIAL || x.NOMBRE) : ''; }).filter(String);
        var tar = preciosDe(M.tarifas, c, hoy()).actual;
        var ligas = M.ligas.filter(function (l) { return l.ID_COMPETICION === c.ID; }).sort(function (a, b) { return DIAS.indexOf(a.DIA_SEMANA) - DIAS.indexOf(b.DIA_SEMANA) || String(a.NOMBRE).localeCompare(String(b.NOMBRE), 'es'); });
        var lista = '<div class="aj5-lista">' + atras() + '<section class="aj5-ap"><h3>' + texto(c.NOMBRE_COMERCIAL || c.NOMBRE) + ' <span>' + texto(c.TIPO + (fmt ? ', ' + fmt.NOMBRE.toLowerCase() : '')) + '</span></h3>' +
          '<dl class="aj5-dl"><div><dt>Fechas</dt><dd>' + texto(cuando(c)) + '</dd></div><div><dt>Se paga</dt><dd>' +
          texto(si(c.INCLUIDA) ? 'Incluida' + (orig.length ? ' en ' + orig.join(', ') : '') + ', sin cobro' : 'Aparte' + (tar ? ', ' + euros(conIva(tar.PRECIO, tar.TIPO_IVA)) : '') + (num(c.SENAL) > 0 ? ' con señal de ' + euros(c.SENAL) : '')) + '</dd></div>' +
          (si(c.INCLUIDA) ? '' : '<div><dt>Pago final</dt><dd>' + texto(pagoFinal(c)) + '</dd></div>') +
          (c.PARTIDOS_EQUIPO ? '<div><dt>Partidos por equipo</dt><dd>' + texto(c.PARTIDOS_EQUIPO) + '</dd></div>' : '') +
          (c.DESCANSO_CADA ? '<div><dt>Semana para recuperar</dt><dd>Cada ' + texto(c.DESCANSO_CADA) + ' jornadas</dd></div>' : '') + '</dl></section>' +
          (ligas.length ? '<table class="u-tabla aj5-t"><thead><tr><th>' + (grupos ? 'Grupo' : 'Liga') + '</th><th>Días y horas</th><th class="num">Gestor</th></tr></thead><tbody>' + ligas.map(function (l) {
            var hs = horarios(M.huecos, l.ID), g = M.ixStaff[l.ID_GESTOR];
            return '<tr tabindex="0" data-liga="' + texto(l.ID) + '"' + (S.liga === l.ID ? ' aria-current="true"' : '') + '><td class="u-tabla-t">' + texto(l.NOMBRE) + (l.NIVEL ? '<small>Nivel ' + texto(l.NIVEL) + '</small>' : '') + '</td>' +
              '<td>' + (hs.length ? texto(l.DIA_SEMANA + ', ' + hs.map(function (h) { return hora(h.HORA); }).filter(function (x, i, a) { return a.indexOf(x) === i; }).join(', ')) : '<span class="aj5-debe">Sin horarios</span>') + '</td>' +
              '<td class="num">' + texto(g ? g.APODO : '—') + '</td></tr>';
          }).join('') + '</tbody></table>' : vacio(grupos ? 'Sin grupos' : 'Sin ligas', grupos ? 'Cada grupo juega unos días con sus horarios.' : 'Una por día y nivel (martes N2), con su gestor y sus horarios.')) +
          '<div class="n-botones aj5-pie"><button type="button" class="u-btn" data-liga-nueva>' + ICO_MAS + (grupos ? 'Añadir grupo' : 'Añadir liga') + '</button></div></div>';
        var l = M.ligas.filter(function (x) { return x.ID === S.liga && x.ID_COMPETICION === c.ID; })[0];
        return '<div class="aj5-partida' + (l ? ' aj5-con' : '') + '">' + lista + (l ? '<aside class="aj5-ficha"><button type="button" class="u-btn u-btn-texto aj5-volver" data-liga-cerrar>' + ICO_ATRAS + 'Volver a la lista</button>' + fichaLiga(l, c) + '</aside>' : '') + '</div>';
      }
      function fichaLiga(l, c) {
        var g = M.ixStaff[l.ID_GESTOR], hs = horarios(M.huecos, l.ID);
        return '<div class="aj5-fcab"><div><h2>' + texto(l.NOMBRE) + '</h2><span class="aj5-suave">' + texto((c.NOMBRE_COMERCIAL || c.NOMBRE) + (g ? ', gestor ' + g.APODO : ', sin gestor')) + '</span></div>' +
            '<button type="button" class="u-btn" data-liga-editar>Editar la liga</button></div>' +
          (l.FECHA_CIERRE ? '<div class="aj5-toca"><span><b>Cerrada el ' + fecha(l.FECHA_CIERRE, true) + '</b>Sus equipos ya son fijos.</span></div>' : '') +
          ap('Horarios', (l.MINUTOS_PARTIDO ? l.MINUTOS_PARTIDO + ' minutos por partido' : ''), hs.length ? hs.map(function (h) {
            var cam = M.ixCampos[h.ID_CAMPO], a = M.ixStaff[h.ID_ARBITRO], fuera = (noCabe(M, h, l) || {}).t, fs = fechasDe(h);
            return '<div class="aj5-per' + (fuera ? ' aj5-revisar' : '') + '"><span>' + texto(h.DIA_SEMANA + ' ' + hora(h.HORA) + ', ' + (cam ? cam.NOMBRE + (M.ixIns[cam.ID_INSTALACION] ? ' (' + (M.ixIns[cam.ID_INSTALACION].NOMBRE_CORTO || M.ixIns[cam.ID_INSTALACION].NOMBRE) + ')' : '') : '')) +
              (fs ? '<small>' + texto(fs.charAt(0).toUpperCase() + fs.slice(1)) + '</small>' : '') + (fuera ? '<small class="aj5-debe">' + texto(fuera) + '</small>' : '') + '</span>' +
              '<span class="aj5-fin"><small>' + texto(a ? a.APODO : 'Sin árbitro') + '</small> <button type="button" class="u-btn u-btn-texto" data-hueco-arb="' + texto(h.ID) + '">Árbitro</button>' +
              '<button type="button" class="u-btn u-btn-texto" data-hueco-quitar="' + texto(h.ID) + '">Quitar el horario</button></span></div>';
          }).join('') : '<p class="aj5-nota">Sin horarios: el calendario no se puede generar.</p>') +
          '<p class="aj5-nota"><button type="button" class="u-btn-texto tp-link" data-ir-cu="' + texto(l.DIA_SEMANA) + '" data-cu-liga="' + texto(l.ID) + '">Cambiarlos en Campos y horarios</button>, por periodos, con lo que da cada campo y las otras ligas.</p>' +
          '<form class="aj5-nuevo" id="tp-hueco" novalidate><span class="u-etiqueta">Horario nuevo</span><div class="aj5-dos">' +
            '<label class="u-campo"><span class="u-oculto">Hora</span><input type="time" id="h-hora" step="300" min="19:00" max="23:30" required></label>' +
            '<label class="u-campo"><span class="u-oculto">Campo</span><select id="h-campo">' + opciones(camposTemp(c.ID_TEMPORADA), '', 'Campo') + '</select></label></div>' +
            '<p class="u-error" role="alert" hidden></p><button type="submit" class="u-btn u-btn-accion">Añadir horario</button></form>' +
          '<div class="n-botones aj5-pie"><button type="button" class="u-btn u-btn-texto" data-liga-quitar>Quitar ' + texto(l.NOMBRE) + '</button></div>';
      }
      function camposTemp(temp) {
        return M.ct.filter(function (x) { return x.ID_TEMPORADA === temp && x.ESTADO !== 'Descartado'; }).map(function (x) {
          var c = M.ixCampos[x.ID_CAMPO] || {}, i = M.ixIns[c.ID_INSTALACION] || {};
          return [x.ID_CAMPO, (i.NOMBRE_CORTO || i.NOMBRE || '') + ', ' + (c.NOMBRE || x.ID_CAMPO)];
        }).sort(function (a, b) { return a[1].localeCompare(b[1], 'es'); });
      }

      /* ======================= T0818 · después de preparar ======================= */

      var ICO_CANDADO = '<svg class="u-icono" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/></svg>';
      var ICO_AVISO = '<svg class="u-icono" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4l9 16H3z"/><path d="M12 10v4.5M12 17.3v.2"/></svg>';
      var ICO_MSJ = '<svg class="u-icono" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19.5l1.3-3.8A8 8 0 1 1 8.3 19z"/></svg>';
      var VER = 5; // los equipos que se ven de cada liga; los demás, al tocar «Ver los n»
      function cab(titulo, sub, extra) {
        return atras() + '<div class="aj5-fcab"><div><h2>' + texto(titulo) + '</h2>' + (sub ? '<span class="aj5-suave">' + texto(sub) + '</span>' : '') + '</div>' + (extra || '') + '</div>';
      }
      function compsTemp() {
        return M.comps.filter(function (c) { return c.ID_TEMPORADA === M.temp.ID && !esSupercopa(c, M) && M.ligas.some(function (l) { return l.ID_COMPETICION === c.ID; }); })
          .sort(function (a, b) { return orden(a.FECHA_INICIO, b.FECHA_INICIO); });
      }
      function compDe() { var c = M.ixComp[S.comp]; if (c && c.ID_TEMPORADA === M.temp.ID) return c; c = compsTemp()[0]; if (c) S.comp = c.ID; return c || null; }
      function nomComp(c) { return c ? c.NOMBRE_COMERCIAL || c.NOMBRE : ''; }
      function corto(l) { var n = String(l.NOMBRE || ''); return n.indexOf(': ') > 0 ? n.split(': ').slice(1).join(': ') : n; }
      function pestanas(lista, sel, attr) {
        return '<div class="u-pestanas tp-pest" role="tablist">' + lista.map(function (x) {
          if (!Array.isArray(x)) x = [x, x];
          return '<button type="button" role="tab" ' + attr + '="' + texto(x[0]) + '" aria-selected="' + (x[0] === sel ? 'true' : 'false') + '">' + texto(x[1]) + '</button>';
        }).join('') + '</div>';
      }
      function toca(t, d, botones, ok) { return '<div class="aj5-toca' + (ok ? ' aj5-toca-ok' : '') + '"><span><b>' + texto(t) + '</b>' + texto(d || '') + '</span>' + (botones ? '<span class="n-botones">' + botones + '</span>' : '') + '</div>'; }
      function aviso(x, c) { return '<div class="tp-aviso" style="--c:var(--estado-' + (c || 'pr') + ')"><b>' + texto(x.t) + '</b>' + (x.d ? '<span>' + texto(x.d) + '</span>' : '') + '</div>'; }
      function ligasCerradas(c) {
        return M.ligas.filter(function (l) { return l.ID_COMPETICION === c.ID && l.FECHA_CIERRE && !esElim(l); })
          .sort(function (a, b) { return DIAS.indexOf(a.DIA_SEMANA) - DIAS.indexOf(b.DIA_SEMANA) || entero(b.NIVEL) - entero(a.NIVEL) || String(a.NOMBRE).localeCompare(String(b.NOMBRE), 'es'); });
      }

      /* ---------- Repartir (L44-L49) ---------- */

      function htmlRepartir() {
        var c = compDe();
        if (c && porGrupos(M.ixComp[S.comp])) return htmlSortear(M.ixComp[S.comp]);
        if (!c) return atras() + vacio('Sin competiciones con ligas', 'Añade sus ligas en el paso Ligas.');
        var dias = diasComp(M, c.ID);
        if (dias.indexOf(S.dia) < 0) S.dia = dias[0];
        var rd = repartoDia(M, c.ID, S.dia), dia = S.dia.toLowerCase();
        var prop = S.prop && S.prop.comp === c.ID && S.prop.dia === S.dia ? S.prop : null, cambio = {};
        if (prop) prop.cambios.forEach(function (x) { cambio[x.inscripcion] = x; });
        var abiertas = rd.ligas.filter(function (g) { return !g.cerrada; });
        var sinPlazas = abiertas.length && abiertas.every(function (g) { return g.plazas === null; });
        var banner = prop ? toca('Propuesta del ' + dia + ': ' + (prop.cambios.length ? pl(prop.cambios.length, 'cambio', 'cambios') : 'ya está como saldría'),
              (prop.sinSitio.length ? pl(prop.sinSitio.length, 'equipo se queda', 'equipos se quedan') + ' sin sitio. ' : '') + 'No se guarda nada hasta «Aplicar».',
              '<button type="button" class="u-btn" data-rp-descartar>Descartar</button>' + (prop.cambios.length ? '<button type="button" class="u-btn u-btn-accion" data-rp-aplicar>Aplicar</button>' : ''))
          : S.desRep && S.desRep.comp === c.ID && S.desRep.dia === S.dia ? toca('Reparto del ' + dia + ' aplicado', pl(S.desRep.cambios.length, 'equipo cambiado', 'equipos cambiados') + '.',
              '<button type="button" class="u-btn" data-rp-deshacer>Deshacer</button>', true)
          : sinPlazas ? toca('Para proponer el reparto falta saber cuántos caben', 'Pon los partidos por equipo de la competición y los horarios de cada liga.', '<button type="button" class="u-btn" data-ir-cu="' + texto(S.dia) + '">Horarios del ' + texto(dia) + '</button>') : '';
        var puedeProp = !prop && abiertas.length && !sinPlazas && (rd.sinLiga.length || abiertas.some(function (g) { return g.equipos.length; }));
        // Con la propuesta, cada liga enseña cómo quedaría: los que entran y los que salen, marcados.
        var final = {}; rd.ligas.forEach(function (g) { final[g.l.ID] = g.equipos.slice(); });
        var sin = rd.sinLiga.slice();
        if (prop) {
          prop.cambios.forEach(function (x) {
            var e = rd.sinLiga.concat([].concat.apply([], rd.ligas.map(function (g) { return g.equipos; }))).filter(function (y) { return y.ID === x.inscripcion; })[0];
            if (!e) return;
            if (x.antes) final[x.antes] = final[x.antes].filter(function (y) { return y.ID !== e.ID; }); else sin = sin.filter(function (y) { return y.ID !== e.ID; });
            if (x.liga) final[x.liga].push(e); else sin.push(e);
          });
        }
        var tag = function (e) { var x = cambio[e.ID]; if (!x) return ''; var a = M.ixLiga[x.antes]; return '<span class="tp-tag">' + texto(x.liga ? (a ? 'de ' + corto(a) : 'entra') : 'sale') + '</span>'; };
        var mover = function (e, g) {
          if (prop || (g && g.cerrada)) return '';
          var ops = M.ligas.filter(function (l) { return l.ID_COMPETICION === c.ID && !l.FECHA_CIERRE && (!g || l.ID !== g.l.ID) && puedeDia(e.disp, l.DIA_SEMANA); })
            .sort(function (a, b) { return DIAS.indexOf(a.DIA_SEMANA) - DIAS.indexOf(b.DIA_SEMANA) || entero(b.NIVEL) - entero(a.NIVEL); }).map(function (l) { return [l.ID, l.NOMBRE]; });
          if (g) ops.unshift(['-', 'Sin liga']);
          return ops.length ? '<label class="tp-mover"><span class="u-oculto">Mover ' + texto(e.nombre) + ' a</span><select data-rp-mover="' + texto(e.ID) + '">' + opciones(ops, '', 'Mover a') + '</select></label>' : '';
        };
        var linea = function (e, g, rdx) {
          var mo = g && !g.cerrada ? mejorOtra(e, g, rdx) : 0;
          return '<div class="tp-eq' + (cambio[e.ID] ? ' tp-nuevo' : '') + '"><button type="button" class="tp-eq-n" data-eq-ver="' + texto(e.ID) + '"><b>' + texto(e.nombre) + '</b>' +
            '<small>' + (e.nivel ? 'Nivel ' + e.nivel + ': ' : '') + texto(e.nivelCorto) + (g ? '' : '. ' + texto(cuandoPuede(e))) + '</small>' +
            (mo ? '<small class="aj5-debe">Le iría mejor el nivel ' + mo + '</small>' : '') + '</button>' +
            (e.conf ? '' : pill('Sin señal', 'pr')) + tag(e) + mover(e, g) + '</div>';
        };
        var izq = '<div class="tp-sin"><h3>Sin liga <span>' + sin.length + '</span></h3>' + (sin.length ? sin.map(function (e) { return linea(e, null); }).join('') : '<p class="aj5-nota">Todos los que pueden el ' + texto(dia) + ' tienen liga.</p>') +
          (prop && prop.sinSitio.length ? aviso({ t: pl(prop.sinSitio.length, 'equipo no cabe', 'equipos no caben') + ' el ' + dia, d: 'Muévelos a otro día que puedan o déjalos en lista de espera.' }) : '') +
          (rd.espera.length ? '<h3>Lista de espera <span>' + rd.espera.length + '</span></h3>' + rd.espera.map(function (e) { return linea(e, null); }).join('') : '') + '</div>';
        var der = '<div class="tp-ligas">' + rd.ligas.map(function (g) {
          var eqs = final[g.l.ID].slice().sort(function (a, b) { return (cambio[b.ID] ? 1 : 0) - (cambio[a.ID] ? 1 : 0) || (b.nivel || 0) - (a.nivel || 0); });
          var n = eqs.length, todos = S.verTodos === g.l.ID;
          var plz = g.ideal ? pl(g.ideal.equipos, 'plaza', 'plazas') + ': ' + pl(g.horarios, 'horario', 'horarios') + ' y ' + c.PARTIDOS_EQUIPO + ' partidos por equipo, ' + (g.ideal.vueltas === 1 ? 'a una vuelta' : 'a dos vueltas')
            : !g.horarios ? 'Sin horarios: no se sabe cuántos caben' : 'Faltan horarios o los partidos por equipo';
          var cu = cuadra(n, g.horarios, c.PARTIDOS_EQUIPO);
          var pie = g.cerrada ? '<div class="tp-cerrada">' + ICO_CANDADO + '<span>Equipos fijos. ' + (g.partidos ? 'Con calendario.' : 'Calendario sin sacar.') + '</span></div><div class="n-botones">' +
              '<button type="button" class="u-btn" data-ir-cal="' + texto(g.l.ID) + '">Calendario</button>' + (g.partidos ? '' : '<button type="button" class="u-btn u-btn-texto" data-rp-abrir="' + texto(g.l.ID) + '">Volver a abrir</button>') + '</div>'
            : prop ? '' : g.faltan.length ? '<p class="aj5-nota">Para cerrarla falta la señal de ' + texto(g.faltan.slice(0, 3).map(function (e) { return e.nombre; }).join(', ') + (g.faltan.length > 3 ? ' y ' + (g.faltan.length - 3) + ' más' : '')) + '.</p>'
            : n < 2 ? '<p class="aj5-nota">Se cierra con al menos dos equipos.</p>' : '<div class="n-botones"><button type="button" class="u-btn u-btn-accion" data-rp-cerrar="' + texto(g.l.ID) + '">Cerrar ' + texto(corto(g.l)) + '</button></div>';
          return '<section class="tp-liga' + (g.cerrada ? ' tp-liga-cerrada' : '') + '"><div class="tp-liga-cab"><b>' + texto(g.l.NOMBRE) + '</b><span>' + n + (g.plazas !== null ? ' de ' + g.plazas : '') + (g.cerrada ? ', cerrada' : '') + '</span></div>' +
            '<p class="tp-plazas">' + texto(plz) + (g.cerrada ? '' : ' <button type="button" class="u-btn-texto tp-link" data-ir-cu="' + texto(S.dia) + '" data-cu-liga="' + texto(g.l.ID) + '">Ver los horarios</button>') + '</p>' +
            (cu && !cu.ok ? aviso({ t: cu.texto }) : cu && cu.texto ? '<p class="aj5-nota">' + texto(cu.texto) + '</p>' : '') +
            (g.cerrada || prop ? '' : enDos(g)) +
            (eqs.length ? (todos ? eqs : eqs.slice(0, VER)).map(function (e) { return linea(e, g, rd); }).join('') : '<p class="aj5-nota">Sin equipos.</p>') +
            (eqs.length > VER ? '<button type="button" class="u-btn-texto tp-link" data-ver-todos="' + texto(todos ? '' : g.l.ID) + '">' + (todos ? 'Ver menos' : 'Ver los ' + eqs.length) + '</button>' : '') + pie + '</section>';
        }).join('') + '</div>';
        return cab('Repartir ' + nomComp(c), 'Cada equipo, a una liga de su día y su nivel. Cerrada una liga, sus equipos quedan fijos.',
            puedeProp ? '<button type="button" class="u-btn u-btn-accion" data-rp-proponer>Proponer el reparto del ' + texto(dia) + '</button>' : '') +
          pestanas(dias, S.dia, 'data-tp-dia') + banner + '<div class="tp-rp">' + izq + der + '</div>';
      }
      /** T0900 · Las jugadoras que están en dos equipos de esta liga (el aviso «misma_liga» de Equipos): se dice antes de cerrarla. */
      function enDos(g) {
        var vistas = {}, ds = M.dobles.filter(function (a) {
          var d = a.DATOS || {};
          if (typeof d === 'string') { try { d = JSON.parse(d); } catch (e) { d = {}; } }
          if (d.liga !== g.l.ID || vistas[a.ID_JUGADORA]) return false;
          return (vistas[a.ID_JUGADORA] = true);
        });
        if (!ds.length) return '';
        return aviso({ t: ds.length === 1 ? 'Una jugadora está en dos equipos de esta liga' : ds.length + ' jugadoras están en dos equipos de esta liga',
          d: ds.slice(0, 3).map(function (a) { return a.DETALLE; }).join(' ') + (ds.length > 3 ? ' Y ' + (ds.length - 3) + ' más, en Equipos.' : '') });
      }
      function cuandoPuede(e) {
        var d = e.dias.map(function (x) { return x.dia.toLowerCase(); }).filter(function (x, i, a) { return a.indexOf(x) === i; });
        return !d.length ? 'Cualquier día' : d.length === 1 ? 'Solo ' + d[0] : 'Puede ' + d.slice(0, -1).join(', ') + ' y ' + d[d.length - 1];
      }
      function verEquipo(id) {
        var i = M.ixInsc[id]; if (!i) return;
        var h = M.niveles[id], fz = fuerza(i.NIVEL, h);
        var filas = h && entero(h.NIVEL) ? '<dl class="aj5-dl"><div><dt>' + texto(h.TEMPORADA) + '</dt><dd>' + texto(h.LIGA) + ', nivel ' + texto(h.NIVEL) + '</dd></div>' +
            '<div><dt>Quedó</dt><dd>' + (h.PUESTO ? texto(h.PUESTO + '.º de ' + h.EQUIPOS) : 'Sin clasificación') + '</dd></div><div><dt>Dice el equipo</dt><dd>' + texto(i.NIVEL ? 'Nivel ' + i.NIVEL : 'Nada') + '</dd></div></dl>' +
            '<p class="u-nota">Cuenta el de la clasificación: la campeona sube uno y la última baja uno. Si no te cuadra, muévelo a la liga que le va.</p>'
          : '';
        formulario(i.NOMBRE_EQUIPO + (fz.valor ? ', nivel ' + fz.valor : ''), fz.txt, filas + (h && entero(h.NIVEL) ? '' : campo('Nivel con el que se reparte', sel('f-nivel', ['1', '2', '3', '4', '5'], i.NIVEL, '—'), 'Es nuevo: cuenta el que dice. Puedes cambiarlo.')) +
          '<p class="u-nota">Días: ' + texto(diasDe(i.DISPONIBILIDAD).map(function (d) { return d.dia + (d.espera ? ' (lista de espera)' : ''); }).join(', ') || 'cualquiera') + (i.PREFERENCIA_HORARIA ? '. Prefiere: ' + texto(i.PREFERENCIA_HORARIA) : '') + '</p>',
          h && entero(h.NIVEL) ? 'Cerrar' : 'Guardar el nivel', function () {
            if (h && entero(h.NIVEL)) return '';
            return T.actualizar('INSCRIPCIONES_EQUIPOS', id, { NIVEL: val('f-nivel') }).then(function () { return 'Guardado'; });
          });
      }
      function repartir(cambios, msg) {
        return llamar('temporada_repartir', { cambios: cambios }).then(function () { if (msg) ctx.aviso(msg); pintar(); }, function (e) { ctx.aviso(limpio(e)); pintar(); });
      }

      /* ---------- T0311 · campos y horarios, por periodos (maqueta aprobada: https://claude.ai/artifact/A3jCMUVfk22GXzs78SqyKb) ---------- */

      var PX = 1.3, C = null, lleva = null, pinta1 = null; // C: lo que se ve ahora (periodo, día y sus horarios); lleva, lo que se arrastra; pinta1, la franja que se pinta
      function losDias(d) { return 'los ' + d.toLowerCase() + (/s$/.test(d) ? '' : 's'); }
      function nomFranja(m) { return m === 1440 ? '24:00' : hhmm(m % 1440); }
      function htmlCampos() {
        var ps = periodos(M, M.temp.ID), modo = '<div class="u-pestanas tp-cu-modo" role="tablist"><button type="button" role="tab" data-cu-modo="" aria-selected="' + !S.cuFecha + '">Por periodos</button>' +
          '<button type="button" role="tab" data-cu-modo="semana" aria-selected="' + !!S.cuFecha + '">Una semana</button></div>';
        C = null;
        var titulo = '<div class="aj5-fcab"><div><h2>Campos y horarios</h2></div>' + modo + '</div>';
        if (S.cuFecha) return titulo + htmlUnaSemana();
        if (!ps.length) return titulo + vacio('Aún no hay periodos', 'Salen solos de las fechas de las competiciones: añádelas en Pasos.');
        var p = periodoDe(ps, S.per || hoy()), i = ps.indexOf(p), fr = franjas(M, M.temp.ID), kopa = usosKopa(M, p), dias = {};
        S.per = S.per && p.d <= S.per && S.per <= p.f ? S.per : p.d;
        DIAS.forEach(function (d) { dias[d] = diaPeriodo(M, M.temp.ID, p, d, { fr: fr, kopa: kopa }); });
        // Los días de la semana en que juega alguien o da horas algún campo en la temporada (los mismos en todos los periodos).
        var hay = DIAS.filter(function (d) { return dias[d].ligas.length || dias[d].kopa.length || fr.some(function (x) { return x.dia === d; }) || M.ligas.some(function (l) { return l.DIA_SEMANA === d && (M.ixComp[l.ID_COMPETICION] || {}).ID_TEMPORADA === M.temp.ID; }); });
        if (!hay.length) hay = DIAS.slice(0, 5);
        if (hay.indexOf(S.dia) < 0) S.dia = hay.filter(function (d) { return dias[d].mal || dias[d].falta; })[0] || hay.filter(function (d) { return dias[d].ligas.length; })[0] || hay[0];
        var x = dias[S.dia], sel = x.horarios.filter(function (h) { return h.h.ID === S.hue; })[0], pinta2 = S.modoCu === 'disp';
        var fsel = pinta2 ? fr.filter(function (f) { return f.ids[0] === S.fra && f.d <= p.d && p.d <= f.f; })[0] : null;
        if (!x.ligas.some(function (l) { return l.l.ID === S.liga; })) S.liga = (x.ligas.filter(function (l) { return l.mal || l.falta > 0; })[0] || { l: { ID: '' } }).l.ID;
        C = { ps: ps, p: p, ult: i === ps.length - 1 || !ps.slice(i + 1).some(function (q) { return q.comps.some(function (c) { return p.comps.indexOf(c) >= 0; }); }), x: x, fr: fr, sel: pinta2 ? null : sel, fsel: fsel };
        var c = costePeriodo(M, M.temp.ID, p, { fr: fr }), total = ps.reduce(function (s, q) { return s + (q === p ? c : costePeriodo(M, M.temp.ID, q, { fr: fr })).periodo; }, 0);
        var nom = function (q) { return fecha(q.d, true) + ' a ' + fecha(q.f, true) + ', ' + enLista(q.comps.map(function (id) { return nomComp(M.ixComp[id]); })); };
        var flecha = function (n, et, no) { return '<button type="button" class="u-btn tp-cp-fl" data-cp-paso="' + n + '" aria-label="' + et + '"' + (no ? ' disabled' : '') + '>' + (n < 0 ? ICO_ATRAS : '<svg class="u-icono" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>') + '</button>'; };
        var cabeza = '<div class="tp-cp-per"><div class="tp-cp-el">' + flecha(-1, 'Periodo anterior', !i) + '<select id="cp-per" aria-label="Periodo">' +
            opciones(ps.map(function (q) { return [q.d, nom(q)]; }), p.d) + '</select>' + flecha(1, 'Periodo siguiente', i === ps.length - 1) + '</div>' +
          '<dl class="tp-cp-cif"><div><dd>' + texto(euros(c.semana)) + '</dd><dt>cada semana, sin IVA</dt></div><div><dd>' + texto(euros(c.periodo)) + '</dd><dt>este periodo</dt></div></dl>' +
          '<p class="tp-cp-que">' + texto(cambiaPeriodo(M, M.temp.ID, ps, i, { fr: fr })) + '</p></div>';
        var pest = '<div class="tp-cp-dias"><div role="tablist" aria-label="Día">' + hay.map(function (d) {
            var q = dias[d], t = q.mal ? '<small class="tp-cp-mal">' + pl(q.mal, 'no cabe', 'no caben') + '</small>' : q.falta ? '<small class="tp-cp-falta">' + pl(q.falta, 'falta', 'faltan') + '</small>' : '<small>' + (q.ligas.length ? 'Completo' : q.kopa.length ? 'Kopa' : 'Sin ligas') + '</small>';
            return '<button type="button" role="tab" data-cp-dia="' + d + '" aria-selected="' + (d === S.dia) + '">' + d + t + '</button>';
          }).join('') + '</div><div class="u-pestanas" role="tablist"><button type="button" role="tab" data-cp-modo="" aria-selected="' + !pinta2 + '">Ligas</button><button type="button" role="tab" data-cp-modo="disp" aria-selected="' + pinta2 + '">Disponibilidad</button></div></div>';
        var campos = camposDia(M, M.temp.ID, S.dia, x.horarios.map(function (h) { return h.h.ID_CAMPO; }).concat(x.kopa.map(function (k) { return k.campo; })), pinta2);
        return titulo + cabeza + pest + (campos.length ? '<div class="tp-cp-cuer"><div class="tp-cp-lado">' + (pinta2 ? ladoFranjas(fsel, p) : ladoLigas(x, sel)) + '</div>' + cuadro(x, campos, fr, p, pinta2) + '</div>'
            : vacio('Sin campos para ' + losDias(S.dia), 'Contrata los campos en Ajustes › Instalaciones y marca aquí, en Disponibilidad, las horas que dan.', pinta2 ? '' : '<div class="n-botones"><button type="button" class="u-btn" data-cp-modo="disp">Marcar las horas</button></div>')) +
          '<details class="aj5-ap tp-plegado tp-cp-coste"' + (S.coste ? ' open' : '') + '><summary>Lo que cuesta cada campo</summary><table class="tp-cp-tab"><thead><tr><th>Campo</th><th>Semana</th><th>Periodo</th></tr></thead><tbody>' +
            c.campos.sort(function (a, b) { return b.periodo - a.periodo; }).map(function (k) { return '<tr><td>' + texto(nomCampo(k.id)) + '<small>' + (k.n ? pl(k.n, 'partido por semana', 'partidos por semana') : 'Solo la fase final') + '</small></td><td>' + texto(euros(k.semana)) + '</td><td>' + texto(euros(k.periodo)) + '</td></tr>'; }).join('') +
            '<tr><th colspan="2">Toda la temporada</th><th>' + texto(euros(total)) + '</th></tr></tbody></table><p class="aj5-nota">Sin IVA y solo lo que se usa: cada horario por sus minutos y el precio del campo, sin los días sin partidos ni lo que no cabe.' +
            (c.sinPrecio.length ? ' Sin precio en Ajustes: ' + texto(enLista(c.sinPrecio.map(nomCampo))) + '.' : '') + '</p></details>';
      }
      function colorLiga(id) { var i = C ? C.x.ligas.map(function (l) { return l.l.ID; }).indexOf(id) : 0; return 'tp-cl' + (Math.max(0, i) % 6); }
      function ladoLigas(x, sel1) {
        if (sel1) {
          var h = sel1.h, f = fechasDe(h);
          return '<section class="tp-cp-fic" aria-label="Horario"><header><h3>' + texto(sel1.l.NOMBRE) + '</h3><button type="button" class="u-btn u-btn-texto" data-cp-cerrar>Cerrar</button></header><p>' + texto(hora(h.HORA) + ' en ' + nomCampo(h.ID_CAMPO) + (f ? ', ' + f : '')) + '. ' +
            (sel1.cabe ? '' : '<span class="tp-cp-mal">' + texto('No se da a esa hora ' + losDias(S.dia) + ' en este periodo.') + '</span> ') + 'Toca un hueco libre para moverlo.</p>' +
            '<div class="tp-cp-pie"><label class="u-campo"><span class="u-etiqueta">Árbitro habitual</span><select data-cp-arb>' + opciones(staffOps('arbitro'), h.ID_ARBITRO, 'Sin árbitro') + '</select></label>' +
            '<button type="button" class="u-btn" data-cp-quitar>Quitar</button></div></section>';
        }
        var l = x.ligas.filter(function (q) { return q.l.ID === S.liga; })[0];
        return (x.ligas.length ? '<div class="tp-cp-ligas">' + x.ligas.map(function (q) {
            var t = q.mal ? '<small class="tp-cp-mal">' + pl(q.mal, 'no cabe', 'no caben') + (q.falta > q.mal ? ', falta ' + (q.falta - q.mal) : '') + '</small>' : !q.hs.length ? '<small class="tp-cp-falta">Sin horarios</small>'
              : q.falta > 0 ? '<small class="tp-cp-falta">' + pl(q.falta, 'horario por poner', 'horarios por poner') + '</small>' : '<small>' + (q.equipos ? pl(q.equipos, 'equipo', 'equipos') + ', ' : '') + pl(q.ok, 'horario', 'horarios') + '</small>';
            return '<button type="button" class="' + colorLiga(q.l.ID) + '" data-cp-liga="' + texto(q.l.ID) + '" draggable="true" aria-pressed="' + (S.liga === q.l.ID) + '"><i></i><span><b>' + texto(corto(q.l)) + '</b>' + t + '</span></button>';
          }).join('') + '</div>' : '<p class="aj5-nota">' + (x.kopa.length ? 'Los días y campos de la Kopa se eligen en su paso Grupos.' : 'Ninguna liga ese día en este periodo.') + '</p>') + (l ? cabenEn(l) : '');
      }
      /** Cuántos equipos caben con sus horarios (L37) y otra hora que no sale en el cuadro. */
      function cabenEn(q) {
        var c = M.ixComp[q.l.ID_COMPETICION], id = ideal(q.ok, c.PARTIDOS_EQUIPO), mas = ideal(q.ok + 1, c.PARTIDOS_EQUIPO);
        var t = id ? 'Con ' + pl(q.ok, 'horario', 'horarios') + ' caben ' + pl(id.equipos, 'equipo', 'equipos') + (id.vueltas === 1 ? ' a una vuelta.' : ' a dos vueltas.') + (mas && mas.equipos !== id.equipos ? ' Con uno más, ' + mas.equipos + '.' : ' Uno más quedaría libre para recuperar.')
          : c.PARTIDOS_EQUIPO ? 'Con ' + pl(q.ok, 'horario', 'horarios') + ' no se llega a ' + c.PARTIDOS_EQUIPO + ' partidos por equipo.' : 'Faltan los partidos por equipo de la competición.';
        return '<p class="aj5-nota tp-cp-caben"><b>' + texto(corto(q.l)) + '</b>. ' + texto(t) + '</p><details class="tp-cp-otra"' + (S.otraHora ? ' open' : '') + '><summary>Otra hora</summary><form id="tp-cu-otra" novalidate><div class="aj5-dos">' +
          '<label class="u-campo"><span class="u-oculto">Hora</span><input type="time" id="cu-hora" step="300" min="19:00" max="23:30" required></label>' +
          '<label class="u-campo"><span class="u-oculto">Campo</span><select id="cu-campo">' + opciones(camposTemp(M.temp.ID), '', 'Campo') + '</select></label></div>' +
          '<p class="u-error" role="alert" hidden></p><button type="submit" class="u-btn">Añadir horario</button></form></details>';
      }
      function ladoFranjas(f, p) {
        if (!f) return '<p class="aj5-nota">Arrastra sobre una columna para marcar las horas que da ese campo; en el móvil, tócala. Toca unas horas ya marcadas para cambiarlas.</p>';
        var hs = [], t = M.temp; for (var m = Math.min(1080, f.a); m <= Math.max(1470, f.b); m += 15) hs.push([m, nomFranja(m)]);
        [f.a, f.b].forEach(function (v) { if (v % 15) hs.push([v, nomFranja(v)]); });
        hs.sort(function (a, b) { return a[0] - b[0]; });
        return '<section class="tp-cp-fic" aria-label="Horas del campo"><header><h3>' + texto(nomCampo(f.campo) + ', ' + f.dia.toLowerCase()) + '</h3><button type="button" class="u-btn u-btn-texto" data-cp-cerrar>Cerrar</button></header><div class="aj5-dos">' +
          '<label class="u-campo"><span class="u-etiqueta">Desde</span><select data-cp-fa>' + opciones(hs, f.a) + '</select></label><label class="u-campo"><span class="u-etiqueta">Hasta</span><select data-cp-fb>' + opciones(hs, f.b) + '</select></label></div>' +
          '<p class="aj5-nota">' + texto(f.d <= t.FECHA_INICIO && f.f >= t.FECHA_FIN ? 'Toda la temporada.' : 'Se da del ' + fecha(f.d, true) + ' al ' + fecha(f.f, true) + '.') + '</p>' +
          '<div class="n-botones"><button type="button" class="u-btn" data-cp-nodan>Ya no lo dan</button></div></section>';
      }
      /** El cuadro de un día: una columna por campo, con lo que da (blanco), los horarios de cada liga y los sitios libres. */
      function cuadro(x, campos, fr, p, pinta2) {
        var delDia = fr.filter(function (f) { return f.dia === S.dia; }), a = [], b = [];
        delDia.forEach(function (f) { a.push(f.a); b.push(f.b); });
        x.horarios.concat(x.kopa).forEach(function (h) { a.push(h.a); b.push(h.a + h.mins); });
        if (pinta2 || !a.length) { a.push(1080); b.push(1455); }
        var ini = Math.floor(Math.min.apply(null, a) / 30) * 30 - 15, fin = Math.max.apply(null, b) + 15, y = function (m) { return Math.round((m - ini) * PX); }, alto = y(fin), hs = '';
        C.ini = ini; C.fin = fin;
        for (var t = ini + 15; t < fin; t += 30) hs += '<span style="top:' + y(t) + 'px">' + hhmm(Math.floor(t / 60) % 24 * 60 + t % 60) + '</span>';
        var l = M.ixLiga[S.liga], mins = C.sel ? C.sel.mins : entero(l && l.MINUTOS_PARTIDO) || (x.horarios[0] || {}).mins || 45;
        var caja = function (m, d, q) { return 'style="top:' + (y(m) + (q || 0)) + 'px;height:' + Math.round(d * PX - 2 * (q || 0)) + 'px"'; };
        return '<div class="tp-cu-w tp-cp-w"><div class="tp-cp' + (pinta2 ? ' tp-cp-pin' : '') + '" style="--n:' + campos.length + '"><div class="tp-cp-esq"></div>' + campos.map(function (k) {
            var pr = k.ct ? precioCampo(M, k.ct, p.d > hoy() ? p.d : hoy()) : NaN;
            return '<div class="tp-cp-t">' + texto(k.nombre) + '<small' + (k.fuera ? ' class="tp-cp-mal"' : '') + '>' + texto(k.fuera ? 'No contratado' : [k.sitio, isNaN(pr) ? 'sin precio' : pr ? euros(pr) + '/h' : 'gratis'].filter(Boolean).join(', ')) + '</small></div>';
          }).join('') + '<div class="tp-cp-hs" style="height:' + alto + 'px">' + hs + '</div>' + campos.map(function (k) {
            var html = pinta2 ? delDia.filter(function (f) { return f.campo === k.id && f.d <= p.d && p.d <= f.f; }).map(function (f) {
                return '<button type="button" class="tp-cp-fr" data-cp-fr="' + texto(f.ids[0]) + '" aria-pressed="' + (C.fsel === f) + '" ' + caja(f.a, f.b - f.a) + '>' + nomFranja(f.a) + ' a ' + nomFranja(f.b) + '</button>';
              }).join('') : x.horas(k.id).map(function (f) { var de = Math.max(ini, f[0]); return '<div class="tp-cp-fr" ' + caja(de, Math.min(fin, f[1]) - de) + '></div>'; }).join('') +
              (x.ligas.length ? libresCampo(x, k.id, mins).map(function (m) { return '<button type="button" class="tp-cp-lib" data-cp-lib="' + texto(m + '|' + k.id) + '" aria-label="' + texto('Libre: ' + k.nombre + ' a las ' + hhmm(m)) + '" ' + caja(m, mins, 2) + '>Libre</button>'; }).join('') : '') +
              x.kopa.filter(function (u) { return u.campo === k.id; }).map(function (u) { return '<div class="tp-cp-h tp-cp-kopa" ' + caja(u.a, u.mins, 1) + '><b>' + texto(nomComp(M.ixComp[u.comp])) + '</b><small>' + hhmm(u.a) + '</small></div>'; }).join('') +
              x.horarios.filter(function (h) { return h.h.ID_CAMPO === k.id; }).map(function (h) {
                var ar = M.ixStaff[h.h.ID_ARBITRO];
                return '<button type="button" class="tp-cp-h ' + colorLiga(h.l.ID) + (h.cabe ? '' : ' tp-cp-no') + '" data-cp-h="' + texto(h.h.ID) + '" draggable="true" aria-pressed="' + (C.sel === h) + '" aria-label="' +
                  texto(h.l.NOMBRE + ', ' + hora(h.h.HORA) + ' en ' + k.nombre + (h.cabe ? '' : ': no cabe')) + '" ' + caja(h.a, h.mins, 1) + '><b>' + texto(corto(h.l)) + '</b><small' + (h.cabe ? '' : ' class="tp-cp-mal"') + '>' + texto(h.cabe ? hora(h.h.HORA) + ', ' + (ar ? ar.APODO : 'sin árbitro') : 'No cabe') + '</small></button>';
              }).join('');
            return '<div class="tp-cp-col" data-cp-col="' + texto(k.fuera ? '' : k.ct.ID) + '" style="height:' + alto + 'px">' + html + '</div>';
          }).join('') + '</div></div>';
      }
      /** Guarda un cambio desde el periodo que se ve, con su aviso: «Solo este periodo» (si después hay más) y «Deshacer». */
      function cambiar(fn, args, dicho, solo) {
        if (cambiar.va) return;
        cambiar.va = true;
        var p = C.p, ult = C.ult;
        llamar(fn, Object.assign({ desde: p.d }, args)).then(function (r) {
          cambiar.va = false; S.hue = ''; S.fra = '';
          if (r.desde > p.d) S.per = r.desde;
          var t = dicho + (solo ? ', solo este periodo' : ult && r.desde <= p.d ? '' : ', desde el ' + fecha(r.desde, true)) + (r.limite ? ', hasta el ' + fecha(r.limite.hasta, true) + ': después el sitio es de ' + r.limite.liga : '') + '.' +
            (r.partidos ? ' ' + pl(r.partidos, 'partido pasa', 'partidos pasan') + ' con él.' : '') + (r.quedan ? ' ' + pl(r.quedan, 'se queda donde estaba: su día', 'se quedan donde estaban: su día') + ' el campo está cerrado.' : '');
          var bs = [];
          if (!solo && !ult && r.hasta > p.f) bs.push({ t: 'Solo este periodo', f: function () { if (C && r.desde <= p.f) { C.p = p; C.ult = false; cambiar(fn, Object.assign({}, args, { hasta: p.f, en_vez_de: r.cambio }), dicho, true); } } });
          bs.push({ t: 'Deshacer', f: function () { llamar('temporada_campos_deshacer', { cambio: r.cambio }).then(function () { ctx.aviso('Deshecho'); pintar(); }, function (e) { ctx.aviso(limpio(e)); }); } });
          pintar(); ctx.aviso(t, bs);
        }, function (e) { cambiar.va = false; ctx.aviso(limpio(e)); pintar(); });
      }
      /** Mueve un horario. Si le quedan partidos por jugar en su sitio desde este periodo, pregunta antes si van con él. */
      function moverHorario(x, campoId, m) {
        var h = x.h, de = C.p.d > hoy() ? C.p.d : hoy(), hh = hhmm(m), args = { liga: h.ID_LIGA, horario: h.ID, hora: hh, campo: campoId }, dicho = corto(x.l) + ', a las ' + hh + ' en ' + nomCampo(campoId);
        if (hora(h.HORA) === hh && h.ID_CAMPO === campoId) return;
        var n = M.partidos.filter(function (p) { return p.ID_HUECO === h.ID && p.ESTADO === 'Programado' && p.FECHA >= de && rige(h, p.FECHA) && hora(p.HORA) === hora(h.HORA) && p.ID_CAMPO === h.ID_CAMPO; }).length;
        if (!n) { cambiar('temporada_horario', args, dicho); return; }
        ventana('<h2 id="tp-vt">¿Van también sus partidos?</h2><p class="u-nota">' + texto(x.l.NOMBRE + ' tiene ' + pl(n, 'partido', 'partidos') + ' por jugar a las ' + hora(h.HORA) + ' en ' + nomCampo(h.ID_CAMPO) + ' desde el ' + fecha(de, true) + '. Los ya jugados no cambian. A las capitanas no se les avisa solo.') + '</p>' +
          '<div class="n-botones"><button type="button" class="u-btn u-btn-accion" data-si>' + texto(n === 1 ? 'Sí, pasarlo a ' : 'Sí, pasarlos a ') + texto(nomCampo(campoId) + ', ' + hh) + '</button><button type="button" class="u-btn" data-no>Solo el horario</button><button type="button" class="u-btn u-btn-texto" data-cerrar>Cancelar</button></div>', function () {
          vent.querySelector('[data-si]').onclick = function () { cerrar(); cambiar('temporada_horario', Object.assign({ partidos: true }, args), dicho); };
          vent.querySelector('[data-no]').onclick = function () { cerrar(); cambiar('temporada_horario', args, dicho); };
        });
      }
      /** Lleva a un sitio lo que se ha elegido o arrastrado: un horario, o una liga (si tiene uno que no cabe, ese; si no, uno nuevo). */
      function soltar(que, campoId, m) {
        var x = que.h && C.x.horarios.filter(function (h) { return h.h.ID === que.h; })[0], q = que.l && C.x.ligas.filter(function (l) { return l.l.ID === que.l; })[0];
        if (!x && q) x = q.hs.filter(function (h) { return !h.cabe; })[0];
        if (x) moverHorario(x, campoId, m);
        else if (q) cambiar('temporada_horario', { liga: q.l.ID, hora: hhmm(m), campo: campoId }, corto(q.l) + ', a las ' + hhmm(m) + ' en ' + nomCampo(campoId));
        else ctx.aviso('Toca antes la liga que va aquí.');
      }
      function clicCampos(t) {
        var b;
        if ((b = t.closest('[data-cu-modo]'))) {
          if (!b.getAttribute('data-cu-modo')) S.cuFecha = '';
          else if (!S.cuFecha) { var f = C && C.p.d > hoy() ? C.p.d : hoy(); for (var i = 0; S.dia && diaSemana(f) !== S.dia && i < 7; i++) f = sumarDias(f, 1); S.cuFecha = f; }
          pintar(); return true;
        }
        if (S.vista !== 'cuadrante' || !C) return false;
        if ((b = t.closest('[data-cp-paso]'))) { S.per = C.ps[C.ps.indexOf(C.p) + +b.getAttribute('data-cp-paso')].d; S.hue = S.fra = ''; pintar(); return true; }
        if ((b = t.closest('[data-cp-dia]'))) { S.dia = b.getAttribute('data-cp-dia'); S.hue = S.fra = ''; pintar(); return true; }
        if ((b = t.closest('[data-cp-modo]'))) { S.modoCu = b.getAttribute('data-cp-modo'); S.hue = S.fra = ''; pintar(); return true; }
        if (t.closest('[data-cp-cerrar]')) { S.hue = S.fra = ''; pintar(); return true; }
        if ((b = t.closest('[data-cp-liga]'))) { S.liga = b.getAttribute('data-cp-liga'); S.hue = ''; pintar(); return true; }
        if ((b = t.closest('[data-cp-h]'))) { S.hue = S.hue === b.getAttribute('data-cp-h') ? '' : b.getAttribute('data-cp-h'); pintar(); return true; }
        if ((b = t.closest('[data-cp-fr]'))) { S.fra = b.getAttribute('data-cp-fr'); pintar(); return true; }
        if ((b = t.closest('[data-cp-lib]'))) { var x = b.getAttribute('data-cp-lib').split('|'); soltar(C.sel ? { h: C.sel.h.ID } : { l: S.liga }, x[1], +x[0]); return true; }
        if (t.closest('[data-cp-quitar]') && C.sel) { cambiar('temporada_horario', { liga: C.sel.h.ID_LIGA, horario: C.sel.h.ID }, corto(C.sel.l) + ', sin las ' + hora(C.sel.h.HORA) + ' en ' + nomCampo(C.sel.h.ID_CAMPO)); return true; }
        if (t.closest('[data-cp-nodan]') && C.fsel) { cambiar('temporada_franja', { campo_temporada: C.fsel.ct, dia: C.fsel.dia, franjas: C.fsel.ids, hasta: finFranja(C.fsel) }, 'Sin ' + nomCampo(C.fsel.campo) + ' ' + losDias(C.fsel.dia)); return true; }
        return false;
      }
      function finFranja(f) { return f.f < M.temp.FECHA_FIN ? f.f : null; }
      function cambioCampos(t) {
        if (S.vista !== 'cuadrante' || !C) return false;
        if (t.id === 'cp-per') { S.per = t.value; S.hue = S.fra = ''; pintar(); return true; }
        if (t.hasAttribute('data-cp-arb') && C.sel) {
          var h = C.sel.h, a = M.ixStaff[t.value];
          cambiar('temporada_horario', { liga: h.ID_LIGA, horario: h.ID, hora: hora(h.HORA), campo: h.ID_CAMPO, arbitro: t.value }, corto(C.sel.l) + ' a las ' + hora(h.HORA) + (a ? ', arbitra ' + a.APODO : ', sin árbitro')); return true;
        }
        if ((t.hasAttribute('data-cp-fa') || t.hasAttribute('data-cp-fb')) && C.fsel) {
          var f = C.fsel, de = +cuerpo.querySelector('[data-cp-fa]').value, a2 = +cuerpo.querySelector('[data-cp-fb]').value;
          if (a2 <= de) { ctx.aviso('Tiene que acabar después de empezar.'); pintar(); return true; }
          cambiar('temporada_franja', { campo_temporada: f.ct, dia: f.dia, franjas: f.ids, hora_desde: hhmm(de), hora_hasta: hhmm(a2 % 1440), hasta: finFranja(f) }, nomCampo(f.campo) + ' ' + losDias(f.dia) + ', de ' + nomFranja(de) + ' a ' + nomFranja(a2));
          return true;
        }
        return false;
      }
      /* Arrastrar un horario o una liga a un sitio libre, y pintar las horas que da un campo (con ratón; con el dedo, un toque). */
      el.addEventListener('dragstart', function (e) {
        var h = e.target.closest && e.target.closest('[data-cp-h]'), l = e.target.closest && e.target.closest('[data-cp-liga]');
        lleva = h ? { h: h.getAttribute('data-cp-h') } : l ? { l: l.getAttribute('data-cp-liga') } : null;
        if (lleva) { e.dataTransfer.setData('text/plain', 'horario'); e.dataTransfer.effectAllowed = 'move'; }
      });
      function encima(b) { [].forEach.call(cuerpo.querySelectorAll('.tp-cp-lib.tp-encima'), function (x) { if (x !== b) x.classList.remove('tp-encima'); }); if (b) b.classList.add('tp-encima'); }
      el.addEventListener('dragover', function (e) { var b = lleva && e.target.closest && e.target.closest('[data-cp-lib]'); if (!lleva) return; encima(b); if (b) e.preventDefault(); });
      el.addEventListener('dragend', function () { lleva = null; encima(null); });
      el.addEventListener('drop', function (e) {
        var b = lleva && e.target.closest && e.target.closest('[data-cp-lib]'), que = lleva; lleva = null;
        if (!b || !C) return;
        e.preventDefault(); encima(null);
        var x = b.getAttribute('data-cp-lib').split('|'); soltar(que, x[1], +x[0]);
      });
      function minutoEn(col, e) { return Math.max(C.ini, Math.min(C.fin, Math.round((C.ini + (e.clientY - col.getBoundingClientRect().top) / PX) / 15) * 15)); }
      el.addEventListener('pointerdown', function (e) {
        var c = e.button === 0 && C && e.target.closest && e.target.closest('.tp-cp-pin .tp-cp-col');
        if (!c || e.target.closest('[data-cp-fr]')) return;
        var n = document.createElement('div'); n.className = 'tp-cp-nueva'; c.appendChild(n);
        pinta1 = { c: c, n: n, a: minutoEn(c, e), b: null, x: e.clientX, y: e.clientY };
      });
      el.addEventListener('pointermove', function (e) {
        if (!pinta1 || e.pointerType !== 'mouse' || !C) return;
        pinta1.b = minutoEn(pinta1.c, e);
        var de = Math.min(pinta1.a, pinta1.b), a = Math.max(pinta1.a, pinta1.b);
        pinta1.n.style.top = (de - C.ini) * PX + 'px'; pinta1.n.style.height = (a - de) * PX + 'px';
      });
      el.addEventListener('pointercancel', function () { if (pinta1) pinta1.n.remove(); pinta1 = null; });
      document.addEventListener('pointerup', function (e) {
        var q = pinta1; if (!q) return;
        pinta1 = null; q.n.remove();
        if (!C || !document.body.contains(q.c)) return;
        var ctId = q.c.getAttribute('data-cp-col'), ct = M.ct.filter(function (x) { return x.ID === ctId; })[0], b = q.b == null ? q.a : q.b, de = Math.min(q.a, b), a = Math.max(q.a, b);
        if (!ct) { ctx.aviso('Ese campo no está contratado: contrátalo en Ajustes › Instalaciones.'); return; }
        // Un toque, sin arrastrar: de 21:00 a 24:00, y luego se cambian.
        if (a - de < 30) { if (Math.abs(e.clientX - q.x) + Math.abs(e.clientY - q.y) > 12) return; de = 1260; a = 1440; }
        if (C.fr.some(function (f) { return f.ct === ct.ID && f.dia === S.dia && f.d <= C.p.d && C.p.d <= f.f && f.a < a && f.b > de; })) { ctx.aviso('Ese campo ya se da a esas horas: tócalas para cambiarlas.'); return; }
        cambiar('temporada_franja', { campo_temporada: ct.ID, dia: S.dia, hora_desde: hhmm(de % 1440), hora_hasta: hhmm(a % 1440) }, nomCampo(ct.ID_CAMPO) + ' ' + losDias(S.dia) + ', de ' + nomFranja(de) + ' a ' + nomFranja(a));
      });
      el.addEventListener('toggle', function (e) { if (e.target.classList.contains('tp-cp-coste')) S.coste = e.target.open; if (e.target.classList.contains('tp-cp-otra')) S.otraHora = e.target.open; }, true);

      /** «Una semana» (L37 y L63): lo de una fecha, con los campos cerrados y sus partidos. Solo para ver. */
      function htmlUnaSemana() {
        var cu = cuadrante(M, M.temp.ID, S.cuFecha);
        S.dia = cu.dia;
        return '<label class="u-campo tp-cu-dia"><span class="u-etiqueta">Día</span><input type="date" id="cu-fecha" value="' + texto(S.cuFecha) + '"></label>' +
          (cu.campos.length && cu.horas.length ? '<div class="tp-cu-w"><table class="tp-cu"><thead><tr><th></th>' + cu.campos.map(function (k) { return '<th>' + texto(k.nombre) + '<small>' + texto(k.fuera ? 'No contratado' : k.sitio) + '</small></th>'; }).join('') + '</tr></thead><tbody>' +
          cu.horas.map(function (hh) {
            return '<tr><th>' + texto(hh) + '</th>' + cu.campos.map(function (k) {
              var x = cu.celda(hh, k.id), lp = x.partido ? M.ixLiga[x.partido.ID_LIGA] : null;
              if (x.partido) return '<td><span class="tp-c ' + (x.abierto ? 'tp-otra' : 'tp-mal') + '">' + texto(lp ? corto(lp) : '') + (x.abierto ? '' : '<a href="?s=ligas" data-sx="LIGAS">Moverlo en Ligas</a>') + '</span></td>';
              if (x.hueco) return '<td><span class="tp-c ' + (x.abierto ? 'tp-otra' : 'tp-mal') + '"' + (x.abierto ? '' : ' title="Campo cerrado ese día"') + '>' + texto(corto(x.liga)) + '<small>' + (x.abierto ? 'Sin partido' : 'Cerrado') + '</small></span></td>';
              return '<td><span class="tp-c ' + (x.abierto ? 'tp-libre2">Libre' : 'tp-no">Cerrado') + '</span></td>';
            }).join('') + '</tr>';
          }).join('') + '</tbody></table></div><p class="aj5-nota">Rayado: el campo cerrado ese día. En naranja, un horario o un partido en un campo cerrado.</p>'
            : vacio('Nada el ' + cu.dia.toLowerCase() + ' ' + fecha(S.cuFecha), 'Ese día no juega ninguna liga de la temporada.'));
      }

      /* ---------- el calendario de una liga (casos 4, 5, 21 y 46; L42, L56, L58-L60) ---------- */

      var K_ORDEN = 'kon_tp_huecos_';
      function ordenGuardado(liga) { try { return JSON.parse(localStorage.getItem(K_ORDEN + liga) || '[]') || []; } catch (e) { return []; } }
      function guardarOrden(liga, o) { try { localStorage.setItem(K_ORDEN + liga, JSON.stringify(o)); } catch (e) { /* sin almacenamiento: se olvida */ } }
      function nomEq(id) { var i = M.ixInsc[id] || {}; return i.SELECCION ? conBandera(i.SELECCION) + ' (' + (i.NOMBRE_EQUIPO || id) + ')' : i.NOMBRE_EQUIPO || id; }
      function nomCampo(id) { return (M.ixCampos[id] || {}).NOMBRE || id; }
      function htmlCalendario() {
        var l = M.ixLiga[S.liga], ck = l ? M.ixComp[l.ID_COMPETICION] : M.ixComp[S.comp];
        if (porGrupos(ck) && ck.ID_TEMPORADA === M.temp.ID) return htmlCalendarioKopa(ck);
        if (!l || (M.ixComp[l.ID_COMPETICION] || {}).ID_TEMPORADA !== M.temp.ID) {
          var c0 = compDe(), ls = c0 ? M.ligas.filter(function (x) { return x.ID_COMPETICION === c0.ID; }).sort(function (a, b) { return DIAS.indexOf(a.DIA_SEMANA) - DIAS.indexOf(b.DIA_SEMANA) || entero(b.NIVEL) - entero(a.NIVEL); }) : [];
          return cab('Calendario' + (c0 ? ' de ' + nomComp(c0) : ''), 'Elige la liga.') + (ls.length ? '<div class="aj5-ap">' + ls.map(function (x) {
            var np = M.partidos.filter(function (p) { return p.ID_LIGA === x.ID; }).length;
            return '<button type="button" class="aj5-per tp-fila" data-cal-liga="' + texto(x.ID) + '"><span><b>' + texto(x.NOMBRE) + '</b><small>' + texto(np ? pl(np, 'partido', 'partidos') : x.FECHA_CIERRE ? 'Cerrada: sin calendario' : 'Sin cerrar') + '</small></span>' +
              '<span class="aj5-fin">' + (np ? pill('Con calendario', 'co') : x.FECHA_CIERRE ? pill('Por generar', 'pr') : pill('Sin cerrar', 'ni')) + '</span></button>';
          }).join('') + '</div>' : vacio('Sin ligas', ''));
        }
        var c = M.ixComp[l.ID_COMPETICION], ya = M.partidos.filter(function (p) { return p.ID_LIGA === l.ID; }).sort(function (a, b) { return orden(a.FECHA + hora(a.HORA), b.FECHA + hora(b.HORA)); });
        var ant = M.anteriores[l.ID], emp = empezada(M, l.ID);
        if (!S.cal || S.cal.liga !== l.ID) S.cal = { liga: l.ID, semilla: 0, orden: ordenGuardado(l.ID), otra: false };
        var deshacer = ant && !emp && (!ant.PRIMERA || ant.PRIMERA >= hoy()) ? '<button type="button" class="u-btn" data-cal-deshacer>Deshacer</button>' : '';
        if (ya.length && !S.cal.otra) {
          var js = {}; ya.forEach(function (p) { (js[p.JORNADA] = js[p.JORNADA] || []).push(p); });
          return cab('Calendario de ' + l.NOMBRE, pl(ya.length, 'partido', 'partidos') + ' desde el ' + fecha(ya[0].FECHA) + '. Se cambian en Ligas.',
              '<div class="n-botones">' + deshacer + (emp ? '' : '<button type="button" class="u-btn" data-cal-otra>Generar otra vez</button>') + '<a class="u-btn" href="?s=ligas" data-sx="LIGAS">Ver en Ligas</a></div>') +
            (ant && deshacer ? toca('Generado otra vez', 'El de antes se puede recuperar hasta que empiece la primera jornada.', '', true) : '') +
            '<div class="tp-jors">' + Object.keys(js).sort(function (a, b) { return a - b; }).map(function (n) {
              return jornadaHtml(n, js[n].map(function (p) {
                var x = { FECHA: p.FECHA, HORA: hora(p.HORA), ID_CAMPO: p.ID_CAMPO, LOCAL: p.ID_INSCRIPCION_LOCAL, VISITANTE: p.ID_INSCRIPCION_VISITANTE, ID_ARBITRO: p.ID_ARBITRO, FASE: p.FASE, RONDA: p.RONDA, PUESTO_LOCAL: p.PUESTO_LOCAL, PUESTO_VISITANTE: p.PUESTO_VISITANTE };
                if (p.FASE && !(p.ID_INSCRIPCION_LOCAL && p.ID_INSCRIPCION_VISITANTE)) {
                  var semis = ya.filter(function (y) { return y.FASE === p.FASE && y.RONDA === 'Semifinal'; }).sort(function (a, b) { return orden(String(a.ID), String(b.ID)); })
                    .map(function (y) { return [y.PUESTO_LOCAL, y.PUESTO_VISITANTE]; });
                  x.ref = { de: p.RONDA === 'Tercer puesto' ? 'Perdedora' : 'Ganadora', semis: semis };
                }
                return x;
              }), [], n === '1');
            }).join('') + '</div>';
        }
        // T0832 · los días que no pueden sus equipos, de la base: hasta tenerlos, no se guarda
        if (S.cal.np === undefined) {
          S.cal.np = null;
          var cal0 = S.cal;
          ctx.llamar('ligas_dias_no_pueden_liga', [{ liga: l.ID }]).then(function (x) { cal0.np = x || []; }, function () { cal0.np = []; }).then(function () { if (S.cal === cal0) pintar(); });
        }
        var g = generar(M, { liga: l.ID, orden: S.cal.orden, semilla: S.cal.semilla, hoy: hoy(), noPueden: S.cal.np || [] });
        S.cal.g = S.cal.np ? g : null;
        var usa = g.huecos.filter(function (h) { return h.USA; }).length;
        var huecos = '<section class="tp-huecos"><h3>Horarios, por preferencia</h3>' + (g.huecos.length ? g.huecos.map(function (h, i) {
          return (i === usa && usa < g.huecos.length ? '<div class="tp-corte">' + pl(usa, 'partido', 'partidos') + ' por jornada; los demás, para recuperar</div>' : '') +
            '<div class="tp-hu' + (h.USA ? '' : ' tp-hu-lib') + '"><span class="tp-hu-n">' + (i + 1) + '</span><span class="tp-hu-t">' + texto(h.HORA + ', ' + nomCampo(h.ID_CAMPO)) + (h.FECHAS ? '<small>' + texto(h.FECHAS) + '</small>' : '') + '</span>' +
            '<button type="button" class="u-btn u-btn-texto" data-cal-mover="' + i + '|-1"' + (i ? '' : ' disabled') + ' aria-label="Subir">' + window.UN.icono('sube') + '</button>' +
            '<button type="button" class="u-btn u-btn-texto" data-cal-mover="' + i + '|1"' + (i < g.huecos.length - 1 ? '' : ' disabled') + ' aria-label="Bajar">' + window.UN.icono('baja') + '</button></div>';
        }).join('') : '<p class="aj5-nota">Sin horarios.</p>') + '<button type="button" class="u-btn-texto tp-link" data-ir-cu="' + texto(l.DIA_SEMANA) + '" data-cu-liga="' + texto(l.ID) + '">Cambiar los horarios</button></section>';
        var jors = '<section class="tp-jors"><h3>' + pl(g.jornadas.length, 'jornada', 'jornadas') + (g.jornadas.length ? ', desde el ' + texto(fecha(g.jornadas[0].fecha)) : '') + '</h3>' +
          jornadasConSaltos(g) + (g.fase && g.fase.semanas.length ? '<div class="tp-salto">Fase final: semifinales y, la semana siguiente, final y tercer puesto, por los puestos de la clasificación' +
            (g.fase.descansa ? ' (la ' + g.fase.descansa + '.ª no la juega)' : '') + '.</div>' + g.fase.semanas.map(function (sm) { return jornadaHtml(sm.jornada, sm.partidos, [], false); }).join('') : '') + '</section>';
        var avs = '<section class="tp-avs"><h3>' + (g.problemas.length ? 'No se puede guardar' : g.avisos.length ? 'Lo que no ha podido cumplir' : 'Todo cuadra') + '</h3>' +
          g.problemas.map(function (t) { return aviso({ t: t }, 'bl'); }).join('') + g.avisos.map(function (x) { return aviso(x, 'pr'); }).join('') + g.bien.map(function (x) { return aviso(x, 'co'); }).join('') + '</section>';
        var guardar = g.problemas.length ? '' : !S.cal.np ? '<button type="button" class="u-btn u-btn-accion" disabled>Mirando los días que no pueden…</button>' : '<button type="button" class="u-btn u-btn-accion" data-cal-guardar>' + (ya.length ? 'Guardar este calendario' : 'Guardar el calendario') + '</button>';
        return cab('Calendario de ' + l.NOMBRE, (ya.length ? 'Sin guardar: el guardado sigue hasta que guardes este. ' : 'Sin guardar. ') + pl(g.equipos.length, 'equipo', 'equipos') + ' y ' + c.PARTIDOS_EQUIPO + ' partidos cada uno.',
            '<div class="n-botones">' + (ya.length ? '<button type="button" class="u-btn u-btn-texto" data-cal-volver>Dejar el guardado</button>' : '') +
            '<button type="button" class="u-btn" data-cal-sorteo>Otro sorteo</button>' + guardar + '</div>') +
          '<div class="tp-cal">' + huecos + jors + avs + '</div>';
      }
      function jornadaHtml(n, ps, descansa, abierta, movidos) {
        var fase = ps.length && ps.every(function (p) { return !!p.FASE; }) ? (ps.every(function (p) { return p.RONDA === 'Semifinal'; }) ? 'Semifinales' : 'Finales') : '';
        return '<details class="tp-jor"' + (abierta ? ' open' : '') + '><summary><b>' + (fase || 'Jornada ' + texto(n)) + '</b><span>' + texto(ps.length ? diaSemana(ps[0].FECHA).toLowerCase() + ' ' + fecha(ps[0].FECHA, true) : '') +
          (descansa.length ? ', descansa ' + texto(descansa.map(nomEq).join(', ')) : '') + '</span></summary>' +
          ps.slice().sort(function (a, b) { return orden(a.HORA + a.ID_CAMPO, b.HORA + b.ID_CAMPO); }).map(function (p) {
            return '<div class="tp-p"><span>' + texto(p.HORA) + '</span><span>' + texto(nomCampo(p.ID_CAMPO)) + '</span><span>' + texto(p.FASE && !(p.LOCAL && p.VISITANTE) ? (p.RONDA === 'Semifinal' ? p.FASE : p.RONDA + ' de ' + p.FASE) + ': ' + ladoFase(p, 'l') + ' – ' + ladoFase(p, 'v') : nomEq(p.LOCAL) + ' – ' + nomEq(p.VISITANTE)) + '</span>' +
              '</div>';
          }).join('') + (movidos || []).map(function (p) {
            // T0832 · el partido de quien no puede ese día, en la semana para recuperar
            return '<div class="tp-p tp-p-mov"><span>—</span><span></span><span>' + texto(nomEq(p.LOCAL) + ' – ' + nomEq(p.VISITANTE) + ', el ' + fecha(p.FECHA, true)) + '</span></div>';
          }).join('') + '</details>';
      }
      function jornadasConSaltos(g) {
        var sal = g.saltados.slice(), out = '';
        g.jornadas.forEach(function (j, i) {
          var antes = sal.filter(function (s) { return s.fecha < j.fecha; }); sal = sal.filter(function (s) { return s.fecha >= j.fecha; });
          if (antes.length) out += '<div class="tp-salto">' + texto(antes.map(function (s) {
            return diaSemana(s.fecha).toLowerCase() + ' ' + fecha(s.fecha, true) + ': ' + (s.recuperar ? 'descanso para recuperar' + (s.partidos || []).map(function (p) {
              return '. ' + nomEq(p.LOCAL) + ' – ' + nomEq(p.VISITANTE) + ', a las ' + p.HORA + ' en ' + nomCampo(p.ID_CAMPO); // T0832
            }).join('') : s.motivo);
          }).join('. ')) + '</div>';
          out += jornadaHtml(j.n, j.partidos, j.descansa, i === 0, j.movidos);
        });
        return out;
      }


      /* ======================= T0820 · la Kopa: grupos y eliminatoria ======================= */

      function ligasDeKopa(c) { return M.ligas.filter(function (l) { return l.ID_COMPETICION === c.ID; }); }
      function gruposDe(c) { return ligasDeKopa(c).filter(function (l) { return !esElim(l); }).sort(function (a, b) { return String(a.NOMBRE).localeCompare(String(b.NOMBRE), 'es'); }); }
      function partidosKopa(c) { var ids = ligasDeKopa(c).map(function (l) { return l.ID; }); return M.partidos.filter(function (p) { return ids.indexOf(p.ID_LIGA) >= 0; }); }
      function diasKopa(c) {
        return M.diasComp.filter(function (d) { return d.ID_COMPETICION === c.ID; }).sort(function (a, b) { return orden(a.FECHA, b.FECHA) || orden(hora(a.HORA_DESDE), hora(b.HORA_DESDE)) || orden(nomCampo(a.ID_CAMPO), nomCampo(b.ID_CAMPO)); });
      }
      function diaLargo(f) { return diaSemana(f) + ' ' + fecha(f, true); }

      /** El paso Grupos de la Kopa: el formato, los días con sus campos y horas (juntos por semana) y, ya sorteados, sus grupos. */
      function htmlGruposKopa(c) {
        // Antes del sorteo (sin la liga de la eliminatoria), un grupo suelto hecho a mano no cuenta: lo que sale es lo que daría el sorteo.
        var f = formatoKopa(c), gs = ligasDeKopa(c).some(esElim) ? gruposDe(c) : [], ds = diasKopa(c), conCal = partidosKopa(c).length > 0, sem = diasKopaSemana(M, c.ID);
        var conf = M.insc.filter(function (i) { return i.ID_COMPETICION === c.ID && i.ESTADO === 'Confirmada'; }).map(function (i) { return equipo(i, M.niveles); });
        var n = conf.length, sorteo1 = gs.length ? null : sortearKopa(conf, f, 1, sem), ng = gs.length || sorteo1.length;
        var nv = (gs.length ? gs : sorteo1).map(function (l) { return l.CATEGORIA || l.categoria || ''; }).filter(function (x, i, a) { return a.indexOf(x) === i; }).length || 1;
        var formato = ap('Cómo se juega', '', '<dl class="aj5-dl"><div><dt>Días</dt><dd>' + texto(sem.length ? enLista(sem).toLowerCase().replace(/^./, function (x) { return x.toUpperCase(); }) + ': cada equipo, uno de los que puede; un partido por semana' : 'Aún sin fechas') + '</dd></div>' +
            '<div><dt>Grupos</dt><dd>' + texto('De ' + f.equipos + (n ? ': ' + pl(ng, 'grupo', 'grupos') + ' con ' + n + ' equipos' + (gs.length ? '' : ' (al sortear)') : '')) + '</dd></div>' +
            '<div><dt>Niveles</dt><dd>' + texto(nv > 1 ? nv + ' por día (' + NIVELES_KOPA.slice(0, nv).join(', ') + ')' : 'Uno') + (f.categorias ? '' : ' <small>(automático: 2 con más de 16 equipos un día)</small>') + '</dd></div>' +
            '<div><dt>Partidos</dt><dd>' + texto(f.minutos + ' minutos') + '</dd></div></dl>' +
            '<p class="aj5-nota">' + texto(resumenDias(f, ng, n, nv, sem.length)) + '</p>' +
            (conCal ? '<p class="aj5-nota">Con calendario, el formato ya no cambia.</p>' : '<div class="n-botones"><button type="button" class="u-btn" data-k-formato>Cambiar cómo se juega</button></div>'));
        // Los días, juntos por serie: el mismo día de la semana, campo, horas, para qué y árbitro, semana tras semana.
        var series = {};
        ds.forEach(function (d) {
          var k = (d.FASE === 'Fase final' ? d.FECHA : diaSemana(d.FECHA)) + '|' + d.ID_CAMPO + '|' + hora(d.HORA_DESDE) + '|' + hora(d.HORA_HASTA) + '|' + (d.FASE || '') + '|' + (d.ID_ARBITRO || '');
          (series[k] = series[k] || []).push(d);
        });
        var lista = Object.keys(series).map(function (k) { return series[k].sort(function (a, b) { return orden(a.FECHA, b.FECHA); }); })
          .sort(function (a, b) { return (a[0].FASE === 'Fase final') - (b[0].FASE === 'Fase final') || numDia(diaSemana(a[0].FECHA)) - numDia(diaSemana(b[0].FECHA)) || orden(nomCampo(a[0].ID_CAMPO), nomCampo(b[0].ID_CAMPO)); });
        var dias = ap('Días, campos y horas', ds.length ? pl(ds.map(function (d) { return d.FECHA; }).filter(function (x, i, a) { return a.indexOf(x) === i; }).length, 'fecha', 'fechas') : '', (lista.length ? lista.map(function (s) {
          var d = s[0], cam = M.ixCampos[d.ID_CAMPO], a = M.ixStaff[d.ID_ARBITRO], ins = cam && M.ixIns[cam.ID_INSTALACION], ff = d.FASE === 'Fase final';
          var cuando1 = ff ? 'Fase final, ' + diaLargo(d.FECHA).toLowerCase() : diaSemana(d.FECHA) + (s.length > 1 ? ', ' + pl(s.length, 'semana', 'semanas') + ' (del ' + fecha(d.FECHA, true) + ' al ' + fecha(s[s.length - 1].FECHA, true) + ')' : ' ' + fecha(d.FECHA, true));
          return '<div class="aj5-per"><span><b>' + texto(cuando1) + '</b><small>' + texto((cam ? cam.NOMBRE : d.ID_CAMPO) + (ins ? ' (' + (ins.NOMBRE_CORTO || ins.NOMBRE) + ')' : '') + ', ' +
              hora(d.HORA_DESDE) + ' a ' + hora(d.HORA_HASTA) + (ff ? '' : ', ' + (d.FASE === 'Grupos' ? 'grupos' : d.FASE === 'Eliminatoria' ? 'eliminatoria' : 'grupos y eliminatoria')) + ', ' + (a ? a.APODO : 'sin árbitro')) + '</small></span>' +
            '<span class="aj5-fin"><button type="button" class="u-btn u-btn-texto" data-k-dia-quitar="' + texto(s.map(function (x) { return x.ID; }).join(',')) + '">Quitar el día</button></span></div>';
        }).join('') : '<p class="aj5-nota">Sin días todavía: el día de la semana con sus campos y horas, semana tras semana, y el día de la fase final.</p>') +
          '<div class="n-botones aj5-pie"><button type="button" class="u-btn u-btn-accion" data-k-dia-nuevo>' + ICO_MAS + 'Añadir un campo</button></div>');
        var grupos = gs.length ? ap('Grupos', pl(gs.length, 'grupo', 'grupos'), gs.map(function (l) {
          var eqs = M.insc.filter(function (i) { return i.ID_LIGA === l.ID && i.ESTADO !== 'Baja'; });
          return '<div class="aj5-per"><span><b>' + texto(l.NOMBRE + ' (' + [String(l.DIA_SEMANA || '').toLowerCase(), l.CATEGORIA].filter(String).join(', ') + ')') + '</b><small>' + texto(eqs.map(function (i) { return nomEq(i.ID); }).join(', ') || 'Sin equipos') + '</small></span>' +
            '<span class="aj5-fin">' + (l.FECHA_CIERRE ? pill('Cerrado', 'co') : pill('Abierto', 'pr')) + '</span></div>';
        }).join('') + '<p class="aj5-nota">Salen del sorteo (paso Sortear).</p>') : '';
        return '<div class="aj5-lista">' + atras() + '<div class="aj5-fcab"><div><h2>' + texto(nomComp(c)) + '</h2><span class="aj5-suave">' + texto(c.TIPO + ', ' + cuando(c).toLowerCase()) + '</span></div></div>' +
          formato + dias + grupos + '</div>';
      }
      function formFormato(c) {
        var f = formatoKopa(c);
        formulario('Cómo se juega ' + nomComp(c), 'El formato de ' + String(c.FECHA_INICIO || '').slice(0, 4) + ': se puede cambiar hasta tener calendario.',
          '<div class="aj5-dos">' + campo('Equipos por grupo', inp('f-eq', f.equipos, 'number', ' min="2" max="8"'), 'Si no salen iguales, alguno con uno menos.') +
            campo('Pasan de cada grupo', inp('f-pasan', f.pasan, 'number', ' min="1"'), 'Las primeras de cada grupo.') + '</div>' +
          '<div class="aj5-dos">' + campo('Y además, las mejores siguientes', inp('f-mej', f.mejores, 'number', ' min="0"'), 'Por la clasificación conjunta: con 1 de cada grupo, las mejores segundas.') +
            campo('Empate en la eliminatoria', sel('f-empate', [['Penaltis', 'Penaltis'], ['Mejor clasificada', 'Pasa la mejor clasificada']], f.empate)) + '</div>' +
          '<div class="aj5-dos">' + campo('Minutos por partido', inp('f-min', f.minutos, 'number', ' min="10"'), 'Lo que ocupa el campo.') +
            campo('Descanso mínimo', inp('f-desc', f.descanso, 'number', ' min="0"'), 'Minutos entre dos partidos de un equipo.') + '</div>' +
          campo('Niveles', sel('f-niv', [['', 'Automático: 2 con más de 16 equipos'], ['1', 'Uno: todos juntos'], ['2', 'Dos: Oro y Plata'], ['3', 'Tres: Oro, Plata y Bronce']], f.categorias ? String(f.categorias) : ''),
            'Como las ligas, dentro de cada día: los de más nivel juntos; cada nivel, con su eliminatoria y su campeona.') +
          '<label class="aj5-check"><input type="checkbox" id="f-cons"' + (f.consolacion ? ' checked' : '') + '><span>Las que no pasan juegan la consolación</span></label>' +
          '<label class="aj5-check"><input type="checkbox" id="f-tercer"' + (f.tercer ? ' checked' : '') + '><span>Partido por el tercer puesto</span></label>',
          'Guardar el formato', function () {
            var v = { GRUPO_EQUIPOS: num(val('f-eq')), GRUPO_PASAN: num(val('f-pasan')), MEJORES_SIGUIENTES: num(val('f-mej')) || 0, EMPATE_ELIMINATORIA: val('f-empate'),
              MINUTOS_PARTIDO: num(val('f-min')), DESCANSO_MINUTOS: num(val('f-desc')) || 0, CONSOLACION: !!val('f-cons'), TERCER_PUESTO: !!val('f-tercer'),
              CATEGORIAS: val('f-niv') === '' ? '' : num(val('f-niv')) };
            if (isNaN(v.GRUPO_EQUIPOS) || isNaN(v.GRUPO_PASAN) || isNaN(v.MINUTOS_PARTIDO)) throw new Error('Rellena los equipos por grupo, cuántos pasan y los minutos.');
            return T.actualizar('COMPETICIONES', c.ID, v).then(function () { S.sorteo = null; return 'Guardado'; });
          });
      }
      function formDiaKopa(c, d) {
        var f0 = d ? d.FECHA : (diasKopa(c).slice(-1)[0] || {}).FECHA || c.FECHA_INICIO;
        formulario(d ? 'Cambiar el campo del ' + diaLargo(d.FECHA).toLowerCase() : 'Un campo', nomComp(c) + ': el primer día que se juega en él (los martes, el primer martes).',
          '<div class="aj5-dos">' + campo('Día', inp('f-fecha', f0, 'date', ' min="' + c.FECHA_INICIO + '" max="' + c.FECHA_FIN + '"')) +
            campo('Campo', sel('f-campo', camposTemp(c.ID_TEMPORADA).concat(M.campos.filter(function (x) { return !camposTemp(c.ID_TEMPORADA).some(function (y) { return y[0] === x.ID; }); }).map(function (x) { return [x.ID, ((M.ixIns[x.ID_INSTALACION] || {}).NOMBRE_CORTO || '') + ', ' + x.NOMBRE]; })), d && d.ID_CAMPO, 'Campo')) + '</div>' +
          '<div class="aj5-dos">' + campo('Desde', inp('f-desde', d ? hora(d.HORA_DESDE) : '10:00', 'time', ' step="300"'), 'El primer partido.') +
            campo('Hasta', inp('f-hasta', d ? hora(d.HORA_HASTA) : '20:00', 'time', ' step="300"'), 'El último acaba antes.') + '</div>' +
          '<div class="aj5-dos">' + campo('Para', sel('f-fase', [['', 'Grupos y eliminatoria de su día'], ['Grupos', 'Solo los grupos'], ['Eliminatoria', 'Solo la eliminatoria de su día'], ['Fase final', 'La fase final (todos juntos)']], d ? d.FASE || '' : '')) +
            campo('Árbitro', sel('f-arb', staffOps('arbitro'), d && d.ID_ARBITRO, 'Sin árbitro')) + '</div>' +
          (d ? '' : '<label class="aj5-check"><input type="checkbox" id="f-rep" checked><span>Cada semana, ese día, hasta el final de la competición</span></label>'),
          d ? 'Guardar el campo' : 'Añadir el campo', function () {
            var v = { ID_COMPETICION: c.ID, FECHA: val('f-fecha'), ID_CAMPO: val('f-campo'), HORA_DESDE: val('f-desde'), HORA_HASTA: val('f-hasta'), FASE: val('f-fase'), ID_ARBITRO: val('f-arb') };
            if (!v.FECHA || !v.ID_CAMPO || !v.HORA_DESDE || !v.HORA_HASTA) throw new Error('Di el día, el campo y las horas.');
            if (d) return T.actualizar('DIAS_COMPETICION', d.ID, v).then(function () { S.cal = null; return 'Guardado'; });
            var fechas = [v.FECHA];
            if (val('f-rep') && v.FASE !== 'Fase final') for (var x = sumarDias(v.FECHA, 7); x <= c.FECHA_FIN; x = sumarDias(x, 7)) fechas.push(x);
            return fechas.reduce(function (h, x) { return h.then(function () { return T.crear('DIAS_COMPETICION', Object.assign({}, v, { FECHA: x })); }); }, Promise.resolve())
              .then(function () { S.cal = null; return fechas.length > 1 ? 'Añadido, ' + pl(fechas.length, 'semana', 'semanas') : 'Añadido'; });
          });
      }

      /** Sortear los grupos (16 de febrero en la maqueta): por niveles, retocable a mano, y cerrarlos. */
      function htmlSortear(c) {
        var f = formatoKopa(c), gs = gruposDe(c), conCal = partidosKopa(c).length > 0;
        var conf = M.insc.filter(function (i) { return i.ID_COMPETICION === c.ID && i.ESTADO === 'Confirmada'; }).map(function (i) { return equipo(i, M.niveles); });
        var sinSenal = M.insc.filter(function (i) { return i.ID_COMPETICION === c.ID && i.ESTADO === 'Solicitada'; });
        var cerrados = gs.length > 1 && gs.every(function (l) { return l.FECHA_CIERRE; }) && ligasDeKopa(c).some(esElim);
        var sem = diasKopaSemana(M, c.ID);
        var deAhora = function () { return gs.map(function (l) { return { nombre: l.NOMBRE, dia: l.DIA_SEMANA, categoria: l.CATEGORIA || '', equipos: conf.filter(function (e) { return e.liga === l.ID; }).map(function (e) { return e.ID; }) }; }); };
        if (!S.sorteo || S.sorteo.comp !== c.ID) S.sorteo = { comp: c.ID, semilla: 1 + Math.floor(Math.random() * 99999), grupos: cerrados ? deAhora() : null, tocado: false };
        if (!S.sorteo.grupos) S.sorteo.grupos = sortearKopa(conf, f, S.sorteo.semilla, sem);
        var G = S.sorteo.grupos, ix = indice(conf), editable = !conCal;
        var cats = G.map(function (g) { return g.categoria || ''; }).filter(function (x, i, a) { return a.indexOf(x) === i; });
        var diasG = DIAS.filter(function (d) { return G.some(function (g) { return g.dia === d; }); });
        var bloques = []; (diasG.length ? diasG : ['']).forEach(function (d) { cats.forEach(function (k) { if (G.some(function (g) { return (g.dia || '') === d && (g.categoria || '') === k; })) bloques.push({ dia: d, cat: k }); }); });
        var dispar = bloques.some(function (bq) { var tam = G.filter(function (g) { return (g.dia || '') === bq.dia && (g.categoria || '') === bq.cat; }).map(function (g) { return g.equipos.length; }); return tam.length > 1 && Math.max.apply(null, tam) - Math.min.apply(null, tam) > 1; });
        var noPuede = []; G.forEach(function (g) { g.equipos.forEach(function (id) { var e = ix[id]; if (e && g.dia && !puedeDia(e.disp, g.dia)) noPuede.push(e.nombre + ' (' + g.dia.toLowerCase() + ')'); }); });
        var fuera = conf.filter(function (e) { return !G.some(function (g) { return g.equipos.indexOf(e.ID) >= 0; }); });
        var sub = conf.length ? pl(conf.length, 'equipo confirmado', 'equipos confirmados') + (diasG.length ? ', cada uno en un día que puede (' + diasG.join(' o ').toLowerCase() + ')' : '') +
          (cats.length > 1 ? ', ' + cats.length + ' niveles por día' : '') + ' y ' + pl(G.length, 'grupo', 'grupos') + (G.length ? ' de ' + f.equipos : '') : 'Aún no hay equipos confirmados';
        var botones = editable && conf.length >= 4 ? '<div class="n-botones"><button type="button" class="u-btn" data-k-sortear>Sortear de nuevo</button>' +
          (cerrados && !S.sorteo.tocado ? '' : '<button type="button" class="u-btn u-btn-accion" data-k-cerrar' + (fuera.length ? ' disabled' : '') + '>' + (cerrados ? 'Cerrar con estos cambios' : 'Cerrar grupos') + '</button>') + '</div>' : '';
        var h = cab('Sortear los grupos de ' + nomComp(c), sub, botones);
        if (conCal) h += toca('Con calendario', 'Los grupos ya no cambian. Para cambiarlos, quita antes el calendario.');
        else if (cerrados && !S.sorteo.tocado) h += toca('Grupos cerrados', 'Si sorteas de nuevo o mueves un equipo, vuelve a cerrarlos.', '', true);
        else if (G.length) h += '<p class="aj5-nota">' + texto(resumenDias(f, G.length, conf.length, cats.length, diasG.length)) + ' El nivel de cada equipo es el de Repartir (su liga del año pasado o el que dice). Mueve un equipo de grupo si hace falta y ciérralos: quedan fijos y ya se puede generar el calendario.</p>';
        if (sinSenal.length) h += aviso({ t: pl(sinSenal.length, 'equipo sin señal', 'equipos sin señal') + ': no entran en el sorteo', d: sinSenal.slice(0, 4).map(function (i) { return i.NOMBRE_EQUIPO; }).join(', ') + (sinSenal.length > 4 ? ' y ' + (sinSenal.length - 4) + ' más' : '') + '. Se confirman en Equipos.' });
        if (dispar) h += aviso({ t: 'Grupos de distinto tamaño', d: G.map(function (g) { return g.nombre.replace('Grupo ', '') + ': ' + g.equipos.length; }).join(', ') + '. La conjunta compara por partido jugado, pero mejor parejos.' });
        var sinSel = conf.filter(function (e) { return !(M.ixInsc[e.ID] || {}).SELECCION; }).length;
        if (sinSel) h += aviso({ t: pl(sinSel, 'equipo sin selección', 'equipos sin selección'), d: 'La elige la capitana al apuntarse; aquí se puede poner o cambiar tocando el equipo.' }, 'ni');
        if (!sem.length) h += aviso({ t: 'Faltan los días', d: 'Añade en el paso Grupos los días de la semana con sus campos y horas: cada equipo juega uno de ellos.' }, 'bl');
        if (noPuede.length) h += aviso({ t: pl(noPuede.length, 'equipo en un día que no puede', 'equipos en un día que no pueden'), d: noPuede.join(', ') + '. Muévelos a un grupo de su día.' }, 'bl');
        if (fuera.length) h += aviso({ t: pl(fuera.length, 'equipo sin grupo', 'equipos sin grupo'), d: fuera.map(function (e) { return e.nombre; }).join(', ') + (sem.length ? ': no puede ninguno de los días (' + sem.join(', ').toLowerCase() + ').' : ': sortea de nuevo.') }, 'bl');
        if (!conf.length) return h + vacio('Sin equipos que sortear', 'Los equipos con la señal pagada salen aquí.');
        var ops = G.map(function (g, i) { return [String(i), g.nombre + (g.dia || g.categoria ? ' (' + [String(g.dia || '').toLowerCase(), g.categoria].filter(String).join(', ') + ')' : '')]; });
        return h + bloques.map(function (bq) {
          return ((bq.dia || bq.cat) ? '<h3 class="tp-k-nivel">' + texto([bq.dia, bq.cat ? 'nivel ' + bq.cat : ''].filter(String).join(', ').replace(/^./, function (x) { return x.toUpperCase(); })) + '</h3>' : '') + '<div class="tp-k-grupos">' + G.map(function (g, gi) {
            if ((g.dia || '') !== bq.dia || (g.categoria || '') !== bq.cat) return '';
            return '<section class="tp-k-gr"><h3>' + texto(g.nombre) + ' <span>' + g.equipos.length + '</span></h3>' + g.equipos.map(function (id) {
              var e = ix[id] || { nombre: nomEq(id) }, sl = (M.ixInsc[id] || {}).SELECCION;
              return '<div class="tp-k-eq"><button type="button" class="tp-k-sel" data-k-sel="' + texto(id) + '" title="Poner o cambiar su selección"><b>' + texto(sl ? conBandera(sl) : e.nombre) + '</b><small>' +
                texto((sl ? e.nombre + ', n' : 'Sin selección, n') + 'ivel ' + (e.nivel || '?') + (e.dias.length ? '; puede ' + e.dias.map(function (x) { return x.dia.toLowerCase(); }).join(' y ') : '')) + '</small></button>' +
                (editable ? '<label><span class="u-oculto">Mover a</span><select data-k-mover="' + texto(id) + '">' + opciones(ops, String(gi)) + '</select></label>' : '') + '</div>';
            }).join('') + '</section>';
          }).join('') + '</div>';
        }).join('');
      }

      /** El calendario de la Kopa: entero, por días; con el guardado, quitarlo, generarlo otra vez y pasar un día a otro (lluvia). */
      function htmlCalendarioKopa(c) {
        var gs = gruposDe(c), ya = partidosKopa(c), f = formatoKopa(c);
        var cerrados = gs.length > 1 && gs.every(function (l) { return l.FECHA_CIERRE; }) && ligasDeKopa(c).some(esElim);
        // Primero los días: sin ellos tampoco se puede sortear por días.
        if (!diasKopa(c).length) return cab('Calendario de ' + nomComp(c), '') + vacio('Faltan los días', 'Los días, campos y horas, en el paso Grupos.', '<div class="n-botones"><button type="button" class="u-btn u-btn-accion" data-paso="ligas" data-comp="' + texto(c.ID) + '">Ir al paso Grupos</button></div>');
        if (!cerrados) return cab('Calendario de ' + nomComp(c), 'Primero, los grupos.') + vacio('Los grupos aún no están cerrados', 'Sortéalos y ciérralos en el paso Sortear.', '<div class="n-botones"><button type="button" class="u-btn u-btn-accion" data-paso="repartir" data-comp="' + texto(c.ID) + '">Sortear los grupos</button></div>');
        var emp = ya.some(function (p) { return p.ESTADO !== 'Programado' || p.FECHA < hoy(); });
        if (ya.length && !(S.cal && S.cal.comp === c.ID && S.cal.otra)) {
          var porDia = {}; ya.forEach(function (p) { (porDia[p.FECHA] = porDia[p.FECHA] || []).push(p); });
          var dias = Object.keys(porDia).sort(), pendientes = dias.filter(function (d) { return porDia[d].some(function (p) { return p.ESTADO === 'Programado'; }) && d >= hoy(); });
          return cab('Calendario de ' + nomComp(c), pl(ya.length, 'partido', 'partidos') + ', del ' + fecha(dias[0], true) + ' al ' + fecha(dias[dias.length - 1], true) + '. Se juegan y se cambian en Ligas.',
              '<div class="n-botones">' + (emp ? '' : '<button type="button" class="u-btn u-btn-texto" data-k-quitar-cal>Quitar el calendario</button><button type="button" class="u-btn" data-k-otra>Generar otra vez</button>') +
              (pendientes.length ? '<button type="button" class="u-btn" data-k-lluvia>Un día no se juega</button>' : '') + '<a class="u-btn" href="?s=ligas" data-sx="LIGAS">Ver en Ligas</a></div>') +
            '<div class="tp-jors">' + dias.map(function (d, i) { return diaKopaHtml(d, porDia[d].map(function (p) { return partidoKopa(p, c); }), i === 0, f, gs.length); }).join('') + '</div>';
        }
        if (!S.cal || S.cal.comp !== c.ID || !S.cal.g) S.cal = { comp: c.ID, semilla: (S.cal && S.cal.comp === c.ID && S.cal.semilla) || 0, otra: !!ya.length };
        var g = S.cal.g = generarKopa(M, { comp: c.ID, semilla: S.cal.semilla, hoy: hoy() });
        var avs = '<section class="tp-avs"><h3>' + (g.problemas.length ? 'No se puede guardar' : g.avisos.length ? 'Lo que no ha podido cumplir' : 'Todo cuadra') + '</h3>' +
          g.problemas.map(function (t) { return aviso({ t: t }, 'bl'); }).join('') + g.avisos.map(function (x) { return aviso(x, 'pr'); }).join('') + g.bien.map(function (x) { return aviso(x, 'co'); }).join('') + '</section>';
        var guardar = g.problemas.length ? '' : '<button type="button" class="u-btn u-btn-accion" data-k-guardar>' + (ya.length ? 'Guardar este calendario' : 'Guardar el calendario') + '</button>';
        var lista = g.dias.map(function (d, i) {
          return diaKopaHtml(d.fecha, d.partidos.map(function (p) { return { FECHA: p.FECHA, HORA: p.HORA, ID_CAMPO: p.ID_CAMPO, LOCAL: p.LOCAL, VISITANTE: p.VISITANTE, GRUPO: p.GRUPO, CRUCE: p.CRUCE, CATEGORIA: p.CATEGORIA, OL: p.ORIGEN_LOCAL, OV: p.ORIGEN_VISITANTE, ARB: p.ID_ARBITRO }; }), i === 0, f, gs.length);
        }).join('');
        return cab('Calendario de ' + nomComp(c), (ya.length ? 'Sin guardar: el guardado sigue hasta que guardes este. ' : 'Sin guardar. ') + pl(gs.length, 'grupo', 'grupos') + ' todos contra todos y la eliminatoria.',
            '<div class="n-botones">' + (ya.length ? '<button type="button" class="u-btn u-btn-texto" data-k-volver>Dejar el guardado</button>' : '') +
            '<button type="button" class="u-btn" data-k-otro>Otro orden</button>' + guardar + '</div>') +
          '<div class="tp-cal tp-cal-k"><section class="tp-jors"><h3>' + pl(g.dias.length, 'día', 'días') + (g.dias.length ? ', desde el ' + texto(fecha(g.dias[0].fecha)) : '') + '</h3>' + lista + '</section>' + avs + '</div>';
      }
      function partidoKopa(p, c) {
        return { FECHA: p.FECHA, HORA: hora(p.HORA), ID_CAMPO: p.ID_CAMPO, LOCAL: p.ID_INSCRIPCION_LOCAL, VISITANTE: p.ID_INSCRIPCION_VISITANTE, GRUPO: p.CRUCE ? '' : p.ID_LIGA, CRUCE: p.CRUCE, CATEGORIA: p.CRUCE ? (M.ixLiga[p.ID_LIGA] || {}).CATEGORIA : '',
          OL: p.ORIGEN_LOCAL, OV: p.ORIGEN_VISITANTE, ARB: p.ID_ARBITRO, ESTADO: p.ESTADO };
      }
      /** Un día de la Kopa: cada partido con su hora, campo, grupo o cruce y quién juega (o de dónde sale). */
      function diaKopaHtml(f, ps, abierta, fk, ng) {
        var cruces = ps.filter(function (p) { return p.CRUCE; }).length;
        return '<details class="tp-jor"' + (abierta ? ' open' : '') + '><summary><b>' + texto(diaLargo(f)) + '</b><span>' + texto(pl(ps.length, 'partido', 'partidos') + (cruces === ps.length ? ', eliminatoria' : cruces ? ', grupos y eliminatoria' : ', grupos')) + '</span></summary>' +
          ps.slice().sort(function (a, b) { return orden(a.HORA, b.HORA) || String(nomCampo(a.ID_CAMPO)).localeCompare(String(nomCampo(b.ID_CAMPO)), 'es', { numeric: true }); }).map(function (p) {
            var que = p.CRUCE ? nombreCruce(p.CRUCE) + (p.CATEGORIA ? ' (' + p.CATEGORIA + ')' : '') : ((M.ixLiga[p.GRUPO] || {}).NOMBRE || '') + ((M.ixLiga[p.GRUPO] || {}).CATEGORIA ? ' (' + M.ixLiga[p.GRUPO].CATEGORIA + ')' : ''); // T1006: sin «·»
            var ngc = function (o) { var dd = diaDe(o); return M.ligas.filter(function (l) { return l.ID_COMPETICION === S.comp && !esElim(l) && (l.CATEGORIA || '') === (p.CATEGORIA || '') && (!dd || l.DIA_SEMANA === dd); }).length || ng; };
            var quien = (p.LOCAL ? nomEq(p.LOCAL) : origenKopa(p.OL, fk, ngc(p.OL))) + ' – ' + (p.VISITANTE ? nomEq(p.VISITANTE) : origenKopa(p.OV, fk, ngc(p.OV)));
            return '<div class="tp-p tp-p-k"><span>' + texto(p.HORA) + '</span><span>' + texto(nomCampo(p.ID_CAMPO)) + '</span><span><small>' + texto(que) + '</small>' + texto(quien) + '</span></div>';
          }).join('') + '</details>';
      }
      function formLluvia(c) {
        var ya = partidosKopa(c).filter(function (p) { return p.ESTADO === 'Programado' && p.FECHA >= hoy(); });
        var dias = ya.map(function (p) { return p.FECHA; }).filter(function (x, i, a) { return a.indexOf(x) === i; }).sort();
        var sem = diasKopaSemana(M, c.ID), conPartidos = partidosKopa(c).map(function (p) { return p.FECHA; });
        // Lo que propone: el siguiente día de la Kopa del mismo día de la semana sin partidos; si no hay, una semana después.
        var propuesta = function (de) {
          var libres = diasKopa(c).map(function (d) { return d.FECHA; }).filter(function (x, i, a) { return a.indexOf(x) === i && x > de && diaSemana(x) === diaSemana(de) && conPartidos.indexOf(x) < 0; }).sort();
          return libres[0] || sumarDias(de, 7);
        };
        formulario('Un día no se juega', 'Llueve o no se puede jugar: lo que queda de ese día pasa a otro, a las mismas horas y en los mismos campos.',
          campo('El día que no se juega', sel('f-de', dias.map(function (d) { return [d, diaLargo(d) + ', ' + pl(ya.filter(function (p) { return p.FECHA === d; }).length, 'partido', 'partidos')]; }), dias[0])) +
          campo('Se juega el', inp('f-a', dias[0] ? propuesta(dias[0]) : '', 'date', ' min="' + hoy() + '" max="' + c.FECHA_FIN + '"'), 'Si choca con algo (otro partido en ese campo, el descanso de un equipo, la eliminatoria antes de tiempo), no se mueve nada y te dice qué.') +
          '<p class="u-nota" id="f-a-aviso" hidden></p>',
          'Pasarlo', function () {
            if (!val('f-de') || !val('f-a')) throw new Error('Di los dos días.');
            return llamar('kopa_mover_dia', { competicion: c.ID, de: val('f-de'), a: val('f-a') }).then(function (r) { return 'Pasados ' + pl(r.movidos, 'partido', 'partidos') + ' al ' + fecha(val('f-a'), true); },
              // La base nombra el cruce por su código («2O1»): en palabras, «Martes: octavos 1».
              function (e) { throw new Error(String((e && e.message) || e).replace(/Así (\S+) se jugaría/, function (x, k) { return 'Así «' + nombreCruce(k) + '» se jugaría'; })); });
          }, function (f) {
            var de = f.querySelector('#f-de'), a = f.querySelector('#f-a'), av = f.querySelector('#f-a-aviso');
            // Un día que no es de la Kopa se puede (un jueves de recuperación), pero se dice: los equipos se apuntaron a su día.
            var mirar = function () {
              var d = a.value && diaSemana(a.value), fuera = d && sem.length && sem.indexOf(d) < 0;
              av.hidden = !fuera;
              av.textContent = fuera ? 'Ojo: los ' + d.toLowerCase() + ' no son días de la Kopa (' + enLista(sem).toLowerCase() + '): los equipos se apuntaron a su día. Avísales antes.' : '';
            };
            if (de) de.onchange = function () { a.value = propuesta(de.value); mirar(); };
            if (a) a.oninput = a.onchange = mirar;
            mirar();
          });
      }
      function formSeleccion(id) {
        var i = M.ixInsc[id] || {};
        formulario('Selección de ' + (i.NOMBRE_EQUIPO || id), 'Con ella juega la Kopa; no puede repetirse.',
          campo('Selección', inp('f-sel', i.SELECCION || '', 'text', ' placeholder="Brasil" autocomplete="off" list="f-sel-lista"') +
            '<datalist id="f-sel-lista">' + SELECCIONES.map(function (x) { return '<option value="' + texto(x.nombre) + '">'; }).join('') + '</datalist>', 'Vacía: juega con su nombre. Con una de la lista, sale con su bandera.'),
          'Guardar la selección', function () {
            var nueva = seleccionLimpia(val('f-sel')), otro = nueva && M.insc.filter(function (x) { return x.ID !== id && x.ID_COMPETICION === i.ID_COMPETICION && x.ESTADO !== 'Baja' && claveSel(x.SELECCION) === claveSel(nueva); })[0];
            if (otro) throw new Error(nueva + ' ya es la de ' + (otro.NOMBRE_EQUIPO || otro.ID) + '. Elige otra.');
            return T.actualizar('INSCRIPCIONES_EQUIPOS', id, { SELECCION: nueva }).then(function () { return 'Guardado'; },
              function (e) { throw new Error(String((e && e.message) || e).replace(/^.*?SELECCION:\s*/, '')); });
          });
      }
      function clicKopa(t) {
        var b, c = M.ixComp[S.comp];
        if ((b = t.closest('[data-k-sel]'))) { formSeleccion(b.getAttribute('data-k-sel')); return true; }
        if (t.closest('[data-k-formato]')) { formFormato(c); return true; }
        if (t.closest('[data-k-dia-nuevo]')) { formDiaKopa(c, null); return true; }
        if ((b = t.closest('[data-k-dia]'))) { formDiaKopa(c, M.diasComp.filter(function (d) { return d.ID === b.getAttribute('data-k-dia'); })[0]); return true; }
        if ((b = t.closest('[data-k-dia-quitar]'))) {
          b.getAttribute('data-k-dia-quitar').split(',').reduce(function (h, id) { return h.then(function () { return T.borrar('DIAS_COMPETICION', id); }); }, Promise.resolve())
            .then(function () { S.cal = null; ctx.aviso('Quitado'); pintar(); }, function (e) { ctx.aviso(limpio(e)); pintar(); });
          return true;
        }
        if (t.closest('[data-k-sortear]')) { S.sorteo = { comp: c.ID, semilla: 1 + Math.floor(Math.random() * 99999), grupos: null, tocado: true }; pintar(); return true; }
        if ((b = t.closest('[data-k-cerrar]'))) {
          b.disabled = true;
          llamar('kopa_grupos', { competicion: c.ID, grupos: S.sorteo.grupos }).then(function (r) { S.sorteo = null; S.cal = null; ctx.aviso('Grupos cerrados: ' + pl(r.grupos, 'grupo', 'grupos') + ' con ' + r.equipos + ' equipos'); pintar(); },
            function (e) { b.disabled = false; ctx.aviso(limpio(e)); });
          return true;
        }
        if (t.closest('[data-k-otro]')) { S.cal = { comp: c.ID, semilla: 1 + Math.floor(Math.random() * 99999), otra: S.cal && S.cal.otra }; pintar(); return true; }
        if (t.closest('[data-k-otra]')) { S.cal = { comp: c.ID, semilla: 0, otra: true }; pintar(); return true; }
        if (t.closest('[data-k-volver]')) { S.cal = null; pintar(); return true; }
        if ((b = t.closest('[data-k-guardar]'))) {
          var g = S.cal.g, ya = partidosKopa(c).length;
          b.disabled = true;
          llamar('kopa_calendario', { competicion: c.ID, partidos: paraGuardarKopa(g), rehacer: ya > 0 }).then(function (n) { S.cal = null; ctx.aviso('Guardado: ' + pl(n, 'partido', 'partidos')); pintar(); },
            function (e) { b.disabled = false; ctx.aviso(limpio(e)); });
          return true;
        }
        if (t.closest('[data-k-quitar-cal]')) {
          confirmar('¿Quitar el calendario de ' + nomComp(c) + '?', 'Se borran todos sus partidos. Solo mientras no se haya jugado nada.', 'Quitar el calendario', function () {
            return llamar('kopa_calendario_quitar', { competicion: c.ID }).then(function (r) { S.cal = null; return 'Quitados ' + pl(r.quitados, 'partido', 'partidos'); });
          });
          return true;
        }
        if (t.closest('[data-k-lluvia]')) { formLluvia(c); return true; }
        return false;
      }

      /* ---------- T0312 · la Supercopa: equipos, cruces y horas, publicar (maqueta con el visto bueno de Javi, 28/12/2026) ---------- */

      /** Lo de una Supercopa, traído de la base la primera vez (se pinta al llegar). */
      function sc(id) {
        if (!SC[id]) {
          var x = SC[id] = { v: null, pick: null, bus: '', ab: {}, version: 0, cola: Promise.resolve(), espera: 0 };
          traerSc(id).catch(function (e) { x.fallo = limpio(e); if (ctx.abierta()) pintar(); });
        }
        return SC[id];
      }
      function traerSc(id) { return ctx.llamar('supercopa_ver', [{ competicion: id }]).then(function (r) { SC[id].v = r; SC[id].fallo = ''; if (ctx.abierta()) pintar(); }); }
      function datosSc(v) { return { equipos: v.equipos, sitios: v.sitios, tercer: v.tercer, horas: v.horas }; }
      /** Guarda lo que se ha tocado, un poco después para juntar toques seguidos. Si la base dice que no, se dice y se vuelve a lo guardado. */
      function guardarSc(id, ya) {
        var x = SC[id]; x.version++; x.porGuardar = true;
        clearTimeout(x.espera);
        if (ya) return mandarSc(id);
        x.espera = setTimeout(function () { mandarSc(id); }, 500);
      }
      function mandarSc(id) {
        var x = SC[id]; clearTimeout(x.espera);
        x.cola = x.cola.then(function () {
          if (!x.porGuardar) return;
          x.porGuardar = false;
          var ver = x.version, pub = x.v.publicada;
          return ctx.llamar('supercopa_guardar', [{ competicion: id, datos: datosSc(x.v) }]).then(function (r) {
            if (x.version === ver) { x.v = r; if (ctx.abierta()) pintar(); }
            if (pub) T.refrescar(CAMBIA.supercopa_publicar, true).catch(nada);
          }, function (e) { x.porGuardar = false; ctx.aviso(limpio(e)); return traerSc(id).catch(nada); });
        });
        return x.cola;
      }
      function mandarPendientes() { Object.keys(SC).forEach(function (id) { if (SC[id].porGuardar) mandarSc(id); }); }
      function enfocar(id) {
        var e = id && cuerpo.querySelector('#' + id);
        if (!e) return;
        e.focus({ preventScroll: true });
        if (e.id === 'sc-bus' || e.id === 'ti-bus') e.setSelectionRange(e.value.length, e.value.length);
      }
      function ligaSc(v) { var o = {}; v.ligas.forEach(function (l) { l.equipos.forEach(function (e) { o[e.ie] = { id: l.id, n: e.equipo }; }); }); return o; }
      function nomEqSc(v, ie) { return (ligaSc(v)[ie] || {}).n || (M.ixInsc[ie] || {}).NOMBRE_EQUIPO || ie; }
      function sortearSc(v) { var l = ligaSc(v); v.sitios = scSortear(v.equipos, function (e) { return (l[e] || {}).id; }, Math.random); v.horas = {}; }
      function cuandoSc(h) { return diaSemana(h.fecha) + ' ' + fecha(h.fecha, true) + ' a las ' + hora(h.hora); }
      function dondeSc(h) { return ((M.ixCampos[h.campo] || {}).NOMBRE || h.campo) + ', ' + (h.arbitro ? (M.ixStaff[h.arbitro] || {}).APODO || h.arbitro : 'sin árbitro'); }
      function ladoSc(v, o) {
        var m = /^([GP]):(.+)$/.exec(o);
        return m ? (m[1] === 'G' ? 'Ganadora de ' : 'La que pierde la ') + nombreCruce(m[2]).toLowerCase() : nomEqSc(v, o);
      }
      function cargandoSc(x) { return x.fallo ? vacio('No se ha podido traer la Supercopa', x.fallo) : window.UN.esqueleto('bloques', ['t', 56, 56, 56], 'Buscando los equipos…'); }

      function sinTildes(t) { return String(t).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
      function htmlScEquipos() {
        var c = M.ixComp[S.comp];
        if (!c || !esSupercopa(c, M)) { S.vista = ''; return htmlPasos(); }
        var x = sc(c.ID), v = x.v;
        if (!v) return cab('Quién va a la ' + nomComp(c)) + cargandoSc(x);
        var n = v.equipos.length, bu = sinTildes(x.bus.trim());
        var html = v.ligas.map(function (l) {
          var ver = l.equipos.filter(function (e, i) { return bu ? sinTildes(e.equipo).indexOf(bu) >= 0 : x.ab[l.id] || i < 2 || v.equipos.indexOf(e.ie) >= 0; }), mas = l.equipos.length - ver.length;
          if (!ver.length) return '';
          return '<section class="tp-sc-liga"><h3>' + texto(l.nombre) + '</h3>' +
            (l.acaba ? '<small class="tp-sc-ojo">' + texto(l.acaba < hoy() ? 'Le faltan resultados por apuntar' : 'Aún se juega: ' + (l.final ? 'la final es' : 'el último partido es') + ' el ' + diaSemana(l.acaba).toLowerCase() + ' ' + fecha(l.acaba, true)) + '</small>' : '') +
            ver.map(function (e) {
              return '<label class="tp-sc-eq"><input type="checkbox" id="sc-' + texto(e.ie) + '" data-sc-eq="' + texto(e.ie) + '"' + (v.equipos.indexOf(e.ie) >= 0 ? ' checked' : '') + (v.empezada ? ' disabled' : '') + '>' +
                '<span><b>' + texto(e.equipo) + '</b><small>' + texto(e.puesto) + '</small></span></label>';
            }).join('') +
            (!bu && (x.ab[l.id] || mas) ? '<button type="button" class="tp-sc-mas" id="sc-ab-' + texto(l.id) + '" data-sc-ab="' + texto(l.id) + '" aria-expanded="' + !!x.ab[l.id] + '">' + (x.ab[l.id] ? 'Ver menos' : mas === 1 ? 'Ver el otro' : 'Ver los otros ' + mas) + '</button>' : '') + '</section>';
        }).join('');
        var malo = n < 2 ? 'Hacen falta dos o más' : n > SC_MAX ? 'Como mucho, ' + SC_MAX : '';
        return cab('Quién va a la ' + nomComp(c), v.empezada ? 'Ya se ha jugado un partido: los equipos no cambian.' : 'Marca los equipos que queráis, de cualquier liga.',
          v.empezada || !v.ligas.length ? '' : '<button type="button" class="u-btn" id="sc-camp" data-sc-camp>Marcar las campeonas</button>') +
          (v.ligas.length ? '<label class="aj5-busca"><span class="u-oculto">Buscar un equipo</span><input type="search" id="sc-bus" placeholder="Buscar un equipo" autocomplete="off" value="' + texto(x.bus) + '"></label>' +
            '<div class="tp-sc-ligas">' + (html || '<p>Ningún equipo se llama así.</p>') + '</div>'
            : vacio('Aún no hay equipos en las ligas', 'Cuando las ligas de esta temporada tengan sus equipos, se eligen aquí.')) +
          (v.empezada || !v.ligas.length ? '' : '<div class="tp-sc-pie"><div role="status"><b>' + texto(pl(n, 'equipo elegido', 'equipos elegidos')) + '</b><small' + (n > SC_MAX ? ' class="tp-sc-ojo"' : '') + '>' + texto(malo || scResumen(v)) + '</small></div>' +
            '<button type="button" class="u-btn u-btn-accion" data-sc-ver' + (malo ? ' disabled' : '') + '>Ver los cruces</button></div>');
      }

      function htmlScCruces() {
        var c = M.ixComp[S.comp];
        if (!c || !esSupercopa(c, M)) { S.vista = ''; return htmlPasos(); }
        var x = sc(c.ID), v = x.v;
        if (!v) return cab('Cruces y horas', nomComp(c)) + cargandoSc(x);
        var rs = scRondas(v), bl = v.empezada, ix = {}, faltan = scCuadro(v).filter(function (k) { return !v.horas[k.cruce]; }).length;
        if (!rs.length) return cab('Cruces y horas', nomComp(c)) + vacio('Aún no hay equipos', 'Los cruces salen al elegir dos o más.', '<button type="button" class="u-btn" data-paso="sc-equipos" data-comp="' + texto(c.ID) + '">Elegir los equipos</button>');
        v.partidos.forEach(function (p) { ix[p.cruce] = p; });
        var boton = function (ie, sitio, solo) {
          return bl ? '<div class="lg-cu-l' + (solo ? ' tp-sc-solo' : '') + '"><span>' + texto(nomEqSc(v, ie)) + '</span></div>'
            : '<button type="button" class="lg-cu-l' + (solo ? ' tp-sc-solo' : '') + '" id="sc-s' + sitio + '" data-sc-sitio="' + sitio + '" aria-pressed="' + (x.pick === sitio) + '"><span>' + texto(nomEqSc(v, ie)) + '</span></button>';
        };
        var lado = function (k, p, cual, sitio) {
          var o = cual === 'l' ? k.l : k.v, ie = p && (cual === 'l' ? p.local : p.visitante);
          if (sitio !== undefined && !bl) return boton(o, sitio);
          if (!ie && /^[GP]:/.test(o)) return '<div class="lg-cu-l lg-cu-fut"><span>' + texto(ladoSc(v, o)) + '</span></div>';
          ie = ie || o;
          var g = p && (cual === 'l' ? p.goles_local : p.goles_visitante);
          return '<div class="lg-cu-l' + (p && p.gana === ie ? ' lg-gana' : '') + '"><span>' + texto(nomEqSc(v, ie)) + '</span>' + (g === null || g === undefined ? '' : '<b>' + texto(g) + '</b>') + '</div>';
        };
        var cruce = function (k) {
          if (k.solo) return '<div class="tp-sc-p">' + boton(k.solo, k.sitio, true) + '<small class="tp-sc-cu">Pasa sin jugar esta ronda</small></div>';
          var p = ix[k.cruce], h = v.horas[k.cruce], hecho = p && p.gana, n = nombreCruce(k.cruce);
          var estado = !p ? '' : hecho && p.penaltis_local != null ? 'Penaltis: ' + p.penaltis_local + '-' + p.penaltis_visitante : hecho ? (p.estado === 'Anulado' ? 'Sin jugar: un equipo se retiró' : 'Jugado') : '';
          var pend = p && !p.recupera && (p.estado === 'Aplazado' || p.estado === 'Suspendido') ? p.estado : '';
          return '<div class="tp-sc-p">' + (k.cruce === 'T' ? '<h4>Tercer puesto</h4>' : '') + lado(k, p, 'l', k.sl) + lado(k, p, 'v', k.sv) +
            (hecho ? '<small class="tp-sc-cu">' + texto(estado) + (h && p.estado !== 'Anulado' ? '<br>' + texto(cuandoSc(h)) : '') + '</small>'
              : '<button type="button" class="tp-sc-cu' + (h && !pend ? '' : ' tp-sc-ojo') + '" id="sc-h' + k.cruce + '" data-sc-hora="' + k.cruce + '" aria-label="' + texto(n + ': ' + (pend ? pend.toLowerCase() + ', poner otro día' : h ? cuandoSc(h) + ', cambiar' : 'poner día y hora')) + '">' +
                (pend ? pend + ': poner otro día' : h ? texto(cuandoSc(h)) + '<small>' + texto(dondeSc(h)) + '</small>' : 'Poner día y hora') + '</button>') + '</div>';
        };
        var avisoSc = x.pick !== null ? toca(nomEqSc(v, v.sitios[x.pick]), 'Toca el equipo con el que se cambia el sitio.', '', true)
          : !v.publicada ? '' : (ix.F || {}).gana ? toca('Campeona: ' + nomEqSc(v, ix.F.gana), 'Ya se ha jugado la final.', '', true) : bl ? toca('En juego', 'Quien gana pasa sola a la siguiente ronda. Los días se pueden cambiar.', '', true)
          : toca('Publicada', 'Se ve en Ligas, en la web y en los partidos de cada jugadora. Hasta que se juegue el primero, puedes cambiar los cruces.', '', true);
        return cab('Cruces y horas', bl ? scResumen(v) : 'Toca dos equipos para cambiarlos de sitio.', bl ? '' : '<span class="n-botones">' +
            (v.publicada ? '' : '<button type="button" class="u-btn" id="sc-sortear" data-sc-sortear>Sortear otra vez</button>') + '<button type="button" class="u-btn" id="sc-proponer" data-sc-proponer>Proponer las horas</button></span>') +
          '<div role="status">' + avisoSc + '</div><div class="tp-sc-cuadro">' + rs.map(function (r) {
            return '<section class="tp-sc-r"><h3>' + texto(SC_RONDAS[r.ronda]) + '</h3><div>' + r.ps.map(cruce).join('') + '</div></section>';
          }).join('') + '</div>' +
          (bl || !conTercero(v) ? '' : '<label class="aj5-check"><input type="checkbox" id="sc-tercer" data-sc-tercer' + (v.tercer ? ' checked' : '') + '><span>Jugar también el tercer puesto</span></label>') +
          (v.publicada ? '' : '<div class="tp-sc-pie"><div role="status"><b>' + (faltan ? pl(faltan, 'partido sin hora', 'partidos sin hora') : 'Todo con día y hora') + '</b><small>Aún no lo ve nadie más</small></div>' +
            '<button type="button" class="u-btn u-btn-accion" id="sc-publicar" data-sc-publicar' + (faltan ? ' disabled' : '') + '><span>Publicar<span class="tp-sc-largo"> la Supercopa</span></span></button></div>');
      }
      /** ¿Hay dos semifinales? Con tres equipos, una pasa sola y no hay tercer puesto. */
      function conTercero(v) { return scCuadro(Object.assign({}, v, { tercer: true })).some(function (k) { return k.cruce === 'T'; }); }

      /* La hora de un partido. */
      function formHoraSc(id, k) {
        var x = SC[id], v = x.v, cr = scCuadro(v).filter(function (y) { return y.cruce === k; })[0], h = v.horas[k];
        var libres = scLibres(v, k, v.huecos), campoN = function (a) { return (M.ixCampos[a] || {}).NOMBRE || a; };
        // La suya cuenta como libre aunque ya no salga entre los horarios (lo que se quedó puesto no se pierde al abrirla).
        if (h && !libres.some(function (q) { return q.fecha === h.fecha && q.hora === h.hora && q.campo === h.campo; })) libres = libres.concat([h]);
        var dias = libres.map(function (q) { return q.fecha; }).sort().filter(function (f, i, a) { return a[i - 1] !== f; });
        var p = v.partidos.filter(function (y) { return y.cruce === k; })[0] || {};
        if (!dias.length) { ctx.aviso('No queda ninguna hora libre para ' + nombreCruce(k).toLowerCase() + '.'); return; }
        var dia = h && dias.indexOf(h.fecha) >= 0 ? h.fecha : scDias(libres, (M.ixComp[id] || {}).FECHA_INICIO)[0] || dias[0];
        var horas = function (f) {
          var ls = libres.filter(function (q) { return q.fecha === f; }).sort(function (a, b) { return orden(a.hora, b.hora) || orden(campoN(a.campo), campoN(b.campo)); });
          return ls.map(function (q, i) {
            return '<label><input type="radio" name="sc-hu" value="' + texto(q.hora + '|' + q.campo) + '"' + (h && h.fecha === f && h.hora === q.hora && h.campo === q.campo ? ' checked' : '') + '><span>' + texto(hora(q.hora) + ', ' + campoN(q.campo)) + '</span></label>';
          }).join('') || '<p>Ese día no queda ninguna.</p>';
        };
        var lados = [p.local ? nomEqSc(v, p.local) : ladoSc(v, cr.l), p.visitante ? nomEqSc(v, p.visitante) : ladoSc(v, cr.v)].map(function (t, i) { return /^(Ganadora|La que)/.test(t) ? (i ? (/^G/.test(t) ? 'la g' + t.slice(1) : 'l' + t.slice(1)) : (/^G/.test(t) ? 'La g' + t.slice(1) : t)) : t; });
        var tocado = !!h;
        formulario(nombreCruce(k), lados.join(' contra '),
          campo('Día', sel('sc-dia', dias.map(function (f) { return [f, diaSemana(f) + ' ' + fecha(f, true)]; }), dia)) +
          '<div class="u-campo"><span class="u-etiqueta" id="sc-lh">Horas libres</span><div class="tp-sc-hu" id="sc-horas" role="radiogroup" aria-labelledby="sc-lh">' + horas(dia) + '</div>' +
            (scAntes(cr).length ? '<small class="aj5-ayuda">Siempre después de los partidos de los que sale.</small>' : '') + '</div>' +
          campo('Árbitro', sel('sc-arb', staffOps('arbitro'), h && h.arbitro, 'Sin árbitro')), 'Guardar la hora', function () {
            var r = vent.querySelector('[name=sc-hu]:checked');
            if (!r) { var u = vent.querySelector('[name=sc-hu]'); if (u) u.focus(); throw new Error('Elige una hora.'); }
            var q = r.value.split('|');
            v = x.v; v.horas = Object.assign({}, v.horas); v.horas[k] = { fecha: val('sc-dia'), hora: q[0], campo: q[1], arbitro: val('sc-arb') };
            // Publicada, se espera a la base: si dice que no, no se dice «guardada».
            if (!v.publicada) { guardarSc(id); return 'Hora guardada'; }
            return ctx.llamar('supercopa_guardar', [{ competicion: id, datos: datosSc(v) }]).then(function (n) { x.v = n; T.refrescar(CAMBIA.supercopa_publicar, true).catch(nada); return 'Hora guardada'; },
              function (e) { traerSc(id).catch(nada); throw e; });
          });
        vent.onchange = function (e) {
          if (e.target.id === 'sc-dia') vent.querySelector('#sc-horas').innerHTML = horas(e.target.value);
          if (e.target.id === 'sc-arb') tocado = true;
          // Al elegir hora, su árbitro de siempre, si aún no se ha elegido otro.
          if (e.target.name === 'sc-hu' && !tocado) {
            var q = e.target.value.split('|'), hu = libres.filter(function (y) { return y.fecha === val('sc-dia') && y.hora === q[0] && y.campo === q[1]; })[0];
            vent.querySelector('#sc-arb').value = (hu && hu.arbitro) || '';
          }
        };
      }
      function formProponerSc(id) {
        var x = SC[id], v = x.v, desde = (M.ixComp[id] || {}).FECHA_INICIO, d0 = scDias(v.huecos, desde)[0];
        if (!d0) { ctx.aviso('No queda ningún horario libre cuando acaban las ligas. Añádelos en los horarios de una liga o alarga la temporada.'); return; }
        var dt = diaSemana(d0).toLowerCase() + ' ' + fecha(d0, true);
        formulario('Proponer las horas', 'Rellena todos los partidos y luego cambias los que quieras.' + (Object.keys(v.horas).length ? ' Las horas que ya has puesto se pierden.' : ''),
          '<div class="tp-sc-modos" role="radiogroup" aria-label="Cómo repartirlas"><label class="aj5-check"><input type="radio" name="sc-modo" value="semana" checked><span>Una ronda por semana<small>Desde el ' + texto(dt) + ', a partir de las ' + texto(scPrimera(v.huecos, d0, 'semana')) + '</small></span></label>' +
          '<label class="aj5-check"><input type="radio" name="sc-modo" value="dia"><span>Todo el mismo día<small>El ' + texto(dt) + ', desde las ' + texto(scPrimera(v.huecos, d0, 'dia')) + '</small></span></label></div>',
          'Proponer las horas', function () {
            var modo = vent.querySelector('[name=sc-modo]:checked').value;
            v = x.v;
            var r = scProponer(v, v.huecos, modo, desde);
            if (r.faltan && v.publicada) throw new Error('No caben todos los partidos antes de que acabe la temporada.');
            v.horas = r.horas; guardarSc(id);
            return r.faltan ? 'No caben todos antes de que acabe la temporada: ' + pl(r.faltan, 'partido se queda', 'partidos se quedan') + ' sin hora'
              : r.otro ? 'No cabía todo en un día: el resto, el ' + diaSemana(r.otro).toLowerCase() + ' ' + fecha(r.otro, true)
              : r.partida ? (r.partida === 'Final' ? 'La final no cabe' : (r.partida === 'Semifinal' ? 'Las ' : 'Los ') + SC_RONDAS[r.partida].toLowerCase() + ' no caben') + ' en una noche: ' + (r.partida === 'Final' ? 'sigue' : 'siguen') + ' al día siguiente'
              : 'Horas propuestas para todos los partidos';
          });
      }
      function formPublicarSc(id) {
        var x = SC[id], n = x.v.equipos.length;
        formulario('¿Publicar la Supercopa?', 'Sale en Ligas' + (si((M.ixComp[id] || {}).OCULTA_WEB) ? '' : ', en la web') + ' y en los partidos de cada jugadora.',
          '<label class="aj5-check"><input type="checkbox" id="sc-correo" checked><span>Avisar por correo a las ' + n + ' capitanas</span></label>', 'Publicar la Supercopa', function () {
            var avisar = val('sc-correo');
            return mandarSc(id).then(function () { return llamar('supercopa_publicar', { competicion: id, avisar: avisar }); }).then(function (r) {
              x.v = r;
              if (!avisar) return 'Publicada, sin avisar por correo';
              return r.enviados ? 'Publicada. Correo enviado a ' + pl(r.enviados, 'capitana', 'capitanas') + (r.sinCorreo ? '; ' + r.sinCorreo + ' sin correo' : '') : 'Publicada. Ninguna capitana tiene correo: avísalas tú';
            });
          });
      }
      /** Cambia quién va: sorteo nuevo y sin horas. Si ya está publicada, se pregunta antes: vuelve a estar sin publicar. */
      function cambiarEquiposSc(id, equipos, aviso1) {
        var x = SC[id], hacer = function (ya) {
          x.v.equipos = equipos; x.pick = null; sortearSc(x.v);
          return guardarSc(id, ya);
        };
        if (!x.v.publicada) { hacer(); if (aviso1) ctx.aviso(aviso1); pintar(); return; }
        pintar(); // la casilla, como estaba hasta que diga que sí
        confirmar('¿Cambiar los equipos?', 'Ya está publicada: deja de verse, con cruces nuevos y sin horas, hasta que la publiques otra vez.', 'Cambiar los equipos', function () {
          return hacer(true).then(function () { return x.v.publicada ? '' : 'Al cambiar los equipos, vuelve a estar sin publicar'; });
        });
      }
      function clicSupercopa(t) {
        var b, id = S.comp, x = SC[id], v = x && x.v;
        if (t.closest('[data-vista], [data-paso], #tp-nueva')) { mandarPendientes(); if (x) x.pick = null; return false; }
        if (!v || S.vista.indexOf('sc-') !== 0) return false;
        if ((b = t.closest('[data-sc-ab]'))) { b = b.getAttribute('data-sc-ab'); x.ab[b] = !x.ab[b]; pintar(); return true; }
        if (t.closest('[data-sc-camp]')) {
          // La primera de cada liga: su campeona o, si no ha acabado o no tiene final, quien va primera.
          var ya = v.equipos, c = v.ligas.filter(function (l) { return l.equipos[0] && l.equipos[0].puesto; }).map(function (l) { return l.equipos[0].ie; }).filter(function (e) { return ya.indexOf(e) < 0; });
          if (!c.length) ctx.aviso('Ya estaban todas'); else cambiarEquiposSc(id, ya.concat(c), pl(c.length, 'campeona marcada', 'campeonas marcadas'));
          return true;
        }
        if (t.closest('[data-sc-ver]')) { mandarPendientes(); S.vista = 'sc-cruces'; pintar(); window.scrollTo(0, 0); return true; }
        if (t.closest('[data-sc-sortear]')) { x.pick = null; sortearSc(v); guardarSc(id); ctx.aviso('Cruces nuevos. Las horas se vuelven a poner.'); pintar(); return true; }
        if (t.closest('[data-sc-proponer]')) { formProponerSc(id); return true; }
        if (t.closest('[data-sc-publicar]')) { formPublicarSc(id); return true; }
        if ((b = t.closest('[data-sc-hora]'))) { formHoraSc(id, b.getAttribute('data-sc-hora')); return true; }
        if ((b = t.closest('[data-sc-sitio]'))) {
          var i = +b.getAttribute('data-sc-sitio'), j = x.pick;
          x.pick = j === null ? i : null;
          if (j !== null && j !== i) {
            var A = v.sitios[i], B = v.sitios[j];
            v.sitios = v.sitios.slice(); v.sitios[i] = B; v.sitios[j] = A; guardarSc(id);
            ctx.aviso(nomEqSc(v, A) + ' y ' + nomEqSc(v, B) + ', cambiadas de sitio');
          }
          pintar(); return true;
        }
        return false;
      }
      function cambioSupercopa(t) {
        var id = S.comp, x = SC[id], v = x && x.v, e = t.getAttribute && t.getAttribute('data-sc-eq');
        if (!v || S.vista.indexOf('sc-') !== 0) return false;
        if (e) { cambiarEquiposSc(id, t.checked ? v.equipos.concat(e) : v.equipos.filter(function (y) { return y !== e; })); return true; }
        if (t.hasAttribute('data-sc-tercer')) {
          v.tercer = t.checked; v.horas = Object.assign({}, v.horas);
          if (!t.checked) delete v.horas.T;
          else if (v.publicada) { // publicada, todos los partidos llevan hora: la primera libre del día de la final, o la que haya
            var ls = scLibres(v, 'T', v.huecos), h = ls.filter(function (q) { return v.horas.F && q.fecha === v.horas.F.fecha; })[0] || ls[0];
            if (!h) { v.tercer = false; ctx.aviso('No queda ninguna hora libre para el tercer puesto.'); pintar(); return true; }
            v.horas.T = { fecha: h.fecha, hora: h.hora, campo: h.campo, arbitro: h.arbitro || '' };
            ctx.aviso('Tercer puesto, el ' + cuandoSc(h).toLowerCase());
          }
          guardarSc(id); pintar(); return true;
        }
        return false;
      }

      /* ---------- Avisar a las capitanas (L50 y L51) ---------- */

      function eligeLiga(c, f) {
        var ls = ligasCerradas(c);
        if (!ls.some(function (l) { return l.ID === S.liga; })) S.liga = (ls.filter(f)[0] || ls[0] || {}).ID || '';
        return ls;
      }
      function htmlAvisar() {
        var c = compDe();
        if (!c) return atras() + vacio('Sin competiciones con ligas', '');
        var ls = eligeLiga(c, function (l) { return !avisarLiga(M, l).hecho; });
        if (!ls.length) return cab('Avisar a las capitanas', nomComp(c)) + vacio('Aún no hay ligas cerradas', 'Se avisa a las capitanas de una liga cuando sus equipos ya son fijos (Repartir).');
        var lista = '<div class="aj5-lista"><table class="u-tabla aj5-t"><thead><tr><th>Liga</th><th class="num">Correos</th><th class="num">Grupos</th></tr></thead><tbody>' + ls.map(function (l) {
          var a = avisarLiga(M, l);
          return '<tr tabindex="0" data-tp-liga="' + texto(l.ID) + '"' + (l.ID === S.liga ? ' aria-current="true"' : '') + '><td class="u-tabla-t">' + texto(l.NOMBRE) + (a.hecho ? '<small>Hecho</small>' : '') + '</td>' +
            '<td class="num">' + a.avisados.length + ' de ' + a.equipos.length + '</td><td class="num">' + (a.equipos.length - a.sinGrupo.length) + ' de ' + a.equipos.length + '</td></tr>';
        }).join('') + '</tbody></table></div>';
        var l = M.ixLiga[S.liga], a = avisarLiga(M, l), wa = function (e) {
          var t = String(e.tel || '').replace(/\D/g, '');
          return t ? '<a class="u-btn u-btn-texto" href="https://wa.me/' + texto(t) + '?text=' + encodeURIComponent(mensajeLiga(e, l, c)) + '" target="_blank" rel="noopener">' + ICO_MSJ + 'WhatsApp</a>' : '<small>' + (e.enGrupo ? 'Es menor: en el grupo' : 'Sin teléfono') + '</small>';
        };
        var ficha = '<aside class="aj5-ficha">' +
          '<div class="aj5-fcab"><div><h2>' + texto(l.NOMBRE) + '</h2><span class="aj5-suave">Cerrada el ' + texto(fecha(l.FECHA_CIERRE, true)) + '. Cada capitana recibe su liga, su día, cuándo se eligen los colores y su enlace.</span></div></div>' +
          '<section class="aj5-ap"><div class="aj5-per">' + (a.faltan.length || a.sinCorreo.length ? ICO_FALTA : ICO_OK) + '<span><b>Correo a las capitanas</b><small>' + a.avisados.length + ' de ' + a.equipos.length + ' avisadas' + (a.sinCorreo.length ? '; ' + a.sinCorreo.length + ' sin correo válido' : '') + '</small></span>' +
            (a.faltan.length ? '<span class="aj5-fin"><button type="button" class="u-btn u-btn-accion" data-avisar>Mandar el correo a ' + (a.faltan.length === 1 ? 'la que falta' : 'las ' + a.faltan.length + ' que faltan') + '</button></span>' : '') + '</div>' +
            '<div class="aj5-per">' + (a.sinGrupo.length ? ICO_FALTA : ICO_OK) + '<span><b>Grupos de WhatsApp</b><small>' + (a.equipos.length - a.sinGrupo.length) + ' de ' + pl(a.equipos.length, 'creado', 'creados') + '</small></span></div></section>' +
          (a.sinCorreo.length ? ap('Sin correo válido', String(a.sinCorreo.length), a.sinCorreo.map(function (e) {
            return '<div class="aj5-per"><span><b>' + texto(e.nombre) + '</b><small>' + texto(e.capitana || 'Sin capitana') + (e.tel ? ', ' + e.tel : '') + '</small></span><span class="aj5-fin">' + wa(e) +
              '<button type="button" class="u-btn u-btn-texto" data-avisado="' + texto(e.ID) + '">Ya está</button></span></div>';
          }).join('')) : '') +
          (a.sinGrupo.length ? ap('Sin grupo todavía', String(a.sinGrupo.length), a.sinGrupo.map(function (e) {
            return '<div class="aj5-per"><span><b>' + texto(e.nombre) + '</b><small>' + texto(e.capitana || 'Sin capitana') + (e.tel ? ', ' + e.tel : '') + '</small></span><span class="aj5-fin"><button type="button" class="u-btn" data-grupo="' + texto(e.ID) + '">Ya está</button></span></div>';
          }).join('') + '<p class="aj5-nota">El grupo se crea a mano en WhatsApp, como siempre. «Ya está» lo marca también en la ficha del equipo.</p>') : '') +
          (a.avisados.length ? '<details class="aj5-ap tp-plegado"><summary>Avisadas: ' + a.avisados.length + '</summary>' + a.avisados.map(function (e) {
            return '<div class="aj5-per"><span><b>' + texto(e.nombre) + '</b><small>' + texto(e.capitana) + '</small></span><span class="aj5-fin">' + (e.correo ? '<button type="button" class="u-btn u-btn-texto" data-reenviar="' + texto(e.ID) + '">Reenviar</button>' : wa(e)) + '</span></div>';
          }).join('') + '</details>' : '') + '</aside>';
        return cab('Avisar a las capitanas', nomComp(c)) + '<div class="aj5-partida aj5-con">' + lista + ficha + '</div>';
      }

      /* ---------- Colores (L52 y L53) ---------- */

      function htmlColores() {
        var c = compDe();
        if (!c) return atras() + vacio('Sin competiciones con ligas', '');
        var ls = eligeLiga(c, function (l) { var x = coloresLiga(M, l); return x.con < x.equipos; });
        if (!ls.length) return cab('Colores', nomComp(c)) + vacio('Aún no hay ligas cerradas', 'Los colores se abren por liga cuando sus equipos ya son fijos.');
        var lista = '<div class="aj5-lista"><table class="u-tabla aj5-t"><thead><tr><th>Liga</th><th>Se abren</th><th class="num">Con color</th></tr></thead><tbody>' + ls.map(function (l) {
          var x = coloresLiga(M, l);
          return '<tr tabindex="0" data-tp-liga="' + texto(l.ID) + '"' + (l.ID === S.liga ? ' aria-current="true"' : '') + '><td class="u-tabla-t">' + texto(l.NOMBRE) + '</td><td>' + texto(apertura(l) || 'Sin hora') + '</td>' +
            '<td class="num">' + x.con + ' de ' + x.equipos + '</td></tr>';
        }).join('') + '</tbody></table></div>';
        var l = M.ixLiga[S.liga], x = coloresLiga(M, l), nomCol = indice(M.colores);
        var avs = (x.sinModelo ? aviso({ t: 'La competición no tiene modelo de camiseta', d: 'Ponlo en Ajustes › Camisetas: sin él no hay colores que elegir.' }) : '') +
          (!x.sinModelo && x.colores < x.equipos ? aviso({ t: 'Hay ' + pl(x.colores, 'color', 'colores') + ' para ' + pl(x.equipos, 'equipo', 'equipos'), d: 'El catálogo del modelo tiene menos colores que equipos la liga: ' + pl(x.equipos - x.colores, 'equipo se quedará', 'equipos se quedarán') + ' sin elegir. Añade colores en Ajustes › Camisetas.' }) : '') +
          x.iguales.map(function (q) { return aviso({ t: q.equipos.join(' y ') + ', el mismo color', d: ((nomCol[q.color] || {}).NOMBRE || q.color) + ': cambia uno de los dos en su ficha (Equipos).' }); }).join('');
        var ficha = '<aside class="aj5-ficha">' +
          '<div class="aj5-fcab"><div><h2>Colores de ' + texto(l.NOMBRE) + '</h2><span class="aj5-suave">Cada capitana elige con su enlace a partir de la hora; el primero que pide un color se lo queda.</span></div></div>' +
          '<form class="aj5-nuevo" id="tp-apertura" novalidate><label class="u-campo"><span class="u-etiqueta">Se abren</span><input type="datetime-local" id="ap-hora" value="' + texto(aperturaLocal(l)) + '"></label>' +
          '<p class="u-error" role="alert" hidden></p><button type="submit" class="u-btn">Guardar la hora</button></form>' +
          '<section class="aj5-ap"><div class="aj5-per">' + (x.con === x.equipos ? ICO_OK : ICO_FALTA) + '<span><b>' + x.con + ' de ' + x.equipos + ' con color</b><small>' + texto(apertura(l) ? 'Se abren el ' + apertura(l) : 'Sin hora: las capitanas aún no pueden elegir') + '</small></span></div></section>' +
          avs + (x.sin.length ? ap('Sin color', String(x.sin.length), x.sin.map(function (i) { return '<div class="aj5-per"><span><b>' + texto(i.NOMBRE_EQUIPO) + '</b><small>' + texto((M.capitanas[i.ID] || {}).NOMBRE || '') + '</small></span></div>'; }).join('')) : '') + '</aside>';
        return cab('Colores', nomComp(c)) + '<div class="aj5-partida aj5-con">' + lista + ficha + '</div>';
      }
      function aperturaLocal(l) { var d = l.APERTURA_COLORES ? new Date(l.APERTURA_COLORES) : null; return d && !isNaN(d) ? iso(d) + 'T' + dos(d.getHours()) + ':' + dos(d.getMinutes()) : ''; }
      function apertura(l) { var v = aperturaLocal(l); return v ? fecha(v.slice(0, 10)) + ' a las ' + v.slice(11, 16) : ''; }

      /* ---------- Semana y En juego (L61 y L62) ---------- */

      function htmlSemana() {
        var comps = compsTemp();
        if (!comps.length) return vacio('Sin ligas en la temporada ' + M.temp.NOMBRE, 'Añádelas desde los pasos de cada competición.');
        var selL = M.ixLiga[S.semLiga];
        var html = comps.map(function (c) {
          var ligas = M.ligas.filter(function (l) { return l.ID_COMPETICION === c.ID && !esElim(l); });
          var niveles = ligas.map(function (l) { return l.NIVEL || ''; }).filter(function (x, i, a) { return a.indexOf(x) === i; }).sort(function (a, b) { return (a ? +a : 9) - (b ? +b : 9); });
          var dias = DIAS.filter(function (d) { return ligas.some(function (l) { return l.DIA_SEMANA === d; }); });
          var ej = enJuego(M, c.ID);
          return '<section class="aj5-comp"><div class="aj5-comp-cab"><div><h2>' + texto(nomComp(c)) + '</h2><span class="aj5-suave">' + texto(cuando(c)) + '</span></div></div>' +
            '<div class="tp-se-w"><table class="tp-se"><thead><tr><th></th>' + niveles.map(function (n) { return '<th>' + (n ? 'Nivel ' + texto(n) : 'Sin nivel') + '</th>'; }).join('') + '</tr></thead><tbody>' +
            dias.map(function (d) {
              return '<tr><th>' + texto(d) + '</th>' + niveles.map(function (n) {
                var ls = ligas.filter(function (l) { return l.DIA_SEMANA === d && (l.NIVEL || '') === n; });
                return '<td>' + (ls.length ? ls.map(function (l) {
                  var e = estadoLiga(M, l);
                  return '<button type="button" class="tp-lg" style="--c:var(--estado-' + e.c + ')" data-sem-liga="' + texto(l.ID) + '"' + (S.semLiga === l.ID ? ' aria-current="true"' : '') + '><b>' + texto(corto(l)) + '</b><span>' + texto(e.texto) + '</span></button>';
                }).join('') : '<span class="tp-lg tp-lg-no">No hay</span>') + '</td>';
              }).join('') + '</tr>';
            }).join('') + '</tbody></table></div>' +
            '<h3 class="tp-h3">En juego: ' + (ej.length ? pl(ej.length, 'cosa que no cuadra', 'cosas que no cuadran') : 'todo cuadra') + '</h3>' +
            (ej.length ? '<div class="aj5-ap">' + ej.map(function (x, i) {
              var b = x.que === 'repartir' ? 'Repartir' : x.que === 'jornadas' ? 'Ponerle ' + x.valor : 'Horarios';
              var boton = x.que === 'campos' ? '<a class="u-btn" href="?s=ajustes&pestana=instalaciones&temporada=' + encodeURIComponent(c.ID_TEMPORADA) + '" data-sx="AJUSTES">Contratarlo</a>'
                : '<button type="button" class="u-btn" data-ej="' + texto(c.ID + '|' + i) + '">' + texto(b) + '</button>';
              return '<div class="aj5-per">' + ICO_AVISO + '<span><b>' + texto(x.t) + '</b><small>' + texto(x.d) + '</small></span><span class="aj5-fin">' + boton + '</span></div>';
            }).join('') + '</div>' : '') + '</section>';
        }).join('');
        var lado = '';
        if (selL) {
          var e = estadoLiga(M, selL), c = M.ixComp[selL.ID_COMPETICION];
          var accion = !e.horarios ? ['data-ir-cu', selL.DIA_SEMANA, 'Horarios'] : !e.cerrada || e.equipos > (e.plazas || 99) ? ['data-ir-rep', selL.ID, 'Repartir'] : !e.partidos && SIN_GENERAR.indexOf(c.TIPO) < 0 ? ['data-ir-cal', selL.ID, 'Generar el calendario'] : ['data-ir-av', selL.ID, 'Avisar'];
          lado = '<aside class="aj5-ap tp-lado"><h3>' + texto(selL.NOMBRE) + '</h3><dl class="aj5-dl"><div><dt>Cómo va</dt><dd>' + texto(e.texto) + '</dd></div>' +
            '<div><dt>Gestor</dt><dd>' + texto(e.gestor || 'Sin gestor') + '</dd></div><div><dt>Equipos</dt><dd>' + texto(e.confirmados + ' confirmados de ' + e.equipos + (e.plazas ? '; caben ' + e.plazas : '')) + '</dd></div>' +
            '<div><dt>Horarios</dt><dd>' + e.horarios + '</dd></div><div><dt>Calendario</dt><dd>' + texto(e.partidos ? pl(e.partidos, 'partido', 'partidos') : 'Sin sacar') + '</dd></div>' +
            '<div><dt>Empieza</dt><dd>' + texto(e.inicio ? diaSemana(e.inicio) + ' ' + fecha(e.inicio) : '—') + '</dd></div></dl>' +
            '<div class="aj5-bots"><button type="button" class="u-btn u-btn-accion" ' + accion[0] + '="' + texto(accion[1]) + '"' + (accion[0] === 'data-ir-cu' ? ' data-cu-liga="' + texto(selL.ID) + '"' : '') + '>' + texto(accion[2]) + '</button></div></aside>';
        }
        return '<div class="tp-semana' + (lado ? ' tp-con-lado' : '') + '"><div>' + html + '<p class="aj5-nota">Verde, en marcha; naranja, le falta algo y dice qué; rojo, solo si no está en marcha (sin equipos ni horarios).</p></div>' + lado + '</div>';
      }

      /* ---------- Fechas: el mes con sus partidos (L29 y L30) ---------- */

      function htmlMes() {
        var porDia = partidosPorDia(M, M.temp), cal = indice(M.cal, 'FECHA'), malos = diasConPartidos(M, M.temp);
        var h0 = hoy(), ini = M.temp.FECHA_INICIO, fin = M.temp.FECHA_FIN;
        if (!S.mes || S.mes < ini.slice(0, 7) || S.mes > fin.slice(0, 7)) S.mes = (h0 >= ini && h0 <= fin ? h0 : ini).slice(0, 7);
        var a = deIso(S.mes + '-01'), m = a.getMonth(), blancos = (a.getDay() + 6) % 7, celdas = '';
        for (var i = 0; i < blancos; i++) celdas += '<span></span>';
        for (var d = new Date(a); d.getMonth() === m; d.setDate(d.getDate() + 1)) {
          var f = iso(d), k = cal[f], ps = porDia[f], marcado = k && (si(k.FESTIVO) || si(k.DESCANSO));
          var cls = 'tp-d' + (ps ? ' tp-d-p' : '') + (marcado ? (si(k.FESTIVO) ? ' tp-d-fe' : ' tp-d-de') : '') + (marcado && ps ? ' tp-d-mal' : '') + (S.diaMes === f ? ' tp-d-sel' : '') + (f < ini || f > fin ? ' tp-d-fuera' : '');
          celdas += '<button type="button" class="' + cls + '" data-dia-mes="' + f + '" aria-label="' + texto(diaSemana(f) + ' ' + fecha(f) + (ps ? ', con partidos' : '') + (marcado ? ', ' + k.MOTIVO : '')) + '">' + d.getDate() + '</button>';
        }
        var sel = S.diaMes && porDia[S.diaMes], k2 = cal[S.diaMes];
        var detalle = S.diaMes ? '<div class="aj5-ap"><h3>' + texto(diaSemana(S.diaMes) + ' ' + fecha(S.diaMes)) + (k2 ? ', ' + texto((si(k2.FESTIVO) ? 'festivo' : 'descanso') + ': ' + k2.MOTIVO) : '') +
            ' <span>' + (sel ? pl(sel.reduce(function (t, x) { return t + x.n; }, 0), 'partido', 'partidos') : 'Sin partidos') + '</span></h3>' +
            (sel ? sel.map(function (x) { return '<div class="aj5-per"><span><b>' + texto(x.nombre) + '</b><small>' + texto(pl(x.n, 'partido', 'partidos') + ', jornada ' + x.jornada) + '</small></span><span class="aj5-fin"><a class="u-btn u-btn-texto" href="?s=ligas" data-sx="LIGAS">Moverlo en Ligas</a></span></div>'; }).join('') : '') + '</div>' : '';
        return malos.map(function (x) {
          return aviso({ t: 'El ' + fecha(x.fecha, true) + ' ya tenía ' + pl(x.n, 'partido', 'partidos'), d: 'Está marcado sin partidos (' + x.motivo + '). Muévelos en Ligas o quita el día.' });
        }).join('') + '<section class="aj5-ap tp-mes"><h3><span>' + texto(MESES[m].replace(/^./, function (x) { return x.toUpperCase(); }) + ' de ' + a.getFullYear()) + '</span>' +
          '<span class="n-botones"><button type="button" class="u-btn u-btn-texto" data-mes="-1" aria-label="Mes anterior">‹</button><button type="button" class="u-btn u-btn-texto" data-mes="1" aria-label="Mes siguiente">›</button></span></h3>' +
          '<div class="tp-mes-g"><span>L</span><span>M</span><span>X</span><span>J</span><span>V</span><span>S</span><span>D</span>' + celdas + '</div>' +
          '<p class="aj5-nota">Un punto, los días con partidos; en gris, festivos; rayado, descansos. Toca un día para ver sus partidos.</p></section>' + detalle;
      }

      /* ---------- eventos de T0818 ---------- */

      function clicDespues(t) {
        var b;
        if ((b = t.closest('[data-tp-dia]'))) { S.dia = b.getAttribute('data-tp-dia'); pintar(); return true; }
        if ((b = t.closest('[data-tp-liga]'))) { S.liga = b.getAttribute('data-tp-liga'); pintar(); if (window.innerWidth < 900 && !(ctx.disenoNuevo && window.innerWidth < 700)) window.scrollTo(0, 0); return true; }
        if ((b = t.closest('[data-ver-todos]'))) { S.verTodos = b.getAttribute('data-ver-todos'); pintar(); return true; }
        if ((b = t.closest('[data-eq-ver]'))) { verEquipo(b.getAttribute('data-eq-ver')); return true; }
        if (t.closest('[data-rp-proponer]')) {
          var c = compDe(), pr = proponer(repartoDia(M, c.ID, S.dia));
          S.prop = { comp: c.ID, dia: S.dia, cambios: pr.cambios, sinSitio: pr.sinSitio }; S.desRep = null; pintar(); return true;
        }
        if (t.closest('[data-rp-descartar]')) { S.prop = null; pintar(); return true; }
        if (t.closest('[data-rp-aplicar]') && S.prop) {
          var p = S.prop; S.prop = null;
          llamar('temporada_repartir', { cambios: p.cambios.map(function (x) { return { inscripcion: x.inscripcion, liga: x.liga }; }) }).then(function () {
            S.desRep = { comp: p.comp, dia: p.dia, cambios: p.cambios }; ctx.aviso('Reparto aplicado'); pintar();
          }, function (e) { ctx.aviso(limpio(e)); pintar(); });
          return true;
        }
        if (t.closest('[data-rp-deshacer]') && S.desRep) {
          var dr = S.desRep; S.desRep = null;
          repartir(dr.cambios.map(function (x) { return { inscripcion: x.inscripcion, liga: x.antes }; }), 'Deshecho');
          return true;
        }
        if ((b = t.closest('[data-rp-cerrar]'))) {
          var l = M.ixLiga[b.getAttribute('data-rp-cerrar')], rd = repartoDia(M, l.ID_COMPETICION, l.DIA_SEMANA), g = rd.ligas.filter(function (x) { return x.l.ID === l.ID; })[0];
          formulario('¿Cerrar ' + l.NOMBRE + ' con ' + pl(g.ocupadas, 'equipo', 'equipos') + '?', 'Sus equipos quedarán fijos y ya se podrá avisar a sus capitanas y generar su calendario.',
            g.cuadra && !g.cuadra.ok ? '<p class="aj5-debe">' + texto(g.cuadra.texto) + '</p>' : '', 'Sí, cerrarla', function () {
              return T.actualizar('LIGAS', l.ID, { FECHA_CIERRE: hoy() }).then(function () { return 'Cerrada'; });
            });
          return true;
        }
        if ((b = t.closest('[data-rp-abrir]'))) {
          var l2 = M.ixLiga[b.getAttribute('data-rp-abrir')];
          formulario('¿Volver a abrir ' + l2.NOMBRE + '?', 'Se podrán mover otra vez sus equipos. Las capitanas ya avisadas no reciben nada.', '', 'Sí, volver a abrirla', function () {
            return T.actualizar('LIGAS', l2.ID, { FECHA_CIERRE: '', APERTURA_COLORES: '' }).then(function () { return 'Abierta'; });
          });
          return true;
        }
        if ((b = t.closest('[data-ir-cal]'))) { S.vista = 'calendario'; S.liga = b.getAttribute('data-ir-cal'); S.comp = (M.ixLiga[S.liga] || {}).ID_COMPETICION || S.comp; S.cal = null; pintar(); window.scrollTo(0, 0); return true; }
        if ((b = t.closest('[data-ir-rep]'))) { var lr = M.ixLiga[b.getAttribute('data-ir-rep')]; S.vista = 'repartir'; S.comp = lr.ID_COMPETICION; S.dia = lr.DIA_SEMANA; pintar(); window.scrollTo(0, 0); return true; }
        if ((b = t.closest('[data-ir-av]'))) { var la = M.ixLiga[b.getAttribute('data-ir-av')]; S.vista = 'avisar'; S.comp = la.ID_COMPETICION; S.liga = la.ID; pintar(); window.scrollTo(0, 0); return true; }
        if ((b = t.closest('[data-ir-cu]'))) { S.vista = 'cuadrante'; S.dia = b.getAttribute('data-ir-cu'); S.liga = b.getAttribute('data-cu-liga') || ''; S.cuFecha = S.per = S.modoCu = S.hue = ''; pintar(); window.scrollTo(0, 0); return true; }
        if ((b = t.closest('[data-cal-liga]'))) { S.liga = b.getAttribute('data-cal-liga'); S.cal = null; pintar(); return true; }
        if ((b = t.closest('[data-cal-mover]')) && S.cal && S.cal.g) {
          var mv = b.getAttribute('data-cal-mover').split('|'), i = +mv[0], j = i + +mv[1], ids = S.cal.g.huecos.map(function (h) { return h.ID; });
          if (j < 0 || j >= ids.length) return true;
          var y = ids[i]; ids[i] = ids[j]; ids[j] = y; S.cal.orden = ids; guardarOrden(S.cal.liga, ids); pintar(); return true;
        }
        if (t.closest('[data-cal-sorteo]') && S.cal) { S.cal.semilla = 1 + Math.floor(Math.random() * 2000000000); pintar(); return true; }
        if (t.closest('[data-cal-otra]') && S.cal) { S.cal.otra = true; pintar(); return true; }
        if (t.closest('[data-cal-volver]') && S.cal) { S.cal.otra = false; pintar(); return true; }
        if (t.closest('[data-cal-guardar]') && S.cal && S.cal.g) {
          var lg = M.ixLiga[S.cal.liga], g2 = S.cal.g, ya = M.partidos.filter(function (q) { return q.ID_LIGA === lg.ID; }).length;
          var guardar = function () { return llamar('temporada_calendario', { liga: lg.ID, partidos: paraGuardar(g2), rehacer: ya > 0 }).then(function (n) { S.cal = null; return 'Guardado: ' + pl(n, 'partido', 'partidos'); }); };
          if (ya) confirmar('¿Generarlo otra vez?', 'Se cambian sus ' + ya + ' partidos y las capitanas verán el nuevo. No se ha jugado ninguno. ' +
            'El de ahora se guarda: «Deshacer» lo deja como estaba hasta que empiece la primera jornada.', 'Generarlo otra vez', guardar);
          else guardar().then(function (m) { ctx.aviso(m); pintar(); }, function (e) { ctx.aviso(limpio(e)); });
          return true;
        }
        if (t.closest('[data-cal-deshacer]')) {
          llamar('temporada_calendario_deshacer', { liga: S.liga }).then(function () { S.cal = null; ctx.aviso('Deshecho: vuelve el calendario de antes'); pintar(); }, function (e) { ctx.aviso(limpio(e)); });
          return true;
        }
        if (t.closest('[data-avisar]')) {
          b = t.closest('[data-avisar]'); b.disabled = true;
          llamar('temporada_avisar', { liga: S.liga }).then(function (r) { ctx.aviso(r && r.enviados ? 'Enviados: ' + r.enviados : 'Nada que enviar'); pintar(); }, function (e) { b.disabled = false; ctx.aviso(limpio(e)); });
          return true;
        }
        if ((b = t.closest('[data-reenviar]'))) {
          llamar('temporada_avisar', { liga: S.liga, equipo: b.getAttribute('data-reenviar') }).then(function () { ctx.aviso('Reenviado'); pintar(); }, function (e) { ctx.aviso(limpio(e)); });
          return true;
        }
        if ((b = t.closest('[data-grupo]'))) { T.actualizar('INSCRIPCIONES_EQUIPOS', b.getAttribute('data-grupo'), { GRUPO_CREADO: true }).then(function () { pintar(); }, function (e) { ctx.aviso(limpio(e)); }); return true; }
        if ((b = t.closest('[data-avisado]'))) { T.actualizar('INSCRIPCIONES_EQUIPOS', b.getAttribute('data-avisado'), { AVISO_LIGA_ENVIADO: true }).then(function () { pintar(); }, function (e) { ctx.aviso(limpio(e)); }); return true; }
        if ((b = t.closest('[data-sem-liga]'))) { S.semLiga = S.semLiga === b.getAttribute('data-sem-liga') ? '' : b.getAttribute('data-sem-liga'); pintar(); return true; }
        if ((b = t.closest('[data-ej]'))) {
          var q = b.getAttribute('data-ej').split('|'), item = enJuego(M, q[0])[+q[1]];
          if (!item) return true;
          var li = M.ixLiga[item.liga];
          if (item.que === 'repartir') { S.vista = 'repartir'; S.comp = li.ID_COMPETICION; S.dia = li.DIA_SEMANA; pintar(); }
          else if (item.que === 'horarios') { S.vista = 'cuadrante'; S.dia = li.DIA_SEMANA; S.liga = li.ID; S.cuFecha = S.modoCu = S.hue = ''; S.per = item.desde > hoy() ? item.desde : ''; pintar(); }
          else T.actualizar('LIGAS', li.ID, { NUM_JORNADAS: item.valor }).then(function () { ctx.aviso('Puesto'); pintar(); }, function (e) { ctx.aviso(limpio(e)); });
          return true;
        }
        if ((b = t.closest('[data-mes]'))) { var dm = deIso(S.mes + '-01'); dm.setMonth(dm.getMonth() + +b.getAttribute('data-mes')); S.mes = iso(dm).slice(0, 7); S.diaMes = ''; pintar(); return true; }
        if ((b = t.closest('[data-dia-mes]'))) { S.diaMes = S.diaMes === b.getAttribute('data-dia-mes') ? '' : b.getAttribute('data-dia-mes'); pintar(); return true; }
        return false;
      }
      function enviarDespues(f) {
        if (f.id === 'tp-cu-otra') {
          var l = M.ixLiga[S.liga], er = f.querySelector('.u-error'), h = f.querySelector('#cu-hora').value, c = f.querySelector('#cu-campo').value;
          if (!h || !c) { er.textContent = 'Di la hora y el campo.'; er.hidden = false; return true; }
          cambiar('temporada_horario', { liga: l.ID, hora: h, campo: c }, corto(l) + ', a las ' + h + ' en ' + nomCampo(c));
          return true;
        }
        if (f.id === 'tp-apertura') {
          var v = f.querySelector('#ap-hora').value, er2 = f.querySelector('.u-error');
          T.actualizar('LIGAS', S.liga, { APERTURA_COLORES: v ? new Date(v).toISOString() : '' }).then(function () { ctx.aviso('Guardado'); pintar(); }, function (x) { er2.textContent = limpio(x); er2.hidden = false; });
          return true;
        }
        return false;
      }
      function cambioDespues(e) {
        var t = e.target;
        if (t.hasAttribute && t.hasAttribute('data-rp-mover') && t.value) {
          var dest = t.value === '-' ? '' : t.value, i = M.ixInsc[t.getAttribute('data-rp-mover')];
          repartir([{ inscripcion: i.ID, liga: dest }], dest ? i.NOMBRE_EQUIPO + ', a ' + M.ixLiga[dest].NOMBRE : i.NOMBRE_EQUIPO + ', sin liga');
          return true;
        }
        if (t.id === 'cu-fecha') { S.cuFecha = t.value || hoy(); pintar(); return true; }
        return false;
      }

      /* ---------- temporada nueva ---------- */

      function htmlNueva() {
        var origen = M.temps[0];
        if (!origen) {
          return vacio('Aún no hay ninguna temporada', 'Empieza por sus fechas; luego, sus competiciones.', '<div class="n-botones"><button type="button" class="u-btn u-btn-accion" data-cero>Empezar de cero</button></div>');
        }
        var pr = propuestaTraer(M, origen), anos = deIso(anoDespues(origen.FECHA_INICIO)).getFullYear() - deIso(origen.FECHA_INICIO).getFullYear();
        var ninguna = !pr.comps.length && !pr.campos.length;
        return (M.temp ? atras('Volver a ' + M.temp.NOMBRE) : '') +
          '<div class="aj5-fcab"><div><h2>Traer la temporada anterior</h2><span class="aj5-suave">De ' + texto(origen.NOMBRE) + ', con sus fechas un año después. Desmarca lo que no sigue.</span></div></div>' +
          '<form id="tp-traer" class="aj5-traer" novalidate><div class="aj5-dos">' +
            '<label class="u-campo"><span class="u-etiqueta">Nombre</span><input id="t-nombre" value="' + texto(moverAnos(origen.NOMBRE, anos)) + '"></label>' +
            '<label class="u-campo"><span class="u-etiqueta">Empieza</span><input id="t-inicio" type="date" value="' + texto(sumarDias(origen.FECHA_FIN, 1)) + '"></label>' +
            '<label class="u-campo"><span class="u-etiqueta">Acaba</span><input id="t-fin" type="date" value="' + texto(fechaMasAno(origen.FECHA_FIN)) + '"></label></div>' +
          (pr.comps.length ? ap('Competiciones', String(pr.comps.length), pr.comps.map(function (c) {
            var nl = M.ligas.filter(function (l) { return l.ID_COMPETICION === c.ID; }).length, grupos = ['Kopa di Mondo', 'Copa', 'Torneo'].indexOf(c.TIPO) >= 0;
            return '<label class="aj5-per aj5-marca"><input type="checkbox" name="t-comp" value="' + texto(c.ID) + '" checked><span><b>' + texto(moverAnos(c.NOMBRE_COMERCIAL || c.NOMBRE, anos)) + '</b><small>' +
              texto('Desde el ' + fecha(anoDespues(c.FECHA_INICIO)) + (nl ? ', ' + nl + (grupos ? (nl === 1 ? ' grupo' : ' grupos') : (nl === 1 ? ' liga' : ' ligas')) : '') + (num(c.SENAL) > 0 ? ' y señal de ' + euros(c.SENAL) : si(c.INCLUIDA) ? ', incluida' : '')) + '</small></span></label>';
          }).join('')) : '') +
          (pr.campos.length ? ap('Campos', String(pr.campos.filter(function (x) { return x.marcado; }).length), pr.campos.map(function (x) {
            return '<label class="aj5-per aj5-marca"><input type="checkbox" name="t-campo" value="' + texto(x.id) + '"' + (x.marcado ? ' checked' : '') + '><span><b>' + texto(x.nombre) + '</b><small>' +
              texto(x.estado === 'Descartado' ? 'Deja de usarse' : (isNaN(x.precio) ? x.estado : euros(x.precio) + ' por hora, su último precio')) + '</small></span></label>';
          }).join('')) : '') +
          (pr.festivos.length ? ap('Festivos y descansos', pr.festivos.length + (pr.revisar.length ? '; ' + pr.revisar.length + ' por revisar' : ''), pr.revisar.slice(0, 4).map(function (d) {
            return '<div class="aj5-per">' + pill('Revisar', 'pr') + '<span><b>' + texto(d.motivo) + '</b><small>' + (d.festivo ? 'Cambia de fecha cada año' : 'Descanso: mira si se repite') + '</small></span></div>';
          }).join('') + (pr.revisar.length > 4 ? '<p class="aj5-nota">Y ' + (pr.revisar.length - 4) + ' más.</p>' : '')) : '') +
          '<p class="u-error" role="alert" hidden></p><div class="n-botones">' + (ninguna ? '' : '<button type="submit" class="u-btn u-btn-accion" id="t-traer">Traer</button>') +
            '<button type="button" class="u-btn" data-cero>Empezar de cero</button></div></form>';
      }
      function fechaMasAno(s) { var d = deIso(s); if (!d) return ''; d.setFullYear(d.getFullYear() + 1); return iso(d); }
      function botonTraer() {
        var f = $('tp-traer'); if (!f) return;
        var nc = f.querySelectorAll('[name=t-comp]:checked').length, nx = f.querySelectorAll('[name=t-campo]:checked').length;
        var b = $('t-traer'); if (b) b.textContent = 'Traer ' + nc + (nc === 1 ? ' competición' : ' competiciones') + ' y ' + nx + (nx === 1 ? ' campo' : ' campos');
      }

      /* ---------- ventanas ---------- */

      function ventana(html, alAbrir) {
        vent.innerHTML = html; vent.oninput = vent.onchange = null;
        velo.classList.remove('ti-lado'); velo.classList.add('abierto');
        if (alAbrir) alAbrir();
        var b = vent.querySelector('h2'); if (b) { b.setAttribute('tabindex', '-1'); b.focus(); }
      }
      function cerrar() { velo.classList.remove('abierto', 'ti-lado'); vent.innerHTML = ''; vent.oninput = vent.onchange = null; }
      function campo(et, html, ayuda) { return '<label class="u-campo"><span class="u-etiqueta">' + et + '</span>' + html + (ayuda ? '<small class="aj5-ayuda">' + ayuda + '</small>' : '') + '</label>'; }
      function inp(id, v, tipo, extra) { return '<input id="' + id + '" type="' + (tipo || 'text') + '" value="' + texto(v == null ? '' : v) + '"' + (extra || '') + '>'; }
      function sel(id, ops, v, vac) { return '<select id="' + id + '">' + opciones(ops, v, vac) + '</select>'; }
      function val(id) { var e = vent.querySelector('#' + id); return !e ? '' : e.type === 'checkbox' ? e.checked : String(e.value).trim(); }
      function formulario(titulo, sub, html, boton, guardar, alAbrir) {
        ventana('<form novalidate><h2 id="tp-vt">' + texto(titulo) + '</h2>' + (sub ? '<p class="u-nota">' + texto(sub) + '</p>' : '') + '<div class="aj5-form">' + html + '</div>' +
          '<p class="u-error" role="alert" hidden></p><div class="n-botones"><button type="submit" class="u-btn u-btn-accion">' + texto(boton) + '</button><button type="button" class="u-btn" data-cerrar>Cancelar</button></div></form>', function () {
          var f = vent.querySelector('form');
          f.onsubmit = function (e) {
            e.preventDefault();
            var b = f.querySelector('[type=submit]'), er = f.querySelector('.u-error'); b.disabled = true; er.hidden = true;
            Promise.resolve().then(guardar).then(function (msg) { cerrar(); if (msg) ctx.aviso(msg); pintar(); }, function (x) { b.disabled = false; er.textContent = limpio(x); er.hidden = false; });
          };
          if (alAbrir) alAbrir(f);
        });
      }
      /** T1009 · Lo que no tiene vuelta atrás (quitar, volver a generar), en la ventana común del núcleo (UN.confirmar):
       *  «Cancelar» a la izquierda y la acción en el color de error. Al acabar, cierra la de aquí si estaba abierta. */
      /** T0909 · Trae a la incluida los equipos de su origen; lo que no se trae solo (campeones…), lo dice el aviso. */
      function traerEquipos(b) {
        var c = M.ixComp[b.getAttribute('data-traer-equipos')];
        if (!c) return;
        b.disabled = true;
        llamar('temporada_traer_equipos', { competicion: c.ID }).then(function (r) { ctx.aviso(textoTraidos(r)); pintar(); },
          function (e) { b.disabled = false; ctx.aviso(limpio(e)); });
      }
      function confirmar(titulo, sub, boton, hacer) {
        UN.confirmar({ titulo: titulo, texto: sub, accion: boton, hacer: hacer, hecho: function (msg) { cerrar(); if (msg) ctx.aviso(msg); pintar(); } });
      }
      function staffOps(papel) {
        return M.staff.filter(function (s) { return si(s.ACTIVO) && si(papel === 'gestor' ? s.ES_GESTOR : s.ES_ARBITRO); })
          .map(function (s) { return [s.ID, s.APODO]; }).sort(function (a, b) { return a[1].localeCompare(b[1], 'es'); });
      }

      function formTemporada(cero) {
        var t = cero ? null : M.temp, ult = M.temps[0];
        formulario(t ? 'Fechas de ' + t.NOMBRE : 'Temporada nueva', t ? '' : 'Vacía: luego añades sus competiciones.',
          campo('Nombre', inp('f-nombre', t ? t.NOMBRE : ult ? moverAnos(ult.NOMBRE, 1) : '', 'text', ' placeholder="2027-2028"')) +
          '<div class="aj5-dos">' + campo('Empieza', inp('f-inicio', t ? t.FECHA_INICIO : ult ? sumarDias(ult.FECHA_FIN, 1) : '', 'date')) +
          campo('Acaba', inp('f-fin', t ? t.FECHA_FIN : ult ? fechaMasAno(ult.FECHA_FIN) : '', 'date')) + '</div>',
          t ? 'Guardar las fechas' : 'Crear la temporada', function () {
            if (!val('f-nombre') || !val('f-inicio') || !val('f-fin')) throw new Error('Di su nombre y sus fechas.');
            if (t) return T.actualizar('TEMPORADAS', t.ID, { NOMBRE: val('f-nombre'), FECHA_INICIO: val('f-inicio'), FECHA_FIN: val('f-fin') }).then(function () { return 'Guardado'; });
            return llamar('ajustes_temporada_nueva', { nombre: val('f-nombre'), inicio: val('f-inicio'), fin: val('f-fin') }).then(function (id) { S.temp = id; S.vista = ''; return 'Temporada creada'; });
          });
      }
      function formCompeticion(c) {
        var esSc = function () { return val('f-tipo') === 'Supercopa' && (!c || c.TIPO !== 'Supercopa' || esSupercopa(c, M)); }; // T0312
        var otras = M.comps.filter(function (x) { return x.ID_TEMPORADA === M.temp.ID && (!c || x.ID !== c.ID) && !si(x.INCLUIDA); }).map(function (x) { return [x.ID, x.NOMBRE_COMERCIAL || x.NOMBRE]; });
        var orig = c ? (M.origen.filter(function (o) { return o.ID_COMPETICION === c.ID; })[0] || {}).ID_COMPETICION_ORIGEN : '';
        formulario(c ? 'Editar ' + (c.NOMBRE_COMERCIAL || c.NOMBRE) : 'Competición nueva', 'Temporada ' + M.temp.NOMBRE,
          '<div class="aj5-dos">' + campo('Nombre', inp('f-nombre', c && c.NOMBRE)) + campo('Nombre que se publica', inp('f-com', c && c.NOMBRE_COMERCIAL)) + '</div>' +
          // T0871 · Si sale en konamigas.com (OCULTA_WEB, al revés): sin marcar, ni inscripción ni consulta pública.
          '<div class="u-campo"><label class="aj5-check"><input type="checkbox" id="f-web"' + (c && si(c.OCULTA_WEB) ? '' : ' checked') + '><span>Sale en konamigas.com</span></label>' +
            '<small class="aj5-ayuda">Sin marcar, no sale en la web: ni para inscribirse, ni con su enlace, ni en los resultados. Para prepararla con calma.</small></div>' +
          '<div class="aj5-dos">' + campo('Qué es', sel('f-tipo', TIPOS, c ? c.TIPO : 'Liga')) + '<div id="f-como">' + campo('Cómo se juega', sel('f-formato', M.formatos.map(function (f) { return [f.ID, f.NOMBRE]; }), c && c.ID_FORMATO)) + '</div></div>' +
          // T0312 · La Supercopa no pide nada más: sus equipos se eligen a mano en sus pasos.
          '<p class="aj5-nota" id="f-sc" hidden>Un mini torneo aparte, sin cobro. Al añadirla, eliges los equipos, los cruces y sus horas.</p><div id="f-pagar">' +
          '<div class="u-campo"><span class="u-etiqueta">¿Se paga?</span><div class="aj5-seg" role="radiogroup"><label><input type="radio" name="f-paga" value="aparte"' + (!c || !si(c.INCLUIDA) ? ' checked' : '') + '><span>Aparte</span></label>' +
            '<label><input type="radio" name="f-paga" value="incluida"' + (c && si(c.INCLUIDA) ? ' checked' : '') + '><span>Incluida en otra</span></label></div></div>' +
          '<div id="f-inc">' + campo('Sus equipos salen de', sel('f-orig', otras, orig, otras.length ? undefined : 'No hay otra competición'), 'No pagan inscripción.') + '</div>' +
          '<div id="f-apa"><p class="aj5-nota">' + (c ? 'El precio, la señal y el pago final, en su paso «Precio».' : 'Al añadirla, su precio se pone en el paso «Precio».') + '</p>' +
            campo('Partidos por equipo', inp('f-partidos', c && c.PARTIDOS_EQUIPO, 'number', ' min="1"')) + '</div></div>' +
          '<div class="aj5-dos">' + campo('Empieza', inp('f-inicio', c ? c.FECHA_INICIO : M.temp.FECHA_INICIO, 'date', ' min="' + M.temp.FECHA_INICIO + '" max="' + M.temp.FECHA_FIN + '"')) +
            campo('Acaba', inp('f-fin', c ? c.FECHA_FIN : M.temp.FECHA_FIN, 'date', ' min="' + M.temp.FECHA_INICIO + '" max="' + M.temp.FECHA_FIN + '"')) + '</div>' +
          '<div id="f-solo-liga">' + campo('Semana para recuperar aplazados', inp('f-desc', c && c.DESCANSO_CADA, 'number', ' min="1"'), 'Cada cuántas jornadas. Vacía: ninguna.') +
          // T0972 · Si tiene carta de aplazamiento (SIN_CARTA, al revés). Nueva: marcada si es una Liga, y sigue al tipo hasta que se toca.
          '<div class="u-campo"><label class="aj5-check"><input type="checkbox" id="f-carta"' + ((c ? !si(c.SIN_CARTA) : true) ? ' checked' : '') + '><span>Con carta de aplazamiento</span></label>' +
            '<small class="aj5-ayuda">Cada equipo puede aplazar un partido por temporada avisando a tiempo. Sin marcar, un partido que no se juega se sanciona como no presentado (60 €).</small></div></div>',
          c ? 'Guardar la competición' : 'Añadir la competición', function () {
            var sc = esSc(), inc = sc || vent.querySelector('[name=f-paga]:checked').value === 'incluida';
            var v = { ID_TEMPORADA: M.temp.ID, NOMBRE: val('f-nombre'), NOMBRE_COMERCIAL: val('f-com'), TIPO: val('f-tipo'), ID_FORMATO: val('f-formato'), INCLUIDA: inc,
              PARTIDOS_EQUIPO: val('f-partidos') === '' ? '' : num(val('f-partidos')),
              FECHA_INICIO: val('f-inicio'), FECHA_FIN: val('f-fin'), DESCANSO_CADA: val('f-desc') === '' ? '' : num(val('f-desc')), OCULTA_WEB: !val('f-web'), SIN_CARTA: !val('f-carta') };
            if (sc) Object.assign(v, { ID_FORMATO: (c && c.ID_FORMATO) || (M.formatos.filter(function (f) { return /eliminatoria/i.test(f.NOMBRE); })[0] || M.formatos[0] || {}).ID, PARTIDOS_EQUIPO: '', DESCANSO_CADA: '', SIN_CARTA: true });
            if (!v.NOMBRE) throw new Error('Escribe su nombre.');
            if (!v.ID_FORMATO) throw new Error('Di cómo se juega.');
            if (inc) { v.SENAL = ''; v.DIAS_PAGO_FINAL = ''; } // T1212: una que se paga aparte los lleva en su precio
            if (inc && c && !si(c.INCLUIDA) && preciosDe(M.tarifas, c, hoy()).todos.length) throw new Error('Tiene un precio puesto. Quítalo antes en su paso «Precio».');
            if (inc && !sc && !val('f-orig')) throw new Error('Di de qué competición salen sus equipos.');
            var h = c ? T.actualizar('COMPETICIONES', c.ID, v).then(function () { return c.ID; })
              : T.crear('COMPETICIONES', v).then(function () { return (T.filas('COMPETICIONES').filter(function (x) { return x.ID_TEMPORADA === v.ID_TEMPORADA && x.NOMBRE === v.NOMBRE; })[0] || {}).ID; });
            return h.then(function (id) {
              if (!c && id) S.ab = id;
              var ya = M.origen.filter(function (o) { return o.ID_COMPETICION === id; })[0];
              if (inc && !sc && id && (!ya || ya.ID_COMPETICION_ORIGEN !== val('f-orig'))) {
                return (ya ? T.actualizar('COMPETICIONES_ORIGEN', ya.ID, { ID_COMPETICION_ORIGEN: val('f-orig') }) : T.crear('COMPETICIONES_ORIGEN', { ID_COMPETICION: id, ID_COMPETICION_ORIGEN: val('f-orig'), CRITERIO: 'Todos' }));
              }
            }).then(function () { return c ? 'Guardado' : 'Competición añadida'; });
          });
        var ver = function () {
          var inc = vent.querySelector('[name=f-paga]:checked').value === 'incluida', sc = esSc();
          ['f-como', 'f-pagar', 'f-solo-liga'].forEach(function (k) { vent.querySelector('#' + k).hidden = sc; });
          vent.querySelector('#f-sc').hidden = !sc;
          vent.querySelector('#f-inc').hidden = !inc; vent.querySelector('#f-apa').hidden = inc;
        };
        var carta = vent.querySelector('#f-carta'), tocada = !!c; // T0972 · la carta sigue al tipo en una nueva, hasta que se toca
        vent.onchange = function (e) {
          if (e && e.target === carta) tocada = true;
          if (e && e.target.id === 'f-tipo' && !tocada) carta.checked = val('f-tipo') === 'Liga';
          // T0312 · La Supercopa se juega al acabar las ligas: las fechas, las dos semanas de después (al publicarla se ajustan solas).
          if (e && e.target.id === 'f-tipo' && !c && esSc()) {
            var fin = M.comps.filter(function (x) { return x.ID_TEMPORADA === M.temp.ID && x.TIPO === 'Liga'; }).map(function (x) { return x.FECHA_FIN; }).sort().pop();
            if (fin && sumarDias(fin, 1) <= M.temp.FECHA_FIN) {
              vent.querySelector('#f-inicio').value = sumarDias(fin, 1);
              vent.querySelector('#f-fin').value = [sumarDias(fin, 15), M.temp.FECHA_FIN].sort()[0];
            }
          }
          ver();
        };
        ver();
      }
      /** T1212 · El precio de inscripción de una competición, con su señal y su pago final: lo que antes estaba entre Ajustes y «Editar la competición». */
      function formPrecio(c) {
        var nom = nomComp(c);
        if (si(c.INCLUIDA)) {
          var de = M.origen.filter(function (o) { return o.ID_COMPETICION === c.ID; }).map(function (o) { return nomComp(M.ixComp[o.ID_COMPETICION_ORIGEN]); }).filter(String);
          ventana('<h2 id="tp-vt">Precio: ' + texto(nom) + '</h2><p>Va incluida' + (de.length ? ' en la inscripción de ' + texto(enLista(de)) : '') + ': no se cobra. Para cobrarla, di en «Editar la competición» que se paga aparte.</p>' +
            '<div class="n-botones"><button type="button" class="u-btn" data-cerrar>Entendido</button></div>');
          return;
        }
        var px = preciosDe(M.tarifas, c, hoy()), ins = M.insc.filter(function (i) { return i.ID_COMPETICION === c.ID && i.ESTADO !== 'Baja'; }), t = px.actual, manana = sumarDias(hoy(), 1);
        // Con equipos, el cambio es para quien se inscriba desde mañana; si solo falta el IVA o no hay nadie, en su misma fecha.
        var desde0 = !t ? [hoy(), M.temp.FECHA_INICIO].sort()[0] : ins.length && t.TIPO_IVA && cubre(t, manana) ? manana : t.FECHA_DESDE;
        var senal0 = num(c.SENAL) > 0 ? c.SENAL : t ? '' : 100, dias0 = c.DIAS_PAGO_FINAL !== '' && c.DIAS_PAGO_FINAL != null ? c.DIAS_PAGO_FINAL : 14;
        var otros = px.todos.filter(function (x) { return x !== t; }), ult = px.todos[px.todos.length - 1], futura = px.siguiente && ult === px.siguiente ? ult : null;
        formulario('Precio: ' + nom, '', '<div class="aj5-dos">' + campo('Inscripción, sin IVA', inp('f-precio', t ? t.PRECIO : '', 'number', ' min="0" step="0.01" inputmode="decimal"')) +
            campo('IVA', sel('f-iva', IVAS, t ? t.TIPO_IVA : '21%', t && !t.TIPO_IVA ? '—' : undefined)) + '</div>' +
          '<div class="aj5-dos">' + campo('Señal', inp('f-senal', senal0, 'number', ' min="0" step="0.01" inputmode="decimal"'), 'Para confirmar el equipo, con IVA. Vacía: sin señal.') +
            campo('Pago final', inp('f-pago', dias0, 'number', ' min="0" step="1" inputmode="numeric"'), 'Días antes de empezar. Quien se inscribe más tarde, 14 días desde que se inscribe.') + '</div>' +
          (t ? campo('El precio vale desde', inp('f-desde', desde0, 'date')) : '') +
          '<div class="tp-cuenta" id="f-cuenta" role="status"></div><p class="aj5-nota" id="f-quien" hidden></p>' +
          (otros.length ? '<div class="tp-otros"><span class="u-etiqueta">Otros precios</span>' + otros.map(function (x) {
            return '<div><span>' + texto(x.FECHA_DESDE > hoy() ? 'Desde el ' + fecha(x.FECHA_DESDE) : 'Del ' + fecha(x.FECHA_DESDE) + (x.FECHA_HASTA ? ' al ' + fecha(x.FECHA_HASTA) : '')) + '</span><b>' + texto(euros(conIva(x.PRECIO, x.TIPO_IVA))) + '</b>' +
              (x === futura ? '<button type="button" class="u-btn u-btn-texto" id="f-futura">Quitar</button>' : '') + '</div>';
          }).join('') + '</div>' : ''),
          'Guardar el precio', function () {
            var precio = num(val('f-precio')), iva = val('f-iva'), desde = t ? val('f-desde') : desde0, s = val('f-senal') === '' ? '' : num(val('f-senal')), dias = val('f-pago') === '' ? '' : num(val('f-pago'));
            if (isNaN(precio) || precio < 0) throw new Error('Escribe el precio de la inscripción.');
            if (!iva) throw new Error('Di su IVA.');
            if (!desde) throw new Error('Di desde qué día vale.');
            if (s !== '' && !(s >= 0)) throw new Error('La señal no puede ser menos de 0 €.');
            if (dias !== '' && !(dias >= 0 && dias % 1 === 0)) throw new Error('El pago final, en días enteros (0 o más).');
            var k = cuentaPrecio(c, precio, iva, s, dias);
            if (k.error) throw new Error(k.error);
            var plan = planPrecio(M.tarifas, c, precio, iva, desde), hecho = Promise.resolve(), cambia = {};
            plan.forEach(function (x) {
              hecho = hecho.then(function () { return x.que === 'crear' ? T.crear('TARIFAS', x.v) : T.actualizar('TARIFAS', x.id, x.v); });
            });
            // Si el nuevo no se ha podido poner, el de antes vuelve a valer como valía.
            if (plan.length === 2) hecho = hecho.catch(function (e) { return T.actualizar('TARIFAS', plan[0].id, plan[0].antes).catch(nada).then(function () { throw e; }); });
            if ((s || '') !== (num(c.SENAL) || '')) cambia.SENAL = s;
            if (String(dias) !== String(dias0)) cambia.DIAS_PAGO_FINAL = dias;
            return hecho.then(function () { return Object.keys(cambia).length ? T.actualizar('COMPETICIONES', c.ID, cambia) : null; }).then(function () { return 'Precio guardado'; });
          });
        var ver = function () {
          var precio = num(val('f-precio')), iva = val('f-iva'), desde = t ? val('f-desde') : desde0, caja = vent.querySelector('#f-cuenta'), quien = vent.querySelector('#f-quien');
          var k = cuentaPrecio(c, precio, iva, val('f-senal'), val('f-pago'));
          caja.innerHTML = isNaN(precio) || !iva ? 'Escribe el precio y verás lo que paga cada equipo.' : k.error ? '<span class="aj5-debe">' + texto(k.error) + '</span>'
            : 'Cada equipo paga<strong>' + texto(euros(k.total)) + '</strong>' + (k.senal ? texto(euros(k.senal)) + ' de señal y ' : '') + texto(euros(k.resto)) + (k.dia ? ' antes del ' + fecha(k.dia) : '');
          // A quién le cambia: paga el precio que valía el día que se inscribió.
          var n = ins.filter(function (i) { return String(i.FECHA_INSCRIPCION || '') >= desde && desde; }).length, resto = ins.length - n, igual = !desde || isNaN(precio) || !planPrecio(M.tarifas, c, precio, iva, desde).length;
          quien.hidden = !t || !ins.length || igual;
          quien.textContent = (n ? 'Cambia también para ' + pl(n, 'equipo ya inscrito', 'equipos ya inscritos') + ' desde ese día. ' : '') + (resto ? (resto === 1 ? 'El equipo inscrito antes sigue' : 'Los ' + resto + ' equipos inscritos antes siguen') + ' con su precio.' : '');
        };
        vent.oninput = vent.onchange = ver; ver();
        if (futura) vent.querySelector('#f-futura').onclick = function () {
          confirmar('¿Quitar el precio del ' + fecha(futura.FECHA_DESDE) + '?', 'Sigue valiendo el de ahora.', 'Quitar el precio', function () {
            var antes = px.todos[px.todos.length - 2];
            return T.borrar('TARIFAS', futura.ID).then(function () { return antes && antes.FECHA_HASTA === sumarDias(futura.FECHA_DESDE, -1) ? T.actualizar('TARIFAS', antes.ID, { FECHA_HASTA: futura.FECHA_HASTA || '' }) : null; }).then(function () { return 'Quitado'; });
          });
        };
        // Sin nadie inscrito se puede quitar del todo (para pasarla a incluida en otra).
        if (t && !ins.length) {
          vent.querySelector('.n-botones').insertAdjacentHTML('beforeend', '<button type="button" class="u-btn u-btn-texto" id="f-quitar">Quitar el precio</button>');
          vent.querySelector('#f-quitar').onclick = function () {
            confirmar('¿Quitar el precio de ' + nom + '?', 'Se queda sin precio de inscripción. Aún no hay nadie inscrito.', 'Quitar el precio', function () {
              return Promise.all(px.todos.map(function (x) { return T.borrar('TARIFAS', x.ID); })).then(function () { return 'Quitado'; });
            });
          };
        }
      }
      /** T1198 · Avisar a las que esperan una como esta: a cuántas, si también a las que vienen solas y lo que les llega. */
      function formEsperan(c) {
        var a = M.avisos[c.ID], nom = nomComp(c);
        if (!a) return;
        var x = avisoDe(a, M.esperan), cuantas = function () { return x.grupo + (x.casilla ? (val('f-solas') ? x.solas : 0) : x.grupo ? 0 : x.solas); };
        formulario('Avisar de ' + (/^liga(\s|$)/i.test(nom) ? 'la ' : '') + nom, x.sub,
          (x.casilla ? '<label class="aj5-check"><input type="checkbox" id="f-solas"' + (x.con ? ' checked' : '') + '><span>' + texto(x.casilla) + '</span></label>' : '') +
          '<div class="tp-cuenta"><b>' + texto(a.ASUNTO) + '</b><p>' + texto(String(a.TEXTO || '').split('\n\n')[1] || a.TEXTO) + '</p></div>' +
          '<p class="aj5-nota">Cada una lo recibe en su idioma. Al mandarlo, sus correos salen de la lista y no se puede deshacer.</p>',
          'Avisar a ' + (x.grupo + (x.con || !x.grupo ? x.solas : 0)), function () {
            return llamar('temporada_avisar_abierta', { competicion: c.ID, solas: x.casilla ? val('f-solas') : !x.grupo })
              .then(function (r) { return r && r.avisadas ? pl(r.avisadas, 'persona avisada', 'personas avisadas') : 'Ya estaban avisadas'; });
          }, function (f) { if (x.casilla) vent.onchange = function () { f.querySelector('[type=submit]').textContent = 'Avisar a ' + cuantas(); }; });
      }
      function formLiga(l) {
        var c = M.ixComp[S.comp], grupos = pasos(c, M).ligas.grupos;
        formulario(l ? 'Editar ' + l.NOMBRE : (grupos ? 'Grupo nuevo' : 'Liga nueva'), c.NOMBRE_COMERCIAL || c.NOMBRE,
          campo('Nombre', inp('f-nombre', l ? l.NOMBRE : '', 'text', grupos ? ' placeholder="Grupo A"' : ' placeholder="Martes N2"')) +
          '<div class="aj5-dos">' + campo('Día', sel('f-dia', DIAS, l ? l.DIA_SEMANA : 'Lunes'), l && M.huecos.some(function (h) { return h.ID_LIGA === l.ID; }) ? 'Sus horarios son de ese día.' : '') +
            campo('Nivel', sel('f-nivel', ['1', '2', '3', '4', '5'], l && l.NIVEL, '—')) + '</div>' +
          '<div class="aj5-dos">' + campo('Gestor', sel('f-gestor', staffOps('gestor'), l && l.ID_GESTOR, 'Sin gestor'), 'Con eso ya ve su liga en Ligas.') +
            campo('Minutos por partido', inp('f-min', l ? l.MINUTOS_PARTIDO : 45, 'number', ' min="1"')) + '</div>' +
          '<div class="aj5-dos">' + campo('Jornadas', inp('f-jor', l && l.NUM_JORNADAS, 'number', ' min="1"')) +
            campo('Empieza más tarde', inp('f-ini', l && l.FECHA_INICIO, 'date'), 'Vacío: con su competición.') + '</div>',
          (l ? 'Guardar ' : 'Añadir ') + (grupos ? 'el grupo' : 'la liga'), function () {
            var v = { NOMBRE: val('f-nombre'), DIA_SEMANA: val('f-dia'), NIVEL: val('f-nivel'), ID_GESTOR: val('f-gestor'), MINUTOS_PARTIDO: num(val('f-min')),
              NUM_JORNADAS: val('f-jor') === '' ? '' : num(val('f-jor')), FECHA_INICIO: val('f-ini') };
            if (!v.NOMBRE) throw new Error('Escribe su nombre.');
            if (isNaN(v.MINUTOS_PARTIDO)) throw new Error('Di cuántos minutos dura cada partido.');
            if (l) return T.actualizar('LIGAS', l.ID, v).then(function () { return 'Guardado'; });
            v.ID_COMPETICION = c.ID;
            return T.crear('LIGAS', v).then(function () { S.liga = (T.filas('LIGAS').filter(function (x) { return x.ID_COMPETICION === c.ID && x.NOMBRE === v.NOMBRE; })[0] || {}).ID || ''; return 'Añadida'; });
          });
      }
      function formDias(d) {
        formulario(d ? 'Cambiar ' + d.motivo : 'Días sin partidos', d ? '' : 'Un festivo o unos días de descanso.',
          campo('Motivo', inp('f-motivo', d ? d.motivo : '', 'text', ' placeholder="Navidad"')) +
          '<div class="aj5-dos">' + campo('Del', inp('f-desde', d ? d.desde : '', 'date', ' min="' + M.temp.FECHA_INICIO + '" max="' + M.temp.FECHA_FIN + '"')) +
            campo('Al', inp('f-hasta', d ? d.hasta : '', 'date', ' min="' + M.temp.FECHA_INICIO + '" max="' + M.temp.FECHA_FIN + '"'), 'Vacío: solo ese día.') + '</div>' +
          '<label class="aj5-check"><input type="checkbox" id="f-festivo"' + (!d || d.festivo ? ' checked' : '') + '><span>Es festivo</span></label>',
          d ? 'Guardar los días' : 'Añadir los días', function () {
            var desde = val('f-desde'), hasta = val('f-hasta') || desde, motivo = val('f-motivo'), festivo = val('f-festivo');
            if (!motivo || !desde) throw new Error('Di el motivo y el día.');
            if (hasta < desde) throw new Error('El último día no puede ser antes del primero.');
            var quitar = d ? d.fechas.filter(function (x) { return x < desde || x > hasta; }) : [];
            var ps = quitar.map(function (x) { return T.borrar('CALENDARIO', x); });
            for (var x = desde; x <= hasta; x = sumarDias(x, 1)) {
              var ya = T.fila('CALENDARIO', x), v = { MOTIVO: motivo, FESTIVO: !!festivo, DESCANSO: !festivo, REVISAR: false };
              ps.push(ya ? T.actualizar('CALENDARIO', x, v) : T.crear('CALENDARIO', Object.assign({ FECHA: x }, v)));
            }
            return Promise.all(ps).then(function () { return d ? 'Guardado' : 'Añadidos'; });
          });
        if (d) {
          vent.querySelector('.n-botones').insertAdjacentHTML('beforeend', '<button type="button" class="u-btn u-btn-texto" id="f-quitar">Quitar los días</button>');
          // T1009 · Antes borraba sin preguntar.
          vent.querySelector('#f-quitar').onclick = function () {
            confirmar('¿Quitar ' + d.motivo + '?', rango(d) + ': vuelven a ser días de juego.', 'Quitar los días', function () {
              return Promise.all(d.fechas.map(function (x) { return T.borrar('CALENDARIO', x); })).then(function () { return 'Quitado'; });
            });
          };
        }
      }
      function formArbitro(h) {
        var cam = M.ixCampos[h.ID_CAMPO];
        formulario('Árbitro del horario', h.DIA_SEMANA + ' a las ' + hora(h.HORA) + ', ' + (cam ? cam.NOMBRE : ''),
          campo('Árbitro', sel('f-arb', staffOps('arbitro'), h.ID_ARBITRO, 'Sin árbitro')) + campo('Desde', inp('f-desde', hoy(), 'date'), 'Pasan al nuevo los partidos por jugar desde ese día.'),
          'Guardar el árbitro', function () {
            return llamar('ajustes_arbitro_horario', { hueco: h.ID, arbitro: val('f-arb') || null, desde: val('f-desde') }).then(function (n) {
              T.refrescar(['PARTIDOS'], true).catch(nada);
              return n ? 'Cambiado, con ' + (n === 1 ? '1 partido' : n + ' partidos') : 'Cambiado';
            });
          });
      }

      /* ---------- eventos ---------- */

      el.addEventListener('click', function (e) {
        var t = e.target, b;
        if (velo.contains(t)) { if (t === velo || t.closest('[data-cerrar]')) cerrar(); else clicInscritos(t); return; }
        if (clicSupercopa(t)) return;
        if (clicKopa(t)) return;
        if (clicCampos(t) || clicDespues(t) || clicInscritos(t)) return;
        if ((b = t.closest('[data-tp-ab]'))) { S.ab = S.ab === b.getAttribute('data-tp-ab') ? '' : b.getAttribute('data-tp-ab'); var id1 = b.getAttribute('data-tp-ab'); pintar(); var b2 = [].filter.call(cuerpo.querySelectorAll('[data-tp-ab]'), function (x) { return x.getAttribute('data-tp-ab') === id1; })[0]; if (b2) b2.focus({ preventScroll: true }); return; }
        if ((b = t.closest('[data-precio]'))) { formPrecio(M.ixComp[b.getAttribute('data-precio')]); return; }
        if ((b = t.closest('[data-traer-equipos]'))) { traerEquipos(b); return; }
        if ((b = t.closest('[data-esperan]'))) { formEsperan(M.ixComp[b.getAttribute('data-esperan')]); return; }
        if (t.closest('#tp-nueva')) { S.vista = 'nueva'; pintar(); return; }
        if ((b = t.closest('[data-vista]'))) { S.vista = b.getAttribute('data-vista'); S.liga = ''; S.prop = null; pintar(); window.scrollTo(0, 0); return; }
        if ((b = t.closest('[data-paso]'))) { S.vista = b.getAttribute('data-paso'); S.comp = b.getAttribute('data-comp'); S.liga = ''; S.insQ = 'falta'; S.insN = S.insBus = ''; S.insAb = {}; S.prop = null; S.cal = null; pintar(); window.scrollTo(0, 0); return; }
        if (t.closest('[data-cero]')) { formTemporada(true); return; }
        if (t.closest('[data-temp-editar]')) { formTemporada(false); return; }
        if (t.closest('[data-comp-nueva]')) { formCompeticion(null); return; }
        if ((b = t.closest('[data-comp-editar]'))) { formCompeticion(M.ixComp[b.getAttribute('data-comp-editar')]); return; }
        if ((b = t.closest('[data-liga]'))) { S.liga = b.getAttribute('data-liga'); pintar(); if (window.innerWidth < 900 && !(ctx.disenoNuevo && window.innerWidth < 700)) window.scrollTo(0, 0); return; }
        if (t.closest('[data-liga-cerrar]')) { S.liga = ''; pintar(); return; }
        if (t.closest('[data-liga-nueva]')) { formLiga(null); return; }
        var l = M.ligas.filter(function (x) { return x.ID === S.liga; })[0];
        if (t.closest('[data-liga-editar]') && l) { formLiga(l); return; }
        if (t.closest('[data-liga-quitar]') && l) {
          confirmar('¿Quitar ' + l.NOMBRE + '?', 'Con sus horarios. Si ya tiene equipos o partidos, no se puede.', 'Quitar la liga', function () {
            return Promise.all(horarios(M.huecos, l.ID).map(function (h) { return T.borrar('HUECOS', h.ID); })).then(function () { return T.borrar('LIGAS', l.ID); }).then(function () { S.liga = ''; return 'Quitada'; });
          });
          return;
        }
        if ((b = t.closest('[data-hueco-arb]'))) { formArbitro(M.huecos.filter(function (h) { return h.ID === b.getAttribute('data-hueco-arb'); })[0]); return; }
        if ((b = t.closest('[data-hueco-quitar]'))) {
          // T1009 · Antes borraba sin preguntar.
          var hq = M.huecos.filter(function (h) { return h.ID === b.getAttribute('data-hueco-quitar'); })[0], cq = hq && M.ixCampos[hq.ID_CAMPO];
          if (hq) confirmar('¿Quitar el horario?', hq.DIA_SEMANA + ' a las ' + hora(hq.HORA) + (cq ? ', ' + cq.NOMBRE : '') + '. Se quita de la liga.', 'Quitar el horario', function () {
            return T.borrar('HUECOS', hq.ID).then(function () { return 'Horario quitado'; });
          });
          return;
        }
        if (t.closest('[data-dia-nuevo]')) { formDias(null); return; }
        var dd = (b = t.closest('[data-dia-editar], [data-dia-ok]')) && diasSinPartidos(M.cal, M.temp).filter(function (d) { return d.desde === (b.getAttribute('data-dia-editar') || b.getAttribute('data-dia-ok')); })[0];
        if (dd && b.hasAttribute('data-dia-ok')) {
          Promise.all(dd.fechas.map(function (x) { return T.actualizar('CALENDARIO', x, { REVISAR: false }); })).then(function () { pintar(); }, function (er) { ctx.aviso(limpio(er)); });
          return;
        }
        if (dd) { formDias(dd); return; }
        if (t.closest('[data-deshacer]')) {
          var id = S.deshacer;
          llamar('ajustes_temporada_quitar', { temporada: id }).then(function () { S.deshacer = ''; S.temp = ''; ctx.aviso('Deshecho'); pintar(); }, function (er) { ctx.aviso(limpio(er)); });
        }
      });
      el.addEventListener('submit', function (e) {
        var f = e.target;
        if (f.id === 'tp-cu-otra' || f.id === 'tp-apertura') { e.preventDefault(); enviarDespues(f); return; }
        if (f.id === 'tp-hueco') {
          e.preventDefault();
          var l = M.ligas.filter(function (x) { return x.ID === S.liga; })[0], er = f.querySelector('.u-error');
          var h = f.querySelector('#h-hora').value, c = f.querySelector('#h-campo').value;
          if (!h || !c) { er.textContent = 'Di la hora y el campo.'; er.hidden = false; return; }
          er.hidden = true;
          var fuera = (noCabe(M, { DIA_SEMANA: l.DIA_SEMANA, HORA: h, ID_CAMPO: c }, l) || {}).t;
          T.crear('HUECOS', { ID_LIGA: l.ID, DIA_SEMANA: l.DIA_SEMANA, HORA: h, ID_CAMPO: c }).then(function () { if (fuera) ctx.aviso('Añadido. Ojo: ' + fuera.charAt(0).toLowerCase() + fuera.slice(1)); pintar(); }, function (x) {
            var e2 = cuerpo.querySelector('#tp-hueco .u-error'); if (e2) { e2.textContent = limpio(x); e2.hidden = false; }
          });
          return;
        }
        if (f.id === 'tp-traer') {
          e.preventDefault();
          var er2 = f.querySelector('.u-error'), b = f.querySelector('[type=submit]');
          var comps = [].map.call(f.querySelectorAll('[name=t-comp]:checked'), function (x) { return x.value; });
          var campos = [].map.call(f.querySelectorAll('[name=t-campo]:checked'), function (x) { return x.value; });
          b.disabled = true; er2.hidden = true;
          llamar('ajustes_traer_temporada', { origen: M.temps[0].ID, nombre: f.querySelector('#t-nombre').value.trim(), inicio: f.querySelector('#t-inicio').value,
            fin: f.querySelector('#t-fin').value, traer_competiciones: comps, traer_campos: campos }).then(function (id) {
            S.temp = id; S.vista = ''; S.deshacer = id; pintar();
          }, function (x) { b.disabled = false; er2.textContent = limpio(x); er2.hidden = false; });
        }
      });
      el.addEventListener('change', function (e) {
        var mv = e.target.getAttribute && e.target.getAttribute('data-k-mover');
        if (mv && S.sorteo && S.sorteo.grupos) {
          S.sorteo.grupos.forEach(function (g) { g.equipos = g.equipos.filter(function (x) { return x !== mv; }); });
          S.sorteo.grupos[+e.target.value].equipos.push(mv); S.sorteo.tocado = true; pintar(); return;
        }
        if (cambioSupercopa(e.target)) return;
        if (cambioCampos(e.target) || cambioDespues(e)) return;
        if (e.target.id === 'tp-temp') { S.temp = e.target.value; if (S.vista !== 'cuadrante') S.vista = ''; S.liga = S.per = S.cuFecha = S.hue = S.fra = ''; pintar(); return; }
        if (e.target.name === 't-comp' || e.target.name === 't-campo') botonTraer();
      });
      el.addEventListener('input', function (e) { if (e.target.id === 'sc-bus') { SC[S.comp].bus = e.target.value; pintar(); } if (e.target.id === 'ti-bus') { S.insBus = e.target.value; pintar(); } });
      el.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.matches && e.target.matches('tr[data-liga], tr[data-tp-liga]')) e.target.click(); if (e.key === 'Escape' && velo.classList.contains('abierto')) cerrar(); });

      ctx.alCambiar(function (t) { if (t === 'INSCRIPCIONES_EQUIPOS') Object.keys(INS).forEach(function (k) { INS[k].vieja = true; }); if (TABLAS.indexOf(t) >= 0 && !velo.classList.contains('abierto')) pintar(); });
      T.leer(TABLAS).then(function () { if (irComp && irPaso === 'sc-cruces') { S.comp = irComp; S.vista = irPaso; irComp = ''; } if (irComp) { S.ab = irComp; S.vista = ''; } pintar(); irAComp(); }, function (e) { cuerpo.innerHTML = vacio('No se ha podido traer la temporada', limpio(e)); });
      /** T0864 · La competición del enlace, abierta, a la vista y marcada un momento. */
      function irAComp() {
        var t = irComp && cuerpo.querySelector('[data-tp-comp="' + irComp.replace(/["\\]/g, '') + '"]');
        irComp = '';
        if (!t) return;
        t.scrollIntoView({ block: 'start', behavior: 'smooth' });
        t.classList.add('tp-marcada');
        setTimeout(function () { t.classList.remove('tp-marcada'); }, 2400);
      }
    }
  });
})();
