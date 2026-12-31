/*
 * Las historias de Instagram de Konamigas · T1138 · web/konamigas/competiciones/historia.js de utilo-apps
 *
 * La imagen vertical (1080 × 1920) que una jugadora comparte: el partido, el resultado, la clasificación, las goleadoras, la
 * evolución y su temporada. Maqueta aprobada por Javi el 28/12/2026. Se dibuja en su móvil: ni se sube ni se guarda nada.
 *
 *   KN_HISTORIA.crear(M, que, { id, eq, mia })   lo que dice la historia, sin dibujar nada (se prueba en node), o null si aún no
 *                                                hay con qué. M: el modelo de datos.js. que: 'partido' (id: el partido; eq: su
 *                                                equipo, si se sabe), 'clasificacion', 'goleadoras', 'evolucion' (eq) o
 *                                                'temporada' (mia: lo que deja el portal; solo la comparte ella).
 *   KN_HISTORIA.evolucion(M, eq)                 [{ j, pos }]: su puesto tras cada jornada, o [] si no cuadra con la clasificación.
 *   KN_HISTORIA.invita(M, { id, eq, url })       lo que llega por WhatsApp (T1191): { texto, img (para dibujar, o null) }.
 *   KN_HISTORIA.dibujar(historia)                promesa del canvas.
 *
 * - Con su equipo, habla ella («El lunes jugamos», «¡Ganamos!») y su camiseta va delante; sin él, los dos equipos iguales.
 * - Lo de un partido que no se juega va en gris y sin campo, para que nadie vaya; con fecha nueva, con el suyo.
 * - Instagram tapa el 13 % de arriba y el 17,5 % de abajo: todo va entre la línea 26 y la 158 (una línea, U, son 10 px).
 * - Los nombres de las jugadoras son los públicos (nombre e inicial, salvo quien quiere el apellido).
 */
