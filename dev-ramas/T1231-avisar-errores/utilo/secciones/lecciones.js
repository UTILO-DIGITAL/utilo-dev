/*
 * Lecciones · plataforma interna de Utilo sobre Supabase (T0670) · clientes/utilo/modulos/lecciones de utilo-apps
 *
 * Con qué tropezamos en cada iniciativa y cómo nos aseguramos de que no vuelva a pasar (la maqueta que aprobó Javi el
 * 22/12/2026). Hasta T0670 eran los diarios de metodo/lecciones/ (T0637); el método, en metodo/lecciones/README.md.
 * - Arriba, cuatro cifras: lecciones, reglas que han vuelto a salir en otra iniciativa, las que solo están escritas en un
 *   documento y las que tienen el cambio aún pedido en una tarea.
 * - Dos vistas: Todas (por tema, el apartado del catálogo de su primera regla) y Vuelven a salir (cada regla del catálogo
 *   que citan lecciones de más de una iniciativa, con las de cada una y cómo se hace cumplir hoy). Filtros: iniciativa, tema,
 *   forma de cumplir y estado.
 * - La ficha: qué pasó, por qué, sus reglas con su texto, cómo se hace cumplir, estado, veces y tareas, y dónde ha vuelto.
 * Solo de lectura y solo admin: se escriben con node herramientas/lecciones.js guardar. Lee lecciones() de la base.
 * Los cálculos (CALC) son puros: los usa también herramientas/lecciones.js y los prueba herramientas/probar-plataforma.js.
 * Estilos, los suyos (#lecciones-css, clases .lc-*), con las variables de base.css y marca.css.
 */
