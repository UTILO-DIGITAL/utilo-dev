/*
 * La web de la plataforma de Konamigas · T1124 · clientes/konamigas/modulos/laweb de utilo-apps
 *
 * Los accesos de los socios a lo que ven las jugadoras (maqueta aprobada por Javi el 27/12/2026, opción A, en el menú:
 * https://claude.ai/artifact/RZFEhi27TKMLsEXmrnsqPf):
 * - La web (competiciones e inscripciones son la misma, T1211): abrirla o copiar su enlace. La inscripción y el portal de la
 *   jugadora: copiar su enlace.
 * - Buscar a una jugadora por su nombre o su equipo y ver lo que ve ella, solo para mirar (T1199: la página de su equipo en
 *   Competiciones, con ?ver=). Las jugadoras se
 *   leen al ir a buscar, no al abrir la sección.
 */
(function () {
  'use strict';

  function norm(s) { return String(s == null ? '' : s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
  function texto(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function si(v) { return v === true || v === 'true' || v === 'Sí'; }

  /** La temporada de hoy; si no hay, la que viene; si no, la última (como Equipos). */
  function temporadaDe(temps, h) {
    var l = (temps || []).slice().sort(function (a, b) { return String(a.FECHA_INICIO).localeCompare(String(b.FECHA_INICIO)); });
    return l.filter(function (t) { return t.FECHA_INICIO <= h && (!t.FECHA_FIN || t.FECHA_FIN >= h); })[0] ||
      l.filter(function (t) { return t.FECHA_INICIO > h; })[0] || l[l.length - 1] || null;
  }

  /** De JUGADORAS_LISTA (una fila por inscripción), una por jugadora: [{ id, nombre, equipos, donde }], por nombre. */
  function jugadoras(filas, temps, h) {
    var t = temporadaDe(temps, h), ix = {};
    (filas || []).forEach(function (f) {
      if (!f.ID_JUGADORA) return;
      var j = ix[f.ID_JUGADORA] = ix[f.ID_JUGADORA] || { id: f.ID_JUGADORA, nombre: f.NOMBRE || '', equipos: [], busca: false };
      if (t && f.ID_TEMPORADA && f.ID_TEMPORADA !== t.ID) return;
      if (si(f.BUSCA_EQUIPO)) j.busca = true;
      else if (f.EQUIPO && !/^Baja/.test(String(f.ESTADO || '')) && j.equipos.indexOf(f.EQUIPO) < 0) j.equipos.push(f.EQUIPO);
    });
    return Object.keys(ix).map(function (k) {
      var j = ix[k], e = j.equipos;
      j.donde = e.length > 1 ? e.slice(0, -1).join(', ') + ' y ' + e[e.length - 1] : e[0] || (j.busca ? 'Busca equipo' : 'Sin equipo esta temporada');
      return j;
    }).sort(function (a, b) { return a.nombre.localeCompare(b.nombre, 'es') || a.id.localeCompare(b.id); });
  }

  var MAX = 6;
  /** Las que tienen todas las palabras en su nombre o sus equipos: primero, las que empiezan por lo escrito y las que tienen equipo. */
  function buscar(js, q) {
    var ps = norm(q).split(/\s+/).filter(Boolean);
    if (!ps.length) return { filas: [], total: 0 };
    var todo = ps.join(' ');
    function peso(j) { return (norm(j.nombre).indexOf(todo) === 0 ? 0 : 2) + (j.equipos.length ? 0 : 1); }
    var r = js.filter(function (j) { var t = norm(j.nombre + ' ' + j.equipos.join(' ')); return ps.every(function (p) { return t.indexOf(p) >= 0; }); })
      .map(function (j, i) { return { j: j, p: peso(j), i: i }; }).sort(function (a, b) { return a.p - b.p || a.i - b.i; });
    return { filas: r.slice(0, MAX).map(function (x) { return x.j; }), total: r.length };
  }

  /** El nombre con lo escrito marcado (sin mirar acentos). */
  function marcado(nombre, q) {
    var letras = Array.from(String(nombre || '').normalize('NFC')), llano = letras.map(norm), b = norm(q).trim();
    if (!b) return texto(nombre);
    for (var i = 0; i < letras.length; i++) {
      for (var k = i, s = ''; k < letras.length && s.length < b.length; k++) s += llano[k];
      if (s === b) return texto(letras.slice(0, i).join('')) + '<mark>' + texto(letras.slice(i, k).join('')) + '</mark>' + texto(letras.slice(k).join(''));
    }
    return texto(nombre);
  }

  function svg(d) { return '<svg class="u-icono" viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>'; }
  var ICO = {
    abrir: svg('<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>'),
    copiar: svg('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>'),
    ir: svg('<path d="M9 6l6 6-6 6"/>')
  };

  function htmlResultados(js, q) {
    var r = buscar(js, q);
    if (!norm(q).trim()) return '';
    if (!r.total) return '<p class="lw-nota">Ninguna jugadora se llama así. Prueba con el apellido o con su equipo.</p>';
    return '<ul class="lw-lista">' + r.filas.map(function (j) {
      return '<li><button type="button" data-lw-area="' + texto(j.id) + '"><span><b>' + marcado(j.nombre, q) + '</b><small>' + texto(j.donde) + '</small></span>' + ICO.ir + '</button></li>';
    }).join('') + '</ul>' + (r.total > r.filas.length ? '<p class="lw-nota">Hay ' + (r.total - r.filas.length) + ' más. Escribe también el apellido o el equipo.</p>' : '');
  }

  function htmlEnlace(titulo, detalle, url, abrir) {
    return '<div class="lw-fila" role="group" aria-label="' + texto(titulo) + '"><div><b>' + texto(titulo) + '</b><small>' + texto(detalle) + '</small></div><div class="lw-bots">' +
      (abrir ? '<a class="u-btn" href="' + texto(url) + '" target="_blank" rel="noopener">' + ICO.abrir + 'Abrir</a>' : '') +
      '<button type="button" class="u-btn" data-lw-copiar="' + texto(url) + '">' + ICO.copiar + 'Copiar enlace</button></div></div>';
  }
  function htmlSeccion(d, q) {
    return '<div class="lw-caja">' + htmlEnlace('Web de Konamigas', 'Competiciones e inscripciones, como las ve cualquiera', d.ligas, true) +
      htmlEnlace('Inscripción', 'Para mandárselo a un equipo o a una jugadora que se apunta', d.inscripcion, false) +
      htmlEnlace('Portal de la jugadora', 'Donde entra ella con su correo', d.entrar, false) +
      '<div class="lw-buscar"><label for="lw-q"><b>Ver el área de una jugadora</b><small>Como la ve ella, solo para mirar</small></label>' +
      '<input type="search" id="lw-q" autocomplete="off" placeholder="Nombre o equipo" value="' + texto(q) + '"><div id="lw-res" aria-live="polite"></div></div></div>';
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { jugadoras: jugadoras, buscar: buscar, marcado: marcado, htmlResultados: htmlResultados, htmlSeccion: htmlSeccion, MAX: MAX };
    return;
  }

  function hoy() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }

  window.UN.registrar('LAWEB', {
    abrir: function (el, ctx) {
      var T = ctx.tablas, S = { q: '' }, js = null, leyendo = null;
      if (ctx.recordar) ctx.recordar(S, ['q']);
      el.classList.add('lw');
      el.innerHTML = htmlSeccion(window.DIRECCIONES, S.q);
      var input = el.querySelector('#lw-q'), res = el.querySelector('#lw-res');

      function preparar() { js = jugadoras(T.filas('JUGADORAS_LISTA'), T.filas('TEMPORADAS'), hoy()); }
      function pintar() { if (js) res.innerHTML = htmlResultados(js, S.q); }
      /** Lee las jugadoras la primera vez que se va a buscar. */
      function leer() {
        if (js || leyendo) return;
        leyendo = T.leer(['JUGADORAS_LISTA', 'TEMPORADAS']).then(function () { preparar(); pintar(); }, function (e) {
          leyendo = null;
          res.innerHTML = '<p class="lw-nota">No se han podido traer las jugadoras. ' + texto(window.UN.fallo(e)) + '</p>';
        });
      }
      function buscando() {
        leer();
        if (js) pintar(); else res.innerHTML = S.q.trim() ? window.UN.esqueleto('lista', 3, 'Buscando a las jugadoras…') : '';
      }
      /** T1199 · Lo que ve ella es la página de su equipo en Competiciones: se abre esa misma, solo para mirar, y se vuelve aquí. */
      function verArea(id) {
        // T1250 · El teclado se cierra antes de salir: en la app instalada, la otra web se abre encima y no tiene que heredar su hueco.
        if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
        location.href = window.DIRECCIONES.mirar(id, 'laweb');
      }
      function copiar(url) {
        function no() { ctx.aviso('No se ha podido copiar: ' + url); }
        try { navigator.clipboard.writeText(url).then(function () { ctx.aviso('Enlace copiado'); }, no); } catch (e) { no(); }
      }

      ctx.alCambiar(function (t) { if (js && (t === 'JUGADORAS_LISTA' || t === 'TEMPORADAS')) { preparar(); pintar(); } });
      input.addEventListener('focus', leer);
      input.addEventListener('input', function () { S.q = input.value; buscando(); });
      // Con onclick (y no otro addEventListener) no se suman al volver a entrar en la sección.
      el.onclick = function (ev) {
        var b = ev.target.closest('[data-lw-copiar], [data-lw-area]');
        if (!b) return;
        if (b.hasAttribute('data-lw-copiar')) copiar(b.getAttribute('data-lw-copiar')); else verArea(b.getAttribute('data-lw-area'));
      };
      if (S.q) buscando();
    }
  });
})();
