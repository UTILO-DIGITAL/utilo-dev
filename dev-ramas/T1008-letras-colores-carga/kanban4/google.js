/*
 * Entrar con Google · UTILO_CORE 4.0 (T0190)
 * La web ya no pide PIN: cada persona entra con su cuenta de Google y la web manda su llave (token de acceso) en
 * cada llamada al motor del negocio, que comprueba con Google de quién es (API_WEB.gs de utilo-apps).
 * La llave se guarda en este dispositivo hasta que caduca (una hora). Para pedir otra, Google exige un clic de
 * la persona: si caduca, sale un aviso con el botón «Continuar» y la llamada sigue sola después.
 * Lo usa kanban4/app.js, en la página principal y dentro del tablero (el «puente» de google.script.run).
 * T0201: la llave lleva también el permiso «solo los archivos que crea o abre esta web» (drive.file): con él, el motor
 * lee y escribe el Excel del negocio en nombre de la persona. La primera vez, la persona conecta ese Excel con la
 * ventana de Google para elegir archivos (UG.conectar); Utilo no tiene acceso propio a los Excel.
 * T0207: lo mismo con cada Excel de un módulo (ECONOMIA, GESTION) y con las carpetas de facturas: UG.conectar acepta
 * un Excel o una carpeta, y UG.seccion (la llamada de los módulos de sección) pide conectarlo dentro de la sección y
 * vuelve a probar. UG.elegir abre la ventana de Google en una carpeta para escoger un archivo que ya está en Drive.
 * T0209: sesión larga. Si el motor la tiene («inicio» · sesionLarga, que guarda UG.configurar), al entrar se pide a Google
 * un código y el motor devuelve la llave de una hora y la de renovación cifrada, que se guarda aquí («sesion»). Cuando la
 * llave caduca se renueva sola (fn «renovar»), sin clics. Solo si Google ya no acepta la renovación se pide entrar otra vez.
 * T0765: una lectura que se corta por la red se repite sola (enviar): el iPhone corta lo que está a medias al pasar a segundo
 * plano o bloquearse y, al volver, Safari da «Load failed». Lo que escribe no se repite (podría quedar hecho dos veces).
 * T0987: y una lectura que no contesta en PLAZO se corta y se repite igual: lo que sale justo al volver a la página (el
 * ordenador que despierta, la pestaña escondida horas) puede ir por una conexión que ya no existe y quedarse minutos colgado.
 */
