/*
 * Tablas al momento · UTILO_CORE (T0252) · la parte del navegador de la capa de tablas (motor/core/TABLAS_API.js de utilo-apps)
 *
 * Para las secciones nuevas: leen y escriben las tablas de los Excel por su nombre y el de sus columnas, y la pantalla
 * no espera nunca a Google.
 * - Lectura: lo último que se vio se guarda en este dispositivo (IndexedDB) y se pinta al momento; por detrás se pide al
 *   motor (tablasLeer) y, si ha cambiado algo, se avisa con «cambio» para volver a pintar. El motor solo manda la tabla
 *   si su versión es otra (desde). Al volver a la pestaña se refresca solo (T0987: dos segundos después y con red).
 * - Escritura optimista: actualizar, crear y borrar cambian la copia y avisan con «cambio» en el acto; el cambio va al
 *   motor por detrás, en orden para cada fila. Si el motor dice que no (validación, permiso, otra persona lo ha cambiado,
 *   sin conexión), se deshace en la pantalla, se avisa con «error» y se llama a aviso(texto).
 *
 * Uso (una sección):
 *   var T = UT.crear({ llamar: function (fn, args) { return UG.seccion(api, { fn: fn, args: args }, clave); },
 *                      clave: 'konamigas', aviso: function (t) { … } });
 *   T.en('cambio', function (tabla, info) { pintar(); });
 *   T.leer(['CAMISETAS', 'MODELOS']).then(function () { pintar(); });   // al momento si ya se había abierto
 *   T.filas('CAMISETAS')                                                 // [{ ID, ESTADO, … }] (la copia)
 *   T.actualizar('CAMISETAS', 'CMS000123', { ESTADO: 'Entregada', FECHA_ENTREGA: '2026-10-28' });
 * Cada fila es un objeto { COLUMNA: valor }; mientras tiene un cambio sin confirmar lleva _pendiente (cuántos) y una
 * fila nueva lleva _nueva hasta que el motor le da su ID.
 * T0254: actualizar y crear aceptan op = { fn, args }: la pantalla cambia igual al momento, pero el cambio va a una
 * función de la sección (su «api») en lugar de tablasActualizar o tablasCrear, para lo que toca más de una cosa (un
 * cambio de estado con su HISTORIAL y su registro). Esa función devuelve lo mismo ({ fila } o { id, fila }) y, si ha
 * cambiado otras filas de paso, otras: { TABLA: [filas] }, que se ponen al día en la copia sin volver a leer.
 * T0256 · Partes de una tabla grande: leer(['INSCRIPCIONES_JUGADORAS'], { partes: { INSCRIPCIONES_JUGADORAS: { clave: 'T:TEM-2026',
 * col: 'ID_INSCRIPCION_EQUIPO', valores: ['IE00001', …] } } }) trae solo las filas cuya col es uno de esos valores. Las
 * partes que se van leyendo se juntan en la misma copia (filas, fila, actualizar… funcionan igual) y cada una se refresca
 * por su cuenta. Así no se baja entera una tabla de miles de filas para ver una temporada o una jugadora.
 * Valores: texto; números; true/false; fecha 'aaaa-mm-dd'; fecha y hora 'aaaa-mm-ddThh:mm'; hora 'hh:mm'; vacío ''.
 * T0275 · La copia del dispositivo es de cada persona: UT.crear({ …, persona: correo }) guarda y lee con la clave
 * 'ut:<negocio>:<correo>:<tabla>', así quien entra en un dispositivo compartido empieza con su copia o vacía, nunca con
 * la de otra persona. Con persona vacía, solo memoria. Al crearla se borra la copia del negocio de antes de T0275 (sin
 * persona). T.cerrar() la deja de usar (otra persona entra en la misma página: lo que aún llegue no se guarda ni se pinta)
 * y UT.olvidar(negocio, correo) borra del dispositivo la copia de esa persona (al cerrar sesión). Sin persona, como antes.
 * T0273: persona puede ser '<correo>><correo>' (quien administra viendo como otra persona); olvidar a quien administra
 * borra también esas.
 * T0742 · Tablas que crecen con los años (UT.crear({ …, partes: { SEGUIMIENTO: { fecha, meses, cerradas } } }), de config.json ·
 * nucleo.partes): leer, sin pedir otra cosa, trae su parte viva (lo no cerrado y lo de los últimos meses); lo antiguo, con
 * leerAntiguo(t) o, de una fila, leerDe(t, columna, valor). faltaAntiguo(t) dice si aún no ha llegado; no se guarda en el dispositivo.
 * T0229 · La copia del dispositivo dura 7 días (CADUCA): cada vez que el motor la confirma (aunque no haya cambiado) se apunta
 * cuándo en '<clave><tabla>#g'; una copia sin confirmar en 7 días, o de antes de T0229, no se usa (se borra y se espera al
 * motor, con el esqueleto). Mientras se pone al día por detrás lo que ya se ha pintado con la copia, se avisa con
 * «leyendo» (n: cuántas lecturas van; 0 al acabar), para el «Actualizando…» de la cabecera.
 * T1160 · Solo lo que cambia: si quien contesta sabe decirlo (web/nucleo/supabase.js), en vez de la tabla entera manda
 * { cambios: [filas], quitar: [IDs] } y se ponen en la copia. Al volver a la app se pide en el acto, como mucho PRISA ms; si
 * no se puede (sin marca, sin red aún), como siempre: VOLVER ms después.
 */
