/*
 * Las direcciones de las webs de Konamigas · T1132 (de T1124) · web/konamigas/direcciones.js de utilo-apps
 *
 * La inscripción no está en el mismo sitio en todas partes, así que ningún enlace se escribe a mano:
 * - En el árbol de web/ (local, utilo-web) y en DEV, en konamigas/inscribir/.
 * - En app.konamigas.com, en /inscripciones/ (T0342): ahí un «../inscribir/» da 404.
 * T1135: el logo de la página de Ligas (KANBAN.logotipo o logo), igual: en app.konamigas.com la página está en /competiciones/ y el logotipo
 * en /konamigas/, así que «../logotipo.svg» da 404. Sale de la carpeta de este archivo, donde están los dos.
 * T1177 · Dos webs: la de jugadoras (portal, en la raíz) y la del staff (/staff/). La raíz, sin sesión, lleva a Competiciones: se
 * entra por entrar (?entrar). Quien vuelve de Google, sale o trae un enlace a una sección se queda.
 * T1199 · Su perfil (yo) también está en Competiciones; en la plataforma (perfil) quedan sus correos y sus avisos.
 * T1178 · Mi equipo (equipo) es la página del equipo en Competiciones; el perfil y los datos de cada una (perfil), en la plataforma.
 * Lo cargan la plataforma, la página pública de Ligas y, desde T1137, la inscripción (la cabecera común, cabecera.js), antes que lo suyo.
 */
