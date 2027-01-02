/*
 * La web pública de las ligas de Konamigas · T1137 · web/konamigas/competiciones/publica.js de utilo-apps
 *
 * Lo que ven las jugadoras sin entrar: Partidos (con el lema y el buscador, T1210), Clasificación y Goleadoras con la misma liga elegida (T1191: el botón «Elige tu liga» y su cuadro), la ficha de un
 * equipo (con su plantilla en un perchero) y la de un partido. Maqueta aprobada por Javi. La abre nucleo/publica-supabase.js
 * (KANBAN.pantalla) y las cuentas son las de la sección Ligas (def.calc), a través de datos.js; los textos, en textos.js; las
 * camisetas, en tela.js. Las historias de Instagram (T1138) las dibuja
 * historia.js, y el plano del colegio con el camino a la pista (T1140), plano.js. Aquí solo se pinta.
 *
 * Cada pantalla tiene su dirección, para compartirla y volver atrás: #partidos, #clasificacion, #goleadoras, #equipo-IE…,
 * #historia-…, #jugadora-J… (la ficha de una jugadora, T1239; también #jugadora-IE…-IJ…, la de antes y la de un gol), #partido-PAR…, #partido-PAR…-pista (la ficha, en su plano) (y ?partido=PAR…, la de antes). Los equipos guardados sin entrar se quedan en este dispositivo (kn_guardados) y, al entrar, pasan a la cuenta.
 */
