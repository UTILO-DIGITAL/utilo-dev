/*
 * La camiseta de tela · T1137 · web/konamigas/competiciones/tela.js de utilo-apps
 *
 * La camiseta de la web pública, como la de verdad: el color de cada equipo con la tela encima (luces, pliegues y punto: una
 * imagen por lado, tela-f.webp y tela-e.webp, la misma para todas), la K pequeña en el pecho y el lema a la altura de la
 * barriga. Un equipo sale por delante y una jugadora, por detrás con su dorsal (Javi). Las cifras y el logo son los de
 * ../camiseta.js, que dibuja las de la plataforma.
 *
 *   KN_TELA.camiseta({ hex, tinta, dorsal, corte })   el SVG, como texto. dorsal: undefined, por delante; si no, por detrás ('' sin
 *                                                     número). corte: 'media' (hasta el pecho) o 'entera'.
 *   KN_TELA.color(hex)                                el color de un equipo en una lista: una barrita, sin camiseta.
 */
(function (raiz) {
  'use strict';
  var K = raiz.KN_CAMISETA;
  var AQUI = ((document.currentScript && document.currentScript.src) || '').replace(/[^/]*$/, '');
  var V = (/[?&]v=[^&]+/.exec((document.currentScript && document.currentScript.src) || '') || [''])[0].replace('&', '?');
  var CUERPO = 'M204 40C222 80 338 80 356 40C398 48 438 58 466 84C500 124 530 196 552 262C528 284 488 302 456 308C448 286 440 268 432 250C434 330 435 430 438 524C340 536 220 536 122 524C125 430 126 330 128 250C120 268 112 286 104 308C72 302 32 284 8 262C30 196 60 124 94 84C122 58 162 48 204 40Z';
  var CORTES = { media: '0 24 560 316', mediae: '0 24 560 356', entera: '0 24 560 516' };
  var SIN = '#D3D6EC'; // un equipo sin color todavía

  function luz(h) { return [1, 3, 5].reduce(function (s, i, k) { return s + parseInt(h.slice(i, i + 2), 16) * [0.299, 0.587, 0.114][k]; }, 0); }

  function camiseta(o) {
    K.piezas();
    var hex = K.color(o.hex) || SIN, ti = K.tinta(hex, o.tinta), l = luz(hex), e = o.dorsal !== undefined, corte = o.corte || 'media';
    if (l < 25) hex = '#1b1b21'; // el negro puro se come los pliegues
    var cuello = '<path d="M204 40C240 54 320 54 356 40C338 80 222 80 204 40Z" fill="';
    var borde = l > 170 ? ' stroke="#b9bfd6" stroke-width="2.5"' : l < 60 ? ' stroke="#8b90b8" stroke-opacity=".45" stroke-width="2.5"' : '';
    var h = '<svg class="cam" viewBox="' + CORTES[corte === 'media' && e ? 'mediae' : corte] + '" aria-hidden="true">' + cuello + hex + '"/>' + (e ? '' : cuello + '#000" opacity=".45"/>') +
      '<path d="' + CUERPO + '" fill="' + hex + '"' + borde + '/>';
    if (e) {
      var t = /^\d{1,3}$/.test(String(o.dorsal == null ? '' : o.dorsal).trim()) ? String(o.dorsal).trim() : '', s = (t.length > 2 ? 150 : 200) / 354;
      var w = t.split('').reduce(function (n, c) { return n + K.CIFRAS[+c][0] * s; }, 0) + 8 * Math.max(0, t.length - 1), x = 280 - w / 2;
      h += '<use href="#kc-K" fill="' + ti + '" transform="translate(270 74) scale(.027)"/>' + t.split('').map(function (c) {
        var u = '<use href="#kc-' + c + '" fill="' + ti + '" transform="translate(' + x.toFixed(1) + ' 160) scale(' + s.toFixed(4) + ')"/>';
        x += K.CIFRAS[+c][0] * s + 8;
        return u;
      }).join('');
    } else {
      h += '<use href="#kc-K" fill="' + ti + '" transform="translate(255 150) scale(.066)"/><g fill="' + ti + '" text-anchor="middle">' +
        '<text x="280" y="280" class="cam-l1" font-size="27" textLength="180" lengthAdjust="spacingAndGlyphs">COOL GIRLS</text>' +
        '<text x="280" y="307" class="cam-l2" font-size="27" textLength="186" lengthAdjust="spacingAndGlyphs">PLAY FOOTBALL</text></g>';
    }
    return h + '<image href="' + AQUI + 'tela-' + (e ? 'e' : 'f') + '.webp' + V + '" width="560" height="560"/></svg>';
  }
  function color(hex) { return '<i class="co' + (K.color(hex) ? '' : ' co-sin') + '"' + (K.color(hex) ? ' style="background:' + K.color(hex) + '"' : '') + '></i>'; }

  raiz.KN_TELA = { camiseta: camiseta, color: color };
})(window);
