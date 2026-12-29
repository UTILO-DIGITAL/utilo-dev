
  /* ---------- T0621 · el historial de la ficha: quién cambió qué y cuándo ----------
   * Sale de la base (historial_fila, si la iniciativa lo tiene: config._hay.historial_fila) o, sobre un Sheet, de la columna LOG
   * de la fila. Las dos se pasan a las mismas entradas, de la más nueva a la más vieja:
   *   { cuando: 'aaaa-mm-ddThh:mm' (o el instante de la base), quien, sistema, alta, cambios: [[COLUMNA, antes, después]], texto }
   * y la ficha enseña solo lo que se ve en ella, con el nombre de cada campo y cada valor como en la ficha. */

  /** Un valor de la base (jsonb: texto, número, sí/no) como texto. */
  function histValor(v) { return v === null || v === undefined ? '' : (typeof v === 'object' ? JSON.stringify(v) : String(v)); }
  /**
   * El LOG de una fila («dd/MM/yyyy HH:mm · persona · qué», una línea por cambio, la última abajo). «qué» es «Alta», «COL:
   * antes → después; COL2: …» (con algo delante, «(Claude) · …») o un texto libre; «—» es vacío.
   */
  function historialDeLog(log) {
    var out = [];
    String(log || '').split('\n').forEach(function (l) {
      var m = /^(\d{2})\/(\d{2})\/(\d{4})\s+(\d{1,2}):(\d{2})\s+·\s+(.+?)\s+·\s+(.*)$/.exec(l.trim());
      if (!m) return;
      var e = { cuando: m[3] + '-' + m[2] + '-' + m[1] + 'T' + dos(+m[4]) + ':' + m[5], quien: m[6].trim(), sistema: false, alta: false, cambios: [], texto: '' };
      var que = m[7].trim(), resto = [];
      if (/^alta$/i.test(que)) e.alta = true;
      else que.split(/;\s*/).forEach(function (p) {
        var c = /^(?:.*?\s·\s)?([A-Z][A-Z0-9_]*):\s*(.*?)\s*→\s*(.*)$/.exec(p.trim());
        if (c) e.cambios.push([c[1], c[2] === '—' ? '' : c[2], c[3] === '—' ? '' : c[3]]); else if (p.trim()) resto.push(p.trim());
      });
      e.texto = resto.join('; ');
      out.push(e);
    });
    return out.reverse();
  }
  /** Lo que da historial_fila (del más nuevo al más viejo: { cuando, que, quien, sistema, antes, despues }), como entradas. */
  function historialDeBase(filas) {
    // T1127: un código que se vuelve a usar (la marca M-033, borrada, y otra M-033) no trae lo de la anterior: hasta su alta.
    var fs = lista(filas), alta = fs.map(function (r) { return r.que; }).indexOf('Alta');
    return (alta < 0 ? fs : fs.slice(0, alta + 1)).map(function (r) {
      var a = r.antes || {}, d = r.despues || {};
      var e = { cuando: String(r.cuando || ''), quien: String(r.quien || ''), sistema: !!r.sistema, alta: r.que === 'Alta', cambios: [], texto: '' };
      if (r.que === 'Cambio') Object.keys(d).concat(Object.keys(a).filter(function (k) { return !(k in d); })).forEach(function (k) {
        e.cambios.push([k.toUpperCase(), histValor(a[k]), histValor(d[k])]);
      });
      return e;
    });
  }
  /** Un instante del historial como fecha de aquí: con zona (la base), tal cual; sin ella (el LOG), es la hora de aquí. */
  function histFecha(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})/.exec(String(s || ''));
    if (!m) return null;
    if (/(Z|[+-]\d{2}(:?\d{2})?)$/.test(String(s).trim())) { var d = new Date(String(s).trim().replace(' ', 'T')); return isNaN(d) ? null : d; }
    return new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
  }
  /** Cuándo, en dos partes: { dia: «Hoy», «Ayer», «Sáb 19/12» (de otro año, «19/12/2025»), hora: «10:12» }. ahora: Date. */
  function cuandoHistorial(s, ahora) {
    var d = histFecha(s);
    if (!d) return { dia: '', hora: '' };
    var h = ahora || new Date(), cero = function (x) { return new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime(); };
    var dias = Math.round((cero(h) - cero(d)) / DIA), hora = dos(d.getHours()) + ':' + dos(d.getMinutes());
    if (dias === 0) return { dia: 'Hoy', hora: hora };
    if (dias === 1) return { dia: 'Ayer', hora: hora };
    if (d.getFullYear() !== h.getFullYear()) return { dia: dos(d.getDate()) + '/' + dos(d.getMonth() + 1) + '/' + d.getFullYear(), hora: hora };
    var sem = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'][d.getDay()];
    return { dia: sem + ' ' + dos(d.getDate()) + '/' + dos(d.getMonth() + 1), hora: hora };
  }
  /**
   * Las líneas del historial como se enseñan, de la más nueva a la más vieja. Solo lo que se ve en la ficha: cols, las
   * columnas que enseña (lo demás, el LOG, lo de otras vistas, lo que no ve su perfil, no sale); tituloDe(c), su nombre
   * («Primer contacto por»); val(c, v, deAntes), un valor de esa columna como en la ficha (el nombre de una referencia, la fecha, el
   * importe). Un cambio de lo que no se ve no deja línea; un alta, sí («La añadió»). Lo que hizo el sistema sale sin quién.
   * → [{ dia, hora, quien, alta, cambios: [{ titulo, antes, despues }], texto }]
   */
  function lineasHistorial(entradas, cols, tituloDe, val, ahora) {
    var ver = {};
    lista(cols).forEach(function (c) { ver[c] = true; });
    var out = [];
    lista(entradas).forEach(function (e) {
      var cs = e.cambios.filter(function (x) { return ver[x[0]]; }).map(function (x) {
        return { titulo: tituloDe(x[0]), antes: vacio(x[1]) ? '' : val(x[0], x[1], true), despues: vacio(x[2]) ? '' : val(x[0], x[2]) };
      }).filter(function (x) { return x.antes !== x.despues; });
      if (!e.alta && !cs.length && !e.texto) return;
      // El LOG puede traer un texto libre con nombres de columna (una carga, Claude): sale tal cual solo si no hay nada más.
      var c = cuandoHistorial(e.cuando, ahora);
      out.push({ dia: c.dia, hora: c.hora, quien: e.sistema || /^(sistema|motor)$/i.test(e.quien) ? '' : e.quien, alta: !!e.alta, cambios: cs, texto: cs.length || e.alta ? '' : e.texto });
    });
    return out;
  }
  /** Cuántas líneas enseña la ficha antes de «Ver los N cambios». */
  var HIST_VISIBLES = 3;