(function () {
  'use strict';

  /* ---------- IndexedDB (si no se puede, solo memoria) ---------- */

  var BD = null;
  var PARTES = 6; // T0256: partes de una tabla que se refrescan solas (las últimas leídas)
  var CADUCA = 7 * 24 * 3600 * 1000; // T0229: días que vale la copia del dispositivo sin que el motor la confirme
  var VOLVER = 2000; // T0987: lo que se espera al volver a la pestaña antes de refrescar (que haya red)
  var PRISA = 2500; // T1160: lo que se espera a lo pedido nada más volver; si no llega, se corta y se pide como siempre
  /** T0229 · ¿Sirve una copia confirmada en g (ms) a la hora ahora? Sin fecha (de antes de T0229), no. */
  function vigente(g, ahora) { return typeof g === 'number' && g > 0 && (ahora || Date.now()) - g <= CADUCA; }
  function bd() {
    if (BD) return BD;
    BD = new Promise(function (ok) {
      try {
        var r = indexedDB.open('utilo_tablas', 1);
        r.onupgradeneeded = function () { r.result.createObjectStore('tablas'); };
        r.onsuccess = function () { ok(r.result); };
        r.onerror = r.onblocked = function () { ok(null); };
      } catch (e) { ok(null); }
    });
    return BD;
  }
  function bdLeer(k) {
    return bd().then(function (db) {
      if (!db) return null;
      return new Promise(function (ok) {
        try { var q = db.transaction('tablas').objectStore('tablas').get(k); q.onsuccess = function () { ok(q.result || null); }; q.onerror = function () { ok(null); }; }
        catch (e) { ok(null); }
      });
    });
  }
  function bdGuardar(k, v) {
    return bd().then(function (db) {
      if (!db) return;
      try { db.transaction('tablas', 'readwrite').objectStore('tablas').put(v, k); } catch (e) {}
    });
  }
  /** T0275 · Borra del dispositivo las copias cuya clave cumple si(clave). */
  function bdBorrarSi(si) {
    return bd().then(function (db) {
      if (!db) return;
      return new Promise(function (ok) {
        try {
          var tx = db.transaction('tablas', 'readwrite'), q = tx.objectStore('tablas').openCursor();
          q.onsuccess = function () { var c = q.result; if (!c) return; if (si(String(c.key))) c.delete(); c.continue(); };
          tx.oncomplete = tx.onerror = tx.onabort = function () { ok(); };
        } catch (e) { ok(); }
      });
    });
  }
  /** T0275 · El correo, tal cual va en la clave de la copia. */
  function deCorreo(c) { return String(c == null ? '' : c).trim().toLowerCase(); }
  /** T0275 · Borra del dispositivo la copia de una persona en un negocio (al cerrar sesión); T0273: y las de «como» suyas. */
  function olvidar(negocio, correo) {
    var p = 'ut:' + (negocio || 'negocio') + ':' + deCorreo(correo);
    if (!deCorreo(correo)) return Promise.resolve();
    return bdBorrarSi(function (k) { return k.indexOf(p + ':') === 0 || k.indexOf(p + '>') === 0; });
  }

  function copia(o) { var r = {}; for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) r[k] = o[k]; return r; }
  function igual(a, b) { return String(a == null ? '' : a) === String(b == null ? '' : b); }
  function limpio(m) { return String(m || 'Error').replace(/^(VALIDAR|CAMBIADO|SECCION|ACCESO):\s*/, ''); }

  function crear(o) {
    o = o || {};
    var negocio = 'ut:' + (o.clave || 'negocio') + ':';
    // T0275: con persona, la copia es suya ('ut:<negocio>:<correo>:'); con persona vacía, solo memoria; sin ella, la del negocio.
    var porPersona = Object.prototype.hasOwnProperty.call(o, 'persona'), persona = deCorreo(o.persona);
    var clave = porPersona ? (persona ? negocio + persona + ':' : '') : negocio;
    var cerrada = false;
    // La copia del negocio de antes de T0275 ('ut:<negocio>:<tabla>', sin persona) era de quien entró la última vez: fuera.
    if (porPersona) bdBorrarSi(function (k) { return k.indexOf(negocio) === 0 && k.slice(negocio.length).indexOf(':') < 0; });
    function guardaLocal() { return !!clave && !cerrada; }
    var mem = {};       // tabla → { cols, filas: [objetos], ids: { ID: objeto }, v, leido, clave }
    var colas = {};     // 'tabla|id' → promesa de lo último enviado de esa fila (los cambios de una fila van en orden)
    var enVuelo = {};   // 'tabla|id' → [cambios aún sin confirmar], para no perderlos si llega un refresco
    var guardadas = {}, turno = 0; // T1160: 'tabla|id' → turno en que se confirmó un cambio propio (una lectura pedida antes puede traer lo viejo)
    var borrando = {};  // T1160: 'tabla|id' que se está borrando aquí
    var oyentes = { cambio: [], error: [], leyendo: [] };
    var leyendo = 0; // T0229: lecturas por detrás de lo que ya se ha pintado con la copia
    var nuevos = 0, pendientes = 0;
    // T0742 · Tablas que crecen con los años (o.partes = { SEGUIMIENTO: { fecha, meses, cerradas } }, de config.json ·
    // nucleo.partes): sin pedir otra cosa, se lee su parte viva (lo que no está cerrado y lo de los últimos meses, desde el
    // día 1 de ese mes: la misma parte todo el mes); lo antiguo, solo con leerAntiguo («Ver más» en Historial, buscar).
    var porPartes = o.partes || {};
    function desdeViva(n) {
      var d = new Date(), m = Number(porPartes[n].meses) || 6;
      d.setDate(1); d.setMonth(d.getMonth() - m);
      return d.getFullYear() + '-' + (d.getMonth() < 9 ? '0' : '') + (d.getMonth() + 1) + '-01';
    }
    function parteFecha(n, antiguo) {
      var c = porPartes[n], desde = desdeViva(n);
      return { clave: (antiguo ? 'antigua:' : 'viva:') + desde, fecha: c.fecha, desde: desde, cerradas: c.cerradas || [], antiguo: !!antiguo };
    }
    /** Lo que va al motor de una parte (sin su nombre ni lo que guarda la copia). */
    function aMotor(p) { var r = {}; for (var k in p) if (k !== 'clave' && k !== 'ids' && k !== 'v') r[k] = p[k]; return r; }

    function emitir(ev, a, b) { if (cerrada) return; (oyentes[ev] || []).forEach(function (f) { try { f(a, b); } catch (e) { if (window.console) console.error(e); } }); }
    // T0767: op ({ sinConectar }) llega a o.llamar: una lectura de fondo que no pide conectar un Excel.
    function llamar(fn, args, op) { return Promise.resolve().then(function () { return op ? o.llamar(fn, args, op) : o.llamar(fn, args); }); }
    function avisar(t) { if (o.aviso) try { o.aviso(t); } catch (e) {} }
    /** T0229 · Una lectura por detrás de lo ya pintado: cuenta mientras va y avisa con «leyendo». */
    function porDetras(p) {
      leyendo++; emitir('leyendo', leyendo);
      var fin = function () { leyendo = Math.max(0, leyendo - 1); emitir('leyendo', leyendo); };
      p.then(fin, fin);
      return p;
    }

    function claveDe(cols) { var ki = cols.indexOf('ID'); return cols[ki >= 0 ? ki : 0]; }
    /** Filas del motor (listas) → objetos, con los cambios aún en vuelo puestos encima. */
    function filasDe(nombre, t, k, filas) {
      return (filas || t.filas).map(function (r) {
        var f = {};
        t.cols.forEach(function (c, j) { f[c] = r[j]; });
        (enVuelo[nombre + '|' + String(f[k])] || []).forEach(function (x) { for (var c in x) f[c] = x[c]; f._pendiente = (f._pendiente || 0) + 1; });
        return f;
      });
    }
    /**
     * Lo que manda el motor (cols + filas en listas) → la copia de la tabla entera. T0256: lo guardado en el dispositivo
     * puede ser solo partes (entera: false, con sus partes), y se recupera así.
     */
    function deMotor(nombre, t) {
      var m = { cols: t.cols, filas: [], ids: {}, v: t.v, leido: t.leido, clave: claveDe(t.cols), entera: t.entera !== false, partes: t.partes || {} };
      filasDe(nombre, t, m.clave).forEach(function (f) { m.filas.push(f); m.ids[String(f[m.clave])] = f; });
      // Las altas que aún no ha confirmado el motor siguen en la lista.
      var ant = mem[nombre];
      if (ant) ant.filas.forEach(function (f) { if (f._nueva) { m.filas.push(f); m.ids[String(f[m.clave])] = f; } });
      return m;
    }
    /**
     * T0256 · Una parte que manda el motor (p = { clave, col, valores }) → a la copia: se quitan las filas que eran de esa
     * parte (su col es uno de los valores) y se ponen las que llegan. Lo de otras partes y las altas sin confirmar se quedan.
     * T0742 · Una parte por fecha (p = { clave, fecha, desde, cerradas, antiguo }): sus filas son las que llegaron la última
     * vez (ids), las de esta parte y las de la viva (o la antigua) de otro mes, que deja de usarse. Una copia entera de una
     * tabla por partes (de antes de T0742) se cambia por su parte viva.
     */
    function deParte(nombre, t, p) {
      var m = mem[nombre];
      if (m && p.fecha && m.entera !== false) {
        if (p.antiguo) return m; // entera ya lo tiene todo
        m = mem[nombre] = { cols: t.cols, filas: m.filas.filter(function (f) { return f._nueva; }), ids: {}, v: '', leido: t.leido, clave: claveDe(t.cols), entera: false, partes: {} };
      }
      if (!m) m = mem[nombre] = { cols: t.cols, filas: [], ids: {}, v: '', leido: t.leido, clave: claveDe(t.cols), entera: false, partes: {} };
      var nuevas = filasDe(nombre, t, m.clave), llegan = {}, quitar;
      nuevas.forEach(function (f) { llegan[String(f[m.clave])] = 1; });
      if (p.fecha) {
        var pre = p.antiguo ? 'antigua:' : 'viva:', eran = {};
        Object.keys(m.partes || {}).forEach(function (k) {
          if (k.indexOf(pre) !== 0) return;
          (m.partes[k].ids || []).forEach(function (x) { eran[x] = 1; });
          if (k !== p.clave) delete m.partes[k];
        });
        quitar = function (f) { return !!eran[String(f[m.clave])]; };
      } else {
        var de = {};
        [].concat(p.valores || []).forEach(function (x) { de[String(x)] = 1; });
        quitar = function (f) { return !!de[String(f[p.col] == null ? '' : f[p.col])]; };
      }
      m.filas = m.filas.filter(function (f) { return f._nueva || (!quitar(f) && !llegan[String(f[m.clave])]); }).concat(nuevas);
      m.ids = {};
      m.filas.forEach(function (f) { m.ids[String(f[m.clave])] = f; });
      m.cols = t.cols;
      if (!m.entera) {
        delete m.partes[p.clave];
        if (p.fecha) { var g = aMotor(p); g.v = t.v; g.ids = Object.keys(llegan); m.partes[p.clave] = g; }
        else m.partes[p.clave] = { col: p.col, valores: [].concat(p.valores || []), v: t.v };
        // Se recuerdan las últimas PARTES: las filas de las más viejas se quedan, pero ya no se refrescan solas (se vuelven
        // a pedir al leerlas otra vez). Así abrir muchas fichas no multiplica las llamadas de cada refresco. T0742: las de
        // fecha no cuentan (la viva se refresca siempre).
        var ks = Object.keys(m.partes).filter(function (k) { return !m.partes[k].fecha; });
        while (ks.length > PARTES) delete m.partes[ks.shift()];
      }
      return m;
    }
    /**
     * T1160 · Solo lo que ha cambiado (t.cambios: filas en listas; t.quitar: IDs que ya no están o no se ven) → a la copia. Lo
     * demás se queda igual. pedida: el turno en que se pidió; lo que se ha confirmado aquí después no se pisa (saldrá en la
     * siguiente: la marca aún no lo había visto). Con p (una parte { col, valores }), solo entran las filas suyas, y la que
     * deja de serlo sale si no es de otra parte. Devuelve la copia nueva, o null si no cambia nada.
     */
    function deCambios(nombre, t, p, pedida) {
      var ant = mem[nombre], k = ant.clave, cambia = false;
      var m = { cols: t.cols, filas: ant.filas.slice(), ids: copia(ant.ids), v: ant.v, leido: t.leido, clave: k, entera: ant.entera, partes: ant.partes };
      function es(q, f) { return !!q && !!q.col && [].concat(q.valores || []).map(String).indexOf(String(f[q.col] == null ? '' : f[q.col])) >= 0; }
      function vale(id) { var kq = nombre + '|' + id; return !borrando[kq] && !(guardadas[kq] > pedida); }
      function fuera(id) { var i = m.filas.indexOf(m.ids[id]); if (i >= 0) m.filas.splice(i, 1); delete m.ids[id]; cambia = true; }
      filasDe(nombre, t, k, t.cambios).forEach(function (f) {
        var id = String(f[k]), vieja = m.ids[id];
        if (!vale(id)) return;
        if (p && !es(p, f)) {
          if (!vieja) return;
          if (es(p, vieja) && !Object.keys(m.partes || {}).some(function (x) { return es(m.partes[x], f); })) { fuera(id); return; }
        }
        if (vieja) {
          if (!f._pendiente && !vieja._pendiente && t.cols.every(function (c) { return f[c] === vieja[c]; })) return; // lo propio, que ya está
          m.filas[m.filas.indexOf(vieja)] = f;
        } else {
          var i = m.filas.length; // en el orden de la clave, como la tabla entera
          while (i > 0 && (m.filas[i - 1]._nueva || String(m.filas[i - 1][k]) > id)) i--;
          m.filas.splice(i, 0, f);
        }
        m.ids[id] = f; cambia = true;
      });
      (t.quitar || []).forEach(function (id) { id = String(id); if (m.ids[id] && vale(id) && !enVuelo[nombre + '|' + id]) fuera(id); });
      return cambia ? m : null;
    }
    /** T1160 · La versión de lo que se ha pedido: la de la tabla o la de su parte. */
    function ponerV(n, p, v) {
      var m = mem[n];
      if (!m || !v) return;
      if (!p) { if (m.entera !== false) m.v = v; } else if (m.partes && m.partes[p.clave]) m.partes[p.clave].v = v;
    }
    function conMarca(v) { return /^m1~/.test(String(v || '')); }
    /** T1160 · ¿Es una respuesta más vieja que lo que ya hay? Dos lecturas a la vez (volver a la app y reconectar) pueden llegar
     *  al revés: la vieja no pisa. Las marcas, como texto: no caben en un Number. */
    function atrasada(n, p, v) {
      var m = mem[n], x = m && (p ? (m.partes || {})[p.clave] : m), a = conMarca(v) && v.split('~')[1], b = x && conMarca(x.v) && x.v.split('~')[1];
      return !!a && !!b && (a.length !== b.length ? a.length < b.length : a < b);
    }
    /** Copia del dispositivo, en listas (ocupa menos), sin lo que está en vuelo. */
    function guardarLocal(nombre) {
      var m = mem[nombre];
      if (!m || !guardaLocal()) return;
      var fs = m.filas.filter(function (f) { return !f._nueva; }), partes = m.partes || {};
      // T0742: de una tabla por partes, lo antiguo no se guarda en el dispositivo (se pide otra vez si hace falta): así su
      // copia no crece con los años. Se queda lo de las demás partes.
      if (porPartes[nombre] && m.entera === false) {
        var ids = {}, cols = [];
        partes = {};
        Object.keys(m.partes || {}).forEach(function (k) {
          var p = m.partes[k];
          if (p.antiguo) return;
          partes[k] = p;
          if (p.fecha) (p.ids || []).forEach(function (x) { ids[x] = 1; });
          else { var vs = {}; [].concat(p.valores || []).forEach(function (x) { vs[String(x)] = 1; }); cols.push({ col: p.col, vs: vs }); }
        });
        fs = fs.filter(function (f) {
          return ids[String(f[m.clave])] || cols.some(function (c) { return c.vs[String(f[c.col] == null ? '' : f[c.col])]; });
        });
      }
      var filas = fs.map(function (f) { return m.cols.map(function (c) { return f[c]; }); });
      bdGuardar(clave + nombre, { cols: m.cols, filas: filas, v: m.v, leido: m.leido, entera: m.entera !== false, partes: partes });
    }
    /** ¿Tiene ya la copia esa tabla (entera, o la parte que se pide)? */
    function tiene(n, p) { var m = mem[n]; return !!m && (m.entera !== false || (!!p && !!(m.partes || {})[p.clave])); }

    /** T0254: filas que el motor ha cambiado de paso (r.otras = { TABLA: [filas] }) → a la copia, salvo lo que sigue en vuelo. */
    function otras(r) {
      var o = (r && r.otras) || {};
      Object.keys(o).forEach(function (n) {
        var m = mem[n];
        if (!m || !Array.isArray(o[n])) return;
        o[n].forEach(function (x) {
          var id = String(x[m.clave]), f = m.ids[id], kq = n + '|' + id;
          if (!f) { f = {}; m.filas.push(f); m.ids[id] = f; }
          for (var c in x) if (!(enVuelo[kq] || []).some(function (y) { return c in y; })) f[c] = x[c];
        });
        guardarLocal(n);
        emitir('cambio', n, { otras: true });
      });
      // T0293: otras tablas en que ha escrito el motor después (el acceso y la caja de un alta de staff): se vuelven a
      // leer, solo las que ya tiene esta copia.
      var rf = ((r && r.refrescar) || []).filter(function (x) { return mem[x]; });
      // T0808: enteras, sin decir qué versión se tiene: con lo que esta copia ha apuntado de paso (otras), un «Deshacer» deja la
      // tabla como en esa versión, el motor contestaría «igual» y lo deshecho se quedaría en la pantalla.
      // T1160: con marca no hace falta: lo que se deshace también es una fila tocada, y vuelve.
      rf.forEach(function (n) {
        if (!conMarca(mem[n].v)) mem[n].v = '';
        Object.keys(mem[n].partes || {}).forEach(function (k) { if (!conMarca(mem[n].partes[k].v)) mem[n].partes[k].v = ''; });
      });
      if (rf.length) refrescarTodo(rf, true).catch(function () {});
    }

    /**
     * Pide al motor las tablas (solo las que han cambiado vienen enteras) y avisa de las que han cambiado.
     * T0256 · partes: { TABLA: { clave, col, valores } } para traer solo esa parte de esas tablas.
     */
    function refrescar(nombres, fresco, partes, op) {
      partes = partes || {};
      var desde = {}, pm = {};
      nombres.forEach(function (n) {
        var m = mem[n], p = partes[n];
        if (p) { pm[n] = aMotor(p); if (m && m.entera === false && m.partes[p.clave] && m.partes[p.clave].v) desde[n] = m.partes[p.clave].v; }
        else if (m && m.entera !== false && m.v) desde[n] = m.v;
      });
      var pide = { desde: desde, fresco: !!fresco, partes: pm }, pedida = ++turno;
      if (nombres.some(function (n) { return conMarca(desde[n]); })) pide.tengo = function (n) { return mem[n] ? Object.keys(mem[n].ids).filter(function (id) { return !mem[n].ids[id]._nueva; }) : []; };
      ['prisa', 'aparte', 'enteras'].forEach(function (k) { if (op && op[k]) pide[k] = op[k]; }); // T1163: aparte y enteras
      return llamar('tablasLeer', [nombres, pide], op && op.sinConectar ? { sinConectar: true } : null).then(function (r) {
        var cambiadas = [];
        if (cerrada) return cambiadas;  // T0275: llega tarde, para una copia que ya no se usa
        if (op && op.faltan && r.faltan) r.faltan.forEach(function (n) { if (op.faltan.indexOf(n) < 0) op.faltan.push(n); }); // T1163
        nombres.forEach(function (n) {
          var t = (r.tablas || {})[n];
          if (t && guardaLocal()) bdGuardar(clave + n + '#g', Date.now()); // T0229: el motor la ha confirmado
          if (!t || ((t.igual || t.cambios) && atrasada(n, partes[n], t.v))) return;
          if (t.igual) { ponerV(n, partes[n], t.v); return; }
          if (t.cambios) { // T1160
            if (!mem[n]) return;
            var nueva = deCambios(n, t, partes[n], pedida);
            if (nueva) mem[n] = nueva;
            ponerV(n, partes[n], t.v);
            if (nueva) { guardarLocal(n); cambiadas.push(n); }
            return;
          }
          if (partes[n] && t.parte) mem[n] = deParte(n, t, partes[n]);
          else mem[n] = deMotor(n, t);
          guardarLocal(n);
          cambiadas.push(n);
        });
        cambiadas.forEach(function (n) { emitir('cambio', n, { refresco: true }); });
        return cambiadas;
      });
    }
    /** Refresca lo que hay en la copia: las tablas enteras de una vez y, de las que solo tienen partes, cada parte. */
    function refrescarTodo(nombres, fresco, op) {
      var enteras = [], ps = [];
      nombres.forEach(function (n) {
        var m = mem[n];
        // T0742: una tabla por partes que aún tiene la copia entera, por su parte viva.
        if (porPartes[n] && (!m || m.entera !== false)) { var v = {}; v[n] = parteFecha(n); ps.push(refrescar([n], fresco, v, op)); return; }
        if (!m || m.entera !== false) { enteras.push(n); return; }
        Object.keys(m.partes || {}).forEach(function (k) { var o = {}; o[n] = aMotor(m.partes[k]); o[n].clave = k; ps.push(refrescar([n], fresco, o, op)); });
      });
      if (enteras.length) ps.unshift(refrescar(enteras, fresco, null, op));
      return Promise.all(ps).then(function (rs) { return [].concat.apply([], rs); });
    }

    var api = {
      /** Avisos: 'cambio' (tabla, info) cada vez que cambia la copia; 'error' (error, info) si el motor dice que no. */
      en: function (ev, f) { (oyentes[ev] = oyentes[ev] || []).push(f); return api; },

      /**
       * Las tablas para pintar: al momento si están en memoria o en el dispositivo (y se refrescan por detrás), o
       * esperando al motor la primera vez. op: { fresco } para ir al Excel aunque el motor lo tenga guardado; { local }
       * para no refrescar por detrás (quien llama lo hará con refrescar). T0256 · op.partes: { TABLA: { clave, col,
       * valores } } para leer solo esa parte de una tabla grande (clave: un nombre para esa parte, p. ej. 'T:TEM-2026').
       * Devuelve { TABLA: [filas] } (de una tabla con partes, todas las que ya hay en la copia).
       * T0767 · op.sinConectar: si falta conectar su Excel, falla (e.conectar: su ID) sin abrir la ventana de conectar.
       */
      leer: function (nombres, op) {
        op = op || {};
        nombres = [].concat(nombres);
        var partes = {};
        for (var k in op.partes || {}) partes[k] = op.partes[k];
        // T0742: de una tabla por partes, sin pedir otra cosa, su parte viva (op.entera: la tabla entera).
        nombres.forEach(function (n) { if (porPartes[n] && !partes[n] && !op.entera) partes[n] = parteFecha(n); });
        return Promise.all(nombres.map(function (n) {
          if (tiene(n, partes[n])) return true;
          if (mem[n] || !guardaLocal()) return false;
          return Promise.all([bdLeer(clave + n), bdLeer(clave + n + '#g')]).then(function (x) {
            var g = x[0];
            // T0229: una copia sin confirmar en 7 días no se usa (se borra: se espera al motor, con el esqueleto).
            if (g && !vigente(x[1])) { g = null; bdBorrarSi(function (k) { return k === clave + n || k === clave + n + '#g'; }); }
            if (g && !mem[n]) mem[n] = deMotor(n, g);
            return tiene(n, partes[n]);
          });
        })).then(function (hay) {
          var faltan = nombres.filter(function (n, i) { return !hay[i]; });
          var fuera = function () { var r = {}; nombres.forEach(function (n) { r[n] = mem[n] ? mem[n].filas : []; }); return r; };
          var pedir = function (ns) {
            var sin = ns.filter(function (n) { return !partes[n]; });
            var ps = sin.length ? [refrescar(sin, op.fresco, null, op)] : [];
            ns.forEach(function (n) { if (partes[n]) { var o = {}; o[n] = partes[n]; ps.push(refrescar([n], op.fresco, o, op)); } });
            return Promise.all(ps);
          };
          if (!faltan.length && !op.fresco) {
            if (!op.local) porDetras(pedir(nombres)).catch(function (e) { emitir('error', e, { leer: nombres }); });
            return fuera();
          }
          return pedir(op.fresco ? nombres : faltan).then(function () {
            // Lo que ya estaba se refresca por detrás, como siempre.
            var resto = nombres.filter(function (n) { return faltan.indexOf(n) < 0; });
            if (!op.fresco && resto.length && !op.local) porDetras(pedir(resto)).catch(function (e) { emitir('error', e, { leer: resto }); });
          }).then(fuera);
        });
      },
      /** Vuelve a pedir al motor (p. ej. con el botón ↻). fresco: además, que lo lea del Excel. T0256: de una tabla con partes, cada parte. */
      refrescar: function (nombres, fresco) { return refrescarTodo([].concat(nombres), fresco); },
      /** T1163 · En directo: pone ya las filas que han cambiado y da los nombres de las que hay que leer enteras, sin leerlas
       *  (se piden con leerEnteras). El motor no lo distingue: las lee todas y no falta ninguna. */
      refrescarFilas: function (nombres) { var op = { aparte: true, faltan: [] }; return refrescarTodo([].concat(nombres), true, op).then(function () { return op.faltan; }); },
      leerEnteras: function (nombres) { return refrescarTodo([].concat(nombres), true, { enteras: true }); },
      /** T0256 · ¿Tiene ya la copia esa tabla, o esa parte ({ clave })? Para pintar al momento sin esperar. */
      tiene: function (n, p) { return tiene(n, p); },
      /**
       * T0726 · Lo que devuelve una función de una sección que ha escrito filas (r.otras = { TABLA: [filas] }: las líneas de
       * una factura, su PDF) → a la copia al momento, sin volver a leer el Excel. Como lo que llega con un alta o un cambio.
       */
      anotar: function (r) { otras(r); },
      /** T0742 · ¿Se lee esa tabla por partes (config.json · nucleo.partes)? */
      porPartes: function (n) { return !!porPartes[n]; },
      /** T0742 · Desde cuándo es la parte viva ('aaaa-mm-dd'): lo antiguo es lo cerrado de antes. '' si no va por partes. */
      desdeAntiguo: function (n) { return porPartes[n] ? desdeViva(n) : ''; },
      /** T0742 · ¿Le falta lo antiguo (se lee por partes y aún no se ha pedido)? Para «Ver más» en Historial. */
      faltaAntiguo: function (n) {
        var m = mem[n];
        if (!porPartes[n] || !m || m.entera !== false) return false;
        return !Object.keys(m.partes || {}).some(function (k) { return m.partes[k].antiguo; });
      },
      /** T0742 · Lo antiguo de una tabla por partes (cerrado y de antes de sus meses), bajo demanda. Sin partes, nada. */
      leerAntiguo: function (n) {
        if (!porPartes[n]) return Promise.resolve(api.filas(n));
        return api.leer([n], { local: true }).then(function () { var o = {}; o[n] = parteFecha(n, true); return api.leer([n], { partes: o }); });
      },
      /**
       * T0742 · Las filas de una tabla por partes con esa columna en ese valor (la historia entera de una marca en su ficha),
       * también las antiguas. Sin partes, la tabla ya está entera: nada que pedir.
       */
      leerDe: function (n, col, valor) {
        if (!porPartes[n] || valor === '' || valor == null) return Promise.resolve(api.filas(n));
        var o = {}; o[n] = { clave: col + ':' + valor, col: col, valores: [String(valor)] };
        return api.leer([n], { local: true }).then(function () { return api.leer([n], { partes: o }); });
      },
      /** T0229 · Cuántas lecturas van por detrás de lo ya pintado (0: al día). */
      leyendo: function () { return leyendo; },
      /** Filas de la copia (las que ya se han leído). */
      filas: function (n) { return mem[n] ? mem[n].filas : []; },
      fila: function (n, id) { return mem[n] ? mem[n].ids[String(id)] || null : null; },
      /** T0257: columnas de una tabla ya leída, en su orden (también si todavía no tiene filas). */
      columnas: function (n) { return mem[n] ? mem[n].cols.slice() : []; },
      /** Cambios sin confirmar todavía (para avisar antes de cerrar la página). */
      pendientes: function () { return pendientes; },
      /** T0275 · De quién es la copia (su correo; '' si es solo memoria o la del negocio). */
      persona: function () { return persona; },
      /**
       * T0275 · Deja de usar esta copia (entra otra persona en la misma página): lo que aún llegue del motor ya no se guarda
       * en el dispositivo ni avisa, y no se refresca al volver a la pestaña.
       */
      cerrar: function () { cerrada = true; mem = {}; document.removeEventListener('visibilitychange', alVolver); },

      /**
       * Cambia columnas de una fila: la pantalla, al momento; el Excel, por detrás. Devuelve la promesa del motor.
       * op (T0254): { fn, args } para que el cambio lo haga una función de la sección en lugar de tablasActualizar.
       */
      actualizar: function (n, id, cambios, op) {
        id = String(id);
        var f = api.fila(n, id);
        if (!f) return Promise.reject(new Error('No tengo ' + id + ' en ' + n + ': actualiza la página.'));
        var antes = {}, cuenta = 0;
        for (var k in cambios) { if (!igual(f[k], cambios[k])) cuenta++; antes[k] = f[k]; }
        if (!cuenta) return Promise.resolve({ fila: f, cambios: 0 });
        for (k in cambios) f[k] = cambios[k];
        f._pendiente = (f._pendiente || 0) + 1;
        var kq = n + '|' + id;
        (enVuelo[kq] = enVuelo[kq] || []).push(cambios);
        pendientes++;
        emitir('cambio', n, { id: id, optimista: true });
        var fin = function () {
          pendientes--;
          var l = enVuelo[kq] || [], i = l.indexOf(cambios);
          if (i >= 0) l.splice(i, 1);
          if (!l.length) delete enVuelo[kq];
          var g = api.fila(n, id) || f;
          g._pendiente = Math.max((g._pendiente || 1) - 1, 0);
          if (!g._pendiente) delete g._pendiente;
          return g;
        };
        var p = (colas[kq] || Promise.resolve()).catch(function () {}).then(function () {
          return op && op.fn ? llamar(op.fn, op.args || []) : llamar('tablasActualizar', [n, id, cambios, { antes: antes }]);
        }).then(function (r) {
          var g = fin();
          guardadas[kq] = ++turno; // T1160
          // Lo que ha quedado en el Excel (puede traer columnas que ha cambiado otra persona), salvo lo que sigue en vuelo.
          for (var c in r.fila) if (!(enVuelo[kq] || []).some(function (x) { return c in x; })) g[c] = r.fila[c];
          guardarLocal(n);
          emitir('cambio', n, { id: id, confirmado: true });
          otras(r);
          return r;
        }, function (e) {
          var g = fin();
          // Se deshace lo que puso este cambio, si nadie lo ha vuelto a cambiar en la pantalla mientras.
          for (var c in cambios) if (igual(g[c], cambios[c])) g[c] = antes[c];
          emitir('cambio', n, { id: id, deshecho: true });
          emitir('error', e, { tabla: n, id: id, cambios: cambios });
          avisar('No se ha guardado: ' + limpio(e.message));
          if (/^CAMBIADO:/.test(e.message)) refrescarTodo([n], true).catch(function () {});
          throw e;
        });
        colas[kq] = p;
        p.catch(function () {});
        return p;
      },

      /**
       * Alta: la fila sale al momento (con _nueva y un ID provisional) y toma su ID cuando lo da el motor.
       * op.fn (opcional): una función de la sección que hace el alta en el motor y devuelve lo mismo que tablasCrear
       * ({ id, fila, v }), con otras si ha cambiado más filas. Recibe op.args (T0254) o, si no hay, [valores] (T0257:
       * economiaEmitir, que pone el número de la factura).
       * T0724 · op.callado: si el motor dice que no, sin el aviso de siempre (quien llama lo dice donde se ve, en palabras).
       */
      crear: function (n, valores, op) {
        op = op || {};
        var m = mem[n] || (mem[n] = { cols: Object.keys(valores), filas: [], ids: {}, v: '', clave: 'ID', entera: true, partes: {} });
        var tmp = 'nueva-' + (++nuevos), f = copia(valores);
        f[m.clave] = tmp; f._nueva = true; f._pendiente = 1;
        m.filas.push(f); m.ids[tmp] = f;
        pendientes++;
        emitir('cambio', n, { id: tmp, optimista: true });
        return (op.fn ? llamar(op.fn, op.args || [valores]) : llamar('tablasCrear', [n, valores])).then(function (r) {
          pendientes--;
          delete m.ids[tmp];
          delete f._nueva; delete f._pendiente;
          for (var c in r.fila) f[c] = r.fila[c];
          guardadas[n + '|' + r.id] = ++turno; // T1160
          var mm = mem[n];
          if (mm !== m) { if (!mm.ids[r.id]) { mm.filas.push(f); mm.ids[r.id] = f; } else { mm.filas.splice(mm.filas.indexOf(f), 1); } }
          else m.ids[r.id] = f;
          // T0742: lo nuevo es de la parte viva (así se guarda en el dispositivo hasta que la viva se vuelva a leer).
          var mv = mem[n];
          if (porPartes[n] && mv && mv.entera === false) Object.keys(mv.partes || {}).forEach(function (k) { if (k.indexOf('viva:') === 0) (mv.partes[k].ids = mv.partes[k].ids || []).push(String(r.id)); });
          guardarLocal(n);
          emitir('cambio', n, { id: r.id, antes: tmp, confirmado: true });
          otras(r);
          return r;
        }, function (e) {
          pendientes--;
          var mm = mem[n] || m, i = mm.filas.indexOf(f);
          if (i >= 0) mm.filas.splice(i, 1);
          delete mm.ids[tmp];
          emitir('cambio', n, { id: tmp, deshecho: true });
          emitir('error', e, { tabla: n, valores: valores });
          if (!op.callado) avisar('No se ha creado: ' + limpio(e.message)); // T0724: op.callado, quien llama lo dice a su manera
          throw e;
        });
      },

      /**
       * Borrar: la fila se quita de la pantalla al momento. El motor la marca «Eliminada» si su tabla tiene ese estado
       * (entonces vuelve, con ESTADO Eliminada) o la borra del Excel. Si dice que no, vuelve a su sitio.
       * T0722 · op.con: [{ tabla, campo }], lo que se va con ella (las personas de contacto de una marca), en la misma llamada:
       * el motor comprueba antes todos los usos y, si algo bloquea, no borra nada. Lo que se ha ido sale de su tabla al momento.
       * T0797 · op.fn, op.args y op.callado, como en crear: la borra esa función (con lo de op.con) y no tablasBorrar.
       */
      borrar: function (n, id, op) {
        var con = (op && op.con) || [];
        id = String(id);
        var m = mem[n], f = api.fila(n, id);
        if (!f) return Promise.reject(new Error('No tengo ' + id + ' en ' + n + ': actualiza la página.'));
        var i = m.filas.indexOf(f);
        m.filas.splice(i, 1); delete m.ids[id];
        pendientes++;
        var kq = n + '|' + id;
        borrando[kq] = 1; // T1160
        emitir('cambio', n, { id: id, optimista: true, borrada: true });
        var p = (colas[kq] || Promise.resolve()).catch(function () {}).then(function () { return op && op.fn ? llamar(op.fn, op.args || [id]) : llamar('tablasBorrar', con.length ? [n, id, { con: con }] : [n, id]); }).then(function (r) {
          pendientes--;
          delete borrando[kq]; guardadas[kq] = ++turno; // T1160
          r = r || {};
          if (op && op.fn && con.length) {
            r.con = {};
            con.forEach(function (x) { var mt = mem[x.tabla]; r.con[x.tabla] = !mt ? [] : mt.filas.filter(function (y) { return String(y[x.campo]) === id; }).map(function (y) { return String(y[mt.clave]); }); });
          }
          Object.keys((r && r.con) || {}).forEach(function (t) {
            var mt = mem[t]; if (!mt || !r.con[t].length) return;
            r.con[t].forEach(function (x) { var fx = mt.ids[String(x)]; if (fx) { mt.filas.splice(mt.filas.indexOf(fx), 1); delete mt.ids[String(x)]; } });
            guardarLocal(t);
            emitir('cambio', t, { borradas: r.con[t] });
          });
          if (r.eliminada && r.fila) { var mm = mem[n]; for (var c in r.fila) f[c] = r.fila[c]; if (!mm.ids[id]) { mm.filas.splice(Math.min(i, mm.filas.length), 0, f); mm.ids[id] = f; } }
          guardarLocal(n);
          emitir('cambio', n, { id: id, confirmado: true });
          otras(r);
          return r;
        }, function (e) {
          pendientes--;
          delete borrando[kq];
          var mm = mem[n];
          if (!mm.ids[id]) { mm.filas.splice(Math.min(i, mm.filas.length), 0, f); mm.ids[id] = f; }
          emitir('cambio', n, { id: id, deshecho: true });
          emitir('error', e, { tabla: n, id: id });
          if (!(op && op.callado)) avisar('No se ha borrado: ' + limpio(e.message));
          throw e;
        });
        colas[kq] = p;
        p.catch(function () {});
        return p;
      }
    };

    // Al volver a la pestaña, se refresca lo que se ha leído; al cerrarla con cambios en vuelo, se avisa.
    // T0987: un momento después (VOLVER) y con red, no en el mismo instante: el ordenador que despierta o la pestaña escondida
    // horas aún no tiene conexión, y lo que sale entonces se quedaba minutos colgado (Telas, 01/12: 345 y 350 s).
    var tVolver = null;
    function alVolver() {
      if (document.visibilityState !== 'visible' || cerrada) return;
      if (tVolver) clearTimeout(tVolver);
      tVolver = null;
      // T1160: si se sabe pedir solo lo que ha cambiado, en el acto, con un tope de tiempo y cortando la petición si no llega.
      var ns = Object.keys(mem), con = ns.length && ns.every(function (n) {
        var m = mem[n], ks = Object.keys(m.partes || {});
        return m.entera !== false ? conMarca(m.v) : ks.length > 0 && ks.every(function (k) { return conMarca(m.partes[k].v); });
      });
      if (con && !(typeof navigator !== 'undefined' && navigator.onLine === false)) {
        // T1163: lo que haya que leer entero, en cuanto llega lo demás (la red ya contesta).
        var op = { prisa: PRISA, faltan: [] };
        porDetras(refrescarTodo(ns, false, op).then(function () { if (op.faltan.length && !cerrada) porDetras(refrescarTodo(op.faltan, false, { enteras: true })).catch(function () {}); })).catch(masTarde);
      }
      else masTarde();
    }
    function masTarde() {
      if (tVolver) clearTimeout(tVolver);
      tVolver = setTimeout(function () {
        tVolver = null;
        if (document.visibilityState !== 'visible' || cerrada) return;
        if (typeof navigator !== 'undefined' && navigator.onLine === false) { window.addEventListener('online', alVolver, { once: true }); return; }
        var ns = Object.keys(mem);
        if (ns.length) porDetras(refrescarTodo(ns)).catch(function () {});
      }, VOLVER);
    }
    document.addEventListener('visibilitychange', alVolver);
    window.addEventListener('beforeunload', function (e) { if (pendientes && !cerrada) { e.preventDefault(); e.returnValue = ''; } });
    return api;
  }

  window.UT = { crear: crear, olvidar: olvidar, vigente: vigente, CADUCA: CADUCA }; // T0229: vigente y CADUCA, para las pruebas
})();
