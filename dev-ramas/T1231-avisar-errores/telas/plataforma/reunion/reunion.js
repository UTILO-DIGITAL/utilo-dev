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
 * - Cada 2 s pregunta (reunion_estado) si la reunión sigue y si Marta le propone una tela. Si Marta acaba la reunión, vuelve a pedir
 *   el código.
 * - T1173 · La propuesta no abre nada sola: sale un aviso abajo a la izquierda («Marta te propone ver esto», «Ver» y la X) y lo que
 *   mira no se mueve. Sigue hasta que la abre, lo cierra, llega a esa tela por su cuenta o Marta propone otra; mientras Marta
 *   repasa, no sale. Al salir de la propuesta vuelve a lo que miraba. A Marta le llega que ha salido y que lo ha cerrado, como un
 *   filtro más («propuesta:llega:3», «propuesta:cerrada:3», con el número de la propuesta).
 * - T0801 · En castellano o en inglés (../../catalogo/idioma.js): de entrada, el idioma del aparato, y «ES | EN» arriba. Los avisos
 *   se guardan en castellano y se escriben en el idioma puesto; a Marta le llega todo en castellano.
 * - T1129 · Al acabar una reunión, el catálogo queda como recién abierto: sin la búsqueda, el filtro ni el idioma del cliente
 *   que se va. Al recargar a mitad de una, el idioma elegido sigue.
 * - T1151 · «Me gusta», en la ficha y por color: se cuenta (gusta, nogusta) y Marta lo ve; no apunta nada por ella. Arriba, «Te
 *   gustan N» abre las que ha marcado, y ahí las puede quitar; encima de las telas, «Lo último»: 5 telas y 3 búsquedas. Nunca
 *   cuánto rato ni cuántas veces. Cuando Marta toca «Acabar» (repaso) salen solas las marcadas, y al guardarla se quedan hasta
 *   que se toca «Cerrar» o pasan 10 minutos. Sin ninguna marcada, se despide como siempre. Todo se borra al acabar.
 * - El código se guarda en esta pestaña (sessionStorage): al recargar, vuelve a entrar sin escribirlo.
 */
