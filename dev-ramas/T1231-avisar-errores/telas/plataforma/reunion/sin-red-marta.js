/*
 * La reunión sin conexión, en el Mac de Marta · T0802 · va detrás de acceso-supabase.js y antes de catalogo.js
 *
 * Se pone entre la página y la base (UG.seccion) para lo del catálogo y la reunión; así catalogo.js no cambia:
 * - El catálogo y las marcas: los de la base, y una copia en este navegador (solo para la cuenta que los pidió); sin conexión,
 *   la copia.
 * - La reunión abierta: su última copia, para seguir al recargar. Si se empieza sin conexión nace aquí, con su ID y su hora, y se
 *   crea en la base al volver (reunion_empezar la acepta tarde y repetida).
 * - Las que se acaban sin conexión esperan en una cola y suben solas, en orden y cada una a su marca con su hora: al volver la
 *   conexión, cada 10 s y al abrir el catálogo. Si una falla por otra cosa, se dice y no para a las demás.
 * La cola lleva la cuenta de quien las hizo y sigue ahí aunque se cierre la sesión: suben cuando esa cuenta vuelve a entrar.
 *
 *   TELAS_REUNION_SIN_RED: sinRed(), contacto() (cuándo contestó la base por última vez, en su reloj), esRed(error), esNueva(id),
 *   luego(reunión) (a la cola), olvidar(id), oir(f)
 */
