/*
 * El catálogo de Marta en castellano y en inglés · T0801 · web/telas/catalogo/ (y telas/plataforma/catalogo/ y reunion/)
 *
 * Lo que ve un cliente: el Catálogo para marcas y el iPad de la reunión. La app de Marta (y su panel de la reunión) sigue
 * en castellano. «ES | EN» en la cabecera ([data-idioma]); lo elegido se queda en esa pestaña (sessionStorage).
 * De entrada, castellano; en el iPad de la reunión y en la ficha pública de una tela (T0806), el idioma del aparato: castellano si es de España y si no, inglés.
 * - Los textos de la página: t('texto en castellano', { n: 3 }), con su inglés en TEXTOS. En el HTML, data-t (el texto),
 *   data-t-aria y data-t-placeholder. Un texto nuevo sin su inglés hace fallar herramientas/probar-idioma.js.
 * - Los datos que escribe Marta (el color y el dibujo, la técnica, la composición, para qué sirve): no guarda nada en
 *   inglés, se traducen aquí con el vocabulario de COLORES, MOTIVOS…, palabra a palabra y en el orden del inglés:
 *   «Crudo, rayas finas azul marino y beige» → «Ecru, fine stripes in navy and beige». Una palabra que falte: del color,
 *   se quita el trozo que la lleva si queda otro; en lo demás, se deja como está. Se añade aquí.
 * - T0798 · «Hacer oferta» solo quiere el vocabulario (EN: siempre en inglés, sea cual sea el idioma puesto) y su página sigue en
 *   castellano: con data-solo-palabras en su <script>, este archivo no toca la página ni recuerda el idioma.
 * Inglés del Reino Unido (grey, colour). Las cuentas se exportan para las pruebas en node.
 */
