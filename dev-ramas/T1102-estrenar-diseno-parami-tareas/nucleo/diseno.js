/*
 * nucleo/diseno.js · T1087 · Cómo funciona el diseño nuevo en el móvil: la barra que se encoge, la cabecera corta y buscar y
 * filtrar como dos iconos. Solo lo carga nucleo.js en una app con KANBAN.disenoNuevo: true (hoy, las de DEV y el modo local);
 * sin eso no se pide y nada cambia. Sus estilos cuelgan de body.u-nuevo, al final de estilos/nucleo-2.css.
 *
 * Una sección no hace nada especial: marca lo que ya tiene y la cabecera lo maneja a distancia.
 *   data-cab-buscar    la caja del buscador (con su <input> dentro): en el móvil no se ve hasta tocar la lupa de la cabecera,
 *                      y entonces ocupa su línea. Lo que se escribe lo sigue atendiendo la sección, como siempre.
 *   data-cab-filtrar   el botón de los filtros: lo pulsa el icono de la cabecera, con el número que lleve en su texto.
 *   data-barra-mas     el «+» flotante: sale al lado de la barra (y la barra le deja sitio solo si se ve).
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
  var CALC = { cuantos: cuantos, iniciales: iniciales, alMover: alMover };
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
  }
  function pedir() { if (!pedido) pedido = raiz.requestAnimationFrame(alDia); }
  /** El buscador va fijo encima de la cabecera: a la altura a la que esté (debajo de la franja «Viendo como», si la hay). */
  function sitio() { body.style.setProperty('--y-cab', Math.round(cab.getBoundingClientRect().top) + 'px'); }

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

  raiz.addEventListener('scroll', function () {
    if (!cab || !movil.matches) return;
    var y = raiz.scrollY || 0;
    barra = alMover(barra, y, doc.documentElement.scrollHeight - raiz.innerHeight);
    var menu = doc.querySelector('.sx.u-sx');
    clase('u-mini', barra.mini && !(menu && (menu.classList.contains('sx-abierto') || menu.contains(doc.activeElement) && doc.activeElement.matches(':focus-visible'))));
    clase('u-baja', y > 30);
    if (buscando) sitio();
  }, { passive: true });
  // Tocar la barra (o llegar a ella con el teclado) la despliega: «Más» abre su lista con el ancho de siempre.
  function desplegar(e) { if (e.target.closest && e.target.closest('.sx.u-sx')) { barra = { y: barra.y, mini: false }; clase('u-mini', false); } }
  doc.addEventListener('click', desplegar);
  doc.addEventListener('focusin', function (e) { if (e.target.matches && e.target.matches(':focus-visible')) desplegar(e); });
  doc.addEventListener('input', pedir); // lo escrito no cambia el DOM: el número y «en toda la app» se ponen al día con cada tecla
  doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && buscando && movil.matches && e.target === campo()) { e.preventDefault(); cerrarBusca(); } });
  if (movil.addEventListener) movil.addEventListener('change', pedir);

  raiz.UDiseno = { marco: marco, calc: CALC };
})(typeof window !== 'undefined' ? window : this);
