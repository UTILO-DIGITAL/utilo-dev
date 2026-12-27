/*
 * La ficha pública de una tela · T0806 · web/telas/plataforma/tela/
 *
 * La abre el QR del catálogo impreso (T0807): «#BOR-004-06.kqzmwhtrpa», el código y las letras de su enlace. Van detrás de la
 * almohadilla para que no viajen al servidor de la web ni a la página siguiente. Sin cuenta: la base (public.ficha_tela) da esa
 * tela y los demás colores de su diseño, con lo mismo que ve una marca en el catálogo, y la página pinta lo que llega.
 * - Pasar a otro color no vuelve a preguntar: la dirección cambia a la de ese color (con sus letras), así lo que se comparte abre
 *   lo que se ve.
 * - Unas letras que no son, un código que no existe o la dirección sin nada: «No encontramos esta tela», sin decir cuál de las tres.
 *   Una tela descartada: que ya no está en la colección. Sin conexión: que se vuelva a probar (no es lo mismo que no existir).
 * - Las cuentas y los textos, los del catálogo (../../catalogo/catalogo.js e idioma.js) y los ambientes, los de Mis telas
 *   (../../ambientes/ambientes.js), sin «Guardar imagen».
 */
(function () {
  'use strict';

  /** «#BOR-004-06.kqzmwhtrpa» → { codigo, letras }; lo que no lo es, null. */
  function leer(hash) {
    var s = String(hash || '').replace(/^#/, '');
    try { s = decodeURIComponent(s); } catch (e) { return null; }
    var m = /^\s*([\w-]{1,40})\.([a-z]{1,20})\s*$/i.exec(s);
    return m ? { codigo: m[1].toUpperCase(), letras: m[2].toLowerCase() } : null;
  }
  /** El color, corto, para debajo de su muestra: «Taupe, rombos sobre crudo» → «Taupe». Si dos quedarían igual, enteros. */
  function cortos(colores) {
    var c = colores.map(function (x) { return String(x || '').split(',')[0]; });
    return c.map(function (x, i) { return c.indexOf(x) === c.lastIndexOf(x) ? x : colores[i]; });
  }
  if (typeof document === 'undefined') { module.exports = { leer: leer, cortos: cortos }; return; }

  var C = window.KANBAN || {}, M = window.NUCLEO_MONTAJE || {};
  var ENTORNO = C.supabaseLocal ? 'local' : /\/dev-ramas?\//.test(location.pathname) ? 'dev' : 'prod';
  var SB = C.supabaseLocal || (M.supabase || {})[ENTORNO] || {};
  var I = window.TELAS_IDIOMA, t = I.t, K = window.TELAS_CATALOGO, V = (window.NUCLEO_VISTAS || {}).ambientes;
  var CORREO = 'hello@martacanela.com';
  var $m = document.getElementById('ft-principal');
  var ficha = null, actual = '', estado = 'cargando', turno = 0;
  window.UN = window.UN || { plano: I.sinAcentos }; // la vista de ambientes la pide al núcleo, que aquí no está

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function img(url, alt) { return url ? '<img src="' + esc(url) + '" alt="' + esc(alt || '') + '" referrerpolicy="no-referrer">' : '<span class="ft-sin">' + esc(t('Sin foto')) + '</span>'; }
  function pie(codigo) {
    return '<footer class="ft-pie"><b>Marta Canela</b><a href="mailto:' + CORREO + (codigo ? '?subject=' + encodeURIComponent(codigo) : '') + '">' + CORREO + '</a></footer>';
  }

  /** → la ficha, o null si no la encuentra. Falla si no hay conexión o la base no contesta en 15 s. */
  function pedir(x) {
    if (!SB.url) return Promise.reject(new Error('sin base'));
    var corta = new AbortController(), reloj = setTimeout(function () { corta.abort(); }, 15000);
    return fetch(String(SB.url).replace(/\/$/, '') + '/rest/v1/rpc/ficha_tela', {
      method: 'POST', signal: corta.signal, headers: { 'Content-Type': 'application/json', apikey: SB.clave, Authorization: 'Bearer ' + SB.clave },
      body: JSON.stringify({ el_codigo: x.codigo, las_letras: x.letras })
    }).then(function (r) { if (!r.ok) throw new Error('base ' + r.status); return r.json(); })
      .then(function (r) { clearTimeout(reloj); return r; }, function (e) { clearTimeout(reloj); throw e; });
  }

  function cargar() {
    var x = leer(location.hash), yo = ++turno;
    if (V && V.cerrar) V.cerrar();
    ficha = null; actual = '';
    if (!x) { estado = 'no'; return pintar(); }
    estado = 'cargando'; pintar();
    pedir(x).then(function (r) {
      if (yo !== turno) return;
      ficha = r; estado = !r ? 'no' : r.retirada ? 'retirada' : 'bien'; actual = r ? r.id : '';
      pintar(); scrollTo(0, 0);
    }, function () { if (yo === turno) { estado = 'red'; pintar(); } });
  }

  function aviso(titulo, texto, antes, despues, codigo) {
    return '<div class="ft-aviso">' + (antes || '') + '<h1 class="ft-largo">' + esc(titulo) + '</h1><p>' + esc(texto) + '</p>' + (despues || '') + pie(codigo) + '</div>';
  }

  function pintar() {
    var x, nombre = '';
    document.body.classList.toggle('ft-con-foto', estado === 'bien');
    if (estado === 'cargando') $m.innerHTML = '<p class="ft-nota">' + esc(t('Cargando la tela…')) + '</p>';
    else if (estado === 'red') $m.innerHTML = aviso(t('No se ha podido abrir la ficha'), t('Mira tu conexión y vuelve a probar.'), '', '<button type="button" class="ft-boton" data-otra>' + esc(t('Volver a probar')) + '</button>');
    else if (estado === 'no') $m.innerHTML = aviso(t('No encontramos esta tela'), t('Vuelve a leer el código del catálogo. Si sigue igual, escribe a Marta con el código de la tela.'));
    else if (estado === 'retirada') $m.innerHTML = aviso(t('Esta tela ya no está en la colección'), t('Escribe a Marta y te propone una parecida.'), (ficha.foto ? img(ficha.foto, '') : '') + '<p class="ft-eti">' + esc(ficha.id) + '</p>', '', ficha.id);
    else {
      x = ficha.telas.filter(function (y) { return y.id === actual; })[0] || ficha.telas[0];
      nombre = K.titulo(x); $m.innerHTML = hoja(x, nombre); miniaturas(x);
    }
    document.title = (nombre ? nombre + ' · ' : '') + (nombre ? 'Marta Canela' : t('Marta Canela · Tela'));
  }

  function hoja(x, nombre) {
    var color = I.color(x.color), cs = cortos(ficha.telas.map(function (y) { return I.color(y.color) || y.id; })), bases = K.basesDe(x, ficha.bases), amb = V && K.enAmbientes(x);
    return '<div class="ft-dos"><div class="ft-foto">' + img(x.foto, color || nombre) + '</div><div class="ft-hoja">' +
      '<p class="ft-eti">' + esc([I.tecnica(x.tecnica), x.id].filter(Boolean).join(' · ')) + '</p>' +
      '<h1' + (nombre.length > 16 ? ' class="ft-largo"' : '') + '>' + esc(nombre) + '</h1>' + (color && color !== nombre ? '<p class="ft-color">' + esc(color) + '</p>' : '') +
      (ficha.telas.length > 1 ? '<h2>' + esc(t('{n} colores', { n: ficha.telas.length })) + '</h2><div class="ft-colores">' + ficha.telas.map(function (y, i) {
        return '<button type="button" data-color="' + esc(y.id) + '" aria-current="' + (y.id === x.id) + '">' + img(K.mini(y.foto), '') + '<span>' + esc(cs[i]) + '</span></button>';
      }).join('') + '</div>' : '') +
      (amb ? '<section id="ft-ambientes"><h2>' + esc(t('En ambientes')) + '</h2><div class="ft-tira">' + V.calculos.cuatro(V.calculos.productoDe(amb.simular)).map(function (a) {
        return '<button type="button" data-amb="' + esc(a.id) + '" aria-label="' + esc(t(a.mueble) + ', ' + t(a.nombre)) + '"><canvas></canvas><span>' + esc(t(a.mueble)) + '</span></button>';
      }).join('') + '</div><button type="button" class="ft-boton" data-amb="">' + esc(t('Verla en los {n} productos', { n: V.calculos.PRODUCTOS })) + '</button></section>' : '') +
      caracteristicas(x) +
      (bases.length ? '<h2>' + esc(t('Sobre qué tela se estampa')) + '</h2><p class="ft-sub">' + esc(t('El mismo diseño, en la base que elijas.')) + '</p><ul class="ft-bases">' + bases.map(function (b) {
        return '<li><p><b>' + esc(b.nombre) + '</b><span>' + esc([b.ancho, b.peso].filter(Boolean).join(' · ')) + '</span></p>' + [b.composicion, b.para].filter(Boolean).map(function (s) { return '<small>' + esc(s) + '</small>'; }).join('') + '</li>';
      }).join('') + '</ul>' : '') +
      '<p class="ft-letra">' + esc(amb ? t('Las fotos de muestra y de color son de la tela real. Las de ambientes son simulaciones orientativas: la escala del dibujo es aproximada. Recomendamos ver la muestra física antes de decidir.')
        : t('Recomendamos ver la muestra física antes de decidir.')) + '</p>' + pie(x.id) + '</div></div>';
  }
  function caracteristicas(x) {
    var fs = K.filasFicha(x, ficha.bases);
    return fs.length ? '<h2>' + esc(t('Características')) + '</h2><dl class="ft-datos">' + fs.map(function (f) { return '<div><dt>' + esc(f[0]) + '</dt><dd>' + esc(f[1]) + '</dd></div>'; }).join('') + '</dl>' : '';
  }

  var pintando = 0;
  function miniaturas(x) {
    var a = V && K.enAmbientes(x), yo = ++pintando, bs = [].slice.call($m.querySelectorAll('.ft-tira button'));
    if (!a) return;
    (function sig(i) {
      if (i >= bs.length || yo !== pintando || !bs[i].isConnected) return;
      V.miniatura(bs[i].querySelector('canvas'), bs[i].getAttribute('data-amb'), x.foto, a.cm).then(function () { sig(i + 1); }, function () {
        // La foto no se deja pintar: fuera el bloque, sin enseñar un error a quien no puede hacer nada.
        var b = document.getElementById('ft-ambientes'); if (b && yo === pintando) b.remove();
      });
    })(0);
  }
  function verAmbientes(x, id) {
    var a = K.enAmbientes(x); if (!a) return;
    V({ marca: true, t: t, ambiente: id || '', codigo: x.id, guardar: false,
      valor: function (c) { return c === 'COLOR' ? I.color(x.color) || K.titulo(x) : c === 'ID_SIMULACION' ? a.simular : ''; },
      dato: function (c) { return c === 'ENLACE_FOTO' ? x.foto : c === 'ID_DISENO.RAPPORT_ANCHO' ? a.cm : ''; },
      imagen: function (u) { return u; }, aviso: function () {} });
  }

  $m.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-otra')) return cargar();
    if (b.hasAttribute('data-amb')) return verAmbientes(ficha.telas.filter(function (y) { return y.id === actual; })[0], b.getAttribute('data-amb'));
    var x = ficha && ficha.telas.filter(function (y) { return y.id === b.getAttribute('data-color'); })[0];
    if (!x || x.id === actual) return;
    var y = scrollY;
    actual = x.id;
    history.replaceState(null, '', '#' + x.id + '.' + x.letras);
    pintar();
    var foco = $m.querySelector('[aria-current=true]'); if (foco) foco.focus({ preventScroll: true });
    scrollTo(0, matchMedia('(min-width: 900px)').matches ? y : 0); // en el móvil la foto está arriba: que se vea el cambio
  });
  // Una foto que no carga: «Sin foto» en su sitio.
  document.addEventListener('error', function (e) {
    var i = e.target;
    if (i && i.tagName === 'IMG' && $m.contains(i)) i.outerHTML = estado === 'retirada' ? '' : '<span class="ft-sin">' + esc(t('Sin foto')) + '</span>';
  }, true);
  window.addEventListener('hashchange', cargar);
  I.oir(pintar);
  cargar();
})();
