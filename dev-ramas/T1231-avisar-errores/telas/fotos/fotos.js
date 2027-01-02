/*
 * web/telas/fotos/fotos.js · T0792 · Hacer la foto de una tela desde el iPhone (maqueta con el visto bueno de Javi, 24/12/2026:
 * https://claude.ai/artifact/PoPGfPkMrBAeuW1sJRweV2).
 *
 * La abre el botón «Hacer foto» de ACCIONES (clientes/telas/plataforma/secciones/telas.json): en la ficha de una tela, bajo
 * su foto, y en el menú de «Añadir» de Mis telas («Foto de una tela»). Se carga también al abrir Mis telas («cargar»), para
 * subir lo que quedó sin cobertura y decirlo en la línea de encima de la lista («2 fotos por subir»).
 *
 *   Cámara      la de la web, a oscuras, con un cuadro (lo que se guarda), su rejilla y un nivel que avisa si el móvil no
 *               está paralelo a la tela (sobre la mesa o colgada), sin bloquear el botón. Sin cámara, «Elegir de la galería».
 *   Foto        cuadrada, recortada a lo que había en el cuadro, en 1600 y 640 px (como T0773), en JPEG nuevo: al rehacerla
 *               no queda nada de dentro del archivo (ni la ubicación, ni la hora, ni el móvil).
 *   La tela     desde la ficha, la suya; desde «Añadir», se elige después: «bor4» encuentra los colores de BOR-004, y «Color
 *               nuevo» da de alta el siguiente (BOR-004-04) con solo su color. «Guardar sin tela» la deja para elegirla luego.
 *               Si la tela ya tenía foto, pregunta antes de cambiarla; la de antes queda en el almacén y en el historial.
 *   Por subir   se guarda en el móvil (IndexedDB) al momento y se sube cuando hay conexión: al abrir Mis telas, al volver la
 *               cobertura y cada 30 s mientras quede algo. No se borra del móvil hasta que está arriba y en su tela.
 * Las fotos van al cubo público «fotos» (telas/<huella>-g.jpg y -m.jpg) y TELAS.ENLACE_FOTO guarda la grande.
 */
