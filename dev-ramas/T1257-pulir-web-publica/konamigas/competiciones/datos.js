/*
 * Los datos de la web pública de Ligas, listos para pintar · T1137 · web/konamigas/competiciones/datos.js de utilo-apps
 *
 * Los cálculos son los de la sección Ligas (secciones/competicion.js, su CALC): aquí no se repite ninguno. Esto junta las tablas
 * públicas, sabe qué es cada liga (la Kopa con sus grupos y su cuadro es una sola) y dice todo en el idioma de la página.
 *
 *   KN_DATOS.crear({ calc, filas (nombre → filas), textos (los de un idioma), idioma, hoy, temporada })   el modelo, sin tocar el DOM.
 *   KN_DATOS.buscar(M, texto)                                                             { equipos, jugadoras, antes, inicial }, sin tildes (T1257).
 *   KN_DATOS.google(M, partido, direccion)                                                la dirección de Google Calendar con el evento ya escrito (T1216).
 *   KN_DATOS.ics(M, partidos, ahora)                                                      los partidos para el calendario del móvil.
 */
(function (raiz) {
  'use strict';
  var DIAS = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];
  var LETRA = { F: 'Final', S: 'Semifinal', C: 'Cuartos', O: 'Octavos', D: 'Dieciseisavos', T: 'Tercer puesto' };
  var METALES = ['oro', 'plata', 'bronce', 'hierro'], SEDES = { BET: 'Betania' }; // en los datos, los colegios van en siglas
  var SIN_CLASIFICACION = ['Copa', 'Supercopa'];

  function num(v) { return typeof v === 'number' ? v : String(v == null ? '' : v).trim() === '' ? NaN : Number(v); }
  function si(v) { return v === true || v === 'true'; }
  function llano(s) { return String(s == null ? '' : s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
  /** T1257 · Para buscar: sin tildes, pero la ñ es una letra (si no, «ana» encuentra CAÑAS); suelta, como una n. */
  function llanoN(s, suelta) { return llano(String(s == null ? '' : s).normalize('NFC').replace(/ñ/gi, suelta ? 'n' : '\u0001')); }
  /** T1257 · Un nombre apuntado todo en mayúsculas o en minúsculas: «ANA M.» es «Ana M.». */
  function propio(n) {
    n = String(n || '');
    if (!/\S{2}/.test(n.replace(/\S\.(?=\s|$)/g, '')) || (n !== n.toUpperCase() && n !== n.toLowerCase())) return n;
    return n.toLowerCase().replace(/[^\s'’-]+/g, function (w, i) { return i && /^(de|del|la|las|los|i|y|d|l)$/.test(w) ? w : w.charAt(0).toUpperCase() + w.slice(1); });
  }
  function mayus(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }
  function indice(l) { var o = {}; l.forEach(function (x) { o[String(x.ID)] = x; }); return o; }
  function orden(a, b) { return a < b ? -1 : a > b ? 1 : 0; }
  function cuando(p) { return String(p.FECHA || '9') + ' ' + String(p.HORA || ''); }
  /** «{N} puntos» con lo suyo; una lista [uno, varios], según N. */
  function di(t, o) {
    if (Array.isArray(t)) t = t[num(o && o.N) === 1 ? 0 : 1];
    return String(t == null ? '' : t).replace(/\{([A-Z]+)\}/g, function (x, k) { return o && o[k] != null ? o[k] : x; });
  }
  /** 1.º, 1r, 1st; de una jugadora (fem), 1.ª, 1a, 1st. */
  function ordinal(n, idioma, fem) {
    if (idioma === 'en') return n + (n % 100 > 10 && n % 100 < 14 ? 'th' : { 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] || 'th');
    if (idioma === 'ca') return n + (fem ? 'a' : { 1: 'r', 2: 'n', 3: 'r', 4: 't' }[n] || 'è');
    return n + (fem ? '.ª' : '.º');
  }

  function crear(o) {
    var C = o.calc, L = o.textos, F = function (n) { return o.filas(n) || []; }, hoy = o.hoy;
    var M = { L: L, idioma: o.idioma, hoy: hoy, partidos: F('PARTIDOS'), equipos: F('EQUIPOS_INSCRITOS'), clas: F('CLASIFICACION'), gole: F('GOLEADORAS') };
    var eq = indice(M.equipos), par = indice(M.partidos), lig = indice(F('LIGAS')), com = indice(F('COMPETICIONES')), cam = indice(F('CAMPOS')), ins = indice(F('INSTALACIONES'));
    var col = C.coloresDe(F('COLORES')), jug = C.jugadorasDe(F('PLANTILLAS'), F('NOMBRES_JUGADORAS')), noms = indice(F('NOMBRES_JUGADORAS')), memo = {};
    var KC = raiz ? raiz.KN_CAMISETA : require('../camiseta.js'), disenos = KC ? KC.porCompeticion(F('DISENOS_PUBLICOS')) : {};
    M.di = di;
    M.ord = function (n, fem) { return ordinal(n, o.idioma, fem); };

    /* ---------- fechas ---------- */
    function deIso(f) { var m = /^(\d{4})-(\d\d)-(\d\d)/.exec(String(f || '')); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
    M.largo = function (f) {
      var d = deIso(f); if (!d) return L.sinFecha;
      var s = L.dias[d.getDay()], m = L.meses[d.getMonth()];
      return mayus(o.idioma === 'en' ? s + ' ' + d.getDate() + ' ' + m : s + ' ' + d.getDate() + (o.idioma === 'ca' && /^[ao]/.test(m) ? ' d\'' : ' de ') + m);
    };
    M.trozos = function (f) { var d = deIso(f); return d ? { s: L.corto[d.getDay()], n: d.getDate(), m: L.meses[d.getMonth()].slice(0, 3) } : { s: '', n: '', m: '' }; };
    M.corto = function (f) { var x = M.trozos(f); return x.s ? x.s + ' ' + x.n + ' ' + x.m : L.sinFecha; };
    function dentro(f) { var t = M.largo(f); return o.idioma === 'en' ? t : t.charAt(0).toLowerCase() + t.slice(1); }
    function diaDicho(d) { var i = DIAS.indexOf(llano(d)); return i < 0 ? String(d || '') : L.dias[i]; }
    M.diaDicho = diaDicho;

    /* ---------- ligas ---------- */
    function nivel(s) {
      s = String(s || '').trim();
      var k = Object.keys(L.fases).filter(function (x) { return llano(x) === llano(s); })[0], n = /^nivel (\d+)$/i.exec(s);
      return k ? L.fases[k] : n ? di(L.nivel, { N: n[1] }) : s === s.toUpperCase() && s.length > 3 ? mayus(s.toLowerCase()) : s;
    }
    /** Lo que dice el nombre de una liga (T1191): con direcciones.js, que también hace sus enlaces (T1246). */
    function partes(l) { return (typeof require === 'function' && typeof module !== 'undefined' ? require('../direcciones.js') : raiz.DIRECCIONES).partesLiga(l); }
    /** Una competición, sin la temporada ni las mayúsculas con que se guarda: { titulo, nota (lo del paréntesis), senior }. */
    function compDe(c) {
      var n = String(c && (c.NOMBRE_COMERCIAL || c.NOMBRE || c.ID) || ''), p, edad;
      if (n.normalize) n = n.normalize('NFKC'); // «𝘴𝘦𝘯𝘪𝘰𝘳» son letras de adorno
      p = /^(.*?)\s*\(([^)]*)\)$/.exec(n = n.replace(/^\d\d-\d\d:\s*/, '').trim());
      edad = /\+\s?(\d+)/.exec(p ? p[2] : '');
      if (p && edad && /senior/.test(llano(p[1]))) return { titulo: L.senior, nota: di(L.masDe, { N: edad[1] }), senior: L.senior + ' +' + edad[1] };
      return { titulo: (p ? p[1] : n).replace(/[A-ZÀ-Ý]{4,}/g, function (x) { return mayus(x.toLowerCase()); }), nota: p ? p[2] : '', senior: '' };
    }
    /** El colegio de una liga, solo si no es el de siempre: el que tiene más ligas esa temporada. */
    function sedeDe(l, x) {
      var t = String((com[l.ID_COMPETICION] || {}).ID_TEMPORADA), n = {};
      if (!x || !x.sede) return '';
      F('LIGAS').forEach(function (y) { var z = String((com[y.ID_COMPETICION] || {}).ID_TEMPORADA) === t && partes(y); if (z && z.sede) n[z.sede] = (n[z.sede] || 0) + 1; });
      return Object.keys(n).some(function (k) { return n[k] > n[x.sede]; }) ? SEDES[x.sede] || x.sede : '';
    }
    function nombreLiga(l) {
      var n = String(l.NOMBRE || l.ID).trim(), x = partes(l), c = compDe(com[l.ID_COMPETICION]);
      if (x && (x.nivel || x.sede)) { var s = sedeDe(l, x); return mayus(L.dias[x.dia]) + ', ' + (x.nivel ? nivel(x.nivel) : c.senior || c.titulo) + (s ? ' (' + s + ')' : ''); }
      if (x) return mayus(di(L.ligaDe, { DIA: L.dias[x.dia] }));
      var g = /^grupo (.+)$/i.exec(n);
      if (g) return (o.idioma === 'ca' ? 'Grup ' : o.idioma === 'en' ? 'Group ' : 'Grupo ') + g[1];
      var p = /^(.+): *([^:]+)$/.exec(n);
      if (p) n = p[1] + ' ' + nivel(p[2]);
      return n + (l.DIA_SEMANA && llano(n).indexOf(llano(l.DIA_SEMANA)) < 0 ? ' (' + diaDicho(l.DIA_SEMANA) + ')' : '');
    }
    M.nombreComp = function (c) { return compDe(c).titulo; };
    // La Kopa con su cuadro es una sola entrada: la de su eliminatoria, con sus grupos dentro.
    var todas = F('LIGAS').filter(function (l) { return com[l.ID_COMPETICION] && !si(com[l.ID_COMPETICION].OCULTA_WEB); }), kopas = {}, grupoDe = {};
    todas.forEach(function (l) { if (si(l.ELIMINATORIA)) kopas[l.ID] = []; });
    todas.forEach(function (l) {
      if (si(l.ELIMINATORIA)) return;
      var e = todas.filter(function (x) { return si(x.ELIMINATORIA) && x.ID_COMPETICION === l.ID_COMPETICION && String(x.CATEGORIA || '') === String(l.CATEGORIA || ''); })[0];
      if (e) { grupoDe[l.ID] = String(e.ID); kopas[e.ID].push(l); }
    });
    M.entradaDe = function (idL) { return grupoDe[idL] || String(idL || ''); };
    function entrada(l, c) {
      var k = kopas[l.ID];
      return { id: String(l.ID), liga: l, comp: c, kopa: !!k, ids: [String(l.ID)].concat((k || []).map(function (x) { return String(x.ID); })),
        copa: SIN_CLASIFICACION.indexOf(String(c.TIPO || '')) >= 0,
        nombre: k ? M.nombreComp(c) + (l.CATEGORIA ? ' ' + nivel(l.CATEGORIA) : '') : c.TIPO === 'Liga' ? nombreLiga(l) : /^grupo /i.test(l.NOMBRE) ? M.nombreComp(c) + ': ' + nombreLiga(l) : nombreLiga(l) };
    }
    M.temporadas = F('TEMPORADAS').filter(function (t) { return todas.some(function (l) { return String(com[l.ID_COMPETICION].ID_TEMPORADA) === String(t.ID); }); })
      .sort(function (a, b) { return orden(String(b.FECHA_INICIO), String(a.FECHA_INICIO)); });
    M.actual = C.temporadaActual(M.temporadas, hoy);
    M.temporada = M.temporadas.filter(function (t) { return t.ID === o.temporada; })[0] || M.actual;
    M.ligas = M.temporada ? C.ligasDe(F('COMPETICIONES'), todas, M.temporada.ID).filter(function (x) { return !grupoDe[x.liga.ID]; }).map(function (x) { return entrada(x.liga, x.comp); }) : [];
    M.comps = [];
    M.ligas.forEach(function (x) { if (M.comps.indexOf(x.comp) < 0) M.comps.push(x.comp); });
    /** La liga sin su día, para donde el día ya se dice: «Liga Oro», «Sénior +23». */
    M.sinDia = function (x) {
      var y = !x.kopa && partes(x.liga), s = y && sedeDe(x.liga, y), c = compDe(x.comp);
      return !y || (!y.nivel && !y.sede) ? x.nombre : (y.nivel ? mayus(di(L.ligaX, { X: nivel(y.nivel) })) : c.senior || c.titulo) + (s ? ' (' + s + ')' : '');
    };
    /**
     * El cuadro para elegir liga (T1191): los días en columnas y un bloque por competición, con una fila por nivel. Todo sale de los
     * datos. { dias: [{ dia, fecha (la próxima que se juega) }], bloques: [{ titulo, nota, filas: [[celda o null]], sueltas }], oro }.
     * Una celda: { x, texto, sede, color, pronto (aún sin equipos) }. Lo que no va por días (la Kopa, un torneo), en sueltas.
     */
    // Una Kopa (aunque aún sean solo sus grupos) no es de un día de la semana.
    function deKopa(x) { return !!(x.kopa || x.copa || /^[kc]opa/i.test(x.comp.TIPO || '')); }
    M.cuadroLigas = function () {
      var celdas = M.ligas.map(function (x) {
        var y = !deKopa(x) && (partes(x.liga) || { dia: DIAS.indexOf(llano(x.liga.DIA_SEMANA)), nivel: '', sede: '' }), c = compDe(x.comp), k = y && llano(y.nivel), n = METALES.indexOf(k), suelta = !y || y.dia < 0;
        var hay = M.equipos.some(function (e) { return e.ESTADO !== 'Baja' && x.ids.indexOf(String(e.ID_LIGA)) >= 0; }) || M.partidos.some(function (p) { return x.ids.indexOf(String(p.ID_LIGA)) >= 0; });
        return { x: x, dia: suelta ? -1 : y.dia, texto: suelta ? (x.nombre.indexOf(c.titulo) === 0 && x.nombre.slice(c.titulo.length).replace(/^[\s:,.]+/, '')) || x.nombre : y.nivel ? mayus(nivel(y.nivel)) : c.senior ? c.titulo : partes(x.liga) ? L.liga : String(x.liga.NOMBRE), sede: suelta ? '' : sedeDe(x.liga, y),
          color: n >= 0 ? k : c.senior ? 'senior' : '', orden: n >= 0 ? n : y && y.nivel ? 10 : 20, pronto: !hay };
      }).filter(function (c) { return !c.pronto || M.temporada === M.actual; });
      var hoyD = M.partidosLigas(M.ligas).filter(M.porJugar), dias = [1, 2, 3, 4, 5, 6, 0].filter(function (d) { return celdas.some(function (c) { return c.dia === d; }); });
      return {
        oro: celdas.some(function (c) { return c.color === 'oro'; }),
        dias: dias.map(function (d) { var p = hoyD.filter(function (q) { return deIso(q.FECHA).getDay() === d; }).sort(function (a, b) { return orden(a.FECHA, b.FECHA); })[0]; return { dia: d, fecha: p ? p.FECHA : '' }; }),
        bloques: M.comps.map(function (c) {
          var suyas = celdas.filter(function (z) { return z.x.comp === c; }), filas = [], y = compDe(c);
          // Una fila por nivel; la misma dos veces el mismo día (o en otro colegio), en la suya.
          suyas.filter(function (z) { return z.dia >= 0; }).sort(function (a, b) { return (a.sede ? 1 : 0) - (b.sede ? 1 : 0) || a.orden - b.orden || orden(a.texto, b.texto); }).forEach(function (z) {
            var f = filas.filter(function (q) { return q.clave === z.texto + z.sede && !q.en[z.dia]; })[0];
            if (!f) filas.push(f = { clave: z.texto + z.sede, en: {} });
            f.en[z.dia] = z;
          });
          return { titulo: y.titulo, nota: y.nota, filas: filas.map(function (f) { return dias.map(function (d) { return f.en[d] || null; }); }), sueltas: suyas.filter(function (z) { return z.dia < 0; }) };
        }).filter(function (b) { return b.filas.length || b.sueltas.length; })
      };
    };
    /** El día de la semana de una liga (0, domingo), o -1. */
    M.diaDe = function (x) { var y = !deKopa(x) && partes(x.liga); return y ? y.dia : deKopa(x) ? -1 : DIAS.indexOf(llano(x.liga.DIA_SEMANA)); };
    /** La liga de un ID (de cualquier temporada; un grupo de la Kopa, su Kopa). */
    M.liga = function (idL) {
      var id = M.entradaDe(idL), l = lig[id];
      return memo['l' + id] || (l && com[l.ID_COMPETICION] ? memo['l' + id] = entrada(l, com[l.ID_COMPETICION]) : null);
    };
    M.grupo = function (idL) { return lig[idL] ? nombreLiga(lig[idL]) : ''; };
    M.nivel = nivel;

    /* ---------- equipos ---------- */
    M.equipo = function (id) { return eq[String(id || '')] || null; };
    M.nombre = function (id) { var e = M.equipo(id); return !e ? L.porDecidir : e.SELECCION ? C.conBandera(String(e.SELECCION)) : String(e.NOMBRE_EQUIPO || e.ID); };
    /** En la Kopa, de qué equipo es la selección; si no, nada. */
    M.deQuien = function (id) { var e = M.equipo(id); return e && e.SELECCION ? String(e.NOMBRE_EQUIPO || '') : ''; };
    M.hex = function (id) { var e = M.equipo(id); return (e && col[e.ID_COLOR] || {}).HEX || ''; };
    M.tinta = function (id) { var e = M.equipo(id), c = e && F('COLORES').filter(function (x) { return x.ID === e.ID_COLOR; })[0]; return /^(blanco|negro)$/i.test(String(c && c.ESTAMPADO || '')) ? c.ESTAMPADO : ''; };
    /** T1252 · Lo impreso en su camiseta: el diseño de su competición; sin él, undefined (la de Konamigas sin sponsors). */
    M.diseno = function (id) { var e = M.equipo(id); return e ? disenos[e.ID_COMPETICION] : undefined; };
    /** El equipo de siempre, sea en la liga o en la Kopa: lo que se guarda en «Guardar equipo». */
    M.club = function (id) { var e = M.equipo(id); return e ? String(e.ID_EQUIPO || e.ID) : ''; };
    M.partidosDe = function (ids) {
      ids = [].concat(ids).map(String);
      return M.partidos.filter(function (p) { return p.ESTADO !== 'Libre' && (ids.indexOf(String(p.ID_INSCRIPCION_LOCAL)) >= 0 || ids.indexOf(String(p.ID_INSCRIPCION_VISITANTE)) >= 0); })
        .sort(function (a, b) { return orden(cuando(a), cuando(b)); });
    };
    /** Por jugar: programado y desde hoy. */
    M.porJugar = function (p) { return p.ESTADO === 'Programado' && String(p.FECHA || '') >= hoy; };
    M.proximo = function (ids) { return M.partidosDe(ids).filter(M.porJugar)[0] || null; };
    /** Las inscripciones de un equipo de siempre en la temporada de ahora: la de su próximo partido, primero. */
    M.inscripciones = function (club) {
      var t = M.actual && M.actual.ID;
      return M.equipos.filter(function (e) { return club && M.club(e.ID) === String(club) && e.ESTADO !== 'Baja' && lig[e.ID_LIGA] && M.liga(e.ID_LIGA) && String(M.liga(e.ID_LIGA).comp.ID_TEMPORADA) === String(t) && !si(M.liga(e.ID_LIGA).comp.OCULTA_WEB); })
        .map(function (e) { return String(e.ID); }).sort(function (a, b) { var x = M.proximo(a), y = M.proximo(b); return orden(x ? cuando(x) : 'z', y ? cuando(y) : 'z'); });
    };

    /* ---------- clasificación ---------- */
    M.tabla = function (idL) { return memo['c' + idL] || (memo['c' + idL] = C.clasificacion(M.clas, idL)); };
    M.fila = function (id) { var e = M.equipo(id); return e && e.ID_LIGA ? M.tabla(e.ID_LIGA).filter(function (x) { return x.id === String(id); })[0] || null : null; };
    /** El puesto, si ya ha jugado alguien en su liga y tiene clasificación. */
    M.puesto = function (id) {
      var f = M.fila(id), e = M.equipo(id), l = e && M.liga(e.ID_LIGA);
      return f && l && !l.copa && !f.baja && M.tabla(e.ID_LIGA).some(function (x) { return x.pj; }) ? f.pos : 0;
    };
    M.puestosHoy = function (idL) { return [''].concat(M.tabla(idL).filter(function (e) { return !e.baja; }).map(function (e) { return e.id; })); };

    /* ---------- la Kopa ---------- */
    /** Los grupos por día, quién pasa hoy y si los grupos de ese día ya han acabado. */
    M.kopa = function (idL) {
      var x = M.liga(idL);
      if (!x || !x.kopa) return null;
      if (memo['k' + x.id]) return memo['k' + x.id];
      var f = C.formatoKopa(x.comp), gs = kopas[x.id].slice().sort(function (a, b) { return orden(String(a.NOMBRE), String(b.NOMBRE)); });
      var ps = M.partidos.filter(function (p) { return x.ids.indexOf(String(p.ID_LIGA)) >= 0; }), elim = ps.filter(function (p) { return String(p.ID_LIGA) === x.id; });
      var K = { entrada: x, f: f, elim: elim.filter(function (p) { return p.CRUCE; }), dias: [] };
      [1, 2, 3, 4, 5, 6, 0].forEach(function (n) {
        var gd = gs.filter(function (l) { return llano(l.DIA_SEMANA) === DIAS[n]; });
        if (!gd.length) return;
        var ids = gd.map(function (l) { return String(l.ID); }), pd = ps.filter(function (p) { return ids.indexOf(String(p.ID_LIGA)) >= 0; }), cod = n || 7;
        var acabado = pd.length > 0 && !pd.some(function (p) {
          return p.ESTADO === 'Programado' || (/^(Aplazado|Suspendido)$/.test(p.ESTADO) && !pd.some(function (r) { return String(r.ID_PARTIDO_ORIGEN) === String(p.ID) && r.ESTADO !== 'Anulado'; }));
        });
        var h = C.cabezasKopa(F('KOPA_CONJUNTA'), x.comp.ID, f, gd.length, x.liga.CATEGORIA, gd[0].DIA_SEMANA), g = function (id) { return (eq[id] || {}).ID_LIGA || ''; };
        K.dias.push({ n: cod, nombre: L.dias[n], grupos: gd, acabado: acabado, s: C.sinRepetirKopa(h.s, elim, 'S', cod, g), z: C.sinRepetirKopa(h.z, elim, 'Z', cod, g),
          conjunta: F('KOPA_CONJUNTA').filter(function (c) { return ids.indexOf(String(c.ID_LIGA)) >= 0; }).sort(function (a, b) { return num(a.ORDEN) - num(b.ORDEN); }) });
      });
      return memo['k' + x.id] = K;
    };
    function diaKopa(K, n) { return K && K.dias.filter(function (d) { return d.n === +n; })[0] || null; }
    M.ronda = function (r, varios) { return varios && L.rondasV[r] || L.rondas[r] || String(r || ''); };
    /** Un cruce dicho: «Final», «Martes: cuartos 1», «Miércoles, consolación: final». */
    function cruce(cod) {
      var m = /^(\d?)(Z?)([FSCODT])(\d*)$/.exec(String(cod || ''));
      if (!m) return String(cod || '');
      var r = M.ronda(LETRA[m[3]]) + (m[4] ? ' ' + m[4] : ''), d = m[1] ? mayus(L.dias[+m[1] % 7]) : '';
      return !d && !m[2] ? r : (d ? di(m[2] ? L.diaCons : '{DIA}', { DIA: d }) : L.consolacion) + ': ' + r.charAt(0).toLowerCase() + r.slice(1);
    }
    /** De dónde sale un lado de un cruce: «Mejor primero», «Ganador de cuartos 1». */
    function origen(s, K) {
      var m = /^([SZ])(\d+)(?:@(\d))?$/.exec(String(s || '')), d = /^([GP]):(.+)$/.exec(String(s || ''));
      if (d) { var c = cruce(d[2]); return di(d[1] === 'G' ? L.ganadorDe : L.perdedorDe, { X: o.idioma === 'en' ? c : c.toLowerCase() }); }
      if (!m) return L.porDecidir;
      var k = +m[2], uno = function (t, n, p) { return mayus(di(t[n === 1 ? 0 : 1], { N: M.ord(n), P: p })); };
      if (m[1] === 'Z') return uno(L.mejorElim, k);
      var f = K ? K.f : { pasan: 1 }, dk = diaKopa(K, m[3]), g = Math.max(1, dk ? dk.grupos.length : 1), p = Math.min(Math.ceil(k / g), f.pasan + 1);
      return uno(L.mejor, p <= f.pasan ? k - (p - 1) * g : k - f.pasan * g, L.ordenes[p - 1]);
    }
    /** Quién gana un partido ('l', 'v' o ''); en una Kopa sin penaltis, en un empate pasa el mejor clasificado (porClas). */
    M.gana = function (p) {
      var w = C.ganaLado(p), K = p.CRUCE && M.kopa(p.ID_LIGA);
      if (w || !K || !C.conMarcador(p) || K.f.empate === 'Penaltis' || isFinite(num(p.PENALTIS_LOCAL))) return { lado: w, porClas: false };
      var pos = function (id) {
        return K.dias.reduce(function (r, d) { var a = d.s.indexOf(String(id)), b = d.z.indexOf(String(id)); return Math.min(r, a >= 0 ? a : b >= 0 ? 100 + b : 999); }, 999);
      };
      return { lado: pos(p.ID_INSCRIPCION_LOCAL) <= pos(p.ID_INSCRIPCION_VISITANTE) ? 'l' : 'v', porClas: true };
    };
    /** Las campeonas de una entrada: [{ id, consolacion, dia }] (la Kopa, o el Oro de una liga). */
    M.campeonas = function (idL) {
      var x = M.liga(idL), K = M.kopa(idL);
      return M.partidos.filter(function (p) { return x && String(p.ID_LIGA) === x.id && p.RONDA === 'Final' && (K ? p.CRUCE : p.FASE === 'Oro' || x.copa) && C.conMarcador(p) && M.gana(p).lado; })
        .sort(function (a, b) { return (a.FASE === 'Consolación') - (b.FASE === 'Consolación') || orden(String(a.CRUCE), String(b.CRUCE)); })
        .map(function (p) { return { id: String(M.gana(p).lado === 'l' ? p.ID_INSCRIPCION_LOCAL : p.ID_INSCRIPCION_VISITANTE), consolacion: p.FASE === 'Consolación', p: p }; });
    };
    M.cuadro = function (idL) { var K = M.kopa(idL); return K ? C.rondasCuadro(K.elim) : []; };

    /* ---------- partidos ---------- */
    M.partido = function (id) { return par[String(id || '')] || null; };
    M.conMarcador = C.conMarcador;
    M.resultado = C.resultadoDe;
    /** Un lado de un partido: { id } o, si aún no se sabe, { txt, hoy (quién iría si acabara hoy) }. */
    M.lado = function (p, l) {
      var id = l === 'l' ? p.ID_INSCRIPCION_LOCAL : p.ID_INSCRIPCION_VISITANTE;
      if (id) return { id: String(id) };
      if (p.CRUCE) {
        var or = l === 'l' ? p.ORIGEN_LOCAL : p.ORIGEN_VISITANTE, K = M.kopa(p.ID_LIGA), m = /^([SZ])(\d+)@(\d)$/.exec(String(or || '')), d = m && diaKopa(K, m[3]);
        return { txt: origen(or, K), hoy: d && !d.acabado ? (m[1] === 'S' ? d.s : d.z)[+m[2] - 1] || '' : '' };
      }
      if (!p.FASE) return { txt: L.porDecidir, hoy: '' };
      var semis = p._semis || M.partidos.filter(function (x) { return x.FASE === p.FASE && x.RONDA === 'Semifinal' && !x.ID_PARTIDO_ORIGEN && String(x.ID_LIGA) === String(p.ID_LIGA); })
        .sort(function (a, b) { return orden(String(a.ID), String(b.ID)); });
      var h = C.huecoFase(p, l, semis);
      if (isFinite(h.puesto)) return { txt: di(L.puestoN, { N: M.ord(h.puesto) }), hoy: M.puestosHoy(p.ID_LIGA)[h.puesto] || '' };
      var s = semis.length === 1 ? semis[0] : semis[l === 'l' ? 0 : 1];
      if (!s) return { txt: L.porDecidir, hoy: '' };
      return { txt: di(p.RONDA === 'Tercer puesto' ? L.perdedorDe : L.ganadorDe, { X: isFinite(num(s.PUESTO_LOCAL)) ? M.ord(num(s.PUESTO_LOCAL)) + ' - ' + M.ord(num(s.PUESTO_VISITANTE)) : M.ronda('Semifinal').toLowerCase() + ' ' + (semis.indexOf(s) + 1) }), hoy: '' };
    };
    M.nombreLado = function (p, l) { var x = M.lado(p, l); return x.id ? M.nombre(x.id) : x.txt; };
    /** «Jornada 3», «Semifinal de Oro», «Martes: cuartos 1», «Grupo A». */
    M.jornada = function (p) {
      if (p.CRUCE) return cruce(p.CRUCE);
      if (p.FASE) return p.RONDA ? di(L.rondaDe, { R: M.ronda(p.RONDA), F: nivel(p.FASE) }) : nivel(p.FASE);
      if (grupoDe[p.ID_LIGA]) return M.grupo(p.ID_LIGA);
      return isFinite(num(p.JORNADA)) ? di(L.jornada, { N: num(p.JORNADA) }) : '';
    };
    M.campo = function (p) { var c = cam[p.ID_CAMPO]; return c ? String(c.NOMBRE || c.ABREVIACION || '') : ''; };
    /** El colegio del que hay plano (T1140): en los datos, «SCS»; aquí, por su nombre. Los ID cambian de una base a otra. */
    function colegio(i) { return !!i && [i.NOMBRE_CORTO, i.NOMBRE].some(function (n) { return /^scs$|sagra(do cora|t cor)/.test(llano(n)); }); }
    M.instalacion = function (p) { var c = cam[p.ID_CAMPO], i = c && ins[c.ID_INSTALACION]; return i ? { nombre: colegio(i) ? L.plano.colegio : String(i.NOMBRE_CORTO || i.NOMBRE || ''), direccion: String(i.DIRECCION || ''), mapa: /^https:\/\//i.test(String(i.UBICACION_URL || '')) ? i.UBICACION_URL : '' } : null; };
    /** La pista del plano en la que se juega: 'Fuente', 'Bar', 'Jaula' o 'Cemento' («Jaula (FREE)» es la Jaula); '' si no hay partido por jugar o es en otro sitio. */
    M.pista = function (p) {
      var c = cam[p.ID_CAMPO], n = c && colegio(ins[c.ID_INSTALACION]) && M.porJugar(p) ? llano(M.campo(p)).replace(/\(.*?\)|^(campo|pista)\s/g, '').trim() : '';
      return ['Fuente', 'Bar', 'Jaula', 'Cemento'].filter(function (x) { return x.toLowerCase() === n; })[0] || '';
    };
    M.hora = function (p) { return String(p.HORA || '').slice(0, 5) || '--:--'; };
    M.penaltis = function (p) { return C.conMarcador(p) && isFinite(num(p.PENALTIS_LOCAL)) && isFinite(num(p.PENALTIS_VISITANTE)) ? di(L.penaltis, { A: num(p.PENALTIS_LOCAL), B: num(p.PENALTIS_VISITANTE) }) : ''; };
    /** Lo del medio de un partido: { grande (el marcador, la hora o «–»), chico }. */
    M.estado = function (p) {
      if (C.conMarcador(p)) return { grande: num(p.GOLES_LOCAL) + ' - ' + num(p.GOLES_VISITANTE), chico: p.ESTADO === 'Anulado' ? L.noJugado : M.penaltis(p) || L.final };
      if (p.ESTADO === 'Aplazado') return { grande: '–', chico: L.aplazado };
      if (p.ESTADO === 'Suspendido') return { grande: '–', chico: L.suspendido };
      if (p.ESTADO === 'Anulado') return { grande: '–', chico: L.noJugado };
      if (p.ESTADO === 'Libre') return { grande: '–', chico: L.pasaSin };
      if (!p.ID) return { grande: '–', chico: '' };
      if (p.FECHA && String(p.FECHA) < hoy) return { grande: '–', chico: p.ID_INSCRIPCION_LOCAL && p.ID_INSCRIPCION_VISITANTE ? L.faltaRes : L.porDecidir };
      return { grande: M.hora(p), chico: M.campo(p) };
    };
    /** Lo que hay que saber de un partido que no es uno normal, en una frase; '' si no hay nada. */
    M.aviso = function (p) {
      if (p.ESTADO === 'Anulado') return p.ANULADO_POR ? di(L.pierde, { X: M.nombre(p.ANULADO_POR) }) : L.noCuenta;
      if (p.ESTADO === 'Aplazado' || p.ESTADO === 'Suspendido') {
        var r = M.partidos.filter(function (x) { return String(x.ID_PARTIDO_ORIGEN) === String(p.ID) && x.ESTADO !== 'Anulado' && x.FECHA; }).pop();
        return r ? di(L.seRecupera, { DIA: dentro(r.FECHA), HORA: M.hora(r) }) : L.pendienteFecha;
      }
      if (p.ID_PARTIDO_ORIGEN && par[p.ID_PARTIDO_ORIGEN]) return di(L.recuperaDe, { DIA: dentro(par[p.ID_PARTIDO_ORIGEN].FECHA) });
      var g = p.CRUCE && M.gana(p);
      return g && g.porClas ? di(L.mejorClas, { X: M.nombre(g.lado === 'l' ? p.ID_INSCRIPCION_LOCAL : p.ID_INSCRIPCION_VISITANTE) }) : '';
    };
    /** Los partidos de unas entradas que salen en la web: con fecha, sin los huecos libres ni los que están vacíos por un fallo. */
    M.partidosLigas = function (ls) {
      var ids = {};
      ls.forEach(function (x) { x.ids.forEach(function (i) { ids[i] = 1; }); });
      return M.partidos.filter(function (p) { return ids[p.ID_LIGA] && p.FECHA && (p.ESTADO !== 'Libre' || p.CRUCE) && (p.ID_INSCRIPCION_LOCAL || p.ID_INSCRIPCION_VISITANTE || p.FASE); })
        .sort(function (a, b) { return orden(cuando(a), cuando(b)) || orden(M.campo(a), M.campo(b)); });
    };
    /** Quién descansa en una jornada de liga, por su nombre. */
    M.descansan = function (idL, ps) {
      var x = M.liga(idL), js = ps.filter(function (p) { return !p.ID_PARTIDO_ORIGEN && !p.FASE; }).map(function (p) { return num(p.JORNADA); });
      if (!x || x.kopa || x.copa || !js.length || js.some(function (j) { return j !== js[0]; })) return [];
      var j = M.partidos.filter(function (p) { return String(p.ID_LIGA) === x.id && num(p.JORNADA) === js[0] && !p.ID_PARTIDO_ORIGEN && !p.FASE && p.ESTADO !== 'Libre'; });
      return C.descansan(j, M.equipos.filter(function (e) { return String(e.ID_LIGA) === x.id && e.ESTADO !== 'Baja'; }).map(function (e) { return String(e.ID); })).sort(function (a, b) { return M.nombre(a).localeCompare(M.nombre(b), 'es'); });
    };
    /** La fase final de una liga: { hoy (aún no está puesta: «si acabara hoy»), bloques: [{ fase, ps }], descansa }; null si no toca. */
    M.faseFinal = function (idL) {
      var x = M.liga(idL);
      if (!x || x.kopa || x.copa) return null;
      var ps = M.partidos.filter(function (p) { return String(p.ID_LIGA) === x.id && p.FASE; }), n = M.puestosHoy(x.id).length - 1;
      if (ps.length) return { hoy: ps.some(function (p) { return p.ESTADO === 'Programado' && (!p.ID_INSCRIPCION_LOCAL || !p.ID_INSCRIPCION_VISITANTE) && isFinite(num(p.PUESTO_LOCAL)); }), bloques: C.bloquesFase(ps) };
      if (x.comp.TIPO !== 'Liga' || !M.tabla(x.id).some(function (e) { return e.pj; })) return null;
      var bl = C.bloquesPuestos(n).map(function (b) {
        var xs = C.crucesBloque(b), semis = xs.filter(function (p) { return p.RONDA === 'Semifinal'; });
        xs.forEach(function (p) { p.ID_LIGA = x.id; p._semis = semis; });
        return { fase: b.fase, ps: xs };
      });
      return bl.length ? { hoy: true, bloques: bl } : null;
    };

    /* ---------- jugadoras y goles ---------- */
    M.jugadora = function (ij) { return jug[String(ij || '')] || null; };
    /** T1239 · El nombre público de una jugadora por su ID (J…); '' si aún no se ha leído o no lo tiene. */
    M.nombreDe = function (j) { var n = noms[String(j || '')]; return n ? propio(n.NOMBRE) : ''; };
    /** T1239 · Dónde jugaba una inscripción: su equipo de siempre, su temporada y su liga. enlace: su página se puede abrir. */
    M.inscripcion = function (id) {
      var e = M.equipo(id), c = e && (com[e.ID_COMPETICION] || com[(lig[e.ID_LIGA] || {}).ID_COMPETICION]), t = c && F('TEMPORADAS').filter(function (x) { return String(x.ID) === String(c.ID_TEMPORADA); })[0], l = e && M.liga(e.ID_LIGA);
      return t ? { club: M.club(id), nombre: M.nombre(id), temporada: String(t.ID), temporada_nombre: String(t.NOMBRE || t.ID), empieza: String(t.FECHA_INICIO || ''),
        liga: l ? l.nombre : M.nombreComp(c), deLiga: c.TIPO === 'Liga', enlace: !!l && !si(c.OCULTA_WEB) } : null;
    };
    M.nombreJugadora = function (ij) { var j = jug[String(ij || '')]; return j && noms[j.JUGADORA] ? propio(j.NOMBRE) : ''; };
    M.plantilla = function (id) { return C.plantilla(jug, id).filter(function (j) { return j.ACTIVA; }); };
    M.jugadoras = function () { return Object.keys(jug).map(function (k) { return jug[k]; }); };
    M.goles = function (p, id) { return C.golesEquipo(F('GOLES').filter(function (g) { return String(g.ID_PARTIDO) === String(p.ID); }), id); };
    M.goleadoras = function (ids) { return C.goleadoras(M.gole, ids); };
    M.resumen = function (ids) { return C.resumenGoles(F('LIGAS_RESUMEN'), ids); };
    /** Los goles de cada jugadora de un equipo: { inscripción: goles }. */
    M.golesDe = function (id) { var r = {}; M.gole.forEach(function (g) { if (String(g.ID_INSCRIPCION_EQUIPO) === String(id)) r[g.ID_INSCRIPCION_JUGADORA] = (r[g.ID_INSCRIPCION_JUGADORA] || 0) + (num(g.GOLES) || 0); }); return r; };
    M.minutos = function (p) { var l = lig[p.ID_LIGA] || {}, c = com[l.ID_COMPETICION] || {}; return num(l.MINUTOS_PARTIDO) || num(c.MINUTOS_PARTIDO) || 60; };
    return M;
  }

  /**
   * Equipos (de la temporada de ahora) y jugadoras cuyo nombre lleva lo escrito, sin tildes: los que empiezan así, primero.
   * T1257 · «Ana Compte» encuentra a «Ana C.»: salen todas las que se llaman así y cuyo apellido empieza igual, sin decir cuál es
   * (inicial: hay alguna que ha salido así). antes: las jugadoras se parecen más que los equipos y van primero. Si no sale nada,
   * «canas» encuentra CAÑAS (suelta).
   */
  function buscar(M, q) {
    var r = busca(M, q, false);
    return r.q && !r.equipos.length && !r.jugadoras.length ? busca(M, q, true) : r;
  }
  function busca(M, q, suelta) {
    var ll = function (t) { return llanoN(t, suelta); };
    q = ll(q).replace(/\s+/g, ' ').trim();
    if (!q) return { q: '', equipos: [], jugadoras: [], antes: false, inicial: false, suelta: false };
    var deAhora = {}, partesQ = q.split(' ');
    M.ligas.forEach(function (x) { x.ids.forEach(function (i) { deAhora[i] = 1; }); });
    var peso = function (t) { t = ll(t); return t.indexOf(q) === 0 ? 0 : t.indexOf(' ' + q) >= 0 ? 1 : t.indexOf(q) >= 0 ? 2 : 9; };
    /** El nombre entero y, del apellido, solo su inicial. */
    var porInicial = function (t) {
      var a = ll(t).split(' '), u = a.pop();
      return /^.\.$/.test(u) && a.length > 0 && partesQ.length > a.length && a.every(function (x, i) { return x === partesQ[i]; }) && partesQ[a.length].charAt(0) === u.charAt(0);
    };
    var ord = function (a, b) { return a.w - b.w || a.n.localeCompare(b.n, 'es'); };
    var es = M.equipos.filter(function (e) { return deAhora[e.ID_LIGA] && e.ESTADO !== 'Baja'; });
    var ok = {}, eqs = es.map(function (e) { ok[e.ID] = 1; return { id: String(e.ID), n: M.nombre(e.ID), w: Math.min(peso(e.NOMBRE_EQUIPO), peso(e.SELECCION || '') + (e.SELECCION ? 0 : 9)) }; }).filter(function (x) { return x.w < 9; }).sort(ord);
    // T1239 · Cada jugadora una vez, con sus equipos (el mismo en la Liga y en la Kopa es uno) y su dorsal en cada uno.
    var suya = {}, js = [], inicial = false;
    M.jugadoras().forEach(function (j) {
      var n = M.nombreJugadora(j.ID);
      if (!j.ACTIVA || !ok[j.EQUIPO] || !n) return;
      var w = peso(n), x = suya[j.JUGADORA];
      if (w >= 2) { if (!porInicial(n)) return; w = 1; inicial = true; }
      if (!x) js.push(x = suya[j.JUGADORA] = { id: String(j.JUGADORA), eqs: [], dorsales: [], n: n, w: w });
      if (!x.eqs.some(function (e) { return M.club(e) === M.club(j.EQUIPO); })) { x.eqs.push(String(j.EQUIPO)); x.dorsales.push(String(j.DORSAL || '')); }
    });
    js.sort(ord);
    return { q: q, equipos: eqs, jugadoras: js, antes: js.length > 0 && (!eqs.length || js[0].w < eqs[0].w), inicial: inicial, suelta: suelta };
  }
  /** Dónde está lo buscado en un nombre, para marcarlo: [desde, hasta], o null. */
  function trozo(t, r) {
    var l = llanoN(t, r.suelta), k = l.indexOf(r.q);
    return !r.q || k < 0 || l.length !== String(t).length ? null : [k, k + r.q.length];
  }

  /** La hora de Barcelona de un partido, en UTC («20270112T200000Z»). */
  function utc(fecha, hora, mas) {
    var a = String(fecha).split('-').map(Number), h = String(hora).split(':').map(Number), t = Date.UTC(a[0], a[1] - 1, a[2], h[0], h[1]);
    var ver = function (x) {
      var o = {}; new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(new Date(x)).forEach(function (p) { o[p.type] = +p.value; });
      return Date.UTC(o.year, o.month - 1, o.day, o.hour, o.minute) - x;
    };
    var r = t - ver(t - ver(t));
    return new Date(r + (mas || 0) * 60000).toISOString().replace(/[-:]|\.\d+/g, '');
  }
  /** Qué es, dónde y a qué hora: lo mismo en Google y en el archivo. El enlace y el aviso, porque un evento suelto no se mueve solo. */
  function evento(M, p, url) {
    var i = M.instalacion(p), l = M.liga(p.ID_LIGA);
    return { titulo: M.nombreLado(p, 'l') + ' - ' + M.nombreLado(p, 'v'), sitio: [M.campo(p), i && i.nombre, i && i.direccion].filter(Boolean).join(', '),
      texto: [[l && l.nombre, M.jornada(p)].filter(Boolean).join(', '), url ? M.L.eventoSuelto + ' ' + url : ''].filter(Boolean).join('\n'), de: utc(p.FECHA, p.HORA), a: utc(p.FECHA, p.HORA, M.minutos(p)) };
  }
  function google(M, p, url) {
    var e = evento(M, p, url), q = { action: 'TEMPLATE', text: e.titulo, dates: e.de + '/' + e.a, location: e.sitio, details: e.texto };
    return 'https://calendar.google.com/calendar/render?' + Object.keys(q).map(function (k) { return k + '=' + encodeURIComponent(q[k]); }).join('&');
  }
  function ics(M, ps, ahora, urlDe) {
    var e = function (s) { return String(s).replace(/([\\;,])/g, '\\$1').replace(/\r?\n/g, '\\n'); };
    var bytes = function (c) { var k = c.codePointAt(0); return k < 128 ? 1 : k < 2048 ? 2 : k < 65536 ? 3 : 4; };
    // Las líneas de un .ics no pasan de 75 bytes: se parten, sin partir una letra.
    var linea = function (s) { var out = '', n = 0; Array.from(s).forEach(function (c) { if (n + bytes(c) > 73) { out += '\r\n '; n = 1; } out += c; n += bytes(c); }); return out; };
    var sello = new Date(ahora || Date.now()).toISOString().replace(/[-:]|\.\d+/g, '');
    var ls = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Konamigas//Ligas//ES', 'CALSCALE:GREGORIAN'];
    ps.filter(function (p) { return p.FECHA && /^\d\d:\d\d/.test(String(p.HORA || '')); }).forEach(function (p) {
      var v = evento(M, p, urlDe && urlDe(p));
      ls.push('BEGIN:VEVENT', 'UID:' + p.ID + '@app.konamigas.com', 'DTSTAMP:' + sello, 'DTSTART:' + v.de, 'DTEND:' + v.a,
        'SUMMARY:' + e(v.titulo), 'LOCATION:' + e(v.sitio), 'DESCRIPTION:' + e(v.texto), 'END:VEVENT');
    });
    return ls.concat('END:VCALENDAR').map(linea).join('\r\n') + '\r\n';
  }

  var API = { crear: crear, buscar: buscar, trozo: trozo, propio: propio, ics: ics, google: google, di: di, ordinal: ordinal, llano: llano, num: num, si: si };
  if (typeof module !== 'undefined' && module.exports) { module.exports = API; return; }
  raiz.KN_DATOS = API;
})(typeof window !== 'undefined' ? window : null);
