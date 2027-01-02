/*
 * Para mí · plataforma interna de Utilo sobre Supabase (T0387) · clientes/utilo/modulos/parami de utilo-apps
 *
 * Lo primero que abre cada persona (plan de la plataforma, «Vista Para mí»), igual en el móvil que en el ordenador:
 * - Te espera: las tareas que esperan su respuesta (Necesita tu respuesta, si la pidió) o su revisión (Para revisar, si la
 *   revisa), lo más antiguo arriba: desde que entraron en ese estado (ESTADO_DESDE del tablero).
 * - Lo siguiente (T0890, T1193): con qué ponerse ahora, de 1 a 3 tareas de su cola con el porqué en una línea: lo que vence o es
 *   urgente y, después, lo que más acerca a cerrar una entrega (siguiente(), la misma regla que `daily.js siguiente`). Las
 *   propuestas van juntas en paralelo; las que chocan de zona, debajo, «Después, en serie», con la tarea a la que esperan. Sin
 *   hueco (4 en marcha o 4 por revisar), lo dice en una línea y las enseña igual.
 * - T1193 · Entregas listas para cerrar, en amarillo: las que lleva con todo hecho, hasta que las cierra ahí mismo (mover_entrega) con el
 *   resumen ya escrito, que se puede cambiar. En el móvil, justo debajo de lo primero; en el ordenador, arriba de la segunda columna.
 * - Avisos: sus tareas En curso con el deadline pasado (solo si hay).
 * Las preguntas se responden ahí mismo (responder() de la base: la respuesta va a la DESCRIPCION y a la
 * bitácora y la tarea vuelve a la cola); lo escrito se guarda mientras la vista se pone al día.
 * Si la respondida es AUTÓNOMA y vuelve a En cola, un recuadro (hasta cerrarlo) lleva a lanzar «Autónomo» en GitHub: con el
 * agente en la fase 1 nadie la coge sola. En Lo siguiente, las autónomas llevan su etiqueta.
 * - En curso: lo demás que tiene entre manos (sin las vencidas), con su fase y quién la lleva.
 * - T0933, T1154 · Posponer: una revisión, una pregunta o una maqueta dejada para un día («Mañana» o «Otro día», con una nota) no
 *   sale en Te espera hasta ese día (ni la revisión cuenta para el hueco); ese día sale la primera, con «Vuelve hoy» y su nota, y
 *   un aviso al móvil (avisos.pospuestas_que_vuelven). Mientras, está en «Más tarde», plegado al final, con «Traerla ya».
 * - T0449 · Te espera también lleva sus tareas con cambios pedidos sin coger (En cola, con la marca CAMBIOS_PEDIDOS; la más
 *   antigua arriba), para que una de sesión no se quede olvidada en la cola: con lo pedido a la vista y, si es autónoma, el
 *   camino a «Que lo haga Claude»; si no, la orden para la sesión (/empezar). No salen también en Lo siguiente.
 * - T0924 · Te espera también lleva sus Aplazadas (las que pidió) a las que ya les toca volver a mirarse (REVISAR_EL hoy o
 *   pasado), con por qué se aplazaron y tres botones: «A la cola» (mover_tarea), «Otra fecha» (aplazar_otra_vez, desde
 *   mañana) y «Descartar» (con el motivo). El día que toca, además, un aviso al móvil (avisos.aplazadas_que_tocan).
 * - T0412 · Te espera también lleva las solicitudes Nuevas de los clientes que puede atender (vista BANDEJA, si tiene la
 *   Bandeja en su menú): las urgentes delante y, entre ellas, la más antigua arriba. Cada una abre la Bandeja con ella a la vista.
 * - T0433 · Incidencias (T1201: debajo de En curso, en una línea): lo que falla en Utilo (avisos.registro: el latido, las copias, el agente, el
 *   vigilante de main), con cuántas veces ha pasado y un botón para cerrarla; las cerradas de esta semana, plegadas. Solo
 *   quien administra Utilo (la base no se las da a nadie más). No van en directo: se leen al abrir y al volver a la pestaña.
 * - T1076 · Por publicar: lo aprobado que aún no está en producción, con un botón que lo publica todo en orden (la función del
 *   servidor «tanda», que lanza la acción «Publicar la tanda»). Antes enseña el plan y deja quitar a un cliente; después, por qué
 *   paso va; si uno falla, dónde ha parado y «Seguir desde aquí». Solo quien administra Utilo. T1193: antes, la lista de lo que
 *   sale, por cliente; al acabar, cuántas han salido de cada uno, plegadas, y lo que le toca hacer a él, una línea por tarea.
 * Arriba, el saludo, un enlace al mapa de Entregas (T0415, si se ve) y tres cifras (te esperan, en curso, tu cola). Debajo, en una pantalla grande tres columnas (Te espera |
 * Lo siguiente | Avisos y En curso), en una mediana dos (Te espera | lo demás) y en el móvil una. Cada tarjeta dice de quién viene (quién la hace o
 * pregunta), su iniciativa si se ven varias y, en una revisión, su PR. Los nombres, de personas_gestion() (guardados).
 * Cada tarea abre su ficha en Tareas. Lee la vista TABLERO, con la sesión de quien ha entrado (lo que ve lo dicen sus
 * roles) y se pone al día sola cuando alguien cambia una tarea (Realtime). Los cálculos (CALC) se prueban en node
 * (herramientas/probar-plataforma.js). Estilos: estilos/kanban.css (.pm-*), con los colores de base.css.
 * T1102 · Con el diseño nuevo (ctx.disenoNuevo), arriba sale una sola cosa, lo primero que toca (primero): lo que
 * más lleva esperándote (antes, un cliente con prisa); si nada te espera, lo más atrasado; si no, la primera de Lo siguiente. Justo debajo y en rojo, lo
 * atrasado (atrasadas y los pasos comerciales vencidos). Sin saludo ni cifras. Lo de arriba no se repite más abajo.
 * T1201 · Lo pendiente y lo que está en curso, arriba: en el móvil, En curso va justo detrás de lo que te espera. Las incidencias,
 * debajo de En curso y en una línea (la última y cuántas más) que se abre al tocarla; sin ninguna abierta, no hay bloque. El aviso
 * «Toca publicar» no sale entre ellas si ya está el bloque Por publicar. En curso, en filas juntas.
 * T1229 · En el ordenador, a la izquierda lo que hace él (Lo primero, Atrasado, las entregas por cerrar, Por publicar y lo demás que le espera) y
 * a la derecha lo que viene (Lo siguiente, En curso). Una atrasada lleva su pregunta y tres botones según cómo está: seguir (Bloqueada, con qué
 * ha cambiado: mover_tarea), su sesión (En curso) o empezar una (En cola); otra fecha (cambiar_tarea, el deadline) y descartar. Una Bloqueada
 * no es lo primero: va la última de Atrasado, desde el día de su fecha.
 * T0427: kanban.css se pide con la versión de esta sección: cambia con ella (las etiquetas de la Bandeja que saltan de línea).
 */
