/*
 * Tablero de la gestión de Utilo · plataforma interna sobre Supabase (T0386) · clientes/utilo/modulos/tablero de utilo-apps
 *
 * Las tareas de todas las iniciativas que ve quien ha entrado, en una columna por estado (los del plan de la plataforma),
 * con «en manos de» (quién tiene que mover ficha) y la entrega (U19) en cada tarjeta, y su ficha. Sigue el contrato de una
 * sección (docs/CONTRATO_SECCION.md) y el diseño del Kanban de siempre (estilos/kanban.css sobre base.css y marca.css).
 * - Lee la vista TABLERO (public.tablero: cada tarea con su entrega corta y en manos de quién está) con la capa de tablas,
 *   que va a Supabase con la sesión de quien ha entrado: lo que se ve lo dicen sus roles (reglas por fila).
 * - Vista (arriba): «8 columnas» (todas menos Aplazada y Descartada), «Todas» (los diez estados) o «Agrupadas» (Necesita tu
 *   respuesta con Bloqueada; el estado exacto, en la tarjeta). T0440: Aprobada se llama «Por publicar», en su columna. La primera vez, la de
 *   config.VISTA; después, la última de este dispositivo. Entregadas y Descartadas, solo las de los últimos días
 *   (Filtros). T1208: con los cuatro grupos, en Hechas: hoy, 7 días o todas, lo último cerrado arriba y por días.
 * - En directo: con Supabase, lo que cambie otra persona (o el agente) sale solo en un segundo (Realtime); sin ↻ (T0422).
 * - Ordenar a mano: arrastrada dentro de su columna, la tarjeta se queda donde se suelta (el mismo orden para todos; las que no
 *   se han tocado, debajo, con el de siempre). Al cambiar de estado, vuelve al de siempre. Las cerradas, por fecha.
 * - Filtros: iniciativa, entrega, persona (en manos de, asignada, pide o revisa), épica y prioridad, y las columnas, en una hoja
 *   con botones (T0422, como en Entregas); buscar, al lado. Crear, con el + flotante.
 * - Las personas son su id en la base: el nombre sale de personas_gestion().
 * - Se pinta al momento con lo guardado en el dispositivo y se refresca por detrás.
 * - Mover (arrastrando en el ordenador, con el desplegable en el móvil o desde la ficha): solo a los estados a los que se
 *   puede pasar, y pide lo que exige cada uno (Bloqueada, el motivo; Necesita tu respuesta, la pregunta; Aplazada, la fecha;
 *   Descartada, el motivo). La tarjeta cambia al momento y lo escribe mover_tarea(); si la base dice que no, vuelve.
 * - T0440 · Aprobar: en la ficha de una tarea Para revisar (o llevándola a Por publicar), quien la revisa (o lleva la
 *   iniciativa) la aprueba: la función del servidor aprobar mira su PR en GitHub («Pruebas» ✅ y sin conflictos), la fusiona
 *   y la deja en Aprobada, que aquí se llama «Por publicar» y tiene su columna (Entregada si no lleva nada que publicar).
 * - T0449 · Pedir cambios (sustituye a «rechazar»): en la ficha de una tarea Para revisar o Aprobada, o llevándola a En cola,
 *   quien la revisa (o lleva la iniciativa) escribe qué hay que cambiar y pedir_cambios() la devuelve a la cola con la marca
 *   (la tarjeta lo dice), el bloque «Cambios pedidos» en Qué hay que hacer y su línea en la bitácora. Si es autónoma, el aviso
 *   lleva a «Que lo haga Claude».
 * - En el móvil, mantener pulsada una tarjeta la coge para llevarla con el dedo a otra columna o a otro sitio de la suya.
 * - Ficha: cada dato (título, etiquetas, fechas, personas, «espera a», textos) se cambia pulsándolo; lo que no tiene valor, con
 *   «Añadir». «Editar tarea» sigue para cambiar varios a la vez.
 * - Crear y editar escriben TAREAS (y sus DEPENDENCIAS) con la capa de tablas; la tarjeta sale al momento con «Guardando».
 *   Una nota va a la bitácora con anotar(). Después se trae el tablero (en manos de, lo que la base mueve sola).
 * - T0466 · Por publicar: la ficha dice qué falta para llegar a producción (qué botón: «Publicar» de qué proyecto, «Supabase»
 *   de qué iniciativa en producción, o a mano) y qué ya está; y la columna las agrupa por los botones que les faltan. Lo
 *   calcula herramientas/entregar.js al fusionar y al publicar (TAREAS.POR_PUBLICAR); aquí solo se lee.
 * - T0387 · Una tarea en Necesita tu respuesta se responde en su ficha (responder() de la base, como en Para mí): quien la
 *   pidió o quien lleva la iniciativa. Lo escrito se guarda aunque la ficha se repinte.
 * - T1102 · Con el diseño nuevo (ctx.disenoNuevo), cuatro grupos en vez de las columnas por estado: Por hacer, En
 *   curso, Te esperan a ti (depende de quien mira, como Te espera en Para mí) y Hechas (grupoDe). El estado exacto se lee en la
 *   fila (estadoFila), un aro dice cómo va sin colores (aroDe) y se ve quién la lleva, también si es el Claude de alguien
 *   (quienLleva). Las Descartadas, solo si se piden en Filtros. Sin el interruptor, todo como siempre.
 */
