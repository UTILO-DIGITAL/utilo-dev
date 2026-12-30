/*
 * Catálogo de Marta para enseñar a una marca · T0686 · clientes/telas/modulos/catalogo de utilo-apps
 *
 * Página aparte de su app (decidido con Javi, 20/11/2026): sin menú, sin otras marcas ni nada
 * confidencial. Lo que pinta es lo que manda el motor (catalogoTelas), que ya escoge campo a campo lo que puede ver una
 * marca: aquí no se quita nada porque no llega nada que quitar.
 * - Entra con su Google como en la app: la misma clave («telas»), así que si ya ha entrado en la app de este navegador no
 *   pide nada. Si no, un botón «Entrar con Google».
 * - Filtros por técnica, buscador (color, código, composición, uso) y, al tocar una tela, su ficha con los otros colores
 *   del mismo diseño.
 * - T1019 · La misma página en la app sobre Supabase (telas/plataforma/catalogo/, con nucleo/acceso-supabase.js): lo pide a
 *   la base (catalogo_telas, que da lo mismo que catalogoTelas) con la sesión de la app. Sin sesión, a entrar en la app.
 *   Sin manejadores en línea, «onerror» (la CSP de la plataforma no los deja): la foto que no carga la cambia un solo escuchador.
 * - T0793 · La reunión con el iPad: la misma página en el iPad del cliente (telas/plataforma/reunion/, KANBAN.reunion: no
 *   carga sola, se la da reunion.js con CATALOGO.poner) y en el Mac de Marta con su panel (reunion-marta.js). Avisa de lo que
 *   se hace a quien escuche (CATALOGO.oir: filtro, busca, abre, cierra) y deja poner algo bajo el título de la ficha
 *   (CATALOGO.extraFicha). Abrir otro color con la ficha abierta cierra la anterior (cuenta su rato).
 * - T0805 · «En ambientes»: en la ficha, bajo el nombre, la tela pintada al momento en 4 productos (el de su «Simular con»
 *   primero) y «Verla en los 15 productos», con la vista de Mis telas (../ambientes/ambientes.js) sin «− / +». Solo con
 *   una foto que se deja pintar (la del almacén o «data:»; la miniatura de Drive, no: no sale el bloque).
 * - T0801 · En castellano y en inglés (idioma.js, «ES | EN» en la cabecera): cada texto pasa por t() y lo que escribe Marta
 *   (color, técnica, composición, uso) por I.color, I.tecnica… En inglés se busca en inglés y, si no hay nada, en castellano.
 *   Lo que se cuenta a la reunión (la técnica que filtra) va siempre en castellano: lo lee Marta.
 * - T0788 · Una foto por diseño (no por color): la portada que elige Marta en la ficha de Mis telas (../portada/portada.js)
 *   o, si no ha elegido, el primer color con foto. Al buscar un color que no es la portada sale la foto de ese color, con su
 *   nombre. En la ficha, todos sus colores bajo el nombre. Los
 *   avisos a la reunión siguen siendo por color: abrir un diseño es abrir el color que enseña su tarjeta.
 * - T0789 · El título es el nombre del diseño; sin él, su color (un código no le dice nada a una marca). Una block print sin
 *   composición propia se estampa sobre la tela que elija la marca: su ficha dice entre qué anchos y pesos va y, debajo, «Sobre
 *   qué tela se estampa», con cada tela base (Ajustes › «Telas base del block print»), su ancho, su peso y para qué aguanta.
 * - T1151 · Filtros por técnica, color y dibujo (T0799), en una línea: cada uno abre su lista, con cuántos diseños hay en cada
 *   opción según lo demás que esté puesto (a 0, apagada), y se juntan. Al filtrar por color, el diseño sale en el color que lo
 *   tiene de principal. El buscador entiende la familia («azul» encuentra «tinta») y el dibujo. Sin colores ni dibujos en los
 *   datos (la app del Excel), solo la técnica. En el iPad la ficha va a toda la pantalla (reunion.css), y CATALOGO.sello pone el
 *   corazón de «Me gusta» en las fotos.
 * Las funciones de cálculo (filtrar, agrupar, grupos, basesDe, filasFicha, enAmbientes) se exportan para las pruebas en node (probar-catalogo.js).
 */
