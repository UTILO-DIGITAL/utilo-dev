/*
 * Lo suyo, dentro de Competiciones · T1178 · web/konamigas/competiciones/mio.js de utilo-apps
 *
 * Cada equipo tiene una sola página, la pública. A quien juega en él y ha entrado se le añade lo que solo es de su equipo:
 * «¿Vas?» y cuántas van, en el próximo partido y en la ficha de cada uno; su capitana, su dorsal y sus compañeras; y a la
 * capitana, qué le falta a cada una, el enlace para inscribirse, el recordatorio para el grupo y las sanciones.
 * - «Mi equipo» (#mi-equipo) abre esa página; con dos equipos o más, «Mis equipos»: todos sus partidos por fecha y sus equipos.
 *   El mismo equipo en la Liga y en la Kopa cuenta como uno (club).
 * - T1199 · A todo el equipo, el recordatorio para el grupo. A la capitana, su panel:
 *   lo que falta por pagar (por equipo, no por jugadora), las sanciones y a quién le falta algo de la inscripción.
 * - T1199 · Su perfil (#perfil), los equipos que sigue (mi_area.sigue, en su cuenta) y lo que ve un socio que mira a una (?ver=).
 * - T1254 · Quién va: una barra debajo de «¿Vas?» que se abre con los nombres (htmlVan), para todo el equipo. Su capitana, desde el partido,
 *   pide corregir el acta (hasta 7 días después) o aplazarlo (htmlPedir, partido_pedir); las demás ven qué se ha pedido y la respuesta.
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
  var JU = nodo ? require('./jugadora.js') : window.KN_JUGADORA; // T1239: su historial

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
  /** T1245 · Sus ligas que salen en la web y ya tienen partidos, sin repetir; primero, la que antes juega. */
  function ligasDe(d, M) {
    var out = [];
    clubes(d).forEach(function (c) {
      c.es.forEach(function (e) {
        var q = M.equipo(e.id), id = q && M.entradaDe(q.ID_LIGA), x = id && M.ligas.filter(function (l) { return l.id === id; })[0];
        if (x && out.indexOf(id) < 0 && M.partidosLigas([x]).length) out.push(id);
      });
    });
    return out;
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

  function lista(xs, L) { return xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' ' + L.yo.y + ' ' + xs[xs.length - 1]; }
  /** Cómo se llama su equipo en un partido; si juega con el mismo nombre en los dos que se pisan, con su liga. */
  function con(p, otros) { return p.equipo_nombre + (otros.some(function (o) { return o.id !== p.id && o.equipo_nombre === p.equipo_nombre; }) && p.liga ? ' (' + p.liga + ')' : ''); }
  function boton(p, voy, t, on) { return '<button type="button" data-p="' + esc(p.id) + '" data-voy="' + (voy ? 1 : 0) + '" aria-pressed="' + !!on + '">' + esc(t) + '</button>'; }
  function arbitra(p, L) {
    var a = p.asistencia && p.asistencia.puedo && p.arbitra;
    return a ? '<p class="ojo">' + esc(di(a.campo ? L.yo.arbitras : L.yo.arbitrasSin, { HORA: a.hora, CAMPO: a.campo })) + '</p>' : '';
  }
  /** T1254 · Cuántas van de su equipo: una barra y, al tocarla, los nombres y el recordatorio para el grupo. '' si no hay nadie. */
  function htmlVan(p, d, L, hex) {
    var Y = L.yo, a = (p && p.asistencia) || {}, n = function (k) { return (a[k] || []).length; }, v = n('van'), t = v + n('sin') + n('no');
    return !t ? '' : '<details class="van" data-abre="van-' + esc(p.id) + '"><summary data-van="' + esc(p.id) + '"><span class="vt"><b>' + esc(Y.tuEquipo) + '</b><span>' + esc(di(Y.deVan, { N: v, T: t })) + '</span></span>' +
      '<span class="vbar"><i style="width:' + Math.round(100 * v / t) + '%' + (hex ? ';background:' + esc(hex) : '') + '"></i></span></summary><dl>' +
      [['van', Y.van], ['sin', Y.sin], ['no', Y.no]].filter(function (x) { return n(x[0]); }).map(function (x) {
        return '<div><dt>' + esc(x[1]) + ', ' + n(x[0]) + '</dt><dd>' + a[x[0]].map(function (q) { return esc(q.nombre) + (q.yo ? ' ' + esc(Y.tu) : ''); }).join(', ') + '</dd></div>';
      }).join('') + '</dl><p>' + esc(Y.soloEquipo) + '.</p>' + (n('sin') && !(d && d.viendo) ? '<button type="button" data-recordar="' + esc(p.id) + '">' + esc(Y.copiarRec) + '</button>' : '') + '</details>';
  }
  /** «¿Vas?»: Voy, No puedo y quién va. A la capitana que no juega, solo quién va. hex: el color de su equipo. */
  function htmlVas(p, d, L, hex) {
    var a = p && p.asistencia, r = a ? MA.respuesta(p) : '', c = a ? htmlVan(p, d, L, hex) : '', Y = L.yo;
    if (!a || (!r && !c)) return '';
    var nota = '', ch = a.puedo ? choca(d, p) : [], va = ch.filter(function (x) { return MA.respuesta(x) === 'voy'; })[0];
    if (ch.length) nota = r === 'voy' ? di(Y.quedaNo, { X: lista(ch.map(function (x) { return con(x, [p]); }), L) }) : va ? di(Y.vasCon, { X: con(va, [p]) }) : di(Y.aLaVezCon, { X: lista(ch.map(function (x) { return con(x, [p]); }), L) });
    return '<div class="voy">' + (r ? '<b>' + esc(Y.vas) + '</b>' : '') +
      (!r ? '' : a.puedo ? '<div role="group" aria-label="' + esc(Y.vasPartido) + '">' + boton(p, true, Y.voy, r === 'voy') + boton(p, false, Y.noPuedo, r === 'no') + '</div>' : '<p>' + esc(r === 'voy' ? Y.dijisteSi : Y.dijisteNo) + '</p>') +
      (nota ? '<p class="ojo">' + esc(nota) + '</p>' : '') + arbitra(p, L) + c + '</div>';
  }
  /* ---------- T1254 · lo que pide la capitana desde un partido ---------- */

  /** Lo último que pidió su equipo de un partido y, a su capitana, pedirlo. st: el formulario abierto, { id, que, texto, error, enviando }. */
  function htmlPedir(p, d, M, L, st) {
    var Y = L.yo, K = Y.pide, q = p && p.peticion, x = p && p.pedir, out = '';
    if (!q && !x) return '';
    var cap = !d.viendo && (d.equipos || []).some(function (e) { return e.id === p.equipo && e.soy_capitana; });
    var quien = function (a, que, t) { return a ? di(que === 'aplazar' ? t[1] : t[0], { X: a }) : t[2]; };
    st = st && st.id === p.id && (x || st.que == null) ? st : null;
    if (q && !(st && st.que != null)) {
      var abierta = q.estado === 'Abierta', apl = q.que === 'aplazar', bien = q.estado === 'Hecha', m = p.mios == null || p.suyos == null ? '' : p.mios + '–' + p.suyos;
      out += '<h2>' + esc(abierta ? K.recibido : apl ? (bien ? K.aplazado : K.noAplaza) : bien ? (m ? di(K.corregido, { M: m }) : K.corregidoSin) : K.estaBien) + '</h2>' +
        '<div class="caja"><b>' + esc(apl ? K.aplazar : di(K.cambiar, { X: K.que[q.que].toLowerCase() })) + '</b>' + (q.texto ? '<p>«' + esc(q.texto) + '»</p>' : '') +
        (abierta ? '<small>' + esc(quien(q.a, q.que, K.loMira) + ' ' + K.saldra) + '</small>' : q.respuesta ? '<p>' + esc(di(K.responde, { X: q.a || 'Konamigas' })) + ' ' + esc(q.respuesta) + '</p>' : '') + '</div>' +
        (abierta && cap ? '<button type="button" class="btn" data-pide-retira="' + esc(p.id) + '"' + (st && st.enviando ? ' disabled' : '') + '>' + esc(K.retirar) + '</button>' : '') + (abierta && st && st.error ? '<p class="mal" role="alert">' + esc(st.error) + '</p>' : '');
    }
    if (x && !(st && st.que != null)) out += '<div class="abre"><button type="button" class="btn" data-pide="' + esc(p.id) + '">' + esc(x.que === 'aplazar' ? K.aplazar : K.pedir) + '</button>' + (x.hasta ? '<small>' + esc(di(K.hasta, { DIA: dia(x.hasta, M, L) })) + '</small>' : '') + '</div>';
    if (x && st && st.que != null) {
      var aplaza = x.que === 'aplazar', multa = x.importe ? dinero(x.importe, L) : '';
      out += '<h2 tabindex="-1">' + esc(aplaza ? K.aplazar : K.queCambia) + '</h2>' + (aplaza ? '<p>' + esc(K.otroDia) + '</p><div class="caja"><b>' +
          esc(x.gratis ? K.gratis : di(x.usada || !x.dias ? K.cuestaUsada : K.cuesta, { N: x.dias, E: multa })) + '</b><small>' +
          esc(x.gratis ? K.gratisNota : [x.usada ? di(K.yaUsada, { DIA: dia(x.usada, M, L) }) : '', x.rival ? di(K.reparto, { A: dinero(x.rival, L), B: dinero(x.arbitro || 0, L) }) : '', x.usada ? '' : di(K.conDias, { N: x.min })].filter(Boolean).join(' ')) + '</small></div>'
        : '<fieldset><legend class="oculto">' + esc(K.queCambia) + '</legend>' + ['resultado', 'goles', 'otra'].map(function (k) {
          return '<label class="op"><input type="radio" name="pide-que" id="pide-' + k + '" value="' + k + '"' + (st.que === k ? ' checked' : '') + '>' + esc(K.que[k]) + '</label>';
        }).join('') + '</fieldset>') +
        '<label class="cuenta" for="pide-texto">' + esc(aplaza ? K.porQue : K.cuentanos) + '</label><textarea id="pide-texto" rows="3" maxlength="300" placeholder="' + esc(aplaza ? K.ejAplazar : K.ejActa) + '">' + esc(st.texto || '') + '</textarea>' +
        '<small>' + esc(quien(x.a, x.que, K.llega)) + '</small>' + (st.error ? '<p class="mal" role="alert">' + esc(st.error) + '</p>' : '') +
        '<div class="fila"><button type="button" class="btn ac" data-pide-envia="' + esc(p.id) + '"' + (st.enviando ? ' disabled' : '') + '>' + esc(K.enviar) + '</button><button type="button" class="btn" data-pide-deja>' + esc(K.cancelar) + '</button></div>';
    }
    return '<section class="panel pide">' + out + '</section>';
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
      return '<div class="tuyo">' + cabPartido(p, M, L) + (va ? '<div class="voy"><p>' + esc(di(L.yo.noVas, { X: con(va, g) })) + '</p><div class="una">' + boton(p, true, L.yo.cambiar, false) + '</div>' + arbitra(p, L) + '</div>' : htmlVas(p, d, L, M.hex ? M.hex(p.equipo) : '')) + '</div>';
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
  function dinero(n, L) { var s = (Math.round(Number(n || 0) * 100) / 100).toFixed(2).replace(/\.00$/, ''); return (L.yo.y === 'and' ? '€' + s : s.replace('.', ',') + '\u00a0€'); }
  /** El día dentro de una frase: «el viernes 1 de enero» (en inglés, con su mayúscula). */
  function dia(f, M, L) { var t = M.largo(f); return L.yo.y === 'and' ? t : t.charAt(0).toLowerCase() + t.slice(1); }
  /** T1254 · «Aplazar un partido», en la página de su equipo: si le queda el suyo, quién lo pide y cómo funciona. */
  function htmlCarta(es, d, M, L) {
    var Y = L.yo, A = L.aplaza, cs = es.filter(function (e) { return e.carta; });
    return !cs.length ? '' : '<section class="panel aplaza"><div class="tit"><h2>' + esc(Y.carta) + '</h2></div>' + cs.map(function (e) {
      var c = e.carta, quien = e.soy_capitana || (e.capitana && e.capitana.yo) ? Y.cartaTu : e.capitana ? di(Y.cartaCap, { X: String(e.capitana.nombre).split(' ')[0] }) : Y.cartaAlguien;
      return (cs.length > 1 ? '<h3 class="fe">' + esc(suLiga(e, d, M, L).replace(/\..*$/, '')) + '</h3>' : '') + '<div class="caja"><b>' + esc(c.no_hay ? A.noT : c.usada ? Y.cartaUsada : Y.cartaSi) + '</b><small>' +
        esc(c.no_hay ? A.noX : c.usada ? di(Y.cartaUsadaX, { DIA: dia(c.usada, M, L) }) : di(Y.cartaSiX, { N: c.dias })) + '</small></div>' + (c.no_hay || c.usada ? '' : '<p>' + esc(quien) + '</p>');
    }).join('') + (cs.some(function (e) { return !e.carta.no_hay; }) ? '<details class="como" data-abre="aplazar"><summary data-como>' + esc(A.como) + '</summary>' + htmlReglas(L) + '</details>' : '') + '</section>';
  }
  /** Cómo se aplaza y lo que cuesta: las reglas de las normas (inscribir/textos.js), sin letra pequeña. */
  function htmlReglas(L) {
    var A = L.aplaza;
    return '<ol class="pasos">' + A.pasos.map(function (x) { return '<li><b>' + esc(x[0]) + '</b><span>' + esc(x[1]) + '</span></li>'; }).join('') + '</ol><table><tbody>' +
      A.tabla.map(function (x) { return '<tr><th scope="row">' + esc(x[0]) + '</th><td>' + esc(x[1]) + '</td></tr>'; }).join('') + '</tbody></table><small>' + esc(A.nota) + '</small>';
  }
  /** T1254 · Lo mismo, para quien no ha entrado: en la página de una liga y de un equipo. no: en esa competición no se puede. */
  function htmlAplazar(no, L) {
    var A = L.aplaza;
    return '<section class="panel aplaza"><div class="tit"><h2>' + esc(A.t) + '</h2></div>' + (no ? '<p><b>' + esc(A.noT) + '.</b> ' + esc(A.noX) + '</p>' : '<p>' + esc(A.x[0]) + '<b>' + esc(A.x[1]) + '</b>' + esc(A.x[2]) + '</p>' + htmlReglas(L)) + '</section>';
  }
  /** Lo de una inscripción suya que solo ve su equipo. h: el nombre de la liga, si el equipo tiene más de una. */
  function htmlInscripcion(e, d, M, L, h) {
    var Y = L.yo, cap = !!e.soy_capitana, pl = e.plantilla || [], filas = [], wa = e.capitana && ME.whatsapp(e.capitana.telefono), out = '';
    if (!e.liga) out += '<p class="caja"><b>' + esc(Y.sinLiga) + '.</b> ' + esc(e.estado === 'Solicitada' ? Y.revisando : Y.cuandoCierre) + '</p>';
    else if (!(d.partidos || []).some(function (p) { return p.equipo === e.id; })) out += '<p class="caja"><b>' + esc(Y.sinCalendario) + '</b> ' + esc(Y.preparando) + '</p>';
    if (e.capitana && !e.capitana.yo) filas.push([Y.capitana, esc(e.capitana.nombre) + (wa ? '<br><a href="' + esc(wa) + '" target="_blank" rel="noopener">' + esc(di(Y.whatsapp, { T: ME.telefono(e.capitana.telefono) })) + '</a>' : '')]);
    if (e.dorsal && !cap) filas.push([Y.dorsal, esc(e.dorsal)]);
    if (filas.length) out += '<dl class="suyos">' + filas.map(function (f) { return '<div><dt>' + esc(f[0]) + '</dt><dd>' + f[1] + '</dd></div>'; }).join('') + '</dl>';
    if (!cap) {
      var otras = pl.filter(function (x) { return !x.yo; });
      out += (otras.length ? plegada(di(Y.companeras, { N: otras.length }), personas(otras, false, L)) : '<p class="vacio">' + esc(Y.nadieMas) + '</p>');
    }
    return out ? (h ? '<h3 class="fe">' + esc(h) + '</h3>' : '') + out : ''; // de la capitana, lo demás va en su panel (T1199)
  }

  /* ---------- T1199 · «Para la capitana»: lo que le falta a su equipo ---------- */

  /** Lo que toca a cada una, en céntimos hacia arriba, para que la suma llegue. */
  function porCabeza(falta, n) { return Math.ceil(Math.round(falta * 100) / n) / 100; }
  /** Las partes sin pagar y la primera que vence: { ps, t (qué falta), vence }. */
  function faltaPagar(e, L) {
    var ps = ((e.pagos && e.pagos.partes) || []).filter(function (x) { return x.falta > 0; });
    return { ps: ps, t: !ps.length ? '' : di(ps.length === 1 ? L.yo.faltaDe[ps[0].que] : L.yo.faltaTodo, { N: dinero(e.pagos.falta, L) }), vence: ps.map(function (x) { return x.vence; }).filter(Boolean).sort()[0] || '' };
  }
  function filaCap(t, x, falta) { return { falta: falta, h: '<li><h3>' + esc(t) + '</h3>' + x + '</li>' }; }
  function capPagos(e, d, M, L) {
    if (!e.pagos || !(e.pagos.partes || []).length) return null;
    var Y = L.yo, f = faltaPagar(e, L), n = (e.plantilla || []).length;
    var txt = [f.vence ? di(f.vence < d.hoy ? Y.plazo : Y.antesDel, { DIA: dia(f.vence, M, L) }) : '', f.ps.length && n > 1 ? di(Y.porCabeza, { N: n, X: dinero(porCabeza(e.pagos.falta, n), L) }) : ''].filter(Boolean).join(' ');
    return filaCap(f.t || Y.pagos, (txt ? '<p>' + esc(txt) + '</p>' : '') + '<table><tbody>' + e.pagos.partes.map(function (x) {
      return '<tr><th scope="row">' + esc(Y.parte[x.que]) + '</th><td>' + esc(dinero(x.importe, L)) + '</td><td' + (x.falta > 0 ? ' class="no"' : '') + '>' + esc(x.falta > 0 ? di(Y.faltaN, { N: dinero(x.falta, L) }) : Y.pagado) + '</td></tr>';
    }).join('') + '</tbody></table>' + (f.ps.length && !d.viendo ? '<button type="button" class="btn" data-pagar="' + esc(e.id) + '">' + esc(Y.copiarPago) + '</button>' : ''), f.ps.length > 0);
  }
  function capSanciones(e, M, L) {
    var Y = L.yo, ss = e.sanciones || [], debe = ss.reduce(function (s, x) { return s + (x.pagada ? 0 : Number(x.importe || 0)); }, 0);
    return !ss.length ? null : filaCap(Y.sanciones + (debe ? '. ' + di(Y.debeis, { N: dinero(debe, L) }) : ''), '<ul class="gente multas">' + ss.map(function (s) {
      return '<li><span>' + esc(s.tipo || s.motivo || Y.sancion) + '<small>' + esc([s.fecha ? M.corto(s.fecha) : '', s.tipo && s.motivo && s.motivo !== s.tipo ? s.motivo : ''].filter(Boolean).join('. ')) + '</small></span><b>' + (Number(s.importe) ? esc(dinero(s.importe, L)) + '<small>' + esc(s.pagada ? Y.pagada : Y.sinPagar) + '</small>' : '') + '</b></li>';
    }).join('') + '</ul>', debe > 0);
  }
  function capInscripciones(e, d, L) {
    var Y = L.yo, pl = e.plantilla || [], faltan = pl.filter(function (x) { return x.falta; });
    return filaCap(pl.length ? faltan.length ? di(Y.lesFalta, { N: faltan.length, T: pl.length }) : Y.completas : Y.nadie, (faltan.length ? personas(faltan, true, L) : '') +
      (d.viendo ? '' : '<button type="button" class="btn" data-enlace="' + esc(e.id) + '">' + esc(Y.copiarEnl) + '</button>'), faltan.length > 0);
  }
  /** Lo de sus equipos de esa página que capitanea: primero lo que falta, con cuántas cosas son; si no falta nada, lo dice. */
  function htmlCapitana(es, d, M, L) {
    var Y = L.yo, n = 0, x = es.filter(function (e) { return e.soy_capitana; }).map(function (e, i, caps) {
      var fs = [capPagos(e, d, M, L), capSanciones(e, M, L), capInscripciones(e, d, L)].filter(Boolean);
      n += fs.filter(function (f) { return f.falta; }).length;
      return (caps.length > 1 ? '<h3 class="fe">' + esc(suLiga(e, d, M, L).replace(/\..*$/, '')) + '</h3>' : '') + '<ol>' + fs.filter(function (f) { return f.falta; }).concat(fs.filter(function (f) { return !f.falta; })).map(function (f) { return f.h; }).join('') + '</ol>';
    }).join('');
    return !x ? '' : '<section class="panel capi"><div class="tit"><h2>' + esc(Y.paraCap) + '</h2><small>' + esc(Y.soloTu) + '</small></div><p>' + esc(n ? di(Y.resolver, { N: n }) : Y.alDia) + '</p>' + x + '</section>';
  }
  /** El texto para el grupo: cuánto falta, a cuánto tocan, hasta cuándo y cómo se paga. */
  function comoPagar(e, d, M, L) {
    var Y = L.yo, f = faltaPagar(e, L), n = (e.plantilla || []).length, g = e.pagos;
    return !f.ps.length ? '' : [di(Y.recPago, { F: f.t, X: e.nombre }), n > 1 ? di(Y.recCabeza, { N: n, X: dinero(porCabeza(g.falta, n), L) }) : '', f.vence && f.vence >= d.hoy ? di(Y.antesDel, { DIA: dia(f.vence, M, L) }) : '',
      g.iban ? di(Y.recComo, { IBAN: g.iban, C: g.concepto || e.nombre }) : Y.recPide].filter(Boolean).join(' ').replace(/\u00a0/g, ' ');
  }

  /** Lo que solo ve su equipo, en la página del equipo; id: la inscripción que se mira, la primera. */
  function htmlDentro(id, d, M, L) {
    var c = clubes(d).filter(function (x) { return x.es.some(function (e) { return e.id === id; }); })[0];
    if (!c) return '';
    var es = c.es.filter(function (e) { return e.id === id; }).concat(c.es.filter(function (e) { return e.id !== id; }));
    var por = es.map(function (e) { return htmlInscripcion(e, d, M, L, es.length > 1 ? suLiga(e, d, M, L).replace(/\..*$/, '') : ''); }).join('');
    return htmlCapitana(es, d, M, L) + (!por ? '' :
      '<section class="panel dentro"><div class="tit"><h2>' + esc(L.yo.dentro) + '</h2><small>' + esc(L.yo.soloEquipo) + '</small></div>' +
      por + '</section>') + htmlCarta(es, d, M, L);
  }
  /** Un equipo suyo que aún no está en la web (sin liga, o su competición no se enseña): solo lo ve ella. */
  function htmlSinWeb(id, d, M, L) {
    var e = ((d && d.equipos) || []).filter(function (x) { return x.id === id; })[0];
    if (!e) return '';
    var ps = MA.proximos(d).filter(function (p) { return p.equipo === id; });
    return '<div class="w"><section class="portada oscuro"><h1>' + esc(e.nombre) + '</h1><p>' + esc(e.liga_nombre || e.competicion || '') + '. ' + esc(L.yo.sinWeb) + '</p></section>' +
      (ps.length ? '<section class="panel mios"><div class="tit"><h2>' + esc(L.yo.tusPartidos) + '</h2></div>' + ps.map(function (p) { return htmlGrupo([p], d, M, L); }).join('') + '</section>' : '') + htmlDentro(id, d, M, L) + '</div>';
  }
  /** T1199 · Su perfil: quién es, su historia (T1239) y sus datos. Los correos y los avisos se cambian en la plataforma. mini(id): la camiseta. */
  function htmlPerfil(d, M, L, IR, mini) {
    var Y = L.yo, f = d.ficha, n = MA.numeros(d), cs = clubes(d), una = function (t, xs) { return xs.length ? di(t, { X: lista(xs, L) }) + '.' : ''; };
    var caps = cs.filter(function (c) { return c.es.some(function (e) { return e.soy_capitana; }); }), otros = cs.filter(function (c) { return caps.indexOf(c) < 0; }), nom = function (c) { return c.nombre; };
    var h = JU.historia(d.historial || [], M), comp = d.viendo ? [] : MA.misTemporadas(d);
    // Debajo de la temporada de ahora: a cuántos partidos ha ido y, si ha marcado, compartirla en historias.
    var pie = function (t) {
      if (!d.temporada || t.id !== d.temporada.id) return '';
      return (n.partidos_equipo ? '<p class="ej">' + esc(n.partidos < n.partidos_equipo ? di(Y.jugados[t.equipos.length > 1 ? 1 : 0], { N: n.partidos, M: n.partidos_equipo }) : di(Y.jugadosTodos, { N: n.partidos })) + '</p>' : '') +
        (comp.length ? '<p class="fila comp">' + comp.map(function (x) { return '<a class="btn" href="#historia-temporada" data-mi-temporada="' + esc(x.equipo) + '">' + esc(comp.length > 1 ? di(Y.compartirTX, { X: x.equipo_nombre }) : Y.compartirT) + '</a>'; }).join('') + '</p>' : '');
    };
    var datos = !f ? [] : [[Y.telefono, ME.telefono(f.telefono)], [Y.correo, f.email], ['Instagram', f.instagram ? '@' + String(f.instagram).replace(/^@/, '') : ''], [Y.documento, f.documento ? (f.tipo_documento || '') + ' •••••' + f.documento : ''], [Y.enWeb, f.publico]].filter(function (x) { return x[1]; });
    return '<div class="w"><section class="portada oscuro"><h1>' + esc(f ? [f.nombre, f.apellidos].filter(Boolean).join(' ') : Y.perfil) + '</h1>' + (cs.length ? '<p>' + esc([una(Y.capitanaDe, caps.map(nom)), una(Y.juegasEn, otros.map(nom))].filter(Boolean).join(' ')) + '</p>' : '') + '</section>' +
      (!f || !d.historial ? '' : '<section class="panel"><div class="tit"><h2>' + esc(L.jug.tuya) + '</h2></div>' + (h.temporadas.length ? JU.htmlTotales(h, L) + JU.htmlTemporadas(h, L, mini, pie) : '<p class="vacio">' + esc(L.jug.vacia) + '</p>') + '</section>') +
      (datos.length ? '<section class="panel"><div class="tit"><h2>' + esc(Y.tusDatos) + '</h2><small>' + esc(Y.soloTu) + '</small></div><dl class="suyos">' + datos.map(function (x) { return '<div><dt>' + esc(x[0]) + '</dt><dd>' + esc(x[1]) + '</dd></div>'; }).join('') + '</dl><p class="ej">' + esc(Y.malDato) + '</p>' +
        (d.viendo ? '' : '<div class="fila sep">' + (f.publico && h.temporadas.length ? '<a class="btn" href="#jugadora-' + esc(f.id) + '">' + esc(Y.verFicha) + '</a>' : '') + (IR.contacto ? '<a class="btn" href="' + esc(IR.contacto) + '" target="_blank" rel="noopener">' + esc(Y.escribir) + '</a>' : '') + '</div>') + '</section>' : '') +
      (d.viendo ? '' : '<div class="fila sep pfin"><a class="btn" href="' + esc(IR.perfil) + '">' + esc(Y.cuenta) + '</a><a class="btn" href="' + esc(IR.portal) + '?salir" data-salir>' + esc(Y.salir) + '</a></div>') + '</div>';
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

  var API = { clubes: clubes, ligasDe: ligasDe, choca: choca, grupos: grupos, htmlVas: htmlVas, htmlVan: htmlVan, htmlPedir: htmlPedir, htmlAplazar: htmlAplazar, htmlCarta: htmlCarta, htmlCapitana: htmlCapitana, comoPagar: comoPagar, htmlPerfil: htmlPerfil, htmlMisEquipos: htmlMisEquipos, htmlDentro: htmlDentro,
    htmlSinWeb: htmlSinWeb, htmlSinEquipo: htmlSinEquipo, htmlFallo: htmlFallo, htmlEspera: htmlEspera, recordatorio: recordatorio, queFalta: function (f, L) { return queFalta(f, L); } };
  if (nodo) { module.exports = API; return; }

  /* ======================= la sesión y los datos ======================= */

  var IR = window.DIRECCIONES || {}, CAB = window.KN_CABECERA, UG = window.UG;
  /** T1199 · ?ver=J00503: un socio mira lo que ve esa jugadora (mi_area_de, que lo apunta). Se pide una vez y no se guarda nada. */
  if (window.KANBAN && window.KANBAN.contacto) IR.contacto = 'https://wa.me/' + window.KANBAN.contacto.whatsapp;
  var VER = (/[?&]ver=([\w-]+)/.exec((window.location && location.search) || '') || [])[1] || '';
  if (VER) ['ligas', 'equipo', 'yo'].forEach(function (k) { if (IR[k]) IR[k] = location.pathname + location.search + (k === 'ligas' ? '#' : k === 'yo' ? '#perfil' : '#mi-equipo'); });
  var X = { d: null, estado: 'fuera', enviando: false, sigo: 0 }, avisa = null, dice = null, correo = '', directo = null, leido = 0;

  function dentro() { return !!(UG && MA && IR.sesion && IR.sesion()); }
  /** Fuera: ni en la página ni en el dispositivo queda nada suyo. */
  function olvidar() {
    X.d = null; X.pide = null; X.estado = 'fuera'; X.enviando = false; X.cola = null; X.antes = null; correo = '';
    if (directo) { directo.cerrar(); directo = null; }
    if (MA) MA.olvidar(); // también lo que esté por llegar (T1190)
    try { sessionStorage.removeItem('kn_mi_temporada'); } catch (e) { /* sin guardar */ }
    if (CAB && CAB.yo) CAB.yo();
  }
  var ctx = {
    get correo() { return correo; },
    llamar: function (fn, args) { return UG.capa().rpc(fn, args[0] || {}); },
    abierta: function () { return !!correo && dentro(); },
    enDirecto: function (t, f) { return UG.enDirecto(t, f); },
    aviso: function () { if (dice) dice(); }
  };
  /** T1250 · Lo que dice la cabecera: las iniciales de su nombre y de su primer apellido (sin ficha, la de su correo) y cuántos equipos tiene. */
  function barra(d) {
    var f = d.ficha || {}, i = [f.nombre, f.apellidos].map(function (x) { return Array.from(String(x || '').trim())[0] || ''; }).join('');
    return { i: (i || correo.charAt(0)).toUpperCase(), n: clubes(d).length };
  }
  function poner(d) {
    if (!correo) return;
    X.d = d; X.estado = 'listo';
    if (CAB && CAB.yo) CAB.yo(barra(d));
    avisa();
  }
  /** forzar: a la base, aunque se acabe de leer. */
  function leer(forzar) {
    if (!dentro()) { if (correo || X.d) { olvidar(); avisa(); } else olvidar(); return; }
    var c = String(UG.correo() || '').toLowerCase();
    if (c !== correo) { if (correo) olvidar(); correo = c || 'yo'; }
    if (VER && X.d) return;
    if (!X.d) X.estado = 'pidiendo';
    leido = Date.now();
    var de = correo;
    if (VER) {
      ctx.llamar('mi_area_de', [{ jugadora: VER }]).then(function (d) { if (correo === de) { X.d = d; X.estado = 'listo'; if (CAB && CAB.mirar) CAB.mirar(barra(d)); avisa(); } },
        function (e) { if (correo === de) { X.estado = e && (e.acceso || /^ACCESO:/.test(e.message || '')) ? 'caducada' : 'fallo'; avisa(); } });
      return;
    }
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
  /** o: { avisa (hay algo nuevo que pintar), dice (no se ha podido guardar), textos (los de su idioma) } */
  API.abrir = function (o) {
    avisa = o.avisa; dice = o.dice; API.L = o.textos;
    if (VER && CAB && CAB.mirar) CAB.mirar({}); // con los enlaces de quien se mira y, hasta saber quién es, sin las iniciales del socio
    leer();
    // Ha salido (o ha entrado otra) en otra pestaña o en la plataforma, y vuelve aquí, también con «atrás».
    window.addEventListener('pageshow', function (ev) { if (ev.persisted) leer(true); });
    // T1223: «Cerrar sesión» lleva al portal, que solo sale si se ha tocado aquí (nucleo.js · pideSalir).
    document.addEventListener('click', function (ev) { if (ev.target.closest && ev.target.closest('a[data-salir]')) try { sessionStorage.setItem('nucleo_salir', String(Date.now())); } catch (e) { /* sin guardar */ } }, true);
    window.addEventListener('storage', function (ev) { if (!ev.key || /^(local_)?sb_/.test(ev.key)) { if (dentro() !== !!correo || (correo && String(UG.correo() || '').toLowerCase() !== correo)) leer(); } });
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible' && (dentro() !== !!correo || Date.now() - leido > 20000)) leer(true); });
  };
  API.otra = function () { X.estado = 'pidiendo'; leer(true); };
  /** Lo suyo, solo mientras la sesión sigue abierta: se mira cada vez que se pinta. */
  API.d = function () { if (X.d && !dentro()) olvidar(); return X.d; };
  API.ligas = function (M) { var d = API.d(); return d ? ligasDe(d, M) : []; };
  API.estado = function () { return X.estado; };
  API.dentro = dentro;
  /** Voy (o No puedo) en unos partidos; pintar: al momento. */
  API.decir = function (ids, voy, pintar) {
    var ya = true;
    ids.forEach(function (id) { MA.decir(ctx, X, id, voy, function (d) { if (ya) { X.d = d; } else poner(d); }); });
    ya = false;
    pintar();
  };
  /* T1254 · Lo que pide la capitana. X.pide es el formulario abierto: se guarda aquí lo que escribe, y no se pierde al volver a pintar. */
  API.pide = function () { return X.pide || null; };
  API.abrePedir = function (id) { var p = API.partido(id); X.pide = p && p.pedir ? { id: p.id, que: p.pedir.que === 'aplazar' ? 'aplazar' : '', texto: '' } : null; };
  API.dejaPedir = function () { X.pide = null; };
  function mandar(st, fn, args, pintar) {
    var de = correo, falla = function () { st.enviando = false; st.error = API.L().yo.pide.fallo; };
    st.enviando = true; st.error = ''; pintar();
    ctx.llamar(fn, [args]).then(function (d) { if (correo !== de) return; X.pide = null; MA.poner(ctx, d); poner(d); },
      function () { if (correo !== de) return; falla(); pintar(); leer(true); }); // y se mira cómo está: quizá ya está contestado o pasado
  }
  API.pedir = function (pintar) {
    var st = X.pide, K = API.L().yo.pide;
    if (!st || st.enviando || X.d.viendo) return;
    st.error = !st.que ? K.eligeQue : st.que !== 'aplazar' && !String(st.texto || '').trim() ? K.faltaTexto : '';
    if (st.error) return pintar();
    mandar(st, 'partido_pedir', { partido: st.id, que: st.que, texto: st.texto || '' }, pintar);
  };
  API.retirar = function (id, pintar) { if (!(X.pide && X.pide.enviando)) mandar(X.pide = { id: String(id) }, 'partido_pedir_retirar', { partido: String(id) }, pintar); };
  /** T1199 · Los equipos que sigue (el de siempre); null si no ha entrado, si se mira a otra o si la base aún no lo da. */
  API.sigue = function () { var d = API.d(); return d && !d.viendo && Array.isArray(d.sigue) ? d.sigue : null; };
  /** Seguir a un equipo o dejar de seguirlo; pintar: al momento. Si no se puede guardar, vuelve a como estaba y lo dice. listo: lo llama la web, no ella (T1210): avisa al quedar guardado y, si falla, no dice nada. */
  API.seguir = function (club, si, pintar, listo) {
    var antes = API.sigue(), de = correo, n = ++X.sigo;
    if (!antes) return;
    X.d.sigue = antes.filter(function (x) { return x !== club; }).concat(si ? [club] : []);
    pintar();
    UG.capa().rpc('equipo_seguir', { equipo: club, seguir: si }).then(function (r) {
      if (correo !== de || !X.d) return;
      if (n === X.sigo) X.d.sigue = r; // si no, lo último que ha tocado está por llegar
      MA.poner(ctx, X.d);
      if (listo) listo();
    }, function () {
      if (correo !== de || !X.d) return;
      X.d.sigue = (X.d.sigue || []).filter(function (x) { return x !== club; }).concat(si ? [] : [club]);
      pintar(); if (dice && !listo) dice('sinSeguir');
    });
  };
  /** Deja en este móvil su temporada con ese equipo, para la pantalla de compartir (publica.js, miTemporada). */
  API.temporada = function (equipo) {
    var d = API.d(), t = d && MA.misTemporadas(d).filter(function (x) { return x.equipo === equipo; })[0];
    try { sessionStorage.setItem('kn_mi_temporada', JSON.stringify(t || null)); } catch (e) { /* sin guardar, la pantalla dice que no hay nada */ }
  };
  API.viendo = function () { return VER; };
  API.partido = function (id) { return partidoDe(API.d(), id); };
  API.equipo = function (id) { var d = API.d(); return ((d && d.equipos) || []).filter(function (e) { return e.id === String(id); })[0] || null; };
  window.KN_MIO = API;
})();
