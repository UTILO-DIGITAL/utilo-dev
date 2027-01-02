/*
 * La cabecera común de las webs de Konamigas · T1137 · web/konamigas/cabecera.js de utilo-apps
 *
 * El logo, Competiciones, Inscripciones y Entrar (T1177: con la sesión abierta, Mi equipo), y el idioma: lo mismo en la web de las ligas y en la inscripción, para ir de
 * una a otra. En el móvil, el menú va en una barra abajo y el idioma se despliega. Los enlaces salen de direcciones.js (la
 * inscripción no está en el mismo sitio en todas partes) y el idioma es uno para todas (localStorage, ins_lang; o ?lang=).
 * T1178 · Con la sesión abierta, Mi equipo (Mis equipos, con dos o más) lleva a la página del equipo y el círculo de arriba, con sus
 * iniciales, al perfil. Las iniciales y cuántos equipos los dice Competiciones (KN_CABECERA.yo) y se guardan en kn_yo hasta que sale.
 *
 * En el HTML: <header id="kn-cab" class="kn-cab" data-activa="ligas"></header> y, detrás, este archivo. data-idioma="fuera": el
 * idioma lo lleva la página (inscripciones.js, en #ins-idioma; los botones salen ya de aquí, T1206), que avisa aquí con KN_CABECERA.poner(idioma). La entrada la pone con montar().
 * El logotipo va en su <img> del HTML, para que «Publicar» se lo lleve.
 */
