/*
 * Telas · Conectar Claude (T0781) · la pantalla «Permitir» del conector del Claude de Marta con su base.
 *
 * claude.ai añade el conector (clientes/telas/supabase/functions/claude) y manda a Marta al OAuth de Supabase Auth, que la
 * trae aquí con ?authorization_id=…. Aquí:
 *   1. Si no ha entrado en este navegador, entra como en la app: su correo y el código que le llega (en local, el selector de
 *      personas). La sesión es la de la app (window.UG de nucleo/acceso-supabase.js, la misma clave «telas-plataforma»).
 *   2. Se piden a Auth los detalles (GET /auth/v1/oauth/authorizations/<id>): quién pide entrar y adónde vuelve. Si ya lo
 *      había permitido, Auth da directamente la vuelta y se va.
 *   3. «Permitir» o «No permitir» (POST …/consent con { action }) y Auth da la dirección de vuelta a Claude.
 * Si quien pide entrar no vuelve a claude.ai, no se puede permitir (T1204): cualquiera puede registrarse en el OAuth con el
 * nombre «Claude» y mandarle a Marta su enlace. Solo queda «No permitir».
 */
(function () {
  'use strict';
  var UG = window.UG, C = window.KANBAN || {}, M = window.NUCLEO_MONTAJE || {};
  var P = C.supabaseLocal || (M.supabase || {})[UG && UG.entorno] || {};
  var URL_SB = String(P.url || '').replace(/\/+$/, '');
  var ID = new URLSearchParams(location.search).get('authorization_id') || '';
  var caja = document.getElementById('cc');
  var correoPedido = '';

  function texto(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function pintar(html) { caja.innerHTML = '<p class="cc-marca">Marta Canela</p>' + html; }
  function error(m, mas) {
    pintar('<h1>No se ha podido conectar</h1><p class="cc-error">' + texto(m) + '</p>' + (mas || '<p class="cc-nota">Vuelve a Claude y prueba otra vez a conectar Telas.</p>'));
  }

  /** T1129 · Lo que contesta Auth viene en inglés y con palabras técnicas: aquí, lo que le sirve a Marta (lo de Auth, en la consola). */
  function enCastellano(estado, m) {
    if (window.console) console.warn('Auth: ' + estado + ' ' + (m || ''));
    if (estado === 429) return 'Demasiados intentos seguidos. Espera un minuto y vuelve a probar.';
    if ([400, 404, 409, 410, 422].indexOf(estado) >= 0 || /not found|expired|invalid|cannot be processed/i.test(m || '')) return 'La petición de Claude ha caducado o ya se ha usado.';
    return 'Ahora mismo no se puede conectar. Espera un minuto y vuelve a probar.';
  }

  function auth(metodo, ruta, cuerpo) {
    return UG._.token().then(function (t) {
      return fetch(URL_SB + '/auth/v1/oauth/authorizations/' + encodeURIComponent(ID) + ruta, {
        method: metodo,
        headers: { apikey: P.clave, Authorization: 'Bearer ' + t, 'Content-Type': 'application/json', Accept: 'application/json' },
        body: cuerpo ? JSON.stringify(cuerpo) : undefined
      }).catch(function () { var e = new Error('Sin conexión.'); e.red = true; throw e; });
    }).then(function (r) {
      return r.text().then(function (s) {
        var j = null; try { j = s ? JSON.parse(s) : {}; } catch (e) { j = { msg: s }; }
        if (!r.ok) {
          var e = new Error(enCastellano(r.status, j.msg || j.message || j.error_description || j.error));
          if (r.status === 401) e.acceso = true;
          throw e;
        }
        return j;
      });
    });
  }

  /* ---------- entrar ---------- */

  function entrar(aviso) {
    if (UG.sesionLocal) { // modo local: el selector de personas del seed.sql
      pintar('<h1>Conectar Claude con Telas</h1>' + (aviso ? '<p class="cc-error">' + texto(aviso) + '</p>' : '') +
        '<p>Elige con quién entrar.</p><div class="cc-botones"><button class="cc-boton cc-si" type="button" id="cc-entrar">Entrar</button></div>');
      document.getElementById('cc-entrar').onclick = function () { UG.entrar().then(detalles, function (e) { entrar(e.message); }); };
      return;
    }
    pintar('<h1>Conectar Claude con Telas</h1>' + (aviso ? '<p class="cc-error">' + texto(aviso) + '</p>' : '') +
      '<p>Entra con tu cuenta de la app de Telas. Te mandamos un código a tu correo.</p>' +
      '<form id="cc-f"><label for="cc-correo">Tu correo</label><input id="cc-correo" type="email" autocomplete="email" inputmode="email" required value="' + texto(correoPedido || UG.correo()) + '">' +
      '<div class="cc-botones"><button class="cc-boton cc-si" type="submit">Enviarme el código</button></div></form>');
    document.getElementById('cc-f').onsubmit = function (ev) {
      ev.preventDefault();
      var b = this.querySelector('button'); b.disabled = true;
      var c = document.getElementById('cc-correo').value;
      UG.pedirCodigo(c).then(function (x) { correoPedido = x; codigo(''); }, function (e) { b.disabled = false; entrar(e.message); });
    };
    document.getElementById('cc-correo').focus();
  }

  function codigo(aviso) {
    pintar('<h1>Escribe el código</h1>' + (aviso ? '<p class="cc-error">' + texto(aviso) + '</p>' : '') +
      '<p>Te lo hemos mandado a <strong>' + texto(correoPedido) + '</strong>. Si no llega en un par de minutos, mira en el correo no deseado.</p>' +
      '<form id="cc-f"><label for="cc-codigo">Código</label><input id="cc-codigo" inputmode="numeric" autocomplete="one-time-code" required>' +
      '<div class="cc-botones"><button class="cc-boton cc-si" type="submit">Entrar</button><button class="cc-enlace" type="button" id="cc-otro">Usar otro correo</button></div></form>');
    document.getElementById('cc-otro').onclick = function () { entrar(''); };
    document.getElementById('cc-f').onsubmit = function (ev) {
      ev.preventDefault();
      var b = this.querySelector('button'); b.disabled = true;
      UG.entrarConCodigo(correoPedido, document.getElementById('cc-codigo').value).then(detalles, function (e) { codigo(e.message); });
    };
    document.getElementById('cc-codigo').focus();
  }

  /* ---------- permitir ---------- */

  function esClaude(u) {
    try { var x = new URL(u), h = x.hostname; if (x.protocol !== 'https:' && h !== 'localhost') return false; return h === 'claude.ai' || /\.claude\.ai$/.test(h) || h === 'claude.com' || /\.claude\.com$/.test(h) || h === 'localhost' && UG.entorno === 'local'; }
    catch (e) { return false; }
  }

  function detalles() {
    // T1204: metida en otra página no se pinta «Permitir»: no se sabría qué se está tocando.
    if (window.top !== window.self) { error('Abre esta página sola, en su pestaña.'); return Promise.resolve(); }
    pintar('<p class="cc-nota">Cargando…</p>');
    return auth('GET', '').then(function (d) {
      if (d.redirect_url && !d.authorization_id) { irA(d.redirect_url, 'Ya lo habías permitido.'); return; }
      var cliente = (d.client && (d.client.name || d.client.client_name)) || 'Una aplicación';
      var vuelta = d.redirect_uri || (d.client && d.client.redirect_uris && d.client.redirect_uris[0]) || '';
      var host = ''; try { host = new URL(vuelta).hostname; } catch (e) { /* una dirección rara: sin nombre de sitio */ }
      var yo = (d.user && d.user.email) || UG.correo();
      if (!esClaude(vuelta)) {
        pintar('<h1>Esto no es Claude</h1>' +
          '<p class="cc-ojo"><strong>' + texto(cliente) + '</strong> pide usar tu app de Telas, pero no vuelve a Claude, sino a <strong>' + texto(host || 'otro sitio') + '</strong>. No se puede permitir.</p>' +
          '<p>Si no lo has pedido tú, cierra esta página y avisa a Utilo.</p>' +
          '<div class="cc-botones"><button class="cc-boton" type="button" id="cc-no">No permitir</button></div>');
        document.getElementById('cc-no').onclick = function () { decidir('deny', this); };
        return;
      }
      pintar('<h1>¿Dejas que ' + texto(cliente) + ' use tu app de Telas?</h1>' +
        '<p><strong>' + texto(cliente) + '</strong> entrará como <strong>' + texto(yo) + '</strong> y podrá:</p>' +
        '<ul><li>Leer lo que tú ves en la app.</li>' +
        '<li>Cuando se lo pidas, dar de alta y cambiar marcas, proveedores, telas, seguimiento, ferias, documentos y referentes.</li></ul>' +
        '<p class="cc-nota">No borra nada ni toca Economía, Pedidos ni Ajustes. Lo que escriba queda apuntado con «(Claude)». Puedes quitarle el permiso cuando quieras desde Claude (Ajustes › Conectores).</p>' +
        '<div class="cc-botones"><button class="cc-boton cc-si" type="button" id="cc-si">Permitir</button><button class="cc-boton" type="button" id="cc-no">No permitir</button></div>' +
        '<p class="cc-nota" style="margin-top:16px">¿No eres ' + texto(yo) + '? <button class="cc-enlace" type="button" id="cc-salir">Entrar con otra cuenta</button></p>');
      var si = document.getElementById('cc-si');
      si.disabled = true; setTimeout(function () { si.disabled = false; }, 1000); // un doble clic dado en otra ventana no permite nada
      si.onclick = function () { decidir('approve', this); };
      document.getElementById('cc-no').onclick = function () { decidir('deny', this); };
      document.getElementById('cc-salir').onclick = function () { UG.salir(); entrar(''); };
    }, fallo);
  }

  function decidir(accion, b) {
    Array.prototype.forEach.call(caja.querySelectorAll('button'), function (x) { x.disabled = true; });
    b.textContent = accion === 'approve' ? 'Permitiendo…' : 'Un momento…';
    auth('POST', '/consent', { action: accion }).then(function (d) {
      if (!d.redirect_url) throw new Error('No se ha podido volver a Claude.');
      irA(d.redirect_url, accion === 'approve' ? 'Listo: Claude ya puede usar Telas.' : 'No le has dado permiso.');
    }, fallo);
  }

  function irA(u, frase) {
    pintar('<h1>' + texto(frase) + '</h1><p class="cc-nota">Volviendo a Claude…</p>');
    location.assign(u);
  }

  function fallo(e) {
    if (e && e.acceso) return entrar('Tu sesión ha caducado: vuelve a entrar.');
    if (e && (e.red || e instanceof TypeError)) { // TypeError: la red, al renovar la sesión
      error('No hay conexión. Mira la wifi y vuelve a probar.', '<div class="cc-botones"><button class="cc-boton cc-si" type="button" id="cc-otra">Volver a probar</button></div>');
      document.getElementById('cc-otra').onclick = detalles;
      return;
    }
    error((e && e.message) || 'Algo ha fallado.');
  }

  if (!UG || !URL_SB) { error('Esta página no está terminada de instalar. Avisa a Utilo.'); return; }
  if (!ID) { error('Esta página se abre sola desde Claude, al conectar Telas.', '<p class="cc-nota">En Claude: Ajustes › Conectores › Telas › Conectar.</p>'); return; }
  if (UG.tieneSesion()) detalles(); else entrar('');
})();
