/*
 * web/telas/resumen/resumen.js · T1152 · Mandarle al cliente las telas que le han gustado en la reunión (maqueta con el visto bueno de
 * Javi, 29/12/2026: https://claude.ai/artifact/P4iMyktkCqMeQdU76NW1Q4).
 *
 * La misma ventana en dos sitios:
 *   - En el Catálogo para marcas, tras «Guardar y acabar» (reunion-marta.js): TELAS_RESUMEN.abrir({ sala, … }).
 *   - En Hoy, «Mandárselas» en la tarea que deja la base al guardar (SEGUIMIENTO.ID_REUNION): la vista «resumen» de ACCIONES (Listado).
 * La app no manda nada: abre WhatsApp o el correo con el mensaje escrito y Marta lo envía. No sabe si llega a enviarlo.
 * El mensaje solo lleva el nombre de cada tela y el enlace a su ficha pública (el del QR). Nunca cuánto miró, metros, notas, proveedor,
 * coste ni precio: la base tampoco los da (reunion_mensaje, 20261229191500_resumen_reunion.sql).
 * Cómo lo deja Marta (a quién, qué telas, el texto) se guarda con la reunión, para seguir otro día.
 */
(function () {
  'use strict';

  var DIRECCION = 'https://tela.martacanela.com/'; // la de los QR (qr-telas.js): va en mensajes ya enviados, no se cambia
  var MESES = { es: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
    en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] };
  var ASUNTO = { es: 'Las telas que te han gustado', en: 'The fabrics you liked' };
  var FIN = { es: 'Si quieres verlas otra vez o tienes alguna duda, escríbeme.\nMarta Canela', en: 'If you would like to see them again or have any questions, just write to me.\nMarta Canela' };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function limpio(e) { return String((e && e.message) || e || '').replace(/^[A-Z_]+:\s*/, ''); }
  function vocab() { return (typeof module !== 'undefined' && module.exports ? require('../catalogo/idioma.js') : window.TELAS_IDIOMA || {}).EN || null; }

  /* ---------- las fechas («2026-12-29», sin horas) ---------- */

  function dia(iso) { var p = String(iso).slice(0, 10).split('-'); return new Date(Date.UTC(+p[0], p[1] - 1, +p[2])); }
  function sumar(iso, n) { var d = dia(iso); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  /** Cuándo fue la reunión, dicho hoy: «de hoy», «de ayer», «del 29 de diciembre» · «today», «yesterday», «on 29 December». */
  function cuando(fecha, hoy, l) {
    var n = Math.round((dia(hoy) - dia(fecha)) / 86400000), d = dia(fecha), m = MESES[l][d.getUTCMonth()];
    if (n <= 0) return l === 'en' ? 'today' : 'de hoy';
    if (n === 1) return l === 'en' ? 'yesterday' : 'de ayer';
    return l === 'en' ? 'on ' + d.getUTCDate() + ' ' + m : 'del ' + d.getUTCDate() + ' de ' + m;
  }
  /** Los días que se ofrecen para recordárselo: hoy, mañana y el lunes (si mañana ya es lunes, no se repite). */
  function dias(hoy) {
    var s = dia(hoy).getUTCDay(), l = (8 - s) % 7 || 7;
    return [{ texto: 'Hoy', fecha: hoy }, { texto: 'Mañana', fecha: sumar(hoy, 1) }].concat(l === 1 ? [] : [{ texto: l === 7 ? 'El lunes que viene' : 'El lunes', fecha: sumar(hoy, l) }]);
  }

  /* ---------- el mensaje ---------- */

  function minuscula(s) { return /^.[A-ZÁÉÍÓÚÑ]/.test(s) || /^(Jacobean|Greek)/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1); }
  /** «Flor de loto, azul índigo». En inglés, el color con el vocabulario del catálogo; si no se sabe decir, sin él. Sin nada, su código. */
  function nombre(t, l) {
    var n = String(t.nombre || '').trim(), c = String(t.color || '').trim(), E = l === 'en' && vocab();
    if (l === 'en') c = E && c && E.seColor(c) ? E.color(c) : '';
    if (!n) return c || t.id;
    return !c || c.toLowerCase() === n.toLowerCase() ? n : n + ', ' + minuscula(c);
  }
  function enlace(t, base) { return (base || DIRECCION) + '#' + t.id + '.' + t.letras; }
  function bloque(t, l, base) { return nombre(t, l) + '\n' + enlace(t, base); }
  function saludo(p, l) {
    var n = String((p && p.nombre) || '').trim().split(/\s+/)[0];
    return l === 'en' ? (n ? 'Hi ' + n + ',' : 'Hi,') : n ? 'Hola, ' + n + '.' : 'Hola.';
  }
  function entrada(m, l) {
    var c = cuando(m.fecha, m.hoy, l);
    return l === 'en' ? 'thank you for meeting ' + c + '. These are the fabrics you liked:' : 'Gracias por la reunión ' + c + '. Estas son las telas que te han gustado:';
  }
  /** El mensaje entero, sin tocar. telas: las que van, en orden. */
  function texto(m, p, telas, l, base) {
    return [saludo(p, l) + ' ' + entrada(m, l)].concat(telas.map(function (t) { return bloque(t, l, base); }), FIN[l]).join('\n\n');
  }
  /** La línea del enlace de una tela en el texto (o -1). */
  function linea(ls, t) { var re = '#' + t.id + '.' + t.letras; for (var i = 0; i < ls.length; i++) if (ls[i].indexOf(re) >= 0) return i; return -1; }
  /** Quita del texto solo esa tela: su enlace, el nombre de encima y el hueco. Lo demás que ha escrito Marta se queda. */
  function quitar(s, t) {
    var ls = String(s).split('\n'), i = linea(ls, t); if (i < 0) return s;
    var a = i, b = i + 1;
    if (a > 0 && ls[a - 1].trim() && !/https?:\/\//.test(ls[a - 1]) && a - 1 > 0) a--;
    while (b < ls.length && !ls[b].trim()) b++;
    ls.splice(a, b - a);
    return ls.join('\n');
  }
  /** Pone una tela en su sitio: detrás de la última anterior que esté en el texto; si no, delante de la siguiente; si no, tras el saludo. */
  function poner(s, t, telas, l, base) {
    var ls = String(s).split('\n'), n = telas.indexOf(t), nueva = bloque(t, l, base).split('\n'), i, k;
    if (linea(ls, t) >= 0) return s;
    for (k = n - 1; k >= 0; k--) if ((i = linea(ls, telas[k])) >= 0) { ls.splice.apply(ls, [i + 1, 0, ''].concat(nueva)); return ls.join('\n'); }
    for (k = n + 1; k < telas.length; k++) if ((i = linea(ls, telas[k])) >= 0) {
      if (i > 1 && ls[i - 1].trim()) i--;
      ls.splice.apply(ls, [i, 0].concat(nueva, '')); return ls.join('\n');
    }
    ls.splice.apply(ls, [1, 0, ''].concat(nueva)); return ls.join('\n');
  }
  function cambiar(s, antes, ahora) { var i = String(s).indexOf(antes); return i < 0 ? s : s.slice(0, i) + ahora + s.slice(i + antes.length); }

  /** Con quién se puede hablar: un «teléfono» sin números («Formulario en la web») no lo es. */
  function contactos(ps) {
    return (ps || []).map(function (p) {
      return Object.assign({}, p, { telefono: String(p.telefono || '').replace(/\D/g, '').length >= 6 ? p.telefono : '', correo: /@/.test(p.correo || '') ? p.correo : '' });
    }).filter(function (p) { return p.telefono || p.correo; });
  }
  /** «Lucía Ejemplo, propietaria (teléfono y correo)». */
  function decirPersona(p) {
    var c = [p.telefono ? 'teléfono' : '', p.correo ? 'correo' : ''].filter(Boolean);
    return (p.nombre || 'Contacto') + (p.cargo ? ', ' + p.cargo : '') + ' (' + (c.length === 1 ? 'solo ' : '') + c.join(' y ') + ')';
  }
  /** Adónde lleva WhatsApp: a su chat (sin prefijo, el de España) o, sin teléfono, a elegirlo. '' si la persona solo tiene correo. */
  function whatsapp(p, s) {
    var t = String((p && p.telefono) || '').trim(), n = t.replace(/\D/g, '').replace(/^00/, '');
    if (p && !n) return '';
    return 'https://wa.me/' + (n.length === 9 && t.charAt(0) !== '+' ? '34' + n : n) + '?text=' + encodeURIComponent(s);
  }
  function correo(p, s, l) {
    return 'mailto:' + encodeURIComponent((p && p.correo) || '').replace('%40', '@') + '?subject=' + encodeURIComponent(ASUNTO[l]) + '&body=' + encodeURIComponent(String(s).replace(/\r?\n/g, '\r\n'));
  }

  /**
   * Cómo se abre: lo que dejó Marta (m.mensaje) puesto al día o, si no hay, de cero. → { persona, idioma, fuera: { id: true }, textos: { es, en } }.
   * Al día: «de hoy» pasa a decir su fecha, y una tela que no estaba (la marcó sin conexión y ha llegado después) entra.
   */
  function empezar(m, base) {
    m.personas = contactos(m.personas);
    var g = m.mensaje || {}, ps = m.personas, e = { idioma: g.idioma === 'en' || g.idioma === 'es' ? g.idioma : m.idioma === 'en' ? 'en' : 'es', fuera: {}, textos: {} };
    var p = ps.filter(function (x) { return x.id === g.persona; })[0] || ps.filter(function (x) { return x.telefono; })[0] || ps[0] || null;
    e.persona = p ? p.id : '';
    (g.fuera || []).forEach(function (id) { if (m.telas.some(function (t) { return t.id === id; })) e.fuera[id] = true; });
    var van = m.telas.filter(function (t) { return !e.fuera[t.id]; });
    ['es', 'en'].forEach(function (l) {
      var s = g.textos && typeof g.textos[l] === 'string' ? g.textos[l] : '';
      if (!s.trim()) { e.textos[l] = texto(m, p, van, l, base); return; }
      if (g.dia) s = cambiar(s, entrada({ fecha: m.fecha, hoy: g.dia }, l), entrada(m, l));
      if (g.persona !== e.persona) s = cambiar(s, g.saludo && g.saludo[l] || '\u0000', saludo(p, l));
      van.forEach(function (t) { if ((g.vistas || []).indexOf(t.id) < 0) s = poner(s, t, m.telas, l, base); });
      e.textos[l] = s;
    });
    return e;
  }

  var calculos = { DIRECCION: DIRECCION, cuando: cuando, dias: dias, nombre: nombre, enlace: enlace, texto: texto, quitar: quitar, poner: poner, saludo: saludo, decirPersona: decirPersona, whatsapp: whatsapp, correo: correo, contactos: contactos, empezar: empezar };
  if (typeof document === 'undefined') { module.exports = calculos; return; }

  /* ======================= la ventana ======================= */

  var SRC = (document.currentScript && document.currentScript.src) || location.href;
  // En DEV y en local los enlaces llevan a la ficha de ahí, como los QR.
  function base() { return (window.UG || {}).entorno === 'prod' ? DIRECCION : new URL('../plataforma/tela/', SRC.replace(/[?#].*$/, '')).href; }

  var CSS = 'dialog.rs-d{border:0;border-radius:12px;padding:24px;box-sizing:border-box;width:min(600px,calc(100vw - 24px));max-width:none;max-height:calc(100dvh - 24px);overflow-y:auto;background:var(--color-superficie);color:var(--color-texto);font:400 16px/1.5 var(--fuente-texto)}' +
    '.rs-d *{box-sizing:border-box;min-width:0}.rs-d::backdrop{background:rgba(28,27,24,.45)}.rs-d h2{font:400 28px/1.12 var(--fuente-display);margin:0}.rs-d p{margin:0}.rs-d [hidden]{display:none!important}' +
    '.rs-n{color:#5A564E;font-size:14px}.rs-d .rs-q{display:block;font-size:14px;font-weight:600;color:#5A564E;margin:20px 0 6px}' +
    '.rs-d select,.rs-d textarea{font:inherit;color:inherit;width:100%;border:1px solid #D5D2C8;border-radius:6px;background:var(--color-superficie)}.rs-d select{min-height:44px;padding:0 10px;text-overflow:ellipsis}' +
    '.rs-d textarea{display:block;min-height:300px;padding:12px;resize:vertical;overflow-wrap:anywhere}' +
    '.rs-t{display:grid;grid-template-columns:22px 44px minmax(0,1fr);gap:12px;align-items:center;padding:8px 0;border-top:1px solid #E3E1DA;cursor:pointer;overflow-wrap:anywhere}.rs-t input{width:20px;height:20px;margin:0;accent-color:var(--color-accion)}' +
    '.rs-t img,.rs-t i{width:44px;height:44px;border-radius:6px;display:block;object-fit:cover;background:#F1F0EB}.rs-t:has(input:not(:checked)) span{color:#5A564E}' +
    '.rs-f{display:flex;justify-content:space-between;align-items:end;gap:12px}.rs-seg{display:flex;gap:4px}.rs-seg button{font:inherit;border:0;background:none;min-width:44px;min-height:44px;color:#5A564E;cursor:pointer}.rs-seg [aria-pressed=true]{color:var(--color-texto);font-weight:600;text-decoration:underline;text-underline-offset:5px}' +
    '.rs-bs{display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end;align-items:center;margin-top:20px}.rs-b{font:inherit;min-height:44px;padding:8px 16px;border:1px solid #D5D2C8;border-radius:6px;background:var(--color-superficie);color:var(--color-texto);cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;justify-content:center}' +
    '.rs-b.rs-ac{background:var(--color-accion);border-color:var(--color-accion);color:var(--color-sobre-accion);font-weight:600}.rs-b.rs-te{border-color:transparent;background:none;color:#5A564E;text-decoration:underline;padding:8px 4px}.rs-bs>.rs-te{margin-right:auto}.rs-b[aria-disabled=true]{opacity:.5;cursor:default}' +
    '.rs-cu{background:#F1F0EB;border-radius:8px;padding:12px;margin-top:16px}.rs-d .rs-cu .rs-q{margin:0 0 8px}.rs-cu div{display:flex;flex-wrap:wrap;gap:6px}.rs-cu .rs-te{margin-left:8px}' +
    '.rs-d :focus-visible,.rs-av :focus-visible{outline:2px solid var(--color-principal-oscuro);outline-offset:2px}' +
    '.rs-av{position:fixed;z-index:60;left:50%;bottom:24px;transform:translateX(-50%);width:max-content;max-width:calc(100vw - 32px);display:flex;align-items:center;gap:16px;background:var(--color-texto);color:var(--color-fondo);border-radius:6px;padding:6px 16px;font:400 15px/1.4 var(--fuente-texto);min-height:44px}.rs-av button{font:inherit;font-weight:600;color:inherit;background:none;border:0;min-height:44px;text-decoration:underline;cursor:pointer}' +
    '@media(max-width:560px){dialog.rs-d{padding:18px 16px}.rs-bs .rs-b{flex:1 1 auto}.rs-bs>.rs-te{flex-basis:100%;order:3;margin:0}}';
  function estilos() {
    if (document.getElementById('rs-css')) return;
    var st = document.createElement('style'); st.id = 'rs-css'; st.textContent = CSS; document.head.appendChild(st);
  }
  /** El aviso de abajo, con «Deshacer», donde la página no tiene uno (el Catálogo para marcas). */
  function avisoCon(frase, deshacer) {
    var v = document.querySelector('.rs-av'); if (v) v.remove();
    v = document.createElement('div'); v.className = 'rs-av'; v.setAttribute('role', 'status');
    v.innerHTML = '<span>' + esc(frase) + '</span>' + (deshacer ? '<button type="button">Deshacer</button>' : '');
    document.body.appendChild(v);
    var t = setTimeout(function () { v.remove(); }, 8000);
    if (deshacer) v.querySelector('button').addEventListener('click', function () { clearTimeout(t); v.remove(); deshacer(); });
  }
  function mini(u) { return /\/storage\/v1\/object\/public\//.test(u) ? u.replace(/-g\.(\w+)$/, '-m.$1') : u; }

  /**
   * o: { sala, llamar(fn, args) → promesa, arriba (la línea de encima del título), aviso(frase), deshacible(frase, fn),
   *      tarea(que, dia, antes) → promesa: cierra, pasa o quita la tarea; sin él, lo hace la base (reunion_mensaje_guardar),
   *      alSalir: lo que se dice si cierra sin elegir,
   *      hecho(ms): T1174 · cerrada y guardado lo suyo; ms, lo que dura el aviso que deja (8 s si lleva «Deshacer») }. → una promesa: false si no hay ninguna tela que mandar.
   */
  function abrir(o) {
    return o.llamar('reunion_mensaje', { la_sala: o.sala }).then(function (m) {
      if (!m || !m.telas.length) return false;
      ventana(m, o); return true;
    });
  }
  function ventana(m, o) {
    estilos();
    var B = base(), e = empezar(m, B), d = document.createElement('dialog'), hecho = false, tocado = false, sin = !m.personas.length; // empezar() deja solo las personas con contacto
    var q = function (s) { return d.querySelector(s); };
    var deshacible = o.deshacible || avisoCon, aviso = o.aviso || function (t) { avisoCon(t); };
    function persona() { return m.personas.filter(function (p) { return p.id === e.persona; })[0] || null; }
    function borrador() {
      var p = persona();
      return { persona: e.persona, idioma: e.idioma, fuera: Object.keys(e.fuera), vistas: m.telas.map(function (t) { return t.id; }), textos: e.textos, dia: m.hoy, saludo: { es: saludo(p, 'es'), en: saludo(p, 'en') } };
    }
    /** Guarda el mensaje y lo que pasa con su tarea. */
    function guardar(que, dia) {
      if (!o.tarea) return o.llamar('reunion_mensaje_guardar', { la_sala: o.sala, el_mensaje: borrador(), que: que || null, dia: dia || null });
      var g = o.llamar('reunion_mensaje_guardar', { la_sala: o.sala, el_mensaje: borrador(), que: null, dia: null });
      if (!que) return g;
      g.catch(function () { /* sin su texto, la tarea se cierra igual */ });
      return o.tarea(que, dia);
    }
    d.className = 'rs-d'; d.setAttribute('aria-labelledby', 'rs-t');
    d.innerHTML = (o.arriba ? '<p class="rs-n">' + esc(o.arriba) + '</p>' : '') + '<h2 id="rs-t" tabindex="-1">Mandarle las telas que le han gustado</h2>' +
      (sin ? '<p class="rs-n" style="margin-top:14px">' + esc(m.marca) + ' no tiene teléfono ni correo en su ficha. En WhatsApp eliges tú el chat; en el correo, la dirección.</p>'
        : '<label class="rs-q" for="rs-para">Para</label><select id="rs-para">' + m.personas.map(function (p) { return '<option value="' + esc(p.id) + '"' + (p.id === e.persona ? ' selected' : '') + '>' + esc(decirPersona(p)) + '</option>'; }).join('') + '</select>') +
      '<p class="rs-q">Telas</p><div role="group" aria-label="Telas">' + m.telas.map(function (t) {
        return '<label class="rs-t"><input type="checkbox" value="' + esc(t.id) + '"' + (e.fuera[t.id] ? '' : ' checked') + '>' + (t.foto ? '<img src="' + esc(mini(t.foto)) + '" alt="" referrerpolicy="no-referrer">' : '<i></i>') + '<span>' + esc(nombre(t, 'es')) + '</span></label>';
      }).join('') + '</div>' +
      '<div class="rs-f"><label class="rs-q" for="rs-m">Mensaje</label><div class="rs-seg" role="group" aria-label="Idioma del mensaje"><button type="button" data-l="es" aria-label="Español">ES</button><button type="button" data-l="en" aria-label="Inglés">EN</button></div></div>' +
      '<textarea id="rs-m" maxlength="12000"></textarea>' +
      '<div class="rs-bs"><button type="button" class="rs-b rs-te" data-no aria-expanded="false">Ahora no</button><a class="rs-b" data-por="correo">Correo</a><a class="rs-b" data-por="whatsapp" target="_blank" rel="noopener noreferrer">WhatsApp</a></div>' +
      '<div class="rs-cu" hidden><p class="rs-q">¿Cuándo te lo recuerdo?</p><div>' + dias(m.hoy).map(function (x) { return '<button type="button" class="rs-b" data-dia="' + x.fecha + '">' + x.texto + '</button>'; }).join('') +
      '<button type="button" class="rs-b rs-te" data-nunca>No hace falta</button></div></div>';
    /** Los dos botones, según a quién y con qué telas; el texto, si ha cambiado por otra cosa que no sea escribirlo. */
    function pintar(conTexto) {
      var p = persona(), s = e.textos[e.idioma], van = m.telas.some(function (t) { return !e.fuera[t.id]; }), solo = !!(p && !p.telefono);
      if (conTexto) q('#rs-m').value = s;
      q('#rs-m').lang = e.idioma;
      [].forEach.call(d.querySelectorAll('[data-l]'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-l') === e.idioma)); });
      [['whatsapp', van ? whatsapp(p, s) : '', !solo], ['correo', van ? correo(p, s, e.idioma) : '', solo]].forEach(function (x) {
        var a = q('[data-por=' + x[0] + ']');
        a.classList.toggle('rs-ac', x[2]);
        if (x[1]) { a.href = x[1]; a.removeAttribute('aria-disabled'); a.removeAttribute('role'); } else { a.removeAttribute('href'); a.setAttribute('aria-disabled', 'true'); a.setAttribute('role', 'link'); }
      });
    }
    d.addEventListener('input', function (ev) { if (ev.target.id === 'rs-m') { tocado = true; e.textos[e.idioma] = ev.target.value; pintar(); } });
    d.addEventListener('change', function (ev) {
      var i = ev.target;
      if (i.id === 'rs-para') {
        var antes = persona(); e.persona = i.value; tocado = true;
        ['es', 'en'].forEach(function (l) { e.textos[l] = cambiar(e.textos[l], saludo(antes, l), saludo(persona(), l)); });
        pintar(true);
      } else if (i.type === 'checkbox') {
        var t = m.telas.filter(function (x) { return x.id === i.value; })[0]; tocado = true;
        if (i.checked) delete e.fuera[t.id]; else e.fuera[t.id] = true;
        ['es', 'en'].forEach(function (l) { e.textos[l] = i.checked ? poner(e.textos[l], t, m.telas, l, B) : quitar(e.textos[l], t); });
        pintar(true);
      }
    });
    d.addEventListener('click', function (ev) {
      var b = ev.target.closest('button,a'); if (!b) return;
      if (b.hasAttribute('data-l')) { e.idioma = b.getAttribute('data-l'); tocado = true; return pintar(true); }
      if (b.hasAttribute('data-no')) { var c = q('.rs-cu'); c.hidden = !c.hidden; b.setAttribute('aria-expanded', String(!c.hidden)); if (!c.hidden) { c.scrollIntoView({ block: 'nearest' }); c.querySelector('button').focus({ preventScroll: true }); } return; }
      if (b.hasAttribute('data-por')) {
        if (!b.href) return;
        var por = b.getAttribute('data-por') === 'correo' ? 'el correo' : 'WhatsApp';
        return salir('mandado', null, 'Se abre ' + por + ' con el mensaje: falta que lo envíes. La tarea queda hecha.');
      }
      if (b.hasAttribute('data-dia')) return salir('luego', b.getAttribute('data-dia'), 'Te lo recuerdo ' + b.textContent.charAt(0).toLowerCase() + b.textContent.slice(1) + (b.textContent === 'Hoy' ? '.' : ', en Hoy.'));
      if (b.hasAttribute('data-nunca')) return salir('no', null, 'De acuerdo: no te lo recuerdo.');
    });
    function acabar(ms) { if (o.hecho) o.hecho(ms); }
    function salir(que, cual, frase) {
      if (hecho) return; hecho = true;
      // El enlace se abre con este mismo clic: la ventana se cierra después.
      setTimeout(function () { d.close(); }, 0);
      Promise.resolve().then(function () { return guardar(que, cual); }).then(function (volver) {
        if (que === 'luego') { aviso(frase); return acabar(2500); }
        acabar(8000);
        deshacible(frase, function () {
          var p = typeof volver === 'function' ? volver() : guardar('luego', sumar(m.hoy, 1));
          return Promise.resolve(p).then(function () { if (!o.tarea) aviso('Deshecho: sale en Hoy mañana.'); }, function (x) { aviso('No se ha podido deshacer: ' + limpio(x)); });
        });
      }, function (x) { aviso('La tarea sigue en Hoy: no se ha podido cambiar. ' + limpio(x)); });
    }
    d.addEventListener('close', function () {
      d.remove();
      if (hecho) return; hecho = true;
      if (o.alSalir) aviso(o.alSalir);
      if (!tocado) return acabar(2500);
      guardar().then(function () { acabar(2500); }, function () { aviso('Lo que has cambiado en el mensaje no se ha podido guardar.'); });
    });
    document.body.appendChild(d);
    pintar(true);
    d.showModal(); d.scrollTop = 0;
    q('#rs-t').focus({ preventScroll: true });
  }

  /** «Mandárselas», desde Hoy. La tarea se cambia aquí con la capa de tablas: la lista la ve al momento. */
  function desdeHoy(c) {
    var id = c.crudo.ID || c.fila.ID, T = c.tablas;
    function estado(n) { var e = (T.filas('ESTADOS_TAREA') || []).filter(function (x) { return x.NOMBRE === n; })[0]; if (!e) throw new Error('No está el estado «' + n + '».'); return e.ID; }
    var hoy = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    return abrir({
      sala: c.crudo.ID_REUNION, llamar: function (fn, a) { return c.llamar(fn, [a]); }, aviso: c.aviso, deshacible: c.deshacible,
      tarea: function (que, dia) {
        var f = T.fila(c.tabla, id) || c.crudo, antes = { ID_ESTADO: f.ID_ESTADO, FECHA: f.FECHA || '' };
        var pone = que === 'mandado' ? { ID_ESTADO: estado('Hecha'), FECHA: hoy } : que === 'no' ? { ID_ESTADO: estado('Descartada') } : { FECHA: dia };
        return Promise.resolve(T.actualizar(c.tabla, id, pone)).then(function () { c.repintar(); return function () { return Promise.resolve(T.actualizar(c.tabla, id, antes)).then(function () { c.repintar(); }); }; });
      }
    }).then(function (hay) { if (!hay) c.aviso('Ya no queda ninguna tela que mandarle: las que le gustaron no están en la colección.'); });
  }

  window.TELAS_RESUMEN = { abrir: abrir, calculos: calculos };
  window.NUCLEO_VISTAS = window.NUCLEO_VISTAS || {};
  window.NUCLEO_VISTAS.resumen = desdeHoy;
  window.NUCLEO_VISTAS.resumen.calculos = calculos;
})();
