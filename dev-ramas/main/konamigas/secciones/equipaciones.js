/*
 * Camisetas · plataforma de Konamigas sobre Supabase (T0822, K6) · clientes/konamigas/modulos/equipaciones de utilo-apps
 *
 * De la liga cerrada a cada jugadora con su camiseta, y el stock que cuadra con el recuento. Lo que se ve es la maqueta de la
 * operativa (T0813, parte 5, https://claude.ai/artifact/6kmLxrKs3NDVgTaXd6CXHQ), aprobada por Javi el 04/12/2026; lo que no
 * estaba en ella sigue su estilo y PROTOCOLO_DISENO, y va apuntado para revisar (CLAUDE.md del módulo). Lo que lee y llama:
 * el contrato con la base (clientes/konamigas/modulos/equipaciones/CONTRATO.md). Las cuentas del stock y de lo incluido las
 * hace la base: aquí solo se enseñan.
 * - Entregas: las cifras de arriba son el filtro y el día, la liga y el color están a la vista (T1118); cada equipo con su
 *   camiseta, lo que le falta y su próximo partido; «Piden algo» arriba (bajas por recuperar, la que no
 *   aparece, defectuosas, atrasadas, sin partido), luego lo que se entrega en su próximo partido y lo que está por pedir. Al
 *   tocarlo, sus jugadoras una por línea con el botón de lo que toca («Preparar», «Entregar»), «Entregar todo el equipo» con
 *   la lista, el pack que le queda, sus dorsales repetidos y el mensaje para la capitana. Al tocar una jugadora, la ficha de
 *   su camiseta: toda su historia (T0814) y lo que se puede hacer en cada caso (casos 33, 34 y 36). Cada marca deja «Deshacer».
 * - Stock: color a color, el cuadro dorsal-talla (en el local, libres y lo que no cuadra), sacar del local y dar las libres.
 * - Pedidos: cuándo pedir, preparar el pedido con el proveedor que hace todos los colores, el pedido para el local, y cada
 *   pedido con sus pasos (confirmar, ha llegado, incompleto), su factura, el extracto en texto y el PDF.
 * - Recuento: color a color en el móvil, con lo que dice la app al lado; lo contado se guarda en el móvil hasta aplicarlo.
 * - Diseños (T1118): cómo es la camiseta de cada modelo, montada aquí (logo, lema y sponsors en sitios fijos) o con su diseño
 *   adjunto; sale así en Equipos y en Camisetas (el dibujo, en konamigas/camiseta.js). Debajo, los colores, el catálogo de cada proveedor y el modelo y el pack de cada competición.
 * El árbitro y el gestor: «Camisetas del partido», las de sus partidos, y solo marcar la entrega (y deshacerla el mismo día).
 * Los cálculos (CALC) se prueban en node (herramientas/probar-equipaciones.js). Estilos: los de Ajustes (.aj5-*) y los suyos (.cm6-*).
 */
