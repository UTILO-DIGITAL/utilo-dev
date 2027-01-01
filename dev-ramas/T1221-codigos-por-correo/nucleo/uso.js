/*
 * nucleo/uso.js · T0682 · El uso de la app: quién entra, qué secciones abre, qué avisos y errores ve y cuánto espera
 *
 * Lo carga el marco (nucleo/nucleo.js) solo si el motor dice a dónde mandarlo (config.json · nucleo.uso → «entrar» trae
 * uso: { app, url, clave }) y no se está viendo como otra persona. Lo manda al Supabase de Utilo (apuntar_uso, docs/USO.md)
 * y lo lee la sección Uso de la plataforma y herramientas/uso.js.
 *
 * No hace esperar a nadie: los eventos se juntan en memoria y salen de golpe (como mucho 50) a los 30 segundos del primero
 * o al dejar la página (keepalive), sin esperar la respuesta; si no llegan, se vuelven a probar una vez y después se dejan.
 * T0771 · Un error no espera: sale con lo pendiente a los 2 segundos (los que lleguen juntos, en una llamada), porque cada
 * error avisa a Javi en el momento (avisos.error_de_app, docs/USO.md).
 * En el ordenador de quien programa (localhost) no sale nada: se queda en NUCLEO_USO.local para verlo y para las pruebas.
 *
 * Qué apunta (tipo · seccion · que · ms):
 * - entrar: al abrir la app, y al volver a ella tras más de 30 minutos fuera (otra visita) · que: la versión que se ve.
 * - seccion: cada sección que abre (no la misma dos veces seguidas) · que: su título.
 *   T0988 · Si llega sin título (al volver tras 30 minutos se apunta otra vez la que estaba), el último que se le vio, para
 *   que «Qué usa» no la parta en dos («ECONOMIA» y «Economía»).
 * - aviso: lo que una sección dice en rojo (un .u-error que se enseña: «Falta el CIF del cliente»), una vez por texto en 10 s.
 * - error: una llamada al motor que falla (que: el mensaje y la función) y los fallos de la página (como mucho 5 por visita).
 *   T0771 · Lo que el motor le dice a la persona («VALIDAR: Elige una marca») no es un error: va como aviso.
 * - espera: una llamada al motor de más de 3 segundos · que: la función · ms: lo que tardó.
 *   T0988 · Solo cuenta el rato con la página a la vista: lo que ha estado en segundo plano (el móvil bloqueado, otra app)
 *   no es esperar. Antes, una lectura que empezó, se bloqueó el móvil y volvió 43 minutos después salía como espera de 2563 s.
 * - tiempo (T0780): lo que tarda cada lectura del motor (que: la función; las que guardan, no) y las primeras fotos de cada
 *   sección (que: «foto») · ms: lo que tardó a la vista. Para medir «inmediato»: listas en menos de 1 s y fotos en menos de
 *   medio. Como mucho 6 fotos por sección abierta (las que se ven primero) y 60 tiempos por visita, para no llenar la base.
 * - salir: al dejar la página o pasarla a segundo plano · ms: lo que lleva la visita (la última de cada visita, lo que duró).
 * T1119 · Con sinTexto (nucleo.usoSinTexto, Konamigas) un aviso o un error no lleva su texto, que puede nombrar a una jugadora
 *   («Ese teléfono ya es de…»): solo que lo hubo, en qué sección y, si se sabe, con qué función. De los errores se conserva el
 *   motivo cuando es de los fijos (sin conexión, falta una migración) y, en un fallo de la página, el mensaje sin lo entrecomillado.
 *   T1183 · Y el código del error («Ha fallado (sin su texto), código 42501 (tablasLeer)»), que no lleva datos de nadie.
 * T1183 · Un corte de red, una sesión caducada o un fallo de fuera de la app se apuntan igual; que avisen o no a Javi lo decide
 *   la base (avisos.error_suelto, docs/USO.md).
 * T1222 · Con su pase: la base de la app firma uno con la sesión de quien entra (firmar) y cada envío lo lleva. Sin él (aún no ha
 *   llegado, no hay o ha caducado) el Supabase de Utilo guarda poco y un error no avisa. Se pide al empezar, un envío lo espera
 *   5 segundos como mucho y se renueva cuando le quedan menos de 12 horas, sin dejar de usar el que hay.
 * Cada evento lleva la visita (sesion), quién (correo, persona, perfil), el aparato (movil u ordenador) y la sección en la
 * que estaba. Nada de lo que hay en las tablas: ni lo que escribe ni lo que lee.
 */
