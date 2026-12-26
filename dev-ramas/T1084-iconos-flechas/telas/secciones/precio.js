/*
 * Calcular precio · Telas (T0653) · clientes/telas/modulos/precio de utilo-apps
 *
 * La calculadora de Marta: lo que le cuesta una tela (de Mis telas o escribiendo el coste) con el envío y el precio para un
 * cliente, poniendo lo que quiere ganar o el precio, al lado de lo que ese cliente paga hoy (su Comparativa). Avisa si el
 * precio no cubre lo que le cuesta. Solo guarda, si Marta quiere, el precio propuesto a una marca (PROPUESTAS, T0687). Lo que le cuesta sin el envío es el mismo cálculo que «Te cuesta con
 * el arancel» de Mis telas y que «Te cuesta» de la Comparativa de una marca (la prueba compara los tres, T0728; T0783). T0657: lo que gana va en euros por metro, sin porcentajes ni mínimo (Marta, 19/11/2026: «Mi margen es precio de
 * venta − (precio de coste + transporte). Por eso no quiero definir un %»).
 * T0659: junto a «Ganas», lo que suele ganar por metro con esa tela o esa marca, de sus facturas (solo para quien ve Economía).
 * T0783 (punto 6 de Marta): en Ajustes ya no hay envío fijo sino el arancel (8 % de lo que paga al proveedor). Lo que le cuesta
 * es el coste en euros + el arancel + el envío de este pedido, que se escribe aquí (vacío y «Del pedido» al abrir: lo cotiza
 * en cada pedido). Sin envío, «Falta el envío»: nunca un precio sin él.
 */
