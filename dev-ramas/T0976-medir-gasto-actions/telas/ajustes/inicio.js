/*
 * Ajustes de Telas · la pantalla de entrada (T0729, con el visto bueno de Javi a la maqueta de T0702)
 *
 * Solo Marta (quien administra). Arriba, lo que usa la app para calcular lo que le cuesta cada tela: las rupias por 1 € y
 * el arancel (la fila AJUSTES; T0783: en vez del envío fijo por metro, que se cotiza en cada pedido) y, desde T0796, con qué ganancia de menos avisa «Hacer oferta»; se guardan al cambiarlos. Debajo, «Tus listas»: las opciones de los
 * desplegables que ella amplía (las tablas del bloque «Tus listas»), como etiquetas; tocar una abre su ficha (cambiarle el
 * nombre o quitarla, si nada la usa) y «+ Añadir» apunta otra sin salir. Lee y escribe con lo que ya tiene Ajustes
 * (ctx.ajustes), con sus comprobaciones y su LOG. La sección va sin la pestaña «Todas las tablas» (TODAS: false).
 * T0786: entre las dos, «Gramaje por producto» (PRODUCTOS, el bloque «Gramajes»): cada producto con su gramaje de … a …
 * g/m², que se guarda al cambiarlo, con una barra que lo dibuja; «+ Añadir producto» y ✕ para quitarlo. Con ella dice Mis
 * telas para qué sirve cada tela («Sirve para»).
 */
