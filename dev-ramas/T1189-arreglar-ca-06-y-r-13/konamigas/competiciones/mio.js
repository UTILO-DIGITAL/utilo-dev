/*
 * Lo suyo, dentro de Competiciones · T1178 · web/konamigas/competiciones/mio.js de utilo-apps
 *
 * Cada equipo tiene una sola página, la pública. A quien juega en él y ha entrado se le añade lo que solo es de su equipo:
 * «¿Vas?» y cuántas van, en el próximo partido y en la ficha de cada uno; su capitana, su dorsal y sus compañeras; y a la
 * capitana, qué le falta a cada una, el enlace para inscribirse, el recordatorio para el grupo y las sanciones.
 * - «Mi equipo» (#mi-equipo) abre esa página; con dos equipos o más, «Mis equipos»: todos sus partidos por fecha y sus equipos.
 *   El mismo equipo en la Liga y en la Kopa cuenta como uno (club).
 * - Dos partidos a la vez salen juntos: elige una vez y la base deja el otro en «No puede». Si arbitra a esa hora, se avisa.
 * - La sesión es la de la plataforma (KANBAN.sesion, nucleo/acceso-supabase.js). Lo público se sigue leyendo sin ella
 *   (publica-supabase.js); aquí solo se piden mi_area y asistencia_decir, con la lógica de secciones/miarea.js.
 * - Sin sesión no se pinta nada de esto y lo guardado en el dispositivo se borra: al salir, al volver con «atrás» y al volver a la pestaña.
 * Las funciones html… no tocan la página: las prueba herramientas/probar-mi-equipo.js. Maquetas que vio Javi el 29/12/2026:
 * https://claude.ai/artifact/Gh3asFqGhULUHsMLoCFhHB y https://claude.ai/artifact/MVMQLvdW63fVavcTGsBNqe
 */
