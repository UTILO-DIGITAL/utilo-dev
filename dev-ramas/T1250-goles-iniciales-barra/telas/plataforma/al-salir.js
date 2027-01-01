/*
 * Al cerrar la sesión de Telas · T1223 · va detrás de acceso-supabase.js y antes de nucleo.js
 *
 * Al salir se borra del dispositivo lo de la reunión (el catálogo, las marcas, la sala, las notas y los precios: «alSalir» de
 * clientes/telas/plataforma/config.json). Lo apuntado que aún no ha subido se perdería: antes pasa a la cola de sin-red-marta.js, que
 * lleva la cuenta de quien lo hizo y solo sube cuando esa cuenta vuelve a entrar.
 */
(function () {
  'use strict';
  var SALA = 'telas_sinred_sala', COLA = 'telas_sinred_cola', APUNTES = 'telas_reunion_apuntes';
  /** La cola con lo que quedaba sin subir, o null si no hay nada que añadir. g: la sala guardada; ap: { sala, cola: { id: apunte } }. */
  function conLoPendiente(g, ap, cola, correo, ahora) {
    var xs = ap && ap.sala && ap.cola ? Object.keys(ap.cola).map(function (k) { return ap.cola[k]; }) : [];
    if (!xs.length || !correo) return null;
    var s = g && g.sala && g.sala.id === ap.sala ? g.sala : null;
    if (s && g.correo !== correo) return null; // de otra cuenta: no se apunta a nombre de esta
    cola = cola || [];
    if (cola.some(function (r) { return r.id === ap.sala; })) return null; // ya espera en la cola
    return cola.concat([{ id: ap.sala, correo: correo, nueva: !!(s && g.nueva), idMarca: (s && s.idMarca) || '', marca: (s && s.marca) || '',
      empezada: (s && Date.parse(s.empezada)) || ahora, apuntes: xs, cierre: null }]);
  }
  if (typeof window === 'undefined' || typeof document === 'undefined') { module.exports = { conLoPendiente: conLoPendiente }; return; }
  if (!window.UG || !window.UG.supabase) return;
  function leer(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  window.UG.antesDeSalir = function (correo) {
    var c = conLoPendiente(leer(SALA), leer(APUNTES), leer(COLA), String(correo || '').toLowerCase(), Date.now());
    if (c) localStorage.setItem(COLA, JSON.stringify(c)); // si no cabe, falla aquí y los apuntes se quedan donde estaban
    localStorage.removeItem(APUNTES);
  };
})();
