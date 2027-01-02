/*
 * Ajustes de Telas · la pantalla de entrada (T0729; T1182, ordenada con el visto bueno de Javi a su maqueta, 29/12/2026)
 *
 * Solo Marta (quien administra). Cabe en una pantalla, con las cajas y filas del Perfil (n-pf-*, T1181):
 *   - Arriba, las tres cifras con las que se calcula (la fila AJUSTES): rupias por 1 €, arancel (T0783) y con qué ganancia de
 *     menos avisa «Hacer oferta» (T0796). Se guardan al cambiarlas. Bajo las rupias, cuándo se cambiaron (historial_fila).
 *   - «Pesos» (el bloque de PRODUCTOS y BASES): cada tabla es una fila que abre su lista.
 *   - «Tus listas»: los demás bloques de la configuración, cada uno un grupo plegado con sus tablas.
 * Una lista se abre al lado en el ordenador y en su propia pantalla en el móvil («‹ Ajustes» o Atrás vuelven). Cada opción se
 * cambia en su fila: nombre (y peso, muestra…), «Subir», «Bajar» y «Quitar», que no deja si algo la usa y dice dónde.
 * Lee y escribe con lo que ya tiene Ajustes (ctx.ajustes), con sus comprobaciones. Va sin «Todas las tablas» (TODAS: false).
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
  /** T1182 · El nombre escrito, limpio, o { mal } si falta o ya lo tiene otra (sin mirar mayúsculas ni tildes). f: la que se cambia. */
  function nombreLibre(fs, f, nombre, vistos) {
    var otras = (fs || []).filter(function (x) { return !f || String(x.ID) !== String(f.ID); });
    var r = nuevaOpcion(otras, nombre, false, vistos);
    return r.mal ? r : { valor: r.valores.NOMBRE };
  }
  /**
   * T1182 · Lo que se guarda de una opción de la tabla t: { valores } (nueva, f vacía: todo; si no, solo lo que cambia) o { mal }.
   * v: lo escrito, por columna. vistos: cómo se ve cada nombre (IG, «Instagram»): dejarlo como se ve no lo cambia.
   * PRODUCTOS pide sus dos pesos. BASES, al añadirla, el suyo (sin peso no sale en el catálogo); después se puede dejar vacío
   * para que no salga. COLORES, al añadirlo, su muestra.
   */
  function valoresFila(t, fs, f, v, conOrden, vistos) {
    var out = {}, n, val = function (c) { return v[c] !== undefined ? v[c] : f ? f[c] : ''; };
    var vacia = function (x) { return String(x == null ? '' : x).trim() === ''; };
    if (f && v.NOMBRE !== undefined && conNombre(f) && v.NOMBRE === ((vistos && vistos[f.NOMBRE]) || f.NOMBRE)) out.NOMBRE = f.NOMBRE;
    else { n = nombreLibre(fs, f, val('NOMBRE'), vistos); if (n.mal) return n; out.NOMBRE = n.valor; }
    if (t === 'COLORES') {
      if (!f && !v.HEX) return { mal: 'Elige el color de su muestra.' };
      if (v.HEX) out.HEX = String(v.HEX).toUpperCase();
    }
    if (t === 'BASES') ['COMPOSICION', 'ANCHO'].forEach(function (c) { out[c] = String(val(c) == null ? '' : val(c)).trim(); });
    if (t === 'BASES' || t === 'PRODUCTOS') {
      var de = val('GSM_DESDE'), a = val('GSM_HASTA'), g1 = { valor: '' }, g2 = { valor: '' };
      if (!vacia(de) || !vacia(a) || t === 'PRODUCTOS' || !f) g1 = valorGramaje(de);
      if (!vacia(a) || t === 'PRODUCTOS') g2 = valorGramaje(a);
      if (g1.mal || g2.mal) return { mal: g1.mal || g2.mal };
      if (g2.valor !== '' && g1.valor > g2.valor) return { mal: 'El primer peso no puede ser mayor que el segundo.' };
      out.GSM_DESDE = g1.valor; out.GSM_HASTA = g2.valor;
    }
    if (!f) { if (conOrden) out.ORDEN = nuevaOpcion(fs, out.NOMBRE, true, vistos).valores.ORDEN; return { valores: out }; }
    Object.keys(out).forEach(function (c) { if (String(f[c] == null ? '' : f[c]) === String(out[c])) delete out[c]; });
    return { valores: out };
  }
  /** T1182 · «Subir» (paso -1) o «Bajar» (1): [[ID, ORDEN nuevo]] de las que cambian, con la lista numerada desde 1. */
  function mover(fs, id, paso) {
    var xs = ordenadas(fs), i = xs.map(function (f) { return String(f.ID); }).indexOf(String(id)), j = i + paso;
    if (i < 0 || j < 0 || j >= xs.length) return [];
    xs.splice(j, 0, xs.splice(i, 1)[0]);
    return xs.map(function (f, k) { return [f.ID, k + 1, f.ORDEN]; }).filter(function (x) { return x[2] === '' || x[2] == null || Number(x[2]) !== x[1]; })
      .map(function (x) { return [x[0], x[1]]; });
  }
  /** T1182 · Un peso como se lee: «200–350 g/m²», «200 g/m²» o «Sin peso». */
  function verPeso(f) {
    var a = f.GSM_DESDE, b = f.GSM_HASTA, no = function (x) { return x === '' || x == null; };
    return no(a) ? 'Sin peso' : a + (no(b) || Number(a) === Number(b) ? '' : '–' + b) + ' g/m²';
  }
  /** T1182 · «Las cambiaste hace 3 semanas», de lo que da historial_fila (de lo más nuevo a lo más viejo). Si no consta, ''. */
  function cuandoCambio(filas, campo, ahora) {
    var c = String(campo).toLowerCase(), h = ahora || new Date();
    var r = (filas || []).filter(function (x) { return x && x.que === 'Cambio' && ((x.despues && c in x.despues) || (x.antes && c in x.antes)); })[0];
    var d = r && new Date(r.cuando);
    if (!d || isNaN(d)) return '';
    var dia = function (x) { return new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime(); };
    var n = Math.max(0, Math.round((dia(h) - dia(d)) / 86400000)), meses = Math.round(n / 30);
    var hace = n === 0 ? 'hoy' : n === 1 ? 'ayer' : n < 14 ? 'hace ' + n + ' días' : n < 60 ? 'hace ' + Math.floor(n / 7) + ' semanas' :
      n < 365 ? 'hace ' + Math.min(meses, 11) + ' meses' : 'hace más de un año';
    return (r.sistema ? 'Cambiadas ' : 'Las cambiaste ') + hace;
  }

  var CALC = { leerNumero: leerNumero, valorAjuste: valorAjuste, verAjuste: verAjuste, ordenadas: ordenadas, aLaVista: aLaVista, nuevaOpcion: nuevaOpcion,
    valorGramaje: valorGramaje, valoresFila: valoresFila, mover: mover, verPeso: verPeso, cuandoCambio: cuandoCambio };
  if (typeof window === 'undefined' || !window.UN || !window.UN.ajustes) { if (typeof module !== 'undefined') module.exports = CALC; return; }

  /* ======================= pantalla ======================= */

  function texto(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  // Como se ven en el resto de la app (Marcas y Proveedores): en GESTION sigue «IG» (T0642).
  var VISTOS = { VIAS: { IG: 'Instagram' } };
  var CAMPOS = [
    { c: 'RUPIAS_POR_EURO', t: 'Rupias por 1 €', tras: '₹', nota: '' },
    { c: 'ARANCEL', t: 'Arancel', tras: '%', nota: 'Sobre lo que pagas al proveedor. El envío lo pones en cada oferta' },
    { c: 'GANANCIA_MINIMA', t: 'Avisarme si gano menos de', tras: '€', nota: 'En cada pedido. Vacío, no avisa' } // T0796
  ];
  // Lo que dice cada lista al abrirla; las demás, DICE_LISTA.
  var DICE = {
    PRODUCTOS: 'Una tela sirve para un producto si su peso está entre los dos, ambos incluidos. Con esto, Mis telas dice para qué sirve cada una.',
    BASES: 'Sobre qué tela se estampa. Sale en el catálogo, con su ancho y su peso.'
  };
  var DICE_LISTA = 'Lo que te ofrece la app al elegir. Toca una para cambiarla.';
  var GSM_MIN = 100, GSM_MAX = 550; // la barra: lo que va de una colcha a un puff
  var ESTRECHA = '(max-width: 999px)'; // una lista, en su propia pantalla; desde 1000 px, al lado
  var ESTILO = '.u .ta-aj{max-width:1040px}.u .ta-aj .n-pf-caja{margin-top:0}' +
    '.u .ta-aj-g{font:600 var(--letra)/1.3 var(--fuente-texto);color:var(--color-suave);margin:var(--e5) 0 var(--e2)}.u .ta-aj-ini>.ta-aj-g:first-child{margin-top:0}' +
    '.ta-aj-cf{flex:none;display:flex;align-items:center;gap:var(--e1)}.u .ta-aj-cf input{width:4.4em;font-size:16px;text-align:right}.ta-aj-cf>span{width:1em}' +
    '.u .n-pf-caja>.ta-aj-dice{margin:0;padding:0 var(--e4) var(--e3);border-top:0}.u .ta-aj-dice:empty{display:none}' +
    '.ta-aj-n{flex:none;font-size:var(--letra);color:var(--color-suave);font-variant-numeric:tabular-nums;white-space:nowrap}' +
    '.u .ta-aj .n-pf-mas>.n-pf-fila{padding-left:calc(var(--e4) + 12px);min-height:48px;border-top:1px solid var(--color-linea)}.u .ta-aj .n-pf-mas>summary.n-pf-fila{padding-left:var(--e4);min-height:56px;border-top:0}' +
    '.u .n-pf-mas[open]>summary .ta-aj-que{display:none}' +
    '.u .ta-aj .n-pf-fila:focus-visible{outline-offset:-3px}.u .ta-aj .ta-aj-una strong{font-weight:400}.u .ta-aj .ta-aj-una[aria-current=true]{background:var(--color-bloque)}.u .ta-aj .ta-aj-una[aria-current=true] strong{font-weight:600}' +
    '.u .ta-aj-pan h2{font:var(--peso-display,600) 28px/1.15 var(--fuente-display,var(--fuente-titulos));margin:0;outline:0}.u .ta-aj-pan>.u-nota{margin:var(--e1) 0 var(--e3);max-width:62ch}' +
    '.u .ta-aj-volver{margin:0 0 var(--e2) calc(var(--e2)*-1);text-decoration:none}' +
    '.ta-aj-mu{flex:none;width:22px;height:22px;border-radius:50%;border:1px solid var(--color-borde-campo)}' +
    '.ta-aj-pista{display:block;position:relative;height:5px;border-radius:3px;background:var(--color-bloque);margin-top:4px}.ta-aj-rango{position:absolute;top:0;bottom:0;border-radius:3px;background:var(--color-destacado)}' +
    '.ta-aj-ed{display:flex;flex-direction:column;gap:var(--e3);padding:var(--e4);background:var(--color-bloque)}.ta-aj-par{display:grid;grid-template-columns:1fr 1fr;gap:var(--e3)}' +
    '.u .ta-aj-ed label{display:flex;flex-direction:column;gap:var(--e1);font-size:var(--letra);font-weight:600}.u .ta-aj-ed input{font-size:16px;font-weight:400;width:100%}.u .ta-aj-ed input[type=color]{width:64px;padding:3px}' +
    '.ta-aj-bs{display:flex;flex-wrap:wrap;gap:var(--e2);align-items:center}.u .ta-aj-bs .u-btn-accion{font-size:var(--letra-m);padding:0 var(--e4)}.u .ta-aj-bs [data-quitar]{color:var(--color-error)}' +
    '.u .ta-aj-ed .u-mal{margin:0}.ta-aj-corte{flex-basis:100%}' +
    '@media (min-width:1000px){.ta-aj-corte{display:none}.ta-aj{display:grid;grid-template-columns:minmax(300px,2fr) minmax(0,3fr);gap:var(--e5);align-items:start}.u .ta-aj-volver{display:none}}' +
    '@media ' + ESTRECHA + '{.ta-aj-pan,.ta-aj-en>.ta-aj-ini{display:none}.ta-aj-en>.ta-aj-pan{display:block}}';

  var viva = null; // la pantalla abierta: lo que hace con Atrás
  window.UN.ajustes('TUS_AJUSTES', {
    atras: function (st) { return !!viva && viva(st || {}); },
    cerrar: function () { viva = null; },
    abrir: function (el, ctx) {
      var A = ctx.ajustes, T = ctx.tablas, cfg = ctx.config || {}, COSAS = cfg.COSAS || {};
      if (!document.getElementById('ta-aj-estilo')) { var st = document.createElement('style'); st.id = 'ta-aj-estilo'; st.textContent = ESTILO; document.head.appendChild(st); }
      // De la configuración: las cifras (AJUSTES), los pesos (el bloque de PRODUCTOS o BASES) y los grupos de listas (los demás).
      var editar = [], pesos = [], grupos = [], specs = {};
      (cfg.BLOQUES || []).forEach(function (b) {
        var ts = (b.tablas || []).filter(function (t) { if (t.tabla === 'AJUSTES') editar = t.editar || []; return t.tabla !== 'AJUSTES'; });
        ts.forEach(function (t) { specs[t.tabla] = t; });
        if (ts.some(function (t) { return DICE[t.tabla]; })) pesos = pesos.concat(ts); else if (ts.length) grupos.push({ titulo: b.titulo, tablas: ts });
      });
      var campos = CAMPOS.filter(function (x) { return editar.indexOf(x.c) >= 0; }); // T0796: solo los de esta app
      var primera = (pesos[0] || (grupos[0] || { tablas: [] }).tablas[0] || {}).tabla || '';
      var ver = specs[(history.state || {}).ajLista] ? history.state.ajLista : ''; // al volver de otra sección con Atrás
      var abiertos = {}, ed = null, yIni = 0, desde = ''; // ed: { id ('+', una nueva), v: lo escrito, mal, ocupada }
      var estado = {}, aviso = {}, escrito = {}; // T1130: escrito, lo que no se ha podido guardar, que no se pierda

      function estrecha() { return !!window.matchMedia && window.matchMedia(ESTRECHA).matches; }
      function enClaro(e, o) { return e && e.message ? (window.UN.enClaro ? window.UN.enClaro(e) : e.message) : o; } // T1130
      function filas(t) { return T.filas(t) || []; }
      function fila() { return filas('AJUSTES').filter(function (f) { return String(f.ID) === 'AJUSTES'; })[0] || null; }
      function una(t, id) { return filas(t).filter(function (f) { return String(f.ID) === String(id); })[0] || null; }
      function conOrden(t) { var e = (cfg._tablas || {})[t]; return !!(e && e.columnas.some(function (c) { return c.n === 'ORDEN'; })); }
      function titulo(t) { return (specs[t] || {}).titulo || t; }
      function cosa(t) { return (COSAS[t] || ['opción'])[0]; }
      function visto(t, f) { return conNombre(f) ? (VISTOS[t] || {})[f.NOMBRE] || f.NOMBRE : ''; }
      function q(s) { return el.querySelector(s); }

      el.innerHTML = '<div class="ta-aj"><div class="ta-aj-ini">' +
        '<h2 class="ta-aj-g">Para calcular lo que te cuesta</h2>' +
        // La fila AJUSTES viene de la copia (T0716); sin ella no hay dónde guardar: que se vea, no que falle al escribir.
        '<p class="u-bloque" id="ta-sin-fila" hidden>No encuentro la fila de tus ajustes. Avisa a Javi para que la ponga.</p>' +
        '<div class="n-pf-caja">' + campos.map(function (x) {
          return '<div class="n-pf-fila"><label class="n-pf-t" for="ta-' + x.c + '"><strong>' + texto(x.t) + '</strong><span id="ta-d-' + x.c + '" role="status"></span></label>' +
            '<span class="ta-aj-cf"><input id="ta-' + x.c + '" data-ajuste="' + x.c + '" inputmode="decimal" autocomplete="off" aria-describedby="ta-m-' + x.c + '"><span>' + texto(x.tras) + '</span></span></div>' +
            '<p class="u-mal ta-aj-dice" id="ta-m-' + x.c + '"></p>';
        }).join('') + '</div><div id="ta-indice"></div></div><section class="ta-aj-pan" id="ta-pan"></section></div>';
      var raiz = q('.ta-aj'), indice = q('#ta-indice'), pan = q('#ta-pan');

      /** Las cifras se ponen al día en su sitio, sin volver a crearlas: lo que se está escribiendo en otra no se toca. */
      function cifras() {
        var f = fila();
        q('#ta-sin-fila').hidden = !!f;
        campos.forEach(function (x) {
          var i = q('#ta-' + x.c), mal = aviso[x.c] || '';
          if (document.activeElement !== i) i.value = escrito[x.c] !== undefined ? escrito[x.c] : f ? verAjuste(x.c, f[x.c]) : '';
          i.disabled = !!ctx.soloLeer || !f;
          i.setAttribute('aria-invalid', mal ? 'true' : 'false');
          if (!mal && x.c === 'ARANCEL' && f && !(Number(f.ARANCEL) > 0)) mal = 'Sin el arancel, Mis telas, la Comparativa y Hacer oferta dicen «Falta el arancel».';
          q('#ta-d-' + x.c).textContent = estado[x.c] || (x.c === 'RUPIAS_POR_EURO' ? desde : x.nota);
          q('#ta-m-' + x.c).textContent = mal;
        });
      }
      /** Cambia el contenido de un trozo sin perder el foco ni el cursor de lo que se estaba tocando. */
      function poner(sitio, html) {
        var a = document.activeElement, id = a && sitio.contains(a) ? a.id : '', c = null;
        try { c = id ? a.selectionStart : null; } catch (e) { /* ese campo no lo admite: solo es comodidad */ }
        sitio.innerHTML = html;
        var n = id && document.getElementById(id);
        if (n) { n.focus({ preventScroll: true }); try { if (c !== null && c !== undefined) n.setSelectionRange(c, c); } catch (e) { /* ese campo no lo admite: solo es comodidad */ } }
      }
      function filaLista(t) {
        return '<button type="button" class="n-pf-fila ta-aj-una" id="ta-l-' + t + '" data-ver="' + t + '"' + ((ver || primera) === t && !estrecha() ? ' aria-current="true"' : '') + '>' +
          '<span class="n-pf-t"><strong>' + texto(titulo(t)) + '</strong></span><span class="ta-aj-n">' + filas(t).length + '</span><span class="n-pf-ir" aria-hidden="true"></span></button>';
      }
      function pintarIndice() {
        poner(indice, (pesos.length ? '<h2 class="ta-aj-g">Pesos</h2><div class="n-pf-caja">' + pesos.map(function (s) { return filaLista(s.tabla); }).join('') + '</div>' : '') +
          (grupos.length ? '<h2 class="ta-aj-g">Tus listas, lo que eliges en cada ficha</h2><div class="n-pf-caja">' + grupos.map(function (g, i) {
            var que = g.tablas.map(function (s, k) { var t = titulo(s.tabla); return k ? t.charAt(0).toLowerCase() + t.slice(1) : t; }).join(', ').replace(/, ([^,]*)$/, ' y $1');
            return '<details class="n-pf-mas" data-grupo="' + i + '"' + (abiertos[i] ? ' open' : '') + '><summary class="n-pf-fila" id="ta-g-' + i + '"><span class="n-pf-t"><strong>' + texto(g.titulo) + '</strong>' +
              '<span class="ta-aj-que">' + texto(que) + '</span></span><span class="n-pf-ir" aria-hidden="true"></span></summary>' + g.tablas.map(function (s) { return filaLista(s.tabla); }).join('') + '</details>';
          }).join('') + '</div>' : ''));
      }

      /** Una opción abierta (o una nueva): sus campos y lo que se puede hacer con ella. */
      function editor(t, f, i, cuantas) {
        var v = function (c) { return ed.v[c] !== undefined ? ed.v[c] : !f ? '' : c === 'NOMBRE' ? visto(t, f) : f[c] == null ? '' : f[c]; };
        var campo = function (c, tit, at) { return '<label>' + texto(tit) + '<input id="ta-e-' + c + '" data-col="' + c + '" autocomplete="off" value="' + texto(v(c)) + '"' + (at || '') + '></label>'; };
        var dis = ed.ocupada ? ' disabled' : '', num = ' inputmode="numeric"', p = t === 'PRODUCTOS';
        return '<form class="ta-aj-ed" novalidate>' + campo('NOMBRE', 'Nombre') +
          (t === 'COLORES' ? '<label>Muestra<input type="color" id="ta-e-HEX" data-col="HEX" value="' + texto(/^#[0-9a-f]{6}$/i.test(v('HEX')) ? v('HEX') : '#CCCCCC') + '"></label>' : '') +
          (t === 'BASES' ? campo('COMPOSICION', 'Composición') + campo('ANCHO', 'Ancho (cm)') : '') +
          (p || t === 'BASES' ? '<div class="ta-aj-par">' + campo('GSM_DESDE', p ? 'De (g/m²)' : 'Peso (g/m²)', num) + campo('GSM_HASTA', p ? 'A (g/m²)' : 'Hasta, si varía', num) + '</div>' : '') +
          (ed.mal ? '<p class="u-mal" role="alert">' + texto(ed.mal) + '</p>' : '') +
          '<div class="ta-aj-bs"><button class="u-btn u-btn-accion"' + dis + '>' + (f ? 'Guardar' : 'Añadir ' + texto(cosa(t))) + '</button><button type="button" class="u-btn" data-cancelar>Cancelar</button>' + (f ? '<span class="ta-aj-corte"></span>' : '') +
          (f && conOrden(t) && conNombre(f) ? (i > 0 ? '<button type="button" class="u-btn u-btn-texto" id="ta-subir" data-mover="-1"' + dis + '>Subir</button>' : '') +
            (i < cuantas - 1 ? '<button type="button" class="u-btn u-btn-texto" id="ta-bajar" data-mover="1"' + dis + '>Bajar</button>' : '') : '') +
          (f ? '<button type="button" class="u-btn u-btn-texto" id="ta-quitar" data-quitar' + dis + '>Quitar</button>' : '') + '</div></form>';
      }
      function opcion(t, f) {
        var pc = function (x) { return (Math.max(0, Math.min(1, (Number(x) - GSM_MIN) / (GSM_MAX - GSM_MIN))) * 100).toFixed(1); };
        var sub = t === 'BASES' ? [f.COMPOSICION, f.ANCHO && f.ANCHO + ' cm'].filter(Boolean).join(', ') : '';
        return '<button type="button" class="n-pf-fila ta-aj-una" id="ta-o-' + texto(f.ID) + '" data-id="' + texto(f.ID) + '"' + (ctx.soloLeer || f._nueva ? ' disabled' : '') + '>' +
          (t === 'COLORES' ? '<span class="ta-aj-mu" style="background:' + (/^#[0-9a-f]{6}$/i.test(f.HEX || '') ? f.HEX : 'transparent') + '"></span>' : '') +
          '<span class="n-pf-t"><strong' + (conNombre(f) ? '' : ' class="u-mal"') + '>' + texto(visto(t, f) || 'Sin nombre') + '</strong>' + (sub ? '<span>' + texto(sub) + '</span>' : '') +
          (t === 'PRODUCTOS' ? '<span class="ta-aj-pista" aria-hidden="true"><i class="ta-aj-rango" style="left:' + pc(f.GSM_DESDE) + '%;right:' + (100 - pc(f.GSM_HASTA)).toFixed(1) + '%"></i></span>' : '') + '</span>' +
          (DICE[t] ? '<span class="ta-aj-n">' + texto(verPeso(f)) + '</span>' : '') + '</button>';
      }
      function pintarLista() {
        var t = ver || primera;
        raiz.classList.toggle('ta-aj-en', !!ver);
        if (!t) { pan.innerHTML = ''; return; }
        var fs = aLaVista(filas(t)), cuantas = fs.filter(conNombre).length;
        if (ed && ed.id !== '+' && !una(t, ed.id)) ed = null; // la ha quitado otro aparato
        poner(pan, '<button type="button" class="u-btn u-btn-texto ta-aj-volver" data-volver>‹ Ajustes</button><h2 tabindex="-1" id="ta-t">' + texto(titulo(t)) + '</h2>' +
          '<p class="u-nota">' + texto(DICE[t] || DICE_LISTA) + '</p><div class="n-pf-caja">' +
          fs.map(function (f, i) { return ed && ed.id === String(f.ID) ? editor(t, f, i, cuantas) : opcion(t, f); }).join('') +
          (ctx.soloLeer ? '' : ed && ed.id === '+' ? editor(t, null) : '<button type="button" class="n-pf-fila n-pf-accion" id="ta-mas" data-id="+"><span class="n-pf-t"><strong>Añadir ' + texto(cosa(t)) + '</strong></span></button>') + '</div>');
      }
      function pintar() { if (!el.isConnected) return; cifras(); pintarIndice(); pintarLista(); }
      function foco(id) { var n = document.getElementById(id); if (n) n.focus(); }

      /* ---------- abrir una lista y volver ---------- */

      function bajado() { return window.pageYOffset || document.body.scrollTop || 0; }
      function subir(y) { window.scrollTo(0, y); document.body.scrollTop = y; } // T0722: en el iPhone se desplaza body
      function abrirLista(t) {
        ed = null;
        if (estrecha()) { // en el móvil es otra pantalla: con su paso en el historial, Atrás vuelve al principio de Ajustes
          yIni = bajado();
          history.pushState(Object.assign({}, history.state, { ajLista: t }), '');
          ver = t; pintar(); subir(0); foco('ta-t');
        } else { ver = t; pintar(); }
      }
      function alPrincipio() { var t = ver; ver = ''; ed = null; pintar(); subir(yIni); foco('ta-l-' + t); }
      viva = function (st) {
        if (!el.isConnected) return false;
        var quiere = specs[st.ajLista] ? st.ajLista : '';
        if (quiere === ver) return false;
        if (quiere) { ver = quiere; ed = null; pintar(); subir(0); } else alPrincipio();
        return true;
      };

      /* ---------- guardar ---------- */

      function mirarCuando() {
        if (!cfg._usos || editar.indexOf('RUPIAS_POR_EURO') < 0) return; // la app del Excel no tiene historial en la base
        ctx.llamar('historial_fila', [{ tabla: 'AJUSTES', fila: 'AJUSTES', limite: 200 }]).then(function (r) { desde = cuandoCambio(r, 'RUPIAS_POR_EURO'); if (el.isConnected) cifras(); }, function () { /* sale sin la fecha del último cambio */ });
      }
      function guardarAjuste(i) {
        var c = i.getAttribute('data-ajuste'), r = valorAjuste(c, i.value), f = fila();
        aviso[c] = r.mal || ''; estado[c] = '';
        if (r.mal || !f) { escrito[c] = i.value; cifras(); return; }
        delete escrito[c];
        if (String(f[c] == null ? '' : f[c]) === String(r.valor)) { cifras(); return; }
        estado[c] = 'Guardando…';
        var cambio = {}; cambio[c] = r.valor;
        A.cambiar('AJUSTES', 'AJUSTES', cambio).then(function () { estado[c] = 'Guardado'; cifras(); }, function (e) {
          estado[c] = ''; escrito[c] = verAjuste(c, r.valor); aviso[c] = enClaro(e, 'No se ha podido guardar.'); cifras();
        });
        cifras();
      }
      /** Se cierra al momento; si no se puede guardar, vuelve con lo escrito y por qué. */
      function guardarOpcion() {
        var t = ver || primera, este = ed, nueva = ed.id === '+', f = nueva ? null : una(t, ed.id);
        var r = valoresFila(t, filas(t), f, ed.v, conOrden(t), VISTOS[t]);
        if (r.mal) { ed.mal = r.mal; pintarLista(); return; }
        ed = null;
        if (nueva || Object.keys(r.valores).length) {
          (nueva ? A.crear(t, r.valores) : A.cambiar(t, este.id, r.valores)).then(function () { ctx.aviso(nueva ? 'Añadido.' : 'Guardado.'); pintar(); }, function (e) {
            este.mal = enClaro(e, 'No se ha podido guardar.');
            if (el.isConnected && !ed && (ver || primera) === t) { ed = este; pintar(); } else ctx.aviso(este.mal);
          });
        }
        pintar(); foco(nueva ? 'ta-mas' : 'ta-o-' + este.id);
      }
      function moverOpcion(paso) {
        var t = ver || primera, este = ed, cs = mover(filas(t), ed.id, paso);
        if (!cs.length) return;
        este.mal = ''; este.ocupada = true;
        cs.reduce(function (p, x) { return p.then(function () { return A.cambiar(t, x[0], { ORDEN: x[1] }); }); }, Promise.resolve()).catch(function (e) { este.mal = enClaro(e, 'No se ha podido mover.'); }).then(function () {
          este.ocupada = false; pintar();
          if (ed === este) foco(document.getElementById(paso < 0 ? 'ta-subir' : 'ta-bajar') ? (paso < 0 ? 'ta-subir' : 'ta-bajar') : (paso < 0 ? 'ta-bajar' : 'ta-subir'));
        });
        pintarLista();
      }
      function quitarOpcion() {
        var t = ver || primera, este = ed, f = una(t, ed.id), nom = conNombre(f) ? '«' + visto(t, f) + '»' : 'esta opción sin nombre';
        este.mal = ''; este.ocupada = true; pintarLista();
        A.enUso(t, este.id).then(function (uso) {
          este.ocupada = false;
          if (ed !== este) return;
          if (uso) { este.mal = 'Se está usando en ' + uso + '. Pon ahí otra opción antes de quitarla, o cámbiale el nombre aquí.'; pintarLista(); foco('ta-quitar'); return; }
          pintarLista(); foco('ta-quitar');
          window.UN.confirmar({ titulo: '¿Quitar ' + nom + '?', accion: 'Quitar',
            texto: t === 'PRODUCTOS' ? 'Mis telas dejará de decir qué telas sirven para ' + nom + '.' : t === 'BASES' ? 'Dejará de salir en el catálogo.' : 'Dejará de salir al elegir. No la usa nada.',
            hacer: function () { return A.quitar(t, este.id); },
            hecho: function () { if (ed === este) ed = null; pintar(); foco('ta-mas'); } });
        }).catch(function (e) { este.ocupada = false; este.mal = enClaro(e, 'No se ha podido quitar.'); if (ed === este) pintarLista(); });
      }

      el.addEventListener('change', function (e) { var i = e.target.closest('[data-ajuste]'); if (i) guardarAjuste(i); });
      el.addEventListener('focusout', function (e) { if (e.target.hasAttribute('data-ajuste')) setTimeout(function () { if (el.isConnected) cifras(); }); });
      el.addEventListener('input', function (e) { var c = e.target.getAttribute('data-col'); if (c && ed) ed.v[c] = e.target.value; });
      el.addEventListener('toggle', function (e) { var g = e.target.getAttribute && e.target.getAttribute('data-grupo'); if (g !== null && el.contains(e.target)) abiertos[g] = e.target.open; }, true);
      el.addEventListener('submit', function (e) { e.preventDefault(); if (ed && !ed.ocupada) guardarOpcion(); });
      el.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && e.target.hasAttribute('data-ajuste')) { e.preventDefault(); e.target.blur(); }
        if (e.key === 'Escape' && ed && pan.contains(e.target)) { e.preventDefault(); cancelar(); }
      });
      function cancelar() { var id = ed.id; ed = null; pintarLista(); foco(id === '+' ? 'ta-mas' : 'ta-o-' + id); }
      el.addEventListener('click', function (e) {
        var b = e.target.closest('[data-ver], [data-volver], [data-id], [data-cancelar], [data-mover], [data-quitar]');
        if (!b || b.disabled) return;
        if (b.hasAttribute('data-ver')) abrirLista(b.getAttribute('data-ver'));
        else if (b.hasAttribute('data-volver')) { if ((history.state || {}).ajLista) history.back(); else alPrincipio(); }
        else if (b.hasAttribute('data-id')) { ed = { id: b.getAttribute('data-id'), v: {}, mal: '' }; pintarLista(); foco('ta-e-NOMBRE'); }
        else if (b.hasAttribute('data-cancelar')) cancelar();
        else if (b.hasAttribute('data-mover')) moverOpcion(Number(b.getAttribute('data-mover')));
        else quitarOpcion();
      });
      ctx.alCambiar(function (t) {
        if (!el.isConnected) return;
        if (t === 'AJUSTES') cifras();
        if (!specs[t]) return;
        pintarIndice();
        if (!(ed && pan.contains(document.activeElement) && document.activeElement.tagName === 'INPUT')) pintarLista(); // lo que se escribe no se toca
      });
      pintar(); mirarCuando();
    }
  });
})();