(function () {
  'use strict';

  var I = typeof window !== 'undefined' && typeof document !== 'undefined' ? window.TELAS_IDIOMA : require('./idioma.js'); // T0801
  var t_ = I.t;

  var sinAcentos = I.sinAcentos; // la única copia de esta página (T0736)
  function texto(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  /** «1120» → «1.120»; lo que no es un número, tal cual. */
  function miles(v) {
    if (I.actual() === 'en') return I.numero(v);
    var s = String(v == null ? '' : v).trim();
    return /^\d{4,}$/.test(s) ? s.replace(/\B(?=(\d{3})+(?!\d))/g, '.') : s;
  }

  /** T1129 · La composición, si puede ser: con más de 100 % o con un negativo es un dato mal escrito y a una marca no se le
   *  enseña ('' : la fila no sale). Medio punto de más es del redondeo. */
  function composicionDe(s) {
    var ps = (String(s == null ? '' : s).match(/-?\d+(?:[.,]\d+)?(?=\s*%)/g) || []).map(function (x) { return parseFloat(x.replace(',', '.')); });
    var mal = ps.some(function (p) { return p <= 0; }) || ps.reduce(function (a, p) { return a + p; }, 0) > 100.5;
    return mal ? '' : I.composicion(s);
  }

  /** Lo buscable de una tela en inglés, una vez por tela: « ecru fine stripes in navy … ». */
  var enIngles = {};
  function llano(s) { return ' ' + sinAcentos(s).replace(/gray/g, 'grey').replace(/[^a-z0-9]+/g, ' ').trim(); }
  function buscable(t) {
    var clave = [t.id, t.color, t.nombre, t.tecnica, t.composicion, t.uso, t.dibujo].concat(t.familias || []).join('|');
    return enIngles[clave] || (enIngles[clave] = llano([t.id, I.color(t.color), t.nombre, I.tecnica(t.tecnica), I.composicion(t.composicion), I.cosas(t.uso), nombreDibujo(t.dibujo)]
      .concat((t.familias || []).map(nombreColor)).join(' ')));
  }
  /** T1151 · Una familia de color o un dibujo, en el idioma puesto. Los de Marta se pueden cambiar en Ajustes: uno nuevo, con el vocabulario. */
  function nombreColor(n) { return I.TEXTOS.hasOwnProperty(n) ? t_(n) : I.color(n); }
  function nombreDibujo(n) { return I.TEXTOS.hasOwnProperty(n) ? t_(n) : I.cosas(n || ''); }

  /** Las telas de esa técnica («Todas»: todas) que tienen lo buscado en su color, código, nombre del diseño, técnica, composición o uso:
   *  todas sus palabras, en cualquier orden (T1129). En inglés, por el principio de cada palabra («red» no es «embroidered»); si no hay
   *  ninguna, como en castellano. T1151 · «mas»: { color: una familia, dibujo }, vacíos si no se filtra por ellos; también se
   *  busca en la familia y el dibujo. */
  function filtrar(telas, tecnica, buscado, mas) {
    var m = mas || {};
    telas = (telas || []).filter(function (t) {
      return (!tecnica || tecnica === 'Todas' || t.tecnica === tecnica) && (!m.color || (t.familias || []).indexOf(m.color) >= 0) && (!m.dibujo || t.dibujo === m.dibujo);
    });
    var q = sinAcentos(String(buscado || '').trim());
    if (q && I.actual() === 'en') {
      var qe = llano(q).split(' ').filter(Boolean), en = telas.filter(function (t) {
        return qe.length && qe.every(function (p) { return buscable(t).indexOf(' ' + p) >= 0; });
      });
      if (en.length) return en;
    }
    var ps = q.split(/[\s,;]+(?!\d)|\s+/).filter(Boolean);
    if (!ps.length) return telas;
    return telas.filter(function (t) {
      var x = sinAcentos([t.id, t.color, t.nombre, t.tecnica, t.composicion, t.uso, t.dibujo].concat(t.familias || []).join(' '));
      return ps.every(function (p) { return x.indexOf(p) >= 0; });
    });
  }

  /** T0788 · Los colores del diseño de una tela (sin diseño, solo ella), en su orden. */
  function coloresDe(telas, t) { return t.diseno ? (telas || []).filter(function (x) { return x.diseno === t.diseno; }) : [t]; }
  /** T0788 · El color que enseña un diseño: su portada; sin ella o sin foto, el primero con foto; sin fotos, el primero. */
  function cara(colores) {
    return colores.filter(function (t) { return t.portada && t.foto; })[0] || colores.filter(function (t) { return t.foto; })[0] || colores[0];
  }
  /** T0788 · Una tarjeta por diseño de las telas que se ven: [{ tela: la que se enseña, colores: cuántos tiene, otro: si no
   *  es su portada }]. Si la portada no está entre las vistas (se busca otro color), el primero con foto de las que están. T1151 · «familia»: el color por el que se filtra; sale el
   *  que lo tiene de principal, antes que uno que solo lo lleva de segundo. */
  function agrupar(telas, vistas, familia) {
    var por = {}, orden = [];
    (vistas || []).forEach(function (t) {
      var k = t.diseno ? 'd:' + t.diseno : 't:' + t.id;
      if (!por[k]) { por[k] = []; orden.push(k); }
      por[k].push(t);
    });
    return orden.map(function (k) {
      var todos = coloresDe(telas, por[k][0]), c = cara(todos);
      var de = familia ? por[k].filter(function (t) { return (t.familias || [])[0] === familia; }) : [];
      if (!de.length) de = por[k];
      var esta = de.indexOf(c) >= 0;
      return { tela: esta ? c : cara(de), colores: todos.length, otro: !esta };
    });
  }
  /** El título de una tela: el nombre de su diseño (T0788); sin él, su color (T0789) y, si tampoco tiene, su código. */
  function titulo(t) { return (t.diseno && t.nombre) || I.color(t.color) || t.diseno || t.id; }

  /** Las telas agrupadas por técnica, en el orden de sus técnicas; las que no tienen técnica, al final en «Otras». */
  function grupos(tecnicas, telas) {
    var out = (tecnicas || []).map(function (n) { return { tecnica: n, telas: telas.filter(function (t) { return t.tecnica === n; }) }; });
    var otras = telas.filter(function (t) { return (tecnicas || []).indexOf(t.tecnica) < 0; });
    if (otras.length) out.push({ tecnica: 'Otras', telas: otras });
    return out.filter(function (g) { return g.telas.length; });
  }

  function ancho(t) { return t.ancho ? I.numero(String(t.ancho).replace(/\s*cm$/i, '')) + ' cm' : ''; }
  /** El rapport viene escrito de la base: «32,5 × 32,5 cm», «18 cm de ancho» o «64 cm de largo». */
  function rapport(r) {
    var m = /^(.*) cm de (ancho|largo)$/.exec(r || '');
    return m ? t_('{n} cm de ' + m[2], { n: I.numero(m[1]) }) : I.numero(r || '');
  }

  /* ---------- T0789 · Las telas base del block print ---------- */

  function unir(l, enlace) { return l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' ' + enlace + ' ' + l[l.length - 1]; }
  function minus(s) { return s.charAt(0).toLowerCase() + s.slice(1); }
  function mayus(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  /** Los números de un texto: «112 o 127» → [112, 127]; «200–360» → [200, 360]. */
  function numeros(s) { return (String(s == null ? '' : s).match(/\d+(?:[.,]\d+)?/g) || []).map(function (x) { return parseFloat(x.replace(',', '.')); }); }
  /** «147» o «De 112 a 147», entre el menor y el mayor; '' si no hay ninguno. */
  function entre(ns, unidad) {
    if (!ns.length) return '';
    var a = Math.min.apply(null, ns), b = Math.max.apply(null, ns), v = function (n) { return miles(String(n).replace('.', ',')); };
    return a === b ? v(a) + ' ' + unidad : t_('De {a} a {b} ' + unidad + ', según la base', { a: v(a), b: v(b) });
  }
  // Lo que escribe Marta en «Para» y con qué productos de su tabla de gramajes se mide.
  var USOS = [[/^cojin/, /cojin/], [/^pantalla/, /pantalla/], [/^(cortina|estor)/, /cortina/], [/^mantel/, /mesa|mantel/], [/^colcha|^ropa de cama/, /colcha/],
    [/^cabecero/, /cabecero/], [/^butaca/, /butaca/], [/^puf/, /puf/], [/^tapiceria/, /cabecero|butaca|puf/]];
  /** Los productos que miden un uso; [] si ninguno. */
  function medidas(uso, productos) {
    var u = sinAcentos(uso), x = USOS.filter(function (y) { return y[0].test(u); })[0];
    return x ? productos.filter(function (p) { return x[1].test(sinAcentos(p.nombre)); }) : [];
  }
  /** Para qué sirve una base, por su peso: de los usos del diseño, los que aguanta (uno que no se mide con la tabla, sale); si
   *  no aguanta ninguno, por qué; sin usos escritos, los productos de la tabla que admiten ese peso. */
  function paraBase(uso, base, productos) {
    var cabe = function (p) { return base.hasta >= p.desde && base.desde <= p.hasta; };
    var usos = String(uso || '').split(/\s*[,;·]\s*|\s+y\s+/).map(function (x) { return x.trim(); }).filter(Boolean);
    var lista = usos.length ? usos.filter(function (u) { var m = medidas(u, productos); return !m.length || m.some(cabe); })
      : productos.filter(cabe).map(function (p) { return p.nombre; });
    if (lista.length) return I.cosas(mayus(unir(lista.map(minus), 'y')));
    if (!usos.length) return '';
    var falta = usos.every(function (u) { return medidas(u, productos).every(function (p) { return base.hasta < p.desde; }); });
    return t_(falta ? 'Poco peso para {uso}' : 'Demasiado peso para {uso}', { uso: minus(I.cosas(unir(usos.map(minus), 'y'))) });
  }
  /** Las telas base sobre las que se puede estampar una block print: [{ nombre, composicion, ancho, peso, para }]. Ninguna si es de
   *  otra técnica o si el diseño ya dice su composición o un solo peso (es esa tela y no se elige). El ancho propio manda. */
  function basesDe(t, bases) {
    if (!bases || !bases.tecnica || t.tecnica !== bases.tecnica || t.composicion || numeros(t.gsm).length === 1) return [];
    return (bases.lista || []).map(function (b) {
      return { nombre: I.cosas(b.nombre), composicion: /^\d/.test(b.composicion || '') ? composicionDe(b.composicion) : I.cosas(b.composicion || ''),
        ancho: t.ancho ? ancho(t) : b.ancho ? ancho(b).replace(/ o /, ' ' + t_('o') + ' ') : '',
        peso: b.desde === b.hasta ? miles(b.desde) + ' g/m²' : miles(b.desde) + '–' + miles(b.hasta) + ' g/m²',
        para: paraBase(t.uso, b, bases.productos || []) };
    });
  }
  /** «A elegir: lino, algodón o viscolino»: de qué son las bases, sin repetir («Lona de algodón», algodón; «Lino grueso», lino). */
  function aElegir(lista) {
    var ms = [];
    lista.forEach(function (b) {
      var n = String(b.nombre).trim(), m = minus(I.cosas(/ de /.test(n) ? n.split(' de ').pop() : n.split(' ')[0]));
      if (ms.indexOf(m) < 0) ms.push(m);
    });
    return ms.length > 1 ? t_('A elegir: {lista}', { lista: unir(ms, t_('o')) }) : mayus(ms[0] || '');
  }

  /** Las filas de la ficha: [[título, valor]], solo las que tienen algo. Con telas base (bases, lo que manda la base), la
   *  composición a elegir, entre qué ancho y peso va y el rapport aunque falte. */
  function filasFicha(t, bases) {
    var conBases = basesDe(t, bases).length > 0, lista = conBases ? bases.lista : [];
    var de = function (f) { return lista.reduce(function (l, b) { return l.concat(f(b)); }, []); };
    var peso = [t.gsm ? miles(t.gsm) + ' g/m²' : '', t.glm ? t_('{n} g por metro', { n: miles(t.glm) }) : ''].filter(Boolean).join(' · ');
    return [
      [t_('Composición'), conBases ? aElegir(lista) : composicionDe(t.composicion)],
      [t_('Hilo del bordado'), I.cosas(t.hilo)],
      [t_('Ancho'), ancho(t) || entre(de(function (b) { return numeros(b.ancho); }), 'cm')],
      [t_('Peso'), conBases ? entre(t.gsm ? numeros(t.gsm) : de(function (b) { return [b.desde, b.hasta]; }), 'g/m²') : peso],
      [t_('Rapport'), rapport(t.rapport) || (conBases ? '—' : '')],
      [t_('Resistencia'), t.martindale ? t_('{n} ciclos Martindale', { n: miles(t.martindale) }) : ''],
      [t_('Para'), I.cosas(t.uso)],
      [t_('Cuidado'), t_(t.cuidado || '')],
      [t_('Certificado'), t.oekoTex ? 'OEKO-TEX' : '']
    ].filter(function (f) { return f[1]; });
  }

  /** Lo de debajo del color en la tarjeta: «52 % poliéster · 48 % algodón · 137 cm». */
  function lineaTarjeta(t) {
    return [composicionDe(t.composicion), ancho(t)].filter(Boolean).join(' · ');
  }

  /** T0773 · La miniatura (640 px) de una foto del almacén de Supabase («…-g.jpg» → «…-m.jpg»), para la rejilla y los
   *  colores del diseño; la grande, en la ficha. Una foto de Drive o «data:», tal cual. */
  function mini(url) {
    var u = String(url || '');
    return /\/storage\/v1\/object\/public\/[\w-]+\/[\w\/-]+-g\.(?:jpe?g|png|webp)$/i.test(u) ? u.replace(/-g\.(\w+)$/, '-m.$1') : u;
  }

  /** T0805 · Si la tela se puede pintar en sus ambientes: { cm: el ancho de su rapport («32,5 × 32,5 cm» → 32,5; sin
   *  ancho, 0 y la vista la cuenta como 30 cm), simular: su producto } o null (sin foto o con la miniatura de Drive, que
   *  no deja leer sus píxeles). */
  function enAmbientes(t) {
    var f = String((t && t.foto) || '');
    if (!/^data:image\//i.test(f) && !/\/storage\/v1\/object\/public\/fotos\/telas\/[\w-]+\.(?:jpe?g|png|webp)$/i.test(f)) return null;
    var r = String(t.rapport || ''), m = /de largo/.test(r) ? null : /^\s*(\d+(?:[.,]\d+)?)/.exec(r), n = m ? parseFloat(m[1].replace(',', '.')) : 0;
    return { cm: isFinite(n) && n > 0 ? n : 0, simular: String(t.simular || '') };
  }

  var CAT = { filtrar: filtrar, agrupar: agrupar, cara: cara, titulo: titulo, grupos: grupos, basesDe: basesDe, filasFicha: filasFicha, lineaTarjeta: lineaTarjeta, mini: mini, enAmbientes: enAmbientes };
  if (typeof window === 'undefined' || typeof document === 'undefined') { if (typeof module !== 'undefined') module.exports = CAT; return; }

  window.TELAS_CATALOGO = CAT; // T0806: la ficha pública de una tela (../plataforma/tela/) usa estas cuentas, sin la página del catálogo
  if (!document.getElementById('ca-principal')) return;

  /* ======================= la página ======================= */

  var C = window.KANBAN || {};
  var $ = function (id) { return document.getElementById(id); };
  var datos = null, filtros = sinFiltros(), menu = '', buscado = '', abierta = '', abiertaVia = '', volverA = null;
  var oyentes = [], extra = null; // T0793
  var sello = null; // T1151: (id de la tela) → cómo se dice que está marcada, o ''
  function sinFiltros() { return { tecnica: 'Todas', color: '', dibujo: '' }; }
  var quitarPaso = null; // T1129: con la ficha abierta, atrás la cierra y no se va del catálogo
  function avisar(ev, x) { oyentes.forEach(function (f) { try { f(ev, x); } catch (e) { if (window.console) console.error(e); } }); }
  var UG = window.UG || {};
  var SB = !!UG.supabase; // T1019: la app sobre Supabase

  function foto(t, alt, pequena) {
    // Si la foto no carga (borrada en Drive, sin permiso, sin conexión), «Sin foto» en lugar del hueco.
    return t.foto ? '<img src="' + texto(pequena ? mini(t.foto) : t.foto) + '" alt="' + texto(alt || '') + '" loading="lazy" referrerpolicy="no-referrer">' : '<span class="ca-sin">' + texto(t_('Sin foto')) + '</span>';
  }

  function nombreTecnica(n) { return n === 'Todas' || n === 'Otras' ? t_(n) : I.tecnica(n); }
  /** Las telas que se ven con esos filtros y lo buscado. */
  function vistasCon(f) { return filtrar(datos.telas, f.tecnica, buscado, f); }
  /** T1151 · Los filtros: [clave, nombre, lo que quita el filtro, opciones, cómo se dice cada una]. Los que no tienen opciones, fuera. */
  function losFiltros() {
    return [
      ['tecnica', t_('Técnica'), t_('Todas'), datos.tecnicas, nombreTecnica],
      ['color', t_('Color'), t_('Todos'), datos.colores.map(function (c) { return c.nombre; }), nombreColor],
      ['dibujo', t_('Dibujo'), t_('Todos'), datos.dibujos, nombreDibujo]
    ].filter(function (f) { return f[3].length; });
  }
  function nada(k) { return k === 'tecnica' ? 'Todas' : ''; }
  function punto(k, n) {
    var c = k === 'color' && datos.colores.filter(function (x) { return x.nombre === n; })[0];
    return c && /^#[0-9a-f]{3,8}$/i.test(c.hex || '') ? '<span class="ca-punto" style="background:' + c.hex + '"></span>' : '';
  }
  function pintarFiltros() {
    var caja = $('ca-filtros'), foco = caja.contains(document.activeElement) ? document.activeElement.getAttribute('data-k') : '';
    caja.innerHTML = losFiltros().map(function (f) {
      var k = f[0], puesto = filtros[k] !== nada(k), abierto = menu === k;
      return '<span class="ca-fil" role="group" aria-label="' + texto(f[1]) + '"><button class="ca-filtro" type="button" data-k="' + k + '" data-menu="' + k + '" aria-expanded="' + abierto + '" aria-pressed="' + puesto + '">' +
        punto(k, filtros[k]) + texto(puesto ? f[4](filtros[k]) : f[1]) + '</button>' + (!abierto ? '' : '<div class="ca-menu' + (f[3].length > 8 ? ' ca-dos' : '') + '">' +
        [nada(k)].concat(f[3]).map(function (o) {
          var con = Object.assign({}, filtros); con[k] = o;
          var n = agrupar(datos.telas, vistasCon(con)).length, esta = filtros[k] === o;
          return '<button class="ca-op" type="button" data-k="' + texto(k + ':' + o) + '" data-de="' + k + '" data-op="' + texto(o) + '" aria-pressed="' + esta + '"' + (n || esta || o === nada(k) ? '' : ' disabled') + '>' +
            punto(k, o) + '<span>' + texto(o === nada(k) ? f[2] : f[4](o)) + '</span><span class="ca-num">' + n + '</span></button>';
        }).join('') + '</div>') + '</span>';
    }).join('') + (hayFiltros() ? '<button class="ca-limpia" type="button" data-k="limpia" data-limpia>' + texto(t_('Quitar filtros')) + '</button>' : '');
    var b = foco && [].filter.call(caja.querySelectorAll('[data-k]'), function (x) { return x.getAttribute('data-k') === foco; })[0];
    if (b) b.focus({ preventScroll: true });
  }
  function hayFiltros() { return filtros.tecnica !== 'Todas' || !!filtros.color || !!filtros.dibujo; }
  function cerrarMenu() { if (menu) { menu = ''; pintarFiltros(); } }
  /** Pone un filtro y lo cuenta a la reunión: la técnica, por su nombre; los demás, «color:Azul» («color:» al quitarlo). */
  function filtrarPor(k, v) {
    if (filtros[k] === v) return;
    filtros[k] = v;
    avisar('filtro', k === 'tecnica' ? v : k + ':' + v);
  }

  function nColores(n) { return n === 1 ? t_('1 color') : t_('{n} colores', { n: n }); }
  /** T0788 · La tarjeta de un diseño: x, de agrupar(). */
  function tarjeta(x) {
    var t = x.tela, tit = titulo(t), color = t.diseno && t.nombre && x.otro ? I.color(t.color) : '', codigo = t.diseno || t.id;
    return '<button class="ca-tarjeta" type="button" data-id="' + texto(t.id) + '" aria-label="' + texto([tit, color, t.diseno ? nColores(x.colores) : t.id].filter(Boolean).join(', ')) + '">' +
      '<div class="ca-foto">' + foto(t, '', true) + '</div><div>' +
      '<p class="ca-color">' + texto(tit) + '</p>' +
      (color ? '<p class="ca-datos ca-otro">' + texto(color) + '</p>' : '') +
      (t.diseno ? '<p class="ca-datos">' + texto(nColores(x.colores)) + '</p>' : '') +
      (lineaTarjeta(t) ? '<p class="ca-datos">' + texto(lineaTarjeta(t)) + '</p>' : '') +
      (tit === codigo ? '' : '<p class="ca-datos ca-codigo">' + texto(codigo) + '</p>') + '</div></button>';
  }

  function pintar() {
    var p = $('ca-principal');
    if (!datos.telas.length) { p.innerHTML = '<p class="ca-nota">' + texto(t_('Todavía no hay telas en el catálogo.')) + '</p>'; return; }
    var vistas = vistasCon(filtros);
    if (!vistas.length) {
      p.innerHTML = '<p class="ca-nota">' + texto(hayFiltros() ? t_('Ninguna tela con todo eso a la vez.') : t_('Ninguna tela con «{q}». Prueba con otra palabra.', { q: buscado.trim() })) + '</p>';
      return;
    }
    var gs = grupos(datos.tecnicas, vistas).map(function (g) { return { tecnica: g.tecnica, disenos: agrupar(datos.telas, g.telas, filtros.color) }; });
    var n = gs.reduce(function (s, g) { return s + g.disenos.length; }, 0);
    p.innerHTML = '<p class="ca-nota">' + (n === 1 ? t_('1 diseño') : t_('{n} diseños', { n: n })) + '</p><div class="ca-grupos">' +
      gs.map(function (g) {
        return '<section class="ca-grupo" data-n="' + g.disenos.length + '"><h2>' + texto(nombreTecnica(g.tecnica)) + '</h2><div class="ca-rejilla">' + g.disenos.map(tarjeta).join('') + '</div></section>';
      }).join('') + '</div>';
    sellos();
  }

  var CORAZON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.3 4.6 13a4.7 4.7 0 0 1 6.6-6.7l.8.8.8-.8A4.7 4.7 0 0 1 19.4 13z"/></svg>';
  /** T1151 · El corazón en las fotos de lo marcado (en la tarjeta, si lo está alguno de sus colores), sin repintar nada más. */
  function sellos(donde) {
    if (!sello || !datos) return;
    [].forEach.call(document.querySelectorAll(typeof donde === 'string' ? donde : '#ca-principal .ca-tarjeta, #ca-ficha .ca-muestra'), function (b) {
      var id = b.getAttribute('data-id'), t = datos.telas.filter(function (x) { return x.id === id; })[0], hay = b.querySelector('.ca-sello');
      var dice = !t ? '' : b.classList.contains('ca-muestra') ? sello(id) : coloresDe(datos.telas, t).map(function (x) { return sello(x.id); }).filter(Boolean)[0];
      if (hay && !dice) hay.remove();
      if (dice && !hay) b.querySelector('.ca-foto, .ca-m-foto').insertAdjacentHTML('beforeend', '<span class="ca-sello">' + CORAZON + '</span>');
      if (!b.hasAttribute('data-dice')) b.setAttribute('data-dice', b.getAttribute('aria-label') || b.textContent);
      if (dice || b.classList.contains('ca-tarjeta')) b.setAttribute('aria-label', b.getAttribute('data-dice') + (dice ? ', ' + dice : '')); else b.removeAttribute('aria-label');
    });
  }

  /** Abre la ficha de una tela. «via»: '' (desde la rejilla), 'color' (desde otro color de la ficha), 'marta' (la propone Marta
   *  en el iPad) o 'vuelve' (a la que miraba, tras una propuesta). T1173 · «volver», { texto(), hacer() }: a dónde va el botón de
   *  cerrar, si no es al catálogo; al pasar a otro color, sigue. */
  function abrir(id, via, volver) {
    var t = datos.telas.filter(function (x) { return x.id === id; })[0]; if (!t) return;
    if (via === 'marta') cerrarAmbientes(); // T1094: la tapaba; al repintar la ficha en el Mac, no
    var desde = abierta;
    if (abierta && abierta !== id) avisar('cierra', { id: abierta });
    abierta = t.id; abiertaVia = via || '';
    if (via !== 'color') volverA = volver || null;
    avisar('abre', { id: id, via: via || '', desde: via === 'color' ? desde : '' });
    var hermanas = coloresDe(datos.telas, t), tit = titulo(t), col = I.color(t.color);
    var f = $('ca-ficha');
    f.innerHTML = '<div class="ca-arriba"><span class="ca-tecnica">' + texto(I.tecnica(t.tecnica)) + '</span><button class="ca-boton" type="button" data-cerrar>' + texto(volverA ? volverA.texto() : C.reunion ? t_('Volver al catálogo') : t_('Cerrar')) + '</button></div>' +
      '<div class="ca-foto">' + foto(t, I.color(t.color)) + '</div>' +
      '<div class="ca-lado"><div class="ca-tit"><div><h3 id="ca-ficha-titulo">' + texto(tit) + '</h3>' + (col && col !== tit ? '<p class="ca-del-color">' + texto(col) + '</p>' : '') + '<div class="ca-codigo">' + texto(t.id) + '</div></div>' +
      (extra ? extra(t, via || '') || '' : '') + '</div><div class="ca-a">' +
      (hermanas.length > 1 ? '<div class="ca-colores"><p>' + texto(nColores(hermanas.length)) + '</p><div class="ca-muestras">' + hermanas.map(function (h) {
        return '<button class="ca-muestra" type="button" data-id="' + texto(h.id) + '" aria-current="' + (h.id === t.id) + '"><span class="ca-m-foto">' +
          (h.foto ? '<img src="' + texto(mini(h.foto)) + '" alt="" referrerpolicy="no-referrer">' : texto(t_('Sin foto'))) + '</span><span>' + texto(I.color(h.color) || h.id) + '</span></button>';
      }).join('') + '</div></div>' : '') + bloqueAmbientes(t) +
      '</div><div><dl class="ca-tecnico">' + filasFicha(t, datos.bases).map(function (x) { return '<dt>' + texto(x[0]) + '</dt><dd>' + texto(x[1]) + '</dd>'; }).join('') + '</dl>' + bloqueBases(t) + '</div></div>';
    f.hidden = false; $('ca-velo').hidden = false; f.scrollTop = 0;
    sellos('#ca-ficha .ca-muestra');
    if (!quitarPaso && window.TELAS_ATRAS) quitarPaso = window.TELAS_ATRAS.poner(salir);
    f.querySelector('[data-cerrar]').focus({ preventScroll: true }); // T1173: Safari mueve la ficha hasta el botón un momento después, y al volver a una tela se perdía por dónde iba
    pintarMiniaturas(t);
  }

  /** T0789 · «Sobre qué tela se estampa»: cada base con su ancho, su peso, de qué es y para qué sirve. */
  function bloqueBases(t) {
    var bs = basesDe(t, datos.bases);
    return bs.length ? '<section class="ca-bases"><h4>' + texto(t_('Sobre qué tela se estampa')) + '</h4><p>' + texto(t_('El mismo diseño, en la base que elijas.')) + '</p><ul>' +
      bs.map(function (b) {
        return '<li><b>' + texto(b.nombre) + '</b><span>' + texto(b.ancho) + '</span><span>' + texto(b.peso) + '</span>' +
          (b.composicion ? '<p>' + texto(b.composicion) + '</p>' : '') + (b.para ? '<p>' + texto(b.para) + '</p>' : '') + '</li>';
      }).join('') + '</ul></section>' : '';
  }

  /* T0805 · «En ambientes»: 4 miniaturas y la vista con los 15 productos (../ambientes/ambientes.js, la de Mis telas). */
  var VISTA = function () { return window.NUCLEO_VISTAS && window.NUCLEO_VISTAS.ambientes; };
  // La vista quita tildes con la del núcleo (UN.plano, T0736), que esta página no carga: le presta la suya.
  window.UN = window.UN || { plano: sinAcentos };
  function bloqueAmbientes(t) {
    var a = enAmbientes(t), V = VISTA();
    if (!a || !V) return '';
    var K = V.calculos;
    return '<div class="ca-ambientes"><p>' + texto(t_('En ambientes')) + '</p><div class="ca-amb-tira">' + K.cuatro(K.productoDe(a.simular)).map(function (x) {
      return '<button class="ca-amb" type="button" data-amb="' + texto(x.id) + '" aria-label="' + texto(t_(x.mueble) + ', ' + t_(x.nombre)) + '"><canvas></canvas><span>' + texto(t_(x.mueble)) + '</span></button>';
    }).join('') + '</div><button class="ca-boton ca-amb-todos" type="button" data-amb-todos>' + texto(t_('Verla en los {n} productos', { n: K.PRODUCTOS })) + '</button></div>';
  }
  function pintarMiniaturas(t) {
    var a = enAmbientes(t), V = VISTA(), bs = [].slice.call($('ca-ficha').querySelectorAll('.ca-amb'));
    if (!a || !V) return;
    (function sig(i) {
      if (i >= bs.length || $('ca-ficha').hidden || abierta !== t.id) return;
      V.miniatura(bs[i].querySelector('canvas'), bs[i].getAttribute('data-amb'), t.foto, a.cm).then(function () { sig(i + 1); }, function () {
        // Si no se deja pintar (la foto ya no está, sin conexión), fuera el bloque: a la marca no se le enseña un error.
        var b = $('ca-ficha').querySelector('.ca-ambientes'); if (b) b.remove();
      });
    })(0);
  }
  function verAmbientes(t, id) {
    var a = enAmbientes(t), V = VISTA();
    if (!a || !V) return;
    // T1094 · En el iPad de la reunión, sin «Guardar imagen»: abre el menú de compartir, una salida del catálogo (T0794).
    V({ marca: true, t: t_, ambiente: id || '', codigo: t.id, guardar: !C.reunion,
      valor: function (c) { return c === 'COLOR' ? I.color(t.color) : c === 'ID_SIMULACION' ? a.simular : ''; },
      dato: function (c) { return c === 'ENLACE_FOTO' ? t.foto : c === 'ID_DISENO.RAPPORT_ANCHO' ? a.cm : ''; },
      imagen: function (u) { return u; },
      aviso: function () {} });
  }
  /** T1094 · La vista grande tapa toda la página: fuera si el cliente abre la que le propone Marta o se cierra la ficha (acaba la reunión). */
  function cerrarAmbientes() { var V = VISTA(); if (V && V.cerrar) V.cerrar(); }
  /** El cliente cierra la ficha: al catálogo o, si la abrió desde una propuesta, a lo que miraba (T1173). */
  function salir() { var v = volverA; cerrar(); if (v) v.hacer(); }
  function cerrar() {
    cerrarAmbientes();
    if (abierta) avisar('cierra', { id: abierta });
    abierta = ''; volverA = null;
    if (quitarPaso) { quitarPaso(); quitarPaso = null; }
    $('ca-ficha').hidden = true; $('ca-velo').hidden = true;
  }
  /** T0793 · Pinta un catálogo que llega de otro sitio (el iPad de la reunión). */
  function poner(r) {
    datos = { tecnicas: (r && r.tecnicas) || [], telas: (r && r.telas) || [], bases: (r && r.bases) || null,
      colores: (r && r.colores) || [], dibujos: (r && r.dibujos) || [] };
    $('ca-barra').hidden = !datos.telas.length;
    pintarFiltros(); pintar();
  }

  /** T1129 · Como recién abierto: sin búsqueda ni filtro y desde arriba (en el iPad, entre una reunión y otra). No se cuenta. */
  function limpiar() {
    filtros = sinFiltros(); menu = ''; buscado = ''; $('ca-buscar').value = '';
    if (datos) { pintarFiltros(); pintar(); }
    window.scrollTo(0, 0);
  }

  /** T1151 · Vuelve a buscar algo ya buscado (en el iPad, de «Lo último»), en todo el catálogo. */
  function buscar(q) {
    ['tecnica', 'color', 'dibujo'].forEach(function (k) { filtrarPor(k, nada(k)); });
    menu = ''; buscado = q; $('ca-buscar').value = q;
    pintarFiltros(); pintar(); avisar('busca', q);
  }

  function entrar(error) {
    if (C.reunion) return; // T0794: el iPad no tiene salida a la app (ni el botón «Abrir Telas»)
    $('ca-barra').hidden = true;
    // T1019: en la app sobre Supabase se entra con un código al correo, en la app (en local, el selector de personas).
    if (SB && !UG.sesionLocal) {
      $('ca-principal').innerHTML = '<div class="ca-entrar">' + (error ? '<p class="ca-error">' + texto(error) + '</p>' : '') +
        '<p>Entra en la app de Telas y vuelve a abrir el catálogo.</p><a class="ca-boton ca-principal-b" href="' + (/\/(plataforma|portal)\/catalogo\//.test(location.pathname) ? '../' : '../portal/') + '">Abrir Telas</a></div>';
      return;
    }
    $('ca-principal').innerHTML = '<div class="ca-entrar">' + (error ? '<p class="ca-error">' + texto(error) + '</p>' : '') +
      '<p>Entra con tu cuenta de Google para ver el catálogo.</p><button class="ca-boton ca-principal-b" type="button" id="ca-entrar">Entrar con Google</button></div>';
    $('ca-entrar').onclick = function () {
      this.disabled = true;
      UG.entrar().then(cargar, function (e) { entrar(e.message); });
    };
  }

  function cargar() {
    $('ca-principal').innerHTML = '<p class="ca-nota" data-t="Cargando el catálogo…">' + texto(t_('Cargando el catálogo…')) + '</p>';
    var pedir = SB ? { fn: 'catalogo_telas', args: [{}] } : { fn: 'catalogoTelas', args: [] };
    return UG.seccion(C.api, pedir, 'nucleo_' + (C.clave || 'telas')).then(function (r) {
      poner(r);
      avisar('cargado', datos);
    }, function (e) {
      var m = String(e.message || '');
      if (/caducad|google|entra /i.test(m)) return entrar(m);
      $('ca-barra').hidden = true;
      $('ca-principal').innerHTML = '<p class="ca-error">' + texto(t_('No se ha podido abrir el catálogo.')) + '</p><p class="ca-nota">' + texto(m) + '</p>';
    });
  }

  $('ca-filtros').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-menu')) { menu = menu === b.getAttribute('data-menu') ? '' : b.getAttribute('data-menu'); return pintarFiltros(); }
    var antes = menu;
    if (b.hasAttribute('data-limpia')) { ['tecnica', 'color', 'dibujo'].forEach(function (k) { filtrarPor(k, nada(k)); }); antes = losFiltros()[0][0]; }
    else filtrarPor(b.getAttribute('data-de'), b.getAttribute('data-op'));
    menu = ''; pintarFiltros(); pintar();
    var f = $('ca-filtros').querySelector('[data-menu="' + antes + '"]'); if (f) f.focus({ preventScroll: true });
  });
  document.addEventListener('click', function (e) { if (menu && !(e.composedPath ? e.composedPath() : []).some(function (x) { return x.id === 'ca-filtros'; })) cerrarMenu(); });
  $('ca-buscar').addEventListener('input', function (e) { buscado = e.target.value; menu = ''; pintarFiltros(); pintar(); avisar('busca', buscado); });
  $('ca-principal').addEventListener('click', function (e) { var b = e.target.closest('.ca-tarjeta'); if (b) abrir(b.getAttribute('data-id')); });
  $('ca-ficha').addEventListener('click', function (e) {
    if (e.target.closest('[data-cerrar]')) return salir();
    var t = datos.telas.filter(function (x) { return x.id === abierta; })[0], b = e.target.closest('[data-amb], [data-amb-todos]');
    if (b && t) return verAmbientes(t, b.getAttribute('data-amb'));
    var m = e.target.closest('.ca-muestra');
    if (m && m.getAttribute('data-id') !== abierta) abrir(m.getAttribute('data-id'), 'color');
  });
  $('ca-velo').addEventListener('click', salir);
  // Si una foto no carga (borrada, sin permiso, sin conexión): «Sin foto» en la tarjeta, la ficha y los colores.
  document.addEventListener('error', function (e) {
    var img = e.target;
    if (!img || img.tagName !== 'IMG') return;
    if (img.closest('.ca-muestra')) { img.outerHTML = texto(t_('Sin foto')); return; }
    img.outerHTML = '<span class="ca-sin">' + texto(t_('Sin foto')) + '</span>';
  }, true);
  document.addEventListener('keydown', function (e) { 
    if (e.key !== 'Escape') return;
    if (menu) { var k = menu; cerrarMenu(); $('ca-filtros').querySelector('[data-menu="' + k + '"]').focus(); } else if (!$('ca-ficha').hidden) { if (volverA) e.stopImmediatePropagation(); salir(); } // T1173: lo que vuelve a abrir no se cierra con la misma tecla
  });

  // T0793 · Para la reunión: el iPad (reunion.js) y el panel de Marta (reunion-marta.js).
  window.CATALOGO = {
    poner: poner,
    limpiar: limpiar,
    abrir: abrir,
    cerrar: cerrar,
    abierta: function () { return abierta; },
    volver: function () { return volverA; },
    datos: function () { return datos; },
    oir: function (f) { oyentes.push(f); },
    extraFicha: function (f) { extra = f; },
    buscar: buscar,
    /** T1151 · f(id de una tela): cómo se dice que está marcada («Me gusta») o ''. sellos() los pone al día. */
    sello: function (f) { sello = f; sellos(); },
    sellos: sellos,
    corazon: CORAZON,
    /** Vuelve a pintar la ficha abierta (cambia lo de extraFicha, p. ej. al empezar o acabar la reunión). */
    repintarFicha: function () { if (abierta && !$('ca-ficha').hidden) { var a = abierta, y = $('ca-ficha').scrollTop; abierta = ''; abrirSinAviso(a, abiertaVia, volverA); $('ca-ficha').scrollTop = y; } }
  };
  function abrirSinAviso(id, via, volver) { var o = oyentes; oyentes = []; abrir(id, via, volver); oyentes = o; }
  // T0801 · Al cambiar de idioma, lo que ya está pintado (sin contárselo a la reunión: no es mirar otra tela).
  I.oir(function () { if (datos) { pintarFiltros(); pintar(); window.CATALOGO.repintarFicha(); } });

  if (C.reunion) return; // el iPad: lo carga reunion.js con el código
  if (UG.llave && (UG.llave() || UG.tieneSesion())) cargar(); else entrar('');
})();
