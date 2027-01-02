/*
 * web/konamigas/inscribir/inscripciones.js · T0816 · La página pública de inscripciones de Konamigas, sobre Supabase
 *
 * La de T0335 (web/konamigas/inscripciones/, con el robot de Apps Script) con su «llamar» a las funciones inscripciones_* de la
 * base de Konamigas (clientes/konamigas/supabase), sin entrar y con la clave publishable. Lo nuevo de T0816 (maqueta
 * aprobada): la autorización del padre, la madre o el tutor de las jugadoras de 15 a 17 (?autorizar=<clave>, desde su correo),
 * los textos legales de la base (se cambian sin tocar código: inscribir.textos), los avisos de la base al enviar (cerrada,
 * dorsal, limite, edad) y las competiciones que aún no abren, en gris. Pantallas, con su dirección para volver y compartirlas:
 * - portada (sin nada; T1197): cada liga por su nombre, el publicado (T1241), con quién se viene y desde cuándo, o sola; las noches con sus plazas, que se tocan, y una
 *   barra abajo con lo elegido y su botón; después, los pasos, las dudas frecuentes y el contacto;
 * - ?f=equipo (&c=COM…&d=Lunes,Martes: las noches de la portada; T1217, &busca=si, «Nos faltan jugadoras»): la capitana inscribe al equipo, por
 *   pasos; la que ya jugó entra con su código y solo repasa; al acabar, el enlace para sus jugadoras;
 * - ?f=jugadora (&c=COM…&e=IE…: el enlace de la capitana, que ya trae el equipo; &i=IE…: «Me interesa» del banco): cada
 *   jugadora en su equipo (&tengo=1, «Tengo equipo» ya marcado, T1259), o «busco equipo» (el formulario corto; &sin=1, ya marcado);
 * - ?f=banco (T1217): «¿Qué necesitas?»; &t=equipos, «Busco equipo»; &t=jugadoras, «Nos faltan jugadoras»; &t=faltan, la capitana dice
 *   cuántas; &t=salir, dejar de salir (el #salir de los correos de antes, también);
 * - ?f=color&e=IE…&k=… (T0343): la capitana elige el color de su equipo entre los libres de su liga, con el enlace que le
 *   manda Konamigas (la clave k es solo de su equipo), a la hora en que se abren los colores de su liga;
 * - ?autorizar=<clave> (T0816): el padre, la madre o el tutor autoriza a una jugadora de 15 a 17 (y, aparte, sus fotos);
 * - ?f=privacidad, ?f=aviso-legal y ?f=proteccion (T0950): la política de privacidad, el aviso legal y cookies y la protección de menores, de la base (textos.privacidad y
 *   textos.aviso_legal, T0943), con su fecha de versión.
 * Idiomas (Javi): castellano, catalán e inglés; los textos, en textos.js (window.INS_TEXTOS). El elegido se guarda en el
 * dispositivo (o ?lang=ca). Lo que se escribe se guarda en el dispositivo como borrador hasta que se envía.
 * En el ordenador, el formulario de la jugadora va con un resumen fijo al lado (cada línea lleva a su campo); en el móvil, una barra abajo
 * dice cuánto falta, en cuanto empieza a rellenarlo. El del equipo va por pasos, con su pie fijo. El motor lo vuelve a comprobar todo: aquí solo se avisa antes.
 */
