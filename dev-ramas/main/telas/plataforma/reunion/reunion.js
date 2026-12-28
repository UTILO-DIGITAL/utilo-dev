/*
 * La reunión en el iPad del cliente · T0793 · web/telas/plataforma/reunion/
 *
 * Sin cuenta: el cliente escribe el código de 4 cifras que sale en el Mac de Marta (o lo trae el QR en ?c=). Con el código bueno
 * (reunion_unirse) le llega el catálogo para marcas y una llave para esta reunión, y se mueve libre por él (catalogo.js).
 * - T0802 · Sin conexión (sin-red.js, sin-red-ipad.js): la página, el catálogo y las fotos quedan en el iPad. Si se corta, no se le
 *   dice nada al cliente: sigue mirando y lo que hace llega después, con su hora. Al recargar sigue con la misma reunión. En la
 *   pantalla del código, «Ver el catálogo» enseña el guardado, sin código y sin contárselo a nadie; al volver la conexión, con
 *   el iPad quieto, vuelve a pedir el código.
 * - Lo que hace (abre una tela, la cierra con cuántos segundos la ha tenido abierta, otro color, filtra una técnica, busca algo)
 *   se va apuntando y se manda en tandas cada 1,5 s (reunion_contar). Sin conexión, se queda en la cola y sale al volver.
 * - Una búsqueda se cuenta cuando se deja de escribir (0,9 s) y tiene 3 letras o más; borrarla también se cuenta (vacía).
 * - Cada 2 s pregunta (reunion_estado) si la reunión sigue y si Marta le enseña una tela: se abre sola, con «Te la enseña
 *   Marta». Si Marta acaba la reunión, vuelve a pedir el código.
 * - T0801 · En castellano o en inglés (../../catalogo/idioma.js): de entrada, el idioma del aparato, y «ES | EN» arriba. Los avisos
 *   se guardan en castellano y se escriben en el idioma puesto; a Marta le llega todo en castellano.
 * - T1129 · Al acabar una reunión, el catálogo queda como recién abierto: sin la búsqueda, el filtro ni el idioma del cliente
 *   que se va. Al recargar a mitad de una, el idioma elegido sigue.
 * - El código se guarda en esta pestaña (sessionStorage): al recargar, vuelve a entrar sin escribirlo.
 */
