/*
 * Comercial · plataforma interna de Utilo sobre Supabase (T0448) · clientes/utilo/modulos/comercial de utilo-apps
 *
 * Lo comercial, que antes iba en GESTION UTILO (PROSPECTOS, INTERACCIONES, PROPUESTAS, CLIENTES y SERVICIOS; ese Sheet queda de
 * solo lectura). Decidido por Javi con la maqueta (22/12/2026):
 * - Un negocio, una ficha (NEGOCIOS, N0001): de la idea a cliente, sin un código aparte de prospecto y de cliente.
 * - Tres vistas arriba, como Mapa y Lista en Entregas: Embudo (una columna por fase), Lista (lo vencido arriba) y Servicios.
 *   Filtros, en la hoja de siempre: Ver (En marcha y Clientes por defecto; Descartados) y Lo lleva.
 * - La ficha, en una ventana (?n=N0001 la abre): el próximo paso arriba con «Apuntar contacto», cada dato se cambia pulsándolo,
 *   sus contactos (CONTACTOS), sus propuestas (PROPUESTAS) y, si es cliente, lo de facturación, su carpeta y su iniciativa.
 * - Apuntar un contacto pone el próximo paso del negocio (lo hace la base) y propone la fase (Reunión cerrada → Reunión).
 *   Aceptar una propuesta propone pasar el negocio a Cliente con lo contratado.
 * - Solo quien trabaja en UTILO (admin, responsable, colaborador: Javi y Paola) lo ve y lo cambia; lo dice la base.
 * Los cálculos (CALC) se prueban en node (herramientas/probar-plataforma.js); Para mí usa paraHoy() (window.UC).
 * Estilos: estilos/kanban.css (.ucm-*).
 */
