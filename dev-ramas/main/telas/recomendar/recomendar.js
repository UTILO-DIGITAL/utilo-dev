/*
 * web/telas/recomendar/recomendar.js · T0800 · «¿Qué tal estas?»: telas para enseñar según lo que le gusta a una marca
 * (maqueta con el visto bueno de Javi, 26/12/2026: https://claude.ai/artifact/S5HvTAYZFK8suiHGsnvFnY). Reglas, sin IA.
 *
 * Lo usan el panel de la reunión de Marta (../plataforma/reunion/reunion-marta.js, con window.RECOMENDAR) y la ficha de la marca
 * (ACCIONES con «dentro» en clientes/telas/plataforma/secciones/marcas.json). Los datos, de la base: telas_recomendar(la_marca).
 * El iPad del cliente no carga este archivo.
 *
 * Los puntos de cada tela:
 *   + 3 si es del mismo diseño que una que le gusta (en otro color) o tiene su mismo dibujo (rayas con rayas),
 *   + 2 si es de la misma familia de color que una que le gusta, o del color que pide («la quiere en rojo»),
 *   + 1 si pesa parecido (15 % arriba o abajo): solo desempata, no basta para proponerla,
 *   − 2 si su dibujo es el de una que no le va y el de ninguna que le gusta.
 * No se proponen: las que ya ha visto o están apuntadas, las del mismo dibujo y color que una que no le va, y las que no tienen
 * foto (no hay qué enseñar). Una por diseño. Sin ninguna que le guste, nada. Se prueba en node (herramientas/probar-reunion.js).
 */
