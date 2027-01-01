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
      try { s = JSON.parse(ls.getItem(x) || 'null'); } catch (e) {}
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
    } catch (e) {}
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

  if (typeof module !== 'undefined' && module.exports) { module.exports = { direcciones: direcciones, arreglar: arreglar, sesion: sesion, guardada: guardada, renovada: renovada, aCompeticiones: aCompeticiones }; return; }
  var D = window.DIRECCIONES = direcciones(location.href);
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
