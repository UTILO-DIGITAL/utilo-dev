/*
 * El panel de reunión de Marta · T0793 · en su Catálogo para marcas (web/telas/plataforma/catalogo/), en el Mac
 *
 * «Empezar reunión» (con una marca o sin ella) da un código de 4 cifras y su QR; el cliente lo escribe en el iPad
 * (telas/plataforma/reunion/) y se mueve libre por el catálogo. Al lado del catálogo de Marta, un panel que se pone al día solo
 * (Realtime de reunion.eventos y, por si acaso, cada 5 s):
 *   - Ahora mira: la tela abierta y cuánto rato lleva, o la técnica y la búsqueda que tiene puestas.
 *   - Lo que más le interesa: sus telas por puntos (interes), con el motivo y «Enseñar».
 *   - Lo que filtra y busca, y lo que ha hecho (lo último arriba).
 * «Enseñar en el iPad» (en la ficha y en la lista) se la abre en el iPad. «Acabar reunión» enseña el resumen (copiarlo) y acaba:
 * el código deja de valer. Guardarlo en la marca (Historial y «Le interesa») es de T0795.
 *
 * El interés de una tela (maqueta con el visto bueno de Javi):
 *   el tiempo con su ficha abierta, contando solo las veces de 5 s o más (menos es pasar de largo),
 *   + 20 por cada vez que vuelve a ella (de esas), + 10 por cada otro color que mira desde ella.
 * resumir() lo calcula de los eventos; se exporta para las pruebas en node (probar-reunion.js).
 */
