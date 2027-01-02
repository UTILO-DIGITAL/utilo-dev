/*
 * Marco del núcleo · UTILO_CORE 5.0 (T0253) · la parte del navegador de motor/core/NUCLEO.js de utilo-apps
 *
 * El núcleo es solo el marco común de todas las webs: entrar con Google, la cabecera, quién ha entrado y con qué perfil,
 * y el menú de secciones (abajo en el móvil, a la izquierda en el ordenador). Las secciones (Kanban, Economía, Perfil,
 * Pedir a Utilo y las de cada cliente) se enchufan con el mismo contrato (docs/CONTRATO_SECCION.md de utilo-apps).
 *
 * - Cada negocio tiene un index.html que define window.KANBAN = { api, clave, marca, nombreApp, google, proyecto,
 *   clavePicker } y carga, por este orden, su marca.css, estilos/base.css, kanban4/google.js, kanban4/tablas.js y este archivo.
 * - Al volver a entrar, el marco se pinta al momento con lo guardado en el dispositivo (quién eres y tus secciones) y se
 *   comprueba con el motor por detrás («entrar»); si algo ha cambiado (perfil, secciones), se vuelve a pintar.
 * - El menú solo enseña las secciones que el motor dice que ves: las activas del cliente que tu perfil puede ver. El motor
 *   lo vuelve a comprobar en cada llamada, así que no basta con tocar la web.
 * - Cada sección es un JS de utilo-web (su «web» en modulo.json) que se carga la primera vez que se abre, con su versión
 *   (?v=), y se registra con UN.registrar('ID', { abrir: function (el, ctx) {…}, cerrar: function () {…} }).
 *   T1130: con aMedias: function () {…}, si hay algo escrito sin guardar da la función que pregunta (o null): Atrás la llama en vez de cerrar.
 *   abrir recibe el <main> de la sección y ctx (ver ctxDe más abajo): quién eres, su personalización, las tablas al
 *   momento (kanban4/tablas.js, una copia para todas las secciones), llamar a sus funciones del motor y avisar.
 * - Perfil va siempre al final del menú: si el cliente tiene la sección PERFIL (T0259), esa; si no, la del marco
 *   (quién eres, tu perfil y cerrar sesión).
 * - T0269: una sección con «enPerfil» (Pedir a Utilo, por defecto) no sale en el menú: se abre desde un botón al final de
 *   Perfil y, mientras está abierta, el menú marca Perfil.
 * - La sección va en la URL (?s=ejemplo). Cambiar de sección no recarga la página.
 * - T0275: la copia de las tablas del dispositivo es de cada persona (su correo): en un dispositivo compartido, quien entra
 *   empieza con la suya o vacía. Si entra otra persona en la misma página, se deja la copia de la anterior; al cerrar
 *   sesión (o si el motor dice que ya no tiene acceso), se borra del dispositivo la de quien sale.
 * - T0273 · Entrar como otra persona: quien administra elige a alguien de la tabla de accesos (botón en Perfil, data-n-como)
 *   y la app se pinta como la ve esa persona: su perfil, su menú y lo suyo. Cada llamada al motor lleva «como» (su correo)
 *   y el motor comprueba que quien llama administra (si no, «COMO:» y se vuelve a la cuenta propia). Arriba, siempre, la
 *   franja «Viendo como …» con «Volver a mi cuenta» (data-n-volver). Se recuerda en la pestaña (sessionStorage): al
 *   recargar sigue igual y al cerrarla se vuelve a la cuenta propia. Su copia de las tablas va aparte
 *   (<correo de quien administra>><correo de ella>) y se borra al volver.
 * - T0386 · Sin motor: con nucleo/acceso-supabase.js en lugar de kanban4/google.js, «inicio», «entrar» y lo que piden las
 *   secciones van a Supabase (UG.inicio, UG.volviendo al volver de Google); sin «entrar como otra persona» (UG.sinComo).
 * - T0283 · Versiones: «entrar» trae la versión que se ve («5.0-1.2») y las publicadas con sus novedades. Perfil enseña
 *   el bloque «Versión» (UN.htmlVersion) con «Ver las novedades» (data-n-versiones), que abre la ventana con la lista. Si
 *   hay una versión con novedades que no se ha visto en este dispositivo, la ventana se abre sola una vez al entrar.
 */
