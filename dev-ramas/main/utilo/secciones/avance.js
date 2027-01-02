/*
 * Avance · plataforma interna de Utilo sobre Supabase (T0998) · clientes/utilo/modulos/avance de utilo-apps
 *
 * Si la pila de tareas baja o sube cada día, global y por iniciativa (la maqueta que aprobó Javi el 16/12/2026: con el
 * calendario de recuentos no veía si cierra tanto como crea).
 * - T1193 · Lo primero, la iniciativa (o todas), que cambia todo lo de debajo, y tres cifras: pendientes, cerradas y nuevas (en 7
 *   días). La que se toca enseña lo suyo: con todas, cuántas de cada iniciativa (tocar una la elige); con una, sus tareas.
 * - Cuánto ha cambiado la pila en una semana, cuántas se pueden hacer ya y cuántas esperan a otra, y
 *   el ritmo de los últimos 7 días en una frase («cierras 15 al día y entran 10: la pila baja unas 32 a la semana»).
 * - La gráfica: la línea de pendientes y, debajo, las nuevas (hacia arriba) y las cerradas (hacia abajo) de cada día, de dos
 *   semanas, un mes o todo lo leído (cada dispositivo recuerda el periodo). Al tocar un día, ese día.
 * - El día: con cuántas empezó, las nuevas, las cerradas y con cuántas acabó; lo que no cuadra (aplazadas que se van o
 *   vuelven), en una línea; y sus tareas por iniciativa, que abren su ficha en Tareas.
 * Pendiente: En cola, En curso, Esperando, Bloqueada, Necesita tu respuesta, Maqueta para ver y Para revisar (falta el sí).
 * Cerrada: pasa a Aprobada, Entregada o Descartada (esta, aparte). Las Aplazadas no cuentan.
 * Lee avance(dias) de la base (las tareas que cuentan y sus cambios de estado, con las reglas por fila de cada uno). Los
 * cálculos (CALC) son puros, con «ahora» y la zona de argumento: los prueba herramientas/probar-plataforma.js.
 * Estilos, los suyos (#avance-css, clases .av-*), con las variables de base.css y marca.css.
 */
