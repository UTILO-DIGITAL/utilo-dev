/*
 * «Ver su área» de la plataforma de Konamigas · T0959 · clientes/konamigas/modulos/equipos de utilo-apps
 *
 * Un socio (o quien administra) abre, desde la ficha de una jugadora en Equipos, su área tal como la ve ella, solo para
 * mirar (maqueta aprobada por Javi el 12/12/2026, https://claude.ai/artifact/SSFZkzr7FzRuEtQTrW1aN7):
 * - Arriba, la franja amarilla fija: «Estás viendo el área de Diana. No puedes cambiar nada», con «Volver a Equipos».
 * - Su menú en vez del tuyo: Partidos, Equipo y Su perfil (sin Ligas, que es igual para todo el mundo). El del marco se
 *   esconde mientras tanto (body.va-mirando).
 * - Se pinta con lo de Partidos (miarea.js) y Equipo (miequipo.js), en tercera persona y sin botones: ni «¿Vas?», ni
 *   «Copiar recordatorio», ni «Copiar el enlace para inscribirse» (lo dicen ellas con d.viendo).
 * - Lo da la base: public.mi_area_de(jugadora), solo para socios y quien administra, que apunta quién miró a quién. No se
 *   guarda nada en el dispositivo.
 * Equipos lo abre con VERAREA.abrir(el, ctx, { jugadora, volver }) y lo cierra con lo que devuelve (.cerrar()).
 */