(function () {
  'use strict';
  var C = window.KANBAN || {};
  var M = window.NUCLEO_MONTAJE || {};
  var ENTORNO = C.supabaseLocal ? 'local' : /\/dev-ramas?\//.test(location.pathname) ? 'dev' : 'prod';
  var SB = C.supabaseLocal || (M.supabase || {})[ENTORNO] || {};
  var CAT = window.CATALOGO;
  var I = window.TELAS_IDIOMA, t = I.t; // T0801
  var $ = function (id) { return document.getElementById(id); };
  var GUARDA = 'telas_reunion_codigo';

  var S = window.TELAS_IPAD_SIN_RED, SR = window.TELAS_SIN_RED; // T0802
  var codigo = '', llave = '', visto = 0, invitado = false, tInvitado = null, tocado = 0, mandando = false, abiertaEn = 0, mirando = '', tBusca = null, tEstado = null;

  function deRed(m) { var e = new Error(m); e.red = true; return e; }
  /** Llama a la base; si no contesta en 10 s, como sin conexión. */
  function llamar(fn, cuerpo) {
    var t = null;
    return Promise.race([pedir(fn, cuerpo), new Promise(function (bien, mal) { t = setTimeout(function () { mal(deRed('Sin conexión. Mira la wifi del iPad y vuelve a probar.')); }, 10000); })])
      .then(function (r) { clearTimeout(t); return r; }, function (e) { clearTimeout(t); throw e; });
  }
  function pedir(fn, cuerpo) {
    if (!SB.url) return Promise.reject(new Error('No hay conexión con la base.'));
    return fetch(String(SB.url).replace(/\/$/, '') + '/rest/v1/rpc/' + fn, {
      method: 'POST', headers: { 'Content-Type': 'application/json', apikey: SB.clave, Authorization: 'Bearer ' + SB.clave },
      body: JSON.stringify(cuerpo || {})
    }).catch(function () { throw deRed('Sin conexión. Mira la wifi del iPad y vuelve a probar.'); }).then(function (r) {
      return r.text().then(function (x) {
        var j = null; try { j = x ? JSON.parse(x) : null; } catch (e) { j = null; }
        if (r.ok) return j;
        if (r.status >= 500 || !j) throw deRed('No se ha podido conectar. Prueba otra vez.');
        throw new Error(j.message || 'No se ha podido conectar. Prueba otra vez.');
      });
    });
  }

  /* ---------- el código ---------- */

  function pintarCajas() {
    var cajas = $('ru-cajas').children;
    for (var i = 0; i < 4; i++) { cajas[i].textContent = codigo[i] || ''; cajas[i].className = i === codigo.length ? 'ru-aqui' : ''; }
  }
  /** Un aviso bajo el código: en rojo si es un error; en gris («neutro») si no lo es (la reunión ha acabado). */
  function error(m, neutro) { var e = $('ru-error'); error.dicho = m || ''; e.textContent = I.error(m || ''); e.hidden = !m; e.classList.toggle('ru-neutro', !!neutro); }
  function pedirCodigo(m, neutro) {
    var habia = llave || invitado;
    if (llave) S.acabada(llave);
    llave = ''; codigo = ''; invitado = false;
    try { sessionStorage.removeItem(GUARDA); } catch (e) {}
    clearInterval(tEstado); clearInterval(tInvitado); clearTimeout(tBusca);
    if (CAT) { CAT.cerrar(); CAT.limpiar(); }
    if (habia) I.deEntrada();
    $('ca-principal').hidden = true; $('ca-barra').hidden = true; $('ru-con').hidden = true;
    $('ru-codigo').hidden = false;
    pintarCajas(); error(m || '', neutro); ofrecer(navigator.onLine === false);
  }
  /** T0802 · «Ver el catálogo»: solo sin conexión y si el iPad tiene uno guardado de hace poco. */
  function ofrecer(sinRed) {
    var hay = !!(sinRed && S.catalogo());
    $('ru-ver').hidden = !hay;
    if (hay) error('Ahora no hay conexión para comprobar el código.', true);
  }
  function verSinCodigo() {
    var c = S.catalogo(); if (!c) return;
    dentro(c); invitado = true; tocado = Date.now(); $('ru-con').hidden = true;
    tInvitado = setInterval(function () {
      if (!$('ca-ficha').hidden || Date.now() - tocado < 30000) return; // hay alguien mirando
      llamar('reunion_estado', { la_llave: '' }).then(function () { if (invitado) pedirCodigo(''); }, function () {});
    }, 5000);
  }
  function dentro(catalogo) {
    $('ru-codigo').hidden = true; $('ca-principal').hidden = false; $('ru-con').hidden = false;
    CAT.poner(catalogo || {});
  }
  /** Con la reunión, recién unida o seguida de lo guardado. */
  function entrar(r) {
    llave = r.llave; visto = Number(r.visto) || 0;
    dentro(r.catalogo);
    clearInterval(tEstado); tEstado = setInterval(estado, 2000);
  }
  function teclear(n) {
    if (codigo.length >= 4) return;
    codigo += n; pintarCajas(); error('');
    if (codigo.length === 4) unirse(codigo);
  }
  function borrar() { codigo = codigo.slice(0, -1); pintarCajas(); error(''); }

  function unirse(c) {
    $('ru-teclado').classList.add('ru-espera');
    return llamar('reunion_unirse', { el_codigo: c }).then(function (r) {
      $('ru-teclado').classList.remove('ru-espera');
      if (!r || r.error || !r.llave) {
        // T1129: la de antes acabó con el iPad cerrado: quien llega ahora es otro.
        if (c === guardado) { guardado = ''; try { sessionStorage.removeItem(GUARDA); } catch (e) {} I.deEntrada(); }
        codigo = ''; pintarCajas(); error((r && r.error) || 'Ese código no vale.'); return;
      }
      try { sessionStorage.setItem(GUARDA, c); } catch (e) {}
      S.unida(c, r);
      entrar({ llave: r.llave, visto: r.ensenaN, catalogo: r.catalogo });
      SR.preparar(r.catalogo);
    }, function (e) {
      $('ru-teclado').classList.remove('ru-espera');
      var g = e.red && S.seguir(c);
      if (g) { try { sessionStorage.setItem(GUARDA, c); } catch (x) {} return entrar(g); }
      codigo = ''; pintarCajas(); error(e.message); if (e.red) ofrecer(true);
    });
  }

  /* ---------- lo que hace el cliente ---------- */

  function apuntar(ev) { if (llave) S.apuntar(llave, ev); }
  function mandar() {
    var tanda = !mandando && S.tanda(); if (!tanda) return;
    mandando = true;
    llamar('reunion_contar', { la_llave: tanda.llave, los_eventos: tanda.eventos }).then(function (r) {
      mandando = false;
      S.mandada(tanda);
      if (r && r.activa === false && tanda.llave === llave) pedirCodigo('La reunión ha acabado. Gracias por venir.', true);
    }, function (e) { mandando = false; if (!e.red) S.mandada(tanda); }); // sin conexión, se queda en la cola; si la base no lo quiere, fuera
  }
  function estado() {
    if (!llave) return;
    llamar('reunion_estado', { la_llave: llave }).then(function (r) {
      if (!r) return;
      if (r.activa === false) return pedirCodigo('La reunión ha acabado. Gracias por venir.', true);
      if (Number(r.ensenaN) > visto && r.ensena) { visto = Number(r.ensenaN); CAT.abrir(r.ensena, 'marta'); }
    }, function () {});
  }

  if (!CAT) return;
  CAT.extraFicha(function (tela, via) { return via === 'marta' ? '<p class="ru-ensena">' + t('Te la enseña Marta') + '</p>' : ''; });
  I.oir(function () { $('ru-error').textContent = I.error(error.dicho || ''); });
  CAT.oir(function (ev, x) {
    if (ev === 'filtro') apuntar({ tipo: 'filtro', texto: x });
    else if (ev === 'busca') {
      clearTimeout(tBusca);
      var q = String(x || '').trim();
      tBusca = setTimeout(function () { if (q.length >= 3 || !q) apuntar({ tipo: 'busca', texto: q }); }, 900);
    } else if (ev === 'abre') {
      if (x.id !== mirando || x.via !== 'marta') abiertaEn = Date.now(); // T1129: si Marta enseña la que ya tiene abierta, el rato sigue
      mirando = x.id;
      apuntar({ tipo: 'abre', tela: x.id, texto: x.via === 'color' ? 'color:' + x.desde : x.via });
    } else if (ev === 'cierra') {
      apuntar({ tipo: 'cierra', tela: x.id, segundos: abiertaEn ? Math.round((Date.now() - abiertaEn) / 1000) : 0 });
      abiertaEn = 0; mirando = '';
    }
  });
  // Al irse de la página (o dejar el iPad), cierra la ficha abierta y manda lo que quede.
  document.addEventListener('visibilitychange', function () { if (document.hidden) mandar(); });

  setInterval(mandar, 1500); // también lo de una reunión de antes, con el código delante
  $('ru-ver').addEventListener('click', verSinCodigo);
  document.addEventListener('pointerdown', function () { tocado = Date.now(); });
  window.addEventListener('offline', function () { if (!$('ru-codigo').hidden) ofrecer(true); });
  window.addEventListener('online', function () { if (!$('ru-codigo').hidden && !$('ru-ver').hidden) { $('ru-ver').hidden = true; error(''); } });

  $('ru-teclado').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || $('ru-teclado').classList.contains('ru-espera')) return;
    if (b.hasAttribute('data-borrar')) borrar(); else teclear(b.getAttribute('data-n'));
  });
  document.addEventListener('keydown', function (e) {
    if ($('ru-codigo').hidden) return;
    if (/^[0-9]$/.test(e.key)) teclear(e.key); else if (e.key === 'Backspace') borrar();
  });

  var deQr = (/[?&]c=(\d{4})\b/.exec(location.search) || [])[1] || '';
  var guardado = ''; try { guardado = sessionStorage.getItem(GUARDA) || ''; } catch (e) {}
  if (deQr && guardado && deQr !== guardado) I.deEntrada(); // T1129: otra reunión
  if (deQr) history.replaceState(null, '', location.pathname); // que el código no se quede en la dirección
  pedirCodigo('');
  if (deQr || guardado) { codigo = deQr || guardado; pintarCajas(); unirse(codigo); }
  else SR.preparar(null); // T0802: la página, para que el iPad la abra sin conexión
})();
