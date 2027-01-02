        var form = vent.querySelector('#li-form');
        // T1003: un botón con «vista» carga su JS (una vez) y le pasa la fila; la vista pinta encima y se cierra sola.
        [].forEach.call(vent.querySelectorAll('[data-vista]'), function (b) {
          b.addEventListener('click', function () {
            var x = acc[+b.getAttribute('data-vista')];
            if (!x || b.disabled) return;
            b.disabled = true;
            abrirVista(x, a, f, crudo).then(function () { b.disabled = false; }, function (e) { b.disabled = false; ctx.aviso('No se ha podido abrir: ' + ((e && e.message) || e)); });
          });
        });
        // T0788: una vista con «dentro» se pinta en su sitio de la ficha; si no carga, la ficha sigue igual sin ella.
        [].forEach.call(vent.querySelectorAll('[data-dentro]'), function (sitio) {
          var x = acc[+sitio.getAttribute('data-dentro')], ft = filasTarjeta[sitio.getAttribute('data-tarjeta')];
          cargarVista(x).then(function (fn) {
            if (!sitio.isConnected || typeof fn.dentro !== 'function') return;
            var o = ctxVista(x, a, f, crudo);
            if (ft) o.tarjeta = ft.__crudo || ft; // T1090
            sitio.hidden = fn.dentro(sitio, o) === false;
          }, function () { /* la ficha sale sin esa vista */ });
        });
        [].forEach.call(vent.querySelectorAll('[data-accion]'), function (b) {
          b.addEventListener('click', function () {
            var x = acc[+b.getAttribute('data-accion')], cambios = {};
            Object.keys(x.poner || {}).forEach(function (c) { var cp = campo(a, c), v = x.poner[c]; cambios[c] = cp.ids && v in cp.ids ? cp.ids[v] : v; });
            cerrarVentana();
            Promise.resolve(T.actualizar(a.tabla, id, cambios)).then(function () { ctx.aviso(x.hecho || 'Hecho.'); }, function (e) { ctx.aviso('No se ha cambiado: ' + ((e && e.message) || e)); });
          });
        });
        /* T0689 · La ficha guarda sola: cada campo, al cambiarlo (un desplegable o una fecha, al momento; un texto, al salir de él
         * o tras 1,5 s sin escribir), con «Guardando…» y «Guardado» a su lado y el aviso con «Deshacer». Lo que no vale (algo
         * que aquí no se guarda, una obligatoria vacía) se dice al lado y no se guarda; si falla al guardar, vuelve a como estaba. */
        var actual = solo ? mezclar(crudoEd, {}) : null;
        /** T0651 · El dato leído de c (si no está abierto) o el campo abierto. */
        function datoDe(c) { return [].filter.call(vent.querySelectorAll('[data-tocar]'), function (x) { return x.getAttribute('data-tocar') === c; })[0] || null; }
        function entradaDe(c) { return [].filter.call(vent.querySelectorAll('[data-c]'), function (x) { return x.getAttribute('data-c') === c; })[0] || null; }
        // T0651: lo que se edita tocando está en el formulario y, el nombre, en el título (fuera de él): los dos escuchan igual.
        var cabF = vent.querySelector('.li-ficha-cab'), zonas = nomTit && cabF ? [form, cabF] : [form];
        function en(tipo, fn) { zonas.forEach(function (z) { z.addEventListener(tipo, fn); }); }
        /* T1127 · Lo escrito no se pierde ni se pisa. «visto»: lo que esta ficha sabe que hay en el servidor de cada campo; si al ir
         * a guardar hay otra cosa, lo ha cambiado otra persona y se pregunta. «volando»: los que se están guardando. */
        var visto = solo ? mezclar(crudoEd, {}) : {}, volando = {}, otroDice = {};
        function como(v) { return vacio(v) ? '' : String(v); }
        function destino(c) { return esRuta(c) ? destinoDe(a, D, c, crudo) : { tabla: a.tabla, id: id, columna: c }; }
        function enServidor(c) { var d = destino(c), x = d && T.fila && T.fila(d.tabla, d.id); return x ? x[d.columna] : visto[c]; }
        function claveSin(c) { return a.tabla + '|' + id + '|' + c; }
        function olvidaSin(c) { delete porGuardar[claveSin(c)]; delete porGuardar['otro|' + claveSin(c)]; }
        function esTexto(i) { return !!i && (i.tagName === 'TEXTAREA' || (i.tagName === 'INPUT' && i.type !== 'date')); }
        /** El hueco de un campo (abierto, en «Sin rellenar» o siempre a la vista). */
        function cajaDe(i) { return i.closest('.u-campo') || i.parentNode; }
        function nota(i, html) {
          var u = cajaDe(i), n = u.querySelector('[data-aviso-campo]');
          if (!html) { if (n) n.remove(); return null; }
          if (!n) { n = document.createElement('div'); n.setAttribute('data-aviso-campo', ''); n.setAttribute('role', 'alert'); n.className = 'u-nota'; u.appendChild(n); }
          n.innerHTML = html; return n;
        }
        /** Un campo de texto cuyo guardado ha fallado: se queda (o se vuelve a abrir, sin quitar el foco a nadie) con lo escrito. */
        function conservar(c, esc) {
          porGuardar[claveSin(c)] = esc;
          var i = entradaDe(c);
          if (!i && datoDe(c)) i = abrirDato(c, esc);
          if (!i) return;
          var hu = i.closest('[data-hueco]');
          if (hu && hu.hidden) { hu.hidden = false; var rl = vent.querySelector('[data-rellenar="' + c + '"]'); if (rl) rl.remove(); }
          if (otroDice[c] !== undefined) { preguntar(i, c); return; }
          marcaCampo(i, '');
          nota(i, 'No se ha guardado. Lo que has escrito sigue aquí. <button type="button" class="u-btn u-btn-texto" data-otra-vez>Guardar otra vez</button>')
            .querySelector('[data-otra-vez]').addEventListener('click', function () { reintentar(i, c); });
        }
        function reintentar(i, c) { nota(i, ''); if (i.closest('[data-abierto]')) cerrarDato(c); else guardarCampo(i); }
        /** Otra persona ha cambiado lo mismo: se enseña lo suyo y se elige; mientras, no se guarda nada. */
        function preguntar(i, c) {
          marcaCampo(i, '');
          var suyo = otroDice[c], n = nota(i, 'Otra persona lo ha cambiado mientras escribías: ' + (vacio(suyo) ? 'lo ha dejado vacío.' : '«' + texto(textoCorto(verTexto(campo(a, c), filaCon(c, suyo), VAL, PROHIB), 200)) + '»') +
            '<div class="n-botones"><button type="button" class="u-btn" data-lo-mio>Guardar lo mío</button><button type="button" class="u-btn u-btn-texto" data-lo-suyo>Dejar lo suyo</button></div>');
          n.querySelector('[data-lo-mio]').addEventListener('click', function () { visto[c] = enServidor(c); actual[c] = visto[c]; delete otroDice[c]; reintentar(i, c); });
          n.querySelector('[data-lo-suyo]').addEventListener('click', function () {
            G.olvidar(c); delete otroDice[c]; olvidaSin(c);
            visto[c] = actual[c] = enServidor(c); nota(i, '');
            if (i.closest('[data-abierto]')) pintarDato(c); else ponerValor(c, actual[c]);
          });
          if (n.scrollIntoView) n.scrollIntoView({ block: 'nearest' });
        }
        function marcaCampo(i, txt, mal) {
          var c = i.getAttribute && i.getAttribute('data-c'), d = c ? datoDe(c) : null;
          var u = d || (vent.contains(i) ? i.closest('.u-campo') || i.parentNode : null);
          if (!u) return;
          var sp = u.querySelector('.li-guardado');
          if (!sp) { sp = document.createElement('span'); sp.className = 'li-guardado'; sp.setAttribute('aria-live', 'polite'); u.appendChild(sp); }
          sp.textContent = txt; sp.classList.toggle('li-guardado-mal', !!mal); sp.classList.toggle('li-guardado-ok', txt === 'Guardado');
        }
        function ponerInicial(i, v) {
          if (i.tagName === 'SELECT') [].forEach.call(i.options, function (o) { o.defaultSelected = o.value === String(v); });
          else i.defaultValue = String(v);
        }
        function ponerValor(c, v) {
          var i = entradaDe(c);
          if (!i) { if (datoDe(c)) pintarDato(c); return; } // T0651: leído como texto, se vuelve a pintar con lo de ahora
          i.value = vacio(v) ? '' : String(v); ponerInicial(i, i.value);
          if (i.hasAttribute('data-pil')) i.dispatchEvent(new Event('change')); // su color
          if (i.hasAttribute('data-dos')) pintarDos(i); // T0746: sus dos botones
        }
        /** T0651 · Lo de ahora de c, como se ve (el nombre de lo que apunta a otra tabla), para pintarlo leído. */
        function filaAhora(c) { return filaCon(c, actual[c]); }
        function filaCon(c, v) {
          var cp = campo(a, c), r = mezclar(f, {});
          if (cp.ids) { var n = Object.keys(cp.ids).filter(function (k) { return String(cp.ids[k]) === String(v); })[0]; r[c] = n !== undefined ? n : v; }
          else r[c] = v;
          return r;
        }
        function pintarDato(c) {
          var d = datoDe(c) || (entradaDe(c) && entradaDe(c).closest('[data-abierto]')); if (!d) return;
          var g = d.querySelector('.li-guardado'), t = document.createElement('div');
          t.innerHTML = datoTocar(a, c, filaAhora(c), cli);
          var n = t.firstChild;
          if (g && g.textContent) { var g2 = n.querySelector('.li-guardado'); g2.textContent = g.textContent; g2.className = g.className; }
          d.parentNode.replaceChild(n, d);
          return n;
        }
        /** T1127 · El cursor, detrás de lo escrito: seleccionado entero, la primera tecla borraría unas notas de una página. */
        function alFinal(i) { if (i.tagName !== 'SELECT' && i.type !== 'date') { try { i.setSelectionRange(i.value.length, i.value.length); } catch (e) { /* ese campo no lo admite: solo es comodidad */ } } }
        /** T1082 · Un desplegable de los de elegir.js, con su lista ya abierta (de un toque). false: no es de esos (o no está la pieza). */
        function abrirLista(i) {
          if (!i.hasAttribute('data-elegir') || !window.UElegir || !window.UElegir.abrir) return false;
          window.UElegir.abrir(i);
          return true;
        }
        /** T0651 · Tocar un dato: su campo en su sitio, con lo de ahora; uno de una ruta dice dónde se guarda. Al salir, se guarda y se vuelve a leer. */
        function abrirDato(c, esc) {
          var d = datoDe(c); if (!d || !actual) return;
          if (esc === undefined) alDia(true);
          d = datoDe(c); if (!d) return;
          var t = document.createElement('div');
          t.innerHTML = entrada(a, c, actual);
          var u = t.firstChild, av = avisoRuta(a, D, c, crudo);
          u.setAttribute('data-abierto', c); u.classList.add('li-ed-abierto');
          if (av) { var nt = document.createElement('span'); nt.className = 'u-nota li-ed-aviso'; nt.textContent = av; u.appendChild(nt); }
          d.parentNode.replaceChild(u, d);
          var i = u.querySelector('input,select,textarea'); if (!i) return;
          if (esc !== undefined) { i.value = esc; return i; } // T1127: vuelve a abrirse con lo que no se ha guardado
          if (abrirLista(i)) return; // T1082
          i.focus();
          if (i.tagName === 'SELECT') { try { if (i.showPicker) i.showPicker(); } catch (e) { /* ese campo no lo admite: solo es comodidad */ } }
          else alFinal(i);
        }
        /** Cerrar el campo abierto de c: con «sin», vuelve a lo de antes sin guardar. */
        function cerrarDato(c, sin) {
          var i = entradaDe(c), u = i && i.closest('[data-abierto]'); if (!u) return;
          if (!sin && otroDice[c] !== undefined) return; // T1127: primero, qué se deja
          if (!sin) { var r = guardarCampo(i); if (r === 'mal') return; }
          else { G.olvidar(c); olvidaSin(c); delete otroDice[c]; }
          var g = u.querySelector('.li-guardado'), t = document.createElement('div');
          t.innerHTML = datoTocar(a, c, filaAhora(c), cli);
          var n = t.firstChild;
          if (g && g.textContent && !sin) { var g2 = n.querySelector('.li-guardado'); g2.textContent = g.textContent; g2.className = g.className; }
          u.parentNode.replaceChild(n, u);
          alDia();
        }
        /** T1127 · La ficha abierta, con los datos de ahora: lo que ha cambiado otra persona, los calculados tras guardar (el coste, «Sirve
         *  para») y lo que se recomienda. No toca un campo abierto, ni lo que se está guardando. */
        function firma(x) { return JSON.stringify([avisosDe(a, x, hoy).map(function (y) { return y.id; }), accionesDe(a, x, hoy).map(function (y) { return y.titulo + '|' + JSON.stringify(recomendacionDe(y, x, hoy) || ''); })]); }
        var firmaAhora = solo ? firma(f) : '';
        function ocupada() { return !!vent.querySelector('[data-abierto],[data-rel-abierto],.li-rel-alta,.li-rel-elegir,.li-confirma,[data-aviso-campo]') || (vent.contains(document.activeElement) && /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)); }
        /** Con algo abierto encima (el buscador general, una pregunta, ambientes), no se repinta: le quitaría el foco a quien escribe allí. */
        function encima() { var ae = document.activeElement; return !!ae && ae !== document.body && !vent.contains(ae) && !!ae.closest('[role="dialog"],[role="alertdialog"],.bu-velo,.u-velo'); }
        function alDia(sinRehacer) {
          if (!solo || !abierta || String(abierta.id) !== String(id) || !form.isConnected) return;
          var x = filaVista(ap(), id); if (!x) return;
          f = x; crudo = x.__crudo || crudo;
          ed.forEach(function (c) {
            if (volando[c] || otroDice[c] !== undefined || claveSin(c) in porGuardar) return;
            var v = enServidor(c), i = entradaDe(c);
            if (como(v) === como(visto[c])) return;
            if (i && (i === document.activeElement || i.closest('[data-abierto]') || (esTexto(i) && i.value !== i.defaultValue))) return;
            visto[c] = actual[c] = v; ponerValor(c, v);
          });
          [].forEach.call(vent.querySelectorAll('[data-fijo]'), function (n) {
            var t = document.createElement('div'); t.innerHTML = fijo(n.getAttribute('data-fijo'));
            if (t.firstChild && t.firstChild.outerHTML !== n.outerHTML) n.parentNode.replaceChild(t.firstChild, n);
          });
          if (sinRehacer || Object.keys(volando).length || ocupada()) return;
          if (firma(f) === firmaAhora) return;
          trasToque(function () {
            if (!form.isConnected || ocupada() || encima()) return;
            firmaAhora = firma(f);
            rehacerConFoco();
          });
        }
        /** Rehace la ficha y deja el foco donde estaba (por su id o, un dato que se toca, por su columna), no en el título. */
        function rehacerConFoco() {
          var ae = document.activeElement, dentro = ae && vent.contains(ae), idA = dentro ? ae.id : '', tocA = dentro ? ae.getAttribute('data-tocar') : '';
          rehacer();
          var n = idA ? document.getElementById(idA) : tocA ? datoDe(tocA) : null; if (n) n.focus({ preventScroll: true });
        }
        /** T1184 · Rehace la ficha por algo que ha llegado (todo su seguimiento) cuando no molesta: con un campo abierto, algo
         *  guardándose, cambios sin guardar (GUARDAR: "boton") o algo encima, espera a que acabe. Si la ficha se cierra o se rehace
         *  por otro lado mientras tanto, ya no hace falta: la nueva sale con todo. */
        var deInicio = solo ? '' : JSON.stringify(leerForm(form));
        function rehacerLibre() {
          trasToque(function () {
            if (!form.isConnected) return;
            if (Object.keys(volando).length || ocupada() || encima() || (!solo && JSON.stringify(leerForm(form)) !== deInicio)) { setTimeout(rehacerLibre, 300); return; }
            rehacerConFoco();
          });
        }
        if (solo) alDiaFicha = alDia;
        /* T0736 (R99): lo que decide (la cola por campo, la espera, los estados y el deshacer) es guardadoSolo, probado sin
         * pantalla; aquí, solo cómo se ve. «que» es el campo (input, select o textarea). */
        var G = guardadoSolo({
          apartado: a, prohib: PROHIB, actual: actual, espera: 1500,
          reloj: { poner: function (fn, ms) { return setTimeout(fn, ms); }, quitar: function (t) { clearTimeout(t); } },
          // T0651: una ruta («ID_DISENO.ANCHO») se guarda en la fila a la que llega (su diseño), con su columna.
          escritor: function (c) {
            var dest = esRuta(c) ? destinoDe(a, D, c, crudo) : null;
            if (esRuta(c) && !dest) return 'No se puede: le falta ' + campo(a, c.split('.')[0]).titulo.toLowerCase() + '.';
            return function (cs) {
              // T1127: si lo que hay ya no es lo que se veía, es de otra persona: no se pisa (se pregunta en «fallo»).
              if (como(enServidor(c)) !== como(visto[c])) return Promise.reject(new Error('CAMBIADO: otra persona lo ha cambiado.'));
              var o = cs, t = a.tabla, idd = id;
              if (dest) { o = {}; t = dest.tabla; idd = dest.id; Object.keys(cs).forEach(function (k) { o[k === c ? dest.columna : k] = cs[k]; }); }
              volando[c] = true;
              return Promise.resolve(T.actualizar(t, idd, o)).then(function (r) {
                delete volando[c]; olvidaSin(c);
                Object.keys(cs).forEach(function (k) { visto[k] = k === c ? enServidor(c) : cs[k]; });
                setTimeout(alDia, 0);
                return r;
              }, function (e) { delete volando[c]; throw e; });
            };
          },
          invalido: function (i, si) { if (si) i.setAttribute('aria-invalid', 'true'); else i.removeAttribute('aria-invalid'); },
          igual: function (i) { olvidaSin(i.getAttribute('data-c')); nota(i, ''); var sp = (i.closest('.u-campo') || i.parentNode).querySelector('.li-guardado'); if (sp && sp.classList.contains('li-guardado-mal')) sp.textContent = ''; },
          empieza: function (i, c, cambios) {
            nota(i, '');
            ponerInicial(i, i.value);
            Object.keys(cambios).forEach(function (k) { if (k !== c) ponerValor(k, cambios[k]); }); // lo que se pone solo (el área), también en pantalla
            return textoCambio(a, c, i.tagName === 'SELECT' && i.selectedIndex >= 0 ? i.options[i.selectedIndex].text : i.value, VAL, PROHIB);
          },
          estado: function (i, txt, mal) { marcaCampo(i, txt, mal); },
          hecho: function (i, txt, deshacer) { deshacible(txt, deshacer); if (conHist) pintarHistorial(a, id, crudo, histCols); }, // T0621: con el cambio
          // T1127: un texto que no se ha guardado no vuelve a lo de antes: se queda lo escrito (conservar, en «fallo»).
          volver: function (i, k, v, escrito) { if (escrito !== undefined && esTexto(i)) return; if (vent.contains(i) || datoDe(k)) ponerValor(k, v); },
          fallo: function (i, c, e, escrito) {
            var cp = campo(a, c), otra = /^CAMBIADO:/.test((e && e.message) || ''), aqui = form.isConnected && abierta && String(abierta.id) === String(id);
            if (!esTexto(i)) {
              if (otra) { visto[c] = actual[c] = enServidor(c); if (aqui) ponerValor(c, actual[c]); }
              ctx.aviso(otra ? cp.titulo + ': otra persona lo ha cambiado mientras tanto. Se ha puesto al día.' : 'No se ha guardado ' + cp.titulo.toLowerCase() + ': ' + enPal(a, e));
              return;
            }
            porGuardar[claveSin(c)] = escrito;
            ctx.aviso('No se ha guardado ' + cp.titulo.toLowerCase() + ': ' + (otra ? 'otra persona lo ha cambiado.' : enPal(a, e)) + (aqui ? '' : ' Lo que has escrito sigue en su ficha.'));
            var sigue = function () { if (otra) { otroDice[c] = enServidor(c); porGuardar['otro|' + claveSin(c)] = true; } if (form.isConnected) conservar(c, escrito); };
            if (otra && T.refrescar) Promise.resolve(T.refrescar([destino(c).tabla])).then(sigue, sigue); else sigue();
          }
        });
        // T1127: lo que no se guardó la última vez que se abrió esta ficha, otra vez a la vista.
        if (solo) ed.forEach(function (c) { if (claveSin(c) in porGuardar) { if (como(deEscrito(campo(a, c), porGuardar[claveSin(c)])) === como(actual[c])) olvidaSin(c); else { if (porGuardar['otro|' + claveSin(c)]) otroDice[c] = enServidor(c); conservar(c, porGuardar[claveSin(c)]); } } });
        function guardarCampo(i) { return G.guardar(i.getAttribute('data-c'), i.value, i); }
        if (solo) {
          en('change', function (ev) {
            var i = ev.target, c = i.getAttribute && i.getAttribute('data-c'); if (!c) return;
            // T0651: un desplegable que se abrió tocando el dato se cierra al elegir (y se guarda al cerrarse).
            if (tocar && i.tagName === 'SELECT' && i.closest('[data-abierto]')) { cerrarDato(c); return; }
            // T1127: un texto, cuando acabe el toque que lo ha cerrado: su «Guardando…» mueve lo de debajo y el toque se perdía.
            if (esTexto(i)) { trasToque(function () { if (vent.contains(i)) guardarCampo(i); }); return; }
            guardarCampo(i);
          });
          en('input', function (ev) {
            var i = ev.target, c = i.getAttribute && i.getAttribute('data-c');
            if (!c || i.tagName === 'SELECT' || /^(date|checkbox|radio)$/.test(i.type)) return;
            if (claveSin(c) in porGuardar) porGuardar[claveSin(c)] = i.value; // T1127
            if (otroDice[c] !== undefined) return;
            G.esperar(c, function () { return vent.contains(i) ? i.value : undefined; }, i);
          });
          // Al cerrar la ficha con algo escrito y sin guardar aún, se guarda.
          alCerrar = function () { G.cerrar(entradaDe, function (i) { return i.value; }); };
          // T1127: y algo que no vale (un correo a medias) sigue ahí la próxima vez que se abra, no se borra sin decirlo.
          alSalir = function () { [].forEach.call(vent.querySelectorAll('[data-c][aria-invalid]'), function (i) { if (esTexto(i) && i.value !== como(actual[i.getAttribute('data-c')])) porGuardar[claveSin(i.getAttribute('data-c'))] = i.value; }); };
        }
        if (tocar) {
          // T0651: tocar un dato (no un enlace de dentro: la web, el correo) lo abre; Intro o espacio, también.
          en('click', function (ev) {
            var d = ev.target.closest('[data-tocar]'); if (!d || ev.target.closest('a')) return;
            abrirDato(d.getAttribute('data-tocar'));
          });
          en('keydown', function (ev) {
            var d = ev.target.closest && ev.target.closest('[data-tocar]');
            if (d && ev.target === d && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); abrirDato(d.getAttribute('data-tocar')); return; }
            // Intro en un campo abierto (no en una nota, que lleva varias líneas): se guarda y vuelve a leerse.
            var c = ev.target.getAttribute && ev.target.getAttribute('data-c');
            if (ev.key === 'Enter' && c && ev.target.tagName === 'INPUT' && ev.target.closest('[data-abierto]')) { ev.preventDefault(); cerrarDato(c); var dd = datoDe(c); if (dd) dd.focus(); }
          });
          // T1082: cerrar la lista (elegir.js) sin elegir vuelve a leer el dato; si se ha elegido, ya lo ha cerrado su «change».
          en('u-elegir-cerrar', function (ev) {
            var i = ev.target, c = i.getAttribute('data-c'); if (!c || !i.closest('[data-abierto]')) return;
            setTimeout(function () {
              var u = vent.contains(i) && i.closest('[data-abierto]'); if (!u || i._elegir.getAttribute('aria-expanded') === 'true') return;
              var foco = u.contains(document.activeElement);
              cerrarDato(c);
              var d = foco && datoDe(c); if (d) d.focus({ preventScroll: true });
            }, 0);
          });
          // Al salir de un campo abierto (o de uno de «Sin rellenar» ya escrito), se guarda y se vuelve a leer como texto.
          en('focusout', function (ev) {
            var i = ev.target, c = i.getAttribute && i.getAttribute('data-c'); if (!c) return;
            var u = i.closest('[data-abierto],[data-hueco]'); if (!u) return;
            trasToque(function () {
              if (!vent.contains(i) || u.contains(document.activeElement)) return;
              if (u.hasAttribute('data-hueco')) { if (vacio(i.value) || guardarCampo(i) === 'mal') return; u.setAttribute('data-abierto', c); u.removeAttribute('data-hueco'); }
              cerrarDato(c);
            });
          });
          // Esc en un campo abierto: vuelve a como estaba y lo cierra (la ficha sigue abierta).
          escDato = function () {
            var ae = document.activeElement, u = ae && ae.closest && ae.closest('[data-abierto]');
            if (!u || !vent.contains(u)) return false;
            var c = u.getAttribute('data-abierto'), i = entradaDe(c);
            if (i) { i.value = vacio(actual[c]) ? '' : String(actual[c]); }
            cerrarDato(c, true);
            var d = datoDe(c); if (d) d.focus();
            return true;
          };
        }