(function () {
  'use strict';

  function texto(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  /** T1006 · Un fallo dicho para ella: lo técnico no se enseña, se dice qué hacer (UN.fallo, en el núcleo). */
  function fallo(e) { return typeof window !== 'undefined' && window.UN && typeof window.UN.fallo === 'function' ? window.UN.fallo(e) : String((e && e.message) || e || ''); }

  /** Las tres de su menú: [vista, título, icono] (los iconos, los de sus secciones y el del Perfil del marco). */
  var VISTAS = [
    ['partidos', 'Partidos', '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/><circle cx="12" cy="15" r="2.6"/>'],
    ['equipo', 'Equipo', '<circle cx="9" cy="9" r="3"/><circle cx="16.5" cy="10" r="2.5"/><path d="M3.5 19c.8-3 3-4.5 5.5-4.5s4.7 1.5 5.5 4.5M14.5 15c2.6-.4 4.8.9 5.6 3.5"/>'],
    ['perfil', 'Su perfil', '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c.9-3.6 3.7-5.5 7-5.5s6.1 1.9 7 5.5"/>']
  ];

  /** La franja que no se pasa por alto. */
  function htmlFranja(nombre, volver) {
    return '<div class="va-franja" role="status"><span>Estás viendo el área de <b>' + texto(nombre || 'esta jugadora') + '</b>. No puedes cambiar nada.</span>' +
      '<button type="button" class="u-btn" data-va-salir>' + texto(volver || 'Volver') + '</button></div>';
  }
  /** Su menú (con las clases del menú del marco: abajo en el móvil, a la izquierda en el ordenador). */
  function htmlMenu(vista) {
    return '<nav class="sx u-sx va-sx" aria-label="Su área"><div class="sx-in">' + VISTAS.map(function (v) {
      return '<a href="#" data-va-vista="' + v[0] + '"' + (v[0] === vista ? ' aria-current="page"' : '') + ' draggable="false"><svg viewBox="0 0 24 24" aria-hidden="true">' + v[2] + '</svg><span>' + v[1] + '</span></a>';
    }).join('') + '</div></nav>';
  }
  /** Lo de cada vista, con las cuentas de Partidos y Equipo. S.partidos: { vista: 'prox' | 'jug' }, la pestaña de Partidos. */
  function htmlVista(d, S, MA, ME) {
    if (S.vista === 'equipo') return ME ? ME.htmlEquipos(d) : '';
    if (S.vista === 'perfil') return MA.htmlTu(d) || '<p class="u-vacio">Aún no tiene nada en su perfil.</p>';
    var p = S.ficha && (d.partidos || []).filter(function (x) { return x.id === S.ficha; })[0];
    return p ? MA.htmlFicha(p, d) : MA.htmlPartidos(d, S.partidos);
  }

  var API = { htmlFranja: htmlFranja, htmlMenu: htmlMenu, htmlVista: htmlVista, VISTAS: VISTAS };
  if (typeof module !== 'undefined') module.exports = API;
  if (typeof window === 'undefined') return;

  // Partidos y Equipo se cargan de la misma carpeta (y con la misma versión) la primera vez.
  var SRC = document.currentScript ? document.currentScript.src : '';
  function cargar(nombre, listo) {
    if (listo()) return Promise.resolve();
    return new Promise(function (ok, ko) {
      var sc = document.createElement('script');
      sc.src = SRC.replace(/verarea\.js/, nombre);
      sc.onload = function () { if (listo()) ok(); else ko(new Error('No se ha podido cargar ' + nombre + '.')); };
      sc.onerror = function () { ko(new Error('No se ha podido cargar ' + nombre + '.')); };
      document.head.appendChild(sc);
    });
  }
  function piezas() {
    return cargar('miarea.js', function () { return !!window.MIAREA; }).then(function () {
      return cargar('miequipo.js', function () { return !!window.MIEQUIPO; });
    });
  }

  window.VERAREA = {
    html: API,
    /** Abre el área de o.jugadora en el, para mirar. o.volver(): lo que hace «Volver a Equipos». Devuelve { cerrar }. */
    abrir: function (el, ctx, o) {
      var S = { vista: 'partidos', partidos: { vista: 'prox' }, ficha: '', d: null, nombre: o.nombre || '', abierta: true };
      var titulo = document.getElementById('n-titulo'), tituloAntes = titulo ? titulo.textContent : '';
      document.body.classList.add('va-mirando');
      el.classList.add('ma', 'va');
      // T0980 · La franja y el menú se pintan una vez; después solo cambian el cuerpo, el nombre y la vista marcada. Si se
      // volvieran a pintar al llegar los datos, un toque que cae justo entonces («Volver a Equipos», «Equipo») se perdería.
      el.innerHTML = htmlFranja(S.nombre, o.textoVolver) + '<div class="va-cuerpo"></div>' + htmlMenu(S.vista);
      var cuerpo = el.querySelector('.va-cuerpo'), nombreEl = el.querySelector('.va-franja b');
      function poner(h) {
        if (!S.abierta) return;
        var v = VISTAS.filter(function (x) { return x[0] === S.vista; })[0];
        if (titulo) titulo.textContent = v ? v[1] : tituloAntes;
        var nombre = S.nombre || 'esta jugadora';
        if (nombreEl && nombreEl.textContent !== nombre) nombreEl.textContent = nombre;
        [].forEach.call(el.querySelectorAll('[data-va-vista]'), function (a) {
          if (a.getAttribute('data-va-vista') === S.vista) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
        });
        cuerpo.innerHTML = h;
      }
      var CARGANDO = window.UN.esqueleto('bloques', [46, 170, 56, 56]); // T0990: el común del núcleo
      // Mientras carga, el menú ya responde: se queda con la vista y la pinta al llegar los datos.
      function pintar() { poner(S.d ? htmlVista(S.d, S, window.MIAREA, window.MIEQUIPO) : S.fallo || CARGANDO); }
      poner(CARGANDO);
      Promise.all([piezas(), ctx.llamar('mi_area_de', [{ jugadora: o.jugadora }])]).then(function (x) {
        var d = x[1] || {};
        S.d = d;
        if (d.viendo && d.viendo.nombre) S.nombre = d.viendo.nombre;
        pintar();
      }, function (e) {
        S.fallo = '<div class="ma-vacio"><h2>No se ha podido abrir su área</h2><p>' + texto(fallo(e)) + '</p></div>';
        pintar();
      });
      function clic(ev) {
        var t = ev.target.closest ? ev.target.closest('[data-va-salir], [data-va-vista], [data-ma-vista], [data-ma-ficha], [data-ma-volver]') : null;
        if (!t) return;
        ev.preventDefault();
        if (t.hasAttribute('data-va-salir')) { o.volver(); return; }
        if (t.hasAttribute('data-va-vista')) { S.vista = t.getAttribute('data-va-vista'); S.ficha = ''; pintar(); window.scrollTo(0, 0); return; }
        if (!S.d) return;
        if (t.hasAttribute('data-ma-vista')) { S.ficha = ''; S.partidos.vista = t.getAttribute('data-ma-vista'); }
        if (t.hasAttribute('data-ma-ficha')) { S.ficha = t.getAttribute('data-ma-ficha'); pintar(); window.scrollTo(0, 0); return; }
        if (t.hasAttribute('data-ma-volver')) S.ficha = '';
        pintar();
      }
      el.addEventListener('click', clic);
      return {
        cerrar: function () {
          S.abierta = false;
          el.removeEventListener('click', clic);
          el.classList.remove('ma', 'va');
          el.innerHTML = '';
          document.body.classList.remove('va-mirando');
          if (titulo) titulo.textContent = tituloAntes;
        }
      };
    }
  };
})();