(function () {
  'use strict';

  /* ======================= cálculos (sin pantalla; se prueban en node) ======================= */

  /** «110», «5,00», «5 €», «1.020,5» → número; '' si está vacío; NaN si no es un número. */
  function leerNumero(s) {
    var t = String(s == null ? '' : s).replace(/[€₹\s]|\/m/g, '');
    if (!t) return '';
    if (/,/.test(t)) t = t.replace(/\./g, '').replace(',', '.');
    return /^-?\d+(\.\d+)?$/.test(t) ? Number(t) : NaN;
  }
  /**
   * Lo que se guarda de un ajuste escrito, o { mal } con el texto para la pantalla.
   * RUPIAS_POR_EURO: un número mayor que 0 (sin él no hay coste en euros). ARANCEL (T0783): Marta escribe el % («8», «8 %»,
   * «8,5») y se guarda en tanto por uno (0,08), como lo usan los cálculos; vacío o 0 se deja (la app dice «Falta el
   * arancel», como hacía con el envío, T0678), pero no un número negativo ni 100 % o más. GANANCIA_MINIMA (T0796): euros;
   * vacío o 0, no avisa.
   */
  function valorAjuste(campo, s) {
    var n = leerNumero(s);
    if (campo === 'RUPIAS_POR_EURO') {
      if (n === '' || isNaN(n) || n <= 0) return { mal: 'Escribe cuántas rupias dan por 1 €: un número mayor que 0, como 110.' };
      return { valor: n };
    }
    if (campo === 'GANANCIA_MINIMA') { // T0796: vacío o 0, no avisa
      if (n === '' || n === 0) return { valor: '' };
      return isNaN(n) || n < 0 ? { mal: 'Escribe un importe en euros, como 100, o déjalo vacío para que no avise.' } : { valor: Math.round(n * 100) / 100 };
    }
    if (campo === 'ARANCEL') n = leerNumero(String(s == null ? '' : s).replace(/%/g, ''));
    if (n === '') return { valor: '' };
    if (campo === 'ARANCEL') {
      if (isNaN(n) || n < 0 || n >= 100) return { mal: 'Escribe el arancel en %, como 8.' };
      return { valor: Math.round(n * 100) / 10000 };
    }
    return { mal: 'No sé guardar ' + campo + '.' };
  }
  /** Cómo se enseña un ajuste guardado: las rupias tal cual (110), el arancel en % (0,08 → 8; 0,085 → 8,5). */
  function verAjuste(campo, v) {
    if (v === '' || v == null || isNaN(Number(v))) return '';
    if (campo === 'ARANCEL') return String(Math.round(Number(v) * 10000) / 100).replace('.', ',');
    return String(v).replace('.', ',');
  }
  /** T0736 · Sin tildes ni mayúsculas: la del núcleo (UN.plano; en Node, las pruebas, la de nucleo.js). */
  var UNT = null;
  function plano(s) { return (UNT || (UNT = typeof module !== 'undefined' && module.exports ? require('../../nucleo/nucleo.js') : window.UN)).plano(s); }
  function norm(s) { return plano(s).trim(); }
  function conNombre(f) { return !!f && !!String(f.NOMBRE == null ? '' : f.NOMBRE).trim(); }
  /** Las opciones de una lista, en su orden (ORDEN; si no tiene, por nombre). */
  function ordenadas(fs) {
    return (fs || []).filter(conNombre).slice().sort(function (a, b) {
      var x = Number(a.ORDEN), y = Number(b.ORDEN);
      if (!isNaN(x) && !isNaN(y) && a.ORDEN !== '' && b.ORDEN !== '' && x !== y) return x - y;
      return String(a.NOMBRE).localeCompare(String(b.NOMBRE), 'es');
    });
  }
  /** T1130 · Las de la pantalla: en su orden y, al final, las que se quedaron sin nombre, para ponérselo o quitarlas. */
  function aLaVista(fs) { return ordenadas(fs).concat((fs || []).filter(function (f) { return f && !conNombre(f); })); }
  /**
   * Lo que se da de alta al añadir una opción, o { mal }. Sin repetidos (sin mirar mayúsculas ni tildes: «algodon» es
   * Algodón) y, si la lista tiene ORDEN, al final. vistos: cómo se ve cada nombre ({ IG: 'Instagram' }), que también cuenta.
   */
  function nuevaOpcion(fs, nombre, conOrden, vistos) {
    var n = String(nombre == null ? '' : nombre).trim().replace(/\s+/g, ' ');
    if (!n) return { mal: 'Escribe cómo se llama.' };
    var igual = (fs || []).filter(function (f) { return norm(f.NOMBRE) === norm(n) || (vistos && norm(vistos[f.NOMBRE]) === norm(n)); })[0];
    if (igual) return { mal: '«' + ((vistos && vistos[igual.NOMBRE]) || igual.NOMBRE) + '» ya está en la lista.' };
    var v = { NOMBRE: n };
    if (conOrden) v.ORDEN = (fs || []).reduce(function (m, f) { var o = Number(f.ORDEN); return !isNaN(o) && f.ORDEN !== '' && o > m ? o : m; }, 0) + 1;
    return { valores: v };
  }

  /** T0786 · Un gramaje escrito («200», «200 g/m²»): { valor } entero, o { mal }. */
  function valorGramaje(s) {
    var n = leerNumero(String(s == null ? '' : s).replace(/g\s*\/\s*m[²2]?|gsm/gi, ''));
    if (n === '' || isNaN(n) || n < 0) return { mal: 'Escribe el gramaje en g/m², como 200.' };
    return { valor: Math.round(n) };
  }
  /** T0786 · Un rango que se puede guardar: «de» no puede pasar de «a» (los dos, incluidos). */
  function rangoMal(desde, hasta) { return Number(desde) > Number(hasta) ? '«De» no puede ser mayor que «a».' : ''; }
  /**
   * T0786 · Lo que se guarda al cambiar un dato de un producto (NOMBRE, GSM_DESDE o GSM_HASTA), o { mal }. El nombre, sin
   * repetir otro (sin mirar mayúsculas ni tildes); un gramaje, que no deje el rango al revés con el otro extremo de la fila.
   */
  function cambioProducto(fs, f, campo, s) {
    if (campo === 'NOMBRE') {
      var n = String(s == null ? '' : s).trim().replace(/\s+/g, ' ');
      if (!n) return { mal: 'Escribe cómo se llama.' };
      var otro = (fs || []).filter(function (x) { return x !== f && String(x.ID) !== String(f.ID) && norm(x.NOMBRE) === norm(n); })[0];
      return otro ? { mal: '«' + otro.NOMBRE + '» ya está en la tabla.' } : { valor: n };
    }
    var g = valorGramaje(s);
    if (g.mal) return g;
    var mal = campo === 'GSM_DESDE' ? rangoMal(g.valor, f.GSM_HASTA) : rangoMal(f.GSM_DESDE, g.valor);
    return mal ? { mal: mal } : g;
  }
  /** T0786 · Lo que se da de alta al añadir un producto (nombre sin repetir, de … a …, al final), o { mal }. */
  function nuevoProducto(fs, nombre, desde, hasta) {
    var r = nuevaOpcion(fs, nombre, true);
    if (r.mal) return r;
    var a = valorGramaje(desde), b = valorGramaje(hasta);
    if (a.mal || b.mal) return { mal: a.mal || b.mal };
    var mal = rangoMal(a.valor, b.valor);
    if (mal) return { mal: mal };
    r.valores.GSM_DESDE = a.valor; r.valores.GSM_HASTA = b.valor;
    return r;
  }

  var CALC = { leerNumero: leerNumero, valorAjuste: valorAjuste, verAjuste: verAjuste, ordenadas: ordenadas, aLaVista: aLaVista, nuevaOpcion: nuevaOpcion,
    valorGramaje: valorGramaje, cambioProducto: cambioProducto, nuevoProducto: nuevoProducto };
  if (typeof window === 'undefined' || !window.UN || !window.UN.ajustes) { if (typeof module !== 'undefined') module.exports = CALC; return; }

  /* ======================= pantalla ======================= */

  function texto(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  // Como se ven en el resto de la app (Marcas y Proveedores): en GESTION sigue «IG» (T0642).
  var VISTOS = { VIAS: { IG: 'Instagram' } };
  var CAMPOS = [
    { c: 'RUPIAS_POR_EURO', t: 'Rupias por 1 €', tras: '₹' },
    { c: 'ARANCEL', t: 'Arancel', tras: '%' },
    { c: 'GANANCIA_MINIMA', t: 'Avisarme si en un pedido gano menos de', tras: '€', nota: 'Vacío, no avisa.' } // T0796
  ];
  var ESTILO = '.ta-aj{display:flex;flex-direction:column;gap:var(--e4);max-width:640px}' +
    '.ta-aj-caja{border:1px solid var(--color-linea);border-radius:8px;background:var(--color-superficie);padding:var(--e4);display:flex;flex-direction:column;gap:var(--e3)}' +
    '.ta-aj-caja h2{margin:0;font-size:16px;font-weight:600}' +
    '.ta-aj-cifra{display:flex;align-items:center;gap:var(--e2)}.ta-aj-cifra input{width:9em;font-size:16px}' +
    '.ta-aj-lista{display:flex;flex-direction:column;gap:var(--e1)}' +
    '.ta-aj-chips{display:flex;flex-wrap:wrap;gap:var(--e2)}' +
    '.ta-aj-chip{border:1px solid var(--color-borde-campo);border-radius:999px;background:var(--color-superficie);color:var(--color-texto);padding:6px 12px;min-height:36px;font:inherit;font-size:14px;cursor:pointer}' +
    '@media (hover:hover){.ta-aj-chip:hover{border-color:var(--color-principal-oscuro)}}' +
    '.ta-aj-mas{border-style:dashed;color:var(--color-principal-oscuro)}' +
    '.ta-aj-nueva{display:flex;gap:var(--e2);align-items:center;flex-wrap:wrap}.ta-aj-nueva input{font-size:16px;min-width:12em}' +
    // T0786: cada producto en una línea (nombre, de, a, quitar) y debajo su barra entre 100 y 550 g/m².
    '.ta-aj-prod{display:grid;grid-template-columns:minmax(0,1fr) 5.5em auto 5.5em auto 44px;gap:var(--e2);align-items:center}' +
    '.ta-aj-prod input{font-size:16px;width:100%;min-width:0}.ta-aj-prod .ta-aj-n{text-align:right}' +
    '.ta-aj-quitar{border:0;background:none;color:var(--color-texto-suave,inherit);min-height:44px;font:inherit;font-size:18px;cursor:pointer}' +
    '.ta-aj-pista{position:relative;height:6px;border-radius:3px;background:var(--color-bloque);grid-column:1/-1;margin-bottom:var(--e1)}' +
    '.ta-aj-rango{position:absolute;top:0;bottom:0;border-radius:3px;background:var(--color-destacado)}' +
    '.ta-aj-nueva.ta-aj-prod input{min-width:0}' +
    // En el móvil, el nombre en su línea y debajo «de – a g/m²» y quitar: si no, el nombre no se lee («Pantall…»).
    '@media (max-width:480px){.ta-aj-prod{grid-template-columns:minmax(0,1fr) auto minmax(0,1fr) auto 44px}' +
    '.ta-aj-prod [data-campo="NOMBRE"],.ta-aj-prod #ta-nueva{grid-column:1/-1}}';
  var GSM_MIN = 100, GSM_MAX = 550; // la barra: lo que va de una colcha a un puff

  window.UN.ajustes('TUS_AJUSTES', {
    abrir: function (el, ctx) {
      var A = ctx.ajustes, T = ctx.tablas, cfg = ctx.config || {};
      if (!document.getElementById('ta-aj-estilo')) { var st = document.createElement('style'); st.id = 'ta-aj-estilo'; st.textContent = ESTILO; document.head.appendChild(st); }
      // Las listas: las tablas del bloque «Tus listas», con su título.
      var listas = [], prods = null, editar = [];
      (cfg.BLOQUES || []).forEach(function (b) {
        if (b.titulo === 'Tus listas') listas = b.tablas;
        (b.tablas || []).forEach(function (t) { if (t.tabla === 'PRODUCTOS') prods = t; else if (t.tabla === 'AJUSTES') editar = t.editar || []; }); // T0786
      });
      var estado = {}, abierta = '', aviso = {}, escrito = {}; // T1130: escrito, lo que no se ha podido guardar, que no se pierda
      function enClaro(e, o) { return e && e.message ? (window.UN.enClaro ? window.UN.enClaro(e) : e.message) : o; } // T1130
      function conOrden(t) { var e = (cfg._tablas || {})[t]; return !!(e && e.columnas.some(function (c) { return c.n === 'ORDEN'; })); }
      function fila() { return (T.filas('AJUSTES') || []).filter(function (f) { return String(f.ID) === 'AJUSTES'; })[0] || null; }

      function pintar() {
        if (!el.isConnected) return;
        var f = fila(), foco = document.activeElement && el.contains(document.activeElement) ? document.activeElement.id : '';
        var ara = f ? Number(f.ARANCEL) : NaN;
        el.innerHTML = '<div class="ta-aj">' +
          '<p class="u-nota">Solo tú. Lo que usa la app para calcular lo que te cuesta cada tela.</p>' +
          // La fila AJUSTES viene de la copia (T0716); sin ella no hay dónde guardar: que se vea, no que falle al escribir.
          (f ? '' : '<p class="u-bloque">No encuentro la fila de tus ajustes. Avisa a Javi para que la ponga.</p>') +
          '<section class="ta-aj-caja">' + CAMPOS.filter(function (x) { return editar.indexOf(x.c) >= 0; }).map(function (x) { // T0796: solo los de esta app (la del Excel no tiene el límite)
            var v = escrito[x.c] !== undefined ? escrito[x.c] : f ? verAjuste(x.c, f[x.c]) : '';
            return '<label class="u-campo"><span class="u-etiqueta">' + texto(x.t) + '</span><span class="ta-aj-cifra">' +
              '<input id="ta-' + x.c + '" data-ajuste="' + x.c + '" inputmode="decimal" autocomplete="off" value="' + texto(v) + '"' + (ctx.soloLeer || !f ? ' disabled' : '') + '>' +
              '<span>' + texto(x.tras) + '</span><span class="u-nota" role="status">' + texto(estado[x.c] || '') + '</span></span>' +
              (x.nota ? '<span class="u-nota">' + texto(x.nota) + '</span>' : '') + (aviso[x.c] ? '<span class="u-mal">' + texto(aviso[x.c]) + '</span>' : '') + '</label>';
          }).join('') +
          (f && !(ara > 0) ? '<p class="u-bloque">Sin el arancel, Mis telas, la Comparativa y Hacer oferta dicen «Falta el arancel».</p>' : '') +
          '<p class="u-nota">El arancel va sobre lo que pagas al proveedor. El envío lo pones en cada pedido, en Hacer oferta.</p></section>' +
          (prods ? cajaProductos() : '') +
          (listas.length ? '<section class="ta-aj-caja"><h2>Tus listas</h2><p class="u-nota">Lo que te ofrece la app al elegir. Toca una para cambiarle el nombre o quitarla.</p>' +
            listas.map(function (sp) {
              var vs = VISTOS[sp.tabla] || {};
              return '<div class="ta-aj-lista"><span class="u-etiqueta">' + texto(sp.titulo || sp.tabla) + '</span><div class="ta-aj-chips">' +
                aLaVista(T.filas(sp.tabla)).map(function (o) {
                  return '<button type="button" class="ta-aj-chip" data-lista="' + texto(sp.tabla) + '" data-id="' + texto(o.ID) + '">' + (conNombre(o) ? texto(vs[o.NOMBRE] || o.NOMBRE) : '<span class="u-mal">Sin nombre</span>') + '</button>';
                }).join('') +
                (ctx.soloLeer ? '' : abierta === sp.tabla ? '' : '<button type="button" class="ta-aj-chip ta-aj-mas" data-anadir="' + texto(sp.tabla) + '">+ Añadir</button>') + '</div>' +
                (abierta === sp.tabla ? '<div class="ta-aj-nueva"><input id="ta-nueva" aria-label="Nueva opción de ' + texto(sp.titulo || sp.tabla) + '" autocomplete="off" placeholder="Cómo se llama">' +
                  '<button type="button" class="u-btn u-btn-accion" data-guardar="' + texto(sp.tabla) + '">Añadir</button><button type="button" class="u-btn u-btn-texto" data-cancelar>Cancelar</button></div>' : '') +
                (aviso[sp.tabla] ? '<span class="u-mal">' + texto(aviso[sp.tabla]) + '</span>' : '') + '</div>';
            }).join('') + '</section>' : '') +
          '</div>';
        var fe = foco && el.querySelector('#' + foco);
        if (fe) fe.focus();
        if (abierta && !fe) { var n = el.querySelector('#ta-nueva'); if (n) n.focus(); }
      }

      /** T0786 · «Gramaje por producto»: cada producto en su línea, que se guarda al cambiarla, y su barra debajo. */
      function cajaProductos() {
        var pc = function (v) { return (Math.max(0, Math.min(1, (Number(v) - GSM_MIN) / (GSM_MAX - GSM_MIN))) * 100).toFixed(1) + '%'; };
        var dis = ctx.soloLeer ? ' disabled' : '';
        var inp = function (f, c, t) {
          var n = c !== 'NOMBRE';
          var v = escrito[f.ID + c] !== undefined ? escrito[f.ID + c] : f[c];
          return '<input id="ta-p-' + texto(f.ID) + '-' + c + '" data-prod="' + texto(f.ID) + '" data-campo="' + c + '" aria-label="' + texto(t) + '"' +
            (n ? ' class="ta-aj-n" inputmode="numeric"' : '') + ' autocomplete="off" value="' + texto(v == null ? '' : v) + '"' + (c === 'NOMBRE' && !conNombre(f) ? ' placeholder="Sin nombre"' : '') + dis + '>';
        };
        return '<section class="ta-aj-caja"><h2>' + texto(prods.titulo || 'Gramaje por producto') + '</h2>' +
          '<p class="u-nota">Una tela sirve para un producto si su peso está entre estos dos, ambos incluidos. Con esto, Mis telas dice para qué sirve cada una.</p>' +
          aLaVista(T.filas('PRODUCTOS')).map(function (f) {
            var k = 'P' + f.ID;
            return '<div class="ta-aj-prod">' + inp(f, 'NOMBRE', 'Producto') + inp(f, 'GSM_DESDE', 'De, en g/m², ' + (f.NOMBRE || 'sin nombre')) + '<span>–</span>' +
              inp(f, 'GSM_HASTA', 'A, en g/m², ' + (f.NOMBRE || 'sin nombre')) + '<span class="ta-aj-u u-nota">g/m²</span>' +
              (ctx.soloLeer ? '<span></span>' : '<button type="button" class="ta-aj-quitar" data-quitar-prod="' + texto(f.ID) + '" aria-label="Quitar ' + texto(f.NOMBRE || 'el producto sin nombre') + '">' + window.UN.icono('x') + '</button>') +
              '<div class="ta-aj-pista" aria-hidden="true"><div class="ta-aj-rango" style="left:' + pc(f.GSM_DESDE) + ';right:calc(100% - ' + pc(f.GSM_HASTA) + ')"></div></div>' +
              (estado[k] ? '<span class="u-nota" role="status" style="grid-column:1/-1">' + texto(estado[k]) + '</span>' : '') +
              (aviso[k] ? '<span class="u-mal" style="grid-column:1/-1">' + texto(aviso[k]) + '</span>' : '') + '</div>';
          }).join('') +
          (ctx.soloLeer ? '' : abierta === 'PRODUCTOS'
            ? '<div class="ta-aj-nueva ta-aj-prod"><input id="ta-nueva" aria-label="Nuevo producto" autocomplete="off" placeholder="Producto">' +
              '<input id="ta-nueva-desde" class="ta-aj-n" inputmode="numeric" aria-label="De, en g/m²" placeholder="De"><span>–</span>' +
              '<input id="ta-nueva-hasta" class="ta-aj-n" inputmode="numeric" aria-label="A, en g/m²" placeholder="A"><span class="ta-aj-u u-nota">g/m²</span><span></span></div>' +
              '<div class="ta-aj-nueva"><button type="button" class="u-btn u-btn-accion" data-guardar="PRODUCTOS">Añadir</button><button type="button" class="u-btn u-btn-texto" data-cancelar>Cancelar</button></div>'
            : '<div class="ta-aj-chips"><button type="button" class="ta-aj-chip ta-aj-mas" data-anadir="PRODUCTOS">+ Añadir producto</button></div>') +
          (aviso.PRODUCTOS ? '<span class="u-mal">' + texto(aviso.PRODUCTOS) + '</span>' : '') + '</section>';
      }
      function guardarProducto(i) {
        var id = i.getAttribute('data-prod'), c = i.getAttribute('data-campo'), k = 'P' + id;
        var fs = T.filas('PRODUCTOS') || [], f = fs.filter(function (x) { return String(x.ID) === id; })[0];
        if (!f) return;
        var r = cambioProducto(fs, f, c, i.value);
        aviso[k] = r.mal || '';
        if (r.mal) { estado[k] = ''; escrito[id + c] = i.value; pintar(); return; }
        delete escrito[id + c];
        if (String(f[c] == null ? '' : f[c]) === String(r.valor)) { pintar(); return; }
        estado[k] = 'Guardando…'; pintar();
        var cambio = {}; cambio[c] = r.valor;
        A.cambiar('PRODUCTOS', id, cambio).then(function () { estado[k] = 'Guardado'; pintar(); }, function (e) { estado[k] = ''; escrito[id + c] = String(r.valor); aviso[k] = enClaro(e, 'No se ha podido guardar.'); pintar(); });
      }
      function anadirProducto() {
        var v = function (id) { var x = el.querySelector('#' + id); return x ? x.value : ''; };
        var nombre = v('ta-nueva'), de = v('ta-nueva-desde'), a = v('ta-nueva-hasta');
        var r = nuevoProducto(T.filas('PRODUCTOS'), nombre, de, a);
        if (r.mal) {
          aviso.PRODUCTOS = r.mal; pintar();
          [['ta-nueva', nombre], ['ta-nueva-desde', de], ['ta-nueva-hasta', a]].forEach(function (p) { var x = el.querySelector('#' + p[0]); if (x) x.value = p[1]; });
          return;
        }
        aviso.PRODUCTOS = ''; abierta = '';
        A.crear('PRODUCTOS', r.valores).then(function () { pintar(); }, function (e) { aviso.PRODUCTOS = enClaro(e, 'No se ha podido añadir.'); pintar(); });
        pintar();
      }

      function guardarAjuste(inp) {
        var c = inp.getAttribute('data-ajuste'), r = valorAjuste(c, inp.value), f = fila();
        aviso[c] = r.mal || '';
        if (r.mal || !f) { estado[c] = ''; escrito[c] = inp.value; pintar(); return; }
        delete escrito[c];
        if (f && String(f[c] == null ? '' : f[c]) === String(r.valor)) { pintar(); return; }
        estado[c] = 'Guardando…'; pintar();
        var cambio = {}; cambio[c] = r.valor;
        A.cambiar('AJUSTES', 'AJUSTES', cambio).then(function () { estado[c] = 'Guardado'; pintar(); }, function (e) { estado[c] = ''; escrito[c] = verAjuste(c, r.valor); aviso[c] = enClaro(e, 'No se ha podido guardar.'); pintar(); });
      }
      function anadir(t) {
        var inp = el.querySelector('#ta-nueva');
        var r = nuevaOpcion(T.filas(t), inp ? inp.value : '', conOrden(t), VISTOS[t]);
        if (r.mal) { aviso[t] = r.mal; pintar(); var i2 = el.querySelector('#ta-nueva'); if (i2) { i2.value = inp ? inp.value : ''; i2.focus(); } return; }
        aviso[t] = ''; abierta = '';
        A.crear(t, r.valores).then(function () { pintar(); }, function (e) { aviso[t] = enClaro(e, 'No se ha podido añadir.'); pintar(); });
        pintar();
      }

      el.addEventListener('change', function (e) {
        var i = e.target.closest('[data-ajuste]'); if (i) guardarAjuste(i);
        var p = e.target.closest('[data-prod]'); if (p) guardarProducto(p); // T0786
      });
      el.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter' && e.key !== 'Escape') return;
        if (/^ta-nueva/.test(e.target.id)) { e.preventDefault(); if (e.key === 'Enter') { if (abierta === 'PRODUCTOS') anadirProducto(); else anadir(abierta); } else { abierta = ''; pintar(); } }
        else if (e.key === 'Enter' && (e.target.hasAttribute('data-ajuste') || e.target.hasAttribute('data-prod'))) { e.preventDefault(); e.target.blur(); }
      });
      el.addEventListener('click', function (e) {
        var b = e.target.closest('[data-lista], [data-anadir], [data-guardar], [data-cancelar], [data-quitar-prod]');
        if (!b) return;
        if (b.hasAttribute('data-quitar-prod')) { // T0786: quitarlo no deja nada que limpiar (en las telas no se guarda)
          var id = b.getAttribute('data-quitar-prod'), k = 'P' + id, p = (T.filas('PRODUCTOS') || []).filter(function (x) { return String(x.ID) === id; })[0] || {};
          var nom = conNombre(p) ? '«' + p.NOMBRE + '»' : 'este producto';
          // T1130: antes se pregunta; borrarlo no tiene vuelta atrás y el ✕ está al lado de los gramajes.
          window.UN.confirmar({ titulo: '¿Quitar ' + nom + '?', texto: 'Mis telas dejará de decir qué telas sirven para ' + nom + '.', accion: 'Quitar', hacer: function () {
            return A.quitar('PRODUCTOS', id).then(function () { pintar(); }, function (er) { aviso[k] = enClaro(er, 'No se ha podido quitar.'); pintar(); });
          } });
          return;
        }
        if (b.getAttribute('data-guardar') === 'PRODUCTOS') { anadirProducto(); return; }
        if (b.hasAttribute('data-lista')) A.ficha(b.getAttribute('data-lista'), b.getAttribute('data-id'));
        else if (b.hasAttribute('data-anadir')) { abierta = b.getAttribute('data-anadir'); aviso[abierta] = ''; pintar(); }
        else if (b.hasAttribute('data-guardar')) anadir(b.getAttribute('data-guardar'));
        else { abierta = ''; pintar(); }
      });
      ctx.alCambiar(function (t) { if (t === 'AJUSTES' || t === 'PRODUCTOS' || listas.some(function (s) { return s.tabla === t; })) pintar(); });
      pintar();
    }
  });
})();