(function (raiz) {
  'use strict';
  function num(v) { return v == null || String(v).trim() === '' ? NaN : Number(v); }
  function alta(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function baja(s) { return s.charAt(0).toLowerCase() + s.slice(1); }

  /* ======================= qué dice ======================= */

  /** Un partido anulado porque un equipo no se presentó cuenta con el marcador de la configuración, que no es público. */
  function noPresentado(p) { return p.ESTADO === 'Anulado' && !!p.ANULADO_POR && !isFinite(num(p.GOLES_LOCAL)); }
  /**
   * El puesto tras cada jornada, con el desempate de la base (T0913). La última tiene que salir como la clasificación; si no, no se
   * dice nada. Si hay partidos por no presentarse, su marcador (0-3, 0-5…) es el que cuadra los puntos y la diferencia de todas.
   */
  function evolucion(M, eq) {
    var e = M.equipo(eq), l = e && M.liga(e.ID_LIGA), hoy = l && !l.copa ? M.tabla(e.ID_LIGA).filter(function (x) { return !x.baja; }) : [];
    if (!hoy.length || !M.puesto(eq)) return [];
    var todos = M.partidos.filter(function (p) { return String(p.ID_LIGA) === String(e.ID_LIGA) && !p.FASE && !p.CRUCE && (M.conMarcador(p) || noPresentado(p)) && isFinite(num(p.JORNADA)); }), faltas = todos.some(noPresentado);
    var js = todos.map(function (p) { return num(p.JORNADA); }).filter(function (j, i, t) { return t.indexOf(j) === i; }).sort(function (a, b) { return a - b; });
    function tabla(hasta, n) {
      var t = {}, ps = todos.filter(function (p) { return num(p.JORNADA) <= hasta && (n || !noPresentado(p)); }).map(function (p) {
        if (!noPresentado(p)) return p;
        var l = String(p.ANULADO_POR) === String(p.ID_INSCRIPCION_LOCAL);
        return { ID_INSCRIPCION_LOCAL: p.ID_INSCRIPCION_LOCAL, ID_INSCRIPCION_VISITANTE: p.ID_INSCRIPCION_VISITANTE, GOLES_LOCAL: l ? 0 : n, GOLES_VISITANTE: l ? n : 0 };
      });
      hoy.forEach(function (x) { t[x.id] = { id: x.id, ahora: x.pos, pts: 0, dg: 0, gf: 0, mp: 0, md: 0 }; });
      var apunta = function (id, a, b, pt, dg, gf) { var x = t[id]; if (!x) return; x[pt] += a > b ? 3 : a === b ? 1 : 0; x[dg] += a - b; if (gf) x[gf] += a; };
      ps.forEach(function (p) { var a = num(p.GOLES_LOCAL), b = num(p.GOLES_VISITANTE); apunta(p.ID_INSCRIPCION_LOCAL, a, b, 'pts', 'dg', 'gf'); apunta(p.ID_INSCRIPCION_VISITANTE, b, a, 'pts', 'dg', 'gf'); });
      ps.forEach(function (p) {
        var x = t[p.ID_INSCRIPCION_LOCAL], y = t[p.ID_INSCRIPCION_VISITANTE], a = num(p.GOLES_LOCAL), b = num(p.GOLES_VISITANTE);
        if (!x || !y || x.pts !== y.pts) return;
        apunta(x.id, a, b, 'mp', 'md'); apunta(y.id, b, a, 'mp', 'md');
      });
      return Object.keys(t).map(function (k) { return t[k]; }).sort(function (a, b) { return b.pts - a.pts || b.mp - a.mp || b.md - a.md || b.dg - a.dg || b.gf - a.gf || a.ahora - b.ahora; });
    }
    if (!js.length) return [];
    var n = (faltas ? [3, 5, 1, 2, 4, 6, 7, 8, 9, 10, 0] : [0]).filter(function (g) {
      return tabla(js[js.length - 1], g).every(function (x, i) { return x.id === hoy[i].id && x.pts === hoy[i].pts && (!faltas || x.dg === hoy[i].dg); });
    })[0];
    if (n === undefined) return [];
    return js.map(function (j) { return { j: j, pos: tabla(j, n).map(function (x) { return x.id; }).indexOf(String(eq)) + 1 }; });
  }

  function camiseta(M, id, dorsal) { var o = { hex: M.hex(id), tinta: M.tinta(id) }; if (dorsal !== undefined) o.dorsal = String(dorsal || ''); return o; }
  function lado(M, p, l) { var x = M.lado(p, l); return { id: x.id || '', n: x.id ? M.nombre(x.id) : x.txt, cam: x.id ? camiseta(M, x.id) : {} }; }
  function dondeEs(M, p) {
    var c = M.campo(p), i = M.instalacion(p) || {}, H = M.L.his;
    if (!c && !i.nombre) return null;
    // Primero el sitio; la pista, debajo y como un dato más (T1179). «Fuente» es «Campo Fuente»; «Campo 2» o «Pista 1», tal cual.
    var cual = !c || /^(campo?|pista|pitch|camp)\b/i.test(c) ? c : M.di(H.campo, { X: c });
    return { sitio: i.nombre || cual, lineas: [i.nombre ? cual : '', i.direccion].filter(Boolean) };
  }
  function quien(M, ij) { var j = M.jugadora(ij); return { n: M.nombreJugadora(ij) || (j && j.DORSAL ? M.di(M.L.dorsal, { N: j.DORSAL }) : M.L.his.jugadora), dorsal: j && j.DORSAL || '' }; }

  function partido(M, id, eq) {
    var p = M.partido(id), l = p && M.liga(p.ID_LIGA), H = M.L.his;
    if (!p || !l || !p.FECHA || p.ESTADO === 'Libre' || (!p.ID_INSCRIPCION_LOCAL && !p.ID_INSCRIPCION_VISITANTE && !p.FASE)) return null;
    var a = lado(M, p, 'l'), b = lado(M, p, 'v'), mio = eq && a.id === String(eq) ? 'l' : eq && b.id === String(eq) ? 'v' : '';
    if (mio === 'v') { var x = a; a = b; b = x; }
    var jor = M.jornada(p), dia = M.L.dias[new Date(+p.FECHA.slice(0, 4), +p.FECHA.slice(5, 7) - 1, +p.FECHA.slice(8, 10)).getDay()];
    var h = { que: 'partido', eq: mio ? String(eq) : '', sub: l.nombre + (jor ? ', ' + baja(jor) : ''), a: a, b: b, contra: H.contra, cuando: M.largo(p.FECHA), hora: p.HORA ? M.hora(p) : '' };
    if (p.ESTADO === 'Jugado' && M.conMarcador(p)) {
      var g = M.gana(p).lado, loc = mio !== 'v';
      h.que = 'resultado';
      h.ga = num(loc ? p.GOLES_LOCAL : p.GOLES_VISITANTE); h.gb = num(loc ? p.GOLES_VISITANTE : p.GOLES_LOCAL);
      h.titulo = mio && g === mio ? H.ganamos : !g ? H.empate : H.final;
      if (M.penaltis(p)) h.nota = M.penaltis(p);
      if (mio) {
        h.goles = M.goles(p, eq).filter(function (y) { return y.jugadora; }).map(function (y) { var q = quien(M, y.jugadora); return { n: q.n, cam: camiseta(M, eq, q.dorsal), goles: y.goles }; });
        if (h.goles.length > 5) h.yMas = M.di(H.yMas, { N: h.goles.length - 5 });
        // «Subimos» es de la jornada de ahora: en la de hace un mes ya no es verdad.
        var ev = evolucion(M, eq), u = ev[ev.length - 1], an = ev[ev.length - 2];
        if (!p.FASE && !p.CRUCE && an && u.j === num(p.JORNADA) && u.pos < an.pos) h.sube = M.di(H.subimosAl, { N: M.ord(u.pos) });
      }
      return h;
    }
    var nuevo = /^(Aplazado|Suspendido)$/.test(p.ESTADO) ? M.partidos.filter(function (y) { return String(y.ID_PARTIDO_ORIGEN) === String(p.ID) && y.ESTADO !== 'Anulado' && y.FECHA; }).pop() : null;
    if (nuevo) {
      if (nuevo.ESTADO !== 'Programado' || String(nuevo.FECHA) < M.hoy) return null; // ya se jugó: se comparte ese
      return Object.assign(h, { que: 'aviso', titulo: H.cambia, antes: h.cuando + (h.hora ? ', ' + h.hora : ''), cuando: M.largo(nuevo.FECHA), hora: nuevo.HORA ? M.hora(nuevo) : '', donde: dondeEs(M, nuevo) });
    }
    if (/^(Aplazado|Suspendido)$/.test(p.ESTADO)) return Object.assign(h, { que: 'aviso', titulo: p.ESTADO === 'Aplazado' ? M.L.aplazado : M.L.suspendido, antes: h.cuando + (h.hora ? ', ' + h.hora : ''), dice: H.sinFecha });
    if (String(p.FECHA) < M.hoy) return null; // ya pasó y no hay resultado
    if (p.ESTADO === 'Anulado') return Object.assign(h, { que: 'aviso', titulo: H.noSeJuega, antes: h.cuando + (h.hora ? ', ' + h.hora : ''), dice: H.anulado });
    if (!M.porJugar(p)) return null;
    var esHoy = String(p.FECHA) === M.hoy, lejos = (Date.parse(p.FECHA) - Date.parse(M.hoy)) / 864e5 > 6; // «el lunes» es el que viene
    return Object.assign(h, { titulo: alta(M.di(mio ? (esHoy ? H.hoyJugamos : lejos ? H.jugamosEl : H.jugamos) : (esHoy ? H.partidoHoy : lejos ? H.partidoEl : H.partidoDel), { DIA: dia, N: +p.FECHA.slice(8, 10) })), donde: dondeEs(M, p) });
  }

  function clasificacion(M, eq) {
    var pos = M.puesto(eq), e = M.equipo(eq), l = e && M.liga(e.ID_LIGA), H = M.L.his;
    if (!pos || !l) return null;
    var t = M.tabla(e.ID_LIGA).filter(function (x) { return !x.baja; }), ev = evolucion(M, eq), an = ev.length > 1 ? ev[ev.length - 2].pos : 0, sube = an > pos, i = t.map(function (x) { return x.id; }).indexOf(String(eq));
    var n = ev.length || Math.max.apply(null, t.map(function (x) { return x.pj; })), de = Math.max(0, Math.min(i - 6, t.length - 12));
    return { que: 'clasificacion', eq: String(eq), titulo: sube ? H.subimos : H.vamos[pos - 1] || M.di(H.vamosN, { N: M.ord(pos, true) }), sub: l.nombre + (l.kopa ? ', ' + M.grupo(e.ID_LIGA) : '') + ', ' + M.di(H.jornadas, { N: n }),
      puesto: M.ord(pos), antes: sube ? M.di(H.antes, { N: M.ord(an) }) : '', cam: camiseta(M, eq), th: [M.L.th.pj, M.L.th.dif, M.L.th.pts],
      filas: t.slice(de, de + 12).map(function (x) { return { pos: x.pos, n: M.nombre(x.id), pj: x.pj, dg: (x.dg > 0 ? '+' : x.dg < 0 ? '−' : '') + Math.abs(x.dg), pts: x.pts, mio: x.id === String(eq) }; }) };
  }

  function goleadoras(M, eq) {
    var g = M.golesDe(eq), H = M.L.his, js = Object.keys(g).filter(function (k) { return g[k] > 0; }).map(function (k) { var q = quien(M, k); return { n: q.n, cam: camiseta(M, eq, q.dorsal), goles: g[k], dice: M.di(M.L.gol, { N: g[k] }) }; })
      .sort(function (a, b) { return b.goles - a.goles || a.n.localeCompare(b.n, 'es'); });
    if (!js.length) return null;
    var de = js.slice(3), caben = de.length > 8 ? 7 : 8;
    return { que: 'goleadoras', eq: String(eq), titulo: js.length > 1 ? H.nuestrasG : H.nuestraG, sub: M.di(H.estaTemp, { X: M.nombre(eq) }), podio: js.slice(0, 3), tambien: H.tambien, mas: de.slice(0, caben), resto: de.length > caben ? M.di(H.yMas, { N: de.length - caben }) : '' };
  }

  function laEvolucion(M, eq) {
    var ev = evolucion(M, eq), H = M.L.his, f = M.fila(eq);
    if (ev.length < 3) return null;
    var a = ev[0].pos, b = ev[ev.length - 1].pos, dicho = function (n) { return H.ordenes[n - 1] || M.ord(n); };
    return { que: 'evolucion', eq: String(eq), titulo: b < a ? M.di(H.delAl, { A: dicho(a), B: dicho(b) }) : a === 1 && ev.every(function (x) { return x.pos === 1; }) ? H.siempre : H.asiVamos, sub: M.di(H.jorAJor, { X: M.nombre(eq) }),
      puntos: ev, n: M.tabla(M.equipo(eq).ID_LIGA).filter(function (x) { return !x.baja; }).length, ini: M.ord(a), fin: M.ord(b), j: H.j, racha: f.racha.slice(-5).split('').filter(Boolean).map(function (r) { return { r: r, t: M.L.letras[r] }; }), ultimos: M.L.ultimos };
  }

  /** mia: { equipo (ID), equipo_nombre, nombre, dorsal, partidos: [{ j, goles }] }, del portal: lo de la base que solo ve ella. */
  function temporada(M, mia) {
    var H = M.L.his, ps = mia && mia.partidos || [], t = ps.reduce(function (n, p) { return n + (num(p.goles) || 0); }, 0);
    if (!t || !mia.nombre) return null;
    return { que: 'temporada', eq: String(mia.equipo), titulo: H.miTemporada, n: mia.nombre, de: M.equipo(mia.equipo) ? M.nombre(mia.equipo) : mia.equipo_nombre || '', cam: camiseta(M, mia.equipo, mia.dorsal), total: t, dice: M.di(H.golesTemp, { N: t }),
      partidos: ps.slice(-16).map(function (p) { return { j: num(p.j) ? H.j + num(p.j) : '', goles: num(p.goles) || 0 }; }) };
  }

  function crear(M, que, o) {
    if (que === 'partido') return partido(M, o.id, o.eq);
    if (que === 'temporada') return temporada(M, o.mia);
    if (!M.equipo(o.eq)) return null;
    return que === 'clasificacion' ? clasificacion(M, o.eq) : que === 'goleadoras' ? goleadoras(M, o.eq) : que === 'evolucion' ? laEvolucion(M, o.eq) : null;
  }

  /** Por WhatsApp: una imagen apaisada con las dos camisetas y un texto que anima. Con su equipo habla ella; sin él, cualquiera. */
  function invita(M, o) {
    var p = M.partido(o.id), W = M.L.wa, h = p && partido(M, o.id, o.eq);
    if (!p) return null;
    if (h && h.nota) h = partido(M, o.id, ''); // por penaltis, el marcador y los penaltis van como en el acta
    var url = M.di(W.info, { URL: o.url }), junta = function (bs) { return bs.map(function (b) { return b.filter(Boolean).join('\n'); }).filter(Boolean).concat(url).join('\n\n'); };
    var dia = function (c, hora) { return hora ? M.di(W.alas, { DIA: c, HORA: hora }) : c; };
    // Pasado y sin resultado: solo quién y cuándo.
    if (!h) return { img: null, texto: junta([[M.di(W.dos, { A: M.nombreLado(p, 'l'), B: M.nombreLado(p, 'v') })], [p.FECHA ? M.largo(p.FECHA) : '']]) };
    var dos = M.di(W.dos, { A: h.a.n, B: h.b.n }), d = h.donde, sitio = d ? [d.sitio].concat(d.lineas[0] && M.campo(p) && d.lineas[0] !== d.sitio && M.instalacion(p) ? baja(d.lineas[0]) : []).join(', ') : '';
    var img = { que: 'invita', titulo: h.titulo, a: h.a, b: h.b, medio: h.hora || '', pie: [h.cuando, d ? d.sitio : ''], gris: h.que === 'aviso' };
    if (h.que === 'resultado') {
      img.medio = h.ga + ' - ' + h.gb; img.pie = [h.sub, h.nota || ''];
      var m = h.ga + ' - ' + h.gb, prox = h.eq && M.proximo([h.eq]);
      return { img: img, texto: junta(h.eq ? [[M.di(h.ga > h.gb ? W.ganado : h.ga < h.gb ? W.perdido : W.empatado, { M: m, X: h.b.n }), prox ? W.proximo : '']] : [[h.a.n + ' ' + m + ' ' + h.b.n, h.nota]]) };
    }
    if (h.que === 'aviso') {
      if (h.dice) { img.medio = ''; img.pie = [h.dice, '']; }
      return { img: img, texto: junta([[h.titulo + ': ' + dos], h.dice ? [h.antes, h.dice] : [dia(h.cuando, h.hora), sitio]]) };
    }
    if (!h.eq) img.titulo = W.vienes;
    return { img: img, texto: junta([h.eq ? [h.titulo + '. ' + W.animar, M.di(W.contra, { X: h.b.n })] : [W.vienesA, dos], [dia(h.cuando, h.hora), sitio]]) };
  }

  /* ======================= cómo se ve ======================= */

  var U = 10, IZ = 8, DE = 100, ANCHO = 92; // en líneas: los márgenes y lo que queda en medio
  var AZ = '#020252', LIMA = '#EAFF59', SUAVE = '#D3D6EC', RAYA = '#3A3A90', BLANCO = '#FFFFFF', GRIS = '#4A4D5A';
  var TIT = 'Montserrat, sans-serif', TEX = 'Poppins, sans-serif', ROT = '"Permanent Marker", cursive';
  var AQUI = raiz && document.currentScript ? document.currentScript.src.replace(/[^/]*$/, '') : '';
  var c = null, TELA = raiz && raiz.KN_TELA;

  function letra(tam, peso, fam) { c.font = (peso || 600) + ' ' + tam * U + 'px ' + (fam || TEX); }
  function mide(t, tam, peso, fam) { letra(tam, peso, fam); return c.measureText(t).width / U; }
  /** Un texto que no pasa de max: primero se encoge (hasta min) y, si ni así, se corta con «…». arriba: donde empieza su línea. */
  function pon(t, x, arriba, tam, o) {
    o = o || {}; t = String(t == null ? '' : t);
    var max = o.max || ANCHO, min = o.min || tam * .7, w = mide(t, tam, o.peso, o.fam);
    if (w > max) { tam = Math.max(min, tam * max / w * .995); var u = t; while (u.length > 1 && mide(t, tam, o.peso, o.fam) > max * 1.005) { u = u.slice(0, -1); t = u.replace(/\s+$/, '') + '…'; } }
    letra(tam, o.peso, o.fam);
    c.fillStyle = o.color || BLANCO; c.textAlign = o.al || 'left'; c.textBaseline = 'alphabetic';
    c.fillText(t, x * U, (arriba + (o.tamBase || tam) * .86) * U);
    return mide(t, tam, o.peso, o.fam);
  }
  /** Un nombre en una o dos líneas; o.abajo: arriba es donde acaba. Devuelve lo que ocupa. */
  function nombre(t, x, arriba, tam, o) {
    o = Object.assign({ peso: 800, fam: TIT }, o);
    var max = o.max || ANCHO, ls = [t], ps = String(t).split(/\s+/);
    if (mide(t, tam, o.peso, o.fam) > max && ps.length > 1) {
      // Partido por donde las dos líneas queden más iguales.
      ls = ps.slice(1).map(function (z, i) { return [ps.slice(0, i + 1).join(' '), ps.slice(i + 1).join(' ')]; })
        .sort(function (a, b) { var m = function (q) { return Math.max(mide(q[0], tam, o.peso, o.fam), mide(q[1], tam, o.peso, o.fam)); }; return m(a) - m(b); })[0];
      var mayor = Math.max(mide(ls[0], tam, o.peso, o.fam), mide(ls[1], tam, o.peso, o.fam));
      if (mayor > max) tam = Math.max(tam * .5, tam * max / mayor * .995); // las dos líneas, con la misma letra
    }
    var alto = ls.length * tam * 1.1, y = o.abajo ? arriba - alto : o.medio ? arriba - alto / 2 : arriba;
    ls.forEach(function (l, i) { pon(l, x, y + i * tam * 1.1, tam, Object.assign({}, o, { max: max, min: ls.length > 1 ? tam : tam * .6 })); });
    return alto;
  }
  function caja(x, y, w, h, color) { c.fillStyle = color; c.fillRect(x * U, y * U, w * U, h * U); }
  function raya(x, y, w) { caja(x, y, w, .2, RAYA); }
  function bola(x, y, r, color) { c.fillStyle = color; c.beginPath(); c.arc(x * U, y * U, r * U, 0, Math.PI * 2); c.fill(); }
  function trazo(d, x, y, s, color) { c.save(); c.translate(x * U, y * U); c.scale(s * U, s * U); c.fillStyle = color; c.fill(new Path2D(d), 'evenodd'); c.restore(); }
  function cam(o, x, y, w, gris) { return TELA.pintar(c, gris ? Object.assign({ apagada: true }, o) : o, x * U, y * U, w * U) / U; }
  var FLECHA = 'M10 2l8 9h-5v7H7v-7H2z', SITIO = 'M12 0C5.4 0 0 5.3 0 11.9 0 20.4 12 30 12 30s12-9.6 12-18.1C24 5.3 18.6 0 12 0Zm0 16.5a4.7 4.7 0 1 1 0-9.4 4.7 4.7 0 0 1 0 9.4Z';

  function cabecera(h, logo, gris) {
    caja(0, 0, 108, 192, gris ? GRIS : AZ);
    c.save(); c.globalAlpha = .08; TELA.logoK(c, -44 * U, -6 * U, 204 * U / 842, BLANCO); c.restore();
    if (logo) c.drawImage(logo, IZ * U, 26 * U, 50 * U, 50 * U * 225.03 / 1940.44); else pon('KONAMIGAS', IZ, 26, 6, { peso: 800, fam: TIT });
    pon('@konamigasbarcelona', DE, 26, 2.7, { al: 'right', peso: 500, color: gris ? '#E3E4EA' : SUAVE });
    pon('app.konamigas.com', DE, 29.6, 2.7, { al: 'right', peso: 500, color: gris ? '#E3E4EA' : SUAVE });
    pon(h.titulo, IZ, 40, 13.5, { peso: 400, fam: ROT, color: gris ? BLANCO : LIMA, min: 6, tamBase: 12.5, max: ANCHO - 2 });
    if (h.sub) pon(h.sub, IZ, 54, 4.2, { peso: 500, color: gris ? '#E3E4EA' : SUAVE });
  }
  function cuandoDonde(h, y, gris) {
    if (h.hora) pon(h.hora, DE, y, 5.4, { al: 'right' });
    pon(h.cuando, IZ, y, 5.4, { max: h.hora ? 74 : ANCHO });
    if (!h.donde) return;
    var n = h.donde.lineas.length, alto = 13.2 + n * 5, col = gris ? '#E3E4EA' : SUAVE;
    if (!n) alto = 14;
    y += 8.5;
    caja(IZ, y, ANCHO, alto, gris ? '#5B5E6B' : '#1E1E78');
    trazo(SITIO, IZ + 4, y + (alto - 11.25) / 2, 9 / 24, BLANCO);
    pon(h.donde.sitio, IZ + 17, y + 3.6, 5.8, { peso: 700, fam: TIT, color: BLANCO, max: 72 });
    h.donde.lineas.forEach(function (l, i) { pon(l, IZ + 17, y + 11.8 + i * 5, 3.9, { peso: 500, color: col, max: 72 }); });
  }
  /** Tu camiseta grande delante y la del rival detrás, con los nombres debajo (acaban en la línea y + 63). */
  function dupla(h, y, gris) {
    cam(h.b.cam, 46, y + 13, 54, gris); cam(h.a.cam, 4, y, 66, gris);
    nombre(h.a.n, IZ, y + 63, 8.4, { max: 54, abajo: true });
    var alto = nombre(h.b.n, DE, y + 63, 4.8, { max: 32, al: 'right', abajo: true });
    pon(h.contra, DE, y + 63 - alto - 5.6, 4.2, { al: 'right', peso: 500, color: gris ? '#E3E4EA' : SUAVE });
  }
  function duo(h, y, gris) {
    [[h.a, IZ], [h.b, 56]].forEach(function (l) { cam(l[0].cam, l[1], y, 44, gris); nombre(l[0].n, l[1] + 22, y + 27.5, 6.4, { max: 44, al: 'center' }); });
  }

  var V = {
    partido: function (h) { if (h.eq) dupla(h, 60); else duo(h, 64); cuandoDonde(h, h.eq ? 127 : 122); },
    aviso: function (h) {
      if (h.eq) dupla(h, 60, true); else duo(h, 66, true);
      var y = h.eq ? 126 : 118, w = pon(h.antes, IZ, h.donde || !h.dice ? y : y + 6, 4.3, { peso: 500, color: '#E3E4EA' });
      caja(IZ, (h.donde || !h.dice ? y : y + 6) + 2.4, w, .45, '#E3E4EA');
      if (h.dice) pon(h.dice, IZ, y + 14, 5.8, { peso: 800, fam: TIT }); else cuandoDonde(h, y + 5.8, true);
    },
    resultado: function (h) {
      var con = h.goles && h.goles.length, k = con ? 1 : 1.08, y = con ? 60 : 64, a = h.eq ? 26 * k : 22, b = h.eq ? 16 * k : 22, m = IZ + 32 * k + 4;
      var g = function (n, arr, t, col) { return pon(n, DE, arr, t, { al: 'right', peso: 800, fam: TIT, color: col, tamBase: t }); };
      var alto = 18 * k, wa = g(h.ga, y + (alto - a * .74) / 2 - a * .12, a, h.eq ? LIMA : BLANCO);
      cam(h.a.cam, IZ, y, 32 * k); nombre(h.a.n, m, y + alto / 2, 5.4, { max: DE - wa - 3 - m, medio: true });
      var y2 = y + alto + 3.5 * k, ab = h.eq ? 11.5 * k : alto; raya(IZ, y2, ANCHO); y2 += 3.5 * k;
      var wb = g(h.gb, y2 + (ab - b * .74) / 2 - b * .12, b, BLANCO);
      cam(h.b.cam, IZ, y2, h.eq ? 19 * k : 32 * k); nombre(h.b.n, m, y2 + ab / 2, 4.8, { max: DE - wb - 3 - m, medio: true, peso: h.eq ? 600 : 800, fam: h.eq ? TEX : TIT });
      var fin = y2 + ab;
      if (h.nota) { pon(h.nota, IZ, fin + 5, 5); fin += 9; }
      if (con) {
        var js = h.goles.slice(0, 5), n = Math.max(3, js.length), w = Math.min(28, (ANCHO - (n - 1) * 4) / n), x0 = IZ, yg = h.nota ? 114 : 109;
        js.forEach(function (j, i) {
          var x = x0 + i * (w + (ANCHO - n * w) / (n - 1)), al = cam(j.cam, x, yg, w), r = 1.5, van = Math.min(j.goles, 5);
          pon(j.n, x + w / 2, yg + al + 1.2, 4.2, { al: 'center', max: w + 3, min: 2.8 });
          if (j.goles > 5) pon('× ' + j.goles, x + w / 2, yg + al + 6.6, 4.4, { al: 'center', color: LIMA });
          else for (var z = 0; z < van; z++) bola(x + w / 2 + (z - (van - 1) / 2) * 4, yg + al + 8.4, r, LIMA);
        });
        if (h.yMas) pon(h.yMas, DE, yg + 30, 4.2, { al: 'right', peso: 500, color: SUAVE });
      }
      if (h.sube) { var ys = con ? 146 : 134; caja(IZ, ys, ANCHO, 11.4, LIMA); trazo(FLECHA, IZ + 4, ys + 3.2, .25, AZ); pon(h.sube, IZ + 12, ys + 3.2, 5, { color: AZ, max: 76 }); }
    },
    clasificacion: function (h) {
      pon(h.puesto, IZ, 60, h.antes ? 19 : 24, { peso: 800, fam: TIT, color: LIMA, max: 50 });
      if (h.antes) { trazo(FLECHA, IZ, 78.4, .25, LIMA); pon(h.antes, IZ + 6.5, 78.6, 4.2); }
      cam(h.cam, 62, 60, 38);
      var n = h.filas.length, a = Math.min(8, 66 / n), t = Math.min(4.2, a * .56), y = 92, cols = [79, 90, DE - 1.5];
      h.th.forEach(function (x, i) { pon(x, cols[i], 87, 3.2, { al: 'right', peso: 500, color: SUAVE }); });
      h.filas.forEach(function (f, i) {
        var yy = y + i * a, col = f.mio ? AZ : BLANCO, tt = f.mio ? t * 1.12 : t, ar = yy + (a - tt) / 2, o = { color: col, peso: f.mio ? 600 : 500 };
        if (f.mio) caja(IZ, yy, ANCHO, a, LIMA); else raya(IZ, yy + a - .1, ANCHO);
        pon(f.pos, IZ + 5.5, ar, tt, Object.assign({ al: 'right' }, o, f.mio ? {} : { color: SUAVE }));
        pon(f.n, IZ + 8, ar, tt, Object.assign({ max: 55, min: tt * .85 }, o));
        [f.pj, f.dg, f.pts].forEach(function (x, k) { pon(x, cols[k], ar, tt, Object.assign({ al: 'right' }, o, k === 2 ? { peso: 600 } : {})); });
      });
    },
    goleadoras: function (h) {
      var sitio = [[IZ + 30.4, 31.2, 35, 20], [IZ, 28.4, 25, 12], [IZ + 63.6, 28.4, 20, 10]], suelo = 124;
      h.podio.forEach(function (j, i) {
        var s = sitio[i], top = suelo - s[2], al = s[1] * 356 / 560, m = s[0] + s[1] / 2;
        cam(j.cam, s[0], top - al - 8.5, s[1]);
        pon(j.n, m, top - 7, 4.6, { al: 'center', peso: 800, fam: TIT, max: s[1] + 1, min: 3 });
        caja(s[0], top, s[1], s[2], i ? BLANCO : LIMA);
        var alto = s[3] * .74 + 5; pon(j.goles, m, top + (s[2] - alto) / 2 - s[3] * .12, s[3], { al: 'center', peso: 800, fam: TIT, color: AZ, max: s[1] - 2 });
        pon(j.dice, m, top + (s[2] + alto) / 2 - 3.8, 3.6, { al: 'center', color: AZ });
      });
      if (!h.mas.length) return;
      pon(h.tambien, IZ, 127.5, 4.2, { peso: 500, color: SUAVE });
      if (h.mas.length < 3) {
        h.mas.forEach(function (j, i) { var y = 134 + i * 11; raya(IZ, y, ANCHO); cam(j.cam, IZ, y + 1.6, 13); pon(j.n, IZ + 16, y + 3.4, 4.8, { max: 60 }); pon(j.goles, DE, y + 3.4, 4.8, { al: 'right' }); });
        return;
      }
      var xs = h.mas.concat(h.resto ? [{ n: h.resto, goles: '' }] : []);
      xs.forEach(function (j, i) { var x = IZ + (i % 2) * 49, y = 134 + Math.floor(i / 2) * 6; raya(x, y, 43); pon(j.n, x, y + 1.3, 4, { max: 35 }); pon(j.goles, x + 43, y + 1.3, 4, { al: 'right' }); });
    },
    evolucion: function (h) {
      var ps = h.puntos, n = Math.max(h.n, 2), x0 = IZ + 5, x1 = DE - 5, y0 = 72, y1 = 124, X = function (i) { return x0 + i * (x1 - x0) / (ps.length - 1); }, Y = function (p) { return y0 + (p - 1) * (y1 - y0) / (n - 1); }, u = ps.length - 1;
      for (var p = 1; p <= n; p++) raya(IZ, Y(p) - .1, ANCHO);
      c.strokeStyle = LIMA; c.lineWidth = 1.2 * U; c.lineJoin = 'round'; c.beginPath();
      ps.forEach(function (q, i) { c[i ? 'lineTo' : 'moveTo'](X(i) * U, Y(q.pos) * U); }); c.stroke();
      ps.forEach(function (q, i) { if (i < u) bola(X(i), Y(q.pos), ps.length > 14 ? 1 : 1.5, LIMA); });
      bola(X(u), Y(ps[u].pos), 4.4, LIMA);
      pon(h.fin, X(u), Y(ps[u].pos) - 2.2, 4.2, { al: 'center', peso: 800, fam: TIT, color: AZ, max: 7.6 });
      pon(h.ini, X(0), Y(ps[0].pos) + (ps[0].pos === 1 || (ps[1].pos < ps[0].pos && ps[0].pos < n) ? 2.6 : -7), 4.2, { al: 'center', peso: 800, fam: TIT });
      var cada = Math.ceil(ps.length / 9);
      ps.forEach(function (q, i) { if ((u - i) % cada === 0) pon(h.j + q.j, X(i), 129, 3.4, { al: 'center', peso: 500, color: SUAVE }); });
      h.racha.forEach(function (r, i) {
        var x = IZ + i * 12;
        if (r.r === 'G') caja(x, 140, 10, 10, LIMA); else if (r.r === 'P') caja(x, 140, 10, 10, BLANCO); else { c.strokeStyle = BLANCO; c.lineWidth = .4 * U; c.strokeRect((x + .2) * U, 140.2 * U, 9.6 * U, 9.6 * U); }
        pon(r.t, x + 5, 142.6, 5, { al: 'center', peso: 800, fam: TIT, color: r.r === 'E' ? BLANCO : AZ });
      });
      if (h.racha.length) pon(h.ultimos, IZ + h.racha.length * 12 + 1, 143, 4, { peso: 500, color: SUAVE, max: ANCHO - h.racha.length * 12 - 1 });
    },
    temporada: function (h) {
      cam(h.cam, IZ, 58, 46); var al = nombre(h.n, 59, 66, 7.4, { max: 41 }); nombre(h.de, 59, 67.5 + al, 4.2, { max: 41, peso: 500, fam: TEX, color: SUAVE });
      var ps = h.partidos, n = ps.length, hueco = n > 10 ? 1.4 : 2, w = Math.min(9.8, (ANCHO - (n - 1) * hueco) / n), base = 122;
      ps.forEach(function (p, i) {
        var x = IZ + i * (w + hueco), max = Math.max.apply(null, ps.map(function (q) { return q.goles; })), d = Math.min(w, 26 / max - 1);
        if (!p.goles) caja(x, base - .6, w, .6, '#5B5FAE');
        for (var g = 0; g < p.goles; g++) bola(x + w / 2, base - d / 2 - g * (d + 1), d / 2, LIMA);
        if (p.j && (n < 11 || (n - 1 - i) % 2 === 0)) pon(p.j, x + w / 2, base + 2, 3.2, { al: 'center', peso: 500, color: SUAVE, max: w + 3 });
      });
      var a = pon(h.total, IZ, 134, 20, { peso: 800, fam: TIT, color: LIMA, max: 40 });
      pon(h.dice, IZ + a + 3, 145.8, 5.4, { max: ANCHO - a - 3 });
    }
  };

  /** Lo de WhatsApp, apaisado (1200 × 960): las dos camisetas enfrentadas y, en medio, la hora o el marcador. */
  function apaisada(h, logo) {
    var gris = h.gris, col = gris ? '#E3E4EA' : SUAVE;
    caja(0, 0, 120, 96, gris ? GRIS : AZ);
    c.save(); c.globalAlpha = .08; TELA.logoK(c, -30 * U, -20 * U, 150 * U / 842, BLANCO); c.restore();
    if (logo) c.drawImage(logo, 6 * U, 6 * U, 46 * U, 46 * U * 225.03 / 1940.44); else pon('KONAMIGAS', 6, 6, 5, { peso: 800, fam: TIT });
    c.save(); c.translate(6 * U, 24 * U); c.rotate(-.035); c.translate(-6 * U, -24 * U);
    pon(h.titulo, 6, 15.5, 12.5, { peso: 400, fam: ROT, color: gris ? BLANCO : LIMA, min: 6, tamBase: 12, max: 106 }); c.restore();
    [[h.a, 4], [h.b, 72]].forEach(function (l) { cam(l[0].cam, l[1], 35, 44, gris); nombre(l[0].n, l[1] + 22, 62.5, 5.6, { max: 44, al: 'center' }); });
    if (h.medio) pon(h.medio, 60, 43, 9.4, { al: 'center', peso: 800, fam: TIT, max: 23 });
    pon(h.pie[0], 60, h.pie[1] ? 78.5 : 82, 4.8, { al: 'center', max: 108 });
    if (h.pie[1]) pon(h.pie[1], 60, 85.5, 4.4, { al: 'center', peso: 500, color: col, max: 108 });
  }

  /** El logotipo, con sus medidas puestas (sin ellas, Firefox no lo dibuja en un canvas). */
  var pideLogo = null;
  function logotipo() {
    return pideLogo || (pideLogo = fetch(AQUI + '../logotipo.svg?v=1').then(function (r) { if (!r.ok) throw new Error('logotipo'); return r.text(); }).then(function (t) {
      return new Promise(function (ok, mal) {
        var i = new Image(), u = URL.createObjectURL(new Blob([t.replace('<svg ', '<svg width="1940" height="225" ')], { type: 'image/svg+xml' }));
        i.onload = function () { URL.revokeObjectURL(u); ok(i); }; i.onerror = mal; i.src = u;
      });
    }).catch(function () { pideLogo = null; return null; })); // sin él, el nombre escrito
  }
  function dibujar(h) {
    var todo = JSON.stringify(h), letras = document.fonts && document.fonts.load ? [['800', 'Montserrat'], ['500', 'Poppins'], ['600', 'Poppins'], ['400', '"Permanent Marker"']].map(function (f) { return document.fonts.load(f[0] + ' 40px ' + f[1], todo + 'COOL GIRLS'); }) : [];
    return Promise.all([TELA.lista(), logotipo(), Promise.all(letras).catch(function () { /* con la letra del móvil */ })]).then(function (r) {
      var lienzo = document.createElement('canvas'); var ancha = h.que === 'invita';
      lienzo.width = ancha ? 1200 : 1080; lienzo.height = ancha ? 960 : 1920;
      c = lienzo.getContext('2d');
      if (ancha) { apaisada(h, r[1]); return lienzo; }
      cabecera(h, r[1], h.que === 'aviso'); V[h.que](h);
      return lienzo;
    });
  }

  var API = { crear: crear, invita: invita, evolucion: evolucion, dibujar: dibujar };
  if (typeof module !== 'undefined' && module.exports) { module.exports = API; return; }
  raiz.KN_HISTORIA = API;
})(typeof window !== 'undefined' ? window : null);
