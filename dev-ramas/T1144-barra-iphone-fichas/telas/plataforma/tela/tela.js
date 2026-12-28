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
 * - «Me interesa» (T0808): nombre y un correo o un teléfono, y le llega a Marta a Hoy (public.telas_interesar, con el mismo
 *   código y letras; web/telas/interesados/). En una tela descartada, «Quiero una parecida». El móvil recuerda quién es.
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
  /** ¿Es un correo entero? ¿Y un teléfono de 9 a 15 cifras? Lo mismo que pide la base. */
  function correoVale(s) { return /^[^\s@<>"',;:()&?]+@[^\s@<>"',;:()&?]+\.[^\s@<>"',;:()&?.]{2,}$/.test(s); }
  function telefonoVale(s) { var n = s.replace(/\D/g, '').length; return /^[-+0-9 ()./]+$/.test(s) && n >= 9 && n <= 15; }
  if (typeof document === 'undefined') { module.exports = { leer: leer, cortos: cortos, correoVale: correoVale, telefonoVale: telefonoVale }; return; }

  var C = window.KANBAN || {}, M = window.NUCLEO_MONTAJE || {};
  var ENTORNO = C.supabaseLocal ? 'local' : /\/dev-ramas?\//.test(location.pathname) ? 'dev' : 'prod';
  var SB = C.supabaseLocal || (M.supabase || {})[ENTORNO] || {};
  var I = window.TELAS_IDIOMA, t = I.t, K = window.TELAS_CATALOGO, V = (window.NUCLEO_VISTAS || {}).ambientes;
  var CORREO = 'hello@martacanela.com';
  var $m = document.getElementById('ft-principal');
  var $d = document.getElementById('ft-interesa');
  var ficha = null, actual = '', estado = 'cargando', turno = 0;
  window.UN = window.UN || { plano: I.sinAcentos }; // la vista de ambientes la pide al núcleo, que aquí no está

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function img(url, alt) { return url ? '<img src="' + esc(url) + '" alt="' + esc(alt || '') + '" referrerpolicy="no-referrer">' : '<span class="ft-sin">' + esc(t('Sin foto')) + '</span>'; }
  function pie(codigo) {
    return '<footer class="ft-pie"><b>Marta Canela</b><a href="mailto:' + CORREO + (codigo ? '?subject=' + encodeURIComponent(codigo) : '') + '">' + CORREO + '</a></footer>';
  }

  /** Llama a una función de la base. Falla si no hay conexión o no contesta en 15 s. */
  function base(fn, datos) {
    if (!SB.url) return Promise.reject(new Error('sin base'));
    var corta = new AbortController(), reloj = setTimeout(function () { corta.abort(); }, 15000);
    return fetch(String(SB.url).replace(/\/$/, '') + '/rest/v1/rpc/' + fn, {
      method: 'POST', signal: corta.signal, headers: { 'Content-Type': 'application/json', apikey: SB.clave, Authorization: 'Bearer ' + SB.clave },
      body: JSON.stringify(datos)
    }).then(function (r) { if (!r.ok) throw new Error('base ' + r.status); return r.json(); })
      .then(function (r) { clearTimeout(reloj); return r; }, function (e) { clearTimeout(reloj); throw e; });
  }
  /** → la ficha, o null si no la encuentra. */
  function pedir(x) { return base('ficha_tela', { el_codigo: x.codigo, las_letras: x.letras }); }

  function cargar() {
    var x = leer(location.hash), yo = ++turno;
    if (V && V.cerrar) V.cerrar();
    if ($d.open) $d.close();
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
    else if (estado === 'retirada') $m.innerHTML = aviso(t('Esta tela ya no está en la colección'), t('Díselo a Marta y te propone una parecida.'), (ficha.foto ? img(ficha.foto, '') : '') + '<p class="ft-eti">' + esc(ficha.id) + '</p>', '<div class="ft-parecida">' + interesa(ficha.id, t('Quiero una parecida')) + '</div>', ficha.id);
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
      }).join('') + '</div><button type="button" class="ft-boton ft-contorno" data-amb="">' + esc(t('Verla en los {n} productos', { n: V.calculos.PRODUCTOS })) + '</button></section>' : '') +
      caracteristicas(x) +
      (bases.length ? '<h2>' + esc(t('Sobre qué tela se estampa')) + '</h2><p class="ft-sub">' + esc(t('El mismo diseño, en la base que elijas.')) + '</p><ul class="ft-bases">' + bases.map(function (b) {
        return '<li><p><b>' + esc(b.nombre) + '</b><span>' + esc([b.ancho, b.peso].filter(Boolean).join(' · ')) + '</span></p>' + [b.composicion, b.para].filter(Boolean).map(function (s) { return '<small>' + esc(s) + '</small>'; }).join('') + '</li>';
      }).join('') + '</ul>' : '') +
      '<p class="ft-letra">' + esc(amb ? t('Las fotos de muestra y de color son de la tela real. Las de ambientes son simulaciones orientativas: la escala del dibujo es aproximada. Recomendamos ver la muestra física antes de decidir.')
        : t('Recomendamos ver la muestra física antes de decidir.')) + '</p>' + pie(x.id) + '<div class="ft-me">' + interesa(x.id, t('Me interesa')) + '</div></div></div>';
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

  /* ---------- «Me interesa» (T0808) ---------- */

  // Quién es, en este móvil: no vuelve a escribirlo en la tela siguiente. Lo ya enviado, solo mientras dure la visita.
  var QUIEN = 'telas-ficha-quien', DICHAS = 'telas-ficha-dichas';
  function guardado(donde, k) { try { return JSON.parse(window[donde].getItem(k)) || {}; } catch (e) { return {}; } }
  function guarda(donde, k, v) { try { window[donde].setItem(k, JSON.stringify(v)); } catch (e) { /* sin sitio o en privado: se vuelve a escribir */ } }
  var dichas = guardado('sessionStorage', DICHAS), enviando = false;

  function interesa(id, boton) {
    return dichas[id] ? '<p class="ft-dicha" role="status">' + esc(t('Marta ya sabe que te interesa.')) + '<button type="button" data-me="' + esc(id) + '">' + esc(t('Añadir algo')) + '</button></p>'
      : '<button type="button" class="ft-boton ft-grande" data-me="' + esc(id) + '">' + esc(boton) + '</button>';
  }
  function campo(k, titulo, atributos, valor, opcional) {
    return '<div class="ft-c"><label for="ft-i-' + k + '">' + esc(titulo) + (opcional ? ' <span>(' + esc(t('opcional')) + ')</span>' : '') + '</label>' +
      '<input id="ft-i-' + k + '" name="' + k + '" ' + atributos + ' value="' + esc(valor || '') + '" aria-describedby="ft-e-' + k + '"><small class="ft-er" id="ft-e-' + k + '" hidden></small></div>';
  }
  function abrir(id) {
    var x = ficha.telas ? ficha.telas.filter(function (y) { return y.id === id; })[0] : null, yo = guardado('localStorage', QUIEN);
    var letras = x ? x.letras : (leer(location.hash) || {}).letras, nombre = x ? K.titulo(x) : id, color = x ? I.color(x.color).split(',')[0] : '';
    var foto = x ? K.mini(x.foto) : ficha.foto;
    $d.innerHTML = '<div class="ft-pan"><div class="ft-pan-cab">' + (foto ? '<img src="' + esc(foto) + '" alt="" referrerpolicy="no-referrer">' : '<span></span>') +
      '<div><h2 id="ft-pan-t">' + esc(nombre) + '</h2><p>' + esc(x ? [color !== nombre ? color : '', id].filter(Boolean).join(', ') : '') + '</p></div>' +
      '<button type="button" class="ft-x" data-cerrar aria-label="' + esc(t('Cerrar')) + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div>' +
      '<form novalidate>' + campo('nombre', t('Tu nombre'), 'autocomplete="name" maxlength="80" required', yo.nombre) + campo('marca', t('Tu marca o empresa'), 'autocomplete="organization" maxlength="80"', yo.marca, true) +
      '<fieldset><legend>' + esc(t('Cómo te contesta Marta')) + '<small>' + esc(t('Con uno de los dos basta.')) + '</small></legend>' +
      campo('correo', t('Correo'), 'type="email" inputmode="email" autocomplete="email" maxlength="120"', yo.correo) + campo('telefono', t('Teléfono o WhatsApp'), 'type="tel" inputmode="tel" autocomplete="tel" maxlength="30"', yo.telefono) + '</fieldset>' +
      '<div class="ft-c"><label for="ft-i-nota">' + esc(t('Qué necesitas')) + ' <span>(' + esc(t('opcional')) + ')</span></label><textarea id="ft-i-nota" name="nota" maxlength="500" aria-describedby="ft-e-nota"></textarea><small id="ft-e-nota">' + esc(t('Los metros, una muestra, otro color…')) + '</small></div>' +
      // La casilla trampa: una persona no la ve ni llega a ella; un robot la rellena.
      '<div class="ft-web" aria-hidden="true"><input name="web" tabindex="-1" autocomplete="off"></div>' +
      '<details class="ft-datos-uso"><summary>' + esc(t('Qué hace con tus datos')) + '</summary>' + [
        t('Responsable: Marta Canela, hello@martacanela.com. Los usa para contestar a lo que le pides y no los da a nadie más.'),
        t('Se guardan en su aplicación, que mantiene Utilo. Marta trabaja también desde la India y los consulta desde allí.'),
        t('Si no seguís en contacto, se borran en 12 meses como mucho. Puedes pedir verlos, corregirlos o borrarlos en ese correo, y reclamar ante la Agencia Española de Protección de Datos.')
      ].map(function (s) { return '<p>' + esc(s) + '</p>'; }).join('') + '</details>' +
      '<div class="ft-env"><p class="ft-er" data-fallo role="alert" hidden></p><p>' + esc(t('Tus datos le llegan a Marta Canela, solo para contestarte sobre sus telas.')) + '</p><button class="ft-boton ft-grande">' + esc(t('Enviar a Marta')) + '</button></div></form></div>';
    if (!$d.open) $d.showModal();
    $d.scrollTop = 0;
    var f = $d.querySelector('form'), v = function (k) { return f.elements[k].value.trim(); };
    var falta = t('Escribe un correo o un teléfono para que Marta pueda contestarte.');
    function dice(k, m) {
      var c = f.elements[k], s = document.getElementById('ft-e-' + k);
      c.closest('.ft-c').classList.toggle('ft-mal', !!m); c.setAttribute('aria-invalid', !!m); s.hidden = !m; s.textContent = m || '';
    }
    function mira(k) {
      if (k === 'nombre') return v(k) ? '' : t('Escribe tu nombre.');
      if (k === 'correo') return v(k) && !correoVale(v(k)) ? t('Al correo le falta algo. Ejemplo: nombre@empresa.com') : '';
      return !v(k) || telefonoVale(v(k)) ? '' : v(k).replace(/\D/g, '').length < 9 ? t('Al teléfono le faltan cifras.') : t('Escribe solo el número de teléfono.');
    }
    f.addEventListener('focusout', function (e) { var k = e.target.name; if (!/^(nombre|correo|telefono)$/.test(k)) return; if (v(k)) dice(k, mira(k)); else if (k !== 'nombre' && document.getElementById('ft-e-' + k).textContent !== falta) dice(k, ''); }); // T1129: borrado, su error se va
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (enviando) return;
      var ks = ['nombre', 'correo', 'telefono'], ms = ks.map(mira), malo;
      if (!v('correo') && !v('telefono')) ms[1] = falta;
      ks.forEach(function (k, i) { dice(k, ms[i]); if (ms[i] && !malo) malo = k; });
      if (malo) return f.elements[malo].focus();
      var b = f.querySelector('.ft-grande'), fallo = f.querySelector('[data-fallo]'), quien = { nombre: v('nombre'), marca: v('marca'), correo: v('correo'), telefono: v('telefono') };
      var va = Object.assign({ nota: v('nota'), web: f.elements.web.value, idioma: I.actual() }, quien);
      enviando = true; b.disabled = true; b.textContent = t('Enviando…'); fallo.hidden = true;
      base('telas_interesar', { el_codigo: id, las_letras: letras || '', datos: va }).then(function (r) { return (r && (r.ok ? '' : r.error)) || (r ? '' : 'red'); }, function () { return 'red'; }).then(function (error) {
        enviando = false;
        if (!error) { guarda('localStorage', QUIEN, quien); dichas[id] = 1; guarda('sessionStorage', DICHAS, dichas); }
        if (!f.isConnected) return;
        if (error) {
          fallo.textContent = error === 'limite' ? t('Están llegando muchos mensajes seguidos. Prueba en unos minutos o escribe a hello@martacanela.com.')
            : error === 'red' ? t('No se ha enviado: no hay conexión. Lo que has escrito sigue aquí.') : t('No se ha podido enviar. Escribe a hello@martacanela.com.');
          fallo.hidden = false; b.disabled = false; b.textContent = t('Volver a enviar');
          return;
        }
        f.outerHTML = '<div class="ft-ok" role="status"><h3>' + esc(t('Marta ya lo sabe')) + '</h3><p>' + esc(t('Te contesta a {c}.', { c: quien.correo || quien.telefono })) + '</p><button type="button" class="ft-boton ft-grande" data-cerrar>' + esc(t('Seguir viendo la tela')) + '</button></div>';
        $d.querySelector('.ft-ok button').focus();
        var y = scrollY; pintar(); scrollTo(0, y);
      });
    });
  }
  $d.addEventListener('click', function (e) { if (e.target === $d || e.target.closest('[data-cerrar]')) $d.close(); });
  $d.addEventListener('close', function () { $d.innerHTML = ''; var b = $m.querySelector('[data-me]'); if (b) b.focus({ preventScroll: true }); });

  $m.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-otra')) return cargar();
    if (b.hasAttribute('data-me')) return abrir(b.getAttribute('data-me'));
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