(function () {
  'use strict';
  var TABLAS = ['TEMPORADAS', 'COMPETICIONES', 'LIGAS', 'PARTIDOS', 'GOLES', 'CAMPOS', 'INSTALACIONES', 'EQUIPOS_INSCRITOS', 'COLORES', 'DISENOS_PUBLICOS', 'CLASIFICACION', 'GOLEADORAS', 'LIGAS_RESUMEN', 'KOPA_CONJUNTA'];
  var D = window.KN_DATOS, TELA = window.KN_TELA, CAB = window.KN_CABECERA, MIO = window.KN_MIO, JU = window.KN_JUGADORA, IR = window.DIRECCIONES || {}, K = window.KANBAN || {};
  var idioma = CAB ? CAB.idioma() : 'es', L = window.KN_TEXTOS[idioma], di = D.di;
  var M = null, m = null, T = null, calc = null;
  // d: el día ('todo', el calendario entero); l, w y temp: la liga, el día de la semana (0, domingo) y la temporada elegidos; suya: la liga puesta sola a quien juega;
  // tocado: ya ha cambiado ella la liga, y no se le vuelve a poner; lo demás, lo que se ha desplegado.
  var S = { d: '', l: '', w: '', temp: '', pas: false, res: '', ya: '', hist: false, mas: 30, mios: false, kopa: '', leidas: {}, fichas: {}, todas: 0, suya: '', tocado: false };
  var R = null; // el perchero: { js, k }

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function $(s) { return m.querySelector(s); }
  function mayus(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function unicos(l) { return l.filter(function (x, i) { return l.indexOf(x) === i; }); }
  function goles(n) { return di(L.gol, { N: n }); }

  /* ---------- los equipos guardados y los suyos ---------- */

  // T1210 · Guardar un equipo no es jugar en él. Sin entrar, en este móvil (kn_guardados; el de antes, kn_mio, es el primero);
  // con la sesión, en su cuenta (MIO.sigue). SOLO: los que ha dicho que solo sigue, para no volver a preguntarle si juega en ellos.
  var SERVIDOR = ''; // T1216 · las funciones del servidor que se abren sin entrar (ctx.servidor)
  function lee(k) { try { var x = JSON.parse(localStorage.getItem(k)); return Array.isArray(x) ? x.map(String) : []; } catch (e) { return []; } }
  function apunta(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sin guardar */ } return v; }
  var SOLO = lee('kn_solo_sigo'), GUA = lee('kn_guardados');
  try {
    var viejo = localStorage.getItem('kn_mio');
    if (viejo) { if (GUA.indexOf(viejo) < 0) apunta('kn_guardados', GUA = [viejo].concat(GUA)); localStorage.removeItem('kn_mio'); }
  } catch (e) { /* sin guardar */ }
  function guardados() { return MIO.viendo() ? [] : MIO.sigue() || GUA; }
  function guarda(club) {
    var ya = GUA.indexOf(club) >= 0;
    GUA = apunta('kn_guardados', GUA.filter(function (c) { return c !== club; }).concat(ya ? [] : [club]));
    SOLO = apunta('kn_solo_sigo', SOLO.filter(function (c) { return c !== club; }));
  }
  /** Al entrar, los guardados en el móvil pasan a su cuenta, de uno en uno; el que no se pueda se queda para la próxima vez. */
  var subiendo = false;
  function aLaCuenta() {
    var s = MIO.sigue();
    if (!s || subiendo || !GUA.length) return;
    GUA = apunta('kn_guardados', GUA.filter(function (c) { return s.indexOf(c) < 0 && !clubes().some(function (x) { return x.club === c; }); }));
    var c = GUA[0];
    if (!c) return;
    subiendo = true;
    MIO.seguir(c, true, function () {}, function () {
      subiendo = false;
      GUA = apunta('kn_guardados', GUA.filter(function (x) { return x !== c; }));
      aLaCuenta(); alDia();
    });
  }
  /** T1178 · Los suyos de verdad, de quien ha entrado y juega: si los hay, mandan sobre los guardados. */
  function clubes() { var d = MIO.d(); return d ? MIO.clubes(d) : []; }
  function juegaEn(id) { return !!id && clubes().some(function (c) { return c.es.some(function (e) { return e.id === String(id); }) || (c.club === M.club(id) && !M.deQuien(id)); }); }
  function esMio(id) { return !!id && (clubes().length ? juegaEn(id) : guardados().indexOf(M.club(id)) >= 0); }
  /** Las inscripciones de sus equipos; si no juega en ninguno, las de los guardados. */
  function miEquipo() {
    var cs = clubes();
    return [].concat.apply([], cs.length ? cs.map(function (c) { return M.inscripciones(c.club).filter(juegaEn); }) : guardados().map(function (c) { return M.inscripciones(c); }));
  }
  /** Un equipo tiene una sola página: sus inscripciones de esta temporada, la que se mira primero (una selección de la Kopa, sola, si no es la suya). */
  function deUno(id) {
    var todas = M.inscripciones(M.club(id)), va = function (x) { return !M.deQuien(x) || juegaEn(x); };
    return todas.indexOf(String(id)) < 0 || !va(id) ? [String(id)] : [String(id)].concat(todas.filter(function (x) { return x !== String(id) && va(x); }));
  }
  function deEste(p, ids) { return ids.filter(function (i) { return i === String(p.ID_INSCRIPCION_LOCAL) || i === String(p.ID_INSCRIPCION_VISITANTE); })[0] || ids[0]; }
  function vas(id) { var p = MIO.partido(id); return p ? MIO.htmlVas(p, MIO.d(), L, M.hex(p.equipo)) : ''; }
  function marcaste(id) { var p = MIO.partido(id); return p && p.mis_goles ? di(L.yo.marcaste, { N: p.mis_goles }) : ''; }

  /* ---------- piezas ---------- */

  /** La camiseta pequeña de un equipo; con dorsal (T1257), la de una jugadora, por detrás. */
  function mini(id, dorsal) { return TELA.mini({ hex: M.hex(id), tinta: M.tinta(id), diseno: M.diseno(id), dorsal: typeof dorsal === 'string' ? dorsal : undefined }); }
  var ICO = { gua: '<path d="M6 3h12v18l-6-5-6 5z"/>', sil: '<circle cx="9" cy="14" r="6"/><path d="M9 8h12v4h-6M9 5V2"/>', atras: '<path d="M15 5l-7 7 7 7"/>', sig: '<path d="M9 5l7 7-7 7"/>', comp: '<path d="M12 15V3M8 7l4-4 4 4M5 12v8h14v-8"/>', cal: '<path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
    ir: '<path d="M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    lupa: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>', filtro: '<path d="M4 7h16M7 12h10M10 17h4"/>', baja: '<path d="M5 9l7 7 7-7"/>', wa: '<path d="M4 20l1.3-4A8 8 0 1 1 8 18.8z"/>', ig: '<rect x="4" y="4" width="16" height="16" rx="4.5"/><circle cx="12" cy="12" r="3.6"/><path d="M16.6 7.4h.01"/>', enl: '<path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/>' };
  function ico(n, c) { return '<svg class="ic' + (c ? ' ' + c : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + ICO[n] + '</svg>'; }
  /** Un nombre que se abre: la flecha va pegada a la última palabra, para que no se quede sola en otra línea. */
  function conFlecha(id) {
    var de = M.deQuien(id), t = M.nombre(id).split(' '), u = t.pop();
    return (t.length ? esc(t.join(' ')) + ' ' : '') + '<span class="ult">' + esc(u) + ico('sig', 'p') + '</span>' + (de ? '<small>' + esc(de) + '</small>' : '');
  }
  function camiseta(id, dorsal, capitana) { return TELA.camiseta({ hex: M.hex(id), tinta: M.tinta(id), diseno: M.diseno(id), dorsal: dorsal, capitana: capitana }); }
  /** El nombre y, de una selección de la Kopa, su equipo debajo. */
  function nombre(id, extra) { var de = M.deQuien(id); return esc(M.nombre(id)) + (de ? '<small>' + esc(de) + '</small>' : '') + (extra || ''); }
  function panel(h, x, s, c) {
    return '<section class="panel ' + (c || '') + '">' + (h ? '<div class="tit"><h2>' + esc(h) + '</h2>' + (s ? '<small>' + esc(s) + '</small>' : '') + '</div>' : '') + x + '</section>';
  }
  function pars(x) { return '<div class="pars">' + x.join('') + '</div>'; }
  function nada(t) { return '<p class="vacio">' + esc(t) + '</p>'; }
  function buscador(t) {
    return '<div class="busca">' + ico('lupa') + '<label for="q" class="oculto">' + esc(t) + '</label><input id="q" type="search" placeholder="' + esc(t) + '" autocomplete="off" aria-controls="sug"><div class="sug" id="sug" hidden></div></div>';
  }
  /** T1257 · El pie de una tarjeta: un botón de lado a lado. atr: sus atributos; con href, un enlace. */
  function fin(atr, t, i) { var a = /^href/.test(atr); return '<' + (a ? 'a' : 'button type="button"') + ' class="fin" ' + atr + '>' + esc(t) + ico(i || 'sig', i ? '' : 'p') + '</' + (a ? 'a' : 'button') + '>'; }
  /** Un lado de un partido en una lista: el equipo o, si aún no se sabe, de dónde sale y quién iría hoy. */
  function lado(p, l, pierde) {
    var x = M.lado(p, l), n = x.id ? M.puesto(x.id) : 0;
    return '<span class="eq' + (pierde ? ' pierde' : '') + (x.id ? '' : ' hueco') + '">' + (x.id ? mini(x.id) + '<span>' + nombre(x.id, n && !M.deQuien(x.id) ? '<small>' + M.ord(n) + '</small>' : '') + '</span>'
      : '<span>' + esc(x.txt) + (x.hoy ? '<small>' + esc(di(L.hoySeria, { X: M.nombre(x.hoy) })) + '</small>' : '') + '</span>') + '</span>';
  }
  /** Un partido: toda la línea lo abre. nota: lo que hay que decir debajo (su ronda, que se recupera…). */
  function partido(p, nota) {
    var c = M.estado(p), g = M.gana(p).lado, av = [nota, M.aviso(p)].filter(Boolean).join('. ').replace(/\.\. /g, '. '), tag = p.ID ? 'a' : 'div';
    return '<' + tag + ' class="par' + (esMio(p.ID_INSCRIPCION_LOCAL) || esMio(p.ID_INSCRIPCION_VISITANTE) ? ' mio' : '') + '"' + (p.ID ? ' href="#partido-' + esc(p.ID) + '"' : '') + '>' + lado(p, 'l', g === 'v') +
      '<span class="med"><b>' + esc(c.grande) + '</b><small>' + esc(c.chico) + '</small></span>' + lado(p, 'v', g === 'l') + (av ? '<small class="av">' + esc(av) + '</small>' : '') + '</' + tag + '>';
  }
  var DICHO = { G: 'ganado', E: 'empate', P: 'perdido' };
  /** Un partido en el calendario de un equipo: el día, el rival y la hora o el resultado. nota: lo que se dice debajo. */
  function fila(p, id, nota) {
    var x = M.resultado(p, id), c = M.estado(p), otro = String(p.ID_INSCRIPCION_LOCAL) === String(id) ? 'v' : 'l', o = M.lado(p, otro), av = [nota, p.ID_PARTIDO_ORIGEN ? '' : M.aviso(p)].filter(Boolean).join('. ').replace(/\.\. /g, '. ');
    return '<a class="cal" href="#partido-' + esc(p.ID) + '"><span class="cu">' + esc(M.corto(p.FECHA)) + '</span><span class="eq">' + (o.id ? mini(o.id) : '') + '<span><small>' + esc(L.contra) + '</small>' + (o.id ? nombre(o.id) : esc(o.txt)) + '</span></span>' +
      '<span class="qu"><b>' + (x.hay ? x.a + ' - ' + x.b : esc(c.grande)) + '</b><small>' + esc(x.hay ? L[DICHO[x.r]] : c.chico) + '</small></span>' + (av ? '<small class="av">' + esc(av) + '</small>' : '') + '</a>';
  }
  /** Los dos equipos en la ficha: al bajar se encogen con el dedo y se quedan arriba, cada uno sobre su columna (encoge). */
  function duelo(p) {
    var c = M.estado(p), n = function (l) {
      var x = M.lado(p, l), cam = x.id ? camiseta(x.id) : TELA.camiseta({});
      return x.id ? '<a class="due" href="#equipo-' + esc(x.id) + '">' + cam + '<b>' + conFlecha(x.id) + '</b></a>'
        : '<div class="due">' + cam + '<b>' + esc(x.txt) + (x.hoy ? '<small>' + esc(di(L.hoySeria, { X: M.nombre(x.hoy) })) + '</small>' : '') + '</b></div>';
    };
    return '<div class="duelo oscuro"><div class="col">' + n('l') + '<div class="cuan"><b>' + esc(c.grande) + '</b><span>' + esc(c.chico) + '</span></div>' + n('v') + '</div></div>';
  }
  /** El próximo partido de un equipo (id, su inscripción), en su tarjeta: cuándo, dónde y contra quién. h: el título; c: la clase del botón; otra: en la ficha de otra persona, sin «¿Vas?». */
  function tarjetaProximo(p, id, h, c, otra) {
    var o = M.lado(p, String(p.ID_INSCRIPCION_LOCAL) === String(id) ? 'v' : 'l'), i = M.instalacion(p), n = o.id && !M.deQuien(o.id) && M.puesto(o.id), pista = M.campo(p);
    return panel(h, '<div class="jun"><div><p class="cuando">' + esc([M.largo(p.FECHA), M.hora(p)].filter(Boolean).join(', ')) + '</p><p class="sitio">' +
      (M.pista(p) ? '<a href="#partido-' + esc(p.ID) + '-pista">' + esc(pista) + '</a>' + esc(i ? ', ' + i.nombre : '') : esc([pista, i && i.nombre].filter(Boolean).join(', '))) + '</p>' +
      '<div class="con">' + (o.id ? mini(o.id) : '') + '<div><small>' + esc(mayus(L.contra)) + '</small>' + (o.id ? '<a class="nom" href="#equipo-' + esc(o.id) + '">' + nombre(o.id) + '</a>' : '<b class="nom">' + esc(o.txt) + '</b>') + (n ? '<small>' + esc(di(L.van, { P: M.ord(n) })) + '</small>' : '') + '</div></div></div><div>' +
      (otra ? '' : vas(p.ID)) + '<a class="btn ancho' + (c || '') + '" href="#partido-' + esc(p.ID) + '">' + esc(L.verPartido) + '</a></div></div>', '', 'suprox');
  }
  /** Guardado y sin entrar: si juega en él, que entre; si no, se queda guardado y no se le vuelve a preguntar. */
  function invita(club) {
    var id = M.inscripciones(club)[0];
    if (!id || MIO.viendo() || MIO.dentro() || GUA.indexOf(club) < 0 || SOLO.indexOf(club) >= 0) return '';
    return '<section class="invita"><h2>' + esc(di(L.juegasEn, { X: M.nombre(id) })) + '</h2><p>' + esc(L.enPortal) + '</p><div><a class="btn" href="' + esc(IR.entrar || '../plataforma/') + '">' + esc(L.entrarPortal) + '</a><button type="button" class="lnk" data-solo="' + esc(club) + '">' + esc(L.soloSigo) + '</button></div></section>';
  }
  /** T1210 · Lo primero de Partidos: el próximo partido de su equipo o, si no juega en ninguno, lo que tiene guardado. */
  function loMio() {
    if (S.temp) return '';
    var suyos = clubes().length > 0, gs = guardados(), ids = suyos ? miEquipo() : gs.length === 1 ? M.inscripciones(gs[0]) : [], p = ids.length && M.proximo(ids), id = p && deEste(p, ids);
    var h = (p ? tarjetaProximo(p, id, suyos ? L.tuProximo : di(L.suProximo, { X: M.nombre(id) })) : '') + (p && !suyos ? '' : sigues()) + gs.reduce(function (x, c) { return x || invita(c); }, '');
    return h && '<div class="w">' + h + '</div>';
  }
  /** T1199 · Los equipos guardados: cuándo juegan y cómo quedaron. Uno que esta temporada no juega no sale. */
  function sigues() {
    var Y = L.yo, x = guardados().filter(function (c) { return !juegaEn((M.inscripciones(c) || [])[0]); }).map(function (c) {
      var ids = M.inscripciones(c), ps = ids.length ? M.partidosDe(ids) : [], p = ps.filter(M.porJugar)[0], u = ps.filter(function (q) { return M.resultado(q, deEste(q, ids)).hay; }).pop(), r = u && M.resultado(u, deEste(u, ids));
      var con = function (q) { return M.nombreLado(q, String(q.ID_INSCRIPCION_LOCAL) === deEste(q, ids) ? 'v' : 'l'); };
      return !ids.length ? '' : '<li><a href="#equipo-' + esc(ids[0]) + '">' + mini(ids[0]) + '<span><b>' + esc(M.nombre(ids[0])) + '</b>' + (p ? '<small>' + esc(di(Y.juegaCon, { DIA: M.corto(p.FECHA), HORA: M.hora(p), X: con(p) })) + '</small>' : '') +
        (r ? '<small>' + esc(di(Y.ultimo, { DIA: M.corto(u.FECHA), M: r.a + ' - ' + r.b, X: con(u) })) + '</small>' : '') + '</span>' + ico('sig', 'p') + '</a></li>';
    }).join('');
    return x && panel(Y.sigues, '<ul>' + x + '</ul>', '', 'sigues');
  }
  function juega(sinPalabras) {
    return '<section class="juega oscuro"><div class="w"><div><h2>' + esc(L.jugar) + '</h2><p>' + esc(L.jugarTxt) + '</p><a class="btn ac" href="' + esc(IR.inscripcion || '../inscribir/') + '">' + esc(L.inscribir) + '</a></div>' +
      (sinPalabras ? '' : '<div class="pal" lang="en">Cool girls<br>play football</div>') + '</div></section>';
  }

  /* ---------- pestañas y filtros ---------- */

  function pestanas(v) {
    return '<div class="sub oscuro"><nav class="w pest" aria-label="' + esc(L.secciones) + '">' + ['partidos', 'clasificacion', 'goleadoras'].map(function (x) {
      return '<a href="#' + x + '"' + (x === v ? ' aria-current="page"' : '') + '>' + esc(L[x]) + '</a>';
    }).join('') + '</nav></div>';
  }
  function limpiar() { S.l = ''; S.w = ''; S.tocado = true; }
  /** T1245 · A quien ha entrado y juega, su liga ya elegida (con varias, la que antes juega), hasta que la cambie o la quite. Al salir, se quita. */
  function ponSuya() {
    if (S.tocado) return;
    var suyas = MIO.ligas(M);
    if (!S.suya || suyas.indexOf(S.suya) < 0) S.l = S.suya = suyas[0] || ''; // ya puesta, no salta sola de una a otra
  }
  function vieja() { return !!M.temporada && !!M.actual && M.temporada.ID !== M.actual.ID; }
  /** Las ligas que se ven con lo elegido; la de tu equipo, la primera. */
  function ligas() {
    var suya = miEquipo().map(function (id) { return M.entradaDe(M.equipo(id).ID_LIGA); });
    return M.ligas.filter(function (x) { return (!S.l || x.id === S.l) && (!S.w || String(M.diaDe(x)) === S.w); }).map(function (x, i) { return { x: x, w: (suya.indexOf(x.id) >= 0 ? 0 : 1000) + i }; })
      .sort(function (a, b) { return a.w - b.w; }).map(function (o) { return o.x; });
  }
  /** T1191 · El botón para elegir liga: dice lo que hay puesto y, al lado, la X que lo quita. Vale igual en todas las pestañas. */
  function elige() {
    var x = S.l && M.liga(S.l), t = [x ? x.nombre : S.w ? mayus(L.dias[+S.w]) : '', vieja() ? M.temporada.NOMBRE : ''].filter(Boolean).join(', ');
    return '<div class="elige"><button type="button" class="sel' + (t ? ' si' : '') + '" data-ligas aria-haspopup="dialog"><span>' + (t ? '<small>' + esc(L.liga) + ' </small>' : '') + esc(t || L.eligeLiga) + '</span>' + ico('baja') + '</button>' +
      (t ? '<button type="button" class="qui" data-limpia aria-label="' + esc(L.quitarFiltro) + '">' + ico('x') + '</button>' : '') + '</div>';
  }
  /** El título de la pestaña y el botón de la liga; claro: dentro de la página, cuando antes va tu próximo partido. */
  function enc(h, nivel, claro) {
    return '<div class="enc' + (claro ? ' claro' : ' oscuro') + '"><div class="' + (claro ? '' : 'w') + '"><h' + nivel + ' class="t3">' + esc(h) + '</h' + nivel + '>' + elige() + '</div></div>';
  }
  /** La hoja para elegir liga: tu liga, buscar un equipo y el cuadro de días y niveles. */
  function hojaLigas() {
    var Q = M.cuadroLigas(), n = Q.dias.length, f = 1, eqs = vieja() ? [] : miEquipo().slice(0, 3), hoy = S.l ? -1 : S.w ? +S.w : diaVisto();
    var celda = function (z, est) {
      return '<button type="button" class="cs"' + (est ? ' style="' + est + '"' : '') + ' data-l="' + esc(z.x.id) + '" aria-pressed="' + (z.x.id === S.l) + '" aria-label="' + esc(z.x.nombre + (z.pronto ? '. ' + L.pronto : '')) + '"' + (z.pronto ? ' disabled' : '') + '>' +
        (z.color ? '<i class="' + z.color + '"></i>' : '') + esc(z.texto) + [z.sede, z.pronto ? L.pronto : ''].filter(Boolean).map(function (t) { return '<small>' + esc(t) + '</small>'; }).join('') + '</button>';
    };
    var tit = function (b) { return esc(b.titulo) + (b.nota ? '<small>' + esc(b.nota) + '</small>' : ''); };
    var cab = Q.dias.map(function (d, i) {
      var t = M.trozos(d.fecha);
      return '<span class="banda' + (d.dia === hoy ? ' hoy' : '') + '" style="grid-column:' + (i + 1) + '"></span><button type="button" class="dc" style="grid-column:' + (i + 1) + '" data-w="' + d.dia + '" aria-pressed="' + (S.w === String(d.dia)) + '" aria-label="' + esc(di(L.todasDia, { DIA: L.dias[d.dia] })) + '">' +
        esc(mayus(n > 4 ? L.corto[d.dia] : L.dias[d.dia])) + '<small>' + (d.fecha ? t.n + ' ' + esc(t.m) : '') + '</small></button>';
    }).join('');
    var filas = Q.bloques.filter(function (b) { return b.filas.length; }).map(function (b) {
      f++;
      return '<h3 style="grid-row:' + f + '">' + tit(b) + '</h3>' + b.filas.map(function (r) { f++; return r.map(function (z, i) { return z ? celda(z, 'grid-column:' + (i + 1) + ';grid-row:' + f) : ''; }).join(''); }).join('');
    }).join('');
    var sueltas = Q.bloques.filter(function (b) { return b.sueltas.length; }).map(function (b) { return '<h3 class="com">' + tit(b) + '</h3><div class="sue">' + b.sueltas.map(function (z) { return celda(z); }).join('') + '</div>'; }).join('');
    return [L.eligeLiga, eqs.map(function (id) {
      var x = M.liga(M.equipo(id).ID_LIGA);
      return '<button type="button" class="tu" data-l="' + esc(x.id) + '">' + mini(id) + '<span><b>' + esc(juegaEn(id) ? L.tuLiga : L.yo.loSigues) + '</b>' + esc(di(L.con, { X: x.nombre, Y: M.nombre(id) })) + '</span></button>';
    }).join('') + (M.ligas.length ? '<label class="beq">' + ico('lupa') + '<input id="qe" type="search" autocomplete="off" placeholder="' + esc(L.buscaEquipo) + '" aria-label="' + esc(L.buscaEquipo) + '" aria-controls="res"></label><div class="res" id="res" aria-live="polite"></div>' : nada(L.sinLigas)) +
      '<div class="cdr">' + (n ? '<p class="ej">' + esc(Q.oro ? L.eligeNivel : L.eligeDia) + '</p><div class="tab" style="--n:' + n + '">' + cab + filas + '</div>' : '') + sueltas +
      '<button type="button" class="btn" data-todas>' + esc(L.verTodas) + '</button>' +
      (M.temporadas.length > 1 ? '<label class="tem">' + esc(L.temporadaF) + '<select id="ft">' + M.temporadas.map(function (t) { return '<option value="' + esc(t.ID) + '"' + (t.ID === M.temporada.ID ? ' selected' : '') + '>' + esc(t.NOMBRE) + '</option>'; }).join('') + '</select></label>' : '') + '</div>'];
  }
  /** El día de la semana que se está viendo en Partidos. */
  function diaVisto() {
    var f = vista().v === 'partidos' && S.d !== 'todo' ? S.d : '';
    return f ? new Date(+f.slice(0, 4), +f.slice(5, 7) - 1, +f.slice(8, 10)).getDay() : -1;
  }
  function abreLigas() { quitaHoja(); dialogo('ligas', hojaLigas()); }
  /** Lo elegido en la hoja: se cierra, se pinta y el foco vuelve a su botón. */
  function elegido() { S.hist = false; S.mas = 30; S.kopa = ''; pinta(true); var b = $('[data-ligas]'); if (b) b.focus({ preventScroll: true }); }
  function buscaLiga() {
    var q = document.getElementById('qe'), s = document.getElementById('res');
    if (!q || !s) return;
    var r = D.buscar(M, q.value), js = r.jugadoras.slice(0, r.equipos.length ? 3 : 6);
    HOJA.querySelector('.cdr').hidden = !!r.q;
    s.innerHTML = !r.q ? '' : r.equipos.slice(0, 6).map(function (e) {
      return '<button type="button" data-l="' + esc(M.entradaDe(M.equipo(e.id).ID_LIGA)) + '">' + mini(e.id) + '<span><b>' + esc(e.n) + '</b><small>' + esc((M.deQuien(e.id) ? M.deQuien(e.id) + ', ' : '') + M.liga(M.equipo(e.id).ID_LIGA).nombre) + '</small></span></button>';
    }).join('') + js.map(function (j) { return '<a href="#jugadora-' + esc(j.id) + '">' + mini(j.eqs[0], j.dorsales[0]) + '<span><b>' + esc(j.n) + '</b><small>' + esc(enLista(j.eqs.map(M.nombre))) + '</small></span></a>'; }).join('') ||
      '<p>' + esc(S.todas === 1 ? L.cargando + '…' : L.sinEseEquipo) + '</p>';
  }

  /* ---------- las pantallas ---------- */

  var V = {};

  var KON = 'M394.79 841.75H0V.26L309.79 0l-94.53 343.27L437.27.37h313.24S459.72 365.3 362.26 530.65s32.54 311.1 32.54 311.1Z', visto = false;
  /** La portada, recogida (T1191): el lema pintado, una camiseta que va cambiando de equipo y el buscador. */
  function portada(ps) {
    var ids = [];
    ps.forEach(function (p) { [p.ID_INSCRIPCION_LOCAL, p.ID_INSCRIPCION_VISITANTE].forEach(function (id) { if (id && ids.length < 6 && !ids.some(function (y) { return M.hex(y) === M.hex(id); })) ids.push(id); }); });
    var h = '<section class="port oscuro"><div class="fondo" aria-hidden="true"><svg viewBox="0 0 751 842"><path d="' + KON + '"/><circle cx="571.79" cy="664" r="178"/></svg></div><div class="w"><div class="hero"><h1 lang="en">Cool girls <i' + (visto ? '' : ' class="pinta"') + '>play football</i></h1>' +
      (ids.length > 1 ? '<button type="button" class="ros" data-ros aria-label="' + esc(L.otroEquipo) + '">' + ids.map(function (id) { return '<span>' + camiseta(id) + '<b>' + esc(M.nombre(id)) + '</b></span>'; }).join('') + '</button>' : '<div class="ros"><span class="p0">' + (ids[0] ? camiseta(ids[0]) + '<b>' + esc(M.nombre(ids[0])) + '</b>' : TELA.camiseta({})) + '</span></div>') +
      '</div>' + buscador(L.buscaInicio) + '</div></section>';
    visto = true;
    return h;
  }
  // La camiseta de la portada: cambia sola hasta que se toca; con «reducir movimiento», solo al tocar.
  var ros = 0, reloj = null;
  function gira(n) {
    var xs = m ? m.querySelectorAll('button.ros > span') : [];
    if (!xs.length) return;
    ros = (ros + n) % xs.length;
    [].forEach.call(xs, function (x, i) { var d = (i - ros + xs.length) % xs.length; x.className = d === 0 ? 'p0' : d === xs.length - 1 ? 'pm' : ''; });
  }
  function rueda() {
    gira(0);
    if (reloj === null) reloj = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : setInterval(function () { if (!document.hidden) gira(1); }, 2600);
  }

  /** Los partidos de un día, por liga: [{ x, ps }]. */
  function porLiga(ps, ls) { return ls.map(function (x) { return { x: x, ps: ps.filter(function (p) { return x.ids.indexOf(String(p.ID_LIGA)) >= 0; }) }; }).filter(function (o) { return o.ps.length; }); }
  /** Lo que dice de sí un partido dentro de su liga: en la Kopa y la fase final, su grupo o su ronda. */
  function ronda(p) { return p.CRUCE || p.FASE || M.liga(p.ID_LIGA).kopa ? M.jornada(p) : ''; }
  function jornadas(o) {
    return unicos(o.ps.filter(function (p) { return !p.ID_PARTIDO_ORIGEN && !p.FASE && !o.x.kopa; }).map(function (p) { return M.jornada(p); }).filter(Boolean)).join(', ') || (o.ps.every(function (p) { return p.ID_PARTIDO_ORIGEN; }) ? L.recuperacion : '');
  }
  /** Una liga dentro de una lista: su nombre, bien visible, y sus partidos (los max primeros). */
  function ligaEn(o, max) {
    var j = jornadas(o);
    return '<h3 class="lig">' + esc(o.x.nombre) + (j ? '<small>' + esc(j) + '</small>' : '') + '</h3>' + o.ps.slice(0, max || o.ps.length).map(function (q) { return partido(q, ronda(q)); }).join('');
  }
  function ligaDia(o) {
    var des = M.descansan(o.x.id, o.ps);
    return panel(o.x.nombre, pars(o.ps.map(function (p) { return partido(p, ronda(p)); })) + (des.length ? '<p class="ej">' + des.map(function (e) { return esc(di(L.descansa, { X: M.nombre(e) })); }).join('. ') + '.</p>' : ''), jornadas(o));
  }
  V.partidos = function () {
    var ls = ligas(), x, cab = function (t) { return pestanas('partidos') + portada(M.partidosLigas(M.ligas).filter(M.porJugar)) + loMio() + '<div class="w">' + enc(t, 2, true); };
    var ps = M.partidosLigas(ls), F = unicos(ps.map(function (q) { return q.FECHA; })), todo = S.d === 'todo', hoy = M.hoy;
    if (!F.length) return cab(L.partidos) + panel('', nada(!M.ligas.length ? L.sinLigas : S.w || S.l ? L.noHay : L.sinPartidos)) + '</div>' + juega(true);
    if (!todo && F.indexOf(S.d) < 0) S.d = F.filter(function (d) { return d >= (S.d > hoy ? S.d : hoy); })[0] || F.filter(function (d) { return d >= hoy; })[0] || F[F.length - 1];
    var delDia = function (d) { return ps.filter(function (q) { return q.FECHA === d; }); };
    var dia = function (d) {
      return panel(M.largo(d), '<div class="pars">' + porLiga(delDia(d), ls).map(function (o) { return ligaEn(o); }).join('') + '</div>');
    };
    var fut = F.filter(function (d) { return d >= hoy; }), pas = F.filter(function (d) { return d < hoy; }).reverse();
    x = '<div class="linea"><button type="button" data-d="todo" aria-pressed="' + todo + '">' + esc(L.todo) + '</button><div class="dias" role="group" aria-label="' + esc(L.dia) + '">' + F.map(function (d) {
      var t = M.trozos(d);
      return '<button type="button" data-d="' + d + '"' + (d < hoy ? ' class="ju"' : '') + ' aria-pressed="' + (d === S.d) + '" aria-label="' + esc(M.largo(d)) + '">' + esc(mayus(t.s)) + ' <b>' + t.n + '</b> ' + esc(t.m) + '</button>';
    }).join('') + '</div></div>';
    if (todo) x += fut.map(dia).join('') + (!pas.length ? '' : S.pas || !fut.length ? '<h2 class="h">' + esc(L.yaJugados) + '</h2>' + pas.map(dia).join('') : '<button type="button" class="btn sep" data-pas>' + esc(L.verJugados) + '</button>');
    else { var hoyPs = delDia(S.d); x += '<div class="dos">' + porLiga(hoyPs, ls).map(ligaDia).join('') + '</div>'; }
    return cab(todo ? L.todosPartidos : M.largo(S.d)) + x + '</div>' + juega(true);
  };

  /* ---------- clasificación ---------- */

  function racha(r, letras) {
    if (!r) return '';
    var xs = r.slice(-5).split('');
    return '<span class="racha" role="img" aria-label="' + esc(L.ultimos + ': ' + xs.map(function (x) { return L[x]; }).join(', ')) + '">' + xs.map(function (x) { return letras ? '<i class="r' + x + '">' + L.letras[x] + '</i>' : '<i class="k' + x + '"></i>'; }).join('') + '</span>';
  }
  function lider(idL) {
    var t = M.tabla(idL).filter(function (e) { return !e.baja; }), a = t[0], b = t[1];
    if (!a || !a.pj) return '';
    return '<a class="lider" href="#equipo-' + esc(a.id) + '"><span><small>' + esc(L.vaPrimero) + '</small><b>' + esc(M.nombre(a.id)) + '</b>' + (b ? '<small>' + esc(a.pts > b.pts ? di(L.porDelante, { N: a.pts - b.pts, X: M.nombre(b.id) }) : di(L.empatado, { X: M.nombre(b.id) })) + '</small>' : '') + '</span><span class="cm">' + camiseta(a.id) + '</span></a>';
  }
  /** La tabla de una liga (o de un grupo). o: { cerca (las 5 filas de alrededor de un equipo), corta (sin G, E, P ni goles) }. */
  function tabla(idL, o) {
    o = o || {};
    var t = M.tabla(idL), max = Math.max.apply(null, [1].concat(t.map(function (e) { return e.pts; }))), f = t, th = L.th, thl = L.thl;
    if (!t.length) return nada(L.sinEquipos);
    if (o.cerca) { var y = t.map(function (e) { return e.id; }).indexOf(String(o.cerca)), a = Math.max(0, Math.min(y - 2, t.length - 5)); f = t.slice(a, a + 5); }
    var corta = o.cerca || o.corta, cab = function (k, c) { return '<th scope="col"' + (c ? ' class="' + c + '"' : '') + '><abbr title="' + esc(thl[k]) + '">' + esc(th[k]) + '</abbr></th>'; };
    return '<table class="' + (corta ? 'corta' : '') + (o.cerca ? '' : ' carrera') + '"><thead><tr><th scope="col"><span class="oculto">' + esc(L.puesto) + '</span></th><th scope="col">' + esc(th.eq) + '</th>' + cab('pj') + (corta ? '' : ['g', 'e', 'p', 'gf', 'gc'].map(function (k) { return cab(k, 'op'); }).join('')) + cab('dif') + cab('pts') + '</tr></thead><tbody>' +
      f.map(function (e) {
        var suyo = o.cerca ? e.id === String(o.cerca) : esMio(e.id), c = M.hex(e.id), claro = !c || /^#(f[0-9a-f]){3}$/i.test(c);
        return '<tr' + (suyo ? ' class="mio"' : '') + (o.cerca ? '' : ' style="--p:' + Math.round(e.pts / max * 100) + '%;--c:' + (claro ? 'var(--color-sobre-menu)' : c) + '"') + '><td>' + (e.baja ? '–' : e.pos) + '</td>' +
          '<td><a href="#equipo-' + esc(e.id) + '">' + mini(e.id) + '<span>' + nombre(e.id) + (e.baja ? '<small>' + esc(L.baja) + '</small>' : '') + (o.cerca ? '' : racha(e.racha)) + '</span></a></td><td>' + e.pj + '</td>' +
          (corta ? '' : [e.pg, e.pe, e.pp, e.gf, e.gc].map(function (n) { return '<td class="op">' + n + '</td>'; }).join('')) + '<td>' + (e.dg > 0 ? '+' : e.dg < 0 ? '−' : '') + Math.abs(e.dg) + '</td><td class="pt">' + e.pts + '</td></tr>';
      }).join('') + '</tbody></table>';
  }
  function leyenda() {
    var p = function (x) { return '<span class="racha" aria-hidden="true"><i class="k' + x + '"></i></span>'; };
    return '<p class="ej ley">' + di(esc(L.leyenda), { G: p('G'), E: p('E'), P: p('P') }) + '</p>';
  }
  function campeonas(idL) {
    return M.campeonas(idL).map(function (c) {
      return '<a class="lider" href="#equipo-' + esc(c.id) + '"><span><small>' + esc((c.consolacion ? L.ganaCons : L.campeona)) + '</small><b>' + nombre(c.id) + '</b></span><span class="cm">' + camiseta(c.id) + '</span></a>';
    }).join('');
  }
  function segmento(v, xs) {
    return '<div class="linea seg" role="group">' + xs.map(function (x) { return '<button type="button" data-kopa="' + x[0] + '" aria-pressed="' + (v === x[0]) + '">' + esc(x[1]) + '</button>'; }).join('') + '</div>';
  }
  /** T0312 · La Supercopa es solo su cuadro: no tiene grupos. */
  function soloCuadro(x) { return x.comp.TIPO === 'Supercopa'; }
  /** La Kopa entera: el cuadro (cada ronda con su día) o los grupos y la clasificación conjunta de cada día, que dice quién pasa. */
  function kopa(x) {
    var Q = M.kopa(x.id), solo = soloCuadro(x), v = solo ? 'cuadro' : S.kopa || (Q.dias.length && Q.dias.every(function (d) { return d.acabado; }) ? 'cuadro' : 'grupos'), h = '<h2 class="h">' + esc(x.nombre) + '</h2>' + (solo ? '' : segmento(v, [['grupos', L.grupos], ['cuadro', L.cuadro]]));
    if (v === 'cuadro') {
      var cam = campeonas(x.id), cu = M.cuadro(x.id);
      if (!cu.length) return h + panel('', nada(L.sinCuadro));
      return h + (cam ? panel('', cam, '', 'camp') : '') + cu.map(function (f) {
        var d = f.dia ? mayus(M.diaDicho(f.dia)) : '';
        return panel(solo ? '' : f.fase === 'Consolación' ? (d ? di(L.diaCons, { DIA: d }) : L.consolacion) : d ? di(L.hastaSemis, { DIA: d }) : L.faseFinal, '<div class="cuadro">' + f.rondas.map(function (r) {
          var fs = unicos(r.ps.map(function (p) { return p.FECHA ? M.corto(p.FECHA) : L.sinFecha; }));
          return '<div><h3 class="fe">' + esc(M.ronda(r.ronda, r.ps.length > 1)) + '<small>' + esc(fs.join(', ')) + '</small></h3>' + r.ps.map(function (p) { return cruce(p, solo && fs.length > 1); }).join('') + '</div>';
        }).join('') + '</div>');
      }).join('');
    }
    if (!Q.dias.length) return h + panel('', nada(L.sinGrupos));
    return h + Q.dias.map(function (d) {
      var dia = Q.dias.length > 1 ? mayus(d.nombre) : '';
      return (dia ? '<h2 class="h h3">' + esc(dia) + '</h2>' : '') + '<div class="dos">' + d.grupos.map(function (g) { return panel(M.grupo(g.ID), tabla(g.ID, { corta: true })); }).join('') + '</div>' + conjunta(Q, d);
    }).join('');
  }
  function conjunta(Q, d) {
    if (!d.conjunta.length) return '';
    var dec = function (v) { var x = D.num(v); return isFinite(x) ? (Math.round(x * 100) / 100).toFixed(2).replace(/\.00$/, '').replace('.', idioma === 'en' ? '.' : ',') : '–'; };
    return panel(Q.dias.length > 1 ? di(L.conjuntaDe, { DIA: d.nombre }) : L.conjunta, (d.acabado ? '' : '<p class="ej arr">' + esc(L.gruposHoy) + '</p>') + '<table class="conj"><thead><tr><th scope="col"><span class="oculto">' + esc(L.puesto) + '</span></th><th scope="col">' + esc(L.th.eq) + '</th><th scope="col" class="op">' + esc(L.th.grupo) + '</th><th scope="col"><abbr title="' + esc(L.thl.ptspj) + '">' + esc(L.th.ptspj) + '</abbr></th><th></th></tr></thead><tbody>' +
      d.conjunta.map(function (x) {
        var id = String(x.ID_INSCRIPCION_EQUIPO), baja = x.BAJA === true || x.BAJA === 'true', pasa = d.s.indexOf(id) >= 0, con = Q.f.consolacion && d.z.indexOf(id) >= 0;
        return '<tr' + (esMio(id) ? ' class="mio"' : '') + '><td>' + (baja ? '–' : D.num(x.ORDEN)) + '</td><td><a href="#equipo-' + esc(id) + '">' + mini(id) + '<span>' + nombre(id) + '</span></a></td><td class="op">' + (baja ? esc(L.baja) : M.ord(D.num(x.PUESTO))) + '</td><td class="pt">' + dec(x.PTS_PARTIDO) + '</td>' +
          '<td>' + (baja ? '' : pasa ? '<span class="pasa">' + esc(L.pasa) + '</span>' : con ? '<small>' + esc(L.consolacion) + '</small>' : '') + '</td></tr>';
      }).join('') + '</tbody></table>');
  }
  /** Un cruce del cuadro: los dos equipos, uno encima del otro, con sus goles. */
  function cruce(p, conDia) {
    var g = M.gana(p).lado, l = function (k) {
      var x = M.lado(p, k), n = M.conMarcador(p) ? D.num(k === 'l' ? p.GOLES_LOCAL : p.GOLES_VISITANTE) : '';
      return '<span class="' + (!x.id ? 'hueco' : g === k ? 'gana' : g ? 'pierde' : '') + '">' + (x.id ? mini(x.id) + '<span>' + esc(M.nombre(x.id)) + '</span>' : '<span>' + esc(x.txt) + (x.hoy ? '<small>' + esc(di(L.hoySeria, { X: M.nombre(x.hoy) })) + '</small>' : '') + '</span>') + '<b>' + n + '</b></span>';
    }, pie = p.ESTADO === 'Libre' ? L.pasaSin : M.penaltis(p) || M.aviso(p) || (M.porJugar(p) ? (conDia ? M.corto(p.FECHA) + ', ' : '') + M.hora(p) + (M.campo(p) ? ', ' + M.campo(p) : '') : '');
    return '<a class="cruce" href="#partido-' + esc(p.ID) + '">' + l('l') + l('v') + (pie ? '<small>' + esc(pie) + '</small>' : '') + '</a>';
  }
  function faseFinal(x) {
    var f = M.faseFinal(x.id);
    if (!f) return '';
    return panel(L.faseFinal, (f.hoy ? '<p class="ej arr">' + esc(L.acabaraHoy) + '</p>' : '') + '<div class="pars">' + f.bloques.map(function (b) {
      return '<h3 class="fe">' + esc(M.nivel(/^Bloque \d/.test(b.fase) ? di(L.bloque, { N: b.fase.slice(7) }) : b.fase)) + '</h3>' + b.ps.map(function (p) { return partido(p, M.ronda(p.RONDA) + (p.FECHA ? ', ' + M.corto(p.FECHA) : '')); }).join('');
    }).join('') + '</div>');
  }
  /** Tu equipo, si juega en esta liga. */
  function suyoEn(x) { return miEquipo().filter(function (id) { return M.entradaDe(M.equipo(id).ID_LIGA) === x.id; })[0] || ''; }
  V.clasificacion = function () {
    var ls = ligas(), una = ls.length === 1 && ls[0], h = pestanas('clasificacion') + enc(L.clasificacion, 1) + '<div class="w">', jugado = function (x) { return M.tabla(x.id).some(function (e) { return e.pj; }); };
    if (!ls.length) return h + panel('', nada(M.ligas.length ? L.noHay : L.sinLigas)) + '</div>';
    if (una && una.kopa) { var k = kopa(una); return h + k + (/class="racha"/.test(k) ? leyenda() : '') + aplazar(una) + '</div>'; }
    if (una) {
      if (una.copa) return h + panel(una.nombre, campeonas(una.id) + nada(L.sinClas), M.nombreComp(una.comp)) + '</div>';
      var t = M.tabla(una.id);
      return h + panel(una.nombre, (campeonas(una.id) || lider(una.id)) + (jugado(una) || !t.length ? '' : nada(L.nadaJugado)) + tabla(una.id) + enlaceEq(suyoEn(una), 'clasificacion'), M.nombreComp(una.comp)) + faseFinal(una) + (t.length ? leyenda() + '<p class="ej">' + esc(L.reglas + (t.some(function (e) { return e.provisional && !e.baja; }) ? ' ' + L.provisional : '') + (t.some(function (e) { return e.baja; }) ? ' ' + L.bajas : '')) + '</p>' : '') + aplazar(una) + '</div>';
    }
    return h + '<div class="dos">' + ls.map(function (x) {
      if (x.kopa) return panel(x.nombre, campeonas(x.id) + '<div class="fila">' + (soloCuadro(x) ? '' : '<button type="button" class="btn" data-cl="' + esc(x.id) + '" data-kopa="grupos">' + esc(L.grupos) + '</button>') + '<button type="button" class="btn" data-cl="' + esc(x.id) + '" data-kopa="cuadro">' + esc(L.cuadro) + '</button></div>');
      if (x.copa) return panel(x.nombre, campeonas(x.id) + nada(L.sinClas));
      return panel(x.nombre, lider(x.id) + (jugado(x) || !M.tabla(x.id).length ? '' : nada(L.nadaJugado)) + tabla(x.id, { corta: true }) + (M.tabla(x.id).length ? fin('data-cl="' + esc(x.id) + '"', L.verGEP) + enlaceEq(suyoEn(x), 'clasificacion') : ''));
    }).join('') + '</div>' + leyenda() + '</div>';
  };

  /* ---------- goleadoras ---------- */

  /** El nombre de una jugadora o, mientras llega, su hueco. */
  function nomJug(ij) { var n = M.nombreJugadora(ij); return n ? esc(n) : '<span class="esq" aria-label="' + esc(L.cargando) + '"></span>'; }
  function enlaceJug(e, ij) { return '#jugadora-' + esc(e) + '-' + esc(ij); }
  V.goleadoras = function () {
    var ls = ligas(), ids = S.hist ? unicos(M.gole.map(function (g) { return String(g.ID_LIGA); })) : [].concat.apply([], ls.map(function (x) { return x.ids; }));
    var rk = M.goleadoras(ids).filter(function (x) { return x.goles; }), una = ls.length === 1, r = M.resumen(ids);
    var pos = function (x) { return 1 + rk.filter(function (y) { return y.goles > x.goles; }).length; }, eqs = function (x) { return unicos(x.equipos.map(M.nombre)).join(', '); }, de = function (x) { return x.equipos[x.equipos.length - 1]; };
    var dorsalDe = function (j) { var f = M.jugadora(j.ijs[0]); return String(f && f.DORSAL || ''); };
    var q = S.hist ? L.historico : una ? ls[0].nombre : S.w ? mayus(di(L.todasDia, { DIA: L.dias[+S.w] })) : L.todasLigas;
    faltan(rk.slice(0, S.mas).map(function (x) { return x.ijs[0]; }));
    var x = !rk.length ? nada(L.sinGoles) : '<div class="podio">' + rk.slice(0, 3).map(function (j) {
      return '<a href="' + enlaceJug(de(j), j.ijs[0]) + '">' + camiseta(de(j), dorsalDe(j)) + '<strong>' + j.goles + '</strong><small>' + esc(goles(j.goles)) + '</small><b>' + nomJug(j.ijs[0]) + '</b><small>' + esc(eqs(j)) + '</small></a>';
    }).join('') + '</div>' + (rk.length > 3 ? '<table><thead><tr><th scope="col"><span class="oculto">' + esc(L.puesto) + '</span></th><th scope="col">' + esc(L.th.jug) + '</th><th scope="col">' + esc(L.th.goles) + '</th></tr></thead><tbody>' + rk.slice(3, S.mas).map(function (j) {
      return '<tr><td>' + pos(j) + '</td><td><a href="' + enlaceJug(de(j), j.ijs[0]) + '">' + mini(de(j), dorsalDe(j)) + '<span>' + nomJug(j.ijs[0]) + '<small>' + esc(eqs(j)) + '</small></span></a></td><td class="pt">' + j.goles + '</td></tr>';
    }).join('') + '</tbody></table>' : '');
    if (r.jugados && r.goles) x += '<p class="ej">' + esc(di(L.resumenGoles, { G: r.goles, P: r.jugados, M: String(r.media).replace('.', idioma === 'en' ? '.' : ',') })) + '</p>';
    if (rk.length > S.mas) x += fin('data-mas', L.mas, 'baja');
    if (S.hist || (M.temporadas.length > 1 && M.gole.length)) x += fin('data-hist', S.hist ? L.verTemporada : L.verHistorico);
    if (!S.hist) x += enlaceEq(miEquipo().filter(function (id) { return ls.some(function (l) { return l.id === M.entradaDe(M.equipo(id).ID_LIGA); }); })[0], 'goleadoras');
    return pestanas('goleadoras') + enc(L.goleadoras, 1) + '<div class="w">' + panel(q, x) + '</div>';
  };

  /* ---------- equipo ---------- */

  function suTemporada(id) {
    var t = M.fila(id), l = M.liga(M.equipo(id).ID_LIGA);
    if (!t || !t.pj || !l || l.copa) return '';
    var n = function (x) { return di(L.porPartido, { N: (x / t.pj).toFixed(1).replace('.', idioma === 'en' ? '.' : ',') }); }, s = function (v, c, x) { return v ? '<div class="' + c + '" style="flex:' + v + '"><b>' + v + '</b> ' + esc(di(x, { N: v })) + '</div>' : ''; };
    var g = M.golesDe(id), mx = Object.keys(g).sort(function (a, b) { return g[b] - g[a]; })[0];
    return panel(L.temporada, '<div class="gep">' + s(t.pg, 'g', L.ganados) + s(t.pe, 'e', L.empates) + s(t.pp, 'p', L.perdidos) + '</div><dl class="nums"><div><dt>' + esc(L.aFavor) + '</dt><dd>' + t.gf + '</dd><small>' + esc(n(t.gf)) + '</small></div><div><dt>' + esc(L.enContra) + '</dt><dd>' + t.gc + '</dd><small>' + esc(n(t.gc)) + '</small></div>' +
      (mx && g[mx] ? '<div><dt>' + esc(L.maxima) + '</dt><dd class="tx">' + nomJug(mx) + '</dd><small>' + g[mx] + ' ' + esc(goles(g[mx])) + '</small></div>' : '') + '</dl>');
  }
  /** Guardar un equipo: en su cuenta si ha entrado; si no, en este móvil. Uno dado de baja solo se puede quitar. */
  function botonGuardar(id) {
    var c = M.club(id), si = guardados().indexOf(c) >= 0;
    if (MIO.viendo() || juegaEn(id) || (MIO.dentro() && !MIO.sigue()) || (!si && M.equipo(id).ESTADO === 'Baja')) return '';
    return '<button type="button" class="btn guardar" ' + (MIO.sigue() ? 'data-sigue' : 'data-seg') + '="' + esc(c) + '" aria-pressed="' + si + '">' + ico('gua') + esc(si ? L.yo.siguiendo : L.yo.seguir) + '</button>';
  }
  /** Sus partidos, siempre contra quién: los siguientes o los ya jugados. */
  function susPartidos(id, ids, fut, u) {
    var propia = function (x) { return fila(x, deEste(x, ids), [ids.length > 1 && deEste(x, ids) !== ids[0] ? M.liga(x.ID_LIGA).nombre : '', marcaste(x.ID)].filter(Boolean).join('. ')); };
    var ya = !fut.length || (S.ya === id && u.length > 0), n = S.res === id ? u.length : 5;
    var b = function (k, t) { return '<button type="button" data-ya="' + k + '" aria-pressed="' + (ya === !!k) + '">' + esc(t) + '</button>'; };
    return panel(di(L.losPartidos, { X: M.nombre(id) }), !fut.length && !u.length ? nada(L.sinJugados) : (fut.length && u.length ? '<div class="cuales" role="group">' + b('', L.siguientes) + b(id, L.yaJugados) + '</div>' : '') +
      pars((ya ? u.slice(0, n) : fut).map(propia)) + (!ya ? calEquipo(ids, fut) : u.length > n ? fin('data-res="' + esc(id) + '"', di(L.verResultados, { N: u.length }), 'baja') : ''), '', 'delequipo');
  }
  V.equipo = function (id, ij) {
    var e = M.equipo(id), l = e && M.liga(e.ID_LIGA);
    if (!e || !l) return (MIO.equipo(id) && MIO.htmlSinWeb(String(id), MIO.d(), M, L)) || noEsta();
    var f = M.fila(id), t = M.tabla(e.ID_LIGA).filter(function (x) { return !x.baja; }), ids = deUno(id), ps = M.partidosDe(ids), fut = ps.filter(M.porJugar), p = fut[0], u = ps.filter(function (x) { return !M.porJugar(x); }).reverse(), dentro = juegaEn(id);
    var pos = M.puesto(id), comp = e.ESTADO === 'Baja' ? '' : enlaceEq(id, '', 'btn'), botones = botonGuardar(id) + comp.replace(/>[^<]*</, '>' + ico('comp') + esc(L.compartir) + '<');
    var dice = [dentro ? L.esTuEquipo : '', M.deQuien(id) ? di(L.juegaDe, { X: M.deQuien(id) }) : '', l.nombre + (l.kopa && e.ID_LIGA !== l.id ? ', ' + M.grupo(e.ID_LIGA) : '') + '.', pos ? di(L.va, { P: M.ord(pos), N: t.length, PTS: di(L.puntos, { N: f.pts }) }) : '', e.ESTADO === 'Baja' ? L.baja + '.' : ''];
    return pestanas('') + '<section class="cabeq oscuro"><div class="w"><div class="feq"><div><h1>' + esc(M.nombre(id)) + '</h1>' + dice.filter(Boolean).map(function (x) { return '<p>' + esc(x) + '</p>'; }).join('') + '</div><div class="cm">' + camiseta(id) + '</div></div>' + (botones ? '<div class="acc">' + botones + '</div>' : '') + '</div></section><div class="w">' +
      invita(M.club(id)) + (p ? tarjetaProximo(p, deEste(p, ids), L.proximo, ' ac') : '') + (dentro ? MIO.htmlDentro(String(id), MIO.d(), M, L) : '') +
      '<div class="dos"><div>' + susPartidos(String(id), ids, fut, u) + '</div><div>' + suTemporada(id) +
      ids.map(function (i) {
        var suya = M.equipo(i), li = M.liga(suya.ID_LIGA);
        return li.copa || !M.tabla(suya.ID_LIGA).some(function (x) { return !x.baja; }) ? '' : panel(li.kopa ? M.grupo(suya.ID_LIGA) : L.clasificacion, tabla(suya.ID_LIGA, { cerca: i }) + fin('data-cl="' + esc(li.id) + '" data-kopa="grupos"', L.verEntera), ids.length > 1 ? li.nombre : '');
      }).join('') + '</div></div>' + (dentro || e.ESTADO === 'Baja' ? '' : aplazar(l)) + perchero(id, ij) + '</div>';
  };

  /* ---------- la ficha de una jugadora (T1239) ---------- */

  function enLista(xs) { return xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' ' + L.yo.y + ' ' + xs[xs.length - 1]; }
  /** Su ID (J…): el del enlace o, si viene de un gol, el de esa inscripción (cuando ya se ha leído). */
  function quienEs(x) { var j = x.ij && M.jugadora(x.ij); return x.id || (j && String(j.JUGADORA || '')) || ''; }
  V.jugadora = function (id, ij, x) {
    var j = quienEs(x), n = j && M.nombreDe(j), e = S.fichas[x.id || x.ij];
    if (e === 'fallo') return pestanas('') + '<div class="w"><section class="panel" role="alert"><p>' + esc(L.sinLeer) + '</p><button type="button" class="btn sep" data-otra-ficha>' + esc(L.reintentar) + '</button></section></div>';
    if (e !== 'leida') return pestanas('') + MIO.htmlEspera(L);
    if (!n) return pestanas('') + '<div class="w"><section class="panel"><h1 class="t3">' + esc(L.jug.noEsta) + '</h1><p>' + esc(L.jug.noEstaTxt) + '</p><a class="btn sep" href="#partidos">' + esc(L.irPartidos) + '</a></section></div>';
    var h = JU.historia(JU.dePublico(T.filas('HISTORIAL_JUGADORAS'), j), M), t = h.temporadas[0];
    // T1257 · Lo que busca quien llega ahí: cuándo juega su equipo (con varios, el que antes juega).
    var ids = t && t.ahora ? [].concat.apply([], t.equipos.map(function (q) { return M.inscripciones(q.club); })) : [], p = ids.length && M.proximo(ids), id0 = p && deEste(p, ids);
    return pestanas('') + JU.htmlFicha(h, L, { nombre: n, camiseta: camiseta, mini: mini, proximo: p ? tarjetaProximo(p, id0, di(L.suProximo, { X: M.nombre(id0) }), '', true) : '' });
  };
  function leerFicha(x) {
    var k = x.id || x.ij, va = function (r) { return function () { S.fichas[k] = r; alDia(); }; };
    if (S.fichas[k]) return;
    S.fichas[k] = 'leyendo';
    (x.id ? parte('NOMBRES_JUGADORAS', 'ID', [x.id]) : leerJugadoras('ID', [x.ij])).then(function () {
      modelo();
      var j = quienEs(x);
      return j ? parte('HISTORIAL_JUGADORAS', 'ID_JUGADORA', [j]) : null;
    }).then(va('leida'), va('fallo'));
  }

  // El perchero: las camisetas de la plantilla cuelgan de la barra; la elegida, de frente, y su jugadora al lado.
  // T1238 · Se abre por la capitana, con su brazalete; sin capitana, por la del centro.
  var GANCHO = '<svg class="gan" viewBox="0 0 560 100" aria-hidden="true"><path d="M262 36a19 19 0 1 1 27 17c-6 4-9 8-9 16v20M280 84L170 130M280 84L390 130"/></svg>';
  function perchero(id, ij) {
    var js = M.plantilla(id), llega = !S.leidas[id] && !js.length;
    if (llega) return panel(L.plantilla, '<div class="esq esq-perchero" role="status" aria-label="' + esc(L.cargando) + '"></div>', '', 'perch');
    if (!js.length) return panel(L.plantilla, nada(L.sinPlantilla));
    var k = js.map(function (j) { return j.ID; }).indexOf(String(ij || ''));
    if (k < 0) k = js.map(function (j) { return j.CAPITANA; }).indexOf(true);
    R = { js: js, id: id, k: -1, ini: k < 0 ? Math.floor(js.length / 2) : k, goles: M.golesDe(id) };
    var quien = function (j) { return esc((M.nombreJugadora(j.ID) || '') + ', ' + (j.DORSAL ? di(L.dorsal, { N: j.DORSAL }) : L.sinDorsal) + (j.CAPITANA ? ', ' + L.yo.capitana : '')); };
    return '<section class="panel perch" id="plantilla"><div class="tit"><h2>' + esc(L.plantilla) + '</h2><small>' + esc(di(L.nJug, { N: js.length })) + '</small></div><div class="pdos"><div class="rk"><div class="rack" tabindex="0" role="group" aria-label="' + esc(L.camisetas) + '"><div class="barra"></div>' +
      js.map(function (j, n) { return '<button type="button" class="perc" tabindex="-1" data-k="' + n + '" aria-label="' + quien(j) + '"><span>' + GANCHO + camiseta(id, j.DORSAL, j.CAPITANA) + '</span></button>'; }).join('') +
      '</div><button type="button" class="fle iz" data-mueve="-1" aria-label="' + esc(L.anterior) + '">' + ico('atras') + '</button><button type="button" class="fle de" data-mueve="1" aria-label="' + esc(L.siguiente) + '">' + ico('sig') + '</button></div><div class="fj" aria-live="polite"></div></div></section>';
  }
  /** Lo que sabemos de una jugadora: su dorsal, si es la capitana (T1238) y, si las actas dicen quién marca, sus goles. */
  function fichaJug(j) {
    var g = R.goles[j.ID] || 0, l = M.liga(M.equipo(R.id).ID_LIGA), h = '<p class="dn">' + esc((j.DORSAL ? di(L.dorsal, { N: j.DORSAL }) : L.sinDorsal) + (j.CAPITANA ? ', ' + L.yo.capitana.toLowerCase() : '')) + '</p><h3>' + nomJug(j.ID) + '</h3>', t = [];
    if (g) {
      h += '<dl><div><dt>' + esc(mayus(goles(g))) + '</dt><dd>' + g + '</dd></div></dl>';
      var n = 1 + M.goleadoras(l.ids).filter(function (x) { return x.goles > g; }).length;
      if (n <= 10) t.push(di(L.goleadoraN, { N: M.ord(n, true) }));
    }
    return h + (t.length ? '<p>' + esc(t.join(' ')) + '</p>' : '') + (M.nombreJugadora(j.ID) ? '<a class="btn sep" href="#jugadora-' + esc(j.JUGADORA) + '">' + esc(L.jug.verFicha) + '</a>' : '');
  }
  function cuelga(k) {
    var r = $('.rack');
    if (!r || !R) return;
    k = Math.max(0, Math.min(R.js.length - 1, k));
    var cambia = R.k >= 0 && k !== R.k, nuevo = R.k < 0, w = r.querySelector('.perc').offsetWidth;
    R.k = k;
    [].forEach.call(r.querySelectorAll('.perc'), function (b, n) {
      var o = n - k, a = Math.abs(o), s = o < 0 ? -1 : 1;
      b.style.zIndex = 50 - a;
      b.style.transform = 'translateX(' + (o ? s * (w * .58 + (a - 1) * w * .17) : 0) + 'px) rotateY(' + (o ? -s * 64 : 0) + 'deg)';
      b.classList.toggle('on', !o);
      if (!o && cambia) { var q = b.firstChild; q.classList.remove('mece'); void q.offsetWidth; q.classList.add('mece'); }
    });
    if (nuevo) { void r.offsetWidth; r.classList.add('listo'); }
    $('.fj').innerHTML = fichaJug(R.js[k]);
    ajusta($('.fj'));
    $('[data-mueve="-1"]').disabled = !k;
    $('[data-mueve="1"]').disabled = k === R.js.length - 1;
  }

  /* ---------- partido ---------- */

  function quienMarco(p) {
    if (p.ESTADO !== 'Jugado' || !M.conMarcador(p)) return '';
    var A = M.goles(p, p.ID_INSCRIPCION_LOCAL), B = M.goles(p, p.ID_INSCRIPCION_VISITANTE), con = A.concat(B).filter(function (g) { return g.jugadora; }), hubo = D.num(p.GOLES_LOCAL) + D.num(p.GOLES_VISITANTE);
    if (!hubo) return '';
    // Los goles cargados de antes no dicen de quién son: sin ninguna jugadora ni gol especial, se dice y ya está.
    if (!con.length && !A.concat(B).some(function (g) { return g.tipo === 'puntualidad'; })) return panel(L.quienMarco, nada(L.noDice));
    faltan(con.map(function (g) { return g.jugadora; }));
    var col = function (gs, id) {
      return '<div><h3 class="fe">' + mini(id) + esc(M.nombre(id)) + '</h3>' + (gs.length ? '<ul>' + gs.map(function (g) {
        var j = g.jugadora && M.jugadora(g.jugadora);
        return '<li>' + (g.jugadora ? '<a href="' + enlaceJug(id, g.jugadora) + '"><b>' + esc(j && j.DORSAL || '–') + '</b> ' + nomJug(g.jugadora) + '</a>' : '<span>' + esc(g.tipo === 'puntualidad' ? L.puntualidad : L.enPropia) + '</span>') + (g.goles > 1 ? '<b>×' + g.goles + '</b>' : '') + '</li>';
      }).join('') + '</ul>' : nada(L.sinGolesP)) + '</div>';
    };
    return panel(L.quienMarco, '<div class="marcan">' + col(A, p.ID_INSCRIPCION_LOCAL) + col(B, p.ID_INSCRIPCION_VISITANTE) + '</div>');
  }
  /* ---------- las hojas de un partido: la pista y compartir (T1179) ---------- */

  // El plano del colegio (T1140), en su hoja: { suya (la pista del partido), e (el dibujo) }.
  var PLN = null, HOJA = null, atras = false; // atras: la hoja se abrió desde la ficha, así que cerrarla es volver atrás
  function nomPista(x) { return di(L.plano.pista, { P: x }); }
  /** Las cuatro pistas en pequeño, con la suya encendida. */
  function mapita(suya) {
    var P = window.KN_PLANO, a = 35 * Math.PI / 180;
    var g = Object.keys(P.CUAL).map(function (n) { return [n, P.PISTAS[P.CUAL[n]].p.map(function (q) { return [q[0] * Math.cos(a) + q[1] * Math.sin(a), (q[0] * Math.sin(a) - q[1] * Math.cos(a)) * 0.8]; })]; });
    var xs = [], ys = [];
    g.forEach(function (x) { x[1].forEach(function (q) { xs.push(q[0]); ys.push(q[1]); }); });
    var x0 = Math.min.apply(null, xs) - 3, y0 = Math.min.apply(null, ys) - 3;
    return '<svg class="mapita" viewBox="' + [x0, y0, Math.max.apply(null, xs) + 3 - x0, Math.max.apply(null, ys) + 3 - y0].map(function (n) { return n.toFixed(1); }).join(' ') + '" aria-hidden="true">' +
      g.map(function (x) { return '<polygon' + (x[0] === suya ? ' class="si"' : '') + ' points="' + x[1].map(function (q) { return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' ') + '"/>'; }).join('') + '</svg>';
  }
  function hojaPista(p) {
    var x = window.KN_PLANO ? M.pista(p) : '', i = M.instalacion(p);
    return x && [nomPista(x), '<p class="dp">' + esc(L.plano.colegio) + '</p><div class="plano"></div><button type="button" class="btn" data-otra hidden>' + esc(di(L.plano.volver, { P: x })) + '</button>' +
      (i && i.mapa ? '<a class="btn" href="' + esc(i.mapa) + '" target="_blank" rel="noopener">' + ico('ir') + esc(L.comoLlegar) + '</a>' : '') + '<p class="dp suelos">' + esc(L.plano.suelos) + '</p><a class="osm" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">' + esc(L.plano.de) + '</a>'];
  }
  /** Enseña una pista: la suya o, para situarse, la que se toque; el botón devuelve a la suya. */
  function verPista(x) {
    HOJA.querySelector('h2').textContent = nomPista(x);
    HOJA.querySelector('[data-otra]').hidden = x === PLN.suya;
    PLN.e.pon(x);
  }
  function direccion(p) { return location.href.split('#')[0].split('?')[0] + '#partido-' + p.ID; }
  /** T1257 · La que se manda: pasa por la página de su liga, que es la que tiene miniatura en WhatsApp (direcciones.js). */
  function enlaceDe(p) {
    var D = window.DIRECCIONES, x = ligasDeAhora(), l = x.ligas.filter(function (y) { return String(y.ID) === String(p.ID_LIGA); })[0];
    return D && D.enlacePartido ? D.enlacePartido(l ? D.claveLiga(l, x.com[l.ID_COMPETICION], x.ligas) : '', p.ID) : direccion(p);
  }
  function suyo(p) { return [p.ID_INSCRIPCION_LOCAL, p.ID_INSCRIPCION_VISITANTE].filter(esMio)[0] || ''; }
  /** Con el que juega, no el que solo tiene guardado: para invitar en su nombre («¿Vienes a animarnos?»). */
  function conElQueJuega(p) { return [p.ID_INSCRIPCION_LOCAL, p.ID_INSCRIPCION_VISITANTE].filter(juegaEn)[0] || ''; }
  /* Compartir (T1191), en la misma hoja: primero cómo (WhatsApp, historia o enlace) y, en la historia, con qué equipo y qué enseñar. */
  var HP = null, WA = null; // HP: la historia elegida { que, id, eq }; WA: lo de WhatsApp, ya hecho { texto, archivo }
  function lados(p) { return [p.ID_INSCRIPCION_LOCAL, p.ID_INSCRIPCION_VISITANTE].filter(Boolean).map(String); }
  function conPartido(p) { return !!HS.crear(M, 'partido', { id: p.ID }); }
  /** Lo que se puede enseñar de un partido con un equipo; con los dos, solo el partido. */
  function queHay(p, eq) { return (conPartido(p) ? ['partido'] : []).concat(eq ? hayDe(eq).map(function (x) { return x[0]; }) : []); }
  function hojaCompartir(p) {
    var V1 = L.via, w = HS.invita(M, { id: p.ID, eq: conElQueJuega(p), url: enlaceDe(p) }), mas = lados(p).some(function (e) { return hayDe(e).length; });
    var via = function (tag, dib, t, s) { return '<' + tag + ' class="via">' + dib + '<span>' + esc(t) + '<small>' + esc(s) + '</small></span></' + tag.split(' ')[0] + '>'; };
    return [L.compartirPartido, '<div class="paso">' +
      via('a href="https://wa.me/?text=' + esc(encodeURIComponent(w.texto)) + '" target="_blank" rel="noopener" data-wa', '<span class="cir">' + ico('wa') + '</span>', V1.wa, V1.waTxt) +
      (conPartido(p) || mas ? via('button type="button" data-paso="2"', '<span class="cir">' + ico('ig') + '</span>', V1.his, mas ? V1.hisTxt : V1.hisSolo) : '') +
      via('button type="button" data-copia="' + esc(p.ID) + '"', '<span class="cir">' + ico('enl') + '</span>', V1.enl, V1.enlTxt) + '<p class="aviso" role="status"></p></div>'];
  }
  /** La imagen de WhatsApp se hace al abrir la hoja: el móvil solo deja compartir justo al tocar. */
  function hazWa(p) {
    var w = HS.invita(M, { id: p.ID, eq: conElQueJuega(p), url: enlaceDe(p) }), yo = WA = { texto: w.texto, archivo: null };
    if (w.img) HS.dibujar(w.img, 'publicacion').then(function (c) { c.toBlob(function (b) { if (b) yo.archivo = new File([b], 'konamigas-partido.jpg', { type: 'image/jpeg' }); }, 'image/jpeg', .9); }).catch(function (e) { if (window.console) console.error(e); }); // sin imagen, va el texto
  }
  /** En el móvil, la imagen con su texto; en el ordenador, o si no sabe, el enlace de WhatsApp de siempre. Devuelve si lo ha hecho. */
  function mandaWa(b) {
    var d = WA && WA.archivo && { files: [WA.archivo], text: WA.texto }, puede = false;
    try { puede = !!d && matchMedia('(pointer: coarse)').matches && !!navigator.canShare && navigator.canShare(d); } catch (e) { /* no sabe */ }
    if (puede) navigator.share(d).catch(function (e) { if (e && e.name !== 'AbortError') location.href = b.href; });
    return puede;
  }
  function hojaHistoria(p) {
    var V1 = L.via, es = lados(p), hay = queHay(p, HP.eq), prev = es.length ? '<p class="rot">' + esc(V1.conCual) + '</p><div class="eqs2" role="group" aria-label="' + esc(V1.conCual) + '">' + es.map(function (e) {
      return '<button type="button" data-heq="' + esc(e) + '" aria-pressed="' + (HP.eq === e) + '"><span>' + mini(e) + '</span>' + esc(M.nombre(e)) + '</button>';
    }).join('') + (conPartido(p) && es.length > 1 ? '<button type="button" data-heq="" aria-pressed="' + !HP.eq + '"><span>' + es.map(function (e) { return mini(e); }).join('') + '</span>' + esc(V1.losDos) + '</button>' : '') + '</div>' : '';
    var h = historia(HP), jugado = (historia({ id: HP.id, que: 'partido', eq: HP.eq }) || {}).que === 'resultado', mas = !HP.eq && es.some(function (e) { return hayDe(e).length; });
    return prev + (mas ? '<p class="rot">' + esc(V1.solo) + '</p>' : hay.length > 1 ? '<p class="rot">' + esc(V1.ensenar) + '</p><div class="esc" role="group" aria-label="' + esc(V1.ensenar) + '">' + hay.map(function (q) {
      return '<button type="button" data-hque="' + q + '" aria-pressed="' + (HP.que === q) + '">' + esc(L.his[q === 'partido' && jugado ? 'resultado' : q]) + '</button>';
    }).join('') + '</div>' : '') + (h ? formatos(true) + cajaImg(L.his.haciendo) + '<div class="his-ac"><button type="button" class="btn ac" data-his-comparte hidden>' + esc(L.compartir) + '</button><button type="button" class="btn" data-his-baja disabled>' + esc(V1.bajar) + '</button><p class="aviso" role="status"></p></div>' : nada(L.his.noHay));
  }
  /** Pasa de cómo compartir a la historia y vuelve, sin cerrar la hoja. eq y que: lo que se acaba de elegir. */
  function paso(n, eq, que) {
    var p = M.partido(vista().id), f = firma(document.activeElement), caja = HOJA.querySelector('.paso'), t = HOJA.querySelector('h2');
    HOJA.querySelector('.vol').hidden = n === 1;
    if (n === 1) { HP = null; turno++; caja.outerHTML = hojaCompartir(p)[1]; t.textContent = L.compartirPartido; HOJA.querySelector('[data-paso="2"]').focus(); return; }
    if (!HP) { HP = { id: p.ID, que: '', eq: suyo(p) || lados(p)[0] || '' }; f = ''; }
    if (eq !== undefined) HP.eq = eq;
    if (que) HP.que = que;
    var hay = queHay(p, HP.eq);
    if (hay.indexOf(HP.que) < 0) HP.que = hay[0] || 'partido';
    caja.innerHTML = hojaHistoria(p); t.textContent = L.via.tuya;
    var el = f && HOJA.querySelector(f);
    if (el) el.focus({ preventScroll: true }); else { t.focus(); HOJA.scrollTop = 0; }
    haz(HP);
  }
  /** Una hoja encima de la página: h, [título, lo de dentro]. */
  function dialogo(clase, h) {
    HOJA = document.createElement('dialog');
    HOJA.className = 'hoja ' + clase;
    HOJA.setAttribute('aria-labelledby', 'hoja-t');
    HOJA.innerHTML = '<div class="hd">' + (clase === 'compartir' ? '<button type="button" class="cie vol" data-paso="1" aria-label="' + esc(L.via.volver) + '" hidden>' + ico('atras') + '</button>' : '') + '<h2 class="t3" id="hoja-t" tabindex="-1" autofocus aria-live="polite">' + esc(h[0]) + '</h2><button type="button" class="cie" data-cierra aria-label="' + esc(L.cerrar) + '">' + ico('x') + '</button></div>' + h[1];
    m.appendChild(HOJA);
    HOJA.addEventListener('cancel', function (ev) { ev.preventDefault(); cierraHoja(); });
    HOJA.addEventListener('close', function (ev) { if (ev.target === HOJA) cierraHoja(); }); // si la cierra el navegador
    HOJA.addEventListener('click', function (ev) { if (ev.target === HOJA) cierraHoja(); }); // fuera de la hoja
    HOJA.showModal();
  }
  function abreHoja(x) {
    quitaHoja();
    var p = M.partido(x.id), h = p && $('.duelo') && (x.hoja === 'pista' ? hojaPista(p) : hojaCompartir(p));
    if (!h) return;
    dialogo(x.hoja, h);
    if (x.hoja === 'compartir') return hazWa(p);
    var suya = M.pista(p);
    PLN = { suya: suya };
    PLN.e = window.KN_PLANO.crear(HOJA.querySelector('.plano'), { pista: suya, textos: L.plano, nombre: nomPista, alTocar: verPista });
  }
  function quitaHoja() {
    if (PLN) PLN.e.quita();
    PLN = null; HP = null; WA = null;
    var h = HOJA;
    HOJA = null;
    if (h) { h.close(); h.remove(); }
  }
  function cierraHoja() {
    if (HOJA && /ligas|calendario/.test(HOJA.className)) { var de = HOJA.classList.contains('ligas') ? '[data-ligas]' : '.cal-f button, .cal-f a'; quitaHoja(); var b = $(de); if (b) b.focus({ preventScroll: true }); return; }
    if (atras) { atras = false; history.back(); return; }
    history.replaceState(null, '', '#partido-' + vista().id);
    quitaHoja();
  }

  /** T1199 · Lo que ocupa arriba la franja que se queda fija: la de «solo para mirar» o, si no, la de DEV y local. */
  function mideFranja() {
    var f = document.getElementById('kn-mira') || document.querySelector('.pub-dev'), a = f ? f.offsetHeight : 0;
    if (a !== mideFranja.a) { mideFranja.a = a; document.documentElement.style.setProperty('--franja', a + 'px'); }
  }
  /** La cabecera de la ficha se recoge a la vez que se baja. Su borde de abajo sube justo con la página: no hay salto. */
  function encoge() {
    mideFranja();
    var d = $('.duelo');
    if (!d) return;
    var tope = parseFloat(getComputedStyle(d).top) || 0, cams = d.querySelectorAll('.cam'), noms = d.querySelectorAll('.due > b'), h = d.querySelector('.cuan b'), pi = d.querySelector('.cuan span');
    var H = d.offsetHeight, A = parseFloat(getComputedStyle(cams[0]).height), E = A > 150 ? 0.2 : 0.22, N = 0.88;
    var fin = A * E + 5 + Math.max(noms[0].offsetHeight, noms[1].offsetHeight) * N + 8, t = Math.max(0, Math.min(1, (tope - d.previousElementSibling.getBoundingClientRect().bottom) / (H - fin)));
    var de = function (a, b) { return a + (b - a) * t; }, k = h.offsetHeight;
    d.style.clipPath = t ? 'inset(0 0 ' + (H - fin) * t + 'px 0)' : '';
    [0, 1].forEach(function (i) {
      cams[i].style.transform = 'scale(' + de(1, E) + ')';
      noms[i].style.transform = 'translateY(' + de(0, A * E + 5 - A - 10) + 'px) scale(' + de(1, N) + ')';
    });
    h.style.transform = 'translateY(' + de(0, (fin - 8) / 2 - k * 0.31 - (h.offsetTop - noms[0].parentNode.offsetTop)) + 'px) scale(' + de(1, 0.62) + ')';
    pi.style.opacity = Math.max(0, 1 - t * 2.2);
    // «Compartir», arriba, según se esconde el botón rosa.
    var b = $('.heroe .btn').getBoundingClientRect(), v = Math.max(0, Math.min(1, (tope + fin - b.top) / b.height)), c = $('.volver .cmp');
    c.style.opacity = v; c.style.visibility = v ? 'visible' : 'hidden';
  }
  /** Las otras veces que se han visto, con palabras: quién ganó y cuándo. */
  function antesDe(p, x) {
    var g = M.gana(x).lado, a = D.num(x.GOLES_LOCAL), b = D.num(x.GOLES_VISITANTE), pe = M.penaltis(x), id = g === 'v' ? x.ID_INSCRIPCION_VISITANTE : x.ID_INSCRIPCION_LOCAL;
    var f = M.largo(x.FECHA) + (x.FECHA.slice(0, 4) !== String(p.FECHA).slice(0, 4) ? ' ' + x.FECHA.slice(0, 4) : '');
    return '<a class="fic" href="#partido-' + esc(x.ID) + '"><span class="cua sin">' + (g ? mini(id) : mini(x.ID_INSCRIPCION_LOCAL) + mini(x.ID_INSCRIPCION_VISITANTE)) + '</span><span>' +
      esc(g ? di(L.gano, { X: M.nombre(id), M: g === 'v' ? b + '\u00a0-\u00a0' + a : a + '\u00a0-\u00a0' + b }) : di(L.empataron, { M: a + '\u00a0-\u00a0' + b })) + '<small>' + esc(f + (pe ? '. ' + pe : '')) + '</small></span>' + ico('sig', 'p') + '</a>';
  }
  V.partido = function (id) {
    var p = M.partido(id), l = p && M.liga(p.ID_LIGA);
    if (!p || !l || (!p.ID_INSCRIPCION_LOCAL && !p.ID_INSCRIPCION_VISITANTE && !p.FASE)) return noEsta();
    var fut = M.porJugar(p), a = p.ID_INSCRIPCION_LOCAL, b = p.ID_INSCRIPCION_VISITANTE, i = M.instalacion(p), av = M.aviso(p), A = a && M.fila(a), B = b && M.fila(b), h, jor = M.jornada(p);
    var pista = fut && window.KN_PLANO ? M.pista(p) : '', lugar = i && i.nombre || '', fila1 = pista ? '<a class="fic" href="#partido-' + esc(p.ID) + '-pista"><span class="cua">' + mapita(pista) + '</span><span>' + esc(L.pistaYLlegar) : fut && i && i.mapa ? '<a class="fic" href="' + esc(i.mapa) + '" target="_blank" rel="noopener"><span class="cua">' + ico('ir') + '</span><span>' + esc(L.comoLlegar) : '';
    var donde = [fut || p.ESTADO === 'Libre' ? '' : M.campo(p), fila1 ? '' : lugar].filter(Boolean).join(', ');
    var arb = String(p.ARBITRO || ''); // T1210 · su nombre, solo aquí
    var filas = (arb ? '<div class="fic"><span class="cua">' + ico('sil') + '</span><span><small>' + esc(fut ? L.arbitra : L.arbitro) + '</small>' + esc(arb) + '</span></div>' : '') + (fila1 ? fila1 + '<small>' + esc(lugar) + '</small></span>' + ico('sig', 'p') + '</a>' : '') + (fut && p.HORA ? calPartido(p) : '');
    h = '<div class="volver oscuro"><div class="col"><a href="#partidos">' + ico('atras') + esc(L.partidos) + '</a><a class="cmp" href="#partido-' + esc(p.ID) + '-compartir">' + esc(L.compartir) + ico('comp') + '</a></div></div>' +
      '<section class="heroe sube oscuro"><h1>' + esc(M.largo(p.FECHA)) + '</h1><p>' + esc(M.sinDia(l) + (jor ? ', ' + jor.charAt(0).toLowerCase() + jor.slice(1) : '') + (donde ? '. ' + donde : '')) + '</p></section>' + duelo(p) +
      '<section class="heroe baja oscuro"><div class="col">' + ([av, marcaste(p.ID)].filter(Boolean).map(function (x) { return '<p class="nota">' + esc(x) + '</p>'; }).join('')) + vas(p.ID) + '<a class="btn ac" href="#partido-' + esc(p.ID) + '-compartir">' + ico('comp') + esc(L.compartirPartido) + '</a></div></section>' +
      '<div class="w ficha">' + (filas ? '<section class="panel filas">' + filas + '</section>' : '') + suyo(p, fut) + quienMarco(p);
    if (A && B && !l.copa && (A.pj || B.pj)) {
      var F = function (t, x, y) { return '<tr><td>' + x + '</td><th scope="row">' + esc(t) + '</th><td>' + y + '</td></tr>'; }, pos = function (e) { var n = M.puesto(e.id); return n ? M.ord(n) : '–'; };
      h += panel(fut ? L.comoLlegan : L.comoVan, '<table class="cara"><caption class="oculto">' + esc(di(L.columnas, { A: M.nombre(a), B: M.nombre(b) })) + '</caption><tbody>' + F(L.puesto, pos(A), pos(B)) + F(L.pts, A.pts, B.pts) + F(L.golesFav, A.gf, B.gf) + F(L.encajados, A.gc, B.gc) +
        (fut ? F(L.ultimosC, racha(A.racha, 1) || '–', racha(B.racha, 1) || '–') : '') + '</tbody></table>');
    }
    var ca = a && M.club(a), cb = b && M.club(b), otros = !ca || !cb ? [] : M.partidos.filter(function (x) { return x !== p && x.ID !== p.ID && M.conMarcador(x) && M.liga(x.ID_LIGA) && String(x.FECHA) <= M.hoy && [[ca, cb], [cb, ca]].some(function (y) { return M.club(x.ID_INSCRIPCION_LOCAL) === y[0] && M.club(x.ID_INSCRIPCION_VISITANTE) === y[1]; }); })
      .sort(function (x, y) { return x.FECHA < y.FECHA ? 1 : -1; });
    var dia = M.partidosLigas([l]).filter(function (x) { return x.ID !== p.ID && x.FECHA === p.FECHA; });
    return h + (otros.length ? '<section class="panel filas"><div class="tit"><h2>' + esc(L.enfrentados) + '</h2></div>' + otros.slice(0, 5).map(function (x) { return antesDe(p, x); }).join('') + '</section>' : '') +
      (dia.length ? panel(L.mismoDia, pars(dia.map(function (x) { return partido(x, ronda(x)); })), l.nombre) : '') + '</div>';
  };
  /** T1254 · De su equipo en un partido: lo que pide la capitana. Sin entrar y por jugar: si juega en él, que entre. */
  function suyo(p, fut) {
    var q = MIO.partido(p.ID);
    if (q) return MIO.htmlPedir(q, MIO.d(), M, L, MIO.pide());
    return !fut || MIO.viendo() || MIO.dentro() ? '' : '<section class="invita"><h2>' + esc(L.juegasPartido) + '</h2><p>' + esc(L.juegasPartidoX) + '</p><div><a class="btn" href="' + esc(IR.entrar || '../plataforma/') + '">' + esc(L.entrarPortal) + '</a></div></section>';
  }
  /** T1254 · Cómo se aplaza un partido en esa liga (en las temporadas ya acabadas, no). */
  function aplazar(l) { return vieja() ? '' : MIO.htmlAplazar(D.si(l.comp.SIN_CARTA), L); }
  function noEsta() { return pestanas('') + '<div class="w"><section class="panel"><h1 class="t3">' + esc(L.noExiste) + '</h1><p>' + esc(L.noExisteTxt) + '</p><a class="btn sep" href="#partidos">' + esc(L.irPartidos) + '</a></section></div>'; }

  /** T1178 · «Mi equipo»: con uno, su página (pinta la cambia); con dos o más, Mis equipos. */
  V.perfil = function () {
    var d = MIO.d(), e = MIO.estado();
    return d ? MIO.htmlPerfil(d, M, L, IR, mini) : e === 'fallo' || e === 'caducada' ? MIO.htmlFallo(e === 'caducada', L, IR) : MIO.htmlEspera(L);
  };
  V.miequipo = function () {
    var d = MIO.d(), e = MIO.estado();
    if (!d) return pestanas('') + (e === 'fallo' || e === 'caducada' ? MIO.htmlFallo(e === 'caducada', L, IR) : MIO.htmlEspera(L));
    return pestanas('') + ((d.equipos || []).length ? MIO.htmlMisEquipos(d, M, L, S.mios) : MIO.htmlSinEquipo(d, L, IR));
  };

  /* ---------- compartir en historias (T1138) ---------- */

  // La imagen que hay en pantalla: { clave (lo que dice), blob, url, archivo }. Con los mismos datos, no se vuelve a hacer.
  var H = null, HS = window.KN_HISTORIA, turno = 0;
  // T1246 · Para qué es la imagen: una historia (9:16) o una publicación (4:5).
  var FORMATO = 'historia', ALTO = { historia: 1920, publicacion: 1350 };
  function formatos(v1) {
    return (v1 ? '<p class="rot">' + esc(L.via.formato) + '</p>' : '<h2 class="fe">' + esc(L.via.formato) + '</h2>') + '<div class="' + (v1 ? 'esc' : 'linea his-op') + '" role="group" aria-label="' + esc(L.via.formato) + '">' + Object.keys(ALTO).map(function (f) {
      return '<button type="button" data-formato="' + f + '" aria-pressed="' + (f === FORMATO) + '">' + esc(L.via[f]) + '</button>';
    }).join('') + '</div>';
  }
  function cajaImg(t) { return '<div class="his-img' + (FORMATO === 'publicacion' ? ' pub' : '') + '" aria-busy="true"><span class="esq" role="status" aria-label="' + esc(t) + '"></span></div>'; }
  /** Lo suyo, que lo deja el portal al abrir «Mi temporada»: nadie más puede verla ni compartirla. */
  function miTemporada() { try { return JSON.parse(sessionStorage.getItem('kn_mi_temporada') || 'null'); } catch (e) { return null; } }
  function historia(x) { return HS.crear(M, x.que, { id: x.id, eq: x.eq, mia: x.que === 'temporada' ? miTemporada() : null }); }
  function aHistoria(que, id, eq) { return '#historia-' + [que, id, eq].filter(Boolean).join('-'); }
  /** Lo que se puede compartir de un equipo: [[qué, su dirección]], sin lo que aún no tiene datos. */
  function hayDe(eq) { return ['clasificacion', 'goleadoras', 'evolucion'].filter(function (q) { return HS.crear(M, q, { eq: eq }); }).map(function (q) { return [q, aHistoria(q, eq)]; }); }
  function enlaceEq(eq, que, c) {
    var hay = eq ? hayDe(eq) : [], x = hay.filter(function (h) { return h[0] === que; })[0] || (!que && hay[0]);
    return !x ? '' : c ? '<a class="' + c + '" href="' + esc(x[1]) + '">' + esc(L.his.compartir) + '</a>' : fin('href="' + esc(x[1]) + '"', L.his.compartir, 'comp');
  }
  function botones(t, xs, v) {
    return xs.length < 2 ? '' : '<h2 class="fe">' + esc(t) + '</h2><div class="linea his-op" role="group" aria-label="' + esc(t) + '">' + xs.map(function (x) { return '<button type="button" data-his="' + esc(x[1]) + '" aria-pressed="' + (x[1] === v) + '">' + esc(x[0]) + '</button>'; }).join('') + '</div>';
  }
  V.historia = function (id, ij, x) {
    var h = historia(x), p = x.que === 'partido' && M.partido(x.id), eq = h ? h.eq : x.eq, yo = location.hash, tx = L.his;
    var que = (p ? [[tx[h && h.que === 'resultado' ? 'resultado' : 'partido'], yo]] : x.que === 'temporada' ? [[tx.temporada, yo]] : []).concat(eq && M.equipo(eq) ? hayDe(eq).map(function (y) { return [tx[y[0]], y[1]]; }) : []);
    var de = p && p.ID_INSCRIPCION_LOCAL && p.ID_INSCRIPCION_VISITANTE ? [[M.nombre(p.ID_INSCRIPCION_LOCAL), aHistoria('partido', p.ID, p.ID_INSCRIPCION_LOCAL)], [M.nombre(p.ID_INSCRIPCION_VISITANTE), aHistoria('partido', p.ID, p.ID_INSCRIPCION_VISITANTE)], [tx.losDos, aHistoria('partido', p.ID)]] : [];
    var volver = x.que === 'temporada' && h ? ['#perfil', tx.alPortal] : p ? ['#partido-' + p.ID, tx.alPartido] : eq ? ['#equipo-' + eq, tx.alEquipo] : ['#partidos', L.irPartidos];
    return pestanas('') + '<div class="w"><section class="panel his"><div class="his-txt"><h1 class="t3">' + esc(tx.compartir) + '</h1>' + (h ? botones(tx.cual, que, yo) + botones(tx.deQue, de, yo) + formatos() : nada(tx.noHay)) + '</div>' +
      (h ? cajaImg(tx.haciendo) + '<div class="his-ac"><button type="button" class="btn ac" data-his-comparte hidden>' + esc(tx.compartirImg) + '</button><button type="button" class="btn" data-his-baja disabled>' + esc(tx.bajar) + '</button><button type="button" class="btn" data-his-enlace>' + esc(tx.enlace) + '</button><p class="aviso" role="status"></p><p class="ej">' + esc(tx.truco) + '</p></div>' : '') +
      '<a class="lnk his-vol" href="' + esc(volver[0]) + '">' + esc(volver[1]) + '</a></section></div>';
  };
  /** Hace la imagen y la enseña: el botón de compartir sale cuando ya está, que el móvil solo deja compartir justo al tocar. */
  function haz(x) {
    var h = historia(x), formato = FORMATO, clave = h && idioma + formato + JSON.stringify(h), t = ++turno;
    if (!h) return;
    var pon = function () {
      var i = $('.his-img');
      if (!i || t !== turno) return;
      i.removeAttribute('aria-busy');
      i.innerHTML = '<img src="' + H.url + '" width="1080" height="' + ALTO[formato] + '" alt="' + esc(di(L.his.imagen, { X: [h.titulo, h.sub].filter(Boolean).join('. ') })) + '">';
      var puede = false; try { puede = !!navigator.canShare && navigator.canShare({ files: [H.archivo] }); } catch (e) { /* no sabe */ }
      $('[data-his-baja]').disabled = false;
      $('[data-his-comparte]').hidden = !puede;
      $('[data-his-baja]').classList.toggle('ac', !puede);
    };
    if (H && H.clave === clave) return pon();
    // Los nombres de las que marcaron, antes que la imagen: sin ellos saldría a medias.
    var antes = h.eq && x.que !== 'temporada' && !S.leidas[h.eq] && M.equipo(h.eq) ? leerJugadoras('ID_INSCRIPCION_EQUIPO', [h.eq]).then(function () { S.leidas[h.eq] = 1; }, function () { S.leidas[h.eq] = 1; }) : null;
    if (antes) { antes.then(function () { if (t !== turno) return; modelo(); haz(x); }); return; }
    HS.dibujar(h, formato).then(function (c) { return new Promise(function (ok, mal) { c.toBlob(function (b) { if (b) ok(b); else mal(new Error('imagen')); }, 'image/png'); }); }).then(function (b) {
      if (t !== turno) return;
      if (H) URL.revokeObjectURL(H.url);
      var n = D.llano('konamigas ' + h.titulo).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '.png';
      H = { clave: clave, url: URL.createObjectURL(b), archivo: new File([b], n, { type: 'image/png' }) };
      pon();
    }).catch(function (e) {
      if (window.console) console.error(e);
      var i = $('.his-img');
      if (i && t === turno) { i.removeAttribute('aria-busy'); i.innerHTML = nada(L.his.fallo); }
    });
  }
  function comparteHis(b, x) {
    var dice = function (t) { b.closest('.his-ac').querySelector('.aviso').textContent = t; };
    if (b.hasAttribute('data-his-comparte')) return navigator.share({ files: [H.archivo] }).catch(function (e) { if (e && e.name !== 'AbortError') dice(L.his.fallo); });
    if (b.hasAttribute('data-his-baja')) { var a = document.createElement('a'); a.href = H.url; a.download = H.archivo.name; document.body.appendChild(a); a.click(); a.remove(); return dice(L.his.bajada); }
    var h = historia(x), url = location.href.split('#')[0].split('?')[0] + (x.que === 'partido' ? '#partido-' + x.id : '#equipo-' + (h && h.eq || x.eq));
    (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(function () { dice(L.his.copiado); }, function () { dice(L.his.noCopiado); });
  }

  /* ---------- leer las jugadoras cuando hacen falta ---------- */

  function parte(n, col, vs) { var p = {}; p[n] = { clave: col + ':' + vs.slice().sort().join(','), col: col, valores: vs }; return T.leer([n], { partes: p }); }
  /** Las plantillas de unos equipos (o unas inscripciones, col 'ID') y los nombres de sus jugadoras. */
  function leerJugadoras(col, vs) {
    return parte('PLANTILLAS', col, vs).then(function () {
      var ids = unicos(T.filas('PLANTILLAS').filter(function (i) { return vs.indexOf(String(i[col])) >= 0; }).map(function (i) { return String(i.ID_JUGADORA || ''); }).filter(Boolean));
      return ids.length ? parte('NOMBRES_JUGADORAS', 'ID', ids) : null;
    });
  }
  var pedidas = {};
  function faltan(ijs) {
    var f = unicos(ijs.map(String)).filter(function (i) { return i && !M.nombreJugadora(i) && !pedidas[i]; }).slice(0, 200);
    if (!f.length) return;
    f.forEach(function (i) { pedidas[i] = 1; });
    leerJugadoras('ID', f).then(alDia, function () { f.forEach(function (i) { delete pedidas[i]; }); });
  }
  function leerEquipo(id) {
    if (S.leidas[id]) return;
    leerJugadoras('ID_INSCRIPCION_EQUIPO', [id]).then(function () { S.leidas[id] = 1; alDia(); }, function () { S.leidas[id] = 1; alDia(); });
  }
  /** Al ir a buscar, todas: los nombres públicos (nombre e inicial, salvo quien quiere el apellido). */
  function leerTodas() {
    if (S.todas) return;
    S.todas = 1;
    T.leer(['PLANTILLAS', 'NOMBRES_JUGADORAS']).then(function () { S.todas = 2; modelo(); sugiere(); }, function () { S.todas = 0; });
  }

  /* ---------- el buscador ---------- */

  /** Han llegado datos mientras se busca: se ponen al día, pero no con el dedo puesto en una sugerencia, que el toque se perdería (T1257). */
  function sugiere() {
    if (Date.now() < dedo) { setTimeout(sugiere, 60); return; }
    sugerir(); buscaLiga();
  }
  function sugerir() {
    var q = document.getElementById('q'), s = document.getElementById('sug');
    if (!q || !s) return;
    var r = D.buscar(M, q.value);
    var marca = function (t) { var k = D.trozo(t, r); return !k ? esc(t) : esc(t.slice(0, k[0])) + '<mark>' + esc(t.slice(k[0], k[1])) + '</mark>' + esc(t.slice(k[1])); };
    var liga = function (id) { return M.liga(M.equipo(id).ID_LIGA).nombre; };
    if (!r.q) { s.hidden = true; s.innerHTML = ''; return; }
    var js = r.jugadoras;
    var hE = (r.equipos.length ? '<h3>' + esc(L.equipos) + '</h3>' + r.equipos.slice(0, js.length ? 4 : 6).map(function (e) {
        var p = M.proximo(e.id), t = mini(e.id) + '<span><b>' + marca(e.n) + '</b><small>' + esc((juegaEn(e.id) ? L.yo.tuEquipo + '. ' : guardados().indexOf(M.club(e.id)) >= 0 ? L.yo.loSigues + '. ' : '') + (M.deQuien(e.id) ? M.deQuien(e.id) + ', ' : '') + liga(e.id) + (p ? '. ' + di(L.juegaEl, { DIA: M.corto(p.FECHA), HORA: M.hora(p) }) : '')) + '</small></span>';
        return '<a href="#equipo-' + esc(e.id) + '">' + t + '</a>';
      }).join('') : '');
    var hJ = (js.length ? '<h3>' + esc(L.jugadoras) + '</h3>' + js.slice(0, 8).map(function (j) { return '<a href="#jugadora-' + esc(j.id) + '">' + mini(j.eqs[0], j.dorsales[0]) + '<span><b>' + marca(j.n) + '</b><small>' + esc(j.eqs.length > 1 ? enLista(j.eqs.map(M.nombre)) : M.nombre(j.eqs[0]) + ', ' + liga(j.eqs[0])) + '</small></span></a>'; }).join('') + (js.length > 8 ? '<p><small>' + esc(di(L.hayMas, { N: js.length - 8 })) + '</small></p>' : '') +
      (r.inicial ? '<p><small>' + esc(L.soloInicial) + '</small></p>' : '') : '');
    s.innerHTML = (!hE && !hJ ? '<p>' + esc(S.todas === 1 ? L.cargando + '…' : L.nadie) + '</p>' : '') + (r.antes ? hJ + hE : hE + hJ);
    s.hidden = false;
  }

  /* ---------- pintar ---------- */

  function vista() {
    var h = decodeURIComponent(location.hash.slice(1)), x = /^(equipo|partido)-([\w-]+)$/.exec(h), j = /^jugadora-(?:(J\w+)|\w+-(\w+))$/.exec(h);
    var s = /^historia-(partido|clasificacion|goleadoras|evolucion|temporada)(?:-(\w+))?(?:-(\w+))?$/.exec(h);
    var pi = /^partido-(\w+)-(pista|compartir)$/.exec(h);
    if (h === 'mi-equipo') return { v: 'miequipo' };
    if (h === 'perfil') return { v: 'perfil' };
    if (pi) return { v: 'partido', id: pi[1], hoja: pi[2] };
    if (s) return s[1] === 'partido' ? { v: 'historia', que: s[1], id: s[2], eq: s[3] || '' } : { v: 'historia', que: s[1], eq: s[2] || '' };
    if (j) return { v: 'jugadora', id: j[1] || '', ij: j[2] || '' };
    if (x) return { v: x[1], id: x[2] };
    return { v: /^(clasificacion|goleadoras)$/.test(h) ? h : 'partidos' };
  }
  function titulo(x) {
    var p = x.v === 'partido' && M.partido(x.id), t = x.v === 'jugadora' ? M.nombreDe(quienEs(x)) || L.th.jug : x.v === 'equipo' && M.equipo(x.id) ? M.nombre(x.id) : p ? M.nombreLado(p, 'l') + ' - ' + M.nombreLado(p, 'v') : x.v === 'historia' ? L.his.compartir : x.v === 'miequipo' ? L.yo.misEquipos : x.v === 'perfil' ? L.yo.perfil : L[x.v] && x.v !== 'partido' && location.hash ? L[x.v] : L.titulo;
    document.title = t + ' · ' + (K.nombreApp || 'Konamigas');
  }
  function modelo() {
    M = D.crear({ calc: calc, filas: function (n) { return T.filas(n); }, textos: L, idioma: idioma, hoy: calc.hoy(), temporada: S.temp });
    ponSuya();
  }
  /** Lo que tenía el foco, para dejarlo donde estaba al volver a pintar. */
  function firma(a) {
    if (!a || !m.contains(a)) return '';
    if (a.id) return '#' + a.id;
    var d = [].filter.call(a.attributes, function (x) { return /^(data-|href)/.test(x.name); }).map(function (x) { return '[' + x.name + '="' + x.value.replace(/["\\]/g, '\\$&') + '"]'; }).join('');
    return d && a.tagName.toLowerCase() + d;
  }
  var alturas = {}, pulsado = false, antes = null;
  /** igual: se queda donde está (un filtro, un botón, un dato que llega); si no, es otra pantalla y empieza arriba. */
  /** T1199 · Un socio mira lo que ve una jugadora: la franja que no se pasa por alto, con la vuelta al staff. */
  function mirando() {
    if (!MIO.viendo()) return;
    var f = document.getElementById('kn-mira'), d = MIO.d(), v = d && d.viendo, de = /[?&]de=equipos\b/.test(location.search) ? 'equipos' : 'laweb';
    if (!f) { f = document.createElement('div'); f.id = 'kn-mira'; f.setAttribute('role', 'status'); document.body.insertAdjacentElement('afterbegin', f); }
    f.innerHTML = '<span>' + esc(v ? di(L.yo.viendo, { X: v.nombre }) : MIO.estado() === 'fallo' ? L.yo.sinVer : L.cargando + '…') + '</span><a class="btn" href="' + esc(IR.staff) + '?s=' + de + '">' + esc(L.yo.volverStaff) + '</a>';
    mideFranja();
  }
  // T1257 · Ningún nombre se parte por la mitad de una palabra: si no cabe, baja de tamaño hasta los 11 px.
  var NOMBRES = '.eq > span, .eq small, .due > b, .due small, .feq h1, .nom, .podio b, .podio small, .fj h3, td a > span, td a small, .lider b, .lider b small, .cruce > span > span, .eqj > span, .eqj > span > span, .eqj small, .sigues b, .marcan h3, .ros b';
  function sePasa(el) {
    if (el.scrollWidth > el.clientWidth + 1 && el.clientWidth) return true;
    var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), r = document.createRange(), n, x, re;
    while ((n = w.nextNode())) {
      if (n.parentElement.closest(NOMBRES) !== el) continue;
      for (re = /[^\s\u2010-]{6,}/g; (x = re.exec(n.data));) { r.setStart(n, x.index); r.setEnd(n, x.index + x[0].length); if (r.getClientRects().length > 1) return true; }
    }
    return false;
  }
  function ajusta(en) {
    var xs = [].slice.call(en.querySelectorAll(NOMBRES));
    xs.forEach(function (e) { e.style.fontSize = ''; });
    xs.filter(sePasa).forEach(function (e) { for (var t = parseFloat(getComputedStyle(e).fontSize); t > 11 && sePasa(e);) { t = Math.max(11, t - .5); e.style.fontSize = t + 'px'; } });
  }
  function pinta(igual) {
    var x = vista(), y = window.scrollY, f = igual && firma(document.activeElement), kk = igual && R && (R.movida || R.k !== R.ini) ? R.js[R.k] : null; // T1238: sin tocar el perchero, al llegar las demás se abre por la capitana
    if (x.v === 'miequipo') {
      if (!MIO.dentro() && MIO.estado() !== 'caducada') return location.replace(IR.entrar);
      var cs = clubes();
      if (cs.length === 1) { var suyos = miEquipo(); history.replaceState(null, '', '#equipo-' + (suyos[0] || cs[0].es[0].id)); x = vista(); }
    }
    if (x.v === 'perfil' && !MIO.dentro() && MIO.estado() !== 'caducada') return location.replace(IR.entrar);
    mirando();
    aLaCuenta();
    if (CAB && CAB.activar) CAB.activar(x.v === 'perfil' ? 'perfil' : x.v === 'miequipo' || (x.v === 'equipo' && (juegaEn(x.id) || !!MIO.equipo(x.id))) ? 'portal' : 'ligas');
    quitaHoja();
    R = null;
    if (!igual) MIO.dejaPedir();
    var abiertas = igual ? [].map.call(m.querySelectorAll('details[open][data-abre]'), function (d) { return d.getAttribute('data-abre'); }) : []; // T1254: lo que tenía abierto sigue abierto
    m.innerHTML = V[x.v](x.id, kk ? kk.ID : x.ij, x);
    abiertas.forEach(function (k) { [].forEach.call(m.querySelectorAll('details[data-abre]'), function (d) { if (d.getAttribute('data-abre') === k) d.open = true; }); });
    m.removeAttribute('aria-busy');
    if (x.v === 'equipo' && M.equipo(x.id)) leerEquipo(x.id);
    if (x.v === 'jugadora') leerFicha(x);
    if (x.v === 'historia') haz(x);
    if (R) { R.movida = !!kk; cuelga(R.ini); }
    if (x.v === 'partidos') rueda();
    var t = $('.dias'), a = t && (t.querySelector('[aria-pressed=true]') || t.querySelector('button:not(.ju)'));
    if (a) t.scrollLeft = a.offsetLeft - (window.innerWidth > 760 ? 230 : 0);
    titulo(x); pie();
    if (f) { var el = null; try { el = m.querySelector(f); } catch (e) { /* sin foco */ } if (el) el.focus({ preventScroll: true }); }
    if (igual) window.scrollTo(0, y);
    ajusta(m);
    encoge();
    if (x.hoja) abreHoja(x);
  }
  /** Han llegado datos: se vuelve a pintar sin mover nada; si se está escribiendo en el buscador, al acabar. */
  var pend = null, dedo = 0; // dedo: hasta cuándo se espera a que acabe un toque (T1140)
  function alDia() {
    clearTimeout(pend);
    pend = setTimeout(function () {
      var q = document.getElementById('q');
      modelo();
      if (q && (q.value || document.activeElement === q)) { if (q.value) sugiere(); pend = setTimeout(alDia, 4000); return; }
      if (HOJA) { pend = setTimeout(alDia, 1500); return; } // con una hoja abierta, al cerrarla
      // Con el dedo en un enlace no se pinta: el enlace se cambiaría por otro y el toque se perdería.
      if (Date.now() < dedo) { pend = setTimeout(alDia, 60); return; }
      if (arrastra || /^(SELECT|TEXTAREA)$/.test((document.activeElement || {}).tagName || '')) { pend = setTimeout(alDia, 1500); return; }
      pinta(true);
    }, 60);
  }
  function pie() {
    var f = document.getElementById('kn-pie');
    if (!f) return;
    var X = { es: ['Privacidad', 'Aviso legal', 'Protección de menores'], ca: ['Privacitat', 'Avís legal', 'Protecció de menors'], en: ['Privacy', 'Legal notice', 'Child protection'] }[idioma], ins = IR.inscripcion || '../inscribir/';
    f.innerHTML = '<a href="https://www.instagram.com/konamigasbarcelona/" rel="noopener">' + ico('ig') + '<span><span class="oculto">Instagram </span>@konamigasbarcelona</span></a>' + ['privacidad', 'aviso-legal', 'proteccion'].map(function (k, i) { return '<a href="' + esc(ins) + '?f=' + k + '">' + X[i] + '</a>'; }).join('');
  }

  /* ---------- calendario y compartir ---------- */

  // T1216 · Cada una, en su calendario: Google con el evento escrito o, en el iPhone, el suyo. En el iPhone se pregunta una vez; en
  // los demás es Google mientras no diga otra cosa. Se recuerda en este dispositivo (kn_calendario). Los de un equipo, juntos, solo en el
  // iPhone y suscritos: si un partido cambia, cambia solo. Google tarda un día en enterarse, así que ahí van de uno en uno (Javi).
  var IPHONE = /iPhone|iPad|iPod/.test(navigator.userAgent || '') || (/Macintosh/.test(navigator.userAgent || '') && navigator.maxTouchPoints > 1);
  function miCalendario() {
    var c = '';
    try { c = localStorage.getItem('kn_calendario') || ''; } catch (e) { /* sin guardar */ }
    return c === 'google' || c === 'otro' || (c === 'iphone' && IPHONE) ? c : IPHONE ? '' : 'google';
  }
  function dirCalendario(q) { return SERVIDOR + 'calendario?' + q + (idioma === 'es' ? '' : '&i=' + idioma); }
  /** El enlace (o el botón) que lo añade al calendario c; dentro, lo que se lee. */
  function calAbre(p, c, clase, dentro) {
    var id = esc(p.ID);
    if (c === 'google' || (c === 'iphone' && SERVIDOR)) return '<a class="' + clase + '" data-cal="' + c + '" href="' + esc(c === 'google' ? D.google(M, p, direccion(p)) : dirCalendario('partido=' + encodeURIComponent(p.ID))) + '"' + (c === 'google' ? ' target="_blank" rel="noopener"' : '') + '>' + dentro + '</a>';
    return '<button type="button" class="' + clase + '" ' + (c ? 'data-ics-p' : 'data-cal-elige') + '="' + id + '">' + dentro + '</button>';
  }
  function calPartido(p) {
    var c = miCalendario();
    return '<div class="fic cal-f"><span class="cua">' + ico('cal') + '</span>' + calAbre(p, c, 'cal-va', esc(L.aCalendario) + (c ? '<small>' + esc({ google: 'Google Calendar', iphone: L.delIphone, otro: L.archivo }[c]) + '</small>' : '')) +
      (c ? '<button type="button" class="lnk" data-cal-elige="' + esc(p.ID) + '" aria-label="' + esc(L.cambiarCalendario) + '">' + esc(L.cambiar) + '</button>' : ico('sig', 'p')) + '</div>';
  }
  function calEquipo(ids, fut) {
    if (!fut.some(function (p) { return p.HORA; })) return '';
    if (!IPHONE || !SERVIDOR) return '<p class="ej">' + esc(L.tocaUno) + '</p>';
    return '<a class="btn ancho" href="' + esc(dirCalendario('equipo=' + ids.map(encodeURIComponent).join(',')).replace(/^https?:/, 'webcal:')) + '">' + esc(L.aMovil) + '</a><p class="ej">' + esc(L.aMovilNota) + '</p>';
  }
  function eligeCalendario(p) {
    quitaHoja();
    dialogo('calendario', [L.queCalendario, '<p>' + esc(L.loRecordamos) + '</p>' + calAbre(p, 'google', 'btn', 'Google Calendar') + (IPHONE && SERVIDOR ? calAbre(p, 'iphone', 'btn', esc(L.delIphone)) : '') + calAbre(p, 'otro', 'lnk', esc(L.otroCalendario))]);
  }
  /** Elegido en la hoja o usado: se recuerda. La página se repinta después, para no quitar el enlace mientras se abre. */
  function usaCalendario(c) {
    try { localStorage.setItem('kn_calendario', c); } catch (e) { /* sin guardar */ }
    if (HOJA && HOJA.classList.contains('calendario')) setTimeout(function () { cierraHoja(); pinta(true); }, 0);
  }

  function bajar(ps, nombre) {
    var u = URL.createObjectURL(new Blob([D.ics(M, ps, 0, direccion)], { type: 'text/calendar;charset=utf-8' })), a = document.createElement('a');
    a.href = u; a.download = D.llano(nombre).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '.ics';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(u); }, 60000);
  }
  function decir(b, t) {
    var a = $('.portada .aviso');
    if (!a || !b.closest('.portada')) { a = b.nextElementSibling; if (!a || !a.classList.contains('aviso')) { a = document.createElement('p'); a.className = 'aviso'; a.setAttribute('role', 'status'); b.after(a); } }
    a.textContent = t;
  }
  function copiar(b, p) {
    var dice = function (t) { b.closest('dialog').querySelector('.aviso').textContent = t; };
    (navigator.clipboard ? navigator.clipboard.writeText(enlaceDe(p)) : Promise.reject()).then(function () { dice(L.copiado); }, function () { dice(L.noCopiado); });
  }

  /** T1178 · La capitana: el recordatorio de un partido o el enlace para inscribirse en su equipo, para pegarlo en el grupo. */
  function copiarMio(b, partido, equipo, pagar) {
    var p = partido && MIO.partido(partido), e = MIO.equipo(equipo || pagar);
    var t = pagar ? MIO.comoPagar(e, MIO.d(), M, L) : p ? MIO.recordatorio(p, M, L, IR.equipo) : di(L.yo.invita, { X: e.nombre, URL: new URL(window.MIEQUIPO.enlace(e), location.href).href });
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { decir(b, L.yo.copiado); }, function () { decir(b, t); });
  }
  /** No se ha podido guardar: se dice abajo unos segundos; lo que se ve ya ha vuelto a como estaba. */
  function noGuardado(que) {
    var a = document.getElementById('kn-dicho') || document.body.appendChild(document.createElement('p'));
    a.id = 'kn-dicho'; a.setAttribute('role', 'alert'); a.textContent = L.yo[que || 'noGuardado'];
    clearTimeout(noGuardado.t);
    noGuardado.t = setTimeout(function () { a.remove(); }, 7000);
  }

  /* ---------- lo que se toca ---------- */

  var arrastra = null;
  function eventos() {
    m.addEventListener('click', function (ev) {
      var b = ev.target.closest('button, a');
      if (!b) return;
      if (b.hasAttribute('data-wa')) { if (mandaWa(b)) ev.preventDefault(); return; }
      if (b.hasAttribute('data-cal')) return usaCalendario(b.getAttribute('data-cal'));
      if (b.hasAttribute('data-mi-temporada')) MIO.temporada(b.getAttribute('data-mi-temporada'));
      if (b.tagName === 'A') { if (/^#/.test(b.getAttribute('href') || '')) { alturas[location.hash] = window.scrollY; pulsado = true; if (b.getAttribute('href') === location.hash) { pulsado = false; pinta(); window.scrollTo(0, 0); } } return; }
      var g = function (k) { return b.getAttribute('data-' + k); }, h = function (k) { return b.hasAttribute('data-' + k); };
      if (h('voy') || h('ninguno')) return MIO.decir(h('ninguno') ? g('ninguno').split(' ') : [g('p')], g('voy') === '1', function () { pinta(true); });
      if (h('pide')) { MIO.abrePedir(g('pide')); pinta(true); var c0 = $('.pide h2'); if (c0) { c0.focus({ preventScroll: true }); c0.parentNode.scrollIntoView({ block: 'nearest' }); } return; } // el foco, al título: en el campo, el teclado del móvil taparía lo que cuesta
      if (h('pide-deja')) { MIO.dejaPedir(); return pinta(true); }
      if (h('pide-envia')) return MIO.pedir(function () { pinta(true); });
      if (h('pide-retira')) return MIO.retirar(g('pide-retira'), function () { pinta(true); });
      if (h('recordar') || h('enlace') || h('pagar')) return copiarMio(b, g('recordar'), g('enlace'), g('pagar'));
      if (h('sigue')) return MIO.seguir(g('sigue'), b.getAttribute('aria-pressed') !== 'true', function () { pinta(true); });
      if (h('mio-otra')) { MIO.otra(); return pinta(true); }
      if (h('otra-ficha')) { S.fichas = {}; return pinta(true); }
      if (h('cl')) { limpiar(); S.l = g('cl'); S.kopa = g('kopa') || ''; S.temp = String(M.liga(S.l).comp.ID_TEMPORADA) === String(M.actual.ID) ? '' : String(M.liga(S.l).comp.ID_TEMPORADA); modelo(); if (vista().v === 'clasificacion') { pinta(true); window.scrollTo(0, 0); } else { alturas[location.hash] = window.scrollY; pulsado = true; location.hash = 'clasificacion'; } return; }
      if (h('his')) { history.replaceState(null, '', g('his')); return pinta(true); }
      if (h('his-comparte') || h('his-baja') || h('his-enlace')) return comparteHis(b, HP || vista());
      if (h('cal-elige')) return eligeCalendario(M.partido(g('cal-elige')));
      if (h('ligas')) return abreLigas();
      if (h('l')) { limpiar(); S.l = g('l'); return elegido(); }
      if (h('w')) { limpiar(); S.w = g('w'); S.d = ''; return elegido(); }
      if (h('todas')) { limpiar(); return elegido(); }
      if (h('limpia')) { limpiar(); S.temp = ''; modelo(); return elegido(); }
      if (h('ros')) { clearInterval(reloj); reloj = 0; return gira(1); }
      if (h('paso')) return paso(+g('paso'));
      if (h('heq')) return paso(2, g('heq'));
      if (h('hque')) return paso(2, undefined, g('hque'));
      if (h('kopa')) S.kopa = g('kopa');
      else if (h('k')) return cuelga(+g('k'));
      else if (h('otra')) return verPista(PLN.suya);
      else if (h('cierra')) return cierraHoja();
      else if (h('mueve')) return cuelga(R.k + +g('mueve'));
      else if (h('seg')) guarda(g('seg'));
      else if (h('solo')) SOLO = apunta('kn_solo_sigo', SOLO.concat(g('solo')));
      else if (h('ya')) S.ya = g('ya');
      else if (h('res')) S.res = g('res');
      else if (h('formato')) { FORMATO = g('formato'); if (HP) return paso(2); }
      else if (h('pas')) S.pas = true;
      else if (h('mas')) S.mas += 30;
      else if (h('mios-todos')) S.mios = true;
      else if (h('hist')) S.hist = !S.hist;
      else if (h('d')) { S.d = g('d'); S.pas = false; }
      else if (h('ics-p')) { var p = M.partido(g('ics-p')); bajar([p], M.nombreLado(p, 'l') + ' ' + M.nombreLado(p, 'v')); usaCalendario('otro'); return setTimeout(function () { var f = $('.cal-f'); if (f) decir(f, L.bajado); }, 0); }
      else if (h('copia')) return copiar(b, M.partido(g('copia')));
      else return;
      pinta(true);
    });
    m.addEventListener('change', function (ev) {
      var x = ev.target;
      if (x.id !== 'ft') return;
      S.temp = x.value === String(M.actual.ID) ? '' : x.value; S.d = ''; S.mas = 30; S.hist = false;
      limpiar(); modelo(); pinta(true); abreLigas(); $('#ft').focus();
    });
    m.addEventListener('focusin', function (ev) { if (ev.target.id === 'q' || ev.target.id === 'qe') leerTodas(); });
    m.addEventListener('input', function (ev) { var pd = MIO.pide(); if (pd && ev.target.id === 'pide-texto') pd.texto = ev.target.value; if (pd && ev.target.name === 'pide-que') pd.que = ev.target.value; if (ev.target.id === 'q') sugerir(); if (ev.target.id === 'qe') buscaLiga(); });
    document.addEventListener('click', function (ev) { var s = document.getElementById('sug'); if (s && !ev.target.closest('.busca')) s.hidden = true; });
    m.addEventListener('keydown', function (ev) {
      var s = document.getElementById('sug'), en = ev.target.closest('.busca');
      if (en && s) {
        var xs = [].slice.call(s.querySelectorAll('button, a')), i = xs.indexOf(document.activeElement), q = document.getElementById('q');
        if (ev.key === 'Escape') { s.hidden = true; q.focus(); }
        else if (ev.key === 'Enter' && ev.target === q && !s.hidden && xs[0]) { ev.preventDefault(); xs[0].click(); }
        else if (ev.key === 'ArrowDown' && xs[i + 1] && !s.hidden) { ev.preventDefault(); xs[i + 1].focus(); }
        else if (ev.key === 'ArrowUp' && i >= 0) { ev.preventDefault(); (xs[i - 1] || q).focus(); }
        return;
      }
      if (R && ev.target.closest('.rack') && /^Arrow(Left|Right)$/.test(ev.key)) { ev.preventDefault(); cuelga(R.k + (ev.key === 'ArrowLeft' ? -1 : 1)); }
    });
    // Un toque dura hasta que llega su clic, un poco después de soltar; si no se sabe cuándo se suelta, segundo y medio.
    document.addEventListener('pointerdown', function () { dedo = Date.now() + 1500; }, true);
    document.addEventListener('pointerup', function () { dedo = Date.now() + 100; }, true);
    document.addEventListener('pointercancel', function () { dedo = 0; }, true);
    // El perchero, arrastrando con el dedo o el ratón; al soltar no cuenta como un toque.
    m.addEventListener('pointerdown', function (ev) { arrastra = R && ev.target.closest('.rack') ? { x: ev.clientX, k: R.k, mov: false } : null; });
    document.addEventListener('pointermove', function (ev) { if (!arrastra || !R) return; var n = arrastra.k - Math.round((ev.clientX - arrastra.x) / 46); if (n !== R.k) { arrastra.mov = true; cuelga(n); } });
    document.addEventListener('pointerup', function () {
      var mov = arrastra && arrastra.mov;
      arrastra = null;
      if (!mov) return;
      var para = function (e) { e.stopPropagation(); e.preventDefault(); };
      window.addEventListener('click', para, true);
      setTimeout(function () { window.removeEventListener('click', para, true); }, 0);
    });
    document.addEventListener('pointercancel', function () { arrastra = null; });
    window.addEventListener('resize', function () { if (R) cuelga(R.k); ajusta(m); encoge(); });
    window.addEventListener('scroll', encoge, { passive: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ajusta(m); encoge(); }); // con su letra, los nombres miden otra cosa
    // Otra pantalla: arriba del todo; con «atrás», donde se estaba.
    window.addEventListener('hashchange', function (ev) {
      deEnlace();
      var nueva = pulsado, x = vista(), era = String(ev.oldURL || '').split('#')[1] || '';
      pulsado = false;
      // La misma ficha: solo se abre o se cierra su hoja, sin mover lo de debajo.
      if (x.v === 'partido' && $('.duelo') && (era === 'partido-' + x.id || era.indexOf('partido-' + x.id + '-') === 0)) {
        atras = !!x.hoja && era === 'partido-' + x.id;
        if (x.hoja) abreHoja(x); else quitaHoja();
        return;
      }
      atras = false;
      pinta();
      window.scrollTo(0, nueva ? 0 : alturas[location.hash] || 0);
    });
  }

  /** Las ligas de la temporada en curso, como están en la base, y sus competiciones por ID: con ellas se sabe la clave de una liga («lunes-oro»). */
  function ligasDeAhora() {
    var com = {}, esta = [];
    (T.filas('COMPETICIONES') || []).forEach(function (c) { com[c.ID] = c; if (M.actual && String(c.ID_TEMPORADA) === String(M.actual.ID)) esta.push(String(c.ID)); });
    return { com: com, ligas: (T.filas('LIGAS') || []).filter(function (l) { return esta.indexOf(String(l.ID_COMPETICION)) >= 0; }) };
  }
  /** T1246 · El enlace que manda el gestor al grupo (#liga-lunes-oro-resultados): esa liga ya elegida, en lo suyo. */
  function deEnlace() {
    var D = window.DIRECCIONES, x = D && D.deEnlace(location.hash);
    if (!x) return;
    var y0 = ligasDeAhora(), todas = y0.ligas, com = y0.com;
    var l = todas.filter(function (y) { return String(y.ID) === x.liga || D.claveLiga(y, com[y.ID_COMPETICION], todas) === x.liga; })[0], e = l && M.entradaDe(l.ID);
    limpiar(); S.temp = ''; S.d = ''; // si ya no está, todas
    if (e && M.ligas.some(function (y) { return y.id === e; })) {
      S.l = e;
      if (x.tema === 'resultados') S.d = M.partidosLigas(ligas()).filter(function (p) { return p.ESTADO === 'Jugado'; }).map(function (p) { return p.FECHA; }).filter(function (f) { return f && f <= M.hoy; }).sort().pop() || '';
    }
    history.replaceState(null, '', x.tema === 'clasificacion' ? '#clasificacion' : '#partidos');
  }
  function abrir(el, ctx, def) {
    m = el; T = ctx.tablas; calc = def.calc; SERVIDOR = ctx.servidor || '';
    var u = new URL(location.href), p = u.searchParams.get('partido');
    if (p && !location.hash) history.replaceState(null, '', u.pathname + '#partido-' + encodeURIComponent(p));
    var leer = function () {
      return T.leer(TABLAS).then(function () { modelo(); deEnlace(); if (!antes) { antes = true; eventos(); MIO.abrir({ avisa: alDia, dice: noGuardado, textos: function () { return L; } }); } pinta(); }, function () { error(el, leer); });
    };
    if (CAB) CAB.alCambiar(function (k) { idioma = k; L = window.KN_TEXTOS[k]; if (antes) { modelo(); pinta(true); } });
    ctx.alCambiar(function (t) { if (antes && (TABLAS.indexOf(t) >= 0 || t === 'PLANTILLAS' || t === 'NOMBRES_JUGADORAS' || t === 'HISTORIAL_JUGADORAS')) alDia(); });
    leer();
  }
  function error(el, otra) {
    el.removeAttribute('aria-busy');
    el.innerHTML = '<div class="w"><section class="panel" role="alert"><p>' + esc(L.sinLeer) + '</p><button type="button" class="btn sep">' + esc(L.reintentar) + '</button></section></div>';
    el.querySelector('button').addEventListener('click', function () { if (typeof otra === 'function') otra(); else location.reload(); });
  }

  window.KN_PUBLICA = { abrir: abrir, error: error };
})();