(function () {
  'use strict';

  var MINIMO = 5, POR_VUELTA = 20, POR_COLOR = 10;

  function texto(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /** 42 → «42 s», 150 → «2 min y medio», 3700 → «1 h y 2 min». */
  function duracion(s) {
    s = Math.max(0, Math.round(Number(s) || 0));
    if (s < 60) return s + ' s';
    if (s >= 3600) { var h = Math.floor(s / 3600), mm = Math.round((s % 3600) / 60); return h + ' h' + (mm ? ' y ' + mm + ' min' : ''); }
    var m = Math.floor(s / 60), r = s % 60;
    if (r >= 45) return (m + 1) + ' min';
    if (r >= 15) return m + ' min y medio';
    return m + ' min';
  }

  /**
   * De los eventos de una reunión ([{ en, tipo, tela, texto, segundos }], en orden) y la hora de ahora (ms) →
   *   { unido, ahora: { tela, segundos } | { tecnica, busca }, interes: [{ tela, puntos, segundos, visitas, colores, marta }],
   *     filtros: [{ texto, veces }], busquedas: [{ texto, veces }] }
   */
  function resumir(eventos, ahora) {
    var por = {}, orden = [], tecnica = 'Todas', busca = '', abierta = null, unido = false, filtros = {}, busquedas = {};
    function de(id) { if (!por[id]) { por[id] = { tela: id, puntos: 0, segundos: 0, visitas: 0, colores: 0, marta: false }; orden.push(id); } return por[id]; }
    function vez(id, s) { if (s >= MINIMO) { var x = de(id); x.segundos += s; x.visitas++; } }
    (eventos || []).forEach(function (e) {
      var t = e.tipo;
      if (t === 'unido') unido = true;
      else if (t === 'filtro') { tecnica = e.texto || 'Todas'; if (tecnica !== 'Todas') filtros[tecnica] = (filtros[tecnica] || 0) + 1; }
      else if (t === 'busca') { busca = String(e.texto || '').trim(); var q = busca.toLowerCase(); if (q) busquedas[q] = (busquedas[q] || 0) + 1; }
      else if (t === 'abre' && e.tela) {
        abierta = { tela: e.tela, en: Date.parse(e.en) || 0 };
        var via = String(e.texto || '');
        if (via === 'marta') de(e.tela).marta = true;
        if (via.indexOf('color:') === 0 && via.slice(6)) de(via.slice(6)).colores++;
      } else if (t === 'cierra' && e.tela) {
        vez(e.tela, Number(e.segundos) || 0);
        if (abierta && abierta.tela === e.tela) abierta = null;
      }
    });
    var ya = null;
    if (abierta) {
      var s = abierta.en ? Math.max(0, Math.round((ahora - abierta.en) / 1000)) : 0;
      ya = { tela: abierta.tela, segundos: s };
      vez(abierta.tela, s); // la vez de ahora también cuenta
    }
    var interes = orden.map(function (id) {
      var x = por[id];
      x.puntos = x.segundos + POR_VUELTA * Math.max(0, x.visitas - 1) + POR_COLOR * x.colores;
      return x;
    }).filter(function (x) { return x.puntos > 0; }).sort(function (a, b) { return b.puntos - a.puntos || orden.indexOf(a.tela) - orden.indexOf(b.tela); });
    function lista(o) { return Object.keys(o).map(function (k) { return { texto: k, veces: o[k] }; }).sort(function (a, b) { return b.veces - a.veces; }); }
    return { unido: unido, ahora: ya || { tecnica: tecnica, busca: busca }, interes: interes, filtros: lista(filtros), busquedas: lista(busquedas) };
  }

  /** «2 min y medio · 3 veces · miró sus colores». */
  function motivo(x) {
    return [x.segundos ? duracion(x.segundos) : '', x.visitas > 1 ? x.visitas + ' veces' : '', x.colores ? 'miró sus colores' : '',
      x.marta ? 'se la enseñaste' : ''].filter(Boolean).join(' · ');
  }

  /** Lo que ha hecho, en frases (lo último primero): [{ hora, frase }]. «nombre(id)» da el color de la tela. */
  function hecho(eventos, nombre) {
    return (eventos || []).map(function (e) {
      var n = e.tela ? '«' + nombre(e.tela) + '»' : '', via = String(e.texto || '');
      var f = e.tipo === 'unido' ? 'Se une el iPad'
        : e.tipo === 'abre' ? (via === 'marta' ? 'Ve ' + n + ', que le enseñas' : via.indexOf('color:') === 0 ? 'Pasa a otro color: ' + n : 'Abre ' + n)
        : e.tipo === 'cierra' ? (Number(e.segundos) >= MINIMO ? 'Deja ' + n + ' tras ' + duracion(e.segundos) : '')
        : e.tipo === 'filtro' ? (via && via !== 'Todas' ? 'Filtra ' + via : 'Vuelve a todas las telas')
        : e.tipo === 'busca' ? (via ? 'Busca «' + via + '»' : 'Borra la búsqueda') : '';
      return f ? { en: e.en, frase: f } : null;
    }).filter(Boolean).reverse();
  }

  /** El resumen para copiar al acabar. */
  function textoResumen(sala, r, nombre) {
    var l = ['Reunión' + (sala.marca ? ' con ' + sala.marca : '') + ' · ' + new Date(sala.empezada).toLocaleDateString('es-ES')];
    if (r.interes.length) { l.push('', 'Le interesan:'); r.interes.slice(0, 8).forEach(function (x) { l.push('- ' + nombre(x.tela) + ' (' + x.tela + '): ' + motivo(x)); }); }
    if (r.filtros.length || r.busquedas.length) {
      l.push('', 'Buscó: ' + r.filtros.map(function (f) { return f.texto + (f.veces > 1 ? ' ×' + f.veces : ''); })
        .concat(r.busquedas.map(function (b) { return '«' + b.texto + '»'; })).join(', '));
    }
    if (!r.interes.length && !r.filtros.length && !r.busquedas.length) l.push('', 'El cliente no llegó a mirar ninguna tela.');
    return l.join('\n');
  }

  var R = { resumir: resumir, motivo: motivo, duracion: duracion, hecho: hecho, textoResumen: textoResumen };
  if (typeof window === 'undefined' || typeof document === 'undefined') { if (typeof module !== 'undefined') module.exports = R; return; }

  /* ======================= la página (Mac de Marta) ======================= */

  var C = window.KANBAN || {}, UG = window.UG || {}, CAT = window.CATALOGO, QR = window.QR;
  if (!CAT || !UG.supabase) return;
  var CLAVE = 'nucleo_' + (C.clave || 'telas'), GUARDA = 'telas_reunion_sala';
  var $ = function (id) { return document.getElementById(id); };
  var sala = null, res = null, directo = null, tVer = null, tReloj = null, pidiendo = false;

  function llamar(fn, args) { return UG.seccion(C.api, { fn: fn, args: [args || {}] }, CLAVE); }
  function nombre(id) {
    var d = CAT.datos(), t = d && d.telas.filter(function (x) { return x.id === id; })[0];
    return t ? (t.color || t.id) : id;
  }
  function hora(iso) { var d = new Date(iso); return isNaN(d) ? '' : d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }); }
  function urlIpad(c) { return new URL('../reunion/' + (c ? '?c=' + c : ''), location.href.replace(/[?#].*$/, '')).href; }
  function aviso(m) {
    var a = $('ru-aviso-mac'); if (!a) return;
    a.textContent = m; a.hidden = false; clearTimeout(aviso.t); aviso.t = setTimeout(function () { a.hidden = true; }, 5000);
  }

  /* ---------- empezar ---------- */

  function botonEmpezar() {
    var cab = document.querySelector('.ca-cab'); if (!cab || $('ru-empezar')) return;
    cab.classList.add('ru-cab');
    cab.insertAdjacentHTML('beforeend', '<button class="ca-boton ca-principal-b" type="button" id="ru-empezar">Empezar reunión</button>');
    document.body.insertAdjacentHTML('beforeend',
      '<div class="ru-modal" id="ru-modal" hidden role="dialog" aria-modal="true" aria-labelledby="ru-modal-titulo"><div class="ru-caja" id="ru-caja"></div></div>' +
      '<aside class="ru-panel" id="ru-panel" hidden aria-label="Reunión"></aside>' +
      '<div class="ru-aviso-mac" id="ru-aviso-mac" role="status" hidden></div>');
  }

  function preguntarMarca() {
    var caja = $('ru-caja');
    caja.innerHTML = '<h2 id="ru-modal-titulo">Empezar reunión</h2><p class="ca-nota">El cliente verá tu catálogo en su iPad y tú, aquí, qué telas mira.</p>' +
      '<label class="ru-campo"><span>¿Con qué marca? <span class="ca-nota">(si no está, déjalo en blanco)</span></span>' +
      '<input id="ru-marca" list="ru-marcas" autocomplete="off" placeholder="Escribe para buscar"><datalist id="ru-marcas"></datalist></label>' +
      '<p class="ru-error" id="ru-marca-error" hidden></p>' +
      '<div class="ru-botones"><button class="ca-boton" type="button" data-cancelar>Cancelar</button><button class="ca-boton ca-principal-b" type="button" data-empezar>Empezar</button></div>';
    $('ru-modal').hidden = false;
    $('ru-marca').focus();
    llamar('reunion_marcas').then(function (ms) {
      preguntarMarca.marcas = ms || [];
      $('ru-marcas').innerHTML = preguntarMarca.marcas.map(function (m) { return '<option value="' + texto(m.nombre) + '">'; }).join('');
    }, function () {});
  }
  function empezar() {
    if (pidiendo) return;
    var escrito = String($('ru-marca').value || '').trim(), id = null;
    if (escrito) {
      var m = (preguntarMarca.marcas || []).filter(function (x) { return x.nombre.toLowerCase() === escrito.toLowerCase(); })[0];
      if (!m) { var e = $('ru-marca-error'); e.textContent = 'No hay ninguna marca «' + escrito + '». Elige una de la lista o déjalo en blanco.'; e.hidden = false; return; }
      id = m.id;
    }
    pidiendo = true;
    llamar('reunion_empezar', { la_marca: id }).then(function (s) { pidiendo = false; $('ru-modal').hidden = true; abrirSala(s); },
      function (e) { pidiendo = false; aviso(e.message); });
  }

  /* ---------- la reunión ---------- */

  /** La sala que llega de la base, con la diferencia entre su reloj y el de este Mac (los ratos se cuentan con el de la base). */
  function recibir(s) { if (s) s.desfase = (Date.parse(s.ahora) || Date.now()) - Date.now(); return s; }
  function abrirSala(s) {
    sala = recibir(s);
    try { localStorage.setItem(GUARDA, s.id); } catch (e) {}
    document.body.classList.add('ru-en-reunion');
    $('ru-empezar').hidden = true;
    $('ru-panel').hidden = false;
    pintar();
    CAT.repintarFicha();
    if (UG.enDirecto) { try { directo = UG.enDirecto(['reunion.eventos'], function () { ver(); }); } catch (e) { directo = null; } }
    tVer = setInterval(ver, 5000);   // por si Realtime no llega (o se corta)
    tReloj = setInterval(pintar, 1000); // el rato de la tela abierta
  }
  function cerrarSala() {
    sala = null; res = null;
    try { localStorage.removeItem(GUARDA); } catch (e) {}
    if (directo) { try { directo.cerrar(); } catch (e) {} directo = null; }
    clearInterval(tVer); clearInterval(tReloj);
    document.body.classList.remove('ru-en-reunion');
    $('ru-panel').hidden = true; $('ru-empezar').hidden = false;
    CAT.repintarFicha();
  }
  function ver() {
    if (!sala) return;
    llamar('reunion_ver', { la_sala: sala.id }).then(function (s) {
      if (!sala || !s || s.id !== sala.id) return;
      sala = recibir(s);
      if (s.acabada) return cerrarSala();
      pintar();
    }, function () {});
  }
  function ensenar(id) {
    if (!sala) return;
    llamar('reunion_ensenar', { la_sala: sala.id, la_tela: id }).then(function (s) { sala = recibir(s); pintar(); aviso('«' + nombre(id) + '» sale ahora en el iPad.'); },
      function (e) { aviso(e.message); });
  }

  function pintar() {
    if (!sala) return;
    res = resumir(sala.eventos, Date.now() + (sala.desfase || 0));
    var url = urlIpad(sala.codigo), qr = QR ? QR.svg(url, { margen: 2 }) : '';
    var corta = urlIpad('').replace(/^https?:\/\//, '').replace(/\/$/, '');
    var unido = !!sala.unido;
    var a = res.ahora, ahora = !unido ? '<p class="ca-nota">Todavía no se ha unido nadie.</p>'
      : a.tela ? '<p class="ru-ahora"><b>' + texto(nombre(a.tela)) + '</b> <span class="ca-codigo">' + texto(a.tela) + '</span><br><span class="ca-nota">desde hace ' + duracion(a.segundos) + '</span></p>'
      : '<p class="ru-ahora">En el catálogo' + (a.tecnica && a.tecnica !== 'Todas' ? ' · ' + texto(a.tecnica) : '') + (a.busca ? ' · «' + texto(a.busca) + '»' : '') + '</p>';
    var max = res.interes.length ? res.interes[0].puntos : 1;
    var interes = res.interes.length ? '<ol class="ru-interes">' + res.interes.slice(0, 8).map(function (x) {
      return '<li><div class="ru-fila"><button type="button" class="ru-enl" data-abrir="' + texto(x.tela) + '">' + texto(nombre(x.tela)) + '</button>' +
        '<button type="button" class="ca-boton ru-mini" data-ensenar="' + texto(x.tela) + '">Enseñar</button></div>' +
        '<div class="ru-barra"><i style="width:' + Math.max(6, Math.round(100 * x.puntos / max)) + '%"></i></div>' +
        '<p class="ca-nota">' + texto(motivo(x)) + '</p></li>';
    }).join('') + '</ol>' : '<p class="ca-nota">Cuando abra telas, aquí verás las que más mira.</p>';
    var chips = res.filtros.map(function (f) { return '<span class="ru-chip">' + texto(f.texto) + (f.veces > 1 ? ' ×' + f.veces : '') + '</span>'; })
      .concat(res.busquedas.map(function (b) { return '<span class="ru-chip ru-chip-b">«' + texto(b.texto) + '»</span>'; })).join('');
    var lineas = hecho(sala.eventos, nombre).slice(0, 8).map(function (h) { return '<li><span class="ru-hora">' + hora(h.en) + '</span>' + texto(h.frase) + '</li>'; }).join('');
    $('ru-panel').innerHTML =
      '<div class="ru-panel-cab"><div><p class="ru-titulo">Reunión' + (sala.marca ? ' con ' + texto(sala.marca) : '') + '</p>' +
      '<p class="ca-nota">desde las ' + hora(sala.empezada) + '</p></div>' +
      '<button class="ca-boton" type="button" data-acabar>Acabar reunión</button></div>' +
      '<div class="ru-union' + (unido ? ' ru-unido' : '') + '">' + (qr ? '<div class="ru-qr">' + qr + '</div>' : '') +
      '<div><p class="ru-codigo-mac" aria-label="Código ' + texto(sala.codigo.split('').join(' ')) + '">' + texto(sala.codigo) + '</p>' +
      '<p class="ca-nota">' + (unido ? '<span class="ru-punto"></span>iPad unido' : 'En el iPad: escanea el QR o abre ' + texto(corta) + ' y escribe el código.') + '</p></div></div>' +
      '<h3>Ahora mira</h3>' + ahora +
      '<h3>Lo que más le interesa</h3>' + interes +
      (chips ? '<h3>Lo que filtra y busca</h3><div class="ru-chips">' + chips + '</div>' : '') +
      (lineas ? '<h3>Lo que ha hecho</h3><ul class="ru-hecho">' + lineas + '</ul>' : '');
  }

  function preguntarAcabar() {
    var r = resumir(sala.eventos, Date.now() + (sala.desfase || 0)), t = textoResumen(sala, r, nombre);
    $('ru-caja').innerHTML = '<h2 id="ru-modal-titulo">¿Acabar la reunión?</h2><p class="ca-nota">El código deja de valer y el iPad vuelve a pedirlo.</p>' +
      '<pre class="ru-resumen">' + texto(t) + '</pre>' +
      '<div class="ru-botones"><button class="ca-boton" type="button" data-copiar>Copiar resumen</button><span class="ru-hueco"></span>' +
      '<button class="ca-boton" type="button" data-cancelar>Seguir</button><button class="ca-boton ca-principal-b" type="button" data-acabar-ya>Acabar</button></div>';
    $('ru-caja').setAttribute('data-texto', t);
    $('ru-modal').hidden = false;
  }
  function acabar() {
    if (!sala || pidiendo) return;
    pidiendo = true;
    llamar('reunion_acabar', { la_sala: sala.id }).then(function () { pidiendo = false; $('ru-modal').hidden = true; cerrarSala(); aviso('Reunión acabada.'); },
      function (e) { pidiendo = false; aviso(e.message); });
  }

  /* ---------- enganches ---------- */

  CAT.extraFicha(function (t) {
    return sala ? '<p class="ru-en-ficha"><button class="ca-boton ca-principal-b" type="button" data-ensenar="' + texto(t.id) + '">Enseñar en el iPad</button></p>' : '';
  });
  document.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.id === 'ru-empezar') return preguntarMarca();
    if (b.hasAttribute('data-empezar')) return empezar();
    if (b.hasAttribute('data-cancelar')) { $('ru-modal').hidden = true; return; }
    if (b.hasAttribute('data-ensenar')) return ensenar(b.getAttribute('data-ensenar'));
    if (b.hasAttribute('data-abrir')) return CAT.abrir(b.getAttribute('data-abrir'));
    if (b.hasAttribute('data-acabar')) return preguntarAcabar();
    if (b.hasAttribute('data-acabar-ya')) return acabar();
    if (b.hasAttribute('data-copiar')) {
      var t = $('ru-caja').getAttribute('data-texto') || '';
      if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { aviso('Resumen copiado.'); }, function () { aviso('No se ha podido copiar.'); });
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && $('ru-modal') && !$('ru-modal').hidden) $('ru-modal').hidden = true;
    if (e.key === 'Enter' && $('ru-marca') && document.activeElement === $('ru-marca')) empezar();
  });

  // Cuando el catálogo ya está (con sesión): el botón y, si había una reunión abierta en este navegador, seguir con ella.
  CAT.oir(function (ev) {
    if (ev !== 'cargado') return;
    botonEmpezar();
    var guardada = ''; try { guardada = localStorage.getItem(GUARDA) || ''; } catch (e) {}
    if (guardada && !sala) llamar('reunion_ver', { la_sala: guardada }).then(function (s) {
      if (s && !s.acabada && Date.parse(s.caduca) > Date.now()) abrirSala(s); else { try { localStorage.removeItem(GUARDA); } catch (e) {} }
    }, function () { try { localStorage.removeItem(GUARDA); } catch (e) {} });
  });
})();
