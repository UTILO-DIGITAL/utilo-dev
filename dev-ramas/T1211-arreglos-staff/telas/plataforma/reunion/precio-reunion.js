/*
 * El precio en la reunión · T1175 · con una tela delante, lo que le cuesta a Marta, lo que esa marca paga hoy y lo que gana
 *
 * Aquí, las cuentas y lo que se pinta (sin tocar la página ni la base); quién lo maneja es el panel (reunion-marta.js). Sale en
 * «Ahora mira» y en el apunte abierto (del panel y del repaso): cerrado de entrada, sin ninguna cifra, y una tela cada vez.
 * - Las cuentas son las de Mis telas y Hacer oferta (../../secciones/equivalencia.js, que la página carga antes), sin copiarlas.
 * - El precio va siempre SIN el envío (Javi, 29/12/2026): el envío se cotiza con cada pedido. En Hacer oferta entra «Aparte».
 * - Si falta el coste, se escribe aquí y se guarda en Mis telas. Sin él se puede poner el precio; no se sabe lo que gana.
 * El iPad del cliente no carga este archivo ni recibe nada de esto. Se prueba en node (probar-precio-reunion.js).
 */
(function () {
  'use strict';
  var nodo = typeof module !== 'undefined' && module.exports;
  function eq() { return nodo ? require('../../secciones/equivalencia.js') : window.EQUIVALENCIA; }

  /** Lo que se lee de la base para las cuentas, con la sesión de Marta: lo mismo que lee Hacer oferta. */
  var TABLAS = ['TELAS', 'DISENOS', 'TECNICAS', 'ESTADOS_TELA', 'AJUSTES', 'MARCAS', 'COMPOSICION', 'FIBRAS', 'PRODUCTOS', 'BASES', 'NECESIDADES', 'COMPARATIVA', 'COMPETIDORES', 'TIPOS_PRECIO', 'PROPUESTAS'];

  function texto(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function eur(n) { return eq().cifra(n) + ' €'; }
  /** «1.950», «1.950,5»: las rupias, con los decimales que tenga. */
  function rupias(n) { return eq().cifra(n, n % 1 ? 2 : 0) + ' ₹'; }

  /** Lo que contesta tablasLeer ({ T: { cols, filas } }) → { filas(t), fila(t, id) }, como lo pide equivalencia.js. */
  function datos(tablas) {
    var F = {}, I = {};
    Object.keys(tablas || {}).forEach(function (t) {
      var x = tablas[t]; I[t] = {};
      F[t] = (x.filas || []).map(function (f) { var o = {}; x.cols.forEach(function (c, i) { o[c] = f[i]; }); I[t][o.ID] = o; return o; });
    });
    return { filas: function (t) { return F[t] || []; }, fila: function (t, id) { return (id && I[t] && I[t][id]) || null; } };
  }

  /** Un precio escrito → al céntimo, o null si no es un número de 0,01 a 100.000. */
  function leer(s) { var Q = eq(), n = Q.r2(Q.euros(s)); return n > 0 && n <= 100000 ? n : null; }
  /** Lo que pide el proveedor, en rupias (como se guarda en Mis telas); en euros, con el cambio de Ajustes. null si no vale. */
  function enRupias(s, uni, cambio) {
    var Q = eq(), n = uni === '€' ? Q.r2(Q.euros(s)) * cambio : Q.aNum(s);
    return n > 0 && Q.r2(n) > 0 ? Q.r2(n) : null;
  }

  /** A cuánto se ofreció esa tela la última vez, sin envío: a esta marca o, si no, a otra. { de ('' si es a esta), precio, dentro (no se sabe
   *  cuánto era el envío que llevaba) } o null. */
  function ofrecida(D, marca, tela) {
    var Q = eq(), num = function (p) { return Number(String(p.ID).replace(/\D/g, '')) || 0; };
    var ps = D.filas('PROPUESTAS').filter(function (p) { return String(p.ID_TELA) === tela && Q.aNum(p.PRECIO) > 0; }).sort(function (x, y) {
      return (String(y.ID_MARCA) === marca) - (String(x.ID_MARCA) === marca) || (String(y.FECHA || '') < String(x.FECHA || '') ? -1 : String(y.FECHA || '') > String(x.FECHA || '') ? 1 : num(y) - num(x));
    });
    if (!ps.length) return null;
    var p = ps[0], m = Q.aNum(p.METROS), e = Q.aNum(p.ENVIO), aparte = p.COBRO_ENVIO === 'Aparte', sabe = aparte || (m > 0 && e >= 0);
    return { de: String(p.ID_MARCA) === marca ? '' : Q.nombre(D, 'MARCAS', p.ID_MARCA) || 'otra marca', precio: Q.r2(aparte || !sabe ? Q.aNum(p.PRECIO) : Q.aNum(p.PRECIO) - e / m), dentro: !sabe };
  }

  /**
   * Lo que se sabe de una tela para una marca ('' si la reunión no la tiene):
   * { inr, base, arancel, cuesta (NaN si falta algo), falta ('coste', 'cambio', 'arancel' o ''), cambio, donde ({ tabla, id, antes }: dónde
   *   se guarda su coste), paga (lo de comparativa(): { su, tela, de, tipo, precio, ancho… }) o null, buscan (lo de «Qué buscan») o '',
   *   ofrecida, propuesto (un 10 % menos de lo que paga, si cubre lo que cuesta o el coste falta; si no, NaN) }. null si la tela no está.
   */
  function cuenta(D, marca, id) {
    var Q = eq(), fila = D.fila('TELAS', id), a = Q.ajustes(D), t = fila && Q.telas({ filas: function (x) { return x === 'TELAS' ? [fila] : D.filas(x); }, fila: D.fila }, [id])[0];
    if (!t) return null;
    marca = String(marca || '');
    var base = Q.costeEur(t, a.rupias), ara = Q.arancelDe(base, a.arancel), d = D.fila('DISENOS', t.diseno);
    // El coste va en el diseño (vale para todos sus colores); si el color tiene escrito el suyo, aunque sea un 0, en el color. Como en Mis telas.
    var suyo = !d || !isNaN(Q.aNum(fila.COSTE_INR)), de = suyo ? fila : d;
    var r = { inr: t.inr, base: base, arancel: ara, cuesta: Q.r2(base + ara), cambio: a.rupias, donde: { tabla: suyo ? 'TELAS' : 'DISENOS', id: String(de.ID), antes: de.COSTE_INR == null ? '' : de.COSTE_INR },
      falta: isNaN(t.inr) ? 'coste' : isNaN(base) ? 'cambio' : isNaN(ara) ? 'arancel' : '', paga: null, buscan: '', ofrecida: null, propuesto: NaN };
    var c = Q.comparativa(D, marca, t.diseno, t.ancho, t), hoy = function (x) { return Q.quePrecio(x.tipo) === 'Hoy paga ' ? 0 : 1; };
    r.paga = c.misma.concat().sort(function (x, y) { return hoy(x) - hoy(y); })[0] || c.otras.concat().sort(function (x, y) { return hoy(x) - hoy(y); })[0] || null;
    if (r.paga) r.propuesto = isNaN(r.cuesta) ? Q.r2(r.paga.su * 0.9) : Q.ofrecer(r.paga.su, r.cuesta);
    else { r.buscan = (Q.paganHoy(D, marca) || {}).texto || ''; r.ofrecida = ofrecida(D, marca, id); }
    return r;
  }

  /** Lo que gana con ese precio, sin el envío: { metro, total (NaN sin metros) } o null si falta el precio o el coste. El total, como Hacer oferta. */
  function gana(c, precio, metros) {
    var r2 = eq().r2;
    if (!c || !(precio > 0) || isNaN(c.cuesta)) return null;
    return { metro: r2(precio - c.cuesta), total: metros > 0 ? r2(r2(precio * metros) - r2(r2(c.base * metros) + r2(c.arancel * metros))) : NaN };
  }

  /* ---------- lo que se pinta ---------- */

  /** El botón cerrado: ni una cifra. donde: 'mira' (Ahora mira) o 'ed' (el apunte abierto). */
  function boton(donde, id) {
    return '<button class="ap-b prr-abrir" type="button" data-pr-abrir="' + donde + '" data-pr-tela="' + texto(id) + '" aria-expanded="false">Precio<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 8l5 5 5-5"/></svg></button>';
  }
  /** «Ganas 9,65 €/m», «Pierdes…» o qué falta. metros(n): cómo se dicen («100 m»). */
  function resultado(c, a, metros) {
    var g = gana(c, a.precio, a.metros), va = 'Dile que el envío va aparte.', h, mal = g && g.metro <= 0;
    if (!a.precio) h = '<span class="ap-n">' + (c && isNaN(c.cuesta) || !c ? 'Pon el precio que le dices.' : 'Pon un precio y verás lo que ganas.') + '</span>';
    else if (!g) h = '<span class="ap-n">Sin el coste no se sabe lo que ganas. ' + va + '</span>';
    else if (mal) h = '<b>' + (g.metro < 0 ? 'Pierdes ' + eur(-g.metro) + ' por metro' : 'No ganas nada') + '</b><span class="ap-n">El precio no cubre lo que te cuesta, y falta el envío.</span>';
    else h = '<b>Ganas ' + eur(g.metro) + '/m</b><span class="ap-n">' + (isNaN(g.total) ? 'Antes del envío. ' : 'En ' + metros(a.metros) + ', ' + eur(g.total) + ' antes del envío. ') + va + '</span>';
    return '<div class="prr-gana' + (mal ? ' prr-mal' : '') + '" id="prr-gana" role="status">' + h + '</div>';
  }
  function linea(que, nota, cifra, no) {
    return '<div class="prr-f"><span>' + que + (nota ? '<span class="ap-n">' + nota + '</span>' : '') + '</span><b' + (no ? ' class="prr-no"' : '') + '>' + cifra + '</b></div>';
  }
  function porMetro(n) { return eur(n) + '<small>/m</small>'; }
  /** Lo que paga hoy, o lo que se sabe en su lugar. */
  function paga(c, marca) {
    var x = c.paga, o = c.ofrecida;
    if (x) {
      var que = eq().quePrecio(x.tipo).replace(/:? $/, '');
      return linea(que, texto(x.tela) + (x.de ? ', a ' + texto(x.de) : '') + (x.porM2 && Math.abs(x.su - x.precio) >= 0.005 ? '. Son ' + eur(x.precio) + ' a ' + eq().cifra(x.ancho, 0) + ' cm, pasados a tu ancho' : ''), porMetro(x.su));
    }
    var nota = [c.buscan ? 'En «Qué buscan» apuntaste: ' + texto(c.buscan) : '', !o ? '' : (o.de ? 'A ' + texto(o.de) + ' se la ofreciste a ' : 'Ya se la ofreciste a ') + eur(o.precio) + '/m, ' + (o.dentro ? 'con el envío' : 'sin envío')].filter(Boolean).join('. ');
    return linea('Hoy paga', nota || (marca ? '' : 'La reunión aún no tiene marca'), c.buscan ? 'Sin comparar' : 'No lo sabes', true);
  }
  /**
   * El bloque abierto. o: { id, titulo (la tela, solo si ya no es la que mira el cliente), c (lo de cuenta()), estado ('' con los datos, 'cargando' o
   * 'sin'), marca, a (su apunte, o {}), escrito (el precio como se está escribiendo, o null), coste, uni ('₹' o '€'), guardando, metros(n) }.
   */
  function bloque(o) {
    var c = o.c, a = o.a, h = '<div class="prr" data-pr="' + texto(o.id) + '"><div class="prr-c"><b>Precio' + (o.titulo ? ' de «' + texto(o.titulo) + '»' : '') + '</b><button class="ap-b ap-te" type="button" data-pr-cerrar="1">Ocultar</button></div>';
    if (!c) h += '<p class="ap-n prr-aun">' + (o.estado === 'cargando' ? 'Buscando lo que te cuesta…' : o.estado === 'sin' ? 'Ahora no se puede ver lo que te cuesta ni lo que paga. Puedes poner el precio igual.' : 'Esta tela no está en Mis telas.') + '</p>';
    else {
      if (c.falta === 'coste') h += '<div class="prr-falta"><b>Falta el coste</b><label class="ap-n" for="prr-coste">¿Cuánto pide el proveedor por metro?</label><div class="ap-chips"><input id="prr-coste" inputmode="decimal" autocomplete="off" value="' + texto(o.coste) + '">' +
        [['₹', 'En rupias'], ['€', 'En euros']].map(function (u) { return '<button class="ap-b" type="button" data-pr-uni="' + u[0] + '" aria-label="' + u[1] + '" aria-pressed="' + (o.uni === u[0]) + '">' + u[0] + '</button>'; }).join('') +
        '<button class="ap-b" type="button" data-pr-coste="1"' + (o.guardando ? ' disabled' : '') + '>Guardar</button></div></div>';
      else if (c.falta) h += linea('Te cuesta', c.falta === 'cambio' ? 'Falta el cambio de rupias en Ajustes' : 'Falta el arancel en Ajustes', 'No se sabe', true);
      else h += linea('Te cuesta', rupias(c.inr) + ' son ' + eur(c.base) + ' + ' + eur(c.arancel) + ' de arancel, sin envío', porMetro(c.cuesta));
      h += paga(c, o.marca);
    }
    return h + '<label class="prr-q" for="prr-precio">Tu precio, sin envío</label><div class="ap-chips"><input id="prr-precio" inputmode="decimal" autocomplete="off" value="' + texto(o.escrito != null ? o.escrito : a.precio ? eq().cifra(a.precio) : '') + '"><span class="prr-u">€/m</span>' +
      (c && c.propuesto > 0 ? '<button class="ap-b" type="button" data-pr-diez="' + c.propuesto + '">' + eur(c.propuesto) + ', un 10 % menos</button>' : '') + '</div>' + resultado(c, a, o.metros) + '</div>';
  }

  var P = { TABLAS: TABLAS, datos: datos, leer: leer, enRupias: enRupias, ofrecida: ofrecida, cuenta: cuenta, gana: gana, boton: boton, resultado: resultado, bloque: bloque };
  if (nodo) module.exports = P; else window.PRECIO_REUNION = P;
})();
