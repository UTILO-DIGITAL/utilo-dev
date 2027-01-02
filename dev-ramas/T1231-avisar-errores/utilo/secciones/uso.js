/*
 * Uso · plataforma interna de Utilo sobre Supabase (T0682) · clientes/utilo/modulos/uso de utilo-apps
 *
 * Quién entra en la app de cada cliente y dónde se atasca, los últimos 14 días (la maqueta que aprobó Javi). Lo apunta la
 * app del cliente (nucleo/uso.js) en el Supabase de Utilo y aquí se lee con uso_apps() y uso_de() de la base, que solo se
 * lo dan a quien lleva la iniciativa de esa app (admin o responsable).
 * - Arriba, una pastilla por app (la última elegida se recuerda en el dispositivo).
 * - ¿La usan?: cada cuenta (por correo) con su nombre y perfil, la última vez en palabras, los días en cuadritos, cuántos de
 *   esos días entró y una frase con el aparato de siempre y lo que suele durar una visita.
 * - Qué usa: las secciones por días en que se abrieron y, si la configuración trae el menú de esa app (SECCIONES), las que
 *   nunca se han abierto.
 * - Qué cambia (T0719): por sección, cuántos cambios en sus tablas desde la app y desde Claude (cada línea nueva de sus LOG,
 *   que apunta herramientas/vigilar-tablas.js como eventos «cambio»). Si Marta solo trabaja desde Claude, sale igual.
 * - Dónde se atasca: los avisos en rojo y los errores, juntos por texto (cuántas veces, en cuántos días, la última) y las
 *   esperas largas (cuántas, la más larga y la mediana).
 * - Tiempos (T0780): lo que tardan las listas (cada lectura del motor) y las fotos, contra su objetivo (listas en menos de
 *   1 s, fotos en menos de medio): 9 de cada 10 en cuánto, la mediana, cuántas se pasan y las secciones más lentas.
 * - Día a día: cada visita (de qué hora a qué hora, aparato, avisos y errores y la ruta de secciones); un día sin visitas
 *   entre dos con visitas, «No entró».
 * - Sin firmar (T1222): lo que llegó sin el pase de la app (firmado: false) no cuenta en nada de lo anterior, porque puede haberlo
 *   escrito cualquiera: sus avisos y errores salen aparte, como texto de fuera. Solo si hay.
 * No cuentan las cuentas de Utilo: las quita la base (T1222, gestion.uso_no_cuentan). Los cálculos (CALC) son puros, con «ahora» de argumento: los prueba
 * herramientas/probar-plataforma.js y los usa herramientas/uso.js (el resumen y las señales para revisar el uso, T0683).
 * Estilos, los suyos (#uso-css, clases .us-*), con los colores de base.css y marca.css.
 */
