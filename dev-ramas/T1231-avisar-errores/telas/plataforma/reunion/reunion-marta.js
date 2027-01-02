/*
 * El panel de reunión de Marta · T0793 · en su Catálogo para marcas (web/telas/plataforma/catalogo/), en el Mac
 *
 * «Empezar reunión» (con una marca o sin ella) da un código de 6 cifras y su QR; el cliente lo escribe en el iPad
 * (telas/plataforma/reunion/) y se mueve libre por el catálogo. Al lado del catálogo de Marta, un panel que se pone al día solo
 * (Realtime de reunion.eventos y, por si acaso, cada 5 s):
 *   - Ahora mira: la tela abierta y cuánto rato lleva, o la técnica y la búsqueda que tiene puestas.
 *   - Lo que más le interesa: sus telas por puntos (interes), con el motivo y «Proponer».
 *   - Lo que filtra y busca, y lo que ha hecho (lo último arriba).
 * «Proponer en el iPad» (en la ficha y en las listas; T1173, antes «Enseñar») le deja un aviso en el iPad: el cliente la abre si quiere.
 *   «Le has propuesto» dice cómo va: aún no la ha abierto, la está mirando, la ha visto o ha cerrado el aviso (propuesta()).
 *
 * T1225 · El código se cierra al entrar un aparato; «Dejar entrar a otro» da uno nuevo. El QR lleva una clave larga, no el código.
 *
 * T0795 · Los apuntes (apuntes.js: las cuentas y lo que se pinta): «Le gusta» o «No le va» en la tela que mira, en las que más le
 * interesan y en la ficha de su catálogo (sin iPad también), y después los metros, otro color, si quiere muestra y una nota.
 *   - Cada toque se guarda solo (reunion_apuntar), con su hora. Lo que no ha podido subir espera en este navegador y se
 *     reintenta cada 5 s: un corte no lo pierde.
 *   - «Acabar» enseña el repaso; «Guardar y acabar» lo deja en la marca (reunion_guardar): sus telas con los metros, la reunión en
 *     su seguimiento y las tareas marcadas, en Hoy. Sin marca, se pide ahí.
 *   - Una reunión con apuntes que caduca (12 h) o se queda a medias se ofrece para repasar al abrir el catálogo.
 *
 * T0800 · «¿Qué tal estas?» (../../recomendar/recomendar.js: las reglas): con una tela que le guste, otras que se le parecen y aún no
 * ha visto, con su porqué y «Proponer». Solo aquí, en el panel de Marta: el iPad no las recibe ni carga ese archivo.
 * T0802 · Sin conexión (sin-red-marta.js guarda y sube): se puede empezar, apuntar y acabar. El panel lo dice, «Ahora mira» pasa a
 *   «Lo último que miró» y, si empezó sin conexión, el código sale al volver. «Guardar y acabar» la deja en este Mac.
 *
 * T1175 · «Precio» (precio-reunion.js: las cuentas y lo que se pinta), en la tela que mira y en el apunte abierto: lo que cuesta, lo que paga
 *   hoy la marca y lo que gana con el precio que ofrece, sin envío. Cerrado hasta que lo toca, una tela cada vez; se cierra solo cuando el
 *   cliente pasa a otra tela, salvo que esté escribiendo. Los costes, solo en memoria: ni en este navegador ni en el iPad.
 *
 * T1174 · Dentro de la app (../catalogo/en-la-app.js): con ?marca=M-001, de la ficha de esa marca, pregunta ya por la reunión con ella;
 *   al guardarla, vuelve sola a la ficha. Salir a la app no la corta: al volver se sigue con ella (la guardada en este navegador).
 *
 * El interés de una tela (maqueta con el visto bueno de Javi):
 *   el tiempo con su ficha abierta, contando solo las veces de 5 s o más (menos es pasar de largo),
 *   + 20 por cada vez que vuelve a ella (de esas), + 10 por cada otro color que mira desde ella.
 * resumir() lo calcula de los eventos; se exporta para las pruebas en node (probar-reunion.js).
 */