(function () {
  'use strict';

  var CUANTAS = 3;

  function str(v) { return v == null ? '' : String(v).trim(); }
  function esc(s) { return str(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  /** T0736 · Sin tildes ni mayúsculas: UN.plano (en la reunión la presta catalogo.js; en Node, las pruebas, la de nucleo.js). */
  function llano(s) { return (typeof window === 'undefined' ? require('../../nucleo/nucleo.js') : window.UN).plano(str(s)); }
  /** «Rojos» y «roja» → «rojo»: las palabras de un color, sin tildes, género ni plural. */
  function palabras(s) {
    return llano(s).split(/[^a-z]+/).filter(function (p) { return p.length > 2; }).map(function (p) { return p.replace(/es$/, function (x) { return /[nlr]es$/.test(p) ? '' : x; }).replace(/s$/, '').replace(/a$/, 'o'); });
  }

  // Los tonos que no están en el nombre de su familia (COLORES), por si pide «granate» o «azul» no se dice («índigo»).
  var TONOS = { blanco: 'hueso marfil crema roto', beige: 'camel piedra', marron: 'chocolate caramelo tostado', terracota: 'ladrillo oxido', rojo: 'granate vino cereza', rosa: 'fucsia empolvado',
    naranja: 'salmon melocoton', amarillo: 'ocre oro limon', verde: 'oliva salvia botella menta musgo', azul: 'indigo marino petroleo celeste turquesa', morado: 'violeta lila malva berenjena', gris: 'antracita perla plata', negro: 'carbon' };
  /** Las familias (de las que hay) que nombra lo que escribe Marta: «rojo teja» → Rojo y burdeos, Terracota y teja. */
  function familiasDe(escrito, familias) {
    var ps = palabras(escrito);
    return familias.filter(function (f) {
      var suyas = palabras(f), mas = [];
      suyas.forEach(function (p) { Object.keys(TONOS).forEach(function (k) { if (palabras(k)[0] === p) mas = mas.concat(palabras(TONOS[k])); }); });
      return suyas.concat(mas).some(function (p) { return ps.indexOf(p) >= 0; });
    });
  }

  /** «220» → [220, 220]; «400–500» → [400, 500]; sin número, null. */
  function peso(s) {
    var n = (str(s).match(/\d+(?:[.,]\d+)?/g) || []).map(function (x) { return parseFloat(x.replace(',', '.')); }).filter(function (x) { return x > 0; });
    return n.length ? [Math.min.apply(null, n), Math.max.apply(null, n)] : null;
  }
  function parecido(a, b) { return !!a && !!b && a[0] <= b[1] * 1.15 && a[1] >= b[0] * 0.85; }

  /** Cómo se dice el color que comparten: la palabra de la familia que está en el nombre de esa tela, o la primera. */
  function decir(familia, de) {
    var ps = str(familia).toLowerCase().split(/\s+y\s+|\s+/).filter(Boolean), suyas = palabras(de);
    return ps.filter(function (p) { return suyas.indexOf(palabras(p)[0]) >= 0; })[0] || ps[0] || '';
  }

  /**
   * o: { telas (las de telas_recomendar), gustan: [id], noVan: [id], pide: [colores escritos], fuera: [id] (vistas, apuntadas),
   *   nombre(id) (cómo se dice una tela, T1150; sin él, su color) }
   * → [{ tela, puntos, porque }], de más a menos.
   */
  function elegir(o) {
    var telas = o.telas || [], por = {}, familias = [], ya = {}, fuera = {};
    telas.forEach(function (t) { por[t.id] = t; if (t.familia && familias.indexOf(t.familia) < 0) familias.push(t.familia); });
    function las(ids) { return (ids || []).map(function (id) { return por[id]; }).filter(Boolean); }
    var si = las(o.gustan), no = las(o.noVan), pide = {};
    if (!si.length) return [];
    function decirla(t) { return o.nombre ? o.nombre(t.id) : t.color || t.id; }
    (o.pide || []).forEach(function (c) { familiasDe(c, familias).forEach(function (f) { if (!pide[f]) pide[f] = c; }); });
    [].concat(o.gustan || [], o.noVan || [], o.fuera || []).forEach(function (id) { fuera[id] = true; });
    return telas.map(function (t, i) {
      if (fuera[t.id] || !t.foto) return null;
      if (t.dibujo && t.familia && no.some(function (n) { return n.dibujo === t.dibujo && n.familia === t.familia; })) return null;
      function como(f) { return si.filter(f)[0]; }
      var diseno = t.diseno && como(function (s) { return s.diseno === t.diseno; }), dibujo = t.dibujo && como(function (s) { return s.dibujo === t.dibujo; });
      var color = t.familia && como(function (s) { return s.familia === t.familia; }), pedido = !!t.familia && !!pide[t.familia];
      var p = peso(t.gsm), c = color || pedido ? decir(t.familia, pedido ? pide[t.familia] : color.color) : '';
      if (!diseno && !dibujo && !c) return null;
      var puntos = (diseno || dibujo ? 3 : 0) + (c ? 2 : 0) + (como(function (s) { return parecido(p, peso(s.gsm)); }) ? 1 : 0) -
        (!diseno && !dibujo && t.dibujo && no.some(function (n) { return n.dibujo === t.dibujo; }) ? 2 : 0);
      if (puntos < 2) return null;
      var porque = diseno ? 'El mismo diseño, en ' + (t.familia ? decir(t.familia, pedido ? pide[t.familia] : t.color) : 'otro color')
        : dibujo && c ? t.dibujo + ' y ' + c + ', lo que le gusta'
        : dibujo ? t.dibujo + ', como «' + decirla(dibujo) + '»'
        : pedido ? 'En ' + c + ', el color que pide' : 'En ' + c + ', como «' + decirla(color) + '»';
      return { tela: t, puntos: puntos, porque: porque, i: i };
    }).filter(Boolean).sort(function (a, b) { return b.puntos - a.puntos || a.i - b.i; }).filter(function (x) {
      var k = x.tela.diseno || x.tela.id;
      return ya[k] ? false : (ya[k] = true);
    }).map(function (x) { return { tela: x.tela, puntos: x.puntos, porque: x.porque }; });
  }

  /** Lo que se sabe de una marca (telas_recomendar) → lo que pide elegir(). Lo que solo «Le interesa» no cuenta como gusto. */
  function deMarca(d) {
    var s = d.suyas || [];
    function con(re) { return s.filter(function (x) { return re.test(x.estado); }).map(function (x) { return x.tela; }); }
    return { telas: d.telas, gustan: con(/^(Le gusta|Muestra)/), noVan: con(/^Descartada/), pide: d.pide || [], fuera: s.map(function (x) { return x.tela; }) };
  }

  /** El tramo que toca de la lista y si hay más: { tres, hayMas }. Pasado el final, vuelve al principio. */
  function pagina(lista, n) {
    var hojas = Math.ceil(lista.length / CUANTAS) || 1, h = n % hojas;
    return { tres: lista.slice(h * CUANTAS, (h + 1) * CUANTAS), hayMas: hojas > 1 };
  }

  /** La miniatura de una foto del almacén. */
  function mini(u) { return /\/storage\/v1\/object\/public\//.test(u) ? u.replace(/-g\.(\w+)$/, '-m.$1') : u; }

  /** El bloque: título, «Ver otras» y las tres, con su botón. o: { titulo, lista, hoja, boton: { texto, atributo }, nombre(id) (como en elegir) } */
  function pintar(o) {
    var p = pagina(o.lista, o.hoja || 0);
    return '<div class="re-cab"><h3>' + esc(o.titulo) + '</h3>' + (p.hayMas ? '<button type="button" class="re-b re-te" data-re-otras>Ver otras</button>' : '') + '</div>' +
      (p.tres.length ? '<div class="re-l">' + p.tres.map(function (x) {
        var t = x.tela, n = o.nombre ? o.nombre(t.id) : t.color || t.id;
        return '<div class="re-f"><span class="re-foto"><img src="' + esc(mini(t.foto)) + '" alt="" referrerpolicy="no-referrer" loading="lazy"></span><div><b>' + esc(n) + '</b><span class="re-n">' + esc(x.porque) + '</span></div>' +
          (o.boton ? '<button type="button" class="re-b" ' + o.boton.atributo + '="' + esc(t.id) + '" aria-label="' + esc(o.boton.texto + ' ' + n) + '">' + esc(o.boton.texto) + '</button>' : '') + '</div>';
      }).join('') + '</div>' : '<p class="re-n">No quedan otras que se parezcan a lo que le gusta.</p>');
  }

  var CSS = '.re-l{width:100%}.re-cab{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:14px;width:100%}.re-cab h3{margin:0!important}' +
    '.re-f{display:grid;grid-template-columns:72px minmax(0,1fr) auto;gap:12px;align-items:center;padding:10px 0;border-top:1px solid var(--color-linea,#EDEBE4);width:100%}' +
    '.re-foto{display:block;aspect-ratio:1;border-radius:var(--radio);overflow:hidden;background:var(--color-bloque)}.re-foto img{display:block;width:100%;height:100%;object-fit:cover}' +
    '.re-f b{display:block;font-weight:600;color:var(--color-texto);overflow-wrap:anywhere}.re-n{display:block;font-size:13px;color:var(--color-suave,#5A564E);margin:0;overflow-wrap:anywhere}' +
    '.re-b{font:inherit;border:1px solid var(--color-linea,#D5D2C8);background:var(--color-superficie);color:var(--color-texto);border-radius:var(--radio);min-height:44px;padding:8px 14px;cursor:pointer;white-space:nowrap;touch-action:manipulation}' +
    '.re-b.re-te{border-color:transparent;background:none;text-decoration:underline;padding:8px 4px;color:var(--color-suave,#5A564E)}.re-b:disabled{opacity:.55;cursor:default}' +
    '.re-b:focus-visible{outline:2px solid var(--color-principal-oscuro);outline-offset:2px}';
  function estilos() {
    if (document.getElementById('re-css')) return;
    var st = document.createElement('style'); st.id = 're-css'; st.textContent = CSS; document.head.appendChild(st);
  }

  /* ---------- en la ficha de la marca ---------- */

  /** Las telas de una marca cambian al tocar la ficha: cada vez que se pinta, se piden otra vez. Si no hay nada que decir, no sale. */
  function dentro(sitio, o) {
    var id = str(o.dato('ID')), datos = null, hoja = 0, guardando = false;
    if (!id) return false;
    function ver() {
      if (!sitio.isConnected) return;
      var q = deMarca(datos), lista = elegir(q);
      sitio.hidden = !lista.length;
      sitio.innerHTML = lista.length ? pintar({ titulo: o.titulo, lista: lista, hoja: hoja, boton: { texto: 'Añadir', atributo: 'data-re-anadir' } }).replace('<h3>', '<h3 class="li-fg-t">') : '';
    }
    sitio.addEventListener('click', function (ev) {
      if (ev.target.closest('[data-re-otras]')) { hoja++; ver(); var v = sitio.querySelector('[data-re-otras]'); if (v) v.focus({ preventScroll: true }); return; }
      var b = ev.target.closest('[data-re-anadir]'); if (!b || guardando) return;
      var t = b.getAttribute('data-re-anadir'), clave = t + '·' + id, n = (datos.telas.filter(function (x) { return x.id === t; })[0] || {}).color || t;
      guardando = true; b.disabled = true;
      Promise.resolve().then(function () { return o.tablas.crear('INTERESES', { ID: clave, ID_TELA: t, ID_MARCA: id, ESTADO: 'Le interesa' }); }).then(function () {
        o.deshacible('Añadida: ' + n, function () { return Promise.resolve(o.tablas.borrar('INTERESES', clave)).then(function () { o.refrescarFicha(id); }); });
        o.refrescarFicha(id);
      }, function (e) { guardando = false; b.disabled = false; o.aviso('No se ha añadido: ' + ((e && e.message) || e)); });
    });
    estilos();
    // Se pide después de pintar la ficha: hasta que llega (o si no llega), el apartado no sale.
    setTimeout(function () {
      o.llamar('telas_recomendar', [{ la_marca: id }]).then(function (d) { datos = d || {}; ver(); }, function () { /* la ficha sale sin recomendadas */ });
    }, 0);
    return false;
  }

  var R = { elegir: elegir, deMarca: deMarca, pagina: pagina, familiasDe: familiasDe, peso: peso, parecido: parecido, pintar: pintar, estilos: estilos };
  if (typeof module !== 'undefined' && module.exports) { module.exports = R; return; }
  window.RECOMENDAR = R;
  function recomendar() {} // no abre nada encima: solo va dentro de la ficha
  recomendar.dentro = dentro;
  recomendar.calculos = R;
  (window.NUCLEO_VISTAS = window.NUCLEO_VISTAS || {}).recomendar = recomendar;
})();
