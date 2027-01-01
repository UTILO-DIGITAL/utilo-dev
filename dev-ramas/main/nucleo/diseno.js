/*
 * nucleo/diseno.js · T1087 · Cómo funciona el diseño nuevo en el móvil: la barra que se encoge, la cabecera corta y buscar y
 * filtrar como dos iconos. Solo lo carga nucleo.js en una app con KANBAN.disenoNuevo: true (las tres sobre Supabase, desde T1108, y el modo local);
 * sin eso no se pide y nada cambia. Sus estilos cuelgan de body.u-nuevo, al final de estilos/nucleo-2.css.
 *
 * Una sección no hace nada especial: marca lo que ya tiene y la cabecera lo maneja a distancia.
 *   data-cab-buscar    la caja del buscador (con su <input> dentro): en el móvil no se ve hasta tocar la lupa de la cabecera,
 *                      y entonces ocupa su línea. Lo que se escribe lo sigue atendiendo la sección, como siempre.
 *   data-cab-filtrar   el botón de los filtros: lo pulsa el icono de la cabecera, con el número que lleve en su texto.
 *   data-barra-mas     el «+» flotante: sale al lado de la barra (y la barra le deja sitio solo si se ve).
 *   data-desliza       (T1103) en una fila, lo que hace deslizarla a la izquierda, en una palabra («Hecha»). El gesto pulsa el
 *                      botón de dentro que lleve data-desliza-boton: los permisos, el aviso y el «Deshacer» son los suyos. Sin
 *                      ese botón, o desactivado, la fila no se mueve. Nunca en algo que no tenga vuelta atrás.
 * Sus ventanas (.u-velo, #alta-velo) y sus fichas (.kb-ficha y, en Konamigas, .aj5-ficha con su botón de volver) suben desde
 * abajo y se cierran bajándolas con el dedo, que es lo mismo que tocar fuera (T1103). Una ficha se abre a media altura y, si se
 * sigue subiendo, llena la pantalla (n-llena).
 * Un MutationObserver mira la sección: vale con que pinte su barra otra vez, la cabecera se pone al día.
 *
 * En el body: n-mando (la cabecera ya lleva los iconos), n-buscando, n-con-mas (hay «+» a la vista), u-mini (la barra,
 * encogida) y u-baja (se ha bajado: el título, más pequeño).
 */