(function () {
  'use strict';
  var nodo = typeof window === 'undefined';
  var MA = nodo ? require('../secciones/miarea.js') : window.MIAREA, ME = nodo ? require('../secciones/miequipo.js') : window.MIEQUIPO;
  var di = (nodo ? require('./datos.js') : window.KN_DATOS).di;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function mayus(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  /* ======================= cálculos ======================= */

  function partidoDe(d, id) { return ((d && d.partidos) || []).filter(function (p) { return p.id === String(id); })[0] || null; }
  function clubDe(e) { return String(e.club || e.id); }
  /** Sus equipos, cada uno una vez: [{ club, nombre, es: [sus inscripciones] }]; primero, el que antes juega. */
  function clubes(d) {
    var prox = MA.proximos(d || {}), v = {}, out = [];
    ((d && d.equipos) || []).forEach(function (e) {
      var c = clubDe(e);
      if (!v[c]) out.push(v[c] = { club: c, nombre: e.nombre, es: [] });
      v[c].es.push(e);
    });
    function cuando(ids) { for (var i = 0; i < prox.length; i++) if (ids.indexOf(prox[i].equipo) >= 0) return i; return 1e6; }
    out.forEach(function (c) { c.es.sort(function (a, b) { return cuando([a.id]) - cuando([b.id]) || (a.liga ? 0 : 1) - (b.liga ? 0 : 1); }); c.orden = cuando(c.es.map(function (e) { return e.id; })); });
    return out.map(function (c, i) { return { c: c, i: i }; }).sort(function (a, b) { return a.c.orden - b.c.orden || a.i - b.i; }).map(function (x) { return x.c; });
  }
  /** Los otros partidos suyos que se pisan con este. */
  function choca(d, p) { return ((p.asistencia && p.asistencia.a_la_vez) || []).map(function (id) { return partidoDe(d, id); }).filter(Boolean); }
  /** Sus próximos por fecha, sin repetir, en grupos: los que se pisan, juntos. [[p], [p, q]] */
  function grupos(d) {
    var visto = {}, out = [];
    MA.proximos(d).forEach(function (p) {
      if (visto[p.id]) return;
      var g = [], cola = [p];
      while (cola.length) {
        var x = cola.shift();
        if (visto[x.id]) continue;
        visto[x.id] = 1; g.push(x);
        cola = cola.concat(choca(d, x));
      }
      out.push(g.sort(function (a, b) { return ((a.fecha + a.hora) > (b.fecha + b.hora)) - ((a.fecha + a.hora) < (b.fecha + b.hora)); }));
    });
    return out;
  }

  /* ======================= lo que se pinta (d: mi_area; M: datos.js; L: textos.js) ======================= */

  /** «Vais 7, 1 no puede y 3 sin decir»; '' si no hay nadie. */
  function cuantas(a, L) {
    var Y = L.yo, n = [['van', Y.vais], ['no', Y.noPueden], ['sin', Y.sinDecir]].filter(function (x) { return (a[x[0]] || []).length; }).map(function (x) { return di(x[1], { N: a[x[0]].length }); });
    return n.length ? mayus(lista(n, L)) : '';
  }
  function lista(xs, L) { return xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' ' + L.yo.y + ' ' + xs[xs.length - 1]; }
  /** Cómo se llama su equipo en un partido; si juega con el mismo nombre en los dos que se pisan, con su liga. */
  function con(p, otros) { return p.equipo_nombre + (otros.some(function (o) { return o.id !== p.id && o.equipo_nombre === p.equipo_nombre; }) && p.liga ? ' (' + p.liga + ')' : ''); }
  function boton(p, voy, t, on) { return '<button type="button" data-p="' + esc(p.id) + '" data-voy="' + (voy ? 1 : 0) + '" aria-pressed="' + !!on + '">' + esc(t) + '</button>'; }
  function arbitra(p, L) {
    var a = p.asistencia && p.asistencia.puedo && p.arbitra;
    return a ? '<p class="ojo">' + esc(di(a.campo ? L.yo.arbitras : L.yo.arbitrasSin, { HORA: a.hora, CAMPO: a.campo })) + '</p>' : '';
  }
  /** «¿Vas?»: Voy, No puedo y cuántas van. A la capitana que no juega, solo cuántas. */
  function htmlVas(p, d, L) {
    var a = p && p.asistencia, r = a ? MA.respuesta(p) : '', c = a ? cuantas(a, L) : '', Y = L.yo;
    if (!a || (!r && !c)) return '';
    var nota = '', ch = a.puedo ? choca(d, p) : [], va = ch.filter(function (x) { return MA.respuesta(x) === 'voy'; })[0];
    if (ch.length) nota = r === 'voy' ? di(Y.quedaNo, { X: lista(ch.map(function (x) { return con(x, [p]); }), L) }) : va ? di(Y.vasCon, { X: con(va, [p]) }) : di(Y.aLaVezCon, { X: lista(ch.map(function (x) { return con(x, [p]); }), L) });
    return '<div class="voy">' + (r ? '<b>' + esc(Y.vas) + '</b>' : '') +
      (!r ? '' : a.puedo ? '<div role="group" aria-label="' + esc(Y.vasPartido) + '">' + boton(p, true, Y.voy, r === 'voy') + boton(p, false, Y.noPuedo, r === 'no') + '</div>' : '<p>' + esc(r === 'voy' ? Y.dijisteSi : Y.dijisteNo) + '</p>') +
      (c ? '<p>' + esc(c) + '</p>' : '') + (nota ? '<p class="ojo">' + esc(nota) + '</p>' : '') + arbitra(p, L) + '</div>';
  }
  /** Quién va, quién no puede y quién no lo ha dicho, con sus nombres (la ficha del partido). */
  function htmlQuien(p, L) {
    var a = p && p.asistencia, g = a ? [['van', L.yo.van], ['no', L.yo.no], ['sin', L.yo.sin]].filter(function (x) { return (a[x[0]] || []).length; }) : [];
    return !g.length ? '' : '<section class="panel quien"><div class="tit"><h2>' + esc(L.yo.quienVa) + '</h2><small>' + esc(L.yo.soloEquipo) + '</small></div>' + g.map(function (x) {
      return '<h3 class="fe">' + esc(x[1]) + ', ' + a[x[0]].length + '</h3><p>' + a[x[0]].map(function (n) { return '<span class="nj">' + esc(n.nombre) + (n.yo ? ' ' + esc(L.yo.tu) : '') + '</span>'; }).join('') + '</p>';
    }).join('') + '</section>';
  }

  /** Un partido suyo en una lista: el día y la hora, con qué equipo y contra quién; toca y abre su ficha, si está en la web. */
  function cabPartido(p, M, L) {
    var hay = M.partido(p.id), t = hay ? 'a' : 'div';
    return '<' + t + ' class="tpa"' + (hay ? ' href="#partido-' + esc(p.id) + '"' : '') + '><b>' + esc(M.largo(p.fecha) + (p.hora ? ', ' + p.hora : '')) + '</b><span>' + esc(p.equipo_nombre) + '</span><small>' +
      esc(di(L.contraX, { X: p.rival ? p.rival_nombre : L.porDecidir })) + (p.campo ? '. ' + esc(p.campo) : '') + '</small></' + t + '>';
  }
  /** Los que se pisan y aún no ha elegido: juntos, y se elige una vez. */
  function htmlJuntos(g, M, L) {
    var Y = L.yo, no = g.every(function (p) { return MA.respuesta(p) === 'no'; });
    return '<div class="tuyo oscuro junto"><h3>' + esc(di(Y.aLaVez, { DIA: M.largo(g[0].fecha) })) + '</h3><p>' + esc(Y.eligeUno) + '</p>' + g.map(function (p) { return cabPartido(p, M, L) + arbitra(p, L); }).join('') +
      '<div class="voy"><div class="una" role="group" aria-label="' + esc(Y.conCual) + '">' + g.map(function (p) { return boton(p, true, di(Y.voyCon, { X: con(p, g) }), false); }).join('') +
      '<button type="button" data-ninguno="' + esc(g.map(function (p) { return p.id; }).join(' ')) + '" aria-pressed="' + no + '">' + esc(Y.aNinguno) + '</button></div></div></div>';
  }
  function htmlGrupo(g, d, M, L) {
    var puede = g.length > 1 && g.every(function (p) { return p.asistencia && p.asistencia.puedo; });
    if (puede && !g.some(function (p) { return MA.respuesta(p) === 'voy'; })) return htmlJuntos(g, M, L);
    return g.map(function (p) {
      var va = puede && MA.respuesta(p) === 'no' && choca(d, p).filter(function (x) { return MA.respuesta(x) === 'voy'; })[0];
      return '<div class="tuyo">' + cabPartido(p, M, L) + (va ? '<div class="voy"><p>' + esc(di(L.yo.noVas, { X: con(va, g) })) + '</p><div class="una">' + boton(p, true, L.yo.cambiar, false) + '</div>' + arbitra(p, L) + '</div>' : htmlVas(p, d, L)) + '</div>';
    }).join('');
  }
  /** La liga de una inscripción suya, y cómo va si ya ha jugado. */
  function suLiga(e, d, M, L) {
    var juega = (e.pts || 0) > 0 || (d.partidos || []).some(function (p) { return p.equipo === e.id && p.estado === 'Jugado'; }), l = M.equipo(e.id) && M.liga(M.equipo(e.id).ID_LIGA);
    return (l ? l.nombre : e.liga_nombre || e.competicion || '') + (!e.liga ? '. ' + L.yo.sinLiga : e.puesto && juega ? '. ' + di(L.yo.vas1, { P: M.ord(e.puesto) }) : '');
  }
  /** «Mis equipos», con dos o más: todos sus partidos por fecha y sus equipos. todos: también los de más allá de los cinco primeros. */
  function htmlMisEquipos(d, M, L, todos) {
    var g = grupos(d), Y = L.yo, n = 5;
    return '<div class="w"><h1 class="h">' + esc(Y.misEquipos) + '</h1><section class="panel mios"><div class="tit"><h2>' + esc(Y.tusPartidos) + '</h2></div>' +
      (g.length ? (todos ? g : g.slice(0, n)).map(function (x) { return htmlGrupo(x, d, M, L); }).join('') + (g.length > n && !todos ? '<button type="button" class="lnk" data-mios-todos>' + esc(di(L.verPartidos, { N: g.reduce(function (s, x) { return s + x.length; }, 0) })) + '</button>' : '') : '<p class="vacio">' + esc(Y.sinProximos) + '</p>') + '</section>' +
      '<section class="panel"><div class="tit"><h2>' + esc(Y.tusEquipos) + '</h2></div><div class="pars">' + clubes(d).map(function (c) {
        return '<a class="tpa eqs" href="#equipo-' + esc(c.es[0].id) + '"><b>' + esc(c.nombre) + '</b>' + c.es.map(function (e) { return '<small>' + esc(suLiga(e, d, M, L)) + '</small>'; }).join('') + '</a>';
      }).join('') + '</div></section></div>';
  }

  /** «dorsal, talla» (mi_area.falta) → «el dorsal y la talla», en su idioma. */
  function queFalta(f, L) { return lista(String(f || '').split(', ').map(function (x) { return L.yo.faltas[x] || x; }), L); }
  function persona(x, cap, L) {
    var Y = L.yo, f = cap && x.falta, t = f === 'esperando a su tutor' ? (x.yo ? Y.tuTutor : Y.suTutor) : f ? di(x.yo ? Y.teFalta : Y.leFalta, { Q: queFalta(f, L) }) : '';
    return '<li><b>' + esc(x.dorsal || '–') + '</b><span>' + esc(x.nombre) + (x.yo ? ' ' + esc(Y.tu) : '') + (t ? '<small>' + esc(t) + '</small>' : '') + '</span></li>';
  }
  function personas(xs, cap, L) { return '<ul class="gente">' + xs.map(function (x) { return persona(x, cap, L); }).join('') + '</ul>'; }
  function plegada(t, x) { return '<details class="pleg"><summary>' + esc(t) + '</summary>' + x + '</details>'; }
  function dinero(n, L) { var s = (Math.round(Number(n || 0) * 100) / 100).toFixed(2).replace(/\.00$/, ''); return (L.yo.y === 'and' ? '€' + s : s.replace('.', ',') + ' €'); }
  /** El día dentro de una frase: «el viernes 1 de enero» (en inglés, con su mayúscula). */
  function dia(f, M, L) { var t = M.largo(f); return L.yo.y === 'and' ? t : t.charAt(0).toLowerCase() + t.slice(1); }
  function carta(e, M, L) {
    var c = e.carta;
    return !c ? '' : c.no_hay ? L.yo.cartaNo : c.usada ? di(L.yo.cartaUsada, { DIA: dia(c.usada, M, L) }) : di(L.yo.cartaSi, { N: c.dias });
  }
  /** Lo de una inscripción suya que solo ve su equipo. h: el nombre de la liga, si el equipo tiene más de una. */
  function htmlInscripcion(e, d, M, L, h) {
    var Y = L.yo, cap = !!e.soy_capitana, pl = e.plantilla || [], filas = [], wa = e.capitana && ME.whatsapp(e.capitana.telefono), out = h ? '<h3 class="fe">' + esc(h) + '</h3>' : '';
    if (!e.liga) out += '<p class="caja"><b>' + esc(Y.sinLiga) + '.</b> ' + esc(e.estado === 'Solicitada' ? Y.revisando : Y.cuandoCierre) + '</p>';
    else if (!(d.partidos || []).some(function (p) { return p.equipo === e.id; })) out += '<p class="caja"><b>' + esc(Y.sinCalendario) + '</b> ' + esc(Y.preparando) + '</p>';
    if (e.capitana && !e.capitana.yo) filas.push([Y.capitana, esc(e.capitana.nombre) + (wa ? '<br><a href="' + esc(wa) + '" target="_blank" rel="noopener">' + esc(di(Y.whatsapp, { T: ME.telefono(e.capitana.telefono) })) + '</a>' : '')]);
    if (e.dorsal) filas.push([Y.dorsal, esc(e.dorsal)]);
    if (e.carta) filas.push([Y.carta, esc(carta(e, M, L))]);
    if (filas.length) out += '<dl class="suyos">' + filas.map(function (f) { return '<div><dt>' + esc(f[0]) + '</dt><dd>' + f[1] + '</dd></div>'; }).join('') + '</dl>';
    if (!cap) {
      var otras = pl.filter(function (x) { return !x.yo; });
      return out + (otras.length ? plegada(di(Y.companeras, { N: otras.length }), personas(otras, false, L)) : '<p class="vacio">' + esc(Y.nadieMas) + '</p>');
    }
    var p = MA.proximos(d).filter(function (x) { return x.equipo === e.id && x.asistencia; })[0], sin = p ? (p.asistencia.sin || []).length : 0;
    if (sin) out += '<div class="caja"><p><b>' + esc(di(Y.faltanDecir, { N: sin })) + '</b> ' + esc(di(Y.delDia, { DIA: dia(p.fecha, M, L) })) + '</p><button type="button" class="btn" data-recordar="' + esc(p.id) + '">' + esc(Y.copiarRec) + '</button></div>';
    var faltan = pl.filter(function (x) { return x.falta; }), bien = pl.filter(function (x) { return !x.falta; });
    out += '<h3 class="fe">' + esc(pl.length ? faltan.length ? di(Y.lesFalta, { N: faltan.length, T: pl.length }) : Y.completas : Y.nadie) + '</h3>' + (faltan.length ? personas(faltan, true, L) : '') +
      '<button type="button" class="btn sep" data-enlace="' + esc(e.id) + '">' + esc(Y.copiarEnl) + '</button>' + (bien.length ? plegada(di(Y.listas, { N: bien.length }), personas(bien, true, L)) : '');
    var ss = e.sanciones || [], debe = ss.reduce(function (s, x) { return s + (x.pagada ? 0 : Number(x.importe || 0)); }, 0);
    if (ss.length) out += '<h3 class="fe">' + esc(Y.sanciones + (debe ? '. ' + di(Y.debeis, { N: dinero(debe, L) }) : '')) + '</h3><ul class="gente multas">' + ss.map(function (s) {
      return '<li><span>' + esc(s.tipo || s.motivo || Y.sancion) + '<small>' + esc([s.fecha ? M.corto(s.fecha) : '', s.tipo && s.motivo && s.motivo !== s.tipo ? s.motivo : ''].filter(Boolean).join('. ')) + '</small></span><b>' + (Number(s.importe) ? esc(dinero(s.importe, L)) + '<small>' + esc(s.pagada ? Y.pagada : Y.sinPagar) + '</small>' : '') + '</b></li>';
    }).join('') + '</ul>';
    return out;
  }
  /** Lo que solo ve su equipo, en la página del equipo; id: la inscripción que se mira, la primera. */
  function htmlDentro(id, d, M, L) {
    var c = clubes(d).filter(function (x) { return x.es.some(function (e) { return e.id === id; }); })[0];
    if (!c) return '';
    var es = c.es.filter(function (e) { return e.id === id; }).concat(c.es.filter(function (e) { return e.id !== id; }));
    return '<section class="panel dentro"><div class="tit"><h2>' + esc(L.yo.dentro) + '</h2><small>' + esc(L.yo.soloEquipo) + '</small></div>' +
      es.map(function (e) { return htmlInscripcion(e, d, M, L, es.length > 1 ? suLiga(e, d, M, L).replace(/\..*$/, '') : ''); }).join('') + '</section>';
  }
  /** Un equipo suyo que aún no está en la web (sin liga, o su competición no se enseña): solo lo ve ella. */
  function htmlSinWeb(id, d, M, L) {
    var e = ((d && d.equipos) || []).filter(function (x) { return x.id === id; })[0];
    if (!e) return '';
    var ps = MA.proximos(d).filter(function (p) { return p.equipo === id; });
    return '<div class="w"><section class="portada oscuro"><h1>' + esc(e.nombre) + '</h1><p>' + esc(e.liga_nombre || e.competicion || '') + '. ' + esc(L.yo.sinWeb) + '</p></section>' +
      (ps.length ? '<section class="panel mios"><div class="tit"><h2>' + esc(L.yo.tusPartidos) + '</h2></div>' + ps.map(function (p) { return htmlGrupo([p], d, M, L); }).join('') + '</section>' : '') + htmlDentro(id, d, M, L) + '</div>';
  }
  function htmlSinEquipo(d, L, IR) {
    var Y = L.yo;
    return '<div class="w"><section class="panel"><h1 class="t3">' + esc(Y.sinEquipo) + '</h1><p>' + esc(Y.sinEquipoTxt) + '</p><div class="fila sep sin"><a class="btn ac" href="' + esc(IR.inscripcion) + '?f=jugadora">' + esc(Y.inscribirme) + '</a><a class="btn" href="' + esc(IR.inscripcion) + '?f=banco">' + esc(Y.busco) + '</a></div>' +
      (d.ficha ? '' : '<p class="ej">' + esc(Y.eresStaff) + ' <a href="' + esc(IR.staff) + '">' + esc(Y.aStaff) + '</a></p>') + '</section></div>';
  }
  function htmlEspera(L) { return '<div class="w"><section class="panel" role="status" aria-label="' + esc(L.cargando) + '"><i class="esq esq-fila"></i><i class="esq esq-fila"></i><i class="esq esq-fila"></i></section></div>'; }
  /** No se ha podido leer (o la sesión ha caducado: fuera, y hay que volver a entrar). */
  function htmlFallo(fuera, L, IR) {
    return '<div class="w"><section class="panel" role="alert"><p>' + esc(fuera ? L.yo.caducada : L.yo.sinLeer) + '</p>' + (fuera ? '<a class="btn ac sep" href="' + esc(IR.entrar) + '">' + esc(L.entrarPortal) + '</a>' : '<button type="button" class="btn sep" data-mio-otra>' + esc(L.reintentar) + '</button>') + '</section></div>';
  }
  /** El texto para el grupo de WhatsApp: cuándo, contra quién, dónde y quién no ha dicho si va. */
  function recordatorio(p, M, L, url) {
    var Y = L.yo, sin = ((p.asistencia || {}).sin || []).filter(function (x) { return !x.yo; }).map(function (x) { return x.nombre; });
    return di(Y.rec, { DIA: dia(p.fecha, M, L), HORA: p.hora || '--:--', X: p.rival_nombre }) + (sin.length ? ' ' + di(Y.recSin, { N: sin.length, Q: lista(sin, L), URL: url }) : '');
  }

  var API = { clubes: clubes, choca: choca, grupos: grupos, cuantas: cuantas, htmlVas: htmlVas, htmlQuien: htmlQuien, htmlMisEquipos: htmlMisEquipos, htmlDentro: htmlDentro,
    htmlSinWeb: htmlSinWeb, htmlSinEquipo: htmlSinEquipo, htmlFallo: htmlFallo, htmlEspera: htmlEspera, recordatorio: recordatorio, queFalta: function (f, L) { return queFalta(f, L); } };
  if (nodo) { module.exports = API; return; }

  /* ======================= la sesión y los datos ======================= */

  var IR = window.DIRECCIONES || {}, CAB = window.KN_CABECERA, UG = window.UG;
  var X = { d: null, estado: 'fuera', enviando: false }, avisa = null, dice = null, correo = '', directo = null, leido = 0;

  function dentro() { return !!(UG && MA && IR.sesion && IR.sesion()); }
  /** Fuera: ni en la página ni en el dispositivo queda nada suyo. */
  function olvidar() {
    X.d = null; X.estado = 'fuera'; X.enviando = false; X.cola = null; correo = '';
    if (directo) { directo.cerrar(); directo = null; }
    try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf('konamigas-miarea:') === 0) localStorage.removeItem(k); }); sessionStorage.removeItem('kn_mi_temporada'); } catch (e) { /* sin guardar */ }
    if (CAB && CAB.yo) CAB.yo();
  }
  var ctx = {
    get correo() { return correo; },
    llamar: function (fn, args) { return UG.capa().rpc(fn, args[0] || {}); },
    abierta: function () { return !!correo && dentro(); },
    enDirecto: function (t, f) { return UG.enDirecto(t, f); },
    aviso: function () { if (dice) dice(); }
  };
  function poner(d) {
    if (!correo) return;
    X.d = d; X.estado = 'listo';
    if (CAB && CAB.yo) CAB.yo({ i: String((d.ficha && d.ficha.nombre) || correo).charAt(0).toUpperCase(), n: clubes(d).length });
    avisa();
  }
  /** forzar: a la base, aunque se acabe de leer. */
  function leer(forzar) {
    if (!dentro()) { if (correo || X.d) { olvidar(); avisa(); } else olvidar(); return; }
    var c = String(UG.correo() || '').toLowerCase();
    if (c !== correo) { if (correo) olvidar(); correo = c || 'yo'; }
    if (!X.d) X.estado = 'pidiendo';
    leido = Date.now();
    var de = correo;
    MA.pedir(ctx, function (d) { if (correo === de && !X.enviando) poner(d); }, forzar).then(function () {
      if (!directo && correo === de) directo = MA.enDirecto(ctx, function (d) { if (correo === de && !X.enviando) poner(d); });
    }, function (e) {
      if (correo !== de) return;
      var fuera = !!(e && (e.acceso || /^ACCESO:/.test(e.message || '')));
      if (fuera) olvidar();
      if (!X.d) X.estado = fuera ? 'caducada' : 'fallo';
      avisa();
    });
  }
  /** o: { avisa (hay algo nuevo que pintar), dice (no se ha podido guardar) } */
  API.abrir = function (o) {
    avisa = o.avisa; dice = o.dice;
    leer();
    // Ha salido (o ha entrado otra) en otra pestaña o en la plataforma, y vuelve aquí, también con «atrás».
    window.addEventListener('pageshow', function (ev) { if (ev.persisted) leer(true); });
    window.addEventListener('storage', function (ev) { if (!ev.key || /^(local_)?sb_/.test(ev.key)) { if (dentro() !== !!correo || (correo && String(UG.correo() || '').toLowerCase() !== correo)) leer(); } });
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible' && (dentro() !== !!correo || Date.now() - leido > 20000)) leer(true); });
  };
  API.otra = function () { X.estado = 'pidiendo'; leer(true); };
  /** Lo suyo, solo mientras la sesión sigue abierta: se mira cada vez que se pinta. */
  API.d = function () { if (X.d && !dentro()) olvidar(); return X.d; };
  API.estado = function () { return X.estado; };
  API.dentro = dentro;
  /** Voy (o No puedo) en unos partidos; pintar: al momento. */
  API.decir = function (ids, voy, pintar) {
    var ya = true;
    ids.forEach(function (id) { MA.decir(ctx, X, id, voy, function (d) { if (ya) { X.d = d; } else poner(d); }); });
    ya = false;
    pintar();
  };
  API.partido = function (id) { return partidoDe(API.d(), id); };
  API.equipo = function (id) { var d = API.d(); return ((d && d.equipos) || []).filter(function (e) { return e.id === String(id); })[0] || null; };
  window.KN_MIO = API;
})();
