/*
 * Elegir escribiendo · T0684 · una sola pieza para los desplegables largos del núcleo
 *
 * Un <select> con data-elegir se ve como un botón con lo elegido; al tocarlo se abre una lista con un buscador encima:
 * lo que se escribe la va acortando («tapi» deja «Tapizados Ejemplo», sin mirar tildes ni mayúsculas, y cada palabra por
 * su lado: «casa gij» encuentra «Casa Alba Gijón»), con lo usado hace poco arriba. En el ordenador sale debajo del campo;
 * en el móvil, desde abajo, como las demás ventanas cortas (T0679).
 *
 * - El <select> sigue debajo, oculto, con su id y su valor: la sección lo lee y lo escucha igual que antes (al elegir, «input»
 *   y «change»). Si la sección cambia sus opciones o su valor (s.value = …, s.innerHTML = …), el botón lo enseña solo.
 * - data-elegir="<clave>": dónde se guardan los usados hace poco (en este dispositivo, solo los 5 últimos de esa clave); vacío,
 *   el id del select. Una opción con data-siempre («Otra: escribo el coste») sale siempre, al final, aunque no case.
 * - Las opciones de valor vacío («Cualquiera», «Sin elegir») salen arriba mientras no se escribe nada.
 * - Con 8 opciones o menos no hay buscador: es la misma lista, sin más.
 * - T0775 · Una opción puede llevar su muestra y dos líneas: data-foto (la dirección de una imagen pequeña: en la lista y en
 *   el botón, a la izquierda; con data-foto="" el hueco va vacío, para que las filas casen), data-sub (la segunda línea, en
 *   pequeño; también se busca por ella) y data-cifra (a la derecha, en la lista: «te cuesta 22,73 €/m»). El texto de la
 *   opción es la primera línea, en negrita. Así se ve la tela que eliges, no solo su código (Hacer oferta de Telas).
 * - Sin este archivo (otra app), el <select> se queda como siempre: nada se rompe.
 * Se engancha solo: mira la página y mejora cada select[data-elegir] que aparece (window.UElegir.mejorar, a mano).
 * - T0791 · data-anadir="<nombre de la lista>" (la «Región»): la lista que se amplía desde aquí. Siempre con buscador; si lo
 *   escrito no es ya una opción, la última fila dice «+ Añadir «Odisha»» y, antes, las que se le parecen («¿Es esta?», para no
 *   tener dos: «Rajastan» y «Rajasthan»). Al tocarla, una línea que confirma; con «Añadir y elegir», el select lanza
 *   «u-elegir-anadir» (detail: { nombre, listo(valor), fallo(texto) }): la sección crea la fila, pone su <option> y llama a
 *   listo con su valor, que queda elegido (con «input» y «change», como al elegir); fallo deja la línea con el porqué. Si
 *   nadie llama a preventDefault() del evento, nadie sabe añadir: no se puede.
 * - T1082 · window.UElegir.abrir(select): abre su lista desde la sección (al tocar un dato de la ficha, de un toque; en Safari y en
 *   iPhone el foco del select oculto se perdía al tocar el botón y no se abría). Al cerrarse, el select lanza «u-elegir-cerrar».
 * Lo carga el index.html de cada app que lo quiera, después de nucleo.js (hoy, Telas). Pruebas: herramientas/probar-elegir.js.
 */
