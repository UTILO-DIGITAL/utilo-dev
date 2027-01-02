/*
 * Los datos de quien juega en Konamigas · T0338 (K7) · clientes/konamigas/modulos/miarea de utilo-apps
 *
 * T1178 · Quien juega ve sus partidos y su equipo en la página de su equipo de Competiciones, y T1199, también su perfil y lo que ve
 * un socio que mira a una jugadora: todo lo pinta competiciones/mio.js. Aquí queda lo que esa página usa:
 * - pedir (mi_area, al momento con lo guardado en este dispositivo y al día por detrás), poner, olvidar y enDirecto (lo de sus
 *   compañeras), y decir: «¿Vas?» (T0955), que se pinta al tocar y vuelve a como estaba si la base no puede.
 * - proximos, respuesta, numeros y misTemporadas (para compartirla en historias, T1138): cálculos sobre lo que da la base.
 * En la plataforma, la sección lleva a la página de su equipo, y en el Perfil deja un enlace a su perfil de la web.
 * Todo lo calcula la base (public.mi_area, 20261211200000_mi_area.sql). Prueba: herramientas/probar-miarea.js.
 */
(function () {
  'use strict';

  /* ======================= cálculos (los prueba probar-miarea.js) ======================= */

  /** T1006 · Un fallo dicho para ella: lo técnico no se enseña, se dice qué hacer (UN.fallo, en el núcleo). */
  function fallo(e) { return typeof window !== 'undefined' && window.UN && typeof window.UN.fallo === 'function' ? window.UN.fallo(e) : String((e && e.message) || e || ''); }
  /** Los próximos: programados de hoy en adelante, por fecha y hora. */
  function proximos(d) {
    var hoy = d.hoy;
    return (d.partidos || []).filter(function (p) { return p.estado === 'Programado' && String(p.fecha) >= hoy; })
      .sort(function (a, b) { return (a.fecha + (a.hora || '')).localeCompare(b.fecha + (b.hora || '')); });
  }
  /** Ganado, empate o perdido (G, E, P) de un partido jugado, o '' si no tiene resultado. */
  function resultado(p) {
    if (p.estado !== 'Jugado' || p.mios == null || p.suyos == null) return '';
    return p.mios > p.suyos ? 'G' : p.mios < p.suyos ? 'P' : 'E';
  }
  /** Sus números de esta temporada: goles, partidos de su equipo y puestos (T1170: de un equipo que aún no ha jugado, no: es un sorteo). */
  function numeros(d) {
    var t = (d.temporadas || []).filter(function (x) { return d.temporada && x.id === d.temporada.id; })[0] || { goles: 0, partidos: 0 };
    return { goles: t.goles || 0, partidos: t.partidos || 0, partidos_equipo: t.partidos_equipo == null ? null : t.partidos_equipo,
      puestos: (d.equipos || []).filter(function (e) { return e.puesto && ((e.pts || 0) > 0 || (d.partidos || []).some(function (p) { return p.equipo === e.id && p.estado === 'Jugado'; })); }).map(function (e) { return { equipo: e.nombre, puesto: e.puesto, liga: e.liga_nombre }; }) };
  }
  /** «Mi temporada» con cada equipo en que ha marcado, gol a gol: lo que lee la pantalla de compartir (solo en su móvil). */
  function misTemporadas(d) {
    return (d.equipos || []).map(function (e) {
      var ps = (d.partidos || []).filter(function (p) { return p.equipo === e.id && resultado(p); }).sort(function (a, b) { return (a.fecha + (a.hora || '')).localeCompare(b.fecha + (b.hora || '')); });
      return { equipo: e.id, equipo_nombre: e.nombre, nombre: (d.ficha && d.ficha.publico) || '', dorsal: e.dorsal || '', partidos: ps.map(function (p) { return { j: p.fase ? '' : p.jornada || '', goles: p.mis_goles || 0 }; }) };
    }).filter(function (t) { return t.nombre && t.partidos.some(function (p) { return p.goles; }); });
  }
  /** Su respuesta en un partido: 'voy', 'no', 'sin' (puede decirlo y no lo ha dicho) o '' (no es de las que dicen si van). */
  function respuesta(p) {
    var a = p && p.asistencia;
    if (!a) return '';
    if (a.yo === true) return 'voy';
    if (a.yo === false) return 'no';
    return a.puedo ? 'sin' : '';
  }
  /** La asistencia después de decir ella que va (voy true) o que no puede: se pinta al momento, antes de que conteste la base. */
  function marcar(a, voy) {
    var b = { yo: voy, puedo: a.puedo, van: (a.van || []).slice(), no: (a.no || []).slice(), sin: (a.sin || []).slice() };
    var yo = null;
    ['van', 'no', 'sin'].forEach(function (k) { b[k] = b[k].filter(function (x) { if (x.yo) yo = x; return !x.yo; }); });
    (voy ? b.van : b.no).unshift(yo || { nombre: 'Tú', yo: true });
    return b;
  }

  /* ======================= datos ======================= */

  var CLAVE = 'konamigas-miarea:';
  var ULTIMO = {};
  function leerLocal(k) { try { return JSON.parse(localStorage.getItem(CLAVE + k) || 'null'); } catch (e) { return null; } }
  function guardarLocal(k, v) { try { localStorage.setItem(CLAVE + k, JSON.stringify(v)); } catch (e) { /* el navegador no deja guardar: solo no se recuerda */ } }
  /** Lo de mi_area(): al momento lo guardado (si hay) y después lo de la base. Lo comparten Partidos, Equipo y el Perfil. */
  function clave(ctx) { return String(ctx.personaId || ctx.correo || ctx.persona || ''); }
  /** T1190 · Quién ha entrado en este momento ('' si no se sabe; null si ha salido, también en otra pestaña). */
  function quien() {
    var U = typeof window !== 'undefined' && window.UG, D = U && window.DIRECCIONES;
    if (!U || !U.correo) return '';
    return D && D.sesion && !D.sesion() ? null : String(U.correo() || '').toLowerCase();
  }
  /** T1190 · Se llama al pedir algo a la base; lo que devuelve dice, al llegar la respuesta, si sigue siendo de quien la pidió. Si ha
   *  salido o ha entrado otra persona, esa respuesta no se guarda ni se pinta. */
  var salidas = 0;
  function vigente() {
    var n = salidas, q = quien();
    return function () { return n === salidas && q === quien(); };
  }
  /** T1190 · Al salir: nada suyo en el dispositivo ni en memoria, y lo que esté por llegar ya no vale. */
  function olvidar() {
    salidas++;
    ULTIMO = {};
    try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf(CLAVE) === 0) localStorage.removeItem(k); }); } catch (e) { /* sin guardar */ }
  }
  /** Guarda lo que ha dado la base (mi_area o asistencia_decir) para Partidos, Equipo y el Perfil. */
  function poner(ctx, d) { var k = clave(ctx); ULTIMO[k] = { t: Date.now(), d: d }; guardarLocal(k, { d: d }); return d; }
  /** Lo de mi_area(): al momento lo guardado (si hay) y después lo de la base. Lo comparten Partidos, Equipo y el Perfil.
   *  forzar: a la base aunque lo de hace un momento valga (un cambio en directo). */
  function pedir(ctx, cada, forzar) {
    var k = clave(ctx), vale = vigente();
    var g = ULTIMO[k] || leerLocal(k);
    if (g && cada && !forzar) cada(g.d, true);
    if (!forzar && ULTIMO[k] && Date.now() - ULTIMO[k].t < 20000) return Promise.resolve(ULTIMO[k].d);
    return ctx.llamar('mi_area', [{}]).then(function (d) {
      if (!vale()) return null;
      poner(ctx, d);
      if (cada) cada(d, false);
      return d;
    });
  }
  /** «¿Vas?»: lo pinta al momento (pintar) y lo guarda en la base; si la base no puede, vuelve a como estaba y lo dice.
   *  T1178 · Con «Voy», los otros suyos a la misma hora (a_la_vez) quedan en «No puedo», como hace la base. */
  function decir(ctx, S, id, voy, pintar) {
    var ps = (S.d && S.d.partidos) || [], p = ps.filter(function (x) { return x.id === id; })[0];
    if (!p || !p.asistencia || !p.asistencia.puedo || p.asistencia.yo === voy) return Promise.resolve(null);
    S.antes = S.antes || {}; // cómo estaba cada partido antes del primer toque sin guardar
    function pon(x, va) {
      var a = x.asistencia, b = marcar(a, va);
      if (!(x.id in S.antes)) S.antes[x.id] = a;
      if (a.a_la_vez) b.a_la_vez = a.a_la_vez;
      x.asistencia = b;
    }
    pon(p, voy);
    if (voy) ps.forEach(function (x) { if ((p.asistencia.a_la_vez || []).indexOf(x.id) >= 0 && x.asistencia && x.asistencia.puedo && x.asistencia.yo !== false) pon(x, false); });
    pintar(S.d);
    // Si aún se guarda otro toque, este espera y se guarda después: de cada partido, siempre cuenta el último (T0955, A-08).
    if (S.enviando) { S.cola = (S.cola || []).filter(function (x) { return x.id !== id; }).concat([{ id: id, voy: voy }]); return Promise.resolve(null); }
    return enviar(ctx, S, id, voy, pintar);
  }
  function enviar(ctx, S, id, voy, pintar) {
    var n = salidas, vale = vigente();
    S.enviando = true;
    return ctx.llamar('asistencia_decir', [{ partido: id, voy: voy }]).then(function (d) {
      if (n !== salidas) return null; // T1190: ya se ha olvidado; S puede ser de otra persona
      var cola = S.cola || [], sig, q;
      S.enviando = false;
      if (!vale()) { S.cola = null; S.antes = null; return null; }
      while ((sig = cola.shift())) {
        q = (d && d.partidos || []).filter(function (x) { return x.id === sig.id; })[0];
        if (q && q.asistencia && q.asistencia.puedo && q.asistencia.yo !== sig.voy) return enviar(ctx, S, sig.id, sig.voy, pintar);
      }
      S.antes = null;
      poner(ctx, d);
      pintar(d);
      return d;
    }, function (e) {
      if (n !== salidas) return null;
      var antes = S.antes || {};
      S.enviando = false;
      S.cola = null;
      S.antes = null;
      ((S.d && S.d.partidos) || []).forEach(function (x) { if (antes[x.id]) x.asistencia = antes[x.id]; });
      pintar(S.d);
      ctx.aviso('No se ha podido guardar si vas. ' + fallo(e));
      return null;
    });
  }
  /** Lo de sus compañeras, en directo: vuelve a pedir el área cuando cambia una respuesta de su equipo (la base solo avisa de esas). */
  function enDirecto(ctx, cada) {
    if (!ctx.enDirecto) return null;
    var t = null;
    var d = ctx.enDirecto(['asistencia.respuestas'], function () {
      if (t) return;
      t = setTimeout(function () { t = null; if (ctx.abierta()) pedir(ctx, cada, true).catch(function () { /* ya se pondrá al día en la siguiente */ }); }, 800);
    });
    return { cerrar: function () { if (t) clearTimeout(t); if (d) d.cerrar(); } };
  }

  var API = { proximos: proximos, resultado: resultado, numeros: numeros, misTemporadas: misTemporadas, respuesta: respuesta, marcar: marcar,
    pedir: pedir, poner: poner, decir: decir, enDirecto: enDirecto, olvidar: olvidar };
  if (typeof module !== 'undefined') module.exports = API;
  if (typeof window === 'undefined') return;
  window.MIAREA = API;
  if (!window.UN) return;

  window.UN.registrar('MIAREA', {
    abrir: function () { location.replace(window.DIRECCIONES.equipo); },
    /** T1199 · Sus partidos, sus goles y sus datos están en su perfil de la web; aquí quedan sus correos y sus avisos. */
    perfil: function (el) {
      el.innerHTML = '<a class="n-pf-fila" href="' + window.DIRECCIONES.yo + '"><span class="n-pf-t"><strong>Tu temporada y tus datos</strong><span>En la web de Konamigas</span></span><span class="n-pf-ir" aria-hidden="true"></span></a>';
    }
  });
})();
