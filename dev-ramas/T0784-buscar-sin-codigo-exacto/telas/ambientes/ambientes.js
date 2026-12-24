/*
 * web/telas/ambientes/ambientes.js · T1003 · «Ver en ambientes»: la tela de una ficha de Mis telas, pintada al momento en
 * los 7 ambientes del portfolio, sin IA ni coste (maqueta con el visto bueno de Javi, 21/12/2026).
 *
 * La abre el botón de ACCIONES con «vista» de la sección Listado (clientes/telas/plataforma/secciones/telas.json), que
 * carga este JS una vez y llama a NUCLEO_VISTAS.ambientes con la fila (docs/SECCION_LISTADO.md, ACCIONES).
 *
 *   Plantillas  una foto por ambiente con el mueble tapizado en verde croma mate (T1002: v-<ambiente>.jpg, aquí al lado).
 *               Del verde sale el recorte (por su tono) y la luz y las arrugas (por su brillo); la tela va encima.
 *   Orden       primero los ambientes de su «Simular con» (cabecero, cojín, puff) y debajo «Otros ambientes»; sin «Simular
 *               con», los 7.
 *   Tamaño      el dibujo mide su rapport de ancho (ID_DISENO.RAPPORT_ANCHO); sin rapport, la foto cuenta como una muestra
 *               de 30 cm, como las del portfolio. «− / +» lo cambia al momento y no se guarda.
 *   Guardar     la imagen con «Simulación orientativa · <código>» abajo: compartir (WhatsApp) en el móvil o bajarla.
 * La foto de la tela tiene que dejar leer sus píxeles: las del almacén de Supabase sí (T0773); una que siga en Drive, no, y
 * lo dice.
 */
