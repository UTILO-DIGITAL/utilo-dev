/*
 * El historial de una jugadora · T1239 · web/konamigas/competiciones/jugadora.js de utilo-apps
 *
 * Sus equipos, sus temporadas y sus goles, en la ficha de cualquiera (#jugadora-J…, sin entrar: la vista HISTORIAL_JUGADORAS) y
 * en su perfil (#perfil: mi_area.historial, entero). La cuenta la hace la base; aquí se junta por temporada y por equipo:
 * - El mismo equipo en la Liga y en la Kopa es uno (club), con sus goles sumados.
 * - goles null: no se sabe quién marcó (se dice «Goles sin apuntar», también si consta 0 pero falta algún partido) o aún no ha jugado. Nunca se pinta un 0 en su lugar.
 * - De una menor de 18, la base solo da esta temporada: su ficha es la de quien solo lleva una, y no dice por qué.
 * Las funciones no tocan la página: las prueba herramientas/probar-jugadora.js. Maqueta con el visto bueno de Javi (01/01/2027):
 * clientes/konamigas/maqueta/historial/.
 */
(function (raiz) {
  'use strict';
  var di = (typeof module !== 'undefined' && module.exports ? require('./datos.js') : raiz.KN_DATOS).di;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function num(v) { return v == null || v === '' ? null : Number(v); }
  function unicos(l) { return l.filter(function (x, i) { return x && l.indexOf(x) === i; }); }
  function lista(xs, L) { return xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' ' + L.yo.y + ' ' + xs[xs.length - 1]; }
  /** «2026-2027» → «2026-27». */
  function corta(t) { return String(t || '').replace(/^(\d{4})-\d\d(\d\d)$/, '$1-$2'); }
  /** Los goles que constan de varios sitios; null si no consta ninguno. */
  function suma(xs) { xs = xs.map(function (x) { return x.goles; }).filter(function (g) { return g !== null; }); return xs.length ? xs.reduce(function (a, b) { return a + b; }, 0) : null; }

  /** Las filas de la vista pública, como las de mi_area.historial. */
  function dePublico(filas, jugadora) {
    return (filas || []).filter(function (f) { return String(f.ID_JUGADORA) === String(jugadora); }).map(function (f) {
      return { equipo: String(f.ID_INSCRIPCION_EQUIPO), dorsal: f.DORSAL, partidos: f.PARTIDOS, goles: f.GOLES, sin_apuntar: f.SIN_APUNTAR };
    });
  }
  /**
   * filas: [{ equipo (su inscripción), dorsal, partidos, goles, sin_apuntar }] y, si la web no conoce el equipo o su temporada, club,
   * nombre, temporada, temporada_nombre, empieza y liga. → { temporadas: [{ id, nombre, ahora, equipos: [{ id, club, nombre, liga,
   * dorsal, goles, jugado, enlace }], goles, sin }], equipos (cuántos), goles, desde (la temporada desde la que cuentan, si antes no) }
   */
  function historia(filas, M) {
    var ts = {};
    filas.forEach(function (f) {
      var x = M.inscripcion(f.equipo) || {}, t = String(x.temporada || f.temporada || ''), k = String(x.club || f.club || f.equipo);
      if (!t) return;
      var T = ts[t] = ts[t] || { id: t, nombre: corta(x.temporada_nombre || f.temporada_nombre || t), empieza: String(x.empieza || f.empieza || ''), ahora: !!M.actual && String(M.actual.ID) === t, clubes: {} };
      (T.clubes[k] = T.clubes[k] || []).push({ id: String(f.equipo), club: k, nombre: x.nombre || f.nombre || '', liga: x.liga || f.liga || '', deLiga: !!x.deLiga, enlace: !!x.enlace,
        dorsal: f.dorsal || '', partidos: num(f.partidos) || 0, goles: num(f.goles), sin: num(f.sin_apuntar) || 0 });
    });
    var temporadas = Object.keys(ts).map(function (t) {
      var T = ts[t], es = Object.keys(T.clubes).map(function (k) {
        var is = T.clubes[k].sort(function (a, b) { return (b.deLiga ? 1 : 0) - (a.deLiga ? 1 : 0); }), e = is[0];
        var g = suma(is), sin = is.reduce(function (a, i) { return a + i.sin; }, 0);
        // Ninguno suyo, pero en algún partido no se apuntó quién marcó: un 0 parecería seguro, y no lo es.
        return { id: e.id, club: k, nombre: e.nombre, liga: unicos(is.map(function (i) { return i.liga; })).join('. '), enlace: e.enlace,
          dorsal: is.map(function (i) { return i.dorsal; }).filter(Boolean)[0] || '', goles: !g && sin ? null : g, consta: g !== null, jugado: is.some(function (i) { return i.partidos > 0; }), sin: sin };
      }).sort(function (a, b) { return (b.goles || 0) - (a.goles || 0) || a.nombre.localeCompare(b.nombre, 'es'); });
      return { id: t, nombre: T.nombre, empieza: T.empieza, ahora: T.ahora, equipos: es, goles: suma(es), consta: es.some(function (e) { return e.consta; }), sin: es.reduce(function (a, e) { return a + e.sin; }, 0) };
    }).sort(function (a, b) { return a.empieza < b.empieza ? 1 : a.empieza > b.empieza ? -1 : 0; });
    var con = temporadas.filter(function (t) { return t.consta; }), vieja = con[con.length - 1];
    return { temporadas: temporadas, equipos: unicos([].concat.apply([], temporadas.map(function (t) { return t.equipos.map(function (e) { return e.club; }); }))).length,
      goles: suma(temporadas), desde: vieja && temporadas.indexOf(vieja) < temporadas.length - 1 ? vieja.nombre : '' };
  }

  function goles(n, L) { return n + ' ' + L.gol[n === 1 ? 0 : 1]; }
  /** Un equipo de una temporada; con enlace a su página, si es de ahora y sale en la web. */
  function htmlEquipo(e, t, L, mini) {
    var g = e.goles !== null ? esc(goles(e.goles, L)) : '<small>' + esc(t.ahora && !e.jugado ? L.jug.sinJugar : L.jug.sinApuntar) + '</small>';
    var x = mini(e.id) + '<span><span>' + esc(e.nombre) + '</span>' + (e.liga ? '<small>' + esc(e.liga) + '</small>' : '') + '</span><span>' + g + '</span>';
    return t.ahora && e.enlace ? '<a class="eqj" href="#equipo-' + esc(e.id) + '">' + x + '</a>' : '<div class="eqj">' + x + '</div>';
  }
  function htmlFaltan(t, L) { return t.sin && t.goles !== null ? '<p class="ej">' + esc(di(L.jug.faltan, { N: t.sin })) + '</p>' : ''; }
  /** Las tres cifras de siempre; la de goles, solo si consta alguno de alguna temporada. */
  function htmlTotales(h, L) {
    var c = function (n, t) { return '<div><dt>' + esc(t[n === 1 ? 0 : 1]) + '</dt><dd>' + n + '</dd></div>'; };
    return '<dl class="total">' + c(h.temporadas.length, L.jug.temporadas) + c(h.equipos, L.jug.equipos) + (h.goles === null ? '' : c(h.goles, L.gol)) + '</dl>' +
      (h.goles !== null && h.desde ? '<p class="ej arr">' + esc(di(L.jug.cuentan, { T: h.desde })) + '</p>' : '');
  }
  /** Por temporada, de la más nueva a la más vieja. pie(t): lo que se añade al final de cada una (en el perfil, compartir). */
  function htmlTemporadas(h, L, mini, pie) {
    return '<ul class="tt">' + h.temporadas.map(function (t) {
      return '<li><div class="cab"><h3>' + esc(t.ahora ? di(L.jug.ahora, { T: t.nombre }) : t.nombre) + '</h3>' + (t.equipos.length > 1 && t.goles !== null ? '<b>' + esc(goles(t.goles, L)) + '</b>' : '') + '</div>' +
        t.equipos.map(function (e) { return htmlEquipo(e, t, L, mini); }).join('') + htmlFaltan(t, L) + (pie ? pie(t) : '') + '</li>';
    }).join('') + '</ul>';
  }
  /** La ficha de cualquier jugadora. o: { nombre, camiseta(id, dorsal), mini(id), proximo (T1257: la tarjeta de su próximo partido) } */
  function htmlFicha(h, L, o) {
    var t = h.temporadas[0], larga = h.temporadas.length > 1, es = t ? t.equipos : [], J = L.jug;
    var dice = !t ? '' : !t.ahora ? di(J.ultima, { T: t.nombre }) : larga ? di(J.desde, { T: h.temporadas[h.temporadas.length - 1].nombre }) : di(J.juega, { X: lista(es.map(function (e) { return e.nombre; }), L) });
    var con = t && t.ahora ? es.filter(function (e) { return e.dorsal; }) : [], dor = es.length > 1 ? con.map(function (e) { return di(J.dorsalEn, { N: e.dorsal, X: e.nombre }); }).join('. ') : con.length ? di(L.dorsal, { N: con[0].dorsal }) : '';
    var cam = (t && t.ahora ? es.slice(0, 2).reverse() : es.slice(0, 1)).map(function (e) { return '<span>' + o.camiseta(e.id, t.ahora ? e.dorsal : '') + '</span>'; }).join('');
    return '<section class="cabeq oscuro"><div class="w"><div class="feq"><div><h1>' + esc(o.nombre) + '</h1>' + (dice ? '<p class="desde">' + esc(dice) + '</p>' : '') + (dor ? '<p>' + esc(dor) + '</p>' : '') + '</div>' +
      (cam ? '<div class="camis' + (t.ahora && es.length > 1 ? ' dos2' : '') + '">' + cam + '</div>' : '') + '</div></div></section><div class="w">' + (o.proximo || '') + '<section class="panel"><div class="tit"><h2>' +
      esc(larga || (t && !t.ahora) ? J.suya : J.esta) + '</h2></div>' + (!t ? '<p class="vacio">' + esc(J.noJuega) + '</p>' : larga || !t.ahora ? htmlTotales(h, L) + htmlTemporadas(h, L, o.mini) :
        es.map(function (e) { return htmlEquipo(e, t, L, o.mini); }).join('') + htmlFaltan(t, L)) + '</section></div>';
  }

  var API = { dePublico: dePublico, historia: historia, corta: corta, htmlTotales: htmlTotales, htmlTemporadas: htmlTemporadas, htmlFicha: htmlFicha };
  if (typeof module !== 'undefined' && module.exports) { module.exports = API; return; }
  raiz.KN_JUGADORA = API;
})(typeof window === 'undefined' ? this : window);
