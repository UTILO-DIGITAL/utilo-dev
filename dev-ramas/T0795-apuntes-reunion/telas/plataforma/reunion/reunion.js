/*
 * La reunión en el iPad del cliente · T0793 · web/telas/plataforma/reunion/
 *
 * Sin cuenta: el cliente escribe el código de 4 cifras que sale en el Mac de Marta (o lo trae el QR en ?c=). Con el código bueno
 * (reunion_unirse) le llega el catálogo para marcas y una llave para esta reunión, y se mueve libre por él (catalogo.js).
 * - Lo que hace (abre una tela, la cierra con cuántos segundos la ha tenido abierta, otro color, filtra una técnica, busca algo)
 *   se va apuntando y se manda en tandas cada 1,5 s (reunion_contar). Sin conexión, se queda en la cola y sale al volver.
 * - Una búsqueda se cuenta cuando se deja de escribir (0,9 s) y tiene 3 letras o más; borrarla también se cuenta (vacía).
 * - Cada 2 s pregunta (reunion_estado) si la reunión sigue y si Marta le enseña una tela: se abre sola, con «Te la enseña
 *   Marta». Si Marta acaba la reunión, vuelve a pedir el código.
 * - T0801 · En castellano o en inglés (../../catalogo/idioma.js): de entrada, el idioma del aparato, y «ES | EN» arriba. Los avisos
 *   se guardan en castellano y se escriben en el idioma puesto; a Marta le llega todo en castellano.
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

  var codigo = '', llave = '', visto = 0, cola = [], mandando = false, abiertaEn = 0, tBusca = null, tEstado = null, tCola = null;

  function llamar(fn, cuerpo) {
    if (!SB.url) return Promise.reject(new Error('No hay conexión con la base.'));
    return fetch(String(SB.url).replace(/\/$/, '') + '/rest/v1/rpc/' + fn, {
      method: 'POST', headers: { 'Content-Type': 'application/json', apikey: SB.clave, Authorization: 'Bearer ' + SB.clave },
      body: JSON.stringify(cuerpo || {})
    }).catch(function () { throw new Error('Sin conexión. Mira la wifi del iPad y vuelve a probar.'); }).then(function (r) {
      return r.text().then(function (x) {
        var j = null; try { j = x ? JSON.parse(x) : null; } catch (e) { j = null; }
        if (r.ok) return j;
        throw new Error((j && j.message) || 'No se ha podido conectar. Prueba otra vez.');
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
    llave = ''; codigo = '';
    try { sessionStorage.removeItem(GUARDA); } catch (e) {}
    clearInterval(tEstado); clearInterval(tCola);
    if (CAT) CAT.cerrar();
    $('ca-principal').hidden = true; $('ca-barra').hidden = true; $('ru-con').hidden = true;
    $('ru-codigo').hidden = false;
    pintarCajas(); error(m || '', neutro);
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
      if (!r || r.error || !r.llave) { codigo = ''; pintarCajas(); error((r && r.error) || 'Ese código no vale.'); return; }
      llave = r.llave; visto = Number(r.ensenaN) || 0;
      try { sessionStorage.setItem(GUARDA, c); } catch (e) {}
      $('ru-codigo').hidden = true; $('ca-principal').hidden = false;
      $('ru-con').hidden = false;
      CAT.poner(r.catalogo || {});
      tEstado = setInterval(estado, 2000);
      tCola = setInterval(mandar, 1500);
    }, function (e) {
      $('ru-teclado').classList.remove('ru-espera');
      codigo = ''; pintarCajas(); error(e.message);
    });
  }

  /* ---------- lo que hace el cliente ---------- */

  function apuntar(ev) { if (llave) cola.push(ev); }
  function mandar() {
    if (mandando || !cola.length || !llave) return;
    mandando = true;
    var tanda = cola.slice(0, 50);
    llamar('reunion_contar', { la_llave: llave, los_eventos: tanda }).then(function (r) {
      mandando = false;
      cola = cola.slice(tanda.length);
      if (r && r.activa === false) pedirCodigo('La reunión ha acabado. Gracias por venir.', true);
    }, function () { mandando = false; }); // sin conexión: se queda en la cola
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
      abiertaEn = Date.now();
      apuntar({ tipo: 'abre', tela: x.id, texto: x.via === 'color' ? 'color:' + x.desde : x.via });
    } else if (ev === 'cierra') {
      apuntar({ tipo: 'cierra', tela: x.id, segundos: abiertaEn ? Math.round((Date.now() - abiertaEn) / 1000) : 0 });
      abiertaEn = 0;
    }
  });
  // Al irse de la página (o dejar el iPad), cierra la ficha abierta y manda lo que quede.
  document.addEventListener('visibilitychange', function () { if (document.hidden) mandar(); });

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
  if (deQr) history.replaceState(null, '', location.pathname); // que el código no se quede en la dirección
  pedirCodigo('');
  if (deQr || guardado) { codigo = deQr || guardado; pintarCajas(); unirse(codigo); }
})();
