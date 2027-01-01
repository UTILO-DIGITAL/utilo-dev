/*
 * T0446 · El marco de la app «Utilo DEV» en las páginas de una rama (dev-ramas/<rama>/…): la única marca de DEV.
 *
 * - Un borde amarillo alrededor de la app que sigue las esquinas del iPhone. Abajo, encima de la franja de salir del
 *   iPhone (que queda amarilla y vacía), la línea «DEV · rama · persona», que abre «Probar en DEV» (dev-ramas/?probar).
 * - La app sube lo que tenía pegado abajo (la barra de secciones, los avisos) para que la línea no tape nada.
 * - Recuerda dónde se ha dejado la app (la app DEV vuelve ahí al abrirse) y, si se ha entrado aquí, guarda la sesión de
 *   esta persona para la próxima vez que se elija (la de la página se renueva sola y la vieja deja de valer).
 *
 * Lo carga nucleo/nucleo.js (y nucleo/publica-supabase.js) de la rama cuando la página está en dev-ramas/<rama>/, desde
 * dev-ramas/marco.js: el de main, el mismo para todas las ramas. Lo que guarda es lo de la app DEV (dev-ramas/index.html):
 * localStorage «dev_app».
 *
 * T0851 · La línea abre «Probar en DEV» con la rama y la web de esta página (?probar&rama=…&web=…), para que la hoja no
 * empiece en otra (main en el móvil). Y lo que es esta página (rama, persona) lo recuerda la pestaña (sessionStorage
 * «dev_app_marco»): si otra pestaña abre otra cosa, al recargar esta sigue diciendo lo suyo.
 */
