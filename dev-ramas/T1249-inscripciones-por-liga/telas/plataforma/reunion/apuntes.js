/*
 * Los apuntes de la reunión · T0795 · lo que Marta apunta de cada tela mientras el cliente mira su iPad
 *
 * Aquí, las cuentas y lo que se pinta (sin tocar la página ni la base); quién lo maneja es el panel (reunion-marta.js). Un
 * apunte: { tela, gusta, metros, precio, color, muestra, nota }, como lo da y lo guarda la base (20261226133000_reunion_apuntes.sql).
 * «info(id)» → { id, nombre (su diseño y su color, T1150), color, foto (la miniatura) } de una tela del catálogo. Se prueba en node (probar-reunion.js).
 * T1151 · «info» trae también «marco»: si el cliente la ha marcado en el iPad. Es suyo, no un apunte: va con su corazón y aparte.
 * T1175 · El precio (precio-reunion.js) no se dice nunca con su cifra: en lo apuntado, «con precio»; ni en la tarjeta del catálogo ni en el
 *   historial de la marca (lo lee Ayuda) ni en el resumen que se copia sale nada.
 * El iPad del cliente no carga este archivo ni recibe ningún apunte.
 */
(function () {
  'use strict';

  var METROS = [30, 50, 100, 300], RATO = 30; // los metros a un toque; desde qué rato se pregunta por una tela sin apuntar

  function texto(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /** Lo que escribe Marta → metros: «1.250» → 1250, «12,5 m» → 12.5; lo que no es un número positivo, null. */
  function leerMetros(s) {
    var t = String(s == null ? '' : s).replace(/\s|m\.?$|metros?$/gi, '');
    if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(t)) t = t.replace(/\./g, '');
    t = t.replace(',', '.');
    var n = /^\d+(\.\d*)?$/.test(t) ? Math.round(parseFloat(t) * 100) / 100 : 0;
    return n > 0 && n <= 100000 ? n : null;
  }
  /** 1250 → «1.250 m»; sin metros, vacío. */
  function decirMetros(n) {
    if (!n) return '';
    var p = String(n).split('.');
    return p[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (p[1] ? ',' + p[1] : '') + ' m';
  }

  /** «Le gusta, 100 m, con precio, la quiere en rojo, quiere muestra, para cabeceros» · «No le va: muy oscura». */
  function linea(a) {
    if (!a.gusta) return 'No le va' + (a.nota ? ': ' + a.nota : '');
    return ['Le gusta', decirMetros(a.metros), a.precio ? 'con precio' : '', a.color ? 'la quiere en ' + a.color : '', a.muestra ? 'quiere muestra' : '', a.nota].filter(Boolean).join(', ');
  }
  /** Lo que sale en su tarjeta del catálogo de Marta. */
  function corta(a) { return a.gusta ? ['Le gusta', decirMetros(a.metros)].filter(Boolean).join(', ') : 'No le va'; }

  /** T0788 · Lo de una tarjeta, que es un diseño con todos sus colores: con uno apuntado, cuál es si no es el de la foto («color(id)»: el
   *  diseño ya es el título de la tarjeta). */
  function deTarjeta(ap, cara, color) {
    var si = gustan(ap), l = si.length ? si : ap;
    if (l.length > 1) return (si.length ? 'Le gusta en ' : 'No le va en ') + l.length + ' colores';
    return l.length ? (l[0].tela === cara ? '' : color(l[0].tela) + ': ') + corta(l[0]) : '';
  }

  function gustan(ap) { return ap.filter(function (a) { return a.gusta; }); }
  function noVan(ap) { return ap.filter(function (a) { return !a.gusta; }); }

  /**
   * Lo que da la base más lo que aún no ha subido («pendientes», por tela, con «quitado» si se quitó): manda lo pendiente.
   * Lo nuevo, arriba.
   */
  function juntar(base, pendientes) {
    var out = (base || []).slice();
    Object.keys(pendientes || {}).forEach(function (id) {
      var p = pendientes[id], i = out.findIndex(function (a) { return a.tela === id; });
      if (p.quitado) { if (i >= 0) out.splice(i, 1); } else if (i >= 0) out[i] = p; else out.unshift(p);
    });
    return out;
  }

  /** Las tareas que se proponen al guardar: [{ id, frase }]: mandar las muestras y preguntar por los colores que no tiene. */
  function tareas(ap, marca, nombre) {
    var de = marca || 'la marca', con = function (a) { return nombre(a.tela) + ' (' + a.tela + ')'; };
    var mu = gustan(ap).filter(function (a) { return a.muestra; });
    return (mu.length ? [{ id: 'muestras', frase: 'Mandar ' + (mu.length > 1 ? 'muestras' : 'muestra') + ' a ' + de + ': ' + mu.map(con).join(', ') }] : [])
      .concat(gustan(ap).filter(function (a) { return a.color; }).map(function (a) {
        return { id: 'color:' + a.tela, frase: 'Preguntar al taller por ' + con(a) + ' en ' + a.color + (marca ? ', para ' + marca : '') };
      }));
  }

  /** Las que miró un rato y no están apuntadas (de resumir().interes), las 5 primeras. */
  function sinApuntar(ap, interes) {
    return (interes || []).filter(function (x) { return x.segundos >= RATO && !ap.some(function (a) { return a.tela === x.tela; }); }).slice(0, 5);
  }

  /** T1151 · Las que ha marcado el cliente y Marta no ha apuntado, la última primero. */
  function sinPasar(marcadas, ap) { return (marcadas || []).filter(function (m) { return !ap.some(function (a) { return a.tela === m.tela; }); }).reverse(); }

  /** T1225 · Detrás de esta línea, todo es del cliente: la app lo pinta aparte (plataforma/secciones/seguimiento.json · NOTAS · aparte). */
  var DEL_CLIENTE = 'El cliente, en el iPad:';
  /** Lo que queda escrito en el historial de la marca. r: lo que da resumir() (lo que marcó, filtró y buscó). */
  function textoHistorial(ap, r, nota, nombre) {
    var una = function (a) {
      return nombre(a.tela) + ' (' + [a.tela, decirMetros(a.metros), a.color ? 'la quiere en ' + a.color : '', a.muestra ? 'quiere muestra' : '', a.nota].filter(Boolean).join(', ') + ')';
    };
    var si = gustan(ap), no = noVan(ap);
    var busco = ((r && r.filtros) || []).map(function (f) { return f.texto; }).concat(((r && r.busquedas) || []).map(function (b) { return '«' + b.texto + '»'; }));
    // T1225 · Lo del iPad lo ha escrito el cliente: aparte, lo último (si no cabe todo, no se corta lo de Marta) y con un tope.
    var ms = (r && r.marcadas) || [], tope = function (l, n, sep) { return l.slice(0, n).join(sep) + (l.length > n ? ' y ' + (l.length - n) + ' más' : '') + '.'; };
    var suyo = [ms.length ? 'Marcó: ' + tope(ms.map(function (m) { return nombre(m.tela) + ' (' + m.tela + ')'; }), 30, '; ') : '', busco.length ? 'Buscó: ' + tope(busco, 20, ', ') : ''].filter(Boolean);
    return [si.length ? 'Le gustan: ' + si.map(una).join('; ') + '.' : '', no.length ? 'No le van: ' + no.map(una).join('; ') + '.' : '',
      String(nota || '').trim(),
      suyo.length ? DEL_CLIENTE + '\n' + suyo.join('\n') : ''].filter(Boolean).join('\n');
  }

  /* ---------- lo que se pinta ---------- */

  function img(t, clase) { return '<span class="ap-foto' + (clase ? ' ' + clase : '') + '">' + (t.foto ? '<img src="' + texto(t.foto) + '" alt="" referrerpolicy="no-referrer">' : '') + '</span>'; }

  /** T1151 · Lo que ha hecho el cliente en su iPad, con su corazón: nunca se confunde con lo que apunta Marta. */
  function corazon() { return (typeof window !== 'undefined' && window.CATALOGO && window.CATALOGO.corazon) || ''; }
  function marca(frase) { return '<span class="ap-del">' + corazon() + texto(frase) + '</span>'; }
  var LA_MARCO = 'La marcó en el iPad';
  /** «Ha marcado en el iPad»: las que faltan por apuntar. nueva(m): si la acaba de marcar. */
  function marcadas(ms, ap, info, nueva) {
    var sin = sinPasar(ms, ap);
    return '<h3 class="ap-h">' + corazon() + 'Ha marcado en el iPad' + (sin.length ? ' (' + sin.length + ')' : '') + '</h3>' + (sin.length ? sin.map(function (m) {
      var t = info(m.tela);
      return '<div class="ap-r' + (nueva(m) ? ' ap-nueva' : '') + '">' + img(t) + '<div><b>' + texto(t.nombre) + '</b></div>' +
        '<button class="ap-b" type="button" data-gusta="' + texto(m.tela) + '" aria-label="Apuntar ' + texto(t.nombre) + '">Apuntar</button></div>';
    }).join('') : '<p class="ca-nota">' + (!ms.length ? 'Cuando el cliente toque «Me gusta», la tela saldrá aquí.' : ms.length === 1 ? 'La que ha marcado ya está apuntada.' : 'Las ' + ms.length + ' que ha marcado ya están apuntadas.') + '</p>');
  }

  /** «Le gusta» y «No le va» de una tela. */
  function botones(id, a) {
    return '<div class="ap-dos"><button class="ap-b" type="button" data-gusta="' + texto(id) + '" aria-pressed="' + !!(a && a.gusta) + '">Le gusta</button>' +
      '<button class="ap-b" type="button" data-nogusta="' + texto(id) + '" aria-pressed="' + !!(a && !a.gusta) + '">No le va</button></div>';
  }

  /** El apunte abierto: metros, otro color, muestra y nota. hermanas: las otras telas de su diseño. T1152: también en el repaso.
   *  precio (T1175): su trozo, ya pintado. */
  function editor(a, info, hermanas, enRepaso, precio) {
    var t = info(a.tela), otros = a.metros && METROS.indexOf(a.metros) < 0 ? decirMetros(a.metros).replace(' m', '') : '';
    return '<div class="ap-ed"><div class="ap-lin">' + img(t) + '<div><b>' + texto(t.nombre) + '</b><span class="ap-n">Le gusta</span>' + (t.marco ? marca(LA_MARCO) : '') + '</div><button class="ap-b ap-te" type="button" data-ap-listo>Listo</button></div>' +
      '<p class="ap-q">Metros</p><div class="ap-chips">' + METROS.map(function (m) { return '<button class="ap-b" type="button" data-metros="' + m + '" aria-pressed="' + (a.metros === m) + '">' + m + '</button>'; }).join('') +
      '<input id="ap-otros" inputmode="decimal" autocomplete="off" placeholder="Otros" aria-label="Otros metros" value="' + texto(otros) + '"></div>' + (precio || '') +
      '<p class="ap-q">La quiere en otro color</p><div class="ap-chips">' + hermanas.map(function (h) {
        return '<button class="ap-sw" type="button" data-otra="' + texto(h.id) + '" aria-label="' + texto(h.color) + '" title="' + texto(h.color) + '">' + (h.foto ? img(h) : texto(h.id.slice(-2))) + '</button>';
      }).join('') + '<input class="ap-la" id="ap-color" maxlength="80" autocomplete="off" placeholder="Uno que no tengo" aria-label="Un color que no está en el catálogo" value="' + texto(a.color) + '"></div>' +
      '<div class="ap-chips ap-mas"><button class="ap-b" type="button" data-ap-muestra aria-pressed="' + !!a.muestra + '">Quiere muestra</button>' +
      '<input class="ap-la" id="ap-nota" maxlength="500" autocomplete="off" placeholder="Nota" aria-label="Nota" value="' + texto(a.nota) + '"></div>' +
      '<button class="ap-b ap-te" type="button" data-ap-quitar>' + (enRepaso ? 'Quitar esta tela' : 'Quitar el apunte') + '</button></div>';
  }

  /** La lista de lo apuntado, con el que está abierto. precio(tela): el trozo de su precio (T1175). */
  function lista(ap, abierto, info, hermanas, precio) {
    if (!ap.length) return '<p class="ca-nota">Toca «Le gusta» cuando una tela le guste.</p>';
    return ap.map(function (a) {
      if (a.tela === abierto && a.gusta) return editor(a, info, hermanas(a.tela), false, precio ? precio(a.tela) : '');
      var t = info(a.tela);
      return '<button class="ap-fila" type="button" data-ap-abrir="' + texto(a.tela) + '">' + img(t) + '<span><b>' + texto(t.nombre) + '</b><span class="ap-n">' + texto(linea(a)) + '</span>' + (t.marco ? marca(LA_MARCO) : '') + '</span><span class="ap-n">Cambiar</span></button>';
    }).join('');
  }

  /**
   * El repaso al acabar. T1152: lo que le gusta se completa ahí mismo («abierto»: la tela que se está cambiando; «hermanas»).
   * o: { ap, info, interes, duracion (de un rato), marca, pedirMarca, marcaEscrita, cuando, nota, tareas,
   * precio(tela) (T1175), marcadas (las del iPad, T1151), enIpad (el cliente las está viendo), fuera: { id de la tarea: true }, perder (segundo toque de «Acabar sin guardar»), tarde (se repasa después) }.
   */
  function repaso(o) {
    var fila = function (a) {
      var t = o.info(a.tela), d = a.nota || a.tela;
      return '<div class="ap-r">' + img(t) + '<div><b>' + texto(t.nombre) + '</b><span class="ap-n">' + texto(d) + '</span>' + (t.marco ? marca(LA_MARCO) : '') + '</div></div>';
    };
    /** T1152 · Una que le gusta: su resumen y «Cambiar», o abierta. */
    var gusta = function (a) {
      if (a.tela === o.abierto) return editor(a, o.info, o.hermanas ? o.hermanas(a.tela) : [], true, o.precio ? o.precio(a.tela) : '');
      var t = o.info(a.tela), d = [decirMetros(a.metros) || 'Sin metros', a.precio ? 'con precio' : '', a.color ? 'la quiere en ' + a.color : '', a.muestra ? 'quiere muestra' : '', a.nota].filter(Boolean).join(', ');
      return '<button class="ap-fila" type="button" data-ap-abrir="' + texto(a.tela) + '">' + img(t) + '<span><b>' + texto(t.nombre) + '</b><span class="ap-n">' + texto(d) + '</span>' + (t.marco ? marca(LA_MARCO) : '') + '</span><span class="ap-cambiar">Cambiar</span></button>';
    };
    var si = gustan(o.ap), no = noVan(o.ap), suyas = sinPasar(o.marcadas, o.ap);
    var vistas = sinApuntar(o.ap, (o.interes || []).filter(function (x) { return !suyas.some(function (m) { return m.tela === x.tela; }); }));
    var falta = function (id, dato) { var t = o.info(id); return '<div class="ap-r">' + img(t) + '<div><b>' + texto(t.nombre) + '</b>' + (dato ? '<span class="ap-n">' + texto(dato) + '</span>' : '') + '</div><button class="ap-b" type="button" data-gusta="' + texto(id) + '">Le gusta</button></div>'; };
    return '<h2 id="ru-modal-titulo">Reunión' + (o.marca ? ' con ' + texto(o.marca) : '') + '</h2><p class="ca-nota">' + texto(o.cuando) + '. ' + (gustan(o.ap).length ? 'Toca una tela para completar lo que quiere.' : 'Repásalo antes de guardar.') + (o.enIpad && (o.marcadas || []).length ? ' El cliente ve en el iPad las que ha marcado.' : '') + '</p>' +
      (o.pedirMarca ? '<label class="ru-campo"><span>¿Con qué marca era?</span><input id="ap-marca" list="ap-marcas" autocomplete="off" placeholder="Escribe para buscar" value="' + texto(o.marcaEscrita) + '"><datalist id="ap-marcas"></datalist></label>' : '') +
      '<h3>Le gusta</h3>' + (si.length ? si.map(gusta).join('') : '<p class="ca-nota">Nada apuntado.</p>') +
      (suyas.length ? '<h3 class="ap-h">' + corazon() + (suyas.length === 1 ? 'La marcó en el iPad y no está apuntada' : 'Las marcó en el iPad y no están apuntadas') + '</h3>' + suyas.map(function (m) { return falta(m.tela, ''); }).join('') : '') +
      (no.length ? '<h3>No le va</h3>' + no.map(fila).join('') : '') +
      (vistas.length ? '<h3>La miró un rato y no está apuntada</h3>' + vistas.map(function (x) { return falta(x.tela, o.duracion(x.segundos)); }).join('') : '') +
      '<h3><label for="ap-nota-reunion">Nota de la reunión</label></h3><textarea id="ap-nota-reunion" maxlength="4000">' + texto(o.nota) + '</textarea>' +
      (o.tareas.length ? '<h3>Tareas para Hoy</h3>' + o.tareas.map(function (t) {
        return '<label class="ap-ch"><input type="checkbox" data-tarea="' + texto(t.id) + '"' + (o.fuera[t.id] ? '' : ' checked') + '><span>' + texto(t.frase) + '</span></label>';
      }).join('') : '') +
      '<p class="ap-sube" id="ap-sin-red"' + (o.sinRed ? '' : ' hidden') + '>Sin conexión: se guarda en este Mac y se sube sola cuando vuelva. No cierres sesión hasta entonces.</p>' +
      '<p class="ru-error" id="ap-error" role="alert" hidden></p>' +
      '<div class="ru-botones"><button class="ap-b ap-te" type="button" data-copiar>Copiar resumen</button>' +
      '<button class="ap-b ap-te" type="button" data-acabar-ya>' + (o.perder ? '¿Seguro? Se pierde lo apuntado' : 'Acabar sin guardar') + '</button><span class="ru-hueco"></span>' +
      '<button class="ap-b" type="button" data-cancelar>' + (o.tarde ? 'Más tarde' : 'Seguir en la reunión') + '</button><button class="ap-b ap-pr" type="button" data-guardar>' + (o.tarde ? 'Guardar' : 'Guardar y acabar') + '</button></div>';
  }

  var A = { METROS: METROS, leerMetros: leerMetros, decirMetros: decirMetros, linea: linea, corta: corta, deTarjeta: deTarjeta, juntar: juntar, tareas: tareas, sinApuntar: sinApuntar, sinPasar: sinPasar, marca: marca, marcadas: marcadas,
    textoHistorial: textoHistorial, gustan: gustan, noVan: noVan, img: img, botones: botones, lista: lista, repaso: repaso };
  if (typeof window !== 'undefined') window.APUNTES = A;
  if (typeof module !== 'undefined') module.exports = A;
})();
