/*
 * La camiseta en la web pública · T1137, T1252 · web/konamigas/competiciones/tela.js de utilo-apps
 *
 * El dibujo es el de ../camiseta.js, el mismo que en la plataforma: aquí solo está cómo lo pide la web y cómo se pinta en un canvas.
 * Un equipo sale por delante y una jugadora, por detrás con su dorsal (Javi). diseno: el de su competición (M.diseno, de datos.js).
 *
 *   KN_TELA.camiseta({ hex, tinta, diseno, dorsal, capitana })   el SVG, como texto. dorsal: undefined, por delante; si no, por detrás ('' sin
 *                                                     número). capitana: por detrás, con su brazalete (T1238).
 *   KN_TELA.mini({ hex, tinta, diseno })              la de una lista de partidos: pequeña y lisa (T1179).
 *   KN_TELA.color(hex)                                el color de un equipo en una lista: una barrita, sin camiseta.
 *   KN_TELA.pintar(ctx, o, x, y, ancho)               lo mismo en un canvas, para las historias (T1138). o: lo de camiseta y mini.
 *                                                     Devuelve lo que ocupa de alto. Antes, KN_TELA.lista(diseños).
 *   KN_TELA.lista(diseños)                            promesa: las dos telas y los logos de esos diseños, cargados.
 */
(function (raiz) {
  'use strict';
  var K = raiz.KN_CAMISETA;
  var SIN = '#D3D6EC'; // un equipo sin color todavía

  function opciones(o) {
    return { hex: K.color(o.hex) || SIN, tinta: o.tinta, diseno: o.diseno, lado: o.dorsal === undefined ? 'f' : 'e', dorsal: String(o.dorsal == null ? '' : o.dorsal).trim() || null, capitana: o.capitana && o.dorsal !== undefined, mini: o.mini };
  }
  function camiseta(o) { return K.svg(opciones(o), 'cam'); }
  function mini(o) { return K.svg(opciones({ hex: o.hex, tinta: o.tinta, diseno: o.diseno, dorsal: o.dorsal, mini: true }), 'mini'); }
  function color(hex) { return '<i class="co' + (K.color(hex) ? '' : ' co-sin') + '"' + (K.color(hex) ? ' style="background:' + K.color(hex) + '"' : '') + '></i>'; }

  /* ---------- en un canvas ---------- */

  var telas = {}, pide = null, fotos = {};
  function imagen(src) { return new Promise(function (ok, mal) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = mal; i.src = src; }); }
  /** Un logo del almacén, leído entero: puesto tal cual, el canvas ya no dejaría sacar la imagen. Sin él, sale su nombre escrito. */
  function foto(src) {
    if (!fotos[src]) {
      fotos[src] = { va: (/^data:/.test(src) ? imagen(src) : fetch(src, { cache: 'reload' }).then(function (r) { if (!r.ok) throw new Error('logo'); return r.blob(); }).then(function (b) {
        var u = URL.createObjectURL(b);
        return imagen(u).finally(function () { URL.revokeObjectURL(u); });
      })).then(function (i) { fotos[src].i = i; }, function () { delete fotos[src]; }) };
    }
    return fotos[src].va;
  }
  function lista(disenos) {
    pide = pide || Promise.all(['f', 'e'].map(function (l) { return imagen(K.TELAS + l + '.webp' + K.V).then(function (i) { telas[l] = i; }); })).catch(function (e) { pide = null; throw e; });
    var srcs = [];
    (disenos || []).forEach(function (d) { (d.modo === 'adjuntar' ? [d.adj.f, d.adj.e] : []).concat(d.sp.map(function (s) { return s.i; })).forEach(function (s) { if (s && srcs.indexOf(s) < 0) srcs.push(s); }); });
    return Promise.all([pide].concat(srcs.map(foto)));
  }
  function escrito(c, p) {
    c.save(); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.font = p.peso + ' ' + p.n + 'px ' + p.fam;
    c.translate(p.x, p.y); c.scale(p.w / (c.measureText(p.t).width || 1), 1); c.fillText(p.t, 0, 0); c.restore();
  }
  /** Una imagen entera dentro de su sitio y, si va teñida, de un solo color. px: los puntos del canvas por cada unidad. */
  function estampa(c, p, ti, px) {
    var i = fotos[p.src] && fotos[p.src].i;
    if (!i) { if (p.nombre) escrito(c, p.nombre); return; }
    var k = Math.min(p.w / i.naturalWidth, p.h / i.naturalHeight), w = i.naturalWidth * k, h = i.naturalHeight * k, x = p.x + (p.w - w) / 2, y = p.y + (p.h - h) / 2;
    if (!p.tenida) { c.drawImage(i, x, y, w, h); return; }
    var l = document.createElement('canvas'), q = l.getContext('2d');
    l.width = Math.max(1, Math.ceil(w * px)); l.height = Math.max(1, Math.ceil(h * px));
    q.drawImage(i, 0, 0, l.width, l.height); q.globalCompositeOperation = 'source-in'; q.fillStyle = ti; q.fillRect(0, 0, l.width, l.height);
    c.drawImage(l, x, y, w, h);
    l.width = l.height = 0; // el iPhone no suelta la memoria de un canvas hasta que se vacía
  }
  function logoK(c) { c.fill(new Path2D(/ d="([^"]+)"/.exec(K.LOGO)[1])); c.beginPath(); c.arc(571.79, 664, 178, 0, Math.PI * 2); c.fill(); }
  function pintar(c, o, x, y, ancho) {
    var p = K.partes(opciones(o)), v = K.CAJA, s = ancho / v[2], cu = new Path2D(K.CUELLO), cuerpo = new Path2D(K.CUERPO), a = K.AJUSTE;
    c.save(); c.translate(x, y); c.scale(s, s); c.translate(-v[0], -v[1]);
    c.fillStyle = p.hex; c.fill(cu);
    if (p.lado === 'f') { c.fillStyle = 'rgba(0,0,0,.45)'; c.fill(cu); c.fillStyle = p.hex; }
    c.fill(cuerpo);
    if (p.borde) { c.save(); c.globalAlpha = p.borde[1]; c.strokeStyle = p.borde[0]; c.lineWidth = o.mini ? 9 : 2.5; c.stroke(cuerpo); c.restore(); }
    c.save(); c.translate(a[0], a[1]); c.scale(a[2], a[2]);
    p.impreso.forEach(function (q) {
      c.save(); c.fillStyle = p.ti;
      if (q.giro) { c.translate(q.giro[1], q.giro[2]); c.rotate(q.giro[0] * Math.PI / 180); c.translate(-q.giro[1], -q.giro[2]); }
      if (q.q === 'K') { c.translate(q.x, q.y); c.scale(q.s, q.s); logoK(c); }
      else if (q.q === 'cifra') { c.translate(q.x, q.y); c.scale(q.sx, q.sy); c.fill(new Path2D(K.CIFRAS[q.c][1]), 'evenodd'); }
      else if (q.q === 'texto') escrito(c, q);
      else if (q.q === 'foto') estampa(c, q, p.ti, s * a[2]);
      c.restore();
    });
    c.restore();
    if (!o.mini && telas[p.lado]) c.drawImage(telas[p.lado], 0, 0, 560, 560);
    c.restore();
    return v[3] * s;
  }

  raiz.KN_TELA = { camiseta: camiseta, mini: mini, color: color, pintar: pintar, lista: lista };
})(window);