(function () {
  'use strict';

  function texto(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function leerLocal(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } }
  function guardarLocal(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* el navegador no deja guardar: solo no se recuerda */ } }
  /* ---------- T0423 · LA HOJA DE FILTROS: igual en tablero.js y entregas.js (probar-plataforma.js comprueba que no se separan) ----------
   * Cada filtro es un grupo de botones. Los de «varias» (iniciativa, entrega, persona…) dejan elegir más de uno: «Todas» quita lo
   * elegido (con sinTodas, T1208, sin ese botón: sin ninguno elegido, todas). Un filtro largo (entrega, épica) es una línea con lo elegido y «›»
   * (lineaHoja), que abre su lista dentro de la hoja (listaHoja; abiertos.sub dice cuál). Un grupo con más de HOJA_MAX opciones enseña las primeras (y las elegidas), «Ver las otras N» y un buscador; las
   * opciones «al buscar» (p. ej. las entregas ya cerradas) solo salen buscándolas. */
  var HOJA_MAX = 8;
  function sinTildes(s) { return String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  /** Lo elegido en un filtro, siempre en lista (antes de T0423 se guardaba un texto: '' era «Todas»). */
  function lista(v) { return (Array.isArray(v) ? v : v === '' || v == null ? [] : [v]).filter(function (x) { return x !== '' && x != null; }).map(String); }
  /** Lo elegido tras pulsar «v»: con varias, se añade o se quita («» quita todo); si no, solo ese. */
  function elegirEn(actual, v, varias) {
    if (!varias) return v;
    if (v === '') return [];
    var l = lista(actual), i = l.indexOf(String(v));
    if (i >= 0) l.splice(i, 1); else l.push(String(v));
    return l;
  }
  /** Un grupo de la hoja. o: { k, t, vs: [[valor, texto, alBuscar]], sel, varias, sinTodas, abierto, buscar }. */
  function grupoHoja(o) {
    var sel = o.varias ? lista(o.sel) : [String(o.sel)];
    var larga = o.vs.filter(function (x) { return !x[2]; }).length > HOJA_MAX, mas = 0, k = 0;
    var vs = !larga ? o.vs : o.vs.slice().sort(function (a, b) { return (sel.indexOf(String(b[0])) >= 0) - (sel.indexOf(String(a[0])) >= 0); }); // larga: las elegidas, primero
    var bs = vs.map(function (x) {
      var p = sel.indexOf(String(x[0])) >= 0, oculta = false;
      if (!p && x[2]) oculta = true;
      else if (!x[2] && k++ >= HOJA_MAX && larga && !o.abierto && !p) { oculta = true; mas++; }
      return '<button type="button" class="en-chip" data-g="' + texto(o.k) + '" data-v="' + texto(x[0]) + '" data-txt="' + texto(sinTildes(x[1])) + '"' +
        ' aria-pressed="' + p + '"' + (oculta ? ' data-oculta hidden' : '') + '>' + texto(x[1]) + '</button>';
    });
    if (o.varias && !o.sinTodas) bs.unshift('<button type="button" class="en-chip" data-g="' + texto(o.k) + '" data-v="" aria-pressed="' + !sel.length + '">Todas</button>');
    var buscador = larga || vs.some(function (x) { return x[2]; });
    return '<div class="en-grupo" data-grupo="' + texto(o.k) + '"><h3 class="en-hoja-h">' + texto(o.t) +
        (o.varias && sel.length ? ' <span class="en-hoja-cu">' + (sel.length === 1 ? '1 elegida' : sel.length + ' elegidas') + '</span>' : '') + '</h3>' +
      (buscador ? '<input type="search" class="en-hoja-busca" data-gbusca="' + texto(o.k) + '" placeholder="' + texto(o.buscar || 'Buscar') + '" aria-label="' + texto(o.buscar || 'Buscar') + '" autocomplete="off">' : '') +
      '<div class="en-chips' + (o.varias ? ' varias' : '') + '" role="group" aria-label="' + texto(o.t) + '">' + bs.join('') + '</div>' +
      (mas ? '<button type="button" class="en-hoja-mas" data-gmas="' + texto(o.k) + '">' + (mas === 1 ? 'Ver otra' : 'Ver las otras ' + mas) + '</button>' : '') +
      '<p class="en-hoja-nada" hidden>Ninguna con ese nombre.</p></div>';
  }
  /** T1208 · Un filtro largo, en una línea: su nombre, lo elegido («Todas», una por su nombre o «2 elegidas») y «›». o: { k, t, vs, sel }. */
  function lineaHoja(o) {
    var sel = lista(o.sel), una = o.vs.filter(function (x) { return String(x[0]) === sel[0]; })[0];
    return '<button type="button" class="en-linea" data-sub="' + texto(o.k) + '"><span>' + texto(o.t) + '</span><span class="en-linea-v' + (sel.length ? ' puesto' : '') + '">' +
      texto(!sel.length ? 'Todas' : sel.length > 1 ? sel.length + ' elegidas' : una ? una[1] : sel[0]) + '</span><span class="en-linea-f" aria-hidden="true">›</span></button>';
  }
  /** T1208 · La lista de un filtro largo: una casilla por opción, con su dato a la derecha. o: { k, t, vs: [[valor, texto, alBuscar, dato]], sel, buscar }. */
  function listaHoja(o) {
    var sel = lista(o.sel), buscador = o.vs.length > HOJA_MAX || o.vs.some(function (x) { return x[2]; });
    return '<div class="en-grupo en-sub" data-grupo="' + texto(o.k) + '">' +
      (buscador ? '<input type="search" class="en-hoja-busca" data-gbusca="' + texto(o.k) + '" placeholder="' + texto(o.buscar || 'Buscar') + '" aria-label="' + texto(o.buscar || 'Buscar') + '" autocomplete="off">' : '') +
      '<div role="group" aria-label="' + texto(o.t) + '">' + o.vs.map(function (x) {
        var p = sel.indexOf(String(x[0])) >= 0;
        return '<button type="button" class="en-op" data-g="' + texto(o.k) + '" data-v="' + texto(x[0]) + '" data-txt="' + texto(sinTildes(x[1])) + '" aria-pressed="' + p + '"' + (x[2] && !p ? ' data-oculta hidden' : '') + '>' +
          '<span class="en-op-t">' + texto(x[1]) + '</span><span class="en-op-n">' + texto(x[3] == null ? '' : x[3]) + '</span><span class="en-op-c" aria-hidden="true"></span></button>';
      }).join('') + '</div><p class="en-hoja-nada" hidden>Ninguna con ese nombre.</p></div>';
  }
  /** Buscar dentro de un grupo: salen las que coinciden (también las «al buscar») y las elegidas. */
  function buscarEnGrupo(input) {
    var q = sinTildes(input.value.trim()), g = input.closest('.en-grupo'), n = 0;
    [].forEach.call(g.querySelectorAll('[data-txt]'), function (b) {
      var ve = q ? b.getAttribute('aria-pressed') === 'true' || q.split(/\s+/).every(function (p) { return b.getAttribute('data-txt').indexOf(p) >= 0; }) : !b.hasAttribute('data-oculta');
      b.hidden = !ve; if (ve) n++;
    });
    var m = g.querySelector('.en-hoja-mas'); if (m) m.hidden = !!q;
    g.querySelector('.en-hoja-nada').hidden = !q || n > 0;
  }
  /** Vuelve a pintar la hoja sin perder lo buscado, por dónde iba ni el foco. */
  function repintarHoja(form, pintar, foco) {
    var bs = {}, y = form.scrollTop;
    [].forEach.call(form.querySelectorAll('[data-gbusca]'), function (i) { if (i.value) bs[i.getAttribute('data-gbusca')] = i.value; });
    pintar();
    form.scrollTop = y;
    Object.keys(bs).forEach(function (k) { var i = form.querySelector('[data-gbusca="' + k + '"]'); if (i) { i.value = bs[k]; buscarEnGrupo(i); } });
    var x = foco && form.querySelector(foco); if (x) try { x.focus({ preventScroll: true }); } catch (e) { x.focus(); }
  }
  /** Los botones de la hoja: elegir(k, v) cambia el filtro; «Ver las otras» abre el grupo; el buscador filtra sin volver a pintar. */
  function atenderHoja(form, velo, o) {
    form.addEventListener('click', function (ev) {
      if (!velo.classList.contains('en-hoja')) return;
      var m = ev.target.closest('[data-gmas]');
      if (m) { var g = m.getAttribute('data-gmas'); o.abiertos[g] = 1; repintarHoja(form, o.pintar, ''); return; }
      var sub = ev.target.closest('[data-sub]'), atras = ev.target.closest('[data-atras]');
      if (sub || atras) { // T1208: entrar en la lista de un filtro, o volver a los filtros
        var de = o.abiertos.sub; o.abiertos.sub = sub ? sub.getAttribute('data-sub') : '';
        o.pintar(); form.scrollTop = 0;
        var f = form.querySelector(sub ? '[data-atras]' : '[data-sub="' + de + '"]'); if (f) f.focus();
        return;
      }
      var b = ev.target.closest('.en-chip[data-g], .en-op[data-g]');
      if (b) {
        var k = b.getAttribute('data-g'), v = b.getAttribute('data-v');
        o.elegir(k, v);
        repintarHoja(form, o.pintar, '[data-g="' + k + '"][data-v="' + (window.CSS && CSS.escape ? CSS.escape(v) : v) + '"]');
      } else if (ev.target.closest('[data-quitar-filtros]')) { o.quitar(); repintarHoja(form, o.pintar, '.pri'); }
    });
    form.addEventListener('input', function (ev) { if (ev.target.hasAttribute('data-gbusca')) buscarEnGrupo(ev.target); });
    form.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' && ev.target.hasAttribute && ev.target.hasAttribute('data-gbusca')) ev.preventDefault(); });
  }
  /* ---------- FIN DE LA HOJA DE FILTROS ---------- */

  /* ======================= lo comercial: cálculos (se prueban en node) ======================= */

  var FASES = ['Idea', 'Por contactar', 'Contactado', 'Reunión', 'Propuesta', 'Cliente', 'Descartado'];
  var EN_MARCHA = ['Idea', 'Por contactar', 'Contactado', 'Reunión', 'Propuesta'];
  var VER = ['En marcha', 'Clientes', 'Descartados'];
  var VER_DEF = ['En marcha', 'Clientes'];
  var VISTAS = ['Embudo', 'Lista', 'Servicios'];
  var CLS_FASE = { 'Idea': 's-ni', 'Por contactar': 's-ni', 'Contactado': 's-ec', 'Reunión': 's-pr', 'Propuesta': 's-pr', 'Cliente': 's-co', 'Descartado': 's-x' };
  var CLS_PROP = { 'Borrador': 's-ni', 'Enviada': 's-ec', 'Negociando': 's-pr', 'Aceptada': 's-co', 'Rechazada': 's-x' };

  function dia(s) { var m = /^(\d{4}-\d{2}-\d{2})/.exec(String(s || '')); return m ? m[1] : ''; }
  function diasEntre(a, b) { a = dia(a); b = dia(b); if (!a || !b) return null; return Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 864e5); }
  function fechaEs(s) { var d = dia(s); return d ? d.slice(8, 10).replace(/^0/, '') + '/' + d.slice(5, 7) + '/' + d.slice(0, 4) : ''; }

  /** En qué grupo de «Ver» está un negocio. */
  function grupo(n) { return n.FASE === 'Cliente' ? 'Clientes' : n.FASE === 'Descartado' ? 'Descartados' : 'En marcha'; }
  function enMarcha(n) { return EN_MARCHA.indexOf(n && n.FASE) >= 0; }

  /** Su próximo paso con la fecha en palabras: { txt, cls: 'venc' | 'hoy' | '' , n } (null sin próximo paso). También avisa en
   *  un descartado: su próximo paso es la fecha para volver a intentarlo (PROCESO_CLIENTES). */
  function cuando(n, hoy) {
    if (!n || !String(n.PROXIMO_PASO || '').trim()) return null;
    var d = diasEntre(hoy, n.FECHA_PROXIMO), avisa = true;
    if (d == null) return { txt: 'Sin fecha', cls: '', n: null };
    if (d < 0) return { txt: d === -1 ? 'Venció ayer' : 'Venció hace ' + (-d) + ' días', cls: avisa ? 'venc' : '', n: d };
    if (d === 0) return { txt: 'Hoy', cls: avisa ? 'hoy' : '', n: 0 };
    if (d === 1) return { txt: 'Mañana', cls: '', n: 1 };
    return { txt: d < 7 ? 'En ' + d + ' días' : fechaEs(n.FECHA_PROXIMO), cls: '', n: d };
  }

  /** ¿Sale con estos filtros? F: { ver: [], quien: [], busca }. */
  function seVe(n, F) {
    var v = lista(F.ver), q = lista(F.quien);
    if (v.length && v.indexOf(grupo(n)) < 0) return false;
    if (q.length && q.indexOf(String(n.RESPONSABLE || '')) < 0) return false;
    var b = sinTildes(String(F.busca || '').trim());
    if (!b) return true;
    var en = sinTildes([n.ID, n.NOMBRE, n.SECTOR, n.BARRIO, n.CONTACTO, n.EMAIL, n.TELEFONO, n.PROXIMO_PASO, n.NOTAS].join(' '));
    return b.split(/\s+/).every(function (p) { return en.indexOf(p) >= 0; });
  }

  /** El orden de la Lista y de cada columna: lo vencido arriba, después por fecha del próximo paso (sin fecha, detrás) y
   *  por nombre. */
  function ordenar(filas, hoy) {
    return (filas || []).slice().sort(function (a, b) {
      var ca = cuando(a, hoy), cb = cuando(b, hoy);
      var va = ca && ca.cls ? 0 : 1, vb = cb && cb.cls ? 0 : 1;
      if (va !== vb) return va - vb;
      var fa = dia(a.FECHA_PROXIMO) && a.PROXIMO_PASO ? dia(a.FECHA_PROXIMO) : '9999', fb = dia(b.FECHA_PROXIMO) && b.PROXIMO_PASO ? dia(b.FECHA_PROXIMO) : '9999';
      return fa.localeCompare(fb) || String(a.NOMBRE).localeCompare(String(b.NOMBRE), 'es');
    });
  }

  /** Lo de arriba: cuántos en marcha, cuántos próximos pasos vencidos y cuántos clientes (sin los de Baja). */
  function resumen(filas, hoy) {
    var r = { enMarcha: 0, vencidos: 0, hoy: 0, clientes: 0 };
    (filas || []).forEach(function (n) {
      if (enMarcha(n)) r.enMarcha++;
      if (n.FASE === 'Cliente' && n.ESTADO_CLIENTE !== 'Baja') r.clientes++;
      var c = cuando(n, hoy);
      if (c && c.cls === 'venc') r.vencidos++;
      if (c && c.cls === 'hoy') r.hoy++;
    });
    return r;
  }

  /** Para mí: tus próximos pasos de hoy y los vencidos (lo que llevas; un descartado, si tiene fecha para volver a intentarlo). */
  function paraHoy(filas, persona, hoy) {
    return ordenar((filas || []).filter(function (n) {
      var c = cuando(n, hoy);
      return String(n.RESPONSABLE || '') === String(persona || '') && c && (c.cls === 'venc' || c.cls === 'hoy');
    }), hoy);
  }

  /** La fase que propone un contacto (o '' si no cambia): «Reunión cerrada» lleva a Reunión; cualquier respuesta de un negocio
   *  en Idea o Por contactar, a Contactado. Nunca hacia atrás, ni descarta solo (No interesado se decide a mano). */
  function faseDeContacto(resultado, fase) {
    var i = EN_MARCHA.indexOf(fase);
    if (i < 0) return '';
    if (resultado === 'Reunión cerrada') return i < 3 ? 'Reunión' : '';
    return i < 2 ? 'Contactado' : '';
  }

  /** Los nombres de una lista separada por comas, sin vacíos ni repetidos. */
  function nombres(s) {
    var vs = [];
    String(s || '').split(',').forEach(function (x) { x = x.trim(); if (x && vs.indexOf(x) < 0) vs.push(x); });
    return vs;
  }

  /** Lo que pasa al negocio al aceptar una propuesta: Cliente, con lo contratado, el importe y las horas de la propuesta. */
  function alAceptar(n, p) {
    var c = { FASE: 'Cliente' };
    if (p.SERVICIOS) c.CONTRATADO = p.SERVICIOS;
    if (p.IMPORTE !== '' && p.IMPORTE != null) c.IMPORTE = p.IMPORTE;
    if (p.HORAS !== '' && p.HORAS != null) c.HORAS = p.HORAS;
    if (!n.ESTADO_CLIENTE) c.ESTADO_CLIENTE = 'Activo';
    return c;
  }

  /** Un importe en euros, sin decimales si no los tiene (1.800 €). */
  function euros(v) {
    if (v === '' || v == null || isNaN(Number(v))) return '';
    var x = Number(v);
    return x.toLocaleString('es-ES', { minimumFractionDigits: x % 1 ? 2 : 0, maximumFractionDigits: 2 }) + ' €';
  }

  var CALC = { FASES: FASES, VER: VER, VER_DEF: VER_DEF, grupo: grupo, cuando: cuando, seVe: seVe, ordenar: ordenar, resumen: resumen,
    paraHoy: paraHoy, faseDeContacto: faseDeContacto, nombres: nombres, alAceptar: alAceptar, euros: euros, lista: lista, grupoHoja: grupoHoja };
  if (typeof window === 'undefined' || !window.UN) { if (typeof module !== 'undefined') module.exports = CALC; return; }
  window.UC = CALC; // Para mí lo usa (paraHoy, cuando) sin repetirlo

  /* ======================= pantalla ======================= */

  var RAIZ = (function () { var s = document.currentScript && document.currentScript.src; return s ? s.replace(/utilo\/secciones\/[^/]*$/, '') : '../../'; })();
  var VERSION = (function () { var s = document.currentScript && document.currentScript.src; var m = s && /[?&]v=([^&]+)/.exec(s); return m ? m[1] : '1'; })();
  var ICO_FILTROS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4"/></svg>';
  var ICO_CERRAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  var ICO_VOLVER = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>';
  /** T1207 · La ✕ del móvil: ahí la ficha es una hoja y su barra lleva el ID y la ✕ (estilos/nucleo-2.css); en el ordenador, «‹ Volver a …». */
  var ICO_X = '<svg class="fx-x" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>';
  var ICO = {
    tel: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
    mail: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16v12H4zM4 7l8 6 8-6"/></svg>',
    web: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg>',
    sitio: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/></svg>',
    carp: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h7l2 2h9v11H3z"/></svg>',
    ini: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l8 4v10l-8 4-8-4V7z"/></svg>',
    doc: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5"/></svg>'
  };
  var TN = 'NEGOCIOS', TC = 'CONTACTOS', TP = 'PROPUESTAS', TS = 'SERVICIOS', TI = 'INICIATIVAS';
  var NOMBRE = { NOMBRE: 'Nombre', SECTOR: 'Sector', BARRIO: 'Barrio', DIRECCION: 'Dirección', CONTACTO: 'Con quién hablamos', TELEFONO: 'Teléfono',
    EMAIL: 'Correo', WEB: 'Web o redes', DOLOR: 'Le duele', AUDITORIA: 'Auditoría express', DEMO: 'Demo', SERVICIOS: 'Le ofrecemos',
    POTENCIAL: 'Potencial', RESPONSABLE: 'Lo lleva', PROXIMO_PASO: 'Próximo paso', FECHA_PROXIMO: 'Fecha del próximo paso', ORIGEN: 'Llegó por',
    FECHA_ALTA: 'Alta', NOTAS: 'Notas', ESTADO_CLIENTE: 'Como cliente', FECHA_CLIENTE: 'Cliente desde', RAZON_SOCIAL: 'Razón social',
    NIF: 'NIF', DIRECCION_FISCAL: 'Dirección fiscal', CONTRATADO: 'Contratado', IMPORTE: 'Importe', HORAS: 'Horas de bolsa', CARPETA: 'Carpeta de Drive',
    INICIATIVA: 'Su iniciativa' };
  var LISTAS = {
    SECTOR: ['Hostelería', 'Peluquería y barbería', 'Estética', 'Salud y fisioterapia', 'Clínica', 'Taller', 'Comercio de barrio', 'Moda', 'Alimentación', 'Gimnasio y deporte', 'Otros'],
    DEMO: ['Demo A · Citas', 'Demo B · Hostelería y comercio'], POTENCIAL: ['Alto', 'Medio', 'Bajo'],
    ORIGEN: ['Paseo por el barrio', 'Google Maps', 'Instagram', 'Recomendación', 'Contacto propio', 'Otro'], ESTADO_CLIENTE: ['Piloto', 'Activo', 'En pausa', 'Baja']
  };
  var LARGOS = { NOTAS: 4, AUDITORIA: 3, DOLOR: 2, SERVICIOS: 2, CONTRATADO: 2, DIRECCION_FISCAL: 2, PROXIMO_PASO: 2 };
  var TIPOS = ['Visita', 'Llamada', 'WhatsApp', 'Email', 'Instagram', 'Reunión'];
  var RESULTADOS = ['Interesado', 'Se lo piensa', 'Reunión cerrada', 'Sin respuesta', 'No interesado'];
  var ESTADOS_P = ['Borrador', 'Enviada', 'Negociando', 'Aceptada', 'Rechazada'];
  var PAQUETES = ['Paquete 1', 'Paquete 2', 'Bolsa de horas', 'Gratuito'];

  function hoyIso() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function sinPrefijo(m) { return String(m || '').replace(/^\w+:\s*/, ''); }
  /** T1231 · Por qué no ha pasado de fase, para decirlo junto a lo que sí se ha guardado. */
  function sinPasar(e) { return sinPrefijo((e && e.message) || e).replace(/\.?$/, '. Cámbiaselo en su ficha.'); }
  function opciones(vs, sel) { return vs.map(function (v) { var x = Array.isArray(v) ? v : [v, v]; return '<option value="' + texto(x[0]) + '"' + (String(x[0]) === String(sel) ? ' selected' : '') + '>' + texto(x[1]) + '</option>'; }).join(''); }
  function enlace(u) { u = String(u || '').trim(); return /^https?:\/\//i.test(u) ? u : u ? 'https://' + u : ''; }

  function estilos(el) {
    var l = document.getElementById('kb-css');
    if (l && l.getAttribute('data-lista')) return;
    if (!l) {
      l = document.createElement('link');
      l.id = 'kb-css'; l.rel = 'stylesheet'; l.href = RAIZ + 'estilos/kanban.css?v=' + encodeURIComponent(VERSION);
      l.addEventListener('load', function () { l.setAttribute('data-lista', '1'); });
      document.head.appendChild(l);
    }
    el.style.visibility = 'hidden';
    var ver = function () { el.style.visibility = ''; };
    l.addEventListener('load', ver); l.addEventListener('error', ver);
    setTimeout(ver, 3000);
  }

  window.UN.registrar('COMERCIAL', {
    abrir: function (el, ctx) {
      estilos(el);
      var CLAVE = 'cm_' + String(ctx.correo || ctx.persona || '').toLowerCase().replace(/\W+/g, '');
      var F = leerLocal(CLAVE + '_f', {});
      F.ver = Array.isArray(F.ver) ? F.ver.filter(function (v) { return VER.indexOf(v) >= 0; }) : VER_DEF.slice();
      F.quien = lista(F.quien);
      F.vista = VISTAS.indexOf(F.vista) >= 0 ? F.vista : 'Embudo';
      F.busca = '';
      if (ctx.recordar) ctx.recordar(F, ['busca']); // T1085
      var q0 = new URLSearchParams(location.search);
      if (VISTAS.indexOf(q0.get('v') ? q0.get('v').charAt(0).toUpperCase() + q0.get('v').slice(1) : '') >= 0) F.vista = q0.get('v').charAt(0).toUpperCase() + q0.get('v').slice(1);
      var pedido = String(q0.get('n') || '').toUpperCase();
      var GENTE = leerLocal(CLAVE + '_gente', {});
      var leido = false, fichaId = '', cambiando = '';

      el.classList.add('kb', 'tb');
      el.innerHTML = '<div class="filtros tb-fil ucm-fil">' +
          '<label class="busca" data-cab-buscar><span class="u-oculto">Buscar negocio</span><input type="search" id="ucm-busca" placeholder="Buscar negocio, barrio o contacto" autocomplete="off"></label>' +
          '<div class="mp-vistas ucm-vistas" role="group" aria-label="Vista">' + VISTAS.map(function (v) {
            return '<button type="button" class="sec" data-vista="' + v + '" aria-pressed="' + (v === F.vista) + '">' + v + '</button>'; }).join('') + '</div>' +
          '<button id="ucm-fil" class="sec en-filtros" data-cab-filtrar type="button" aria-haspopup="dialog">' + ICO_FILTROS + '<span>Filtros</span><span id="ucm-fil-n" class="k-fil-n" hidden></span></button>' +
        '</div><section class="pm cm"><p id="ucm-res" class="ucm-res" aria-live="polite"></p><div id="ucm-cont"></div></section>' +
        '<div class="fv-velo" id="ucm-fv"><div class="fv-caja kb-ficha ucm-ficha" role="dialog" aria-modal="true" aria-labelledby="ucm-f-tit" id="ucm-ficha"></div></div>' +
        '<div id="alta-velo"><form id="alta-form" novalidate></form></div>' +
        '<button id="alta-btn" class="en-mas" data-barra-mas type="button"><span class="en-mas-mas" aria-hidden="true">+</span><span class="en-mas-t">Nuevo negocio</span></button>';
      var $ = function (id) { return el.querySelector('#' + id); };
      var cont = $('ucm-cont'), fv = $('ucm-fv'), fcaja = $('ucm-ficha'), altaVelo = $('alta-velo'), altaForm = $('alta-form');

      function nombre(id) { return id ? GENTE[id] || (id === ctx.personaId ? ctx.persona || '' : '') : ''; }
      function inicial(id) { var s = nombre(id).replace(/\([^)]*\)/g, ' ').replace(/[^A-Za-zÁÉÍÓÚÑáéíóúñü\s]/g, '').trim(); return s ? s.split(/\s+/).slice(0, 2).map(function (x) { return x.charAt(0); }).join('').toUpperCase() : ''; }
      /** Como gestion.comercial() de la base: admin, responsable o colaborador en todo o en UTILO (la que manda es la base). */
      function esComercial() {
        return !!ctx.admin || (ctx.roles || []).some(function (r) {
          return ['admin', 'responsable', 'colaborador'].indexOf(r.rol) >= 0 && (r.ambito === 'todo' || (r.ambito === 'iniciativa' && r.ambito_id === 'UTILO'));
        });
      }
      function negocios() { return ctx.tablas.filas(TN); }
      function contactosDe(id) {
        return ctx.tablas.filas(TC).filter(function (c) { return c.NEGOCIO === id; })
          .sort(function (a, b) { return String(b.FECHA || '').localeCompare(String(a.FECHA || '')) || String(b.ID).localeCompare(String(a.ID)); });
      }
      function propuestasDe(id) {
        return ctx.tablas.filas(TP).filter(function (p) { return p.NEGOCIO === id; })
          .sort(function (a, b) { return String(b.ID).localeCompare(String(a.ID)); });
      }
      function servicios(todos) {
        return ctx.tablas.filas(TS).filter(function (s) { return todos || s.ACTIVO; })
          .sort(function (a, b) { return PAQUETES.indexOf(a.PAQUETE) - PAQUETES.indexOf(b.PAQUETE) || String(a.ID).localeCompare(String(b.ID)); });
      }
      function genteLista() {
        var g = Object.keys(GENTE).map(function (k) { return [k, GENTE[k]]; }).sort(function (a, b) { return a[1].localeCompare(b[1], 'es'); });
        if (ctx.personaId && !GENTE[ctx.personaId]) g.unshift([ctx.personaId, ctx.persona || 'Yo']);
        return g;
      }

      /* ---------- el Embudo ---------- */
      function pasoHtml(n, hoy) {
        if (n.FASE === 'Cliente') return '<span class="ucm-sig"><span class="u-chip">' + texto(n.ESTADO_CLIENTE || 'Cliente') + '</span>' +
          (n.PROXIMO_PASO ? ' ' + texto(n.PROXIMO_PASO) : '') + '</span>';
        var c = cuando(n, hoy);
        if (!c) return '<span class="ucm-sig ucm-nada">' + (n.FASE === 'Descartado' ? texto(n.MOTIVO_DESCARTE || 'Descartado') : 'Sin próximo paso') + '</span>';
        return '<span class="ucm-sig">' + texto(n.PROXIMO_PASO) + '<small class="ucm-cuando ' + c.cls + '">' + texto(c.txt) + '</small></span>';
      }
      function tarjeta(n, hoy) {
        return '<li><button type="button" class="ucm-t ' + (CLS_FASE[n.FASE] || 's-x') + (n._pendiente ? ' ucm-guardando' : '') + '" data-ficha="' + texto(n.ID) + '">' +
          '<span class="ucm-t-cab"><b>' + texto(n.NOMBRE) + '</b>' + (n.RESPONSABLE && inicial(n.RESPONSABLE) ? '<span class="ucm-ini" title="Lo lleva ' + texto(nombre(n.RESPONSABLE)) + '">' + texto(inicial(n.RESPONSABLE)) + '</span>' : '') + '</span>' +
          ((n.SECTOR || n.BARRIO) ? '<span class="ucm-sub">' + texto([n.SECTOR, n.BARRIO].filter(Boolean).join(', ')) + '</span>' : '') +
          pasoHtml(n, hoy) + '</button></li>';
      }
      function pintarEmbudo(ns, hoy) {
        var fases = FASES.filter(function (f) { return F.ver.length === 0 || F.ver.indexOf(grupo({ FASE: f })) >= 0; });
        return '<div class="ucm-emb" style="--cols:' + fases.length + '">' + fases.map(function (f) {
          var de = ordenar(ns.filter(function (n) { return n.FASE === f; }), hoy);
          return '<section class="ucm-col' + (de.length ? '' : ' ucm-vacia') + '"><h3 class="ucm-col-h"><span>' + texto(f) + '</span><span class="ucm-col-n">' + de.length + '</span></h3>' +
            (de.length ? '<ul class="ucm-l">' + de.map(function (n) { return tarjeta(n, hoy); }).join('') + '</ul>' : '<p class="ucm-nada">Ninguno</p>') + '</section>';
        }).join('') + '</div>';
      }

      /* ---------- la Lista ---------- */
      function pintarLista(ns, hoy) {
        if (!ns.length) return '';
        return '<div class="ucm-tabla-w"><table class="ucm-tabla"><thead><tr><th>Negocio</th><th>Fase</th><th>Próximo paso</th><th class="ucm-pc">Potencial</th><th class="ucm-pc">Lo lleva</th></tr></thead><tbody>' +
          ordenar(ns, hoy).map(function (n) {
            var c = cuando(n, hoy);
            return '<tr data-ficha="' + texto(n.ID) + '" tabindex="0"><td><b>' + texto(n.NOMBRE) + '</b><small>' + texto([n.SECTOR, n.BARRIO].filter(Boolean).join(', ')) + '</small></td>' +
              '<td><span class="ucm-fase ' + (CLS_FASE[n.FASE] || 's-x') + '">' + texto(n.FASE) + '</span>' + (n.FASE === 'Cliente' && n.ESTADO_CLIENTE ? '<small>' + texto(n.ESTADO_CLIENTE) + '</small>' : '') + '</td>' +
              '<td>' + (c ? texto(n.PROXIMO_PASO) + '<small class="ucm-cuando ' + c.cls + '">' + texto(c.txt) + '</small>' : '<small>' + (n.FASE === 'Descartado' ? texto(n.MOTIVO_DESCARTE || '') : 'Sin próximo paso') + '</small>') + '</td>' +
              '<td class="ucm-pc">' + texto(n.POTENCIAL || '') + '</td><td class="ucm-pc">' + texto(nombre(n.RESPONSABLE)) + '</td></tr>';
          }).join('') + '</tbody></table></div>';
      }

      /* ---------- Servicios ---------- */
      function pintarServicios() {
        var ss = servicios(true), b = sinTildes(F.busca);
        if (b) ss = ss.filter(function (s) { return b.split(/\s+/).every(function (p) { return sinTildes([s.NOMBRE, s.PAQUETE, s.DESCRIPCION].join(' ')).indexOf(p) >= 0; }); });
        if (!ss.length) return '<p class="pm-vacio">' + (leido ? (b ? 'Ningún servicio con ese nombre.' : 'Todavía no hay servicios: añade el primero con «Nuevo servicio».') : 'Cargando los servicios…') + '</p>';
        return '<div class="ucm-tabla-w"><table class="ucm-tabla ucm-serv"><thead><tr><th>Servicio</th><th>Paquete</th><th class="ucm-num">Precio</th></tr></thead><tbody>' + ss.map(function (s) {
          return '<tr data-servicio="' + texto(s.ID) + '" tabindex="0"' + (s.ACTIVO ? '' : ' class="ucm-inactivo"') + '><td><b>' + texto(s.NOMBRE) + '</b>' + (s.DESCRIPCION ? '<small>' + texto(s.DESCRIPCION) + '</small>' : '') +
            (s.ACTIVO ? '' : '<small>No se ofrece</small>') + '</td><td>' + texto(s.PAQUETE) + '</td><td class="ucm-num">' + (euros(s.PRECIO) || '<small>Sin precio</small>') + '</td></tr>';
        }).join('') + '</tbody></table></div>';
      }

      /* ---------- pintar ---------- */
      function mismos(a, b) { return a.slice().sort().join('|') === b.slice().sort().join('|'); }
      function filtrosPuestos() { return (mismos(F.ver, VER_DEF) ? 0 : 1) + (F.quien.length ? 1 : 0); }
      function pintar() {
        [].forEach.call(el.querySelectorAll('[data-vista]'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-vista') === F.vista)); });
        var k = filtrosPuestos(), fn = $('ucm-fil-n'), serv = F.vista === 'Servicios';
        fn.textContent = k ? String(k) : ''; fn.hidden = !k;
        $('ucm-fil').hidden = serv;
        $('alta-btn').querySelector('.en-mas-t').textContent = serv ? 'Nuevo servicio' : 'Nuevo negocio';
        $('alta-btn').setAttribute('aria-label', serv ? 'Nuevo servicio' : 'Nuevo negocio');
        var hoy = hoyIso(), todos = negocios(), r = resumen(todos, hoy);
        $('ucm-res').innerHTML = serv ? '' : !todos.length ? '' :
          '<b>' + r.enMarcha + '</b> en marcha' + (r.vencidos ? ' · <span class="pm-mal">' + (r.vencidos === 1 ? '1 próximo paso vencido' : r.vencidos + ' próximos pasos vencidos') + '</span>' : '') +
          (r.hoy ? ' · ' + (r.hoy === 1 ? '1 para hoy' : r.hoy + ' para hoy') : '') + ' · ' + (r.clientes === 1 ? '1 cliente' : r.clientes + ' clientes');
        if (serv) { cont.innerHTML = pintarServicios(); return; }
        if (!todos.length && leido && !esComercial()) {
          cont.innerHTML = '<div class="pm-libre"><p><b>Lo comercial es de quien trabaja en Utilo.</b> Si lo necesitas, pide a Javi que te dé un rol en la iniciativa UTILO.</p></div>';
          $('alta-btn').hidden = true;
          return;
        }
        if (!todos.length) {
          cont.innerHTML = !leido ? '<p class="pm-vacio">Cargando lo comercial…</p>' :
            '<div class="pm-libre"><p><b>Todavía no hay ningún negocio.</b> Apunta el primero con «Nuevo negocio»: de la idea a cliente, todo en su ficha.</p></div>';
          return;
        }
        var ns = todos.filter(function (n) { return seVe(n, F); });
        if (!ns.length) { cont.innerHTML = '<p class="pm-vacio">Ningún negocio con estos filtros.</p><button type="button" class="u-btn u-btn-texto" data-quitar>Quitar filtros</button>'; return; }
        cont.innerHTML = F.vista === 'Lista' ? pintarLista(ns, hoy) : pintarEmbudo(ns, hoy);
      }

      /* ---------- la ficha de un negocio ---------- */
      function abrirFicha(id, sinUrl) {
        if (!ctx.tablas.fila(TN, id)) return;
        fichaId = id; cambiando = '';
        pintarFicha();
        fv.classList.add('abierto');
        document.documentElement.classList.add('fv-abierta');
        if (!sinUrl) urlFicha(id);
        var b = fcaja.querySelector('.volver'); if (b) b.focus();
      }
      function cerrarFicha() {
        if (!fichaId) return;
        fichaId = ''; cambiando = '';
        fv.classList.remove('abierto');
        if (!altaVelo.classList.contains('abierto')) document.documentElement.classList.remove('fv-abierta');
        urlFicha('');
      }
      function urlFicha(id) {
        try {
          var u = new URL(location.href);
          if (id) u.searchParams.set('n', id); else u.searchParams.delete('n');
          history.replaceState(history.state, '', u.pathname + u.search);
        } catch (x) { /* el navegador no deja cambiar la dirección: se sigue igual */ }
      }
      function control(n, k) {
        var lab = ' aria-label="' + texto(NOMBRE[k] || k) + '"', v = n[k] == null ? '' : n[k];
        if (/^FECHA_/.test(k)) return '<input type="date" id="fed" value="' + texto(dia(v)) + '"' + lab + '>';
        if (LISTAS[k]) return '<select id="fed"' + lab + '><option value="">Sin decir</option>' + opciones(LISTAS[k], v) + '</select>';
        if (k === 'RESPONSABLE') return '<select id="fed"' + lab + '><option value="">Nadie</option>' + opciones(genteLista(), v) + '</select>';
        if (k === 'INICIATIVA') return '<select id="fed"' + lab + '><option value="">Ninguna</option>' + opciones(ctx.tablas.filas(TI).map(function (i) { return [i.ID, i.NOMBRE || i.ID]; }), v) + '</select>';
        if (k === 'IMPORTE' || k === 'HORAS') return '<input type="number" inputmode="decimal" min="0" step="' + (k === 'IMPORTE' ? '0.01' : '1') + '" id="fed" value="' + texto(v) + '"' + lab + '>';
        if (LARGOS[k]) return '<textarea id="fed" rows="' + LARGOS[k] + '"' + lab + '>' + texto(v) + '</textarea>' +
          '<div class="pie"><button type="button" class="sec" data-fed-no>Cancelar</button><button type="button" class="accion" data-fed-ok>Guardar</button></div>';
        var tipo = k === 'EMAIL' ? 'email' : k === 'TELEFONO' ? 'tel' : 'text';
        return '<input type="' + tipo + '" id="fed" autocomplete="off" value="' + texto(v) + '"' + lab + '>';
      }
      function abrirCampo(k) {
        cambiando = k; pintarFicha();
        var x = fcaja.querySelector('#fed');
        if (!x) return;
        x.focus();
        if (x.type === 'text') x.select();
      }
      function cerrarCampo() {
        var k = cambiando; cambiando = ''; pintarFicha();
        var x = fcaja.querySelector('[data-ed="' + k + '"]'); if (x) x.focus();
      }
      function guardar(id, cambios, txt) {
        return ctx.tablas.actualizar(TN, id, cambios).then(function () { if (ctx.abierta() && txt) ctx.aviso(txt); }, function () { /* ya avisa la capa de tablas */ });
      }
      function guardarCampo(k, v) {
        var n = ctx.tablas.fila(TN, fichaId);
        if (!n || !k) return;
        v = typeof v === 'string' ? v.trim() : v;
        if (k === 'NOMBRE' && !v) { ctx.aviso('El negocio necesita su nombre.'); return; }
        if ((k === 'IMPORTE' || k === 'HORAS') && v !== '') v = Number(v);
        var c = {}; c[k] = v;
        if (k === 'PROXIMO_PASO' && !v) c.FECHA_PROXIMO = '';
        cerrarCampo();
        guardar(n.ID, c);
      }
      function cambiarFase(id, fase) {
        var n = ctx.tablas.fila(TN, id);
        if (!n || n.FASE === fase) return;
        if (fase === 'Descartado') { pedirDescarte(n); return; }
        var c = { FASE: fase };
        if (fase === 'Cliente') { if (!n.ESTADO_CLIENTE) c.ESTADO_CLIENTE = 'Activo'; if (!n.FECHA_CLIENTE) c.FECHA_CLIENTE = hoyIso(); }
        guardar(id, c, n.NOMBRE + ' pasa a ' + fase + '.');
      }

      function dato(n, k, pc, valor) {
        if (pc && cambiando === k) return '<div class="ucm-d fed-abierto"><span class="ucm-d-l">' + texto(NOMBRE[k]) + '</span><div class="ucm-d-v">' + control(n, k) + '</div></div>';
        var v = valor != null ? valor : texto(n[k] == null ? '' : n[k]);
        if (!v && !pc) return '';
        return '<div class="ucm-d"' + (pc ? ' data-ed="' + k + '" tabindex="0" title="' + texto(NOMBRE[k] + ': pulsa para cambiar') + '"' : '') + '>' + (k === 'NOTAS' ? '' : '<span class="ucm-d-l">' + texto(NOMBRE[k]) + '</span>') +
          '<span class="ucm-d-v">' + (v || '<span class="ucm-falta">Sin decir</span>') + '</span></div>';
      }
      function pintarFicha() {
        var n = ctx.tablas.fila(TN, fichaId);
        if (!n) { cerrarFicha(); return; }
        var id = n.ID, pc = !n._pendiente, hoy = hoyIso(), cli = n.FASE === 'Cliente';
        var fases = FASES.map(function (f) { return [f, f]; });
        var c = cuando(n, hoy), cs = contactosDe(id), ps = propuestasDe(id);
        var ini = n.INICIATIVA && ctx.tablas.fila(TI, n.INICIATIVA);

        var sig = (cambiando === 'PROXIMO_PASO' || cambiando === 'FECHA_PROXIMO') ?
          '<div class="ucm-paso fed-abierto"><div class="ucm-d-l">' + texto(NOMBRE[cambiando]) + '</div>' + control(n, cambiando) + '</div>' :
          '<div class="ucm-paso ' + (c ? c.cls : '') + '"><div class="ucm-paso-t">' +
            '<span class="ucm-d-l" data-ed="FECHA_PROXIMO" tabindex="0" title="Cuándo: pulsa para cambiar">Próximo paso · ' + texto(c ? c.txt : 'sin fecha') + '</span>' +
            '<b data-ed="PROXIMO_PASO" tabindex="0" title="Pulsa para cambiar">' + texto(n.PROXIMO_PASO || (n.FASE === 'Descartado' ? 'Ninguno' : 'Sin próximo paso: apunta qué toca')) + '</b></div>' +
            '<button type="button" class="u-btn ucm-apuntar" data-contacto="' + texto(id) + '">Apuntar contacto</button></div>';

        var contacto = [dato(n, 'CONTACTO', pc),
          dato(n, 'TELEFONO', pc, n.TELEFONO ? ICO.tel + '<a href="tel:' + texto(String(n.TELEFONO).replace(/\s+/g, '')) + '">' + texto(n.TELEFONO) + '</a>' : ''),
          dato(n, 'EMAIL', pc, n.EMAIL ? ICO.mail + '<a href="mailto:' + texto(n.EMAIL) + '">' + texto(n.EMAIL) + '</a>' : ''),
          dato(n, 'WEB', pc, n.WEB ? ICO.web + '<a href="' + texto(enlace(n.WEB)) + '" target="_blank" rel="noopener">' + texto(String(n.WEB).replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '')) + '</a>' : ''),
          dato(n, 'BARRIO', pc), dato(n, 'DIRECCION', pc, n.DIRECCION ? ICO.sitio + texto(n.DIRECCION) : '')].join('');
        var interes = ['SECTOR', 'DOLOR', 'SERVICIOS', 'DEMO', 'AUDITORIA', 'POTENCIAL', 'ORIGEN'].map(function (k) { return dato(n, k, pc); }).join('') +
          dato(n, 'FECHA_ALTA', pc, fechaEs(n.FECHA_ALTA));
        var comoCliente = !cli ? '' : '<div class="bloque"><h3>Como cliente</h3><div class="ucm-ds">' +
          dato(n, 'ESTADO_CLIENTE', pc) + dato(n, 'CONTRATADO', pc) + dato(n, 'IMPORTE', pc, euros(n.IMPORTE)) + dato(n, 'HORAS', pc, n.HORAS !== '' && n.HORAS != null ? texto(n.HORAS) + ' h' : '') +
          dato(n, 'FECHA_CLIENTE', pc, fechaEs(n.FECHA_CLIENTE)) + dato(n, 'RAZON_SOCIAL', pc) + dato(n, 'NIF', pc) + dato(n, 'DIRECCION_FISCAL', pc) +
          dato(n, 'CARPETA', pc, n.CARPETA ? ICO.carp + '<a href="' + texto(enlace(n.CARPETA)) + '" target="_blank" rel="noopener">Abrir la carpeta</a>' : '') +
          dato(n, 'INICIATIVA', pc, ini ? ICO.ini + '<a href="?s=entregas&amp;v=lista" data-sx="ENTREGAS">' + texto(ini.NOMBRE || ini.ID) + '</a>' : '') + '</div></div>';

        var histo = cs.length ? '<ol class="ucm-hist">' + cs.map(function (x) {
          var d = diasEntre(x.FECHA, hoy);
          return '<li><div class="ucm-h-cuando">' + texto(d === 0 ? 'Hoy' : d === 1 ? 'Ayer' : d != null && d < 7 && d > 0 ? 'Hace ' + d + ' días' : fechaEs(x.FECHA)) + '<small>' + texto(x.TIPO) + '</small></div>' +
            '<div class="ucm-h-t">' + texto(x.RESUMEN) + '<span class="ucm-h-pie">' + (x.RESULTADO ? '<span class="u-chip">' + texto(x.RESULTADO) + '</span>' : '') +
            (x.QUIEN ? '<small>' + texto(nombre(x.QUIEN)) + '</small>' : '') + (x.PROXIMO_PASO ? '<small>Después: ' + texto(x.PROXIMO_PASO) + (x.FECHA_PROXIMO ? ' (' + texto(fechaEs(x.FECHA_PROXIMO)) + ')' : '') + '</small>' : '') + '</span></div>' +
            '<button type="button" class="fquitar" data-borrar-c="' + texto(x.ID) + '" aria-label="Borrar este contacto" title="Borrar este contacto">×</button></li>';
        }).join('') + '</ol>' : '<p class="u-nota">Ninguno apuntado todavía.</p>';

        var props = (ps.length ? '<ul class="ucm-props">' + ps.map(function (p) {
          return '<li><button type="button" class="ucm-prop ' + (CLS_PROP[p.ESTADO] || 's-x') + '" data-propuesta="' + texto(p.ID) + '"><span class="ucm-prop-cab"><b>' + texto(p.ID) + '</b>' +
            '<span class="ucm-fase ' + (CLS_PROP[p.ESTADO] || 's-x') + '">' + texto(p.ESTADO) + '</span></span>' +
            '<span>' + texto([nombres(p.SERVICIOS).join(', '), euros(p.IMPORTE), p.HORAS ? p.HORAS + ' h' : ''].filter(Boolean).join(' · ') || 'Sin servicios todavía') + '</span>' +
            (p.FECHA_ENVIO ? '<small>Enviada el ' + texto(fechaEs(p.FECHA_ENVIO)) + (p.FECHA_RESPUESTA ? '; respondió el ' + texto(fechaEs(p.FECHA_RESPUESTA)) : '') + '</small>' : '') +
            (p.NOTAS ? '<small>' + texto(p.NOTAS) + '</small>' : '') + '</button>' +
            (p.DOCUMENTO ? '<a class="ucm-doc" href="' + texto(enlace(p.DOCUMENTO)) + '" target="_blank" rel="noopener">' + ICO.doc + 'Abrir el documento</a>' : '') + '</li>';
        }).join('') + '</ul>' : '<p class="u-nota">Ninguna todavía.</p>') + '<button type="button" class="fmas" data-nueva-propuesta>+ Nueva propuesta</button>';

        fcaja.innerHTML =
          '<div class="barra"><span class="n" aria-hidden="true">' + texto(id) + '</span><button type="button" class="volver" data-cerrar>' + ICO_VOLVER + ICO_X + '<span>Volver a Comercial</span></button></div>' +
          '<div class="cab"><div class="id"><span class="n">' + texto(id) + '</span></div>' +
            (pc && cambiando === 'NOMBRE' ? '<h1 id="ucm-f-tit" class="fed-abierto">' + control(n, 'NOMBRE') + '</h1>' : '<h1 id="ucm-f-tit" data-ed="NOMBRE" tabindex="0" title="Nombre: pulsa para cambiar">' + texto(n.NOMBRE) + '</h1>') + '</div>' +
          '<div class="est ' + (CLS_FASE[n.FASE] || 's-x') + '"><label for="ucm-f-fase">Fase</label><select id="ucm-f-fase">' + opciones(fases, n.FASE) + '</select>' +
            '<span class="msg">' + (n._pendiente ? 'Guardando…' : '') + '</span>' +
            '<span class="ucm-lleva">' + (cambiando === 'RESPONSABLE' ? control(n, 'RESPONSABLE') : '<span data-ed="RESPONSABLE" tabindex="0" title="Quién lo lleva: pulsa para cambiar">Lo lleva <b>' + texto(nombre(n.RESPONSABLE) || 'nadie') + '</b></span>') + '</span></div>' +
          (n.FASE === 'Descartado' ? '<p class="ucm-descartado"><b>Descartado:</b> ' + texto(n.MOTIVO_DESCARTE || '') + '</p>' : '') +
          '<div class="bloque ucm-bsig">' + sig + '</div>' +
          comoCliente +
          '<div class="bloque"><h3>Contacto</h3><div class="ucm-ds">' + contacto + '</div></div>' +
          '<div class="bloque"><h3>Por qué le interesa</h3><div class="ucm-ds">' + interes + '</div></div>' +
          '<div class="bloque"><h3>Contactos' + (cs.length ? ' · ' + cs.length : '') + '</h3>' + histo + '</div>' +
          '<div class="bloque"><h3>Propuestas' + (ps.length ? ' · ' + ps.length : '') + '</h3>' + props + '</div>' +
          '<div class="bloque"><h3>Notas</h3><div class="ucm-ds">' + dato(n, 'NOTAS', pc, n.NOTAS ? String(n.NOTAS).split('\n').map(texto).join('<br>') : '') + '</div></div>';
      }

      /* ---------- ventanitas: alta, contacto, propuesta, servicio, descarte ---------- */
      function abrirVelo() {
        altaVelo.classList.add('abierto');
        document.documentElement.classList.add('fv-abierta');
        var p = altaForm.querySelector('input:not([type=checkbox]),textarea,select'); if (p) p.focus();
      }
      function cerrarVelo() { altaVelo.classList.remove('abierto', 'en-hoja'); if (!fichaId) document.documentElement.classList.remove('fv-abierta'); altaForm.onsubmit = null; }
      altaVelo.addEventListener('click', function (ev) {
        if (ev.target === altaVelo || ev.target.closest('[data-cancelar-alta]')) { cerrarVelo(); return; }
        var ch = ev.target.closest('.en-chip[data-campo]');
        if (ch && !altaVelo.classList.contains('en-hoja')) {
          var g = ch.getAttribute('data-campo'), on = ch.getAttribute('aria-pressed') !== 'true';
          [].forEach.call(altaForm.querySelectorAll('.en-chip[data-campo="' + g + '"]'), function (b) { b.setAttribute('aria-pressed', 'false'); });
          if (on || g === 'TIPO') ch.setAttribute('aria-pressed', 'true');
          if (altaForm.onchips) altaForm.onchips();
        }
      });
      altaVelo.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') { ev.stopPropagation(); cerrarVelo(); } });
      function chips(campo, vs, sel) {
        return '<div class="en-chips ucm-chips" role="group">' + vs.map(function (v) {
          return '<button type="button" class="en-chip" data-campo="' + campo + '" data-v="' + texto(v) + '" aria-pressed="' + (v === sel) + '">' + texto(v) + '</button>'; }).join('') + '</div>';
      }
      function elegido(campo) { var b = altaForm.querySelector('.en-chip[data-campo="' + campo + '"][aria-pressed=true]'); return b ? b.getAttribute('data-v') : ''; }
      function val(i) { var x = altaForm.querySelector('#' + i); return x ? (x.type === 'checkbox' ? x.checked : x.value.trim()) : ''; }
      function marcados(nombreGrupo) { return [].map.call(altaForm.querySelectorAll('input[name="' + nombreGrupo + '"]:checked'), function (x) { return x.value; }); }
      function casillasServicios(sel) {
        var ss = servicios(false), ya = nombres(sel);
        ya.forEach(function (x) { if (!ss.some(function (s) { return s.NOMBRE === x; })) ss.push({ NOMBRE: x }); });
        return '<div class="ucm-casillas">' + ss.map(function (s, i) {
          return '<label class="op"><input type="checkbox" name="ucm-serv" value="' + texto(s.NOMBRE) + '"' + (ya.indexOf(s.NOMBRE) >= 0 ? ' checked' : '') + '> <span>' + texto(s.NOMBRE) + '</span></label>'; }).join('') + '</div>';
      }
      function botones(txt) { return '<div id="alta-error" role="alert"></div><div class="botones"><button type="button" class="sec" data-cancelar-alta>Cancelar</button><button type="submit" class="pri">' + texto(txt) + '</button></div>'; }
      function error(t) { altaForm.querySelector('#alta-error').textContent = t; }
      function ocupado(b, t) { b.disabled = true; b.textContent = t; }

      function abrirAlta() {
        altaForm.innerHTML = '<h2>Nuevo negocio</h2><div class="edit">' +
          '<div class="campo"><label class="lab" for="ucm-a-nom">Nombre</label><input type="text" id="ucm-a-nom" autocomplete="off" required></div>' +
          '<div class="fila"><div class="campo"><label class="lab" for="ucm-a-sec">Sector</label><select id="ucm-a-sec"><option value="">Sin decir</option>' + opciones(LISTAS.SECTOR, '') + '</select></div>' +
          '<div class="campo"><label class="lab" for="ucm-a-bar">Barrio</label><input type="text" id="ucm-a-bar" autocomplete="off"></div></div>' +
          '<div class="fila"><div class="campo"><label class="lab" for="ucm-a-fase">Fase</label><select id="ucm-a-fase">' + opciones(EN_MARCHA.concat(['Cliente']), 'Idea') + '</select></div>' +
          '<div class="campo"><label class="lab" for="ucm-a-ori">Llegó por</label><select id="ucm-a-ori"><option value="">Sin decir</option>' + opciones(LISTAS.ORIGEN, '') + '</select></div></div>' +
          '<div class="campo"><label class="lab" for="ucm-a-res">Lo lleva</label><select id="ucm-a-res">' + opciones(genteLista(), ctx.personaId || '') + '</select></div>' +
          '<div class="campo"><label class="lab" for="ucm-a-sig">Próximo paso <span class="opc">(opcional)</span></label><input type="text" id="ucm-a-sig" autocomplete="off" placeholder="Pasar a verle, mirar su ficha de Google…"></div>' +
          '<div class="campo"><label class="lab" for="ucm-a-fp">Cuándo <span class="opc">(opcional)</span></label><input type="date" id="ucm-a-fp"></div>' +
          '</div>' + botones('Añadir el negocio');
        abrirVelo();
        altaForm.onsubmit = function (ev) {
          ev.preventDefault();
          var v = { NOMBRE: val('ucm-a-nom'), SECTOR: val('ucm-a-sec'), BARRIO: val('ucm-a-bar'), FASE: val('ucm-a-fase'), ORIGEN: val('ucm-a-ori'),
            RESPONSABLE: val('ucm-a-res'), PROXIMO_PASO: val('ucm-a-sig'), FECHA_PROXIMO: val('ucm-a-fp') };
          if (!v.NOMBRE) { error('Falta el nombre del negocio.'); return; }
          if (negocios().some(function (n) { return sinTildes(n.NOMBRE) === sinTildes(v.NOMBRE); })) { error('Ya hay un negocio que se llama así.'); return; }
          if (v.FECHA_PROXIMO && !v.PROXIMO_PASO) { error('Di qué es el próximo paso, o quita la fecha.'); return; }
          Object.keys(v).forEach(function (k) { if (v[k] === '') delete v[k]; });
          var b = altaForm.querySelector('button[type=submit]'); ocupado(b, 'Añadiendo…');
          ctx.tablas.crear(TN, v, { callado: true }).then(function (r) {
            cerrarVelo();
            if (ctx.abierta()) { ctx.aviso(v.NOMBRE + ' añadido.'); pintar(); if (r && r.id) abrirFicha(r.id); }
          }, function (e) { b.disabled = false; b.textContent = 'Añadir el negocio'; error(sinPrefijo(e.message)); });
        };
      }

      function abrirContacto(id) {
        var n = ctx.tablas.fila(TN, id);
        if (!n) return;
        altaForm.innerHTML = '<h2>Apuntar un contacto con ' + texto(n.NOMBRE) + '</h2><div class="edit">' +
          '<div class="campo"><span class="lab">Cómo</span>' + chips('TIPO', TIPOS, 'Visita') + '</div>' +
          '<div class="campo"><label class="lab" for="ucm-c-res">Qué ha pasado</label><textarea id="ucm-c-res" rows="3" required></textarea></div>' +
          '<div class="campo"><span class="lab">Resultado <span class="opc">(opcional)</span></span>' + chips('RESULTADO', RESULTADOS, '') + '</div>' +
          '<p class="ucm-aviso" id="ucm-c-fase" hidden></p>' +
          '<div class="fila"><div class="campo"><label class="lab" for="ucm-c-sig">Próximo paso</label><input type="text" id="ucm-c-sig" autocomplete="off"></div>' +
          '<div class="campo"><label class="lab" for="ucm-c-fp">Cuándo</label><input type="date" id="ucm-c-fp"></div></div>' +
          '<div class="ayuda">Pasa a ser el próximo paso del negocio.</div>' +
          '<div class="campo"><label class="lab" for="ucm-c-fe">Fecha del contacto</label><input type="date" id="ucm-c-fe" value="' + hoyIso() + '"></div>' +
          '</div>' + botones('Apuntar');
        var faseNueva = '';
        altaForm.onchips = function () {
          faseNueva = faseDeContacto(elegido('RESULTADO'), n.FASE);
          var a = altaForm.querySelector('#ucm-c-fase');
          a.hidden = !faseNueva;
          a.innerHTML = faseNueva ? '<label class="op"><input type="checkbox" id="ucm-c-pasa" checked> <span>Pasar a <b>' + texto(faseNueva) + '</b> en el embudo</span></label>' : '';
        };
        abrirVelo();
        altaForm.querySelector('#ucm-c-res').focus();
        altaForm.onsubmit = function (ev) {
          ev.preventDefault();
          var v = { NEGOCIO: id, TIPO: elegido('TIPO'), RESUMEN: val('ucm-c-res'), RESULTADO: elegido('RESULTADO'), PROXIMO_PASO: val('ucm-c-sig'), FECHA_PROXIMO: val('ucm-c-fp'), FECHA: val('ucm-c-fe') || hoyIso() };
          if (!v.RESUMEN) { error('Di qué ha pasado.'); return; }
          if (v.FECHA_PROXIMO && !v.PROXIMO_PASO) { error('Di qué es el próximo paso, o quita la fecha.'); return; }
          var pasa = faseNueva && val('ucm-c-pasa') ? faseNueva : '';
          Object.keys(v).forEach(function (k) { if (v[k] === '') delete v[k]; });
          var b = altaForm.querySelector('button[type=submit]'); ocupado(b, 'Apuntando…');
          ctx.tablas.crear(TC, v, { callado: true }).then(function () {
            cerrarVelo();
            var fin = pasa ? ctx.tablas.actualizar(TN, id, { FASE: pasa }) : Promise.resolve();
            return fin.then(function () { return ''; }, sinPasar).then(function (mal) { // T1231: si no pasa de fase, no se da por hecho
              return ctx.tablas.refrescar([TN], true).catch(function () { /* se pone al día en la siguiente */ }).then(function () {
                if (ctx.abierta()) ctx.aviso(mal ? 'Apuntado, pero ' + n.NOMBRE + ' no ha pasado a ' + pasa + ': ' + mal : 'Apuntado' + (pasa ? ': ' + n.NOMBRE + ' pasa a ' + pasa : '') + '.');
              });
            });
          }, function (e) { b.disabled = false; b.textContent = 'Apuntar'; error(sinPrefijo(e.message)); });
        };
      }

      function abrirPropuesta(negocio, pid) {
        var n = ctx.tablas.fila(TN, negocio), p = pid ? ctx.tablas.fila(TP, pid) : null;
        if (!n) return;
        var x = p || { ESTADO: 'Borrador', RESPONSABLE: ctx.personaId || '' };
        altaForm.innerHTML = '<h2>' + (p ? texto(p.ID) + ' · ' : 'Nueva propuesta para ') + texto(n.NOMBRE) + '</h2><div class="edit">' +
          '<div class="campo"><label class="lab" for="ucm-p-est">Estado</label><select id="ucm-p-est">' + opciones(ESTADOS_P, x.ESTADO) + '</select></div>' +
          '<p class="ucm-aviso" id="ucm-p-cli" hidden><label class="op"><input type="checkbox" id="ucm-p-pasa" checked> <span>Pasar ' + texto(n.NOMBRE) + ' a <b>Cliente</b>, con lo contratado, el importe y las horas</span></label></p>' +
          '<div class="campo"><span class="lab">Servicios</span>' + casillasServicios(x.SERVICIOS) + '</div>' +
          '<div class="fila"><div class="campo"><label class="lab" for="ucm-p-imp">Importe (€)</label><input type="number" inputmode="decimal" min="0" step="0.01" id="ucm-p-imp" value="' + texto(x.IMPORTE == null ? '' : x.IMPORTE) + '"></div>' +
          '<div class="campo"><label class="lab" for="ucm-p-h">Horas de bolsa</label><input type="number" inputmode="numeric" min="0" step="1" id="ucm-p-h" value="' + texto(x.HORAS == null ? '' : x.HORAS) + '"></div></div>' +
          '<div class="campo"><label class="lab" for="ucm-p-doc">Documento <span class="opc">(enlace de Drive)</span></label><input type="url" id="ucm-p-doc" autocomplete="off" value="' + texto(x.DOCUMENTO || '') + '"></div>' +
          '<div class="campo"><label class="lab" for="ucm-p-not">Notas</label><textarea id="ucm-p-not" rows="2">' + texto(x.NOTAS || '') + '</textarea></div>' +
          '</div>' + botones(p ? 'Guardar' : 'Crear la propuesta') + (p ? '<p class="ucm-borrar"><button type="button" class="u-btn u-btn-texto" data-borrar-p="' + texto(p.ID) + '">Borrar la propuesta</button></p>' : '');
        var est = altaForm.querySelector('#ucm-p-est'), cli = altaForm.querySelector('#ucm-p-cli');
        var mirar = function () { cli.hidden = !(est.value === 'Aceptada' && n.FASE !== 'Cliente' && (!p || p.ESTADO !== 'Aceptada')); };
        est.onchange = mirar; mirar();
        abrirVelo();
        altaForm.onsubmit = function (ev) {
          ev.preventDefault();
          var v = { ESTADO: val('ucm-p-est'), SERVICIOS: marcados('ucm-serv').join(', '), IMPORTE: val('ucm-p-imp'), HORAS: val('ucm-p-h'), DOCUMENTO: val('ucm-p-doc'), NOTAS: val('ucm-p-not') };
          if (v.IMPORTE !== '') v.IMPORTE = Number(v.IMPORTE);
          if (v.HORAS !== '') v.HORAS = Number(v.HORAS);
          var pasa = !cli.hidden && val('ucm-p-pasa');
          var b = altaForm.querySelector('button[type=submit]'); ocupado(b, 'Guardando…');
          var hecho;
          if (p) hecho = ctx.tablas.actualizar(TP, p.ID, v);
          else { v.NEGOCIO = negocio; Object.keys(v).forEach(function (k) { if (v[k] === '') delete v[k]; }); hecho = ctx.tablas.crear(TP, v, { callado: true }); }
          hecho.then(function () {
            cerrarVelo();
            var fin = pasa ? ctx.tablas.actualizar(TN, negocio, alAceptar(n, v)) : Promise.resolve();
            return fin.then(function () { return ''; }, sinPasar).then(function (mal) { // T1231
              return ctx.tablas.refrescar([TP], true).catch(function () { /* se pone al día en la siguiente */ }).then(function () {
                if (ctx.abierta()) ctx.aviso(mal ? 'La propuesta está guardada, pero ' + n.NOMBRE + ' no ha pasado a cliente: ' + mal : pasa ? n.NOMBRE + ' ya es cliente.' : p ? p.ID + ' guardada.' : 'Propuesta creada.');
              });
            });
          }, function (e) { b.disabled = false; b.textContent = p ? 'Guardar' : 'Crear la propuesta'; error(sinPrefijo(e.message)); });
        };
      }

      function abrirServicio(sid) {
        var s = sid ? ctx.tablas.fila(TS, sid) : null, x = s || { PAQUETE: 'Paquete 1', ACTIVO: true };
        altaForm.innerHTML = '<h2>' + (s ? texto(s.NOMBRE) : 'Nuevo servicio') + '</h2><div class="edit">' +
          '<div class="campo"><label class="lab" for="ucm-s-nom">Servicio</label><input type="text" id="ucm-s-nom" autocomplete="off" required value="' + texto(x.NOMBRE || '') + '"></div>' +
          '<div class="fila"><div class="campo"><label class="lab" for="ucm-s-paq">Paquete</label><select id="ucm-s-paq">' + opciones(PAQUETES, x.PAQUETE) + '</select></div>' +
          '<div class="campo"><label class="lab" for="ucm-s-pre">Precio (€)</label><input type="number" inputmode="decimal" min="0" step="0.01" id="ucm-s-pre" value="' + texto(x.PRECIO == null ? '' : x.PRECIO) + '">' +
            '<div class="ayuda">Vacío: aún sin precio.</div></div></div>' +
          '<div class="campo"><label class="lab" for="ucm-s-des">Qué incluye</label><textarea id="ucm-s-des" rows="3">' + texto(x.DESCRIPCION || '') + '</textarea></div>' +
          '<label class="op"><input type="checkbox" id="ucm-s-act"' + (x.ACTIVO ? ' checked' : '') + '> <span>Se ofrece hoy</span></label>' +
          '</div>' + botones(s ? 'Guardar' : 'Añadir el servicio');
        abrirVelo();
        altaForm.onsubmit = function (ev) {
          ev.preventDefault();
          var v = { NOMBRE: val('ucm-s-nom'), PAQUETE: val('ucm-s-paq'), PRECIO: val('ucm-s-pre'), DESCRIPCION: val('ucm-s-des'), ACTIVO: !!val('ucm-s-act') };
          if (!v.NOMBRE) { error('Falta el nombre del servicio.'); return; }
          if (v.PRECIO !== '') { v.PRECIO = Number(v.PRECIO); if (v.PRECIO < 0) { error('El precio no puede ser negativo.'); return; } }
          var b = altaForm.querySelector('button[type=submit]'); ocupado(b, 'Guardando…');
          var hecho = s ? ctx.tablas.actualizar(TS, s.ID, v) : ctx.tablas.crear(TS, v, { callado: true });
          hecho.then(function () { cerrarVelo(); if (ctx.abierta()) { ctx.aviso(v.NOMBRE + ' guardado.'); pintar(); } },
            function (e) { b.disabled = false; b.textContent = s ? 'Guardar' : 'Añadir el servicio'; error(sinPrefijo(e.message)); });
        };
      }

      function pedirDescarte(n) {
        altaForm.innerHTML = '<h2>Descartar ' + texto(n.NOMBRE) + '</h2><p class="u-nota">Sale del embudo; lo ves en Filtros › Descartados y se puede retomar cuando quieras.</p><div class="edit">' +
          '<div class="campo"><label class="lab" for="ucm-d-mo">Por qué</label><textarea id="ucm-d-mo" rows="3" required></textarea></div></div>' + botones('Descartar');
        abrirVelo();
        altaForm.onsubmit = function (ev) {
          ev.preventDefault();
          var mo = val('ucm-d-mo');
          if (!mo) { error('Di por qué se descarta.'); return; }
          cerrarVelo();
          guardar(n.ID, { FASE: 'Descartado', MOTIVO_DESCARTE: mo }, n.NOMBRE + ' descartado.');
        };
      }

      /* ---------- filtros: la hoja de siempre ---------- */
      var ABIERTOS = {};
      function pintarHoja() {
        var g = genteLista(), n = negocios().filter(function (x) { return seVe(x, F); }).length;
        altaForm.innerHTML = '<div class="en-hoja-cab"><h2>Filtros</h2><button type="button" class="en-hoja-x" data-cancelar-alta aria-label="Cerrar" title="Cerrar">' + ICO_CERRAR + '</button></div>' +
          grupoHoja({ k: 'ver', t: 'Ver', vs: VER.map(function (v) { return [v, v]; }), sel: F.ver, varias: true, sinTodas: true }) +
          (g.length > 1 ? grupoHoja({ k: 'quien', t: 'Lo lleva', vs: g, sel: F.quien, varias: true, sinTodas: true, abierto: ABIERTOS.quien, buscar: 'Buscar persona' }) : '') +
          '<div class="botones"><button type="button" class="sec" data-quitar-filtros' + (filtrosPuestos() ? '' : ' disabled') + '>Quitar filtros</button>' +
          '<button type="submit" class="pri">' + (n === 1 ? 'Ver 1 negocio' : 'Ver ' + n + ' negocios') + '</button></div>';
      }
      function abrirFiltros() {
        Object.keys(ABIERTOS).forEach(function (k) { delete ABIERTOS[k]; });
        pintarHoja();
        altaForm.onsubmit = function (ev) { ev.preventDefault(); cerrarVelo(); };
        altaVelo.classList.add('en-hoja');
        abrirVelo();
        var b = altaForm.querySelector('.en-chip[aria-pressed=true]') || altaForm.querySelector('.en-chip'); if (b) b.focus();
      }
      atenderHoja(altaForm, altaVelo, {
        abiertos: ABIERTOS, pintar: pintarHoja,
        elegir: function (k, v) {
          if (k === 'ver') F.ver = elegirEn(F.ver, v, true);
          else if (k === 'quien') F.quien = elegirEn(F.quien, v, true);
          guardarLocal(CLAVE + '_f', F); pintar();
        },
        quitar: function () { F.ver = VER_DEF.slice(); F.quien = []; guardarLocal(CLAVE + '_f', F); pintar(); }
      });
      $('ucm-busca').value = F.busca; // T1085
      var tBusca = 0;
      $('ucm-busca').addEventListener('input', function () { var v = this.value; clearTimeout(tBusca); tBusca = setTimeout(function () { F.busca = v.trim(); pintar(); }, 120); });
      $('ucm-fil').onclick = abrirFiltros;
      $('alta-btn').onclick = function () { if (F.vista === 'Servicios') abrirServicio(''); else abrirAlta(); };

      /* ---------- eventos ---------- */
      el.addEventListener('click', function (ev) {
        var vi = ev.target.closest('[data-vista]');
        if (vi && !fv.contains(vi)) { if (F.vista !== vi.getAttribute('data-vista')) { F.vista = vi.getAttribute('data-vista'); guardarLocal(CLAVE + '_f', F); pintar(); } return; }
        if (ev.target.closest('[data-quitar]')) { F.ver = VER_DEF.slice(); F.quien = []; F.busca = ''; $('ucm-busca').value = ''; guardarLocal(CLAVE + '_f', F); pintar(); return; }
        if (fv.contains(ev.target) || altaVelo.contains(ev.target)) return;
        var f = ev.target.closest('[data-ficha]'); if (f) { abrirFicha(f.getAttribute('data-ficha')); return; }
        var s = ev.target.closest('[data-servicio]'); if (s) abrirServicio(s.getAttribute('data-servicio'));
      });
      cont.addEventListener('keydown', function (ev) {
        if (ev.key !== 'Enter' && ev.key !== ' ') return;
        var tr = ev.target.closest('tr[data-ficha],tr[data-servicio]');
        if (!tr) return;
        ev.preventDefault();
        if (tr.hasAttribute('data-ficha')) abrirFicha(tr.getAttribute('data-ficha')); else abrirServicio(tr.getAttribute('data-servicio'));
      });
      altaForm.addEventListener('click', function (ev) {
        var bp = ev.target.closest('[data-borrar-p]');
        if (!bp) return;
        if (bp.getAttribute('data-seguro') !== '1') { bp.setAttribute('data-seguro', '1'); bp.textContent = 'Pulsa otra vez para borrarla'; return; }
        var pid = bp.getAttribute('data-borrar-p');
        cerrarVelo();
        ctx.tablas.borrar(TP, pid).then(function () { if (ctx.abierta()) ctx.aviso(pid + ' borrada.'); }, function () { /* ya avisa la capa de tablas */ });
      });

      var TACTIL = !!(window.matchMedia && matchMedia('(hover: none)').matches);
      fv.addEventListener('click', function (ev) {
        if (ev.target === fv || ev.target.closest('[data-cerrar]')) { cerrarFicha(); return; }
        if (ev.target.closest('[data-fed-ok]')) { var a0 = fcaja.querySelector('#fed'); if (a0) guardarCampo(cambiando, a0.value); return; }
        if (ev.target.closest('[data-fed-no]')) { cerrarCampo(); return; }
        var ap = ev.target.closest('[data-contacto]'); if (ap) { abrirContacto(ap.getAttribute('data-contacto')); return; }
        if (ev.target.closest('[data-nueva-propuesta]')) { abrirPropuesta(fichaId, ''); return; }
        var pr = ev.target.closest('[data-propuesta]'); if (pr) { abrirPropuesta(fichaId, pr.getAttribute('data-propuesta')); return; }
        var bc = ev.target.closest('[data-borrar-c]');
        if (bc) {
          if (bc.getAttribute('data-seguro') !== '1') { bc.setAttribute('data-seguro', '1'); bc.textContent = 'Borrar'; bc.classList.add('ucm-seguro'); return; }
          var cid = bc.getAttribute('data-borrar-c');
          ctx.tablas.borrar(TC, cid).then(function () { if (ctx.abierta()) ctx.aviso('Contacto borrado.'); }, function () { /* ya avisa la capa de tablas */ });
          return;
        }
        var d = ev.target.closest('[data-ed]');
        if (d && !ev.target.closest('a') && !cambiando) { abrirCampo(d.getAttribute('data-ed')); return; }
        if (ev.target.closest('a[data-sx]')) cerrarFicha();
      });
      fv.addEventListener('change', function (ev) {
        if (ev.target.id === 'ucm-f-fase') { cambiarFase(fichaId, ev.target.value); return; }
        if (ev.target.id === 'fed' && (ev.target.tagName === 'SELECT' || (TACTIL && ev.target.type === 'date')) && cambiando) guardarCampo(cambiando, ev.target.value);
      });
      fv.addEventListener('focusout', function (ev) {
        var x = ev.target;
        if (x.id === 'fed' && cambiando && x.isConnected && x.tagName === 'INPUT' && !(TACTIL && x.type === 'date')) guardarCampo(cambiando, x.value);
      });
      fv.addEventListener('keydown', function (ev) {
        if (cambiando && ev.target.id === 'fed') {
          if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); cerrarCampo(); return; }
          if (ev.key === 'Enter' && (ev.target.tagName === 'INPUT' || ev.metaKey || ev.ctrlKey)) { ev.preventDefault(); guardarCampo(cambiando, ev.target.value); }
          return;
        }
        var d = ev.target.getAttribute && ev.target.getAttribute('data-ed');
        if (d && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); abrirCampo(d); return; }
        if (ev.key === 'Escape') { ev.stopPropagation(); if (cambiando) cerrarCampo(); else cerrarFicha(); }
      });

      /* ---------- datos ---------- */
      function gente() {
        return ctx.llamar('personas_gestion', [{}]).then(function (r) {
          var g = {};
          (Array.isArray(r) ? r : []).forEach(function (p) { if (p && p.id) g[p.id] = p.nombre; });
          if (JSON.stringify(g) !== JSON.stringify(GENTE)) { GENTE = g; guardarLocal(CLAVE + '_gente', g); if (ctx.abierta()) { pintar(); if (fichaId && !cambiando) pintarFicha(); } }
        });
      }
      ctx.alCambiar(function (t) {
        if ([TN, TC, TP, TS, TI].indexOf(t) < 0) return;
        pintar();
        if (fichaId && !cambiando) pintarFicha();
      });
      pintar();
      ctx.tablas.leer([TN, TC, TP, TS, TI]).then(function () {
        leido = true;
        if (!ctx.abierta()) return;
        pintar();
        if (pedido) abrirFicha(pedido, true);
      }, function (e) {
        leido = true;
        cont.innerHTML = '<p class="u-error">No se ha podido leer lo comercial.</p><p class="u-nota">' + texto(sinPrefijo(e.message)) + ' Vuelve a abrir la sección.</p>';
      });
      gente().catch(function () { /* se queda con los nombres guardados */ });

      var directo = null, tDirecto = null;
      if (ctx.enDirecto && !ctx.enDirectoTodo) directo = ctx.enDirecto(['negocios', 'contactos', 'propuestas', 'servicios'], function () {
        if (tDirecto) return;
        tDirecto = setTimeout(function () { tDirecto = null; if (ctx.abierta()) ctx.tablas.refrescar([TN, TC, TP, TS], true).catch(function () { /* ya se pondrá al día en la siguiente */ }); }, 800);
      });
      this._cerrar = function () {
        el.classList.remove('kb', 'tb'); document.documentElement.classList.remove('fv-abierta');
        if (directo) { directo.cerrar(); directo = null; }
        if (tDirecto) { clearTimeout(tDirecto); tDirecto = null; }
      };
    },
    cerrar: function () { if (this._cerrar) this._cerrar(); }
  });
})();