(function (raiz) {
  'use strict';

  /** El número de filtros puestos que dice el botón («Filtros (2)», «Filtrar 3»); 0 si no dice ninguno. */
  function cuantos(texto) { var m = /\d+/.exec(String(texto || '')); return m ? +m[0] : 0; }
  /** Las iniciales de quien ha entrado: «Ana Ejemplo» → AE, «Gus» → G, sin nombre → ?. */
  function iniciales(nombre) {
    var p = String(nombre || '').trim().split(/\s+/).filter(Boolean);
    if (!p.length) return '?';
    return (Array.from(p[0])[0] + (p.length > 1 ? Array.from(p[p.length - 1])[0] : '')).toUpperCase();
  }
  /**
   * Si la barra va encogida después de moverse la página. a: { y, mini }, lo de antes; y: cuánto se ha bajado ahora; max:
   * hasta dónde se puede. El rebote del iPhone (por encima de 0 o más allá del final) no cuenta, ni moverse 6 px o menos.
   */
  function alMover(a, y, max) {
    y = Math.max(0, Math.min(y, Math.max(0, max)));
    if (y <= 60) return { y: y, mini: false };
    if (Math.abs(y - a.y) <= 6) return a;
    return { y: y, mini: y > a.y };
  }
  /* T1103 · Deslizar una fila y bajar una hoja: las cuentas, en píxeles. */
  var LLEGA = 96, BORDE = 24;
  /** Hacia dónde va el dedo desde que tocó la fila: 'fila' (a la izquierda), 'no' (bajar, subir o a la derecha) o '' (aún no se sabe). */
  function eje(dx, dy) {
    if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return '';
    return dx < 0 && -dx > Math.abs(dy) * 1.3 ? 'fila' : 'no';
  }
  /** Si al soltar la fila se hace lo suyo. */
  function llega(dx) { return dx <= -LLEGA; }
  /** Si se puede empezar ahí: pegado a los bordes es el gesto de volver del iPhone. */
  function empieza(x, ancho) { return x >= BORDE && x <= ancho - BORDE; }
  /** Si al soltar la hoja se cierra: se ha bajado un cuarto de su alto (o 140 px), o un poco y deprisa (v, px por ms). */
  function cierra(bajado, alto, v) { return bajado > Math.min(140, alto / 4) || (bajado > 24 && v > .5); }
  var CALC = { cuantos: cuantos, iniciales: iniciales, alMover: alMover, eje: eje, llega: llega, empieza: empieza, cierra: cierra };
  if (typeof module !== 'undefined' && module.exports) { module.exports = CALC; return; }

  var doc = raiz.document, body = doc.body, movil = raiz.matchMedia('(max-width: 699px)');
  var LUPA = '<svg class="u-icono" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.4-4.4"/></svg>';
  var FILTRO = '<svg class="u-icono" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M7 12h10M10 17h4"/></svg>';
  var CERRAR = '<svg class="u-icono" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  var cab = null, bBuscar, bFiltrar, bCerrar, bToda, nFiltros; // los de la cabecera
  var sec = null, caja = null, filtro = null, buscando = false, ob = null, pedido = 0, barra = { y: 0, mini: false };

  function clase(c, si) { if (body.classList.contains(c) !== !!si) body.classList.toggle(c, !!si); }
  function poner(el, k, v) { if (el[k] !== v) el[k] = v; }
  function atributo(el, k, v) { if (el.getAttribute(k) !== v) el.setAttribute(k, v); }
  /** El primero que se puede usar: ni él está oculto por su sección ni lo está lo que lo contiene (lo que oculta n-mando, sí vale). */
  function usable(sel) {
    return [].filter.call(sec.querySelectorAll(sel), function (x) { return !x.hidden && x.style.display !== 'none' && x.parentNode.getClientRects().length; })[0] || null;
  }
  function campo() { return caja && (caja.matches('input') ? caja : caja.querySelector('input')); }

  /** Pone la cabecera como lo que tiene la sección ahora: qué iconos, cuántos filtros y si se está buscando. */
  function alDia() {
    pedido = 0;
    if (!cab || !cab.isConnected) return;
    var s = doc.getElementById('n-sec'), otra = s !== sec;
    if (!s) return;
    if (otra) { sec = s; buscando = false; barra = { y: 0, mini: false }; clase('u-mini', false); clase('u-baja', false); }
    caja = usable('[data-cab-buscar]'); filtro = usable('[data-cab-filtrar]');
    var q = campo(), n = filtro ? cuantos(filtro.textContent) : 0, titulo = doc.getElementById('n-titulo').textContent;
    if (!q) buscando = false;
    else if (q.value) buscando = true; // lo que se buscaba al volver a la sección (T1085), a la vista
    poner(bBuscar, 'hidden', !q || buscando);
    poner(bCerrar, 'hidden', !buscando);
    poner(bFiltrar, 'hidden', !filtro);
    atributo(bBuscar, 'aria-label', 'Buscar en ' + titulo);
    atributo(bFiltrar, 'aria-label', n ? 'Filtrar, ' + n + (n === 1 ? ' puesto' : ' puestos') : 'Filtrar');
    poner(nFiltros, 'textContent', n ? String(n) : ''); poner(nFiltros, 'hidden', !n);
    // Buscar en toda la app (T0685): su lupa sale donde la sección no tiene buscador; donde lo tiene, debajo de lo que se escribe.
    var lupa = cab.querySelector('.n-lupa'), escrito = q ? q.value.trim() : '';
    if (lupa) poner(lupa, 'hidden', !!q);
    poner(bToda, 'hidden', !lupa || !buscando || !escrito);
    atributo(bToda, 'data-n-buscar', escrito); poner(bToda, 'textContent', escrito ? 'Buscar «' + escrito + '» en toda la app' : '');
    clase('n-buscando', buscando); clase('n-con-filtrar', !!filtro);
    clase('n-con-mas', [].some.call(sec.querySelectorAll('[data-barra-mas]'), function (x) { return x.getClientRects().length; }));
    if (buscando) sitio();
    hojas(); pie();
  }
  function pedir() { if (!pedido) pedido = raiz.requestAnimationFrame(alDia); }
  /** El buscador va fijo encima de la cabecera: a la altura a la que esté (debajo de la franja «Viendo como», si la hay). */
  function sitio() { body.style.setProperty('--y-cab', Math.round(cab.getBoundingClientRect().top) + 'px'); }

  /**
   * T1130 · Lo que ocupa el pie fijo de la ficha abierta («Nueva tarea», «Hacer una factura»), en --alto-pie: el aviso con
   * «Deshacer» sale encima (estilos/nucleo-2.css), no sobre sus botones.
   */
  function pie() {
    var ps = [].filter.call(sec.querySelectorAll('.u-velo.abierto .li-pie, #eco-velo.abierto .eco-fbotones'), function (x) { return x.offsetHeight && raiz.getComputedStyle(x).position === 'sticky'; });
    var alto = ps.length ? ps[ps.length - 1].offsetHeight + 'px' : '';
    if (body.style.getPropertyValue('--alto-pie') !== alto) { if (alto) body.style.setProperty('--alto-pie', alto); else body.style.removeProperty('--alto-pie'); }
  }

  function abrirBusca() {
    var q = campo();
    if (!q) return;
    buscando = true; alDia();
    q.focus(); // en el mismo toque: si no, el iPhone no saca el teclado
  }
  function cerrarBusca() {
    var q = campo();
    buscando = false;
    if (q && q.value) { q.value = ''; q.dispatchEvent(new Event('input', { bubbles: true })); }
    alDia();
    if (!bBuscar.hidden) bBuscar.focus({ preventScroll: true });
  }

  /* ---------- T1103 · las hojas: fichas y ventanas que se cierran bajándolas ---------- */
  var HOJA = '.u-velo.abierto > .u-ventana, .fv-velo.abierto > .kb-ficha, #alta-velo.abierto > #alta-form, .aj5-con > .aj5-ficha';
  var VOLVER = '[data-volver], [data-liga-cerrar]'; // el botón de volver de una ficha de Konamigas
  var antes = [], quieto = raiz.matchMedia('(prefers-reduced-motion: reduce)');
  // Al escribir en una hoja, el iPhone sube la página de detrás para que el teclado no tape el campo, y ahí se queda: al
  // cerrarla, la lista vuelve a donde estaba (lo que había justo antes del toque que la abrió, si sigue en la misma sección).
  var lista = { y: 0, donde: '' };
  function donde() { return location.pathname + '?' + (new URLSearchParams(location.search).get('s') || ''); }
  doc.addEventListener('click', function () { if (!antes.length) lista = { y: raiz.scrollY, donde: donde() }; }, true);
  function enPagina(h) { return h.matches('.aj5-ficha'); }
  function esFicha(h) { return h.matches('.aj5-ficha, .kb-ficha') || h.parentNode.classList.contains('li-es-ficha'); }
  function tituloDe(h) { var t = h.querySelector('h1, h2'); return t ? t.textContent : ''; }
  /** La hoja, a y px de su sitio; con ms, moviéndose; con van, como si ya llevara esos ms moviéndose. */
  function llevar(h, y, ms, van) {
    h.style.transition = ms && !quieto.matches ? ['transform', 'max-height'].map(function (p) { return p + ' ' + ms + 'ms ease-out ' + -(van || 0) + 'ms'; }).join(', ') : 'none';
    h.style.transform = y ? 'translateY(' + (typeof y === 'number' ? y + 'px' : y) + ')' : '';
  }
  function limpia(h) { h.style.transition = h.style.transform = h.style.maxHeight = ''; }
  function llena(h, si) { if (h.classList.contains('n-llena') !== !!si) h.classList.toggle('n-llena', !!si); }
  /**
   * Las hojas abiertas ahora. La que acaba de salir sube desde abajo. Una ficha de Konamigas se pinta entera con cada cambio:
   * si es la misma, sigue como estaba (llena o no, y bajada hasta donde se leía), sin volver a subir.
   */
  function hojas() {
    var ya = !movil.matches ? [] : [].filter.call(sec.querySelectorAll(HOJA), function (h) { return !enPagina(h) || h.querySelector(VOLVER); });
    var ahora = ya.map(function (h) {
      var a = antes.filter(function (x) { return x.h === h; })[0] || (enPagina(h) && antes.filter(function (x) { return enPagina(x.h); })[0]);
      var o = { h: h, t: tituloDe(h), y: 0 };
      if (h.classList.contains('n-media') !== esFicha(h)) h.classList.toggle('n-media', esFicha(h));
      if (!h._hoja) atender(h);
      if (!a) { llena(h, false); h.scrollTop = 0; subir(h); return o; }
      if (a.h !== h) {
        llena(h, a.llena); if (a.t === o.t) h.scrollTop = a.y;
        var van = Date.now() - a.h._hoja.sube; // repintada mientras subía (al llegar sus datos): sigue subiendo, no aparece de golpe
        if (van >= 0 && van < SUBE) subir(h, van);
      }
      else if (a.t !== o.t && !enPagina(h)) h.scrollTop = 0; // otra cosa en la misma ventana: desde arriba
      return o;
    });
    antes.forEach(function (x) { if (ya.indexOf(x.h) < 0) { clearTimeout(x.h._hoja.reloj); x.h._hoja.g = null; limpia(x.h); llena(x.h, false); } });
    ahora.forEach(function (o) { o.y = o.h.scrollTop; o.llena = o.h.classList.contains('n-llena'); });
    var cerradas = antes.length && !ahora.length;
    antes = ahora;
    if (cerradas && movil.matches && lista.donde === donde() && Math.abs(raiz.scrollY - lista.y) > 1) raiz.scrollTo(0, lista.y);
  }
  var SUBE = 240;
  /** van: los ms que ya llevaba subiendo la de antes, si es la misma ficha repintada. */
  function subir(h, van) {
    if (quieto.matches) return;
    h._hoja.sube = Date.now() - (van || 0);
    llevar(h, '100%');
    h.getBoundingClientRect(); // que parta de abajo
    llevar(h, 0, SUBE, van);
  }
  /** Lo mismo que tocar fuera (o «Volver»): cada sección ya sabe cerrar así. Si no se cierra (pregunta algo antes), vuelve a su sitio. */
  function cerrarHoja(h) {
    llevar(h, '100%', 180);
    h._hoja.reloj = setTimeout(function () {
      if (enPagina(h)) { var b = h.querySelector(VOLVER); if (b) b.click(); } else h.parentNode.click();
      h._hoja.reloj = setTimeout(function () { if (h.isConnected && h.style.transform) llevar(h, 0, 200); }, 400);
    }, quieto.matches ? 0 : 180);
  }
  /** Si lo que hay bajo el dedo ya está bajado (la hoja o una lista de dentro): entonces el dedo lo sube, no cierra. */
  function bajada(el, h) {
    for (var x = el; x && x.nodeType === 1; x = x.parentNode) { if (x.scrollTop > 0) return true; if (x === h) return false; }
    return false;
  }
  function atender(h) {
    var s = h._hoja = { g: null, reloj: 0, sube: 0 };
    h.addEventListener('touchstart', function (e) {
      var t = e.touches[0], el = e.target;
      s.g = null;
      if (!movil.matches || e.touches.length !== 1 || (el.matches && (el.matches('input[type=range], canvas') || (el === doc.activeElement && el.matches('input, textarea'))))) return;
      var y0 = 0;
      if (s.reloj) { // se estaba cerrando: el dedo la coge donde está
        clearTimeout(s.reloj); s.reloj = 0;
        y0 = Math.max(0, new DOMMatrix(raiz.getComputedStyle(h).transform).m42);
        if (y0) llevar(h, y0);
      }
      s.g = { x: t.clientX, y: t.clientY, y0: y0, baja: y0, modo: y0 ? 'bajar' : '', dentro: bajada(el, h) && t.clientY - h.getBoundingClientRect().top > 28, alto: h.clientHeight, u: t.clientY, cuando: e.timeStamp, v: 0 };
    }, { passive: true });
    // En la propia hoja y sin «passive»: hay que parar el desplazamiento desde el primer movimiento o el iPhone ya no deja.
    h.addEventListener('touchmove', function (e) {
      var g = s.g, t = e.touches[0];
      if (!g || g.modo === 'no') return;
      if (e.touches.length !== 1 || (des && des.modo === 'fila')) { if (g.modo) fin(); s.g = null; return; }
      var dx = t.clientX - g.x, dy = t.clientY - g.y;
      if (!g.modo) {
        if (!dx && !dy) return;
        if (Math.abs(dx) >= Math.abs(dy)) g.modo = 'no';
        else if (dy > 0) g.modo = g.dentro ? 'no' : 'bajar';
        else g.modo = h.classList.contains('n-media') && !h.classList.contains('n-llena') && h.scrollHeight > h.clientHeight + 1 ? 'subir' : 'no';
        if (g.modo === 'no') return;
      }
      if (e.cancelable) e.preventDefault();
      if (e.timeStamp > g.cuando) g.v = (t.clientY - g.u) / (e.timeStamp - g.cuando);
      g.u = t.clientY; g.cuando = e.timeStamp;
      if (g.modo === 'bajar') { g.baja = Math.max(0, g.y0 + dy); llevar(h, g.baja); }
      else { g.sube = Math.max(0, -dy); h.style.transition = 'none'; h.style.maxHeight = g.alto + g.sube + 'px'; }
    }, { passive: false });
    function fin(e) {
      var g = s.g;
      s.g = null;
      if (!g || !g.modo || g.modo === 'no') return;
      if (g.modo === 'bajar') {
        if (e && e.type === 'touchend' && cierra(g.baja, g.alto, g.v)) cerrarHoja(h); else llevar(h, 0, 200);
        return;
      }
      h.style.transition = quieto.matches ? 'none' : 'max-height 200ms ease-out';
      llena(h, !!e && e.type === 'touchend' && (g.sube > 48 || (g.sube > 16 && g.v < -.4)));
      h.style.maxHeight = '';
    }
    h.addEventListener('touchend', fin);
    h.addEventListener('touchcancel', fin);
    h.addEventListener('scroll', function () { antes.forEach(function (o) { if (o.h === h) o.y = h.scrollTop; }); }, { passive: true });
    // Al escribir sale el teclado: la ficha, entera.
    h.addEventListener('focusin', function (e) { if (h.classList.contains('n-media') && e.target.matches('input:not([type=checkbox], [type=radio]), textarea')) llena(h, true); });
  }

  /* ---------- T1103 · deslizar una fila a la izquierda ---------- */
  var des = null, tragar = { hasta: 0, x: 0, y: 0 };
  function quitar() {
    if (!des) return;
    if (des.tira) des.tira.remove();
    des.ob.disconnect();
    TOQUES.forEach(function (x) { des.toca.removeEventListener(x[0], suelta); });
    des = null;
  }
  /* T1224 · La sección se puede repintar con el dedo puesto (acaba de guardarse la anterior, o alguien ha cambiado algo): el gesto
   * sigue en la fila nueva de lo mismo (su botón, con los mismos data-*: también el estado que se veía). Si ya no está, no hace nada. */
  function datos(b) {
    return [].filter.call(b.attributes, function (a) { return a.name.indexOf('data-') === 0; }).map(function (a) { return a.name + '=' + a.value; }).sort().join('\n');
  }
  function seguir() {
    if (!des || des.fila.isConnected) return;
    var suyo = datos(des.boton), que = des.fila.getAttribute('data-desliza');
    var b = [].filter.call(doc.querySelectorAll('[data-desliza-boton]'), function (x) { return x.getClientRects().length && datos(x) === suyo; })[0];
    var fila = b && b.closest('[data-desliza]');
    if (!fila || b.disabled || fila.getAttribute('data-desliza') !== que) { quitar(); return; }
    des.fila = fila; des.boton = b;
    if (des.modo === 'fila') { fila.style.transition = 'none'; fila.style.transform = 'translateX(' + des.dx + 'px)'; }
    if (des.tira) alturaTira();
  }
  /** La tira de color, a la altura de su fila. */
  function alturaTira() {
    var r = des.fila.getBoundingClientRect(), t = des.tira.style; // lo que se corre a la izquierda no cuenta
    t.top = r.top + 'px'; t.height = r.height + 'px'; t.right = Math.max(0, raiz.innerWidth - (r.right - des.dx)) + 'px';
  }
  var TOQUES = [['touchmove', mover], ['touchend', soltar], ['touchcancel', soltar]];
  /** Lo que se tocó, ya fuera de la página: el navegador le sigue mandando el dedo a él, y de ahí no sube al documento. */
  function suelta(e) {
    if (e.currentTarget.isConnected) return;
    TOQUES.forEach(function (x) { if (x[0] === e.type) x[1](e); });
  }
  /** La fila vuelve a su sitio. */
  function vuelve(fila) {
    fila.style.transition = quieto.matches ? 'none' : 'transform 200ms ease-out';
    fila.style.transform = '';
    setTimeout(function () { if (!des || des.fila !== fila) fila.style.transition = ''; }, 220);
  }
  doc.addEventListener('touchstart', function (e) {
    if (des) { var f0 = des.fila; quitar(); vuelve(f0); }
    if (!cab || !movil.matches || e.touches.length !== 1 || !e.target.closest) return;
    if (e.target === doc.activeElement && e.target.matches('input, textarea')) return; // se está escribiendo
    var fila = e.target.closest('[data-desliza]'), t = e.touches[0], b = fila && fila.querySelector('[data-desliza-boton]');
    if (!b || b.disabled || b.getAttribute('aria-disabled') === 'true' || !empieza(t.clientX, raiz.innerWidth)) return;
    des = { fila: fila, boton: b, x: t.clientX, y: t.clientY, dx: 0, modo: '', tira: null, toca: e.target, ob: new MutationObserver(seguir) };
    des.ob.observe(body, { childList: true, subtree: true });
    TOQUES.forEach(function (x) { des.toca.addEventListener(x[0], suelta, { passive: true }); });
  }, { passive: true });
  // El navegador solo se queda con lo vertical (touch-action: pan-y en la fila): si la página se mueve, llega touchcancel.
  function mover(e) {
    seguir();
    if (!des) return;
    var t = e.touches[0], dx = t.clientX - des.x;
    if (e.touches.length !== 1) { var f = des.fila; quitar(); vuelve(f); return; }
    if (!des.modo) des.modo = eje(dx, t.clientY - des.y);
    if (des.modo === 'no') { quitar(); return; }
    if (!des.modo) return;
    if (!des.tira) {
      des.tira = doc.createElement('div');
      des.tira.className = 'n-tira'; des.tira.setAttribute('aria-hidden', 'true');
      des.tira.innerHTML = '<span></span>'; des.tira.firstChild.textContent = des.fila.getAttribute('data-desliza');
      alturaTira();
      body.appendChild(des.tira);
      des.fila.style.transition = 'none';
    }
    des.dx = Math.min(0, Math.max(dx, -des.fila.clientWidth * .8));
    des.fila.style.transform = 'translateX(' + des.dx + 'px)';
    des.tira.style.width = -des.dx + 'px';
    des.tira.classList.toggle('n-ya', llega(des.dx));
  }
  doc.addEventListener('touchmove', mover, { passive: true });
  function soltar(e) {
    seguir();
    if (!des) return;
    var d = des;
    quitar();
    if (d.modo !== 'fila') return;
    tragar = { hasta: Date.now() + 350, x: d.x + d.dx, y: d.y }; // el toque que el navegador dé por bueno al soltar no abre la ficha
    if (e.type === 'touchend' && llega(d.dx) && d.boton.isConnected && !d.boton.disabled) d.boton.click();
    if (d.fila.isConnected) vuelve(d.fila); // no se ha repintado: sin conexión, o pregunta algo antes
  }
  doc.addEventListener('touchend', soltar);
  doc.addEventListener('touchcancel', soltar);
  doc.addEventListener('click', function (e) {
    if (e.isTrusted && Date.now() < tragar.hasta && Math.abs(e.clientY - tragar.y) < 40) { e.preventDefault(); e.stopPropagation(); return; }
    // Fuera de una ficha de Konamigas: su fondo oscuro es de la caja que la contiene.
    if (cab && movil.matches && e.target.matches && e.target.matches('.aj5-con')) { var v = e.target.querySelector(':scope > .aj5-ficha'), b = v && v.querySelector(VOLVER); if (b) b.click(); }
  }, true);

  function boton(cl, html, f) {
    var b = doc.createElement('button');
    b.type = 'button'; b.className = 'n-bc ' + cl; b.innerHTML = html; b.hidden = true;
    if (f) b.addEventListener('click', f);
    return b;
  }
  /** Con cada marco (al entrar, al cambiar de persona): los iconos en su cabecera, que es nueva. */
  function marco() {
    cab = doc.querySelector('.n-cab');
    if (!cab || cab.querySelector('.n-bc')) return;
    bBuscar = boton('n-bc-buscar', LUPA, abrirBusca);
    bFiltrar = boton('n-bc-filtrar', FILTRO + '<em hidden></em>', function () { if (filtro) filtro.click(); });
    bCerrar = boton('n-bc-cerrar', CERRAR, cerrarBusca);
    bToda = boton('n-bc-toda', '');
    bFiltrar.setAttribute('aria-haspopup', 'dialog');
    bCerrar.setAttribute('aria-label', 'Cerrar la búsqueda');
    nFiltros = bFiltrar.querySelector('em');
    var quien = cab.querySelector('.n-quien'), nombre = quien && quien.querySelector('span');
    [bBuscar, bFiltrar, bCerrar].forEach(function (b) { cab.insertBefore(b, quien); });
    cab.appendChild(bToda);
    if (nombre) {
      quien.setAttribute('aria-label', 'Perfil de ' + nombre.textContent);
      quien.insertAdjacentHTML('afterbegin', '<b class="n-ini" aria-hidden="true"></b>');
      quien.firstChild.textContent = iniciales(nombre.textContent);
    }
    sec = null; barra = { y: 0, mini: false };
    clase('n-mando', true);
    if (ob) ob.disconnect();
    ob = new MutationObserver(pedir);
    ob.observe(doc.getElementById('sx-panel'), { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['hidden', 'class', 'style'] });
    alDia();
  }

  // Con «true»: en el iPhone instalado se desplaza el body (nucleo.js · fijarPagina) y su aviso no llega a window de otra forma.
  raiz.addEventListener('scroll', function (e) {
    if (!cab || !movil.matches || (e.target !== doc && e.target !== body)) return;
    var y = raiz.scrollY || 0, pag = doc.scrollingElement || doc.documentElement;
    barra = alMover(barra, y, pag.scrollHeight - pag.clientHeight);
    var menu = doc.querySelector('.sx.u-sx');
    clase('u-mini', barra.mini && !(menu && (menu.classList.contains('sx-abierto') || menu.contains(doc.activeElement) && doc.activeElement.matches(':focus-visible'))));
    clase('u-baja', y > 30);
    if (buscando) sitio();
  }, { passive: true, capture: true });
  // Tocar la barra (o llegar a ella con el teclado) la despliega: «Más» abre su lista con el ancho de siempre.
  function desplegar(e) { if (e.target.closest && e.target.closest('.sx.u-sx')) { barra = { y: barra.y, mini: false }; clase('u-mini', false); } }
  doc.addEventListener('click', desplegar);
  doc.addEventListener('focusin', function (e) { if (e.target.matches && e.target.matches(':focus-visible')) desplegar(e); });
  doc.addEventListener('input', pedir); // lo escrito no cambia el DOM: el número y «en toda la app» se ponen al día con cada tecla
  doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && buscando && movil.matches && e.target === campo()) { e.preventDefault(); cerrarBusca(); } });
  if (movil.addEventListener) movil.addEventListener('change', pedir);

  raiz.UDiseno = { marco: marco, calc: CALC };
})(typeof window !== 'undefined' ? window : this);
