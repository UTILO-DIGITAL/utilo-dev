/*
 * Hacer oferta · Telas (T0653, T0796; antes, «Calcular precio») · clientes/telas/modulos/precio de utilo-apps
 *
 * Marta elige marca y tela, pone los metros y la cotización del envío y ve lo que factura y lo que gana en todo el pedido,
 * poniendo lo que quiere ganar por metro o el precio, al lado de lo que esa marca paga hoy (su Comparativa).
 * - Lo que le cuesta: la tela en euros + el arancel de Ajustes (T0783) + el envío del pedido. Sin el envío, es el mismo
 *   cálculo que «Te cuesta con el arancel» de Mis telas y que «Te cuesta» de la Comparativa (la prueba compara los tres, T0728).
 *   Sin metros o sin envío no hay oferta: dice qué falta, nunca un precio a medias.
 * - Lo que gana va en euros, sin porcentajes (T0657; Marta, 19/11/2026: «Mi margen es precio de venta − (precio de coste +
 *   transporte). Por eso no quiero definir un %»). T0796 (punto 12 de Marta): si en el pedido gana menos del límite de Ajustes
 *   (100 €), avisa y dice con qué precio llega. Nunca impide nada.
 * - El envío va dentro del precio o aparte, como elija en cada oferta (T0796); al cambiar, lo que gana es lo mismo.
 * - Al elegir la marca salen las telas que le interesan, con los metros que apuntó en la reunión (INTERESES, T0795).
 * - T0659: junto a «Ganas», lo que suele ganar por metro, de sus facturas (solo para quien ve Economía).
 * - T0797 (punto 12 de Marta): varias telas en una oferta, con un solo envío y su total. Al copiarla para WhatsApp (o sin copiarla)
 *   se guarda con su número (OFERTAS, OF.1…, y sus telas en PROPUESTAS, por la función oferta_guardar de la base) y sale en
 *   «Guardadas», donde se busca por tela, marca o número. Un cambio de precio es otra oferta: la anterior se queda como estaba.
 *   Al elegir la marca, su última oferta y su último pedido; con cada tela, a cuánto se ha ofrecido a otras marcas.
 * - T0798 (punto 12 de Marta): el texto para la marca se ve entero, en español o en inglés (el idioma se recuerda por marca), con
 *   sus condiciones: pago, plazo y hasta cuándo vale, solo las rellenas. Una guardada se pasa a pedido (oferta_pedido de la
 *   base), entera o con las telas que acepten; la factura sale de ese pedido, no de aquí.
 * Lo demás, solo lo lee.
 */
