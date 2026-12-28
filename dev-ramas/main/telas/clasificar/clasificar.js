/*
 * web/telas/clasificar/clasificar.js · T0799 · El dibujo y el color de cada tela, propuestos por Claude desde su foto y
 * confirmados por Marta (maqueta con el visto bueno de Javi, 24/12/2026: https://claude.ai/artifact/VoVq9qe7ZnvH3QT9kc3wJL).
 *
 * La abre el botón «Confirmar dibujo y color» de ACCIONES (clientes/telas/plataforma/secciones/telas.json): en la ficha de
 * una tela con foto, junto a su dibujo, y desde la línea de encima de la lista de Mis telas («12 telas por confirmar»), que
 * sale porque se carga al abrir la sección («cargar»).
 *
 *   Por confirmar   las telas con foto, no descartadas, cuyo dibujo y color no ha confirmado Marta (TELAS.CLASIFICACION
 *                   distinta de «Confirmada»): primero las que Claude no ve claras (Dudosa), después sus propuestas y al
 *                   final las que aún no tienen propuesta.
 *   Cuadrícula      la foto de cada una con lo propuesto debajo. Tocar una abre su hoja: el dibujo, el color principal y el
 *                   segundo color (el fondo), cada uno con sus opciones de DIBUJOS y COLORES, y «Confirmar esta».
 *   De golpe        «Confirmar las N propuestas» confirma las que tienen propuesta completa y no son dudosas: Marta corrige
 *                   antes las que no estén bien. «Deshacer» las devuelve como estaban.
 * Lo que escribe: TELAS.ID_DIBUJO, ID_COLOR, ID_COLOR_2 y CLASIFICACION = «Confirmada».
 */