(function () {
  'use strict';
  var T = {
    es: { ligas: 'Competiciones', inscripcion: 'Inscripciones', portal: 'Entrar', dentro: 'Mi equipo', varios: 'Mis equipos', perfil: 'Mi perfil', menu: 'Principal', idioma: 'Idioma' },
    ca: { ligas: 'Competicions', inscripcion: 'Inscripcions', portal: 'Entra', dentro: 'El meu equip', varios: 'Els meus equips', perfil: 'El meu perfil', menu: 'Principal', idioma: 'Idioma' },
    en: { ligas: 'Competitions', inscripcion: 'Registration', portal: 'Log in', dentro: 'My team', varios: 'My teams', perfil: 'My profile', menu: 'Main', idioma: 'Language' }
  };
  var NOMBRES = { es: 'Castellano', ca: 'Català', en: 'English' };
  var ICO = {
    ligas: '<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 5H4v2a3 3 0 0 0 3 3M17 5h3v2a3 3 0 0 1-3 3M12 14v4M8 20h8"/>',
    inscripcion: '<path d="M4 20l1-4L16 5l3 3L8 19zM13 20h7"/>',
    dentro: '<circle cx="9" cy="9" r="3"/><path d="M3 19c1-4 3-5 6-5s5 1 6 5M16 6a3 3 0 0 1 0 6M18 14c2 1 3 2 3 5"/>',
    portal: '<circle cx="12" cy="8" r="4"/><path d="M4 20c1-4 4-6 8-6s7 2 8 6"/>'
  };
  // T1242: sin zoom. El iPhone no hace caso del viewport con el pellizco: se quita aquí, y el doble toque, en cabecera.css.
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (t) {
    document.addEventListener(t, function (e) { e.preventDefault(); }, { passive: false });
  });
  var D = window.DIRECCIONES || {}, el = document.getElementById('kn-cab'), oyentes = [];

  function guardado(v) { try { if (v) localStorage.setItem('ins_lang', v); return localStorage.getItem('ins_lang') || ''; } catch (e) { return ''; } }
  var lang = (function () {
    var q = (/[?&]lang=(es|ca|en)\b/.exec(location.search) || [])[1];
    if (q) guardado(q);
    var g = q || guardado(), n = String(navigator.language || '').slice(0, 2).toLowerCase();
    return T[g] ? g : T[n] ? n : 'es';
  })();

  /** T1178 · Lo suyo para la barra: { i: sus iniciales, n: cuántos equipos }; sin sesión, nada, y no se queda guardado.
   *  T1250: mira, lo de la jugadora a la que mira un socio: manda en esta página y no se guarda. */
  var mira = null;
  function yo(x) {
    try {
      if (!D.sesion || !D.sesion()) { localStorage.removeItem('kn_yo'); mira = null; return {}; }
      if (mira) return mira;
      if (x) localStorage.setItem('kn_yo', JSON.stringify(x));
      return JSON.parse(localStorage.getItem('kn_yo') || '{}') || {};
    } catch (e) { return x || {}; }
  }
  /** T1206 · Pone al día un enlace de la barra sin hacerlo de nuevo: si se rehace entre que se aprieta y se suelta, el toque se pierde. */
  function enlace(a, href, aqui, ico, texto) {
    a.setAttribute('href', href);
    if (aqui) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    if (!a._texto || a._ico !== ico) {
      a._ico = ico;
      a.innerHTML = ico ? '<svg viewBox="0 0 24 24" aria-hidden="true">' + ico + '</svg>' : '';
      a._texto = a.appendChild(document.createTextNode(''));
    }
    if (a._texto.data !== texto) a._texto.data = texto;
  }

  function pintar() {
    if (!el) return;
    var dentro = !!(D.sesion && D.sesion()), mia = yo(), circulo = el.querySelector('.kn-yo');
    var t = T[lang], activa = el.getAttribute('data-activa'), nav = el.querySelector('nav'), idi = el.querySelector('.kn-idi');
    if (!nav) {
      el.insertAdjacentHTML('beforeend', '<nav class="kn-nav"></nav><div class="kn-idi" role="group"' + (el.getAttribute('data-idioma') === 'fuera' ? ' id="ins-idioma"' : '') + '></div>');
      nav = el.querySelector('nav'); idi = el.querySelector('.kn-idi');
    }
    nav.setAttribute('aria-label', t.menu);
    ['ligas', 'inscripcion', 'portal'].forEach(function (k, i) {
      var x = k === 'portal' && dentro ? 'dentro' : k;
      enlace(nav.children[i] || nav.appendChild(document.createElement('a')), (x === 'portal' && D.entrar) || (x === 'dentro' && D.equipo) || D[k] || './', k === activa, ICO[x], t[x === 'dentro' && mia.n > 1 ? 'varios' : x]);
    });
    if (dentro && (D.yo || D.perfil)) {
      if (!circulo) { circulo = el.appendChild(document.createElement('a')); circulo.className = 'kn-yo'; }
      enlace(circulo, D.yo || D.perfil, activa === 'perfil', mia.i ? '' : ICO.portal, mia.i || '');
      circulo.setAttribute('aria-label', t.perfil);
    } else if (circulo) circulo.remove();
    idi.setAttribute('aria-label', t.idioma);
    var botones = Object.keys(T).map(function (k) {
      return '<button type="button" data-lang="' + k + '" aria-pressed="' + (k === lang) + '" title="' + NOMBRES[k] + '">' + k.toUpperCase() + '</button>';
    }).join('');
    // Con el idioma fuera, solo la primera vez (T1206): si salieran al llegar la página, la barra se movería con el dedo encima.
    if (idi._botones !== botones && !(el.getAttribute('data-idioma') === 'fuera' && idi.firstChild)) { idi._botones = botones; idi.innerHTML = botones; }
    document.documentElement.lang = lang;
  }
  function poner(k) {
    if (!T[k]) return;
    var otro = k !== lang;
    lang = k;
    pintar();
    if (otro) oyentes.forEach(function (f) { f(lang); });
  }
  // En el móvil solo se ve el idioma puesto: el primer toque despliega los tres (antes de que la página lo oiga) y el segundo elige.
  document.addEventListener('click', function (ev) {
    var idi = el && el.querySelector('.kn-idi'), b = ev.target.closest && ev.target.closest('.kn-idi [data-lang]');
    if (!idi) return;
    if (!b) { idi.classList.remove('ab'); return; }
    if (window.matchMedia('(max-width: 760px)').matches && !idi.classList.contains('ab')) { idi.classList.add('ab'); ev.stopPropagation(); return; }
    idi.classList.remove('ab');
    guardado(b.getAttribute('data-lang')); // también con el idioma fuera: si la página aún no ha llegado, lo lee al llegar
    if (el.getAttribute('data-idioma') === 'fuera') return;
    poner(b.getAttribute('data-lang'));
  }, true);

  pintar();
  /** Pone la cabecera en una página que se pinta entera (la entrada, entrada.js, y webs.js); logo: la dirección del logotipo. */
  function montar(activa, logo) {
    el = document.createElement('header');
    el.id = 'kn-cab'; el.className = 'kn-cab'; el.setAttribute('data-activa', activa);
    el.innerHTML = '<a class="kn-logo" href="' + String(D.ligas || './').replace(/"/g, '&quot;') + '"><img src="' + logo + '" alt="Konamigas" width="190" height="22"></a>';
    document.body.insertAdjacentElement('afterbegin', el);
    pintar();
  }
  /** T1178 · Cuál se ve (ligas, inscripcion, portal, que es Mi equipo, o perfil, el círculo): Competiciones cambia sin cambiar de página. */
  function activar(k) { if (el && el.getAttribute('data-activa') !== k) { el.setAttribute('data-activa', k); pintar(); } }
  window.KN_CABECERA = { montar: montar, activar: activar, yo: function (x) { yo(x); pintar(); }, mirar: function (x) { mira = x; pintar(); }, idioma: function () { return lang; }, poner: poner, alCambiar: function (f) { oyentes.push(f); } };
})();
