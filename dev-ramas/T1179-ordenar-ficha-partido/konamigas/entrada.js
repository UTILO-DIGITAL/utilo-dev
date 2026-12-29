/*
 * La entrada de Mi portal · T1137 · web/konamigas/entrada.js de utilo-apps
 *
 * La pantalla de entrar de la plataforma (nucleo/nucleo.js, KANBAN.entrada), con la cabecera de las webs de Konamigas
 * (cabecera.js), para volver a Competiciones o a Inscripciones, y en castellano, catalán e inglés. Solo la entrada: dentro, la
 * plataforma es la de siempre, en castellano. Cada frase, tal como está en nucleo.js y acceso-supabase.js (lo mira
 * herramientas/probar-web-konamigas.js); la que falte sale en castellano.
 */
(function (raiz) {
  'use strict';
  var T = {
    'Konamigas': ['Mi portal', 'El meu portal', 'My portal'],
    'Konamigas DEV': ['Mi portal (DEV)', 'El meu portal (DEV)', 'My portal (DEV)'],
    'Hola, {N}. Te enviamos un código a tu correo para volver a entrar.': ['', 'Hola, {N}. T\'enviem un codi al correu per tornar a entrar.', 'Hi, {N}. We\'ll email you a code to log in again.'],
    'Escribe tu correo y te enviamos un código para entrar. Sin contraseñas.': ['', 'Escriu el teu correu i t\'enviem un codi per entrar. Sense contrasenyes.', 'Enter your email and we\'ll send you a code to log in. No passwords.'],
    'Tu correo': ['', 'El teu correu', 'Your email'],
    'Enviarme un código': ['', 'Envia\'m un codi', 'Send me a code'],
    'Enviando…': ['', 'Enviant…', 'Sending…'],
    'o': ['', 'o', 'or'],
    'Continuar con Google': ['', 'Continua amb Google', 'Continue with Google'],
    'Entrar con Google': ['', 'Entra amb Google', 'Log in with Google'],
    'Entrando…': ['', 'Entrant…', 'Logging in…'],
    'Te hemos enviado un código a {C}. Escríbelo aquí: caduca en 10 minutos.': ['', 'T\'hem enviat un codi a {C}. Escriu-lo aquí: caduca en 10 minuts.', 'We\'ve sent a code to {C}. Enter it here: it expires in 10 minutes.'],
    'Código': ['', 'Codi', 'Code'],
    'Entrar': ['', 'Entra', 'Log in'],
    '¿No te llega? Mira en el correo no deseado. Si tampoco está, puede que ese correo no sea el que diste al apuntarte: pídeselo a quien te dio de alta.': ['', 'No t\'arriba? Mira al correu brossa. Si tampoc hi és, potser aquest correu no és el que vas donar en apuntar-te: demana-ho a qui et va donar d\'alta.', 'Nothing yet? Check your spam folder. If it isn\'t there, this may not be the email you signed up with: ask the person who registered you.'],
    'Enviarme otro código': ['', 'Envia\'m un altre codi', 'Send me another code'],
    'Usar otro correo': ['', 'Canvia el correu', 'Use another email'],
    'Enviado: mira tu correo': ['', 'Enviat: mira el correu', 'Sent: check your email'],
    'Escribe tu correo entero (nombre@dominio.com).': ['', 'Escriu el correu sencer (nom@domini.com).', 'Enter your full email (name@domain.com).'],
    'Has pedido muchos códigos seguidos: espera unos minutos y vuelve a pedirlo.': ['', 'Has demanat molts codis seguits: espera uns minuts i torna-ho a demanar.', 'You\'ve asked for too many codes: wait a few minutes and try again.'],
    'No hay conexión: revisa internet y vuelve a pedir el código.': ['', 'No hi ha connexió: revisa internet i torna a demanar el codi.', 'No connection: check your internet and ask for the code again.'],
    'El código son las cifras que te han llegado al correo.': ['', 'El codi són les xifres que t\'han arribat al correu.', 'The code is the digits we sent to your email.'],
    'Has probado demasiadas veces: espera unos minutos y pide otro código.': ['', 'Ho has provat massa vegades: espera uns minuts i demana un altre codi.', 'Too many attempts: wait a few minutes and ask for another code.'],
    'El código no es ese o ha caducado. Revísalo o pide otro.': ['', 'El codi no és aquest o ha caducat. Revisa\'l o demana\'n un altre.', 'That code is wrong or has expired. Check it or ask for another one.'],
    'No hay conexión: revisa internet y vuelve a probar.': ['', 'No hi ha connexió: revisa internet i torna-ho a provar.', 'No connection: check your internet and try again.'],
    // T1171 · el código que no sale y quien aún no tiene ningún papel
    'No hemos podido enviarte el código. No es cosa tuya: vuelve a intentarlo en un momento.': ['', 'No t\'hem pogut enviar el codi. No és cosa teva: torna-ho a provar d\'aquí a un moment.', 'We couldn\'t send you the code. It\'s not you: try again in a moment.'],
    'Volver a intentarlo': ['', 'Torna-ho a provar', 'Try again'],
    'Si sigue sin salir, escríbenos por WhatsApp, {W}.': ['', 'Si continua sense sortir, escriu-nos per WhatsApp, {W}.', 'If it still doesn\'t work, message us on WhatsApp, {W}.'],
    '¿No te llega? Mira en el correo no deseado. Si tampoco está, puede que ese correo no sea el que diste al apuntarte: escríbenos por WhatsApp, {W}.': ['', 'No t\'arriba? Mira al correu brossa. Si tampoc hi és, potser aquest correu no és el que vas donar en apuntar-te: escriu-nos per WhatsApp, {W}.', 'Nothing there? Check your spam folder. If it isn\'t there either, this may not be the email you signed up with: message us on WhatsApp, {W}.'],
    'Hola, {N}. Aún no tienes nada activado en el portal.': ['', 'Hola, {N}. Encara no tens res activat al portal.', 'Hi, {N}. You don\'t have anything set up in the portal yet.'],
    'Aún no tienes nada activado en el portal.': ['', 'Encara no tens res activat al portal.', 'You don\'t have anything set up in the portal yet.'],
    'Escríbenos y te lo activamos. Has entrado con {C}.': ['', 'Escriu-nos i t\'ho activem. Has entrat amb {C}.', 'Message us and we\'ll set it up. You logged in with {C}.'],
    'Escríbenos y te lo activamos.': ['', 'Escriu-nos i t\'ho activem.', 'Message us and we\'ll set it up.'],
    'Escribir por WhatsApp': ['', 'Escriu per WhatsApp', 'Message us on WhatsApp'],
    'Hola, soy {N}. He entrado con {C} y aún no tengo nada activado.': ['', 'Hola, soc {N}. He entrat amb {C} i encara no tinc res activat.', 'Hi, I\'m {N}. I logged in with {C} and I don\'t have anything set up yet.'],
    'Hola. He entrado con {C} y aún no tengo nada activado.': ['', 'Hola. He entrat amb {C} i encara no tinc res activat.', 'Hi. I logged in with {C} and I don\'t have anything set up yet.'],
    'Entrar con otro correo': ['', 'Entra amb un altre correu', 'Log in with another email']
  };
  function textos(frase, idioma) { return (T[frase] || [])[['es', 'ca', 'en'].indexOf(idioma)] || ''; }

  if (typeof module !== 'undefined' && module.exports) { module.exports = { T: T, textos: textos }; return; }
  var CAB = raiz.KN_CABECERA, yo = (document.currentScript && document.currentScript.src) || '';
  raiz.KN_ENTRADA = {
    textos: function (f) { return textos(f, CAB.idioma()); },
    alCambiar: function (f) { CAB.alCambiar(f); },
    montar: function () { CAB.montar('portal', yo.replace(/[^/]*$/, 'logotipo.svg?v=1')); }
  };
})(typeof window !== 'undefined' ? window : null);