(function () {
  'use strict';
  var MAX_RECIENTES = 5, CON_BUSCADOR = 8, MOVIL = '(max-width: 639px)';
  // En Node (las pruebas, probar-elegir.js), solo lo de buscar.
  if (typeof window === 'undefined') { if (typeof module !== 'undefined') module.exports = { plano: plano, filtrar: filtrar, resaltar: resaltar, parecidas: parecidas, yaEsta: yaEsta, CON_BUSCADOR: CON_BUSCADOR }; return; }
  if (window.UElegir) return;
  var abierto = null; // { sel, boton, caja, buscar, lista, items, activo }
  var desc = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value');
  var descIdx = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'selectedIndex');

  function texto(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  /** Sin tildes ni mayúsculas, para comparar («Ébano» → «ebano»). Mantiene la longitud (para resaltar lo que casa). La del
   *  núcleo (T0736: UN.plano). */
  var UNT = null;
  function plano(s) { return (UNT || (UNT = typeof module !== 'undefined' && module.exports ? require('./nucleo.js') : window.UN)).plano(s); }
  function clave(sel) { return 'u-elegir:' + (sel.getAttribute('data-elegir') || sel.id || 'x'); }
  function recientes(sel) { try { var r = JSON.parse(localStorage.getItem(clave(sel)) || '[]'); return Array.isArray(r) ? r.map(String) : []; } catch (e) { return []; } }
  function apuntar(sel, v) {
    if (v === '') return;
    var r = recientes(sel).filter(function (x) { return x !== v; }); r.unshift(v);
    try { localStorage.setItem(clave(sel), JSON.stringify(r.slice(0, MAX_RECIENTES))); } catch (e) { /* el navegador no deja guardar: solo no se recuerda */ }
  }
  function etiquetaDe(sel) {
    var l = sel.id && document.querySelector('label[for="' + sel.id + '"]'), w = sel.closest('label');
    var e = l || w; if (!e) return sel.getAttribute('aria-label') || '';
    var t = e.querySelector('.u-etiqueta'); return ((t || e).textContent || '').trim();
  }

  /* ---------- El botón: lo que se ve en lugar del select ---------- */
  function pintarBoton(sel) {
    var b = sel._elegir; if (!b) return;
    var o = sel.options[descIdx.get.call(sel)], vacio = !o || o.value === '';
    // T0775: con muestra o segunda línea, el botón las enseña como la lista.
    var rica = o && (o.hasAttribute('data-foto') || o.hasAttribute('data-sub'));
    b.classList.toggle('u-elegir-rico', !!rica);
    if (rica) b.querySelector('.u-elegir-t').innerHTML = dosLineas(o.textContent, o.getAttribute('data-sub'), o.getAttribute('data-foto'), '', texto(o.textContent));
    else b.querySelector('.u-elegir-t').textContent = o ? o.textContent : '';
    b.classList.toggle('u-elegir-vacio', vacio);
    b.disabled = sel.disabled;
  }
  function mejorar(sel) {
    if (!sel || sel._elegir || sel.multiple) return;
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'u-elegir-boton' + (sel.className ? ' ' + sel.className.replace(/\bli-fsel\b/, '') : '');
    b.setAttribute('aria-haspopup', 'listbox'); b.setAttribute('aria-expanded', 'false');
    b.innerHTML = '<span class="u-elegir-t"></span>';
    var et = etiquetaDe(sel); if (et) b.setAttribute('aria-label', et);
    sel.parentNode.insertBefore(b, sel);
    sel.classList.add('u-elegir-nativo'); sel.tabIndex = -1; sel.setAttribute('aria-hidden', 'true');
    sel._elegir = b; b._sel = sel;
    // Lo que la sección le hace al select (valor u opciones nuevas) se ve en el botón.
    Object.defineProperty(sel, 'value', { configurable: true, get: function () { return desc.get.call(sel); }, set: function (v) { desc.set.call(sel, v); pintarBoton(sel); } });
    Object.defineProperty(sel, 'selectedIndex', { configurable: true, get: function () { return descIdx.get.call(sel); }, set: function (v) { descIdx.set.call(sel, v); pintarBoton(sel); } });
    new MutationObserver(function () { pintarBoton(sel); }).observe(sel, { childList: true, subtree: true, attributes: true, attributeFilter: ['disabled', 'selected'] });
    sel.addEventListener('change', function () { pintarBoton(sel); });
    b.addEventListener('click', function () { if (abierto && abierto.sel === sel) cerrar(true); else abrir(sel, ''); });
    b.addEventListener('keydown', function (ev) {
      if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp' || ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); abrir(sel, ''); return; }
      // Empezar a escribir sobre el campo lo abre ya buscando esa letra.
      if (ev.key.length === 1 && !ev.ctrlKey && !ev.metaKey && !ev.altKey) { ev.preventDefault(); abrir(sel, ev.key); }
    });
    // Una etiqueta <label for> (o la que lo envuelve) abre la lista, como haría con el select.
    if (sel.id) { var l = document.querySelector('label[for="' + sel.id + '"]'); if (l) l.addEventListener('click', function (ev) { ev.preventDefault(); b.focus(); }); }
    pintarBoton(sel);
  }

  /* ---------- Las opciones ---------- */
  function opciones(sel) {
    return [].map.call(sel.options, function (o, i) {
      var g = o.parentNode && o.parentNode.tagName === 'OPTGROUP' ? o.parentNode.label : '';
      var sub = o.getAttribute('data-sub') || '';
      // T0775: se busca también por la segunda línea (el color de una tela, no solo su código). p empieza por el texto de la
      // opción, así resaltar sigue marcando bien lo que casa en él.
      return { i: i, valor: o.value, t: o.textContent, p: plano(o.textContent + (sub ? ' ' + sub : '')), grupo: g, siempre: o.hasAttribute('data-siempre'), off: o.disabled,
        sub: sub, foto: o.hasAttribute('data-foto') ? o.getAttribute('data-foto') || '' : null, cifra: o.getAttribute('data-cifra') || '' };
    });
  }
  /** T0775 · Una opción con su muestra a la izquierda, el texto en negrita y debajo su segunda línea (y la cifra a la derecha). */
  function dosLineas(t, sub, foto, cifra, html) {
    var f = foto === null || foto === undefined ? '' : '<span class="u-elegir-foto" aria-hidden="true">' + (foto && /^(https?:|data:image\/)/i.test(foto) ? '<img src="' + texto(foto) + '" alt="" loading="lazy">' : '') + '</span>';
    return f + '<span class="u-elegir-dos"><span class="u-elegir-1">' + (html || texto(t)) + '</span>' + (sub ? '<span class="u-elegir-2">' + texto(sub) + '</span>' : '') + '</span>' +
      (cifra ? '<span class="u-elegir-cifra">' + texto(cifra) + '</span>' : '');
  }
  /** T0784 · Si una palabra con número es uno de los códigos de la opción escrito a su manera («bor41» es BOR-004-01). */
  function codigo(o, p) {
    plano('');
    if (!UNT.casaCodigo || !/\d/.test(p)) return false;
    return (o.t + ' ' + (o.sub || '')).split(/[\s·,()]+/).some(function (w) { return w && UNT.casaCodigo(p, w) > 0; });
  }
  /** Lo que casa con lo escrito: cada palabra en el nombre (o un código sin guiones ni ceros, T0784); primero lo que empieza
   *  por la primera palabra. */
  function filtrar(ops, q) {
    var ps = plano(q).trim().split(/\s+/).filter(Boolean);
    if (!ps.length) return null;
    var r = ops.filter(function (o) { return o.valor !== '' && !o.siempre && ps.every(function (p) { return o.p.indexOf(p) >= 0 || codigo(o, p); }); });
    var pos = function (o) { var k = o.p.indexOf(ps[0]); return k === 0 ? 0 : (/\s/.test(o.p.charAt(k - 1)) ? 1 : 2); };
    return r.map(function (o, n) { return { o: o, n: n, k: pos(o) }; }).sort(function (a, b) { return a.k - b.k || a.n - b.n; }).map(function (x) { return x.o; });
  }
  function resaltar(o, q) {
    var ps = plano(q).trim().split(/\s+/).filter(Boolean), marca = [];
    ps.forEach(function (p) { var k = o.p.indexOf(p); if (k >= 0) for (var j = k; j < k + p.length; j++) marca[j] = true; });
    var h = '', dentro = false;
    for (var i = 0; i < o.t.length; i++) {
      if (marca[i] && !dentro) { h += '<mark>'; dentro = true; } else if (!marca[i] && dentro) { h += '</mark>'; dentro = false; }
      h += texto(o.t.charAt(i));
    }
    return h + (dentro ? '</mark>' : '');
  }
  /** T0791 · Cuántas letras hay que cambiar para pasar de a a b (sin tildes ni mayúsculas). */
  function distancia(a, b) {
    var d = [], i, j;
    for (i = 0; i <= a.length; i++) d[i] = [i];
    for (j = 1; j <= b.length; j++) d[0][j] = j;
    for (i = 1; i <= a.length; i++) for (j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1));
    return d[a.length][b.length];
  }
  /** T0791 · ¿Lo escrito ya es una opción (igual, sin tildes, mayúsculas ni espacios de más)? */
  function yaEsta(ops, q) { var p = plano(q).trim().replace(/\s+/g, ' '); return !!p && ops.some(function (o) { return o.valor !== '' && o.p.replace(/\s+/g, ' ').trim() === p; }); }
  /** T0791 · Las opciones que se parecen a lo escrito sin casar («rajastan» → Rajasthan): a 1 letra (2 con 6 o más letras),
   *  sin contar las que ya casan. Para ofrecerlas antes que añadir otra casi igual. */
  function parecidas(ops, q, ya) {
    var p = plano(q).trim(); if (p.length < 3) return [];
    var max = p.length >= 6 ? 2 : 1;
    return ops.filter(function (o) { return o.valor !== '' && !o.siempre && !o.off && (ya || []).indexOf(o) < 0 && distancia(o.p, p) <= max; });
  }
  function pintarLista() {
    var A = abierto, q = A.buscar ? A.buscar.value : '', ops = opciones(A.sel), sel = A.sel.value, h = '', items = [];
    if (A.nueva) { pintarConfirma(); return; } // T0791: la línea que confirma la opción nueva
    var fila = function (o, extra) {
      items.push(o);
      return '<li role="option" id="u-elegir-o' + (items.length - 1) + '" data-n="' + (items.length - 1) + '" class="u-elegir-op' + (o.valor === '' ? ' u-elegir-nada' : '') + (extra || '') +
        '" aria-selected="' + (o.valor === sel) + '"' + (o.off ? ' aria-disabled="true"' : '') + '>' +
        (o.foto !== null || o.sub ? dosLineas(o.t, o.sub, o.foto, o.cifra, q ? resaltar(o, q) : '') : (q ? resaltar(o, q) : texto(o.t))) + '</li>';
    };
    var grupo = function (t) { return t ? '<li class="u-elegir-grupo" role="presentation">' + texto(t) + '</li>' : ''; };
    var f = filtrar(ops, q);
    if (f === null) {
      ops.filter(function (o) { return o.valor === ''; }).forEach(function (o) { h += fila(o); });
      var rec = recientes(A.sel).map(function (v) { return ops.filter(function (o) { return o.valor === v && o.valor !== ''; })[0]; }).filter(Boolean);
      if (rec.length && ops.length > CON_BUSCADOR) { h += grupo('Usados hace poco'); rec.forEach(function (o) { h += fila(o, ' u-elegir-rec'); }); }
      var g = null, hayGrupos = ops.some(function (o) { return o.grupo; });
      if (rec.length && ops.length > CON_BUSCADOR && !hayGrupos) h += grupo('Todos');
      ops.forEach(function (o) {
        if (o.valor === '' || o.siempre) return;
        if (o.grupo !== g) { g = o.grupo; h += grupo(g); }
        h += fila(o);
      });
    } else {
      var g2 = null, varios = f.some(function (o) { return o.grupo !== (f[0] && f[0].grupo); });
      f.forEach(function (o) { if (varios && o.grupo !== g2) { g2 = o.grupo; h += grupo(g2); } h += fila(o); });
      // T0791: antes de añadir otra, las que se le parecen.
      var par = A.anadir && !yaEsta(ops, q) ? parecidas(ops, q, f) : [];
      if (par.length) { h += grupo('¿Es esta?'); par.forEach(function (o) { h += fila(o, ' u-elegir-parecida'); }); }
      else if (!f.length && !A.anadir) h += '<li class="u-elegir-vacia" role="presentation">Nada lleva «' + texto(q.trim()) + '»</li>';
      if (A.anadir && !yaEsta(ops, q)) {
        items.push({ valor: '\u0000nueva', nueva: q.trim().replace(/\s+/g, ' '), t: '' });
        h += '<li role="option" id="u-elegir-o' + (items.length - 1) + '" data-n="' + (items.length - 1) + '" class="u-elegir-op u-elegir-anadir" aria-selected="false">+ Añadir «' + texto(items[items.length - 1].nueva) + '»</li>';
      }
    }
    ops.filter(function (o) { return o.siempre; }).forEach(function (o) { h += fila(o, ' u-elegir-siempre'); });
    A.lista.innerHTML = h; A.items = items;
    // Lo elegido marcado; al escribir, lo primero que casa.
    var ini = q ? items.findIndex(function (o) { return o.valor !== '' && !o.off; }) : items.findIndex(function (o) { return o.valor === sel; });
    activar(ini < 0 ? 0 : ini, !q);
  }
  function activar(n, centrar) {
    var A = abierto; if (!A || !A.items.length) return;
    n = Math.max(0, Math.min(A.items.length - 1, n)); A.activo = n;
    [].forEach.call(A.lista.querySelectorAll('.u-elegir-activa'), function (x) { x.classList.remove('u-elegir-activa'); });
    var li = A.lista.querySelector('[data-n="' + n + '"]'); if (!li) return;
    li.classList.add('u-elegir-activa');
    (A.buscar || A.boton).setAttribute('aria-activedescendant', li.id);
    var lt = A.lista.getBoundingClientRect(), r = li.getBoundingClientRect();
    if (centrar) A.lista.scrollTop += r.top - lt.top - (lt.height - r.height) / 2;
    else if (r.top < lt.top) A.lista.scrollTop -= lt.top - r.top; else if (r.bottom > lt.bottom) A.lista.scrollTop += r.bottom - lt.bottom;
  }
  function elegir(n) {
    var A = abierto, o = A && A.items[n]; if (!o || o.off) return;
    if (o.nueva) { A.nueva = { nombre: o.nueva, error: '', yendo: false }; pintarLista(); return; } // T0791: primero, confirmar
    var sel = A.sel, antes = sel.value;
    cerrar(true);
    sel.value = o.valor; apuntar(sel, o.valor);
    if (sel.value !== antes) { sel.dispatchEvent(new Event('input', { bubbles: true })); sel.dispatchEvent(new Event('change', { bubbles: true })); }
  }

  /* ---------- T0791 · Añadir una opción nueva ---------- */
  function pintarConfirma() {
    var A = abierto, N = A.nueva, et = etiquetaDe(A.sel) || A.anadir || 'la lista';
    A.items = [];
    A.lista.innerHTML = '<li class="u-elegir-confirma" role="presentation"><p>«<b>' + texto(N.nombre) + '</b>» se añade a la lista de ' + texto(A.anadir || et) +
      ' y queda para todas las fichas.</p>' + (N.error ? '<p class="u-elegir-error" role="alert">' + texto(N.error) + '</p>' : '') +
      '<div class="u-elegir-botones"><button type="button" class="u-btn u-btn-accion" data-elegir-si' + (N.yendo ? ' disabled' : '') + '>' + (N.yendo ? 'Añadiendo…' : 'Añadir y elegir') + '</button>' +
      '<button type="button" class="u-btn" data-elegir-no' + (N.yendo ? ' disabled' : '') + '>Cancelar</button></div></li>';
    if (A.buscar) A.buscar.removeAttribute('aria-activedescendant');
  }
  function volverALista() {
    var A = abierto; if (!A || !A.nueva || A.nueva.yendo) return;
    A.nueva = null; pintarLista();
    if (A.buscar) A.buscar.focus({ preventScroll: true });
  }
  function anadirYa() {
    var A = abierto; if (!A || !A.nueva || A.nueva.yendo) return;
    var N = A.nueva, sel = A.sel, antes = sel.value, hecho = false;
    N.yendo = true; N.error = ''; pintarConfirma();
    var ev = new CustomEvent('u-elegir-anadir', { bubbles: true, cancelable: true, detail: {
      nombre: N.nombre,
      listo: function (valor) {
        if (hecho) return; hecho = true;
        if (abierto && abierto.sel === sel) cerrar(true);
        sel.value = String(valor); apuntar(sel, String(valor));
        if (sel.value !== antes) { sel.dispatchEvent(new Event('input', { bubbles: true })); sel.dispatchEvent(new Event('change', { bubbles: true })); }
      },
      fallo: function (t) {
        if (hecho) return; hecho = true;
        if (!abierto || abierto.sel !== sel || abierto.nueva !== N) return;
        N.yendo = false; N.error = t || 'No se ha podido añadir.'; pintarConfirma();
      }
    } });
    sel.dispatchEvent(ev);
    if (!ev.defaultPrevented) ev.detail.fallo('Aquí no se pueden añadir opciones.');
  }

  /* ---------- Abrir y cerrar ---------- */
  function abrir(sel, letra) {
    if (abierto) cerrar(false);
    var b = sel._elegir, movil = window.matchMedia && window.matchMedia(MOVIL).matches, n = sel.options.length, anadir = sel.getAttribute('data-anadir'), conBuscar = n > CON_BUSCADOR || anadir !== null;
    var caja = document.createElement('div');
    caja.className = 'u-elegir-caja' + (movil ? ' u-elegir-hoja' : '');
    var et = etiquetaDe(sel);
    caja.innerHTML = (movil ? '<div class="u-elegir-cab"><h2>' + texto(et || 'Elige') + '</h2><button type="button" class="u-btn u-btn-texto" data-elegir-cerrar>Cerrar</button></div>' : '') +
      (conBuscar ? '<div class="u-elegir-buscar"><svg class="u-icono" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>' +
        '<input type="search" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" placeholder="' + (anadir !== null ? 'Escribe para buscar o añadir' : 'Escribe para buscar') + '" aria-label="Buscar ' + texto(et ? 'en ' + et.toLowerCase() : '') + '" role="combobox" aria-expanded="true" aria-controls="u-elegir-lista"></div>' : '') +
      '<ul class="u-elegir-lista" id="u-elegir-lista" role="listbox"' + (et ? ' aria-label="' + texto(et) + '"' : '') + '></ul>';
    var velo = null;
    if (movil) { velo = document.createElement('div'); velo.className = 'u-elegir-velo'; velo.addEventListener('click', function () { cerrar(true); }); document.body.appendChild(velo); }
    document.body.appendChild(caja);
    abierto = { sel: sel, boton: b, caja: caja, velo: velo, movil: movil, buscar: caja.querySelector('input'), lista: caja.querySelector('ul'), items: [], activo: 0, anadir: anadir, nueva: null };
    b.setAttribute('aria-expanded', 'true'); b.classList.add('u-elegir-abierto');
    if (abierto.buscar) { abierto.buscar.value = letra || ''; abierto.buscar.addEventListener('input', pintarLista); }
    pintarLista();
    colocar();
    if (!abierto.buscar) abierto.lista.tabIndex = -1; // T1082: antes del foco; si no, no entra y Escape cerraba la ficha
    (abierto.buscar || abierto.lista).focus({ preventScroll: true });
    caja.addEventListener('keydown', teclas);
    caja.addEventListener('click', function (ev) {
      if (ev.target.closest('[data-elegir-cerrar]')) { cerrar(true); return; }
      if (ev.target.closest('[data-elegir-si]')) { anadirYa(); return; }
      if (ev.target.closest('[data-elegir-no]')) { volverALista(); return; }
      var li = ev.target.closest('.u-elegir-op'); if (li) elegir(+li.getAttribute('data-n'));
    });
    caja.addEventListener('mousemove', function (ev) { var li = ev.target.closest('.u-elegir-op'); if (li && +li.getAttribute('data-n') !== abierto.activo) activar(+li.getAttribute('data-n')); });
  }
  function colocar() {
    var A = abierto; if (!A) return;
    if (A.movil) {
      // En el móvil, por encima del teclado: la hoja acaba donde empieza y no cambia de alto al acortarse la lista.
      var vv = window.visualViewport, vis = vv ? vv.height : window.innerHeight, baja = vv ? Math.max(0, window.innerHeight - vv.height - vv.offsetTop) : 0;
      A.caja.style.bottom = baja + 'px';
      A.caja.style.height = A.buscar ? Math.round(Math.min(vis - 24, window.innerHeight * 0.82)) + 'px' : '';
      A.caja.style.maxHeight = (vis - 24) + 'px';
      return;
    }
    var r = A.boton.getBoundingClientRect(), w = Math.max(r.width, 320), alto = window.innerHeight;
    // Debajo si caben unas 6 filas o hay más sitio que arriba; si no, encima. Nunca más alta que el sitio de su lado.
    var abajo = alto - r.bottom - 12, arriba = r.top - 12, baja = abajo >= 260 || abajo >= arriba, max = Math.min(360, baja ? abajo : arriba);
    A.caja.style.width = Math.min(w, window.innerWidth - 16) + 'px';
    A.caja.style.left = Math.max(8, Math.min(r.left, window.innerWidth - Math.min(w, window.innerWidth - 16) - 8)) + 'px';
    A.lista.style.maxHeight = Math.max(120, max - (A.buscar ? 50 : 10)) + 'px';
    if (baja) { A.caja.style.top = (r.bottom + 4) + 'px'; A.caja.style.bottom = ''; }
    else { A.caja.style.top = ''; A.caja.style.bottom = (alto - r.top + 4) + 'px'; }
  }
  function cerrar(volver) {
    var A = abierto; if (!A) return;
    abierto = null;
    A.caja.remove(); if (A.velo) A.velo.remove();
    A.boton.setAttribute('aria-expanded', 'false'); A.boton.classList.remove('u-elegir-abierto');
    if (volver) A.boton.focus({ preventScroll: true });
    A.sel.dispatchEvent(new CustomEvent('u-elegir-cerrar', { bubbles: true })); // T1082
  }
  function teclas(ev) {
    var A = abierto; if (!A) return;
    if (A.nueva) { // T0791: en la línea que confirma, Intro añade y Escape vuelve a la lista
      if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); volverALista(); }
      else if (ev.key === 'Enter' && ev.target === A.buscar) { ev.preventDefault(); anadirYa(); }
      else if (ev.key === 'Tab') cerrar(false);
      return;
    }
    if (ev.key === 'ArrowDown') { ev.preventDefault(); activar(A.activo + 1); }
    else if (ev.key === 'ArrowUp') { ev.preventDefault(); activar(A.activo - 1); }
    else if (ev.key === 'PageDown') { ev.preventDefault(); activar(A.activo + 8); }
    else if (ev.key === 'PageUp') { ev.preventDefault(); activar(A.activo - 8); }
    else if (ev.key === 'Enter') { ev.preventDefault(); elegir(A.activo); }
    else if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); cerrar(true); }
    else if (ev.key === 'Tab') { cerrar(false); }
  }
  // Fuera de la lista, se cierra (sin elegir); al mover la página en el ordenador, se recoloca.
  document.addEventListener('pointerdown', function (ev) {
    if (abierto && !abierto.caja.contains(ev.target) && !abierto.boton.contains(ev.target) && !(abierto.velo && abierto.velo.contains(ev.target))) cerrar(false);
  }, true);
  if (window.visualViewport) { window.visualViewport.addEventListener('resize', function () { colocar(); }); window.visualViewport.addEventListener('scroll', function () { colocar(); }); }
  window.addEventListener('resize', function () { if (abierto && abierto.movil !== window.matchMedia(MOVIL).matches) cerrar(false); else colocar(); });
  document.addEventListener('scroll', function (ev) { if (abierto && !abierto.caja.contains(ev.target)) colocar(); }, true);

  /* ---------- Engancharse solo ---------- */
  function buscar(raiz) {
    if (!raiz || !raiz.querySelectorAll) return;
    if (raiz.matches && raiz.matches('select[data-elegir]')) mejorar(raiz);
    [].forEach.call(raiz.querySelectorAll('select[data-elegir]'), mejorar);
  }
  function arrancar() {
    buscar(document.body);
    new MutationObserver(function (ms) {
      ms.forEach(function (m) { [].forEach.call(m.addedNodes, function (n) { if (n.nodeType === 1) buscar(n); }); });
      // Si quitan el campo con la lista abierta (se cierra la ventana), la lista se va con él.
      if (abierto && !document.body.contains(abierto.boton)) cerrar(false);
    }).observe(document.body, { childList: true, subtree: true });
  }
  window.UElegir = { mejorar: mejorar, abrir: function (sel) { mejorar(sel); if (sel._elegir && !sel.disabled) abrir(sel, ''); }, cerrar: function () { cerrar(false); }, filtrar: filtrar, plano: plano };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrancar); else arrancar();
})();
