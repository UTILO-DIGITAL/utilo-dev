/*
 * Un código QR, sin nada de fuera · T0793 · web/telas/plataforma/reunion/
 *
 * El QR del panel de reunión de Marta (el iPad lo lee con la cámara y abre la reunión con el código puesto). La CSP de la
 * plataforma no deja cargar librerías de otro sitio, así que va aquí lo justo: texto en bytes (UTF-8), corrección M (aguanta
 * un 15 % tapado), versiones 1 a 10 (hasta 213 bytes, de sobra para la dirección de la reunión, también la de DEV), y la
 * máscara con menos penalización, como pide la norma (ISO/IEC 18004).
 *
 *   QR.matriz(texto)        → [[true|false]] (true: negro), o null si no cabe
 *   QR.svg(texto, { margen, nombre }) → '<svg …>' con un <path>, o '' si no cabe (nombre: lo que dice el lector de pantalla; T0807)
 *
 * Se prueba en node (probar-reunion.js) y, en el Mac, leyéndolo con el lector de QR del sistema.
 */
(function () {
  'use strict';

  // Por versión (1–10), corrección M: [bytes de corrección por bloque, [[bloques, bytes de datos], …]].
  var M = [null,
    [10, [[1, 16]]], [16, [[1, 28]]], [26, [[1, 44]]], [18, [[2, 32]]], [24, [[2, 43]]],
    [16, [[4, 27]]], [18, [[4, 31]]], [22, [[2, 38], [2, 39]]], [22, [[3, 36], [2, 37]]], [26, [[4, 43], [1, 44]]]];
  var ALINEA = [null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];

  function mul(x, y) {
    var z = 0;
    for (var i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; }
    return z & 0xFF;
  }
  function divisor(grado) {
    var r = []; for (var i = 0; i < grado - 1; i++) r.push(0); r.push(1);
    var raiz = 1;
    for (i = 0; i < grado; i++) {
      for (var j = 0; j < r.length; j++) { r[j] = mul(r[j], raiz); if (j + 1 < r.length) r[j] ^= r[j + 1]; }
      raiz = mul(raiz, 0x02);
    }
    return r;
  }
  function resto(datos, div) {
    var r = div.map(function () { return 0; });
    datos.forEach(function (b) {
      var f = b ^ r.shift(); r.push(0);
      div.forEach(function (c, i) { r[i] ^= mul(c, f); });
    });
    return r;
  }
  function utf8(s) {
    var u = unescape(encodeURIComponent(String(s))), out = [];
    for (var i = 0; i < u.length; i++) out.push(u.charCodeAt(i));
    return out;
  }

  /** Los bytes ya con su corrección e intercalados, para esa versión (o null si no caben). */
  function codigos(bytes, v) {
    var t = M[v], capacidad = 0;
    t[1].forEach(function (g) { capacidad += g[0] * g[1]; });
    var bits = [];
    function poner(n, largo) { for (var i = largo - 1; i >= 0; i--) bits.push((n >>> i) & 1); }
    poner(4, 4); poner(bytes.length, v < 10 ? 8 : 16);
    bytes.forEach(function (b) { poner(b, 8); });
    if (bits.length > capacidad * 8) return null;
    poner(0, Math.min(4, capacidad * 8 - bits.length));
    while (bits.length % 8) bits.push(0);
    var datos = [];
    for (var i = 0; i < bits.length; i += 8) { var b = 0; for (var j = 0; j < 8; j++) b = (b << 1) | bits[i + j]; datos.push(b); }
    for (var p = 0; datos.length < capacidad; p++) datos.push(p % 2 ? 0x11 : 0xEC);
    var bloques = [], k = 0, div = divisor(t[0]);
    t[1].forEach(function (g) { for (var n = 0; n < g[0]; n++) { var d = datos.slice(k, k + g[1]); k += g[1]; bloques.push({ d: d, c: resto(d, div) }); } });
    var out = [], largo = Math.max.apply(null, bloques.map(function (x) { return x.d.length; }));
    for (i = 0; i < largo; i++) bloques.forEach(function (x) { if (i < x.d.length) out.push(x.d[i]); });
    for (i = 0; i < t[0]; i++) bloques.forEach(function (x) { out.push(x.c[i]); });
    return out;
  }

  var MASCARAS = [
    function (x, y) { return (x + y) % 2 === 0; },
    function (x, y) { return y % 2 === 0; },
    function (x) { return x % 3 === 0; },
    function (x, y) { return (x + y) % 3 === 0; },
    function (x, y) { return (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0; },
    function (x, y) { return x * y % 2 + x * y % 3 === 0; },
    function (x, y) { return (x * y % 2 + x * y % 3) % 2 === 0; },
    function (x, y) { return ((x + y) % 2 + x * y % 3) % 2 === 0; }
  ];

  function construir(v, datos, mascara) {
    var n = v * 4 + 17, m = [], fija = [];
    for (var y = 0; y < n; y++) { m.push([]); fija.push([]); for (var x = 0; x < n; x++) { m[y].push(false); fija[y].push(false); } }
    function f(x, y, negro) { m[y][x] = !!negro; fija[y][x] = true; }
    for (var i = 0; i < n; i++) { f(6, i, i % 2 === 0); f(i, 6, i % 2 === 0); }
    [[3, 3], [n - 4, 3], [3, n - 4]].forEach(function (c) {
      for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++) {
        var xx = c[0] + dx, yy = c[1] + dy, d = Math.max(Math.abs(dx), Math.abs(dy));
        if (xx >= 0 && xx < n && yy >= 0 && yy < n) f(xx, yy, d !== 2 && d !== 4);
      }
    });
    var al = ALINEA[v], u = al.length - 1;
    al.forEach(function (a, i) {
      al.forEach(function (b, j) {
        if ((i === 0 && j === 0) || (i === 0 && j === u) || (i === u && j === 0)) return;
        for (var dy = -2; dy <= 2; dy++) for (var dx = -2; dx <= 2; dx++) f(a + dx, b + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
      });
    });
    // Formato: corrección M (00) y la máscara.
    var d = mascara, r = d;
    for (i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
    var fb = ((d << 10) | r) ^ 0x5412, bit = function (k) { return ((fb >>> k) & 1) === 1; };
    for (i = 0; i <= 5; i++) f(8, i, bit(i));
    f(8, 7, bit(6)); f(8, 8, bit(7)); f(7, 8, bit(8));
    for (i = 9; i < 15; i++) f(14 - i, 8, bit(i));
    for (i = 0; i < 8; i++) f(n - 1 - i, 8, bit(i));
    for (i = 8; i < 15; i++) f(8, n - 15 + i, bit(i));
    f(8, n - 8, true);
    if (v >= 7) {
      var rv = v;
      for (i = 0; i < 12; i++) rv = (rv << 1) ^ ((rv >>> 11) * 0x1F25);
      var vb = (v << 12) | rv;
      for (i = 0; i < 18; i++) { var b = ((vb >>> i) & 1) === 1, a = n - 11 + i % 3, c = Math.floor(i / 3); f(a, c, b); f(c, a, b); }
    }
    // Los datos, en zigzag desde abajo a la derecha.
    var k = 0, total = datos.length * 8;
    for (var der = n - 1; der >= 1; der -= 2) {
      if (der === 6) der = 5;
      for (var vert = 0; vert < n; vert++) {
        for (var j = 0; j < 2; j++) {
          var xx = der - j, arriba = ((der + 1) & 2) === 0, yy = arriba ? n - 1 - vert : vert;
          if (fija[yy][xx]) continue;
          var negro = k < total ? ((datos[k >>> 3] >>> (7 - (k & 7))) & 1) === 1 : false;
          k++;
          m[yy][xx] = negro !== MASCARAS[mascara](xx, yy);
        }
      }
    }
    return m;
  }

  /** La penalización de la norma (rachas, cuadros 2×2, falsos buscadores y equilibrio de negro). */
  function penalizacion(m) {
    var n = m.length, p = 0, negros = 0, x, y;
    function rachas(linea) {
      var q = 0, largo = 1;
      for (var i = 1; i <= linea.length; i++) {
        if (i < linea.length && linea[i] === linea[i - 1]) largo++;
        else { if (largo >= 5) q += 3 + largo - 5; largo = 1; }
      }
      var s = linea.map(function (b) { return b ? '1' : '0'; }).join('');
      var re = /(?=(10111010000|00001011101))/g;
      while (re.exec(s)) { q += 40; re.lastIndex++; }
      return q;
    }
    for (y = 0; y < n; y++) { p += rachas(m[y]); p += rachas(m.map(function (fila) { return fila[y]; })); }
    for (y = 0; y < n - 1; y++) for (x = 0; x < n - 1; x++) {
      var c = m[y][x];
      if (c === m[y][x + 1] && c === m[y + 1][x] && c === m[y + 1][x + 1]) p += 3;
    }
    for (y = 0; y < n; y++) for (x = 0; x < n; x++) if (m[y][x]) negros++;
    p += Math.floor(Math.abs(negros * 20 - n * n * 10) / (n * n)) * 10;
    return p;
  }

  function matriz(texto) {
    var bytes = utf8(texto);
    for (var v = 1; v <= 10; v++) {
      var datos = codigos(bytes, v);
      if (!datos) continue;
      var mejor = null, pm = Infinity;
      for (var k = 0; k < 8; k++) { var m = construir(v, datos, k), p = penalizacion(m); if (p < pm) { pm = p; mejor = m; } }
      return mejor;
    }
    return null;
  }

  function svg(texto, o) {
    var m = matriz(texto); if (!m) return '';
    var margen = (o && o.margen != null) ? o.margen : 4, n = m.length, t = n + margen * 2, d = '';
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) if (m[y][x]) d += 'M' + (x + margen) + ' ' + (y + margen) + 'h1v1h-1z';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + t + ' ' + t + '" shape-rendering="crispEdges" role="img" aria-label="' + String((o && o.nombre) || 'Código QR de la reunión').replace(/[&<>"]/g, '') + '">' +
      '<rect width="' + t + '" height="' + t + '" fill="#fff"/><path d="' + d + '" fill="#1C1B18"/></svg>';
  }

  var QR = { matriz: matriz, svg: svg };
  if (typeof module !== 'undefined' && module.exports) module.exports = QR;
  if (typeof window !== 'undefined') window.QR = QR;
})();
