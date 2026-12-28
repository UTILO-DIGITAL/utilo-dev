/*
 * Los QR del catálogo impreso · T0807 · web/telas/plataforma/qr/
 *
 * Marta marca las telas que van en su catálogo de papel y saca un QR de cada una: en imágenes sueltas (un .zip con cada QR en SVG
 * y en PNG, con el código como nombre) para colocarlas donde lo diseñe, o en hojas A4 de etiquetas para recortar. El diseño del
 * catálogo no es de la app.
 * - Qué telas: las del catálogo para marcas (catalogo_telas: sin las Descartadas, sin proveedor ni coste), con las letras de su
 *   enlace (telas_enlaces, T0806) y su portfolio (TELAS), para filtrar.
 * - La dirección (Javi, 26/12/2026): tela.martacanela.com, el dominio de Marta, que lleva a la ficha pública (../tela/). Está
 *   impresa: NO SE CAMBIA NUNCA. Si la ficha se muda, se cambia a dónde lleva el dominio (clientes/telas/dominio-qr/).
 *   En DEV y en local, los QR abren la ficha de ahí: así se pueden probar con el móvil sin salir de los datos de ejemplo.
 * - Al entrar están todas marcadas; para unas pocas, se desmarcan todas, se filtra y se marcan esas. Lo marcado sigue al
 *   filtrar, pero solo se imprime (o se descarga) lo que se ve y está marcado, y el pie dice cuántas son (T1129).
 * Las cuentas (fila, filtrar, porHoja, hojas, archivo, zip…) se exportan para probar-qr-telas.js.
 */
