/*
 * web/telas/portada/portada.js · T0788 · «Portada en el catálogo»: el color que enseña cada diseño en el catálogo para marcas
 * y en el iPad de la reunión (maqueta con el visto bueno de Javi, 26/12/2026: https://claude.ai/artifact/1wCHgLrFkKH8vBpaDo4f8b).
 *
 * Va dentro de la ficha de Mis telas, bajo la foto (ACCIONES con «dentro» en clientes/telas/plataforma/secciones/telas.json):
 * los colores del diseño que salen en el catálogo (sin los descartados), y un toque pone uno de portada, con «Deshacer».
 * Escribe DISENOS.PORTADA (el código de la tela). Sin elegir, o si la elegida ya no sale o no tiene foto, el primer color
 * con foto por código: la misma regla que «cara» de ../catalogo/catalogo.js. Un color sin foto no se puede elegir.
 */
(function () {
  'use strict';

  function str(v) { return v == null ? '' : String(v).trim(); }
  function esc(s) { return str(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /** Si esa foto sale en el catálogo: la del almacén, una de Drive o «data:» (como catalogo.foto en la base). */
  function saleFoto(u) {
    u = str(u);
    return /^data:image\//i.test(u) || /\/storage\/v1\/object\/public\/fotos\/telas\/[0-9a-f]{32}-g\.(?:jpg|png|webp)$/.test(u) ||
      /^https?:\/\/(?:drive|docs)\.google\.com\/(?:file\/d\/|open\?(?:[^#]*&)?id=|uc\?(?:[^#]*&)?id=)[\w-]{10,}/i.test(u);
  }
  /** Los colores de un diseño que salen en el catálogo (sin los descartados), por código. */
  function colores(telas, estados, diseno) {
    var fuera = {};
    (estados || []).forEach(function (e) { if (/^descartad/i.test(str(e.NOMBRE))) fuera[str(e.ID)] = true; });
    return (telas || []).filter(function (t) { return str(t.ID) && str(t.ID_DISENO) === str(diseno) && !fuera[str(t.ID_ESTADO)]; })
      .sort(function (a, b) { return str(a.ID) < str(b.ID) ? -1 : 1; });
  }
  /** { id: el código de la que sale, elegida: si la ha elegido Marta } (sin ninguna foto, id vacío). */
  function cual(lista, puesta) {
    var con = lista.filter(function (t) { return saleFoto(t.ENLACE_FOTO); });
    var suya = con.filter(function (t) { return str(t.ID) === str(puesta); })[0];
    return { id: suya ? str(suya.ID) : con.length ? str(con[0].ID) : '', elegida: !!suya };
  }
  function frase(lista, c) {
    if (!c.id) return 'Cuando un color tenga foto, saldrá de portada.';
    if (lista.length === 1) return 'Solo tiene un color: es la portada.';
    return c.elegida ? 'La has elegido tú. Toca otro color para cambiarla.' : 'La ha puesto la app: el primer color con foto. Toca otro para cambiarla.';
  }

  var CSS = '.po-mus{width:100%;display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:12px;margin-top:10px}' +
    '.po-mu{all:unset;box-sizing:border-box;cursor:pointer;min-width:0;font-size:13px;line-height:1.3;border-radius:6px;overflow-wrap:anywhere}' +
    '.po-mu i{position:relative;display:flex;align-items:center;justify-content:center;aspect-ratio:1;border-radius:6px;overflow:hidden;background:var(--color-bloque);font-style:normal;margin-bottom:5px}' +
    '.po-mu img{width:100%;height:100%;object-fit:cover;display:block}' +
    '.po-mu[aria-pressed="true"] i{box-shadow:0 0 0 2px var(--color-superficie),0 0 0 4px var(--color-accion)}' +
    '.po-mu em{position:absolute;left:0;right:0;bottom:0;background:var(--color-principal-oscuro);color:var(--color-sobre-principal,#fff);font-style:normal;font-weight:600;text-align:center;padding:3px}' +
    '.po-mu:disabled{cursor:default;color:var(--color-suave,#5A564E)}.po-mu:focus-visible{outline:2px solid var(--color-principal-oscuro);outline-offset:4px}';
  function estilos() {
    if (document.getElementById('po-css')) return;
    var st = document.createElement('style'); st.id = 'po-css'; st.textContent = CSS; document.head.appendChild(st);
  }

  /** Pinta el bloque en su sitio de la ficha. false: no sale (una tela sin diseño o un diseño sin colores en el catálogo). */
  function dentro(sitio, o) {
    var id = str(o.dato('ID_DISENO')), guardando = false;
    function diseno() { return (o.tablas.filas('DISENOS') || []).filter(function (d) { return str(d.ID) === id; })[0]; }
    function lista() { return colores(o.tablas.filas('TELAS'), o.tablas.filas('ESTADOS_TELA'), id); }
    if (!diseno() || !lista().length) return false;
    var puesta = str(diseno().PORTADA);
    estilos();

    function pintar(foco) {
      if (!sitio.isConnected) return;
      var l = lista(), c = cual(l, puesta);
      sitio.innerHTML = '<h3 class="li-fg-t">' + esc(o.titulo) + '</h3><p class="u-nota">' + esc(frase(l, c)) + '</p><div class="po-mus">' + l.map(function (t) {
        var k = str(t.ID), hay = saleFoto(t.ENLACE_FOTO), es = k === c.id;
        return '<button type="button" class="po-mu" data-po="' + esc(k) + '" aria-pressed="' + es + '"' + (hay ? '' : ' disabled') + '><i>' +
          (hay ? '<img src="' + esc(o.imagen(t.ENLACE_FOTO, true)) + '" alt="" referrerpolicy="no-referrer" loading="lazy">' : 'Sin foto') + (es ? '<em>Portada</em>' : '') + '</i>' + esc(t.COLOR || k) + '</button>';
      }).join('') + '</div>';
      [].forEach.call(sitio.querySelectorAll('img'), function (i) { i.onerror = function () { i.replaceWith('Sin foto'); }; });
      if (foco) { var b = [].filter.call(sitio.querySelectorAll('[data-po]'), function (x) { return x.getAttribute('data-po') === foco; })[0]; if (b) b.focus({ preventScroll: true }); }
    }
    function guardar(v) {
      var antes = puesta;
      guardando = true; puesta = v; pintar(v);
      return Promise.resolve().then(function () { return o.tablas.actualizar('DISENOS', id, { PORTADA: v }); })
        .then(function () { guardando = false; }, function (e) { guardando = false; puesta = antes; pintar(v); throw e; });
    }
    function falla(e) { o.aviso('No se ha guardado la portada: ' + ((e && e.message) || e)); }

    sitio.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-po]');
      if (!b || b.disabled || guardando || b.getAttribute('aria-pressed') === 'true') return;
      var antes = puesta, k = b.getAttribute('data-po'), t = lista().filter(function (x) { return str(x.ID) === k; })[0];
      guardar(k).then(function () { o.deshacible('Portada: ' + str(t && t.COLOR || k), function () { return guardar(antes); }); }, falla);
    });
    pintar();
    return true;
  }

  function portada() {} // no abre nada encima: solo va dentro de la ficha
  portada.dentro = dentro;
  portada.calculos = { saleFoto: saleFoto, colores: colores, cual: cual, frase: frase };
  (window.NUCLEO_VISTAS = window.NUCLEO_VISTAS || {}).portada = portada;
})();
