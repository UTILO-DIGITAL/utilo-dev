/*
 * El catálogo dentro de la app de Marta · T1174 · «Volver», en la cabecera
 *
 * Abierto desde la app (martacanela.com/portal/catalogo/; en local y DEV, plataforma/catalogo/) lleva a donde estaba Marta, que
 * lo apunta ../en-marcha.js. En martacanela.com/catalogo/, el icono «Catálogo» que se instala aparte (el de las ferias sin
 * cobertura), no hay app detrás: sin «Volver».
 *   TELAS_EN_LA_APP: { desde(): '?s=marcas&ficha=M-001' o '', ficha(id de una marca): si se vino de esa ficha, volver() }
 */
(function () {
  'use strict';
  /** ¿Es una dirección del catálogo de dentro de la app? */
  function dentro(ruta) { return /\/(portal|plataforma)\/catalogo\/(index\.html)?$/.test(ruta); }
  /** Lo apuntado, si es una sección de la app que no sea el propio catálogo (nunca una dirección de fuera). */
  function limpia(de) { return /^\?/.test(de || '') && new URLSearchParams(de).get('s') !== 'catalogo' ? de : ''; }
  if (typeof window === 'undefined' || typeof document === 'undefined') { module.exports = { dentro: dentro, limpia: limpia }; return; }
  if (!dentro(location.pathname)) return;

  function desde() { try { return limpia(sessionStorage.getItem('telas_catalogo_desde')); } catch (e) { return ''; } }
  var cab = document.querySelector('.ca-cab'), a = document.createElement('a');
  a.className = 'ca-volver'; a.href = '../' + desde();
  a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg><span data-t="Volver">Volver</span>';
  cab.insertBefore(a, cab.firstChild);
  window.TELAS_EN_LA_APP = {
    desde: desde,
    ficha: function (id) { return !!id && new URLSearchParams(desde()).get('ficha') === String(id); },
    volver: function () { location.href = a.href; }
  };
})();
