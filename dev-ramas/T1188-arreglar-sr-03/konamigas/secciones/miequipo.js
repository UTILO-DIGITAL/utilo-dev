/*
 * Equipo del área de jugadora de Konamigas · T0338 (K7) · clientes/konamigas/modulos/miequipo de utilo-apps
 *
 * Como la maqueta aprobada por Javi el 11/12/2026 (https://claude.ai/artifact/J58fi5SmxG25f2Q7kTkwhL): cada equipo suyo de
 * esta temporada con su liga y su día, su capitana (con su WhatsApp), su dorsal y las compañeras (dorsal y nombre). La
 * capitana, además: a quién le falta algo de la inscripción (dorsal, talla, documento, aceptar las normas, su tutor) y el
 * enlace para que sus jugadoras se inscriban en el equipo, para copiar; y del próximo partido (T0955), cuántas van y quién no
 * ha dicho si va, con un recordatorio para copiar al grupo de WhatsApp. Nunca el teléfono ni el documento de nadie más.
 * Los datos son los de public.mi_area() (20261211200000_mi_area.sql), que también usa Partidos: los pide miarea.js
 * (window.MIAREA.pedir) y se guardan una vez. Prueba: herramientas/probar-miarea.js.
 */
(function () {
  'use strict';

  function texto(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  /** T1132 · Dónde está la inscripción (konamigas/direcciones.js); sin él, donde está en app.konamigas.com. */
  function inscripcion() { return (typeof window !== 'undefined' && window.DIRECCIONES && window.DIRECCIONES.inscripcion) || '/inscripciones/'; }
  /** T1006 · Un fallo dicho para ella: lo técnico no se enseña, se dice qué hacer (UN.fallo, en el núcleo). */
  function fallo(e) { return typeof window !== 'undefined' && window.UN && typeof window.UN.fallo === 'function' ? window.UN.fallo(e) : String((e && e.message) || e || ''); }
  function plural(n, uno, varios) { return n + ' ' + (n === 1 ? uno : varios); }
  /** Lo de Partidos (miarea.js): el recordatorio de «¿Vas?» de la capitana. */
  function MA() { return (typeof window !== 'undefined' && window.MIAREA) || (typeof require === 'function' ? require('./miarea.js') : null); }
  // Si se entra directamente en Equipo, miarea.js aún no está: se carga de la misma carpeta (y con la misma versión) y se avisa.
  var SRC = typeof document !== 'undefined' && document.currentScript ? document.currentScript.src : '';
  function conMIAREA(f) {
    if (MA()) { f(); return; }
    if (!SRC) return;
    var sc = document.createElement('script');
    sc.src = SRC.replace(/miequipo\.js/, 'miarea.js');
    sc.onload = function () { if (MA()) f(); };
    document.head.appendChild(sc);
  }
  var DIAS_PL = { Lunes: 'los lunes', Martes: 'los martes', 'Miércoles': 'los miércoles', Jueves: 'los jueves', Viernes: 'los viernes', 'Sábado': 'los sábados', Domingo: 'los domingos' };

  /** El enlace de la inscripción de jugadoras con el equipo ya puesto (el de la capitana, T0335). */
  function enlace(e) { return inscripcion() + '?f=jugadora&c=' + encodeURIComponent(e.id_competicion || '') + '&e=' + encodeURIComponent(e.id); }
  /** El WhatsApp de un teléfono («+34 611…» → https://wa.me/34611…), o '' si no lo parece. */
  function whatsapp(tel) { var n = String(tel || '').replace(/\D/g, ''); return n.length >= 9 ? 'https://wa.me/' + (n.length === 9 ? '34' + n : n) : ''; }
  /** «611 00 00 01»: el teléfono para leerlo (sin el +34). */
  function telefono(tel) { var n = String(tel || '').replace(/[^\d+]/g, '').replace(/^\+34/, ''); return /^\d{9}$/.test(n) ? n.replace(/(\d{3})(\d{2})(\d{2})(\d{2})/, '$1 $2 $3 $4') : String(tel || ''); }

  var CON_ARTICULO = { dorsal: 'el dorsal', talla: 'la talla', documento: 'el documento' };
  /** «dorsal, talla, documento» (mi_area.falta) → «el dorsal, la talla y el documento». */
  function queFalta(f) {
    var xs = String(f || '').split(', ').map(function (x) { return CON_ARTICULO[x] || x; });
    return xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' y ' + xs[xs.length - 1];
  }
  function esperaTutor(x) { return x.falta === 'esperando a su tutor'; }
  function htmlPersona(x, cap, ella) {
    var falta = cap && x.falta, tu = x.yo && !ella;
    return '<li><span class="ma-n">' + texto(x.dorsal || '—') + '</span><span class="ma-f-q">' + texto(x.nombre) + (tu ? ' (tú)' : '') +
      (falta ? '<small class="ma-falta">' + (esperaTutor(x) ? 'Espera a ' + (tu ? 'tu' : 'su') + ' tutor' : (tu ? 'Te' : 'Le') + ' falta ' + texto(queFalta(x.falta))) + '</small>' : '') + '</span></li>';
  }
  /** T1171 · Cuántas hay y a cuántas les falta algo (lo mismo a todas, dicho): lo primero que ve la capitana. */
  function htmlCuantas(pl, faltan) {
    var n = faltan.length, igual = n && faltan.every(function (x) { return x.falta === faltan[0].falta; }) && !esperaTutor(faltan[0]);
    if (!pl.length) return '<div class="ma-sin"><b>Aún no se ha apuntado nadie</b><span>Pasa el enlace al grupo para que se inscriban.</span></div>';
    return '<div class="ma-sin"><b>' + plural(pl.length, 'jugadora', 'jugadoras') + '</b><span>' + (!n ? (pl.length === 1 ? 'Tiene' : 'Todas tienen') + ' la inscripción completa.'
      : (n === pl.length && n > 1 ? 'A todas les' : n === 1 ? 'A una le' : 'A ' + n + ' les') + ' falta ' + (igual && n === pl.length ? texto(queFalta(faltan[0].falta)) : 'algo') + '.') + '</span></div>';
  }

  /** T1170 · ¿Ha jugado ya algún partido? Sin ninguno, el puesto es un sorteo («1.ª, 0 puntos») y no se dice. */
  function haJugado(e, d) {
    return (e.pts || 0) > 0 || ((d && d.partidos) || []).some(function (p) { return p.equipo === e.id && p.estado === 'Jugado'; });
  }
  function htmlEquipo(e, d) {
    // T0959: d.viendo, lo mira un socio («Ver su área»): en tercera persona y sin botones para copiar.
    var cap = !!e.soy_capitana, pl = e.plantilla || [], ella = !!(d && d.viendo);
    var h = '<section class="ma-eq"><h2>' + texto(e.nombre) + '</h2><p class="ma-sub">' +
      texto([e.liga_nombre || e.competicion, e.dia && String(e.liga_nombre || '').toLowerCase().indexOf(String(e.dia).toLowerCase()) < 0 ? DIAS_PL[e.dia] || e.dia : ''].filter(Boolean).join(', ')) + '</p>';
    if (!e.liga) h += '<p class="ma-sin"><b>Aún sin liga</b><span>' + texto(e.estado === 'Solicitada' ? 'Konamigas está revisando la inscripción del equipo. Os dirá la liga, el día y la hora.' : 'Konamigas os dirá la liga, el día y la hora cuando cierre las ligas.') + '</span></p>';
    var datos = [];
    if (e.capitana && !e.capitana.yo) {
      var wa = whatsapp(e.capitana.telefono);
      datos.push(['Capitana', texto(e.capitana.nombre) + (e.capitana.telefono ? '<small>' + (wa ? '<a href="' + texto(wa) + '" target="_blank" rel="noopener">' + texto(telefono(e.capitana.telefono)) + ' (WhatsApp)</a>' : texto(e.capitana.telefono)) + '</small>' : '')]);
    }
    if (e.dorsal) datos.push([ella ? 'Su dorsal' : 'Tu dorsal', texto(e.dorsal)]);
    var jugado = haJugado(e, d);
    if (e.puesto) datos.push(['Va', jugado ? texto(e.puesto + '.ª, ' + plural(e.pts || 0, 'punto', 'puntos')) : 'Todavía no ha jugado']);
    if (datos.length) h += '<div class="ma-caja"><dl class="ma-dl">' + datos.map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + x[1] + '</dd></div>'; }).join('') + '</dl></div>';
    if (e.puesto && jugado && !ella && MA()) h += '<div class="n-botones ma-botones"><a class="u-btn" href="' + texto(MA().historia('clasificacion-' + e.id)) + '">Compartir en historias</a></div>'; // T1138
    if (cap && d && MA()) h += MA().htmlRecordar(e, d);
    if (cap) {
      var faltan = pl.filter(function (x) { return x.falta; }), bien = pl.filter(function (x) { return !x.falta; });
      h += htmlCuantas(pl, faltan) +
        (ella ? '' : '<div class="n-botones ma-botones"><button type="button" class="u-btn u-btn-accion" data-ma-copiar="' + texto(e.id) + '">Copiar el enlace para inscribirse</button></div>');
      [['Les falta algo', faltan], ['Con todo listo', bien]].forEach(function (g) {
        if (g[1].length) h += '<h3 class="ma-grupo">' + g[0] + ' <span class="ma-c">' + g[1].length + '</span></h3><ul class="ma-lista ma-pers">' + g[1].map(function (x) { return htmlPersona(x, true, ella); }).join('') + '</ul>';
      });
    } else {
      var otras = pl.filter(function (x) { return !x.yo; });
      h += '<h3 class="ma-grupo">Compañeras <span class="ma-c">' + otras.length + '</span></h3>' +
        (otras.length ? '<ul class="ma-lista ma-pers">' + otras.map(function (x) { return htmlPersona(x, false, ella); }).join('') + '</ul>' : '<p class="u-vacio">Aún no se ha inscrito nadie más.</p>');
    }
    return h + '</section>';
  }

  function htmlEquipos(d) {
    var eqs = (d && d.equipos) || [];
    if (!eqs.length && d && d.viendo) return '<div class="ma-vacio"><h2>Esta temporada no está en ningún equipo</h2><p>Cuando se inscriba en uno, aquí saldrán su capitana y sus compañeras.</p></div>';
    if (!eqs.length) return '<div class="ma-vacio"><h2>Esta temporada no estás en ningún equipo</h2><p>Cuando te inscribas en uno, aquí verás a tu capitana y a tus compañeras.</p>' +
      '<div class="n-botones"><a class="u-btn u-btn-accion" href="' + texto(inscripcion()) + '?f=jugadora">Inscribirme en un equipo</a></div></div>';
    return eqs.map(function (e) { return htmlEquipo(e, d); }).join('');
  }

  var API = { htmlEquipos: htmlEquipos, htmlEquipo: htmlEquipo, enlace: enlace, whatsapp: whatsapp, telefono: telefono };
  if (typeof module !== 'undefined') module.exports = API;
  if (typeof window === 'undefined') return;
  window.MIEQUIPO = API; // T0959: «Ver su área» (verarea.js) lo pinta igual
  if (!window.UN) return;

  window.UN.registrar('MIEQUIPO', {
    abrir: function (el, ctx) {
      var D = null;
      el.classList.add('ma');
      el.innerHTML = window.UN.esqueleto('bloques', [170, 56, 56, 56]); // T0990: el común del núcleo
      // T1110 · Como Partidos: lo que llega mientras toca un botón no se lo quita (MIAREA.pintor, en cuanto está miarea.js).
      var pinta = null, copiado = null;
      function pintar(d) {
        if (!ctx.abierta()) return;
        D = d;
        if (!pinta && MA() && MA().pintor) pinta = MA().pintor(el, function () { return ctx.abierta(); }, decirCopiado);
        if (pinta) pinta(htmlEquipos(d));
        else { el.innerHTML = htmlEquipos(d); decirCopiado(); }
      }
      /** «Copiado» en el botón que acaba de tocar, también si justo después se vuelve a pintar. */
      function decirCopiado() {
        [].forEach.call(el.querySelectorAll('[data-ma-recordar], [data-ma-copiar]'), function (b) {
          var a = b.hasAttribute('data-ma-recordar') ? 'data-ma-recordar' : 'data-ma-copiar';
          var si = !!copiado && copiado.a === a && copiado.id === b.getAttribute(a);
          b.textContent = si ? 'Copiado: pégalo en el grupo' : a === 'data-ma-recordar' ? 'Copiar recordatorio para el grupo' : 'Copiar el enlace para inscribirse';
        });
      }
      function hecho(a, id) {
        var c = copiado = { a: a, id: id };
        decirCopiado();
        setTimeout(function () { if (copiado === c) { copiado = null; decirCopiado(); } }, 2500);
      }
      // Los datos, como Partidos (miarea.js); si su JS aún no está, se piden aquí, con lo guardado por Partidos al momento.
      var k = 'konamigas-miarea:' + String(ctx.personaId || ctx.correo || ctx.persona || '');
      var pedir = window.MIAREA && window.MIAREA.pedir ? window.MIAREA.pedir(ctx, pintar) : (function () {
        try { var g = JSON.parse(localStorage.getItem(k) || 'null'); if (g && g.d) pintar(g.d); } catch (e) {}
        return ctx.llamar('mi_area', [{}]).then(function (d) { try { localStorage.setItem(k, JSON.stringify({ d: d })); } catch (e) {} pintar(d); return d; });
      })();
      pedir.catch(function (e) {
        if (!ctx.abierta()) return;
        if (D) { ctx.aviso('No se ha podido poner al día. ' + fallo(e)); return; }
        el.innerHTML = '<div class="ma-vacio"><h2>No se ha podido cargar tu equipo</h2><p>' + texto(fallo(e)) + '</p></div>';
      });
      // Lo que dicen sus jugadoras, en directo (la capitana ve al momento quién falta por decir si va).
      var directo = null, cerrada = false;
      conMIAREA(function () { if (cerrada || !ctx.abierta()) return; if (D) pintar(D); directo = MA().enDirecto(ctx, pintar); });
      this._cerrar = function () { cerrada = true; if (directo) { directo.cerrar(); directo = null; } };
      el.addEventListener('click', function (ev) {
        var r = ev.target.closest ? ev.target.closest('[data-ma-recordar]') : null;
        if (r && D) {
          var p = (D.partidos || []).filter(function (x) { return x.id === r.getAttribute('data-ma-recordar'); })[0];
          if (!p) return;
          var txt = MA().recordatorio(p, (window.DIRECCIONES && window.DIRECCIONES.entrar) || location.origin + location.pathname);
          var listo = function () { hecho('data-ma-recordar', p.id); };
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(listo, function () { ctx.aviso(txt); });
          else ctx.aviso(txt);
          return;
        }
        var b = ev.target.closest ? ev.target.closest('[data-ma-copiar]') : null;
        if (!b || !D) return;
        var e = (D.equipos || []).filter(function (x) { return x.id === b.getAttribute('data-ma-copiar'); })[0];
        if (!e) return;
        var url = new URL(enlace(e), location.href).href;
        var msg = '¡Hola! Para jugar con ' + e.nombre + ' esta temporada, inscríbete aquí: ' + url;
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(msg).then(function () { hecho('data-ma-copiar', e.id); }, function () { ctx.aviso(msg); });
        else ctx.aviso(msg);
      });
    },
    cerrar: function () { if (this._cerrar) this._cerrar(); }
  });
})();
