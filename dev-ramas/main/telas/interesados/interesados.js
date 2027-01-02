/*
 * web/telas/interesados/interesados.js · T0808 · Los interesados desde el catálogo, arriba en Hoy (maqueta con el visto bueno de
 * Javi, 26/12/2026: https://claude.ai/artifact/K6VSC4GNT5hRFvr3diy8VK).
 *
 * Quien lee el QR de una tela y pulsa «Me interesa» (web/telas/plataforma/tela/) entra en INTERESADOS, una fila por persona. La
 * sección Listado la enseña con ARRIBA (clientes/telas/plataforma/secciones/hoy.json, «vista») y esta pieza pinta cada fila:
 *   Escribir         WhatsApp si dejó teléfono, o su correo, con el mensaje empezado en el idioma en que leía la ficha.
 *   Pasar a Marcas   a una marca nueva o a la que ya es suya (interesado_pasar: marca, persona, telas y tarea, todo o nada).
 *   Descartar        se borra de verdad: INTERESADOS no lleva historial.
 * Las dos últimas, con «Deshacer». Todo lo que viene de fuera es texto de un desconocido: se escapa siempre.
 */
(function () {
  'use strict';

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  /** Sin tildes ni mayúsculas (la del núcleo, T0736) ni espacios de más, para comparar nombres. */
  function plano(s) {
    var t = String(s == null ? '' : s), un = typeof window !== 'undefined' && window.UN;
    return (un && un.plano ? un.plano(t) : t.toLowerCase()).replace(/\s+/g, ' ').trim();
  }
  /** Las 9 últimas cifras de un teléfono (como reglas.cifras_telefono). */
  function cifras(t) { return String(t == null ? '' : t).replace(/\D/g, '').slice(-9); }
  /** Lo que dice la base, sin su prefijo («VALIDAR: …»). */
  function limpio(e) { return String((e && e.message) || e || '').replace(/^[A-Z_]+:\s*/, ''); }
  function codigos(f) { return String(f.TELAS || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean); }

  /** «Hace 2 horas», «Ayer», «12/11»: cuándo escribió. */
  function cuando(v, ahora) {
    var d = new Date(String(v || '').replace(' ', 'T')), h = ahora || new Date();
    if (isNaN(d.getTime())) return '';
    var min = Math.floor((h - d) / 60000), dia = function (x) { return new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime(); };
    var dias = Math.round((dia(h) - dia(d)) / 86400000), dos = function (n) { return (n < 10 ? '0' : '') + n; };
    if (dias <= 0) return min < 5 ? 'Ahora mismo' : min < 60 ? 'Hace ' + min + ' minutos' : min < 120 ? 'Hace 1 hora' : 'Hace ' + Math.floor(min / 60) + ' horas';
    if (dias === 1) return 'Ayer';
    if (dias < 7) return 'Hace ' + dias + ' días';
    return dos(d.getDate()) + '/' + dos(d.getMonth() + 1) + (d.getFullYear() === h.getFullYear() ? '' : '/' + d.getFullYear());
  }

  /** Una tela por su código: { codigo, diseno, nombre: «Celosía, azul claro», foto, retirada }. La que ya no está, solo su código. */
  function tela(codigo, D) {
    var t = D.fila('TELAS', codigo) || {}, d = (t.ID_DISENO && D.fila('DISENOS', t.ID_DISENO)) || {}, e = (t.ID_ESTADO && D.fila('ESTADOS_TELA', t.ID_ESTADO)) || {};
    var dis = String(d.NOMBRE_DISENO || '').trim(), color = String(t.COLOR || '').trim(), corto = color.split(',')[0];
    return { codigo: codigo, diseno: dis, nombre: dis ? dis + (corto ? ', ' + corto.charAt(0).toLowerCase() + corto.slice(1) : '') : color, foto: t.ENLACE_FOTO || '', retirada: !t.ID || e.NOMBRE === 'Descartada' };
  }

  /** La marca que ya tiene Marta y es suya: por el correo o el teléfono de una persona, o por el nombre. Si no, null. */
  function marcaDe(f, D) {
    var co = plano(f.CORREO), te = cifras(f.TELEFONO), nombre = plano(f.MARCA), id = '';
    D.filas('PERSONAS').some(function (p) {
      if (p.ID_MARCA && ((co && plano(p.EMAIL) === co) || (te.length === 9 && cifras(p.TELEFONO) === te))) id = p.ID_MARCA;
      return !!id;
    });
    return (id && D.fila('MARCAS', id)) || (nombre && D.filas('MARCAS').filter(function (m) { return plano(m.NOMBRE) === nombre; })[0]) || null;
  }

  /** T1127 · La fase como se dice en Marcas («2 Interesado» → «Interesada»). */
  function faseEn(n) { var s = String(n || '').replace(/^\d+\s+/, ''); return { Interesado: 'Interesada', Contactado: 'Contactada', Descartado: 'Descartada' }[s] || s; }

  /** El mensaje empezado, en su idioma; con telas que ya no están, le ofrece una parecida. */
  function mensaje(f, telas) {
    var en = f.IDIOMA === 'en', nombre = String(f.NOMBRE || '').trim().split(' ')[0];
    var lista = function (ts) { return ts.map(function (x) { var n = x.diseno || (en ? '' : x.nombre); /* T1127: sin nombre de diseño, su color (en castellano) */ return n ? n + ' (' + x.codigo + ')' : x.codigo; }).join(', ').replace(/, ([^,]*)$/, (en ? ' and ' : ' y ') + '$1'); };
    var estan = telas.filter(function (x) { return !x.retirada; }), no = telas.filter(function (x) { return x.retirada; });
    var l = [en ? 'Hi ' + nombre + ', this is Marta Canela.' : 'Hola, ' + nombre + '. Soy Marta Canela.'];
    if (estan.length) l.push((en ? 'Thank you for your interest in ' : 'Gracias por interesarte por ') + lista(estan) + '.');
    if (no.length) l.push(en ? 'I no longer have ' + lista(no) + ', but I can suggest something close to it.' : 'Ya no tengo ' + lista(no) + ', pero te puedo proponer algo parecido.');
    return l.join(' ') + ' ';
  }
  /** Adónde lleva «Escribir»: WhatsApp si hay teléfono (sin prefijo, el de España); si no, el correo. */
  function escribir(f, telas) {
    var m = encodeURIComponent(mensaje(f, telas)), t = String(f.TELEFONO || '').trim(), n = t.replace(/\D/g, '').replace(/^00/, '');
    if (n) return 'https://wa.me/' + (n.length === 9 && t.charAt(0) !== '+' ? '34' + n : n) + '?text=' + m;
    return 'mailto:' + encodeURIComponent(f.CORREO || '').replace('%40', '@') + '?subject=' + encodeURIComponent(telas.map(function (x) { return x.codigo; }).join(', ')) + '&body=' + m;
  }

  var calculos = { cuando: cuando, tela: tela, marcaDe: marcaDe, mensaje: mensaje, faseEn: faseEn, escribir: escribir, codigos: codigos, cifras: cifras };
  if (typeof document === 'undefined') { module.exports = calculos; return; }

  var CSS = '.u .qr-f{display:flex;flex-wrap:wrap;gap:4px 16px;align-items:center;padding:16px 0;border-top:1px solid var(--color-linea)}' +
    '.u .qr-f .li-arriba-bt{margin-left:auto}.u .qr-fo{flex:none;width:72px;display:flex;gap:4px;align-self:start}.u .qr-fo img,.u .qr-fo i{width:72px;height:72px;object-fit:cover;border-radius:4px;display:block;background:var(--color-linea)}.u .qr-fo.dos img,.u .qr-fo.dos i{width:34px}' +
    '.u .qr-t{flex:1 1 280px;min-width:0;display:flex;flex-direction:column;gap:2px;overflow-wrap:anywhere}.u .qr-t strong{font-size:var(--letra-m)}.u .qr-t q{quotes:"«" "»";white-space:pre-line}.u .qr-co{white-space:nowrap}' +
    '.u .qr-t a{color:var(--color-enlace);text-decoration:none;align-self:flex-start}' +
    '.u .qr-nueva{animation:qr-nueva 1.6s ease-out}@keyframes qr-nueva{from{background:var(--color-destacado)}}@media(prefers-reduced-motion:reduce){.u .qr-nueva{animation:none}}' +
    '@media(max-width:640px){.u .qr-f{display:grid;grid-template-columns:72px minmax(0,1fr)}.u .qr-f .li-arriba-bt{grid-column:1/-1;margin:8px 0 0;flex-wrap:nowrap}.u .qr-f .u-btn{padding:0 12px;white-space:nowrap}.u .qr-t a{min-height:44px;display:flex;align-items:center}}' +
    'dialog.qr-d{border:0;border-radius:12px;padding:20px;width:min(460px,calc(100vw - 32px));background:var(--color-superficie);color:var(--color-texto);font-family:var(--fuente-texto);font-size:15px}' +
    '.qr-d::backdrop{background:rgba(28,27,24,.45)}.qr-d h2{font:400 26px/1.15 var(--fuente-display);margin:0 0 12px}' +
    '.qr-d label{display:flex;gap:12px;padding:12px 0;border-top:1px solid var(--color-linea);cursor:pointer;min-height:44px;overflow-wrap:anywhere}.qr-d label b{display:block;font-weight:600}.qr-d input{accent-color:var(--color-accion);width:20px;height:20px;flex:none;margin:1px 0 0}' +
    '.qr-d ul{margin:0 0 18px;padding:12px 0 0 18px;border-top:1px solid var(--color-linea);overflow-wrap:anywhere}.qr-d li{margin-bottom:4px}.qr-d-bs{display:flex;justify-content:flex-end;gap:8px}';
  function estilos() {
    if (document.getElementById('qr-css')) return;
    var st = document.createElement('style'); st.id = 'qr-css'; st.textContent = CSS; document.head.appendChild(st);
    // T1127: una foto que no carga deja su hueco gris, no el icono de imagen rota.
    document.addEventListener('error', function (e) { var i = e.target; if (i && i.hasAttribute && i.hasAttribute('data-qr-foto')) i.replaceWith(document.createElement('i')); }, true);
  }
  function datos(c) { return { filas: function (t) { return c.tablas.filas(t) || []; }, fila: function (t, id) { return c.tablas.fila(t, id); } }; }

  // Lo que llega con Hoy abierto se marca un momento; lo que ya estaba al abrir, no.
  var vistos = {}, desde = Date.now();
  function nueva(f) {
    var k = f.ID + '|' + f.FECHA;
    if (!vistos[k]) vistos[k] = Date.now() - desde < 4000 || f._nueva ? 1 : Date.now();
    return Date.now() - vistos[k] < 1600;
  }

  function fila(f, c) {
    estilos();
    var D = datos(c), ts = codigos(f).map(function (x) { return tela(x, D); }), ret = ts.filter(function (x) { return x.retirada; });
    var foto = function (x) { var u = x.foto && c.imagen(x.foto, true); return u ? '<img src="' + esc(u) + '" alt="" loading="lazy" referrerpolicy="no-referrer" data-qr-foto>' : '<i></i>'; };
    var con = [f.CORREO ? '<a href="mailto:' + esc(encodeURIComponent(f.CORREO).replace('%40', '@')) + '">' + esc(f.CORREO) + '</a>' : '',
      f.TELEFONO ? '<a href="tel:' + esc(String(f.TELEFONO).replace(/[^\d+]/g, '')) + '">' + esc(f.TELEFONO) + '</a>' : ''].join('');
    return '<div class="qr-f' + (nueva(f) ? ' qr-nueva' : '') + '" role="group" aria-label="' + esc(f.NOMBRE) + '"><div class="qr-fo' + (ts.length > 1 ? ' dos' : '') + '">' + ts.slice(0, 2).map(foto).join('') + '</div>' +
      '<div class="qr-t"><span class="li-arriba-et">' + esc([cuando(f.FECHA), f.IDIOMA === 'en' ? 'en inglés' : ''].filter(Boolean).join(', ')) + '</span>' +
      '<strong>' + esc(f.NOMBRE) + (f.MARCA ? ', ' + esc(f.MARCA) : '') + '</strong>' +
      ts.slice(0, 4).map(function (x) { return '<span>' + (x.nombre ? esc(x.nombre) + ' ' : '') + '<span class="u-nota qr-co">' + esc(x.codigo) + '</span></span>'; }).join('') +
      (ts.length > 4 ? '<span class="u-nota">y ' + (ts.length - 4) + ' más</span>' : '') +
      (ret.length ? '<span class="u-nota">' + (ts.length === 1 ? 'Ya no está en la colección: quiere una parecida' : esc(ret.map(function (x) { return x.codigo; }).join(', ')) + ' ya no está en la colección: quiere una parecida') + '</span>' : '') +
      (f.NOTA ? '<q>' + esc(f.NOTA) + '</q>' : '') + con + '</div>' +
      '<div class="li-arriba-bt"><a class="u-btn" target="_blank" rel="noopener noreferrer" href="' + esc(escribir(f, ts)) + '">Escribir</a>' +
      '<button type="button" class="u-btn" data-qr="pasar">Pasar a Marcas</button><button type="button" class="u-btn" data-qr="descartar">Descartar</button></div></div>';
  }

  /** Lo que se guarda de ella, para volver a darla de alta con «Deshacer». */
  function valores(f) {
    return ['NOMBRE', 'MARCA', 'CORREO', 'TELEFONO', 'NOTA', 'TELAS', 'IDIOMA', 'FECHA'].reduce(function (o, k) { if (f[k]) o[k] = f[k]; return o; }, {});
  }
  function descartar(f, c) {
    var v = valores(f);
    c.tablas.borrar('INTERESADOS', f.ID).then(function () {
      c.deshacible('Descartado. Sus datos se borran.', function () { c.tablas.crear('INTERESADOS', v).catch(function () { /* ya avisa la capa de tablas */ }); });
    }, function () { /* ya avisa la capa de tablas */ });
  }
  function pasar(f, c) {
    var D = datos(c), m = marcaDe(f, D), varias = codigos(f).length > 1, d = document.createElement('dialog');
    var fase = m && m.ID_FASE && D.fila('FASES', m.ID_FASE);
    d.className = 'qr-d u'; d.setAttribute('aria-labelledby', 'qr-d-t');
    d.innerHTML = '<h2 id="qr-d-t">Pasar a Marcas</h2>' +
      (m ? '<label><input type="radio" name="qr-m" value="' + esc(m.ID) + '" checked><span><b>Es ' + esc(m.NOMBRE) + ', que ya tienes</b><span class="u-nota">' + esc([m.LISTA ? 'En ' + m.LISTA : '', faseEn(fase && fase.NOMBRE)].filter(Boolean).join(', ')) + '</span></span></label>' : '') +
      '<label><input type="radio" name="qr-m" value=""' + (m ? '' : ' checked') + '><span><b>Es una marca nueva</b><span class="u-nota">' + esc(f.MARCA || f.NOMBRE) + ', en Prospección, Interesada</span></span></label>' +
      '<ul><li>' + (varias ? 'Sus telas quedan' : 'Su tela queda') + ' en «Telas que le interesan»</li><li>' + esc(f.NOMBRE) + ' y su contacto, en «Hablar con»</li><li>En Hoy, la tarea «Contestar a ' + esc(f.NOMBRE) + '», para hoy</li></ul>' +
      '<div class="qr-d-bs"><button type="button" class="u-btn" data-no>Cancelar</button><button type="button" class="u-btn u-btn-accion" data-si>Pasar a Marcas</button></div>';
    document.body.appendChild(d);
    d.addEventListener('close', function () { d.remove(); });
    d.addEventListener('click', function (ev) {
      if (ev.target === d || ev.target.closest('[data-no]')) return d.close();
      if (!ev.target.closest('[data-si]')) return;
      var id = d.querySelector('input:checked').value;
      d.close();
      c.tablas.borrar('INTERESADOS', f.ID, { fn: 'interesado_pasar', args: [{ interesado: f.ID, marca: id || null }], callado: true }).then(function (r) {
        c.deshacible(r.nueva ? r.nombre + ' ya está en Marcas.' : 'Apuntado en ' + r.nombre + '.', function () {
          c.tablas.crear('INTERESADOS', valores(f), { fn: 'interesado_volver', args: [{ hecho: r.hecho }], callado: true }).catch(function (e) { c.aviso('No se ha podido deshacer: ' + limpio(e)); });
        });
      }, function (e) { c.aviso(limpio(e)); });
    });
    d.showModal();
  }

  window.NUCLEO_VISTAS = window.NUCLEO_VISTAS || {};
  window.NUCLEO_VISTAS.interesados = {
    calculos: calculos, fila: fila,
    clic: function (b, f, c) { return b.getAttribute('data-qr') === 'pasar' ? pasar(f, c) : b.getAttribute('data-qr') === 'descartar' ? descartar(f, c) : undefined; }
  };
})();
