/*
 * El plano del colegio, con el camino a la pista · T1140 · web/konamigas/competiciones/plano.js de utilo-apps
 *
 * En la ficha de un partido por jugar en el Sagrado Corazón: el balón entra por la puerta, rueda hasta la pista y se encienden sus
 * focos. Maqueta aprobada por Javi (clientes/konamigas/maqueta/instalaciones). Se mueve una vez, al llegar a él, en menos de tres
 * segundos; con «reducir movimiento», sale el final. Lo pinta publica.js; qué partidos lo llevan, M.pista (datos.js).
 *
 * El plano es el de verdad: OpenStreetMap, en metros al este y al norte de 41.4003, 2.1178, girado 35° y visto en alto (hay que
 * citarlo: L.plano.de). Qué pista es cada una, por dónde se entra y el camino, de Javi (28/12/2026).
 *
 * KN_PLANO.crear(el, { pista, textos, nombre(pista), vista, alTocar }) → { pon(pista), otra(), quita(), visto() }
 */
(function (raiz) {
  'use strict';
  var CUAL = { Fuente: 6, Bar: 5, Jaula: 1, Cemento: 2 };
  // s: c, césped; h, cemento. Las 3 y 4 son del colegio: no se juega en ellas.
  var PISTAS = {
    1: { s: 'c', p: [[-77, -70], [-47, -49], [-33, -69], [-63, -91]] },
    2: { s: 'h', p: [[-47, -49], [-16, -27], [-2, -47], [-33, -69]] },
    3: { s: 'h', p: [[-100, -35], [-80, -7], [-62, -19], [-81, -47]] },
    4: { s: 'h', p: [[-72, -4], [-56, 19], [-45, 11], [-61, -12]] },
    5: { s: 'c', p: [[-125, -27], [-101, 8], [-84, -4], [-108, -39]] },
    6: { s: 'c', p: [[-99, 12], [-76, 44], [-58, 31], [-81, -1]] }
  };
  var CASAS = [
    [[-122, -20], [-97, 19], [-108, 25], [-132, -13]],
    [[-87, -58], [-107, -44], [-100, -35], [-81, -48]]
  ];
  // Árboles, parking y pasos, de la foto aérea. Los pasos, ya girados (metros a lo largo y a lo ancho del plano).
  function px(a) { return [12 + (a[0] - 735) * 0.199, -46 - (a[1] - 773) * 0.1885]; }
  function des(g) { return [g[0] * CO - g[1] * SE, g[0] * SE + g[1] * CO]; }
  var CO = Math.cos(35 * Math.PI / 180), SE = Math.sin(35 * Math.PI / 180);
  var ARBOLES = [[474, 520], [436, 566], [392, 606], [345, 655], [318, 700], [292, 745]].map(px);
  var PARKING = [[334, 740], [404, 662], [490, 572], [512, 645], [484, 695], [434, 772], [350, 806]].map(px);
  // Las calles, y el camino desde la entrada de la avinguda de Josep Vicenç Foix, entre las pistas 1 y 3
  var AVENIDA = [[-108, -45], [-114, -36], [-118, -9], null, [-119.5, 0], [-122, 19], [-125, 61], [-128, 92]];
  var CABEZA = [[-128, -4.5], [-114, -4.5], [-101, -5]];
  var COLA = { 1: [], 2: [[-84, -6], [-66, -7], [-59, -11]], 5: [[-112.5, 3], [-117.5, 20], [-115, 32]], 6: [[-86, 2], [-63, 13], [-60, 24], [-64, 41]] };
  var LIM = { x0: -139, x1: -19, y0: -64, y1: 99 }, ACH = 0.6;
  function gira(p) { return [p[0] * CO + p[1] * SE, -p[0] * SE + p[1] * CO]; }
  function medio(ps) { return [ps.reduce(function (s, p) { return s + p[0]; }, 0) / ps.length, ps.reduce(function (s, p) { return s + p[1]; }, 0) / ps.length]; }
  function mez(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
  function tope(x) { return Math.max(0, Math.min(1, x)); }
  function suave(x) { x = tope(x); return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }
  function pts(a) { return a.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function crear(el, o) {
    var pista = o.pista, T = o.textos, W = 0, H = 0, k, cuadro = 0, partes = null, visto = !!o.vista, ojo, talla;
    function P(p, h) { var g = gira(p); return [(g[0] - LIM.x0) * k, (LIM.y1 - g[1]) * k * ACH - (h || 0) * k * 0.8]; }
    /** Donde se para el balón: junto a la portería por la que se llega, sin tapar el nombre. */
    function parada(n) { var p = PISTAS[n].p; return mez(mez(p[0], p[3], 0.5), medio(p), 0.2); }
    function recorrido(n) {
      var c = parada(n), v = (n === 1 || n === 5 ? CABEZA.slice(0, 2) : CABEZA).concat(COLA[n]).map(des).concat([c]).map(function (p) { return P(p); });
      var out = [];
      for (var i = 0; i < v.length - 1; i++) {
        var a = v[Math.max(0, i - 1)], b = v[i], d = v[i + 1], e = v[Math.min(v.length - 1, i + 2)];
        for (var j = 0; j < 24; j++) {
          var t = j / 24, q = [0, 1].map(function (x) { return 0.5 * (2 * b[x] + (d[x] - a[x]) * t + (2 * a[x] - 5 * b[x] + 4 * d[x] - e[x]) * t * t + (3 * b[x] - a[x] - 3 * d[x] + e[x]) * t * t * t); });
          out.push(q);
        }
      }
      out.push(v[v.length - 1]);
      var L = [0];
      for (i = 1; i < out.length; i++) L.push(L[i - 1] + Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]));
      return { en: function (d) { var i = 1; while (i < L.length - 1 && L[i] < d) i++; return mez(out[i - 1], out[i], tope((d - L[i - 1]) / ((L[i] - L[i - 1]) || 1))); }, largo: L[L.length - 1] };
    }
    function lineas(p) {
      var a = p[0], b = p[1], c = p[2], d = p[3], m1 = mez(a, b, 0.5), m2 = mez(d, c, 0.5), ce = medio(p), r = 3.2, i, circ = [];
      for (i = 0; i < 24; i++) circ.push(P([ce[0] + r * Math.cos(i * Math.PI / 12), ce[1] + r * Math.sin(i * Math.PI / 12)]));
      function area(x, y, s) { var q = [mez(x, y, 0.26), mez(x, y, 0.74)], w = mez(x === a ? b : a, y === d ? c : d, 0.5), z = mez(x, y, 0.5), v = [(w[0] - z[0]) * 0.15, (w[1] - z[1]) * 0.15]; return '<polyline points="' + pts([P(q[0]), P([q[0][0] + v[0], q[0][1] + v[1]]), P([q[1][0] + v[0], q[1][1] + v[1]]), P(q[1])]) + '"/>'; }
      return '<g class="li"><polygon points="' + pts(p.map(function (x) { return P(mez(x, ce, 0.06)); })) + '"/><polyline points="' + pts([P(m1), P(m2)]) + '"/><polygon points="' + pts(circ) + '"/>' + area(a, d) + area(b, c) + '</g>';
    }
    function porteria(x, y) { var a = mez(x, y, 0.4), b = mez(x, y, 0.6); return '<polyline class="po" points="' + pts([P(a), P(a, 2.6), P(b, 2.6), P(b)]) + '"/>'; }
    function nombrePista(n, t) {
      var p = PISTAS[n].p, a = P(p[0]), b = P(p[1]), d = P(p[3]), c = P(medio(p)), L = Math.hypot(b[0] - a[0], b[1] - a[1]), l2 = Math.hypot(d[0] - a[0], d[1] - a[1]);
      var u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], v = [(d[0] - a[0]) / l2, (d[1] - a[1]) / l2], alto = Math.min(l2 * 0.5, L * 0.66 / (t.length * 0.62));
      return '<text class="nm" text-anchor="middle" dominant-baseline="central" font-size="' + alto.toFixed(1) + '" transform="matrix(' + [u[0], u[1], v[0], v[1], c[0], c[1]].map(function (x) { return x.toFixed(4); }).join(' ') + ')">' + esc(t) + '</text>';
    }
    function dibujaPista(n) {
      var q = PISTAS[n], p = q.p, nom = Object.keys(CUAL).filter(function (x) { return CUAL[x] === n; })[0], si = nom === pista, f = '', i;
      if (si && q.s === 'c') for (i = 0; i < 8; i += 2) f += '<polygon class="fr" points="' + pts([mez(p[0], p[1], i / 8), mez(p[0], p[1], (i + 1) / 8), mez(p[3], p[2], (i + 1) / 8), mez(p[3], p[2], i / 8)].map(function (x) { return P(x); })) + '"/>';
      var suelo = pts(p.map(function (x) { return P(x); }));
      return '<g class="pi' + (nom ? '' : ' sin') + '" data-n="' + n + '"' + (nom ? ' data-pista="' + nom + '" role="button" tabindex="0" aria-pressed="' + si + '" aria-label="' + esc(o.nombre(nom)) + '"' : '') + '><polygon class="su ' + q.s + '" points="' + suelo + '"/>' +
        (si ? '<g class="luz"><polygon class="on" points="' + suelo + '"/>' + f + '</g>' : '') + lineas(p) + porteria(p[0], p[3]) + (nom ? nombrePista(n, nom) : '') + porteria(p[1], p[2]) + '</g>';
    }
    function focos(n) {
      var p = PISTAS[n].p, c = medio(p);
      return p.map(function (x, i) {
        if (gira(x)[1] < gira(c)[1]) return ''; // solo los dos de detrás: los de delante tapan la pista
        var e = [x[0] + (x[0] - c[0]) * 0.07, x[1] + (x[1] - c[1]) * 0.07], b = P(e), t = P(e, 11), l1 = P(mez(x, p[(i + 1) % 4], 0.62)), l2 = P(mez(x, p[(i + 3) % 4], 0.62));
        return '<polygon class="haz" points="' + pts([t, l1, P(c), l2]) + '"/><path class="ma" d="M' + b + 'L' + t + '"/><rect class="fo" x="' + (t[0] - 1.7 * k).toFixed(1) + '" y="' + (t[1] - 0.9 * k).toFixed(1) + '" width="' + (3.4 * k).toFixed(1) + '" height="' + (1.8 * k).toFixed(1) + '" rx="1"/>';
      }).join('');
    }
    function casa(c, a) {
      a = a || 6;
      var h = c.map(function (p, i) { var q = c[(i + 1) % c.length]; return '<polygon class="mu" points="' + pts([P(p), P(q), P(q, a), P(p, a)]) + '"/>'; }).join('');
      return h + '<polygon class="te" points="' + pts(c.map(function (p) { return P(p, a); })) + '"/>';
    }
    function dibuja() {
      W = el.clientWidth; partes = null; if (!W) return;
      k = W / (LIM.x1 - LIM.x0); H = Math.round((LIM.y1 - LIM.y0) * k * ACH);
      var n = CUAL[pista], con = document.activeElement, foco = con && el.contains(con) ? con.getAttribute('data-pista') : ''; // las de atrás, antes
      var yc = (LIM.y1 + 45.5) * k * ACH;
      var h = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="group" aria-label="' + esc(T.dice.replace('{P}', o.nombre(pista))) + '">' +
        '<path class="ca" d="M' + (P(des([-108, -45]))[0]).toFixed(1) + ' ' + yc.toFixed(1) + 'H' + W + AVENIDA.map(function (g, i) { return g ? (i && AVENIDA[i - 1] ? 'L' : 'M') + P(des(g)).map(function (x) { return x.toFixed(1); }).join(' ') : ''; }).join('') + '"/><text class="et" text-anchor="end" x="' + (W - 8) + '" y="' + (yc + 17).toFixed(1) + '">' + 'Carrer de Ramon Miquel i Planas' + '</text>' +
        '<text class="et" text-anchor="middle" transform="translate(' + (P(des([-123, 42]))[0] - 12).toFixed(1) + ' ' + P(des([-123, 42]))[1].toFixed(1) + ') rotate(-95)">Av. de Josep Vicenç Foix</text>' +
        '<polygon class="pk" points="' + pts(PARKING.map(function (x) { return P(x); })) + '"/>' + (function (p) { return '<rect class="pks" x="' + (p[0] - 10) + '" y="' + (p[1] - 10) + '" width="20" height="20" rx="4"/><text class="pkt" text-anchor="middle" x="' + p[0] + '" y="' + (p[1] + 5) + '">P</text>'; })(P(des([-46, 7]))) +
        casa(CASAS[0]) + [6, 5, 4, 3, 1, 2].map(dibujaPista).join('') + casa(CASAS[1], 3) + (function (p) { return '<text class="et" text-anchor="middle" x="' + p[0].toFixed(1) + '" y="' + (p[1] - 2).toFixed(1) + '">' + esc(T.bar[0]) + '</text><text class="et" text-anchor="middle" x="' + p[0].toFixed(1) + '" y="' + (p[1] + 12).toFixed(1) + '">' + esc(T.bar[1]) + '</text>'; })(P(medio(CASAS[1]), 3)) +
        ARBOLES.map(function (a) { var b = P(a), t = P(a, 5); return '<path class="tr" d="M' + b + 'L' + t + '"/><circle class="ar" cx="' + t[0].toFixed(1) + '" cy="' + t[1].toFixed(1) + '" r="' + (3 * k).toFixed(1) + '"/>'; }).join('');
      partes = { r: recorrido(n) };
      var pasos = Math.max(6, Math.round(partes.r.largo / (3.1 * k)));
      for (var i = 0; i < pasos; i++) { var q = partes.r.en(partes.r.largo * i / pasos); h += '<circle class="hu" cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="' + Math.max(1.2, 0.42 * k).toFixed(1) + '"/>'; }
      h += focos(n) + '<g class="ba"><ellipse class="so" cx="0" cy="0" rx="' + (1.7 * k).toFixed(1) + '" ry="' + (0.8 * k).toFixed(1) + '"/><g class="bo"><circle r="10"/><path d="M0-4.2L4-1.3 2.5 3.4H-2.5L-4-1.3Z"/><path class="co2" d="M0-4.2V-10M4-1.3L9.5-3.1M2.5 3.4L5.9 8.1M-2.5 3.4L-5.9 8.1M-4-1.3L-9.5-3.1"/></g></g>';
      var pu = P(des([-137, -17]));
      h += '<g class="en"><text class="et fu" x="' + pu[0].toFixed(1) + '" y="' + pu[1].toFixed(1) + '">' + esc(T.entrada) + '</text></g></svg>';
      el.innerHTML = h;
      var svg = el.firstChild, u = function (c) { return [].slice.call(svg.querySelectorAll(c)); };
      Object.assign(partes, { hu: u('.hu'), luz: u('.luz')[0], haz: u('.haz'), fo: u('.fo'), ba: u('.ba')[0], bo: u('.bo')[0], pi: u('.pi[data-n="' + n + '"]')[0] });
      if (foco) { var f = u('[data-pista="' + foco + '"]')[0]; if (f) f.focus({ preventScroll: true }); }
    }
    /** t en segundos: rueda (0,25 a 1,95), se encienden los focos (1,95 a 2,35) y bota. */
    function pinta(t) {
      if (!partes) return;
      var ir = suave((t - 0.25) / 1.7), d = partes.r.largo * ir, p = partes.r.en(d), l = tope((t - 1.95) / 0.4), nh = partes.hu.length, bote = t > 1.95 && t < 2.6 ? Math.abs(Math.sin((t - 1.95) / 0.65 * Math.PI * 2)) * (1 - (t - 1.95) / 0.65) * 5 * k : 0, esc1 = 1.55 * k / 10;
      partes.hu.forEach(function (c, i) { c.style.opacity = i / nh < ir - 0.01 ? 1 : 0; });
      partes.ba.setAttribute('transform', 'translate(' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ')');
      partes.bo.setAttribute('transform', 'translate(0 ' + (-1.5 * k - bote).toFixed(1) + ') scale(' + esc1.toFixed(3) + ') rotate(' + ((d / (1.55 * k)) * 57.3).toFixed(0) + ')');
      partes.luz.style.opacity = l; partes.pi.classList.toggle('enc', l > 0.4);
      partes.haz.forEach(function (x) { x.style.opacity = l; });
      partes.fo.forEach(function (x) { x.style.fill = l > 0.2 ? '#FFFFFF' : ''; });
    }
    function quieta() { return !!(raiz.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); }
    function otra() {
      cancelAnimationFrame(cuadro);
      visto = true;
      if (quieta()) return pinta(9);
      var ini = 0; pinta(0);
      cuadro = requestAnimationFrame(function paso(ah) { ini = ini || ah; var t = (ah - ini) / 1000; pinta(t); if (t < 2.8) cuadro = requestAnimationFrame(paso); else pinta(9); });
    }
    function pon(p) { pista = p; cancelAnimationFrame(cuadro); dibuja(); otra(); }
    function toca(e) { var g = e.target.closest('[data-pista]'); if (g && (e.type === 'click' || e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); o.alTocar(g.getAttribute('data-pista')); } }
    dibuja(); pinta(visto || quieta() ? 9 : 0);
    var ancho = W;
    if (raiz.ResizeObserver) { talla = new ResizeObserver(function () { if (el.clientWidth && el.clientWidth !== ancho) { ancho = el.clientWidth; cancelAnimationFrame(cuadro); dibuja(); pinta(visto || quieta() ? 9 : 0); } }); talla.observe(el); }
    // Arranca cuando se ve más de la mitad; sin saber cuándo se ve, el final directamente.
    if (!visto && raiz.IntersectionObserver) { ojo = new IntersectionObserver(function (es) { if (es.some(function (x) { return x.isIntersecting; })) { ojo.disconnect(); otra(); } }, { threshold: 0.6 }); ojo.observe(el); }
    else pinta(9);
    el.addEventListener('click', toca);
    el.addEventListener('keydown', toca);
    return { pon: pon, otra: otra, visto: function () { return visto; }, quita: function () { cancelAnimationFrame(cuadro); if (ojo) ojo.disconnect(); if (talla) talla.disconnect(); } };
  }
  var API = { crear: crear, CUAL: CUAL, PISTAS: PISTAS };
  if (typeof module !== 'undefined' && module.exports) { module.exports = API; return; }
  raiz.KN_PLANO = API;
})(typeof window !== 'undefined' ? window : null);
