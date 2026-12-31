/*
 * Las dos webs de Konamigas · T1177 · web/konamigas/webs.js de utilo-apps
 *
 * La plataforma es una (el mismo montaje.js, la misma base y la misma sesión) y se abre en dos direcciones, cada una con su icono
 * (maqueta aprobada por Javi el 29/12/2026: https://claude.ai/artifact/D48Ai7w8e6GJbCH5k5RHfS). Cuál es lo dice KANBAN.web:
 * - 'jugadoras' (la dirección principal): lo de quien juega y, en su menú, Competiciones e Inscripciones.
 * - 'staff' (/staff/): lo de árbitros, gestores y socias, con el menú de su papel (nucleo.menu) y nada de jugadora.
 * Cada una entra solo con los papeles suyos: quien juega y trabaja ve en cada web lo de esa, como si no hiciera lo otro. No es un
 * permiso (eso lo dice la base): es qué se enseña en cada sitio.
 *
 * T1178 · Lo de quien juega está en la página de su equipo de Competiciones: aquí solo queda su Perfil. Quien entra en la de jugadoras
 * va a su equipo (DIRECCIONES.equipo), y con «?s=perfil» se queda. Ligas es del staff: para quien juega, Competiciones.
 *
 * Quien no tiene nada en esta web ve un botón a la suya. Va sola, sin pantalla, en dos casos: un enlace a una sección que solo
 * está en la otra (los que ya se han mandado) y el icono que el staff ya tenía en el móvil, que abre la de jugadoras.
 *
 * Va después de nucleo/acceso-supabase.js y antes de nucleo/nucleo.js. Prueba: herramientas/probar-webs-konamigas.js.
 */