(function () {
  'use strict';

  var ABIERTOS = ['En cola', 'En curso', 'Esperando', 'Bloqueada', 'Necesita tu respuesta', 'Maqueta para ver', 'Para revisar'];
  var ESPERAN = ['Esperando', 'Bloqueada'];
  var CERRADOS = ['Aprobada', 'Entregada', 'Descartada'];
  var DIA = 864e5;
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  var SEMANA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

  /* ======================= cálculos ======================= */

  var formatos = {};
  /** El día de una hora en la zona: 'aaaa-mm-dd'. */
  function diaDe(t, zona) {
    var z = zona || 'Europe/Madrid';
    if (!formatos[z]) formatos[z] = new Intl.DateTimeFormat('en-CA', { timeZone: z, year: 'numeric', month: '2-digit', day: '2-digit' });
    var p = {};
    formatos[z].formatToParts(new Date(t)).forEach(function (x) { p[x.type] = x.value; });
    return p.year + '-' + p.month + '-' + p.day;
  }
  /** El día anterior o siguiente de 'aaaa-mm-dd' (n días; sin zona: es aritmética de calendario). */
  function mover(d, n) {
    var x = new Date(Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10)) + n * DIA);
    return x.toISOString().slice(0, 10);
  }
  /** 'miércoles 16 de diciembre'. */
  function fechaLarga(d) {
    var x = new Date(Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10)));
    return SEMANA[x.getUTCDay()] + ' ' + x.getUTCDate() + ' de ' + MESES[x.getUTCMonth()];
  }
  /** '16/12'. */
  function fechaCorta(d) { return +d.slice(8, 10) + '/' + +d.slice(5, 7); }

  /**
   * Los días, del más antiguo a hoy, desde lo que da avance(): { dias: [{ d, fin: { INI: n }, esp: { INI: n }, nuevas,
   * cerradas, descartadas }], tareas: { id: { titulo, ini } }, inis: [{ id, nombre }] }. El primero es el día de antes del
   * periodo, solo para saber con cuántas empezó el siguiente. o: { ahora, zona }.
   */
  function calcular(datos, o) {
    o = o || {};
    var zona = o.zona, hoy = diaDe(o.ahora || Date.now(), zona);
    var n = Math.max(1, +(datos && datos.dias) || 60);
    var tareas = {}, lista = [], cambios = {}, inis = {};
    ((datos && datos.tareas) || []).forEach(function (x) {
      if (!Array.isArray(x) || !x[0]) return;
      var t = { id: String(x[0]), titulo: x[1] || '', ini: x[2] || '', estado: x[3] || '', creada: x[4] ? diaDe(x[4], zona) : '' };
      tareas[t.id] = t; lista.push(t); inis[t.ini] = 1;
    });
    ((datos && datos.cambios) || []).forEach(function (c) {
      if (!Array.isArray(c) || !tareas[c[0]] || !c[3]) return;
      (cambios[c[0]] = cambios[c[0]] || []).push({ d: diaDe(c[1], zona), t: +new Date(c[1]), antes: c[2] || '', despues: c[3] });
    });
    Object.keys(cambios).forEach(function (id) { cambios[id].sort(function (a, b) { return a.t - b.t; }); });
    var claves = Object.keys(inis).filter(Boolean).sort();
    var dias = [];
    for (var i = n; i >= 0; i--) {
      var d = mover(hoy, -i), r = { d: d, fin: {}, esp: {}, nuevas: [], cerradas: [], descartadas: [] };
      claves.forEach(function (k) { r.fin[k] = 0; r.esp[k] = 0; });
      dias.push(r);
    }
    var pos = {}, pendientes = [];
    dias.forEach(function (r, j) { pos[r.d] = j; });
    lista.forEach(function (t) {
      var cs = cambios[t.id] || [], k = 0;
      // Antes de su primer cambio del periodo, el estado de entonces; sin cambios, el de hoy.
      var estado = cs.length ? (cs[0].antes || 'En cola') : t.estado;
      dias.forEach(function (r) {
        if (t.creada && t.creada > r.d) return;
        while (k < cs.length && cs[k].d <= r.d) { estado = cs[k].despues; k++; }
        if (ABIERTOS.indexOf(estado) >= 0) { r.fin[t.ini]++; if (ESPERAN.indexOf(estado) >= 0) r.esp[t.ini]++; }
      });
      if (ABIERTOS.indexOf(estado) >= 0 && !(t.creada && t.creada > hoy)) pendientes.push(t.id);
      if (t.creada && pos[t.creada] !== undefined) dias[pos[t.creada]].nuevas.push(t.id);
      var vistos = {};
      cs.forEach(function (c) {
        if (pos[c.d] === undefined || CERRADOS.indexOf(c.despues) < 0 || CERRADOS.indexOf(c.antes) >= 0 || vistos[c.d]) return;
        vistos[c.d] = 1;
        dias[pos[c.d]][c.despues === 'Descartada' ? 'descartadas' : 'cerradas'].push(t.id);
      });
    });
    var nombres = {};
    ((datos && datos.iniciativas) || []).forEach(function (x) { if (x && x.id) nombres[x.id] = x.nombre || x.id; });
    var t2 = {};
    lista.forEach(function (t) { t2[t.id] = { titulo: t.titulo, ini: t.ini, estado: t.estado }; });
    return { hoy: hoy, dias: dias, tareas: t2, pendientes: pendientes, inis: claves.map(function (k) { return { id: k, nombre: nombres[k] || k }; }) };
  }

  function suma(o, ini) {
    if (ini) return o[ini] || 0;
    return Object.keys(o).reduce(function (s, k) { return s + o[k]; }, 0);
  }
  function deIni(r, ini) { return function (id) { return !ini || (r.tareas[id] && r.tareas[id].ini === ini); }; }
  function cuantas(r, j, k, ini) { return r.dias[j][k].filter(deIni(r, ini)).length; }

  /** T1193 · Las tareas de una cifra, cada una una vez y la última arriba: 'pendientes' (hoy), 'cerradas' (también las descartadas) o
   *  'nuevas' de los últimos 7 días. La cifra es cuántas hay aquí. */
  function tareasDe(r, que, ini) {
    var u = r.dias.length - 1, a = Math.max(0, u - 7), l = [], vistas = {};
    if (que === 'pendientes') l = r.pendientes.slice().sort().reverse();
    else for (var j = u; j > a; j--) {
      var D = r.dias[j];
      l = l.concat((que === 'nuevas' ? D.nuevas : D.cerradas.concat(D.descartadas)).slice().reverse());
    }
    return l.filter(deIni(r, ini)).filter(function (id) { var no = vistas[id]; vistas[id] = 1; return !no; });
  }
  /** T1193 · El estado, con las palabras de Tareas. */
  function estadoTxt(e) { return e === 'Entregada' ? 'Publicada' : e === 'Aprobada' ? 'Por publicar' : e; }

  /** Lo de arriba, de toda la pila o de una iniciativa: pendientes, cuánto ha cambiado en 7 días y el ritmo. */
  function resumen(r, ini) {
    var u = r.dias.length - 1, a = Math.max(0, u - 7);
    var hoy = suma(r.dias[u].fin, ini), esperan = suma(r.dias[u].esp, ini), antes = suma(r.dias[a].fin, ini);
    var ce = tareasDe(r, 'cerradas', ini).length, nu = tareasDe(r, 'nuevas', ini).length;
    var dias = u - a;
    return {
      pendientes: hoy, yaSe: hoy - esperan, esperan: esperan, antes: antes, cambio: hoy - antes, dias: dias,
      cerradas: ce, nuevas: nu, alDiaCierras: dias ? Math.round(ce / dias) : 0, alDiaEntran: dias ? Math.round(nu / dias) : 0,
      semana: nu - ce, ritmo: nu < ce ? 'baja' : nu > ce ? 'sube' : 'igual'
    };
  }

  /** Un día (j, en r.dias; el 0 es el de antes del periodo): con cuántas empezó y acabó, sus listas y lo que no cuadra. */
  function dia(r, j, ini) {
    var D = r.dias[j], f = deIni(r, ini);
    var inicio = j > 0 ? suma(r.dias[j - 1].fin, ini) : null, fin = suma(D.fin, ini);
    var nuevas = D.nuevas.filter(f), cerradas = D.cerradas.filter(f), descartadas = D.descartadas.filter(f);
    return {
      d: D.d, hoy: D.d === r.hoy, inicio: inicio, fin: fin, nuevas: nuevas, cerradas: cerradas, descartadas: descartadas,
      cambio: inicio === null ? null : fin - inicio,
      otras: inicio === null ? 0 : fin - (inicio + nuevas.length - cerradas.length - descartadas.length)
    };
  }

  /** Una fila por iniciativa con algo (pendientes o movimiento en 7 días): pendientes, cambio y cerradas y nuevas en 7 días. */
  function porIniciativa(r) {
    return r.inis.map(function (i) {
      var s = resumen(r, i.id);
      return { id: i.id, nombre: i.nombre, pendientes: s.pendientes, cambio: s.cambio, cerradas: s.cerradas, nuevas: s.nuevas };
    }).filter(function (x) { return x.pendientes || x.cerradas || x.nuevas || x.cambio; })
      .sort(function (a, b) { return b.pendientes - a.pendientes || a.nombre.localeCompare(b.nombre); });
  }

  /** La frase del ritmo: los totales de la semana y, si los dos llegan a uno al día, lo de cada día. */
  function fraseRitmo(s) {
    if (!s.cerradas && !s.nuevas) return 'En los últimos 7 días no ha entrado ni se ha cerrado ninguna.';
    var unoAlDia = s.alDiaCierras >= 1 && s.alDiaEntran >= 1;
    var alDia = function (x, y) { return unoAlDia ? ' (unas ' + x + ' al día frente a ' + y + ')' : ''; };
    if (s.ritmo === 'baja') return 'En 7 días cerraste ' + s.cerradas + ' y entraron ' + s.nuevas + alDia(s.alDiaCierras, s.alDiaEntran) + ': cierras más de lo que entra y la pila baja.';
    if (s.ritmo === 'sube') return 'En 7 días entraron ' + s.nuevas + ' y cerraste ' + s.cerradas + alDia(s.alDiaEntran, s.alDiaCierras) + ': entra más de lo que cierras y la pila crece. Así no se aguanta.';
    return 'En 7 días entraron tantas como cerraste (' + s.nuevas + '): la pila se queda igual.';
  }
  function uno(n, s, p) { return n + ' ' + (n === 1 ? s : p); }

  function falloEnPalabras(e) {
    var m = String((e && e.message) || e || '').replace(/^\w+:\s*/, '');
    return 'No se ha podido leer el avance: ' + (/conexión|fetch|network|red\b/i.test(m) ? 'no hay conexión.' : m);
  }

  var CALC = {
    diaDe: diaDe, mover: mover, fechaLarga: fechaLarga, fechaCorta: fechaCorta, calcular: calcular, resumen: resumen, dia: dia,
    porIniciativa: porIniciativa, tareasDe: tareasDe, estadoTxt: estadoTxt, fraseRitmo: fraseRitmo, falloEnPalabras: falloEnPalabras, ABIERTOS: ABIERTOS, CERRADOS: CERRADOS
  };
  if (typeof window === 'undefined' || !window.UN) { if (typeof module !== 'undefined') module.exports = CALC; return; }

  /* ======================= pantalla ======================= */

  var CSS = [
    '.av{display:flex;flex-direction:column;gap:18px;max-width:1180px;margin:0 auto;min-width:0}',
    '.av-chips{display:flex;gap:6px;flex-wrap:wrap}',
    '.av-chip{border:1px solid var(--color-linea);background:var(--color-superficie);color:var(--color-texto);border-radius:999px;padding:6px 14px;min-height:36px;font:inherit;font-weight:700;cursor:pointer}',
    '.av-chip[aria-pressed="true"]{background:var(--color-principal);border-color:var(--color-principal);color:var(--color-sobre-principal)}',
    '.av-chip:focus-visible,.av-mas:focus-visible,.av-in button:focus-visible,.av-ci:focus-visible{outline:3px solid var(--color-destacado);outline-offset:2px}',
    '.av-b{background:var(--color-superficie);border:1px solid var(--color-linea);border-radius:var(--radio);padding:16px 18px;min-width:0}',
    '.av-b h2{font-family:var(--fuente-titulos);font-weight:var(--peso-titulos);font-size:1.15rem;margin:0 0 4px}',
    '.av-pila{display:grid;grid-template-columns:240px minmax(0,1fr);gap:24px}',
    '.av-et{font-size:.85rem;color:var(--color-suave);font-weight:700}',
    '.av-in{display:flex;gap:16px;overflow-x:auto;scrollbar-width:none}.av-in::-webkit-scrollbar{display:none}',
    '.av-in button{flex:none;min-height:44px;padding:0;border:0;border-bottom:3px solid transparent;background:none;color:var(--color-suave);font:inherit;cursor:pointer}',
    '.av-in [aria-pressed="true"]{color:var(--color-principal-oscuro,var(--color-principal));border-color:currentColor;font-weight:700}.av-in button:focus-visible{outline-offset:-3px}',
    '.av-cis{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}',
    '.av-ci{min-height:72px;padding:9px;border:1px solid var(--color-linea);border-radius:var(--radio);background:var(--color-superficie);color:var(--color-texto);font:inherit;text-align:left;cursor:pointer}',
    '.av-ci[aria-pressed="true"]{border:2px solid var(--color-principal);padding:8px}.av-ci span{font-size:.9rem}',
    '.av-ci b{display:block;font-family:var(--fuente-titulos);font-weight:var(--peso-titulos);font-size:1.6rem;line-height:1.15;font-variant-numeric:tabular-nums}',
    '.av .av-lt{margin:0 0 8px;font-family:var(--fuente-titulos);font-weight:var(--peso-titulos);font-size:1.15rem;color:var(--color-principal-oscuro,var(--color-principal))}',
    '.av-ls{background:var(--color-superficie);border:1px solid var(--color-linea);border-radius:var(--radio);overflow:hidden}',
    '.av .av-fi{display:flex;align-items:center;gap:12px;width:100%;min-height:56px;padding:8px 16px;border:0;background:none;color:var(--color-texto);font:inherit;text-align:left;text-decoration:none;cursor:pointer}',
    '.av .av-fi+.av-fi{border-top:1px solid var(--color-linea)}.av .av-fi:hover{background:var(--color-bloque)}.av-fi:focus-visible{outline:3px solid var(--color-destacado);outline-offset:-3px}',
    '.av-fi>span{flex:1;min-width:0;overflow-wrap:anywhere}.av-fi b{font-weight:700;font-variant-numeric:tabular-nums}.av-fi small{display:block;font-size:.9rem;color:var(--color-suave)}',
    '.av-fi svg{flex:none;width:16px;height:16px;fill:none;stroke:var(--color-suave);stroke-width:2;stroke-linecap:round;stroke-linejoin:round}',
    '.av-ba{display:block;height:6px;margin-top:8px;border-radius:3px;background:var(--color-bloque)}.av-ba i{display:block;height:100%;border-radius:3px;background:var(--color-principal)}',
    '.av-ls .av-vacio{margin:0;padding:16px}.av a.av-fi b{color:var(--color-texto)}.av .av-ls .av-fi-mas{color:var(--color-principal-oscuro,var(--color-principal));font-weight:700}',
    '.av-ay{font-size:.85rem;color:var(--color-suave)}',
    '.av-sube{color:var(--color-error);font-weight:800}.av-baja{color:var(--color-bien);font-weight:800}',
    '.av-parte{display:flex;justify-content:space-between;gap:8px;border-top:1px solid var(--color-linea);padding:8px 0}',
    '.av-parte b{font-variant-numeric:tabular-nums}',
    '.av-ritmo{margin:12px 0 0;line-height:1.5}',
    '.av-gcab{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:6px}',
    '.av-ley{display:flex;gap:14px;flex-wrap:wrap;font-size:.8rem;color:var(--color-suave);font-weight:700}',
    '.av-ley i{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:5px;vertical-align:-1px}',
    '.av-g{width:100%;height:260px;display:block;cursor:pointer;touch-action:pan-y}',
    '.av-g text{font-size:11px;font-weight:700;fill:var(--color-suave)}',
    '.av-cuenta{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));margin:12px 0 4px;border:1px solid var(--color-linea);border-radius:var(--radio)}',
    '.av-cuenta div{padding:10px 12px}.av-cuenta div+div{border-left:1px solid var(--color-linea)}',
    '.av-cuenta b{display:block;font-family:var(--fuente-titulos);font-weight:var(--peso-titulos);font-size:1.5rem;line-height:1.1;font-variant-numeric:tabular-nums}',
    '.av-gr{border-top:1px solid var(--color-linea);padding:10px 0 4px;margin-top:8px}',
    '.av-gr h3{display:flex;justify-content:space-between;margin:0 0 4px;font-size:.95rem}',
    '.av-gr h3 span{color:var(--color-suave)}',
    '.av-ini{font-size:.78rem;font-weight:800;color:var(--color-suave);margin:8px 0 2px}',
    '.av-t{display:grid;grid-template-columns:52px minmax(0,1fr);gap:8px;padding:5px 0;color:inherit;text-decoration:none}',
    '.av-t:hover .ti{text-decoration:underline}',
    '.av-t .id{font-size:.8rem;color:var(--color-suave);font-variant-numeric:tabular-nums;padding-top:1px}',
    '.av-t .ti{font-weight:600;overflow-wrap:anywhere}',
    '.av-t.desc .ti{color:var(--color-suave);text-decoration:line-through}',
    '.av-mas{border:0;background:none;color:var(--color-principal-oscuro,var(--color-principal));font:inherit;font-weight:800;padding:6px 0;min-height:36px;cursor:pointer}',
    '.av-vacio{color:var(--color-suave);margin:12px 0 0}',
    '.av-nota{color:var(--color-suave);font-size:.85rem;margin:0}',
    '@media (max-width:900px){.av-pila{grid-template-columns:minmax(0,1fr)}.av-g{height:200px}}',
    '@media (max-width:600px){.av-b{padding:14px}.av-cuenta{grid-template-columns:repeat(2,minmax(0,1fr))}.av-cuenta div:nth-child(3){border-left:0}' +
      '.av-cuenta div:nth-child(n+3){border-top:1px solid var(--color-linea)}}'
  ].join('\n');
  function estilos() {
    if (document.getElementById('avance-css')) return;
    var s = document.createElement('style');
    s.id = 'avance-css'; s.textContent = CSS;
    document.head.appendChild(s);
  }
  function texto(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function leerLocal(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function guardarLocal(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* el navegador no deja guardar: solo no se recuerda */ } }
  var PERIODOS = [{ n: '2 semanas', d: 14 }, { n: 'Mes', d: 30 }, { n: 'Todo', d: 999 }];
  var POR_GRUPO = 6;

  window.UN.registrar('AVANCE', {
    abrir: function (el, ctx) {
      estilos();
      var DIAS = Math.min(120, Math.max(7, +((ctx.config || {}).DIAS) || 60));
      var zona = (window.NUCLEO_MONTAJE && window.NUCLEO_MONTAJE.zona) || 'Europe/Madrid';
      var datos = null, r = null, fallo = '', ini = leerLocal('avance_ini'), per = +leerLocal('avance_per');
      if (!(per >= 0 && per < PERIODOS.length)) per = 1;
      var que = 'pendientes'; // T1193: la cifra elegida
      var sel = -1, abiertos = {}, pidiendo = 0, self = this;
      el.innerHTML = '<section class="av" id="av"></section>';
      var $av = el.querySelector('#av');

      function chips() {
        var l = [{ id: '', nombre: 'Todas' }].concat(CALC.porIniciativa(r).sort(function (a, b) { return a.nombre.localeCompare(b.nombre); }));
        return '<div class="av-in" role="group" aria-label="Iniciativa">' + l.map(function (i) {
          return '<button type="button" data-av-in="' + texto(i.id) + '" aria-pressed="' + (i.id === ini) + '">' + texto(i.nombre) + '</button>';
        }).join('') + '</div>';
      }
      /** T1193 · Las tres cifras y lo que enseña la elegida: cuántas de cada iniciativa o, con una elegida, sus tareas. */
      function bloqueCifras() {
        var N = { pendientes: 'Pendientes', cerradas: 'Cerradas', nuevas: 'Nuevas' }, ids = CALC.tareasDe(r, que, ini), h;
        var varias = CALC.porIniciativa(r).length > 1;
        if (!ids.length) h = '<p class="av-vacio">Ninguna.</p>';
        else if (!ini && varias) {
          var l = r.inis.map(function (i) { return { id: i.id, nombre: i.nombre, n: CALC.tareasDe(r, que, i.id).length }; }).filter(function (x) { return x.n; })
            .sort(function (a, b) { return b.n - a.n || a.nombre.localeCompare(b.nombre); });
          h = l.map(function (x) {
            return '<button type="button" class="av-fi" data-av-in="' + texto(x.id) + '"><span><b>' + texto(x.nombre) + '</b><span class="av-ba"><i style="width:' + Math.round(x.n / l[0].n * 100) + '%"></i></span></span><b>' + x.n + '</b></button>';
          }).join('');
        } else {
          var lim = abiertos.cifra ? ids.length : POR_GRUPO;
          h = ids.slice(0, lim).map(function (id) {
            var t = r.tareas[id];
            return '<a class="av-fi" href="?s=tablero&amp;t=' + encodeURIComponent(id) + '" data-sx="TABLERO" data-encima><span><b>' + texto(t.titulo || id) + '</b><small>' + texto(CALC.estadoTxt(t.estado)) + '</small></span>' +
              '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></a>';
          }).join('') + (ids.length > lim ? '<button type="button" class="av-fi av-fi-mas" data-av-mas="cifra">Ver las ' + ids.length + '</button>' : '');
        }
        return '<div class="av-cis" role="group" aria-label="Qué tareas">' + Object.keys(N).map(function (k) {
          return '<button type="button" class="av-ci" data-av-que="' + k + '" aria-pressed="' + (k === que) + '"><b>' + CALC.tareasDe(r, k, ini).length + '</b><span>' + N[k] + '</span></button>';
        }).join('') + '</div><section><h2 class="av-lt">' + N[que] + (que === 'pendientes' ? '' : ' en 7 días') + (ini ? ' de ' + texto(nombreIni(ini)) : '') + '</h2><div class="av-ls">' + h + '</div></section>';
      }
      function nombreIni(id) { var i = r.inis.filter(function (x) { return x.id === id; })[0]; return i ? i.nombre : id; }
      function flecha(n, de) {
        if (n < 0) return '<span class="av-baja">▼ ' + (-n) + '</span>' + de;
        if (n > 0) return '<span class="av-sube">▲ ' + n + '</span>' + de;
        return 'Igual' + de;
      }

      function bloqueResumen() {
        var s = CALC.resumen(r, ini);
        var de = ' en ' + s.dias + (s.dias === 1 ? ' día' : ' días') + ' (tenías ' + s.antes + ')';
        return '<div><div class="av-et">La pila' + (ini ? ' de ' + texto(nombreIni(ini)) : '') + '</div>' +
          '<div class="av-ay">' + flecha(s.cambio, texto(de)) + '</div>' +
          '<div style="margin-top:14px"><div class="av-parte"><span>Se pueden hacer ya</span><b>' + s.yaSe + '</b></div>' +
          '<div class="av-parte"><span>Esperan a otra o están bloqueadas</span><b>' + s.esperan + '</b></div></div>' +
          '<p class="av-ritmo">' + texto(CALC.fraseRitmo(s)) + '</p></div>';
      }

      function bloqueGrafica() {
        return '<div><div class="av-gcab"><div class="av-ley"><span><i style="background:var(--color-principal)"></i>Pendientes</span>' +
          '<span><i style="background:var(--color-principal);opacity:.5"></i>Cerradas</span><span><i style="background:var(--color-suave);opacity:.45"></i>Nuevas</span></div>' +
          '<div class="av-chips" role="group" aria-label="Periodo">' + PERIODOS.map(function (p, i) {
            return '<button type="button" class="av-chip" data-av-per="' + i + '" aria-pressed="' + (i === per) + '">' + p.n + '</button>';
          }).join('') + '</div></div>' +
          '<svg class="av-g" id="av-g" role="img" aria-label="Pendientes de cada día, con las nuevas y las cerradas"></svg>' +
          '<div class="av-ay">Toca un día para ver qué pasó.</div></div>';
      }

      var g = {};
      function dibujar() {
        var svg = el.querySelector('#av-g');
        if (!svg || !r) return;
        var W = svg.clientWidth || 600, H = svg.clientHeight || 260, u = r.dias.length - 1;
        var n = Math.min(PERIODOS[per].d, u), a = u - n + 1;
        var L = 34, R = 8, T = 10, Hp = Math.round(H * 0.58), B0 = Hp + 26, Hb = H - B0 - 18;
        var v = [], max = 1, mb = 1, j;
        for (j = a; j <= u; j++) {
          v.push(suma(r.dias[j].fin, ini));
          mb = Math.max(mb, cuantas(r, j, 'nuevas', ini), cuantas(r, j, 'cerradas', ini) + cuantas(r, j, 'descartadas', ini));
        }
        max = Math.max.apply(null, v.concat([1])) * 1.1;
        var paso = (W - L - R) / n;
        var x = function (i) { return L + paso * (i - a) + paso / 2; };
        var y = function (t) { return T + (Hp - T) * (1 - t / max); };
        var s = '', medio = Math.round(max / 1.1 / 2);
        [medio, Math.round(max / 1.1)].forEach(function (t) {
          if (t > 0) s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y(t) + '" y2="' + y(t) + '" stroke="var(--color-linea)"/><text x="' + (L - 6) + '" y="' + (y(t) + 4) + '" text-anchor="end">' + t + '</text>';
        });
        s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Hp + '" y2="' + Hp + '" stroke="var(--color-linea)"/>';
        var pts = v.map(function (t, k) { return x(a + k) + ',' + y(t); }).join(' ');
        var m = B0 + Hb / 2, k2 = (Hb / 2) / mb, bw = Math.max(2, Math.min(14, paso * 0.4));
        if (sel >= a) s += '<rect x="' + (x(sel) - paso / 2) + '" y="' + T + '" width="' + paso + '" height="' + (H - T - 14) + '" fill="var(--color-destacado)" opacity=".3"/>';
        s += '<polygon points="' + x(a) + ',' + Hp + ' ' + pts + ' ' + x(u) + ',' + Hp + '" fill="var(--color-principal)" opacity=".12"/>';
        s += '<polyline points="' + pts + '" fill="none" stroke="var(--color-principal)" stroke-width="2.5" stroke-linejoin="round"/>';
        s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + m + '" y2="' + m + '" stroke="var(--color-linea)"/>';
        s += '<text x="' + (L - 6) + '" y="' + (B0 + 8) + '" text-anchor="end">+</text><text x="' + (L - 6) + '" y="' + (B0 + Hb) + '" text-anchor="end">−</text>';
        for (j = a; j <= u; j++) {
          var nu = cuantas(r, j, 'nuevas', ini), ce = cuantas(r, j, 'cerradas', ini) + cuantas(r, j, 'descartadas', ini);
          if (nu) s += '<rect x="' + (x(j) - bw / 2) + '" y="' + (m - nu * k2) + '" width="' + bw + '" height="' + nu * k2 + '" fill="var(--color-suave)" opacity=".45"/>';
          if (ce) s += '<rect x="' + (x(j) - bw / 2) + '" y="' + m + '" width="' + bw + '" height="' + ce * k2 + '" fill="var(--color-principal)" opacity=".55"/>';
        }
        if (sel >= a) s += '<circle cx="' + x(sel) + '" cy="' + y(v[sel - a]) + '" r="4.5" fill="var(--color-principal)" stroke="var(--color-superficie)" stroke-width="2"/>';
        var cada = Math.ceil(n / (W < 500 ? 5 : 8));
        for (j = u; j >= a; j -= cada) s += '<text x="' + x(j) + '" y="' + (H - 2) + '" text-anchor="middle">' + CALC.fechaCorta(r.dias[j].d) + '</text>';
        svg.innerHTML = s;
        g = { a: a, paso: paso, L: L, u: u };
      }

      function grupo(k, ids, clase) {
        if (!ids.length) return '';
        var por = {}, orden = [];
        ids.forEach(function (id) { var i = (r.tareas[id] || {}).ini || ''; if (!por[i]) { por[i] = []; orden.push(i); } por[i].push(id); });
        orden.sort(function (p, q) { return por[q].length - por[p].length; });
        var lim = abiertos[k] ? Infinity : POR_GRUPO, n = 0, h = '';
        orden.forEach(function (i) {
          if (n >= lim) return;
          var l = por[i].slice(0, lim - n); n += l.length;
          if (!ini && r.inis.length > 1) h += '<div class="av-ini">' + texto(nombreIni(i)) + ' · ' + por[i].length + '</div>';
          h += l.map(function (id) {
            return '<a class="av-t ' + (clase || '') + '" href="?s=tablero&amp;t=' + encodeURIComponent(id) + '" data-sx="TABLERO" data-encima><span class="id">' + texto(id) + '</span>' +
              '<span class="ti">' + texto((r.tareas[id] || {}).titulo || '') + '</span></a>';
          }).join('');
        });
        if (ids.length > lim) h += '<button type="button" class="av-mas" data-av-mas="' + k + '">Ver las ' + ids.length + '</button>';
        return h;
      }

      function bloqueDia() {
        var D = CALC.dia(r, sel, ini), cerradas = D.cerradas.length + D.descartadas.length;
        var frase = D.cambio === null ? '' : D.cambio < 0 ? '<span class="av-baja">▼ ' + (-D.cambio) + '</span> la pila bajó ese día.' :
          D.cambio > 0 ? '<span class="av-sube">▲ ' + D.cambio + '</span> la pila subió ese día.' : 'La pila se quedó igual.';
        return '<section class="av-b"><h2>' + (D.hoy ? 'Hoy, ' + texto(CALC.fechaLarga(D.d)) : texto(CALC.fechaLarga(D.d).replace(/^./, function (c) { return c.toUpperCase(); }))) + '</h2><div class="av-ay">' + frase + '</div>' +
          '<div class="av-cuenta"><div><span class="av-et">Al empezar</span><b>' + (D.inicio === null ? '—' : D.inicio) + '</b></div>' +
          '<div><span class="av-et">Nuevas</span><b>' + (D.nuevas.length ? '+' + D.nuevas.length : '0') + '</b></div><div><span class="av-et">Cerradas</span><b>' + (cerradas ? '−' + cerradas : '0') + '</b></div>' +
          '<div><span class="av-et">' + (D.hoy ? 'Ahora' : 'Al acabar') + '</span><b>' + D.fin + '</b></div></div>' +
          (D.otras ? '<div class="av-ay">' + (D.otras > 0 ? '+' : '−') + Math.abs(D.otras) + ' por aplazadas que vuelven, que se aplazan o reabiertas.</div>' : '') +
          (D.cerradas.length ? '<div class="av-gr"><h3>Cerradas<span>' + D.cerradas.length + '</span></h3>' + grupo('ce', D.cerradas) + '</div>' : '') +
          (D.descartadas.length ? '<div class="av-gr"><h3>Descartadas<span>' + D.descartadas.length + '</span></h3>' + grupo('de', D.descartadas, 'desc') + '</div>' : '') +
          (D.nuevas.length ? '<div class="av-gr"><h3>Nuevas<span>' + D.nuevas.length + '</span></h3>' + grupo('nu', D.nuevas) + '</div>' : '') +
          (!cerradas && !D.nuevas.length ? '<p class="av-vacio">Ese día no entró ni se cerró ninguna.</p>' : '') + '</section>';
      }

      function pintar() {
        if (!ctx.abierta()) return;
        if (fallo) { $av.innerHTML = '<section class="av-b"><p class="u-error">' + texto(fallo) + '</p><button type="button" class="u-btn" data-av-otra>Volver a intentarlo</button></section>'; return; }
        if (!r) { $av.innerHTML = '<div class="kz-centro" role="status"><div class="u-carga"></div></div>'; return; }
        var conAlgo = CALC.porIniciativa(r);
        if (ini && !conAlgo.some(function (i) { return i.id === ini; })) ini = '';
        if (sel < 1 || sel >= r.dias.length) sel = r.dias.length - 1;
        if (!Object.keys(r.tareas).length) {
          $av.innerHTML = '<section class="av-b"><p class="av-vacio" style="margin:0">Aún no hay tareas: cuando entre la primera, aquí verás si la pila baja o sube cada día.</p></section>';
          return;
        }
        // Repintar no pierde el foco ni lo que se había desplazado la fila de iniciativas.
        var f = document.activeElement, clave = f && $av.contains(f) && ['data-av-in', 'data-av-que', 'data-av-per'].filter(function (k) { return f.hasAttribute(k); })[0];
        var foco = clave ? '[' + clave + '="' + f.getAttribute(clave).replace(/["\\]/g, '') + '"]' : '', fila = $av.querySelector('.av-in'), corrido = fila ? fila.scrollLeft : 0;
        $av.innerHTML = (conAlgo.length > 1 ? chips() : '') + bloqueCifras() +
          '<section class="av-b av-pila">' + bloqueResumen() + bloqueGrafica() + '</section>' +
          '<div id="av-dia">' + bloqueDia() + '</div>' +
          '<p class="av-nota">Pendientes: En cola, En curso, Esperando, Bloqueada, Necesita tu respuesta, Maqueta para ver y Para revisar. Cerrada: pasa a Aprobada, Entregada o Descartada. Las aplazadas no cuentan.</p>';
        fila = $av.querySelector('.av-in');
        if (fila) {
          fila.scrollLeft = corrido;
          var el1 = fila.querySelector('[aria-pressed="true"]');
          if (el1 && (el1.offsetLeft - fila.offsetLeft < fila.scrollLeft || el1.offsetLeft - fila.offsetLeft + el1.offsetWidth > fila.scrollLeft + fila.clientWidth)) fila.scrollLeft = el1.offsetLeft - fila.offsetLeft - 16;
        }
        if (foco && (f = $av.querySelector(foco))) f.focus({ preventScroll: true });
        dibujar();
      }
      function repintarDia() {
        var d = el.querySelector('#av-dia');
        if (d) d.innerHTML = bloqueDia();
        dibujar();
      }

      function leer() {
        var yo = ++pidiendo;
        fallo = '';
        if (!r) pintar();
        return ctx.llamar('avance', [{ dias: DIAS }]).then(function (d) {
          if (yo !== pidiendo) return;
          var hoyAntes = r ? r.dias[r.dias.length - 1].d : '', seguir = r && sel === r.dias.length - 1;
          datos = d || {}; r = CALC.calcular(datos, { ahora: Date.now(), zona: zona });
          if (seguir || r.dias[r.dias.length - 1].d !== hoyAntes) sel = r.dias.length - 1;
          pintar();
        }, function (e) {
          if (yo !== pidiendo) return;
          if (!r) { fallo = CALC.falloEnPalabras(e); pintar(); }
        });
      }

      el.addEventListener('click', function (e) {
        var svg = e.target.closest && e.target.closest('#av-g');
        if (svg && r) {
          var b = svg.getBoundingClientRect(), i = g.a + Math.floor((e.clientX - b.left - g.L) / g.paso);
          if (i >= g.a && i <= g.u && i !== sel) { sel = i; abiertos = {}; repintarDia(); }
          return;
        }
        var x = e.target.closest && e.target.closest('[data-av-in], [data-av-que], [data-av-per], [data-av-mas], [data-av-otra]');
        if (!x) return;
        if (x.hasAttribute('data-av-otra')) { leer(); return; }
        if (x.getAttribute('data-av-mas') === 'cifra') { abiertos.cifra = 1; pintar(); return; }
        if (x.hasAttribute('data-av-mas')) { abiertos[x.getAttribute('data-av-mas')] = 1; repintarDia(); return; }
        if (x.hasAttribute('data-av-per')) {
          per = +x.getAttribute('data-av-per'); guardarLocal('avance_per', String(per));
          if (sel < r.dias.length - Math.min(PERIODOS[per].d, r.dias.length - 1)) sel = r.dias.length - 1;
          pintar(); return;
        }
        if (x.hasAttribute('data-av-que')) { que = x.getAttribute('data-av-que'); delete abiertos.cifra; pintar(); return; }
        ini = x.getAttribute('data-av-in'); abiertos = {};
        guardarLocal('avance_ini', ini); pintar();
      });
      var ro = typeof ResizeObserver === 'function' ? new ResizeObserver(function () { dibujar(); }) : null;
      if (ro) ro.observe(el);
      var directo = null, espera = null;
      if (ctx.enDirecto) directo = ctx.enDirecto(['tareas', 'bitacora'], function () {
        clearTimeout(espera); espera = setTimeout(leer, 1500);
      });
      function alVolver() { if (document.visibilityState === 'visible' && ctx.abierta()) leer(); }
      document.addEventListener('visibilitychange', alVolver);
      self._fuera = function () {
        document.removeEventListener('visibilitychange', alVolver);
        if (ro) ro.disconnect();
        if (directo) directo.cerrar();
        clearTimeout(espera);
      };
      leer();
    },
    cerrar: function () { if (this._fuera) this._fuera(); this._fuera = null; }
  });

})();
