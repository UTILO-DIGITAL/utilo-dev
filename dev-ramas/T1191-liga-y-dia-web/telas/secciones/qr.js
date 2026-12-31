/*
 * QR para imprimir · Telas (T1174) · clientes/telas/modulos/qr5 de utilo-apps
 *
 * El botón al final de Perfil que abre, en la misma ventana, los QR del catálogo impreso (plataforma/qr/, T0807), que ya trae
 * su «‹ Perfil» para volver. Hasta T1174 iba dentro del Catálogo para marcas.
 */
(function () {
  'use strict';
  if (typeof window === 'undefined' || !window.UN) return;
  window.UN.registrar('QR', {
    abrir: function (el) {
      el.innerHTML = '<p class="u-nota" data-sale>Abriendo los QR…</p>';
      location.replace(new URL('qr/', location.href.replace(/[?#].*$/, '').replace(/[^/]*$/, '')).href);
    },
    cerrar: function () {}
  });
})();