(function () {
  'use strict';
  var BASE = (document.currentScript && document.currentScript.src || '').replace(/[^\/]*$/, '');

  /* ======================= el motor del croma (T0803, T1002) ======================= */

  function cargar(src) {
    return new Promise(function (ok, ko) {
      var i = new Image();
      if (/^https?:/i.test(src) && src.indexOf(location.origin) !== 0) i.crossOrigin = 'anonymous';
      i.onload = function () { ok(i); };
      i.onerror = function () { ko(new Error('no se ha podido cargar la foto')); };
      i.src = src;
    });
  }
  function datos(img, w, h) {
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    var x = c.getContext('2d'); x.drawImage(img, 0, 0, w, h);
    return x.getImageData(0, 0, w, h); // una foto de otro sitio sin permiso (Drive) da SecurityError
  }
  function s3(t) { return t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t); }
  /** Desenfoque de caja separable, 2 pasadas. */
  function caja(src, w, h, r) {
    var a = Float32Array.from(src), b = new Float32Array(a.length), p, x, y, s, o;
    for (p = 0; p < 2; p++) {
      for (y = 0; y < h; y++) { s = 0; o = y * w; for (x = -r; x <= r; x++) s += a[o + Math.min(w - 1, Math.max(0, x))]; for (x = 0; x < w; x++) { b[o + x] = s / (2 * r + 1); s += a[o + Math.min(w - 1, x + r + 1)] - a[o + Math.max(0, x - r)]; } }
      for (x = 0; x < w; x++) { s = 0; for (y = -r; y <= r; y++) s += b[Math.min(h - 1, Math.max(0, y)) * w + x]; for (y = 0; y < h; y++) { a[y * w + x] = s / (2 * r + 1); s += b[Math.min(h - 1, y + r + 1) * w + x] - b[Math.max(0, y - r) * w + x]; } }
    }
    return a;
  }

  /** 1 · La plantilla: recorte, luz y relieve, una vez por ambiente y tamaño (maxW: más pequeña, para las miniaturas). */
  function plantilla(src, maxW) {
    return cargar(src).then(function (img) {
      var esc = Math.min(1, (maxW || img.width) / img.width), W = Math.round(img.width * esc), H = Math.round(img.height * esc);
      var D = datos(img, W, H), d = D.data, N = W * H, A = new Float32Array(N), V = new Float32Array(N), suma = 0, n = 0, i;
      for (i = 0; i < N; i++) {
        var r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b), c = mx - mn;
        var hue = c > 0 && mx === g ? 60 * ((b - r) / c + 2) : 0, sat = mx ? c / mx : 0;
        A[i] = mx === g ? s3((sat - 0.22) / 0.12) * s3((hue - 62) / 12) * s3((180 - hue) / 15) * s3((g - 18) / 15) : 0; // cuánto es «tela verde»
        V[i] = g; // su brillo: la luz y las arrugas
        if (A[i] > 0.5) { suma += g; n++; }
      }
      // Solo las manchas verdes grandes (el mueble): fuera plantas y reflejos.
      var lab = new Int32Array(N), tam = [0], k = 0, pila = new Int32Array(N);
      for (i = 0; i < N; i++) if (A[i] > 0.5 && !lab[i]) {
        k++; var cuenta = 0, t = 0; pila[t++] = i; lab[i] = k;
        while (t) {
          var j = pila[--t]; cuenta++; var xx = j % W, vec = [xx > 0 ? j - 1 : -1, xx < W - 1 ? j + 1 : -1, j - W, j + W];
          for (var q = 0; q < 4; q++) { var v = vec[q]; if (v >= 0 && v < N && !lab[v] && A[v] > 0.5) { lab[v] = k; pila[t++] = v; } }
        }
        tam.push(cuenta);
      }
      var max = Math.max.apply(null, tam), vale = tam.map(function (c) { return c >= max * 0.08; });
      var cerca = caja(Float32Array.from(lab, function (l) { return l && vale[l] ? 1 : 0; }), W, H, 3);
      for (i = 0; i < N; i++) if (cerca[i] < 0.02) A[i] = 0;
      var x0 = W, y0 = H, x1 = 0, y1 = 0;
      for (i = 0; i < N; i++) if (A[i] > 0.5) { var px = i % W, py = (i / W) | 0; if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py; }
      var As = caja(A, W, H, 1); for (i = 0; i < N; i++) A[i] = s3((As[i] - 0.15) / 0.7); // el recorte, suavizado 1 px
      var med = suma / Math.max(1, n), S = new Float32Array(N);
      for (i = 0; i < N; i++) S[i] = Math.min(1.8, Math.max(0.15, V[i] / med));
      return { W: W, H: H, D: D, A: A, S: S, Sb: caja(S, W, H, 3), Cerca: caja(A, W, H, 6), esc: esc, caja: [x0, y0, x1, y1] };
    });
  }

  /** 2 · La tela: sin la luz de su foto y repetible sin costura visible. */
  function tela(src) {
    return cargar(src).then(function (img) {
      var esc = Math.min(1, 900 / Math.max(img.width, img.height)), w = Math.round(img.width * esc), h = Math.round(img.height * esc);
      var D = datos(img, w, h), L = new Float32Array(w * h), i, c, m = 0;
      for (i = 0; i < w * h; i++) { L[i] = 0.3 * D.data[i * 4] + 0.59 * D.data[i * 4 + 1] + 0.11 * D.data[i * 4 + 2]; m += L[i]; }
      m /= L.length;
      var B = caja(L, w, h, Math.round(w / 6)), F = new Float32Array(w * h * 3);
      for (i = 0; i < w * h; i++) { var kk = m / Math.max(B[i], 1); for (c = 0; c < 3; c++) F[i * 3 + c] = D.data[i * 4 + c] * kk; }
      var ox = Math.round(w * 0.12), oy = Math.round(h * 0.12), pw = w - ox, ph = h - oy, G = new Float32Array(pw * ph * 3);
      var p = function (yy, xx, cc) { return F[(yy * w + xx) * 3 + cc]; };
      for (var y = 0; y < ph; y++) for (var x = 0; x < pw; x++) {
        var ax = x < ox ? s3(x / ox) : 1, ay = y < oy ? s3(y / oy) : 1, o = (y * pw + x) * 3;
        for (c = 0; c < 3; c++) {
          var top = x < ox ? p(y, x, c) * ax + p(y, x + pw, c) * (1 - ax) : p(y, x, c);
          var bot = x < ox ? p(y + ph, x, c) * ax + p(y + ph, x + pw, c) * (1 - ax) : p(y + ph, x, c);
          G[o + c] = y < oy ? top * ay + bot * (1 - ay) : top;
        }
      }
      return { w: pw, h: ph, F: G, frac: pw / w };
    });
  }

  /** 3 · Pintar: la tela sobre el verde, con su luz y sus arrugas, y sin reflejo verde alrededor. op: { pxcm, cm, luz }. */
  function pintar(P, T, op) {
    var W = P.W, H = P.H, A = P.A, S = P.S, Sb = P.Sb, out = new ImageData(new Uint8ClampedArray(P.D.data), W, H), d = out.data;
    var pxcm = op.pxcm * P.esc, k = T.w / (op.cm * T.frac) / pxcm; // px de tela por px de foto
    var cx = (P.caja[0] + P.caja[2]) / 2, cy = P.caja[1], desp = 7 * P.esc, luz = op.luz || [1, 1, 1], F = T.F, w = T.w, h = T.h;
    var esp = function (v, m) { return ((v % m) + m) % m; };
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
      var i = y * W + x, a = A[i];
      var r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2], tope = Math.max(r, b) * 1.04;
      if (P.Cerca[i] > 0.01 && g > tope && a < 0.98) d[i * 4 + 1] = tope + (g - tope) * a; // reflejo verde de lo que toca al mueble
      if (a <= 0) continue;
      var gx = Sb[Math.min(i + 1, W * H - 1)] - Sb[Math.max(i - 1, 0)], gy = Sb[Math.min(i + W, W * H - 1)] - Sb[Math.max(i - W, 0)];
      var fx = ((x - cx) + gx * desp) * k + w / 2, fy = ((y - cy) + gy * desp) * k;
      var ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy;
      var a0 = (esp(iy, h) * w + esp(ix, w)) * 3, a1 = (esp(iy, h) * w + esp(ix + 1, w)) * 3, a2 = (esp(iy + 1, h) * w + esp(ix, w)) * 3, a3 = (esp(iy + 1, h) * w + esp(ix + 1, w)) * 3;
      for (var c = 0; c < 3; c++) {
        var f = (F[a0 + c] * (1 - tx) + F[a1 + c] * tx) * (1 - ty) + (F[a2 + c] * (1 - tx) + F[a3 + c] * tx) * ty;
        d[i * 4 + c] = d[i * 4 + c] * (1 - a) + f * S[i] * luz[c] * a;
      }
    }
    return out;
  }

  /* ======================= los ambientes ======================= */

  // «del»: cómo se nombra en el pie («cojín en butaca de la biblioteca»). px por cm de cada foto (aproximados: el cabecero mide 160 cm, el puff 45, el cojín 50) y el tono de su luz.
  var AMBIENTES = [
    { id: 'dormitorio', nombre: 'Dormitorio', del: 'del dormitorio', mueble: 'Cabecero de matrimonio', tipo: 'cabecero', pxcm: 5.1, luz: [1, 1, 1] },
    { id: 'dormitorio-calido', nombre: 'Dormitorio cálido', del: 'del dormitorio cálido', mueble: 'Cabecero de matrimonio', tipo: 'cabecero', pxcm: 5.5, luz: [1.05, 0.99, 0.9] },
    { id: 'salon', nombre: 'Salón', del: 'del salón', mueble: 'Puff cuadrado', tipo: 'puff', pxcm: 10.5, luz: [1.02, 1, 0.97] },
    { id: 'loft', nombre: 'Loft', del: 'del loft', mueble: 'Puff hexagonal', tipo: 'puff', pxcm: 10.5, luz: [1, 0.99, 0.96] },
    { id: 'biblioteca', nombre: 'Biblioteca', del: 'de la biblioteca', mueble: 'Cojín en butaca', tipo: 'cojin', pxcm: 12.5, luz: [1.05, 0.98, 0.88] },
    { id: 'sofa', nombre: 'Sofá', del: 'del sofá', mueble: 'Cojín', tipo: 'cojin', pxcm: 17, luz: [1.01, 1, 0.98] },
    { id: 'atico', nombre: 'Ático', del: 'del ático', mueble: 'Cojín', tipo: 'cojin', pxcm: 10.6, luz: [1, 0.99, 0.97] }
  ];
  var CM_SIN_RAPPORT = 30;
  var DRIVE = 'Esta foto está en Drive y desde ahí no se puede pintar. Avisa a Utilo para pasarla a la app y vuelve a probar.';
  /** Sin tildes ni mayúsculas: la del núcleo (T0736, window.UN.plano). */
  function plano(s) { return window.UN.plano(s).trim(); }
  /** El tipo de mueble de su «Simular con» («Cabecero de matrimonio» → cabecero), o '' si no es uno de los nuestros. */
  function tipoDe(sim) {
    var s = plano(sim);
    return /cabecero/.test(s) ? 'cabecero' : /cojin/.test(s) ? 'cojin' : /puf/.test(s) ? 'puff' : '';
  }
  /** [los de su «Simular con», los otros]; sin tipo, [[], los 7]. */
  function ordenar(tipo) {
    var suyos = AMBIENTES.filter(function (a) { return tipo && a.tipo === tipo; });
    return [suyos, AMBIENTES.filter(function (a) { return suyos.indexOf(a) < 0; })];
  }
  /** Lo que mide el dibujo de su foto: el rapport de ancho («32,5»), o 30 cm. */
  function cmDe(rapport) {
    var n = parseFloat(String(rapport == null ? '' : rapport).replace(',', '.'));
    return isFinite(n) && n > 0 ? n : 0;
  }
  function numero(n) { return n.toLocaleString('es-ES', { maximumFractionDigits: 1 }); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ======================= la pantalla ======================= */

  var CSS = '' +
    '.amb-velo{position:fixed;inset:0;z-index:60;background:var(--color-fondo,#FAFAF7);color:var(--color-texto,#1C1B18);display:grid;grid-template-rows:auto minmax(0,1fr) auto;font-family:var(--fuente-texto,system-ui,sans-serif)}' +
    '.amb-cab{display:flex;gap:12px;align-items:center;padding:10px 16px;border-bottom:1px solid var(--color-linea,#E1DDD3)}' +
    '.amb-cab img{width:40px;height:40px;border-radius:4px;object-fit:cover;flex:none}' +
    '.amb-cab b{display:block;font-size:16px}.amb-cab small{display:block;color:var(--color-gris,#5F594F);font-size:13px}' +
    '.amb-x{margin-left:auto;width:44px;height:44px;flex:none;border:1px solid var(--color-linea,#E1DDD3);border-radius:var(--radio,6px);background:var(--color-superficie,#fff);color:inherit;cursor:pointer;font-size:22px;line-height:1}' +
    '.amb-escena{display:grid;grid-template-columns:minmax(0,1fr) 280px;grid-template-rows:minmax(0,1fr);min-height:0}' +
    '.amb-lienzo{position:relative;padding:16px;min-height:0;overflow:hidden}' +
    '.amb-lienzo canvas{display:block;width:100%;height:100%;object-fit:contain}' +
    '.amb-msg{position:absolute;inset:16px;display:grid;place-items:center;text-align:center;color:var(--color-gris,#5F594F);font-size:15px;padding:24px}' +
    '.amb-pinta{position:absolute;top:24px;left:50%;transform:translateX(-50%);background:var(--color-superficie,#fff);border:1px solid var(--color-linea,#E1DDD3);border-radius:99px;padding:4px 14px;font-size:13px}' +
    '.amb-lado{border-left:1px solid var(--color-linea,#E1DDD3);padding:16px;overflow:auto;display:grid;gap:18px;align-content:start}' +
    '.amb-lado h4{margin:0 0 8px;font-size:13px;color:var(--color-gris,#5F594F);font-weight:600}' +
    '.amb-lista{display:grid;gap:6px}' +
    '.amb-lista button{display:flex;gap:10px;align-items:center;border:1px solid var(--color-linea,#E1DDD3);background:var(--color-superficie,#fff);color:inherit;border-radius:var(--radio,6px);padding:6px;cursor:pointer;text-align:left;min-height:56px;font:inherit}' +
    '.amb-lista button[aria-pressed=true]{border-color:var(--color-principal-oscuro,#3F4B36);box-shadow:inset 0 0 0 1px var(--color-principal-oscuro,#3F4B36)}' +
    '.amb-lista canvas{width:44px;height:44px;border-radius:4px;object-fit:cover;background:var(--color-bloque,#F1F0EB);flex:none}' +
    '.amb-lista b{display:block;font-size:14px;font-weight:600}.amb-lista small{display:block;font-size:12px;color:var(--color-gris,#5F594F)}' +
    '.amb-tam{display:flex;gap:8px;align-items:center}' +
    '.amb-tam button{width:44px;height:44px;flex:none;border:1px solid var(--color-linea,#E1DDD3);border-radius:var(--radio,6px);background:var(--color-superficie,#fff);color:inherit;cursor:pointer;font-size:20px}' +
    '.amb-tam output{flex:1;text-align:center;font-size:14px;font-variant-numeric:tabular-nums}' +
    '.amb-nota{font-size:13px;color:var(--color-gris,#5F594F);margin:6px 0 0}' +
    '.amb-pie{display:flex;gap:10px;flex-wrap:wrap;align-items:center;padding:10px 16px;border-top:1px solid var(--color-linea,#E1DDD3)}' +
    '.amb-pie .amb-nota{flex:1 1 220px;margin:0}' +
    '.amb-velo button:focus-visible{outline:2px solid var(--color-accion,#5E6B3D);outline-offset:2px}' +
    '@media(max-width:760px){' +
    '.amb-escena{grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto}' +
    '.amb-lado{border-left:0;border-top:1px solid var(--color-linea,#E1DDD3);padding:10px 12px;display:flex;gap:10px;overflow-x:auto;align-items:end}' +
    '.amb-lado>div{flex:none}.amb-lado h4{font-size:12px;margin:0 0 4px}' +
    '.amb-lista{display:flex;gap:6px}' +
    '.amb-lista button{flex-direction:column;gap:2px;width:72px;min-height:0;padding:4px;text-align:center}' +
    '.amb-lista canvas{width:62px;height:62px}.amb-lista b{font-size:12px;font-weight:500}.amb-lista small{display:none}' +
    '.amb-tam output{font-size:12px;width:78px;flex:none}.amb-tam-nota{display:none}' +
    '.amb-pie{padding:8px 12px}.amb-pie .amb-nota{font-size:12px}}';
  function estilos() {
    if (document.getElementById('amb-css')) return;
    var st = document.createElement('style'); st.id = 'amb-css'; st.textContent = CSS; document.head.appendChild(st);
  }

  var cacheP = {}, cacheT = {};
  function laPlantilla(a, maxW) { var k = a.id + '|' + (maxW || 0); return cacheP[k] || (cacheP[k] = plantilla(BASE + 'v-' + a.id + '.jpg', maxW)); }
  function laTela(src) { return cacheT[src] || (cacheT[src] = tela(src).catch(function (e) { delete cacheT[src]; throw e; })); }

  /** La vista: o = lo que da la sección Listado (fila, codigo, valor, dato, imagen, aviso). Devuelve una promesa que se cumple al abrirse. */
  function abrir(o) {
    estilos();
    var foto = o.imagen(o.dato('ENLACE_FOTO')), nombre = o.valor('COLOR') || o.codigo, codigo = o.codigo || '';
    var rapport = cmDe(o.dato('ID_DISENO.RAPPORT_ANCHO')), partes = ordenar(tipoDe(o.valor('ID_SIMULACION')));
    var factor = 1, actual = null, turno = 0, antes = document.activeElement;
    var cm = function () { return (rapport || CM_SIN_RAPPORT) * factor; };
    var velo = document.createElement('div');
    velo.className = 'amb-velo'; velo.setAttribute('role', 'dialog'); velo.setAttribute('aria-modal', 'true'); velo.setAttribute('aria-labelledby', 'amb-tit');
    var lista = function (as) { return as.map(function (a) { return '<button type="button" data-amb="' + a.id + '" aria-pressed="false"><canvas></canvas><span><b>' + esc(a.nombre) + '</b><small>' + esc(a.mueble) + '</small></span></button>'; }).join(''); };
    velo.innerHTML = '<div class="amb-cab">' + (foto ? '<img src="' + esc(foto) + '" alt="" referrerpolicy="no-referrer">' : '') +
      '<div><b id="amb-tit">' + esc(nombre) + ' en sus ambientes</b><small>' + esc(codigo) + '</small></div><button type="button" class="amb-x" data-cerrar aria-label="Cerrar">×</button></div>' +
      '<div class="amb-escena"><div class="amb-lienzo"><canvas data-grande aria-label="La tela en el ambiente"></canvas><span class="amb-pinta" data-pinta hidden>Pintando…</span><p class="amb-msg" data-msg hidden></p></div>' +
      '<aside class="amb-lado">' + (partes[0].length ? '<div><h4>Con su «Simular con»</h4><div class="amb-lista">' + lista(partes[0]) + '</div></div>' : '') +
      '<div><h4>' + (partes[0].length ? 'Otros ambientes' : 'Ambientes') + '</h4><div class="amb-lista">' + lista(partes[1]) + '</div></div>' +
      '<div><h4>Tamaño del dibujo</h4><div class="amb-tam"><button type="button" data-menos aria-label="Dibujo más pequeño">−</button><output data-tam></output><button type="button" data-mas aria-label="Dibujo más grande">+</button></div><p class="amb-nota amb-tam-nota" data-tam-nota></p></div>' +
      '</aside></div>' +
      '<div class="amb-pie"><p class="amb-nota" data-pie>Simulación orientativa, pintada en tu dispositivo sin IA ni coste.</p><button type="button" class="u-btn" data-guardar>Guardar imagen</button></div>';
    document.body.appendChild(velo);
    document.body.style.overflow = 'hidden';
    var $ = function (s) { return velo.querySelector(s); }, grande = $('[data-grande]');

    function cerrar() {
      turno++;
      window.removeEventListener('keydown', tecla, true);
      velo.remove();
      document.body.style.overflow = '';
      if (antes && antes.focus) antes.focus();
    }
    // Escape cierra solo la vista: antes que nadie (la ficha de debajo también se cierra con Escape).
    function tecla(e) { if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); cerrar(); } }
    function mensaje(t) { var m = $('[data-msg]'); m.textContent = t; m.hidden = !t; grande.hidden = !!t; $('[data-guardar]').disabled = !!t; }
    function fallo(e) {
      // Drive no deja leer los píxeles de sus fotos (ni la carga con permiso): solo se pintan las del almacén de la app (T0773).
      mensaje(/google\.com|googleusercontent\.com/i.test(foto) || (e && e.name === 'SecurityError') ? DRIVE : 'No se ha podido pintar: ' + ((e && e.message) || e) + '.');
    }
    function pintarEn(canvas, a, maxW) {
      return Promise.all([laPlantilla(a, maxW), laTela(foto)]).then(function (r) {
        var img = pintar(r[0], r[1], { pxcm: a.pxcm, cm: cm(), luz: a.luz });
        canvas.width = r[0].W; canvas.height = r[0].H; canvas.getContext('2d').putImageData(img, 0, 0);
      });
    }
    function tamano() {
      $('[data-tam]').textContent = 'El dibujo mide ' + numero(cm()) + ' cm';
      $('[data-tam-nota]').textContent = factor !== 1 ? 'Cambiado a mano: no se guarda.' : rapport ? 'Como su rapport (' + numero(rapport) + ' cm).' : 'Sin rapport: la foto cuenta como ' + CM_SIN_RAPPORT + ' cm.';
    }
    function elegir(id) {
      actual = AMBIENTES.filter(function (a) { return a.id === id; })[0];
      [].forEach.call(velo.querySelectorAll('[data-amb]'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-amb') === id)); });
      tamano();
      var yo = ++turno, pinta = $('[data-pinta]');
      pinta.hidden = false;
      return pintarEn(grande, actual).then(function () {
        if (yo !== turno) return;
        pinta.hidden = true; mensaje('');
        $('[data-pie]').textContent = 'Simulación orientativa: ' + actual.mueble.toLowerCase() + ' ' + actual.del + ', pintada en tu dispositivo sin IA ni coste.';
        miniaturas(yo);
      }, function (e) { if (yo === turno) { pinta.hidden = true; fallo(e); } });
    }
    /** Las miniaturas de la lista, una tras otra (si se cambia el tamaño o se cierra, se paran). */
    function miniaturas(yo) {
      var bs = [].slice.call(velo.querySelectorAll('[data-amb]'));
      (function sig(i) {
        if (i >= bs.length || yo !== turno) return;
        var a = AMBIENTES.filter(function (x) { return x.id === bs[i].getAttribute('data-amb'); })[0];
        pintarEn(bs[i].querySelector('canvas'), a, 160).then(function () { sig(i + 1); }, function () {});
      })(0);
    }
    function guardar() {
      if (!actual) return;
      var c = document.createElement('canvas'), alto = Math.max(28, Math.round(grande.width / 32));
      c.width = grande.width; c.height = grande.height + alto;
      var x = c.getContext('2d');
      x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, c.width, c.height);
      x.drawImage(grande, 0, 0);
      x.fillStyle = '#5F594F'; x.font = Math.round(alto * 0.5) + 'px system-ui, sans-serif'; x.textBaseline = 'middle';
      x.fillText('Simulación orientativa' + (codigo ? ' · ' + codigo : ''), Math.round(alto * 0.5), grande.height + alto / 2);
      var nom = (codigo || 'tela') + '-' + actual.id + '.jpg';
      c.toBlob(function (blob) {
        if (!blob) { o.aviso('No se ha podido guardar la imagen.'); return; }
        var file = typeof File === 'function' ? new File([blob], nom, { type: 'image/jpeg' }) : null;
        // En el móvil, compartir (WhatsApp, Fotos); si no se puede, se baja.
        if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
          navigator.share({ files: [file], title: nombre }).catch(function () {});
          return;
        }
        var url = URL.createObjectURL(blob), aa = document.createElement('a');
        aa.href = url; aa.download = nom; document.body.appendChild(aa); aa.click(); aa.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      }, 'image/jpeg', 0.9);
    }

    velo.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      if (b.hasAttribute('data-cerrar')) cerrar();
      else if (b.hasAttribute('data-amb')) elegir(b.getAttribute('data-amb'));
      else if (b.hasAttribute('data-menos')) { factor = Math.max(0.4, +(factor - 0.15).toFixed(2)); elegir(actual.id); }
      else if (b.hasAttribute('data-mas')) { factor = Math.min(2.5, +(factor + 0.15).toFixed(2)); elegir(actual.id); }
      else if (b.hasAttribute('data-guardar')) guardar();
    });
    window.addEventListener('keydown', tecla, true);
    $('[data-cerrar]').focus();
    if (!foto) { tamano(); mensaje('Pon una foto de la tela para verla en ambientes.'); return Promise.resolve(); }
    elegir((partes[0][0] || partes[1][0]).id);
    return Promise.resolve();
  }

  window.NUCLEO_VISTAS = window.NUCLEO_VISTAS || {};
  window.NUCLEO_VISTAS.ambientes = abrir;
  // Para las pruebas en node (herramientas/probar-listado-telas.js): lo que no pinta.
  window.NUCLEO_VISTAS.ambientes.calculos = { DRIVE: DRIVE, tipoDe: tipoDe, ordenar: ordenar, cmDe: cmDe, AMBIENTES: AMBIENTES, CM_SIN_RAPPORT: CM_SIN_RAPPORT };
})();
