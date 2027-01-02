/*
 * El catálogo y la reunión, vistos desde la app · T1174 · web/telas/plataforma/en-marcha.js · va detrás del núcleo
 *
 * - Apunta dónde estaba Marta al tocar «Catálogo» (o «Empezar reunión» en una ficha), para que «Volver» la deje ahí
 *   (catalogo/en-la-app.js).
 * - Con una reunión en marcha en este navegador, una línea arriba de cada sección que devuelve a ella: salir a mirar algo no la
 *   corta. Sale de lo que guarda el catálogo (reunion-marta.js y sin-red-marta.js), solo para la cuenta que la empezó.
 */
(function () {
  'use strict';
  /** La reunión en marcha: { marca, empezada } o null. sala: el ID de la abierta; guardada: { correo, sala }, su última copia. */
  function enMarcha(sala, guardada, correo, ahora) {
    var s = guardada && guardada.sala;
    if (!sala || !s || s.id !== sala || s.acabada || !(Date.parse(s.caduca) > ahora)) return null;
    return String(guardada.correo || '') === String(correo || '').toLowerCase() ? { marca: s.marca || '', empezada: s.empezada } : null;
  }
  if (typeof window === 'undefined' || typeof document === 'undefined') { module.exports = { enMarcha: enMarcha }; return; }

  function texto(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function leer() {
    try {
      var UG = window.UG || {};
      return enMarcha(localStorage.getItem('telas_reunion_sala'), JSON.parse(localStorage.getItem('telas_sinred_sala') || 'null'), UG.correo && UG.correo(), Date.now());
    } catch (e) { return null; }
  }
  function pintar() {
    var panel = document.getElementById('sx-panel'), ya = document.getElementById('te-marcha'), r = panel && leer();
    if (!r) { if (ya) ya.remove(); return; }
    var h = '<p><b>Reunión' + (r.marca ? ' con ' + texto(r.marca) : '') + '</b><span class="u-nota">Sigue en marcha desde las ' +
      new Date(r.empezada).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }) + '</span></p><a class="u-btn" href="?s=catalogo" data-sx="CATALOGO">Volver a la reunión</a>';
    if (ya && ya.parentNode === panel) { if (ya.getAttribute('data-h') !== h) { ya.innerHTML = h; ya.setAttribute('data-h', h); } return; }
    if (ya) ya.remove();
    var d = document.createElement('div');
    d.id = 'te-marcha'; d.setAttribute('role', 'region'); d.setAttribute('aria-label', 'Reunión en marcha'); d.setAttribute('data-h', h); d.innerHTML = h;
    panel.insertBefore(d, panel.firstChild);
  }

  var st = document.createElement('style');
  st.textContent = '#te-marcha{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 16px;margin-bottom:12px;background:var(--color-bloque);border-radius:var(--radio)}' +
    '#te-marcha p{margin:0;min-width:0;overflow-wrap:anywhere}#te-marcha .u-nota{display:block}#te-marcha .u-btn{flex:none}';
  document.head.appendChild(st);

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-sx="CATALOGO"]');
    if (a) try { sessionStorage.setItem('telas_catalogo_desde', location.search); } catch (x) { /* el navegador no deja guardar: solo no se recuerda */ }
  }, true);
  // El marco se vuelve a pintar entero al entrar y al cambiar de persona.
  new MutationObserver(pintar).observe(document.body, { childList: true });
  window.addEventListener('storage', pintar);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) pintar(); });
  // «Atrás» desde el catálogo puede devolver la página tal como se dejó, a medio salir: se vuelve a cargar.
  window.addEventListener('pageshow', function (e) { if (e.persisted && document.querySelector('#n-sec [data-sale]')) location.reload(); });
  pintar();
})();