(function () {
  'use strict';

  var POR_PAGINA = 48, A_LA_VEZ = 8;

  /* ======================= lo que no pinta (las pruebas lo llaman en node) ======================= */

  function str(v) { return v == null ? '' : String(v); }
  function esc(s) { return str(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function porOrden(a, b) { return (+a.ORDEN || 0) - (+b.ORDEN || 0) || str(a.NOMBRE).localeCompare(str(b.NOMBRE)); }

  /** Los códigos de los estados de tela que son «Descartada». */
  function descartadas(estados) {
    var d = {};
    (estados || []).forEach(function (e) { if (str(e.NOMBRE).trim().toLowerCase() === 'descartada') d[str(e.ID)] = true; });
    return d;
  }
  var ORDEN_CLASE = { Dudosa: 0, Propuesta: 1 };
  /** Las telas por confirmar, en el orden en que se miran: dudosas, propuestas y sin propuesta; dentro, por código. */
  function porConfirmar(telas, estados) {
    var fuera = descartadas(estados);
    return (telas || []).filter(function (t) {
      return str(t.ENLACE_FOTO).trim() && !fuera[str(t.ID_ESTADO)] && str(t.CLASIFICACION) !== 'Confirmada';
    }).sort(function (a, b) {
      var x = ORDEN_CLASE[str(a.CLASIFICACION)], y = ORDEN_CLASE[str(b.CLASIFICACION)];
      x = x === undefined ? 2 : x; y = y === undefined ? 2 : y;
      return x - y || str(a.ID).localeCompare(str(b.ID));
    });
  }
  /** Las que «Confirmar las N propuestas» confirma: propuesta completa (dibujo y color) y no dudosa. */
  function confirmables(lista) {
    return (lista || []).filter(function (t) { return str(t.CLASIFICACION) === 'Propuesta' && str(t.ID_DIBUJO) && str(t.ID_COLOR); });
  }
  /** La línea de encima de la lista: { texto, sub } o null si no queda ninguna. */
  function textoAviso(lista) {
    var n = (lista || []).length;
    if (!n) return null;
    var dudosas = (lista || []).filter(function (t) { return str(t.CLASIFICACION) === 'Dudosa'; }).length;
    return { texto: n === 1 ? '1 tela por confirmar' : n + ' telas por confirmar',
      sub: 'Dibujo y color' + (dudosas ? ' · ' + (dudosas === 1 ? '1 dudosa' : dudosas + ' dudosas') : '') };
  }
  /** «Flores · Azul sobre blanco y crudo», o lo que falte. */
  function resumen(t, dibujos, colores) {
    var nom = function (lista, id) { var x = (lista || []).filter(function (e) { return str(e.ID) === str(id); })[0]; return x ? str(x.NOMBRE) : ''; };
    var d = nom(dibujos, t.ID_DIBUJO), c1 = nom(colores, t.ID_COLOR), c2 = nom(colores, t.ID_COLOR_2);
    if (!d && !c1) return 'Sin propuesta todavía';
    return [d || 'Dibujo sin decir', c1 ? c1 + (c2 ? ' sobre ' + c2.toLowerCase() : '') : 'color sin decir'].join(' · ');
  }
  /** Lo que se guarda al confirmar una tela (sin segundo color si es el mismo que el principal). */
  function valoresConfirmar(sel) {
    var c1 = str(sel.ID_COLOR), c2 = str(sel.ID_COLOR_2);
    return { ID_DIBUJO: str(sel.ID_DIBUJO), ID_COLOR: c1, ID_COLOR_2: c2 && c2 !== c1 ? c2 : '', CLASIFICACION: 'Confirmada' };
  }
  /** Lo que falta para poder confirmar, en palabras, o ''. */
  function falta(sel) {
    if (!str(sel.ID_DIBUJO) && !str(sel.ID_COLOR)) return 'Elige su dibujo y su color principal.';
    if (!str(sel.ID_DIBUJO)) return 'Elige su dibujo.';
    if (!str(sel.ID_COLOR)) return 'Elige su color principal.';
    return '';
  }
  /** Hace fn(x) con cada x, de A_LA_VEZ en A_LA_VEZ; devuelve los que han ido bien. */
  function poco_a_poco(xs, fn) {
    var bien = [], i = 0;
    function tanda() {
      var t = xs.slice(i, i + A_LA_VEZ); i += A_LA_VEZ;
      if (!t.length) return Promise.resolve(bien);
      return Promise.all(t.map(function (x) {
        return Promise.resolve().then(function () { return fn(x); }).then(function () { bien.push(x); }, function () { /* se queda por confirmar */ });
      })).then(tanda);
    }
    return tanda();
  }

  /* ======================= la pantalla ======================= */

  var CSS =
    '.tc-velo{position:fixed;inset:0;z-index:60;background:var(--color-fondo,#FAFAF7);color:var(--color-texto,#1C1B18);display:flex;flex-direction:column;overflow:hidden}' +
    '.tc-cab{display:flex;align-items:flex-start;gap:12px;padding:16px max(16px,env(safe-area-inset-left)) 12px;border-bottom:1px solid var(--color-linea,#E4E2DB)}' +
    '.tc-cab h2{margin:0;font-family:var(--fuente-display,inherit);font-weight:var(--peso-display,600);font-size:28px;line-height:1.1}' +
    '.tc-cab p{margin:4px 0 0;color:var(--color-texto-suave,#5F5A52);font-size:14px}' +
    '.tc-x{margin-left:auto;min-width:44px;min-height:44px;border:0;background:none;font-size:28px;line-height:1;cursor:pointer;color:inherit}' +
    '.tc-barra{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:12px max(16px,env(safe-area-inset-left))}' +
    '.tc-barra .u-nota{flex:1;min-width:200px}' +
    '.tc-cuerpo{flex:1;overflow:auto;padding:0 max(16px,env(safe-area-inset-left)) 32px}' +
    '.tc-rej{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px}' +
    '.tc-carta{position:relative;display:block;width:100%;padding:0;text-align:left;font:inherit;color:inherit;background:var(--color-superficie,#fff);border:1px solid var(--color-linea,#E4E2DB);border-radius:8px;overflow:hidden;cursor:pointer}' +
    '.tc-carta img,.tc-sinfoto{display:block;width:100%;aspect-ratio:1;object-fit:cover;background:var(--color-bloque,#F1F0EB)}' +
    '.tc-carta .tc-tx{display:block;padding:8px 10px 10px;font-size:14px;line-height:1.35}' +
    '.tc-carta b{display:block}' +
    '.tc-carta.tc-duda{border-color:#D9B66A}' +
    '.tc-marca{position:absolute;top:8px;left:8px;font-size:12px;font-weight:600;padding:2px 8px;border-radius:99px;background:#F6ECD6;color:#7A5410}' +
    '.tc-marca.tc-sin{background:var(--color-bloque,#F1F0EB);color:var(--color-texto-suave,#5F5A52)}' +
    '.tc-pts{display:flex;align-items:center;gap:6px;margin-top:4px}' +
    '.tc-pt{width:14px;height:14px;border-radius:50%;border:1px solid rgba(0,0,0,.15);flex:none;display:inline-block}' +
    '.tc-mas{margin:16px 0 0}' +
    '.tc-vacio{padding:48px 0;text-align:center;color:var(--color-texto-suave,#5F5A52)}' +
    '.tc-hecho{display:flex;gap:12px;align-items:center;margin:0 max(16px,env(safe-area-inset-left)) 12px;padding:10px 12px;border-radius:8px;background:var(--color-bloque,#F1F0EB);font-size:14px}' +
    '.tc-fondo{position:fixed;inset:0;z-index:61;background:rgba(28,27,24,.35)}' +
    '.tc-hoja{position:fixed;z-index:62;left:50%;transform:translateX(-50%);bottom:0;width:min(640px,100%);max-height:92vh;overflow:auto;background:var(--color-superficie,#fff);color:var(--color-texto,#1C1B18);border-radius:12px 12px 0 0;box-shadow:0 -8px 32px rgba(0,0,0,.18);padding:16px 16px calc(16px + env(safe-area-inset-bottom))}' +
    '@media (min-width:700px){.tc-hoja{bottom:auto;top:50%;transform:translate(-50%,-50%);border-radius:12px}}' +
    '.tc-hoja .tc-arriba{display:grid;grid-template-columns:120px minmax(0,1fr);gap:16px;align-items:start}' +
    '.tc-hoja .tc-arriba img,.tc-hoja .tc-arriba .tc-sinfoto{width:120px;height:120px;border-radius:6px}' +
    '.tc-hoja h3{margin:0;font-size:17px}' +
    '.tc-et{font-size:13px;color:var(--color-texto-suave,#5F5A52);margin:14px 0 6px}' +
    '.tc-chips{display:flex;flex-wrap:wrap;gap:6px}' +
    '.tc-chip{display:inline-flex;align-items:center;gap:6px;min-height:36px;padding:0 12px;border:1px solid var(--color-linea,#E4E2DB);border-radius:99px;background:var(--color-superficie,#fff);color:inherit;font:inherit;font-size:14px;cursor:pointer}' +
    '.tc-chip[aria-pressed="true"]{border-color:var(--color-accion,#5E6B3D);background:#EEF0E6;font-weight:600}' +
    '.tc-chip:focus-visible,.tc-carta:focus-visible{outline:2px solid var(--color-enlace,#2F4A78);outline-offset:2px}' +
    '.tc-pie{position:sticky;bottom:calc(-16px - env(safe-area-inset-bottom));display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:flex-end;margin:20px -16px calc(-16px - env(safe-area-inset-bottom));padding:12px 16px calc(12px + env(safe-area-inset-bottom));background:var(--color-superficie,#fff);border-top:1px solid var(--color-linea,#E4E2DB)}' +
    '.tc-pie .u-nota{flex:1;min-width:160px}.tc-pie .u-nota:empty{display:none}' +
    '@media (prefers-reduced-motion: reduce){.tc-carta{transition:none}}';
  function estilos() {
    if (document.getElementById('tc-css')) return;
    var st = document.createElement('style'); st.id = 'tc-css'; st.textContent = CSS; document.head.appendChild(st);
  }

  var o0 = null;          // el contexto de Mis telas (de «cargar»), para la línea de encima de la lista
  var repintarAbierta = null;

  function filas(o, t) { try { return (o && o.tablas && o.tablas.filas(t)) || []; } catch (e) { return []; } }
  function listas(o) {
    return { dibujos: filas(o, 'DIBUJOS').slice().sort(porOrden), colores: filas(o, 'COLORES').slice().sort(porOrden), estados: filas(o, 'ESTADOS_TELA') };
  }
  function lista(o) { return porConfirmar(filas(o, 'TELAS'), listas(o).estados); }
  function mini(o, url) { try { return (o.imagen && o.imagen(url, true)) || url; } catch (e) { return url; } }
  function foto(o, t, alt) {
    var u = str(t.ENLACE_FOTO).trim();
    return u ? '<img src="' + esc(mini(o, u)) + '" alt="' + esc(alt || '') + '" referrerpolicy="no-referrer" loading="lazy">' : '<span class="tc-sinfoto"></span>';
  }
  function punto(colores, id) {
    var c = colores.filter(function (x) { return str(x.ID) === str(id); })[0];
    return c ? '<i class="tc-pt" style="background:' + esc(/^#[0-9a-f]{3,8}$/i.test(str(c.HEX)) ? c.HEX : 'transparent') + '"></i>' : '';
  }
  /** Una foto que no carga (Drive sin permiso, la web de un proveedor) sale con el fondo neutro, como en el muestrario. */
  function sinRotas(raiz) {
    Array.prototype.forEach.call(raiz.querySelectorAll('img'), function (im) {
      im.addEventListener('error', function () { var s = document.createElement('span'); s.className = 'tc-sinfoto'; im.replaceWith(s); }, { once: true });
    });
  }
  function guardar(o, id, v) { return Promise.resolve(o.tablas.actualizar('TELAS', id, v)); }
  function alDia(o, id) {
    if (o0 && o0.repintar) o0.repintar(); else if (o.repintar) o.repintar();
    if (id && typeof o.refrescarFicha === 'function') { try { o.refrescarFicha(id); } catch (e) { /* la lista ya lo tiene */ } }
    if (repintarAbierta) repintarAbierta();
  }

  /** La hoja de una tela: sus tres datos y «Confirmar esta». hecho(): tras guardar. */
  function hojaTela(o, t, hecho) {
    var L = listas(o), sel = { ID_DIBUJO: str(t.ID_DIBUJO), ID_COLOR: str(t.ID_COLOR), ID_COLOR_2: str(t.ID_COLOR_2) };
    var antes = document.activeElement;
    var fondo = document.createElement('div'); fondo.className = 'tc-fondo';
    var h = document.createElement('div'); h.className = 'tc-hoja'; h.setAttribute('role', 'dialog'); h.setAttribute('aria-modal', 'true'); h.setAttribute('aria-label', 'Dibujo y color de ' + str(t.ID));
    document.body.appendChild(fondo); document.body.appendChild(h);
    function chips(campo, opciones, conNinguno) {
      return '<div class="tc-chips" role="group">' + (conNinguno ? '<button type="button" class="tc-chip" data-c="' + campo + '" data-v="" aria-pressed="' + !sel[campo] + '">Ninguno</button>' : '') +
        opciones.map(function (x) {
          return '<button type="button" class="tc-chip" data-c="' + campo + '" data-v="' + esc(x.ID) + '" aria-pressed="' + (str(x.ID) === sel[campo]) + '">' +
            (campo === 'ID_DIBUJO' ? '' : punto(L.colores, x.ID)) + esc(x.NOMBRE) + '</button>';
        }).join('') + '</div>';
    }
    function pintar() {
      var duda = str(t.CLASIFICACION) === 'Dudosa', que = falta(sel);
      h.innerHTML = '<div class="tc-arriba">' + foto(o, t, '') + '<div><h3>' + esc(t.ID) + '</h3><span class="u-nota">' + esc(t.COLOR) + '</span>' +
        (duda ? '<p class="u-nota" style="color:#7A5410;margin:6px 0 0">Claude no lo ve claro: míralo bien.</p>' : !str(t.CLASIFICACION) ? '<p class="u-nota" style="margin:6px 0 0">Sin propuesta de Claude: elígelo tú.</p>' : '') + '</div></div>' +
        '<div class="tc-et">Dibujo</div>' + chips('ID_DIBUJO', L.dibujos) +
        '<div class="tc-et">Color principal</div>' + chips('ID_COLOR', L.colores) +
        '<div class="tc-et">Segundo color (el fondo, si tiene)</div>' + chips('ID_COLOR_2', L.colores, true) +
        '<div class="tc-pie"><span class="u-nota" data-falta>' + esc(que) + '</span><button type="button" class="u-btn" data-cancelar>Cancelar</button>' +
        '<button type="button" class="u-btn u-btn-accion" data-ok' + (que ? ' disabled' : '') + '>Confirmar esta</button></div>';
      sinRotas(h);
    }
    var tecla = function (e) { if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); quitar(); } };
    window.addEventListener('keydown', tecla, true);
    function quitar() { window.removeEventListener('keydown', tecla, true); fondo.remove(); h.remove(); if (antes && antes.focus) antes.focus(); }
    fondo.addEventListener('click', quitar);
    h.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-cancelar')) { quitar(); return; }
      if (b.hasAttribute('data-c')) {
        var c = b.getAttribute('data-c'), v = b.getAttribute('data-v');
        sel[c] = v;
        pintar();
        var nb = h.querySelector('[data-c="' + c + '"][data-v="' + v.replace(/"/g, '') + '"]'); if (nb) nb.focus({ preventScroll: true });
        return;
      }
      if (b.hasAttribute('data-ok')) {
        if (falta(sel)) return;
        b.disabled = true; b.textContent = 'Guardando…';
        guardar(o, t.ID, valoresConfirmar(sel)).then(function () {
          quitar();
          if (o.aviso) o.aviso(str(t.ID) + ': dibujo y color confirmados.');
          alDia(o, t.ID);
          if (hecho) hecho();
        }, function (er) {
          b.disabled = false; b.textContent = 'Confirmar esta';
          var f = h.querySelector('[data-falta]'); if (f) f.textContent = 'No se ha podido guardar: ' + ((er && er.message) || er);
        });
      }
    });
    pintar();
    // T1127: sin desplazar: la hoja se abre por arriba (la foto y el código), no por el primer dato elegido.
    var f = h.querySelector('[aria-pressed="true"]') || h.querySelector('.tc-chip'); if (f) f.focus({ preventScroll: true });
    h.scrollTop = 0;
  }

  /** La cuadrícula de las que quedan por confirmar. */
  function cuadricula(o) {
    estilos();
    var antes = document.activeElement, cuantas = POR_PAGINA, deshacer = null;
    var velo = document.createElement('div'); velo.className = 'tc-velo'; velo.setAttribute('role', 'dialog'); velo.setAttribute('aria-modal', 'true'); velo.setAttribute('aria-label', 'Dibujo y color por confirmar');
    document.body.appendChild(velo); document.body.style.overflow = 'hidden';
    var tecla = function (e) { if (e.key === 'Escape' && !document.querySelector('.tc-hoja')) { e.preventDefault(); e.stopImmediatePropagation(); cerrar(); } };
    window.addEventListener('keydown', tecla, true);
    function cerrar() {
      window.removeEventListener('keydown', tecla, true); repintarAbierta = null; velo.remove();
      document.body.style.overflow = ''; if (antes && antes.focus) antes.focus();
    }
    function pintar() {
      var L = listas(o), l = lista(o), ok = confirmables(l), dud = l.filter(function (t) { return str(t.CLASIFICACION) === 'Dudosa'; }).length;
      var conPropuesta = l.some(function (t) { return str(t.CLASIFICACION); });
      var nota = !l.length ? '' : !conPropuesta ? 'Sin propuesta de Claude todavía. Toca una para elegir su dibujo y su color.'
        : 'Propuestas de Claude desde la foto. ' + (dud ? (dud === 1 ? 'Una dudosa: mírala primero. ' : dud + ' dudosas: míralas primero. ') : '') + 'Toca una para corregirla.';
      velo.innerHTML = '<div class="tc-cab"><div><h2>Dibujo y color</h2><p>' + (l.length ? esc(l.length === 1 ? '1 tela por confirmar' : l.length + ' telas por confirmar') : 'Todo confirmado') + '</p></div>' +
        '<button type="button" class="tc-x" data-cerrar aria-label="Cerrar">×</button></div>' +
        (deshacer ? '<div class="tc-hecho" role="status"><span style="flex:1">' + esc(deshacer.texto) + '</span><button type="button" class="u-btn u-btn-texto" data-deshacer>Deshacer</button></div>' : '') +
        (l.length ? '<div class="tc-barra"><span class="u-nota">' + esc(nota) + '</span>' +
          (ok.length ? '<button type="button" class="u-btn u-btn-accion" data-todas>' + esc(ok.length === 1 ? 'Confirmar la propuesta' : 'Confirmar las ' + ok.length + ' propuestas') + '</button>' : '') + '</div>' : '') +
        '<div class="tc-cuerpo">' + (l.length ? '<div class="tc-rej">' + l.slice(0, cuantas).map(function (t) {
          var c = str(t.CLASIFICACION), marca = c === 'Dudosa' ? '<span class="tc-marca">Dudosa</span>' : !c ? '<span class="tc-marca tc-sin">Sin propuesta</span>' : '';
          return '<button type="button" class="tc-carta' + (c === 'Dudosa' ? ' tc-duda' : '') + '" data-id="' + esc(t.ID) + '">' + marca + foto(o, t, '') +
            '<span class="tc-tx"><b>' + esc(t.ID) + '</b><span class="tc-pts">' + punto(L.colores, t.ID_COLOR) + punto(L.colores, t.ID_COLOR_2) +
            '<span>' + esc(resumen(t, L.dibujos, L.colores)) + '</span></span></span></button>';
        }).join('') + '</div>' + (l.length > cuantas ? '<button type="button" class="u-btn tc-mas" data-mas>Ver más (' + (l.length - cuantas) + ')</button>' : '')
          : '<p class="tc-vacio">No queda ninguna por confirmar. Cuando llegue otra foto, saldrá aquí.</p>') + '</div>';
      sinRotas(velo);
    }
    repintarAbierta = pintar;
    velo.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-cerrar')) { cerrar(); return; }
      if (b.hasAttribute('data-mas')) { cuantas += POR_PAGINA; pintar(); return; }
      if (b.hasAttribute('data-id')) {
        var t = filas(o, 'TELAS').filter(function (x) { return str(x.ID) === b.getAttribute('data-id'); })[0];
        if (t) hojaTela(o, t, function () { deshacer = null; });
        return;
      }
      if (b.hasAttribute('data-todas')) {
        var ok = confirmables(lista(o));
        b.disabled = true; b.textContent = 'Confirmando…';
        var previas = ok.map(function (t) { return { ID: t.ID, CLASIFICACION: str(t.CLASIFICACION) }; });
        poco_a_poco(ok, function (t) { return guardar(o, t.ID, valoresConfirmar(t)); }).then(function (bien) {
          var ids = {}; bien.forEach(function (t) { ids[t.ID] = true; });
          deshacer = { texto: (bien.length === 1 ? '1 confirmada.' : bien.length + ' confirmadas.') + (bien.length < ok.length ? ' ' + (ok.length - bien.length) + ' no se han podido guardar: siguen aquí.' : ''),
            filas: previas.filter(function (p) { return ids[p.ID]; }) };
          alDia(o);
        });
        return;
      }
      if (b.hasAttribute('data-deshacer') && deshacer) {
        var d = deshacer; deshacer = null; b.disabled = true;
        poco_a_poco(d.filas, function (p) { return guardar(o, p.ID, { CLASIFICACION: p.CLASIFICACION }); }).then(function () { alDia(o); });
      }
    });
    pintar();
    var x = velo.querySelector('[data-cerrar]'); if (x) x.focus();
  }

  /** La vista. o: lo de la sección Listado (fila, crudo, codigo, imagen, aviso, tablas, repintar, refrescarFicha, desde). */
  function abrir(o) {
    estilos();
    if (!o0) o0 = o;
    if (o.desde === 'ficha') {
      var id = str((o.crudo && o.crudo.ID) || o.codigo);
      var t = filas(o, 'TELAS').filter(function (x) { return str(x.ID) === id; })[0] || o.crudo || {};
      hojaTela(o, t);
    } else cuadricula(o);
    return Promise.resolve();
  }
  /** Al abrir Mis telas («cargar»): se queda con el contexto para la línea de encima de la lista. */
  function arrancar(o) { o0 = o; }

  window.NUCLEO_VISTAS = window.NUCLEO_VISTAS || {};
  window.NUCLEO_VISTAS.clasificar = abrir;
  window.NUCLEO_VISTAS.clasificar.arrancar = arrancar;
  window.NUCLEO_VISTAS.clasificar.aviso = function () { return o0 ? textoAviso(lista(o0)) : null; };
  // Para las pruebas en node (herramientas/probar-listado-telas.js): lo que no pinta.
  window.NUCLEO_VISTAS.clasificar.calculos = { porConfirmar: porConfirmar, confirmables: confirmables, textoAviso: textoAviso, resumen: resumen,
    valoresConfirmar: valoresConfirmar, falta: falta, poco_a_poco: poco_a_poco, POR_PAGINA: POR_PAGINA };
})();