(function () {
  'use strict';
  // T0787: COMPOSICION, FIBRAS y PRODUCTOS, para saber qué telas son equivalentes (material y el peso que pide cada uso).
  var TABLAS = ['TELAS', 'DISENOS', 'TECNICAS', 'ESTADOS_TELA', 'AJUSTES', 'MARCAS', 'COMPARATIVA', 'COMPETIDORES', 'TIPOS_PRECIO', 'PROPUESTAS', 'NECESIDADES', 'COMPOSICION', 'FIBRAS', 'PRODUCTOS', 'INTERESES', 'SI_NO'];
  if (typeof window !== 'undefined' && window.UG && window.UG.supabase) TABLAS.push('OFERTAS'); // T0797: solo en la base
  var PUEDEN_FALTAR = ['COMPARATIVA', 'PROPUESTAS', 'OFERTAS', 'NECESIDADES', 'COMPOSICION', 'FIBRAS', 'PRODUCTOS', 'INTERESES', 'SI_NO'];

  /* ======================= cálculo (también para las pruebas en node) ======================= */

  /** Un número escrito como lo escribe Marta: «1.020», «1,020» (mil veinte, como su Excel), «28,50», «28.5», «25 %», «1.020 ₹». */
  function aNum(v) {
    if (typeof v === 'number') return v;
    var s = String(v == null ? '' : v).trim(); if (!s) return NaN;
    s = s.replace(/[€₹%\s]/g, '').replace(/^[\u2212\u2013]/, '-'); // T0657: «−2,27» (como lo pinta cifra) se lee como -2,27
    if (/^-?[1-9]\d{0,2}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g, '');
    else if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, '');
    s = s.replace(',', '.');
    return /^-?\d+(\.\d+)?$/.test(s) ? Number(s) : NaN;
  }
  function r2(n) { return Math.round(n * 100) / 100; }
  /** 1.020,50 · con d decimales (2 por defecto). */
  function cifra(n, d) {
    if (d == null) d = 2;
    var s = Math.abs(n).toFixed(d).split('.');
    s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return (n < 0 ? '−' : '') + s.join(',');
  }

  /** Las tablas en un objeto { filas(t), fila(t, id) } (el de ctx.tablas, o uno de prueba). */
  function nombre(D, t, id) { var f = id ? D.fila(t, id) : null; return f ? String(f.NOMBRE || id) : ''; }
  function ajustes(D) {
    var a = D.fila('AJUSTES', 'AJUSTES') || {};
    // T0783: el arancel en tanto por uno (0,08); vacío o 0 es que falta, como «Falta el arancel» en Mis telas.
    var ar = aNum(a.ARANCEL), min = aNum(a.GANANCIA_MINIMA);
    // T0796: si gana menos de esto en un pedido, avisa; vacío o 0, no avisa.
    return { rupias: aNum(a.RUPIAS_POR_EURO), arancel: ar > 0 ? ar : NaN, minimo: min > 0 ? min : NaN };
  }
  /** Las telas que se pueden elegir (sin las descartadas; con ellas, las de «también»), por código: { id, nombre, tec (su técnica), diseno, inr, ancho }. */
  function telas(D, tambien) {
    return (D.filas('TELAS') || []).filter(function (t) { return t.ID && (nombre(D, 'ESTADOS_TELA', t.ID_ESTADO) !== 'Descartada' || (tambien || []).indexOf(String(t.ID)) >= 0); }).map(function (t) {
      var d = D.fila('DISENOS', t.ID_DISENO) || {}, inr = aNum(t.COSTE_INR);
      if (isNaN(inr)) inr = aNum(d.COSTE_INR); // el del color si cuesta distinto; si no, el de su diseño (como Mis telas)
      if (!(inr > 0)) inr = NaN; // T0728: un coste de 0 o menos es que falta (como el envío a 0, T0678)
      var tec = nombre(D, 'TECNICAS', d.ID_TECNICA);
      // T0775: color y foto (la miniatura) para el selector, la barra del móvil y el resultado: se ve la tela, no solo su código.
      return { id: String(t.ID), nombre: [tec, t.COLOR].filter(Boolean).join(' · ') || String(t.ID), tec: tec, color: String(t.COLOR || ''), foto: fotoMini(t.ENLACE_FOTO),
        diseno: String(t.ID_DISENO || ''), inr: inr, ancho: aNum(d.ANCHO), gsm: aNum(d.GSM) };
    }).sort(function (a, b) { return a.id.localeCompare(b.id, 'es'); });
  }
  /**
   * T0775 · La miniatura de la foto de una tela, como la de Mis telas (imagen() de la sección Listado): un archivo de Drive, por
   * su miniatura; una del almacén de Supabase («…/public/fotos/…-g.jpg»), la de 640 px («-m»); otra dirección, tal cual; '' si no hay.
   */
  function fotoMini(v) {
    v = String(v === undefined || v === null ? '' : v).trim();
    var d = /^https?:\/\/(?:drive|docs)\.google\.com\/(?:file\/d\/|open\?(?:[^#]*&)?id=|uc\?(?:[^#]*&)?id=)([\w-]{10,})/i.exec(v);
    if (d) return 'https://drive.google.com/thumbnail?id=' + d[1] + '&sz=w200';
    if (/\/storage\/v1\/object\/public\/[\w-]+\/[\w\/-]+-g\.(?:jpe?g|png|webp)$/i.test(v)) return v.replace(/-g\.(\w+)$/, '-m.$1');
    return /^https?:/i.test(v) ? v : '';
  }
  /** T0775 · La segunda línea de una tela en el selector: «Block print, burdeos, hojas» (técnica y color, sin «·»). */
  function detalleTela(t) {
    var c = String(t.color || '').trim();
    return [t.tec, c ? c.charAt(0).toLowerCase() + c.slice(1) : ''].filter(Boolean).join(', ');
  }
  /**
   * Lo que cuesta en euros, sin arancel ni envío: las rupias entre el cambio (redondeado a céntimos, como Mis telas) o los euros escritos.
   * NaN si falta; T0728: también si es 0 o menos («falta el coste», como el envío a 0).
   */
  function costeEur(t, rupias) {
    if (!t) return NaN;
    if (!isNaN(t.eur)) return t.eur > 0 ? r2(t.eur) : NaN;
    if (!(t.inr > 0) || !(rupias > 0)) return NaN;
    return r2(t.inr / rupias);
  }
  /** El envío por metro: el del pedido entero repartido entre sus metros. NaN si falta uno de los dos (también a 0: T0678). */
  function envioMetro(e) { var tot = aNum(e.total), m = aNum(e.metros); return tot > 0 && m > 0 ? tot / m : NaN; }
  /**
   * T0783 · El arancel de un coste en euros (sin envío), redondeado a céntimos como Mis telas: 17,73 € al 8 % → 1,42 €.
   * NaN si falta el coste o el arancel.
   */
  function arancelDe(base, arancel) { return isNaN(base) || !(arancel > 0) ? NaN : r2(base * arancel); }
  /** T0783 · Lo que le cuesta sin el envío, que es de cada pedido: el coste en euros + el arancel (lo de Mis telas). */
  function sinEnvio(t, a) { var b = costeEur(t, a.rupias); return r2(b + arancelDe(b, a.arancel)); }
  /** Lo que gana, en euros por metro: precio = lo que le cuesta + lo que gana (12 € + 6 € = 18 €). */
  function precioDe(coste, gana) { return r2(coste + gana); }
  function ganaDe(coste, precio) { return r2(precio - coste); }

  /**
   * Lo que paga hoy la marca, de su Comparativa: { misma: [la que compara con este diseño], otras: [las demás] }, cada una
   * { id, tela, precio, ancho, de, su (su precio por tu metro), porM2 }. Por m² cuando están los dos anchos (su precio
   * pasado a tu ancho), como la ficha de la marca; si falta uno, por metro.
   */
  /** T0736 · Sin tildes ni mayúsculas: la del núcleo (UN.plano; en Node, las pruebas, la de nucleo.js). */
  var UNT = null;
  function plano(s) { return (UNT || (UNT = typeof module !== 'undefined' && module.exports ? require('../../nucleo/nucleo.js') : window.UN)).plano(s); }
  /**
   * T0731 (R19) · Qué es el precio de una fila de la Comparativa, como en la ficha de la marca: su objetivo, el de catálogo o
   * lo que paga hoy (su tipo, de TIPOS_PRECIO; sin tipo o con otro, «Hoy paga»). → «Su objetivo: », «En catálogo: » o «Hoy paga ».
   */
  function quePrecio(tipo) {
    var t = plano(tipo).trim();
    return t === 'objetivo' ? 'Su objetivo: ' : t === 'catalogo' ? 'En catálogo: ' : 'Hoy paga ';
  }
  /* ---------- T0787 · Telas equivalentes: la regla decidida en T0935 (Javi, 17/12/2026) ---------- */
  /*
   * Una tela de Marta solo se compara con lo que una marca compra hoy si de verdad podría comprársela en su lugar. Tienen que
   * cumplirse las cuatro: 1) material de la misma clase (o una mejor), 2) construcción de la misma familia, 3) el peso que pide
   * su uso (la tabla de gramajes de Ajustes, PRODUCTOS, ±5 %; sin uso que esté en la tabla, su peso ±15 %) y 4) lo que exige
   * la marca en «Qué buscan»: ancho mínimo y, si es para sentarse, Martindale (15.000 si no lo dice). Lo que falta apuntar no
   * la deja fuera: sale «a confirmar», con lo que falta. Los precios de catálogo no se comparan (son de venta al público).
   */
  /** Las cinco clases de material, de más cara a más barata: una de rango mayor también vale. */
  var CLASES = { lino: { nombre: 'lino', rango: 5 }, mezcla: { nombre: 'mezcla de lino', rango: 4 }, algodon: { nombre: 'algodón', rango: 3 },
    mixto: { nombre: 'algodón con poliéster', rango: 2 }, sintetica: { nombre: 'sintética', rango: 1 } };
  /** La fibra de un nombre (FIBRAS.NOMBRE o lo escrito): lino, algodon, viscosa, poliester, acrilico o el nombre sin tildes. */
  function fibraDe(s) {
    var p = plano(s).trim();
    if (/^(lino|linen)/.test(p)) return 'lino';
    if (/^(algodon|cotton|loneta|lona)/.test(p)) return 'algodon';
    if (/^(viscosa|viscose|rayon)/.test(p)) return 'viscosa';
    if (/^(poliester|polyester|poly)/.test(p)) return 'poliester';
    if (/^(acrilico|acrylic)/.test(p)) return 'acrilico';
    return p;
  }
  var FIBRAS_TEXTO = /(lino|linen|algodon|cotton|viscosa|viscose|poliester|polyester|acrilico|acrylic|yute|seda|lana)/g;
  /**
   * Las fibras de una composición escrita («100 % lino, bordado», «90 % algodón · 10 % poliéster», «Lino y viscosa»,
   * «Poliéster»): { fibra: parte (0 a 1) } o null si no nombra ninguna. Sin porcentajes, a partes iguales; «viscolino», la
   * mitad de lino; «aspecto lino», nada.
   */
  function partesDeTexto(txt) {
    // «Poliéster aspecto lino» no es lino: lo que imita una fibra no cuenta como ella.
    var p = plano(txt).replace(/(aspecto|efecto|look|tipo|imitacion|simil)\s+(de\s+|a\s+)?[a-z]+/g, ' ').replace(/viscolino/g, 'lino viscosa'), r = {}, hay = false, m;
    var con = /(\d+(?:[.,]\d+)?)\s*%\s*(?:de\s+)?([a-z]+)/g;
    while ((m = con.exec(p))) { var f = fibraDe(m[2]); if (FIBRAS_TEXTO.test(m[2])) { r[f] = (r[f] || 0) + aNum(m[1]) / 100; hay = true; } FIBRAS_TEXTO.lastIndex = 0; }
    if (hay) return r;
    var fs = (p.match(FIBRAS_TEXTO) || []).map(fibraDe).filter(function (f, i, a) { return a.indexOf(f) === i; });
    fs.forEach(function (f) { r[f] = 1 / fs.length; });
    return fs.length ? r : null;
  }
  /** Las fibras de un diseño de Mis telas (COMPOSICION; PARTE en tanto por uno o en %): { fibra: parte } o null. */
  function partesDeDiseno(D, diseno) {
    var r = {}, tot = 0;
    (D.filas('COMPOSICION') || []).forEach(function (c) {
      var n = aNum(c.PARTE);
      if (String(c.ID_DISENO) !== String(diseno) || !(n > 0)) return;
      var f = fibraDe(nombre(D, 'FIBRAS', c.ID_FIBRA) || c.ID_FIBRA);
      r[f] = (r[f] || 0) + n; tot += n;
    });
    if (!tot) return null;
    if (tot > 1.5) Object.keys(r).forEach(function (f) { r[f] = r[f] / 100; }); // «100», en %
    return r;
  }
  /** La clase de material de unas fibras: { id, nombre, rango }; una que no es de las cinco (yute), por su fibra principal. */
  function claseDe(pt) {
    if (!pt) return null;
    var de = function (f) { return pt[f] || 0; }, id = '';
    if (de('lino') >= 0.85) id = 'lino';
    else if (de('lino') >= 0.3) id = 'mezcla';
    else if (de('algodon') >= 0.85) id = 'algodon';
    else if (de('algodon') >= 0.5) id = 'mixto';
    else if (de('poliester') + de('acrilico') >= 0.5) id = 'sintetica';
    if (id) return { id: id, nombre: CLASES[id].nombre, rango: CLASES[id].rango };
    var mayor = Object.keys(pt).sort(function (a, b) { return pt[b] - pt[a]; })[0];
    return { id: 'otra:' + mayor, nombre: mayor, rango: 0 };
  }
  /**
   * La familia de construcción de una técnica o de lo que dice su nombre: { fam, exacta } o null. Las familias: bordado,
   * estampado (el block print es un estampado hecho a mano: exacta «block print»), tejido con dibujo (jacquard, ikat, rayas y
   * cuadros de hilo teñido), liso y terciopelo. Una raya estampada es estampado.
   */
  function familiaDe(txt) {
    var p = plano(txt);
    if (!p.trim()) return null;
    if (/bordad|embroider/.test(p)) return { fam: 'bordado', exacta: 'bordado' };
    if (/block/.test(p)) return { fam: 'estampado', exacta: 'block print' };
    if (/terciopelo|velvet/.test(p)) return { fam: 'terciopelo', exacta: 'terciopelo' };
    if (/estampad|print|digital|serigraf/.test(p)) return { fam: 'estampado', exacta: 'estampado' };
    if (/jacquard|ikat|tejid|raya|cuadro|espiga|dobby|tartan|chenill/.test(p)) return { fam: 'tejido', exacta: (p.match(/jacquard|ikat|raya|cuadro|espiga|dobby|tartan|chenill/) || ['tejido'])[0] };
    if (/\blis[oa]s?\b|loneta|\blona\b|plain|panama/.test(p)) return { fam: 'liso', exacta: 'liso' };
    return null;
  }
  var FAMILIAS = { bordado: 'bordado', estampado: 'estampado', tejido: 'tejido con dibujo', liso: 'liso', terciopelo: 'terciopelo' };
  /** Los números de un texto como «200–360», «400-500», «+350», «Ideal 280, aceptan 140»: [mín, máx] o null. «+350»: sin tope. */
  function rangoDe(txt) {
    if (typeof txt === 'number') return isNaN(txt) ? null : [txt, txt];
    var s = String(txt == null ? '' : txt), ns = (s.match(/\d+(?:[.,]\d{3})*(?:,\d+)?/g) || []).map(aNum).filter(function (n) { return n > 0; });
    if (!ns.length) return null;
    if (/^\s*(\+|≥|>|mas de|más de|desde)/i.test(s) && ns.length === 1) return [ns[0], Infinity];
    return [Math.min.apply(null, ns), Math.max.apply(null, ns)];
  }
  /** Los productos de la tabla de gramajes que nombra un uso («Cabeceros, sillas, pufs» → Cabecero y Puff). */
  function productosDe(D, uso) {
    // Lo que se dice de otra manera: una silla, un sillón o un sofá pesan como una butaca; una lámpara es su pantalla.
    var u = plano(uso).replace(/silla|sillon|sofa/g, '$& butaca').replace(/lampara/g, '$& pantalla').replace(/pouf/g, 'puf');
    if (!u.trim()) return [];
    return (D.filas('PRODUCTOS') || []).filter(function (p) {
      return aNum(p.GSM_DESDE) > 0 && aNum(p.GSM_HASTA) > 0 && plano(p.NOMBRE).split(/[^a-z]+/).some(function (w) {
        if (w.length < 4 || w === 'para') return false;
        return u.indexOf(w.length > 4 ? w.slice(0, 5) : w.slice(0, 3)) >= 0; // «cojín» → «cojines»; «puff» → «pufs»
      });
    });
  }
  /** Si el uso es para sentarse (lo que pide Martindale): sillas, butacas, sofás, pufs, bancos y la tapicería de asientos. */
  function paraSentarse(uso) { return /silla|sillon|butaca|sofa|puf|banco|banqueta|asiento|tapiceria/.test(plano(uso)); }
  /** Lo que exige la marca en «Qué buscan»: { ancho (mínimo, cm; «aceptan 140» manda), martindale (mínimo) }; NaN si no lo dice. */
  function exige(D, marca) {
    var n = (D.filas('NECESIDADES') || []).filter(function (x) { return String(x.ID_MARCA) === String(marca); })[0] || {};
    var at = plano(n.ANCHO), ac = /acept\w*\s+(\d+)/.exec(at), ra = rangoDe(n.ANCHO), rm = rangoDe(n.MARTINDALE_MIN);
    var mm = String(n.MARTINDALE_MIN || '').match(/\d+(?:\.\d{3})*/);
    return { ancho: ac ? aNum(ac[1]) : ra ? ra[0] : NaN, martindale: mm ? aNum(mm[0]) : rm ? rm[0] : NaN };
  }
  var MARTINDALE_CASA = 15000;
  function gsmTxt(a, b) { return b === Infinity ? 'más de ' + cifra(a, 0) : a === b ? cifra(a, 0) : 'de ' + cifra(a, 0) + ' a ' + cifra(b, 0); }
  function lista(xs) { return xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' y ' + xs[xs.length - 1]; }
  /**
   * T0787 · Si la tela t de Mis telas (la de telas()) es equivalente a la fila c de la Comparativa de una marca:
   * { si (false si falla alguna de las cuatro), motivos (por qué no), confirmar (lo que falta apuntar), exacta (la misma
   * técnica), dist (lo lejos que queda su peso: 0 dentro) }.
   */
  function equivalencia(D, c, t) {
    var r = { si: true, motivos: [], confirmar: [], exacta: false, dist: 0 }, d = D.fila('DISENOS', t.diseno) || {};
    var no = function (m) { r.si = false; r.motivos.push(m); };
    // 1 · Material
    var su = claseDe(partesDeTexto(c.COMPOSICION) || partesDeTexto(c.SU_TELA)), mia = claseDe(partesDeDiseno(D, t.diseno));
    if (!su) r.confirmar.push('su composición');
    else if (!mia) r.confirmar.push('la composición de la tuya');
    else if (su.rango ? mia.rango < su.rango : mia.id !== su.id) no('Busca ' + su.nombre + ' y la tuya es ' + (mia.rango ? mia.nombre : 'de ' + mia.nombre) + '.');
    // 2 · Construcción
    var ft = familiaDe(nombre(D, 'TECNICAS', c.ID_TECNICA)) || familiaDe(c.SU_TELA) || familiaDe(c.COMPOSICION), fm = familiaDe(t.tec);
    if (!ft) r.confirmar.push('su técnica');
    else if (!fm) r.confirmar.push('la técnica de la tuya');
    else if (ft.fam !== fm.fam || (ft.exacta === 'block print' && fm.exacta !== 'block print')) no('Busca ' + (ft.exacta === 'block print' ? 'block print' : FAMILIAS[ft.fam]) + ' y la tuya es ' + FAMILIAS[fm.fam] + '.');
    else r.exacta = ft.exacta === fm.exacta;
    // 3 · El peso que pide su uso (o el suyo)
    var ps = productosDe(D, c.USO), ven = null, por = '';
    if (ps.length) {
      var lo = Math.max.apply(null, ps.map(function (p) { return aNum(p.GSM_DESDE); })), hi = Math.min.apply(null, ps.map(function (p) { return aNum(p.GSM_HASTA); }));
      if (lo > hi) { lo = Math.min.apply(null, ps.map(function (p) { return aNum(p.GSM_DESDE); })); hi = Math.max.apply(null, ps.map(function (p) { return aNum(p.GSM_HASTA); })); }
      ven = [lo * 0.95, hi * 1.05]; por = 'Para ' + lista(ps.map(function (p) { return String(p.NOMBRE).toLowerCase(); })) + ' pide ' + gsmTxt(lo, hi) + ' g/m²';
    } else {
      var g = rangoDe(c.GSM);
      if (g) { ven = [g[0] * 0.85, g[1] * 1.15]; por = 'La suya pesa ' + gsmTxt(g[0], g[1]) + ' g/m²'; }
    }
    var mg = rangoDe(d.GSM);
    if (ven && !mg) r.confirmar.push('el peso de la tuya');
    else if (ven) {
      r.dist = mg[1] < ven[0] ? ven[0] - mg[1] : mg[0] > ven[1] ? mg[0] - ven[1] : 0;
      if (r.dist > 0) no(por + ' y la tuya pesa ' + gsmTxt(mg[0], mg[1]) + '.');
    }
    // 4 · Lo que exige la marca: ancho mínimo (±5 %, el nominal de 140 cm suele medir 137) y Martindale para sentarse
    var ex = exige(D, c.ID_MARCA), an = aNum(d.ANCHO);
    if (ex.ancho > 0) {
      if (!(an > 0)) r.confirmar.push('el ancho de la tuya');
      else if (an < ex.ancho * 0.95) no('Pide al menos ' + cifra(ex.ancho, 0) + ' cm de ancho y la tuya tiene ' + cifra(an, 0) + '.');
    }
    if (paraSentarse(c.USO)) {
      var pide = ex.martindale > 0 ? ex.martindale : MARTINDALE_CASA, tiene = aNum(d.MARTINDALE);
      if (!(tiene > 0)) r.confirmar.push('el Martindale (pídelo al proveedor)');
      else if (tiene < pide) no('Para sentarse pide ' + cifra(pide, 0) + ' ciclos de Martindale y la tuya tiene ' + cifra(tiene, 0) + '.');
    }
    return r;
  }
  /**
   * Lo que paga hoy la marca, de su Comparativa: { misma, otras, no }, cada una { id, tela, precio, ancho, de, tipo, su (su
   * precio por tu metro), porM2 }. Por m² cuando están los dos anchos (su precio pasado a tu ancho); si falta uno, por metro.
   * T0787: con la tela de Mis telas (t), solo las equivalentes (con su `eq`): misma, la que compara con este diseño; otras, las
   * demás, de la más parecida (la misma técnica, el peso más cercano) a la que menos. En `no`, las que no lo son (con sus
   * motivos) y las de catálogo, que no se comparan. Sin t (otra tela escrita a mano), todas como antes.
   */
  function comparativa(D, marca, diseno, anchoTela, t) {
    var r = { misma: [], otras: [], no: [] };
    if (!marca) return r;
    (D.filas('COMPARATIVA') || []).filter(function (c) { return String(c.ID_MARCA) === String(marca) && !isNaN(aNum(c.PRECIO_A_BATIR)); }).forEach(function (c) {
      var p = aNum(c.PRECIO_A_BATIR), a = aNum(c.ANCHO), porM2 = a > 0 && anchoTela > 0;
      var x = { id: String(c.ID), tela: String(c.SU_TELA || 'Su tela'), precio: p, ancho: a, de: nombre(D, 'COMPETIDORES', c.ID_COMPETIDOR), tipo: nombre(D, 'TIPOS_PRECIO', c.ID_TIPO_PRECIO), porM2: porM2, su: r2(porM2 ? p / a * anchoTela : p) };
      if (plano(x.tipo).trim() === 'catalogo') { x.motivos = ['Es su precio de catálogo, de venta al público: no se compara.']; r.no.push(x); return; }
      if (t && t.diseno) {
        x.eq = equivalencia(D, c, t);
        if (!x.eq.si) { x.motivos = x.eq.motivos; r.no.push(x); return; }
      }
      (diseno && String(c.ID_DISENO) === String(diseno) ? r.misma : r.otras).push(x);
    });
    r.otras.sort(function (x, y) { return x.eq && y.eq ? (y.eq.exacta - x.eq.exacta) || (x.eq.dist - y.eq.dist) || (x.eq.confirmar.length - y.eq.confirmar.length) : 0; });
    return r;
  }

  /**
   * Todo lo que enseña la pantalla, de lo que hay escrito: s = { tela (la de la lista, con eur si es «otra»), envio
   * ({ total, metros, aparte }: el de todo el pedido y si se le cobra aparte a la marca), gana (euros por metro) o precio y
   * modo (el último que se ha escrito: 'gana' o 'precio') }, a = ajustes(D).
   * → por metro: { base (el proveedor, en euros), arancel, envio, coste (los tres), precio, gana, puesto (lo que le sale a la
   *   marca con el envío: el precio, o el precio + el envío si va aparte), minimoPrecio (con el que llega al límite de Ajustes) }
   *   del pedido (T0796): { metros, total: { tela, arancel, envio, coste, telas (lo que se le cobra por la tela), factura,
   *   gana } }, perdida (pierde), poco (gana menos del límite), aparte e imposible.
   * T0796 · Lo que gana en el pedido = lo que factura sin IVA − la tela − el arancel − el envío. Sin metros o sin envío no
   * hay ni coste ni precio. Con el envío aparte, lo que gana por metro no lo lleva: el precio baja y la ganancia es la misma.
   * T0728: un precio de 0 o menos no es un precio (un «Ganas» de −20 con un coste de 14,27): sin precio ni ganancia, e imposible.
   */
  function calcular(s, a) {
    var base = costeEur(s.tela, a.rupias), envio = envioMetro(s.envio), ara = arancelDe(base, a.arancel);
    var r = { base: base, arancel: ara, envio: envio, metros: aNum(s.envio.metros), aparte: !!s.envio.aparte, coste: NaN, precio: NaN, gana: NaN, puesto: NaN, minimoPrecio: NaN, total: null };
    if (isNaN(base) || isNaN(ara) || isNaN(envio)) return r;
    r.coste = r2(base + ara + envio);
    var cubre = r.aparte ? r2(base + ara) : r.coste; // lo que tiene que cubrir el precio por metro
    if (s.modo === 'gana') {
      var g = aNum(s.gana);
      if (!isNaN(g)) { r.precio = precioDe(cubre, g); r.gana = ganaDe(cubre, r.precio); }
    } else {
      var p = aNum(s.precio);
      if (!isNaN(p)) { r.precio = r2(p); r.gana = ganaDe(cubre, r.precio); }
    }
    if (isNaN(r.precio)) return r;
    if (!(r.precio > 0)) { r.precio = NaN; r.gana = NaN; r.imposible = true; return r; }
    var m = r.metros, env = r2(aNum(s.envio.total)), t = { tela: r2(base * m), arancel: r2(ara * m), envio: env, telas: r2(r.precio * m) };
    t.coste = r2(t.tela + t.arancel + env);
    t.factura = r2(t.telas + (r.aparte ? env : 0));
    t.gana = r2(t.factura - t.coste);
    r.total = t;
    r.puesto = r.aparte ? r2(t.factura / m) : r.precio;
    r.perdida = t.gana < 0;
    r.poco = !r.perdida && t.gana < a.minimo;
    // El céntimo de arriba, para que con ese precio llegue de verdad.
    if (a.minimo > 0) r.minimoPrecio = Math.ceil((a.minimo + t.coste - (r.aparte ? env : 0)) / m * 100 - 1e-6) / 100;
    return r;
  }
  /** T0796 · Lo primero que falta para tener una oferta, dicho para Marta; '' si no falta nada de lo que cuesta. */
  function falta(t, r) {
    if (!t) return 'Elige una tela de Mis telas o «Otra: escribo el coste».';
    if (isNaN(r.base)) return t.otra || t.escrito ? 'Falta el coste: escríbelo para calcular.' : 'Falta el cambio de rupias en Ajustes.';
    if (isNaN(r.arancel)) return 'Falta el arancel en Ajustes.';
    if (!(r.metros > 0)) return 'Faltan los metros: sin ellos no se puede hacer la oferta.';
    if (isNaN(r.envio)) return 'Falta el envío: pon la cotización de todo el pedido.';
    return '';
  }
  /** «100 m», «37,50 m», «1.250 m». */
  function enMetros(m) { return cifra(m, m % 1 ? 2 : 0) + ' m'; }
  /** «100 €», «99,50 €»: un límite, sin decimales si no hacen falta. */
  function redondo(n) { return cifra(n, n % 1 ? 2 : 0) + ' €'; }
  /**
   * T0796 · Las telas que le interesan a una marca (INTERESES: lo que apuntó en la reunión o en su ficha), para empezar la
   * oferta por una: sin las descartadas (por la marca o por Marta), primero las que le gustan y las que ya tienen metros.
   * → [{ tela (la de telas()), metros (NaN si no los dijo) }]
   */
  function interesan(D, marca) {
    if (!marca) return [];
    var ts = {};
    telas(D).forEach(function (t) { ts[t.id] = t; });
    return (D.filas('INTERESES') || []).filter(function (i) { return String(i.ID_MARCA) === String(marca) && i.ESTADO !== 'Descartada' && ts[i.ID_TELA]; }).map(function (i) {
      var m = aNum(i.METROS);
      return { tela: ts[i.ID_TELA], metros: m > 0 ? m : NaN, gusta: i.ESTADO === 'Le gusta' };
    }).sort(function (x, y) { return (y.gusta - x.gusta) || ((y.metros > 0) - (x.metros > 0)) || x.tela.id.localeCompare(y.tela.id, 'es'); });
  }
  /** Diez por ciento menos de lo que paga, si cubre lo que te cuesta; si no, NaN. */
  function ofrecer(su, coste) { var p = r2(su * 0.9); return p > coste ? p : NaN; }

  /**
   * T0687 · Lo que Marta pega en WhatsApp: la tela, su ancho y peso y la oferta, sin IVA. T0796: con los metros, el precio por
   * metro y el total; el envío, incluido o en su línea. Nunca un precio sin decir el envío (T0728: sin decir hasta dónde llega),
   * ni el proveedor, ni la referencia del proveedor, ni lo que le cuesta o gana. Con «Otra», el nombre que ha escrito para el
   * cliente (T0728: sin él, no se copia). r = lo de calcular().
   */
  function whatsapp(t, r, en) {
    var c = String(t.color || '').trim(), l = [(en ? nombreEn(t) : t.tec && c ? t.tec + ' ' + c.charAt(0).toLowerCase() + c.slice(1) : t.nombre) + (t.id ? ' (' + t.id + ')' : '')], med = [];
    if (t.ancho > 0) med.push(cifra(t.ancho, 0) + (en ? ' cm wide' : ' cm de ancho'));
    if (t.gsm > 0) med.push(cifra(t.gsm, 0) + ' g/m²');
    if (med.length) l.push(med.join(' · '));
    var x = r.total, telasTxt = en ? cifraEn(r.metros, r.metros % 1 ? 2 : 0) + ' m at ' + eurEn(r.precio) + '/m: ' + eurEn(x.telas) : enMetros(r.metros) + ' a ' + cifra(r.precio) + ' €/m: ' + cifra(x.telas) + ' €';
    if (!r.aparte) l.push(telasTxt + (r.suelta ? '' : colaDe(false, en)));
    else l.push(telasTxt, envioDe(x.envio, en), totalDe(x.factura, true, en));
    return l.join('\n');
  }
  /* T0798 · Lo que va igual con una tela o con varias, en los dos idiomas. En inglés, las cifras a la inglesa: €2,300.00. */
  function cifraEn(n, d) { return cifra(n, d).replace(/[.,]/g, function (x) { return x === '.' ? ',' : '.'; }); }
  function eurEn(n) { return '€' + cifraEn(n); }
  function colaDe(aparte, en) { return en ? ' excl. VAT' + (aparte ? '' : ', shipping included') : ' + IVA' + (aparte ? '' : ', con el envío incluido'); }
  function envioDe(n, en) { return en ? 'Shipping: ' + eurEn(n) : 'Envío: ' + cifra(n) + ' €'; }
  function totalDe(n, aparte, en) { return 'Total: ' + (en ? eurEn(n) : cifra(n) + ' €') + colaDe(aparte, en); }
  /** El vocabulario inglés del catálogo (T0801); null donde no se ha cargado (la app del Excel): allí, solo español. */
  function vocab() { return (typeof module !== 'undefined' && module.exports ? require('../catalogo/idioma.js') : window.TELAS_IDIOMA || {}).EN || null; }
  /**
   * T0798 · Una tela en inglés: «Embroidery, taupe, diamonds on ecru», del vocabulario del catálogo. '' si no se sabe decir (la
   * escrita a mano o un color que no está): entonces, el que ha escrito Marta (t.en).
   */
  function nombreEn(t) {
    var E = vocab(), c = String(t.color || '').trim(), suyo = String(t.en || '').trim();
    if (suyo || !E || !t.id || (c && !E.seColor(c))) return suyo;
    var x = c ? E.color(c) : '', tec = t.tec ? E.tecnica(t.tec) : '';
    return tec && x ? tec + ', ' + (/^(Jacobean|Greek)/.test(x) ? x : x.charAt(0).toLowerCase() + x.slice(1)) : tec || x;
  }

  /* ---------- T0798 · Las condiciones: { ant (%), resto, sem (semanas), dias }, como se escriben; lo vacío no sale ---------- */

  /** Cuándo paga el resto (los valores de OFERTAS.RESTO), dicho detrás de «el resto» y en inglés. */
  var RESTOS = { 'Al recibir las telas': 'on delivery', 'Antes del envío': 'before shipping', 'A 30 días de la entrega': '30 days after delivery' };
  var MESES = [['enero', 'January'], ['febrero', 'February'], ['marzo', 'March'], ['abril', 'April'], ['mayo', 'May'], ['junio', 'June'], ['julio', 'July'], ['agosto', 'August'], ['septiembre', 'September'], ['octubre', 'October'], ['noviembre', 'November'], ['diciembre', 'December']];
  function sinCondiciones() { return { ant: '', resto: '', sem: '', dias: '' }; }
  /** Un número entero de 1 a max; 0 si está vacío o no lo es («6», no «pronto» ni «1,5»). */
  function entero(v, max) { var s = String(v == null ? '' : v).trim(), n = /^\d{1,3}$/.test(s) ? Number(s) : 0; return n <= max ? n : 0; }
  /** Las condiciones como las guarda la base ({ anticipo: 0.5, … }), con null en lo vacío o lo que no vale. */
  function limpias(c) {
    return { anticipo: entero(c.ant, 100) / 100 || null, resto: RESTOS[c.resto] && entero(c.ant, 100) !== 100 ? c.resto : null, semanas: entero(c.sem, 99) || null, validez: entero(c.dias, 365) || null };
  }
  /** Las líneas del texto: el pago, el plazo y hasta cuándo vale, contando desde la fecha de la oferta. */
  function condiciones(c, en, fecha) {
    var x = limpias(c), l = [], a = Math.round((x.anticipo || 0) * 100), r = x.resto && (en ? RESTOS[x.resto] : x.resto.charAt(0).toLowerCase() + x.resto.slice(1));
    var pago = a ? (en ? a + '% on confirmation' + (r ? ', balance ' + r : '') : a + ' % al confirmar' + (r ? ' y el resto ' + r : '')) : r ? r.charAt(0).toUpperCase() + r.slice(1) : '';
    if (pago) l.push((en ? 'Payment: ' : 'Pago: ') + pago);
    if (x.semanas) l.push(en ? 'Delivery: ' + x.semanas + (x.semanas === 1 ? ' week' : ' weeks') + ' from confirmation' : 'Entrega: ' + x.semanas + (x.semanas === 1 ? ' semana' : ' semanas') + ' desde la confirmación');
    var d = x.validez ? new Date(dia10(fecha) + 'T12:00:00') : null;
    if (d && !isNaN(d)) {
      d.setDate(d.getDate() + x.validez);
      l.push(en ? 'Valid until ' + d.getDate() + ' ' + MESES[d.getMonth()][1] + ' ' + d.getFullYear() : 'Válida hasta el ' + d.getDate() + ' de ' + MESES[d.getMonth()][0] + ' de ' + d.getFullYear());
    }
    return l;
  }
  /** Lo que dice su ficha del anticipo (NECESIDADES.ID_ANTICIPO): true, false o null si no se sabe. */
  function aceptaAnticipo(D, marca) {
    var n = marca && (D.filas('NECESIDADES') || []).filter(function (x) { return String(x.ID_MARCA) === String(marca); })[0], v = n ? plano(nombre(D, 'SI_NO', n.ID_ANTICIPO)).trim() : '';
    return v === 'si' ? true : v === 'no' ? false : null;
  }
  /**
   * Las condiciones con las que empieza una oferta: las de la última a esa marca; si no, las de la última que se hizo (el anticipo,
   * según lo que diga la ficha de la marca) y, sin ninguna, solo el 50 % si su ficha dice que lo acepta, como en Pedidos. Las de
   * antes de apuntarlas (sin idioma) no cuentan.
   */
  function condicionesDe(D, os, marca) {
    var con = os.filter(function (o) { return o.idioma; }), suya = marca && con.filter(function (o) { return o.marca === String(marca); })[0], ac = aceptaAnticipo(D, marca);
    if (suya) return Object.assign({}, suya.con);
    var c = Object.assign(sinCondiciones(), con[0] && con[0].con);
    if (ac === false) c.ant = '';
    if (ac && !c.ant) c.ant = '50';
    return c;
  }
  /** Si a esa marca se le escribe en inglés: el idioma de su última oferta. */
  function enIngles(os, marca) { var u = marca && os.filter(function (o) { return o.idioma && o.marca === String(marca); })[0]; return !!u && u.idioma === 'Inglés'; }

  /** T0728 · Si se puede copiar para WhatsApp: con un precio de verdad y el nombre de la tela (el de «Otra», escrito). */
  function copiable(t, r) { return !!t && !isNaN(r.precio) && !!String(t.nombre || '').trim(); }

  /**
   * T0728 · Lo que paga hoy la marca según «Qué buscan» (NECESIDADES.PAGAN_HOY, texto libre: «17–34», «unos 20 €/m»), para
   * cuando no hay Comparativa: { texto, min, max } (min y max, NaN si el texto no trae números) o null si no lo ha apuntado.
   */
  function paganHoy(D, marca) {
    if (!marca) return null;
    var n = (D.filas('NECESIDADES') || []).filter(function (x) { return String(x.ID_MARCA) === String(marca); })[0];
    var txt = n ? String(n.PAGAN_HOY == null ? '' : n.PAGAN_HOY).trim() : '';
    if (!txt) return null;
    var ns = (txt.match(/\d+(?:[.,]\d+)?/g) || []).map(aNum).filter(function (x) { return !isNaN(x); });
    return { texto: txt, min: ns.length ? Math.min.apply(null, ns) : NaN, max: ns.length ? Math.max.apply(null, ns) : NaN };
  }
  /** T0728 · Tu precio frente a lo que paga según «Qué buscan»: 'debajo', 'dentro', 'encima' o '' (sin números o sin precio). */
  function frenteA(p, precio) {
    if (!p || isNaN(p.min) || isNaN(precio)) return '';
    return precio < p.min ? 'debajo' : precio > p.max ? 'encima' : 'dentro';
  }
  /* ---------- T0797 · Ofertas con varias telas, con su número ---------- */

  /**
   * Las telas de una oferta, cada una con su cuenta y el total. ls = [{ tela, metros, gana, precio, modo }], env = { total,
   * aparte } (un solo envío para todo el pedido, repartido por metros; la última se lleva los céntimos).
   * → { lineas: [lo de calcular() de cada una, en su orden], falta (lo primero que falta, o ''), total (o null) }.
   * total = { n (telas contadas), todas (si son todas), metros, tela, arancel, envio, coste, telas, factura, gana, perdida,
   *   poco (menos del límite de Ajustes), subir (los €/m que hay que subir en cada tela para llegar a él) }.
   * Con una tela a medias, el total es el de las que ya están, con todo el envío: así no desaparece al añadir otra.
   */
  function oferta(ls, env, a) {
    var tot = r2(aNum(env.total)), hay = tot > 0;
    var reparte = function (xs) {
      var con = xs.filter(function (x) { return x.tela && aNum(x.metros) > 0; }), m = con.reduce(function (s, x) { return s + aNum(x.metros); }, 0), queda = tot;
      return xs.map(function (x) {
        var i = con.indexOf(x), v = NaN;
        if (hay && i >= 0) { v = i === con.length - 1 ? r2(queda) : r2(tot * aNum(x.metros) / m); queda = r2(queda - v); }
        return calcular({ tela: x.tela, envio: { total: v, metros: x.metros, aparte: env.aparte }, gana: x.gana, precio: x.precio, modo: x.modo }, a);
      });
    };
    var r = { lineas: reparte(ls), falta: '', total: null }, varias = ls.length > 1;
    var de = function (x) { return varias && x.tela ? ' de ' + (x.tela.id || x.tela.nombre || 'la otra tela') : ''; };
    // Lo que falta, en el orden en que se rellena: cada tela con su coste y sus metros, el envío y los precios.
    var primero = function (f) { for (var i = 0; i < ls.length && !r.falta; i++) r.falta = f(ls[i], r.lineas[i]) || ''; };
    primero(function (x, c) {
      if (x.tela && !isNaN(c.base) && !isNaN(c.arancel)) return c.metros > 0 ? '' : varias ? 'Faltan los metros' + de(x) + '.' : falta(x.tela, c);
      var q = falta(x.tela, c);
      return varias && /^Falta el coste/.test(q) ? 'Falta el coste' + de(x) + ': escríbelo para calcular.' : q;
    });
    if (!r.falta && !hay) r.falta = 'Falta el envío: pon la cotización de todo el pedido.';
    primero(function (x, c) { return c.total ? '' : c.imposible ? 'Con eso el precio' + de(x) + ' sale a 0 o menos.' : 'Pon lo que quieres ganar por metro o el precio' + de(x) + '.'; });
    var ya = ls.filter(function (x, i) { return r.lineas[i].total; });
    if (!ya.length) return r;
    var cs = r.lineas;
    if (ya.length < ls.length) cs = reparte(ls.map(function (x, i) { return r.lineas[i].total ? { tela: x.tela, metros: x.metros, precio: r.lineas[i].precio, modo: 'precio' } : { tela: null }; }));
    var t = { n: ya.length, todas: ya.length === ls.length, metros: 0, tela: 0, arancel: 0, envio: tot, coste: 0, telas: 0, factura: 0, gana: 0 };
    cs.forEach(function (c) {
      if (!c.total) return;
      t.metros = r2(t.metros + c.metros);
      ['tela', 'arancel', 'coste', 'telas', 'factura', 'gana'].forEach(function (k) { t[k] = r2(t[k] + c.total[k]); });
    });
    t.perdida = t.gana < 0;
    t.poco = !t.perdida && t.gana < a.minimo;
    t.subir = a.minimo > 0 && t.gana < a.minimo ? Math.ceil((a.minimo - t.gana) / t.metros * 100 - 1e-6) / 100 : NaN;
    // El redondeo de cada tela puede dejarlo a un céntimo: entonces, uno más.
    var con = function (d) { return cs.reduce(function (s, c) { return s + (c.total ? r2(r2(c.precio + d) * c.metros) : 0); }, 0) + (env.aparte ? tot : 0) - t.coste; };
    if (!isNaN(t.subir) && r2(con(t.subir)) < a.minimo) t.subir = r2(t.subir + 0.01);
    t.lineas = cs.filter(function (c) { return c.total; });
    r.total = t;
    return r;
  }

  /** Lo que se manda por WhatsApp de una oferta: xs = [{ tela, metros, precio, telas (lo que factura) }]. Con una, lo de whatsapp().
   *  T0798: en inglés (en) y con sus condiciones (con, desde la fecha de la oferta). */
  function mensaje(xs, o, en, con, fecha) {
    var l = xs.length === 1 ? [whatsapp(xs[0].tela, { metros: xs[0].metros, precio: xs[0].precio, aparte: o.aparte, total: { telas: xs[0].telas, envio: o.envio, factura: o.factura } }, en)] : xs.map(function (x) {
      // La cabecera de whatsapp() (la tela, su ancho y su peso) y su línea; el IVA y el envío, una vez, al final.
      return whatsapp(x.tela, { metros: x.metros, precio: x.precio, aparte: false, suelta: true, total: { telas: x.telas } }, en);
    });
    if (xs.length > 1) l.push((o.aparte ? envioDe(o.envio, en) + '\n' : '') + totalDe(o.factura, o.aparte, en));
    var c = con ? condiciones(con, en, fecha) : [];
    if (c.length) l.push(c.join('\n'));
    return l.join('\n\n');
  }

  /** Lo que recibe oferta_guardar (la base le pone el número), o null si no se puede guardar: hace falta la marca y que todas las
   *  telas sean de Mis telas y tengan su precio. o = lo de oferta(). */
  function paraGuardar(marca, ls, o, aparte, hoy, con, en) {
    if (!marca || !o.total || !o.total.todas || ls.some(function (x) { return !x.tela || !x.tela.id; })) return null;
    return { marca: marca, fecha: hoy, envio: o.total.envio, cobro_envio: aparte ? 'Aparte' : 'Dentro del precio', condiciones: Object.assign({ idioma: en ? 'Inglés' : 'Español' }, limpias(con || sinCondiciones())), telas: ls.map(function (x, i) {
      var c = o.lineas[i];
      return { tela: x.tela.id, precio: c.precio, coste: c.coste, metros: c.metros, envio: c.total.envio };
    }) };
  }

  /** El número de una oferta para ordenar: «OF.12» → 12. */
  function numero(id) { return Number(String(id || '').replace(/^\D+/, '')) || 0; }
  function dia10(f) { return String(f || '').slice(0, 10); }
  /**
   * Las ofertas guardadas, de la última a la primera: { id, marca, fecha, envio, aparte, metros, telas, factura, gana,
   * lineas: [{ id, tela, precio, metros, coste, envio, factura, gana, conEnvio (lo que le sale el metro a la marca, con el envío) }] }.
   * Las de antes de apuntar los metros (T0796) no tienen total: factura y gana, NaN.
   */
  function ofertas(D) {
    var de = {};
    (D.filas('PROPUESTAS') || []).forEach(function (p) { if (p.ID_OFERTA && !p._nueva) (de[p.ID_OFERTA] = de[p.ID_OFERTA] || []).push(p); });
    return (D.filas('OFERTAS') || []).filter(function (o) { return o.ID && !o._nueva && de[o.ID]; }).map(function (o) {
      var aparte = o.COBRO_ENVIO === 'Aparte', env = aNum(o.ENVIO);
      var r = { id: String(o.ID), marca: String(o.ID_MARCA), fecha: dia10(o.FECHA), envio: env, aparte: aparte, metros: 0, telas: 0, factura: 0, gana: 0 };
      // T0798: sus condiciones, como se escriben; el idioma, vacío en las de antes de apuntarlas.
      var ant = aNum(o.ANTICIPO), num = function (v) { var n = aNum(v); return n > 0 ? String(n) : ''; };
      r.idioma = String(o.IDIOMA || ''); r.con = { ant: ant > 0 ? String(Math.round(ant * 100)) : '', resto: String(o.RESTO || ''), sem: num(o.SEMANAS), dias: num(o.VALIDEZ) };
      r.lineas = de[o.ID].slice().sort(function (x, y) { return numero(x.ID) - numero(y.ID); }).map(function (p) {
        var m = aNum(p.METROS), pr = aNum(p.PRECIO), e = aNum(p.ENVIO), c = aNum(p.COSTE), con = m > 0;
        var x = { id: String(p.ID), tela: String(p.ID_TELA), precio: pr, metros: con ? m : NaN, coste: c, envio: con && !(e > 0) && env > 0 ? 0 : e, factura: con ? r2(pr * m) : NaN };
        // El COSTE lleva el envío por metro, redondeado: sin él vuelve a ser el céntimo exacto de la tela con el arancel.
        x.gana = con && x.envio >= 0 ? r2(x.factura + (aparte ? x.envio : 0) - r2(r2(c - x.envio / m) * m) - x.envio) : NaN;
        x.conEnvio = aparte ? (con ? r2(pr + x.envio / m) : NaN) : pr;
        r.metros += x.metros; r.telas += x.factura; r.gana += x.gana;
        return x;
      });
      r.metros = r2(r.metros); r.telas = r2(r.telas); r.gana = r2(r.gana); r.factura = r2(r.telas + (aparte ? env : 0));
      return r;
    }).sort(function (x, y) { return numero(y.id) - numero(x.id); });
  }
  /** La oferta guardada hoy que es esta misma (la marca, el envío y las mismas telas con sus metros y su precio), o null. */
  function laMisma(os, g) {
    if (!g) return null;
    var cl = function (xs) { return xs.map(function (x) { return [x.tela, r2(x.precio), r2(x.metros)].join('|'); }).sort().join(';'); }, k = cl(g.telas);
    var cs = function (c) { return [c.anticipo, c.resto, c.semanas, c.validez].map(function (v) { return v || ''; }).join('|'); }; // T0798: con otras condiciones es otra; en otro idioma, no
    return os.filter(function (o) { return o.marca === String(g.marca) && o.fecha === g.fecha && r2(o.envio) === r2(g.envio) && o.aparte === (g.cobro_envio === 'Aparte') && cl(o.lineas) === k && cs(limpias(o.con)) === cs(g.condiciones || {}); })[0] || null;
  }
  /* ---------- T0798 · Pasar una oferta a pedido ---------- */

  /** El pedido (VENTAS) que salió de una oferta, o null. */
  function pedidoDe(ventas, id) { return (ventas || []).filter(function (v) { return v.ID_OFERTA && !v._nueva && String(v.ID_OFERTA) === String(id); })[0] || null; }
  /**
   * Lo que queda de una oferta si solo aceptan parte de sus telas (no = { 'PP-0004': true }, las que no quieren): { lineas,
   * metros, factura (lo que paga la marca), gana (NaN si alguna no tiene su coste), perdida, poco, menos (falta alguna) }, o null
   * sin ninguna. El envío es el de todo el pedido: no baja aunque vayan menos telas.
   */
  function aceptada(o, no, a) {
    var ls = o.lineas.filter(function (x) { return !no[x.id]; });
    if (!ls.length || isNaN(o.factura)) return null;
    var r = { lineas: ls, metros: 0, factura: o.aparte ? o.envio : 0, gana: o.aparte ? 0 : -o.envio, menos: ls.length < o.lineas.length };
    ls.forEach(function (x) { r.metros = r2(r.metros + x.metros); r.factura = r2(r.factura + x.factura); r.gana = r2(r.gana + x.factura - r2(r2(x.coste - x.envio / x.metros) * x.metros)); });
    r.perdida = r.gana < 0; r.poco = !r.perdida && r.gana < a.minimo;
    return r;
  }
  /** Cómo se llama ese pedido: «Bordado taupe y 2 telas más, 190 m». ts = las de telas(). */
  function nombrePedido(ls, ts) {
    var t = ts.filter(function (x) { return x.id === ls[0].tela; })[0], c = t ? String(t.color || '').split(',')[0].trim().toLowerCase() : '', n = ls.length - 1;
    return (t && (t.tec || c) ? [t.tec, c].filter(Boolean).join(' ') : ls[0].tela) + (n ? ' y ' + n + (n > 1 ? ' telas más' : ' tela más') : '') + ', ' + enMetros(ls.reduce(function (s, x) { return r2(s + x.metros); }, 0));
  }
  /** Lo que recibe oferta_pedido. p = { no, fecha, ant }; en las notas, el pago y el plazo que se le dijeron, con el anticipo de ahora. */
  function paraPedido(o, p, ts) {
    var ls = o.lineas.filter(function (x) { return !p.no[x.id]; }), ant = entero(p.ant, 100);
    return { oferta: o.id, fecha: p.fecha, nombre: nombrePedido(ls, ts), telas: ls.map(function (x) { return x.id; }), anticipo: ant ? ant / 100 : null,
      notas: condiciones(Object.assign({}, o.con, { ant: String(ant || ''), dias: '' }), false, o.fecha).join('\n') };
  }
  /** Las demás ofertas con esa tela, para comparar entre marcas: { of, marca, fecha, conEnvio, metros, precio, aparte }. */
  function conTela(os, tela, sin) {
    var r = [];
    os.forEach(function (o) { if (o.id !== sin) o.lineas.forEach(function (x) { if (x.tela === tela) r.push({ of: o.id, marca: o.marca, fecha: o.fecha, conEnvio: x.conEnvio, metros: x.metros, precio: x.precio, aparte: o.aparte }); }); });
    return r;
  }
  /**
   * Buscar entre las guardadas: por su número (OF.6, of6, 6), por la marca (su nombre o su código) o por la tela (su código como
   * lo escribe Marta, «bor41», su técnica o su color). Cada palabra, en alguno de ellos. → [{ o, tela (la que casa, o '') }]
   */
  function buscarOfertas(D, os, q) {
    var ps = plano(q).trim().split(/\s+/).filter(Boolean), ts = {};
    if (!ps.length) return os.map(function (o) { return { o: o, tela: '' }; });
    var solo = /^(?:of\.?)?(\d+)$/.exec(ps.join(''));
    (D.filas('TELAS') || []).forEach(function (t) { ts[t.ID] = plano([t.ID, nombre(D, 'TECNICAS', (D.fila('DISENOS', t.ID_DISENO) || {}).ID_TECNICA), t.COLOR].join(' ')); });
    var es = function (p, id, txt) { return txt.indexOf(p) >= 0 || UNT.casaCodigo(p, id) > 0; };
    return os.map(function (o) {
      if (solo) return Number(solo[1]) === numero(o.id) ? { o: o, tela: '' } : null;
      var suMarca = plano(nombre(D, 'MARCAS', o.marca) + ' ' + o.marca), tela = '', bien = ps.every(function (p) {
        if (es(p, o.marca, suMarca)) return true;
        var x = o.lineas.filter(function (l) { return es(p, l.tela, ts[l.tela] || plano(l.tela)); })[0];
        if (x && !tela) tela = x.tela;
        return !!x;
      });
      return bien ? { o: o, tela: tela } : null;
    }).filter(Boolean);
  }
  /**
   * Lo que ha comprado una marca, del último al primero, de sus pedidos (VENTAS) y de las facturas sin pedido: [{ fecha, texto,
   * precio (€/m), importe }]. El precio por metro, el de su factura si es de una sola tela; si no, el importe entre los metros del pedido (sus
   * telas o los que dice su nombre) cuando es de una sola tela; si no se sabe, solo el importe.
   * F = { ventas, ventaLineas, facturas, lineas, contrapartes }.
   */
  function pedidos(F, marca) {
    var cs = {}, de = function (xs, c, id) { return (xs || []).filter(function (x) { return String(x[c]) === String(id); }); };
    (F.contrapartes || []).forEach(function (c) { if (String(c.ID_MARCA) === String(marca)) cs[c.ID] = 1; });
    var fs = (F.facturas || []).filter(function (f) { return f.TIPO === 'Emitida' && f.ESTADO !== 'Anulada' && f.CLASE !== 'Rectificativa' && cs[f.ID_CONTRAPARTE]; });
    var telasDe = function (f) { return de(F.lineas, 'ID_FACTURA', f.ID).filter(function (l) { return String(l.UNIDAD) === 'm' && aNum(l.CANTIDAD) > 0; }); };
    var r = (F.ventas || []).filter(function (v) { return cs[v.ID_CONTRAPARTE] && !v._nueva; }).map(function (v) {
      var x = { fecha: dia10(v.FECHA), texto: String(v.NOMBRE || ''), precio: NaN, importe: aNum(v.IMPORTE) }, ls = [];
      de(fs, 'ID_VENTA', v.ID).forEach(function (f) { ls = ls.concat(telasDe(f)); });
      if (ls.length === 1) { x.precio = aNum(ls[0].PRECIO); return x; }
      if (ls.length || !(x.importe > 0)) return x;
      var vs = de(F.ventaLineas, 'ID_VENTA', v.ID), suyo = vs.length === 1 ? aNum(vs[0].PRECIO) : NaN, m = vs.length === 1 ? aNum(vs[0].CANTIDAD) : NaN, en = x.texto.match(/\d+(?:[.,]\d+)?(?= ?m\b)/g) || [];
      if (!vs.length && en.length === 1) m = aNum(en[0]);
      if (suyo > 0) x.precio = suyo; // T0798: el de su oferta, sin el envío aparte
      else if (m > 0) x.precio = r2(x.importe / m);
      return x;
    }).concat(fs.filter(function (f) { return !f.ID_VENTA; }).map(function (f) {
      var ls = telasDe(f), uno = ls[0], cod = uno ? String(uno.CONCEPTO || '').split(' · ').pop() : '';
      return { fecha: dia10(f.FECHA), texto: uno ? cod + ', ' + enMetros(aNum(uno.CANTIDAD)) + (ls.length > 1 ? ' y ' + (ls.length - 1) + ' más' : '') : String(f.NUMERO || ''), precio: ls.length === 1 ? aNum(uno.PRECIO) : NaN, importe: aNum(f.BASE) };
    }));
    return r.sort(function (x, y) { return y.fecha.localeCompare(x.fecha); });
  }
  /** Los días entre dos fechas, dichos: «hoy», «ayer», «hace 8 días». */
  function hace(f, hoy) {
    var n = Math.round((Date.parse(hoy) - Date.parse(dia10(f))) / 864e5);
    return isNaN(n) ? '' : n <= 0 ? 'hoy' : n === 1 ? 'ayer' : 'hace ' + n + ' días';
  }

  /* ---------- T0659 · Lo que suele ganar por metro, de sus facturas ---------- */

  /** Con menos líneas de factura con tela que estas, no se propone nada; y cada propuesta pide estas ventas parecidas. */
  var SUELES = { lineas: 10, ventas: 3, ambas: 2 };

  /**
   * Lo que ganó en cada venta de una tela de Mis telas: las líneas de sus facturas emitidas (sin las anuladas) cuyo concepto
   * acaba en el código de la tela (como las escribe Economía). Lo ganado es su precio por metro menos lo que esa tela le
   * cuesta HOY (el cambio y el arancel de sus ajustes, como Mis telas; T0783: sin el envío, que es de cada pedido y no se
   * guarda): los de aquel día no se guardan. Sin el coste de la tela o sin el arancel, esa línea no cuenta; el envío escrito a
   * mano tampoco (no es una tela).
   * F = { lineas: FACTURA_LINEAS, facturas: FACTURAS, contrapartes: CONTRAPARTES } →
   * [{ numero, fecha, marca (ID_MARCA de su contraparte), tela, tec, m (metros), precio, gana }], de la más nueva a la más vieja.
   */
  function vendido(D, F, a) {
    var ts = {}, fac = {}, ctr = {};
    telas(D).forEach(function (t) { ts[t.id] = t; });
    (F.facturas || []).forEach(function (f) { if (f.ID) fac[String(f.ID)] = f; });
    (F.contrapartes || []).forEach(function (c) { if (c.ID) ctr[String(c.ID)] = c; });
    var r = [];
    (F.lineas || []).forEach(function (l) {
      var f = fac[String(l.ID_FACTURA)];
      if (!f || String(f.TIPO) !== 'Emitida' || String(f.ESTADO) === 'Anulada') return;
      var cod = String(l.CONCEPTO || '').split(' · ').pop().trim(), t = ts[cod];
      if (!t || (l.UNIDAD && String(l.UNIDAD) !== 'm')) return;
      var coste = sinEnvio(t, a), precio = aNum(l.PRECIO), m = aNum(l.CANTIDAD);
      if (isNaN(coste) || isNaN(precio) || !(m > 0)) return;
      var c = ctr[String(f.ID_CONTRAPARTE)] || {};
      r.push({ numero: String(f.NUMERO || ''), fecha: String(f.FECHA || '').slice(0, 10), marca: String(c.ID_MARCA || ''), tela: t.id, tec: t.tec, m: m, precio: precio, gana: r2(precio - coste) });
    });
    return r.sort(function (x, y) { return y.fecha.localeCompare(x.fecha) || y.numero.localeCompare(x.numero, 'es', { numeric: true }); });
  }

  /** Lo que suele ganar: lo de en medio de las ventas, pesando cada una por sus metros, redondeado a 0,50 €. */
  function deEnMedio(vs) {
    var s = vs.slice().sort(function (x, y) { return x.gana - y.gana; }), tot = 0, acc = 0, i;
    for (i = 0; i < s.length; i++) tot += s[i].m;
    for (i = 0; i < s.length; i++) { acc += s[i].m; if (acc >= tot / 2) return Math.round(s[i].gana * 2) / 2; }
    return NaN;
  }

  /** «los bordados», «los lisos»; «las telas de ikat». */
  function deLaTecnica(tec) {
    var t = String(tec || '').toLowerCase();
    return /[aeiou]$/.test(t) && t.indexOf(' ') < 0 ? 'los ' + t + 's' : 'las telas de ' + t;
  }

  /**
   * T0659 · La propuesta de «Ganas» (la más parecida que haya), o null: esa tela a esa marca (2 ventas), esa tela (3) o, si no,
   * su técnica (3), y esa marca (3). Nada si en total hay menos de 10 ventas con tela. vs = vendido(…), marca = { id, nombre }
   * o null, t = la tela elegida o null. → { gana, que: 'ambas' | 'tela' | 'tecnica' | 'marca', texto, ventas }
   */
  function sueles(vs, marca, t) {
    if (!vs || vs.length < SUELES.lineas) return null;
    var de = function (f) { return vs.filter(f); }, id = t && t.id, m = marca && marca.id;
    var hay = function (que, ventas, min, txt) { return ventas.length >= min ? { gana: deEnMedio(ventas), que: que, texto: txt, ventas: ventas } : null; };
    var p = null;
    if (id && m) p = hay('ambas', de(function (v) { return v.tela === id && v.marca === m; }), SUELES.ambas, 'A ' + marca.nombre + ' esta tela se la vendes ganando unos');
    if (!p && id) p = hay('tela', de(function (v) { return v.tela === id; }), SUELES.ventas, 'Con esta tela sueles ganar unos');
    if (!p && t && t.tec) p = hay('tecnica', de(function (v) { return v.tec === t.tec; }), SUELES.ventas, 'Con ' + deLaTecnica(t.tec) + ' sueles ganar unos');
    if (!p && m) p = hay('marca', de(function (v) { return v.marca === m; }), SUELES.ventas, 'Con ' + marca.nombre + ' sueles ganar unos');
    return p && !isNaN(p.gana) ? p : null;
  }

  var CALC = { arancelDe: arancelDe, sinEnvio: sinEnvio, fotoMini: fotoMini, detalleTela: detalleTela, falta: falta, interesan: interesan, enMetros: enMetros, redondo: redondo, vendido: vendido, sueles: sueles, SUELES: SUELES, whatsapp: whatsapp, copiable: copiable, paganHoy: paganHoy, frenteA: frenteA, aNum: aNum, cifra: cifra, ajustes: ajustes, telas: telas, costeEur: costeEur, envioMetro: envioMetro,
    precioDe: precioDe, ganaDe: ganaDe, comparativa: comparativa, equivalencia: equivalencia, claseDe: claseDe, partesDeTexto: partesDeTexto, familiaDe: familiaDe, productosDe: productosDe, exige: exige, quePrecio: quePrecio, calcular: calcular, ofrecer: ofrecer,
    oferta: oferta, mensaje: mensaje, paraGuardar: paraGuardar, numero: numero, ofertas: ofertas, laMisma: laMisma, conTela: conTela, buscarOfertas: buscarOfertas, pedidos: pedidos, hace: hace,
    nombreEn: nombreEn, sinCondiciones: sinCondiciones, limpias: limpias, condiciones: condiciones, condicionesDe: condicionesDe, enIngles: enIngles, pedidoDe: pedidoDe, aceptada: aceptada, nombrePedido: nombrePedido, paraPedido: paraPedido };
  if (typeof window === 'undefined' || !window.UN) { if (typeof module !== 'undefined') module.exports = CALC; return; }

  /* ======================= pantalla ======================= */

  function texto(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function eur(n, u) { return cifra(n) + ' €' + (u === false ? '' : '/m'); }

  window.UN.registrar('PRECIO', {
    abrir: function (el, ctx) {
      var T = ctx.tablas;
      var D = { filas: function (t) { return T.filas(t) || []; }, fila: function (t, id) { return id === '' || id == null ? null : T.fila(t, id); } };
      var factura = (ctx.secciones || []).some(function (x) { return x.id === 'ECONOMIA'; });
      // T0797: las ofertas con su número están en la base. En la app del Excel (retirada; queda para comparar), solo se copian.
      var GUARDA = !!(window.UG && window.UG.supabase);
      // T0798: pasar a pedido, si ve Pedidos; y el inglés, si está su vocabulario.
      var PEDIDOS = GUARDA && factura && (ctx.secciones || []).some(function (x) { return x.id === 'PEDIDOS'; }), INGLES = !!vocab();
      // T0659: lo que suele ganar y (T0797) lo último que compró salen de sus facturas y pedidos, que solo ve quien ve Economía
      // (Marta y Equipo, T0721); a los demás ni se le piden.
      var FACTURAS = factura ? ['FACTURAS', 'FACTURA_LINEAS', 'CONTRAPARTES'].concat(GUARDA ? ['VENTAS', 'VENTA_LINEAS'] : []) : [], facturasLeidas = false;
      /** Una tela de la oferta, como está escrita: su tela, los metros, lo que gana o el precio (modo: lo último escrito) y, si hace falta, su coste. */
      function vacia(o) { return Object.assign({ tela: '', m: '', modo: 'precio', g: '', p: '', mcoste: '', mud: 'inr', mancho: '', mnombre: '' }, o || {}); }
      function nueva(o) { return Object.assign({ marca: '', ls: [vacia()], i: 0, env: '', aparte: false, hecho: null, vista: 'nueva', q: '', ver: '', dentro: false, copiada: '',
        // T0798: con y en, null mientras no los toque (salen los de la última oferta); nens, los nombres en inglés que escribe; gen, el idioma de la guardada; pas, la que se pasa a pedido.
        con: null, conAb: false, en: null, nens: {}, gen: null, pas: null }, o || {}); }
      // T0687: desde la ficha de una tela o de una marca llega ya puesta (?s=precio&tela=BOR-004-01 o &marca=M-002); T0797: desde una
      // oferta de la ficha, se abre esa (?s=precio&ficha=OF.6).
      var url = new URLSearchParams(location.search), abrirOf = GUARDA ? url.get('ficha') || '' : '';
      var S = nueva({ marca: url.get('marca') || '', ls: [vacia({ tela: url.get('tela') || '' })], vista: abrirOf ? 'guardadas' : 'nueva', ver: abrirOf, dentro: !!abrirOf });
      // T1085: si va a otra sección a mirar algo y vuelve, la oferta a medias sigue ahí (S cambia de objeto al empezar otra: por eso, con get y set).
      if (ctx.recordar) ctx.recordar({ get S() { return S; }, set S(v) { S = Object.assign(nueva(v), { yendo: false, pas: null }); } }, ['S']);

      function campoCon(k, et, ud) { return '<label class="u-campo"><span class="u-etiqueta">' + et + '</span><span class="pr-ud pr-ud-l"><input id="pr-k-' + k + '" inputmode="numeric" maxlength="3" autocomplete="off"><i>' + ud + '</i></span></label>'; }
      el.innerHTML = (GUARDA ? '<div class="pr-seg pr-vistas" role="group" aria-label="Ofertas"><button type="button" data-vista="nueva">Nueva</button><button type="button" data-vista="guardadas">Guardadas</button></div>' : '') +
        '<div id="pr-nueva"><p class="u-nota n-ayuda">Con los metros y el envío, lo que facturas y lo que ganas en todo el pedido.' + (GUARDA ? ' Al copiarla para WhatsApp, la oferta se guarda con su número.' : '') + '</p>' +
        '<div class="pr-barra" id="pr-barra" aria-hidden="true"></div>' +
        '<div class="pr-calc">' +
        '<section class="pr-caja u-campos" aria-label="Datos">' +
          '<label class="u-campo"><span class="u-etiqueta">Para</span><select id="pr-marca" data-elegir="marca"></select></label>' +
          '<div class="pr-ult" id="pr-ult" hidden></div>' +
          '<div class="pr-reu" id="pr-reu" hidden></div>' +
          '<div class="pr-telas"><p class="u-etiqueta" id="pr-n-telas" hidden></p><div id="pr-antes"></div>' +
          '<div class="pr-ab" id="pr-ab">' +
          '<label class="u-campo"><span class="u-etiqueta">Tela</span><select id="pr-tela" data-elegir="tela"></select><span class="u-nota u-cifra" id="pr-n-tela" hidden></span></label>' +
          '<div class="u-bloque pr-manual" id="pr-manual" hidden><p class="u-nota" id="pr-manual-t"></p>' +
            '<label class="u-campo" id="pr-c-nombre"><span class="u-etiqueta">Nombre para el cliente</span><input id="pr-mnombre" autocomplete="off" placeholder="Lino lavado arena">' +
            '<span class="u-nota">Lo que verá la marca en WhatsApp.</span></label><div class="pr-dos">' +
            '<label class="u-campo"><span class="u-etiqueta">Coste del proveedor</span><span class="pr-ud"><input id="pr-mcoste" inputmode="decimal" autocomplete="off"><i id="pr-mud-t">₹/m</i></span></label>' +
            '<label class="u-campo"><span class="u-etiqueta">En</span><select id="pr-mud"><option value="inr">Rupias</option><option value="eur">Euros</option></select></label></div>' +
            '<label class="u-campo" id="pr-c-ancho"><span class="u-etiqueta">Ancho (si lo sabes)</span><span class="pr-ud"><input id="pr-mancho" inputmode="numeric" autocomplete="off"><i>cm</i></span>' +
            '<span class="u-nota">Para comparar por m² con lo que paga la marca.</span></label></div>' +
          '<label class="u-campo"><span class="u-etiqueta">Metros</span><span class="pr-ud"><input id="pr-metros" inputmode="decimal" autocomplete="off"><i>m</i></span></label>' +
          '<div class="pr-dos"><label class="u-campo" id="pr-c-gana"><span class="u-etiqueta">Ganas</span><span class="pr-ud"><input id="pr-gana" inputmode="decimal" autocomplete="off"><i>€/m</i></span></label>' +
            '<label class="u-campo" id="pr-c-precio"><span class="u-etiqueta">o pon el precio</span><span class="pr-ud"><input id="pr-precio" inputmode="decimal" autocomplete="off"><i>€/m</i></span></label></div>' +
          '<div class="pr-sueles" id="pr-sueles" hidden></div>' +
          '<button type="button" class="u-btn-texto pr-quitar" id="pr-quitar" data-quitar hidden>Quitar esta tela</button></div>' +
          '<div id="pr-desp"></div><button type="button" class="u-btn" id="pr-otra" data-otra>Añadir otra tela</button></div>' +
          '<label class="u-campo"><span class="u-etiqueta">Envío de todo el pedido</span><span class="pr-ud"><input id="pr-etotal" inputmode="decimal" autocomplete="off"><i>€</i></span></label>' +
          '<div class="u-campo"><span class="u-etiqueta" id="pr-env-et">A la marca, el envío se lo cobras</span>' +
            '<div class="pr-seg pr-seg-dos" role="group" aria-labelledby="pr-env-et"><button type="button" data-aparte="no" aria-pressed="true">Dentro del precio</button><button type="button" data-aparte="si" aria-pressed="false">Aparte</button></div></div>' +
          '<div class="pr-con"><div class="pr-con-c"><span class="u-etiqueta">Condiciones para la marca</span><button type="button" class="u-btn-texto" id="pr-con-b" data-con></button></div><div id="pr-con-l"></div>' +
            '<div id="pr-con-f" hidden><div class="pr-dos">' + campoCon('ant', 'Anticipo', '%') +
            '<label class="u-campo"><span class="u-etiqueta">El resto</span><select id="pr-k-resto"><option value="">Sin decirlo</option>' + Object.keys(RESTOS).map(function (x) { return '<option>' + x + '</option>'; }).join('') + '</select></label>' +
            campoCon('sem', 'Entrega en', 'semanas') + campoCon('dias', 'Válida durante', 'días') + '</div><p class="u-nota">Lo que dejes vacío no sale en el texto.</p></div></div>' +
        '</section>' +
        '<div class="pr-lado"><section class="pr-caja" id="pr-res" aria-live="polite"></section><section class="pr-caja" id="pr-texto" hidden></section><section class="pr-caja" id="pr-otras" hidden></section><section class="pr-caja" id="pr-comp"></section></div>' +
        '</div></div>' +
        (GUARDA ? '<div class="pr-gu" id="pr-gu" hidden><div class="pr-gu-l"><label class="u-campo"><span class="u-etiqueta">Busca por tela, marca o número</span><input type="search" id="pr-q" autocomplete="off" autocapitalize="off" spellcheck="false"></label>' +
          '<div class="pr-caja pr-lis" id="pr-lis"></div></div><section class="pr-caja" id="pr-det" aria-live="polite" hidden></section></div>' : '');
      var $ = function (id) { return el.querySelector('#' + id); };
      var CAMPOS = { 'pr-metros': 'm', 'pr-gana': 'g', 'pr-precio': 'p', 'pr-mcoste': 'mcoste', 'pr-mud': 'mud', 'pr-mancho': 'mancho', 'pr-mnombre': 'mnombre' };

      function listas() {
        var ms = D.filas('MARCAS').filter(function (m) { return m.ID; }), grupo = function (l) { return ms.filter(function (m) { return (m.LISTA === 'Cliente') === l; }); };
        var op = function (m) { return '<option value="' + texto(m.ID) + '">' + texto(m.NOMBRE || m.ID) + '</option>'; };
        var orden = function (a, b) { return String(a.NOMBRE || '').localeCompare(String(b.NOMBRE || ''), 'es'); };
        $('pr-marca').innerHTML = '<option value="">Sin elegir</option>' +
          '<optgroup label="Clientes">' + grupo(true).sort(orden).map(op).join('') + '</optgroup>' +
          '<optgroup label="Prospección">' + grupo(false).sort(orden).map(op).join('') + '</optgroup>';
        $('pr-marca').value = S.marca;
        if (S.marca && $('pr-marca').value !== S.marca) S.marca = '';
        var a = ajustes(D), ts = misTelas(), hay = {};
        ts.forEach(function (t) { hay[t.id] = 1; });
        S.ls.forEach(function (x) { if (x.tela && x.tela !== 'otra' && !hay[x.tela]) x.tela = ''; }); // una tela que ya no está (descartada) no se queda puesta
        $('pr-tela').innerHTML = '<option value="">Elige una tela</option>' + ts.map(function (t) {
          // T0775: el código en negrita, debajo técnica y color, su muestra y lo que le cuesta (elegir.js: data-foto, data-sub, data-cifra).
          var c = sinEnvio(t, a), cuesta = isNaN(c) ? '' : 'te cuesta ' + eur(c) + ' sin envío'; // T0783: con el arancel
          return '<option value="' + texto(t.id) + '" data-foto="' + texto(t.foto) + '" data-sub="' + texto(detalleTela(t)) + '" data-cifra="' + texto(isNaN(t.inr) ? 'sin coste aún' : cuesta) + '">' + texto(t.id) + '</option>';
        }).join('') + '<option value="otra" data-siempre>Otra: escribo el coste</option>';
        $('pr-tela').value = una().tela;
      }
      /** Las telas que se pueden elegir; las de una oferta que se repite, aunque se hayan descartado después. */
      function misTelas() { return telas(D, S.ls.filter(function (x) { return x.vieja; }).map(function (x) { return x.tela; })); }
      function una() { return S.ls[S.i]; }
      /** Lo de la tela abierta, a sus campos (al abrir otra, al añadirla o al quitarla). */
      function campos() {
        var x = una();
        $('pr-tela').value = x.tela;
        Object.keys(CAMPOS).forEach(function (id) { $(id).value = x[CAMPOS[id]]; });
        $('pr-etotal').value = S.env;
      }
      /** La tela de una línea, con su coste escrito a mano si es «Otra» o si no lo tiene en Mis telas. */
      function telaDe(x, ts) {
        var c = aNum(x.mcoste), eurs = x.mud === 'eur';
        if (x.tela === 'otra') return { id: '', nombre: x.mnombre.trim(), diseno: '', inr: eurs ? NaN : c, eur: eurs ? c : NaN, ancho: aNum(x.mancho), otra: true };
        var t = ts.filter(function (y) { return y.id === x.tela; })[0] || null;
        // T0687: una tela de Mis telas sin coste del proveedor: se escribe aquí mismo (solo para esta cuenta, no se guarda en la tela).
        if (t && isNaN(t.inr)) t = Object.assign({}, t, { inr: eurs ? NaN : c, eur: eurs ? c : NaN, escrito: true });
        return t;
      }
      /** La cuenta de ahora: { ls (cada línea con su tela), o (lo de oferta()), a }. */
      function cuenta() {
        var a = ajustes(D), ts = misTelas();
        var ls = S.ls.map(function (x) { return { tela: telaDe(x, ts), metros: x.m, gana: x.g, precio: x.p, modo: x.modo }; });
        ls.forEach(function (x) { x.tela = conEn(x.tela); });
        return { ls: ls, o: oferta(ls, { total: S.env, aparte: S.aparte }, a), a: a };
      }
      /** Al recoger una tela, su precio ya no se mueve solo (al añadir metros de otra, el envío por metro baja). */
      function fija(i) {
        var x = S.ls[i], c = cuenta().o.lineas[i];
        if (x.modo === 'gana' && c.precio > 0) { x.modo = 'precio'; x.p = cifra(c.precio); }
      }
      /** T0798 · La tela con el nombre en inglés que ha escrito Marta, si ha hecho falta. */
      function claveEn(t) { return t.id || 'm:' + t.nombre; }
      function conEn(t) { return t && S.nens[claveEn(t)] ? Object.assign({}, t, { en: S.nens[claveEn(t)] }) : t; }
      function sinIngles(t) { return !!t && !nombreEn(Object.assign({}, t, { en: '' })); }
      /** Las condiciones y el idioma de la oferta que se escribe: los que ha puesto o los de la última. */
      function con(os) { return S.con || condicionesDe(D, os || (GUARDA ? ofertas(D) : []), S.marca); }
      function en(os) { return INGLES && (S.en === null ? enIngles(os || (GUARDA ? ofertas(D) : []), S.marca) : S.en); }
      /** Pinta una caja sin que se pierda lo que se está escribiendo en ella. */
      function sinPerder(f) {
        var x = document.activeElement, id = x && el.contains(x) ? x.id : '', p = null, y;
        try { p = x.selectionStart; } catch (e) {}
        f();
        if (id && (y = $(id)) && y !== x) { y.focus({ preventScroll: true }); try { if (p !== null) y.setSelectionRange(p, p); } catch (e) {} }
      }
      function segIdioma(ingles) {
        return !INGLES ? '' : '<div class="pr-seg" role="group" aria-label="Idioma del texto">' + [['es', 'Español'], ['en', 'Inglés']].map(function (x) { return '<button type="button" data-en="' + x[0] + '" aria-pressed="' + ((x[0] === 'en') === ingles) + '">' + x[1] + '</button>'; }).join('') + '</div>';
      }
      /** Los nombres en inglés que hay que escribir (T0798): los de las telas que el vocabulario no sabe decir. */
      function nombresEn(ts) {
        var ya = {};
        return ts.filter(function (t) { var k = t && claveEn(t); return t && (t.id || t.nombre) && sinIngles(t) && !ya[k] && (ya[k] = 1); }).map(function (t, i) {
          return '<label class="u-campo"><span class="u-etiqueta">Nombre en inglés de «' + texto(t.id ? [t.tec, t.color].filter(Boolean).join(' ') : t.nombre) + '»</span><input id="pr-nen-' + i + '" data-nen="' + texto(claveEn(t)) + '" autocomplete="off" placeholder="Washed linen, sand" value="' + texto(S.nens[claveEn(t)] || '') + '"></label>';
        }).join('');
      }
      function nombreMarca(id) { return nombre(D, 'MARCAS', id) || String(id || ''); }

      function pintar(desde) {
        if (!ctx.abierta()) return;
        var nu = S.vista === 'nueva';
        Array.prototype.forEach.call(el.querySelectorAll('[data-vista]'), function (x) { x.setAttribute('aria-pressed', x.getAttribute('data-vista') === S.vista ? 'true' : 'false'); });
        $('pr-nueva').hidden = !nu;
        if (GUARDA) $('pr-gu').hidden = nu;
        if (!nu) { pintarGuardadas(); return; }
        var C = cuenta(), a = C.a, o = C.o, x = una(), t = C.ls[S.i].tela, r = o.lineas[S.i], varias = S.ls.length > 1;
        var escribir = x.tela === 'otra' || !!(t && t.escrito);
        $('pr-manual').hidden = !escribir;
        $('pr-c-ancho').hidden = x.tela !== 'otra';
        $('pr-c-nombre').hidden = x.tela !== 'otra';
        $('pr-manual-t').textContent = x.tela === 'otra' ? '' : 'Esta tela no tiene el coste del proveedor en Mis telas. Escríbelo aquí: solo cuenta para este precio.';
        $('pr-manual-t').hidden = x.tela === 'otra';
        $('pr-mud-t').textContent = x.mud === 'eur' ? '€/m' : '₹/m';
        Array.prototype.forEach.call(el.querySelectorAll('[data-aparte]'), function (y) { y.setAttribute('aria-pressed', (y.getAttribute('data-aparte') === 'si') === S.aparte ? 'true' : 'false'); });
        $('pr-c-gana').classList.toggle('pr-activo', x.modo === 'gana');
        $('pr-c-precio').classList.toggle('pr-activo', x.modo === 'precio');
        // El otro de los dos, al momento (sin tocar el que se está escribiendo).
        if (desde !== 'gana' && x.modo === 'precio') $('pr-gana').value = x.g = isNaN(r.gana) ? '' : cifra(r.gana);
        if (desde !== 'precio' && x.modo === 'gana') $('pr-precio').value = x.p = isNaN(r.precio) ? '' : cifra(r.precio);
        var sin = t ? sinEnvio(t, a) : NaN;
        $('pr-n-tela').hidden = isNaN(sin);
        $('pr-n-tela').textContent = isNaN(sin) ? '' : 'Te cuesta ' + eur(sin) + ' con el arancel, sin el envío.';
        // T0797: las telas ya puestas, recogidas en una línea; se abren al tocarlas.
        $('pr-n-telas').hidden = !varias;
        $('pr-n-telas').textContent = S.ls.length + ' telas';
        var recogida = function (y, i) {
          var tt = C.ls[i].tela, c = o.lineas[i];
          return '<button type="button" class="pr-li" data-linea="' + i + '">' + (muestra(tt, 'pr-barra-m') || '<span class="pr-barra-m" aria-hidden="true"></span>') +
            '<span class="pr-reu-t"><b>' + texto(tt ? tt.color || tt.nombre || 'Otra tela' : 'Sin elegir') + '</b><span class="u-nota">' + texto(tt ? tt.id : '') + '</span></span>' +
            '<span class="pr-li-d u-cifra"><b>' + (c.metros > 0 ? enMetros(c.metros) : 'Sin metros') + '</b><span class="u-nota">' + (c.precio > 0 ? eur(c.precio) : 'Sin precio') + '</span></span></button>';
        };
        $('pr-antes').innerHTML = S.ls.slice(0, S.i).map(recogida).join('');
        $('pr-desp').innerHTML = S.ls.slice(S.i + 1).map(function (y, j) { return recogida(y, S.i + 1 + j); }).join('');
        $('pr-ab').classList.toggle('pr-varias', varias);
        $('pr-quitar').hidden = !varias;
        $('pr-otra').disabled = C.ls.some(function (y) { return !y.tela || !(aNum(y.metros) > 0); });

        var os = GUARDA ? ofertas(D) : [], marca = S.marca ? D.fila('MARCAS', S.marca) : null, para = marca ? String(marca.NOMBRE || marca.ID) : 'el cliente';
        ultimo = { C: C, os: os, para: para, con: con(os), en: en(os) };
        pintarCondiciones();
        pintarResultado(C);
        sinPerder(function () { pintarTexto(C, os); });
        pintarUltimas(os);
        pintarReunion();
        pintarSueles(t, marca);
        pintarBarra(C, os);
        var hecha = hechaDe(C);
        $('pr-otras').hidden = !GUARDA || !(t && t.id);
        if (GUARDA && t && t.id) {
          var ot = conTela(os, t.id, hecha ? hecha.id : '');
          $('pr-otras').innerHTML = '<h3 class="pr-h">' + texto(t.id) + ' en otras ofertas</h3>' + (ot.length ? '<p class="u-nota">Precio con el envío, para compararlas igual.</p>' + lasOtras(ot) : '<p class="u-vacio">Es la primera vez que la ofreces.</p>');
        }
        pintarComp(t, r, para);
      }

      var ultimo = null;
      /** Lo que se manda y se guarda de la cuenta de ahora. */
      function textoDe(C) {
        return mensaje(C.ls.map(function (x, i) { var c = C.o.lineas[i]; return { tela: x.tela, metros: c.metros, precio: c.precio, telas: c.total.telas }; }),
          { aparte: S.aparte, envio: C.o.total.envio, factura: C.o.total.factura }, ultimo.en, ultimo.con, hoyISO());
      }
      function sePuedeCopiar(C) { return !!C.o.total && C.o.total.todas && C.ls.every(function (x, i) { return copiable(x.tela, C.o.lineas[i]) && (!ultimo.en || !!nombreEn(x.tela)); }); }
      function paraBase(C) { return GUARDA ? paraGuardar(S.marca, C.ls, C.o, S.aparte, hoyISO(), ultimo.con, ultimo.en) : null; }
      /** T0728 · Lo que se acaba de copiar o de guardar: mientras no cambie, no se guarda otra vez. */
      function claveDe(C) { return JSON.stringify([S.marca, S.aparte, S.env, limpias(ultimo.con), C.ls.map(function (x, i) { return [x.tela && (x.tela.id || x.tela.nombre), x.metros, C.o.lineas[i].precio]; })]); }
      function hechaDe(C) { return S.hecho && S.hecho.clave === claveDe(C) ? S.hecho : null; }

      /** T0797 · Las telas de una oferta, con lo que factura y lo que gana cada una, y el total. xs = [{ que, metros, precio, factura, gana, sel }]. */
      function tabla(xs, t) {
        var n = function (v) { return isNaN(v) ? '' : cifra(v) + ' €'; };
        return '<table class="pr-costes pr-tabla u-cifra"><thead><tr><th scope="col">Tela</th><th scope="col">Facturas</th><th scope="col">Ganas</th></tr></thead><tbody>' + xs.map(function (x) {
          return '<tr' + (x.sel ? ' class="pr-sel"' : '') + '><th scope="row">' + texto(x.que) + '<span class="u-nota">' + (x.metros > 0 ? enMetros(x.metros) + ' a ' : '') + eur(x.precio) + '</span></th><td>' + n(x.factura) + '</td><td' + (x.gana < 0 ? ' class="u-mal"' : '') + '>' + n(x.gana) + '</td></tr>';
        }).join('') + (t.aparte && t.envio > 0 ? '<tr><th scope="row">Envío aparte</th><td>' + cifra(t.envio) + ' €</td><td></td></tr>' : '') +
          (isNaN(t.factura) ? '' : '<tr class="pr-tot"><th scope="row">Total, ' + enMetros(t.metros) + '</th><td>' + n(t.factura) + '</td><td' + (t.gana < 0 ? ' class="u-mal"' : '') + '>' + n(t.gana) + '</td></tr>') + '</tbody></table>';
      }
      /** T0796 · Lo que cuesta: la tela, el arancel y el envío, en todo el pedido (con una sola tela, también por metro). */
      function costes(o, a) {
        var t = o.total, c = o.lineas.length === 1 ? o.lineas[0] : null;
        var fila = function (q, m, tot, cls) { return '<tr' + (cls || '') + '><th scope="row">' + q + '</th>' + (c ? '<td>' + cifra(m) + ' €</td>' : '') + '<td>' + cifra(tot) + ' €</td></tr>'; };
        return '<table class="pr-costes u-cifra"><thead><tr><th scope="col"></th>' + (c ? '<th scope="col">Por metro</th>' : '') + '<th scope="col">' + enMetros(t.metros) + '</th></tr></thead><tbody>' +
          fila(c ? 'Tela' : 'Telas', c && c.base, t.tela) + fila('Arancel, ' + String(r2(a.arancel * 100)).replace('.', ',') + ' %', c && c.arancel, t.arancel) +
          fila('Envío' + (c ? '' : ', repartido por metros (' + eur(r2(t.envio / t.metros)) + ')'), c && c.envio, t.envio) + fila('Total', c && c.coste, t.coste, ' class="pr-tot"') + '</tbody></table>';
      }

      /** T0798 · Las condiciones, recogidas en lo que dirá el texto; «Cambiar» abre sus campos. */
      function pintarCondiciones() {
        var c = ultimo.con, l = condiciones(c, false, hoyISO());
        $('pr-con-b').hidden = S.conAb;
        $('pr-con-b').textContent = l.length ? 'Cambiar' : 'Ponerlas';
        $('pr-con-l').hidden = S.conAb;
        $('pr-con-f').hidden = !S.conAb;
        $('pr-con-l').innerHTML = l.length ? '<ul>' + l.map(function (x) { return '<li>' + texto(x) + '</li>'; }).join('') + '</ul>' : '<p class="u-vacio">Sin poner: el texto no las lleva.</p>';
        ['ant', 'resto', 'sem', 'dias'].forEach(function (k) { var n = $('pr-k-' + k); if (n !== document.activeElement) n.value = c[k]; });
      }

      function pintarResultado(C) {
        var o = C.o, a = C.a, x = o.total, todas = !!x && x.todas, varias = S.ls.length > 1, t = C.ls[S.i].tela, h = '';
        var abierto = function (id) { return el.querySelector('#' + id + '[open]') ? ' open' : ''; };
        // T0796 (maqueta aprobada por Javi): lo primero, lo que gana en todo el pedido; debajo, lo que factura. T0775: con su muestra.
        h += '<div class="pr-cab">' + (!varias && t && !t.otra ? muestra(t, 'pr-muestra') : '') + '<div>';
        if (x) {
          h += '<span class="u-etiqueta">' + (x.perdida ? 'Pierdes con ' : 'Ganas con ') + (!varias ? 'este pedido' : todas ? 'esta oferta' : x.n > 1 ? 'las ' + x.n + ' telas ya puestas' : 'la tela ya puesta') + '</span>' +
            '<p class="pr-grande u-cifra' + (x.perdida ? ' u-mal' : '') + '">' + cifra(Math.abs(x.gana)) + ' €</p>' +
            '<p class="pr-fact u-cifra">Facturas <b>' + cifra(x.factura) + ' €</b> sin IVA' + (S.aparte ? ', con ' + cifra(x.envio) + ' € de envío' : '') + '</p>';
        } else h += '<p class="u-vacio">' + texto(o.falta) + '</p>';
        h += '</div></div>';
        // T0797: el mínimo es de toda la oferta, no de cada tela.
        if (todas && (x.perdida || x.poco)) {
          h += '<div class="pr-aviso u-cifra' + (x.perdida ? ' pr-mal' : '') + '"><p>' + (x.perdida ? '<b>' + (varias ? 'Los precios no cubren' : 'El precio no cubre') + ' lo que te cuesta.</b>' : '<b>Ganas menos de ' + redondo(a.minimo) + '</b>, tu mínimo para que compense.') +
            (isNaN(x.subir) ? '' : ' Con ' + eur(x.subir) + ' más' + (varias ? ' en cada tela' : '') + ' llegas' + (x.perdida ? ' a ' + redondo(a.minimo) : '') + '.') + '</p>' +
            (isNaN(x.subir) ? '' : '<button type="button" class="u-btn" data-subir="' + x.subir + '">Subir ' + eur(x.subir) + '</button>') + '</div>';
        }
        if (x) {
          var j = 0;
          h += tabla(C.ls.filter(function (y, i) { return o.lineas[i].total; }).map(function (y) {
            var c = x.lineas[j++];
            return { que: y.tela.id || y.tela.nombre || 'Otra tela', metros: c.metros, precio: c.precio, factura: c.total.telas, gana: c.total.gana };
          }), { aparte: S.aparte, envio: x.envio, metros: x.metros, factura: x.factura, gana: x.gana });
          if (!todas) h += '<p class="u-vacio">' + texto(o.falta) + '</p>';
          else h += '<details class="pr-origen" id="pr-cuesta"' + abierto('pr-cuesta') + '><summary>Ver lo que te cuesta</summary>' + costes(o, a) + '</details>';
        }
        $('pr-res').innerHTML = h;
      }
      /**
       * T0798 · El texto para la marca, entero y en su idioma, y su botón. T0775 (maqueta aprobada por Javi, opción 2): un solo botón
       * principal, «Copiar para WhatsApp», que además guarda la oferta (T0797: con su número), con «Deshacer». T0728: sin un precio
       * de verdad (o, con «Otra», sin el nombre para el cliente), apagado; la misma oferta no se guarda dos veces el mismo día.
       */
      function pintarTexto(C, os) {
        var caja = $('pr-texto'), t = C.ls[S.i].tela, o = C.o, todas = !!o.total && o.total.todas;
        caja.hidden = !t;
        if (!t) { caja.innerHTML = ''; return; }
        var puede = sePuedeCopiar(C), g = todas ? paraBase(C) : null, hecha = hechaDe(C), ya = !hecha && laMisma(os, g), notas = [];
        var sinNombre = C.ls.some(function (y) { return y.tela && y.tela.otra && !y.tela.nombre; });
        var h = '<div class="pr-tx-c"><h3 class="pr-h">El texto para la marca</h3>' + segIdioma(ultimo.en) + '</div>' +
          (ultimo.en ? nombresEn(C.ls.map(function (y) { return y.tela; })) : '') +
          '<p class="pr-msj u-cifra' + (puede ? '' : ' pr-msj-no') + '" id="pr-msj">' + texto(puede ? textoDe(C) : !todas ? 'Sale aquí cuando la oferta esté completa. ' + o.falta : sinNombre ? 'Escribe el nombre para el cliente y sale aquí.' : 'Escribe el nombre en inglés y sale aquí.') + '</p><div class="pr-acciones">';
        if (hecha) h += '<p class="pr-hecho" role="status"><span>' + (hecha.id ? (hecha.copiada ? 'Copiada y guardada' : 'Guardada') + ' como <b>' + texto(hecha.id) + '</b>' : 'Copiada') + '</span>' +
          (hecha.id ? '<button type="button" class="u-btn-texto" data-deshacer>Deshacer</button>' : '') + '</p>';
        // En el otro idioma se vuelve a poder copiar: es la misma oferta.
        if (!hecha || !hecha.id || !hecha.copiada || hecha.en !== ultimo.en) h += '<button type="button" class="u-btn u-btn-accion" data-whatsapp' + (puede && !S.yendo ? '' : ' disabled') + '>Copiar para WhatsApp</button>';
        if (hecha && hecha.id) h += '<div class="pr-dos"><button type="button" class="u-btn" data-of="' + texto(hecha.id) + '">Verla en Guardadas</button><button type="button" class="u-btn" data-empezar>Empezar otra</button></div>';
        else if (ya) h += '<p class="u-nota">Ya está guardada como <button type="button" class="u-btn-texto" data-of="' + texto(ya.id) + '">' + texto(ya.id) + '</button>.</p>';
        else if (g && puede && !S.yendo) h += '<p class="u-nota">Se guarda como ' + siguiente() + '. <button type="button" class="u-btn-texto" data-guardar>Guardar sin copiar</button></p>';
        h += '</div>';
        if (GUARDA) {
          if (!S.marca) notas.push('Elige para quién y, al copiarla, se guardará con su número.');
          else if (C.ls.some(function (y) { return y.tela && !y.tela.id; })) notas.push('Con una tela que no está en Mis telas, la oferta no se guarda: solo se copia.');
        }
        caja.innerHTML = h + notas.map(function (n) { return '<p class="u-nota">' + n + '</p>'; }).join('');
      }
      /** El número que tendrá la siguiente (lo pone la base; si otra persona guarda a la vez, el que toque). */
      function siguiente() { return 'OF.' + (D.filas('OFERTAS').reduce(function (m, o) { return Math.max(m, o._nueva ? 0 : numero(o.ID)); }, 0) + 1); }
      /** Los pedidos de una marca, del último al primero; null si no se ven (sin Economía) o aún no se han leído. */
      function pedidosDe(id) {
        return facturasLeidas && GUARDA ? pedidos({ ventas: D.filas('VENTAS'), ventaLineas: D.filas('VENTA_LINEAS'), facturas: D.filas('FACTURAS'), lineas: D.filas('FACTURA_LINEAS'), contrapartes: D.filas('CONTRAPARTES') }, id) : null;
      }
      function conEnvioTxt(x) { return isNaN(x.conEnvio) ? eur(x.precio) + ' más el envío' : eur(x.conEnvio); }

      /** T0797 · Al elegir la marca, a cuánto le ofreció la última vez y lo último que ha comprado. */
      function pintarUltimas(os) {
        var caja = $('pr-ult'), h = '';
        caja.hidden = !S.marca || !GUARDA;
        if (caja.hidden) { caja.innerHTML = ''; return; }
        var hecha = ultimo && hechaDe(ultimo.C), u = os.filter(function (o) { return o.marca === S.marca && !(hecha && hecha.id === o.id); })[0], ps = pedidosDe(S.marca), p = ps && ps[0];
        h += '<div><span class="u-etiqueta">Última oferta</span>' + (u ? '<b class="u-cifra">' + conEnvioTxt(u.lineas[0]) + '</b><p class="u-nota">' + texto(u.lineas[0].tela) + (u.lineas[0].metros > 0 ? ', ' + enMetros(u.lineas[0].metros) : '') +
          (u.lineas.length > 1 ? ' y ' + (u.lineas.length - 1) + ' más' : '') + '<br>' + texto(corta(u.fecha)) + ', <button type="button" class="u-btn-texto" data-of="' + texto(u.id) + '">' + texto(u.id) + '</button></p>' : '<p class="u-nota">Es la primera</p>') + '</div>';
        if (ps) {
          h += '<div><span class="u-etiqueta">Último pedido</span>' + (p ? (p.precio > 0 ? '<b class="u-cifra">' + eur(p.precio) + '</b>' : p.importe > 0 ? '<b class="u-cifra">' + eur(p.importe, false) + '</b>' : '') + '<p class="u-nota">' + texto(p.texto) + '<br>' + texto(corta(p.fecha)) + '</p>' : '<p class="u-nota">Aún no ha comprado</p>') + '</div>';
          // Sin decir que el precio no gustó: con una oferta de hace tres días, aún pueden estar pensándolo.
          if (u && u.fecha < hoyISO() && !(p && p.fecha >= u.fecha)) h += '<p class="pr-ojo">No ha comprado desde la última oferta, ' + hace(u.fecha, hoyISO()) + '.</p>';
        }
        caja.innerHTML = h;
      }
      function lasOtras(xs) {
        var MAX = 6, uno = function (x) {
          return '<div class="pr-otr u-cifra"><b>' + texto(nombreMarca(x.marca)) + '</b><b>' + conEnvioTxt(x) + '</b><span class="u-nota"><button type="button" class="u-btn-texto" data-of="' + texto(x.of) + '">' + texto(x.of) + '</button>, ' + hace(x.fecha, hoyISO()) + '</span><span class="u-nota">' + (x.metros > 0 ? enMetros(x.metros) : '') + '</span></div>';
        };
        return xs.slice(0, MAX).map(uno).join('') + (xs.length > MAX ? '<details class="pr-origen"><summary>Ver ' + (xs.length - MAX) + ' más</summary>' + xs.slice(MAX).map(uno).join('') + '</details>' : '');
      }

      /** T0797 · Las ofertas guardadas: la lista, con su buscador, y la que se mira. */
      function pintarGuardadas() {
        var os = ofertas(D), ventas = PEDIDOS && facturasLeidas ? D.filas('VENTAS') : [], MAX = 60, q = S.q, ls = buscarOfertas(D, os, q), x = ls.filter(function (y) { return y.o.id === S.ver; })[0] || ls[0] || null, o = x && x.o;
        if (S.ver && (!x || o.id !== S.ver)) S.dentro = false; // la que se miraba ya no sale: en el móvil, a la lista
        if ($('pr-q').value !== q) $('pr-q').value = q;
        $('pr-lis').innerHTML = ls.slice(0, MAX).map(function (y) {
          var f = y.o, l = y.tela && f.lineas.filter(function (z) { return z.tela === y.tela; })[0];
          return '<button type="button" class="pr-fi u-cifra' + (f === o ? ' pr-on' : '') + '" data-ver="' + texto(f.id) + '"' + (f === o ? ' aria-current="true"' : '') + '><span class="u-nota">' + texto(f.id) + '</span><span><b>' + texto(nombreMarca(f.marca)) + '</b><span class="u-nota">' +
            texto(l ? l.tela + ' a ' + eur(l.precio) + (f.lineas.length > 1 ? ', y ' + (f.lineas.length - 1) + ' más' : '') : f.lineas.map(function (z) { return z.tela; }).join(', ')) + '</span></span><span class="pr-li-d"><b>' + (isNaN(f.factura) ? eur(f.lineas[0].precio) : cifra(f.factura) + ' €') + '</b><span class="u-nota">' + (pedidoDe(ventas, f.id) ? 'Pedido' : texto(corta(f.fecha))) + '</span></span></button>';
        }).join('') + (ls.length > MAX ? '<p class="u-nota">Hay ' + (ls.length - MAX) + ' más: búscalas por su tela, su marca o su número.</p>' : '') ||
          '<p class="u-vacio">' + (q.trim() ? 'Ninguna oferta con «' + texto(q.trim()) + '».' : 'Aún no has guardado ninguna oferta.') + '</p>';
        $('pr-gu').classList.toggle('pr-dentro', !!o && S.dentro);
        $('pr-det').hidden = !o;
        if (!o) { $('pr-det').innerHTML = ''; return; }
        S.mirada = o.id;
        if (S.pas && S.pas.id === o.id) { sinPerder(function () { pintarPasar(o); }); return; }
        S.pas = null;
        var t = x.tela || o.lineas[0].tela, l = o.lineas.filter(function (z) { return z.tela === t; })[0], ot = conTela(os, t, o.id), ps = pedidosDe(o.marca), ven = pedidoDe(ventas, o.id), total = !isNaN(o.factura);
        // Lo primero que compró después de la oferta (o el mismo día).
        var p = ps && ps.filter(function (y) { return y.fecha >= o.fecha; }).pop();
        var h = '<button type="button" class="u-btn-texto pr-volver" data-lista>‹ Guardadas</button>' +
          '<div><span class="u-etiqueta">' + texto(o.id) + ', ' + texto(corta(o.fecha)) + '</span><h3 class="pr-det-n">' + texto(nombreMarca(o.marca)) + '</h3>' +
          (ps && !ven ? '<p class="u-nota u-cifra">' + (p ? 'Compró después: ' + texto(p.texto) + (p.precio > 0 ? ', a ' + eur(p.precio) : '') + ', el ' + texto(corta(p.fecha)) : 'Sin pedido desde entonces') + '</p>' : '') + '</div>';
        // T0798 · Ya es un pedido: su enlace y, si se acaba de hacer, «Deshacer». No se puede pasar dos veces.
        if (ven) h += '<div class="pr-hecho" role="status"><span>Pasada a pedido el ' + texto(corta(ven.FECHA)) + '</span><span class="pr-hecho-b"><a href="' + texto('?s=pedidos&venta=' + encodeURIComponent(ven.ID)) + '" data-sx="PEDIDOS">Ver el pedido</a>' +
          (S.recien === o.id ? '<button type="button" class="u-btn-texto" data-despedir>Deshacer</button>' : '') + '</span></div>';
        h += tabla(o.lineas.map(function (z) { return { que: z.tela, metros: z.metros, precio: z.precio, factura: z.factura, gana: z.gana, sel: !!x.tela && o.lineas.length > 1 && z.tela === x.tela }; }), o);
        if (!total) h += '<p class="u-nota">Se guardó sin metros: no tiene total' + (PEDIDOS ? ' y no puede pasar a pedido' : '') + '. Hazla otra vez con sus metros.</p><div class="pr-acciones"><button type="button" class="u-btn u-btn-accion" data-repetir>Hacer otra a partir de esta</button></div>';
        else {
          var pasa = PEDIDOS && facturasLeidas && !ven, ts = telasDe(o), ing = enDe(o), puede = !ing || ts.every(function (y) { return !!nombreEn(y); });
          if (pasa) h += '<div class="pr-acciones"><button type="button" class="u-btn u-btn-accion" data-pasar>Pasar a pedido</button></div>';
          h += '<div class="pr-tx"><div class="pr-tx-c"><h3 class="pr-h">El texto para la marca</h3>' + segIdioma(ing) + '</div>' + (ing ? nombresEn(ts) : '') +
            '<p class="pr-msj u-cifra' + (puede ? '' : ' pr-msj-no') + '" id="pr-msj-g">' + texto(puede ? textoGuardada(o) : 'Escribe el nombre en inglés y sale aquí.') + '</p>' +
            '<div class="pr-acciones pr-acc-det"><button type="button" class="u-btn" data-recopiar' + (puede ? '' : ' disabled') + '>' + (S.copiada === o.id + ing ? 'Copiada' : 'Copiar para WhatsApp') + '</button><button type="button" class="u-btn" data-repetir>Hacer otra a partir de esta</button></div></div>';
        }
        h += (ot.length ? '<h3 class="pr-h">' + texto(t) + ' en otras ofertas</h3><p class="u-nota u-cifra">Precio con el envío. En esta, ' + conEnvioTxt(l) + '.</p>' + lasOtras(ot) : '') +
          (ctx.admin && !ven ? '<button type="button" class="u-btn-texto pr-quitar" data-borrar>Borrar esta oferta</button>' : '') +
          // Al volver otro día ya no hay «Deshacer», y en Pedidos no se borran: aquí, mientras no tenga factura (los cobros y pagos los mira la base).
          (ven && S.recien !== o.id && !D.filas('FACTURAS').some(function (y) { return String(y.ID_VENTA) === String(ven.ID); }) ? '<button type="button" class="u-btn-texto pr-quitar" data-nopedido>Quitar el pedido</button>' : '');
        sinPerder(function () { $('pr-det').innerHTML = h; });
      }
      /** T0798 · Las telas de una guardada (también las que se descartaron después), en su orden. */
      function telasDe(o) {
        var ts = telas(D, o.lineas.map(function (x) { return x.tela; }));
        return o.lineas.map(function (x) { return conEn(ts.filter(function (t) { return t.id === x.tela; })[0] || { id: x.tela, nombre: x.tela, color: x.tela }); });
      }
      function enDe(o) { return INGLES && (S.gen === null ? o.idioma === 'Inglés' : S.gen); }
      function textoGuardada(o) {
        var ts = telasDe(o);
        return mensaje(o.lineas.map(function (x, i) { return { tela: ts[i], metros: x.metros, precio: x.precio, telas: x.factura }; }), o, enDe(o), o.con, o.fecha);
      }

      /** T0798 · Pasar a pedido: las telas que aceptan, la fecha y el anticipo, con lo que queda. */
      function pintarPasar(o) {
        var p = S.pas, ts = telasDe(o), varias = o.lineas.length > 1;
        $('pr-det').innerHTML = '<button type="button" class="u-btn-texto pr-atras" data-atras>‹ ' + texto(o.id) + '</button><div><h3 class="pr-det-n">Pasar a pedido</h3><p class="u-nota">' + texto(nombreMarca(o.marca)) + (varias ? '. Quita las telas que no quieran.' : '') + '</p></div>' +
          '<div class="pr-pas">' + o.lineas.map(function (x, i) {
            var t = ts[i];
            return '<label class="pr-li pr-pas-li' + (varias ? '' : ' pr-pas-una') + (p.no[x.id] ? ' pr-pas-no' : '') + '">' + (varias ? '<input type="checkbox" id="pr-pt-' + i + '" data-pt="' + texto(x.id) + '"' + (p.no[x.id] ? '' : ' checked') + '>' : '') + (muestra(t, 'pr-barra-m') || '<span class="pr-barra-m" aria-hidden="true"></span>') +
              '<span class="pr-reu-t"><b>' + texto(t.color || t.nombre) + '</b><span class="u-nota u-cifra">' + texto(t.id) + ', ' + enMetros(x.metros) + ' a ' + eur(x.precio) + '</span></span><b class="pr-li-d u-cifra">' + cifra(x.factura) + ' €</b></label>';
          }).join('') + '</div>' +
          '<div class="pr-dos pr-pas-c"><label class="u-campo"><span class="u-etiqueta">Fecha del pedido</span><input type="date" id="pr-pf" value="' + texto(p.fecha) + '"></label>' +
          '<label class="u-campo"><span class="u-etiqueta">Anticipo</span><span class="pr-ud"><input id="pr-pa" inputmode="numeric" maxlength="3" autocomplete="off" value="' + texto(p.ant) + '"><i>%</i></span></label></div><div id="pr-pas-t" aria-live="polite"></div>' +
          '<div class="pr-acciones pr-acc-det"><button type="button" class="u-btn u-btn-accion" id="pr-crear" data-crear>Crear el pedido</button><button type="button" class="u-btn" data-atras>Cancelar</button></div>';
        pintarCuentas(o);
      }
      function pintarCuentas(o) {
        var p = S.pas, a = ajustes(D), c = aceptada(o, p.no, a), ant = entero(p.ant, 100), mal = String(p.ant).trim() !== '' && !ant && !/^0+$/.test(String(p.ant).trim()), h = '';
        var fila = function (q, v, cls, tdc) { return '<tr' + (cls ? ' class="' + cls + '"' : '') + '><th scope="row">' + q + '</th><td' + (tdc || '') + '>' + cifra(v) + ' €</td></tr>'; };
        if (!c) h = '<p class="u-vacio">Deja al menos una tela.</p>';
        else {
          h = '<table class="pr-costes u-cifra"><tbody>' + (o.aparte ? fila('Envío aparte', o.envio) : '') + fila('Paga la marca, sin IVA', c.factura, 'pr-tot') + (ant ? fila('Anticipo, sin IVA', r2(c.factura * ant / 100)) : '') +
            (isNaN(c.gana) ? '' : fila(c.perdida ? 'Pierdes' : 'Ganas', Math.abs(c.gana), '', c.perdida ? ' class="u-mal"' : '')) + '</tbody></table>' +
            (mal ? '<p class="u-error">El anticipo es un número entero, de 0 a 100.</p>' : '') +
            (c.perdida || c.poco ? '<div class="pr-aviso u-cifra' + (c.perdida ? ' pr-mal' : '') + '"><p><b>' + (c.perdida ? 'Con estas telas no cubres lo que te cuesta.' : 'Ganas menos de ' + redondo(a.minimo) + ', tu mínimo.') + '</b>' +
              (c.menos ? ' El envío, ' + cifra(o.envio) + ' €, era para ' + enMetros(o.metros) + ': pide otra cotización o haz otra oferta.' : '') + '</p></div>' : '');
        }
        $('pr-pas-t').innerHTML = h;
        $('pr-crear').disabled = !c || !p.fecha || mal || !!p.yendo;
      }
      function laQueSeMira() { return ofertas(D).filter(function (o) { return o.id === S.mirada; })[0] || null; }

      /** T0796 · Al elegir la marca y sin tela puesta, las que le interesan (de la reunión o de su ficha): tocar una la pone con sus metros. */
      function pintarReunion() {
        var ya = S.ls.map(function (x) { return x.tela; });
        var caja = $('pr-reu'), ls = una().tela ? [] : interesan(D, S.marca).filter(function (i) { return ya.indexOf(i.tela.id) < 0; }), MAX = 5;
        caja.hidden = !ls.length;
        var fila = function (i) {
          return '<button type="button" data-reu="' + texto(i.tela.id) + '" data-m="' + (i.metros > 0 ? i.metros : '') + '">' + (muestra(i.tela, 'pr-barra-m') || '<span class="pr-barra-m" aria-hidden="true"></span>') +
            '<span class="pr-reu-t"><b>' + texto(i.tela.color || i.tela.nombre) + '</b><span class="u-nota">' + texto(i.tela.id) + '</span></span>' +
            '<span class="u-cifra ' + (i.metros > 0 ? 'pr-reu-m' : 'u-nota') + '">' + (i.metros > 0 ? enMetros(i.metros) : 'Sin metros') + '</span></button>';
        };
        caja.innerHTML = !ls.length ? '' : '<span class="u-etiqueta">Las telas que le interesan</span>' + ls.slice(0, MAX).map(fila).join('') +
          (ls.length > MAX ? '<details class="pr-origen"><summary>Ver ' + (ls.length - MAX) + ' más</summary>' + ls.slice(MAX).map(fila).join('') + '</details>' : '');
      }

      /** T0659 · «Sueles ganar unos 9 €/m» bajo Ganas, con «Ponerlo» y de dónde sale. Nunca lo pone sola. */
      function pintarSueles(t, marca) {
        var caja = $('pr-sueles'), p = null;
        if (facturasLeidas) {
          var F = { lineas: D.filas('FACTURA_LINEAS'), facturas: D.filas('FACTURAS'), contrapartes: D.filas('CONTRAPARTES') };
          p = sueles(vendido(D, F, ajustes(D)), marca ? { id: S.marca, nombre: String(marca.NOMBRE || marca.ID) } : null, t && t.id ? t : null);
        }
        caja.hidden = !p;
        if (!p) { caja.innerHTML = ''; return; }
        var abierto = !!caja.querySelector('details[open]'), nm = function (id) { var m = D.fila('MARCAS', id); return m ? String(m.NOMBRE || id) : 'sin marca'; };
        var MAX = 8, vs = p.ventas.slice(0, MAX);
        caja.innerHTML = '<p>' + texto(p.texto) + ' <b class="u-cifra">' + cifra(p.gana, p.gana % 1 ? 2 : 0) + ' €/m</b>. ' +
          '<button type="button" class="u-btn-texto" data-sueles="' + p.gana + '">Ponerlo</button></p>' +
          '<details class="pr-origen"' + (abierto ? ' open' : '') + '><summary>De dónde sale</summary><ul>' + vs.map(function (v) {
            return '<li class="u-cifra">' + texto(v.numero) + ' · ' + texto(nm(v.marca)) + (p.que === 'tela' || p.que === 'ambas' ? '' : ' · ' + texto(v.tela)) +
              ': a ' + eur(v.precio) + ', ' + (v.gana < 0 ? 'perdiste ' + eur(-v.gana) : 'ganaste ' + eur(v.gana)) + ' (' + cifra(v.m, v.m % 1 ? 2 : 0) + ' m)</li>';
          }).join('') + (p.ventas.length > MAX ? '<li>y ' + (p.ventas.length - MAX) + ' más</li>' : '') + '</ul>' +
          '<p class="u-nota">Con lo que te cuesta hoy esa tela, con el arancel y sin el envío; el cambio de aquel día pudo ser otro.</p></details>';
      }
      function fechaDe(f) { return f instanceof Date ? f : new Date(String(f || '').slice(0, 10) + 'T12:00:00'); }
      /** «21 dic»; de otro año, «21 dic 2025». */
      function corta(f) {
        var d = fechaDe(f); if (isNaN(d)) return '';
        return d.getDate() + ' ' + ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'][d.getMonth()] + (d.getFullYear() === new Date().getFullYear() ? '' : ' ' + d.getFullYear());
      }
      function hoyISO() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
      /** T0775 · La muestra de la tela, su foto pequeña; sin foto, nada (un cuadro vacío junto al precio no dice nada). */
      function muestra(t, cls) {
        return t && t.foto ? '<span class="' + cls + '" aria-hidden="true"><img src="' + texto(t.foto) + '" alt="" loading="lazy"></span>' : '';
      }
      /**
       * T0687 · En el móvil, lo que gana arriba y fijo mientras se escribe (abajo lo tapa el teclado). T0775 (maqueta aprobada por
       * Javi, opción A): con la muestra de la tela y «Copiar» al lado, para copiar sin bajar hasta el final.
       */
      function pintarBarra(C) {
        var b = $('pr-barra'), o = C.o, x = o.total, t = C.ls[S.i].tela, hecha = hechaDe(C);
        if (!x) { b.innerHTML = '<span class="u-nota">' + texto(t ? o.falta : 'Elige la tela y sale aquí lo que ganas.') + '</span>'; return; }
        // T0796: lo que gana en el pedido, lo que factura y, si es poco, que lo diga sin bajar.
        b.innerHTML = (S.ls.length > 1 || !t || t.otra ? '' : muestra(t, 'pr-barra-m')) +
          '<span class="pr-barra-c"><b class="pr-barra-p u-cifra' + (x.perdida ? ' u-mal' : '') + '">' + (x.perdida ? 'Pierdes ' : 'Ganas ') + cifra(Math.abs(x.gana)) + ' €</b>' +
          '<span class="u-nota u-cifra">' + (!x.todas ? texto(o.falta) : (x.poco ? 'Menos de ' + redondo(C.a.minimo) + '. ' : '') + 'Facturas ' + cifra(x.factura) + ' €') + '</span></span>' +
          (hecha && hecha.id && hecha.copiada && hecha.en === ultimo.en ? '<b class="u-cifra">' + texto(hecha.id) + '</b>' : sePuedeCopiar(C) && !S.yendo ? '<button type="button" class="u-btn u-btn-accion pr-barra-b" data-whatsapp>Copiar</button>' : '');
      }
      function copiar(txt, hecho) {
        var aMano = function () {
          var ta = document.createElement('textarea'); ta.value = txt; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
          document.body.appendChild(ta); ta.select();
          var ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
          document.body.removeChild(ta);
          ctx.aviso(ok ? hecho : 'No se ha podido copiar.');
        };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function () { ctx.aviso(hecho); }, aMano); else aMano();
      }

      function cuanto(c, t) {
        return '<span class="u-nota u-cifra">' + quePrecio(c.tipo) + eur(c.precio) + (c.ancho > 0 ? ' (' + cifra(c.ancho, 0) + ' cm)' : '') + (c.de ? ' · ' + texto(c.de) : '') +
          (c.porM2 && Math.abs(c.ancho - t.ancho) > 0.001 ? ' → a tu ancho, ' + eur(c.su) : '') + (!c.porM2 ? ' (sin el ancho, comparado por metro)' : '') + '</span>';
      }
      function linea(c, t, r, pista) {
        var h = '<div class="pr-cmp"><span class="pr-cmp-t">' + texto(c.tela) + (pista ? ' <span class="u-chip">' + pista + '</span>' : '') + '</span>';
        h += cuanto(c, t);
        // T0787: equivalente, pero con algo sin apuntar (su composición, el Martindale de la tuya…).
        if (c.eq && c.eq.confirmar.length) h += '<span class="u-nota">A confirmar: ' + texto(lista(c.eq.confirmar)) + '.</span>';
        if (!isNaN(r.precio)) {
          // T0796: con el envío aparte se compara lo que le sale a la marca, con el envío repartido por metro.
          var dif = r2(c.su - r.puesto), con = r.aparte ? ', contando el envío' : '';
          h += dif > 0 ? '<span class="pr-bien u-cifra">Tu precio queda ' + eur(dif, false) + ' por debajo' + con + '</span>'
            : dif < 0 ? '<span class="u-mal u-cifra">Tu precio pasa el suyo en ' + eur(-dif, false) + con + '</span>' : '<span class="u-cifra">Tu precio es el suyo' + con + '</span>';
        }
        if (!isNaN(r.coste)) {
          var of = ofrecer(c.su, r.coste);
          var pon = r.aparte && !isNaN(of) ? r2(of - r.envio) : of;
          h += !isNaN(of) ? '<span><button type="button" class="u-btn u-btn-texto" data-poner="' + pon + '">Ofrecerle un 10 % menos (' + eur(pon) + (r.aparte ? ' más el envío' : '') + ')</button></span>'
            : c.su < r.coste ? '<span class="u-mal">Lo que paga no cubre lo que te cuesta (' + eur(r.coste) + ').</span>' : '';
        }
        return h + '</div>';
      }
      function pintarComp(t, r, para) {
        var caja = $('pr-comp');
        if (!S.marca) { caja.innerHTML = '<h3 class="pr-h">Lo que paga hoy</h3><p class="u-vacio">Elige para quién y verás lo que paga hoy por sus telas.</p>'; return; }
        var tt = t || { ancho: NaN, diseno: '' }, c = comparativa(D, S.marca, tt.diseno, tt.ancho, t && t.id ? t : null), n = c.misma.length + c.otras.length;
        var h = '<h3 class="pr-h">Lo que paga hoy ' + texto(para) + '</h3>';
        // T0787: las que no son equivalentes (o son de catálogo), plegadas y con el porqué: se ven si se quiere, nunca se comparan.
        var noEq = !c.no.length ? '' : '<details class="pr-otras"><summary>' + (c.no.length === 1 ? 'Ver la que no es equivalente' : 'Ver las ' + c.no.length + ' que no son equivalentes') + '</summary>' +
          c.no.map(function (x) {
            return '<div class="pr-cmp"><span class="pr-cmp-t">' + texto(x.tela) + '</span>' + cuanto(x, tt) + x.motivos.map(function (m) { return '<span class="u-nota">' + texto(m) + '</span>'; }).join('') + '</div>';
          }).join('') + '</details>';
        if (!n && c.no.length && t && t.id) {
          caja.innerHTML = h + '<div class="pr-cmp"><span class="pr-cmp-t">No dispone de tela para comparar</span>' +
            '<span class="u-nota">Ninguna de las telas que compra ' + texto(para) + ' es equivalente a esta. El precio sale de lo que te cuesta y de lo que quieras ganar.</span></div>' + noEq;
          return;
        }
        if (!n) {
          // T0728: sin Comparativa, lo que apuntó en «Qué buscan» (Pagan hoy); si tampoco, adónde ir a apuntarlo.
          var ph = paganHoy(D, S.marca), fr = frenteA(ph, r.puesto);
          var ir = '<a href="' + texto('?s=marcas&ficha=' + encodeURIComponent(S.marca)) + '" data-sx="MARCAS">Qué buscan</a>';
          caja.innerHTML = h + (!ph ? '<p class="u-vacio">Todavía no sabes lo que paga ' + texto(para) + ': apúntalo en ' + ir + '.</p>'
            : '<div class="pr-cmp"><span class="pr-cmp-t">Según ' + ir + '</span><span class="u-nota u-cifra">Hoy paga ' + texto(ph.texto) + (/€/.test(ph.texto) ? '' : ' €/m') + '</span>' +
              (fr === 'debajo' ? '<span class="pr-bien">Tu precio queda por debajo</span>' : fr === 'dentro' ? '<span class="u-cifra">Tu precio está dentro de lo que paga</span>'
                : fr === 'encima' ? '<span class="u-mal">Tu precio pasa lo que paga</span>' : '') + '</div>') + noEq;
          return;
        }
        c.misma.forEach(function (x) { h += linea(x, tt, r, 'La comparas con esta'); });
        if (c.misma.length && c.otras.length) h += '<details class="pr-otras"><summary>' + (c.otras.length === 1 ? 'Su otra tela' : 'Sus otras ' + c.otras.length + ' telas') + '</summary>' + c.otras.map(function (x) { return linea(x, tt, r); }).join('') + '</details>';
        else h += c.otras.map(function (x, i) { return linea(x, tt, r, !i && x.eq ? 'La más parecida' : ''); }).join('');
        caja.innerHTML = h + noEq;
      }

      el.addEventListener('change', function (e) {
        var id = e.target.id;
        if (id === 'pr-marca') S.marca = e.target.value;
        else if (id === 'pr-tela') { una().tela = e.target.value; una().vieja = false; una().mcoste = $('pr-mcoste').value = ''; }
        else if (id === 'pr-mud') una().mud = e.target.value;
        // T0798: la fecha, sin repintar (al escribirla a mano se perdería por dónde va); al quitar una tela, solo cambia la cuenta.
        else if (id === 'pr-pf' && S.pas) { S.pas.fecha = e.target.value; pintarCuentas(laQueSeMira()); return; }
        else if (e.target.hasAttribute('data-pt') && S.pas) {
          S.pas.no[e.target.getAttribute('data-pt')] = !e.target.checked;
          e.target.closest('label').classList.toggle('pr-pas-no', !e.target.checked);
          pintarCuentas(laQueSeMira()); return;
        }
        else return;
        pintar();
      });
      el.addEventListener('input', function (e) {
        var id = e.target.id, v = e.target.value;
        if (id === 'pr-q') { S.q = v; pintar(); }
        else if (id === 'pr-etotal') { S.env = v; pintar(); }
        else if (/^pr-k-/.test(id)) { S.con = Object.assign({}, ultimo.con); S.con[id.slice(5)] = v; pintar(); }
        else if (e.target.hasAttribute('data-nen')) { S.nens[e.target.getAttribute('data-nen')] = v; pintar(); }
        else if (id === 'pr-pa' && S.pas) { S.pas.ant = v; pintarCuentas(laQueSeMira()); }
        else if (CAMPOS[id] && id !== 'pr-mud') {
          una()[CAMPOS[id]] = v;
          if (id === 'pr-gana') { una().modo = 'gana'; pintar('gana'); }
          else if (id === 'pr-precio') { una().modo = 'precio'; pintar('precio'); }
          else pintar();
        }
      });
      function porque(er) { return String((er && er.message) || er).replace(/^\w+:\s*/, ''); }
      /**
       * T0775 · Copiar para WhatsApp y guardar la oferta (lo que se manda por WhatsApp es lo que le propone), si hay marca y todas
       * sus telas son de Mis telas. T0797: con su número, OF.9; también se guarda sin copiar. La misma, el mismo día, no se guarda
       * otra vez (T0728). «Deshacer» la quita.
       */
      function guardar(copia) {
        var C = ultimo.C, os = ultimo.os, clave = claveDe(C), g = paraBase(C), antes = hechaDe(C), ing = ultimo.en, ya;
        if (copia) copiar(textoDe(C), 'Copiada: pégala en WhatsApp.');
        if (antes && antes.id) { antes.copiada = antes.copiada || copia; if (copia) { antes.en = ing; apuntaIdioma(antes.id, ing); } pintar(); return; }
        if (S.yendo) return;
        if (!g || (ya = laMisma(os, g))) { S.hecho = copia ? { clave: clave, id: '', copiada: true, en: ing } : null; if (ya && copia) apuntaIdioma(ya.id, ing); pintar(); return; }
        S.con = Object.assign({}, ultimo.con); S.en = ing; // las que se guardan: ya no cambian solas
        S.yendo = true; // T0728: un segundo toque mientras se guarda no crea otra
        pintar();
        Promise.resolve(T.crear('OFERTAS', { ID_MARCA: g.marca, FECHA: g.fecha, ENVIO: g.envio, COBRO_ENVIO: g.cobro_envio }, { fn: 'oferta_guardar', args: [g], callado: true })).then(function (x) {
          S.yendo = false;
          S.hecho = { clave: clave, id: String(x.id), copiada: copia, en: ing };
          ctx.aviso((copia ? 'Copiada y guardada' : 'Guardada') + ' como ' + x.id + '.');
          pintar();
        }, function (er) {
          S.yendo = false;
          ctx.aviso((copia ? 'Copiada, pero no se ha guardado: ' : 'No se ha guardado: ') + porque(er));
          pintar();
        });
      }
      /** T0798 · Se ha mandado en ese idioma: la siguiente a esa marca sale igual. Si no se puede apuntar, el texto ya está copiado. */
      function apuntaIdioma(id, ing) {
        var i = ing ? 'Inglés' : 'Español', o = D.fila('OFERTAS', id);
        if (!o || o.IDIOMA === i || (!o.IDIOMA && !ing)) return;
        Promise.resolve(T.actualizar('OFERTAS', id, { IDIOMA: i }, { fn: 'oferta_idioma', args: [{ oferta: id, idioma: i }] })).catch(function () {});
      }
      /** T0798 · Hace el pedido de la que se mira (la base pone sus precios) o lo deshace. */
      function crearPedido() {
        var o = laQueSeMira(), p = S.pas;
        if (!o || !p || p.yendo) return;
        var x = paraPedido(o, p, telas(D, o.lineas.map(function (l) { return l.tela; })));
        p.yendo = true; $('pr-crear').disabled = true;
        Promise.resolve(T.crear('VENTAS', { NOMBRE: x.nombre, FECHA: x.fecha, ID_OFERTA: o.id }, { fn: 'oferta_pedido', args: [x], callado: true })).then(function () {
          if (S.pas === p) S.pas = null;
          S.recien = o.id; ctx.aviso('Pedido creado: ' + x.nombre + '.'); pintar();
        }, function (er) { p.yendo = false; ctx.aviso('No se ha creado el pedido: ' + porque(er)); pintar(); });
      }
      function sinPedido(id) {
        var v = pedidoDe(D.filas('VENTAS'), id);
        if (!v) return Promise.reject(new Error('Ese pedido ya no está.'));
        return Promise.resolve(T.borrar('VENTAS', v.ID, { fn: 'oferta_pedido_quitar', args: [{ oferta: id }], con: [{ tabla: 'VENTA_LINEAS', campo: 'ID_VENTA' }], callado: true }));
      }
      function quitarPedido(b) {
        var o = laQueSeMira();
        if (!o) return;
        b.disabled = true;
        sinPedido(o.id).then(function () {
          S.recien = ''; ctx.aviso('Deshecho: ' + o.id + ' ya no es un pedido.'); pintar();
        }, function (er) { b.disabled = false; ctx.aviso('No se ha deshecho: ' + porque(er)); });
      }
      /** Quita una oferta con sus telas, en la base y aquí. */
      function quitar(id) { return Promise.resolve(T.borrar('OFERTAS', id, { fn: 'oferta_quitar', args: [{ oferta: id }], con: [{ tabla: 'PROPUESTAS', campo: 'ID_OFERTA' }], callado: true })); }
      function ver(id) { S.vista = 'guardadas'; S.q = ''; S.ver = id; S.dentro = true; S.copiada = ''; S.gen = null; S.pas = null; pintar(); el.scrollIntoView({ block: 'start' }); }
      function foco(id) { var n = $(id); if (!n) return; (n._elegir || n).focus({ preventScroll: true }); }

      el.addEventListener('click', function (e) {
        var de = function (q) { return e.target.closest('[data-' + q + ']'); }, b, v;
        if ((b = de('vista'))) { S.vista = b.getAttribute('data-vista'); S.dentro = false; pintar(); return; }
        if ((b = de('of'))) { ver(b.getAttribute('data-of')); return; }
        if ((b = de('ver'))) { v = b.getAttribute('data-ver'); S.ver = v; S.dentro = true; S.copiada = ''; S.gen = null; S.pas = null; pintar(); if ((b = el.querySelector('[data-ver="' + v + '"]'))) b.focus({ preventScroll: true }); return; }
        if (de('lista')) { S.dentro = false; pintar(); if ((b = el.querySelector('.pr-on'))) b.focus(); return; }
        if ((b = de('whatsapp')) && ultimo) { if (!b.disabled && sePuedeCopiar(ultimo.C)) guardar(true); return; }
        if (de('guardar') && ultimo) { guardar(false); return; }
        if ((b = de('deshacer')) && S.hecho && S.hecho.id) {
          b.disabled = true;
          quitar(S.hecho.id).then(function () { S.hecho = null; ctx.aviso('Deshecho: ya no está guardada.'); pintar(); }, function (er) { b.disabled = false; ctx.aviso('No se ha deshecho: ' + porque(er)); });
          return;
        }
        if (de('con')) { S.conAb = true; pintar(); foco('pr-k-ant'); return; }
        if ((b = de('en'))) {
          v = b.getAttribute('data-en');
          if (S.vista === 'nueva') S.en = v === 'en'; else S.gen = v === 'en';
          pintar();
          if ((b = el.querySelector((S.vista === 'nueva' ? '#pr-texto' : '#pr-det') + ' [data-en="' + v + '"]'))) b.focus({ preventScroll: true });
          return;
        }
        if (de('pasar') && (v = laQueSeMira())) {
          // El anticipo, el que se le dijo; si la oferta es de antes de apuntarlo, el 50 % si su ficha dice que lo acepta.
          S.pas = { id: v.id, no: {}, fecha: hoyISO(), ant: v.idioma ? v.con.ant : aceptaAnticipo(D, v.marca) ? '50' : '' };
          pintar(); foco('pr-pf'); return;
        }
        if (de('atras')) { S.pas = null; pintar(); if ((b = el.querySelector('[data-pasar]'))) b.focus({ preventScroll: true }); return; }
        if ((b = de('crear'))) { if (!b.disabled) crearPedido(); return; }
        if ((b = de('despedir'))) { quitarPedido(b); return; }
        if (de('empezar')) { S = nueva(); listas(); campos(); pintar(); foco('pr-marca'); return; }
        if (de('repetir') && (v = laQueSeMira())) {
          S = nueva({ con: v.idioma ? v.con : null, marca: v.marca, env: v.envio > 0 ? cifra(v.envio) : '', aparte: v.aparte, ls: v.lineas.map(function (x) { return vacia({ tela: x.tela, vieja: true, m: x.metros > 0 ? cifra(x.metros, x.metros % 1 ? 2 : 0) : '', p: cifra(x.precio) }); }) });
          listas(); campos(); pintar(); el.scrollIntoView({ block: 'start' }); foco('pr-precio'); return;
        }
        if (de('recopiar') && (v = laQueSeMira())) {
          S.copiada = v.id + enDe(v);
          copiar(textoGuardada(v), 'Copiada: pégala en WhatsApp.');
          apuntaIdioma(v.id, enDe(v));
          pintar(); return;
        }
        if (de('nopedido') && (v = laQueSeMira())) {
          window.UN.confirmar({ titulo: '¿Quitar el pedido de ' + v.id + '?', texto: 'Se borra de Pedidos con sus telas y lo que hayas cambiado en él. La oferta se queda y puedes volver a pasarla.', accion: 'Quitar el pedido',
            hacer: function () { return sinPedido(v.id); }, hecho: function () { ctx.aviso('Quitado: ' + v.id + ' ya no es un pedido.'); pintar(); } });
          return;
        }
        if (de('borrar') && (v = laQueSeMira())) {
          window.UN.confirmar({ titulo: '¿Borrar la oferta ' + v.id + '?', texto: 'La de ' + nombreMarca(v.marca) + ' del ' + corta(v.fecha) + ', con ' + (v.lineas.length > 1 ? 'sus ' + v.lineas.length + ' telas' : 'su tela') + '. No se puede recuperar.', accion: 'Borrar la oferta',
            hacer: function () { return quitar(v.id); }, hecho: function () { S.ver = ''; S.dentro = false; ctx.aviso('Borrada: ' + v.id + '.'); pintar(); } });
          return;
        }
        if ((b = de('linea'))) { fija(S.i); S.i = Number(b.getAttribute('data-linea')); campos(); pintar(); foco('pr-metros'); return; }
        if (de('otra')) { fija(S.i); S.ls.push(vacia()); S.i = S.ls.length - 1; campos(); pintar(); foco('pr-tela'); return; }
        if (de('quitar')) { S.ls.splice(S.i, 1); S.i = Math.max(0, S.i - 1); campos(); pintar(); foco('pr-otra'); return; }
        if ((b = de('subir'))) {
          var su = Number(b.getAttribute('data-subir')), cs = cuenta().o.lineas;
          S.ls.forEach(function (x, i) { x.modo = 'precio'; x.p = cifra(r2(cs[i].precio + su)); });
          campos(); pintar(); return;
        }
        if ((b = de('sueles'))) { una().modo = 'gana'; una().g = $('pr-gana').value = cifra(Number(b.getAttribute('data-sueles'))); pintar('gana'); return; }
        if ((b = de('poner'))) { una().modo = 'precio'; una().p = $('pr-precio').value = cifra(Number(b.getAttribute('data-poner'))); pintar(); return; }
        if ((b = de('aparte'))) {
          var si = b.getAttribute('data-aparte') === 'si';
          if (si === S.aparte) return;
          // T0796: al cambiar cómo se cobra el envío, lo que gana no se mueve: cambia el precio por metro, el de todas las telas.
          var ahora = cuenta().o.lineas;
          S.ls.forEach(function (x, i) { if (!isNaN(ahora[i].gana)) { x.modo = 'gana'; x.g = cifra(ahora[i].gana); } });
          S.aparte = si;
          S.ls.forEach(function (x, i) { if (i !== S.i) fija(i); });
          campos(); pintar(); return;
        }
        if ((b = de('reu'))) {
          var ms = aNum(b.getAttribute('data-m')), x = una();
          x.tela = b.getAttribute('data-reu'); x.mcoste = ''; x.m = ms > 0 ? cifra(ms, ms % 1 ? 2 : 0) : '';
          campos(); pintar();
          foco(!(ms > 0) ? 'pr-metros' : S.env ? 'pr-precio' : 'pr-etotal'); // lo siguiente que falta
        }
      });

      ctx.alCambiar(function (t) { if (TABLAS.indexOf(t) >= 0) { listas(); pintar(); } else if (FACTURAS.indexOf(t) >= 0) pintar(); });
      campos(); // lo recordado al volver a la sección (T1085)
      var hay = TABLAS.every(function (t) { return (T.filas(t) || []).length || PUEDEN_FALTAR.indexOf(t) >= 0; });
      if (hay) { listas(); pintar(); } else $('pr-res').innerHTML = '<div class="kz-centro" role="status"><div class="u-carga"></div></div>';
      T.leer(TABLAS).then(function () {
        listas(); pintar();
        // T0659: después, sin hacer esperar a la calculadora; si no se pueden leer, la calculadora sigue igual, sin propuesta.
        if (FACTURAS.length) T.leer(FACTURAS).then(function () { facturasLeidas = true; pintar(); }, function () {});
      }, function (e) {
        if (ctx.abierta()) $('pr-res').innerHTML = '<p class="u-error">No se han podido leer tus telas.</p><p class="u-nota">' + texto(String(e.message).replace(/^\w+:\s*/, '')) + '</p>';
      });
    }
  });
})();
