/*
 * Las direcciones de las webs de Konamigas · T1132 (de T1124) · web/konamigas/direcciones.js de utilo-apps
 *
 * La inscripción no está en el mismo sitio en todas partes, así que ningún enlace se escribe a mano:
 * - En el árbol de web/ (local, utilo-web) y en DEV, en konamigas/inscribir/.
 * - En app.konamigas.com, en /inscripciones/ (T0342): ahí un «../inscribir/» da 404.
 * T1135: el logo de la página de Ligas (KANBAN.logotipo o logo), igual: en app.konamigas.com la página está en /competiciones/ y el logotipo
 * en /konamigas/, así que «../logotipo.svg» da 404. Sale de la carpeta de este archivo, donde están los dos.
 * Lo cargan la plataforma, la página pública de Ligas y, desde T1137, la inscripción (la cabecera común, cabecera.js), antes que lo suyo.
 */
(function () {
  'use strict';

  /** Desde la dirección de la plataforma, de la página de Ligas o de la inscripción: { inscripcion, ligas, portal }, enteras. */
  function direcciones(href) {
    var raiz = new URL('./', href);
    raiz.pathname = raiz.pathname.replace(/\/(plataforma|competiciones|inscribir|inscripciones)\/$/, '/');
    var arbol = /\/konamigas\/$/.test(raiz.pathname), dev = /\/dev\/konamigas\/$/.test(raiz.pathname);
    return {
      inscripcion: new URL(arbol ? 'inscribir/' : 'inscripciones/', raiz).href,
      ligas: new URL('competiciones/', raiz).href,
      portal: new URL(arbol && !dev ? 'plataforma/' : './', raiz).href
    };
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

  if (typeof module !== 'undefined' && module.exports) { module.exports = { direcciones: direcciones, arreglar: arreglar }; return; }
  window.DIRECCIONES = direcciones(location.href);
  var yo = typeof document !== 'undefined' && document.currentScript;
  arreglar(window.KANBAN, location.href, yo ? yo.src : '');
})();