(function () {
  'use strict';
  /** T0736 · Sin tildes ni mayúsculas, para buscar y comparar: «Ébano» → «ebano». La misma para todas las secciones (UN.plano),
   *  buscar.js y elegir.js; catalogo.js, la página pública, lleva la suya. Mantiene la longitud (para resaltar lo que casa:
   *  los saltos de línea y tabuladores, espacios) y no recorta: quien compara valores, con .trim(). null o undefined son '';
   *  el 0, «0». En Node (las pruebas), solo esto, cumpleCifra y nombreCifra (T0751). */
  function plano(s) {
    var t = s == null ? '' : String(s);
    return t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\S ]/g, ' ').slice(0, t.length);
  }
  /** T0784 · Los trozos de un código, sin guiones, mayúsculas ni ceros a la izquierda: «BOR-004-01» → ['bor', '4', '1'];
   *  «bor41» → ['bor', '41']. Letras y números van cada uno por su lado (también pegados). */
  function trozos(s) {
    return (plano(s).match(/[a-z]+|\d+/g) || []).map(function (p) { return /^\d/.test(p) ? String(+p) : p; });
  }
  /**
   * T0784 · Si lo escrito es un código escrito a su manera (punto 13 de Marta): 2 si es el código entero, 1 si es su
   * principio y 0 si no. Cada número escrito es uno de los del código o varios seguidos pegados («41» son el 4 y el 1 de
   * BOR-004-01), nunca medio número: «bor4» es BOR-004 y sus colores, no BOR-040. Las letras del final valen a medias
   * («bo»). Solo cuenta si lo escrito lleva algún número (con letras solas ya se busca por el texto).
   */
  function casaCodigo(q, v) {
    var a = trozos(q), b = trozos(v);
    if (!a.length || !b.length || !a.some(function (p) { return /^\d/.test(p); })) return 0;
    function sigue(i, j) {
      if (i === a.length) return j === b.length ? 2 : 1;
      if (j >= b.length) return 0;
      var p = a[i], ultimo = i === a.length - 1, mejor = 0;
      if (!/^\d/.test(p)) {
        if (/^\d/.test(b[j])) return 0;
        if (p === b[j]) return sigue(i + 1, j + 1);
        return ultimo && b[j].indexOf(p) === 0 ? 1 : 0;
      }
      // un número: uno o varios números seguidos del código, pegados
      var junto = '';
      for (var k = j; k < b.length && /^\d/.test(b[k]); k++) {
        junto += b[k];
        if (junto === p) mejor = Math.max(mejor, sigue(i + 1, k + 1));
        if (junto.length >= p.length) break;
      }
      return mejor;
    }
    return sigue(0, 0);
  }
  /**
   * T1006 · Un fallo, dicho para quien usa la app (UN.fallo): lo que el motor o la base le escriben a ella (VALIDAR:, SECCION:,
   * ACCESO:, CAMBIADO:, P0001:) va sin su prefijo; lo que escribe la propia sección («No se ha podido abrir: vuelve a
   * intentarlo.»), tal cual. Lo técnico (sin conexión, el mensaje de la base, una migración que falta, un fallo del código) no
   * se enseña: se dice qué hacer. aQuien: a quién avisar si sigue («a Utilo desde Pedir a Utilo»; sin él, «a Utilo»). El
   * mensaje técnico ya lo apunta el uso de la app (nucleo/uso.js) y la consola.
   */
  var PARA_ELLA = /^(VALIDAR|SECCION|ACCESO|CAMBIADO|COMO|P0001|ERROR):\s*/;
  var TECNICO = /^(No hay conexión con|Supabase |La tabla |No conozco la tabla|Función no permitida|US\.|Failed to fetch|NetworkError|Load failed|TypeError|ReferenceError|SyntaxError|JWT|permission denied|relation |column |function |invalid input|duplicate key|new row )|migraci[oó]n|PGRST\d|\bschema\b|^[A-Z]{2,}\d+:/i;
  var SIN_RED = /^(No hay conexión con|Failed to fetch|NetworkError|Load failed)|conexión con Supabase/i;
  function fallo(e, aQuien) {
    var m = String(e && typeof e === 'object' ? e.tecnico || e.message || '' : e || '').trim(); // T1130: como vino, si llamar ya lo ha dicho en claro
    if (PARA_ELLA.test(m)) return m.replace(PARA_ELLA, '').replace(/^\w/, function (c) { return c.toUpperCase(); });
    var tecnico = !m || TECNICO.test(m) || (e && typeof e === 'object' && e.name && e.name !== 'Error');
    if (!tecnico) return m;
    if (typeof console !== 'undefined' && console.warn) console.warn('Fallo técnico (no se enseña): ' + (m || String(e && e.name || e)));
    var avisa = ' Si sigue, avisa ' + (aQuien || 'a Utilo') + '.';
    return SIN_RED.test(m) ? 'No hay conexión. Comprueba que tienes internet y vuelve a probar.' + avisa
      : 'No ha salido bien. Vuelve a probar en un momento.' + avisa;
  }
  /**
   * T1130 · El único sitio donde el mensaje de la capa de tablas o de la base pasa a palabras de quien usa la app (llamar y
   * aviso, abajo): qué ha pasado y qué hacer, con el nombre del campo que ve («Su precio», no PRECIO_A_BATIR). m conserva su
   * prefijo (VALIDAR:, CAMBIADO:…), que las secciones miran. nom: { campo(COL) → su título o '', tabla(TABLA) → dónde se ve
   * o '' }. todo: también el «ya hay una fila con «X» en TABLA», que el listado aún lee para decirlo a su manera. Lo que
   * alguien ha escrito (entre «») no se toca, y lo que no reconoce sale igual.
   */
  var RED = 'No hay conexión. Comprueba que tienes internet y vuelve a probar.';
  function humano(c) { var x = String(c).replace(/^ID_(?=.)/, '').replace(/_/g, ' ').toLowerCase(); return x.charAt(0).toUpperCase() + x.slice(1); }
  function enClaro(m, nom, todo) {
    nom = nom || {};
    var de = String(m == null ? '' : m), pre = (PARA_ELLA.exec(de) || [''])[0], citas = [];
    function campo(c) { return '«' + ((nom.campo && nom.campo(c)) || humano(c)) + '»'; }
    function campos(l) { return l.replace(/[A-Z][A-Z0-9_]*/g, campo); }
    function en(t) { var x = nom.tabla ? nom.tabla(t) : ''; return x ? ' en «' + x + '»' : ''; }
    var t = de.slice(pre.length).replace(/«[^»]*»/g, function (x) { citas.push(x); return '\u0001' + (citas.length - 1) + '\u0002'; });
    var antes = t;
    t = t.replace(/(^|: )(?:VALIDAR|SECCION|ACCESO|CAMBIADO|P0001): */g, '$1')
      .replace(/No hay conexión con Supabase(?: \((?:[^()]|\([^()]*\))*\))?\.*|(?:TypeError: )?\b(?:Failed to fetch|Load failed|fetch failed|NetworkError when attempting to fetch resource)\b\.*/g, RED)
      .replace(/(^|: )(?:Supabase no |La tabla \S+ de Supabase |No conozco la tabla |Función no permitida|new row |permission denied|duplicate key|relation "|column "|function ")[\s\S]*$/, function (x, a) {
        return a + 'No ha salido bien. Vuelve a probar en un momento. Si sigue, avisa ' + (nom.aQuien || 'a Utilo') + '.';
      })
      .replace(/numeric field overflow\.?|value "[^"]*" is out of range for type \w+\.?/g, 'Hay un número demasiado grande. Revísalo.')
      .replace(/value too long for type [^.]*\.?/g, 'Hay un texto demasiado largo. Acórtalo.')
      .replace(/date\/time field value out of range[^.]*\.?/g, 'Hay una fecha que no existe. Revísala.')
      .replace(/invalid input syntax for type [^.]*\.?/g, 'Hay un dato mal escrito. Revísalo.')
      .replace(/([A-Z][A-Z0-9_]*): el valor no cumple su regla \(su formato\)\./g, function (x, c) { return campo(c) + ': ese valor no vale. Revísalo.'; })
      .replace(/([A-Z][A-Z0-9_]*): el valor no cumple su regla \(tiene que ser uno de (.*?)\)\./g, function (x, c, v) { return campo(c) + ': elige entre ' + v + '.'; })
      .replace(/un valor no cumple las reglas de [A-Z0-9_]+(?: \((\w+)\))?\./g, function (x, r) {
        return /_rango$/.test(r || '') ? 'El primer número tiene que estar y no puede ser mayor que el segundo.' : 'Hay un dato que no puede ser así. Revísalo.';
      })
      .replace(/no se puede borrar .+?: lo usa (?:([A-Z][A-Z0-9_]*)|otra tabla)\./g, function (x, tb) { return 'Todavía se usa' + ((tb && en(tb)) || ' en otro sitio de la app') + '. Quítalo de ahí antes.'; })
      .replace(/ese valor ya está en ([A-Z][A-Z0-9_]*) y no se puede repetir\./g, function (x, tb) { return 'Eso ya está' + en(tb) + ' y no se puede repetir.'; })
      .replace(/alguien ha cambiado ([A-Z][A-Z0-9_]*) de .+? mientras tanto/g, function (x, c) { return 'Alguien ha cambiado ' + campo(c) + ' mientras tanto'; })
      .replace(/([A-Z][A-Z0-9_]*(?:, [A-Z][A-Z0-9_]*)*): no hay ningún .+?\.(?= |$)/g, function (x, c) { return campos(c) + ': lo que has elegido ya no está. Elige otro.'; })
      .replace(/([A-Z][A-Z0-9_]*): es obligatoria\./g, function (x, c) { return 'Falta ' + campo(c) + '.'; })
      .replace(/ \(aaaa-mm-dd(?:Thh:mm)?\)| \(su id de acceso\)/g, '')
      .replace(/(no tienes permiso para )(crear filas|leer|cambiar|borrar)(.*?) en ([A-Z][A-Z0-9_]*)\./gi, function (x, a, v, id, tb) { return a + ({ 'crear filas': 'añadir', leer: 'ver lo que hay' }[v] || v) + id + en(tb) + '.'; });
    if (todo) {
      t = t.replace(/(?:[A-Z][A-Z0-9_]*(?: y [A-Z][A-Z0-9_]*)*: )?ya hay una? (?:fila con )?(.+?) en ([A-Z][A-Z0-9_]*)\./g, function (x, v, tb) {
        return (v === 'ese valor' ? 'Ese valor' : v) + ' ya está' + en(tb) + ' y no se puede repetir.';
      });
    }
    // Lo que quede con nombre de columna: «METROS: positivos…», «… tiene COSTE_INR». Sin guion bajo, solo si es de un campo que se conoce (IVA o NIF no se tocan).
    if (!/ya hay una? .+ en [A-Z0-9_]+\.?$/.test(t)) {
      t = t.replace(/(^|[.:] )([A-Z][A-Z0-9_]{2,}(?:(?:, | y )[A-Z][A-Z0-9_]{2,})*)(?=: )/g, function (x, a, l) {
        return a + l.replace(/[A-Z][A-Z0-9_]*/g, function (c) { return /_/.test(c) || (nom.campo && nom.campo(c)) ? campo(c) : c; });
      }).replace(/(^|[\s(])([A-Z][A-Z0-9]*(?:_[A-Z0-9]+)+)(?![\w/-]|\.\w)/g, function (x, a, c) { return todo && !(nom.campo && nom.campo(c)) ? x : a + campo(c); });
    }
    if (t === antes) return de;
    t = t.replace(/([^.])\.\.(?!\.)/g, '$1.').replace(/\u0001(\d+)\u0002/g, function (x, i) { return citas[+i]; });
    return pre + t.charAt(0).toUpperCase() + t.slice(1);
  }
  /**
   * T1130 · Los nombres que se ven, de las secciones de quien ha entrado (cred.secciones): los de la que está abierta, antes.
   * { campo(COL), tabla(TABLA) }; '' si no lo sabe (entonces no se nombra una tabla que quizá no ve).
   */
  var DE_CUENTAS = { CONTRAPARTES: 1, FACTURAS: 1, FACTURA_LINEAS: 1, MOVIMIENTOS: 1, VENTAS: 2, VENTA_LINEAS: 2 };
  function nombresDe(secciones, abierta, tb) {
    var ss = (secciones || []).slice().sort(function (a, b) { return (b.id === abierta) - (a.id === abierta); });
    function titulo(x) { return typeof x === 'string' ? x : (x && x.titulo) || ''; }
    function deCampos(cs, c) {
      if (!cs) return '';
      if (cs[c]) return titulo(cs[c]);
      var k = Object.keys(cs).filter(function (n) { return n.slice(-c.length - 1) === '.' + c; })[0];
      return k ? titulo(cs[k]) : '';
    }
    /** Las tablas que enseña una sección: [{ tabla, titulo, campos }]. */
    function sitios(s) {
      var c = s.config || {}, out = [];
      if (c.TABLA) out.push({ tabla: c.TABLA, titulo: s.titulo, campos: c.CAMPOS });
      (Array.isArray(c.RELACIONADOS) ? c.RELACIONADOS : []).forEach(function (r) { if (r && r.tabla) out.push({ tabla: r.tabla, titulo: r.titulo, campos: r.campos, hija: true }); });
      (Array.isArray(c.BLOQUES) ? c.BLOQUES : []).forEach(function (b) { ((b && b.tablas) || []).forEach(function (t) { if (t && t.tabla) out.push({ tabla: t.tabla, titulo: t.titulo, campos: t.titulos }); }); });
      return out;
    }
    var todos = [];
    ss.forEach(function (s) { todos = todos.concat(sitios(s)); });
    return {
      campo: function (c) {
        var x = '';
        todos.filter(function (s) { return s.tabla === tb; }).concat(todos).some(function (s) { x = deCampos(s.campos, c); return !!x; });
        return x;
      },
      tabla: function (t) {
        var de = todos.filter(function (s) { return s.tabla === t && !s.hija; })[0] || todos.filter(function (s) { return s.tabla === t; })[0];
        if (de && de.titulo) return de.titulo;
        var g = DE_CUENTAS[t], c = g && (ss.filter(function (s) { return s.id === (g === 2 ? 'PEDIDOS' : 'ECONOMIA'); })[0] || ss.filter(function (s) { return s.id === 'ECONOMIA'; })[0]);
        return (c && c.titulo) || '';
      }
    };
  }
  /** T0283 · T0751 · Las versiones con novedades sin ver aquí (vs, la más reciente primero; vista, la última vista o null). La
   *  primera vez (null) o si la vista ya no está, desde la última que trae novedades; si no, las de después de la vista. */
  function versionesSinVer(vs, vista) {
    var i = -1;
    vs.forEach(function (x, k) { if (i < 0 && x.v === vista) i = k; });
    var con = vs.filter(function (x) { return (x.novedades || []).length; });
    if (vista === null || vista === undefined) return con.slice(0, 1);
    return (i < 0 ? vs : vs.slice(0, i)).filter(function (x) { return (x.novedades || []).length; });
  }
  /** T0751 · Más de NOVEDADES_CORTA líneas sin ver: { version, lineas: lo principal (o sus 5 primeras), total }; si no, null. */
  var NOVEDADES_CORTA = 8;
  function novedadesCortas(sv) {
    var total = sv.reduce(function (n, x) { return n + (x.novedades || []).length; }, 0);
    if (!sv.length || total <= NOVEDADES_CORTA) return null;
    var x = sv[0], p = Array.isArray(x.principal) && x.principal.length ? x.principal : (x.novedades || []).slice(0, 5);
    return { version: x, lineas: p, total: total };
  }
  /** T1083 · Qué va arriba en la ventana de novedades y qué va plegado en «Versiones anteriores». Arriba, las que no se han
   *  visto (sv); si no hay ninguna (desde Perfil), la última que trae novedades (o la última, si ninguna trae). Plegadas, las
   *  demás de vs, en su orden. { arriba, plegadas } con los mismos objetos de vs. */
  function repartoNovedades(vs, sv) {
    vs = vs || []; sv = sv || [];
    var con = vs.filter(function (x) { return (x.novedades || []).length; });
    var arriba = sv.length ? sv : (con.length ? [con[0]] : vs.slice(0, 1));
    return { arriba: arriba, plegadas: vs.filter(function (x) { return arriba.indexOf(x) < 0; }) };
  }
  /**
   * T0229 · El esqueleto de una vista mientras carga: bloques con la forma de lo que va a salir (estilos u-esq de
   * nucleo-2.css), para la primera carga o cuando no hay nada guardado. tipo: 'lista' (n filas, 6 por defecto), 'tablero'
   * (n columnas .col de tarjetas, 3; va dentro de un .tablero), 'ficha' (n datos, 5) o 'bloques' (T0990: una columna de
   * bloques con la forma que diga la sección; n es la lista, de arriba abajo: un número es un bloque de ese alto en px y
   * 't' una línea de título; sin lista, 't' y tres de 52). Lleva su «Cargando…» para el lector de pantalla (aviso: otro
   * texto). El anillo (u-carga) se queda para las esperas de una acción.
   */
  function esqueleto(tipo, n, aviso) {
    var i, h = '', fila = '<i class="u-esq-a"></i><i class="u-esq-b"></i><i class="u-esq-c"></i>';
    var dice = '<p class="u-oculto" role="status">' + String(aviso || 'Cargando…').replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</p>';
    if (tipo === 'bloques') {
      var forma = Array.isArray(n) && n.length ? n : ['t', 52, 52, 52];
      forma.forEach(function (x) {
        var alto = Math.round(Number(x));
        h += x === 't' ? '<i class="u-esq-t"></i>' : '<i style="height:' + (alto > 0 ? Math.min(alto, 600) : 52) + 'px"></i>';
      });
      return '<div class="u-esq u-esq-bloques" aria-hidden="true">' + h + '</div>' + dice;
    }
    if (tipo === 'tablero') {
      n = n > 0 ? n : 3;
      for (i = 0; i < n; i++) h += '<section class="col u-esq" aria-hidden="true"><i class="u-esq-t"></i>' +
        new Array(i % 2 ? 2 : 3).join('<div class="u-esq-tarjeta">' + fila + '</div>') + '<div class="u-esq-tarjeta">' + fila + '</div></section>';
      return h + dice;
    }
    if (tipo === 'ficha') {
      n = n > 0 ? n : 5;
      for (i = 0; i < n; i++) h += '<div class="u-esq-dato"><i class="u-esq-b"></i><i class="u-esq-c"></i></div>';
      return '<div class="u-esq u-esq-ficha" aria-hidden="true"><i class="u-esq-a"></i><i class="u-esq-f"></i>' + h + '</div>' + dice;
    }
    n = n > 0 ? n : 6;
    for (i = 0; i < n; i++) h += '<div class="u-esq-fila">' + fila + '</div>';
    return '<div class="u-esq u-esq-lista" aria-hidden="true">' + h + '</div>' + dice;
  }
  /**
   * T1086 · La fila común de una lista, igual en las tres apps: la imagen de su oficio (la camiseta, la muestra, el estado), el
   * nombre, una línea de detalle y un dato a la derecha. Devuelve lo de dentro (.u-f); quien la usa pone el botón, el enlace o
   * la celda. Todo es HTML ya escapado; lo que falta no deja hueco, salvo imagen: '' (una lista con imágenes, esta sin la suya).
   * o: { imagen, nombre, linea, mas (debajo de la línea: avisos, muestras), dato, bajo (la palabra del dato: «debe», «vence»),
   *      tono: 'tarde' (lo atrasado, en rojo) | 'suave' (lo que está bien: «Al día») }
   */
  function fila(o) {
    return '<span class="u-f">' + (o.imagen === undefined || o.imagen === null ? '' : '<span class="u-f-i' + (o.imagen ? '' : ' u-f-sin') + '"' + (o.imagen ? '' : ' aria-hidden="true"') + '>' + o.imagen + '</span>') +
      '<span class="u-f-t"><span class="u-f-n">' + o.nombre + '</span>' + (o.linea ? '<span class="u-f-l">' + o.linea + '</span>' : '') + (o.mas || '') + '</span>' + filaDato(o) + '</span>';
  }
  /** T1086 · El dato de la derecha, solo (la última celda de una tabla): la palabra va antes en el texto («Debe 30 €»: así se
   *  lee y se ordena) y debajo en la pantalla. */
  function filaDato(o) {
    return o.dato ? '<span class="u-f-d' + (o.tono ? ' u-f-' + o.tono : '') + '">' + (o.bajo ? '<small>' + o.bajo + '</small> ' : '') + '<span>' + o.dato + '</span></span>' : '';
  }
  /** T1011 · El nombre de quien entra, en la cabecera y el menú: sin lo que lleva entre paréntesis al final («Marta Canela
   *  (cuenta personal)» → «Marta Canela»), que en el móvil se cortaba. En su Perfil sale entero. */
  function nombreCorto(p) { var s = String(p == null ? '' : p).replace(/\s*\([^()]*\)\s*$/, '').trim(); return s || String(p == null ? '' : p); }
  /* T0305 · Ordenar cualquier tabla tocando el título de su columna (lo del navegador, en ordenarTablas, al final). Aquí, lo
     que se prueba en Node: qué valor tiene una celda para ordenar, de qué tipo es la columna y en qué orden quedan. */
  var MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  var MES = 'ene(?:ro)?|feb(?:rero)?|mar(?:zo)?|abr(?:il)?|may(?:o)?|jun(?:io)?|jul(?:io)?|ago(?:sto)?|sep(?:t|tiembre)?|set(?:iembre)?|oct(?:ubre)?|nov(?:iembre)?|dic(?:iembre)?';
  /** El valor de una celda para ordenar, por su texto: { t, v, s }. t: 'n' (número, importe, porcentaje o «3 partidos»), 'f'
   *  (fecha: «28/12/2026», «2026-12-28», «3 ene 2027», «lun 3 ene», hoy, ayer, mañana; con su hora si la lleva), 'x' (texto)
   *  o '' (vacía, o un guion: va siempre al final). v, lo que se compara; s, el texto. hoy: la fecha de hoy (en las pruebas). */
  function valorOrden(texto, hoy) {
    var s = String(texto == null ? '' : texto).replace(/\s+/g, ' ').trim(), m, p = plano(s);
    if (!s || /^[—–-]+$/.test(s)) return { t: '', v: 0, s: '' };
    var h = hoy ? new Date(hoy) : new Date(), dia = function (y, mes, d, hh, mm) { return { t: 'f', v: Date.UTC(y, mes, d, hh || 0, mm || 0), s: s }; };
    var hora = '(?:\\s*[,·]?\\s*(?:a las\\s*)?(\\d{1,2})[:.h](\\d{2})\\s*h?)?$';
    /** Sin año, el más cerca de hoy: en diciembre, «lun 3 ene» o «lu 4/1» son del enero que viene. */
    var cerca = function (mes, d) {
      var y = h.getFullYear(), dd = Date.UTC(y, mes, d) - Date.UTC(y, h.getMonth(), h.getDate());
      return dd > 182 * 864e5 ? y - 1 : (dd < -182 * 864e5 ? y + 1 : y);
    };
    if ((m = new RegExp('^(?:[a-z]{2,9}\\.?,?\\s+)?(\\d{1,2})[/.-](\\d{1,2})[/.-](\\d{4}|\\d{2})' + hora).exec(p))) {
      return dia(+m[3] < 100 ? 2000 + (+m[3]) : +m[3], +m[2] - 1, +m[1], +m[4], +m[5]);
    }
    // «28/12» o «lu 28/12 · 20:00», solo con barra: «3-1» es un resultado, no el 3 de enero.
    if ((m = new RegExp('^(?:[a-z]{2,9}\\.?,?\\s+)?(\\d{1,2})/(\\d{1,2})' + hora).exec(p)) && +m[2] >= 1 && +m[2] <= 12) {
      return dia(cerca(+m[2] - 1, +m[1]), +m[2] - 1, +m[1], +m[3], +m[4]);
    }
    if ((m = /^(\d{4})-(\d{2})-(\d{2})(?:[t ](\d{2}):(\d{2})(?::\d{2}(?:\.\d+)?)?(?:z|[+-]\d{2}:?\d{2})?)?$/.exec(p))) return dia(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
    if ((m = new RegExp('^(?:[a-z]{2,9}\\.?,?\\s+)?(\\d{1,2})(?:\\s+de)?\\s+(' + MES + ')\\.?(?:\\s+(?:de\\s+)?(\\d{4}))?' + hora).exec(p))) {
      var mes = MESES.indexOf(m[2].slice(0, 3).replace('set', 'sep'));
      return dia(m[3] ? +m[3] : cerca(mes, +m[1]), mes, +m[1], +m[4], +m[5]);
    }
    if ((m = new RegExp('^(hoy|ayer|manana|pasado manana)' + hora).exec(p))) {
      return dia(h.getFullYear(), h.getMonth(), h.getDate() + { hoy: 0, ayer: -1, manana: 1, 'pasado manana': 2 }[m[1]], +m[2], +m[3]);
    }
    // «hace 8 días», «dentro de 2 semanas», «en un mes»: también fechas (hacia atrás o hacia delante desde hoy).
    if ((m = /^(hace|dentro de|en) (\d+|un|una) (dia|semana|mes|ano)(?:s|es)?$/.exec(p))) {
      var k = /\d/.test(m[2]) ? +m[2] : 1, sg = m[1] === 'hace' ? -1 : 1;
      return dia(h.getFullYear(), h.getMonth() + (m[3] === 'mes' ? sg * k : 0), h.getDate() + sg * k * ({ dia: 1, semana: 7, ano: 365 }[m[3]] || 0));
    }
    // Números como se escriben aquí: «1.234,56 €», «−12 €», «+3», «45 %», «3 partidos». «12.5» no es un número (¿12,5 o 125?).
    if ((m = /^([+\-−]?)\s*(?:€\s*)?(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d+))?\s*(?:%|€|[a-zñ]{1,12}\.?)?$/.exec(p))) {
      var n = Number(m[2].replace(/\./g, '') + (m[3] ? '.' + m[3] : ''));
      return { t: 'n', v: m[1] && m[1] !== '+' ? -n : n, s: s };
    }
    // Un importe con algo delante («Devolver 233,36 €», «De más 50 €»): cuenta el importe.
    if ((m = /(?:^|\s)([+\-−]?)\s*(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d+))?\s*€$/.exec(p))) {
      var e = Number(m[2].replace(/\./g, '') + (m[3] ? '.' + m[3] : ''));
      return { t: 'n', v: m[1] && m[1] !== '+' ? -e : e, s: s };
    }
    return { t: 'x', v: p, s: s };
  }
  /** El tipo de una columna: el de todas sus celdas con algo ('n' o 'f'); si se mezclan, 'x'; sin nada, ''. */
  function tipoColumna(vals) {
    var t = '';
    for (var i = 0; i < vals.length; i++) { if (!vals[i].t) continue; if (!t) t = vals[i].t; else if (t !== vals[i].t) return 'x'; }
    return t;
  }
  /** Al tocar un título: números y fechas, de mayor a menor (lo último, lo más caro arriba, como en el listado, T0690); los
   *  textos, de la A a la Z. Otra vez, al revés; a la tercera, sin orden (0: el de la sección). */
  function siguienteSentido(tipo, actualCol, actualDir, col) {
    var primero = tipo === 'n' || tipo === 'f' ? -1 : 1;
    if (actualCol !== col || !actualDir) return primero;
    return actualDir === primero ? -primero : 0;
  }
  var COLACION = typeof Intl !== 'undefined' && Intl.Collator ? new Intl.Collator('es', { numeric: true, sensitivity: 'base' }) : null;
  /** El orden de las filas (vals: el valor de cada una en la columna, en el orden de la sección): los índices ordenados. dir 1
   *  o -1; las vacías, siempre al final; los empates, como estaban. Con la columna mezclada, como textos (con «3» antes de «10»). */
  function ordenFilas(vals, dir) {
    var tipo = tipoColumna(vals), idx = vals.map(function (_, i) { return i; });
    var cmp = function (a, b) {
      if (tipo === 'n' || tipo === 'f') return a.v - b.v;
      return COLACION ? COLACION.compare(a.s, b.s) : (a.v < b.v ? -1 : (a.v > b.v ? 1 : 0));
    };
    return idx.sort(function (i, j) {
      var a = vals[i], b = vals[j];
      if (!a.t || !b.t) return (!a.t) - (!b.t) || i - j;
      return dir * cmp(a, b) || i - j;
    });
  }
  /**
   * T1084 · El juego de iconos que van con texto (flechas, avisos, hecho…): SVG de la app en vez de un carácter, que el móvil
   * puede dibujar como emoji. Mide lo que la letra que lleva al lado y toma su color; no se lee en voz alta (lo dice el texto
   * o el aria-label). La prueba probar-simbolos.js no deja entrar ninguno de esos caracteres en web/.
   */
  var ICONOS = {
    ordenar: '<path d="M7 5v14M4 16l3 3 3-3M17 19V5M14 8l3-3 3 3"/>', sube: '<path d="M12 19V5M6 11l6-6 6 6"/>', baja: '<path d="M12 5v14M6 13l6 6 6-6"/>',
    fuera: '<path d="M7 17L17 7M9 7h8v8"/>', cambiar: '<path d="M4 8h16M16 4l4 4-4 4M20 16H4M8 12l-4 4 4 4"/>', intro: '<path d="M19 5v8H5M9 9l-4 4 4 4"/>',
    ok: '<path d="M5 12.5l4.5 4.5L19 7"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', marcha: '<circle cx="12" cy="12" r="8" stroke-dasharray="3.5 4.9"/>',
    aviso: '<path d="M12 4l9 16H3z"/><path d="M12 10v4.5M12 17.3v.2"/>', candado: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>'
  };
  function icono(n) {
    return '<svg class="u-ic" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONOS[n] || '') + '</svg>';
  }

  if (typeof window === 'undefined') { if (typeof module !== 'undefined') module.exports = { fila: fila, filaDato: filaDato, icono: icono, ICONOS: ICONOS, plano: plano, trozos: trozos, casaCodigo: casaCodigo, nombreCorto: nombreCorto, esqueleto: esqueleto, cumpleCifra: cumpleCifra, nombreCifra: nombreCifra, fallo: fallo, enClaro: enClaro, nombresDe: nombresDe, miaCifra: miaCifra, versionesSinVer: versionesSinVer, novedadesCortas: novedadesCortas, repartoNovedades: repartoNovedades, escucharTodo: escucharTodo, valorOrden: valorOrden, tipoColumna: tipoColumna, siguienteSentido: siguienteSentido, ordenFilas: ordenFilas }; return; }
  // T1242: sin zoom en ninguna plataforma. El iPhone no hace caso del viewport con el pellizco: se quita aquí, y el doble toque, en nucleo.css.
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (t) {
    document.addEventListener(t, function (e) { e.preventDefault(); }, { passive: false });
  });
  var C = window.KANBAN || {};
  var CLAVE = 'nucleo_' + (C.clave || 'negocio');
  // Raíz de utilo-web (…/utilo-web/): de aquí cuelgan nucleo/, kanban4/, estilos/ y la carpeta de cada negocio.
  var RAIZ = (function () { var s = document.currentScript && document.currentScript.src; return s ? s.replace(/nucleo\/[^/]*$/, '') : '../'; })();
  // T0446: en la app «Utilo DEV» (dev-ramas/<rama>/…), su marco (el borde amarillo y la línea DEV), de dev-ramas/marco.js.
  var APP_DEV = (/^(.*\/dev-ramas\/)[^/]+\//.exec(location.pathname) || [])[1] || '';
  if (APP_DEV) {
    var mDev = document.createElement('script');
    mDev.src = APP_DEV + 'marco.js?v=' + Math.floor(Date.now() / 600000); // GitHub Pages lo guarda 10 minutos
    document.head.appendChild(mDev);
  }
  var MENU_CLAVE = 'kanbanMenuPlegado'; // el mismo que kanban4/app.js (T0225): cada dispositivo recuerda cómo dejó el menú

  /* T0740 · La letra sigue el tamaño de texto del iPhone y el iPad (Ajustes › Pantalla y brillo › Tamaño del texto), en las
     apps que lo piden (KANBAN.letraDelSistema). La hoja da los tamaños en px; se agrandan o se achican todos a la vez, como
     el «aA» de Safari, con -webkit-text-size-adjust (--letra-sistema, en body.u de base.css): el tamaño de
     -apple-system-body entre 17 px, el normal de iOS. Solo con pantalla táctil: en el Mac, -apple-system-body es la letra
     de escritorio (13 px). Entre 85 % y 140 %, para que no se rompa lo que tiene alto fijo. Se vuelve a mirar al volver a
     la app (por si se ha cambiado en Ajustes). */
  function ajustarLetra() {
    if (!C.letraDelSistema || !window.CSS || !CSS.supports('font', '-apple-system-body')) return;
    if (!window.matchMedia || !matchMedia('(hover: none) and (pointer: coarse)').matches) return;
    var de = document.documentElement, p = document.createElement('span');
    de.style.removeProperty('--letra-sistema'); // se mide sin el ajuste de antes
    p.style.cssText = 'font:-apple-system-body;-webkit-text-size-adjust:100%;position:absolute;visibility:hidden';
    p.textContent = 'x';
    de.appendChild(p);
    var px = parseFloat(getComputedStyle(p).fontSize);
    p.remove();
    if (px > 0) de.style.setProperty('--letra-sistema', proporcionLetra(px) + '%');
  }
  function proporcionLetra(px) { return Math.round(Math.max(0.85, Math.min(1.4, px / 17)) * 100); }
  ajustarLetra();
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') ajustarLetra(); });

  /* T0740 · Modo oscuro, voluntario, en las apps que lo tienen (KANBAN.modoOscuro): quien entra elige en Perfil › Aspecto
     Claro (lo de siempre, por defecto), Oscuro o Como el móvil (sigue al sistema, también si cambia con la app abierta). Cada
     dispositivo recuerda lo suyo. Se pone <html data-tema="oscuro"> y los colores están en base.css y en la marca.css. */
  var TEMA_CLAVE = 'nucleo_tema_' + (C.clave || 'negocio');
  var TEMAS = [['claro', 'Claro'], ['oscuro', 'Oscuro'], ['sistema', 'Como el móvil']];
  function temaElegido() {
    var t = ''; try { t = localStorage.getItem(TEMA_CLAVE) || ''; } catch (e) { /* sin sitio en el navegador: claro */ }
    return /^(claro|oscuro|sistema)$/.test(t) ? t : 'claro';
  }
  var SISTEMA_OSCURO = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
  function aplicarTema() {
    if (!C.modoOscuro) return;
    var t = temaElegido(), oscuro = t === 'oscuro' || (t === 'sistema' && !!(SISTEMA_OSCURO && SISTEMA_OSCURO.matches));
    var de = document.documentElement;
    if (oscuro) de.setAttribute('data-tema', 'oscuro'); else de.removeAttribute('data-tema');
    // La barra de Safari y del iPhone, del color del fondo.
    var tc = document.querySelector('meta[name="theme-color"]'), fondo = getComputedStyle(de).getPropertyValue('--color-fondo').trim();
    if (tc && fondo) tc.setAttribute('content', fondo);
  }
  aplicarTema();
  if (SISTEMA_OSCURO) {
    var alCambiar = function () { if (temaElegido() === 'sistema') aplicarTema(); };
    if (SISTEMA_OSCURO.addEventListener) SISTEMA_OSCURO.addEventListener('change', alCambiar); else if (SISTEMA_OSCURO.addListener) SISTEMA_OSCURO.addListener(alCambiar);
  }
  /** El bloque «Aspecto» de Perfil (vacío si la app no tiene modo oscuro): el interruptor de tres, como el de Hacer oferta. */
  function htmlAspecto() {
    if (!C.modoOscuro) return '';
    var t = temaElegido();
    return '<section class="pf-bloque pf-aspecto"><h2 class="n-grupo">Aspecto</h2>' +
      '<div class="pr-seg" role="group" aria-label="Aspecto de la app">' + TEMAS.map(function (x) {
        return '<button type="button" data-n-tema="' + x[0] + '" aria-pressed="' + (t === x[0]) + '">' + x[1] + '</button>';
      }).join('') + '</div>' +
      '<p class="u-nota">«Como el móvil» la pone oscura cuando el móvil o el ordenador lo están. Se recuerda en este dispositivo.</p></section>';
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-n-tema]');
    if (!b) return;
    try { localStorage.setItem(TEMA_CLAVE, b.getAttribute('data-n-tema')); } catch (err) { /* sin sitio: vale hasta cerrar */ }
    aplicarTema();
    [].forEach.call(document.querySelectorAll('[data-n-tema]'), function (o) { o.setAttribute('aria-pressed', String(o === b)); });
  });

  var ICONO_PERFIL = '<circle cx="12" cy="8" r="4"/><path d="M4 20c1.5-3.5 4.5-5 8-5s6.5 1.5 8 5"/>';
  var ICONO_SECCION = '<circle cx="12" cy="12" r="3"/>';
  var ICONO_LUPA = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>';
  var MAC = /mac|iphone|ipad/i.test((navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '');

  function $(id) { return document.getElementById(id); }
  function texto(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function leer() { try { return JSON.parse(localStorage.getItem(CLAVE) || 'null'); } catch (e) { return null; } }
  function guardar(o) { try { localStorage.setItem(CLAVE, JSON.stringify(o)); } catch (e) { /* sin sitio: se entra otra vez la próxima */ } }
  function borrar() { try { localStorage.removeItem(CLAVE); } catch (e) { /* si no deja borrar, tampoco dejó guardar */ } }
  // T0273: viendo como otra persona, lo que dijo el motor de ella, solo en esta pestaña.
  var COMO = 'nucleo_como_' + (C.clave || 'negocio');
  function leerComo() { try { return JSON.parse(sessionStorage.getItem(COMO) || 'null'); } catch (e) { return null; } }
  function guardarComo(o) { try { sessionStorage.setItem(COMO, JSON.stringify(o)); } catch (e) { /* sin sitio: se pierde al recargar */ } }
  function borrarComo() { try { sessionStorage.removeItem(COMO); } catch (e) { /* si no deja borrar, tampoco dejó guardar */ } }
  function bajo(s) { return String(s == null ? '' : s).trim().toLowerCase(); }
  /** T0275/T0273 · De quién es la copia de las tablas: su correo o, viendo como otra persona, «<quien administra>><ella>». */
  function copiaDe(c) { return !c ? '' : c.como && c.como.correo ? bajo(c.como.correo) + '>' + bajo(c.correo) : bajo(c.correo); }

  /**
   * Llamada al motor con la llave de Google; pide conectar un Excel si falta (google.js · UG.seccion). T0273: viendo como
   * otra persona, lleva «como»; si el motor no lo deja (COMO:), se vuelve a la cuenta propia.
   */
  function llamar(fn, args, op) {
    var c = { fn: fn, args: args || [] };
    if (cred && cred.como) c.como = cred.correo;
    // T0767: op.sinConectar (una lectura de fondo) no pide conectar un Excel; el error lleva conectar con su ID.
    var p = window.UG.seccion(C.api, c, CLAVE, op);
    // T0780: mientras se carga nucleo/uso.js (la primera sección), lo que tarda se mide aquí y se apunta al cargar; después
    // lo mide uso.js al envolver UG (las que empiezan antes no van envueltas: no sale dos veces).
    if (!usoAhora && usoCargando && p && typeof p.then === 'function') {
      var t0 = Date.now();
      p.then(function () { var ms = Date.now() - t0; usar(function (u) { u.medido(fn, ms); }); }, function () { /* avisa quien ha llamado: la misma promesa sigue abajo */ });
    }
    return p.catch(function (e) {
      if (/^COMO:/.test(e.message) && c.como && cred && cred.como && cred.correo === c.como) volver(e.message.replace(/^COMO:\s*/, ''));
      var crudo = String(e.message).replace(/^COMO:\s*/, '');
      var x = new Error(dicho(crudo, false, /^tablas/.test(fn) && typeof c.args[0] === 'string' ? c.args[0] : ''));
      if (x.message !== crudo) { x.tecnico = crudo; if (window.console && console.warn) console.warn('Error, como ha venido: ' + crudo); } // T1130
      if (e.conectar) x.conectar = e.conectar;
      throw x;
    });
  }
  /** «entrar», con los errores tal cual (ACCESO: vuelve a la pantalla de entrada). T0273: como, el correo de otra persona. */
  function entrar(como) {
    como = typeof como === 'string' && /^[^@\s]+@[^@\s]+$/.test(como) ? como : ''; // solo un correo
    return window.UG.llamar(C.api, como ? { fn: 'entrar', como: como } : { fn: 'entrar' });
  }
  function inicio() {
    if (window.UG.inicio) return window.UG.inicio(); // T0386: sin motor (acceso-supabase.js)
    return fetch(C.api, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ fn: 'inicio' }) })
      .then(function (r) { if (!r.ok) throw new Error('No hay conexión con el motor del negocio (' + r.status + ').'); return r.json(); })
      .then(function (o) { if (!o.ok) throw new Error(String(o.error || 'Error')); return o.r; });
  }

  /* ---------- pantallas de carga y de entrada ---------- */

  /** T1137 · KANBAN.entrada: el nombre de lo que una web pone en su pantalla de entrar (window[nombre], cargado antes que este
   *  archivo): { textos(frase) → la frase en otro idioma ('' si no la tiene), montar() → pone su cabecera, alCambiar(f) → f, al
   *  cambiar de idioma }. Sin él (Telas, Utilo), la entrada es la de siempre. */
  var ENT = (C.entrada && window[C.entrada]) || null, otraVez = null;
  function te(s, o) {
    return String((ENT && ENT.textos(s)) || s).replace(/\{([A-Z]+)\}/g, function (x, k) { return o && o[k] != null ? o[k] : x; });
  }
  if (ENT) ENT.alCambiar(function () { if ($('n-entrar') && otraVez) otraVez(); });
  function pantalla(html) {
    document.body.className = 'u'; document.body.innerHTML = '<div class="kz">' + html + '</div>';
    if (ENT && $('n-entrar')) ENT.montar();
  }
  /**
   * T1171 · KANBAN.contacto = { whatsapp: '34600000000', correo }: a quién escribe quien no puede entrar. Sin él, la entrada dice
   * lo de siempre. El enlace a su WhatsApp, con el mensaje ya escrito si lo lleva.
   */
  function porWhatsApp(clase, dice, mensaje) {
    var n = String(C.contacto.whatsapp);
    return '<a' + (clase ? ' class="' + clase + '"' : '') + ' href="https://wa.me/' + texto(n) + (mensaje ? '?text=' + texto(encodeURIComponent(mensaje)) : '') + '" target="_blank" rel="noopener">' + texto(dice || telefonoClaro(n)) + '</a>';
  }
  function telefonoClaro(n) { return n.replace(/^34(\d{3})(\d{2})(\d{2})(\d{2})$/, '$1\u00a0$2\u00a0$3\u00a0$4'); } // sin partirse en dos líneas
  function hayContacto() { return !!(C.contacto && C.contacto.whatsapp); }
  /** Ha entrado, pero no tiene ningún papel (o su correo no está dado de alta): a quién pedirlo, y entrar con otro correo. */
  function sinPapel(quien) {
    otraVez = function () { sinPapel(quien); };
    var nombre = String(quien.nombre || '').trim(), correo = quien.correo || '';
    pantalla('<div class="kz-caja" id="n-entrar"><h1>' + texto(te(C.nombreApp || 'Entrar')) + '</h1>' +
      '<p><strong>' + (nombre ? te('Hola, {N}. Aún no tienes nada activado en el portal.', { N: texto(nombre.split(' ')[0]) }) : te('Aún no tienes nada activado en el portal.')) + '</strong></p>' +
      '<p class="kz-ayuda">' + (correo ? te('Escríbenos y te lo activamos. Has entrado con {C}.', { C: '<strong>' + texto(correo) + '</strong>' }) : te('Escríbenos y te lo activamos.')) + '</p>' +
      porWhatsApp('u-btn u-btn-accion', te('Escribir por WhatsApp'), nombre ? te('Hola, soy {N}. He entrado con {C} y aún no tengo nada activado.', { N: nombre, C: correo }) : te('Hola. He entrado con {C} y aún no tengo nada activado.', { C: correo })) +
      '<p class="kz-ayuda">' + texto(telefonoClaro(String(C.contacto.whatsapp))) + (C.contacto.correo ? '<br><a href="mailto:' + texto(C.contacto.correo) + '">' + texto(C.contacto.correo) + '</a>' : '') + '</p>' +
      '<button type="button" class="u-btn" id="n-otra-cuenta">' + te('Entrar con otro correo') + '</button></div>');
    $('n-otra-cuenta').onclick = function () { window.UG.salir(); borrar(); acceso(''); };
  }
  /** No ha podido entrar: con contacto y sin papel, a quién pedirlo; si no, la entrada con el motivo. */
  function sinEntrar(e) { if (e.sinPapel && hayContacto()) sinPapel(e.sinPapel); else acceso(window.UN.enClaro(e)); }
  function cargando(msg) { pantalla('<div class="kz-caja kz-centro" role="status"><div class="u-carga"></div><p>' + texto(msg || 'Cargando…') + '</p></div>'); }
  function falloPantalla(msg) {
    // T0948: sin onclick en línea (la CSP de la página no lo deja).
    pantalla('<div class="kz-caja"><p>' + texto(msg) + '</p><button type="button" class="u-btn" data-n-recargar>Volver a intentarlo</button></div>');
    var r = document.querySelector('[data-n-recargar]');
    if (r) r.addEventListener('click', function () { location.reload(); });
  }

  /** Entrar con Google: el motor dice el nombre del negocio y si tiene sesión larga (T0209); después, «entrar». */
  function acceso(aviso) {
    usoParar(); // T0682: en la pantalla de entrada no hay nadie a quien apuntar
    olvidarSitios(); // T1085
    cargando('Conectando…');
    inicio().then(function (ini) {
      if (window.UG.configurar) window.UG.configurar(ini);
      if (!ini.nucleo) { falloPantalla('Esta web todavía no tiene el núcleo nuevo: abre la web de siempre del negocio.'); return; }
      var titulo = C.nombreApp || ini.titulo || ini.negocio || 'Entrar';
      document.title = titulo;
      var ant = leer() || {};
      // T0391: con Supabase, la web puede entrar también (o solo) con un código al correo.
      var formas = window.UG.formas ? window.UG.formas() : ['google'];
      if (formas.indexOf('codigo') >= 0) { entrarConCodigo(ini, titulo, ant, aviso, formas); return; }
      pantalla('<div class="kz-caja" id="n-entrar">' + bandaDev(ini.nucleo.dev) + '<h1>' + texto(titulo) + '</h1>' +
        '<p class="kz-ayuda">' + texto(ant.persona ? 'Vuelve a entrar con tu cuenta de Google, ' + ant.persona.split(' ')[0] + '.' :
          'Entra con la cuenta de Google con la que te han dado acceso.') + '</p>' +
        '<button type="button" class="u-btn u-btn-accion">' + (ant.persona ? 'Continuar con Google' : 'Entrar con Google') + '</button>' +
        '<p class="kz-aviso" id="n-aviso-entrar">' + texto(aviso || '') + '</p></div>');
      var b = $('n-entrar').querySelector('button');
      b.onclick = function () {
        b.disabled = true; b.textContent = 'Entrando…';
        // T0273: sin pasar la llave que devuelve Google a entrar (su argumento es «como»).
        window.UG.entrar().then(function () { return entrar(); }).then(function (r) {
          window.UG.recordarCorreo(r.correo || '');
          var cred = credDe(r);
          guardar(cred); borrarComo(); marco(cred); // T0273: al entrar con Google, siempre con la cuenta propia
        }, function (e) {
          if (/^CONECTAR:/.test(e.message)) { conectarYEntrar(e); return; }
          b.disabled = false; b.textContent = ant.persona ? 'Continuar con Google' : 'Entrar con Google';
          $('n-aviso-entrar').textContent = window.UN.enClaro(e);
        });
      };
      b.focus();
    }, function (e) { falloPantalla(e.message); });
  }

  /**
   * T0391 · Entrar con un código al correo (y, si la web lo tiene también, con Google): primero el correo y «Enviarme un
   * código»; después, las 6 cifras y «Entrar». En local y DEV el correo no sale: «Ver el buzón de pruebas» lo enseña aquí.
   */
  function entrarConCodigo(ini, titulo, ant, aviso, formas) {
    var conGoogle = formas.indexOf('google') >= 0, correo = bajo(ant.correo || (window.UG.correo && window.UG.correo()) || '');
    function listo(r) {
      window.UG.recordarCorreo(r.correo || '');
      var c = credDe(r);
      guardar(c); borrarComo(); marco(c);
    }
    function paso1(msg) {
      otraVez = function () { var i = $('n-correo'); if (i) correo = i.value; paso1(''); }; // T1137: en otro idioma, con el correo escrito
      pantalla('<div class="kz-caja" id="n-entrar">' + bandaDev(ini.nucleo.dev) + '<h1>' + texto(te(titulo)) + '</h1>' +
        '<p class="kz-ayuda">' + texto(ant.persona ? te('Hola, {N}. Te enviamos un código a tu correo para volver a entrar.', { N: ant.persona.split(' ')[0] }) :
          te('Escribe tu correo y te enviamos un código para entrar. Sin contraseñas.')) + '</p>' +
        '<form id="n-f-correo" class="kz-form" novalidate><label>' + te('Tu correo') + '<input type="email" id="n-correo" autocomplete="email" inputmode="email" ' +
          'autocapitalize="off" spellcheck="false" value="' + texto(correo) + '" required></label>' +
        '<button type="submit" class="u-btn u-btn-accion">' + te('Enviarme un código') + '</button></form>' +
        (conGoogle ? '<p class="kz-o">' + te('o') + '</p><button type="button" class="u-btn" id="n-google">' + te(ant.persona ? 'Continuar con Google' : 'Entrar con Google') + '</button>' : '') +
        '<p class="kz-aviso" id="n-aviso-entrar" role="alert">' + texto(te(msg || '')) + '</p>' +
        (hayContacto() ? '<p class="kz-ayuda" id="n-si-sigue" hidden>' + te('Si sigue sin salir, escríbenos por WhatsApp, {W}.', { W: porWhatsApp() }) + '</p>' : '') + '</div>');
      var f = $('n-f-correo'), b = f.querySelector('button'), i = $('n-correo');
      f.onsubmit = function (e) {
        e.preventDefault();
        b.disabled = true; b.textContent = te('Enviando…'); $('n-aviso-entrar').textContent = '';
        window.UG.pedirCodigo(i.value).then(function (c) { correo = c; paso2(''); }, function (x) {
          b.disabled = false; b.textContent = te(x.reintentar ? 'Volver a intentarlo' : 'Enviarme un código'); $('n-aviso-entrar').textContent = te(x.message);
          if ($('n-si-sigue')) $('n-si-sigue').hidden = !x.reintentar;
          (x.reintentar ? b : i).focus();
        });
      };
      if (conGoogle) {
        var g = $('n-google');
        g.onclick = function () {
          g.disabled = true; g.textContent = te('Entrando…');
          window.UG.entrar().then(function () { return entrar(); }).then(listo, function (x) {
            if (x.sinPapel && hayContacto()) { sinPapel(x.sinPapel); return; } // T1171
            g.disabled = false; g.textContent = te(ant.persona ? 'Continuar con Google' : 'Entrar con Google');
            $('n-aviso-entrar').textContent = te(window.UN.enClaro(x));
          });
        };
      }
      (i.value ? b : i).focus();
    }
    function paso2(msg) {
      otraVez = function () { paso2(''); };
      var dev = !!ini.nucleo.dev;
      pantalla('<div class="kz-caja" id="n-entrar">' + bandaDev(ini.nucleo.dev) + '<h1>' + texto(te(titulo)) + '</h1>' +
        '<p class="kz-ayuda">' + te('Te hemos enviado un código a {C}. Escríbelo aquí: caduca en 10 minutos.', { C: '<strong>' + texto(correo) + '</strong>' }) + '</p>' +
        '<form id="n-f-codigo" class="kz-form" novalidate><label>' + te('Código') + '<input type="text" id="n-codigo" class="kz-codigo" inputmode="numeric" ' +
          'autocomplete="one-time-code" pattern="[0-9]*" maxlength="10" required></label>' +
        '<button type="submit" class="u-btn u-btn-accion">' + te('Entrar') + '</button></form>' +
        '<p class="kz-aviso" id="n-aviso-entrar" role="alert">' + texto(te(msg || '')) + '</p>' +
        '<p class="kz-ayuda">' + (hayContacto() ? te('¿No te llega? Mira en el correo no deseado. Si tampoco está, puede que ese correo no sea el que diste al apuntarte: escríbenos por WhatsApp, {W}.', { W: porWhatsApp() }) :
          te('¿No te llega? Mira en el correo no deseado. Si tampoco está, puede que ese correo no sea el que diste al apuntarte: pídeselo a quien te dio de alta.')) + '</p>' +
        '<div class="kz-otros"><button type="button" class="u-btn" id="n-otro">' + te('Enviarme otro código') + '</button>' +
        '<button type="button" class="u-btn" id="n-cambiar">' + te('Usar otro correo') + '</button></div>' +
        (dev ? '<button type="button" class="u-btn" id="n-buzon">Ver el buzón de pruebas</button><div id="n-buzon-ver" class="kz-buzon" hidden></div>' : '') +
        '</div>');
      var f = $('n-f-codigo'), b = f.querySelector('button'), i = $('n-codigo');
      // Al pegar el código o al ponerlo el móvil (lo sugiere del correo), entra solo; escrito a mano, con «Entrar». Auth
      // manda 6 u 8 cifras según el proyecto: no se sabe cuántas faltan.
      var antes = 0;
      i.oninput = function () {
        i.value = i.value.replace(/\D+/g, '').slice(0, 10);
        var de_golpe = i.value.length - antes >= 6; antes = i.value.length;
        if (de_golpe && !b.disabled) { if (f.requestSubmit) f.requestSubmit(); else f.onsubmit(new Event('submit')); }
      };
      f.onsubmit = function (e) {
        if (e && e.preventDefault) e.preventDefault();
        b.disabled = true; b.textContent = te('Entrando…'); $('n-aviso-entrar').textContent = '';
        window.UG.entrarConCodigo(correo, i.value).then(function () { return entrar(); }).then(listo, function (x) {
          if (x.sinPapel && hayContacto()) { sinPapel(x.sinPapel); return; } // T1171
          b.disabled = false; b.textContent = te('Entrar');
          $('n-aviso-entrar').textContent = te(window.UN.enClaro(x));
          i.select(); i.focus();
        });
      };
      $('n-otro').onclick = function () {
        var o = $('n-otro');
        o.disabled = true; o.textContent = te('Enviando…');
        window.UG.pedirCodigo(correo).then(function () {
          o.textContent = te('Enviado: mira tu correo'); $('n-aviso-entrar').textContent = '';
          setTimeout(function () { if ($('n-otro')) { o.disabled = false; o.textContent = te('Enviarme otro código'); } }, 30000);
        }, function (x) { o.disabled = false; o.textContent = te(x.reintentar ? 'Volver a intentarlo' : 'Enviarme otro código'); $('n-aviso-entrar').textContent = te(x.message); });
      };
      $('n-cambiar').onclick = function () { paso1(''); };
      if (dev) {
        $('n-buzon').onclick = function () {
          var v = $('n-buzon-ver');
          window.UG.buzon(correo).then(function (ms) {
            v.hidden = false;
            v.innerHTML = !ms ? '<p class="u-nota">Aquí no hay buzón de pruebas para ' + texto(correo) + ' (solo los correos de prueba, como los de @ejemplo.com).' +
                (window.UG.entorno === 'dev' ? ' En DEV, además, solo se lee después de entrar con tu Google en «Entrar como» de la app Utilo DEV.' : '') + '</p>' :
              !ms.length ? '<p class="u-nota">No ha llegado nada a ' + texto(correo) + '. Si el correo no está dado de alta, no se envía ningún código.</p>' :
              '<p class="u-nota">Buzón de pruebas: los correos no salen de verdad.</p><p><strong>' + texto(ms[0].asunto) + '</strong></p><p>' + texto(ms[0].texto).replace(/\n/g, '<br>') + '</p>';
          });
        };
      }
      i.focus();
    }
    paso1(aviso);
  }

  /** Falta conectar con la web el Excel de los accesos (permiso «solo los archivos de esta web», T0201). */
  function conectarYEntrar(e) {
    var m = /^CONECTAR:([^:]+):\s*(.*)$/.exec(e.message) || [];
    pantalla('<div class="kz-caja" id="n-con"><h1>' + texto(C.nombreApp || 'Conectar') + '</h1>' +
      '<p class="kz-ayuda">Para que la web pueda usar el Excel del negocio, elígelo una vez en la ventana de Google. Solo hace falta la primera vez.</p>' +
      '<button type="button" class="u-btn u-btn-accion">Conectar el Excel</button><p class="kz-aviso" id="n-aviso-con"></p></div>');
    var b = $('n-con').querySelector('button');
    b.onclick = function () {
      b.disabled = true;
      window.UG.conectar(m[1]).then(function () { location.reload(); }, function (x) { b.disabled = false; $('n-aviso-con').textContent = x.message; });
    };
    b.focus();
  }

  function credDe(r) {
    var o = { persona: r.persona, correo: r.correo || '', perfil: r.perfil || '', admin: !!r.admin, negocio: r.negocio || '', dev: r.dev || '', secciones: r.secciones || [],
      version: r.version || '', versiones: Array.isArray(r.versiones) ? r.versiones : [] }; // T0283
    if (r.persona_id) o.persona_id = r.persona_id; // T0387: con Supabase, el id de la persona (acceso.personas)
    if (Array.isArray(r.roles)) o.roles = r.roles; // T0394: con Supabase, sus roles (ctx.roles); antes se perdían aquí
    if (Array.isArray(r.equipo)) o.equipo = r.equipo; // T0689: quién más trabaja en la app (Mías / Todas de Listado)
    if (r.aviso) o.aviso = String(r.aviso); // T0639: el aviso de arriba (config.json · nucleo.aviso)
    if (r.perfilEnMenu === false) o.perfilEnMenu = false; // T0415: Perfil fuera del menú (se abre con el nombre de la cabecera)
    if (r.como && r.como.correo) o.como = { correo: r.como.correo, persona: r.como.persona || r.como.correo }; // T0273
    if (r.uso && r.uso.app && r.uso.url) { // T0682
      o.uso = { app: String(r.uso.app), url: String(r.uso.url), clave: String(r.uso.clave || '') };
      if (r.uso.sinTexto) o.uso.sinTexto = true; // T1119: los avisos y los errores, sin su texto (nombra jugadoras)
    }
    if (r.buscar && Array.isArray(r.buscar.grupos) && r.buscar.grupos.length) o.buscar = r.buscar; // T0685: la lupa (nucleo.buscar)
    if (r.partes && typeof r.partes === 'object') o.partes = r.partes; // T0742: las tablas que se leen por partes (nucleo.partes)
    if (r.directo && typeof r.directo === 'object' && !Array.isArray(r.directo)) o.directo = r.directo; // T0777: toda la app en directo (nucleo.directo)
    if (r.ocultar && Array.isArray(r.ocultar.tablas)) o.ocultar = { tablas: r.ocultar.tablas, refs: r.ocultar.refs || {}, filas: r.ocultar.filas || {}, columnas: r.ocultar.columnas || {} }; // T0650; T0671: columnas
    return o;
  }

  /** En DEV, la banda «DEV · rama · commit · modo» (la misma que DEV.gs del motor: colores fijos, solo en DEV). */
  // T0446: en la app «Utilo DEV» (dev-ramas/<rama>/), sin banda: la marca de DEV es el marco de la app (dev-ramas/marco.js).
  function bandaDev(t) {
    return t && !APP_DEV ? '<div role="status" id="n-banda" style="position:sticky;top:0;z-index:99999;padding:6px 12px;font:600 13px/1.35 system-ui,sans-serif;text-align:center;' +
      'color:#1C1C1C;background:#FFE08A;border-bottom:2px solid #B88A00;overflow-wrap:anywhere">' + texto(t) + '</div>' : '';
  }

  /** T0639 · El aviso del proyecto (config.json · nucleo.aviso), arriba en todas las secciones; sin él, nada. No se queda
   *  fijo al bajar: no tapa nada. */
  function htmlAviso() { return '<div id="n-aviso-app"></div>'; }

  /** T0672 · El aviso de la sección abierta: el suyo (nucleo.secciones.<id>.aviso; "" = ninguno) o, si no tiene, el del proyecto. */
  function ponerAviso(s) {
    var c = $('n-aviso-app'); if (!c) return;
    var t = s && s.aviso !== undefined ? s.aviso : cred.aviso || '';
    c.innerHTML = t ? '<p class="n-aviso-app" role="note"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/>' +
      '<path d="M12 11v5M12 8h.01"/></svg><span>' + texto(t) + '</span></p>' : '';
  }

  /* ---------- el marco ---------- */

  var cred = null;          // quién ha entrado y sus secciones (lo guardado y, después, lo que dice el motor)
  /* T0749 · Si el menú ya lo ha dicho el motor en esta carga (false mientras se ve el guardado de la última vez y aún no ha
   * contestado: con la sesión caducada, hasta que se toca «Continuar»). Personalizar no se enseña hasta entonces, para no
   * enseñar secciones de antes de un cambio del menú (T0688: Clientes y Prospección, ya Marcas). */
  var alDia = false;
  /** T0749 · El motor ha contestado y el menú no ha cambiado: Personalizar sale donde esperaba (Perfil del marco: [data-n-pers];
   *  la sección Perfil: el evento «un-al-dia» del document). */
  function ponerAlDia() {
    if (alDia) return;
    alDia = true;
    [].forEach.call(document.querySelectorAll('[data-n-pers]'), function (d) { d.innerHTML = htmlPersonalizarDentro(); });
    try { document.dispatchEvent(new CustomEvent('un-al-dia')); } catch (e) { /* navegador sin CustomEvent: nadie más lo escucha */ }
  }
  var actual = '';          // sección abierta
  var abierta = null;       // { id, def } de la sección abierta (para cerrarla al cambiar)
  var sitios = {};          // T1085: ID → { y, guardado }: dónde se dejó cada sección, solo mientras la app está abierta
  var DEF = {};             // secciones registradas: ID → { abrir, cerrar }
  var cargas = {};          // ID → promesa de su JS
  var oyentes = {};         // ID → funciones que quieren saber cuándo cambia una tabla (solo la sección abierta)
  var T = null;             // tablas al momento (kanban4/tablas.js), una copia para todas las secciones

  window.UN = {
    /** T0736 · Sin tildes ni mayúsculas, con la misma longitud (ver plano, arriba): la forma de buscar de todas las secciones. */
    plano: plano,
    /** T0784 · Un código escrito a su manera («bor41» es BOR-004-01): 2 entero, 1 su principio, 0 no (ver casaCodigo, arriba). */
    casaCodigo: casaCodigo,
    /** T0784 · Los trozos de un código: «BOR-004-01» → ['bor', '4', '1'] (ver trozos, arriba). */
    trozos: trozos,
    /** T0229 · El esqueleto de una vista mientras carga (ver esqueleto, arriba): UN.esqueleto('lista' | 'tablero' | 'ficha' | 'bloques', n, aviso). */
    esqueleto: esqueleto,
    /** T1086 · La fila común de una lista (ver fila, arriba): UN.fila({ imagen, nombre, linea, mas, dato, bajo, tono }); filaDato, solo el dato. */
    fila: fila,
    filaDato: filaDato,
    /** T1084 · Un icono del juego de la app, del tamaño de la letra (ver ICONOS, arriba): UN.icono('ok' | 'x' | 'aviso' | 'fuera'…). */
    icono: icono,
    /** T1009 · La ventana para confirmar lo que no tiene vuelta atrás (ver confirmar, abajo): UN.confirmar({ titulo, texto, accion, hacer, hecho }). */
    confirmar: function (o) { return confirmar(o); },
    /** T1154 · La hoja para elegir un día, con atajos, calendario y una nota (ver elegirDia, abajo). */
    elegirDia: function (o) { return elegirDia(o); },
    /** T1006 · Un fallo dicho para quien usa la app (ver fallo, arriba): lo técnico no se enseña, se dice qué hacer. */
    fallo: function (e) { return fallo(e, aQuienAvisar()); },
    /** T1130 · El texto de un error, en claro y sin su prefijo, para pintarlo en la página (el aviso de abajo ya lo hace solo). */
    enClaro: function (e) { return dicho(String((e && e.message) || e || ''), true).replace(PARA_ELLA, ''); },
    /** Cada sección se registra al cargar su JS: UN.registrar('EJEMPLO', { abrir: function (el, ctx) {}, cerrar: function () {} }). */
    registrar: function (id, def) { DEF[String(id).toUpperCase()] = def; },
    /**
     * T0692 · Otra sección que ve quien ha entrado, para usar sus cuentas sin abrirla (las ventas de una marca, de Pedidos, en
     * su ficha de Clientes): su JS (una vez) y su configuración, { id, titulo, def, config }. null si no la ve: lo de esa
     * sección no sale en otra a quien no la tiene (y el motor tampoco le daría sus tablas).
     */
    seccion: function (id) {
      var s = cred ? seccion(String(id || '').toUpperCase()) : null;
      if (!s || !s.web) return Promise.resolve(null);
      return cargar(s).then(function (def) { return { id: s.id, titulo: s.titulo, def: def, config: s.config || {} }; }, function () { return null; });
    },
    /** T0283: el bloque «Versión» de Perfil (vacío si no hay versión: DEV, local sin ejemplo). */
    htmlVersion: function () { return htmlVersion(); },
    /** T0740: el bloque «Aspecto» de Perfil (Claro, Oscuro o Como el móvil); vacío si la app no tiene modo oscuro. */
    htmlAspecto: function () { return htmlAspecto(); },
    /**
     * T0599 · El orden del menú que ha elegido quien personaliza (la sección Listado lo guarda para todos): ids de las
     * secciones. Se recuerda en el dispositivo, para pintar el menú en ese orden desde el principio, y se vuelve a pintar.
     * Sin ids, el de config.json. Lo que no nombra va detrás, como venía.
     */
    ordenMenu: function (ids) {
      if (ids === undefined) return ordenGuardado();
      var antes = JSON.stringify(ordenGuardado());
      try { if (ids && ids.length) localStorage.setItem(ORDEN_CLAVE, JSON.stringify(ids)); else localStorage.removeItem(ORDEN_CLAVE); } catch (e) { /* sin sitio: el orden vale hasta cerrar */ }
      if (cred && JSON.stringify(ordenGuardado()) !== antes) repintarMenu();
    }
  };
  var ORDEN_CLAVE = 'nucleo_orden_' + (C.clave || 'negocio');
  function ordenGuardado() { try { var o = JSON.parse(localStorage.getItem(ORDEN_CLAVE) || '[]'); return Array.isArray(o) ? o.map(String) : []; } catch (e) { return []; } }
  /** Vuelve a pintar solo el menú (con el orden nuevo), con la sección abierta marcada. */
  function repintarMenu() {
    var nav = document.querySelector('nav.sx');
    if (!nav) return;
    var d = document.createElement('div'); d.innerHTML = htmlMenu();
    nav.parentNode.replaceChild(d.firstChild, nav);
    $('n-plegar').onclick = plegar;
    marcarMenu((seccion(actual) || {}).enPerfil ? 'PERFIL' : actual);
    cifras();
  }

  function tablas() {
    if (T) return T;
    // T0275: la copia del dispositivo es de quien ha entrado (sin correo, solo en memoria).
    T = window.UT.crear({ llamar: llamar, clave: C.clave || 'negocio', persona: copiaDe(cred), aviso: aviso, partes: (cred && cred.partes) || {} }); // T0742: partes
    T.en('cambio', function (tabla, info) {
      (oyentes[actual] || []).forEach(function (f) { try { f(tabla, info); } catch (e) { if (window.console) console.error(e); } });
      contarCifras(tabla); // T0412
    });
    T.en('leyendo', actualizando); // T0229
    return T;
  }

  /**
   * T0229 · «Actualizando…» junto al título mientras se pone al día por detrás lo que ya se ha pintado con lo guardado (n:
   * cuántas lecturas van). Sale solo si tarda más de 400 ms, para que una puesta al día rápida no parpadee; se quita al acabar.
   */
  var actTiempo = 0;
  function actualizando(n) {
    var a = $('n-actualizando');
    clearTimeout(actTiempo);
    if (!a) return;
    if (!n) { a.hidden = true; return; }
    actTiempo = setTimeout(function () { if (T && T.leyendo()) a.hidden = false; }, 400);
  }

  /** T0275 · Deja la copia de las tablas de quien estaba (otra persona entra o sale); con olvidar, la borra del dispositivo. */
  function soltarTablas(correo, olvidar) {
    cerrarDirectoTodo(); // T0777: lo que avise ya no es de esta copia
    if (T) { T.cerrar(); T = null; }
    actualizando(0); // T0229: lo que aún se leía era de la copia que se deja
    if (olvidar && correo && window.UT.olvidar) window.UT.olvidar(C.clave || 'negocio', correo);
  }

  /** T1006 · A quién avisa quien ve un fallo que sigue (UN.fallo): con Pedir a Utilo, desde ahí; si administra, a Utilo; si
   *  no, a quien le dio acceso (una jugadora, a su club). */
  function aQuienAvisar() {
    if (!cred) return '';
    if (actual === 'PEDIR') return 'a Utilo';
    if ((cred.secciones || []).some(function (s) { return s.id === 'PEDIR'; })) return 'a Utilo desde «Pedir a Utilo»';
    return cred.admin ? 'a Utilo' : 'a quien te dio acceso';
  }
  /** T1130 · Un mensaje, en claro (enClaro) con los nombres que ve quien ha entrado; tabla: de cuál es, si se sabe. */
  function dicho(m, todo, tabla) {
    var nom = nombresDe((cred && cred.secciones) || [], actual, tabla);
    nom.aQuien = aQuienAvisar();
    return enClaro(m, nom, todo);
  }
  /** Las secciones que ves y, al final, Perfil (la sección PERFIL si el cliente la tiene; si no, la del marco). */
  function todas() {
    var ss = (cred.secciones || []).filter(function (s) { return s.id !== 'PERFIL'; });
    // T0599: en el orden que ha elegido quien personaliza (UN.ordenMenu); las que no nombra, detrás y como venían.
    var o = ordenGuardado();
    if (o.length) ss = ss.filter(function (s) { return o.indexOf(s.id) >= 0; }).sort(function (a, b) { return o.indexOf(a.id) - o.indexOf(b.id); })
      .concat(ss.filter(function (s) { return o.indexOf(s.id) < 0; }));
    var p = (cred.secciones || []).filter(function (s) { return s.id === 'PERFIL'; })[0] || { id: 'PERFIL', titulo: 'Perfil', icono: ICONO_PERFIL, propia: true };
    return ss.concat([p]);
  }
  /** Las del menú: todas menos las que van dentro de Perfil (T0269) y, si el proyecto lo dice (perfilEnMenu: false, T0415),
   *  sin Perfil: se abre con el nombre de la cabecera, que entonces se ve también en el ordenador. */
  function sinPerfil() { return cred && cred.perfilEnMenu === false; }
  function menu() { return todas().filter(function (s) { return !s.enPerfil && !(s.id === 'PERFIL' && sinPerfil()); }); }
  function seccion(id) { return todas().filter(function (s) { return s.id === id; })[0] || null; }

  /* T0629: en el móvil la barra de abajo lleva como mucho MAX_BARRA botones: con más secciones, las MAX_BARRA - 1 primeras
   * y «Más», que abre las demás (y Perfil) en una lista encima de la barra. En el ordenador, el menú de la izquierda las
   * lleva todas (la lista de «Más» se deshace con display: contents y el botón no se ve). */
  var MAX_BARRA = 5;
  function partirMenu(ss) {
    return ss.length > MAX_BARRA ? { barra: ss.slice(0, MAX_BARRA - 1), resto: ss.slice(MAX_BARRA - 1) } : { barra: ss, resto: [] };
  }
  function htmlMenu() {
    var plegado = false;
    try { plegado = localStorage.getItem(MENU_CLAVE) === '1'; } catch (e) { /* sin sitio: el menú, abierto */ }
    document.body.classList.toggle('u-menu-plegado', plegado);
    var et = plegado ? 'Desplegar el menú' : 'Plegar el menú', p = partirMenu(menu());
    function enlace(s) {
      // T0749: draggable="false", para que al mantener apretado iOS no lo levante para arrastrarlo (con -webkit-user-drag en nucleo-2.css).
      return '<a href="?s=' + encodeURIComponent(s.id.toLowerCase()) + '" data-sx="' + texto(s.id) + '" title="' + texto(s.titulo) + '" draggable="false">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true">' + (s.icono || ICONO_SECCION) + '</svg><span>' + (s.corto ? '<span class="sx-largo">' + texto(s.titulo) + '</span><span class="sx-corto">' + texto(s.corto) + '</span>' : texto(s.titulo)) + // T1118: corto, solo en la barra del móvil
       
        (s.id === 'PERFIL' ? '<span class="sx-quien">' + texto(nombreCorto(cred.persona)) + '</span>' : '') + '</span>' +
        (s.cifra ? '<span class="bj-n hay" data-cifra="' + texto(s.id) + '" hidden></span>' : '') + '</a>'; // T0412
    }
    return '<nav class="sx u-sx' + (p.resto.length ? ' sx-mucho' : '') + '" aria-label="Secciones"><div class="sx-in"><div class="sx-cab"><span class="sx-marca">' + texto(C.nombreApp || cred.negocio || '') + '</span>' +
      '<button type="button" class="sx-plegar" id="n-plegar" aria-label="' + et + '" title="' + et + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg></button></div>' +
      (cred.buscar ? '<button type="button" class="sx-buscar" data-n-buscar title="Buscar en toda la app (' + (MAC ? '⌘K' : 'Ctrl+K') + ')">' + ICONO_LUPA +
        '<span>Buscar</span><kbd>' + (MAC ? '⌘K' : 'Ctrl K') + '</kbd></button>' : '') + // T0685: solo en el ordenador (en el móvil, la lupa de la cabecera)
      p.barra.map(enlace).join('') +
      (p.resto.length ? '<div class="sx-resto" id="n-sx-resto">' + p.resto.map(enlace).join('') + '</div>' +
        '<button type="button" class="sx-mas" id="n-sx-mas" aria-expanded="false" aria-controls="n-sx-resto" title="Más secciones">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/></svg>' +
        '<span>Más</span><span class="bj-n hay" id="n-sx-mas-n" hidden></span></button>' : '') + '</div></nav>';
  }
  /** T0629 · Abre o cierra la lista de «Más» (si la barra la tiene). */
  function verMas(si) {
    var b = $('n-sx-mas');
    if (!b) return;
    b.setAttribute('aria-expanded', si ? 'true' : 'false');
    b.parentNode.parentNode.classList.toggle('sx-abierto', !!si);
  }
  /** Marca en el menú la sección abierta; si está dentro de «Más», «Más» también se ve marcado (T0629). */
  function marcarMenu(marcada) {
    [].forEach.call(document.querySelectorAll('.sx a[data-sx]'), function (a) {
      if (a.getAttribute('data-sx') === marcada) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    var b = $('n-sx-mas');
    if (b) b.classList.toggle('sx-dentro', !!document.querySelector('#n-sx-resto a[aria-current]'));
  }
  /** T0629 · Las cifras de lo que va dentro de «Más», sumadas en el botón, para que no se pierdan en el móvil. */
  function cifraMas() {
    var b = $('n-sx-mas-n');
    if (!b) return;
    var n = 0;
    [].forEach.call(document.querySelectorAll('#n-sx-resto [data-cifra]'), function (c) { if (!c.hidden) n += +c.textContent || 0; });
    b.textContent = n ? String(n) : ''; b.hidden = !n;
  }

  /* ---------- La app instalada en el iPhone: se desplaza el body ----------
   * Si se desplaza la página (html), iOS a veces deja lo fijo (la barra de abajo, el «+», la cabecera) donde estaba antes de
   * moverse, en mitad de la lista. Con html quieto no puede (como en T0224). Solo instalada: en Safari sigue desplazándose la
   * página, para que esconda sus barras y tocar la hora suba (T0723). html.n-fija lleva los estilos (nucleo.css) y, con la app
   * abierta, window.scrollTo, window.scrollY y document.scrollingElement son los del body: las secciones no tienen que saberlo. */
  function fijarPagina() {
    if (typeof navigator === 'undefined' || navigator.standalone !== true || Math.min(screen.width, screen.height) >= 700) return; // standalone: solo existe en iOS
    var raiz = document.documentElement, irA = window.scrollTo, mover = window.scrollBy;
    function conBarra() { return !!document.body && document.body.classList.contains('u-con-barra'); }
    raiz.classList.add('n-fija');
    window.scrollTo = function () { if (conBarra()) document.body.scrollTo.apply(document.body, arguments); else irA.apply(window, arguments); };
    window.scrollBy = function () { if (conBarra()) document.body.scrollBy.apply(document.body, arguments); else mover.apply(window, arguments); };
    Object.defineProperty(window, 'scrollY', { configurable: true, get: function () { return (conBarra() ? document.body : raiz).scrollTop; } });
    Object.defineProperty(document, 'scrollingElement', { configurable: true, get: function () { return conBarra() ? document.body : raiz; } });
    // Para que el teclado no tape el campo, iOS sube también html, y a veces no lo baja al esconderlo.
    document.addEventListener('focusout', function () {
      setTimeout(function () {
        var a = document.activeElement;
        if (conBarra() && raiz.scrollTop && !(a && a.matches('input, textarea, select, [contenteditable]'))) irA.call(window, 0, 0);
      }, 100);
    });
  }
  fijarPagina();

  /* ---------- T1087 · el diseño nuevo, detrás de un interruptor ----------
   * KANBAN.disenoNuevo: true en la página de una app (las tres sobre Supabase, desde T1108, y el modo local) pone body.u-nuevo, de la que
   * cuelgan sus estilos, y carga nucleo/diseno.js. Sin él, ni la clase ni el archivo: la app sale como siempre. */
  var NUEVO = C.disenoNuevo === true;
  function diseno() {
    if (!NUEVO) return;
    if (window.UDiseno) { window.UDiseno.marco(); return; }
    if ($('n-diseno')) return; // ya se está cargando: al llegar, coge el marco que haya
    var sc = document.createElement('script');
    sc.id = 'n-diseno'; sc.src = RAIZ + 'nucleo/diseno.js?v=4';
    sc.onload = function () { if (cred && window.UDiseno) window.UDiseno.marco(); };
    sc.onerror = function () { sc.remove(); }; // sin él, buscar y filtrar siguen en su sitio de siempre
    document.head.appendChild(sc);
  }

  function plegar() {
    var p = document.body.classList.toggle('u-menu-plegado');
    this.setAttribute('aria-label', p ? 'Desplegar el menú' : 'Plegar el menú'); this.title = this.getAttribute('aria-label');
    try { if (p) localStorage.setItem(MENU_CLAVE, '1'); else localStorage.removeItem(MENU_CLAVE); } catch (e) { /* sin sitio: vale hasta cerrar */ }
  }

  /** Pinta el marco entero y abre la sección de la URL (o la primera). */
  /** guardado: true si c es lo guardado de la última vez, sin que el motor lo haya dicho en esta carga (T0749). */
  function marco(c, guardado) {
    alDia = !guardado;
    if (T && T.persona() !== copiaDe(c)) soltarTablas();  // T0275: otra persona, otra copia
    if (cerrarVersiones) cerrarVersiones(false);           // T0283: la ventana de novedades se va con el body; sin darla por vista
    // T1085: si se repinta para la misma persona, sigue donde estaba; con otra (o tras salir), se olvida.
    if (cred && copiaDe(cred) === copiaDe(c)) {
      if (dejarSitio()) try { history.replaceState(Object.assign({}, history.state, { y: sitios[actual].y }), ''); } catch (e) { /* solo es la altura a la que estabas */ }
    } else olvidarSitios();
    cred = c;
    document.body.className = 'u u-con-barra' + (cred.como ? ' n-viendo-como' : '') + (sinPerfil() ? ' n-perfil-arriba' : '') + (NUEVO ? ' u-nuevo' : '');
    document.body.innerHTML = bandaDev(cred.dev) + htmlMenu() +
      '<div id="sx-panel">' + htmlComo() + htmlAviso() + '<header class="u-cab n-cab"><h1 id="n-titulo"></h1><span class="n-actualizando" id="n-actualizando" hidden>Actualizando…</span>' + // T0229
      (cred.buscar ? '<button type="button" class="n-lupa" data-n-buscar aria-label="Buscar en toda la app" title="Buscar en toda la app">' + ICONO_LUPA + '</button>' : '') + // T0685
      '<a class="n-quien" href="?s=perfil" data-sx="PERFIL"><span>' + texto(nombreCorto(cred.persona)) + '</span>' + (cred.perfil ? '<small>' + texto(cred.perfil) + '</small>' : '') + '</a></header>' +
      '<main class="u-main n-main" id="n-sec"></main></div>' +
      '<div class="u-aviso" id="n-aviso" role="status" hidden></div>';
    $('n-plegar').onclick = plegar;
    tope();
    usoSegun(cred); // T0682: antes de abrir, para que la primera sección cuente
    abrir(pedida() || menu()[0].id, false);
    avisarVersiones();
    cifras();
    enDirectoTodo(); // T0777
    diseno(); // T1087
    if (cred.buscar) setTimeout(function () { cargarBuscar().catch(function () { /* se adelanta; al abrir el buscador se vuelve a pedir y ahí avisa */ }); }, 1500); // T0685
  }

  /* ---------- T0412 · las cifras del menú ----------
   * Una sección con «cifra» en su modulo.json (montar.js: { tabla, donde, directo, que }) lleva en el menú cuántas filas de
   * esa tabla cumplen «donde» (las Nuevas que puedes atender, en la Bandeja), estés en la sección que estés: el marco la lee
   * con la misma copia de las tablas, la cuenta cada vez que esa tabla cambia y, con Supabase, la vuelve a leer en cuanto
   * cambia algo en las tablas de «directo» (Realtime). Sin nada que contar, no se ve. */
  var cifrasDirecto = [];
  /** T0710 · Las condiciones de una cifra («si»), como las de Listado: es, no, vacio y, en una fecha, desde y hasta en días
   * desde hoy (incluidos; «dias» es el «dias» de la cifra). Sin condiciones, todas.
   * T0751 · nombre(campo, valor): en una columna que apunta a otra tabla (ID_ESTADO), el nombre de esa fila («Hecha»); «es» y
   * «no» valen con el nombre, como en Listado, o con el código guardado (EST04). */
  function cumpleCifra(f, si, dias, nombre) {
    function norm(v) { return plano(v).trim(); }
    function lista(x) { return Array.isArray(x) ? x : [x]; }
    function dia(v) {
      if (v instanceof Date) return isNaN(v) ? null : new Date(v.getFullYear(), v.getMonth(), v.getDate());
      var s = String(v == null ? '' : v).trim(), m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
      if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
      m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(s);
      return m ? new Date(+m[3], +m[2] - 1, +m[1]) : null;
    }
    function d(x) { return x === 'dias' ? dias : x === '-dias' ? -dias : x; }
    var h = new Date(); h = new Date(h.getFullYear(), h.getMonth(), h.getDate());
    return (si || []).every(function (c) {
      var v = f[c.campo], vac = norm(v) === '';
      var n = nombre && !vac ? nombre(c.campo, v) : undefined, vs = [norm(v)].concat(n !== undefined && n !== null ? [norm(n)] : []);
      function hay(x) { var l = lista(x).map(norm); return vs.some(function (y) { return l.indexOf(y) >= 0; }); }
      if (c.es !== undefined && !hay(c.es)) return false;
      if (c.no !== undefined && hay(c.no)) return false;
      if (c.vacio !== undefined && vac !== !!c.vacio) return false;
      if (c.desde !== undefined || c.hasta !== undefined) {
        var x = dia(v); if (!x) return false;
        var k = Math.round((x - h) / 864e5);
        if (c.desde !== undefined && k < d(c.desde)) return false;
        if (c.hasta !== undefined && k > d(c.hasta)) return false;
      }
      return true;
    });
  }
  /** T0751 · El nombre de lo guardado en una columna con referencia (refs: { ID_ESTADO: 'ESTADOS_TAREA' }), como lo enseña
   *  Listado: NOMBRE, TITULO o DETALLE de esa fila. fila(tabla, id) la busca. Sin refs, null (se compara lo guardado). */
  function nombreCifra(refs, fila) {
    if (!refs || !fila || !Object.keys(refs).length) return null;
    return function (campo, v) {
      if (!refs[campo]) return undefined;
      var x = fila(refs[campo], v);
      if (!x) return undefined;
      var k = ['NOMBRE', 'TITULO', 'DETALLE'].filter(function (y) { return x[y] !== undefined && x[y] !== null && String(x[y]).trim() !== ''; })[0];
      return k ? String(x[k]) : undefined;
    };
  }
  /** T0752 · Si la sección abre en «Mías» (cifra.mias: { campo, sinNadie }, de su MIAS) y en el equipo hay alguien más, la cifra
   *  cuenta solo las filas de quien entra, como la lista al abrirla (esMia de Listado): la de su correo y la que no es de nadie,
   *  si administra o su perfil está en sinNadie. Sin eso, todas. q: { correo, perfil, admin, equipo }. */
  function miaCifra(mias, q) {
    var yo = String((q && q.correo) || '').trim().toLowerCase();
    var otro = ((q && q.equipo) || []).some(function (p) { var c = String((p && p.correo) || '').trim().toLowerCase(); return c && c !== yo; });
    if (!mias || !mias.campo || !otro) return function () { return true; };
    return function (f) {
      var v = String((f && f[mias.campo]) || '').trim().toLowerCase();
      return v ? v === yo : !!q.admin || (mias.sinNadie || []).indexOf(String(q.perfil || '')) >= 0;
    };
  }
  function tablasCifra(c) { return [c].concat(c.mas || []).map(function (y) { return y.tabla; }); }
  function contarCifras(tabla) {
    if (!cred || !T) return;
    menu().forEach(function (s) {
      var c = s.cifra;
      if (!c || (tabla && tablasCifra(c).indexOf(tabla) < 0)) return;
      var ns = [c].concat(c.mas || []).map(function (y) { // T0808: y lo de «mas», sumado
        var nom = nombreCifra(y.refs, T.fila ? function (t, id) { return T.fila(t, id); } : null), mia = miaCifra(y.mias, cred);
        return (T.filas(y.tabla) || []).filter(function (f) { return Object.keys(y.donde || {}).every(function (k) { return f[k] === y.donde[k]; }) && mia(f) && cumpleCifra(f, y.si, y.dias, nom); }).length;
      });
      var n = ns.reduce(function (s2, x) { return s2 + x; }, 0);
      var que = [c].concat(c.mas || []).map(function (y, i) { return ns[i] ? ns[i] + (y.que ? ' ' + y.que : '') : ''; }).filter(Boolean).join(' y ');
      var b = document.querySelector('[data-cifra="' + s.id + '"]');
      if (!b) return;
      b.textContent = n ? String(n) : ''; b.hidden = !n;
      b.parentNode.title = s.titulo + (n ? ' · ' + que : '');
      b.parentNode.setAttribute('aria-label', b.parentNode.title);
    });
    cifraMas();
  }
  function cifras() {
    cifrasDirecto.forEach(function (d) { try { d.cerrar(); } catch (e) { /* ya estaba cerrado */ } });
    cifrasDirecto = [];
    menu().filter(function (s) { return s.cifra; }).forEach(function (s) {
      var c = s.cifra, t = tablas(), espera = 0;
      var refs = Object.keys(c.refs || {}).map(function (k) { return c.refs[k]; }); // T0751: para saber sus nombres
      t.leer(tablasCifra(c).concat(refs)).then(function () { contarCifras(c.tabla); }, function () { /* sin número en el menú; al abrir la sección se ve el fallo */ });
      // T1160: con toda la app en directo, su tabla ya se pone al día sola (y «cambio» vuelve a contar).
      if (!(cred && cred.directo) && c.directo && c.directo.length && window.UG && typeof window.UG.enDirecto === 'function') {
        var d = window.UG.enDirecto(c.directo, function () {
          if (espera) return;
          espera = setTimeout(function () { espera = 0; if (T === t) t.refrescar([c.tabla], true).then(function () { contarCifras(c.tabla); }, function () { /* se queda el número de antes hasta el próximo cambio */ }); }, 800);
        });
        if (d) cifrasDirecto.push(d);
      }
    });
  }

  /* ---------- T0777 · toda la app en directo ----------
   * Con Supabase y «directo» en el montaje (config.json · nucleo.directo: true; montar.js pone las tablas de la base que usan
   * sus secciones, todas en la publicación de Realtime; T1160: y las de las vistas que lo dicen en vistas.json), lo que se cambia en otro aparato sale aquí en un segundo, sin tocar
   * nada: el marco escucha esas tablas y, de las que ya tiene en la copia, vuelve a leer la que ha cambiado; tablas.js avisa
   * con «cambio» y la sección abierta se repinta, como al volver a la pestaña. Varios avisos seguidos (una factura con sus
   * líneas), una sola lectura; tras un corte de la conexión ('*'), todas. Mientras hay un cambio propio guardándose, espera:
   * leer entonces podría enseñar un momento lo de antes. */
  var directoTodo = null;
  function cerrarDirectoTodo() {
    if (directoTodo) { try { directoTodo.cerrar(); } catch (e) { /* ya estaba cerrado */ } }
    directoTodo = null;
  }
  function enDirectoTodo() {
    cerrarDirectoTodo();
    if (!cred || !cred.directo || !window.UG || typeof window.UG.enDirecto !== 'function') return;
    tablas();
    directoTodo = escucharTodo({ mapa: cred.directo, enDirecto: window.UG.enDirecto, copia: function () { return T; } });
  }
  /**
   * T0777 · Lo de enDirectoTodo, sin el navegador (para las pruebas). o: { mapa: { tabla de la base: TABLA },
   * T1160: o una lista, [TABLA, VISTA…], si una vista sale de ella;
   * enDirecto(bases, f) → { cerrar } (UG.enDirecto: f(base) por cada cambio y f('*') tras un corte), copia() → la copia de
   * las tablas de ahora (si cambia, lo que llegue ya no es suyo), poner/quitar (setTimeout/clearTimeout), ms (60), pausa (400) }.
   * T1160 · El primer aviso se lee casi en el acto (ms, para juntar los de un mismo cambio); los que llegan mientras se lee, en
   * otra lectura al acabar, con una pausa entre las dos para que una ráfaga no cargue la base.
   * T1163 · Las filas que han cambiado salen en el acto; las vistas que hay que leer enteras (una clasificación), detrás, como
   * mucho una vez cada «calma» (10 s: una jornada con sus goles son cientos de cambios) y nunca con la pestaña escondida (al
   * volver, tablas.js lo pone al día).
   * → { cerrar } o null (sin tablas o sin Realtime).
   */
  function escucharTodo(o) {
    var mapa = o.mapa || {}, bases = Object.keys(mapa);
    if (!bases.length || typeof o.enDirecto !== 'function') return null;
    var t = o.copia(), pend = {}, espera = 0, cerrada = false, ms = o.ms || 60, pausa = o.pausa || 400, leyendo = false;
    var enteras = {}, esperaE = 0, ultimaE = 0, calma = o.calma || 10000, ahora = o.ahora || Date.now;
    var escondida = o.escondida || function () { return typeof document !== 'undefined' && document.visibilityState === 'hidden'; };
    var poner = o.poner || setTimeout, quitar = o.quitar || clearTimeout;
    function leer() {
      espera = 0;
      if (cerrada || o.copia() !== t) return;                       // otra persona, otra copia: la suya ya escucha
      if (t.pendientes()) { espera = poner(leer, ms); return; }      // un cambio propio guardándose: después
      var ns = Object.keys(pend).filter(function (n) { return t.tiene(n); }); // lo que aún no se ha abierto se leerá al abrirlo
      pend = {};
      if (!ns.length) return;
      leyendo = true;
      var fin = function () { leyendo = false; if (!cerrada && Object.keys(pend).length && !espera) espera = poner(leer, pausa); };
      t.refrescarFilas(ns).then(function (faltan) {
        (faltan || []).forEach(function (n) { enteras[n] = 1; });
        if (!cerrada && !esperaE && Object.keys(enteras).length) esperaE = poner(leerEnteras, Math.max(0, ultimaE + calma - ahora()));
        fin();
      }, fin);
    }
    function leerEnteras() {
      esperaE = 0;
      if (cerrada || o.copia() !== t) return;
      if (t.pendientes()) { esperaE = poner(leerEnteras, ms); return; }
      var ns = Object.keys(enteras).filter(function (n) { return t.tiene(n); });
      enteras = {};
      if (!ns.length || escondida()) return;
      ultimaE = ahora();
      t.leerEnteras(ns).then(null, function () {});
    }
    function apuntar(b) { [].concat(mapa[b]).forEach(function (n) { pend[n] = 1; }); }
    var d = o.enDirecto(bases, function (b) {
      if (cerrada) return;
      if (b === '*') bases.forEach(apuntar);
      else if (mapa[b]) apuntar(b);
      else return;
      if (!espera && !leyendo) espera = poner(leer, ms);
    });
    if (!d) return null;
    return { cerrar: function () { cerrada = true; if (espera) quitar(espera); if (esperaE) quitar(esperaE); espera = esperaE = 0; try { d.cerrar(); } catch (e) { /* ya estaba cerrado */ } } };
  }

  /* ---------- T0283 · versión y novedades ---------- */

  // La última versión cuyas novedades se han visto aquí. DEV (dev-rama/, dev-ramas/) comparte dirección con producción: va aparte.
  function vista() { return 'nucleo_version_vista_' + (cred && cred.dev ? 'dev_' : '') + (C.clave || 'negocio'); }
  function leerVista() { try { return localStorage.getItem(vista()); } catch (e) { return null; } }
  function marcarVista() { var v = cred && cred.versiones && cred.versiones[0]; if (v) try { localStorage.setItem(vista(), v.v); } catch (e) { /* sin sitio: se vuelve a enseñar la novedad */ } }
  var cerrarVersiones = null; // la ventana abierta: cerrarVersiones(darPorVista)

  /** Las versiones con novedades que no se han visto en este dispositivo. La primera vez, solo la última que trae novedades
   *  (T0751: aunque después haya salido una de arreglos, que no trae; antes, si la última no traía, no se veía nada). */
  function sinVer() { return versionesSinVer((cred && cred.versiones) || [], leerVista()); }

  /** El bloque «Versión» de Perfil: cuál es y, si hay lista, el botón para ver las novedades. */
  function htmlVersion() {
    if (!cred || !cred.version) return '';
    var vs = cred.versiones || [], ult = vs[0] && vs[0].v === cred.version ? vs[0] : null, nuevas = sinVer().length;
    return '<section class="pf-bloque n-version" aria-label="Versión"><h2 class="n-grupo">Versión</h2>' +
      '<p>Usas la versión <strong>' + texto(cred.version) + '</strong>' + (ult && ult.fecha ? ', del ' + texto(ult.fecha) : '') + '.</p>' +
      (vs.length ? '<div class="n-botones"><button type="button" class="u-btn" data-n-versiones>Ver las novedades' +
        (nuevas ? ' <span class="n-nuevo">' + (nuevas === 1 ? 'nueva' : nuevas + ' nuevas') + '</span>' : '') + '</button></div>' : '') + '</section>';
  }

  /** La ventana de novedades, igual al entrar y desde Perfil (T1083). Arriba, lo que no se ha visto aquí, marcado «Nueva»
   *  (desde Perfil, sin nada nuevo, la última que trae novedades); las demás, plegadas en «Versiones anteriores». Si lo de
   *  arriba pasa de NOVEDADES_CORTA líneas (T0751), solo lo principal y «Ver el resto de lo nuevo». Solo se mueve la lista:
   *  la X arriba y «Entendido» abajo se ven siempre. */
  function verVersiones() {
    if (!cred || !(cred.versiones || []).length || $('n-ver-velo')) return;
    var quitar = null; // T1181: encima del Perfil, Atrás cierra solo las novedades
    var sv = sinVer(), nuevas = sv.map(function (x) { return x.v; }), antes = document.activeElement;
    var reparto = repartoNovedades(cred.versiones, sv), resumen = novedadesCortas(reparto.arriba);
    var ultima = cred.versiones[cred.versiones.length - 1];
    var velo = document.createElement('div');
    velo.className = 'u-velo abierto n-nov-velo'; velo.id = 'n-ver-velo';
    function lineas(ns) { return '<ul>' + ns.map(function (n) { return '<li>' + texto(n) + '</li>'; }).join('') + '</ul>'; }
    function cabeza(x) {
      return '<h3>Versión ' + texto(x.v) + (nuevas.indexOf(x.v) >= 0 ? ' <span class="n-nuevo">Nueva</span>' : '') +
        (x.fecha ? ' <small>' + texto(x.fecha) + '</small>' : '') + '</h3>';
    }
    function lista(xs) {
      return '<ol class="n-versiones">' + xs.map(function (x) {
        var ns = x.novedades || [];
        return '<li>' + cabeza(x) + (ns.length ? lineas(ns)
          : '<p class="u-nota">' + (x === ultima ? 'Primera versión.' : 'Arreglos y mejoras por dentro: nada cambia en cómo se usa.') + '</p>') + '</li>';
      }).join('') + '</ol>';
    }
    function corto() {
      return '<ol class="n-versiones"><li>' + cabeza(resumen.version) + '<p class="u-nota">Lo principal:</p>' + lineas(resumen.lineas) + '</li></ol>';
    }
    var resto = resumen ? resumen.total - resumen.lineas.length : 0;
    velo.innerHTML = '<div class="u-ventana n-nov" role="dialog" aria-modal="true" aria-labelledby="n-ver-t">' +
      '<div class="n-nov-cab"><h2 id="n-ver-t">Novedades</h2><button type="button" class="n-perfil-x" id="n-ver-x" aria-label="Cerrar" title="Cerrar">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' +
      '<div class="n-nov-cuerpo"><div id="n-ver-lista">' + (resumen ? corto() : lista(reparto.arriba)) + '</div>' +
      (resumen && resto > 0 ? '<button type="button" class="u-btn n-nov-resto" id="n-ver-todas">Ver el resto de lo nuevo (' + resto + ' más)</button>' : '') +
      (reparto.plegadas.length ? '<details class="n-nov-antes"><summary>Versiones anteriores</summary>' + lista(reparto.plegadas) + '</details>' : '') +
      '</div><div class="n-nov-pie"><button type="button" class="u-btn u-btn-accion" id="n-ver-cerrar">Entendido</button></div></div>';
    document.body.appendChild(velo);
    if ($('n-ver-todas')) $('n-ver-todas').onclick = function () {
      $('n-ver-lista').innerHTML = lista(reparto.arriba);
      this.parentNode.removeChild(this);
      $('n-ver-cerrar').focus();
    };
    function cerrar(darPorVista) {
      cerrarVersiones = null;
      document.removeEventListener('keydown', tecla, true);
      if (quitar) { quitar(); quitar = null; }
      if (velo.parentNode) velo.parentNode.removeChild(velo);
      if (darPorVista === false) return;
      marcarVista();
      var b = document.querySelector('[data-n-versiones] .n-nuevo'); if (b) b.parentNode.removeChild(b);
      if (antes && antes.focus && document.body.contains(antes)) antes.focus();
    }
    // Escape cierra solo esta ventana (va antes que las de las secciones y no sigue hacia ellas).
    function tecla(e) { if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); cerrar(); } }
    document.addEventListener('keydown', tecla, true);
    cerrarVersiones = cerrar;
    if ($('n-perfil-velo') && atras()) quitar = atras().poner(function () { cerrar(); });
    velo.addEventListener('click', function (e) { if (e.target === velo || e.target.closest('#n-ver-cerrar, #n-ver-x')) cerrar(); });
    $('n-ver-cerrar').focus();
  }

  /**
   * T0415 · Con Perfil fuera del menú (perfilEnMenu: false), el nombre de la cabecera abre el Perfil del marco en una ventana
   * encima de la sección en la que estás: se cierra con ✕, con Escape, con Atrás o pulsando fuera, y sigues donde estabas.
   * T1181 · Desde T1130 no se cerraba: usaba el «quitar» y el «paso» de confirmar(), que aquí no existían. En el móvil sale
   * desde abajo, como las novedades, con la ✕ siempre a la vista.
   */
  function verPerfil() {
    if (!cred || $('n-perfil-velo')) return;
    var quitar = null, paso = 0; // su paso en el historial (Atrás cierra solo el Perfil)
    var antes = document.activeElement, velo = document.createElement('div');
    velo.className = 'u-velo abierto n-perfil-velo'; velo.id = 'n-perfil-velo';
    velo.innerHTML = '<div class="u-ventana n-perfil-ventana" role="dialog" aria-modal="true" aria-labelledby="n-perfil-t"><div class="n-ventana">' +
      '<div class="n-perfil-cab"><h2 id="n-perfil-t">Tu perfil</h2><button type="button" class="n-perfil-x" id="n-perfil-cerrar" aria-label="Cerrar" title="Cerrar">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' + htmlPerfil() + '</div></div>';
    document.body.appendChild(velo);
    perfilSecciones(); correosPerfil(); avisosPerfil();
    function cerrar() {
      document.removeEventListener('keydown', tecla, true);
      paso = encima();
      if (quitar) { quitar(); quitar = null; }
      if (velo.parentNode) velo.parentNode.removeChild(velo);
      if (antes && antes.focus && document.body.contains(antes)) antes.focus();
    }
    // Escape cierra solo esta ventana (si encima está la de las novedades o la de confirmar, primero esa).
    function tecla(e) { if (e.key === 'Escape' && !$('n-ver-velo') && !$('n-conf-velo')) { e.stopPropagation(); e.preventDefault(); cerrar(); } }
    document.addEventListener('keydown', tecla, true);
    if (atras()) quitar = atras().poner(cerrar);
    velo.addEventListener('click', function (e) {
      if (e.target === velo || (e.target.closest && e.target.closest('#n-perfil-cerrar'))) { cerrar(); return; }
      // Lo que lleva a otra parte (entrar como otra persona, una sección de dentro de Perfil) cierra la ventana antes, y va
      // cuando el historial ya ha quitado su paso: si no, la sección se abriría y Atrás la quitaría.
      var va = e.target.closest && e.target.closest('[data-n-como], [data-n-volver], a[data-sx]');
      if (!va || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      e.preventDefault(); e.stopPropagation();
      cerrar();
      asentado(paso, function () {
        if (va.hasAttribute('data-n-volver')) volver(); else if (va.hasAttribute('data-n-como')) verComo();
        else abrir(va.getAttribute('data-sx'), true, va.getAttribute('href'));
      });
    });
    $('n-perfil-cerrar').focus();
  }

  /**
   * T1130 · Atrás (el gesto o el botón) cierra solo lo que está encima: cada cosa que se abre pone un paso en el historial y, al
   * cerrarla con su botón, se quita. Es la misma pila de web/telas/fotos y ambientes (T1129, window.TELAS_ATRAS: se crea
   * al cargar el marco), para que una pregunta sobre una foto cierre la pregunta y no la foto. poner(cerrar) → quitar().
   * T1253 · Atrás tocado nada más abrir lo primero, antes de que tenga su paso (o de que el navegador lo sepa), vuelve a la
   * sección de antes: se cierra lo abierto y se adelanta uno (go(1)), para quedarse en la sección en la que se estaba.
   */
  function atras() {
    if (window.TELAS_ATRAS) return window.TELAS_ATRAS;
    if (!window.history || !window.history.pushState || !window.addEventListener) return null;
    var capas = [], puestas = 0, volviendo = false, pedido = false, puesto = 0;
    var desde = '', base = '', vez = 0; // T1253: la dirección al abrir lo primero, el sitio que queda debajo y qué vuelta se espera
    function dir() { return String((window.location && window.location.href) || ''); }
    function sitio() { return dir() + ' ' + JSON.stringify(window.history.state || null); }
    function cuadrar() {
      pedido = false;
      if (volviendo) return;
      if (!puestas) base = sitio();
      while (puestas < capas.length) { puestas++; puesto = Date.now(); window.history.pushState(Object.assign({}, window.history.state, { encima: puestas }), ''); }
      if (puestas > capas.length) { var n = puestas - capas.length; puestas = capas.length; volviendo = true; window.history.go(-n); }
    }
    function luego() { if (!pedido) { pedido = true; window.setTimeout(cuadrar, 0); } }
    /** Un enlace a un ancla («#…») también da popstate, sin que nadie haya tocado Atrás. */
    function ancla(e) { var d = dir(); return !e.state && d !== desde && d.split('#')[0] === desde.split('#')[0]; }
    /** Otra vez a la sección en la que se estaba. Si no hubiera a dónde adelantar, no se queda esperando. */
    function adelante() {
      var v = ++vez;
      volviendo = true; window.history.go(1);
      window.setTimeout(function () { if (volviendo && vez === v) { volviendo = false; cuadrar(); } }, 1000);
    }
    window.addEventListener('popstate', function (e) {
      if (!volviendo && !puestas && (!capas.length || ancla(e))) return; // es de otro: la ficha o la sección
      e.stopImmediatePropagation();
      if (volviendo) { volviendo = false; vez++; cuadrar(); return; }
      // T1253: sin paso puesto, o recién puesto y el navegador no ha parado en lo de debajo: se ha ido a lo de antes
      var fuera = !puestas || (!(e.state && e.state.encima) && Date.now() - puesto < 1000 && sitio() !== base);
      var sinPaso = capas.length > puestas; // T1109: lo último se acaba de abrir y aún no ha puesto su paso: atrás es solo suyo
      var quedan = Math.min(puestas - 1, Number(e.state && e.state.encima) || 0);
      // T1189: atrás tocado con la página ocupada, justo antes de poner el paso: el navegador vuelve uno de más, y sigue siendo solo de lo último
      if (quedan < puestas - 1 && Date.now() - puesto < 1000) sinPaso = true;
      puestas = Math.max(0, quedan);
      if (fuera) adelante();
      capas.slice(sinPaso ? -1 : puestas).reverse().forEach(function (c) { c.cerrar(); });
      luego();
    }, true);
    window.TELAS_ATRAS = { poner: function (cerrar) {
      var c = { cerrar: cerrar };
      if (!capas.length) desde = dir();
      capas.push(c); luego();
      return function () { var i = capas.indexOf(c); if (i >= 0) { capas.splice(i, 1); luego(); } };
    } };
    return window.TELAS_ATRAS;
  }
  function encima() { return Number(window.history && window.history.state && window.history.state.encima) || 0; }
  /** f, cuando el historial ya ha quitado ese paso (medio segundo como mucho): si no, lo que f abra o cierre se cruzaría con él. */
  function asentado(paso, f) {
    if (!paso) { f(); return; }
    var hasta = Date.now() + 500;
    (function mira() { if (encima() === paso && Date.now() < hasta) window.setTimeout(mira, 10); else f(); })();
  }
  /**
   * T1009 · La ventana para confirmar lo que no tiene vuelta atrás, la misma en todas las secciones (PROTOCOLO_DISENO, «Lo
   * que no tiene vuelta atrás», punto 23): sin icono, alineada a la izquierda; el título es la acción con verbo y objeto
   * («¿Quitar la foto?»), el texto dice lo que se pierde, y abajo «Cancelar» a la izquierda y la acción en el color de error
   * a la derecha, con una ✕ arriba para salir sin decidir. Escape, la ✕, «Cancelar» o pulsar fuera la cierran sin hacer nada.
   * o: { titulo, texto, accion (el texto del botón, con el verbo del título), cuerpo (html de campos, opcional: un motivo),
   *      hacer(ventana) → valor o promesa (si falla, su mensaje sale en la ventana y se puede volver a probar),
   *      hecho(valor) (tras cerrarse, si hacer sale bien), alAbrir(ventana) (para los campos del cuerpo) }.
   */
  function confirmar(o) {
    o = o || {};
    var quitar = null, paso = 0; // T1130: su paso en el historial (Atrás cierra solo la pregunta)
    var previo = $('n-conf-velo'); if (previo && previo.cerrar) previo.cerrar();
    var antes = document.activeElement, velo = document.createElement('div');
    velo.className = 'u-velo abierto n-conf-velo'; velo.id = 'n-conf-velo';
    velo.innerHTML = '<div class="u-ventana n-confirmar" role="alertdialog" aria-modal="true" aria-labelledby="n-conf-t"' +
      (o.texto ? ' aria-describedby="n-conf-d"' : '') + '><form class="n-ventana" novalidate>' +
      '<div class="n-perfil-cab"><h2 id="n-conf-t">' + texto(o.titulo) + '</h2><button type="button" class="n-perfil-x" data-n-conf-no aria-label="Cerrar" title="Cerrar">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' +
      (o.texto ? '<p id="n-conf-d" class="n-conf-texto">' + texto(o.texto) + '</p>' : '') + (o.cuerpo || '') +
      '<p class="u-error" role="alert" hidden></p>' +
      '<div class="n-botones"><button type="button" class="u-btn" data-n-conf-no>Cancelar</button>' +
      '<button type="submit" class="u-btn u-btn-peligro">' + texto(o.accion || 'Confirmar') + '</button></div></form></div>';
    document.body.appendChild(velo);
    var form = velo.querySelector('form'), si = form.querySelector('[type=submit]'), err = form.querySelector('.u-error'), haciendo = false;
    function cerrar() {
      document.removeEventListener('keydown', tecla, true);
      paso = encima();
      if (quitar) { quitar(); quitar = null; }
      if (velo.parentNode) velo.parentNode.removeChild(velo);
      if (antes && antes.focus && document.body.contains(antes)) antes.focus();
    }
    velo.cerrar = cerrar;
    // Escape cierra solo esta ventana, que va encima de la de la sección (no sigue hacia ella).
    function tecla(e) { if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); if (!haciendo) cerrar(); } }
    document.addEventListener('keydown', tecla, true);
    if (atras()) quitar = atras().poner(function () { if (!haciendo) cerrar(); }); // mientras lo hace, Atrás no la cierra
    velo.addEventListener('click', function (e) {
      e.stopPropagation();
      if (haciendo) return;
      if (e.target === velo || (e.target.closest && e.target.closest('[data-n-conf-no]'))) cerrar();
    });
    form.onsubmit = function (e) {
      e.preventDefault();
      if (haciendo) return;
      haciendo = true; si.disabled = true; err.hidden = true; err.textContent = '';
      Promise.resolve().then(function () { return o.hacer ? o.hacer(form) : null; }).then(function (v) {
        haciendo = false; cerrar();
        if (o.hecho) asentado(paso, function () { o.hecho(v); });
      }, function (x) {
        haciendo = false; si.disabled = false;
        err.textContent = String((x && x.message) || x || 'No se ha podido hacer. Vuelve a probar.').replace(/^Error:\s*/, ''); err.hidden = false;
      });
    };
    if (o.alAbrir) o.alAbrir(form);
    // El foco, en «Cancelar»: lo seguro, y en el móvil no abre el teclado de un campo.
    form.querySelector('.n-botones [data-n-conf-no]').focus();
    return cerrar;
  }

  /**
   * T1154 · Elegir un día: la ventana de confirmar con unos atajos, el mes a la vista y, si se quiere, una nota. Un día se elige
   * tocándolo y el botón lo dice («Dejar para el lunes 4 de enero»); hasta mañana no se puede. Las fechas, 'aaaa-mm-dd'.
   * o: { titulo, texto, atajos: [{ txt, el }], el (el que ya tenía), nota: { etiqueta, valor } (opcional), accion ('Dejar para el'),
   *      hacer(el, nota) → valor o promesa, hecho(valor, el) }.
   */
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  var SEMANA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  function elegirDia(o) {
    var iso = function (d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); };
    var de = function (s) { var m = /^(\d{4})-(\d\d)-(\d\d)/.exec(s); return new Date(+m[1], +m[2] - 1, +m[3], 12); };
    var largo = function (s) { var d = de(s); return SEMANA[d.getDay()] + ' ' + d.getDate() + ' de ' + MESES[d.getMonth()]; };
    var ahora = new Date(), hoy = iso(ahora), el = o.el && String(o.el).slice(0, 10) > hoy ? String(o.el).slice(0, 10) : '';
    var mes = de(el || iso(new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate() + 1, 12)));
    mes = new Date(mes.getFullYear(), mes.getMonth(), 1, 12);
    var flecha = function (p) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + p + '"/></svg>'; };
    function html() {
      var y = mes.getFullYear(), m = mes.getMonth(), n = new Date(y, m + 1, 0).getDate(), h = '';
      for (var v = (mes.getDay() + 6) % 7; v > 0; v--) h += '<i></i>';
      for (var i = 1; i <= n; i++) {
        var s = iso(new Date(y, m, i, 12));
        h += '<button type="button" data-dia="' + s + '" aria-label="' + largo(s) + '" aria-pressed="' + (s === el) + '"' + (s <= hoy ? ' disabled' : '') + '>' + i + '</button>';
      }
      return '<div class="n-dia-atajos">' + (o.atajos || []).map(function (a) {
        var d = de(a.el);
        return '<button type="button" data-dia="' + texto(a.el) + '" aria-pressed="' + (a.el === el) + '">' + texto(a.txt) + '<small>' + SEMANA[d.getDay()].slice(0, 2) + ' ' + d.getDate() + '</small></button>';
      }).join('') + '</div><div class="n-dia-mes"><button type="button" data-mes="-1" aria-label="Mes anterior"' + (iso(new Date(y, m, 0, 12)) <= hoy ? ' disabled' : '') + '>' + flecha('M15 6l-6 6 6 6') + '</button>' +
        '<b aria-live="polite">' + MESES[m] + ' de ' + y + '</b><button type="button" data-mes="1" aria-label="Mes siguiente">' + flecha('M9 6l6 6-6 6') + '</button></div>' +
        '<div class="n-dia-cal">' + 'lu,ma,mi,ju,vi,sá,do'.split(',').map(function (x) { return '<span aria-hidden="true">' + x + '</span>'; }).join('') + h + '</div>';
    }
    return confirmar({
      titulo: o.titulo || '¿Para qué día?', texto: o.texto, accion: 'Elige el día',
      cuerpo: '<div class="n-dia"></div>' + (o.nota ? '<div class="u-campo"><label class="u-etiqueta" for="n-dia-nota">' + texto(o.nota.etiqueta) + '</label>' +
        '<input id="n-dia-nota" type="text" maxlength="200" autocomplete="off" value="' + texto(o.nota.valor || '') + '"></div>' : ''),
      alAbrir: function (form) {
        var caja = form.querySelector('.n-dia'), si = form.querySelector('[type=submit]');
        form.parentNode.classList.add('n-con-dia'); form.parentNode.setAttribute('role', 'dialog');
        si.classList.remove('u-btn-peligro'); si.classList.add('u-btn-accion');
        var pinta = function () { caja.innerHTML = html(); si.disabled = !el; si.textContent = el ? (o.accion || 'Dejar para el') + ' ' + largo(el) : 'Elige el día'; };
        caja.addEventListener('click', function (e) {
          var b = e.target.closest('button'); if (!b) return;
          var dia = b.getAttribute('data-dia'), m = b.getAttribute('data-mes');
          if (dia) { el = dia; mes = de(dia); mes = new Date(mes.getFullYear(), mes.getMonth(), 1, 12); } else mes = new Date(mes.getFullYear(), mes.getMonth() + Number(m), 1, 12);
          pinta();
          var f = caja.querySelector((b.closest('.n-dia-atajos') ? '.n-dia-atajos ' : '') + (dia ? '[data-dia="' + dia + '"]' : '[data-mes="' + m + '"]:not([disabled])')) || caja.querySelector('[data-mes="1"]');
          if (f) f.focus({ preventScroll: true });
        });
        pinta();
      },
      hacer: function (form) { var n = form.querySelector('#n-dia-nota'); if (!el) throw new Error('Elige el día.'); return o.hacer(el, n ? n.value.trim() : ''); },
      hecho: function (v) { if (o.hecho) o.hecho(v, el); }
    });
  }

  /** Al entrar: si hay novedades sin ver, la ventana se abre sola (una vez; viendo como otra persona, no). */
  function avisarVersiones() {
    if (cred && !cred.como && sinVer().length) verVersiones();
  }

  /* ---------- T0273 · entrar como otra persona ---------- */

  /** La franja de arriba mientras quien administra ve como otra persona. */
  function htmlComo() {
    if (!cred.como) return '';
    return '<div class="n-como" id="n-como" role="status"><p><span>Viendo como</span> <strong>' + texto(cred.persona) + '</strong>' +
      (cred.perfil ? ' · ' + texto(cred.perfil) : '') + '<small>Lo que guardes queda a tu nombre: «' + texto(cred.como.persona + ' como ' + cred.persona) + '».</small></p>' +
      '<button type="button" class="u-btn" data-n-volver>Volver a mi cuenta</button></div>';
  }
  /** Lo que ocupa la franja (--tope), para que lo que se queda fijo arriba al bajar (cabeceras de tabla…) quede debajo. */
  var obsTope = null;
  // T0752: y --alto-cab, lo que ocupa la cabecera de la sección cuando se queda fija arriba (en el móvil, nucleo-2.css), para
  // que lo demás que se pega arriba quede debajo de ella.
  function tope() {
    if (obsTope) { obsTope.disconnect(); obsTope = null; }
    var f = $('n-como') || (NUEVO && $('n-banda')), c = document.querySelector('.n-cab'); // T1087: o la banda de Local y DEV
    var poner = function () {
      var st = document.body.style, fija = c && window.getComputedStyle(c).position === 'sticky';
      if (f) st.setProperty('--tope', f.offsetHeight + 'px'); else st.removeProperty('--tope');
      if (fija) st.setProperty('--alto-cab', c.offsetHeight + 'px'); else st.removeProperty('--alto-cab');
    };
    poner();
    if (window.ResizeObserver && (f || c)) { obsTope = new ResizeObserver(poner); if (f) obsTope.observe(f); if (c) obsTope.observe(c); }
  }

  /** La ventana para elegir como quién entrar: las personas de la tabla de accesos (solo quien administra; lo comprueba el motor). */
  function verComo() {
    if (!cred || !cred.admin || cred.como || window.UG.sinComo || $('n-como-velo')) return;
    var velo = document.createElement('div');
    velo.className = 'u-velo abierto'; velo.id = 'n-como-velo';
    velo.innerHTML = '<div class="u-ventana" role="dialog" aria-modal="true" aria-labelledby="n-como-t"><div class="n-ventana">' +
      '<h2 id="n-como-t">Entrar como otra persona</h2>' +
      '<p class="u-nota">Verás la app como la ve: su perfil, su menú y lo suyo. Puedes guardar cambios, y quedarán a tu nombre. ' +
      'Se usan tus permisos de Google: si no tiene compartido algún Excel, tú sí verás lo que hay en él.</p>' +
      '<label class="u-campo"><span class="u-etiqueta">Buscar</span><input type="search" id="n-como-buscar" placeholder="Nombre, correo o perfil" autocomplete="off"></label>' +
      '<div id="n-como-lista" aria-live="polite"><div class="kz-centro" role="status"><div class="u-carga"></div></div></div>' +
      '<div class="n-botones"><button type="button" class="u-btn" id="n-como-cerrar">Cerrar sin elegir</button></div></div></div>';
    document.body.appendChild(velo);
    var lista = $('n-como-lista'), buscar = $('n-como-buscar'), ps = null, antes = document.activeElement;
    function cerrar() {
      document.removeEventListener('keydown', tecla);
      if (velo.parentNode) velo.parentNode.removeChild(velo);
      if (antes && antes.focus && document.body.contains(antes)) antes.focus();
    }
    function tecla(e) { if (e.key === 'Escape') cerrar(); }
    function pintar() {
      if (!ps) return;
      var q = bajo(buscar.value), xs = ps.filter(function (p) { return !q || bajo(p.persona + ' ' + p.correo + ' ' + p.perfil).indexOf(q) >= 0; });
      lista.innerHTML = !ps.length ? '<p class="u-vacio">No hay nadie más con acceso a la app. Se añade en la tabla de accesos del negocio.</p>' :
        !xs.length ? '<p class="u-vacio">Nadie coincide con «' + texto(buscar.value) + '». Prueba con otra parte del nombre o del correo.</p>' :
        '<ul class="n-como-lista">' + xs.map(function (p) {
          return '<li><button type="button" data-c="' + texto(p.correo) + '"><strong>' + texto(p.persona) + '</strong><span>' + texto(p.perfil) + ' · ' + texto(p.correo) + '</span></button></li>';
        }).join('') + '</ul>';
    }
    document.addEventListener('keydown', tecla);
    velo.addEventListener('click', function (e) {
      if (e.target === velo || e.target.id === 'n-como-cerrar') { cerrar(); return; }
      var b = e.target.closest && e.target.closest('button[data-c]');
      if (!b) return;
      var p = ps.filter(function (x) { return x.correo === b.getAttribute('data-c'); })[0];
      [].forEach.call(lista.querySelectorAll('button'), function (x) { x.disabled = true; });
      lista.insertAdjacentHTML('afterbegin', '<p class="u-nota" role="status">Entrando como ' + texto(p.persona) + '…</p>');
      entrarComo(p.correo).then(cerrar, function (x) {
        pintar();
        lista.insertAdjacentHTML('afterbegin', '<p class="u-error" role="alert">No se ha podido entrar como ' + texto(p.persona) + ': ' +
          texto(String(x.message).replace(/^\w+:\s*/, '')) + '</p>');
      });
    });
    buscar.addEventListener('input', pintar);
    buscar.focus();
    llamar('nucleoPersonas').then(function (r) { ps = r || []; pintar(); }, function (e) {
      lista.innerHTML = '<p class="u-error" role="alert">No se ha podido cargar la lista: ' + texto(e.message) + '</p><p class="u-nota">Cierra esta ventana y vuelve a probar.</p>';
    });
  }

  /** Entra como esa persona: el motor dice qué ve y lo comprueba; la pantalla se pinta como la suya. */
  function entrarComo(correo) {
    return entrar(correo).then(function (r) {
      var c = credDe(r);
      if (!c.como) throw new Error('El motor no ha dejado entrar como esa persona.');
      guardarComo(c);
      marco(c);
    }, function (e) { throw new Error(String(e.message).replace(/^(COMO|ACCESO):\s*/, '')); });
  }

  /** Vuelve a la cuenta de quien administra y borra del dispositivo la copia de lo que ha visto como la otra persona. */
  function volver(msg) {
    var c = cred;
    borrarComo();
    if (c && c.como) soltarTablas(copiaDe(c), true);
    var g = leer();
    if (!g || !g.persona) { acceso(msg || ''); return; }
    marco(g, true);
    comprobar();
    if (msg) aviso(msg);
  }

  function pedida() {
    var s = String(new URLSearchParams(location.search).get('s') || '').toUpperCase();
    return seccion(s) ? s : '';
  }

  /**
   * Abre una sección dentro del marco: título, menú, su JS (la primera vez) y su abrir(el, ctx). Con push, la apunta en la
   * URL; href, si el enlace lleva algo más para la sección (T0269: ?s=kanban&asignado=…).
   * T1085: al volver a una sección, sigue donde se dejó (cuánto se había bajado y lo que ella recuerda: ctx.recordar). Un
   * enlace que lleva algo más manda: esa vez no se pone nada de lo recordado.
   * T1207: con encima (un enlace con data-encima, el de la ficha de una tarea), detrás se sigue viendo la sección de la que se
   * viene, quieta y donde estaba, con su título y su sitio en el menú; de la nueva solo se ven sus ventanas (.n-sobre).
   */
  function abrir(id, push, href, encima) {
    var s = seccion(id) || menu()[0], antes = actual, yDeja = dejarSitio() ? sitios[antes].y : bajado();
    soltarSitio();
    var fondo = encima && push && abierta && antes !== s.id ? fondoDe($('n-sec')) : null;
    var sitio = (!push || !conMas(href)) && sitios[s.id] || null;
    if (abierta && abierta.def && abierta.def.cerrar) { try { abierta.def.cerrar(); } catch (e) { /* la que se cierra no frena a la que se abre */ } }
    abierta = null;
    oyentes[actual] = [];
    actual = s.id;
    if (!fondo) marcarMenu(s.enPerfil ? 'PERFIL' : s.id); // una sección de dentro de Perfil marca Perfil en el menú (T0269)
    verMas(false);
    usar(function (u) { u.seccion(s.id, s.tituloUso || s.titulo); }); // T0682; T1119: con el título de siempre
    if (!fondo) rotular(s);
    if (push) {
      // T0420: cuánto habías bajado donde estabas y de qué sección vienes, para que «atrás» (o «Volver a …» de la ficha de
      // una tarea abierta desde Para mí o Entregas) te deje donde estabas.
      try { history.replaceState(Object.assign({}, history.state, { y: yDeja }), ''); } catch (e) { /* solo es la altura a la que estabas */ }
      history.pushState({ s: s.id, desde: antes && antes !== s.id ? antes : '' }, '', href && /^\?s=/.test(href) ? href : '?s=' + s.id.toLowerCase());
    }
    var st = history.state || {}, y = (!push && st.y !== undefined ? st.y : sitio && sitio.y) || 0;
    if (!fondo) { window.scrollTo(0, 0); document.body.scrollTop = 0; }
    // T0292: cada sección recibe un <main> nuevo, sin los oyentes que le pusieron las de antes (si no, un clic en otra
    // sección también lo atendía la anterior, y volver a una le duplicaba los suyos).
    // T1218: y sin las clases que se puso la anterior: con la de Hoy (su ancho de lectura), Economía se quedaba estrecha.
    var viejo = $('n-sec'), el = viejo.cloneNode(false);
    // T1248: ni su style: si se sale de una sección aún escondida (espera su hoja de estilos), la nueva no se veía.
    el.className = 'u-main n-main';
    el.removeAttribute('style');
    if (fondo) { el.classList.add('n-sobre'); el.appendChild(fondo); }
    viejo.parentNode.replaceChild(el, viejo);
    if (fondo) bajarA(yDeja);
    if (s.propia) { el.innerHTML = htmlPerfil(); perfilSecciones(); correosPerfil(); avisosPerfil(); if (y) alSitio(s.id, y); return; }
    // T0229: mientras llega el JS de la sección, su esqueleto (una lista, lo más común); la hoja lo enseña pasados 150 ms.
    if (!fondo) el.innerHTML = esqueleto('lista');
    cargar(s).then(function (def) {
      if (actual !== s.id) return;
      el.innerHTML = '';
      abierta = { id: s.id, def: def, recuerda: [], sitio: sitio };
      def.abrir(el, ctxDe(s));
      // Al final y no al principio: si comparten algún id, el primero es el de la sección abierta.
      if (fondo && el.classList.contains('n-sobre')) { el.appendChild(fondo); bajarA(yDeja); }
      if (y) alSitio(s.id, y);
    }, function () {
      if (actual === s.id) quitarFondo();
      if (actual === s.id) el.innerHTML = '<p>No se ha podido cargar ' + texto(s.titulo) + '.</p><p class="u-nota">Comprueba la conexión y vuelve a abrir la sección.</p>';
    });
  }

  /** El título de la sección, en la cabecera y en la pestaña, y su aviso. */
  function rotular(s) {
    $('n-titulo').textContent = s.titulo;
    ponerAviso(s);
    document.title = s.titulo + ' · ' + (C.nombreApp || cred.negocio || '');
  }
  /** T1207 · Lo que se ve de una sección, quieto (ni se toca ni se lee), para dejarlo detrás de una ficha; sin sus ventanas. */
  function fondoDe(sec) {
    var f = document.createElement('div');
    f.className = sec.className + ' n-fondo';
    f.setAttribute('aria-hidden', 'true'); f.setAttribute('inert', '');
    f.innerHTML = sec.innerHTML;
    [].forEach.call(f.querySelectorAll('.abierto'), function (x) { x.classList.remove('abierto'); });
    return f;
  }
  /** T1207 · La sección abierta encima de otra pasa a verse entera (se ha cerrado su ficha sin volver atrás, o no la hay). */
  function quitarFondo() {
    var el = $('n-sec'), s = seccion(actual), f = el && el.querySelector('.n-fondo');
    if (!s || !el || !el.classList.contains('n-sobre')) return;
    el.classList.remove('n-sobre');
    if (f) f.remove();
    marcarMenu(s.enPerfil ? 'PERFIL' : s.id);
    rotular(s);
    bajarA(0);
  }
  function bajarA(y) { window.scrollTo(0, y); document.body.scrollTop = y; } // T0722 (R49): en el iPhone quien se desplaza es body

  function bajado() { return window.scrollY || document.documentElement.scrollTop || document.body.scrollTop || 0; }
  /**
   * T0420 · Vuelve a bajar hasta y en cuanto la sección es lo bastante larga (pinta con lo guardado y luego trae lo último).
   * T1085: se coloca en el mismo momento en que la sección pinta (antes de que se vea), no cada cierto tiempo: así no salta
   * cuando llega lo que tardaba. Si la lista es ahora más corta, se queda al final. En cuanto se toca la pantalla, se deja
   * (el menú no cuenta: quien pasa deprisa por una sección que aún carga no pierde su sitio).
   */
  var yendo = null; // { y, soltar }: mientras se está volviendo al sitio
  function soltarSitio() { if (yendo) yendo.soltar(); }
  function alSitio(id, y) {
    soltarSitio();
    var puesto = 0, llega = false, reloj = 0, ob = null, el = $('n-sec'), gestos = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
    function soltar() {
      clearTimeout(reloj);
      if (ob) ob.disconnect();
      gestos.forEach(function (g) { window.removeEventListener(g, gesto, true); });
      window.removeEventListener('scroll', movido, true);
      if (el) el.removeEventListener('load', poner, true);
      yendo = null;
    }
    function gesto(e) { if (!(e.target && e.target.closest && e.target.closest('.sx'))) soltar(); }
    function movido() { if (Math.abs(bajado() - puesto) > 2) soltar(); } // lo ha movido otro: la persona o la sección
    function poner() {
      if (actual !== id) { soltar(); return; }
      // T0722 (R49): en el iPhone quien se desplaza es body, no la ventana: se mueven los dos.
      if (Math.abs(bajado() - y) > 2) { window.scrollTo(0, y); document.body.scrollTop = y; }
      puesto = bajado();
      // Ya está: un poco más, por si al llegar lo último se vuelve a pintar.
      if (!llega && Math.abs(puesto - y) <= 2) { llega = true; clearTimeout(reloj); reloj = setTimeout(soltar, 3000); }
    }
    yendo = { y: y, soltar: soltar };
    reloj = setTimeout(soltar, 30000);
    if (window.MutationObserver && el) {
      ob = new MutationObserver(poner);
      ob.observe(el, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden', 'style', 'open'] });
    }
    if (el) el.addEventListener('load', poner, true); // una foto que llega y alarga la lista
    gestos.forEach(function (g) { window.addEventListener(g, gesto, { capture: true, passive: true }); });
    window.addEventListener('scroll', movido, true);
    poner();
  }

  /* ---------- T1085 · el sitio de cada sección ---------- */

  /** Apunta dónde se deja la sección abierta (una vez). Si aún no había cargado, se queda lo que ya se sabía. → si lo ha apuntado. */
  function dejarSitio() {
    var a = abierta, propia = !a && (seccion(actual) || {}).propia;
    if (!$('n-sec') || (!a && !propia) || (a && a.dejada)) return false;
    var g = [];
    if (a) {
      a.dejada = true;
      a.recuerda.forEach(function (r) {
        var o = {};
        r.claves.forEach(function (k) { if (r.de[k] !== undefined) o[k] = r.de[k]; });
        try { g.push(JSON.parse(JSON.stringify(o))); } catch (e) { g.push({}); }
      });
    }
    sitios[actual] = { y: yendo ? yendo.y : bajado(), guardado: g };
    return true;
  }
  function olvidarSitios() {
    sitios = {};
    soltarSitio();
    // Ni «atrás» ni volver a cargar bajan a donde estaba la persona de antes (al abrir la app no hay nadie antes: se queda).
    if (cred && history.state && history.state.y) try { history.replaceState(Object.assign({}, history.state, { y: 0 }), ''); } catch (e) { /* solo es la altura a la que estabas */ }
    if (abierta) abierta.dejada = true; // lo de la persona de antes no se apunta al cerrarla
  }
  /** ctx.recordar: pone en «de» lo que esta sección recordó con esas claves y lo vuelve a apuntar al salir. → si había algo. */
  function recordar(id, de, claves) {
    if (!abierta || abierta.id !== id) return false;
    var antes = abierta.sitio && abierta.sitio.guardado[abierta.recuerda.length];
    abierta.recuerda.push({ de: de, claves: claves });
    if (!antes) return false;
    // Una copia: lo que la sección cambie después no toca lo apuntado.
    Object.assign(de, JSON.parse(JSON.stringify(antes)));
    return true;
  }
  /** ¿El enlace lleva algo más que la sección (?s=equipos&ficha=…)? */
  function conMas(href) {
    var n = 0;
    new URLSearchParams(String(href || '').replace(/^[^?]*/, '').replace(/#.*$/, '')).forEach(function (v, k) { if (k !== 's') n++; });
    return n > 0;
  }
  /** Tocar en el menú la sección en la que ya se está: al principio, con movimiento (sin él si el móvil pide menos). */
  function alPrincipio() {
    soltarSitio();
    var o = { top: 0, behavior: window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' };
    window.scrollTo(o);
    if (document.body.scrollTo) document.body.scrollTo(o); // en el iPhone se desplaza body
  }

  /** El JS de una sección, una vez. */
  function cargar(s) {
    // T0599: una sección que sale varias veces en el menú (Seguimiento y Clientes, las dos de Listado) lleva en «base» el id
    // con el que se registra su JS, que se carga una sola vez.
    var k = s.base || s.id;
    if (DEF[k]) return Promise.resolve(DEF[k]);
    if (cargas[k]) return cargas[k];
    cargas[k] = new Promise(function (ok, ko) {
      var sc = document.createElement('script');
      sc.src = RAIZ + s.web + '?v=' + encodeURIComponent(s.version || '1');
      sc.onload = function () { if (DEF[k]) ok(DEF[k]); else ko(new Error('La sección ' + k + ' no se ha registrado.')); };
      sc.onerror = function () { delete cargas[k]; ko(new Error('No se ha podido cargar la sección.')); };
      document.head.appendChild(sc);
    });
    return cargas[k];
  }

  /**
   * Lo que recibe cada sección en abrir(el, ctx):
   * - id, titulo, persona, perfil, admin y config (su personalización de config.json · nucleo, con los valores por defecto).
   * - autor (T0273): el nombre para lo que se apunta (como ctx.autor del motor).
   * - correo y secciones (T0259): la cuenta con la que ha entrado y las secciones que ve ({ id, titulo }), en orden; las de
   *   dentro de Perfil, con enPerfil e icono (T0269).
   * - tablas: las tablas al momento (UT de kanban4/tablas.js): leer, filas, fila, actualizar, crear, borrar.
   * - alCambiar(f): f(tabla, info) cada vez que cambia una tabla, solo mientras la sección está abierta.
   * - llamar(fn, args): una función de su «api» del motor (recibe ctx en el motor). Devuelve una promesa.
   * - aviso(texto): mensaje corto abajo de la pantalla. ponerTitulo(texto): cambia el título de la cabecera.
   * - abierta(): si la sección sigue abierta (para no pintar tarde en otra).
   * - enDirecto(tablas, f) (T0386, solo con Supabase; si no, null): f(tabla) en cuanto cambia algo en esas tablas de la base.
   * - mirar(persona) (T1125, solo con Supabase; si no, null): lo que ve otra persona, solo para mirar (ver mirar, más abajo).
   * - personaId (T0387, solo con Supabase; si no, ''): el id de quien ha entrado, el de las columnas persona (ASIGNADO…).
   * - roles (T0417, solo con Supabase; si no, []): sus roles, [{ rol, ambito, ambito_id }], para no ofrecer lo que la base no le
   *   deja (en qué iniciativas es responsable). La que manda sigue siendo la base.
   * - ocultar (T0650): lo que su perfil no ve (config.json · nucleo.ocultar): { tablas, refs: { TABLA: [columnas] }, filas: { TABLA:
   *   { COLUMNA: [valores] } } } o null. La sección no pide esas tablas, no enseña esas columnas ni ofrece esos valores; el motor no las da.
   * - recordar(objeto, claves) (T1085): lo que la sección quiere encontrar igual al volver a ella (su filtro, su orden, lo
   *   buscado): pone en el objeto lo de la última vez y lo apunta al salir. Solo mientras la app está abierta.
   * - desde y volver() (T0420): la sección de la que se viene con un enlace ({ id, titulo } o null) y volver a ella como estaba.
   */
  function ctxDe(s) {
    return {
      id: s.id, titulo: s.titulo, persona: cred.persona, perfil: cred.perfil, admin: cred.admin, config: s.config || {},
      // T0259: las secciones que ves, en orden; T0269: con enPerfil (y su icono) las que van dentro de Perfil.
      // T0273: como, quien administra si está viendo como esta persona ({ correo, persona }); verComo, la ventana para elegir (solo quien administra).
      como: cred.como || null, verComo: cred.admin && !cred.como && !window.UG.sinComo ? verComo : null, // T0386: con Supabase, no
      // T0273: el nombre con el que se apunta lo que hace (HISTORIAL…), como en el motor: «Javi Canela como Ana».
      autor: cred.como ? cred.como.persona + ' como ' + cred.persona : cred.persona,
      personaId: cred.persona_id || '', // T0387
      version: cred.version || '', // T0865: la versión publicada (Pedir a Utilo la manda con cada petición)
      roles: cred.roles || [], // T0417
      // T0689: quien administra y las personas con perfil ([{ persona, correo, admin }]), si una sección que ve usa MIAS; si no, [].
      equipo: cred.equipo || [],
      // T0650: lo que su perfil no ve (nucleo.ocultar del motor): { tablas, refs: { TABLA: [columnas que apuntan a una oculta] },
      // filas: { TABLA: { COLUMNA: [valores que no ve] } } } o null.
      ocultar: cred.ocultar || null,
      // T0420: la sección de la que vienes ({ id, titulo }, o null si se ha entrado directo) y volver a ella como estaba.
      desde: (function () { var d = history.state && history.state.desde, x = d && seccion(d); return x ? { id: x.id, titulo: x.titulo } : null; })(),
      volver: function () { history.back(); },
      quitarFondo: function () { if (actual === s.id) quitarFondo(); }, // T1207
      recordar: function (de, claves) { return recordar(s.id, de, claves); }, // T1085
      disenoNuevo: NUEVO, // T1087
      alDia: function () { return alDia; }, // T0749: si el menú (secciones) ya lo ha dicho el motor en esta carga
      correo: cred.correo || '', secciones: todas().map(function (x) {
        if (x.enPerfil) return { id: x.id, titulo: x.titulo, icono: x.icono || '', enPerfil: true };
        // T0644: las que esta persona personaliza (Listado: quien administra o su perfil en PERSONALIZAN) salen en su Perfil.
        return personaliza(x) ? { id: x.id, titulo: x.titulo, personaliza: true } : { id: x.id, titulo: x.titulo };
      }),
      tablas: tablas(),
      alCambiar: function (f) { (oyentes[s.id] = oyentes[s.id] || []).push(f); },
      llamar: llamar,
      aviso: aviso,
      ponerTitulo: function (t) { if (actual === s.id) $('n-titulo').textContent = t; },
      abierta: function () { return actual === s.id; },
      // T0386: con Supabase, enDirecto(tablas, f): f(tabla) en cuanto cambia algo en esas tablas de la base (null si no se puede).
      // T1160 · enDirectoTodo: el marco ya pone al día las tablas de la copia en cuanto cambian; la sección no las vuelve a leer.
      enDirectoTodo: !!(cred && cred.directo),
      enDirecto: window.UG && typeof window.UG.enDirecto === 'function' ? function (ts, f) { return window.UG.enDirecto(ts, f); } : null,
      mirar: window.UG && typeof window.UG.mirar === 'function' ? function (persona) { return mirar(s, persona); } : null // T1125
    };
  }

  /**
   * T1125 · ctx.mirar(persona) (solo con Supabase; si no, null): lo que ve otra persona, con sus permisos y sin poder cambiar
   * nada, dentro de la sección que lo pide (anfitriona). Promesa de { nombre, roles, secciones: [{ id, titulo }], abrir }.
   * abrir(id, el, op): esa sección, tal como la ve, en el; op.partido…, lo que pediría un enlace. Devuelve { cerrar } y hay que
   * llamarla al salir. La sección recibe ctx.mirando = { nombre, …op }: quita sus botones, habla en tercera persona y no
   * recuerda nada. Sus tablas son otras, solo en memoria: ni leen ni tocan la copia de quien mira.
   */
  function mirar(anfitriona, persona) {
    return window.UG.mirar(persona).then(function (q) {
      return { nombre: q.nombre, roles: q.roles, secciones: q.secciones, abrir: function (id, el, op) {
        var suya = q.secciones.filter(function (x) { return x.id === id; })[0], s = suya && seccion(id);
        var viva = true, def = null, T2 = null, oyen = [];
        if (!s) return { cerrar: function () {} };
        el.innerHTML = esqueleto('lista');
        cargar(s).then(function (d) {
          if (!viva || actual !== anfitriona.id) return;
          T2 = window.UT.crear({ llamar: q.llamar, clave: 'mirando', persona: '', aviso: aviso });
          T2.en('cambio', function (tabla, info) { oyen.forEach(function (f) { try { f(tabla, info); } catch (e) { if (window.console) console.error(e); } }); });
          def = d;
          el.innerHTML = '';
          d.abrir(el, Object.assign(ctxDe(anfitriona), {
            id: s.id, titulo: suya.titulo, config: s.config || {}, persona: q.nombre, autor: q.nombre, personaId: q.persona, correo: '', perfil: '', admin: false, roles: q.roles,
            secciones: q.secciones, equipo: [], como: null, verComo: null, mirar: null, desde: null, tablas: T2, llamar: function (fn, args) { return q.llamar(fn, args); },
            alCambiar: function (f) { oyen.push(f); }, recordar: null, ponerTitulo: function () {},
            abierta: function () { return viva && actual === anfitriona.id; }, mirando: Object.assign({ nombre: q.nombre }, op || {})
          }));
        }).catch(function (e) {
          if (viva) el.innerHTML = '<p>No se ha podido abrir ' + texto(suya.titulo) + '.</p><p class="u-nota">' + texto(window.UN.fallo(e)) + '</p>';
        });
        return { cerrar: function () {
          if (!viva) return;
          viva = false; oyen = [];
          if (def && def.cerrar) { try { def.cerrar(); } catch (e) { /* se quita igual */ } }
          if (T2) T2.cerrar();
          el.innerHTML = '';
        } };
      } };
    });
  }

  /* ---------- T0682 · el uso de la app (nucleo/uso.js) ----------
   * Si «entrar» trae uso ({ app, url, clave }: config.json · nucleo.uso) y no se está viendo como otra persona, se carga
   * nucleo/uso.js cuando la sección ya está pintada y apunta quién entra, las secciones, los avisos en rojo, los errores y las
   * esperas del motor, y cuándo sale. Lo de antes de que cargue espera en usoPend. Otra persona o sin uso: se para. */
  var usoAhora = null, usoPend = [], usoCargando = false, usoOyentes = false;
  function usar(f) { if (usoAhora) { try { f(usoAhora); } catch (e) { /* apuntar el uso nunca frena la app */ } } else if (usoCargando) usoPend.push(f); }
  function usoParar() { if (usoAhora) usoAhora.parar(); usoAhora = null; usoPend = []; usoCargando = false; }
  function usoSegun(c) {
    if (!c || !c.uso || c.como || !c.correo) { usoParar(); return; }
    if (usoAhora && usoAhora.correo === c.correo) return;
    if (usoCargando && usoCargando === c.correo) return;
    usoParar();
    usoCargando = c.correo;
    var listo = function () {
      if (usoCargando !== c.correo || !window.NUCLEO_USO) return;
      var U = window.NUCLEO_USO;
      usoAhora = U.crear({
        app: c.uso.app, url: c.uso.url, clave: c.uso.clave, correo: c.correo, persona: c.persona, perfil: c.perfil, version: c.version, sinTexto: !!c.uso.sinTexto,
        aparato: U.aparato(navigator, window.innerWidth),
        firmar: window.UG && window.UG.usoPase ? function () { return window.UG.usoPase(c.uso); } : null, // T1222: sin él (con motor), va sin firmar
        local: /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || location.protocol === 'file:'
      });
      usoCargando = false;
      var p = usoPend; usoPend = [];
      p.forEach(usar);
      U.envolver(window.UG, function () { return usoAhora; });
      if (!usoOyentes) {
        usoOyentes = true;
        U.vigilarAvisos(document, function () { return usoAhora; });
        if (U.vigilarFotos) U.vigilarFotos(window, function () { return usoAhora; }); // T0780: lo que tardan las fotos
        document.addEventListener('visibilitychange', function () { usar(function (u) { if (document.visibilityState === 'hidden') u.salir(); else u.volver(); }); });
        window.addEventListener('pagehide', function () { usar(function (u) { u.salir(); }); });
        window.addEventListener('error', function (e) { usar(function (u) { u.falloPagina(e && (e.message || e.error)); }); });
      }
    };
    if (window.NUCLEO_USO) { listo(); return; }
    // Cuando la página ya está pintada: no compite con lo que se ve al entrar.
    setTimeout(function () {
      if (usoCargando !== c.correo) return;
      var sc = document.createElement('script');
      sc.src = RAIZ + 'nucleo/uso.js?v=6'; // T1222: con su pase (se arma aquí: la huella no lo cambia)
      sc.onload = listo;
      sc.onerror = function () { if (usoCargando === c.correo) { usoCargando = false; usoPend = []; } };
      document.head.appendChild(sc);
    }, 1200);
  }

  var tAviso = 0;
  /** deshacer (T1103): una función; el aviso lleva entonces su botón «Deshacer» y se queda 8 segundos. O varios botones (T0311):
   *  [{ t, f }], con su texto y lo que hacen, y 12 segundos para elegir. */
  function aviso(t, deshacer) {
    var a = $('n-aviso');
    if (!a) return;
    a.textContent = dicho(t, true); a.hidden = false;
    var botones = typeof deshacer === 'function' ? [{ t: 'Deshacer', f: deshacer }] : Array.isArray(deshacer) ? deshacer : [];
    botones.forEach(function (x) {
      var b = document.createElement('button');
      b.type = 'button'; b.textContent = x.t;
      b.onclick = function () { a.hidden = true; x.f(); };
      a.appendChild(b);
    });
    clearTimeout(tAviso);
    tAviso = setTimeout(function () { a.hidden = true; }, botones.length > 1 ? 12000 : botones.length ? 8000 : 5000);
  }

  /** T0644 · Si quien ha entrado personaliza esta sección (Listado: quien administra o su perfil en PERSONALIZAN). Lo usan el
   *  Perfil del marco y, por ctx.secciones (personaliza), la sección Perfil. */
  function personaliza(x) {
    return (x.base || x.id) === 'LISTADO' && !x.enPerfil && (!!cred.admin || ((x.config || {}).PERSONALIZAN || []).indexOf(cred.perfil) >= 0);
  }
  /** T0644 · Personalizar en el Perfil del marco (sin sección PERFIL), como en la sección Perfil: una línea por sección.
   *  T0749: en su caja (data-n-pers), vacía hasta que el motor dice el menú (alDia). */
  function htmlPersonalizar() { return '<div data-n-pers>' + (alDia ? htmlPersonalizarDentro() : '') + '</div>'; }
  function htmlPersonalizarDentro() {
    var ss = cred ? todas().filter(personaliza) : [];
    if (!ss.length) return '';
    return '<section class="pf-pers n-pf-caja"><details class="n-pf-mas"><summary class="n-pf-fila"><span class="n-pf-t"><strong>Personalizar</strong><span>El orden del menú, las vistas de cada sección y con cuántos días avisa</span></span>' +
      '<span class="n-pf-ir" aria-hidden="true"></span></summary><ul class="pf-pers-l">' + ss.map(function (x) {
        return '<li><a href="?s=' + encodeURIComponent(x.id.toLowerCase()) + '&personalizar=1" data-sx="' + texto(x.id) + '"><span>' + texto(x.titulo) + '</span><span aria-hidden="true">›</span></a></li>';
      }).join('') + '</ul></details></section>';
  }

  /** T1153 · ¿Elige aquí cada persona sus avisos (Telas)? */
  function eligeAvisos() { return !!(window.UG.avisos && window.UG.avisos.elige && !cred.como); }

  /** T1181 · Una fila del Perfil: el nombre, su detalle debajo y, si lleva a algo, la flecha. at: los atributos (href: enlace). */
  function filaPerfil(titulo, detalle, at, mas) {
    var et = /href=/.test(at || '') ? 'a' : at ? 'button type="button"' : 'div';
    return '<' + et + ' class="n-pf-fila"' + (at ? ' ' + at : '') + '><span class="n-pf-t"><strong>' + texto(titulo) + (mas || '') + '</strong>' +
      (detalle ? '<span>' + detalle + '</span>' : '') + '</span>' + (at && !/\?salir/.test(at) ? '<span class="n-pf-ir" aria-hidden="true"></span>' : '') + '</' + et.split(' ')[0] + '>';
  }
  function conArroba(c) { return texto(c || '').replace('@', '<wbr>@'); }

  /** Perfil del marco, mientras el cliente no tenga la sección PERFIL. T1181 · Ordenado en grupos de filas: quién eres, lo de
   *  tus secciones, tu cuenta (correos y avisos, plegado lo que casi nunca se usa), lo que administras, el aspecto y, al final,
   *  novedades y cerrar sesión. Las secciones que ves no salen: ya las dice el menú. */
  function htmlPerfil() {
    // T0865: una de dentro que pinta su bloque («perfil», Pedir a Utilo de Konamigas) ya lleva ahí su enlace: sin fila.
    var dentro = todas().filter(function (s) { return s.enPerfil && !s.perfil; });
    var hacer = (cred.admin && !cred.como && !window.UG.sinComo ? filaPerfil('Entrar como otra persona', 'Ver la app como la ve alguien del equipo', 'data-n-como') : '') +
      dentro.map(function (s) { return filaPerfil(s.titulo, '', 'href="?s=' + encodeURIComponent(s.id.toLowerCase()) + '" data-sx="' + texto(s.id) + '"'); }).join('');
    var vs = cred.versiones || [], ult = vs[0] && vs[0].v === cred.version ? vs[0] : null, nuevas = sinVer().length;
    var version = cred.version ? texto(cred.version) + (ult && ult.fecha ? ', del ' + texto(ult.fecha) : '') : '';
    var fin = (!version ? '' : vs.length ? filaPerfil('Novedades', 'Versión ' + version, 'data-n-versiones',
      nuevas ? ' <span class="n-nuevo">' + (nuevas === 1 ? 'nueva' : nuevas + ' nuevas') + '</span>' : '') : filaPerfil('Versión', version)) +
      (cred.como ? '' : filaPerfil('Cerrar sesión', conCodigo() ? 'Para volver a entrar, un código a tu correo' : 'Para volver a entrar, tu cuenta de Google', 'href="?salir" data-salir'));
    return '<div class="n-pf"><div class="u-perfil"><div class="u-perfil-quien"><strong>' + texto(cred.persona) + '</strong>' +
      '<span>' + texto(cred.perfil || (cred.admin ? 'Administras el negocio' : '')) + '</span></div>' +
      (cred.como ? '<div class="n-pf-caja">' + filaPerfil('Volver a mi cuenta', 'Viendo como ' + texto(cred.persona) + ' desde la cuenta de ' + texto(cred.como.persona), 'data-n-volver') + '</div>' : '') +
      (eligeAvisos() ? '<div class="n-avisos n-av-elige" id="n-avisos"></div>' : '') + // T1153: bajo el nombre, a la vista
      (todas().some(function (s) { return s.perfil; }) ? '<div class="n-perfil-secc" id="n-perfil-secc"></div>' : '') + // T0823
      '<div class="n-pf-caja">' + (window.UG.correos && !cred.como ? '<div class="n-correos" id="n-correos"></div>' : filaPerfil('Correo', conArroba(cred.correo))) +
      (window.UG.avisos && !cred.como && !eligeAvisos() ? '<div class="n-avisos" id="n-avisos"></div>' : '') + '</div>' +
      (hacer ? '<div class="n-pf-caja">' + hacer + '</div>' : '') + htmlPersonalizar() + '</div>' + htmlAspecto() + // T0740: Aspecto
      (fin ? '<div class="n-pf-caja">' + fin + '</div>' : '') + '</div>';
  }

  /**
   * T0823 · Los bloques que las secciones con «perfil» (modulo.json · seccion.perfil) pintan en el Perfil del marco, bajo el
   * nombre: su JS (una vez) y su perfil(el, ctx), cada una en su caja y en el orden del menú. Si una falla, sale su aviso y
   * lo demás del Perfil se ve igual.
   */
  function perfilSecciones() {
    var caja = $('n-perfil-secc');
    if (!caja) return;
    todas().filter(function (s) { return s.perfil && s.web; }).forEach(function (s) {
      var el = document.createElement('div');
      el.className = 'n-perfil-de';
      el.setAttribute('data-de', s.id);
      el.innerHTML = '<div class="kz-centro" role="status"><div class="u-carga"></div></div>';
      caja.appendChild(el);
      cargar(s).then(function (def) {
        if (!document.body.contains(el)) return;
        if (def && typeof def.perfil === 'function') { el.innerHTML = ''; def.perfil(el, ctxDe(s)); } else el.parentNode.removeChild(el);
      }, function () {
        if (document.body.contains(el)) el.innerHTML = '<p class="u-nota">No se ha podido cargar lo de ' + texto(s.titulo) + '. Comprueba la conexión y vuelve a abrir tu perfil.</p>';
      });
    });
  }

  function conCodigo() { return !!(window.UG.formas && window.UG.formas().indexOf('codigo') >= 0); }

  /**
   * T0391 · «Tus correos» en el Perfil del marco (con Supabase): con cualquiera de ellos entras en tu misma cuenta. Añadir
   * uno manda un código a ese correo, que se escribe aquí mismo; hasta entonces sale «por confirmar». El principal no se
   * quita. Lo pinta en #n-correos cuando contesta la base. T1181 · Una sola fila con tu correo: casi todo el mundo tiene uno;
   * lo de añadir otro sale al tocarla (y abierta si hay uno por confirmar).
   */
  function correosPerfil() {
    var caja = $('n-correos'), C2 = window.UG.correos;
    if (!caja || !C2) return;
    var aviso2 = '', pidiendo = '', abierto = false;
    function plegado(dentro, detalle) {
      caja.innerHTML = '<details class="n-pf-mas"' + (abierto ? ' open' : '') + '><summary class="n-pf-fila"><span class="n-pf-t"><strong>Correo</strong><span>' + detalle +
        '</span></span><span class="n-pf-ir" aria-hidden="true"></span></summary><div class="n-pf-dentro">' + dentro + '</div></details>';
      caja.querySelector('details').ontoggle = function () { abierto = this.open; };
    }
    function pintar(lista) {
      if (!document.body.contains(caja)) return;
      lista = lista || [];
      var pend = lista.filter(function (x) { return x.pendiente; });
      var ppal = lista.filter(function (x) { return x.principal; })[0] || { correo: cred.correo }, otros = lista.length - pend.length - 1;
      if (pend.length) abierto = true;
      plegado('<p class="u-nota">' + (lista.length > 1 ? 'Puedes entrar con cualquiera de ellos: siempre es tu misma cuenta.' : 'Si añades otro, podrás entrar con cualquiera de los dos: será la misma cuenta.') + '</p>' +
        (lista.length < 2 ? '' : '<ul class="n-correos-lista">' + lista.map(function (x) {
          return '<li><span>' + texto(x.correo).replace('@', '<wbr>@') + '</span><span class="u-nota">' + (x.principal ? 'principal' : x.pendiente ? 'por confirmar' : '') + '</span>' +
            (x.principal ? '' : '<button type="button" class="u-btn" data-n-quitar="' + texto(x.correo) + '">Quitar</button>') + '</li>';
        }).join('') + '</ul>') +
        pend.map(function (x) {
          return '<form class="kz-form n-correo-codigo" data-n-confirmar="' + texto(x.correo) + '"><label>Código que ha llegado a ' + texto(x.correo) +
            '<input type="text" class="kz-codigo" inputmode="numeric" autocomplete="one-time-code" maxlength="10"></label>' +
            '<div class="n-botones"><button type="submit" class="u-btn u-btn-accion">Confirmar</button>' +
            '<button type="button" class="u-btn" data-n-reenviar="' + texto(x.correo) + '">Enviar otro código</button>' +
            (window.UG.entorno !== 'prod' && window.UG.buzon ? '<button type="button" class="u-btn" data-n-buzon="' + texto(x.correo) + '">Ver el buzón de pruebas</button>' : '') +
            '</div></form>';
        }).join('') +
        '<form class="kz-form" id="n-correo-nuevo" novalidate><label>Añadir otro correo<input type="email" autocomplete="email" inputmode="email" autocapitalize="off" spellcheck="false" value="' + texto(pidiendo) + '"></label>' +
        '<button type="submit" class="u-btn">Enviarme un código</button></form>' +
        '<p class="kz-aviso" role="status">' + texto(aviso2) + '</p>',
        conArroba(ppal.correo) + (otros > 0 ? ' y ' + otros + ' más' : '') + (pend.length ? ' · uno por confirmar' : ''));
      var nuevo = $('n-correo-nuevo');
      nuevo.onsubmit = function (e) {
        e.preventDefault();
        var i = nuevo.querySelector('input'), b = nuevo.querySelector('button');
        pidiendo = i.value; b.disabled = true; b.textContent = 'Enviando…';
        C2.anadir(i.value).then(function (r) { pidiendo = ''; aviso2 = 'Te hemos enviado un código a ' + r.correo + ': escríbelo aquí arriba.'; cargar(); },
          function (x) { b.disabled = false; b.textContent = 'Enviarme un código'; aviso2 = String(x.message).replace(/^\w+:\s*/, ''); pintar(lista); });
      };
      Array.prototype.forEach.call(caja.querySelectorAll('[data-n-confirmar]'), function (f) {
        f.onsubmit = function (e) {
          e.preventDefault();
          var b = f.querySelector('button[type=submit]');
          b.disabled = true;
          C2.confirmar(f.getAttribute('data-n-confirmar'), f.querySelector('input').value).then(function (r) {
            aviso2 = r && r.ok ? 'Listo: ya puedes entrar también con ' + r.correo + '.' : (r && r.error) || 'No se ha podido confirmar.';
            cargar();
          }, function (x) { b.disabled = false; aviso2 = String(x.message).replace(/^\w+:\s*/, ''); pintar(lista); });
        };
      });
      Array.prototype.forEach.call(caja.querySelectorAll('[data-n-reenviar]'), function (b) {
        b.onclick = function () {
          b.disabled = true;
          C2.anadir(b.getAttribute('data-n-reenviar')).then(function (r) { aviso2 = 'Te hemos enviado otro código a ' + r.correo + '.'; cargar(); },
            function (x) { b.disabled = false; aviso2 = String(x.message).replace(/^\w+:\s*/, ''); pintar(lista); });
        };
      });
      // Local y DEV: el código del buzón de pruebas, como en la pantalla de entrar.
      Array.prototype.forEach.call(caja.querySelectorAll('[data-n-buzon]'), function (b) {
        b.onclick = function () {
          window.UG.buzon(b.getAttribute('data-n-buzon')).then(function (ms) {
            aviso2 = !ms ? 'Aquí no hay buzón de pruebas para ese correo' + (window.UG.entorno === 'dev' ? ' (en DEV, solo después de entrar con tu Google en la app Utilo DEV).' : '.') : !ms.length ? 'No ha llegado nada a ese correo.' : 'Buzón de pruebas: ' + ms[0].asunto;
            pintar(lista);
          });
        };
      });
      Array.prototype.forEach.call(caja.querySelectorAll('[data-n-quitar]'), function (b) {
        b.onclick = function () {
          var c = b.getAttribute('data-n-quitar');
          // T1009 · Con la ventana común para lo que no tiene vuelta atrás, no con dos toques.
          confirmar({ titulo: '¿Quitar ' + c + '?', texto: 'Con este correo ya no se entra en tu cuenta.', accion: 'Quitar el correo',
            hacer: function () { return C2.quitar(c); },
            hecho: function () { aviso2 = 'Quitado: con ' + c + ' ya no se entra en tu cuenta.'; cargar(); } });
        };
      });
    }
    function cargar() {
      C2.mios().then(pintar, function (x) { if (document.body.contains(caja)) plegado('<p class="kz-aviso">' + texto(String(x.message).replace(/^\w+:\s*/, '')) + '</p>', conArroba(cred.correo)); });
    }
    plegado('<p class="u-nota">Cargando…</p>', conArroba(cred.correo));
    cargar();
  }

  /**
   * T0432 · «Avisos al móvil» en el Perfil del marco (con Supabase y la clave de los avisos en el montaje): recibirlos en este
   * dispositivo, mandarse uno de prueba, dejar de recibirlos y los últimos que te han llegado, con cuánto han tardado (lo
   * apunta el móvil al recibirlos). En el iPhone solo llegan con la app en la pantalla de inicio: si no lo está, lo dice.
   * Lo pinta en #n-avisos. T1181 · Un interruptor, el de prueba y «Últimos avisos», plegado: de cada uno, qué y cuándo; lo que
   * le ha pasado, solo si no ha llegado. Apagarlo no pregunta: se vuelve a encender igual.
   */
  function avisosPerfil() {
    var caja = $('n-avisos'), A = window.UG.avisos;
    if (!caja || !A) return;
    if (A.elige) { avisosElegir(caja, A); return; }
    var app = (window.KANBAN || {}).nombreApp || 'Utilo', aqui = /iPhone/.test(navigator.userAgent) ? 'este iPhone' : 'este dispositivo';
    var aviso2 = '', bien = false, ocupado = false, abierto = false;
    function limpio(x) { return String((x && x.message) || x).replace(/^\w+:\s*/, ''); }
    function cuando(iso) {
      var d = new Date(iso), hoy = new Date(), ayer = new Date(Date.now() - 864e5);
      var h = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
      if (d.toDateString() === hoy.toDateString()) return 'hoy, ' + h;
      if (d.toDateString() === ayer.toDateString()) return 'ayer, ' + h;
      return d.getDate() + '/' + (d.getMonth() + 1) + ', ' + h;
    }
    /** Lo que le ha pasado a un aviso que no ha llegado, en palabras ('' si llegó). */
    function mal(x) {
      if (x.recibido) return '';
      if (x.resultado === 'Enviado') return 'No ha llegado';
      if (x.resultado === 'Caducado') return 'No ha llegado: ese dispositivo ya no existe';
      if (x.resultado === 'Enviando') return 'Saliendo…';
      return 'No ha salido (' + x.resultado + ')';
    }
    function pintar(est, mios) {
      if (!document.body.contains(caja)) return;
      mios = mios || { dispositivos: [], avisos: [] };
      var ds = (mios.dispositivos || []).filter(function (x) { return x.activa; }), as = (mios.avisos || []).slice(0, 10), h;
      if (!est.soportado) {
        h = filaPerfil('Avisos al móvil', est.ios && !est.instalada ?
          'En el iPhone solo llegan con ' + texto(app) + ' en la pantalla de inicio: en Safari, Compartir › Añadir a pantalla de inicio, y ábrela desde allí.' :
          'Este navegador no puede recibir avisos.');
      } else if (est.permiso === 'denied') {
        h = filaPerfil('Avisos al móvil', 'Has dicho que no en ' + aqui + '. Se cambia en sus ajustes: Notificaciones › ' + texto(app) + '.');
      } else {
        h = '<button type="button" class="n-pf-fila" role="switch" aria-checked="' + !!est.activo + '" data-n-avisos="' + (est.activo ? 'desactivar' : 'activar') + '"><span class="n-pf-t"><strong>Avisos al móvil</strong><span>' +
          (est.activo && ds.length > 1 ? 'Llegan a ' + texto(ds.map(function (x) { return x.dispositivo; }).join(', ')) : 'En ' + aqui + ', aunque no tengas ' + texto(app) + ' abierta') +
          '</span></span><span class="n-av-int" aria-hidden="true"></span></button>' +
          (est.activo ? '<button type="button" class="n-pf-fila n-pf-accion" data-n-avisos="prueba"><span class="n-pf-t"><strong>Mandarme un aviso de prueba</strong></span></button>' : '');
      }
      h += '<p class="' + (bien ? 'u-nota' : 'kz-aviso') + ' n-pf-dice" role="status">' + texto(aviso2) + '</p>';
      if (as.length) {
        h += '<details class="n-pf-mas"' + (abierto ? ' open' : '') + '><summary class="n-pf-fila"><span class="n-pf-t"><strong>Últimos avisos</strong><span>' +
          texto('El último, ' + cuando(as[0].enviado) + (mal(as[0]) ? '. ' + mal(as[0]) : '')) + '</span></span><span class="n-pf-ir" aria-hidden="true"></span></summary>' +
          '<ul class="n-avisos-lista n-pf-dentro">' + as.map(function (x) {
            return '<li><span>' + texto(x.titulo) + (mal(x) ? '<small>' + texto(mal(x)) + '</small>' : '') + '</span><time>' + texto(cuando(x.enviado)) + '</time></li>';
          }).join('') + '</ul></details>';
      }
      caja.innerHTML = h;
      var pl = caja.querySelector('details'); if (pl) pl.ontoggle = function () { abierto = this.open; };
      Array.prototype.forEach.call(caja.querySelectorAll('[data-n-avisos]'), function (b) {
        b.onclick = function () {
          if (ocupado) return;
          var que = b.getAttribute('data-n-avisos');
          ocupado = true; b.disabled = true; aviso2 = ''; bien = false;
          var p = que === 'activar' ? A.activar()
            : que === 'prueba' ? A.prueba().then(function (r) {
              bien = !!(r && r.enviados);
              aviso2 = !r || !r.dispositivos ? 'No hay ningún dispositivo que reciba avisos.' :
                r.enviados ? 'Mandado' + (r.dispositivos > 1 ? ' a ' + r.enviados + ' de ' + r.dispositivos + ' dispositivos' : '') + ': tiene que llegarte en unos segundos.' :
                'No ha salido: ' + ((r.errores || [])[0] || {}).detalle;
            })
            : A.desactivar();
          p.then(null, function (x) { bien = false; aviso2 = limpio(x); }).then(function () { ocupado = false; cargar(); });
        };
      });
    }
    function cargar() {
      A.estado().then(function (est) {
        return A.mios().then(function (m) { pintar(est, m); }, function (x) { aviso2 = aviso2 || limpio(x); pintar(est, null); });
      });
    }
    caja.innerHTML = filaPerfil('Avisos al móvil', 'Cargando…');
    cargar();
  }

  /* T1153 · Los avisos que se pueden elegir (la base dice cuáles puede cada persona: mis_avisos · puede) y lo de dentro de cada uno. */
  var AVISOS_ELEGIR = [
    ['tareas', 'Tareas de hoy', 'Por la mañana, si hay', [
      ['hora', 'Hora', ['7:00', '7:30', '8:00', '8:30', '9:00', '9:30', '10:00'].map(function (h) { return [h, h]; })],
      ['laborables', 'Días', [[false, 'Todos'], [true, 'De lunes a viernes']]]]],
    ['interesa', '«Me interesa» nuevo', 'Al momento', [['noche', 'De noche', [[true, 'Suena igual'], [false, 'Espera a la mañana']]]]],
    ['otra', 'Tarea de otra persona', 'Cuando te apuntan una', []],
    ['feria', 'Feria por decidir', '45 días antes, si no has dicho si vas', []],
    ['factura', 'Factura sin cobrar', 'A los 30 días', []]
  ];

  /**
   * T1153 · «Avisos» en el Perfil cuando cada persona elige los suyos (maqueta con el visto bueno de Javi, 29/12/2026): activarlos
   * en este dispositivo y, activados, un interruptor por aviso. Lo elegido es de la persona; recibirlos, de cada dispositivo. Un
   * cambio se guarda al tocarlo; si falla, vuelve a como estaba y lo dice.
   */
  function avisosElegir(caja, A) {
    var app = (window.KANBAN || {}).nombreApp || 'la app', est = null, mios = null, aviso2 = '', bien = false, ocupado = false, turno = 0;
    var aqui = /iPhone/.test(navigator.userAgent) ? 'este iPhone' : 'este dispositivo';
    function limpio(x) { return String((x && x.message) || x).replace(/^\w+:\s*/, ''); }
    function fila(a, e) {
      var on = !!e[a[0]];
      return '<button type="button" class="n-av-fila" role="switch" aria-checked="' + on + '" data-n-av="' + a[0] + '"><span><strong>' + a[1] + '</strong><span class="u-nota">' + a[2] + '</span></span><span class="n-av-int" aria-hidden="true"></span></button>' +
        (on ? a[3].map(function (o) {
          var ops = o[2].some(function (x) { return x[0] === e[o[0]]; }) ? o[2] : o[2].concat([[e[o[0]], String(e[o[0]])]]);
          return '<label class="n-av-op"><span>' + o[1] + '</span><select data-n-av-op="' + o[0] + '">' + ops.map(function (x) {
            return '<option value="' + texto(String(x[0])) + '"' + (x[0] === e[o[0]] ? ' selected' : '') + '>' + texto(x[1]) + '</option>';
          }).join('') + '</select></label>';
        }).join('') : '');
    }
    function pintar() {
      if (!document.body.contains(caja)) return;
      var h = '<h3>Avisos en ' + aqui + '</h3>', e = mios && mios.elegido;
      if (!est.soportado) {
        h += est.ios && !est.instalada ? '<p>Para recibir avisos, pon ' + texto(app) + ' en la pantalla de inicio:</p><p>En Safari, toca <strong>Compartir</strong> y <strong>Añadir a pantalla de inicio</strong>. Después ábrela desde allí y vuelve a Perfil.</p>'
          : '<p class="u-nota">Este navegador no puede recibir avisos.</p>';
      } else if (est.permiso === 'denied') {
        h += '<p>Has dicho que no a los avisos en ' + aqui + '. Se cambia en sus ajustes: Notificaciones › ' + texto(app) + '.</p>';
      } else if (!est.activo) {
        h += '<p>' + (e && mios.puede.indexOf('interesa') >= 0 ? 'Las tareas de hoy, cada «Me interesa» nuevo y lo que tú elijas.' : 'Las tareas de hoy y lo que tú elijas.') + '</p>' +
          '<button type="button" class="u-btn u-btn-accion" data-n-avisos="activar">Activar los avisos</button>';
      } else if (e) {
        var mis = AVISOS_ELEGIR.filter(function (a) { return mios.puede.indexOf(a[0]) >= 0; });
        h += '<div class="n-av-lista">' + mis.map(function (a) { return '<div>' + fila(a, e) + '</div>'; }).join('') + '</div>' +
          (mis.some(function (a) { return e[a[0]]; }) ? '<button type="button" class="u-btn" data-n-avisos="prueba">Mandarme uno de prueba</button>' : '<p class="u-nota">No te llegará ningún aviso.</p>');
      }
      caja.innerHTML = h + '<p class="' + (bien ? 'u-nota' : 'kz-aviso') + '" role="status">' + texto(aviso2) + '</p>';
    }
    /** Repinta y deja el foco donde estaba. */
    function repintar(sel) { pintar(); var x = sel && caja.querySelector(sel); if (x) x.focus({ preventScroll: true }); }
    function cambiar(k, v, sel) {
      var antes = mios.elegido, c = {}, mio = ++turno;
      c[k] = v; aviso2 = ''; bien = false;
      mios.elegido = Object.assign({}, antes, c);
      repintar(sel);
      A.elegir(c).then(function (r) { if (mio === turno && r) mios.elegido = r; }, function (x) {
        var vuelve = {}; vuelve[k] = antes[k];
        mios.elegido = Object.assign({}, mios.elegido, vuelve); aviso2 = 'No se ha guardado: ' + limpio(x); repintar(sel);
      });
    }
    function cargar() {
      return A.estado().then(function (x) {
        est = x;
        return A.mios().then(function (m) { mios = m; }, function (e) { mios = null; aviso2 = aviso2 || limpio(e); });
      }).then(pintar);
    }
    caja.onclick = function (ev) {
      var b = ev.target.closest('button'), k = b && b.getAttribute('data-n-av'), que = b && b.getAttribute('data-n-avisos');
      if (k) { cambiar(k, !mios.elegido[k], '[data-n-av="' + k + '"]'); return; }
      if (!que || ocupado) return;
      ocupado = true; b.disabled = true; aviso2 = ''; bien = false;
      (que === 'activar' ? A.activar() : A.prueba().then(function (r) {
        bien = !!(r && r.enviados);
        aviso2 = !r || !r.dispositivos ? 'No hay ningún dispositivo que reciba avisos.' : r.enviados ? 'Mandado: tiene que llegarte en unos segundos.' : 'No ha salido: ' + ((r.errores || [])[0] || {}).detalle;
      })).then(null, function (x) { aviso2 = limpio(x); }).then(function () { ocupado = false; return cargar(); });
    };
    caja.onchange = function (ev) {
      var s = ev.target, k = s.getAttribute('data-n-av-op');
      if (k) cambiar(k, k === 'hora' ? s.value : s.value === 'true', '[data-n-av-op="' + k + '"]');
    };
    caja.innerHTML = '<h3>Avisos en ' + aqui + '</h3><p class="u-nota">Cargando…</p>';
    cargar();
  }

  /** Comprueba con el motor quién eres y qué ves; si ha cambiado, vuelve a pintar el marco. */
  function comprobar() {
    var antes = cred, como = antes.como ? antes.correo : '';
    entrar(como).then(function (r) {
      if (cred !== antes) return; // mientras, se ha entrado como otra persona o se ha vuelto
      var nuevo = credDe(r);
      nuevo.correo = nuevo.correo || cred.correo;
      if (como && !nuevo.como) { volver(); return; }
      if (JSON.stringify(nuevo) === JSON.stringify(cred)) { ponerAlDia(); return; }
      if (como) guardarComo(nuevo); else guardar(nuevo);
      marco(nuevo);
    }, function (e) {
      if (cred !== antes) return;
      // T0273: el motor ya no deja ver como esa persona (ya no administras, o ella ya no puede entrar): a tu cuenta.
      if (/^COMO:/.test(e.message)) { volver(String(e.message).replace(/^COMO:\s*/, '')); return; }
      if (e.acceso) {
        var yo = antes.como ? antes.como.correo : antes.correo;
        borrar(); borrarComo(); soltarTablas(yo, true); sinEntrar(e); return;
      }
      if (/^CONECTAR:/.test(e.message)) { conectarYEntrar(e); return; }
      aviso('No se ha podido comprobar tu acceso: ' + String(e.message).replace(/^\w+:\s*/, ''));
    });
  }

  /* ---------- T0685 · buscar en toda la app (nucleo/buscar.js) ----------
   * La lupa del menú (ordenador) y de la cabecera (móvil), y ⌘K: carga nucleo/buscar.js la primera vez (con la huella que
   * pone montar.js) y lo abre con los grupos de quien ha entrado (los de las secciones que ve), sus tablas y lo que no ve. */
  var cargaBuscar = null;
  /** El JS de la búsqueda, una vez (el marco lo pide un poco después de pintar, para que al abrirla ya esté y no se pierda
   *  lo primero que se escribe). */
  function cargarBuscar() {
    var b = cred && cred.buscar;
    if (!b) return Promise.reject(new Error('sin búsqueda'));
    if (!cargaBuscar) cargaBuscar = new Promise(function (ok, ko) {
      if (window.UBuscar) { ok(); return; }
      var sc = document.createElement('script');
      sc.src = RAIZ + 'nucleo/buscar.js?v=' + encodeURIComponent(b.version || '1');
      sc.onload = function () { if (window.UBuscar) ok(); else ko(new Error('sin UBuscar')); };
      sc.onerror = function () { cargaBuscar = null; ko(new Error('No se ha podido cargar la búsqueda.')); };
      document.head.appendChild(sc);
    });
    return cargaBuscar;
  }
  /** q (T1087): lo que ya se había escrito en el buscador de la sección. */
  function buscar(q) {
    if (!cred || !cred.buscar) return;
    var b = cred.buscar;
    cargarBuscar().then(function () {
      verMas(false);
      window.UBuscar.abrir({ q: q || '', grupos: b.grupos, texto: b.texto || '', placeholder: b.placeholder || '', tablas: tablas(), ocultar: cred.ocultar || null,
        secciones: todas().map(function (s) { return { id: s.id, titulo: s.titulo, icono: s.icono || ICONO_SECCION }; }) });
    }, function () { aviso('No se ha podido abrir la búsqueda. Comprueba la conexión y vuelve a probar.'); });
  }

  /* ---------- navegación ---------- */

  document.addEventListener('click', function (e) {
    // T0629: «Más» abre o cierra su lista; pulsar en cualquier otro sitio la cierra (y lo pulsado sigue su camino).
    if (e.target.closest && e.target.closest('#n-sx-mas')) { verMas($('n-sx-mas').getAttribute('aria-expanded') !== 'true'); return; }
    verMas(false);
    // T0273: «Entrar como otra persona» (en Perfil) y «Volver a mi cuenta» (franja y Perfil), estén donde estén.
    var bq = e.target.closest && e.target.closest('[data-n-buscar]');
    if (bq) { buscar(bq.getAttribute('data-n-buscar')); return; } // T0685
    var b = e.target.closest && e.target.closest('[data-n-como], [data-n-volver], [data-n-versiones]');
    if (b && cred) { e.preventDefault(); if (b.hasAttribute('data-n-volver')) volver(); else if (b.hasAttribute('data-n-versiones')) verVersiones(); else verComo(); return; }
    var a = e.target.closest && e.target.closest('a[data-sx]');
    if (!a || !cred || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    e.preventDefault();
    // T0415: sin Perfil en el menú, el Perfil del marco es una ventana, no una sección.
    if (a.getAttribute('data-sx') === 'PERFIL' && sinPerfil() && (seccion('PERFIL') || {}).propia) { verPerfil(); return; }
    // T1085: la sección en la que ya se está, tocada en el menú, sube al principio (si no llegó a cargar, se vuelve a abrir).
    var ya = a.getAttribute('data-sx') === actual && a.closest('.sx') && !conMas(a.getAttribute('href'));
    if (ya && (abierta || (seccion(actual) || {}).propia)) { alPrincipio(); return; }
    abrir(a.getAttribute('data-sx'), true, a.getAttribute('href'), a.hasAttribute('data-encima'));
  });
  // T0685: ⌘K (Ctrl+K fuera del Mac) abre la búsqueda desde cualquier sección.
  document.addEventListener('keydown', function (e) {
    if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && String(e.key).toLowerCase() === 'k' && cred && cred.buscar) { e.preventDefault(); buscar(); }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && $('n-sx-mas') && $('n-sx-mas').getAttribute('aria-expanded') === 'true') { verMas(false); $('n-sx-mas').focus(); } }); // T0629
  try { history.scrollRestoration = 'manual'; } catch (e) { /* el navegador lo pone a su manera */ } // T0420: dónde estabas lo pone abrir() (alSitio)
  // T0732 (R50): si atrás (o adelante) se queda en la misma sección, se le pregunta antes a ella (def.atras): la ficha abierta
  // se cierra (o se vuelve a abrir) sin pintar la sección de nuevo. Si no lo resuelve (false), se abre como siempre.
  // T1130 · Con algo escrito a medias, Atrás no lo pierde: la sección lo dice con def.aMedias(), que da la función que pregunta
  // (la misma de «Cancelar» y la ✕) o null si no hay nada que perder. Se vuelve a donde estaba y se pregunta; la sección cierra
  // su ventana si dicen que sí.
  var preguntaMedias = null;
  atras(); // T1130: antes que el de abajo: Chrome llama a los popstate de window en el orden en que se apuntan, aunque sean de captura
  window.addEventListener('popstate', function () {
    if (!cred) return;
    if (preguntaMedias) { preguntaMedias(); return; } // ya se ha vuelto adelante: ahora, la pregunta
    if (abierta && abierta.def && typeof abierta.def.aMedias === 'function') {
      var preg = null;
      try { preg = abierta.def.aMedias(); } catch (e) { /* sin pregunta: Atrás sigue funcionando */ }
      if (typeof preg === 'function') {
        var plazo = window.setTimeout(function () { preguntaMedias(); }, 600); // si no hay a dónde volver, se pregunta igual
        preguntaMedias = function () { window.clearTimeout(plazo); preguntaMedias = null; preg(); };
        history.go(1);
        return;
      }
    }
    var id = pedida() || menu()[0].id;
    if (abierta && abierta.id === id && abierta.def && typeof abierta.def.atras === 'function') {
      try { if (abierta.def.atras(history.state || {})) return; } catch (e) { /* se abre la sección entera, abajo */ }
    }
    abrir(id, false);
  });

  /* ---------- arranque ---------- */

  /** T0386 · Entrar sin el botón (ya hay sesión): «entrar», y el marco; si no deja, la pantalla de entrada con el motivo. */
  function entrarYa() {
    entrar().then(function (r) {
      window.UG.recordarCorreo(r.correo || '');
      var c = credDe(r);
      if (cred && copiaDe(cred) !== copiaDe(c)) soltarTablas();
      guardar(c); borrarComo(); marco(c);
    }, function (e) { borrar(); sinEntrar(e); });
  }

  /* T1223 · «?salir» solo vale si se ha tocado «Cerrar sesión» aquí (un enlace con data-salir): un enlace de fuera con ?salir cerraba
     la sesión sin preguntar. El toque queda apuntado en esta pestaña un minuto. */
  var SALIR = 'nucleo_salir';
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('a[data-salir]')) try { sessionStorage.setItem(SALIR, String(Date.now())); } catch (x) { /* sin sitio: se sale igual */ }
  }, true);
  function pideSalir() {
    var q = new URLSearchParams(location.search), t = 0;
    if (q.get('salir') === null) return false;
    try { t = Number(sessionStorage.getItem(SALIR)) || 0; sessionStorage.removeItem(SALIR); } catch (e) { /* sin sitio: como si no viniera de salir */ }
    if (Math.abs(Date.now() - t) < 60000) return true;
    q.delete('salir');
    history.replaceState(null, '', location.pathname + (String(q) ? '?' + q : '') + location.hash);
    return false;
  }

  function arrancar() {
    // T0386: con Supabase (acceso-supabase.js), si se vuelve de Google se espera a tener la sesión y se entra.
    if (window.UG.volviendo) {
      var v = window.UG.volviendo;
      window.UG.volviendo = null;
      cargando('Entrando…');
      v.then(function (vuelve) { if (vuelve) entrarYa(); else arrancar(); }, function (e) { acceso(window.UN.enClaro(e)); });
      return;
    }
    // T0386: con la sesión de Supabase guardada pero sin saber aún quién eres (otro dispositivo, otra persona), se entra solo.
    // T1199: salvo si viene a cerrar la sesión (?salir), que si no volvía a entrar.
    var sale = pideSalir();
    if (!sale && window.UG.supabase && window.UG.tieneSesion() && !(leer() || {}).persona) { cargando('Entrando…'); entrarYa(); return; }
    if (sale) {
      soltarTablas((leer() || {}).correo, true);  // T0275: la copia de quien sale no se queda en el dispositivo (T0273: ni la de «como»)
      borrar(); borrarComo(); window.UG.salir(); history.replaceState(null, '', location.pathname);
    }
    var guardada = leer();
    // T0275: si la llave de Google es de otra cuenta que la sesión guardada, no se pinta lo de la guardada.
    var deLlave = String((window.UG.correo && window.UG.correo()) || '').trim().toLowerCase();
    if (guardada && deLlave && guardada.correo && deLlave !== String(guardada.correo).trim().toLowerCase()) guardada = null;
    if (guardada && guardada.persona && (window.UG.llave() || (window.UG.tieneSesion && window.UG.tieneSesion()))) {
      // T0273: si en esta pestaña estaba viendo como otra persona (y es la misma cuenta), sigue igual.
      var como = leerComo();
      if (como && (!como.como || bajo(como.como.correo) !== bajo(guardada.correo))) { borrarComo(); como = null; }
      marco(como || guardada, true);  // al momento, con lo guardado (T0749: sin Personalizar hasta que conteste el motor)
      comprobar();      // y por detrás, con el motor
    } else { borrarComo(); acceso(''); }
  }
  /* T0644 · Un solo patrón de pestañas (.u-pestanas) en toda la app: una línea que se desliza de lado, con la activa a la
     vista (sin mover la página arriba o abajo) y el borde difuminado donde hay más. Vale para cualquier sección, que solo
     pinta sus pestañas. */
  function pestanasAVista() {
    [].forEach.call(document.querySelectorAll('.u-pestanas'), function (p) {
      var a = p.querySelector('[aria-selected=true]');
      if (a && p.scrollWidth > p.clientWidth && p._activa !== a) {
        p._activa = a;
        var izq = a.getBoundingClientRect().left - p.getBoundingClientRect().left + p.scrollLeft, der = izq + a.offsetWidth;
        if (izq < p.scrollLeft + 24) p.scrollLeft = Math.max(0, izq - 24);
        else if (der > p.scrollLeft + p.clientWidth - 40) p.scrollLeft = der - p.clientWidth + 40;
      }
      bordes(p);
      if (!p._conBordes) { p._conBordes = true; p.addEventListener('scroll', function () { bordes(p); }, { passive: true }); }
    });
  }
  function bordes(p) {
    var hay = p.scrollWidth > p.clientWidth + 1;
    p.classList.toggle('u-mas-izda', hay && p.scrollLeft > 1);
    p.classList.toggle('u-mas-dcha', hay && p.scrollLeft + p.clientWidth < p.scrollWidth - 1);
  }
  /* T0305 · Cualquier tabla (.u-tabla) de cualquier sección se ordena tocando el título de su columna, sin que la sección
     haga nada: como en el listado (T0690, que lleva su propio orden y aquí se salta), otra vez al revés y a la tercera, el
     orden de la sección. Lo elegido se recuerda en el dispositivo (por sección y títulos de la tabla) y se vuelve a poner
     cada vez que la sección la repinta. Las filas de total («total», «tot», data-ord-fija) se quedan abajo; una fila que
     ocupa todo el ancho y va antes de otras es el título de su grupo (se ordena dentro de cada grupo) y, al final, se queda
     al final («y 5 más»); el detalle de una fila (hidden, «detalle», data-ord-con) va con ella. No ordenan: una tabla o un
     título con data-ord-no, los títulos con un botón, un enlace o un desplegable, los que no dicen nada a la vista y las
     tablas sin cabecera o de menos de tres filas. Una celda puede dar su valor exacto con data-ord-valor. */
  var ORD_CLAVE = 'nucleo_orden_' + (C.clave || 'negocio'), ORD_MAX = 200;
  function ordenes() { try { var o = JSON.parse(localStorage.getItem(ORD_CLAVE) || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
  function guardarOrden(firma, o) {
    var t = ordenes(); delete t[firma];
    if (o) t[firma] = o;
    var ks = Object.keys(t); if (ks.length > ORD_MAX) ks.slice(0, ks.length - ORD_MAX).forEach(function (k) { delete t[k]; });
    try { localStorage.setItem(ORD_CLAVE, JSON.stringify(t)); } catch (e) { /* sin sitio: el orden vale hasta cerrar */ }
  }
  /** Lo que se ve de una celda: sin las notas de debajo, lo que solo sale en el móvil ni lo que es solo para el lector. */
  function textoVisto(c) {
    if (c.hasAttribute('data-ord-valor')) return c.getAttribute('data-ord-valor');
    var x = c.cloneNode(true);
    [].forEach.call(x.querySelectorAll('.u-nota,.u-solo-movil,.u-oculto,[aria-hidden="true"],small'), function (n) { n.parentNode.removeChild(n); });
    return x.textContent;
  }
  function anchoFila(tr) { var n = 0; [].forEach.call(tr.cells, function (c) { n += c.colSpan || 1; }); return n; }
  function celdaEn(tr, col) { var n = 0; for (var i = 0; i < tr.cells.length; i++) { n += tr.cells[i].colSpan || 1; if (n > col) return tr.cells[i]; } return null; }
  /** Las filas de cada tbody, por trozos: { cab, items: [[fila, su detalle…]], pie: [] }. */
  function trozosDe(tbody, nCols) {
    var filas = [].slice.call(tbody.rows), ts = [], t = { cab: null, items: [], pie: [] };
    var ancha = function (tr) { return tr && tr.cells.length === 1 && nCols > 1 && anchoFila(tr) >= nCols; };
    var fija = function (tr) { return tr.hasAttribute('data-ord-fija') || /(^|[\s-])(sub)?tot(al)?(\s|-|$)/i.test(tr.className); };
    var detalle = function (tr) { return tr.hasAttribute('data-ord-con') || tr.hidden || /detalle/i.test(tr.className); };
    var nuevo = function (cab) { if (t.cab || t.items.length || t.pie.length) ts.push(t); t = { cab: cab, items: [], pie: [] }; };
    filas.forEach(function (tr, i) {
      if (fija(tr)) { t.pie.push(tr); return; }
      if (detalle(tr) && t.items.length && !t.pie.length) { t.items[t.items.length - 1].push(tr); return; }
      if (ancha(tr) || tr.querySelector('th[scope=rowgroup],th[scope=colgroup]')) {
        var sig = filas[i + 1];
        if (sig && !ancha(sig) && !fija(sig)) nuevo(tr); else t.pie.push(tr);
        return;
      }
      if (t.pie.length) nuevo(null);
      t.items.push([tr]);
    });
    nuevo(null);
    return ts;
  }
  function ordenarTabla(tb, col, dir) {
    [].forEach.call(tb.tBodies, function (tbody, k) {
      (tb._ordTrozos[k] || []).forEach(function (t) {
        var items = t.items;
        if (dir) {
          var vals = items.map(function (it) { var c = celdaEn(it[0], col); return valorOrden(c ? textoVisto(c) : ''); });
          items = ordenFilas(vals, dir).map(function (i) { return t.items[i]; });
        }
        if (t.cab) tbody.appendChild(t.cab);
        items.forEach(function (it) { it.forEach(function (tr) { tbody.appendChild(tr); }); });
        t.pie.forEach(function (tr) { tbody.appendChild(tr); });
      });
    });
    tb._ordCol = dir ? col : -1; tb._ordDir = dir;
    [].forEach.call(tb.tHead.rows[tb.tHead.rows.length - 1].cells, function (th) {
      var b = th.querySelector(':scope > .u-ord'); if (!b) return;
      var o = dir && b._col === col ? (dir > 0 ? 'ascending' : 'descending') : '';
      if (o) th.setAttribute('aria-sort', o); else th.removeAttribute('aria-sort');
      b.classList.toggle('u-ord-on', !!o);
      b.lastChild.innerHTML = icono(o === 'ascending' ? 'sube' : (o === 'descending' ? 'baja' : 'ordenar'));
    });
  }
  /** Las filas de la tabla, por trozos, en el orden de la sección; y el orden guardado, otra vez. Si en ningún grupo hay tres
   *  filas, no hay nada que ordenar: los títulos no se tocan (o se quedan como estaban). */
  function filasDe(tb) {
    tb._ordFilas = [].slice.call(tb.querySelectorAll(':scope > tbody > tr'));
    tb._ordTrozos = [].map.call(tb.tBodies, function (b) { return trozosDe(b, tb._ordCols); });
    var hay = 0; tb._ordTrozos.forEach(function (ts) { ts.forEach(function (t) { hay = Math.max(hay, t.items.length); }); });
    tb._ordCol = -1; tb._ordDir = 0;
    if (hay < 3) return false;
    var g = ordenes()[tb._ordFirma];
    if (g && g.d) [].forEach.call(tb.tHead.querySelectorAll('.u-ord'), function (b) { if (tb._ordTitulos[b._col] === g.c) ordenarTabla(tb, b._col, g.d > 0 ? 1 : -1); });
    return true;
  }
  function ordenable(tb) {
    tb._ord = 1;
    if (tb.closest('[data-ord-no]') || !tb.tHead || !tb.tHead.rows.length || !tb.tBodies.length) return;
    var cab = tb.tHead.rows[tb.tHead.rows.length - 1], col = 0, titulos = [], ths = [];
    [].forEach.call(cab.cells, function (th) {
      var c = col, dice = textoVisto(th).replace(/\s+/g, ' ').trim();
      col += th.colSpan || 1; titulos[c] = dice;
      if (th.colSpan > 1 || !dice || th.hasAttribute('data-ord-no') || th.querySelector('button,a,select,input,textarea,[tabindex]')) return;
      ths.push([th, c, dice]);
    });
    if (!ths.length) return;  // el listado, que lleva su orden, o una tabla sin títulos que ordenar
    tb._ordCols = col; tb._ordTitulos = titulos; tb._ordFirma = (actual || '') + '|' + titulos.join('|');
    tb._ordFilas = [].slice.call(tb.querySelectorAll(':scope > tbody > tr'));
    tb._ordTrozos = [].map.call(tb.tBodies, function (b) { return trozosDe(b, col); });
    var hay = 0; tb._ordTrozos.forEach(function (ts) { ts.forEach(function (t) { hay = Math.max(hay, t.items.length); }); });
    if (hay < 3) { tb._ordTrozos = null; return; }
    ths.forEach(function (x) {
      var th = x[0], b = document.createElement('button');
      b.type = 'button'; b.className = 'u-ord'; b._col = x[1]; b.title = 'Ordenar por ' + x[2].toLowerCase();
      while (th.firstChild) b.appendChild(th.firstChild);
      var f = document.createElement('span'); f.className = 'u-ord-f'; f.setAttribute('aria-hidden', 'true'); f.innerHTML = icono('ordenar');
      b.appendChild(f); th.appendChild(b);
    });
    filasDe(tb);
  }
  /** ¿La sección ha cambiado las filas sin repintar la tabla (otra fila, una menos)? Entonces se vuelven a leer. */
  function filasCambiadas(tb) {
    var ahora = tb.querySelectorAll(':scope > tbody > tr');
    if (ahora.length !== tb._ordFilas.length) return true;
    for (var i = 0; i < tb._ordFilas.length; i++) if (!tb.contains(tb._ordFilas[i])) return true;
    return false;
  }
  function ordenarTablas() {
    [].forEach.call(document.querySelectorAll('table.u-tabla'), function (tb) {
      if (!tb._ord) ordenable(tb);
      else if (tb._ordFirma && tb._ordFilas && filasCambiadas(tb)) { if (!filasDe(tb)) tb._ordTrozos = null; }
    });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.u-ord'), tb = b && b.closest('table');
    if (!tb || !tb._ordFirma) return;
    if (!tb._ordTrozos || filasCambiadas(tb)) { if (!filasDe(tb)) { tb._ordTrozos = null; return; } }
    var vals = [];
    tb._ordTrozos.forEach(function (ts) { ts.forEach(function (t) { t.items.forEach(function (it) { var c = celdaEn(it[0], b._col); vals.push(valorOrden(c ? textoVisto(c) : '')); }); }); });
    var dir = siguienteSentido(tipoColumna(vals), tb._ordCol, tb._ordDir, b._col);
    ordenarTabla(tb, b._col, dir);
    guardarOrden(tb._ordFirma, dir ? { c: tb._ordTitulos[b._col], d: dir } : null);
  });
  var tPest = 0;
  function pestanasLuego() { cancelAnimationFrame(tPest); tPest = requestAnimationFrame(function () { pestanasAVista(); ordenarTablas(); }); }
  if (window.MutationObserver) new MutationObserver(pestanasLuego).observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener('resize', pestanasLuego);

  // Con la página ya leída: así, una sección que va en la misma página (después de este archivo) ya se ha registrado.
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrancar); else arrancar();
})();
