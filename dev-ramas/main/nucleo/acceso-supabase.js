/*
 * Entrar por Supabase · UTILO_CORE 5.0 (T0386) · el marco del núcleo sin Apps Script
 *
 * El marco (nucleo/nucleo.js) habla con «UG»: entrar, llamar al motor y la sesión. En una web cuyos datos están en Supabase
 * y no tiene motor (la plataforma de Utilo, clientes/utilo/plataforma), este archivo hace de UG en lugar de kanban4/google.js:
 * - Entrar con Google lo hace Supabase Auth (PKCE): la página va a Google y vuelve con un código, que se cambia por la
 *   sesión. La sesión (access_token y refresh_token) queda en el dispositivo y se renueva sola antes de caducar y, T1186, si la
 *   base contesta que la llave ha caducado. Solo se borra si Auth dice que ya no vale, no si falla la red o Auth.
 * - «entrar» del marco: quién eres y tus roles salen de mi_acceso() de la base. El perfil es tu rol más alto (en el orden de
 *   nucleo.perfiles de su config.json) y las secciones, las del montaje (montaje.js, de montar.js) que tus roles ven.
 *   T0774: si alguna lleva MIAS (Mías / Todas de Listado), también el equipo, de mi_equipo() de la base de ese cliente.
 * - Lo que pide una sección (las tablas y las funciones de su «api») va a Supabase con la capa de tablas (nucleo/supabase.js),
 *   con la sesión de quien ha entrado. Quién puede qué lo dicen las reglas por fila: aquí no se comprueba nada que importe.
 * - Sin «entrar como otra persona» (sinComo): con Supabase, cada uno entra con su sesión.
 * - El entorno: DEV si la página está en utilo-web/dev-rama/ o, T0441, en dev-ramas/<rama>/ (la banda dice la rama); si no,
 *   producción. Cada uno con su proyecto (montaje.supabase). En DEV, cada pestaña con su persona (T0866).
 * - T0391 · Entrar con un código al correo (montaje.entrar con 'codigo'): pedirCodigo(correo) pide a Auth que lo envíe y
 *   entrarConCodigo(correo, codigo) lo cambia por la sesión. En local y DEV el correo no sale: buzon(correo) lo lee del
 *   buzón de pruebas. correos.* son los de quien ha entrado (Perfil: añadir otro, confirmado con su código).
 * - T0432 · avisos.* (solo si montaje.avisos trae la clave pública de este entorno): los avisos al móvil (Web Push) de este
 *   dispositivo, con el service worker sw.js de la carpeta de la página. Perfil: activar, probar, quitar y los últimos.
 *
 * window.KANBAN = { clave, marca, nombreApp, supabase: true } y window.NUCLEO_MONTAJE (montaje.js) van antes; después,
 * kanban4/tablas.js, nucleo/supabase.js, este archivo y nucleo/nucleo.js. En el modo local, local-navegador.js cambia
 * cómo se entra (un selector con las personas del seed.sql) y de dónde sale la sesión.
 */
