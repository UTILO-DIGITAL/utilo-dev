/*
 * Economía · plataforma de Konamigas sobre Supabase (T0817, K6) · clientes/konamigas/modulos/finanzas de utilo-apps
 *
 * Lo de la Economía de producción (la 4.1: Resumen, Movimientos, Caja, Pendientes, Presupuesto y Ligas) con lo nuevo dentro,
 * según la maqueta aprobada por Javi el 04/12/2026 (https://claude.ai/artifact/AvooydZ1HpueHMScpCXoh3). Solo los socios (la
 * base no deja leer nada a nadie más). Todo sin IVA (decidido el 04/12), salvo las cajas, que son el dinero de verdad.
 * - Resumen: temporada y competición; una línea con lo pendiente, que lleva allí; cuatro cifras y la desviación en una frase; las partidas contra el
 *   presupuesto (al tocar una, sus categorías; al tocar una categoría, sus movimientos); por competición, y el reparto.
 * - Pendientes (T1115, maqueta aprobada el 27/12/2026: https://claude.ai/artifact/LranwtWz9NCiaw56obmKVg): primero el dinero (por
 *   recoger, cobrar y pagar), después lo que hay que decidir y, plegado, lo que no tiene prisa: las facturas que faltan, por proveedor.
 * - Movimientos, con dos vistas: Movimientos (quién y de qué en cada fila; los pagos al staff de un día, juntos; buscar, filtrar, apuntar con alta rápida de quién, editar, borrar con motivo y
 *   recuperar), Facturas (por emitir, emitidas con anular y devolver dinero, recibidas y tickets).
 * - Gestoría (T1214, maqueta aprobada el 01/01/2027: https://claude.ai/artifact/4CVoUBg5VtCd2fcXUYgwpF): el IVA de un trimestre, lo que
 *   sale a pagar o a compensar, las facturas que faltan, lo que no se recupera, las devoluciones, mandarlo y el 303. Lo que se mandó
 *   guarda lo que llevaba: si algo cambia, dice qué. Un gasto se arregla en su ficha, la misma que en Movimientos.
 * - Caja, con dos vistas: quién tiene el dinero (pasar al banco; la caja de quien ya no está) y el Staff (lo que se le debe y «Pagar»).
 * - Presupuesto, con dos vistas: avisos y partidas (de dónde sale cada una; lo de a mano se cambia aquí; «Preparar») e Histórico.
 * - Ligas, con dos vistas: esta temporada (cinco columnas; lo demás, en su ficha) y Todas (T1053, maqueta aprobada el 28/12/2026:
 *   https://claude.ai/artifact/48MmiDBPTtXWKLeSrNXVYE): un punto por liga y la media de cada temporada, y las ligas de la elegida.
 * Lo calcula la base (vistas economia_* y staff_*) y escriben sus funciones economia_*; la pantalla cambia al acabar, volviendo a
 * leer lo que cambia. Los cálculos de presentar (CALC) se prueban en node: herramientas/probar-finanzas.js.
 * Estilos: los de lista y ficha de Ajustes (.aj5-*) y los suyos (.ec5-*), los de Konamigas de estilos/base.css.
 */