(function () {
  'use strict';

  var MINIMO = 5, POR_VUELTA = 20, POR_COLOR = 10;
  var NUEVA = 5000; // ms que se resalta en el panel lo que acaba de marcar
  var OTRO = /^(color|dibujo|suyas|idioma):(.*)$/; // T1151: lo que filtra que no es la técnica (T1152: «idioma:en», en qué idioma lo ve)

  var PROPUESTA = /^propuesta:(llega|cerrada):(\d+)$/; // T1173: el aviso de la tela que propone Marta, con su número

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
   *     filtros: [{ texto, veces }], busquedas: [{ texto, veces }], marcadas: [{ tela, en }] }
   * T1151 · marcadas: las que tienen «Me gusta» ahora mismo en el iPad, por orden. Los filtros de color y dibujo llegan como «color:Azul»
   * («color:» al quitarlo); «suyas:1», que está viendo las que le han gustado. En «ahora», color, dibujo y suyas solo si los hay.
   */
  function resumir(eventos, ahora) {
    // T1204: sin prototipo, que la tela y el texto los manda el iPad («__proto__» dejaba el panel sin poder acabar).
    var por = Object.create(null), orden = [], tecnica = 'Todas', busca = '', abierta = null, unido = false, filtros = Object.create(null), busquedas = Object.create(null), otros = {}, marcadas = [];
    function de(id) { if (!por[id]) { por[id] = { tela: id, puntos: 0, segundos: 0, visitas: 0, colores: 0, marta: false }; orden.push(id); } return por[id]; }
    /** T1173 · «sigue»: ha vuelto a ella tras una propuesta de Marta; suma el rato, pero no es otra vuelta suya. */
    function vez(id, s, sigue) { if (s >= MINIMO) { var x = de(id); x.segundos += s; if (!sigue || !x.visitas) x.visitas++; } }
    (eventos || []).forEach(function (e) {
      var t = e.tipo;
      if (t === 'unido') unido = true;
      else if ((t === 'gusta' || t === 'nogusta') && e.tela) {
        marcadas = marcadas.filter(function (m) { return m.tela !== e.tela; });
        if (t === 'gusta') marcadas.push({ tela: e.tela, en: e.en });
      }
      else if (t === 'filtro' && PROPUESTA.test(e.texto || '')) return;
      else if (t === 'filtro' && OTRO.test(e.texto || '')) {
        var o = OTRO.exec(e.texto); otros[o[1]] = o[2];
        if (o[2] && o[1] !== 'suyas' && o[1] !== 'idioma') filtros[o[2]] = (filtros[o[2]] || 0) + 1;
      }
      else if (t === 'filtro') { tecnica = e.texto || 'Todas'; if (tecnica !== 'Todas') filtros[tecnica] = (filtros[tecnica] || 0) + 1; }
      else if (t === 'busca') { busca = String(e.texto || '').trim(); var q = busca.toLowerCase(); if (q) busquedas[q] = (busquedas[q] || 0) + 1; }
      else if (t === 'abre' && e.tela) {
        var via = String(e.texto || '');
        // T1129: si Marta le enseña la que ya tiene abierta, es la misma vez: el rato sigue desde que la abrió.
        if (!(via === 'marta' && abierta && abierta.tela === e.tela)) abierta = { tela: e.tela, en: Date.parse(e.en) || 0, sigue: via === 'vuelve' };
        if (via === 'marta') de(e.tela).marta = true;
        if (via.indexOf('color:') === 0 && via.slice(6)) de(via.slice(6)).colores++;
      } else if (t === 'cierra' && e.tela) {
        vez(e.tela, Number(e.segundos) || 0, abierta && abierta.tela === e.tela && abierta.sigue);
        if (abierta && abierta.tela === e.tela) abierta = null;
      }
    });
    var ya = null;
    if (abierta) {
      var s = abierta.en ? Math.max(0, Math.round((ahora - abierta.en) / 1000)) : 0;
      ya = { tela: abierta.tela, segundos: s };
      vez(abierta.tela, s, abierta.sigue); // la vez de ahora también cuenta
    }
    var interes = orden.map(function (id) {
      var x = por[id];
      x.puntos = x.segundos + POR_VUELTA * Math.max(0, x.visitas - 1) + POR_COLOR * x.colores;
      return x;
    }).filter(function (x) { return x.puntos > 0; }).sort(function (a, b) { return b.puntos - a.puntos || orden.indexOf(a.tela) - orden.indexOf(b.tela); });
    function lista(o) { return Object.keys(o).map(function (k) { return { texto: k, veces: o[k] }; }).sort(function (a, b) { return b.veces - a.veces; }); }
    var en = { tecnica: tecnica, busca: busca };
    ['color', 'dibujo'].forEach(function (k) { if (otros[k]) en[k] = otros[k]; });
    if (otros.suyas) en.suyas = true;
    return { unido: unido, ahora: ya || en, interes: interes, filtros: lista(filtros), busquedas: lista(busquedas), marcadas: marcadas };
  }

  /**
   * T1173 · Cómo va la última propuesta (la tela y su número, ensenaN), con lo que ha contado el iPad: 'espera' (aún no la ha
   * abierto), 'mira' (la tiene abierta), 'vista' o 'cerrada' (ha cerrado el aviso y no la ha abierto después). Solo cuenta lo de
   * después de que le saliera: si la vio antes de proponérsela, no.
   */
  function propuesta(eventos, tela, n) {
    var abierta = '', llego = false, vista = false, cerrada = false;
    (eventos || []).forEach(function (e) {
      var p = e.tipo === 'filtro' && PROPUESTA.exec(e.texto || '');
      if (e.tipo === 'abre') abierta = e.tela; else if (e.tipo === 'cierra' && e.tela === abierta) abierta = '';
      if (p && Number(p[2]) === Number(n)) { if (p[1] === 'llega') llego = true; else cerrada = true; }
      if (llego && abierta === tela) vista = true;
    });
    return !llego ? 'espera' : abierta === tela ? 'mira' : vista ? 'vista' : cerrada ? 'cerrada' : 'espera';
  }
  var COMO_VA = { espera: 'Aún no la ha abierto', mira: 'La está mirando', vista: 'La ha visto', cerrada: 'Ha cerrado el aviso' };

  /** «2 min y medio · 3 veces · miró sus colores». */
  function motivo(x) {
    return [x.segundos ? duracion(x.segundos) : '', x.visitas > 1 ? x.visitas + ' veces' : '', x.colores ? 'miró sus colores' : '',
      x.marta ? 'se la propusiste' : ''].filter(Boolean).join(' · ');
  }

  /**
   * T1150 · Cómo se dice una tela en la reunión: el nombre de su diseño y su color («Margarita, blanco y gris sobre natural»).
   * Sin nombre de diseño, su color; sin color, su código.
   */
  function decirTela(t) {
    var n = t.diseno && t.nombre, c = t.color || '';
    if (!n) return c || t.id;
    if (!c || c.toLowerCase() === n.toLowerCase()) return n;
    return n + ', ' + (/^.[A-ZÁÉÍÓÚÑ]/.test(c) ? c : c.charAt(0).toLowerCase() + c.slice(1)); // «RAL 7016» se queda como está
  }

  /** Lo que ha hecho, en frases (lo último primero): [{ hora, frase }]. «nombre(id)» da el diseño y el color de la tela. */
  function hecho(eventos, nombre) {
    return (eventos || []).map(function (e) {
      var n = e.tela ? '«' + nombre(e.tela) + '»' : '', via = String(e.texto || '');
      var f = e.tipo === 'unido' ? 'Se une el iPad'
        : e.tipo === 'abre' ? (via === 'marta' ? 'Abre ' + n + ', que le has propuesto' : via === 'vuelve' ? 'Vuelve a ' + n : via.indexOf('color:') === 0 ? 'Pasa a otro color: ' + n : 'Abre ' + n)
        : e.tipo === 'cierra' ? (Number(e.segundos) >= MINIMO ? 'Deja ' + n + ' tras ' + duracion(e.segundos) : '')
        : e.tipo === 'gusta' ? 'Marca «Me gusta» en ' + n
        : e.tipo === 'nogusta' ? 'Quita el «Me gusta» de ' + n
        : e.tipo === 'filtro' && PROPUESTA.test(via) ? (via.indexOf('propuesta:cerrada') === 0 ? 'Cierra el aviso de ' + n + ' sin abrirla' : '')
        : e.tipo === 'filtro' && OTRO.test(via) ? (via === 'suyas:1' ? 'Mira las que le han gustado' : via === 'suyas:' || via.indexOf('idioma:') === 0 ? '' : /:$/.test(via) ? 'Quita el filtro de ' + via.slice(0, -1) : 'Filtra ' + via.replace(OTRO, '$2'))
        : e.tipo === 'filtro' ? (via && via !== 'Todas' ? 'Filtra ' + via : 'Vuelve a todas las telas')
        : e.tipo === 'busca' ? (via ? 'Busca «' + via + '»' : 'Borra la búsqueda') : '';
      return f ? { en: e.en, frase: f } : null;
    }).filter(Boolean).reverse();
  }

  /** El resumen para copiar al acabar. */
  function textoResumen(sala, r, nombre) {
    var l = ['Reunión' + (sala.marca ? ' con ' + sala.marca : '') + ' · ' + new Date(sala.empezada).toLocaleDateString('es-ES')];
    if (r.marcadas.length) { l.push('', 'Marcó en el iPad:'); r.marcadas.forEach(function (x) { l.push('- ' + nombre(x.tela) + ' (' + x.tela + ')'); }); }
    if (r.interes.length) { l.push('', 'Le interesan:'); r.interes.slice(0, 8).forEach(function (x) { l.push('- ' + nombre(x.tela) + ' (' + x.tela + '): ' + motivo(x)); }); }
    if (r.filtros.length || r.busquedas.length) {
      l.push('', 'Buscó: ' + r.filtros.map(function (f) { return f.texto + (f.veces > 1 ? ' ×' + f.veces : ''); })
        .concat(r.busquedas.map(function (b) { return '«' + b.texto + '»'; })).join(', '));
    }
    if (!r.marcadas.length && !r.interes.length && !r.filtros.length && !r.busquedas.length) l.push('', 'El cliente no llegó a mirar ninguna tela.');
    return l.join('\n');
  }

  var R = { resumir: resumir, propuesta: propuesta, motivo: motivo, duracion: duracion, hecho: hecho, decirTela: decirTela, textoResumen: textoResumen };
  if (typeof window === 'undefined' || typeof document === 'undefined') { if (typeof module !== 'undefined') module.exports = R; return; }

  /* ======================= la página (Mac de Marta) ======================= */

  var C = window.KANBAN || {}, UG = window.UG || {}, CAT = window.CATALOGO, QR = window.QR;
  var AP = window.APUNTES;
  var RE = window.RECOMENDAR, recomendar = null, hoja = 0, gustos = ''; // T0800
  var SR = window.TELAS_REUNION_SIN_RED; // T0802
  // T1175 · precio: el que está abierto ({ donde: 'mira' | 'ed', tela, escrito, coste, uni, guardando }) o null; costes: las tablas de las cuentas.
  var PR = window.PRECIO_REUNION, precio = null, costes = null, costesEn = 0, costesPide = false;
  if (!CAT || !AP || !SR || !PR || !UG.supabase) return;
  var CLAVE = 'nucleo_' + (C.clave || 'telas'), GUARDA = 'telas_reunion_sala', COLA = 'telas_reunion_apuntes', NOTAS = 'telas_reunion_repaso';
  var $ = function (id) { return document.getElementById(id); };
  var sala = null, res = null, directo = null, tVer = null, tReloj = null, pidiendo = false;
  // T0795 · ap: lo apuntado, como se ve; cola: lo que falta por subir, por tela; abierto: el apunte que se está cambiando;
  // repaso: lo que se ha escrito en el repaso; tarde: se repasa una reunión de antes (sin panel).
  var ap = [], cola = {}, abierto = '', subiendo = false, revision = 0, ultimaHora = 0, corte = false, tSubir = null;
  var repaso = null, tarde = false, pulsando = false, puesto = {};
  var ensenaSuyas = false; // T1151: lo último que se le ha pedido al iPad (que enseñe lo marcado mientras se repasa)

  function llamar(fn, args) { return UG.seccion(C.api, { fn: fn, args: [args || {}] }, CLAVE); }
  /** El diseño y el color (T1150); si ya no está en el catálogo, su código. */
  function nombre(id) { var t = tela(id); return t ? decirTela(t) : id; }
  /** Solo el color, donde el diseño ya se ve: su tarjeta del catálogo y las muestras de «La quiere en otro color». */
  function color(id) { var t = tela(id); return (t && t.color) || id; }
  function tela(id) { var d = CAT.datos(); return (d && d.telas.filter(function (x) { return x.id === id; })[0]) || null; }
  function info(id) { var t = tela(id); return { id: id, nombre: nombre(id), color: color(id), foto: t && t.foto ? mini(t.foto) : '', marco: marco(id) }; }
  /** T1151 · ¿Tiene ahora «Me gusta» en el iPad? */
  function marco(id) { return !!(sala && res && res.marcadas.some(function (m) { return m.tela === id; })); }
  /** La miniatura de una foto del almacén (la de catalogo.js). */
  function mini(u) { return /\/storage\/v1\/object\/public\//.test(u) ? u.replace(/-g\.(\w+)$/, '-m.$1') : u; }
  function hermanas(id) {
    var t = tela(id), d = CAT.datos();
    return t && t.diseno ? d.telas.filter(function (x) { return x.diseno === t.diseno && x.id !== id; }).map(function (x) { return info(x.id); }) : [];
  }
  function apunte(id) { return ap.filter(function (a) { return a.tela === id; })[0] || null; }
  function hora(iso) { var d = new Date(iso); return isNaN(d) ? '' : d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }); }
  function urlIpad(c) { return new URL((/\/portal\/catalogo\//.test(location.pathname) ? '../' : '') + '../reunion/' + (c ? '#' + c : ''), location.href.replace(/[?#].*$/, '')).href; }
  var sinSitio = false; // T1231: guardarCola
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
    var caja = $('ru-caja'); caja.classList.remove('ap-repaso');
    caja.innerHTML = '<h2 id="ru-modal-titulo">Empezar reunión</h2><p class="ca-nota">El cliente verá tu catálogo en su iPad y tú, aquí, qué telas mira.</p>' +
      '<label class="ru-campo"><span>¿Con qué marca? <span class="ca-nota">(si no está, déjalo en blanco)</span></span>' +
      '<input id="ru-marca" list="ru-marcas" autocomplete="off" placeholder="Escribe para buscar"><datalist id="ru-marcas"></datalist></label>' +
      '<p class="ru-error" id="ru-marca-error" hidden></p>' +
      '<div class="ru-botones"><button class="ca-boton" type="button" data-cancelar>Cancelar</button><button class="ca-boton ca-principal-b" type="button" data-empezar>Empezar</button></div>';
    $('ru-modal').hidden = false;
    $('ru-marca').focus();
    listaMarcas('ru-marcas');
  }
  var marcas = [];
  /** Las marcas, en su <datalist>. */
  function listaMarcas(id) {
    function poner() { if ($(id)) $(id).innerHTML = marcas.map(function (m) { return '<option value="' + texto(m.nombre) + '">'; }).join(''); }
    poner();
    pedirMarcas().then(poner);
  }
  function pedirMarcas() { return llamar('reunion_marcas').then(function (ms) { marcas = ms || []; }, function () { /* se queda la lista que había */ }); }
  /** T1129 · La marca escrita; si no está, se vuelven a pedir por si se acaba de crear en Marcas. → una promesa: la marca o null. */
  function buscarMarca(escrito) {
    var m = marcaDe(escrito);
    return m ? Promise.resolve(m) : pedirMarcas().then(function () { return marcaDe(escrito); });
  }
  function marcaDe(escrito) { return marcas.filter(function (x) { return x.nombre.toLowerCase() === String(escrito || '').trim().toLowerCase(); })[0] || null; }
  function empezar() {
    if (pidiendo) return;
    var escrito = String($('ru-marca').value || '').trim();
    pidiendo = true;
    (escrito ? buscarMarca(escrito) : Promise.resolve(null)).then(function (m) {
      if ($('ru-modal').hidden || !$('ru-marca')) { pidiendo = false; return; } // ha cancelado mientras
      if (escrito && !m) { pidiendo = false; var e = $('ru-marca-error'); e.textContent = 'No hay ninguna marca «' + escrito + '». Elige una de la lista o déjalo en blanco.'; e.hidden = false; return; }
      empezarCon(m ? m.id : null);
    });
  }
  function empezarCon(id) {
    llamar('reunion_empezar', { la_marca: id }).then(function (s) { pidiendo = false; $('ru-modal').hidden = true; abrirSala(s); },
      function (e) { pidiendo = false; aviso(e.message); });
  }

  /** T1174 · Se viene de la ficha de una marca: la pregunta, con ella puesta. Con otra reunión ya en marcha, esa sigue y se dice. */
  var pedida = new URLSearchParams(location.search).get('marca') || '';
  function conLaPedida() {
    var id = pedida; if (!id) return;
    pedida = '';
    try { history.replaceState(history.state, '', location.pathname + location.hash); } catch (e) { /* el navegador no deja cambiar la dirección: se sigue igual */ } // al recargar no se vuelve a preguntar
    if (sala) { if (sala.idMarca !== id) aviso('Ya hay una reunión en marcha' + (sala.marca ? ' con ' + sala.marca : '') + '. Acábala antes de empezar otra.'); return; }
    preguntarMarca();
    pedirMarcas().then(function () {
      var m = marcas.filter(function (x) { return x.id === id; })[0], i = $('ru-marca');
      if (m && i && !i.value && !$('ru-modal').hidden) i.value = m.nombre;
    });
  }
  /** T1174 · Guardada la reunión de la marca de cuya ficha se venía, a su ficha; si mientras se toca algo, se queda. */
  function aLaFicha(id, ms) {
    var A = window.TELAS_EN_LA_APP; if (!A || !A.ficha(id) || SR.sinRed()) return;
    var t = setTimeout(function () { quieta(); if (!sala && $('ru-modal').hidden) A.volver(); }, ms);
    function quieta() { clearTimeout(t); ['pointerdown', 'keydown'].forEach(function (x) { document.removeEventListener(x, quieta, true); }); }
    ['pointerdown', 'keydown'].forEach(function (x) { document.addEventListener(x, quieta, true); });
  }

  /* ---------- la reunión ---------- */

  /** La sala que llega de la base, con la diferencia entre su reloj y el de este Mac (los ratos se cuentan con el de la base). */
  function recibir(s) { if (s) s.desfase = (Date.parse(s.ahora) || Date.now()) - Date.now(); return s; }
  /** Lo que llega de la base. «rev»: cómo iban los apuntes al pedirlo; si han cambiado mientras, los de aquí valen más. */
  function poner(s, rev) {
    sala = recibir(s);
    if (rev === revision && !subiendo) ap = AP.juntar(s.apuntes, cola);
    if (abierto && !apunte(abierto)) abierto = '';
  }
  function abrirSala(s) {
    empezarApuntes(s); pedirParecidas();
    if (s.repaso) repasar(false); // se recargó con el repaso abierto
    try { localStorage.setItem(GUARDA, s.id); } catch (e) { /* el navegador no deja guardar: solo no se recuerda */ }
    document.body.classList.add('ru-en-reunion');
    $('ru-empezar').hidden = true;
    $('ru-panel').hidden = false;
    if ($('ap-pendiente')) $('ap-pendiente').remove();
    pintar(); decorar();
    CAT.repintarFicha();
    if (UG.enDirecto) { try { directo = UG.enDirecto(['reunion.eventos'], function () { ver(); }); } catch (e) { directo = null; } }
    tVer = setInterval(ver, 5000);   // por si Realtime no llega (o se corta)
    tReloj = setInterval(pintar, 1000); // el rato de la tela abierta
  }
  function cerrarSala() {
    var s = sala;
    sala = null; res = null; ensenaSuyas = false; ap = []; abierto = ''; precio = null; repaso = null; tarde = false; puesto = {};
    if (Object.keys(cola).length && SR.esNueva(s.id)) alaCola(s, null); // empezó sin conexión y ha caducado sin subir
    SR.olvidar(s.id); cola = {};
    clearTimeout(tSubir); $('ru-panel').innerHTML = '';
    try { localStorage.removeItem(GUARDA); } catch (e) { /* sin almacenamiento, nada que quitar */ }
    if (directo) { try { directo.cerrar(); } catch (e) { /* ya estaba cerrado */ } directo = null; }
    clearInterval(tVer); clearInterval(tReloj);
    document.body.classList.remove('ru-en-reunion');
    $('ru-panel').hidden = true; $('ru-empezar').hidden = false;
    CAT.repintarFicha(); decorar();
  }
  /** T1225 · Un aparato más: otro código, que se cierra cuando entre. */
  function dejarEntrar(b) {
    var rev = revision, id = sala && sala.id; if (!id) return;
    b.disabled = true;
    llamar('reunion_dejar_entrar', { la_sala: id }).then(function (s) { if (sala && sala.id === id) { poner(s, rev); pintar(); } }, function (e) { b.disabled = false; aviso(e.message); });
  }
  function ver() {
    if (!sala || tarde) return;
    subir();
    var rev = revision;
    llamar('reunion_ver', { la_sala: sala.id }).then(function (s) {
      if (!sala || tarde || !s || s.id !== sala.id) return;
      poner(s, rev);
      // Acabada en otro sitio, o caducada: si queda algo por guardar, se ofrece repasarla (no con el repaso delante).
      if (s.acabada || Date.parse(s.caduca) <= Date.parse(s.ahora)) { if ($('ru-modal').hidden || s.repasada) { $('ru-modal').hidden = true; cerrarSala(); buscarPendiente(); } return; }
      pintar(); decorar();
    }, function () { /* se vuelve a pedir en unos segundos */ });
  }

  /* ---------- T0795 · apuntar ---------- */

  function empezarApuntes(s) {
    sala = recibir(s); abierto = ''; precio = null; repaso = null; corte = false; puesto = {}; pedirCostes();
    var g = null; try { g = JSON.parse(localStorage.getItem(COLA) || 'null'); } catch (e) { /* sin nada guardado que valga, como la primera vez */ }
    // De otra reunión: que suban. T1231: si este Mac no los deja guardados, se dice (al apuntar en esta se perderían).
    if (g && g.sala !== s.id && g.cola && !SR.luego({ id: g.sala, empezada: s.empezada, apuntes: valores(g.cola) })) aviso('Quedaban apuntes de otra reunión sin subir y este Mac no los ha podido guardar: libera espacio en el navegador.');
    cola = g && g.sala === s.id && g.cola ? g.cola : {};
    ap = AP.juntar(s.apuntes, cola);
    if (Object.keys(cola).length) subir();
  }
  function valores(o) { return Object.keys(o).map(function (k) { return o[k]; }); }
  /** T0802 · Deja la reunión en este Mac, con lo que falta por subir y cómo se cierra. */
  function alaCola(s, cierre) { return SR.luego({ id: s.id, idMarca: s.idMarca, marca: s.marca, empezada: s.empezada, apuntes: valores(cola), cierre: cierre }); }
  /** T1231 · sinSitio: este navegador no la deja guardar (lleno o en privado) y solo está en esta página; sin conexión, el panel lo dice. */
  function guardarCola() {
    sinSitio = false;
    try { if (sala && Object.keys(cola).length) localStorage.setItem(COLA, JSON.stringify({ sala: sala.id, cola: cola })); else localStorage.removeItem(COLA); } catch (e) { sinSitio = true; }
  }
  /** La hora del apunte con el reloj de la base; cada uno, después del anterior. */
  function horaApunte() { ultimaHora = Math.max(ultimaHora + 1, Date.now() + ((sala && sala.desfase) || 0)); return new Date(ultimaHora).toISOString(); }
  /** Cambia el apunte de una tela y lo manda. cambios null: lo quita. «escribiendo»: espera a que acabe de escribir. */
  function apuntar(id, cambios, escribiendo) {
    if (!sala) return;
    var a = apunte(id), x = {};
    ['tela', 'gusta', 'metros', 'precio', 'color', 'muestra', 'nota'].forEach(function (k) { x[k] = cambios && k in cambios ? cambios[k] : a ? a[k] : { tela: id, gusta: true, metros: null, precio: null, color: '', muestra: false, nota: '' }[k]; });
    x.precio = x.precio || null; // uno de antes de T1175 no lo trae
    if (!x.gusta) { x.metros = null; x.precio = null; x.color = ''; x.muestra = false; }
    if (!cambios) x.quitado = true;
    x.en = horaApunte();
    cola[id] = x; revision++;
    var uno = {}; uno[id] = x; ap = AP.juntar(ap, uno);
    guardarCola(); decorar();
    clearTimeout(tSubir); tSubir = setTimeout(subir, escribiendo ? 600 : 0);
  }
  /** Sube lo que falta. → una promesa: true si ya está todo. */
  function subir() {
    var ids = Object.keys(cola), id = sala && sala.id;
    if (subiendo) return subiendo;
    if (!id || !ids.length) return Promise.resolve(true);
    clearTimeout(tSubir);
    var van = ids.map(function (k) { return cola[k]; });
    subiendo = llamar('reunion_apuntar', { la_sala: id, los_apuntes: van }).then(function () {
      van.forEach(function (x) { if (cola[x.tela] === x) delete cola[x.tela]; });
      subiendo = false; revision++;
      if (!sala || sala.id !== id) return true;
      guardarCola(); corte = false; pintar();
      return Object.keys(cola).length ? subir() : true;
    }, function (e) {
      subiendo = false; revision++;
      if (!sala || sala.id !== id) return false;
      // Guardada desde otro sitio, o borrada: ya no se puede apuntar en ella.
      if (/ya está guardada|ya no existe/.test(e.message)) { cola = {}; guardarCola(); aviso(e.message); }
      else corte = true;
      pintar();
      return false;
    });
    return subiendo;
  }
  function leGusta(id) {
    var a = apunte(id);
    if (!a || !a.gusta) apuntar(id, { tela: id, gusta: true });
    abierto = id;
    if (enRepaso()) { pintarRepaso(); return aLaVista(); }
    if (window.innerWidth <= 900 && !$('ca-ficha').hidden) CAT.cerrar(); // en estrecho, la ficha tapa el panel
    pintar(); CAT.repintarFicha(); aLaVista();
  }
  function noLeVa(id) {
    apuntar(id, { tela: id, gusta: false });
    if (abierto === id) abierto = '';
    if (precio && precio.tela === id) precio.escrito = null;
    pintar(); CAT.repintarFicha(); aviso('Apuntado: «' + nombre(id) + '» no le va.');
  }
  function enRepaso() { return !!repaso && !$('ru-modal').hidden && !!$('ap-nota-reunion'); }
  /** T1152 · Lo que se está cambiando, donde esté: el repaso o el panel. */
  function repintar() { if (enRepaso()) pintarRepaso(); else pintar(); }
  function aLaVista() { var e = $(enRepaso() ? 'ru-caja' : 'ru-panel').querySelector('.ap-ed'); if (e) e.scrollIntoView({ block: 'nearest' }); }
  /** «En otro color» que está en el catálogo: el apunte pasa a esa tela, con sus metros y su precio. */
  function otroColor(id) {
    var a = apunte(abierto), antes = abierto; if (!a) return;
    apuntar(id, { tela: id, gusta: true, metros: a.metros, precio: a.precio, color: '', muestra: a.muestra, nota: a.nota });
    apuntar(antes, null);
    abierto = id;
    repintar(); CAT.repintarFicha(); aviso('Apuntada «' + nombre(id) + '» en lugar de «' + nombre(antes) + '».');
  }
  /** Lo apuntado, en las tarjetas del catálogo de Marta: cada una es un diseño, con lo de todos sus colores (T0788). */
  function decorar() {
    CAT.sellos(); // T1151: primero el corazón de lo que ha marcado el cliente; deja la etiqueta sin el apunte, que va detrás
    [].forEach.call(document.querySelectorAll('.ca-tarjeta'), function (b) {
      var id = b.getAttribute('data-id'), d = (CAT.datos() || {}).telas || [], suya = d.filter(function (x) { return x.id === id; })[0] || {};
      var suyos = sala && !tarde ? ap.filter(function (a) { return a.tela === id || (suya.diseno && d.some(function (x) { return x.id === a.tela && x.diseno === suya.diseno; })); }) : [];
      var t = AP.deTarjeta(suyos, id, color);
      if (t) b.setAttribute('aria-label', (b.getAttribute('aria-label') || '') + '. ' + t);
      if ((b.getAttribute('data-apunte') || '') === t) return;
      if (t) b.setAttribute('data-apunte', t); else b.removeAttribute('data-apunte');
    });
  }
  function ensenar(id) {
    if (!sala) return;
    var rev = revision;
    llamar('reunion_ensenar', { la_sala: sala.id, la_tela: id }).then(function (s) { if (!sala) return; poner(s, rev); pintar(); aviso('Propuesta: «' + nombre(id) + '». Le sale un aviso en el iPad.'); },
      function (e) { aviso(e.message); });
  }

  /* ---------- T0800 · las que se parecen a lo que le gusta ---------- */

  /** El dibujo y el color de cada tela y lo que ya se sabe de la marca. Si no llega, el panel sigue igual sin propuestas. */
  function pedirParecidas() {
    var id = sala.id; recomendar = null; hoja = 0; gustos = '';
    if (!RE) return;
    RE.estilos();
    llamar('telas_recomendar', { la_marca: sala.idMarca || null }).then(function (d) { if (sala && sala.id === id) { recomendar = d; pintar(); } }, function () { /* el panel sale sin las parecidas */ });
  }
  function parecidas() {
    if (!recomendar) return '';
    function ids(l) { return l.map(function (a) { return a.tela; }); }
    var suyas = RE.deMarca(recomendar), si = AP.gustan(ap), no = AP.noVan(ap), firma = JSON.stringify(ap.map(function (a) { return [a.tela, a.gusta, a.color]; }));
    if (!si.length) return '';
    if (firma !== gustos) { gustos = firma; hoja = 0; } // con otro apunte, otra vez desde las primeras
    var l = RE.elegir({ nombre: nombre, telas: recomendar.telas.filter(function (t) { return tela(t.id); }), gustan: ids(si), noVan: ids(no).concat(suyas.noVan),
      pide: si.map(function (a) { return a.color; }).filter(Boolean),
      fuera: suyas.fuera.concat(ids(res.interes), res.ahora.tela || [], sala.ensena || []) });
    return RE.pintar({ titulo: '¿Qué tal estas?', lista: l, hoja: hoja, nombre: nombre, boton: sala.unido && !SR.sinRed() ? { texto: 'Proponer', atributo: 'data-ensenar' } : { texto: 'Ver', atributo: 'data-abrir' } });
  }

  /* ---------- T1175 · el precio ---------- */

  var DE_PRECIO = ['data-pr-abrir', 'data-pr-cerrar', 'data-pr-uni', 'data-pr-diez', 'data-pr-coste']; // sus botones, para no perder el foco al repintar
  /** Lo que cuesta cada tela y lo que paga cada marca. Si no llega, el precio se puede poner igual. */
  function pedirCostes() {
    if (costesPide) return;
    costesPide = true;
    UG.seccion(C.api, { fn: 'tablasLeer', args: [PR.TABLAS, { enteras: true }] }, CLAVE).then(function (r) { costes = PR.datos(r.tablas); costesEn = Date.now(); costesPide = false; if (precio) repintar(); },
      function () { costesPide = false; if (precio) repintar(); });
  }
  function laMarca() { return sala.idMarca || (repaso && (marcaDe(repaso.marca) || {}).id) || ''; }
  function escribePrecio() { var f = document.activeElement; return !!f && (f.id === 'prr-precio' || f.id === 'prr-coste'); }
  function cuentaPrecio() { return costes ? PR.cuenta(costes, laMarca(), precio.tela) : null; }
  function bloquePrecio(titulo) {
    return PR.bloque({ id: precio.tela, titulo: titulo, c: cuentaPrecio(), estado: costes ? '' : costesPide ? 'cargando' : 'sin', marca: laMarca(), a: apunte(precio.tela) || {}, escrito: precio.escrito, coste: precio.coste, uni: precio.uni,
      guardando: precio.guardando, metros: AP.decirMetros });
  }
  /** El de «Ahora mira» (id: la tela que mira, o ''). Si pasa a otra, se cierra; si Marta está escribiendo, sigue con el nombre de la suya. */
  function precioMira(id) {
    var suyo = precio && precio.donde === 'mira';
    if (suyo && id && id !== precio.tela && !escribePrecio()) { precio = null; suyo = false; }
    return suyo ? bloquePrecio(id === precio.tela ? '' : nombre(precio.tela)) : id ? PR.boton('mira', id) : '';
  }
  /** El del apunte abierto, en el panel o en el repaso. */
  function precioEd(id) { return precio && precio.donde === 'ed' && precio.tela === id ? bloquePrecio('') : PR.boton('ed', id); }
  /** Al cerrar el apunte (o abrir otro), su precio también se cierra. */
  function soloAbierto() { if (precio && precio.donde === 'ed' && precio.tela !== abierto) precio = null; }
  function abrirPrecio(donde, id) {
    precio = { donde: donde, tela: id, escrito: null, coste: '', uni: '₹', guardando: false };
    if (!costes || Date.now() - costesEn > 120000) pedirCostes(); // puede haber cambiado algo en Mis telas desde que empezó
    repintar(); enfocar('[data-pr-cerrar]');
  }
  function cerrarPrecio() { var p = precio; precio = null; repintar(); if (p) enfocar('[data-pr-abrir="' + p.donde + '"]'); }
  function enfocar(sel) { var b = $(enRepaso() ? 'ru-caja' : 'ru-panel').querySelector(sel); if (b) b.focus({ preventScroll: true }); }
  /** Poner un precio apunta la tela: «Le gusta». Vacío o mal escrito, sin precio. */
  function ponerPrecio(n, escribiendo) {
    var a = apunte(precio.tela);
    if (n) apuntar(precio.tela, { tela: precio.tela, gusta: true, precio: n }, escribiendo); else if (a && a.precio) apuntar(precio.tela, { precio: null }, escribiendo);
  }
  /** Lo escrito a mano no está en lo último que se pintó: el trozo se vuelve a pintar aunque salga igual que antes de escribir. */
  function escrito(i) { var t = i.closest('#ru-panel > div'); if (t) delete puesto[t.id]; }
  /** Lo que gana, al momento, sin tocar el campo en el que se escribe. */
  function verGana() { var g = $('prr-gana'); if (g) g.outerHTML = PR.resultado(cuentaPrecio(), apunte(precio.tela) || {}, AP.decirMetros); }
  /** El coste que faltaba, a Mis telas. Si alguien lo ha puesto mientras, vale el suyo. */
  function guardarCoste() {
    var c = cuentaPrecio(), p = precio; if (!c || p.guardando) return;
    if (p.uni === '€' && !(c.cambio > 0)) return aviso('Falta el cambio de rupias en Ajustes: escribe el coste en rupias.');
    var n = PR.enRupias(p.coste, p.uni, c.cambio), d = c.donde;
    if (!n) { aviso('Escribe lo que pide el proveedor por metro.'); return $('prr-coste').focus(); }
    p.guardando = true; repintar();
    UG.seccion(C.api, { fn: 'tablasActualizar', args: [d.tabla, d.id, { COSTE_INR: n }, { antes: { COSTE_INR: d.antes } }] }, CLAVE).then(function () {
      p.guardando = false; p.coste = '';
      var f = costes.fila(d.tabla, d.id); if (f) f.COSTE_INR = n;
      aviso('Coste guardado en Mis telas.');
      if (sala) { repintar(); if (precio === p) { var i = $('prr-precio'); if (i) i.focus({ preventScroll: true }); } }
    }, function (e) {
      p.guardando = false;
      if (/^CAMBIADO/.test(e.message)) { aviso('Ese coste ya lo tenía puesto Mis telas. Sale el suyo.'); pedirCostes(); }
      else aviso(SR.esRed(e) ? 'Sin conexión no se puede guardar el coste. Puedes poner el precio igual.' : String(e.message).replace(/^[A-Z]+:\s*/, ''));
      if (sala) repintar();
    });
  }

  /** Pone un trozo del panel solo si cambia: así no se pierde un toque, el foco ni lo que se está escribiendo. */
  function trozo(id, html) {
    var n = $(id); if (!n || puesto[id] === html) return;
    var f = document.activeElement, dentro = f && n.contains(f) ? f : null, sel = '';
    if (dentro) {
      if (dentro.id) sel = '#' + dentro.id;
      else ['data-gusta', 'data-nogusta', 'data-metros', 'data-otra', 'data-ap-abrir', 'data-ap-muestra', 'data-ensenar', 'data-abrir', 'data-re-otras'].concat(DE_PRECIO).some(function (a) {
        if (!dentro.hasAttribute(a)) return false;
        sel = '[' + a + '="' + dentro.getAttribute(a) + '"]'; return true;
      });
    }
    var donde = dentro && dentro.id && dentro.selectionStart != null ? dentro.selectionStart : null;
    n.innerHTML = html; puesto[id] = html;
    var v = sel && n.querySelector(sel);
    if (v) { v.focus({ preventScroll: true }); if (donde != null) v.setSelectionRange(donde, donde); }
  }

  /** Hasta cuándo se cuenta el rato de la tela abierta: ahora o, sin conexión, la última vez que se supo del iPad (T0802). */
  function hastaCuando() { return SR.sinRed() ? SR.contacto() || Date.parse(sala.empezada) : Date.now() + (sala.desfase || 0); }
  /** La última tela que se sabe que ha mirado: { tela, en } o null. */
  function ultima() { return sala.eventos.filter(function (e) { return e.tela && (e.tipo === 'abre' || e.tipo === 'cierra'); }).slice(-1)[0] || null; }
  function pintar() {
    if (!sala || tarde || pulsando) return;
    soloAbierto();
    var sinRed = SR.sinRed();
    res = resumir(sala.eventos, hastaCuando());
    if (!$('ap-cab')) { puesto = {}; $('ru-panel').innerHTML = ['ap-cab', 'ap-corte', 'ap-ahora', 'ap-botones', 'ap-precio', 'ap-propuesta', 'ap-sube', 'ap-marcadas', 'ap-lista', 'ap-recomendar', 'ap-interes', 'ap-resto'].map(function (id) { return '<div id="' + id + '"></div>'; }).join(''); }
    var libre = !!sala.codigo && sala.abierto !== false, url = urlIpad(sala.clave), qr = QR && sala.clave ? QR.svg(url, { margen: 2 }) : '';
    var corta = urlIpad('').replace(/^https?:\/\//, '').replace(/\/$/, '');
    var unido = !!sala.unido, n = Number(sala.aparatos) || 1, seis = sala.codigo.replace(/^(\d{3})(\d{3})$/, '$1 $2');
    trozo('ap-cab', '<div class="ru-panel-cab"><div><p class="ru-titulo">Reunión' + (sala.marca ? ' con ' + texto(sala.marca) : '') + '</p>' +
      '<p class="ca-nota">' + (unido ? '<span class="ru-punto"></span>' + (n > 1 ? n + ' aparatos unidos' : 'iPad unido') + ', ' : '') + 'desde las ' + hora(sala.empezada) + '</p></div>' +
      '<button class="ap-b" type="button" data-acabar>Acabar</button></div>' +
      (unido && !libre ? '<div class="ru-cerrado"><p class="ca-nota">El código ya está cerrado.</p>' + (sinRed ? '' : '<button class="ap-b" type="button" data-otro>Dejar entrar a otro</button>') + '</div>' : !libre ? '' : '<div class="ru-union">' + (qr ? '<div class="ru-qr">' + qr + '</div>' : '') +
        '<div><p class="ru-codigo-mac" aria-label="Código ' + texto(sala.codigo.split('').join(' ')) + '">' + texto(seis) + '</p>' +
        '<p class="ca-nota">' + (unido ? 'Código nuevo, para un aparato más. Se cierra al entrar.' : 'En el iPad: escanea el QR o abre ' + texto(corta) + ' y escribe el código.') + '</p></div></div>'));
    trozo('ap-corte', !sinRed ? '' : '<p class="ap-sube" role="status"><b>Sin conexión</b>Sigue apuntando' + (sinSitio ? ', pero no cierres esta página: este Mac no deja guardar lo apuntado. ' : ': se guarda en este Mac. ') +
      (sala.codigo ? 'Lo que mire el cliente te llegará al volver.' : 'El código para el iPad saldrá al volver.') + '</p>');
    var a = res.ahora, ult = sinRed ? ultima() : null;
    if (ult) a = { tela: ult.tela };
    trozo('ap-ahora', ult ? '<h3>Lo último que miró</h3><div class="ap-lin">' + AP.img(info(ult.tela)) + '<div><b>' + texto(nombre(ult.tela)) + '</b><span class="ap-n">A las ' + hora(ult.en) + '</span></div><span></span></div>'
      : '<h3>Ahora mira</h3>' + (!unido ? '<p class="ca-nota">Todavía no se ha unido nadie. Sin iPad también puedes apuntar: toca una tela de tu catálogo.</p>'
      : a.tela ? '<div class="ap-lin">' + AP.img(info(a.tela)) + '<div><b>' + texto(nombre(a.tela)) + '</b><span class="ap-n">' + texto(a.tela) + ', desde hace ' + duracion(a.segundos) + '</span></div><span></span></div>'
      : a.suyas ? '<p class="ru-ahora">Las telas que le han gustado</p>'
      : '<p class="ru-ahora">En el catálogo' + [a.tecnica === 'Todas' ? '' : a.tecnica, a.color, a.dibujo].filter(Boolean).map(function (x) { return ' · ' + texto(x); }).join('') + (a.busca ? ' · «' + texto(a.busca) + '»' : '') + '</p>'));
    trozo('ap-botones', unido && a.tela && tela(a.tela) ? (marco(a.tela) ? AP.marca('Ha marcado «Me gusta»') : '') + AP.botones(a.tela, apunte(a.tela)) : '');
    trozo('ap-precio', precioMira(unido && a.tela && tela(a.tela) ? a.tela : ''));
    var va = unido && sala.ensena && tela(sala.ensena) ? propuesta(sala.eventos, sala.ensena, sala.ensenaN) : ''; // T1173
    trozo('ap-propuesta', !va ? '' : '<h3>Le has propuesto</h3><div class="ap-lin">' + AP.img(info(sala.ensena)) + '<div><b>' + texto(nombre(sala.ensena)) + '</b><span class="ap-n' +
      (va === 'mira' || va === 'vista' ? ' ap-si' : '') + '" role="status">' + COMO_VA[va] + '</span></div><span></span></div>');
    trozo('ap-sube', corte && !sinRed && Object.keys(cola).length ? '<p class="ap-sube" role="status">Aún sin guardar. Lo apuntado está en este ordenador y se guarda solo en cuanto haya conexión.</p>' : '');
    var ya = Date.now() + (sala.desfase || 0);
    trozo('ap-marcadas', !unido ? '' : AP.marcadas(res.marcadas, ap, info, function (m) { return ya - Date.parse(m.en) < NUEVA; }));
    trozo('ap-lista', '<h3>Apuntado por ti' + (ap.length ? ' (' + ap.length + ')' : '') + '</h3>' + AP.lista(ap, enRepaso() ? '' : abierto, info, hermanas, precioEd));
    trozo('ap-recomendar', parecidas());
    var max = res.interes.length ? res.interes[0].puntos : 1;
    trozo('ap-interes', '<h3>Lo que más mira (solo lo ves tú)</h3>' + (res.interes.length ? '<ol class="ru-interes">' + res.interes.slice(0, 8).map(function (x) {
      return '<li><div class="ru-fila"><button type="button" class="ru-enl" data-abrir="' + texto(x.tela) + '">' + texto(nombre(x.tela)) + '</button>' +
        '<span class="ap-int">' + (unido && !sinRed ? '<button type="button" class="ap-b ap-te" data-ensenar="' + texto(x.tela) + '">Proponer</button>' : '') +
        (apunte(x.tela) ? '<span class="ap-ya">Apuntada</span>' : tela(x.tela) ? '<button type="button" class="ap-b" data-gusta="' + texto(x.tela) + '">Le gusta</button>' : '') + '</span></div>' +
        '<div class="ru-barra"><i style="width:' + Math.max(6, Math.round(100 * x.puntos / max)) + '%"></i></div>' +
        '<p class="ca-nota">' + texto(motivo(x)) + '</p></li>';
    }).join('') + '</ol>' : '<p class="ca-nota">Cuando abra telas, aquí verás las que más mira.</p>'));
    var chips = res.filtros.map(function (f) { return '<span class="ru-chip">' + texto(f.texto) + (f.veces > 1 ? ' ×' + f.veces : '') + '</span>'; })
      .concat(res.busquedas.map(function (b) { return '<span class="ru-chip ru-chip-b">«' + texto(b.texto) + '»</span>'; })).join('');
    var lineas = hecho(sala.eventos, nombre).slice(0, 8).map(function (h) { return '<li><span class="ru-hora">' + hora(h.en) + '</span>' + texto(h.frase) + '</li>'; }).join('');
    trozo('ap-resto', (chips ? '<h3>Lo que filtra y busca</h3><div class="ru-chips">' + chips + '</div>' : '') +
      (lineas ? '<h3>Lo que ha hecho</h3><ul class="ru-hecho">' + lineas + '</ul>' : ''));
  }

  /* ---------- T0795 · el repaso y guardarla en la marca ---------- */

  /** Cuándo acabó una reunión de antes: al acabarla o caducar, pero no más de 5 min después de lo último que se hizo. */
  function fin() {
    if (!tarde) return Date.now() + (sala.desfase || 0);
    var e = sala.eventos[sala.eventos.length - 1], tope = Date.parse(sala.acabada || sala.caduca);
    return Math.min(tope, (Date.parse(e ? e.en : sala.empezada) || tope) + 5 * 60 * 1000);
  }
  function pintarRepaso() {
    soloAbierto();
    var r = resumir(sala.eventos, tarde ? fin() : hastaCuando()), marca = sala.marca || ((marcaDe(repaso.marca) || {}).nombre || '');
    res = r; // de aquí sale también lo que ha marcado (info), que en una de antes no lo ha puesto el panel
    repaso.r = r; repaso.tareas = AP.tareas(ap, marca, nombre);
    var caja = $('ru-caja'), alto = caja.scrollTop, f = document.activeElement, foco = '';
    if (f && caja.contains(f)) foco = f.id ? '#' + f.id : ['data-metros', 'data-otra', 'data-ap-abrir', 'data-ap-muestra', 'data-gusta'].concat(DE_PRECIO).filter(function (x) { return f.hasAttribute(x); }).map(function (x) { return '[' + x + '="' + f.getAttribute(x) + '"]'; })[0] || '';
    caja.classList.add('ap-repaso');
    caja.innerHTML = AP.repaso({ ap: ap, abierto: abierto, hermanas: hermanas, precio: precioEd, info: info, marcadas: r.marcadas.filter(function (x) { return tela(x.tela); }), enIpad: !tarde && !!sala.unido && !SR.sinRed(), interes: r.interes.filter(function (x) { return tela(x.tela); }), duracion: duracion, marca: sala.marca, pedirMarca: !sala.idMarca, marcaEscrita: repaso.marca,
      cuando: new Date(sala.empezada).toLocaleDateString('es-ES') + ', ' + duracion((fin() - Date.parse(sala.empezada)) / 1000), nota: repaso.nota, tareas: repaso.tareas, fuera: repaso.fuera, perder: repaso.perder, tarde: tarde, sinRed: SR.sinRed() });
    if (!sala.idMarca) listaMarcas('ap-marcas');
    caja.scrollTop = alto;
    var v = foco && caja.querySelector(foco); if (v) v.focus({ preventScroll: true });
  }
  /**
   * T1158 · Elegida la marca, las tareas ya la dicen: cambia solo su texto. Rehacer la caja quitaba el botón (o el campo) que se
   * estaba tocando y el toque se perdía. Mientras se pulsa, espera: si una tarea ocupa otra línea, el botón se mueve.
   */
  function decirMarca() {
    var m = repaso && sala && !sala.idMarca && marcaDe(repaso.marca);
    if (!m || pulsando) return;
    repaso.tareas = AP.tareas(ap, m.nombre, nombre);
    [].forEach.call($('ru-caja').querySelectorAll('[data-tarea]'), function (i) {
      var t = repaso.tareas.filter(function (x) { return x.id === i.getAttribute('data-tarea'); })[0];
      if (t) i.nextElementSibling.textContent = t.frase;
    });
    if ($('ap-error')) $('ap-error').hidden = true;
  }
  /** T1129 · Lo escrito en el repaso, por reunión, en este navegador hasta que se guarda: ni ir a crear la marca ni recargar lo pierden. */
  function notas() { try { return JSON.parse(localStorage.getItem(NOTAS) || '{}') || {}; } catch (e) { return {}; } }
  function guardarNotas(quitar) {
    if (!sala) return;
    var n = notas(); delete n[sala.id];
    if (!quitar && repaso) n[sala.id] = { nota: repaso.nota, fuera: repaso.fuera, marca: repaso.marca };
    Object.keys(n).slice(0, -10).forEach(function (k) { delete n[k]; }); // las de reuniones que nunca se repasaron no se acumulan
    try { if (Object.keys(n).length) localStorage.setItem(NOTAS, JSON.stringify(n)); else localStorage.removeItem(NOTAS); } catch (e) { /* el navegador no deja guardar: la nota sigue en la ventana */ }
  }
  function preguntarAcabar() {
    repaso = repaso || notas()[sala.id] || { nota: '', fuera: {}, marca: '' };
    repaso.perder = false; abierto = ''; precio = null;
    pintarRepaso(); repasar(true);
    $('ru-modal').hidden = false; $('ru-caja').scrollTop = 0; pintar();
    var b = $('ap-marca') || $('ru-caja').querySelector('[data-guardar]'); if (b) b.focus({ preventScroll: true });
  }
  function errorRepaso(m) { var e = $('ap-error'); if (!e) return aviso(m); e.textContent = m; e.hidden = false; e.scrollIntoView({ block: 'nearest' }); }
  function acabada(m) { guardarNotas(true); $('ru-modal').hidden = true; cola = {}; guardarCola(); cerrarSala(); aviso(m); buscarPendiente(); }
  /** T1152 · Guardada: la ventana para mandarle las telas que le han gustado. La base ya ha dejado la tarea para mañana en Hoy. */
  function mandarselas(id, marca, idMarca) {
    if (!window.TELAS_RESUMEN) return aLaFicha(idMarca, 2000);
    window.TELAS_RESUMEN.abrir({ sala: id, llamar: llamar, arriba: 'Reunión guardada en ' + (marca || 'la marca') + '.', aviso: aviso, alSalir: 'Te lo recuerdo mañana en Hoy.',
      hecho: function (ms) { aLaFicha(idMarca, ms); } }).then(function (hay) { if (!hay) aLaFicha(idMarca, 2000); })
      .catch(function () { aLaFicha(idMarca, 4000); aviso('Reunión guardada en ' + (marca || 'la marca') + '. El mensaje para el cliente no se ha podido abrir: lo tienes mañana en Hoy.'); });
  }
  function guardar() {
    if (!sala || pidiendo) return;
    var id = sala.idMarca;
    if (!id) {
      if (!repaso.marca.trim()) { errorRepaso('Di con qué marca era: ahí se guarda.'); return $('ap-marca').focus(); }
      var m = marcaDe(repaso.marca);
      if (!m) {
        pidiendo = true;
        return void buscarMarca(repaso.marca).then(function (x) {
          pidiendo = false;
          if (!sala || !repaso || $('ru-modal').hidden || !$('ap-marca')) return; // lo ha cerrado mientras
          if (x) { pintarRepaso(); return guardar(); } // recién creada: las tareas ya la dicen
          errorRepaso('No hay ninguna marca «' + repaso.marca.trim() + '». Elige una de la lista o créala antes en Marcas: la reunión y tu nota te esperan aquí.');
          $('ap-marca').focus();
        });
      }
      id = m.id;
      repaso.tareas = AP.tareas(ap, m.nombre, nombre); // T1129: la lista de marcas puede llegar con el repaso ya abierto: que digan su nombre
    }
    repaso.r = resumir(sala.eventos, tarde ? fin() : hastaCuando()); // T1151: con el repaso abierto, el cliente aún puede marcar o quitar
    if (sala.idMarca) repaso.tareas = AP.tareas(ap, sala.marca, nombre); // T1152: con una tela aún abierta, lo último que se ha escrito
    var hay = AP.gustan(ap).length || repaso.r.marcadas.length, cual = sala.id;
    var b = $('ru-caja').querySelector('[data-guardar]');
    pidiendo = true; b.disabled = true;
    var c = { tipo: 'guardar', idMarca: id, marca: (marcas.filter(function (x) { return x.id === id; })[0] || {}).nombre || sala.marca, texto: AP.textoHistorial(ap, repaso.r, repaso.nota, nombre),
      tareas: repaso.tareas.filter(function (t) { return !repaso.fuera[t.id]; }).map(function (t) { return t.frase; }) };
    subir().then(function (bien) {
      if (!bien) throw new Error(SR.sinRed() ? 'No hay conexión.' : 'No se ha podido guardar. Lo apuntado sigue aquí: vuelve a probar en un momento.');
      return llamar('reunion_guardar', { la_sala: sala.id, la_marca: id, el_texto: c.texto, las_tareas: c.tareas });
    }).catch(function (e) { return enEsteMac(e, c); }).then(function (s) {
      pidiendo = false;
      acabada(s ? 'Reunión guardada en ' + (s.marca || 'la marca') + '.' : 'Guardada en este Mac. Se sube sola al volver la conexión' + (hay ? ', y mandarle las telas te saldrá en Hoy.' : '.'));
      if (s && hay) mandarselas(cual, s.marca, id); else if (s) aLaFicha(id, 2000);
    },
      function (e) { pidiendo = false; b.disabled = false; errorRepaso(e.message); });
  }
  /** T0802 · Si no se ha podido por la conexión, la reunión se queda en este Mac (→ null); si es por otra cosa, el mismo error. */
  function enEsteMac(e, cierre) {
    if (!SR.esRed(e)) throw e;
    if (!alaCola(sala, cierre)) throw new Error('No hay conexión y este navegador no deja guardarla aquí. Déjala abierta y vuelve a probar en un momento.');
    return null;
  }
  function acabar() {
    if (!sala || pidiendo) return;
    if (ap.length && !repaso.perder) { repaso.perder = true; $('ru-caja').querySelector('[data-acabar-ya]').textContent = '¿Seguro? Se pierde lo apuntado'; return; }
    pidiendo = true;
    llamar('reunion_acabar', { la_sala: sala.id }).catch(function (e) { cola = {}; return enEsteMac(e, { tipo: 'acabar' }); }).then(function () { pidiendo = false; acabada('Reunión acabada, sin guardar nada.'); },
      function (e) { pidiendo = false; errorRepaso(e.message); });
  }

  /** T1151 · Mientras se repasa, el iPad enseña lo que ha marcado el cliente; al seguir, vuelve al catálogo. Si no llega (sin conexión), no
   *  pasa nada: al guardar sale igual. */
  function repasar(si) {
    if (!sala || tarde || (si && !sala.unido) || (!si && !ensenaSuyas && !sala.repaso)) return;
    ensenaSuyas = si;
    llamar('reunion_repasar', { la_sala: sala.id, repasando: si }).catch(function () { /* al guardar, el iPad sale igual */ });
  }

  /** Una reunión con apuntes que caducó o se quedó a medias: se ofrece repasarla. */
  function buscarPendiente() {
    llamar('reunion_pendiente').then(function (s) {
      if ($('ap-pendiente')) $('ap-pendiente').remove();
      if (!s || sala) return;
      buscarPendiente.sala = s;
      var n = s.apuntes.length;
      document.querySelector('.ca-cab').insertAdjacentHTML('beforeend', '<div class="ap-pendiente" id="ap-pendiente"><p>La reunión' + (s.marca ? ' con ' + texto(s.marca) : '') + ' del ' +
        new Date(s.empezada).toLocaleDateString('es-ES') + ' tiene ' + n + (n === 1 ? ' apunte' : ' apuntes') + ' sin guardar.</p><button class="ap-b" type="button" data-repasar>Repasar y guardar</button></div>');
    }, function () { /* se vuelve a mirar al abrir el catálogo */ });
  }
  function repasarPendiente() {
    if (sala || !buscarPendiente.sala) return;
    tarde = true; empezarApuntes(buscarPendiente.sala);
    preguntarAcabar();
  }
  function cerrarModal() {
    $('ru-modal').hidden = true; abierto = ''; precio = null;
    if (tarde) { sala = null; res = null; ap = []; tarde = false; repaso = null; } // «Más tarde»: el aviso sigue
    else if (sala) { repasar(false); pintar(); decorar(); }
  }

  /* ---------- enganches ---------- */

  CAT.sello(function (id) { return !tarde && marco(id) ? 'la marcó en el iPad' : ''; }); // T1151
  CAT.extraFicha(function (t) {
    if (!sala || tarde) return '';
    return '<div class="ru-en-ficha">' + (!marco(t.id) ? '' : AP.marca('La marcó en el iPad')) + (sala.unido && !SR.sinRed() ? '<button class="ca-boton ca-principal-b" type="button" data-ensenar="' + texto(t.id) + '">Proponer en el iPad</button>' : '') + AP.botones(t.id, apunte(t.id)) + '</div>';
  });
  document.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.id === 'ru-empezar') return preguntarMarca();
    if (b.hasAttribute('data-empezar')) return empezar();
    if (b.hasAttribute('data-cancelar')) return cerrarModal();
    if (b.hasAttribute('data-ensenar')) return ensenar(b.getAttribute('data-ensenar'));
    if (b.hasAttribute('data-abrir')) return CAT.abrir(b.getAttribute('data-abrir'));
    if (b.hasAttribute('data-re-otras')) { hoja++; return pintar(); }
    if (b.hasAttribute('data-otro')) return dejarEntrar(b);
    if (b.hasAttribute('data-acabar')) return preguntarAcabar();
    if (b.hasAttribute('data-guardar')) return guardar();
    if (b.hasAttribute('data-repasar')) return repasarPendiente();
    if (b.hasAttribute('data-gusta')) return leGusta(b.getAttribute('data-gusta'));
    if (b.hasAttribute('data-nogusta')) return noLeVa(b.getAttribute('data-nogusta'));
    if (b.hasAttribute('data-ap-abrir')) return leGusta(b.getAttribute('data-ap-abrir'));
    if (b.hasAttribute('data-pr-abrir')) return abrirPrecio(b.getAttribute('data-pr-abrir'), b.getAttribute('data-pr-tela'));
    if (b.hasAttribute('data-pr-cerrar')) return cerrarPrecio();
    if (b.hasAttribute('data-pr-uni') && precio) { precio.uni = b.getAttribute('data-pr-uni'); repintar(); return $('prr-coste').focus({ preventScroll: true }); }
    if (b.hasAttribute('data-pr-coste') && precio) return guardarCoste();
    if (b.hasAttribute('data-pr-diez') && precio) { precio.escrito = null; ponerPrecio(Number(b.getAttribute('data-pr-diez'))); return repintar(); }
    if (b.hasAttribute('data-ap-listo')) { abierto = ''; return repintar(); }
    if (b.hasAttribute('data-ap-quitar')) { apuntar(abierto, null); abierto = ''; repintar(); return CAT.repintarFicha(); }
    if (b.hasAttribute('data-ap-muestra')) { apuntar(abierto, { muestra: !(apunte(abierto) || {}).muestra }); return repintar(); }
    if (b.hasAttribute('data-otra')) return otroColor(b.getAttribute('data-otra'));
    if (b.hasAttribute('data-metros')) {
      var m = Number(b.getAttribute('data-metros'));
      apuntar(abierto, { metros: (apunte(abierto) || {}).metros === m ? null : m }); return repintar();
    }
    if (b.hasAttribute('data-acabar-ya')) return acabar();
    if (b.hasAttribute('data-copiar')) {
      var t = textoResumen(sala, repaso.r, nombre) + (ap.length ? '\n\n' + AP.textoHistorial(ap, null, repaso.nota, nombre) : repaso.nota.trim() ? '\n\n' + repaso.nota.trim() : '');
      if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { aviso('Resumen copiado.'); }, function () { aviso('No se ha podido copiar.'); });
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && $('ru-modal') && !$('ru-modal').hidden) cerrarModal();
    if (e.key === 'Enter' && e.target.id === 'prr-coste') return guardarCoste(); // T1175: no es «Listo»
    if (e.key === 'Enter' && e.target.closest('.ap-ed') && e.target.tagName === 'INPUT') { abierto = ''; repintar(); } // «Listo»
    if (e.key === 'Enter' && $('ru-marca') && document.activeElement === $('ru-marca')) empezar();
  });

  document.addEventListener('input', function (e) {
    var i = e.target;
    if (i.id === 'ap-otros') {
      var m = AP.leerMetros(i.value); apuntar(abierto, { metros: m }, true);
      [].forEach.call(i.closest('.ap-ed').querySelectorAll('[data-metros]'), function (b) { b.setAttribute('aria-pressed', Number(b.getAttribute('data-metros')) === m); });
    } else if (i.id === 'prr-precio' && precio) { escrito(i); precio.escrito = i.value; ponerPrecio(PR.leer(i.value), true); verGana(); }
    else if (i.id === 'prr-coste' && precio) { escrito(i); precio.coste = i.value; }
    else if (i.id === 'ap-color') apuntar(abierto, { color: i.value.trim() }, true);
    else if (i.id === 'ap-nota') apuntar(abierto, { nota: i.value.trim() }, true);
    else if (!repaso) return;
    else if (i.id === 'ap-nota-reunion') repaso.nota = i.value;
    else if (i.id === 'ap-marca') repaso.marca = i.value;
    else if (i.hasAttribute('data-tarea')) repaso.fuera[i.getAttribute('data-tarea')] = !i.checked;
    else return;
    guardarNotas();
  });
  // T1129 · Al volver de crear la marca en otra pestaña, ya sale en la lista.
  document.addEventListener('visibilitychange', function () {
    if (document.hidden || !$('ru-modal') || $('ru-modal').hidden) return;
    ['ru-marcas', 'ap-marcas'].forEach(function (id) { if ($(id)) listaMarcas(id); });
  });
  // Al elegir la marca, las tareas ya la dicen.
  document.addEventListener('change', function (e) { if (e.target.id === 'ap-marca') setTimeout(decirMarca); }); // T1158: después del clic (en el iPhone, «change» llega entre medias)
  // T1175 · Al salir del precio, como se escribe siempre: «28,8» → «28,80».
  document.addEventListener('change', function (e) {
    if (e.target.id === 'prr-precio') setTimeout(function () {
      var i = $('prr-precio'), a = precio && apunte(precio.tela); if (!i || !precio || document.activeElement === i) return;
      escrito(i); precio.escrito = null; i.value = a && a.precio ? window.EQUIVALENCIA.cifra(a.precio) : '';
    });
  });
  // Mientras se pulsa no se repinta: un botón cambiado a medias pierde el toque.
  document.addEventListener('pointerdown', function (e) { if (e.target.closest('.ru-panel, .ru-caja')) pulsando = true; });
  ['pointerup', 'pointercancel'].forEach(function (x) { document.addEventListener(x, function () { pulsando = false; if ($('ap-marca')) setTimeout(decirMarca); }); }); // antes que el clic: lo que hace el botón se ve al momento

  // T0802 · Al irse o volver la conexión.
  SR.oir(function () {
    if (!sala) { if (!SR.sinRed() && $('ru-empezar') && $('ru-modal').hidden) buscarPendiente(); return; }
    pintar(); CAT.repintarFicha();
    var s = $('ap-sin-red'); if (s) s.hidden = !SR.sinRed();
    if (!SR.sinRed()) { ver(); if (!recomendar) pedirParecidas(); if (!costes) pedirCostes(); } // T0800: si empezó sin conexión, las propuestas llegan al volver
  });
  // Cuando el catálogo ya está (con sesión): el botón y, si había una reunión abierta en este navegador, seguir con ella.
  CAT.oir(alPasar);
  if (window.TELAS_IDIOMA) window.TELAS_IDIOMA.oir(function () { decorar(); }); // T0801: al cambiar de idioma se repintan las tarjetas, con sus apuntes
  if (CAT.datos()) alPasar('cargado'); // T0795: el catálogo ha llegado antes que este archivo (con mala conexión)
  function alPasar(ev) {
    if (ev === 'filtro' || ev === 'busca') return decorar();
    if (ev !== 'cargado' || $('ru-empezar')) return;
    botonEmpezar();
    var guardada = ''; try { guardada = localStorage.getItem(GUARDA) || ''; } catch (e) { /* sin nada guardado que valga, como la primera vez */ }
    if (guardada && !sala) llamar('reunion_ver', { la_sala: guardada }).then(function (s) {
      if (s && !s.acabada && Date.parse(s.caduca) > Date.now()) abrirSala(s); else { try { localStorage.removeItem(GUARDA); } catch (e) { /* sin almacenamiento, nada que quitar */ } buscarPendiente(); }
      conLaPedida();
    }, function (e) { if (!/conexión/.test(e.message)) { try { localStorage.removeItem(GUARDA); } catch (x) { /* sin almacenamiento, nada que quitar */ } } buscarPendiente(); conLaPedida(); });
    else { if (!sala) buscarPendiente(); conLaPedida(); }
  }
})();