(function (raiz) {
  'use strict';

  var CADA = 30000;          // a los 30 s del primer evento pendiente, salen
  var PRONTO = 2000;         // T0771: con un error, a los 2 s
  var LOTE = 50;             // los que acepta apuntar_uso de una vez
  var COLA_MAX = 200;        // si no hay conexión, como mucho estos en memoria (los más antiguos se dejan)
  var LENTO = 3000;          // una llamada más lenta que esto es una «espera»
  var OTRA_VISITA = 30 * 60000;
  var REPETIDO = 10000;      // el mismo aviso dentro de 10 s cuenta una vez
  var FALLOS_PAGINA = 5;
  var FOTOS_SECCION = 6;     // T0780: las fotos que se miden por sección abierta (las primeras, las que se ven)
  var TIEMPOS_VISITA = 60;   // T0780: los «tiempo» de una visita, como mucho
  var ESPERA_PASE = 5000;    // T1222: lo que un envío espera al pase
  var RENOVAR = 12 * 3600000; // con menos de esto por delante, se pide otro
  var OTRO_PASE = 60000;     // si no se pudo, no se vuelve a pedir hasta pasado un minuto
  // T0780: las llamadas que guardan, crean o mandan algo no son una lista: su tiempo no se apunta (su espera, sí).
  var GUARDA = /crear|editar|borrar|actualizar|apuntar|subir|emitir|adjuntar|aplicar|firmar|guardar|mover|enviar|correo|pdf|ticket|cambiar|quitar|anadir|añadir|pagar|cobrar|conectar/i;

  /** T0780 · ¿Es una lectura (una lista, una ficha, opciones)? Lo que guarda algo, no. */
  function lectura(fn) { return !!fn && !GUARDA.test(String(fn)); }

  function aparato(nav, ancho) {
    var ua = String((nav && nav.userAgent) || '');
    if (/iPhone|iPod|Android.+Mobile|Mobile Safari|IEMobile|Opera Mini/i.test(ua)) return 'movil';
    if (/iPad|Android/i.test(ua)) return 'movil';
    return ancho && ancho < 700 ? 'movil' : 'ordenador';
  }
  function azar() { return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); }
  /**
   * T1119 · Por qué falló una llamada, sin nada de lo que diga la base: solo los motivos fijos que se reconocen.
   * T1183 · Y, si no es de esos, el código del error (el de Postgres, el de la API o el HTTP: e.supabase, supabase.js), que no
   * lleva datos de nadie. Sin él no se sabía por qué falló: en Konamigas, 15 veces en dos días la base cortó a los 8 s.
   */
  function motivo(error) {
    var m = limpio(error);
    if (/^No hay conexión|^Failed to fetch|^Load failed|^NetworkError/i.test(m)) return 'Sin conexión';
    if (/falta aplicar su migración/.test(m)) return 'Falta aplicar una migración';
    if (/sesión ha caducado/.test(m)) return 'La sesión ha caducado';
    var c = codigo(error);
    if (c === '57014') return 'La base ha tardado demasiado, código 57014';
    return 'Ha fallado (sin su texto)' + (c ? ', código ' + c : '');
  }
  /** T1183 · El código de un error, solo si tiene forma de código: 42501, PGRST116, HTTP503 o TypeError. Si no, ''. */
  function codigo(error) {
    var x = (error && error.supabase) || {}, c = String(x.code || (error && error.name !== 'Error' && error.name) || '');
    if (/^(?:[0-9A-Z]{5}|PGRST[0-9A-Z]{1,4}|[A-Z][A-Za-z]{1,24}Error)$/.test(c)) return c;
    return x.status >= 100 && x.status <= 599 ? 'HTTP' + Math.round(x.status) : '';
  }
  /**
   * T1183 · «Script error.» es todo lo que cuenta el navegador cuando falla un script de otro sitio. De dónde son los de la página
   * (solo el dominio); sin ninguno, lo ha metido el navegador o una extensión: no es de la app.
   */
  function deFuera(m, doc) {
    if (!/^Script error\.?$/i.test(limpio(m))) return '';
    var aqui = raiz.location && raiz.location.host, hay = {};
    var ss = (doc && doc.scripts) || [];
    for (var i = 0; i < ss.length; i++) {
      var d = /^https?:\/\/([^\/?#]+)/i.exec(String(ss[i].src || ''));
      if (d && d[1] !== aqui) hay[d[1]] = 1;
    }
    var l = Object.keys(hay).sort();
    return l.length ? ' (scripts de otro sitio: ' + l.join(', ') + ')' : ' (de fuera de la app: el navegador o una extensión)';
  }
  function sinCitas(m) { return limpio(m).replace(/«[^»]*»?|"[^"]*"?|“[^”]*”?/g, '…'); }
  function limpio(m) { return String((m && m.message) || m || '').replace(/^[A-Z]+:\s*/, '').replace(/\s+/g, ' ').trim().slice(0, 280); }

  /**
   * o: { app, url, clave, correo, persona, perfil, version, sinTexto (T1119), firmar() → { pase, hasta } (T1222), local (no manda: lo deja en local), aparato,
   *      fetch, ahora, programar(f, ms), cancelar(id), documento } (los cuatro últimos, para las pruebas).
   */
  function crear(o) {
    var ahora = o.ahora || function () { return Date.now(); };
    var programar = o.programar || function (f, ms) { return setTimeout(f, ms); };
    var cancelar = o.cancelar || function (id) { clearTimeout(id); };
    var traer = o.fetch || (typeof fetch === 'function' ? function (u, x) { return fetch(u, x); } : null);
    var cola = [], reintento = [], temporizador = null, pronto = false, actual = '', ultimaSeccion = { id: '', t: 0 };
    var sesion = azar(), inicio = ahora(), fuera = 0, salido = false, fallosPagina = 0, parado = false;
    var avisos = {}, titulos = {}, ocultoAntes = 0, tiempos = 0, fotos = 0;
    var firma = null, pidiendo = null, pedido = 0, esperando = []; // esperando: los envíos que esperan al pase
    var local = o.local ? (raiz.NUCLEO_USO && raiz.NUCLEO_USO.local) || [] : null;

    function evento(tipo, x) {
      if (parado) return;
      x = x || {};
      cola.push({
        cuando: new Date(ahora()).toISOString(), sesion: sesion, correo: o.correo || '', persona: o.persona || '', perfil: o.perfil || '',
        aparato: o.aparato || 'ordenador', tipo: tipo, seccion: x.seccion !== undefined ? x.seccion : actual,
        que: x.que ? String(x.que).slice(0, 300) : '', ms: typeof x.ms === 'number' && x.ms >= 0 ? Math.round(x.ms) : null
      });
      if (cola.length > COLA_MAX) cola.splice(0, cola.length - COLA_MAX);
      if (tipo === 'error' && !pronto) {
        if (temporizador) cancelar(temporizador);
        pronto = true;
        temporizador = programar(function () { temporizador = null; enviar(false); }, PRONTO);
      }
      if (!temporizador) temporizador = programar(function () { temporizador = null; enviar(false); }, CADA);
    }

    /** Manda lo pendiente (de 50 en 50). final: al dejar la página (keepalive, sin esperar nada). */
    function enviar(final) {
      if (temporizador) { cancelar(temporizador); temporizador = null; }
      pronto = false;
      if (final) esperando.slice().forEach(function (f) { f(); });
      while (cola.length) {
        var lote = cola.splice(0, LOTE);
        if (local) { Array.prototype.push.apply(local, lote); continue; }
        if (!traer || !o.url) continue;
        mandar(lote, final);
      }
    }
    /** T1222 · ¿Vale todavía el pase que hay? */
    function vale() { return !!firma && firma.hasta > ahora(); }
    /** T1222 · Pide un pase si hace falta. Nunca falla: sin él, el uso va sin firmar. */
    function firmar() {
      var t = ahora();
      if (!o.firmar || local || pidiendo || (firma && firma.hasta - t > RENOVAR) || (pedido && t - pedido < OTRO_PASE)) return;
      pedido = t;
      var p;
      try { p = o.firmar(); } catch (e) { return; }
      if (!p || typeof p.then !== 'function') return;
      var fin = function () { pidiendo = null; };
      pidiendo = p.then(function (f) { if (f && f.pase && f.hasta > ahora()) firma = f; }).then(fin, fin);
    }
    /** Al dejar la página no se espera al pase: sale con el que haya. */
    function mandar(lote, final) {
      if (!final) firmar();
      if (final || vale() || !pidiendo) { soltar(lote, final); return; }
      var ya = false, id = null;
      var sale = function () { if (ya) return; ya = true; esperando.splice(esperando.indexOf(sale), 1); cancelar(id); soltar(lote, salido); };
      esperando.push(sale);
      id = programar(sale, ESPERA_PASE);
      pidiendo.then(sale);
    }
    function soltar(lote, final) {
      var p, cuerpo = { app: o.app, eventos: lote };
      if (vale()) cuerpo.pase = firma.pase;
      try {
        p = traer(o.url.replace(/\/$/, '') + '/rest/v1/rpc/apuntar_uso', {
          method: 'POST', keepalive: !!final,
          headers: { apikey: o.clave, 'Content-Type': 'application/json' },
          body: JSON.stringify(cuerpo)
        });
      } catch (e) { p = null; }
      if (!p || typeof p.then !== 'function') return;
      p.then(function (r) { if (r && r.ok === false && r.status >= 500) otraVez(lote); }, function () { otraVez(lote); });
    }
    /** Una sola vez más: si tampoco llega, se deja (mejor perder un evento que cargar la app). */
    function otraVez(lote) {
      var nuevos = lote.filter(function (e) { return reintento.indexOf(e) < 0; });
      if (!nuevos.length || parado) return;
      reintento = reintento.concat(nuevos).slice(-COLA_MAX);
      cola = nuevos.concat(cola).slice(-COLA_MAX);
      if (!temporizador) temporizador = programar(function () { temporizador = null; enviar(false); }, CADA);
    }

    function seccion(id, titulo) {
      var t = ahora();
      actual = id || '';
      if (titulo && titulo !== actual) titulos[actual] = titulo;
      if (ultimaSeccion.id === actual && t - ultimaSeccion.t < 5000) return; // el marco se repinta: la misma, una vez
      ultimaSeccion = { id: actual, t: t };
      fotos = 0;
      evento('seccion', { seccion: actual, que: titulos[actual] || titulo || id });
    }
    /** fn: la función que lo dijo, si viene de una llamada. */
    function aviso(texto, fn) {
      var q = limpio(texto), t = ahora();
      if (!q || (avisos[q] && t - avisos[q] < REPETIDO)) return;
      avisos[q] = t;
      evento('aviso', { que: o.sinTexto ? 'Aviso (sin su texto)' + (fn ? ' (' + fn + ')' : '') : q });
    }
    /**
     * Una llamada al motor: lo que tardó y, si falló, el error. oculto (T0988): de ese rato, lo que la página estuvo en
     * segundo plano (lo da oculto() al empezar y al acabar), que no cuenta como espera.
     */
    function medido(fn, ms, error, oculto) {
      if (error && /^VALIDAR:/.test(String((error && error.message) || error))) aviso(error, fn);
      else if (error) evento('error', { que: (o.sinTexto ? motivo(error) : limpio(error)) + (fn ? ' (' + fn + ')' : '') });
      var vista = ms - (oculto > 0 ? oculto : 0);
      if (vista > LENTO) evento('espera', { que: fn || '', ms: vista });
      if (!error && vista >= 0 && lectura(fn)) tiempo(fn, vista);
    }
    /** T0780 · Un tiempo (una lectura o una foto), si quedan en esta visita. */
    function tiempo(que, ms) {
      if (parado || salido || typeof ms !== 'number' || isNaN(ms) || ms < 0 || tiempos >= TIEMPOS_VISITA) return;
      tiempos++;
      evento('tiempo', { que: que, ms: ms });
    }
    /** T0780 · Lo que tardó una foto en llegar: solo las primeras de cada sección abierta y con la página a la vista. */
    function foto(ms) {
      if (salido || fotos >= FOTOS_SECCION || typeof ms !== 'number' || isNaN(ms) || ms < 0) return;
      fotos++;
      tiempo('foto', ms);
    }
    /** T0988 · Lo que la página lleva en segundo plano desde que se creó el uso (también el rato de ahora, si sigue fuera). */
    function oculto() { return ocultoAntes + (salido ? ahora() - fuera : 0); }
    function falloPagina(m) {
      if (++fallosPagina > FALLOS_PAGINA) return;
      evento('error', { que: 'Fallo de la página: ' + (o.sinTexto ? sinCitas(m) : limpio(m)) + deFuera(m, o.documento || raiz.document) });
    }
    /** Deja la página o la pasa a segundo plano: lo que lleva la visita, y todo sale ya. */
    function salir() {
      if (salido) return;
      salido = true; fuera = ahora();
      evento('salir', { ms: ahora() - inicio });
      enviar(true);
    }
    /** Vuelve a la página: si ha estado fuera más de 30 minutos, es otra visita. */
    function volver() {
      if (!salido) return;
      salido = false;
      ocultoAntes += ahora() - fuera;
      if (ahora() - fuera > OTRA_VISITA) {
        sesion = azar(); inicio = ahora(); ultimaSeccion = { id: '', t: 0 }; tiempos = 0;
        evento('entrar', { que: o.version || '' });
        if (actual) seccion(actual, '');
      }
    }
    /** Cerrar sesión u otra persona: lo pendiente sale y no se apunta nada más. */
    function parar() { if (!parado) { if (!salido) salir(); parado = true; } }

    evento('entrar', { que: o.version || '', seccion: '' });
    firmar();
    return {
      correo: o.correo || '', evento: evento, seccion: seccion, aviso: aviso, medido: medido, oculto: oculto, falloPagina: falloPagina, foto: foto,
      salir: salir, volver: volver, parar: parar, enviar: enviar,
      pendientes: function () { return cola.slice(); }, sesion: function () { return sesion; }
    };
  }

  /** Mide las llamadas al motor de UG (kanban4/google.js: seccion y llamar), una vez, para el uso que diga u(). */
  function envolver(UG, u) {
    // T0765: UG.seccion llama dentro a UG.llamar, que también está envuelta: cada espera y cada error salían dos veces. La de
    // dentro (la que empieza mientras se mide otra) no se mide.
    var midiendo = false;
    ['seccion', 'llamar'].forEach(function (k) {
      var f = UG && UG[k];
      if (typeof f !== 'function' || f.usoMedida) return;
      var g = function (api, c) {
        if (midiendo) return f.apply(this, arguments);
        // T0988: con lo que la página lleva en segundo plano al empezar, para no contar como espera el rato oculta.
        var x = u(), t0 = Date.now(), h0 = x && x.oculto ? x.oculto() : 0, p, fn = (c && c.fn) || k;
        midiendo = true;
        try { p = f.apply(this, arguments); } finally { midiendo = false; }
        if (!x || !p || typeof p.then !== 'function') return p;
        var fuera = function () { return x.oculto ? x.oculto() - h0 : 0; };
        return p.then(function (r) { x.medido(fn, Date.now() - t0, null, fuera()); return r; },
          function (e) { x.medido(fn, Date.now() - t0, e, fuera()); throw e; });
      };
      g.usoMedida = true;
      UG[k] = g;
    });
  }

  /** Los avisos en rojo de las secciones (.u-error que se enseña con texto), sin tocar ninguna. */
  function vigilarAvisos(doc, u) {
    if (!doc || !doc.body || typeof MutationObserver !== 'function') return null;
    var visto = typeof WeakMap === 'function' ? new WeakMap() : null, pendiente = null;
    function mirar() {
      pendiente = null;
      var x = u();
      if (!x || !visto) return;
      var els = doc.querySelectorAll('.u-error');
      for (var i = 0; i < els.length; i++) {
        var el = els[i], t = (el.textContent || '').trim();
        var ve = t && !el.closest('[hidden]');
        if (ve && visto.get(el) !== t) x.aviso(t);
        visto.set(el, ve ? t : '');
      }
    }
    var ob = new MutationObserver(function () { if (!pendiente) pendiente = setTimeout(mirar, 300); });
    ob.observe(doc.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['hidden'] });
    return ob;
  }

  /** T0780 · ¿Esta entrada de PerformanceObserver es una foto? Las imágenes (img), sin los iconos (svg) ni lo de memoria. */
  function esFoto(e) {
    return !!e && e.initiatorType === 'img' && typeof e.duration === 'number' && !/^(data|blob):/i.test(String(e.name || '')) &&
      !/\.svg(?:[?#]|$)/i.test(String(e.name || ''));
  }
  /**
   * T0780 · Lo que tardan las fotos en llegar (PerformanceObserver de «resource»): cada imagen que carga va a u().foto(ms).
   * Con buffered, también las que llegaron antes de cargar uso.js (las de la primera sección). Las que empezaron antes de
   * volver a la vista o llegan con la página oculta no cuentan: ese rato no es esperar.
   */
  function vigilarFotos(w, u) {
    if (!w || typeof w.PerformanceObserver !== 'function') return null;
    var doc = w.document, desde = 0;
    var ahoraPerf = function () { return w.performance && typeof w.performance.now === 'function' ? w.performance.now() : 0; };
    if (doc && doc.addEventListener) doc.addEventListener('visibilitychange', function () { if (doc.visibilityState === 'visible') desde = ahoraPerf(); });
    var ob;
    try {
      ob = new w.PerformanceObserver(function (lista) {
        var x = u();
        if (!x || (doc && doc.visibilityState === 'hidden')) return;
        lista.getEntries().forEach(function (e) { if (esFoto(e) && e.startTime >= desde) x.foto(e.duration); });
      });
      ob.observe({ type: 'resource', buffered: true });
    } catch (e) { return null; }
    return ob;
  }

  raiz.NUCLEO_USO = { crear: crear, envolver: envolver, vigilarAvisos: vigilarAvisos, vigilarFotos: vigilarFotos, esFoto: esFoto, lectura: lectura, aparato: aparato, local: (raiz.NUCLEO_USO && raiz.NUCLEO_USO.local) || [],
    LENTO: LENTO, CADA: CADA, FOTOS_SECCION: FOTOS_SECCION, TIEMPOS_VISITA: TIEMPOS_VISITA, PRONTO: PRONTO, OTRA_VISITA: OTRA_VISITA };
})(typeof window !== 'undefined' ? window : globalThis);