(function () {
  'use strict';

  var CUBO = 'fotos', LADO_G = 1600, LADO_M = 640, CALIDAD = 0.84, GRADOS_RECTO = 5, CADA = 30000;
  var BD = 'telas-fotos', ALMACEN = 'cola';

  /* ======================= lo que no pinta (las pruebas lo llaman en node) ======================= */

  /** Sin tildes ni mayúsculas, con la del núcleo (T0736: una sola forma de buscar). */
  function plano(s) { var t = String(s == null ? '' : s); return window.UN && window.UN.plano ? window.UN.plano(t) : t.toLowerCase(); }
  /** «BOR-004-01» → «bor41»: sin guiones, mayúsculas ni ceros a la izquierda de cada número. */
  function compacto(s) {
    return plano(s)
      .split(/[^a-z0-9]+/).map(function (p) { return /^\d+$/.test(p) ? String(+p) : p; }).join('');
  }
  /** Las telas que encajan con lo escrito, agrupadas por diseño: [{ diseno, telas: [fila] }], las del diseño exacto primero. */
  function buscar(telas, q, max) {
    var c = compacto(q), palabras = plano(q).split(/\s+/).filter(Boolean);
    var sale = (telas || []).filter(function (t) {
      if (!c) return true;
      if (compacto(t.ID).indexOf(c) === 0 || compacto(t.ID_DISENO).indexOf(c) === 0) return true;
      var hay = plano(String(t.ID || '') + ' ' + String(t.COLOR || '') + ' ' + String(t.REF_PROVEEDOR || ''));
      return palabras.length > 0 && palabras.every(function (p) { return hay.indexOf(p) >= 0; });
    });
    if (!c) sale = sale.slice(-(max || 30)).reverse(); // sin buscar, las últimas que se dieron de alta
    var grupos = [], de = {};
    sale.slice(0, max || 30).forEach(function (t) {
      var d = String(t.ID_DISENO || '');
      if (!de[d]) { de[d] = { diseno: d, telas: [] }; grupos.push(de[d]); }
      de[d].telas.push(t);
    });
    grupos.forEach(function (g) { g.telas.sort(function (a, b) { return String(a.ID).localeCompare(String(b.ID)); }); });
    if (c) grupos.sort(function (a, b) { return (compacto(a.diseno) === c ? 0 : 1) - (compacto(b.diseno) === c ? 0 : 1); });
    return grupos;
  }
  /** El código del siguiente color de un diseño: «BOR-004» con 01 a 03 → «BOR-004-04» (dos cifras, o las que ya usa). */
  function siguienteColor(telas, diseno) {
    var d = String(diseno || ''), max = 0, cifras = 2;
    (telas || []).forEach(function (t) {
      var id = String(t.ID || '');
      if (id.indexOf(d + '-') !== 0) return;
      var r = id.slice(d.length + 1);
      if (!/^\d+$/.test(r)) return;
      cifras = Math.max(cifras, r.length);
      max = Math.max(max, +r);
    });
    var n = String(max + 1);
    while (n.length < cifras) n = '0' + n;
    return d + '-' + n;
  }
  /** Inclinación respecto a la tela, en grados: la menor entre el móvil tumbado (tela en la mesa) y de pie (tela colgada). */
  function inclinacion(beta, gamma) {
    if (typeof beta !== 'number' || typeof gamma !== 'number' || !isFinite(beta) || !isFinite(gamma)) return null;
    var tumbado = Math.max(Math.abs(beta), Math.abs(gamma)), dePie = Math.max(Math.abs(Math.abs(beta) - 90), Math.abs(gamma));
    return Math.round(Math.min(tumbado, dePie));
  }
  /** Qué trozo de la imagen de la cámara (vw × vh, pintada con object-fit: cover en una caja ew × eh) cae dentro del cuadro
   *  (lado px, centrado en la caja) → { x, y, lado } en píxeles de la cámara. */
  function recorte(vw, vh, ew, eh, lado) {
    var k = Math.max(ew / vw, eh / vh), visW = ew / k, visH = eh / k, l = Math.min(lado / k, vw, vh);
    var x = (vw - visW) / 2 + (visW - l) / 2, y = (vh - visH) / 2 + (visH - l) / 2;
    return { x: Math.max(0, Math.round(x)), y: Math.max(0, Math.round(y)), lado: Math.round(l) };
  }
  /** Lo que dice la línea de encima de la lista, o null si no hay nada por subir. */
  function textoAviso(cola, conRed, subiendo) {
    var n = (cola || []).length;
    if (!n) return null;
    var mal = cola.filter(function (x) { return x.error; }).length, sinTela = cola.filter(function (x) { return !x.tela && !x.nuevo; }).length;
    var t = n === 1 ? '1 foto por subir' : n + ' fotos por subir';
    var sub = mal ? (mal === 1 ? 'Una no se ha podido subir: toca para verla.' : mal + ' no se han podido subir: toca para verlas.') :
      sinTela ? (sinTela === 1 ? 'Una espera a que elijas su tela.' : sinTela + ' esperan a que elijas su tela.') :
      subiendo ? 'Subiendo…' : conRed ? 'Se están subiendo.' : 'Se suben solas cuando haya cobertura.';
    return { texto: t, sub: sub };
  }
  function hex(buf) { return [].map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ======================= la cola, en el móvil ======================= */

  var memoria = []; // sin IndexedDB (modo privado): la cola vive mientras la página está abierta
  function bd() {
    return new Promise(function (ok, ko) {
      if (typeof indexedDB === 'undefined') { ko(new Error('sin IndexedDB')); return; }
      var r = indexedDB.open(BD, 1);
      r.onupgradeneeded = function () { r.result.createObjectStore(ALMACEN, { keyPath: 'id' }); };
      r.onsuccess = function () { ok(r.result); };
      r.onerror = function () { ko(r.error); };
    });
  }
  function enBd(modo, fn) {
    return bd().then(function (db) {
      return new Promise(function (ok, ko) {
        var tx, st, res;
        try { tx = db.transaction(ALMACEN, modo); st = tx.objectStore(ALMACEN); res = fn(st); } catch (e) { db.close(); ko(e); return; }
        tx.oncomplete = function () { ok(res && 'result' in res ? res.result : undefined); db.close(); };
        tx.onerror = function () { ko(tx.error); db.close(); };
      });
    });
  }
  // Las fotos van como bytes (ArrayBuffer), no como Blob: Safari (también en el iPhone) no siempre guarda un Blob en IndexedDB.
  function aBytes(x) {
    var y = Object.assign({}, x);
    return Promise.all(['g', 'm'].map(function (k) { return x[k] && typeof x[k].arrayBuffer === 'function' ? x[k].arrayBuffer() : Promise.resolve(x[k]); }))
      .then(function (bs) { y.g = bs[0]; y.m = bs[1]; return y; });
  }
  function deBytes(x) {
    ['g', 'm'].forEach(function (k) { if (x[k] && !(typeof Blob !== 'undefined' && x[k] instanceof Blob)) x[k] = new Blob([x[k]], { type: 'image/jpeg' }); });
    return x;
  }
  function enOrden(l) { return l.sort(function (a, b) { return a.creada - b.creada; }); }
  var Cola = {
    todas: function () {
      return enBd('readonly', function (st) { return st.getAll(); }).then(function (l) { return l || []; }, function () { return []; })
        .then(function (l) { return enOrden(l.map(deBytes).concat(memoria.filter(function (m) { return !l.some(function (x) { return x.id === m.id; }); }))); });
    },
    poner: function (x) {
      memoria = memoria.filter(function (y) { return y.id !== x.id; });
      return aBytes(x).then(function (y) { return enBd('readwrite', function (st) { st.put(y); }); })
        .then(null, function () { memoria.push(x); }); // sin IndexedDB (modo privado): mientras la página siga abierta
    },
    quitar: function (id) {
      memoria = memoria.filter(function (y) { return y.id !== id; });
      return enBd('readwrite', function (st) { st.delete(id); }).then(null, function () {});
    }
  };

  /* ======================= la foto ======================= */

  function aBlob(canvas) {
    return new Promise(function (ok, ko) { canvas.toBlob(function (b) { if (b) ok(b); else ko(new Error('no se ha podido hacer la foto')); }, 'image/jpeg', CALIDAD); });
  }
  /** De una fuente (vídeo, imagen) y su recorte cuadrado, las dos fotos y su huella. */
  function preparar(fuente, r) {
    var hacer = function (lado) {
      var c = document.createElement('canvas'), l = Math.min(lado, r.lado);
      c.width = c.height = l;
      var x = c.getContext('2d');
      x.imageSmoothingQuality = 'high';
      x.drawImage(fuente, r.x, r.y, r.lado, r.lado, 0, 0, l, l);
      return aBlob(c);
    };
    return Promise.all([hacer(LADO_G), hacer(LADO_M)]).then(function (bs) {
      return bs[0].arrayBuffer().then(function (buf) {
        var huella = crypto && crypto.subtle ? crypto.subtle.digest('SHA-256', buf).then(function (h) { return hex(h).slice(0, 32); }) :
          Promise.resolve(Date.now().toString(16) + Math.random().toString(16).slice(2, 18));
        return huella.then(function (h) { return { g: bs[0], m: bs[1], huella: h }; });
      });
    });
  }

  /* ======================= subir ======================= */

  var o0 = null, subiendo = false, reloj = null;
  function hayRed() { return typeof navigator === 'undefined' || navigator.onLine !== false; }
  function filas(o, t) { try { return (o.tablas && o.tablas.filas(t)) || []; } catch (e) { return []; } }

  /** Lo que lleva una tela nueva (el «nueva» del botón: { ID_ESTADO: "Candidata" }), con el nombre pasado a su ID por las
   *  tablas de «refs» ({ ID_ESTADO: "ESTADOS_TELA" }). Lo que no se encuentra no va: mejor sin estado que sin tela. */
  function valoresNueva(o) {
    var b = o.boton || {}, v = {};
    Object.keys(b.nueva || {}).forEach(function (k) {
      var x = b.nueva[k], t = b.refs && b.refs[k];
      if (!t) { v[k] = x; return; }
      var f = filas(o, t).filter(function (r) { return String(r.ID) === String(x) || compacto(r.NOMBRE) === compacto(x); })[0];
      if (f) v[k] = f.ID;
    });
    return v;
  }
  function subirUna(o, x) {
    var tela = x.tela;
    var alta = x.tela || !x.nuevo ? Promise.resolve() : (function () {
      tela = siguienteColor(filas(o, 'TELAS'), x.nuevo.diseno);
      var v = Object.assign(valoresNueva(o), { ID: tela, ID_DISENO: x.nuevo.diseno, COLOR: x.nuevo.color });
      return Promise.resolve(o.tablas.crear('TELAS', v)).then(function (r) {
        tela = (r && r.fila && r.fila.ID) || tela;
        x.tela = tela; x.nuevo = null;
        return Cola.poner(x);
      });
    })();
    var subir = function (blob, suf) {
      // El nombre es su huella: si ya estaba (se cortó a medias), se vuelve a subir encima, igual.
      return o.llamar('archivo_subir', [{ cubo: CUBO, ruta: 'telas/' + x.huella + '-' + suf + '.jpg', archivo: blob, tipo: 'image/jpeg', sobrescribir: true }])
        .then(function (r) { return r && r.publica; });
    };
    return alta.then(function () { return subir(x.m, 'm'); }).then(function () { return subir(x.g, 'g'); }).then(function (url) {
      if (!url) throw new Error('el almacén no ha dicho dónde está la foto');
      return Promise.resolve(o.tablas.actualizar('TELAS', tela, { ENLACE_FOTO: url }));
    }).then(function () {
      if (typeof o.refrescarFicha === 'function') { try { o.refrescarFicha(tela); } catch (e) { /* la lista ya la tiene */ } }
      return Cola.quitar(x.id);
    });
  }
  /** Sube lo que se pueda, una a una y en orden. Las que no tienen tela esperan; las que fallan, lo apuntan. */
  function subirTodo() {
    var o = o0;
    if (!o || subiendo || !hayRed()) return Promise.resolve();
    subiendo = true;
    return Cola.todas().then(function (cola) {
      var listas = cola.filter(function (x) { return x.tela || x.nuevo; });
      if (listas.length) avisar();
      return listas.reduce(function (p, x) {
        return p.then(function () {
          return subirUna(o, x).then(function () { x.subida = true; }, function (e) {
            x.error = (e && e.message) || String(e); x.intentos = (x.intentos || 0) + 1;
            return Cola.poner(x);
          });
        });
      }, Promise.resolve()).then(function () {
        var n = listas.filter(function (x) { return x.subida; }).length;
        if (n && o.aviso) o.aviso(n === 1 ? 'Foto subida.' : n + ' fotos subidas.');
      });
    }).then(fin, fin);
    function fin() { subiendo = false; avisar(); }
  }
  var colaVista = [];
  function avisar() {
    Cola.todas().then(function (l) {
      colaVista = l;
      if (o0 && o0.repintar) o0.repintar();
      if (reloj) { clearInterval(reloj); reloj = null; }
      if (l.some(function (x) { return x.tela || x.nuevo; })) reloj = setInterval(subirTodo, CADA);
      if (abiertaCola) abiertaCola();
    });
  }
  function guardar(foto, tela, nuevo) {
    var x = { id: 'f-' + Date.now() + '-' + Math.random().toString(16).slice(2, 8), creada: Date.now(), huella: foto.huella, g: foto.g, m: foto.m, tela: tela || '', nuevo: nuevo || null };
    return Cola.poner(x).then(function () { avisar(); setTimeout(subirTodo, 50); return x; });
  }

  /* ======================= la pantalla ======================= */

  var CSS = '' +
    '.tf-velo{position:fixed;inset:0;z-index:60;display:flex;flex-direction:column;font-family:var(--fuente-texto,system-ui,sans-serif);background:var(--color-fondo,#FAFAF7);color:var(--color-texto,#1C1B18);padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom)}' +
    '.tf-velo button{font:inherit;cursor:pointer}' +
    '.tf-velo button:focus-visible,.tf-velo input:focus-visible{outline:2px solid var(--color-accion,#5E6B3D);outline-offset:2px}' +
    '.tf-cab{display:flex;align-items:center;gap:12px;padding:10px 16px}' +
    '.tf-cab h2{margin:0;font:400 26px/1.1 var(--fuente-display,Georgia,serif);flex:1}' +
    '.tf-x{width:44px;height:44px;flex:none;border:1px solid var(--color-linea,#E1DDD3);border-radius:var(--radio,6px);background:var(--color-superficie,#fff);color:inherit;font-size:22px;line-height:1}' +
    '.tf-oscura{background:#0E0E0C;color:#fff}.tf-oscura .tf-x{background:transparent;border-color:#ffffff40}' +
    '.tf-para{flex:1;font-size:14px}.tf-para small{display:block;color:#C9C6BD;font-size:12px}' +
    '.tf-visor{position:relative;flex:1;min-height:0;overflow:hidden}' +
    '.tf-visor video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}' +
    '.tf-cuadro{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);border:2px solid #fff;border-radius:4px;box-shadow:0 0 0 2000px rgba(0,0,0,.55);' +
      'background:linear-gradient(#fff5,#fff5) 33.33% 0/1px 100% no-repeat,linear-gradient(#fff5,#fff5) 66.66% 0/1px 100% no-repeat,linear-gradient(#fff5,#fff5) 0 33.33%/100% 1px no-repeat,linear-gradient(#fff5,#fff5) 0 66.66%/100% 1px no-repeat}' +
    '.tf-guia{position:absolute;left:0;right:0;bottom:12px;text-align:center;padding:0 24px;font-size:14px}' +
    '.tf-nivel{display:inline-flex;gap:8px;align-items:center;font-weight:600;margin-bottom:6px}' +
    '.tf-bur{width:70px;height:16px;border:1.5px solid #fff8;border-radius:99px;position:relative}' +
    '.tf-bur i{position:absolute;top:2px;left:calc(50% - 6px);width:12px;height:9px;border-radius:99px;background:#B9C98A;transition:left .15s}' +
    '.tf-mal .tf-bur i{background:#E3A64B}' +
    '.tf-guia p{margin:0;color:#E7E5DE}' +
    '.tf-msg{position:absolute;inset:0;display:grid;place-items:center;text-align:center;padding:32px;font-size:15px;color:#E7E5DE}' +
    '.tf-disparo{display:flex;justify-content:space-around;align-items:center;height:116px;flex:none}' +
    '.tf-obt{width:72px;height:72px;border-radius:50%;border:4px solid #fff;background:transparent;display:grid;place-items:center;padding:0}' +
    '.tf-obt i{width:56px;height:56px;border-radius:50%;background:#fff}.tf-obt:disabled{opacity:.4}' +
    '.tf-lado{width:84px;min-height:44px;border:0;background:transparent;color:#E7E5DE;font-size:13px}' +
    '.tf-cuerpo{flex:1;min-height:0;overflow:auto;padding:0 16px 16px}' +
    '.tf-foto{display:block;width:100%;max-width:520px;aspect-ratio:1;object-fit:cover;border-radius:8px;margin:4px auto 0;background:var(--color-bloque,#F1F0EB)}' +
    '.tf-nota{font-size:13px;color:var(--color-suave,#5F594F);margin:10px auto 0;max-width:520px}' +
    '.tf-pie{display:flex;gap:10px;padding:12px 16px 16px;flex:none;max-width:552px;width:100%;margin:0 auto}' +
    '.tf-pie .u-btn{flex:1;min-height:46px;justify-content:center}' +
    '.tf-buscar{display:block;width:100%;height:44px;font-size:16px;padding:0 12px;border:1px solid var(--color-borde-campo,#CFCBC1);border-radius:var(--radio,6px);background:var(--color-superficie,#fff);color:inherit;margin:0 0 6px}' +
    '.tf-g{margin:14px 0 6px;font-size:13px;color:var(--color-suave,#5F594F)}.tf-g b{color:var(--color-texto,#1C1B18);font-weight:600}' +
    '.tf-lista{border:1px solid var(--color-linea,#E1DDD3);border-radius:12px;overflow:hidden;background:var(--color-superficie,#fff)}' +
    '.tf-it{display:flex;gap:10px;align-items:center;width:100%;min-height:58px;padding:8px 12px;border:0;border-bottom:1px solid var(--color-linea,#E1DDD3);background:transparent;color:inherit;text-align:left}' +
    '.tf-it:last-child{border-bottom:0}' +
    '.tf-it img,.tf-it .tf-sin{width:40px;height:40px;border-radius:5px;object-fit:cover;flex:none;background:var(--color-bloque,#F1F0EB)}' +
    '.tf-it b{display:block;font-size:15px;font-weight:600}.tf-it small{display:block;font-size:13px;color:var(--color-suave,#5F594F)}' +
    '.tf-it .tf-der{margin-left:auto;font-size:13px;color:var(--color-suave,#5F594F);text-align:right;flex:none}' +
    '.tf-nuevo{color:var(--color-principal-oscuro,#3F4B36);font-weight:600}' +
    '.tf-vacia{padding:16px 0;color:var(--color-suave,#5F594F);font-size:14px}' +
    '.tf-hoja{position:fixed;left:0;right:0;bottom:0;z-index:61;background:var(--color-superficie,#fff);color:var(--color-texto,#1C1B18);border-radius:14px 14px 0 0;padding:18px 16px calc(18px + env(safe-area-inset-bottom));box-shadow:var(--sombra-flota,0 -6px 24px rgba(0,0,0,.15));max-width:560px;margin:0 auto}' +
    '.tf-hoja h3{margin:0 0 6px;font-size:17px}.tf-hoja p{margin:0 0 14px;font-size:14px;color:var(--color-suave,#5F594F)}' +
    '.tf-hoja label{display:block;font-size:13px;color:var(--color-suave,#5F594F);margin:0 0 8px}' +
    '.tf-hoja input{display:block;width:100%;height:44px;font-size:16px;padding:0 12px;border:1px solid var(--color-borde-campo,#CFCBC1);border-radius:var(--radio,6px);margin:0 0 4px;background:var(--color-fondo,#FAFAF7);color:inherit}' +
    '.tf-hoja .tf-ay{font-size:12.5px;color:var(--color-suave,#5F594F);margin:0 0 18px}' +
    '.tf-botones{display:flex;gap:10px}.tf-botones .u-btn{flex:1;min-height:46px;justify-content:center}' +
    '.tf-velo-h{position:fixed;inset:0;z-index:60;background:rgba(0,0,0,.3)}' +
    '.tf-hecho{position:fixed;left:16px;right:16px;bottom:calc(88px + env(safe-area-inset-bottom));z-index:62;max-width:520px;margin:0 auto;background:var(--color-texto,#1C1B18);color:var(--color-fondo,#FAFAF7);border-radius:10px;padding:12px 14px;display:flex;gap:10px;align-items:center;font-size:14px}' +
    '.tf-hecho span{flex:1}.tf-hecho button{border:0;background:transparent;color:#B9C98A;font-weight:600;min-height:44px;padding:0 6px}' +
    '.tf-barra{height:4px;border-radius:2px;background:var(--color-bloque,#F1F0EB);margin-top:5px;overflow:hidden}.tf-barra i{display:block;height:100%;width:40%;background:var(--color-accion,#5E6B3D)}' +
    '.tf-mal{color:var(--color-error,#A33A2B)}' +
    '@media (prefers-reduced-motion: reduce){.tf-bur i{transition:none}}';
  function estilos() {
    if (document.getElementById('tf-css')) return;
    var st = document.createElement('style'); st.id = 'tf-css'; st.textContent = CSS; document.head.appendChild(st);
  }

  var abiertaCola = null; // repinta «Por subir» si está abierta

  /** La vista. o: lo de la sección Listado (fila, crudo, codigo, imagen, aviso, tablas, llamar, repintar, desde, boton). */
  function abrir(o) {
    estilos();
    if (!o0) arrancar(o);
    if (o.desde === 'aviso') { abrirCola(o); return Promise.resolve(); }
    var tela = o.desde === 'ficha' ? String((o.crudo && o.crudo.ID) || o.codigo || '') : '';
    camara(o, tela);
    return Promise.resolve();
  }

  /* T1129 · ATRÁS (el gesto o el botón) cierra solo lo que está encima, y no la ficha de debajo ni la página: cada cosa que se
     abre pone un paso en el historial y, al cerrarla con su botón, se quita. El marco (nucleo.js) no se entera de esos pasos.
     La misma pieza en ambientes.js y fotos.js, que se cargan sueltos (probar-catalogo.js mira que no cambie una sin la otra).
     poner(cerrar) → quitar(), que se llama al cerrar, venga de donde venga. */
  var ATRAS = window.TELAS_ATRAS || (window.TELAS_ATRAS = (function () {
    var capas = [], puestas = 0, volviendo = false, pedido = false, puesto = 0, oye = false;
    /** El historial, con tantos pasos como cosas abiertas (luego: así pasar de una pantalla a otra no lo toca). */
    function cuadrar() {
      pedido = false;
      if (volviendo) return;
      while (puestas < capas.length) { puestas++; puesto = Date.now(); window.history.pushState(Object.assign({}, window.history.state, { encima: puestas }), ''); }
      if (puestas > capas.length) { var n = puestas - capas.length; puestas = capas.length; volviendo = true; window.history.go(-n); }
    }
    function luego() { if (!pedido) { pedido = true; window.setTimeout(cuadrar, 0); } }
    function alVolver(e) {
      if (!volviendo && !puestas) return; // es de otro: la ficha o la sección
      e.stopImmediatePropagation();
      if (volviendo) { volviendo = false; cuadrar(); return; }
      var sinPaso = capas.length > puestas; // T1109: lo último se acaba de abrir y aún no ha puesto su paso: atrás es solo suyo
      var quedan = Math.min(puestas - 1, Number(e.state && e.state.encima) || 0);
      // T1189: atrás tocado con la página ocupada, justo antes de poner el paso: el navegador vuelve uno de más, y sigue siendo solo de lo último
      if (quedan < puestas - 1 && Date.now() - puesto < 1000) sinPaso = true;
      puestas = quedan;
      capas.slice(sinPaso ? -1 : puestas).reverse().forEach(function (c) { c.cerrar(); });
      luego();
    }
    return { poner: function (cerrar) {
      var c = { cerrar: cerrar };
      if (!oye) { oye = true; window.addEventListener('popstate', alVolver, true); }
      capas.push(c); luego();
      return function () { var i = capas.indexOf(c); if (i >= 0) { capas.splice(i, 1); luego(); } };
    } };
  })());
  /* FIN DE ATRÁS */

  /** Una pantalla a toda la página; devuelve { velo, $, cerrar }. */
  function pantalla(clase, html, alCerrar) {
    var antes = document.activeElement, velo = document.createElement('div');
    velo.className = 'tf-velo ' + (clase || ''); velo.setAttribute('role', 'dialog'); velo.setAttribute('aria-modal', 'true');
    velo.innerHTML = html;
    document.body.appendChild(velo);
    document.body.style.overflow = 'hidden';
    var tecla = function (e) { if (e.key === 'Escape' && !document.querySelector('.tf-hoja')) { e.preventDefault(); e.stopImmediatePropagation(); cerrar(); } };
    window.addEventListener('keydown', tecla, true);
    var quitarPaso = ATRAS.poner(function () { cerrar(); });
    function cerrar(sinFoco) {
      quitarPaso();
      window.removeEventListener('keydown', tecla, true);
      if (alCerrar) alCerrar();
      velo.remove();
      if (!document.querySelector('.tf-velo')) document.body.style.overflow = '';
      if (!sinFoco && antes && antes.focus) antes.focus();
    }
    return { velo: velo, $: function (s) { return velo.querySelector(s); }, cerrar: cerrar };
  }

  /** Una hoja de abajo (confirmar, color nuevo). botones: [{ t, clase, fn }]. */
  function hoja(html, botones) {
    var fondo = document.createElement('div'); fondo.className = 'tf-velo-h';
    var h = document.createElement('div'); h.className = 'tf-hoja'; h.setAttribute('role', 'dialog'); h.setAttribute('aria-modal', 'true');
    h.innerHTML = html + '<div class="tf-botones">' + botones.map(function (b, i) { return '<button type="button" class="u-btn ' + (b.clase || '') + '" data-hb="' + i + '">' + esc(b.t) + '</button>'; }).join('') + '</div>';
    document.body.appendChild(fondo); document.body.appendChild(h);
    var tecla = function (e) { if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); quitar(); } };
    window.addEventListener('keydown', tecla, true);
    var quitarPaso = ATRAS.poner(quitar);
    function quitar() { quitarPaso(); window.removeEventListener('keydown', tecla, true); fondo.remove(); h.remove(); }
    fondo.addEventListener('click', quitar);
    h.addEventListener('click', function (e) {
      var b = e.target.closest('[data-hb]'); if (!b) return;
      var r = botones[+b.getAttribute('data-hb')].fn(h);
      if (r !== false) quitar();
    });
    var f = h.querySelector('input') || h.querySelector('.u-btn-accion') || h.querySelector('button'); if (f) f.focus();
    return { el: h, quitar: quitar };
  }

  /** La cámara. tela: la de la ficha (o vacía: se elige después). */
  function camara(o, tela) {
    var flujo = null, recto = null, pidePermiso = false;
    var P = pantalla('tf-oscura',
      '<div class="tf-cab"><span class="tf-para"><small>Para</small><span data-para>' + esc(tela || 'Elegir la tela después') + '</span></span><button type="button" class="tf-x" data-cerrar aria-label="Cerrar">×</button></div>' +
      '<div class="tf-visor"><video playsinline muted autoplay></video><div class="tf-cuadro" data-cuadro></div>' +
        '<div class="tf-guia"><div class="tf-nivel" data-nivel hidden><span class="tf-bur"><i></i></span><span data-nivel-t>Recto</span></div>' +
        '<p data-pista>Tela plana y de frente, llenando el cuadro. Con luz de día y sin la sombra del móvil.</p></div>' +
        '<p class="tf-msg" data-msg hidden></p></div>' +
      '<div class="tf-disparo"><button type="button" class="tf-lado" data-nivel-pedir hidden>Activar el nivel</button><span class="tf-lado" data-hueco></span>' +
        '<button type="button" class="tf-obt" data-foto aria-label="Hacer la foto" disabled><i></i></button>' +
        '<button type="button" class="tf-lado" data-galeria>Galería</button><input type="file" accept="image/*" hidden data-archivo></div>',
      function () { parar(); window.removeEventListener('deviceorientation', alGirar); window.removeEventListener('resize', medir); });
    var video = P.$('video'), cuadro = P.$('[data-cuadro]');
    function parar() { if (flujo) flujo.getTracks().forEach(function (t) { t.stop(); }); flujo = null; }
    function lado() { var v = P.$('.tf-visor'); return Math.round(Math.min(v.clientWidth - 48, v.clientHeight - 120, 560)); }
    function medir() { var l = lado(); cuadro.style.width = cuadro.style.height = l + 'px'; }
    function msg(t) { var m = P.$('[data-msg]'); m.textContent = t; m.hidden = !t; cuadro.hidden = !!t; P.$('.tf-guia').hidden = !!t; }
    function alGirar(e) {
      var g = inclinacion(e.beta, e.gamma);
      if (g === null) return;
      var n = P.$('[data-nivel]'); n.hidden = false; P.$('[data-nivel-pedir]').hidden = true;
      var mal = g > GRADOS_RECTO;
      if (mal === recto) { /* sin cambio de estado */ }
      recto = mal;
      n.classList.toggle('tf-mal', mal);
      P.$('[data-nivel-t]').textContent = mal ? 'Inclinado ' + g + '°' : 'Recto';
      P.$('.tf-bur i').style.left = 'calc(50% - 6px + ' + Math.max(-26, Math.min(26, (e.gamma || 0) * 2)) + 'px)';
      P.$('[data-pista]').textContent = mal ? 'Pon el móvil paralelo a la tela hasta que diga «Recto».' : 'Tela plana y de frente, llenando el cuadro. Con luz de día y sin la sombra del móvil.';
    }
    function nivel() {
      var D = window.DeviceOrientationEvent;
      if (!D) return;
      if (typeof D.requestPermission === 'function') { pidePermiso = true; P.$('[data-nivel-pedir]').hidden = false; P.$('[data-hueco]').hidden = true; return; }
      window.addEventListener('deviceorientation', alGirar);
    }
    medir(); window.addEventListener('resize', medir);
    nivel();
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 2560 }, height: { ideal: 2560 } } }).then(function (s) {
        if (!P.velo.isConnected) { s.getTracks().forEach(function (t) { t.stop(); }); return; }
        flujo = s; video.srcObject = s;
        var listo = function () { P.$('[data-foto]').disabled = false; medir(); };
        if (video.readyState >= 2) listo(); else video.addEventListener('loadeddata', listo, { once: true });
        var pl = video.play(); if (pl && pl.catch) pl.catch(function () { /* el navegador no lo arranca solo: queda el botón */ });
      }, function () { msg('No se puede abrir la cámara: dale permiso en los ajustes del móvil o elige una foto de la galería.'); });
    } else msg('Aquí no se puede abrir la cámara: elige una foto de la galería.');

    function hecha(foto) { parar(); revisar(o, foto, tela, P); }
    P.velo.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-cerrar')) P.cerrar();
      else if (b.hasAttribute('data-galeria')) P.$('[data-archivo]').click();
      else if (b.hasAttribute('data-nivel-pedir')) {
        window.DeviceOrientationEvent.requestPermission().then(function (r) {
          if (r === 'granted') window.addEventListener('deviceorientation', alGirar);
          b.hidden = true; P.$('[data-hueco]').hidden = false;
        }, function () { b.hidden = true; P.$('[data-hueco]').hidden = false; });
      } else if (b.hasAttribute('data-foto')) {
        if (!video.videoWidth) return;
        b.disabled = true;
        var r = recorte(video.videoWidth, video.videoHeight, video.clientWidth, video.clientHeight, cuadro.clientWidth);
        preparar(video, r).then(hecha, function (er) { b.disabled = false; o.aviso('No se ha podido hacer la foto: ' + ((er && er.message) || er)); });
      }
    });
    P.$('[data-archivo]').addEventListener('change', function (e) {
      var fl = e.target.files && e.target.files[0]; if (!fl) return;
      var img = new Image(), url = URL.createObjectURL(fl);
      img.onload = function () {
        var l = Math.min(img.naturalWidth, img.naturalHeight);
        preparar(img, { x: Math.round((img.naturalWidth - l) / 2), y: Math.round((img.naturalHeight - l) / 2), lado: l })
          .then(function (f) { URL.revokeObjectURL(url); hecha(f); }, function (er) { URL.revokeObjectURL(url); o.aviso('No se ha podido usar la foto: ' + ((er && er.message) || er)); });
      };
      img.onerror = function () { URL.revokeObjectURL(url); o.aviso('Esa foto no se puede abrir: elige otra.'); };
      img.src = url;
    });
    P.$('[data-cerrar]').focus();
    void pidePermiso;
  }

  /** «¿Te vale?»: la foto, Repetir o Usar la foto. */
  function revisar(o, foto, tela, Pcam) {
    var url = URL.createObjectURL(foto.g);
    var P = pantalla('', '<div class="tf-cab"><h2>¿Te vale?</h2><button type="button" class="tf-x" data-cerrar aria-label="Cerrar">×</button></div>' +
      '<div class="tf-cuerpo"><img class="tf-foto" alt="La foto de la tela" src="' + url + '">' +
      '<p class="tf-nota">Cuadrada, de ' + LADO_G + ' px como mucho. Sin ubicación: se le quita antes de guardarla, también la hora y el modelo del móvil.</p></div>' +
      '<div class="tf-pie"><button type="button" class="u-btn" data-repetir>Repetir</button><button type="button" class="u-btn u-btn-accion" data-usar>Usar la foto</button></div>',
      function () { URL.revokeObjectURL(url); });
    Pcam.cerrar(true);
    P.velo.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-cerrar')) P.cerrar();
      else if (b.hasAttribute('data-repetir')) { P.cerrar(true); camara(o, tela); }
      else if (b.hasAttribute('data-usar')) {
        if (tela) { ponerEn(o, foto, tela, null, P, tela); return; }
        elegirTela(o, foto, P);
      }
    });
    P.$('[data-usar]').focus();
  }

  function telaDe(o, id) { return filas(o, 'TELAS').filter(function (t) { return String(t.ID) === String(id); })[0] || null; }

  /** Guarda la foto para esa tela (o un color nuevo), preguntando antes si ya tenía foto; después, «Guardada». */
  function ponerEn(o, foto, tela, nuevo, P, deFicha) {
    var t = tela ? telaDe(o, tela) : null;
    var seguir = function () {
      guardar(foto, tela, nuevo).then(function () {
        P.cerrar(true);
        guardada(o, deFicha ? '' : (tela || (nuevo && nuevo.diseno) || ''), deFicha);
      }, function (e) { o.aviso('No se ha podido guardar la foto en el móvil: ' + ((e && e.message) || e)); });
    };
    if (t && String(t.ENLACE_FOTO || '').trim()) {
      hoja('<h3>¿Cambiar la foto de ' + esc(tela) + '?</h3><p>La de ahora es la que sale en el muestrario, en el catálogo para marcas y en Ver en ambientes. La de antes queda en su historial.</p>',
        [{ t: 'Dejar la de antes', fn: function () { P.cerrar(); } }, { t: 'Cambiar la foto', clase: 'u-btn-accion', fn: seguir }]);
      return;
    }
    seguir();
  }

  /** El aviso de abajo: «Guardada en el móvil», con «Otra foto». */
  function guardada(o, de, deFicha) {
    var v = document.querySelector('.tf-hecho'); if (v) v.remove();
    var d = document.createElement('div'); d.className = 'tf-hecho'; d.setAttribute('role', 'status');
    d.innerHTML = '<span>' + (hayRed() ? 'Guardada. Se está subiendo.' : 'Guardada en el móvil. Se sube sola cuando haya cobertura.') + '</span>' +
      '<button type="button" data-otra>Otra foto</button>';
    document.body.appendChild(d);
    var t = setTimeout(function () { d.remove(); }, 6000);
    d.querySelector('[data-otra]').addEventListener('click', function () { clearTimeout(t); d.remove(); camara(o, deFicha || ''); });
    void de;
  }

  /** «¿De qué tela es?»: buscar, elegir, «Color nuevo» de un diseño o «Guardar sin tela». */
  function elegirTela(o, foto, Prev, alElegir) {
    var url = foto ? URL.createObjectURL(foto.m) : '';
    var P = pantalla('', '<div class="tf-cab"><h2>¿De qué tela es?</h2><button type="button" class="tf-x" data-cerrar aria-label="Cerrar">×</button></div>' +
      '<div class="tf-cuerpo"><label class="u-oculto" for="tf-q">Buscar la tela</label><input id="tf-q" class="tf-buscar" type="search" autocomplete="off" placeholder="Código, color o referencia del proveedor" enterkeyhint="search">' +
      '<div data-res></div></div>' +
      (alElegir ? '' : '<div class="tf-pie"><button type="button" class="u-btn" data-sin>Guardar sin tela</button></div>'),
      function () { if (url) URL.revokeObjectURL(url); });
    if (Prev) Prev.cerrar(true);
    var dis = {}, tec = {}, pro = {};
    filas(o, 'DISENOS').forEach(function (d) { dis[d.ID] = d; });
    filas(o, 'TECNICAS').forEach(function (t) { tec[t.ID] = t.NOMBRE || t.ID; });
    filas(o, 'PROVEEDORES').forEach(function (p) { pro[p.ID] = p.NOMBRE || p.ID; });
    function cabecera(d) {
      var x = dis[d] || {};
      var t = tec[x.ID_TECNICA] || '', p = pro[x.ID_PROVEEDOR] || '';
      return '<b>' + esc(d) + '</b>' + (t || p ? ' <span>' + esc(t) + (t && p ? ', de ' : p ? 'De ' : '') + esc(p) + '</span>' : '');
    }
    function pintar() {
      var q = P.$('#tf-q').value, gs = buscar(filas(o, 'TELAS'), q, 40);
      // Lo escrito es un diseño que aún no tiene colores (BOR-005): también se puede dar de alta su primer color.
      var exacto = Object.keys(dis).filter(function (d) { return compacto(d) === compacto(q); })[0];
      if (exacto && !gs.some(function (g) { return g.diseno === exacto; })) gs.unshift({ diseno: exacto, telas: [] });
      P.$('[data-res]').innerHTML = gs.length ? gs.map(function (g) {
        return '<p class="tf-g">' + cabecera(g.diseno) + '</p><div class="tf-lista">' + g.telas.map(function (t) {
          var f = o.imagen ? o.imagen(t.ENLACE_FOTO, true) : '';
          return '<button type="button" class="tf-it" data-tela="' + esc(t.ID) + '">' + (f ? '<img src="' + esc(f) + '" alt="" referrerpolicy="no-referrer" loading="lazy">' : '<span class="tf-sin"></span>') +
            '<span><b>' + esc(t.ID) + (t.COLOR ? ' · ' + esc(t.COLOR) : '') + '</b><small>' + (f ? 'Con foto' : 'Sin foto') + '</small></span>' + (f ? '<span class="tf-der">Cambiarla</span>' : '') + '</button>';
        }).join('') + (g.diseno && dis[g.diseno] ? '<button type="button" class="tf-it tf-nuevo" data-nuevo="' + esc(g.diseno) + '"><span class="tf-sin"></span><span><b>+ Color nuevo de ' + esc(g.diseno) + '</b><small>Será ' + esc(siguienteColor(filas(o, 'TELAS'), g.diseno)) + '</small></span></button>' : '') + '</div>';
      }).join('') : '<p class="tf-vacia">Ninguna tela con «' + esc(q) + '». Prueba con el código sin guiones («bor4») o el color. Si el diseño es nuevo, guárdala sin tela y dale de alta con «Añadir».</p>';
    }
    P.$('#tf-q').addEventListener('input', pintar);
    P.velo.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-cerrar')) P.cerrar();
      else if (b.hasAttribute('data-sin')) ponerEn(o, foto, '', null, P);
      else if (b.hasAttribute('data-tela')) {
        var id = b.getAttribute('data-tela');
        if (alElegir) { alElegir(id, null, P); return; }
        ponerEn(o, foto, id, null, P);
      } else if (b.hasAttribute('data-nuevo')) colorNuevo(o, b.getAttribute('data-nuevo'), function (nuevo) {
        if (alElegir) { alElegir('', nuevo, P); return; }
        ponerEn(o, foto, '', nuevo, P);
      });
    });
    pintar();
    P.$('#tf-q').focus();
  }

  /** «Color nuevo de BOR-004»: solo el nombre del color; lo demás, el del diseño o cuando vuelvas. */
  function colorNuevo(o, diseno, hecho) {
    var cod = siguienteColor(filas(o, 'TELAS'), diseno);
    hoja('<h3>Color nuevo de ' + esc(diseno) + '</h3><p>El ancho, el peso y el coste son los del diseño; lo demás, cuando vuelvas.</p>' +
      '<label for="tf-color">Color</label><input id="tf-color" type="text" autocomplete="off" autocapitalize="sentences" enterkeyhint="done"><p class="tf-ay">Como lo llamas tú. Su código será ' + esc(cod) + '.</p>',
      [{ t: 'Cancelar', fn: function () {} }, { t: 'Guardar la foto en ' + cod, clase: 'u-btn-accion', fn: function (h) {
        var c = h.querySelector('#tf-color').value.trim();
        if (!c) { h.querySelector('.tf-ay').textContent = 'Escribe el color para darlo de alta.'; h.querySelector('.tf-ay').classList.add('tf-mal'); h.querySelector('#tf-color').focus(); return false; }
        hecho({ diseno: diseno, color: c });
      } }]);
  }

  /** «Por subir»: lo que espera en el móvil, con su estado; las que no tienen tela, «Elegir»; las que fallan, otra vez o quitar. */
  function abrirCola(o) {
    var urls = [];
    var P = pantalla('', '<div class="tf-cab"><h2>Por subir</h2><button type="button" class="tf-x" data-cerrar aria-label="Cerrar">×</button></div>' +
      '<div class="tf-cuerpo"><p class="tf-nota" data-estado style="margin:0 0 12px"></p><div data-lista></div></div>',
      function () { abiertaCola = null; urls.forEach(function (u) { URL.revokeObjectURL(u); }); });
    function pintar() {
      urls.forEach(function (u) { URL.revokeObjectURL(u); }); urls = [];
      var l = colaVista;
      P.$('[data-estado]').textContent = !l.length ? 'No queda nada por subir.' : hayRed() ? 'Con conexión: se suben solas. Si cierras la app, siguen al abrirla.' : 'Sin conexión: se suben solas cuando vuelva.';
      P.$('[data-lista]').innerHTML = l.length ? '<div class="tf-lista">' + l.map(function (x) {
        var u = URL.createObjectURL(x.m); urls.push(u);
        var que = x.tela ? esc(x.tela) + (telaDe(o, x.tela) && telaDe(o, x.tela).COLOR ? ' · ' + esc(telaDe(o, x.tela).COLOR) : '') : x.nuevo ? 'Color nuevo de ' + esc(x.nuevo.diseno) + ' · ' + esc(x.nuevo.color) : 'Sin tela aún';
        var est = x.error ? '<small class="tf-mal">No se ha podido subir: ' + esc(x.error) + '</small>' : !x.tela && !x.nuevo ? '<small>Elige su tela para subirla</small>' : subiendo ? '<small>Subiendo</small><span class="tf-barra"><i></i></span>' : '<small>En cola</small>';
        return '<div class="tf-it" data-id="' + esc(x.id) + '"><img src="' + u + '" alt=""><span style="flex:1">' + '<b>' + que + '</b>' + est + '</span>' +
          (!x.tela && !x.nuevo ? '<button type="button" class="u-btn u-btn-texto" data-elegir>Elegir</button>' : x.error ? '<button type="button" class="u-btn u-btn-texto" data-otra>Volver a intentar</button>' : '') +
          '<button type="button" class="u-btn u-btn-texto" data-quitar>Quitar</button></div>';
      }).join('') + '</div>' : '';
    }
    abiertaCola = pintar;
    P.velo.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-cerrar')) { P.cerrar(); return; }
      var it = b.closest('[data-id]'), x = it && colaVista.filter(function (y) { return y.id === it.getAttribute('data-id'); })[0];
      if (!x) return;
      if (b.hasAttribute('data-otra')) { x.error = ''; Cola.poner(x).then(function () { avisar(); subirTodo(); }); }
      else if (b.hasAttribute('data-quitar')) {
        var conf = { titulo: '¿Quitar la foto?', texto: 'Se borra del móvil sin subirse' + (x.tela ? ' a ' + x.tela : '') + '. No se puede deshacer.', accion: 'Quitar la foto',
          hacer: function () { return Cola.quitar(x.id); }, hecho: avisar };
        if (window.UN && window.UN.confirmar) window.UN.confirmar(conf);
        else hoja('<h3>' + esc(conf.titulo) + '</h3><p>' + esc(conf.texto) + '</p>', [{ t: 'Cancelar', fn: function () {} }, { t: conf.accion, clase: 'u-btn-peligro', fn: function () { conf.hacer().then(avisar); } }]);
      } else if (b.hasAttribute('data-elegir')) {
        elegirTela(o, null, null, function (tela, nuevo, Pe) {
          var ok = function () { x.tela = tela; x.nuevo = nuevo; x.error = ''; Cola.poner(x).then(function () { Pe.cerrar(); avisar(); subirTodo(); }); };
          var t = tela ? telaDe(o, tela) : null;
          if (t && String(t.ENLACE_FOTO || '').trim()) {
            hoja('<h3>¿Cambiar la foto de ' + esc(tela) + '?</h3><p>La de ahora es la que sale en el muestrario, en el catálogo para marcas y en Ver en ambientes. La de antes queda en su historial.</p>',
              [{ t: 'Dejar la de antes', fn: function () {} }, { t: 'Cambiar la foto', clase: 'u-btn-accion', fn: ok }]);
          } else ok();
        });
      }
    });
    pintar();
    P.$('[data-cerrar]').focus();
  }

  /** Al abrir Mis telas («cargar»): se queda con el contexto, sube lo que quedó y escucha cuándo vuelve la conexión. */
  function arrancar(o) {
    var primera = !o0;
    o0 = o;
    if (!primera) { avisar(); return; }
    if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('online', function () { subirTodo(); });
    avisar();
    setTimeout(subirTodo, 800);
  }

  window.NUCLEO_VISTAS = window.NUCLEO_VISTAS || {};
  window.NUCLEO_VISTAS.fotos = abrir;
  window.NUCLEO_VISTAS.fotos.arrancar = arrancar;
  window.NUCLEO_VISTAS.fotos.aviso = function () { return textoAviso(colaVista, hayRed(), subiendo); };
  // Para las pruebas en node (herramientas/probar-listado-telas.js): lo que no pinta.
  window.NUCLEO_VISTAS.fotos.calculos = { compacto: compacto, buscar: buscar, siguienteColor: siguienteColor, inclinacion: inclinacion, recorte: recorte, textoAviso: textoAviso,
    subirUna: subirUna, valoresNueva: valoresNueva, Cola: Cola, LADO_G: LADO_G, LADO_M: LADO_M, CUBO: CUBO };
})();
