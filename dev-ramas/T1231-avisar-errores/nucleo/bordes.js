/**
 * nucleo/bordes.js · T1243 · Deslizar desde el borde de la pantalla no va atrás ni adelante
 *
 * En el iPhone y el iPad, deslizar desde el borde izquierdo o derecho pasa a la pantalla de antes o a la de después, también en
 * la app instalada. overscroll-behavior-x no lo quita (Safari no le hace caso para esto): lo que lo quita es frenar el
 * movimiento del dedo que empieza pegado a un borde y va de lado. Desde el primer píxel: con un margen, el gesto ya ha empezado.
 * Frenar quita también el toque si el dedo se ha movido un poco (la ✕ o el «‹», que están en el borde): ese toque lo da esto.
 *
 * Lo carga cada página de web/ (herramientas/probar-bordes.js falla si falta en una): una app nueva también. Para volver, los
 * botones de la app. En Android el gesto es del móvil y una web no lo puede quitar: sigue cerrando lo último que se abrió.
 */
(function (raiz) {
  'use strict';
  var BORDE = 30;  // px desde cada lado donde empieza el gesto
  var TOQUE = 10;  // px que se puede mover un dedo que solo toca
  var LARGO = 500; // ms: más es dejar el dedo puesto, no tocar

  /** ¿Empieza el dedo pegado a un lado? */
  function enBorde(x, ancho) { return x < BORDE || x > ancho - BORDE; }
  /** ¿Va de lado? (dx, dy desde donde empezó) */
  function deLado(dx, dy) { return Math.abs(dx) >= Math.abs(dy); }

  /** ¿Ha sido un toque? (lo más que se ha apartado y lo que ha durado) */
  function esToque(lejos, ms) { return lejos <= TOQUE && ms < LARGO; }

  if (typeof module !== 'undefined' && module.exports) { module.exports = { BORDE: BORDE, enBorde: enBorde, deLado: deLado, esToque: esToque }; return; }

  var doc = raiz.document, en = null, O = { passive: false, capture: true };
  doc.addEventListener('touchstart', function (e) {
    var t = e.touches[0], el = e.target;
    // Con dos dedos no es ese gesto; un control deslizante (input range) necesita su movimiento.
    en = e.touches.length === 1 && enBorde(t.clientX, raiz.innerWidth) && !(el.matches && el.matches('input[type=range]'))
      ? { x: t.clientX, y: t.clientY, a: e.timeStamp, lejos: 0, frenado: false } : null;
  }, O);
  doc.addEventListener('touchmove', function (e) {
    if (!en) return;
    var t = e.touches[0], dx = t.clientX - en.x, dy = t.clientY - en.y;
    en.lejos = Math.max(en.lejos, Math.abs(dx), Math.abs(dy));
    if (e.cancelable && deLado(dx, dy)) { e.preventDefault(); en.frenado = true; }
  }, O);
  doc.addEventListener('touchend', function (e) {
    var g = en, el = e.target;
    en = null;
    if (!g || !g.frenado || !esToque(g.lejos, e.timeStamp - g.a) || !e.cancelable) return;
    e.preventDefault(); // que no llegue dos veces
    if (el.closest) { var campo = el.closest('input, textarea, select'); if (campo) campo.focus(); }
    el.dispatchEvent(new raiz.MouseEvent('click', { bubbles: true, cancelable: true, view: raiz, clientX: g.x, clientY: g.y }));
  }, O);
  doc.addEventListener('touchcancel', function () { en = null; }, O);
})(typeof window !== 'undefined' ? window : this);
