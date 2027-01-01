/*
 * web/telas/secciones/equivalencia.js · T1090 · Qué tela de Marta vale en lugar de otra, y lo que cuesta cada una
 *
 * La regla decidida en T0935 (Javi, 17/12/2026; propuesta https://claude.ai/artifact/Vc4wwjxQiQzZx2WMgqF6we), que hizo T0787 dentro
 * de Hacer oferta (precio.js). Aquí, sin pantalla ni base, para que la usen igual:
 *   - Hacer oferta (precio.js): equivalencia().
 *   - la Comparativa de la ficha de una marca: equivalentes().
 *   - «Precio», en el panel de la reunión (T1175; ../plataforma/reunion/precio-reunion.js): comparativa(), con lo que cuesta.
 *   - «Parecidas», en la ficha de una tela de Mis telas: parecidas().
 * La página lo carga antes que las secciones (window.EQUIVALENCIA); en node, require (herramientas/probar-equivalencia.js).
 * D: las tablas en un objeto { filas(t), fila(t, id) }. Lee TELAS, DISENOS, TECNICAS, ESTADOS_TELA, AJUSTES, COMPOSICION, FIBRAS,
 * PRODUCTOS, NECESIDADES, TIPOS_PRECIO, BASES, COMPARATIVA y COMPETIDORES; la que falte es como si estuviera vacía.
 */
