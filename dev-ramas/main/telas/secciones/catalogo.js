/*
 * Catálogo para marcas · Telas (T0686) · clientes/telas/modulos/catalogo de utilo-apps
 *
 * Lleva a la página del catálogo, la que Marta enseña a una marca. Va aparte de la app a propósito: sin menú y sin nada
 * confidencial.
 * - T1174 · En la app sobre Supabase está en el menú y se abre en la misma ventana (plataforma/catalogo/, dentro del ámbito de
 *   la app instalada), con «Volver» a donde estaba Marta (en-marcha.js lo apunta). Con ?marca=M-001 («Empezar reunión» de la
 *   ficha de una marca), ya pregunta por la reunión con ella y «Volver» lleva a esa ficha.
 * - En la app del Excel, el botón al final de Perfil: se abre en otra pestaña.
 */
(function () {
  'use strict';
  if (typeof window === 'undefined' || !window.UN) return;
  window.UN.registrar('CATALOGO', {
    abrir: function (el) {
      // La página está junto a la app (telas/index.html → telas/catalogo/), también en DEV y en local.
      var aqui = location.href.replace(/[?#].*$/, '').replace(/[^/]*$/, ''), url = new URL('catalogo/', aqui).href;
      if ((window.UG || {}).supabase) return enLaVentana(el, url);
      el.innerHTML = '<p class="u-nota n-ayuda">Tus telas para enseñar a una marca: foto, composición, ancho y peso. Sin costes, proveedores, precios ni otras marcas, y sin el menú de la app.</p>' +
        '<p><a class="u-btn" href="' + url + '" target="_blank" rel="noopener">Abrir el catálogo</a></p>' +
        '<p class="u-nota">Para tenerlo a mano en una reunión, ábrelo en el móvil o la tablet y guárdalo en la pantalla de inicio.</p>';
    },
    cerrar: function () {}
  });

  function enLaVentana(el, url) {
    var marca = new URLSearchParams(location.search).get('marca') || '', de = '', ficha = 'ficha=' + encodeURIComponent(marca);
    el.innerHTML = '<p class="u-nota" data-sale>Abriendo el catálogo…</p>';
    if (marca) {
      try {
        de = sessionStorage.getItem('telas_catalogo_desde') || '';
        if (de.split(/[?&]/).indexOf(ficha) < 0) sessionStorage.setItem('telas_catalogo_desde', '?s=marcas&' + ficha);
      } catch (e) { /* el navegador no deja guardar: solo no se recuerda */ }
    }
    // Cambia esta entrada del historial: con «atrás» se vuelve a la sección de antes, no aquí (que volvería a abrirlo).
    var ir = function () { location.replace(url + (marca ? '?marca=' + encodeURIComponent(marca) : '')); };
    if (navigator.onLine !== false || !navigator.serviceWorker) return ir();
    // Sin conexión solo se abre si está guardado en este aparato (T0802).
    navigator.serviceWorker.getRegistration(url).then(function (r) {
      if (r && r.active && r.scope === url) return ir();
      el.innerHTML = '<p>No hay conexión y el catálogo aún no está guardado en este aparato.</p><p class="u-nota">Ábrelo una vez con wifi y espera a «Listo para usar sin conexión».</p>';
    }, ir);
  }
})();