(function () {
  'use strict';
  // T0787: COMPOSICION, FIBRAS y PRODUCTOS, para saber qué telas son equivalentes (material y el peso que pide cada uso).
  var TABLAS = ['TELAS', 'DISENOS', 'TECNICAS', 'ESTADOS_TELA', 'AJUSTES', 'MARCAS', 'COMPARATIVA', 'COMPETIDORES', 'TIPOS_PRECIO', 'PROPUESTAS', 'NECESIDADES', 'COMPOSICION', 'FIBRAS', 'PRODUCTOS'];
  var PUEDEN_FALTAR = ['COMPARATIVA', 'PROPUESTAS', 'NECESIDADES', 'COMPOSICION', 'FIBRAS', 'PRODUCTOS'];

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
    var ar = aNum(a.ARANCEL);
    return { rupias: aNum(a.RUPIAS_POR_EURO), arancel: ar > 0 ? ar : NaN };
  }
  /** Las telas que se pueden elegir (sin las descartadas), por código: { id, nombre, tec (su técnica), diseno, inr, ancho }. */
  function telas(D) {
    return (D.filas('TELAS') || []).filter(function (t) { return t.ID && nombre(D, 'ESTADOS_TELA', t.ID_ESTADO) !== 'Descartada'; }).map(function (t) {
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
   * T0775 · Las cuentas, en una línea: «1.950 ₹ son 17,73 € + 1,42 € de arancel + 3,00 € de envío + 7,85 € que ganas =
   * 30,00 €/m» (T0783: con el arancel). Sin lo que gana (o perdiendo), hasta lo que cuesta: «… de envío = 22,15 €/m».
   */
  function cuentas(t, r) {
    if (!t || isNaN(r.base) || isNaN(r.arancel) || isNaN(r.envio)) return '';
    var origen = !isNaN(t.inr) && isNaN(t.eur) ? cifra(t.inr, 0) + ' ₹ son ' + cifra(r.base) + ' €' : cifra(r.base) + ' €';
    var gana = !isNaN(r.precio) && !r.perdida && r.gana > 0;
    return origen + ' + ' + cifra(r.arancel) + ' € de arancel + ' + cifra(r.envio) + ' € de envío' + (gana ? ' + ' + cifra(r.gana) + ' € que ganas = ' + cifra(r.precio) : ' = ' + cifra(r.coste)) + ' €/m';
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
  /** El envío por metro: el escrito o, del pedido entero, repartido entre los metros. NaN si falta (también a 0: T0678). */
  function envioMetro(e) {
    if (e.modo === 'pedido') { var tot = aNum(e.total), m = aNum(e.metros); return tot > 0 && m > 0 ? tot / m : NaN; }
    var n = aNum(e.metro); return n > 0 ? n : NaN;
  }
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
   * Todo lo que enseña la pantalla, de lo que hay escrito: s = { tela (la de la lista, con eur si es «otra»), envio, gana
   * (euros por metro) o precio y modo (el último que se ha escrito: 'gana' o 'precio') }, a = ajustes(D).
   * → { coste (con arancel y envío), base (sin los dos), arancel, envio, precio, gana (negativo: pierde), perdida, imposible }
   * T0728: un precio de 0 o menos no es un precio (un «Ganas» de −20 con un coste de 14,27): sin precio ni ganancia, e imposible.
   */
  function calcular(s, a) {
    var base = costeEur(s.tela, a.rupias), envio = envioMetro(s.envio), ara = arancelDe(base, a.arancel);
    var r = { base: base, arancel: ara, envio: envio, coste: NaN, precio: NaN, gana: NaN };
    if (isNaN(base) || isNaN(ara) || isNaN(envio)) return r;
    r.coste = r2(base + ara + envio);
    if (s.modo === 'gana') {
      var g = aNum(s.gana);
      if (!isNaN(g)) { r.precio = precioDe(r.coste, g); r.gana = ganaDe(r.coste, r.precio); }
    } else {
      var p = aNum(s.precio);
      if (!isNaN(p)) { r.precio = r2(p); r.gana = ganaDe(r.coste, r.precio); }
    }
    if (isNaN(r.precio)) return r;
    if (!(r.precio > 0)) { r.precio = NaN; r.gana = NaN; r.imposible = true; return r; }
    r.perdida = r.gana < 0;
    return r;
  }
  /** Diez por ciento menos de lo que paga, si cubre lo que te cuesta; si no, NaN. */
  function ofrecer(su, coste) { var p = r2(su * 0.9); return p > coste ? p : NaN; }

  /**
   * T0687 · Lo que Marta pega en WhatsApp: la tela, su ancho y peso y el precio, sin IVA y con el envío incluido (nunca un
   * precio sin el envío; T0728: sin decir hasta dónde llega). Nunca el proveedor, la referencia del proveedor ni lo que le
   * cuesta. Con «Otra», el nombre que ha escrito para el cliente (T0728: sin él, no se copia). T0728: con el envío del pedido,
   * el precio vale para esos metros y lo dice («para un pedido de 120 m»). envio = { modo, metros } (lo de la pantalla).
   */
  function whatsapp(t, precio, envio) {
    var l = [t.nombre + (t.id ? ' (' + t.id + ')' : '')], med = [], m = envio && envio.modo === 'pedido' ? aNum(envio.metros) : NaN;
    if (t.ancho > 0) med.push(cifra(t.ancho, 0) + ' cm de ancho');
    if (t.gsm > 0) med.push(cifra(t.gsm, 0) + ' g/m²');
    if (med.length) l.push(med.join(' · '));
    l.push('Precio: ' + cifra(precio) + ' €/m + IVA, con el envío incluido' + (m > 0 ? ', para un pedido de ' + cifra(m, m % 1 ? 2 : 0) + ' m' : '') + '.');
    return l.join('\n');
  }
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
  /** T0687 · La fila de PROPUESTAS que guarda «Guardar en su ficha»: hace falta la marca, una tela de Mis telas y el precio. */
  function propuesta(marca, t, r, hoy) {
    if (!marca || !t || !t.id || isNaN(r.precio)) return null;
    var p = { ID_MARCA: marca, ID_TELA: t.id, PRECIO: r.precio, FECHA: hoy };
    if (!isNaN(r.coste)) p.COSTE = r.coste;
    return p;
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

  var CALC = { arancelDe: arancelDe, sinEnvio: sinEnvio, fotoMini: fotoMini, detalleTela: detalleTela, cuentas: cuentas, vendido: vendido, sueles: sueles, SUELES: SUELES, whatsapp: whatsapp, copiable: copiable, paganHoy: paganHoy, frenteA: frenteA, propuesta: propuesta, aNum: aNum, cifra: cifra, ajustes: ajustes, telas: telas, costeEur: costeEur, envioMetro: envioMetro,
    precioDe: precioDe, ganaDe: ganaDe, comparativa: comparativa, equivalencia: equivalencia, claseDe: claseDe, partesDeTexto: partesDeTexto, familiaDe: familiaDe, productosDe: productosDe, exige: exige, quePrecio: quePrecio, calcular: calcular, ofrecer: ofrecer };
  if (typeof window === 'undefined' || !window.UN) { if (typeof module !== 'undefined') module.exports = CALC; return; }

  /* ======================= pantalla ======================= */

  function texto(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function eur(n, u) { return cifra(n) + ' €' + (u === false ? '' : '/m'); }

  window.UN.registrar('PRECIO', {
    abrir: function (el, ctx) {
      var T = ctx.tablas;
      var D = { filas: function (t) { return T.filas(t) || []; }, fila: function (t, id) { return id === '' || id == null ? null : T.fila(t, id); } };
      var factura = (ctx.secciones || []).some(function (x) { return x.id === 'ECONOMIA'; });
      // T0659: lo que suele ganar sale de sus facturas, que solo ve quien ve Economía (Marta y Equipo, T0721); a los demás ni se le piden.
      var FACTURAS = factura ? ['FACTURAS', 'FACTURA_LINEAS', 'CONTRAPARTES'] : [], facturasLeidas = false;
      // T0687: desde la ficha de una tela o de una marca llega ya puesta (?s=precio&tela=BOR-004-01 o &marca=M-002).
      var url = new URLSearchParams(location.search);
      var S = { marca: url.get('marca') || '', tela: url.get('tela') || '', modo: 'precio', envioModo: 'pedido' };

      el.innerHTML = '<p class="u-nota n-ayuda">Lo que te cuesta una tela y lo que le cobras a un cliente. Al copiarlo para WhatsApp, queda en la ficha de la marca.</p>' +
        '<div class="pr-barra" id="pr-barra" aria-hidden="true"></div>' +
        '<div class="pr-calc">' +
        '<section class="pr-caja u-campos" aria-label="Datos">' +
          '<label class="u-campo"><span class="u-etiqueta">Para</span><select id="pr-marca" data-elegir="marca"></select></label>' +
          '<label class="u-campo"><span class="u-etiqueta">Tela</span><select id="pr-tela" data-elegir="tela"></select></label>' +
          '<div class="u-bloque pr-manual" id="pr-manual" hidden><p class="u-nota" id="pr-manual-t"></p>' +
            '<label class="u-campo" id="pr-c-nombre"><span class="u-etiqueta">Nombre para el cliente</span><input id="pr-mnombre" autocomplete="off" placeholder="Lino lavado arena">' +
            '<span class="u-nota">Lo que verá la marca en WhatsApp.</span></label><div class="pr-dos">' +
            '<label class="u-campo"><span class="u-etiqueta">Coste del proveedor</span><span class="pr-ud"><input id="pr-mcoste" inputmode="decimal" autocomplete="off"><i id="pr-mud-t">₹/m</i></span></label>' +
            '<label class="u-campo"><span class="u-etiqueta">En</span><select id="pr-mud"><option value="inr">Rupias</option><option value="eur">Euros</option></select></label></div>' +
            '<label class="u-campo" id="pr-c-ancho"><span class="u-etiqueta">Ancho (si lo sabes)</span><span class="pr-ud"><input id="pr-mancho" inputmode="numeric" autocomplete="off"><i>cm</i></span>' +
            '<span class="u-nota">Para comparar por m² con lo que paga la marca.</span></label></div>' +
          '<div class="u-campo"><span class="u-etiqueta" id="pr-env-et">Envío</span>' +
            '<div class="pr-seg" role="group" aria-labelledby="pr-env-et"><button type="button" data-envio="metro" aria-pressed="false">Por metro</button><button type="button" data-envio="pedido" aria-pressed="true">Del pedido</button></div>' +
            '<div id="pr-env-m" hidden><span class="pr-ud"><input id="pr-envio" inputmode="decimal" autocomplete="off" aria-label="Envío por metro"><i>€/m</i></span></div>' +
            '<div class="pr-dos" id="pr-env-p"><span class="pr-ud"><input id="pr-etotal" inputmode="decimal" autocomplete="off" aria-label="Envío del pedido entero"><i>€</i></span>' +
              '<span class="pr-ud"><input id="pr-metros" inputmode="decimal" autocomplete="off" aria-label="Metros del pedido"><i>m</i></span></div>' +
            '<span class="u-nota" id="pr-env-nota"></span></div>' +
          '<div class="pr-par"><label class="u-campo" id="pr-c-gana"><span class="u-etiqueta">Ganas</span><span class="pr-ud"><input id="pr-gana" inputmode="decimal" autocomplete="off"><i>€/m</i></span></label>' +
            '<span class="pr-o">o</span>' +
            '<label class="u-campo" id="pr-c-precio"><span class="u-etiqueta">Precio</span><span class="pr-ud"><input id="pr-precio" inputmode="decimal" autocomplete="off"><i>€/m</i></span></label></div>' +
          '<div class="pr-sueles" id="pr-sueles" hidden></div>' +
          '<p class="u-nota">Pon lo que quieres ganar por metro o el precio, y sale el otro.</p>' +
        '</section>' +
        '<div class="pr-lado"><section class="pr-caja" id="pr-res" aria-live="polite"></section><section class="pr-caja" id="pr-comp"></section></div>' +
        '</div>';
      var $ = function (id) { return el.querySelector('#' + id); };

      function listas() {
        var ms = D.filas('MARCAS').filter(function (m) { return m.ID; }), grupo = function (l) { return ms.filter(function (m) { return (m.LISTA === 'Cliente') === l; }); };
        var op = function (m) { return '<option value="' + texto(m.ID) + '">' + texto(m.NOMBRE || m.ID) + '</option>'; };
        var orden = function (a, b) { return String(a.NOMBRE || '').localeCompare(String(b.NOMBRE || ''), 'es'); };
        $('pr-marca').innerHTML = '<option value="">Sin elegir</option>' +
          '<optgroup label="Clientes">' + grupo(true).sort(orden).map(op).join('') + '</optgroup>' +
          '<optgroup label="Prospección">' + grupo(false).sort(orden).map(op).join('') + '</optgroup>';
        $('pr-marca').value = S.marca;
        var a = ajustes(D);
        $('pr-tela').innerHTML = '<option value="">Elige una tela</option>' + telas(D).map(function (t) {
          // T0775: el código en negrita, debajo técnica y color, su muestra y lo que le cuesta (elegir.js: data-foto, data-sub, data-cifra).
          var c = sinEnvio(t, a), cuesta = isNaN(c) ? '' : 'te cuesta ' + eur(c) + ' sin envío'; // T0783: con el arancel
          return '<option value="' + texto(t.id) + '" data-foto="' + texto(t.foto) + '" data-sub="' + texto(detalleTela(t)) + '" data-cifra="' + texto(isNaN(t.inr) ? 'sin coste aún' : cuesta) + '">' + texto(t.id) + '</option>';
        }).join('') + '<option value="otra" data-siempre>Otra: escribo el coste</option>';
        $('pr-tela').value = S.tela;
        if (S.tela && $('pr-tela').value !== S.tela) S.tela = ''; // una tela que ya no está (descartada) no se queda puesta
        if (S.marca && $('pr-marca').value !== S.marca) S.marca = '';
      }

      function telaAhora() {
        if (S.tela === 'otra') {
          var c = aNum($('pr-mcoste').value), eurs = $('pr-mud').value === 'eur';
          return { id: '', nombre: $('pr-mnombre').value.trim(), diseno: '', inr: eurs ? NaN : c, eur: eurs ? c : NaN, ancho: aNum($('pr-mancho').value), otra: true };
        }
        var t = telas(D).filter(function (x) { return x.id === S.tela; })[0] || null;
        // T0687: una tela de Mis telas sin coste del proveedor: se escribe aquí mismo (solo para esta cuenta, no se guarda en la tela).
        if (t && isNaN(t.inr)) { var c2 = aNum($('pr-mcoste').value), e2 = $('pr-mud').value === 'eur'; t.inr = e2 ? NaN : c2; t.eur = e2 ? c2 : NaN; t.escrito = true; }
        return t;
      }
      function sinCoste() { var t = telas(D).filter(function (x) { return x.id === S.tela; })[0]; return !!t && isNaN(t.inr); }

      function pintar(desde) {
        if (!ctx.abierta()) return;
        var a = ajustes(D), t = telaAhora();
        var escribir = S.tela === 'otra' || sinCoste();
        $('pr-manual').hidden = !escribir;
        $('pr-c-ancho').hidden = S.tela !== 'otra';
        $('pr-c-nombre').hidden = S.tela !== 'otra';
        $('pr-manual-t').textContent = S.tela === 'otra' ? '' : 'Esta tela no tiene el coste del proveedor en Mis telas. Escríbelo aquí: solo cuenta para este precio.';
        $('pr-manual-t').hidden = S.tela === 'otra';
        $('pr-mud-t').textContent = $('pr-mud').value === 'eur' ? '€/m' : '₹/m';
        $('pr-env-m').hidden = S.envioModo !== 'metro';
        $('pr-env-p').hidden = S.envioModo !== 'pedido';
        var env = { modo: S.envioModo, metro: $('pr-envio').value, total: $('pr-etotal').value, metros: $('pr-metros').value }, em = envioMetro(env);
        // T0783: el envío ya no viene de Ajustes: el de la cotización de este pedido.
        $('pr-env-nota').textContent = S.envioModo === 'pedido'
          ? (isNaN(em) ? 'Lo que te cuesta el envío de todo el pedido y cuántos metros lleva: sale por metro.' : 'Sale a ' + eur(em) + '.')
          : 'El de la cotización de este pedido, por metro.';
        $('pr-c-gana').classList.toggle('pr-activo', S.modo === 'gana');
        $('pr-c-precio').classList.toggle('pr-activo', S.modo === 'precio');

        var r = calcular({ tela: t, envio: env, gana: $('pr-gana').value, precio: $('pr-precio').value, modo: S.modo }, a);
        // El otro de los dos, al momento (sin tocar el que se está escribiendo).
        if (desde !== 'gana' && S.modo === 'precio') $('pr-gana').value = isNaN(r.gana) ? '' : cifra(r.gana);
        if (desde !== 'precio' && S.modo === 'gana') $('pr-precio').value = isNaN(r.precio) ? '' : cifra(r.precio);

        var marca = S.marca ? D.fila('MARCAS', S.marca) : null, para = marca ? String(marca.NOMBRE || marca.ID) : 'el cliente', h = '', cc = '';
        // T0775: la muestra de la tela al lado del precio, para ver que es esa.
        h += '<div class="pr-cab">' + (t && !t.otra ? muestra(t, 'pr-muestra') : '') + '<div><span class="u-etiqueta">Precio para ' + texto(para) + '</span>';
        if (!t) h += '<p class="u-vacio">Elige una tela de Mis telas o «Otra: escribo el coste».</p>';
        else if (isNaN(r.base)) h += '<p class="u-vacio">' + (t.otra || t.escrito ? 'Falta el coste: escríbelo para calcular.' : 'Falta el cambio de rupias en Ajustes.') + '</p>';
        else if (isNaN(r.arancel)) h += '<p class="u-vacio">Falta el arancel en Ajustes.</p>';
        else if (isNaN(r.envio)) h += '<p class="u-vacio">Falta el envío: escríbelo arriba. Sin él no se sabe lo que te cuesta.</p>';
        else {
          if (r.imposible) h += '<p class="pr-grande pr-nada">— <small>con eso el precio sale a 0 o menos</small></p>';
          else if (isNaN(r.precio)) h += '<p class="pr-grande pr-nada">— <small>pon lo que quieres ganar o un precio</small></p>';
          else {
            h += '<p class="pr-grande u-cifra">' + cifra(r.precio) + ' <small>€/m sin IVA</small></p>';
            if (r.perdida) h += '<p class="u-mal">Pierdes ' + eur(-r.gana) + '</p>'; // T0775: lo que gana ya va en las cuentas
            if (r.perdida) h += '<p class="pr-aviso pr-mal">Por debajo de lo que te cuesta (' + eur(r.coste) + ').</p>';
          }
          // T0775: las cuentas en una sola línea, sin flechas («1.950 ₹ son 17,73 € + 5,00 € de envío + 8,00 € que ganas = 30,73 €/m»).
          cc = cuentas(t, r);
        }
        h += '</div></div>' + (cc ? '<p class="pr-cuentas u-cifra">' + texto(cc) + '</p>' : '');
        // T0775 (maqueta aprobada por Javi, opción 2): un solo botón principal, «Copiar para WhatsApp», que además guarda la
        // propuesta en la ficha de la marca (si hay marca y la tela es de Mis telas), con «Deshacer». T0728: sin un precio de
        // verdad (o, con «Otra», sin el nombre para el cliente), apagado; lo ya guardado hoy (este precio, a esta marca y con esta
        // tela) no se guarda dos veces. «Llevar a una factura», un enlace debajo.
        if (t) {
          var prop = propuesta(S.marca, t, r, ''), ultima = S.marca && t.id ? ultimaPropuesta(S.marca, t.id) : null;
          var ya = !!prop && (S.guardado === claveGuardado(t, r) || (!!ultima && String(ultima.FECHA).slice(0, 10) === hoyISO() && Math.abs(aNum(ultima.PRECIO) - r.precio) < 0.005));
          var hecho = S.hecho && S.hecho.clave === claveGuardado(t, r) ? S.hecho : null;
          h += '<div class="pr-acciones">' +
            (hecho ? '<p class="pr-hecho" role="status"><span>Copiado' + (hecho.id ? ' y guardado en la ficha de ' + texto(para) : '') + '</span>' +
              (hecho.id ? '<button type="button" class="u-btn-texto" data-deshacer>Deshacer</button>' : '') + '</p>' : '') +
            '<button type="button" class="u-btn u-btn-accion" data-whatsapp' + (copiable(t, r) ? '' : ' disabled') + '>Copiar para WhatsApp</button>' +
            (prop && !ya ? '<p class="u-nota">Al copiar, la propuesta queda en la ficha de ' + texto(para) + '.</p>' : '') +
            (factura && !isNaN(r.precio) && t.id ? '<a class="pr-fac" href="' + texto('?s=economia&factura=nueva&articulo=' + encodeURIComponent(t.id) + '&precio=' + encodeURIComponent(r.precio) +
              (S.marca ? '&cliente=' + encodeURIComponent('ID_MARCA:' + S.marca) : '')) + '" data-sx="ECONOMIA">Llevar a una factura</a>' : '') + '</div>' +
            (t.otra && !t.nombre ? '<p class="u-nota">Escribe el nombre para el cliente y podrás copiarlo.</p>' : '') +
            (!S.marca ? '<p class="u-nota">Elige para quién y, al copiarlo, quedará en su ficha.</p>' : !t.id ? '<p class="u-nota">Una tela que no está en Mis telas no se guarda en la ficha: solo se copia.</p>' : '') +
            (ultima && !ya ? '<p class="u-nota u-cifra">La última vez le propusiste ' + eur(aNum(ultima.PRECIO)) + ' (' + texto(fechaCorta(ultima.FECHA)) + ').</p>' : '');
        }
        $('pr-res').innerHTML = h;
        pintarSueles(t, marca);
        pintarBarra(t, r);
        pintarComp(t, r, para);
        ultimo = { t: t, r: r, para: para, envio: env };
      }

      var ultimo = null;
      /** T0728 · Lo que se acaba de guardar (marca, tela y precio): mientras no cambie, «Guardado ✓». */
      function claveGuardado(t, r) { return [S.marca, t && t.id, r.precio].join('|'); }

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
      function ultimaPropuesta(marca, tela) {
        return D.filas('PROPUESTAS').filter(function (p) { return String(p.ID_MARCA) === String(marca) && String(p.ID_TELA) === String(tela); })
          .sort(function (a, b) { return String(b.FECHA || '').localeCompare(String(a.FECHA || '')); })[0] || null;
      }
      function fechaCorta(f) {
        var d = f instanceof Date ? f : new Date(String(f || '').slice(0, 10) + 'T12:00:00');
        return isNaN(d) ? String(f || '') : d.toLocaleDateString('es-ES', { day: 'numeric', month: 'long' });
      }
      function hoyISO() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
      /** T0775 · La muestra de la tela, su foto pequeña; sin foto, nada (un cuadro vacío junto al precio no dice nada). */
      function muestra(t, cls) {
        return t && t.foto ? '<span class="' + cls + '" aria-hidden="true"><img src="' + texto(t.foto) + '" alt="" loading="lazy"></span>' : '';
      }
      /**
       * T0687 · En el móvil, el precio arriba y fijo mientras se escribe (abajo lo tapa el teclado). T0775 (maqueta aprobada por
       * Javi, opción A): con la muestra de la tela y «Copiar» al lado, para copiar sin bajar hasta el final.
       */
      function pintarBarra(t, r) {
        var b = $('pr-barra');
        if (!t || isNaN(r.coste)) { b.innerHTML = '<span class="u-nota">Elige la tela y sale aquí el precio.</span>'; return; }
        var sub = isNaN(r.precio) ? 'Pon lo que ganas' : r.perdida ? 'Te cuesta ' + cifra(r.coste) + ' y pierdes ' + cifra(-r.gana) : 'Te cuesta ' + cifra(r.coste) + ' y ganas ' + cifra(r.gana);
        b.innerHTML = (t.otra ? '' : muestra(t, 'pr-barra-m')) +
          '<span class="pr-barra-c"><b class="pr-barra-p u-cifra">' + (isNaN(r.precio) ? 'Te cuesta ' + cifra(r.coste) : cifra(r.precio)) + ' <small>€/m</small></b>' +
          '<span class="u-nota u-cifra' + (r.perdida ? ' u-mal' : '') + '">' + texto(sub) + '</span></span>' +
          (copiable(t, r) ? '<button type="button" class="u-btn u-btn-accion pr-barra-b" data-whatsapp>Copiar</button>' : '');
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
          var dif = r2(c.su - r.precio);
          h += dif > 0 ? '<span class="pr-bien u-cifra">Tu precio queda ' + eur(dif, false) + ' por debajo</span>'
            : dif < 0 ? '<span class="u-mal u-cifra">Tu precio pasa el suyo en ' + eur(-dif, false) + '</span>' : '<span class="u-cifra">Tu precio es el suyo</span>';
        }
        if (!isNaN(r.coste)) {
          var of = ofrecer(c.su, r.coste);
          h += !isNaN(of) ? '<span><button type="button" class="u-btn u-btn-texto" data-poner="' + of + '">Ofrecerle un 10 % menos (' + eur(of) + ')</button></span>'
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
          var ph = paganHoy(D, S.marca), fr = frenteA(ph, r.precio);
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
        else if (id === 'pr-tela') { S.tela = e.target.value; $('pr-mcoste').value = ''; }
        else if (id !== 'pr-mud') return;
        pintar();
      });
      el.addEventListener('input', function (e) {
        var id = e.target.id;
        if (id === 'pr-gana') { S.modo = 'gana'; pintar('gana'); }
        else if (id === 'pr-precio') { S.modo = 'precio'; pintar('precio'); }
        else if (['pr-envio', 'pr-etotal', 'pr-metros', 'pr-mcoste', 'pr-mancho', 'pr-mnombre'].indexOf(id) >= 0) pintar();
      });
      /**
       * T0775 · Copiar para WhatsApp y, si hay marca y la tela es de Mis telas, guardar la propuesta en su ficha (lo que se manda
       * por WhatsApp es lo que le propone). Lo ya guardado hoy con este precio no se guarda otra vez (T0728). «Deshacer» la borra.
       */
      function copiarYGuardar() {
        var t = ultimo.t, r = ultimo.r, para = ultimo.para, clave = claveGuardado(t, r);
        copiar(whatsapp(t, r.precio, ultimo.envio), 'Copiado: pégalo en WhatsApp.');
        var fila = propuesta(S.marca, t, r, hoyISO()), ultima = S.marca && t.id ? ultimaPropuesta(S.marca, t.id) : null;
        var ya = S.guardado === clave || (!!ultima && String(ultima.FECHA).slice(0, 10) === hoyISO() && Math.abs(aNum(ultima.PRECIO) - r.precio) < 0.005);
        if (!fila || ya) { S.hecho = { clave: clave, id: '' }; pintar(); return; }
        S.guardado = clave; // T0728: un segundo toque mientras se guarda no crea otra
        Promise.resolve(T.crear('PROPUESTAS', fila, { callado: true })).then(function (x) {
          S.hecho = { clave: clave, id: x && x.id ? String(x.id) : '' };
          ctx.aviso('Copiado y guardado en la ficha de ' + para + ': ' + eur(fila.PRECIO) + '.');
          if (ctx.abierta()) pintar();
        }, function (er) {
          if (S.guardado === clave) S.guardado = '';
          ctx.aviso('Copiado, pero no se ha guardado en la ficha: ' + String((er && er.message) || er).replace(/^\w+:\s*/, ''));
          if (ctx.abierta()) pintar();
        });
      }
      el.addEventListener('click', function (e) {
        var w = e.target.closest('[data-whatsapp]');
        if (w && ultimo) { if (!w.disabled && copiable(ultimo.t, ultimo.r)) copiarYGuardar(); return; }
        var dz = e.target.closest('[data-deshacer]');
        if (dz && S.hecho && S.hecho.id) {
          var h0 = S.hecho; dz.disabled = true;
          Promise.resolve(T.borrar('PROPUESTAS', h0.id)).then(function () { S.hecho = null; S.guardado = ''; ctx.aviso('Deshecho: ya no está en la ficha.'); if (ctx.abierta()) pintar(); },
            function (er) { dz.disabled = false; ctx.aviso('No se ha deshecho: ' + String((er && er.message) || er).replace(/^\w+:\s*/, '')); });
          return;
        }
        var su = e.target.closest('[data-sueles]');
        if (su) { S.modo = 'gana'; $('pr-gana').value = cifra(Number(su.getAttribute('data-sueles'))); pintar('gana'); return; }
        var b = e.target.closest('[data-poner]');
        if (b) { S.modo = 'precio'; $('pr-precio').value = cifra(Number(b.getAttribute('data-poner'))); pintar(); return; }
        var v = e.target.closest('[data-envio]');
        if (v) {
          S.envioModo = v.getAttribute('data-envio');
          Array.prototype.forEach.call(el.querySelectorAll('[data-envio]'), function (x) { x.setAttribute('aria-pressed', x === v ? 'true' : 'false'); });
          pintar();
        }
      });

      ctx.alCambiar(function (t) { if (TABLAS.indexOf(t) >= 0) { listas(); pintar(); } else if (FACTURAS.indexOf(t) >= 0) pintar(); });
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