(function () {
  'use strict';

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
  /** T1128 · Unos euros que escribe ella: la coma son siempre los decimales («25,555» no son 25.555 €); lo demás, como aNum. */
  function euros(v) {
    var s = typeof v === 'string' ? v.replace(/[€\s]/g, '').replace(/^[\u2212\u2013]/, '-') : '';
    return /^-?\d+,\d+$/.test(s) ? Number(s.replace(',', '.')) : aNum(v);
  }
  /** Al céntimo. T1128: el medio céntimo, hacia fuera, como la base (34,995 × 25 = 874,875 → 874,88), aunque la coma flotante diga 874,8749999. */
  function r2(n) { return (n < 0 ? -Math.round(-n * 100 + 1e-7) : Math.round(n * 100 + 1e-7)) / 100; }
  /** 1.020,50 · con d decimales (2 por defecto). */
  function cifra(n, d) {
    if (d == null) d = 2;
    var s = Math.abs(n).toFixed(d).split('.');
    s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return (n < 0 ? '−' : '') + s.join(',');
  }

  /** T0736 · Lo del núcleo (UN; en node, las pruebas, nucleo.js): plano, sin tildes ni mayúsculas, y casaCodigo («bor41» es BOR-004-01). */
  var UNT = null;
  function nucleo() { return UNT || (UNT = typeof module !== 'undefined' && module.exports ? require('../../nucleo/nucleo.js') : window.UN); }
  function plano(s) { return nucleo().plano(s); }
  function casaCodigo(p, id) { return nucleo().casaCodigo(p, id); }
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
  /**
   * T0783 · El arancel de un coste en euros (sin envío), redondeado a céntimos como Mis telas: 17,73 € al 8 % → 1,42 €.
   * NaN si falta el coste o el arancel.
   */
  function arancelDe(base, arancel) { return isNaN(base) || !(arancel > 0) ? NaN : r2(base * arancel); }
  /** T0783 · Lo que le cuesta sin el envío, que es de cada pedido: el coste en euros + el arancel (lo de Mis telas). */
  function sinEnvio(t, a) { var b = costeEur(t, a.rupias); return r2(b + arancelDe(b, a.arancel)); }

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
   * { si (false si falla alguna de las cuatro), motivos (por qué no) y falla (qué comprobación: material, tecnica, peso, ancho, martindale), confirmar (lo que falta apuntar), exacta (la misma
   * técnica), dist (lo lejos que queda su peso: 0 dentro) }. c.partes, si viene, son sus fibras ya leídas (parecidas()).
   */
  function equivalencia(D, c, t) {
    var bs = t.base ? [] : basesDe(D, t);
    if (!bs.length) return comparar(D, c, t);
    // Una block print sin composición ni peso propios: sobre cada tela base, y cuenta la que mejor le va (eq.base).
    return bs.map(function (b) { var x = comparar(D, c, sobre(t, b)); x.base = b; return x; }).sort(function (x, y) {
      return (y.si - x.si) || (x.falla.length - y.falla.length) || masParecida({ eq: x }, { eq: y });
    })[0];
  }
  /**
   * T1090 · Las telas base sobre las que va un diseño (T0789; BASES, solo en la base de datos): las de una block print que no dice
   * su composición ni un solo peso, como en el catálogo para marcas; para las demás, ninguna.
   * Cada una: { id, nombre, partes, gsm: [desde, hasta], ancho (el menor, si va de uno a otro) }. Sin peso, no cuenta.
   */
  function basesDe(D, t) {
    var f = familiaDe(t.tec);
    if (!f || f.exacta !== 'block print') return [];
    var g = rangoDe((D.fila('DISENOS', t.diseno) || {}).GSM);
    if ((g && g[0] === g[1]) || partesDeDiseno(D, t.diseno)) return [];
    return (D.filas('BASES') || []).filter(function (b) { return aNum(b.GSM_DESDE) > 0; }).sort(function (x, y) { return (aNum(x.ORDEN) || 999) - (aNum(y.ORDEN) || 999); }).map(function (b) {
      var de = aNum(b.GSM_DESDE), a = aNum(b.GSM_HASTA), an = rangoDe(b.ANCHO);
      return { id: String(b.ID), nombre: String(b.NOMBRE || b.ID), partes: partesDeTexto(b.COMPOSICION) || partesDeTexto(b.NOMBRE), gsm: [de, a > de ? a : de], ancho: an ? an[0] : NaN };
    });
  }
  /** Una tela puesta sobre una base: su ancho manda si lo dice. */
  function sobre(t, b) { return Object.assign({}, t, { base: b, ancho: t.ancho > 0 ? t.ancho : b.ancho }); }
  function comparar(D, c, t) {
    var r = { si: true, motivos: [], falla: [], confirmar: [], exacta: false, dist: 0 }, d = D.fila('DISENOS', t.diseno) || {};
    var no = function (que, m) { r.si = false; r.falla.push(que); r.motivos.push(m); };
    // 1 · Material
    var su = claseDe(c.partes || partesDeTexto(c.COMPOSICION) || partesDeTexto(c.SU_TELA)), mia = claseDe(t.base ? t.base.partes : partesDeDiseno(D, t.diseno));
    if (!su) r.confirmar.push('su composición');
    else if (!mia) r.confirmar.push('la composición de la tuya');
    else if (su.rango ? mia.rango < su.rango : mia.id !== su.id) no('material', 'Busca ' + su.nombre + ' y la tuya es ' + (mia.rango ? mia.nombre : 'de ' + mia.nombre) + '.');
    // 2 · Construcción
    var ft = familiaDe(nombre(D, 'TECNICAS', c.ID_TECNICA)) || familiaDe(c.SU_TELA) || familiaDe(c.COMPOSICION), fm = familiaDe(t.tec);
    if (!ft) r.confirmar.push('su técnica');
    else if (!fm) r.confirmar.push('la técnica de la tuya');
    else if (ft.fam !== fm.fam || (ft.exacta === 'block print' && fm.exacta !== 'block print')) no('tecnica', 'Busca ' + (ft.exacta === 'block print' ? 'block print' : FAMILIAS[ft.fam]) + ' y la tuya es ' + FAMILIAS[fm.fam] + '.');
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
    var mg = t.base ? t.base.gsm : rangoDe(d.GSM);
    if (ven && !mg) r.confirmar.push('el peso de la tuya');
    else if (ven) {
      r.dist = mg[1] < ven[0] ? ven[0] - mg[1] : mg[0] > ven[1] ? mg[0] - ven[1] : 0;
      if (r.dist > 0) no('peso', por + ' y la tuya pesa ' + gsmTxt(mg[0], mg[1]) + '.');
    }
    // 4 · Lo que exige la marca: ancho mínimo (±5 %, el nominal de 140 cm suele medir 137) y Martindale para sentarse
    var ex = exige(D, c.ID_MARCA), an = t.base ? t.ancho : aNum(d.ANCHO);
    if (ex.ancho > 0) {
      if (!(an > 0)) r.confirmar.push('el ancho de la tuya');
      else if (an < ex.ancho * 0.95) no('ancho', 'Pide al menos ' + cifra(ex.ancho, 0) + ' cm de ancho y la tuya tiene ' + cifra(an, 0) + '.');
    }
    if (paraSentarse(c.USO)) {
      var pide = ex.martindale > 0 ? ex.martindale : MARTINDALE_CASA, tiene = aNum(d.MARTINDALE);
      if (!(tiene > 0)) r.confirmar.push('el Martindale (pídelo al proveedor)');
      else if (tiene < pide) no('martindale', 'Para sentarse pide ' + cifra(pide, 0) + ' ciclos de Martindale y la tuya tiene ' + cifra(tiene, 0) + '.');
    }
    return r;
  }
  /* ---------- T1090 · Lo que enseñan las fichas (sección «En la app» de la propuesta de T0935) ---------- */
  /**
   * Las telas a comparar. Una por diseño (el peso, el ancho y la composición son del diseño): la primera con coste; si no, la
   * primera. Las block print sin composición propia, una por tela base (T0935: «cuentan como cuatro telas, una por base») y no
   * una por dibujo: { diseno: el ID de la base, nombre: «Block print sobre lino», base, disenos: cuántos }, con el coste del más caro.
   */
  function candidatas(D, ts, a) {
    var r = [], suyas = [], bs = [];
    porDiseno(ts, a).forEach(function (t) { var b = basesDe(D, t); if (b.length) { suyas.push(t); bs = b; } else r.push(t); });
    if (!suyas.length) return r;
    var cara = suyas.slice().sort(function (x, y) { return (sinEnvio(y, a) || 0) - (sinEnvio(x, a) || 0); })[0];
    return r.concat(bs.map(function (b) {
      return Object.assign({}, cara, { id: '', diseno: b.id, nombre: 'Block print sobre ' + b.nombre.charAt(0).toLowerCase() + b.nombre.slice(1), color: '', foto: '', base: b, ancho: b.ancho, disenos: suyas.length });
    }));
  }
  function porDiseno(ts, a) {
    var r = [], por = {};
    ts.forEach(function (t) {
      if (!t.diseno) return;
      if (por[t.diseno] === undefined) { por[t.diseno] = r.length; r.push(t); }
      else if (isNaN(sinEnvio(r[por[t.diseno]], a)) && !isNaN(sinEnvio(t, a))) r[por[t.diseno]] = t;
    });
    return r;
  }
  /** De más a menos parecida: la misma técnica, el peso más cercano y lo menos posible a confirmar. */
  function masParecida(x, y) { return (y.eq.exacta - x.eq.exacta) || (x.eq.dist - y.eq.dist) || (x.eq.confirmar.length - y.eq.confirmar.length); }
  /** Lo que más deja, delante; lo que no se sabe (sin precio o sin coste), al final; a igualdad, por código. */
  function masDeja(x, y) {
    var nx = isNaN(x.quedan), ny = isNaN(y.quedan);
    return nx !== ny ? (nx ? 1 : -1) : (nx ? 0 : y.quedan - x.quedan) || (x.diseno < y.diseno ? -1 : x.diseno > y.diseno ? 1 : 0);
  }
  /**
   * En la ficha de una marca: sus equivalentes para una fila c de su Comparativa, una por diseño, de ts = telas(D).
   * → { catalogo (su precio es de venta al público: no se compara), si: [la más parecida, que da el precio guía, y las demás por
   *   lo que dejan], otras: { material, tecnica, peso } (las que solo fallan en eso, para los botones «También otro material»…) }.
   * Cada una: { diseno, tela (la de telas()), eq, su (su precio a tu ancho), porM2, cuesta (sin el envío), quedan (NaN si falta algo) }.
   */
  function equivalentes(D, c, ts, a) {
    var r = { catalogo: plano(nombre(D, 'TIPOS_PRECIO', c.ID_TIPO_PRECIO)).trim() === 'catalogo', si: [], otras: { material: [], tecnica: [], peso: [] } };
    var p = r.catalogo ? NaN : aNum(c.PRECIO_A_BATIR), an = aNum(c.ANCHO);
    if (!(p > 0)) p = NaN;
    candidatas(D, ts, a).forEach(function (t) {
      var x = { diseno: t.diseno, tela: t, eq: equivalencia(D, c, t), porM2: an > 0 && t.ancho > 0, cuesta: sinEnvio(t, a) };
      x.su = r2(x.porM2 ? p / an * t.ancho : p);
      x.quedan = r2(x.su - x.cuesta);
      if (x.eq.si) r.si.push(x);
      else if (x.eq.falla.length === 1 && r.otras[x.eq.falla[0]]) r.otras[x.eq.falla[0]].push(x);
    });
    r.si.sort(function (x, y) { return masParecida(x, y) || masDeja(x, y); });
    r.si = r.si.slice(0, 1).concat(r.si.slice(1).sort(masDeja));
    Object.keys(r.otras).forEach(function (k) { r.otras[k].sort(function (x, y) { return masParecida(x, y) || masDeja(x, y); }); });
    return r;
  }
  /**
   * En la ficha de una tela de Mis telas, «Parecidas»: los otros diseños que valdrían en su lugar, con la misma regla (material
   * de su clase o mejor, su construcción y su peso ±15 %; sin marca, no hay ancho ni Martindale que exigir). Sin su técnica o su
   * composición no se sabe a qué se parece: ninguna, y falta lo dice. Una block print va sobre la base que elija la marca: se parece
   * a las demás block print, sin lista (bases: true). → { falta: ['su técnica'…], bases, lista: [{ diseno, tela, eq, cuesta }] }
   */
  function parecidas(D, t, ts, a) {
    var d = D.fila('DISENOS', t.diseno) || {}, partes = partesDeDiseno(D, t.diseno), falta = [];
    if (basesDe(D, t).length) return { falta: [], bases: true, lista: [] };
    if (!familiaDe(t.tec)) falta.push('su técnica');
    if (!partes) falta.push('su composición');
    if (falta.length || !t.diseno) return { falta: falta, lista: [] };
    var c = { partes: partes, SU_TELA: t.tec, GSM: d.GSM };
    return { falta: [], lista: candidatas(D, ts, a).filter(function (x) { return x.diseno !== t.diseno; }).map(function (x) {
      return { diseno: x.diseno, tela: x, eq: equivalencia(D, c, x), cuesta: sinEnvio(x, a) };
    }).filter(function (x) { return x.eq.si; }).sort(function (x, y) { return masParecida(x, y) || (x.diseno < y.diseno ? -1 : 1); }) };
  }

  /* ---------- T1175 · lo que paga hoy la marca: en Hacer oferta y en el panel de la reunión ---------- */

  /**
   * T0731 (R19) · Qué es el precio de una fila de la Comparativa, como en la ficha de la marca: su objetivo, el de catálogo o
   * lo que paga hoy (su tipo, de TIPOS_PRECIO; sin tipo o con otro, «Hoy paga»). → «Su objetivo: », «En catálogo: » o «Hoy paga ».
   */
  function quePrecio(tipo) {
    var t = plano(tipo).trim();
    return t === 'objetivo' ? 'Su objetivo: ' : t === 'catalogo' ? 'En catálogo: ' : 'Hoy paga ';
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
        // T1090: una block print, sobre la base que mejor le va a la marca: si no dice su ancho, el de esa base.
        if (x.eq.base && !(anchoTela > 0) && a > 0 && x.eq.base.ancho > 0) { x.porM2 = true; x.su = r2(p / a * x.eq.base.ancho); x.aAncho = x.eq.base.ancho; }
        if (!x.eq.si) { x.motivos = x.eq.motivos; r.no.push(x); return; }
      }
      (diseno && String(c.ID_DISENO) === String(diseno) ? r.misma : r.otras).push(x);
    });
    r.otras.sort(function (x, y) { return x.eq && y.eq ? (y.eq.exacta - x.eq.exacta) || (x.eq.dist - y.eq.dist) || (x.eq.confirmar.length - y.eq.confirmar.length) : 0; });
    return r;
  }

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
  /** Diez por ciento menos de lo que paga, si cubre lo que te cuesta; si no, NaN. */
  function ofrecer(su, coste) { var p = r2(su * 0.9); return p > coste ? p : NaN; }

  var Q = { aNum: aNum, euros: euros, r2: r2, cifra: cifra, plano: plano, casaCodigo: casaCodigo, nombre: nombre, ajustes: ajustes, telas: telas, fotoMini: fotoMini, costeEur: costeEur, arancelDe: arancelDe, sinEnvio: sinEnvio,
    fibraDe: fibraDe, partesDeTexto: partesDeTexto, partesDeDiseno: partesDeDiseno, claseDe: claseDe, familiaDe: familiaDe, productosDe: productosDe, exige: exige, lista: lista,
    equivalencia: equivalencia, equivalentes: equivalentes, parecidas: parecidas, basesDe: basesDe,
    quePrecio: quePrecio, comparativa: comparativa, paganHoy: paganHoy, ofrecer: ofrecer };
  if (typeof module !== 'undefined' && module.exports) module.exports = Q;
  else window.EQUIVALENCIA = Q;
})();