(function () {
  'use strict';
  var T = 'TABLERO';
  var SIGUIENTES = 3;
  var P = { '!!!!': 4, '!!!': 3, '!!': 2, '!': 1 };

  function hoyIso(d) { d = d || new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function dia(s) { var m = /^(\d{4})-(\d\d)-(\d\d)/.exec(String(s || '')); return m ? m[1] + '-' + m[2] + '-' + m[3] : ''; }
  function ms(s) { var t = s ? Date.parse(s) : NaN; return isNaN(t) ? Infinity : t; }
  /** Días enteros de la fecha a a la b ('aaaa-mm-dd'). */
  function diasEntre(a, b) {
    var x = /^(\d{4})-(\d\d)-(\d\d)/.exec(a), y = /^(\d{4})-(\d\d)-(\d\d)/.exec(b);
    if (!x || !y) return null;
    return Math.round((Date.UTC(+y[1], +y[2] - 1, +y[3]) - Date.UTC(+x[1], +x[2] - 1, +x[3])) / 864e5);
  }

  /** T1154 · Los estados en que una tarea espera a alguien, que son los que se posponen. */
  var ESPERA = ['Necesita tu respuesta', 'Para revisar', 'Maqueta para ver'];
  /** T0933 · Posponer: la dejada para un día que aún no ha llegado no cuenta (ni espera, ni frena). */
  function cuenta(t, hoy) { var d = dia(t.REVISAR_LUEGO); return !d || d <= (hoy || hoyIso()); }
  /** T0933 · La que se dejó para hoy: vuelve a contar y sale la primera, con «Vuelve hoy». */
  function vuelveHoy(t, hoy) { return ESPERA.indexOf(t.ESTADO) >= 0 && dia(t.REVISAR_LUEGO) === (hoy || hoyIso()); }
  /** T1154 · Lo que esa persona ha dejado para otro día, lo que vuelve antes arriba. */
  function masTarde(filas, yo, hoy) {
    if (!yo) return [];
    return (filas || []).filter(function (t) { return ESPERA.indexOf(t.ESTADO) >= 0 && t.EN_MANOS_TIPO === 'persona' && t.EN_MANOS_DE === yo && !cuenta(t, hoy); })
      .sort(function (a, b) { return dia(a.REVISAR_LUEGO).localeCompare(dia(b.REVISAR_LUEGO)) || String(a.ID).localeCompare(String(b.ID)); });
  }
  /** T1154 · Los atajos de «Otro día», desde hoy: mañana, el lunes que viene (si mañana ya es lunes, el siguiente) y en una semana
   *  (si ese lunes es justo dentro de una semana, en dos). */
  function atajosDia(hoy) {
    var m = /^(\d{4})-(\d\d)-(\d\d)/.exec(hoy || hoyIso()), en = function (n) { return new Date(Date.UTC(+m[1], +m[2] - 1, +m[3] + n)).toISOString().slice(0, 10); };
    var l = (8 - new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])).getUTCDay()) % 7 || 7;
    if (l === 1) l = 8;
    return [{ txt: 'Mañana', el: en(1) }, { txt: 'El lunes', el: en(l) }, l === 7 ? { txt: 'En 2 semanas', el: en(14) } : { txt: 'En una semana', el: en(7) }];
  }

  /** Lo que espera a esa persona (su id): su respuesta o su revisión, lo más antiguo arriba (y, a igualdad, por ID). T0933:
   *  sin las dejadas para más tarde hasta su día; ese día, la primera. */
  function esperan(filas, yo, hoy) {
    if (!yo) return [];
    return (filas || []).filter(function (t) {
      return t.EN_MANOS_TIPO === 'persona' && t.EN_MANOS_DE === yo && (t.ESTADO === 'Necesita tu respuesta' || t.ESTADO === 'Para revisar') && cuenta(t, hoy);
    }).sort(function (a, b) {
      return ((vuelveHoy(b, hoy) ? 1 : 0) - (vuelveHoy(a, hoy) ? 1 : 0)) || (ms(a.ESTADO_DESDE) - ms(b.ESTADO_DESDE)) || String(a.ID).localeCompare(String(b.ID));
    });
  }

  /** T0957 · Las maquetas que esperan a esa persona (las pidió): lo que lleva más tiempo esperando, arriba. Se contestan en la
   *  sesión de cada tarea (no aquí) y no cuentan para el hueco de Lo siguiente: mirarlas no frena empezar otras. */
  function maquetas(filas, yo, hoy) {
    if (!yo) return [];
    return (filas || []).filter(function (t) { return t.ESTADO === 'Maqueta para ver' && t.EN_MANOS_TIPO === 'persona' && t.EN_MANOS_DE === yo && cuenta(t, hoy); })
      .sort(function (a, b) { return ((vuelveHoy(b, hoy) ? 1 : 0) - (vuelveHoy(a, hoy) ? 1 : 0)) || (ms(a.ESTADO_DESDE) - ms(b.ESTADO_DESDE)) || String(a.ID).localeCompare(String(b.ID)); });
  }

  /** T0924 · Sus Aplazadas a las que ya les toca volver a mirarse (REVISAR_EL hoy o pasado): las de quien la pidió (sin
   *  nadie que la pidiera, quien la lleva), la que más espera arriba. Desde la tarjeta, a la cola, otra fecha o descartarla. */
  function aplazadas(filas, yo, hoy) {
    if (!yo) return [];
    hoy = hoy || hoyIso();
    return (filas || []).filter(function (t) {
      var d = dia(t.REVISAR_EL);
      return t.ESTADO === 'Aplazada' && (t.PIDE || t.ASIGNADO) === yo && !!d && d <= hoy;
    }).sort(function (a, b) { return dia(a.REVISAR_EL).localeCompare(dia(b.REVISAR_EL)) || String(a.ID).localeCompare(String(b.ID)); });
  }
  /** T0924 · Los atajos de «Otra fecha» desde hoy ('aaaa-mm-dd'): en una semana, en un mes y en tres meses. */
  function atajosAplazar(hoy) {
    var m = /^(\d{4})-(\d\d)-(\d\d)/.exec(hoy || hoyIso()), y = +m[1], mo = +m[2] - 1, da = +m[3];
    var en = function (dd, mm) { var x = new Date(Date.UTC(y, mo + mm, da + dd)); if (mm && x.getUTCDate() !== da) x = new Date(Date.UTC(y, mo + mm + 1, 0)); return x.toISOString().slice(0, 10); };
    return [{ txt: 'En una semana', el: en(7, 0) }, { txt: 'En un mes', el: en(0, 1) }, { txt: 'En tres meses', el: en(0, 3) }];
  }
  /** T0924 · Cuándo le tocaba, en palabras: «Vuelve hoy», «Tocaba ayer», «Tocaba hace 5 días». */
  function tocaba(t, hoy) {
    var n = diasEntre(dia(t.REVISAR_EL), hoy || hoyIso());
    return n == null ? '' : n <= 0 ? 'Vuelve hoy' : n === 1 ? 'Tocaba ayer' : 'Tocaba hace ' + n + ' días';
  }

  /** T0449 · Sus tareas con cambios pedidos sin coger (En cola con la marca), las pedidas hace más arriba. */
  function cambios(filas, yo) {
    if (!yo) return [];
    return (filas || []).filter(function (t) { return t.ESTADO === 'En cola' && t.ASIGNADO === yo && !!t.CAMBIOS_PEDIDOS; })
      .sort(function (a, b) { return (ms(a.CAMBIOS_PEDIDOS) - ms(b.CAMBIOS_PEDIDOS)) || String(a.ID).localeCompare(String(b.ID)); });
  }

  /** Sus primeras n tareas En cola: prioridad (lo urgente es !!!!, T0319), deadline (sin él, detrás), cuántas desbloquea y por ID.
   *  Sin las de cambios pedidos, que ya salen en Te espera (T0449). */
  function siguientes(filas, yo, n) {
    if (!yo) return [];
    return (filas || []).filter(function (t) { return t.ESTADO === 'En cola' && t.ASIGNADO === yo && !t.CAMBIOS_PEDIDOS; }).sort(function (a, b) {
      return ((P[b.P] || 0) - (P[a.P] || 0)) ||
        (dia(a.DEADLINE) || '9999').localeCompare(dia(b.DEADLINE) || '9999') ||
        ((Number(b.DESBLOQUEA) || 0) - (Number(a.DESBLOQUEA) || 0)) || String(a.ID).localeCompare(String(b.ID));
    }).slice(0, n == null ? SIGUIENTES : n);
  }

  /*
   * T0890 · «Siguiente»: con qué tareas ponerse ahora, con reglas y sin tokens. La misma regla en Para mí y en
   * `node herramientas/daily.js siguiente` (que lee esta función). Mira:
   * - el hueco: Javi trabaja cómodo con 4 en marcha (En curso y Necesita tu respuesta, que son sesiones abiertas) y hasta 4
   *   en Para revisar (las suyas: ASIGNADO o REVISA). T1193: sin hueco, lo dice (sinHueco) y propone igual.
   * - las candidatas: las suyas En cola (la base ya deja en Esperando las que esperan a otra o a una fecha, T0383/T0664;
   *   aun así, fuera las que traen ESPERA_A, que daily.js calcula, y las de DISPONIBLE_DESDE futuro) sin cambios pedidos
   *   (que ya salen en Te espera, T0449).
   * - el orden (T1193): lo que vence en 3 días o menos (o ya vencido), delante; después lo urgente (!!!!); después, lo que más
   *   acerca a cerrar una entrega en marcha (a la que menos tareas le quedan sin hacer); y a igualdad, prioridad, deadline,
   *   cuántas desbloquea e ID. Antes mandaba la prioridad, y no acertaba.
   * - la ZONA (T0696): nunca una que se cruza con una tarea activa (En curso, Necesita tu respuesta, Bloqueada, Para revisar)
   *   de quien sea, ni dos propuestas que se crucen entre sí: las propuestas van juntas en paralelo y las que chocan van en
   *   serie, detrás de la tarea con la que comparten zona. La regla de cruzar es la de herramientas/solapes.js (seCruzan).
   * - T0933: las Para revisar dejadas para más tarde (REVISAR_LUEGO después de hoy) no cuentan para el hueco hasta ese día
   *   (luego: cuántas).
   * entregas: las filas de ENTREGAS ({ ID, NOMBRE, ESTADO }).
   * Devuelve { paralelo (todas las propuestas tienen ZONA: se puede decir que no chocan), enMarcha, porRevisar, luego, hueco, sinHueco, ahora: [{ t, porque }], despues: [{ t, tras, zona }] }.
   */
  var LIMITES = { marcha: 4, revisar: 4, propuestas: 3 };
  // T0957: una en Maqueta para ver tiene su sesión abierta (la programará con el sí): su zona cuenta, como en solapes.js.
  var ACTIVAS = ['En curso', 'Maqueta para ver', 'Necesita tu respuesta', 'Bloqueada', 'Para revisar'];
  var PALABRA_P = { '!!!!': 'urgente', '!!!': 'alta', '!!': 'media', '!': 'baja' };
  var DIAS_APRIETA = 3;
  function limpiaZona(z) {
    return String(z || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s*[·/]\s*/g, ' · ').replace(/\s+/g, ' ').trim();
  }
  function zonas(t) {
    var vs = [];
    String((t && t.ZONA) || '').split(/[,\n]/).map(limpiaZona).forEach(function (z) { if (z && vs.indexOf(z) < 0) vs.push(z); });
    return vs;
  }
  function seCruzan(a, b) { return a === b || a.indexOf(b + ' · ') === 0 || b.indexOf(a + ' · ') === 0; }
  /** La primera zona que comparten dos tareas, o ''. */
  function zonaComun(a, b) {
    var za = zonas(a), zb = zonas(b);
    for (var i = 0; i < za.length; i++) for (var j = 0; j < zb.length; j++) if (seCruzan(za[i], zb[j])) return za[i].length <= zb[j].length ? za[i] : zb[j];
    return '';
  }
  function fechaCorta(s) { var m = /^(\d{4})-(\d\d)-(\d\d)/.exec(String(s || '')); return m ? m[3] + '/' + m[2] : ''; }
  /** T1193 · Lo que le falta a cada entrega en marcha para poder cerrarse: { E0001: { nombre, quedan } }. quedan: sus tareas sin hacer
   *  (una Aprobada ya está hecha, solo falta publicarla; las aplazadas cuentan: con ellas no se cierra). */
  function porCerrar(filas, entregas) {
    var o = {};
    (entregas || []).forEach(function (e) { if (e && (e.ESTADO === 'En curso' || e.ESTADO === 'Planificada')) o[e.ID] = { nombre: e.NOMBRE || e.ID, quedan: 0 }; });
    (filas || []).forEach(function (t) { if (o[t.ENTREGA] && HECHAS.indexOf(t.ESTADO) < 0) o[t.ENTREGA].quedan++; });
    return o;
  }
  var HECHAS = ['Aprobada', 'Entregada', 'Descartada'];
  var MES = 'enero,febrero,marzo,abril,mayo,junio,julio,agosto,septiembre,octubre,noviembre,diciembre'.split(',');
  /** El porqué en una línea, con palabras: «Vence mañana. Con esta y otra cierras «Base nueva».» ent: lo suyo de porCerrar(). La prioridad,
   *  solo si es urgente o si no hay nada mejor que decir. */
  function porque(t, hoy, ent) {
    var dl = dia(t.DEADLINE), q = dl ? diasEntre(hoy, dl) : null, partes = [];
    if (dl && q < 0) partes.push('Venció el ' + fechaCorta(dl));
    else if (dl && q === 0) partes.push('Vence hoy');
    else if (dl && q === 1) partes.push('Vence mañana');
    else if (dl && q <= DIAS_APRIETA) partes.push('Vence en ' + q + ' días');
    if (t.P === '!!!!') partes.push('Urgente');
    if (ent && ent.quedan > 0) {
      var de = '«' + ent.nombre + '»';
      partes.push(ent.quedan === 1 ? 'Con esta cierras ' + de : ent.quedan === 2 ? 'Con esta y otra cierras ' + de :
        ent.quedan <= CERCA ? 'Con esta y ' + (ent.quedan - 1) + ' más cierras ' + de : 'A ' + de + ' le quedan ' + ent.quedan);
    }
    if (dl && q > DIAS_APRIETA) partes.push('Para el ' + Number(dl.slice(8)) + ' de ' + MES[Number(dl.slice(5, 7)) - 1]);
    var n = Number(t.DESBLOQUEA) || 0;
    if (n) partes.push(n === 1 ? 'Otra la espera' : n + ' más la esperan');
    if (!partes.length) partes.push('Prioridad ' + (PALABRA_P[t.P] || 'sin poner'));
    return partes.join('. ') + '.';
  }
  var CERCA = 5;
  function aprieta(t, hoy) { var dl = dia(t.DEADLINE); return dl && diasEntre(hoy, dl) <= DIAS_APRIETA ? 1 : 0; }
  function siguiente(filas, yo, hoy, entregas, lim) {
    lim = lim || LIMITES; hoy = hoy || hoyIso(); filas = filas || [];
    var vacio = { enMarcha: 0, marchaTxt: '0 en curso', porRevisar: 0, luego: 0, hueco: 0, sinHueco: '', ahora: [], despues: [], limites: lim };
    if (!yo) return vacio;
    var enCurso = filas.filter(function (t) { return t.ASIGNADO === yo && t.ESTADO === 'En curso'; }).length;
    var preguntas = filas.filter(function (t) { return t.ASIGNADO === yo && t.ESTADO === 'Necesita tu respuesta'; }).length;
    var enMarcha = enCurso + preguntas;
    var marchaTxt = preguntas ? enCurso + ' en curso y ' + preguntas + ' esperando respuesta' : enMarcha + ' en curso';
    var revisar = filas.filter(function (t) { return t.ESTADO === 'Para revisar' && (t.ASIGNADO === yo || t.REVISA === yo); });
    var porRevisar = revisar.filter(function (t) { return cuenta(t, hoy); }).length;   // T0933: sin las de más tarde
    var luego = revisar.length - porRevisar;
    var hueco = Math.max(0, Math.min(lim.marcha - enMarcha, lim.revisar - porRevisar));
    var sinHueco = hueco > 0 ? '' : enMarcha >= lim.marcha
      ? 'Llevas ' + marchaTxt + ': mejor acaba una antes de coger otra.'
      : 'Tienes ' + porRevisar + ' por revisar: mejor revisa antes de empezar otra.';
    var activas = filas.filter(function (t) { return ACTIVAS.indexOf(t.ESTADO) >= 0; });
    var pc = porCerrar(filas, entregas);
    var quedan = function (t) { return pc[t.ENTREGA] ? pc[t.ENTREGA].quedan : Infinity; };
    var urge = function (t) { return t.P === '!!!!' ? 1 : 0; };
    var cands = filas.filter(function (t) {
      return t.ESTADO === 'En cola' && t.ASIGNADO === yo && !t.CAMBIOS_PEDIDOS && !(t.ESPERA_A && t.ESPERA_A.length) &&
        !(dia(t.DISPONIBLE_DESDE) && dia(t.DISPONIBLE_DESDE) > hoy);
    }).sort(function (a, b) {
      var qa = quedan(a), qb = quedan(b);
      return (aprieta(b, hoy) - aprieta(a, hoy)) || (urge(b) - urge(a)) || (qa === qb ? 0 : qa - qb) || ((P[b.P] || 0) - (P[a.P] || 0)) ||
        (dia(a.DEADLINE) || '9999').localeCompare(dia(b.DEADLINE) || '9999') ||
        ((Number(b.DESBLOQUEA) || 0) - (Number(a.DESBLOQUEA) || 0)) || String(a.ID).localeCompare(String(b.ID));
    });
    var ahora = [], despues = [];
    cands.forEach(function (t) {
      var tras = null, z = '';
      for (var i = 0; i < activas.length && !tras; i++) { z = zonaComun(t, activas[i]); if (z) tras = activas[i]; }
      for (var j = 0; j < ahora.length && !tras; j++) { z = zonaComun(t, ahora[j].t); if (z) tras = ahora[j].t; }
      if (tras) { despues.push({ t: t, tras: tras, zona: z }); return; }
      if (ahora.length < lim.propuestas) ahora.push({ t: t, porque: porque(t, hoy, pc[t.ENTREGA]) });
    });
    var paralelo = ahora.length > 1 && ahora.every(function (p) { return zonas(p.t).length; });
    return { paralelo: paralelo, enMarcha: enMarcha, marchaTxt: marchaTxt, porRevisar: porRevisar, luego: luego, hueco: hueco, sinHueco: sinHueco, ahora: ahora, despues: despues.slice(0, 3), limites: lim };
  }

  /** T1193 · Las entregas listas para cerrar que lleva quien mira: En curso y con todas sus tareas publicadas (sin contar las
   *  descartadas), como «Todo hecho» de entregas.js; la que acabó hace más, arriba. → [{ e, n, ultima }] */
  function listas(entregas, filas, lleva) {
    var de = {};
    (filas || []).forEach(function (t) { if (t.ENTREGA && t.ESTADO !== 'Descartada') (de[t.ENTREGA] = de[t.ENTREGA] || []).push(t); });
    return (entregas || []).filter(function (e) {
      var ts = de[e.ID];
      return e.ESTADO === 'En curso' && !!ts && ts.every(function (t) { return t.ESTADO === 'Entregada'; }) && lleva(e.INICIATIVA);
    }).map(function (e) {
      return { e: e, n: de[e.ID].length, ultima: de[e.ID].reduce(function (u, t) { var d = dia(t.FECHA_CIERRE); return d > u ? d : u; }, '') };
    }).sort(function (a, b) { return (a.ultima || '9999').localeCompare(b.ultima || '9999') || String(a.e.ID).localeCompare(String(b.e.ID)); });
  }
  /** T1193 · El resumen que se propone al cerrar una entrega. Igual que en entregas.js. */
  function resumenDe(n, ultima) {
    var f = fechaCorta(ultima);
    return n === 1 ? '1 tarea hecha' + (f ? ', el ' + f : '') + '.' : n + ' tareas hechas.' + (f ? ' La última, el ' + f + '.' : '');
  }
  /** T1193 · Unas tareas por cliente (INICIATIVA), el que más tiene arriba: [{ ini, ts }]. */
  function porCliente(ts) {
    var g = {};
    (ts || []).forEach(function (t) { (g[t.INICIATIVA || ''] = g[t.INICIATIVA || ''] || []).push(t); });
    return Object.keys(g).map(function (i) { return { ini: i, ts: g[i] }; }).sort(function (a, b) { return b.ts.length - a.ts.length || a.ini.localeCompare(b.ini); });
  }

  /** Sus tareas En curso con el deadline pasado (antes de hoy), la más vencida arriba. */
  function avisos(filas, yo, hoy) {
    if (!yo) return [];
    hoy = hoy || hoyIso();
    return (filas || []).filter(function (t) { var d = dia(t.DEADLINE); return t.ESTADO === 'En curso' && t.ASIGNADO === yo && d && d < hoy; })
      .sort(function (a, b) { return dia(a.DEADLINE).localeCompare(dia(b.DEADLINE)) || String(a.ID).localeCompare(String(b.ID)); });
  }

  /** T1102 · Lo atrasado: sus tareas abiertas con la fecha pasada, la que más arriba (T1229: las Bloqueadas, al final y ya desde el día de su fecha). Sin las hechas (Aprobada o cerradas), las
   *  aplazadas (vuelven su día), las que esperan a otra persona (a esa le salen) ni lo que ya sale en Te espera o en Maquetas (vistas: { id: 1 }), que allí dice su fecha en rojo. */
  function atrasadas(filas, yo, hoy, vistas) {
    if (!yo) return [];
    hoy = hoy || hoyIso(); vistas = vistas || {};
    return (filas || []).filter(function (t) {
      var d = dia(t.DEADLINE);
      return t.ASIGNADO === yo && d && (d < hoy || (t.ESTADO === 'Bloqueada' && d === hoy)) && !vistas[t.ID] && !(t.EN_MANOS_TIPO === 'persona' && t.EN_MANOS_DE && t.EN_MANOS_DE !== yo && t.ESTADO !== 'En curso') && ['Aprobada', 'Entregada', 'Descartada', 'Aplazada'].indexOf(t.ESTADO) < 0;
    }).sort(function (a, b) { return (a.ESTADO === 'Bloqueada') - (b.ESTADO === 'Bloqueada') || dia(a.DEADLINE).localeCompare(dia(b.DEADLINE)) || String(a.ID).localeCompare(String(b.ID)); });
  }
  /** T1102 · Lo primero que toca, una sola cosa: el primer bloque que tenga algo, en este orden, o ''.
   *  Delante, lo que tiene parado a alguien (un cliente con prisa, una pregunta o revisión, una maqueta); después, lo demás que te
   *  espera; sin nada de eso, lo atrasado y, al final, con qué ponerse. n: cuántas hay en cada bloque. T1154: una maqueta que
   *  vuelve hoy (maquetaHoy) va delante de lo que espera, si nada de eso vuelve también hoy (esperaHoy). */
  var ORDEN_PRIMERO = ['urgentes', 'esperan', 'maquetas', 'solicitudes', 'cambios', 'aplazadas', 'atrasadas', 'comercial', 'ahora'];
  function primero(n) {
    n = n || {};
    var k = ORDEN_PRIMERO.filter(function (x) { return n[x] > 0; })[0] || '';
    return k === 'esperan' && n.maquetaHoy && !n.esperaHoy ? 'maquetas' : k;
  }
  /** T1102 · «Venció ayer», «Venció hace 5 días»; '' si no ha vencido. */
  function vencio(s, hoy) {
    var q = dia(s) ? diasEntre(dia(s), hoy) : 0;
    return q > 0 ? (q === 1 ? 'Venció ayer' : 'Venció hace ' + q + ' días') : '';
  }

  /** Lo demás que tiene En curso (sin las vencidas, que van en Avisos): primero las de deadline más cercano, después por ID. */
  function enCurso(filas, yo, hoy) {
    if (!yo) return [];
    hoy = hoy || hoyIso();
    return (filas || []).filter(function (t) { var d = dia(t.DEADLINE); return t.ESTADO === 'En curso' && t.ASIGNADO === yo && !(d && d < hoy); })
      .sort(function (a, b) { return (dia(a.DEADLINE) || '9999').localeCompare(dia(b.DEADLINE) || '9999') || String(a.ID).localeCompare(String(b.ID)); });
  }

  /** Cuánto hace de esa fecha y hora: «hace un momento», «hace 3 horas», «desde ayer», «hace 5 días». */
  function hace(desde, ahora) {
    var t = ms(desde);
    if (t === Infinity) return '';
    ahora = ahora == null ? Date.now() : ahora;
    var min = Math.floor((ahora - t) / 6e4);
    if (min < 60) return min <= 1 ? 'hace un momento' : 'hace ' + min + ' minutos';
    var d = diasEntre(hoyIso(new Date(t)), hoyIso(new Date(ahora)));
    if (d === 0) { var h = Math.floor(min / 60); return h === 1 ? 'hace 1 hora' : 'hace ' + h + ' horas'; }
    return d === 1 ? 'desde ayer' : 'hace ' + d + ' días';
  }

  /**
   * T0433 · Las incidencias de Utilo (incidencias() de la base, solo para quien administra Utilo): las abiertas y las cerradas
   * de esta semana, como llegan (lo último arriba). Sin lista (no las ve), null. T1201 · sinPublicar: sin el aviso «Toca publicar»
   * (herramientas/entregar.js, TOCA), que repite el bloque Por publicar cuando se ve.
   */
  function incidencias(lista, sinPublicar) {
    if (!Array.isArray(lista)) return null;
    if (sinPublicar) lista = lista.filter(function (i) { return !(i && i.origen === 'Por publicar'); });
    return { abiertas: lista.filter(function (i) { return i && i.abierta; }), cerradas: lista.filter(function (i) { return i && !i.abierta; }) };
  }

  /** T0433 · Cuántas veces y desde cuándo, en palabras: «hace 40 minutos» o «5 veces desde hace 2 días; la última, hace 6 horas». */
  function veces(i, ahora) {
    var n = Number(i && i.veces) || 1;
    if (n === 1) return hace(i.primera, ahora);
    return n + ' veces desde ' + hace(i.primera, ahora).replace(/^desde /, '') + '; la última, ' + hace(i.ultima, ahora).replace(/^desde ayer$/, 'ayer');
  }

  /** T0433 · Qué es el enlace de una incidencia, para su botón. */
  function enlaceDe(url) {
    var u = String(url || '');
    if (!/^https:\/\//.test(u)) return null;
    return { url: u, texto: /\/pull\/\d+/.test(u) ? 'Ver la PR' : /\/actions\/runs\//.test(u) ? 'Ver la ejecución' : /\/commits\//.test(u) ? 'Ver los commits' : 'Abrir el enlace' };
  }

  /** ¿Hay que lanzar «Autónomo» para que siga? Si es AUTÓNOMA y, al responderla, ha vuelto a En cola (no a Esperando). */
  function lanzar(t, estado) { return !!(t && t.AUTONOMA) && estado === 'En cola'; }

  /** T0412 · Las solicitudes por atender (T0427: Nuevas o con algo del cliente sin ver) que puede atender (vista BANDEJA): urgentes delante; entre ellas, la más antigua arriba. */
  function solicitudes(filas) {
    return (filas || []).filter(function (s) { return (s.POR_ATENDER || s.ESTADO === 'Nueva') && s.PUEDO_DECIDIR; }).sort(function (a, b) {
      return ((b.URGENTE ? 1 : 0) - (a.URGENTE ? 1 : 0)) || (ms(a.FECHA) - ms(b.FECHA)) || String(a.ID).localeCompare(String(b.ID));
    });
  }

  /** Las cifras de arriba: lo que te espera (respuestas, revisiones y, T0412, solicitudes de clientes), lo tuyo En curso (y
   *  cuántas vencidas) y tu cola. sols: las filas de la vista BANDEJA (o nada). */
  function resumen(filas, yo, hoy, sols) {
    var es = esperan(filas, yo, hoy), mias = yo ? (filas || []).filter(function (t) { return t.ASIGNADO === yo; }) : [];
    var cola = mias.filter(function (t) { return t.ESTADO === 'En cola'; });
    var ss = solicitudes(sols), cp = cambios(filas, yo), ap = aplazadas(filas, yo, hoy);
    return {
      esperan: es.length + ss.length + cp.length + ap.length,
      solicitudes: ss.length,
      cambios: cp.length,
      aplazadas: ap.length,
      respuestas: es.filter(function (t) { return t.ESTADO === 'Necesita tu respuesta'; }).length,
      revisiones: es.filter(function (t) { return t.ESTADO === 'Para revisar'; }).length,
      enCurso: mias.filter(function (t) { return t.ESTADO === 'En curso'; }).length,
      vencidas: avisos(filas, yo, hoy).length,
      enCola: cola.length,
      autonomas: cola.filter(function (t) { return t.AUTONOMA; }).length
    };
  }

  /** T0449 · Lo último que se ha pedido en una DESCRIPCION: el texto del último «Cambios pedidos (…): …» (con sus líneas, hasta
   *  DECISIONES/ABIERTO u otro apartado), en una línea. '' si no hay. */
  function pedidoDe(desc) {
    var ls = String(desc || '').split('\n'), k = -1;
    ls.forEach(function (l, i) { if (/^Cambios pedidos\s*(\([^)]*\))?\s*:/.test(l)) k = i; });
    if (k < 0) return '';
    var out = [ls[k].replace(/^Cambios pedidos\s*(\([^)]*\))?\s*:\s*/, '')];
    for (var i = k + 1; i < ls.length && !/^(DECISIONES|ABIERTO|Añadido después|Cambios pedidos)\b/.test(ls[i]); i++) out.push(ls[i]);
    return out.join(' ').replace(/\s+/g, ' ').trim();
  }

  /** T1001 · El enlace que abre la sesión de Claude de la tarea, o ''. En DOCUMENTOS_RELEVANTES, daily.js pone «Sesión: claude://…»
   *  (la app del Mac) y, T1195, «Sesión en el móvil: https://claude.ai/code/…»: la app del móvil no conoce la primera y decía «No
   *  se ha podido abrir este enlace». En un móvil, solo la suya; en el ordenador, la del Mac y, si no hay, la otra. */
  function sesionDe(t, movil) {
    var d = String((t && t.DOCUMENTOS_RELEVANTES) || '');
    var mac = /^Sesión: (claude:\/\/\S+)\s*$/m.exec(d), web = /^Sesión en el móvil: (https:\/\/claude\.ai\/code\/\S+)\s*$/m.exec(d);
    if (movil === undefined) movil = esMovil();
    return movil ? (web ? web[1] : '') : mac ? mac[1] : web ? web[1] : '';
  }
  /** T1229 · Abre en la app de Claude (la del ordenador) una sesión nueva con la tarea ya escrita; '' si no es de Claude Code. */
  function sesionNueva(t) { return !t || !t.ID || (t.HERRAMIENTA && t.HERRAMIENTA !== 'Claude Code') ? '' : 'claude://code/new?q=' + encodeURIComponent('Empieza la ' + t.ID); }
  /** T1195 · ¿Es un móvil o una tableta? (El iPad dice que es un Mac, pero con dedos.) */
  function esMovil() {
    var n = typeof navigator === 'undefined' ? {} : navigator, ua = String(n.userAgent || '');
    return /iPhone|iPad|iPod|Android/.test(ua) || (/Macintosh/.test(ua) && n.maxTouchPoints > 1);
  }
  /** T1195 · Los atributos del enlace a la sesión: una dirección web, en pestaña nueva (el móvil la pasa a la app de Claude). */
  function irSesion(url) { return 'href="' + texto(url) + '"' + (/^https:/.test(url) ? ' target="_blank" rel="noopener"' : ''); }
  /** T1040 · La propuesta de Claude en una pregunta («… (la mía: en junio, como hoy)»), para «Vale la tuya»; o ''. */
  function propuestaDe(pregunta) {
    var m = /\(\s*(?:la m[ií]a|propongo|mi propuesta)\s*[:,]?\s*([^()]+?)\s*\)/i.exec(String(pregunta || ''));
    return m ? m[1] : '';
  }
  /** La última PR de DOCUMENTOS_RELEVANTES («PR utilo-apps #235: https://…»): { numero, url } o null. */
  function prDe(docs) {
    var r = null;
    String(docs || '').split('\n').forEach(function (l) {
      // T1202: solo una PR de GitHub, y el número, el de su dirección (no el que ponga delante).
      var m = /^\s*PR\b[^#\n]*#\d+\s*:?\s*(https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/pull\/(\d+))(?![\w\/-])/.exec(l);
      if (m) r = { numero: Number(m[2]), url: m[1] };
    });
    return r;
  }

  /** T0448 · Lo comercial de hoy: los negocios que llevas con el próximo paso para hoy o vencido (en un descartado, la fecha para
   *  volver a intentarlo), lo más vencido arriba. Como paraHoy() de comercial.js, que puede no estar cargada todavía. */
  function comercialHoy(negocios, yo, hoy) {
    return (negocios || []).filter(function (n) {
      var d = dia(n.FECHA_PROXIMO);
      return String(n.RESPONSABLE || '') === String(yo || '') && String(n.PROXIMO_PASO || '').trim() && d && d <= hoy;
    }).sort(function (a, b) { return dia(a.FECHA_PROXIMO).localeCompare(dia(b.FECHA_PROXIMO)) || String(a.NOMBRE).localeCompare(String(b.NOMBRE), 'es'); });
  }

  /**
   * T0438, T1162 · Lo que dice una tarjeta de cómo va en GitHub, en una frase: { tono: 'mal'|'va'|'bien', texto, detalle } o null.
   * a: lo de la función del servidor acciones para esa tarea, con lo último que ha avisado GitHub (conAviso). Lo que falla, antes
   * que lo que está en marcha; el agente, antes que las pruebas. revisar: espera la revisión; solo entonces dice que se puede
   * fusionar (en las demás, en verde, nada).
   */
  function etiquetaGithub(a, ahora, revisar) {
    if (!a) return null;
    var min = function (x) { var d = Date.parse(x && x.desde); return isNaN(d) ? '' : Math.max(0, Math.round((ahora - d) / 6e4)) + ' min'; };
    var paso = function (x) { return x && x.paso ? String(x.paso).split(' · ').pop() : ''; };
    var au = a.autonomo, p = a.pruebas, pr = a.pr, dv = a.dev && a.dev.carga;
    if (au && au.estado === 'mal') return { tono: 'mal', texto: 'Autónomo falló', detalle: paso(au) };
    if (p && p.estado === 'mal') return { tono: 'mal', texto: 'Fallan las pruebas', detalle: paso(p) };
    if (pr && pr.estado === 'abierta' && pr.conflictos) return { tono: 'mal', texto: 'Choca con main', detalle: '' };
    if (dv && dv.estado === 'mal') return { tono: 'mal', texto: 'La subida a DEV falló', detalle: '' };
    if (au && au.estado === 'en marcha') return { tono: 'va', texto: 'Autónomo trabajando', detalle: min(au) };
    if (p && p.estado === 'en marcha') return { tono: 'va', texto: 'Pruebas en marcha', detalle: min(p) };
    if (revisar && pr && pr.estado === 'abierta' && !pr.borrador && p && p.estado === 'bien') {
      return pr.conflictos === false ? { tono: 'bien', texto: 'Se puede fusionar', detalle: '' } : { tono: 'va', texto: 'Mirando si choca con main', detalle: '' };
    }
    return null;
  }
  /** T1162 · Lo de acciones (a, leído en «mirado») con lo que ha avisado GitHub (g, de github_estado): de la PR y las pruebas,
   *  lo leído más tarde. claude: su sesión ya lo tiene. Igual que en tablero.js. */
  function conAviso(a, mirado, g) {
    if (!g) return a || null;
    var nuevo = g.mirado && !(a && Date.parse(mirado) > Date.parse(g.mirado));
    return Object.assign({}, a, nuevo ? { rama: g.rama, pr: g.pr, pruebas: g.pruebas } : {}, { claude: !!g.claude });
  }
  /** T1162 · ¿Una Para revisar que no se puede fusionar y que ya está arreglando su sesión? Lo que se dice de ella, o ''. Mientras,
   *  no te espera: sale en «Lo arregla Claude» y vuelve sola. */
  function loArregla(t, a) {
    if (!t || t.ESTADO !== 'Para revisar' || !a || !a.claude) return '';
    var p = a.pruebas, pr = a.pr, paso = p && p.paso ? String(p.paso).split(' · ').pop() : '';
    if (!pr || pr.estado !== 'abierta') return '';
    if (pr.conflictos) return 'Choca con lo último que ha entrado en main. Claude lo está uniendo.';
    if (p && p.estado === 'mal') return 'Fallan las pruebas' + (paso ? ', en «' + paso + '»' : '') + '. Claude lo está arreglando.';
    if (p && p.estado === 'en marcha') return 'Claude lo ha arreglado: pasando las pruebas otra vez.';
    return '';
  }
  /** T1162 · Lo que dice el botón de aprobar cuando aún no se puede fusionar, o ''. */
  function aunNo(a) {
    var pr = a && a.pr, p = a && a.pruebas;
    if (!pr || pr.estado !== 'abierta') return '';
    if (pr.conflictos || (p && p.estado === 'mal')) return 'Aún no se puede fusionar';
    return p && p.estado === 'en marcha' ? 'Esperando a las pruebas' : '';
  }
  /** T0438 · Las tarjetas por las que Para mí pregunta a GitHub: las de sesión, autónomas o con PR, en marcha o por revisar. */
  var GH_ESTADOS = ['En curso', 'Necesita tu respuesta', 'Bloqueada', 'Para revisar'];
  function conGithub(t) {
    return !!t && GH_ESTADOS.indexOf(t.ESTADO) >= 0 && (t.HERRAMIENTA === 'Claude Code' || !!t.AUTONOMA || !!prDe(t.DOCUMENTOS_RELEVANTES));
  }

  /**
   * T1076 · Lo que sale de un plan (el de la función tanda) con unos clientes puestos: { on: { telas: true } }.
   * → { tareas: [las que salen], quitadas: [las que se quedan por un cliente quitado], min }
   */
  function tandaCuenta(plan, on) {
    var hay = plan.clientes.some(function (c) { return on[c.id]; });
    var sale = function (t) { return hay && t.necesita.every(function (c) { return on[c]; }); };
    return { tareas: plan.tareas.filter(sale), quitadas: plan.tareas.filter(function (t) { return !sale(t); }),
      min: plan.clientes.reduce(function (n, c) { return n + (on[c.id] ? c.min : 0); }, 0) };
  }
  /** T1076 · Por qué paso va una tanda: { n, de, quedan (minutos), pct }. */
  function tandaVa(u) {
    var i = u.pasos.findIndex(function (p) { return p.estado !== 'hecho'; });
    if (i < 0) i = u.pasos.length - 1;
    return { n: i + 1, de: u.pasos.length, pct: Math.round(i / u.pasos.length * 100), quedan: u.pasos.slice(i).reduce(function (n, p) { return n + p.min; }, 0) };
  }

  var CALC = { porCerrar: porCerrar, listas: listas, resumenDe: resumenDe, porCliente: porCliente, tandaCuenta: tandaCuenta, tandaVa: tandaVa, comercialHoy: comercialHoy, siguiente: siguiente, porque: porque, zonaComun: zonaComun, LIMITES: LIMITES,
    solicitudes: solicitudes, lanzar: lanzar, esperan: esperan, cuenta: cuenta, vuelveHoy: vuelveHoy, masTarde: masTarde, atajosDia: atajosDia, maquetas: maquetas, aplazadas: aplazadas, tocaba: tocaba, atajosAplazar: atajosAplazar, sesionDe: sesionDe, sesionNueva: sesionNueva, propuestaDe: propuestaDe, cambios: cambios, siguientes: siguientes, avisos: avisos, atrasadas: atrasadas, primero: primero, vencio: vencio, enCurso: enCurso, resumen: resumen, prDe: prDe, pedidoDe: pedidoDe, hace: hace, diasEntre: diasEntre, hoyIso: hoyIso,
    incidencias: incidencias, veces: veces, enlaceDe: enlaceDe, etiquetaGithub: etiquetaGithub, conAviso: conAviso, loArregla: loArregla, aunNo: aunNo, conGithub: conGithub };
  if (typeof window === 'undefined' || !window.UN) { if (typeof module !== 'undefined') module.exports = CALC; return; }

  /* ======================= pantalla ======================= */

  var RAIZ = (function () { var s = document.currentScript && document.currentScript.src; return s ? s.replace(/utilo\/secciones\/[^/]*$/, '') : '../../'; })();
  var VERSION = (function () { var s = document.currentScript && document.currentScript.src; var m = s && /[?&]v=([^&]+)/.exec(s); return m ? m[1] : '1'; })();
  var ICO_MAPA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/><path d="M9 4v14"/><path d="M15 6v14"/></svg>';
  // T0319 · Una autónoma: el mismo robot que en la tarjeta del tablero (tablero.js, ICO_AUTO).
  var ICO_AUTO = '<svg class="tb-auto" viewBox="0 0 24 24" role="img" aria-label="Autónoma"><title>La puede hacer el agente autónomo</title>' +
    '<rect x="5" y="8" width="14" height="11" rx="2"/><path d="M12 4v4M9 13h.01M15 13h.01M9.5 16.5h5M3 12v3M21 12v3"/></svg>';
  var ICO_BIEN ='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.5 2.5L16 9.5"/></svg>';
  // T1040 · Un globo de conversación: abrir la sesión de Claude de la tarea.
  var ICO_SESION = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>';
  var ICO_FUERA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6"/><path d="M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>';
  // T0924 · Los iconos de las Aplazadas que vuelven: un reloj (cuándo), la cola, el calendario y descartar.
  var ICO_RELOJ = '<svg class="u-icono" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
  var ICO_COLA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h10M4 18h7"/><path d="M17 15l3 3-3 3"/></svg>';
  var ICO_SEGUIR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var ICO_CAL = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>';
  var ICO_X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  // T1154 · Los botones de una tarjeta: la ficha, dejarla para mañana y para otro día (ICO_CAL).
  var ICO_FICHA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h8l4 4v14H6z"/><path d="M9 12h6M9 16h6"/></svg>';
  var ICO_MANANA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h13M12 6l6 6-6 6M21 5v14"/></svg>';
  var ICO_SIGUE = '<svg class="pc-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>'; // T1193
  // T1162 · Cómo va en GitHub: el dibujo cambia, no solo el color.
  var ICO_GH = { bien: ICO_BIEN, mal: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/></svg>', va: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>' };
  var MOTIVOS_DESCARTE = ['Ya no hace falta', 'Lo cubre otra tarea', 'El cliente no sigue'];
  var DIAS_SEM = 'dom,lun,mar,mié,jue,vie,sáb'.split(',');
  /** T1154 · «lunes 4 de enero» de aaaa-mm-dd. */
  function diaLargo(s) { var m = /^(\d{4})-(\d\d)-(\d\d)/.exec(String(s || '')); return m ? new Date(+m[1], +m[2] - 1, +m[3]).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '') : ''; }
  /** T0924 · «lun 29/12» de aaaa-mm-dd. */
  function diaCorto(s) { var m = /^(\d{4})-(\d\d)-(\d\d)/.exec(String(s || '')); return m ? DIAS_SEM[new Date(+m[1], +m[2] - 1, +m[3]).getDay()] + ' ' + m[3] + '/' + m[2] : ''; }
  var TI = 'INICIATIVAS';
  var TS = 'BANDEJA'; // T0412: las solicitudes de los clientes
  var TN = 'NEGOCIOS'; // T0448: lo comercial
  var TE = 'ENTREGAS'; // T1193
  /** Días que una tarea puede esperar sin que se marque: el plan avisa si nadie revisa en 3 días. */
  var DIAS_ANTIGUA = 3;

  function texto(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fechaEs(s) { var m = /^(\d{4})-(\d\d)-(\d\d)/.exec(String(s || '')); return m ? m[3] + '/' + m[2] + '/' + m[1] : ''; }
  function leerLocal(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } }
  function guardarLocal(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* el navegador no deja guardar: solo no se recuerda */ } }
  function saludo(d) { var h = d.getHours(); return h >= 6 && h < 14 ? 'Buenos días' : h >= 14 && h < 21 ? 'Buenas tardes' : 'Buenas noches'; }
  function hoyLargo(d) {
    var s = '';
    try { s = d.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }); } catch (e) { s = fechaEs(hoyIso(d)); }
    return s.charAt(0).toUpperCase() + s.slice(1);
  }
  function uno(n, una, varias) { return n + ' ' + (n === 1 ? una : varias); }

  /** La hoja del tablero (kanban.css), una vez por página; mientras llega, la sección no se ve (como Entregas). */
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

  /** T0438 · La etiqueta de GitHub de las tarjetas (suya, para no tocar kanban.css). */
  var CSS_GH = '.u .pm-gh{display:flex;gap:var(--e2);align-items:center;margin-top:var(--e1);font-weight:700;color:var(--gh-c)}' +
    '.u .pm-gh svg{flex:none;width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}' +
    '.u .pm-gh small{font:400 var(--letra)/1.3 var(--fuente-texto);color:var(--color-suave)}' +
    '.u .pm-gh-mal{--gh-c:var(--estado-bl)}.u .pm-gh-va{--gh-c:var(--estado-ec)}.u .pm-gh-bien{--gh-c:var(--color-bien)}' +
    // T1162 · «Lo arregla Claude»: una lista, sin tarjetas; no hay nada que hacer en ella.
    '.u .pm-arr{list-style:none;margin:0;padding:0}.u .pm-arr li{border-top:1px solid var(--color-linea)}' +
    '.u .pm-arr a{display:block;min-height:44px;padding:var(--e2) 0;color:var(--color-texto);text-decoration:none;overflow-wrap:anywhere}.u .pm-arr b,.u .pm-arr span{display:block}.u .pm-arr span{font-size:var(--letra);color:var(--color-suave)}';
  function estilosGh() {
    if (document.getElementById('pm-gh-css')) return;
    var s = document.createElement('style');
    s.id = 'pm-gh-css'; s.textContent = CSS_GH;
    document.head.appendChild(s);
  }

  // T1076 · Un paso de la tanda: hecho, ahora, mal o en espera (el dibujo cambia, no solo el color).
  var ICO_PASO = { hecho: '<path d="M8 12.5l2.5 2.5L16 9.5"/>', ahora: '<path d="M12 7v5l3 2"/>', mal: '<path d="M9 9l6 6M15 9l-6 6"/>', espera: '' };
  var DICE_PASO = { hecho: 'Hecho', ahora: 'Ahora', mal: 'Ha fallado' };
  var CSS_TANDA = '.u .pt{padding:var(--e4);background:var(--color-superficie);border:1px solid var(--color-linea);border-radius:var(--radio)}' +
    '.u .pt p{margin:0}.u .pt-cifra{font:700 var(--tam-display)/1.15 var(--fuente-titulos);color:var(--color-principal-oscuro)}.u .pt-mal{color:var(--estado-bl)}.u .pt-gris{color:var(--color-suave)}' +
    '.u .pt-pasos{list-style:none;margin:var(--e2) 0 0;padding:0}' +
    '.u .pt-pasos li{display:grid;grid-template-columns:22px minmax(0,1fr) auto;gap:var(--e2);padding:var(--e2) 0;color:var(--color-suave)}' +
    '.u .pt-pasos svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}' +
    '.u .pt-pasos .hecho{color:var(--color-texto)}.u .pt-pasos .hecho svg{color:var(--color-bien)}.u .pt-pasos .ahora{color:var(--estado-ec);font-weight:700}.u .pt-pasos .mal{color:var(--estado-bl);font-weight:700}' +
    '.u .pt-barra{height:8px;margin-top:var(--e3);border-radius:4px;background:var(--color-linea);overflow:hidden}.u .pt-barra i{display:block;height:100%;background:var(--estado-ec)}' +
    '.u .pt-bs{display:flex;flex-wrap:wrap;gap:var(--e2);margin-top:var(--e4)}.u .pt-bs .u-btn-accion{flex:1 1 180px}' +
    '.u .pt .pt-toca{margin-top:var(--e3);padding-top:var(--e3);border-top:1px solid var(--color-linea)}.u .pt-antes p{white-space:pre-line;overflow-wrap:anywhere}' +
    '.u .pt-cli{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:0 var(--e3);padding:var(--e2) 0;border-bottom:1px solid var(--color-linea)}' +
    '.u .pt-cli label{display:flex;align-items:center;gap:var(--e2);min-height:44px;font-weight:700;cursor:pointer}.u .pt-cli input{width:22px;height:22px;margin:0;accent-color:var(--color-principal)}' +
    '.u .pt-cli details,.u .pt-mas{grid-column:1/-1}.u .pt-ven summary{min-height:36px;cursor:pointer;color:var(--color-principal-oscuro);font-weight:600}.u .pt-ven ul{margin:0 0 var(--e2);padding-left:var(--e4)}' +
    '.u .pt-ven{max-height:52vh;overflow:auto}.u .pt-nota{margin-top:var(--e3)}' +
    // T1193 · Las filas que se abren: lo que sale de cada cliente, las entregas por cerrar (en amarillo) y Lo siguiente.
    '.u .pc{background:var(--color-superficie);border:1px solid var(--color-linea);border-radius:var(--radio);overflow:hidden}.u .pc-lista{margin:var(--e3) calc(-1*var(--e4)) 0;border-bottom:1px solid var(--color-linea)}' +
    '.u .pc-ico{flex:none;width:16px;height:16px;fill:none;stroke:var(--color-suave);stroke-width:2;stroke-linecap:round;stroke-linejoin:round}' +
    '.u .pc-d{border-top:1px solid var(--color-linea)}.u .pc-d summary{display:flex;align-items:center;gap:var(--e3);min-height:48px;padding:var(--e2) var(--e4);font-weight:700;cursor:pointer;list-style:none}' +
    '.u .pc-d summary::-webkit-details-marker{display:none}.u .pc-d summary>span:first-child{flex:1;min-width:0;overflow-wrap:anywhere}.u .pc-n{font-variant-numeric:tabular-nums}' +
    '.u .pc-d[open]>summary>.pc-ico,.u .pc-f[aria-expanded=true]>.pc-ico{transform:rotate(90deg)}.u .pc-d summary:focus-visible,.u .pc-f:focus-visible{outline:2px solid var(--color-principal);outline-offset:-2px}' +
    '.u .pc-d ul{list-style:none;margin:0;padding:0 0 var(--e2)}.u .pc-d li a{display:block;padding:var(--e2) var(--e4);color:var(--color-texto);text-decoration:none;overflow-wrap:anywhere}.u .pc-d li a:hover{text-decoration:underline}' +
    '.u .pc-d .pc-d summary{padding-left:calc(var(--e4)*1.5);font-weight:400}.u .pt .pc-txt{margin:0;padding:0 var(--e4) var(--e3) calc(var(--e4)*1.5);white-space:pre-line;overflow-wrap:anywhere}' +
    '.u .pc-f{display:flex;align-items:center;gap:var(--e3);width:100%;min-height:56px;padding:var(--e2) var(--e4);border:0;background:none;color:var(--color-texto);font:inherit;text-align:left;text-decoration:none;cursor:pointer}' +
    '.u .pc-f>span{flex:1;min-width:0;overflow-wrap:anywhere}.u .pc-f b{display:block}.u .pc-s{display:block;font-size:var(--letra);color:var(--color-suave)}.u .pc-e+.pc-e,.u .pc li+li{border-top:1px solid var(--color-linea)}.u ol.pc{list-style:none;margin:0;padding:0}' +
    '.u .pc-f .tb-auto{width:18px;height:18px;vertical-align:-3px}.u .pc-cer{background:color-mix(in srgb,var(--color-destacado) 18%,var(--color-superficie));border-color:var(--color-destacado)}.u .pc-cer .pc-e+.pc-e{border-color:color-mix(in srgb,var(--color-destacado) 55%,var(--color-superficie))}.u .pc-cer .pc-s{color:var(--color-texto)}' +
    '.u .pc-cerrar{display:grid;gap:var(--e2);padding:0 var(--e4) var(--e4)}.u .pc-cerrar p{margin:0}.u .pc-cerrar label{font-weight:700}.u .pc-cerrar textarea{width:100%;font-size:var(--letra-m);resize:vertical}.u .pc-cerrar .u-btn{justify-self:start}';
  function estilosTanda() {
    if (document.getElementById('pt-css')) return;
    var s = document.createElement('style'); s.id = 'pt-css'; s.textContent = CSS_TANDA; document.head.appendChild(s);
  }

  window.UN.registrar('PARAMI', {
    abrir: function (el, ctx) {
      estilosGh(); // T0438
      estilosTanda(); // T1076
      estilos(el);
      var yo = ctx.personaId || '', NUEVO = !!ctx.disenoNuevo; // T1102
      // T0415 · Un enlace al mapa de Entregas, si quien ha entrado tiene Entregas en su menú.
      var MAPA = (ctx.secciones || []).some(function (s) { return s && s.id === 'ENTREGAS'; });
      // T0412 · Las solicitudes de los clientes, si quien ha entrado tiene la Bandeja en su menú.
      var BANDEJA = (ctx.secciones || []).some(function (s) { return s && s.id === 'BANDEJA'; });
      // T0448 · Los próximos pasos comerciales de hoy, si tiene Comercial en su menú.
      var COMERCIAL = (ctx.secciones || []).some(function (s) { return s && s.id === 'COMERCIAL'; });
      var LEER = [T, TI, TE].concat(BANDEJA ? [TS] : [], COMERCIAL ? [TN] : []), FRESCO = [T, TE].concat(BANDEJA ? [TS] : [], COMERCIAL ? [TN] : []);
      var CLAVE = 'pm_' + String(ctx.correo || ctx.persona || '').toLowerCase().replace(/\W+/g, '');
      var GENTE = leerLocal(CLAVE + '_gente', {});   // id de persona → nombre (personas_gestion), guardado en el dispositivo
      var leido = false;
      var lanzarId = '';                 // la autónoma recién respondida, para lanzar «Autónomo»
      var borrador = {}, enviando = {};   // lo escrito en cada respuesta (por tarea) y las que se están mandando
      var pedida = new URLSearchParams(location.search).get('t') || '';   // T1040: la tarjeta que abre un aviso
      var aprob = {};                     // T1040: Aprobar desde la tarjeta, en dos toques: { paso: 'mirando' | 'confirmar' | 'aprobando', pr }
      var aplazar = {};                   // T0924: en qué tarjeta de una Aplazada se está eligiendo { id: 'fecha' | 'descartar' }
      var TANDA = null, tandaPuede = false, tandaOcupado = '', tandaReloj = null, tandaVista = leerLocal(CLAVE + '_tanda', {}); // T1076: la última y lo que ya ha cerrado { id, claude }
      var ABIERTO = {}, resumen1 = {}, cerrandoE = ''; // T1193: lo desplegado { clave: true|false }, lo escrito al cerrar cada entrega y la que se está cerrando
      var TARDE_VER = false;              // T1154: «Más tarde», plegado al abrir
      var INC = null, cerrando = {};      // T0433: las incidencias (null: no las ve o aún no han llegado) y las que se están cerrando
      el.innerHTML = '<section class="pm"><div id="pm-cont"></div></section>';
      var cont = el.querySelector('#pm-cont');

      function nombre(id) { return id ? GENTE[id] || '' : ''; }
      function deQuien(t) { return t.EMPLEADO ? String(t.EMPLEADO).charAt(0).toUpperCase() + String(t.EMPLEADO).slice(1).replace(/_/g, ' ') : nombre(t.ASIGNADO); }
      function ficha(t) { return '?s=tablero&amp;t=' + encodeURIComponent(t.ID); }

      /** Una tarea: su enlace a la ficha (cabecera, título y lo de dentro) y, debajo y fuera del enlace, lo de después. */
      function tarjeta(t, clase, dentro, despues, varias) {
        var ini = varias ? ctx.tablas.fila(TI, t.INICIATIVA) : null;
        // T1040 · El globo de arriba a la derecha abre su sesión en la app de Claude, en toda tarea que la tenga.
        var ses = sesionDe(t);
        // T1102: lo que te espera y además va tarde, lo dice en rojo.
        var tarde = NUEVO && clase === 's-pr' && t.ESTADO !== 'Aplazada' ? vencio(t.DEADLINE, hoyIso()) : '';
        if (tarde) dentro += '<span class="pm-meta"><span class="pm-dl vencida">' + tarde + '</span></span>';
        return '<li class="pm-c ' + clase + (ses ? ' con-ses' : '') + '" data-tarjeta="' + texto(t.ID) + '"' + (/data-desliza-boton/.test(despues || '') ? ' data-desliza="Mañana"' : '') + '>' +
          (ses ? '<a class="pm-ses" ' + irSesion(ses) + ' title="Abrir su sesión en Claude" aria-label="Abrir la sesión de ' + texto(t.ID) + ' en Claude">' + ICO_SESION + '</a>' : '') +
          '<a class="pm-t" href="' + ficha(t) + '" data-sx="TABLERO" data-encima>' +
          '<span class="pm-top"><span class="pm-id">' + texto(t.ID) + '</span>' +
            (t.ENTREGA_CORTA ? '<span class="pm-ent">' + texto(t.ENTREGA_CORTA) + '</span>' : '') +
            (varias ? '<span class="pm-ini">' + texto((ini && ini.NOMBRE) || t.INICIATIVA) + '</span>' : '') + '</span>' +
          '<span class="pm-tit">' + texto(t.TITULO) + '</span>' + dentro + chipGithub(t) + '</a>' + (despues || '') + '</li>';
      }

      /** T1154 · La fila de botones de lo que te espera: lo de fuera (la PR, la maqueta), la ficha, «Mañana» y «Otro día». */
      function acciones(t, fuera) {
        var id = texto(t.ID), no = enviando[t.ID] ? ' disabled' : '';
        return '<div class="u-accs">' + (fuera ? '<a class="u-acc" href="' + texto(fuera.url) + '" target="_blank" rel="noopener" aria-label="' + texto(fuera.que) + '">' + ICO_FUERA + texto(fuera.txt) + '</a>' : '') +
          '<a class="u-acc" href="' + ficha(t) + '" data-sx="TABLERO" data-encima aria-label="Abrir la ficha de ' + id + '">' + ICO_FICHA + 'Ficha</a>' +
          '<button type="button" class="u-acc" data-desliza-boton data-manana="' + id + '"' + no + ' aria-label="Dejar ' + id + ' para mañana">' + ICO_MANANA + 'Mañana</button>' +
          '<button type="button" class="u-acc" data-otro-dia="' + id + '"' + no + ' aria-label="Dejar ' + id + ' para otro día">' + ICO_CAL + 'Otro día</button></div>';
      }
      /** T0924, T1229 · Los tres botones de una tarea que hay que decidir (una Aplazada que vuelve, una atrasada) y la caja que abren.
       *  o: pregunta; primero, el primer botón ('cola', 'seguir' o su HTML); fecha, la pregunta del día; dias, los atajos; guardar. */
      function mandos(t, o) {
        var id = String(t.ID), modo = aplazar[id] || '', ocupado = !!enviando[id], manana = atajosDia(hoyIso())[0].el;
        var boton = function (que, ico, txt) {
          return '<button type="button" class="u-btn pm-apl-b" data-apl="' + que + '" data-id="' + texto(id) + '" aria-pressed="' + (modo === que ? 'true' : 'false') + '"' +
            (ocupado ? ' disabled' : '') + '>' + ico + '<span>' + texto(txt) + '</span></button>';
        };
        var despues = '<div class="pm-apl">' +
          '<p class="pm-apl-pre">' + texto(o.pregunta) + '</p>' +
          '<div class="pm-apl-bs">' + (o.primero === 'cola' ? boton('cola', ICO_COLA, ocupado && !modo ? 'Moviendo…' : 'A la cola') : o.primero === 'seguir' ? boton('seguir', ICO_SEGUIR, 'Seguir') : o.primero || '') + boton('fecha', ICO_CAL, 'Otra fecha') + boton('descartar', ICO_X, 'Descartar') + '</div>';
        if (modo === 'fecha') {
          despues += '<div class="pm-apl-caja"><p class="pm-apl-lab">' + texto(o.fecha) + '</p><div class="pm-apl-dias">' + o.dias.map(function (a) {
            return '<button type="button" class="pm-apl-dia" data-apl-el="' + a.el + '" data-id="' + texto(id) + '"' + (ocupado ? ' disabled' : '') + '>' + texto(a.txt) + '<small>' + texto(diaCorto(a.el)) + '</small></button>';
          }).join('') + '<button type="button" class="pm-apl-dia" data-apl-otro="' + texto(id) + '" aria-pressed="' + (aplazar[id + '_otro'] ? 'true' : 'false') + '"' + (ocupado ? ' disabled' : '') + '>Otro día<small>en el calendario</small></button></div>' +
            (aplazar[id + '_otro'] ? '<form class="pm-apl-otro" data-apl-form="fecha" data-id="' + texto(id) + '"><label class="u-oculto" for="pm-f-' + texto(id) + '">Nueva fecha para volver a mirar ' + texto(id) + '</label>' +
              '<input id="pm-f-' + texto(id) + '" type="date" min="' + manana + '" value="' + texto(borrador['f' + id] || '') + '"' + (ocupado ? ' disabled' : '') + '>' +
              '<button class="u-btn" type="submit"' + (ocupado ? ' disabled' : '') + '>' + (ocupado ? 'Guardando…' : o.guardar) + '</button></form>' : '') + '</div>';
        }
        if (modo === 'seguir') {
          despues += '<form class="pm-apl-caja" data-apl-form="seguir" data-id="' + texto(id) + '"><label class="pm-apl-lab" for="pm-r-' + texto(id) + '">¿Qué ha cambiado?</label>' +
            '<textarea id="pm-r-' + texto(id) + '" rows="2" placeholder="Lo que te han dicho o lo que ha llegado"' + (ocupado ? ' disabled' : '') + '>' + texto(borrador[id] || '') + '</textarea>' +
            '<div class="pm-apl-fin"><button type="button" class="u-btn u-btn-texto" data-apl="seguir" data-id="' + texto(id) + '">Cancelar</button>' +
            '<button class="u-btn" type="submit"' + (ocupado ? ' disabled' : '') + '>' + (ocupado ? 'Moviendo…' : 'A la cola') + '</button></div></form>';
        }
        if (modo === 'descartar') {
          despues += '<form class="pm-apl-caja" data-apl-form="descartar" data-id="' + texto(id) + '"><label class="pm-apl-lab" for="pm-r-' + texto(id) + '">¿Por qué ya no se hace?</label>' +
            '<div class="pm-apl-motivos">' + MOTIVOS_DESCARTE.map(function (m) { return '<button type="button" class="pm-chip" data-apl-motivo="' + texto(m) + '" data-id="' + texto(id) + '"' + (ocupado ? ' disabled' : '') + '>' + texto(m) + '</button>'; }).join('') + '</div>' +
            '<textarea id="pm-r-' + texto(id) + '" rows="2" placeholder="O escríbelo con tus palabras"' + (ocupado ? ' disabled' : '') + '>' + texto(borrador[id] || '') + '</textarea>' +
            '<div class="pm-apl-fin"><button type="button" class="u-btn u-btn-texto" data-apl="descartar" data-id="' + texto(id) + '">Cancelar</button>' +
            '<button class="u-btn pm-apl-desc" type="submit"' + (ocupado ? ' disabled' : '') + '>' + (ocupado ? 'Descartando…' : 'Descartar ' + texto(id)) + '</button></div></form>';
        }
        return despues + '</div>';
      }
      /** T1229 · Una atrasada, con su pregunta según cómo está: nunca sale sin algo que hacer con ella. */
      function mandosTarde(t, hoy) {
        var ses = sesionDe(t), bl = t.ESTADO === 'Bloqueada', cola = t.ESTADO === 'En cola', nueva = cola && !esMovil() ? sesionNueva(t) : '';
        var ir = function (url, txt, ico) { return '<a class="u-btn pm-apl-b" ' + irSesion(url) + '>' + (ico || ICO_SESION) + '<span>' + txt + '</span></a>'; };
        var abrirFicha = '<a class="u-btn pm-apl-b" href="' + ficha(t) + '" data-sx="TABLERO" data-encima>' + ICO_FICHA + '<span>Su ficha</span></a>';
        return mandos(t, { pregunta: bl ? '¿Ya se puede seguir?' : cola ? '¿La empezamos?' : t.ESTADO === 'Esperando' ? 'Espera a otra tarea. ¿Qué hacemos con ella?' : '¿Cómo seguimos?',
          primero: bl ? 'seguir' : nueva ? ir(nueva, 'Empezar', ICO_SEGUIR) : ses ? ir(ses, 'Su sesión') : abrirFicha,
          fecha: bl ? '¿Cuándo vuelves a preguntar?' : '¿Para cuándo la dejamos?', dias: atajosDia(hoy), guardar: 'Cambiar' });
      }

      /** T0933 · «La dejaste para hoy», con su nota. */
      function notaDeHoy(t) { return '<span class="pm-q">' + texto(t.REVISAR_LUEGO_POR ? 'La dejaste para hoy: «' + t.REVISAR_LUEGO_POR + '».' : 'La dejaste para hoy.') + '</span>'; }

      /** T1040 · La caja y el botón de una tarjeta: vacía, el botón aprueba (vacio); con texto, manda los cambios (lleno). */
      function decidir(t, que, ayuda, vacio, lleno) {
        var id = String(t.ID), b = borrador[id] || '', a = aprob[id] || {}, ocupado = enviando[id] || a.paso === 'mirando' || a.paso === 'aprobando';
        var no = que === 'revisar' && !a.paso ? aunNo(GH[id]) : '';   // T1162: el botón espera; pedir cambios se puede siempre
        if (no) vacio = no;
        return '<form class="pm-resp pm-dec" data-dec="' + que + '" data-id="' + texto(id) + '"><label class="u-oculto" for="pm-r-' + texto(id) + '">' + texto(ayuda) + '</label>' +
          '<textarea id="pm-r-' + texto(id) + '" rows="1" placeholder="' + texto(ayuda) + '"' + (ocupado ? ' disabled' : '') + '>' + texto(b) + '</textarea>' +
          '<button class="u-btn' + (b.trim() ? ' pm-lleno' : a.paso === 'confirmar' ? ' pm-confirmar' : '') + '" type="submit" data-vacio="' + texto(vacio) + '" data-lleno="' + texto(lleno) + '"' + (no ? ' data-no' : '') + (ocupado || (no && !b.trim()) ? ' disabled' : '') + '>' +
          texto(enviando[id] ? 'Enviando…' : b.trim() ? lleno : vacio) + '</button></form>';
      }
      function aprobarTxt(t) {
        var a = aprob[String(t.ID)] || {};
        if (a.paso === 'mirando') return 'Mirando la PR…';
        if (a.paso === 'aprobando') return 'Aprobando…';
        if (a.paso === 'confirmar') return a.vistas && a.vistas.length > 1 ? '¿Fusionar sus ' + a.vistas.length + ' PR? Sí' : a.pr ? '¿Fusionar la PR ' + a.pr + '? Sí' : '¿Aprobarla? Sí';
        return prDe(t.DOCUMENTOS_RELEVANTES) ? 'Aprobar y fusionar' : 'Aprobar';
      }

      /**
       * T0438, T1162 · GitHub en las tarjetas: una frase (etiquetaGithub). GitHub avisa y la base lo apunta: github_estado() lo
       * da al momento (en directo, gestion.github). Además se pregunta a la función del servidor acciones, por si un aviso se
       * pierde, por las tarjetas que se ven (conGithub; como mucho 20), al pintar si han cambiado o han pasado 5 minutos, y cada
       * minuto mientras algo está en marcha. Gana lo leído más tarde (conAviso). Si no se puede mirar, sin frase.
       */
      var GH = {}, ghLeido = {}, ghMirado = '', ghAviso = {}, ghVistas = [], ghClave = '', ghCuando = 0, ghMirando = false, ghReloj = null;
      function chipGithub(t) {
        var e = etiquetaGithub(GH[t.ID], Date.now(), t.ESTADO === 'Para revisar');
        return e ? '<span class="pm-gh pm-gh-' + e.tono + '">' + ICO_GH[e.tono] + '<span>' + texto(e.texto) + (e.detalle ? ' <small>' + texto(e.detalle) + '</small>' : '') + '</span></span>' : '';
      }
      /** Junta lo leído y lo avisado; si cambia algo, se vuelve a pintar. */
      function juntarGithub() {
        var antes = JSON.stringify(GH), nuevo = {};
        ghVistas.forEach(function (id) { var a = conAviso(ghLeido[id], ghMirado, ghAviso[id]); if (a) nuevo[id] = a; });
        GH = nuevo;
        if (JSON.stringify(GH) !== antes && ctx.abierta()) pintar();
      }
      /** Lo que ha avisado GitHub de las tarjetas que se ven (sin esa función, una base antigua: como antes). */
      function avisoGithub() {
        if (!ghVistas.length) return;
        ctx.llamar('github_estado', [{ tareas: ghVistas }]).then(function (r) {
          ghAviso = {};
          (Array.isArray(r) ? r : []).forEach(function (g) { if (g && g.tarea) ghAviso[g.tarea] = g; });
          juntarGithub();
        }, function () { /* se queda lo leído de GitHub */ });
      }
      function mirarGithub(ids) {
        var clave = ids.join(','), enMarcha = ids.some(function (id) { var e = etiquetaGithub(GH[id], Date.now()); return e && e.tono === 'va'; });
        if (!ids.length || ghMirando || (clave === ghClave && Date.now() - ghCuando < (enMarcha ? 60000 : 300000))) return;
        ghMirando = true; ghClave = clave; ghCuando = Date.now(); ghVistas = ids;
        avisoGithub();
        ctx.llamar('acciones', [{ tareas: ids }]).then(function (r) {
          ghLeido = {}; ghMirado = (r && r.mirado) || '';
          ((r && r.tareas) || []).forEach(function (a) { if (a && a.tarea) ghLeido[a.tarea] = a; });
          juntarGithub();
        }, function () { /* sin la función (una base antigua), sin llave o sin red: sin etiquetas */ }).then(function () {
          ghMirando = false;
          clearTimeout(ghReloj);
          var va = ids.some(function (id) { var e = etiquetaGithub(GH[id], Date.now()); return e && e.tono === 'va'; });
          if (va) ghReloj = setTimeout(function () { if (ctx.abierta()) pintar(); }, 61000);
        });
      }

      function bloque(id, titulo, n, cuerpo, extra) {
        return '<section class="pm-b' + (extra || '') + '" id="' + id + '"><h2 class="pm-h">' + texto(titulo) + (n ? ' <span class="pm-n">' + n + '</span>' : '') + '</h2>' + cuerpo + '</section>';
      }

      function cifra(ir, n, que, nota, clase) {
        return '<button type="button" class="pm-cifra' + (clase || '') + '" data-ir="' + ir + '"><b>' + n + '</b><span>' + texto(que) + '</span>' +
          (nota ? '<small>' + nota + '</small>' : '<small>&nbsp;</small>') + '</button>';
      }

      function esEstrecha() { return !!window.matchMedia && window.matchMedia('(max-width: 899px)').matches; }

      /* ---------- T1193 · desplegables, entregas listas para cerrar y «Lo siguiente» ---------- */

      /** Un desplegable que sigue como se dejó al repintar. abre: si sale abierto la primera vez. */
      function plegable(clave, txt, n, dentro, abre) {
        var ab = ABIERTO[clave] === undefined ? abre : ABIERTO[clave];
        return '<details class="pc-d" data-pliega="' + texto(clave) + '"' + (ab ? ' open' : '') + '><summary><span>' + texto(txt) + '</span>' + (n == null ? '' : '<span class="pc-n">' + n + '</span>') + ICO_SIGUE + '</summary>' + dentro + '</details>';
      }
      /** Unas tareas ({ ID, TITULO, INICIATIVA }) por cliente, cada uno su desplegable. */
      function porClienteHtml(ts, clave, abre) {
        return porCliente(ts).map(function (g) {
          var ini = ctx.tablas.fila(TI, g.ini);
          return plegable(clave + g.ini, (ini && ini.NOMBRE) || g.ini || 'Sin iniciativa', g.ts.length, '<ul>' + g.ts.map(function (t) {
            return '<li><a href="' + ficha(t) + '" data-sx="TABLERO" data-encima>' + texto(t.TITULO) + '</a></li>'; }).join('') + '</ul>', abre);
        }).join('');
      }
      /** Quien lleva una iniciativa (responsable o admin) cierra sus entregas: como en Entregas; la base lo vuelve a mirar. */
      function llevaIni(ini) {
        return !!ctx.admin || (ctx.roles || []).some(function (r) { return (r.rol === 'admin' || r.rol === 'responsable') && (r.ambito === 'todo' || (r.ambito === 'iniciativa' && r.ambito_id === ini)); });
      }
      function htmlListas(fs) {
        var l = listas(ctx.tablas.filas(TE), fs, llevaIni);
        if (!l.length) return '';
        return bloque('pm-listas', uno(l.length, 'entrega lista para cerrar', 'entregas listas para cerrar'), 0, '<div class="pc pc-cer">' + l.map(function (x) {
          var id = String(x.e.ID), ab = !!ABIERTO['e:' + id], va = cerrandoE === id;
          return '<div class="pc-e"><button type="button" class="pc-f" data-lista="' + texto(id) + '" aria-expanded="' + ab + '"><span><b>' + texto(x.e.NOMBRE) + '</b><span class="pc-s">' +
            uno(x.n, 'tarea hecha', 'tareas hechas') + (x.ultima ? (x.n === 1 ? ', el ' : ', la última el ') + fechaCorta(x.ultima) : '') + '</span></span>' + ICO_SIGUE + '</button>' +
            (ab ? '<form class="pc-cerrar" data-cerrar-e="' + texto(id) + '">' + (x.e.CRITERIO ? '<p class="pc-s">Terminada cuando: ' + texto(x.e.CRITERIO) + '</p>' : '') +
              '<label for="pc-r-' + texto(id) + '">Cómo ha ido</label><textarea id="pc-r-' + texto(id) + '" rows="3"' + (va ? ' disabled' : '') + '>' +
              texto(resumen1[id] === undefined ? resumenDe(x.n, x.ultima) : resumen1[id]) + '</textarea>' +
              '<button type="submit" class="u-btn u-btn-accion"' + (cerrandoE ? ' disabled' : '') + '>' + (va ? 'Cerrando…' : 'Cerrar la entrega') + '</button></form>' : '') + '</div>';
        }).join('') + '</div>');
      }
      function cerrarEntrega(id, caja) {
        var txt = String((caja || {}).value || '').trim(), e = ctx.tablas.fila(TE, id);
        if (!e || cerrandoE) return;
        if (!txt) { ctx.aviso('Escribe cómo ha ido, en una línea.'); caja.focus(); return; }
        resumen1[id] = txt; cerrandoE = id; pintar();
        ctx.llamar('mover_entrega', [{ entrega: id, estado: 'Entregada', resumen: txt }]).then(function () {
          delete resumen1[id]; delete ABIERTO['e:' + id];
          if (ctx.abierta()) ctx.aviso('«' + e.NOMBRE + '», cerrada.');
          return ctx.tablas.refrescar([TE], true).catch(function () { /* ya se pondrá al día en la siguiente */ });
        }, function (x) { if (ctx.abierta()) ctx.aviso('No se ha cerrado: ' + sinPrefijo(x)); })
          .then(function () { cerrandoE = ''; if (ctx.abierta()) pintar(); });
      }

      function pintar() {
        var fs = ctx.tablas.filas(T), d = new Date(), hoy = hoyIso(d), ahora = d.getTime();
        if (!fs.length && !leido) { cont.innerHTML = '<p class="pm-vacio">Cargando lo tuyo…</p>'; return; }
        if (!yo) { cont.innerHTML = '<p class="pm-vacio">No sabemos quién eres en la base todavía. Vuelve a entrar.</p>'; return; }
        var sols = BANDEJA ? ctx.tablas.filas(TS) : [], ss = solicitudes(sols);
        var es = esperan(fs, yo, hoy), cp = cambios(fs, yo), ap = aplazadas(fs, yo, hoy), av = avisos(fs, yo, hoy), ec = enCurso(fs, yo, hoy), r = resumen(fs, yo, hoy, sols);
        // T1162 · Las que no se pueden fusionar y ya tiene su sesión no te esperan: van a «Lo arregla Claude» y vuelven solas.
        var ar = es.filter(function (t) { return loArregla(t, GH[t.ID]); });
        if (ar.length) { es = es.filter(function (t) { return ar.indexOf(t) < 0; }); r.esperan -= ar.length; r.revisiones -= ar.length; }
        var varias = fs.reduce(function (o, t) { o[t.INICIATIVA] = 1; return o; }, {});
        varias = Object.keys(varias).length > 1;

        var h = NUEVO ? '' : '<header class="pm-cab"><div><p class="pm-hola">' + texto(saludo(d) + ', ' + String(ctx.persona || '').split(' ')[0]) + '</p>' +
          '<p class="pm-fecha">' + texto(hoyLargo(d)) + '</p></div>' +
          '<span class="pm-acc">' + (MAPA ? '<a class="sec pm-mapa" href="?s=entregas&amp;v=mapa" data-sx="ENTREGAS">' + ICO_MAPA + 'Ver el mapa</a>' : '') +
          '</span></header>'; // T0422: sin ↻ (va en directo), como Tareas y Entregas
        if (!NUEVO) h += '<div class="pm-res">' +
          cifra('pm-espera', r.esperan, r.esperan === 1 ? 'te espera' : 'te esperan',
            [r.respuestas ? uno(r.respuestas, 'respuesta', 'respuestas') : '', r.revisiones ? uno(r.revisiones, 'revisión', 'revisiones') : '',
              r.cambios ? uno(r.cambios, 'con cambios pedidos', 'con cambios pedidos') : '',
              r.aplazadas ? uno(r.aplazadas, 'aplazada', 'aplazadas') : '',
              r.solicitudes ? uno(r.solicitudes, 'solicitud', 'solicitudes') : ''].filter(String).join(' · '), r.esperan ? ' pm-cifra-pr' : '') +
          cifra(r.vencidas ? 'pm-avisos' : 'pm-sig', r.enCurso, 'en curso', r.vencidas ? '<span class="pm-mal">' + uno(r.vencidas, 'vencida', 'vencidas') + '</span>' : '', r.vencidas ? ' pm-cifra-bl' : '') +
          cifra('pm-sig', r.enCola, 'en tu cola', r.autonomas ? uno(r.autonomas, 'autónoma', 'autónomas') : '') + '</div>';
        if (lanzarId) h += '<div class="pm-lanzar" role="status"><p><b>' + texto(lanzarId) + '</b> vuelve a la cola y es autónoma. Para que el agente la haga ya, ' +
          'pulsa «Que lo haga Claude» en su ficha; si no, espera a que alguien la empiece.</p>' +
          '<div class="pm-lanzar-b"><a class="u-btn" href="?s=tablero&amp;t=' + encodeURIComponent(lanzarId) + '" data-sx="TABLERO" data-encima>Abrir la ficha</a>' +
          '<button type="button" class="u-btn u-btn-texto" data-lanzar-no>Ahora no</button></div></div>';

        // T0412 · Las solicitudes de los clientes, delante: lo que pide un cliente lleva su tiempo esperando.
        var lSols = ss.map(function (s) {
          var ini = ctx.tablas.fila(TI, s.INICIATIVA), cuanto = hace(s.FECHA, ahora);
          var vieja = diasEntre(hoyIso(new Date(Date.parse(s.FECHA) || ahora)), hoy) >= DIAS_ANTIGUA;
          var txt = String(s.TEXTO || '').replace(/\s+/g, ' ').trim();
          return '<li class="pm-c ' + (s.URGENTE ? 's-bl' : 's-pr') + '"><a class="pm-t" href="?s=bandeja&amp;sol=' + encodeURIComponent(s.ID) + '" data-sx="BANDEJA">' +
            '<span class="pm-top"><span class="pm-id">' + texto(s.ID) + '</span><span class="pm-ini">' + texto((ini && ini.NOMBRE) || s.INICIATIVA) + '</span>' +
              (s.URGENTE ? '<span class="u-chip">Urgente</span>' : '') + '</span>' +
            '<span class="pm-tit">' + texto(txt.length > 140 ? txt.slice(0, 139).replace(/\s+\S*$/, '') + '…' : txt) + '</span>' +
            '<span class="pm-meta"><span class="n-estado n-e-pr">' + (s.ESTADO === 'Nueva' ? 'Atender' : s.ESTADO === 'Retirada' ? 'La ha retirado' : 'Ha escrito') + '</span><span>' + texto(String(s.TIPO || '').toLowerCase() + ' · lo pide ' + s.PERSONA) + '</span>' +
              (cuanto ? '<span class="pm-hace' + (vieja ? ' vieja' : '') + '">' + texto(cuanto) + '</span>' : '') + '</span></a></li>';
        });
        // T0449 · Las suyas con cambios pedidos sin coger: lo pedido (lo último de la DESCRIPCION) y cómo sigue.
        var lCambios = cp.map(function (t) {
          var cuanto = hace(t.CAMBIOS_PEDIDOS, ahora), pedido = pedidoDe(t.DESCRIPCION);
          var dentro = '<span class="pm-meta"><span class="n-estado n-e-pr">Cambios pedidos</span>' + (t.AUTONOMA ? ICO_AUTO : '') +
            (cuanto ? '<span class="pm-hace">' + texto(cuanto) + '</span>' : '') + '</span>' +
            (pedido ? '<span class="pm-q">' + texto(pedido.length > 160 ? pedido.slice(0, 159).replace(/\s+\S*$/, '') + '…' : pedido) + '</span>' : '');
          var despues = '<div class="pm-acc">' + (t.AUTONOMA
            ? '<a class="u-btn" href="' + ficha(t) + '" data-sx="TABLERO" data-encima>Que lo rehaga Claude</a>'
            : '<a class="u-btn" href="' + ficha(t) + '" data-sx="TABLERO" data-encima>Abrir la ficha</a><span class="pm-orden">En una sesión: /empezar ' + texto(t.ID) + '</span>') + '</div>';
          return tarjeta(t, 's-pr', dentro, despues, varias);
        });
        // T0924 · Las Aplazadas que ya toca volver a mirar, en su propio apartado de Te espera: cuándo tocaba, por qué se
        // aplazó y tres botones iguales (a la cola, otra fecha, descartar). Otra fecha: los días en casillas, un toque; descartar:
        // el porqué, con motivos de un toque.
        var lAplazadas = ap.map(function (t) {
          var id = String(t.ID), modo = aplazar[id] || '', ocupado = !!enviando[id], cuando = tocaba(t, hoy), hoyToca = cuando === 'Vuelve hoy';
          var desde = hace(t.ESTADO_DESDE, ahora);
          var dentro = '<span class="pm-apl-cuando' + (hoyToca ? '' : ' tarde') + '">' + ICO_RELOJ + '<b>' + texto(cuando) + '</b>' +
              (desde ? '<span>· aplazada ' + texto(desde.replace(/^desde /, 'hace ').replace(/^hace ayer$/, 'ayer')) + '</span>' : '') + '</span>' +
            (t.MOTIVO ? '<span class="pm-apl-por">' + texto(String(t.MOTIVO).length > 160 ? String(t.MOTIVO).slice(0, 159).replace(/\s+\S*$/, '') + '…' : t.MOTIVO) + '</span>' : '');
          return tarjeta(t, 's-pr', dentro, mandos(t, { pregunta: '¿Qué hacemos con ella?', primero: 'cola', fecha: '¿Cuándo la vuelves a mirar?', dias: atajosAplazar(hoy), guardar: 'Aplazar' }), varias);
        });
        var nEs = es.length + ss.length + cp.length + ap.length;
        var lEsperan = es.map(function (t) {
          var resp = t.ESTADO === 'Necesita tu respuesta', cuanto = hace(t.ESTADO_DESDE, ahora);
          var quien = t.EMPLEADO || t.ASIGNADO !== yo ? deQuien(t) : '';   // si la lleva quien mira, no se dice
          var vieja = diasEntre(hoyIso(new Date(Date.parse(t.ESTADO_DESDE) || ahora)), hoy) >= DIAS_ANTIGUA;
          var pr = resp ? null : prDe(t.DOCUMENTOS_RELEVANTES);
          var vuelve = vuelveHoy(t, hoy);   // T0933: la dejó para hoy; vuelve con su porqué
          var dentro = '<span class="pm-meta"><span class="n-estado n-e-pr">' + (resp ? 'Contestar' : 'Revisar') + '</span>' +
            (vuelve ? '<span class="u-chip pm-vuelve">Vuelve hoy</span>' : '') +
            (quien ? '<span>' + texto((resp ? 'pregunta ' : 'la ha hecho ') + quien) + '</span>' : '') +
            (cuanto && !vuelve ? '<span class="pm-hace' + (vieja ? ' vieja' : '') + '">' + texto(cuanto) + '</span>' : '') + '</span>' +
            (resp && t.PREGUNTA ? '<span class="pm-q">' + texto(t.PREGUNTA) + '</span>' : '') +
            (vuelve ? notaDeHoy(t) : '');
          var tuya = resp ? propuestaDe(t.PREGUNTA) : '';
          var despues = resp
            ? acciones(t) + (tuya ? '<div class="pm-chips"><button type="button" class="pm-chip" data-tuya="' + texto(t.ID) + '"' + (enviando[t.ID] ? ' disabled' : '') + '>Vale la tuya</button></div>' : '') +
              '<form class="pm-resp pm-dec" data-resp="' + texto(t.ID) + '"><label class="u-oculto" for="pm-r-' + texto(t.ID) + '">Tu respuesta a ' + texto(t.ID) + '</label>' +
              '<textarea id="pm-r-' + texto(t.ID) + '" rows="1" placeholder="Tu respuesta…"' + (enviando[t.ID] ? ' disabled' : '') + '>' + texto(borrador[t.ID] || '') + '</textarea>' +
              '<button class="u-btn" type="submit"' + (enviando[t.ID] ? ' disabled' : '') + '>' + (enviando[t.ID] ? 'Enviando…' : 'Responder') + '</button></form>'
            : acciones(t, pr ? { url: pr.url, que: 'Ver la PR ' + pr.numero, txt: 'PR ' + pr.numero } : null) +
              // T1040 · Una caja y un botón: vacía, aprueba (dos toques: fusiona y no se deshace); con texto, pide cambios.
              decidir(t, 'revisar', '¿Algo que cambiar?', aprobarTxt(t), 'Pedir cambios');
          return tarjeta(t, 's-pr', dentro, despues, varias);
        });
        var izq = NUEVO ? '' : bloque('pm-espera', 'Te espera', nEs, nEs ? '<ul class="pm-l">' + lSols.concat(lCambios, lEsperan).join('') + '</ul>' + (ap.length ? '<h3 class="pm-h3 pm-apl-h">Aplazadas que vuelven <span class="pm-n">' + ap.length + '</span></h3><ul class="pm-l">' + lAplazadas.join('') + '</ul>' : '') : '<div class="pm-libre">' + ICO_BIEN + '<p><b>Nada te espera.</b> Ninguna pregunta' + (BANDEJA ? ', revisión ni solicitud pendiente.' : ' ni revisión pendiente.') + '</p></div>');

        // T0957 · Las maquetas que esperan su visto bueno: el enlace y qué decidir; se contesta en la sesión de la tarea.
        var mq = maquetas(fs, yo, hoy);
        var lMaquetas = mq.map(function (t) {
          var cuanto = hace(t.ESTADO_DESDE, ahora), vieja = diasEntre(hoyIso(new Date(Date.parse(t.ESTADO_DESDE) || ahora)), hoy) >= DIAS_ANTIGUA;
          var vuelve = vuelveHoy(t, hoy);
          var dentro = '<span class="pm-meta"><span class="n-estado n-e-pr">Mirar</span>' + (vuelve ? '<span class="u-chip pm-vuelve">Vuelve hoy</span>' : '') +
            (cuanto && !vuelve ? '<span class="pm-hace' + (vieja ? ' vieja' : '') + '">' + texto(cuanto) + '</span>' : '') + '</span>' +
            (t.QUE_MIRAR ? '<span class="pm-q">' + texto(String(t.QUE_MIRAR).length > 160 ? String(t.QUE_MIRAR).slice(0, 159).replace(/\s+\S*$/, '') + '…' : t.QUE_MIRAR) + '</span>' : '') + (vuelve ? notaDeHoy(t) : '');
          // T1040 · Se contesta aquí: vacía, «Me vale»; con texto, «Enviar cambios». Su sesión, que la vigila, sigue sola (y el
          // globo de la tarjeta la abre, T1001).
          return tarjeta(t, 's-pr', dentro, acciones(t, /^https?:\/\//.test(String(t.MAQUETA || '')) ? { url: t.MAQUETA, que: 'Abrir la maqueta de ' + t.ID, txt: 'Maqueta' } : null) +
            decidir(t, 'maqueta', '¿Qué cambiarías?', 'Me vale', 'Enviar cambios'), varias);
        });
        if (mq.length && !NUEVO) izq += bloque('pm-maquetas', 'Maquetas para ver', mq.length, '<ul class="pm-l">' + lMaquetas.join('') + '</ul>');

        // T0433, T1201 · Las incidencias de Utilo, en una línea que se abre: solo quien administra Utilo (la base no se las da a
        // nadie más) y solo si hay alguna abierta.
        var tanda = htmlTanda(fs), inc = incidencias(INC, !!tanda), hInc = '';
        if (inc && inc.abiertas.length) {
          var tituloInc = function (i) { return String(i.titulo || i.origen || '').replace(/^⚠️\s*/, '').replace(/:$/, ''); };
          var i1 = inc.abiertas[0], nInc = inc.abiertas.length, abInc = !!ABIERTO.inc;
          hInc = bloque('pm-inc', 'Incidencias', 0, '<div class="pc"><button type="button" class="pc-f" data-inc aria-expanded="' + abInc + '"><span><b>' +
            texto(abInc ? uno(nInc, 'abierta', 'abiertas') : tituloInc(i1)) + '</b>' + (abInc ? '' : '<span class="pc-s">' + texto(nInc > 1 ? 'y ' + (nInc - 1) + ' más' : [i1.origen, hace(i1.ultima, ahora)].filter(Boolean).join(' · ')) + '</span>') + '</span>' + ICO_SIGUE + '</button>' +
            (!abInc ? '' : '<ul class="pm-l pm-filas">' + inc.abiertas.map(function (i) {
              var en = enlaceDe(i.url), txt = String(i.texto || '').split('\n').filter(function (l) { return !/^Míralo: https:/.test(l); }).join('\n').trim();
              return '<li class="pm-c"><div class="pm-t"><span class="pm-tit">' + texto(tituloInc(i)) + '</span>' +
                (txt ? '<span class="pm-q pm-inc-txt">' + texto(txt) + '</span>' : '') +
                '<span class="pm-meta"><span class="pm-hace">' + texto([i.origen, veces(i, ahora)].filter(Boolean).join(' · ')) + '</span></span></div>' +
                '<div class="pm-acc">' + (en ? '<a class="u-btn u-btn-texto" href="' + texto(en.url) + '" target="_blank" rel="noopener">' + ICO_FUERA + texto(en.texto) + '</a>' : '') +
                '<button type="button" class="u-btn" data-cerrar="' + texto(i.id) + '"' + (cerrando[i.id] ? ' disabled' : '') + '>' + (cerrando[i.id] ? 'Cerrando…' : 'Cerrar') + '</button></div></li>';
            }).join('') + '</ul>' +
            (inc.cerradas.length ? '<details class="pm-inc-cerradas" data-pliega="inc-cerradas"' + (ABIERTO['inc-cerradas'] ? ' open' : '') + '><summary>' + texto(uno(inc.cerradas.length, 'cerrada', 'cerradas')) + ' esta semana</summary><ul class="pm-l pm-filas">' +
              inc.cerradas.map(function (i) {
                return '<li class="pm-c"><div class="pm-t"><span class="pm-tit">' + texto(tituloInc(i)) + '</span>' +
                  '<span class="pm-meta"><span>' + texto(i.origen + ' · cerrada ' + hace(i.cerrada, ahora).replace(/^desde ayer$/, 'ayer') + (i.cierre ? ' · ' + String(i.cierre).charAt(0).toLowerCase() + String(i.cierre).slice(1) : '')) + '</span></span></div></li>';
              }).join('') + '</ul></details>' : '')) + '</div>');
        }

        // T0890 · «Siguiente»: con qué ponerse ahora (siguiente()), con el porqué, el hueco y lo que va en serie.
        var sg = siguiente(fs, yo, hoy, ctx.tablas.filas(TE));
        // T1102 · Lo atrasado, aparte y en rojo: en Lo siguiente ya no se repite.
        var at = [], enTe = {};
        if (NUEVO) {
          es.concat(ar, mq, cp, masTarde(fs, yo, hoy)).forEach(function (t) { enTe[t.ID] = 1; });
          at = atrasadas(fs, yo, hoy, enTe);
          var tarde = {}; at.forEach(function (t) { tarde[t.ID] = 1; });
          var sinTarde = function (p) { return !tarde[p.t.ID]; };
          sg.ahora = sg.ahora.filter(sinTarde); sg.despues = sg.despues.filter(sinTarde);
          ec = ec.filter(function (t) { return !tarde[t.ID]; });
        }
        var propuesta = function (p) {
          var t = p.t;
          return tarjeta(t, 's-ni', '<span class="pm-meta">' +
            (t.AUTONOMA ? ICO_AUTO : '') + // T0319: el robot de la tarjeta del tablero, no una etiqueta más
            '<span class="u-chip" title="Prioridad">' + texto(t.P) + '</span>' + (t.T ? '<span class="u-chip" title="Tamaño">' + texto(t.T) + '</span>' : '') +
            (t.HERRAMIENTA ? '<span class="u-chip pm-herr">' + texto(t.HERRAMIENTA) + '</span>' : '<span class="u-chip pm-sin">Sin herramienta</span>') + '</span>' +
            '<span class="pm-por">' + texto(p.porque) + '</span>',
            esMovil() || !sesionNueva(t) ? '' : '<div class="pm-acc"><a class="u-btn" ' + irSesion(sesionNueva(t)) + '>' + ICO_SEGUIR + 'Empezar</a></div>', varias);
        };
        // T0448 · Comercial: tus próximos pasos de hoy y los vencidos, solo si hay.
        var cm = COMERCIAL ? comercialHoy(ctx.tablas.filas(TN), yo, hoy) : [];
        var negocio = function (n) {
          var q = diasEntre(dia(n.FECHA_PROXIMO), hoy);
          return '<li class="pm-c ' + (q > 0 ? 's-bl' : 's-pr') + '"><a class="pm-t" href="?s=comercial&amp;n=' + encodeURIComponent(n.ID) + '" data-sx="COMERCIAL">' +
            '<span class="pm-top"><span class="pm-id">' + texto(n.NOMBRE) + '</span></span>' +
            '<span class="pm-tit">' + texto(n.PROXIMO_PASO) + '</span>' +
            '<span class="pm-meta"><span class="pm-dl' + (q > 0 ? ' vencida' : ' pronto') + '">' + (q > 0 ? (q === 1 ? 'Venció ayer' : 'Venció hace ' + q + ' días') : 'Hoy') + '</span>' +
            '<span>' + texto(n.FASE) + '</span></span></a></li>';
        };
        // T1102 · Lo primero, solo; justo debajo, lo atrasado; y lo demás que te espera, en su bloque. Nada sale dos veces.
        if (NUEVO) {
          var cmTarde = cm.filter(function (n) { return dia(n.FECHA_PROXIMO) < hoy; });
          cm = cm.filter(function (n) { return dia(n.FECHA_PROXIMO) >= hoy; });
          var lAtrasadas = at.map(function (t) {
            return tarjeta(t, 's-bl', '<span class="pm-meta"><span class="pm-dl vencida">' + (vencio(t.DEADLINE, hoy) || 'Toca hoy') + '</span><span>' + texto(t.ESTADO) + '</span>' +
              (t.EMPLEADO ? '<span>la lleva ' + texto(deQuien(t)) + '</span>' : '') + '</span>' +
              (t.ESTADO === 'Bloqueada' && (t.MOTIVO || t.MOTIVO_BLOQUEO) ? '<span class="pm-apl-por">' + texto(t.MOTIVO || t.MOTIVO_BLOQUEO) + '</span>' : ''), mandosTarde(t, hoy), varias);
          }), lNegocios = cmTarde.map(negocio);
          var cual = primero({ urgentes: ss.filter(function (x) { return x.URGENTE; }).length, esperan: es.length, maquetas: mq.length, solicitudes: ss.length, cambios: cp.length,
            maquetaHoy: mq.length && vuelveHoy(mq[0], hoy), esperaHoy: es.length && vuelveHoy(es[0], hoy),
            aplazadas: ap.length, atrasadas: at.filter(function (t) { return t.ESTADO !== 'Bloqueada'; }).length, comercial: lNegocios.length, ahora: sg.ahora.length });
          var de = { urgentes: lSols, esperan: lEsperan, maquetas: lMaquetas, solicitudes: lSols, cambios: lCambios, aplazadas: lAplazadas, atrasadas: lAtrasadas, comercial: lNegocios };
          var una = cual === 'ahora' ? propuesta(sg.ahora.shift()) : cual ? de[cual].shift() : '';
          var lTe = lSols.concat(lCambios, lEsperan), quedan = lTe.length + lAplazadas.length, tarde2 = lAtrasadas.concat(lNegocios);
          var movil = esEstrecha();
          izq = bloque('pm-primero', 'Lo primero', 0, una ? '<ul class="pm-l">' + una + '</ul>' : '<div class="pm-libre">' + ICO_BIEN + '<p><b>Nada te espera.</b> Ni tienes nada atrasado.</p></div>') +
            (movil ? htmlListas(fs) : '') +
            (tarde2.length ? bloque('pm-atrasado', 'Atrasado', tarde2.length, '<ul class="pm-l">' + tarde2.join('') + '</ul>', ' pm-avisos') : '') +
            (movil ? '' : htmlListas(fs) + tanda) + // T1229: lo que hace él, a la izquierda
            (quedan ? bloque('pm-espera', 'También te esperan', quedan, (lTe.length ? '<ul class="pm-l">' + lTe.join('') + '</ul>' : '') +
              (lAplazadas.length ? '<h3 class="pm-h3 pm-apl-h">Aplazadas que vuelven <span class="pm-n">' + lAplazadas.length + '</span></h3><ul class="pm-l">' + lAplazadas.join('') + '</ul>' : '')) : '') +
            (lMaquetas.length ? bloque('pm-maquetas', 'Maquetas para ver', lMaquetas.length, '<ul class="pm-l">' + lMaquetas.join('') + '</ul>') : '') + izq;
        }
        if (ar.length) izq += bloque('pm-arregla', 'Lo arregla Claude', 0, '<ul class="pm-arr">' + ar.map(function (t) {
          return '<li data-tarjeta="' + texto(t.ID) + '"><a href="' + ficha(t) + '" data-sx="TABLERO" data-encima><b>' + texto(t.ID + ' ' + t.TITULO) + '</b><span>' + texto(loArregla(t, GH[t.ID])) + '</span></a></li>';
        }).join('') + '</ul>');
        // T1193 · Una fila por propuesta: la tarea y qué acerca. Sin hueco, se dice en una línea y salen igual.
        var filaSig = function (p) {
          return '<li><a class="pc-f" href="' + ficha(p.t) + '" data-sx="TABLERO" data-encima><span><b>' + texto(p.t.TITULO) + (p.t.AUTONOMA ? ' ' + ICO_AUTO : '') + '</b><span class="pc-s">' + texto(p.t.ID + ' · ' + p.porque) + '</span></span>' + ICO_SIGUE + '</a></li>';
        };
        var cuerpoSig;
        if (!r.enCola) cuerpoSig = '<p class="pm-vacio">No tienes nada en cola.</p>';
        else {
          cuerpoSig = sg.sinHueco ? '<p class="pm-hueco">' + texto(sg.sinHueco) + '</p>' : '';
          if (sg.ahora.length) cuerpoSig += '<ol class="pc">' + sg.ahora.map(filaSig).join('') + '</ol>';
          else if (NUEVO && (at.length || cual === 'ahora')) cuerpoSig += '<p class="pm-vacio">Lo que toca de tu cola ya está arriba.</p>'; // T1102
          else if (sg.despues.length) cuerpoSig += '<p class="pm-vacio">Todo lo de tu cola choca con algo que ya está abierto: mira abajo con qué.</p>';
          else cuerpoSig += '<p class="pm-vacio">Nada de tu cola se puede empezar todavía.</p>';
          if (sg.despues.length) cuerpoSig += '<h3 class="pm-h3">Después, en serie</h3><ul class="pm-serie">' + sg.despues.map(function (d) {
            return '<li><a href="' + ficha(d.t) + '" data-sx="TABLERO" data-encima><b>' + texto(d.t.ID) + '</b> ' + texto(d.t.TITULO) + '</a>' +
              '<span>Cuando acabe ' + texto(d.tras.ID) + ': las dos tocan ' + texto(d.zona) + '.</span></li>';
          }).join('') + '</ul>';
          cuerpoSig += '<a class="pm-mas" href="?s=tablero" data-sx="TABLERO">Ver toda tu cola en Tareas (' + r.enCola + ')</a>';
        }
        var cen = bloque('pm-sig', 'Lo siguiente', 0, cuerpoSig);
        var der = '';
        if (cm.length) der += bloque('pm-comercial', 'Comercial', cm.length, '<ul class="pm-l">' + cm.map(negocio).join('') + '</ul>');
        // T1201 · En curso y, debajo, las incidencias: en el móvil, detrás de lo que te espera; en el ordenador, en la tercera columna.
        var hCurso = bloque('pm-curso', 'En curso', ec.length, ec.length ? '<ul class="pm-l pm-filas">' + ec.map(function (t) {
          var dl = dia(t.DEADLINE), q = dl ? diasEntre(hoy, dl) : null;
          return tarjeta(t, 's-ec', '<span class="pm-meta">' + (t.FASE ? '<span class="n-estado n-e-ec">' + texto(t.FASE) + '</span>' : '') +
            (t.EMPLEADO ? '<span>la lleva ' + texto(deQuien(t)) + '</span>' : '') +
            (dl ? '<span class="pm-dl' + (q <= 7 ? ' pronto' : '') + '">para el ' + fechaEs(dl) + '</span>' : '') + '</span>', '', varias);
        }).join('') + '</ul>' : '<p class="pm-vacio">' + ((NUEVO ? at : av).length ? 'Nada más en curso.' : 'No tienes nada en curso.') + '</p>');
        // T1076 · Por publicar: en el móvil, después; en el ordenador, en la primera columna (T1229). T1193: y las entregas por cerrar.
        if (esEstrecha()) izq = (NUEVO ? '' : htmlListas(fs)) + izq + hCurso + hInc + tanda;
        else if (!NUEVO) cen = htmlListas(fs) + tanda + cen;
        if (av.length && !NUEVO) der += bloque('pm-avisos', 'Avisos', av.length, '<ul class="pm-l">' + av.map(function (t) {
          var n = diasEntre(dia(t.DEADLINE), hoy);
          return tarjeta(t, 's-bl', '<span class="pm-meta"><span class="pm-dl vencida">Deadline el ' + fechaEs(t.DEADLINE) + ' · ' +
            (n === 1 ? 'venció ayer' : 'venció hace ' + n + ' días') + '</span></span>', '', varias);
        }).join('') + '</ul>', ' pm-avisos');
        if (!esEstrecha()) der += hCurso + hInc;
        // T1154 · Más tarde: lo que has dejado para otro día, plegado, con cuándo vuelve cada una y «Traerla ya».
        var mt = masTarde(fs, yo, hoy);
        if (mt.length) der += '<section class="pm-b tb-luego" id="pm-tarde"><button type="button" class="tb-luego-h" data-tarde aria-expanded="' + TARDE_VER + '">Más tarde <span class="n">' + mt.length + '</span><svg class="u-icono" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>' +
          (TARDE_VER ? '<ul class="pm-tarde-l">' + mt.map(function (t) {
            return '<li data-tarjeta="' + texto(t.ID) + '"><a href="' + ficha(t) + '" data-sx="TABLERO" data-encima><b>Vuelve el ' + texto(diaLargo(t.REVISAR_LUEGO)) + '</b><span>' + texto(t.ID + ' ' + t.TITULO) + '</span>' +
              (t.REVISAR_LUEGO_POR ? '<span>«' + texto(t.REVISAR_LUEGO_POR) + '»</span>' : '') + '</a>' +
              '<button type="button" class="u-acc u-acc-fila" data-traer="' + texto(t.ID) + '"' + (enviando[t.ID] ? ' disabled' : '') + ' aria-label="Traer ya ' + texto(t.ID) + '">Traerla ya</button></li>';
          }).join('') + '</ul>' : '') + '</section>';
        // Tres columnas en una pantalla grande; en una mediana, la segunda y la tercera van juntas (CSS: .pm-cols).
        h += '<div class="pm-cols"><div class="pm-col pm-col-a">' + izq + '</div><div class="pm-col pm-col-b">' + cen + '</div><div class="pm-col pm-col-c">' + der + '</div></div>';

        // Repintar no quita lo que se estaba escribiendo: vuelve el foco a la misma caja, al final.
        var foco = document.activeElement && cont.contains(document.activeElement) && document.activeElement.id;
        cont.innerHTML = h;
        var a = foco && cont.querySelector('#' + foco);
        if (a && a.tagName === 'TEXTAREA') { a.focus(); a.selectionStart = a.selectionEnd = a.value.length; }
        // T0438 · GitHub de las tarjetas que se ven.
        var vistas = {};
        Array.prototype.forEach.call(cont.querySelectorAll('[data-tarjeta]'), function (li) {
          var t = ctx.tablas.fila(T, li.getAttribute('data-tarjeta'));
          if (conGithub(t)) vistas[t.ID] = 1;
        });
        mirarGithub(Object.keys(vistas).sort().slice(0, 20));
        // T1040 · Desde un aviso (?t=T0xxx): a su tarjeta, una vez, marcada un momento.
        if (pedida) {
          var li = cont.querySelector('[data-tarjeta="' + pedida.replace(/[^\w-]/g, '') + '"]');
          if (li) { pedida = ''; li.scrollIntoView({ block: 'center' }); li.classList.add('pm-pedida'); setTimeout(function () { li.classList.remove('pm-pedida'); }, 2500); }
        }
      }

      cont.addEventListener('click', function (e) {
        var pt = e.target.closest('[data-pt]');   // T1076
        if (pt) { tandaHaz(pt.getAttribute('data-pt')); return; }
        if (e.target.closest('[data-lanzar-no]')) { lanzarId = ''; pintar(); return; }
        // T1040 · «Vale la tuya»: responde con la propuesta de Claude, en un toque.
        var tuya = e.target.closest('[data-tuya]');
        if (tuya) { var tid = tuya.getAttribute('data-tuya'), tt = ctx.tablas.fila(T, tid); responde(tid, null, 'Vale la tuya: ' + propuestaDe(tt && tt.PREGUNTA)); return; }
        var man = e.target.closest('[data-manana]');
        if (man) { manana(man.getAttribute('data-manana')); return; }
        // T1154 · Otro día, traerla ya y plegar «Más tarde».
        var od = e.target.closest('[data-otro-dia]');
        if (od) { otroDia(od.getAttribute('data-otro-dia')); return; }
        var tr = e.target.closest('[data-traer]');
        if (tr) { traer(tr.getAttribute('data-traer')); return; }
        if (e.target.closest('[data-tarde]')) { TARDE_VER = !TARDE_VER; pintar(); return; }
        // T0924 · Una Aplazada que toca mirar: a la cola en un toque; otra fecha y descartar abren su caja.
        var amo = e.target.closest('[data-apl-motivo]');
        if (amo) { var mid = amo.getAttribute('data-id'), ta = cont.querySelector('#pm-r-' + mid.replace(/[^\w-]/g, '')); borrador[mid] = amo.getAttribute('data-apl-motivo'); if (ta) { ta.value = borrador[mid]; ta.focus(); } return; }
        var ael = e.target.closest('[data-apl-el]');
        if (ael) { mueveAplazada(ael.getAttribute('data-id'), 'fecha', ael.getAttribute('data-apl-el')); return; }
        var aot = e.target.closest('[data-apl-otro]');
        if (aot) { var oid = aot.getAttribute('data-apl-otro'); aplazar[oid + '_otro'] = !aplazar[oid + '_otro']; pintar(); var fi = cont.querySelector('#pm-f-' + oid.replace(/[^\w-]/g, '')); if (fi) fi.focus(); return; }
        var apl = e.target.closest('[data-apl]');
        if (apl) {
          var aid = apl.getAttribute('data-id'), que = apl.getAttribute('data-apl');
          if (que === 'cola') { mueveAplazada(aid, 'cola'); return; }
          aplazar[aid] = aplazar[aid] === que ? '' : que; pintar();
          var caja = cont.querySelector('form[data-apl-form][data-id="' + aid.replace(/[^\w-]/g, '') + '"] input, form[data-apl-form][data-id="' + aid.replace(/[^\w-]/g, '') + '"] textarea');
          if (caja) caja.focus();
          return;
        }
        if (e.target.closest('[data-inc]')) {   // T1201
          ABIERTO.inc = !ABIERTO.inc; pintar();
          var binc = cont.querySelector('[data-inc]'); if (binc) binc.focus();
          return;
        }
        var cer = e.target.closest('[data-cerrar]');
        if (cer) { cerrarIncidencia(cer.getAttribute('data-cerrar')); return; }
        var li = e.target.closest('[data-lista]');   // T1193
        if (li) {
          var lid = li.getAttribute('data-lista'); ABIERTO['e:' + lid] = !ABIERTO['e:' + lid]; pintar();
          var otra = cont.querySelector('[data-lista="' + lid.replace(/[^\w-]/g, '') + '"]'); if (otra) otra.focus();
          return;
        }
        var ir = e.target.closest('[data-ir]'), dst = ir && cont.querySelector('#' + ir.getAttribute('data-ir'));
        if (dst) dst.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      // T1193 · Un repintado (en directo) deja abierto lo que estaba abierto. «toggle» no sube: se escucha al bajar.
      cont.addEventListener('toggle', function (e) { var k = e.target.getAttribute && e.target.getAttribute('data-pliega'); if (k) ABIERTO[k] = e.target.open; }, true);
      cont.addEventListener('input', function (e) {
        var ce = e.target.closest('form[data-cerrar-e]');
        if (ce) resumen1[ce.getAttribute('data-cerrar-e')] = e.target.value;
        var f = e.target.closest('form[data-resp]');
        if (f && e.target.tagName === 'TEXTAREA') borrador[f.getAttribute('data-resp')] = e.target.value;
        var fa = e.target.closest('form[data-apl-form]');   // T0924: lo escrito o la fecha, para que un repintado no lo borre
        if (fa) borrador[(fa.getAttribute('data-apl-form') === 'fecha' ? 'f' : '') + fa.getAttribute('data-id')] = e.target.value;
        // T1040 · La caja que decide: el botón dice lo que hará (vacía, aprueba; con texto, cambios), sin repintar.
        var d = e.target.closest('form[data-dec]');
        if (d && e.target.tagName === 'TEXTAREA') {
          var id = d.getAttribute('data-id'), b = d.querySelector('button'), lleno = !!e.target.value.trim();
          borrador[id] = e.target.value;
          if (lleno && aprob[id] && aprob[id].paso === 'confirmar') delete aprob[id];
          if (b) { b.textContent = lleno ? b.getAttribute('data-lleno') : d.getAttribute('data-dec') === 'revisar' && !b.hasAttribute('data-no') ? aprobarTxt(ctx.tablas.fila(T, id) || { ID: id }) : b.getAttribute('data-vacio');
            if (b.hasAttribute('data-no')) b.disabled = !lleno; // T1162
            b.classList.toggle('pm-lleno', lleno); b.classList.toggle('pm-confirmar', !lleno && !!(aprob[id] && aprob[id].paso === 'confirmar')); }
        }
        if (e.target.tagName === 'TEXTAREA' && e.target.closest('.pm-resp')) { e.target.style.height = 'auto'; e.target.style.height = e.target.scrollHeight + 'px'; }
      });
      cont.addEventListener('submit', function (e) {
        var ce = e.target.closest('form[data-cerrar-e]');
        if (ce) { e.preventDefault(); cerrarEntrega(ce.getAttribute('data-cerrar-e'), ce.querySelector('textarea')); return; }
        var fa = e.target.closest('form[data-apl-form]');
        if (fa) { e.preventDefault(); var c = fa.querySelector('input, textarea'); mueveAplazada(fa.getAttribute('data-id'), fa.getAttribute('data-apl-form'), String((c || {}).value || '').trim(), c); return; }
        var d = e.target.closest('form[data-dec]');
        if (d) { e.preventDefault(); decide(d.getAttribute('data-id'), d.getAttribute('data-dec'), String((d.querySelector('textarea') || {}).value || '').trim()); return; }
        var f = e.target.closest('form[data-resp]');
        if (!f) return;
        e.preventDefault();
        responde(f.getAttribute('data-resp'), f.querySelector('textarea'));
      });
      function responde(id, a, dado) {
        var txt = dado || (a ? a.value.trim() : '');
        if (!txt) { if (a) a.focus(); ctx.aviso('Escribe la respuesta antes de enviarla.'); return; }
        if (enviando[id]) return;
        enviando[id] = true; if (a) borrador[id] = a.value; pintar();
        var antes = ctx.tablas.fila(T, id);
        ctx.llamar('responder', [{ tarea: id, texto: txt }]).then(function (estado) {
          delete borrador[id];
          if (lanzar(antes, estado)) lanzarId = id;
          if (ctx.abierta()) ctx.aviso('Respondida: ' + id + ' vuelve a ' + (typeof estado === 'string' && estado ? estado : 'la cola') + '.' + (sesionDe(antes) ? ' Su sesión sigue sola.' : ''));
          return ctx.tablas.refrescar([T], true);
        }, function (e) {
          if (ctx.abierta()) ctx.aviso('No se ha enviado la respuesta: ' + String(e.message).replace(/^\w+:\s*/, ''));
        }).then(function () { delete enviando[id]; if (ctx.abierta()) pintar(); }, function () { delete enviando[id]; if (ctx.abierta()) pintar(); });
      }

      /** T0933 · Deja la tarea para ese día (revisar_luego); sin día, vuelve a esperarte ya. */
      function dejar(id, dia, por) { return ctx.llamar('revisar_luego', [{ tarea: id, el: dia, por: por || null }]).then(function () { return ctx.tablas.refrescar([T], true); }); }
      function malDejar(que) { return function (e) { if (ctx.abierta()) ctx.aviso(que + sinPrefijo(e)); }; }
      /** Pospuesta: lo dice, con «Deshacer», que la devuelve ya. */
      function pospuesta(id, cuando) {
        if (!ctx.abierta()) return;
        pintar();
        ctx.aviso(id + ', para ' + cuando + '.', function () { dejar(id, null).then(function () { if (ctx.abierta()) { pintar(); ctx.aviso('Deshecho: ' + id + ' vuelve a esperarte.'); } }, malDejar('No se ha deshecho: ')); });
      }
      /** T1103 · «Mañana», en un toque (o deslizando la tarjeta). */
      function manana(id) {
        if (enviando[id]) return;
        var d = new Date(); d.setDate(d.getDate() + 1);
        enviando[id] = true;
        dejar(id, hoyIso(d)).then(function () { delete enviando[id]; pospuesta(id, 'mañana'); }, function (e) { delete enviando[id]; malDejar('No se ha dejado para mañana: ')(e); if (ctx.abierta()) pintar(); });
      }
      /** T1154 · «Otro día»: la hoja con los atajos, el calendario y la nota. */
      function otroDia(id) {
        var t = ctx.tablas.fila(T, id);
        if (!t || enviando[id]) return;
        window.UN.elegirDia({ texto: id + ' ' + t.TITULO, atajos: atajosDia(hoyIso()), nota: { etiqueta: 'Nota para ese día (opcional)' },
          hacer: function (dia, nota) { return dejar(id, dia, nota).then(null, function (e) { throw new Error('No se ha guardado: ' + sinPrefijo(e)); }); },
          hecho: function (v, dia) { pospuesta(id, 'el ' + diaLargo(dia)); } });
      }
      /** T1154 · «Traerla ya», desde Más tarde. */
      function traer(id) {
        if (enviando[id]) return;
        enviando[id] = true; pintar();
        dejar(id, null).then(function () { if (ctx.abierta()) ctx.aviso(id + ' vuelve a esperarte.'); }, malDejar('No se ha podido traer: '))
          .then(function () { delete enviando[id]; if (ctx.abierta()) pintar(); });
      }

      /**
       * T1040 · Decidir desde la tarjeta, sin abrir la ficha ni la sesión: la sesión de la tarea, que la vigila (daily.js
       * esperar), sigue sola. Para revisar: vacía, aprobar() en dos toques (primero mira la PR, después fusiona, como la
       * ficha); con texto, pedir_cambios(). Maqueta para ver: mirar_maqueta(), el visto bueno o los cambios.
       */
      function decide(id, que, txt) {
        if (enviando[id]) return;
        var a = aprob[id] || {};
        if (a.paso === 'mirando' || a.paso === 'aprobando') return;
        var hecho = function (aviso) { delete borrador[id]; delete aprob[id]; if (ctx.abierta()) ctx.aviso(aviso); return ctx.tablas.refrescar([T], true); };
        var fallo = function (pre) { return function (e) { delete aprob[id]; if (ctx.abierta()) ctx.aviso(pre + String(e.message).replace(/^\w+:\s*/, '')); }; };
        var fin = function () { delete enviando[id]; if (ctx.abierta()) pintar(); };
        if (que === 'revisar' && !txt) {
          if (!a.paso && aunNo(GH[id])) return; // T1162: el Intro de la caja vacía, tampoco
          if (a.paso !== 'confirmar') {
            aprob[id] = { paso: 'mirando' }; pintar();
            return ctx.llamar('aprobar', [{ tarea: id, probar: true }]).then(function (r) {
              r = r || {};
              if (!r.puede) { delete aprob[id]; if (ctx.abierta()) ctx.aviso('Aún no se puede aprobar ' + id + ': ' + (r.motivos || []).join('; ') + '.'); return; }
              var abiertas = (r.prs || []).filter(function (p) { return p.estado === 'abierta'; });
              aprob[id] = { paso: 'confirmar', vistas: abiertas.map(function (p) { return { url: p.url, sha: p.sha }; }),
                pr: abiertas.length === 1 ? (abiertas[0].repo && abiertas[0].repo !== 'utilo-apps' ? 'de ' + abiertas[0].repo + ' ' : '') + '#' + abiertas[0].numero : '' };
            }, function (e) {
              var por = /^No se puede aprobar T\d+: (.*?)\.?$/.exec(String(e.message).replace(/^\w+:\s*/, ''));
              fallo(por ? '' : 'No se ha podido mirar la PR: ')(por ? { message: 'Aún no se puede aprobar ' + id + ': ' + por[1] + '.' } : e);
            }).then(function () { if (ctx.abierta()) pintar(); });
          }
          aprob[id] = { paso: 'aprobando', pr: a.pr, vistas: a.vistas }; pintar();
          return ctx.llamar('aprobar', [{ tarea: id, probar: false, vistas: a.vistas }]).then(function (r) {
            r = r || {};
            var n = r.fusionadas || 0;
            return hecho(id + ' aprobada' + (n ? ' y ' + (n === 1 ? 'su PR, fusionada' : 'sus ' + n + ' PR, fusionadas') : '') + '. Su sesión hace los pasos finales sola.' +
              (r.simulada ? ' (En local no sale nada hacia GitHub.)' : ''));
          }, fallo('No se ha aprobado: ')).then(fin, fin);
        }
        enviando[id] = true; pintar();
        var p = que === 'revisar'
          ? ctx.llamar('pedir_cambios', [{ tarea: id, texto: txt }]).then(function () { return hecho('Cambios pedidos en ' + id + ': su sesión ya está con ellos.'); }, fallo('No se han pedido los cambios: '))
          : ctx.llamar('mirar_maqueta', [{ tarea: id, texto: txt || null }]).then(function () {
            return hecho(txt ? 'Cambios enviados: la sesión de ' + id + ' retoca la maqueta y te la vuelve a dejar aquí.' : 'Visto bueno a ' + id + ': su sesión se pone a programarla.');
          }, fallo('No se ha enviado: '));
        return p.then(fin, fin);
      }

      /**
       * T0924 · Lo que se decide de una Aplazada que toca mirar: a la cola (mover_tarea), otra fecha (aplazar_otra_vez, desde
       * mañana) o descartarla con el motivo (mover_tarea). Lo que la base no deja, lo dice; la tarjeta se queda.
       */
      function mueveAplazada(id, que, valor, caja) {
        if (enviando[id]) return;
        if (que === 'fecha' && !valor) { if (caja) caja.focus(); ctx.aviso('Elige el día en que se vuelve a mirar.'); return; }
        if (que === 'fecha' && valor <= hoyIso()) { if (caja) caja.focus(); ctx.aviso('La nueva fecha es a partir de mañana.'); return; }
        if (que === 'descartar' && !valor) { if (caja) caja.focus(); ctx.aviso('Escribe por qué ya no se hace.'); return; }
        if (que === 'seguir' && !valor) { if (caja) caja.focus(); ctx.aviso('Escribe qué ha cambiado, en una línea.'); return; }
        enviando[id] = true; pintar();
        var t = ctx.tablas.fila(T, id) || {}, apl = t.ESTADO === 'Aplazada';
        var p = que === 'fecha' && !apl ? ctx.llamar('cambiar_tarea', [{ tarea: id, campos: { deadline: valor } }])
          : que === 'seguir' ? ctx.llamar('mover_tarea', [{ tarea: id, estado: 'En cola', texto: 'Ya puede seguir: ' + valor }])
          : que === 'fecha' ? ctx.llamar('aplazar_otra_vez', [{ tarea: id, el: valor }])
          : ctx.llamar('mover_tarea', [que === 'cola' ? { tarea: id, estado: 'En cola', texto: 'Vuelve de Aplazada: toca volver a mirarla' }
            : { tarea: id, estado: 'Descartada', motivo: valor, texto: 'Descartada al volver a mirarla: ' + valor }]);
        p.then(function () {
          delete aplazar[id]; delete aplazar[id + '_otro']; delete borrador[id]; delete borrador['f' + id];
          if (ctx.abierta()) ctx.aviso(que === 'cola' || que === 'seguir' ? id + ' vuelve a la cola.' : que === 'fecha' ? id + (apl || t.ESTADO === 'Bloqueada' ? ' se vuelve a mirar el ' : ' pasa al ') + fechaEs(valor) + '.' : id + ' descartada.');
          return ctx.tablas.refrescar([T], true);
        }, function (e) {
          if (ctx.abierta()) ctx.aviso('No se ha podido: ' + String(e.message).replace(/^\w+:\s*/, ''));
        }).then(function () { delete enviando[id]; if (ctx.abierta()) pintar(); }, function () { delete enviando[id]; if (ctx.abierta()) pintar(); });
      }

      /** T0433 · Las incidencias de Utilo. A quien no administra Utilo la base le da null: no hay bloque. */
      function leerIncidencias() {
        return ctx.llamar('incidencias', [{}]).then(function (r) {
          var nuevo = Array.isArray(r) ? r : null;
          if (JSON.stringify(nuevo) !== JSON.stringify(INC)) { INC = nuevo; if (ctx.abierta()) pintar(); }
        }, function () { /* sin la función (una base antigua) o sin red: sin bloque */ });
      }
      function cerrarIncidencia(id) {
        if (!id || cerrando[id]) return;
        cerrando[id] = true; pintar();
        ctx.llamar('incidencia_cerrar', [{ id: id }]).then(function () {
          if (ctx.abierta()) ctx.aviso('Incidencia cerrada.');
        }, function (e) {
          if (ctx.abierta()) ctx.aviso('No se ha cerrado: ' + String(e.message).replace(/^\w+:\s*/, ''));
        }).then(function () { return leerIncidencias(); }).then(function () { delete cerrando[id]; if (ctx.abierta()) pintar(); });
      }
      // Al volver a la pestaña (o a la app del móvil), se vuelven a leer: no van en directo.
      function alVolver() { if (document.visibilityState === 'visible' && ctx.abierta()) { leerIncidencias(); leerTanda(); } }
      document.addEventListener('visibilitychange', alVolver);

      /* ---------- T1076 · Publicar la tanda ---------- */

      function sinPrefijo(e) { return String((e && e.message) || e).replace(/^\w+:\s*/, ''); }
      function ponTanda(u) {
        tandaPuede = true;
        var antes = JSON.stringify(TANDA); TANDA = u || null;
        clearTimeout(tandaReloj);
        if (TANDA && TANDA.estado === 'en marcha') tandaReloj = setTimeout(function () { if (ctx.abierta() && document.visibilityState === 'visible') leerTanda(); }, TANDA.simulada ? 3000 : 20000);
        if (ctx.abierta()) pintar();
        if (antes !== 'null' && JSON.parse(antes).estado === 'en marcha' && !(TANDA && TANDA.estado === 'en marcha')) ctx.tablas.refrescar([T], true).catch(function () { /* ya se pondrá al día en la siguiente */ });
      }
      /** La última tanda. A quien no administra Utilo la base le dice que no: no hay bloque. */
      function leerTanda() { return ctx.llamar('tanda', [{ que: 'ver' }]).then(ponTanda, function () {
        // Sin permiso, sin la función (una base antigua) o sin red. Si se estaba publicando, se vuelve a preguntar.
        if (TANDA && TANDA.estado === 'en marcha') { clearTimeout(tandaReloj); tandaReloj = setTimeout(function () { if (ctx.abierta()) leerTanda(); }, 30000); }
      }); }

      function htmlPasos(u) {
        return '<ol class="pt-pasos">' + u.pasos.map(function (p) {
          return '<li class="' + p.estado + '"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/>' + ICO_PASO[p.estado] + '</svg><span>' + texto(p.nombre) + '</span><span>' +
            (DICE_PASO[p.estado] || (p.min ? p.min + ' min' : 'En espera')) + '</span></li>';
        }).join('') + '</ol>';
      }
      function botonTanda(que, txt, clase) { return '<button type="button" class="u-btn' + (clase ? ' ' + clase : '') + '" data-pt="' + que + '"' + (tandaOcupado ? ' disabled' : '') + '>' + texto(txt) + '</button>'; }

      /** El bloque «Por publicar»: lo que hay, por dónde va, dónde ha parado o lo que ha salido. '' si no hay nada que decir. */
      function htmlTanda(fs) {
        if (!tandaPuede) return '';
        var ts = fs.filter(function (t) { return t.ESTADO === 'Aprobada'; }), u = TANDA && TANDA.id !== tandaVista.id ? TANDA : null, h = '';
        var enGithub = u ? '<a class="u-btn u-btn-texto" href="' + texto((u.fallo && u.fallo.url) || u.ver) + '" target="_blank" rel="noopener">' + ICO_FUERA + (u.fallo ? 'Ver el error' : 'Ver en GitHub') + '</a>' : '';
        if (u && u.estado === 'en marcha') {
          var v = tandaVa(u);
          h = '<div role="status"><p class="pt-cifra">Paso ' + v.n + ' de ' + v.de + '</p><p class="pt-gris">' + (v.n === 1 ? 'Si hay que probarlo todo, este paso tarda unos 25 minutos' : 'Quedan unos ' + uno(Math.max(1, v.quedan), 'minuto', 'minutos')) + '</p></div>' +
            '<div class="pt-barra"><i style="width:' + v.pct + '%"></i></div>' + htmlPasos(u) +
            '<p class="pt-gris">' + (u.parar ? 'Para en cuanto acabe este paso.' : 'Puedes cerrar la app. Te llega un aviso al móvil al acabar o si para.') + '</p>' +
            '<div class="pt-bs">' + (u.parar || v.n === v.de ? '' : botonTanda('parar', tandaOcupado === 'parar' ? 'Parando…' : 'Parar tras este paso')) + enGithub + '</div>';
        } else if (u && (u.estado === 'mal' || u.estado === 'parada')) {
          var f = u.fallo || {}, salio = u.pasos.slice(1).filter(function (p) { return p.estado === 'hecho'; }).length;
          h = '<div role="alert"><p class="pt-cifra' + (u.estado === 'mal' ? ' pt-mal' : '') + '">' + (u.estado === 'parada' ? 'Parada, como has pedido' : f.paso ? 'Ha parado en ' + texto(f.probando ? 'las pruebas' : f.paso) : 'No ha llegado a empezar') + '</p>' +
            '<p>' + (u.estado === 'parada' ? 'Lo que no ha salido sigue con la versión de antes.' : f.probando ? 'Lo que iba a salir no pasa las pruebas. No se ha publicado nada.' :
              (f.base ? 'Su base de datos ya tiene los cambios, pero su app no ha salido. ' : '') + (salio ? 'Lo marcado como hecho ya está publicado.' : 'No se ha publicado nada más.')) + '</p></div>' + htmlPasos(u) +
            '<div class="pt-bs">' + botonTanda('seguir', tandaOcupado === 'plan' ? 'Mirando qué falta…' : 'Seguir desde aquí', 'u-btn-accion') +
            (u.estado === 'mal' && tandaVista.claude !== u.id ? botonTanda('claude', tandaOcupado === 'claude' ? 'Creando la tarea…' : 'Pasárselo a Claude') : '') + (u.fallo ? enGithub : '') + botonTanda('cerrar', 'Cerrar', 'u-btn-texto') + '</div>';
        } else if (u && u.estado === 'bien') {
          // T1193 · Un vistazo: cuántas, de quién (plegadas) y lo que toca hacer, una línea por tarea que se abre. Una función
          // del servidor de antes no trae cuáles (salieron): solo el número.
          var toca = u.despues || [];
          var lista = porClienteHtml((u.salieron || []).map(function (t) { return { ID: t.id, TITULO: t.titulo, INICIATIVA: t.iniciativa }; }), 'd:' + u.id + ':', false) +
            (toca.length ? plegable('toca:' + u.id, 'Te toca hacer', toca.length, toca.map(function (p) {
              return plegable('toca:' + u.id + ':' + p.tarea, p.titulo || p.tarea, null, '<p class="pc-txt">' + texto(p.texto) + '</p>', false); }).join(''), false) : '');
          h = '<p class="pt-cifra">' + uno(u.publicadas, 'tarea publicada', 'tareas publicadas') + '</p><p class="pt-gris">' + texto(hace(u.acabada, Date.now()).replace(/^desde /, '').replace(/^./, function (c) { return c.toUpperCase(); })) + ', en ' + uno(u.minutos, 'minuto', 'minutos') + '</p>' +
            (u.sinDespues ? '<p class="pt-toca">No se han podido leer los pasos de después. Están en el resumen de GitHub.</p>' : '') +
            (lista ? '<div class="pc-lista">' + lista + '</div>' : '') +
            (ts.length ? '<p class="pt-toca">' + (ts.length === 1 ? 'Sigue 1 tarea' : 'Siguen ' + ts.length + ' tareas') + ' por publicar.</p>' : '') +
            '<div class="pt-bs">' + botonTanda('cerrar', 'Cerrar') + (u.sinDespues ? enGithub : '') + '</div>';
        } else {
          if (!ts.length) return '';
          h = '<p class="pt-cifra">' + uno(ts.length, 'tarea', 'tareas') + ' por publicar</p>' +
            '<div class="pc-lista">' + porClienteHtml(ts, 'a:', true) + '</div>' + // T1193: cuáles, a la vista
            '<div class="pt-bs">' + botonTanda('plan', tandaOcupado === 'plan' ? 'Preparando el plan…' : 'Publicar la tanda', 'u-btn-accion') + '</div>';
        }
        return bloque('pm-tanda', 'Por publicar', 0, '<div class="pt">' + h + '</div>');
      }

      function tandaHaz(que) {
        if (tandaOcupado) return;
        var u = TANDA, cierra = function () { tandaVista.id = u.id; guardarLocal(CLAVE + '_tanda', tandaVista); pintar(); };
        if (que === 'cerrar') { cierra(); return; }
        var fin = function () { tandaOcupado = ''; if (ctx.abierta()) pintar(); }, mal = function (pre) { return function (e) { if (ctx.abierta()) ctx.aviso(pre + sinPrefijo(e)); }; };
        tandaOcupado = que === 'seguir' ? 'plan' : que; pintar();
        if (que === 'parar') return ctx.llamar('tanda', [{ que: 'parar', tanda: u.id }]).then(ponTanda, mal('No se ha podido parar: ')).then(fin);
        if (que === 'claude') {
          return ctx.llamar('crear_tarea', [{ campos: { TITULO: 'Arreglar lo que ha parado la tanda', INICIATIVA: 'UTILO', EPICA: 'FORMACIÓN/HERRAMIENTAS', P: '!!!', T: 'S', ASIGNADO: yo, PIDE: yo, REVISA: yo, HERRAMIENTA: 'Claude Code',
            DESCRIPCION: 'SOLICITUD: «Publicar la tanda» ha parado' + (u.fallo && u.fallo.paso ? ' en «' + u.fallo.paso + '»' : ' sin empezar') + '.' + (u.fallo && u.fallo.error ? '\nDónde falla: ' + u.fallo.error : '') +
              '\nLa ejecución: ' + ((u.fallo && u.fallo.url) || u.ver) + '\nPasos: ' + u.pasos.map(function (x) { return x.nombre + ' (' + (DICE_PASO[x.estado] || 'en espera').toLowerCase() + ')'; }).join(', ') + '.' +
              '\nEstá bien hecho cuando «Seguir desde aquí», en Para mí, publica lo que falta.' }, nota: 'Creada desde Para mí al parar la tanda' }]).then(function (id) {
            tandaVista.claude = u.id; guardarLocal(CLAVE + '_tanda', tandaVista);
            if (ctx.abierta()) ctx.aviso('Creada ' + (typeof id === 'string' ? id : 'la tarea') + ', con el error dentro. Está en tu cola.');
            return ctx.tablas.refrescar([T], true);
          }, mal('No se ha creado la tarea: ')).then(fin, fin);
        }
        return ctx.llamar('tanda', [{ que: 'plan' }]).then(function (plan) { if (ctx.abierta()) ventanaTanda(plan, que === 'seguir' ? u.fuera || [] : []); }, mal('No se ha podido preparar el plan: ')).then(fin);
      }

      /** El plan antes de publicar: qué sale de cada cliente, cuál quitar, lo que se queda y lo que hay que hacer antes. */
      function ventanaTanda(plan, sin) {
        if (!plan.clientes.length) { ctx.aviso('Nada puede salir con el botón: lo que queda necesita un paso a mano o aún se está calculando.'); return; }
        var on = {}; plan.clientes.forEach(function (c) { on[c.id] = sin.indexOf(c.id) < 0; });
        var lista = function (l) { return '<ul>' + l.map(function (t) { return '<li>' + texto(t.id + ' ' + t.titulo + (t.por ? ': ' + t.por : '')) + '</li>'; }).join('') + '</ul>'; };
        var comunes = plan.tareas.filter(function (t) { return !t.necesita.length; });
        window.UN.confirmar({
          titulo: '¿Publicar la tanda?', accion: 'Publicar la tanda',
          cuerpo: '<p id="pt-suma" role="status"></p><div class="pt-ven">' + plan.clientes.map(function (c) {
            var suyas = plan.tareas.filter(function (t) { return t.necesita[0] === c.id; });
            return '<div class="pt-cli"><label><input type="checkbox" data-pt-cli="' + texto(c.id) + '"' + (on[c.id] ? ' checked' : '') + '>' + texto(c.nombre) + '</label><span class="pt-gris">' + c.min + ' min</span>' +
              (suyas.length ? '<details><summary>' + uno(suyas.length, 'tarea', 'tareas') + '</summary>' + lista(suyas) + '</details>' : '') + '</div>';
          }).join('') +
            (plan.sinAntes ? '<p class="pt-nota u-error">No se han podido leer los pasos de antes de publicar: míralos en GitHub.</p>' : '') +
            plan.antes.map(function (a) { return '<details class="pt-antes"><summary>Antes de publicar, lee ' + texto(a.tarea + ' ' + a.titulo) + '</summary><p>' + texto(a.texto) + '</p></details>'; }).join('') +
            (comunes.length ? '<details class="pt-mas"><summary>' + (comunes.length === 1 ? 'Sale también 1 tarea común' : 'Salen también ' + comunes.length + ' tareas comunes') + '</summary>' + lista(comunes) + '</details>' : '') +
            (plan.fuera.length ? '<details class="pt-mas"><summary>' + (plan.fuera.length === 1 ? 'Se queda fuera 1 tarea' : 'Se quedan fuera ' + plan.fuera.length + ' tareas') + '</summary>' + lista(plan.fuera) + '</details>' : '') + '</div>',
          alAbrir: function (form) {
            var si = form.querySelector('[type=submit]'); si.classList.remove('u-btn-peligro'); si.classList.add('u-btn-accion');
            var suma = function () {
              var c = tandaCuenta(plan, on);
              form.querySelector('#pt-suma').textContent = !c.tareas.length ? (plan.clientes.some(function (x) { return on[x.id]; }) ? 'Así no sale ninguna tarea: todas necesitan lo que has quitado.' : 'Marca al menos un cliente.') : (c.tareas.length === 1 ? 'Sale 1 tarea' : 'Salen ' + c.tareas.length + ' tareas') + ' en unos ' + uno(c.min, 'minuto', 'minutos') + '. Si falta probar main, hasta 25 más.' +
                (c.quitadas.length ? ' ' + (c.quitadas.length === 1 ? 'Se queda 1' : 'Se quedan ' + c.quitadas.length) + ' por lo que has quitado.' : '');
              si.disabled = !c.tareas.length;
            };
            form.addEventListener('change', function (e) { var c = e.target.getAttribute('data-pt-cli'); if (c) { on[c] = e.target.checked; suma(); } });
            suma();
          },
          hacer: function () { return ctx.llamar('tanda', [{ que: 'lanzar', sin: plan.clientes.filter(function (c) { return !on[c.id]; }).map(function (c) { return c.id; }) }]).then(null, function (e) { throw new Error(sinPrefijo(e)); }); },
          hecho: function (u) { ponTanda(u); var b = cont.querySelector('#pm-tanda'); if (b) b.scrollIntoView({ block: 'nearest' }); if (u && u.simulada) ctx.aviso('De mentira: desde aquí no sale nada a producción.'); }
        });
      }

      /** Los nombres de las personas (personas_gestion), guardados en el dispositivo; si cambian, se vuelve a pintar. */
      function gente() {
        return ctx.llamar('personas_gestion', [{}]).then(function (r) {
          var g = {};
          (Array.isArray(r) ? r : []).forEach(function (p) { if (p && p.id) g[p.id] = p.nombre; });
          if (JSON.stringify(g) !== JSON.stringify(GENTE)) { GENTE = g; guardarLocal(CLAVE + '_gente', g); if (ctx.abierta()) pintar(); }
        });
      }

      ctx.alCambiar(function (t) { if (t === T || t === TI || t === TS || t === TN || t === TE) pintar(); });
      pintar();
      ctx.tablas.leer(LEER).then(function () { leido = true; if (ctx.abierta()) pintar(); }, function (e) {
        leido = true;
        cont.innerHTML = '<p class="u-error">No se han podido leer tus tareas.</p><p class="u-nota">' + texto(String(e.message).replace(/^\w+:\s*/, '')) + ' Vuelve a abrir la sección.</p>';
      });
      gente().catch(function () { /* se queda con los nombres guardados */ });
      leerIncidencias();
      leerTanda();

      // En directo (como Tareas): si alguien cambia una tarea, sus dependencias o su bitácora, se vuelve a leer el tablero.
      var directo = null, tDirecto = null, tGithub = null;
      if (ctx.enDirecto) directo = ctx.enDirecto(['tareas', 'dependencias', 'bitacora', 'entregas'].concat(BANDEJA ? ['solicitudes'] : [], COMERCIAL ? ['negocios'] : [], ['gestion.github']), function (tabla) {
        if (tabla === 'github') { clearTimeout(tGithub); tGithub = setTimeout(function () { if (ctx.abierta()) avisoGithub(); }, 300); return; } // T1162
        if (tabla === '*') avisoGithub();
        if (tDirecto) return;
        tDirecto = setTimeout(function () { tDirecto = null; if (ctx.abierta()) ctx.tablas.refrescar(FRESCO, true).catch(function () { /* ya se pondrá al día en la siguiente */ }); }, 800);
      });
      this._cerrar = function () {
        document.removeEventListener('visibilitychange', alVolver);
        if (directo) { directo.cerrar(); directo = null; }
        if (tDirecto) { clearTimeout(tDirecto); tDirecto = null; }
        clearTimeout(tandaReloj); clearTimeout(tGithub); clearTimeout(ghReloj);
      };
    },
    cerrar: function () { if (this._cerrar) this._cerrar(); }
  });
})();