(function (raiz) {
  'use strict';
  var JUEGA = ['capitana', 'jugadora'];
  var ENLACES = { MIEQUIPO: 'equipo', COMPETICIONES: 'ligas', INSCRIPCIONES: 'inscripcion' }; // sección del menú → DIRECCIONES
  var MENU = ['MIEQUIPO', 'COMPETICIONES', 'INSCRIPCIONES'], DE_EQUIPO = ['MIAREA', 'MIEQUIPO'];
  var T = {
    es: { soloStaff: 'Esta web es para el staff', tuya: 'Lo tuyo está en la web de jugadoras: tu equipo, tus partidos y tus datos.', aJugadoras: 'Ir a Konamigas',
      noJuegas: 'No juegas en ningún equipo', eresStaff: 'Si arbitras o llevas ligas, lo tuyo está en Konamigas Staff.', aStaff: 'Ir a Konamigas Staff', inscribir: 'Inscribirme en un equipo', otro: 'Entrar con otro correo' },
    ca: { soloStaff: 'Aquest web és per a l\'staff', tuya: 'El que és teu és al web de jugadores: el teu equip, els teus partits i les teves dades.', aJugadoras: 'Ves a Konamigas',
      noJuegas: 'No jugues en cap equip', eresStaff: 'Si arbitres o portes lligues, el que és teu és a Konamigas Staff.', aStaff: 'Ves a Konamigas Staff', inscribir: 'Inscriu-me en un equip', otro: 'Entra amb un altre correu' },
    en: { soloStaff: 'This site is for staff', tuya: 'Your things are on the players\' site: your team, your matches and your details.', aJugadoras: 'Go to Konamigas',
      noJuegas: 'You don\'t play in any team', eresStaff: 'If you referee or run leagues, your things are on Konamigas Staff.', aStaff: 'Go to Konamigas Staff', inscribir: 'Join a team', otro: 'Log in with another email' }
  };

  /** Los papeles que cuentan en esa web. */
  function suyos(roles, web) { return (roles || []).filter(function (r) { return (JUEGA.indexOf(r.rol) >= 0) === (web === 'jugadoras'); }); }
  function otraDe(web) { return web === 'staff' ? 'jugadoras' : 'staff'; }

  /** Si con esos papeles se ve la sección (como seccionesDe de acceso-supabase.js). */
  function ve(secciones, roles, id) {
    var mios = roles.map(function (r) { return r.rol; }), admin = mios.indexOf('admin') >= 0;
    return mios.length > 0 && (secciones || []).some(function (s) {
      return s.id === id && ((admin && !s.soloSuRol) || s.perfiles === 'todos' || (Array.isArray(s.perfiles) && s.perfiles.some(function (p) { return mios.indexOf(p) >= 0; })));
    });
  }

  /**
   * Qué hacer al entrar en esa web: 'entrar'; 'ir', a la otra sin preguntar; o 'pantalla', la de quien se ha equivocado.
   * o: { web, roles (todos los suyos), secciones (las del montaje), pide (la sección de ?s=, en mayúsculas), instalada }
   */
  function destino(o) {
    var aqui = suyos(o.roles, o.web), alli = suyos(o.roles, otraDe(o.web));
    if (!alli.length) return 'entrar'; // sin ningún papel, lo dice la entrada de siempre
    if (o.pide && !ve(o.secciones, aqui, o.pide) && ve(o.secciones, alli, o.pide)) return 'ir';
    if (aqui.length) return 'entrar';
    return o.web === 'jugadoras' && o.instalada ? 'ir' : 'pantalla';
  }

  /** T1178 · En la de jugadoras, a dónde va quien juega en lugar de quedarse aquí (DIRECCIONES), o '' si pide su perfil. */
  function aDonde(pide) { return pide === 'PERFIL' ? '' : pide === 'LIGAS' ? 'ligas' : ENLACES[pide] || 'equipo'; }

  /** Si lo guardado en el dispositivo (nucleo_<clave>, que es de las dos webs) es de esta: si no, no se pinta. */
  function esDeEsta(guardada, web) {
    var ids = ((guardada && guardada.secciones) || []).map(function (s) { return s.id; });
    return web === 'staff' ? !ids.some(function (i) { return DE_EQUIPO.indexOf(i) >= 0; })
      : ids.indexOf('MIAREA') >= 0 && ids.every(function (i) { return MENU.indexOf(i) >= 0 || i === 'MIAREA' || i === 'PERFIL'; });
  }

  function texto(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  /** La pantalla de quien no tiene nada en esta web. D: DIRECCIONES. */
  function htmlEquivocada(web, idioma, D) {
    var t = T[idioma] || T.es, staff = web === 'staff';
    return '<div class="kz-caja" id="kn-otra-web"><h1>' + texto(staff ? t.soloStaff : t.noJuegas) + '</h1><p>' + texto(staff ? t.tuya : t.eresStaff) + '</p>' +
      '<a class="u-btn u-btn-accion" href="' + texto(staff ? D.portal : D.staff) + '">' + texto(staff ? t.aJugadoras : t.aStaff) + '</a>' +
      (staff ? '' : '<a class="u-btn" href="' + texto(D.inscripcion) + '">' + texto(t.inscribir) + '</a>') +
      '<button type="button" class="u-btn u-btn-texto" data-kn-otro>' + texto(t.otro) + '</button></div>';
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { T: T, suyos: suyos, ve: ve, destino: destino, aDonde: aDonde, esDeEsta: esDeEsta, htmlEquivocada: htmlEquivocada };
    return;
  }

  var C = raiz.KANBAN || {}, M = raiz.NUCLEO_MONTAJE || {}, D = raiz.DIRECCIONES || {}, UG = raiz.UG, CAB = raiz.KN_CABECERA;
  var WEB = C.web, yo = (document.currentScript && document.currentScript.src) || '';
  if (!UG || !UG.capa || (WEB !== 'jugadoras' && WEB !== 'staff')) return;
  var CACHE = 'nucleo_' + (C.clave || 'negocio');
  var pide = String(new URLSearchParams(location.search).get('s') || '').toUpperCase();

  function idioma() {
    if (CAB) return CAB.idioma();
    try { return localStorage.getItem('ins_lang') || 'es'; } catch (e) { return 'es'; }
  }
  function instalada() { return navigator.standalone === true || (!!raiz.matchMedia && raiz.matchMedia('(display-mode: standalone)').matches); }

  if (WEB === 'jugadoras') {
    if (pide !== 'MIEQUIPO' && ENLACES[pide]) { location.replace(D[ENLACES[pide]]); return; }
    // Quien ya entró aquí como jugadora va a su equipo sin esperar a la base; un enlace a Partidos o a Equipo, también. Los demás,
    // cuando se sepan sus papeles (abajo): el icono antiguo del staff también abre esta dirección.
    var conocida = false;
    try { conocida = esDeEsta(JSON.parse(localStorage.getItem(CACHE) || 'null'), WEB); } catch (e) {}
    if (!D.viene && D.sesion && D.sesion() && (DE_EQUIPO.indexOf(pide) >= 0 || (conocida && !pide))) { document.documentElement.style.visibility = 'hidden'; location.replace(D.equipo); return; }
    // Un enlace a otra sección (?s=ligas) espera a sus papeles: con lo guardado, el marco abriría antes la primera, que va a su equipo.
    if (pide && pide !== 'PERFIL') { try { localStorage.removeItem(CACHE); } catch (e) {} }
    M.secciones = (M.secciones || []).concat([
      { id: 'COMPETICIONES', titulo: 'Competiciones', perfiles: JUEGA, soloSuRol: true, icono: '<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 5H4v2a3 3 0 0 0 3 3M17 5h3v2a3 3 0 0 1-3 3M12 14v4M8 20h8"/>' },
      { id: 'INSCRIPCIONES', titulo: 'Inscripciones', perfiles: JUEGA, soloSuRol: true, icono: '<path d="M4 20l1-4L16 5l3 3L8 19zM13 20h7"/>' }
    ]);
    M.menu = Object.assign({}, M.menu);
    JUEGA.forEach(function (r) { M.menu[r] = MENU.map(function (id) { return { id: id }; }); });
    // Los dos enlaces del menú: antes de que el marco los abra como una sección, su dirección de verdad (también en otra pestaña).
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[data-sx]'), d = a && ENLACES[a.getAttribute('data-sx')];
      if (!d) return;
      a.setAttribute('href', D[d]);
      e.stopImmediatePropagation();
    }, true);
  }

  try { if (!esDeEsta(JSON.parse(localStorage.getItem(CACHE) || 'null'), WEB)) localStorage.removeItem(CACHE); } catch (e) {}

  // T1199 · Al cerrar la sesión, tampoco queda en el dispositivo lo de «Mi equipo» y el perfil de la web (T1190).
  if (/[?&]salir\b/.test(location.search)) {
    try { Object.keys(localStorage).forEach(function (k) { if (k === 'kn_yo' || k.indexOf('konamigas-miarea:') === 0) localStorage.removeItem(k); }); } catch (e) { /* sin guardar */ }
  }

  // Google vuelve a la dirección de la que se sale: sin «?entrar», que es solo para no ir a Competiciones.
  var aGoogle = UG.entrar;
  UG.entrar = function () {
    if (WEB === 'jugadoras' && /[?&]entrar\b/.test(location.search)) history.replaceState(history.state, '', location.pathname);
    return aGoogle.apply(UG, arguments);
  };

  function ensenar() {
    document.title = C.nombreApp || 'Konamigas';
    document.body.className = 'u';
    document.body.innerHTML = '<div class="kz">' + htmlEquivocada(WEB, idioma(), D) + '</div>';
    if (CAB) CAB.montar('portal', yo.replace(/[^/]*$/, 'logotipo.svg?v=1'));
    else document.body.insertAdjacentHTML('afterbegin', '<header class="kn-cab kn-solo">' + texto(C.nombreApp || '') + '</header>');
    document.querySelector('[data-kn-otro]').onclick = function () {
      this.disabled = true;
      UG.salir();
      try { localStorage.removeItem(CACHE); } catch (e) {}
      setTimeout(function () { location.replace(WEB === 'staff' ? D.staff : D.entrar); }, 300); // que llegue el aviso de salir
    };
  }
  if (CAB) CAB.alCambiar(function () { if (document.getElementById('kn-otra-web')) ensenar(); });

  // Quién es y sus papeles (mi_acceso): solo los de esta web. «Ver lo que ve» usa otra capa y no pasa por aquí.
  var capa = UG.capa(), rpc = capa.rpc, dentro = false;
  capa.rpc = function (fn) {
    return rpc.apply(capa, arguments).then(function (r) {
      if (fn !== 'mi_acceso' || !r || !r.roles) return r;
      var que = destino({ web: WEB, roles: r.roles, secciones: M.secciones, pide: pide, instalada: instalada() });
      var pedia = pide;
      pide = ''; // solo al abrir la página
      if (que === 'entrar') {
        var mios = suyos(r.roles, WEB), a = WEB === 'jugadoras' && mios.length && !dentro ? aDonde(pedia) : '';
        dentro = true;
        if (!a) return Object.assign({}, r, { roles: mios });
        location.replace(D[a]);
        return new Promise(function () {});
      }
      try { localStorage.removeItem(CACHE); } catch (e) {}
      if (que === 'ir') location.replace((WEB === 'staff' ? D.portal : D.staff) + location.search + location.hash);
      else ensenar();
      return new Promise(function () {}); // la página se va o se queda en esa pantalla
    });
  };
})(typeof window !== 'undefined' ? window : null);
