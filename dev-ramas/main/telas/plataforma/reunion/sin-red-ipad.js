/*
 * Lo que guarda el iPad de la reunión para seguir sin conexión · T0802 · lo usa reunion.js
 *
 * - La última reunión: su llave, el catálogo y cuándo fue. Al recargar sin conexión se sigue con ella y, si se ha
 *   acabado o se ha olvidado el código, «Ver el catálogo» lo enseña hasta 7 días después (lo que dura una feria).
 * - Lo que mira el cliente que no ha llegado a la base, cada cosa con la llave de su reunión, su hora y una referencia para que
 *   repetir el envío no lo cuente dos veces.
 * - T1151 · Lo suyo: las telas que ha marcado («Me gusta») y lo último que ha abierto y buscado, con la llave de su reunión, para
 *   que siga ahí al recargar. Se borra al acabar y, sin conexión, con «Empezar de nuevo» (T1225).
 * Es lo mismo que ve cualquier marca (catalogo.datos()): nada de precios, proveedores ni notas. Ninguna sesión de nadie.
 */
(function () {
  'use strict';
  var REUNION = 'telas_ipad_reunion', COLA = 'telas_ipad_cola', SUYO = 'telas_ipad_suyo', DIAS = 7, HORAS = 12, MAXIMO = 3000;
  function leer(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function poner(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* el navegador no deja guardar: solo no se recuerda */ } }
  var mem = null; // la cola también en memoria: un navegador que no guarda la sigue mandando
  function cola() { return mem || (mem = leer(COLA) || []); }

  var S = {
    /** Al unirse. */
    unida: function (r) { poner(REUNION, { llave: r.llave, visto: Number(r.ensenaN) || 0, en: Date.now(), acabada: false, catalogo: r.catalogo }); },
    acabada: function (llave) { S.olvidar(); var g = leer(REUNION); if (g && g.llave === llave && !g.acabada) { g.acabada = true; poner(REUNION, g); } },
    /** La reunión de esa llave, si se puede seguir sin preguntarle a la base; si no, null. */
    seguir: function (llave) { var g = leer(REUNION); return g && g.catalogo && !g.acabada && !!llave && g.llave === llave && Date.now() - g.en < HORAS * 3600 * 1000 ? g : null; },
    /** El catálogo guardado, si aún vale para enseñarlo sin código; si no, null. */
    catalogo: function () { var g = leer(REUNION); return g && g.catalogo && Date.now() - g.en < DIAS * 24 * 3600 * 1000 ? g.catalogo : null; },
    /** Lo suyo en esta reunión: { gusta: { tela: cuándo }, vistas: [tela], busquedas: [texto] }; vacío si es de otra. T1173 · propuesta:
     *  la que le propone Marta y aún no ha abierto ni cerrado ({ tela, n }); visto: el número de la última que llegó.
     *  T1225 · nuevo: sin conexión han tocado «Empezar de nuevo» (puede ser ya otro cliente). */
    suyo: function (llave) {
      var g = leer(SUYO) || {}, v = g.llave === llave ? g : {};
      return { gusta: v.gusta || {}, vistas: v.vistas || [], busquedas: v.busquedas || [], propuesta: v.propuesta || null, visto: v.visto == null ? null : v.visto, nuevo: !!v.nuevo };
    },
    guardarSuyo: function (llave, x) { poner(SUYO, { llave: llave, gusta: x.gusta, vistas: x.vistas, busquedas: x.busquedas, propuesta: x.propuesta, visto: x.visto, nuevo: !!x.nuevo }); },
    olvidar: function () { try { localStorage.removeItem(SUYO); } catch (e) { /* sin almacenamiento, nada que quitar */ } },
    apuntar: function (llave, ev) {
      mem = cola().concat([Object.assign({}, ev, { llave: llave, en: Date.now(), ref: Date.now().toString(36) + Math.random().toString(36).slice(2, 10) })]).slice(-MAXIMO);
      poner(COLA, mem);
    },
    /** Lo siguiente que mandar: { llave, eventos, refs } de una sola reunión (50 como mucho), o null. */
    tanda: function () {
      var c = cola(); if (!c.length) return null;
      var van = c.filter(function (x) { return x.llave === c[0].llave; }).slice(0, 50), ya = Date.now();
      return { llave: c[0].llave, refs: van.map(function (x) { return x.ref; }), eventos: van.map(function (x) {
        var e = Object.assign({}, x, { hace: Math.max(0, ya - x.en) }); delete e.llave; delete e.en; return e;
      }) };
    },
    mandada: function (t) { mem = cola().filter(function (x) { return t.refs.indexOf(x.ref) < 0; }); poner(COLA, mem); }
  };
  if (typeof window !== 'undefined') window.TELAS_IPAD_SIN_RED = S;
  if (typeof module !== 'undefined') module.exports = S;
})();
