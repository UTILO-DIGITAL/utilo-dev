/*
 * La mudanza de Telas a martacanela.com · T1149 · web/telas/mudanza.js de utilo-apps
 *
 * La app de Marta vive en su dominio (clientes/telas/config.json · dominio). Quien abre una dirección vieja de utilo.digital/telas/
 * (un enlace ya enviado, un favorito, la vuelta de Claude al conectarlo) va a la misma página de martacanela.com, con lo que traiga
 * detrás del «?» y del «#». En martacanela.com, en local y en DEV no hace nada. Lo cargan las seis páginas, antes que lo suyo.
 */
(function () {
  'use strict';
  var PAGINAS = { '': 'portal/', 'qr/': 'portal/qr/', 'claude/': 'portal/claude/', 'catalogo/': 'catalogo/', 'reunion/': 'reunion/', 'tela/': 'tela/' };

  /** La dirección nueva de una de utilo.digital/telas/plataforma/…, o '' si no hay que moverse. */
  function nueva(href) {
    var u = new URL(href), m = /^\/telas\/plataforma\/(.*?)(?:index\.html)?$/.exec(u.pathname);
    if (!/^(utilo\.digital|utilo-digital\.github\.io)$/.test(u.hostname) || !m || !PAGINAS.hasOwnProperty(m[1])) return '';
    return 'https://martacanela.com/' + PAGINAS[m[1]] + u.search + u.hash;
  }

  if (typeof module !== 'undefined' && module.exports) { module.exports = { nueva: nueva }; return; }
  var ir = nueva(location.href);
  if (ir) location.replace(ir);
})();