(function () {
  'use strict';
  var BUSCAR_MIN = 2, BUSCAR_MAX = 8; // T0370: la lista de equipos de otros años, vacía hasta 2 letras y como mucho 8

  /**
   * Los equipos de otros años que casan con lo escrito (T0370): ninguno con menos de BUSCAR_MIN letras y como mucho
   * BUSCAR_MAX, en el orden del motor (primero los de la última temporada jugada). El elegido (sel) sale siempre, aunque
   * cambie la búsqueda.
   */
  function buscarAnteriores(lista, texto, sel) {
    var q = norm(texto), elegido = (lista || []).filter(function (e) { return e.id === sel; });
    var casan = q.length < BUSCAR_MIN ? [] : (lista || []).filter(function (e) { return e.id !== sel && norm(e.nombre).indexOf(q) >= 0; });
    return elegido.concat(casan).slice(0, Math.max(BUSCAR_MAX, elegido.length));
  }
  // T0936 · El filtro ?c= del banco solo vale si es una competición de las que da la base: lo demás no llega a la página (F1/F2).
  function compDelBanco(c, comps) { c = String(c == null ? '' : c); return (comps || []).some(function (x) { return x && x.id === c; }) ? c : ''; }
  /** T0872 · ¿La competición tiene carta de aplazamiento? Lo dice su dato «carta» (T0972); sin él, sí, como hasta ahora. */
  function conCarta(c) { return !c || c.carta !== false; }
  if (typeof window === 'undefined') { if (typeof module !== 'undefined') module.exports = { conCarta: conCarta, compDelBanco: compDelBanco, buscarAnteriores: buscarAnteriores, ejemploNombre: ejemploNombre, nombreDelEjemplo: nombreDelEjemplo }; return; }

  var C = window.KANBAN || {};
  var TT = window.INS_TEXTOS || {};
  // T0816: la carpeta de este archivo, para el logo también desde la copia de DEV (web/dev/konamigas/inscribir/).
  var AQUI = ((document.currentScript && document.currentScript.src) || '').replace(/[^/]*$/, '') || './';
  var raiz = document.getElementById('ins');
  var datos = null, dorsales = {}, enviando = false;
  var EQ = { vuelve: '', guardar: null, atras: null, dias: null }; // T1217 · el formulario del equipo por pasos (abajo, en pintarEquipo)
  var EMAIL = /^[^@\s"'<>()[\],;:]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/; // la misma que el motor
  var EDAD_MIN = 15; // años cumplidos (Javi); lo dice la base (edad_minima, un ajuste) y lo vuelve a mirar al guardar

  /* ---------- idioma ---------- */

  function guardado(k, v) {
    try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {}
    return null;
  }
  var LANG = (function () {
    var q = (/[?&]lang=(es|ca|en)\b/.exec(location.search) || [])[1];
    if (q) { guardado('ins_lang', q); return q; }
    var g = guardado('ins_lang');
    if (g && TT[g]) return g;
    var n = String(navigator.language || '').slice(0, 2);
    return TT[n] ? n : 'es';
  })();
  /** El texto de una clave ('jugadora.boton') en el idioma elegido; si falta, en castellano. vars: { N: 3 } rellena {N}. */
  function t(clave, vars) {
    var de = function (o) { return clave.split('.').reduce(function (x, k) { return x == null ? x : x[k]; }, o); };
    var v = de(TT[LANG]);
    if (v == null) v = de(TT.es);
    if (v == null) v = clave;
    if (typeof v === 'string' && vars) v = v.replace(/\{(\w+)\}/g, function (m, k) { return k in vars ? vars[k] : m; });
    return v;
  }
  function dia(d) { var x = t('dias.' + d); return x === 'dias.' + d ? d : x; }
  /**
   * T0816 · Un texto legal de la base (inscribir.textos, el borrador de T0411 hasta que lo revise el abogado): en el idioma
   * elegido; si falta, en castellano; si tampoco, el de textos.js (otra). vars: { JUGADORA: … } rellena {JUGADORA}.
   */
  /**
   * T0816 · El ejemplo «Ana G.» del texto del nombre público (de la base) dice el de quien se inscribe en cuanto ha escrito
   * su nombre y su primer apellido («Nora P.»); sin ellos, el ejemplo. html: el texto ya escapado.
   */
  function ejemploNombre(html) { return String(html).split('Ana G.').join('<span data-ejemplo-nombre>Ana G.</span>'); }
  function nombreDelEjemplo(f) {
    var n = valor(f, 'NOMBRE').split(/\s+/)[0] || '', a = valor(f, 'APELLIDO_1');
    var x = n && a ? n.charAt(0).toUpperCase() + n.slice(1) + ' ' + a.charAt(0).toUpperCase() + '.' : 'Ana G.';
    [].forEach.call(f.querySelectorAll('[data-ejemplo-nombre]'), function (el) { el.textContent = x; });
  }
  function legal(clave, otra, vars) {
    var T = (datos && datos.textos) || {}, v = (T[LANG] || {})[clave] || (T.es || {})[clave] || otra || '';
    return vars ? String(v).replace(/\{(\w+)\}/g, function (m, k) { return k in vars ? vars[k] : m; }) : v;
  }
  /** «Lunes · SCS» en el idioma: el día traducido, la sede tal cual. */
  function opcionTxt(o) { if (!o) return ''; var x = String(o).split(' · '); return dia(x[0]) + (x[1] ? ', ' + x[1] : ''); } // también el nombre de una liga («Lunes · Oro», T0816)

  /* ---------- utilidades ---------- */

  // T1084: el «hecho» del juego de iconos (nucleo.js, UN.icono): esta página no carga el núcleo.
  var ICO_OK = '<svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-.125em" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7"/></svg>';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /** T0848 · Sin datos encadenados con «·» (protocolo 1.5): cada detalle en su línea, pequeño (pequenas) o con un salto (lineas). */
  /** T0848 · Mientras llega algo, bloques del color de bloque con la forma de lo que va a salir (protocolo 1.5, «Cargando»), no un indicador:
   *  fichas (los dorsales libres), tarjetas (el banco), colores (las camisetas) o ficha (un título y unas líneas). */
  function esqueleto(forma, texto) {
    var n = { fichas: 4, tarjetas: 2, colores: 6, ficha: 4 }[forma] || 3, h = '';
    for (var i = 0; i < n; i++) h += '<i></i>';
    return '<div class="ins-esqueleto es-' + forma + '" role="status" aria-label="' + esc(texto || t('general.cargando')) + '">' + h + '</div>';
  }
  function pequenas(xs) { return xs.filter(Boolean).map(function (x) { return '<small>' + esc(x) + '</small>'; }).join(''); }
  function lineas(xs) { return xs.filter(Boolean).map(esc).join('<br>'); }
  /*
   * T0816 · La base de Konamigas (Supabase), sin entrar: cada función de hoy tiene su gemela en la base con el mismo
   * resultado (clientes/konamigas/supabase, inscripciones_*), que se llama por PostgREST con la clave publishable. El entorno,
   * como nucleo/publica-supabase.js: el Supabase local (npm run local), DEV (dev-ramas/<rama>/) o producción.
   */
  var M = window.NUCLEO_MONTAJE || {};
  var ENTORNO = C.supabaseLocal ? 'local' : /\/dev-ramas?\//.test(location.pathname) ? 'dev' : 'prod';
  var SB = C.supabaseLocal || (M.supabase || {})[ENTORNO] || {};
  (function () { // T0446: en la app «Utilo DEV», su marco (dev-ramas/marco.js)
    var d = (/^(.*\/dev-ramas\/)[^/]+\//.exec(location.pathname) || [])[1];
    if (!d) return;
    var s = document.createElement('script');
    s.src = d + 'marco.js?v=' + Math.floor(Date.now() / 600000);
    document.head.appendChild(s);
  })();
  /** Nombre de hoy → función de la base, y sus argumentos por nombre. */
  var FUNCIONES = {
    inscripcionesDatos: ['inscripciones_datos', []],
    inscripcionesDorsales: ['inscripciones_dorsales', ['ie']],
    // T0944 · Con la sesión, si la hay: la que ya está en Konamigas sigue solo si ha entrado con su código (sin ella, la clave pública).
    inscripcionesEquipo: ['inscripciones_equipo', ['v'], 'si-hay'],
    inscripcionesJugadora: ['inscripciones_jugadora', ['v'], 'si-hay'],
    inscripcionesBanco: ['inscripciones_banco', []],
    inscripcionesSalirBanco: ['inscripciones_salir_banco', ['v'], 'si-hay'],
    inscripcionesColor: ['inscripciones_color', ['e', 'k']],
    inscripcionesElegirColor: ['inscripciones_elegir_color', ['v']],
    inscripcionesTutor: ['inscripciones_tutor', ['clave']],
    inscripcionesAutorizar: ['inscripciones_autorizar', ['v']],
    // T0946 · El equipo sin entrar se confirma con el enlace al correo de la capitana.
    inscripcionesPorConfirmar: ['inscripciones_por_confirmar', ['clave']],
    inscripcionesConfirmar: ['inscripciones_confirmar', ['v']],
    // T1198 · Sin ligas abiertas, el correo para avisarla; y borrarlo con el enlace de ese correo.
    inscripcionesAvisadme: ['inscripciones_avisadme', ['v']],
    inscripcionesBorrarAviso: ['inscripciones_borrar_aviso', ['v']],
    // T0836 · Con la sesión de la capitana que ha entrado con su código (sin ella, la base no deja llamarlas).
    inscripcionesMisEquipos: ['inscripciones_mis_equipos', ['comp', 'web'], true],
    inscripcionesReinscribir: ['inscripciones_reinscribir', ['v'], true],
    inscripcionesFaltanJugadoras: ['inscripciones_faltan_jugadoras', ['v'], true], // T1217
    inscripcionesMisDatos: ['inscripciones_mis_datos', [], true] // T1217
  };
  function llamar(fn, args) {
    var f = FUNCIONES[fn], cuerpo = {};
    if (!f) return Promise.reject(new Error(t('general.errorTecnico'))); // T1005: con qué hacer, no «No se ha podido.»
    f[1].forEach(function (n, i) { if (args && args[i] !== undefined) cuerpo[n] = args[i]; });
    // La dirección de esta página, para los enlaces de los correos (la base solo la acepta de konamigas.com, la web de Utilo
    // o localhost; si no, la suya): así los de local y DEV llevan a local y DEV.
    if (cuerpo.v && typeof cuerpo.v === 'object' && !cuerpo.v.WEB) cuerpo.v = Object.assign({}, cuerpo.v, { WEB: location.origin + location.pathname });
    if (!SB.url) return Promise.reject(new Error(t('general.sinConexion')));
    var token = f[2] === true ? tokenCodigo() : f[2] ? tokenCodigo().catch(function () { return SB.clave; }) : Promise.resolve(SB.clave);
    return token.then(function (tk) {
      return fetch(SB.url.replace(/\/$/, '') + '/rest/v1/rpc/' + f[0], {
        method: 'POST', headers: { 'Content-Type': 'application/json', apikey: SB.clave, Authorization: 'Bearer ' + tk },
        body: JSON.stringify(cuerpo)
      });
    }).then(function (r) {
      return r.text().then(function (x) {
        var j = null;
        try { j = x ? JSON.parse(x) : null; } catch (e) { j = null; }
        if (r.ok) return j;
        throw errorBase(j || {}, r.status);
      });
    });
  }
  /**
   * El error de la base como lo enseña la página: los avisos con clave (hint: cerrada, dorsal, limite, edad) en el idioma
   * elegido; lo demás (reglas.falla, en castellano, como los VALIDAR del motor), tal cual.
   */
  function errorBase(j, estado) {
    var e = new Error(j.message || (estado === 429 ? t('avisos.limite') : t('general.errorTecnico')));
    if (!j.message && estado !== 429) e.tecnico = true; // T1005: sin mensaje de la base, qué hacer y «Volver a intentarlo»
    e.hint = j.hint || '';
    // T0848 · Un fallo de la base que no es una regla (se le acaba el tiempo, se cae, no encuentra la función) no se enseña tal cual
    // («Canceling statement due to statement timeout»): se dice qué pasa y qué hacer, en el idioma de la página, con «Volver a intentarlo».
    var cod = String(j.code || '');
    if (!e.hint && cod !== 'P0001' && estado !== 429 && (estado >= 500 || /^(08|53|57|58|XX|PGRST)/.test(cod) || /timeout/i.test(j.message || ''))) { e.message = t('general.errorTecnico'); e.tecnico = true; }
    var extra = {};
    try { extra = j.details ? JSON.parse(j.details) : {}; } catch (x) { extra = {}; }
    e.extra = extra || {};
    if (e.hint && t('avisos.' + e.hint) !== 'avisos.' + e.hint) {
      var libres = (e.extra.libres || []).map(String);
      e.message = t('avisos.' + e.hint, { C: e.extra.competicion || '', D: e.extra.dorsal || '', E: e.extra.equipo || '', S: e.extra.seleccion || '', EDAD: e.extra.edad || EDAD_MIN,
        LIBRES: libres.length ? listaTxt(libres) : '' });
      if (e.hint === 'dorsal' && !libres.length) e.message = t('avisos.dorsalSin', { D: e.extra.dorsal || '', E: e.extra.equipo || '' });
    }
    return e;
  }
  /** El mensaje de la base, sin etiqueta. Los de las reglas van en castellano; los avisos con clave, en el idioma elegido. */
  function mensaje(e) {
    var m = String((e && e.message) || e || '').replace(/^(VALIDAR|PUBLICO|ACCESO):\s*/, '');
    if (/Failed to fetch|NetworkError|Load failed/i.test(m)) return t('general.sinConexion');
    return m.charAt(0).toUpperCase() + m.slice(1);
  }
  function parametros() {
    var p = {};
    location.search.replace(/^\?/, '').split('&').forEach(function (x) { var kv = x.split('='); if (kv[0]) p[decodeURIComponent(kv[0])] = decodeURIComponent(kv[1] || ''); });
    return p;
  }
  function ir(q) {
    if (EQ.guardar) EQ.guardar(); // T1217 · del formulario del equipo a la portada y vuelta, sin perder lo escrito ni el paso
    history.pushState(null, '', q ? '?' + q : location.pathname);
    pintar();
    window.scrollTo(0, 0);
  }
  function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim(); }
  function comp(id) { return (datos.competiciones || []).filter(function (c) { return c.id === id; })[0] || null; }
  function euros(n) { if (n == null || !isFinite(n)) return ''; n = Math.round(Number(n) * 100) / 100 + 0; return Number(n).toLocaleString(LANG === 'en' ? 'en-GB' : 'es-ES', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }) + ' €'; }
  function precio(p) { return p ? euros(p.importe) + (p.iva && p.iva !== '0%' ? ' ' + t('general.iva') : '') + ' ' + t('general.porEquipo') : ''; }
  /** ¿Es de un día o un fin de semana (Kopa, torneo)? Entonces no tiene «días de la semana» ni horarios rotativos (revisión, 22). */
  function corta(c) {
    if (!c || !c.inicio || !c.fin || c.tipo === 'Liga') return false;
    return (new Date(c.fin) - new Date(c.inicio)) / 86400000 <= 7;
  }
  function fechasCorta(c) { return c.inicio === c.fin ? fechaLarga(c.inicio) : t('detalle.del', { A: fechaLarga(c.inicio), B: fechaLarga(c.fin) }); }
  /** Una lista de días como se escribe: «Lunes, martes y jueves». */
  function listaTxt(xs) {
    xs = xs.map(function (x, i) { return i && LANG !== 'en' ? x.charAt(0).toLowerCase() + x.slice(1) : x; }); // en inglés, los días con mayúscula
    return xs.length > 1 ? xs.slice(0, -1).join(', ') + ' ' + t('general.y') + ' ' + xs[xs.length - 1] : xs.join('');
  }
  /** Un teléfono para leerlo: «+34 611 000 041» (revisión, 41). */
  function telTxt(x) {
    var d = String(x || '').replace(/\D/g, '').replace(/^00/, '');
    if (d.length === 9) d = '34' + d;
    return d.slice(0, 2) === '34' && d.length === 11 ? '+34 ' + d.slice(2, 5) + ' ' + d.slice(5, 8) + ' ' + d.slice(8) : '+' + d;
  }
  function horario(c) {
    if (c && corta(c)) return '';
    var h = c && c.horas, rango = h ? (h.desde === h.hasta ? t('horasA', { A: h.desde }) : t('horasEntre', { A: h.desde, B: h.hasta })) : '';
    return t('horarios', { HORAS: rango });
  }
  function fechaLarga(f) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(f || '');
    if (!m) return '';
    var mes = t('meses')[Number(m[2]) - 1];
    if (LANG === 'en') return Number(m[3]) + ' ' + mes + ' ' + m[1];
    return Number(m[3]) + (LANG === 'ca' && /^[aeiou]/.test(mes) ? " d'" : ' de ') + mes + ' de ' + m[1];
  }
  function ficha(tipo, nombre, valor, texto, marcada, extra) {
    return '<label class="ins-ficha"><input type="' + tipo + '" name="' + nombre + '" value="' + esc(valor) + '"' + (marcada ? ' checked' : '') + (extra || '') + '><span>' + texto + '</span></label>';
  }
  function campo(id, etiqueta, control, ayuda, opcional) {
    return '<div class="ins-campo" data-campo="' + id + '"><label for="' + id + '">' + esc(etiqueta) + (opcional ? ' <span class="opc">(' + esc(t('general.opcional')) + ')</span>' : '') + '</label>' +
      (ayuda ? '<p class="ins-ayuda">' + esc(ayuda) + '</p>' : '') + control + '</div>';
  }
  function grupo(id, etiqueta, control, ayuda) {
    return '<fieldset class="ins-campo" data-campo="' + id + '"><legend>' + esc(etiqueta) + '</legend>' + (ayuda ? '<p class="ins-ayuda">' + esc(ayuda) + '</p>' : '') + control + '</fieldset>';
  }
  function texto(id, tipo, extra) { return '<input id="' + id + '" name="' + id + '" type="' + (tipo || 'text') + '"' + (extra || '') + '>'; }
  function valor(f, n) { var x = f.elements[n]; return x && x.value !== undefined ? String(x.value || '').trim() : ''; }
  function marcadas(f, n) { return Array.prototype.slice.call(f.querySelectorAll('input[name="' + n + '"]:checked')).map(function (x) { return x.value; }); }
  function boton(href, txt, clase, extra) { return '<a class="ins-boton ' + (clase || '') + '" href="' + esc(href) + '"' + (extra || '') + '>' + esc(txt) + '</a>'; }
  /** Enlace de WhatsApp a un número (los de 9 cifras, guardados antes sin prefijo, son de España: el 34 delante). */
  function wa(numero, msg) {
    var n = String(numero || '').replace(/\D/g, '').replace(/^00/, '');
    if (n.length === 9) n = '34' + n;
    return 'https://wa.me/' + n + '?text=' + encodeURIComponent(msg);
  }
  function volver() { return '<button type="button" class="ins-volver" data-ir=""><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>' + esc(t('general.volver')) + '</button>'; }

  /** Años cumplidos hoy de una fecha 'aaaa-mm-dd' (o NaN). */
  /** T0816 · ¿Necesita la autorización del tutor? De la edad mínima a 17 años cumplidos. */
  function esMenor(nac) { var e = /^\d{4}-\d{2}-\d{2}$/.test(nac || '') ? edad(nac) : null; return e !== null && e >= EDAD_MIN && e < 18; }
  function edad(nac) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(nac || ''), h = new Date();
    if (!m) return NaN;
    var e = h.getFullYear() - Number(m[1]);
    return (h.getMonth() + 1) * 100 + h.getDate() < Number(m[2]) * 100 + Number(m[3]) ? e - 1 : e;
  }

  /* ---------- teléfono, documento y fecha ---------- */

  var PREFIJOS = [['34', 'España +34'], ['33', 'France +33'], ['351', 'Portugal +351'], ['39', 'Italia +39'], ['49', 'Deutschland +49'], ['44', 'UK +44'],
    ['31', 'Nederland +31'], ['32', 'Belgique +32'], ['353', 'Ireland +353'], ['41', 'Schweiz +41'], ['1', 'USA / Canada +1'], ['52', 'México +52'], ['54', 'Argentina +54'],
    ['57', 'Colombia +57'], ['56', 'Chile +56'], ['58', 'Venezuela +58'], ['55', 'Brasil +55']];
  /** El teléfono como lo guarda el motor («+34612345678»), o '' si no vale: la misma regla que insTelefono_. */
  function telefono(p, n) {
    n = String(n || '').trim(); p = String(p || '34');
    if (/^(\+|00)/.test(n.replace(/[\s().-]/g, ''))) {
      var x = n.replace(/\D/g, '').replace(/^00/, '');
      if (x.slice(0, 2) === '34') { p = '34'; n = x.slice(2); } else return /^\d{8,15}$/.test(x) ? '+' + x : '';
    }
    n = n.replace(/\D/g, '');
    if (p === '34') return /^[6789]\d{8}$/.test(n) ? '+34' + n : '';
    return /^\d{6,12}$/.test(n) ? '+' + p + n : '';
  }
  function campoTelefono(id, etiqueta) {
    return '<div class="ins-campo" data-campo="' + id + '"><label for="' + id + '">' + esc(etiqueta) + '</label><div class="ins-tel">' +
      '<select name="PREFIJO_' + id + '" aria-label="+">' + PREFIJOS.map(function (x) { return '<option value="' + x[0] + '">' + esc(x[1]) + '</option>'; }).join('') + '</select>' +
      texto(id, 'tel', ' autocomplete="tel-national" inputmode="tel" placeholder="612 345 678"') + '</div><p class="ins-nota-mal" id="nota-' + id + '" hidden></p></div>';
  }
  function revisarTelefono(f, id, alSalir) {
    // Si escribe el número con su prefijo (+33 …, 0034 …), el desplegable se pone en ese país (revisión, 17).
    var crudo = valor(f, id).replace(/[\s().-]/g, ''), sel = f.elements['PREFIJO_' + id];
    if (sel && /^(\+|00)\d/.test(crudo)) {
      var dig = crudo.replace(/^\+|^00/, ''), pre = PREFIJOS.map(function (x) { return x[0]; }).filter(function (x) { return dig.indexOf(x) === 0; }).sort(function (a, b) { return b.length - a.length; })[0];
      if (pre && sel.value !== pre) sel.value = pre;
    }
    var tl = telefono(valor(f, 'PREFIJO_' + id), valor(f, id)), escrito = valor(f, id), n = document.getElementById('nota-' + id);
    // Con borde rojo y su texto (revisión, 33), pero no mientras aún se está escribiendo (menos de 9 cifras).
    var malo = !!escrito && !tl && (alSalir || escrito.replace(/\D/g, '').length >= 9), c = f.querySelector('[data-campo="' + id + '"]');
    if (c) c.classList.toggle('mal', malo);
    if (n) { n.textContent = malo ? t(valor(f, 'PREFIJO_' + id) === '34' ? 'jugadora.errores.telEs' : 'jugadora.errores.telOtro') : ''; n.hidden = !malo; }
    return tl;
  }
  /** En qué idioma quiere que le escribamos (Javi): marcado el de la página. */
  function campoIdioma() {
    return grupo('IDIOMA', t('general.idiomaPregunta'), '<div class="ins-opciones">' + Object.keys(TT.idiomas).map(function (k) { return ficha('radio', 'IDIOMA', k, esc(TT.idiomas[k]), k === LANG); }).join('') + '</div>');
  }
  /** El documento: '' si vale o el problema (la misma regla que insDocMal_: la letra del DNI y del NIE). */
  function docMal(doc) {
    doc = String(doc || '').toUpperCase().replace(/[\s.-]/g, '');
    var L = 'TRWAGMYFPDXBNJZSQVHLCKE', m = /^([XYZ]?)(\d{7,8})([A-Z])$/.exec(doc);
    if (!doc) return '';
    if (/^\d{8}$/.test(doc)) return t('jugadora.errores.docSinLetra');
    if (m && ((!m[1] && m[2].length === 8) || (m[1] && m[2].length === 7))) {
      var n = Number((m[1] ? String('XYZ'.indexOf(m[1])) : '') + m[2]);
      return L.charAt(n % 23) === m[3] ? '' : t('jugadora.errores.docLetra', { T: m[1] ? 'NIE' : 'DNI' });
    }
    return /^[A-Z0-9]{5,15}$/.test(doc) ? '' : t('jugadora.errores.doc');
  }
  /** La fecha de nacimiento en tres desplegables (día, mes, año): en el móvil es mucho más rápido que el calendario. */
  function campoFecha(id, etiqueta) {
    var y = new Date().getFullYear(), anos = [], dias = [];
    for (var a = y - Math.max(EDAD_MIN - 3, 10); a >= y - 75; a--) anos.push(a); // unos años de menos: así se le dice por qué no
    for (var d = 1; d <= 31; d++) dias.push(d);
    var sel = function (n, et, ops) { return '<select name="' + n + '" aria-label="' + esc(et) + '"><option value="">' + esc(et) + '</option>' + ops.join('') + '</select>'; };
    return '<div class="ins-campo" data-campo="' + id + '"><label>' + esc(etiqueta) + '</label><div class="ins-fecha">' +
      sel(id + '_D', t('general.dia'), dias.map(function (x) { return '<option value="' + String(x).padStart(2, '0') + '">' + x + '</option>'; })) +
      sel(id + '_M', t('general.mes'), t('meses').map(function (x, i) { return '<option value="' + String(i + 1).padStart(2, '0') + '">' + esc(x) + '</option>'; })) +
      sel(id + '_A', t('general.ano'), anos.map(function (x) { return '<option>' + x + '</option>'; })) +
      '</div><p class="ins-nota-mal" id="nota-' + id + '" hidden></p></div>';
  }
  function fechaDe(f, id) {
    var d = valor(f, id + '_D'), m = valor(f, id + '_M'), a = valor(f, id + '_A');
    if (!d || !m || !a) return '';
    var x = new Date(Number(a), Number(m) - 1, Number(d));
    return x.getDate() === Number(d) ? a + '-' + m + '-' + d : 'mal';
  }

  /* ---------- borrador (en el dispositivo) ---------- */

  /**
   * Lo escrito se guarda en el dispositivo mientras se rellena (Javi: que no se pierda si se cierra la página). Revisión (1 y 6):
   * lo que dice la dirección (la competición, el equipo del enlace) manda sobre el borrador (fijos: nombres que no se ponen);
   * el borrador es de esa dirección (clave); no se guarda hasta que hay algo escrito, y al enviar se para y se borra.
   */
  function borrador(f, clave, fijos) {
    var K = 'ins_borrador_' + clave, puesto = {}, espera = null, leido = null, parado = false;
    (fijos || []).forEach(function (n) { puesto[n] = true; });
    try { leido = JSON.parse(guardado(K) || 'null'); } catch (e) { leido = null; }
    function algoEscrito(o) { return Object.keys(o).some(function (n) { var x = f.querySelector('[name="' + n + '"]'); return x && (/^(text|tel|email|number)$/.test(x.type) || x.tagName === 'TEXTAREA'); }); }
    // T0869 · Lo vaciado se queda vacío: sin nada escrito se borra el borrador (antes no se guardaba y volvía el de antes).
    function apuntar() { if (parado) return; var o = foto(); if (algoEscrito(o)) guardado(K, JSON.stringify(o)); else guardado(K, null); }
    function foto() {
      var o = {};
      Array.prototype.forEach.call(f.elements, function (x) {
        if (!x.name || x.name === 'web' || x.type === 'search') return;
        if (x.type === 'radio' || x.type === 'checkbox') { if (x.checked) (o[x.name] = o[x.name] || []).push(x.value); }
        else if (x.value) o[x.name] = x.value;
      });
      return o;
    }
    f.addEventListener('input', function () { clearTimeout(espera); espera = setTimeout(apuntar, 400); });
    f.addEventListener('change', apuntar);
    // T0869 · Al salir o recargar antes de los 0,4 s, se guarda ya (si no, volvía lo de antes, «arina Ruiz»).
    function ya() { if (espera) { clearTimeout(espera); espera = null; apuntar(); } }
    if (typeof window.addEventListener === 'function') window.addEventListener('pagehide', ya);
    if (typeof document.addEventListener === 'function') document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') ya(); });
    return {
      hay: !!(leido && Object.keys(leido).some(function (n) { return n !== 'ID_COMPETICION' && n !== 'TIENE' && n !== 'IDIOMA' && !/^PREFIJO_/.test(n); })),
      /** Pone lo guardado en los campos que hay ahora (se vuelve a llamar al pintar las partes que dependen de otras). */
      poner: function () {
        if (!leido) return;
        Object.keys(leido).forEach(function (n) {
          if (puesto[n]) return;
          var xs = f.querySelectorAll('[name="' + n + '"]');
          if (!xs.length) return;
          puesto[n] = true;
          Array.prototype.forEach.call(xs, function (x) {
            if (x.type === 'radio' || x.type === 'checkbox') x.checked = [].concat(leido[n]).indexOf(x.value) >= 0;
            else x.value = leido[n];
          });
        });
      },
      /** T1217 · Ya, también con lo que no es texto (el nivel elegido): al salir a cambiar la noche y volver. */
      guardar: function () { clearTimeout(espera); espera = null; if (!parado) guardado(K, JSON.stringify(foto())); },
      borrar: function () { clearTimeout(espera); parado = true; guardado(K, null); leido = null; },
      /** Mientras se envía no se guarda; si falla, se vuelve a guardar. */
      parar: function (si) { clearTimeout(espera); parado = si; if (!si) apuntar(); }
    };
  }
  function avisoBorrador(b) {
    return b.hay ? '<div class="ins-borrador"><span>' + esc(t('general.borrador')) + '</span><button type="button" id="ins-de-cero">' + esc(t('general.deCero')) + '</button></div>' : '';
  }

  /* ---------- marco: idioma, formulario con resumen al lado y barra en el móvil ---------- */

  function cabecera() {
    var sel = document.getElementById('ins-idioma');
    if (!sel) return;
    sel.innerHTML = Object.keys(TT.idiomas || {}).filter(function (k) { return TT[k]; }).map(function (k) {
      return '<button type="button" data-lang="' + k + '" aria-pressed="' + (k === LANG) + '" title="' + esc(TT.idiomas[k]) + '">' + k.toUpperCase() + '</button>';
    }).join('');
    document.documentElement.lang = LANG;
    if (window.KN_CABECERA) window.KN_CABECERA.poner(LANG); // T1137: el menú de las webs de Konamigas (../cabecera.js), en el mismo idioma
    var pp = document.getElementById('ins-pie-privacidad'); // T0848 · el pie, en el idioma de la página (antes, los tres seguidos)
    if (pp) pp.textContent = t('general.privacidadPie');
    var al = document.getElementById('ins-pie-aviso'); // T0943 · el aviso legal y cookies (T0411)
    if (al) al.textContent = t('general.avisoLegal');
    var pm = document.getElementById('ins-pie-proteccion'); // T0950 · protección de menores (LOPIVI)
    if (pm) pm.textContent = t('general.proteccion');
  }
  var empezado = false;
  ['input', 'change'].forEach(function (e) { raiz.addEventListener(e, function () { empezado = true; }, true); });
  function conResumen(titulo, para, form) {
    return volver() + '<div class="ins-dos-col"><div class="ins-col-form"><h1>' + esc(titulo) + '</h1>' + para + form + '</div>' +
      '<aside class="ins-resumen" aria-label="' + esc(t('general.resumen')) + '"><h3>' + esc(t('general.resumen')) + '</h3><ol id="ins-pasos"></ol></aside></div>' +
      '<div class="ins-barra" id="ins-barra" hidden></div>';
  }
  /**
   * El resumen: [[etiqueta, valor o '', obligatorio (false: opcional), campo]]. En el ordenador, cada línea lleva a su campo;
   * en el móvil, la barra de abajo dice cuántos faltan y lleva al primero (Javi).
   */
  function resumen(filas) {
    var ol = document.getElementById('ins-pasos'), barra = document.getElementById('ins-barra');
    var antes = !empezado; // T1217 · sin haber tocado nada, no se dice «Falta»: aún no le falta nada a nadie
    if (ol) ol.innerHTML = filas.map(function (x) {
      var hecho = !!x[1], dentro = '<span>' + esc(x[0]) + '</span><b>' + (hecho ? esc(x[1]) : x[2] === false || antes ? '—' : esc(t('general.falta'))) + '</b>';
      return '<li class="' + (hecho ? 'hecho' : x[2] === false || antes ? 'opcional' : '') + '">' + (x[3] ? '<button type="button" data-a-campo="' + esc(x[3]) + '">' + dentro + '</button>' : dentro) + '</li>';
    }).join('');
    if (barra) {
      var faltan = filas.filter(function (x) { return !x[1] && x[2] !== false; });
      barra.hidden = antes;
      barra.className = 'ins-barra' + (faltan.length ? '' : ' listo');
      barra.innerHTML = faltan.length ? '<span>' + esc(faltan.length === 1 ? t('general.faltaUno') : t('general.faltan', { N: faltan.length })) + ': ' + esc(faltan[0][0]) + '</span>' +
        '<button type="button" data-a-campo="' + esc(faltan[0][3] || '') + '">' + esc(t('general.ver')) + ' ›</button>'
        : '<span>' + esc(t('general.listo')) + '</span><button type="button" data-a-campo="ins-enviar">' + esc(t('general.ver')) + ' ›</button>';
    }
  }
  function irACampo(id) {
    var c = document.querySelector('[data-campo="' + id + '"]') || document.getElementById(id);
    if (!c) return;
    c.scrollIntoView({ behavior: 'smooth', block: 'center' });
    var i = c.matches && c.matches('button') ? c : c.querySelector('input:not([type=hidden]):not(:disabled),select,textarea');
    if (i) setTimeout(function () { i.focus({ preventScroll: true }); }, 350);
  }

  /* ---------- pantallas ---------- */

  /** T1197 · La portada va a todo lo ancho y en azul; el resto de páginas, en su columna. Se dice al arrancar, para que el hueco de la carga ya sea el suyo. */
  function marco(p) {
    var es = !p.f && !/[?&](autorizar|confirmar)=/.test(location.search);
    raiz.classList.toggle('es-portada', es);
    raiz.setAttribute('aria-live', es ? 'off' : 'polite'); // en la portada solo se lee la barra, no todo cada vez que se toca una noche
  }
  function pintar() {
    if (!datos) return;
    empezado = false; EQ.guardar = EQ.atras = null;
    cabecera();
    var p = parametros();
    marco(p);
    if (p.autorizar || /[?&]autorizar=/.test(location.search)) return pintarTutor(p); // vacío también: «no es válido», no la portada
    if (p.confirmar || /[?&]confirmar=/.test(location.search)) return pintarConfirmarEquipo(p);
    if (!p.f && /[?&]borrar=/.test(location.search)) return pintarBorrarAviso(p); // T1198
    if (p.f === 'equipo') return pintarEquipo(p);
    if (p.f === 'jugadora') return pintarJugadora(p);
    if (p.f === 'banco') return pintarBanco(p);
    if (p.f === 'color') return pintarColor(p);
    if (p.f === 'privacidad') return pintarLegal('privacidad');
    if (p.f === 'aviso-legal') return pintarLegal('aviso_legal'); // T0943
    if (p.f === 'proteccion') return pintarLegal('proteccion'); // T0950 · el delegado de protección y las normas del staff (LOPIVI)
    pintarPortada();
  }

  function ESTADO(e) { return t('plazas.' + e); }
  /** Lo que incluye una competición, en el idioma (del motor llega qué es: partidos, copa, otra o equipación). */
  function incluye(c) {
    return (c.incluye || []).map(function (x) { return typeof x === 'string' ? x : t('incluye.' + x.que, { N: x.n, X: x.nombre }); });
  }

  /* ----- T1197 · la portada: con quién vienes, qué noches hay plaza y lo elegido, siempre a mano ----- */

  /** El trazo de rotulador que rodea lo elegido (se dibuja al tocarlo). */
  var TRAZO = '<svg class="ins-trazo" viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" vector-effect="non-scaling-stroke" d="M84 8C58-3 13 1 4 25-3 47 28 59 57 57 88 55 103 40 97 23 91 8 62 2 36 6"/></svg>';
  var SOLA = 'sola';
  /** Lo tocado en la portada (vale al volver del formulario): el grupo, las noches y lo último, que es lo que se anima. */
  var elec = { g: '', dias: [], ya: '' };

  /** El nombre como se dice fuera: sin la temporada delante («26-27: ») ni lo que va entre paréntesis. */
  function nombreCorto(n) { return String(n || '').replace(/^\s*\d{2,4}-\d{2,4}\s*:\s*/, '').replace(/\s*\([^)]*\)/g, '').trim() || String(n || ''); }
  /** T1241 · El nombre de la liga en la portada, sin «Konamigas», que ya lo dice la web: «LIGA SPLIT 2». Si sin él no dice nada («LIGAS»), entero. */
  function nombreLiga(n) {
    var x = nombreCorto(n), y = x.replace(/\s*\bkonamigas\b/i, '').trim();
    return /^(ligas?|kopa|copa|torneo)?$/i.test(y) ? x : y;
  }
  /** «desde febrero»; nada si ya ha empezado. */
  function desdeTxt(c) {
    var m = /^(\d{4})-(\d{2})/.exec(c.inicio || '');
    if (!m || new Date(c.inicio) <= new Date()) return '';
    var mes = t('meses')[Number(m[2]) - 1], x = t('portada.desde', { M: mes });
    return LANG === 'ca' && /^[aeiou]/.test(mes) ? x.replace(/ de (?=\S+$)/, " d'") : x;
  }
  /** Lo que va debajo del nombre: «Con mis amigas, miércoles, desde febrero» (T1241). */
  function debajoDe(g) {
    var ds = conSitio(nochesDe(g.c)).map(function (n) { return n.d; });
    return [g.con, llena(g.c) ? '' : oTxt(ds), llena(g.c) ? '' : corta(g.c) ? fechasCorta(g.c) : desdeTxt(g.c)].filter(Boolean).join(', ');
  }
  function sedeTxt(s) { var x = (TT.es.sedes || {})[s]; return x || s; }
  function enMinuscula(x) { return LANG === 'en' ? x : x.charAt(0).toLowerCase() + x.slice(1); } // en inglés, los días con mayúscula
  function enMayuscula(x) { return x.charAt(0).toUpperCase() + x.slice(1); }
  /** «los miércoles», «los sábados», «on Mondays»: el día, en plural y dentro de una frase. */
  function diasDe(d) { var x = enMinuscula(dia(d)); return /s$/.test(x) ? x : x + 's'; }
  /** «lunes, martes o jueves». */
  function oTxt(ds) { var x = ds.map(function (d) { return enMinuscula(dia(d)); }); return x.length > 1 ? x.slice(0, -1).join(', ') + ' ' + t('general.o') + ' ' + x[x.length - 1] : x.join(''); }

  /**
   * Las noches de una competición, de lunes a domingo: [{ d, ops, est, quedan }]. Una noche con varias sedes suma sus plazas.
   * est: libre, ultimas, completo o abierto (se juega, pero aún no se sabe cuántos equipos caben). Sin noches ([]) si es de
   * un día o un fin de semana, o si aún no tiene días.
   */
  function nochesDe(c) {
    if (corta(c)) return [];
    var ns = [];
    (c.opciones || []).forEach(function (o) {
      var d = o.split(' · ')[0], n = ns.filter(function (x) { return x.d === d; })[0], pl = (c.plazas || {})[o] || (c.plazas || {})[d];
      if (!n) ns.push(n = { d: d, ops: [], est: '', quedan: 0 });
      n.ops.push(o);
      if (!pl) { if (n.est !== 'libre') n.est = 'abierto'; return; }
      n.quedan += pl.quedan || 0;
      if (pl.estado === 'libre' || !n.est) n.est = pl.estado;
      else if (pl.estado === 'ultimas') n.est = n.est === 'ultimas' || n.est === 'completo' ? 'ultimas' : n.est;
    });
    return ns;
  }
  function conSitio(ns) { return ns.filter(function (n) { return n.est !== 'completo'; }); }
  function llena(c) { var ns = nochesDe(c); return ns.length > 0 && !conSitio(ns).length; }
  /** La única noche posible (solo se juega una, o solo queda sitio en una): no se pregunta, ya sale elegida. */
  function unica(ns) { var s = conSitio(ns); return ns.length === 1 ? ns[0].d : s.length === 1 ? s[0].d : ''; }

  /**
   * Cada competición por su nombre, el que se publica en la app, y con quién se viene (T1241): { id, c, g, txt, con, para }. Lo que no es
   * de amigas, +23 o empresa (la Kopa, un torneo), solo con su nombre. Primero lo que tiene sitio.
   */
  function gruposDe(cs) {
    var ORDEN = ['amigas', 'mayores', 'empresa', ''];
    var xs = cs.filter(function (c) { return !llena(c); }).concat(cs.filter(llena)).map(function (c) {
      var n = c.nombre || '';
      var g = /business|empresa/i.test(n) ? 'empresa' : /s[eé]nior|\+ ?23/i.test(n) ? 'mayores' : c.tipo === 'Liga' && n.indexOf('+') < 0 ? 'amigas' : '';
      var x = g ? t('portada.grupos.' + g) : ['', ''];
      return { id: c.id, c: c, g: g, txt: nombreLiga(n), con: x[0], para: x[1] };
    });
    return [].concat.apply([], ORDEN.map(function (g) { return xs.filter(function (x) { return x.g === g; }); }));
  }
  /** El grupo que se ve: el tocado. Al abrir, ninguno (T1210): lo elige ella y la página la lleva al paso siguiente. */
  function grupoVisto(gs) { return gs.filter(function (g) { return g.id === elec.g; })[0] || null; }

  function fichaNoche(n, sola) {
    var si = elec.dias.indexOf(n.d) >= 0, P = 'portada.', est;
    if (si && !sola) est = esc(n.est === 'completo' ? t(P + 'bienEspera') : n.est !== 'ultimas' ? t(P + 'bien') : n.quedan === 1 ? t(P + 'bienUna') : t(P + 'bienQuedan', { N: n.quedan }));
    else if (n.est === 'ultimas') est = '<b>' + n.quedan + '</b><span>' + esc(t(P + (n.quedan === 1 ? 'ultima' : 'ultimas'))) + '</span>';
    else est = n.est === 'completo' ? esc(t(P + 'completo')) + '<br>' + esc(t(P + 'espera')) : esc(t(P + (n.est === 'abierto' ? 'abierto' : 'hayPlazas')));
    var dentro = '<span class="ins-dn">' + esc(dia(n.d)) + TRAZO + '</span><span class="ins-ne">' + est + '</span>', cl = 'ins-noche es-' + n.est + (elec.ya === n.d ? ' ya' : '');
    if (sola) return '<div class="' + cl + ' sola">' + dentro + '</div>'; // la única que hay: ya es la suya, no se toca
    return '<button type="button" class="' + cl + '" id="ins-n-' + esc(n.d) + '" data-noche="' + esc(n.d) + '" aria-pressed="' + si + '">' + dentro + '</button>';
  }
  function precioTxt(c) { return c.precio ? precio(c.precio) + (corta(c) ? '' : ', ' + t('portada.temporadaEntera')) : t('general.precioConfirmar'); }
  /** Las noches de la competición del grupo que se ve, con su pregunta, su precio (en pequeño) y sus fechas. */
  function nochesHtml(g) {
    var c = g.c, ns = nochesDe(c), u = unica(ns), P = 'portada.', V = { D: u ? diasDe(u) : '' }, sola = ns.length === 1;
    var pide = !ns.length ? ['enCorto', 'enCortoPara'] : !u ? ['noches', 'nochesPara'] : sola ? ['unaNoche', 'unaNochePara'] : ['haySitio', 'haySitioPara'];
    var sedes = [];
    (corta(c) ? [] : c.opciones || []).forEach(function (o) { var s = o.split(' · ')[1]; s = s && sedeTxt(s); if (s && sedes.indexOf(s) < 0) sedes.push(s); });
    var fechas = !c.inicio ? '' : corta(c) ? fechasCorta(c) : t('detalle.del', { A: fechaLarga(c.inicio), B: c.fin ? fechaLarga(c.fin) : '…' });
    var hay = conSitio(ns).length;
    return '<p class="ins-liga">' + esc(g.txt) + '</p><h2 id="ins-paso" tabindex="-1">' + esc(t(P + pide[0], V)) + '</h2><p class="ins-para">' + esc(t(P + (llena(c) ? 'llenaPara' : pide[1]), V)) + '</p>' +
      '<p class="ins-que">' + (g.para ? '<span>' + esc(g.para) + '</span> ' : '') + '<small>' + esc(precioTxt(c)) + '</small></p>' +
      (ns.length ? '<div class="ins-noches' + (sola ? ' una' : '') + '" style="--k:' + ns.map(function (n) { return n.est === 'completo' && hay ? '.7fr' : '1fr'; }).join(' ') + '">' + ns.map(function (n) { return fichaNoche(n, sola); }).join('') + '</div>' : '') +
      '<p class="ins-fechas">' + esc([fechas && fechas + '.', sedes.length ? t(P + 'seJuega', { S: sedes.length > 1 ? sedes.slice(0, -1).join(', ') + ' ' + t('general.y') + ' ' + sedes[sedes.length - 1] : sedes[0] }) : '',
        incluye(c).length ? t('detalle.incluye') + ': ' + incluye(c).map(enMinuscula).join(', ') + '.' : '', ns.length ? horario(c) : ''].filter(Boolean).join(' ')) + '</p>';
  }
  function solaHtml() {
    var cs = datos.competiciones || [], q = 'f=jugadora&sin=1' + (cs.length === 1 ? '&c=' + encodeURIComponent(cs[0].id) : '');
    return '<h2 id="ins-paso" tabindex="-1">' + esc(t('portada.solaCorto')) + '</h2><p class="ins-para">' + esc(t('portada.solaPara')) + '</p><div class="ins-solas">' +
      boton('?' + q, t('portada.solaBoton'), 'lima', ' data-ir="' + esc(q) + '"') + boton('?f=banco', t('portada.solaBanco'), 'linea', ' data-ir="f=banco"') + '</div>';
  }
  /** Las que aún no abren (COMPETICIONES.INSCRIPCION_DESDE en el futuro), con su día. */
  function proximas() {
    var xs = datos.proximas || [];
    return xs.length ? '<div class="ins-proximas"><h2>' + esc(t('portada.proximas')) + '</h2>' + xs.map(function (c) {
      return '<p><b>' + esc(nombreCorto(c.nombre)) + '</b> ' + esc(t('portada.abre', { F: fechaLarga(c.abre) })) + '</p>';
    }).join('') + '</div>' : '';
  }

  /* ----- T1198 · sin ligas abiertas: deja su correo y la avisamos cuando abra la suya ----- */

  /** Con quién viene (lo tocado) y, ya apuntada, su correo. Dura lo que la página. */
  var ESP = { g: '', correo: '' };
  function pintarEspera(caja) {
    var A = 'portada.avisame.', g = function (id, txt) { return '<button type="button" id="ins-e-' + id + '" data-espera="' + id + '" aria-pressed="' + (ESP.g === id) + '"><span class="ins-dn">' + esc(txt) + TRAZO + '</span></button>'; };
    caja.innerHTML = '<h2>' + esc(t('portada.cerrado')) + '</h2>' + (ESP.correo
      ? '<div class="ins-apuntada" role="status"><h3 id="ins-apuntada" tabindex="-1">' + esc(t(A + 'hecho')) + '</h3><p>' + esc(t(A + 'hechoPara')).replace('{E}', '<b>' + esc(ESP.correo) + '</b>') + '</p></div>'
      : '<p class="ins-para">' + esc(t(A + 'para')) + '</p><form id="ins-form-espera" class="ins-espera" novalidate><h3 id="ins-con">' + esc(t(A + 'quien')) + '</h3>' +
        '<div class="ins-quienes" role="group" aria-labelledby="ins-con">' + ['amigas', 'mayores', 'empresa'].map(function (x) { return g(x, t('portada.grupos.' + x)[0]); }).join('') + g(SOLA, t('portada.sola')) + '</div>' +
        '<div class="ins-trampa" aria-hidden="true"><label>Web <input name="web" tabindex="-1" autocomplete="off"></label></div>' +
        '<label for="ins-e-correo">' + esc(t(A + 'correo')) + '</label><input id="ins-e-correo" name="EMAIL" type="email" inputmode="email" autocomplete="email" maxlength="255" aria-describedby="ins-error">' +
        '<div id="ins-error"></div><button class="ins-boton lima" type="submit" id="ins-enviar">' + esc(t(A + 'boton')) + '</button>' +
        '<p class="ins-espera-p">' + esc(t(A + 'solo')) + ' <a href="?f=privacidad" target="_blank" rel="noopener">' + esc(t(A + 'privacidad')) + '</a></p></form>') + proximas();
    var f = ESP.correo ? null : document.getElementById('ins-form-espera');
    if (!f) return;
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var v = { GRUPO: ESP.g, EMAIL: valor(f, 'EMAIL'), IDIOMA: LANG, web: valor(f, 'web') };
      if (!v.GRUPO) return avisar(t(A + 'faltaQuien'));
      if (!EMAIL.test(v.EMAIL)) { avisar(t(A + 'malCorreo')); document.getElementById('ins-e-correo').focus(); return; }
      enviar(f, t('general.enviando'), llamar('inscripcionesAvisadme', [v]).then(function () {
        ESP.correo = v.EMAIL;
        pintarNoches();
        document.getElementById('ins-apuntada').focus();
      }));
    });
  }
  // Con quién viene se marca sin repintar: lo que ya ha escrito en el correo sigue ahí.
  raiz.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-espera]');
    if (!b) return;
    ESP.g = b.getAttribute('data-espera');
    [].forEach.call(raiz.querySelectorAll('[data-espera]'), function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); x.classList.toggle('ya', x === b); });
    avisar('');
  });
  /** ?borrar=<clave>, desde su correo: pregunta y borra al tocar (abrir el enlace no borra: los correos los abren también robots). */
  function pintarBorrarAviso(p) {
    var A = 'portada.avisame.', di = function (k, mas) {
      raiz.innerHTML = '<section class="ins-elige ins-borrar"><h1 id="ins-borrar" tabindex="-1">' + esc(t(A + k)) + '</h1><p class="ins-para">' + esc(t(A + k + 'Para')) + '</p>' + (mas || '') + '</section>';
    };
    di('borrar', '<form id="ins-form" class="ins-espera" novalidate><div id="ins-error"></div><button class="ins-boton lima" type="submit" id="ins-enviar">' + esc(t(A + 'borrarBoton')) + '</button></form>');
    var f = document.getElementById('ins-form');
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      enviar(f, t('general.enviando'), llamar('inscripcionesBorrarAviso', [{ clave: p.borrar || '' }]).then(function (r) {
        if (r && r.borrado) di('borrado');
        else di('noEsta', TT.WHATSAPP ? '<div class="ins-solas"><a class="ins-boton lima" href="' + esc(wa(TT.WHATSAPP, '')) + '" target="_blank" rel="noopener">' + esc(t('general.contacto')) + '</a></div>' : '');
        document.getElementById('ins-borrar').focus();
      }));
    });
  }

  /** Lo que cambia al tocar: el grupo, sus noches y la barra. */
  var FLECHA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
  function pintarNoches() {
    var caja = document.getElementById('ins-elige'), barra = document.getElementById('ins-lleva');
    if (!caja || !barra) return;
    var gs = gruposDe(datos.competiciones || []), sola = elec.g === SOLA, g = gs.length && !sola ? grupoVisto(gs) : null;
    if (!gs.length) {
      pintarEspera(caja);
      barra.hidden = true; barra.innerHTML = '';
      return;
    }
    if (g) {
      var ns = nochesDe(g.c), u = unica(ns);
      elec.dias = ns.map(function (n) { return n.d; }).filter(function (d) { return elec.dias.indexOf(d) >= 0; }); // en orden, y solo las que siguen
      if (u && !elec.dias.length && (ns.length === 1 || !elec.quitada)) { elec.dias = [u]; elec.ya = elec.ya || u; }
    }
    var boton1 = function (id, txt, nota, lleno, debajo) {
      return '<button type="button" id="ins-g-' + esc(id) + '" data-grupo="' + esc(id) + '"' + (elec.ya === id ? ' class="ya"' : '') + ' aria-pressed="' + (elec.g === id) + '"><span class="ins-dn">' + esc(txt) + (lleno ? '' : TRAZO) + '</span>' + (debajo ? '<span class="ins-debajo">' + esc(debajo) + '</span>' : '') + '<small>' + esc(nota) + '</small></button>';
    };
    // Lo que se puede llenar, grande; lo completo, en una línea y con su lista de espera (T1210).
    var llenas = gs.filter(function (x) { return llena(x.c); });
    // T1259 · La jugadora a la que han pedido apuntarse, antes de elegir liga: si no, acaba inscribiendo otra vez al equipo.
    var q = 'f=jugadora&tengo=1' + (gs.length === 1 ? '&c=' + encodeURIComponent(gs[0].id) : '');
    caja.innerHTML = '<a class="ins-ya" href="?' + esc(q) + '" data-ir="' + esc(q) + '"><span><b>' + esc(t('portada.jugadora')) + '</b> ' + esc(t('portada.jugadoraBoton')) + '</span>' + FLECHA + '</a>' +
      '<h2 id="ins-quien">' + esc(t('portada.quien')) + '</h2><div class="ins-quienes" role="group" aria-labelledby="ins-quien">' +
      gs.filter(function (x) { return !llena(x.c); }).map(function (x) { return boton1(x.id, x.txt, t('portada.hayPlazas'), false, debajoDe(x)); }).join('') + boton1(SOLA, t('portada.sola'), t('portada.solaCorto')) + '</div>' +
      (llenas.length ? '<div class="ins-llenas" role="group" aria-labelledby="ins-llenas"><h3 id="ins-llenas">' + esc(t('portada.llenas')) + '</h3>' + llenas.map(function (x) { return boton1(x.id, x.txt, t('portada.espera'), true, debajoDe(x)); }).join('') + '</div>' : '') +
      (sola || g ? '<div class="ins-parte">' + (sola ? solaHtml() : nochesHtml(g)) + '</div>' : '') + proximas();
    var lleva = g && (elec.dias.length || !nochesDe(g.c).length);
    barra.hidden = !lleva;
    barra.innerHTML = lleva ? barraHtml(g) : '';
    elec.ya = '';
  }
  /** «Lunes o miércoles, en lista de espera»: las noches elegidas, en palabras; espera: están todas completas. */
  function nochesTxt(c, ds) {
    var de = function (lleno) { return nochesDe(c).filter(function (n) { return ds.indexOf(n.d) >= 0 && (n.est === 'completo') === lleno; }).map(function (n) { return n.d; }); };
    var si = de(false), no = de(true), espera = !si.length && no.length > 0;
    return { espera: espera, txt: enMayuscula(oTxt(si.length ? si : no)) + (espera ? ', ' + t('portada.soloEspera') : no.length ? ', ' + t('portada.yEspera', { D: oTxt(no) }) : '') };
  }
  /** La barra de abajo: las noches, la liga, el precio y el botón, que abre el formulario con todo eso ya puesto. */
  function barraHtml(g) {
    var ns = nochesDe(g.c), P = 'portada.', nom = g.txt, tx = nochesTxt(g.c, elec.dias), espera = tx.espera;
    var q = 'f=equipo&c=' + encodeURIComponent(g.id) + (elec.dias.length ? '&d=' + encodeURIComponent(elec.dias.join(',')) : '');
    return '<div><strong>' + esc(nom) + '</strong>' +
      (ns.length ? '<small>' + esc(tx.txt) + '</small>' : '') + '</div>' +
      (g.c.precio ? '<span class="ins-lleva-p">' + esc(precio(g.c.precio)) + '</span>' : '') + boton('?' + q, t(P + (espera ? 'entrarLista' : 'apuntar')), '', ' data-ir="' + esc(q) + '"');
  }
  raiz.addEventListener('click', function (ev) {
    var b = ev.target.closest && (ev.target.closest('[data-grupo]') || ev.target.closest('[data-noche]'));
    if (!b) return;
    var g = b.getAttribute('data-grupo'), d = b.getAttribute('data-noche');
    var quita = g && elec.g === g; // T1251: tocar otra vez lo elegido lo quita, y la barra se va
    if (g) { elec = quita ? { g: '', dias: [], ya: '' } : { g: g, dias: [], ya: g }; }
    else {
      var estaba = elec.dias.indexOf(d) >= 0;
      elec.dias = estaba ? elec.dias.filter(function (x) { return x !== d; }) : elec.dias.concat(d);
      elec.quitada = estaba;
      elec.ya = estaba ? '' : d;
    }
    pintarNoches();
    if (g && !quita) return alPaso(!ev.detail);
    if (!ev.detail) { var x = document.getElementById(b.id); if (x) x.focus({ preventScroll: true }); } // con teclado, el foco sigue en lo tocado
  });

  /** Elegido con quién viene, la página baja sola a lo siguiente (T1210); con teclado, el foco también. */
  function alPaso(teclado) {
    var h = document.getElementById('ins-paso');
    if (!h) return;
    var quieto = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var caja = h.parentNode;
    if (caja && caja.scrollIntoView) caja.scrollIntoView({ behavior: quieto ? 'auto' : 'smooth', block: 'start' });
    if (teclado) h.focus({ preventScroll: true });
  }

  function pintarPortada() {
    var faq = t('portada.preguntas') || [];
    raiz.innerHTML = '<header class="ins-portada"><svg class="ins-ka" viewBox="0 0 751 842" aria-hidden="true"><path d="M394.79 841.75H0V.26L309.79 0l-94.53 343.27L437.27.37h313.24S459.72 365.3 362.26 530.65s32.54 311.1 32.54 311.1Z"/><circle cx="571.79" cy="664" r="178"/></svg>' +
      '<div class="ins-lema"><h1 lang="en">Cool girls <i>play football</i></h1><p>' + esc(t('portada.entrada')) + '</p></div></header>' +
      '<section class="ins-elige" id="ins-elige"></section>' +
      '<section class="ins-pasos-p"><h2>' + esc(t('portada.pasosTitulo')) + '</h2><ol>' + t('portada.pasos').map(function (x) { return '<li><h3>' + esc(x[0]) + '</h3><p>' + esc(x[1]) + '</p></li>'; }).join('') + '</ol>' +
        '</section>' +
      '<section class="ins-faq"><h2>' + esc(t('portada.faq')) + '</h2>' + faq.map(function (x) { return '<details><summary>' + esc(x[0]) + '</summary><p>' + esc(x[1]) + '</p></details>'; }).join('') +
        (TT.WHATSAPP ? '<div class="ins-contacto"><a class="ins-boton secundario" href="' + esc(wa(TT.WHATSAPP, '')) + '" target="_blank" rel="noopener">' + esc(t('general.contacto')) + '</a></div>' : '') + '</section>' +
      '<div class="ins-lleva" id="ins-lleva" role="status" hidden></div>';
    pintarNoches();
  }

  /** La competición: fichas (marcada la única si solo hay una) y, debajo, el detalle de la elegida. */
  function elegirCompeticion(sel, ayuda, sinPrecio) {
    var cs = datos.competiciones || [];
    if (cs.length === 1) sel = cs[0].id;
    // T1241 · Con la liga ya elegida en la portada, solo la suya y «Cambiar»: no hay que buscarla otra vez entre las completas.
    var una = !sinPrecio && cs.length > 1 && comp(sel);
    return grupo('ID_COMPETICION', t('equipo.competicion'), '<div class="ins-opciones lista ins-rejilla' + (una ? ' solo-una' : '') + '">' + cs.map(function (c) {
      return ficha('radio', 'ID_COMPETICION', c.id, '<b>' + esc(nombreLiga(c.nombre)) + '</b>' + pequenas([c.temporada ? t('general.temporada', { T: c.temporada }) : '', !sinPrecio && c.precio ? precio(c.precio) : '']), c.id === sel);
    }).join('') + (una ? '<button type="button" class="ins-enl" data-otra-liga>' + esc(t('general.cambiar')) + '</button>' : '') + '</div><div id="ins-detalle">' + detalleCompeticion(comp(sel), sinPrecio) + '</div>', ayuda);
  }
  /** Lo que conviene saber de una competición (también a las jugadoras): precio, lo que incluye, fechas, días y horario. */
  function detalleCompeticion(c, sinPrecio) {
    if (!c) return '';
    var dias = {};
    (c.opciones || []).forEach(function (o) {
      var x = o.split(' · '), pl = (c.plazas || {})[o];
      (dias[x[0]] = dias[x[0]] || []).push((x[1] || '') + (pl && pl.estado !== 'libre' ? ' (' + ESTADO(pl.estado).toLowerCase() + ')' : ''));
    });
    var fila = function (k, v) { return v ? '<div><dt>' + esc(k) + '</dt><dd>' + v + '</dd></div>' : ''; };
    var et = t('detalle');
    return '<dl class="ins-detalle">' +
      (sinPrecio ? '' : fila(et.precio, c.precio ? '<b>' + esc(precio(c.precio)) + '</b>' : esc(t('general.precioConfirmar')))) +
      fila(et.incluye, incluye(c).map(esc).join('<br>')) +
      fila(et.fechas, c.inicio ? esc(corta(c) ? fechasCorta(c) : t('detalle.del', { A: fechaLarga(c.inicio), B: c.fin ? fechaLarga(c.fin) : '…' })) : '') +
      (corta(c) ? '' : fila(et.dias, Object.keys(dias).map(function (d) { return esc(dia(d) + (dias[d].join('') ? ': ' + dias[d].filter(Boolean).join(', ') : '')); }).join('<br>'))) +
      fila(et.horario, esc(horario(c))) + '</dl>';
  }

  /* ----- la capitana ----- */

  /** Los días en filas y las instalaciones en columnas, cada casilla con sus plazas (Javi: más visual que una lista). */
  function cuadroDias(opciones, antes, plazas) {
    plazas = plazas || {};
    var dias = [], sedes = [], hay = {};
    opciones.forEach(function (o) {
      var x = o.split(' · '), d = x[0], sede = x[1] || '';
      if (dias.indexOf(d) < 0) dias.push(d);
      if (sedes.indexOf(sede) < 0) sedes.push(sede);
      hay[d + '|' + sede] = o;
    });
    return '<table class="ins-dias"><thead><tr><th></th>' + sedes.map(function (x) { return '<th scope="col">' + esc(x || t('equipo.disponible')) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      dias.map(function (d) {
        return '<tr><th scope="row">' + esc(dia(d)) + '</th>' + sedes.map(function (sede) {
          var o = hay[d + '|' + sede], pl = o && plazas[o], est = pl ? ESTADO(pl.estado) : null;
          // Toda la celda se puede tocar (revisión, 27), con su estado debajo de la casilla.
          return '<td' + (pl ? ' class="es-' + pl.estado + '"' : '') + '>' + (o ? '<label class="ins-casilla"><input type="checkbox" name="DISPONIBILIDAD" value="' + esc(o) + '"' + (antes.indexOf(o) >= 0 ? ' checked' : '') +
            ' aria-label="' + esc(dia(d) + (sede ? ', ' + sede : '') + (est ? ': ' + est : '')) + '"><span></span>' + (est ? '<small>' + esc(est) + '</small>' : '') + '</label>' : '<span class="ins-no" aria-hidden="true">—</span>') + '</td>';
        }).join('') + '</tr>';
      }).join('') + '</tbody></table>';
  }

  /* ----- T0855 · la Kopa: selección, días y nivel en corto ----- */
  /** ¿Se apunta con selección y días de la Kopa? Las competiciones por grupos (la base lo dice: porGrupos). */
  function esKopa(c) { return !!(c && c.porGrupos); }
  /** «Brasil» → su bandera en emoji, con las dos letras de la lista de la base (Inglaterra, Escocia y Gales, la suya). */
  function bandera(nombre) {
    var x = (datos.selecciones || []).filter(function (s) { return s.nombre === nombre; })[0];
    if (!x || !x.codigo) return '';
    if (/^gb/.test(x.codigo)) return String.fromCodePoint.apply(null, [0x1F3F4].concat(x.codigo.split('').map(function (ch) { return 0xE0000 + ch.charCodeAt(0); }), [0xE007F]));
    return String.fromCodePoint.apply(null, x.codigo.split('').map(function (ch) { return 0x1F1E6 + ch.charCodeAt(0) - 65; }));
  }
  function conBandera(nombre) { var b = bandera(nombre); return (b ? b + ' ' : '') + nombre; }
  /** La selección: un buscador y la lista; las que ya tienen equipo, en gris y sin poder elegirlas. */
  function campoSeleccion(sel) {
    return grupo('SELECCION', t('kopa.seleccion'), '<input type="search" id="buscar-seleccion" placeholder="' + esc(t('kopa.buscar')) + '" autocomplete="off" aria-label="' + esc(t('kopa.buscar')) + '">' +
      '<div class="ins-opciones ins-sel-lista" id="lista-seleccion" data-sel="' + esc(sel || '') + '"></div>', t('kopa.seleccionAyuda'));
  }
  /** Rellena la lista con lo buscado (sin tildes ni mayúsculas); la elegida, siempre arriba. */
  function pintarSelecciones(f, c) {
    var caja = document.getElementById('lista-seleccion');
    if (!caja) return;
    var sel = marcadas(f, 'SELECCION')[0] || caja.getAttribute('data-sel') || '', q = norm((document.getElementById('buscar-seleccion') || {}).value || '');
    var cogidas = (c.cogidas || []).map(norm);
    var lista = (datos.selecciones || []).filter(function (s) { return s.nombre === sel || !q || norm(s.nombre).indexOf(q) >= 0; });
    lista.sort(function (a, b) { return (b.nombre === sel) - (a.nombre === sel); });
    caja.innerHTML = lista.map(function (s) {
      var cogida = s.nombre !== sel && cogidas.indexOf(norm(s.nombre)) >= 0;
      return ficha('radio', 'SELECCION', s.nombre, '<b>' + esc(conBandera(s.nombre)) + '</b>' + (cogida ? '<small>' + esc(t('kopa.cogida')) + '</small>' : ''), s.nombre === sel, cogida ? ' disabled' : '');
    }).join('') || '<p class="ins-ayuda">' + esc(t('kopa.ninguna', { Q: (document.getElementById('buscar-seleccion') || {}).value || '' })) + '</p>';
  }
  /** El nivel del equipo nuevo en la Kopa, en corto y opcional. */
  function campoNivelKopa(nv) {
    return grupo('NIVEL_KOPA', t('kopa.nivel'), '<div class="ins-opciones ins-tres-op">' + t('kopa.niveles').map(function (x) {
      return ficha('radio', 'NIVEL_KOPA', x[0], '<b>' + esc(x[1]) + '</b><small>' + esc(x[2]) + '</small>', x[0] === nv);
    }).join('') + '</div>', t('kopa.nivelAyuda'));
  }
  /** La selección que la base dice cogida al enviar: se marca en la lista, sale en gris y se pide otra. */
  function seleccionCogida(f, c, e) {
    if (!e || e.hint !== 'seleccion') return;
    var s = (e.extra && e.extra.seleccion) || marcadas(f, 'SELECCION')[0];
    if (s && (c.cogidas || []).indexOf(s) < 0) c.cogidas = (c.cogidas || []).concat([s]);
    var caja = document.getElementById('lista-seleccion');
    if (caja) caja.setAttribute('data-sel', '');
    [].forEach.call(f.querySelectorAll('input[name="SELECCION"]:checked'), function (x) { x.checked = false; });
    pintarSelecciones(f, c);
    f.dispatchEvent(new Event('change')); // el resumen (y la barra del móvil) dejan de dar la selección por buena
    marcarMal(f, ['SELECCION'], mensaje(e), { SELECCION: mensaje(e) });
  }

  /** T1197 · Las casillas de las noches que llegan de la portada (&d=Lunes,Martes): en una noche con varias sedes, las que tienen sitio (o todas, si no hay). */
  function deLaPortada(c, ds) {
    var xs = String(ds).split(','), ops = [];
    nochesDe(c).forEach(function (n) {
      if (xs.indexOf(n.d) < 0) return;
      var con = n.ops.filter(function (o) { var pl = (c.plazas || {})[o]; return !pl || pl.estado !== 'completo'; });
      ops = ops.concat(con.length ? con : n.ops);
    });
    return ops;
  }
  /* ----- T1217 · la inscripción del equipo, por pasos (maqueta con el visto bueno de Javi) ----- */
  /*
   * Un solo formulario con sus partes (data-paso), y se ve una: donde (la liga y las noches, solo si no vienen de la portada), q0
   * (¿ya jugáis?), codigo (sí: el correo de la capitana y su repaso, pantallaApuntar) y 1, 2 y 3 (no: equipo, capitana y repaso).
   * Lo que falta se dice al seguir, debajo de cada campo. Cada paso es una entrada del historial: el «atrás» del móvil va al anterior.
   * EQ: a qué paso se vuelve tras cambiar la noche en la portada (vuelve), cómo se guarda al salir (guardar), las casillas de las
   * noches (dias) y qué hace el «atrás» (atras).
   */
  /** Las noches («Lunes») de unas casillas («Lunes · CD»). */
  function nochesDias(ops) { return ops.map(function (o) { return o.split(' · ')[0]; }).filter(function (d, i, a) { return a.indexOf(d) === i; }); }
  /** Las casillas marcadas; la de una noche lleva todas sus instalaciones, separadas por «|». */
  function disponibles(f) { return [].concat.apply([], marcadas(f, 'DISPONIBILIDAD').map(function (x) { return x.split('|'); })); }
  /** Las noches, una casilla por noche: marca las instalaciones con sitio, como en la portada. Sin noches (un fin de semana), sus días. */
  function campoNoches(c, antes) {
    var ns = nochesDe(c), u = unica(ns), lleno = ns.some(function (n) { return n.est === 'completo'; });
    if (!ns.length) return grupo('DISPONIBILIDAD', t('equipo.dias'), cuadroDias(c.opciones || [], antes, c.plazas), t('equipo.diasAyuda'));
    return grupo('DISPONIBILIDAD', t('portada.noches'), '<div class="ins-opciones ins-noches-op">' + ns.map(function (n) {
      var si = antes.length ? n.ops.some(function (o) { return antes.indexOf(o) >= 0; }) : n.d === u;
      return ficha('checkbox', 'DISPONIBILIDAD', deLaPortada(c, n.d).join('|'), '<b>' + esc(dia(n.d)) + '</b><small>' + esc(n.est === 'abierto' ? t('portada.abierto') : ESTADO(n.est)) + '</small>', si);
    }).join('') + '</div>' + (lleno ? '<p class="ins-ayuda">' + esc(t('equipo.esperaAyuda')) + '</p>' : '') , t('equipo.diasAyuda'));
  }
  function campoNivel(etiqueta, sel) {
    return grupo('NIVEL', etiqueta, '<div class="ins-opciones ins-nivel">' + ['1', '2', '3', '4', '5'].map(function (n) { return ficha('radio', 'NIVEL', n, n, n === sel); }).join('') +
      '</div><div class="ins-extremos"><span>' + esc(t('equipo.nivelExtremos')[0]) + '</span><span>' + esc(t('equipo.nivelExtremos')[1]) + '</span></div>');
  }
  /** Lo elegido en la portada, en una línea y con «Cambiar». */
  function llevaHtml(c, noches) {
    return '<div class="ins-llevas"><p><b>' + esc(nombreLiga(c.nombre)) + '</b>' + (noches.length ? '<span>' + esc(nochesTxt(c, noches).txt) + '</span>' : '') + '</p>' +
      '<button type="button" class="ins-enl" data-cambiar>' + esc(t('general.cambiar')) + '</button></div>';
  }
  /** Una fila del repaso: qué es, lo que hay y un botón que abre lo de debajo (abre: su id) o lleva a su paso (accion). val y mas, ya en HTML. */
  function filaRep(et, val, sub, abre, txt, mas, accion) {
    return '<div class="ins-rep"><div><small>' + esc(et) + '</small><b>' + val + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</div>' +
      (abre || accion ? '<button type="button" class="ins-enl" ' + (accion || 'data-abrir="' + abre + '" data-txt="' + esc(txt) + '" aria-expanded="false" aria-controls="' + abre + '"') + ' aria-label="' + esc(txt + ': ' + et) + '">' + esc(txt) + '</button>' : '') +
      (mas ? '<div class="ins-rep-mas">' + mas + '</div>' : '') + '</div>';
  }
  /** Abre o cierra lo de una fila; al abrir, el foco va a su primer campo. */
  function abrirFila(f, ev) {
    var b = ev.target.closest && ev.target.closest('[data-abrir]');
    if (!b) return;
    var d = document.getElementById(b.getAttribute('data-abrir')), cerrar = !d.hidden;
    d.hidden = cerrar;
    b.setAttribute('aria-expanded', String(!cerrar));
    if (!cerrar) { var i = d.querySelector('input:checked,input,textarea'); if (i) i.focus({ preventScroll: true }); }
    if (cerrar) [].forEach.call(d.querySelectorAll('[data-campo]'), function (c) { quitarMal(c); });
    if (d.id === 'ins-factura') verFactura(f);
    textoFila(b, d);
  }
  function textoFila(b, d) { b.textContent = d.hidden ? b.getAttribute('data-txt') : t('general.cerrar'); }
  var CAMPOS_FACTURA = ['FACTURA_NOMBRE', 'FACTURA_NIF', 'FACTURA_DIRECCION', 'FACTURA_EMAIL'];
  /** La factura: «No» y «Añadir»; con algo escrito (o abierta) se pide entera. f0: la que ya tiene el equipo. */
  function filaFactura(f0) {
    var de = function (k) { return ' value="' + esc(f0 ? f0[k] || '' : '') + '"'; };
    return filaRep(t('equipo.resumen.factura'), '<span id="ins-fac-v">' + esc(f0 ? f0.nombre : t('general.no')) + '</span>', '', 'ins-factura', t(f0 ? 'general.cambiar' : 'general.anadir'),
      '<div id="ins-factura" hidden>' + campo('FACTURA_NOMBRE', t('equipo.facturaNombre'), texto('FACTURA_NOMBRE', 'text', ' autocomplete="organization"' + de('nombre'))) +
      campo('FACTURA_NIF', t('equipo.facturaNif'), texto('FACTURA_NIF', 'text', ' autocapitalize="characters"' + de('nif'))) +
      campo('FACTURA_DIRECCION', t('equipo.facturaDireccion'), texto('FACTURA_DIRECCION', 'text', ' autocomplete="street-address"' + de('direccion'))) +
      campo('FACTURA_EMAIL', t('equipo.facturaEmail'), texto('FACTURA_EMAIL', 'email', ' inputmode="email" autocapitalize="none"' + de('email'))) + '</div>');
  }
  function facturaDe(f) {
    var v = {};
    CAMPOS_FACTURA.forEach(function (k) { v[k] = valor(f, k); });
    v.FACTURA = CAMPOS_FACTURA.some(function (k) { return !!v[k]; });
    return v;
  }
  function verFactura(f) { var v = facturaDe(f), e = document.getElementById('ins-fac-v'); if (e) e.textContent = v.FACTURA ? v.FACTURA_NOMBRE || t('equipo.facturaAMedias') : t('general.no'); }
  function nifMal(x) { return !/^[A-Z0-9]{8,12}$/.test(String(x || '').toUpperCase().replace(/[\s.-]/g, '')); }
  /** Lo que falta de la factura: nada si no la quieren (cerrada y vacía). Con algo mal, se abre para que se vea. */
  function malFactura(f, v) {
    var d = document.getElementById('ins-factura');
    if (!v.FACTURA && d.hidden) return [];
    var mal = [];
    if (!v.FACTURA_NOMBRE) mal.push('FACTURA_NOMBRE');
    if (nifMal(v.FACTURA_NIF)) mal.push('FACTURA_NIF');
    if (!v.FACTURA_DIRECCION) mal.push('FACTURA_DIRECCION');
    if (!EMAIL.test(v.FACTURA_EMAIL)) mal.push('FACTURA_EMAIL');
    if (mal.length && d.hidden) { d.hidden = false; var b = f.querySelector('[data-abrir="ins-factura"]'); if (b) { b.setAttribute('aria-expanded', 'true'); textoFila(b, d); } }
    return mal;
  }
  function alSalirFactura(f, n) {
    var x = valor(f, n);
    notaAlSalir(f, n, !x ? '' : n === 'FACTURA_NIF' && nifMal(x) ? t('equipo.errores.nif') : n === 'FACTURA_EMAIL' && !EMAIL.test(x) ? t('equipo.errores.email') : '');
  }

  function pintarEquipo(p) {
    var vuelve = EQ.vuelve, paso = '', repasado = vuelve === '3', buscaSi = p.busca === 'si';
    EQ.vuelve = ''; COD.p = p; COD.faltan = false;
    var parte = function (k, h) { return '<section class="ins-paso" data-paso="' + k + '" hidden>' + h + '</section>'; };
    var cab = function (n, titulo) {
      return '<div class="ins-prog" aria-hidden="true">' + [1, 2, 3].map(function (i) { return '<i' + (i <= n ? ' class="si"' : '') + '></i>'; }).join('') + '</div>' +
        '<p class="ins-ayuda">' + esc(t('equipo.paso', { N: n })) + '</p><h1 tabindex="-1">' + esc(t(titulo)) + '</h1>';
    };
    var op = function (v, a, b) { return '<button type="button" class="ins-op" data-jugado="' + v + '"><b>' + esc(t(a)) + '</b><span>' + esc(t(b)) + '</span></button>'; };
    raiz.innerHTML = '<div class="ins-una"><div id="ins-llevas"></div><div id="ins-aviso-borrador"></div><form id="ins-form" novalidate>' +
      parte('donde', volver() + '<h1 tabindex="-1">' + esc(t('equipo.titulo')) + '</h1><p>' + esc(t('equipo.para')) + '</p>' + elegirCompeticion(p.c || '', t('equipo.competicionAyuda')) + '<div id="ins-noches-eq"></div>') +
      // T0836 · «Volver a inscribir a mi equipo»: la capitana entra con un código a su correo y solo repasa.
      parte('q0', '<h1 tabindex="-1">' + esc(t('equipo.jugado')) + '</h1>' + op('si', 'equipo.jugadoSi', 'equipo.jugadoSiAyuda') + op('no', 'equipo.jugadoNo', 'equipo.jugadoNoAyuda') +
        '<button type="button" class="ins-op" data-soy-jugadora><b>' + esc(t('equipo.yaEsta')) + '</b><span>' + esc(t('equipo.yaEstaAyuda')) + '</span></button>' + // T1259
        '<div hidden>' + ficha('radio', 'jugado', 'si', '') + ficha('radio', 'jugado', 'no', '') + '</div>') +
      parte('codigo', '<h1 tabindex="-1">' + esc(t('codigo.titulo')) + '</h1><p>' + esc(t('codigo.para')) + '</p><div id="ins-codigo"></div>') +
      parte('1', cab(1, 'equipo.paso1') +
        '<div id="ins-anterior" hidden>' + grupo('ID_EQUIPO', t('equipo.anterior'), '<input type="search" id="buscar-anterior" placeholder="' + esc(t('equipo.buscarAnterior')) + '" autocomplete="off">' +
          '<div class="ins-equipos ins-opciones lista" id="lista-anterior"></div>', t('equipo.anteriorAyuda')) + '</div>' +
        campo('NOMBRE_EQUIPO', t('equipo.nombre'), texto('NOMBRE_EQUIPO', 'text', ' maxlength="40" autocomplete="off" autocapitalize="characters"') + '<p class="ins-nota-mal" id="nota-NOMBRE_EQUIPO" hidden></p>', t('equipo.nombreAyuda')) +
        '<div id="ins-dep"></div><div id="ins-nivel-liga">' + campoNivel(t('equipo.nivel'), '') + '</div>' +
        grupo('BUSCA_JUGADORAS', t('equipo.busca'), '<div class="ins-opciones ins-dos-igual">' + ficha('radio', 'BUSCA_JUGADORAS', 'no', esc(t('general.no')), !buscaSi) + ficha('radio', 'BUSCA_JUGADORAS', 'si', esc(t('general.si')), buscaSi) + '</div>' +
          '<div id="ins-cuantas-busca" hidden>' + campo('CUANTAS_BUSCA', t('equipo.buscaCuantas'), texto('CUANTAS_BUSCA', 'number', ' min="1" max="15" inputmode="numeric" class="ins-corto"'), t('equipo.buscaAyuda')) + '</div>') +
        campo('NUM_JUGADORAS', t('equipo.cuantas'), texto('NUM_JUGADORAS', 'number', ' min="1" max="40" inputmode="numeric" class="ins-corto"'), t('equipo.cuantasAyuda'), true)) +
      parte('2', cab(2, 'equipo.paso2') + '<p>' + esc(t('equipo.paso2Para')) + '</p>' +
        campo('CAPITANA', t('equipo.capitana'), texto('CAPITANA', 'text', ' autocomplete="name"')) +
        campo('EMAIL', t('equipo.email'), texto('EMAIL', 'email', ' autocomplete="email" inputmode="email" autocapitalize="none"') + '<p class="ins-nota-mal" id="nota-EMAIL" hidden></p>', t('equipo.emailAyuda')) +
        campoTelefono('TELEFONO', t('equipo.telefono')) +
        // T0943 · Capitana menor (textos legales de T0411): el equipo nombra una persona de contacto mayor de edad.
        grupo('CAPITANA_MAYOR', t('equipo.mayor'), '<div class="ins-opciones ins-dos-igual">' + ficha('radio', 'CAPITANA_MAYOR', 'si', esc(t('equipo.mayorSi'))) + ficha('radio', 'CAPITANA_MAYOR', 'no', esc(t('equipo.mayorNo'))) + '</div>') +
        '<div id="ins-contacto" hidden><div class="ins-aviso">' + esc(legal('capitana_menor', t('equipo.menorAviso'))) + '</div>' +
          campo('CONTACTO_NOMBRE', t('equipo.contactoNombre'), texto('CONTACTO_NOMBRE', 'text', ' autocomplete="off"')) +
          campoTelefono('CONTACTO_TELEFONO', t('equipo.contactoTelefono')) +
          campo('CONTACTO_EMAIL', t('equipo.contactoEmail'), texto('CONTACTO_EMAIL', 'email', ' autocomplete="off" inputmode="email" autocapitalize="none"'), t('equipo.contactoEmailAyuda')) +
        '</div><p class="ins-ayuda" id="ins-idi-p"><span id="ins-idi-v"></span> <button type="button" class="ins-enl" data-idioma-eq>' + esc(t('general.cambiar')) + '</button></p><div id="ins-idi" hidden>' + campoIdioma() + '</div>') +
      parte('3', cab(3, 'equipo.paso3') + '<div id="ins-repaso"></div>' + filaFactura(null) +
        filaRep(t('equipo.comentario'), '<span id="ins-com-v">' + esc(t('equipo.ninguno')) + '</span>', '', 'ins-comentario', t('general.anadir'),
          '<div id="ins-comentario" hidden>' + campo('COMENTARIOS', t('equipo.comentarios'), '<textarea id="COMENTARIOS" name="COMENTARIOS" maxlength="1000"></textarea>') + '</div>') +
        '<div id="ins-precio"></div>' +
        // T0816 · La casilla de la capitana (T0411) y el aviso básico, justo encima del botón.
        '<div class="ins-acepta" data-campo="ACEPTA_CAPITANA"><label class="ins-si"><input type="checkbox" name="ACEPTA_CAPITANA" value="si"> <span>' +
          esc(legal('capitana_factura', t('equipo.capitanaConfirma'))) + '</span></label></div>' + infoBasica()) +
      '<div class="ins-trampa" aria-hidden="true"><label>Web <input name="web" tabindex="-1" autocomplete="off"></label></div>' +
      '<div id="ins-error"></div>' + pie('data-atras', t('general.seguir')) + '</form></div>';
    // Un borrador para el equipo, sea cual sea la liga: al cambiarla en la portada no se pierde nada. Lo de la dirección, manda.
    var f = document.getElementById('ins-form'), b = borrador(f, 'equipo', (p.c ? ['ID_COMPETICION'] : []).concat(p.d ? ['DISPONIBILIDAD'] : [], buscaSi ? ['BUSCA_JUGADORAS'] : []));
    if (!vuelve && !COD.manual) document.getElementById('ins-aviso-borrador').innerHTML = avisoBorrador(b);
    function elegida() { return comp(marcadas(f, 'ID_COMPETICION')[0] || ''); }
    function jugado() { return marcadas(f, 'jugado')[0] || ''; }
    /** Lo que depende de la competición: sus noches (o, en la Kopa, la selección, cómo os veis y los días, con los datos del equipo). */
    function dep() {
      var c = elegida(), d = document.getElementById('ins-dep'), n = document.getElementById('ins-noches-eq'), antes = disponibles(f);
      d.innerHTML = n.innerHTML = '';
      if (!c) return;
      if (!antes.length && p.d && c.id === p.c) antes = deLaPortada(c, p.d); // T1197 · las noches tocadas en la portada, ya marcadas
      if (esKopa(c)) { // T0855
        var completos = Object.keys(c.plazas || {}).some(function (k) { return c.plazas[k].estado === 'completo'; });
        d.innerHTML = campoSeleccion(marcadas(f, 'SELECCION')[0]) + '<div id="ins-nivel-kopa">' + campoNivelKopa(marcadas(f, 'NIVEL_KOPA')[0]) + '</div>' +
          ((c.opciones || []).length ? grupo('DISPONIBILIDAD', t('kopa.dias'), cuadroDias(c.opciones, antes, c.plazas) + (completos ? '<p class="ins-ayuda">' + esc(t('equipo.esperaAyuda')) + '</p>' : ''), t('kopa.diasAyuda')) +
            (c.horas ? '<p class="ins-aviso">' + esc(t('kopa.horas', { A: c.horas.desde, B: c.horas.hasta })) + '</p>' : '') : '');
        pintarSelecciones(f, c); // antes de poner el borrador, para que vuelva la elegida
      } else n.innerHTML = campoNoches(c, antes);
      b.poner();
    }
    function anteriores() {
      var q = norm(document.getElementById('buscar-anterior').value), sel = marcadas(f, 'ID_EQUIPO')[0], c = elegida();
      var lista = buscarAnteriores(datos.anteriores, q, sel);
      document.getElementById('lista-anterior').innerHTML = lista.map(function (e) {
        var ya = c && (e.en || []).indexOf(c.id) >= 0;
        var det = ya ? [t('equipo.yaInscrito')] : [e.temporada, opcionTxt(e.liga)].filter(Boolean);
        return ficha('radio', 'ID_EQUIPO', e.id, esc(e.nombre) + pequenas(det.length ? det : [t('equipo.sinTemporadas')]), e.id === sel && !ya, ya ? ' disabled' : '');
      }).join('') || (q.length < BUSCAR_MIN ? '' : '<p class="ins-ayuda">' + esc(t('equipo.noAnterior')) + '</p>');
    }
    function visibles() {
      document.getElementById('ins-anterior').hidden = jugado() !== 'si';
      document.getElementById('ins-cuantas-busca').hidden = marcadas(f, 'BUSCA_JUGADORAS')[0] !== 'si';
      document.getElementById('ins-contacto').hidden = marcadas(f, 'CAPITANA_MAYOR')[0] !== 'no'; // T0943
      // T0855 · En la Kopa, el nivel en corto y solo para las nuevas (las de la liga van con el de su liga).
      var k = esKopa(elegida()), nk = document.getElementById('ins-nivel-kopa');
      document.getElementById('ins-nivel-liga').hidden = k;
      if (nk) nk.hidden = !k || jugado() === 'si';
      document.getElementById('ins-idi-v').textContent = t('equipo.enIdioma.' + (marcadas(f, 'IDIOMA')[0] || LANG));
    }
    /** El email, al salir del campo (revisión, 33: no mientras se escribe); al escribir solo se quita el aviso si ya vale. */
    function revisarEmail(alSalir) {
      var e = valor(f, 'EMAIL'), n = document.getElementById('nota-EMAIL'), malo = !!e && !EMAIL.test(e);
      if (!alSalir && malo) return false;
      f.querySelector('[data-campo="EMAIL"]').classList.toggle('mal', malo);
      n.textContent = malo ? t('equipo.errores.email') : ''; n.hidden = !malo;
      return !malo && !!e;
    }
    /** El nombre: 20 caracteres como mucho y que no lo tenga ya otro equipo de la competición (revisión, 12 y 15), con su texto. */
    function revisarNombre() {
      var nm = valor(f, 'NOMBRE_EQUIPO'), c = elegida(), n = document.getElementById('nota-NOMBRE_EQUIPO'), m = '';
      if (nm.length > 20) m = t('equipo.errores.largo', { N: nm.length });
      else if (nm && c && (c.equipos || []).some(function (e) { return norm(e.nombre) === norm(nm); })) m = t('equipo.errores.yaInscrito', { E: nm });
      f.querySelector('[data-campo="NOMBRE_EQUIPO"]').classList.toggle('mal', !!m);
      n.textContent = m; n.hidden = !m;
      return !m && !!nm;
    }
    /** Lo escrito, como lo espera la base. */
    function leer() {
      var v = { ID_COMPETICION: marcadas(f, 'ID_COMPETICION')[0] || '', ID_EQUIPO: jugado() === 'si' ? marcadas(f, 'ID_EQUIPO')[0] || '' : '',
        NOMBRE_EQUIPO: valor(f, 'NOMBRE_EQUIPO'), CAPITANA: valor(f, 'CAPITANA'), EMAIL: valor(f, 'EMAIL'), PREFIJO: valor(f, 'PREFIJO_TELEFONO'), TELEFONO: valor(f, 'TELEFONO'),
        IDIOMA: marcadas(f, 'IDIOMA')[0] || LANG, NUM_JUGADORAS: valor(f, 'NUM_JUGADORAS'), NIVEL: marcadas(f, 'NIVEL')[0] || '', DISPONIBILIDAD: disponibles(f),
        BUSCA_JUGADORAS: marcadas(f, 'BUSCA_JUGADORAS')[0] === 'si', CUANTAS_BUSCA: valor(f, 'CUANTAS_BUSCA'),
        COMENTARIOS: valor(f, 'COMENTARIOS'), ACEPTA_CAPITANA: !!marcadas(f, 'ACEPTA_CAPITANA').length, SIN_NOVEDADES: false, web: valor(f, 'web'),
        CAPITANA_MAYOR: marcadas(f, 'CAPITANA_MAYOR')[0] || '' };
      Object.assign(v, facturaDe(f));
      if (v.CAPITANA_MAYOR === 'no') { // T0943 · la persona de contacto mayor de edad
        v.CONTACTO_NOMBRE = valor(f, 'CONTACTO_NOMBRE'); v.PREFIJO_CONTACTO = valor(f, 'PREFIJO_CONTACTO_TELEFONO'); v.CONTACTO_TELEFONO = valor(f, 'CONTACTO_TELEFONO'); v.CONTACTO_EMAIL = valor(f, 'CONTACTO_EMAIL');
      }
      if (esKopa(elegida())) { // T0855 · el nivel, opcional y solo de las nuevas
        v.SELECCION = marcadas(f, 'SELECCION')[0] || '';
        v.NIVEL = jugado() === 'si' ? '' : marcadas(f, 'NIVEL_KOPA')[0] || '';
      }
      return v;
    }
    /** Los campos de un paso que faltan o están mal. */
    function malDe(k, v) {
      var mal = [], c = elegida(), kopa = esKopa(c), sinDias = !v.DISPONIBILIDAD.length;
      if (k === 'donde') { if (!c) mal.push('ID_COMPETICION'); else if (!kopa && sinDias) mal.push('DISPONIBILIDAD'); }
      if (k === 'q0' && !jugado()) mal.push('jugado');
      if (k === '1') {
        if (jugado() === 'si' && !v.ID_EQUIPO) mal.push('ID_EQUIPO');
        if (!revisarNombre()) mal.push('NOMBRE_EQUIPO');
        if (kopa && !v.SELECCION) mal.push('SELECCION');
        if (kopa && (c.opciones || []).length && sinDias) mal.push('DISPONIBILIDAD');
        if (!kopa && !v.NIVEL) mal.push('NIVEL');
      }
      if (k === '2') {
        if (v.CAPITANA.split(/\s+/).length < 2) mal.push('CAPITANA');
        if (!revisarEmail(true)) mal.push('EMAIL');
        if (!revisarTelefono(f, 'TELEFONO', true)) mal.push('TELEFONO');
        if (!v.CAPITANA_MAYOR) mal.push('CAPITANA_MAYOR');
        if (v.CAPITANA_MAYOR === 'no') {
          if (v.CONTACTO_NOMBRE.split(/\s+/).length < 2) mal.push('CONTACTO_NOMBRE');
          if (!revisarTelefono(f, 'CONTACTO_TELEFONO', true)) mal.push('CONTACTO_TELEFONO');
          if (!EMAIL.test(v.CONTACTO_EMAIL) || v.CONTACTO_EMAIL.toLowerCase() === v.EMAIL.toLowerCase()) mal.push('CONTACTO_EMAIL');
        }
      }
      if (k === '3') { mal = malFactura(f, v); if (!v.ACEPTA_CAPITANA) mal.push('ACEPTA_CAPITANA'); }
      return mal;
    }
    function notas() {
      var E = function (k) { return t('equipo.errores.' + k); };
      return { ID_COMPETICION: E('competicion'), DISPONIBILIDAD: E('dias'), jugado: E('jugado'), ID_EQUIPO: E('anterior'), NOMBRE_EQUIPO: E('nombre'), NIVEL: E('nivel'), SELECCION: t('kopa.errores.seleccion'),
        CAPITANA: E('capitana'), EMAIL: t('equipo.errores.email'), TELEFONO: E('telefono'), CAPITANA_MAYOR: E('mayor'), CONTACTO_NOMBRE: E('contactoNombre'), CONTACTO_TELEFONO: E('telefono'), CONTACTO_EMAIL: E('contactoEmail'),
        FACTURA_NIF: E('nif'), FACTURA_EMAIL: t('equipo.errores.email'), ACEPTA_CAPITANA: E('capitanaConfirma') };
    }
    function repaso() {
      var v = leer(), c = elegida(), kopa = esKopa(c), A = t('general.cambiar'), lleva = kopa || !nochesDe(c).length ? v.DISPONIBILIDAD.map(opcionTxt).join(', ') : nochesTxt(c, nochesDias(v.DISPONIBILIDAD)).txt;
      var nk = v.NIVEL && kopa ? (t('kopa.niveles').filter(function (x) { return x[0] === v.NIVEL; })[0] || [])[1] : '';
      var busca = !v.BUSCA_JUGADORAS ? '' : Number(v.CUANTAS_BUSCA) === 1 ? t('equipo.buscaisUna') : Number(v.CUANTAS_BUSCA) > 1 ? t('equipo.buscais', { N: v.CUANTAS_BUSCA }) : t('equipo.buscaisAlgunas');
      document.getElementById('ins-repaso').innerHTML =
        filaRep(t(kopa ? 'equipo.competicion' : 'equipo.ligaNoches'), esc(nombreLiga(c.nombre)), kopa ? '' : esc(lleva), '', A, '', 'data-cambiar') +
        filaRep(t('equipo.resumen.equipo'), esc(v.NOMBRE_EQUIPO), [v.SELECCION ? conBandera(v.SELECCION) : '', kopa ? lleva : t('codigo.nivelN', { N: v.NIVEL }), nk, busca].filter(Boolean).map(esc).join('<br>'), '', A, '', 'data-a-paso="1"') +
        filaRep(t('equipo.resumen.capitana'), esc(v.CAPITANA), esc(v.EMAIL) + '<br>' + esc(telTxt(telefono(v.PREFIJO, v.TELEFONO))), '', A, '', 'data-a-paso="2"');
      document.getElementById('ins-precio').innerHTML = '<div class="ins-rep"><div><small>' + esc(t(corta(c) || kopa ? 'equipo.precioCorto' : 'equipo.precioTemporada')) + '</small><b class="ins-rep-precio">' +
        esc(c.precio ? euros(c.precio.importe) + (c.precio.iva && c.precio.iva !== '0%' ? ' ' + t('general.iva') : '') : t('general.precioConfirmar')) + '</b><small>' + esc(t('equipo.noSePaga')) + '</small></div></div>';
      comentario(); verFactura(f);
    }
    function comentario() { document.getElementById('ins-com-v').textContent = valor(f, 'COMENTARIOS') || t('equipo.ninguno'); }
    /** Enseña un paso. nuevo: lo ha pedido ella (arriba, con el foco en su título y una entrada en el historial). */
    function mostrar(k, nuevo) {
      var c = elegida();
      paso = k;
      [].forEach.call(f.querySelectorAll('[data-paso]'), function (x) { x.hidden = x.getAttribute('data-paso') !== k; });
      f.classList.remove('entrando'); avisar('');
      document.getElementById('ins-llevas').innerHTML = k === 'donde' || k === '3' || !c ? '' : llevaHtml(c, esKopa(c) ? [] : nochesDias(disponibles(f)));
      document.getElementById('ins-sigue').hidden = k === 'q0';
      if (k === 'codigo') document.getElementById('ins-codigo').innerHTML = bloqueCodigo();
      if (k === '3') { repasado = true; repaso(); }
      visibles();
      var bt = f.querySelector('[data-atras]');
      if (bt) bt.hidden = k === 'donde';
      if (k === 'codigo') pieCodigo(); else document.getElementById('ins-enviar').textContent = t(k === '3' ? 'equipo.boton' : 'general.seguir');
      if (!nuevo) return;
      document.getElementById('ins-aviso-borrador').innerHTML = '';
      if (nuevo !== 'atras') history.pushState({ paso: k }, '', location.search);
      window.scrollTo(0, 0);
      var h = f.querySelector('[data-paso="' + k + '"] h1');
      if (h) h.focus({ preventScroll: true });
    }
    function anterior() { return paso === '3' ? '2' : paso === '2' ? '1' : 'q0'; }
    f.addEventListener('click', function (ev) {
      var de = function (x) { return ev.target.closest && ev.target.closest(x); }, j = de('[data-jugado]'), a = de('[data-a-paso]');
      if (j) {
        COD.manual = false;
        var r = f.querySelector('input[name="jugado"][value="' + j.getAttribute('data-jugado') + '"]');
        r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true }));
      } else if (de('[data-soy-jugadora]')) comoJugadora(elegida());
      else if (a) mostrar(a.getAttribute('data-a-paso'), true);
      else if (de('[data-atras]')) { if (history.state && history.state.paso) history.back(); else mostrar(anterior(), 'atras'); }
      else if (de('[data-idioma-eq]')) { document.getElementById('ins-idi').hidden = false; document.getElementById('ins-idi-p').hidden = true; var i = f.querySelector('[name="IDIOMA"]:checked'); if (i) i.focus(); }
      else abrirFila(f, ev);
    });
    f.addEventListener('change', function (ev) {
      var n = ev.target.name;
      if (n === 'ID_COMPETICION') { dep(); document.getElementById('ins-detalle').innerHTML = detalleCompeticion(elegida()); if (valor(f, 'NOMBRE_EQUIPO')) revisarNombre(); }
      if (n === 'jugado') {
        if (jugado() === 'si') anteriores();
        mostrar(jugado() === 'si' && !COD.manual ? 'codigo' : '1', true);
        return;
      }
      if (n === 'ID_EQUIPO') { // el nombre del equipo de otros años, si no se ha escrito otro (revisión, 28)
        var e = (datos.anteriores || []).filter(function (x) { return x.id === ev.target.value; })[0], nm = f.elements.NOMBRE_EQUIPO;
        if (e && (!nm.value || nm.getAttribute('data-auto') === nm.value)) { nm.value = e.nombre.slice(0, 20); nm.setAttribute('data-auto', nm.value); quitarMal(nm); revisarNombre(); }
      }
      // T0848 · Al salir del campo (protocolo 1.5, formularios), no solo al seguir.
      var x = valor(f, n), corto = x && x.split(/\s+/).length < 2;
      if (n === 'EMAIL') { quitarMal(ev.target); revisarEmail(true); }
      else if (n === 'NOMBRE_EQUIPO') revisarNombre();
      else if (n === 'CAPITANA') notaAlSalir(f, n, corto ? t('equipo.errores.capitana') : '');
      else if (n === 'CONTACTO_NOMBRE') notaAlSalir(f, n, corto ? t('equipo.errores.contactoNombre') : ''); // T0943
      else if (n === 'CONTACTO_EMAIL') notaAlSalir(f, n, !x ? '' : !EMAIL.test(x) ? t('equipo.errores.email') : x.toLowerCase() === valor(f, 'EMAIL').toLowerCase() ? t('equipo.errores.contactoEmail') : '');
      else if (n === 'TELEFONO' || n === 'CONTACTO_TELEFONO') revisarTelefono(f, n, true);
      else if (/^FACTURA_/.test(n)) { alSalirFactura(f, n); verFactura(f); }
      else quitarMal(ev.target);
      if (n === 'COMENTARIOS') comentario();
      visibles();
    });
    f.addEventListener('input', function (ev) {
      if (ev.target.id === 'buscar-anterior') { anteriores(); return; }
      if (ev.target.id === 'buscar-seleccion') { pintarSelecciones(f, elegida()); return; }
      var n = ev.target.name || '';
      quitarMal(ev.target);
      if (n === 'NOMBRE_EQUIPO') revisarNombre();
      if (/TELEFONO/.test(n)) revisarTelefono(f, /CONTACTO/.test(n) ? 'CONTACTO_TELEFONO' : 'TELEFONO');
      if (n === 'EMAIL') revisarEmail();
    });
    b.poner(); dep();
    if (COD.manual) { var rs = f.querySelector('input[name="jugado"][value="si"]'); if (rs) rs.checked = true; }
    if (jugado() === 'si') { anteriores(); b.poner(); }
    document.getElementById('ins-detalle').innerHTML = detalleCompeticion(elegida());
    var inicio = COD.manual ? '1' : vuelve === 'rep' ? 'codigo' : vuelve || (b.hay && jugado() === 'no' ? '1' : 'q0'), tras = inicio;
    if (malDe('donde', leer()).length) inicio = 'donde';
    mostrar(inicio);
    EQ.dias = function () { return disponibles(f); };
    EQ.guardar = function () {
      var c = elegida();
      if (paso !== 'donde' && paso !== 'q0') b.guardar();
      EQ.vuelve = paso === 'donde' ? '' : paso;
      if (c) elec = { g: c.id, dias: nochesDias(disponibles(f)), ya: '' };
    };
    var q = location.search;
    EQ.atras = function (estado) {
      if (location.search !== q || !document.body.contains(f)) return false;
      mostrar((estado && estado.paso) || inicio, 'atras');
      return true;
    };
    if (vuelve === 'rep' && paso === 'codigo' && queCodigo() === 'seguir') codigoAccion('seguir', document.getElementById('ins-enviar'));
    var deCero = document.getElementById('ins-de-cero');
    if (deCero) deCero.addEventListener('click', function () { b.borrar(); EQ.vuelve = ''; pintar(); });
    misDatos().then(function (d) { // T1217 · la capitana que ya ha entrado: su nombre, su correo y su teléfono
      if (!d || !document.body.contains(f)) return;
      var x = enCampos(d);
      ponerDatos(f, { CAPITANA: [d.NOMBRE, d.APELLIDO_1, d.APELLIDO_2].filter(Boolean).join(' '), EMAIL: x.EMAIL, PREFIJO_TELEFONO: x.PREFIJO_TELEFONO, TELEFONO: x.TELEFONO });
    });
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (paso === 'codigo') { codigoAccion(queCodigo(), document.getElementById('ins-enviar')); return; }
      // Se mira lo de este paso y lo de antes (la noche se ha podido cambiar en la portada): lo primero que falte es lo que se enseña.
      var ORDEN = ['donde', 'q0', '1', '2', '3'], v = leer();
      for (var i = 0; i <= ORDEN.indexOf(paso); i++) {
        var mal = malDe(ORDEN[i], v);
        if (!mal.length) continue;
        if (ORDEN[i] !== paso) mostrar(ORDEN[i], true);
        return marcarMal(f, mal, '', notas());
      }
      if (paso !== '3') { mostrar(repasado ? '3' : paso === 'donde' ? (tras === 'q0' && jugado() ? '1' : tras) : paso === 'q0' ? '1' : paso === '1' ? '2' : '3', true); return; }
      var kc = elegida();
      enviar(f, t('general.enviando'), llamar('inscripcionesEquipo', [v]).then(function (r) { b.borrar(); hechoEquipo(r, v); }, function (e) {
        if (e && e.hint === 'seleccion') mostrar('1', true);
        seleccionCogida(f, kc, e); throw e;
      }), b);
    });
  }

  function numerada(xs) { return '<ol class="ins-num">' + xs.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>'; }
  function hechoEquipo(r, v) {
    EQ = { vuelve: '', guardar: null, atras: null, dias: null };
    if (r.pendiente) return pendienteEquipo(r);
    var url = location.origin + location.pathname + '?f=jugadora&c=' + encodeURIComponent(v.ID_COMPETICION) + '&e=' + encodeURIComponent(r.id);
    // «Rellenar ahora la mía» con sus datos de capitana ya puestos (revisión, 29): se pasan por el dispositivo, una vez.
    var cap = String(v.CAPITANA || '').split(/\s+/);
    guardado('ins_rellenar', JSON.stringify({ NOMBRE: cap[0], APELLIDO_1: cap[1] || '', APELLIDO_2: cap.slice(2).join(' '), PREFIJO_TELEFONO: v.PREFIJO, TELEFONO: v.TELEFONO, EMAIL: v.EMAIL, EMAIL_2: v.EMAIL, IDIOMA: v.IDIOMA }));
    var espera = (r.espera || []).map(opcionTxt);
    raiz.innerHTML = '<div class="ins-hecho"><p class="ins-gracias">' + esc(t('equipo.gracias')) + '</p><h1>' + esc(t(r.soloEspera ? 'equipo.enEspera' : 'equipo.inscrito')) + '</h1><p class="ins-hecho-eq">' + esc(r.equipo) + '</p><p>' + esc(r.competicion) + (r.seleccion ? '. ' + esc(t('kopa.conSeleccion', { S: conBandera(r.seleccion) })) : '') + '</p></div>' +
      '<div class="ins-estrecho">' + (espera.length ? '<p class="ins-aviso-ambar">' + esc(t(r.soloEspera ? 'equipo.esperaTodo' : 'equipo.esperaAlgunos', { D: espera.join(', ') })) + '</p>' : '') +
      '<p>' + esc(t(r.soloEspera ? 'equipo.graciasEspera' : 'equipo.graciasTexto', { SENAL: r.senal ? ' (' + euros(r.senal) + ')' : '' })) + '</p><div class="ins-aviso"><p><b>' + esc(t('equipo.siguiente')) + '</b></p>' +
      compartir(url, t('equipo.mensaje', { EQUIPO: r.equipo, URL: url })) + boton(url, t('equipo.laMia')) + '</div><p class="ins-hecho"><b>' + esc(t('despedida')) + '</b></p></div>';
    window.scrollTo(0, 0);
  }
  /** T0946 · Sin entrar, falta un paso: el enlace de su correo. Hasta entonces no ocupa plaza ni selección. */
  function pendienteEquipo(r) {
    raiz.innerHTML = '<div class="ins-una"><p class="ins-gracias">' + esc(t('confirmarEquipo.casi')) + '</p><h1>' + esc(t('confirmarEquipo.titulo')) + '</h1>' +
      '<p>' + esc(t('confirmarEquipo.mandado', { EMAIL: r.email || '', EQUIPO: r.equipo || '', C: r.competicion || '' })) + '</p>' +
      '<p class="ins-aviso">' + esc(t('confirmarEquipo.hasta', { SEL: r.seleccion ? t('confirmarEquipo.sel') : '', H: r.horas || 48 })) + '</p>' +
      '<p class="ins-ayuda">' + esc(t('confirmarEquipo.noLlega')) + '</p><h2>' + esc(t('confirmarEquipo.despues')) + '</h2>' + numerada(t('confirmarEquipo.pasos')) + '</div>';
    window.scrollTo(0, 0);
  }
  /** T0946 · ?confirmar=<clave>, desde su correo: qué se confirma y el botón (no se confirma solo al abrirlo). */
  function pintarConfirmarEquipo(p) {
    raiz.innerHTML = esqueleto('ficha');
    llamar('inscripcionesPorConfirmar', [p.confirmar || '']).then(function (r) { pintarConfirmarEquipo2(p, r); })
      .catch(function (e) { raiz.innerHTML = '<p class="ins-error">' + esc(mensaje(e)) + '</p>'; });
  }
  function pintarConfirmarEquipo2(p, r) {
    if (r.estado === 'caducada') { raiz.innerHTML = '<h1>' + esc(t('confirmarEquipo.caducadaTitulo')) + '</h1><p>' + esc(t('confirmarEquipo.caducada')) + '</p>'; return; }
    var fila = function (k, v) { return v ? '<div><dt>' + esc(k) + '</dt><dd>' + esc(v) + '</dd></div>' : ''; };
    raiz.innerHTML = '<div class="ins-estrecho"><h1>' + esc(t('confirmarEquipo.abrirTitulo')) + '</h1>' +
      '<dl class="ins-detalle">' + fila(t('confirmarEquipo.equipo'), r.equipo) + fila(t('confirmarEquipo.competicion'), r.competicion) +
        fila(t('confirmarEquipo.seleccion'), r.seleccion ? conBandera(r.seleccion) : '') + fila(t('confirmarEquipo.capitana'), r.capitana) + '</dl>' +
      '<form id="ins-form" novalidate><div class="ins-trampa" aria-hidden="true"><label>Web <input name="web" tabindex="-1" autocomplete="off"></label></div>' +
      '<div id="ins-error"></div><button class="ins-boton" type="submit" id="ins-enviar">' + esc(t('confirmarEquipo.boton')) + '</button></form>' +
      '<p class="ins-ayuda">' + esc(t('confirmarEquipo.siNo')) + '</p></div>';
    var f = document.getElementById('ins-form');
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var v = { clave: p.confirmar, web: valor(f, 'web') };
      enviar(f, t('general.enviando'), llamar('inscripcionesConfirmar', [v]).then(function (x) { hechoEquipo(x, x.datos || {}); }, function (e) {
        // La selección se la ha quedado otra que confirmó antes: aquí no se puede cambiar, se vuelve a inscribir.
        if (e && e.hint === 'seleccion') e.message = t('confirmarEquipo.seleccionCogida', { S: (e.extra && e.extra.seleccion) || r.seleccion || '' });
        throw e;
      }));
    });
  }
  /** El enlace para pasar: copiarlo o enviarlo por WhatsApp. */
  function compartir(url, msg) {
    return '<div class="ins-enlace"><input readonly value="' + esc(url) + '" aria-label="URL" id="ins-url"><button type="button" id="ins-copiar">' + esc(t('general.copiar')) + '</button></div>' +
      '<a class="ins-boton secundario" href="' + esc('https://wa.me/?text=' + encodeURIComponent(msg)) + '" rel="noopener" target="_blank">' + esc(t('general.porWhatsapp')) + '</a>';
  }

  /* ----- T0836 · el equipo que ya juega: la capitana entra con un código a su correo ----- */
  /*
   * «¿Qué quieres hacer?» → «Volver a inscribir a mi equipo» → su correo y el código que le manda Supabase Auth (el mismo de la entrada del área, T0391) → sus
   * equipos (inscripciones_mis_equipos, con su sesión) → quién viene → inscripciones_reinscribir → «Dentro». La base dice qué
   * equipos son suyos y qué se puede; aquí solo se pinta (maquetas de T0813, P1 a P3, y de T0836). Sin ningún equipo con ese
   * correo, o si no le llega el código, la inscripción entera de siempre (con la lista de equipos de otros años).
   */
  var COD = { p: {}, correo: '', d: null, c: null, manual: false, dias: [], faltan: false };
  var sesionMem = null;
  var KS = 'ins_sesion_' + ENTORNO;
  function sesionLeer() { try { var x = sessionStorage.getItem(KS); if (x) return JSON.parse(x); } catch (e) {} return sesionMem || deLaApp(); }
  /**
   * T1217 · Quien ya ha entrado en la app de Konamigas (la misma web: direcciones.js) no vuelve a pedir un código aquí. Con «No soy
   * yo» o «Usar otro correo», esta pestaña deja de usarla, sin cerrarla en la app.
   */
  var KO = KS + '_otro', otroMem = false, renovando = null;
  function deLaApp() {
    try { if (otroMem || sessionStorage.getItem(KO)) return null; } catch (e) {}
    var D = window.DIRECCIONES, g = D && D.guardada ? D.guardada() : null;
    if (!g || !!g.local !== (ENTORNO === 'local')) return null;
    return g.local ? { correo: g.local, access_token: 'local', expires_at: 0, app: g } :
      { correo: g.correo || '', access_token: g.access_token || 'caducada', refresh_token: g.refresh_token, expires_at: g.access_token ? g.expires_at || 0 : 0, app: g };
  }
  function otraPersona() { sesionGuardar(null); otroMem = true; MIA = null; try { sessionStorage.setItem(KO, '1'); } catch (e) {} }
  /** La llave de la sesión de la app; si ha caducado, se renueva y se deja donde estaba, para la app. En local la da local.js. */
  function tokenApp(s, sin) {
    if (s.app.local) return fetch('/_local/supabase/sesion', { method: 'POST', body: JSON.stringify({ correo: s.app.local }) })
      .then(function (r) { return r.json(); }).then(function (r) { if (!r.token) throw sin(); return r.token; });
    if (renovando) return renovando;
    renovando = auth('token?grant_type=refresh_token', { refresh_token: s.refresh_token }).then(function (r) {
      renovando = null;
      if (r.ok && r.j.access_token) { var n = deAuth(r.j, s); window.DIRECCIONES.renovada(s.app, n); return n.access_token; }
      var otra = deLaApp(); // la acaba de renovar otra pestaña
      if (otra && otra.refresh_token !== s.refresh_token && otra.expires_at - 60 > ahora()) return otra.access_token;
      throw sin();
    }, function (e) { renovando = null; throw e; });
    return renovando;
  }
  function sesionGuardar(s) { sesionMem = s; try { if (s) sessionStorage.setItem(KS, JSON.stringify(s)); else sessionStorage.removeItem(KS); } catch (e) {} }
  function ahora() { return Math.floor(Date.now() / 1000); }
  function auth(ruta, cuerpo) {
    if (!SB.url) return Promise.reject(new Error(t('general.sinConexion')));
    return fetch(SB.url.replace(/\/$/, '') + '/auth/v1/' + ruta, { method: 'POST', headers: { apikey: SB.clave, 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo || {}) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j || {} }; }); },
        function () { throw new Error(t('general.sinConexion')); });
  }
  function demasiados(j) { return /rate_limit/.test(j.error_code || '') || j.code === 429 || /rate limit|too many/i.test(String(j.msg || j.message || '')); }
  function guardarSesion(j, antes) { sesionGuardar(deAuth(j, antes)); }
  function deAuth(j, antes) {
    return { access_token: j.access_token, refresh_token: j.refresh_token || (antes && antes.refresh_token) || '',
      expires_at: j.expires_at || ahora() + (Number(j.expires_in) || 3600), correo: String((j.user && j.user.email) || (antes && antes.correo) || '').toLowerCase() };
  }
  /** El token de la capitana que ha entrado, renovado si ha caducado; sin sesión, el aviso «sesion». */
  function tokenCodigo() {
    var s = sesionLeer(), sin = function () { var e = new Error(t('codigo.caducada')); e.hint = 'sesion'; return e; };
    if (!s || !s.access_token) return Promise.reject(sin());
    if (s.expires_at - 60 > ahora()) return Promise.resolve(s.access_token);
    if (s.app) return tokenApp(s, sin);
    if (!s.refresh_token) { sesionGuardar(null); return Promise.reject(sin()); }
    return auth('token?grant_type=refresh_token', { refresh_token: s.refresh_token }).then(function (r) {
      if (!r.ok || !r.j.access_token) { sesionGuardar(null); throw sin(); }
      guardarSesion(r.j, s);
      return r.j.access_token;
    });
  }
  /* ----- T1217 · quien ya ha entrado no vuelve a escribir sus datos ----- */
  var MIA = null; // { correo, datos } de quien ha entrado
  /** Su ficha (inscripciones_mis_datos), o null: sin sesión, sin ficha o si falla (entonces se rellena a mano, como siempre). */
  function misDatos() {
    var s = sesionLeer();
    if (!s) return Promise.resolve(null);
    if (MIA && MIA.correo === s.correo) return Promise.resolve(MIA.datos);
    return llamar('inscripcionesMisDatos', []).then(function (d) { MIA = { correo: s.correo, datos: d && d.NOMBRE ? d : null }; return MIA.datos; }, function () { return null; });
  }
  /** Su ficha con los nombres de los campos: el teléfono, con su prefijo aparte; la fecha, en sus tres desplegables. */
  function enCampos(d) {
    var tel = String(d.TELEFONO || ''), dig = tel.replace(/\D/g, ''), fe = String(d.FECHA_NACIMIENTO || '').split('-');
    var pre = /^\+/.test(tel) ? PREFIJOS.map(function (x) { return x[0]; }).filter(function (x) { return dig.indexOf(x) === 0; }).sort(function (a, b) { return b.length - a.length; })[0] : '';
    return { NOMBRE: d.NOMBRE, APELLIDO_1: d.APELLIDO_1, APELLIDO_2: d.APELLIDO_2, FECHA_NACIMIENTO_A: fe[0], FECHA_NACIMIENTO_M: fe[1], FECHA_NACIMIENTO_D: fe[2], NUM_DOCUMENTO: d.NUM_DOCUMENTO,
      PREFIJO_TELEFONO: pre, TELEFONO: pre ? dig.slice(pre.length) : tel, EMAIL: d.EMAIL, EMAIL_2: d.EMAIL, INSTAGRAM: d.INSTAGRAM };
  }
  /**
   * Pone en f lo que falte de x. Lo ya escrito no se toca y, si es de otra persona (otro nombre, teléfono, correo o documento),
   * no se pone nada: no se mezclan dos. Devuelve si ha puesto algo.
   */
  function ponerDatos(f, x) {
    var solo = function (v) { return norm(v).replace(/[^a-z0-9]/g, ''); }, puesto = false;
    if (['NOMBRE', 'APELLIDO_1', 'CAPITANA', 'TELEFONO', 'EMAIL', 'NUM_DOCUMENTO'].some(function (k) { return x[k] !== undefined && valor(f, k) && solo(valor(f, k)) !== solo(x[k]); })) return false;
    var conTel = !!valor(f, 'TELEFONO');
    Object.keys(x).forEach(function (k) {
      var c = f.elements[k];
      if (!c || !x[k] || (k === 'PREFIJO_TELEFONO' ? conTel : valor(f, k))) return;
      c.value = x[k]; puesto = true;
    });
    return puesto;
  }

  /** Pide el código. Si el correo no es de nadie (el hook no deja crear su usuario) dice lo mismo: no se sabe de quién es cada correo. */
  function pedirCodigo(correo) {
    if (!EMAIL.test(correo)) return Promise.reject(new Error(t('jugadora.errores.email')));
    return auth('otp', { email: correo, create_user: true }).then(function (r) {
      if (!r.ok && demasiados(r.j)) throw new Error(t('codigo.muchos'));
      return correo;
    });
  }
  function entrarCodigo(correo, k) {
    k = String(k || '').replace(/\s+/g, '');
    if (!/^\d{6,10}$/.test(k)) return Promise.reject(new Error(t('codigo.cifras')));
    return auth('verify', { type: 'email', email: correo, token: k }).then(function (r) {
      if (!r.ok || !r.j.access_token) throw new Error(demasiados(r.j) ? t('codigo.muchos') : t('codigo.mal'));
      guardarSesion(r.j);
    });
  }
  /** Local y DEV: el último correo del buzón de pruebas (los de @ejemplo.com no salen de verdad), o null si aquí no hay. */
  function buzon(correo) {
    var c = JSON.stringify({ correo: correo });
    var leer = function (r) { return r.ok ? r.json() : null; };
    if (ENTORNO === 'local') return fetch('/_local/supabase/buzon', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: c }).then(leer, function () { return null; });
    if (ENTORNO !== 'dev') return Promise.resolve(null);
    var L = {};
    try { L = JSON.parse(localStorage.getItem('dev_llaves') || 'null') || {}; } catch (e) { L = {}; }
    var s = L[String(SB.url || '').replace(/\/+$/, '')];
    if (!s || !s.access_token) return Promise.resolve(null);
    return fetch(SB.url.replace(/\/$/, '') + '/rest/v1/rpc/buzon_de_pruebas', { method: 'POST', headers: { apikey: SB.clave, Authorization: 'Bearer ' + s.access_token,
      'Content-Type': 'application/json', Accept: 'application/json' }, body: c }).then(leer, function () { return null; });
  }

  /** El correo y el código (en el formulario del equipo y en «Nos faltan jugadoras»); el botón es el de abajo, que dice pieCodigo. */
  function bloqueCodigo() {
    var s = sesionLeer();
    if (s && s.correo && s.access_token) {
      return '<div class="ins-cod"><p>' + esc(t('codigo.dentro', { C: s.correo })) + '</p>' +
        '<button type="button" class="ins-enl" data-codigo="salir">' + esc(t('codigo.otroCorreo')) + '</button><div id="ins-cod-error"></div></div>';
    }
    var dev = ENTORNO !== 'prod';
    return '<div class="ins-cod">' +
      campo('ins-cod-email', t('codigo.correo'), '<input id="ins-cod-email" type="email" autocomplete="email" inputmode="email" autocapitalize="none" value="' + esc(COD.correo) + '">') +
      '<div id="ins-cod-error"></div><div id="ins-cod-paso2"' + (COD.enviado ? '' : ' hidden') + '>' +
        campo('ins-cod-num', t('codigo.codigo'), '<input id="ins-cod-num" class="ins-cod-num" inputmode="numeric" autocomplete="one-time-code" maxlength="10" pattern="[0-9]*">', t('codigo.llega')) +
        '<button type="button" class="ins-enl" data-codigo="otro">' + esc(t('codigo.otro')) + '</button>' +
        (dev ? ' <button type="button" class="ins-enl" data-codigo="buzon">' + esc(t('codigo.buzon')) + '</button><div id="ins-cod-buzon"></div>' : '') +
        '<p class="ins-ayuda">' + esc(t('codigo.noLlega')) + '</p><p><button type="button" class="ins-enl" data-codigo="manual">' + esc(t('codigo.entera')) + '</button></p><p><button type="button" class="ins-enl" data-codigo="jugadora">' + esc(t('codigo.soyJugadora')) + '</button></p>' +
      '</div></div>';
  }
  /** Lo que toca ahora con el código: seguir (ya ha entrado), entrar (ya lo ha pedido) o pedirlo; y su botón abajo. */
  function queCodigo() { var s = sesionLeer(); return s && s.correo && s.access_token ? 'seguir' : COD.enviado ? 'entrar' : 'pedir'; }
  function pieCodigo() { var b = document.getElementById('ins-enviar'); if (b) b.textContent = t('codigo.' + queCodigo()); }
  /** El pie fijo de los pasos: «Atrás» y lo que toca, siempre en el mismo sitio. */
  function pie(atras, txt) {
    return '<div class="ins-sigue" id="ins-sigue"><div><button type="button" class="ins-boton secundario" ' + atras + '>' + esc(t('general.atras')) + '</button>' +
      (txt ? '<button class="ins-boton" type="submit" id="ins-enviar">' + esc(txt) + '</button>' : '') + '</div></div>';
  }
  function errorCodigo(m) { var e = document.getElementById('ins-cod-error'); if (e) e.innerHTML = m ? '<p class="ins-error" role="alert">' + esc(m) + '</p>' : ''; }
  function ocupado(b, si, texto) {
    if (!b) return;
    if (si) { b.setAttribute('data-antes', b.textContent); b.disabled = true; b.innerHTML = '<span class="ins-punto"></span> ' + esc(texto); }
    else { b.disabled = false; b.textContent = b.getAttribute('data-antes') || b.textContent; }
  }
  function compElegida() {
    var f = document.getElementById('ins-form'), id = f ? marcadas(f, 'ID_COMPETICION')[0] : '';
    return comp(id || COD.p.c || '') || ((datos.competiciones || []).length === 1 ? datos.competiciones[0] : null);
  }
  /** Con la sesión: sus equipos en la competición elegida y la pantalla que toca. */
  function misEquipos(c) {
    COD.c = c;
    COD.dias = EQ.dias ? EQ.dias() : []; // las noches ya elegidas: no se vuelven a preguntar
    return llamar('inscripcionesMisEquipos', [c.id, location.origin + location.pathname]).then(function (d) {
      COD.d = d;
      var es = d.equipos || [], libres = es.filter(function (e) { return !e.ya; });
      if (!es.length) return pantallaSinEquipos();
      if (es.length === 1) return es[0].ya ? pantallaYa(es[0]) : pantallaApuntar(es[0]);
      pantallaElegir();
    });
  }
  function codigoAccion(que, b) {
    var c = compElegida(), email = document.getElementById('ins-cod-email'), num = document.getElementById('ins-cod-num');
    if (que === 'volver') { EQ.vuelve = 'q0'; pintarEquipo(COD.p); window.scrollTo(0, 0); return; }
    if (que === 'manual') { if (COD.faltan) { ir('f=equipo&busca=si'); return; } COD.manual = true; pintarEquipo(COD.p); window.scrollTo(0, 0); return; }
    if (que === 'salir' || que === 'otroCorreo') { otraPersona(); COD.enviado = false; COD.correo = ''; COD.manual = false; aCodigo(''); return; }
    if (que === 'jugadora') { comoJugadora(c || COD.c); return; }
    if (que === 'lista') { pantallaElegir(); return; }
    if (que === 'equipo') {
      var e = (COD.d.equipos || []).filter(function (x) { return x.id === b.getAttribute('data-id'); })[0];
      if (e) (e.ya ? pantallaYa : pantallaApuntar)(e);
      return;
    }
    if (!c && !COD.faltan) { errorCodigo(t('codigo.eligeComp')); return; }
    if (que === 'pedir' || que === 'otro') {
      COD.correo = String((email && email.value) || COD.correo || '').trim().toLowerCase();
      errorCodigo(''); ocupado(b, true, t('codigo.enviando'));
      pedirCodigo(COD.correo).then(function () {
        COD.enviado = true; ocupado(b, false);
        pieCodigo();
        var p2 = document.getElementById('ins-cod-paso2');
        if (p2) p2.hidden = false;
        errorCodigo('');
        var aviso = document.getElementById('ins-cod-error');
        if (aviso) aviso.innerHTML = '<p class="ins-aviso">' + esc(t('codigo.enviado', { C: COD.correo })) + '</p>';
        if (num && num.focus) num.focus();
      }, function (x) { ocupado(b, false); errorCodigo(mensaje(x)); });
      return;
    }
    if (que === 'buzon') {
      var caja = document.getElementById('ins-cod-buzon');
      buzon(COD.correo).then(function (ms) {
        if (!caja) return;
        caja.innerHTML = !ms ? '<p class="ins-ayuda">' + esc(t('codigo.sinBuzon')) + '</p>' : !ms.length ? '<p class="ins-ayuda">' + esc(t('codigo.buzonVacio')) + '</p>' :
          '<p class="ins-ayuda"><b>' + esc(ms[0].asunto) + '</b><br>' + esc(ms[0].texto).replace(/\n/g, '<br>') + '</p>';
      });
      return;
    }
    if (que === 'entrar' || que === 'seguir') {
      errorCodigo(''); ocupado(b, true, t('codigo.entrando'));
      (que === 'entrar' ? entrarCodigo(COD.correo, num && num.value) : Promise.resolve()).then(function () { return COD.faltan ? misEquiposFaltan() : misEquipos(c); })
        .catch(function (x) {
          ocupado(b, false);
          if (x && x.hint === 'sesion' && que === 'seguir') { COD.enviado = false; aCodigo(t('codigo.caducada')); return; }
          errorCodigo(mensaje(x));
        });
    }
  }
  raiz.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-codigo]');
    if (!b) return;
    if (ev.preventDefault) ev.preventDefault();
    codigoAccion(b.getAttribute('data-codigo'), b);
  });
  /** Vuelve a pedir el correo, en la pantalla de donde venía. */
  function aCodigo(m) {
    if (COD.faltan) pantallaCodigoFaltan(); else { EQ.vuelve = 'codigo'; pintarEquipo(COD.p); }
    errorCodigo(m);
  }
  function atras() { return '<button type="button" class="ins-volver" data-codigo="volver"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>' + esc(t('codigo.atras')) + '</button>'; }
  /** «Jugáis en la liga los miércoles, nivel 2»: lo de la última vez, en palabras. */
  function jugais(e, sinNivel) {
    var dia1 = (e.liga || '').split(' · ')[0];
    var d1 = dia1 ? dia(dia1) : '', donde = d1 ? t('codigo.jugaisDia', { D: LANG === 'en' ? d1 : d1.toLowerCase() }) : t('codigo.jugaisEn', { C: e.competicion || '' });
    return donde + (e.nivel && !sinNivel ? ', ' + t('codigo.nivel', { N: e.nivel }) : '');
  }
  function bandaEquipo(e) {
    // T1217 · El texto, según lo claro que sea su color (como en pintarColor2); sin color todavía, el azul de la marca y en blanco.
    var h = (/^#?([0-9a-f]{6})$/i.exec(e.color || '') || [])[1], n = h ? parseInt(h, 16) : 0;
    var claro = !!h && ((n >> 16) * 299 + (n >> 8 & 255) * 587 + (n & 255) * 114) / 1000 > 150;
    return '<div class="ins-cod-eq' + (claro ? ' claro' : '') + '"' + (h ? ' style="--eq:#' + h + '"' : '') + '><h1>' + esc(e.nombre) + '</h1><p>' + esc(jugais(e, true)) + '</p></div>';
  }

  /** T1259 · Su formulario, con la liga que traía y «Tengo equipo» ya marcado. */
  function comoJugadora(c) { ir('f=jugadora&tengo=1' + (c ? '&c=' + encodeURIComponent(c.id) : '')); }

  function pantallaSinEquipos() {
    var op = function (que, a, b) { return '<button type="button" class="ins-op" data-codigo="' + que + '"><b>' + esc(t('codigo.' + a)) + '</b><span>' + esc(t('codigo.' + b)) + '</span></button>'; };
    raiz.innerHTML = atras() + '<div class="ins-estrecho"><h1>' + esc(t('codigo.sinTitulo')) + '</h1><p>' + esc(t('codigo.sinTexto', { C: (sesionLeer() || {}).correo || COD.correo })) + '</p>' +
      op('jugadora', 'soyJugadora', 'soyJugadoraAyuda') + op('otroCorreo', 'probarOtro', 'sinOtra') + op('manual', 'entera', 'enteraAyuda') + '</div>';
    window.scrollTo(0, 0);
  }
  function pantallaElegir() {
    var d = COD.d;
    raiz.innerHTML = atras() + '<div class="ins-estrecho"><h1>' + esc(t('codigo.elegir', { N: d.nombre || '' })) + '</h1><div class="ins-cod-equipos">' + (d.equipos || []).map(function (e) {
      return '<button type="button" class="ins-cod-tarjeta' + (e.ya ? ' ya' : '') + '" data-codigo="equipo" data-id="' + esc(e.id) + '"' + (e.color ? ' style="--eq:' + esc(e.color) + '"' : '') + '>' +
        '<b>' + esc(e.nombre) + '</b>' + pequenas(e.ya ? [t('codigo.yaEn', { C: COD.c.nombre })] : [jugais(e), t('codigo.jugadoras', { N: (e.jugadoras || []).length })]) + '</button>';
    }).join('') + '</div></div>';
    window.scrollTo(0, 0);
  }
  function pantallaYa(e) {
    var otros = (COD.d.equipos || []).filter(function (x) { return !x.ya; }).length;
    raiz.innerHTML = atras() + '<div class="ins-estrecho"><h1>' + esc(t('codigo.yaTitulo', { E: e.nombre, C: COD.c.nombre })) + '</h1>' +
      '<p>' + esc(t('codigo.yaTexto', { F: fechaLarga(e.ya.fecha) })) + '</p>' +
      '<dl class="ins-detalle"><div><dt>' + esc(t('codigo.dentroN')) + '</dt><dd><b>' + esc(String(e.ya.jugadoras)) + '</b></dd></div></dl>' +
      '<div class="ins-aviso"><p><b>' + esc(t('codigo.nuevas')) + '</b></p>' + compartir(e.ya.enlace, t('equipo.mensaje', { EQUIPO: e.nombre, URL: e.ya.enlace })) + '</div>' +
      (otros ? '<button type="button" class="ins-boton secundario" data-codigo="lista">' + esc(t('codigo.otroEquipo')) + '</button>' : '') +
      (TT.WHATSAPP ? '<p class="ins-ayuda">' + esc(t('codigo.cambiado')) + ' <a href="' + esc(wa(TT.WHATSAPP, '')) + '" target="_blank" rel="noopener">' + esc(t('general.contacto')) + '</a></p>' : '') + '</div>';
    window.scrollTo(0, 0);
  }

  /** P2: quién viene. La capitana va siempre; la que ya va con otro equipo (la Kopa) y la menor sin tutor, sin casilla. */
  function pantallaApuntar(e) {
    var c = COD.c, js = e.jugadoras || [], minimo = Number(COD.d.minimo) || 0, kopa = esKopa(c), corta_ = !kopa && corta(c);
    var yo = js.filter(function (j) { return j.capitana; })[0];
    var faltanDias = !kopa && !corta_ && !COD.dias.length, niv = /^[1-5]$/.test(e.nivel || '') ? e.nivel : ''; // las noches vienen elegidas
    var dias = (e.dias || []).filter(function (x) { return (c.opciones || []).indexOf(x) >= 0; });
    var fila = function (j) {
      var nota = j.capitana ? t('codigo.capitana') : j.otro ? t('codigo.conOtro', { C: c.nombre, E: j.otro }) : j.sinTutor ? t('codigo.sinTutor') : j.menor ? t('codigo.menor') : '';
      var puede = !j.otro && !j.sinTutor;
      return '<label class="ins-cod-jug' + (puede ? '' : ' off') + '"><span class="d">' + esc(j.dorsal) + '</span><span class="n"><b>' + esc(j.nombre) + '</b>' + (nota ? '<small data-nota="' + esc(j.id) + '">' + esc(nota) + '</small>' : '') + '</span>' +
        (puede ? '<input type="checkbox" name="JUG" value="' + esc(j.id) + '" checked' + (j.capitana ? ' disabled' : '') + '><span class="ck" aria-hidden="true"></span>' : '<span class="ck no" aria-hidden="true"></span>') + '</label>';
    };
    var f0 = e.factura;
    raiz.innerHTML = '<div class="ins-una">' + llevaHtml(c, kopa || corta_ ? [] : nochesDias(COD.dias)) + bandaEquipo(e) + '<form id="ins-form" novalidate>' +
      // T0855 · En la Kopa, su selección y los días que podéis (si ya los tiene); el nivel, el de vuestra liga.
      (kopa ? campoSeleccion('') + ((c.opciones || []).length ? grupo('DISPONIBILIDAD', t('kopa.dias'), cuadroDias(c.opciones, dias, c.plazas), t('kopa.diasAyuda')) : '') :
        corta_ ? '' : (faltanDias ? campoNoches(c, dias) : '') +
        filaRep(t('equipo.resumen.nivel'), '<span id="ins-niv-v">' + esc(niv ? t('codigo.nivelN', { N: niv }) : t('codigo.sinNivel')) + '</span>', '', niv ? 'ins-niv-c' : '', t('general.cambiar'),
          '<div id="ins-niv-c"' + (niv ? ' hidden' : '') + '>' + campoNivel(t('codigo.nivelAhora'), niv) + '</div>')) +
      filaFactura(f0) +
      '<h2>' + esc(c.tipo === 'Liga' ? t('codigo.quienSigue') : t('codigo.quienViene', { C: c.nombre })) + '</h2><div class="ins-cod-lista">' + js.map(fila).join('') + '</div>' +
      '<p class="ins-ayuda" id="ins-cod-cuenta"></p><div id="ins-cod-min"></div><p class="ins-ayuda">' + esc(t('codigo.nuevaLuego')) + '</p>' +
      (yo && yo.otro ? '<p class="ins-error" role="alert">' + esc(t('codigo.capitanaOtro', { C: c.nombre, E: yo.otro })) + '</p>'
        : c.senal ? '<p class="ins-ayuda">' + esc(t('codigo.senalPlaza', { S: euros(c.senal) })) + '</p>' : '') +
      '<div id="ins-error"></div>' + pie('data-codigo="volver"', yo && yo.otro ? '' : t('codigo.apuntar', { E: e.nombre })) + '</form></div>';
    EQ.atras = null;
    EQ.guardar = function () { EQ.vuelve = 'rep'; elec = { g: c.id, dias: nochesDias(COD.dias), ya: '' }; };
    var f = document.getElementById('ins-form');
    if (kopa) {
      pintarSelecciones(f, c);
      f.addEventListener('input', function (ev) { if (ev.target.id === 'buscar-seleccion') pintarSelecciones(f, c); });
    }
    function contar() {
      var n = marcadas(f, 'JUG').filter(function (id) { return !yo || id !== yo.id; }).length + (yo ? 1 : 0), total = js.length;
      document.getElementById('ins-cod-cuenta').textContent = t('codigo.vienen', { N: n, T: total });
      document.getElementById('ins-cod-min').innerHTML = minimo && n < minimo ? '<div class="ins-aviso-ambar"><b>' + esc(t('codigo.pocas', { N: n })) + '</b><br>' + esc(t('codigo.pocasTexto', { M: minimo })) + '</div>' : '';
    }
    f.addEventListener('change', function (ev) {
      if (ev.target.name === 'NIVEL') document.getElementById('ins-niv-v').textContent = t('codigo.nivelN', { N: ev.target.value });
      if (/^FACTURA_/.test(ev.target.name)) { alSalirFactura(f, ev.target.name); verFactura(f); }
      else quitarMal(ev.target);
      avisar(''); contar();
    });
    f.addEventListener('click', function (ev) { abrirFila(f, ev); });
    var facAntes = facturaDe(f), facTocada = function () { var x = facturaDe(f); return Object.keys(x).some(function (k) { return x[k] !== facAntes[k]; }); };
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var v = { ID_COMPETICION: c.id, ID_EQUIPO: e.id, JUGADORAS: marcadas(f, 'JUG').filter(function (id) { return !yo || id !== yo.id; }), IDIOMA: LANG };
      var mal = [];
      if (kopa) {
        v.SELECCION = marcadas(f, 'SELECCION')[0] || ''; v.DISPONIBILIDAD = marcadas(f, 'DISPONIBILIDAD');
        if (!v.SELECCION) mal.push('SELECCION');
        if ((c.opciones || []).length && !v.DISPONIBILIDAD.length) mal.push('DISPONIBILIDAD');
      } else if (!corta_) {
        v.DISPONIBILIDAD = faltanDias ? disponibles(f) : COD.dias; v.NIVEL = marcadas(f, 'NIVEL')[0] || '';
        if (!v.DISPONIBILIDAD.length) mal.push('DISPONIBILIDAD');
        if (!v.NIVEL) mal.push('NIVEL');
      }
      // Sin tocarla, la base deja la factura como está.
      if (facTocada() || !document.getElementById('ins-factura').hidden) { Object.assign(v, facturaDe(f)); mal = mal.concat(malFactura(f, v)); }
      if (mal.length) return marcarMal(f, mal, '', { DISPONIBILIDAD: t('equipo.errores.dias'), NIVEL: t('equipo.errores.nivel'), FACTURA_NIF: t('equipo.errores.nif'), SELECCION: t('kopa.errores.seleccion') });
      enviar(f, t('codigo.apuntando'), llamar('inscripcionesReinscribir', [v]).then(function (r) { EQ = { vuelve: '', guardar: null, atras: null, dias: null }; pantallaHecho(r, e); }, function (x) { seleccionCogida(f, c, x); throw x; }));
    });
    contar(); verFactura(f);
    window.scrollTo(0, 0);
  }

  /** P3: «Dentro». Lo que pasa ahora, el correo, quién falta (la menor, por su tutor) y el enlace para las nuevas. */
  function pantallaHecho(r, e) {
    var url = location.origin + location.pathname + '?f=jugadora&c=' + encodeURIComponent(COD.c.id) + '&e=' + encodeURIComponent(r.id);
    var espera = (r.espera || []).map(opcionTxt), pend = r.pendientes || [];
    raiz.innerHTML = '<div class="ins-estrecho ins-cod-fin"><p class="ins-cod-pintada">' + esc(t('codigo.hecho')) + '</p><h1>' + esc(t('codigo.hechoEn', { E: r.equipo, C: r.competicion })) + '</h1>' +
      (r.seleccion ? '<p class="ins-cod-sel">' + esc(t('kopa.conSeleccion', { S: conBandera(r.seleccion) })) + '</p>' : '') +
      (espera.length ? '<p class="ins-aviso-ambar">' + esc(t(r.soloEspera ? 'equipo.esperaTodo' : 'equipo.esperaAlgunos', { D: espera.join(', ') })) + '</p>' : '') +
      '<p>' + esc(r.senal && !r.soloEspera ? t('codigo.hechoSenal', { S: euros(r.senal) }) : t('codigo.hechoSin')) + (r.email ? ' ' + esc(t('codigo.hechoCorreo', { C: r.email })) : '') + '</p>' +
      '<div class="ins-cod-fin-pie"><p><b>' + esc(t(r.jugadoras === 1 ? 'codigo.dentroUna' : 'codigo.dentroVarias', { N: r.jugadoras })) + '</b></p>' +
      (pend.length ? '<p>' + esc(t('codigo.pendientes', { L: listaTxt(pend) })) + '</p>' : '') +
      (r.minimo && r.jugadoras + pend.length < r.minimo ? '<p>' + esc(t('codigo.pocasTexto', { M: r.minimo })) + '</p>' : '') +
      '<p>' + esc(t('codigo.nuevas')) + '</p>' + compartir(url, t('equipo.mensaje', { EQUIPO: r.equipo, URL: url })) + '</div>' +
      '<p class="ins-hecho"><b>' + esc(t('despedida')) + '</b></p></div>';
    window.scrollTo(0, 0);
  }

  /* ----- cada jugadora ----- */

  /** T1259 · Con equipo se juega la noche del equipo: se dice, para que nadie crea que ha elegido días. En un torneo de un día, nada. */
  function nocheEquipo(c, e) {
    if (!c || !e || esKopa(c) || corta(c)) return '';
    var d = String(e.liga || '').split(' · ')[0];
    return d && t('dias.' + d) !== 'dias.' + d ? t('jugadora.nocheEquipo', { D: diasDe(d) }) : t('jugadora.nochePorConfirmar');
  }

  function pintarJugadora(p) {
    var A = TT.es.acepta, oblig = Object.keys(A).filter(function (k) { return A[k].obligatoria; });
    var cp = comp(p.c);
    var enlace = p.e && cp && (cp.equipos || []).filter(function (e) { return e.id === p.e; })[0];
    // Los equipos del banco que le interesan (?i=IE1,IE2: Javi, varios de una vez); se pueden quitar aquí.
    var interes = String(p.i || '').split(',').map(function (id) { return cp && (cp.equipos || []).filter(function (e) { return e.id === id; })[0]; }).filter(Boolean);
    raiz.innerHTML = conResumen(t('jugadora.titulo'), '<p>' + esc(t('jugadora.para')) + ' <b>' + esc(t('jugadora.paga')) + '</b><br><span class="ins-ayuda">' + esc(t('jugadora.repetir')) + '</span></p><div id="ins-aviso-borrador"></div><div id="ins-aviso-mia"></div>',
      '<form id="ins-form" novalidate>' +
      (enlace ? '<div class="ins-enlace-eq" id="ins-enlace-eq"><p>' + esc(t('jugadora.teInscribes')) + '</p><b>' + esc(enlace.nombre) + '</b>' + pequenas([cp.nombre, opcionTxt(enlace.liga), enlace.liga ? '' : nocheEquipo(cp, enlace)]) +
        '<button type="button" class="ins-enl" id="ins-cambiar">' + esc(t('jugadora.enlaceOtro')) + ' ' + esc(t('general.cambiar')) + '</button></div>' : '') +
      (interes.length ? '<div class="ins-interes" id="ins-interes"></div>' : '') +
      '<div id="ins-elegir"' + (enlace ? ' hidden' : '') + '>' + elegirCompeticion(p.c || '', t('jugadora.competicionAyuda'), true) + '<div id="ins-equipo"></div></div>' +
      '<h2>' + esc(t('jugadora.datos')) + '</h2>' +
      campo('NOMBRE', t('jugadora.nombre'), texto('NOMBRE', 'text', ' autocomplete="given-name"'), t('jugadora.nombreAyuda')) +
      '<div class="ins-fila">' + campo('APELLIDO_1', t('jugadora.apellido1'), texto('APELLIDO_1', 'text', ' autocomplete="family-name"')) +
        campo('APELLIDO_2', t('jugadora.apellido2'), texto('APELLIDO_2', 'text'), '', true) + '</div>' +
      '<div class="ins-fila">' + campoFecha('FECHA_NACIMIENTO', t('jugadora.nacimiento')) +
        '<div class="solo-equipo">' + campo('NUM_DOCUMENTO', t('jugadora.documento'), texto('NUM_DOCUMENTO', 'text', ' autocapitalize="characters" autocomplete="off"') + '<p class="ins-nota-mal" id="nota-NUM_DOCUMENTO" hidden></p>') + '</div></div>' +
      // T0816 · De 15 a 17 años: los datos del padre, la madre o el tutor, que autoriza desde su correo (maqueta aprobada).
      '<fieldset class="ins-campo ins-tutor" id="ins-tutor" data-campo="TUTOR" hidden><legend>' + esc(t('tutor.titulo')) + '</legend>' +
        '<div class="ins-aviso">' + esc(legal('menor_aviso', t('tutor.aviso'))) +
          ' <a href="?f=proteccion" target="_blank" rel="noopener">' + esc(t('general.proteccionLeer')) + ' ›</a></div>' + // T0950
        campo('TUTOR_NOMBRE', t('tutor.nombre'), texto('TUTOR_NOMBRE', 'text', ' autocomplete="off"') + '<p class="ins-nota-mal" id="nota-TUTOR_NOMBRE" hidden></p>') +
        campo('TUTOR_DOCUMENTO', t('tutor.documento'), texto('TUTOR_DOCUMENTO', 'text', ' autocapitalize="characters" autocomplete="off"') + '<p class="ins-nota-mal" id="nota-TUTOR_DOCUMENTO" hidden></p>') +
        campo('TUTOR_EMAIL', t('tutor.email'), texto('TUTOR_EMAIL', 'email', ' autocomplete="off" inputmode="email" autocapitalize="none"') + '<p class="ins-nota-mal" id="nota-TUTOR_EMAIL" hidden></p>', t('tutor.emailAyuda')) +
      '</fieldset>' +
      campoTelefono('TELEFONO', t('jugadora.telefono')) +
      '<div class="ins-fila">' + campo('EMAIL', t('jugadora.email'), texto('EMAIL', 'email', ' autocomplete="email" inputmode="email" autocapitalize="none"') + '<p class="ins-nota-mal" id="nota-EMAIL" hidden></p>', t('jugadora.emailAyuda')) +
        campo('EMAIL_2', t('jugadora.email2'), texto('EMAIL_2', 'email', ' autocomplete="off" inputmode="email" autocapitalize="none"') + '<p class="ins-nota-mal" id="nota-EMAIL_2" hidden></p>', t('jugadora.email2Ayuda')) + '</div>' +
      campoIdioma() +
      campo('INSTAGRAM', t('jugadora.instagram'), texto('INSTAGRAM', 'text', ' autocomplete="off" autocapitalize="none" placeholder="@"'), t('jugadora.instagramAyuda'), true) +
      '<div class="solo-equipo"><h2>' + esc(t('jugadora.camiseta')) + '</h2><div id="ins-camiseta"><p class="ins-ayuda">' + esc(t('jugadora.eligeEquipo')) + '</p></div></div>' +
      '<div class="solo-busco" id="ins-busco"></div>' +
      '<h2>' + esc(t('jugadora.derechos')) + '</h2>' +
      '<p class="solo-equipo"><button type="button" class="ins-boton secundario ins-todo" id="ins-aceptar-todo">' + esc(t('jugadora.aceptarTodo')) + '</button></p>' +
      Object.keys(A).map(function (k) {
        var a = function (x) { return t('acepta.' + k + '.' + x); };
        var norma = k === 'ACEPTA_NORMAS' ? '<details><summary>' + esc(a('leer')) + '</summary><p><b>' + esc(t('normativa.titulo')) + '</b></p>' + normativa() +
          '<p>' + esc(t('normativa.firma')) + '</p></details>' : ''; // T0872: sin el PDF de Drive, que decía lo de antes
        var seguro = k === 'ACEPTA_RESPONSABILIDAD' ? '<label class="ins-si ins-seguro"><input type="checkbox" name="INFO_SEGURO" value="si"> <span>' + esc(t('jugadora.seguro')) + '</span></label>' : '';
        // T0816 · Las casillas, con los textos de la base (T0411): en el equipo, una sola obligatoria (privacidad y normas, que
        // marca también ACEPTA_DATOS); el tratamiento de datos suelto, solo en «Busco equipo», con su texto.
        var si = { ACEPTA_NORMAS: legal('acepta_obligatoria', a('si')), ACEPTA_DERECHOS_IMAGEN: legal('acepta_imagen', a('si')),
          ACEPTA_RESPONSABILIDAD: legal('acepta_responsabilidad', a('si')), ACEPTA_DATOS: a('si') }[k];
        var priv = k === 'ACEPTA_DATOS' || k === 'ACEPTA_NORMAS' ? '<p><a href="?f=privacidad" target="_blank" rel="noopener">' + esc(t('general.privacidad')) + ' ›</a></p>' : '';
        var busco = k === 'ACEPTA_DATOS' && legal('busco_equipo') ? '<blockquote class="ins-legal-cita">' + esc(legal('busco_equipo')) + '</blockquote>' : '';
        return '<div class="ins-acepta' + (k === 'ACEPTA_DATOS' ? ' solo-busco' : ' solo-equipo') + '" data-campo="' + k + '"><h3>' + esc(a('titulo')) + (A[k].obligatoria ? '' : ' <span class="opc">(' + esc(t('general.opcional')) + ')</span>') + '</h3><p>' + esc(a('texto')) + '</p>' + norma +
          priv + busco + '<label class="ins-si"><input type="checkbox" name="' + k + '" value="si"> <span>' + esc(si) + '</span></label>' + (A[k].no ? '<p class="ins-ayuda">' + esc(a('no')) + '</p>' : '') + seguro + '</div>';
      }).join('') +
      // T0816 · Las opcionales nuevas de T0411: el nombre entero en lo público y no recibir novedades.
      '<div class="ins-acepta" data-campo="OPCIONALES" id="ins-opcionales"><h3>' + esc(t('jugadora.opcionales')) + ' <span class="opc">(' + esc(t('general.opcional')) + ')</span></h3>' +
        // T1168 · Una menor sale siempre como «Ana G.»: sin la casilla (la base tampoco la guarda).
        '<label class="ins-si solo-equipo" id="ins-nombre-publico"><input type="checkbox" name="NOMBRE_PUBLICO" value="si"> <span>' + ejemploNombre(esc(legal('nombre_publico', t('jugadora.nombrePublico')))) + '</span></label>' +
        // T0943 · A una menor no se le mandan novedades (T0411): sin la casilla, y la base la guarda como «sin novedades».
        '<label class="ins-si" id="ins-sin-novedades"><input type="checkbox" name="SIN_NOVEDADES" value="si"> <span>' + esc(legal('sin_novedades', t('jugadora.sinNovedades'))) + '</span></label></div>' +
      '<h2>' + esc(t('jugadora.ultimo')) + '</h2>' +
      // T0837 (G-C2): la veteranía, como en el Google Form de antes; con equipo, obligatoria. Se guarda el valor en castellano.
      '<div class="solo-equipo">' + grupo('TEMPORADAS', t('jugadora.temporadas'), '<div class="ins-opciones">' +
        t('jugadora.temporadasOpciones').map(function (x, i) { return ficha('radio', 'TEMPORADAS', TT.es.jugadora.temporadasOpciones[i], esc(x)); }).join('') + '</div>') + '</div>' +
      campo('COMO_NOS_CONOCIO', t('jugadora.conocio'), '<select id="COMO_NOS_CONOCIO" name="COMO_NOS_CONOCIO"><option value="">' + esc(t('jugadora.conocioElige')) + '</option>' +
        t('jugadora.conocioOpciones').map(function (x, i) { return '<option value="' + esc(TT.es.jugadora.conocioOpciones[i]) + '">' + esc(x) + '</option>'; }).join('') + '</select>', '', true) +
      campo('COMENTARIOS', t('jugadora.comentarios'), '<textarea id="COMENTARIOS" name="COMENTARIOS" maxlength="1000"></textarea>', t('jugadora.comentariosAyuda'), true) +
      '<div class="ins-trampa" aria-hidden="true"><label>Web <input name="web" tabindex="-1" autocomplete="off"></label></div>' +
      infoBasica() + '<div id="ins-error"></div><button class="ins-boton" type="submit" id="ins-enviar">' + esc(t('jugadora.boton')) + '</button></form>');
    var f = document.getElementById('ins-form');
    var b = borrador(f, 'jugadora_' + [p.c, p.e, p.i].filter(Boolean).join('_'), (p.c ? ['ID_COMPETICION'] : []).concat(p.e || p.i || p.sin ? ['ID_INSCRIPCION_EQUIPO', 'TIENE'] : p.tengo ? ['TIENE'] : [])); // T1259 · con tengo=1, un borrador de «busco equipo» no lo cambia
    document.getElementById('ins-aviso-borrador').innerHTML = avisoBorrador(b);
    var quiere = p.e || (interes.length || p.sin ? 'SIN' : ''), verTodos = false;
    function pintarInteres() {
      var d = document.getElementById('ins-interes');
      if (!d) return;
      d.innerHTML = interes.length ? '<p>' + esc(t('jugadora.interesan')) + '</p><div class="ins-filtro">' + interes.map(function (e) {
        return '<span class="ins-chip" aria-pressed="true">' + esc(e.nombre) + ' <button type="button" data-quitar="' + esc(e.id) + '" aria-label="' + esc(t('jugadora.quitar') + ' ' + e.nombre) + '">×</button></span>';
      }).join('') + '</div>' : '';
    }
    pintarInteres();
    var di = document.getElementById('ins-interes');
    if (di) di.addEventListener('click', function (ev) {
      var q = ev.target.closest('[data-quitar]');
      if (!q) return;
      interes = interes.filter(function (e) { return e.id !== q.getAttribute('data-quitar'); });
      pintarInteres();
    });
    function elegida() { return comp(marcadas(f, 'ID_COMPETICION')[0] || ''); }
    function equipos() {
      var c = elegida(), d = document.getElementById('ins-equipo');
      if (!c) { d.innerHTML = ''; camiseta(); return; }
      var sel = marcadas(f, 'ID_INSCRIPCION_EQUIPO')[0] || quiere, tiene = marcadas(f, 'TIENE')[0] || (sel === 'SIN' ? 'no' : sel || p.tengo ? 'si' : '');
      // Primero, si tiene equipo o lo busca (Javi: «busco equipo» no puede quedar escondido al final de la lista).
      d.innerHTML = grupo('TIENE', t('jugadora.tienes'), '<div class="ins-opciones ins-dos-op">' +
          ficha('radio', 'TIENE', 'si', '<b>' + esc(t('jugadora.conEquipo')) + '</b><small>' + esc(t('jugadora.conEquipoAyuda')) + '</small>', tiene === 'si') +
          ficha('radio', 'TIENE', 'no', '<b>' + esc(t('jugadora.sinEquipo')) + '</b><small>' + esc(t('jugadora.sinEquipoAyuda')) + '</small>', tiene === 'no') + '</div>') +
        '<input type="radio" name="ID_INSCRIPCION_EQUIPO" value="SIN" hidden tabindex="-1"' + (tiene === 'no' ? ' checked' : '') + '>' +
        '<div id="ins-con-equipo"' + (tiene === 'si' ? '' : ' hidden') + '>' +
        grupo('ID_INSCRIPCION_EQUIPO', t('jugadora.equipo'), (c.equipos.length > 6 ? '<input type="search" id="buscar-equipo" placeholder="' + esc(t('general.buscar')) + '" autocomplete="off">' : '') +
          '<div class="ins-equipos ins-opciones lista" id="lista-equipos"></div><p class="ins-noche-eq" id="ins-noche-eq" role="status" hidden></p>' +
          '<div class="ins-nosale"><p>' + esc(t('jugadora.noSale')) + '</p><a href="?f=equipo" data-ir="f=equipo">' + esc(t('jugadora.noSaleCapitana')) + ' ›</a></div>', t('jugadora.equipoAyuda')) + '</div>';
      listaEquipos(sel === 'SIN' ? '' : sel);
      b.poner();
      tieneEquipo(marcadas(f, 'TIENE')[0] || '');
    }
    /** Sin equipo, el formulario es corto (Javi): sin documento, camiseta ni normas; con su nivel, sus días, si es portera y el banco. */
    function busco() {
      var c = elegida(), d = document.getElementById('ins-busco'), antes = marcadas(f, 'DISPONIBILIDAD_SE'), nv = marcadas(f, 'NIVEL')[0];
      var dias = [];
      ((c && c.opciones) || []).forEach(function (o) { var x = o.split(' · ')[0]; if (dias.indexOf(x) < 0) dias.push(x); });
      d.innerHTML = '<h2>' + esc(t('jugadora.busco')) + '</h2><p class="ins-ayuda">' + esc(t('jugadora.buscoAyuda')) + '</p>' +
        grupo('NIVEL', t('jugadora.tuNivel'), '<div class="ins-opciones ins-nivel">' + ['1', '2', '3', '4', '5'].map(function (n) { return ficha('radio', 'NIVEL', n, n, n === nv); }).join('') +
          '</div><div class="ins-extremos"><span>' + esc(t('equipo.nivelExtremos')[0]) + '</span><span>' + esc(t('equipo.nivelExtremos')[1]) + '</span></div>') +
        (dias.length ? grupo('DISPONIBILIDAD_SE', t('jugadora.tusDias'), '<div class="ins-opciones">' + dias.map(function (x) { return ficha('checkbox', 'DISPONIBILIDAD_SE', x, esc(dia(x)), antes.indexOf(x) >= 0); }).join('') + '</div>') : '') +
        '<label class="ins-si"><input type="checkbox" name="PORTERA" value="si"> <span>' + esc(t('jugadora.portera')) + '</span></label>' +
        '<label class="ins-si"><input type="checkbox" name="EN_BANCO" value="si"> <span>' + esc(t('jugadora.enBanco')) + '</span></label>' +
        '<label class="ins-si ins-sub" id="ins-banco-tel"><input type="checkbox" name="BANCO_TELEFONO" value="si"> <span>' + esc(t('jugadora.bancoTelefono')) + '</span></label>';
      b.poner();
      document.getElementById('ins-banco-tel').hidden = !marcadas(f, 'EN_BANCO').length; // el teléfono, solo si sale en el banco
    }
    function tieneEquipo(v) {
      f.classList.toggle('es-sin', v === 'no');
      if (v === 'no') busco();
      var ce = document.getElementById('ins-con-equipo');
      if (ce) ce.hidden = v !== 'si';
      var sin = f.querySelector('input[name="ID_INSCRIPCION_EQUIPO"][value="SIN"]');
      if (sin && v === 'no') sin.checked = true;
      else if (sin && sin.checked) sin.checked = false;
      document.getElementById('ins-enviar').textContent = t(v === 'no' ? 'jugadora.botonBusco' : 'jugadora.boton');
      camiseta();
    }
    function listaEquipos(sel) {
      var c = elegida();
      var bq = document.getElementById('buscar-equipo'), q = bq ? norm(bq.value) : '';
      sel = sel || marcadas(f, 'ID_INSCRIPCION_EQUIPO')[0];
      var todos = c.equipos.filter(function (e) { return !q || norm(e.nombre).indexOf(q) >= 0 || e.id === sel; });
      // Sin buscar, solo los primeros (revisión, 26: la lista no se queda con el scroll); «Ver todos» enseña el resto.
      var lista = q || verTodos || todos.length <= 8 ? todos : todos.slice(0, 8).concat(todos.slice(8).filter(function (e) { return e.id === sel; }));
      var l = document.getElementById('lista-equipos');
      l.innerHTML = lista.map(function (e) {
        return ficha('radio', 'ID_INSCRIPCION_EQUIPO', e.id, esc(e.nombre) + (e.liga ? '<small>' + esc(opcionTxt(e.liga)) + '</small>' : ''), e.id === sel);
      }).join('') + (lista.length < todos.length ? '<button type="button" class="ins-ver-todos" id="ins-ver-todos">' + esc(t('jugadora.verTodos', { N: todos.length })) + '</button>' : '') ||
        '<p class="ins-ayuda">' + esc(c.equipos.length ? t('general.nada') : t('jugadora.todaviaNadie')) + '</p>';
      var vt = document.getElementById('ins-ver-todos');
      if (vt) vt.addEventListener('click', function () { verTodos = true; listaEquipos(); });
    }
    /** Las ya inscritas en el equipo elegido (nombre, inicial y dorsal; la capitana, marcada), encima de los dorsales (Javi). */
    function plantilla(x) {
      var ins = (x && x.inscritas) || [];
      return '<div class="ins-plantilla"><p><b>' + esc(ins.length ? t('jugadora.inscritas', { N: ins.length }) : t('jugadora.primera')) + '</b></p>' +
        (ins.length ? '<ul>' + ins.map(function (j) { return '<li>' + (j.dorsal !== '' ? '<span class="ins-dorsal">' + esc(j.dorsal) + '</span>' : '') + esc(j.nombre) + (j.capitana ? ' <small>' + esc(t('jugadora.capitanaEt')) + '</small>' : '') + '</li>'; }).join('') + '</ul>' : '') + '</div>';
    }
    function camiseta() {
      var d = document.getElementById('ins-camiseta'), ie = marcadas(f, 'ID_INSCRIPCION_EQUIPO')[0] || '';
      var ne = document.getElementById('ins-noche-eq'), ce = elegida();
      if (ne) { ne.textContent = nocheEquipo(ce, ce && (ce.equipos || []).filter(function (e) { return e.id === ie; })[0]); ne.hidden = !ne.textContent; }
      if (!ie || ie === 'SIN') { d.innerHTML = '<p class="ins-ayuda">' + esc(t('jugadora.eligeEquipo')) + '</p>'; alDia(); return; }
      var tallas = '<select id="TALLA" name="TALLA"><option value="">' + esc(t('jugadora.tallaElige')) + '</option>' + (datos.tallas || []).map(function (x) { return '<option>' + esc(x) + '</option>'; }).join('') + '</select>';
      var x = dorsales[ie];
      if (!x) {
        d.innerHTML = esqueleto('fichas', t('jugadora.mirando'));
        llamar('inscripcionesDorsales', [ie]).then(function (r) { dorsales[ie] = r; if ((marcadas(f, 'ID_INSCRIPCION_EQUIPO')[0] || '') === ie) camiseta(); })
          .catch(function (e) { // T0848 · con su «Volver a intentarlo», que vuelve a pedir los dorsales de ese equipo
            d.innerHTML = '<p class="ins-error">' + esc(mensaje(e)) + '</p><button type="button" class="ins-boton secundario" id="ins-cam-otra">' + esc(t('general.reintentar')) + '</button>';
            document.getElementById('ins-cam-otra').addEventListener('click', camiseta);
          });
        return;
      }
      d.innerHTML = plantilla(x) + '<div class="ins-cam-fila"><figure class="ins-cam" id="ins-cam">' + dibujoCamiseta(x.color, '') + '<figcaption><span>' +
        esc(x.color ? (x.color.nombre || t('jugadora.tuColor')) : t('jugadora.sinColor')) + '</span><b id="ins-cam-num">' + esc(t('jugadora.camElige')) + '</b><span id="ins-cam-talla">' +
        esc(t('jugadora.camTallaSin')) + '</span></figcaption></figure><div class="ins-cam-elige">' +
        grupo('COMBINACION', t('jugadora.dorsal'), '<div class="ins-opciones">' + x.libres.map(function (l) {
          return ficha('radio', 'COMBINACION', l.DORSAL + '|' + l.TALLA, '<b>' + esc(l.DORSAL) + '</b><small>' + esc(t('jugadora.tallaEt', { T: l.TALLA })) + '</small>');
        }).join('') + ficha('radio', 'COMBINACION', 'OTRA', esc(t('jugadora.dorsalOtro'))) + '</div>', t('jugadora.dorsalAyuda')) +
        '<div id="ins-otra" hidden><p class="ins-aviso-ambar" id="nota-pack" hidden></p><p class="ins-aviso">' + esc(t('jugadora.dorsalOtroAyuda')) + (x.ocupados.length ? ' ' + esc(t('jugadora.cogidos', { L: x.ocupados.join(', ') })) : '') + '</p>' +
        '<div class="ins-fila">' + campo('DORSAL', t('jugadora.dorsalSolo'), texto('DORSAL', 'number', ' min="0" max="99" inputmode="numeric"') + '<p class="ins-nota-mal" id="nota-dorsal" hidden></p>') +
        campo('TALLA', t('jugadora.talla'), tallas) + '</div></div></div></div>';
      b.poner();
      document.getElementById('ins-otra').hidden = marcadas(f, 'COMBINACION')[0] !== 'OTRA';
      dorsalEnDibujo(); alDia();
    }
    /** En «otra combinación», una del pack que está libre no se paga (Javi): se marca arriba y se avisa. */
    function revisarPack() {
      var ie = marcadas(f, 'ID_INSCRIPCION_EQUIPO')[0] || '', x = dorsales[ie], n = document.getElementById('nota-pack');
      if (!x || !n || marcadas(f, 'COMBINACION')[0] !== 'OTRA') { if (n) n.hidden = true; return; }
      var d = valor(f, 'DORSAL').replace(/^0+(?=\d)/, ''), tl = valor(f, 'TALLA'), pk = x.libres.filter(function (l) { return l.DORSAL === d; })[0], m = '';
      if (pk && tl === pk.TALLA) {
        var r = f.querySelector('input[name="COMBINACION"][value="' + d + '|' + tl + '"]');
        if (r) { r.checked = true; document.getElementById('ins-otra').hidden = true; }
        m = t('jugadora.packIncluida', { D: d, T: tl });
        var c = f.querySelector('[data-campo="COMBINACION"] .ins-ayuda');
        if (c) { var q = document.getElementById('nota-pack-arriba') || c.insertAdjacentElement('afterend', Object.assign(document.createElement('p'), { id: 'nota-pack-arriba', className: 'ins-nota-ok' })); q.textContent = m; q.hidden = false; }
        dorsalEnDibujo(); alDia();
        return;
      }
      if (pk && tl) m = t('jugadora.packOtraTalla', { D: d, T: pk.TALLA, U: tl });
      else if (d && tl && /^\d{1,2}$/.test(d) && x.ocupados.indexOf(d) < 0) m = t('jugadora.suplemento');
      n.textContent = m; n.hidden = !m; n.className = 'ins-aviso-ambar'; // el suplemento, en ámbar: no es «todo bien» (revisión, 16)
    }
    /** ¿La camiseta elegida va aparte (fuera del pack) y lleva el suplemento? (revisión, 16) */
    function personalizada() {
      var ie = marcadas(f, 'ID_INSCRIPCION_EQUIPO')[0] || '', x = dorsales[ie], combo = marcadas(f, 'COMBINACION')[0] || '';
      if (combo !== 'OTRA' || !x) return false;
      var d = valor(f, 'DORSAL').replace(/^0+(?=\d)/, ''), tl = valor(f, 'TALLA');
      return !!d && !!tl && !x.libres.some(function (l) { return l.DORSAL === d && l.TALLA === tl; });
    }
    function dorsalEnDibujo() {
      var cam = document.getElementById('ins-cam'), ie = marcadas(f, 'ID_INSCRIPCION_EQUIPO')[0] || '', x = dorsales[ie];
      if (!cam || !x) return;
      var v = lo(), d = /^\d{1,2}$/.test(v.DORSAL) ? String(Number(v.DORSAL)) : '';
      cam.querySelector('svg').outerHTML = dibujoCamiseta(x.color, d);
      // T0872 · Al lado (en el móvil) o debajo (en el ordenador), lo elegido en palabras.
      document.getElementById('ins-cam-num').textContent = d ? t('jugadora.camDorsal', { D: d }) : t('jugadora.camElige');
      document.getElementById('ins-cam-talla').textContent = v.TALLA ? t('jugadora.tallaEt', { T: v.TALLA }) : t('jugadora.camTallaSin');
    }
    function lo() {
      var ie = marcadas(f, 'ID_INSCRIPCION_EQUIPO')[0] || '', combo = marcadas(f, 'COMBINACION')[0] || '';
      var v = { ID_COMPETICION: marcadas(f, 'ID_COMPETICION')[0] || '', ID_INSCRIPCION_EQUIPO: ie === 'SIN' ? '' : ie, SIN_EQUIPO: ie === 'SIN', EQUIPOS_INTERES: interes.map(function (e) { return e.id; }),
        NOMBRE: valor(f, 'NOMBRE'), APELLIDO_1: valor(f, 'APELLIDO_1'), APELLIDO_2: valor(f, 'APELLIDO_2'), FECHA_NACIMIENTO: fechaDe(f, 'FECHA_NACIMIENTO'),
        NUM_DOCUMENTO: valor(f, 'NUM_DOCUMENTO'), PREFIJO: valor(f, 'PREFIJO_TELEFONO'), TELEFONO: valor(f, 'TELEFONO'), EMAIL: valor(f, 'EMAIL'), INSTAGRAM: valor(f, 'INSTAGRAM'),
        DORSAL: combo && combo !== 'OTRA' ? combo.split('|')[0] : valor(f, 'DORSAL'), TALLA: combo && combo !== 'OTRA' ? combo.split('|')[1] : valor(f, 'TALLA'),
        NIVEL: marcadas(f, 'NIVEL')[0] || '', DISPONIBILIDAD: marcadas(f, 'DISPONIBILIDAD_SE'), PORTERA: !!marcadas(f, 'PORTERA').length, EN_BANCO: !!marcadas(f, 'EN_BANCO').length, BANCO_TELEFONO: !!marcadas(f, 'EN_BANCO').length && !!marcadas(f, 'BANCO_TELEFONO').length,
        INFO_SEGURO: !!marcadas(f, 'INFO_SEGURO').length, IDIOMA: marcadas(f, 'IDIOMA')[0] || LANG, EMAIL_2: valor(f, 'EMAIL_2'), COMO_NOS_CONOCIO: valor(f, 'COMO_NOS_CONOCIO'), TEMPORADAS: marcadas(f, 'TEMPORADAS')[0] || '', COMENTARIOS: valor(f, 'COMENTARIOS'), web: valor(f, 'web') };
      Object.keys(A).forEach(function (k) { v[k] = !!(f.elements[k] && f.elements[k].checked); });
      if (!v.SIN_EQUIPO) v.ACEPTA_DATOS = v.ACEPTA_NORMAS; // T0816: en el equipo, una sola casilla (privacidad y normas, T0411)
      var menor = esMenor(v.FECHA_NACIMIENTO);
      v.NOMBRE_PUBLICO = !v.SIN_EQUIPO && !menor && !!marcadas(f, 'NOMBRE_PUBLICO').length; // T1168: una menor, nunca
      v.SIN_NOVEDADES = menor || !!marcadas(f, 'SIN_NOVEDADES').length; // T0943: una menor, sin novedades
      v.TUTOR_NOMBRE = menor ? valor(f, 'TUTOR_NOMBRE') : ''; v.TUTOR_DOCUMENTO = menor ? valor(f, 'TUTOR_DOCUMENTO') : ''; v.TUTOR_EMAIL = menor ? valor(f, 'TUTOR_EMAIL') : '';
      return v;
    }
    /** Lo que ya se sabe que no vale, campo a campo: { CAMPO: 'qué pasa' }. */
    function problemas(v) {
      var pr = {}, E = 'jugadora.errores.', ie = marcadas(f, 'ID_INSCRIPCION_EQUIPO')[0] || '', x = dorsales[ie];
      var d = String(v.DORSAL || '').replace(/^0+(?=\d)/, '');
      if (marcadas(f, 'COMBINACION')[0] === 'OTRA' && d) {
        if (!/^\d{1,2}$/.test(d)) pr.DORSAL = t(E + 'dorsalNumero');
        else if (x && x.ocupados.indexOf(d) >= 0) pr.DORSAL = t(E + 'dorsalCogido', { D: d });
      }
      var e = edad(v.FECHA_NACIMIENTO);
      if (v.FECHA_NACIMIENTO === 'mal') pr.FECHA_NACIMIENTO = t(E + 'fechaNoExiste');
      else if (v.FECHA_NACIMIENTO && e > 90) pr.FECHA_NACIMIENTO = t(E + 'fecha');
      else if (v.FECHA_NACIMIENTO && e < EDAD_MIN) pr.FECHA_NACIMIENTO = t(E + 'edad', { N: EDAD_MIN });
      if (v.EMAIL && !EMAIL.test(v.EMAIL)) pr.EMAIL = t(E + 'email');
      else if (v.EMAIL_2 && v.EMAIL_2.toLowerCase() !== v.EMAIL.toLowerCase()) pr.EMAIL_2 = t(E + 'email2');
      if (!v.SIN_EQUIPO && docMal(v.NUM_DOCUMENTO)) pr.NUM_DOCUMENTO = docMal(v.NUM_DOCUMENTO);
      if (esMenor(v.FECHA_NACIMIENTO)) { // T0816: el tutor, bien escrito y con su correo, no el de la jugadora
        if (v.TUTOR_NOMBRE && v.TUTOR_NOMBRE.split(/\s+/).length < 2) pr.TUTOR_NOMBRE = t('tutor.errores.nombre');
        if (v.TUTOR_DOCUMENTO && docMal(v.TUTOR_DOCUMENTO)) pr.TUTOR_DOCUMENTO = docMal(v.TUTOR_DOCUMENTO);
        if (v.TUTOR_EMAIL && !EMAIL.test(v.TUTOR_EMAIL)) pr.TUTOR_EMAIL = t(E + 'email');
        else if (v.TUTOR_EMAIL && v.EMAIL && v.TUTOR_EMAIL.toLowerCase() === v.EMAIL.toLowerCase()) pr.TUTOR_EMAIL = t('tutor.errores.mismoEmail');
      }
      return pr;
    }
    function avisarCampos(v) {
      var pr = problemas(v);
      ['DORSAL', 'FECHA_NACIMIENTO', 'EMAIL', 'EMAIL_2', 'NUM_DOCUMENTO', 'TUTOR_NOMBRE', 'TUTOR_DOCUMENTO', 'TUTOR_EMAIL'].forEach(function (k) { var c = f.querySelector('[data-campo="' + k + '"]'); if (c) c.classList.toggle('mal', !!pr[k]); });
      var tu = document.getElementById('ins-tutor');
      if (tu) tu.hidden = !esMenor(v.FECHA_NACIMIENTO);
      var sn = document.getElementById('ins-sin-novedades');
      if (sn) sn.hidden = esMenor(v.FECHA_NACIMIENTO);
      var op = document.getElementById('ins-opcionales'); // la menor en «Busco equipo» no tiene ninguna: sin el recuadro vacío
      if (op) op.hidden = esMenor(v.FECHA_NACIMIENTO); // T1168: ni con equipo, desde que el nombre público tampoco sale
      var np = document.getElementById('ins-nombre-publico');
      if (np) np.hidden = esMenor(v.FECHA_NACIMIENTO);
      [['nota-dorsal', pr.DORSAL], ['nota-FECHA_NACIMIENTO', pr.FECHA_NACIMIENTO], ['nota-EMAIL', pr.EMAIL], ['nota-EMAIL_2', pr.EMAIL_2], ['nota-NUM_DOCUMENTO', pr.NUM_DOCUMENTO],
        ['nota-TUTOR_NOMBRE', pr.TUTOR_NOMBRE], ['nota-TUTOR_DOCUMENTO', pr.TUTOR_DOCUMENTO], ['nota-TUTOR_EMAIL', pr.TUTOR_EMAIL]].forEach(function (x) {
        var n = document.getElementById(x[0]); if (n) { n.textContent = x[1] || ''; n.hidden = !x[1]; }
      });
      return pr;
    }
    function alDia() {
      var v = lo(), c = elegida(), e = c && (c.equipos || []).filter(function (x) { return x.id === v.ID_INSCRIPCION_EQUIPO; })[0], R = 'jugadora.resumen.';
      cartaEnNorma(c); // T0872
      var ok = oblig.filter(function (k) { return v[k]; }).length, primeraSin = oblig.filter(function (k) { return !v[k]; })[0] || oblig[0];
      var tiene = marcadas(f, 'TIENE')[0] === 'si' ? 'ID_INSCRIPCION_EQUIPO' : 'TIENE';
      var pr = problemas(v), fecha = v.FECHA_NACIMIENTO && !pr.FECHA_NACIMIENTO ? v.FECHA_NACIMIENTO.split('-').reverse().join('/') : '';
      var filas = [[t(R + 'competicion'), c ? nombreLiga(c.nombre) : '', true, 'ID_COMPETICION'], [t(R + 'equipo'), v.SIN_EQUIPO ? t(R + 'busco') : e ? e.nombre : '', true, tiene],
        [t(R + 'nombre'), v.NOMBRE && v.APELLIDO_1 ? [v.NOMBRE, v.APELLIDO_1, v.APELLIDO_2].filter(Boolean).join(' ') : '', true, !v.NOMBRE ? 'NOMBRE' : 'APELLIDO_1'],
        [t(R + 'nacimiento'), fecha, true, 'FECHA_NACIMIENTO']];
      if (esMenor(v.FECHA_NACIMIENTO)) filas.push([t('tutor.resumen'), v.TUTOR_NOMBRE && v.TUTOR_DOCUMENTO && v.TUTOR_EMAIL && !pr.TUTOR_NOMBRE && !pr.TUTOR_DOCUMENTO && !pr.TUTOR_EMAIL ? v.TUTOR_NOMBRE : '', true, 'TUTOR_NOMBRE']);
      if (!v.SIN_EQUIPO) filas.push([t(R + 'documento'), v.NUM_DOCUMENTO && !pr.NUM_DOCUMENTO ? v.NUM_DOCUMENTO.toUpperCase() : '', true, 'NUM_DOCUMENTO']);
      filas.push([t(R + 'telefono'), telefono(v.PREFIJO, v.TELEFONO), true, 'TELEFONO'],
        [t(R + 'email'), EMAIL.test(v.EMAIL) && v.EMAIL_2.toLowerCase() === v.EMAIL.toLowerCase() ? v.EMAIL : '', true, 'EMAIL']);
      if (v.SIN_EQUIPO) filas.push([t(R + 'nivel'), v.NIVEL, true, 'NIVEL'], [t(R + 'dias'), v.DISPONIBILIDAD.map(dia).join(', '), true, 'DISPONIBILIDAD_SE'],
        [t(R + 'interesan'), interes.map(function (x) { return x.nombre; }).join(', '), false, 'ins-interes'], [t(R + 'datos'), v.ACEPTA_DATOS ? t(R + 'aceptado') : '', true, 'ACEPTA_DATOS']);
      else filas.push([t(R + 'camiseta'), v.DORSAL && v.TALLA && !pr.DORSAL ? t(R + 'camisetaV', { D: v.DORSAL, T: v.TALLA }) + (personalizada() ? ' (' + t(R + 'mas10') + ')' : '') : '', true, 'ins-camiseta'],
        [t(R + 'temporadas'), v.TEMPORADAS ? t('jugadora.temporadasOpciones')[TT.es.jugadora.temporadasOpciones.indexOf(v.TEMPORADAS)] || v.TEMPORADAS : '', true, 'TEMPORADAS'],
        [t(R + 'aceptado'), ok === oblig.length ? t(R + 'todo') : ok ? t(R + 'deN', { A: ok, B: oblig.length }) : '', true, primeraSin]);
      resumen(filas);
    }
    f.addEventListener('change', function (ev) {
      var n = ev.target.name;
      if (n === 'ID_COMPETICION') {
        quiere = p.sin ? 'SIN' : ''; equipos(); document.getElementById('ins-detalle').innerHTML = detalleCompeticion(elegida(), true);
        // Los equipos del banco son de una competición: al cambiarla, fuera (revisión, 9).
        var cc = marcadas(f, 'ID_COMPETICION')[0];
        if (interes.length && interes.some(function (e) { return !(comp(cc) && comp(cc).equipos.some(function (x) { return x.id === e.id; })); })) { interes = []; pintarInteres(); }
      }
      if (n === 'ID_INSCRIPCION_EQUIPO') camiseta();
      if (n === 'TIENE') tieneEquipo(ev.target.value);
      if (n === 'EN_BANCO' || n === 'TIENE') { var bt = document.getElementById('ins-banco-tel'); if (bt) { bt.hidden = !marcadas(f, 'EN_BANCO').length; if (bt.hidden) f.elements.BANCO_TELEFONO.checked = false; } }
      if (n === 'COMBINACION') { document.getElementById('ins-otra').hidden = ev.target.value !== 'OTRA'; var q0 = document.getElementById('nota-pack-arriba'); if (q0 && ev.isTrusted) q0.hidden = true; }
      if (n === 'COMBINACION' || n === 'DORSAL') dorsalEnDibujo();
      if (n === 'DORSAL' || n === 'TALLA') revisarPack();
      if (n === 'TELEFONO') revisarTelefono(f, 'TELEFONO', true);
      if (['EMAIL', 'EMAIL_2', 'NUM_DOCUMENTO', 'TELEFONO', 'TUTOR_DOCUMENTO', 'TUTOR_EMAIL'].indexOf(n) < 0) quitarMal(ev.target);
      avisarCampos(lo()); alDia();
    });
    f.addEventListener('input', function (ev) {
      if (ev.target.name === 'NOMBRE' || ev.target.name === 'APELLIDO_1') nombreDelEjemplo(f);
      if (ev.target.id === 'buscar-equipo') listaEquipos();
      quitarMal(ev.target);
      if (ev.target.name === 'DORSAL' || ((ev.target.name === 'EMAIL' || ev.target.name === 'EMAIL_2' || ev.target.name === 'NUM_DOCUMENTO') && f.querySelector('[data-campo="' + ev.target.name + '"].mal'))) avisarCampos(lo());
      if (/TELEFONO/.test(ev.target.name)) revisarTelefono(f, 'TELEFONO');
      if (ev.target.name === 'DORSAL') { dorsalEnDibujo(); revisarPack(); }
      alDia();
    });
    var bTodo = document.getElementById('ins-aceptar-todo');
    function estadoTodo() { var todo = oblig.every(function (k) { return f.elements[k] && f.elements[k].checked; }); bTodo.classList.toggle('hecho', todo); bTodo.innerHTML = todo ? ICO_OK + ' ' + esc(t('jugadora.aceptado')) : esc(t('jugadora.aceptarTodo')); }
    bTodo.addEventListener('click', function () {
      oblig.forEach(function (k) { if (f.elements[k]) { f.elements[k].checked = true; quitarMal(f.elements[k]); } });
      estadoTodo(); alDia();
    });
    f.addEventListener('change', function (ev) { if (/^ACEPTA_/.test(ev.target.name)) estadoTodo(); });
    nombreDelEjemplo(f); // con un borrador guardado, ya con su nombre
    var cambiar = document.getElementById('ins-cambiar');
    if (cambiar) cambiar.addEventListener('click', function () { document.getElementById('ins-elegir').hidden = false; document.getElementById('ins-enlace-eq').hidden = true; });
    var deCero = document.getElementById('ins-de-cero');
    if (deCero) deCero.addEventListener('click', function () { b.borrar(); pintar(); });
    b.poner(); equipos();
    // Si llega de «Rellenar ahora la mía», sus datos de capitana ya puestos (una vez).
    var rell = null;
    try { rell = JSON.parse(guardado('ins_rellenar') || 'null'); } catch (e) { rell = null; }
    if (rell && enlace) {
      guardado('ins_rellenar', null);
      Object.keys(rell).forEach(function (k) {
        var xs = f.querySelectorAll('[name="' + k + '"]');
        Array.prototype.forEach.call(xs, function (x) { if (x.type === 'radio') x.checked = x.value === rell[k]; else if (!x.value) x.value = rell[k] || ''; });
      });
    }
    if (fechaDe(f, 'FECHA_NACIMIENTO')) avisarCampos(lo());
    alDia();
    misDatos().then(function (d) {
      if (!d || !document.body.contains(f) || !ponerDatos(f, enCampos(d))) return;
      if (d.SIN_NOVEDADES && !b.hay && f.elements.SIN_NOVEDADES) f.elements.SIN_NOVEDADES.checked = true; // lo que ya dijo: sin marcarla, volvería a recibirlas
      document.getElementById('ins-aviso-mia').innerHTML = '<div class="ins-borrador" role="status"><span>' + esc(t('jugadora.misDatos', { N: d.NOMBRE })) + '</span><button type="button" id="ins-no-soy">' + esc(t('jugadora.noSoyYo')) + '</button></div>';
      document.getElementById('ins-no-soy').addEventListener('click', function () { otraPersona(); b.borrar(); pintar(); window.scrollTo(0, 0); });
      nombreDelEjemplo(f); avisarCampos(lo()); alDia();
    });
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var v = lo(), ie = marcadas(f, 'ID_INSCRIPCION_EQUIPO')[0] || '', combo = marcadas(f, 'COMBINACION')[0] || '';
      var mal = [];
      if (!v.ID_COMPETICION) mal.push('ID_COMPETICION');
      if (!ie) mal.push(marcadas(f, 'TIENE')[0] === 'si' ? 'ID_INSCRIPCION_EQUIPO' : 'TIENE');
      if (mal.length && document.getElementById('ins-elegir').hidden) { document.getElementById('ins-elegir').hidden = false; var ee = document.getElementById('ins-enlace-eq'); if (ee) ee.hidden = true; }
      ['NOMBRE', 'APELLIDO_1', 'FECHA_NACIMIENTO'].concat(v.SIN_EQUIPO ? [] : ['NUM_DOCUMENTO']).forEach(function (k) { if (!v[k]) mal.push(k); });
      if (!revisarTelefono(f, 'TELEFONO')) mal.push('TELEFONO');
      if (!v.EMAIL) mal.push('EMAIL');
      if (!v.EMAIL_2) mal.push('EMAIL_2');
      if (ie && ie !== 'SIN' && !combo) mal.push('COMBINACION');
      if (combo === 'OTRA' && !v.DORSAL) mal.push('DORSAL');
      if (ie && ie !== 'SIN' && !v.TALLA) mal.push('TALLA');
      if (ie && ie !== 'SIN' && !v.TEMPORADAS) mal.push('TEMPORADAS');
      Object.keys(avisarCampos(v)).forEach(function (k) { if (mal.indexOf(k) < 0) mal.push(k); });
      oblig.forEach(function (k) { if (!v[k] && (!v.SIN_EQUIPO || k === 'ACEPTA_DATOS')) mal.push(k); });
      if (esMenor(v.FECHA_NACIMIENTO)) ['TUTOR_NOMBRE', 'TUTOR_DOCUMENTO', 'TUTOR_EMAIL'].forEach(function (k) { if (!v[k] && mal.indexOf(k) < 0) mal.push(k); });
      if (v.SIN_EQUIPO && !v.NIVEL) mal.push('NIVEL');
      if (v.SIN_EQUIPO && !v.DISPONIBILIDAD.length) mal.push('DISPONIBILIDAD_SE');
      if (mal.length) return marcarMal(f, mal, mal.every(function (k) { return /^ACEPTA_/.test(k); })
        ? t(v.SIN_EQUIPO ? 'jugadora.errores.aceptaDatos' : 'jugadora.errores.acepta') : t('general.revisa'),
        { TIENE: t('jugadora.errores.tienes'), ID_INSCRIPCION_EQUIPO: t('jugadora.errores.equipo'), COMBINACION: t('jugadora.errores.combinacion'), NIVEL: t('jugadora.errores.nivel'), TEMPORADAS: t('jugadora.errores.temporadas'),
          DISPONIBILIDAD_SE: t('jugadora.errores.dias'), ACEPTA_NORMAS: t('jugadora.errores.aceptaUna'), ACEPTA_DATOS: t('jugadora.errores.aceptaUna'), ACEPTA_RESPONSABILIDAD: t('jugadora.errores.aceptaUna') });
      v.EXTRA = personalizada();
      enviar(f, t('general.enviando'), llamar('inscripcionesJugadora', [v]).then(function (r) { b.borrar(); if (v.SIN_EQUIPO) elegidos(null); hechoJugadora(r, v); }), b);
    });
  }

  function hechoJugadora(r, v) {
    if (r.pendiente && !r.tutor) return hechoConfirmar(r, v);
    if (r.pendiente) return hechoPendiente(r, v);
    var url = location.origin + location.pathname + '?f=jugadora' + (v.ID_COMPETICION ? '&c=' + encodeURIComponent(v.ID_COMPETICION) : '') + (v.ID_INSCRIPCION_EQUIPO ? '&e=' + encodeURIComponent(v.ID_INSCRIPCION_EQUIPO) : '');
    var x = dorsales[v.ID_INSCRIPCION_EQUIPO];
    raiz.innerHTML = '<div class="ins-hecho"><p class="ins-gracias">' + esc(t('jugadora.gracias')) + '</p><h1>' + esc(r.sinEquipo ? t('jugadora.apuntadaTitulo') : t('jugadora.inscrita', { EQUIPO: r.equipo })) + '</h1>' +
      (r.sinEquipo ? '<p>' + esc(t('jugadora.apuntada')) + '</p>' : '') +
      (r.vuelve ? '<p>' + esc(t('jugadora.guardada')) + '</p>' : '') +
      (v.EXTRA ? '<p class="ins-aviso-ambar">' + esc(t('jugadora.suplementoHecho')) + '</p>' : '') +
      (r.sinEquipo ? '<p class="ins-ayuda">' + esc(t('banco.siEncuentras')) + ' <a href="?f=banco&t=salir" data-ir="f=banco&t=salir">' + esc(t('banco.salir')) + '</a></p>' : '') +
      (!r.sinEquipo && x ? '<figure class="ins-cam ins-cam-grande">' + dibujoCamiseta(x.color, String(Number(v.DORSAL))) + '<figcaption>' + esc(t('jugadora.tuCamiseta', { D: v.DORSAL, T: v.TALLA })) + '</figcaption></figure>' : '') +
      '</div><div class="ins-estrecho">' +
      (!r.sinEquipo ? '<div class="ins-bloque"><h3>' + esc(t('jugadora.ahora')) + '</h3><ul>' + t('jugadora.ahoraTexto').map(function (y) { return '<li>' + esc(y) + '</li>'; }).join('') + '</ul></div>' +
        '<div class="ins-aviso"><p><b>' + esc(t('jugadora.compartir')) + '</b></p>' + compartir(url, t('jugadora.mensaje', { EQUIPO: r.equipo, URL: url })) + '</div>' : '') +
      '<p class="ins-hecho"><b>' + esc(t('despedida')) + '</b></p>' + boton(url, t('jugadora.otra'), 'secundario') + '</div>';
    dorsales = {};
    window.scrollTo(0, 0);
  }

  /** T0944 · Ya estaba en Konamigas sin correo con que entrar: se guarda pendiente y Konamigas lo confirma por WhatsApp (maqueta, 3). */
  function hechoConfirmar(r, v) {
    raiz.innerHTML = '<div class="ins-hecho"><p class="ins-gracias">' + esc(t('confirmar.gracias')) + '</p><h1>' + esc(t('confirmar.titulo')) + '</h1></div>' +
      '<div class="ins-estrecho"><p>' + (r.sinEquipo ? esc(t('confirmar.textoBanco')) : t('confirmar.texto', { E: '<b>' + esc(r.equipo) + '</b>' })) + '</p>' +
      (!r.sinEquipo && v.DORSAL ? '<p>' + esc(t('confirmar.dorsal', { D: v.DORSAL })) + '</p>' : '') +
      (TT.WHATSAPP ? '<a class="ins-boton secundario" href="' + esc(wa(TT.WHATSAPP, '')) + '" target="_blank" rel="noopener">' + esc(t('general.contacto')) + '</a>' : '') + '</div>';
    dorsales = {};
    window.scrollTo(0, 0);
  }

  /** T0816 · Menor de 18: «Casi / Te falta un paso» (maqueta aprobada); la inscripción queda pendiente del tutor. */
  function hechoPendiente(r, v) {
    raiz.innerHTML = '<div class="ins-hecho"><p class="ins-gracias">' + esc(t('tutor.casi')) + '</p><h1>' + esc(t('tutor.falta', { NOMBRE: v.NOMBRE })) + '</h1></div>' +
      '<div class="ins-estrecho"><p>' + t('tutor.mandado', { EMAIL: '<b>' + esc(r.tutor || v.TUTOR_EMAIL) + '</b>', TUTOR: esc(String(v.TUTOR_NOMBRE).split(/\s+/)[0]), EQUIPO: '<b>' + esc(r.equipo) + '</b>' }) + '</p>' +
      '<p>' + esc(t('tutor.guardado', { D: v.DORSAL })) + '</p><p class="ins-ayuda">' + esc(t('tutor.noLlega')) + '</p>' +
      (TT.WHATSAPP ? '<a class="ins-boton secundario" href="' + esc(wa(TT.WHATSAPP, '')) + '" target="_blank" rel="noopener">' + esc(t('general.contacto')) + '</a>' : '') + '</div>';
    dorsales = {};
    window.scrollTo(0, 0);
  }

  /** T0816 · El aviso básico de privacidad, justo encima del botón de enviar (T0411). */
  function infoBasica() {
    var x = legal('info_basica');
    return x ? '<p class="ins-legal-basica">' + esc(x).replace(/\[([^\]]+)\]/, '<a href="?f=privacidad" target="_blank" rel="noopener">$1</a>') + '</p>' : '';
  }

  /* ----- la política de privacidad y el aviso legal (de la base: textos.privacidad y textos.aviso_legal, T0411 y T0943) ----- */

  /**
   * Texto con párrafos separados por una línea en blanco; «# » y «## » al principio, títulos; **así**, en negrita. {FECHA},
   * la fecha de versión: el día en que cambió por última vez un texto legal en la base (textos.fecha, T0943).
   */
  function pintarLegal(clave) {
    var x = legal(clave, '', { FECHA: fechaLarga(legal('fecha')) });
    var linea = function (s) { return esc(s).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>'); };
    raiz.innerHTML = volver() + '<article class="ins-legal">' + (x ? String(x).split(/\n\s*\n/).map(function (p) {
      p = p.trim();
      if (/^# /.test(p)) return '<h1>' + linea(p.slice(2)) + '</h1>';
      if (/^## /.test(p)) return '<h2>' + linea(p.slice(3)) + '</h2>';
      return '<p>' + linea(p).replace(/\n/g, '<br>') + '</p>';
    }).join('') : '<p class="ins-aviso">' + esc(t('general.sinConexion')) + '</p>') + '</article>';
  }

  /* ----- T0816 · el padre, la madre o el tutor autoriza (?autorizar=<clave>, desde su correo) ----- */

  function pintarTutor(p) {
    raiz.innerHTML = esqueleto('ficha');
    llamar('inscripcionesTutor', [p.autorizar]).then(function (r) { pintarTutor2(p, r); })
      .catch(function (e) { raiz.innerHTML = '<p class="ins-error">' + esc(mensaje(e)) + '</p>'; });
  }
  /**
   * T1168 · Si es la capitana y es menor: si puede estar en el grupo de WhatsApp de capitanas. Para qué es, quién verá su
   * número y qué pasa si no. Sin nada marcado de antemano (no valdría como permiso) y hay que contestar.
   */
  function preguntaGrupo(r, nombre) {
    var v = { NOMBRE: nombre, CONTACTO: r.contacto ? t('tutor.grupoContacto', { NOMBRE: r.contacto }) : t('tutor.grupoAdulta') };
    var op = function (valor, clave, otra) { return '<label class="ins-si ins-si-opc"><input type="radio" name="GRUPO" value="' + valor + '"> <span>' + esc(legal(clave, otra, v)) + '</span></label>'; };
    return '<fieldset class="ins-acepta ins-grupo" data-campo="GRUPO"><legend>' + esc(legal('tutor_grupo', t('tutor.grupo'), v)) + '</legend><ul>' +
      String(legal('tutor_grupo_texto', t('tutor.grupoTexto'), v)).split('\n').map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
      op('Sí', 'tutor_grupo_si', t('tutor.grupoSi')) + op('No', 'tutor_grupo_no', t('tutor.grupoNo')) + '<p class="ins-ayuda">' + esc(t('tutor.grupoCambiar', { NOMBRE: nombre })) + '</p></fieldset>';
  }
  function pintarTutor2(p, r) {
    var nombre = String(r.jugadora || '').split(/\s+/)[0];
    if (r.estado === 'autorizada') { hechoTutor(r, null); return; }
    if (r.estado === 'caducada') { raiz.innerHTML = '<h1>' + esc(t('tutor.caducadaTitulo')) + '</h1><p>' + esc(t('tutor.caducada')) + '</p>'; return; }
    var fila = function (k, v) { return v ? '<div><dt>' + esc(k) + '</dt><dd>' + esc(v) + '</dd></div>' : ''; };
    raiz.innerHTML = '<div class="ins-estrecho"><h1>' + esc(t('tutor.autorizarTitulo', { NOMBRE: nombre })) + '</h1>' +
      '<dl class="ins-detalle">' + fila(t('tutor.jugadora'), r.jugadora + (r.edad ? ', ' + t('tutor.anos', { N: r.edad }) : '')) +
        fila(t('tutor.equipo'), r.equipo + (r.dorsal ? ', ' + t('tutor.dorsal', { D: r.dorsal }) : '')) + fila(t('tutor.liga'), [r.competicion, opcionTxt(r.liga)].filter(Boolean).join(', ')) + '</dl>' +
      '<form id="ins-form" novalidate><div class="ins-acepta" data-campo="AUTORIZA">' +
        '<label class="ins-si"><input type="checkbox" name="AUTORIZA" value="si"> <span>' + esc(legal('tutor_autoriza', t('tutor.autoriza'), { JUGADORA: r.jugadora, COMPETICION: r.competicion })) + '</span></label>' +
        '<label class="ins-si ins-si-opc"><input type="checkbox" name="FOTOS" value="si"> <span><span class="opc">(' + esc(t('general.opcional')) + ')</span> ' + esc(legal('tutor_fotos', t('tutor.fotos'))) + '</span></label>' +
        '<p><a href="?f=privacidad" target="_blank" rel="noopener">' + esc(t('general.privacidad')) + ' ›</a> · ' +
          '<a href="?f=proteccion" target="_blank" rel="noopener">' + esc(t('general.proteccionLeer')) + ' ›</a></p></div>' + // T0950
      (r.capitana ? preguntaGrupo(r, nombre) : '') +
      '<div class="ins-trampa" aria-hidden="true"><label>Web <input name="web" tabindex="-1" autocomplete="off"></label></div>' +
      '<div id="ins-error"></div><button class="ins-boton" type="submit" id="ins-enviar">' + esc(t('tutor.boton', { NOMBRE: nombre })) + '</button></form>' +
      '<p class="ins-ayuda">' + esc(t('tutor.siNo', { NOMBRE: nombre })) + '</p></div>';
    var f = document.getElementById('ins-form');
    f.addEventListener('change', function (ev) { quitarMal(ev.target); avisar(''); });
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var grupo = r.capitana ? marcadas(f, 'GRUPO')[0] || '' : '', falta = [];
      if (!f.elements.AUTORIZA.checked) falta.push('AUTORIZA');
      if (r.capitana && !grupo) falta.push('GRUPO');
      if (falta.length) return marcarMal(f, falta, t(falta[0] === 'AUTORIZA' ? 'tutor.errores.marca' : 'tutor.errores.grupo'), { GRUPO: t('tutor.errores.grupo') });
      var v = { clave: p.autorizar, AUTORIZA: true, FOTOS: f.elements.FOTOS.checked, web: valor(f, 'web') };
      if (grupo) v.GRUPO = grupo;
      enviar(f, t('general.enviando'), llamar('inscripcionesAutorizar', [v]).then(function (x) { hechoTutor(Object.assign({}, r, x), v); }));
    });
  }
  function hechoTutor(r, v) {
    var nombre = String(r.jugadora || '').split(/\s+/)[0], fotos = v ? v.FOTOS : r.fotos, grupo = v ? v.GRUPO : r.grupo;
    raiz.innerHTML = '<div class="ins-hecho"><p class="ins-gracias">' + esc(t('tutor.hecho')) + '</p><h1>' + esc(t('tutor.yaEsta', { NOMBRE: nombre, EQUIPO: r.equipo })) + '</h1>' +
      '<p>' + (r.correo === false ? '' : esc(t('tutor.leMandamos')) + ' ') + esc(t(fotos ? 'tutor.conFotos' : 'tutor.sinFotos')) + (grupo ? ' ' + esc(t(grupo === 'Sí' ? 'tutor.conGrupo' : 'tutor.sinGrupo')) : '') + '</p>' +
      '<p class="ins-ayuda">' + esc(t('tutor.retirar')) + '</p></div>';
    window.scrollTo(0, 0);
  }

  /* ----- el banco ----- */

  var banco = null, avisoOtraComp = false;
  /** Los equipos del banco que ha marcado («Me interesa»), en el dispositivo: { c: competición, ids: [IE…] }. null: los borra. */
  function elegidos(x) {
    if (x === null) { guardado('ins_interes', null); return null; }
    if (x) { guardado('ins_interes', JSON.stringify(x)); return x; }
    try { return JSON.parse(guardado('ins_interes') || 'null') || { c: '', ids: [] }; } catch (e) { return { c: '', ids: [] }; }
  }
  /* T1217 · «Buscar equipo», por lo que se necesita: ?f=banco pregunta; &t=equipos, «Busco equipo»; &t=jugadoras, «Nos faltan
   * jugadoras»; &t=faltan, la capitana de un equipo inscrito dice cuántas le faltan; &t=salir (o #salir, los enlaces de antes), dejar de salir. */
  function pintarBanco(p) {
    var que = location.hash === '#salir' ? 'salir' : p.t || '';
    COD.faltan = que === 'faltan';
    if (que === 'salir') return pintarSalir();
    if (que === 'faltan') return pintarFaltan();
    var v = que === 'equipos' ? 'busco' : que === 'jugadoras' ? 'faltan' : 'que';
    raiz.innerHTML = '<div class="ins-dos-caras">' + (v === 'que' ? volver() : volverA('f=banco')) + '<h1>' + esc(t('banco.' + v)) + '</h1><div id="ins-banco">' + esqueleto('tarjetas') + '</div></div>';
    (banco ? Promise.resolve(banco) : llamar('inscripcionesBanco')).then(function (r) { banco = r; pintarBanco2(p); })
      .catch(function (e) { var d = document.getElementById('ins-banco'); if (d) d.innerHTML = '<p class="ins-error">' + esc(mensaje(e)) + '</p>'; });
  }
  function volverA(q) { return volver().replace('data-ir=""', 'data-ir="' + esc(q) + '"').replace(esc(t('general.volver')), esc(t('general.atras'))); }
  function opcionIr(q, a, b) { return '<a class="ins-op" href="?' + esc(q) + '" data-ir="' + esc(q) + '"><b>' + esc(a) + '</b><span>' + esc(b) + '</span></a>'; }
  /** «Ahora hay 3 equipos que buscan jugadora.»; sin nadie, nada (ni un cero). */
  function ahoraHay(n, k) { return n ? ' ' + t('banco.' + k + (n === 1 ? 'Uno' : 'Varios'), { N: n }) : ''; }
  function pintarBanco2(p) {
    var d = document.getElementById('ins-banco'), B = 'banco.';
    if (!d) return;
    if (p.t !== 'equipos' && p.t !== 'jugadoras') {
      d.innerHTML = '<div class="ins-dos-op2">' + opcionIr('f=banco&t=equipos', t(B + 'busco'), t(B + 'buscoPara') + ahoraHay(banco.equipos.length, 'equipos')) +
        opcionIr('f=banco&t=jugadoras', t(B + 'faltan'), t(B + 'faltanPara') + ahoraHay(banco.jugadoras.length, 'jugadoras')) + '</div>' +
        '<p><a class="ins-enl" href="?f=banco&t=salir" data-ir="f=banco&t=salir">' + esc(t(B + 'salir')) + '</a></p>';
      return;
    }
    var eq = p.t === 'equipos', todos = eq ? banco.equipos : banco.jugadoras;
    // El filtro, solo si hay algo que filtrar: gente de más de una competición.
    var cs = banco.competiciones.filter(function (c) { return todos.some(function (x) { return x.competicion === c.id; }); });
    var cf = cs.length > 1 ? compDelBanco(p.c, cs) : '', xs = todos.filter(function (x) { return !cf || x.competicion === cf; });
    var nomC = function (id) { var c = cs.length > 1 && !cf && cs.filter(function (x) { return x.id === id; })[0]; return c ? nombreLiga(c.nombre) : ''; };
    var diasTxt = function (s) { return oTxt(String(s || '').split(/\s*,\s*/).filter(Boolean)); };
    var fila = function (nombre, lineas1, accion) {
      return '<li class="ins-quien"><div><h3>' + esc(nombre) + '</h3><p>' + lineas1.filter(Boolean).map(function (x) { return esc(enMayuscula(x)); }).join('<br>') + '</p></div>' + accion + '</li>';
    };
    var equipo = function (e) {
      var si = elegidos().ids.indexOf(e.id) >= 0, ds = diasTxt(e.liga ? String(e.liga).split(' · ')[0] : e.dias);
      return fila(e.nombre, [e.buscan ? t(B + 'buscan', { N: e.buscan }) : t(B + 'buscanAlgunas'), [ds, e.nivel ? t('codigo.nivel', { N: e.nivel }) : ''].filter(Boolean).join(', '), nomC(e.competicion)],
        '<button type="button" class="ins-pide" data-interes="' + esc(e.id) + '" data-comp="' + esc(e.competicion) + '" aria-pressed="' + si + '">' + esc(t(B + (si ? 'marcado' : 'meInteresa'))) + '</button>');
    };
    var sinTel = false;
    var jugadora = function (j) {
      // Lo que ella ha aceptado enseñar (Javi): nombre con la inicial, franja de edad y, si quiere, su teléfono para escribirle.
      var ds = diasTxt(j.dias), a = function (href, txt) { return '<a class="ins-pide" href="' + esc(href) + '" target="_blank" rel="noopener">' + esc(txt) + '</a>'; }, acc;
      if (j.telefono) acc = a(wa(j.telefono, t(B + 'hola', { N: (j.nombre || '').split(' ')[0] })), t(B + 'escribirle'));
      else {
        sinTel = true;
        acc = a(TT.WHATSAPP ? wa(TT.WHATSAPP, t(B + 'mensaje', { REF: j.ref + ' (' + j.nombre + ')', NIVEL: j.nivel || '?', DIAS: ds || '-' })) : TT.INSTAGRAM, t(B + 'pedirContacto'));
      }
      return fila(j.nombre || j.ref, [[j.edad ? t(B + 'anos', { N: j.edad }) : '', j.nivel ? t('codigo.nivel', { N: j.nivel }) : '', j.portera ? enMinuscula(t(B + 'portera')) : ''].filter(Boolean).join(', '), ds, nomC(j.competicion)], acc);
    };
    var x = elegidos(), abiertas = datos.competiciones || [], sola = 'f=jugadora&sin=1' + (cf || abiertas.length === 1 ? '&c=' + encodeURIComponent(cf || abiertas[0].id) : '');
    var lista = !xs.length ? '' : '<div><h2>' + esc(t(B + (eq ? 'listaEquipos' : 'listaJugadoras'))) + '</h2>' +
      (cs.length > 1 ? '<select class="ins-filtra" id="ins-filtra" aria-label="' + esc(t('equipo.competicion')) + '">' + [{ id: '', nombre: '' }].concat(cs).map(function (c) {
        return '<option value="' + esc(c.id) + '"' + (c.id === cf ? ' selected' : '') + '>' + esc(c.id ? nombreLiga(c.nombre) : t(B + 'todas')) + '</option>';
      }).join('') + '</select>' : '') +
      '<p class="ins-aviso-ambar" id="ins-otra-comp"' + (avisoOtraComp ? '' : ' hidden') + '>' + esc(t(B + 'otraComp')) + '</p>' +
      '<ul class="ins-quienes-l">' + xs.map(eq ? equipo : jugadora).join('') + '</ul>' + (sinTel ? '<p class="ins-ayuda">' + esc(t(B + 'pedirContactoAyuda')) + '</p>' : '') + '</div>';
    d.innerHTML = '<div class="' + (lista ? 'ins-caras' : 'ins-una izq') + '"><div>' + (eq
      ? '<p>' + esc(t(B + (lista ? 'buscoTexto' : 'sinEquipos'))) + '</p>' + numerada(t(B + 'buscoPasos')) +
        (x.ids.length ? '' : boton('?' + sola, t(B + 'apuntarme'), '', ' data-ir="' + esc(sola) + '"')) + '<p class="ins-ayuda">' + esc(t(B + 'gratis')) + '</p>'
      : '<p>' + esc(t(B + (lista ? 'faltanTexto' : 'sinJugadoras'))) + '</p><h2>' + esc(t(B + 'yaInscrito')) + '</h2>' +
        opcionIr('f=banco&t=faltan', t('general.si'), t(B + 'yaInscritoSi')) + opcionIr('f=equipo&busca=si', t(B + 'todaviaNo'), t(B + 'todaviaNoPara'))) + '</div>' + lista + '</div>' +
      '<div class="ins-sigue" id="ins-barra-banco" hidden></div>';
    if (eq) barraBanco();
    var fm = document.getElementById('ins-filtra');
    if (fm) fm.addEventListener('change', function () { ir('f=banco&t=' + p.t + (fm.value ? '&c=' + encodeURIComponent(fm.value) : '')); });
  }
  /** El pie de «Busco equipo»: «Apuntarme» con los equipos que ha marcado (un solo formulario para todos: Javi). */
  function barraBanco() {
    var bb = document.getElementById('ins-barra-banco'), x = elegidos();
    if (!bb) return;
    bb.hidden = !x.ids.length;
    var q = 'f=jugadora&c=' + encodeURIComponent(x.c) + '&i=' + encodeURIComponent(x.ids.join(','));
    bb.innerHTML = x.ids.length ? '<div>' + boton('?' + q, t(x.ids.length === 1 ? 'banco.apuntarmeUno' : 'banco.apuntarmeVarios', { N: x.ids.length }), '', ' data-ir="' + esc(q) + '"') + '</div>' : '';
  }

  /** Dejar de salir: T0944 (F48), entrando con el código de su correo (con el teléfono y el email lo podía hacer cualquiera). */
  function pintarSalir() {
    raiz.innerHTML = '<div class="ins-una">' + volverA('f=banco') + '<h1>' + esc(t('banco.salirTitulo')) + '</h1><div id="ins-banco"><p>' + esc(t('banco.salirTexto')) + '</p>' +
      '<form id="ins-form-salir" novalidate><div id="ins-error"></div><button class="ins-boton" type="submit" id="ins-enviar">' + esc(t('banco.salirBoton')) + '</button></form></div></div>';
    var fs = document.getElementById('ins-form-salir');
    fs.addEventListener('submit', function (ev) {
      ev.preventDefault();
      enviar(fs, t('general.enviando'), llamar('inscripcionesSalirBanco', [{}]).then(function (r) {
        banco = null; // la lista se vuelve a leer, ya sin ella
        document.getElementById('ins-banco').innerHTML = '<p class="ins-nota-ok" role="status">' + esc([r.jugadora ? t('banco.salidaJugadora') : '', r.equipos ? t('banco.salidaEquipo') : ''].filter(Boolean).join(' ')) + '</p>';
      }));
    });
    if (queCodigo() !== 'seguir') pintarEntrar(fs, null); // sin haber entrado, directamente su correo
  }

  /* T1217 · «Nos faltan jugadoras» de un equipo ya inscrito: el correo de la capitana y su código (como en «Volver a inscribir a mi equipo») y cuántas. */
  function pintarFaltan() {
    if (queCodigo() !== 'seguir') return pantallaCodigoFaltan();
    raiz.innerHTML = esqueleto('ficha');
    misEquiposFaltan().catch(function (e) { pantallaCodigoFaltan(); errorCodigo(mensaje(e)); });
  }
  function pantallaCodigoFaltan() {
    raiz.innerHTML = '<div class="ins-una"><h1>' + esc(t('codigo.titulo')) + '</h1><p>' + esc(t('codigo.paraFaltan')) + '</p><form id="ins-form" novalidate>' + bloqueCodigo() + pie('data-ir="f=banco&amp;t=jugadoras"', ' ') + '</form></div>';
    pieCodigo();
    document.getElementById('ins-form').addEventListener('submit', function (ev) { ev.preventDefault(); codigoAccion(queCodigo(), document.getElementById('ins-enviar')); });
  }
  function misEquiposFaltan() { return llamar('inscripcionesFaltanJugadoras', [{}]).then(function (r) { pantallaFaltan(r.equipos || []); }); }
  function pantallaFaltan(es) {
    window.scrollTo(0, 0);
    if (!es.length) {
      raiz.innerHTML = '<div class="ins-una">' + volverA('f=banco&t=jugadoras') + '<h1>' + esc(t('banco.sinInscrito')) + '</h1><p>' + esc(t('banco.sinInscritoTexto', { C: (sesionLeer() || {}).correo || COD.correo })) + '</p>' +
        '<button type="button" class="ins-boton secundario" data-codigo="otroCorreo">' + esc(t('codigo.probarOtro')) + '</button>' + boton('?f=equipo&busca=si', t('equipo.boton'), '', ' data-ir="f=equipo&amp;busca=si"') + '</div>';
      return;
    }
    var una = es.length === 1 ? es[0] : null;
    raiz.innerHTML = '<div class="ins-una"><h1>' + esc(t('equipo.buscaCuantasLargo')) + '</h1>' + (una ? '<p>' + esc(t('banco.enEquipo', { E: una.nombre, C: nombreLiga(una.competicion) })) + '</p>' : '') + '<form id="ins-form" novalidate>' +
      (una ? '' : grupo('ID', t('banco.queEquipo'), '<div class="ins-opciones lista">' + es.map(function (e) { return ficha('radio', 'ID', e.id, '<b>' + esc(e.nombre) + '</b>' + pequenas([nombreLiga(e.competicion), e.buscan ? t('banco.buscan', { N: e.buscan }) : ''])); }).join('') + '</div>')) +
      campo('CUANTAS', t('banco.jugadorasEt'), texto('CUANTAS', 'number', ' min="1" max="15" inputmode="numeric" class="ins-corto" value="' + esc(una && una.buscan ? una.buscan : '') + '"')) +
      '<div id="ins-error"></div>' + pie('data-ir="f=banco&amp;t=jugadoras"', t('banco.queNosEncuentren')) + '</form></div>';
    var f = document.getElementById('ins-form');
    ['input', 'change'].forEach(function (x) { f.addEventListener(x, function (ev) { quitarMal(ev.target); }); });
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var id = una ? una.id : marcadas(f, 'ID')[0] || '', n = valor(f, 'CUANTAS'), mal = [];
      if (!id) mal.push('ID');
      if (!/^\d{1,2}$/.test(n) || Number(n) < 1 || Number(n) > 15) mal.push('CUANTAS');
      if (mal.length) return marcarMal(f, mal, '', { ID: t('banco.errorEquipo'), CUANTAS: t('banco.errorCuantas') });
      enviar(f, t('general.enviando'), llamar('inscripcionesFaltanJugadoras', [{ ID: id, CUANTAS: n }]).then(function (r) {
        banco = null;
        pantallaYaSale((r.equipos || []).filter(function (e) { return e.id === id; })[0] || una || {});
      }, function (e) { if (e && e.hint === 'sesion') { COD.enviado = false; pantallaCodigoFaltan(); errorCodigo(t('codigo.caducada')); } throw e; }));
    });
  }
  function pantallaYaSale(e) {
    var k = e.espera ? 'saldra' : 'yaSale'; // solo en lista de espera: no sale hasta que tenga plaza
    raiz.innerHTML = '<div class="ins-una"><p class="ins-gracias">' + esc(t('banco.hecho')) + '</p><h1>' + esc(t('banco.' + k, { E: e.nombre || '' })) + '</h1><p>' + esc(t('banco.' + k + 'Texto')) + '</p>' +
      (e.espera ? '' : boton('?f=banco&t=equipos', t('banco.verComoSale'), '', ' data-ir="f=banco&amp;t=equipos"')) + '</div>';
    window.scrollTo(0, 0);
  }

  /**
   * T0872 · La camiseta por detrás, como las de verdad (fotos de Javi): lisa, de manga corta y cuello redondo, con el color del
   * equipo (sin color, en gris), el K. pequeño bajo el cuello y el dorsal con las cifras de Konamigas (web/konamigas/dorsales/,
   * cada una con su K. hueco, que deja ver el color). El número, en blanco, o en azul marino si la camiseta es clara. Plana:
   * los pliegues y costuras son sombras y líneas del mismo color, sin degradados. Sin dorsal (o con uno que no es un número),
   * solo la camiseta.
   */
  var CIFRAS = [163, 107, 166, 165, 178, 166, 163, 155, 165, 163], CIFRA_ALTO = 354, DORSALES = AQUI + '../dorsales/', nCamiseta = 0;
  function dibujoCamiseta(color, dorsal) {
    var hex = color && /^#[0-9A-Fa-f]{6}$/.test(color.hex) ? color.hex : '#D5DAE6';
    var rgb = [1, 3, 5].map(function (i) { return parseInt(hex.slice(i, i + 2), 16); }), claro = (rgb[0] * 299 + rgb[1] * 587 + rgb[2] * 114) / 1000 > 150;
    var tinta = claro ? '#020252' : '#FFFFFF', f = claro ? 0.22 : 0.32, sombra = claro ? 0.07 : 0.12;
    var linea = '#' + rgb.map(function (v) { return ('0' + Math.round(v * (1 - f)).toString(16)).slice(-2); }).join('');
    var d = /^\d{1,2}$/.test(String(dorsal == null ? '' : dorsal).trim()) ? String(Number(String(dorsal).trim())) : '';
    var cuerpo = 'M92 20 C104 28 136 28 148 20 L186 33 C200 40 214 64 228 92 L198 110 L180 88 C182 132 183 200 183 246 C150 251 90 251 57 246 C57 200 58 132 60 88 L42 110 L12 92 C26 64 40 40 54 33 Z';
    var h = '<svg viewBox="0 0 240 262" role="img" aria-label="' + esc([color && color.nombre, d].filter(Boolean).join(' ')) + '">' +
      '<path d="' + cuerpo + '" fill="' + hex + '" stroke="' + linea + '" stroke-width="1.6" stroke-linejoin="round"/>' +
      '<path d="M60 88 C58 140 58 200 57 246 L72 247 C70 196 70 140 72 96 Z" fill="#000" opacity="' + sombra + '"/>' +
      '<path d="M180 88 C182 140 182 200 183 246 L168 247 C170 196 170 140 168 96 Z" fill="#000" opacity="' + (sombra * 0.7) + '"/>' +
      '<path d="M54 33 C58 52 60 70 60 88 M186 33 C182 52 180 70 180 88" fill="none" stroke="' + linea + '" stroke-width="1.2" opacity=".8"/>' +
      '<path d="M18 85 L47 102 M222 85 L193 102" stroke="' + linea + '" stroke-width="1.2" opacity=".7"/>' +
      '<path d="M57 239 C90 244 150 244 183 239" fill="none" stroke="' + linea + '" stroke-width="1.2" stroke-dasharray="3 2.5" opacity=".7"/>' +
      '<path d="M92 20 C104 28 136 28 148 20 L148 25 C136 33 104 33 92 25 Z" fill="' + linea + '" opacity=".55"/>' +
      '<g transform="translate(115 40) scale(' + (10 / 750.51) + ')" fill="' + tinta + '"><path d="M394.79,841.75H0V.26l309.79-.26-94.53,343.27L437.27.37h313.24s-290.79,364.93-388.25,530.28c-97.46,165.35,32.54,311.1,32.54,311.1Z"/><circle cx="571.79" cy="664" r="178"/></g>';
    if (d) {
      // Cada cifra es una imagen (blanco sobre negro) que hace de máscara: se pinta lo blanco, con la tinta; el contraste alto deja
      // fuera lo gris de los bordes.
      var alto = 100, arriba = 98, hueco = 5, anchos = d.split('').map(function (c) { return CIFRAS[c] * alto / CIFRA_ALTO; });
      var x = 120 - (anchos.reduce(function (a, b) { return a + b; }, 0) + hueco * (anchos.length - 1)) / 2, id = 'ins-dorsal-' + (++nCamiseta), m = '';
      d.split('').forEach(function (c, i) { m += '<image href="' + esc(DORSALES + c + '.png') + '" x="' + x.toFixed(1) + '" y="' + arriba + '" width="' + anchos[i].toFixed(1) + '" height="' + alto + '"/>'; x += anchos[i] + hueco; });
      h += '<filter id="' + id + 'f" color-interpolation-filters="sRGB"><feComponentTransfer><feFuncR type="linear" slope="4" intercept="-2"/><feFuncG type="linear" slope="4" intercept="-2"/><feFuncB type="linear" slope="4" intercept="-2"/></feComponentTransfer></filter>' +
        '<mask id="' + id + '" maskUnits="userSpaceOnUse" x="0" y="0" width="240" height="262"><g filter="url(#' + id + 'f)">' + m + '</g></mask>' +
        '<rect width="240" height="262" fill="' + tinta + '" mask="url(#' + id + ')"/>';
    }
    return h + '</svg>';
  }

  /**
   * T0872 · La normativa: cada norma con su título en negrita. Debajo de la 1, sus apartados: los de siempre y los de la carta de
   * aplazamiento, con y sin ella; cartaEnNorma enseña los que tocan a la competición elegida.
   */
  function normativa() {
    var P = t('normativa.primera'), li = function (p, cl) { return '<li' + (cl ? ' class="' + cl + '"' + (cl === 'ins-sin-carta' ? ' hidden' : '') : '') + '><b>' + esc(p[0]) + '</b> ' + esc(p[1]) + '</li>'; };
    return '<ol class="ins-norma">' + t('normativa.puntos').map(function (p, i) {
      return '<li><b>' + esc(p[0]) + '</b> ' + esc(p[1]) + (i ? '' : '<ol type="a">' + P.siempre.map(function (q) { return li(q); }).join('') +
        P.conCarta.map(function (q) { return li(q, 'ins-con-carta'); }).join('') + P.sinCarta.map(function (q) { return li(q, 'ins-sin-carta'); }).join('') + '</ol>') + '</li>';
    }).join('') + '</ol>';
  }
  function cartaEnNorma(c) {
    var con = conCarta(c);
    [].forEach.call(raiz.querySelectorAll('.ins-con-carta'), function (e) { e.hidden = !con; });
    [].forEach.call(raiz.querySelectorAll('.ins-sin-carta'), function (e) { e.hidden = con; });
  }

  /* ---------- T0343 · el color del equipo ---------- */

  var colorDe = null, eligiendo = false;
  /** «13/11» y «20:00» de 'aaaa-mm-ddThh:mm'. */
  function diaHora(fh) { var m = /^(\d{4})-(\d\d)-(\d\d)T(\d\d:\d\d)/.exec(String(fh || '')); return m ? { D: m[3] + '/' + m[2], H: m[4] } : { D: '', H: '' }; }
  /** Los errores del motor que puede ver la capitana, en su idioma (los demás, como llegan). */
  function errorColor(e) {
    var m = String((e && e.message) || e || '');
    if (/enlace no es válido/.test(m)) return t('color.noEnlace');
    if (/acaba de coger/.test(m)) return t('color.cogidoYa');
    if (/ya están pedidas/.test(m)) return t('color.fijo');
    if (/aún no se han abierto/.test(m)) return t('color.aunNo');
    return mensaje(e);
  }
  function pintarColor(p) {
    if (!p.e || !p.k) { raiz.innerHTML = volver() + '<h1>' + esc(t('color.titulo')) + '</h1><p class="ins-error">' + esc(t('color.noEnlace')) + '</p>'; return; }
    raiz.innerHTML = volver() + '<h1>' + esc(t('color.titulo')) + '</h1><div id="ins-color">' + esqueleto('colores', t('color.mirando')) + '</div>';
    llamar('inscripcionesColor', [p.e, p.k]).then(function (r) { colorDe = r; pintarColor2(p, ''); })
      .catch(function (e) { var d = document.getElementById('ins-color'); if (d) d.innerHTML = '<p class="ins-error">' + esc(errorColor(e)) + '</p>'; });
  }
  function pintarColor2(p, hecho, error) {
    var d = document.getElementById('ins-color'), r = colorDe;
    if (!d || !r) return;
    var h = '<p class="ins-color-eq"><b>' + esc(r.equipo) + '</b>' + pequenas([opcionTxt(r.liga)]) + '</p>';
    if (r.mio) h += '<figure class="ins-cam ins-color-mio">' + dibujoCamiseta(r.mio, ' ') + '<figcaption>' + esc(t('color.vuestro', { C: r.mio.nombre })) + '</figcaption></figure>' +
      '<p class="ins-ayuda">' + esc(t(r.fijo ? 'color.fijo' : 'color.cambiar')) + '</p>';
    if (hecho) h += '<p class="ins-aviso ins-color-hecho" role="status">' + esc(hecho) + '</p>';
    if (error) h += '<p class="ins-error" role="alert">' + esc(error) + '</p>';
    if (r.estado !== 'abierto') h += '<p class="ins-aviso">' + esc(t('color.' + r.estado, diaHora(r.abre))) + '</p>' +
      (r.estado === 'pronto' ? '<p><button type="button" class="ins-boton secundario" data-color-ver>' + esc(t('color.actualizar')) + '</button></p>' : '');
    else if (!r.fijo) h += '<p>' + esc(t('color.elige')) + '</p><div class="ins-colores">' + r.colores.map(function (c) {
        var mio = r.mio && r.mio.id === c.id, cogido = !!c.de && !mio;
        return '<button type="button" class="ins-color' + (mio ? ' mio' : '') + '" data-color="' + esc(c.id) + '" data-nombre="' + esc(c.nombre) + '"' + (cogido || mio || eligiendo ? ' disabled' : '') + '>' +
          '<span class="ins-color-cam">' + dibujoCamiseta(c, ' ') + '</span><b>' + esc(c.nombre) + '</b><small>' + esc(mio ? t('color.vuestroCorto') : cogido ? t('color.cogido', { E: c.de }) : t('color.libre')) + '</small></button>';
      }).join('') + '</div><p><button type="button" class="ins-boton secundario" data-color-ver>' + esc(t('color.actualizar')) + '</button></p>';
    d.innerHTML = h;
  }
  raiz.addEventListener('click', function (e) {
    var b = e.target.closest('[data-color], [data-color-ver]'), p = parametros();
    if (!b || p.f !== 'color' || eligiendo) return;
    if (b.hasAttribute('data-color-ver')) { pintarColor(p); return; }
    var nombre = b.getAttribute('data-nombre');
    eligiendo = true; b.querySelector('small').textContent = t('color.guardando'); [].forEach.call(raiz.querySelectorAll('[data-color]'), function (x) { x.disabled = true; });
    llamar('inscripcionesElegirColor', [{ e: p.e, k: p.k, color: b.getAttribute('data-color') }])
      .then(function (r) { eligiendo = false; colorDe = r; pintarColor2(p, t('color.hecho', { C: nombre })); })
      // Si otro equipo lo ha cogido antes, se vuelve a mirar cómo está la liga y se dice por qué.
      .catch(function (x) { eligiendo = false; var m = errorColor(x); llamar('inscripcionesColor', [p.e, p.k]).then(function (r) { colorDe = r; pintarColor2(p, '', m); }, function () { pintarColor2(p, '', m); }); });
  });

  /* ---------- enviar y avisar ---------- */

  function avisar(m) { var e = document.getElementById('ins-error'); if (e) e.innerHTML = m ? '<p class="ins-error" role="alert">' + esc(m) + '</p>' : ''; }
  /** T0848 · El aviso de un campo al salir de él: en rojo y con su texto debajo (m), o limpio si ya vale (m vacío). */
  function notaAlSalir(f, k, m) {
    var c = f.querySelector('[data-campo="' + k + '"]');
    if (!c) return;
    quitarMal(c.querySelector('input,select,textarea') || c);
    if (m) { c.classList.add('mal'); c.insertAdjacentHTML('beforeend', '<p class="ins-nota-campo">' + esc(m) + '</p>'); }
  }
  function quitarMal(el) {
    var c = el && el.closest && el.closest('[data-campo]');
    if (!c) return;
    c.classList.remove('mal');
    var n = c.querySelector(':scope > .ins-nota-campo'); if (n) n.remove();
  }
  /**
   * Marca en rojo lo que falta o está mal, cada campo con su texto debajo (revisión, 13: nada en rojo sin decir qué pasa;
   * notas: { CAMPO: 'texto' }, si no, «Falta este dato»), avisa abajo y baja hasta el primero que se ve (14).
   */
  function marcarMal(f, mal, m, notas) {
    f.querySelectorAll('.mal').forEach(function (x) { x.classList.remove('mal'); });
    f.querySelectorAll('.ins-nota-campo').forEach(function (x) { x.remove(); });
    mal.forEach(function (k) {
      var c = f.querySelector('[data-campo="' + k + '"]');
      if (!c) return;
      c.classList.add('mal');
      var propia = c.querySelector('.ins-nota-mal:not([hidden])');
      if (!propia) c.insertAdjacentHTML('beforeend', '<p class="ins-nota-campo">' + esc((notas && notas[k]) || t('general.faltaDato')) + '</p>');
    });
    avisar(m);
    var primero = Array.prototype.filter.call(f.querySelectorAll('.mal'), function (x) { return x.offsetParent !== null; })[0];
    if (primero) { primero.scrollIntoView({ behavior: 'smooth', block: 'center' }); var i = primero.querySelector('input:not([type=hidden]),select,textarea'); if (i) setTimeout(function () { i.focus({ preventScroll: true }); }, 300); }
  }
  /** Envía y, mientras tanto (Apps Script tarda unos segundos), lo dice en el botón con su indicador: que no le den dos veces. */
  function enviar(f, texto, promesa, b) {
    if (enviando) return;
    enviando = true;
    f.classList.remove('entrando');
    if (b) b.parar(true);
    // T0816: el botón, con su nombre (en la de T0335 pisaba al borrador y, al fallar, el aviso no salía).
    var bt = f.querySelector('#ins-enviar'), antes = bt.textContent;
    bt.disabled = true; bt.innerHTML = '<span class="ins-punto"></span> ' + esc(texto); avisar('');
    promesa.catch(function (e) {
      if (b) b.parar(false);
      if (e && (e.hint === 'entrar' || (e.hint === 'sesion' && f.id === 'ins-form-salir'))) { pintarEntrar(f, e); return; }
      avisar(mensaje(e));
      if (f.id === 'ins-form-salir' && sesionLeer() && document.getElementById('ins-error')) document.getElementById('ins-error').insertAdjacentHTML('beforeend', '<button type="button" class="ins-enl" data-entrar="otroCorreo">' + esc(t('entrar.otroCorreo')) + '</button>');
      var caja = document.getElementById('ins-error');
      if (e && (e.hint === 'cerrada' || e.hint === 'sinConfirmar') && TT.WHATSAPP && caja) caja.insertAdjacentHTML('beforeend', '<a class="ins-boton secundario" href="' + esc(wa(TT.WHATSAPP, '')) + '" target="_blank" rel="noopener">' + esc(t('avisos.escribir')) + '</a>');
      if (caja && caja.scrollIntoView) caja.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }).then(function () { enviando = false; if (document.body.contains(bt)) { bt.disabled = false; bt.textContent = antes; } });
  }

  /* ----- T0944 · la que ya está en Konamigas entra con un código a su correo y el formulario se vuelve a enviar ----- */
  /*
   * La base no deja seguir sin su sesión a una jugadora (o capitana) que ya está y tiene correo: responde la pista «entrar» con su
   * correo tapado (y salir del banco, «sesion»). Aquí, en el sitio del aviso, su correo (el del formulario) y el código de Supabase
   * Auth (pedirCodigo/entrarCodigo, como la capitana de «Volver a inscribir a mi equipo»); al entrar, el mismo formulario se vuelve a enviar, ya
   * con la sesión (llamar la usa si la hay). Lo rellenado no se toca.
   */
  var ENT = { f: null, correo: '', tapado: '', enviado: false };
  function pintarEntrar(f, e) {
    var caja = document.getElementById('ins-error');
    if (!caja) return;
    f.classList.add('entrando'); // el botón del formulario se esconde: ahora toca el del código
    var banco = f.id === 'ins-form-salir', cap = !banco && parametros().f === 'equipo';
    if (ENT.f !== f) { ENT.enviado = false; ENT.correo = banco ? '' : valor(f, 'EMAIL').toLowerCase(); }
    ENT.f = f; ENT.tapado = (e && e.extra && e.extra.correo) || ENT.tapado;
    var titulo = banco ? 'entrar.tituloBanco' : cap ? 'entrar.tituloCap' : 'entrar.titulo', txt = cap ? 'entrar.textoCap' : 'entrar.texto';
    // Al dejar de salir, sin el párrafo: lo dice ya el texto de la página, justo encima.
    caja.innerHTML = '<div class="ins-aviso" role="alert"><p><b>' + esc(t(titulo)) + '</b></p>' + (banco ? '' : '<p>' + esc(t(txt, { C: ENT.tapado })) + '</p>') + '</div>' +
      '<div class="ins-cod">' + campo('ins-ent-email', t(cap ? 'entrar.correoCap' : 'entrar.correo'), '<input id="ins-ent-email" type="email" autocomplete="email" inputmode="email" autocapitalize="none" value="' + esc(ENT.correo) + '">') +
      '<div id="ins-ent-paso1"' + (ENT.enviado ? ' hidden' : '') + '><button type="button" class="ins-boton" data-entrar="pedir">' + esc(t('codigo.pedir')) + '</button></div>' +
      '<div id="ins-ent-paso2"' + (ENT.enviado ? '' : ' hidden') + '>' +
        campo('ins-ent-num', t('codigo.codigo'), '<input id="ins-ent-num" class="ins-cod-num" inputmode="numeric" autocomplete="one-time-code" maxlength="10" pattern="[0-9]*">', t('codigo.llega')) +
        '<button type="button" class="ins-boton" data-entrar="entrar">' + esc(t(banco ? 'entrar.salir' : 'entrar.enviar')) + '</button>' +
        '<button type="button" class="ins-enl" data-entrar="pedir">' + esc(t('codigo.otro')) + '</button>' +
        (ENTORNO !== 'prod' ? ' <button type="button" class="ins-enl" data-entrar="buzon">' + esc(t('codigo.buzon')) + '</button><div id="ins-ent-buzon"></div>' : '') +
        '<p class="ins-ayuda">' + esc(t('entrar.noLlega')) + '</p>' +
      '</div><div id="ins-ent-aviso"></div>' +
      (!banco && TT.WHATSAPP ? '<p class="ins-ayuda"><a href="' + esc(wa(TT.WHATSAPP, '')) + '" target="_blank" rel="noopener">' + esc(t('entrar.cambiado')) + '</a></p>' : '') + '</div>';
    if (caja.scrollIntoView) caja.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  function avisoEntrar(m, ok) { var a = document.getElementById('ins-ent-aviso'); if (a) a.innerHTML = m ? '<p class="' + (ok ? 'ins-aviso' : 'ins-error') + '" role="alert">' + esc(m) + '</p>' : ''; }
  function entrarAccion(que, b) {
    var f = ENT.f, email = document.getElementById('ins-ent-email'), num = document.getElementById('ins-ent-num');
    if (que === 'otroCorreo') { otraPersona(); ENT.f = null; var fs = document.getElementById('ins-form-salir'); if (fs) pintarEntrar(fs, null); return; }
    if (!f || !document.body.contains(f)) return;
    if (que === 'pedir') {
      ENT.correo = String((email && email.value) || '').trim().toLowerCase();
      avisoEntrar(''); ocupado(b, true, t('codigo.enviando'));
      pedirCodigo(ENT.correo).then(function () {
        ocupado(b, false); ENT.enviado = true;
        document.getElementById('ins-ent-paso1').hidden = true; document.getElementById('ins-ent-paso2').hidden = false;
        avisoEntrar(t('codigo.enviado', { C: ENT.correo }), true);
        if (num && num.focus) num.focus();
      }, function (x) { ocupado(b, false); avisoEntrar(mensaje(x)); });
      return;
    }
    if (que === 'buzon') {
      buzon(ENT.correo).then(function (ms) {
        var caja = document.getElementById('ins-ent-buzon');
        if (caja) caja.innerHTML = !ms ? '<p class="ins-ayuda">' + esc(t('codigo.sinBuzon')) + '</p>' : !ms.length ? '<p class="ins-ayuda">' + esc(t('codigo.buzonVacio')) + '</p>' :
          '<p class="ins-ayuda"><b>' + esc(ms[0].asunto) + '</b><br>' + esc(ms[0].texto).replace(/\n/g, '<br>') + '</p>';
      });
      return;
    }
    if (que === 'entrar') {
      avisoEntrar(''); ocupado(b, true, t('codigo.entrando'));
      entrarCodigo(ENT.correo, num && num.value).then(function () {
        ENT.f = null; ENT.enviado = false;
        avisar('');
        if (f.requestSubmit) f.requestSubmit(); else f.dispatchEvent(new Event('submit', { cancelable: true }));
      }, function (x) { ocupado(b, false); avisoEntrar(mensaje(x)); });
    }
  }
  raiz.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-entrar]');
    if (!b) return;
    if (ev.preventDefault) ev.preventDefault();
    entrarAccion(b.getAttribute('data-entrar'), b);
  });

  /* ---------- arrancar ---------- */

  document.addEventListener('click', function (ev) {
    var lg = ev.target.closest && ev.target.closest('[data-lang]');
    if (lg) { LANG = lg.getAttribute('data-lang'); guardado('ins_lang', LANG); if (EQ.guardar) EQ.guardar(); if (datos) pintar(); else cabecera(); return; }
    var ct = ev.target.closest && ev.target.closest('[data-copiar]');
    if (ct) { var tel = ct.getAttribute('data-copiar'); (navigator.clipboard ? navigator.clipboard.writeText(tel) : Promise.reject()).catch(function () {}); ct.textContent = t('general.copiado') + ': ' + tel; return; }
    var cp = ev.target.closest && ev.target.closest('#ins-copiar');
    if (cp) {
      var i = document.getElementById('ins-url'); i.select();
      (navigator.clipboard ? navigator.clipboard.writeText(i.value) : Promise.reject()).catch(function () { document.execCommand('copy'); });
      cp.textContent = t('general.copiado');
      return;
    }
    var mi = ev.target.closest && ev.target.closest('[data-interes]');
    if (mi) { // «Me interesa» del banco: marca o desmarca, sin salir (Javi: varios equipos, un solo formulario)
      var x = elegidos(), id = mi.getAttribute('data-interes'), c = mi.getAttribute('data-comp'), aviso = document.getElementById('ins-otra-comp');
      avisoOtraComp = !!(x.c && x.c !== c && x.ids.length);
      if (avisoOtraComp) x = { c: c, ids: [] };
      x.c = c;
      x.ids = x.ids.indexOf(id) >= 0 ? x.ids.filter(function (y) { return y !== id; }) : x.ids.concat(id);
      elegidos(x.ids.length ? x : null);
      pintarBanco2(parametros());
      var mismo = document.querySelector('[data-interes="' + id + '"]'); // con teclado, el foco sigue en el que ha tocado
      if (mismo && mismo.focus) mismo.focus({ preventScroll: true });
      return;
    }
    var cb = ev.target.closest && ev.target.closest('[data-cambiar]'); // T1217 · la liga y las noches se cambian en la portada, ya marcadas
    if (cb) { ir(''); alPaso(!ev.detail); return; }
    var ol = ev.target.closest && ev.target.closest('[data-otra-liga]'); // T1241 · «Cambiar»: salen todas las ligas
    if (ol) { var fs = ol.parentNode, mc = fs.querySelector('input:checked'); fs.classList.remove('solo-una'); ol.remove(); if (mc) mc.focus(); return; }
    var rc = ev.target.closest && ev.target.closest('[data-a-campo]');
    if (rc) { irACampo(rc.getAttribute('data-a-campo')); return; }
    var a = ev.target.closest && ev.target.closest('[data-ir]');
    if (!a || ev.metaKey || ev.ctrlKey) return;
    ev.preventDefault();
    ir(a.getAttribute('data-ir'));
  });
  window.addEventListener('popstate', function (ev) {
    if (EQ.atras && EQ.atras(ev.state)) return; // el botón de atrás del móvil, al paso anterior
    if (EQ.guardar) EQ.guardar();
    if (EQ.vuelve === 'rep') EQ.vuelve = '';
    pintar();
  });

  cabecera();
  marco(parametros());
  llamar('inscripcionesDatos').then(function (d) { datos = d; if (Number(d && d.edad_minima) > 0) EDAD_MIN = Number(d.edad_minima); pintar(); }).catch(function (e) {
    var m = String((e && e.message) || '');
    raiz.innerHTML = '<p class="ins-aviso">' + esc(/^PUBLICO: esta página todavía no está abierta/.test(m) ? t('general.noAbierta') : mensaje(e)) + '</p>' +
      '<button class="ins-boton secundario" type="button" data-recargar>' + esc(t('general.reintentar')) + '</button>';
    var r = raiz.querySelector('[data-recargar]'); // T0948: sin onclick en línea (la CSP de la página no lo deja)
    if (r) r.addEventListener('click', function () { location.reload(); });
  });
})();