(function () {
  'use strict';

  var TEXTOS = {
    // La página
    'Marta Canela · Catálogo': 'Marta Canela · Catalogue', 'Marta Canela · Reunión': 'Marta Canela · Meeting',
    'Técnica': 'Technique', 'Buscar color, lino, ikat…': 'Search colour, linen, ikat…', 'Buscar en el catálogo': 'Search the catalogue',
    'Cargando el catálogo…': 'Loading the catalogue…', 'No se ha podido abrir el catálogo.': 'The catalogue could not be opened.',
    'Todas': 'All', 'Otras': 'Other', 'Sin foto': 'No photo', 'Cerrar': 'Close',
    'Todavía no hay telas en el catálogo.': 'There are no fabrics in the catalogue yet.',
    'Ninguna tela con «{q}». Prueba con otra palabra.': 'No fabrics match “{q}”. Try another word.',
    '1 diseño': '1 design', '{n} diseños': '{n} designs',
    '1 color': '1 colour', '{n} colores': '{n} colours',
    // Los filtros (T1151); los colores y los dibujos, los de Ajustes (T0799)
    'Color': 'Colour', 'Dibujo': 'Pattern', 'Todos': 'All', 'Quitar filtros': 'Clear filters', 'Ninguna tela con todo eso a la vez.': 'No fabrics match all of that.',
    'Blanco y crudo': 'White and ecru', 'Beige y arena': 'Beige and sand', 'Marrón y taupe': 'Brown and taupe', 'Terracota y teja': 'Terracotta and brick', 'Rojo y burdeos': 'Red and burgundy',
    'Rosa': 'Pink', 'Naranja y coral': 'Orange and coral', 'Amarillo y mostaza': 'Yellow and mustard', 'Verde': 'Green', 'Azul': 'Blue', 'Morado y lavanda': 'Purple and lavender', 'Gris': 'Grey', 'Negro': 'Black',
    'Liso': 'Plain', 'Rayas': 'Stripes', 'Cuadros': 'Checks', 'Flores': 'Flowers', 'Hojas y ramas': 'Leaves and branches', 'Geométrico': 'Geometric', 'Cachemira': 'Paisley', 'Ikat y difuminado': 'Ikat and blurred', 'Figuras': 'Figures',
    // La ficha
    'Composición': 'Composition', 'Hilo del bordado': 'Embroidery thread', 'Ancho': 'Width', 'Peso': 'Weight', 'Rapport': 'Pattern repeat',
    'Resistencia': 'Abrasion resistance', 'Para': 'Suitable for', 'Cuidado': 'Care', 'Certificado': 'Certification',
    '{n} g por metro': '{n} g per linear metre', '{n} ciclos Martindale': '{n} Martindale rubs', '{n} cm de ancho': '{n} cm wide', '{n} cm de largo': '{n} cm long',
    'Lavable': 'Washable', 'Limpieza en seco': 'Dry clean', 'Lavable y limpieza en seco': 'Washable or dry clean',
    // Las telas base del block print (T0789)
    'A elegir: {lista}': 'Your choice of {lista}', 'De {a} a {b} cm, según la base': '{a} to {b} cm, depending on the base fabric',
    'De {a} a {b} g/m², según la base': '{a} to {b} g/m², depending on the base fabric', 'o': 'or',
    'Sobre qué tela se estampa': 'Base fabrics', 'El mismo diseño, en la base que elijas.': 'The same design, printed on the base you choose.',
    'Poco peso para {uso}': 'Too light for {uso}', 'Demasiado peso para {uso}': 'Too heavy for {uso}',
    // En ambientes (también ../ambientes/ambientes.js en modo marca)
    'En ambientes': 'In room settings', 'Verla en los {n} productos': 'See it on all {n} products', '{nombre} en sus ambientes': '{nombre} in room settings',
    'La tela en el ambiente': 'The fabric in the room', 'Pintando…': 'Rendering…', 'Para lo que se ha pensado': 'Designed for',
    'Otros productos': 'Other products', 'Los {n} productos': 'All {n} products', 'Guardar imagen': 'Save image',
    'Simulación orientativa': 'Indicative simulation', 'Simulación orientativa: {mueble} {del}.': 'Indicative simulation: {mueble} ({nombre}).',
    'No se ha podido pintar esta tela.': 'This fabric could not be rendered.',
    'Sofá': 'Sofa', 'Ático': 'Loft apartment', 'Biblioteca': 'Library', 'Salón': 'Living room', 'Dormitorio': 'Bedroom', 'Dormitorio cálido': 'Warm bedroom',
    'Loft': 'Loft', 'Salón con vistas': 'Living room with a view', 'Dormitorio infantil': 'Children’s bedroom', 'Dormitorio con banco': 'Bedroom with a bench',
    'Rincón de lectura': 'Reading corner', 'Sofá de lino': 'Linen sofa', 'Comedor': 'Dining room', 'Dormitorio individual': 'Single bedroom', 'Salón con ventanal': 'Living room with a large window',
    'Cojín': 'Cushion', 'Puff cuadrado': 'Square pouffe', 'Puff hexagonal': 'Hexagonal pouffe', 'Puff redondo': 'Round pouffe', 'Cabecero de matrimonio': 'Double headboard',
    'Cabecero infantil': 'Children’s headboard', 'Cabecero individual': 'Single headboard', 'Cojín rulo': 'Bolster cushion', 'Banco tapizado': 'Upholstered bench', 'Butaca': 'Armchair',
    'Cojín rectangular': 'Rectangular cushion', 'Estor': 'Blind', 'Cojines de sofá': 'Sofa cushions', 'Cortinas': 'Curtains', 'Papel pintado': 'Wallpaper',
    // La ficha pública de una tela, la del QR (T0806)
    'Marta Canela · Tela': 'Marta Canela · Fabric', 'Cargando la tela…': 'Loading the fabric…', 'Características': 'Specifications',
    'Las fotos de muestra y de color son de la tela real. Las de ambientes son simulaciones orientativas: la escala del dibujo es aproximada. Recomendamos ver la muestra física antes de decidir.':
      'Sample and colour photos show the real fabric. Room settings are indicative simulations: the pattern scale is approximate. We recommend seeing a physical sample before deciding.',
    'Recomendamos ver la muestra física antes de decidir.': 'We recommend seeing a physical sample before deciding.',
    'Esta tela ya no está en la colección': 'This fabric is no longer in the collection', 'Díselo a Marta y te propone una parecida.': 'Tell Marta and she will suggest a similar one.',
    // «Me interesa» (T0808)
    'Me interesa': 'I’m interested',
    'Quiero una parecida': 'Suggest a similar one',
    'Marta ya sabe que te interesa.': 'Marta knows you’re interested.',
    'Añadir algo': 'Add something',
    'Tu nombre': 'Your name',
    'Tu marca o empresa': 'Your brand or company',
    'opcional': 'optional',
    'Cómo te contesta Marta': 'How should Marta reply?',
    'Con uno de los dos basta.': 'Either one is enough.',
    'Correo': 'Email',
    'Teléfono o WhatsApp': 'Phone or WhatsApp',
    'Qué necesitas': 'What do you need?',
    'Los metros, una muestra, otro color…': 'Metres, a sample, another colour…',
    'Enviar a Marta': 'Send to Marta',
    'Enviando…': 'Sending…',
    'Escribe tu nombre.': 'Please add your name.',
    'Escribe un correo o un teléfono para que Marta pueda contestarte.': 'Please add an email or a phone number so Marta can reply.',
    'Al correo le falta algo. Ejemplo: nombre@empresa.com': 'That email looks incomplete. Example: name@company.com',
    'Al teléfono le faltan cifras.': 'That phone number looks too short.',
    'Tus datos le llegan a Marta Canela, solo para contestarte sobre sus telas.': 'Your details go to Marta Canela, only to reply to you about her fabrics.',
    'Qué hace con tus datos': 'How your details are used',
    'Responsable: Marta Canela, hello@martacanela.com. Los usa para contestar a lo que le pides y no los da a nadie más.': 'Controller: Marta Canela, hello@martacanela.com. She uses them to answer your request and shares them with no one else.',
    'Se guardan en su aplicación, que mantiene Utilo. Marta trabaja también desde la India y los consulta desde allí.': 'They are kept in her app, maintained by Utilo. Marta also works from India and reads them from there.',
    'Si no seguís en contacto, se borran en 12 meses como mucho. Puedes pedir verlos, corregirlos o borrarlos en ese correo, y reclamar ante la Agencia Española de Protección de Datos.': 'If you don’t stay in touch, they are deleted within 12 months. You can ask to see, correct or delete them at that address, and complain to the Spanish Data Protection Agency.',
    'Marta ya lo sabe': 'Marta has your message',
    'Te contesta a {c}.': 'She will reply to {c}.',
    'Seguir viendo la tela': 'Back to the fabric',
    'No se ha enviado: no hay conexión. Lo que has escrito sigue aquí.': 'Not sent: you’re offline. What you wrote is still here.',
    'Volver a enviar': 'Send again',
    'Están llegando muchos mensajes seguidos. Prueba en unos minutos o escribe a hello@martacanela.com.': 'Too many messages in a row. Try again in a few minutes or write to hello@martacanela.com.',
    'No se ha podido enviar. Escribe a hello@martacanela.com.': 'Could not send it. Write to hello@martacanela.com.',
    'Escribe solo el número de teléfono.': 'Please enter only the phone number.',
    'No encontramos esta tela': 'We can’t find this fabric',
    'Vuelve a leer el código del catálogo. Si sigue igual, escribe a Marta con el código de la tela.': 'Please scan the code in the catalogue again. If that doesn’t help, write to Marta with the fabric code.',
    'No se ha podido abrir la ficha': 'This page could not be opened', 'Mira tu conexión y vuelve a probar.': 'Check your connection and try again.', 'Volver a probar': 'Try again',
    // El iPad de la reunión
    'Escribe el código que sale en la pantalla de Marta': 'Enter the code shown on Marta’s screen', 'Borrar': 'Delete',
    'Mientras dure la reunión, Marta verá qué telas miras y cuáles te gustan para prepararte una propuesta.': 'During the meeting, Marta will see which fabrics you look at and which you like, to prepare a proposal for you.',
    'Me gusta': 'I like it', 'Te gustan': 'You like', 'Lo último': 'Recent', 'Buscar {q}': 'Search {q}', 'Volver al catálogo': 'Back to the catalogue', 'Volver': 'Back',
    'Las telas que te han gustado': 'The fabrics you liked', 'Marta te preparará una propuesta con ellas.': 'Marta will prepare a proposal with them.',
    'Todavía no has marcado ninguna': 'You have not marked any yet', 'Abre una tela y toca «Me gusta»: la tendrás aquí.': 'Open a fabric and tap “I like it” to keep it here.',
    'Quitar {nombre}': 'Remove {nombre}', 'Volver a marcar {nombre}': 'Mark {nombre} again',
    'Reunión con Marta': 'Meeting with Marta', 'Te la propone Marta': 'Suggested by Marta',
    'Marta te propone ver esto': 'Marta suggests this one', 'Ver': 'View', 'Cerrar el aviso': 'Dismiss',
    'Volver a «{nombre}»': 'Back to “{nombre}”', 'Volver a las que te gustan': 'Back to the ones you like',
    'La reunión ha acabado. Gracias por venir.': 'The meeting has ended. Thank you for coming.',
    'Ese código no vale.': 'That code is not valid.', 'Ese código no vale. Pide a Marta que te enseñe el de ahora.': 'That code is not valid. Ask Marta to show you the current one.',
    'Demasiados intentos en este iPad. Espera 5 minutos y vuelve a probar.': 'Too many attempts on this iPad. Wait 5 minutes and try again.',
    'Sin conexión. Puedes seguir mirando telas.': 'No connection. You can keep looking at fabrics.', 'Empezar de nuevo': 'Start again', '¿Sigues mirando?': 'Still looking?',
    'Si llegas ahora, empieza de nuevo y marca las telas que te gusten.': 'If you’ve just arrived, start again and mark the fabrics you like.', 'Seguir mirando': 'Keep looking',
    'Sin conexión. Mira la wifi del iPad y vuelve a probar.': 'No connection. Check the iPad’s Wi-Fi and try again.',
    'Ahora no hay conexión para comprobar el código.': 'There is no connection right now to check the code.', 'Ver el catálogo': 'View the catalogue',
    'No hay conexión con la base.': 'No connection to the server.', 'No se ha podido conectar. Prueba otra vez.': 'Could not connect. Please try again.'
  };

  /* ---------- el vocabulario de los datos de Marta (sin tildes ni mayúsculas, en singular y masculino) ---------- */

  function mapa(s) { var m = {}; s.split(/\s*;\s*/).forEach(function (x) { var p = x.split('='); if (p[1]) m[p[0].trim()] = p[1].trim(); }); return m; }

  var COLORES = mapa('amarillo=yellow; amarillo mostaza=mustard yellow; antracita=anthracite; arena=sand; azul=blue; azul marino=navy; azul indigo=indigo blue; indigo=indigo; ' +
    'azul noche=midnight blue; azul petroleo=petrol blue; petroleo=petrol; azul hielo=ice blue; azul pizarra=slate blue; azul vaquero=denim blue; azul cielo=sky blue; azul celeste=sky blue; celeste=sky blue; ' +
    'azul empolvado=powder blue; azul grisaceo=grey-blue; azul verdoso=teal; azul electrico=electric blue; azul turquesa=turquoise blue; azul real=royal blue; azul tinta=ink blue; tinta=ink; ' +
    'beige=beige; berenjena=aubergine; blanco=white; blanco roto=off-white; blanco natural=natural white; bronce=bronze; burdeos=burgundy; cafe=coffee; caldera=russet; camel=camel; ' +
    'caqui=khaki; caqui oliva=olive khaki; caramelo=caramel; chocolate=chocolate; ciruela=plum; cobre=copper; coral=coral; crema=cream; crudo=ecru; dorado=gold; oro=gold; frambuesa=raspberry; ' +
    'fucsia=fuchsia; granate=maroon; gris=grey; gris perla=pearl grey; gris antracita=anthracite grey; gris marengo=charcoal grey; gris topo=mole grey; gris malva=mauve grey; gris salvia=sage grey; ' +
    'gris azulado=blue-grey; gris verdoso=green-grey; gris piedra=stone grey; piedra=stone; kaki=khaki; lavanda=lavender; lila=lilac; lima=lime; lino natural=natural linen; malva=mauve; marfil=ivory; ' +
    'marron=brown; melocoton=peach; menta=mint; morado=purple; mostaza=mustard; multicolor=multicolour; naranja=orange; natural=natural; negro=black; ocre=ochre; oliva=olive; oxido=rust; ' +
    'plata=silver; plateado=silver; purpura=purple; rojo=red; rojo teja=brick red; rosa=pink; rosa palo=pale pink; rosa empolvado=powder pink; rosa viejo=dusty pink; rosa plata=silver pink; ' +
    'salmon=salmon; teja=brick; terracota=terracotta; topo=mole; tostado=tan; taupe=taupe; turquesa=turquoise; vainilla=vanilla; verde=green; verde salvia=sage green; salvia=sage; verde oliva=olive green; ' +
    'verde agua=aqua green; verde azulado=teal; verde grisaceo=grey-green; verde gris=grey-green; verde lima=lime green; verde botella=bottle green; verde menta=mint green; verde musgo=moss green; ' +
    'verde bosque=forest green; verde esmeralda=emerald green; esmeralda=emerald; verde manzana=apple green; verde pistacho=pistachio green; vino=wine; violeta=violet');
  // Detrás de un color: «azul claro» → «light blue».
  var TONOS = mapa('claro=light; oscuro=dark; suave=soft; palido=pale; intenso=deep; medio=mid; vivo=bright; grisaceo=greyish; azulado=bluish; verdoso=greenish; rosado=pinkish; empolvado=dusty; viejo=dusty; palo=pale');

  var MOTIVOS = mapa('acanalado=ribbed; arabesco=arabesques; arabescos=arabesques; arbol=tree; arboles=trees; bandas=bands; bayas=berries; bloques=blocks; bordado=embroidery; cachemir=paisley; cachemira=paisley; ' +
    'cadeneta=chain stitch; celosia=trellis; circulos=circles; coral=coral; cruces=crosses; cuadricula=grid check; cuadro=check; cuadros=checks; cuadro vichy=gingham; cuadros vichy=gingham; vichy=gingham; ' +
    'cuadro ventana=windowpane check; cuadros ventana=windowpane checks; cuadro escoces=plaid; cuadros escoceses=plaid; damero=checkerboard; elefantes=elephants; espiga=herringbone; espiral=spiral; espirales=spirals; ' +
    'estampado=print; estampado floral=floral print; floral estampado=floral print; estrellas=stars; figuras=figures; flor=flower; flores=flowers; flores estrella=star flowers; flores jacobinas=Jacobean flowers; ' +
    'franjas=bands; granadas=pomegranates; grecas=Greek key; helechos=ferns; hojas=leaves; ikat=ikat; jacquard=jacquard; lentejuelas=sequins; lineas=lines; lino=linen; algodon=cotton; liso=plain; ' +
    'lunares=polka dots; mariposas=butterflies; medallon=medallion; medallones=medallions; motivos=motifs; motivos ikat=ikat motifs; mosaico=mosaic; ondas=waves; pajaros=birds; palmeras=palm trees; ' +
    'pata de gallo=houndstooth; patchwork=patchwork; patchwork patola=patola patchwork; puntos=dots; ramas=branches; ramitas=sprigs; raya=stripe; rayas=stripes; rayas de telar=loom-woven stripes; rombos=diamonds; ' +
    'serigrafia=screen print; block print=block print; tartan=tartan; tejido a cuadros=woven checks; tejido a rayas=woven stripes; terciopelo=velvet; tigres=tigers; triangulos=triangles; zigzag=zigzag; ' +
    'lona=canvas; lona de algodon=cotton canvas; viscolino=viscose linen; chenilla=chenille; seda=silk; lana=wool; viscosa=viscose; poliester=polyester; acrilico=acrylic; yute=jute; otra=other; ' +
    // Para qué sirve
    'funda de cojin=cushion cover; pantalla de lampara=lampshade; butaca=armchair; colcha=bedspread; mesa=table linen; cabecero=headboard; cabeceros=headboards; butacas=armchairs; cojin=cushion; cojines=cushions; colchas=bedspreads; cortina=curtain; cortinas=curtains; estor=blind; estores=blinds; ' +
    'manteleria=table linen; manteles=tablecloths; mantas=throws; pantallas=lampshades; pantallas de lampara=lampshades; puff=pouffe; puffs=pouffes; pufs=pouffes; ropa de cama=bed linen; ' +
    'sillas=chairs; sofas=sofas; bancos=benches; tapiceria=upholstery; toldos=awnings; panelado=wall panelling; papel pintado=wallpaper; ropa=clothing; bolsos=bags; hoteles=hotels; exterior=outdoor use');
  // Detrás de un motivo y, en inglés, delante del color: «rayas finas teja» → «fine brick stripes».
  var TAMANOS = mapa('fino=fine; ancho=wide; medio=medium; grande=large; pequeno=small; grueso=thick; estrecho=narrow; agrupado=grouped; irregular=irregular; vertical=vertical; horizontal=horizontal; diagonal=diagonal; ' +
    'ligero=light; pesado=heavy; ocasional=occasional; claro=light; oscuro=dark; suave=soft');
  // … o entre el color y el motivo: «rayas de rombos ocre» → «ochre diamond stripes».
  var CLASES = mapa('acanalado=ribbed; bordado=embroidered; floral=floral; geometrico=geometric; jacobino=Jacobean; ondulado=wavy; punteado=dotted; tropical=tropical; vegetal=botanical; con cordoncillo=corded; con dibujo=patterned; ' +
    'de flores=floral; de loto=lotus; de medallones=medallion; de palma=palm; de ramitas=sprig; de rayas=striped; de rombos=diamond; de trama gruesa=coarse-weave; de telar=loom-woven; en bandas=banded; en espiga=herringbone; ' +
    'en franjas=striped; en rombos=diamond; en zigzag=zigzag; tipo cadena=chain; tipo colchon=ticking');
  // Al final, tal cual.
  var COLAS = mapa('tono sobre tono=tone on tone; estilo bordado=in an embroidered style; en rayas=in stripes; en cuadros=in checks');
  var ENLACES = mapa('sobre=on; y=and; e=and; con=with; en=in');

  var FIBRAS = mapa('algodon=cotton; lino=linen; viscosa=viscose; poliester=polyester; acrilico=acrylic; yute=jute; seda=silk; lana=wool; canamo=hemp; nailon=nylon; nylon=nylon; poliamida=polyamide; modal=modal; bambu=bamboo; ' +
    'elastano=elastane; lurex=Lurex; tencel=Tencel; lyocell=lyocell; rayon=rayon; algodon organico=organic cotton; algodon reciclado=recycled cotton; poliester reciclado=recycled polyester; otros=other fibres; otras=other fibres');

  function sinAcentos(s) { return String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
  function plano(s) { return sinAcentos(s).trim(); }
  function mayus(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  /** Una palabra en sus formas: tal cual, sin el plural y en masculino («blancas» → blanca, blanco). */
  function formas(p) {
    var f = [p];
    if (/s$/.test(p)) f.push(p.slice(0, -1));
    if (/es$/.test(p)) f.push(p.slice(0, -2));
    f.slice().forEach(function (x) { if (/a$/.test(x)) f.push(x.slice(0, -1) + 'o'); });
    return f;
  }
  function busca(m, p) {
    if (m.hasOwnProperty(p)) return m[p];
    if (p.indexOf(' ') < 0) { var f = formas(p); for (var i = 1; i < f.length; i++) if (m.hasOwnProperty(f[i])) return m[f[i]]; }
    return '';
  }

  /** El texto en trozos con su inglés: { k: 'color'|'motivo'|'enlace'|'coma'|'cola', en }; null si hay una palabra que no está. */
  function trocear(s) {
    var ps = plano(s).replace(/[()]/g, ' ').replace(/,/g, ' , ').split(/\s+/).filter(Boolean), out = [], i = 0;
    function de(n) { return ps.slice(i, i + n).join(' '); }
    while (i < ps.length) {
      var ult = out[out.length - 1], n, x, hecho = false;
      if (ps[i] === ',') { out.push({ k: 'coma', en: ',' }); i++; continue; }
      for (n = Math.min(4, ps.length - i); n >= 1 && !hecho; n--) {
        var p = de(n), sig = ps.slice(i + n);
        if (p.indexOf(',') >= 0) continue;
        if ((x = busca(COLAS, p))) { out.push({ k: 'cola', en: x }); hecho = true; }
        else if (ult && ult.k === 'motivo' && (x = busca(CLASES, p))) { ult.clases.push(x); hecho = true; }
        else if (ult && ult.k === 'motivo' && (x = busca(TAMANOS, p))) { ult.tamanos.push(x); hecho = true; }
        else if (ult && ult.k === 'color' && (x = busca(TONOS, p))) { ult.en = x + ' ' + ult.en; hecho = true; }
        // «coral» es un color, menos delante de otro («coral azul marino»: el dibujo).
        else if ((x = busca(COLORES, p)) && !(p === 'coral' && sig.length && busca(COLORES, sig[0]))) { out.push({ k: 'color', en: x }); hecho = true; }
        else if ((x = busca(MOTIVOS, p))) { out.push({ k: 'motivo', en: x, tamanos: [], clases: [] }); hecho = true; }
        else if (busca(ENLACES, p)) { out.push({ k: 'enlace', es: p, en: ENLACES[p] }); hecho = true; }
        if (hecho) i += n;
      }
      if (!hecho) return null;
    }
    return out;
  }

  /** «rombos taupe sobre crudo» → «taupe diamonds on ecru»; null si falta alguna palabra. Un color va delante de su motivo;
   *  varios, detrás («stripes in navy and beige»), y también si el color es de dos motivos («flowers and leaves in blue»). */
  function frase(s) {
    var ts = trocear(s);
    if (!ts || !ts.length) return null;
    var out = '', i = 0;
    function poner(x) { out += (out && x !== ',' ? ' ' : '') + x; }
    function lista(j) { // los colores seguidos desde j: [fin, texto, cuántos]
      var tx = ts[j].en, n = 1; j++;
      while (ts[j + 1] && ts[j + 1].k === 'color' && (ts[j].k === 'coma' || (ts[j].k === 'enlace' && ts[j].en === 'and'))) { tx += (ts[j].k === 'coma' ? ', ' : ' and ') + ts[j + 1].en; j += 2; n++; }
      return [j, tx, n];
    }
    while (i < ts.length) {
      var t = ts[i];
      if (t.k === 'color') { var l = lista(i); poner(l[1]); i = l[0]; continue; }
      if (t.k !== 'motivo') { poner(t.en); i++; continue; }
      var cs = ts[i + 1] && ts[i + 1].k === 'color' ? lista(i + 1) : null;
      var dos = i > 1 && ts[i - 1].k === 'enlace' && ts[i - 1].en === 'and' && ts[i - 2].k === 'motivo';
      var delante = cs && cs[2] === 1 && !dos;
      poner(t.tamanos.concat(delante ? [cs[1]] : [], t.clases, [t.en]).join(' ') + (cs && !delante ? ' in ' + cs[1] : ''));
      i = cs ? cs[0] : i + 1;
    }
    return mayus(out);
  }

  /** El color y el dibujo de una tela. Con una palabra que no está, los trozos (entre comas) que sí; si ninguno, tal cual. */
  function color(s) {
    var e = frase(s); if (e || !s) return e || '';
    var ts = String(s).split(/\s*,\s*/).map(frase).filter(Boolean);
    return ts.length ? mayus(ts.map(function (x, i) { return i ? x.charAt(0).toLowerCase() + x.slice(1) : x; }).join(', ')) : String(s);
  }
  /** Una lista de cosas (para qué sirve, el hilo, la técnica): lo que no está, tal cual. */
  function cosas(s) {
    return frase(s) || mayus(String(s == null ? '' : s).split(/\s*,\s*/).map(function (x, i) { var e = frase(x); return e ? (i ? e.charAt(0).toLowerCase() + e.slice(1) : e) : x; }).join(', '));
  }
  var TECNICAS = { 'estampado (ikat)': 'Ikat print', liso: 'Plain' };
  function tecnica(s) { return TECNICAS[plano(s)] || cosas(s); }
  /** «55,5 % lino · 44,5 % algodón» → «55.5% linen · 44.5% cotton». */
  function composicion(s) {
    return String(s == null ? '' : s).split(' · ').map(function (x) {
      var m = /^([\d.,]+)\s*%\s*(.+)$/.exec(x); if (!m) return x;
      return numeroEn(m[1]) + '% ' + (busca(FIBRAS, plano(m[2])) || m[2]);
    }).join(' · ');
  }
  /** Un número escrito a la española («1.120», «32,5», «200–360»), a la inglesa. */
  function numeroEn(v) {
    return String(v == null ? '' : v).trim().replace(/\d+(?:\.\d{3})*(?:,\d+)?/g, function (x) {
      var p = x.replace(/\./g, '').split(',');
      return p[0].replace(/\B(?=(\d{3})+(?!\d))/g, p[0].length > 3 ? ',' : '') + (p[1] ? '.' + p[1] : '');
    });
  }

  /* ---------- el idioma puesto ---------- */

  var idioma = 'es', oyentes = [], CLAVE = 'telas_idioma';
  function en() { return idioma === 'en'; }
  /** El texto en el idioma puesto, con sus huecos: t('{n} telas', { n: 3 }). */
  function t(es, huecos) {
    var x = en() && TEXTOS.hasOwnProperty(es) ? TEXTOS[es] : es;
    return String(x).replace(/\{(\w+)\}/g, function (m, k) { return huecos && huecos[k] != null ? huecos[k] : m; });
  }
  function si(f) { return function (s) { return en() ? f(s) : String(s == null ? '' : s); }; }

  var I = {
    t: t,
    actual: function () { return idioma; },
    color: si(color), tecnica: si(tecnica), cosas: si(cosas), composicion: si(composicion), numero: si(numeroEn),
    /** Un aviso que llega de la base (en castellano): el suyo en inglés o, si no lo tiene, uno que valga para todo. */
    error: function (m) { return m && en() && !TEXTOS.hasOwnProperty(m) ? TEXTOS['No se ha podido conectar. Prueba otra vez.'] : t(m); },
    oir: function (f) { oyentes.push(f); },
    poner: function (x) { idioma = x === 'en' ? 'en' : 'es'; if (conPagina) { guardar(); pagina(); } oyentes.forEach(function (f) { f(idioma); }); },
    /** T1129 · El idioma con el que se abre la página, sin lo que haya elegido quien la usó antes (en el iPad, al acabar la reunión). */
    deEntrada: function () { if (!conPagina) return; try { sessionStorage.removeItem(CLAVE); } catch (e) { /* sin almacenamiento, nada que quitar */ } idioma = deEntrada(); pagina(); oyentes.forEach(function (f) { f(idioma); }); },
    TEXTOS: TEXTOS, frase: frase, sinAcentos: sinAcentos,
    /** T0798 · En inglés siempre: seColor dice si se sabe decir ese color (entero o alguno de sus trozos). */
    EN: { color: color, tecnica: tecnica, seColor: function (s) { return !!frase(s) || String(s || '').split(/\s*,\s*/).some(function (x) { return !!frase(x); }); } }
  };
  var enWeb = typeof window !== 'undefined' && typeof document !== 'undefined';
  var conPagina = enWeb && !(document.currentScript && document.currentScript.hasAttribute('data-solo-palabras'));
  if (!conPagina) { if (enWeb) window.TELAS_IDIOMA = I; else if (typeof module !== 'undefined') module.exports = I; return; }

  /* ======================= la página ======================= */

  function guardar() { try { sessionStorage.setItem(CLAVE, idioma); } catch (e) { /* el navegador no deja guardar: solo no se recuerda */ } }
  /** Pone en su idioma lo que está escrito en el HTML y marca el botón. */
  function pagina() {
    document.documentElement.lang = idioma;
    if (!pagina.titulo) pagina.titulo = document.title;
    document.title = t(pagina.titulo);
    [].forEach.call(document.querySelectorAll('[data-t]'), function (e) { e.textContent = t(e.getAttribute('data-t')); });
    [].forEach.call(document.querySelectorAll('[data-t-aria]'), function (e) { e.setAttribute('aria-label', t(e.getAttribute('data-t-aria'))); });
    [].forEach.call(document.querySelectorAll('[data-t-placeholder]'), function (e) { e.placeholder = t(e.getAttribute('data-t-placeholder')); });
    [].forEach.call(document.querySelectorAll('[data-idioma]'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-idioma') === idioma)); });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-idioma]');
    if (b && b.getAttribute('data-idioma') !== idioma) I.poner(b.getAttribute('data-idioma'));
  });
  function deEntrada() { return ((window.KANBAN || {}).reunion || (window.KANBAN || {}).publica) && !deAqui ? 'en' : 'es'; } // publica: la ficha del QR (T0806)
  var guardado = ''; try { guardado = sessionStorage.getItem(CLAVE) || ''; } catch (e) { /* sin nada guardado que valga, como la primera vez */ }
  // El iPad de la reunión (o el móvil del cliente, con el QR): el idioma del aparato. El catálogo de Marta, castellano.
  var deAqui = /^(es|ca|gl|eu)\b/i.test(navigator.language || 'es');
  idioma = guardado === 'en' || guardado === 'es' ? guardado : deEntrada();
  pagina();
  window.TELAS_IDIOMA = I;
})();
