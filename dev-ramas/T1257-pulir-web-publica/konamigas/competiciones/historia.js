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
 *   KN_HISTORIA.invita(M, { id, eq, url })       lo que llega por WhatsApp (T1191): { texto, img (para dibujar como 'publicacion', o null) }.
 *   KN_HISTORIA.dibujar(historia, formato)       promesa del canvas. formato: 'historia', 'publicacion' (4:5) o 'enlace' (la miniatura).
 *
 * - Con su equipo, habla ella («El lunes jugamos», «¡Ganamos!») y su camiseta va delante; sin él, los dos equipos iguales.
 * - Lo de un partido que no se juega va en gris y sin campo, para que nadie vaya; con fecha nueva, con el suyo.
 * - Instagram tapa el 13 % de arriba y el 17,5 % de abajo de una historia: ahí solo hay fondo y camiseta.
 * - T1257 · Lo de WhatsApp (h.duelo, y el enlace de un partido) es otra imagen: el logo bien grande, las dos camisetas en su percha y
 *   los dos colores con su nombre. Nada a rotulador, y los goles nunca en la espalda. Maqueta con el visto bueno de Javi (02/01/2027).
 * - El aspecto es el de la maqueta aprobada en la T1246 (01/01/2027): pocas camisetas, de cerca; el rotulador, solo en una
 *   victoria y en el lema.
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

  function camiseta(M, id, dorsal) { var o = { hex: M.hex(id), tinta: M.tinta(id) }, d = M.diseno && M.diseno(id); if (d) o.diseno = d; if (dorsal !== undefined) o.dorsal = String(dorsal || ''); return o; }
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
      h.victoria = !!mio && g === mio;
      if (!mio && g) h.gana = M.di(H.gana, { X: g === 'l' ? h.a.n : h.b.n });
      if (M.penaltis(p)) h.nota = M.penaltis(p);
      if (mio) {
        h.goles = M.goles(p, eq).filter(function (y) { return y.jugadora; }).map(function (y) { var q = quien(M, y.jugadora); return { n: q.n, cam: camiseta(M, eq, q.dorsal), goles: y.goles }; });
        h.yMas = h.goles.slice(1).map(function (x, i) { return M.di(H.yMas, { N: i + 1 }); }); // «y 1 más», «y 2 más»…: las que no quepan
        // «Subimos» es de la jornada de ahora: en la de hace un mes ya no es verdad.
        var ev = evolucion(M, eq), u = ev[ev.length - 1], an = ev[ev.length - 2];
        if (!p.FASE && !p.CRUCE && an && u.j === num(p.JORNADA) && u.pos < an.pos) h.sube = M.di(H.subimosAl, { N: M.ord(u.pos) });
      }
      return h;
    }
    var nuevo = /^(Aplazado|Suspendido)$/.test(p.ESTADO) ? M.partidos.filter(function (y) { return String(y.ID_PARTIDO_ORIGEN) === String(p.ID) && y.ESTADO !== 'Anulado' && y.FECHA; }).pop() : null;
    if (nuevo) {
      if (nuevo.ESTADO !== 'Programado' || String(nuevo.FECHA) < M.hoy) return null; // ya se jugó: se comparte ese
      return Object.assign(h, { que: 'aviso', titulo: H.cambia, antes: h.cuando + (h.hora ? ', ' + h.hora : ''), era: M.di(H.antes, { N: baja(h.cuando) + (h.hora ? ', ' + h.hora : '') }), cuando: M.largo(nuevo.FECHA), hora: nuevo.HORA ? M.hora(nuevo) : '', donde: dondeEs(M, nuevo) });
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
      nombre: M.nombre(eq), dicho: sube ? M.di(H.subimosAl, { N: M.ord(pos) }) : H.vamos[pos - 1] || M.di(H.vamosN, { N: M.ord(pos, true) }), puntos: H.puntos, puesto: M.ord(pos), antes: sube ? M.di(H.antes, { N: M.ord(an) }) : '', cam: camiseta(M, eq), th: [M.L.th.pj, M.L.th.dif, M.L.th.pts],
      filas: t.slice(de, de + 12).map(function (x) { return { pos: x.pos, n: M.nombre(x.id), cam: camiseta(M, x.id), pj: x.pj, dg: (x.dg > 0 ? '+' : x.dg < 0 ? '−' : '') + Math.abs(x.dg), pts: x.pts, mio: x.id === String(eq) }; }) };
  }

  function goleadoras(M, eq) {
    var g = M.golesDe(eq), H = M.L.his, js = Object.keys(g).filter(function (k) { return g[k] > 0; }).map(function (k) { var q = quien(M, k); return { n: q.n, cam: camiseta(M, eq, q.dorsal), goles: g[k], dice: M.di(M.L.gol, { N: g[k] }) }; })
      .sort(function (a, b) { return b.goles - a.goles || a.n.localeCompare(b.n, 'es'); });
    if (!js.length) return null;
    var de = js.slice(3), caben = de.length > 8 ? 7 : 8;
    return { que: 'goleadoras', eq: String(eq), titulo: js.length > 1 ? H.nuestrasG : H.nuestraG, sub: M.di(H.estaTemp, { X: M.nombre(eq) }), dicho: M.nombre(eq) + ', ' + js[0].goles + ' ' + M.di(H.golesTemp, { N: js[0].goles }), podio: js.slice(0, 3), tambien: H.tambien, mas: de.slice(0, caben), resto: de.length > caben ? M.di(H.yMas, { N: de.length - caben }) : '' };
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

  /** Por WhatsApp: la imagen del partido, en vertical (T1246), y un texto que anima. Con su equipo habla ella; sin él, cualquiera. */
  function invita(M, o) {
    var p = M.partido(o.id), W = M.L.wa, h = p && partido(M, o.id, o.eq);
    if (!p) return null;
    if (h && h.nota) h = partido(M, o.id, ''); // por penaltis, el marcador y los penaltis van como en el acta
    var url = M.di(W.info, { URL: o.url }), junta = function (bs) { return bs.map(function (b) { return b.filter(Boolean).join('\n'); }).filter(Boolean).concat(url).join('\n\n'); };
    var dia = function (c, hora) { return hora ? M.di(W.alas, { DIA: c, HORA: hora }) : c; };
    // Pasado y sin resultado: solo quién y cuándo.
    if (!h) return { img: null, texto: junta([[M.di(W.dos, { A: M.nombreLado(p, 'l'), B: M.nombreLado(p, 'v') })], [p.FECHA ? M.largo(p.FECHA) : '']]) };
    var dos = M.di(W.dos, { A: h.a.n, B: h.b.n }), d = h.donde, sitio = d ? [d.sitio].concat(d.lineas[0] && M.campo(p) && d.lineas[0] !== d.sitio && M.instalacion(p) ? baja(d.lineas[0]) : []).join(', ') : '';
    var img = Object.assign({}, h, { duelo: true });
    if (h.que === 'resultado') {
      var m = h.ga + ' - ' + h.gb, prox = h.eq && M.proximo([h.eq]);
      return { img: img, texto: junta(h.eq ? [[M.di(h.ga > h.gb ? W.ganado : h.ga < h.gb ? W.perdido : W.empatado, { M: m, X: h.b.n }), prox ? W.proximo : '']] : [[h.a.n + ' ' + m + ' ' + h.b.n, h.nota]]) };
    }
    if (h.que === 'aviso') {
      return { img: img, texto: junta([[h.titulo + ': ' + dos], h.dice ? [h.antes, h.dice] : [dia(h.cuando, h.hora), sitio]]) };
    }
    return { img: img, texto: junta([h.eq ? [h.titulo + '. ' + W.animar, M.di(W.contra, { X: h.b.n })] : [W.vienesA, dos], [dia(h.cuando, h.hora), sitio]]) };
  }

  /* ======================= cómo se ve (T1246) ======================= */

  // En píxeles. El texto va arriba y las camisetas, de cerca, salen por el borde de abajo. El rotulador, solo para una victoria y
  // para el lema. Y: donde empieza lo que se ve (Instagram tapa lo de arriba en una historia); T, el texto; S, el cuello.
  var AZ = '#020252', HAZ = '#15155C', LIMA = '#EAFF59', BL = '#FFFFFF', SU = '#C9CDEB', GR = '#C4C7D1', SIN = '#D3D6EC';
  var MON = 'Montserrat, sans-serif', ROT = '"Permanent Marker", cursive', IZ = 72, DE = 1008, ANCHO = 936;
  var MEDIDAS = { historia: [1080, 1920, 245, 335, 1036], publicacion: [1080, 1350, 0, 28, 650], enlace: [1200, 630, 0, 0, 0] };
  var AQUI = raiz && document.currentScript ? document.currentScript.src.replace(/[^/]*$/, '') : '';
  var c = null, W = 0, H1 = 0, Y = 0, T = 0, S = 0, LOGO = null, TELA = raiz && raiz.KN_TELA, KC = raiz && raiz.KN_CAMISETA;

  function letra(n, peso, fam) { c.font = (peso || 600) + ' ' + n + 'px ' + (fam || MON); }
  function mide(t, n, peso, fam) { letra(n, peso, fam); return c.measureText(t).width; }
  /** El tamaño con el que t cabe en max. */
  function cabe(t, n, max, peso, fam) { var w = mide(t, n, peso, fam); return w > max ? n * max / w : n; }
  /** Un texto con su base en y. o: { peso, fam, al }. Devuelve lo que ocupa de ancho. */
  function pon(t, x, y, n, col, o) { o = o || {}; letra(n, o.peso, o.fam); c.fillStyle = col; c.textAlign = o.al || 'left'; c.textBaseline = 'alphabetic'; c.fillText(t, x, y); return c.measureText(t).width; }
  function poli(ps, col) { c.fillStyle = col; c.beginPath(); ps.forEach(function (p, i) { c[i ? 'lineTo' : 'moveTo'](p[0] * W, p[1] * H1); }); c.fill(); }
  /** El fondo de la portada de la web: azul con sus dos haces; en gris, lo que no se juega. */
  function fondo(g) { c.fillStyle = g ? '#25262F' : AZ; c.fillRect(0, 0, W, H1); var h = g ? '#30313C' : HAZ; poli([[.1, 0], [.3, 0], [.06, 1], [-.12, 1]], h); poli([[.52, 0], [1.02, 0], [.72, 1], [.2, 1]], h); }
  function marca(x, y, w) { if (LOGO) c.drawImage(LOGO, x, y, w, w * 225.03 / 1940.44); else pon('KONAMIGAS', x, y + w * .116, w * .14, BL, { peso: 800 }); }
  function colorDe(o) { return KC.color(o && o.hex) || SIN; }
  function gris(h) { var l = [1, 3, 5].reduce(function (n, i, k) { return n + parseInt(h.slice(i, i + 2), 16) * [.299, .587, .114][k]; }, 0), v = Math.round(62 + l * .5).toString(16).padStart(2, '0'); return '#' + v + v + v; }
  /** Una camiseta de cerca, con la luz por un lado para que la tela tenga cuerpo. dorsal: por detrás ('' sin número); undefined, por delante. */
  function cam(o, x, y, w, dorsal, g, izq) {
    var hex = colorDe(o), q = { hex: g ? gris(hex) : hex, tinta: o && o.tinta, diseno: o && o.diseno }, h = Math.ceil(w * 516 / 560), l = document.createElement('canvas'), k = l.getContext('2d');
    if (dorsal !== undefined) q.dorsal = String(dorsal);
    l.width = Math.ceil(w); l.height = h; TELA.pintar(k, q, 0, 0, w);
    k.globalCompositeOperation = 'source-atop';
    var luz = k.createLinearGradient(izq ? w : 0, 0, izq ? 0 : w, h * .5);
    luz.addColorStop(0, 'rgba(255,255,255,.10)'); luz.addColorStop(.45, 'rgba(2,2,40,0)'); luz.addColorStop(1, 'rgba(2,2,40,.42)');
    k.fillStyle = luz; k.fillRect(0, 0, w, h);
    c.save(); c.shadowColor = 'rgba(0,0,20,.45)'; c.shadowBlur = 50; c.shadowOffsetY = 14; c.drawImage(l, x, y); c.restore();
    l.width = l.height = 0; // el iPhone no suelta la memoria de un canvas hasta que se vacía
  }
  /** El titular: una línea grande y, debajo, la que la completa. y: la base de la primera. Devuelve la base de la última. */
  function titular(t, r, y, n) { n = cabe(t, n, ANCHO, 800); pon(t, IZ, y, n, BL, { peso: 800 }); if (!r) return y; var q = cabe(r, 48, ANCHO, 700); pon(r, IZ, y + 26 + q, q, BL, { peso: 700 }); return y + 26 + q; }
  /** A rotulador: solo «¡Ganamos!» y el lema. */
  function rotulo(t, x, y, n, al) { c.save(); c.translate(x, y); c.rotate(-.04); pon(t, 0, 0, n, LIMA, { peso: 400, fam: ROT, al: al }); c.restore(); }
  function linea(t, y, col) { if (t) pon(t, IZ, y, cabe(t, 36, ANCHO), col || SU); }
  /** Las goleadoras, en una o dos líneas legibles; las que no caben, contadas al final. */
  function lista2(gs, yMas, y) {
    var ls, n = gs.length + 1, pon1 = function (x) { var u = ls.length - 1, t = ls[u] ? ls[u] + ' ' + x : x; if (ls[u] && mide(t, 36) > ANCHO) ls.push(x); else ls[u] = t; };
    do {
      n--; ls = [''];
      gs.slice(0, n).forEach(function (j, i) { pon1(j.n + ' ' + j.goles + (i < n - 1 ? ',' : '')); });
      if (n < gs.length) pon1(yMas[gs.length - n - 1]);
    } while (ls.length > 2 && n > 1);
    ls.slice(0, 2).forEach(function (t, i) { linea(t, y + i * 46); });
  }
  /** «Lunes, Oro, jornada 10» → «Lunes Oro, jornada 10». */
  function deLiga(t) { return String(t || '').replace(/^([^,\s]+), /, '$1 '); }
  function pista(h) { return h.donde && h.donde.lineas[0] || ''; }
  function cuandoEs(h) { return [h.cuando, h.hora].filter(Boolean).join(', '); }
  /** Arriba, el logo y dónde encontrarnos. */
  function base(g) { fondo(g); marca(IZ, Y + 72, 300); pon('app.konamigas.com', DE, Y + 88, 30, g ? GR : SU, { al: 'right' }); pon('@konamigasbarcelona', DE, Y + 128, 30, g ? GR : SU, { al: 'right' }); }
  /** Un nombre largo, en dos líneas lo más iguales posible. */
  function dos(t, n, max) {
    var ps = String(t).split(/\s+/);
    if (ps.length < 2 || mide(t, n, 800) <= max) return [String(t)];
    return ps.slice(1).map(function (z, i) { return [ps.slice(0, i + 1).join(' '), ps.slice(i + 1).join(' ')]; })
      .sort(function (a, b) { var m = function (q) { return Math.max(mide(q[0], n, 800), mide(q[1], n, 800)); }; return m(a) - m(b); })[0];
  }
  /** Las dos camisetas, una junto a otra y cortadas por los bordes, con su nombre encima. */
  function pareja(h, da, db, g) {
    cam(h.b.cam, 384, S, 1000, db, g); cam(h.a.cam, -304, S, 1000, da, g, true);
    var ls = [dos(h.a.n, 50, 440), dos(h.b.n, 50, 440)], n = Math.min.apply(null, ls[0].concat(ls[1]).map(function (t) { return cabe(t, 50, 440, 800); }));
    ls.forEach(function (l, i) { l.forEach(function (t, k) { pon(t, i ? DE : IZ, S - 34 - (l.length - 1 - k) * n * 1.1, n, BL, { peso: 800, al: i ? 'right' : 'left' }); }); });
  }

  /* ---------- WhatsApp: las perchas y los dos colores (T1257) ---------- */

  /** La tinta que mejor se lee sobre un color: el azul de la marca o el blanco. */
  function sobre(hex) {
    var l = [1, 3, 5].reduce(function (n, i, k) { var v = parseInt(hex.slice(i, i + 2), 16) / 255; return n + (v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4)) * [.2126, .7152, .0722][k]; }, 0);
    return (l + .05) / .0623 > 1.05 / (l + .05) ? AZ : BL;
  }
  /** Una camiseta en su percha, colgada de la barra. cx: su centro; y: la barra; w: su ancho. */
  function percha(o, cx, y, w, g) {
    var s = w * .36 / 40;
    cam(o, cx - w / 2, y + w * .12, w, undefined, g, cx < W / 2);
    c.save(); c.translate(cx - w * .18, y - w * .05); c.scale(s, s);
    c.strokeStyle = SIN; c.lineWidth = 1.8; c.lineCap = 'round'; c.stroke(new Path2D('M20 12V9c4 0 5-3 4-5s-5-3-7 0M20 12L9 18M20 12l11 6')); c.restore();
  }
  /** Los dos nombres, del mismo tamaño y en medio de su color; uno muy largo, en dos líneas. */
  function nombres(h, y, alto, max, g) {
    var u = W / 100, l = [h.a, h.b].map(function (x) { return cabe(x.n, max * u, 43 * u, 800) < max * u * .62 ? dos(x.n, max * u, 43 * u) : [x.n]; });
    var n = Math.min.apply(null, l[0].concat(l[1]).map(function (t) { return cabe(t, max * u, 43 * u, 800); }).concat(l[0].length + l[1].length > 2 ? alto * u * .36 : 999));
    [h.a, h.b].forEach(function (x, i) {
      var col = colorDe(x.cam); if (g) col = gris(col);
      c.fillStyle = col; c.fillRect(i * W / 2, y * u, W / 2, alto * u);
      l[i].forEach(function (t, k) { pon(t, (i ? 75 : 25) * u, (y + alto / 2) * u + n * (.36 + (k - (l[i].length - 1) / 2) * 1.12), n, g ? BL : sobre(col), { peso: 800, al: 'center' }); });
    });
    c.fillStyle = BL; c.fillRect(49.65 * u, y * u, .7 * u, alto * u);
  }
  function centro(t, y, n, col, peso) { if (t) pon(t, W / 2, y, cabe(t, n, W * .9, peso || 800), col, { peso: peso || 800, al: 'center' }); }
  /** La hora, en grande; al lado, el día y el campo. y: dónde empieza, en centésimas del ancho. */
  function cuandoYDonde(h, y) {
    var u = W / 100, m = /^(.*?\d+)\s+(.+)$/.exec(h.cuando) || [0, h.cuando, ''], sitio = pista(h) || h.donde && h.donde.sitio || '';
    if (!h.hora) { centro(h.cuando, (y + 8) * u, 6.8 * u, BL); return centro(sitio, (y + 15) * u, 4.6 * u, SU, 700); }
    pon(h.hora, 5 * u, (y + 15) * u, cabe(h.hora, 14.5 * u, 41 * u, 800), LIMA, { peso: 800 });
    c.fillStyle = '#4A4A92'; c.fillRect(48.5 * u, y * u, .5 * u, 20 * u);
    var s2 = cabe(sitio, 4.6 * u, 42 * u, 700) < 3.6 * u ? dos(sitio, 3.9 * u, 42 * u) : [sitio]; // un campo de nombre largo, en dos líneas
    var l = [[m[1], 5.4, 800, BL], [m[2], 4.2, 600, SIN]].concat(s2.map(function (t) { return [t, s2.length > 1 ? 3.9 : 4.6, 700, BL]; })).filter(function (x) { return x[0]; }), b = y + (l.length > 3 ? 4 : l.length > 2 ? 5 : 8);
    l.forEach(function (x, i) { pon(x[0], 53 * u, (b + [0, 5.6, l.length > 3 ? 11.6 : 12.6, 16.2][i]) * u, cabe(x[0], x[1] * u, 42 * u, x[2]), x[3], { peso: x[2] }); });
  }

  var V = {
    duelo: function (h) {
      var u = W / 100, og = H1 < W, g = !!h.gris || h.que === 'aviso' && !!h.dice, sube = h.que === 'aviso' ? 5 : 0, w = og ? 22 : 43.5, y = og ? 13.5 : 24.5 - sube, yb = og ? 37.5 : 74 - sube, alto = og ? 15 : 16;
      fondo(g); marca((og ? 19 : 10) * u, (og ? 3.5 : 7 - sube * .4) * u, (og ? 62 : 80) * u);
      c.fillStyle = BL; c.fillRect(0, (y - .2) * u, W, 1.1 * u);
      percha(h.a.cam, 27 * u, y * u, w * u, g); percha(h.b.cam, 73 * u, y * u, w * u, g);
      if (!og) { c.fillStyle = g ? '#25262F' : AZ; c.fillRect(0, yb * u, W, H1); }
      nombres(h, yb, alto, og ? 5.8 : 6.6, g);
      if (og) return;
      if (h.que === 'resultado') { centro([h.titulo, h.nota].filter(Boolean).join('. '), 98 * u, 4.6 * u, SIN, 600); return centro(h.ga + ' - ' + h.gb, 118 * u, 21 * u, LIMA); }
      if (g) { centro(h.titulo, 101 * u, 11 * u, BL); centro(h.dice, 109 * u, 4.6 * u, GR, 600); return centro(h.antes, 116 * u, 4.2 * u, GR, 600); }
      if (h.que === 'aviso') centro(h.titulo, 93.5 * u, 5.4 * u, BL);
      cuandoYDonde(h, h.que === 'aviso' ? 99 : 97.5);
    },
    /** Con su equipo, su camiseta y contra quién; sin equipo, las dos. */
    partido: function (h) {
      base();
      if (h.eq) {
        cam(h.a.cam, -35, S - 30, 1150, undefined, false, true);
        var b = titular(h.a.n, h.contra + ' ' + h.b.n, T + 268, 132);
        if (h.donde) { var n = cabe(h.donde.sitio, 48, ANCHO, 800); pon(h.donde.sitio, IZ, b + 88, n, BL, { peso: 800 }); b += 54; }
        return linea([cuandoEs(h), h.donde ? baja(pista(h)) : deLiga(h.sub)].filter(Boolean).join(', '), b + 88);
      }
      pareja(h);
      linea([pista(h), deLiga(h.sub)].filter(Boolean).join('. '), titular(h.donde ? h.donde.sitio : h.titulo, cuandoEs(h), T + 258, 104) + 58);
    },
    aviso: function (h) {
      var g = !!h.dice; base(g); pareja(h, undefined, undefined, g);
      var b = titular(h.titulo, h.dice || cuandoEs(h), T + 258, 112);
      linea(g ? deLiga(h.sub) : [h.donde && h.donde.sitio, baja(pista(h))].filter(Boolean).join(', '), b + 58, g ? GR : SU);
      if (!g) linea(h.era, b + 104);
    },
    /** Los goles, en la espalda como un dorsal, y escritos arriba para que nadie los confunda. */
    resultado: function (h) {
      base(); pareja(h, h.ga, h.gb);
      var m = h.ga + '-' + h.gb, b;
      if (h.victoria) { rotulo(h.titulo, IZ, T + 262, cabe(h.titulo, 116, ANCHO - 20, 400, ROT)); var t = [m, h.sube || h.nota].filter(Boolean).join('. '); b = T + 348; pon(t, IZ, b, cabe(t, 56, ANCHO, 800), BL, { peso: 800 }); }
      else b = titular(h.titulo + ', ' + m, h.nota || h.sube || h.gana || '', T + 258, 112);
      if ((h.goles || []).length) lista2(h.goles, h.yMas, b + 58); else linea(deLiga(h.sub), b + 58);
    },
    clasificacion: function (h) {
      base(); titular(h.nombre, h.dicho, Y + 290, 112); linea(deLiga(h.sub), Y + 422);
      var n = h.filas.length, F = Math.min(88, 740 / n), y0 = Y + 524, tam = Math.min(38, F * .6);
      h.filas.forEach(function (f, i) {
        var y = y0 + i * F, t = y + F / 2 + tam * .36, k = f.mio ? AZ : BL;
        if (f.mio) { c.fillStyle = BL; c.fillRect(48, y, 984, F); }
        pon(f.pos, IZ, t, tam, f.mio ? AZ : SU, { peso: 800 }); mini(f.cam, 138, y + F / 2, Math.min(54, F * .84));
        pon(f.n, 218, t, cabe(f.n, tam, 680, f.mio ? 800 : 600), k, { peso: f.mio ? 800 : 600 }); pon(f.pts, DE, t, tam, k, { peso: 800, al: 'right' });
      });
      pon(h.puntos, DE, y0 - 16, 36, SU, { al: 'right' });
    },
    goleadoras: function (h) {
      base(); var j = h.podio[0]; cam(j.cam, 15, S + 30, 1050, j.cam.dorsal || '', false, true);
      var b = titular(j.n, h.dicho, T + 258, 120);
      h.podio.slice(1).concat(h.mas).slice(0, 3).forEach(function (x, i) { var y = b + 78 + i * 56; pon(x.n, IZ, y, cabe(x.n, 40, 780, 700), BL, { peso: 700 }); pon(x.goles, DE, y, 40, BL, { peso: 800, al: 'right' }); });
    },
    temporada: function (h) {
      base(); cam(h.cam, 15, S, 1050, h.cam.dorsal || '', false, true);
      linea(h.de, titular(h.n, h.total + ' ' + h.dice, T + 272, 140) + 60);
    },
    /** Su puesto, jornada a jornada, con los últimos cinco resultados debajo. */
    evolucion: function (h) {
      base(); titular(h.titulo, h.sub, Y + 290, 104);
      var ps = h.puntos, n = Math.max(h.n, 2), u = ps.length - 1, x0 = IZ + 110, x1 = DE - 50, y0 = Y + 490, y1 = Y + 960;
      var X = function (i) { return x0 + i * (x1 - x0) / u; }, P = function (p) { return y0 + (p - 1) * (y1 - y0) / (n - 1); };
      for (var p = 1; p <= n; p++) { c.fillStyle = 'rgba(255,255,255,.16)'; c.fillRect(x0, P(p) - 1, DE - x0, 2); }
      c.strokeStyle = BL; c.lineWidth = 10; c.lineJoin = 'round'; c.beginPath(); ps.forEach(function (q, i) { c[i ? 'lineTo' : 'moveTo'](X(i), P(q.pos)); }); c.stroke();
      c.fillStyle = BL; ps.forEach(function (q, i) { if (i < u) { c.beginPath(); c.arc(X(i), P(q.pos), ps.length > 14 ? 9 : 13, 0, 7); c.fill(); } });
      c.fillStyle = LIMA; c.beginPath(); c.arc(X(u), P(ps[u].pos), 46, 0, 7); c.fill();
      pon(h.fin, X(u), P(ps[u].pos) + 14, cabe(h.fin, 40, 76, 800), AZ, { peso: 800, al: 'center' });
      pon(h.ini, X(0) - 30, P(ps[0].pos) + 14, 40, BL, { peso: 800, al: 'right' });
      var cada = Math.ceil(ps.length / 9); ps.forEach(function (q, i) { if ((u - i) % cada === 0) pon(h.j + q.j, X(i), Y + 1052, 34, SU, { al: 'center' }); });
      h.racha.forEach(function (q, i) {
        var x = IZ + i * 104, y = Y + 1120, e = q.r === 'E'; if (e) { c.strokeStyle = BL; c.lineWidth = 4; c.strokeRect(x + 2, y + 2, 84, 84); } else { c.fillStyle = q.r === 'G' ? LIMA : BL; c.fillRect(x, y, 88, 88); }
        pon(q.t, x + 44, y + 61, 48, e ? BL : AZ, { peso: 800, al: 'center' });
      });
      if (h.racha.length) { var xr = IZ + h.racha.length * 104 + 12; pon(h.ultimos, xr, Y + 1176, cabe(h.ultimos, 36, DE - xr), SU); }
    },
    /**
     * La miniatura de un enlace (1200 × 630): lo que dice, en el centro, que WhatsApp a veces la recorta en un cuadrado.
     * h: { ls: [una o dos líneas], liga, lema, a, b (las camisetas), gris }. Las hace herramientas/enlaces-konamigas.js.
     */
    enlace: function (h) {
      if (h.liga) return V.duelo({ que: 'enlace', gris: h.gris, a: { cam: h.a, n: h.ls.join(' ') }, b: { cam: h.b, n: h.liga } }); // T1257: los de una liga, como los de un partido
      fondo(h.gris); cam(h.b, 912, 60, 700, '', h.gris); cam(h.a, -412, 60, 700, '', h.gris, true); marca(490, 92, 220);
      var pc = function (t, y, n, col) { pon(t, 600, y, n, col, { peso: 800, al: 'center' }); }, k = h.ls.length;
      if (h.lema) { pc(h.ls[0], 345, cabe(h.ls[0], 130, 540, 800), BL); return rotulo(h.ls[1], 600, 435, cabe(h.ls[1], 104, 520, 400, ROT), 'center'); }
      var m = Math.min.apply(null, h.ls.map(function (t) { return cabe(t, 112, 540, 800); })), y = (h.liga ? 318 : 340) - (k - 2) * m * .54;
      h.ls.forEach(function (t, i) { pc(t, y + i * m * 1.06, m, BL); });
      if (h.liga) pc(h.liga, y + (k - 1) * m * 1.06 + 88, cabe(h.liga, 56, 540, 800), LIMA);
    }
  };
  /** La camiseta pequeña de una fila, lisa. */
  function mini(o, x, y, w) { o = o || {}; TELA.pintar(c, { hex: colorDe(o), tinta: o.tinta, diseno: o.diseno, mini: true }, x, y - w * 516 / 560 / 2, w); }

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
  /** T1252 · Los diseños de las camisetas que salen en la historia, estén donde estén: sus logos se cargan antes. */
  function disenosDe(h) {
    var r = [], mira = function (x) { if (x && typeof x === 'object') Object.keys(x).forEach(function (k) { if (k === 'diseno') { if (r.indexOf(x[k]) < 0) r.push(x[k]); } else mira(x[k]); }); };
    mira(h);
    return r;
  }
  /** formato: 'historia' (1080 × 1920), 'publicacion' (1080 × 1350, también para WhatsApp) o 'enlace' (1200 × 630). */
  function dibujar(h, formato) {
    var f = h.que === 'enlace' ? 'enlace' : formato || 'historia', todo = JSON.stringify(h);
    var letras = document.fonts && document.fonts.load ? [['600', 'Montserrat'], ['700', 'Montserrat'], ['800', 'Montserrat'], ['400', '"Permanent Marker"']].map(function (x) { return document.fonts.load(x[0] + ' 40px ' + x[1], todo + 'COOL GIRLS'); }) : [];
    return Promise.all([TELA.lista(disenosDe(h)), logotipo(), Promise.all(letras).catch(function () { /* con la letra del móvil */ })]).then(function (r) {
      var l = document.createElement('canvas'), m = MEDIDAS[f];
      W = l.width = m[0]; H1 = l.height = m[1]; Y = m[2]; T = m[3]; S = m[4]; LOGO = r[1]; c = l.getContext('2d');
      V[h.duelo ? 'duelo' : h.que](h);
      return l;
    });
  }

  var API = { crear: crear, invita: invita, evolucion: evolucion, dibujar: dibujar };
  if (typeof module !== 'undefined' && module.exports) { module.exports = API; return; }
  raiz.KN_HISTORIA = API;
})(typeof window !== 'undefined' ? window : null);
