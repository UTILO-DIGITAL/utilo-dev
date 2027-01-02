/*
 * web/telas/ambientes/ambientes.js · T1003 · «Ver en ambientes»: la tela de una ficha de Mis telas, pintada al momento en
 * sus ambientes, sin IA ni coste (maqueta con el visto bueno de Javi, 21/12/2026).
 * T0805 · Los 15 productos de la lista «simular» de Marta (SIMULACIONES), 18 fotos: las 7 de T1002 y las 11 de T0804 y
 * T1045, con el motor afinado de T0804. Y el catálogo de las marcas (web/telas/catalogo/catalogo.js) también la usa: en
 * su ficha, 4 miniaturas y «Verla en los 15 productos», sin «− / +» (maqueta con el visto bueno de Javi, 24/12/2026).
 *
 * La abre el botón de ACCIONES con «vista» de la sección Listado (clientes/telas/plataforma/secciones/telas.json), que
 * carga este JS una vez y llama a NUCLEO_VISTAS.ambientes con la fila (docs/SECCION_LISTADO.md, ACCIONES).
 *
 *   Plantillas  una foto por ambiente con el mueble tapizado en verde croma mate (v-<ambiente>.jpg, aquí al lado).
 *               Del verde sale el recorte (por su tono) y la luz y las arrugas (por su brillo); la tela va encima.
 *   Orden       primero los ambientes de su «Simular con» (el producto, por su nombre) y debajo los demás productos, en
 *               el orden de la lista de Marta; sin «Simular con» o con uno que no tiene foto, todos.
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
      // T0804: un trozo pequeño que cae dentro del contorno del mueble (la pared entre las patas de una mesita) también es tela.
      var bx = tam.map(function () { return [W, H, 0, 0]; }), l, cj;
      for (i = 0; i < N; i++) if (lab[i]) { cj = bx[lab[i]]; var bxx = i % W, byy = (i / W) | 0; if (bxx < cj[0]) cj[0] = bxx; if (byy < cj[1]) cj[1] = byy; if (bxx > cj[2]) cj[2] = bxx; if (byy > cj[3]) cj[3] = byy; }
      var gr = [W, H, 0, 0];
      for (l = 1; l < tam.length; l++) if (vale[l]) { cj = bx[l]; gr[0] = Math.min(gr[0], cj[0]); gr[1] = Math.min(gr[1], cj[1]); gr[2] = Math.max(gr[2], cj[2]); gr[3] = Math.max(gr[3], cj[3]); }
      for (l = 1; l < tam.length; l++) if (!vale[l] && tam[l] >= 20) { cj = bx[l]; if (cj[0] > gr[0] && cj[1] > gr[1] && cj[2] < gr[2] && cj[3] < gr[3]) vale[l] = true; }
      var cerca = caja(Float32Array.from(lab, function (l) { return l && vale[l] ? 1 : 0; }), W, H, 3);
      for (i = 0; i < N; i++) if (cerca[i] < 0.02) A[i] = 0;
      // T0804: en el borde del mueble, también el verde muy claro (donde da la luz) o muy oscuro (en sombra): crece desde el
      // mueble por lo que aún es verdoso.
      var debil = new Float32Array(N), ya = new Uint8Array(N);
      for (i = 0; i < N; i++) {
        var dr = d[i * 4], dg = d[i * 4 + 1], db = d[i * 4 + 2], dmx = Math.max(dr, dg, db), dc = dmx - Math.min(dr, dg, db);
        if (dmx !== dg || !dc) continue;
        var dh = 60 * ((db - dr) / dc + 2);
        debil[i] = s3((dc / dmx - 0.08) / 0.08) * s3((dh - 70) / 12) * s3((175 - dh) / 15) * s3((dg - 4) / 8);
      }
      t = 0;
      for (i = 0; i < N; i++) if (A[i] > 0.5) { ya[i] = 1; pila[t++] = i; }
      while (t) {
        var jj = pila[--t], jx = jj % W, vv = [jx > 0 ? jj - 1 : -1, jx < W - 1 ? jj + 1 : -1, jj - W, jj + W];
        for (var qq = 0; qq < 4; qq++) { var u = vv[qq]; if (u >= 0 && u < N && !ya[u] && debil[u] > 0.5) { ya[u] = 1; A[u] = Math.max(A[u], debil[u]); pila[t++] = u; } }
      }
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

  // Los 15 productos de la lista «simular» de Marta (SIMULACIONES), en su orden, con sus fotos. mueble: su nombre en la
  // lista (así se encuentra el de su «Simular con»). «del»: cómo se nombra en el pie («butaca del rincón de lectura»).
  // pxcm: px de la foto por cm de mueble (las de T1002, a ojo; las de T0804, del ancho de lo verde y lo que mide el mueble
  // de verdad: puff 55 cm, cabecero infantil 90, rulo 90, banco 120, butaca 80, cojín 50, estor 110, cabecero individual
  // 100, los tres cojines del sofá 165, las cortinas con la ventana 220, la pared 320). luz: el tono de su luz.
  var AMBIENTES = [
    { id: 'sofa', nombre: 'Sofá', del: 'del sofá', mueble: 'Cojín', pxcm: 17, luz: [1.01, 1, 0.98] },
    { id: 'atico', nombre: 'Ático', del: 'del ático', mueble: 'Cojín', pxcm: 10.6, luz: [1, 0.99, 0.97] },
    { id: 'biblioteca', nombre: 'Biblioteca', del: 'de la biblioteca', mueble: 'Cojín', pxcm: 12.5, luz: [1.05, 0.98, 0.88] },
    { id: 'salon', nombre: 'Salón', del: 'del salón', mueble: 'Puff cuadrado', pxcm: 10.5, luz: [1.02, 1, 0.97] },
    { id: 'dormitorio', nombre: 'Dormitorio', del: 'del dormitorio', mueble: 'Cabecero de matrimonio', pxcm: 5.1, luz: [1, 1, 1] },
    { id: 'dormitorio-calido', nombre: 'Dormitorio cálido', del: 'del dormitorio cálido', mueble: 'Cabecero de matrimonio', pxcm: 5.5, luz: [1.05, 0.99, 0.9] },
    { id: 'loft', nombre: 'Loft', del: 'del loft', mueble: 'Puff hexagonal', pxcm: 10.5, luz: [1, 0.99, 0.96] },
    { id: 'puff-redondo', nombre: 'Salón con vistas', del: 'del salón con vistas', mueble: 'Puff redondo', pxcm: 7.25, luz: [1.02, 1, 0.97] },
    { id: 'cabecero-infantil', nombre: 'Dormitorio infantil', del: 'del dormitorio infantil', mueble: 'Cabecero infantil', pxcm: 3.9, luz: [1, 1, 1] },
    { id: 'cojin-rulo', nombre: 'Dormitorio', del: 'del dormitorio', mueble: 'Cojín rulo', pxcm: 4.51, luz: [1.02, 1, 0.97] },
    { id: 'banco', nombre: 'Dormitorio con banco', del: 'del dormitorio con banco', mueble: 'Banco tapizado', pxcm: 5.73, luz: [1.02, 1, 0.97] },
    { id: 'butaca', nombre: 'Rincón de lectura', del: 'del rincón de lectura', mueble: 'Butaca', pxcm: 6.6, luz: [1.03, 1, 0.95] },
    { id: 'cojin-rectangular', nombre: 'Sofá de lino', del: 'del sofá de lino', mueble: 'Cojín rectangular', pxcm: 6.2, luz: [1.03, 1, 0.95] },
    { id: 'estor', nombre: 'Comedor', del: 'del comedor', mueble: 'Estor', pxcm: 2.8, luz: [1.02, 1, 0.97] },
    { id: 'cabecero-individual', nombre: 'Dormitorio individual', del: 'del dormitorio individual', mueble: 'Cabecero individual', pxcm: 3.93, luz: [1.02, 1, 0.97] },
    { id: 'cojines-sofa', nombre: 'Salón', del: 'del salón', mueble: 'Cojines de sofá', pxcm: 3.76, luz: [1.02, 1, 0.97] },
    { id: 'cortinas', nombre: 'Salón con ventanal', del: 'del salón con ventanal', mueble: 'Cortinas', pxcm: 2.22, luz: [1, 1, 1] },
    { id: 'papel-pintado', nombre: 'Dormitorio', del: 'del dormitorio', mueble: 'Papel pintado', pxcm: 2.34, luz: [1.02, 1, 0.97] }
  ];
  // Las 4 miniaturas del catálogo: la de su «Simular con» y después estas, una por producto (variadas: puff, cabecero, butaca,
  // cortinas, cojín).
  var PRODUCTOS = AMBIENTES.map(function (a) { return a.mueble; }).filter(function (m, i, t) { return t.indexOf(m) === i; }).length;
  var ESCAPARATE = ['salon', 'dormitorio', 'butaca', 'cortinas', 'sofa', 'puff-redondo'];
  var CM_SIN_RAPPORT = 30;
  var DRIVE = 'Esta foto está en Drive y desde ahí no se puede pintar. Avisa a Utilo para pasarla a la app y vuelve a probar.';
  /** Sin tildes ni mayúsculas: la del núcleo (T0736, window.UN.plano); en el catálogo, que no carga el núcleo, la suya (catalogo.js). */
  function plano(s) { return window.UN.plano(s).trim(); }
  /** El producto de su «Simular con» como lo nombra AMBIENTES («cojin rulo» → «Cojín rulo»), o '' si no tiene foto. */
  function productoDe(sim) {
    var s = plano(sim).replace(/\s+/g, ' ');
    if (!s) return '';
    var a = AMBIENTES.filter(function (x) { return plano(x.mueble) === s; })[0];
    return a ? a.mueble : '';
  }
  /** [los de su «Simular con», los demás]; sin producto (o uno sin foto), [[], todos]. */
  function ordenar(producto) {
    var suyos = AMBIENTES.filter(function (a) { return producto && a.mueble === producto; });
    return [suyos, AMBIENTES.filter(function (a) { return suyos.indexOf(a) < 0; })];
  }
  /** Los 4 ambientes de la ficha del catálogo: el primero de su «Simular con» y los del escaparate, sin repetir producto. */
  function cuatro(producto) {
    var res = ordenar(producto)[0].slice(0, 1), vistos = res.map(function (a) { return a.mueble; });
    ESCAPARATE.forEach(function (id) {
      var a = AMBIENTES.filter(function (x) { return x.id === id; })[0];
      if (res.length < 4 && vistos.indexOf(a.mueble) < 0) { res.push(a); vistos.push(a.mueble); }
    });
    return res;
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
    '.amb-velo [hidden]{display:none!important}' +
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

  var cacheP = {}, cacheT = {}, abierta = null; // abierta: cómo cerrar la vista que está puesta
  function laPlantilla(a, maxW) { var k = a.id + '|' + (maxW || 0); return cacheP[k] || (cacheP[k] = plantilla(BASE + 'v-' + a.id + '.jpg', maxW)); }
  function laTela(src) { return cacheT[src] || (cacheT[src] = tela(src).catch(function (e) { delete cacheT[src]; throw e; })); }

  /** La vista: o = lo que da la sección Listado (fila, codigo, valor, dato, imagen, aviso). Devuelve una promesa que se cumple al abrirse.
   *  T0805 · Desde el catálogo de las marcas, además o.marca (sin «− / +» ni lo de Marta) y o.ambiente (el que se abre).
   *  T1094 · Con o.guardar === false (el iPad de la reunión), sin «Guardar imagen». */
  function abrir(o) {
    estilos();
    // T0801 · Los textos que ve una marca, en su idioma (o.t, de telas/catalogo/idioma.js); en Mis telas, en castellano.
    var t = o.t || function (es, h) { return es.replace(/\{(\w+)\}/g, function (m, k) { return h[k]; }); };
    var foto = o.imagen(o.dato('ENLACE_FOTO')), nombre = o.valor('COLOR') || o.codigo, codigo = o.codigo || '';
    var rapport = cmDe(o.dato('ID_DISENO.RAPPORT_ANCHO')), partes = ordenar(productoDe(o.valor('ID_SIMULACION'))), marca = !!o.marca;
    var factor = 1, actual = null, turno = 0, antes = document.activeElement;
    var cm = function () { return (rapport || CM_SIN_RAPPORT) * factor; };
    var velo = document.createElement('div');
    velo.className = 'amb-velo'; velo.setAttribute('role', 'dialog'); velo.setAttribute('aria-modal', 'true'); velo.setAttribute('aria-labelledby', 'amb-tit');
    var lista = function (as) { return as.map(function (a) { return '<button type="button" data-amb="' + a.id + '" aria-pressed="false"><canvas></canvas><span><b>' + esc(t(a.mueble)) + '</b><small>' + esc(t(a.nombre)) + '</small></span></button>'; }).join(''); };
    velo.innerHTML = '<div class="amb-cab">' + (foto ? '<img src="' + esc(foto) + '" alt="" referrerpolicy="no-referrer">' : '') +
      '<div><b id="amb-tit">' + esc(t('{nombre} en sus ambientes', { nombre: nombre })) + '</b><small>' + esc(codigo) + '</small></div><button type="button" class="amb-x" data-cerrar aria-label="' + esc(t('Cerrar')) + '">×</button></div>' +
      '<div class="amb-escena"><div class="amb-lienzo"><canvas data-grande aria-label="' + esc(t('La tela en el ambiente')) + '"></canvas><span class="amb-pinta" data-pinta hidden>' + esc(t('Pintando…')) + '</span><p class="amb-msg" data-msg hidden></p></div>' +
      '<aside class="amb-lado">' + (partes[0].length ? '<div><h4>' + (marca ? esc(t('Para lo que se ha pensado')) : 'Con su «Simular con»') + '</h4><div class="amb-lista">' + lista(partes[0]) + '</div></div>' : '') +
      '<div><h4>' + esc(partes[0].length ? t('Otros productos') : t('Los {n} productos', { n: PRODUCTOS })) + '</h4><div class="amb-lista">' + lista(partes[1]) + '</div></div>' +
      (marca ? '' : '<div><h4>Tamaño del dibujo</h4><div class="amb-tam"><button type="button" data-menos aria-label="Dibujo más pequeño">−</button><output data-tam></output><button type="button" data-mas aria-label="Dibujo más grande">+</button></div><p class="amb-nota amb-tam-nota" data-tam-nota></p></div>') +
      '</aside></div>' +
      '<div class="amb-pie"><p class="amb-nota" data-pie>' + esc(t('Simulación orientativa')) + (marca ? '.' : ', pintada en tu dispositivo sin IA ni coste.') + '</p><button type="button" class="u-btn" data-guardar' + (o.guardar === false ? ' hidden' : '') + '>' + esc(t('Guardar imagen')) + '</button></div>';
    document.body.appendChild(velo);
    document.body.style.overflow = 'hidden';
    var $ = function (s) { return velo.querySelector(s); }, grande = $('[data-grande]');

    var quitarPaso = ATRAS.poner(cerrar);
    function cerrar() {
      turno++; quitarPaso();
      window.removeEventListener('keydown', tecla, true);
      velo.remove();
      abierta = null;
      document.body.style.overflow = '';
      if (antes && antes.focus) antes.focus();
    }
    // Escape cierra solo la vista: antes que nadie (la ficha de debajo también se cierra con Escape).
    function tecla(e) { if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); cerrar(); } }
    function mensaje(t) { var m = $('[data-msg]'); m.textContent = t; m.hidden = !t; grande.hidden = !!t; $('[data-guardar]').disabled = !!t; }
    function fallo(e) {
      if (marca) return mensaje(t('No se ha podido pintar esta tela.')); // a una marca, sin el detalle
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
      if (marca) return;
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
        $('[data-pie]').textContent = marca ? t('Simulación orientativa: {mueble} {del}.', { mueble: t(actual.mueble).toLowerCase(), del: actual.del, nombre: t(actual.nombre).toLowerCase() })
          : 'Simulación orientativa: ' + actual.mueble.toLowerCase() + ' ' + actual.del + ', pintada en tu dispositivo sin IA ni coste.';
        miniaturas(yo);
      }, function (e) { if (yo === turno) { pinta.hidden = true; fallo(e); } });
    }
    /** Las miniaturas de la lista, una tras otra (si se cambia el tamaño o se cierra, se paran). */
    function miniaturas(yo) {
      var bs = [].slice.call(velo.querySelectorAll('[data-amb]'));
      (function sig(i) {
        if (i >= bs.length || yo !== turno) return;
        var a = AMBIENTES.filter(function (x) { return x.id === bs[i].getAttribute('data-amb'); })[0];
        pintarEn(bs[i].querySelector('canvas'), a, 160).then(function () { sig(i + 1); }, function () { /* esa miniatura se queda vacía */ });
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
      x.fillText(t('Simulación orientativa') + (codigo ? ' · ' + codigo : ''), Math.round(alto * 0.5), grande.height + alto / 2);
      var nom = (codigo || 'tela') + '-' + actual.id + '.jpg';
      c.toBlob(function (blob) {
        if (!blob) { o.aviso('No se ha podido guardar la imagen.'); return; }
        var file = typeof File === 'function' ? new File([blob], nom, { type: 'image/jpeg' }) : null;
        // En el móvil, compartir (WhatsApp, Fotos); si no se puede, se baja.
        if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
          navigator.share({ files: [file], title: nombre }).catch(function () { /* ha cerrado la ventana de compartir */ });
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
    abierta = cerrar;
    $('[data-cerrar]').focus();
    if (!foto) { tamano(); mensaje('Pon una foto de la tela para verla en ambientes.'); return Promise.resolve(); }
    elegir(o.ambiente && AMBIENTES.some(function (a) { return a.id === o.ambiente; }) ? o.ambiente : (partes[0][0] || partes[1][0]).id);
    return Promise.resolve();
  }

  window.NUCLEO_VISTAS = window.NUCLEO_VISTAS || {};
  window.NUCLEO_VISTAS.ambientes = abrir;
  /** T1094 · Cierra la vista si está abierta (en la reunión, Marta enseña otra tela o acaba). */
  window.NUCLEO_VISTAS.ambientes.cerrar = function () { if (abierta) abierta(); };
  // Para las pruebas en node (herramientas/probar-listado-telas.js): lo que no pinta.
  /** T0805 · Para el catálogo: pinta un ambiente en un canvas pequeño (las miniaturas de su ficha). */
  window.NUCLEO_VISTAS.ambientes.miniatura = function (canvas, id, foto, cm) {
    var a = AMBIENTES.filter(function (x) { return x.id === id; })[0];
    return Promise.all([laPlantilla(a, 360), laTela(foto)]).then(function (r) {
      var img = pintar(r[0], r[1], { pxcm: a.pxcm, cm: cm || CM_SIN_RAPPORT, luz: a.luz });
      canvas.width = r[0].W; canvas.height = r[0].H; canvas.getContext('2d').putImageData(img, 0, 0);
    });
  };
  window.NUCLEO_VISTAS.ambientes.calculos = { DRIVE: DRIVE, productoDe: productoDe, ordenar: ordenar, cuatro: cuatro, cmDe: cmDe,
    AMBIENTES: AMBIENTES, PRODUCTOS: PRODUCTOS, CM_SIN_RAPPORT: CM_SIN_RAPPORT };
})();