(function () {
  'use strict';
  var C = window.KANBAN || {};
  var M = window.NUCLEO_MONTAJE || {};
  // En el modo local, local.js pone C.supabaseLocal ({ url, clave, nombre }): el Supabase de npm run local.
  var ENTORNO = C.supabaseLocal ? 'local' : /\/dev-ramas?\//.test(location.pathname) ? 'dev' : 'prod';
  var RAMA = (/\/dev-ramas\/([^/]+)\//.exec(location.pathname) || [])[1] || '';     // T0441: la rama de dev-ramas/<rama>/
  // T1202 · En producción, la app no se deja meter dentro de la página de otro (un botón invisible encima de «Aprobar»): se queda en
  // blanco. GitHub Pages no deja mandar X-Frame-Options, así que se mira aquí.
  if (ENTORNO === 'prod' && window.top && window.self && window.top !== window.self) {
    var ajena = true;
    try { ajena = window.top.location.origin !== location.origin; } catch (e) { /* de otro sitio: no se puede leer */ }
    if (ajena) {
      document.documentElement.style.display = 'none';
      throw new Error('Esta app no se abre dentro de otra página.');
    }
  }
  var P = C.supabaseLocal || (M.supabase || {})[ENTORNO] || {};
  var URL_SB = String(P.url || '').replace(/\/+$/, '');
  var K = 'sb_' + (C.sesion || C.clave || 'negocio') + '_' + ENTORNO; // la sesión de este dispositivo; KANBAN.sesion (T1178), la de otra web del mismo sitio
  var KV = K + '_verificador';                                  // PKCE: lo que se guarda mientras se va a Google

  /* T0866 · En DEV cada pestaña lleva su persona: en la app «Utilo DEV» se prueban a la vez dos ramas o dos personas en el
     mismo navegador, y con una sola sesión por web una pestaña pisaba a la otra (la página enseñaba a una y la base contestaba
     como la otra). La pestaña apunta de quién es (sessionStorage, K + '_pestana') y la sesión de cada persona va aparte
     (K + '_' + correo), compartida por sus pestañas: así, al renovarse en una, las demás de esa persona usan la nueva (el
     refresh_token de Supabase sirve una sola vez). K sigue siendo la última sesión del dispositivo: la que adopta una pestaña
     nueva (abrir la app, «Verlo en DEV»). En producción y en local, una sola sesión por web, como siempre. */
  var POR_PESTANA = ENTORNO === 'dev', KT = K + '_pestana', NADIE = '-';
  function lsLeer(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function deLaPestana() { try { return sessionStorage.getItem(KT) || ''; } catch (e) { return ''; } }
  function ponerPestana(c) { try { if (c) sessionStorage.setItem(KT, c); else sessionStorage.removeItem(KT); } catch (e) { /* sin almacenamiento, nada que quitar */ } }
  function leer() {
    var u = lsLeer(K);
    if (!POR_PESTANA) return u;
    var c = deLaPestana();
    if (!c) { if (u && u.correo) adoptar(u); return u; } // pestaña nueva: la última del dispositivo
    if (c === NADIE) return null;
    var suya = lsLeer(K + '_' + c);
    if (!suya && u && u.correo === c) { adoptar(u); return u; } // la dejó solo en K quien abrió la página (la app de antes)
    return suya;
  }
  /** Esta pestaña se queda con esa sesión, guardada también aparte, con las de su persona. */
  function adoptar(u) { try { localStorage.setItem(K + '_' + u.correo, JSON.stringify(u)); } catch (e) { /* el navegador no deja guardar: solo no se recuerda */ } ponerPestana(u.correo); }
  function guardar(s) {
    try {
      localStorage.setItem(K, JSON.stringify(s));
      if (POR_PESTANA && s && s.correo) { localStorage.setItem(K + '_' + s.correo, JSON.stringify(s)); ponerPestana(s.correo); }
    } catch (e) { /* el navegador no deja guardar: solo no se recuerda */ }
  }
  function borrar() {
    try {
      if (!POR_PESTANA) { localStorage.removeItem(K); return; }
      var c = deLaPestana() || (lsLeer(K) || {}).correo || '';
      if (c) localStorage.removeItem(K + '_' + c);
      if (!c || (lsLeer(K) || {}).correo === c) localStorage.removeItem(K);
      ponerPestana(NADIE); // esta pestaña ha salido: no adopta la de otra pestaña hasta que entre alguien
    } catch (e) { /* sin almacenamiento, nada que quitar */ }
  }
  /* T1223 · Lo que queda en el dispositivo de quien sale, por su clave («*», lo que sea). Lo del núcleo, aquí; lo de cada app, en
     nucleo.alSalir de su config.json (montaje.alSalir). Lo demás son ajustes de pantalla (filtros, orden, pestaña, tema) y se queda.
     - copias: lo que la base vuelve a dar. Se borran al salir y también cuando la base cierra la sesión.
     - todo: lo demás suyo (a medio escribir, lo último que eligió). Solo al salir: si la sesión se cierra sola, no lo pierde. */
  var SUYO = { copias: ['nucleo_perfil_*', 'un_pedir_*'], todo: ['u-elegir:*', 'eco_*gestoria.*'] };
  var KA = K + '_avisos'; // T1223: de quién es la suscripción de avisos de este dispositivo (su correo)
  function encaja(patrones) {
    var rs = patrones.map(function (p) { return new RegExp('^' + p.split('*').map(function (x) { return x.replace(/[.+?^${}()|[\]\\]/g, '\\$&'); }).join('.*') + '$'); });
    return function (k) { return rs.some(function (r) { return r.test(k); }); };
  }
  function olvidarLoSuyo(saliendo) {
    var de = M.alSalir || {}, ps = SUYO.copias.concat(de.copias || []);
    var si = encaja(saliendo ? ps.concat(SUYO.todo, de.todo || []) : ps);
    ['localStorage', 'sessionStorage'].forEach(function (donde) {
      try { var a = window[donde]; Object.keys(a).forEach(function (k) { if (si(k)) a.removeItem(k); }); } catch (e) { /* sin almacenamiento */ }
    });
  }
  function ahora() { return Math.floor(Date.now() / 1000); }
  function bajo(s) { return String(s == null ? '' : s).trim().toLowerCase(); }

  /** La sesión que da Auth → lo que se guarda. */
  function sesionDe(j, antes) {
    return { access_token: j.access_token, refresh_token: j.refresh_token || (antes && antes.refresh_token) || '',
      expires_at: j.expires_at || ahora() + (Number(j.expires_in) || 3600), correo: bajo((j.user && j.user.email) || (antes && antes.correo) || '') };
  }

  function auth(ruta, cuerpo) {
    return fetch(URL_SB + '/auth/v1/' + ruta, { method: 'POST', headers: { apikey: P.clave, 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo || {}) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, estado: r.status, j: j }; }); });
  }

  /* ---------- PKCE ---------- */

  function b64url(bytes) {
    var s = '';
    for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function verificador() { var a = new Uint8Array(48); crypto.getRandomValues(a); return b64url(a); }
  function reto(v) { return crypto.subtle.digest('SHA-256', new TextEncoder().encode(v)).then(function (h) { return b64url(new Uint8Array(h)); }); }
  /** Donde vuelve Google: esta misma página, sin lo que lleve detrás. */
  function vuelta() { return location.origin + location.pathname; }

  /* ---------- la sesión ---------- */

  var renovando = null;
  /**
   * El access_token vigente (con un minuto de margen); si ha caducado, se renueva con el refresh_token. T1186 · usada: la llave
   * que la base acaba de rechazar (401): esa no vale aunque por su hora parezca buena (el reloj del ordenador puede ir atrasado).
   */
  function token(usada) {
    if (S.sesionLocal) return S.sesionLocal(); // modo local
    var s = leer();
    if (!s || !s.refresh_token) return Promise.reject(accesoError('ACCESO: entra con tu cuenta de Google.'));
    if (s.access_token && s.access_token !== usada && s.expires_at - 60 > ahora()) return Promise.resolve(s.access_token);
    if (renovando) return renovando;
    renovando = auth('token?grant_type=refresh_token', { refresh_token: s.refresh_token }).then(function (r) {
      renovando = null;
      if (!r.ok || !r.j.access_token) {
        // T1186: el refresh_token sirve una vez. Si mientras tanto lo ha usado otra pestaña, vale la sesión que ha dejado ella.
        var otra = leer();
        if (otra && otra.refresh_token && otra.refresh_token !== s.refresh_token) return token(usada);
        // Un 5xx, un «demasiadas peticiones» o la página de una wifi no dicen que la sesión haya acabado: no se borra.
        if (r.estado < 400 || r.estado >= 500 || r.estado === 408 || r.estado === 429) throw new Error('no se ha podido renovar la sesión, responde ' + r.estado);
        borrar();
        throw accesoError('ACCESO: tu sesión ha caducado: vuelve a entrar.');
      }
      var n = sesionDe(r.j, s);
      guardar(n);
      return n.access_token;
    }, function (e) { renovando = null; throw e; });
    return renovando;
  }
  /** T1160 · ¿Se puede pedir algo ya, sin renovar antes la sesión? Al volver a la app, renovarla con la red dormida se quedaría
   *  colgado, y con ella todo lo demás (T0987). */
  function sesionLista() {
    if (S.sesionLocal) return true;
    var s = leer();
    return !renovando && !!s && !!s.access_token && s.expires_at - 60 > ahora();
  }
  /** sinPapel (T1171): quien ha entrado bien pero no tiene nada que ver ({ nombre, correo }): la entrada dice a quién pedirlo. */
  function accesoError(m, sinPapel) { var e = new Error(m); e.acceso = true; if (sinPapel) e.sinPapel = sinPapel; return e; }

  /**
   * Si la página vuelve de Google con ?code=…, se cambia por la sesión y se limpia la dirección. Devuelve una promesa:
   * true si ha entrado, false si no venía de Google; si Google o Supabase dicen que no, falla con su motivo.
   */
  function alVolver() {
    var q = new URLSearchParams(location.search + '&' + location.hash.replace(/^#/, ''));
    var codigo = q.get('code'), error = q.get('error_description') || q.get('error');
    if (!codigo && !error) return Promise.resolve(false);
    var limpia = location.pathname + (q.get('s') ? '?s=' + encodeURIComponent(q.get('s')) : '');
    history.replaceState(null, '', limpia);
    var v = null;
    try { v = sessionStorage.getItem(KV); sessionStorage.removeItem(KV); } catch (e) { /* sin almacenamiento, no hay vuelta que recordar */ }
    // T0948 (F37): el motivo de Google solo se enseña si esta pestaña de verdad ha ido a Google (tiene su verificador). Un
    // enlace con ?error_description= de cualquiera no pone su texto como aviso en la pantalla de entrar: se limpia y nada más.
    if (!v) return error ? Promise.resolve(false) : Promise.reject(accesoError('ACCESO: la vuelta de Google no es de esta pestaña: vuelve a entrar.'));
    if (error) return Promise.reject(accesoError('ACCESO: ' + String(error).replace(/\+/g, ' ')));
    return auth('token?grant_type=pkce', { auth_code: codigo, code_verifier: v }).then(function (r) {
      if (!r.ok || !r.j.access_token) throw accesoError('ACCESO: Supabase no da la entrada (' + (r.j.msg || r.j.error_description || r.j.message || 'sin sesión') + ').');
      guardar(sesionDe(r.j));
      return true;
    });
  }

  /* ---------- T0391 · entrar con un código al correo ---------- */

  function correoValido(c) { return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(c); }
  function motivoAuth(j) { return String((j && (j.msg || j.error_description || j.message || j.error)) || '').trim(); }
  function demasiados(j) { return !!j && (/^over_.*rate_limit$/.test(j.error_code || '') || j.code === 429 || /rate limit|too many/i.test(motivoAuth(j))); }

  /**
   * Pide a Auth que envíe un código a ese correo. Se resuelve igual si el correo no tiene acceso (el hook no deja crear su
   * usuario): así la página no dice qué correos son de alguien. Falla si el correo no tiene forma de correo, si se han pedido
   * demasiados, si no hay conexión o, T1171, si el código no ha salido (el correo o Auth fallan): antes decía que sí. Ese lleva
   * «reintentar», para que la entrada lo ofrezca.
   */
  function pedirCodigo(correo) {
    var c = bajo(correo);
    if (!correoValido(c)) return Promise.reject(new Error('Escribe tu correo entero (nombre@dominio.com).'));
    return auth('otp', { email: c, create_user: true }).then(function (r) {
      if (r.ok) return c;
      if (demasiados(r.j)) throw new Error('Has pedido muchos códigos seguidos: espera unos minutos y vuelve a pedirlo.');
      if (r.j && r.j.error_code === 'validation_failed') throw new Error('Escribe tu correo entero (nombre@dominio.com).');
      if (r.estado === 403) return c; // sin acceso (el hook): lo mismo que si se hubiera enviado
      var x = new Error('No hemos podido enviarte el código. No es cosa tuya: vuelve a intentarlo en un momento.');
      x.reintentar = true;
      throw x;
    }, function () { throw new Error('No hay conexión: revisa internet y vuelve a pedir el código.'); });
  }

  /** Cambia el código por la sesión. Un código equivocado y uno caducado, Auth los dice igual. */
  function entrarConCodigo(correo, codigo) {
    var c = bajo(correo), k = String(codigo == null ? '' : codigo).replace(/\s+/g, '');
    // Auth manda 6 u 8 cifras según el proyecto (Email OTP Length en el panel): vale el largo que llegue.
    if (!/^\d{6,10}$/.test(k)) return Promise.reject(new Error('El código son las cifras que te han llegado al correo.'));
    return auth('verify', { type: 'email', email: c, token: k }).then(function (r) {
      if (!r.ok || !r.j.access_token) {
        if (demasiados(r.j)) throw new Error('Has probado demasiadas veces: espera unos minutos y pide otro código.');
        throw new Error('El código no es ese o ha caducado. Revísalo o pide otro.');
      }
      guardar(sesionDe(r.j));
      return true;
    }, function () { throw new Error('No hay conexión: revisa internet y vuelve a probar.'); });
  }

  /** T0456 · La llave de DEV: la sesión de Google de una persona de verdad en este Supabase, que guarda la app «Utilo DEV»
   *  (dev/ramas/index.html, «dev_llaves»), renovada si hace falta; o null. */
  function llaveDev() {
    var L = null;
    try { L = JSON.parse(localStorage.getItem('dev_llaves') || 'null') || {}; } catch (e) { L = {}; }
    var s = L[URL_SB];
    if (!s || !s.refresh_token) return Promise.resolve(null);
    if (s.access_token && s.expires_at - 60 > ahora()) return Promise.resolve(s);
    return auth('token?grant_type=refresh_token', { refresh_token: s.refresh_token }).then(function (r) {
      var n = r.ok && r.j.access_token ? sesionDe(r.j, s) : null;
      try { var M2 = JSON.parse(localStorage.getItem('dev_llaves') || 'null') || {}; if (n) M2[URL_SB] = n; else delete M2[URL_SB]; localStorage.setItem('dev_llaves', JSON.stringify(M2)); } catch (e) { /* el navegador no deja guardar: solo no se recuerda */ }
      return n;
    }, function () { return null; });
  }

  /** Local y DEV: los últimos correos del buzón de pruebas a ese correo, o null si aquí no hay buzón o no se puede leer.
   *  T0456: DEV está cerrado, así que va con la llave de la app «Utilo DEV» (sin ella, null); en local lo lee local.js con
   *  la clave secreta. */
  function buzon(correo) {
    if (ENTORNO === 'prod' || !URL_SB) return Promise.resolve(null);
    var c = JSON.stringify({ correo: bajo(correo) });
    var leerlo = function (r) { return r.ok ? r.json() : null; };
    if (ENTORNO === 'local') {
      return fetch('/_local/supabase/buzon', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: c })
        .then(leerlo, function () { return null; });
    }
    return llaveDev().then(function (s) {
      if (!s) return null;
      return fetch(URL_SB + '/rest/v1/rpc/buzon_de_pruebas', { method: 'POST', headers: { apikey: P.clave, Authorization: 'Bearer ' + s.access_token,
        'Content-Type': 'application/json', Accept: 'application/json' }, body: c }).then(leerlo);
    }).then(null, function () { return null; });
  }

  /** Los correos de quien ha entrado (Perfil): leer, añadir con su código, confirmar y quitar. */
  var correos = {
    mios: function () { return capa().rpc('mis_correos', {}); },
    anadir: function (c) {
      c = bajo(c);
      if (!correoValido(c)) return Promise.reject(new Error('Escribe el correo entero (nombre@dominio.com).'));
      return capa().rpc('anadir_correo', { correo: c });
    },
    // T1221 · Dos pasos: la base apunta el intento y da un turno; con él, dice si el código vale (o lo dice ya, si no hay nada que probar).
    confirmar: function (c, k) {
      c = bajo(c);
      return capa().rpc('confirmar_correo', { correo: c, codigo: String(k == null ? '' : k).replace(/\s+/g, '') }).then(function (r) {
        return r && r.turno ? capa().rpc('confirmar_correo', { correo: c, turno: r.turno }) : r;
      });
    },
    quitar: function (c) { return capa().rpc('quitar_correo', { correo: bajo(c) }); }
  };

  /* ---------- T0432 · avisos al móvil (Web Push) ---------- */

  // La clave pública VAPID de este entorno (montaje.avisos, de config.json · supabase.avisos). Sin ella, sin avisos.
  var VAPID = (M.avisos || {})[ENTORNO] || '';
  // T1153 · Cada persona elige sus avisos (config.json · supabase.avisos.elegir): la base guarda también la zona del móvil.
  var ELIGE = !!(M.avisos || {}).elegir;
  function zona() { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { return ''; } }
  var SW = 'sw.js'; // en la carpeta de la página: solo así atiende la plataforma (su «scope»)

  function deB64url(t) {
    t = String(t || '').replace(/-/g, '+').replace(/_/g, '/');
    var bin = atob(t + '==='.slice((t.length + 3) % 4)), out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  function instalada() {
    if (typeof navigator === 'undefined') return false;
    return !!((window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone);
  }
  /** Un nombre para este dispositivo, para la lista del Perfil: «iPhone · app», «Mac · Chrome»… */
  function dispositivo() {
    var ua = navigator.userAgent || '', que = /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? 'iPad' :
      /Android/.test(ua) ? 'Android' : /Macintosh/.test(ua) ? 'Mac' : /Windows/.test(ua) ? 'Windows' : 'Ordenador';
    var nav = instalada() ? 'app' : /Edg\//.test(ua) ? 'Edge' : /Firefox\//.test(ua) ? 'Firefox' : /Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : 'navegador';
    return que + ' · ' + nav;
  }
  function soportado() { return typeof navigator !== 'undefined' && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window; }
  function registro() {
    var ic = document.querySelector('link[rel="apple-touch-icon"]') || document.querySelector('link[rel="icon"]');
    var icono = ic && /^https?:/.test(ic.href) ? ic.href : '';
    return navigator.serviceWorker.register(SW + '?sb=' + encodeURIComponent(URL_SB) + '&k=' + encodeURIComponent(P.clave || '') + '&i=' + encodeURIComponent(icono), { scope: './' })
      .then(function () { return navigator.serviceWorker.ready; });
  }
  /** La suscripción de este dispositivo, si la hay (sin pedir nada). */
  function suscripcion() {
    if (!soportado()) return Promise.resolve(null);
    return navigator.serviceWorker.getRegistration('./').then(function (r) { return r ? r.pushManager.getSubscription() : null; }, function () { return null; });
  }
  function deQuienSon() { try { return localStorage.getItem(KA) || ''; } catch (e) { return ''; } }
  function guardarSus(sus) {
    try { localStorage.setItem(KA, S.correo()); } catch (e) { /* el navegador no deja guardar: solo no se recuerda */ }
    var j = sus.toJSON(), k = j.keys || {};
    var a = { endpoint: j.endpoint, p256dh: k.p256dh, auth: k.auth, dispositivo: dispositivo() };
    if (ELIGE) a.zona = zona();
    return capa().rpc('avisos_guardar', a).then(function () { return sus; });
  }
  /** ¿Es de esta clave? Una suscripción hecha con otra clave (otro entorno, claves nuevas) no recibe nada: se rehace. */
  function deEstaClave(sus) {
    var k = sus && sus.options && sus.options.applicationServerKey;
    if (!k) return true;
    var a = new Uint8Array(k), b = deB64url(VAPID);
    if (a.length !== b.length) return false;
    for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
    return true;
  }

  /** T1223 · ¿La pidió otra persona en este dispositivo? Esa no se aprovecha: quien la tuvo conoce su dirección y podría volver a
   *  quedársela. Se da de baja y se pide otra. */
  function deOtraPersona() { var q = deQuienSon(); return !!q && q !== S.correo(); }
  function otraSus(reg, s) {
    return (s ? s.unsubscribe() : Promise.resolve()).then(function () {
      return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: deB64url(VAPID) });
    });
  }
  /**
   * T1223 · Al salir, este dispositivo deja de recibir avisos y se quitan los que aún se ven. Lo que corta es darla de baja en el
   * navegador (también sin conexión); además se le dice a la base, con la llave de quien sale (llave: '' si ya no vale).
   */
  function quitarAlSalir(llave) {
    try { localStorage.removeItem(KA); } catch (e) { /* sin almacenamiento, nada que quitar */ }
    if (!VAPID || !soportado()) return Promise.resolve(false);
    return Promise.resolve(navigator.serviceWorker.getRegistration('./')).then(function (r) {
      if (!r) return false;
      if (r.getNotifications) r.getNotifications().then(function (l) { l.forEach(function (n) { n.close(); }); }, function () { /* los avisos ya vistos se quedan en la pantalla */ });
      return r.pushManager.getSubscription().then(function (s) {
        if (!s) return false;
        var e = s.endpoint;
        if (llave) fetch(URL_SB + '/rest/v1/rpc/avisos_quitar', { method: 'POST', keepalive: true, body: JSON.stringify({ endpoint: e }),
          headers: { apikey: P.clave, Authorization: 'Bearer ' + llave, 'Content-Type': 'application/json' } }).catch(function () { /* al entrar otra persona se vuelve a apuntar */ });
        return s.unsubscribe();
      });
    }).catch(function () { return false; });
  }

  var avisos = !VAPID ? null : {
    /** Cómo está este dispositivo: { soportado, instalada, ios, permiso, activo }. */
    estado: function () {
      var ua = (typeof navigator !== 'undefined' && navigator.userAgent) || '', o = { soportado: soportado(), instalada: instalada(), ios: /iPhone|iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1),
        permiso: 'Notification' in window ? Notification.permission : 'default', activo: false };
      if (!o.soportado) return Promise.resolve(o);
      return suscripcion().then(function (s) { o.activo = !!s && o.permiso === 'granted' && deEstaClave(s); return o; });
    },
    /** Pide permiso (tiene que ser desde un clic), suscribe este dispositivo y lo guarda en la base. */
    activar: function () {
      if (!soportado()) return Promise.reject(new Error('Este navegador no puede recibir avisos.'));
      return Promise.resolve(Notification.requestPermission()).then(function (p) {
        if (p !== 'granted') throw new Error(p === 'denied' ? 'Has dicho que no a los avisos: se cambia en los ajustes del móvil (Notificaciones › ' + ((window.KANBAN || {}).nombreApp || 'Utilo') + ').' : 'Sin permiso no llegan los avisos.');
        return registro();
      }).then(function (reg) {
        return reg.pushManager.getSubscription().then(function (s) {
          return s && deEstaClave(s) && !deOtraPersona() ? s : otraSus(reg, s);
        });
      }).then(guardarSus);
    },
    /** Este dispositivo deja de recibir avisos. */
    desactivar: function () {
      return suscripcion().then(function (s) {
        if (!s) return false;
        var e = s.endpoint;
        return s.unsubscribe().then(function () { return capa().rpc('avisos_quitar', { endpoint: e }); });
      });
    },
    /** Al entrar: si este dispositivo ya los recibe, la base lo sabe al día (y si el móvil ha cambiado la suscripción, la nueva). */
    refrescar: function () {
      if (!soportado() || Notification.permission !== 'granted') return Promise.resolve(false);
      return suscripcion().then(function (s) {
        if (!s || !deEstaClave(s)) return false;
        return (deOtraPersona() ? navigator.serviceWorker.getRegistration('./').then(function (r) { return otraSus(r, s); }) : Promise.resolve(s))
          .then(guardarSus).then(function () { return true; });
      }).catch(function () { return false; });
    },
    /** Un aviso de prueba a mis dispositivos (la función del servidor «avisar», con mi sesión). */
    prueba: function () {
      return capa().rpc('avisar', { titulo: 'Aviso de prueba', texto: 'Toca para abrir la plataforma.', origen: 'Prueba' }, true);
    },
    /** Mis dispositivos y mis últimos avisos (mis_avisos de la base). */
    mios: function () { return capa().rpc('mis_avisos', {}); },
    /** T1153 · ¿Elige cada persona los suyos? Y cambiar lo elegido: { tareas: false, hora: '8:30'… } → lo elegido. */
    elige: ELIGE,
    elegir: function (cambios) { return capa().rpc('avisos_elegir', { cambios: cambios }); }
  };

  /**
   * T0437 · Al tocar un aviso, el service worker (sw.js) dice qué abrir: a la ventana que pone delante y, si la ha abierto
   * nueva, cuando la página le pregunta al arrancar. El iPhone no siempre abre la dirección del aviso. Solo de esta web.
   */
  function irA(url) {
    try {
      var u = new URL(url, location.href);
      if (u.origin === location.origin && u.href !== location.href) location.assign(u.href);
    } catch (e) { /* una dirección rara: se queda donde está */ }
  }
  var swc = avisos && typeof navigator !== 'undefined' ? navigator.serviceWorker : null;
  if (swc && typeof swc.addEventListener === 'function' && typeof swc.getRegistration === 'function') {
    swc.addEventListener('message', function (e) {
      var d = e.data || {};
      if (d.tipo === 'utilo-abrir' && d.url) irA(d.url);
    });
    swc.getRegistration('./').then(function (r) {
      var w = r && (r.active || r.waiting || r.installing);
      if (w) w.postMessage({ tipo: 'utilo-pendiente' });
    }, function () { /* sin él no hay avisos que abrir */ });
  }

  /* ---------- las tablas y las funciones ---------- */

  var funciones = [], servidor = [], cubos = [];
  (M.secciones || []).forEach(function (s) {
    (s.cubos || []).forEach(function (c) { if (cubos.indexOf(c) < 0) cubos.push(c); }); // T0819: los cubos de sus archivos (fotos)
    (s.api || []).forEach(function (f) { if (funciones.indexOf(f) < 0) funciones.push(f); });
    (s.servidor || []).forEach(function (f) { if (servidor.indexOf(f) < 0) servidor.push(f); }); // T0394: las Edge Functions de su api
  });
  var sb = null;
  function capa() {
    if (!sb) sb = window.US.crear({ url: URL_SB, clave: P.clave, token: token, renovar: token, esquema: M.esquema, funciones: funciones.concat(['mi_acceso', 'mi_equipo']), servidor: servidor, cubos: cubos, lista: sesionLista, // T1160
      fetch: function (u, x) { return fetch(u, x); } }); // el de la página (en las pruebas, el del navegador falso)
    return sb;
  }

  /** Las secciones del montaje que ve quien tiene esos roles (sin «menuSi»). La administración, todas menos las «soloSuRol» (T1145:
   *  lo de quien juega en Konamigas, que a quien no juega le saldría vacío). */
  function seccionesDe(mios) {
    var admin = mios.indexOf('admin') >= 0;
    return (M.secciones || []).filter(function (s) {
      return (admin && !s.soloSuRol) || s.perfiles === 'todos' || (Array.isArray(s.perfiles) && s.perfiles.some(function (p) { return mios.indexOf(p) >= 0; }));
    });
  }
  /**
   * T1125 · Mirar lo que ve otra persona («Ver lo que ve»), con sus permisos y sin poder cambiar nada: otra capa, que manda su id
   * en cada lectura (US.crear, «como»). La base solo la deja a los socios. Si no contesta como esa persona (la base aún no lo
   * sabe hacer), error: nunca se enseña lo propio como si fuera suyo. { persona, nombre, roles, secciones, llamar }.
   */
  function mirar(persona) {
    persona = String(persona || '');
    if (!persona) return Promise.reject(new Error('VALIDAR: falta la persona.'));
    var suya = window.US.crear({ url: URL_SB, clave: P.clave, token: token, renovar: token, esquema: M.esquema, funciones: funciones.concat(['mi_acceso']), como: persona,
      fetch: function (u, x) { return fetch(u, x); } });
    return suya.rpc('mi_acceso', {}).then(function (yo) {
      if (!yo || yo.persona !== persona) throw new Error('No se puede ver lo que ve esa persona.');
      var roles = yo.roles || [], mios = roles.map(function (r) { return r.rol; });
      return { persona: persona, nombre: yo.nombre, roles: roles, llamar: suya.llamar,
        secciones: seccionesDe(mios).map(function (s) { return { id: s.id, titulo: tituloDe(s, mios) }; }) };
    });
  }
  /** T0386: la versión publicada y sus novedades (versiones.json, que deja «Publicar» en la carpeta principal de la plataforma, la de
   *  montaje.js: T1130, también desde sus páginas de dentro, /qr/, /catalogo/…). Sin él (local, DEV), ninguna. */
  function versiones() {
    try {
      var m = typeof document !== 'undefined' && document.querySelector('script[src*="montaje.js"]');
      return fetch(new URL('versiones.json', (m && m.src) || location.href).href, { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) { return j && Array.isArray(j.versiones) ? j : null; }, function () { return null; });
    } catch (e) { return Promise.resolve(null); }
  }
  /** Quién eres y qué ves, como lo da «entrar» del motor (lo que lee credDe de nucleo.js). */
  function entrar() {
    var vs = versiones();
    return capa().rpc('mi_acceso', {}).then(function (yo) { return vs.then(function (v) { return [yo, v]; }); }).then(function (x) {
      var yo = x[0], ver = x[1];
      var correo = bajo((leer() || {}).correo || S.correoLocal || '');
      if (!yo) throw accesoError('ACCESO: ' + (correo ? 'la cuenta ' + correo : 'tu cuenta') + ' no tiene acceso a ' + (M.negocio || 'esta web') + '. Pide que te lo den.', { nombre: '', correo: correo });
      var roles = yo.roles || [], orden = M.perfiles || [];
      if (!roles.length) throw accesoError('ACCESO: ' + yo.nombre + ', todavía no tienes ningún rol en ' + (M.negocio || 'esta web') + '. Pide que te lo den.', { nombre: yo.nombre || '', correo: correo });
      var mios = roles.map(function (r) { return r.rol; });
      var alto = roles.slice().sort(function (a, b) { return pos(orden, a.rol) - pos(orden, b.rol); })[0];
      var admin = mios.indexOf('admin') >= 0;
      var suyas = seccionesDe(mios);
      // T0838 · «menuSi»: una función de la base que dice si la sección sale en el menú de quien entra (Tareas, al árbitro que
      // tiene alguna). Si no contesta, sale: mejor de más que perderla.
      return Promise.all(suyas.map(function (s) {
        return s.menuSi && !admin ? capa().rpc(s.menuSi, {}).then(function (v) { return v !== false; }, function () { return true; }) : true;
      })).then(function (salen) {
        var ss = suyas.filter(function (s, i) { return salen[i]; });
        // T0774 · Mías / Todas (MIAS de Listado, el Hoy de Telas): quién más trabaja en la app, de mi_equipo() de la base, solo si
        // alguna sección que ve lo usa (como kcNucleoEquipo_ del motor). Si no contesta, sin equipo: todo es de todos.
        var usa = ss.some(function (s) { return s.config && s.config.MIAS && s.config.MIAS.campo; });
        var eq = usa ? capa().rpc('mi_equipo', {}).then(function (v) { return Array.isArray(v) ? v : []; }, function () { return []; }) : Promise.resolve([]);
        return eq.then(function (equipo) { return [yo, ver, roles, mios, alto, admin, ss, equipo]; });
      });
    }).then(function (x) {
      var yo = x[0], ver = x[1], roles = x[2], mios = x[3], alto = x[4], admin = x[5], equipo = x[7];
      var correo = bajo((leer() || {}).correo || S.correoLocal || '');
      var secciones = x[6].map(function (s) {
        var o = { id: s.id, titulo: tituloDe(s, mios), icono: s.icono, web: s.web, version: s.version, config: s.config || {} };
        if (s.corto && o.titulo === s.titulo) o.corto = s.corto; // T1118: en la barra del móvil
        var enMenu = menuDe(alto.rol).filter(function (m) { return m.id === s.id; })[0];
        if (enMenu && enMenu.titulo) { o.titulo = enMenu.titulo; if (enMenu.corto) o.corto = enMenu.corto; else delete o.corto; } // T1145
        else if (enMenu && enMenu.corto && o.titulo !== s.titulo) o.corto = enMenu.corto; // el de su otro nombre: «Mis partidos», «Partidos»
        if (s.base) o.base = s.base; // T0775: una sección de otro módulo (Mis telas y Ferias, las dos de Listado) carga el JS de ese y se registra con su id
        if (s.enPerfil) o.enPerfil = true;
        if (s.perfil) o.perfil = true; // T0823: pinta también su bloque en el Perfil del marco (perfil(el, ctx) de su JS)
        if (s.menu === false) o.menu = false;
        if (o.titulo !== s.titulo) o.tituloUso = s.titulo; // T1119: para el uso, el de siempre (Ligas, no «Mis partidos» del árbitro)
        if (s.cifra) o.cifra = s.cifra; // T0412: el número del menú (nucleo.js · cifras)
        return o;
      }).filter(function (s) { return s.menu !== false; });
      secciones = ordenar(secciones, menuDe(alto.rol));
      if (avisos) avisos.refrescar(); // T0432: sin esperar
      return {
        persona: yo.nombre, correo: bajo(yo.correo || correo), perfil: alto.nombre + (alto.ambito !== 'todo' && alto.ambito_id && !/^[A-Z]{1,4}\d{3,}$/.test(alto.ambito_id) ? ' en ' + alto.ambito_id : ''), // T0823: sin códigos («Árbitro», no «Árbitro en PAR000001»)
        admin: admin, negocio: M.negocio || '', dev: ENTORNO === 'prod' ? '' : (ENTORNO === 'dev' ? 'DEV' : 'Local') + (RAMA ? ' · ' + decodeURIComponent(RAMA) : '') + ' · Supabase ' + (P.nombre || 'de pruebas') + (M.commit ? ' · ' + M.commit : ''),
        secciones: secciones, version: (ver && ver.version) || M.version || '', versiones: (ver && ver.versiones) || [], persona_id: yo.persona, roles: roles, equipo: equipo,
        perfilEnMenu: M.perfilEnMenu !== false,  // T0415: false, Perfil fuera del menú (con el nombre de la cabecera)
        uso: usoDe(M.uso, mios),                 // T1119: a dónde manda la web su uso (nucleo.uso), solo para los roles que apuntan
        directo: directoDe(M, mios),             // T0777: { tabla de la base: TABLA }, toda la app en directo (nucleo.js · enDirectoTodo)
        buscar: buscarDe(M.buscar, secciones)    // T1050: la lupa (nucleo.buscar), con los grupos de las secciones que ve
      };
    });
  }
  /** T1050 · La lupa (nucleo.buscar del montaje) para quien entra, como kcNucleoBuscar_ del motor: los grupos con alguna
   *  sección que ve; las que no ve se quedan marcadas con ve: false (si se quitaran, sus filas caerían en otra) y la web no
   *  enseña sus filas. Sin ningún grupo, null: no sale la lupa. */
  function buscarDe(b, secciones) {
    if (!b || !Array.isArray(b.grupos)) return null;
    var ve = secciones.map(function (s) { return s.id; });
    var gs = b.grupos.filter(function (g) {
      return g.secciones.some(function (s) { return ve.indexOf(s.id) >= 0; });
    }).map(function (g) {
      return Object.assign({}, g, { secciones: g.secciones.map(function (s) { return Object.assign({}, s, { ve: ve.indexOf(s.id) >= 0 }); }) });
    });
    return gs.length ? { grupos: gs, texto: b.texto || '', placeholder: b.placeholder || '', version: b.version || '' } : null;
  }
  /** T1119 · A dónde manda la web el uso de quien entra (nucleo.uso del montaje), como kcNucleoUso_ del motor: el Supabase de
   *  Utilo de producción en producción y el de DEV en lo demás. Con «perfiles» (nucleo.usoPerfiles), solo quien tiene alguno:
   *  a los demás (las jugadoras de Konamigas, que las hay menores) no les llega a dónde mandar y no se apunta nada. */
  function usoDe(u, mios) {
    var e = u && (ENTORNO === 'prod' ? u.prod : u.dev);
    if (!e || !e.url) return null;
    if (Array.isArray(u.perfiles) && !u.perfiles.some(function (p) { return mios.indexOf(p) >= 0; })) return null;
    var o = { app: u.app, url: e.url, clave: e.clave };
    if (u.sinTexto) o.sinTexto = true;
    return o;
  }
  /** T1163 · Quién escucha toda la app: con «directoPerfiles» (nucleo.directoPerfiles), solo quien tiene alguno. Las jugadoras de
   *  Konamigas (miles) no tienen nada suyo en esas tablas: sus secciones escuchan lo que usan. */
  function directoDe(m, mios) {
    var ps = m.directoPerfiles;
    return m.directo && (!Array.isArray(ps) || ps.some(function (p) { return mios.indexOf(p) >= 0; })) ? m.directo : null;
  }
  /** T1226 · Las tablas que no ven todos los perfiles (montaje · directoSenal) no van en Realtime, que manda los borrados a cualquiera
   *  con cuenta: se escucha al_dia.senales, que dice qué tabla ha cambiado. Quien pregunta por una no nota la diferencia. */
  function conSenal(tablas, senal, alCambiar) {
    var con = (tablas || []).filter(function (t) { return (senal || []).indexOf(t) >= 0; });
    if (!con.length) return { tablas: tablas, alCambiar: alCambiar };
    return {
      tablas: tablas.filter(function (t) { return con.indexOf(t) < 0; }).concat('al_dia.senales'),
      alCambiar: function (t, fila) {
        if (t !== 'senales') return alCambiar(t, fila);
        if (fila && con.indexOf(fila.tabla) >= 0) alCambiar(fila.tabla);
      }
    };
  }
  /** T0829 · El título de una sección para quien entra: el de sus «titulos» si todos sus roles dicen el mismo (Ligas es
   *  «Mis partidos» para quien solo arbitra); si no, el de siempre. */
  function tituloDe(s, mios) {
    var t = s.titulos || {}, x = t[mios[0]];
    return x && mios.every(function (r) { return t[r] === x; }) ? x : s.titulo;
  }
  /** T1145 · El menú del papel más alto de quien entra (nucleo.menu del montaje): [{ id, titulo?, corto? }], en su orden. Sin él, []. */
  function menuDe(rol) { return (M.menu && M.menu[rol]) || []; }
  /** T1145 · Las secciones en ese orden; las que no nombra, detrás y como venían. */
  function ordenar(secciones, menu) {
    var ids = menu.map(function (m) { return m.id; });
    function va(s) { return ids.indexOf(s.id) >= 0; }
    return secciones.filter(va).sort(function (a, b) { return ids.indexOf(a.id) - ids.indexOf(b.id); })
      .concat(secciones.filter(function (s) { return !va(s); }));
  }
  function pos(orden, rol) { var i = orden.indexOf(rol); return i < 0 ? 99 : i; }

  /** Lo que piden el marco y las secciones: { fn, args }. */
  function llamar(api, cuerpo) {
    var fn = cuerpo && cuerpo.fn;
    if (fn === 'nucleoPersonas' || (fn === 'entrar' && cuerpo.como)) return Promise.reject(new Error('COMO: con Supabase no se entra como otra persona.'));
    return (fn === 'entrar' ? entrar() : capa().llamar(fn, cuerpo.args || [])).catch(function (e) {
      if (/^ACCESO:/.test(e.message)) e.acceso = true;
      throw e;
    });
  }

  var S = {
    supabase: true,
    sinComo: true,
    entorno: ENTORNO,
    /** Lo que antes daba «inicio» del motor: el nombre y si es DEV. */
    inicio: function () {
      if (!URL_SB || !P.clave) return Promise.reject(new Error('Esta web no sabe a qué Supabase llamar (falta ' + ENTORNO + ' en su montaje.js).'));
      return Promise.resolve({ negocio: M.negocio || '', titulo: C.nombreApp || M.nombreApp || M.negocio || '', nucleo: { dev: ENTORNO === 'prod' ? '' : (ENTORNO === 'dev' ? 'DEV' : 'Local') + (RAMA ? ' · ' + decodeURIComponent(RAMA) : '') + ' · Supabase ' + (P.nombre || 'de pruebas') } });
    },
    configurar: function () {},
    /** Lo que trae la vuelta de Google (o false si no se venía de allí). La espera nucleo.js antes de pintar. */
    volviendo: null,
    llave: function () { var s = leer(); return s && s.refresh_token ? s.access_token : null; },
    tieneSesion: function () { return S.sesionLocal ? !!S.correoLocal : !!(leer() || {}).refresh_token; },
    correo: function () { return S.correoLocal || (leer() || {}).correo || ''; },
    recordarCorreo: function (correo) { var s = leer(); if (s) { s.correo = bajo(correo); guardar(s); } },
    /** A Google por Supabase Auth: la página se va y vuelve con el código (alVolver). Hay que llamarla desde un clic. */
    entrar: function () {
      var v = verificador();
      try { sessionStorage.setItem(KV, v); } catch (e) { /* el navegador no deja guardar: solo no se recuerda */ }
      return reto(v).then(function (r) {
        var antes = leer();
        location.assign(URL_SB + '/auth/v1/authorize?provider=google&redirect_to=' + encodeURIComponent(vuelta() + location.search) +
          '&code_challenge=' + r + '&code_challenge_method=s256' + (antes && antes.correo ? '&login_hint=' + encodeURIComponent(antes.correo) : ''));
        return new Promise(function () {}); // la página se va
      });
    },
    /** T0391 · Cómo se entra en esta web (montaje.js: nucleo.entrar): 'google' y/o 'codigo', en ese orden en la pantalla. */
    formas: function () { var f = [].concat(M.entrar || ['google']).filter(function (x) { return x === 'google' || x === 'codigo'; }); return f.length ? f : ['google']; },
    pedirCodigo: pedirCodigo,
    entrarConCodigo: entrarConCodigo,
    buzon: buzon,
    correos: correos,
    avisos: avisos,
    llamar: llamar,
    mirar: mirar, // T1125
    /** T1222 · El pase del uso: lo firma la base de esta app con la sesión de quien entra y lo da por bueno el Supabase de Utilo
     *  (functions/uso_pase). u: { app, url, clave }. → { pase, hasta (ms) }, o falla y el uso va sin firmar. */
    usoPase: function (u) {
      return capa().rpc('uso_pase', {}).then(function (pase) {
        return fetch(String(u.url).replace(/\/$/, '') + '/functions/v1/uso_pase', {
          method: 'POST', headers: { apikey: u.clave, 'Content-Type': 'application/json' }, body: JSON.stringify({ app: u.app, pase: pase })
        }).then(function (r) {
          if (!r.ok) throw new Error('El pase del uso no vale (' + r.status + ').');
          return r.json();
        }).then(function (j) { return { pase: pase, hasta: Date.parse(j.hasta) }; });
      });
    },
    seccion: function (api, cuerpo, clave) {
      var quien = (leer() || {}).correo || ''; // T1186: de antes de pedir, que si no se puede renovar la sesión ya no está
      return llamar(api, cuerpo).catch(function (e) {
        if (e.acceso) {
          // T0948 (F44): al cerrar por ACCESO, la copia de las tablas de esa persona tampoco se queda en el dispositivo.
          var yo = '';
          try { yo = (JSON.parse(localStorage.getItem(clave) || 'null') || {}).correo || quien; } catch (x) { yo = quien; }
          borrar(); olvidarLoSuyo(false); try { localStorage.removeItem(clave); } catch (x) { /* sin almacenamiento, nada que quitar */ }
          var recargar = function () { location.reload(); };
          (yo && window.UT && window.UT.olvidar ? window.UT.olvidar(C.clave || 'negocio', yo) : Promise.resolve()).then(recargar, recargar);
        }
        var x = new Error(String(e.message || 'Error').replace(/^(SECCION|ACCESO):\s*/, ''));
        if (e.supabase) x.supabase = e.supabase; // T1183: el código del error, para el uso (uso.js): no lleva datos de nadie
        else if (e.name && e.name !== 'Error') x.supabase = { code: String(e.name), status: 0 };
        throw x;
      });
    },
    conectar: function () { return Promise.resolve(); },
    elegir: function () { return Promise.reject(new Error('Esta web no elige archivos de Drive.')); },
    /** T1223 · Lo que una app hace justo antes de que se borre lo de quien sale (Telas: lo que aún no ha subido, a su cola). */
    antesDeSalir: null,
    /** Cierra la sesión aquí y en Supabase. T1223: y quita del dispositivo lo de esa persona y sus avisos. */
    salir: function () {
      var s = leer();
      try { if (S.antesDeSalir) S.antesDeSalir(S.correo()); } catch (e) { /* que no impida salir */ }
      borrar(); olvidarLoSuyo(true);
      quitarAlSalir(s && s.access_token && s.expires_at > ahora() ? s.access_token : '');
      if (s && s.access_token && URL_SB) fetch(URL_SB + '/auth/v1/logout', { method: 'POST', headers: { apikey: P.clave, Authorization: 'Bearer ' + s.access_token } }).catch(function () { /* aquí ya ha salido; la llave caduca sola */ });
    },
    /** T0386: la capa de Supabase (para las pruebas y el modo local). */
    capa: capa,
    /** T0386: avisos en directo de los cambios en unas tablas de la base (Realtime, con la sesión de quien ha entrado). */
    enDirecto: function (tablas, alCambiar) {
      var s = conSenal(tablas, M.directoSenal, alCambiar);
      return window.US.directo({ url: URL_SB, clave: P.clave, token: token, tablas: s.tablas, alCambiar: s.alCambiar });
    },
    _: { conSenal: conSenal, alVolver: alVolver, sesionDe: sesionDe, entrar: entrar, token: token }
  };
  window.UG = S;
  // Si se vuelve de Google, nucleo.js espera a que la sesión esté guardada.
  S.volviendo = alVolver();
  S.volviendo.catch(function () { /* lo recoge nucleo.js, que espera a esta promesa */ });
})();