(function () {
  'use strict';
  var DIA = 24 * 3600 * 1000;
  function dos(n) { return (n < 10 ? '0' : '') + n; }
  function hora(ms) { var d = new Date(ms); return d.getHours() + ':' + dos(d.getMinutes()); }
  function lista(v) { return v.length < 2 ? v.join('') : v.slice(0, -1).join(', ') + ' y ' + v[v.length - 1]; }
  function esRed(e) { return /No hay conexión|Failed to fetch|NetworkError|Load failed/i.test(String((e && e.message) || e || '')); }
  /** «hoy a las 9:40», «ayer a las 18:05», «el 24 de diciembre a las 9:40». */
  function cuando(ms, ahora) {
    var d = new Date(ms), a = new Date(ahora), dias = Math.round((new Date(a.getFullYear(), a.getMonth(), a.getDate()) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / DIA);
    return (dias <= 0 ? 'hoy' : dias === 1 ? 'ayer' : 'el ' + d.toLocaleDateString('es-ES', { day: 'numeric', month: 'long' })) + ' a las ' + hora(ms);
  }
  /** La línea bajo la cabecera del catálogo. */
  function textoEstado(e, ahora) {
    if (!e) return '';
    var fotos = e.total ? ', con todas las fotos' : '';
    if (e.fase === 'listo') return 'Listo para usar sin conexión. Guardado ' + cuando(e.en, ahora) + fotos + '.';
    if (e.fase === 'guardando') return 'Guardando el catálogo para usarlo sin conexión' + (e.total ? ': ' + e.hechas + ' de ' + e.total + ' fotos' : '') + '.';
    var n = e.total - e.hechas;
    if (!e.pagina) return 'Aún no está listo para usar sin conexión. Vuelve a abrirlo con buena conexión.';
    return (n === 1 ? 'Falta 1 foto' : 'Faltan ' + n + ' fotos') + ' para usarlo entero sin conexión. Vuelve a abrirlo con buena conexión.';
  }
  function deQuien(r) { return (r.cierre && r.cierre.marca) || r.marca || 'sin marca'; }
  /** Las que se ven en la cola: las que van a una marca o llevan apuntes (acabada sin guardar, no hay nada que esperar). */
  function visibles(cola) { return cola.filter(function (r) { return r.cierre ? r.cierre.tipo === 'guardar' : r.apuntes.length; }); }
  function textoCola(cola) {
    var v = visibles(cola), bien = v.filter(function (r) { return !r.error; }), mal = v.filter(function (r) { return r.error; });
    return [bien.length ? bien.length + (bien.length === 1 ? ' reunión' : ' reuniones') + ' por subir (' + bien.map(function (r) { return deQuien(r) + ', ' + hora(r.empezada); }).join('; ') +
      '). ' + (bien.length === 1 ? 'Se sube sola' : 'Se suben solas') + ' al volver la conexión.' : '']
      .concat(mal.map(function (r) { return 'La reunión con ' + deQuien(r) + ' de las ' + hora(r.empezada) + ' no se ha podido subir: ' + r.error.replace(/\.?$/, '.') + ' Sigue guardada en este Mac.'; })).filter(Boolean).join(' ');
  }
  function textoSubidas(subidas) {
    var v = subidas.filter(function (r) { return r.cierre && r.cierre.tipo === 'guardar'; });
    return !v.length ? '' : v.length === 1 ? 'Reunión guardada: ' + deQuien(v[0]) + '.' : v.length + ' reuniones guardadas: ' + lista(v.map(deQuien)) + '.';
  }
  /** Una reunión empezada aquí, con la forma de reunion.ver(). */
  function salaNueva(id, marca, ms) {
    return { id: id, codigo: '', idMarca: marca ? marca.id : '', marca: marca ? marca.nombre : '', empezada: new Date(ms).toISOString(), caduca: new Date(ms + DIA / 2).toISOString(),
      acabada: null, repasada: null, unido: null, ensena: '', ensenaN: 0, ahora: new Date(ms).toISOString(), eventos: [], apuntes: [] };
  }

  var T = { esRed: esRed, cuando: cuando, textoEstado: textoEstado, textoCola: textoCola, textoSubidas: textoSubidas, salaNueva: salaNueva };
  if (typeof window === 'undefined' || typeof document === 'undefined') { module.exports = T; return; }

  /* ======================= la página ======================= */

  var C = window.KANBAN || {}, UG = window.UG;
  if (!UG || !UG.supabase) return;
  var CLAVE = 'nucleo_' + (C.clave || 'telas'), base = UG.seccion;
  var K = { catalogo: 'telas_sinred_catalogo', marcas: 'telas_sinred_marcas', sala: 'telas_sinred_sala', cola: 'telas_sinred_cola', reloj: 'telas_sinred_reloj', listo: 'telas_sinred_listo' };
  function leer(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function poner(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function yo() { return String((UG.correo && UG.correo()) || '').toLowerCase(); }

  var oyentes = [], corte = navigator.onLine === false, ultimo = 0, subiendo = null, subidas = [], probadas = {};
  function avisar() { pintar(); oyentes.forEach(function (f) { f(); }); }
  function desfase() { return Number(leer(K.reloj)) || 0; }
  function ahora() { return Date.now() + desfase(); } // el reloj de la base
  function hayRed() { ultimo = ahora(); if (corte) { corte = false; avisar(); } }
  function sinRed() { if (!corte) { corte = true; avisar(); } }

  /** Llama a la base; si no contesta en «tope» ms, cuenta como sin conexión (todo lo que se manda se puede repetir). */
  function pedir(fn, args, tope) {
    var p = base(C.api, { fn: fn, args: [args || {}] }, CLAVE), t = null;
    p.then(hayRed, function (e) { if (!esRed(e)) hayRed(); });
    return Promise.race([p, new Promise(function (bien, mal) { t = setTimeout(function () { mal(new Error('No hay conexión: la base no contesta.')); }, tope || 8000); })])
      .then(function (r) { clearTimeout(t); return r; }, function (e) { clearTimeout(t); if (esRed(e)) sinRed(); throw e; });
  }
  /** De la base, con copia para cuando no haya conexión. */
  function conCopia(fn, k) {
    return function (a) {
      return pedir(fn, a).then(function (r) { poner(k, { correo: yo(), datos: r }); return r; }, function (e) {
        var g = leer(k);
        if (esRed(e) && g && g.correo === yo()) return g.datos;
        throw e;
      });
    };
  }

  /* ---------- la reunión abierta ---------- */

  function abierta(id) { var g = leer(K.sala); return g && g.sala && g.sala.id === id && g.correo === yo() ? g : null; }
  function recordar(s, nueva) {
    if (!s || !s.id) return s;
    var suyo = Date.parse(s.ahora);
    if (!nueva && suyo) poner(K.reloj, suyo - Date.now());
    var c = Object.assign({}, s, { eventos: (s.eventos || []).slice(-1500) }); delete c.desfase;
    poner(K.sala, { correo: yo(), nueva: !!nueva, sala: c });
    return s;
  }
  function copia(g) { return Object.assign({}, g.sala, { ahora: new Date(ahora()).toISOString() }); }
  /** Crea en la base la que se empezó aquí. */
  function crear(g) {
    return pedir('reunion_empezar', { la_marca: g.sala.idMarca || null, el_id: g.sala.id, la_hora: g.sala.empezada }).then(function (s) {
      return abierta(s.id) ? recordar(s) : s;
    });
  }
  function yaCreada(id) { var g = abierta(id); return g && g.nueva ? crear(g) : Promise.resolve(null); }

  var MIAS = {
    catalogo_telas: conCopia('catalogo_telas', K.catalogo),
    reunion_marcas: conCopia('reunion_marcas', K.marcas),
    reunion_empezar: function (a) {
      var id = crypto.randomUUID(), ms = ahora();
      subidas = [];
      return pedir('reunion_empezar', { la_marca: a.la_marca || null, el_id: id }).then(function (s) { return recordar(s); }, function (e) {
        if (!esRed(e)) throw e;
        var m = ((leer(K.marcas) || {}).datos || []).filter(function (x) { return x.id === a.la_marca; })[0];
        var s = salaNueva(id, m, ms);
        recordar(s, true);
        return Object.assign({}, s, { ahora: new Date(ahora()).toISOString() });
      });
    },
    reunion_ver: function (a) {
      var g = abierta(a.la_sala);
      return (g && g.nueva ? crear(g) : pedir('reunion_ver', a).then(function (s) { return recordar(s); })).catch(function (e) {
        var x = abierta(a.la_sala);
        if (esRed(e) && x) return copia(x);
        throw e;
      });
    },
    reunion_apuntar: function (a) { return yaCreada(a.la_sala).then(function () { return pedir('reunion_apuntar', a, 12000); }); },
    reunion_guardar: function (a) { return yaCreada(a.la_sala).then(function () { return pedir('reunion_guardar', a, 12000); }); },
    reunion_acabar: function (a) { return yaCreada(a.la_sala).then(function () { return pedir('reunion_acabar', a, 12000); }); },
    reunion_ensenar: function (a) { return pedir('reunion_ensenar', a); },
    reunion_dejar_entrar: function (a) { return pedir('reunion_dejar_entrar', a).then(function (s) { return recordar(s); }); }, // T1225
    // Lo que está en la cola no se ofrece para repasar: ya se repasó.
    reunion_pendiente: function (a) {
      return subir().then(function () { return pedir('reunion_pendiente', a); }).then(function (s) {
        return s && cola().some(function (r) { return r.id === s.id && !r.error; }) ? null : s;
      });
    }
  };
  UG.seccion = function (api, cuerpo, clave) {
    var f = cuerpo && MIAS.hasOwnProperty(cuerpo.fn) && MIAS[cuerpo.fn];
    return f ? f((cuerpo.args || [])[0] || {}) : base(api, cuerpo, clave);
  };

  /* ---------- la cola ---------- */

  function cola() { return leer(K.cola) || []; }
  function mias() { return cola().filter(function (r) { return r.correo === yo(); }); }
  function cambiar(id, x) { poner(K.cola, cola().map(function (r) { return r.id === id ? Object.assign(r, x) : r; })); }
  /**
   * Deja una reunión en la cola. r: { id, idMarca, marca, empezada, apuntes: [...], cierre: { tipo: 'guardar'|'acabar', idMarca,
   * marca, texto, tareas } | null (solo sus apuntes: la base la ofrecerá para repasar) }. → false si el navegador no la guarda.
   */
  function luego(r) {
    var g = abierta(r.id), antes = cola().filter(function (x) { return x.id === r.id; })[0];
    if (antes && antes.cierre && !r.cierre) return true; // ya estaba, cerrada y con todo
    var x = { id: r.id, correo: yo(), nueva: !!(g ? g.nueva : antes && antes.nueva), idMarca: r.idMarca || '', marca: r.marca || '', empezada: Date.parse(r.empezada), apuntes: r.apuntes || [], cierre: r.cierre || null };
    if (x.cierre) x.cierre.hora = new Date(ahora()).toISOString();
    if (!poner(K.cola, cola().filter(function (y) { return y.id !== r.id; }).concat([x]))) return false;
    olvidar(r.id); pintar();
    return true;
  }
  function olvidar(id) { if (abierta(id)) poner(K.sala, null); }

  function subirUna(r) {
    var p = r.nueva ? pedir('reunion_empezar', { la_marca: r.idMarca || null, el_id: r.id, la_hora: new Date(r.empezada).toISOString() }).then(function () { cambiar(r.id, { nueva: false }); }) : Promise.resolve();
    for (var i = 0; i < r.apuntes.length; i += 200) (function (van) {
      p = p.then(function () { return pedir('reunion_apuntar', { la_sala: r.id, los_apuntes: van }, 12000); })
        .catch(function (e) { if (!/ya está guardada/.test(e.message)) throw e; }); // un envío repetido
    })(r.apuntes.slice(i, i + 200));
    var c = r.cierre;
    return p.then(function () {
      if (!c) return null;
      if (c.tipo === 'acabar') return pedir('reunion_acabar', { la_sala: r.id, la_hora: c.hora }, 12000);
      return pedir('reunion_guardar', { la_sala: r.id, la_marca: c.idMarca, el_texto: c.texto, las_tareas: c.tareas, la_hora: c.hora }, 12000);
    });
  }
  /** Sube lo que espera, en orden. Nunca falla: lo que no sube, sigue en la cola. */
  function subir() {
    if (subiendo) return subiendo;
    if (!mias().length || !UG.tieneSesion()) return Promise.resolve();
    var nuevas = [];
    function sigue() {
      var r = mias().filter(function (x) { return !probadas[x.id]; })[0];
      if (!r) return null;
      return subirUna(r).then(function () {
        poner(K.cola, cola().filter(function (x) { return x.id !== r.id; }));
        nuevas.push(r);
        return sigue();
      }, function (e) {
        if (esRed(e) || !UG.tieneSesion()) return null;
        probadas[r.id] = true; cambiar(r.id, { error: String(e.message || 'no se sabe por qué').replace(/^[A-Z]+:\s*/, '') }); // se vuelve a probar al abrir el catálogo
        return sigue();
      });
    }
    var todo = function () { return Promise.resolve(sigue()); };
    // Con dos pestañas abiertas, sube una sola.
    subiendo = (navigator.locks ? navigator.locks.request('telas_sinred_cola', { ifAvailable: true }, function (l) { return l ? todo() : null; }) : todo())
      .catch(function () { /* sigue en la cola y se vuelve a probar */ }).then(function () { subiendo = null; if (nuevas.length) subidas = subidas.concat(nuevas); pintar(); });
    return subiendo;
  }

  /* ---------- lo que se ve ---------- */

  var listo = leer(K.listo);
  function linea(id, clase, texto) {
    var cab = document.querySelector('.ca-cab'), n = document.getElementById(id);
    if (!cab || !window.CATALOGO || !window.CATALOGO.datos()) return;
    if (!texto) { if (n) n.remove(); return; }
    if (!n) { n = document.createElement('p'); n.id = id; n.className = clase; if (id === 'sr-cola') n.setAttribute('role', 'status'); cab.appendChild(n); }
    if (n.textContent !== texto) n.textContent = texto;
  }
  function pintar() {
    linea('sr-cola', 'sr-cola', textoCola(mias()) || textoSubidas(subidas));
    linea('sr-estado', 'ca-nota sr-estado', textoEstado(listo, Date.now()));
  }
  function preparar() {
    if (!window.TELAS_SIN_RED || corte) return;
    window.TELAS_SIN_RED.preparar(window.CATALOGO.datos(), function (e) {
      // Mientras se pone al día, si ya estaba listo lo sigue estando.
      if (e.fase !== 'guardando' || !listo || listo.fase !== 'listo') { listo = e; if (e.fase !== 'guardando') poner(K.listo, e); }
      pintar();
    });
  }
  document.addEventListener('DOMContentLoaded', function () {
    var CAT = window.CATALOGO; if (!CAT) return;
    if (!UG.tieneSesion()) { poner(K.catalogo, null); poner(K.marcas, null); return; } // sin sesión, sin copias; la cola sigue
    var hecho = false, cargado = function () { if (hecho) return; hecho = true; pintar(); preparar(); if (!corte) MIAS.reunion_marcas({}).catch(function () { /* se queda la copia que había */ }); };
    CAT.oir(function (ev) { if (ev === 'cargado') cargado(); });
    if (CAT.datos()) cargado();
    setInterval(function () { if (mias().length) subir(); }, 10000);
    setInterval(pintar, 60000); // «hoy» pasa a «ayer»
    window.addEventListener('offline', sinRed);
    window.addEventListener('online', function () {
      subir().then(function () { if (hecho && (!listo || listo.fase !== 'listo')) { if (corte) MIAS.reunion_marcas({}).then(preparar, function () {}); else preparar(); } });
    });
  });

  window.TELAS_REUNION_SIN_RED = Object.assign(T, {
    sinRed: function () { return corte; }, contacto: function () { return ultimo; }, esNueva: function (id) { var g = abierta(id); return !!(g && g.nueva); },
    luego: luego, olvidar: olvidar, oir: function (f) { oyentes.push(f); }
  });
})();
