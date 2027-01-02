/*
 * El equipo de quien juega en Konamigas · T0338 (K7) · clientes/konamigas/modulos/miequipo de utilo-apps
 *
 * T1178 · Se ve en la página de su equipo de Competiciones (competiciones/mio.js); la sección del menú lleva a esa página. Aquí
 * queda lo que usa: el enlace de la inscripción de un equipo, y el teléfono y el WhatsApp de la capitana.
 * Prueba: herramientas/probar-miarea.js.
 */
(function () {
  'use strict';

  /** T1132 · Dónde está la inscripción (konamigas/direcciones.js); sin él, donde está en app.konamigas.com. */
  function inscripcion() { return (typeof window !== 'undefined' && window.DIRECCIONES && window.DIRECCIONES.inscripcion) || '/inscripciones/'; }
  /** El enlace de la inscripción de jugadoras con el equipo ya puesto (el de la capitana, T0335). */
  function enlace(e) { return inscripcion() + '?f=jugadora&c=' + encodeURIComponent(e.id_competicion || '') + '&e=' + encodeURIComponent(e.id); }
  /** El WhatsApp de un teléfono («+34 611…» → https://wa.me/34611…), o '' si no lo parece. */
  function whatsapp(tel) { var n = String(tel || '').replace(/\D/g, ''); return n.length >= 9 ? 'https://wa.me/' + (n.length === 9 ? '34' + n : n) : ''; }
  /** «611 00 00 01»: el teléfono para leerlo (sin el +34). */
  function telefono(tel) { var n = String(tel || '').replace(/[^\d+]/g, '').replace(/^\+34/, ''); return /^\d{9}$/.test(n) ? n.replace(/(\d{3})(\d{2})(\d{2})(\d{2})/, '$1 $2 $3 $4') : String(tel || ''); }

  var API = { enlace: enlace, whatsapp: whatsapp, telefono: telefono };
  if (typeof module !== 'undefined') module.exports = API;
  if (typeof window === 'undefined') return;
  window.MIEQUIPO = API;
  if (!window.UN) return;

  window.UN.registrar('MIEQUIPO', {
    abrir: function () { location.replace(window.DIRECCIONES.equipo); }
  });
})();
