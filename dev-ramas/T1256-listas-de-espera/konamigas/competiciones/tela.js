/*
 * La camiseta de tela · T1137 · web/konamigas/competiciones/tela.js de utilo-apps
 *
 * La camiseta de la web pública, como la de verdad: el color de cada equipo con la tela encima (luces, pliegues y punto: una
 * imagen por lado, tela-f.webp y tela-e.webp, la misma para todas), la K pequeña en el pecho y el lema a la altura de la
 * barriga. Un equipo sale por delante y una jugadora, por detrás con su dorsal (Javi). Las cifras y el logo son los de
 * ../camiseta.js, que dibuja las de la plataforma.
 *
 *   KN_TELA.camiseta({ hex, tinta, dorsal, corte, capitana })   el SVG, como texto. dorsal: undefined, por delante; si no, por detrás ('' sin
 *                                                     número). corte: 'media' (hasta el pecho) o 'entera'. capitana: por detrás, con su brazalete (T1238).
 *   KN_TELA.mini({ hex, tinta })                      la de una lista de partidos: pequeña, lisa y con la K (T1179).
 *   KN_TELA.color(hex)                                el color de un equipo en una lista: una barrita, sin camiseta.
 *   KN_TELA.pintar(ctx, o, x, y, ancho)               lo mismo en un canvas, para las historias (T1138); con o.apagada, sin apenas color.
 *                                                     Devuelve lo que ocupa de alto. Antes, KN_TELA.lista() (las dos telas, cargadas).
 */