(function () {
  'use strict';

  var DIRECCION = 'https://tela.martacanela.com/';
  /** Por tamaño del QR (mm, con su margen blanco): ancho y alto de su etiqueta. La hoja útil es de 190 × 277 mm. */
  var TAMANOS = { 20: [38, 40], 25: [38, 45], 30: [47.4, 50] };

  /** Sin tildes ni mayúsculas, como busca el catálogo (T0736: una sola forma de buscar). */
  var plano = (typeof document === 'undefined' ? require('../../catalogo/idioma.js') : window.TELAS_IDIOMA).sinAcentos;
  function portfolios(v) { return String(v || '').split(/[,·]/).map(function (x) { return x.trim(); }).filter(Boolean); }
  /** Lo que da la base → las filas, en su orden. Sin letras no hay enlace que imprimir: esa tela no sale. */
  function filas(telas, enlaces, deTela) {
    return (telas || []).filter(function (t) { return (enlaces || {})[t.id]; }).map(function (t) {
      var nombre = t.nombre || '', color = t.color || '';
      return { id: t.id, titulo: nombre || color || t.id, color: nombre ? color : '', tecnica: t.tecnica || '', foto: t.foto || '', portfolios: portfolios((deTela || {})[t.id]), letras: enlaces[t.id] };
    });
  }
  /** f: { tecnica, portfolio ('' todos, '-' las que no están en ninguno), texto }. Todas las palabras de texto, en cualquier orden. */
  function filtrar(fs, f) {
    var ps = plano(f.texto).split(/\s+/).filter(Boolean);
    return fs.filter(function (x) {
      if (f.tecnica && x.tecnica !== f.tecnica) return false;
      if (f.portfolio === '-' ? x.portfolios.length : f.portfolio && x.portfolios.indexOf(f.portfolio) < 0) return false;
      var t = plano([x.id, x.titulo, x.color, x.tecnica].join(' '));
      return ps.every(function (p) { return t.indexOf(p) >= 0; });
    });
  }
  /** T1129 · Las que se imprimen: las que se ven con ese filtro y están marcadas. */
  function aImprimir(fs, f, marcadas) { return filtrar(fs, f).filter(function (x) { return marcadas[x.id]; }); }
  function unicos(vs) { return vs.filter(function (v, i) { return v && vs.indexOf(v) === i; }).sort(function (a, b) { return a.localeCompare(b, 'es'); }); }
  function enlace(x, base) { return (base || DIRECCION) + '#' + x.id + '.' + x.letras; }
  function porHoja(mm) { var t = TAMANOS[mm]; return Math.floor(190 / t[0]) * Math.floor(277 / t[1]); }
  function hojas(fs, mm) { var n = porHoja(mm), r = []; for (var i = 0; i < fs.length; i += n) r.push(fs.slice(i, i + n)); return r; }
  /** El color, corto, para la etiqueta: «Taupe, rombos sobre crudo» → «Taupe» (el código ya distingue dos iguales). */
  function corto(c) { return String(c || '').split(',')[0].trim(); }
  function archivo(id) { return String(id).replace(/[^\w-]+/g, '_'); }

  /* Un .zip sin comprimir (los QR ya ocupan poco): la CSP no deja cargar una librería de otro sitio. */
  var TABLA = null;
  function crc(b) {
    if (!TABLA) { TABLA = []; for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; TABLA[n] = c >>> 0; } }
    var r = 0xFFFFFFFF; for (var i = 0; i < b.length; i++) r = TABLA[(r ^ b[i]) & 0xFF] ^ (r >>> 8);
    return (r ^ 0xFFFFFFFF) >>> 0;
  }
  /** as: [{ nombre, datos (Uint8Array) }] → Uint8Array. cuando: la fecha de los archivos. */
  function zip(as, cuando) {
    var d = cuando || new Date(), hora = d.getHours() << 11 | d.getMinutes() << 5 | d.getSeconds() >> 1, dia = Math.max(0, d.getFullYear() - 1980) << 9 | (d.getMonth() + 1) << 5 | d.getDate();
    var trozos = [], central = [], pos = 0;
    function num(vs) { // [valor, bytes]…, en little-endian
      var r = []; vs.forEach(function (v) { for (var i = 0; i < v[1]; i++) r.push((v[0] >>> (8 * i)) & 0xFF); }); return new Uint8Array(r);
    }
    as.forEach(function (a) {
      var n = new TextEncoder().encode(a.nombre), t = a.datos.length;
      var comun = [[20, 2], [0x800, 2], [0, 2], [hora, 2], [dia, 2], [crc(a.datos), 4], [t, 4], [t, 4], [n.length, 2], [0, 2]];
      central.push(num([[0x02014b50, 4], [20, 2]].concat(comun, [[0, 2], [0, 2], [0, 2], [0, 4], [pos, 4]])), n);
      var cab = num([[0x04034b50, 4]].concat(comun));
      trozos.push(cab, n, a.datos); pos += cab.length + n.length + t;
    });
    var largo = central.reduce(function (s, x) { return s + x.length; }, 0);
    var todo = trozos.concat(central, [num([[0x06054b50, 4], [0, 4], [as.length, 2], [as.length, 2], [largo, 4], [pos, 4], [0, 2]])]);
    var r = new Uint8Array(todo.reduce(function (s, x) { return s + x.length; }, 0)), p = 0;
    todo.forEach(function (x) { r.set(x, p); p += x.length; });
    return r;
  }

  var CUENTAS = { DIRECCION: DIRECCION, TAMANOS: TAMANOS, portfolios: portfolios, filas: filas, filtrar: filtrar, aImprimir: aImprimir, unicos: unicos, enlace: enlace, porHoja: porHoja, hojas: hojas, corto: corto, archivo: archivo, zip: zip };
  if (typeof document === 'undefined') { module.exports = CUENTAS; return; }

  /* ======================= la página ======================= */

  document.documentElement.lang = 'es'; // idioma.js pone el que se eligió en el catálogo; esta pantalla solo está en castellano
  var UG = window.UG, QR = window.QR, $ = function (id) { return document.getElementById(id); };
  var BASE = UG.entorno === 'prod' ? DIRECCION : new URL((window.KANBAN || {}).ficha || '../tela/', location.href.replace(/[?#].*$/, '')).href;
  var todas = [], marcadas = {}, filtro = { tecnica: '', portfolio: '', texto: '' }, mm = 25;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function mini(u) { return /\/storage\/v1\/object\/public\//.test(u) ? u.replace(/-g\.(\w+)$/, '-m.$1') : u; } // la miniatura del almacén, como en el catálogo
  function sinFoto() { return '<span class="qi-foto"></span>'; }
  function svg(x) { return QR.svg(enlace(x, BASE), { margen: 4, nombre: 'QR de ' + x.id }); }
  function elegidas() { return aImprimir(todas, filtro, marcadas); }
  function pedir(fn, args) { return UG.seccion(['catalogo_telas', 'telas_enlaces'], { fn: fn, args: args }, 'nucleo_telas-plataforma'); }

  function cabecera(volver, titulo, nota) { return volver + '<h1>' + esc(titulo) + '</h1><p class="qi-nota">' + esc(nota) + '</p>'; }
  var A_PERFIL = '<a class="qi-volver" href="../?s=perfil">‹ Perfil</a>';
  function aviso(error, nota, boton) {
    $('qi').innerHTML = cabecera(A_PERFIL, 'QR para imprimir', '') + (error ? '<p class="qi-error">' + esc(error) + '</p>' : '') + '<p class="qi-nota">' + esc(nota) + '</p><p>' + boton + '</p>';
  }

  function cargar() {
    $('qi').innerHTML = '<p class="qi-nota">Cargando tus telas…</p>';
    return Promise.all([pedir('catalogo_telas', [{}]), pedir('telas_enlaces', [{}]), pedir('tablasLeer', [['TELAS']])]).then(function (r) {
      var t = r[2].tablas.TELAS, id = t.cols.indexOf('ID'), p = t.cols.indexOf('PORTFOLIO'), de = {};
      t.filas.forEach(function (f) { de[f[id]] = f[p]; });
      todas = filas(r[0].telas, r[1], de);
      marcadas = {}; todas.forEach(function (x) { marcadas[x.id] = 1; });
      lista();
    }).catch(function (e) {
      aviso('No se han podido cargar tus telas.', e.message, '<button class="qi-btn" type="button" data-otra>Volver a probar</button>');
    });
  }

  function opciones(vs, elegido) { return vs.map(function (v) { return '<option value="' + esc(v[0]) + '"' + (v[0] === elegido ? ' selected' : '') + '>' + esc(v[1]) + '</option>'; }).join(''); }
  function igual(v) { return [v, v]; }

  function lista() {
    $('qi-hojas').hidden = true;
    if (!todas.length) return aviso('', 'Todavía no hay telas en tu catálogo. Añádelas en Mis telas y vuelve.', '<a class="qi-btn" href="../?s=telas">Abrir Mis telas</a>');
    var ps = unicos([].concat.apply([], todas.map(function (x) { return x.portfolios; })));
    $('qi').innerHTML = cabecera(A_PERFIL, 'QR para imprimir', 'Cada QR abre la ficha de ese color, sin costes ni proveedor. No cambian nunca: los que ya has impreso siguen valiendo.') +
      '<div class="qi-filtros"><select data-f="tecnica" aria-label="Técnica">' + opciones([['', 'Todas las técnicas']].concat(unicos(todas.map(function (x) { return x.tecnica; })).map(igual)), filtro.tecnica) + '</select>' +
      (ps.length ? '<select data-f="portfolio" aria-label="Portfolio">' + opciones([['', 'Todos los portfolios']].concat(ps.map(igual), [['-', 'Sin portfolio']]), filtro.portfolio) + '</select>' : '') +
      '<input data-f="texto" type="search" autocomplete="off" placeholder="Buscar color, diseño o código" aria-label="Buscar" value="' + esc(filtro.texto) + '"></div>' +
      '<div class="qi-lista" id="qi-lista"></div><div class="qi-pie"><div class="qi-cuantas" id="qi-cuantas" role="status"></div>' +
      '<button class="qi-btn" type="button" data-hoja>Imprimir hoja</button><button class="qi-btn qi-accion" type="button" data-bajar>Descargar QR</button></div>';
    pintarFilas();
  }
  function pintarFilas() {
    var v = filtrar(todas, filtro);
    $('qi-lista').innerHTML = !v.length ? '<p class="qi-vacio">Ninguna tela con esos filtros.</p>' :
      '<label class="qi-fila qi-todas"><input type="checkbox" data-todas><span>' + (v.length === todas.length ? 'Todas (' + v.length + ')' : v.length === 1 ? 'La de esta lista' : 'Las ' + v.length + ' de esta lista') + '</span></label>' +
      v.map(function (x) {
        return '<label class="qi-fila"><input type="checkbox" data-id="' + esc(x.id) + '"' + (marcadas[x.id] ? ' checked' : '') + '>' +
          (x.foto ? '<img class="qi-foto" src="' + esc(mini(x.foto)) + '" alt="" loading="lazy" referrerpolicy="no-referrer">' : sinFoto()) +
          '<span><b>' + esc(x.titulo) + '</b>' + (x.color ? '<small>' + esc(x.color) + '</small>' : '') + (x.foto ? '' : '<small class="qi-falta">' + (x.color ? ' · ' : '') + 'Sin foto</small>') + '</span>' +
          '<small>' + esc(x.id) + '</small><small class="qi-tecnica">' + esc(x.tecnica) + '</small></label>';
      }).join('');
    cuenta();
  }
  function cuenta() {
    var es = elegidas(), n = es.length, v = filtrar(todas, filtro), tapadas = Object.keys(marcadas).length - n, sf = es.filter(function (x) { return !x.foto; }).length, nh = hojas(es, mm).length;
    var t = $('qi-lista').querySelector('[data-todas]');
    if (t) { t.checked = n === v.length; t.indeterminate = n > 0 && n < v.length; }
    $('qi-cuantas').innerHTML = '<b>' + (n === 1 ? '1 tela marcada' : n + ' telas marcadas') + '</b><span>' + (!n && !tapadas ? 'Marca las que van en el catálogo' :
      [tapadas ? (tapadas === 1 ? 'Otra marcada no está en esta lista y no sale' : 'Otras ' + tapadas + ' marcadas no están en esta lista y no salen') : '', sf ? sf + ' sin foto: pónsela antes en Mis telas' : ''].filter(Boolean).join('. ') || (nh === 1 ? 'Caben en 1 hoja' : 'Son ' + nh + ' hojas')) + '</span>';
    [].forEach.call(document.querySelectorAll('[data-hoja], [data-bajar]'), function (b) { b.disabled = !n; });
  }

  /* --- la hoja --- */
  function verHoja() {
    var es = elegidas(), hs = hojas(es, mm), t = TAMANOS[mm];
    $('qi').innerHTML = cabecera('<button class="qi-volver" type="button" data-lista>‹ Elegir telas</button>', hs.length === 1 ? '1 hoja de etiquetas' : hs.length + ' hojas de etiquetas',
      (es.length === 1 ? '1 tela. ' : es.length + ' telas. ') + 'Al imprimir, elige A4 y tamaño real (100 %). Prueba primero una hoja y lee un QR con el móvil antes de imprimir el resto.') +
      '<div class="qi-mandos"><span>Tamaño del QR</span>' + Object.keys(TAMANOS).map(function (k) { return '<button type="button" data-mm="' + k + '" aria-pressed="' + (+k === mm) + '">' + String(k / 10).replace('.', ',') + ' cm</button>'; }).join('') +
      '<button class="qi-accion" type="button" data-imprimir>Imprimir</button></div>';
    var c = $('qi-hojas');
    c.hidden = false; c.style.cssText = '--ancho:' + t[0] + 'mm;--alto:' + t[1] + 'mm;--qr:' + mm + 'mm';
    c.innerHTML = hs.map(function (h) {
      return '<section class="qi-hoja">' + h.map(function (x) {
        return '<div class="qi-et">' + svg(x) + (x.color ? '<b>' + esc(x.titulo) + '</b><span>' + esc(corto(x.color)) + '</span>' : '<span class="qi-dos">' + esc(x.titulo) + '</span>') + (x.titulo === x.id ? '' : '<span>' + esc(x.id) + '</span>') + '</div>';
      }).join('') + '</section>';
    }).join('');
  }

  /* --- las imágenes --- */
  function png(x) {
    var m = QR.matriz(enlace(x, BASE)), n = m.length + 8, lado = Math.ceil(1200 / n), c = document.createElement('canvas'), g = c.getContext('2d');
    c.width = c.height = n * lado;
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#000';
    m.forEach(function (f, i) { f.forEach(function (negro, j) { if (negro) g.fillRect((j + 4) * lado, (i + 4) * lado, lado, lado); }); });
    return new Promise(function (si, no) { c.toBlob(function (b) { if (b) si(b.arrayBuffer()); else no(new Error('Este navegador no ha podido hacer la imagen de ' + x.id + '.')); }, 'image/png'); });
  }
  function descargar(b) {
    var es = elegidas(), as = [], antes = b.textContent;
    b.disabled = true; b.textContent = 'Preparando…';
    es.reduce(function (p, x) {
      return p.then(function () { return png(x); }).then(function (d) {
        as.push({ nombre: archivo(x.id) + '.svg', datos: new TextEncoder().encode(svg(x)) }, { nombre: archivo(x.id) + '.png', datos: new Uint8Array(d) });
      });
    }, Promise.resolve()).then(function () {
      var u = URL.createObjectURL(new Blob([zip(as)], { type: 'application/zip' })), a = document.createElement('a');
      a.href = u; a.download = 'QR telas.zip'; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(u); }, 60000);
      return (es.length === 1 ? 'Descargado 1 QR' : 'Descargados ' + es.length + ' QR') + ' en «QR telas.zip»: en SVG para imprenta y en PNG para Canva o Word.';
    }).catch(function (e) { return 'No se han podido descargar. ' + e.message; }).then(function (que) {
      b.disabled = false; b.textContent = antes;
      if ($('qi-cuantas')) $('qi-cuantas').querySelector('span').textContent = que;
    });
  }

  $('qi').addEventListener('input', function (e) { var f = e.target.getAttribute('data-f'); if (f) { filtro[f] = e.target.value; pintarFilas(); } });
  $('qi').addEventListener('change', function (e) {
    var id = e.target.getAttribute('data-id'), todo = e.target.hasAttribute('data-todas'), si = e.target.checked;
    if (!id && !todo) return;
    (todo ? filtrar(todas, filtro).map(function (x) { return x.id; }) : [id]).forEach(function (i) { if (si) marcadas[i] = 1; else delete marcadas[i]; });
    if (todo) [].forEach.call($('qi-lista').querySelectorAll('[data-id]'), function (c) { c.checked = si; });
    cuenta();
  });
  $('qi').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-otra')) cargar();
    else if (b.hasAttribute('data-entrar')) UG.entrar().then(cargar, function (x) { entrar(x.message); });
    else if (b.hasAttribute('data-hoja')) { verHoja(); scrollTo(0, 0); }
    else if (b.hasAttribute('data-lista')) { lista(); scrollTo(0, 0); }
    else if (b.hasAttribute('data-mm')) { mm = +b.getAttribute('data-mm'); verHoja(); $('qi').querySelector('[data-mm="' + mm + '"]').focus(); }
    else if (b.hasAttribute('data-imprimir')) print();
    else if (b.hasAttribute('data-bajar')) descargar(b);
  });
  // Una foto que no carga (borrada, sin conexión): su hueco.
  document.addEventListener('error', function (e) { if (e.target && e.target.classList && e.target.classList.contains('qi-foto')) e.target.outerHTML = sinFoto(); }, true);

  /** Sin sesión: se entra en la app (en local, el selector de personas), como en el catálogo. */
  function entrar(error) {
    aviso(error, UG.sesionLocal ? 'Entra para ver tus telas.' : 'Entra en la app de Telas y vuelve a abrir los QR desde Perfil.', UG.sesionLocal ? '<button class="qi-btn qi-accion" type="button" data-entrar>Entrar</button>' : '<a class="qi-btn qi-accion" href="../">Abrir Telas</a>');
  }
  if (UG.llave() || UG.tieneSesion()) cargar(); else entrar('');
})();