(function () {
  'use strict';
  var C = window.KANBAN || {};
  var M = window.NUCLEO_MONTAJE || {};
  var ENTORNO = C.supabaseLocal ? 'local' : /\/dev-ramas?\//.test(location.pathname) ? 'dev' : 'prod';
  var SB = C.supabaseLocal || (M.supabase || {})[ENTORNO] || {};
  var CAT = window.CATALOGO, K = window.TELAS_CATALOGO;
  var I = window.TELAS_IDIOMA, t = I.t; // T0801
  var $ = function (id) { return document.getElementById(id); };
  var GUARDA = 'telas_reunion_llave', CIFRAS = 6; // T1225: al recargar se vuelve con la llave; el código ya está cerrado

  var S = window.TELAS_IPAD_SIN_RED, SR = window.TELAS_SIN_RED; // T0802
  var codigo = '', llave = '', visto = 0, invitado = false, tInvitado = null, tocado = 0, mandando = false, abiertaEn = 0, tBusca = null, tEstado = null;
  // T1151: lo suyo (S.suyo); la capa con las marcadas: '' | 'lista' | 'repaso' (la ha sacado Marta) | 'fin' (la reunión ha acabado).
  var suyo = S.suyo(''), capa = '', quitadas = {}, repasando = false, tFin = null, quitarPaso = null, FIN = 10 * 60000;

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
    for (var i = 0; i < CIFRAS; i++) { cajas[i].textContent = codigo[i] || ''; cajas[i].className = i === codigo.length ? 'ru-aqui' : ''; }
  }
  /** Un aviso bajo el código: en rojo si es un error; en gris («neutro») si no lo es (la reunión ha acabado). */
  function error(m, neutro) { var e = $('ru-error'); error.dicho = m || ''; e.textContent = I.error(m || ''); e.hidden = !m; e.classList.toggle('ru-neutro', !!neutro); }
  function pedirCodigo(m, neutro) {
    var habia = llave || invitado || capa === 'fin';
    if (llave) S.acabada(llave);
    clearInterval(tFin); suyo = S.suyo(''); repasando = false; cerrarCapa();
    llave = ''; codigo = ''; invitado = false; conRed();
    try { sessionStorage.removeItem(GUARDA); } catch (e) { /* sin almacenamiento, nada que quitar */ }
    clearInterval(tEstado); clearInterval(tInvitado); clearTimeout(tBusca);
    if (CAT) { CAT.cerrar(); CAT.limpiar(); }
    if (habia) I.deEntrada();
    $('ca-principal').hidden = true; $('ca-barra').hidden = true; $('ru-con').hidden = true;
    $('ru-codigo').hidden = false; pintarSuyo();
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
      llamar('reunion_estado', { la_llave: '' }).then(function () { if (invitado) pedirCodigo(''); }, function () { /* sigue con el código */ });
    }, 5000);
  }
  function dentro(catalogo) {
    $('ru-codigo').hidden = true; $('ca-principal').hidden = false; $('ru-con').hidden = false;
    CAT.poner(catalogo || {}); pintarSuyo();
  }
  /** Con la reunión, recién unida o seguida de lo guardado. */
  function entrar(r) {
    llave = r.llave; suyo = S.suyo(llave);
    visto = suyo.visto == null ? Number(r.visto) || 0 : suyo.visto; // T1173: al recargar, desde la última que le salió
    suyo.visto = visto; S.guardarSuyo(llave, suyo);
    dentro(r.catalogo); decirIdioma();
    clearInterval(tEstado); tEstado = setInterval(estado, 2000);
  }
  function teclear(n) {
    if (codigo.length >= CIFRAS) return;
    codigo += n; pintarCajas(); error('');
    if (codigo.length === CIFRAS) unirse(codigo);
  }
  function borrar() { codigo = codigo.slice(0, -1); pintarCajas(); error(''); }

  function unirse(c) {
    $('ru-teclado').classList.add('ru-espera');
    // T1204: primero el turno (así todo código probado queda contado) y con él, la respuesta.
    return llamar('reunion_unirse', { el_codigo: c }).then(function (t) {
      if (!t || !t.turno) return t;
      var otra = function () { return llamar('reunion_unirse', { el_codigo: c, el_turno: t.turno }); };
      // T1225: el código se cierra al entrar. Si la respuesta se pierde, con el mismo turno la base la repite.
      return otra().catch(function (e) { if (!e.red) throw e; return new Promise(function (r) { setTimeout(r, 1000); }).then(otra); });
    }).then(function (r) {
      $('ru-teclado').classList.remove('ru-espera');
      if (!r || r.error || !r.llave) {
        // T1129: la de antes acabó con el iPad cerrado: quien llega ahora es otro.
        var seguia = c === guardado;
        if (seguia) { guardado = ''; try { sessionStorage.removeItem(GUARDA); } catch (e) { /* sin almacenamiento, nada que quitar */ } S.olvidar(); I.deEntrada(); }
        codigo = ''; pintarCajas(); if (!seguia) error((r && r.error) || 'Ese código no vale.'); return;
      }
      try { sessionStorage.setItem(GUARDA, r.llave); } catch (e) { /* el navegador no deja guardar: solo no se recuerda */ }
      S.unida(r);
      entrar({ llave: r.llave, visto: r.ensenaN, catalogo: r.catalogo });
      SR.preparar(r.catalogo);
    }, function (e) {
      $('ru-teclado').classList.remove('ru-espera');
      var g = e.red && S.seguir(c);
      if (g) { entrar(g); return sinRed(true); }
      codigo = ''; pintarCajas(); error(e.message); if (e.red) ofrecer(true);
    });
  }

  /* ---------- lo que hace el cliente ---------- */

  function apuntar(ev) { if (llave) S.apuntar(llave, ev); }
  /** T1152 · En qué idioma lo ve: en ese le escribe Marta después. Va como un filtro más («suyas:1»). */
  function decirIdioma() { apuntar({ tipo: 'filtro', texto: 'idioma:' + I.actual() }); }
  function mandar() {
    var tanda = !mandando && S.tanda(); if (!tanda) return;
    mandando = true;
    llamar('reunion_contar', { la_llave: tanda.llave, los_eventos: tanda.eventos }).then(function (r) {
      mandando = false; conRed();
      S.mandada(tanda);
      if (r && r.activa === false && tanda.llave === llave) acabar();
    }, function (e) { mandando = false; if (!e.red) S.mandada(tanda); else sinRed(); }); // sin conexión, se queda en la cola; si la base no lo quiere, fuera
  }
  function estado() {
    if (!llave) return;
    llamar('reunion_estado', { la_llave: llave }).then(function (r) {
      if (!r) return;
      conRed();
      if (r.activa === false) return acabar();
      if (!!r.repaso !== repasando) {
        repasando = !!r.repaso;
        if (repasando && marcadas().length) abrirCapa('repaso'); else if (!repasando && capa === 'repaso') cerrarCapa();
        pintarPropuesta();
      }
      if (Number(r.ensenaN) > visto && r.ensena) proponer(r.ensena, Number(r.ensenaN));
    }, function (e) { if (e.red) sinRed(); });
    preguntar();
  }

  /* ---------- T1225 · sin conexión: puede que llegue otro cliente ----------
   * El iPad no se entera de que Marta ha acabado. Con 10 s de corte sale una franja con «Empezar de nuevo» y, si nadie lo toca en 3
   * minutos y hay algo del anterior a la vista, lo pregunta. Empezar de nuevo limpia la pantalla; lo que marcó el anterior sigue en la
   * cola y le llega a Marta al volver (lo de después de acabar la reunión, la base lo descarta: T0802). */
  var CORTE = 10000, QUIETO = 3 * 60000, cortado = 0;
  /** ya: es seguro (se ha abierto sin conexión), sin esperar los 10 s. */
  function sinRed(ya) {
    if (!cortado || ya) cortado = ya ? Date.now() - CORTE : Date.now();
    if (llave && Date.now() - cortado >= CORTE) ponerCorte(true);
  }
  function conRed() { cortado = 0; ponerCorte(false); }
  function ponerCorte(si) {
    if (si === !$('ru-corte').hidden) return;
    $('ru-corte').hidden = !si; document.body.classList.toggle('ru-cortado', si);
    if (si) tocado = Date.now(); else $('ru-sigues').hidden = true;
  }
  function preguntar() {
    if ($('ru-corte').hidden || !$('ru-sigues').hidden || repasando || capa === 'fin' || Date.now() - tocado < QUIETO) return;
    if (!marcadas().length && !suyo.vistas.length && !suyo.busquedas.length) return;
    $('ru-sigues').hidden = false; $('ru-sigues').querySelector('[data-sigo]').focus({ preventScroll: true });
  }
  function deNuevo() {
    clearTimeout(tBusca); cerrarCapa(); CAT.cerrar(); CAT.limpiar();
    suyo = { gusta: {}, vistas: [], busquedas: [], propuesta: null, visto: visto, nuevo: true };
    $('ru-sigues').hidden = true; tocado = Date.now(); I.deEntrada();
    guardarSuyo(); CAT.sellos(); window.scrollTo(0, 0);
  }

  /* ---------- T1173 · la tela que le propone Marta ---------- */

  function proponer(id, n) {
    visto = suyo.visto = n;
    // La que ya tiene delante no necesita aviso, y una que no está en su catálogo no se puede abrir.
    suyo.propuesta = tela(id) && CAT.abierta() !== id ? { tela: id, n: n } : null;
    apuntar({ tipo: 'filtro', tela: id, texto: 'propuesta:llega:' + n });
    guardarSuyo();
  }
  /** El aviso. Solo se vuelve a pintar si cambia: que no parpadee ni pierda el toque. */
  function pintarPropuesta() {
    var c = $('ru-propuesta'), p = llave && !repasando && capa !== 'fin' ? suyo.propuesta : null, x = p && tela(p.tela);
    var html = !x ? '' : '<span class="ru-pro-foto">' + img(x) + '</span><p><span>' + texto(t('Marta te propone ver esto')) + '</span><b>' + texto(nombre(x)) + '</b></p>' +
      '<button class="ca-boton ca-principal-b" type="button" data-ver-propuesta>' + texto(t('Ver')) + '</button>' +
      '<button class="ru-pro-x" type="button" data-cerrar-propuesta aria-label="' + texto(t('Cerrar el aviso')) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6 18 18M18 6 6 18"/></svg></button>';
    document.body.classList.toggle('ru-con-propuesta', !!x);
    if (pintarPropuesta.puesto === html) return;
    pintarPropuesta.puesto = html; c.innerHTML = html; c.hidden = !x;
  }
  function verPropuesta() {
    var p = suyo.propuesta, id = CAT.abierta(), antes = CAT.volver(), y = $('ca-ficha').scrollTop, volver = null; if (!p) return;
    if (capa === 'lista') { cerrarCapa(); volver = { texto: function () { return t('Volver a las que te gustan'); }, hacer: function () { abrirCapa('lista'); } }; }
    else if (id) volver = { texto: function () { return t('Volver a «{nombre}»', { nombre: K.titulo(tela(id)) }); },
      hacer: function () { CAT.abrir(id, 'vuelve', antes); $('ca-ficha').scrollTop = y; } };
    CAT.abrir(p.tela, 'marta', volver); // al abrirse, se quita el aviso (CAT.oir)
  }
  function cerrarPropuesta() {
    var p = suyo.propuesta; if (!p) return;
    suyo.propuesta = null;
    apuntar({ tipo: 'filtro', tela: p.tela, texto: 'propuesta:cerrada:' + p.n });
    guardarSuyo();
  }

  /* ---------- T1151 · lo suyo: «Me gusta», lo último y el resumen ---------- */

  function tela(id) { return ((CAT.datos() || {}).telas || []).filter(function (x) { return x.id === id; })[0]; }
  function texto(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  /** Las que ha marcado, por orden (las que ya no están en el catálogo, fuera). */
  function marcadas(de) { var g = de || suyo.gusta; return Object.keys(g).filter(tela).sort(function (a, b) { return g[a] - g[b]; }); }
  /** Lo nuevo, delante y sin repetir. */
  function delante(l, x, n) { return [x].concat(l.filter(function (y) { return y !== x; })).slice(0, n); }
  function guardarSuyo() { if (llave) S.guardarSuyo(llave, suyo); pintarSuyo(); }
  function img(x) { return x.foto ? '<img src="' + texto(K.mini(x.foto)) + '" alt="" referrerpolicy="no-referrer">' : '<span class="ca-sin">' + texto(t('Sin foto')) + '</span>'; }
  /** El título de una tela y, si es el de su diseño, su color. */
  function nombre(x) { var a = K.titulo(x), b = I.color(x.color); return b && b !== a ? a + ', ' + b : a; }

  function marcar(id) {
    if (!llave) return;
    if (suyo.gusta[id]) { if (capa) quitadas[id] = suyo.gusta[id]; delete suyo.gusta[id]; apuntar({ tipo: 'nogusta', tela: id }); }
    else { suyo.gusta[id] = quitadas[id] || Date.now(); delete quitadas[id]; apuntar({ tipo: 'gusta', tela: id }); }
    guardarSuyo(); CAT.sellos();
    var b = $('ca-ficha').querySelector('[data-gusta="' + id + '"]'); if (b) b.setAttribute('aria-pressed', String(!!suyo.gusta[id]));
  }
  /** «Te gustan N», arriba, y «Lo último», encima de las telas. */
  function pintarSuyo() {
    var b = $('ru-tuyas'), u = $('ru-ultimo'), n = llave ? marcadas().length : 0;
    pintarPropuesta();
    b.hidden = !llave;
    b.innerHTML = CAT.corazon + '<span>' + texto(t('Te gustan')) + '</span>' + (n ? '<b>' + n + '</b>' : '');
    b.classList.toggle('ru-alguna', n > 0);
    b.setAttribute('aria-label', t('Te gustan') + (n ? ' (' + n + ')' : ''));
    var vs = llave ? suyo.vistas.filter(tela).slice(0, 5) : [], qs = llave ? suyo.busquedas : [];
    u.hidden = !(vs.length + qs.length);
    u.innerHTML = '<span>' + texto(t('Lo último')) + '</span>' + vs.map(function (id) {
      return '<button class="ru-mini-f" type="button" data-ver="' + texto(id) + '" aria-label="' + texto(nombre(tela(id))) + '"><span>' + img(tela(id)) + '</span></button>';
    }).join('') + (vs.length && qs.length ? '<i></i>' : '') + qs.map(function (q) {
      return '<button class="ru-otra" type="button" data-q="' + texto(q) + '" aria-label="' + texto(t('Buscar {q}', { q: q })) + '">' + texto(q) + '</button>';
    }).join('');
  }

  function abrirCapa(como) {
    if (como !== 'fin') CAT.cerrar();
    if (!capa) { quitadas = {}; if (como !== 'fin') apuntar({ tipo: 'filtro', texto: 'suyas:1' }); }
    capa = como; pintarCapa(); pintarPropuesta();
    $('ru-capa').scrollTop = 0;
    $('ru-capa').querySelector('[data-fuera]').focus({ preventScroll: true });
    if (!quitarPaso && como !== 'fin' && window.TELAS_ATRAS) quitarPaso = window.TELAS_ATRAS.poner(cerrarCapa);
  }
  function cerrarCapa() {
    if (capa && capa !== 'fin') apuntar({ tipo: 'filtro', texto: 'suyas:' });
    capa = ''; quitadas = {}; $('ru-capa').hidden = true; $('ru-capa').innerHTML = '';
    if (quitarPaso) { quitarPaso(); quitarPaso = null; }
  }
  /** Solo lo que ha marcado el cliente. Mientras dura la reunión las puede quitar (y volver a marcar la que acaba de quitar). */
  function pintarCapa() {
    if (!capa) return;
    var c = $('ru-capa'), fin = capa === 'fin', ids = marcadas(Object.assign({}, fin ? {} : quitadas, suyo.gusta)), foco = c.contains(document.activeElement) && document.activeElement.getAttribute('data-gusta');
    c.innerHTML = '<div class="ca-env"><div class="ru-capa-cab"><div><h2 id="ru-capa-titulo">' + texto(ids.length ? t('Las telas que te han gustado') : t('Todavía no has marcado ninguna')) + '</h2><p>' +
      texto(ids.length ? t('Marta te preparará una propuesta con ellas.') : t('Abre una tela y toca «Me gusta»: la tendrás aquí.')) + '</p></div>' +
      '<button class="ca-boton" type="button" data-fuera>' + texto(fin ? t('Cerrar') : t('Volver al catálogo')) + '</button></div><ul class="ru-suyas">' + ids.map(function (id) {
        var x = tela(id), si = !!suyo.gusta[id], a = K.titulo(x), b = I.color(x.color);
        return '<li' + (si ? '' : ' class="ru-no"') + '><div class="ca-foto">' + img(x).replace(K.mini(x.foto), x.foto) + (fin ? '' : '<button class="ru-quitar" type="button" data-gusta="' + texto(id) + '" aria-label="' +
          texto(si ? t('Quitar {nombre}', { nombre: nombre(x) }) : t('Volver a marcar {nombre}', { nombre: nombre(x) })) + '">' + CAT.corazon + '</button>') + '</div>' +
          '<p class="ca-color">' + texto(a) + '</p>' + (b && b !== a ? '<p class="ca-datos">' + texto(b) + '</p>' : '') + '<p class="ca-datos ca-codigo">' + texto(id) + '</p></li>';
      }).join('') + '</ul></div>';
    c.hidden = false;
    var f = foco && c.querySelector('[data-gusta="' + foco + '"]'); if (f) f.focus({ preventScroll: true });
  }
  /** Marta ha acabado la reunión: con alguna marcada, se quedan en pantalla; si no, a pedir el código. */
  function acabar() {
    if (!llave) return;
    var m = 'La reunión ha acabado. Gracias por venir.';
    if (!marcadas().length || suyo.nuevo) return pedirCodigo(m, true); // T1225: lo de otro cliente no le ha llegado a Marta
    CAT.cerrar(); clearTimeout(tBusca); clearInterval(tEstado);
    // La página ya no guarda nada suyo: si se recarga ahora, empieza de limpio.
    S.acabada(llave); llave = ''; codigo = '';
    try { sessionStorage.removeItem(GUARDA); sessionStorage.removeItem('telas_idioma'); } catch (e) { /* sin almacenamiento, nada que quitar */ }
    if (quitarPaso) { quitarPaso(); quitarPaso = null; }
    abrirCapa('fin');
    var hasta = Date.now() + FIN;
    clearInterval(tFin); tFin = setInterval(function () { if (Date.now() >= hasta) pedirCodigo(m, true); }, 5000); // con la hora, por si el iPad se ha dormido
  }

  if (!CAT) return;
  CAT.extraFicha(function (x, via) {
    return (llave ? '<button class="ru-gusta" type="button" data-gusta="' + texto(x.id) + '" aria-pressed="' + !!suyo.gusta[x.id] + '">' + CAT.corazon + texto(t('Me gusta')) + '</button>' : '') +
      (via === 'marta' ? '<div class="ru-la-ensena"><p class="ru-ensena">' + t('Te la propone Marta') + '</p></div>' : '');
  });
  CAT.sello(function (id) { return suyo.gusta[id] ? t('Me gusta') : ''; });
  I.oir(function () { pintarSuyo(); pintarCapa(); decirIdioma(); });
  $('ca-ficha').addEventListener('click', function (e) { var b = e.target.closest('[data-gusta]'); if (b) marcar(b.getAttribute('data-gusta')); });
  $('ru-capa').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-gusta')) { marcar(b.getAttribute('data-gusta')); return pintarCapa(); }
    if (capa === 'fin') pedirCodigo('La reunión ha acabado. Gracias por venir.', true); else { cerrarCapa(); $('ru-tuyas').focus(); }
  });
  $('ru-propuesta').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-ver-propuesta')) verPropuesta(); else cerrarPropuesta();
  });
  [$('ru-corte'), $('ru-sigues')].forEach(function (x) {
    x.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-nuevo')) deNuevo(); else $('ru-sigues').hidden = true;
    });
  });
  $('ru-tuyas').addEventListener('click', function () { abrirCapa('lista'); });
  $('ru-ultimo').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-ver')) CAT.abrir(b.getAttribute('data-ver')); else CAT.buscar(b.getAttribute('data-q'));
  });
  I.oir(function () { $('ru-error').textContent = I.error(error.dicho || ''); });
  CAT.oir(function (ev, x) {
    if (ev === 'filtro') apuntar({ tipo: 'filtro', texto: x });
    else if (ev === 'busca') {
      clearTimeout(tBusca);
      var q = String(x || '').trim();
      tBusca = setTimeout(function () {
        if (q.length < 3 && q) return;
        apuntar({ tipo: 'busca', texto: q });
        if (q && llave) { suyo.busquedas = delante(suyo.busquedas, q.toLowerCase().slice(0, 40), 3); guardarSuyo(); }
      }, 900);
    } else if (ev === 'abre') {
      abiertaEn = Date.now();
      if (suyo.propuesta && suyo.propuesta.tela === x.id) suyo.propuesta = null; // T1173: también si llega por su cuenta
      if (llave) { suyo.vistas = delante(suyo.vistas, x.id, 12); guardarSuyo(); }
      apuntar({ tipo: 'abre', tela: x.id, texto: x.via === 'color' ? 'color:' + x.desde : x.via });
    } else if (ev === 'cierra') {
      apuntar({ tipo: 'cierra', tela: x.id, segundos: abiertaEn ? Math.round((Date.now() - abiertaEn) / 1000) : 0 });
      abiertaEn = 0;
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
    if (e.key === 'Escape' && capa && capa !== 'fin') return cerrarCapa();
    if ($('ru-codigo').hidden) return;
    if (/^[0-9]$/.test(e.key)) teclear(e.key); else if (e.key === 'Backspace') borrar();
  });

  var deQr = (/^#([0-9a-f]{32})$/.exec(location.hash) || [])[1] || ''; // T1225: detrás del #, que no llega a ningún servidor
  var guardado = ''; try { guardado = sessionStorage.getItem(GUARDA) || ''; } catch (e) { /* sin nada guardado que valga, como la primera vez */ }
  if (deQr && guardado) I.deEntrada(); // T1129: otra reunión
  if (deQr) history.replaceState(null, '', location.pathname); // que la clave no se quede en la dirección
  window.addEventListener('hashchange', function () { if (/^#[0-9a-f]{32}$/.test(location.hash)) location.reload(); }); // el QR, con la página ya abierta
  pedirCodigo('');
  if (deQr || guardado) unirse(deQr || guardado);
  else SR.preparar(null); // T0802: la página, para que el iPad la abra sin conexión
})();