(function () {
  'use strict';

  var DIA = 864e5;

  function n2(x) { return ('0' + x).slice(-2); }
  /** El día (local) de una hora: 'aaaa-mm-dd'. */
  function diaDe(t) { var d = new Date(t); return d.getFullYear() + '-' + n2(d.getMonth() + 1) + '-' + n2(d.getDate()); }
  function horaDe(t) { var d = new Date(t); return d.getHours() + ':' + n2(d.getMinutes()); }
  function ms(s) { var t = typeof s === 'number' ? s : Date.parse(s); return isNaN(t) ? null : t; }
  /** Los n días hasta hoy (incluido), del más antiguo al más reciente. */
  function diasHasta(ahora, n) {
    var r = [], d = new Date(ahora);
    for (var i = n - 1; i >= 0; i--) r.push(diaDe(new Date(d.getFullYear(), d.getMonth(), d.getDate() - i, 12)));
    return r;
  }
  /** Días enteros entre dos días 'aaaa-mm-dd'. */
  function entre(a, b) {
    var x = a.split('-'), y = b.split('-');
    return Math.round((Date.UTC(+y[0], +y[1] - 1, +y[2]) - Date.UTC(+x[0], +x[1] - 1, +x[2])) / DIA);
  }
  function mediana(xs) {
    var v = (xs || []).filter(function (x) { return typeof x === 'number' && !isNaN(x); }).sort(function (a, b) { return a - b; });
    if (!v.length) return null;
    var m = Math.floor(v.length / 2);
    return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2;
  }
  function uno(n, una, varias) { return n + ' ' + (n === 1 ? una : varias); }
  function bajo(s) { return String(s == null ? '' : s).trim().toLowerCase(); }

  /** Cuánto dura algo, en palabras: «menos de un minuto», «unos 20 minutos», «1 hora y 10 minutos». */
  function duracion(x) {
    if (typeof x !== 'number' || isNaN(x) || x < 0) return '';
    if (x < 60000) return 'menos de un minuto';
    var m = Math.round(x / 60000);
    if (m < 60) return m === 1 ? 'un minuto' : 'unos ' + m + ' minutos';
    var h = Math.floor(m / 60), r = m % 60;
    return uno(h, 'hora', 'horas') + (r ? ' y ' + uno(r, 'minuto', 'minutos') : '');
  }
  /** Segundos con una cifra decimal a la española: «7 s», «3,5 s». */
  function segundos(x) { var s = Math.round(x / 100) / 10; return String(s).replace('.', ',') + ' s'; }
  /** La última vez en palabras: «Hoy, 9:12», «Ayer, 18:40», «Hace 9 días», «Hace 3 semanas». */
  function haceCuanto(t, ahora) {
    if (t == null) return '';
    var d = entre(diaDe(t), diaDe(ahora));
    if (d <= 0) return 'Hoy, ' + horaDe(t);
    if (d === 1) return 'Ayer, ' + horaDe(t);
    if (d < 14) return 'Hace ' + d + ' días';
    if (d < 60) return 'Hace ' + Math.round(d / 7) + ' semanas';
    return 'Hace ' + Math.round(d / 30) + ' meses';
  }
  var DIAS_SEM = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  /** El nombre de un día para «Día a día»: { cuando: «Hoy» | «Ayer» | «Martes 24», debajo: «jueves 26» (solo hoy y ayer) }. */
  function nombreDia(dia, ahora) {
    var p = dia.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2], 12), k = entre(dia, diaDe(ahora));
    var largo = DIAS_SEM[d.getDay()] + ' ' + d.getDate();
    if (k === 0) return { cuando: 'Hoy', debajo: largo };
    if (k === 1) return { cuando: 'Ayer', debajo: largo };
    return { cuando: largo.charAt(0).toUpperCase() + largo.slice(1), debajo: '' };
  }

  /** Los eventos que cuentan: con hora y correo; del más antiguo al más reciente. */
  function filtrar(eventos) {
    return (eventos || []).filter(function (e) { return e && ms(e.cuando) != null && e.correo; })
      .map(function (e) { var x = Object.assign({}, e); x.t = ms(e.cuando); x.correo = bajo(e.correo); return x; })
      .sort(function (a, b) { return a.t - b.t; });
  }

  /**
   * El título de cada sección por su id (de los eventos «seccion», que llevan el título en que). T0988: uno que solo repite
   * el id («ECONOMIA» al entrar por ella) no tapa el de verdad («Economía»), salga antes o después.
   */
  function titulos(ev) {
    var m = Object.create(null); // T1202: lo que llega de una app son textos de cualquiera; con {}, una sección «constructor» rompía la página
    ev.forEach(function (e) {
      if (e.tipo === 'seccion' && e.seccion && e.que && (e.que !== e.seccion || !m[e.seccion])) m[e.seccion] = e.que;
    });
    return m;
  }
  /** T0988 · El nombre con que sale la sección de un evento: su título por el id y, si no, lo que traiga. */
  function nombreSeccion(e, tit) { return (e.seccion && tit[e.seccion]) || e.que || e.seccion || ''; }

  /**
   * Cada visita (sesion): quién, aparato, de qué hora a qué hora, lo que duró (el mayor ms de sus «salir»; sin salir, del
   * primer al último evento), la ruta de secciones (sin repetir seguidas) y cuántos avisos y errores. La más antigua primero.
   */
  function visitas(ev) {
    var tit = titulos(ev), por = Object.create(null), orden = [];
    ev.forEach(function (e) {
      var k = e.correo + '|' + (e.sesion || '');
      var v = por[k];
      if (!v) { v = por[k] = { sesion: e.sesion || '', correo: e.correo, persona: '', perfil: '', aparato: null, inicio: e.t, ultimo: e.t, salir: null, ruta: [], avisos: 0, errores: 0, esperas: 0 }; orden.push(v); }
      if (e.persona) v.persona = e.persona;
      if (e.perfil) v.perfil = e.perfil;
      if (e.aparato) v.aparato = e.aparato;
      v.ultimo = Math.max(v.ultimo, e.t);
      if (e.tipo === 'salir' && typeof e.ms === 'number') v.salir = Math.max(v.salir || 0, e.ms);
      if (e.tipo === 'seccion') { var s = nombreSeccion(e, tit); if (s && v.ruta[v.ruta.length - 1] !== s) v.ruta.push(s); }
      if (e.tipo === 'aviso') v.avisos++;
      if (e.tipo === 'error') v.errores++;
      if (e.tipo === 'espera') v.esperas++;
    });
    return orden.map(function (v) {
      v.dura = v.salir != null ? v.salir : v.ultimo - v.inicio;
      v.fin = Math.max(v.ultimo, v.inicio + v.dura);
      v.dia = diaDe(v.inicio);
      return v;
    }).sort(function (a, b) { return a.inicio - b.inicio; });
  }

  /** Lo que más se repite de una lista (null si está vacía); a igualdad, lo último que salió. */
  function moda(xs) {
    var c = Object.create(null), mejor = null;
    xs.forEach(function (x) { if (x == null || x === '') return; c[x] = (c[x] || 0) + 1; if (mejor === null || c[x] >= c[mejor]) mejor = x; });
    return mejor;
  }

  /**
   * Cada cuenta (por correo), la que ha entrado más recientemente primero: nombre y perfil (los últimos), última vez,
   * los días en que entró (de los n), el aparato de siempre, lo que suele durar una visita (mediana) y su frase.
   */
  function personas(ev, ahora, n) {
    var vs = visitas(ev), dias = diasHasta(ahora, n), por = Object.create(null), orden = [];
    vs.forEach(function (v) {
      var p = por[v.correo];
      if (!p) { p = por[v.correo] = { correo: v.correo, persona: '', perfil: '', ultima: 0, dias: Object.create(null), visitas: [] }; orden.push(p); }
      if (v.persona) p.persona = v.persona;
      if (v.perfil) p.perfil = v.perfil;
      p.ultima = Math.max(p.ultima, v.ultimo);
      p.dias[v.dia] = 1;
      p.visitas.push(v);
    });
    return orden.map(function (p) {
      var aparatos = p.visitas.map(function (v) { return v.aparato; }).filter(Boolean);
      var habitual = moda(aparatos), cuantas = aparatos.filter(function (a) { return a === habitual; }).length;
      var x = {
        correo: p.correo, persona: p.persona || p.correo, perfil: p.perfil, ultima: p.ultima, visitas: p.visitas.length,
        cuadros: dias.map(function (d) { return !!p.dias[d]; }),
        diasN: dias.filter(function (d) { return p.dias[d]; }).length, de: n,
        aparato: habitual, siempre: aparatos.length ? cuantas / aparatos.length : 0,
        dura: mediana(p.visitas.map(function (v) { return v.dura; })),
        sinVenir: entre(diaDe(p.ultima), diaDe(ahora))
      };
      x.frase = frase(x);
      x.estado = x.sinVenir >= 7 ? 'aviso' : 'bien';
      x.cuando = haceCuanto(x.ultima, ahora);
      return x;
    }).sort(function (a, b) { return b.ultima - a.ultima; });
  }
  function desde(a) { return a === 'movil' ? 'desde el móvil' : a === 'ordenador' ? 'desde el ordenador' : ''; }
  /** «Casi siempre desde el móvil, unos 20 minutos cada vez.» · «Entró una vez desde el ordenador y no ha vuelto.» */
  function frase(p) {
    var dura = duracion(p.dura);
    if (p.visitas === 1) {
      var a = desde(p.aparato);
      return 'Entró una vez' + (a ? ' ' + a : '') + (p.sinVenir >= 2 ? ' y no ha vuelto.' : '.') + (dura ? ' Estuvo ' + dura + '.' : '');
    }
    var donde = !p.aparato ? '' : p.siempre >= 0.999 ? 'Siempre ' + desde(p.aparato) : p.siempre >= 0.7 ? 'Casi siempre ' + desde(p.aparato) : 'Desde el móvil y el ordenador';
    if (!donde) return dura ? 'Suele estar ' + dura + ' cada vez.' : '';
    return donde + (dura ? ', ' + dura + ' cada vez.' : '.');
  }

  /** Las secciones por días distintos en que se abrieron (y veces), y las del menú que nunca se han abierto. */
  function secciones(ev, n, menu) {
    var tit = titulos(ev), por = Object.create(null), orden = [];
    ev.forEach(function (e) {
      if (e.tipo !== 'seccion') return;
      var s = nombreSeccion(e, tit);
      if (!s) return;
      var x = por[s];
      if (!x) { x = por[s] = { titulo: s, veces: 0, dias: Object.create(null) }; orden.push(x); }
      x.veces++; x.dias[diaDe(e.t)] = 1;
    });
    var casi = Math.max(2, Math.round(n * 0.7));
    var usadas = orden.map(function (x) {
      var d = Object.keys(x.dias).length;
      return { titulo: x.titulo, veces: x.veces, dias: d, cuanto: d >= casi ? 'casi cada día' : uno(d, 'día', 'días') };
    }).sort(function (a, b) { return (b.dias - a.dias) || (b.veces - a.veces) || a.titulo.localeCompare(b.titulo); });
    var nunca = Array.isArray(menu) ? menu.filter(function (t) { return !por[t]; }) : null;
    return { usadas: usadas, nunca: nunca };
  }

  /**
   * Avisos y errores juntos por tipo y texto (lo que más se repite primero), y las esperas largas. T0988: una espera durante
   * la que la misma persona salió (un «salir»: el móvil bloqueado, otra app) no cuenta, porque es rato en segundo plano y no
   * espera; desde T0988 la app ya no las apunta, y esto quita las de antes.
   */
  function tropiezos(ev) {
    var tit = titulos(ev), por = Object.create(null), orden = [], esperas = [], salidas = Object.create(null);
    ev.forEach(function (e) { if (e.tipo === 'salir') (salidas[e.correo] = salidas[e.correo] || []).push(e.t); });
    function conSalida(e) { return (salidas[e.correo] || []).some(function (t) { return t >= e.t - e.ms && t < e.t; }); }
    ev.forEach(function (e) {
      if (e.tipo === 'espera' && typeof e.ms === 'number') { if (!conSalida(e)) esperas.push(e); return; }
      if ((e.tipo !== 'aviso' && e.tipo !== 'error') || !e.que) return;
      var k = e.tipo + '|' + e.que, x = por[k];
      if (!x) { x = por[k] = { tipo: e.tipo, que: e.que, veces: 0, dias: Object.create(null), ultima: 0, secciones: [] }; orden.push(x); }
      x.veces++; x.dias[diaDe(e.t)] = 1; x.ultima = Math.max(x.ultima, e.t);
      if (e.seccion) x.secciones.push(tit[e.seccion] || e.seccion);
    });
    var lista = orden.map(function (x) {
      return { tipo: x.tipo, que: x.que, veces: x.veces, dias: Object.keys(x.dias).length, ultima: x.ultima, seccion: moda(x.secciones) || '' };
    }).sort(function (a, b) { return (b.veces - a.veces) || (b.ultima - a.ultima); });
    var max = esperas.reduce(function (m, e) { return !m || e.ms > m.ms ? e : m; }, null);
    return {
      lista: lista,
      esperas: {
        n: esperas.length, mediana: mediana(esperas.map(function (e) { return e.ms; })),
        max: max ? { ms: max.ms, seccion: tit[max.seccion] || max.seccion || '', que: max.que || '', cuando: max.t } : null
      }
    };
  }

  /** Los días con sus visitas (el más reciente primero), del último con visitas al primero; los de en medio sin visitas, vacíos. */
  function diaADia(ev, ahora) {
    var vs = visitas(ev);
    if (!vs.length) return [];
    var por = Object.create(null);
    vs.forEach(function (v) { (por[v.dia] = por[v.dia] || []).push(v); });
    var ks = Object.keys(por).sort(), r = [];
    for (var d = ks[ks.length - 1]; ; ) {
      r.push({ dia: d, nombre: nombreDia(d, ahora), visitas: por[d] || [] });
      if (d === ks[0]) break;
      var p = d.split('-'); d = diaDe(new Date(+p[0], +p[1] - 1, +p[2] - 1, 12));
    }
    return r;
  }

  /** T0780 · Lo que tienen que tardar, como mucho: las listas, menos de 1 s; las fotos, menos de medio. */
  var OBJETIVO = { listas: 1000, fotos: 500 };
  var MIN_MEDIDAS = 5; // con menos, no hay señal: una sola lectura lenta no dice nada
  /** El percentil 90 (lo que tardan 9 de cada 10), por rango: null si no hay ninguno. */
  function p90(xs) {
    var v = (xs || []).filter(function (x) { return typeof x === 'number' && !isNaN(x); }).sort(function (a, b) { return a - b; });
    return v.length ? v[Math.max(0, Math.ceil(v.length * 0.9) - 1)] : null;
  }
  /** Un tiempo corto, a la española: «0,45 s» por debajo del segundo; si no, como segundos() («2,4 s»). */
  function seg(x) {
    if (typeof x !== 'number' || isNaN(x)) return '';
    return x < 1000 ? String(Math.round(x / 10) / 100).replace('.', ',') + ' s' : segundos(x);
  }
  /**
   * T0780 · Los tiempos de las listas (los «tiempo» de una lectura del motor; sin sección, «Al entrar») y de las fotos (los
   * «tiempo» con que «foto»), contra su objetivo: { listas, fotos }, cada uno { n, mediana, casiTodas (9 de cada 10),
   * max, pasan, objetivo, lento (con MIN_MEDIDAS o más y 9 de cada 10 por encima del objetivo), secciones: [lo mismo, por
   * sección, la más lenta primero] }.
   */
  function tiempos(ev) {
    var tit = titulos(ev), xs = { listas: [], fotos: [] };
    ev.forEach(function (e) {
      if (e.tipo !== 'tiempo' || typeof e.ms !== 'number' || e.ms < 0) return;
      xs[e.que === 'foto' ? 'fotos' : 'listas'].push(e);
    });
    function grupo(es, obj) {
      var v = es.map(function (e) { return e.ms; }), c = p90(v);
      return {
        n: v.length, mediana: mediana(v), casiTodas: c, max: v.length ? Math.max.apply(null, v) : null, objetivo: obj,
        pasan: v.filter(function (x) { return x > obj; }).length, lento: v.length >= MIN_MEDIDAS && c > obj
      };
    }
    function cuenta(k) {
      var es = xs[k], obj = OBJETIVO[k], por = Object.create(null), orden = [];
      es.forEach(function (e) {
        var s = e.seccion ? tit[e.seccion] || e.seccion : 'Al entrar';
        if (!por[s]) { por[s] = []; orden.push(s); }
        por[s].push(e);
      });
      var g = grupo(es, obj);
      g.secciones = orden.map(function (s) { var x = grupo(por[s], obj); x.seccion = s; return x; })
        .sort(function (a, b) { return (b.casiTodas - a.casiTodas) || (b.n - a.n) || a.seccion.localeCompare(b.seccion); });
      return g;
    }
    return { listas: cuenta('listas'), fotos: cuenta('fotos') };
  }
  /** «9 de cada 10, en 0,8 s o menos · la mediana, 0,4 s · 2 de 40 pasan de 1 s» (o con una sola medida, lo que tardó). */
  function fraseTiempo(g) {
    if (!g.n) return '';
    if (g.n === 1) return 'Una sola medida: ' + seg(g.max) + '.';
    return '9 de cada 10, en ' + seg(g.casiTodas) + ' o menos · la mediana, ' + seg(g.mediana) + ' · ' +
      (g.pasan ? g.pasan + ' de ' + g.n + ' pasan de ' + seg(g.objetivo) : 'ninguna de ' + g.n + ' pasa de ' + seg(g.objetivo)) + '.';
  }
  var NOMBRE_TIEMPO = { listas: 'Listas', fotos: 'Fotos' };
  var OBJETIVO_EN_PALABRAS = { listas: 'menos de 1 segundo', fotos: 'menos de medio segundo' };

  /**
   * T0719 · Lo que se cambia en las tablas de la app, por sección: los eventos «cambio» (cada línea nueva de sus LOG, que
   * apunta herramientas/vigilar-tablas.js), desde la App o desde Claude. { lista: [{ seccion, app, claude }] (lo más
   * cambiado primero), app, claude }.
   */
  function cambios(ev) {
    var por = Object.create(null), orden = [], t = { app: 0, claude: 0 };
    ev.forEach(function (e) {
      if (e.tipo !== 'cambio') return;
      var k = e.seccion || 'Otras', x = por[k];
      if (!x) { x = por[k] = { seccion: k, app: 0, claude: 0 }; orden.push(x); }
      if (e.que === 'Claude') { x.claude++; t.claude++; } else { x.app++; t.app++; }
    });
    t.lista = orden.sort(function (a, b) { return (b.app + b.claude) - (a.app + a.claude) || a.seccion.localeCompare(b.seccion); });
    return t;
  }
  function cuantosCambios(x) {
    return [x.app ? uno(x.app, 'desde la app', 'desde la app') : '', x.claude ? uno(x.claude, 'desde Claude', 'desde Claude') : ''].filter(Boolean).join(' · ');
  }

  /**
   * Todo lo de una app para pintar o resumir: datos = lo que da uso_de(); o = { menu (los títulos de su menú) }.
   * ahora: la hora de referencia (ms).
   */
  function resumen(datos, ahora, o) {
    o = o || {};
    datos = datos || {};
    var n = Math.max(1, Math.min(90, +datos.dias || 14));
    var llega = filtrar(datos.eventos).filter(function (e) { return e.t > ahora - n * DIA - DIA; });
    var todo = llega.filter(function (e) { return e.firmado !== false; }); // T1222: sin su pase, aparte (sin el dato, de antes: cuenta)
    var sueltos = llega.filter(function (e) { return e.firmado === false; });
    var ev = todo.filter(function (e) { return e.tipo !== 'cambio'; }); // T0719: los cambios de las tablas no son visitas
    return {
      app: datos.app || '', nombre: datos.nombre || datos.app || '', desde: datos.desde || '', dias: n, ahora: ahora,
      vacio: !todo.length, sinVisitas: !ev.length, cambios: cambios(todo), personas: personas(ev, ahora, n), secciones: secciones(ev, n, o.menu), tropiezos: tropiezos(ev), tiempos: tiempos(ev), diaADia: diaADia(ev, ahora),
      sinFirmar: { n: sueltos.length, lista: tropiezos(sueltos).lista }
    };
  }

  /** T1222 · Qué es lo que llega sin firmar, en una frase. */
  function SIN_FIRMAR(n) { return uno(n, 'apunte ha llegado', 'apuntes han llegado') + ' sin la firma de la app: puede haberlo escrito cualquiera. No cuenta arriba ni avisa al móvil.'; }

  function fechaEs(s) { var m = /^(\d{4})-(\d\d)-(\d\d)/.exec(String(s || '')); return m ? m[3] + '/' + m[2] + '/' + m[1] : ''; }
  function nombreCuenta(p) { return p.persona + (p.perfil ? ' (' + p.perfil + ')' : ''); }

  /**
   * Lo que llama la atención, en frases: quien no entra desde hace 7 días o más, secciones nunca abiertas, avisos o errores
   * que se repiten 3 veces o más, esperas de más de 5 segundos y (T0780) listas o fotos que pasan de su objetivo. Vacío si no
   * hay nada.
   */
  function senales(r) {
    var s = [];
    r.personas.forEach(function (p) { if (p.sinVenir >= 7) s.push(nombreCuenta(p) + ' no entra desde hace ' + p.sinVenir + ' días.'); });
    if (r.secciones.nunca && r.secciones.nunca.length) s.push('Nunca abiertas: ' + lista(r.secciones.nunca) + '.');
    r.tropiezos.lista.forEach(function (t) {
      if (t.veces >= 3) s.push((t.tipo === 'error' ? 'Error que se repite: «' : 'Aviso que se repite: «') + t.que + '», ' + t.veces + ' veces' + (t.seccion ? ' en ' + t.seccion : '') + '.');
    });
    var largas = r.tropiezos.esperas.max && r.tropiezos.esperas.max.ms > 5000;
    if (largas) {
      var m = r.tropiezos.esperas.max;
      s.push('Esperas de más de 5 segundos: la más larga, ' + segundos(m.ms) + (m.seccion ? ' en ' + m.seccion : '') + (m.que ? ' (' + m.que + ')' : '') + '.');
    }
    ['listas', 'fotos'].forEach(function (k) {
      var g = r.tiempos && r.tiempos[k];
      if (!g || !g.lento) return;
      var peor = g.secciones[0];
      s.push(NOMBRE_TIEMPO[k] + ' lentas: 9 de cada 10 tardan hasta ' + seg(g.casiTodas) + ' y tendrían que tardar ' + OBJETIVO_EN_PALABRAS[k] +
        (peor && g.secciones.length > 1 ? '; la que más, ' + peor.seccion + ' (' + seg(peor.casiTodas) + ')' : '') + '.');
    });
    return s;
  }
  function lista(xs) { return xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' y ' + xs[xs.length - 1]; }

  /** El resumen escrito (herramientas/uso.js): md = true, en Markdown para una tarea del DAILY; si no, texto para la terminal. */
  function informe(r, md) {
    var h = function (t) { return md ? '### ' + t : t.toUpperCase(); }, b = function (t) { return md ? '**' + t + '**' : t; };
    var L = [];
    L.push(md ? '## Uso de ' + r.nombre + ' · los últimos ' + r.dias + ' días' : 'Uso de ' + r.nombre + ' · los últimos ' + r.dias + ' días');
    L.push('');
    // T1222: cuántos, nunca su texto: este resumen lo lee Claude y lo puede haber escrito cualquiera.
    if (r.sinFirmar.n) L.push('Sin firmar: ' + SIN_FIRMAR(r.sinFirmar.n), '');
    if (r.vacio) { L.push('Aún no ha entrado nadie' + (r.desde ? ' desde el ' + fechaEs(r.desde) : '') + '.'); return L.join('\n'); }
    var qc = function () {
      L.push(h('Qué cambia'));
      r.cambios.lista.forEach(function (x) { L.push('- ' + x.seccion + ': ' + cuantosCambios(x)); });
      if (!r.cambios.lista.length) L.push('- Nada cambiado en sus tablas.');
    };
    if (r.sinVisitas) { L.push('Aún no ha entrado nadie en la app' + (r.desde ? ' desde el ' + fechaEs(r.desde) : '') + '.', ''); qc(); return L.join('\n'); }
    var s = senales(r);
    L.push(h('Señales'));
    (s.length ? s : ['Nada que destacar.']).forEach(function (x) { L.push('- ' + x); });
    L.push('');
    L.push(h('¿La usan?'));
    r.personas.forEach(function (p) {
      L.push('- ' + b(nombreCuenta(p)) + ' · ' + p.cuando + ' · entró ' + p.diasN + ' de ' + p.de + ' días. ' + p.frase);
    });
    L.push('');
    L.push(h('Qué usa'));
    r.secciones.usadas.forEach(function (x) { L.push('- ' + x.titulo + ': ' + x.cuanto + ' (' + uno(x.veces, 'vez', 'veces') + ')'); });
    if (!r.secciones.usadas.length) L.push('- Ninguna sección abierta.');
    if (r.secciones.nunca && r.secciones.nunca.length) L.push('- ' + b('Nunca abiertas') + ': ' + lista(r.secciones.nunca) + '.');
    L.push('');
    qc();
    L.push('');
    L.push(h('Dónde se atasca'));
    r.tropiezos.lista.forEach(function (t) {
      L.push('- ' + (t.tipo === 'error' ? 'Error: «' : '«') + t.que + '»' + (t.seccion ? ' · ' + t.seccion : '') + ' · ' + uno(t.veces, 'vez', 'veces') +
        (t.dias > 1 ? ' en ' + t.dias + ' días' : '') + ' · la última, ' + haceCuanto(t.ultima, r.ahora).toLowerCase());
    });
    var e = r.tropiezos.esperas;
    if (e.n) L.push('- Esperas de más de 3 segundos: ' + e.n + '; la más larga, ' + segundos(e.max.ms) + (e.max.seccion ? ' en ' + e.max.seccion : '') + (e.max.que ? ' (' + e.max.que + ')' : '') + '; la mediana, ' + segundos(e.mediana) + '.');
    if (!r.tropiezos.lista.length && !e.n) L.push('- Ningún aviso, error ni espera larga.');
    L.push('');
    L.push(h('Tiempos'));
    ['listas', 'fotos'].forEach(function (k) {
      var g = r.tiempos[k];
      L.push('- ' + b(NOMBRE_TIEMPO[k]) + ' (' + OBJETIVO_EN_PALABRAS[k] + '): ' + (g.n ? fraseTiempo(g) : 'aún sin medir.'));
      if (g.n) g.secciones.filter(function (x) { return x.pasan; }).slice(0, 5).forEach(function (x) {
        L.push('  - ' + x.seccion + ': ' + (x.n === 1 ? seg(x.max) + ', una vez' : '9 de cada 10 en ' + seg(x.casiTodas) + ' o menos · ' + x.pasan + ' de ' + x.n + ' pasan'));
      });
    });
    L.push('');
    L.push(h('Día a día'));
    r.diaADia.forEach(function (d) {
      var nom = d.nombre.cuando + (d.nombre.debajo ? ' (' + d.nombre.debajo + ')' : '');
      if (!d.visitas.length) { L.push('- ' + nom + ': no entró.'); return; }
      d.visitas.forEach(function (v) {
        L.push('- ' + nom + ' · ' + horaDe(v.inicio) + ' a ' + horaDe(v.fin) + (v.aparato ? ' · ' + (v.aparato === 'movil' ? 'móvil' : 'ordenador') : '') +
          ' · ' + v.persona + (v.ruta.length ? ' · ' + v.ruta.join(' → ') : '') +
          (v.avisos ? ' · ' + uno(v.avisos, 'aviso', 'avisos') : '') + (v.errores ? ' · ' + uno(v.errores, 'error', 'errores') : ''));
      });
    });
    return L.join('\n');
  }

  /** Lo que se enseña de un aviso o un error: sin la función del motor del final («… (tablasActualizar)»), que es para Claude. */
  function sinFuncion(t) { return String(t == null ? '' : t).replace(/\s*\((?:[a-z]+[A-Z][A-Za-z0-9_]*|[a-z]+_[a-z0-9_]+)\)$/, ''); }
  /** El fallo al leer, en palabras: sin red, lo dice así; si no, el mensaje de la base sin el prefijo. */
  function falloEnPalabras(que, e) {
    var m = String((e && e.message) || e || '').replace(/^\w+:\s*/, '');
    return 'No se han podido leer ' + que + ': ' + (/conexión|fetch|network|red\b/i.test(m) ? 'no hay conexión.' : m);
  }
  /** Cómo se llama cada correo en Día a día: su nombre o, si dos cuentas tienen el mismo, con su perfil («Marta Canela (Equipo)»). */
  function nombres(ps) {
    var n = Object.create(null), r = Object.create(null);
    (ps || []).forEach(function (p) { var k = p.persona || p.correo; n[k] = (n[k] || 0) + 1; });
    (ps || []).forEach(function (p) { var k = p.persona || p.correo; r[p.correo] = n[k] > 1 ? k + ' (' + (p.perfil || p.correo) + ')' : k; });
    return r;
  }

  var CALC = {
    sinFuncion: sinFuncion, falloEnPalabras: falloEnPalabras, nombres: nombres,
    diaDe: diaDe, diasHasta: diasHasta, mediana: mediana, duracion: duracion, segundos: segundos, haceCuanto: haceCuanto, nombreDia: nombreDia,
    filtrar: filtrar, visitas: visitas, personas: personas, secciones: secciones, tropiezos: tropiezos, diaADia: diaADia,
    resumen: resumen, senales: senales, informe: informe, cambios: cambios, tiempos: tiempos, p90: p90, seg: seg, fraseTiempo: fraseTiempo, OBJETIVO: OBJETIVO
  };
  if (typeof window === 'undefined' || !window.UN) { if (typeof module !== 'undefined') module.exports = CALC; return; }

  /* ======================= pantalla ======================= */

  var CSS = [
    '.us{display:flex;flex-direction:column;gap:18px;max-width:880px;margin:0 auto;min-width:0}',
    '.us-cab{display:flex;justify-content:space-between;align-items:flex-end;gap:12px;flex-wrap:wrap}',
    '.us-sub{margin:0;color:var(--color-suave)}',
    '.us-chips{display:flex;gap:6px;flex-wrap:wrap}',
    '.us-chip{border:1px solid var(--color-linea);background:var(--color-superficie);color:var(--color-texto);border-radius:999px;padding:6px 14px;font:inherit;font-weight:700;cursor:pointer}',
    '.us-chip[aria-pressed="true"]{background:var(--color-principal);border-color:var(--color-principal);color:var(--color-sobre-principal)}',
    '.us-chip:focus-visible,.us-mas:focus-visible{outline:3px solid var(--color-destacado);outline-offset:2px}',
    '.us-b{background:var(--color-superficie);border:1px solid var(--color-linea);border-radius:var(--radio);padding:16px;min-width:0}',
    '.us-b h2{font-family:var(--fuente-titulos);font-weight:var(--peso-titulos);font-size:1.15rem;margin:0 0 12px}',
    '.us-pers{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:4px 12px;padding:12px 0;border-top:1px solid var(--color-linea)}',
    '.us-pers:first-of-type{border-top:0;padding-top:0}',
    '.us-pers small{color:var(--color-suave);font-weight:600}',
    '.us-frase{grid-column:1/-1;margin:0;color:var(--color-suave)}',
    '.us-pill{font-weight:800;font-size:.82rem;border-radius:999px;padding:3px 10px;white-space:nowrap}',
    '.us-pill.bien{background:color-mix(in srgb,var(--color-bien) 12%,var(--color-superficie));color:var(--color-bien)}',
    '.us-pill.aviso{background:var(--color-pendiente-fondo);color:var(--color-pendiente)}',
    '.us-dias{grid-column:1/-1;display:flex;gap:4px;align-items:center;flex-wrap:wrap}',
    '.us-dia{width:18px;height:18px;border-radius:5px;background:var(--color-linea)}',
    '.us-dia.si{background:var(--color-principal)}',
    '.us-dia.hoy{outline:2px solid var(--color-texto);outline-offset:1px}',
    '.us-ley{color:var(--color-suave);font-size:.85rem;margin-left:6px}',
    '.us-barras{display:grid;grid-template-columns:max-content minmax(0,1fr) max-content;gap:8px 12px;align-items:center}',
    '.us-barras .n{font-weight:700}',
    '.us-barra{height:12px;background:var(--color-linea);border-radius:6px;overflow:hidden}',
    '.us-barra i{display:block;height:100%;background:var(--color-principal);border-radius:6px}',
    '.us-barras .c{color:var(--color-suave);font-size:.88rem}',
    '.us-dos{display:flex}.us-dos i{border-radius:0}.us-dos i:first-child{border-radius:6px 0 0 6px}.us-dos i:last-child{border-radius:0 6px 6px 0}',
    '.us-barra i.cl,.us-ley-cl{background:var(--color-suave)}.us-ley-cl{display:inline-block;width:10px;height:10px;border-radius:3px;vertical-align:middle}',
    '.us-nunca{margin:14px 0 0;padding:10px 12px;background:var(--color-bloque);border-radius:var(--radio)}',
    '.us-tr{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px}',
    '.us-tr li{display:grid;grid-template-columns:6px minmax(0,1fr);gap:12px}',
    '.us-tr li::before{content:"";border-radius:3px;background:var(--color-pendiente)}',
    '.us-tr li.error::before{background:var(--color-error)}',
    '.us-tr li.lento::before{background:var(--color-suave)}',
    '.us-tr .q{font-weight:700;overflow-wrap:anywhere}',
    '.us-tr .d{color:var(--color-suave);font-size:.9rem}',
    '.us-jor{display:grid;grid-template-columns:96px minmax(0,1fr);gap:12px;padding:10px 0;border-top:1px solid var(--color-linea)}',
    '.us-jor:first-of-type{border-top:0;padding-top:0}',
    '.us-jor .cu{font-weight:800}',
    '.us-jor .cu small{display:block;color:var(--color-suave);font-weight:600}',
    '.us-vis+.us-vis{margin-top:6px}',
    '.us-ruta{color:var(--color-suave);font-size:.9rem;overflow-wrap:anywhere}',
    '.us-av{color:var(--color-pendiente);font-weight:700}',
    '.us-er{color:var(--color-error);font-weight:700}',
    '.us-vacio{color:var(--color-suave);margin:0}',
    '.us-nota{color:var(--color-suave);font-size:.85rem;margin:0}',
    '.us-mas{margin-top:10px}',
    '@media (max-width:600px){.us-jor{grid-template-columns:1fr;gap:4px}.us-barras{grid-template-columns:minmax(0,max-content) minmax(40px,1fr) max-content}}'
  ].join('\n');
  function estilos() {
    if (document.getElementById('uso-css')) return;
    var s = document.createElement('style');
    s.id = 'uso-css'; s.textContent = CSS;
    document.head.appendChild(s);
  }
  function texto(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function leerLocal(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function guardarLocal(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* el navegador no deja guardar: solo no se recuerda */ } }
  var DIAS_VISTA = 7;

  window.UN.registrar('USO', {
    abrir: function (el, ctx) {
      estilos();
      var cfg = ctx.config || {};
      var MENUS = cfg.SECCIONES && typeof cfg.SECCIONES === 'object' ? cfg.SECCIONES : {};
      var CLAVE = 'uso_app_' + String(ctx.correo || '').toLowerCase().replace(/\W+/g, '');
      var apps = null, app = leerLocal(CLAVE), datos = null, fallo = '', todos = false, pidiendo = 0;
      el.innerHTML = '<section class="us"><div class="us-cab"><div><p class="us-sub">Quién entra en la app de cada cliente y dónde se atasca, los últimos 14 días.</p></div>' +
        '<div class="us-chips" role="group" aria-label="App" id="us-apps"></div></div><div id="us-cont" class="us"></div></section>';
      var $apps = el.querySelector('#us-apps'), $cont = el.querySelector('#us-cont');

      function carga() { return '<div class="kz-centro" role="status"><div class="u-carga"></div></div>'; }
      function error(m) {
        return '<section class="us-b"><p class="u-error">' + texto(m) + '</p><button type="button" class="u-btn" data-us-otra>Volver a intentarlo</button></section>';
      }
      function pintarApps() {
        $apps.innerHTML = (apps || []).map(function (a) {
          return '<button type="button" class="us-chip" data-us-app="' + texto(a.app) + '" aria-pressed="' + (a.app === app) + '">' + texto(a.nombre) + '</button>';
        }).join('');
      }

      function bloquePersonas(r) {
        return '<section class="us-b"><h2>¿La usan?</h2>' + r.personas.map(function (p) {
          var cuadros = p.cuadros.map(function (si, i) { return '<span class="us-dia' + (si ? ' si' : '') + (i === p.cuadros.length - 1 ? ' hoy' : '') + '"></span>'; }).join('');
          return '<div class="us-pers"><div><b>' + texto(p.persona) + '</b>' + (p.perfil ? ' <small>· ' + texto(p.perfil) + '</small>' : '') + '</div>' +
            '<span class="us-pill ' + p.estado + '">' + texto(p.cuando) + '</span>' +
            '<div class="us-dias" role="img" aria-label="Entró ' + p.diasN + ' de los últimos ' + p.de + ' días">' + cuadros +
            '<span class="us-ley">entró ' + p.diasN + ' de ' + p.de + ' días</span></div>' +
            (p.frase ? '<p class="us-frase">' + texto(p.frase) + '</p>' : '') + '</div>';
        }).join('') + '</section>';
      }
      function bloqueSecciones(r) {
        var u = r.secciones.usadas, max = u.length ? u[0].dias : 1;
        return '<section class="us-b"><h2>Qué usa</h2>' + (u.length ? '<div class="us-barras">' + u.map(function (x) {
          return '<span class="n">' + texto(x.titulo) + '</span><span class="us-barra"><i style="width:' + Math.max(4, Math.round(x.dias / max * 100)) + '%"></i></span><span class="c">' + texto(x.cuanto) + '</span>';
        }).join('') + '</div>' : '<p class="us-vacio">No ha abierto ninguna sección.</p>') +
          (r.secciones.nunca && r.secciones.nunca.length ? '<p class="us-nunca"><b>Nunca abiertas:</b> ' + texto(lista(r.secciones.nunca)) + '.</p>' : '') + '</section>';
      }
      function bloqueCambios(r) {
        var c = r.cambios, max = c.lista.length ? c.lista[0].app + c.lista[0].claude : 1;
        return '<section class="us-b"><h2>Qué cambia</h2>' + (c.lista.length ? '<div class="us-barras">' + c.lista.map(function (x) {
          return '<span class="n">' + texto(x.seccion) + '</span><span class="us-barra us-dos"><i style="width:' + Math.round(x.app / max * 100) + '%"></i>' +
            '<i class="cl" style="width:' + Math.round(x.claude / max * 100) + '%"></i></span><span class="c">' + texto(cuantosCambios(x)) + '</span>';
        }).join('') + '</div>' + (c.claude ? '<p class="us-nunca"><span class="us-ley-cl"></span> Lo hecho desde Claude.</p>' : '') : '<p class="us-vacio">Nada cambiado en sus tablas.</p>') + '</section>';
      }
      function bloqueTropiezos(r) {
        var t = r.tropiezos, e = t.esperas;
        var li = t.lista.map(function (x) {
          var d = [x.seccion, uno(x.veces, 'vez', 'veces') + (x.dias > 1 ? ' en ' + x.dias + ' días' : ''), 'la última, ' + CALC.haceCuanto(x.ultima, r.ahora).toLowerCase()].filter(Boolean).join(' · ');
          return '<li class="' + x.tipo + '"><div><div class="q">' + (x.tipo === 'error' ? 'No se guardó: «' : '«') + texto(CALC.sinFuncion(x.que)) + '»</div><div class="d">' + texto(d) + '</div></div></li>';
        });
        if (e.n) {
          li.push('<li class="lento"><div><div class="q">Esperas largas: ' + texto(uno(e.n, 'de más de 3 segundos', 'de más de 3 segundos')) + '</div><div class="d">' +
            texto('La más larga, ' + CALC.segundos(e.max.ms) + (e.max.seccion ? ' en ' + e.max.seccion : '') + ' · la mediana, ' + CALC.segundos(e.mediana)) + '</div></div></li>');
        }
        return '<section class="us-b"><h2>Dónde se atasca</h2>' + (li.length ? '<ul class="us-tr">' + li.join('') + '</ul>' : '<p class="us-vacio">Ni avisos, ni errores, ni esperas largas.</p>') + '</section>';
      }
      /** T1222 · Lo que llegó sin el pase de la app: aparte y dicho, que su texto puede ser de cualquiera. Nada, si no hay. */
      function bloqueSinFirmar(r) {
        var s = r.sinFirmar;
        if (!s.n) return '';
        var li = s.lista.slice(0, 10).map(function (x) {
          return '<li class="lento"><div><div class="q">«' + texto(CALC.sinFuncion(x.que)) + '»</div><div class="d">' +
            texto((x.tipo === 'error' ? 'Dice ser un error' : 'Dice ser un aviso') + ' · ' + uno(x.veces, 'vez', 'veces') + ' · la última, ' + CALC.haceCuanto(x.ultima, r.ahora).toLowerCase()) + '</div></div></li>';
        });
        return '<section class="us-b" id="us-sin-firmar"><h2>Sin firmar</h2><p class="us-vacio">' + texto(SIN_FIRMAR(s.n)) + '</p>' + (li.length ? '<ul class="us-tr">' + li.join('') + '</ul>' : '') + '</section>';
      }
      /** T0780 · Tiempos: listas y fotos contra su objetivo, con las secciones que se pasan (como mucho 5). */
      function bloqueTiempos(r) {
        var filas = ['listas', 'fotos'].map(function (k) {
          var g = r.tiempos[k];
          var pill = !g.n ? '' : '<span class="us-pill ' + (g.lento ? 'aviso' : 'bien') + '">' + (g.lento ? 'Lentas' : g.n < MIN_MEDIDAS ? 'Pocas medidas' : 'Rápidas') + '</span>';
          var lentas = g.secciones.filter(function (x) { return x.pasan; }).slice(0, 5);
          return '<div class="us-pers"><div><b>' + NOMBRE_TIEMPO[k] + '</b> <small>· ' + texto(OBJETIVO_EN_PALABRAS[k]) + '</small></div>' + pill +
            '<p class="us-frase">' + texto(g.n ? fraseTiempo(g) : 'Aún sin medir.') + '</p>' +
            (lentas.length ? '<p class="us-frase">' + texto('Se pasan en ' + lista(lentas.map(function (x) { return x.seccion + ' (' + seg(x.n === 1 ? x.max : x.casiTodas) + ')'; }))) + '.</p>' : '') + '</div>';
        });
        // La cifra y su «s», juntas: en el móvil, «2,1 / s» no se parte en dos líneas.
        return '<section class="us-b"><h2>Tiempos</h2>' + filas.join('').replace(/(\d) s\b/g, '$1&nbsp;s') + '</section>';
      }
      function bloqueDias(r) {
        var ds = todos ? r.diaADia : r.diaADia.slice(0, DIAS_VISTA);
        return '<section class="us-b"><h2>Día a día</h2>' + ds.map(function (d) {
          var cu = '<div class="cu">' + texto(d.nombre.cuando) + (d.nombre.debajo ? '<small>' + texto(d.nombre.debajo) + '</small>' : '') + '</div>';
          if (!d.visitas.length) return '<div class="us-jor">' + cu + '<div class="us-vacio">No entró.</div></div>';
          var varias = r.personas.length > 1, nom = nombres(r.personas);
          return '<div class="us-jor">' + cu + '<div>' + d.visitas.map(function (v) {
            var hora = function (t) { var x = new Date(t); return x.getHours() + ':' + ('0' + x.getMinutes()).slice(-2); };
            return '<div class="us-vis"><b>' + hora(v.inicio) + ' a ' + hora(v.fin) + '</b>' + (v.aparato ? ' · ' + (v.aparato === 'movil' ? 'móvil' : 'ordenador') : '') +
              (varias ? ' · ' + texto(nom[v.correo] || v.persona || v.correo) : '') +
              (v.avisos ? ' · <span class="us-av">' + uno(v.avisos, 'aviso', 'avisos') + '</span>' : '') +
              (v.errores ? ' · <span class="us-er">' + uno(v.errores, 'error', 'errores') + '</span>' : '') +
              (v.ruta.length ? '<div class="us-ruta">' + texto(v.ruta.join(' → ')) + '</div>' : '') + '</div>';
          }).join('') + '</div></div>';
        }).join('') + (!todos && r.diaADia.length > DIAS_VISTA ? '<button type="button" class="u-btn us-mas" data-us-todos>Ver los demás días</button>' : '') + '</section>';
      }

      function pintar() {
        if (!ctx.abierta()) return;
        pintarApps();
        if (fallo) { $cont.innerHTML = error(fallo); return; }
        if (apps === null || (app && datos === null)) { $cont.innerHTML = carga(); return; }
        if (!apps.length) { $cont.innerHTML = '<section class="us-b"><p class="us-vacio">Ninguna app apunta su uso todavía.</p></section>'; return; }
        var r = CALC.resumen(datos, Date.now(), { menu: MENUS[app] });
        var desde = r.desde ? 'Se apunta desde el ' + fechaEs(r.desde) + '.' : '';
        if (r.vacio) {
          $cont.innerHTML = '<section class="us-b"><p class="us-vacio">Aún no ha entrado nadie' + (r.desde ? ' desde el ' + texto(fechaEs(r.desde)) : '') + '.</p></section>' + bloqueSinFirmar(r);
          return;
        }
        if (r.sinVisitas) {
          $cont.innerHTML = '<section class="us-b"><p class="us-vacio">Aún no ha entrado nadie en la app' + (r.desde ? ' desde el ' + texto(fechaEs(r.desde)) : '') + '.</p></section>' + bloqueCambios(r) + bloqueSinFirmar(r);
          return;
        }
        $cont.innerHTML = bloquePersonas(r) + bloqueSecciones(r) + bloqueCambios(r) + bloqueTropiezos(r) + bloqueTiempos(r) + bloqueDias(r) + bloqueSinFirmar(r) +
          '<p class="us-nota">' + texto('No cuentan tus entradas con las cuentas de Utilo ni lo que veas «como» otra persona. ' + desde) + '</p>';
      }

      function leerApp() {
        var yo = ++pidiendo;
        datos = null; fallo = ''; pintar();
        return ctx.llamar('uso_de', [{ app: app, dias: 14 }]).then(function (d) {
          if (yo !== pidiendo) return;
          datos = d || { eventos: [] }; pintar();
        }, function (e) {
          if (yo !== pidiendo) return;
          fallo = falloEnPalabras('el uso de esta app', e); pintar();
        });
      }
      function leer() {
        fallo = ''; apps = null; pintar();
        return ctx.llamar('uso_apps', [{}]).then(function (r) {
          apps = Array.isArray(r) ? r : [];
          if (!apps.some(function (a) { return a.app === app; })) app = apps.length ? apps[0].app : '';
          if (app) return leerApp();
          pintar();
        }, function (e) {
          fallo = falloEnPalabras('las apps', e); pintar();
        });
      }

      el.addEventListener('click', function (e) {
        var b = e.target.closest && e.target.closest('[data-us-app], [data-us-otra], [data-us-todos]');
        if (!b) return;
        if (b.hasAttribute('data-us-todos')) { todos = true; pintar(); return; }
        if (b.hasAttribute('data-us-otra')) { if (apps === null || !app) leer(); else leerApp(); return; }
        var a = b.getAttribute('data-us-app');
        if (a === app) return;
        app = a; todos = false; guardarLocal(CLAVE, app); leerApp();
      });
      function alVolver() { if (document.visibilityState === 'visible' && ctx.abierta() && app) leerApp(); }
      document.addEventListener('visibilitychange', alVolver);
      this._fuera = function () { document.removeEventListener('visibilitychange', alVolver); };
      leer();
    },
    cerrar: function () { if (this._fuera) this._fuera(); this._fuera = null; }
  });

})();
