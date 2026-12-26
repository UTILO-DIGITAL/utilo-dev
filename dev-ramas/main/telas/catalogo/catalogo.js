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
 * Las funciones de cálculo (filtrar, grupos, filasFicha, enAmbientes) se exportan para las pruebas en node (probar-catalogo.js).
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

  /** Lo buscable de una tela en inglés, una vez por tela: « ecru fine stripes in navy … ». */
  var enIngles = {};
  function llano(s) { return ' ' + sinAcentos(s).replace(/gray/g, 'grey').replace(/[^a-z0-9]+/g, ' ').trim(); }
  function buscable(t) {
    var clave = [t.id, t.color, t.tecnica, t.composicion, t.uso].join('|');
    return enIngles[clave] || (enIngles[clave] = llano([t.id, I.color(t.color), I.tecnica(t.tecnica), I.composicion(t.composicion), I.cosas(t.uso)].join(' ')));
  }

  /** Las telas de esa técnica («Todas»: todas) que tienen lo buscado en su color, código, técnica, composición o uso. En
   *  inglés, por el principio de cada palabra («red» no es «embroidered»); si no hay ninguna, como en castellano. */
  function filtrar(telas, tecnica, buscado) {
    var q = sinAcentos(String(buscado || '').trim());
    if (q && I.actual() === 'en') {
      var qe = llano(q), en = (telas || []).filter(function (t) {
        return (!tecnica || tecnica === 'Todas' || t.tecnica === tecnica) && qe.trim() && buscable(t).indexOf(qe) >= 0;
      });
      if (en.length) return en;
    }
    return (telas || []).filter(function (t) {
      if (tecnica && tecnica !== 'Todas' && t.tecnica !== tecnica) return false;
      return !q || sinAcentos([t.id, t.color, t.tecnica, t.composicion, t.uso].join(' ')).indexOf(q) >= 0;
    });
  }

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

  /** Las filas de la ficha: [[título, valor]], solo las que tienen algo. */
  function filasFicha(t) {
    var peso = [t.gsm ? miles(t.gsm) + ' g/m²' : '', t.glm ? t_('{n} g por metro', { n: miles(t.glm) }) : ''].filter(Boolean).join(' · ');
    return [
      [t_('Composición'), I.composicion(t.composicion)],
      [t_('Hilo del bordado'), I.cosas(t.hilo)],
      [t_('Ancho'), ancho(t)],
      [t_('Peso'), peso],
      [t_('Rapport'), rapport(t.rapport)],
      [t_('Resistencia'), t.martindale ? t_('{n} ciclos Martindale', { n: miles(t.martindale) }) : ''],
      [t_('Para'), I.cosas(t.uso)],
      [t_('Cuidado'), t_(t.cuidado || '')],
      [t_('Certificado'), t.oekoTex ? 'OEKO-TEX' : '']
    ].filter(function (f) { return f[1]; });
  }

  /** Lo de debajo del color en la tarjeta: «52 % poliéster · 48 % algodón · 137 cm». */
  function lineaTarjeta(t) {
    return [I.composicion(t.composicion), ancho(t)].filter(Boolean).join(' · ');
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

  var CAT = { filtrar: filtrar, grupos: grupos, filasFicha: filasFicha, lineaTarjeta: lineaTarjeta, mini: mini, enAmbientes: enAmbientes };
  if (typeof window === 'undefined' || typeof document === 'undefined') { if (typeof module !== 'undefined') module.exports = CAT; return; }

  /* ======================= la página ======================= */

  var C = window.KANBAN || {};
  var $ = function (id) { return document.getElementById(id); };
  var datos = null, tecnica = 'Todas', buscado = '', abierta = '', abiertaVia = '';
  var oyentes = [], extra = null; // T0793
  function avisar(ev, x) { oyentes.forEach(function (f) { try { f(ev, x); } catch (e) { if (window.console) console.error(e); } }); }
  var UG = window.UG || {};
  var SB = !!UG.supabase; // T1019: la app sobre Supabase

  function foto(t, alt, pequena) {
    // Si la foto no carga (borrada en Drive, sin permiso, sin conexión), «Sin foto» en lugar del hueco.
    return t.foto ? '<img src="' + texto(pequena ? mini(t.foto) : t.foto) + '" alt="' + texto(alt || '') + '" loading="lazy" referrerpolicy="no-referrer">' : '<span class="ca-sin">' + texto(t_('Sin foto')) + '</span>';
  }

  function nombreTecnica(n) { return n === 'Todas' || n === 'Otras' ? t_(n) : I.tecnica(n); }
  function pintarFiltros() {
    $('ca-filtros').innerHTML = ['Todas'].concat(datos.tecnicas).map(function (n) {
      return '<button class="ca-filtro" type="button" data-t="' + texto(n) + '" aria-pressed="' + (n === tecnica) + '">' + texto(nombreTecnica(n)) + '</button>';
    }).join('');
  }

  function tarjeta(t) {
    return '<button class="ca-tarjeta" type="button" data-id="' + texto(t.id) + '" aria-label="' + texto(I.color(t.color) + ', ' + t.id) + '">' +
      '<div class="ca-foto">' + foto(t, '', true) + '</div><div>' +
      '<p class="ca-color">' + texto(I.color(t.color) || t.id) + '</p>' +
      (lineaTarjeta(t) ? '<p class="ca-datos">' + texto(lineaTarjeta(t)) + '</p>' : '') +
      '<p class="ca-datos ca-codigo">' + texto(t.id) + '</p></div></button>';
  }

  function pintar() {
    var p = $('ca-principal');
    if (!datos.telas.length) { p.innerHTML = '<p class="ca-nota">' + texto(t_('Todavía no hay telas en el catálogo.')) + '</p>'; return; }
    var vistas = filtrar(datos.telas, tecnica, buscado);
    if (!vistas.length) {
      p.innerHTML = '<p class="ca-nota">' + texto(buscado.trim() ? t_('Ninguna tela con «{q}». Prueba con otra palabra o elige «Todas».', { q: buscado.trim() }) : t_('Ninguna tela de {tecnica}.', { tecnica: nombreTecnica(tecnica) })) + '</p>';
      return;
    }
    p.innerHTML = '<p class="ca-nota">' + (vistas.length === 1 ? t_('1 tela') : t_('{n} telas', { n: vistas.length })) + '</p>' +
      grupos(datos.tecnicas, vistas).map(function (g) {
        return '<section class="ca-grupo"><h2>' + texto(nombreTecnica(g.tecnica)) + '</h2><div class="ca-rejilla">' + g.telas.map(tarjeta).join('') + '</div></section>';
      }).join('');
  }

  /** Abre la ficha de una tela. «via»: '' (desde la rejilla), 'color' (desde otro color de la ficha) o 'marta' (la enseña
   *  Marta en el iPad). */
  function abrir(id, via) {
    var t = datos.telas.filter(function (x) { return x.id === id; })[0]; if (!t) return;
    if (via === 'marta') cerrarAmbientes(); // T1094: la tapaba; al repintar la ficha en el Mac, no
    var desde = abierta;
    if (abierta && abierta !== id) avisar('cierra', { id: abierta });
    abierta = t.id; abiertaVia = via || '';
    avisar('abre', { id: id, via: via || '', desde: via === 'color' ? desde : '' });
    var hermanas = datos.telas.filter(function (x) { return x.diseno && x.diseno === t.diseno; });
    var f = $('ca-ficha');
    f.innerHTML = '<div class="ca-arriba"><span class="ca-tecnica">' + texto(I.tecnica(t.tecnica)) + '</span><button class="ca-boton" type="button" data-cerrar>' + texto(t_('Cerrar')) + '</button></div>' +
      '<div class="ca-foto">' + foto(t, I.color(t.color)) + '</div>' +
      '<h3 id="ca-ficha-titulo">' + texto(I.color(t.color) || t.id) + '</h3><div class="ca-codigo">' + texto(t.id) + '</div>' +
      (extra ? extra(t, via || '') || '' : '') + bloqueAmbientes(t) +
      (hermanas.length > 1 ? '<div class="ca-colores"><p>' + texto(t_('{n} colores de este diseño', { n: hermanas.length })) + '</p><div class="ca-muestras">' + hermanas.map(function (h) {
        return '<button class="ca-muestra" type="button" data-id="' + texto(h.id) + '" aria-label="' + texto(I.color(h.color) || h.id) + '" aria-current="' + (h.id === t.id) + '">' +
          (h.foto ? '<img src="' + texto(mini(h.foto)) + '" alt="" referrerpolicy="no-referrer">' : texto(h.id.slice(-2))) + '</button>';
      }).join('') + '</div></div>' : '') +
      '<dl class="ca-tecnico">' + filasFicha(t).map(function (x) { return '<dt>' + texto(x[0]) + '</dt><dd>' + texto(x[1]) + '</dd>'; }).join('') + '</dl>';
    f.hidden = false; $('ca-velo').hidden = false;
    f.querySelector('[data-cerrar]').focus();
    pintarMiniaturas(t);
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
  /** T1094 · La vista grande tapa toda la página: fuera si Marta enseña una tela en el iPad o se cierra la ficha (acaba la reunión). */
  function cerrarAmbientes() { var V = VISTA(); if (V && V.cerrar) V.cerrar(); }
  function cerrar() {
    cerrarAmbientes();
    if (abierta) avisar('cierra', { id: abierta });
    abierta = '';
    $('ca-ficha').hidden = true; $('ca-velo').hidden = true;
  }
  /** T0793 · Pinta un catálogo que llega de otro sitio (el iPad de la reunión). */
  function poner(r) {
    datos = { tecnicas: (r && r.tecnicas) || [], telas: (r && r.telas) || [] };
    $('ca-barra').hidden = !datos.telas.length;
    pintarFiltros(); pintar();
  }

  function entrar(error) {
    if (C.reunion) return; // T0794: el iPad no tiene salida a la app (ni el botón «Abrir Telas»)
    $('ca-barra').hidden = true;
    // T1019: en la app sobre Supabase se entra con un código al correo, en la app (en local, el selector de personas).
    if (SB && !UG.sesionLocal) {
      $('ca-principal').innerHTML = '<div class="ca-entrar">' + (error ? '<p class="ca-error">' + texto(error) + '</p>' : '') +
        '<p>Entra en la app de Telas y vuelve a abrir el catálogo desde Perfil.</p><a class="ca-boton ca-principal-b" href="../">Abrir Telas</a></div>';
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
    var b = e.target.closest('.ca-filtro'); if (!b) return;
    tecnica = b.getAttribute('data-t'); pintarFiltros(); pintar(); avisar('filtro', tecnica);
  });
  $('ca-buscar').addEventListener('input', function (e) { buscado = e.target.value; pintar(); avisar('busca', buscado); });
  $('ca-principal').addEventListener('click', function (e) { var b = e.target.closest('.ca-tarjeta'); if (b) abrir(b.getAttribute('data-id')); });
  $('ca-ficha').addEventListener('click', function (e) {
    if (e.target.closest('[data-cerrar]')) return cerrar();
    var t = datos.telas.filter(function (x) { return x.id === abierta; })[0], b = e.target.closest('[data-amb], [data-amb-todos]');
    if (b && t) return verAmbientes(t, b.getAttribute('data-amb'));
    var m = e.target.closest('.ca-muestra');
    if (m && m.getAttribute('data-id') !== abierta) abrir(m.getAttribute('data-id'), 'color');
  });
  $('ca-velo').addEventListener('click', cerrar);
  // Si una foto no carga (borrada, sin permiso, sin conexión): «Sin foto» en la tarjeta y la ficha; en los colores, su número.
  document.addEventListener('error', function (e) {
    var img = e.target;
    if (!img || img.tagName !== 'IMG') return;
    var m = img.closest('.ca-muestra');
    if (m) { img.outerHTML = texto(String(m.getAttribute('data-id') || '').slice(-2)); return; }
    img.outerHTML = '<span class="ca-sin">' + texto(t_('Sin foto')) + '</span>';
  }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('ca-ficha').hidden) cerrar(); });

  // T0793 · Para la reunión: el iPad (reunion.js) y el panel de Marta (reunion-marta.js).
  window.CATALOGO = {
    poner: poner,
    abrir: abrir,
    cerrar: cerrar,
    abierta: function () { return abierta; },
    datos: function () { return datos; },
    oir: function (f) { oyentes.push(f); },
    extraFicha: function (f) { extra = f; },
    /** Vuelve a pintar la ficha abierta (cambia lo de extraFicha, p. ej. al empezar o acabar la reunión). */
    repintarFicha: function () { if (abierta && !$('ca-ficha').hidden) { var a = abierta; abierta = ''; abrirSinAviso(a, abiertaVia); } }
  };
  function abrirSinAviso(id, via) { var o = oyentes; oyentes = []; abrir(id, via); oyentes = o; }
  // T0801 · Al cambiar de idioma, lo que ya está pintado (sin contárselo a la reunión: no es mirar otra tela).
  I.oir(function () { if (datos) { pintarFiltros(); pintar(); window.CATALOGO.repintarFicha(); } });

  if (C.reunion) return; // el iPad: lo carga reunion.js con el código
  if (UG.llave && (UG.llave() || UG.tieneSesion())) cargar(); else entrar('');
})();