(function (raiz) {
  'use strict';
  var K = raiz.KN_CAMISETA;
  var AQUI = ((document.currentScript && document.currentScript.src) || '').replace(/[^/]*$/, '');
  var V = (/[?&]v=[^&]+/.exec((document.currentScript && document.currentScript.src) || '') || [''])[0].replace('&', '?');
  var CUERPO = 'M204 40C222 80 338 80 356 40C398 48 438 58 466 84C500 124 530 196 552 262C528 284 488 302 456 308C448 286 440 268 432 250C434 330 435 430 438 524C340 536 220 536 122 524C125 430 126 330 128 250C120 268 112 286 104 308C72 302 32 284 8 262C30 196 60 124 94 84C122 58 162 48 204 40Z';
  var CUELLO = 'M204 40C240 54 320 54 356 40C338 80 222 80 204 40Z';
  var CORTES = { media: '0 24 560 316', mediae: '0 24 560 356', entera: '0 24 560 516' };
  var SIN = '#D3D6EC'; // un equipo sin color todavía

  function luz(h) { return [1, 3, 5].reduce(function (s, i, k) { return s + parseInt(h.slice(i, i + 2), 16) * [0.299, 0.587, 0.114][k]; }, 0); }

  /** Lo que hace falta para dibujarla: el color (y el de la tinta), el lado, el recorte, el borde y las cifras con su sitio. */
  function partes(o) {
    var hex = K.color(o.hex) || SIN, ti = K.tinta(hex, o.tinta), l = luz(hex), e = o.dorsal !== undefined, corte = o.corte || 'media';
    if (l < 25) hex = '#1b1b21'; // el negro puro se come los pliegues
    var t = e && /^\d{1,3}$/.test(String(o.dorsal == null ? '' : o.dorsal).trim()) ? String(o.dorsal).trim() : '', s = (t.length > 2 ? 150 : 200) / 354;
    var x = 280 - (t.split('').reduce(function (n, c) { return n + K.CIFRAS[+c][0] * s; }, 0) + 8 * Math.max(0, t.length - 1)) / 2;
    return { hex: hex, ti: ti, e: e, caja: CORTES[corte === 'media' && e ? 'mediae' : corte], s: s,
      borde: l > 170 ? ['#b9bfd6', 1] : l < 60 ? ['#8b90b8', .45] : null,
      cifras: t.split('').map(function (c) { var u = { c: +c, x: x }; x += K.CIFRAS[+c][0] * s + 8; return u; }) };
  }
  function camiseta(o) {
    K.piezas();
    var p = partes(o), hex = p.hex, ti = p.ti, e = p.e, cuello = '<path d="' + CUELLO + '" fill="';
    var h = '<svg class="cam" viewBox="' + p.caja + '" aria-hidden="true">' + cuello + hex + '"/>' + (e ? '' : cuello + '#000" opacity=".45"/>') +
      '<path d="' + CUERPO + '" fill="' + hex + '"' + (p.borde ? ' stroke="' + p.borde[0] + '"' + (p.borde[1] < 1 ? ' stroke-opacity="' + p.borde[1] + '"' : '') + ' stroke-width="2.5"' : '') + '/>';
    if (e) {
      h += '<use href="#kc-K" fill="' + ti + '" transform="translate(270 74) scale(.027)"/>' + p.cifras.map(function (c) {
        return '<use href="#kc-' + c.c + '" fill="' + ti + '" transform="translate(' + c.x.toFixed(1) + ' 160) scale(' + p.s.toFixed(4) + ')"/>';
      }).join('') + (o.capitana ? brazalete(p.borde) : '');
    } else {
      h += '<use href="#kc-K" fill="' + ti + '" transform="translate(255 150) scale(.066)"/><g fill="' + ti + '" text-anchor="middle">' +
        '<text x="280" y="280" class="cam-l1" font-size="27" textLength="180" lengthAdjust="spacingAndGlyphs">COOL GIRLS</text>' +
        '<text x="280" y="307" class="cam-l2" font-size="27" textLength="186" lengthAdjust="spacingAndGlyphs">PLAY FOOTBALL</text></g>';
    }
    return h + '<image href="' + AQUI + 'tela-' + (e ? 'e' : 'f') + '.webp' + V + '" width="560" height="560"/></svg>';
  }

  /** T1238 · El brazalete de la capitana, en su brazo izquierdo (por detrás, a la izquierda): el de Equipos (../camiseta.js,
   *  T1215) en la camiseta de tela. Sigue la curva del puño y va entero entre el puño y la axila; la tela se pinta encima. */
  var CINTA = 'M152 279L120 274.5C88 268.5 48 250.5 24 228.5L-4 201';
  var MANGA = 'M94 84C60 124 30 196 8 262C32 284 72 302 104 308C112 286 120 268 128 250L150 84Z';
  var nb = 0;
  function brazalete(borde) {
    var id = 'kt-manga' + (++nb), b = K.BRAZALETE, cinta = function (c, g) { return '<path d="' + CINTA + '" fill="none" stroke="' + c + '" stroke-width="' + g + '"/>'; };
    return '<clipPath id="' + id + '"><path d="' + MANGA + '"/></clipPath><g class="cam-brazalete" clip-path="url(#' + id + ')">' + cinta(b[1], 46) + cinta(b[0], 34) + '<path d="M7.2 -6A8.6 8.6 0 1 0 7.2 6" fill="none" stroke="' + b[1] + '" stroke-width="6" transform="translate(69 257.5) rotate(25.2)"/></g>' +
      (borde ? '<path d="M94 84C60 124 30 196 8 262C32 284 72 302 104 308C112 286 120 268 128 250" fill="none" stroke="' + borde[0] + '" stroke-opacity="' + borde[1] + '" stroke-width="2.5"/>' : '');
  }

  /** La de una lista: lisa y con la K, que a ese tamaño la tela no se ve. */
  function mini(o) {
    K.piezas();
    var hex = K.color(o.hex);
    return '<svg class="mini' + (hex ? '' : ' mini-sin') + '" viewBox="0 30 560 502" aria-hidden="true"><path d="' + CUERPO + '" fill="' + (hex || SIN) + '"/>' + (hex ? '<use href="#kc-K" fill="' + K.tinta(hex, o.tinta) + '" transform="translate(212 170) scale(.18)"/>' : '') + '</svg>';
  }

  /* ---------- en un canvas ---------- */

  var telas = {}, pide = null;
  function lista() {
    return pide || (pide = Promise.all(['f', 'e'].map(function (l) {
      return new Promise(function (ok, mal) { var i = new Image(); i.onload = function () { telas[l] = i; ok(); }; i.onerror = mal; i.src = AQUI + 'tela-' + l + '.webp' + V; });
    })).catch(function (e) { pide = null; throw e; }));
  }
  /** El color sin apenas color, para un partido que no se juega. */
  function apagar(hex) { var g = luz(hex) * .92; return '#' + [1, 3, 5].map(function (i) { return Math.round(g + (parseInt(hex.slice(i, i + 2), 16) - g) * .35).toString(16).padStart(2, '0'); }).join(''); }
  /** El logotipo pequeño (la K y su punto), en x, y. */
  function logoK(c, x, y, s, relleno) {
    c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = relleno;
    c.fill(new Path2D(/ d="([^"]+)"/.exec(K.LOGO)[1]));
    c.beginPath(); c.arc(571.79, 664, 178, 0, Math.PI * 2); c.fill(); c.restore();
  }
  function pintar(c, o, x, y, ancho) {
    var p = partes(o), v = p.caja.split(' ').map(Number), s = ancho / v[2], hex = o.apagada ? apagar(p.hex) : p.hex, cu = new Path2D(CUELLO), cuerpo = new Path2D(CUERPO);
    c.save(); c.translate(x, y); c.scale(s, s); c.translate(-v[0], -v[1]);
    c.beginPath(); c.rect(v[0], v[1], v[2], v[3]); c.clip();
    c.fillStyle = hex; c.fill(cu);
    if (!p.e) { c.fillStyle = 'rgba(0,0,0,.45)'; c.fill(cu); c.fillStyle = hex; }
    c.fill(cuerpo);
    if (p.borde) { c.save(); c.globalAlpha = p.borde[1]; c.strokeStyle = p.borde[0]; c.lineWidth = 2.5; c.stroke(cuerpo); c.restore(); }
    if (p.e) {
      logoK(c, 270, 74, .027, p.ti);
      p.cifras.forEach(function (n) { c.save(); c.translate(n.x, 160); c.scale(p.s, p.s); c.fillStyle = p.ti; c.fill(new Path2D(K.CIFRAS[n.c][1]), 'evenodd'); c.restore(); });
    } else {
      logoK(c, 255, 150, .066, p.ti);
      c.fillStyle = p.ti; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.font = '800 27px Montserrat, sans-serif';
      [['COOL GIRLS', 280, 180], ['PLAY FOOTBALL', 307, 186]].forEach(function (t) { c.save(); c.translate(280, t[1]); c.scale(t[2] / c.measureText(t[0]).width, 1); c.fillText(t[0], 0, 0); c.restore(); });
    }
    if (telas[p.e ? 'e' : 'f']) c.drawImage(telas[p.e ? 'e' : 'f'], 0, 0, 560, 560);
    c.restore();
    return v[3] * s;
  }
  function color(hex) { return '<i class="co' + (K.color(hex) ? '' : ' co-sin') + '"' + (K.color(hex) ? ' style="background:' + K.color(hex) + '"' : '') + '></i>'; }

  raiz.KN_TELA = { camiseta: camiseta, mini: mini, color: color, pintar: pintar, lista: lista, logoK: logoK, CUERPO: CUERPO };
})(window);