(function () {
  'use strict';
  var C = window.KANBAN || {};
  var K = 'kanban_' + (C.clave || 'negocio') + '_google';
  // T0753: solo permisos no sensibles. La app de Google «Utilo web» está En producción sin verificar: un permiso sensible
  // (spreadsheets, drive entero, gmail…) obliga a verificarla y, mientras, nadie nuevo puede entrar. No se añade sin su tarea.
  var ALCANCE = 'openid email https://www.googleapis.com/auth/drive.file';

  function leer() { try { return JSON.parse(localStorage.getItem(K) || 'null'); } catch (e) { return null; } }
  function guardar(o) { try { localStorage.setItem(K, JSON.stringify(o)); } catch (e) {} }
  function borrar() { try { localStorage.removeItem(K); } catch (e) {} }
  // T0209: ¿tiene el motor la sesión larga? (lo dice «inicio»; se guarda para las páginas que no lo preguntan)
  function largo() { try { return localStorage.getItem(K + '_largo') === '1'; } catch (e) { return false; } }
  function postMotor(cuerpo) {
    return fetch(C.api, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(cuerpo) })
      .then(function (r) { if (!r.ok) throw new Error('No hay conexión con el DAILY (' + r.status + ').'); return r.json(); })
      .then(function (o) { if (!o.ok) throw new Error(String(o.error || 'Error').replace(/^(ACCESO|SESION):\s*/, '')); return o.r; });
  }
  var renovando = null;

  /* T0765 · Las lecturas que se cortan por la red: se repiten cuando la página se vuelve a ver, hasta 3 veces, sin que la persona
   * lo note. Todos los «Load failed (tablasLeer)» de Telas venían de eso (el iPhone de Marta en segundo plano con la lectura a
   * medias). Si aun así no llega, el error en castellano. */
  var LECTURAS = { tablasLeer: 1, tablasFila: 1 };
  var ESPERAS = [500, 2000, 5000];
  var SIN_RED = 'No hay conexión. Comprueba la red y vuelve a intentarlo.';
  /* T0987 · Una lectura que no contesta. Al volver a una pestaña escondida horas (o al despertar el ordenador), lo que sale en
   * ese mismo instante puede ir por una conexión que ya no existe, y el navegador tarda minutos en rendirse y pedirlo otra vez:
   * en Telas, el 01/12, dos lecturas de 345 y 350 s (el 30/11, en el móvil, 65 y 70 s), mientras las de un segundo después
   * tardaban 4. Si en PLAZO no ha empezado a llegar la respuesta, se corta y se repite como una de red (por otra conexión).
   * Una lectura normal tarda como mucho unos 30 s (cuando el motor tiene que ir al Excel). Lo que escribe no se corta. */
  var PLAZO = 45000;
  var SIN_RESPUESTA = 'El servidor no contesta. Vuelve a intentarlo en un momento.';
  function pedir(api, c) {
    var op = { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(c) };
    if (!LECTURAS[c.fn] || typeof AbortController !== 'function') return fetch(api, op);
    var ac = new AbortController(), cortada = false;
    op.signal = ac.signal;
    var t = setTimeout(function () { cortada = true; ac.abort(); }, PLAZO);
    return fetch(api, op).then(function (r) { clearTimeout(t); return r; }, function (e) {
      clearTimeout(t);
      if (!cortada) throw e;
      var x = new Error(SIN_RESPUESTA);
      x.plazo = true;
      throw x;
    });
  }
  /** Lo que da fetch cuando no llega: Safari «Load failed», Chrome «Failed to fetch», Firefox «NetworkError…». */
  function deRed(e) {
    return !!e && (e.name === 'TypeError' || /Load failed|Failed to fetch|NetworkError|network connection was lost/i.test(String(e.message)));
  }
  /** Espera a que la página se vea (en segundo plano no sirve de nada volver a pedir). */
  function cuandoSeVea() {
    return new Promise(function (ok) {
      if (typeof document === 'undefined' || document.visibilityState !== 'hidden') return ok();
      var f = function () { if (document.visibilityState !== 'hidden') { document.removeEventListener('visibilitychange', f); ok(); } };
      document.addEventListener('visibilitychange', f);
    });
  }
  /** El POST al motor; si es una lectura y se corta por la red (o no contesta, T0987), otra vez cuando se vea la página. */
  function enviar(api, c, intento) {
    intento = intento || 0;
    return pedir(api, c).catch(function (e) {
      if (!deRed(e) && !e.plazo) throw e;
      if (!LECTURAS[c.fn] || intento >= ESPERAS.length) throw new Error(e.plazo ? SIN_RESPUESTA : SIN_RED);
      return cuandoSeVea()
        .then(function () { return new Promise(function (ok) { setTimeout(ok, ESPERAS[intento]); }); })
        .then(cuandoSeVea)
        .then(function () { return enviar(api, c, intento + 1); });
    });
  }

  /** Carga la librería de Google la primera vez que hace falta. */
  function cargarGoogle() {
    return new Promise(function (ok, ko) {
      if (window.google && google.accounts && google.accounts.oauth2) return ok();
      var s = document.createElement('script');
      s.src = 'https://accounts.google.com/gsi/client';
      s.onload = function () { ok(); };
      s.onerror = function () { ko(new Error('No se ha podido cargar Google. Comprueba la conexión.')); };
      document.head.appendChild(s);
    });
  }

  var UG = {
    /** Llave válida (con dos minutos de margen) o null. */
    llave: function () {
      var o = leer();
      return o && o.token && o.exp - Date.now() > 120000 ? o.token : null;
    },
    correo: function () { return (leer() || {}).correo || ''; },
    /** T0209: ¿hay sesión larga guardada en este dispositivo? */
    tieneSesion: function () { return !!(leer() || {}).sesion; },
    /** T0209: lo que dice «inicio» del motor: si tiene sesión larga, la próxima entrada pide un código. */
    configurar: function (o) { try { localStorage.setItem(K + '_largo', o && o.sesionLarga ? '1' : '0'); } catch (e) {} },
    /** T0209: llave válida; si ha caducado y hay sesión larga, la renueva sin clics. Si no se puede, falla. */
    asegurar: function () {
      var t = UG.llave();
      if (t) return Promise.resolve(t);
      var o = leer();
      if (!o || !o.sesion) return Promise.reject(new Error('Tu sesión de Google ha caducado.'));
      if (renovando) return renovando;
      renovando = postMotor({ fn: 'renovar', sesion: o.sesion }).then(function (r) {
        var g = leer() || o;
        g.token = r.token; g.exp = Date.now() + (Number(r.exp) || 3600) * 1000;
        guardar(g); renovando = null;
        return r.token;
      }, function (e) {
        var g = leer(); if (g) { delete g.sesion; g.exp = 0; guardar(g); } // ya no vale: la próxima entrada pide otra
        renovando = null; throw e;
      });
      return renovando;
    },
    /** Abre la ventana de Google. Hay que llamarla desde un clic de la persona. */
    entrar: function () {
      var antes = leer();
      if (largo()) return entrarLargo(antes, false);
      return cargarGoogle().then(function () {
        return new Promise(function (ok, ko) {
          google.accounts.oauth2.initTokenClient({
            client_id: C.google,
            scope: ALCANCE,
            hint: (antes && antes.correo) || '',
            callback: function (r) {
              if (r.error) return ko(new Error('Google no ha dado permiso (' + r.error + ').'));
              guardar({ token: r.access_token, exp: Date.now() + (Number(r.expires_in) || 3600) * 1000, correo: (antes && antes.correo) || '' });
              ok(r.access_token);
            },
            error_callback: function (e) {
              ko(new Error(e && e.type === 'popup_closed' ? 'Has cerrado la ventana de Google sin entrar.' : 'No se ha podido abrir la ventana de Google. Revisa que el navegador no bloquee ventanas.'));
            }
          }).requestAccessToken({ prompt: antes && antes.correo ? '' : 'select_account' });
        });
      });
    },
    /** Apunta el correo de la persona (lo devuelve el motor al entrar) para no preguntar la cuenta la próxima vez. */
    recordarCorreo: function (correo) { var o = leer(); if (o) { o.correo = correo || ''; guardar(o); } },
    /**
     * T0201: ventana de Google para conectar con la web el Excel del negocio (id). Hay que llamarla desde un clic.
     * T0207: también el Excel de un módulo o, con carpeta, una carpeta (la de facturas o la de tickets).
     */
    conectar: function (id, carpeta) {
      return picker(function (P) {
        var v = carpeta ? new P.DocsView(P.ViewId.FOLDERS).setIncludeFolders(true).setSelectFolderEnabled(true) : new P.DocsView(P.ViewId.SPREADSHEETS);
        return v.setFileIds(id).setMode(P.DocsViewMode.LIST);
      }, carpeta ? 'Elige la carpeta' : 'Elige el Excel del negocio',
      carpeta ? 'Has cerrado la ventana sin elegir la carpeta.' : 'Has cerrado la ventana sin elegir el Excel.').then(function () {});
    },
    /** T0207: ventana de Google abierta en una carpeta para elegir una imagen o un PDF que ya está en Drive: { id, nombre }. */
    elegir: function (carpeta, titulo) {
      return picker(function (P) {
        return new P.DocsView().setParent(carpeta).setMimeTypes('image/jpeg,image/png,image/webp,image/heic,image/heif,application/pdf').setMode(P.DocsViewMode.LIST);
      }, titulo || 'Elige el archivo', 'Has cerrado la ventana sin elegir ningún archivo.').then(function (d) {
        return { id: d.id, nombre: d.name };
      });
    },
    /**
     * T0207: llamada de un módulo de sección (economia.js, gestion.js). Si falta conectar un Excel o una carpeta
     * («CONECTAR:id: …»), lo pide con un aviso dentro de la página, lo conecta y vuelve a llamar. Si se acaba la sesión,
     * borra la de este dispositivo (clave) y recarga para volver a entrar.
     * T0767 · op.sinConectar: una lectura de fondo que no es de la sección abierta (las ventas de Pedidos en Marcas) no pide
     * conectar: falla al momento con e.conectar = id. Antes abría la ventana y la lectura esperaba al clic (1497 s en Telas).
     */
    seccion: function (api, cuerpo, clave, op) {
      return UG.llamar(api, cuerpo).catch(function (e) {
        var m = /^CONECTAR:([^:]+):\s*(.*)$/.exec(e.message);
        if (m && op && op.sinConectar) { var x = new Error(m[2]); x.conectar = m[1]; throw x; }
        if (m) return avisoConectar(m[1], m[2]).then(function () { return UG.seccion(api, cuerpo, clave, op); });
        if (e.acceso) { try { localStorage.removeItem(clave); } catch (x) {} location.reload(); }
        throw new Error(String(e.message || 'Error').replace(/^(SECCION|ACCESO):\s*/, ''));
      });
    },
    /** Cierra la sesión y quita el permiso de la llave. */
    salir: function () {
      var o = leer();
      borrar();
      if (o && o.token && window.google && google.accounts && google.accounts.oauth2) google.accounts.oauth2.revoke(o.token, function () {});
    },
    /** Aviso con un botón para pedir otra llave cuando ha caducado (Google necesita el clic). */
    pedirClic: function () {
      return new Promise(function (ok, ko) {
        var v = document.createElement('div');
        v.setAttribute('role', 'alertdialog');
        // T0749: a lo ancho (16 px a cada lado, hasta 560) y centrado sin left:50%, que lo dejaba en media pantalla y partía el
        // texto; con la barra de secciones abajo (núcleo, móvil), por encima de ella: .ug-clic en estilos/nucleo.css.
        v.className = 'ug-clic';
        v.style.cssText = 'position:fixed;left:16px;right:16px;margin:0 auto;width:max-content;max-width:min(560px,calc(100vw - 32px));box-sizing:border-box;' +
          'bottom:calc(24px + env(safe-area-inset-bottom, 0px));z-index:100000;background:var(--color-texto);color:var(--color-superficie);' +
          'padding:12px 14px;border-radius:12px;box-shadow:0 6px 24px rgba(0,0,0,.25);display:flex;gap:12px;align-items:center;' +
          'font:15px/1.35 system-ui,sans-serif';
        v.innerHTML = '<span style="flex:1 1 auto;min-width:0">Tu sesión de Google ha caducado.</span>';
        var b = document.createElement('button');
        b.type = 'button';
        b.textContent = 'Continuar';
        b.style.cssText = 'flex:none;border:0;border-radius:8px;padding:8px 14px;font:600 15px system-ui,sans-serif;background:var(--color-superficie);color:var(--color-texto);cursor:pointer';
        b.onclick = function () {
          b.disabled = true;
          UG.entrar().then(function (t) { v.remove(); ok(t); }, function (e) { v.remove(); ko(e); });
        };
        v.appendChild(b);
        capa().appendChild(v); // T0208: dentro de una sección, en #sx-panel (lo demás está oculto)
        b.focus();
      });
    },
    /** Llamada al motor con la llave de la persona. Si ha caducado, pide el clic y lo intenta otra vez. */
    llamar: function (api, cuerpo, otraVez) {
      var t = UG.llave();
      // T0209: con sesión larga, la llave caducada se renueva sola; solo si eso falla se pide el clic.
      return (t ? Promise.resolve(t) : UG.asegurar().catch(function () { return UG.pedirClic(); })).then(function (tok) {
        var c = {};
        for (var k in cuerpo) if (Object.prototype.hasOwnProperty.call(cuerpo, k)) c[k] = cuerpo[k];
        c.token = tok;
        return enviar(api, c); // T0765: las lecturas que corta la red, otra vez
      }).then(function (r) {
        if (!r.ok) throw new Error('No hay conexión con el DAILY (' + r.status + ').');
        return r.json();
      }).then(function (o) {
        if (o.ok) return o.r;
        var e = new Error(String(o.error || 'Error'));
        e.acceso = /^ACCESO:/.test(e.message);
        if (e.acceso && /caducado/.test(e.message) && !otraVez) {
          var g = leer(); if (g) { g.exp = 0; guardar(g); }
          return UG.llamar(api, cuerpo, true);
        }
        throw e;
      });
    }
  };
  /**
   * T0208: la ventana de Google se coloca sola con medidas de la página, que dentro de una sección (todo lo demás oculto)
   * salen mal: queda descentrada y sin fondo. Su fondo pasa a cubrir la pantalla y, cuando ya está pintada, se mide y se
   * centra (la caja exterior no tiene ancho propio, así que no vale centrarla solo con CSS).
   */
  function estiloPicker() {
    if (document.getElementById('ug-picker')) return;
    var st = document.createElement('style');
    st.id = 'ug-picker';
    st.textContent = '.picker-dialog-bg{position:fixed!important;top:0!important;left:0!important;width:100%!important;height:100%!important;z-index:100001!important}' +
      'div.picker-dialog-bg{background:#000!important;opacity:.45!important}' +
      '.picker-dialog{position:fixed!important;z-index:100002!important}';
    document.head.appendChild(st);
    // T0215: al girar el móvil, se vuelve a ajustar (sin reintentos: si no está abierta, no hace nada).
    window.addEventListener('resize', function () { centrarPicker(40); });
  }
  /**
   * T0215: en el móvil, Google pinta la ventana con el ancho entero de la pantalla (o más) y el borde; centrada con un
   * margen de 8 px se salía por la derecha y el botón de elegir quedaba fuera. Si no cabe, se estrecha (y se acorta)
   * hasta dejar 8 px a cada lado; el marco de dentro sigue al contenido (min-width:100%).
   */
  function centrarPicker(n) {
    var d = document.querySelector('.picker-dialog'), c = d && d.querySelector('.picker-dialog-content');
    var r = c && c.getBoundingClientRect();
    if (!r || !r.width) { if ((n || 0) < 40) setTimeout(function () { centrarPicker((n || 0) + 1); }, 100); return; }
    var M = 8, de = document.documentElement;
    var anchoV = de.clientWidth || window.innerWidth, altoV = de.clientHeight || window.innerHeight;
    var borde = Math.max(0, d.offsetWidth - c.offsetWidth), resto = Math.max(0, d.offsetHeight - c.offsetHeight);
    if (c.offsetWidth + borde > anchoV - 2 * M) c.style.setProperty('width', (anchoV - 2 * M - borde) + 'px', 'important');
    if (c.offsetHeight + resto > altoV - 2 * M) c.style.setProperty('height', Math.max(240, altoV - 2 * M - resto) + 'px', 'important');
    d.style.setProperty('left', Math.max(M, Math.round((anchoV - d.offsetWidth) / 2)) + 'px', 'important');
    d.style.setProperty('top', Math.max(M, Math.round((altoV - d.offsetHeight) / 2)) + 'px', 'important');
  }

  /**
   * T0209: entrar con sesión larga. Google da un código; el motor lo cambia por la llave de una hora y la de renovación
   * cifrada. Si la persona ya había dado permiso con la llave corta, Google no da la de renovación: el motor quita ese
   * permiso y se pide otra vez (un clic más, solo la primera vez).
   */
  function entrarLargo(antes, otraVez) {
    return cargarGoogle().then(function () {
      return new Promise(function (ok, ko) {
        google.accounts.oauth2.initCodeClient({
          client_id: C.google,
          scope: ALCANCE,
          ux_mode: 'popup',
          login_hint: (antes && antes.correo) || '',
          select_account: !(antes && antes.correo),
          callback: function (r) {
            if (r.error) return ko(new Error('Google no ha dado permiso (' + r.error + ').'));
            postMotor({ fn: 'sesion', code: r.code }).then(function (s) {
              if (s.repetir) {
                if (otraVez) throw new Error('Google no ha dado la sesión larga. Vuelve a entrar.');
                return unClicMas().then(function () { return entrarLargo(antes, true); });
              }
              guardar({ token: s.token, exp: Date.now() + (Number(s.exp) || 3600) * 1000, correo: s.correo || (antes && antes.correo) || '', sesion: s.sesion });
              return s.token;
            }).then(ok, ko);
          },
          error_callback: function (e) {
            ko(new Error(e && e.type === 'popup_closed' ? 'Has cerrado la ventana de Google sin entrar.' : 'No se ha podido abrir la ventana de Google. Revisa que el navegador no bloquee ventanas.'));
          }
        }).requestCode();
      });
    });
  }

  /** T0209: Google necesita otro clic para abrir su ventana por segunda vez. */
  function unClicMas() {
    return new Promise(function (ok) {
      var v = document.createElement('div');
      v.setAttribute('role', 'alertdialog');
      v.style.cssText = 'position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;padding:16px';
      v.innerHTML = '<div style="background:var(--color-superficie);color:var(--color-texto);border-radius:14px;padding:20px;max-width:380px;width:100%;font:15px/1.45 system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.25)">' +
        '<p style="margin:0 0 14px">Un paso más: Google tiene que confirmar que esta web puede mantener tu sesión abierta en este dispositivo.</p>' +
        '<div style="display:flex;justify-content:flex-end"><button type="button" style="border:0;background:var(--color-texto);color:var(--color-superficie);border-radius:8px;padding:9px 14px;font:600 15px system-ui,sans-serif;cursor:pointer">Continuar</button></div></div>';
      var b = v.querySelector('button');
      b.onclick = function () { v.remove(); ok(); };
      (document.getElementById('sx-panel') || document.body).appendChild(v);
      b.focus();
    });
  }
  /** T0208: dónde se pintan los avisos: en una sección, kanban4 oculta todo lo que cuelga de la página salvo #sx-panel. */
  function capa() { return document.getElementById('sx-panel') || document.body; }

  /** Carga la ventana de Google para elegir archivos y la abre con la vista que da hacerVista(P): el archivo elegido. */
  function picker(hacerVista, titulo, cancelado) {
    estiloPicker();
    var t = UG.llave();
    if (!t) return Promise.reject(new Error('Tu sesión de Google ha caducado. Vuelve a entrar.'));
    return new Promise(function (ok, ko) {
      var listo = function () {
        window.gapi.load('picker', function () {
          var P = window.google.picker;
          // T0208: dentro de una sección, kanban4 oculta lo que cuelga de la página (body.sx-otra) salvo la ventana de Google
          // (.picker-dialog, en base.css y app.js). Si Google la pinta con otra clase y no se ve, se quita la ocultación mientras está abierta.
          var b = document.body, otra = false;
          var vuelve = function () { if (otra) b.classList.add('sx-otra'); otra = false; };
          setTimeout(function () {
            var d = document.querySelector('.picker-dialog');
            if (b.classList.contains('sx-otra') && (!d || getComputedStyle(d).display === 'none')) { otra = true; b.classList.remove('sx-otra'); }
          }, 600);
          setTimeout(centrarPicker, 50);
          new P.PickerBuilder().addView(hacerVista(P)).setOAuthToken(t).setDeveloperKey(C.clavePicker).setAppId(C.proyecto)
            .setTitle(titulo).setCallback(function (d) {
              if (d.action === P.Action.PICKED) { vuelve(); ok((d.docs || [])[0] || {}); }
              else if (d.action === P.Action.CANCEL) { vuelve(); ko(new Error(cancelado)); }
            }).build().setVisible(true);
        });
      };
      if (window.gapi) return listo();
      var s = document.createElement('script');
      s.src = 'https://apis.google.com/js/api.js';
      s.onload = listo;
      s.onerror = function () { ko(new Error('No se ha podido cargar la ventana de Google. Comprueba la conexión.')); };
      document.head.appendChild(s);
    });
  }

  /**
   * T0207: aviso dentro de la página para conectar un Excel o una carpeta (Google pide un clic). Se cumple al conectarlo.
   * T0208: un solo aviso por archivo aunque lo pidan varias llamadas a la vez (Gestión pide opciones y datos juntos), y
   * dentro de #sx-panel cuando lo hay: en una sección, kanban4 oculta todo lo demás que cuelga de la página.
   */
  var conectando = {};
  function avisoConectar(id, msg) {
    if (conectando[id]) return conectando[id];
    var p = conectando[id] = avisoConectarUno(id, msg);
    var fin = function () { delete conectando[id]; };
    p.then(fin, fin);
    return p;
  }
  function avisoConectarUno(id, msg) {
    return new Promise(function (ok, ko) {
      var v = document.createElement('div');
      v.setAttribute('role', 'alertdialog');
      v.style.cssText = 'position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;padding:16px';
      v.innerHTML = '<div style="background:var(--color-superficie);color:var(--color-texto);border-radius:14px;padding:20px;max-width:380px;width:100%;font:15px/1.45 system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.25)">' +
        '<p style="margin:0 0 14px"></p><p data-e style="margin:0 0 12px;color:#B3261E" hidden></p>' +
        '<div style="display:flex;gap:10px;justify-content:flex-end"><button type="button" data-no style="border:1px solid #ccc;background:var(--color-superficie);color:var(--color-texto);border-radius:8px;padding:9px 14px;font:600 15px system-ui,sans-serif;cursor:pointer">Ahora no</button>' +
        '<button type="button" data-si style="border:0;background:var(--color-texto);color:var(--color-superficie);border-radius:8px;padding:9px 14px;font:600 15px system-ui,sans-serif;cursor:pointer">Conectar</button></div></div>';
      v.querySelector('p').textContent = String(msg || 'Para seguir, conecta este archivo con la web (solo hace falta una vez).').replace(/^\w/, function (c) { return c.toUpperCase(); });
      var si = v.querySelector('[data-si]');
      v.querySelector('[data-no]').onclick = function () { v.remove(); ko(new Error('Sin conectar no se puede seguir. Vuelve a probar cuando quieras.')); };
      si.onclick = function () {
        si.disabled = true;
        v.style.display = 'none'; // T0208: el aviso no tapa la ventana de Google; vuelve si se cierra sin elegir
        UG.conectar(id, /carpeta/i.test(msg)).then(function () { v.remove(); ok(); }, function (e) {
          v.style.display = 'flex'; si.disabled = false; var x = v.querySelector('[data-e]'); x.textContent = e.message; x.hidden = false;
        });
      };
      capa().appendChild(v);
      si.focus();
    });
  }

  window.UG = UG;
})();