(function () {
  'use strict';

  /** Desde la dirección de la plataforma, de la página de Ligas o de la inscripción: { inscripcion, ligas, equipo, portal, perfil, entrar, staff }, enteras. */
  function direcciones(href) {
    var raiz = new URL('./', href);
    raiz.pathname = raiz.pathname.replace(/\/(plataforma\/staff|staff|plataforma|competiciones|inscribir|inscripciones)\/$/, '/');
    var arbol = /\/konamigas\/$/.test(raiz.pathname), dev = /\/dev\/konamigas\/$/.test(raiz.pathname);
    var portal = new URL(arbol && !dev ? 'plataforma/' : './', raiz).href;
    return {
      inscripcion: new URL(arbol ? 'inscribir/' : 'inscripciones/', raiz).href,
      ligas: new URL('competiciones/', raiz).href,
      equipo: new URL('competiciones/#mi-equipo', raiz).href,
      yo: new URL('competiciones/#perfil', raiz).href,
      portal: portal,
      perfil: portal + '?s=perfil',
      entrar: portal + '?entrar',
      staff: portal + 'staff/'
    };
  }

  /* ---------- T1246 · el enlace de una liga, para el grupo de capitanas ---------- */

  // Las ligas con su miniatura de WhatsApp (herramientas/enlaces-konamigas.js hace sus páginas y sus imágenes); las demás, la general.
  var DIAS = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];
  var LIGAS = ['lunes', 'martes', 'miercoles', 'jueves'].reduce(function (r, d) { return r.concat(['oro', 'plata', 'bronce', 'senior-23'].map(function (n) { return d + '-' + n; })); }, []);
  var TEMAS = ['partidos', 'cambio', 'aplazado', 'resultados', 'clasificacion'];
  function llano(s) { return String(s == null ? '' : s).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
  /** Lo que dice el nombre de una liga: { dia (0, domingo), nivel, sede }. «SCS - L: ORO» y «Lunes: ORO» dicen lo mismo (T1191); null si es otro nombre. */
  function partesLiga(l) {
    var n = String(l.NOMBRE || l.ID).trim(), c = /^([A-ZÀ-Ý]{2,6}) - ([LMXJVSD])(?:\s*:\s*|\s+|$)(.*)$/.exec(n), d = DIAS.indexOf(llano(l.DIA_SEMANA));
    if (c) return { dia: d >= 0 ? d : 'DLMXJVS'.indexOf(c[2]), nivel: c[3], sede: c[1] };
    var m = /^(?:liga del )?(lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo)\s*[:,]?\s*(.*)$/i.exec(n);
    return m ? { dia: DIAS.indexOf(llano(m[1])), nivel: m[2], sede: '' } : null;
  }
  /** «lunes-oro», o '' si no tiene miniatura propia. comp: su competición; hermanas: las ligas de la temporada (si otra se llama igual en otro colegio, es la del colegio con más ligas). */
  function claveLiga(l, comp, hermanas) {
    var de = function (x, c) {
      var p = partesLiga(x), nombre = llano(c && (c.NOMBRE_COMERCIAL || c.NOMBRE)), k = p && (llano(p.nivel).trim() || (/senior/.test(nombre) && /\+\s?23/.test(nombre) ? 'senior-23' : ''));
      return k ? DIAS[p.dia] + '-' + k : '';
    };
    var k = de(l, comp), sede = function (x) { return (partesLiga(x) || {}).sede || ''; };
    var cuantas = function (s) { return (hermanas || []).filter(function (x) { return sede(x) === s; }).length; };
    return LIGAS.indexOf(k) < 0 || (hermanas || []).some(function (x) { return String(x.ID) !== String(l.ID) && de(x, comp) === k && cuantas(sede(x)) >= cuantas(sede(l)); }) ? '' : k;
  }
  /** El enlace de una liga y un tema: en app.konamigas.com, su página con miniatura; en local y en DEV, directo a Competiciones. */
  function enlaceLiga(href, clave, id, tema) {
    var ligas = direcciones(href).ligas, arbol = /\/konamigas\/competiciones\/$/.test(new URL(ligas).pathname);
    return arbol ? ligas + '#liga-' + (clave || id) + '-' + tema : ligas + (clave || 'liga') + '/' + tema + '/' + (clave ? '' : '?l=' + encodeURIComponent(id));
  }
  /** T1257 · El enlace de un partido, para WhatsApp: en app.konamigas.com, por la página de su liga, que tiene miniatura; en local y en DEV, directo. */
  function enlacePartido(href, clave, id) {
    var ligas = direcciones(href).ligas;
    return /\/konamigas\/competiciones\/$/.test(new URL(ligas).pathname) ? ligas + '#partido-' + id : ligas + (clave || 'liga') + '/partido/?p=' + encodeURIComponent(id);
  }
  /** «#liga-lunes-oro-cambio» → { liga, tema }; null si no es uno de estos. */
  function deEnlace(hash) { var x = /^#?liga-([\w-]+)-(\w+)$/.exec(String(hash || '')); return x && TEMAS.indexOf(x[2]) >= 0 ? { liga: x[1], tema: x[2] } : null; }

  /**
   * T1177 · Si en este dispositivo hay alguien dentro (la sesión de nucleo/acceso-supabase.js, la misma en las dos webs). En DEV,
   * cada pestaña lleva la suya; en local, la persona elegida.
   */
  function sesion(ruta, ls, ss) { return !!guardada(ruta, ls, ss); }
  /** T1217 · Esa sesión, para que la inscripción no le vuelva a pedir el código: { donde, correo, access_token, refresh_token, expires_at }; en local, { local: su correo }. */
  function guardada(ruta, ls, ss) {
    var clave = (/\/dev\/konamigas\//.test(ruta) ? 'dev-' : '') + 'konamigas-plataforma', dev = /\/dev-ramas?\//.test(ruta);
    var k = 'sb_' + clave + '_' + (dev ? 'dev' : 'prod');
    function hay(x, correo) {
      var s = null;
      try { s = JSON.parse(ls.getItem(x) || 'null'); } catch (e) { /* sin nada guardado que valga, como la primera vez */ }
      return s && s.refresh_token && (!correo || s.correo === correo) ? Object.assign({}, s, { donde: x }) : null;
    }
    try {
      var aqui = ls.getItem('local_sb_' + clave);
      if (aqui) return { local: aqui };
      var yo = dev ? ss.getItem(k + '_pestana') || '' : '';
      if (yo === '-') return null; // esta pestaña ha salido
      return yo ? hay(k + '_' + yo) || hay(k, yo) : hay(k);
    } catch (e) { return null; }
  }
  /** T1217 · La renueva la inscripción: se deja donde estaba (la llave de renovar sirve una vez) y, en DEV, también como última del dispositivo si era la suya. */
  function renovada(antes, s, ls) {
    var k = antes.donde.replace(/(_dev)_.+$/, '$1'), u = null;
    try {
      ls.setItem(antes.donde, JSON.stringify(s));
      if (k !== antes.donde) { u = JSON.parse(ls.getItem(k) || 'null'); if (u && u.correo === s.correo) ls.setItem(k, JSON.stringify(s)); }
    } catch (e) { /* el navegador no deja guardar: solo no se recuerda */ }
  }
  /** T1177 · Si la raíz se abre sin más (sin sesión y sin pedir nada en la dirección): va a Competiciones. */
  function aCompeticiones(search, hash, dentro) {
    var q = new URLSearchParams(String(search || '') + '&' + String(hash || '').replace(/^#/, ''));
    return !dentro && !['entrar', 'salir', 's', 'code', 'error', 'error_description'].some(function (x) { return q.has(x); });
  }

  /** Lo de la página de Ligas (KANBAN.inicio y KANBAN.pie, escritos como en web/): sus enlaces a la inscripción, a donde está,
   *  y su logo, a la carpeta de este archivo (aqui, su dirección). */
  function arreglar(k, href, aqui) {
    var ins = direcciones(href).inscripcion;
    function bien(u) { return String(u).replace(/^\.\.\/inscribir\//, ins); }
    if (k && k.inicio) k.inicio = bien(k.inicio);
    ['logo', 'logotipo'].forEach(function (c) {
      if (k && k[c] && aqui) k[c] = String(k[c]).replace(/^(\.\.\/)+(konamigas\/)?(?=(icono-|logotipo\.))/, new URL('./', aqui).href);
    });
    if (k && k.pie) k.pie = k.pie.map(function (x) { return [x[0], bien(x[1])]; });
    return k;
  }

  if (typeof module !== 'undefined' && module.exports) { module.exports = { enlacePartido: enlacePartido, direcciones: direcciones, arreglar: arreglar, sesion: sesion, guardada: guardada, renovada: renovada, aCompeticiones: aCompeticiones, partesLiga: partesLiga, claveLiga: claveLiga, enlaceLiga: enlaceLiga, deEnlace: deEnlace, LIGAS: LIGAS, TEMAS: TEMAS }; return; }
  var D = window.DIRECCIONES = direcciones(location.href);
  D.partesLiga = partesLiga; D.claveLiga = claveLiga; D.deEnlace = deEnlace;
  D.enlaceLiga = function (clave, id, tema) { return enlaceLiga(location.href, clave, id, tema); };
  D.enlacePartido = function (clave, id) { return enlacePartido(location.href, clave, id); };
  /** T1199 · Lo que ve una jugadora, para un socio que mira (competiciones/mio.js, ?ver=); de: la sección del staff a la que se vuelve. */
  D.mirar = function (jugadora, de) { return new URL('./', D.ligas).href + '?ver=' + encodeURIComponent(jugadora) + '&de=' + de + '#mi-equipo'; };
  /** Se mira cada vez: puede entrar o salir sin cambiar de página. */
  D.sesion = function () { try { return sesion(location.pathname, localStorage, sessionStorage); } catch (e) { return false; } };
  D.guardada = function () { try { return guardada(location.pathname, localStorage, sessionStorage); } catch (e) { return null; } };
  D.renovada = function (antes, s) { renovada(antes, s, localStorage); };
  /** T1178 · Se está entrando o saliendo: se mira aquí porque acceso-supabase.js limpia la dirección al cargarse. */
  D.viene = /[?&](code|error|error_description|salir)=?/.test(location.search);
  if (window.KANBAN && window.KANBAN.web === 'jugadoras' && aCompeticiones(location.search, location.hash, D.sesion())) {
    document.documentElement.style.visibility = 'hidden'; // que no se vea la entrada mientras se va
    location.replace(D.ligas);
  }
  var yo = typeof document !== 'undefined' && document.currentScript;
  arreglar(window.KANBAN, location.href, yo ? yo.src : '');
})();