(function () {
  'use strict';

  var DE_SOCIO = ['CAMISETAS_EQUIPOS', 'CAMISETAS_LISTA', 'CAMISETAS_AVISOS', 'CAMISETAS_STOCK', 'CAMISETAS_PEDIDOS', 'CAMISETAS_PROVEEDORES', 'CAMISETAS_MODELOS',
    'CAMISETAS_COMPETICIONES', 'CAMISETAS_DISENOS', 'TEMPORADAS', 'COLORES', 'MODELOS', 'CATALOGO', 'PEDIDOS_LINEAS', 'FACTURAS'];
  var DE_ARBITRO = ['CAMISETAS_PARTIDO', 'CAMISETAS_DISENOS'];
  var TODO = ['CAMISETAS_EQUIPOS', 'CAMISETAS_LISTA', 'CAMISETAS_AVISOS', 'CAMISETAS_STOCK', 'CAMISETAS_PEDIDOS', 'CAMISETAS_MODELOS', 'CAMISETAS_COMPETICIONES', 'CAMISETAS_PARTIDO'];
  /** Lo que cambia en la base con cada función: se vuelve a leer al acabar. */
  var CAMBIA = {
    camisetas_marcar: TODO, camisetas_recuperar: TODO, camisetas_reponer: TODO, camisetas_talla: TODO, camisetas_dar_libres: TODO,
    camisetas_pedir: TODO.concat(['PEDIDOS_LINEAS']), camisetas_pedir_local: TODO.concat(['PEDIDOS_LINEAS']), camisetas_pedido: ['CAMISETAS_PEDIDOS', 'CAMISETAS_AVISOS', 'PEDIDOS_LINEAS', 'CAMISETAS_PROVEEDORES'],
    camisetas_recibir: TODO.concat(['PEDIDOS_LINEAS']), camisetas_pedido_resto: TODO.concat(['PEDIDOS_LINEAS']), camisetas_recuento: ['CAMISETAS_STOCK', 'CAMISETAS_MODELOS', 'CAMISETAS_AVISOS'],
    camisetas_sacar: ['CAMISETAS_STOCK', 'CAMISETAS_MODELOS'], camisetas_competicion: TODO.concat(['MODELOS', 'CAMISETAS_DISENOS']), camisetas_quitar_cambio: TODO.concat(['CAMISETAS_DISENOS'])
  };
  var TALLAS = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
  var DIAS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
  var PESTANAS = [['entregas', 'Entregas'], ['stock', 'Stock'], ['pedidos', 'Pedidos'], ['recuento', 'Recuento'], ['modelos', 'Diseños']];
  /** T1118 · Las cifras de Entregas, que son el filtro: equipos (hacer y todos) o camisetas (las demás). */
  var QUE = [['hacer', 'Equipos por hacer'], ['entregar', 'Por entregar'], ['pedir', 'Por pedir'], ['camino', 'En camino'], ['recuperar', 'Por recuperar'], ['todos', 'Todos los equipos']];
  var JUEGAN = [['', 'Cualquier día'], ['hoy', 'Juegan hoy'], ['manana', 'Juegan mañana'], ['7', 'En los próximos 7 días']];
  /** Las camisetas de cada cifra, por su QUE (CAMISETAS_LISTA). */
  var QUE_CAMS = { recuperar: ['recuperar'], no_aparece: ['no_aparece'], quitar: ['quitar'], entregar: ['preparar', 'entregar'], pedir: ['pedir'], camino: ['pedida'] };
  var SALEN = [['Regalada', 'Regalada'], ['Donada', 'Donada'], ['Perdida', 'Perdida'], ['Defectuosa', 'Defectuosa'], ['Otro', 'Otro motivo']];
  var FALTA = [['', 'No sé'], ['Perdida', 'Perdida'], ['Regalada', 'Regalada'], ['Donada', 'Donada'], ['Defectuosa', 'Defectuosa'], ['Otro', 'Otro motivo']];
  /** El color de cada estado (variables de nucleo.css): lo que espera, lo que se hace, lo hecho y lo que falla. */
  var COLOR_ESTADO = { 'Por pedir': 'pr', 'No llegó': 'bl', 'Defectuosa': 'bl', 'Pedida': 'ec', 'Por preparar': 'ec', 'Preparada': 'ec', 'Entregada': 'co', 'No aparece': 'bl', 'Sin camiseta': 'ni' };

  /* ======================= cálculos (sin pantalla; se prueban en node) ======================= */

  function dos(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + dos(d.getMonth() + 1) + '-' + dos(d.getDate()); }
  function hoy() { return iso(new Date()); }
  function deIso(s) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || '')); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  function sumarDias(s, n) { var d = deIso(s); if (!d) return ''; d.setDate(d.getDate() + n); return iso(d); }
  /** T0912 · El día antes de una fecha (hasta cuándo iba el modelo de antes). */
  function diaAntes(s) { return sumarDias(s, -1); }
  /** «12/01/2027»; corta: «12/01». */
  function fecha(s, corta) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || '')); return m ? m[3] + '/' + m[2] + (corta ? '' : '/' + m[1]) : String(s || ''); }
  /** «mi 9/12» (dos letras, en minúscula: T1005); hoy y mañana, en palabras. */
  function diaCorto(s, h) {
    var d = deIso(s); if (!d) return '';
    if (h && s === h) return 'Hoy';
    if (h && s === sumarDias(h, 1)) return 'Mañana';
    var t = DIAS[(d.getDay() + 6) % 7];
    return t.slice(0, 2) + ' ' + d.getDate() + '/' + (d.getMonth() + 1);
  }
  function hora(h) { return String(h || '').slice(0, 5); }
  function num(v) { return typeof v === 'number' ? v : String(v == null ? '' : v).trim() === '' ? NaN : Number(String(v).replace(',', '.')); }
  function n0(v) { var x = num(v); return isNaN(x) ? 0 : x; }
  function euros(n) { n = Math.round(num(n) * 100) / 100 + 0; if (isNaN(n)) return ''; var p = Math.abs(n).toFixed(n % 1 ? 2 : 0).split('.'); return (n < 0 ? '−' : '') + p[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (p[1] ? ',' + p[1] : '') + ' €'; } // T1005: con el punto de los miles
  function si(v) { return v === true || v === 'true'; }
  function norm(s) { return String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim(); }
  function plural(n, uno, varios) { return n + ' ' + (n === 1 ? uno : varios); }
  function indice(filas, k) { var o = {}; (filas || []).forEach(function (f) { o[String(f[k || 'ID'])] = f; }); return o; }
  function porClave(filas, k) { var o = {}; (filas || []).forEach(function (f) { (o[f[k]] = o[f[k]] || []).push(f); }); return o; }
  /** «7M»: dorsal y talla juntos, como se dicen en el campo y en el pack. */
  function corto(d, t) { return (d == null || d === '' ? '' : String(d)) + (t || ''); }
  /** T0903 · El dorsal y la talla que tendría su camiseta nueva: los de su inscripción si no coinciden, si no los suyos. */
  function nueva(c) { return si(c.NO_COINCIDE) ? { d: c.DORSAL_INSCRIPCION || c.DORSAL, t: c.TALLA_INSCRIPCION || c.TALLA } : { d: c.DORSAL, t: c.TALLA }; }
  function ordenDorsal(a, b) {
    var x = parseInt(a.DORSAL, 10), y = parseInt(b.DORSAL, 10);
    x = isNaN(x) ? 9999 : x; y = isNaN(y) ? 9999 : y;
    return x - y || TALLAS.indexOf(a.TALLA) - TALLAS.indexOf(b.TALLA);
  }
  function clave(f) { return (f.ID_COLOR || '') + '|' + (f.DORSAL == null ? '' : f.DORSAL) + '|' + (f.TALLA || ''); }

  /** La temporada de un día: la que lo tiene entre sus fechas; entre dos, la siguiente; si no, la última. */
  function temporadaDe(temps, h) {
    var l = (temps || []).slice().sort(function (a, b) { return String(a.FECHA_INICIO).localeCompare(String(b.FECHA_INICIO)); });
    return l.filter(function (t) { return t.FECHA_INICIO <= h && (!t.FECHA_FIN || t.FECHA_FIN >= h); })[0] ||
      l.filter(function (t) { return t.FECHA_INICIO > h; })[0] || l[l.length - 1] || null;
  }

  /* ---------- entregas ---------- */

  function porEntregar(e) { return n0(e.PREPARADAS) + n0(e.POR_PREPARAR); }
  function esBaja(e) { return /^Baja/.test(String(e && e.ESTADO || '')); }
  /** Las cifras de arriba: por entregar, por pedir, por recuperar y en camino (con cuándo llega lo primero). */
  function resumen(equipos, h) {
    var r = { entregar: 0, pedir: 0, recuperar: 0, camino: 0, llegan: '' };
    (equipos || []).forEach(function (e) {
      r.entregar += porEntregar(e); r.pedir += n0(e.POR_PEDIR); r.recuperar += n0(e.RECUPERAR); r.camino += n0(e.PEDIDAS);
      if (e.LLEGAN && (!h || e.LLEGAN >= h) && (!r.llegan || e.LLEGAN < r.llegan)) r.llegan = e.LLEGAN;
    });
    return r;
  }
  /** Lo que pide algo de un equipo (la columna «Qué le falta» y su línea de debajo), lo más urgente primero. cams: las
   *  camisetas del equipo (CAMISETAS_LISTA), para decir de quién es la que no aparece. */
  function queFalta(e, cams, h) {
    var l = [];
    var una = function (que) { return (cams || []).filter(function (c) { return c.QUE === que; })[0]; };
    if (n0(e.RECUPERAR)) l.push({ t: plural(n0(e.RECUPERAR), 'por recuperar', 'por recuperar'), d: esBaja(e) ? 'Se dio de baja' : 'De jugadoras de baja', c: 'bl' });
    if (n0(e.NO_APARECEN)) { var x = una('no_aparece'); l.push({ t: plural(n0(e.NO_APARECEN), 'no aparece', 'no aparecen'), d: x ? x.NOMBRE + (x.DORSAL ? ', dorsal ' + x.DORSAL : '') : '', c: 'bl' }); }
    if (n0(e.DEFECTUOSAS)) l.push({ t: plural(n0(e.DEFECTUOSAS), 'defectuosa', 'defectuosas'), d: 'Hay que pedirla otra vez', c: 'pr' });
    if (n0(e.QUITAR)) l.push({ t: plural(n0(e.QUITAR), 'por quitar', 'por quitar'), d: 'De jugadoras de baja', c: 'pr' });
    if (n0(e.NO_COINCIDEN)) { var nc = noCoinciden(cams)[0]; l.push({ t: plural(n0(e.NO_COINCIDEN), 'no coincide', 'no coinciden'), d: nc ? nc.NOMBRE + ' se ha inscrito con otra' : 'Con lo que pusieron al inscribirse', c: 'pr' }); }
    if (n0(e.PREPARADAS) && e.ULTIMO_PARTIDO && e.ULTIMO_PARTIDO >= sumarDias(h, -14) && (!e.PROX_FECHA || e.PROX_FECHA > h)) {
      l.push({ t: plural(n0(e.PREPARADAS), 'sin entregar', 'sin entregar'), d: 'Jugaron el ' + fecha(e.ULTIMO_PARTIDO, true), c: 'pr' });
    }
    var ent = porEntregar(e), ped = n0(e.POR_PEDIR) - n0(e.DEFECTUOSAS);
    if (ent) l.push({ t: ent + ' por entregar', d: ped > 0 ? 'Y ' + ped + ' por pedir' : n0(e.PEDIDAS) ? 'Y ' + n0(e.PEDIDAS) + ' en camino' : '', c: '' });
    else if (ped > 0) l.push({ t: ped + ' por pedir', d: n0(e.PEDIDAS) ? 'Y ' + n0(e.PEDIDAS) + ' en camino' : '', c: '' });
    else if (n0(e.PEDIDAS)) l.push({ t: n0(e.PEDIDAS) + ' en camino', d: e.LLEGAN ? 'Llegan el ' + fecha(e.LLEGAN, true) : '', c: '' });
    return l;
  }
  /** T0903 · Las camisetas que ya se pueden arreglar (no la pedida: hasta que llegue) y no coinciden con su inscripción. */
  function noCoinciden(cams) { return (cams || []).filter(function (c) { return si(c.NO_COINCIDE) && c.ESTADO !== 'Pedida' && !si(c.BAJA); }); }
  /** ¿Pide algo (va arriba)? */
  function pideAlgo(e, h) { return queFalta(e, [], h).some(function (x) { return !!x.c; }) || (porEntregar(e) > 0 && !e.PROX_FECHA && !esBaja(e)); }
  /** El grupo de un equipo en Entregas. */
  function grupoDe(e, h) {
    if (pideAlgo(e, h)) return 'piden';
    if (porEntregar(e)) return 'entregar';
    if (n0(e.POR_PEDIR) || n0(e.PEDIDAS)) return 'pedir';
    return 'ok';
  }
  var GRUPOS = [['piden', 'Piden algo'], ['entregar', 'Por entregar en su próximo partido'], ['pedir', 'Por pedir o en camino']];
  /** ¿Lo que busca casa con el equipo, una de sus jugadoras, su color, su talla o su dorsal-talla («7M»)? */
  function casa(e, cams, q) {
    q = norm(q); if (!q) return true;
    if (norm(e.NOMBRE).indexOf(q) >= 0 || norm(e.COLOR).indexOf(q) >= 0) return true;
    return (cams || []).some(function (c) {
      return norm(c.NOMBRE).indexOf(q) >= 0 || norm(c.COLOR).indexOf(q) >= 0 || norm(c.TALLA) === q || norm(corto(c.DORSAL, c.TALLA)) === q;
    });
  }
  /** Los equipos de Entregas con los filtros: qué enseñar, cuándo juegan, la competición y lo que se busca. */
  function filtrarEquipos(equipos, F, q, camsPorEq, h) {
    F = F || {};
    var fin = F.juegan === 'hoy' ? h : F.juegan === 'manana' ? sumarDias(h, 1) : F.juegan === '7' ? sumarDias(h, 7) : '';
    var ini = F.juegan === 'manana' ? sumarDias(h, 1) : h;
    return (equipos || []).filter(function (e) {
      if (F.comp && e.ID_COMPETICION !== F.comp) return false;
      if (F.liga && e.ID_LIGA !== F.liga) return false;
      if (F.color && (F.color === '-' ? e.ID_COLOR : e.ID_COLOR !== F.color)) return false;
      if (fin && !(e.PROX_FECHA && e.PROX_FECHA >= ini && e.PROX_FECHA <= fin)) return false;
      var g = grupoDe(e, h);
      if (F.que === 'entregar' && !porEntregar(e)) return false;
      if (F.que === 'pedir' && !n0(e.POR_PEDIR)) return false;
      if (F.que === 'camino' && !n0(e.PEDIDAS)) return false;
      if (F.que === 'recuperar' && !n0(e.RECUPERAR)) return false;
      if ((!F.que || F.que === 'hacer') && g === 'ok' && !q) return false;
      return casa(e, (camsPorEq || {})[e.ID], q);
    });
  }
  /** En grupos, cada uno por la fecha de su próximo partido (y hora), y sin partido al final. */
  function gruposEquipos(equipos, h) {
    var orden = function (a, b) { return String(a.PROX_FECHA || '9999') .localeCompare(String(b.PROX_FECHA || '9999')) || String(a.PROX_HORA || '').localeCompare(String(b.PROX_HORA || '')) || String(a.NOMBRE).localeCompare(String(b.NOMBRE), 'es'); };
    var g = GRUPOS.concat([['ok', 'Todo entregado']]).map(function (x) { return { id: x[0], titulo: x[1], filas: [] }; });
    (equipos || []).forEach(function (e) { g.filter(function (x) { return x.id === grupoDe(e, h); })[0].filas.push(e); });
    g.forEach(function (x) { x.filas.sort(orden); });
    return g.filter(function (x) { return x.filas.length; });
  }
  /** El próximo partido en palabras: «Mié 9/12, 21:00» y quién arbitra. */
  function partidoTxt(e, h) {
    if (!e.PROX_FECHA) return { t: esBaja(e) ? '' : 'Sin partidos', d: '' };
    return { t: diaCorto(e.PROX_FECHA, h) + ', ' + hora(e.PROX_HORA), d: e.PROX_ARBITRO ? e.PROX_ARBITRO + ' arbitra' : 'Sin árbitro todavía', sin: !e.PROX_ARBITRO };
  }
  /** Lo que toca en la ficha del equipo: quién se las lleva y cuándo. */
  function lleva(e, h) {
    var n = porEntregar(e);
    if (!n) return null;
    if (!e.PROX_FECHA) return { t: plural(n, 'por entregar', 'por entregar') + ', sin partido', d: 'No tienen ningún partido programado: nadie se las lleva.', mal: true };
    var cuando = e.PROX_FECHA === h ? 'hoy' : e.PROX_FECHA === sumarDias(h, 1) ? 'mañana' : 'el ' + DIAS[(deIso(e.PROX_FECHA).getDay() + 6) % 7];
    return { t: (n === 1 ? '1 se entrega ' : n + ' se entregan ') + cuando,
      d: e.PROX_ARBITRO ? e.PROX_ARBITRO + (n === 1 ? ' la lleva' : ' las lleva') + ' al partido de las ' + hora(e.PROX_HORA) + ' y las marca desde su móvil.' : 'El partido de las ' + hora(e.PROX_HORA) + ' aún no tiene árbitro.' };
  }
  /** El botón de cada jugadora: lo que hace y el estado al que pasa; null si no hay nada de un toque. */
  function botonFila(c) {
    if (c.QUE === 'preparar') return { estado: 'Preparada', t: 'Preparar' };
    if (c.QUE === 'entregar') return { estado: 'Entregada', t: 'Entregar' };
    return null;
  }
  /** La palabra de cada camiseta en la lista del equipo. */
  function estadoTxt(c) {
    var m = { recuperar: 'Por recuperar', quitar: 'Por quitar', pedir: c.ESTADO === 'Por pedir' ? 'Por pedir' : c.ESTADO, pedida: 'En camino', preparar: 'Por preparar', entregar: 'Al partido',
      no_aparece: 'No aparece', hecha: 'Entregada', sin: 'Sin camiseta' };
    return m[c.QUE] || c.ESTADO;
  }
  /** Lo que se puede hacer con una camiseta, según cómo está (la ficha). Socia: todo; árbitro, nada aquí. */
  function acciones(c) {
    var l = [];
    var a = function (id, t, d, peligro) { l.push({ id: id, t: t, d: d || '', peligro: !!peligro }); };
    if (c.QUE === 'recuperar') { a('recuperar', 'La ha devuelto', 'Vuelve al local como libre'); a('rota', 'La ha devuelto rota', 'Sale del stock como defectuosa'); return l; }
    if (c.QUE === 'quitar') { a('sin', 'Quitarla', c.ESTADO === 'Pedida' ? 'Su hueco en el pedido pasa a la siguiente que espera una igual' : 'Deja de contar como pendiente'); return l; }
    if (c.QUE === 'preparar') { a('Preparada', 'Preparar'); a('Entregada', 'Entregar ya'); a('talla', 'Talla equivocada'); a('Defectuosa', 'Defectuosa'); a('No llegó', 'No está en el local', 'Vuelve a estar por pedir'); }
    if (c.QUE === 'entregar') { a('Entregada', 'Entregar'); a('Por preparar', 'Quitar la marca', 'Vuelve a por preparar'); a('talla', 'Talla equivocada'); a('Defectuosa', 'Defectuosa'); a('reponer', 'Se ha perdido', 'Hacerle otra'); }
    if (c.QUE === 'hecha') { a('No aparece', 'Dice que no la tiene'); a('Defectuosa', 'Defectuosa', 'Vuelve a estar por pedir'); a('talla', 'Talla equivocada'); a('Preparada', 'Quitar la marca', 'No se llegó a entregar');
      if (si(c.NO_COINCIDE)) a('reponer', 'Hacerle otra', 'Con lo que puso al inscribirse; la suya se la queda'); }
    if (c.QUE === 'no_aparece') { a('reponer', 'Hacerle otra'); }
    if (c.QUE === 'pedir') { a('talla', 'Cambiar la talla'); }
    if (['pedir', 'preparar', 'pedida'].indexOf(c.QUE) >= 0) a('sin', 'Sin camiseta', 'A esta jugadora no se le hace', true);
    return l;
  }
  /** Caso 33: si se cobra la nueva. Se cobra si constaba entregada (quién y cuándo); si no, el error es nuestro (Javi, T0813). */
  function seCobra(c) { return (c.ESTADO === 'Entregada' || c.ESTADO === 'No aparece') && !!c.FECHA_ENTREGA; }
  /** El mensaje para la capitana (C15): lo que va con la inscripción, las personalizadas con su precio y los dorsales libres. */
  function mensajeEquipo(e, cams) {
    var act = (cams || []).filter(function (c) { return !si(c.BAJA) && c.ESTADO !== 'Sin camiseta'; }).sort(ordenDorsal);
    var incl = act.filter(function (c) { return !si(c.PERSONALIZADA); }), pers = act.filter(function (c) { return si(c.PERSONALIZADA); });
    var nombre = function (c) { return String(c.NOMBRE || '').split(' ')[0]; };
    var cap = String(e.A_QUIEN || e.CAPITANA || '').split(' ')[0]; // T1168: la persona adulta, con capitana menor sin permiso
    var t = 'Hola' + (cap ? ' ' + cap : '') + ': estas son las camisetas de ' + e.NOMBRE + (e.COLOR ? ' (' + String(e.COLOR).toLowerCase() + ')' : '') + '.\n';
    if (incl.length) t += '\nVan con la inscripción: ' + incl.map(function (c) { return nombre(c) + ' ' + corto(c.DORSAL, c.TALLA); }).join(', ') + '.';
    if (pers.length) t += '\nPersonalizadas' + (num(pers[0].PRECIO) > 0 ? ', ' + euros(pers[0].PRECIO) + ' cada una' : '') + ': ' + pers.map(function (c) { return nombre(c) + ' ' + corto(c.DORSAL, c.TALLA); }).join(', ') + '.';
    if (e.PACK_LIBRES) t += '\nDel pack os quedan libres: ' + e.PACK_LIBRES + '. Si alguna nueva coge uno de esos, le va con la inscripción.';
    if (e.REPETIDOS) t += '\nOjo: el ' + e.REPETIDOS + ' lo llevan dos jugadoras.';
    return t;
  }

  /** Cuántas camisetas de un equipo ya tienen su dueña: { hechas, total } (sin bajas ni «Sin camiseta»). */
  function progreso(e) { return { hechas: n0(e.ENTREGADAS), total: n0(e.CAMISETAS) }; }
  /** Lo de cada cifra con los demás filtros puestos: equipos en hacer y todos; camisetas en las demás. */
  function cuentas(equipos, F, q, camsPorEq, h) {
    var de = function (que) { return filtrarEquipos(equipos, Object.assign({}, F, { que: que }), q, camsPorEq, h); };
    var todos = de('todos'), r = resumen(todos, h);
    return { hacer: de('hacer').length, entregar: r.entregar, pedir: r.pedir, camino: r.camino, recuperar: r.recuperar, todos: todos.length, llegan: r.llegan };
  }
  /** T1118 · Las camisetas que se dibujan en la fila de un equipo: las de la cifra elegida o, en «hacer» y «todos», las de lo
   *  más urgente que tenga. { que, cams } o null si no le falta nada. */
  function camsFila(cams, que) {
    var de = function (k) { return (cams || []).filter(function (c) { return QUE_CAMS[k].indexOf(c.QUE) >= 0; }).sort(ordenDorsal); };
    var ks = QUE_CAMS[que] ? [que] : Object.keys(QUE_CAMS);
    for (var i = 0; i < ks.length; i++) { var l = de(ks[i]); if (l.length) return { que: ks[i], cams: l }; }
    return null;
  }
  /** Las opciones de un filtro, de lo que hay en los equipos: [[id, nombre]], por nombre. */
  function opcionesDe(equipos, id, nombre) {
    var v = {};
    (equipos || []).forEach(function (e) { if (e[id]) v[e[id]] = e[nombre] || e[id]; });
    return Object.keys(v).map(function (k) { return [k, v[k]]; }).sort(function (a, b) { return String(a[1]).localeCompare(String(b[1]), 'es', { numeric: true }); });
  }

  /* ---------- diseños (T1118) ---------- */

  /** Quita un sponsor del diseño: su sitio se queda vacío y los que van detrás bajan un número. */
  function quitarSponsor(d, i) {
    d.sp.splice(i, 1);
    ['f', 'e'].forEach(function (l) {
      Object.keys(d[l]).forEach(function (k) { var q = d[l][k][0]; if (/^\d+$/.test(q)) d[l][k][0] = +q === i ? '' : +q > i ? String(q - 1) : q; });
    });
    return d;
  }
  /** Lo que se guarda: sin los sponsors que se han quedado sin nombre ni logo. */
  function limpiarDiseno(d) {
    d = JSON.parse(JSON.stringify(d));
    for (var i = d.sp.length - 1; i >= 0; i--) { d.sp[i].n = String(d.sp[i].n || '').trim(); if (!d.sp[i].n && !d.sp[i].i) quitarSponsor(d, i); }
    return d;
  }
  /** Un sponsor nuevo sale en el primer sitio libre de delante, para que se vea al momento. */
  function colocarSponsor(d, i) {
    var ya = ['f', 'e'].some(function (l) { return Object.keys(d[l]).some(function (k) { return d[l][k][0] === String(i); }); });
    var libre = ['bajo', 'centro', 'manga', 'alto'].filter(function (k) { return d.f[k][0] === ''; })[0];
    if (!ya && libre) d.f[libre][0] = String(i);
    return d;
  }
  /** T1213 · Quién hace cada color de un modelo: una columna por proveedor que tiene algo en su catálogo (en Economía hay muchos
   *  más) y una fila por color, con su línea del catálogo o null. Primero, el que más colores hace de ese modelo. */
  function quienLoHace(catalogo, provs, colores, modelo) {
    var activo = function (c) { return !(c.ACTIVO === false || c.ACTIVO === 'false'); };
    var de = (catalogo || []).filter(function (c) { return c.ID_MODELO === modelo; });
    var cuantos = function (p) { return de.filter(function (c) { return c.ID_PROVEEDOR === p.ID && activo(c); }).length; };
    var cols = (provs || []).filter(function (p) { return (catalogo || []).some(function (c) { return c.ID_PROVEEDOR === p.ID; }); })
      .sort(function (a, b) { return cuantos(b) - cuantos(a) || String(a.NOMBRE).localeCompare(String(b.NOMBRE), 'es'); });
    return { provs: cols, filas: (colores || []).map(function (x) {
      return { color: x, celdas: cols.map(function (p) {
        var c = de.filter(function (y) { return y.ID_PROVEEDOR === p.ID && y.ID_COLOR === x.ID; })[0];
        return c ? { id: c.ID, precio: c.PRECIO, codigo: c.CODIGO || x.CODIGO || '', activo: activo(c) } : null;
      }) };
    }) };
  }
  /** T1213 · Las competiciones de Diseños: primero las que no tienen modelo; al final, las que van incluidas en otra. */
  function ordenComps(comps) {
    var n = function (c) { return si(c.INCLUIDA) ? 2 : c.MODELO ? 1 : 0; };
    return (comps || []).slice().sort(function (a, b) { return n(a) - n(b) || String(a.FECHA_INICIO).localeCompare(String(b.FECHA_INICIO)); });
  }
  /** Los dorsales que llevan dos o más jugadoras de un equipo, con sus nombres: «El 7 lo llevan Ana y Laia». */
  function repetidosTxt(cams) {
    var d = {};
    (cams || []).filter(function (c) { return !si(c.BAJA) && c.ESTADO !== 'Sin camiseta' && c.DORSAL; }).forEach(function (c) { (d[c.DORSAL] = d[c.DORSAL] || []).push(String(c.NOMBRE || '').split(' ')[0]); });
    return Object.keys(d).filter(function (k) { return d[k].length > 1; }).sort(function (a, b) { return (+a || 999) - (+b || 999); })
      .map(function (k) { return 'El ' + k + ' lo llevan ' + d[k].slice(0, -1).join(', ') + ' y ' + d[k][d[k].length - 1] + ': solo una va con la inscripción.'; });
  }
  /** C21 · El mensaje a la capitana para que devuelvan las camisetas de las que se han dado de baja. */
  function mensajeRecuperar(e, cams) {
    var l = (cams || []).filter(function (c) { return c.QUE === 'recuperar'; }).sort(ordenDorsal);
    if (!l.length) return '';
    var cap = String(e.A_QUIEN || e.CAPITANA || '').split(' ')[0]; // T1168: la persona adulta, con capitana menor sin permiso
    return 'Hola' + (cap ? ' ' + cap : '') + ': ' + (l.length === 1 ? 'la camiseta de ' : 'las camisetas de ') +
      l.map(function (c) { return String(c.NOMBRE || '').split(' ')[0] + ' (' + corto(c.DORSAL, c.TALLA) + ')'; }).join(', ') +
      (l.length === 1 ? ' es' : ' son') + ' de Konamigas y ya no juega' + (l.length === 1 ? '' : 'n') + ' con vosotras. ¿Nos ' + (l.length === 1 ? 'la' : 'las') +
      ' devolvéis? Dádsela' + (l.length === 1 ? '' : 's') + ' al árbitro o al gestor de vuestro próximo partido. ¡Gracias!';
  }
  /** Equipo a equipo de una competición: incluidas, personalizadas y lo que se cobra, con lo que le queda del pack. */
  function equipoAEquipo(equipos, comp) {
    var l = (equipos || []).filter(function (e) { return e.ID_COMPETICION === comp && n0(e.CAMISETAS); }).map(function (e) {
      return { id: e.ID, nombre: e.NOMBRE, hex: e.COLOR_HEX, baja: esBaja(e), incluidas: n0(e.INCLUIDAS), pers: n0(e.PERSONALIZADAS), cobro: n0(e.PERSONALIZADAS) * n0(e.PRECIO), libres: e.PACK_LIBRES || '', repetidos: e.REPETIDOS || '' };
    }).sort(function (a, b) { return String(a.nombre).localeCompare(String(b.nombre), 'es'); });
    var t = l.reduce(function (s, x) { return { incluidas: s.incluidas + x.incluidas, pers: s.pers + x.pers, cobro: s.cobro + x.cobro }; }, { incluidas: 0, pers: 0, cobro: 0 });
    return { equipos: l, total: t };
  }
  /** Las jugadoras de un pedido que ya tienen su camiseta: { hechas, total }. */
  function entregadasPedido(cams, pedido) {
    var l = (cams || []).filter(function (c) { return c.ID_PEDIDO === pedido && c.ESTADO !== 'Sin camiseta'; });
    return { hechas: l.filter(function (c) { return c.ESTADO === 'Entregada'; }).length, total: l.length };
  }
  /** El pedido para el local por colores (C45): [{ id_color, dorsal, talla, cantidad }] de lo que no es 0. n: { 'COL|dorsal': n }. */
  function lineasLocal(pack, colores, n) {
    var l = [];
    (colores || []).forEach(function (c) { (pack || []).forEach(function (p) { var k = c + '|' + p.DORSAL, x = parseInt(n && n[k], 10) || 0; if (x > 0) l.push({ id_color: c, dorsal: p.DORSAL, talla: p.TALLA, cantidad: x }); }); });
    return l;
  }

  /* ---------- stock ---------- */

  /** El cuadro de un modelo: por color, sus filas dorsal-talla (las que tienen algo) con en el local, apartadas, libres y en
   *  camino; y los totales. «No cuadra»: en el local por debajo de 0. */
  function cuadro(stock, modelo, colores) {
    var col = indice(colores);
    var g = {};
    (stock || []).filter(function (s) { return s.ID_MODELO === modelo && (n0(s.LOCAL) || n0(s.EN_CAMINO) || n0(s.RESERVADAS)); }).forEach(function (s) {
      var k = s.ID_COLOR;
      if (!g[k]) g[k] = { id: k, nombre: s.COLOR || (col[k] || {}).NOMBRE || k, hex: s.COLOR_HEX || (col[k] || {}).COLOR_HEX || '', filas: [], local: 0, libres: 0, camino: 0, mal: 0 };
      g[k].filas.push(s); g[k].local += n0(s.LOCAL); g[k].libres += Math.max(0, n0(s.LIBRES)); g[k].camino += n0(s.EN_CAMINO);
      if (n0(s.LOCAL) < 0 || n0(s.LIBRES) < 0) g[k].mal++;
    });
    return Object.keys(g).map(function (k) { g[k].filas.sort(ordenDorsal); return g[k]; }).sort(function (a, b) { return String(a.nombre).localeCompare(String(b.nombre), 'es'); });
  }

  /** C29 · El cuadro del Excel: colores en filas y dorsal-talla en columnas, con el total de cada color. que: 'LOCAL' o 'LIBRES'. */
  function tablaStock(stock, modelo, colores, que) {
    que = que || 'LOCAL';
    var cs = cuadro(stock, modelo, colores), cols = [], vistas = {};
    cs.forEach(function (c) { c.filas.forEach(function (f) { var k = corto(f.DORSAL, f.TALLA) || f.TALLA; if (!vistas[k] && n0(f[que])) { vistas[k] = f; cols.push(k); } }); });
    cols.sort(function (a, b) { return ordenDorsal(vistas[a], vistas[b]); });
    return { columnas: cols, filas: cs.map(function (c) {
      var v = {}; c.filas.forEach(function (f) { v[corto(f.DORSAL, f.TALLA) || f.TALLA] = n0(f[que]); });
      return { id: c.id, nombre: c.nombre, hex: c.hex, celdas: cols.map(function (k) { return v[k] || 0; }), total: cols.reduce(function (s, k) { return s + (v[k] || 0); }, 0) };
    }).filter(function (r) { return r.celdas.some(function (x) { return x; }); }) };
  }

  /* ---------- pedidos ---------- */

  var PASOS = [['sinConfirmar', 'Preparado'], ['confirmado', 'Confirmado'], ['recibido', 'En el local']];
  function pasoN(p) { return p.PASO === 'sinConfirmar' ? 1 : p.PASO === 'confirmado' ? 2 : 3; }
  function pasoTxt(p, h) {
    if (p.PASO === 'sinConfirmar') return 'Sin confirmar';
    if (p.PASO === 'confirmado') return p.FECHA_ESTIMADA ? (p.FECHA_ESTIMADA < h ? 'Tenía que llegar el ' : 'Llega el ') + fecha(p.FECHA_ESTIMADA, true) : 'Confirmado';
    if (p.PASO === 'incompleto') return 'Faltan ' + n0(p.FALTAN);
    return 'Llegó el ' + fecha(p.FECHA_RECIBIDO, true);
  }
  function enMarcha(p) { return p.PASO !== 'recibido'; }
  /** Los proveedores que pueden hacer un pedido de un modelo con esos colores (C34): los que los hacen todos primero; de
   *  los demás, qué colores les faltan. */
  function proveedoresPara(catalogo, provs, modelo, colores, colNombres) {
    var hace = {};
    (catalogo || []).forEach(function (c) { if (c.ID_MODELO === modelo && c.ACTIVO !== false && c.ACTIVO !== 'false') (hace[c.ID_PROVEEDOR] = hace[c.ID_PROVEEDOR] || {})[c.ID_COLOR] = c; });
    var cn = indice(colNombres);
    return (provs || []).filter(function (p) { return hace[p.ID]; }).map(function (p) {
      var faltan = (colores || []).filter(function (c, i, a) { return a.indexOf(c) === i && !hace[p.ID][c]; });
      return { id: p.ID, nombre: p.NOMBRE, faltan: faltan.map(function (c) { return (cn[c] || {}).NOMBRE || c; }), puede: !faltan.length, ultimo: p.ULTIMO_PRECIO, contacto: p.CONTACTO };
    }).sort(function (a, b) { return a.faltan.length - b.faltan.length || String(a.nombre).localeCompare(String(b.nombre), 'es'); });
  }
  /** «Persona: Pere · Teléfono: +34… · Correo: …» → [['Persona', 'Pere'], …]; sin etiquetas, el texto tal cual. */
  function contacto(t) {
    var s = String(t || '').trim(); if (!s) return [];
    var l = s.split(/\s*·\s*/).map(function (x) { var m = /^([^:]{2,20}):\s*(.+)$/.exec(x); return m ? [m[1], m[2]] : ['', x]; });
    return l;
  }
  /** El extracto para el proveedor (C36): por color con su código, dorsal y talla; sin nombres. */
  function extracto(p, lineas, colores, catalogo) {
    var col = indice(colores), cod = {};
    (catalogo || []).forEach(function (c) { if (c.ID_PROVEEDOR === p.ID_PROVEEDOR && c.ID_MODELO === p.ID_MODELO && c.CODIGO) cod[c.ID_COLOR] = c.CODIGO; });
    var por = porClave((lineas || []).filter(function (l) { return l.ID_PEDIDO === p.ID; }), 'ID_COLOR');
    var t = 'Pedido ' + p.ID + ' de Konamigas\nModelo: ' + (p.MODELO || p.ID_MODELO) + '\nCamisetas: ' + n0(p.CAMISETAS) + (p.FECHA_ESTIMADA ? '\nPara el: ' + fecha(p.FECHA_ESTIMADA) : '') + (p.DISENO_URL ? '\nDiseño: ' + p.DISENO_URL : '') + '\n';
    Object.keys(por).sort(function (a, b) { return String((col[a] || {}).NOMBRE || a).localeCompare(String((col[b] || {}).NOMBRE || b), 'es'); }).forEach(function (k) {
      var c = col[k] || {}, ls = por[k].sort(ordenDorsal), tot = ls.reduce(function (s, l) { return s + n0(l.CANTIDAD); }, 0);
      t += '\n' + (c.NOMBRE || k) + ' (' + (cod[k] || c.CODIGO || k) + ')' + (c.ESTAMPADO ? ', estampado ' + String(c.ESTAMPADO).toLowerCase() : '') + ': ' + tot + '\n' +
        ls.map(function (l) { return '  ' + (l.DORSAL ? 'Dorsal ' + l.DORSAL : 'Sin dorsal') + ', talla ' + l.TALLA + ': ' + n0(l.CANTIDAD); }).join('\n') + '\n';
    });
    return t.trim();
  }
  /** Por talla, cuántas de cada color (el resumen del PDF). */
  function resumenTallas(lineas, pedido) {
    var r = {};
    (lineas || []).filter(function (l) { return l.ID_PEDIDO === pedido; }).forEach(function (l) { r[l.ID_COLOR] = r[l.ID_COLOR] || {}; r[l.ID_COLOR][l.TALLA] = (r[l.ID_COLOR][l.TALLA] || 0) + n0(l.CANTIDAD); });
    return r;
  }

  /* ---------- recuento ---------- */

  /** Las filas a contar de un color: las que la app dice que hay (o que estaban en negativo: empiezan en 0). */
  function filasRecuento(stock, modelo, color) {
    return (stock || []).filter(function (s) { return s.ID_MODELO === modelo && s.ID_COLOR === color && n0(s.LOCAL) !== 0; }).sort(ordenDorsal)
      .map(function (s) { return { clave: clave(s), ID_COLOR: s.ID_COLOR, DORSAL: s.DORSAL || '', TALLA: s.TALLA, dice: n0(s.LOCAL), empieza: Math.max(0, n0(s.LOCAL)) }; });
  }
  /** Lo que la app dice de todo el modelo: { clave: n }, lo que se manda como «base» al aplicar (si cambia, no pisa). */
  function baseRecuento(stock, modelo) {
    var b = {};
    (stock || []).forEach(function (s) { if (s.ID_MODELO === modelo && n0(s.LOCAL) !== 0) b[clave(s)] = n0(s.LOCAL); });
    return b;
  }
  /** Las diferencias de lo contado (contado: { clave: n }) con lo que dice la app. */
  function diferencias(filas, contado) {
    return (filas || []).filter(function (f) { return f.clave in (contado || {}) && n0(contado[f.clave]) !== f.dice; })
      .map(function (f) { return { clave: f.clave, ID_COLOR: f.ID_COLOR, DORSAL: f.DORSAL, TALLA: f.TALLA, dice: f.dice, n: n0(contado[f.clave]), d: n0(contado[f.clave]) - f.dice }; });
  }

  /* ---------- modelos y pack ---------- */

  /** El pack escrito («1S, 2S, 3S, 4M» o «1 - S»): { pack: [{ DORSAL, TALLA }], mal: [trozos] }. Un dorsal repetido, mal. */
  function leerPack(t) {
    var pack = [], mal = [], ya = {};
    String(t || '').split(/[,;\n]+/).forEach(function (x) {
      x = x.trim(); if (!x) return;
      var m = /^(\d{1,3})\s*[-·\s]?\s*(XXL|XL|XS|S|M|L)$/i.exec(x);
      if (!m || ya[+m[1]]) { mal.push(x); return; }
      ya[+m[1]] = 1; pack.push({ DORSAL: String(+m[1]), TALLA: m[2].toUpperCase() });
    });
    return { pack: pack.sort(ordenDorsal), mal: mal };
  }
  /** La competición parecida de la temporada anterior (el mismo tipo; si hay varias, la del nombre más parecido), para
   *  copiar su pack. */
  function anterior(comps, comp, temps) {
    var ts = (temps || []).slice().sort(function (a, b) { return String(a.FECHA_INICIO).localeCompare(String(b.FECHA_INICIO)); });
    var i = ts.map(function (t) { return t.ID; }).indexOf(comp.ID_TEMPORADA);
    if (i < 1) return null;
    var antes = ts[i - 1].ID;
    var l = (comps || []).filter(function (c) { return c.ID_TEMPORADA === antes && c.TIPO === comp.TIPO && c.PACK; });
    var palabras = function (s) { return norm(s).replace(/[0-9-]+/g, ' ').split(/\s+/).filter(Boolean); };
    var p = palabras(comp.NOMBRE);
    l.sort(function (a, b) { return palabras(b.NOMBRE).filter(function (x) { return p.indexOf(x) >= 0; }).length - palabras(a.NOMBRE).filter(function (x) { return p.indexOf(x) >= 0; }).length; });
    return l[0] || null;
  }

  /* ---------- árbitro ---------- */

  /** Sus partidos con camisetas: [{ id, fecha, hora, campo, equipos: [{ id, nombre, cams, hechas }] }], de hoy hacia delante
   *  primero y luego los de la última semana. */
  function partidosArbitro(filas, h) {
    var P = {};
    (filas || []).forEach(function (f) {
      var p = P[f.ID_PARTIDO] = P[f.ID_PARTIDO] || { id: f.ID_PARTIDO, fecha: f.FECHA, hora: f.HORA, campo: f.CAMPO, equipos: {} };
      var e = p.equipos[f.ID_INSCRIPCION_EQUIPO] = p.equipos[f.ID_INSCRIPCION_EQUIPO] || { id: f.ID_INSCRIPCION_EQUIPO, nombre: f.EQUIPO, local: si(f.ES_LOCAL), color: f.COLOR, hex: f.COLOR_HEX, cams: [] };
      e.cams.push(f);
    });
    return Object.keys(P).map(function (k) {
      var p = P[k];
      p.equipos = Object.keys(p.equipos).map(function (x) { var e = p.equipos[x]; e.cams.sort(ordenDorsal); e.hechas = e.cams.filter(function (c) { return c.ESTADO === 'Entregada'; }).length; return e; })
        .sort(function (a, b) { return (b.local ? 1 : 0) - (a.local ? 1 : 0); });
      p.puede = p.fecha <= h && p.fecha >= sumarDias(h, -7);
      return p;
    }).sort(function (a, b) {
      var fa = a.fecha >= h, fb = b.fecha >= h;
      return (fb ? 1 : 0) - (fa ? 1 : 0) || (fa ? String(a.fecha + a.hora).localeCompare(b.fecha + b.hora) : String(b.fecha + b.hora).localeCompare(a.fecha + a.hora));
    });
  }

  /** El historial de una camiseta en palabras (T0814): [{ cuando, t, quien }]. */
  function historia(filas) {
    return (filas || []).map(function (r) {
      var d = r.despues || {}, a = r.antes || {};
      if (typeof d === 'string') { try { d = JSON.parse(d); } catch (e) { d = {}; } }
      if (typeof a === 'string') { try { a = JSON.parse(a); } catch (e) { a = {}; } }
      var t = r.que === 'Alta' ? 'Pedida en la inscripción' : d.estado ? ({ 'Por preparar': 'Llegó', 'Preparada': 'Preparada', 'Entregada': 'Entregada', 'Pedida': 'Pedida', 'Sin camiseta': 'Sin camiseta',
        'No aparece': 'Dice que no la tiene', 'Defectuosa': 'Defectuosa', 'No llegó': 'No llegó', 'Por pedir': 'Por pedir' })[d.estado] || d.estado
        : d.talla ? 'Talla ' + d.talla : d.id_color ? 'Cambia de color' : d.incluida !== undefined ? (d.incluida ? 'Entra en el pack' : 'Fuera del pack') : d.cobrar ? (d.cobrar === 'Sí' ? 'Se cobra' : 'No se cobra') : 'Cambio';
      if (d.id_pedido && d.estado === 'Pedida') t += ' en el pedido ' + d.id_pedido;
      return { cuando: String(r.cuando || '').slice(0, 10), t: t, quien: si(r.sistema) ? '' : r.quien || '', antes: a.estado || '' };
    });
  }
  function limpio(e) {
    // T1006: lo técnico no se enseña (UN.fallo, en el núcleo); lo que es para ella, sin su prefijo.
    var s = typeof window !== 'undefined' && window.UN && typeof window.UN.fallo === 'function' ? window.UN.fallo(e) : String((e && e.message) || e || '').replace(/^\w+:\s*/, '');
    var m = /^([A-Z_]+):\s*(.*)$/.exec(s);
    if (m) s = m[2];
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  var CALC = { temporadaDe: temporadaDe, resumen: resumen, queFalta: queFalta, pideAlgo: pideAlgo, grupoDe: grupoDe, casa: casa, filtrarEquipos: filtrarEquipos,
    gruposEquipos: gruposEquipos, partidoTxt: partidoTxt, lleva: lleva, botonFila: botonFila, estadoTxt: estadoTxt, acciones: acciones, seCobra: seCobra,
    mensajeEquipo: mensajeEquipo, cuadro: cuadro, pasoN: pasoN, pasoTxt: pasoTxt, enMarcha: enMarcha, proveedoresPara: proveedoresPara, contacto: contacto,
    extracto: extracto, resumenTallas: resumenTallas, filasRecuento: filasRecuento, baseRecuento: baseRecuento, diferencias: diferencias, leerPack: leerPack,
    anterior: anterior, partidosArbitro: partidosArbitro, progreso: progreso, cuentas: cuentas, camsFila: camsFila, opcionesDe: opcionesDe,
    quienLoHace: quienLoHace, ordenComps: ordenComps, quitarSponsor: quitarSponsor, limpiarDiseno: limpiarDiseno, colocarSponsor: colocarSponsor, repetidosTxt: repetidosTxt, mensajeRecuperar: mensajeRecuperar,
    equipoAEquipo: equipoAEquipo, entregadasPedido: entregadasPedido, lineasLocal: lineasLocal, tablaStock: tablaStock, historia: historia, limpio: limpio, euros: euros, fecha: fecha, diaCorto: diaCorto, corto: corto,
    CAMBIA: CAMBIA, DE_SOCIO: DE_SOCIO, DE_ARBITRO: DE_ARBITRO };
  if (typeof module !== 'undefined' && module.exports) { module.exports = CALC; return; }

  /* ======================= pantalla ======================= */

  function texto(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function opciones(vs, sel, vacio) {
    return (vacio !== undefined ? '<option value="">' + texto(vacio) + '</option>' : '') + vs.map(function (o) {
      if (!Array.isArray(o)) o = [o, o];
      return '<option value="' + texto(o[0]) + '"' + (String(o[0]) === String(sel == null ? '' : sel) ? ' selected' : '') + (o[2] ? ' disabled' : '') + '>' + texto(o[1]) + '</option>';
    }).join('');
  }
  function svg(d) { return '<svg class="u-icono" viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>'; }
  var ICO = {
    mas: svg('<path d="M12 5v14M5 12h14"/>'), atras: svg('<path d="M15 6l-6 6 6 6"/>'), filtro: svg('<path d="M4 6.5h16M7 12h10M10 17.5h4"/>'),
    msj: svg('<path d="M4 19.5l1.3-3.8A8 8 0 1 1 8.3 19z"/>'), check: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>'), flecha: svg('<path d="M9 6l6 6-6 6"/>'),
    menos: svg('<path d="M5 12h14"/>'), copiar: svg('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>'),
    imprimir: svg('<path d="M7 9V4h10v5"/><rect x="4" y="9" width="16" height="8" rx="1.5"/><path d="M7 14h10v6H7z"/>')
  };
  var CLAVE = 'konamigas-camisetas';
  function nada() {}
  function pill(t, c) { return '<span class="aj5-pill" style="--c:var(--estado-' + (c || 'ni') + ')">' + texto(t) + '</span>'; }
  function barra(h, t) { return '<span class="cm6-avbar" aria-hidden="true"><i style="width:' + (t ? Math.round(100 * h / t) : 100) + '%"></i></span>'; }
  function muestra(hex) { return '<span class="cm6-muestra" style="--m:' + texto(hex || 'transparent') + '"></span>'; }

  window.UN.registrar('CAMISETAS', {
    abrir: function (el, ctx) {
      var T = ctx.tablas;
      var roles = (ctx.roles || []).map(function (r) { return r.rol; });
      var SOCIO = !!ctx.admin || roles.indexOf('socio') >= 0 || roles.indexOf('admin') >= 0;
      var TABLAS = SOCIO ? DE_SOCIO : DE_ARBITRO;
      var url = new URL(location.href);
      var S = { tab: 'entregas', temp: '', comp: '', sel: '', busca: '', F: { que: 'hacer', juegan: '' }, modelo: '', color: '', partido: '', pedido: '', vista: 'modelos', abierta: '', precios: '' }; // T1213: vista, la de Diseños; abierta, su competición; precios, el modelo de Proveedores
      var guardada = leerLocal('tab');
      if (PESTANAS.some(function (p) { return p[0] === guardada; })) S.tab = guardada;
      if (ctx.recordar) ctx.recordar(S, ['tab', 'temp', 'comp', 'sel', 'busca', 'F', 'modelo', 'color', 'partido', 'pedido', 'vista', 'precios']); // T1085
      var ABRIR = '';
      if (url.searchParams.get('ficha')) {
        var fi = url.searchParams.get('ficha'); S.tab = 'entregas'; S.F.que = 'todos';
        if (/^CMS/.test(fi)) ABRIR = fi; else S.sel = fi;
        url.searchParams.delete('ficha'); history.replaceState(history.state, '', url.pathname + url.search);
      }
      var DESHACER = null, RELOJ = null, D = null; // D: el diseño que se está cambiando (T1118)
      function leerLocal(k) { try { return localStorage.getItem(CLAVE + '_' + k) || ''; } catch (e) { return ''; } }
      function guardarLocal(k, v) { try { localStorage.setItem(CLAVE + '_' + k, v); } catch (e) { /* el navegador no deja guardar: solo no se recuerda */ } }

      el.classList.add('aj5', 'cm6');
      el.innerHTML = (SOCIO ? '<div class="aj5-barra cm6-barra"><div class="u-pestanas" role="tablist">' + PESTANAS.map(function (p) { return '<button type="button" role="tab" data-tab="' + p[0] + '">' + p[1] + '</button>'; }).join('') + '</div>' +
          '<label class="aj5-temp" id="cm-temp-l"><span class="u-oculto">Temporada</span><select id="cm-temp"></select></label>' +
          '<button type="button" class="u-btn" id="cm-filtros" data-filtros data-cab-filtrar hidden>' + ICO.filtro + '<span id="cm-filtros-t">Filtros</span></button></div><div class="eq5-chips" id="cm-chips"></div>' : '') +
        '<div class="aj5-cuerpo" id="cm-cuerpo">' + window.UN.esqueleto('lista', 8, 'Buscando las camisetas…') + '</div>' +
        '<div class="cm6-deshacer" id="cm-deshacer" role="status" hidden></div>' +
        '<div class="u-velo" id="cm-velo"><div class="u-ventana" role="dialog" aria-modal="true" aria-labelledby="cm-vt"><div class="n-ventana" id="cm-vent"></div></div></div>';
      var $ = function (id) { return el.querySelector('#' + id); };
      var cuerpo = $('cm-cuerpo'), velo = $('cm-velo'), vent = $('cm-vent');
      var M = {};

      function filas(t) { try { return T.filas(t) || []; } catch (e) { return []; } }
      function preparar() {
        var h = hoy();
        M.h = h;
        M.disenos = window.KN_CAMISETA.porModelo(filas('CAMISETAS_DISENOS'));
        if (!SOCIO) { M.partidos = partidosArbitro(filas('CAMISETAS_PARTIDO'), h); return; }
        M.temps = filas('TEMPORADAS');
        M.temp = M.temps.filter(function (t) { return t.ID === S.temp; })[0] || temporadaDe(M.temps, h);
        if (M.temp) S.temp = M.temp.ID;
        var deT = function (x) { return !M.temp || !x.ID_TEMPORADA || x.ID_TEMPORADA === M.temp.ID; };
        M.equipos = filas('CAMISETAS_EQUIPOS').filter(deT);
        M.cams = filas('CAMISETAS_LISTA').filter(deT);
        M.camsEq = porClave(M.cams, 'ID_INSCRIPCION_EQUIPO');
        M.ixEq = indice(M.equipos); M.ixCam = indice(M.cams);
        M.equipos.forEach(function (e) { e.NO_COINCIDEN = noCoinciden(M.camsEq[e.ID]).length; });
        M.comps = filas('CAMISETAS_COMPETICIONES');
        M.compsT = M.comps.filter(deT);
        M.avisos = filas('CAMISETAS_AVISOS').filter(deT);
        M.stock = filas('CAMISETAS_STOCK');
        M.pedidos = filas('CAMISETAS_PEDIDOS');
        M.provs = filas('CAMISETAS_PROVEEDORES');
        M.modelos = filas('CAMISETAS_MODELOS');
        M.colores = filas('COLORES'); M.ixColor = indice(M.colores);
        M.catalogo = filas('CATALOGO');
        M.lineas = filas('PEDIDOS_LINEAS');
        if (!S.modelo || !M.modelos.some(function (m) { return m.ID === S.modelo; })) {
          var conStock = M.modelos.filter(function (m) { return M.stock.some(function (s) { return s.ID_MODELO === m.ID; }); });
          S.modelo = (conStock[0] || M.modelos[0] || {}).ID || '';
        }
      }
      /** T1118 · La camiseta de una fila (con su modelo y su color): la de una jugadora por detrás, con su dorsal; la de un equipo
       *  o un color, por delante. */
      function dibujo(x, lado, mini) {
        return window.KN_CAMISETA.dibujo({ hex: x.COLOR_HEX, tinta: x.ESTAMPADO || ((M.ixColor || {})[x.ID_COLOR] || {}).ESTAMPADO, diseno: M.disenos[x.ID_MODELO], lado: lado, dorsal: lado === 'e' ? x.DORSAL : null, mini: mini });
      }
      function camiseta(c, grande) { return dibujo(c, 'e', !grande); }
      function camisetaEq(e, grande) { return dibujo(e, 'f', !grande); }
      function camisetaColor(id, hex) { return dibujo({ ID_COLOR: id, COLOR_HEX: hex, ID_MODELO: S.modelo }, 'f', true); }
      function llamar(fn, args) {
        return ctx.llamar(fn, [args]).then(function (r) { return T.refrescar(CAMBIA[fn] || [], true).catch(nada).then(function () { return r; }); });
      }
      function vacio(t, d, boton) { return '<div class="aj5-vacio"><b>' + texto(t) + '</b>' + (d ? '<span>' + texto(d) + '</span>' : '') + (boton || '') + '</div>'; }
      function ap(titulo, sub, html) { return '<section class="aj5-ap"><h3>' + texto(titulo) + (sub !== '' && sub != null ? ' <span>' + texto(sub) + '</span>' : '') + '</h3>' + html + '</section>'; }
      function marco(listaHtml, fichaHtml) {
        return '<div class="aj5-partida' + (fichaHtml ? ' aj5-con' : '') + '">' + listaHtml + (fichaHtml ? '<aside class="aj5-ficha" aria-label="Ficha"><button type="button" class="u-btn u-btn-texto aj5-volver" data-volver>' +
          ICO.atras + 'Volver a la lista</button>' + fichaHtml + '</aside>' : '') + '</div>';
      }
      function cifra(n, et, ayuda, clase) { return '<div class="cm6-cifra' + (clase ? ' ' + clase : '') + '"><b>' + texto(n) + '</b><span>' + texto(et) + '</span>' + (ayuda ? '<small>' + texto(ayuda) + '</small>' : '') + '</div>'; }

      /* ---------- pintar ---------- */

      function pintar() {
        if (!ctx.abierta()) return;
        preparar();
        if (D) { if (!cuerpo.querySelector('.cm6-dis')) pintarDiseno(); return; } // T1118: lo que se está diseñando no se pisa al llegar datos
        if (!SOCIO) { cuerpo.innerHTML = S.partido ? htmlPartido() : htmlPartidos(); return; }
        [].forEach.call(el.querySelectorAll('[data-tab]'), function (b) { b.setAttribute('aria-selected', b.getAttribute('data-tab') === S.tab ? 'true' : 'false'); });
        var ts = $('cm-temp');
        ts.innerHTML = opciones(tempsOrden().map(function (t) { return [t.ID, 'Temporada ' + t.NOMBRE]; }), S.temp);
        // T1103 · En el diseño nuevo, dentro de Filtros (como Equipos): Entregas ya tiene ese botón; Pedidos y Diseños llevan el de la barra.
        var conTemp = M.temps.length > 1 && ['stock', 'recuento'].indexOf(S.tab) < 0, deOtra = conTemp && otraTemp();
        $('cm-temp-l').hidden = !!ctx.disenoNuevo || !conTemp;
        $('cm-filtros').hidden = !ctx.disenoNuevo || !conTemp || S.tab === 'entregas';
        $('cm-filtros-t').textContent = 'Filtros' + (deOtra ? ' (1)' : '');
        $('cm-chips').innerHTML = deOtra && S.tab !== 'entregas' ? '<button type="button" class="eq5-chip" data-quitar-temp>' + texto('Temporada ' + M.temp.NOMBRE) + ' <span aria-hidden="true">' + window.UN.icono('x') + '</span></button>' : '';
        var html = S.tab === 'stock' ? htmlStock() : S.tab === 'pedidos' ? htmlPedidos() : S.tab === 'recuento' ? htmlRecuento() : S.tab === 'modelos' ? htmlDisenos() : htmlEntregas();
        cuerpo.innerHTML = html;
        if (S.tab === 'pedidos' && S.pedido) registro(S.pedido);
        el.classList.toggle('aj5-con-ficha', !!S.sel && !!cuerpo.querySelector('.aj5-ficha'));
      }

      /* ---------- entregas ---------- */

      function htmlEntregas() {
        var h = M.h, F = S.F;
        var comps = M.compsT.filter(function (c) { return M.equipos.some(function (e) { return e.ID_COMPETICION === c.ID; }); }).map(function (c) { return [c.ID, c.NOMBRE]; });
        var ligas = opcionesDe(M.equipos, 'ID_LIGA', 'LIGA'), cols = opcionesDe(M.equipos, 'ID_COLOR', 'COLOR');
        if (M.equipos.some(function (e) { return !e.ID_COLOR; })) cols.push(['-', 'Sin color']);
        [['comp', comps], ['liga', ligas], ['color', cols]].forEach(function (x) { if (F[x[0]] && !x[1].some(function (o) { return o[0] === F[x[0]]; })) F[x[0]] = ''; });
        if (!QUE.some(function (x) { return x[0] === F.que; })) F.que = 'hacer';
        var cu = cuentas(M.equipos, F, S.busca, M.camsEq, h);
        var cab = '<div class="cm6-filtro" role="group" aria-label="Qué enseñar">' + QUE.map(function (x) {
          return '<button type="button" data-que="' + x[0] + '" aria-pressed="' + (F.que === x[0]) + '"' + (x[0] === 'recuperar' && cu.recuperar ? ' class="cm6-mal"' : '') + '><b>' + cu[x[0]] + '</b>' + texto(x[1]) + (x[0] === 'camino' && cu.llegan ? '<small>Llegan el ' + fecha(cu.llegan, true) + '</small>' : '') + '</button>';
        }).join('') + '</div>';
        var filtro = function (k, et, ops) { return ops.length < 2 && !F[k] ? '' : '<select class="cm6-sel' + (F[k] ? ' on' : '') + '" id="cm-f-' + k + '" data-filtro="' + k + '" aria-label="' + texto(et) + '">' + opciones(ops, F[k], k === 'juegan' ? undefined : et) + '</select>'; };
        var hayTemp = !!ctx.disenoNuevo && M.temps.length > 1;
        var mandos = '<div class="cm6-mandos cm6-fila-f"><label class="aj5-busca cm6-busca" data-cab-buscar><span class="u-oculto">Buscar equipo, jugadora, color o «7M»</span><input type="search" id="cm-busca" autocomplete="off" placeholder="Equipo o jugadora" value="' + texto(S.busca) + '"></label>' +
          filtro('juegan', 'Cuándo juegan', JUEGAN) + filtro('liga', 'Todas las ligas', ligas) + filtro('color', 'Cualquier color', cols) + (comps.length > 1 ? filtro('comp', 'Todas las competiciones', comps) : '') +
          (hayTemp ? '<select class="cm6-sel' + (otraTemp() ? ' on' : '') + '" id="cm-temp-f" aria-label="Temporada">' + opciones(tempsOrden().map(function (t) { return [t.ID, 'Temporada ' + t.NOMBRE]; }), S.temp) + '</select>' : '') +
          (S.busca || F.juegan || F.liga || F.color || F.comp ? '<button type="button" class="u-btn u-btn-texto" data-limpiar>Quitar filtros</button>' : '') + '</div>';
        var lst = filtrarEquipos(M.equipos, S.F, S.busca, M.camsEq, h);
        var g = gruposEquipos(lst, h);
        var resto = M.equipos.filter(function (e) { return grupoDe(e, h) === 'ok'; }).length;
        var tabla = !M.equipos.length ? vacio('Aún no hay camisetas esta temporada', 'Salen solas cuando cada equipo elige su color y su competición tiene modelo (pestaña Diseños).') :
          !g.length ? vacio('Nada que hacer con estos filtros', S.busca ? 'Nada casa con «' + S.busca + '».' : F.juegan || F.liga || F.color || F.comp ? 'Quita alguno para ver más equipos.' : 'Todo está entregado.') :
          '<div class="aj5-lista"><table class="u-tabla aj5-t cm6-t cm6-te"><thead><tr><th>Equipo</th><th>Qué le falta</th><th class="cm6-pc">Próximo partido</th></tr></thead><tbody>' +
          g.map(function (x) {
            return '<tr class="aj5-grp"><td colspan="3">' + texto(x.titulo) + '</td></tr>' + x.filas.map(function (e) {
              var q = queFalta(e, M.camsEq[e.ID], h), p = partidoTxt(e, h), q0 = q[0] || { t: 'Todo entregado', d: '' };
              var fc = camsFila(M.camsEq[e.ID], F.que), pr = progreso(e);
              if (QUE_CAMS[F.que] && fc) q0 = { t: fc.cams.length + ' ' + QUE.filter(function (y) { return y[0] === F.que; })[0][1].toLowerCase(), d: F.que === 'camino' && e.LLEGAN ? 'Llegan el ' + fecha(e.LLEGAN, true) : '', c: F.que === 'recuperar' ? 'bl' : '' };
              var mas = QUE_CAMS[F.que] ? 0 : q.length - 1;
              return '<tr data-sel="' + texto(e.ID) + '" tabindex="0"' + (S.sel === e.ID ? ' aria-current="true"' : '') + ' class="cm6-eq' + (esBaja(e) ? ' aj5-baja' : '') + '">' +
                '<td><span class="cm6-e">' + camisetaEq(e) + '<span><b>' + texto(e.NOMBRE) + '</b><small>' + texto(esBaja(e) ? 'De baja' : e.LIGA || e.COMPETICION) + '</small>' + (pr.total ? '<small>' + pr.hechas + ' de ' + pr.total + ' entregadas</small>' : '') +
                  (pr.total && !esBaja(e) ? barra(pr.hechas, pr.total) : '') + '</span></span></td>' +
                '<td>' + (fc ? '<span class="cm6-minis">' + fc.cams.slice(0, 4).map(function (c) { return camiseta(c); }).join('') + (fc.cams.length > 4 ? '<i>+' + (fc.cams.length - 4) + '</i>' : '') + '</span>' : '') +
                  '<b class="' + (q0.c === 'bl' ? 'cm6-rojo' : q0.c === 'pr' ? 'cm6-ambar' : '') + '">' + texto(q0.t) + (mas > 0 ? ' <span class="aj5-suave">y ' + mas + ' más</span>' : '') + '</b><small>' + texto(q0.d) + '</small></td>' +
                '<td class="cm6-pc">' + texto(p.t) + '<small class="' + (p.sin ? 'cm6-ambar' : '') + '">' + texto(p.d) + '</small></td></tr>';
            }).join('');
          }).join('') + '</tbody></table>' + (resto && S.F.que === 'hacer' && !S.busca ? '<p class="aj5-nota">' + plural(resto, 'equipo más lo tiene', 'equipos más lo tienen') + ' todo entregado. <button type="button" class="u-btn u-btn-texto" data-que="todos">Ver todos</button></p>' : '') + '</div>';
        var e = S.sel && M.ixEq[S.sel];
        return cab + mandos + marco(tabla, e ? fichaEquipo(e) : '');
      }
      function tempsOrden() { return M.temps.slice().sort(function (a, b) { return String(b.FECHA_INICIO).localeCompare(String(a.FECHA_INICIO)); }); }
      /** T1103 · En el diseño nuevo, si la temporada elegida no es la de ahora: cuenta como un filtro y se ve su nombre. */
      function otraTemp() { return !!ctx.disenoNuevo && !!M.temp && M.temp.ID !== (temporadaDe(M.temps, hoy()) || {}).ID; }
      function ponerTemp(id) { S.temp = id; S.sel = ''; S.pedido = ''; S.F.comp = S.F.liga = S.F.color = ''; }
      function fichaEquipo(e) {
        var h = M.h, cams = (M.camsEq[e.ID] || []).slice().sort(ordenDorsal), ll = lleva(e, h);
        var act = cams.filter(function (c) { return c.QUE !== 'sin'; }), hechas = act.filter(function (c) { return c.QUE === 'hecha'; });
        var ver = S.todas ? act : act.filter(function (c) { return c.QUE !== 'hecha' || noCoinciden([c]).length; });
        var prep = cams.filter(function (c) { return c.QUE === 'entregar'; });
        var avs = M.avisos.filter(function (a) { return a.ID_INSCRIPCION_EQUIPO === e.ID; });
        return '<div class="aj5-fcab eq5-fcab">' + camisetaEq(e, true) + '<div><h2>' + texto(e.NOMBRE) + '</h2><span class="aj5-suave">' +
            texto([esBaja(e) ? 'De baja' : e.LIGA, [e.MODELO, e.COLOR ? String(e.COLOR).toLowerCase() : ''].filter(Boolean).join(', ')].filter(Boolean).join('. ')) + '</span>' +
            (progreso(e).total && !esBaja(e) ? '<span class="cm6-avance"><b>' + progreso(e).hechas + ' de ' + progreso(e).total + '</b> entregadas' + barra(progreso(e).hechas, progreso(e).total) + '</span>' : '') + '</div></div>' +
          (n0(e.RECUPERAR) ? '<div class="aj5-toca"><div><b>' + plural(n0(e.RECUPERAR), 'camiseta por recuperar', 'camisetas por recuperar') + '</b>De jugadoras que se han dado de baja. Al devolverla, toca su nombre › «La ha devuelto».</div>' +
            '<button type="button" class="u-btn" data-recuperar-msg="' + texto(e.ID) + '">' + ICO.msj + 'Pedírsela a la capitana</button></div>' : '') +
          (ll ? '<div class="aj5-toca' + (ll.mal ? '' : ' aj5-toca-ok') + '"><div><b>' + texto(ll.t) + '</b>' + texto(ll.d) + '</div></div>' : '') +
          avs.filter(function (a) { return a.TIPO !== 'hoy'; }).map(function (a) { return '<div class="aj5-toca"><div><b>' + texto(a.TITULO.replace(e.NOMBRE + ': ', '')) + '</b>' + texto(a.DETALLE) + '</div></div>'; }).join('') +
          ap('Jugadoras', String(act.length), (ver.length ? ver.map(function (c) {
            var b = botonFila(c);
            return '<div class="aj5-per cm6-jug" data-cam="' + texto(c.ID) + '" role="button" tabindex="0"' + (b ? ' data-desliza="' + b.t + '"' : '') + '>' + camiseta(c) + '<span><b>' + texto(c.NOMBRE) + '</b><small>' + (c.DORSAL != null && c.DORSAL !== '' ? 'Dorsal ' + texto(c.DORSAL) + ', talla ' : 'Talla ') + texto(c.TALLA) +
              (si(c.PERSONALIZADA) && c.PRECIO ? ', personalizada' : '') + '</small></span><span class="aj5-fin">' +
              (b ? '<button type="button" class="u-btn cm6-marca" data-desliza-boton data-marcar="' + texto(c.ID) + '" data-estado="' + b.estado + '" data-visto="' + texto(c.ESTADO) + '" style="--c:var(--estado-' + COLOR_ESTADO[b.estado] + ')">' + b.t + '</button>'
                : '<span class="cm6-est cm6-e-' + texto(c.QUE) + '">' + texto(estadoTxt(c)) + (c.QUE === 'hecha' && c.FECHA_ENTREGA ? '<small>' + fecha(c.FECHA_ENTREGA, true) + '</small>' : c.QUE === 'pedida' ? '<small>' + (si(c.PEDIDO_LLEGADO) ? 'Pendiente con el proveedor' : c.PEDIDO_LLEGA ? 'Llega el ' + fecha(c.PEDIDO_LLEGA, true) : 'Pedida') + '</small>' : '') + '</span>') +
              '</span></div>';
          }).join('') : '<p class="aj5-nota">' + (act.length ? 'Todas tienen su camiseta.' : 'Aún no tiene camisetas: salen al elegir su color.') + '</p>') +
            (hechas.length && !S.todas ? '<p class="aj5-nota"><button type="button" class="u-btn u-btn-texto" data-todas>Y ' + plural(hechas.length, 'entregada más', 'entregadas más') + '</button></p>' : '')) +
          (prep.length > 1 ? '<div class="n-botones"><button type="button" class="u-btn u-btn-accion" data-todo="' + texto(e.ID) + '">Entregar todo el equipo (' + prep.length + ')</button></div>' : '') +
          ap('El pack', plural(n0(e.INCLUIDAS), 'incluida', 'incluidas') + ', ' + plural(n0(e.PERSONALIZADAS), 'personalizada', 'personalizadas'),
            '<dl class="aj5-dl"><div><dt>Les quedan del pack</dt><dd>' + texto(e.PACK_LIBRES || 'Ninguno') + '</dd></div>' + (e.REPETIDOS ? '<div><dt>Dorsales repetidos</dt><dd class="cm6-ambar">' + texto(repetidosTxt(cams).join(' ') || e.REPETIDOS) + '</dd></div>' : '') +
            (n0(e.PERSONALIZADAS) && e.PRECIO ? '<div><dt>Personalizadas</dt><dd>' + euros(e.PRECIO) + ' cada una, con la inscripción</dd></div>' : '') + '</dl>' +
            '<div class="aj5-bots"><button type="button" class="u-btn" data-mensaje="' + texto(e.ID) + '">' + ICO.msj + 'Mensaje al equipo</button></div>');
      }

      /* ---------- la ficha de una camiseta ---------- */

      function fichaCamiseta(id) {
        var c = M.ixCam[id]; if (!c) return;
        ventana('<div class="cm6-fcami">' + camiseta(c, true) + '<h2 id="cm-vt">' + texto(c.NOMBRE) + '</h2></div><p class="u-nota">' + texto(c.EQUIPO + ', talla ' + c.TALLA + (c.COLOR ? ', ' + String(c.COLOR).toLowerCase() : '')) + '</p>' +
          '<p>' + pill(estadoTxt(c), COLOR_ESTADO[c.ESTADO]) + (si(c.PERSONALIZADA) ? ' ' + pill('Personalizada' + (c.PRECIO ? ', ' + euros(c.PRECIO) : ''), 'pr') : '') + '</p>' +
          (si(c.NO_COINCIDE) ? '<p class="aj5-nota">Se ha inscrito con <b>' + texto(corto(nueva(c).d, nueva(c).t)) + '</b> y su camiseta es ' + texto(corto(c.DORSAL, c.TALLA)) + '.' +
            (c.ESTADO === 'Pedida' ? ' Cuando llegue, decide qué hacer con ella.' : '') + '</p>' : '') +
          '<h3 class="cm6-h">Qué le pasó</h3><div id="cm-hist" class="cm6-hist"><p class="aj5-nota">Cargando…</p></div>' +
          (acciones(c).length ? '<h3 class="cm6-h">Qué hacer</h3><div class="cm6-acc">' + acciones(c).map(function (a) {
            return '<button type="button" class="u-btn' + (a.peligro ? ' cm6-peligro' : '') + '" data-acc="' + texto(a.id) + '"><span><b>' + texto(a.t) + '</b>' + (a.d ? '<small>' + texto(a.d) + '</small>' : '') + '</span></button>';
          }).join('') + '</div>' : '') +
          '<div class="n-botones"><button type="button" class="u-btn" data-cerrar>Cerrar</button></div>', function () {
          vent.onclick = function (ev) {
            var b = ev.target.closest('[data-acc]'); if (!b) return;
            accion(c, b.getAttribute('data-acc'));
          };
        });
        ctx.llamar('historial_fila', [{ tabla: 'camisetas', fila: id, limite: 30 }]).then(function (r) {
          var hs = historia(Array.isArray(r) ? r.slice().reverse() : []), d = vent.querySelector('#cm-hist');
          if (!d) return;
          d.innerHTML = hs.length ? hs.map(function (x) { return '<div class="cm6-paso"><span>' + fecha(x.cuando, true) + '</span><b>' + texto(x.t) + '</b>' + (x.quien ? '<small>Por ' + texto(x.quien) + '</small>' : '') + '</div>'; }).join('')
            : '<p class="aj5-nota">Sin cambios apuntados desde la carga de los datos.</p>';
        }, function () { var d = vent.querySelector('#cm-hist'); if (d) d.innerHTML = '<p class="aj5-nota">No se ha podido leer su historia.</p>'; });
      }
      function accion(c, a) {
        if (a === 'talla') return formTalla(c);
        if (a === 'reponer') return formReponer(c);
        if (a === 'recuperar' || a === 'rota') return hacer('camisetas_recuperar', { id: c.ID, rota: a === 'rota' }, a === 'rota' ? 'Recuperada rota' : 'Recuperada: vuelve al local');
        if (a === 'sin') return hacer('camisetas_marcar', { ids: [c.ID], estado: 'Sin camiseta', vistos: [c.ESTADO] }, 'Sin camiseta');
        return marcar([c.ID], a, [c.ESTADO], c.NOMBRE);
      }
      function hacer(fn, args, msg) {
        return llamar(fn, args).then(function (r) { cerrar(); ctx.aviso(msg + (r && r.huecos && r.huecos.length ? '. Su hueco en el pedido pasa a otra' : '')); pintar(); }, function (er) { ctx.aviso(limpio(er)); });
      }
      /** Marca y deja «Deshacer» unos segundos: vuelven al estado de antes. */
      function marcar(ids, estado, vistos, quien) {
        return llamar('camisetas_marcar', { ids: ids, estado: estado, vistos: vistos }).then(function () {
          cerrar(); pintar();
          var vuelta = vistos && vistos[0];
          var t = (quien && ids.length === 1 ? quien + ', ' : ids.length > 1 ? ids.length + ' camisetas, ' : '') + estado.toLowerCase();
          if (vuelta && ['Preparada', 'Entregada', 'Por preparar'].indexOf(estado) >= 0 && ['Preparada', 'Entregada', 'Por preparar'].indexOf(vuelta) >= 0) deshacer(t, ids, vuelta, estado);
          else ctx.aviso(t.charAt(0).toUpperCase() + t.slice(1));
        }, function (er) { ctx.aviso(limpio(er)); pintar(); });
      }
      function deshacer(t, ids, vuelta, ahora) {
        var d = $('cm-deshacer');
        DESHACER = { ids: ids, vuelta: vuelta, ahora: ahora };
        d.innerHTML = '<span>' + texto(t.charAt(0).toUpperCase() + t.slice(1)) + '</span><button type="button" class="u-btn u-btn-texto" data-deshacer>Deshacer</button>';
        d.hidden = false;
        clearTimeout(RELOJ);
        RELOJ = setTimeout(function () { d.hidden = true; DESHACER = null; }, 15000);
      }
      function formTalla(c) {
        var n = nueva(c), otroDorsal = String(n.d || '') !== String(c.DORSAL || '');
        formulario('Talla equivocada', c.NOMBRE + ', ' + corto(c.DORSAL, c.TALLA), campo('La talla buena', sel('f-talla', TALLAS.filter(function (t) { return otroDorsal || t !== c.TALLA; }), si(c.NO_COINCIDE) ? n.t : '', 'Elige')) +
          (otroDorsal ? '<p class="aj5-nota">Pasa al ' + texto(n.d) + ', el dorsal con que se ha inscrito.</p>' : '') +
          (c.QUE === 'hecha' || c.QUE === 'entregar' || c.QUE === 'preparar' ? '<p class="aj5-nota">La de talla ' + texto(c.TALLA) + ' vuelve al local como libre y la buena queda por pedir (o se le da una del local si la hay).</p>' : ''),
          'Cambiar la talla', function () {
            if (!val('f-talla')) throw new Error('Elige la talla.');
            return llamar('camisetas_talla', { id: c.ID, talla: val('f-talla') }).then(function () { return (otroDorsal ? corto(n.d, val('f-talla')) : 'Talla ' + val('f-talla')) + ', por pedir'; });
          });
      }
      function formReponer(c) {
        var n = nueva(c), nc = corto(n.d, n.t);
        var libre = M.stock.some(function (s) { return s.ID_MODELO === c.ID_MODELO && s.ID_COLOR === c.ID_COLOR && String(s.DORSAL || '') === String(n.d || '') && s.TALLA === n.t && n0(s.LIBRES) > 0; });
        var cobra = seCobra(c);
        formulario('Hacerle otra', c.NOMBRE + ', ' + corto(c.DORSAL, c.TALLA),
          (si(c.NO_COINCIDE) ? '<p class="aj5-nota">La nueva, ' + texto(nc) + ', con lo que puso al inscribirse; la ' + texto(corto(c.DORSAL, c.TALLA)) + ' se la queda.</p>' : '') +
          radios('f-como', [['local', 'Darle una del local', libre ? 'Hay una ' + nc + ' libre' : 'No hay ninguna ' + nc + ' libre', !libre], ['pedir', 'Pedirla', 'Va en el próximo pedido']], libre ? 'local' : 'pedir') +
          '<label class="aj5-check"><input type="checkbox" id="f-cobrar"' + (cobra ? ' checked' : '') + '><span>Cobrarla' + (c.PRECIO || M.ixEq[c.ID_INSCRIPCION_EQUIPO] ? ', ' + euros((M.ixEq[c.ID_INSCRIPCION_EQUIPO] || {}).PRECIO || c.PRECIO) : '') + '<small class="aj5-ayuda">' +
            (cobra ? 'Consta entregada el ' + fecha(c.FECHA_ENTREGA, true) + ': se cobra.' : 'No consta entregada: el error es nuestro, va gratis.') + '</small></span></label>' +
          campo('Qué pasó', inp('f-motivo', c.ESTADO === 'No aparece' ? 'Dice que no la tiene' : si(c.NO_COINCIDE) ? 'Se ha inscrito con ' + nc : 'Se ha perdido', 'text', ' maxlength="140"')),
          'Hacerle otra', function () {
            return llamar('camisetas_reponer', { id: c.ID, como: marcado('f-como') || 'pedir', cobrar: val('f-cobrar'), motivo: val('f-motivo') })
              .then(function (r) { return (marcado('f-como') === 'local' ? 'Una del local, por preparar' : 'Pedida en el próximo pedido') + (r && r.cobrar ? '; se cobra' : ''); });
          });
      }
      function formTodo(e) {
        var prep = (M.camsEq[e.ID] || []).filter(function (c) { return c.QUE === 'entregar'; }).sort(ordenDorsal);
        formulario('Entregar todo el equipo', e.NOMBRE, '<div class="cm6-lista-ck">' + prep.map(function (c) {
          return '<label class="aj5-check"><input type="checkbox" name="f-c" value="' + texto(c.ID) + '" data-visto="' + texto(c.ESTADO) + '" checked>' + camiseta(c) + '<span><b>' + texto(corto(c.DORSAL, c.TALLA)) + '</b> ' + texto(c.NOMBRE) + '</span></label>';
        }).join('') + '</div><p class="aj5-nota">Quita las que no se lleven hoy.</p>', 'Entregarlas', function () {
          var ids = [].map.call(vent.querySelectorAll('input[name="f-c"]:checked') || [], function (x) { return x.value; });
          if (!ids.length) throw new Error('Marca alguna.');
          return marcar(ids, 'Entregada', ids.map(function () { return 'Preparada'; }), '').then(function () { return ''; });
        });
      }
      function verMensaje(e, recuperar) {
        var t = recuperar ? mensajeRecuperar(e, M.camsEq[e.ID]) : mensajeEquipo(e, M.camsEq[e.ID]);
        ventana('<h2 id="cm-vt">' + (recuperar ? 'Pedir las camisetas de las bajas' : 'Mensaje al equipo') + '</h2><p class="u-nota">Para ' + texto(e.A_QUIEN || e.CAPITANA || 'la capitana') + (e.VIA === 'Grupo' ? '. Es menor: cópialo y pégalo en el grupo de capitanas.' : e.VIA === 'Contacto' ? ', la persona adulta del equipo, por WhatsApp.' : e.VIA === 'Falta' ? '. Es menor y falta la persona adulta: ponla en la ficha del equipo.' : ', por WhatsApp.') + '</p><textarea class="cm6-msg" id="f-msg" rows="9" readonly>' + texto(t) + '</textarea>' +
          '<div class="n-botones">' + (e.CAPITANA_TELEFONO ? '<a class="u-btn u-btn-accion" href="https://wa.me/' + texto(String(e.CAPITANA_TELEFONO).replace(/\D/g, '')) + '?text=' + encodeURIComponent(t) + '" target="_blank" rel="noopener">' + ICO.msj + 'Abrir WhatsApp</a>' : '') +
          '<button type="button" class="u-btn" data-copiar>' + ICO.copiar + 'Copiar el mensaje</button><button type="button" class="u-btn" data-cerrar>Cerrar</button></div>', function () {
          vent.onclick = function (ev) { if (ev.target.closest('[data-copiar]')) copiar(t); };
        });
      }
      function copiar(t) {
        var ok = function () { ctx.aviso('Copiado'); };
        try { if (navigator.clipboard) { navigator.clipboard.writeText(t).then(ok, function () { ctx.aviso('No se ha podido copiar: selecciónalo a mano'); }); return; } } catch (e) { /* sin portapapeles: sigue a copiar a mano */ }
        ctx.aviso('Selecciónalo y cópialo a mano');
      }

      /* ---------- stock ---------- */

      function selModelo(id) {
        return M.modelos.length > 1 ? '<label class="aj5-temp"><span class="u-oculto">Modelo</span><select id="' + id + '">' + opciones(M.modelos.map(function (m) { return [m.ID, m.NOMBRE]; }), S.modelo) + '</select></label>' : '';
      }
      function htmlStock() {
        var mod = M.modelos.filter(function (m) { return m.ID === S.modelo; })[0] || {};
        var cs = cuadro(M.stock, S.modelo, M.colores);
        var tot = cs.reduce(function (s, c) { return { local: s.local + c.local, libres: s.libres + c.libres, camino: s.camino + c.camino, mal: s.mal + c.mal }; }, { local: 0, libres: 0, camino: 0, mal: 0 });
        var h = '<div class="cm6-mandos">' + selModelo('cm-modelo') + '<button type="button" class="u-btn" data-sacar>' + ICO.menos + 'Sacar del local</button><button type="button" class="u-btn" data-tab="recuento">Hacer recuento</button>' +
          (n0(mod.DEL_LOCAL) ? '<button type="button" class="u-btn u-btn-accion" data-libres>Dar ' + plural(n0(mod.DEL_LOCAL), 'libre', 'libres') + ' a quien le falta</button>' : '') + '</div>' +
          '<div class="cm6-cifras">' + cifra(tot.local, 'en el local', 'En la caja sin bolsa, también las apartadas') + cifra(tot.libres, 'libres', 'No son de nadie: se dan a quien le falte') +
          cifra(tot.camino, 'en camino') + (tot.mal ? cifra(tot.mal, 'no cuadran', 'Constan más salidas que llegadas: lo arregla un recuento', 'cm6-mal') : '') + '</div>';
        if (!cs.length) return h + vacio('Nada en el local', 'Lo que llega de los pedidos y los recuentos sale aquí, color a color.');
        var tb = tablaStock(M.stock, S.modelo, M.colores, S.verStock === 'libres' ? 'LIBRES' : 'LOCAL');
        h += '<div class="cm6-solo-pc"><div class="cm6-chips" role="group" aria-label="Qué contar">' + [['local', 'En el local'], ['libres', 'Libres']].map(function (x) {
            return '<button type="button" class="cm6-chip" data-ver-stock="' + x[0] + '" aria-pressed="' + ((S.verStock || 'local') === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div>' +
          (tb.filas.length ? '<div class="aj5-lista"><table class="u-tabla aj5-t cm6-tstock"><thead><tr><th>Color</th>' + tb.columnas.map(function (k) { return '<th class="num">' + texto(k) + '</th>'; }).join('') + '<th class="num">Total</th></tr></thead><tbody>' +
            tb.filas.map(function (r) { return '<tr><td><span class="cm6-c">' + camisetaColor(r.id, r.hex) + texto(r.nombre) + '</span>' + '</td>' + r.celdas.map(function (n) { return '<td class="num' + (n < 0 ? ' cm6-rojo' : '') + '">' + (n || '') + '</td>'; }).join('') + '<td class="num"><b>' + r.total + '</b></td></tr>'; }).join('') +
            '</tbody></table></div>' : '<p class="aj5-nota">Ninguna libre de este modelo.</p>') + '</div>';
        return h + '<div class="cm6-solo-movil">' + cs.map(function (c) {
          return '<section class="aj5-ap cm6-color"><h3>' + camisetaColor(c.id, c.hex) + texto(c.nombre) + ' <span>' + plural(c.local, 'en el local', 'en el local') + ', ' + plural(c.libres, 'libre', 'libres') + (c.camino ? ', ' + c.camino + ' en camino' : '') + '</span></h3>' +
            '<div class="cm6-cuadro">' + c.filas.map(function (s) {
              var mal = n0(s.LOCAL) < 0 || n0(s.LIBRES) < 0;
              return '<div class="cm6-celda' + (mal ? ' cm6-mal' : n0(s.LIBRES) > 0 ? ' cm6-libre' : '') + '" title="' + texto(corto(s.DORSAL, s.TALLA) + ': ' + n0(s.LOCAL) + ' en el local, ' + n0(s.RESERVADAS) + ' apartadas, ' + n0(s.LIBRES) + ' libres' + (n0(s.EN_CAMINO) ? ', ' + n0(s.EN_CAMINO) + ' en camino' : '')) + '">' +
                '<span>' + texto(corto(s.DORSAL, s.TALLA) || '—') + '</span><b>' + n0(s.LOCAL) + '</b><small>' + (mal ? 'no cuadra' : n0(s.LIBRES) > 0 ? plural(n0(s.LIBRES), 'libre', 'libres') : n0(s.RESERVADAS) ? 'apartada' + (n0(s.RESERVADAS) > 1 ? 's' : '') : n0(s.EN_CAMINO) ? n0(s.EN_CAMINO) + ' en camino' : '') + '</small></div>';
            }).join('') + '</div></section>';
        }).join('') + '</div><p class="aj5-nota">«En el local»: las que hay en la caja sin bolsa, también las apartadas para alguien (por preparar). Las preparadas ya están en su bolsa y no cuentan.</p>';
      }
      function formSacar() {
        var cols = cuadro(M.stock, S.modelo, M.colores).filter(function (c) { return c.libres > 0; });
        if (!cols.length) { ctx.aviso('No hay ninguna libre en el local.'); return; }
        formulario('Sacar del local', 'Camisetas sueltas que no van a ninguna jugadora', campo('Color', sel('f-col', cols.map(function (c) { return [c.id, c.nombre]; }), cols[0].id)) +
          '<div class="aj5-dos">' + campo('Dorsal y talla', sel('f-dt', [], '')) + campo('Cuántas', inp('f-n', '1', 'number', ' min="1" inputmode="numeric"')) + '</div>' +
          campo('Por qué', sel('f-tipo', SALEN, 'Regalada')) + campo('Para qué o quién', inp('f-motivo', '', 'text', ' maxlength="140" placeholder="Sorteo en Instagram"')),
          'Sacarlas', function () {
            var dt = String(val('f-dt')).split('|');
            return llamar('camisetas_sacar', { modelo: S.modelo, id_color: val('f-col'), dorsal: dt[0] || null, talla: dt[1], cantidad: parseInt(val('f-n'), 10) || 0, tipo: val('f-tipo'), motivo: val('f-motivo') })
              .then(function () { return 'Sacadas del local'; });
          }, function () {
            var pon = function () {
              var c = cols.filter(function (x) { return x.id === val('f-col'); })[0] || cols[0];
              vent.querySelector('#f-dt').innerHTML = opciones(c.filas.filter(function (s) { return n0(s.LIBRES) > 0; }).map(function (s) { return [(s.DORSAL || '') + '|' + s.TALLA, (corto(s.DORSAL, s.TALLA) || s.TALLA) + ' (' + plural(n0(s.LIBRES), 'libre', 'libres') + ')']; }));
            };
            pon(); vent.onchange = function (ev) { if (ev.target.id === 'f-col') pon(); };
          });
      }

      /* ---------- pedidos ---------- */

      function htmlPedidos() {
        var h = M.h;
        var avisos = M.modelos.filter(function (m) { return n0(m.POR_PEDIR) || n0(m.DEL_LOCAL); }).map(function (m) {
          // T0899: por fecha, el detalle del aviso (sin calendario dice «La competición empieza el…», no la primera jornada).
          var det = String((M.avisos.filter(function (a) { return a.ID === 'pedir:' + m.ID; })[0] || {}).DETALLE || '').replace(/\.$/, '');
          var t = m.AVISO === 'minimo' ? 'Toca pedir: ya llega al mínimo (' + n0(m.PEDIDO_MINIMO) + ')' : m.AVISO === 'fecha' ? 'Toca pedir: ' + (det ? det.charAt(0).toLowerCase() + det.slice(1) : 'la primera jornada es el ' + fecha(m.PRIMERA_JORNADA, true) + ' y el proveedor tarda ' + (n0(m.DIAS_ENTREGA) || 20) + ' días') : 'Aún no toca pedir' + (m.PEDIR_ANTES ? ': antes del ' + fecha(m.PEDIR_ANTES, true) : '');
          return '<div class="aj5-toca' + (m.AVISO ? '' : ' aj5-toca-ok') + '"><div><b>' + texto(m.NOMBRE) + ': ' + plural(n0(m.POR_PEDIR), 'por pedir', 'por pedir') + (n0(m.DEL_LOCAL) ? ' y ' + n0(m.DEL_LOCAL) + ' que se dan del local' : '') + '</b>' + texto(t) + '</div>' +
            '<button type="button" class="u-btn u-btn-accion" data-pedir="' + texto(m.ID) + '">Preparar el pedido</button></div>';
        }).join('');
        var ps = M.pedidos.filter(function (p) { return !M.temp || p.ID_TEMPORADA === M.temp.ID || enMarcha(p); }).sort(function (a, b) { return String(b.FECHA_PEDIDO).localeCompare(String(a.FECHA_PEDIDO)); });
        var marcha = ps.filter(enMarcha), cerr = ps.filter(function (p) { return !enMarcha(p); });
        var fila = function (p) {
          var n = pasoN(p);
          return '<tr data-pedido="' + texto(p.ID) + '" tabindex="0"' + (S.pedido === p.ID ? ' aria-current="true"' : '') + '><td><b>' + texto(p.ID) + '</b><small>' + texto(p.PROVEEDOR) + ', ' + fecha(p.FECHA_PEDIDO, true) + '</small></td>' +
            '<td>' + n0(p.CAMISETAS) + '<small>' + (n0(p.JUGADORAS) ? (function (x) { return x.hechas + ' de ' + plural(x.total, 'jugadora', 'jugadoras') + ' con la suya'; })(entregadasPedido(filas('CAMISETAS_LISTA'), p.ID)) : 'Para el local') + '</small></td>' +
            '<td><div class="cm6-pasos" aria-label="Paso ' + n + ' de 3">' + PASOS.map(function (x, i) { return '<i class="' + (i < n ? 'ok' : '') + (p.PASO === 'incompleto' && i === 2 ? ' mal' : '') + '"></i>'; }).join('') + '</div><small class="' + (p.PASO === 'incompleto' || (p.PASO === 'sinConfirmar') ? 'cm6-ambar' : '') + '">' + texto(pasoTxt(p, h)) + '</small></td></tr>';
        };
        var tabla = function (l) { return '<div class="aj5-lista"><table class="u-tabla aj5-t cm6-t"><thead><tr><th>Pedido</th><th>Camisetas</th><th>Paso</th></tr></thead><tbody>' + l.map(fila).join('') + '</tbody></table></div>'; };
        var lista = '<div class="cm6-mandos"><button type="button" class="u-btn" data-local>' + ICO.mas + 'Pedido para el local</button></div>' + avisos +
          (marcha.length ? '<h3 class="n-grupo">En marcha</h3>' + tabla(marcha) : '') + (cerr.length ? '<h3 class="n-grupo">Cerrados</h3>' + tabla(cerr) : '') +
          (!ps.length ? vacio('Aún no hay pedidos', 'Prepara el primero cuando haya camisetas por pedir.') : '');
        var p = S.pedido && M.pedidos.filter(function (x) { return x.ID === S.pedido; })[0];
        return marco('<div>' + lista + '</div>', p ? fichaPedido(p) : '');
      }
      function fichaPedido(p) {
        var h = M.h, prov = M.provs.filter(function (x) { return x.ID === p.ID_PROVEEDOR; })[0] || {};
        var ls = M.lineas.filter(function (l) { return l.ID_PEDIDO === p.ID; }), col = indice(M.colores), r = resumenTallas(M.lineas, p.ID);
        var falta = ls.filter(function (l) { return l.RECIBIDAS !== '' && l.RECIBIDAS != null && n0(l.RECIBIDAS) < n0(l.CANTIDAD); });
        var bot = p.PASO === 'sinConfirmar' ? '<button type="button" class="u-btn u-btn-accion" data-confirmar="' + texto(p.ID) + '">Confirmado por el proveedor</button>'
          : p.PASO === 'confirmado' ? '<button type="button" class="u-btn u-btn-accion" data-llego="' + texto(p.ID) + '">Ha llegado</button>'
          : p.PASO === 'incompleto' ? '<button type="button" class="u-btn u-btn-accion" data-resto="llegado">Han llegado las que faltaban</button><button type="button" class="u-btn" data-resto="no_vendran">Ya no vendrán</button>' : '';
        return '<div class="aj5-fcab"><div><span class="aj5-cod">' + texto(p.ID) + '</span><h2>' + texto(pasoTxt(p, h)) + '</h2><span class="aj5-suave">' + texto(p.MODELO) + ', ' + plural(n0(p.CAMISETAS), 'camiseta', 'camisetas') + '</span></div></div>' +
          '<div class="cm6-pasos cm6-pasos-g">' + PASOS.map(function (x, i) { return '<i class="' + (i < pasoN(p) ? 'ok' : '') + '"></i>'; }).join('') + '</div>' +
          (bot ? '<div class="n-botones">' + bot + '</div>' : '') +
          (p.PASO === 'incompleto' ? ap('No han venido', String(n0(p.FALTAN)), falta.map(function (l) { return '<div class="aj5-per"><span>' + muestra((col[l.ID_COLOR] || {}).COLOR_HEX) + ' <b>' + texto(corto(l.DORSAL, l.TALLA) || l.TALLA) + '</b> ' + texto((col[l.ID_COLOR] || {}).NOMBRE || '') + '</span><span class="aj5-fin">' + (n0(l.CANTIDAD) - n0(l.RECIBIDAS)) + '</span></div>'; }).join('') +
            '<p class="aj5-nota">Se quedan pendientes con el proveedor; sus jugadoras siguen esperándolas.</p>') : '') +
          ap('Proveedor', prov.NOMBRE || p.PROVEEDOR, '<dl class="aj5-dl">' + contacto(prov.CONTACTO || p.CONTACTO).map(function (x) { return '<div><dt>' + texto(x[0] || 'Contacto') + '</dt><dd>' + texto(x[1]) + '</dd></div>'; }).join('') +
            (prov.ULTIMO_PRECIO ? '<div><dt>Último precio</dt><dd>' + euros(prov.ULTIMO_PRECIO) + ' por camiseta, sin IVA</dd></div>' : '') + '</dl>') +
          ap('El pedido', '', '<dl class="aj5-dl"><div><dt>Hecho el</dt><dd>' + fecha(p.FECHA_PEDIDO) + '</dd></div>' + (p.FECHA_ESTIMADA ? '<div><dt>Llegada prevista</dt><dd>' + fecha(p.FECHA_ESTIMADA) + '</dd></div>' : '') +
            (p.FECHA_RECIBIDO ? '<div><dt>Llegó</dt><dd>' + fecha(p.FECHA_RECIBIDO) + '</dd></div>' : '') + '<div><dt>Jugadoras con la suya</dt><dd>' + (n0(p.JUGADORAS) ? entregadasPedido(filas('CAMISETAS_LISTA'), p.ID).hechas + ' de ' + entregadasPedido(filas('CAMISETAS_LISTA'), p.ID).total + barra(entregadasPedido(filas('CAMISETAS_LISTA'), p.ID).hechas, entregadasPedido(filas('CAMISETAS_LISTA'), p.ID).total) : 'Para el local') + '</dd></div>' +
            (p.PRECIO_CAMISETA ? '<div><dt>Por camiseta</dt><dd>' + euros(p.PRECIO_CAMISETA) + ' sin IVA</dd></div>' : '') + (p.TOTAL ? '<div><dt>' + (p.ID_FACTURA ? 'Pagado' : 'Total del catálogo') + '</dt><dd>' + euros(p.TOTAL) + (n0(p.PEDIDOS_FACTURA) > 1 ? ' (su parte de la factura)' : '') + '</dd></div>' : '') +
            '<div><dt>Factura</dt><dd>' + (p.ID_FACTURA ? (p.FACTURA_URL ? '<a href="' + texto(p.FACTURA_URL) + '" target="_blank" rel="noopener">' + texto(p.FACTURA_NUMERO || p.ID_FACTURA) + '</a>' : texto(p.FACTURA_NUMERO || p.ID_FACTURA)) : 'Sin factura') + '</dd></div>' +
            (p.DISENO_URL ? '<div><dt>Diseño</dt><dd><a href="' + texto(p.DISENO_URL) + '" target="_blank" rel="noopener">Ver el diseño</a></dd></div>' : '') + (p.NOTAS ? '<div><dt>Notas</dt><dd>' + texto(p.NOTAS) + '</dd></div>' : '') + '</dl>' +
            '<div class="aj5-bots"><button type="button" class="u-btn" data-extracto>' + ICO.copiar + 'Extracto para el proveedor</button><button type="button" class="u-btn" data-pdf>' + ICO.imprimir + 'PDF</button><button type="button" class="u-btn u-btn-texto" data-editar-pedido>Cambiar el pedido</button></div>') +
          ap('Registro', '', '<div class="cm6-hist" id="cm-reg"><p class="aj5-nota">Cargando…</p></div>') +
          ap('Por color', '', '<table class="aj5-mini">' + Object.keys(r).map(function (k) {
            var c = col[k] || {}, tot = Object.keys(r[k]).reduce(function (s, t) { return s + r[k][t]; }, 0);
            return '<tr><td>' + muestra(c.COLOR_HEX) + ' ' + texto(c.NOMBRE || k) + '<small> ' + TALLAS.filter(function (t) { return r[k][t]; }).map(function (t) { return t + ' ' + r[k][t]; }).join(', ') + '</small></td><td class="num">' + tot + '</td></tr>';
          }).join('') + '</table>');
      }
      /** El registro del pedido (T0814): quién lo hizo, lo confirmó, apuntó que llegó o enlazó su factura, y cuándo. */
      function registro(id) {
        ctx.llamar('historial_fila', [{ tabla: 'pedidos', fila: id, limite: 30 }]).then(function (r) {
          var d = cuerpo.querySelector('#cm-reg'); if (!d) return;
          var l = (Array.isArray(r) ? r.slice().reverse() : []).map(function (x) {
            var a = x.despues || {}; if (typeof a === 'string') { try { a = JSON.parse(a); } catch (e) { a = {}; } }
            var t = x.que === 'Alta' ? 'Pedido creado' : a.fecha_recibido ? 'Ha llegado al local' : a.confirmado === true ? 'Confirmado por el proveedor' : a.id_factura ? 'Factura enlazada' :
              a.fecha_estimada ? 'Llegada prevista: ' + fecha(a.fecha_estimada, true) : a.id_proveedor ? 'Cambiado el proveedor' : a.notas !== undefined ? 'Cambiadas las notas' : 'Cambio';
            return { cuando: String(x.cuando || '').slice(0, 10), t: t, quien: si(x.sistema) ? '' : x.quien || '' };
          });
          d.innerHTML = l.length ? l.map(function (x) { return '<div class="cm6-paso"><span>' + fecha(x.cuando, true) + '</span><b>' + texto(x.t) + '</b>' + (x.quien ? '<small>Por ' + texto(x.quien) + '</small>' : '') + '</div>'; }).join('')
            : '<p class="aj5-nota">Sin cambios apuntados desde la carga de los datos.</p>';
        }, function () { var d = cuerpo.querySelector('#cm-reg'); if (d) d.innerHTML = '<p class="aj5-nota">No se ha podido leer su registro.</p>'; });
      }
      function coloresPorPedir(modelo) {
        return filas('CAMISETAS_LISTA').filter(function (c) { return c.ID_MODELO === modelo && c.QUE === 'pedir'; }).map(function (c) { return c.ID_COLOR; });
      }
      function opcionesProv(modelo, colores) {
        return proveedoresPara(M.catalogo, M.provs, modelo, colores, M.colores).map(function (p) {
          return [p.id, p.nombre + (p.puede ? (p.ultimo ? ' (último, ' + euros(p.ultimo) + ')' : '') : ' (no hace ' + p.faltan.join(', ') + ')'), !p.puede];
        });
      }
      function formPedir(modelo) {
        var m = M.modelos.filter(function (x) { return x.ID === modelo; })[0] || {};
        var ops = opcionesProv(modelo, coloresPorPedir(modelo)), bueno = ops.filter(function (o) { return !o[2]; });
        var def = bueno.some(function (o) { return o[0] === m.ID_PROVEEDOR; }) ? m.ID_PROVEEDOR : (bueno[0] || [])[0] || '';
        formulario('Preparar el pedido', m.NOMBRE + ': ' + plural(n0(m.POR_PEDIR), 'camiseta por pedir', 'camisetas por pedir') + (n0(m.DEL_LOCAL) ? ' (antes se dan ' + n0(m.DEL_LOCAL) + ' del local)' : ''),
          campo('Proveedor', sel('f-prov', ops, def, 'Elige'), bueno.length ? 'Solo los que hacen todos sus colores.' : 'Ninguno hace todos los colores: añádelos a su catálogo en Diseños.') +
          '<div id="f-contacto"></div>' + campo('Llegada prevista', inp('f-llega', sumarDias(M.h, n0(m.DIAS_ENTREGA) || 20), 'date')) + campo('Notas', inp('f-notas', '', 'text', ' maxlength="200"')),
          'Preparar el pedido', function () {
            if (!val('f-prov')) throw new Error('Elige el proveedor.');
            return llamar('camisetas_pedir', { modelo: modelo, temporada: S.temp, proveedor: val('f-prov'), llega: val('f-llega') || null, notas: val('f-notas') || null }).then(function (r) {
              S.tab = 'pedidos'; S.pedido = r && r.id || ''; return 'Pedido ' + (r && r.id || '') + ' con ' + plural(r && r.camisetas || 0, 'camiseta', 'camisetas') + (r && r.dadas ? '; ' + r.dadas + ' del local' : '');
            });
          }, function () {
            var pon = function () { var p = M.provs.filter(function (x) { return x.ID === val('f-prov'); })[0], d = vent.querySelector('#f-contacto'); if (d) d.innerHTML = p ? '<p class="aj5-nota">' + contacto(p.CONTACTO).map(function (x) { return texto((x[0] ? x[0] + ': ' : '') + x[1]); }).join('<br>') + '</p>' : ''; };
            pon(); vent.onchange = function (ev) { if (ev.target.id === 'f-prov') pon(); };
          });
      }
      function formLocal() {
        var comps = M.compsT.filter(function (c) { return c.ID_MODELO && c.PACK; });
        if (!comps.length) { ctx.aviso('Ninguna competición de esta temporada tiene modelo y pack: ponlos en Diseños.'); return; }
        var N = {}, c0 = comps[0];
        formulario('Pedido para el local', 'Antes de que las jugadoras elijan: al llegar quedan libres. De entrada, una de cada dorsal por equipo de ese color; los dorsales bajos se acaban antes, súbelos; los que sobran, a 0.',
          campo('Competición', sel('f-comp', comps.map(function (c) { return [c.ID, c.NOMBRE]; }), c0.ID)) + '<div class="aj5-lista" id="f-rej"></div>' +
          campo('Proveedor', sel('f-prov', [], '')) + campo('Llegada prevista', inp('f-llega', sumarDias(M.h, 20), 'date')), 'Preparar el pedido', function () {
            var c = comps.filter(function (x) { return x.ID === val('f-comp'); })[0] || c0;
            [].forEach.call(vent.querySelectorAll('[data-n]') || [], function (x) { N[x.getAttribute('data-n')] = x.value; });
            var lineas = lineasLocal(leerPack(c.PACK).pack, coloresComp(c), N);
            if (!lineas.length) throw new Error('Pon cuántas de cada dorsal y color.');
            return llamar('camisetas_pedir_local', { modelo: c.ID_MODELO, temporada: S.temp, lineas: lineas, proveedor: val('f-prov') || null, llega: val('f-llega') || null })
              .then(function (r) { S.pedido = r && r.id || ''; return 'Pedido para el local: ' + plural(r && r.camisetas || 0, 'camiseta', 'camisetas'); });
          }, function () {
            var pon = function () {
              var c = comps.filter(function (x) { return x.ID === val('f-comp'); })[0] || c0, cols = coloresComp(c), pk = leerPack(c.PACK).pack, ix = indice(M.colores);
              var eqs = {}; M.equipos.forEach(function (e) { if (e.ID_COMPETICION === c.ID && !esBaja(e) && e.ID_COLOR) eqs[e.ID_COLOR] = (eqs[e.ID_COLOR] || 0) + 1; });
              var d = vent.querySelector('#f-rej');
              if (d) d.innerHTML = cols.length ? '<table class="u-tabla aj5-t cm6-tlocal"><thead><tr><th>Dorsal</th>' + cols.map(function (k) { return '<th class="num">' + muestra((ix[k] || {}).COLOR_HEX) + texto((ix[k] || {}).NOMBRE || k) + '<small>' + plural(eqs[k] || 0, 'equipo', 'equipos') + '</small></th>'; }).join('') + '</tr></thead><tbody>' +
                pk.map(function (p) { return '<tr><td><b>' + texto(corto(p.DORSAL, p.TALLA)) + '</b></td>' + cols.map(function (k) { return '<td class="num"><input type="number" min="0" inputmode="numeric" data-n="' + texto(k + '|' + p.DORSAL) + '" value="' + (eqs[k] || 0) + '" aria-label="' + texto(corto(p.DORSAL, p.TALLA) + ' ' + ((ix[k] || {}).NOMBRE || k)) + '"></td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>'
                : '<p class="aj5-nota">Ningún equipo de esta competición tiene color todavía.</p>';
              var pv = vent.querySelector('#f-prov'); if (pv) pv.innerHTML = opciones(opcionesProv(c.ID_MODELO, cols));
            };
            pon(); vent.onchange = function (ev) { if (ev.target.id === 'f-comp') pon(); };
          });
      }
      /** Los colores de los equipos de una competición (los que tienen alguno). */
      function coloresComp(c) {
        var l = []; M.equipos.forEach(function (e) { if (e.ID_COMPETICION === c.ID && !esBaja(e) && e.ID_COLOR && l.indexOf(e.ID_COLOR) < 0) l.push(e.ID_COLOR); });
        var ix = indice(M.colores);
        return l.sort(function (a, b) { return String((ix[a] || {}).NOMBRE || a).localeCompare(String((ix[b] || {}).NOMBRE || b), 'es'); });
      }
      function formConfirmar(p) {
        formulario('Confirmado por el proveedor', p.ID + ', ' + p.PROVEEDOR, campo('Llegada prevista', inp('f-llega', p.FECHA_ESTIMADA || '', 'date')), 'Guardar la llegada', function () {
          return llamar('camisetas_pedido', { id: p.ID, datos: { confirmado: true, fecha_estimada: val('f-llega') || null } }).then(function () { return 'Confirmado'; });
        });
      }
      function formLlego(p) {
        var ls = M.lineas.filter(function (l) { return l.ID_PEDIDO === p.ID; }).sort(ordenDorsal), col = indice(M.colores);
        formulario('Ha llegado el pedido', p.ID + ', ' + plural(n0(p.CAMISETAS), 'camiseta', 'camisetas'), radios('f-todo', [['si', 'Ha llegado todo'], ['no', 'Faltan algunas', 'Di cuáles: se quedan pendientes con el proveedor']], 'si') +
          '<div id="f-faltan" class="cm6-faltan" hidden>' + ls.map(function (l, i) {
            return '<label class="aj5-per"><span>' + muestra((col[l.ID_COLOR] || {}).COLOR_HEX) + ' <b>' + texto(corto(l.DORSAL, l.TALLA) || l.TALLA) + '</b> ' + texto((col[l.ID_COLOR] || {}).NOMBRE || '') + '<small>Pedidas ' + n0(l.CANTIDAD) + '</small></span>' +
              '<span class="aj5-fin"><input type="number" min="0" max="' + n0(l.CANTIDAD) + '" inputmode="numeric" value="0" id="f-f' + i + '" aria-label="Faltan"></span></label>';
          }).join('') + '</div>' + campo('Día que llegó', inp('f-dia', M.h, 'date')), 'Meterlas en el stock', function () {
            var faltan = marcado('f-todo') === 'no' ? ls.map(function (l, i) { return { id_color: l.ID_COLOR, dorsal: l.DORSAL || null, talla: l.TALLA, n: parseInt(val('f-f' + i), 10) || 0 }; }).filter(function (x) { return x.n > 0; }) : [];
            return llamar('camisetas_recibir', { id: p.ID, fecha: val('f-dia') || null, faltan: faltan }).then(function (r) { return 'En el stock: ' + (r && r.llegan || 0) + ' por preparar' + (r && r.faltan ? '; faltan ' + r.faltan : ''); });
          }, function () { vent.onchange = function (ev) { if (ev.target.name === 'f-todo') vent.querySelector('#f-faltan').hidden = marcado('f-todo') !== 'no'; }; });
      }
      function formEditarPedido(p) {
        var facts = filas('FACTURAS').filter(function (f) { return f.ID_CONTRAPARTE === p.ID_PROVEEDOR && f.TIPO !== 'Emitida'; }).sort(function (a, b) { return String(b.FECHA).localeCompare(String(a.FECHA)); });
        formulario('Cambiar el pedido', p.ID, (p.PASO === 'sinConfirmar' ? campo('Proveedor', sel('f-prov', opcionesProv(p.ID_MODELO, M.lineas.filter(function (l) { return l.ID_PEDIDO === p.ID; }).map(function (l) { return l.ID_COLOR; })), p.ID_PROVEEDOR)) : '') +
          (p.FECHA_RECIBIDO ? '' : campo('Llegada prevista', inp('f-llega', p.FECHA_ESTIMADA || '', 'date'))) +
          campo('Factura', sel('f-fac', facts.map(function (f) { return [f.ID, (f.NUMERO || f.ID) + ', ' + fecha(f.FECHA, true) + (f.BASE ? ', ' + euros(f.BASE) : '')]; }), p.ID_FACTURA || '', 'Sin factura'), 'Las del proveedor, de Economía. Una factura puede pagar varios pedidos: se reparte por camisetas.') +
          campo('Notas', inp('f-notas', p.NOTAS || '', 'text', ' maxlength="200"')), 'Guardar el pedido', function () {
            var d = { id_factura: val('f-fac') || null, notas: val('f-notas') };
            if (p.PASO === 'sinConfirmar') d.id_proveedor = val('f-prov');
            if (!p.FECHA_RECIBIDO) d.fecha_estimada = val('f-llega') || null;
            return llamar('camisetas_pedido', { id: p.ID, datos: d }).then(function () { return 'Guardado'; });
          });
      }
      function verExtracto(p) {
        var t = extracto(p, M.lineas, M.colores, M.catalogo);
        ventana('<h2 id="cm-vt">Extracto para el proveedor</h2><p class="u-nota">Sin nombres de jugadoras. Para WhatsApp o correo.</p><textarea class="cm6-msg" rows="14" readonly>' + texto(t) + '</textarea>' +
          '<div class="n-botones"><button type="button" class="u-btn u-btn-accion" data-copiar>' + ICO.copiar + 'Copiar el extracto</button>' + (navigator.share ? '<button type="button" class="u-btn" data-compartir>Compartir</button>' : '') + '<button type="button" class="u-btn" data-cerrar>Cerrar</button></div>', function () {
          vent.onclick = function (ev) { if (ev.target.closest('[data-copiar]')) copiar(t); if (ev.target.closest('[data-compartir]')) navigator.share({ title: 'Pedido ' + p.ID, text: t }).catch(nada); };
        });
      }
      /** El PDF para el proveedor: una página con la marca de Konamigas que se imprime o se guarda como PDF desde el navegador. */
      function pdf(p) {
        var col = indice(M.colores), r = resumenTallas(M.lineas, p.ID), ls = M.lineas.filter(function (l) { return l.ID_PEDIDO === p.ID; }).sort(ordenDorsal);
        var prov = M.provs.filter(function (x) { return x.ID === p.ID_PROVEEDOR; })[0] || {}, cod = {};
        M.catalogo.forEach(function (c) { if (c.ID_PROVEEDOR === p.ID_PROVEEDOR && c.ID_MODELO === p.ID_MODELO && c.CODIGO) cod[c.ID_COLOR] = c.CODIGO; });
        var marca = (document.querySelector('link[href*="marca.css"]') || {}).href || '';
        var html = '<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Pedido ' + texto(p.ID) + '</title>' + (marca ? '<link rel="stylesheet" href="' + texto(marca) + '">' : '') +
          '<style>body{font:13px/1.45 var(--fuente-texto,sans-serif);color:var(--color-texto,#111);margin:24px}h1{font-family:var(--fuente-display,sans-serif);color:var(--color-principal,#111);margin:0 0 4px}' +
          'table{border-collapse:collapse;width:100%;margin:8px 0 18px}td,th{border-bottom:1px solid #ccc;padding:4px 6px;text-align:left}th{font-size:11px;text-transform:uppercase;color:#666}.n{text-align:right}' +
          '.m{display:inline-block;width:12px;height:12px;border:1px solid #999;border-radius:2px;vertical-align:-2px;margin-right:6px}@media print{button{display:none}}</style></head><body>' +
          '<h1>Pedido ' + texto(p.ID) + '</h1><p>De <b>Konamigas</b> a ' + texto(prov.NOMBRE || p.PROVEEDOR) + ', el ' + fecha(p.FECHA_PEDIDO) + '.' + (p.FECHA_ESTIMADA ? ' Para el ' + fecha(p.FECHA_ESTIMADA) + '.' : '') + '</p>' +
          '<p>Modelo: <b>' + texto(p.MODELO) + '</b>, ' + n0(p.CAMISETAS) + ' camisetas.' + (p.DISENO_URL ? '<br>Diseño: ' + texto(p.DISENO_URL) : '') + '</p>' +
          '<h2>Resumen por color y talla</h2><table><tr><th>Color</th><th>Código</th><th>Estampado</th>' + TALLAS.map(function (t) { return '<th class="n">' + t + '</th>'; }).join('') + '<th class="n">Total</th></tr>' +
          Object.keys(r).map(function (k) { var c = col[k] || {}; return '<tr><td><span class="m" style="background:' + texto(c.COLOR_HEX || 'transparent') + '"></span>' + texto(c.NOMBRE || k) + '</td><td>' + texto(cod[k] || c.CODIGO || '') + '</td><td>' + texto(c.ESTAMPADO || '') + '</td>' +
            TALLAS.map(function (t) { return '<td class="n">' + (r[k][t] || '') + '</td>'; }).join('') + '<td class="n"><b>' + Object.keys(r[k]).reduce(function (s, t) { return s + r[k][t]; }, 0) + '</b></td></tr>'; }).join('') + '</table>' +
          '<h2>Detalle</h2><table><tr><th>Color</th><th>Dorsal</th><th>Talla</th><th class="n">Cantidad</th></tr>' + ls.map(function (l) { return '<tr><td>' + texto((col[l.ID_COLOR] || {}).NOMBRE || l.ID_COLOR) + '</td><td>' + texto(l.DORSAL || '') + '</td><td>' + texto(l.TALLA) + '</td><td class="n">' + n0(l.CANTIDAD) + '</td></tr>'; }).join('') + '</table>' +
          '<button type="button" data-imprimir>Imprimir o guardar como PDF</button></body></html>';
        var w = window.open('', '_blank');
        if (!w) { ctx.aviso('El navegador ha bloqueado la ventana: deja que se abran ventanas de esta página.'); return; }
        w.document.write(html); w.document.close();
        // T0948: la ventana hereda la CSP de la plataforma, que no deja onclick en línea.
        var bi = w.document.querySelector('[data-imprimir]');
        if (bi) bi.addEventListener('click', function () { w.print(); });
      }

      /* ---------- recuento ---------- */

      function borrador() { try { return JSON.parse(leerLocal('recuento_' + S.modelo) || '{}'); } catch (e) { return {}; } }
      function guardarBorrador(b) { guardarLocal('recuento_' + S.modelo, JSON.stringify(b)); }
      function htmlRecuento() {
        var cs = cuadro(M.stock, S.modelo, M.colores).filter(function (x) { return filasRecuento(M.stock, S.modelo, x.id).length; }), b = borrador();
        b.contado = b.contado || {}; b.revisado = b.revisado || {}; b.por = b.por || {}; b.otras = b.otras || [];
        if (!cs.length) return '<div class="cm6-mandos">' + selModelo('cm-modelo') + '</div>' + vacio('Nada que contar', 'El local de este modelo está vacío según la app. Si aparecen camisetas, «Hay otra».', '<div class="n-botones"><button type="button" class="u-btn" data-otra>' + ICO.mas + 'Hay otra</button></div>');
        if (!S.color || !cs.some(function (c) { return c.id === S.color; })) S.color = cs[0].id;
        var c = cs.filter(function (x) { return x.id === S.color; })[0], i = cs.indexOf(c);
        var fs = filasRecuento(M.stock, S.modelo, c.id);
        var todos = cs.reduce(function (l, x) { return l.concat(filasRecuento(M.stock, S.modelo, x.id)); }, []);
        var difs = diferencias(todos, b.contado), hechos = cs.filter(function (x) { return b.revisado[x.id]; }).length;
        return '<div class="cm6-mandos">' + selModelo('cm-modelo') + '<label class="aj5-temp"><span class="u-oculto">Color</span><select id="cm-color">' + opciones(cs.map(function (x) { return [x.id, x.nombre + (b.revisado[x.id] ? ' · revisado' : '')]; }), c.id) + '</select></label></div>' +
          '<div class="cm6-recuento"><div class="cm6-barra-color" style="--m:' + texto(c.hex || 'transparent') + '"></div><h2>' + texto(c.nombre) + '</h2><p class="aj5-suave">' + hechos + ' de ' + plural(cs.length, 'color contado', 'colores contados') + '</p>' +
          fs.map(function (f) {
            var v = f.clave in b.contado ? n0(b.contado[f.clave]) : f.empieza, d = v - f.dice;
            return '<div class="aj5-per cm6-cuenta' + (d ? ' cm6-dif' : '') + '">' + camiseta(c.hex, f.DORSAL, true) + '<span><b>' + texto(corto(f.DORSAL, f.TALLA) || 'Talla ' + f.TALLA) + '</b><small>La app dice ' + f.dice + (f.dice < 0 ? ' (no cuadra)' : '') + '</small>' +
              (d < 0 ? '<select data-por="' + texto(f.clave) + '" aria-label="Por qué falta">' + opciones(FALTA, b.por[f.clave] || '') + '</select>' : '') + '</span>' +
              '<span class="aj5-fin cm6-paso-n"><button type="button" class="u-btn u-btn-icono" data-cuenta="' + texto(f.clave) + '" data-d="-1" aria-label="Una menos">−</button><b class="' + (d ? 'cm6-ambar' : '') + '">' + v + '</b><button type="button" class="u-btn u-btn-icono" data-cuenta="' + texto(f.clave) + '" data-d="1" aria-label="Una más">+</button></span></div>';
          }).join('') +
          (b.otras.length ? ap('Han aparecido', String(b.otras.length), b.otras.map(function (o, i) { var cc = indice(M.colores)[o.id_color] || {};
            return '<div class="aj5-per">' + camiseta(cc.COLOR_HEX, o.dorsal, true) + '<span><b>' + texto((corto(o.dorsal, o.talla) || o.talla) + ' ' + (cc.NOMBRE || '')) + '</b><small>' + plural(o.n, 'camiseta', 'camisetas') + '</small></span>' +
              '<span class="aj5-fin"><button type="button" class="u-btn u-btn-texto" data-quitar-otra="' + i + '">Quitar esta camiseta</button></span></div>'; }).join('')) : '') +
          (difs.length ? '<div class="aj5-toca"><div><b>' + plural(difs.length, 'diferencia', 'diferencias') + ' hasta ahora</b>Se guardan al aplicar, con su motivo. Si alguien entrega mientras cuentas, no se pisa: te dice qué volver a contar.</div></div>' : '') +
          '<div class="n-botones"><button type="button" class="u-btn" data-otra>' + ICO.mas + 'Hay otra</button>' +
          (Object.keys(b.contado).length || b.otras.length || hechos ? '<button type="button" class="u-btn u-btn-texto" data-de-cero>Empezar de cero</button>' : '') +
          (i < cs.length - 1 ? '<button type="button" class="u-btn u-btn-accion" data-siguiente="' + texto(cs[i + 1].id) + '">Siguiente color: ' + texto(String(cs[i + 1].nombre).toLowerCase()) + '</button>'
            : '<button type="button" class="u-btn u-btn-accion" data-aplicar>Aplicar el recuento</button>') + '</div></div>';
      }
      function cuenta(k, d) {
        var b = borrador(); b.contado = b.contado || {};
        var f = filasRecuento(M.stock, S.modelo, S.color).filter(function (x) { return x.clave === k; })[0];
        var v = (k in b.contado ? n0(b.contado[k]) : f ? f.empieza : 0) + d;
        b.contado[k] = Math.max(0, v); guardarBorrador(b); pintar();
      }
      function aplicar() {
        var b = borrador(), todos = cuadro(M.stock, S.modelo, M.colores).reduce(function (l, x) { return l.concat(filasRecuento(M.stock, S.modelo, x.id)); }, []);
        // Las que empiezan en 0 porque no cuadraban también se corrigen aunque no se hayan tocado.
        todos.forEach(function (f) { if (f.dice < 0 && !(f.clave in (b.contado || {}))) (b.contado = b.contado || {})[f.clave] = 0; });
        var difs = diferencias(todos, b.contado || {});
        var contado = difs.map(function (x) { return { id_color: x.ID_COLOR, dorsal: x.DORSAL || null, talla: x.TALLA, n: x.n, tipo: (b.por || {})[x.clave] || null }; });
        var ixc = indice(M.colores);
        formulario('Aplicar el recuento', plural(difs.length, 'diferencia', 'diferencias') + (b.otras && b.otras.length ? ' y ' + plural(b.otras.length, 'que aparece', 'que aparecen') : ''),
          '<table class="aj5-mini">' + difs.map(function (x) { return '<tr><td>' + muestra((ixc[x.ID_COLOR] || {}).COLOR_HEX) + texto(((ixc[x.ID_COLOR] || {}).NOMBRE || '') + ' ' + (corto(x.DORSAL, x.TALLA) || x.TALLA)) +
              '<small> ' + texto(x.d < 0 ? ((b.por || {})[x.clave] || 'No se sabe por qué falta') : 'Recuento') + '</small></td><td class="num' + (x.d < 0 ? ' cm6-rojo' : '') + '"><b>' + (x.d > 0 ? '+' : '') + x.d + '</b></td></tr>'; })
            .concat((b.otras || []).map(function (o) { return '<tr><td>' + muestra((ixc[o.id_color] || {}).COLOR_HEX) + texto(((ixc[o.id_color] || {}).NOMBRE || '') + ' ' + (corto(o.dorsal, o.talla) || o.talla)) + '<small> no estaba en el cuadro</small></td><td class="num"><b>+' + o.n + '</b></td></tr>'; })).join('') + '</table>' +
          '<p class="aj5-nota">Cada cambio se apunta en el stock con tu nombre y la fecha de hoy.</p>', 'Apuntar ' + plural(difs.length + (b.otras || []).length, 'cambio', 'cambios'), function () {
            return llamar('camisetas_recuento', { modelo: S.modelo, base: baseRecuento(M.stock, S.modelo), contado: contado, otras: b.otras || [] }).then(function (r) {
              if (r && r.ok === false) {
                var ks = (r.cambiado || []).map(function (x) { return x.clave; });
                var nb = borrador(); ks.forEach(function (k) { if (nb.contado) delete nb.contado[k]; }); guardarBorrador(nb);
                throw new Error('Mientras contabas ha cambiado el stock de ' + plural(ks.length, 'camiseta', 'camisetas') + ' (alguien ha entregado o preparado): vuelve a contar esas y aplica otra vez.');
              }
              guardarBorrador({}); S.color = ''; return 'Recuento aplicado: ' + plural(r && r.aplicado || 0, 'ajuste', 'ajustes');
            });
          });
      }
      function formOtra() {
        formulario('Hay otra', 'Una camiseta que aparece y no sale en el cuadro', campo('Color', sel('f-col', M.colores.map(function (c) { return [c.ID, c.NOMBRE]; }), S.color)) +
          '<div class="aj5-dos">' + campo('Dorsal', inp('f-dorsal', '', 'text', ' inputmode="numeric" maxlength="3" placeholder="Sin dorsal"')) + campo('Talla', sel('f-talla', TALLAS, 'M')) + campo('Cuántas', inp('f-n', '1', 'number', ' min="1" inputmode="numeric"')) + '</div>',
          'Añadirla al recuento', function () {
            var b = borrador(); b.otras = b.otras || [];
            if (!(parseInt(val('f-n'), 10) > 0)) throw new Error('Cuántas: 1 o más.');
            b.otras.push({ id_color: val('f-col'), dorsal: val('f-dorsal') || null, talla: val('f-talla'), n: parseInt(val('f-n'), 10) });
            guardarBorrador(b); return 'Apuntada: se suma al aplicar';
          });
      }

      /* ---------- diseños: modelos, competiciones, colores y proveedores, cada uno en su vista (T1213) ---------- */

      function htmlDisenos() {
        var VISTAS = [['modelos', 'Modelos', filas('MODELOS').length], ['competiciones', 'Competiciones', M.compsT.length], ['colores', 'Colores', M.colores.length],
          ['proveedores', 'Proveedores', quienLoHace(M.catalogo, M.provs, [], '').provs.length]];
        var v = VISTAS.some(function (x) { return x[0] === S.vista; }) ? S.vista : 'modelos';
        return '<div class="cm6-chips cm6-vistas" role="group" aria-label="Qué ver de Diseños">' + VISTAS.map(function (x) {
            return '<button type="button" class="cm6-chip" data-vista="' + x[0] + '" aria-pressed="' + (v === x[0]) + '">' + x[1] + ' <span>' + x[2] + '</span></button>'; }).join('') + '</div>' +
          (v === 'competiciones' ? htmlCompeticiones() : v === 'colores' ? htmlColores() : v === 'proveedores' ? htmlProveedores() : htmlModelos());
      }
      function htmlModelos() {
        var mods = filas('MODELOS');
        var comps = M.compsT.slice().sort(function (a, b) { return String(a.FECHA_INICIO).localeCompare(String(b.FECHA_INICIO)); });
        var conHex = M.colores.filter(function (c) { return window.KN_CAMISETA.color(c.COLOR_HEX); });
        return '<div class="cm6-mods">' + mods.map(function (m, n) {
            var x = M.modelos.filter(function (y) { return y.ID === m.ID; })[0] || {}, usos = usosModelo(comps, m.ID);
            var e = M.equipos.filter(function (y) { return y.ID_MODELO === m.ID && y.COLOR_HEX; })[0], c = e || conHex[n % (conHex.length || 1)] || {};
            var v = { ID_MODELO: m.ID, ID_COLOR: c.ID_COLOR || c.ID, COLOR_HEX: c.COLOR_HEX, DORSAL: '10' };
            return '<section class="cm6-mod"><div class="cm6-dos">' + dibujo(v, 'f') + dibujo(v, 'e') + '</div><div class="cm6-mod-t"><h3>' + texto(m.NOMBRE) + '</h3><small>' + texto(usos || 'No la lleva ninguna competición de esta temporada') + '</small>' +
              '<small>' + texto([m.PRENDA, x.PROVEEDOR ? 'proveedor habitual: ' + x.PROVEEDOR : 'sin proveedor habitual', m.PEDIDO_MINIMO ? 'pedir a partir de ' + m.PEDIDO_MINIMO : '', m.DIAS_ENTREGA ? 'tarda ' + m.DIAS_ENTREGA + ' días' : ''].filter(Boolean).join(', ')) + '</small></div>' +
              '<div class="n-botones"><button type="button" class="u-btn" data-disenar="' + texto(m.ID) + '">Cambiar el diseño</button><button type="button" class="u-btn u-btn-texto" data-modelo="' + texto(m.ID) + '">Sus datos</button></div></section>';
          }).join('') + '</div><div class="n-botones cm6-nuevo"><button type="button" class="u-btn" data-modelo="">' + ICO.mas + 'Modelo nuevo</button></div>';
      }
      /** Al repintar, el foco sigue en lo que se ha tocado (para quien usa el teclado). */
      function enfocar(k, v) { var b = el.querySelector('[' + k + '="' + v + '"]'); if (b) b.focus({ preventScroll: true }); }
      /** Cada competición con la camiseta que lleva; al tocarla, su pack, sus cifras y sus botones. */
      function htmlCompeticiones() {
        if (!M.compsT.length) return vacio('Esta temporada aún no tiene competiciones', 'Se crean en Temporada.');
        return '<div class="cm6-cos">' + ordenComps(M.compsT).map(function (c) {
          var inc = si(c.INCLUIDA), abierta = S.abierta === c.ID;
          // El dibujo, con un color que lleve alguno de sus equipos; una incluida, con la camiseta de la suya (CAMISETAS_DISENOS la da).
          var dis = filas('CAMISETAS_DISENOS').filter(function (d) { return String(d.COMPETICIONES || '').split(',').indexOf(c.ID) >= 0; })[0];
          var idm = c.ID_MODELO || (dis && dis.ID) || '', e = idm && (M.equipos.filter(function (y) { return y.ID_COMPETICION === c.ID && y.COLOR_HEX; })[0] || colorDe(idm));
          var antes = c.MODELO_ANTES ? 'Hasta el ' + fecha(diaAntes(c.DESDE)) + ', ' + c.MODELO_ANTES + ': ' + plural(n0(c.CAMISETAS_ANTES), 'camiseta', 'camisetas') : '';
          var dato = function (et, v, ayuda) { return '<div><dt>' + et + '</dt><dd>' + v + (ayuda ? '<small>' + ayuda + '</small>' : '') + '</dd></div>'; };
          return '<div class="cm6-co"><button type="button" class="cm6-co-b" data-co="' + texto(c.ID) + '" aria-expanded="' + abierta + '">' +
            dibujo({ COLOR_HEX: e && e.COLOR_HEX, ID_COLOR: e && (e.ID_COLOR || e.ID), ID_MODELO: idm }, 'f', true) +
            '<span class="cm6-co-t"><b>' + texto(c.NOMBRE) + '</b><small' + (inc || c.MODELO ? '' : ' class="cm6-ambar"') + '>' + texto(inc ? 'Va incluida en otra: usa las camisetas de la suya' : c.MODELO ? c.MODELO + (c.DESDE ? ' desde el ' + fecha(c.DESDE) : '') : 'Le falta el modelo') + '</small>' +
              (c.MODELO_SIGUIENTE ? '<small class="cm6-ambar">Desde el ' + fecha(c.DESDE_SIGUIENTE) + ', ' + texto(c.MODELO_SIGUIENTE) + ' (cambio programado)</small>' : '') + '</span>' +
            (n0(c.CAMISETAS) ? '<span class="cm6-co-n"><b>' + n0(c.CAMISETAS) + '</b>' + (n0(c.CAMISETAS) === 1 ? 'camiseta' : 'camisetas') + '</span>' : '') + ICO.flecha + '</button>' +
            (!abierta ? '' : '<div class="cm6-co-d">' + (inc ? '<p class="aj5-suave">No tiene modelo propio: se cambia en la competición de la que salen sus equipos.</p>' :
              (c.MODELO ? '<dl class="aj5-dl">' + dato('Con la inscripción', n0(c.POR_JUGADORA) + ' por jugadora') + (n0(c.CAMISETAS) ? dato('Incluidas', n0(c.INCLUIDAS)) + dato('Personalizadas', n0(c.PERSONALIZADAS), c.COBRO ? euros(c.COBRO) + ' a cobrar' : '') : '') + '</dl>' +
                '<dl class="aj5-dl cm6-co-pack">' + dato('Pack', texto(c.PACK || 'Sin pack: todas personalizadas')) + '</dl>' + (antes ? '<p class="aj5-suave">' + texto(antes) + '</p>' : '') : '') +
              '<div class="n-botones"><button type="button" class="u-btn" data-comp="' + texto(c.ID) + '">' + (c.MODELO ? 'Cambiar el modelo' : 'Ponerle modelo') + '</button>' +
                (n0(c.CAMISETAS) ? '<button type="button" class="u-btn u-btn-texto" data-cobro="' + texto(c.ID) + '">Equipo a equipo</button>' : '') +
                (c.MODELO_SIGUIENTE || (c.MODELO_ANTES && !n0(c.FIJAS)) ? '<button type="button" class="u-btn u-btn-texto" data-quitar-cambio="' + texto(c.ID) + '">Quitar el cambio</button>' : '') + '</div>') + '</div>') + '</div>';
        }).join('') + '</div>';
      }
      /** El color con que sale un modelo cuando no hay un equipo suyo: el mismo que en Modelos. */
      function colorDe(idm) {
        var conHex = M.colores.filter(function (c) { return window.KN_CAMISETA.color(c.COLOR_HEX); }), n = filas('MODELOS').map(function (m) { return m.ID; }).indexOf(idm);
        return conHex[Math.max(0, n) % (conHex.length || 1)] || {};
      }
      function htmlColores() {
        var K = window.KN_CAMISETA;
        return (M.colores.length ? '<div class="cm6-gama">' + M.colores.map(function (c) {
          var hace = M.catalogo.some(function (x) { return x.ID_COLOR === c.ID && !(x.ACTIVO === false || x.ACTIVO === 'false'); }), t = String(c.ESTAMPADO || '').trim();
          return '<button type="button" data-color="' + texto(c.ID) + '">' + K.dibujo({ hex: c.COLOR_HEX, tinta: c.ESTAMPADO, lado: 'f', mini: true }) + '<b>' + texto(c.NOMBRE) + '</b>' +
            '<small>' + texto([c.CODIGO, /^blanco$/i.test(t) ? 'tinta blanca' : /^negro$/i.test(t) ? 'tinta negra' : t ? 'estampado ' + t.toLowerCase() : ''].filter(Boolean).join(', ')) + '</small>' +
            (hace ? '' : '<small class="cm6-ambar">No lo hace nadie</small>') + '</button>';
        }).join('') + '</div>' : vacio('Aún no hay colores', 'Cada equipo elige el suyo de los que haya aquí.')) +
          '<div class="n-botones"><button type="button" class="u-btn" data-color="">' + ICO.mas + 'Color nuevo</button></div>';
      }
      /** Los precios de un modelo: los colores en filas y quién los hace en columnas, para compararlos. */
      function htmlProveedores() {
        var mods = filas('MODELOS'), con = function (m) { return M.catalogo.some(function (c) { return c.ID_MODELO === m.ID; }); };
        if (!mods.some(function (m) { return m.ID === S.precios; })) S.precios = (mods.filter(con)[0] || mods[0] || {}).ID || '';
        var q = quienLoHace(M.catalogo, M.provs, M.colores, S.precios);
        var otro = '<div class="n-botones"><button type="button" class="u-btn" data-cat="" data-prov="">' + ICO.mas + 'Añadir de otro proveedor</button></div><p class="aj5-nota">Los proveedores, con su contacto, se dan de alta en Economía.</p>';
        if (!q.provs.length || !q.filas.length) return vacio('Ningún proveedor tiene nada en su catálogo', 'Apunta qué colores hace cada uno y a qué precio, para poder pedirle.') + otro;
        return '<label class="cm6-precios">Precios de <select class="cm6-sel" id="cm-precios">' + opciones(mods.map(function (m) { return [m.ID, m.NOMBRE]; }), S.precios) + '</select></label>' +
          '<div class="cm6-quien" tabindex="0" role="region" aria-label="Qué hace cada proveedor"><table><thead><tr><th scope="col">Color</th>' + q.provs.map(function (p) {
            return '<th scope="col">' + texto(p.NOMBRE) + '<small>' + texto(contacto(p.CONTACTO).map(function (x) { return x[1]; })[0] || '') + '</small></th>'; }).join('') + '</tr></thead><tbody>' +
          q.filas.map(function (f) {
            return '<tr><th scope="row">' + muestra(f.color.COLOR_HEX) + texto(f.color.NOMBRE) + '</th>' + f.celdas.map(function (c, i) {
              var de = texto(f.color.NOMBRE + ', ' + q.provs[i].NOMBRE);
              if (!c) return '<td><button type="button" class="cm6-no" data-cat="" data-prov="' + texto(q.provs[i].ID) + '" data-col="' + texto(f.color.ID) + '" aria-label="Añadir ' + de + '">' + ICO.mas + '</button></td>';
              var hay = c.precio !== '' && c.precio != null;
              return '<td><button type="button"' + (c.activo ? '' : ' class="cm6-no"') + ' data-cat="' + texto(c.id) + '" title="' + de + '">' + (!c.activo ? 'Ya no lo hace' : hay ? euros(c.precio) : 'Sin precio') + '<small>' + texto(c.codigo) + '</small></button></td>';
            }).join('') + '</tr>';
          }).join('') + '</tbody></table></div><p class="aj5-nota">Precio por camiseta, sin IVA, y debajo su código. Con «+» se añade un color a un proveedor.</p>' + otro;
      }
      /* ---------- el diseñador (T1118) ---------- */

      function abrirDiseno(id) {
        var m = filas('MODELOS').filter(function (x) { return x.ID === id; })[0]; if (!m) return;
        var e = M.equipos.filter(function (y) { return y.ID_MODELO === id && window.KN_CAMISETA.color(y.COLOR_HEX); })[0];
        var c = (e && M.ixColor[e.ID_COLOR]) || M.colores.filter(function (x) { return window.KN_CAMISETA.color(x.COLOR_HEX); })[0] || {};
        D = { id: id, nombre: m.NOMBRE, d: window.KN_CAMISETA.leer(m.DISENO), lado: 'f', color: c.ID || '', antes: [] };
        pintarDiseno(); window.scrollTo(0, 0);
      }
      /** Sale del diseñador (a otra pestaña, si la dice); con cambios sin guardar, pregunta. */
      function salirDiseno(tab) {
        var ir = function () { D = null; if (tab) { S.tab = tab; S.sel = ''; S.pedido = ''; guardarLocal('tab', tab); } pintar(); window.scrollTo(0, 0); };
        if (!D.antes.length) { ir(); return; }
        window.UN.confirmar({ titulo: '¿Salir sin guardar?', texto: 'Se pierden los cambios en el diseño de ' + D.nombre + '.', accion: 'Salir sin guardar', hacer: function () { return Promise.resolve(); }, hecho: ir });
      }
      function caraDiseno(l) {
        var c = M.ixColor[D.color] || {};
        return window.KN_CAMISETA.dibujo({ hex: c.COLOR_HEX, tinta: c.ESTAMPADO, diseno: D.d, lado: l, dorsal: l === 'e' ? '10' : null });
      }
      function pintarDiseno() {
        var d = D.d, l = D.lado, montar = d.modo === 'montar', foco = document.activeElement && document.activeElement.id;
        var SITIO = { alto: 'Arriba', centro: 'Centro', bajo: 'Abajo', manga: 'Manga', cuello: 'Bajo el cuello', debajo: 'Bajo el dorsal' };
        var TIPOS = 'image/png,image/svg+xml,image/webp';
        var que = [['', 'Nada'], ['K', 'Logo K.'], ['lema', 'Cool girls play football']].concat(d.sp.map(function (s, i) { return [String(i), s.n || 'Sponsor ' + (i + 1)]; }));
        var col = M.ixColor[D.color] || {}, TAMS = [['S', 'Pequeño'], ['M', 'Medio'], ['L', 'Grande']];
        // T1213 · El dorsal: el número es de cada jugadora; aquí, solo su tamaño. También con el diseño adjunto, que va debajo.
        var filaDorsal = '<div class="cm6-sitio"><label for="cm-d-dorsal">Dorsal</label><span class="aj5-suave">El de cada jugadora</span><select id="cm-d-dorsal" aria-label="Tamaño, dorsal">' + opciones(TAMS, d.e.dorsal) + '</select></div>';
        var izq = '<div class="cm6-lienzo"><div class="cm6-lados">' + [['f', 'Por delante'], ['e', 'Por detrás']].map(function (x) {
            return '<button type="button" id="cm-d-lado-' + x[0] + '" data-d-lado="' + x[0] + '" aria-pressed="' + (l === x[0]) + '">' + caraDiseno(x[0]) + '<span>' + x[1] + '</span></button>'; }).join('') + '</div>' +
          '<div class="cm6-colores" role="group" aria-label="Verla en otro color">' + M.colores.filter(function (c) { return window.KN_CAMISETA.color(c.COLOR_HEX); }).map(function (c) {
            return '<button type="button" id="cm-d-c-' + texto(c.ID) + '" data-d-color="' + texto(c.ID) + '" aria-pressed="' + (D.color === c.ID) + '" style="--m:' + window.KN_CAMISETA.color(c.COLOR_HEX) + '" aria-label="' + texto(c.NOMBRE) + '" title="' + texto(c.NOMBRE) + '"></button>'; }).join('') + '</div>' +
          '<p>' + (col.NOMBRE ? texto(col.NOMBRE) + '. ' : '') + 'El color lo pone cada equipo; el diseño es el mismo para todos.</p></div>';
        var der = '<div class="cm6-panel"><div class="cm6-chips" role="group" aria-label="Cómo se hace"><button type="button" class="cm6-chip" id="cm-d-montar" data-d-modo="montar" aria-pressed="' + montar + '">Montarlo aquí</button>' +
            '<button type="button" class="cm6-chip" id="cm-d-adjuntar" data-d-modo="adjuntar" aria-pressed="' + !montar + '">Adjuntar el diseño</button></div>' +
          (montar ? '<h3>' + (l === 'f' ? 'Por delante' : 'Por detrás') + '</h3>' + window.KN_CAMISETA.SITIOS[l].map(function (k) {
              var v = d[l][k];
              return '<div class="cm6-sitio"><label for="cm-d-q-' + k + '">' + SITIO[k] + '</label><select id="cm-d-q-' + k + '" data-d-que="' + k + '">' + opciones(que, v[0]) + '</select>' +
                '<select id="cm-d-t-' + k + '" data-d-tam="' + k + '" aria-label="Tamaño, ' + SITIO[k].toLowerCase() + '"' + (v[0] === '' ? ' disabled' : '') + '>' + opciones(TAMS, v[1]) + '</select></div>' + (k === 'cuello' ? filaDorsal : '');
            }).join('') + '<h3>Sponsors</h3>' + d.sp.map(function (s, i) {
              return '<div class="cm6-sp"><input type="text" id="cm-d-n-' + i + '" data-d-nombre="' + i + '" value="' + texto(s.n) + '" maxlength="24" placeholder="Nombre" aria-label="Nombre del sponsor ' + (i + 1) + '">' +
                '<label class="u-btn cm6-subir">' + (s.i ? 'Cambiar el logo' : 'Subir el logo') + '<input type="file" accept="' + TIPOS + '" data-d-logo="' + i + '" aria-label="Logo del sponsor ' + (i + 1) + '"></label>' +
                '<button type="button" class="u-btn u-btn-texto" data-d-quitar="' + i + '" aria-label="Quitar el sponsor ' + (i + 1) + '">Quitar</button>' +
                (s.i ? '<div class="cm6-telas">' + window.KN_CAMISETA.muestras(s, M.colores).map(function (x, n) { return '<span>' + x + (n ? 'En una oscura' : 'En una clara') + '</span>'; }).join('') + '</div>' : '') + '</div>';
            }).join('') + (d.sp.length < window.KN_CAMISETA.MAX_SP ? '<button type="button" class="u-btn" id="cm-d-mas" data-d-mas>' + ICO.mas + 'Añadir sponsor</button>' : '') +
              '<p class="aj5-nota">Sube el logo una vez, en PNG o SVG con el fondo transparente: sale en blanco o en negro según la camiseta.</p>'
            : [['f', 'Por delante'], ['e', 'Por detrás']].map(function (x) {
                var hay = !!d.adj[x[0]];
                return '<div class="cm6-adj"><span><b>' + x[1] + '</b><small>' + (hay ? 'Adjuntado' : x[0] === 'e' ? 'Sin el dorsal: lo pone cada jugadora' : 'PNG o SVG con el fondo transparente') + '</small></span>' +
                  '<span class="aj5-fin"><label class="u-btn cm6-subir">' + (hay ? 'Cambiar el archivo' : 'Elegir el archivo') + '<input type="file" accept="' + TIPOS + ',image/jpeg" data-d-adj="' + x[0] + '" aria-label="Diseño ' + x[1].toLowerCase() + '"></label>' +
                  (hay ? '<button type="button" class="u-btn u-btn-texto" data-d-sin="' + x[0] + '">Quitar</button>' : '') + '</span></div>';
              }).join('') + filaDorsal + '<label class="aj5-check"><input type="checkbox" id="cm-d-tinta"' + (d.adj.tinta ? ' checked' : '') + '><span>Con la tinta de cada camiseta (blanca o negra)</span></label>' +
              '<p class="aj5-nota">Sin marcar, sale con los colores del archivo. Si solo adjuntas un lado, el otro sigue como lo tengas montado.</p>') +
          '<p class="u-error" id="cm-d-error" role="alert" hidden></p><div class="n-botones"><button type="button" class="u-btn u-btn-accion" id="cm-d-guardar" data-d-guardar>Guardar el diseño</button>' +
          '<button type="button" class="u-btn" id="cm-d-atras" data-d-atras' + (D.antes.length ? '' : ' disabled') + '>Deshacer</button><button type="button" class="u-btn u-btn-texto" data-d-salir>Salir</button></div></div>';
        cuerpo.innerHTML = '<div class="cm6-dis-cab"><button type="button" class="u-btn u-btn-texto aj5-atras" data-d-salir>' + ICO.atras + 'Diseños</button><h2>' + texto(D.nombre) + '</h2></div><div class="cm6-dis">' + izq + der + '</div>';
        $('cm-chips').innerHTML = ''; $('cm-filtros').hidden = true;
        var f = foco && /^cm-d-/.test(foco) && $(foco); if (f) f.focus({ preventScroll: true });
      }
      function cambiarDiseno(f) { D.antes.push(JSON.stringify(D.d)); f(D.d); pintarDiseno(); }
      function errorDiseno(t) { var e = $('cm-d-error'); if (e) { e.textContent = t || ''; e.hidden = !t; } }
      /** Los botones del diseñador. true si era uno suyo. */
      function tocaDiseno(t) {
        var b;
        if ((b = t.closest('[data-d-lado]'))) { D.lado = b.getAttribute('data-d-lado'); pintarDiseno(); return true; }
        if ((b = t.closest('[data-d-color]'))) { D.color = b.getAttribute('data-d-color'); pintarDiseno(); return true; }
        if ((b = t.closest('[data-d-modo]'))) { var mo = b.getAttribute('data-d-modo'); if (mo !== D.d.modo) cambiarDiseno(function (d) { d.modo = mo; }); return true; }
        if (t.closest('[data-d-mas]')) { cambiarDiseno(function (d) { d.sp.push({ n: '', i: '' }); }); var n = $('cm-d-n-' + (D.d.sp.length - 1)); if (n) n.focus(); return true; }
        if ((b = t.closest('[data-d-quitar]'))) { cambiarDiseno(function (d) { quitarSponsor(d, +b.getAttribute('data-d-quitar')); }); return true; }
        if ((b = t.closest('[data-d-sin]'))) { cambiarDiseno(function (d) { d.adj[b.getAttribute('data-d-sin')] = ''; }); return true; }
        if (t.closest('[data-d-atras]')) { if (D.antes.length) { D.d = JSON.parse(D.antes.pop()); pintarDiseno(); } return true; }
        if (t.closest('[data-d-salir]')) { salirDiseno(''); return true; }
        if (t.closest('[data-d-guardar]')) { guardarDiseno(); return true; }
        return false;
      }
      /** El nombre de un sponsor se ve en la camiseta mientras se escribe, sin repintar lo demás. */
      function escribeDiseno(t) {
        var i = t.getAttribute('data-d-nombre');
        if (i === null) return;
        if (D.escribe !== i) { D.antes.push(JSON.stringify(D.d)); D.escribe = i; $('cm-d-atras').disabled = false; }
        D.d.sp[+i].n = t.value; if (t.value) colocarSponsor(D.d, +i);
        ['f', 'e'].forEach(function (l) { var k = el.querySelector('[data-d-lado="' + l + '"] .kc'); if (k) k.outerHTML = caraDiseno(l); });
        [].forEach.call(cuerpo.querySelectorAll('[data-d-que]'), function (s) {
          var o = s.querySelector('option[value="' + i + '"]'), k = s.getAttribute('data-d-que'), v = D.d[D.lado][k][0];
          if (o) o.textContent = t.value || 'Sponsor ' + (+i + 1);
          if (s.value !== v) { s.value = v; $('cm-d-t-' + k).disabled = v === ''; }
        });
      }
      function cambiaDiseno(t) {
        var k;
        if (t.hasAttribute('data-d-nombre')) { D.escribe = null; return; } // sin repintar: el botón que se está pulsando desaparecería debajo del dedo
        if ((k = t.getAttribute('data-d-que'))) { cambiarDiseno(function (d) { d[D.lado][k][0] = t.value; }); return; }
        if ((k = t.getAttribute('data-d-tam'))) { cambiarDiseno(function (d) { d[D.lado][k][1] = t.value; }); return; }
        if (t.id === 'cm-d-dorsal') { cambiarDiseno(function (d) { d.e.dorsal = t.value; }); return; }
        if (t.id === 'cm-d-tinta') { cambiarDiseno(function (d) { d.adj.tinta = t.checked; }); return; }
        if (t.type !== 'file' || !t.files || !t.files[0]) return;
        var logo = t.getAttribute('data-d-logo'), lado = t.getAttribute('data-d-adj'), suyo = D;
        errorDiseno('');
        aPng(t.files[0], logo !== null).then(function (r) {
          if (D !== suyo) return;
          if (logo !== null && r.opaca) throw new Error('Ese logo lleva fondo y saldría como un recuadro. Súbelo en PNG o SVG con el fondo transparente.');
          cambiarDiseno(function (d) {
            if (logo !== null) { if (!d.sp[+logo]) return; d.sp[+logo].i = r.url; colocarSponsor(d, +logo); }
            else { d.adj[lado] = r.url; if (r.opaca) d.adj.tinta = false; } // con fondo, teñida sería una mancha: con sus colores
          });
        }).catch(function (er) { if (D === suyo) { errorDiseno(limpio(er)); t.value = ''; } });
      }
      /** Lo elegido, en PNG de 900 px como mucho: un SVG deja de poder llevar nada dentro y pesa poco. Un logo, sin sus márgenes.
       *  { url: data:…, opaca: no tiene nada transparente }. */
      function aPng(archivo, recortar) {
        return new Promise(function (ok, mal) {
          var u = URL.createObjectURL(archivo), im = new Image();
          im.onerror = function () { URL.revokeObjectURL(u); mal(new Error('No se puede leer ese archivo. Prueba con un PNG o un SVG.')); };
          im.onload = function () {
            try {
              var w = im.naturalWidth || 600, h = im.naturalHeight || 600, svgA = /svg/.test(archivo.type), z = Math.min(svgA ? 99 : 1, 900 / Math.max(w, h));
              w = Math.max(1, Math.round(w * z)); h = Math.max(1, Math.round(h * z));
              var cv = document.createElement('canvas'), g = cv.getContext('2d', { willReadFrequently: true });
              cv.width = w; cv.height = h; g.drawImage(im, 0, 0, w, h);
              var p = g.getImageData(0, 0, w, h).data, x0 = w, y0 = h, x1 = -1, y1 = -1, opaca = true;
              for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
                var a = p[(y * w + x) * 4 + 3];
                if (a < 250) opaca = false;
                if (a > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
              }
              if (x1 < 0) throw new Error('Ese archivo está vacío: no tiene nada dibujado.');
              if (recortar && !opaca) {
                var r = document.createElement('canvas'); r.width = x1 - x0 + 1; r.height = y1 - y0 + 1;
                r.getContext('2d').drawImage(cv, -x0, -y0); cv = r;
              }
              ok({ url: cv.toDataURL('image/png'), opaca: opaca });
            } catch (e) { mal(e); }
            URL.revokeObjectURL(u);
          };
          im.src = u;
        });
      }
      function aBlob(url) {
        var b = atob(url.split(',')[1]), n = new Uint8Array(b.length);
        for (var i = 0; i < b.length; i++) n[i] = b.charCodeAt(i);
        return new Blob([n], { type: 'image/png' });
      }
      /** Sube lo que se ha elegido (al cubo «disenos») y guarda el diseño en su modelo con las direcciones de sus archivos. */
      function guardarDiseno() {
        var suyo = D, d = limpiarDiseno(D.d), b = $('cm-d-guardar'), sube = [];
        d.sp.forEach(function (s) { if (/^data:/.test(s.i)) sube.push([s, 'i']); });
        ['f', 'e'].forEach(function (l) { if (/^data:/.test(d.adj[l])) sube.push([d.adj, l]); });
        b.disabled = true; b.textContent = 'Guardando…'; errorDiseno('');
        sube.reduce(function (p, x, n) {
          return p.then(function () {
            return ctx.llamar('archivo_subir', [{ cubo: 'disenos', ruta: suyo.id + '/' + Date.now().toString(36) + '-' + n + '.png', archivo: aBlob(x[0][x[1]]), tipo: 'image/png' }]).then(function (r) { x[0][x[1]] = r.publica; });
          });
        }, Promise.resolve()).then(function () { return T.actualizar('MODELOS', suyo.id, { DISENO: JSON.stringify(d) }); })
          .then(function () { return T.refrescar(['CAMISETAS_DISENOS'], true).catch(nada); }).then(function () {
            if (D === suyo) D = null;
            ctx.aviso('Guardado. Ya sale así en Equipos y en Camisetas'); pintar();
          }, function (er) { if (D !== suyo) return; b.disabled = false; b.textContent = 'Guardar el diseño'; errorDiseno(limpio(er)); });
      }
      function verCobro(id) {
        var c = M.comps.filter(function (x) { return x.ID === id; })[0] || {}, d = equipoAEquipo(M.equipos, id);
        ventana('<h2 id="cm-vt">' + texto(c.NOMBRE) + ', equipo a equipo</h2><p class="u-nota">' + (c.PRECIO ? 'Cada personalizada, ' + euros(c.PRECIO) + ' con la inscripción.' : 'Falta la tarifa «Camiseta» de esta temporada.') +
          ' Debajo de cada equipo, lo que le queda del pack.</p><div class="aj5-lista"><table class="u-tabla aj5-t"><thead><tr><th>Equipo</th><th class="num">Incluidas</th><th class="num">Personalizadas</th><th class="num">A cobrar</th></tr></thead><tbody>' +
          d.equipos.map(function (e) {
            return '<tr' + (e.baja ? ' class="aj5-baja"' : '') + '><td>' + muestra(e.hex) + texto(e.nombre) + (e.baja ? ' (baja)' : '') + '<small>' + texto(e.libres ? 'Le quedan del pack: ' + e.libres : 'Sin dorsales libres del pack') + '</small>' +
              (e.repetidos ? '<small class="cm6-ambar">Dorsal repetido: ' + texto(e.repetidos) + '</small>' : '') + '</td><td class="num">' + e.incluidas + '</td><td class="num">' + e.pers + '</td><td class="num">' + (e.cobro ? euros(e.cobro) : '') + '</td></tr>';
          }).join('') + '<tr><td><b>Total</b></td><td class="num"><b>' + d.total.incluidas + '</b></td><td class="num"><b>' + d.total.pers + '</b></td><td class="num"><b>' + euros(d.total.cobro) + '</b></td></tr></tbody></table></div>' +
          '<div class="n-botones"><button type="button" class="u-btn" data-cerrar>Cerrar</button></div>');
      }
      /** T0912 · En qué competiciones de la temporada va un modelo: ahora, hasta un cambio o desde uno programado. */
      function usosModelo(comps, idm) {
        return comps.map(function (c) {
          if (c.ID_MODELO === idm) return c.NOMBRE + (c.DESDE ? ' desde el ' + fecha(c.DESDE) : '');
          if (c.ID_MODELO_ANTES === idm) return c.NOMBRE + ' hasta el ' + fecha(diaAntes(c.DESDE));
          if (c.ID_MODELO_SIGUIENTE === idm) return c.NOMBRE + ' desde el ' + fecha(c.DESDE_SIGUIENTE) + ' (programado)';
          return '';
        }).filter(Boolean).join('; ');
      }
      /** T0912 · Lo que pasa con las camisetas del modelo de ahora si cambia: las que faltan por pedir van con el nuevo; lo demás se queda. */
      function queCambia(c) {
        var linea = function (et, n, ayuda) { return n ? '<div class="cm6-linea"><span>' + et + (ayuda ? '<small>' + ayuda + '</small>' : '') + '</span><b>' + n + '</b></div>' : ''; };
        var siguen = linea('Pedidas o en camino', n0(c.PEDIDAS)) + linea('Por preparar', n0(c.POR_PREPARAR), 'Ya tienen su camiseta guardada, del local o de un pedido') +
          linea('Preparadas', n0(c.PREPARADAS)) + linea('Entregadas', n0(c.ENTREGADAS));
        var total = n0(c.POR_PEDIR) + n0(c.PEDIDAS) + n0(c.POR_PREPARAR) + n0(c.PREPARADAS) + n0(c.ENTREGADAS);
        return '<div class="cm6-cambio"><b class="cm6-cambio-t">Qué pasa con ' + (total === 1 ? 'su camiseta' : 'sus ' + total + ' camisetas') + '</b>' +
          '<span class="cm6-grupo">Van con el modelo nuevo</span>' + '<div class="cm6-linea"><span>Por pedir<small>Y las de las jugadoras que entren desde ese día</small></span><b>' + n0(c.POR_PEDIR) + '</b></div>' +
          (siguen ? '<span class="cm6-grupo">Siguen con ' + texto(c.MODELO) + '</span>' + siguen : '') +
          '<p class="aj5-nota">Si el sponsor pide rehacer alguna ya entregada, se hace con «Hacerle otra» sin cobrar.</p></div>';
      }
      function formComp(id) {
        var c = M.comps.filter(function (x) { return x.ID === id; })[0]; if (!c) return;
        var ant = anterior(M.comps, c, M.temps), fijas = n0(c.FIJAS);
        // Con camisetas ya pedidas o entregadas, otro modelo va desde una fecha (T0912); sin ellas, cambia como siempre.
        formulario(c.MODELO ? 'Cambiar el modelo de ' + c.NOMBRE : c.NOMBRE, c.MODELO ? 'Ahora: ' + c.MODELO + (n0(c.CAMISETAS) ? ', con ' + plural(n0(c.CAMISETAS), 'camiseta', 'camisetas') : '') : 'El modelo y el pack: las combinaciones de dorsal y talla que van con la inscripción',
          campo('Modelo', sel('f-mod', filas('MODELOS').map(function (m) { return [m.ID, m.NOMBRE]; }), c.ID_MODELO, 'Elige')) +
          (c.MODELO_SIGUIENTE ? '<p class="aj5-nota">Ya cambia a ' + texto(c.MODELO_SIGUIENTE) + ' el ' + fecha(c.DESDE_SIGUIENTE) + '. Si eliges otro modelo y fecha, sustituye a ese cambio.</p>' : '') +
          (fijas ? '<div id="f-cambio" hidden>' + campo('Desde', inp('f-desde', hoy(), 'date', ' min="' + hoy() + '"'), 'Hoy o más adelante. Hasta ese día se sigue pidiendo con el de ahora.') + queCambia(c) + '</div>' : '') +
          campo('Camisetas incluidas por jugadora', inp('f-por', c.POR_JUGADORA === '' || c.POR_JUGADORA == null ? '1' : c.POR_JUGADORA, 'number', ' min="0" inputmode="numeric"')) +
          campo('Pack', '<textarea id="f-pack" rows="3" placeholder="1S, 2S, 3S, 4M, 5M…">' + texto(c.PACK || '') + '</textarea>', 'Dorsal y talla, separados por comas. Una camiseta fuera del pack es personalizada y se cobra.' + (c.MODELO ? ' Es el de la competición: vale para todos sus modelos.' : '')) +
          (ant ? '<p class="aj5-nota"><button type="button" class="u-btn u-btn-texto" data-copiar-pack>Copiar el de ' + texto(ant.NOMBRE) + '</button> (' + texto(ant.PACK) + ')</p>' : ''), 'Guardar el modelo', function () {
            var lp = leerPack(val('f-pack')), cambia = fijas && val('f-mod') && val('f-mod') !== c.ID_MODELO;
            if (!val('f-mod')) throw new Error('Elige el modelo.');
            if (lp.mal.length) throw new Error('No entiendo ' + lp.mal.join(', ') + ': cada uno, dorsal y talla («4M»), sin repetir dorsal.');
            if (cambia && (!val('f-desde') || val('f-desde') < hoy())) throw new Error('Desde: hoy o más adelante.');
            return llamar('camisetas_competicion', { comp: c.ID, modelo: val('f-mod'), por_jugadora: parseInt(val('f-por'), 10) || 0, pack: lp.pack.map(function (p) { return corto(p.DORSAL, p.TALLA); }).join(', '), desde: cambia ? val('f-desde') : null })
              .then(function (r) {
                if (r && r.cambio === 'hoy') return 'Modelo cambiado: ' + plural(n0(r.pasan), 'camiseta por pedir pasa', 'camisetas por pedir pasan') + ' al nuevo';
                if (r && r.cambio === 'programado') return 'Cambio programado para el ' + fecha(val('f-desde'));
                return 'Guardado: ' + plural(r && r.pack || 0, 'dorsal', 'dorsales') + ' en el pack';
              });
          }, function () {
            var boton = vent.querySelector('[type=submit]');
            function alCambiar() {
              var cambia = fijas && val('f-mod') && val('f-mod') !== c.ID_MODELO, caja = vent.querySelector('#f-cambio');
              if (caja) caja.hidden = !cambia;
              boton.textContent = cambia ? (val('f-desde') && val('f-desde') !== hoy() ? 'Cambiar desde el ' + fecha(val('f-desde')) : 'Cambiar desde hoy') : 'Guardar el modelo';
            }
            vent.onclick = function (ev) { if (ev.target.closest('[data-copiar-pack]') && ant) vent.querySelector('#f-pack').value = ant.PACK; };
            vent.onchange = vent.oninput = function (ev) { if (ev.target.id === 'f-mod' || ev.target.id === 'f-desde') alCambiar(); };
            alCambiar();
          });
      }
      /** T0912 · Quitar el cambio de modelo: el programado, o el último mientras no haya nada pedido con el nuevo. */
      function formQuitarCambio(id) {
        var c = M.comps.filter(function (x) { return x.ID === id; })[0]; if (!c) return;
        var txt = c.MODELO_SIGUIENTE ? 'No cambiará a ' + c.MODELO_SIGUIENTE + ' el ' + fecha(c.DESDE_SIGUIENTE) + ': sigue con ' + c.MODELO + '.'
          : 'Vuelve a ' + c.MODELO_ANTES + ' y ' + plural(n0(c.POR_PEDIR), 'la camiseta por pedir vuelve', 'las camisetas por pedir vuelven') + ' con él. Aún no hay ninguna pedida con ' + c.MODELO + '.';
        // T1009 · En la ventana común del núcleo para lo que no tiene vuelta atrás.
        UN.confirmar({ titulo: '¿Quitar el cambio de modelo?', texto: c.NOMBRE + ': ' + txt, accion: 'Quitar el cambio', hacer: function () {
          return llamar('camisetas_quitar_cambio', { comp: c.ID }).then(function () { return 'Cambio quitado'; });
        }, hecho: function (msg) { cerrar(); if (msg) ctx.aviso(msg); pintar(); } });
      }
      function formModelo(id) {
        var m = filas('MODELOS').filter(function (x) { return x.ID === id; })[0] || {};
        formulario(m.ID ? m.NOMBRE : 'Modelo nuevo', 'Una prenda por combinación de sponsors y temporada', campo('Nombre', inp('f-nombre', m.NOMBRE, 'text', ' maxlength="80"')) +
          campo('Prenda', inp('f-prenda', m.PRENDA || 'Camiseta', 'text', ' maxlength="80"'), 'La del proveedor (SOL\'S REGENT WOMEN), o camiseta, peto…') +
          campo('Proveedor habitual', sel('f-prov', M.provs.map(function (p) { return [p.ID, p.NOMBRE]; }), m.ID_PROVEEDOR || '', 'Ninguno')) +
          campo('Archivo para el proveedor', inp('f-diseno', m.DISENO_URL, 'url', ' placeholder="https://drive.google.com/…"'), 'El PDF con los logos y estampados: va con cada pedido. Cómo sale en la app, en «Cambiar el diseño».') +
          '<div class="aj5-dos">' + campo('Pedir a partir de', inp('f-min', m.PEDIDO_MINIMO || '300', 'number', ' min="1" inputmode="numeric"')) + campo('Días que tarda', inp('f-dias', m.DIAS_ENTREGA || '20', 'number', ' min="1" inputmode="numeric"')) + '</div>',
          'Guardar el modelo', function () {
            var v = { NOMBRE: val('f-nombre'), PRENDA: val('f-prenda'), ID_PROVEEDOR: val('f-prov'), DISENO_URL: val('f-diseno'), PEDIDO_MINIMO: parseInt(val('f-min'), 10) || '', DIAS_ENTREGA: parseInt(val('f-dias'), 10) || '' };
            if (!v.NOMBRE) throw new Error('Pon el nombre.');
            return (m.ID ? T.actualizar('MODELOS', m.ID, v) : T.crear('MODELOS', v)).then(function () { return T.refrescar(['CAMISETAS_MODELOS', 'CAMISETAS_DISENOS'], true).catch(nada); }).then(function () { return 'Guardado'; });
          });
      }
      function formColor(id) {
        var c = M.colores.filter(function (x) { return x.ID === id; })[0] || {};
        formulario(c.ID ? c.NOMBRE : 'Color nuevo', '', campo('Nombre', inp('f-nombre', c.NOMBRE, 'text', ' maxlength="40"')) + '<div class="aj5-dos">' + campo('Código', inp('f-codigo', c.CODIGO, 'text', ' maxlength="20"'), 'El de la prenda base') +
          campo('Color', inp('f-hex', c.COLOR_HEX || '', 'color')) + '</div>' + campo('Estampado', inp('f-est', c.ESTAMPADO, 'text', ' maxlength="40" placeholder="Blanco"')), 'Guardar el color', function () {
            var v = { NOMBRE: val('f-nombre'), CODIGO: val('f-codigo'), COLOR_HEX: val('f-hex'), ESTAMPADO: val('f-est') };
            if (!v.NOMBRE || !v.CODIGO) throw new Error('Pon el nombre y el código.');
            return (c.ID ? T.actualizar('COLORES', c.ID, v) : T.crear('COLORES', v)).then(function () { return 'Guardado'; });
          });
      }
      /** prov, col y modelo: lo que ya se sabe al tocar una casilla de Proveedores; sin proveedor, se elige. */
      function formCatalogo(id, prov, col, modelo) {
        var c = M.catalogo.filter(function (x) { return x.ID === id; })[0] || { ID_PROVEEDOR: prov, ID_COLOR: col, ID_MODELO: modelo, ACTIVO: true }, elegir = !c.ID && !prov;
        formulario(c.ID ? 'Cambiar del catálogo' : 'Añadir al catálogo', (M.provs.filter(function (p) { return p.ID === c.ID_PROVEEDOR; })[0] || {}).NOMBRE || '',
          (elegir ? campo('Proveedor', sel('f-prov', M.provs.map(function (p) { return [p.ID, p.NOMBRE]; }), '', 'Elige')) : '') +
          campo('Modelo', sel('f-mod', filas('MODELOS').map(function (m) { return [m.ID, m.NOMBRE]; }), c.ID_MODELO || S.modelo)) + campo('Color', sel('f-col', M.colores.map(function (x) { return [x.ID, x.NOMBRE]; }), c.ID_COLOR || '', 'Elige')) +
          '<div class="aj5-dos">' + campo('Su código', inp('f-codigo', c.CODIGO, 'text', ' maxlength="20"'), 'Vacío: el del color') + campo('Precio sin IVA', inp('f-precio', c.PRECIO, 'text', ' inputmode="decimal"')) + '</div>' +
          '<label class="aj5-check"><input type="checkbox" id="f-activo"' + (c.ACTIVO === false || c.ACTIVO === 'false' ? '' : ' checked') + '><span>Lo sigue haciendo</span></label>', 'Guardar en el catálogo', function () {
            var precio = num(val('f-precio'));
            var v = { ID_PROVEEDOR: elegir ? val('f-prov') : c.ID_PROVEEDOR, ID_MODELO: val('f-mod'), ID_COLOR: val('f-col'), CODIGO: val('f-codigo'), PRECIO: isNaN(precio) ? '' : precio, ACTIVO: val('f-activo') };
            if (!v.ID_PROVEEDOR) throw new Error('Elige el proveedor.');
            if (!v.ID_COLOR) throw new Error('Elige el color.');
            if (!c.ID && M.catalogo.some(function (x) { return x.ID_PROVEEDOR === v.ID_PROVEEDOR && x.ID_MODELO === v.ID_MODELO && x.ID_COLOR === v.ID_COLOR; })) throw new Error('Ya está en su catálogo: cámbialo allí.');
            return (c.ID ? T.actualizar('CATALOGO', c.ID, v) : T.crear('CATALOGO', v)).then(function () { return T.refrescar(['CAMISETAS_PROVEEDORES'], true).catch(nada); }).then(function () { return 'Guardado'; });
          });
      }

      /* ---------- el árbitro y el gestor ---------- */

      function htmlPartidos() {
        var ps = M.partidos;
        if (!ps.length) return vacio('No hay camisetas para tus partidos', 'Cuando un equipo de tus partidos tenga camisetas preparadas, salen aquí para entregarlas en el campo.');
        return '<p class="aj5-suave">Las de tus partidos: se marcan en el campo, al darlas.</p>' + ps.map(function (p) {
          var tot = p.equipos.reduce(function (s, e) { return s + e.cams.length; }, 0), hechas = p.equipos.reduce(function (s, e) { return s + e.hechas; }, 0);
          return '<button type="button" class="aj5-paso cm6-partido' + (hechas === tot ? ' ok' : '') + '" data-partido="' + texto(p.id) + '">' + ICO.flecha + '<span><b>' + texto(p.equipos.map(function (e) { return e.nombre; }).join(' – ')) + '</b>' +
            texto(diaCorto(p.fecha, M.h) + ', ' + hora(p.hora) + (p.campo ? ', ' + p.campo : '')) + '<small>' + hechas + ' de ' + plural(tot, 'camiseta entregada', 'camisetas entregadas') + (p.puede ? '' : p.fecha > M.h ? '; se marcan el día del partido' : '') + '</small></span></button>';
        }).join('');
      }
      function htmlPartido() {
        var p = M.partidos.filter(function (x) { return x.id === S.partido; })[0];
        if (!p) { S.partido = ''; return htmlPartidos(); }
        return '<div><button type="button" class="u-btn u-btn-texto aj5-atras" data-partidos>' + ICO.atras + 'Tus partidos</button></div><h2 class="cm6-tit">Camisetas del partido</h2>' +
          '<div class="cm6-rivales">' + p.equipos.map(function (e) { return '<span style="--m:' + texto(e.hex || 'transparent') + '">' + texto(e.nombre) + '</span>'; }).join('') + '</div>' +
          '<p class="cm6-cuando"><b>' + texto(diaCorto(p.fecha, M.h) + ', ' + hora(p.hora)) + '</b> ' + texto(p.campo || '') + '</p>' +
          p.equipos.map(function (e) {
            return ap('Para ' + e.nombre, e.hechas + ' de ' + e.cams.length, e.cams.map(function (c) {
              var hecha = c.ESTADO === 'Entregada';
              return '<div class="aj5-per cm6-jug"' + (p.puede && !hecha ? ' data-desliza="Entregar"' : '') + '>' + camiseta(c) + '<span><b>' + texto(c.NOMBRE) + '</b><small>Talla ' + texto(c.TALLA) + (hecha ? ', entregada' + (c.FECHA_ENTREGA === M.h ? ' ahora' : ' el ' + fecha(c.FECHA_ENTREGA, true)) : '') + '</small></span>' +
                '<span class="aj5-fin">' + (p.puede ? '<button type="button" class="cm6-ck' + (hecha ? ' on' : '') + '"' + (hecha ? '' : ' data-desliza-boton') + ' data-entregar="' + texto(c.ID_CAMISETA) + '" data-nombre="' + texto(c.NOMBRE) + '" data-visto="' + texto(c.ESTADO) + '" aria-pressed="' + hecha + '" aria-label="' + (hecha ? 'Entregada' : 'Entregar') + ' a ' + texto(c.NOMBRE) + '">' + ICO.check + '</button>' : '') + '</span></div>';
            }).join(''));
          }).join('') + '<p class="aj5-nota">Lo que no entregues vuelve al local y sale al árbitro de su próximo partido.</p>';
      }

      /* ---------- ventanas ---------- */

      function ventana(html, alAbrir) {
        vent.innerHTML = html; vent.onclick = vent.onsubmit = vent.oninput = vent.onchange = null;
        velo.classList.add('abierto');
        if (alAbrir) alAbrir();
        var b = vent.querySelector('h2'); if (b) { b.setAttribute('tabindex', '-1'); b.focus(); }
      }
      function cerrar() { velo.classList.remove('abierto'); vent.innerHTML = ''; }
      function campo(et, html, ayuda) { return '<label class="u-campo"><span class="u-etiqueta">' + et + '</span>' + html + (ayuda ? '<small class="aj5-ayuda">' + ayuda + '</small>' : '') + '</label>'; }
      function inp(id, v, tipo, extra) { return '<input id="' + id + '" type="' + (tipo || 'text') + '" value="' + texto(v == null ? '' : v) + '"' + (extra || '') + '>'; }
      function sel(id, ops, v, vac) { return '<select id="' + id + '">' + opciones(ops, v, vac) + '</select>'; }
      function val(id) { var e = vent.querySelector('#' + id); return !e ? '' : e.type === 'checkbox' ? e.checked : String(e.value).trim(); }
      function marcado(nombre) { var e = vent.querySelector('input[name="' + nombre + '"]:checked'); return e ? e.value : ''; }
      function verError(t) { var e = vent.querySelector('.u-error'); if (e) { e.textContent = t || ''; e.hidden = !t; } }
      function pie(boton) { return '<p class="u-error" role="alert" hidden></p><div class="n-botones"><button type="submit" class="u-btn u-btn-accion">' + texto(boton) + '</button><button type="button" class="u-btn" data-cerrar>Cancelar</button></div>'; }
      function formulario(titulo, sub, cuerpoHtml, boton, guardar, alAbrir) {
        ventana('<form novalidate><h2 id="cm-vt">' + texto(titulo) + '</h2>' + (sub ? '<p class="u-nota">' + texto(sub) + '</p>' : '') + '<div class="aj5-form">' + cuerpoHtml + '</div>' + pie(boton) + '</form>', function () {
          var f = vent.querySelector('form');
          f.onsubmit = function (ev) {
            ev.preventDefault();
            var b = f.querySelector('[type=submit]'); b.disabled = true; verError('');
            Promise.resolve().then(guardar).then(function (msg) { cerrar(); if (msg) ctx.aviso(msg); pintar(); }, function (err) { b.disabled = false; verError(limpio(err)); });
          };
          if (alAbrir) alAbrir();
        });
      }
      function radios(nombre, ops, v) {
        return '<div class="eq5-radios" role="radiogroup">' + ops.map(function (o) {
          return '<label class="eq5-radio"><input type="radio" name="' + nombre + '" value="' + texto(o[0]) + '"' + (String(o[0]) === String(v) ? ' checked' : '') + (o[3] ? ' disabled' : '') + '><span>' + texto(o[1]) + (o[2] ? '<small>' + texto(o[2]) + '</small>' : '') + '</span></label>';
        }).join('') + '</div>';
      }
      /** T1103 · La temporada, en el diseño nuevo (Pedidos y Diseños); en Entregas está a la vista (T1118). */
      function formFiltros() {
        formulario('Filtros', '', campo('Temporada', sel('f-temp', tempsOrden().map(function (t) { return [t.ID, t.NOMBRE]; }), S.temp)), 'Ver la temporada', function () {
          var id = val('f-temp'); if (id && id !== S.temp) ponerTemp(id); return '';
        });
      }

      /* ---------- toques ---------- */

      velo.addEventListener('click', function (ev) { if (ev.target === velo || ev.target.closest('[data-cerrar]')) cerrar(); });
      el.addEventListener('click', function (ev) {
        var t = ev.target, b;
        if (!t || !t.closest) return;
        if (t.closest('#cm-velo')) return;
        if (D && tocaDiseno(t)) return;
        if ((b = t.closest('[data-tab]'))) { if (D) { salirDiseno(b.getAttribute('data-tab')); return; } S.tab = b.getAttribute('data-tab'); S.sel = ''; S.pedido = ''; guardarLocal('tab', S.tab); pintar(); return; }
        if ((b = t.closest('[data-deshacer]'))) {
          var dh = DESHACER; if (!dh) return;
          $('cm-deshacer').hidden = true; DESHACER = null;
          llamar('camisetas_marcar', { ids: dh.ids, estado: dh.vuelta, vistos: dh.ids.map(function () { return dh.ahora; }) }).then(function () { ctx.aviso('Deshecho'); pintar(); }, function (er) { ctx.aviso(limpio(er)); });
          return;
        }
        if ((b = t.closest('[data-marcar]'))) {
          var c0 = M.ixCam[b.getAttribute('data-marcar')]; b.disabled = true;
          marcar([b.getAttribute('data-marcar')], b.getAttribute('data-estado'), [b.getAttribute('data-visto')], c0 ? c0.NOMBRE : '');
          return;
        }
        if ((b = t.closest('[data-entregar]'))) {
          var on = b.getAttribute('aria-pressed') === 'true'; b.disabled = true;
          marcar([b.getAttribute('data-entregar')], on ? 'Preparada' : 'Entregada', [b.getAttribute('data-visto')], b.getAttribute('data-nombre') || '');
          return;
        }
        if ((b = t.closest('[data-cam]'))) { fichaCamiseta(b.getAttribute('data-cam')); return; }
        if ((b = t.closest('[data-sel]'))) { S.sel = b.getAttribute('data-sel'); S.todas = false; pintar(); if (window.innerWidth < 900 && !(ctx.disenoNuevo && window.innerWidth < 700)) window.scrollTo(0, 0); return; }
        if ((b = t.closest('[data-pedido]'))) { S.pedido = b.getAttribute('data-pedido'); pintar(); if (window.innerWidth < 900 && !(ctx.disenoNuevo && window.innerWidth < 700)) window.scrollTo(0, 0); return; }
        if (t.closest('[data-volver]')) { S.sel = ''; S.pedido = ''; pintar(); return; }
        if (t.closest('[data-todas]')) { S.todas = !S.todas; pintar(); return; }
        if ((b = t.closest('[data-que]'))) { S.F.que = b.getAttribute('data-que'); pintar(); return; }
        if (t.closest('[data-filtros]')) { formFiltros(); return; }
        if (t.closest('[data-limpiar]')) { S.busca = ''; S.F = { que: S.F.que, juegan: '' }; pintar(); return; }
        if ((b = t.closest('[data-disenar]'))) { abrirDiseno(b.getAttribute('data-disenar')); return; }
        if (t.closest('[data-quitar-temp]')) { ponerTemp(''); pintar(); return; }
        if ((b = t.closest('[data-todo]'))) { var e1 = M.ixEq[b.getAttribute('data-todo')]; if (e1) formTodo(e1); return; }
        if ((b = t.closest('[data-mensaje]'))) { var e2 = M.ixEq[b.getAttribute('data-mensaje')]; if (e2) verMensaje(e2); return; }
        if ((b = t.closest('[data-recuperar-msg]'))) { var e4 = M.ixEq[b.getAttribute('data-recuperar-msg')]; if (e4) verMensaje(e4, true); return; }
        if (t.closest('[data-sacar]')) { formSacar(); return; }
        if ((b = t.closest('[data-ver-stock]'))) { S.verStock = b.getAttribute('data-ver-stock'); pintar(); return; }
        if (t.closest('[data-libres]')) { llamar('camisetas_dar_libres', { modelo: S.modelo }).then(function (r) { ctx.aviso(plural(r && r.dadas || 0, 'camiseta', 'camisetas') + ' del local, por preparar'); pintar(); }, function (er) { ctx.aviso(limpio(er)); }); return; }
        if ((b = t.closest('[data-pedir]'))) { formPedir(b.getAttribute('data-pedir')); return; }
        if (t.closest('[data-local]')) { formLocal(); return; }
        var p = S.pedido && M.pedidos.filter(function (x) { return x.ID === S.pedido; })[0];
        if (p && t.closest('[data-confirmar]')) { formConfirmar(p); return; }
        if (p && t.closest('[data-llego]')) { formLlego(p); return; }
        if (p && (b = t.closest('[data-resto]'))) { var acc = b.getAttribute('data-resto'); llamar('camisetas_pedido_resto', { id: p.ID, accion: acc }).then(function () { ctx.aviso(acc === 'llegado' ? 'Llegadas: por preparar' : 'Vuelven a estar por pedir'); pintar(); }, function (er) { ctx.aviso(limpio(er)); }); return; }
        if (p && t.closest('[data-extracto]')) { verExtracto(p); return; }
        if (p && t.closest('[data-pdf]')) { pdf(p); return; }
        if (p && t.closest('[data-editar-pedido]')) { formEditarPedido(p); return; }
        if ((b = t.closest('[data-cuenta]'))) { cuenta(b.getAttribute('data-cuenta'), parseInt(b.getAttribute('data-d'), 10)); return; }
        if ((b = t.closest('[data-siguiente]'))) { var bo = borrador(); (bo.revisado = bo.revisado || {})[S.color] = true; guardarBorrador(bo); S.color = b.getAttribute('data-siguiente'); pintar(); window.scrollTo(0, 0); return; }
        if (t.closest('[data-aplicar]')) { var ba = borrador(); (ba.revisado = ba.revisado || {})[S.color] = true; guardarBorrador(ba); aplicar(); return; }
        if (t.closest('[data-otra]')) { formOtra(); return; }
        if ((b = t.closest('[data-quitar-otra]'))) { var bq = borrador(); (bq.otras || []).splice(+b.getAttribute('data-quitar-otra'), 1); guardarBorrador(bq); pintar(); return; }
        if (t.closest('[data-de-cero]')) { guardarBorrador({}); S.color = ''; pintar(); ctx.aviso('Recuento vacío: empieza de nuevo'); return; }
        if ((b = t.closest('[data-vista]'))) { S.vista = b.getAttribute('data-vista'); S.abierta = ''; pintar(); enfocar('data-vista', S.vista); return; }
        if ((b = t.closest('[data-co]'))) { var co = b.getAttribute('data-co'); S.abierta = S.abierta === co ? '' : co; pintar(); enfocar('data-co', co); return; }
        if ((b = t.closest('[data-comp]'))) { formComp(b.getAttribute('data-comp')); return; }
        if ((b = t.closest('[data-quitar-cambio]'))) { formQuitarCambio(b.getAttribute('data-quitar-cambio')); return; }
        if ((b = t.closest('[data-cobro]'))) { verCobro(b.getAttribute('data-cobro')); return; }
        if ((b = t.closest('[data-modelo]'))) { formModelo(b.getAttribute('data-modelo')); return; }
        if ((b = t.closest('[data-color]'))) { formColor(b.getAttribute('data-color')); return; }
        if ((b = t.closest('[data-cat]'))) { formCatalogo(b.getAttribute('data-cat'), b.getAttribute('data-prov'), b.getAttribute('data-col') || '', S.precios); return; }
        if ((b = t.closest('[data-partido]'))) { S.partido = b.getAttribute('data-partido'); pintar(); window.scrollTo(0, 0); return; }
        if (t.closest('[data-partidos]')) { S.partido = ''; pintar(); return; }
      });
      el.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' && ev.target.matches && ev.target.matches('[data-sel], [data-pedido], [data-cam]')) ev.target.click();
        if (ev.key === 'Escape' && velo.classList.contains('abierto')) cerrar();
      });
      el.addEventListener('input', function (ev) {
        if (D) { escribeDiseno(ev.target); return; }
        if (ev.target.id !== 'cm-busca') return;
        S.busca = ev.target.value;
        var pos = ev.target.selectionStart; pintar();
        var b = $('cm-busca'); if (b) { b.focus(); try { b.setSelectionRange(pos, pos); } catch (x) { /* ese campo no lo admite: solo es comodidad */ } }
      });
      el.addEventListener('change', function (ev) {
        var id = ev.target.id, fk = ev.target.getAttribute && ev.target.getAttribute('data-filtro');
        if (D) { cambiaDiseno(ev.target); return; }
        if (fk) { S.F[fk] = ev.target.value; pintar(); var fs = $('cm-f-' + fk); if (fs) fs.focus(); return; }
        if (id === 'cm-temp-f') { ponerTemp(ev.target.value); pintar(); return; }
        if (id === 'cm-temp') { S.temp = ev.target.value; S.sel = ''; S.pedido = ''; pintar(); }
        if (id === 'cm-comp') { S.F.comp = ev.target.value; pintar(); }
        if (id === 'cm-modelo') { S.modelo = ev.target.value; S.color = ''; pintar(); }
        if (id === 'cm-precios') { S.precios = ev.target.value; pintar(); var sp = $('cm-precios'); if (sp) sp.focus(); return; }
        if (id === 'cm-color') { S.color = ev.target.value; pintar(); }
        if (ev.target.hasAttribute && ev.target.hasAttribute('data-por')) { var b = borrador(); (b.por = b.por || {})[ev.target.getAttribute('data-por')] = ev.target.value; guardarBorrador(b); }
      });

      ctx.alCambiar(function (t) { if (TABLAS.indexOf(t) >= 0 && !velo.classList.contains('abierto')) pintar(); });
      T.leer(TABLAS).then(function () {
        if (ABRIR && SOCIO) { preparar(); var c0 = M.ixCam[ABRIR]; if (c0) S.sel = c0.ID_INSCRIPCION_EQUIPO; }
        pintar();
        if (ABRIR && M.ixCam && M.ixCam[ABRIR]) fichaCamiseta(ABRIR);
        ABRIR = '';
      }, function (er) { cuerpo.innerHTML = vacio('No se han podido traer las camisetas', limpio(er)); });
    },
    cerrar: function () {}
  });
})();
