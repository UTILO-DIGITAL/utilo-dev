/*
 * Preparar la página para usarla sin conexión · T0802 · en el catálogo de Marta y en el iPad de la reunión
 *
 * Al abrirla con conexión, guarda en el aparato la página, las fotos de las telas (primero las de 640 px; las grandes, después) y
 * las plantillas de «En ambientes», con el service worker ../sin-red-sw.js. Cada vez solo baja lo que falta.
 *   TELAS_SIN_RED.preparar(datos del catálogo, alCambiar)   alCambiar({ fase: 'guardando'|'listo'|'faltan', hechas, total, en })
 *   TELAS_SIN_RED.preparar(null)                            solo la página (el iPad, antes de tener el código)
 * Donde no hay service worker (la web de cada rama en DEV, un navegador en privado) no hace nada.
 */
(function () {
  'use strict';
  var TANDA = 12;
  function mini(u) { return /\/storage\/v1\/object\/public\/.+-g\.\w+$/.test(u) ? u.replace(/-g\.(\w+)$/, '-m.$1') : u; }
  /** Las fotos del catálogo, sin repetir: { pequenas, grandes } (una de Drive no tiene grande aparte). */
  function fotosDe(datos) {
    var p = [], g = [];
    ((datos && datos.telas) || []).forEach(function (t) {
      if (!/^https?:/.test(t.foto || '')) return;
      var m = mini(t.foto);
      if (p.indexOf(m) < 0) p.push(m);
      if (m !== t.foto && g.indexOf(t.foto) < 0) g.push(t.foto);
    });
    return { pequenas: p, grandes: g };
  }
  if (typeof window === 'undefined' || typeof document === 'undefined') { module.exports = { fotosDe: fotosDe, mini: mini }; return; }

  var registro = null, turno = 0;

  function registrar() {
    if (registro) return registro;
    if (!navigator.serviceWorker || !window.caches) return Promise.reject(new Error('sin service worker'));
    registro = navigator.serviceWorker.register(new URL((/\/portal\/catalogo\//.test(location.pathname) ? '../' : '') + '../sin-red-sw.js', location.href).href, /* T1174: en martacanela.com está en la raíz */ { scope: './', updateViaCache: 'none' }).then(function (r) {
      if (r.active) return r;
      return new Promise(function (bien, mal) {
        var w = r.installing || r.waiting;
        w.addEventListener('statechange', function () { if (w.state === 'activated') bien(r); else if (w.state === 'redundant') mal(new Error('no se ha instalado')); });
        if (w.state === 'activated') bien(r);
      });
    });
    registro.catch(function () { registro = null; });
    return registro;
  }
  function pedir(m) {
    return registrar().then(function (r) {
      return new Promise(function (bien) {
        var c = new MessageChannel();
        c.port1.onmessage = function (e) { bien(e.data); };
        r.active.postMessage(m, [c.port2]);
      });
    });
  }
  /** Lo que la página ha cargado además de lo que dice su HTML (las letras, lo de los @import) y las plantillas de ambientes. */
  function extras() {
    var v = [], amb = window.NUCLEO_VISTAS && window.NUCLEO_VISTAS.ambientes, s = document.querySelector('script[src*="ambientes/ambientes.js"]');
    performance.getEntriesByType('resource').forEach(function (e) {
      var u = new URL(e.name);
      if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname) || (u.origin === location.origin && /\.css$/.test(u.pathname))) v.push(u.href);
    });
    if (amb && s) amb.calculos.AMBIENTES.forEach(function (a) { v.push(new URL('v-' + a.id + '.jpg', s.src).href); });
    return v.filter(function (x, i) { return v.indexOf(x) === i; });
  }
  /** Espera a que estén las letras (5 s como mucho): si no, la página guardada saldría con otras. */
  function letras() {
    if (!document.fonts) return Promise.resolve();
    var cargada = document.readyState === 'complete' ? Promise.resolve() : new Promise(function (bien) { window.addEventListener('load', bien); });
    return Promise.race([cargada.then(function () { return document.fonts.ready; }), new Promise(function (bien) { setTimeout(bien, 5000); })]);
  }
  /** Las direcciones por tandas; → las que no se han podido guardar. Para si empieza otra preparación. */
  function porTandas(urls, mio, alAvanzar) {
    var i = 0, mal = [];
    function sigue() {
      if (mio !== turno || i >= urls.length) return Promise.resolve(mal);
      var van = urls.slice(i, i + TANDA); i += TANDA;
      return pedir({ tipo: 'guardar', urls: van }).then(function (r) {
        mal = mal.concat(r.mal);
        if (alAvanzar) alAvanzar(Math.min(i, urls.length) - mal.length);
        if (r.mal.length === van.length) return mal.concat(urls.slice(i)); // la red se ha ido: ya seguirá al volver
        return sigue();
      });
    }
    return sigue();
  }
  function preparar(datos, alCambiar) {
    var mio = ++turno, f = fotosDe(datos), decir = function (x) { if (alCambiar && mio === turno) alCambiar(x); };
    var total = f.pequenas.length;
    if (datos && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () { /* el navegador decide cuánto la guarda */ });
    return registrar().then(function () {
      decir({ fase: 'guardando', hechas: 0, total: total });
      return letras();
    }).then(function () {
      return pedir({ tipo: 'pagina', extras: extras() });
    }).then(function (p) {
      return porTandas(f.pequenas, mio, function (n) { decir({ fase: 'guardando', hechas: n, total: total }); }).then(function (mal) {
        if (mio !== turno) return false;
        var listo = !p.mal.length && !mal.length;
        decir({ fase: listo ? 'listo' : 'faltan', hechas: total - mal.length, total: total, pagina: !p.mal.length, en: Date.now() });
        if (!datos || !listo) return listo;
        var ahorra = navigator.connection && navigator.connection.saveData;
        return (ahorra ? Promise.resolve([]) : porTandas(f.grandes, mio)).then(function () {
          return mio === turno ? pedir({ tipo: 'limpiar', urls: f.pequenas.concat(f.grandes) }) : null;
        }).then(function () { return true; });
      });
    }).catch(function () { return false; });
  }
  window.TELAS_SIN_RED = { preparar: preparar, fotosDe: fotosDe };
})();