(function () {
  'use strict';
  if (window.DEV_MARCO) return;
  var m = /^(.*\/dev-ramas\/)([^/]+)\/(.*)$/.exec(location.pathname);
  if (!m) return;
  window.DEV_MARCO = true;
  var APP = m[1], CARPETA = decodeURIComponent(m[2]), RUTA = m[3].replace(/[^/]*$/, ''); // dev/konamigas/
  var CLAVE = 'dev_app';

  function leer() { try { return JSON.parse(localStorage.getItem(CLAVE) || 'null') || {}; } catch (e) { return {}; } }
  function guardar(o) { try { localStorage.setItem(CLAVE, JSON.stringify(o)); } catch (e) {} }
  function texto(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }

  var E = leer(), MARCO = 'dev_app_marco';
  var esta = function (x) { return x && x.carpeta === CARPETA && x.ruta === RUTA ? x : null; };
  var a = esta(E.actual), ss = null;
  try { ss = window.sessionStorage; } catch (e) {}
  try {
    if (a) ss.setItem(MARCO, JSON.stringify(a));
    else a = esta(JSON.parse(ss.getItem(MARCO) || 'null'));
  } catch (e) {}

  /** La sesión de esta página (la de acceso-supabase.js) → la de esa persona en la app DEV. */
  function guardarSesion() {
    if (!a || !a.clave || a.publica) return;
    var s = null;
    // T0866: la de esta pestaña (la persona que apunta), no la última que ha guardado otra pestaña.
    var K = 'sb_' + a.clave + '_dev', c = '';
    try { c = sessionStorage.getItem(K + '_pestana') || ''; } catch (e) {}
    if (c !== '-') try { s = JSON.parse(localStorage.getItem(c ? K + '_' + c : K) || 'null'); } catch (e) {}
    if (!s || !s.refresh_token) return;
    var E2 = leer(), quien = a.como && a.como.tipo === 'prueba' ? a.como.correo : 'yo';
    // Si dentro se ha entrado con otra cuenta, no es la de esa persona.
    if (quien !== 'yo' && s.correo && s.correo !== quien) return;
    if (quien === 'yo' && /@ejemplo\.com$/.test(s.correo || '')) return;
    E2.sesiones = E2.sesiones || {};
    E2.sesiones[a.ini] = E2.sesiones[a.ini] || {};
    E2.sesiones[a.ini][quien] = s;
    guardar(E2);
  }

  /** Dónde está la app ahora (con su sección: ?s=…), para volver aquí al abrirla. */
  function recordar() {
    var E2 = leer();
    E2.ultima = location.pathname + location.search + location.hash;
    guardar(E2);
    guardarSesion();
  }

  /** [la rama, la persona]: en el móvil se corta la rama, nunca la persona (T0655). */
  function partes() {
    var rama = a && a.tarea ? a.tarea + (a.titulo ? ' ' + a.titulo : '') : CARPETA;
    // T0654 · En una página sin Supabase, la persona que tiene ahora (su #, que cambia su propio selector).
    var local = a && a.local ? ((a.personas || []).filter(function (q) { return '#' + q.id === location.hash; })[0] || (a.como && a.como.id ? a.como : (a.personas || [])[0])) : null;
    var quien = !a ? '' : a.local ? (local && local.nombre) || '' : a.publica ? 'sin entrar' : a.como && a.como.tipo === 'prueba' ? (a.como.nombre || a.como.correo) + (a.como.rol ? ' · ' + a.como.rol : '') : 'Yo';
    return ['DEV · ' + rama, quien];
  }
  function etiqueta() { return partes().filter(Boolean).join(' · '); }

  var AMARILLO = '#F5C518', ABAJO = '30px';
  var css = ':root{--dev-linea:' + ABAJO + ';--dev-abajo:calc(' + ABAJO + ' + env(safe-area-inset-bottom, 0px))}' +
    // La franja de la hora (app instalada) toma el COLOR de fondo del body, no sus imágenes: amarillo, como el borde, y
    // encima el fondo de la app como imagen (pintar), para que la app se vea igual.
    'html.dev-app body{background-color:' + AMARILLO + ' !important}' +
    'html.dev-app body{padding-bottom:var(--dev-abajo)}' +
    'html.dev-app body.u-con-barra{padding-bottom:calc(var(--alto-barra) + var(--e1) + var(--dev-abajo)) !important}' +
    // La barra de secciones del móvil, encima de la línea; sin su relleno de abajo (ahora lo pone la línea).
    'html.dev-app .u .sx,html.dev-app .sx.u-sx{bottom:var(--dev-abajo);padding-bottom:0}' +
    'html.dev-app .u .u-aviso,html.dev-app .u .rp-toast,html.dev-app .u .eco-fab,html.dev-app #alta-btn,html.dev-app #alta-aviso,html.dev-app #estado-aviso{translate:0 calc(-1 * var(--dev-linea))}' +
    // T0701 · Lo que cubre la pantalla (velos de las hojas y ventanas, fichas y paneles laterales) acaba encima de la línea,
    // para que sus botones del pie («Guardar», «Hacer oferta», «Ver N telas») no queden debajo de ella.
    'html.dev-app .u-velo,html.dev-app .gs-velo,html.dev-app .ec-velo,html.dev-app #alta-velo,html.dev-app .ver-velo,html.dev-app .sol-velo,html.dev-app .fv-velo,' +
    'html.dev-app .u-elegir-velo,html.dev-app .bu-velo,html.dev-app .ca-velo,html.dev-app .ca-ficha,html.dev-app .li-ctx{bottom:var(--dev-abajo) !important}' +
    'html.dev-app .u .u-velo,html.dev-app .u .gs-velo,html.dev-app .u #alta-velo,html.dev-app .u .ver-velo,html.dev-app .u .sol-velo,html.dev-app .u .fv-velo,html.dev-app .u .li-ctx{bottom:var(--dev-abajo) !important}' +
    '#dev-marco{position:fixed;inset:0;z-index:2147483000;pointer-events:none}' +
    // Una raya amarilla de 3px arriba, fija: desde iOS 26 la franja de la hora toma el color de lo que va fijo arriba (si
    // no, el de la cabecera de la app, que va pegada arriba).
    '#dev-marco .dev-hueco{position:absolute;top:3px;left:6px;right:6px;bottom:var(--dev-abajo);border-radius:14px;box-shadow:0 0 0 240px ' + AMARILLO + '}' +
    '#dev-marco a{position:absolute;left:0;right:0;bottom:env(safe-area-inset-bottom, 0px);height:var(--dev-linea);pointer-events:auto;display:flex;align-items:center;justify-content:center;gap:6px;' +
    'padding:0 16px;color:#1C1C1C;text-decoration:none;font:600 12px/1 system-ui,-apple-system,sans-serif}' +
    '#dev-marco a span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}' +
    '#dev-marco a span.dev-quien{flex:none;max-width:45%}' +
    '#dev-marco a:focus-visible{outline:2px solid #1C1C1C;outline-offset:-4px;border-radius:8px}';

  function pintar() {
    if (document.getElementById('dev-marco')) return;
    // El fondo de la app, como imagen encima del amarillo (si ya lleva una, como la plataforma de Utilo, se queda la suya).
    var cs = window.getComputedStyle ? window.getComputedStyle(document.body) : null;
    if (cs && cs.backgroundImage === 'none' && !document.getElementById('dev-marco-css')) {
      var vacio = function (c) { return !c || /rgba\(0, 0, 0, 0\)|transparent/.test(c); };
      var c = vacio(cs.backgroundColor) ? window.getComputedStyle(document.documentElement).backgroundColor : cs.backgroundColor;
      if (vacio(c)) c = '#FFFFFF';
      document.body.style.backgroundImage = 'linear-gradient(' + c + ', ' + c + ')';
    }
    var st = document.createElement('style');
    st.id = 'dev-marco-css';
    st.textContent = css;
    document.head.appendChild(st);
    document.documentElement.classList.add('dev-app');
    Array.prototype.forEach.call(document.querySelectorAll('meta[name="theme-color"]'), function (t) { t.setAttribute('content', AMARILLO); }); // T1196: puede haber una por tamaño
    var d = document.createElement('div');
    d.id = 'dev-marco';
    d.innerHTML = '<div class="dev-hueco"></div><a href="' + texto(APP + '?probar&rama=' + encodeURIComponent(CARPETA) + '&web=' + encodeURIComponent(RUTA)) + '" aria-label="' + texto(etiqueta()) + '. Abrir Probar en DEV">' +
      '<span>' + texto(partes()[0]) + '</span>' + (partes()[1] ? '<span class="dev-quien">· ' + texto(partes()[1]) + '</span>' : '') + '<svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#1C1C1C" ' +
      'stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 15l6-6 6 6"/></svg></a>';
    document.body.appendChild(d);
  }

  // nucleo.js rehace el body al pintar el marco (document.body.innerHTML): se vuelve a poner si desaparece.
  function vigilar() {
    pintar();
    if (window.MutationObserver) new MutationObserver(function () { if (!document.getElementById('dev-marco')) pintar(); })
      .observe(document.body, { childList: true });
  }
  if (document.body) vigilar(); else document.addEventListener('DOMContentLoaded', vigilar);

  recordar();
  window.addEventListener('popstate', recordar);
  window.addEventListener('hashchange', recordar);
  window.addEventListener('pagehide', recordar);
  document.addEventListener('visibilitychange', function () { if (document.hidden) recordar(); });
  // La dirección cambia sin aviso al ir de sección (history.replaceState/pushState): se mira de vez en cuando.
  // También la sesión, que llega después (la vuelta de Google) y se renueva sola.
  setInterval(recordar, 3000);
})();