(function () {
  'use strict';
  var T = 'TABLERO', TI = 'INICIATIVAS', TE = 'ENTREGAS', TD = 'DEPENDENCIAS', TB = 'BITACORA';
  var RAIZ = (function () { var s = typeof document !== 'undefined' && document.currentScript && document.currentScript.src; return s ? s.replace(/utilo\/secciones\/[^/]*$/, '') : '../../'; })();
  var VERSION = (function () { var s = typeof document !== 'undefined' && document.currentScript && document.currentScript.src; var m = s && /[?&]v=([^&]+)/.exec(s); return m ? m[1] : '1'; })();
  var ICO_VOLVER = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>';
  /** T1207 · La ✕ del móvil: ahí la ficha es una hoja y su barra lleva el ID y la ✕ (estilos/nucleo-2.css); en el ordenador, «‹ Volver a …». */
  var ICO_X = '<svg class="fx-x" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>';
  // T1195 · El globo de la sesión, el mismo que en Para mí (T1040).
  var ICO_SESION = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>';
  var ICO_ATRAS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>'; // T1208
  var ICO_FILTROS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4"/></svg>';
  // T1154 · Posponer: mañana, otro día y traerla ya (los dos primeros, como en Para mí).
  var ICO_MANANA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h13M12 6l6 6-6 6M21 5v14"/></svg>';
  var ICO_CAL = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>';
  var ICO_TRAER = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H7M12 6l-6 6 6 6M3 5v14"/></svg>';
  var ICO_CERRAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  /** T0319 · Una tarea autónoma, en la tarjeta: un robot junto al ID, sin texto (decidido por Javi: etiquetas, las justas). */
  var ICO_AUTO = '<svg class="tb-auto" viewBox="0 0 24 24" role="img" aria-label="Autónoma"><title>La puede hacer el agente autónomo</title>' +
    '<rect x="5" y="8" width="14" height="11" rx="2"/><path d="M12 4v4M9 13h.01M15 13h.01M9.5 16.5h5M3 12v3M21 12v3"/></svg>';

  /** Los estados, en el orden del flujo, con su color de estilos/base.css y quién mueve ficha. */
  var ESTADOS = ['Esperando', 'En cola', 'En curso', 'Maqueta para ver', 'Necesita tu respuesta', 'Bloqueada', 'Para revisar', 'Aprobada', 'Entregada', 'Aplazada', 'Descartada'];
  var COLOR = { 'Esperando': 'x', 'En cola': 'ni', 'En curso': 'ec', 'Maqueta para ver': 'pr', 'Necesita tu respuesta': 'pr', 'Bloqueada': 'bl', 'Para revisar': 'pr', 'Aprobada': 'co',
    'Entregada': 'co', 'Aplazada': 'x', 'Descartada': 'x' };
  var CERRADOS = ['Entregada', 'Descartada'];
  /** T0440 · Cómo se llama cada estado en la pantalla: Aprobada es «Por publicar» (fusionada, falta llevarla a producción). */
  var NOMBRE = { 'Aprobada': 'Por publicar', 'Entregada': 'Publicada' };   // T0920: Entregada es «Publicada» (el estado del DAILY no cambia)
  function nom(e) { return NOMBRE[e] || e; }
  /** A qué estados se puede pasar desde cada uno (los de gestion.pasos() de la base, que es la que manda). */
  var PASOS = {
    'Esperando': ['En cola', 'Aplazada', 'Descartada'],
    'En cola': ['En curso', 'Esperando', 'Aplazada', 'Descartada'],
    'En curso': ['Para revisar', 'Maqueta para ver', 'Necesita tu respuesta', 'Bloqueada', 'En cola', 'Aplazada', 'Descartada'],
    'Maqueta para ver': ['En curso', 'En cola', 'Aplazada', 'Descartada'],   // T0957: con el sí, la misma sesión la programa
    'Necesita tu respuesta': ['En cola', 'Aplazada', 'Descartada'],
    'Bloqueada': ['En cola', 'Aplazada', 'Descartada'],
    'Para revisar': ['Aprobada', 'En cola', 'Descartada'],   // T0449: a En cola, pidiendo cambios (rechazar a En curso, ya no)
    'Aprobada': ['Entregada', 'En cola'],
    'Aplazada': ['En cola', 'Esperando', 'Descartada']
  };
  /** Qué abarca cada estado: sale al pasar el ratón por la cabecera de su columna. */
  var QUE_ES = {
    'Esperando': 'Espera a otra tarea de la que depende: todavía no se puede empezar.',
    'En cola': 'No espera nada: lista para empezar cuando alguien la coja.',
    'En curso': 'Alguien está trabajando en ella ahora.',
    'Maqueta para ver': 'Su maqueta espera a quien la pidió. Se contesta en la sesión de la tarea y, con el sí, esa sesión la programa.',
    'Necesita tu respuesta': 'Parada hasta que quien la pidió conteste una pregunta concreta.',
    'Bloqueada': 'Parada por algo de fuera: material del cliente, un acceso, un problema técnico o un tercero.',
    'Para revisar': 'Hecha: falta que quien la revisa la mire y la apruebe (Aprobar fusiona su PR) o pida cambios.',
    'Aprobada': 'Aprobada y fusionada: falta publicarla o enviarla. Si no lleva nada que publicar, pasa sola a Publicada.',
    'Entregada': 'Publicada: hecha y funcionando en producción. Se cierra con su fecha.',
    'Aplazada': 'Se deja para más adelante: se vuelve a mirar en la fecha que diga.',
    'Descartada': 'No se va a hacer.'
  };
  /** El texto de la cabecera de una columna: el de su estado o, si junta varios, el de cada uno. */
  function queEs(c) {
    return c.estados.length === 1 ? QUE_ES[c.estados[0]] || '' : c.estados.map(function (e) { return nom(e) + ': ' + (QUE_ES[e] || ''); }).join('\n');
  }
  var MOTIVOS_BLOQUEO = ['Falta material del cliente', 'Falta un acceso', 'Problema técnico', 'Un tercero'];
  /** T0449 · Lo que pasa al pedir cambios (la ventanita del tablero). */
  var AYUDA_CAMBIOS = 'Vuelve a la cola con lo que escribas, tal cual: queda en Qué hay que hacer y en la bitácora, y quien la coja lo ve lo primero.';
  var HERRAMIENTAS = ['Chat', 'Cowork', 'Claude Code'];
  /** Las columnas de cada vista: [{ id, titulo, estados }]. */
  var VISTAS = {
    ocho: { titulo: (ESTADOS.length - 2) + ' columnas', cols: ESTADOS.filter(function (e) { return e !== 'Aplazada' && e !== 'Descartada'; }).map(function (e) { return { id: e, titulo: nom(e), estados: [e] }; }) },
    todas: { titulo: 'Todas', cols: ESTADOS.map(function (e) { return { id: e, titulo: nom(e), estados: [e] }; }) },
    agrupadas: { titulo: 'Agrupadas', cols: [
      { id: 'Esperando', titulo: 'Esperando', estados: ['Esperando'] },
      { id: 'En cola', titulo: 'En cola', estados: ['En cola'] },
      { id: 'En curso', titulo: 'En curso', estados: ['En curso'] },
      { id: 'Maqueta para ver', titulo: 'Maquetas', estados: ['Maqueta para ver'] },   // T0957
      { id: 'Atascadas', titulo: 'Atascadas', estados: ['Necesita tu respuesta', 'Bloqueada'], color: 'bl' },
      { id: 'Para revisar', titulo: 'Para revisar', estados: ['Para revisar'] },
      { id: 'Aprobada', titulo: 'Por publicar', estados: ['Aprobada'] },   // T0440: en su propia columna
      { id: 'Entregada', titulo: 'Publicada', estados: ['Entregada'] }
    ] }
  };
  /* ---------- T1102 · Los cuatro grupos del diseño nuevo (el reparto, decidido por Javi el 27/12/2026) ---------- */
  /** Los grupos, en su orden. «a»: a qué estados lleva soltar ahí una tarea (el primero al que pueda pasar); a Te esperan a ti no
   *  se arrastra: lo que espera a cada uno sale del estado y de sus personas. */
  var GRUPOS = [
    { id: 'hacer', titulo: 'Por hacer', a: ['En cola', 'Esperando', 'Aplazada'], que: 'En cola, las que esperan a otra y las aplazadas.' },
    { id: 'curso', titulo: 'En curso', a: ['En curso'], que: 'En marcha, bloqueadas o esperando a otra persona.' },
    { id: 'espera', titulo: 'Te esperan a ti', a: [], que: 'Preguntas, maquetas y revisiones que esperan algo tuyo.' },
    { id: 'hechas', titulo: 'Hechas', a: ['Aprobada', 'Entregada'], que: 'Por publicar y ya publicadas.' }
  ];
  /** T1154 · Los estados en que una tarea espera a alguien, que son los que se posponen. */
  var ESPERA = ['Necesita tu respuesta', 'Para revisar', 'Maqueta para ver'];
  /** En qué grupo va una tarea para quien mira (yo, su id; hoy, aaaa-mm-dd). «Te esperan a ti» es lo mismo que Para mí: sus
   *  preguntas, maquetas y revisiones (sin las dejadas para más tarde), sus Aplazadas que ya tocan y sus cambios pedidos. */
  function grupoDe(t, yo, hoy) {
    var e = t.ESTADO, mia = !!yo && t.EN_MANOS_TIPO === 'persona' && t.EN_MANOS_DE === yo, d;
    if (e === 'Aprobada' || CERRADOS.indexOf(e) >= 0) return 'hechas';
    if (ESPERA.indexOf(e) >= 0) { d = String(t.REVISAR_LUEGO || '').slice(0, 10); return mia && !(d && d > hoy) ? 'espera' : 'curso'; }
    if (e === 'En curso' || e === 'Bloqueada') return 'curso';
    if (e === 'Aplazada') { d = String(t.REVISAR_EL || '').slice(0, 10); return yo && (t.PIDE || t.ASIGNADO) === yo && d && d <= hoy ? 'espera' : 'hacer'; }
    return e === 'En cola' && yo && t.ASIGNADO === yo && t.CAMBIOS_PEDIDOS ? 'espera' : 'hacer';
  }
  /** Dentro de su grupo, por tramos: lo que se puede coger ya, lo que espera a otra y lo aplazado; lo que se mueve, lo bloqueado y
   *  lo que espera a otra persona; lo que falta publicar, lo publicado y lo descartado. Lo que te espera, todo junto. */
  var TRAMO = { 'En cola': 0, 'Esperando': 1, 'Aplazada': 2, 'En curso': 0, 'Bloqueada': 1, 'Aprobada': 0, 'Entregada': 1, 'Descartada': 2 };
  function tramoDe(t, grupo) { return grupo === 'espera' ? 0 : t.ESTADO in TRAMO ? TRAMO[t.ESTADO] : 2; }
  /** El aro de una tarea, por su estado: 'no' vacío (sin empezar), 'cu' a medias, 'he' lleno, 'de' descartada. */
  function aroDe(e) { return e === 'Descartada' ? 'de' : e === 'Aprobada' || e === 'Entregada' ? 'he' : ['En cola', 'Esperando', 'Aplazada'].indexOf(e) >= 0 ? 'no' : 'cu'; }
  /** Quién la lleva: «Javi» o, si la hace Claude por alguien (una sesión de Claude Code ya empezada o el agente), «Claude de Javi».
   *  nombre: el de quien la tiene asignada, ya corto; '' si no hay nadie. */
  function quienLleva(t, nombre) {
    var claude = aroDe(t.ESTADO) !== 'no' && (!!t.EMPLEADO || t.HERRAMIENTA === 'Claude Code');
    return claude ? (nombre ? 'Claude de ' + nombre : 'Claude') : nombre;
  }
  /** El nombre corto de cada persona: el primero («Javi»), o entero si lo comparten dos. gente: { id: nombre }. */
  function nombresCortos(gente) {
    var n = {}, out = {}, uno = function (s) { return String(s || '').trim().split(/\s+/)[0]; };
    Object.keys(gente).forEach(function (id) { var p = uno(gente[id]); n[p] = (n[p] || 0) + 1; });
    Object.keys(gente).forEach(function (id) { var p = uno(gente[id]); out[id] = n[p] > 1 ? gente[id] : p; });
    return out;
  }
  /** El estado exacto, como se lee en la fila, con lo que le falta: «Bloqueada: Falta un acceso», «Para revisar: espera a Paola».
   *  o: { grupo, manos (en manos de quién, corto), aplazada (cuándo se vuelve a mirar, ya escrito) }. */
  function estadoFila(t, o) {
    var e = t.ESTADO;
    if (e === 'Esperando') return o.manos || 'Esperando';
    if (e === 'Bloqueada') return 'Bloqueada' + (t.MOTIVO_BLOQUEO || o.manos ? ': ' + String(t.MOTIVO_BLOQUEO || o.manos).toLowerCase() : '');
    if (e === 'Aplazada') return o.grupo === 'hacer' && o.aplazada ? 'Aplazada hasta el ' + o.aplazada : 'Aplazada';
    if (['Necesita tu respuesta', 'Maqueta para ver', 'Para revisar'].indexOf(e) >= 0 && o.grupo === 'curso' && o.manos) {
      return (e === 'Necesita tu respuesta' ? 'Con una pregunta' : e) + ': espera a ' + o.manos;
    }
    return nom(e);
  }
  var ETIQUETA = { ASIGNADO: 'Asignada a', PIDE: 'La pide', REVISA: 'La revisa', EPICA: 'Épica', P: 'Prioridad', T: 'Tamaño', INICIATIVA: 'Iniciativa',
    ENTREGA: 'Entrega', DEADLINE: 'Fecha límite', DISPONIBLE_DESDE: 'No empezar antes del', FECHA_CIERRE: 'Cerrada el', REVISAR_EL: 'Se vuelve a mirar el',
    DESCRIPCION: 'Qué hay que hacer', DOCUMENTOS_RELEVANTES: 'Documentos', CONCLUSIONES: 'Conclusiones', PREGUNTA: 'Pregunta', MOTIVO: 'Motivo',
    MOTIVO_BLOQUEO: 'Motivo del bloqueo', HERRAMIENTA: 'Herramienta', EMPLEADO: 'Empleado IA', TITULO: 'Título', DEPENDE: 'Espera a',
    AUTONOMA: 'Autónoma', QUE_MIRAR: 'Qué mirar', MAQUETA: 'Maqueta' };
  var OBLIGA = { TITULO: 'Título', DESCRIPCION: 'Qué hay que hacer', INICIATIVA: 'Iniciativa', ASIGNADO: 'Asignada a', P: 'Prioridad', T: 'Tamaño' };
  /** T0074: la épica que se sugiere a una tarea nueva de la entrega e: la que más llevan sus tareas (sin las descartadas); a
   *  igualdad, la de la tarea más reciente. '' sin entrega o si ninguna de sus tareas tiene épica. */
  function epicaSugerida(ts, e) {
    if (!e) return '';
    var n = {}, ult = {};
    ts.forEach(function (t) {
      if (t.ENTREGA !== e || !t.EPICA || t.ESTADO === 'Descartada' || t._nueva) return;
      n[t.EPICA] = (n[t.EPICA] || 0) + 1;
      if (!ult[t.EPICA] || String(t.ID) > ult[t.EPICA]) ult[t.EPICA] = String(t.ID);
    });
    return Object.keys(n).sort(function (a, b) { return n[b] - n[a] || ult[b].localeCompare(ult[a]); })[0] || '';
  }
  /** T0386: lo que se guarda al cambiar el dato k de la tarea t desde la ficha: { cambios, antes }, { mal } si no vale, o null si no
   *  cambia nada. entregasDe(ini) da los id de las entregas de una iniciativa: al cambiar de iniciativa, la entrega que no es suya se quita. */
  function cambioDe(t, k, v, entregasDe) {
    v = typeof v === 'boolean' ? v : String(v == null ? '' : v).trim();
    if (k === 'AUTONOMA' && typeof v !== 'boolean') v = v === 'si'; // T0319: de la lista llega «si» o «no»
    if (k === 'TITULO') v = v.replace(/\.+$/, '');
    if (OBLIGA[k] && !v) return { mal: OBLIGA[k] + ': falta.' };
    if (k === 'TITULO' && v.length > 60) return { mal: 'Título: pasa de 60 caracteres.' };
    var cambios = {}, antes = {};
    var pon = function (c, x) { var a = t[c] == null ? '' : t[c]; if (typeof x === 'boolean' ? !!a !== x : String(a) !== x) { cambios[c] = x; antes[c] = a; } };
    pon(k, v);
    if (k === 'INICIATIVA' && 'INICIATIVA' in cambios && t.ENTREGA && (entregasDe ? entregasDe(v) : []).indexOf(t.ENTREGA) < 0) pon('ENTREGA', '');
    return Object.keys(cambios).length ? { cambios: cambios, antes: antes } : null;
  }

  function texto(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function leerLocal(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } }
  function guardarLocal(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* el navegador no deja guardar: solo no se recuerda */ } }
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
  /** 'aaaa-mm-dd' (o con hora) → 'dd/mm/aaaa' */
  function fechaEs(s) { var m = /^(\d{4})-(\d\d)-(\d\d)(?:T(\d\d:\d\d))?/.exec(String(s || '')); return m ? m[3] + '/' + m[2] + '/' + m[1] + (m[4] ? ' ' + m[4] : '') : String(s || ''); }
  /** T1086 · La fecha en una fila: «19 dic»; con el año, si no es de los próximos o los últimos 6 meses («2 mar 2028»). */
  function fechaFila(s) {
    var m = /^(\d{4})-(\d\d)-(\d\d)/.exec(String(s || '')), d = dias(s);
    return m ? +m[3] + ' ' + ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'][+m[2] - 1] + (Math.abs(d) > 183 ? ' ' + m[1] : '') : '';
  }
  /** T1086 · La épica en una fila, sin gritar: «ADMINISTRACIÓN Y FINANZAS» → «Administración y finanzas». */
  function epicaFila(s) { s = String(s || ''); return s && s === s.toUpperCase() ? s.charAt(0) + s.slice(1).toLowerCase() : s; }
  /** T1086 · Quién la tiene, sin lo que lleva entre paréntesis. */
  function nombreFila(s) { return String(s || '').replace(/\s*\([^()]*\)\s*$/, '') || String(s || ''); }
  /** Días de hoy a esa fecha ('aaaa-mm-dd'); null si no hay. */
  function dias(s) {
    var m = /^(\d{4})-(\d\d)-(\d\d)/.exec(String(s || ''));
    if (!m) return null;
    var f = new Date(+m[1], +m[2] - 1, +m[3]), h = new Date(); h.setHours(0, 0, 0, 0);
    return Math.round((f - h) / 864e5);
  }
  var DIAS_CORTOS = 'do,lu,ma,mi,ju,vi,sá'.split(','), DIAS_LARGOS = 'domingo,lunes,martes,miércoles,jueves,viernes,sábado'.split(',');
  /** T1208 · Si lo cerrado ese día entra en el periodo: 1 (hoy), 7 (hoy y los seis de antes) o 0 (todas). Sin fecha, siempre. */
  function enPeriodo(fecha, periodo) { var d = dias(fecha); return !periodo || d === null || -d < periodo; }
  /** T1208 · El día, como título en Hechas: «Hoy», «Ayer» o «Martes, 29 de diciembre» (con el año, si no es este). */
  function diaTitulo(s) {
    var m = /^(\d{4})-(\d\d)-(\d\d)/.exec(String(s || '')), d = dias(s);
    if (!m) return 'Sin fecha';
    if (d === 0 || d === -1) return d ? 'Ayer' : 'Hoy';
    var l = DIAS_LARGOS[new Date(+m[1], +m[2] - 1, +m[3]).getDay()];
    return l.charAt(0).toUpperCase() + l.slice(1) + ', ' + +m[3] + ' de ' + 'enero,febrero,marzo,abril,mayo,junio,julio,agosto,septiembre,octubre,noviembre,diciembre'.split(',')[+m[2] - 1] +
      (+m[1] === new Date().getFullYear() ? '' : ' de ' + m[1]);
  }
  /** T1208 · A qué hora se cerró («15:29»): cuándo entró en su estado, si fue el día de su cierre; si no, ''. */
  function horaCierre(t) {
    var d = new Date(t.ESTADO_DESDE || NaN), dos = function (n) { return ('0' + n).slice(-2); };
    if (isNaN(d) || d.getFullYear() + '-' + dos(d.getMonth() + 1) + '-' + dos(d.getDate()) !== String(t.FECHA_CIERRE || '').slice(0, 10)) return '';
    return dos(d.getHours()) + ':' + dos(d.getMinutes());
  }
  /** T0933 · aaaa-mm-dd de hoy + n días. */
  function enDias(n) { var d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  /** T0933 · «lu 21/12» (corto) o «lunes 21/12» de aaaa-mm-dd. */
  function diaSemana(s, largo) {
    var m = /^(\d{4})-(\d\d)-(\d\d)/.exec(String(s || ''));
    if (!m) return '';
    return (largo ? DIAS_LARGOS : DIAS_CORTOS)[new Date(+m[1], +m[2] - 1, +m[3]).getDay()] + ' ' + m[3] + '/' + m[2];
  }
  /** T0933, T1154 · Posponer: si lo que espera a alguien (ESPERA) se ha dejado para un día que aún no ha llegado. */
  function esLuego(t) { return ESPERA.indexOf(t.ESTADO) >= 0 && dias(t.REVISAR_LUEGO) > 0; }
  /** T0933, T1154 · Los atajos del día, como en Para mí (parami.js, atajosDia): mañana, el lunes que viene y en una semana. */
  function atajosLuego() {
    var dl = (8 - new Date().getDay()) % 7 || 7;   // días hasta el lunes que viene
    if (dl === 1) dl = 8;                          // si mañana es lunes, el de la semana que viene
    return [{ txt: 'Mañana', el: enDias(1) }, { txt: 'El lunes', el: enDias(dl) }, dl === 7 ? { txt: 'En 2 semanas', el: enDias(14) } : { txt: 'En una semana', el: enDias(7) }];
  }
  /** T0924 · Los atajos de aplazar a otra fecha: en una semana, en un mes y en tres meses (el mismo día; si no lo tiene, el último). */
  function atajosAplazar() {
    var mes = function (n) { var h = new Date(); h.setHours(12, 0, 0, 0); var d = h.getDate(); h.setDate(1); h.setMonth(h.getMonth() + n);
      h.setDate(Math.min(d, new Date(h.getFullYear(), h.getMonth() + 1, 0).getDate())); return h.getFullYear() + '-' + ('0' + (h.getMonth() + 1)).slice(-2) + '-' + ('0' + h.getDate()).slice(-2); };
    return [{ txt: 'En una semana', el: enDias(7) }, { txt: 'En un mes', el: mes(1) }, { txt: 'En tres meses', el: mes(3) }];
  }
  function hoyISO() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function lineas(s) { return String(s || '').split('\n').map(function (l) { return l.replace(/\s+$/, ''); }).filter(function (l) { return l.trim(); }); }

  /* ---------- T0420 · los textos largos de la ficha, ordenados para leerlos de un vistazo ---------- */

  // Los apartados que escriben /empezar y /cerrar («DECISIONES:» en una línea sola) y su título en la ficha. SOLICITUD, sin título.
  var APARTADOS = { SOLICITUD: '', DECISIONES: 'Decisiones', ABIERTO: 'Queda abierto', PENDIENTE: 'Pendiente', PASOS: 'Pasos', NOTAS: 'Notas', CRITERIO: 'Está bien hecho cuando' };
  var HECHO = /^Est(?:á|a|ará) (?:bien )?hech[oa] cuando\s+/i;
  /** Un párrafo, una frase por línea: corta tras . ! ? … si sigue una mayúscula (no un número: «1) …»). */
  function frases(s) {
    return String(s || '').replace(/([.!?…])\s+(?=[«¿¡("]?[A-ZÁÉÍÓÚÜÑ])/g, '$1\n').split('\n').map(function (x) { return x.trim(); }).filter(String);
  }
  /** «Pasos: 1) uno; 2) dos.» → { intro: 'Pasos:', pasos: ['uno', 'dos.'] }; null si la frase no numera al menos dos. */
  function numerada(f) {
    if (!/(^|\s)1\)\s/.test(f) || !/\s2\)\s/.test(f)) return null;
    var partes = f.split(/(?:^|\s)(?=\d{1,2}\)\s)/), intro = /^\d{1,2}\)\s/.test(partes[0]) ? '' : partes.shift().trim();
    return { intro: intro, pasos: partes.map(function (p) { return p.replace(/^\d{1,2}\)\s+/, '').replace(/[;,]\s*$/, '').trim(); }) };
  }
  /**
   * Un texto largo de la ficha (Qué hay que hacer, Conclusiones) en partes, sin tocar lo guardado:
   * [{ tit, fecha?, anadido?, cosas: [{ p } | { hecho } | { li, quien } | { intro, pasos }] }]
   * - «SOLICITUD:», «DECISIONES:», «ABIERTO:»… (APARTADOS), solos o al empezar la línea: un apartado con su título.
   * - «Añadido después (fecha, quién): …»: un apartado aparte, con lo de los paréntesis como fecha.
   * - T0449 · «Cambios pedidos (fecha, quién): …»: lo mismo, marcado como cambios pedidos (cambios: true).
   * - Un párrafo, una frase por línea; «Está bien hecho cuando …», aparte; «1) … 2) …», numerada.
   * - «- …»: lista; «(Javi)» al final, a quién le toca.
   */
  function partesTexto(s) {
    var out = [], cur = null;
    var may = function (x) { return x.charAt(0).toUpperCase() + x.slice(1); };
    function nuevo(tit, extra) { cur = { tit: tit, cosas: [] }; if (extra) Object.keys(extra).forEach(function (k) { cur[k] = extra[k]; }); out.push(cur); }
    function parrafo(txt) {
      if (!cur) nuevo('');
      frases(txt).forEach(function (f) {
        if (HECHO.test(f)) { cur.cosas.push({ hecho: may(f.replace(HECHO, '')) }); return; }
        var n = numerada(f);
        if (n) { n.intro = may(n.intro); n.pasos = n.pasos.map(may); }
        cur.cosas.push(n || { p: may(f) });
      });
    }
    lineas(s).forEach(function (l) {
      var m;
      if ((m = /^\s*[-•*]\s+(.*)$/.exec(l))) {
        if (!cur) nuevo('');
        var q = /\s*\(([A-ZÁÉÍÓÚÑ][A-Za-zÁÉÍÓÚáéíóúÑñü ]{0,30})\)\.?$/.exec(m[1]);
        cur.cosas.push(q ? { li: may(m[1].slice(0, q.index).replace(/[.:;,]$/, '')), quien: q[1] } : { li: may(m[1]) });
        return;
      }
      if ((m = /^Añadido después\s*(?:\(([^)]*)\))?\s*:\s*(.*)$/i.exec(l))) { nuevo('Añadido después', { anadido: true, fecha: m[1] || '' }); if (m[2]) parrafo(m[2]); return; }
      if ((m = /^Cambios pedidos\s*(?:\(([^)]*)\))?\s*:\s*(.*)$/i.exec(l))) { nuevo('Cambios pedidos', { anadido: true, cambios: true, fecha: m[1] || '' }); if (m[2]) parrafo(m[2]); return; }
      if ((m = /^([A-ZÁÉÍÓÚÑ_]+):\s*(.*)$/.exec(l)) && m[1] in APARTADOS) { nuevo(APARTADOS[m[1]]); if (m[2]) parrafo(m[2]); return; }
      parrafo(l);
    });
    return out.filter(function (x) { return x.cosas.length; });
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
  /** T1195 · ¿Es un móvil o una tableta? (El iPad dice que es un Mac, pero con dedos.) */
  function esMovil() {
    var n = typeof navigator === 'undefined' ? {} : navigator, ua = String(n.userAgent || '');
    return /iPhone|iPad|iPod|Android/.test(ua) || (/Macintosh/.test(ua) && n.maxTouchPoints > 1);
  }
  /** T1195 · Los atributos del enlace a la sesión: una dirección web, en pestaña nueva (el móvil la pasa a la app de Claude). */
  function irSesion(url) { return 'href="' + texto(url) + '"' + (/^https:/.test(url) ? ' target="_blank" rel="noopener"' : ''); }
  /** El texto con sus enlaces: cada https://… se puede pulsar y se lee corto. */
  function conEnlaces(s) {
    return texto(s).replace(/https?:\/\/[^\s<]+/g, function (u) {
      var fin = /[.,;:)»]+$/.exec(u), resto = fin ? fin[0] : '';
      if (resto) u = u.slice(0, -resto.length);
      var corto = u.replace(/^https?:\/\/(www\.)?/, '');
      var pr = /^github\.com\/[^/]+\/([^/]+)\/pull\/(\d+)/.exec(corto);
      corto = pr ? pr[1] + ' #' + pr[2] : corto.length > 42 ? corto.slice(0, 40) + '…' : corto;
      return '<a href="' + u + '" target="_blank" rel="noopener">' + corto + '</a>' + resto;
    });
  }
  /** Las partes de partesTexto en HTML. */
  function htmlTexto(s) {
    return partesTexto(s).map(function (x) {
      var h = '', lista = false;
      x.cosas.forEach(function (c) {
        if (c.li != null) {
          if (!lista) { h += '<ul class="fx-lista">'; lista = true; }
          h += '<li>' + conEnlaces(c.li) + (c.quien ? ' <span class="fx-quien">' + texto(c.quien) + '</span>' : '') + '</li>';
          return;
        }
        if (lista) { h += '</ul>'; lista = false; }
        if (c.hecho != null) h += '<div class="fx-hecho"><small>Está bien hecho cuando</small><p>' + conEnlaces(c.hecho) + '</p></div>';
        else if (c.pasos) h += (c.intro ? '<p>' + conEnlaces(c.intro) + '</p>' : '') + '<ol class="fx-pasos">' + c.pasos.map(function (p) { return '<li>' + conEnlaces(p) + '</li>'; }).join('') + '</ol>';
        else h += '<p>' + conEnlaces(c.p) + '</p>';
      });
      if (lista) h += '</ul>';
      var tit = x.tit ? '<h4>' + texto(x.tit) + (x.fecha ? ' <span>' + texto(x.fecha) + '</span>' : '') + '</h4>' : '';
      return '<div class="fx-parte' + (x.anadido ? ' fx-anadido' : '') + (x.cambios ? ' fx-cambios' : '') + '">' + tit + h + '</div>';
    }).join('');
  }
  /**
   * T0439 · «Que lo haga Claude»: por qué el agente autónomo no puede coger esta tarea, con las palabras de la base
   * (preparar_autonomo, que es la que manda y además mira la fase y el tope de 3 por revisar). [] si, por lo que se ve aquí,
   * puede. o: { yo (persona), deps: [{ id, estado }] (las que espera, las que se sepan), hoy (aaaa-mm-dd), nombre(persona) }.
   * El tamaño M lo deja pasar: depende de la fase, que sabe la función del servidor.
   */
  function motivoClaude(t, o) {
    o = o || {};
    var m = [], est = t.ESTADO, desde = String(t.DISPONIBLE_DESDE || '').slice(0, 10);
    var faltan = (o.deps || []).filter(function (d) { return CERRADOS.indexOf(d.estado) < 0; }).map(function (d) { return d.id; });
    if (est !== 'En cola') {
      m.push(est === 'Esperando' && faltan.length ? 'espera a ' + faltan.join(', ')
        : est === 'Esperando' && desde && o.hoy && desde > o.hoy ? 'no se puede empezar hasta el ' + desde.split('-').reverse().join('/')
        : CERRADOS.indexOf(est) >= 0 ? 'está cerrada (' + est + ')'
        : 'está ' + est + ': el agente solo coge las que están En cola');
    }
    if (!t.HERRAMIENTA) m.push('no tiene herramienta: el agente solo hace las de Claude Code');
    else if (t.HERRAMIENTA !== 'Claude Code') m.push('se hace con ' + t.HERRAMIENTA + ': el agente solo hace las de Claude Code');
    if (!t.T) m.push('no tiene tamaño');
    else if (['XS', 'S', 'M'].indexOf(t.T) < 0) m.push('es ' + t.T + ': el agente solo hace XS y S (y M desde la fase 3)');
    if (o.yo && t.ASIGNADO && t.ASIGNADO !== o.yo) m.push('está asignada a ' + ((o.nombre && o.nombre(t.ASIGNADO)) || 'otra persona') + ': el agente solo hace las tuyas');
    return m;
  }
  /** Con qué estados sale «Que lo haga Claude» en la ficha: los de antes de empezar (en los demás ya la lleva alguien o está hecha). */
  var ANTES_DE_EMPEZAR = ['Esperando', 'En cola', 'Necesita tu respuesta', 'Bloqueada', 'Aplazada'];

  /* ---------- T0450 · Dónde se comprueba y «Verlo en DEV» ---------- */
  var APP_DEV = 'https://dev.utilo.digital/dev-ramas/';
  /** Dónde lo miras, dicho para quien revisa (T0450, Javi: se lee, no se elige; lo decide Claude con las reglas). */
  var COMPROBAR = { Nada: 'no hace falta: basta la PR en verde', DEV: 'en DEV, antes de aprobar', 'Producción': 'tras publicar' };
  /** Con qué estados sale el bloque «Qué mirar» (T0450, Javi: en curso aún no hay nada que mirar): en revisión y, tras
   *  aprobarla, para lo que se mira al publicar. «Verlo en DEV», solo Para revisar: al aprobar se fusiona y sale de DEV. */
  var EN_REVISION = ['Para revisar', 'Aprobada'];
  var VER_EN_DEV = ['Para revisar'];
  /** T0462 · Las tareas sin código también tienen algo que mirar: el bloque sale en revisión aunque esté vacío (con
   *  «+ Qué mirar»), sin «Dónde lo miras» (no tienen COMPROBAR) ni «Verlo en DEV». */
  var SIN_CODIGO = ['Chat', 'Cowork'];
  /** El enlace de «Verlo en DEV»: la app «Utilo DEV» ya en la rama de la tarea, su web y su persona (VER_EN_DEV,
   *  «dev/plataforma/ como gestora@ejemplo.com»). Igual que enlaceDev de herramientas/revision.js (probar-plataforma.js
   *  comprueba que dan lo mismo). */
  function enlaceDev(id, verEnDev) {
    var s = String(verEnDev || ''), m = /^\s*(\S+?)\/?(?:\s+como\s+(\S+))?\s*$/i.exec(s);
    var v = m && s.trim() ? { ruta: m[1].replace(/^\/+/, '') + '/', como: (m[2] || '').toLowerCase() } : null;
    return APP_DEV + '?probar&tarea=' + encodeURIComponent(id) + (v ? '&web=' + encodeURIComponent(v.ruta) + (v.como ? '&como=' + encodeURIComponent(v.como) : '') : '');
  }
  /* ---------- T0438 · Las acciones de GitHub de una tarea (bloque «En GitHub») ---------- */
  /** Los estados en que la ficha pregunta a GitHub (la función del servidor acciones). */
  var GH_ESTADOS = ['En curso', 'Necesita tu respuesta', 'Bloqueada', 'Maqueta para ver', 'Para revisar', 'Aprobada'];
  /** ¿Se le pregunta a GitHub por esta tarea? Las de sesión (Claude Code), las autónomas y las que ya tienen una PR. */
  function conGithub(t) {
    return !!t && GH_ESTADOS.indexOf(t.ESTADO) >= 0 && (t.HERRAMIENTA === 'Claude Code' || !!t.AUTONOMA || PR_GITHUB.test(String(t.DOCUMENTOS_RELEVANTES || '')));
  }
  /** «hace un momento», «hace 12 min», «hace 3 h», «el 21/12». */
  function haceGh(iso, ahora) {
    var d = Date.parse(iso), z = function (n) { return ('0' + n).slice(-2); };
    if (isNaN(d)) return '';
    var m = Math.max(0, Math.round((ahora - d) / 6e4));
    if (m < 1) return 'hace un momento';
    if (m < 60) return 'hace ' + m + ' min';
    if (m < 24 * 60) return 'hace ' + Math.round(m / 60) + ' h';
    var x = new Date(d);
    return 'el ' + z(x.getDate()) + '/' + z(x.getMonth() + 1);
  }
  /** «desde las 11:02 (4 min)», en la hora de quien mira. */
  function desdeGh(iso, ahora) {
    var d = Date.parse(iso), z = function (n) { return ('0' + n).slice(-2); };
    if (isNaN(d)) return '';
    var x = new Date(d), m = Math.max(0, Math.round((ahora - d) / 6e4));
    return 'desde las ' + z(x.getHours()) + ':' + z(x.getMinutes()) + ' (' + (m < 60 ? m + ' min' : Math.floor(m / 60) + ' h ' + (m % 60) + ' min') + ')';
  }
  /** ¿Algo de esta tarea está en marcha en GitHub? Entonces la ficha vuelve a mirar sola cada minuto. */
  function ghEnMarcha(a) {
    return !!a && [a.pruebas, a.autonomo, a.dev && a.dev.carga].some(function (x) { return x && x.estado === 'en marcha'; });
  }
  /** T1162 · Lo de acciones (a, leído en «mirado») con lo que ha avisado GitHub (g, de github_estado): de la PR y las pruebas, lo
   *  leído más tarde. claude: su sesión ya lo tiene. Igual que en parami.js. */
  function conAviso(a, mirado, g) {
    if (!g) return a || null;
    var nuevo = g.mirado && !(a && Date.parse(mirado) > Date.parse(g.mirado));
    return Object.assign({}, a, nuevo ? { rama: g.rama, pr: g.pr, pruebas: g.pruebas } : {}, { claude: !!g.claude });
  }
  /**
   * Las líneas del bloque «En GitHub» de lo que da la función acciones para una tarea: [{ tono: 'bien'|'mal'|'va'|'nada',
   * titulo, detalle, enlace, url }], en este orden: el agente, «Pruebas», la PR y DEV. Vacía si no hay nada que enseñar (sin
   * rama, sin PR y sin agente): entonces el bloque no sale. dev: el enlace a la app DEV de la tarea.
   */
  function lineasGithub(a, ahora, dev) {
    if (!a) return [];
    var L = [], ej = 'Ver la ejecución';
    var paso = function (x) { return x && x.paso ? 'en «' + x.paso + '» · ' : ''; };
    var au = a.autonomo;
    if (au) {
      var fase = au.fase ? au.fase + ' · ' : '';
      if (au.estado === 'en marcha') L.push({ tono: 'va', titulo: 'Autónomo trabajando', detalle: fase + desdeGh(au.desde, ahora), enlace: ej, url: au.url });
      else if (au.estado === 'mal') L.push({ tono: 'mal', titulo: 'Autónomo falló', detalle: paso(au) + haceGh(au.hasta || au.desde, ahora), enlace: ej, url: au.url });
      else if (au.estado === 'cancelada') L.push({ tono: 'nada', titulo: 'Autónomo se paró', detalle: haceGh(au.hasta || au.desde, ahora), enlace: ej, url: au.url });
      else L.push({ tono: 'bien', titulo: 'Autónomo acabó', detalle: haceGh(au.hasta || au.desde, ahora), enlace: ej, url: au.url });
    }
    var p = a.pruebas;
    if (p) {
      if (p.estado === 'en marcha') L.push({ tono: 'va', titulo: 'Pruebas en marcha', detalle: desdeGh(p.desde, ahora), enlace: ej, url: p.url });
      else if (p.estado === 'mal') L.push({ tono: 'mal', titulo: 'Fallan las pruebas', detalle: paso(p) + haceGh(p.hasta || p.desde, ahora), enlace: ej, url: p.url });
      else if (p.estado === 'cancelada') L.push({ tono: 'nada', titulo: 'Las pruebas se pararon', detalle: haceGh(p.hasta || p.desde, ahora) + ' · las relanza el siguiente push', enlace: ej, url: p.url });
      else L.push({ tono: 'bien', titulo: 'Pruebas bien', detalle: haceGh(p.hasta || p.desde, ahora), enlace: ej, url: p.url });
    }
    var pr = a.pr;
    if (pr) {
      var n = 'PR #' + pr.numero, vp = 'Ver la PR';
      if (pr.estado === 'fusionada') L.push({ tono: 'bien', titulo: n + ' fusionada', detalle: 'Ya está en main', enlace: vp, url: pr.url });
      else if (pr.estado === 'cerrada') L.push({ tono: 'nada', titulo: n + ' cerrada sin fusionar', detalle: '', enlace: vp, url: pr.url });
      else if (pr.conflictos) L.push({ tono: 'mal', titulo: 'Choca con main', detalle: n + (a.claude ? ', lo resuelve Claude' : ', su sesión la pone al día'), enlace: vp, url: pr.url });
      else L.push({ tono: pr.borrador || pr.conflictos == null ? 'nada' : 'bien', titulo: pr.borrador ? n + ', borrador' : pr.conflictos == null ? 'Mirando si choca con main' : 'Se une con main',
        detalle: pr.borrador ? (pr.conflictos == null ? '' : 'Sin conflictos con main') : n + (pr.conflictos == null ? '' : ', sin conflictos'), enlace: vp, url: pr.url });
    }
    var d = a.dev;
    if (d) {
      if (d.carga && d.carga.estado === 'en marcha') L.push({ tono: 'va', titulo: 'Subiendo su web a DEV', detalle: desdeGh(d.carga.desde, ahora), enlace: ej, url: d.carga.url });
      else if (d.carga && d.carga.estado === 'mal') L.push({ tono: 'mal', titulo: 'La subida a DEV falló', detalle: haceGh(d.carga.desde, ahora), enlace: ej, url: d.carga.url });
      else if (d.fecha) L.push({ tono: d.al_dia === false ? 'nada' : 'bien', titulo: 'En DEV',
        detalle: 'Su web, subida ' + haceGh(d.fecha, ahora) + (d.al_dia === false ? ' · con un commit anterior al de la PR' : ''), enlace: dev ? 'Abrir DEV' : '', url: dev || '' });
    }
    if (!L.length && a.rama) L.push({ tono: 'nada', titulo: 'Rama ' + a.rama, detalle: 'Aún sin PR ni ejecuciones', enlace: '', url: '' });
    return L;
  }
  /* ---------- T0466 · Qué falta por publicar ---------- */
  var PR_GITHUB = /https:\/\/github\.com\/[^/\s]+\/[^/\s]+\/pull\/\d+/;
  /**
   * Lo que le falta a una tarea Por publicar, de POR_PUBLICAR (el JSON que apunta entregar.js):
   *   { que: 'calculado', faltan: [{ donde, con: [botón] }], ya: [versión], dudas: [texto], el }
   *   { que: 'sin-pr' }        sin PR en DOCUMENTOS_RELEVANTES: se envía o se publica a mano
   *   { que: 'sin-calcular' }  aún no lo ha calculado nadie (se acaba de aprobar) o no se entiende
   */
  function porPublicar(t) {
    if (!t || !PR_GITHUB.test(String(t.DOCUMENTOS_RELEVANTES || ''))) return { que: 'sin-pr' };
    var v = null;
    try { v = t.POR_PUBLICAR ? (typeof t.POR_PUBLICAR === 'string' ? JSON.parse(t.POR_PUBLICAR) : t.POR_PUBLICAR) : null; } catch (e) { v = null; }
    if (!v || typeof v !== 'object' || Array.isArray(v)) return { que: 'sin-calcular' };
    var l = function (x) { return Array.isArray(x) ? x : []; };
    return { que: 'calculado', el: v.el || '', ya: l(v.ya).map(String), dudas: l(v.dudas).map(String),
      faltan: l(v.faltan).filter(function (f) { return f && l(f.con).length; }).map(function (f) { return { donde: String(f.donde || ''), con: l(f.con).map(String), por: String(f.por || '') }; }) };
  }
  /** Un instante ISO, como dd/mm/aaaa hh:mm en la hora de quien mira ('' si no se entiende). */
  function horaLocal(iso) {
    var d = new Date(iso), z = function (n) { return ('0' + n).slice(-2); };
    return iso && !isNaN(d.getTime()) ? z(d.getDate()) + '/' + z(d.getMonth() + 1) + '/' + d.getFullYear() + ' ' + z(d.getHours()) + ':' + z(d.getMinutes()) : '';
  }
  /** La acción de GitHub de un botón, con las opciones ya puestas (boton-*.yml): solo hay que pulsar «Run workflow». '' para
   *  los de «A mano». Igual que accionDe de herramientas/entregar.js (probar-plataforma.js comprueba que dan lo mismo). */
  function enlaceBoton(b) {
    var m = /^Publicar · ([a-z0-9_-]+)(?:\/([a-z0-9_-]+))?$/.exec(b), a = m ? 'boton-publicar-' + m[1] + (m[2] ? '-' + m[2] : '') + '.yml' : ''; // T0631: «Publicar · telas»
    if (!a && (m = /^Supabase · ([a-z0-9_-]+) · Producción$/.exec(b))) a = 'boton-supabase-' + m[1] + '.yml';
    return a ? 'https://github.com/UTILO-DIGITAL/utilo-apps/actions/workflows/' + a : '';
  }
  /**
   * T0613 · Los botones que hay que pulsar: los menos que cubren todo lo que falta (un sitio que sale con cualquiera de varios,
   * como UTILO_CORE, no suma uno más). A igual número, los que tienen botón antes que los de «A mano». Por botón, lo que solo
   * lleva él (propios); los sitios que sale con cualquiera de los elegidos, en comunes.
   * → { botones: [{ boton, propios: [falta] }] (por nombre), comunes: [falta] }
   */
  function botonesQuePulsar(faltan) {
    var cand = [];
    faltan.forEach(function (f) { f.con.forEach(function (b) { if (cand.indexOf(b) < 0) cand.push(b); }); });
    var aMano = function (b) { return /^A mano/.test(b) ? 1 : 0; };
    var cubre = function (sel) { return faltan.every(function (f) { return f.con.some(function (b) { return sel.indexOf(b) >= 0; }); }); };
    var mejor = null;
    if (cand.length <= 12) {
      for (var k = 1; k <= cand.length && !mejor; k++) {
        (function elegir(desde, sel) {
          if (sel.length === k) {
            var n = sel.filter(aMano).length;
            if (cubre(sel) && (!mejor || n < mejor.n)) mejor = { sel: sel.slice(), n: n };
            return;
          }
          for (var i = desde; i < cand.length; i++) { sel.push(cand[i]); elegir(i + 1, sel); sel.pop(); }
        })(0, []);
      }
    }
    var sel = mejor ? mejor.sel : []; // muchos (no pasa): uno a uno, el primero de cada sitio que aún no está cubierto
    if (!mejor) faltan.forEach(function (f) { if (!f.con.some(function (b) { return sel.indexOf(b) >= 0; })) sel.push(f.con[0]); });
    sel.sort();
    var cuantos = function (f) { return f.con.filter(function (b) { return sel.indexOf(b) >= 0; }).length; };
    return {
      botones: sel.map(function (b) { return { boton: b, propios: faltan.filter(function (f) { return cuantos(f) === 1 && f.con.indexOf(b) >= 0; }) }; }),
      comunes: faltan.filter(function (f) { return cuantos(f) > 1; })
    };
  }
  /** T0613 · Un sitio y su porqué, en palabras: «un proyecto de konamigas: solo cambia la versión de base.css…». */
  function sitioTexto(f, boton) {
    var donde = f.donde && String(boton || '').indexOf(f.donde) < 0 ? f.donde : '';
    return donde && f.por ? donde + ': ' + f.por : donde || f.por || '';
  }
  /**
   * La columna «Por publicar», agrupada por lo que les falta (T0466, Javi: de un vistazo, qué saldría con cada botón):
   * [{ clave, titulo, nota, ts }], primero las que salen con un solo botón; cada tarea, en un grupo. ts en el orden recibido.
   */
  function gruposPorPublicar(ts) {
    var g = {}, orden = [];
    (ts || []).forEach(function (t) {
      var p = porPublicar(t), k, tit, nota, peso;
      if (p.que === 'sin-pr') { k = '~sin-pr'; tit = 'Sin PR: se envía o se publica a mano'; nota = 'Cuando esté, pásala a Publicada.'; peso = 90; }
      else if (p.que === 'sin-calcular') { k = '~sin-calcular'; tit = 'Calculando qué les falta'; nota = 'Sale en un minuto, al fusionar su PR.'; peso = 80; }
      else if (!p.faltan.length && p.dudas.length) { k = '~dudas'; tit = 'Algo no cuadra con su PR'; nota = 'Lo dice su ficha.'; peso = 70; }
      else if (!p.faltan.length) { k = '~ya'; tit = 'Ya están en su sitio'; nota = 'Pasan solas a Publicada con la próxima publicación.'; peso = 60; }
      else {
        var bs = botonesQuePulsar(p.faltan).botones.map(function (x) { return x.boton; });
        k = bs.join(' + '); tit = 'Con ' + bs.join(', ').replace(/, (?=[^,]*$)/, ' y '); peso = bs.length;
        nota = bs.length > 1 ? 'Hacen falta los ' + (bs.length === 2 ? 'dos' : bs.length) + ' botones; con el último, pasan a Publicada.' : 'Al acabar, pasan solas a Publicada.';
        if (bs.some(function (b) { return /^A mano/.test(b); })) { nota = 'Lo de «A mano» se le pide a Claude.'; peso += 10; } // después de las de botón
      }
      if (!g[k]) { g[k] = { clave: k, titulo: tit, nota: nota, peso: peso, ts: [] }; orden.push(g[k]); }
      g[k].ts.push(t);
    });
    return orden.sort(function (a, b) { return a.peso - b.peso || a.clave.localeCompare(b.clave); });
  }

  /**
   * T0890 · Lo que desbloquea aprobar una tarea: las que la esperan (DEPENDENCIAS: TAREA espera a DE), están en Esperando y
   * no esperan a nada más (sus otras dependencias, cumplidas como en la base: Entregada o Descartada, o Aprobada y en main
   * sin esperar a producción, T0664; y sin DISPONIBLE_DESDE futuro). Las que esperan a esta en producción (ESPERA_PRODUCCION)
   * no se desbloquean al aprobarla, sino al entregarla: van aparte. tarea(id) da la fila del tablero.
   * { pasan: [filas], alEntregar: [filas] }, por ID.
   */
  function enMainDe(pp) { try { return !!pp && (typeof pp === 'string' ? JSON.parse(pp) : pp).en_main === true; } catch (e) { return false; } }
  function cumplidaDe(f, produccion) { return !!f && (CERRADOS.indexOf(f.ESTADO) >= 0 || (!produccion && f.ESTADO === 'Aprobada' && enMainDe(f.POR_PUBLICAR))); }
  function desbloquea(id, deps, tarea, hoy) {
    var pasan = [], alEntregar = [];
    (deps || []).filter(function (d) { return d.DE === id; }).forEach(function (d) {
      var x = tarea(d.TAREA);
      if (!x || x.ESTADO !== 'Esperando') return;
      var desde = String(x.DISPONIBLE_DESDE || '').slice(0, 10);
      if (desde && hoy && desde > hoy) return;
      var otras = (deps || []).filter(function (o) { return o.TAREA === d.TAREA && o.DE !== id; });
      if (!otras.every(function (o) { return cumplidaDe(tarea(o.DE), !!o.ESPERA_PRODUCCION); })) return;
      (d.ESPERA_PRODUCCION ? alEntregar : pasan).push(x);
    });
    var porId = function (a, b) { return String(a.ID).localeCompare(String(b.ID)); };
    return { pasan: pasan.sort(porId), alEntregar: alEntregar.sort(porId) };
  }
  /** T0890 · Lo mismo en una frase, para la ficha y el aviso al aprobar; '' si no desbloquea nada. */
  function fraseDesbloquea(d) {
    var ids = function (l) { return l.map(function (x) { return x.ID; }).join(', ').replace(/, (?=[^,]*$)/, ' y '); };
    var f = [];
    if (d.pasan.length) f.push((d.pasan.length === 1 ? 'Pasa a la cola ' : 'Pasan a la cola ') + ids(d.pasan) + ', en cuanto su PR llegue a main');
    if (d.alEntregar.length) f.push((d.alEntregar.length === 1 ? 'espera a que se publique ' : 'esperan a que se publique: ') + ids(d.alEntregar));
    if (!f.length) return '';
    var s = f.join('; ');
    return s.charAt(0).toUpperCase() + s.slice(1) + '.';
  }

  /**
   * T0917 · «Está bien hecho cuando…» al crear: el campo opcional va al final de la DESCRIPCION, en su línea. Sin nada en el
   * campo, o si la DESCRIPCION ya lo dice, queda igual; si quien lo escribe repite «Está bien hecho cuando», no se duplica.
   */
  function descripcionConCriterio(descripcion, criterio) {
    var d = String(descripcion == null ? '' : descripcion).trim();
    var c = String(criterio == null ? '' : criterio).trim().replace(HECHO, '').trim();
    if (!c || /\bbien hech[oa] (cuando|si)\b/i.test(d.normalize('NFD').replace(/[\u0300-\u036f]/g, ''))) return d;
    return (d ? d + '\n' : '') + 'Está bien hecho cuando ' + c.charAt(0).toLowerCase() + c.slice(1);
  }

  var CALC = { enPeriodo: enPeriodo, diaTitulo: diaTitulo, horaCierre: horaCierre, GRUPOS: GRUPOS, grupoDe: grupoDe, tramoDe: tramoDe, aroDe: aroDe, quienLleva: quienLleva, nombresCortos: nombresCortos, estadoFila: estadoFila, ESTADOS: ESTADOS, PASOS: PASOS, descripcionConCriterio: descripcionConCriterio, desbloquea: desbloquea, fraseDesbloquea: fraseDesbloquea, frases: frases, numerada: numerada, partesTexto: partesTexto, htmlTexto: htmlTexto, conEnlaces: conEnlaces, sesionDe: sesionDe, motivoClaude: motivoClaude, ANTES_DE_EMPEZAR: ANTES_DE_EMPEZAR,
    enlaceDev: enlaceDev, COMPROBAR: COMPROBAR, EN_REVISION: EN_REVISION, VER_EN_DEV: VER_EN_DEV, SIN_CODIGO: SIN_CODIGO,
    porPublicar: porPublicar, gruposPorPublicar: gruposPorPublicar, enlaceBoton: enlaceBoton, botonesQuePulsar: botonesQuePulsar, sitioTexto: sitioTexto,
    conGithub: conGithub, conAviso: conAviso, lineasGithub: lineasGithub, ghEnMarcha: ghEnMarcha, haceGh: haceGh, desdeGh: desdeGh };
  // En las pruebas (node, sin navegador), solo las cuentas.
  if (typeof window === 'undefined' || !window.UN) { if (typeof module !== 'undefined') module.exports = CALC; return; }

  /** La hoja del tablero, una vez por página. Mientras llega, la sección no se ve (sin ella se pintaría sin estilos un momento). */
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
    setTimeout(ver, 3000); // si tarda mucho, mejor sin estilos que en blanco
  }

  /** T0438 · Los estilos del bloque «En GitHub» de la ficha (suyos, para no tocar kanban.css). */
  var CSS_GH = [
    '.u .fgh h3 small{font-weight:600;text-transform:none;color:var(--color-suave);margin-left:var(--e2)}',
    '.u .fgh-l{list-style:none;margin:0;padding:0}',
    '.u .fgh-l li{display:grid;grid-template-columns:22px minmax(0,1fr) auto;gap:var(--e2);align-items:start;padding:var(--e2) 0;border-top:1px solid var(--color-linea)}',
    '.u .fgh-l li:first-child{border-top:0}',
    '.u .fgh-x b{display:block}.u .fgh-x span{display:block;color:var(--color-suave);font-size:var(--letra-p)}',
    '.u .fgh-l a{font-weight:700;white-space:nowrap;align-self:center}',
    '.u .fgh-i{width:20px;height:20px;margin-top:2px;border-radius:50%;display:grid;place-items:center;font-size:12px;font-weight:800;color:var(--fgh-c);background:color-mix(in srgb,var(--fgh-c) 14%,var(--color-superficie))}',
    '.u .fgh-bien{--fgh-c:var(--estado-co)}.u .fgh-mal{--fgh-c:var(--estado-bl)}.u .fgh-va{--fgh-c:var(--estado-ec)}.u .fgh-nada{--fgh-c:var(--color-suave)}',
    '.u .fgh .pie{margin-top:var(--e2)}'
  ].join('\n');
  function estilosGh() {
    if (document.getElementById('fgh-css')) return;
    var s = document.createElement('style');
    s.id = 'fgh-css'; s.textContent = CSS_GH;
    document.head.appendChild(s);
  }

  window.UN.registrar('TABLERO', {
    abrir: function (el, ctx) {
      estilosGh(); // T0438
      estilos(el);
      var C = ctx.config || {};
      var DIAS = Number(C.DIAS_CERRADAS) || 30;
      var CLAVE = 'tb_' + ctx.id + '_' + String(ctx.correo || ctx.persona || '').toLowerCase().replace(/\W+/g, '');
      var F = leerLocal(CLAVE + '_f', {});           // filtros y vista de este dispositivo
      if (!VISTAS[F.vista]) F.vista = VISTAS[C.VISTA] ? C.VISTA : 'ocho';
      if (typeof F.dias !== 'number') F.dias = DIAS;
      if ([1, 7, 0].indexOf(F.periodo) < 0) F.periodo = 7; // T1208: lo cerrado que se ve en Hechas (hoy, 7 días o todas)
      F.busca = '';
      if (ctx.recordar) ctx.recordar(F, ['busca']); // T1085
      var GENTE = leerLocal(CLAVE + '_gente', {});   // id de persona → nombre (personas_gestion)
      var NUEVO = !!ctx.disenoNuevo, YO = ctx.personaId || ''; // T1102: los cuatro grupos, en vez de las columnas
      var PLG = NUEVO ? leerLocal(CLAVE + '_plg', null) : null; // T1102: los grupos plegados; la primera vez, en el móvil, solo se abre lo que te espera
      if (NUEVO && !PLG) PLG = window.matchMedia && matchMedia('(max-width:640px)').matches ? { hacer: 1, curso: 1, hechas: 1 } : {};
      var PL = leerLocal(CLAVE + '_pl', null);       // columnas plegadas; la primera vez, en el móvil, todas menos En curso
      if (!PL) { PL = {}; if (window.matchMedia && matchMedia('(max-width:640px)').matches) ESTADOS.concat(['Atascadas', 'En revisión']).forEach(function (e) { if (e !== 'En curso') PL[e] = 1; }); }
      var abiertaId = '', leido = false, editando = false, cambiando = ''; // cambiando: el dato de la ficha que se está cambiando
      var TACTIL = window.matchMedia && matchMedia('(hover: none)').matches;
      // Solo lee: lector en todo (las reglas de la base lo dicen igual; aquí, para no ofrecer lo que no puede).
      var SOLO_LEE = !ctx.admin && /^Lector/.test(ctx.perfil || '');
      var ORDENA = !SOLO_LEE; // T0386: ordenar a mano en su columna (la base dice quién puede: ordenar_tareas)

      if (NUEVO) el.classList.add('tb-nuevo'); // T1102
      el.classList.add('kb', 'tb'); // tb: lo propio de la plataforma en estilos/kanban.css
      el.innerHTML =
        // T0422 (decidido por Javi, como en Entregas): buscar y «Filtros» en una línea; las columnas y los filtros, en una hoja
        // con botones; sin ↻ (el tablero va en directo); crear, con el + flotante.
        '<div class="filtros tb-fil">' +
          '<label class="busca" data-cab-buscar><span class="u-oculto">Buscar tareas</span><input type="search" id="kb-busca" placeholder="Buscar tareas" autocomplete="off"></label>' +
          '<button id="kb-fil" class="sec en-filtros" data-cab-filtrar type="button" aria-haspopup="dialog">' + ICO_FILTROS + '<span>Filtros</span><span id="kb-fil-n" class="k-fil-n" hidden></span></button>' +
        '</div>' +
        '<div id="kb-puestos" class="tb-puestos" role="group" aria-label="Filtros puestos" hidden></div>' + // T1208
        '<div id="kb-tab" class="tablero">' + UN.esqueleto('tablero') + '</div>' + // T0229
        (SOLO_LEE ? '' : '<button id="alta-btn" class="en-mas" data-barra-mas type="button" aria-label="Nueva tarea" title="Nueva tarea"><span class="en-mas-mas" aria-hidden="true">+</span><span class="en-mas-t">Nueva tarea</span></button>') +
        '<div class="fv-velo" id="kb-fv"><div class="fv-caja kb-ficha" role="dialog" aria-modal="true" aria-labelledby="kb-f-tit" id="kb-ficha"></div></div>' +
        '<div id="alta-velo"><form id="alta-form" novalidate></form></div>';
      var $ = function (id) { return el.querySelector('#' + id); };
      var tab = $('kb-tab'), fv = $('kb-fv'), caja = $('kb-ficha'), altaVelo = $('alta-velo'), altaForm = $('alta-form');

      /* ---------- datos ---------- */

      function tareas() { return ctx.tablas.filas(T); }
      function tarea(id) { return ctx.tablas.fila(T, id); }
      /** El nombre de una persona (su id); si aún no está en la lista de personas_gestion, «Sin nombre». */
      function nombre(id) { return id ? GENTE[id] || 'Sin nombre' : ''; }
      function iniciativa(id) { var i = ctx.tablas.fila(TI, id); return i ? i.NOMBRE || id : id; }
      function entrega(id) { return id ? ctx.tablas.fila(TE, id) : null; }
      function variasIniciativas() { var vs = {}; tareas().forEach(function (t) { vs[t.INICIATIVA] = 1; }); return Object.keys(vs).length > 1; }
      function cls(estado, col) { return 's-' + ((col && col.color) || COLOR[estado] || 'x'); }
      /** En manos de quién está, como se lee en la tarjeta (la vista lo da; una persona, con su nombre de aquí). */
      function enManos(t) {
        if (t.EN_MANOS_TIPO === 'persona') return GENTE[t.EN_MANOS_DE] || t.EN_MANOS_NOMBRE || '';
        return t.EN_MANOS_NOMBRE || '';
      }
      /** Las tareas que esperan a esta y a las que espera esta (DEPENDENCIAS: TAREA espera a DE). */
      function esperaA(id) { return ctx.tablas.filas(TD).filter(function (d) { return d.TAREA === id; }).map(function (d) { return d.DE; }); }
      /** T0890 · Lo que desbloquea aprobarla, en una frase (desbloquea()). */
      function lasDesbloquea(id) { return fraseDesbloquea(desbloquea(String(id), ctx.tablas.filas(TD), tarea, hoyISO())); }
      function laEsperan(id) { return ctx.tablas.filas(TD).filter(function (d) { return d.DE === id; }).map(function (d) { return d.TAREA; }); }

      /* ---------- filtros ---------- */

      // T0423: en los de «varias» se eligen varias opciones (una lista; sin ninguna, todas).
      var FILTROS = [
        { k: 'INICIATIVA', t: 'Iniciativa', buscar: 'Buscar iniciativa', vs: function () { return ctx.tablas.filas(TI).map(function (i) { return [i.ID, i.NOMBRE || i.ID]; }); } },
        { k: 'PERSONA', t: 'Persona', buscar: 'Buscar persona', vs: function () {
          var cortos = nombresCortos(GENTE);
          return Object.keys(GENTE).map(function (id) { return [id, cortos[id]]; }).sort(function (a, b) { return a[1].localeCompare(b[1]); });
        } },
        { k: 'ENTREGA', t: 'Entrega', larga: true, buscar: 'Buscar entrega, también cerradas', vs: function () {
          // Con iniciativas elegidas, solo sus entregas. Las entregadas y descartadas no salen a la vista: se buscan.
          var ini = lista(F.INICIATIVA), usadas = {};
          tareas().forEach(function (t) { if (t.ENTREGA && (!ini.length || ini.indexOf(t.INICIATIVA) >= 0)) usadas[t.ENTREGA] = t.ENTREGA_CORTA || t.ENTREGA; });
          var es = ctx.tablas.filas(TE).filter(function (e) { return usadas[e.ID]; }).sort(function (a, b) {
            return (CERRADOS.indexOf(a.ESTADO) >= 0) - (CERRADOS.indexOf(b.ESTADO) >= 0) || String(a.INICIATIVA).localeCompare(String(b.INICIATIVA)) || Number(b.NUMERO) - Number(a.NUMERO);
          });
          return [['-', 'Sin entrega']].concat(es.map(function (e) { return [e.ID, usadas[e.ID] + ' · ' + (e.NOMBRE || ''), CERRADOS.indexOf(e.ESTADO) >= 0]; }));
        } },
        { k: 'EPICA', t: 'Épica', larga: true, buscar: 'Buscar épica', vs: function () {
          var vs = []; tareas().forEach(function (t) { if (t.EPICA && vs.indexOf(t.EPICA) < 0) vs.push(t.EPICA); });
          return vs.sort().map(function (v) { return [v, epicaFila(v)]; });
        } },
        { k: 'P', t: 'Prioridad', vs: function () { return ['!!!!', '!!!', '!!', '!'].map(function (v) { return [v, v]; }); } },
        // T0319: las que puede hacer el agente autónomo (en la tarjeta, el robot junto al ID). T1208: solo si hay alguna abierta.
        { k: 'AUTONOMA', t: 'Agente autónomo', vs: function () { return !lista(F.AUTONOMA).length && !tareas().some(function (t) { return t.AUTONOMA && CERRADOS.indexOf(t.ESTADO) < 0; }) ? [] : [['si', 'Autónomas'], ['no', 'No autónomas']]; } }
      ];
      FILTROS.forEach(function (f) { F[f.k] = lista(F[f.k]); }); // lo guardado antes de T0423, un texto
      /** T0422 · Los filtros, en una hoja que sube desde abajo (como en Entregas): las columnas, cada filtro y las cerradas, en
       *  botones. Cambian el tablero al momento; «Ver N tareas» cierra. T0423: la hoja, con atenderHoja (igual en Entregas). */
      var DIAS_OP = [7, 30, 90], ABIERTOS = {};
      function pintarFiltros() { cuenta(); if (altaVelo.classList.contains('en-hoja')) repintarHoja(altaForm, pintarHoja, ''); }
      /** Cuántas opciones hay elegidas: el número de «Filtros». Con el diseño nuevo, el periodo y las descartadas van en Hechas. */
      function cuenta() {
        var k = FILTROS.reduce(function (n, f) { return n + lista(F[f.k]).length; }, 0) + (!NUEVO && F.dias !== DIAS ? 1 : 0);
        var s = $('kb-fil-n'); s.textContent = k ? String(k) : ''; s.hidden = !k;
        $('kb-fil').title = k ? k + (k === 1 ? ' filtro puesto' : ' filtros puestos') : 'Sin filtros';
        return k;
      }
      /** T1208 · Lo elegido, debajo del buscador, con × para quitarlo. Buscando no sale: se busca en todas, sin filtros. */
      function pintarPuestos() {
        var h = F.busca ? '' : FILTROS.map(function (f) {
          var sel = lista(F[f.k]), vs = sel.length ? f.vs() : [];
          return sel.map(function (v) {
            var x = vs.filter(function (y) { return String(y[0]) === v; })[0], n = x ? x[1] : v;
            return '<button type="button" data-fuera="' + f.k + '" data-v="' + texto(v) + '" aria-label="Quitar ' + texto(f.t + ': ' + n) + '"><span>' + texto(n) + '</span>' + ICO_CERRAR + '</button>';
          }).join('');
        }).join('');
        $('kb-puestos').innerHTML = h; $('kb-puestos').hidden = !h;
      }
      $('kb-puestos').onclick = function (ev) {
        var b = ev.target.closest('[data-fuera]'); if (!b) return;
        elegirFiltro(b.getAttribute('data-fuera'), b.getAttribute('data-v'));
        (this.querySelector('button') || $('kb-fil')).focus();
      };
      /** T1208 · Las opciones de un filtro largo, con cuántas abiertas tiene cada una (con los demás filtros puestos), de más a
       *  menos. Las que no tienen ninguna, solo buscándolas. */
      function conCuantas(f) {
        var n = {};
        tareas().forEach(function (t) { if (CERRADOS.indexOf(t.ESTADO) < 0 && enFiltros(t, f.k)) { var v = t[f.k] || '-'; n[v] = (n[v] || 0) + 1; } });
        return f.vs().map(function (x, i) { return { x: [x[0], x[1], !n[x[0]], n[x[0]] || (x[2] ? 'cerrada' : 0)], n: n[x[0]] || 0, i: i }; })
          .sort(function (a, b) { return b.n - a.n || a.i - b.i; }).map(function (y) { return y.x; });
      }
      function pintarHoja() {
        var ts = tareas().filter(pasa), n = NUEVO ? ts.filter(function (t) { return CERRADOS.indexOf(t.ESTADO) < 0; }).length : ts.length;
        var dias = DIAS_OP.indexOf(DIAS) < 0 ? DIAS_OP.concat([DIAS]).sort(function (a, b) { return a - b; }) : DIAS_OP;
        if (dias.indexOf(F.dias) < 0) dias = dias.concat([F.dias]).sort(function (a, b) { return a - b; });
        var sub = FILTROS.filter(function (f) { return f.k === ABIERTOS.sub; })[0];
        altaForm.innerHTML = '<div class="en-hoja-cab">' + (sub ? '<button type="button" class="en-hoja-x" data-atras aria-label="Volver a los filtros" title="Volver a los filtros">' + ICO_ATRAS + '</button>' : '') +
          '<h2>' + (sub ? texto(sub.t) : 'Filtros') + '</h2><button type="button" class="en-hoja-x" data-cancelar-alta aria-label="Cerrar" title="Cerrar">' + ICO_CERRAR + '</button></div>' +
          (sub ? listaHoja({ k: sub.k, t: sub.t, vs: conCuantas(sub), sel: F[sub.k], buscar: sub.buscar }) :
          (NUEVO ? '' : grupoHoja({ k: 'vista', t: 'Columnas', vs: Object.keys(VISTAS).map(function (k) { return [k, VISTAS[k].titulo]; }), sel: F.vista })) +
          FILTROS.map(function (f) {
            var vs = f.vs();
            return !vs.length ? '' : f.larga ? lineaHoja({ k: f.k, t: f.t, vs: vs, sel: F[f.k] }) : grupoHoja({ k: f.k, t: f.t, vs: vs, sel: F[f.k], varias: true, sinTodas: true, abierto: ABIERTOS[f.k], buscar: f.buscar });
          }).join('') +
          (NUEVO ? '' : grupoHoja({ k: 'dias', t: 'Publicadas y descartadas', vs: dias.map(function (d) { return [d, 'Últimos ' + d + ' días']; }), sel: F.dias }))) +
          '<div class="botones"><button type="button" class="sec" data-quitar-filtros' + (cuenta() ? '' : ' disabled') + '>Quitar filtros</button>' +
          '<button type="submit" class="pri">' + (NUEVO ? (n === 1 ? 'Ver 1 abierta' : 'Ver ' + n + ' abiertas') : n === 1 ? 'Ver 1 tarea' : 'Ver ' + n + ' tareas') + '</button></div>';
      }
      function abrirHoja() {
        Object.keys(ABIERTOS).forEach(function (k) { delete ABIERTOS[k]; });
        pintarHoja();
        altaForm.onsubmit = function (ev) { ev.preventDefault(); cerrarVelo(); };
        altaVelo.classList.add('en-hoja');
        abrirVelo();
        var b = altaForm.querySelector('.en-chip[aria-pressed=true]') || altaForm.querySelector('.en-chip'); if (b) b.focus();
      }
      $('kb-fil').onclick = abrirHoja;
      atenderHoja(altaForm, altaVelo, {
        abiertos: ABIERTOS, pintar: pintarHoja,
        elegir: elegirFiltro,
        quitar: function () { FILTROS.forEach(function (f) { F[f.k] = []; }); F.dias = DIAS; guardarLocal(CLAVE + '_f', F); pintarTablero(); cuenta(); }
      });
      function elegirFiltro(k, v) {
        if (k === 'vista') F.vista = v;
        else if (k === 'dias') F.dias = Number(v);
        else {
          F[k] = elegirEn(F[k], v, true);
          // Otras iniciativas: fuera las entregas elegidas que no son suyas.
          if (k === 'INICIATIVA' && F.INICIATIVA.length) F.ENTREGA = F.ENTREGA.filter(function (id) { var e = id === '-' ? null : ctx.tablas.fila(TE, id); return !e || F.INICIATIVA.indexOf(e.INICIATIVA) >= 0; });
        }
        guardarLocal(CLAVE + '_f', F); pintarTablero(); cuenta();
      }
      $('kb-busca').value = F.busca; // T1085
      var tBusca = 0;
      $('kb-busca').addEventListener('input', function () { var v = this.value; clearTimeout(tBusca); tBusca = setTimeout(function () { F.busca = v.trim().toLowerCase(); pintarTablero(); }, 120); });

      function pasa(t) {
        if (F.busca) {
          var hay = [t.ID, t.TITULO, t.DESCRIPCION, t.EPICA, t.ENTREGA_CORTA, enManos(t), nombre(t.ASIGNADO)].join(' ').toLowerCase();
          return F.busca.split(/\s+/).every(function (p) { return hay.indexOf(p) >= 0; });
        }
        if (!enFiltros(t)) return false;
        if (NUEVO && t.ESTADO === 'Descartada' && !F.descartadas) return false; // T1102: no están hechas; buscándolas, sí salen
        if (!NUEVO && CERRADOS.indexOf(t.ESTADO) >= 0) return enPeriodo(t.FECHA_CIERRE, F.dias + 1); // T1208: con el nuevo, el periodo es de Hechas
        return true;
      }
      /** Si una tarea cumple los filtros puestos; menos: uno que no se mira (para contar cuántas tiene cada una de sus opciones). */
      function enFiltros(t, menos) {
        var en = function (k, v) { return k === menos || !F[k].length || F[k].indexOf(String(v)) >= 0; }; // T0423: cualquiera de las elegidas
        if (!en('INICIATIVA', t.INICIATIVA) || !en('ENTREGA', t.ENTREGA || '-') || !en('EPICA', t.EPICA) || !en('P', t.P) || !en('AUTONOMA', t.AUTONOMA ? 'si' : 'no')) return false;
        return menos === 'PERSONA' || !F.PERSONA.length || [t.EN_MANOS_TIPO === 'persona' ? t.EN_MANOS_DE : '', t.ASIGNADO, t.PIDE, t.REVISA].some(function (p) { return p && F.PERSONA.indexOf(String(p)) >= 0; });
      }

      /* ---------- tablero ---------- */

      /** Primero lo urgente (!!!!) y lo que vence en 7 días, después la prioridad, la fecha límite y la más antigua (como la 4.x).
       *  T0319 (decidido por Javi): lo urgente es la prioridad !!!!; la casilla Urgente ya no existe. */
      function ordenar(ts, cerradas) {
        if (cerradas) return ts.sort(function (a, b) { return String(b.FECHA_CIERRE || '').localeCompare(String(a.FECHA_CIERRE || '')) || (Date.parse(b.ESTADO_DESDE) || 0) - (Date.parse(a.ESTADO_DESDE) || 0) || String(b.ID).localeCompare(String(a.ID)); });
        var dl = function (t) { var d = dias(t.DEADLINE); return d === null ? 1e9 : d; };
        var ur = function (t) { return t.P === '!!!!' || dl(t) <= 7 ? 1 : 0; };
        var pn = function (t) { return String(t.P || '').length; };
        // T0386: las ordenadas a mano (ORDEN), antes y en su orden; las demás, debajo, con el de siempre.
        var om = function (t) { var o = ordenDe(t); return o === null ? Infinity : o; };
        return ts.sort(function (a, b) {
          return (om(a) - om(b) || 0) || (ur(b) - ur(a)) || (ur(a) ? dl(a) - dl(b) : 0) || (pn(b) - pn(a)) || (dl(a) - dl(b)) || String(a.ID).localeCompare(String(b.ID));
        });
      }
      /** El orden a mano de una tarea (null si no tiene): el que se acaba de poner aquí, hasta que llega el de la base. */
      var ORDEN_AQUI = {};
      function ordenDe(t) {
        var o = Object.prototype.hasOwnProperty.call(ORDEN_AQUI, t.ID) ? ORDEN_AQUI[t.ID] : t.ORDEN;
        return o === null || o === undefined || o === '' || isNaN(Number(o)) ? null : Number(o);
      }
      /** T1102 · Los nombres cortos de la gente (una vez por pintada). */
      var CORTOS = {};
      function corto(id) { return id ? CORTOS[id] || '' : ''; }
      function tarjeta(t, col) {
        var id = String(t.ID), m = [], x = [], varias = variasIniciativas();
        var manos = NUEVO ? quienLleva(t, corto(t.ASIGNADO)) : enManos(t);
        if (manos) m.push({ t: nombreFila(manos) });
        if (varias) m.push({ t: iniciativa(t.INICIATIVA) });
        // T1086: la entrega, la épica y la prioridad, solo en el ordenador (en el móvil, en la ficha: la fila tiene una línea).
        if (t.ENTREGA_CORTA) m.push({ t: t.ENTREGA_CORTA, ancho: 1 });
        if (t.EPICA && !NUEVO) m.push({ t: epicaFila(t.EPICA), ancho: 1 });
        if (t.P) m.push({ t: t.P, ancho: 1 });
        if (NUEVO && t.ESTADO === 'Entregada') { /* T1208: en Hechas ya se sabe que está publicada */ }
        else if (NUEVO) x.push('<div class="x tb-est">' + texto(estadoFila(t, { grupo: col.id, manos: t.EN_MANOS_TIPO === 'persona' ? corto(t.EN_MANOS_DE) || enManos(t) : enManos(t), aplazada: fechaFila(t.REVISAR_EL) })) + '</div>');
        else if (col.estados.length > 1) x.push('<div class="x"><b>' + texto(nom(t.ESTADO)) + '</b></div>');
        if (t.ESTADO === 'Necesita tu respuesta' && t.PREGUNTA) x.push('<div class="x">Pregunta: ' + texto(t.PREGUNTA) + '</div>');
        if (t.ESTADO === 'Aplazada' && t.REVISAR_EL) x.push(dias(t.REVISAR_EL) <= 0 ? '<div class="x tb-vuelve">Toca volver a mirarla</div>'   // T0924
          : NUEVO ? '' : '<div class="x">Se vuelve a mirar el ' + fechaEs(t.REVISAR_EL) + '</div>');
        // T0933: Revisar más tarde: cuándo vuelve, o que vuelve hoy.
        if (esLuego(t)) x.push('<div class="x">Vuelve el ' + texto(diaSemana(t.REVISAR_LUEGO)) + '</div>');
        else if (ESPERA.indexOf(t.ESTADO) >= 0 && dias(t.REVISAR_LUEGO) === 0) x.push('<div class="x tb-vuelve">Vuelve hoy</div>');
        // T0449: con cambios pedidos que nadie ha cogido todavía.
        if (t.CAMBIOS_PEDIDOS && (t.ESTADO === 'En cola' || t.ESTADO === 'Esperando')) x.push('<div class="x tb-cambios">Cambios pedidos</div>');
        // T1086: la fecha es el dato de la derecha («19 dic», vencida); en rojo, solo lo atrasado.
        var cerrada = CERRADOS.indexOf(t.ESTADO) >= 0, d = cerrada ? null : dias(t.DEADLINE), fecha = cerrada ? (NUEVO ? '' : t.FECHA_CIERRE) : d === null ? '' : t.DEADLINE;
        if (t._nueva) id = '';
        var pasos = PASOS[t.ESTADO] || [], puede = id && !SOLO_LEE && !t._pendiente && pasos.length;
        // T1086: con el dedo, el estado se cambia tocando su círculo (el desplegable va encima, transparente).
        var mover = TACTIL && puede ? '<select class="tb-mover" data-mover="' + texto(id) + '" aria-label="Estado de ' + texto(id) + '">' +
          [t.ESTADO].concat(pasos).map(function (e) { return '<option value="' + texto(e) + '"' + (e === t.ESTADO ? ' selected' : '') + '>' + texto(nom(e)) + '</option>'; }).join('') + '</select>' : '';
        // T1103 · Con el diseño nuevo, una por revisar se deja para mañana en un toque; deslizar la fila lo pulsa.
        var man = NUEVO && id && puedeLuego(t) && !esLuego(t);
        var linea = '<span class="id">' + (id ? texto(id) : 'Creando…') + (t.AUTONOMA ? ICO_AUTO : '') /* también en las cerradas: si no, con el filtro de autónomas no se ve en ninguna (Javi) */ + '</span>' +
          (t._pendiente ? '<span>Guardando</span>' : '') + m.map(function (y) { return '<span' + (y.ancho ? ' class="tb-ancho"' : '') + '>' + texto(y.t) + '</span>'; }).join('');
        return '<div class="card ' + cls(t.ESTADO) + '-b' + (t._pendiente ? ' guardando' : '') + (esLuego(t) ? ' tb-tarde' : '') + (NUEVO ? ' tb-a-' + aroDe(t.ESTADO) : '') + '"' + (puede && !TACTIL ? ' draggable="true"' : '') + (man ? ' data-desliza="Mañana"' : '') + ' data-id="' + texto(id) + '">' +
          '<a class="card-link" href="?s=' + texto(ctx.id.toLowerCase()) + '&amp;t=' + encodeURIComponent(id) + '" data-abrir="' + texto(id) + '">' +
          UN.fila({ imagen: '<span class="tb-aro">' + (cerrada ? UN.icono(t.ESTADO === 'Descartada' ? 'x' : 'ok') : '') + '</span>', nombre: texto(t.TITULO), linea: linea, mas: x.join(''),
            dato: cerrada && NUEVO ? horaCierre(t) : fecha ? texto(fechaFila(fecha)) : '', bajo: cerrada ? (NUEVO ? '' : 'Cerrada') : d < 0 ? 'Vencida' : d === 0 ? 'Vence hoy' : 'Vence', tono: !cerrada && d < 0 ? 'tarde' : '' }) + '</a>' + mover +
          (man ? '<button type="button" class="u-acc u-acc-fila tb-manana" data-desliza-boton data-manana="' + texto(t.ID) + '"' + (MANANA[t.ID] ? ' disabled' : '') + ' aria-label="Dejar ' + texto(t.ID) + ' para mañana">Mañana</button>' : '') + '</div>';
      }
      function pintarTablero() {
        var todas = tareas();
        pintarPuestos(); // T1208
        if (!todas.length && !leido) { tab.innerHTML = UN.esqueleto('tablero'); return; } // T0229
        if (!todas.length) { tab.innerHTML = '<p class="u-vacio kb-vacio">No ves ninguna tarea todavía. Si esperabas ver alguna, pide que te den un rol en su iniciativa.</p>'; return; }
        var lista = todas.filter(pasa);
        if (NUEVO) { pintarGrupos(lista); return; }
        tab.innerHTML = VISTAS[F.vista].cols.map(function (c) {
          var ts0 = ordenar(lista.filter(function (t) { return c.estados.indexOf(t.ESTADO) >= 0; }), CERRADOS.indexOf(c.id) >= 0);
          // T0933 · Las que se revisarán más tarde, abajo y plegadas en «Más tarde»: la cuenta es lo que toca mirar ya.
          var ts = ts0.filter(function (t) { return !esLuego(t); }), tarde = ts0.filter(esLuego);
          var htmlTarde = !tarde.length ? '' : '<div class="tb-luego"><button type="button" class="tb-luego-h" data-luego-col aria-expanded="' + (LUEGO_VER ? 'true' : 'false') + '">' +
            'Más tarde <span class="n">' + tarde.length + '</span><span class="fl"></span></button>' +
            (LUEGO_VER ? tarde.map(function (t) { return tarjeta(t, c); }).join('') : '') + '</div>';
          var pl = !!PL[c.id] && !F.busca;
          return '<section class="col' + (pl ? ' plegada' : '') + '" data-est="' + texto(c.id) + '">' +
            '<h2 class="' + cls(c.estados[0], c) + ' ch" title="' + texto(queEs(c)) + '" role="button" tabindex="0" aria-expanded="' + (pl ? 'false' : 'true') + '" data-plegar="' + texto(c.id) + '">' + texto(c.titulo) +
            '<span class="n">' + ts.length + '</span><span class="fl"></span></h2>' +
            '<div class="lista">' + (!ts.length ? (tarde.length ? '' : '<div class="vacio">Ninguna tarea con estos filtros.</div>')
              // T0466: Por publicar, agrupadas por los botones que les faltan.
              : c.estados.length === 1 && c.estados[0] === 'Aprobada' ? gruposPorPublicar(ts).map(function (g) {
                return '<div class="tb-pp" title="' + texto(g.nota) + '"><b>' + texto(g.titulo) + '</b><span>' + texto(g.nota) + '</span></div>' +
                  g.ts.map(function (t) { return tarjeta(t, c); }).join('');
              }).join('')
              : ts.map(function (t) { return tarjeta(t, c); }).join('')) + htmlTarde + '</div></section>';
        }).join('');
      }

      /* T1102 · Los cuatro grupos. De lo cerrado se enseñan las últimas y un botón con las demás: en un mes se publican cientos. */
      var CERRADAS_VER = 20, cerradasTodas = false, verPorPublicar = false; // verPorPublicar (T1208): su línea de Hechas, plegada al abrir
      function grupoEs(t) { return grupoDe(t, YO, hoyISO()); }
      /** Las tareas de un grupo, en su orden: por tramos y, en cada uno, el de siempre. */
      function ordenGrupo(ts, g) {
        return [0, 1, 2].reduce(function (r, n) {
          return r.concat(ordenar(ts.filter(function (t) { return tramoDe(t, g) === n; }), false));
        }, []);
      }
      /** T1208 · Hechas: cuánto se mira (hoy, 7 días o todas, con su cuenta), lo que falta publicar en una línea plegada (T0466: dentro,
       *  por los botones que le faltan) y lo cerrado, lo último arriba y por días. Buscando, sin periodo y todo a la vista. */
      function hechas(ts, g) {
        var fila = function (t) { return tarjeta(t, g); }, pp = ordenar(ts.filter(function (t) { return t.ESTADO === 'Aprobada'; }), false);
        var todas = ts.filter(function (t) { return t.ESTADO !== 'Aprobada'; }), de = function (p) { return todas.filter(function (t) { return enPeriodo(t.FECHA_CIERRE, p); }); };
        var cs = ordenar(F.busca ? todas : de(F.periodo), true), vistas = cerradasTodas || F.busca ? cs : cs.slice(0, CERRADAS_VER), mas = cs.length - vistas.length, dia = null;
        var abierto = verPorPublicar || !!F.busca;
        var h = F.busca ? '' : '<div class="tb-per" role="group" aria-label="Cerradas">' + [[1, 'Hoy'], [7, '7 días'], [0, 'Todas']].map(function (p) {
          return '<button type="button" data-periodo="' + p[0] + '" aria-pressed="' + (F.periodo === p[0]) + '">' + p[1] + ' <span>' + de(p[0]).length + '</span></button>'; }).join('') + '</div>';
        if (pp.length) h += '<button type="button" class="tb-luego-h tb-pub" data-por-publicar aria-expanded="' + abierto + '">Por publicar <span class="n">' + pp.length + '</span><span class="fl"></span></button>' +
          (abierto ? gruposPorPublicar(pp).map(function (x) {
            return '<div class="tb-pp" title="' + texto(x.nota) + '"><b>' + texto(x.titulo) + '</b><span>' + texto(x.nota) + '</span></div>' + x.ts.map(fila).join('');
          }).join('') : '');
        h += vistas.map(function (t) {
          var d = String(t.FECHA_CIERRE || '').slice(0, 10), tit = d === dia ? '' : '<h3 class="tb-dia">' + texto(diaTitulo(d)) + '</h3>';
          dia = d; return tit + fila(t);
        }).join('');
        if (!cs.length && !(F.busca && pp.length)) h += '<div class="vacio">' + (F.busca ? 'Ninguna tarea con lo que buscas.' : 'Nada cerrado' + (F.periodo === 1 ? ' hoy' : F.periodo ? ' en 7 días' : '') + (cuenta() ? ' con estos filtros.' : '.')) + '</div>';
        if (mas) h += '<button type="button" class="tb-otras" data-cerradas>' + (mas === 1 ? 'Ver otra' : 'Ver las otras ' + mas) + '</button>';
        if (!F.busca) h += '<button type="button" class="tb-otras" data-descartadas>' + (F.descartadas ? 'Ocultar las descartadas' : 'Ver también las descartadas') + '</button>';
        return { n: cs.length + (F.busca ? pp.length : 0), html: h };
      }
      function pintarGrupos(lista) {
        CORTOS = nombresCortos(GENTE);
        var de = { hacer: [], curso: [], espera: [], hechas: [] };
        lista.forEach(function (t) { de[grupoEs(t)].push(t); });
        tab.innerHTML = GRUPOS.map(function (g) {
          var ts = g.id === 'hechas' ? null : ordenGrupo(de[g.id], g.id), h = ts ? null : hechas(de.hechas, g), pl = !!PLG[g.id] && !F.busca;
          return '<section class="col' + (pl ? ' plegada' : '') + '" data-est="' + g.id + '">' +
            '<h2 class="ch" title="' + texto(g.que) + '" role="button" tabindex="0" aria-expanded="' + (pl ? 'false' : 'true') + '" data-plegar="' + g.id + '">' + texto(g.titulo) +
            '<span class="n">' + (h ? h.n : ts.length) + '</span><span class="fl"></span></h2>' +
            '<div class="lista">' + (h ? h.html : ts.length ? ts.map(function (t) { return tarjeta(t, g); }).join('') :
              '<div class="vacio">' + (g.id === 'espera' && !F.busca && !cuenta() ? 'Nada te espera.' : F.busca || cuenta() ? 'Ninguna tarea con estos filtros.' : 'Ninguna tarea.') + '</div>') + '</div></section>';
        }).join('');
      }

      function plegar(c) {
        if (NUEVO) { if (PLG[c]) delete PLG[c]; else PLG[c] = 1; guardarLocal(CLAVE + '_plg', PLG); pintarTablero(); return; }
        if (PL[c]) delete PL[c]; else PL[c] = 1; guardarLocal(CLAVE + '_pl', PL); pintarTablero();
      }
      var LUEGO_VER = false;   // T0933: «Más tarde» de Para revisar, plegado al abrir
      tab.addEventListener('click', function (e) {
        if (e.target.closest('[data-luego-col]')) { LUEGO_VER = !LUEGO_VER; pintarTablero(); return; }
        var man = e.target.closest('[data-manana]'); if (man) { manana(man.getAttribute('data-manana')); return; } // T1103
        if (e.target.closest('[data-cerradas]')) { cerradasTodas = true; pintarTablero(); return; } // T1102
        // T1208: lo de Hechas.
        var per = e.target.closest('[data-periodo]'), foco = '';
        if (per) { F.periodo = Number(per.getAttribute('data-periodo')); cerradasTodas = false; foco = '[data-periodo="' + F.periodo + '"]'; }
        else if (e.target.closest('[data-descartadas]')) { F.descartadas = F.descartadas ? '' : 'si'; foco = '[data-descartadas]'; }
        else if (e.target.closest('[data-por-publicar]')) { verPorPublicar = !verPorPublicar; foco = '[data-por-publicar]'; }
        if (foco) { guardarLocal(CLAVE + '_f', F); pintarTablero(); var ff = tab.querySelector(foco); if (ff) ff.focus({ preventScroll: true }); return; }
        var h = e.target.closest('[data-plegar]');
        if (h) { plegar(h.getAttribute('data-plegar')); return; }
        var a = e.target.closest('[data-abrir]');
        if (a && !(e.metaKey || e.ctrlKey || e.shiftKey)) { e.preventDefault(); abrirFicha(a.getAttribute('data-abrir')); }
      });
      tab.addEventListener('keydown', function (e) {
        var h = e.target.closest('[data-plegar]');
        if (h && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); plegar(h.getAttribute('data-plegar')); }
      });
      tab.addEventListener('change', function (e) {
        var s = e.target.closest('[data-mover]');
        if (s) mover(s.getAttribute('data-mover'), s.value);
      });
      // Arrastrar en el ordenador: la tarjeta a otra columna (en una columna con dos estados, al primero al que puede pasar)
      // o dentro de la suya, para ordenarla. En el móvil, lo mismo manteniéndola pulsada (abajo).
      var arr = '';
      /** Coge la tarjeta id: las columnas a las que puede pasar se marcan enteras, de arriba abajo; las demás se apagan. */
      function marcar(id) {
        arr = id;
        var t = tarea(id), pasos = (t && PASOS[t.ESTADO]) || [];
        tab.classList.add('kb-arrastre');
        [].forEach.call(tab.querySelectorAll('.col'), function (x) {
          var col = columna(x.getAttribute('data-est'));
          var suya = col && t && esDe(t, col), puede = col && !suya && aDonde(col).some(function (e) { return pasos.indexOf(e) >= 0; });
          x.classList.add(suya ? 'kb-suya' : puede ? 'kb-puede' : 'kb-no');
          if (suya && ORDENA && (NUEVO ? CERRADOS.indexOf(t.ESTADO) : CERRADOS.indexOf(col.estados[0])) < 0) x.classList.add('kb-ordena');
        });
      }
      function desmarcar() {
        arr = ''; tab.classList.remove('kb-arrastre'); hueco(null);
        [].forEach.call(tab.querySelectorAll('.arrastrando,.kb-cogida,.destino,.kb-suya,.kb-puede,.kb-no,.kb-ordena'), function (x) {
          x.classList.remove('arrastrando', 'kb-cogida', 'destino', 'kb-suya', 'kb-puede', 'kb-no', 'kb-ordena'); });
      }
      /** Dónde caería la tarjeta cogida si se suelta sobre elem a la altura y, y lo marca: { o: su columna, antes } para ordenarla,
       *  { c: columna } para pasarla a otro estado, o null si ahí no se puede. */
      function apuntar(elem, y) {
        var o = arr && elem && elem.closest && elem.closest('.col.kb-ordena');
        var c = !o && arr && elem && elem.closest && elem.closest('.col.kb-puede');
        [].forEach.call(tab.querySelectorAll('.destino'), function (x) { if (x !== c) x.classList.remove('destino'); });
        if (o) { var ab = debajo(o, y); hueco(o, ab); return { o: o, antes: ab }; }
        hueco(null);
        if (c) { c.classList.add('destino'); return { c: c }; }
        return null;
      }
      function soltar(id, d) {
        if (!d) return;
        if (d.o) { colocar(id, columna(d.o.getAttribute('data-est')), d.antes ? d.antes.getAttribute('data-id') : null); return; }
        var t = tarea(id), col = columna(d.c.getAttribute('data-est'));
        if (!t || !col || esDe(t, col)) return;
        var a = aDonde(col).filter(function (x) { return (PASOS[t.ESTADO] || []).indexOf(x) >= 0; })[0];
        mover(id, a || aDonde(col)[0]);
      }
      tab.addEventListener('dragstart', function (e) {
        var c = e.target.closest && e.target.closest('.card[draggable]');
        if (!c) return;
        marcar(c.getAttribute('data-id')); c.classList.add('arrastrando');
        try { e.dataTransfer.setData('text/plain', arr); e.dataTransfer.effectAllowed = 'move'; } catch (x) { /* el navegador no lo admite: se sigue igual */ }
      });
      tab.addEventListener('dragend', desmarcar);
      /** T1102 · ¿Está esa tarea en esa columna (o grupo)? Y a qué estados lleva soltar algo en ella. */
      function esDe(t, col) { return NUEVO ? grupoEs(t) === col.id : col.estados.indexOf(t.ESTADO) >= 0; }
      function aDonde(col) { return NUEVO ? col.a : col.estados; }
      function columna(id) { return (NUEVO ? GRUPOS : VISTAS[F.vista].cols).filter(function (x) { return x.id === id; })[0]; }
      /** Dónde caería al soltarla en su columna: la tarjeta de debajo (null, al final). Se marca con una raya. */
      function debajo(c, y) {
        var cs = [].filter.call(c.querySelectorAll('.card[data-id]'), function (x) { return x.getAttribute('data-id') !== arr; });
        for (var i = 0; i < cs.length; i++) { var r = cs[i].getBoundingClientRect(); if (y < r.top + r.height / 2) return cs[i]; }
        return null;
      }
      function hueco(c, antes) {
        [].forEach.call(tab.querySelectorAll('.kb-antes,.kb-al-final'), function (x) { x.classList.remove('kb-antes', 'kb-al-final'); });
        if (!c) return;
        if (antes) antes.classList.add('kb-antes'); else c.querySelector('.lista').classList.add('kb-al-final');
      }
      tab.addEventListener('dragover', function (e) { if (arr && apuntar(e.target, e.clientY)) e.preventDefault(); });
      tab.addEventListener('drop', function (e) {
        var d = arr && apuntar(e.target, e.clientY);
        if (!d) return;
        e.preventDefault();
        var id = arr; desmarcar();
        soltar(id, d);
      });

      // T0386: en el móvil (el navegador no arrastra con el dedo), mantener pulsada una tarjeta medio segundo la coge: con el dedo
      // se lleva dentro de su columna, para ordenarla, o a otra a la que pueda pasar, como en el ordenador. Cerca del borde de
      // arriba o de abajo, la página se desplaza sola. Si el dedo se mueve antes de cogerla, es desplazarse, como siempre.
      var toque = null;
      function desplazable(x) {
        for (; x && x !== document.documentElement; x = x.parentElement) { // en el móvil, el body
          var o = getComputedStyle(x).overflowY;
          if ((o === 'auto' || o === 'scroll') && x.scrollHeight > x.clientHeight) return x;
        }
        return document.scrollingElement || document.documentElement;
      }
      function rodar() {
        if (!toque || !toque.cogida) return;
        var h = window.innerHeight, v = toque.y < 80 ? -(80 - toque.y) / 4 : toque.y > h - 80 ? (toque.y - (h - 80)) / 4 : 0;
        if (v) { toque.rueda.scrollTop += v; apuntar(document.elementFromPoint(toque.x, toque.y), toque.y); }
        toque.raf = requestAnimationFrame(rodar);
      }
      function coger() {
        if (!toque) return;
        toque.cogida = true;
        marcar(toque.id);
        toque.card.classList.add('arrastrando', 'kb-cogida');
        try { if (navigator.vibrate) navigator.vibrate(12); } catch (e) { /* el navegador no lo admite: se sigue igual */ }
        toque.rueda = desplazable(tab);
        toque.raf = requestAnimationFrame(rodar);
      }
      function soltarToque(e) {
        if (!toque) return;
        var tq = toque; toque = null;
        clearTimeout(tq.tm); if (tq.raf) cancelAnimationFrame(tq.raf);
        if (!tq.cogida) return;
        if (e.cancelable) e.preventDefault(); // que al soltarla no se abra la ficha
        var d = e.type === 'touchend' ? apuntar(document.elementFromPoint(tq.x, tq.y), tq.y) : null, id = arr;
        desmarcar();
        soltar(id, d);
      }
      if (TACTIL && !SOLO_LEE) {
        tab.addEventListener('touchstart', function (e) {
          var c = e.target.closest && e.target.closest('.card[data-id]');
          if (!c || e.touches.length !== 1 || e.target.closest('select')) return;
          var id = c.getAttribute('data-id'), t = id && tarea(id);
          if (!t || t._pendiente || !(PASOS[t.ESTADO] || []).length) return;
          var p = e.touches[0];
          toque = { id: id, card: c, x: p.clientX, y: p.clientY, x0: p.clientX, y0: p.clientY, cogida: false };
          toque.tm = setTimeout(coger, 450);
        }, { passive: true });
        tab.addEventListener('touchmove', function (e) {
          if (!toque) return;
          var p = e.touches[0];
          if (!toque.cogida) { if (Math.abs(p.clientX - toque.x0) > 8 || Math.abs(p.clientY - toque.y0) > 8) { clearTimeout(toque.tm); toque = null; } return; }
          e.preventDefault();
          toque.x = p.clientX; toque.y = p.clientY;
          apuntar(document.elementFromPoint(p.clientX, p.clientY), p.clientY);
        }, { passive: false });
        tab.addEventListener('touchend', soltarToque);
        tab.addEventListener('touchcancel', soltarToque);
        tab.addEventListener('contextmenu', function (e) { if (toque) e.preventDefault(); }); // el menú de mantener pulsado un enlace
      }

      /* ---------- ordenar a mano en su columna (al momento en la pantalla; ordenar_tareas, por detrás) ---------- */

      /** Pone la tarea id justo encima de la tarea «antes» de su columna (null: al final de las que se ven). Numera de arriba abajo
       *  las que hace falta (hasta ella y las ya ordenadas a mano), contando también las que ocultan los filtros; las de debajo, como siempre. */
      function colocar(id, col, antes) {
        var t = tarea(id);
        if (!t || !col || id === antes) return;
        // T1102: en un grupo se ordena dentro de su tramo; soltada en uno de más abajo, al final del suyo; en uno de más arriba, al principio.
        var tramo = NUEVO ? tramoDe(t, col.id) : 0, otra = NUEVO && antes ? tarea(antes) : null;
        if (otra && tramoDe(otra, col.id) !== tramo) { antes = tramoDe(otra, col.id) > tramo ? null : (ordenGrupo(tareas().filter(function (x) { return pasa(x) && esDe(x, col) && String(x.ID) !== id && tramoDe(x, col.id) === tramo; }), col.id)[0] || {}).ID || null; }
        var todas = ordenar(tareas().filter(function (x) { return esDe(x, col) && (!NUEVO || tramoDe(x, col.id) === tramo) && String(x.ID) !== id; }), false);
        var vistas = todas.filter(pasa), i;
        if (antes) i = todas.map(function (x) { return String(x.ID); }).indexOf(antes);
        else i = vistas.length ? todas.indexOf(vistas[vistas.length - 1]) + 1 : 0;
        if (i < 0) return;
        todas.splice(i, 0, t);
        var hasta = i;
        todas.forEach(function (x, k) { if (ordenDe(x) !== null) hasta = Math.max(hasta, k); });
        var cambios = [];
        for (var k = 0; k <= hasta; k++) {
          if (ordenDe(todas[k]) !== k + 1) cambios.push({ tarea: String(todas[k].ID), orden: k + 1 });
        }
        if (!cambios.length) return;
        cambios.forEach(function (c) { ORDEN_AQUI[c.tarea] = c.orden; });
        pintarTablero();
        ctx.llamar('ordenar_tareas', [{ orden: cambios }]).then(function () {
          return ctx.tablas.refrescar([T], true);
        }, function (e) {
          if (ctx.abierta()) ctx.aviso('No se ha podido guardar el orden: ' + String(e.message).replace(/^\w+:\s*/, ''));
          return ctx.tablas.refrescar([T], true);
        }).catch(function () { /* ya se pondrá al día en la siguiente */ }).then(function () {
          cambios.forEach(function (c) { if (ORDEN_AQUI[c.tarea] === c.orden) delete ORDEN_AQUI[c.tarea]; });
          if (ctx.abierta()) pintarTablero();
        });
      }

      /* ---------- mover (al momento en la pantalla; mover_tarea, por detrás) ---------- */

      /** Lo que pide la base para pasar a ese estado: '' si nada. */
      function pide(de, a) {
        return a === 'Bloqueada' ? 'bloqueo' : a === 'Necesita tu respuesta' ? 'pregunta' : a === 'Aplazada' ? 'aplazar' : a === 'Descartada' ? 'descartar' :
          a === 'Maqueta para ver' ? 'maqueta' :   // T0957: el enlace y qué decidir (con lo que ya tenga)
          (de === 'Para revisar' || de === 'Aprobada') && a === 'En cola' ? 'cambios' : '';
      }
      function mover(id, nuevo) {
        var t = tarea(id);
        if (!t || t.ESTADO === nuevo) return;
        if ((PASOS[t.ESTADO] || []).indexOf(nuevo) < 0) {
          ctx.aviso(CERRADOS.indexOf(t.ESTADO) >= 0 ? id + ' está ' + t.ESTADO.toLowerCase() + ': no se reabre. Si hace falta más, crea otra que espere a esta.' :
            'De ' + nom(t.ESTADO) + ' no se pasa a ' + nom(nuevo) + (PASOS[t.ESTADO] ? ': puede ir a ' + PASOS[t.ESTADO].map(nom).join(', ') + '.' : '.'));
          pintarTablero(); if (abiertaId) pintarFicha(); return;
        }
        // T0440: a Por publicar se llega con Aprobar (mira y fusiona su PR): se abre la ficha y se mira la PR.
        if (t.ESTADO === 'Para revisar' && nuevo === 'Aprobada') {
          pintarTablero();
          if (abiertaId !== id) abrirFicha(id); else pintarFicha();
          pedirAprobar(id, true);
          return;
        }
        // T0462: una de Chat o Cowork sin qué mirar lo pide al pasar a Para revisar (la base no la deja pasar sin él).
        var q = faltaQueMirar(t, nuevo) ? 'quemirar' : pide(t.ESTADO, nuevo);
        if (q) { pedirDatos(t, nuevo, q); pintarTablero(); if (abiertaId) pintarFicha(); return; }
        enviar(t, nuevo, {});
      }
      /** T0462 · Las de Chat y Cowork no pasan a Para revisar sin QUE_MIRAR: se pide en la ventanita, como el motivo. */
      function faltaQueMirar(t, nuevo) {
        return nuevo === 'Para revisar' && SIN_CODIGO.indexOf(t.HERRAMIENTA) >= 0 && !String(t.QUE_MIRAR || '').trim();
      }
      function enviar(t, nuevo, x) {
        var id = String(t.ID), args = { tarea: id, estado: nuevo }, local = { ESTADO: nuevo };
        ['motivo', 'motivo_bloqueo', 'pregunta', 'revisar_el'].forEach(function (k) { if (x[k]) { args[k] = x[k]; local[k.toUpperCase()] = x[k]; } });
        ctx.tablas.actualizar(T, id, local, { fn: 'mover_tarea', args: [args] }).then(function (r) {
          if (ctx.abierta() && typeof r === 'string' && r !== nuevo) ctx.aviso(id + ' ha pasado a ' + r + (r === 'Entregada' ? ': no había nada que publicar (queda Publicada).' : '.'));
          return alDia(id);
        }, function () { /* ya avisa la capa de tablas */ });
      }
      /** Tras escribir: el tablero (en manos de, lo que la base mueve sola) y, si está abierta, la bitácora de esa tarea. */
      function alDia(id) {
        var ps = [ctx.tablas.refrescar([T, TD], true)];
        if (id && abiertaId === id) ps.push(bitacora(id, true));
        return Promise.all(ps).catch(function () { /* ya se pondrá al día en la siguiente */ });
      }

      /** La ventanita con lo que pide el estado: motivo del bloqueo, pregunta, fecha, motivo. */
      function pedirDatos(t, nuevo, q) {
        var id = String(t.ID), h = '';
        var tit = { bloqueo: 'Bloquear ' + id, pregunta: 'Preguntar a quien la pidió', aplazar: 'Aplazar ' + id, descartar: 'Descartar ' + id, cambios: 'Pedir cambios en ' + id, quemirar: 'Qué mirar en ' + id, maqueta: 'Maqueta de ' + id }[q];
        var ayuda = { bloqueo: 'Pasa a Bloqueada: la mueve alguien de fuera o algo técnico.', pregunta: 'Pasa a Necesita tu respuesta, en manos de ' + (nombre(t.PIDE) || 'quien la pidió') + '.',
          aplazar: 'Nadie la mueve hasta esa fecha; entonces se decide.', descartar: 'Se cierra y no se reabre. Las que la esperan dejan de esperarla.',
          cambios: AYUDA_CAMBIOS, quemirar: 'Pasa a Para revisar. Di qué tiene que mirar quien la revisa: qué partes son nuevas, qué decisión espera.',
          maqueta: 'Pasa a Maqueta para ver, en manos de ' + (nombre(t.PIDE) || 'quien la pidió') + ', que contesta en la sesión de la tarea.' }[q];
        if (q === 'bloqueo') h = '<div class="campo"><label class="lab" for="tb-d-mb">Por qué</label><select id="tb-d-mb" required><option value="">Elige…</option>' +
          MOTIVOS_BLOQUEO.map(function (m) { return '<option>' + texto(m) + '</option>'; }).join('') + '</select></div>' +
          '<div class="campo"><label class="lab" for="tb-d-mo">Qué pasa <span class="opc">(opcional)</span></label><textarea id="tb-d-mo" rows="2"></textarea></div>';
        if (q === 'pregunta') h = '<div class="campo"><label class="lab" for="tb-d-pr">La pregunta, concreta</label><textarea id="tb-d-pr" rows="3" required></textarea></div>';
        if (q === 'aplazar') h = '<div class="campo"><label class="lab" for="tb-d-re">Se vuelve a mirar el</label><input type="date" id="tb-d-re" min="' + hoyISO() + '" required></div>' +
          '<div class="campo"><label class="lab" for="tb-d-mo">Por qué <span class="opc">(opcional)</span></label><textarea id="tb-d-mo" rows="2"></textarea></div>';
        if (q === 'descartar') h = '<div class="campo"><label class="lab" for="tb-d-mo">Por qué se descarta</label><textarea id="tb-d-mo" rows="3" required></textarea></div>';
        if (q === 'quemirar') h = '<div class="campo"><label class="lab" for="tb-d-qm">Qué mirar</label><textarea id="tb-d-qm" rows="4" required ' +
          'placeholder="1) El apartado 3 es nuevo.&#10;2) Decide si va el precio."></textarea></div>';
        if (q === 'maqueta') h = '<div class="campo"><label class="lab" for="tb-d-mq">El enlace a la maqueta</label><input type="url" id="tb-d-mq" required ' +
          'placeholder="https://claude.ai/artifact/…" value="' + texto(t.MAQUETA || '') + '"></div><div class="campo"><label class="lab" for="tb-d-qm">Qué hay que decidir</label>' +
          '<textarea id="tb-d-qm" rows="3" required placeholder="Decides: arriba o abajo (la mía, abajo).">' + texto(t.QUE_MIRAR || '') + '</textarea></div>';
        if (q === 'cambios') h = '<div class="campo"><label class="lab" for="tb-d-ca">Qué hay que cambiar</label><textarea id="tb-d-ca" rows="4" required></textarea></div>';
        altaForm.innerHTML = '<h2>' + texto(tit) + '</h2><p class="u-nota">' + texto(ayuda) + '</p><div class="edit">' + h + '</div><div id="alta-error" role="alert"></div>' +
          '<div class="botones"><button type="button" class="sec" data-cancelar-alta>Cancelar</button><button type="submit" class="pri">' + texto(q === 'cambios' ? 'Pedir cambios' : 'Pasar a ' + nuevo) + '</button></div>';
        abrirVelo();
        altaForm.onsubmit = function (e) {
          e.preventDefault();
          var v = function (i) { var x = altaForm.querySelector('#' + i); return x ? x.value.trim() : ''; };
          var x = { motivo_bloqueo: v('tb-d-mb'), pregunta: v('tb-d-pr'), revisar_el: v('tb-d-re'), motivo: v('tb-d-mo') };
          var mal = q === 'bloqueo' && !x.motivo_bloqueo ? 'Elige por qué está bloqueada.' : q === 'pregunta' && !x.pregunta ? 'Escribe la pregunta.' :
            q === 'aplazar' && !x.revisar_el ? 'Pon la fecha en que se vuelve a mirar.' : q === 'aplazar' && x.revisar_el < hoyISO() ? 'La fecha ya ha pasado.' :
            q === 'descartar' && !x.motivo ? 'Di por qué se descarta.' : q === 'cambios' && !v('tb-d-ca') ? 'Di qué hay que cambiar.' : q === 'quemirar' && !v('tb-d-qm') ? 'Di qué tiene que mirar quien la revisa.' :
            q === 'maqueta' && !/^https?:\/\/\S+$/.test(v('tb-d-mq')) ? 'Pega el enlace a la maqueta.' : q === 'maqueta' && !v('tb-d-qm') ? 'Di qué hay que decidir.' : '';
          if (mal) { var er = altaForm.querySelector('#alta-error'); er.textContent = mal; er.style.display = 'block'; return; }
          cerrarVelo();
          if (q === 'cambios') pedirCambios(String(t.ID), v('tb-d-ca'));
          else if (q === 'quemirar') guardarYEnviar(t, nuevo, { QUE_MIRAR: v('tb-d-qm') });
          else if (q === 'maqueta') guardarYEnviar(t, nuevo, { MAQUETA: v('tb-d-mq'), QUE_MIRAR: v('tb-d-qm') });
          else enviar(t, nuevo, x);
        };
      }
      /** T0462 · Primero el qué mirar y, guardado, el estado (si no se guarda, no se mueve). */
      function guardarYEnviar(t, nuevo, cambios) {
        var id = String(t.ID), antes = {};
        Object.keys(cambios).forEach(function (k) { antes[k] = t[k] == null ? '' : t[k]; });
        ctx.tablas.actualizar(T, id, cambios, { fn: 'tablasActualizar', args: ['TAREAS', id, cambios, { antes: antes }] })
          .then(function () { enviar(tarea(id) || t, nuevo, {}); }, function () { /* ya avisa la capa de tablas */ });
      }
      function abrirVelo() {
        altaVelo.classList.add('abierto');
        document.documentElement.classList.add('fv-abierta');
        var p = altaForm.querySelector('input,textarea,select'); if (p) p.focus();
      }
      function cerrarVelo() { altaVelo.classList.remove('abierto', 'en-hoja'); if (!abiertaId) document.documentElement.classList.remove('fv-abierta'); altaForm.onsubmit = null; }
      altaVelo.addEventListener('click', function (e) { if (e.target === altaVelo || e.target.closest('[data-cancelar-alta]')) cerrarVelo(); });
      altaVelo.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); cerrarVelo(); } });

      /* ---------- formulario: crear y editar ---------- */

      function opciones(vs, v, vacio) {
        return (vacio !== false ? '<option value="">' + texto(vacio || 'Elige…') + '</option>' : '') +
          vs.map(function (x) { return '<option value="' + texto(x[0]) + '"' + (x[0] === v ? ' selected' : '') + '>' + texto(x[1]) + '</option>'; }).join('');
      }
      /** T0420: las épicas que ya tienen las tareas (y v, si es otra), por orden, para un desplegable. */
      var OTRA = '__otra';
      function epicasCon(v) {
        var ep = []; tareas().forEach(function (x) { if (x.EPICA && ep.indexOf(x.EPICA) < 0) ep.push(x.EPICA); });
        if (v && v !== OTRA && ep.indexOf(v) < 0) ep.push(v);
        return ep.sort().map(function (e) { return [e, e]; });
      }
      function gentes() { return Object.keys(GENTE).map(function (k) { return [k, GENTE[k]]; }).sort(function (a, b) { return a[1].localeCompare(b[1]); }); }
      function entregasDe(ini) {
        // T0417: a una entrega Entregada o Descartada no se le añaden tareas (lo dice la base).
        return ctx.tablas.filas(TE).filter(function (e) { return e.INICIATIVA === ini && e.ESTADO !== 'Entregada' && e.ESTADO !== 'Descartada'; })
          .map(function (e) { var i = ctx.tablas.fila(TI, ini); return [e.ID, ((i && i.INICIAL) || '') + e.NUMERO + ' · ' + (e.NOMBRE || '')]; });
      }
      function chipDep(x) {
        var t = tarea(x);
        return '<span class="chip" data-dep="' + texto(x) + '"><span>' + texto(x + (t ? ' · ' + t.TITULO : '')) + '</span><button type="button" class="quitar" aria-label="Quitar ' + texto(x) + '" data-quitar-dep="' + texto(x) + '">×</button></span>';
      }
      function campo(n, lab, h, opc, ayuda) {
        return '<div class="campo" data-cambiando="' + n + '"><label class="lab" for="tb-f-' + n + '">' + texto(lab) + (opc ? ' <span class="opc">(opcional)</span>' : '') + '</label>' + h +
          (ayuda ? '<div class="ayuda">' + ayuda + '</div>' : '') + '</div>';
      }
      /** Los campos de la tarea t (o de una nueva, con t = valores por defecto). */
      function htmlCampos(t, nueva) {
        var ini = t.INICIATIVA;
        var deps = nueva ? (t._deps || []) : esperaA(String(t.ID));
        var cand = tareas().filter(function (x) { return CERRADOS.indexOf(x.ESTADO) < 0 && !x._nueva && String(x.ID) !== String(t.ID || ''); })
          .sort(function (a, b) { return String(b.ID).localeCompare(String(a.ID)); });
        var val = function (k) { return t[k] == null ? '' : String(t[k]); };
        return campo('TITULO', 'Título', '<input type="text" id="tb-f-TITULO" value="' + texto(val('TITULO')) + '" required autocomplete="off" data-limite="60">', false,
            '<span class="contador" data-cuenta="tb-f-TITULO">' + val('TITULO').length + ' / 60</span> · Empieza por un verbo y di qué se entrega.') +
          campo('DESCRIPCION', 'Qué hay que hacer', '<textarea id="tb-f-DESCRIPCION" rows="4" required>' + texto(val('DESCRIPCION')) + '</textarea>', false, 'Tal cual lo pide quien lo pide.') +
          (nueva ? campo('CRITERIO', 'Está bien hecho cuando…', '<textarea id="tb-f-CRITERIO" rows="2" placeholder="Qué tiene que pasar, con un caso."></textarea>', true,
            'Si lo sabes, di cuándo daremos la tarea por buena. Si lo dejas vacío, la tarea se crea igual y Claude lo escribe al empezarla.') : '') +
          campo('INICIATIVA', 'Iniciativa', '<select id="tb-f-INICIATIVA" required>' + opciones(ctx.tablas.filas(TI).map(function (i) { return [i.ID, i.NOMBRE || i.ID]; }), ini) + '</select>') +
          campo('ENTREGA', 'Entrega', '<select id="tb-f-ENTREGA">' + opciones(entregasDe(ini), val('ENTREGA'), 'Sin entrega') + '</select>', true) +
          campo('EPICA', 'Épica', '<select id="tb-f-EPICA">' + opciones(epicasCon(val('EPICA')), val('EPICA'), 'Sin épica') + '<option value="' + OTRA + '">Otra épica…</option></select>' +
            '<input type="text" id="tb-f-EPICA-nueva" autocomplete="off" placeholder="Nombre de la épica nueva" aria-label="Épica nueva" hidden>' +
            (nueva ? '<div class="ayuda" id="tb-f-EPICA-sug" hidden>La que más llevan las tareas de esta entrega. Puedes cambiarla.</div>' : ''), true) +
          campo('ASIGNADO', 'Asignada a', '<select id="tb-f-ASIGNADO" required>' + opciones(gentes(), val('ASIGNADO')) + '</select>') +
          campo('REVISA', 'La revisa', '<select id="tb-f-REVISA">' + opciones(gentes(), val('REVISA'), nueva ? 'La misma persona' : 'Elige…') + '</select>', nueva) +
          campo('P', 'Prioridad', '<select id="tb-f-P" required>' + opciones(['!!!!', '!!!', '!!', '!'].map(function (x) { return [x, x]; }), val('P'), nueva ? 'Elige…' : false) + '</select>') +
          campo('T', 'Tamaño', '<select id="tb-f-T" required>' + opciones(['XS', 'S', 'M', 'L', 'XL'].map(function (x) { return [x, x]; }), val('T'), nueva ? 'Elige…' : false) + '</select>') +
          campo('DEADLINE', 'Fecha límite', '<input type="date" id="tb-f-DEADLINE" value="' + texto(val('DEADLINE')) + '">', true) +
          campo('DISPONIBLE_DESDE', 'No empezar antes del', '<input type="date" id="tb-f-DISPONIBLE_DESDE" value="' + texto(val('DISPONIBLE_DESDE')) + '">', true, 'Hasta ese día espera, y luego pasa sola a la cola.') +
          campo('DEPENDE', 'Espera a', '<div class="deps" data-deps="' + texto(deps.join(',')) + '">' + deps.map(chipDep).join('') + '</div>' +
            '<select id="tb-f-DEPENDE" data-anadir-dep><option value="">Añadir una tarea…</option>' + cand.map(function (x) { return '<option value="' + texto(x.ID) + '">' + texto(x.ID + ' · ' + x.TITULO) + '</option>'; }).join('') + '</select>', true,
            'Mientras alguna no esté entregada o descartada, esta espera.') +
          campo('HERRAMIENTA', 'Herramienta', '<select id="tb-f-HERRAMIENTA">' + opciones(HERRAMIENTAS.map(function (x) { return [x, x]; }), val('HERRAMIENTA'), 'Sin decidir') + '</select>', true) +
          '<div class="campo"><label><input type="checkbox" id="tb-f-AUTONOMA"' + (t.AUTONOMA ? ' checked' : '') + '> La puede hacer sola el agente autónomo</label>' +
          '<div class="ayuda">La coge la acción «Autónomo» cuando está En cola.</div></div>' +
          campo('DOCUMENTOS_RELEVANTES', 'Documentos', '<textarea id="tb-f-DOCUMENTOS_RELEVANTES" rows="3">' + texto(val('DOCUMENTOS_RELEVANTES')) + '</textarea>', true, 'Uno por línea: «Nombre: enlace».') +
          (nueva ? '' : campo('CONCLUSIONES', 'Conclusiones', '<textarea id="tb-f-CONCLUSIONES" rows="3">' + texto(val('CONCLUSIONES')) + '</textarea>', true)) +
          '<div class="campo"><label><input type="checkbox" id="tb-f-PUBLICAR"' + (t.PUBLICAR ? ' checked' : '') + '> Al aprobarla, hay que publicarla o enviarla</label>' +
          '<div class="ayuda">Si no, al aprobarla pasa sola a Publicada.</div></div>';
      }
      /** T0074: en Nueva tarea, la épica de la entrega elegida, si quien crea la tarea no ha elegido otra. */
      function sugerirEpica(f) {
        var s = f.querySelector('#tb-f-EPICA'), a = f.querySelector('#tb-f-EPICA-sug');
        if (!s || !a) return;
        var antes = s.getAttribute('data-sugerida') || '';
        if (s.value && s.value !== antes) return; // la ha elegido quien la crea (o viene del filtro): no se toca
        var v = epicaSugerida(tareas(), f.querySelector('#tb-f-ENTREGA').value); // está en el desplegable: sale de las mismas tareas
        s.value = v;
        s.setAttribute('data-sugerida', v);
        a.hidden = !v;
      }
      /** Contador del título, entregas según la iniciativa, la épica sugerida y «espera a». */
      function vivo(f) {
        f.addEventListener('input', function (e) {
          var l = e.target.getAttribute && e.target.getAttribute('data-limite');
          if (!l) return;
          var k = f.querySelector('[data-cuenta="' + e.target.id + '"]'), n = e.target.value.trim().replace(/\.+$/, '').length;
          k.textContent = n + ' / ' + l; k.classList.toggle('mal', n > Number(l));
        });
        f.addEventListener('change', function (e) {
          if (e.target.id === 'tb-f-INICIATIVA') { f.querySelector('#tb-f-ENTREGA').innerHTML = opciones(entregasDe(e.target.value), '', 'Sin entrega'); sugerirEpica(f); return; }
          if (e.target.id === 'tb-f-ENTREGA') { sugerirEpica(f); return; }
          if (e.target.id === 'tb-f-EPICA') { var sg = f.querySelector('#tb-f-EPICA-sug'); if (sg) sg.hidden = true; var en = f.querySelector('#tb-f-EPICA-nueva'); en.hidden = e.target.value !== OTRA; if (!en.hidden) en.focus(); return; }
          if (!e.target.hasAttribute('data-anadir-dep') || !e.target.value) return;
          var d = f.querySelector('[data-deps]'), ya = d.getAttribute('data-deps') ? d.getAttribute('data-deps').split(',') : [];
          if (ya.indexOf(e.target.value) < 0) { ya.push(e.target.value); d.setAttribute('data-deps', ya.join(',')); d.insertAdjacentHTML('beforeend', chipDep(e.target.value)); }
          e.target.value = '';
        });
        f.addEventListener('click', function (e) {
          var q = e.target.closest('[data-quitar-dep]');
          if (!q) return;
          var d = f.querySelector('[data-deps]'), x = q.getAttribute('data-quitar-dep');
          d.setAttribute('data-deps', d.getAttribute('data-deps').split(',').filter(function (y) { return y && y !== x; }).join(','));
          q.closest('[data-dep]').remove();
        });
      }
      var COLS = ['TITULO', 'DESCRIPCION', 'INICIATIVA', 'ENTREGA', 'EPICA', 'ASIGNADO', 'REVISA', 'P', 'T', 'DEADLINE', 'DISPONIBLE_DESDE', 'HERRAMIENTA', 'DOCUMENTOS_RELEVANTES', 'CONCLUSIONES', 'CRITERIO'];
      /** Lo que hay en el formulario: { valores: { COLUMNA: valor }, deps: [IDs] , mal: [avisos] }. */
      function leerForm(f) {
        var o = {}, mal = [];
        COLS.forEach(function (n) { var x = f.querySelector('#tb-f-' + n); if (x) o[n] = n === 'TITULO' ? x.value.trim().replace(/\.+$/, '') : x.value.trim(); });
        if (o.EPICA === OTRA) { var en = f.querySelector('#tb-f-EPICA-nueva'); o.EPICA = en ? en.value.trim().toUpperCase() : ''; }
        o.PUBLICAR = f.querySelector('#tb-f-PUBLICAR').checked;
        o.AUTONOMA = f.querySelector('#tb-f-AUTONOMA').checked;
        var d = f.querySelector('[data-deps]'), deps = d && d.getAttribute('data-deps') ? d.getAttribute('data-deps').split(',').filter(String) : [];
        if (!o.TITULO) mal.push('Título: falta.');
        else if (o.TITULO.length > 60) mal.push('Título: pasa de 60 caracteres.');
        if (!o.DESCRIPCION) mal.push('Qué hay que hacer: falta.');
        if (!o.INICIATIVA) mal.push('Iniciativa: falta.');
        if (!o.ASIGNADO) mal.push('Asignada a: falta.');
        if (!o.P) mal.push('Prioridad: falta.');
        if (!o.T) mal.push('Tamaño: falta.');
        return { valores: o, deps: deps, mal: mal };
      }
      /** Las dependencias de id: las que faltan se crean y las que sobran se quitan → cuántas no se han podido (T1231). */
      function guardarDeps(id, deps) {
        var ya = ctx.tablas.filas(TD).filter(function (d) { return d.TAREA === id; });
        var ps = deps.filter(function (x) { return !ya.some(function (d) { return d.DE === x; }); }).map(function (x) { return ctx.tablas.crear(TD, { TAREA: id, DE: x }); })
          .concat(ya.filter(function (d) { return deps.indexOf(d.DE) < 0; }).map(function (d) { return ctx.tablas.borrar(TD, d.ID); }));
        return Promise.all(ps.map(function (p) { return p.then(function () { return 0; }, function () { return 1; }); })).then(function (r) { return r.reduce(function (a, b) { return a + b; }, 0); });
      }
      function guardada(id, sin) { return id + (sin ? ' guardada, pero no todo lo de «Espera a»: míralo y vuelve a ponerlo.' : ' guardada.'); }

      function abrirAlta() {
        // T0423: con una sola opción elegida en un filtro, la tarea nueva la lleva. T0074: prioridad, tamaño y asignada no vienen
        // puestas (se eligen, para que nadie deje un !! o una S sin pensarlo); la épica, la de la entrega si no hay filtro.
        var una = function (k) { return F[k].length === 1 && F[k][0] !== '-' ? F[k][0] : ''; };
        var dflt = { INICIATIVA: una('INICIATIVA') || (ctx.tablas.fila(TI, 'UTILO') ? 'UTILO' : ((ctx.tablas.filas(TI)[0] || {}).ID || '')), ENTREGA: una('ENTREGA'),
          EPICA: una('EPICA'), P: una('P'), PUBLICAR: false };
        altaForm.innerHTML = '<h2>Nueva tarea</h2><div class="edit">' + htmlCampos(dflt, true) + '</div><div id="alta-error" role="alert"></div>' +
          '<div class="botones"><button type="button" class="sec" data-cancelar-alta>Cancelar</button><button type="submit" class="pri">Crear tarea</button></div>';
        sugerirEpica(altaForm);
        abrirVelo();
        altaForm.onsubmit = function (e) {
          e.preventDefault();
          var r = leerForm(altaForm), er = altaForm.querySelector('#alta-error');
          if (r.mal.length) { er.textContent = r.mal.join(' '); er.style.display = 'block'; return; }
          var v = {};
          r.valores.DESCRIPCION = descripcionConCriterio(r.valores.DESCRIPCION, r.valores.CRITERIO); // T0917
          Object.keys(r.valores).forEach(function (k) { if (r.valores[k] !== '' && k !== 'CONCLUSIONES' && k !== 'CRITERIO') v[k] = r.valores[k]; });
          cerrarVelo();
          var local = Object.assign({}, v, { ESTADO: r.deps.length || (v.DISPONIBLE_DESDE && v.DISPONIBLE_DESDE > hoyISO()) ? 'Esperando' : 'En cola' });
          ctx.tablas.crear(T, local, { fn: 'tablasCrear', args: ['TAREAS', v] }).then(function (x) {
            if (ctx.abierta()) ctx.aviso('Creada ' + x.id + ': ' + v.TITULO);
            return guardarDeps(String(x.id), r.deps).then(function (sin) { if (sin && ctx.abierta()) ctx.aviso('Creada ' + x.id + ', pero no todo lo de «Espera a»: ábrela y vuelve a ponerlo.'); return alDia(); });
          }, function () { /* ya avisa la capa de tablas */ });
        };
      }
      vivo(altaForm); // una vez: los oyentes van en el formulario, que se rellena cada vez que se abre
      if ($('alta-btn')) $('alta-btn').onclick = abrirAlta;

      function pintarEditar(t) {
        caja.innerHTML =
          '<div class="barra"><button type="button" class="volver" data-cancelar>' + ICO_VOLVER + 'Volver a la ficha</button></div>' +
          '<div class="cab"><div class="id">' + texto(t.ID) + '</div><h1 id="kb-f-tit">Editar tarea</h1></div>' +
          '<form class="edit" id="kb-edit" novalidate>' + htmlCampos(t, false) +
          '<p class="msg mal" id="kb-e-err" role="alert"></p>' +
          '<div class="pie"><button type="button" class="sec" data-cancelar>Cancelar</button><button type="submit" class="accion">Guardar cambios</button></div></form>';
        var f = caja.querySelector('#kb-edit');
        vivo(f);
        f.onsubmit = function (e) {
          e.preventDefault();
          var r = leerForm(f);
          if (r.mal.length) { caja.querySelector('#kb-e-err').textContent = r.mal.join(' '); return; }
          var id = String(t.ID), cambios = {}, antes = {};
          Object.keys(r.valores).forEach(function (k) {
            var a = t[k] == null ? '' : t[k];
            if (typeof r.valores[k] === 'boolean' ? !!a !== r.valores[k] : String(a) !== r.valores[k]) { cambios[k] = r.valores[k]; antes[k] = a; }
          });
          var deps = esperaA(id), cambianDeps = deps.slice().sort().join(',') !== r.deps.slice().sort().join(',');
          editando = false;
          if (!Object.keys(cambios).length && !cambianDeps) { pintarFicha(); return; }
          var hecho = Object.keys(cambios).length ? ctx.tablas.actualizar(T, id, cambios, { fn: 'tablasActualizar', args: ['TAREAS', id, cambios, { antes: antes }] }) : Promise.resolve();
          hecho.then(function () {
            return (cambianDeps ? guardarDeps(id, r.deps) : Promise.resolve(0)).then(function (sin) {
              if (ctx.abierta()) ctx.aviso(guardada(id, sin));
              return alDia(id);
            });
          }, function () { /* ya avisa la capa de tablas */ });
          pintarFicha();
        };
        if (!TACTIL) { var p = f.querySelector('input'); if (p) p.focus(); }
      }

      /* ---------- cambiar un dato pulsándolo en la ficha (T0386) ---------- */

      var LARGO = { DESCRIPCION: 6, DOCUMENTOS_RELEVANTES: 4, CONCLUSIONES: 4, QUE_MIRAR: 3 }; // textos de varias líneas: se guardan con «Guardar»
      var epicaNueva = false; // T0420: en la ficha, se está escribiendo una épica que aún no existe
      function ocupado() { return editando || !!cambiando; }
      function puedeCambiar(t) { return !SOLO_LEE && !t._nueva && CERRADOS.indexOf(t.ESTADO) < 0; }
      /** Los atributos de un dato que se cambia pulsándolo (nada si no se puede). */
      function pulsa(t, k, tit) { return puedeCambiar(t) ? ' data-ed="' + k + '" tabindex="0" title="' + texto((tit ? tit + ': ' : '') + 'pulsa para cambiar') + '"' : (tit ? ' title="' + texto(tit) + '"' : ''); }
      /** El control con el que se cambia k. */
      function control(t, k) {
        var v = t[k] == null ? '' : String(t[k]), lab = ' aria-label="' + texto(ETIQUETA[k] || k) + '"', vs, vacio = false;
        if (k === 'TITULO') return '<input type="text" id="fed" autocomplete="off" value="' + texto(v) + '"' + lab + '>';
        // T0420: la épica, con desplegable como las demás etiquetas; «Otra épica…» deja escribir una nueva.
        if (k === 'EPICA' && epicaNueva) return '<input type="text" id="fed" autocomplete="off" value="" placeholder="Nombre de la épica nueva" aria-label="Épica nueva">';
        if (k === 'DEADLINE' || k === 'DISPONIBLE_DESDE') return '<input type="date" id="fed" value="' + texto(v) + '"' + lab + '>';
        if (LARGO[k]) return '<textarea id="fed" rows="' + LARGO[k] + '"' + lab + '>' + texto(v) + '</textarea>' +
          '<div class="pie"><button type="button" class="sec" data-fed-no>Cancelar</button><button type="button" class="accion" data-fed-ok>Guardar</button></div>';
        var o = opcionesDe(t, k);
        if (k === 'DEPENDE') return '<select id="fed" aria-label="Añadir una tarea a la que espera">' + opciones(o.vs, '', o.vacio) + '</select>';
        return '<select id="fed"' + lab + '>' + opciones(o.vs, o.v, o.vacio) + '</select>';
      }
      /** Los datos que se eligen de una lista (en el ordenador, un desplegable; en el móvil, la ventanita de elegir). */
      var DE_LISTA = { INICIATIVA: 1, ENTREGA: 1, EPICA: 1, ASIGNADO: 1, REVISA: 1, P: 1, T: 1, DEPENDE: 1, AUTONOMA: 1 };
      /** Las opciones de un dato de lista: { vs: [[valor, texto]], v: el de ahora, vacio: el texto de la opción vacía o false }. */
      function opcionesDe(t, k) {
        var v = t[k] == null ? '' : String(t[k]), vs = [], vacio = false;
        if (k === 'DEPENDE') {
          var ya = esperaA(String(t.ID));
          vs = tareas().filter(function (x) { return CERRADOS.indexOf(x.ESTADO) < 0 && !x._nueva && String(x.ID) !== String(t.ID) && ya.indexOf(String(x.ID)) < 0; })
            .sort(function (a, b) { return String(b.ID).localeCompare(String(a.ID)); }).map(function (x) { return [String(x.ID), x.ID + ' · ' + x.TITULO]; });
          return { vs: vs, v: '', vacio: 'Elige la tarea…' };
        }
        if (k === 'INICIATIVA') vs = ctx.tablas.filas(TI).map(function (i) { return [i.ID, i.NOMBRE || i.ID]; });
        else if (k === 'ENTREGA') { vs = entregasDe(t.INICIATIVA); if (v && !vs.some(function (x) { return x[0] === v; })) vs.unshift([v, t.ENTREGA_CORTA || v]); vacio = 'Sin entrega'; }
        // T0420: la épica, de la lista de las que ya hay; la última opción, «Otra épica…», deja escribir una nueva.
        else if (k === 'EPICA') { vs = epicasCon(v).concat([[OTRA, 'Otra épica…']]); vacio = 'Sin épica'; }
        else if (k === 'ASIGNADO') vs = gentes();
        else if (k === 'REVISA') { vs = gentes(); vacio = 'Nadie'; }
        else if (k === 'P') vs = ['!!!!', '!!!', '!!', '!'].map(function (x) { return [x, x]; });
        else if (k === 'T') vs = ['XS', 'S', 'M', 'L', 'XL'].map(function (x) { return [x, x]; });
        // T0319: autónoma, sí o no (en la base es verdadero o falso).
        else if (k === 'AUTONOMA') { vs = [['si', 'Sí, la puede hacer sola'], ['no', 'No']]; v = t.AUTONOMA ? 'si' : 'no'; }
        if (!vacio && !v) vacio = 'Elige…';
        return { vs: vs, v: v, vacio: vacio };
      }
      /**
       * T0417 · En el móvil, un dato de lista se elige en una ventanita con una opción por botón, no con el desplegable del
       * navegador: en algunos móviles no se abría o no dejaba elegir, y además salía arriba del todo, lejos de donde se tocó.
       */
      function elegir(k) {
        var t = tarea(abiertaId);
        if (!t) return;
        var o = opcionesDe(t, k), dep = k === 'DEPENDE';
        var vs = (o.vacio && !dep && o.vacio !== 'Elige…' ? [['', o.vacio]] : []).concat(o.vs);
        altaForm.innerHTML = '<h2 data-k="' + texto(k) + '">' + texto(dep ? 'Espera a…' : ETIQUETA[k] || k) + '</h2>' +
          (vs.length ? '<div class="tb-elegir" role="listbox" aria-label="' + texto(ETIQUETA[k] || k) + '">' + vs.map(function (x) {
            var es = !dep && x[0] === o.v;
            return '<button type="button" role="option" class="tb-op' + (es ? ' es' : '') + '" aria-selected="' + es + '" data-elegir="' + texto(x[0]) + '">' + texto(x[1]) + '</button>';
          }).join('') + '</div>' : '<p class="u-nota">' + (k === 'ENTREGA' ? 'Su iniciativa no tiene entregas abiertas.' : 'No hay nada que elegir.') + '</p>') +
          '<div class="botones"><button type="button" class="sec" data-cancelar-alta>Cancelar</button></div>';
        altaForm.onsubmit = function (e) { e.preventDefault(); };
        abrirVelo();
        var b = altaForm.querySelector('.tb-op.es') || altaForm.querySelector('.tb-op'); if (b) b.focus();
      }
      altaForm.addEventListener('click', function (e) {
        var b = e.target.closest('[data-elegir]');
        if (!b || !altaForm.querySelector('.tb-elegir')) return;
        var k = altaForm.querySelector('h2').getAttribute('data-k');
        cerrarVelo();
        guardarCampo(k, b.getAttribute('data-elegir'));
      });
      function abrirCampo(k) {
        epicaNueva = false;
        if (TACTIL && DE_LISTA[k]) { elegir(k); return; }
        cambiando = k; pintarFicha();
        var x = caja.querySelector('#fed');
        if (!x) return;
        x.focus();
        if (x.type === 'text') x.select();
        // Con ratón, la lista se abre sola; en el móvil, se toca el desplegable (abrirla desde aquí no siempre deja elegir).
        if (x.tagName === 'SELECT' && x.showPicker && !TACTIL) { try { x.showPicker(); } catch (e) { /* ese campo no lo admite: solo es comodidad */ } }
      }
      function cerrarCampo() {
        var k = cambiando; cambiando = ''; epicaNueva = false; pintarFicha();
        var x = caja.querySelector('[data-ed="' + k + '"]'); if (x) x.focus();
      }
      function guardarCampo(k, v) {
        var t = tarea(abiertaId);
        if (!t || !k) return;
        var id = String(t.ID);
        if (k === 'DEPENDE') { cerrarCampo(); if (v) cambiarDeps(id, esperaA(id).concat([v])); return; }
        if (k === 'EPICA' && v === OTRA) { cambiando = 'EPICA'; epicaNueva = true; pintarFicha(); var n = caja.querySelector('#fed'); if (n) n.focus(); return; }
        if (k === 'EPICA' && epicaNueva) { v = String(v || '').trim().toUpperCase(); epicaNueva = false; if (!v) { cerrarCampo(); return; } }
        var r = cambioDe(t, k, v, function (ini) { return entregasDe(ini).map(function (x) { return x[0]; }); });
        if (r && r.mal) { ctx.aviso(r.mal); var x = caja.querySelector('#fed'); if (x) x.focus(); return; }
        if (r) ctx.tablas.actualizar(T, id, r.cambios, { fn: 'tablasActualizar', args: ['TAREAS', id, r.cambios, { antes: r.antes }] }).then(function () {
          if (ctx.abierta()) ctx.aviso(id + ' guardada.');
          return alDia(id);
        }, function () { /* ya avisa la capa de tablas */ });
        cerrarCampo();
      }
      function cambiarDeps(id, deps) {
        guardarDeps(id, deps).then(function (sin) { if (ctx.abierta()) ctx.aviso(guardada(id, sin)); return alDia(id); });
      }

      /** T0387 · Responder la pregunta de la tarea abierta: a la DESCRIPCION y a la bitácora, y vuelve a la cola. */
      var respuestas = {};   // lo escrito en la respuesta de cada tarea, para que repintar la ficha no lo borre
      function puedeResponder(t) {
        return t.ESTADO === 'Necesita tu respuesta' && !SOLO_LEE && !t._nueva &&
          (ctx.admin || (ctx.personaId && t.PIDE === ctx.personaId) || /^responsable/.test(ctx.perfil || ''));
      }
      function responder(id, txt, b) {
        b.disabled = true; b.textContent = 'Enviando…';
        var auto = !!(tarea(id) || {}).AUTONOMA;
        ctx.llamar('responder', [{ tarea: id, texto: txt }]).then(function (estado) {
          delete respuestas[id];
          if (ctx.abierta()) ctx.aviso('Respondida: ' + id + ' vuelve a ' + (typeof estado === 'string' && estado ? estado : 'la cola') + '.' +
            (auto && estado === 'En cola' ? ' Es autónoma: pulsa «Que lo haga Claude» para que siga.' : ''));
          return Promise.all([ctx.tablas.refrescar([T], true), abiertaId === id ? bitacora(id, true) : null]);
        }, function (e) {
          if (ctx.abierta()) ctx.aviso('No se ha enviado la respuesta: ' + String(e.message).replace(/^\w+:\s*/, ''));
          b.disabled = false; b.textContent = 'Responder';
        }).then(function () { if (ctx.abierta() && abiertaId === id && !ocupado()) pintarFicha(); });
      }

      /**
       * T0449 · Pedir cambios en una tarea Para revisar o Aprobada: pedir_cambios() de la base, el mismo camino que DEV, daily.js
       * y los chats. Lo pide quien la revisa o quien lleva la iniciativa; el texto va tal cual. La tarjeta pasa a En cola al
       * momento y, si la base dice que no, vuelve.
       */
      var cambiosTxt = {};   // lo escrito en «Pedir cambios» de cada tarea, para que repintar la ficha no lo borre
      function puedePedirCambios(t) {
        return (t.ESTADO === 'Para revisar' || t.ESTADO === 'Aprobada') && !SOLO_LEE && !t._nueva && !t._pendiente &&
          (ctx.admin || (ctx.personaId && t.REVISA === ctx.personaId) || /^responsable/.test(ctx.perfil || ''));
      }
      function pedirCambios(id, txt, b) {
        var t = tarea(id), auto = !!(t || {}).AUTONOMA;
        if (b) { b.disabled = true; b.textContent = 'Enviando…'; }
        return ctx.tablas.actualizar(T, id, { ESTADO: 'En cola', CAMBIOS_PEDIDOS: new Date().toISOString() }, { fn: 'pedir_cambios', args: [{ tarea: id, texto: txt }] }).then(function (estado) {
          delete cambiosTxt[id];
          if (ctx.abierta()) ctx.aviso('Cambios pedidos: ' + id + ' vuelve a ' + (typeof estado === 'string' && estado ? estado : 'la cola') + '.' +
            (auto ? ' Es autónoma: pulsa «Que lo haga Claude» para que la rehaga.' : ' Quien la coja verá lo pedido lo primero.'));
          return alDia(id);
        }, function () {
          // El aviso de lo que dice la base ya lo da la capa de tablas; lo escrito se queda para volver a enviarlo.
          if (b) { b.disabled = false; b.textContent = 'Pedir cambios'; }
        }).then(function () { if (ctx.abierta() && abiertaId === id && !ocupado()) pintarFicha(); });
      }

      /**
       * T0440 · Aprobar una tarea Para revisar: la función del servidor aprobar (la misma que la línea de DEV) mira sus PR en
       * GitHub («Pruebas» ✅ y sin conflictos con main), las fusiona y la pasa a Aprobada, «Por publicar» (Entregada, si no
       * lleva nada que publicar). En dos pasos, como «Que lo haga Claude»: primero mira (probar) y enseña cada PR; después,
       * «Aprobar y fusionar». Si no se puede, dice por qué. Lo mismo al llevar la tarjeta a Por publicar. Quien la revisa o
       * quien lleva la iniciativa (la base lo vuelve a mirar).
       */
      var aprob = {};   // por tarea: { paso: 'mirando' | 'confirmar' | 'aprobando' | 'no', r: lo que ha dicho la función }
      function puedeAprobar(t) {
        return t.ESTADO === 'Para revisar' && !SOLO_LEE && !t._nueva && !t._pendiente &&
          (ctx.admin || (ctx.personaId && t.REVISA === ctx.personaId) || /^responsable/.test(ctx.perfil || ''));
      }
      function lineaPr(p) {
        var como = p.estado === 'fusionada' ? 'ya fusionada' : p.estado === 'cerrada' ? 'cerrada sin fusionar' :
          (p.pruebas === 'bien' ? window.UN.icono('ok') + ' «Pruebas» en verde' : p.pruebas === 'mal' ? window.UN.icono('x') + ' «Pruebas» en rojo' : p.pruebas === 'en marcha' ? '«Pruebas» sin acabar' : 'sin «Pruebas»') +
          ' · ' + (p.conflictos === false ? 'sin conflictos' : p.conflictos ? 'con conflictos' : 'conflictos sin mirar');
        return '<li><a href="' + texto(p.url) + '" target="_blank" rel="noopener">PR ' + texto(p.repo + ' #' + p.numero) + '</a> · ' + como + '</li>';
      }
      function htmlAprobar(t) {
        var id = String(t.ID), a = aprob[id] || {}, r = a.r || {}, prs = r.prs || [];
        var bot = function (txt, attr, c) { return '<button type="button" class="u-btn ' + (c || '') + '" ' + attr + '>' + texto(txt) + '</button>'; };
        var abiertas = prs.filter(function (p) { return p.estado === 'abierta'; }).length;
        var lista = prs.length ? '<ul class="fap-prs">' + prs.map(lineaPr).join('') + '</ul>' : '';
        var h;
        if (a.paso === 'no') {
          h = '<p class="fcl-no"><b>Aún no se puede aprobar:</b> ' + texto((r.motivos || []).join('; ')) + '.</p>' + lista +
            '<div class="fcl-b">' + bot('Volver a mirar', 'data-aprobar') + '</div>';
        } else if (a.paso === 'confirmar' || a.paso === 'aprobando') {
          var entrega = r.publicar === false || (r.publicar == null && !t.PUBLICAR);
          h = lista + '<p>' + (abiertas ? (abiertas === 1 ? 'Se fusiona la PR' : 'Se fusionan las ' + abiertas + ' PR') + ' y ' + id : (prs.length ? '' : 'No tiene PR: ') + id) +
            (entrega ? ' pasa a Publicada: no lleva nada que publicar.' : ' pasa a Por publicar.') + '</p>' +
            (lasDesbloquea(id) ? '<p class="fap-des">' + texto(lasDesbloquea(id)) + '</p>' : '') +
            '<div class="fcl-b">' + bot(a.paso === 'aprobando' ? (abiertas ? 'Fusionando…' : 'Aprobando…') : (abiertas ? 'Aprobar y fusionar' : 'Aprobar'),
              'data-aprobar-si' + (a.paso === 'aprobando' ? ' disabled' : ''), 'u-btn-accion') +
            (a.paso === 'aprobando' ? '' : bot('Ahora no', 'data-aprobar-no', 'u-btn-texto')) + '</div>';
        } else {
          h = '<div class="fcl-b">' + bot(a.paso === 'mirando' ? 'Mirando la PR…' : 'Aprobar', 'data-aprobar' + (a.paso === 'mirando' ? ' disabled' : ''), 'u-btn-accion') + '</div>';
        }
        return '<div class="bloque fcl fap' + (a.paso === 'no' ? ' fcl-off' : '') + '">' + h + '</div>';
      }
      /**
       * T0933, T1154 · Posponer: quien la espera (la revisa o, en una pregunta o una maqueta, la pidió) o lleva la iniciativa la deja
       * para un día con revisar_luego() de la base. Sigue en su estado, sin ronda, y hasta ese día no sale en Te espera. «Mañana» y
       * «Otro día», la misma hoja que en Para mí; mientras espera, cuándo vuelve, «Traerla ya» y «Cambiar el día».
       */
      var luego = {};   // por tarea: true mientras se guarda
      function puedeLuego(t) {
        return ESPERA.indexOf(t.ESTADO) >= 0 && !SOLO_LEE && !t._nueva && !t._pendiente &&
          (ctx.admin || (ctx.personaId && (t.ESTADO === 'Para revisar' ? t.REVISA : t.PIDE) === ctx.personaId) || /^responsable/.test(ctx.perfil || ''));
      }
      function htmlLuego(t) {
        var no = luego[t.ID] ? ' disabled' : '', bot = function (attr, ico, txt) { return '<button type="button" class="u-acc" ' + attr + no + '>' + ico + txt + '</button>'; };
        if (esLuego(t)) {
          return '<div class="bloque fluego fluego-espera"><p class="fluego-cuando"><b>Vuelve el ' + texto(diaSemana(t.REVISAR_LUEGO, true)) + '</b></p>' +
            '<p class="u-nota">' + (t.REVISAR_LUEGO_POR ? '«' + texto(t.REVISAR_LUEGO_POR) + '». ' : '') + 'Hasta ese día no sale en Te espera.</p>' +
            (puedeLuego(t) ? '<div class="u-accs">' + bot('data-luego-ya', ICO_TRAER, 'Traerla ya') + bot('data-luego-otro', ICO_CAL, 'Cambiar el día') + '</div>' : '') + '</div>';
        }
        return puedeLuego(t) ? '<div class="bloque fluego"><h3>Posponerla</h3><div class="u-accs">' + bot('data-luego-manana', ICO_MANANA, 'Mañana') + bot('data-luego-otro', ICO_CAL, 'Otro día') + '</div></div>' : '';
      }
      /** T1103 · «Mañana» desde la fila, con «Deshacer», que la devuelve ya. Si falla, la fila sigue y se dice. */
      var MANANA = {};
      function manana(id) {
        if (MANANA[id]) return;
        var luegoEl = function (el) { return ctx.llamar('revisar_luego', [{ tarea: id, el: el, por: null }]).then(function () { return alDia(id); }); };
        MANANA[id] = 1;
        luegoEl(enDias(1)).then(function () {
          delete MANANA[id];
          if (!ctx.abierta()) return;
          pintarTablero();
          ctx.aviso(id + ', para mañana.', function () {
            luegoEl(null).then(function () { if (ctx.abierta()) { pintarTablero(); ctx.aviso('Deshecho: ' + id + ' vuelve a esperarte.'); } }, function (e) { ctx.aviso('No se ha deshecho: ' + sinPrefijo(e)); });
          });
        }, function (e) { delete MANANA[id]; if (ctx.abierta()) { ctx.aviso('No se ha dejado para mañana: ' + sinPrefijo(e)); pintarTablero(); } });
      }
      /** Lo guarda y pone la ficha al día. Si falla, el error sigue hacia quien la llama. */
      function dejarLuego(id, el, por) {
        luego[id] = true;
        var fin = function () { delete luego[id]; if (ctx.abierta() && abiertaId === id && !ocupado()) pintarFicha(); };
        return ctx.llamar('revisar_luego', [{ tarea: id, el: el || null, por: por || null }]).then(function () { return alDia(id); }).then(fin, function (e) { fin(); throw e; });
      }
      function dejarYa(id, el, dicho) {
        dejarLuego(id, el).then(function () { if (ctx.abierta()) ctx.aviso(dicho); }, function (e) { if (ctx.abierta()) ctx.aviso('No se ha guardado: ' + sinPrefijo(e)); });
        pintarFicha();
      }
      function otroDia(id) {
        var t = tarea(id), ya = t && esLuego(t);
        if (!t || luego[id]) return;
        UN.elegirDia({ texto: id + ' ' + t.TITULO, el: ya ? t.REVISAR_LUEGO : '', nota: { etiqueta: 'Nota para ese día (opcional)', valor: ya ? t.REVISAR_LUEGO_POR : '' },
          atajos: atajosLuego(),
          hacer: function (el, nota) { return dejarLuego(id, el, nota).then(null, function (e) { throw new Error('No se ha guardado: ' + sinPrefijo(e)); }); },
          hecho: function (v, el) { if (ctx.abierta()) ctx.aviso(id + ', para el ' + diaSemana(el, true) + '.'); } });
      }

      /**
       * T0924 · Una Aplazada: cuándo se vuelve a mirar y, si ya toca, que toca. Quien lleva la iniciativa (aplazar es suyo)
       * la pasa a la cola, la aplaza a otra fecha (aplazar_otra_vez() de la base, desde mañana, con un porqué opcional) o la
       * descarta (la ventanita del motivo, como desde el tablero).
       */
      var apl = {};   // por tarea: { abierto, el, otro, por, enviando }
      function puedeAplazar(t) { return t.ESTADO === 'Aplazada' && !SOLO_LEE && !t._nueva && !t._pendiente && (ctx.admin || /^responsable/.test(ctx.perfil || '')); }
      function htmlAplazada(t) {
        var id = String(t.ID), l = apl[id] || {}, puede = puedeAplazar(t), manana = enDias(1), n = dias(t.REVISAR_EL);
        if (!t.REVISAR_EL) return '';
        var bot = function (txt, attr, c, ico) { return '<button type="button" class="u-btn ' + (c || '') + '" ' + attr + (l.enviando ? ' disabled' : '') + '>' + (ico || '') + (ico ? '<span>' + texto(txt) + '</span>' : texto(txt)) + '</button>'; };
        if (!l.abierto) {
          var toca = n !== null && n <= 0;
          return '<div class="bloque fluego fluego-espera' + (toca ? '' : ' fapl-luego') + '"><p class="fluego-cuando"><b>' +
            texto(!toca ? 'Se vuelve a mirar el ' + diaSemana(t.REVISAR_EL, true) : n === 0 ? 'Toca volver a mirarla hoy' : 'Tocaba volver a mirarla el ' + diaSemana(t.REVISAR_EL, true)) + '</b></p>' +
            '<p class="u-nota">' + texto(toca ? 'Decide qué se hace: a la cola, otra fecha o descartarla.' : 'Ese día sale en Para mí de quien la pidió y avisa al móvil.') + '</p>' +
            // Los mismos tres botones, con su icono, que la tarjeta de Para mí (kanban.css, .pm-apl-bs).
            (puede ? '<div class="pm-apl-bs fapl-bs">' +
              bot(l.enviando ? 'Guardando…' : 'A la cola', 'data-apl-cola', 'pm-apl-b', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h10M4 18h7"/><path d="M17 15l3 3-3 3"/></svg>') +
              bot('Otra fecha', 'data-apl-abrir', 'pm-apl-b', '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>') +
              bot('Descartar', 'data-apl-desc', 'pm-apl-b', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>') + '</div>' : '') + '</div>';
        }
        var el = l.el || '';
        var chips = atajosAplazar().map(function (a) {
          return '<button type="button" class="fluego-dia" data-apl-dia="' + a.el + '" aria-pressed="' + (!l.otro && l.el === a.el ? 'true' : 'false') + '">' + texto(a.txt) + '<small>' + texto(diaSemana(a.el)) + '</small></button>';
        }).join('') + '<button type="button" class="fluego-dia" data-apl-otro aria-pressed="' + (l.otro ? 'true' : 'false') + '">Otro día<small>calendario</small></button>';
        return '<div class="bloque fluego fluego-abierto"><h3>Aplazarla a otra fecha</h3>' +
          '<p class="u-nota">Sigue Aplazada; ese día vuelve a salir en Para mí y avisa al móvil.</p>' +
          '<p class="lab" id="tb-apl-l">¿Cuándo se vuelve a mirar?</p><div class="fluego-dias" role="group" aria-labelledby="tb-apl-l">' + chips + '</div>' +
          (l.otro ? '<label class="lab" for="tb-apl-fecha">El día</label><input type="date" id="tb-apl-fecha" min="' + manana + '" value="' + texto(el) + '">' +
            '<p class="u-nota">A partir de mañana.</p>' : '') +
          '<label class="lab" for="tb-apl-por">Por qué (opcional)</label><input type="text" id="tb-apl-por" maxlength="200" value="' + texto(l.por || '') + '">' +
          '<div class="fcl-b">' + bot(l.enviando ? 'Guardando…' : el ? 'Aplazarla al ' + diaSemana(el) : 'Elige el día', 'data-apl-si' + (el ? '' : ' disabled')) +
            bot('Cancelar', 'data-apl-no', 'u-btn-texto') + '</div></div>';
      }
      function aplazarOtraVez(id, el) {
        var l = apl[id] = Object.assign(apl[id] || {}, { enviando: true });
        pintarFicha();
        return ctx.llamar('aplazar_otra_vez', [{ tarea: id, el: el, motivo: String(l.por || '').trim() || null }]).then(function () {
          delete apl[id];
          if (ctx.abierta()) ctx.aviso(id + ' se vuelve a mirar el ' + diaSemana(el) + '.');
          return alDia(id);
        }, function (e) {
          l.enviando = false;
          if (ctx.abierta()) ctx.aviso('No se ha guardado: ' + sinPrefijo(e));
        }).then(function () { if (ctx.abierta() && abiertaId === id && !ocupado()) pintarFicha(); });
      }

      /** T0617 · Si, al quedar Por publicar, la función ha lanzado «Por publicar» para ver si ya está publicada. */
      function porPublicarYa(r) {
        return r.estado === 'Aprobada' && r.comprobar === 'lanzada' ? ' Si ya está publicada, pasa a Publicada en un par de minutos.' : '';
      }
      /** T1202 · Las PR abiertas que se han enseñado, con su commit: solo esas se fusionan. */
      function prsVistas(r) {
        return ((r || {}).prs || []).filter(function (p) { return p.estado === 'abierta'; }).map(function (p) { return { url: p.url, sha: p.sha }; });
      }
      function pedirAprobar(id, probar) {
        var a = aprob[id] = { paso: probar ? 'mirando' : 'aprobando', r: (aprob[id] || {}).r };
        if (abiertaId === id) pintarFicha();
        return ctx.llamar('aprobar', [probar ? { tarea: id, probar: true } : { tarea: id, probar: false, vistas: prsVistas(a.r) }]).then(function (r) {
          if (aprob[id] !== a) return;
          r = r || {};
          if (probar) { aprob[id] = { paso: r.puede ? 'confirmar' : 'no', r: r }; return; }
          delete aprob[id];
          var n = r.fusionadas || 0, des = lasDesbloquea(id); // T0890: lo que desbloquea, leído antes de que cambie
          if (ctx.abierta()) ctx.aviso(id + ' aprobada' + (n ? ' y ' + (n === 1 ? 'su PR, fusionada' : 'sus ' + n + ' PR, fusionadas') : '') +
            (r.estado === 'Entregada' ? ': no lleva nada que publicar, queda Publicada.' : ': queda Por publicar.') + porPublicarYa(r) + (r.simulada ? ' (En local no sale nada hacia GitHub.)' : '') + (des ? ' ' + des : ''));
          return alDia(id);
        }, function (e) {
          if (aprob[id] !== a) return;
          var m = sinPrefijo(e), por = /^No se puede aprobar T\d+: (.*?)\.?$/.exec(m);
          if (por) { aprob[id] = { paso: 'no', r: { prs: (a.r || {}).prs || [], motivos: por[1].split('; ') } }; return; }
          delete aprob[id];
          if (ctx.abierta()) ctx.aviso((probar ? 'No se ha podido mirar la PR: ' : 'No se ha aprobado: ') + m);
          if (!probar) return alDia(id);
        }).then(function () { if (ctx.abierta() && abiertaId === id && !ocupado()) pintarFicha(); });
      }

      /**
       * T0439 · «Que lo haga Claude»: la marca autónoma y lanza «Autónomo» con ella (la función del servidor lanzar_autonomo,
       * con la llave de GitHub). Lo lanza quien administra Utilo. En dos pasos: el primero pregunta a la base si el agente la
       * puede coger (fase, tope y todo lo demás: probar) y el segundo, tras «Lanzar», la lanza. Si no puede, dice por qué.
       */
      var claude = {};   // por tarea: { paso: 'comprobando' | 'confirmar' | 'lanzando' | 'lanzada' | 'no', texto, ver, simulada }
      function puedeClaude(t) { return ctx.admin && !SOLO_LEE && !t._nueva && ANTES_DE_EMPEZAR.indexOf(t.ESTADO) >= 0; }
      function motivoAqui(t) {
        var deps = esperaA(String(t.ID)).filter(function (x) { return tarea(x); }).map(function (x) { return { id: x, estado: tarea(x).ESTADO }; });
        return motivoClaude(t, { yo: ctx.personaId, deps: deps, hoy: hoyISO(), nombre: nombre });
      }
      function sinPrefijo(e) { return String((e && e.message) || e).replace(/^\w+:\s*/, ''); }
      function htmlClaude(t) {
        var id = String(t.ID), c = claude[id] || {}, no = motivoAqui(t);
        var bot = function (txt, attr, cls) { return '<button type="button" class="u-btn ' + (cls || '') + '" ' + attr + '>' + txt + '</button>'; };
        var h = '';
        if (c.paso === 'lanzada') {
          h = '<p><b>Lanzada.</b> El agente la coge en un par de minutos, la hace en su rama y te avisa cuando esté para revisar o si tiene una duda.' +
            (c.simulada ? ' <i>(En local no sale nada hacia GitHub.)</i>' : '') + '</p>' +
            '<div class="fcl-b"><a class="u-btn u-btn-claro" href="' + texto(c.ver) + '" target="_blank" rel="noopener">Ver en GitHub</a></div>';
        } else if (no.length || c.paso === 'no') {
          h = '<p class="fcl-no"><b>Claude no puede hacerla:</b> ' + texto(no.length ? no.join('; ') : c.texto) + '.</p>';
        } else if (c.paso === 'confirmar' || c.paso === 'lanzando') {
          h = '<p>' + (t.AUTONOMA ? '' : 'Pasa a autónoma y ') + (t.AUTONOMA ? 'E' : 'e') + 'l agente la hace solo en su rama: la deja en Para revisar con su PR, o te pregunta. ' +
            'Si cambia algo que se ve, de momento te pregunta antes.</p>' +
            '<div class="fcl-b">' + bot(c.paso === 'lanzando' ? 'Lanzando…' : 'Lanzar', 'data-claude-si' + (c.paso === 'lanzando' ? ' disabled' : ''), 'u-btn-accion') +
            (c.paso === 'lanzando' ? '' : bot('Ahora no', 'data-claude-no', 'u-btn-texto')) + '</div>';
        } else {
          h = '<div class="fcl-b">' + bot(ICO_AUTO.replace(' role="img" aria-label="Autónoma"', ' aria-hidden="true"').replace(/<title>.*?<\/title>/, '') + (c.paso === 'comprobando' ? 'Comprobando…' : 'Que lo haga Claude'), 'data-claude' + (c.paso === 'comprobando' ? ' disabled' : '')) + '</div>';
        }
        return '<div class="bloque fcl' + (no.length || c.paso === 'no' ? ' fcl-off' : '') + '">' + h + '</div>';
      }
      function pedirClaude(id, probar) {
        var c = claude[id] = { paso: probar ? 'comprobando' : 'lanzando', huella: (claude[id] || {}).huella };
        pintarFicha();
        return ctx.llamar('lanzar_autonomo', [probar ? { tarea: id, probar: true } : { tarea: id, probar: false, huella: c.huella }]).then(function (r) {
          if (claude[id] !== c) return;
          claude[id] = probar ? { paso: 'confirmar', huella: (r && r.huella) || '' } : { paso: 'lanzada', ver: (r && r.ver) || '', simulada: !!(r && r.simulada) };
          if (!probar && ctx.abierta()) ctx.aviso(id + ': lanzado el agente autónomo.');
          if (!probar) return Promise.all([ctx.tablas.refrescar([T], true), abiertaId === id ? bitacora(id, true) : null]);
        }, function (e) {
          if (claude[id] !== c) return;
          var m = sinPrefijo(e), por = /^Claude no puede hacer T\d+: (.*?)\.?$/.exec(m);
          if (por) { claude[id] = { paso: 'no', texto: por[1] }; return; }
          delete claude[id];
          if (ctx.abierta()) ctx.aviso((probar ? 'No se ha podido comprobar: ' : 'No se ha lanzado: ') + m);
          if (!probar && abiertaId === id) return bitacora(id, true);
        }).then(function () { if (ctx.abierta() && abiertaId === id && !ocupado()) pintarFicha(); });
      }

      /**
       * T0438 · «En GitHub»: cómo van sus «Pruebas», su «Autónomo», su PR y su web en DEV (la función del servidor acciones,
       * que solo lee). Se mira al abrir la ficha y con «Volver a mirar»; mientras algo está en marcha, otra vez cada minuto,
       * solo con esa ficha abierta. Si no hay nada que enseñar (sin rama, PR ni agente), el bloque no sale.
       */
      var gh = {};      // por tarea: { mirando, a: lo de la función para ella, mirado: ms, error }
      var ghReloj = null;
      function pedirGithub(id) {
        var t = tarea(id);
        if (!conGithub(t) || (gh[id] && gh[id].mirando)) return;
        var g = gh[id] = Object.assign(gh[id] || {}, { mirando: true });
        if (abiertaId === id && !ocupado()) pintarFicha();
        // T1162 · Y lo que ha avisado GitHub (sin esa función, una base antigua: solo lo leído).
        var avisado = ctx.llamar('github_estado', [{ tareas: [id] }]).then(function (r) { return (Array.isArray(r) && r[0]) || null; }, function () { return null; });
        Promise.all([ctx.llamar('acciones', [{ tareas: [id] }]), avisado]).then(function (x) {
          var r = x[0], a = conAviso(((r && r.tareas) || []).filter(function (y) { return y.tarea === id; })[0] || null, r && r.mirado, x[1]);
          gh[id] = { a: a, mirado: Date.now(), error: a && a.error ? a.error : '' };
        }, function (e) {
          gh[id] = { a: g.a, mirado: g.mirado, error: sinPrefijo(e) };
        }).then(function () {
          if (!ctx.abierta() || abiertaId !== id) return;
          if (!ocupado()) pintarFicha();
          clearTimeout(ghReloj);
          if (ghEnMarcha(gh[id].a)) ghReloj = setTimeout(function () { if (ctx.abierta() && abiertaId === id) pedirGithub(id); }, 60000);
        });
      }
      function htmlGithub(t) {
        var id = String(t.ID), g = gh[id];
        if (!g || !conGithub(t)) return '';
        var ahora = Date.now(), L = lineasGithub(g.a, ahora, t.VER_EN_DEV || t.COMPROBAR === 'DEV' ? enlaceDev(id, t.VER_EN_DEV) : '');
        if (!L.length && !g.error) return g.mirando && !g.mirado ? '<div class="bloque fgh"><h3>En GitHub</h3><p class="u-nota">Mirando…</p></div>' : '';
        var ico = { bien: window.UN.icono('ok'), mal: window.UN.icono('x'), va: window.UN.icono('marcha'), nada: '–' };
        var cuando = g.mirando ? 'Mirando…' : g.mirado ? 'Mirado ' + haceGh(new Date(g.mirado).toISOString(), ahora) + (ghEnMarcha(g.a) ? ' · se pone al día solo' : '') : '';
        return '<div class="bloque fgh"><h3>En GitHub' + (cuando ? ' <small>' + texto(cuando) + '</small>' : '') + '</h3>' +
          (L.length ? '<ul class="fgh-l">' + L.map(function (l) {
            return '<li class="fgh-' + l.tono + '"><span class="fgh-i" aria-hidden="true">' + ico[l.tono] + '</span><span class="fgh-x"><b>' + texto(l.titulo) + '</b>' +
              (l.detalle ? '<span>' + texto(l.detalle.charAt(0).toUpperCase() + l.detalle.slice(1)) + '</span>' : '') + '</span>' +
              (l.url ? '<a href="' + texto(l.url) + '" target="_blank" rel="noopener">' + texto(l.enlace) + '</a>' : '') + '</li>';
          }).join('') + '</ul>' : '') +
          (g.error ? '<p class="fcl-no">No se ha podido mirar GitHub: ' + texto(g.error) + '</p>' : '') +
          '<div class="pie"><button type="button" class="u-btn" data-gh-mirar' + (g.mirando ? ' disabled' : '') + '>Volver a mirar</button></div></div>';
      }

      /** Una nota en la bitácora de la tarea abierta. */
      function anotar(id, txt, b) {
        b.disabled = true;
        ctx.llamar('anotar', [{ tarea: id, texto: txt }]).then(function () {
          if (!ctx.abierta()) return;
          var a = caja.querySelector('#tb-nota'); if (a) a.value = '';
          return bitacora(id, true);
        }, function (e) { if (ctx.abierta()) ctx.aviso('No se ha apuntado: ' + String(e.message).replace(/^\w+:\s*/, '')); })
          .then(function () { b.disabled = false; });
      }

      /* ---------- ficha ---------- */

      function abrirFicha(id, sinUrl) {
        if (!tarea(id)) return;
        abiertaId = id; editando = false; cambiando = '';
        if (claude[id] && claude[id].paso !== 'lanzando') delete claude[id]; // T0439: al volver a abrirla, se comprueba otra vez
        if (aprob[id] && aprob[id].paso !== 'aprobando' && aprob[id].paso !== 'mirando') delete aprob[id]; // T0440: igual
        pintarFicha();
        fv.classList.add('abierto');
        document.documentElement.classList.add('fv-abierta');
        caja.scrollTop = 0; // T0596: una ficha que se abre empieza arriba, no donde dejó el scroll la anterior (repintar la misma no pasa por aquí)
        if (!sinUrl) urlFicha(id);
        var b = caja.querySelector('.volver'); if (b) b.focus();
        bitacora(id);
        pedirGithub(id); // T0438
      }
      /** La bitácora de esta tarea, solo la suya (tiene miles de líneas entre todas). fresco: aunque ya esté. */
      function bitacora(id, fresco) {
        var p = { BITACORA: { clave: 'T:' + id, col: 'TAREA', valores: [id] } };
        return (fresco ? ctx.tablas.leer([TB], { partes: p, fresco: true }) : ctx.tablas.leer([TB], { partes: p })).then(function () {
          if (ctx.abierta() && abiertaId === id && !ocupado()) pintarFicha();
        }, function (e) { if (ctx.abierta() && abiertaId === id) ctx.aviso('No se ha podido leer la bitácora: ' + String(e.message).replace(/^\w+:\s*/, '')); });
      }
      /**
       * T0420 · Quien pulsa Volver (o Escape, o fuera): si la ficha se abrió al llegar desde otra sección (una tarea de Para mí o
       * de Entregas), vuelve a ella tal como estaba (atrás); si no, al tablero.
       */
      var vieneDe = null;
      function salirFicha() {
        if (!abiertaId) return;
        if (vieneDe && ctx.volver) { vieneDe = null; ctx.volver(); return; }
        cerrarFicha();
      }
      function cerrarFicha() {
        if (!abiertaId) return;
        abiertaId = ''; editando = false; cambiando = '';
        clearTimeout(ghReloj); // T0438: con la ficha cerrada, no se vuelve a mirar GitHub
        fv.classList.remove('abierto');
        document.documentElement.classList.remove('fv-abierta');
        urlFicha('');
        if (ctx.quitarFondo) ctx.quitarFondo(); // T1207
      }
      function urlFicha(id) {
        try {
          var u = new URL(location.href);
          if (id) u.searchParams.set('t', id); else u.searchParams.delete('t');
          history.replaceState(history.state, '', u.pathname + u.search);
        } catch (e) { /* el navegador no deja cambiar la dirección: se sigue igual */ }
      }
      fv.addEventListener('click', function (e) {
        if (e.target === fv || e.target.closest('[data-cerrar]')) { salirFicha(); return; }
        // Un desplegable abierto se cierra al tocar fuera de él (si el toque no abre otra cosa, no hace nada más).
        var abierto = cambiando && caja.querySelector('select#fed' + (TACTIL ? ', input[type=date]#fed' : ''));
        if (abierto && !e.target.closest('.fed-abierto')) { cerrarCampo(); if (!e.target.closest('[data-ed],[data-rel],button,a,select,input,textarea')) return; }
        var r = e.target.closest('[data-rel]');
        if (r && !(e.metaKey || e.ctrlKey || e.shiftKey)) { e.preventDefault(); if (tarea(r.getAttribute('data-rel'))) abrirFicha(r.getAttribute('data-rel')); return; }
        if (e.target.closest('[data-fed-ok]')) { var a0 = caja.querySelector('#fed'); if (a0) guardarCampo(cambiando, a0.value); return; }
        if (e.target.closest('[data-fed-no]')) { cerrarCampo(); return; }
        var q = e.target.closest('[data-quitar-dep]');
        if (q) { var qx = q.getAttribute('data-quitar-dep'); cambiarDeps(abiertaId, esperaA(abiertaId).filter(function (y) { return y !== qx; })); return; }
        var d = e.target.closest('[data-ed]');
        if (d && !e.target.closest('a')) { abrirCampo(d.getAttribute('data-ed')); return; }
        if (e.target.closest('[data-editar]')) { editando = true; cambiando = ''; pintarFicha(); return; }
        if (e.target.closest('[data-cancelar]')) { editando = false; pintarFicha(); return; }
        if (e.target.closest('[data-claude]')) { pedirClaude(abiertaId, true); return; }
        if (e.target.closest('[data-claude-si]')) { pedirClaude(abiertaId, false); return; }
        if (e.target.closest('[data-claude-no]')) { delete claude[abiertaId]; pintarFicha(); return; }
        if (e.target.closest('[data-gh-mirar]')) { pedirGithub(abiertaId); return; }
        if (e.target.closest('[data-aprobar]')) { pedirAprobar(abiertaId, true); return; }
        if (e.target.closest('[data-aprobar-si]')) { pedirAprobar(abiertaId, false); return; }
        if (e.target.closest('[data-aprobar-no]')) { delete aprob[abiertaId]; pintarFicha(); return; }
        // T1154 · Posponerla.
        if (e.target.closest('[data-luego-otro]')) { otroDia(abiertaId); return; }
        if (e.target.closest('[data-luego-manana]')) { dejarYa(abiertaId, enDias(1), abiertaId + ', para mañana.'); return; }
        if (e.target.closest('[data-luego-ya]')) { dejarYa(abiertaId, null, abiertaId + ' vuelve a esperarte.'); return; }
        // T0924 · Una Aplazada: a la cola, otra fecha o descartarla.
        if (e.target.closest('[data-apl-cola]')) { mover(abiertaId, 'En cola'); return; }
        if (e.target.closest('[data-apl-desc]')) { mover(abiertaId, 'Descartada'); return; }
        if (e.target.closest('[data-apl-abrir]')) { apl[abiertaId] = { abierto: true, el: '', por: '' }; pintarFicha(); return; }
        if (e.target.closest('[data-apl-no]')) { delete apl[abiertaId]; pintarFicha(); return; }
        var ad = e.target.closest('[data-apl-dia]');
        if (ad) { Object.assign(apl[abiertaId] = apl[abiertaId] || { abierto: true }, { el: ad.getAttribute('data-apl-dia'), otro: false }); pintarFicha(); return; }
        if (e.target.closest('[data-apl-otro]')) { Object.assign(apl[abiertaId] = apl[abiertaId] || { abierto: true }, { otro: true, el: '' }); pintarFicha(); var af = caja.querySelector('#tb-apl-fecha'); if (af) af.focus(); return; }
        if (e.target.closest('[data-apl-si]')) { var as = apl[abiertaId] || {}; if (as.el && as.el > hoyISO()) aplazarOtraVez(abiertaId, as.el); else ctx.aviso('Elige un día a partir de mañana.'); return; }
        var pc0 = e.target.closest('[data-pedir-cambios]');
        if (pc0) { var pa = caja.querySelector('#tb-cambios'), pt = pa ? pa.value.trim() : ''; if (pt) pedirCambios(abiertaId, pt, pc0); else if (pa) { pa.focus(); ctx.aviso('Di qué hay que cambiar.'); } return; }
        var rb = e.target.closest('[data-responder]');
        if (rb) { var ra = caja.querySelector('#tb-resp'), rt = ra ? ra.value.trim() : ''; if (rt) responder(abiertaId, rt, rb); else if (ra) { ra.focus(); ctx.aviso('Escribe la respuesta antes de enviarla.'); } return; }
        var b = e.target.closest('[data-anotar]');
        if (b) { var a = caja.querySelector('#tb-nota'), txt = a ? a.value.trim() : ''; if (txt) anotar(abiertaId, txt, b); else if (a) a.focus(); }
      });
      fv.addEventListener('input', function (e) {
        if (e.target.id === 'tb-resp' && abiertaId) respuestas[abiertaId] = e.target.value;
        if (e.target.id === 'tb-cambios' && abiertaId) cambiosTxt[abiertaId] = e.target.value;
        if (e.target.id === 'tb-apl-por' && abiertaId && apl[abiertaId]) apl[abiertaId].por = e.target.value;   // T0924
      });
      fv.addEventListener('change', function (e) {
        if (e.target.id === 'kb-f-est') { mover(abiertaId, e.target.value); return; }
        if (e.target.id === 'tb-apl-fecha' && abiertaId && apl[abiertaId]) {   // T0924
          var va = e.target.value;
          apl[abiertaId].el = va && va > hoyISO() ? va : '';
          if (va && va <= hoyISO()) ctx.aviso('El día es a partir de mañana.');
          pintarFicha(); return;
        }
        if (e.target.id === 'fed' && cambiando && (e.target.tagName === 'SELECT' || (TACTIL && e.target.type === 'date'))) guardarCampo(cambiando, e.target.value);
      });
      // Un dato de una línea se guarda al salir de él (o con Intro). Un desplegable que se deja sin cambiar se cierra al tocar
      // fuera de él (abajo, en el clic) o con Escape, no al perder el foco: en el móvil, abrir su lista de opciones le quita el
      // foco, y cerrarlo entonces dejaba la lista sin nada detrás (T0417: no se podía elegir la entrega en el móvil).
      fv.addEventListener('focusout', function (e) {
        var x = e.target;
        if (x.id !== 'fed' || !cambiando || !x.isConnected) return;
        // En el móvil, una fecha se guarda al elegirla (change, abajo): su calendario también le quita el foco.
        if (x.tagName === 'INPUT' && !(TACTIL && x.type === 'date')) guardarCampo(cambiando, x.value);
      });
      fv.addEventListener('keydown', function (e) {
        if (cambiando && e.target.id === 'fed') {
          if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cerrarCampo(); return; }
          if (e.key === 'Enter' && (e.target.tagName === 'INPUT' || e.metaKey || e.ctrlKey)) { e.preventDefault(); guardarCampo(cambiando, e.target.value); }
          return;
        }
        var d = e.target.getAttribute && e.target.getAttribute('data-ed');
        if (d && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); abrirCampo(d); return; }
        if (e.key === 'Escape') { if (cambiando) cerrarCampo(); else if (editando) { editando = false; pintarFicha(); } else salirFicha(); }
      });

      function bloque(tit, ls, attrs) {
        if (!ls.length) return '';
        var html = '', enLista = false;
        ls.forEach(function (l) {
          if (/^\s*-\s+/.test(l)) { if (!enLista) { html += '<ul>'; enLista = true; } html += '<li>' + texto(l.replace(/^\s*-\s+/, '')) + '</li>'; }
          else { if (enLista) { html += '</ul>'; enLista = false; } html += '<p>' + texto(l) + '</p>'; }
        });
        if (enLista) html += '</ul>';
        return '<div class="bloque"' + (attrs || '') + '><h3>' + texto(tit) + '</h3>' + html + '</div>';
      }
      function rel(id) {
        var x = tarea(id), st = x ? x.ESTADO : 'No la ves';
        return '<a class="frel" href="?s=' + texto(ctx.id.toLowerCase()) + '&amp;t=' + encodeURIComponent(id) + '" data-rel="' + texto(id) + '">' +
          '<span class="fpill ' + cls(st) + '">' + texto(nom(st)) + '</span><span class="frid">' + texto(id) + '</span><span class="frtit">' + texto(x ? x.TITULO : '') + '</span></a>';
      }
      function fechaCaja(lab, val, pista, c, attrs) {
        return '<div class="ffecha ' + (c || '') + '"' + (attrs || '') + '><small>' + texto(lab) + '</small><strong>' + texto(val || '—') + '</strong>' + (pista ? '<span class="fpista">' + texto(pista) + '</span>' : '') + '</div>';
      }
      function quien(b) { return b.QUIEN || nombre(b.PERSONA) || (b.EMPLEADO ? b.EMPLEADO : 'Sistema'); }

      /** T0466 · El bloque «Para entregarla» de una tarea Por publicar. */
      function htmlPorPublicar(t) {
        var p = porPublicar(t), h = '';
        if (p.que === 'sin-pr') h = '<p>No tiene PR: falta enviarla o publicarla a mano. Cuando esté, pásala a Publicada.</p>';
        else if (p.que === 'sin-calcular') h = '<p>Calculando qué le falta: sale en un minuto, al fusionar su PR.</p>';
        else {
          // T0613 · Los botones que hay que pulsar (los menos), cada uno con lo que solo lleva él y por qué.
          var q = botonesQuePulsar(p.faltan), nb = q.botones.length;
          if (nb) h += '<p>' + (nb === 1 ? 'Falta pulsar:' : 'Faltan ' + (nb === 2 ? 'dos' : nb) + ' botones:') + '</p><ul class="fpp-lista">' + q.botones.map(function (x) {
            var u = enlaceBoton(x.boton), b = '<b>' + texto(x.boton) + '</b>';
            var por = x.propios.map(function (f) { return sitioTexto(f, x.boton); }).filter(Boolean).join('; ');
            return '<li>' + (u ? '<a href="' + texto(u) + '" target="_blank" rel="noopener" title="Abre la acción en GitHub con todo puesto: pulsa «Run workflow»">' + b + '</a>' : b) +
              (por ? ' <span>— ' + texto(por) + '</span>' : '') + '</li>';
          }).join('') + '</ul>';
          if (q.comunes.length) h += '<p>' + (nb === 2 ? 'Con cualquiera de los dos' : 'Con cualquiera de ellos') + ' sale también ' +
            texto(q.comunes.map(function (f) { return sitioTexto(f, ''); }).join('; ')) + '.</p>';
          if (p.ya.length) h += '<p><b>Ya está:</b> ' + texto(p.ya.join(', ')) + '</p>';
          if (p.dudas.length) h += p.dudas.map(function (d) { return '<p class="fpp-duda"><b>Ojo:</b> ' + texto(d) + '</p>'; }).join('');
          if (!p.faltan.length && !p.dudas.length) h += '<p>Ya está en todos sus sitios: pasa sola a Publicada con la próxima publicación.</p>';
          else if (p.faltan.length) h += '<p class="u-nota">' + (q.botones.some(function (x) { return /^A mano/.test(x.boton); })
            ? 'Lo de «A mano» se le pide a Claude. ' : '') + (q.botones.some(function (x) { return enlaceBoton(x.boton); })
            ? 'Cada botón abre su acción en GitHub con todo puesto: pulsa «Run workflow». ' : '') + 'Cuando esté todo, pasa sola a Publicada.' + (horaLocal(p.el) ? ' Mirado el ' + texto(horaLocal(p.el)) + '.' : '') + '</p>';
        }
        return '<div class="bloque fpp"><h3>Para entregarla</h3>' + h + '</div>';
      }
      function pintarFicha() {
        var t = tarea(abiertaId);
        if (!t) { cerrarFicha(); return; }
        if (editando) { pintarEditar(t); return; }
        var id = String(t.ID), cerrada = CERRADOS.indexOf(t.ESTADO) >= 0, e = entrega(t.ENTREGA);
        var pc = puedeCambiar(t), ab = function (k) { return pc && cambiando === k; };
        if (cambiando && !pc) cambiando = '';
        var fcaja = function (k, val, pista, c) {
          return ab(k) ? '<div class="ffecha fed-abierto"><small>' + texto(ETIQUETA[k]) + '</small>' + control(t, k) + '</div>' : fechaCaja(ETIQUETA[k], val, pista, c, pulsa(t, k));
        };
        var tag = function (k, html, extra) {
          return ab(k) ? '<span class="ftag fed-abierto">' + control(t, k) + '</span>' : '<span class="ftag' + (extra || '') + '"' + pulsa(t, k, ETIQUETA[k]) + '>' + html + '</span>';
        };
        var largo = function (k, html) {
          if (ab(k)) return '<div class="bloque fed-abierto"><h3>' + texto(ETIQUETA[k]) + '</h3><div class="edit">' + control(t, k) + '</div></div>';
          return html != null ? (html ? '<div class="bloque"' + pulsa(t, k) + '><h3>' + texto(ETIQUETA[k]) + '</h3>' + html + '</div>' : '') : bloque(ETIQUETA[k], lineas(t[k]), pulsa(t, k));
        };
        // T0420: Qué hay que hacer y Conclusiones, por partes (apartados, frases, listas, «está bien hecho cuando»).
        var largoFx = function (k) { var h = htmlTexto(t[k]); return largo(k, h ? '<div class="fx">' + h + '</div>' : ''); };
        var fs = [];
        var n = dias(t.DEADLINE), p = '', c = '';
        if (!t.DEADLINE) { p = 'sin fecha límite'; c = 'nada'; }
        else if (cerrada) c = 'ok';
        else if (n < 0) { p = 'vencida hace ' + (-n) + (n === -1 ? ' día' : ' días'); c = 'venc'; }
        else if (n === 0) { p = 'vence hoy'; c = 'venc'; }
        else if (n === 1) { p = 'vence mañana'; c = 'pronto'; }
        else { p = 'faltan ' + n + ' días'; c = n <= 3 ? 'pronto' : ''; }
        fs.push(fcaja('DEADLINE', fechaEs(t.DEADLINE), p, c));
        if (t.DISPONIBLE_DESDE || ab('DISPONIBLE_DESDE')) fs.push(fcaja('DISPONIBLE_DESDE', fechaEs(t.DISPONIBLE_DESDE), '', dias(t.DISPONIBLE_DESDE) > 0 ? 'pronto' : 'ok'));
        if (t.REVISAR_EL) fs.push(fechaCaja(ETIQUETA.REVISAR_EL, fechaEs(t.REVISAR_EL), '', 'pronto'));
        if (cerrada && t.FECHA_CIERRE) fs.push(fechaCaja(ETIQUETA.FECHA_CIERRE, fechaEs(t.FECHA_CIERRE), '', 'ok'));
        var deps = esperaA(id), bloquea = laEsperan(id);
        // T1195 · Sin las líneas de su sesión: su botón va arriba, junto al ID, con el enlace que vale en este aparato.
        var docs = lineas(t.DOCUMENTOS_RELEVANTES).filter(function (l) { return !/^Sesión(?: en el móvil)?: (?:claude|https):\/\//.test(l); }).map(function (l) {
          var m = /(https?:\/\/\S+)/.exec(l);
          if (!m) return '<p>' + texto(l) + '</p>';
          var nom = l.slice(0, m.index).replace(/[:\s]+$/, '') || m[1];
          return '<p><a href="' + texto(m[1]) + '" target="_blank" rel="noopener">' + texto(nom) + '</a></p>';
        });
        var bit = ctx.tablas.filas(TB).filter(function (b) { return b.TAREA === id; }).sort(function (a, b) {
          return String(b.CUANDO || '').localeCompare(String(a.CUANDO || '')) || String(b.ID).localeCompare(String(a.ID));
        }).map(function (b) {
          return '<p class="hito"><span class="hito-cuando">' + texto(fechaEs(b.CUANDO) + ' · ' + quien(b)) + '</span> ' + texto(b.TEXTO) + '</p>';
        });
        var tags = [];
        tags.push(tag('INICIATIVA', texto(iniciativa(t.INICIATIVA))));
        if (t.ENTREGA || ab('ENTREGA')) tags.push(tag('ENTREGA', texto((t.ENTREGA_CORTA || t.ENTREGA) + (e && e.NOMBRE ? ' · ' + e.NOMBRE : ''))));
        if (t.EPICA || ab('EPICA')) tags.push(tag('EPICA', texto(t.EPICA)));
        if (t.P || ab('P')) tags.push(tag('P', 'Prioridad ' + texto(t.P), ' p' + String(t.P || '').length));
        if (t.T || ab('T')) tags.push(tag('T', 'Tamaño ' + texto(t.T)));
        // T0319: si la puede hacer el agente autónomo (el modelo no sale: manda la regla; decidido por Javi).
        if (t.AUTONOMA || ab('AUTONOMA')) tags.push(tag('AUTONOMA', 'Autónoma'));
        var manos = enManos(t);
        var pasos = PASOS[t.ESTADO] || [], mueve = !SOLO_LEE && pasos.length && !t._nueva;
        var estado = '<div class="est ' + cls(t.ESTADO) + '">' + (mueve ? '<label for="kb-f-est">Estado</label><select id="kb-f-est"' + (t._pendiente ? ' disabled' : '') + '>' +
            [t.ESTADO].concat(pasos).map(function (e) { return '<option value="' + texto(e) + '"' + (e === t.ESTADO ? ' selected' : '') + '>' + texto(nom(e)) + '</option>'; }).join('') + '</select>'
            : '<span class="fpill">' + texto(nom(t.ESTADO)) + '</span>') +
          (t._pendiente ? '<span class="msg">Guardando…</span>' : manos ? '<span class="msg">' + texto(t.EN_MANOS_TIPO === 'espera' ? manos : t.EN_MANOS_TIPO === 'fuera' ? 'Depende de fuera: ' + manos : 'En manos de ' + manos) + '</span>' : '') + '</div>';
        var personas = ['ASIGNADO', 'PIDE', 'REVISA'].map(function (k) {
          if (ab(k)) return '<p class="fed-abierto"><b>' + texto(ETIQUETA[k]) + ':</b> ' + control(t, k) + '</p>';
          return t[k] ? '<p' + (k === 'PIDE' ? '' : pulsa(t, k)) + '><b>' + texto(ETIQUETA[k]) + ':</b> ' + texto(nombre(t[k])) + '</p>' : '';
        }).filter(String);
        if (t.EMPLEADO) personas.push('<p><b>' + ETIQUETA.EMPLEADO + ':</b> ' + texto(t.EMPLEADO) + '</p>');
        var espera = deps.map(function (x) {
          return pc ? '<div class="frel-fila">' + rel(x) + '<button type="button" class="fquitar" data-quitar-dep="' + texto(x) + '" aria-label="Ya no espera a ' + texto(x) +
            '" title="Ya no espera a ' + texto(x) + '">×</button></div>' : rel(x);
        }).join('') + (ab('DEPENDE') ? '<div class="fed-abierto">' + control(t, 'DEPENDE') + '</div>' : pc && deps.length ? '<button type="button" class="fmas" data-ed="DEPENDE">+ Otra tarea</button>' : '');
        // Lo que no tiene valor no sale en la ficha: se añade desde aquí.
        var faltan = !pc ? [] : [['ASIGNADO', !t.ASIGNADO], ['REVISA', !t.REVISA], ['ENTREGA', !t.ENTREGA], ['EPICA', !t.EPICA], ['P', !t.P], ['T', !t.T],
          ['AUTONOMA', !t.AUTONOMA], ['DISPONIBLE_DESDE', !t.DISPONIBLE_DESDE], ['DEPENDE', !deps.length], ['DOCUMENTOS_RELEVANTES', !docs.length], ['CONCLUSIONES', !lineas(t.CONCLUSIONES).length]]
          .filter(function (x) { return x[1] && cambiando !== x[0]; });
        var anadir = faltan.length ? '<div class="fanadir"><span>Añadir</span>' + faltan.map(function (x) {
          return '<button type="button" class="fmas" data-ed="' + x[0] + '">+ ' + texto(ETIQUETA[x[0]]) + '</button>'; }).join('') + '</div>' : '';
        var motivo = [];
        if (t.PREGUNTA) motivo.push('<p><b>Pregunta:</b> ' + texto(t.PREGUNTA) + '</p>');
        if (puedeResponder(t)) motivo.push('<div class="fresp"><label class="u-oculto" for="tb-resp">Tu respuesta</label>' +
          '<textarea id="tb-resp" rows="3" placeholder="Tu respuesta…">' + texto(respuestas[id] || '') + '</textarea>' +
          '<div class="pie"><button type="button" class="u-btn" data-responder>Responder</button></div></div>');
        // T0449: los cambios pedidos que nadie ha cogido (lo pedido, en Qué hay que hacer) y pedirlos.
        if (t.CAMBIOS_PEDIDOS && (t.ESTADO === 'En cola' || t.ESTADO === 'Esperando'))
          motivo.push('<p class="fcambios"><b>Cambios pedidos</b> el ' + texto(fechaEs(String(t.CAMBIOS_PEDIDOS).slice(0, 10))) + ': están en Qué hay que hacer y esperan a que alguien la coja.</p>');
        if (puedePedirCambios(t)) motivo.push('<div class="fresp fpedir"><label class="lab" for="tb-cambios">¿Hay que cambiar algo?</label>' +
          '<textarea id="tb-cambios" rows="3" placeholder="Qué hay que cambiar, tal cual…">' + texto(cambiosTxt[id] || '') + '</textarea>' +
          '<div class="pie"><button type="button" class="u-btn" data-pedir-cambios>Pedir cambios</button></div></div>');
        if (t.MOTIVO_BLOQUEO) motivo.push('<p><b>Bloqueada:</b> ' + texto(t.MOTIVO_BLOQUEO) + '</p>');
        // T0450: cómo se revisa: qué mirar, dónde se comprueba y «Verlo en DEV» (la app DEV ya en su rama, web y persona).
        // Solo en revisión (EN_REVISION) y si lo tiene (o es de Chat o Cowork, T0462): dónde lo miras (se lee) y qué mirar.
        var revision = '';
        if (EN_REVISION.indexOf(t.ESTADO) >= 0 && (t.COMPROBAR || t.QUE_MIRAR || SIN_CODIGO.indexOf(t.HERRAMIENTA) >= 0)) {
          var qm = ab('QUE_MIRAR') ? '<div class="fed-abierto"><div class="edit">' + control(t, 'QUE_MIRAR') + '</div></div>'
            : t.QUE_MIRAR ? '<div class="fx"' + pulsa(t, 'QUE_MIRAR') + '>' + htmlTexto(t.QUE_MIRAR) + '</div>'
            : pc ? '<button type="button" class="fmas" data-ed="QUE_MIRAR">+ Qué mirar</button>' : '';
          var cmp = t.COMPROBAR ? '<p class="fcomprobar"><b>Dónde lo miras:</b> ' + texto(COMPROBAR[t.COMPROBAR] || t.COMPROBAR) + '</p>' : '';
          // Ya dentro de la app DEV (una rama en dev-ramas/), el botón volvería a abrirla: no sale (Javi).
          var ver = t.COMPROBAR === 'DEV' && VER_EN_DEV.indexOf(t.ESTADO) >= 0 && !/\/dev-ramas\//.test(location.pathname)
            ? '<div class="pie"><a class="u-btn fver-dev" href="' + texto(enlaceDev(id, t.VER_EN_DEV)) + '" target="_blank" rel="noopener">Verlo en DEV</a></div>' : '';
          // T0916 · Sin el plan de pruebas plegado ni su «Copiar» (T0457): desde T0888 el plan son las pruebas de pantalla de la
          // PR y desde T0892 no se pega nada en otra sesión.
          if (cmp || qm || ver) revision = '<div class="bloque frevision"><h3>Qué mirar</h3>' + cmp + qm + ver + '</div>';
        }
        // T0957 · La maqueta que espera: el enlace, qué decidir y dónde se contesta (en su sesión, no aquí).
        if (t.ESTADO === 'Maqueta para ver') revision = '<div class="bloque frevision fmaqueta"><h3>La maqueta</h3>' +
          (t.QUE_MIRAR ? '<div class="fx">' + htmlTexto(t.QUE_MIRAR) + '</div>' : '') +
          '<p class="u-nota">Contesta en su sesión de Claude (la que lleva ' + texto(id) + ' en el nombre), por audio o por texto: ahí se retoca y, con tu sí, se programa.</p>' +
          (/^https?:\/\//.test(String(t.MAQUETA || '')) || sesionDe(t) ? '<div class="pie">' +
            (/^https?:\/\//.test(String(t.MAQUETA || '')) ? '<a class="u-btn" href="' + texto(t.MAQUETA) + '" target="_blank" rel="noopener">Abrir la maqueta</a>' : '') +
            // T1001 · Y su sesión, que la de la tarea programada no sale en la lista de la app hasta que se escribe en ella.
            (sesionDe(t) ? '<a class="u-btn" ' + irSesion(sesionDe(t)) + ' title="Se abre en la app de Claude">Abrir su sesión</a>' : '') + '</div>' : '') + '</div>';
        if (t.MOTIVO) motivo.push('<p><b>Motivo:</b> ' + texto(t.MOTIVO) + '</p>');
        // T0466: qué le falta para llegar a producción y con qué botón (lo calcula entregar.js al fusionar y al publicar).
        var publicar = t.ESTADO === 'Aprobada' ? htmlPorPublicar(t) : '';
        caja.innerHTML =
          '<div class="barra"><span class="n" aria-hidden="true">' + texto(id) + '</span><button type="button" class="volver" data-cerrar>' + ICO_VOLVER + ICO_X + '<span>' + texto(vieneDe ? 'Volver a ' + vieneDe.titulo : 'Volver al tablero') + '</span></button>' +
            // T1195 · Su sesión de Claude, en toda tarea que la tenga y en cualquier estado (como el globo de Para mí).
            (sesionDe(t) ? '<a class="fses" ' + irSesion(sesionDe(t)) + ' title="Abrir su sesión en Claude" aria-label="Abrir la sesión de ' + texto(id) + ' en Claude">' + ICO_SESION + 'Su sesión</a>' : '') + '</div>' +
          '<div class="cab"><div class="id"><span class="n">' + texto(id) + '</span></div>' +
            (ab('TITULO') ? '<h1 id="kb-f-tit" class="fed-abierto">' + control(t, 'TITULO') + '</h1>' : '<h1 id="kb-f-tit"' + pulsa(t, 'TITULO') + '>' + texto(t.TITULO) + '</h1>') + '</div>' +
          '<div class="fmeta">' + tags.join('') + '</div>' + estado +
          publicar + (motivo.length ? '<div class="bloque">' + motivo.join('') + '</div>' : '') + revision + htmlGithub(t) +
          (puedeAprobar(t) || aprob[id] ? htmlAprobar(t) : '') +
          (ESPERA.indexOf(t.ESTADO) >= 0 ? htmlLuego(t) : '') +
          (t.ESTADO === 'Aplazada' ? htmlAplazada(t) : '') +
          (puedeClaude(t) ? htmlClaude(t) : '') +
          '<div class="datos"><div class="fila"><b>Fechas</b><div class="ffechas">' + fs.join('') + '</div></div></div>' +
          largoFx('DESCRIPCION') +
          (personas.length ? '<div class="bloque"><h3>Personas</h3>' + personas.join('') + '</div>' : '') +
          (deps.length || ab('DEPENDE') ? '<div class="bloque"><h3>Espera a</h3>' + espera + '</div>' : '') +
          (bloquea.length ? '<div class="bloque"><h3>La esperan</h3>' + bloquea.map(rel).join('') + '</div>' : '') +
          largo('DOCUMENTOS_RELEVANTES', docs.join('')) +
          largoFx('CONCLUSIONES') + anadir +
          '<div class="bloque hist"><h3>Bitácora (lo más reciente arriba)</h3>' +
            (SOLO_LEE || t._nueva ? '' : '<div class="edit"><div class="campo"><label class="u-oculto" for="tb-nota">Apuntar una nota</label><textarea id="tb-nota" rows="2" placeholder="Apuntar una nota…"></textarea></div>' +
              '<div class="pie"><button type="button" class="sec" data-anotar>Apuntar</button></div></div>') +
            (bit.length ? bit.join('') : '<p class="u-nota">' + (ctx.tablas.tiene && ctx.tablas.tiene(TB, { clave: 'T:' + id }) ? 'Todavía no hay nada apuntado.' : 'Cargando…') + '</p>') + '</div>' +
          (SOLO_LEE || t._nueva || cerrada ? '' : '<div class="pie"><button type="button" class="sec" data-editar>Editar tarea</button></div>');
      }

      /* ---------- arranque ---------- */

      /** Los nombres de las personas (en la base, cada una es su id). */
      function gente() {
        return ctx.llamar('personas_gestion', [{}]).then(function (r) {
          var g = {};
          (r || []).forEach(function (p) { g[p.id] = p.nombre; });
          var cambia = JSON.stringify(g) !== JSON.stringify(GENTE);
          GENTE = g; guardarLocal(CLAVE + '_gente', g);
          if (cambia && ctx.abierta()) { pintarFiltros(); pintarTablero(); if (abiertaId) pintarFicha(); }
        });
      }
      ctx.alCambiar(function (t) {
        if ([T, TI, TE, TD].indexOf(t) >= 0) { pintarTablero(); if (t !== T && t !== TD) pintarFiltros(); }
        if (abiertaId && !ocupado() && [T, TE, TD, TB].indexOf(t) >= 0) pintarFicha();
      });
      delete F._ab; // T0422: los filtros ya no se quedan abiertos
      pintarFiltros(); pintarTablero();
      ctx.tablas.leer([T, TI, TE, TD]).then(function () {
        leido = true;
        if (!ctx.abierta()) return;
        pintarFiltros(); pintarTablero();
        var pedida = new URLSearchParams(location.search).get('t');
        if (pedida && tarea(pedida)) { vieneDe = ctx.desde || null; abrirFicha(pedida, true); }
        else if (ctx.quitarFondo) ctx.quitarFondo(); // T1207: no hay ficha que abrir encima: el tablero
      }, function (e) {
        leido = true;
        if (ctx.abierta() && ctx.quitarFondo) ctx.quitarFondo();
        tab.innerHTML = '<p class="u-error kb-vacio">No se han podido leer las tareas.</p><p class="u-nota kb-vacio">' + texto(String(e.message).replace(/^\w+:\s*/, '')) + ' Vuelve a abrir la sección.</p>';
      });
      gente().catch(function () { /* se queda con los nombres guardados */ });

      // T0386: en directo. Cuando alguien (otra persona, el agente) cambia una tarea, sus dependencias o la bitácora,
      // la base avisa (Realtime) y el tablero se pone al día solo, en un segundo; si es la de la ficha abierta, también su bitácora.
      // Los avisos de un momento se juntan en una lectura; mientras se arrastra una tarjeta, espera a que se suelte.
      var directo = null, tDirecto = null, pendiente = {};
      function alDirecto() {
        tDirecto = null;
        if (!ctx.abierta()) { pendiente = {}; return; }
        if (arr) { tDirecto = setTimeout(alDirecto, 1000); return; }
        var p = pendiente; pendiente = {};
        var todo = p['*'], ts = [];
        if (todo || p.tareas || p.dependencias) ts.push(T, TD);
        if (ts.length) ctx.tablas.refrescar(ts, true).catch(function () { /* ya se pondrá al día en la siguiente */ });
        if (abiertaId && (todo || p.github)) pedirGithub(abiertaId); // T1162
        if (abiertaId && (todo || p.bitacora || p.tareas)) bitacora(abiertaId, true).catch(function () { /* ya se pondrá al día en la siguiente */ });
      }
      if (ctx.enDirecto) {
        directo = ctx.enDirecto(['tareas', 'dependencias', 'bitacora', 'gestion.github'], function (tabla) {
          pendiente[tabla] = 1;
          if (!tDirecto) tDirecto = setTimeout(alDirecto, 800);
        });
      }
      this._cerrar = function () {
        if (directo) { directo.cerrar(); directo = null; }
        if (tDirecto) { clearTimeout(tDirecto); tDirecto = null; }
        el.classList.remove('kb', 'tb', 'tb-nuevo'); document.documentElement.classList.remove('fv-abierta'); urlFicha(''); };
    },
    cerrar: function () { if (this._cerrar) this._cerrar(); }
  });
})();