(function () {
  'use strict';

  var TABLAS = ['TEMPORADAS', 'COMPETICIONES', 'LIGAS', 'CATEGORIAS', 'CUENTAS', 'CONTRAPARTES', 'STAFF', 'FACTURAS', 'PRESUPUESTOS', 'IVA_TRIMESTRES',
    'ECONOMIA_SALDOS', 'ECONOMIA_PENDIENTE', 'ECONOMIA_COMPETICIONES', 'ECONOMIA_RESULTADO', 'ECONOMIA_PRESUPUESTO', 'ECONOMIA_PRESUPUESTO_AVISOS',
    'ECONOMIA_IVA', 'ECONOMIA_RENTABILIDAD', 'STAFF_RESUMEN', 'STAFF_CAJA', 'ECONOMIA_PREMIOS', 'EXTRACTO_BANCO', 'ECONOMIA_EQUIPOS', 'ECONOMIA_SIN_CATEGORIA', 'EQUIPOS_INSCRITOS'];
  /** Lo que calcula la base con el dinero: se vuelve a leer después de cualquier cambio. */
  var CUENTAS = ['MOVIMIENTOS', 'FACTURAS', 'ECONOMIA_SALDOS', 'ECONOMIA_PENDIENTE', 'ECONOMIA_COMPETICIONES', 'ECONOMIA_RESULTADO', 'ECONOMIA_PRESUPUESTO',
    'ECONOMIA_PRESUPUESTO_AVISOS', 'ECONOMIA_IVA', 'ECONOMIA_RENTABILIDAD', 'STAFF_RESUMEN', 'STAFF_CAJA', 'ECONOMIA_PREMIOS', 'EXTRACTO_BANCO', 'ECONOMIA_SIN_CATEGORIA'];
  /** Lo que cambia en la base con cada función: se vuelve a leer al acabar. */
  var CAMBIA = {
    economia_apuntar: CUENTAS.concat(['CONTRAPARTES']), economia_contraparte_nueva: ['CONTRAPARTES'], economia_borrar: CUENTAS, economia_recuperar: CUENTAS, economia_sin_factura: ['MOVIMIENTOS', 'ECONOMIA_PENDIENTE'],
    economia_devolver: CUENTAS, economia_iva_no_recupero: CUENTAS,
    economia_emitir: CUENTAS, economia_anular: CUENTAS, economia_rectificar: CUENTAS, economia_pasar: CUENTAS, economia_resolver_caja: CUENTAS.concat(['CONTRAPARTES']),
    economia_pagar_staff: CUENTAS.concat(['CONTRAPARTES']), economia_preparar_presupuesto: ['PRESUPUESTOS'].concat(CUENTAS), economia_reparto: [],
    economia_repartir: CUENTAS.concat(['CONTRAPARTES']), factura: ['FACTURAS', 'ECONOMIA_IVA'], economia_gestoria: [],
    economia_extracto_leer: [], economia_extracto_apuntar: CUENTAS.concat(['CONTRAPARTES']), economia_extracto_completar: CUENTAS.concat(['CONTRAPARTES']), economia_extracto_deshacer: CUENTAS
  };
  var PESTANAS = { resumen: 'Resumen', pendientes: 'Pendientes', movimientos: 'Movimientos', gestoria: 'Gestoría', caja: 'Caja', presupuesto: 'Presupuesto', ligas: 'Ligas' };
  var VISTAS = { movimientos: ['Movimientos', 'Facturas'], caja: ['Cajas', 'Staff'], presupuesto: ['Presupuesto', 'Histórico'], ligas: ['Esta temporada', 'Todas'] };
  var IVAS = ['21%', '10%', '4%', '0%'];
  var TIPOS_ALTA = ['Proveedor', 'Instalación', 'Sponsor', 'Gestoría', 'Otro'];
  var PIDE_DIAS = 14; // dinero en una caja del staff más de dos semanas: sale en Pendientes (como Ajustes › Personas)
  var CAJA_POCO = 20; // T1115 · una caja con menos de esto no tiene prisa
  var IVA_IMPORTA = 50; // T1115 · la factura que falta se pide arriba si se pierde más de este IVA (economia.iva_que_importa)
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

  /* ======================= cálculos (sin pantalla; se prueban en node) ======================= */

  function dos(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + dos(d.getMonth() + 1) + '-' + dos(d.getDate()); }
  function hoy() { return iso(new Date()); }
  function deIso(s) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || '')); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  function diasEntre(a, b) { var x = deIso(a), y = deIso(b); return x && y ? Math.round((y - x) / 864e5) : null; }
  function fecha(s, corta) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || '')); return m ? m[3] + '/' + m[2] + (corta ? '' : '/' + m[1]) : String(s || ''); }
  /** T1005 · Para buscar: «jose» encuentra «José». */
  function sinAcentos(v) { return String(v == null ? '' : v).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim(); }
  function num(v) { return typeof v === 'number' ? v : String(v == null ? '' : v).trim() === '' ? NaN : Number(String(v).replace(',', '.')); }
  function si(v) { return v === true || v === 'true'; }
  function orden(a, b) { return a < b ? -1 : a > b ? 1 : 0; }
  function indice(filas, k) { var o = {}; (filas || []).forEach(function (f) { o[String(f[k || 'ID'])] = f; }); return o; }
  function suma(l, k) { return (l || []).reduce(function (s, x) { var n = num(k ? x[k] : x); return s + (isNaN(n) ? 0 : n); }, 0); }
  function red(n) { return Math.round(n * 100) / 100; }

  /** 1234.5 → «1.234,50 €»; sinCent: «1.235 €»; signo: «+60,00 €» si es positivo. */
  function euros(n, op) {
    op = op || {};
    n = num(n);
    if (isNaN(n)) return '';
    var a = Math.abs(n);
    var s = op.sinCent ? String(Math.round(a)) : a.toFixed(2), neg = n < 0 && /[1-9]/.test(s);
    var p = s.split('.'), ent = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return (neg ? '−' : op.signo && n > 0 && /[1-9]/.test(s) ? '+' : '') + ent + (p[1] ? ',' + p[1] : '') + (op.sinEuro ? '' : ' €');
  }
  /** Lo que se paga o se resta, con su «−» delante; a cero, «0,00 €» sin signo (T0852: nada de «−0,00 €»). */
  function gasto(n, op) { n = num(n); return isNaN(n) ? '' : euros(-Math.abs(n), op); }
  /** «hoy», «ayer», «hace 23 días»; pasados dos meses, la fecha («desde el 10/05/2025»). */
  function hace(desde, h) {
    var n = diasEntre(desde, h || hoy());
    return n == null ? '' : n <= 0 ? 'hoy' : n === 1 ? 'ayer' : n <= 60 ? 'hace ' + n + ' días' : 'el ' + fecha(desde);
  }
  /** «1 partido», «6 partidos» (T1172). */
  function partidos(n) { n = num(n) || 0; return n + (n === 1 ? ' partido' : ' partidos'); }
  /** «del 10/05» este año; «del 10/05/2025», otro. */
  function delDia(d, h) { return String(d || '').slice(0, 4) === String(h || hoy()).slice(0, 4) ? fecha(d, true) : fecha(d); }
  /** Lo que dice el papel (con IVA) → sin IVA, y al revés. */
  function sinIva(total, iva) { var t = num(total), r = num(String(iva || '0').replace('%', '')) / 100; return isNaN(t) ? NaN : red(t / (1 + (r || 0))); }
  function conIva(base, iva) { var b = num(base), r = num(String(iva || '0').replace('%', '')) / 100; return isNaN(b) ? NaN : red(b * (1 + (r || 0))); }
  function pct(a, b) { a = num(a); b = num(b); return b > 0 && !isNaN(a) ? Math.round(a / b * 100) : null; }

  function temporadas(filas) { return (filas || []).slice().sort(function (a, b) { return orden(String(b.FECHA_INICIO), String(a.FECHA_INICIO)); }); }
  function temporadaDe(filas, h) {
    var l = temporadas(filas), d = h || hoy();
    return l.filter(function (t) { return t.FECHA_INICIO <= d && d <= t.FECHA_FIN; })[0] || l[0] || null;
  }

  /**
   * Las cifras del Resumen de una temporada y una competición ('' = todas), de economia_competiciones: { resultado,
   * presupuesto, ingresos, gastos, pctIng, pctGas, avance, jugados, partidos, equipos, frase }.
   */
  function cifras(filas, temp, comp, falta) {
    var f = (filas || []).filter(function (x) { return x.ID_TEMPORADA === temp && (comp ? x.ID_COMPETICION === comp : si(x.TODAS)); })[0];
    if (!f) return null;
    var d = num(f.DESVIACION_ESPERADA), av = num(f.AVANCE);
    var frase = falta || isNaN(d) || !num(f.PRESUPUESTO) ? '' : Math.abs(d) < 1 ? 'Vais justo en lo esperado para este punto de la temporada.'
      : 'Vais ' + euros(Math.abs(d), { sinCent: true }) + (d > 0 ? ' mejor' : ' peor') + ' de lo esperado para este punto de la temporada.';
    return { resultado: num(f.RESULTADO), presupuesto: num(f.PRESUPUESTO), ingresos: num(f.INGRESOS), gastos: num(f.GASTOS),
      pctIng: falta ? null : pct(f.INGRESOS, f.PRESUPUESTO_INGRESOS), pctGas: falta ? null : pct(f.GASTOS, f.PRESUPUESTO_GASTOS), completo: !falta, avance: isNaN(av) ? null : Math.round(av * 100),
      jugados: num(f.JUGADOS) || 0, partidos: num(f.PARTIDOS) || 0, equipos: num(f.EQUIPOS) || 0, desviacion: d, frase: frase };
  }

  /**
   * Las partidas del Resumen (de economia_resultado, sin el reparto ni el pago del IVA): primero los ingresos, después cada
   * grupo de gastos, cada una con sus categorías: [{ nombre, tipo, previsto, real, pct, queda, pasa, cats: [...] }].
   * real y previsto, en positivo. queda: lo que falta por cobrar o lo que queda por gastar. pasa: un gasto por encima de lo previsto.
   */
  function partidas(filas, temp, comp) {
    var g = {};
    (filas || []).filter(function (x) { return x.ID_TEMPORADA === temp && (!comp || x.ID_COMPETICION === comp) && !si(x.ES_REPARTO) && !si(x.ES_PAGO_IVA); })
      .forEach(function (x) {
        var nombre = x.TIPO === 'Ingreso' ? 'Ingresos' : String(x.GRUPO || x.CATEGORIA);
        var k = x.TIPO + '|' + nombre;
        var p = g[k] = g[k] || { nombre: nombre, tipo: x.TIPO, previsto: 0, real: 0, cats: {} };
        var c = p.cats[x.ID_CATEGORIA] = p.cats[x.ID_CATEGORIA] || { id: x.ID_CATEGORIA, nombre: x.CATEGORIA, tipo: x.TIPO, previsto: 0, real: 0 };
        var pr = Math.abs(num(x.PREVISTO) || 0), re = Math.abs(num(x.HASTA_HOY) || 0);
        p.previsto += pr; p.real += re; c.previsto += pr; c.real += re;
      });
    var acabar = function (p) {
      p.previsto = red(p.previsto); p.real = red(p.real);
      p.pct = pct(p.real, p.previsto); p.queda = red(p.previsto - p.real); p.pasa = p.tipo === 'Gasto' && p.previsto > 0 && p.real > p.previsto + 0.5;
      return p;
    };
    return Object.keys(g).map(function (k) {
      var p = acabar(g[k]);
      p.cats = Object.keys(p.cats).map(function (c) { return acabar(p.cats[c]); }).sort(function (a, b) { return b.real - a.real; });
      return p;
    }).sort(function (a, b) { return (a.tipo === 'Ingreso' ? 0 : 1) - (b.tipo === 'Ingreso' ? 0 : 1) || b.previsto - a.previsto || b.real - a.real; });
  }

  /**
   * T1192 · El Resumen en listas, de partidas(): los ingresos, los gastos con presupuesto y los que no lo tienen, con sus sumas.
   * falta: no hay presupuesto de ingresos o algún gasto va sin él; entonces nada se compara con lo previsto (sería con algo a medias).
   */
  function repartoPartidas(ps) {
    var ing = ps.filter(function (p) { return p.tipo === 'Ingreso' && (p.real || p.previsto); })[0] || null;
    var gas = ps.filter(function (p) { return p.tipo === 'Gasto' && (p.real || p.previsto); });
    var con = gas.filter(function (p) { return p.previsto > 0; }), sin = gas.filter(function (p) { return !(p.previsto > 0); }).sort(function (a, b) { return b.real - a.real; });
    var s = function (l, k) { return red(l.reduce(function (t, p) { return t + p[k]; }, 0)); };
    return { ingresos: ing, con: con, sin: sin, gastado: s(con, 'real'), previsto: s(con, 'previsto'), sinPrevisto: s(sin, 'real'), falta: !(ing && ing.previsto > 0) || sin.length > 0 };
  }

  /**
   * T1115 · Una categoría como se dice: «INSCRIPCION - P.S» → «Señal de la inscripción», «CAMPOS - SCS» → «Campos, SCS». Solo
   * cambia cómo se lee: en la base y en el Excel sigue igual. Las que ya van en minúsculas, tal cual.
   */
  var CATEGORIAS = { 'INSCRIPCION - P.S': 'Señal de la inscripción', 'INSCRIPCION - IMPORTE': 'Inscripción', 'ING: OTROS': 'Otros ingresos', 'ARBITS': 'Arbitraje', 'POR DEFINIR': 'Falta la categoría' };
  var PALABRAS = { inscripcion: 'inscripción', inscripciones: 'inscripciones', gestion: 'gestión', gestoria: 'gestoría', autonomo: 'autónomo', video: 'vídeo', compensacion: 'compensación', iva: 'IVA', doria: 'Doria',
    navidad: 'Navidad', konvencion: 'Konvención', konamifest: 'Konamifest', konamigas: 'Konamigas' };
  function categoria(nombre) {
    var n = String(nombre || '').trim(), k = n.toUpperCase();
    if (CATEGORIAS[k]) return CATEGORIAS[k];
    if (!n || n !== k || !/[A-ZÑÇ]{3}/.test(n)) return n;
    var t = n.split(/\s+-\s+/).map(function (x, i, l) {
      return i && l[0] === 'CAMPOS' ? x : x.toLowerCase().replace(/[a-zñç]+/g, function (w) { return PALABRAS[w] || w; }).replace(/\s*\/\s*/g, ' y ');
    }).join(', ');
    return t.charAt(0).toUpperCase() + t.slice(1);
  }
  /** Si un movimiento no tiene una categoría de verdad: ninguna, o la «POR DEFINIR» del Excel. */
  function sinCategoria(nombre) { var n = String(nombre || '').trim().toUpperCase(); return !n || n === 'POR DEFINIR'; }
  /** Si una categoría es de pagos al staff (como economia.pago_de, por su nombre). */
  function esDeStaff(nombre) { return /^(arbits|arbitraje|gestion)$/.test(sinAcentos(nombre)); }

  /**
   * T1115 · Quién y de qué, para entender un movimiento sin abrirlo: { quien, de, falta }. d: { cue(id) → { nombre, staff, banco },
   * ctr(id), equipo(id de inscripción), staff(id), cat(id): los nombres }. Lo que no tiene contraparte propia (en producción,
   * «Externo» o «Equipos») se dice por su concepto. falta: no tiene categoría.
   */
  function quien(m, d) {
    if (m.TIPO === 'Interno') {
      var c = function (id) { var x = d.cue(id); return !x ? '' : x.staff ? 'la caja de ' + x.staff : x.banco ? 'el banco' : /^caja/i.test(x.nombre) ? 'la ' + x.nombre.charAt(0).toLowerCase() + x.nombre.slice(1) : x.nombre; };
      var de = c(m.ID_CUENTA), a = c(m.ID_CUENTA_DESTINO);
      return { quien: de && a ? ('De ' + de + ' a ' + a).replace(/\b(de|a) el /gi, function (x, y) { return y + 'l '; }) : m.CONCEPTO || 'Entre cuentas', de: 'Entre cuentas', falta: false };
    }
    var ct = d.ctr(m.ID_CONTRAPARTE), con = String(m.CONCEPTO || '').trim(), categ = d.cat(m.ID_CATEGORIA), falta = sinCategoria(categ);
    var eq = /^inscripci/i.test(String(m.REF_TIPO || '')) ? d.equipo(m.REF_ID) : '';
    var st = String(m.REF_TIPO || '').toUpperCase() === 'STAFF' ? d.staff(m.REF_ID) : '';
    var q = eq || st || (/^(externo|equipos)$/i.test(ct) ? '' : ct) || con;
    var resto = con.toLowerCase().slice(-(q.length + 3)) === ' · ' + q.toLowerCase() ? con.slice(0, -(q.length + 3)) : '';
    var que = resto || (eq || q === con ? '' : con) || categoria(categ);
    return { quien: q || categoria(categ), de: falta ? 'Falta la categoría' : que, falta: falta };
  }

  /* ---------- T1214 · los trimestres de la gestoría ---------- */

  var TRIMS = ['1.er', '2.º', '3.er', '4.º'];
  /** «2026-10-01» → «4.º trimestre de 2026»; corto: «4.º trimestre». */
  function trimestre(inicio, corto) { var d = deIso(inicio); return d ? TRIMS[Math.floor(d.getMonth() / 3)] + ' trimestre' + (corto ? '' : ' de ' + d.getFullYear()) : ''; }
  /** El primer día del trimestre de una fecha; menos: cuántos trimestres antes. */
  function inicioTrim(h, menos) { var d = deIso(h); return iso(new Date(d.getFullYear(), Math.floor(d.getMonth() / 3) * 3 - 3 * (menos || 0), 1)); }
  function diaMes(s) { var d = deIso(s); return d ? d.getDate() + ' de ' + MESES[d.getMonth()] : ''; }
  function tiene(v) { return v !== '' && v != null; }
  function con303(x) { return tiene(x.RESULTADO_303) || tiene(x.A_INGRESAR_303); }
  /** Lo que sale de un trimestre: «A pagar a Hacienda», «A compensar en el siguiente» o nada. */
  function loQueSale(n) { n = num(n) || 0; return n > 0 ? 'A pagar a Hacienda' : n < 0 ? 'A compensar en el siguiente' : 'Ni a pagar ni a compensar'; }
  function faltanTxt(n) { return n === 1 ? 'Falta 1 factura' : 'Faltan ' + n + ' facturas'; }
  /**
   * Lo que pide la gestoría: el último trimestre acabado, si no se le ha mandado ni tiene su 303, y los mandados que esperan el
   * suyo: [{ x (su fila de economia_iva), que: 'mandar' | '303' }].
   */
  function tocaGestoria(iva, h) {
    var ahora = inicioTrim(h || hoy()), ult = inicioTrim(h || hoy(), 1);
    return (iva || []).filter(function (x) { return String(x.INICIO).slice(0, 10) < ahora && !con303(x) && (x.MANDADO || String(x.INICIO).slice(0, 10) === ult); })
      .sort(function (a, b) { return orden(String(b.INICIO), String(a.INICIO)); }).map(function (x) { return { x: x, que: x.MANDADO ? '303' : 'mandar' }; });
  }
  /** El trimestre que se enseña al abrir: lo que toca; si no toca nada, el último acabado; si no hay, el más nuevo. */
  function trimestreDeAhora(iva, h) {
    var toca = tocaGestoria(iva, h)[0], ahora = inicioTrim(h || hoy());
    var l = (iva || []).slice().sort(function (a, b) { return orden(String(b.INICIO), String(a.INICIO)); });
    return toca ? toca.x : l.filter(function (x) { return String(x.INICIO).slice(0, 10) < ahora; })[0] || l[0] || null;
  }
  /**
   * Los gastos de un trimestre, de lo que da economia_gestoria: { faltan, van (con factura), no (su IVA no se recupera), devueltos
   * ([{ id, quien, concepto, total }], uno por gasto) }. iva: lo que queda de su IVA con lo devuelto en ese trimestre.
   */
  function gastosGestoria(d) {
    var ms = (d && d.movimientos) || [], no = (d && d.no_recuperan) || [], dev = {}, todos = indice(ms.concat(no), 'id');
    ms.concat(no).filter(function (m) { return m.tipo === 'Devolución'; }).forEach(function (m) {
      var g = todos[m.devuelve], x = dev[m.devuelve] = dev[m.devuelve] || { id: m.devuelve, quien: m.quien, concepto: g ? g.concepto : m.concepto, total: 0, iva: 0 };
      x.total = red(x.total - num(m.total)); x.iva = red(x.iva - num(m.iva));
    });
    var g = function (l, f) { return l.filter(function (m) { return m.tipo === 'Gasto' && f(m); }).map(function (m) { return Object.assign({}, m, { iva: red(num(m.iva) - (dev[m.id] ? dev[m.id].iva : 0)), enParte: num(m.devuelto) > 0 }); })
      .sort(function (a, b) { return b.iva - a.iva || orden(String(a.fecha), String(b.fecha)); }); };
    return { faltan: g(ms, function (m) { return m.falta; }), van: g(ms, function (m) { return m.descuenta; }), no: g(no, function () { return true; }), devueltos: Object.keys(dev).map(function (k) { return dev[k]; }) };
  }
  /** Lo que os han devuelto de un gasto: { l (sus devoluciones), total, queda }. */
  function devuelto(m, movs) {
    var l = (movs || []).filter(function (x) { return x.ID_DEVUELVE === m.ID && !x.BORRADO; }).sort(function (a, b) { return orden(String(a.FECHA), String(b.FECHA)); });
    var t = red(l.reduce(function (s, x) { return s + conIva(x.BASE, x.TIPO_IVA); }, 0));
    return { l: l, total: t, queda: red(conIva(m.BASE, m.TIPO_IVA) - t) };
  }
  /** Si «Me lo han devuelto» vale para un movimiento: una compra de la que queda algo (no lo de un equipo, una sanción ni Hacienda). */
  function seDevuelve(m, categ, fac) {
    return m.TIPO === 'Gasto' && !m.BORRADO && !m.PARTE && m.REF_TIPO !== 'Sanción' && !/\biva\b/i.test(categ || '') && !(fac && fac.TIPO === 'Emitida');
  }
  /** Los gastos de los que puede ser algo que entra en el banco: lo que queda llega a ese importe y son de antes; los que cuadran, primero. */
  function gastosDevolucion(movs, importe, dia, vale) {
    return (movs || []).filter(function (m) { return m.TIPO === 'Gasto' && String(m.FECHA).slice(0, 10) <= String(dia).slice(0, 10) && (!vale || vale(m)); })
      .map(function (m) { return { m: m, queda: devuelto(m, movs).queda }; }).filter(function (x) { return x.queda >= importe - 0.005; })
      .sort(function (a, b) { return (Math.abs(a.queda - importe) < 0.005 ? 0 : 1) - (Math.abs(b.queda - importe) < 0.005 ? 0 : 1) || orden(String(b.m.FECHA), String(a.m.FECHA)); }).slice(0, 60);
  }

  /**
   * T1115 · Lo pendiente, por lo que pide: { dinero, decidir (de más a menos importe), prisa: { proveedores, facturas, iva, otras,
   * papeles, cajas }, recoger, cobrar, pagar, total }. d: { saldos, pend (economia_pendiente), staff (staff_resumen), ext (las
   * líneas del banco sin apuntar), sinCat (economia_sin_categoria), iva (economia_iva), temp (la temporada de ahora) }. Cada cosa: { id, k, t, d, i, … }.
   * total: lo que cuenta en la pestaña, solo dinero y decisiones. Las facturas que faltan de otras temporadas no se piden (otras).
   */
  function pendientes(d, h) {
    h = h || hoy();
    var din = [], dec = [], prisa = { proveedores: [], facturas: 0, iva: 0, otras: 0, papeles: [], cajas: [] }, tp = d.temp || {}, pend = d.pend || [], sinPdf = {};
    var de = function (q) { return pend.filter(function (p) { return p.QUE === q; }); };
    var deAhora = function (p) { return p.ID_TEMPORADA ? !tp.ID || p.ID_TEMPORADA === tp.ID : !tp.FECHA_INICIO || !p.FECHA || String(p.FECHA) >= String(tp.FECHA_INICIO); };
    (d.saldos || []).filter(function (s) { return s.ID_STAFF && num(s.SALDO) > 0; }).forEach(function (s) {
      var fuera = !si(s.STAFF_ACTIVO), n = diasEntre(s.DESDE, h), quienEs = s.APODO || s.NOMBRE;
      if (num(s.SALDO) < CAJA_POCO) { prisa.cajas.push(s); return; }
      if (fuera) din.push({ id: 'caja:' + s.ID, k: 'recoger', t: 'Recoger la caja de ' + quienEs, d: 'Ya no está en el staff' + (s.STAFF_BAJA ? ' desde el ' + fecha(s.STAFF_BAJA) : ''), i: num(s.SALDO), caja: s, fuera: true });
      else if (n >= PIDE_DIAS) din.push({ id: 'caja:' + s.ID, k: 'recoger', t: 'Pasar al banco la caja de ' + quienEs, d: 'La tiene desde ' + hace(s.DESDE, h), i: num(s.SALDO), caja: s });
    });
    de('Sin PDF').forEach(function (p) { sinPdf[p.ID_FACTURA] = p; });
    de('Por pagar').forEach(function (p) {
      var sin = !!sinPdf[p.ID_FACTURA]; delete sinPdf[p.ID_FACTURA];
      din.push({ id: 'pagar:' + p.ID_FACTURA, k: 'pagar', t: 'Pagar a ' + p.NOMBRE, d: 'Factura del ' + delDia(p.FECHA, h) + (sin ? ', sin su PDF' : ''), i: num(p.TOTAL), p: p, sinPdf: sin });
    });
    de('Por cobrar').forEach(function (p) {
      var n = diasEntre(p.FECHA, h);
      din.push({ id: 'cobrar:' + p.ID_FACTURA, k: 'cobrar', t: 'Cobrar a ' + p.NOMBRE, d: 'Factura del ' + delDia(p.FECHA, h) + (n > 1 && n <= 60 ? ', hace ' + n + ' días' : ''), i: num(p.TOTAL), p: p });
    });
    var st = (d.staff || []).filter(function (x) { return num(x.DEBE) > 0; });
    if (st.length) din.push({ id: 'staff', k: 'pagar', t: 'Pagar al staff', d: st.length === 1 ? 'A ' + st[0].APODO : st.length + ' personas', i: red(suma(st, 'DEBE')), arbitraje: red(suma(st, 'DEBE_ARBITRAJE')), gestion: red(suma(st, 'DEBE_GESTION')) });
    // T1214 · El trimestre para la gestoría: mandarlo y, después, apuntar su 303.
    tocaGestoria(d.iva, h).forEach(function (g) {
      var x = g.x, ini = String(x.INICIO).slice(0, 10), n = num(x.FALTAN) || 0, q = trimestre(ini, true);
      din.push({ id: 'gestoria:' + ini, k: 'gestoria', inicio: ini, i: Math.abs(num(x.FINAL) || 0), sale: num(x.FINAL) < 0 ? 'a compensar' : 'a pagar',
        t: g.que === 'mandar' ? 'Mandar el ' + q + ' a la gestoría' : 'Apuntar el 303 del ' + q,
        d: g.que === 'mandar' ? (String(x.PLAZO).slice(0, 10) < h ? 'El plazo acabó el ' : 'Hasta el ') + diaMes(x.PLAZO) + '. ' + (n ? faltanTxt(n) : 'No falta ninguna factura') : 'Mandado ' + hace(x.MANDADO, h) + '. Cuando llegue, para ver si cuadra' });
    });

    var prov = {};
    de('Sin factura').forEach(function (p) {
      if (!deAhora(p)) { prisa.otras++; return; }
      var generico = !p.CONTRAPARTE || /^(externo|equipos)$/i.test(p.CONTRAPARTE), nombre = generico ? p.NOMBRE : p.CONTRAPARTE;
      if (num(p.IVA) > IVA_IMPORTA) {
        dec.push({ id: 'factura:' + p.ID_MOVIMIENTO, t: 'Pedir la factura a ' + nombre, d: 'Sin ella se pierden ' + euros(p.IVA) + ' de IVA', i: num(p.TOTAL), nombre: nombre, cargos: [p], iva: num(p.IVA) });
        return;
      }
      var k = String(p.PROVEEDOR || p.ID_CONTRAPARTE || p.NOMBRE), x = prov[k] = prov[k] || { id: 'prov:' + k, nombre: nombre, cargos: [], i: 0, iva: 0 };
      x.cargos.push(p); x.i = red(x.i + num(p.TOTAL)); x.iva = red(x.iva + (num(p.IVA) || 0));
    });
    prisa.proveedores = Object.keys(prov).map(function (k) {
      var x = prov[k], ms = {};
      x.cargos.sort(function (a, b) { return orden(String(b.FECHA), String(a.FECHA)); }).forEach(function (c) { ms[String(c.FECHA).slice(0, 7)] = 1; });
      x.t = x.nombre;
      x.d = x.cargos.length === 1 ? '1 cargo, el ' + delDia(x.cargos[0].FECHA, h) : x.cargos.length + ' cargos' + (Object.keys(ms).length === x.cargos.length ? ', uno al mes' : '');
      prisa.facturas += x.cargos.length; prisa.iva = red(prisa.iva + x.iva);
      return x;
    }).sort(function (a, b) { return b.i - a.i || orden(a.t, b.t); });
    Object.keys(sinPdf).forEach(function (k) {
      var p = sinPdf[k], x = { id: 'papel:' + p.ID_FACTURA, t: 'Poner el PDF de la factura de ' + p.NOMBRE, d: (p.NUMERO ? p.NUMERO + ', del ' : 'Del ') + delDia(p.FECHA, h), i: num(p.TOTAL), p: p };
      if (!deAhora(p)) return;
      if (num(p.IVA) > IVA_IMPORTA) dec.push(x); else prisa.papeles.push(x);
    });

    de('Por emitir').forEach(function (p) { dec.push({ id: 'emitir:' + p.REF_ID, t: 'Hacer la factura de ' + p.NOMBRE, d: 'La pidió y ya ha pagado', i: num(p.TOTAL), p: p }); });
    var ext = d.ext || [];
    if (ext.length === 1) dec.push({ id: 'banco:' + ext[0].ID, t: 'Decir de qué es un ' + (num(ext[0].IMPORTE) > 0 ? 'ingreso' : 'cargo') + ' del banco', d: 'Del ' + delDia(ext[0].FECHA, h), i: Math.abs(num(ext[0].IMPORTE)), ext: ext[0] });
    else if (ext.length) dec.push({ id: 'banco', t: 'Decir de qué son ' + ext.length + ' movimientos del banco', d: 'Traídos con el extracto', i: red(suma(ext.map(function (x) { return Math.abs(num(x.IMPORTE)); }))), varios: true });
    var sc = d.sinCat || [];
    if (sc.length) {
      var ns = sc.map(function (m) { return m.CONCEPTO; }), que = sc.every(function (m) { return m.TIPO === 'Gasto'; }) ? 'gasto' : sc.every(function (m) { return m.TIPO === 'Ingreso'; }) ? 'ingreso' : 'movimiento';
      dec.push({ id: 'categorias', t: 'Poner categoría a ' + (sc.length === 1 ? 'un ' + que : sc.length + ' ' + que + 's'), d: ns.length > 2 ? ns[0] + ', ' + ns[1] + ' y ' + (ns.length - 2) + ' más' : ns.join(' y '), i: red(suma(sc, 'TOTAL')), cats: sc });
    }
    de('Pago sin dueño').forEach(function (p) { dec.push({ id: 'dueno:' + p.ID_MOVIMIENTO, t: 'Decir de quién es un pago al staff', d: p.DETALLE || p.NOMBRE, i: num(p.TOTAL), p: p }); });

    var may = function (a, b) { return b.i - a.i || orden(a.t, b.t); }, sumaK = function (k) { return red(suma(din.filter(function (x) { return x.k === k; }), 'i')); };
    return { dinero: din.sort(may), decidir: dec.sort(may), prisa: prisa, recoger: sumaK('recoger'), cobrar: sumaK('cobrar'), pagar: sumaK('pagar'), total: din.length + dec.length };
  }

  /**
   * T1115 · Las cajas: { ver (los bancos y lo que tiene dinero, de más a menos), poco (del staff, con menos de 20 €), cero, total }.
   */
  function cajas(saldos) {
    var g = { ver: [], poco: [], cero: [], total: red(suma(saldos, 'SALDO')) };
    (saldos || []).forEach(function (s) {
      var n = red(num(s.SALDO) || 0);
      (n === 0 ? g.cero : s.ID_STAFF && n > 0 && n < CAJA_POCO ? g.poco : g.ver).push(s);
    });
    var may = function (a, b) { return (b.TIPO === 'Banco') - (a.TIPO === 'Banco') || num(b.SALDO) - num(a.SALDO) || orden(String(a.APODO || a.NOMBRE), String(b.APODO || b.NOMBRE)); };
    g.ver.sort(may); g.poco.sort(may); g.cero.sort(may);
    return g;
  }

  /** Lo que mueve un movimiento, con IVA y con su signo: + ingreso, − gasto; un paso entre cuentas, sin signo. */
  function importe(m) { var t = conIva(m.BASE, m.TIPO_IVA); return m.TIPO === 'Ingreso' ? t : m.TIPO === 'Gasto' ? -t : t; }
  /**
   * Los movimientos de la lista, filtrados, de lo último a lo primero y por meses: [{ titulo, entran, salen, filas }]. T1115: entran y
   * salen, sin lo que va entre cuentas ni lo borrado. f.v: 'entra' o 'sale'; f.categoria '-' es sin categoría (f.falta(m));
   * f.texto(m): por qué más se busca (quién, el equipo, la categoría en palabras); f.staff(m): si es un pago al staff, y entonces
   * los de un mismo día y cuenta van en una sola fila: { grupo: id, FECHA, filas, total }.
   */
  function movimientos(filas, f) {
    f = f || {};
    var q = sinAcentos(f.busca);
    var l = (filas || []).filter(function (m) {
      if (!f.borrados && m.BORRADO) return false;
      if (f.cuenta && m.ID_CUENTA !== f.cuenta && m.ID_CUENTA_DESTINO !== f.cuenta) return false;
      if (f.v && (m.TIPO === 'Interno' || (f.v === 'entra') !== (importe(m) > 0))) return false;
      if (f.categoria === '-' ? m.TIPO === 'Interno' || !(f.falta ? f.falta(m) : !m.ID_CATEGORIA) : f.categoria && m.ID_CATEGORIA !== f.categoria) return false;
      if (f.categorias && f.categorias.indexOf(m.ID_CATEGORIA) < 0) return false;
      if (f.competicion && (f.competicion === '-' ? m.ID_COMPETICION : m.ID_COMPETICION !== f.competicion)) return false;
      return !q || sinAcentos([m.CONCEPTO, m.NOTAS, m.ID, f.texto ? f.texto(m) : ''].join(' ')).indexOf(q) >= 0;
    }).sort(function (a, b) { return orden(String(b.FECHA), String(a.FECHA)) || orden(String(b.ID), String(a.ID)); });
    var g = [], ult = '';
    l.forEach(function (m) {
      var d = deIso(m.FECHA), k = d ? MESES[d.getMonth()] + ' de ' + d.getFullYear() : 'Sin fecha';
      if (k !== ult) { g.push({ titulo: k.charAt(0).toUpperCase() + k.slice(1), filas: [], entran: 0, salen: 0 }); ult = k; }
      var x = g[g.length - 1], i = importe(m);
      if (m.TIPO !== 'Interno' && !m.BORRADO) { if (i > 0) x.entran = red(x.entran + i); else x.salen = red(x.salen - i); }
      x.filas.push(m);
    });
    if (f.staff) g.forEach(function (x) { x.filas = juntarStaff(x.filas, f.staff); });
    return g;
  }
  function juntarStaff(filas, esStaff) {
    var d = {}, clave = function (m) { return !m.BORRADO && m.TIPO === 'Gasto' && esStaff(m) ? String(m.FECHA).slice(0, 10) + '|' + m.ID_CUENTA : ''; };
    filas.forEach(function (m) { var k = clave(m); if (k) (d[k] = d[k] || []).push(m); });
    var r = [];
    filas.forEach(function (m) {
      var k = clave(m), l = k && d[k];
      if (!l || l.length < 2) { r.push(m); return; }
      if (l[0] === m) r.push({ grupo: k, FECHA: m.FECHA, ID_CUENTA: m.ID_CUENTA, filas: l, total: red(suma(l.map(importe))) });
    });
    return r;
  }

  /**
   * T1114 · El staff en grupos, cada cosa por su lado: { debe, mas, dia, fuera }. A quien se le debe (lo que más, primero), a quien
   * se le ha pagado de más y quien está al día. Quien ya no está sale solo si queda algo pendiente con él; si no, en «fuera».
   * Alguien a quien se le debe de una cosa y va de más en la otra sale en los dos.
   */
  function staff(filas) {
    var nombre = function (a, b) { return String(a.APODO).localeCompare(String(b.APODO), 'es'); };
    var g = { debe: [], mas: [], dia: [], fuera: [] };
    (filas || []).forEach(function (x) {
      var d = num(x.DEBE) > 0, m = num(x.DE_MAS) > 0;
      if (d) g.debe.push(x);
      if (m) g.mas.push(x);
      if (!d && !m) (si(x.ACTIVO) ? g.dia : g.fuera).push(x);
    });
    g.debe.sort(function (a, b) { return num(b.DEBE) - num(a.DEBE) || nombre(a, b); });
    g.mas.sort(function (a, b) { return num(b.DE_MAS) - num(a.DE_MAS) || nombre(a, b); });
    g.dia.sort(nombre); g.fuera.sort(nombre);
    return g;
  }
  /** El desglose de lo ganado de arbitraje por precio (los niveles), de lo que cuenta en lo que se le debe (T1114): [{ precio, n, total }], del más barato al más caro. */
  function niveles(ganado) {
    var o = {};
    (ganado || []).filter(function (g) { return g.CONCEPTO === 'Árbitro partido' && (g.CUENTA === undefined || si(g.CUENTA)) && !isNaN(num(g.IMPORTE)); }).forEach(function (g) {
      var k = String(num(g.IMPORTE)); (o[k] = o[k] || { precio: num(g.IMPORTE), n: 0, total: 0 }).n++; o[k].total += num(g.IMPORTE);
    });
    return Object.keys(o).map(function (k) { o[k].total = red(o[k].total); return o[k]; }).sort(function (a, b) { return a.precio - b.precio; });
  }

  /** Lo que deja cada liga, por competición: [{ titulo, filas }] en el orden de la base (lo que más deja por equipo, primero). */
  function ligas(filas, temp) {
    var g = {}, ordenC = [];
    (filas || []).filter(function (r) { return r.ID_TEMPORADA === temp; }).sort(function (a, b) { return num(a.ORDEN) - num(b.ORDEN); }).forEach(function (r) {
      if (!g[r.ID_COMPETICION]) { g[r.ID_COMPETICION] = { titulo: r.COMPETICION, filas: [] }; ordenC.push(r.ID_COMPETICION); }
      g[r.ID_COMPETICION].filas.push(r);
    });
    return ordenC.map(function (k) {
      var l = g[k].filas, peor = l.length > 1 ? l[l.length - 1] : null;
      l.forEach(function (r) { r._cuesta = red(num(r.CAMPOS) + num(r.ARBITROS) + num(r.GESTION)); r._peor = r === peor && num(r.RESULTADO_EQUIPO) < num(l[0].RESULTADO_EQUIPO) / 2; });
      return g[k];
    });
  }

  /** T1053 · Una liga que no es de la Liga (la Sénior, la Kopa): en el gráfico, su punto va hueco. */
  function otraLiga(r) { return /senior|kopa|\bkbl\b|\bkdm\b|copa/.test(sinAcentos(r.COMPETICION)); }
  /** T1053 · Lo que deja por equipo un grupo de ligas (de ECONOMIA_RENTABILIDAD): su media, contando equipos. null sin equipos. */
  function mediaEquipo(filas) { var e = suma(filas, 'EQUIPOS'); return e ? suma(filas, 'RESULTADO') / e : null; }
  /**
   * T1053 · Las ligas de cada temporada con dinero, de la más antigua a la más nueva: [{ id, nombre, marcha, media, equipos, filas }],
   * las filas de la que más deja por equipo a la que menos. Sin las ligas sin equipos ni las temporadas que aún no han cobrado nada.
   */
  function rentabilidades(filas, temps) {
    return temporadas(temps).reverse().map(function (t) {
      var l = (filas || []).filter(function (r) { return r.ID_TEMPORADA === t.ID && num(r.EQUIPOS) > 0; })
        .sort(function (a, b) { return num(b.RESULTADO_EQUIPO) - num(a.RESULTADO_EQUIPO) || orden(String(a.LIGA), String(b.LIGA)); });
      return { id: t.ID, nombre: t.NOMBRE, marcha: l.some(function (r) { return !si(r.ACABADA); }), media: mediaEquipo(l), equipos: suma(l, 'EQUIPOS'), ingresos: suma(l, 'INGRESOS'), filas: l };
    }).filter(function (t) { return t.filas.length && t.ingresos > 0; });
  }
  /** T1053 · «25 € más que la media de su temporada»; a menos de 5 €, «Como la media…»; la única liga de su temporada, nada. */
  function frenteMedia(r, filas) {
    var l = (filas || []).filter(function (x) { return x.ID_TEMPORADA === r.ID_TEMPORADA && num(x.EQUIPOS) > 0; }), m = mediaEquipo(l), d = num(r.RESULTADO_EQUIPO) - m;
    if (l.length < 2 || m === null || isNaN(d)) return '';
    return Math.abs(d) < 5 ? 'Como la media de su temporada' : euros(Math.abs(d), { sinCent: true }) + (d > 0 ? ' más' : ' menos') + ' que la media de su temporada';
  }
  /** T1053 · De dónde sale lo que cuesta jugar una liga: el calendario entero o lo pagado ese año. */
  function deDonde(r) {
    var n = num(r.EQUIPOS), p = num(r.PARTIDOS), e = n + (n === 1 ? ' equipo' : ' equipos');
    if (!si(r.ACABADA)) return e + '. Con el calendario entero: ' + num(r.JUGADOS) + ' partidos jugados de ' + p + '.';
    var sin = String(r.SIN_PAGOS || '').split(', ').filter(Boolean), todo = ['campos', 'árbitros', 'gestión'], pagado = todo.filter(function (x) { return sin.indexOf(x) < 0; });
    var une = function (l) { return l.length > 1 ? l.slice(0, -1).join(', ') + ' y ' + l[l.length - 1] : l.join(''); };
    var dice = une(pagado);
    return e + (p ? ' y ' + p + (p === 1 ? ' partido. ' : ' partidos. ') : '. No consta cuántos partidos jugó: cuentan los que tocan a sus equipos. ') +
      (dice ? dice.charAt(0).toUpperCase() + dice.slice(1) + ', lo que se pagó ese año.' : '') +
      (sin.length ? (dice ? ' ' : '') + 'Sin pagos apuntados de ' + une(sin) + ': va lo calculado con sus tarifas.' : '');
  }

  /** Las partidas del Presupuesto de una temporada (todas las competiciones), de economia_presupuesto: [{ id, nombre, origen, previsto, real, queda, pasa, comps }]. */
  function presupuesto(filas, temp) {
    var o = {};
    (filas || []).filter(function (p) { return p.ID_TEMPORADA === temp; }).forEach(function (p) {
      var x = o[p.ID_CATEGORIA] = o[p.ID_CATEGORIA] || { id: p.ID_CATEGORIA, nombre: p.CATEGORIA, tipo: p.TIPO, origen: p.ORIGEN, previsto: 0, real: 0, comps: [] };
      x.previsto += num(p.PREVISTO) || 0; x.real += num(p.REAL) || 0;
      x.comps.push({ id: p.ID_COMPETICION || '', previsto: num(p.PREVISTO) || 0, real: num(p.REAL) || 0, fila: p.ID });
    });
    return Object.keys(o).map(function (k) {
      var x = o[k]; x.previsto = red(x.previsto); x.real = red(x.real); x.queda = red(x.previsto - x.real);
      x.pasa = x.tipo === 'Gasto' && x.real > x.previsto + 0.5;
      return x;
    }).sort(function (a, b) { return (a.tipo === 'Ingreso' ? 0 : 1) - (b.tipo === 'Ingreso' ? 0 : 1) || (a.origen === 'mano') - (b.origen === 'mano') || b.previsto - a.previsto; });
  }
  /** De dónde sale una partida, en palabras. */
  function origen(o) {
    var k = String(o || '').split(':')[0];
    return { equipos: 'Sale solo: los equipos por la inscripción de su competición', campos: 'Sale solo: cada partido al precio de su campo',
      arbitraje: 'Sale solo: lo jugado y lo que falta, a la media', gestion: 'Sale solo: los partidos por lo del gestor' }[k] || 'A mano';
  }
  /** El Histórico: { temporadas: [...ids en orden], filas: [{ nombre, v: { temp: resultado } }], resultado: { temp } } de economia_resultado. */
  function historico(filas, temps) {
    var ts = temporadas(temps).slice().reverse(), o = {}, res = {};
    (filas || []).filter(function (x) { return !si(x.ES_REPARTO) && !si(x.ES_PAGO_IVA); }).forEach(function (x) {
      var n = x.TIPO === 'Ingreso' ? x.CATEGORIA : String(x.GRUPO || x.CATEGORIA), v = num(x.HASTA_HOY) || 0;
      (o[n] = o[n] || { nombre: n, tipo: x.TIPO, v: {} }).v[x.ID_TEMPORADA] = red((o[n].v[x.ID_TEMPORADA] || 0) + v);
      res[x.ID_TEMPORADA] = red((res[x.ID_TEMPORADA] || 0) + v);
    });
    var con = ts.filter(function (t) { return res[t.ID] !== undefined; });
    return { temporadas: con, filas: Object.keys(o).map(function (k) { return o[k]; }).sort(function (a, b) { return (a.tipo === 'Ingreso' ? 0 : 1) - (b.tipo === 'Ingreso' ? 0 : 1) || a.nombre.localeCompare(b.nombre, 'es'); }), resultado: res };
  }

  /**
   * T0306 · Cada temporada del Histórico como la mira un financiero (sin IVA), de economia_resultado y economia_equipos, de la
   * más antigua a la más nueva: [{ id, nombre, cerrada (ya acabó: su dinero vale para comparar), ingresos, jugar (los gastos
   * que cuentan como Jugar), deja (ingresos − jugar), estructura (los demás, sin lo extraordinario), extra (lo extraordinario),
   * resultado (antes de impuestos), impuestos (Impuestos: va debajo), equipos (con la Kopa), liga (sin ella), repiten, nuevos,
   * deAntes (los de Liga de la anterior), anterior (su id), por (lo de cada equipo: { paga, jugar, deja, estructura, extra, resultado } o null),
   * muerto (los equipos que pagan la estructura sin lo extraordinario; null si jugar no deja nada) y muertoExtra (con él) }].
   * Sin el reparto ni el pago del IVA. Un gasto sin CUENTA_COMO cuenta como estructura.
   */
  function cuentaHistorica(filas, equipos, temps, h) {
    var d = h || hoy(), o = {}, eq = indice(equipos, 'ID_TEMPORADA');
    (filas || []).filter(function (x) { return !si(x.ES_REPARTO) && !si(x.ES_PAGO_IVA); }).forEach(function (x) {
      var t = o[x.ID_TEMPORADA] = o[x.ID_TEMPORADA] || { ingresos: 0, jugar: 0, estructura: 0, extra: 0, impuestos: 0 };
      var v = num(x.HASTA_HOY) || 0;
      if (x.TIPO === 'Ingreso') { t.ingresos += v; return; }
      var e = -(num(x.EXTRAORDINARIO) || 0), g = -v - e;
      t.extra += e;
      if (x.CUENTA_COMO === 'Jugar') t.jugar += g; else if (x.CUENTA_COMO === 'Impuestos') t.impuestos += g; else t.estructura += g;
    });
    var ts = temporadas(temps).slice().reverse().filter(function (t) { return o[t.ID] || eq[t.ID]; });
    var por = indice(ts.map(function (t) { return { ID: t.ID, liga: num((eq[t.ID] || {}).LIGA) || 0 }; }));
    return ts.map(function (t) {
      var x = o[t.ID] || { ingresos: 0, jugar: 0, estructura: 0, extra: 0, impuestos: 0 }, q = eq[t.ID] || {};
      var r = { id: t.ID, nombre: t.NOMBRE, cerrada: !!t.FECHA_FIN && String(t.FECHA_FIN) < d, ingresos: red(x.ingresos), jugar: red(x.jugar), estructura: red(x.estructura),
        extra: red(x.extra), impuestos: red(x.impuestos), equipos: num(q.EQUIPOS) || 0, liga: num(q.LIGA) || 0, repiten: num(q.REPITEN) || 0, anterior: q.ID_ANTERIOR || '' };
      r.deja = red(r.ingresos - r.jugar);
      r.resultado = red(r.deja - r.estructura - r.extra);
      r.nuevos = Math.max(0, r.liga - r.repiten);
      r.deAntes = q.ID_ANTERIOR && por[q.ID_ANTERIOR] ? por[q.ID_ANTERIOR].liga : 0;
      var n = r.equipos, dpe = n ? r.deja / n : 0;
      r.por = n ? { paga: Math.round(r.ingresos / n), jugar: Math.round(r.jugar / n), deja: Math.round(dpe), estructura: Math.round(r.estructura / n), extra: Math.round(r.extra / n), resultado: Math.round(r.resultado / n) } : null;
      r.muerto = dpe > 0 ? Math.ceil(r.estructura / dpe - 1e-9) : null;
      r.muertoExtra = dpe > 0 && r.extra ? Math.ceil((r.estructura + r.extra) / dpe - 1e-9) : null;
      return r;
    });
  }
  /** T0306 · La temporada que se ve al entrar en el Histórico: la última cerrada con dinero (o la última que haya). */
  function temporadaHistorica(cuenta) {
    var c = (cuenta || []).filter(function (t) { return t.cerrada && t.ingresos; });
    return c.length ? c[c.length - 1].id : cuenta && cuenta.length ? cuenta[cuenta.length - 1].id : '';
  }
  /** T0306 · Una parte de otra en % redondeado (0 sin la otra). */
  function parte(a, b) { return b ? Math.round(100 * a / b) : 0; }

  /** «VALIDAR: BASE: …» → «…» (lo que dice la base, sin la columna). */
  /** T1006 · Qué es y, entre paréntesis, de qué cuenta («Material (Banco)»), sin encadenar con «·». */
  function conCuenta(que, cuenta) { return que && cuenta ? que + ' (' + cuenta + ')' : que || cuenta || ''; }
  function limpio(e) {
    // T1006: lo técnico no se enseña (UN.fallo, en el núcleo); lo que es para ella, sin su prefijo.
    var s = typeof window !== 'undefined' && window.UN && typeof window.UN.fallo === 'function' ? window.UN.fallo(e) : String((e && e.message) || e || '').replace(/^\w+:\s*/, '');
    var m = /^([A-Z_]+):\s*(.*)$/.exec(s);
    if (m) s = m[2];
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  /**
   * T0298 · Los premios apuntados en Ligas de una temporada (economia_premios): { cat (la categoría de premios), premios,
   * entregados, sinCoste, coste, presupuesto (null sin él), gastado, pasa, comps: { id de competición: { premios, coste, entregados } } }.
   */
  function premiosTemp(filas, temp) {
    var r = { cat: '', premios: 0, entregados: 0, sinCoste: 0, coste: 0, presupuesto: null, gastado: 0, pasa: false, comps: {} };
    (filas || []).filter(function (f) { return f.ID_TEMPORADA === temp; }).forEach(function (f) {
      r.cat = r.cat || String(f.ID_CATEGORIA || '');
      r.premios += num(f.PREMIOS) || 0; r.entregados += num(f.ENTREGADOS) || 0; r.sinCoste += num(f.SIN_COSTE) || 0;
      r.coste += num(f.COSTE) || 0; r.gastado += num(f.GASTADO) || 0;
      if (f.PRESUPUESTO !== '' && f.PRESUPUESTO != null && isFinite(num(f.PRESUPUESTO))) r.presupuesto = (r.presupuesto || 0) + num(f.PRESUPUESTO);
      if (num(f.PREMIOS)) r.comps[f.ID_COMPETICION || ''] = { premios: num(f.PREMIOS), coste: red(num(f.COSTE) || 0), entregados: num(f.ENTREGADOS) || 0 };
    });
    r.coste = red(r.coste); r.gastado = red(r.gastado);
    r.pasa = r.presupuesto !== null && r.coste > r.presupuesto + 0.5;
    return r;
  }
  /**
   * T0982 · El aviso al cambiar el tipo de un movimiento al editarlo: [lo que era, lo que hay que hacer]. catAntes: el nombre
   * de su categoría de antes (la de un ingreso no vale para un gasto, ni al revés).
   */
  function avisoTipo(m, tipo, catAntes) {
    var era = { Ingreso: 'Era un ingreso.', Gasto: 'Era un gasto.', Interno: 'Era un paso entre cuentas.' }[m.TIPO] || '';
    if (tipo === 'Interno') return [era, 'Entre cuentas no lleva categoría ni quién paga: di a qué cuenta va.'];
    var de = tipo === 'Ingreso' ? 'ingreso' : 'gasto';
    return [era, 'Elige una categoría de ' + de + (m.TIPO !== 'Interno' && catAntes ? ': la de antes (' + catAntes + ') era de ' + (m.TIPO === 'Ingreso' ? 'ingreso' : 'gasto') + '.' : '.')];
  }


  /* ---------- T1052 · el extracto del banco ---------- */

  /** Un importe del banco: número, «1.234,56», «-13,80 EUR», «+50,00 €», «−38,99». NaN si no lo es. */
  function importeBanco(v) {
    if (typeof v === 'number') return v;
    var t = String(v == null ? '' : v).replace(/\u2212/g, '-').replace(/[€\s]|EUR/gi, '');
    if (!/\d/.test(t)) return NaN;
    if (/,\d{1,2}$/.test(t)) t = t.replace(/\./g, '').replace(',', '.');
    else if (/\.\d{3}(\.|$)/.test(t) && !/,/.test(t)) t = t.replace(/\./g, '');
    else t = t.replace(/,/g, '');
    var n = Number(t);
    return isFinite(n) ? Math.round(n * 100) / 100 : NaN;
  }
  /** Una fecha del banco en ISO: «05/12/2026», «5-12-26», «2026-12-05» o el número de día de Excel. '' si no lo es. */
  function fechaBanco(v) {
    if (typeof v === 'number' && v > 20000 && v < 80000) return new Date(Date.UTC(1899, 11, 30) + Math.round(v) * 864e5).toISOString().slice(0, 10);
    var t = String(v == null ? '' : v).trim(), m;
    if ((m = /^(\d{4})-(\d{2})-(\d{2})/.exec(t))) return m[1] + '-' + m[2] + '-' + m[3];
    if ((m = /^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2}|\d{4})$/.exec(t))) {
      var a = m[3].length === 2 ? '20' + m[3] : m[3], d = ('0' + m[1]).slice(-2), mm = ('0' + m[2]).slice(-2);
      return Number(mm) >= 1 && Number(mm) <= 12 && Number(d) >= 1 && Number(d) <= 31 ? a + '-' + mm + '-' + d : '';
    }
    if (/^\d{5}(\.\d+)?$/.test(t)) return fechaBanco(Number(t));
    return '';
  }
  /**
   * Las filas de un texto pegado o de un CSV: por tabuladores (lo que se copia de la web del banco), por «;», por dos o más
   * espacios seguidos (lo pegado que perdió los tabuladores: la coma de «50,00» no separa) o, si no, por «,».
   */
  function filasDeTexto(t) {
    var ls = String(t || '').replace(/\r/g, '').split('\n').filter(function (l) { return l.trim(); });
    var hay = function (re) { return ls.some(function (l) { return re.test(l); }); };
    var sep = hay(/\t/) ? '\t' : hay(/;/) ? ';' : hay(/\S {2,}\S/) ? '  ' : ',';
    return ls.map(function (l) {
      if (sep === '\t') return l.split('\t').map(function (c) { return c.trim(); });
      // El TXT de Santander Empresas: el número de documento va pegado al saldo con un solo espacio («121.452,45 EUR 4843550700»).
      if (sep === '  ') return l.trim().replace(/(\d,\d{2} ?(?:EUR|€)) (?=\S)/g, '$1  ').split(/ {2,}/);
      var r = [], c = '', q = false;
      for (var i = 0; i < l.length; i++) {
        var ch = l[i];
        if (ch === '"') { if (q && l[i + 1] === '"') { c += '"'; i++; } else q = !q; }
        else if (ch === sep && !q) { r.push(c.trim()); c = ''; }
        else c += ch;
      }
      r.push(c.trim());
      return r;
    });
  }
  /**
   * Las líneas de un extracto a partir de sus filas (de la hoja de Excel, del CSV o pegadas): { lineas: [{ fecha, concepto,
   * importe, saldo }], error }. Con cabecera, por sus nombres: la primera «Fecha» (mejor «Fecha operación» que «Fecha valor»),
   * «Concepto» (o «Descripción»), «Importe» y «Saldo». Sin cabecera (líneas pegadas): la fecha es la primera columna que lo es,
   * el concepto el texto más largo y el importe y el saldo las dos últimas cifras (o solo el importe si hay una).
   */
  function lineasExtracto(filas) {
    var norm = function (s) { return String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z ]/g, ' ').replace(/\s+/g, ' ').trim(); };
    var col = { fecha: -1, concepto: -1, importe: -1, saldo: -1 }, desde = 0;
    for (var i = 0; i < Math.min(filas.length, 40); i++) {
      var cab = (filas[i] || []).map(norm);
      var fe = cab.indexOf('fecha operacion'); if (fe < 0) fe = cab.findIndex(function (c) { return /^fecha/.test(c) && !/valor/.test(c); }); if (fe < 0) fe = cab.findIndex(function (c) { return /^fecha/.test(c); });
      var co = cab.findIndex(function (c) { return /concepto|descripcion|movimiento/.test(c); });
      var im = cab.findIndex(function (c) { return /^importe/.test(c); });
      if (fe >= 0 && co >= 0 && im >= 0) { col = { fecha: fe, concepto: co, importe: im, saldo: cab.findIndex(function (c) { return /^saldo/.test(c); }) }; desde = i + 1; break; }
    }
    var sinCab = col.fecha < 0, ls = [];
    filas.slice(desde).forEach(function (f) {
      f = f || [];
      var l;
      if (sinCab) {
        var fi = f.findIndex(function (c) { return fechaBanco(c); });
        if (fi < 0) return;
        var cifras = [], txt = '';
        f.forEach(function (c, j) {
          if (j === fi) return;
          var s = String(c == null ? '' : c).trim();
          if (fechaBanco(c) && j < fi + 3 && !txt) return; // la fecha valor, justo después
          if (s && /^[+\-\u2212]?[\d.,\s]+(€|EUR)?$/i.test(s) && !isNaN(importeBanco(s))) cifras.push(importeBanco(s));
          else if (s.length > txt.length) txt = s;
        });
        if (!cifras.length) return;
        l = { fecha: fechaBanco(f[fi]), concepto: txt, importe: cifras.length > 1 ? cifras[cifras.length - 2] : cifras[0], saldo: cifras.length > 1 ? cifras[cifras.length - 1] : null };
      } else {
        l = { fecha: fechaBanco(f[col.fecha]), concepto: String(f[col.concepto] == null ? '' : f[col.concepto]).replace(/\s+/g, ' ').trim(), importe: importeBanco(f[col.importe]),
          saldo: col.saldo >= 0 && String(f[col.saldo] == null ? '' : f[col.saldo]).trim() !== '' ? importeBanco(f[col.saldo]) : null };
        if (!l.fecha && !l.concepto && isNaN(l.importe)) return; // una fila vacía o un total
        if (!l.fecha || isNaN(l.importe)) return;
      }
      if (l.saldo != null && isNaN(l.saldo)) l.saldo = null;
      if (l.concepto && l.importe) ls.push(l);
    });
    if (!ls.length) return { lineas: [], error: sinCab ? 'No encuentro líneas con fecha, concepto e importe. Copia las líneas de la web del banco, o sube el Excel que baja de Santander.'
      : 'El extracto no trae ninguna línea con fecha e importe.' };
    return { lineas: ls, error: '' };
  }
  /** Las filas de la primera hoja de un .xlsx (un ZIP): [[celda, …], …]. inflar(bytes) → Promise de los bytes descomprimidos. */
  function filasXlsx(buf, inflar) {
    var b = new Uint8Array(buf), dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
    if (b[0] === 0xD0 && b[1] === 0xCF) return Promise.reject(new Error('Es un Excel antiguo (.xls): ábrelo y guárdalo como .xlsx, o copia las líneas y pégalas.'));
    if (b[0] !== 0x50 || b[1] !== 0x4B) return Promise.reject(new Error('Este archivo no es un Excel (.xlsx) ni un CSV: baja el extracto en Excel desde Santander.'));
    var fin = -1;
    for (var i = b.length - 22; i >= Math.max(0, b.length - 70000); i--) if (dv.getUint32(i, true) === 0x06054b50) { fin = i; break; }
    if (fin < 0) return Promise.reject(new Error('El Excel está dañado: bájalo otra vez.'));
    var n = dv.getUint16(fin + 10, true), p = dv.getUint32(fin + 16, true), arch = {};
    for (var k = 0; k < n; k++) {
      var met = dv.getUint16(p + 10, true), tam = dv.getUint32(p + 20, true), ln = dv.getUint16(p + 28, true), le = dv.getUint16(p + 30, true), lc = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true);
      var nom = new TextDecoder().decode(b.subarray(p + 46, p + 46 + ln));
      arch[nom] = { met: met, tam: tam, off: off };
      p += 46 + ln + le + lc;
    }
    function leer(nom) {
      var a = arch[nom];
      if (!a) return Promise.resolve('');
      var ini = a.off + 30 + dv.getUint16(a.off + 26, true) + dv.getUint16(a.off + 28, true), datos = b.subarray(ini, ini + a.tam);
      return (a.met === 0 ? Promise.resolve(datos) : inflar(datos)).then(function (x) { return new TextDecoder().decode(x); });
    }
    var hoja = arch['xl/worksheets/sheet1.xml'] ? 'xl/worksheets/sheet1.xml' : Object.keys(arch).filter(function (x) { return /^xl\/worksheets\/[^/]+\.xml$/.test(x); }).sort()[0];
    if (!hoja) return Promise.reject(new Error('El Excel no tiene ninguna hoja.'));
    var xml = function (s) { return s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, function (m, c) { return String.fromCharCode(c); }).replace(/&amp;/g, '&'); };
    return Promise.all([leer('xl/sharedStrings.xml'), leer(hoja)]).then(function (r) {
      var comp = (r[0].match(/<si>[\s\S]*?<\/si>/g) || []).map(function (si) { return xml((si.match(/<t[^>]*>[\s\S]*?<\/t>/g) || []).map(function (t) { return t.replace(/<[^>]+>/g, ''); }).join('')); });
      return (r[1].match(/<row[^>]*>[\s\S]*?<\/row>|<row[^>]*\/>/g) || []).map(function (fila) {
        var celdas = [];
        (fila.match(/<c [^>]*?(\/>|>[\s\S]*?<\/c>)/g) || []).forEach(function (c) {
          var ref = (/ r="([A-Z]+)\d+"/.exec(c) || [])[1], t = (/ t="(\w+)"/.exec(c) || [])[1], v = (/<v>([\s\S]*?)<\/v>/.exec(c) || [])[1];
          var j = ref ? ref.split('').reduce(function (a, ch) { return a * 26 + ch.charCodeAt(0) - 64; }, 0) - 1 : celdas.length;
          var val = t === 's' ? comp[Number(v)] : t === 'inlineStr' ? xml(((/<t[^>]*>([\s\S]*?)<\/t>/.exec(c) || [])[1]) || '') : t === 'str' ? xml(v || '') : v == null ? '' : isNaN(Number(v)) ? xml(v) : Number(v);
          celdas[j] = val;
        });
        for (var x = 0; x < celdas.length; x++) if (celdas[x] === undefined) celdas[x] = '';
        return celdas;
      });
    });
  }
  /**
   * Lo que se apunta de cada línea en el repaso, de su propuesta: { cobro: { ie } }, { movimiento: {…} } o null (más tarde).
   */
  function hacerDePropuesta(p) {
    if (!p || !p.como) return null;
    if (p.como === 'cobro') return { cobro: p.para ? { ie: p.ie, para: p.para } : { ie: p.ie } }; // T1052: «Camisetas …», a las camisetas
    var m = { tipo: p.tipo, concepto: p.concepto, tipo_iva: p.tipo_iva };
    if (p.tipo === 'Interno') m.otra_cuenta = p.otra_cuenta;
    else { m.categoria = p.categoria; m.competicion = p.competicion || 'General'; m.liga = p.liga || undefined; m.contraparte = p.contraparte; }
    return { movimiento: m };
  }

  var CALC = { premiosTemp: premiosTemp, avisoTipo: avisoTipo, euros: euros, gasto: gasto, hace: hace, sinIva: sinIva, conIva: conIva, pct: pct, fecha: fecha, temporadaDe: temporadaDe, cifras: cifras, partidas: partidas, repartoPartidas: repartoPartidas,
    pendientes: pendientes, cajas: cajas, categoria: categoria, quien: quien, importe: importe, movimientos: movimientos, staff: staff, niveles: niveles, ligas: ligas, rentabilidades: rentabilidades, otraLiga: otraLiga, frenteMedia: frenteMedia, deDonde: deDonde, presupuesto: presupuesto,
    origen: origen, historico: historico, cuentaHistorica: cuentaHistorica, temporadaHistorica: temporadaHistorica, parte: parte, limpio: limpio, importeBanco: importeBanco, fechaBanco: fechaBanco, filasDeTexto: filasDeTexto,
    lineasExtracto: lineasExtracto, filasXlsx: filasXlsx, trimestre: trimestre, inicioTrim: inicioTrim, loQueSale: loQueSale, tocaGestoria: tocaGestoria, trimestreDeAhora: trimestreDeAhora,
    gastosGestoria: gastosGestoria, devuelto: devuelto, seDevuelve: seDevuelve, gastosDevolucion: gastosDevolucion, hacerDePropuesta: hacerDePropuesta, TABLAS: TABLAS, CAMBIA: CAMBIA, PESTANAS: PESTANAS, VISTAS: VISTAS };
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
  var ICO_SUBIR = '<svg class="u-icono" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/></svg>';
  var ICO_BANCO = '<svg class="u-icono" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10l9-6 9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 21h18"/></svg>';
  var ICO_FILTRO = '<svg class="u-icono" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6.5h16M7 12h10M10 17.5h4"/></svg>';
  var ICO_IR = '<svg class="u-icono ec5-ir" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
  var ICO_ATRAS = '<svg class="u-icono" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>';
  var QUE_SE_VE = [['', 'Todo'], ['entra', 'Entra'], ['sale', 'Sale']];
  var CLAVE = 'konamigas-economia';
  function nada() {}
  var alCerrar = null;

  window.UN.registrar('ECONOMIA', {
    abrir: function (el, ctx) {
      var T = ctx.tablas;
      var S = { tab: leerLocal('tab') || 'resumen', vista: {}, temp: '', comp: '', sel: '', busca: '', abiertas: {}, f: {}, gest: {}, trim: '', hsel: '', hmodo: 'eur', lt: '' };
      if (ctx.recordar) ctx.recordar(S, ['tab', 'vista', 'temp', 'comp', 'sel', 'busca', 'abiertas', 'f', 'trim', 'hsel', 'hmodo', 'lt']); // T1085
      if (!PESTANAS[S.tab]) S.tab = 'resumen';
      function leerLocal(k) { try { return localStorage.getItem(CLAVE + '_' + k) || ''; } catch (e) { return ''; } }
      function guardarLocal(k, v) { try { localStorage.setItem(CLAVE + '_' + k, v); } catch (e) {} }

      el.classList.add('aj5', 'ec5');
      el.innerHTML = '<div class="aj5-barra"><div class="u-pestanas" role="tablist">' + Object.keys(PESTANAS).map(function (p) {
          return '<button type="button" role="tab" data-tab="' + p + '">' + PESTANAS[p] + (p === 'pendientes' ? ' <span class="ec5-n" id="ec-npend"></span>' : '') + '</button>'; }).join('') + '</div>' +
        '<label class="aj5-temp" id="ec-temp-l"' + (ctx.disenoNuevo ? ' hidden' : '') + '><span class="u-oculto">Temporada</span><select id="ec-temp"></select></label>' +
        '<button type="button" class="u-btn" id="ec-filtros" data-cab-filtrar hidden>' + ICO_FILTRO + '<span id="ec-filtros-t">Filtros</span></button>' +
        '<button type="button" class="u-btn u-btn-accion aj5-fab" data-barra-mas id="ec-mas">' + ICO_MAS + '<span>Apuntar un movimiento</span></button></div><div class="eq5-chips" id="ec-chips"></div>' +
        '<div class="aj5-cuerpo" id="ec-cuerpo">' + window.UN.esqueleto('bloques', [62, 't', 52, 52, 52, 52], 'Buscando las cuentas…') + '</div>' +
        '<div class="u-velo" id="ec-velo"><div class="u-ventana" role="dialog" aria-modal="true" aria-labelledby="ec-vt"><div class="n-ventana" id="ec-vent"></div></div></div>';
      var $ = function (id) { return el.querySelector('#' + id); };
      var cuerpo = $('ec-cuerpo'), velo = $('ec-velo'), vent = $('ec-vent');

      /* ---------- datos ---------- */

      var M = {};
      function preparar() {
        M = { temps: temporadas(T.filas('TEMPORADAS')), comps: T.filas('COMPETICIONES'), cats: T.filas('CATEGORIAS'), cuentas: T.filas('CUENTAS'),
          ctr: T.filas('CONTRAPARTES'), fac: T.filas('FACTURAS'), saldos: T.filas('ECONOMIA_SALDOS'), pend: T.filas('ECONOMIA_PENDIENTE'),
          compet: T.filas('ECONOMIA_COMPETICIONES'), resultado: T.filas('ECONOMIA_RESULTADO'), pres: T.filas('ECONOMIA_PRESUPUESTO'),
          avisos: T.filas('ECONOMIA_PRESUPUESTO_AVISOS'), iva: T.filas('ECONOMIA_IVA'), rent: T.filas('ECONOMIA_RENTABILIDAD'), staff: T.filas('STAFF_RESUMEN'),
          cajaStaff: T.filas('STAFF_CAJA'), movs: T.filas('MOVIMIENTOS'), premios: T.filas('ECONOMIA_PREMIOS'), ext: T.filas('EXTRACTO_BANCO'), equipos: T.filas('ECONOMIA_EQUIPOS'), sinCat: T.filas('ECONOMIA_SIN_CATEGORIA') };
        // T1115 · Las categorías, en palabras en toda la sección (la de verdad, en _real).
        var dicha = function (k) { return function (x) { var y = Object.assign({}, x, { _real: x[k] }); y[k] = categoria(x[k]); return y; }; };
        M.cats = M.cats.map(dicha('NOMBRE')); M.resultado = M.resultado.map(dicha('CATEGORIA')); M.pres = M.pres.map(dicha('CATEGORIA')); M.avisos = M.avisos.map(dicha('CATEGORIA'));
        // T1052 · Las líneas del banco que esperan: traídas sin apuntar (sin movimiento ni cobro).
        M.extPend = M.ext.filter(function (x) { return !x.ID_MOVIMIENTO && !x.ID_COBRO; }).sort(function (a, b) { return String(b.FECHA).localeCompare(String(a.FECHA)); });
        M.ix = { comp: indice(M.comps), cat: indice(M.cats), cue: indice(M.cuentas), ctr: indice(M.ctr), fac: indice(M.fac), liga: indice(T.filas('LIGAS')),
          saldo: indice(M.saldos), staff: indice(T.filas('STAFF')), eq: indice(T.filas('EQUIPOS_INSCRITOS')) };
        M.temp = M.temps.filter(function (t) { return t.ID === S.temp; })[0] || temporadaDe(M.temps, hoy());
        if (M.temp) S.temp = M.temp.ID;
        // Los leídos pueden ser de más temporadas (las de un trimestre de la gestoría, T1214): en la lista, los de la elegida.
        M.mov = M.movs.filter(function (m) { return m.ID_TEMPORADA === S.temp; });
        M.compsTemp = M.comps.filter(function (c) { return M.temp && c.ID_TEMPORADA === M.temp.ID; });
      }
      /** T1115 · Lo pendiente, siempre con la temporada de ahora (no con la que se mira). */
      function loPendiente() { return pendientes({ saldos: M.saldos, pend: M.pend, staff: M.staff, ext: M.extPend, sinCat: M.sinCat, iva: M.iva, temp: temporadaDe(M.temps, hoy()) }, hoy()); }
      function vista() { var vs = VISTAS[S.tab] || ['']; return vs.indexOf(S.vista[S.tab]) >= 0 ? S.vista[S.tab] : vs[0]; }
      /** Los movimientos de la temporada elegida (por partes: no se leen todos los años de golpe). */
      function leerMovimientos() {
        if (!S.temp) return Promise.resolve();
        var p = { MOVIMIENTOS: { clave: 'T:' + S.temp, col: 'ID_TEMPORADA', valores: [S.temp] } };
        return T.leer(['MOVIMIENTOS'], { partes: p });
      }
      /** T1005 · Si no se pueden leer los movimientos, se dice (antes se pintaba igual y la lista salía vacía sin aviso). */
      function sinMovimientos() { pintar(); ctx.aviso('No se han podido leer los movimientos. Comprueba la conexión y vuelve a abrir la pestaña.'); }
      /** Vuelve a leer lo que calcula la base (o esas tablas); lo de la gestoría se pedirá otra vez (T1214). */
      function refrescarCuentas(l) { vez++; return T.refrescar(l || CUENTAS, true); }
      function llamar(fn, args) {
        return ctx.llamar(fn, [args]).then(function (r) {
          var t = CAMBIA[fn] || [];
          if (t.length) vez++;
          return (t.length ? T.refrescar(t, true).catch(nada) : Promise.resolve()).then(function () { return r; });
        });
      }
      function comp(id) { var c = M.ix.comp[id]; return c ? c.NOMBRE_COMERCIAL || c.NOMBRE : id ? id : 'General'; }
      function cat(id) { var c = M.ix.cat[id]; return c ? c.NOMBRE : ''; }
      function deStaff(id) { var s = M.ix.saldo[id]; return s && s.ID_STAFF ? s.APODO || '' : ''; }
      function cue(id) { var c = M.ix.cue[id], st = deStaff(id); return st ? 'Caja de ' + st : c ? c.NOMBRE : ''; }
      function ctr(id) { var c = M.ix.ctr[id]; return c ? c.NOMBRE : ''; }
      var NOMBRES = { ctr: ctr, equipo: function (id) { return (M.ix.eq[id] || {}).NOMBRE_EQUIPO || ''; }, staff: function (id) { return (M.ix.staff[id] || {}).APODO || ''; }, cat: function (id) { return (M.ix.cat[id] || {})._real || ''; },
        cue: function (id) { var c = M.ix.cue[id]; return c ? { nombre: c.NOMBRE, staff: deStaff(id), banco: c.TIPO === 'Banco' && M.cuentas.filter(function (x) { return x.TIPO === 'Banco' && num((M.ix.saldo[x.ID] || {}).SALDO) !== 0; }).length < 2 } : null; } };
      function dicho(m) { return quien(m, NOMBRES); }
      function falta(m) { return m.TIPO !== 'Interno' && sinCategoria(NOMBRES.cat(m.ID_CATEGORIA)); }
      function pagoStaff(m) { return m.REF_TIPO === 'Staff' || (M.ix.ctr[m.ID_CONTRAPARTE] || {}).TIPO === 'Staff'; }

      /* ---------- piezas ---------- */

      function pintar() {
        if (!ctx.abierta()) return;
        preparar();
        [].forEach.call(el.querySelectorAll('[data-tab]'), function (b) { b.setAttribute('aria-selected', b.getAttribute('data-tab') === S.tab ? 'true' : 'false'); });
        var np = $('ec-npend'), npend = loPendiente().total; np.textContent = npend ? String(npend) : '';
        $('ec-temp').innerHTML = opciones(M.temps.map(function (t) { return [t.ID, 'Temporada ' + t.NOMBRE]; }), S.temp);
        // T1103 · En el diseño nuevo, la temporada va dentro de Filtros (como Equipos); si no es la de ahora, cuenta y se ve su nombre.
        var deOtra = !!ctx.disenoNuevo && !!M.temp && M.temp.ID !== (temporadaDe(M.temps, hoy()) || {}).ID;
        // T1115 · En Movimientos, además, sus filtros: cada uno puesto, con su ✕.
        var enMov = enLista(), todas = S.tab === 'ligas' && vista() === 'Todas', chips = (deOtra && S.tab !== 'pendientes' && S.tab !== 'gestoria' && !todas ? [['Temporada ' + M.temp.NOMBRE, 'data-quitar-temp']] : []).concat(enMov ? puestos() : []);
        $('ec-filtros').hidden = !enMov && (!ctx.disenoNuevo || M.temps.length < 2 || S.tab === 'pendientes' || S.tab === 'gestoria' || todas); // lo pendiente es siempre de ahora
        $('ec-filtros-t').textContent = 'Filtros' + (chips.length ? ' (' + chips.length + ')' : '');
        $('ec-chips').innerHTML = chips.map(function (c) { return '<button type="button" class="eq5-chip" ' + c[1] + '>' + texto(c[0]) + ' <span aria-hidden="true">' + window.UN.icono('x') + '</span></button>'; }).join('');
        if (!M.temp) { cuerpo.innerHTML = vacio('Todavía no hay temporadas', 'Créala en Temporada: la Economía va por temporadas.'); return; }
        var h = { resumen: htmlResumen, movimientos: htmlMovimientos, gestoria: htmlGestoria, caja: htmlCaja, pendientes: htmlPendientes, presupuesto: htmlPresupuesto, ligas: htmlLigas }[S.tab]();
        var vs = VISTAS[S.tab];
        cuerpo.innerHTML = (vs ? '<div class="ec5-vistas" role="group" aria-label="Vista">' + vs.map(function (v) {
          return '<button type="button" data-vista="' + texto(v) + '" aria-pressed="' + (v === vista()) + '">' + texto(v === 'Esta temporada' && M.temp.ID !== (temporadaDe(M.temps, hoy()) || {}).ID ? M.temp.NOMBRE : v) + '</button>'; }).join('') + '</div>' : '') + h;
        el.classList.toggle('aj5-con-ficha', !!S.sel && !!cuerpo.querySelector('.aj5-ficha'));
      }
      function enLista() { return S.tab === 'movimientos' && vista() === 'Movimientos' && !S.ext; }
      /** T1115 · Los filtros puestos en Movimientos: [lo que dicen, cómo se quitan]. */
      function puestos() {
        var f = S.f, l = [], q = function (t, k) { l.push([t, 'data-quitar="' + k + '"']); };
        if (f.v) q(f.v === 'entra' ? 'Entra' : 'Sale', 'v');
        if (f.cuenta) q(cue(f.cuenta), 'cuenta');
        if (f.categoria) q(f.categoria === '-' ? 'Sin categoría' : cat(f.categoria), 'categoria');
        if (f.categorias) q(f.staff ? 'Arbitraje y gestión' : f.categorias.map(cat).join(', '), 'categorias');
        if (f.competicion) q(comp(f.competicion === '-' ? '' : f.competicion), 'competicion');
        if (f.borrados) q('Con los borrados', 'borrados');
        return l;
      }
      function catsStaff() { return M.cats.filter(function (c) { return c.TIPO === 'Gasto' && esDeStaff(c._real); }).map(function (c) { return c.ID; }); }
      function vacio(t, d, boton) { return '<div class="aj5-vacio"><b>' + texto(t) + '</b>' + (d ? '<span>' + texto(d) + '</span>' : '') + (boton || '') + '</div>'; }
      function pill(t, c) { return '<span class="aj5-pill" style="--c:var(--estado-' + c + ')">' + texto(t) + '</span>'; }
      function ap(titulo, sub, h) { return '<section class="aj5-ap"><h3>' + texto(titulo) + (sub ? ' <span>' + texto(sub) + '</span>' : '') + '</h3>' + h + '</section>'; }
      function fila(et, v, clase) { return v === '' || v == null ? '' : '<div class="aj5-per' + (clase ? ' ' + clase : '') + '"><span>' + et + '</span><span class="aj5-fin">' + v + '</span></div>'; }
      function marco(listaHtml, fichaHtml) {
        return '<div class="aj5-partida' + (fichaHtml ? ' aj5-con' : '') + '">' + listaHtml + (fichaHtml ? '<aside class="aj5-ficha" aria-label="Ficha"><button type="button" class="u-btn u-btn-texto aj5-volver" data-volver>' +
          ICO_ATRAS + 'Volver a la lista</button>' + fichaHtml + '</aside>' : '') + '</div>';
      }
      function tabla(cab, grupos, filaHtml, vacioHtml, clase) {
        if (!grupos.some(function (g) { return g.filas.length; })) return '<div class="aj5-lista">' + vacioHtml + '</div>';
        var oc = cab.map(function (c, i) { return c.m ? ' ec5-o' + (i + 1) : ''; }).join('');
        return '<div class="aj5-lista"><table class="u-tabla aj5-t ec5-t' + oc + (clase ? ' ' + clase : '') + '"><thead><tr>' + cab.map(function (c) { return '<th' + (c.r ? ' class="num"' : '') + '>' + c.t + '</th>'; }).join('') +
          '</tr></thead><tbody>' + grupos.map(function (g) {
            return (g.titulo ? '<tr class="aj5-grp"><td colspan="' + cab.length + '">' + (g.sub ? '<span class="ec5-mes"><span>' + texto(g.titulo) + '</span><span>' + texto(g.sub) + '</span></span>' : texto(g.titulo)) + '</td></tr>' : '') + g.filas.map(filaHtml).join('');
          }).join('') + '</tbody></table></div>';
      }
      function franja(titulo, items) {
        if (!items.length) return '';
        return '<div class="ec5-piden"><span class="ec5-piden-t">' + texto(titulo) + '</span>' + items.map(function (x) {
          return '<button type="button" class="ec5-p"' + (x.accion ? ' ' + x.accion : '') + '><b>' + texto(x.t) + '</b><small>' + texto(x.d) + '</small></button>';
        }).join('') + '</div>';
      }
      function barra(p, mal) { return '<span class="ec5-barra"><span class="ec5-b"><i class="' + (mal ? 'ec5-mal' : '') + '" style="width:' + Math.min(100, Math.max(0, p || 0)) + '%"></i></span>' + (p == null ? '' : p + ' %') + '</span>'; }

      /* ---------- Resumen ---------- */

      /** T1192 · Una fila que lleva a algún sitio: qué, debajo un detalle, la cifra y la flecha. */
      function filaIr(accion, t, d, cifra) {
        return '<button type="button" class="ec5-pf ec5-pfi"' + accion + '><span><b>' + texto(t) + '</b>' + (d ? '<small>' + texto(d) + '</small>' : '') + '</span><span class="ec5-im">' + (cifra || '') + '</span>' + ICO_IR + '</button>';
      }
      /** T1192 · Una partida: lo que va, su barra y lo que queda (o, sin presupuesto, solo la cifra). Al tocarla, sus categorías; al tocar una, sus movimientos. */
      function filaPartida(x) {
        var k = x.tipo + '|' + x.nombre, ab = !!S.abiertas[k], e = function (n) { return euros(n, { sinCent: true }); };
        var con = x.previsto > 0, ing = x.tipo === 'Ingreso';
        var queda = function (y) { return y.pasa ? '<span class="ec5-neg">Se pasa ' + e(-y.queda) + '</span>' : '<span>' + (y.queda < 0 ? e(-y.queda) + ' más' : (ing ? 'Faltan ' : 'Quedan ') + e(y.queda)) + '</span>'; };
        return '<div class="ec5-part' + (ab ? ' ec5-ab' : '') + '"><button type="button" class="ec5-pp" data-partida="' + texto(k) + '" aria-expanded="' + ab + '">' +
          '<span class="ec5-pp-t"><b>' + texto(x.nombre) + '</b><b class="ec5-im">' + e(x.real) + '</b>' + ICO_IR + '</span>' +
          (con ? '<span class="ec5-b"><i class="' + (x.pasa ? 'ec5-mal' : '') + '" style="width:' + Math.min(100, Math.max(0, x.pct || 0)) + '%"></i></span><small><span>de ' + e(x.previsto) + '</span>' + queda(x) + '</small>'
            : ing ? '<small><span>Sin presupuesto</span></small>' : '') + '</button>' +
          (ab ? '<div class="ec5-pd">' + x.cats.map(function (y) { return filaSub(y, queda); }).join('') + '</div>' : '') + '</div>';
      }
      /** T1215 · Una categoría dentro de su partida: con presupuesto, su propia barra y lo que queda; al tocarla, sus movimientos. */
      function filaSub(y, queda) {
        var e = function (n) { return euros(n, { sinCent: true }); };
        if (!(y.previsto > 0)) return filaIr(' data-cat="' + texto(y.id) + '"', y.nombre, '', e(y.real));
        return '<button type="button" class="ec5-pp ec5-ps" data-cat="' + texto(y.id) + '"><span class="ec5-pp-t"><b>' + texto(y.nombre) + '</b><b class="ec5-im">' + e(y.real) + '</b>' + ICO_IR + '</span>' +
          '<span class="ec5-b"><i class="' + (y.pasa ? 'ec5-mal' : '') + '" style="width:' + Math.min(100, Math.max(0, y.real / y.previsto * 100)) + '%"></i></span><small><span>de ' + e(y.previsto) + '</span>' + queda(y) + '</small></button>';
      }
      function htmlResumen() {
        var e = function (n) { return euros(n, { sinCent: true }); };
        var q = repartoPartidas(partidas(M.resultado, S.temp, S.comp)), c = cifras(M.compet, S.temp, S.comp, q.falta);
        var sel = '<div class="ec5-sel"><label><span class="u-oculto">Competición</span><select id="ec-comp">' + opciones(M.compsTemp.map(function (x) { return [x.ID, x.NOMBRE_COMERCIAL || x.NOMBRE]; }), S.comp, 'Todas las competiciones') + '</select></label></div>';
        // T1115 · De lo pendiente, una línea que lleva allí: se resuelve en Pendientes.
        var np = loPendiente().total;
        var pide = np ? '<div class="ec5-pl"><button type="button" class="ec5-pf ec5-pfi ec5-porhacer" data-ir="pendientes|"><span class="ec5-hn">' + np + '</span><b>' + (np === 1 ? 'cosa' : 'cosas') + ' por resolver</b>' + ICO_IR + '</button></div>' : '';
        if (!c) return pide + sel + vacio('Aún no hay movimientos en ' + M.temp.NOMBRE, 'Apunta el primero con «Apuntar».');
        // T1192 · Lo que compara con el presupuesto (la frase, los % y el resultado previsto) sale solo si está completo.
        var prev = function (p) { return p == null ? '' : '<em>' + p + ' % de lo previsto</em>'; };
        var res = '<div class="ec5-res"><small>Resultado hasta hoy</small><b>' + e(c.resultado) + '</b>' + (c.completo ? '<em>Presupuesto ' + e(c.presupuesto) + '</em>' : '') +
          '<div class="ec5-res2"><div><small>Ingresos</small><b>' + e(c.ingresos) + '</b>' + prev(c.pctIng) + '</div><div><small>Gastos</small><b>' + e(c.gastos) + '</b>' + prev(c.pctGas) + '</div></div>' +
          (c.partidos ? '<p>' + (c.avance == null ? '' : c.avance + ' % de la temporada jugada: ') + c.jugados + ' de ' + c.partidos + ' partidos</p>' : '') +
          (c.frase ? '<p class="ec5-frase' + (c.desviacion < 0 ? ' ec5-peor' : '') + '">' + texto(c.frase) + '</p>' : '') + '</div>';
        var bloque = function (t, sub, cifra, h) { return h ? '<section class="ec5-bl"><h3 class="ec5-blt"><span>' + t + '</span>' + (cifra ? '<span class="ec5-im">' + cifra + '</span>' : '') + '</h3>' + (sub ? '<p class="ec5-bls">' + sub + '</p>' : '') + '<div class="ec5-pl">' + h + '</div></section>' : ''; };
        var lista = function (l) { return l.map(filaPartida).join(''); };
        var partes = q.ingresos || q.con.length || q.sin.length;
        var izq = res + (partes ? (q.ingresos ? '<div class="ec5-pl">' + filaPartida(q.ingresos) + '</div>' : '') + bloque('Gastos con presupuesto', e(q.gastado) + ' de ' + e(q.previsto), '', lista(q.con))
          : vacio('Sin partidas', 'Ni presupuesto ni movimientos con categoría en ' + M.temp.NOMBRE + '.'));
        var porComp = M.compet.filter(function (x) { return x.ID_TEMPORADA === S.temp && !si(x.TODAS) && (num(x.INGRESOS) || num(x.GASTOS) || num(x.EQUIPOS)); })
          .sort(function (a, b) { return (a.ID_COMPETICION ? 0 : 1) - (b.ID_COMPETICION ? 0 : 1); }); // los gastos generales, al final
        // El reparto es de la temporada entera, también mirando una competición.
        var todo = cifras(M.compet, S.temp, ''), ben = todo ? todo.resultado : 0, rep = repartido();
        var der = bloque('Gastos sin presupuesto', '', e(q.sinPrevisto), lista(q.sin)) +
          bloque('Por competición', '', '', porComp.map(function (x) {
            return filaIr(' data-de-comp="' + texto(x.ID_COMPETICION || '-') + '"', x.ID_COMPETICION ? x.COMPETICION : 'Gastos generales', x.ID_COMPETICION ? num(x.EQUIPOS) + (num(x.EQUIPOS) === 1 ? ' equipo' : ' equipos') : '',
              '<span class="' + (num(x.RESULTADO) < 0 ? 'ec5-neg' : '') + '">' + e(x.RESULTADO) + '</span>');
          }).join('')) +
          bloque('Socios', '', '', filaIr(' data-repartir', 'Repartir beneficio', ben > 0 ? 'Repartido ' + e(rep) + ' de ' + e(ben) : 'Aún no hay beneficio' + (rep ? '; repartido ' + e(rep) : ''), ''));
        return pide + sel + '<div class="ec5-cols"><div>' + izq + '</div><div>' + der + '</div></div>';
      }
      function repartido() { return suma(M.resultado.filter(function (x) { return x.ID_TEMPORADA === S.temp && si(x.ES_REPARTO); }).map(function (x) { return Math.abs(num(x.HASTA_HOY) || 0); })); }

      /* ---------- Movimientos y Facturas ---------- */

      function htmlMovimientos() {
        var v = vista();
        if (v === 'Facturas') return htmlFacturas();
        if (S.ext) return htmlExtracto();
        var f = S.f;
        var mandos = '<div class="ec5-filtros ec5-mandos"><label class="aj5-busca" data-cab-buscar><span class="u-oculto">Buscar en Movimientos</span><input type="search" id="ec-busca" placeholder="Equipo, persona o concepto" autocomplete="off" value="' + texto(S.busca) + '"></label>' +
          '<div class="ec5-vistas ec5-ancho" role="group" aria-label="Qué se ve">' + QUE_SE_VE.map(function (o) { return '<button type="button" data-v="' + o[0] + '" aria-pressed="' + (o[0] === (f.v || '')) + '">' + o[1] + '</button>'; }).join('') + '</div>' +
          (f.desde ? '<button type="button" class="u-btn u-btn-texto" data-quitar-desde>' + ICO_ATRAS + 'Volver al Resumen</button>' : '') +
          '<button type="button" class="u-btn ec5-traer ec5-ancho" data-extracto>' + ICO_BANCO + 'Traer el extracto</button></div>';
        var g = movimientos(M.mov, Object.assign({}, f, { busca: S.busca, staff: pagoStaff, falta: falta, texto: function (m) { var d = dicho(m); return [d.quien, d.de, ctr(m.ID_CONTRAPARTE), falta(m) ? '' : cat(m.ID_CATEGORIA)].join(' '); } }));
        g.forEach(function (x) { x.sub = [x.entran ? 'Entran ' + euros(x.entran) : '', x.salen ? (x.entran ? 'salen ' : 'Salen ') + euros(x.salen) : ''].filter(String).join(', '); });
        var ult = '';
        // El día, una vez por día; si se ordena por otra columna, en todas (.ec5-rep, en konamigas.css).
        var dia = function (m) { var d = fecha(m.FECHA, true), rep = d === ult; ult = d; return '<td data-ord-valor="' + texto(String(m.FECHA).slice(0, 10)) + '"><span' + (rep ? ' class="ec5-rep"' : '') + '>' + d + '</span></td>'; };
        var filaMov = function (m, dentro) {
          var b = !!m.BORRADO, d = dicho(m), de = d.falta ? '<span class="ec5-falta">Falta la categoría</span>' : texto(dentro ? cat(m.ID_CATEGORIA) : d.de), interno = m.TIPO === 'Interno';
          return '<tr tabindex="0" data-sel="' + texto(m.ID) + '"' + (dentro ? ' data-ord-con' : '') + (S.sel === m.ID ? ' aria-current="true"' : '') + (b || dentro ? ' class="' + (b ? 'aj5-baja' : 'ec5-dentro') + '"' : '') + '>' +
            (dentro ? '<td></td>' : dia(m)) + '<td><b' + (b ? ' class="ec5-tach"' : '') + '>' + texto(d.quien) + '</b><small class="ec5-movil-b2">' + (b ? texto('Borrado: ' + m.MOTIVO_BORRADO) : de) + '</small></td>' +
            '<td>' + (b ? texto('Borrado: ' + m.MOTIVO_BORRADO) : de) + '</td>' +
            '<td>' + (interno ? '' : texto(comp(m.ID_COMPETICION)) + '<small>' + texto(cue(m.ID_CUENTA)) + '</small>') + '</td>' +
            '<td class="num' + (b ? ' ec5-tach' : m.TIPO === 'Ingreso' ? ' ec5-sube' : '') + '">' + euros(importe(m), { signo: m.TIPO === 'Ingreso' }) + '</td></tr>';
        };
        var hayFiltros = S.busca || puestos().length;
        var l = tabla([{ t: 'Día' }, { t: 'Quién' }, { t: 'De qué', m: 1 }, { t: 'Competición y cuenta', m: 1 }, { t: 'Importe', r: 1 }], g, function (m) {
          if (!m.grupo) return filaMov(m);
          var k = 'staff|' + m.grupo, ab = !!S.abiertas[k] || m.filas.some(function (x) { return x.ID === S.sel; }), ns = m.filas.map(function (x) { return dicho(x).quien; }).filter(function (x, i, t) { return t.indexOf(x) === i; });
          var de = ns.length === 1 ? ns[0] : ns.length + ' personas: ' + (ns.length > 3 ? ns.slice(0, 2).join(', ') + ' y ' + (ns.length - 2) + ' más' : ns.slice(0, -1).join(', ') + ' y ' + ns[ns.length - 1]);
          var cs = m.filas.map(function (x) { return comp(x.ID_COMPETICION); }).filter(function (x, i, t) { return t.indexOf(x) === i; });
          return '<tr tabindex="0" data-abre="' + texto(k) + '" aria-expanded="' + ab + '">' + dia(m) + '<td><b>Pagos al staff</b><small class="ec5-movil-b2">' + texto(de) + '</small></td><td>' + texto(de) + '</td><td>' + texto(cs.length === 1 ? cs[0] : 'Varias') + '<small>' + texto(cue(m.ID_CUENTA)) + '</small></td>' +
            '<td class="num">' + euros(m.total) + '<small>' + (ab ? 'Cerrar' : 'Ver') + '</small></td></tr>' + (ab ? m.filas.map(function (x) { return filaMov(x, true); }).join('') : '');
        }, hayFiltros ? vacio('Nada con esos filtros.', '', '<div class="n-botones"><button type="button" class="u-btn" data-quitar-todo>Quitar los filtros</button></div>') : vacio('Aún no hay movimientos en ' + M.temp.NOMBRE, ''), 'ec5-mov');
        var m = M.mov.filter(function (x) { return x.ID === S.sel; })[0];
        return mandos + htmlHecho() + htmlEsperan() + marco(l, m ? fichaMovimiento(m) : '');
      }
      /** T1215 · El camino del dinero: de quién sale, cuánto y a quién llega. Una cuenta lleva el icono del banco; una persona o un equipo, sus iniciales. */
      function camino(m, d) {
        var cuenta = function (id) { return { t: cue(id), i: ICO_BANCO }; };
        var otro = { t: d.quien, i: texto(String(d.quien).split(/\s+/).filter(function (p) { return /^[A-ZÀ-Ý0-9]/i.test(p); }).slice(0, 2).map(function (p) { return p.charAt(0).toUpperCase(); }).join('')) };
        var de = m.TIPO === 'Ingreso' ? otro : cuenta(m.ID_CUENTA), a = m.TIPO === 'Interno' ? cuenta(m.ID_CUENTA_DESTINO) : m.TIPO === 'Ingreso' ? cuenta(m.ID_CUENTA) : otro;
        var punta = function (et, x) { return '<div class="ec5-cam-p"><i aria-hidden="true">' + x.i + '</i><span><small>' + et + '</small><b>' + texto(x.t) + '</b></span></div>'; };
        var total = conIva(m.BASE, m.TIPO_IVA), con = String(m.TIPO_IVA) !== '0%' && m.TIPO !== 'Interno';
        return '<section class="ec5-cam' + (m.TIPO === 'Ingreso' ? ' ec5-cam-en' : m.TIPO === 'Interno' ? ' ec5-cam-in' : '') + (m.BORRADO ? ' ec5-cam-x' : '') + '" aria-label="De quién a quién">' + punta('Sale de', de) +
          '<div class="ec5-cam-v"><b>' + euros(total) + '</b>' + (m.TIPO === 'Interno' ? '' : '<small>' + (con ? euros(m.BASE) + ' y ' + euros(red(total - num(m.BASE))) + ' de IVA (' + texto(m.TIPO_IVA) + ')' : 'Sin IVA') + '</small>') + '</div>' + punta('Llega a', a) + '</section>';
      }
      function fichaMovimiento(m) {
        var b = !!m.BORRADO, fac = M.ix.fac[m.ID_FACTURA], d = dicho(m), f0 = deIso(m.FECHA);
        var tipo = m.TIPO === 'Interno' ? 'Entre cuentas' : m.TIPO === 'Ingreso' ? 'Entra' : 'Sale', conFac = m.TIPO === 'Gasto' && String(m.TIPO_IVA) !== '0%';
        // T1115 · Si no la pide Pendientes, es que se dijo «No hace falta» (de este cargo o de su proveedor).
        var pide = conFac && !fac && M.pend.some(function (p) { return p.QUE === 'Sin factura' && p.ID_MOVIMIENTO === m.ID; });
        var nr = si(m.IVA_NO_RECUPERABLE), dv = devuelto(m, M.movs), deG = m.ID_DEVUELVE ? M.movs.filter(function (x) { return x.ID === m.ID_DEVUELVE; })[0] : null;
        var papel = fac ? fila(texto(fac.TIPO + ' ' + fac.NUMERO), fac.ARCHIVO_URL ? '<a href="' + texto(fac.ARCHIVO_URL) + '" target="_blank" rel="noopener">Ver el PDF</a>' : 'sin PDF')
          : nr ? '<p class="aj5-nota">Su IVA no se recupera: no se pide.</p>'
          : m.TIPO === 'Ingreso' ? '<p class="aj5-nota">Las facturas de los equipos se emiten en Facturas.</p>'
          : !conFac ? '<p class="aj5-nota">Sin IVA: no hace falta.</p>'
          : b ? '<p class="aj5-nota">Sin factura.</p>'
          : '<div class="n-botones aj5-bots">' + (pide ? '<button type="button" class="u-btn" data-subir-de="' + texto(m.ID) + '">Subir la factura</button><button type="button" class="u-btn u-btn-texto" data-sin-factura="' + texto(m.ID) + '|Este cargo|' + texto(d.quien) + '">No hace falta</button>'
            : '<button type="button" class="u-btn" data-sin-factura="' + texto(m.ID) + '||' + texto(d.quien) + '">Pedir la factura</button>') + '</div>';
        return '<div class="aj5-fcab"><div><span class="aj5-cod">' + texto(tipo + (f0 ? ', ' + f0.getDate() + ' de ' + MESES[f0.getMonth()] + (String(f0.getFullYear()) === hoy().slice(0, 4) ? '' : ' de ' + f0.getFullYear()) : '')) + '</span><h2>' + texto(d.quien) + '</h2>' + (b ? pill('Borrado el ' + fecha(m.BORRADO, true), 'x') : '') + '</div>' +
            (b ? '' : '<button type="button" class="u-btn' + (falta(m) ? ' u-btn-accion' : '') + '" data-editar>' + (falta(m) ? 'Poner la categoría' : 'Editar el movimiento') + '</button>') + '</div>' +
          (b ? '<div class="aj5-toca"><span><b>Borrado: ' + texto(m.MOTIVO_BORRADO) + '</b>No cuenta en nada. Recuperado, vuelve a contar.</span><button type="button" class="u-btn" data-recuperar>Recuperar</button></div>' : '') +
          camino(m, d) +
          ap('Datos', '', '<dl class="aj5-dl">' + [['Qué es', m.CONCEPTO === d.quien ? '' : m.CONCEPTO], [m.TIPO === 'Ingreso' ? 'Paga' : 'Cobra', ctr(m.ID_CONTRAPARTE) === d.quien || /^(externo|equipos)$/i.test(ctr(m.ID_CONTRAPARTE)) ? '' : ctr(m.ID_CONTRAPARTE)], ['Categoría', m.TIPO === 'Interno' ? '' : falta(m) ? 'Falta la categoría' : cat(m.ID_CATEGORIA)], ['Competición', m.TIPO === 'Interno' ? '' : comp(m.ID_COMPETICION)],
            ['Liga', M.ix.liga[m.ID_LIGA] ? M.ix.liga[m.ID_LIGA].NOMBRE : ''], ['Extraordinario', si(m.EXTRAORDINARIO) ? 'Sí: de una vez, aparte en el Histórico' : ''], ['Notas', m.NOTAS]].filter(function (x) { return x[1]; })
            .map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + texto(x[1]) + '</dd></div>'; }).join('') + '</dl>') +
          (m.ID_DEVUELVE ? ap('Devolución', '', fila('Resta de', deG ? '<button type="button" class="u-btn u-btn-texto" data-sel="' + texto(deG.ID) + '">' + texto(deG.CONCEPTO) + '</button>' : texto(m.ID_DEVUELVE)) + '<p class="aj5-nota">No sale como ingreso: baja ese gasto y su IVA.</p>') : '') +
          (conFac && !b ? apSuIva(m, nr, dv) : '') +
          (dv.l.length ? ap('Os han devuelto', '', dv.l.map(function (x) {
            return fila(fecha(x.FECHA) + ', ' + texto(cue(x.ID_CUENTA)), euros(conIva(x.BASE, x.TIPO_IVA)) + ' <button type="button" class="u-btn u-btn-texto" data-borrar-dev="' + texto(x.ID) + '">Borrar la devolución</button>'); }).join('') +
            fila('<b>Queda como gasto</b>', '<b>' + euros(dv.queda) + '</b>')) : '') +
          (m.TIPO === 'Interno' || m.ID_DEVUELVE ? '' : ap('Factura o ticket', fac || !conFac || b || nr ? '' : pide ? 'falta' : 'no hace falta', papel)) +
          (b ? '' : '<div class="n-botones aj5-pie">' + (dv.queda > 0 && seDevuelve(m, NOMBRES.cat(m.ID_CATEGORIA), fac) ? '<button type="button" class="u-btn" data-devuelto>Me lo han devuelto</button>' : '') + '<button type="button" class="u-btn u-btn-texto" data-borrar>Borrar el movimiento…</button></div>');
      }

      /** T1214 · «Este IVA no lo recupero»: se marca en la ficha de cada gasto con IVA. */
      function apSuIva(m, nr, dv) {
        return ap('Su IVA', '', '<label class="aj5-check ec5-nr"><input type="checkbox" data-nr="' + texto(m.ID) + '"' + (nr ? ' checked' : '') + '><span>Este IVA no lo recupero<small>' +
          (nr ? 'Cuenta entero como gasto: ' + euros(dv.queda) + '. No va a la gestoría ni se pide su factura.' : 'Por ejemplo, un ticket sin el NIF de Konamigas.') + '</small></span></label>');
      }

      function htmlFacturas() {
        var tipo = S.f.ftipo || 'Emitida';
        var filtros = '<div class="ec5-filtros">' + ['Emitida', 'Recibida', 'Ticket'].map(function (x) {
          return '<button type="button" class="u-btn' + (x === tipo ? ' ec5-on' : '') + '" data-ftipo="' + x + '">' + { Emitida: 'Emitidas', Recibida: 'Recibidas', Ticket: 'Tickets' }[x] + '</button>'; }).join('') +
          '<button type="button" class="u-btn" data-recibida>' + ICO_MAS + 'Subir una recibida</button></div>';
        var emitir = M.pend.filter(function (p) { return p.QUE === 'Por emitir'; });
        var fr = tipo === 'Emitida' ? franja('Por emitir', emitir.map(function (p) { return { t: p.NOMBRE, d: 'Pidió factura y ha pagado ' + euros(p.TOTAL), accion: 'data-emitir="' + texto(p.REF_ID) + '"' }; })) : '';
        var l0 = M.fac.filter(function (f) { return f.TIPO === tipo; }).sort(function (a, b) { return orden(String(b.FECHA), String(a.FECHA)) || orden(String(b.NUMERO), String(a.NUMERO)); });
        var l = tabla([{ t: 'Número' }, { t: 'A quién' }, { t: 'Fecha', m: 1 }, { t: 'Total', r: 1 }, { t: 'Estado' }], [{ titulo: '', filas: l0 }], function (f) {
          var an = f.ESTADO === 'Anulada';
          var est = an ? pill('Anulada', 'x') : f.ESTADO === 'Pagada' ? pill('Pagada', 'co') : pill(tipo === 'Emitida' ? 'Por cobrar' : 'Por pagar', 'pr');
          return '<tr tabindex="0" data-sel="' + texto(f.ID) + '"' + (S.sel === f.ID ? ' aria-current="true"' : '') + (an ? ' class="aj5-baja"' : '') + '><td><b' + (an ? ' class="ec5-tach"' : '') + '>' + texto(f.NUMERO) + '</b></td>' +
            '<td><b>' + texto(f.FISCAL_NOMBRE || ctr(f.ID_CONTRAPARTE)) + '</b><small>' + texto(f.ID_FACTURA_RECTIFICADA ? 'Rectifica a ' + ((M.ix.fac[f.ID_FACTURA_RECTIFICADA] || {}).NUMERO || '') : f.REF_TIPO || '') + '</small></td>' +
            '<td>' + fecha(f.FECHA, true) + '</td><td class="num' + (an ? ' ec5-tach' : '') + '">' + euros(conIva(f.BASE, f.TIPO_IVA)) + '</td><td>' + est + '</td></tr>';
        }, vacio('No hay ' + { Emitida: 'facturas emitidas', Recibida: 'facturas recibidas', Ticket: 'tickets' }[tipo], ''));
        var f = M.ix.fac[S.sel];
        return filtros + fr + marco(l, f && f.TIPO === tipo ? fichaFactura(f) : '');
      }
      function fichaFactura(f) {
        var total = conIva(f.BASE, f.TIPO_IVA), an = f.ESTADO === 'Anulada';
        var rect = M.fac.filter(function (x) { return x.ID_FACTURA_RECTIFICADA === f.ID && x.ESTADO !== 'Anulada'; });
        return '<div class="aj5-fcab"><div><span class="aj5-cod">' + texto(f.TIPO === 'Emitida' ? (f.ID_FACTURA_RECTIFICADA ? 'Rectificativa' : 'Factura emitida') : f.TIPO === 'Ticket' ? 'Ticket' : 'Factura recibida') + ' ' + texto(f.NUMERO) + '</span>' +
            '<h2>' + texto(f.FISCAL_NOMBRE || ctr(f.ID_CONTRAPARTE) || f.NUMERO) + '</h2>' + (an ? pill('Anulada', 'x') : '') + '</div></div>' +
          (f.TIPO === 'Emitida' ? apFactura(f, an) : ap('Papel', '', f.ARCHIVO_URL ? fila('PDF', '<a href="' + texto(f.ARCHIVO_URL) + '" target="_blank" rel="noopener">Ver el PDF</a>') : '<p class="aj5-nota">Sin PDF todavía.</p>')) +
          (f.FISCAL_NIF || f.FISCAL_DIRECCION ? ap('A nombre de', '', '<dl class="aj5-dl">' + [['NIF', f.FISCAL_NIF], ['Dirección', f.FISCAL_DIRECCION]].filter(function (x) { return x[1]; })
            .map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + texto(x[1]) + '</dd></div>'; }).join('') + '</dl>') : '') +
          ap('Importe', '', fila('Total', euros(total)) + fila('Sin IVA', euros(f.BASE)) + rect.map(function (r) { return fila('Rectificada (' + texto(r.NUMERO) + ')', euros(conIva(r.BASE, r.TIPO_IVA))); }).join('')) +
          (f.NOTAS ? '<p class="aj5-nota">' + texto(f.NOTAS) + '</p>' : '') +
          (f.TIPO === 'Emitida' && !an ? '<div class="n-botones aj5-pie">' + (f.ID_FACTURA_RECTIFICADA ? '' : '<button type="button" class="u-btn" data-devolver>Devolver dinero…</button>') +
            '<button type="button" class="u-btn u-btn-texto" data-anular>Anular la factura…</button></div><p class="aj5-nota">Una emitida no se cambia ni se borra: se anula (el número se queda) o se rectifica.</p>' : '') +
          (f.TIPO !== 'Emitida' && !an ? '<div class="n-botones aj5-pie"><button type="button" class="u-btn" data-pdf>' + (f.ARCHIVO_URL ? 'Cambiar el PDF' : 'Poner el PDF') + '</button></div>' : '');
      }

      /**
       * T0904 · El papel de una emitida: su PDF (lo hace la función del servidor «factura» al emitirla, y otra vez al verlo o
       * mandarlo, para que diga si está pagada o anulada), «Ver el PDF», «Mandar al equipo» y a quién se mandó. Una migrada de
       * la 4.1 se queda con su PDF de Drive.
       */
      function apFactura(f, an) {
        var drive = /^https?:/i.test(String(f.ARCHIVO_URL || ''));
        var mandada = f.MANDADA_A ? 'Mandada a ' + f.MANDADA_A + ' el ' + fecha(String(f.MANDADA_EL || '').slice(0, 10), true) : '';
        return ap('La factura', '', '<div class="ec5-papel"><button type="button" class="ec5-hoja" data-ver-pdf aria-label="Ver el PDF de ' + texto(f.NUMERO) + '"><i></i><i></i><i></i><i></i><i></i></button><div>' +
          '<b>' + texto((drive ? '' : 'Konamigas ') + f.NUMERO + '.pdf') + '</b><small>' + texto(an ? 'Con «ANULADA» encima. Ya no se manda.' : drive ? 'El de la 4.1, en Drive.' : 'Se hace al emitirla.') + '</small>' +
          '<div class="n-botones"><button type="button" class="u-btn" data-ver-pdf>Ver el PDF</button>' + (an || drive ? '' : '<button type="button" class="u-btn" data-mandar>Mandar al equipo</button>') + '</div>' +
          (mandada ? '<p class="ec5-hecho">' + texto(mandada) + '</p>' : an || drive ? '' : '<p class="aj5-nota">Aún no se ha mandado.</p>') + '</div></div>');
      }

      /* ---------- T1214 · Gestoría ---------- */

      function trimDe(inicio) { return M.iva.filter(function (x) { return String(x.INICIO).slice(0, 10) === inicio; })[0]; }
      function trimElegido() { return trimDe(S.trim) || trimestreDeAhora(M.iva, hoy()); }
      /**
       * Lo del trimestre (economia_gestoria), con los movimientos de sus temporadas para abrir la ficha de cada gasto. Se vuelve a
       * pedir cuando cambian las cuentas; mientras llega, se ve lo de antes.
       */
      var vez = 0;
      function gestoria(inicio) {
        var g = S.gest[inicio] = S.gest[inicio] || {};
        if (g.pidiendo || g.vez === vez) return g;
        g.pidiendo = true; g.vez = vez;
        ctx.llamar('economia_gestoria', [{ inicio: inicio }]).then(function (d) {
          var ts = [S.temp].concat((d.movimientos || []).concat(d.no_recuperan || []).map(function (m) { return m.temporada; })).filter(function (t, i, l) { return t && l.indexOf(t) === i; }).sort();
          return T.leer(['MOVIMIENTOS'], { partes: { MOVIMIENTOS: { clave: 'T:' + ts.join(','), col: 'ID_TEMPORADA', valores: ts } } }).then(function () { g.d = d; g.error = ''; });
        }).catch(function (e) { g.error = limpio(e); }).then(function () { g.pidiendo = false; if (S.tab === 'gestoria' && !velo.classList.contains('abierto')) pintar(); });
        return g;
      }
      /** Lo que ha cambiado desde el último envío: con nombres; de un envío de antes de T1214, que no guardó lo que llevaba, cuántas. */
      function cambiosGestoria(d) {
        var u = d.ultimo_envio, c = [];
        if (!u) return [];
        if (Array.isArray(u.cambios)) return u.cambios.map(function (x) { return x.texto; });
        var nuevas = num(d.con_pdf) - num(u.facturas), dif = (d.movimientos || []).length - num(u.movimientos);
        if (nuevas > 0) c.push(nuevas === 1 ? 'Hay 1 factura más' : 'Hay ' + nuevas + ' facturas más');
        if (num(d.faltan) < num(u.faltan)) c.push(num(d.faltan) ? 'Ya solo ' + faltanTxt(num(d.faltan)).toLowerCase() : 'Ya no falta ninguna factura');
        if (!c.length && dif) c.push('Hay ' + Math.abs(dif) + (Math.abs(dif) === 1 ? ' movimiento ' : ' movimientos ') + (dif > 0 ? 'más' : 'menos'));
        return c;
      }
      function htmlGestoria() {
        var x = trimElegido();
        if (!x) return vacio('Aún no hay nada para la gestoría', 'Sale solo de los movimientos de cada trimestre.');
        var inicio = String(x.INICIO).slice(0, 10), g = gestoria(inicio), d = g.d, h = hoy(), fin = num(x.FINAL) || 0, sin = num(x.IVA_SIN_FACTURA) || 0, n = num(x.FALTAN) || 0, acabado = inicio < inicioTrim(h);
        var l0 = M.iva.slice().sort(function (a, b) { return orden(String(b.INICIO), String(a.INICIO)); });
        var sel = '<div class="ec5-sel ec5-trim"><label><span class="u-oculto">Trimestre</span><select id="ec-trim">' + opciones(l0.map(function (y) { var i = String(y.INICIO).slice(0, 10); return [i, trimestre(i)]; }), inicio) + '</select></label>' +
          '<span class="aj5-suave">' + (!acabado ? 'Aún no ha acabado' : (String(x.PLAZO).slice(0, 10) < h ? 'El plazo acabó el ' : 'Hasta el ') + diaMes(x.PLAZO)) + '</span></div>';
        var comp = num(x.COMPENSAR) || 0, u = d && d.ultimo_envio, cambios = d ? cambiosGestoria(d) : [];
        var dato = function (t, v) { return '<div><dt>' + t + '</dt><dd>' + v + '</dd></div>'; };
        var mandado = u ? '<p class="ec5-mand"><b>Mandado ' + texto(hace(u.fecha)) + '</b> a ' + texto(u.para) + (u.quien ? ', por ' + texto(u.quien) : '') + (tiene(u.final) ? ', con ' + euros(Math.abs(u.final)) + (num(u.final) < 0 ? ' a compensar' : ' a pagar') : '') +
            (u.al_buzon ? ' (al buzón de pruebas: aquí no salen correos)' : '') + '.</p>' +
            (cambios.length ? '<div class="ec5-cambios"><b class="ec5-falta">Ha cambiado desde entonces</b><ul>' + cambios.slice(0, 8).map(function (c) { return '<li>' + texto(c) + '</li>'; }).join('') + '</ul>' + (cambios.length > 8 ? '<p>Y ' + (cambios.length - 8) + ' más.</p>' : '') + '</div>'
              : '<p>Lo que se mandó no cambia solo, aunque hoy cambies un gasto de entonces.</p>') : '';
        var mandar = '<button type="button" class="u-btn' + (d && d.para && acabado && (!u || cambios.length) ? ' u-btn-accion' : '') + '" data-gestoria' + (d && d.para ? '' : ' disabled') + '>' + (u ? 'Mandar otra vez' : 'Mandar a la gestoría') + '</button>';
        var cifra = '<section class="ec5-ges" aria-label="Lo que sale"><small>' + loQueSale(fin) + '</small><b class="ec5-ges-n">' + euros(Math.abs(fin)) + '</b>' +
          (n ? '<p>Con ' + (n === 1 ? 'la factura que falta' : 'las ' + n + ' facturas que faltan') + ', ' + (fin - sin < 0 ? 'serían <b>' + euros(red(sin - fin)) + '</b> a compensar' : 'serían <b>' + euros(red(fin - sin)) + '</b>' + (fin < 0 ? ' a pagar' : '')) + '</p>' : '<p class="ec5-sube">No falta ninguna factura</p>') +
          '<dl class="aj5-dl">' + dato('IVA cobrado', euros(x.IVA_COBRADO)) + dato('IVA de gastos con factura', euros(-num(x.IVA_PAGADO))) +
          (comp ? dato('A compensar ' + (x.COMPENSAR_DEL ? 'del ' + trimestre(x.COMPENSAR_DEL, true) : 'de antes') + (x.COMPENSAR_DE === 'cuenta' ? '<small>Según nuestras cuentas: su 303 no está apuntado</small>' : ''), euros(-comp)) : '') + '</dl>' +
          mandado + (d && !d.para ? '<p>Para mandárselo, pon el correo de la gestoría en Ajustes › Contrapartes (la de tipo Gestoría).</p>' : '') +
          '<div class="n-botones">' + mandar + '<button type="button" class="u-btn" data-zip>Bajar el Excel y el ZIP</button></div></section>';
        var m = M.movs.filter(function (y) { return y.ID === S.sel; })[0];
        return marco('<div>' + sel + cifra + (d ? gastosTrim(d, x) : '<p class="aj5-nota">' + texto(g.error || 'Mirando sus gastos…') + '</p>') + el303(x) + '</div>', m ? fichaMovimiento(m) : '');
      }
      /** De quién es un gasto; «Externo» no dice nada: su concepto. */
      function quienGasto(m) { return m.quien && m.quien !== 'Externo' ? m.quien : m.concepto; }
      /** Los gastos con IVA del trimestre: los que faltan, a la vista; el resto, plegado. Al tocar uno, su ficha. */
      function gastosTrim(d, x) {
        var g = gastosGestoria(d);
        var fila1 = function (m, im) {
          var q = quienGasto(m), de = [q === m.concepto ? '' : m.concepto, m.fecha ? 'del ' + fecha(m.fecha, true) : '', m.enParte ? 'devuelto en parte' : ''].filter(Boolean).join(', ');
          return '<button type="button" class="ec5-pf" data-sel="' + texto(m.id) + '"' + (S.sel === m.id ? ' aria-current="true"' : '') + '><span><b>' + texto(q) + '</b><small>' + texto(de.charAt(0).toUpperCase() + de.slice(1)) + '</small></span>' +
            '<span class="ec5-im">' + (im || euros(m.iva) + '<small>de IVA</small>') + '</span></button>';
        };
        var pleg = function (k, t, dt, l) {
          var ab = !!S.abiertas[k];
          return l.length ? '<button type="button" class="ec5-pf" data-abre="' + k + '" aria-expanded="' + ab + '"><span><b>' + t + '</b><small>' + dt + '</small></span><span class="ec5-im">' + (ab ? 'Cerrar' : 'Ver') + '</span></button>' + (ab ? '<div class="ec5-pd">' + l.join('') + '</div>' : '') : '';
        };
        var resto = pleg('ges-van', g.van.length + ' con factura', euros(x.IVA_PAGADO) + ' de IVA que se descuenta', g.van.map(function (m) { return fila1(m); })) +
          pleg('ges-no', g.no.length === 1 ? '1 no va a la gestoría' : g.no.length + ' no van a la gestoría', 'Su IVA no se recupera: cuenta como gasto', g.no.map(function (m) { return fila1(m); })) +
          pleg('ges-dev', g.devueltos.length + ' con devolución', 'Os han devuelto ' + euros(suma(g.devueltos, 'total')), g.devueltos.map(function (m) { return fila1({ id: m.id, quien: m.quien, concepto: m.concepto.replace(/^Devolución de /, '') }, euros(m.total)); }));
        return (g.faltan.length ? '<section><h3 class="ec5-bt">' + faltanTxt(g.faltan.length) + ', ' + euros(x.IVA_SIN_FACTURA) + ' de IVA sin descontar</h3><div class="ec5-pl">' + g.faltan.map(function (m) { return fila1(m); }).join('') + '</div></section>' : '') +
          (resto ? '<section><h3 class="ec5-bt">' + (g.faltan.length ? 'El resto de gastos' : 'Los gastos') + '</h3><div class="ec5-pl">' + resto + '</div></section>' : '');
      }
      /** El 303: apuntarlo y ver si cuadra con nuestras cuentas y con lo pagado a Hacienda. */
      function el303(x) {
        var h = con303(x), ab = !!S.abiertas['ges-303'], mal = num(x.DIFERENCIA_303) && Math.abs(num(x.DIFERENCIA_303)) > 1, pago = x.ESTADO === 'Pago no cuadra';
        if (!h) {
          return '<div class="ec5-pl"><div class="ec5-pf"><span><b>El 303 de la gestoría</b><small>Cuando os lo manden, para ver si cuadra</small></span><button type="button" class="u-btn" data-303>Apuntar el 303</button></div>' +
            (num(x.PAGADO_BANCO) ? fila('Pagado a Hacienda el trimestre siguiente', euros(x.PAGADO_BANCO)) : '') + '</div>';
        }
        var t = mal ? 'No cuadra con el 303' : pago ? 'El pago no cuadra con el 303' : 'Cuadra con el 303';
        var s = mal ? 'Hay ' + euros(Math.abs(num(x.DIFERENCIA_303))) + ' de diferencia' : pago ? 'El 303 dice ' + euros(Math.max(0, num(x.A_INGRESAR_303) || 0)) + ' y del banco salieron ' + euros(x.PAGADO_BANCO) : x.FUENTE || 'Apuntado';
        return '<div class="ec5-pl"><button type="button" class="ec5-pf" data-abre="ges-303" aria-expanded="' + ab + '"><span><b class="' + (mal || pago ? 'ec5-neg' : 'ec5-sube') + '">' + t + '</b><small>' + texto(s) + '</small></span><span class="ec5-im">' + (ab ? 'Cerrar' : 'Ver el 303') + '</span></button>' +
          (ab ? '<div class="ec5-pd ec5-303">' + fila('Base', euros(x.BASE_303)) + fila('Devengado', euros(x.DEVENGADO_303)) + fila('Deducible', euros(x.DEDUCIBLE_303)) + fila('Resultado', euros(x.RESULTADO_303)) + fila('Compensado', euros(x.COMPENSADO_303)) +
            fila('<b>A ingresar</b>', '<b>' + euros(x.A_INGRESAR_303) + '</b>') + fila('Pagado a Hacienda el trimestre siguiente', euros(x.PAGADO_BANCO)) + fila('Ingresos sin IVA', euros(x.INGRESOS_SIN_IVA)) + (x.NOTAS ? '<p class="aj5-nota">' + texto(x.NOTAS) + '</p>' : '') +
            '<div class="n-botones"><button type="button" class="u-btn" data-303>Cambiar el 303</button>' + (x.DOCUMENTOS ? '<a class="u-btn" href="' + texto(x.DOCUMENTOS) + '" target="_blank" rel="noopener">Abrir el documento</a>' : '') + '</div></div>' : '') + '</div>';
      }
      /** La ventana de antes de mandar: a quién, lo que sale, qué va, lo que falta (se manda igual) y qué dirá el correo que ha cambiado. */
      function formGestoria(x) {
        var inicio = String(x.INICIO).slice(0, 10), g = S.gest[inicio], d = g && g.d;
        if (!d || !d.para) return;
        var cuantas = {}, gs = gastosGestoria(d), fin = num(d.iva.final) || 0, cambios = Array.isArray((d.ultimo_envio || {}).cambios) ? cambiosGestoria(d) : [];
        var dato = function (t, v) { return '<div><dt>' + t + '</dt><dd>' + v + '</dd></div>'; }, lista = function (l) { return '<ul>' + l.slice(0, 8).map(function (t) { return '<li>' + texto(t) + '</li>'; }).join('') + '</ul>' + (l.length > 8 ? '<p class="aj5-nota">Y ' + (l.length - 8) + ' más.</p>' : ''); };
        // Los del mismo proveedor y concepto (una cuota al mes), en una línea con su cuenta.
        gs.faltan.forEach(function (m) { var q = quienGasto(m), t = q === m.concepto ? q : q + ', ' + m.concepto; cuantas[t] = (cuantas[t] || 0) + 1; });
        var faltas = Object.keys(cuantas).map(function (t) { return t + (cuantas[t] > 1 ? ' (' + cuantas[t] + ')' : ''); });
        formulario('¿Mandar ' + (d.ultimo_envio ? 'otra vez ' : '') + 'el ' + trimestre(inicio) + '?', '',
          '<p>A <b>' + texto(d.para) + '</b>' + (d.yo ? ', con copia a ti (' + texto(d.yo) + ')' : '') + '.</p>' +
          '<dl class="aj5-dl ec5-dl">' + dato(loQueSale(fin), '<b>' + euros(Math.abs(fin)) + '</b>') + dato('Excel', (d.movimientos || []).length + ' movimientos y el IVA') + dato('ZIP', 'Las facturas en PDF') + '</dl>' +
          (gs.faltan.length ? '<div class="ec5-cambios"><b class="ec5-falta">' + faltanTxt(gs.faltan.length) + '</b>' + lista(faltas) + '<p class="aj5-nota">Va igual: en el Excel salen en amarillo y sin descontar.</p></div>' : '') +
          (cambios.length ? '<div class="ec5-cambios"><b>El correo dice qué ha cambiado</b>' + lista(cambios) + '</div>' : ''),
          'Mandar a la gestoría', function () {
            return llamar('factura', { gestoria: inicio, mandar: {} }).then(function (r) {
              return r && r.buzon ? 'Dejado en el buzón de pruebas: aquí no salen correos' : 'Mandado a ' + (r && r.para || d.para);
            });
          });
      }
      /** «Me lo han devuelto»: entero o en parte; resta de ese gasto y de su IVA. */
      function formDevuelto(m) {
        var dv = devuelto(m, M.movs), q = dicho(m).quien;
        formulario('Me lo han devuelto', q + ': pagasteis ' + euros(conIva(m.BASE, m.TIPO_IVA)) + (dv.total ? ' y ya os han devuelto ' + euros(dv.total) : '') + '.',
          campo('Cuánto os han devuelto', importeIn('f-dev', dv.queda), 'Resta de ese gasto y de su IVA. No sale como ingreso.') +
          campo('Cuándo', inp('f-fecha', hoy(), 'date')) + campo('A qué cuenta ha llegado', sel('f-cuenta', opcCuentas(), m.ID_CUENTA)),
          'Apuntar la devolución', function () {
            var v = num(val('f-dev'));
            if (!(v > 0)) throw new Error('Escribe cuánto os han devuelto.');
            if (v > dv.queda + 0.004) throw new Error('No os pueden devolver más de ' + euros(dv.queda) + '.');
            return llamar('economia_devolver', { gasto: m.ID, importe: v, cuenta: val('f-cuenta'), fecha: val('f-fecha') }).then(function () { return 'Devolución apuntada'; });
          });
      }
      /** Marcar o quitar «Este IVA no lo recupero», con «Deshacer». */
      function noRecupero(id, v) {
        return llamar('economia_iva_no_recupero', { movimiento: id, no_recupera: v }).then(function () {
          ctx.aviso(v ? 'Cuenta entero como gasto: no va a la gestoría' : 'Vuelve a la gestoría', function () { noRecupero(id, !v); }); pintar();
        }, function (e) { ctx.aviso(limpio(e)); pintar(); });
      }
      function borrarDevolucion(id) {
        return llamar('economia_borrar', { movimiento: id, motivo: 'Devolución borrada' }).then(function () {
          ctx.aviso('Devolución borrada', function () { llamar('economia_recuperar', { movimiento: id }).then(pintar, function (e) { ctx.aviso(limpio(e)); }); }); pintar();
        }, function (e) { ctx.aviso(limpio(e)); pintar(); });
      }

      /* ---------- Caja y Staff ---------- */

      function htmlCaja() {
        if (vista() === 'Staff') return htmlStaff();
        var g = cajas(M.saldos);
        var lista = function (filas, vacioHtml) {
          return tabla([{ t: 'Quién tiene el dinero' }, { t: 'Tiene', r: 1 }], [{ titulo: '', filas: filas }], function (s) {
            var fuera = s.ID_STAFF && !si(s.STAFF_ACTIVO), con = num(s.SALDO) > 0 && s.ID_STAFF && s.DESDE, largo = con && diasEntre(s.DESDE, hoy()) >= PIDE_DIAS;
            return '<tr tabindex="0" data-sel="' + texto(s.ID) + '"' + (S.sel === s.ID ? ' aria-current="true"' : '') + '><td><b>' + texto(s.ID_STAFF ? s.APODO || s.NOMBRE : s.NOMBRE) + '</b><small>' +
              (fuera ? 'Ya no está en el staff' + (s.STAFF_BAJA ? ' <span' + (con ? ' class="ec5-falta"' : '') + '>desde el ' + fecha(s.STAFF_BAJA) + '</span>' : '') // T1172: el día de su baja; el de su dinero, en su ficha
                : texto(s.ID_STAFF ? 'Caja del staff' : s.TIPO) + (con ? ', <span' + (largo ? ' class="ec5-falta"' : '') + '>desde ' + texto(hace(s.DESDE)) + '</span>' : '')) + '</small></td><td class="num">' + euros(s.SALDO) + '</td></tr>';
          }, vacioHtml || '');
        };
        var plegado = function (filas, t, sub) {
          return !filas.length ? '' : '<details class="ec5-fuera"' + (filas.some(function (x) { return x.ID === S.sel; }) ? ' open' : '') + '><summary>' + texto(t) + (sub ? ' <small>' + texto(sub) + '</small>' : '') + '</summary>' + lista(filas) + '</details>';
        };
        var n = function (l, uno, varios) { return l.length === 1 ? '1 caja ' + uno : l.length + ' cajas ' + (varios || uno); };
        var ahora = g.cero.filter(function (s) { return s.ID_STAFF && si(s.STAFF_ACTIVO); }).length, antes = g.cero.filter(function (s) { return s.ID_STAFF && !si(s.STAFF_ACTIVO); }).length;
        var l = '<div>' + (M.saldos.length ? '<p class="ec5-tot">En total, <b>' + euros(g.total) + '</b></p>' : '') + lista(g.ver, vacio('Aún no hay cuentas', 'Las cuentas se dan de alta en Ajustes.')) +
          plegado(g.poco, n(g.poco, 'con menos de ' + CAJA_POCO + ' €'), euros(suma(g.poco, 'SALDO')) + ' en total') +
          plegado(g.cero, n(g.cero, 'a cero'), [ahora ? ahora + ' del staff de ahora' : '', antes ? antes + ' de quien ya no está' : ''].filter(String).join(' y ')) + '</div>';
        var s = M.ix.saldo[S.sel];
        return marco(l, s ? fichaCaja(s) : '');
      }
      function fichaCaja(s) {
        var fuera = s.ID_STAFF && !si(s.STAFF_ACTIVO), saldo = num(s.SALDO) || 0;
        var movs = s.ID_STAFF ? M.cajaStaff.filter(function (x) { return x.ID_CUENTA === s.ID; }).sort(function (a, b) { return orden(String(b.FECHA), String(a.FECHA)); })
          : M.mov.filter(function (m) { return !m.BORRADO && (m.ID_CUENTA === s.ID || m.ID_CUENTA_DESTINO === s.ID); }).sort(function (a, b) { return orden(String(b.FECHA), String(a.FECHA)); })
            .map(function (m) { return { FECHA: m.FECHA, CONCEPTO: m.CONCEPTO, IMPORTE: m.TIPO === 'Interno' ? (m.ID_CUENTA === s.ID ? -1 : 1) * conIva(m.BASE, m.TIPO_IVA) : importe(m) }; });
        return '<div class="aj5-fcab"><div><span class="aj5-cod">' + texto(fuera ? 'Ya no está en el staff' : s.ID_STAFF ? 'Caja del staff' : s.TIPO) + '</span><h2>' + texto(s.APODO || s.NOMBRE) + '</h2>' +
            '<span class="aj5-suave">Tiene <b>' + euros(saldo) + '</b>' + (saldo > 0 && s.DESDE ? '; lo más antiguo, del ' + delDia(s.DESDE) : '') + '</span>' + '</div></div>' +
          (fuera && saldo > 0 ? '<div class="aj5-toca"><span><b>Ya no está y tiene ' + euros(saldo) + ' de Konamigas</b>«Lo ha devuelto» lo pasa al banco; «Darlo por perdido» lo apunta como gasto y deja la caja a cero.</span></div>' +
            '<div class="n-botones aj5-bots"><button type="button" class="u-btn u-btn-accion" data-resolver="devuelto" data-caja="' + texto(s.ID) + '">Lo ha devuelto</button><button type="button" class="u-btn" data-resolver="perdido" data-caja="' + texto(s.ID) + '">Darlo por perdido</button></div>'
            : s.ID_STAFF && saldo > 0 ? '<div class="n-botones aj5-bots"><button type="button" class="u-btn u-btn-accion" data-pasar="' + texto(s.ID) + '">Pasar ' + euros(saldo) + ' al banco</button></div>' : '') +
          ap('Lo que ha pasado', s.ID_STAFF ? '' : 'en ' + M.temp.NOMBRE, movs.slice(0, 30).map(function (m) {
            return fila(texto(m.CONCEPTO) + '<small>' + fecha(m.FECHA, true) + '</small>', '<span class="' + (num(m.IMPORTE) > 0 ? 'ec5-sube' : '') + '">' + euros(m.IMPORTE, { signo: true }) + '</span>');
          }).join('') || '<p class="aj5-nota">Sin movimientos.</p>');
      }
      function htmlStaff() {
        var sin = M.pend.filter(function (p) { return p.QUE === 'Pago sin dueño'; });
        var p = sin.map(function (x) { return { t: 'Pago sin dueño de ' + euros(x.TOTAL), d: x.DETALLE || x.NOMBRE, accion: 'data-ir-mov="' + texto(x.ID_MOVIMIENTO) + '"' }; });
        var st = staff(M.staff);
        var dia = '<span class="aj5-suave">al día</span>';
        var cab = [{ t: 'Quién' }, { t: 'Partidos', r: 1, m: 1 }, { t: 'Ganado', r: 1 }, { t: 'Pagado', r: 1, m: 1 }, { t: 'Saldo', r: 1 }];
        var lista = function (grupos, vacioHtml) {
          return tabla(cab, grupos.filter(function (g) { return g[1].length; }).map(function (g) { return { titulo: g[0], filas: g[1].map(function (x) { return { x: x, v: g[2](x) }; }) }; }), function (f) {
            var x = f.x;
            return '<tr tabindex="0" data-sel="' + texto(x.ID_STAFF) + '"' + (S.sel === x.ID_STAFF ? ' aria-current="true"' : '') + '><td><b>' + texto(x.APODO) + '</b><small>' +
              texto([si(x.ACTIVO) ? '' : 'Ya no está', num(x.ARBITRADOS) ? 'Arbitra' : '', num(x.GESTIONADOS) ? 'Gestiona' : ''].filter(String).join(', ')) + (num(x.SIN_TARIFA) ? ', <span class="ec5-falta">' + num(x.SIN_TARIFA) + ' sin tarifa</span>' : '') + '</small></td>' +
              '<td class="num">' + (num(x.ARBITRADOS) + num(x.GESTIONADOS)) + '</td><td class="num">' + euros(num(x.GANADO_ARBITRAJE) + num(x.GANADO_GESTION)) + '</td>' +
              '<td class="num">' + euros(num(x.PAGADO_ARBITRAJE) + num(x.PAGADO_GESTION)) + '</td><td class="num">' + f.v + '</td></tr>';
          }, vacioHtml);
        };
        var alDia = function () { return dia; };
        var l = '<div>' + lista([['Se le debe', st.debe, function (x) { return '<b class="ec5-neg">' + euros(x.DEBE) + '</b>'; }],
          ['Pagado de más', st.mas, function (x) { return '<span class="ec5-mas">' + euros(x.DE_MAS) + '</span>'; }], ['Al día', st.dia, alDia]],
        vacio(st.fuera.length ? 'Nadie del staff tiene nada pendiente' : 'Nadie del staff ha cobrado ni pagado aún', '')) +
          (st.fuera.length ? '<details class="ec5-fuera"' + (st.fuera.some(function (y) { return y.ID_STAFF === S.sel; }) ? ' open' : '') + '><summary>Ya no están y no tienen nada pendiente (' + st.fuera.length + ')</summary>' + lista([['', st.fuera, alDia]], '') + '</details>' : '') + '</div>';
        var x = M.staff.filter(function (y) { return y.ID_STAFF === S.sel; })[0];
        return '<p class="aj5-nota">Lo pagado de arbitraje cubre arbitrajes y lo de gestión, gestiones. Lo que quedó sin pagar de temporadas anteriores va en «De antes».</p>' + franja('Por corregir', p) + marco(l, x ? fichaStaff(x) : '');
      }
      function fichaStaff(x) {
        var g = T.filas('STAFF_GANADO').filter(function (y) { return y.ID_STAFF === x.ID_STAFF; });
        if (!T.tiene || !T.tiene('STAFF_GANADO', { clave: 'S:' + x.ID_STAFF })) cargarGanado(x.ID_STAFF);
        var nv = niveles(g);
        var bloque = function (titulo, ganado, pagado, antes, extra) {
          var falta = red(antes + ganado - pagado);
          return ap(titulo, '', (antes ? fila(antes > 0 ? 'De antes, sin pagar' : 'De antes, pagado de más', euros(antes)) : '') + fila('Ganado', euros(ganado)) + (extra || '') + fila('Pagado', gasto(pagado)) +
            (falta < 0 ? fila('<b>Pagado de más</b>', '<b class="ec5-mas">' + euros(-falta) + '</b>') : fila('<b>Se le debe</b>', '<b>' + euros(falta) + '</b>')));
        };
        return '<div class="aj5-fcab"><div><span class="aj5-cod">Staff</span><h2>' + texto(x.APODO) + '</h2>' + (num(x.DEBE) > 0 ? '<span class="aj5-suave">Se le deben <b>' + euros(x.DEBE) + '</b></span>' : '') + (num(x.DE_MAS) > 0 ? '<span class="aj5-suave">Pagado de más: <b>' + euros(x.DE_MAS) + '</b></span>' : '') + '</div></div>' +
          (num(x.ARBITRADOS) || num(x.GANADO_ARBITRAJE) || num(x.PAGADO_ARBITRAJE) || num(x.ANTES_ARBITRAJE) ? bloque('Arbitraje de ' + partidos(x.ARBITRADOS), num(x.GANADO_ARBITRAJE), num(x.PAGADO_ARBITRAJE), num(x.ANTES_ARBITRAJE) || 0,
            nv.map(function (n) { return fila('&nbsp;&nbsp;' + n.n + ' a ' + euros(n.precio), euros(n.total), 'ec5-suave'); }).join('')) : '') +
          (num(x.GESTIONADOS) || num(x.GANADO_GESTION) || num(x.PAGADO_GESTION) || num(x.ANTES_GESTION) ? bloque('Gestión de ' + partidos(x.GESTIONADOS), num(x.GANADO_GESTION), num(x.PAGADO_GESTION), num(x.ANTES_GESTION) || 0) : '') +
          (num(x.SIN_TARIFA) ? '<div class="aj5-toca"><span><b>' + partidos(x.SIN_TARIFA) + ' sin tarifa</b>' + (num(x.SIN_TARIFA) === 1 ? 'No suma' : 'No suman') + ' hasta que haya tarifa ese día (Ajustes › Dinero).</span></div>' : '') +
          '<div class="n-botones aj5-bots">' + (num(x.DEBE_ARBITRAJE) > 0 ? '<button type="button" class="u-btn u-btn-accion" data-pagar="Arbitraje">Pagar ' + euros(x.DEBE_ARBITRAJE) + ' de arbitraje</button>' : '') +
            (num(x.DEBE_GESTION) > 0 ? '<button type="button" class="u-btn' + (num(x.DEBE_ARBITRAJE) > 0 ? '' : ' u-btn-accion') + '" data-pagar="Gestión">Pagar ' + euros(x.DEBE_GESTION) + ' de gestión</button>' : '') +
            '<button type="button" class="u-btn u-btn-texto" data-pagar="">Otro importe…</button></div>';
      }
      function cargarGanado(st) {
        var p = { STAFF_GANADO: { clave: 'S:' + st, col: 'ID_STAFF', valores: [st] } };
        T.leer(['STAFF_GANADO'], { partes: p }).then(function () { if (S.sel === st) pintar(); }, nada);
      }

      /* ---------- Pendientes ---------- */

      function filaPend(x) {
        if (x.k === 'gestoria') return '<button type="button" class="ec5-pf" data-trim="' + texto(x.inicio) + '"><span><b>' + texto(x.t) + '</b><small>' + texto(x.d) + '</small></span><span class="ec5-im">' + euros(x.i) + '<small>' + x.sale + '</small></span></button>'; // T1214
        return '<button type="button" class="ec5-pf" data-sel="' + texto(x.id) + '"' + (S.sel === x.id ? ' aria-current="true"' : '') + '><span><b>' + texto(x.t) + '</b><small>' + texto(x.d) + '</small></span><span class="ec5-im">' + euros(x.i) + '</span></button>';
      }
      function htmlPendientes() {
        var r = loPendiente(), pr = r.prisa;
        var cif = '<div class="ec5-cif ec5-cif3">' + [['Por recoger', r.recoger, 'de las cajas'], ['Por cobrar', r.cobrar, 'de facturas'], ['Por pagar', r.pagar, 'facturas y staff']].map(function (x) {
          return '<div><small>' + x[0] + '</small><b>' + euros(x[1]) + '</b><em>' + x[2] + '</em></div>'; }).join('') + '</div>';
        var bloque = function (t, h) { return h ? '<section><h3 class="ec5-bt">' + t + '</h3><div class="ec5-pl">' + h + '</div></section>' : ''; };
        // Lo que se abre: qué falta, por qué y, dentro, sus filas.
        var abre = function (k, t, d, dentro) {
          var ab = !!S.abiertas[k];
          return '<button type="button" class="ec5-pf" data-abre="' + k + '" aria-expanded="' + ab + '"><span><b>' + texto(t) + '</b><small>' + texto(d) + '</small></span><span class="ec5-im">' + (ab ? 'Cerrar' : 'Ver') + '</span></button>' + (ab ? '<div class="ec5-pd">' + dentro + '</div>' : '');
        };
        var otras = pr.otras ? 'De otras temporadas: ' + pr.otras + (pr.otras === 1 ? ' cargo que no se pide: sigue' : ' cargos que no se piden: siguen') + ' en Movimientos' : '', np = pr.proveedores.length;
        var prisa = (pr.facturas ? abre('facturas', (pr.facturas === 1 ? 'Falta 1 factura' : 'Faltan ' + pr.facturas + ' facturas') + ' de ' + np + (np === 1 ? ' proveedor' : ' proveedores'), 'De esta temporada, para deducir ' + euros(pr.iva) + ' de IVA',
            pr.proveedores.map(filaPend).join('') + (otras ? '<p class="aj5-nota">' + otras + '</p>' : '')) : '') +
          (pr.papeles.length ? abre('papeles', pr.papeles.length === 1 ? '1 factura sin su PDF' : pr.papeles.length + ' facturas sin su PDF', 'Ya pagadas, para la gestoría', pr.papeles.map(filaPend).join('')) : '') +
          (pr.cajas.length ? '<button type="button" class="ec5-pf" data-ir="caja|Cajas"><span><b>' + (pr.cajas.length === 1 ? '1 caja' : pr.cajas.length + ' cajas') + ' con menos de ' + CAJA_POCO + ' €</b><small>' + euros(suma(pr.cajas, 'SALDO')) + ' en total</small></span><span class="ec5-im">Ver en Caja</span></button>' : '') +
          (otras && !pr.facturas ? '<p class="aj5-nota">' + otras + '</p>' : '');
        var x = r.dinero.concat(r.decidir, pr.proveedores, pr.papeles).filter(function (y) { return y.id === S.sel; })[0];
        return marco('<div>' + cif + bloque('Dinero', r.dinero.map(filaPend).join('')) + bloque('Por decidir', r.decidir.map(filaPend).join('')) +
          (r.total ? '' : vacio('No hay nada por resolver.', 'Lo que pida dinero o una decisión saldrá aquí.')) + bloque('Sin prisa', prisa) + '</div>', x ? fichaPendiente(x) : '');
      }
      /** T1115 · La ficha de algo pendiente: lo justo para decidir y su botón (con otro, si hay otra salida). */
      function fichaPendiente(x) {
        var tipo = x.id.split(':')[0], p = x.p || {}, dl = [], bs = [], nota = '', dentro = '';
        var b = function (t, attr) { bs.push('<button type="button" class="u-btn' + (bs.length ? '' : ' u-btn-accion') + '" ' + attr + '>' + texto(t) + '</button>'); };
        var a = function (k, v) { return k + '="' + texto(v) + '"'; };
        if (tipo === 'caja') {
          dl = [['Quién la tiene', x.caja.APODO || x.caja.NOMBRE], ['Lo más antiguo', fecha(x.caja.DESDE)]];
          if (x.fuera) { b('Lo ha devuelto', 'data-resolver="devuelto" ' + a('data-caja', x.caja.ID)); b('Darlo por perdido', 'data-resolver="perdido" ' + a('data-caja', x.caja.ID)); nota = '«Lo ha devuelto» lo pasa al banco; «Darlo por perdido» lo apunta como gasto y deja la caja a cero.'; }
          else { b('Pasar al banco', a('data-pasar', x.caja.ID)); dl.push(['Va a', cue(banco())]); }
        } else if (tipo === 'pagar') {
          dl = [['Factura', p.NUMERO], ['PDF', x.sinPdf ? 'Falta' : '']];
          b('Apuntar el pago', a('data-pagar-fac', p.ID_FACTURA)); if (x.sinPdf) b('Poner el PDF', a('data-poner-pdf', p.ID_FACTURA)); else b('Ver la factura', a('data-ir-fac', p.ID_FACTURA));
        } else if (tipo === 'cobrar') { dl = [['Factura', p.NUMERO]]; b('Ya ha pagado', a('data-cobrada', p.ID_FACTURA)); nota = '«Ya ha pagado» da la factura por pagada. El cobro, si no está, se apunta en Equipos.'; b('Ver la factura', a('data-ir-fac', p.ID_FACTURA)); }
        else if (tipo === 'staff') { dl = [['Arbitraje', x.arbitraje ? euros(x.arbitraje) : ''], ['Gestión', x.gestion ? euros(x.gestion) : '']]; b('Ver a quién', 'data-ir="caja|Staff"'); }
        else if (tipo === 'factura' || tipo === 'prov') {
          var n = x.cargos.length, c = x.cargos[0];
          dl = n === 1 ? [['Qué es', c.NOMBRE === x.nombre ? '' : c.NOMBRE], ['Pagado el', fecha(c.FECHA)]] : [['Cargos', String(n)]];
          dl.push(['IVA por deducir', euros(x.iva)]);
          b(n === 1 ? 'Subir la factura' : 'Subir las facturas', a('data-subir-de', x.cargos.map(function (y) { return y.ID_MOVIMIENTO; }).join(',')));
          b('No hace falta', a('data-sin-factura', c.ID_MOVIMIENTO + '|' + (n > 1 ? 'Siempre' : 'Este cargo') + '|' + x.nombre));
          if (n > 1) nota = '«No hace falta» vale también para los cargos que vengan de ' + x.nombre + '. Se puede volver atrás.';
        } else if (tipo === 'papel') { dl = [['Factura', p.NUMERO]]; b('Poner el PDF', a('data-poner-pdf', p.ID_FACTURA)); }
        else if (tipo === 'emitir') { dl = [['Pagó el', fecha(p.FECHA)]]; b('Hacer la factura', a('data-emitir', p.REF_ID)); }
        else if (tipo === 'banco') { if (x.varios) b('Ver los movimientos', 'data-ir="movimientos|Movimientos"'); else { dl = [['El banco dice', x.ext.CONCEPTO], ['Cuenta', cue(x.ext.ID_CUENTA)]]; b('Apuntar el movimiento', a('data-ext-linea', x.ext.ID)); } }
        else if (tipo === 'dueno') { dl = [['Qué es', p.NOMBRE], ['Pagado el', fecha(p.FECHA)]]; b('Corregir el movimiento', a('data-ir-mov', p.ID_MOVIMIENTO)); }
        else if (tipo === 'categorias') {
          dentro = '<div class="aj5-form">' + x.cats.map(function (m) {
            var ops = M.cats.filter(function (c) { return c.TIPO === m.TIPO && !sinCategoria(c._real); }).map(function (c) { return [c.ID, c.NOMBRE]; });
            return campo(texto(m.CONCEPTO + ', ' + euros(m.TOTAL)), '<select data-poner-cat="' + texto(m.ID) + '">' + opciones(ops, (S.cats || {})[m.ID] || '', 'Elegir categoría') + '</select>', texto('Del ' + delDia(m.FECHA) + (m.NOTAS ? '. ' + m.NOTAS : '')));
          }).join('') + '</div>';
          b('Guardar las categorías', 'data-guardar-cats');
        }
        dl = dl.filter(function (y) { return y[1]; });
        return '<div class="aj5-fcab"><div><span class="aj5-cod">' + (tipo === 'prov' ? 'Facturas que faltan' : x.k ? 'Dinero' : tipo === 'papel' ? 'Falta el PDF' : 'Por decidir') + '</span><h2>' + texto(x.t) + '</h2><b class="ec5-fi">' + euros(x.i) + '</b><span class="aj5-suave">' + texto(x.d) + '</span></div></div>' +
          (dl.length ? ap('Datos', '', '<dl class="aj5-dl">' + dl.map(function (y) { return '<div><dt>' + y[0] + '</dt><dd>' + texto(y[1]) + '</dd></div>'; }).join('') + '</dl>') : '') + dentro +
          '<div class="n-botones">' + bs.join('') + '</div>' + (nota ? '<p class="aj5-nota">' + texto(nota) + '</p>' : '');
      }

      /* ---------- Presupuesto e Histórico ---------- */

      function htmlPresupuesto() {
        if (vista() === 'Histórico') return htmlHistorico();
        var av = M.avisos.filter(function (a) { return a.ID_TEMPORADA === S.temp; }).sort(function (a, b) { return num(a.NIVEL) - num(b.NIVEL); });
        // T0298 · Los premios apuntados en Ligas: si ya pasan del presupuesto de premios, se avisa aunque aún no se hayan pagado.
        var pr = premiosTemp(M.premios, S.temp), cn = pr.cat && M.ix.cat[pr.cat] ? M.ix.cat[pr.cat].NOMBRE : 'Premios';
        var its = av.map(function (a) { return { t: a.CATEGORIA + (num(a.NIVEL) === 1 ? ': te has pasado' : ''), d: a.AVISO + ' ' + (a.CONSEJO || ''), accion: a.ID_CATEGORIA ? 'data-sel-pres="' + texto(a.ID_CATEGORIA) + '"' : '' }; });
        if (pr.pasa) its.unshift({ t: cn + ': los premios pasan del presupuesto', d: 'Los apuntados en Ligas suman ' + euros(pr.coste, { sinCent: true }) + ' y el presupuesto es de ' + euros(pr.presupuesto, { sinCent: true }) + '. Súbelo o ajusta los premios en Ligas › Premios.', accion: 'data-sel-pres="' + texto(pr.cat) + '"' });
        var fr = franja('Avisos', its);
        var ps = presupuesto(M.pres, S.temp);
        var l = tabla([{ t: 'Partida' }, { t: 'Previsto', r: 1 }, { t: 'De dónde sale', m: 1 }, { t: 'Real', r: 1, m: 1 }, { t: 'Queda', r: 1 }], [{ titulo: '', filas: ps }], function (x) {
          return '<tr tabindex="0" data-sel="' + texto(x.id) + '"' + (S.sel === x.id ? ' aria-current="true"' : '') + (x.pasa ? ' class="ec5-pasa"' : '') + '><td><b>' + texto(x.nombre) + '</b>' +
            (x.id === pr.cat && pr.premios ? '<small' + (pr.pasa ? ' class="ec5-neg"' : '') + '>Apuntados en Ligas: ' + euros(pr.coste, { sinCent: true }) + '</small>' : '') + '</td>' +
            '<td class="num">' + (x.previsto ? euros(x.previsto, { sinCent: true }) : '—') + '</td><td><small>' + texto(origen(x.origen)) + '</small></td>' +
            '<td class="num' + (x.pasa ? ' ec5-neg' : '') + '">' + euros(x.real, { sinCent: true }) + '</td><td class="num' + (x.pasa ? ' ec5-neg' : '') + '">' + euros(x.queda, { sinCent: true }) + '</td></tr>';
        }, vacio('Sin presupuesto en ' + M.temp.NOMBRE, 'Prepáralo con lo de la temporada anterior, o pon cada partida a mano.'));
        var sig = M.temps.filter(function (t) { return t.FECHA_INICIO > M.temp.FECHA_INICIO; }).slice(-1)[0];
        var x = ps.filter(function (y) { return y.id === S.sel; })[0];
        return fr + marco(l, x ? fichaPresupuesto(x) : '') +
          '<div class="n-botones aj5-pie ec5-preparar"><button type="button" class="u-btn" data-preparar="' + texto(S.temp) + '">Preparar el de ' + texto(M.temp.NOMBRE) + ' con lo de la anterior</button>' +
          (sig ? '<button type="button" class="u-btn" data-preparar="' + texto(sig.ID) + '">Preparar el de ' + texto(sig.NOMBRE) + '</button>' : '') + '</div>' +
          '<p class="aj5-nota">«Preparar» pone, por equipos, lo de la temporada anterior en lo que va a mano; no pisa lo que ya está puesto.</p>';
      }
      function fichaPresupuesto(x) {
        var mano = x.origen === 'mano', pr = premiosTemp(M.premios, S.temp);
        var comps = M.compsTemp.map(function (c) { return { id: c.ID, nombre: c.NOMBRE_COMERCIAL || c.NOMBRE }; }).concat([{ id: '', nombre: 'General' }]);
        return '<div class="aj5-fcab"><div><span class="aj5-cod">' + texto(origen(x.origen)) + '</span><h2>' + texto(x.nombre) + '</h2></div></div>' +
          ap('Por competición', 'lo previsto y, debajo, lo real', comps.map(function (c) {
            var y = x.comps.filter(function (z) { return z.id === c.id; })[0] || { previsto: 0, real: 0 };
            if (!mano && !y.previsto && !y.real) return '';
            return '<div class="aj5-per"><span>' + texto(c.nombre) + '</span><span class="aj5-fin">' + euros(y.previsto, { sinCent: true }) + '<small>real ' + euros(y.real, { sinCent: true }) + '</small>' +
              (mano ? ' <button type="button" class="u-btn u-btn-texto" data-poner="' + texto(c.id) + '">Cambiar lo previsto</button>' : '') + '</span></div>';
          }).join('')) +
          (x.id === pr.cat && pr.premios ? ap('Premios apuntados en Ligas', pr.premios + (pr.premios === 1 ? ' premio' : ' premios') + ', ' + pr.entregados + ' entregados',
            M.compsTemp.map(function (c) { var y = pr.comps[c.ID]; return y ? fila(texto(c.NOMBRE_COMERCIAL || c.NOMBRE) + ' <small>' + y.premios + (y.premios === 1 ? ' premio' : ' premios') + '</small>', euros(y.coste, { sinCent: true })) : ''; }).join('') +
            fila('<b>Lo que cuestan</b>', '<b class="' + (pr.pasa ? 'ec5-neg' : '') + '">' + euros(pr.coste, { sinCent: true }) + '</b>') + fila('Ya gastado en ' + texto(x.nombre), euros(pr.gastado, { sinCent: true })) +
            '<p class="aj5-nota">Lo que cuesta cada premio se apunta en Ligas › Premios, sin IVA.' + (pr.sinCoste ? ' ' + pr.sinCoste + (pr.sinCoste === 1 ? ' premio aún no tiene' : ' premios aún no tienen') + ' coste.' : '') + '</p>') : '') +
          (mano ? '' : '<p class="aj5-nota">Sale solo de los equipos y del calendario: se afina con los precios de Ajustes y los partidos de Temporada.</p>');
      }
      /**
       * T0306 · El Histórico (maqueta aprobada el 24/12/2026): cuatro cifras de la temporada elegida, cada temporada repartida en
       * jugar, estructura, extraordinario y resultado antes de impuestos (solo las cerradas), los equipos que repiten y los nuevos,
       * lo de cada equipo con su punto muerto y, debajo, la tabla de categorías con la columna elegida marcada. Al tocar una
       * temporada en un gráfico cambia todo a la vez. Los gráficos, en SVG a un ancho fijo que se estira con la pantalla.
       */
      function htmlHistorico() {
        var cu = cuentaHistorica(M.resultado, M.equipos, M.temps, hoy()), hs = historico(M.resultado, M.temps);
        if (!cu.length) return vacio('Aún no hay temporadas con movimientos', 'Cada temporada sale aquí en cuanto tiene ingresos, gastos o equipos.');
        if (!cu.some(function (t) { return t.id === S.hsel; })) S.hsel = temporadaHistorica(cu);
        var i = cu.map(function (t) { return t.id; }).indexOf(S.hsel), t = cu[i], ant = cu[i - 1];
        // El ancho del SVG, el que tendrá en pantalla (sin el menú ni los márgenes): así la letra de los ejes sale a su tamaño.
        var vw = window.innerWidth || 1024, W = Math.max(320, Math.min(1000, vw - (vw >= 900 ? 300 : 48)));
        var cif = '<div class="ec5-cif ec5-hcif">' +
          '<div><small>Ingresos sin IVA (' + texto(t.nombre) + ')</small><b>' + euros(t.ingresos, { sinCent: true }) + '</b><em>' + (ant && ant.ingresos ? (t.ingresos >= ant.ingresos ? '+' : '−') + Math.abs(parte(t.ingresos - ant.ingresos, ant.ingresos)) + ' % que ' + texto(ant.nombre) : t.cerrada ? '' : 'en curso') + '</em></div>' +
          '<div><small>Deja jugar</small><b>' + parte(t.deja, t.ingresos) + ' %</b><em>' + euros(t.deja, { sinCent: true }) + '</em></div>' +
          '<div><small>Estructura</small><b>' + parte(t.estructura, t.ingresos) + ' %</b><em>' + euros(t.estructura, { sinCent: true }) + (t.extra ? ' + ' + euros(t.extra, { sinCent: true }) + ' extraordinario' : '') + '</em></div>' +
          '<div class="ec5-prota' + (t.resultado < 0 ? ' ec5-peor' : '') + '"><small>Resultado antes de impuestos</small><b>' + euros(t.resultado, { sinCent: true }) + '</b><em>' + (t.ingresos ? parte(t.resultado, t.ingresos) + ' % de los ingresos' : '') + '</em></div></div>' +
          (t.cerrada ? '' : '<p class="aj5-nota">' + texto(t.nombre) + ' sigue en curso: las inscripciones ya se han cobrado y los gastos llegan con los partidos. Su previsión, en Resumen.</p>');
        return cif + graficoCuenta(cu.filter(function (x) { return x.cerrada && x.ingresos; }), W) + graficoEquipos(cu.filter(function (x) { return x.liga; }), W) + porEquipo(t) + tablaHistorico(hs);
      }
      /** Un paso redondo (1, 2 o 5 por una potencia de 10) para unas 4 marcas en el eje: 55.000 → 20.000; 140 → 50. */
      function pasoEje(max) {
        var bruto = Math.max(max, 1) / 4, mag = Math.pow(10, Math.floor(Math.log(bruto) / Math.LN10)), r = bruto / mag;
        return Math.max(1, (r <= 1 ? 1 : r <= 2 ? 2 : r <= 5 ? 5 : 10) * mag);
      }
      function svgEje(W, H, pl, pr, y, marcas, etiqueta) {
        return marcas.map(function (v) { return '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y(v) + '" y2="' + y(v) + '" class="ec5-g-eje"/><text x="' + (pl - 6) + '" y="' + (y(v) + 4) + '" text-anchor="end">' + etiqueta(v) + '</text>'; }).join('');
      }
      function graficoCuenta(ts, W) {
        var cab = '<h3>Jugar deja cada vez más; la estructura crece con la liga</h3><p class="aj5-nota">Cada barra son los ingresos sin IVA de una temporada cerrada: lo que cuesta jugar, la estructura, lo extraordinario y lo que queda antes de impuestos.</p>';
        if (!ts.length) return '<div class="ec5-graf">' + cab + vacio('Aún no hay ninguna temporada cerrada', 'Sale en cuanto acabe la primera.') + '</div>';
        var pct = S.hmodo === 'pct', movil = W < 520, H = movil ? 200 : 230, pl = 40, pr = 6, pt = 16, pb = 22, iw = W - pl - pr, ih = H - pt - pb, n = ts.length, bw = iw / n, b = Math.min(34, bw * 0.62);
        var max = pct ? 100 : Math.max.apply(null, ts.map(function (x) { return Math.max(x.ingresos, x.jugar + x.estructura + x.extra); })) * 1.08 || 1;
        var y = function (v) { return pt + ih - ih * v / max; }, paso = pct ? 25 : pasoEje(max);
        var marcas = []; for (var v = 0; v <= max; v += paso) marcas.push(v);
        var s = '<defs><pattern id="ec5-rayas" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" class="ec5-g-rf"/><line x1="0" y1="0" x2="0" y2="6" class="ec5-g-rl"/></pattern></defs>' +
          svgEje(W, H, pl, pr, y, marcas, function (v) { return pct ? v + ' %' : v ? Math.round(v / 1000) + ' k' : '0'; });
        ts.forEach(function (x, i) {
          var cx = pl + i * bw + bw / 2, k = pct ? (x.ingresos ? 100 / x.ingresos : 0) : 1, sel = x.id === S.hsel, acc = 0;
          if (sel) s += '<rect x="' + (pl + i * bw + 2) + '" y="' + pt + '" width="' + (bw - 4) + '" height="' + ih + '" rx="3" class="ec5-g-sel"/>';
          [[Math.max(0, x.resultado), 'ec5-g-res'], [x.extra, 'ec5-g-ext'], [x.estructura, 'ec5-g-est'], [x.jugar, 'ec5-g-jug']].forEach(function (p) {
            if (p[0] <= 0) return;
            s += '<rect x="' + (cx - b / 2) + '" y="' + y(acc + p[0] * k) + '" width="' + b + '" height="' + (y(acc) - y(acc + p[0] * k)) + '" class="' + p[1] + '"/>'; acc += p[0] * k;
          });
          if (!pct && (!movil || i === 0 || i === n - 1 || sel)) s += '<text x="' + cx + '" y="' + (y(acc) - 5) + '" text-anchor="middle" class="ec5-g-v">' + Math.round(x.ingresos / 1000) + ' k</text>';
          if (pct && !movil && x.resultado > 0) s += '<text x="' + cx + '" y="' + (y(x.resultado * k) + 14) + '" text-anchor="middle" class="ec5-g-dentro">' + parte(x.resultado, x.ingresos) + '</text>';
          s += '<text x="' + cx + '" y="' + (H - 6) + '" text-anchor="middle"' + (sel ? ' class="ec5-g-v"' : '') + '>' + texto(movil ? corta(x.nombre) : x.nombre) + '</text>' +
            '<rect data-hsel="' + texto(x.id) + '" x="' + (pl + i * bw) + '" y="' + pt + '" width="' + bw + '" height="' + (ih + pb) + '" class="ec5-g-tap"><title>' + texto(x.nombre) + '</title></rect>';
        });
        var t = ts.filter(function (x) { return x.id === S.hsel; })[0];
        return '<div class="ec5-graf"><div class="ec5-gcab"><div>' + cab + '</div><div class="ec5-vistas ec5-hmodo" role="group" aria-label="Ver en">' +
          [['eur', '€'], ['pct', '%']].map(function (o) { return '<button type="button" data-hmodo="' + o[0] + '" aria-pressed="' + (S.hmodo === o[0]) + '">' + o[1] + '</button>'; }).join('') + '</div></div>' +
          '<svg viewBox="0 0 ' + W + ' ' + H + '" font-size="11" role="img" aria-label="Lo que cuesta jugar, la estructura y el resultado de cada temporada">' + s + '</svg>' +
          '<div class="ec5-ley"><span><i class="ec5-g-jug"></i>Jugar: campos, árbitros, gestión, camisetas y premios</span><span><i class="ec5-g-est"></i>Estructura: staff, gestoría y legal, web, eventos</span>' +
            (ts.some(function (x) { return x.extra; }) ? '<span><i class="ec5-g-ext"></i>Extraordinario</span>' : '') + '<span><i class="ec5-g-res"></i>Resultado antes de impuestos</span></div>' +
          (t ? '<div class="ec5-det"><b>' + texto(t.nombre) + '</b><span>Jugar <b>' + euros(t.jugar, { sinCent: true }) + '</b></span><span>Estructura <b>' + euros(t.estructura, { sinCent: true }) + '</b></span>' +
            (t.extra ? '<span>Extraordinario <b>' + euros(t.extra, { sinCent: true }) + '</b></span>' : '') + '<span>Resultado <b>' + euros(t.resultado, { sinCent: true }) + '</b></span>' +
            (t.impuestos ? '<span>Después, impuestos <b>' + euros(t.impuestos, { sinCent: true }) + '</b></span>' : '') + '</div>' : '') + '</div>';
      }
      /** «2025-2026» o «25-26» → «25», para el móvil. */
      function corta(nombre) { var p = /^(\d{2,4})/.exec(String(nombre || '')); return p ? p[1].slice(-2) : String(nombre || ''); }
      function graficoEquipos(ts, W) {
        var cab = '<h3>Los equipos que repiten y los nuevos</h3><p class="aj5-nota">Equipos de Liga de cada temporada (sin la Kopa): los que vienen de la anterior y los nuevos. Encima, qué parte de la anterior repite.</p>';
        if (!ts.length) return '';
        var movil = W < 520, H = movil ? 190 : 210, pl = 30, pr = 6, pt = 18, pb = 22, iw = W - pl - pr, ih = H - pt - pb, n = ts.length, bw = iw / n, b = Math.min(34, bw * 0.62);
        var max = Math.max.apply(null, ts.map(function (x) { return x.liga; })) * 1.15 || 1, y = function (v) { return pt + ih - ih * v / max; };
        var paso = pasoEje(max), marcas = []; for (var v = 0; v <= max; v += paso) marcas.push(v);
        // La barra marcada es la de la temporada que sigue a la elegida (dice cuántos de ella repiten); si no hay, la suya.
        var sig = ts.map(function (x) { return x.anterior; }).indexOf(S.hsel); if (sig < 0) sig = ts.map(function (x) { return x.id; }).indexOf(S.hsel);
        var s = svgEje(W, H, pl, pr, y, marcas, String);
        ts.forEach(function (x, i) {
          var cx = pl + i * bw + bw / 2;
          if (i === sig) s += '<rect x="' + (pl + i * bw + 2) + '" y="' + pt + '" width="' + (bw - 4) + '" height="' + ih + '" rx="3" class="ec5-g-sel"/>';
          if (x.repiten) s += '<rect x="' + (cx - b / 2) + '" y="' + y(x.repiten) + '" width="' + b + '" height="' + (y(0) - y(x.repiten)) + '" class="ec5-g-rep"/>';
          if (x.nuevos) s += '<rect x="' + (cx - b / 2) + '" y="' + y(x.liga) + '" width="' + b + '" height="' + (y(x.repiten) - y(x.liga)) + '" class="ec5-g-nue"/>';
          if (x.deAntes && (!movil || i === sig || i === n - 1)) s += '<text x="' + cx + '" y="' + (y(x.liga) - 5) + '" text-anchor="middle" class="ec5-g-v">' + parte(x.repiten, x.deAntes) + ' %</text>';
          s += '<text x="' + cx + '" y="' + (H - 6) + '" text-anchor="middle"' + (i === sig ? ' class="ec5-g-v"' : '') + '>' + texto(movil ? corta(x.nombre) : x.nombre) + '</text>';
          var elige = x.anterior || x.id; // la barra de una temporada dice cuántos de la anterior repiten: se elige la anterior
          s += '<rect data-hsel="' + texto(elige) + '" x="' + (pl + i * bw) + '" y="' + pt + '" width="' + bw + '" height="' + (ih + pb) + '" class="ec5-g-tap"><title>' + texto(x.nombre) + '</title></rect>';
        });
        var q = ts[sig];
        return '<div class="ec5-graf">' + cab + '<svg viewBox="0 0 ' + W + ' ' + H + '" font-size="11" role="img" aria-label="Equipos que repiten y nuevos de cada temporada">' + s + '</svg>' +
          '<div class="ec5-ley"><span><i class="ec5-g-rep"></i>Repiten</span><span><i class="ec5-g-nue"></i>Nuevos</span></div>' +
          (q ? '<div class="ec5-det"><b>' + texto(q.nombre) + '</b>' + (q.deAntes ? '<span>De ' + q.deAntes + ', repiten <b>' + q.repiten + '</b> (' + parte(q.repiten, q.deAntes) + ' %)</span>' : '<span>' + q.liga + ' equipos</span>') +
            '<span>Nuevos <b>' + q.nuevos + '</b></span></div>' : '') + '</div>';
      }
      function porEquipo(t) {
        var p = t.por;
        if (!p || !t.ingresos) return '';
        var f = function (et, v, c) { return '<div class="ec5-pe-f"><span>' + et + '</span><span class="ec5-pe-b"><i class="' + c + '" style="width:' + Math.max(1, Math.min(100, 100 * Math.abs(v) / (p.paga || 1))) + '%"></i></span><b class="' + (v < 0 ? 'ec5-neg' : '') + '">' + euros(v, { sinCent: true }) + '</b></div>'; };
        var tope = Math.max(t.liga, t.muerto || 0, t.muertoExtra || 0, 10);
        tope = Math.ceil(tope * 1.25 / 10) * 10;
        return '<div class="ec5-graf"><h3>Por equipo, ' + texto(t.nombre) + '</h3><p class="aj5-nota">Lo que paga de media cada equipo (' + t.equipos + ', con la Kopa) y en qué se va.</p><div class="ec5-pe">' +
          f('Paga, sin IVA', p.paga, 'ec5-g-res') + f('Cuesta jugar', p.jugar, 'ec5-g-jug') + f('Deja', p.deja, 'ec5-g-deja') + '<hr>' + f('Estructura', p.estructura, 'ec5-g-est') +
          (p.extra ? f('Extraordinario', p.extra, 'ec5-g-ext') : '') + f('Resultado', p.resultado, 'ec5-g-res') + '</div>' +
          (t.muerto === null ? '<p class="ec5-muerto ec5-neg"><b>Jugar no deja nada:</b> cada equipo cuesta más de lo que paga.</p>'
            : '<div class="ec5-muerto"><p><b>Punto muerto: ' + t.muerto + (t.muerto === 1 ? ' equipo.' : ' equipos.') + '</b> Con ' + euros(p.deja, { sinCent: true }) + ' por equipo, hacen falta ' + t.muerto + ' para pagar la estructura de ' + texto(t.nombre) +
              (t.muertoExtra ? ' (sin lo extraordinario; con él, ' + t.muertoExtra + ')' : '') + '. ' + (t.liga ? 'Tiene ' + t.liga + ' de Liga (sin la Kopa).' : '') + '</p>' +
              (t.liga ? '<div class="ec5-reg" aria-hidden="true"><i style="width:' + (100 * t.liga / tope) + '%"></i><s style="left:' + Math.min(100, 100 * t.muerto / tope) + '%"></s></div><div class="ec5-esc"><span>0</span><span>' + t.liga + ' equipos (punto muerto: ' + t.muerto + ')</span><span>' + tope + '</span></div>' : '') + '</div>') + '</div>';
      }
      function tablaHistorico(hs) {
        if (!hs.temporadas.length) return '';
        var ts = hs.temporadas.slice(-6);
        return '<h3 class="ec5-htab">Por categoría</h3><div class="aj5-lista"><table class="u-tabla aj5-t ec5-t ec5-hist"><thead><tr><th></th>' +
          ts.map(function (t) { return '<th class="num' + (t.ID === S.hsel ? ' ec5-hcol' : '') + '">' + texto(t.NOMBRE) + '</th>'; }).join('') + '</tr></thead><tbody>' +
          hs.filas.map(function (f) { return '<tr><td>' + texto(f.nombre) + '</td>' + ts.map(function (t) { return '<td class="num' + (t.ID === S.hsel ? ' ec5-hcol' : '') + '">' + (f.v[t.ID] !== undefined ? euros(f.v[t.ID], { sinCent: true, sinEuro: true }) : '') + '</td>'; }).join('') + '</tr>'; }).join('') +
          '<tr class="aj5-grp"><td>Resultado</td>' + ts.map(function (t) { return '<td class="num' + (t.ID === S.hsel ? ' ec5-hcol' : '') + '">' + euros(hs.resultado[t.ID], { sinCent: true, sinEuro: true }) + '</td>'; }).join('') + '</tr></tbody></table></div>';
      }

      /* ---------- Ligas ---------- */

      function htmlLigas() {
        if (vista() === 'Todas') return htmlTodas();
        var g = ligas(M.rent, S.temp);
        var l = tabla([{ t: 'Liga' }, { t: 'Equipos', r: 1, m: 1 }, { t: 'Ingresos', r: 1, m: 1 }, { t: 'Jugarla cuesta', r: 1, m: 1 }, { t: 'Deja por equipo', r: 1 }, { t: '%', r: 1 }], g, function (r) {
          return '<tr tabindex="0" data-sel="' + texto(r.ID_LIGA) + '"' + (S.sel === r.ID_LIGA ? ' aria-current="true"' : '') + '><td><b>' + texto(r.LIGA) + '</b><small>' + texto(r.DIA || '') + '</small></td>' +
            '<td class="num">' + num(r.EQUIPOS) + '</td><td class="num">' + euros(r.INGRESOS, { sinCent: true }) + '</td><td class="num">' + euros(r._cuesta, { sinCent: true }) + '</td>' +
            '<td class="num' + (r._peor || num(r.RESULTADO_EQUIPO) < 0 ? ' ec5-neg' : '') + '">' + euros(r.RESULTADO_EQUIPO, { sinCent: true }) + '</td><td class="num' + (r._peor ? ' ec5-neg' : '') + '">' + (r.MARGEN_PCT === '' || r.MARGEN_PCT == null ? '' : Math.round(num(r.MARGEN_PCT))) + '</td></tr>';
        }, vacio('Aún no hay ligas en ' + M.temp.NOMBRE, ''));
        var r = M.rent.filter(function (x) { return x.ID_LIGA === S.sel; })[0];
        var acabada = g.some(function (x) { return x.filas.some(function (y) { return si(y.ACABADA); }); });
        return '<p class="aj5-nota">' + (acabada ? 'Lo que dejó cada liga, con lo que se pagó esa temporada en campos, árbitros y gestión.' : 'Con el calendario entero: lo que acabará dejando cada liga.') + ' Lo que más deja por equipo, primero.</p>' + marco(l, r ? fichaLiga(r) : '');
      }
      /** T1053 · Todas las temporadas: el gráfico y, debajo, las ligas de la elegida (al entrar, la última acabada). */
      function htmlTodas() {
        var ts = rentabilidades(M.rent, M.temps);
        if (!ts.length) return vacio('Aún no hay ligas que comparar', 'Salen en cuanto haya equipos inscritos y algún cobro.');
        var r = M.rent.filter(function (x) { return x.ID_LIGA === S.sel; })[0];
        if (r && ts.some(function (t) { return t.id === r.ID_TEMPORADA; })) S.lt = r.ID_TEMPORADA; else r = null;
        var t = ts.filter(function (x) { return x.id === S.lt; })[0];
        if (!t) { t = ts.filter(function (x) { return !x.marcha; }).pop() || ts[ts.length - 1]; S.lt = t.id; }
        var l = tabla([{ t: 'Liga' }, { t: 'Equipos', r: 1, m: 1 }, { t: 'Ingresos', r: 1, m: 1 }, { t: 'Jugarla cuesta', r: 1, m: 1 }, { t: 'Por equipo', r: 1 }],
          [{ titulo: t.nombre, sub: t.filas.length + (t.filas.length === 1 ? ' liga, ' : ' ligas, ') + t.equipos + ' equipos' + (t.marcha ? ', en marcha' : ''), filas: t.filas }], function (x) {
            return '<tr tabindex="0" data-sel="' + texto(x.ID_LIGA) + '"' + (r === x ? ' aria-current="true"' : '') + '><td><b>' + texto(x.LIGA) + '</b><small>' + texto(otraLiga(x) ? [x.COMPETICION, String(x.DIA || '').toLowerCase()].filter(Boolean).join(', ') : x.DIA || '') + '</small></td>' +
              '<td class="num">' + num(x.EQUIPOS) + '</td><td class="num">' + euros(x.INGRESOS, { sinCent: true }) + '</td><td class="num">' + euros(num(x.CAMPOS) + num(x.ARBITROS) + num(x.GESTION), { sinCent: true }) + '</td>' +
              '<td class="num' + (num(x.RESULTADO_EQUIPO) < 0 ? ' ec5-neg' : '') + '"><b>' + euros(x.RESULTADO_EQUIPO, { sinCent: true }) + '</b></td></tr>';
          }, '');
        return graficoLigas(ts, t) + marco(l, r ? fichaLiga(r) : '');
      }
      /** Un punto por liga (lleno, la Liga; hueco, la Sénior y la Kopa) y la media de cada temporada; la columna entera se toca. */
      function graficoLigas(ts, elegida) {
        // El ancho del SVG, el que tendrá en pantalla (como en el Histórico): así la letra sale a su tamaño.
        var vw = window.innerWidth || 1024, W = Math.max(320, Math.min(1000, vw - (vw >= 900 ? 300 : 48))), movil = W < 520;
        var marcha = ts.some(function (t) { return t.marcha; }), H = movil ? 240 : 280, pl = 40, pr = 6, pt = 24, pb = marcha && !movil ? 38 : 24, ih = H - pt - pb, bw = (W - pl - pr) / ts.length;
        var vs = [0]; ts.forEach(function (t) { t.filas.forEach(function (r) { vs.push(num(r.RESULTADO_EQUIPO)); }); });
        var mx = Math.max.apply(null, vs), mn = Math.min.apply(null, vs), paso = pasoEje(mx - mn), marcas = [];
        for (var v = Math.floor(mn / paso) * paso; v <= Math.ceil(mx / paso) * paso; v += paso) marcas.push(v);
        var abajo = marcas[0], arriba = Math.max(marcas[marcas.length - 1], abajo + paso), y = function (n) { return Math.round((pt + ih * (arriba - n) / (arriba - abajo)) * 10) / 10; };
        var s = '';
        ts.forEach(function (t, i) {
          var sel = t === elegida;
          if (sel) s += '<rect x="' + (pl + i * bw + 2) + '" y="0" width="' + (bw - 4) + '" height="' + H + '" rx="3" class="ec5-g-sel"/>';
        });
        s += svgEje(W, H, pl, pr, y, marcas, function (n) { return euros(n, { sinCent: true, sinEuro: true }); });
        ts.forEach(function (t, i) {
          var x0 = pl + i * bw, cx = x0 + bw / 2, sel = t === elegida, an = bw * 0.66;
          s += '<text x="' + cx + '" y="' + (pt + ih + 18) + '" text-anchor="middle"' + (sel ? ' class="ec5-g-v"' : '') + '>' + texto(movil ? corta(t.nombre) : t.nombre) + '</text>' +
            (t.marcha && !movil ? '<text x="' + cx + '" y="' + (pt + ih + 32) + '" text-anchor="middle">en marcha</text>' : '') +
            (!movil || sel ? '<text x="' + cx + '" y="14" text-anchor="middle" class="ec5-g-v">' + euros(t.media, { sinCent: true }) + '</text>' : '') +
            '<line x1="' + (cx - bw * 0.42) + '" x2="' + (cx + bw * 0.42) + '" y1="' + y(t.media) + '" y2="' + y(t.media) + '" class="ec5-g-media"/>' +
            '<rect data-lt="' + texto(t.id) + '" tabindex="0" role="button" aria-pressed="' + sel + '" aria-label="' + texto(t.nombre + ': ' + euros(t.media, { sinCent: true }) + ' de media por equipo') + '" x="' + x0 + '" y="0" width="' + bw + '" height="' + H + '" class="ec5-g-tap"><title>' + texto(t.nombre) + '</title></rect>';
          // De izquierda a derecha, por su nombre: así cada liga queda en su sitio y no se tapan.
          t.filas.slice().sort(function (a, b) { return orden(String(a.LIGA), String(b.LIGA)); }).forEach(function (r, k) {
            var on = r.ID_LIGA === S.sel;
            s += '<circle data-sel="' + texto(r.ID_LIGA) + '" cx="' + (Math.round((cx - an / 2 + an * (k + 0.5) / t.filas.length) * 10) / 10) + '" cy="' + y(num(r.RESULTADO_EQUIPO)) + '" r="' + (on ? (movil ? 5 : 7) : movil ? 3 : 4.5) + '" class="ec5-g-pt' + (otraLiga(r) ? ' ec5-g-hueco' : '') + (on ? ' ec5-g-on' : '') + '"><title>' +
              texto(r.LIGA + ': ' + euros(r.RESULTADO_EQUIPO, { sinCent: true }) + ' por equipo') + '</title></circle>';
          });
        });
        return '<div class="ec5-graf"><h3>Lo que deja cada liga por equipo</h3><p class="aj5-nota">Después de campos, árbitros, gestión y su parte de los gastos comunes. Sin IVA.</p>' +
          '<svg viewBox="0 0 ' + W + ' ' + H + '" font-size="11" role="group" aria-label="Lo que deja por equipo cada liga de cada temporada">' + s + '</svg>' +
          '<div class="ec5-ley"><span><i class="ec5-l-pt"></i>Liga</span>' + (ts.some(function (t) { return t.filas.some(otraLiga); }) ? '<span><i class="ec5-l-pt ec5-l-hueco"></i>Sénior y Kopa</span>' : '') + '<span><i class="ec5-l-media"></i>Media de la temporada</span></div></div>';
      }
      function fichaLiga(r) {
        return '<div class="aj5-fcab"><div><span class="aj5-cod">' + texto(r.COMPETICION) + '</span><h2>' + texto(r.LIGA) + '</h2><span class="ec5-fi' + (num(r.RESULTADO_EQUIPO) < 0 ? ' ec5-neg' : '') + '">' + euros(r.RESULTADO_EQUIPO, { sinCent: true }) + ' por equipo</span><span class="aj5-suave">' + texto(frenteMedia(r, M.rent)) + '</span></div></div>' +
          ap('Lo que deja', '', fila('Ingresos', euros(r.INGRESOS)) + fila('Campos', gasto(r.CAMPOS)) +
            (num(r.CAMPOS_COPA) ? fila('&nbsp;&nbsp;de ellos, de copas', euros(r.CAMPOS_COPA), 'ec5-suave') : '') +
            fila('Árbitros', gasto(r.ARBITROS)) + fila('Gestión', gasto(r.GESTION)) +
            fila('<b>Margen directo</b><small>' + euros(r.MARGEN_EQUIPO) + ' por equipo</small>', '<b>' + euros(r.MARGEN) + '</b>') +
            fila('Otros de la competición', gasto(r.OTROS)) + fila('Gastos generales', gasto(r.GENERALES)) +
            fila('<b>Resultado</b><small>' + euros(r.RESULTADO_EQUIPO) + ' por equipo</small>', '<b class="' + (num(r.RESULTADO) < 0 ? 'ec5-neg' : '') + '">' + euros(r.RESULTADO) + '</b>')) +
          '<p class="aj5-nota">' + texto(deDonde(r)) + '</p><p class="aj5-nota">Los gastos comunes se reparten por equipos; los partidos de las copas incluidas, a la liga de origen de sus equipos.</p>';
      }

      /* ---------- ventanas ---------- */

      function ventana(html, alAbrir) {
        vent.innerHTML = html; vent.onclick = vent.onsubmit = vent.onchange = null;
        velo.classList.add('abierto');
        if (alAbrir) alAbrir();
        var b = vent.querySelector('h2'); if (b) { b.setAttribute('tabindex', '-1'); b.focus(); }
      }
      function cerrar() { velo.classList.remove('abierto'); vent.innerHTML = ''; }
      function campo(et, html, ayuda, id) { return '<label class="u-campo"' + (id ? ' id="' + id + '"' : '') + '><span class="u-etiqueta">' + et + '</span>' + html + (ayuda ? '<small class="aj5-ayuda">' + ayuda + '</small>' : '') + '</label>'; }
      function inp(id, v, tipo, extra) { return '<input id="' + id + '" type="' + (tipo || 'text') + '" value="' + texto(v == null ? '' : v) + '"' + (extra || '') + '>'; }
      function sel(id, ops, v, vac) { return '<select id="' + id + '">' + opciones(ops, v, vac) + '</select>'; }
      function val(id) { var e = vent.querySelector('#' + id); return !e ? '' : e.type === 'checkbox' ? e.checked : String(e.value).trim(); }
      function verError(t) { var e = vent.querySelector('.u-error'); e.textContent = t || ''; e.hidden = !t; }
      function formulario(titulo, sub, cuerpoHtml, boton, guardar, alAbrir) {
        ventana('<form novalidate><h2 id="ec-vt">' + texto(titulo) + '</h2>' + (sub ? '<p class="u-nota">' + texto(sub) + '</p>' : '') + '<div class="aj5-form">' + cuerpoHtml + '</div>' +
          '<p class="u-error" role="alert" hidden></p><div class="n-botones"><button type="submit" class="u-btn u-btn-accion">' + texto(boton) + '</button><button type="button" class="u-btn" data-cerrar>Cancelar</button></div></form>', function () {
          var f = vent.querySelector('form');
          f.onsubmit = function (e) {
            e.preventDefault();
            var b = f.querySelector('[type=submit]'); b.disabled = true; verError('');
            Promise.resolve().then(guardar).then(function (msg) { cerrar(); if (msg) ctx.aviso(msg); pintar(); }, function (err) { b.disabled = false; verError(limpio(err)); });
          };
          if (alAbrir) alAbrir();
        });
      }
      /** Cambiar de temporada: lo elegido era de la otra. '' = la de ahora. */
      function ponerTemp(id) { S.temp = id || (temporadaDe(M.temps, hoy()) || {}).ID || ''; S.sel = ''; S.comp = ''; return leerMovimientos().then(pintar, sinMovimientos); }
      function formFiltros() {
        var conTemp = !!ctx.disenoNuevo && M.temps.length > 1, f = S.f, enMov = enLista();
        var temporada = conTemp ? campo('Temporada', sel('f-temp', M.temps.map(function (t) { return [t.ID, t.NOMBRE]; }), S.temp)) : '';
        if (!enMov) {
          formulario('Filtros', '', temporada, 'Ver la temporada', function () { var id = val('f-temp'); return id && id !== S.temp ? ponerTemp(id) : null; });
          return;
        }
        // T1115 · Las categorías por lo que entra y lo que sale; las cuentas de quien ya no está, aparte.
        var grupo = function (t, ops, v) { return ops.length ? '<optgroup label="' + t + '">' + opciones(ops, v) + '</optgroup>' : ''; }, st = catsStaff();
        var fuera = function (c) { var s = M.ix.saldo[c.ID]; return !!(s && s.ID_STAFF && !si(s.STAFF_ACTIVO)); }, dichas = function (l) { return l.map(function (c) { return [c.ID, cue(c.ID)]; }); };
        var vc = f.staff ? 'staff' : f.categoria || (f.categorias && f.categorias.length === 1 ? f.categorias[0] : ''), porTipo = function (t) { return M.cats.filter(function (c) { return c.TIPO === t && !sinCategoria(c._real) && !(t === 'Gasto' && st.indexOf(c.ID) >= 0 && st.length > 1 && c.ID !== vc); }).map(function (c) { return [c.ID, c.NOMBRE]; }); };
        formulario('Filtros', '', '<div class="ec5-mando">' + campo('Qué se ve', sel('f-v', QUE_SE_VE, f.v)) + '</div>' + temporada +
          campo('Cuenta', '<select id="f-cuenta"><option value="">Todas</option>' + grupo('En uso', dichas(M.cuentas.filter(function (c) { return !fuera(c); })), f.cuenta) + grupo('Ya no están', dichas(M.cuentas.filter(fuera)), f.cuenta) + '</select>') +
          campo('Categoría', '<select id="f-cat"><option value="">Todas</option>' + grupo('Entra', porTipo('Ingreso'), vc) + grupo('Sale', (st.length > 1 ? [['staff', 'Staff: arbitraje y gestión']] : []).concat(porTipo('Gasto')), vc) + grupo('Falta', [['-', 'Sin categoría']], vc) + '</select>') +
          campo('Competición', sel('f-comp', M.compsTemp.map(function (c) { return [c.ID, c.NOMBRE_COMERCIAL || c.NOMBRE]; }).concat([['-', 'General (de ninguna)']]), f.competicion, 'Todas')) +
          '<label class="aj5-check"><input type="checkbox" id="f-borrados"' + (f.borrados ? ' checked' : '') + '><span>Ver borrados</span></label>' +
          '<div class="n-botones">' + (puestos().length ? '<button type="button" class="u-btn u-btn-texto" data-quitar-todo>Quitar los filtros</button>' : '') + '<button type="button" class="u-btn ec5-mando" data-extracto>Traer el extracto</button></div>',
          'Ver los movimientos', function () {
            var id = conTemp ? val('f-temp') : S.temp, otra = id && id !== S.temp, c = val('f-cat');
            S.f = { ftipo: f.ftipo, v: val('f-v'), cuenta: val('f-cuenta'), competicion: otra && val('f-comp') !== '-' ? '' : val('f-comp'), borrados: val('f-borrados') };
            if (c === 'staff') { S.f.categorias = st; S.f.staff = 1; } else S.f.categoria = c;
            return otra ? ponerTemp(id) : null;
          });
      }
      function importeIn(id, v) { return inp(id, v, 'number', ' step="0.01" min="0" inputmode="decimal"'); }
      function opcCuentas() { return M.cuentas.map(function (c) { return [c.ID, c.NOMBRE]; }); }
      function banco() { var b = M.cuentas.filter(function (c) { return c.TIPO === 'Banco'; })[0]; return b ? b.ID : ''; }
      function opcComps() { return M.compsTemp.map(function (c) { return [c.ID, c.NOMBRE_COMERCIAL || c.NOMBRE]; }).concat([['General', 'General (de ninguna)']]); }

      /** Apuntar o editar un movimiento. El importe se escribe con IVA (lo que dice el papel); la base la calcula la base. */
      function formMovimiento(m, opc) {
        // T1052 · opc: { pre (lo que trae puesto: tipo, concepto, fecha, total, iva, categoria, cuenta, destino, contraparte,
        // competicion, notas), titulo, sub, boton, fijo (la fecha y el importe, los del banco), guardar(x) (en vez de apuntar) }.
        opc = opc || {}; var pre = opc.pre || {};
        var tipo = m ? m.TIPO : pre.tipo || 'Gasto', dev = !!(m && m.ID_DEVUELVE); // T1214 · de una devolución solo se cambia lo suyo: lo demás lo pone su gasto
        var recibidas = M.fac.filter(function (f) { return f.TIPO !== 'Emitida' && f.ESTADO !== 'Anulada'; }).map(function (f) { return [f.ID, f.NUMERO + ' de ' + ctr(f.ID_CONTRAPARTE) + (f.ESTADO === 'Pendiente' ? ' (por pagar)' : '')]; });
        var fijo = opc.fijo ? ' readonly' : '';
        formulario(opc.titulo || (m ? 'Editar el movimiento' : 'Apuntar un movimiento'), opc.sub || (m ? m.CONCEPTO : 'Temporada ' + M.temp.NOMBRE),
          // T0982 · Al editar también se cambia el tipo (un gasto que era un ingreso, una devolución): con su aviso.
          '<div class="ec5-filtros" role="group" aria-label="Tipo" id="f-tipo"' + (dev ? ' hidden' : '') + '>' + [['Ingreso', 'Ingreso'], ['Gasto', 'Gasto'], ['Interno', 'Entre cuentas']].map(function (o) {
            return '<button type="button" class="u-btn' + (o[0] === tipo ? ' ec5-on' : '') + '" data-ftipo-m="' + o[0] + '" aria-pressed="' + (o[0] === tipo) + '">' + o[1] + '</button>'; }).join('') + '</div>' +
          (m ? '<div class="aj5-toca" id="f-tipo-aviso" hidden><span></span></div>' : '') +
          campo('Qué es', inp('f-concepto', m ? m.CONCEPTO : pre.concepto || '', 'text', ' autocomplete="off"')) +
          '<div class="aj5-dos">' + campo('Fecha', inp('f-fecha', m ? m.FECHA : pre.fecha || hoy(), 'date', fijo)) +
            campo(opc.fijo ? 'Importe (el del banco)' : 'Importe (lo que dice el papel)', opc.fijo ? inp('f-total', pre.total, 'number', ' step="0.01" readonly') : importeIn('f-total', m ? conIva(m.BASE, m.TIPO_IVA) : pre.total || '')) + '</div>' +
          campo('IVA', sel('f-iva', IVAS, m ? m.TIPO_IVA : pre.iva || '21%'), '', 'f-iva-l') +
          campo('Categoría', sel('f-cat', [], ''), '', 'f-cat-l') +
          campo('Cuenta', sel('f-cuenta', opcCuentas(), m ? m.ID_CUENTA : pre.cuenta !== undefined ? pre.cuenta : banco(), pre.cuenta === '' ? '—' : undefined), '', 'f-cuenta-l') +
          campo('A qué cuenta', sel('f-destino', opcCuentas(), m ? m.ID_CUENTA_DESTINO : pre.destino !== undefined ? pre.destino : banco(), '—'), '', 'f-destino-l') +
          campo('Quién paga o cobra', sel('f-ctr', M.ctr.slice().sort(function (a, b) { return String(a.NOMBRE).localeCompare(String(b.NOMBRE), 'es'); }).map(function (c) { return [c.ID, c.NOMBRE]; })
            .concat([['+', '+ Nuevo…']]), m ? m.ID_CONTRAPARTE : pre.contraparte || '', '—'), '', 'f-ctr-l') +
          '<div class="aj5-dos" id="f-nuevo" hidden>' + campo('Nombre', inp('f-nuevo-nom', '')) + campo('Qué es', sel('f-nuevo-tipo', TIPOS_ALTA, 'Proveedor')) + '</div>' +
          campo('Competición', sel('f-comp', opcComps(), m ? (m.ID_COMPETICION || 'General') : pre.competicion || '', '—'), 'O «General», si no es de ninguna.', 'f-comp-l') +
          campo('Factura o ticket', sel('f-fac', recibidas, m ? m.ID_FACTURA : '', 'Sin factura todavía'), '', 'f-fac-l') +
          campo('Notas', inp('f-notas', m ? m.NOTAS : pre.notas || '')) +
          // T0306 · Un gasto de una vez: el Histórico lo enseña aparte y no cuenta para el punto muerto.
          '<label class="aj5-check" id="f-extra-l"><input type="checkbox" id="f-extra"' + (m && si(m.EXTRAORDINARIO) ? ' checked' : '') + '><span>Extraordinario: un gasto de una vez, que no se repite</span></label>' +
          '<label class="aj5-check" id="f-nr-l"><input type="checkbox" id="f-nr"' + (m && si(m.IVA_NO_RECUPERABLE) ? ' checked' : '') + '><span>Este IVA no lo recupero: cuenta entero como gasto</span></label>',
          opc.boton || (m ? 'Guardar el movimiento' : 'Apuntar el movimiento'), function () {
            var total = num(val('f-total')), iva = tipo === 'Interno' ? '0%' : val('f-iva');
            if (isNaN(total) || total <= 0) throw new Error('Escribe el importe.');
            var ctrv = val('f-ctr');
            if (m) {
              var c = { FECHA: val('f-fecha'), CONCEPTO: val('f-concepto'), BASE: sinIva(total, iva), TIPO_IVA: iva, ID_CUENTA: val('f-cuenta'), NOTAS: val('f-notas'), EXTRAORDINARIO: tipo === 'Gasto' && val('f-extra') === true };
              if (dev) return T.actualizar('MOVIMIENTOS', m.ID, { FECHA: c.FECHA, CONCEPTO: c.CONCEPTO, BASE: c.BASE, ID_CUENTA: c.ID_CUENTA, NOTAS: c.NOTAS }).then(function () { return refrescarCuentas().catch(nada); }).then(function () { return 'Guardado'; });
              c.IVA_NO_RECUPERABLE = tipo === 'Gasto' && iva !== '0%' && val('f-nr') === true;
              if (tipo !== m.TIPO) c.TIPO = tipo;
              if (tipo === 'Interno') {
                if (!val('f-destino')) throw new Error('Di a qué cuenta va.');
                // Entre cuentas no es ingreso ni gasto: sin categoría, quién, competición ni factura.
                Object.assign(c, { ID_CUENTA_DESTINO: val('f-destino'), ID_CATEGORIA: '', ID_CONTRAPARTE: '', ID_COMPETICION: '', ID_FACTURA: '' });
              } else {
                if (!val('f-cat')) throw new Error('Elige una categoría de ' + (tipo === 'Ingreso' ? 'ingreso' : 'gasto') + '.');
                var quien = ctrv === '+' ? m.ID_CONTRAPARTE : ctrv;
                if (!quien) throw new Error('Di quién ' + (tipo === 'Ingreso' ? 'paga' : 'cobra') + '.');
                Object.assign(c, { ID_CATEGORIA: val('f-cat'), ID_CONTRAPARTE: quien, ID_COMPETICION: val('f-comp') === 'General' ? '' : val('f-comp'), ID_FACTURA: val('f-fac'), ID_CUENTA_DESTINO: '' });
              }
              return T.actualizar('MOVIMIENTOS', m.ID, c).then(function () { return refrescarCuentas().catch(nada); }).then(function () { return 'Guardado'; });
            }
            var x = { tipo: tipo, fecha: val('f-fecha'), concepto: val('f-concepto'), total: total, tipo_iva: iva, cuenta: val('f-cuenta'), temporada: S.temp, notas: val('f-notas') };
            if (tipo === 'Gasto' && val('f-extra') === true) x.extraordinario = true;
            if (tipo === 'Gasto' && iva !== '0%' && val('f-nr') === true) x.iva_no_recuperable = true;
            if (tipo === 'Interno') x.destino = val('f-destino');
            else {
              x.categoria = val('f-cat'); x.competicion = val('f-comp'); x.factura = val('f-fac');
              if (ctrv === '+') x.contraparte_nueva = { nombre: val('f-nuevo-nom'), tipo: val('f-nuevo-tipo') }; else x.contraparte = ctrv;
            }
            if (opc.guardar) return opc.guardar(x);
            return llamar('economia_apuntar', { x: x }).then(function () { return 'Apuntado'; });
          }, function () {
            // La categoría se rehace solo al cambiar de tipo (las de ingreso o las de gasto), sin perder lo elegido.
            var ver = function (rehacer) {
              var interno = tipo === 'Interno', sc = vent.querySelector('#f-cat');
              if (rehacer) { var antes = sc.value || (m ? m.ID_CATEGORIA : pre.categoria || ''); sc.innerHTML = opciones(M.cats.filter(function (c) { return c.TIPO === tipo && !sinCategoria(c._real); }).map(function (c) { return [c.ID, c.NOMBRE]; }), antes, '—'); }
              ['f-iva-l', 'f-cat-l', 'f-ctr-l', 'f-comp-l', 'f-fac-l'].forEach(function (id) { vent.querySelector('#' + id).hidden = interno || dev; });
              vent.querySelector('#f-nr-l').hidden = tipo !== 'Gasto' || val('f-iva') === '0%';
              vent.querySelector('#f-destino-l').hidden = !interno;
              vent.querySelector('#f-extra-l').hidden = tipo !== 'Gasto';
              vent.querySelector('#f-cuenta-l .u-etiqueta').textContent = interno ? 'De qué cuenta' : tipo === 'Ingreso' ? 'Entra en' : 'Sale de';
              vent.querySelector('#f-nuevo').hidden = interno || val('f-ctr') !== '+';
              var av = vent.querySelector('#f-tipo-aviso');
              if (av) { av.hidden = tipo === m.TIPO; var at = avisoTipo(m, tipo, cat(m.ID_CATEGORIA)); av.querySelector('span').innerHTML = av.hidden ? '' : '<b>' + texto(at[0]) + '</b> ' + texto(at[1]); }
            };
            vent.onclick = function (e) { var b = e.target.closest('[data-ftipo-m]'); if (b) { tipo = b.getAttribute('data-ftipo-m'); [].forEach.call(vent.querySelectorAll('[data-ftipo-m]'), function (y) { y.classList.toggle('ec5-on', y === b); y.setAttribute('aria-pressed', String(y === b)); }); ver(true); } };
            vent.onchange = function (e) { if (e.target.id === 'f-ctr' || e.target.id === 'f-iva') ver(false); };
            ver(true);
          });
      }
      /**
       * T0904 · Abre lo que deja la función «factura» (un PDF o el ZIP del trimestre) con un enlace firmado. La pestaña se abre
       * al pulsar, para que el navegador no la bloquee, y se llena cuando llega el enlace.
       */
      function abrirFactura(args, nombre) {
        var w = window.open('', '_blank');
        if (w) w.document.title = 'Preparando…';
        return llamar('factura', args).then(function (r) {
          return ctx.llamar('archivo_firmar', [{ cubo: 'facturas', rutas: [r.ruta] }]).then(function (m) {
            var u = m && m[r.ruta];
            if (!u) throw new Error('No se ha podido abrir: vuelve a intentarlo.');
            if (nombre || r.nombre) u += (u.indexOf('?') < 0 ? '?' : '&') + 'download=' + encodeURIComponent(nombre || r.nombre);
            if (w) w.location.href = u; else window.location.href = u;
            pintar();
          });
        }).catch(function (e) { if (w) w.close(); ctx.aviso(limpio(e)); });
      }
      function verPdf(f) {
        if (/^https?:/i.test(String(f.ARCHIVO_URL || ''))) { window.open(f.ARCHIVO_URL, '_blank', 'noopener'); return; }
        abrirFactura({ factura: f.ID });
      }
      /** Mandar el PDF adjunto: el correo y el texto, los de la base (el correo de factura del equipo); se pueden cambiar. */
      function formMandar(f) {
        ctx.llamar('economia_papel', [{ factura: f.ID }]).then(function (d) {
          d = d || {};
          formulario('Mandar la ' + f.NUMERO, euros(d.total) + (d.cliente && d.cliente.nombre ? ', a ' + d.cliente.nombre : ''),
            campo('Para', inp('f-para', d.correo || '', 'email', ' autocomplete="off" inputmode="email"'), d.correo ? 'El correo de factura del equipo. Puedes poner otro.' : 'No dieron correo para la factura: escribe uno.') +
            campo('Mensaje', '<textarea id="f-texto" rows="6">' + texto(d.texto || '') + '</textarea>') +
            '<p class="aj5-nota">Va adjunto: ' + texto(d.archivo || f.NUMERO + '.pdf') + '.</p>',
            'Mandar la factura', function () {
              return llamar('factura', { factura: f.ID, mandar: { para: val('f-para'), texto: val('f-texto'), asunto: d.asunto } }).then(function (r) {
                return r && r.buzon ? 'Dejada en el buzón de pruebas: aquí no salen correos' : 'Mandada a ' + (r && r.para || val('f-para'));
              });
            });
        }, function (e) { ctx.aviso(limpio(e)); });
      }
      /** Tras emitir: el PDF y, si se ha pedido, mandarlo. La factura ya está emitida: si esto falla, se dice y se sigue. */
      function trasEmitir(r, mandar) {
        var hecho = 'Emitida ' + (r && r.numero || '');
        if (!r || !r.id) return Promise.resolve(hecho);
        return llamar('factura', mandar ? { factura: r.id, mandar: {} } : { factura: r.id }).then(function (x) {
          return mandar ? hecho + (x && x.buzon ? ' y dejada en el buzón de pruebas' : ' y mandada a ' + (x && x.para || 'su correo')) : hecho;
        }, function (e) { return hecho + (mandar ? ', pero no se ha mandado: ' : ', pero su PDF no se ha hecho: ') + limpio(e); });
      }
      /** T1009 · Borrar o anular, con su motivo, en la ventana común del núcleo para lo que no tiene vuelta atrás (UN.confirmar). */
      function formMotivo(titulo, sub, boton, fn) {
        UN.confirmar({ titulo: titulo, texto: sub, accion: boton, cuerpo: campo('Por qué', inp('f-motivo', '', 'text', ' autocomplete="off"')),
          hacer: function (f) { var e = f.querySelector('#f-motivo'); return fn(e ? String(e.value).trim() : ''); },
          hecho: function (msg) { cerrar(); if (msg) ctx.aviso(msg); pintar(); } });
      }
      function formEmitir(ins) {
        var p = M.pend.filter(function (x) { return x.QUE === 'Por emitir' && x.REF_ID === ins; })[0];
        formulario('Emitir la factura', p ? p.NOMBRE + ' ha pagado ' + euros(p.TOTAL) + '.' : '',
          '<p class="aj5-nota">Lleva el siguiente número de la serie. Los datos, los que dio el equipo al inscribirse: corrígelos aquí si hace falta; después de emitirla, ya no.</p>' +
          campo('A nombre de', inp('f-nombre', '', 'text', ' placeholder="El de la inscripción"')) +
          '<div class="aj5-dos">' + campo('NIF', inp('f-nif', '', 'text', ' placeholder="El de la inscripción"')) + campo('IVA', sel('f-iva', IVAS, '21%')) + '</div>' +
          campo('Dirección', inp('f-dir', '', 'text', ' placeholder="La de la inscripción"')) +
          casillaMandar(),
          'Emitir y mandar', function () {
            var x = { ref_tipo: 'Inscripción', ref_id: ins, tipo_iva: val('f-iva') }, mandar = val('f-mandar');
            if (val('f-nombre')) x.nombre = val('f-nombre'); if (val('f-nif')) x.nif = val('f-nif'); if (val('f-dir')) x.direccion = val('f-dir');
            return llamar('economia_emitir', { x: x }).then(function (r) { S.tab = 'movimientos'; S.vista.movimientos = 'Facturas'; S.f.ftipo = 'Emitida'; S.sel = r && r.id || ''; return trasEmitir(r, mandar); });
          }, alCambiarMandar);
      }
      /** T0904 · «Mandarla ahora al equipo», marcada: el botón dice «Emitir y mandar» o «Emitir la factura». */
      function casillaMandar() {
        return '<label class="aj5-check ec5-mandar"><input type="checkbox" id="f-mandar" checked><span><b>Mandarla ahora al equipo</b><small>Al correo que dio para la factura.</small></span></label>';
      }
      function alCambiarMandar() {
        vent.onchange = function (e) { if (e.target.id === 'f-mandar') vent.querySelector('[type=submit]').textContent = e.target.checked ? 'Emitir y mandar' : 'Emitir la factura'; };
      }
      function formDevolver(f) {
        formulario('Devolver dinero', 'De la ' + f.NUMERO + ', a ' + (f.FISCAL_NOMBRE || ctr(f.ID_CONTRAPARTE)) + '.', '<p class="aj5-nota">Se hace la rectificativa y el gasto de la devolución a la vez.</p>' +
          campo('Cuánto se devuelve (con IVA)', importeIn('f-total', '')) + campo('Por qué', inp('f-motivo', '')) + campo('Sale de', sel('f-cuenta', opcCuentas(), banco())),
          'Devolver', function () {
            return llamar('economia_rectificar', { factura: f.ID, total: num(val('f-total')), motivo: val('f-motivo'), cuenta: val('f-cuenta') }).then(function (r) {
              // T0904 · Su PDF, a la vez; si falla, se hace al verlo.
              return llamar('factura', { factura: r.id }).catch(nada).then(function () { return 'Hecha la ' + (r && r.numero || 'rectificativa'); });
            });
          });
      }
      /** El PDF de una factura (f) o una nueva. T1115 · cargos: los gastos a los que les falta (si son varios, se elige cuál): la factura queda pagada y unida a ese gasto. */
      function formRecibida(f, cargos) {
        var c0 = cargos && cargos[0], varios = cargos && cargos.length > 1, dato = function (c, k) { return c ? c[k] : ''; };
        var ivaDe = function (c) { var t = num(c.TOTAL), i = num(c.IVA), p = t - i > 0 ? Math.round(i / (t - i) * 100) : 21; return p > 15 ? '21%' : p > 7 ? '10%' : p > 1 ? '4%' : '0%'; };
        formulario(f ? 'El PDF de ' + f.NUMERO : c0 ? 'Subir la factura' : 'Subir una recibida', f ? '' : c0 ? (varios ? 'De una en una: elige de qué cargo es.' : c0.NOMBRE + ', del ' + fecha(c0.FECHA)) : 'Una factura o un ticket que os han dado.',
          (varios ? campo('De qué cargo', sel('f-cargo', cargos.map(function (c) { return [c.ID_MOVIMIENTO, c.NOMBRE + ', del ' + fecha(c.FECHA) + ' (' + euros(c.TOTAL) + ')']; }), c0.ID_MOVIMIENTO)) : '') +
          (f ? '' : '<div class="aj5-dos">' + campo('Qué es', sel('f-tipo', [['Recibida', 'Factura'], ['Ticket', 'Ticket']], 'Recibida')) + campo('Número', inp('f-num', '')) + '</div>' +
            '<div class="aj5-dos">' + campo('Fecha', inp('f-fecha', c0 ? String(c0.FECHA).slice(0, 10) : hoy(), 'date')) + campo('Total (con IVA)', importeIn('f-total', dato(c0, 'TOTAL'))) + '</div>' +
            '<div class="aj5-dos">' + campo('IVA', sel('f-iva', IVAS, c0 ? ivaDe(c0) : '21%')) + campo('De quién', sel('f-ctr', M.ctr.map(function (c) { return [c.ID, c.NOMBRE]; }), dato(c0, 'ID_CONTRAPARTE'), '—')) + '</div>') +
          campo('Enlace al PDF', inp('f-url', f ? f.ARCHIVO_URL : '', 'url'), 'Por ahora, su enlace (Drive). Subirlo desde aquí llega con el almacén de archivos.'),
          'Guardar la factura', function () {
            if (f) return T.actualizar('FACTURAS', f.ID, { ARCHIVO_URL: val('f-url') }).then(function () { return refrescarCuentas().catch(nada); }).then(function () { return 'Guardado'; });
            var total = num(val('f-total'));
            if (isNaN(total)) throw new Error('Escribe el total.');
            var mov = varios ? val('f-cargo') : c0 ? c0.ID_MOVIMIENTO : '';
            return T.crear('FACTURAS', { TIPO: val('f-tipo'), NUMERO: val('f-num'), FECHA: val('f-fecha'), ID_CONTRAPARTE: val('f-ctr'), BASE: sinIva(total, val('f-iva')), TIPO_IVA: val('f-iva'),
              ARCHIVO_URL: val('f-url'), ESTADO: mov ? 'Pagada' : 'Pendiente' }).then(function (r) { return mov ? T.actualizar('MOVIMIENTOS', mov, { ID_FACTURA: r.ID || r.id }) : null; })
              .then(function () { return refrescarCuentas().catch(nada); }).then(function () { return 'Guardada'; });
          }, varios ? function () {
            vent.onchange = function (e) {
              if (e.target.id !== 'f-cargo') return;
              var c = cargos.filter(function (x) { return x.ID_MOVIMIENTO === e.target.value; })[0];
              vent.querySelector('#f-fecha').value = String(c.FECHA).slice(0, 10); vent.querySelector('#f-total').value = c.TOTAL; vent.querySelector('#f-iva').value = ivaDe(c); vent.querySelector('#f-ctr').value = c.ID_CONTRAPARTE || '';
            };
          } : null);
      }
      /** T1115 · «No hace falta» la factura (de este cargo o, con «Siempre», de ninguno de su proveedor), con «Deshacer»; sin como, se vuelve a pedir. */
      function sinFactura(mov, como, nombre) {
        return llamar('economia_sin_factura', { movimiento: mov, como: como || null }).then(function () {
          if (como) ctx.aviso(como === 'Siempre' ? nombre + ' ya no pide factura' : 'Esta factura ya no se pide', function () { sinFactura(mov, '', nombre); });
          else ctx.aviso('La factura vuelve a Pendientes');
          pintar();
        }, function (e) { ctx.aviso(limpio(e)); });
      }
      /** T1115 · Una factura emitida ya cobrada, con «Deshacer». No apunta dinero: el cobro de un equipo va en Equipos. */
      function cobrada(id, ya) {
        return T.actualizar('FACTURAS', id, { ESTADO: ya ? 'Pagada' : 'Pendiente' }).then(function () { return refrescarCuentas().catch(nada); }).then(function () {
          if (ya) ctx.aviso('Factura pagada', function () { cobrada(id, false); }); else ctx.aviso('La factura vuelve a Pendientes');
          pintar();
        }, function (e) { ctx.aviso(limpio(e)); pintar(); });
      }
      function guardarCategorias(b) {
        var l = [].map.call(cuerpo.querySelectorAll('[data-poner-cat]'), function (x) { return [x.getAttribute('data-poner-cat'), x.value]; }).filter(function (x) { return x[1]; });
        if (!l.length) { ctx.aviso('Elige al menos una categoría.'); return; }
        b.disabled = true;
        // De una en una: si alguna falla, las de antes quedan guardadas y se dice.
        var n = 0, fallo = '';
        l.reduce(function (p, x) { return p.then(function () { return T.actualizar('MOVIMIENTOS', x[0], { ID_CATEGORIA: x[1] }).then(function () { n++; if (S.cats) delete S.cats[x[0]]; }); }); }, Promise.resolve())
          .catch(function (e) { fallo = limpio(e); }).then(function () { return refrescarCuentas().catch(nada); })
          .then(function () { ctx.aviso(fallo || (n === 1 ? 'Categoría guardada' : n + ' categorías guardadas')); pintar(); });
      }
      function formPagarStaff(x, de) {
        formulario('Pagar a ' + x.APODO, de ? 'Se le deben ' + euros(de === 'Arbitraje' ? x.DEBE_ARBITRAJE : x.DEBE_GESTION) + ' de ' + de.toLowerCase() : '',
          (de ? '' : campo('De qué', sel('f-de', ['Arbitraje', 'Gestión'], 'Arbitraje'))) +
          '<div class="aj5-dos">' + campo('Importe', importeIn('f-imp', de ? (de === 'Arbitraje' ? x.DEBE_ARBITRAJE : x.DEBE_GESTION) : ''), 'Si es más, sale como adelanto.') + campo('Fecha', inp('f-fecha', hoy(), 'date')) + '</div>' +
          campo('Sale de', sel('f-cuenta', opcCuentas(), banco())),
          'Pagar', function () {
            return llamar('economia_pagar_staff', { staff: x.ID_STAFF, de: de || val('f-de'), cuenta: val('f-cuenta'), importe: num(val('f-imp')), fecha: val('f-fecha') }).then(function () { return 'Pagado'; });
          });
      }
      function formPoner(catId, compId) {
        var p = T.filas('PRESUPUESTOS').filter(function (y) { return y.ID_TEMPORADA === S.temp && y.ID_CATEGORIA === catId && String(y.ID_COMPETICION || '') === compId; })[0];
        formulario('Presupuesto de ' + cat(catId), (compId ? comp(compId) : 'General') + ', temporada ' + M.temp.NOMBRE, campo('Previsto (sin IVA)', importeIn('f-imp', p ? p.IMPORTE : '')),
          'Guardar el presupuesto', function () {
            var v = num(val('f-imp'));
            var h = isNaN(v) || v === 0 ? (p ? T.borrar('PRESUPUESTOS', p.ID) : Promise.resolve())
              : p ? T.actualizar('PRESUPUESTOS', p.ID, { IMPORTE: v }) : T.crear('PRESUPUESTOS', { ID_TEMPORADA: S.temp, ID_COMPETICION: compId, ID_CATEGORIA: catId, IMPORTE: v });
            return h.then(function () { return refrescarCuentas().catch(nada); }).then(function () { return 'Guardado'; });
          });
      }
      function form303(x) {
        formulario('El 303 de ' + x.TRIMESTRE, 'Lo que dice el modelo, para ver si cuadra con los movimientos.',
          '<div class="aj5-dos">' + campo('Base', importeIn('f-b', x.BASE_303)) + campo('Devengado', importeIn('f-dv', x.DEVENGADO_303)) + '</div>' +
          '<div class="aj5-dos">' + campo('Deducible', importeIn('f-dd', x.DEDUCIBLE_303)) + campo('Resultado', inp('f-r', x.RESULTADO_303, 'number', ' step="0.01" inputmode="decimal"')) + '</div>' +
          '<div class="aj5-dos">' + campo('Compensado', importeIn('f-c', x.COMPENSADO_303)) + campo('A ingresar', inp('f-a', x.A_INGRESAR_303, 'number', ' step="0.01" inputmode="decimal"')) + '</div>' +
          campo('De dónde sale', inp('f-fuente', x.FUENTE, 'text', ' placeholder="La gestoría, el borrador…"')) + campo('Enlace al 303', inp('f-doc', x.DOCUMENTOS, 'url')) + campo('Notas', inp('f-notas', x.NOTAS)),
          'Guardar el 303', function () {
            var n = function (id) { var v = num(val(id)); return isNaN(v) ? '' : v; };
            var c = { BASE_303: n('f-b'), DEVENGADO_303: n('f-dv'), DEDUCIBLE_303: n('f-dd'), RESULTADO_303: n('f-r'), COMPENSADO_303: n('f-c'), A_INGRESAR_303: n('f-a'),
              FUENTE: val('f-fuente'), DOCUMENTOS: val('f-doc'), NOTAS: val('f-notas') };
            var h = x.ID_IVA ? T.actualizar('IVA_TRIMESTRES', x.ID_IVA, c) : T.crear('IVA_TRIMESTRES', Object.assign({ INICIO: x.INICIO }, c));
            return h.then(function () { return refrescarCuentas(['IVA_TRIMESTRES', 'ECONOMIA_IVA']).catch(nada); }).then(function () { return 'Guardado'; });
          });
      }
      function formRepartir() {
        ctx.llamar('economia_reparto', [{ temporada: S.temp }]).then(function (r) {
          var l = (r && r.propuesta) || [];
          formulario('Repartir beneficios', 'Temporada ' + M.temp.NOMBRE + ': beneficio de ' + euros(r.beneficio) + ', ya repartido ' + euros(r.repartido) + ', queda ' + euros(r.queda),
            (l.length ? l.map(function (p, i) { return campo(texto(p.nombre), importeIn('f-r-' + i, p.importe)); }).join('') : '<p class="aj5-nota">No hay socios con acceso: dalos de alta en Ajustes › Personas.</p>') +
            campo('Sale de', sel('f-cuenta', opcCuentas(), banco())) + '<p class="aj5-nota">Un movimiento por socio, de esta temporada aunque se pague en la siguiente. No cuenta como gasto.</p>',
            'Repartir', function () {
              var rep = l.map(function (p, i) { return { nombre: p.nombre, importe: num(val('f-r-' + i)) }; }).filter(function (p) { return p.importe > 0; });
              return llamar('economia_repartir', { temporada: S.temp, repartos: rep, cuenta: val('f-cuenta') }).then(function () { return 'Repartido'; });
            });
        }, function (e) { ctx.aviso(limpio(e)); });
      }


      /* ---------- T1052 · traer el extracto del banco ---------- */

      /** Paso 1: el archivo del banco (Excel o CSV) o las líneas pegadas. Lo lee la pantalla y la base dice qué propone. */
      function formTraer() {
        var ult = M.ext.reduce(function (a, x) { return String(x.FECHA) > a ? String(x.FECHA).slice(0, 10) : a; }, '');
        formulario('Traer el extracto', 'Paso 1 de 2: el archivo del banco',
          '<label class="u-campo ec5-soltar">' + ICO_SUBIR + '<span><b>Elige el archivo de Santander (o arrástralo aquí)</b><small>En Santander Empresas: la cuenta › Movimientos › el botón TXT (o el Excel). Puede ser de cualquier fecha: lo que ya está no entra otra vez.</small>' +
            '<em id="f-archivo-n"></em></span><input id="f-archivo" type="file" accept=".xlsx,.csv,.txt,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv"></label>' +
          (ult ? '<p class="aj5-nota">Lo último del banco que se trajo es del <b>' + fecha(ult) + '</b>: baja desde ese día.</p>' : '<p class="aj5-nota">Es la primera vez: trae el extracto desde el primer día que no esté apuntado a mano.</p>') +
          campo('O pega las líneas del extracto', '<textarea id="f-pega" rows="5" placeholder="dd/mm/aaaa   Concepto   Importe   Saldo"></textarea>', 'Copiadas de la web del banco: la fecha, el concepto, el importe y el saldo de cada una.'),
          'Leer el extracto', function () {
            var a = vent.querySelector('#f-archivo').files[0], pega = val('f-pega');
            if (!a && !pega) throw new Error('Elige el archivo del banco o pega sus líneas.');
            var filas = a ? (/\.(csv|txt)$/i.test(a.name) ? a.text().then(filasDeTexto) : a.arrayBuffer().then(function (b) { return filasXlsx(b, inflar); })) : Promise.resolve(filasDeTexto(pega));
            return filas.then(function (fs) {
              var r = lineasExtracto(fs);
              if (r.error) throw new Error(r.error);
              return ctx.llamar('economia_extracto_leer', [{ cuenta: null, lineas: r.lineas }]);
            }).then(function (d) {
              if (!d.nuevas) { S.ext = null; return 'Todo lo de este extracto ya estaba (' + d.lineas.length + (d.lineas.length === 1 ? ' línea' : ' líneas') + ').'; }
              var dec = {};
              d.lineas.forEach(function (l) { if (!l.ya) dec[l.n] = hacerDePropuesta(l.propuesta); });
              S.ext = { d: d, dec: dec, ya: false }; S.hecho = null; S.sel = '';
              return '';
            });
          }, function () {
            var i = vent.querySelector('#f-archivo');
            i.onchange = function () { vent.querySelector('#f-archivo-n').textContent = i.files[0] ? i.files[0].name : ''; };
          });
      }
      function inflar(bytes) {
        if (typeof DecompressionStream === 'undefined') return Promise.reject(new Error('Este navegador no abre el Excel: copia las líneas y pégalas.'));
        return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer().then(function (b) { return new Uint8Array(b); });
      }
      function equipoExt(ie) { return (S.ext && S.ext.d.equipos || []).filter(function (e) { return e.ie === ie; })[0]; }
      /** Lo que se hará con una línea, en palabras: [lo que manda, el detalle]. */
      function decEnPalabras(h, eqs) {
        if (!h) return ['', ''];
        if (h.devolucion) { var gd = M.movs.filter(function (x) { return x.ID === h.devolucion.gasto; })[0]; return ['Devolución de ' + (gd ? gd.CONCEPTO : h.devolucion.gasto), 'Resta de ese gasto']; }
        if (h.cobro) { var e = (eqs || []).filter(function (x) { return x.ie === h.cobro.ie; })[0]; return ['Cobro de ' + (e ? e.nombre : h.cobro.ie), e ? e.competicion : '']; }
        var x = h.movimiento;
        if (x.tipo === 'Interno') return [x.concepto || 'Entre cuentas', (x.otra_cuenta ? 'Entre cuentas: ' + cue(x.otra_cuenta) : 'Entre cuentas')];
        return [x.concepto || '', [cat(x.categoria), comp(x.competicion === 'General' ? '' : x.competicion), x.tipo_iva && x.tipo_iva !== '0%' ? 'IVA ' + x.tipo_iva : ''].filter(String).join(', ')]; // T1006: dicho, sin «·»
      }
      /** Paso 2: el repaso. Lo que no reconoce arriba; lo que propone, con su porqué; lo que ya estaba, plegado. */
      function htmlExtracto() {
        var d = S.ext.d, dec = S.ext.dec, ls = d.lineas, nuevas = ls.filter(function (l) { return !l.ya; });
        var desde = ls.reduce(function (a, l) { return !a || l.fecha < a ? l.fecha : a; }, ''), hasta = ls.reduce(function (a, l) { return l.fecha > a ? l.fecha : a; }, '');
        var despues = Number(d.saldo_antes) + nuevas.reduce(function (a, l) { return a + Number(l.importe); }, 0);
        var dif = d.saldo_extracto == null ? null : Math.round((Number(d.saldo_extracto) - despues) * 100) / 100, cuadra = dif === 0;
        var apuntar = nuevas.filter(function (l) { return dec[l.n]; }).length;
        var cab = '<div class="ec5-ext-cab"><h3>Extracto de ' + texto(d.nombre) + ' del ' + fecha(desde) + ' al ' + fecha(hasta) + '</h3>' +
          '<p class="aj5-nota">Paso 2 de 2: repasa lo que propone y apúntalo. Lo que dejes para más tarde espera en Pendientes.</p></div>';
        var cif = '<div class="ec5-cif ec5-ext-cif">' +
          '<div class="ec5-prota' + (cuadra || dif == null ? '' : ' ec5-peor') + '"><small>' + (dif == null || cuadra ? 'El banco, después de traerlo' : 'El banco no cuadra') + '</small><b>' + euros(despues) + '</b><em>' +
            (dif == null ? 'El extracto no trae el saldo' : cuadra ? 'Igual que el saldo del extracto' : 'El extracto dice ' + euros(d.saldo_extracto) + ': ' + (dif > 0 ? 'faltan ' : 'sobran ') + euros(Math.abs(dif))) + '</em></div>' +
          '<div><small>Nuevas</small><b>' + nuevas.length + '</b><em>' + apuntar + ' se apuntan y ' + (nuevas.length - apuntar) + ', para más tarde</em></div>' +
          '<div><small>Entra</small><b class="ec5-sube">' + euros(d.entra, { signo: true }) + '</b><em>&nbsp;</em></div>' +
          '<div><small>Sale</small><b>' + euros(d.sale) + '</b><em>&nbsp;</em></div></div>' +
          (dif != null && !cuadra ? '<div class="aj5-toca"><span><b>Falta algo del banco por apuntar, o sobra.</b>Suele ser un pago del banco apuntado a mano con otro importe o en otra cuenta, o uno borrado. Puedes apuntarlo igual y buscarlo después.</span></div>' : '');
        var grupos = [
          { titulo: 'Para más tarde: esperarán en Pendientes', filas: nuevas.filter(function (l) { return !dec[l.n]; }) },
          { titulo: 'Se apuntan', filas: nuevas.filter(function (l) { return dec[l.n]; }) },
          { titulo: 'Ya estaban: no se apuntan otra vez', filas: S.ext.ya ? ls.filter(function (l) { return l.ya; }) : [], plegado: ls.some(function (l) { return l.ya; }) && !S.ext.ya }
        ];
        var nYa = ls.filter(function (l) { return l.ya; }).length;
        var t = '<div class="aj5-lista"><table class="u-tabla aj5-t ec5-t ec5-o3 ec5-ext"><thead><tr><th>Cuándo</th><th>Del banco y lo que se apunta</th><th class="num">Importe</th><th></th></tr></thead><tbody>' +
          grupos.map(function (g) {
            if (!g.filas.length && !g.plegado) return '';
            return '<tr class="aj5-grp"><td colspan="4">' + texto(g.titulo) + (g.plegado || g.filas.length && g.titulo.indexOf('Ya') === 0 ? ' (' + nYa + ') <button type="button" class="u-btn u-btn-texto" data-ext-ya>' + (S.ext.ya ? 'Ocultar las que ya estaban' : 'Ver las que ya estaban') + '</button>' : '') + '</td></tr>' +
              g.filas.map(function (l) {
                var h = dec[l.n], p = l.propuesta || {}, w = decEnPalabras(h, d.equipos);
                // El porqué: el de la propuesta si sigue como estaba; «Cambiado a mano» si no; sin propuesta, por qué no la hay.
                var comoPropuso = h && p.como && JSON.stringify(h) === JSON.stringify(hacerDePropuesta(p));
                var porque = l.ya ? '' : comoPropuso ? 'Por ' + texto(p.porque) + (p.nota ? '. <i class="' + (p.aviso ? 'ec5-falta' : '') + '">' + texto(p.nota) + '</i>' : '') :
                  h ? 'Cambiado a mano' : texto(p.porque || '');
                return '<tr><td><b>' + fecha(l.fecha, true) + '</b></td><td>' + (h ? '<b>' + texto(w[0]) + '</b><span class="ec5-banco">' + texto(l.concepto) + '</span>' + (w[1] ? '<small>' + texto(w[1]) + '</small>' : '') : '<b class="ec5-banco-b">' + texto(l.concepto) + '</b>') +
                  (porque ? '<small class="ec5-porque">' + porque + '</small>' : '') + '</td>' +
                  '<td class="num' + (l.importe > 0 ? ' ec5-sube' : '') + '">' + euros(l.importe, { signo: l.importe > 0 }) + '</td>' +
                  '<td>' + (l.ya ? '' : '<button type="button" class="u-btn u-btn-texto" data-ext-n="' + l.n + '">' + (h ? 'Cambiar a qué va' : 'Elegir a qué va') + '</button>') + '</td></tr>';
              }).join('');
          }).join('') + '</tbody></table></div>';
        var pie = '<div class="ec5-ext-pie"><span class="aj5-nota">Se apuntan ' + apuntar + ' en ' + texto(d.nombre) + (nuevas.length - apuntar ? '; ' + (nuevas.length - apuntar) + ' esperarán en Pendientes' : '') + '.</span>' +
          '<button type="button" class="u-btn" data-ext-cancelar>Cancelar</button><button type="button" class="u-btn u-btn-accion" data-ext-apuntar>' + (apuntar ? 'Apuntar ' + (nuevas.length === 1 ? 'la línea' : 'las ' + nuevas.length) : 'Dejarlas para más tarde') + '</button></div>';
        return cab + cif + t + pie;
      }
      /** A qué va una línea del banco: más tarde, el cobro de un equipo o apuntarla (con el formulario de Apuntar, ya rellenado). */
      function formLinea(l, eqs, propuesta, actual, alElegir, conMasTarde) {
        var ent = Number(l.importe) > 0, devs = ent ? gastosDevolucion(M.movs, Number(l.importe), l.fecha, function (m) { return seDevuelve(m, NOMBRES.cat(m.ID_CATEGORIA), M.ix.fac[m.ID_FACTURA]); }) : [], cobro = actual && actual.cobro ? 'ie:' + actual.cobro.ie : '';
        var ops = (conMasTarde ? '<option value="">Más tarde (espera en Pendientes)</option>' : '') +
          (ent && eqs.length ? '<optgroup label="Cobro de un equipo">' + opciones(eqs.map(function (e) { return ['ie:' + e.ie, e.nombre + ' (' + e.competicion + (Number(e.debe) > 0 ? ', debe ' + euros(e.debe) : '') + ')']; }), cobro) + '</optgroup>' : '') +
          (devs.length ? '<optgroup label="Devolución de un gasto">' + opciones(devs.map(function (x) { var q = dicho(x.m); return ['dev:' + x.m.ID, q.quien + (x.m.CONCEPTO && x.m.CONCEPTO !== q.quien ? ', ' + x.m.CONCEPTO : '') + ' (' + fecha(x.m.FECHA, true) + ', ' + euros(x.queda) + ')']; }), actual && actual.devolucion ? 'dev:' + actual.devolucion.gasto : '') + '</optgroup>' : '') +
          '<option value="mov"' + (actual && actual.movimiento ? ' selected' : '') + '>Apuntarlo como ' + (ent ? 'ingreso' : 'gasto') + ' o entre cuentas…</option>';
        formulario('¿A qué va?', euros(l.importe, { signo: ent }) + ' del ' + fecha(l.fecha || l.FECHA),
          '<p class="ec5-banco">' + texto(l.concepto) + '</p>' + campo('Va a', '<select id="f-va">' + ops + '</select>', ent ? 'Un cobro de un equipo se reparte solo entre su señal, la inscripción y las camisetas. Una devolución resta de su gasto.' : ''),
          'Guardar a qué va', function () {
            var v = val('f-va');
            if (v.indexOf('ie:') === 0) return alElegir({ cobro: { ie: v.slice(3) } });
            if (v.indexOf('dev:') === 0) return alElegir({ devolucion: { gasto: v.slice(4) } });
            if (v !== 'mov') return alElegir(null);
            var x = actual && actual.movimiento || (propuesta && propuesta.como === 'movimiento' ? hacerDePropuesta(propuesta).movimiento : {});
            var tipo = x.tipo || (ent ? 'Ingreso' : 'Gasto'), otra = x.otra_cuenta || '';
            setTimeout(function () {
              formMovimiento(null, { titulo: 'Apuntar del banco', sub: l.concepto, boton: 'Listo', fijo: true,
                pre: { tipo: tipo, concepto: x.concepto || '', fecha: String(l.fecha).slice(0, 10), total: Math.abs(Number(l.importe)), iva: x.tipo_iva, categoria: x.categoria, contraparte: x.contraparte,
                  competicion: x.competicion, cuenta: tipo === 'Interno' && ent ? otra : banco(), destino: tipo === 'Interno' && !ent ? otra : banco(), notas: x.notas },
                guardar: function (y) {
                  if ((y.tipo === 'Ingreso' && !ent) || (y.tipo === 'Gasto' && ent)) throw new Error(ent ? 'Esto entra en el banco: es un ingreso o entre cuentas.' : 'Esto sale del banco: es un gasto o entre cuentas.');
                  var mv = { tipo: y.tipo, concepto: y.concepto, tipo_iva: y.tipo_iva, notas: y.notas || undefined };
                  if (y.tipo === 'Interno') {
                    mv.otra_cuenta = ent ? y.cuenta : y.destino;
                    if ((ent ? y.destino : y.cuenta) !== banco()) throw new Error(ent ? 'Lo que entra va a ' + cue(banco()) + ': elige de qué cuenta viene.' : 'Sale de ' + cue(banco()) + ': elige a qué cuenta va.');
                    if (!mv.otra_cuenta || mv.otra_cuenta === banco()) throw new Error(ent ? 'Di de qué cuenta viene.' : 'Di a qué cuenta va.');
                  } else {
                    if (!y.categoria) throw new Error('Elige una categoría de ' + (y.tipo === 'Ingreso' ? 'ingreso' : 'gasto') + '.');
                    if (!y.competicion) throw new Error('Di de qué competición es, o «General».');
                    if (!y.contraparte && !y.contraparte_nueva) throw new Error('Di quién ' + (y.tipo === 'Ingreso' ? 'paga' : 'cobra') + '.');
                    Object.assign(mv, { categoria: y.categoria, competicion: y.competicion, contraparte: y.contraparte, contraparte_nueva: y.contraparte_nueva, factura: y.factura || undefined });
                  }
                  return alElegir({ movimiento: mv });
                } });
            }, 0);
            return '';
          });
      }
      /** Lo que acaba de traerse: cuántas, cómo queda el banco y deshacerlo. */
      function htmlHecho() {
        var h = S.hecho;
        if (!h) return '';
        var dif = h.saldo_extracto == null ? null : Math.round((Number(h.saldo_extracto) - Number(h.saldo)) * 100) / 100;
        return '<div class="aj5-toca aj5-toca-ok"><span><b>Apuntadas ' + h.apuntadas + ' líneas del extracto' + (h.esperan ? '; ' + h.esperan + ' esperan en Pendientes' : '') + '.</b>' +
          (dif == null ? 'El banco da ' + euros(h.saldo) + '.' : dif === 0 ? 'El banco da ' + euros(h.saldo) + ', como el extracto.' : 'El banco da ' + euros(h.saldo) + ' y el extracto ' + euros(h.saldo_extracto) + '.') + '</span>' +
          '<button type="button" class="u-btn u-btn-texto" data-ext-deshacer>Deshacer este extracto</button></div>';
      }
      /** Las líneas del banco que esperan: arriba de Movimientos, cada una con «Apuntar». */
      function htmlEsperan() {
        var ls = M.extPend;
        if (!ls.length) return '';
        return '<div class="aj5-lista ec5-esperan"><table class="u-tabla aj5-t ec5-t ec5-ext"><tbody><tr class="aj5-grp"><td colspan="4"><span class="ec5-mes"><span>Del banco, sin apuntar (' + ls.length + ')</span></span></td></tr>' +
          ls.map(function (x) {
            return '<tr><td><b>' + fecha(x.FECHA, true) + '</b></td><td><b class="ec5-banco-b">' + texto(x.CONCEPTO) + '</b><small>' + texto(conCuenta('Sin categoría', cue(x.ID_CUENTA))) + '</small></td>' +
              '<td class="num' + (Number(x.IMPORTE) > 0 ? ' ec5-sube' : '') + '">' + euros(x.IMPORTE, { signo: Number(x.IMPORTE) > 0 }) + '</td>' +
              '<td><button type="button" class="u-btn" data-ext-linea="' + texto(x.ID) + '">Apuntar el movimiento</button></td></tr>';
          }).join('') + '</tbody></table></div>';
      }
      /** Apunta una línea que esperaba: los equipos (y lo que propondría) los da la base, como al traerla. */
      function completarLinea(x) {
        var l = { fecha: String(x.FECHA).slice(0, 10), concepto: x.CONCEPTO, importe: Number(x.IMPORTE), saldo: x.SALDO == null || x.SALDO === '' ? null : Number(x.SALDO) };
        ctx.llamar('economia_extracto_leer', [{ cuenta: x.ID_CUENTA, lineas: [l] }]).then(function (d) {
          formLinea(l, d.equipos || [], null, null, function (h) {
            if (!h) return '';
            return llamar('economia_extracto_completar', { linea: x.ID, hacer: h }).then(function () { return 'Apuntado'; });
          }, false);
        }, function (e) { ctx.aviso(limpio(e)); });
      }

      /* ---------- eventos ---------- */

      function quitarFiltros() { S.f = { ftipo: S.f.ftipo }; S.busca = ''; S.sel = ''; pintar(); }
      function ir(tab, v) { S.tab = tab; if (v) S.vista[tab] = v; S.sel = ''; guardarLocal('tab', tab); (tab === 'movimientos' || tab === 'caja' ? leerMovimientos() : Promise.resolve()).then(pintar, sinMovimientos); }
      el.addEventListener('click', function (e) {
        var t = e.target, b;
        if (t.closest('[data-cerrar]') && velo.contains(t)) { cerrar(); return; }
        if (t === velo) { cerrar(); return; }
        if (velo.contains(t)) {
          if (t.closest('[data-quitar-todo]')) { cerrar(); quitarFiltros(); } else if (t.closest('[data-extracto]')) formTraer();
          return;
        }
        if ((b = t.closest('[data-tab]'))) { ir(b.getAttribute('data-tab')); return; }
        if ((b = t.closest('[data-vista]'))) { S.vista[S.tab] = b.getAttribute('data-vista'); S.sel = ''; pintar(); return; }
        if (t.closest('#ec-filtros')) { formFiltros(); return; }
        if (t.closest('[data-quitar-temp]')) { ponerTemp(''); return; }
        if (t.closest('[data-quitar-todo]')) { quitarFiltros(); return; }
        if ((b = t.closest('[data-quitar]'))) { var kq = b.getAttribute('data-quitar'); delete S.f[kq]; if (kq === 'categorias') { delete S.f.staff; delete S.f.desde; } pintar(); return; }
        if ((b = t.closest('[data-v]'))) { S.f.v = b.getAttribute('data-v'); S.sel = ''; pintar(); return; }
        if ((b = t.closest('[data-abre]'))) { var ka = b.getAttribute('data-abre'); S.abiertas[ka] = b.getAttribute('aria-expanded') !== 'true'; if (!S.abiertas[ka]) S.sel = ''; pintar(); return; }
        // T1115 · Lo que se resuelve desde Pendientes o la ficha de un movimiento.
        if ((b = t.closest('[data-subir-de]'))) {
          var ids = b.getAttribute('data-subir-de').split(','), cs = M.pend.filter(function (p) { return p.QUE === 'Sin factura' && ids.indexOf(p.ID_MOVIMIENTO) >= 0; });
          // T1214 · Desde Gestoría, también la de uno que Pendientes ya no pide.
          if (!cs.length) cs = M.movs.filter(function (x) { return ids.indexOf(x.ID) >= 0; }).map(function (x) { var tt = conIva(x.BASE, x.TIPO_IVA); return { ID_MOVIMIENTO: x.ID, NOMBRE: x.CONCEPTO, FECHA: x.FECHA, TOTAL: tt, IVA: red(tt - num(x.BASE)), ID_CONTRAPARTE: x.ID_CONTRAPARTE }; });
          if (cs.length) formRecibida(null, cs); return;
        }
        if ((b = t.closest('[data-sin-factura]'))) { var sf = b.getAttribute('data-sin-factura').split('|'); b.disabled = true; sinFactura(sf[0], sf[1], sf.slice(2).join('|')); return; }
        if ((b = t.closest('[data-cobrada]'))) { b.disabled = true; cobrada(b.getAttribute('data-cobrada'), true); return; }
        if ((b = t.closest('[data-poner-pdf]'))) { var fpdf = M.ix.fac[b.getAttribute('data-poner-pdf')]; if (fpdf) formRecibida(fpdf); return; }
        if ((b = t.closest('[data-guardar-cats]'))) { guardarCategorias(b); return; }
        if ((b = t.closest('[data-trim]'))) { S.trim = b.getAttribute('data-trim'); ir('gestoria'); return; }
        if ((b = t.closest('[data-borrar-dev]'))) { b.disabled = true; borrarDevolucion(b.getAttribute('data-borrar-dev')); return; }
        if (t.closest('[data-nr]')) return;
        if (t.closest('#ec-mas')) { leerMovimientos().then(function () { formMovimiento(null); }); return; }
        if ((b = t.closest('[data-ir]'))) { var p = b.getAttribute('data-ir').split('|'); ir(p[0], p[1]); return; }
        // T1052 · El extracto del banco.
        if (t.closest('[data-extracto]')) { formTraer(); return; }
        if (t.closest('[data-ext-ya]')) { S.ext.ya = !S.ext.ya; pintar(); return; }
        if (t.closest('[data-ext-cancelar]')) { S.ext = null; pintar(); return; }
        if ((b = t.closest('[data-ext-n]'))) {
          var ln = Number(b.getAttribute('data-ext-n')), le = S.ext.d.lineas.filter(function (x) { return x.n === ln; })[0];
          formLinea(le, S.ext.d.equipos || [], le.propuesta, S.ext.dec[ln], function (h) { S.ext.dec[ln] = h; return ''; }, true);
          return;
        }
        if ((b = t.closest('[data-ext-apuntar]'))) {
          var ex = S.ext, lin = ex.d.lineas.filter(function (x) { return !x.ya; }).map(function (x) { return { fecha: x.fecha, concepto: x.concepto, importe: x.importe, saldo: x.saldo, hacer: ex.dec[x.n] || null }; });
          b.disabled = true;
          llamar('economia_extracto_apuntar', { cuenta: ex.d.cuenta, lineas: lin, saldo_extracto: ex.d.saldo_extracto }).then(function (r) {
            S.ext = null; S.hecho = r; leerMovimientos().then(pintar, sinMovimientos);
          }, function (er) { b.disabled = false; ctx.aviso(limpio(er)); });
          return;
        }
        if ((b = t.closest('[data-ext-linea]'))) { var xl = M.ext.filter(function (x) { return x.ID === b.getAttribute('data-ext-linea'); })[0]; if (xl) completarLinea(xl); return; }
        if (t.closest('[data-ext-deshacer]') && S.hecho) {
          var hc = S.hecho;
          UN.confirmar({ titulo: '¿Deshacer el extracto?', texto: 'Se quitan sus ' + hc.nuevas + (hc.nuevas === 1 ? ' línea' : ' líneas') + ': sus movimientos quedan borrados y sus cobros, anulados, con el motivo. Después puedes traerlo otra vez.',
            accion: 'Deshacer el extracto', hacer: function () { return llamar('economia_extracto_deshacer', { traido: hc.traido }).then(function () { S.hecho = null; return 'Extracto deshecho'; }); },
            hecho: function (msg) { cerrar(); if (msg) ctx.aviso(msg); leerMovimientos().then(pintar, sinMovimientos); } });
          return;
        }
        // T0306 · El Histórico: elegir temporada en un gráfico y ver en € o en %.
        if ((b = t.closest('[data-hsel]'))) { S.hsel = b.getAttribute('data-hsel'); pintar(); return; }
        // T1053 · Ligas › Todas: elegir una temporada en el gráfico.
        if ((b = t.closest('[data-lt]'))) { S.lt = b.getAttribute('data-lt'); S.sel = ''; pintar(); return; }
        if ((b = t.closest('[data-hmodo]'))) { S.hmodo = b.getAttribute('data-hmodo'); pintar(); return; }
        if ((b = t.closest('[data-partida]'))) { var k = b.getAttribute('data-partida'); S.abiertas[k] = !S.abiertas[k]; pintar(); return; }
        if ((b = t.closest('[data-de-comp]'))) { // T1192 · una competición: su resumen; los gastos generales, sus movimientos
          var dc = b.getAttribute('data-de-comp');
          if (dc !== '-') { S.comp = dc; pintar(); window.scrollTo(0, 0); return; }
          S.f = { competicion: '-', desde: 1 }; S.busca = ''; ir('movimientos', 'Movimientos'); return;
        }
        if ((b = t.closest('[data-cat]'))) { S.f = { categorias: [b.getAttribute('data-cat')], competicion: S.comp, desde: 1 }; S.busca = ''; ir('movimientos', 'Movimientos'); return; }
        if (t.closest('[data-quitar-desde]')) { S.f = {}; ir('resumen'); return; }
        if ((b = t.closest('[data-ftipo]'))) { S.f.ftipo = b.getAttribute('data-ftipo'); S.sel = ''; pintar(); return; }
        if ((b = t.closest('[data-sel-pres]'))) { S.sel = b.getAttribute('data-sel-pres'); pintar(); return; }
        if ((b = t.closest('[data-ir-mov]'))) { var id = b.getAttribute('data-ir-mov'); S.f = {}; S.busca = ''; S.tab = 'movimientos'; S.vista.movimientos = 'Movimientos'; S.sel = id;
          // De otra temporada: se mira la suya.
          var pm = M.pend.filter(function (x) { return x.ID_MOVIMIENTO === id; })[0]; if (pm && pm.ID_TEMPORADA) S.temp = pm.ID_TEMPORADA;
          leerMovimientos().then(pintar, sinMovimientos); return; }
        if ((b = t.closest('[data-ir-fac]'))) { var f0 = M.ix.fac[b.getAttribute('data-ir-fac')]; S.tab = 'movimientos'; S.vista.movimientos = 'Facturas'; S.f.ftipo = f0 ? f0.TIPO : 'Emitida'; S.sel = f0 ? f0.ID : ''; pintar(); return; }
        if ((b = t.closest('[data-emitir]'))) { formEmitir(b.getAttribute('data-emitir')); return; }
        if ((b = t.closest('[data-pagar-fac]'))) {
          var fp = M.ix.fac[b.getAttribute('data-pagar-fac')];
          leerMovimientos().then(function () { formMovimiento(null, { pre: { iva: fp ? fp.TIPO_IVA : undefined } }); if (fp) { var s1 = vent.querySelector('#f-fac'); if (s1) s1.value = fp.ID; var tt = vent.querySelector('#f-total'); if (tt) tt.value = conIva(fp.BASE, fp.TIPO_IVA);
            var cc = vent.querySelector('#f-ctr'); if (cc) cc.value = fp.ID_CONTRAPARTE; var co = vent.querySelector('#f-concepto'); if (co) co.value = (fp.TIPO === 'Ticket' ? 'Ticket ' : 'Factura ') + fp.NUMERO; } });
          return;
        }
        if ((b = t.closest('[data-sel]'))) { S.sel = b.getAttribute('data-sel'); pintar(); if (window.innerWidth < 900 && !(ctx.disenoNuevo && window.innerWidth < 700)) window.scrollTo(0, 0); return; }
        if (t.closest('[data-volver]')) { S.sel = ''; pintar(); return; }
        if (t.closest('[data-repartir]')) { formRepartir(); return; }
        if ((b = t.closest('[data-preparar]'))) {
          var tp = b.getAttribute('data-preparar');
          llamar('economia_preparar_presupuesto', { temporada: tp }).then(function (r) { ctx.aviso(r && r.puestas ? 'Puestas ' + r.puestas + ' partidas' : 'Nada que poner: ya estaba todo'); pintar(); }, function (er) { ctx.aviso(limpio(er)); });
          return;
        }
        if ((b = t.closest('[data-poner]'))) { formPoner(S.sel, b.getAttribute('data-poner')); return; }
        // Lo de la ficha abierta.
        var m = M.movs.filter(function (x) { return x.ID === S.sel; })[0], f = M.ix.fac[S.sel], s = M.ix.saldo[(t.closest('[data-caja]') || t.closest('[data-pasar]') || cuerpo).getAttribute('data-caja') || (t.closest('[data-pasar]') || cuerpo).getAttribute('data-pasar') || S.sel];
        var st = M.staff.filter(function (x) { return x.ID_STAFF === S.sel; })[0], iv = S.tab === 'gestoria' ? trimElegido() : null;
        if (t.closest('[data-devuelto]') && m) { formDevuelto(m); return; }
        if (t.closest('[data-editar]') && m) { formMovimiento(m); return; }
        if (t.closest('[data-borrar]') && m) { formMotivo('¿Borrar ' + m.CONCEPTO + '?', 'Se queda, tachado, con su motivo, y no cuenta en nada. Se puede recuperar.', 'Borrar el movimiento', function (mo) { return llamar('economia_borrar', { movimiento: m.ID, motivo: mo }).then(function () { return 'Borrado'; }); }); return; }
        if (t.closest('[data-recuperar]') && m) { llamar('economia_recuperar', { movimiento: m.ID }).then(function () { ctx.aviso('Recuperado'); pintar(); }, function (er) { ctx.aviso(limpio(er)); }); return; }
        if (t.closest('[data-anular]') && f) { formMotivo('¿Anular ' + f.NUMERO + '?', 'El número se queda (la serie no tiene huecos) y sus cobros vuelven a «por emitir».', 'Anular la factura', function (mo) { return llamar('economia_anular', { factura: f.ID, motivo: mo }).then(function () { return llamar('factura', { factura: f.ID }).catch(nada); }).then(function () { return 'Anulada'; }); }); return; }
        if (t.closest('[data-devolver]') && f) { formDevolver(f); return; }
        if (t.closest('[data-ver-pdf]') && f) { verPdf(f); return; }
        if (t.closest('[data-mandar]') && f) { formMandar(f); return; }
        if (t.closest('[data-zip]') && iv) { abrirFactura({ trimestre: String(iv.INICIO).slice(0, 10) }); return; }
        if (t.closest('[data-gestoria]') && iv) { formGestoria(iv); return; }
        if (t.closest('[data-pdf]') && f) { formRecibida(f); return; }
        if (t.closest('[data-recibida]')) { formRecibida(null); return; }
        if (t.closest('[data-pasar]') && s) { llamar('economia_pasar', { cuenta: s.ID }).then(function () { ctx.aviso('Pasado al banco'); pintar(); }, function (er) { ctx.aviso(limpio(er)); }); return; }
        if ((b = t.closest('[data-resolver]')) && s) { var como = b.getAttribute('data-resolver'); llamar('economia_resolver_caja', { cuenta: s.ID, como: como }).then(function () { ctx.aviso(como === 'perdido' ? 'Dado por perdido' : 'Pasado al banco'); pintar(); }, function (er) { ctx.aviso(limpio(er)); }); return; }
        if ((b = t.closest('[data-pagar]')) && st) { formPagarStaff(st, b.getAttribute('data-pagar')); return; }
        if (t.closest('[data-303]') && iv) { form303(iv); return; }
      });
      el.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && e.target.matches && e.target.matches('tr[data-sel], tr[data-abre]')) e.target.click();
        if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('[data-lt]')) {
          e.preventDefault(); var lt = e.target.getAttribute('data-lt'); S.lt = lt; S.sel = ''; pintar();
          var col = cuerpo.querySelector('[data-lt="' + lt + '"]'); if (col) col.focus();
        }
        if (e.key === 'Escape' && velo.classList.contains('abierto')) cerrar();
      });
      el.addEventListener('input', function (e) { if (e.target.id === 'ec-busca') { S.busca = e.target.value; var pos = e.target.selectionStart; pintar(); var b = $('ec-busca'); if (b) { b.focus(); try { b.setSelectionRange(pos, pos); } catch (x) {} } } });
      el.addEventListener('change', function (e) {
        var id = e.target.id;
        if (id === 'ec-temp') { ponerTemp(e.target.value); return; }
        if (id === 'ec-trim') { S.trim = e.target.value; S.sel = ''; pintar(); return; }
        if (e.target.hasAttribute('data-nr')) { e.target.disabled = true; noRecupero(e.target.getAttribute('data-nr'), e.target.checked); return; }
        if (id === 'ec-comp') { S.comp = e.target.value; pintar(); return; }
        if (e.target.hasAttribute('data-poner-cat')) { S.cats = S.cats || {}; S.cats[e.target.getAttribute('data-poner-cat')] = e.target.value; }
      });

      var directo = ctx.enDirecto && !ctx.enDirectoTodo ? ctx.enDirecto(['movimientos', 'facturas'], function () { refrescarCuentas().then(function () { if (!velo.classList.contains('abierto')) pintar(); }, nada); }) : null;
      ctx.alCambiar(function (t) { if (t === 'ECONOMIA_IVA') vez++; if ((TABLAS.indexOf(t) >= 0 || t === 'MOVIMIENTOS' || t === 'STAFF_GANADO') && !velo.classList.contains('abierto')) pintar(); });
      T.leer(TABLAS).then(function () { preparar(); return leerMovimientos(); }).then(pintar, function (e) { cuerpo.innerHTML = vacio('No se han podido traer las cuentas', limpio(e)); });
      alCerrar = function () { if (directo) directo.cerrar(); };
    },
    cerrar: function () { if (alCerrar) alCerrar(); alCerrar = null; }
  });
})();
