/*
 * web/telas/equivalentes/equivalentes.js · T1090 · Las telas de Marta que valen en lugar de otra, en las fichas (propuesta de
 * T0935, «En la app»: https://claude.ai/artifact/Vc4wwjxQiQzZx2WMgqF6we)
 *
 * Una vista con «dentro» de la sección Listado (docs/SECCION_LISTADO.md, ACCIONES), en dos sitios:
 *   - la Comparativa de la ficha de una marca («enTarjetas»: en cada tarjeta): «Tus equivalentes (N)», la más parecida delante
 *     (da el precio guía) y las demás por lo que dejan; las que no lo son, con un botón por motivo. Sin ninguna, «No dispone de
 *     tela para comparar».
 *   - la ficha de una tela de Mis telas: «Parecidas», con la misma regla.
 * La regla y las cuentas son de ../secciones/equivalencia.js (window.EQUIVALENCIA, que carga la página). Solo lee.
 */
(function () {
  'use strict';
  var TABLAS = ['TELAS', 'DISENOS', 'TECNICAS', 'ESTADOS_TELA', 'AJUSTES', 'COMPOSICION', 'FIBRAS', 'PRODUCTOS', 'NECESIDADES', 'TIPOS_PRECIO', 'BASES'];
  var CUANTAS = 3;
  var OTRAS = [['material', 'otro material'], ['tecnica', 'otras técnicas'], ['peso', 'otro peso']];

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /** Cómo es una tela, en una línea: «Jacquard, algodón, 300 g/m², 140 cm». Lo que no está apuntado, no sale. */
  function comoEs(D, Q, t) {
    var d = t.base ? {} : D.fila('DISENOS', t.diseno) || {}, c = Q.claseDe(t.base ? t.base.partes : Q.partesDeDiseno(D, t.diseno));
    var g = t.base ? t.base.gsm.filter(function (n, i, a) { return !i || n !== a[0]; }).join('–') : String(d.GSM || '').trim();
    var s = [t.base ? '' : t.tec, c && c.nombre, g && g + ' g/m²', t.ancho > 0 && Q.cifra(t.ancho, t.ancho % 1 ? 1 : 0) + ' cm',
      t.base && t.disenos + (t.disenos === 1 ? ' dibujo' : ' dibujos')].filter(Boolean).join(', ');
    return s.charAt(0).toUpperCase() + s.slice(1);
  }
  function nombreDe(D, x) {
    if (x.tela.base) return '<b>' + esc(x.tela.nombre) + '</b>';
    var n = (D.fila('DISENOS', x.diseno) || {}).NOMBRE_DISENO;
    return '<a href="?s=telas&amp;ficha=' + esc(encodeURIComponent(x.tela.id)) + '" data-sx="TELAS"><b>' + esc(x.diseno) + '</b>' + (n ? ' ' + esc(n) : '') + '</a>';
  }
  /** A la derecha: lo que te queda (o por cuánto no llegas) y lo que te cuesta; si falta algo, qué falta. */
  function cuentas(Q, x, a, c) {
    function eur(n) { return Q.cifra(n) + ' €/m'; }
    if (isNaN(x.cuesta)) return '<span class="eq-n">' + (!isNaN(Q.costeEur(x.tela, a.rupias)) && !(a.arancel > 0) ? 'Falta el arancel' : 'Sin coste apuntado') + '</span>';
    var h = isNaN(x.quedan) ? '' : x.quedan >= 0 ? '<b class="eq-si">Te quedan ' + eur(x.quedan) + '</b>' : '<b class="eq-no">No llegas por ' + eur(-x.quedan) + '</b>';
    // Su precio pasado a tu ancho, solo si cambia: es lo que hace que la resta cuadre a la vista.
    var pasa = c && x.porM2 && !isNaN(x.su) && Math.abs(Q.aNum(c.ANCHO) - x.tela.ancho) > 0.001;
    return '<span class="eq-n">' + h + (pasa ? '<span>paga ' + eur(x.su) + ' a tu ancho</span>' : '') + '<span>te cuesta ' + eur(x.cuesta) + '</span></span>';
  }
  function linea(D, Q, x, a, o) {
    var que = [o.guia ? 'La más parecida.' : '', comoEs(D, Q, x.tela) + '.', x.eq.confirmar.length && !o.no ? 'A confirmar: ' + Q.lista(x.eq.confirmar) + '.' : '', o.no ? x.eq.motivos.join(' ') : ''].filter(Boolean).join(' ');
    return '<li class="eq-f' + (o.guia ? ' eq-guia' : '') + '"' + (o.oculta ? ' hidden' : '') + '>' +
      (o.foto && x.tela.foto ? '<img class="li-mini" src="' + esc(x.tela.foto) + '" alt="" referrerpolicy="no-referrer" loading="lazy">' : '') +
      '<div class="eq-q">' + nombreDe(D, x) + '<span>' + esc(que) + '</span></div>' + cuentas(Q, x, a, o.c) + '</li>';
  }
  function lista(D, Q, xs, a, o) {
    return '<ul class="eq-l">' + xs.map(function (x, i) { return linea(D, Q, x, a, { guia: o.guia && !i, oculta: i >= CUANTAS, no: o.no, foto: o.foto, c: o.c }); }).join('') + '</ul>' +
      (xs.length > CUANTAS ? '<button type="button" class="eq-b" data-eq-mas>Ver ' + (xs.length - CUANTAS) + ' más</button>' : '');
  }

  /** Los equivalentes de una fila de la Comparativa (r, de EQUIVALENCIA.equivalentes). */
  function deMarca(D, Q, c, r, a) {
    var h = r.si.length ? '<h4>Tus equivalentes (' + r.si.length + ')</h4>' : '<h4>No dispone de tela para comparar</h4><p>Ninguna de tus telas podría sustituir a esta. El precio sale de lo que te cuesta y de lo que quieras ganar.</p>';
    if (r.si.length && r.catalogo) h += '<p>Su precio es de catálogo, de venta al público: no se compara con lo que te cuesta.</p>';
    else if (r.si.some(function (x) { return !isNaN(x.quedan); })) h += '<p>Lo que te queda es antes del envío.</p>';
    if (r.si.length) h += lista(D, Q, r.si, a, { guia: true, c: c });
    var ot = OTRAS.filter(function (x) { return r.otras[x[0]].length; });
    if (ot.length) h += '<div class="eq-bs">' + ot.map(function (x) { return '<button type="button" class="eq-b" data-eq-otras="' + x[0] + '" aria-expanded="false">También ' + x[1] + ' (' + r.otras[x[0]].length + ')</button>'; }).join('') + '</div>' +
      ot.map(function (x) { return '<div data-eq-caja="' + x[0] + '" hidden><h4>No equivalentes: ' + x[1] + '</h4>' + lista(D, Q, r.otras[x[0]], a, { no: true, c: c }) + '</div>'; }).join('');
    return h;
  }
  /** «Parecidas» de una tela (r, de EQUIVALENCIA.parecidas). */
  function deTela(D, Q, r, a, titulo) {
    var h = '<h3 class="li-fg-t">' + esc(titulo) + (r.lista.length ? ' <span class="u-cifra">' + r.lista.length + '</span>' : '') + '</h3>';
    if (r.bases) return h + '<p>Va sobre la tela base que elija la marca: se parece a tus otras block print.</p>';
    if (r.falta.length) return h + '<p>Para saber a cuáles se parece, falta ' + esc(Q.lista(r.falta)) + '.</p>';
    return h + (r.lista.length ? lista(D, Q, r.lista, a, { foto: true }) : '<p>Ninguna otra tuya es del mismo material, la misma técnica y un peso parecido.</p>');
  }

  var CSS = '.eq h4{margin:0;font:600 var(--letra)/1.4 var(--fuente-texto)}.eq p{margin:2px 0 0;font-size:var(--letra);color:var(--color-suave)}' +
    '.u .li-rt-v.eq{margin-top:var(--e2);padding-top:var(--e2);border-top:1px solid var(--color-linea)}' +
    '.eq-l{list-style:none;margin:4px 0 0;padding:0;width:100%}' +
    '.eq-f{display:flex;gap:4px 14px;align-items:flex-start;padding:10px 0;border-top:1px solid var(--color-linea)}.eq-f[hidden]{display:none}.eq-f:first-child{border-top:0}' +
    '.eq-guia{background:var(--color-bloque);border-radius:var(--radio);padding:10px 12px}.eq-guia+.eq-f{border-top:0}' +
    '.eq-q{flex:1;min-width:0;overflow-wrap:anywhere}.eq-q>span{display:block;font-size:13px;line-height:1.4;color:var(--color-suave)}' +
    '.eq-n{flex:none;max-width:46%;text-align:right;font-size:13px;line-height:1.4;color:var(--color-suave);font-variant-numeric:tabular-nums}.eq-n>*{display:block}' +
    '.eq-si{color:var(--color-bien)}.eq-no{color:var(--color-vencido)}' +
    '.eq-bs{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 4px}.eq [data-eq-caja]{margin-top:10px}' +
    '.eq-b{font:inherit;font-size:var(--letra);min-height:44px;padding:8px 14px;border:1px solid var(--color-linea);border-radius:var(--radio);background:var(--color-superficie);color:var(--color-texto);cursor:pointer;touch-action:manipulation}' +
    '.eq-b[aria-expanded=true]{background:var(--color-bloque)}.eq-b:focus-visible{outline:2px solid var(--color-principal-oscuro);outline-offset:2px}';
  function estilos() {
    if (document.getElementById('eq-css')) return;
    var st = document.createElement('style'); st.id = 'eq-css'; st.textContent = CSS; document.head.appendChild(st);
  }

  /** Las tablas, leídas una vez para todas las tarjetas de una ficha: { ts, a }. */
  var leyendo = null;
  function datos(T, Q) {
    if (leyendo) return leyendo;
    leyendo = Promise.resolve(T.leer(TABLAS)).then(function () { return { ts: Q.telas(T), a: Q.ajustes(T) }; });
    var soltar = function () { setTimeout(function () { leyendo = null; }, 0); };
    leyendo.then(soltar, soltar);
    return leyendo;
  }

  /** Pinta el bloque en su sitio. Hasta que llegan las tablas (o si no se pueden leer), no sale. */
  function dentro(sitio, o) {
    var Q = window.EQUIVALENCIA, D = o.tablas;
    if (!Q || !D || !D.leer) return false;
    estilos(); sitio.classList.add('eq');
    sitio.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-eq-mas]'), caja;
      if (b) {
        var ocultas = b.previousElementSibling.querySelectorAll('.eq-f[hidden]'), pr = ocultas[0];
        [].forEach.call(ocultas, function (f) { f.hidden = false; });
        b.remove(); if (pr) { pr.tabIndex = -1; pr.focus({ preventScroll: true }); }
        return;
      }
      if (!(b = ev.target.closest('[data-eq-otras]'))) return;
      caja = sitio.querySelector('[data-eq-caja="' + b.getAttribute('data-eq-otras') + '"]');
      caja.hidden = !caja.hidden; b.setAttribute('aria-expanded', String(!caja.hidden));
    });
    datos(D, Q).then(function (x) {
      if (!sitio.isConnected) return;
      if (o.tarjeta) sitio.innerHTML = deMarca(D, Q, o.tarjeta, Q.equivalentes(D, o.tarjeta, x.ts, x.a), x.a);
      else {
        // Una descartada no está entre las que se pueden elegir, pero su ficha también dice a cuáles se parece.
        var id = String(o.dato('ID') || ''), t = Q.telas(D, [id]).filter(function (y) { return y.id === id; })[0];
        if (!t || !t.diseno) return;
        sitio.innerHTML = deTela(D, Q, Q.parecidas(D, t, x.ts, x.a), x.a, o.titulo);
      }
      [].forEach.call(sitio.querySelectorAll('img'), function (i) { i.onerror = function () { i.remove(); }; });
      sitio.hidden = false;
    }, function () { /* la ficha sale sin las parecidas */ });
    return false;
  }

  function equivalentes() {} // no abre nada encima: solo va dentro de la ficha
  equivalentes.dentro = dentro;
  equivalentes.calculos = { comoEs: comoEs, deMarca: deMarca, deTela: deTela };
  if (typeof module !== 'undefined' && module.exports) { module.exports = equivalentes.calculos; return; }
  (window.NUCLEO_VISTAS = window.NUCLEO_VISTAS || {}).equivalentes = equivalentes;
})();