(function () {
  'use strict';

  var NIVELES = ['Documento', 'Skill', 'Prueba', 'Código'];
  var ESTADOS = { Hecho: 'Hecha', Tarea: 'Pedida en una tarea', Abierta: 'Sin decidir' };
  var SIN_TEMA = 'Sin regla aún';

  /* ======================= cálculos ======================= */

  function lista(s) { return String(s || '').split(/\s*,\s*/).filter(Boolean); }

  /**
   * Lo que da lecciones() (o lecciones.js), listo para pintar: { lecciones: [{ …, reglas: [], tareas: [] }],
   * catalogo: { '8.6': { tema, titulo, repetida } }, temas: ['Diseño visual y ruido', …] (en el orden del catálogo),
   * inis: { TELAS: 'Telas Marta Canela' }, entregas: { E0035: 'Telas · uso diario' } }. Lo raro (sin id, no objetos) no pasa.
   */
  function preparar(datos) {
    datos = datos || {};
    var catalogo = {}, temas = [];
    (datos.catalogo || []).forEach(function (c) {
      if (!Array.isArray(c) || !c[0]) return;
      catalogo[c[0]] = { tema: c[1] || '', titulo: c[2] || '', repetida: !!c[3] };
      if (c[1] && temas.indexOf(c[1]) < 0) temas.push(c[1]);
    });
    var inis = {}, entregas = {};
    (datos.iniciativas || []).forEach(function (i) { if (i && i.id) inis[i.id] = i.nombre || i.id; });
    (datos.entregas || []).forEach(function (e) { if (e && e.id) entregas[e.id] = e.nombre || e.id; });
    var ls = (datos.lecciones || []).filter(function (l) { return l && typeof l === 'object' && l.id; }).map(function (l) {
      return {
        id: String(l.id), iniciativa: l.iniciativa || '', entrega: l.entrega || '', titulo: l.titulo || l.id,
        veces: l.veces === null || l.veces === undefined || l.veces === '' ? null : +l.veces, vecesNota: l.veces_nota || '',
        tareas: lista(l.tareas), quePaso: l.que_paso || '', porQue: l.por_que || '', reglas: lista(l.reglas),
        cumplir: l.cumplir || '', cumplirComo: l.cumplir_como || '', estado: l.estado || '', tarea: l.tarea || '',
        vuelveDe: l.vuelve_de || '', salioBien: !!l.salio_bien
      };
    });
    return { lecciones: ls, catalogo: catalogo, temas: temas, inis: inis, entregas: entregas };
  }

  /** El tema de una lección: el apartado del catálogo de su primera regla que esté en él. */
  function tema(l, catalogo) {
    for (var i = 0; i < l.reglas.length; i++) if (catalogo[l.reglas[i]] && catalogo[l.reglas[i]].tema) return catalogo[l.reglas[i]].tema;
    return SIN_TEMA;
  }

  /**
   * Las reglas que han vuelto a salir: las que citan lecciones de más de una iniciativa. [{ regla, lecciones, inis, nivel }],
   * de más a menos lecciones y, a igualdad, por número de regla. nivel: el más fuerte con que se hace cumplir hoy.
   */
  function vuelven(ls) {
    var por = {};
    ls.forEach(function (l) { l.reglas.forEach(function (r) { (por[r] = por[r] || []).push(l); }); });
    var num = function (r) { var p = r.split('.'); return +p[0] * 1000 + (+p[1] || 0); };
    return Object.keys(por).map(function (r) {
      var inis = [];
      por[r].forEach(function (l) { if (inis.indexOf(l.iniciativa) < 0) inis.push(l.iniciativa); });
      var nivel = Math.max.apply(null, por[r].map(function (l) { return NIVELES.indexOf(l.cumplir); }));
      return { regla: r, lecciones: por[r], inis: inis, nivel: NIVELES[nivel] || '' };
    }).filter(function (x) { return x.inis.length > 1; }).sort(function (a, b) {
      return b.lecciones.length - a.lecciones.length || num(a.regla) - num(b.regla);
    });
  }

  /** ¿Ha vuelto? Si una regla suya ha salido en otra iniciativa, o si vuelve de otra lección o otra vuelve de ella. */
  function haVuelto(l, ls, vs) {
    var reglas = {};
    (vs || vuelven(ls)).forEach(function (v) { reglas[v.regla] = 1; });
    return !!l.vuelveDe || l.reglas.some(function (r) { return reglas[r]; }) || ls.some(function (o) { return o.vuelveDe === l.id; });
  }

  /** Dónde ha vuelto a salir: las de otras iniciativas con alguna regla suya, y las unidas con «vuelve de». */
  function otras(l, ls) {
    return ls.filter(function (o) {
      if (o.id === l.id) return false;
      if (o.vuelveDe === l.id || l.vuelveDe === o.id) return true;
      return o.iniciativa !== l.iniciativa && o.reglas.some(function (r) { return l.reglas.indexOf(r) > -1; });
    });
  }

  /** Las que pasan los filtros { ini, tema, cumplir, estado } (vacío: todas). */
  function filtrar(ls, f, catalogo) {
    f = f || {};
    return ls.filter(function (l) {
      return (!f.ini || l.iniciativa === f.ini) && (!f.tema || tema(l, catalogo) === f.tema) &&
        (!f.cumplir || l.cumplir === f.cumplir) && (!f.estado || l.estado === f.estado);
    });
  }

  /** Por tema, en el orden del catálogo; las sin regla, al final. [{ tema, lecciones }]. */
  function porTema(ls, catalogo, temas) {
    var g = {};
    ls.forEach(function (l) { var t = tema(l, catalogo); (g[t] = g[t] || []).push(l); });
    return (temas || []).concat([SIN_TEMA]).filter(function (t, i, a) { return g[t] && a.indexOf(t) === i; })
      .concat(Object.keys(g).filter(function (t) { return (temas || []).indexOf(t) < 0 && t !== SIN_TEMA; }))
      .map(function (t) { return { tema: t, lecciones: g[t] }; });
  }

  /** Las cifras de arriba: lecciones, en cuántas iniciativas, reglas que vuelven, solo en un documento y pedidas en una tarea. */
  function cifras(ls, vs) {
    var inis = {};
    ls.forEach(function (l) { inis[l.iniciativa] = 1; });
    return {
      lecciones: ls.length, iniciativas: Object.keys(inis).length, vuelven: vs.length,
      documento: ls.filter(function (l) { return l.cumplir === 'Documento' && !l.salioBien; }).length,
      enTarea: ls.filter(function (l) { return l.estado !== 'Hecho'; }).length
    };
  }

  /** Las veces, cortas: «7 veces», «1 vez» o lo que diga la nota hasta el primer «·» o «(» («varias», «unas 10»). */
  function vecesCorto(l) {
    if (l.veces !== null && !isNaN(l.veces)) return l.veces + (l.veces === 1 ? ' vez' : ' veces');
    return (l.vecesNota.split(/[·(]/)[0] || '').trim();
  }

  function falloEnPalabras(e) {
    var m = String((e && (e.message || e)) || '');
    if (/fetch|network|conexi/i.test(m)) return 'No se han podido leer las lecciones: no hay conexión.';
    return 'No se han podido leer las lecciones: ' + m;
  }

  var CALC = { NIVELES: NIVELES, ESTADOS: ESTADOS, SIN_TEMA: SIN_TEMA, preparar: preparar, tema: tema, vuelven: vuelven, haVuelto: haVuelto,
    otras: otras, filtrar: filtrar, porTema: porTema, cifras: cifras, vecesCorto: vecesCorto, falloEnPalabras: falloEnPalabras };
  if (typeof window === 'undefined' || !window.UN) { if (typeof module !== 'undefined') module.exports = CALC; return; }

  /* ======================= la sección ======================= */

  var CSS = [
    '.lc{display:flex;flex-direction:column;gap:16px;max-width:1240px}',
    '.lc-sub{color:var(--color-suave);margin:0}',
    '.lc-cifras{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px 28px;padding-bottom:14px;border-bottom:1px solid var(--color-linea)}',
    '.lc-cifra b{display:block;font:600 1.7rem/1.1 var(--fuente-titulos)}',
    '.lc-cifra>span{color:var(--color-suave);font-size:.85rem}',
    '.lc-cifra.clave b span{text-decoration:underline;text-decoration-color:var(--color-destacado);text-decoration-thickness:6px;text-underline-offset:-2px;text-decoration-skip-ink:none}',
    '.lc-barra{display:flex;flex-wrap:wrap;gap:10px;align-items:center}',
    '.lc-vista{display:flex;border:1px solid var(--color-linea);border-radius:var(--radio-peq,6px);overflow:hidden}',
    '.lc-vista button{border:0;background:var(--color-superficie);padding:0 14px;min-height:40px;font:inherit;font-weight:700;color:var(--color-texto);cursor:pointer}',
    '.lc-vista button+button{border-left:1px solid var(--color-linea)}',
    '.lc-vista button[aria-pressed="true"]{background:var(--color-principal);color:var(--color-sobre-principal,#fff)}',
    '.lc-barra select{font:inherit;font-size:1rem;min-height:40px;padding:0 8px;border:1px solid var(--color-linea);border-radius:var(--radio-peq,6px);background:var(--color-superficie);color:var(--color-texto);max-width:100%}',
    '.lc-zona{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,420px);gap:22px;align-items:start}',
    '.lc-caja{background:var(--color-superficie);border:1px solid var(--color-linea);border-radius:var(--radio,6px)}',
    '.lc-grupo{padding:10px 16px 6px;font-size:.8rem;font-weight:800;color:var(--color-suave);background:var(--color-fondo);border-bottom:1px solid var(--color-linea)}',
    '.lc-fila{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:12px;padding:10px 16px;border-bottom:1px solid var(--color-linea);cursor:pointer;width:100%;text-align:left;background:none;border-left:0;border-right:0;border-top:0;font:inherit;color:inherit}',
    '.lc-caja>.lc-fila:last-child{border-bottom:0}',
    '.lc-fila:hover{background:var(--color-fondo)}',
    '.lc-fila[aria-current="true"]{background:var(--color-bloque)}',
    '.lc-fila .t{font-weight:700;overflow-wrap:anywhere}',
    '.lc-fila .d{font-size:.85rem;color:var(--color-suave)}',
    '.lc-fila .der{text-align:right;font-size:.85rem;color:var(--color-suave);white-space:nowrap}',
    '.lc-fila .der b{color:var(--color-texto)}',
    '.lc-id{opacity:.75;margin-left:4px;font-variant-numeric:tabular-nums}',
    '.lc-vuelve{display:inline-block;font-size:.75rem;font-weight:800;color:var(--color-principal-oscuro,var(--color-principal));background:color-mix(in srgb,var(--color-principal) 12%,var(--color-superficie));border-radius:4px;padding:1px 6px;margin-left:6px;vertical-align:1px}',
    '.lc-pend{color:var(--color-accion);font-weight:800}',
    '.lc-ficha{padding:18px 20px;position:sticky;top:16px}',
    '.lc-ficha h2{font:600 1.2rem/1.25 var(--fuente-titulos);margin:0 0 2px}',
    '.lc-ficha .de{color:var(--color-suave);font-size:.85rem;margin-bottom:12px}',
    '.lc-ficha h3{font-size:.78rem;font-weight:800;color:var(--color-suave);margin:14px 0 4px}',
    '.lc-ficha p{margin:0;overflow-wrap:anywhere}',
    '.lc-regla{margin:0 0 6px}.lc-regla b{color:var(--color-principal-oscuro,var(--color-principal))}',
    '.lc-nivel{display:flex;gap:4px;margin:4px 0}',
    '.lc-nivel span{flex:1;font-size:.78rem;text-align:center;padding:3px 0;border-radius:4px;background:var(--color-fondo);color:var(--color-suave);border:1px solid var(--color-linea)}',
    '.lc-nivel span.si{background:var(--color-principal);color:var(--color-sobre-principal,#fff);border-color:var(--color-principal);font-weight:800}',
    '.lc-enlace{display:block;border:0;background:none;padding:3px 0;font:inherit;color:var(--color-principal-oscuro,var(--color-principal));text-align:left;cursor:pointer;text-decoration:underline}',
    '.lc-r{padding:14px 16px;border-bottom:1px solid var(--color-linea)}.lc-r:last-child{border-bottom:0}',
    '.lc-r h4{margin:0 0 8px;font-size:1rem}.lc-r h4 small{display:block;color:var(--color-suave);font-weight:400;font-size:.85rem}',
    '.lc-cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px}',
    '.lc-cols .ini{font-size:.78rem;font-weight:800;color:var(--color-suave);margin-bottom:4px}',
    '.lc-cols .lc-enlace{text-decoration:none;color:var(--color-texto);font-weight:600}.lc-cols .lc-enlace:hover{text-decoration:underline}',
    '.lc-cols .lc-enlace small{color:var(--color-suave);font-weight:400}',
    '.lc-aviso{font-size:.85rem;color:var(--color-suave);margin-top:10px}',
    '.lc-vacio{padding:28px;text-align:center;color:var(--color-suave);margin:0}',
    '@media (max-width:900px){.lc-zona{grid-template-columns:minmax(0,1fr)}.lc-ficha{position:static}}',
    '@media (max-width:600px){.lc-cifras{grid-template-columns:repeat(2,minmax(0,1fr))}.lc-barra select{flex:1 1 calc(50% - 5px);min-width:0}.lc-vista{flex:1 1 100%}.lc-vista button{flex:1}}'
  ].join('\n');
  function estilos() {
    if (document.getElementById('lecciones-css')) return;
    var s = document.createElement('style');
    s.id = 'lecciones-css'; s.textContent = CSS;
    document.head.appendChild(s);
  }
  function texto(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function leerLocal(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function guardarLocal(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* el navegador no deja guardar: solo no se recuerda */ } }
  function enlaceTarea(id) { return id ? '<a href="?s=tablero&amp;t=' + encodeURIComponent(id) + '" data-sx="TABLERO" data-encima>' + texto(id) + '</a>' : ''; }

  window.UN.registrar('LECCIONES', {
    abrir: function (el, ctx) {
      estilos();
      var r = null, vs = [], fallo = '', pidiendo = 0, self = this;
      var vista = leerLocal('lecciones_vista') === 'vuelven' ? 'vuelven' : 'todas';
      var F = { ini: '', tema: '', cumplir: '', estado: '' }, sel = '';
      if (ctx.recordar) ctx.recordar(F, ['ini', 'tema', 'cumplir', 'estado']); // T1085
      el.innerHTML = '<section class="lc" id="lc"></section>';
      var $lc = el.querySelector('#lc');

      function nombreIni(id) { return (r.inis[id] || id); }
      function opciones(k, primera, vals) {
        return '<select data-lc-f="' + k + '" aria-label="' + texto(primera) + '"><option value="">' + texto(primera) + '</option>' +
          vals.map(function (v) { return '<option value="' + texto(v[0]) + '"' + (F[k] === v[0] ? ' selected' : '') + '>' + texto(v[1]) + '</option>'; }).join('') + '</select>';
      }
      function barra() {
        var inis = Object.keys(r.inis).sort(function (a, b) { return nombreIni(a).localeCompare(nombreIni(b)); });
        return '<div class="lc-barra"><div class="lc-vista" role="group" aria-label="Vista">' +
          '<button type="button" data-lc-v="todas" aria-pressed="' + (vista === 'todas') + '">Todas</button>' +
          '<button type="button" data-lc-v="vuelven" aria-pressed="' + (vista === 'vuelven') + '">Vuelven a salir</button></div>' +
          (inis.length > 1 ? opciones('ini', 'Todas las iniciativas', inis.map(function (i) { return [i, nombreIni(i)]; })) : '') +
          opciones('tema', 'Todos los temas', CALC.porTema(r.lecciones, r.catalogo, r.temas).map(function (g) { return [g.tema, g.tema]; })) +
          opciones('cumplir', 'Cualquier forma de cumplir', NIVELES.map(function (n) { return [n, n]; })) +
          opciones('estado', 'Cualquier estado', Object.keys(ESTADOS).map(function (e) { return [e, ESTADOS[e]]; })) + '</div>';
      }
      function bloqueCifras(ls) {
        var c = CALC.cifras(ls, vs);
        return '<div class="lc-cifras">' +
          '<div class="lc-cifra"><b>' + c.lecciones + '</b><span>' + (c.lecciones === 1 ? 'lección' : 'lecciones') + (c.iniciativas > 1 ? ' en ' + c.iniciativas + ' iniciativas' : '') + '</span></div>' +
          '<div class="lc-cifra clave"><b><span>' + c.vuelven + '</span></b><span>' + (c.vuelven === 1 ? 'regla que ha vuelto' : 'reglas que han vuelto') + ' a salir en otra iniciativa</span></div>' +
          '<div class="lc-cifra"><b>' + c.documento + '</b><span>solo escritas en un documento</span></div>' +
          '<div class="lc-cifra"><b>' + c.enTarea + '</b><span>con el cambio aún sin hacer</span></div></div>';
      }
      function fila(l) {
        var der = l.estado === 'Hecho' ? texto(l.cumplir) : '<span class="lc-pend">' + (l.estado === 'Tarea' ? 'pedida en ' + texto(l.tarea || 'una tarea') : 'sin decidir') + '</span>';
        return '<button type="button" class="lc-fila" data-lc-id="' + texto(l.id) + '" aria-current="' + (l.id === sel) + '"><div>' +
          '<div class="t">' + texto(l.titulo) + (CALC.haVuelto(l, r.lecciones, vs) ? '<span class="lc-vuelve">vuelve</span>' : '') + '</div>' +
          '<div class="d">' + texto(nombreIni(l.iniciativa)) + '<span class="lc-id">' + texto(l.id) + '</span></div></div>' +
          '<div class="der"><b>' + texto(CALC.vecesCorto(l)) + '</b><br>' + der + '</div></button>';
      }
      function bloqueTodas(ls) {
        if (!ls.length) return '<div class="lc-caja"><p class="lc-vacio">Ninguna lección con estos filtros.</p></div>';
        return '<div class="lc-caja">' + CALC.porTema(ls, r.catalogo, r.temas).map(function (g) {
          return '<div class="lc-grupo">' + texto(g.tema) + ' (' + g.lecciones.length + ')</div>' + g.lecciones.map(fila).join('');
        }).join('') + '</div>';
      }
      function bloqueVuelven(ls) {
        var l = vs.filter(function (v) { return v.lecciones.some(function (x) { return ls.indexOf(x) > -1; }); });
        if (!l.length) return '<div class="lc-caja"><p class="lc-vacio">' + (vs.length ? 'Ninguna regla ha vuelto a salir con estos filtros.' :
          'Aún no ha vuelto a salir ninguna regla en otra iniciativa.') + '</p></div>';
        return '<div class="lc-caja">' + l.map(function (v) {
          var c = r.catalogo[v.regla] || {};
          return '<div class="lc-r"><h4>' + texto(v.regla) + ' ' + texto(c.titulo || '') + (c.tema ? '<small>' + texto(c.tema) + '</small>' : '') + '</h4><div class="lc-cols">' +
            v.inis.map(function (i) {
              return '<div><div class="ini">' + texto(nombreIni(i)) + '</div>' + v.lecciones.filter(function (x) { return x.iniciativa === i; }).map(function (x) {
                return '<button type="button" class="lc-enlace" data-lc-id="' + texto(x.id) + '">' + texto(x.titulo) + ' <small>' + texto(x.id) + ', ' + texto(x.cumplir) + '</small></button>';
              }).join('') + '</div>';
            }).join('') + '</div><div class="lc-aviso">Hoy se hace cumplir con: <b>' + texto(v.nivel) + '</b>' +
            (v.nivel === 'Documento' ? '. Ha vuelto con solo un documento: toca subirla a Skill.' : '.') + '</div></div>';
        }).join('') + '</div>';
      }
      function ficha() {
        var l = r.lecciones.filter(function (x) { return x.id === sel; })[0];
        if (!l) return '';
        var ot = CALC.otras(l, r.lecciones);
        var estado = l.estado === 'Hecho' ? (l.tarea ? 'Hecha en ' + enlaceTarea(l.tarea) : 'Hecha') : l.estado === 'Tarea' ? 'Pedida en ' + enlaceTarea(l.tarea) : 'Sin decidir';
        return '<h2>' + texto(l.titulo) + '</h2><div class="de">' + texto(nombreIni(l.iniciativa)) +
          (l.entrega ? ', entrega ' + texto(l.entrega) + (r.entregas[l.entrega] ? ' «' + texto(r.entregas[l.entrega]) + '»' : '') : '') + '<span class="lc-id">' + texto(l.id) + '</span></div>' +
          (l.salioBien ? '<p><b>Salió bien y hay que repetirlo.</b></p>' : '') +
          '<h3>Qué pasó</h3><p>' + texto(l.quePaso) + '</p><h3>Por qué</h3><p>' + texto(l.porQue) + '</p>' +
          '<h3>' + (l.reglas.length > 1 ? 'Reglas del catálogo' : 'Regla del catálogo') + '</h3>' + (l.reglas.length ? l.reglas.map(function (x) {
            return '<p class="lc-regla"><b>' + texto(x) + '</b> ' + texto((r.catalogo[x] || {}).titulo || '') + '</p>';
          }).join('') : '<p>Aún sin regla: el cambio está pedido en una tarea.</p>') +
          '<h3>Cómo se hace cumplir</h3><div class="lc-nivel">' + NIVELES.map(function (n) { return '<span class="' + (n === l.cumplir ? 'si' : '') + '">' + n + '</span>'; }).join('') + '</div>' +
          (l.cumplirComo ? '<p>' + texto(l.cumplirComo) + '</p>' : '') +
          '<h3>Estado</h3><p>' + estado + '</p>' +
          (l.vecesNota || l.veces !== null ? '<h3>Veces y tareas de origen</h3><p>' + texto(l.vecesNota || CALC.vecesCorto(l)) + '</p>' : '') +
          (ot.length ? '<h3>Ha vuelto a salir en</h3>' + ot.map(function (o) {
            return '<button type="button" class="lc-enlace" data-lc-id="' + texto(o.id) + '">' + texto(o.titulo) + ' (' + texto(nombreIni(o.iniciativa)) + ', ' + texto(o.id) + ')</button>';
          }).join('') : '');
      }

      function pintar() {
        if (!ctx.abierta()) return;
        if (fallo) { $lc.innerHTML = '<p class="u-error">' + texto(fallo) + '</p><div><button type="button" class="u-btn" data-lc-otra>Volver a intentarlo</button></div>'; return; }
        if (!r) { $lc.innerHTML = '<div class="kz-centro" role="status"><div class="u-carga"></div></div>'; return; }
        if (!r.lecciones.length) {
          $lc.innerHTML = '<p class="lc-sub">Aún no hay lecciones. Se apuntan al cerrar cada entrega con node herramientas/lecciones.js guardar.</p>';
          return;
        }
        if (F.ini && !r.inis[F.ini]) F.ini = '';
        var ls = CALC.filtrar(r.lecciones, F, r.catalogo);
        var orden = vista === 'todas' ? CALC.porTema(ls, r.catalogo, r.temas).reduce(function (a, g) { return a.concat(g.lecciones); }, []) : ls;
        if (!r.lecciones.some(function (x) { return x.id === sel; })) sel = (orden[0] || r.lecciones[0]).id;
        $lc.innerHTML = '<p class="lc-sub">Con qué tropezamos en cada iniciativa y cómo nos aseguramos de que no vuelva a pasar.</p>' +
          bloqueCifras(ls) + barra() + '<div class="lc-zona"><div>' + (vista === 'todas' ? bloqueTodas(ls) : bloqueVuelven(ls)) + '</div>' +
          '<div class="lc-caja lc-ficha" id="lc-ficha">' + ficha() + '</div></div>';
      }

      function leer() {
        var yo = ++pidiendo;
        fallo = '';
        if (!r) pintar();
        return ctx.llamar('lecciones', []).then(function (d) {
          if (yo !== pidiendo) return;
          r = CALC.preparar(d); vs = CALC.vuelven(r.lecciones);
          pintar();
        }, function (e) {
          if (yo !== pidiendo) return;
          if (!r) { fallo = CALC.falloEnPalabras(e); pintar(); }
        });
      }

      el.addEventListener('click', function (e) {
        var x = e.target.closest && e.target.closest('[data-lc-id], [data-lc-v], [data-lc-otra]');
        if (!x) return;
        if (x.hasAttribute('data-lc-otra')) { leer(); return; }
        if (x.hasAttribute('data-lc-v')) { vista = x.getAttribute('data-lc-v'); guardarLocal('lecciones_vista', vista); pintar(); return; }
        sel = x.getAttribute('data-lc-id'); pintar();
        var f = el.querySelector('#lc-ficha');
        if (f && typeof window.matchMedia === 'function' && window.matchMedia('(max-width:900px)').matches) f.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      el.addEventListener('change', function (e) {
        var s = e.target.closest && e.target.closest('[data-lc-f]');
        if (!s) return;
        F[s.getAttribute('data-lc-f')] = s.value; pintar();
      });
      function alVolver() { if (document.visibilityState === 'visible' && ctx.abierta()) leer(); }
      document.addEventListener('visibilitychange', alVolver);
      self._fuera = function () { document.removeEventListener('visibilitychange', alVolver); };
      leer();
    },
    cerrar: function () { if (this._fuera) this._fuera(); this._fuera = null; }
  });

})();
