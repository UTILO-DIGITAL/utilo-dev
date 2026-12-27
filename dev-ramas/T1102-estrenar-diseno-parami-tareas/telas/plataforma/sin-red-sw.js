/*
 * El service worker del catálogo y del iPad de la reunión · T0802 · web/telas/plataforma/sin-red-sw.js
 *
 * Guarda en el aparato la página, lo que carga y las fotos de las telas, para abrirlas sin conexión. Lo registra
 * reunion/sin-red.js, solo para plataforma/catalogo/ y plataforma/reunion/ (cada una con su copia); la app no pasa por aquí.
 * - La página: de la red; si no contesta en 4 s, la guardada. La guardada solo se cambia por otra cuando está entera (ella y todo
 *   lo que carga): un corte a medias no deja una página coja.
 * - Lo que carga con su huella (?v=, no cambia nunca) y las fotos: lo guardado primero.
 * - Lo demás de la web: de la red y, si no hay, lo guardado.
 * - Las llamadas a la base (los datos) no pasan por aquí: las guarda la página (reunion/sin-red-marta.js, sin-red-ipad.js).
 * Mensajes (por un MessagePort, contesta { bien, mal: [direcciones] }):
 *   { tipo: 'pagina', extras: [...] }   guarda la página, lo que carga y esas direcciones
 *   { tipo: 'guardar', urls: [...] }    guarda las que falten (fotos)
 *   { tipo: 'limpiar', urls: [...] }    quita las fotos que no estén en la lista
 */
'use strict';
const PAGINA = self.registration.scope;
const CAJA = 'telas-sin-red:' + new URL(PAGINA).pathname;
const ESPERA = 4000;

const deFuentes = (u) => u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com';
const esFoto = (u) => u.origin !== self.location.origin && !deFuentes(u) && (/\/storage\/v1\/object\/public\//.test(u.pathname) || /(^|\.)(drive\.google|googleusercontent)\.com$/.test(u.hostname));
const conHuella = (u) => /^[0-9a-f]{10}$/.test(u.searchParams.get('v') || '');

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (e.request.mode === 'navigate') { if (e.request.url.startsWith(PAGINA)) e.respondWith(redPrimero(e.request, PAGINA)); return; }
  if (esFoto(u)) return e.respondWith(foto(e.request, u));
  if (deFuentes(u) || (u.origin === self.location.origin && conHuella(u))) return e.respondWith(guardadoPrimero(e.request));
  if (u.origin === self.location.origin && /\.(css|js|json|webmanifest|png|jpe?g|svg|woff2?)$/.test(u.pathname)) e.respondWith(redPrimero(e.request, e.request.url));
});

async function guardadoPrimero(r) {
  const c = await caches.open(CAJA);
  return (await c.match(r.url, { ignoreVary: true })) || fetch(r).catch(async (e) => {
    // La red ha dado una página nueva y se ha cortado antes que sus archivos: mejor el de antes que ninguno.
    const antes = await c.match(r.url, { ignoreSearch: new URL(r.url).origin === self.location.origin, ignoreVary: true });
    if (antes) return antes;
    throw e;
  });
}
async function redPrimero(r, clave) {
  const c = await caches.open(CAJA), hay = await c.match(clave, { ignoreVary: true });
  const red = fetch(r);
  if (!hay) return red;
  return Promise.race([red.then((x) => (x.ok ? x : hay)), new Promise((bien) => setTimeout(() => bien(hay), ESPERA))]).catch(() => hay);
}
async function foto(r, u) {
  const c = await caches.open(CAJA), hay = await c.match(r.url, { ignoreVary: true });
  if (hay && !(r.mode === 'cors' && hay.type === 'opaque')) return hay;
  try { return await fetch(r); } catch (e) {
    const pequena = await c.match(r.url.replace(/-g\.(\w+)$/, '-m.$1'), { ignoreVary: true }); // la grande no llegó a guardarse
    if (pequena) return pequena;
    throw e;
  }
}

self.addEventListener('message', (e) => {
  const m = e.data || {}, puerto = e.ports[0];
  if (!puerto) return;
  const hacer = m.tipo === 'pagina' ? pagina(m.extras || []) : m.tipo === 'guardar' ? guardar(m.urls || []) : m.tipo === 'limpiar' ? limpiar(m.urls || []) : null;
  if (hacer) e.waitUntil(hacer.then((r) => puerto.postMessage(r), (x) => puerto.postMessage({ bien: 0, mal: ['*'], error: String(x) })));
});

async function traer(url) {
  let r = null;
  try { r = await fetch(url, { mode: 'cors', credentials: 'omit' }); } catch (e) {
    if (!esFoto(new URL(url))) throw e;
    r = await fetch(url, { mode: 'no-cors', credentials: 'omit' }); // una foto de Drive no se deja leer, pero sí enseñar
  }
  if (!r.ok && r.type !== 'opaque') throw new Error(r.status + ' ' + url);
  return r;
}
async function guardar(urls) {
  const c = await caches.open(CAJA), mal = [];
  await Promise.all(urls.map(async (u) => {
    try { if (!(await c.match(u, { ignoreVary: true }))) await c.put(u, await traer(u)); } catch (e) { mal.push(u); }
  }));
  return { bien: urls.length - mal.length, mal };
}
/** Lo que pide una hoja: sus @import y, en la de Google Fonts, las letras latinas (si no las separa, todas). */
function delasHojas(css, base) {
  const v = [...css.matchAll(/@import\s+(?:url\()?["']?([^"')]+)["']?\)?/g)].map((m) => new URL(m[1], base).href);
  if (new URL(base).hostname !== 'fonts.googleapis.com') return v.filter((x) => { const u = new URL(x); return deFuentes(u) || u.origin === self.location.origin; });
  const latinas = css.split('/*').filter((b) => /^ latin \*\//.test(b)).join('') || css;
  return [...latinas.matchAll(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/g)].map((m) => m[1]);
}
async function pagina(extras) {
  const r = await fetch(PAGINA, { cache: 'no-cache' });
  if (!r.ok) throw new Error('página: ' + r.status);
  const html = await r.clone().text(), suyas = new Set(extras);
  for (const m of html.matchAll(/(?:src|href)="([^"#]+)"/g)) {
    const u = new URL(m[1], PAGINA);
    if (u.origin === self.location.origin && /\.(css|js|webmanifest|png)$/.test(u.pathname)) suyas.add(u.href);
  }
  const c = await caches.open(CAJA), mal = [];
  // Las hojas que piden otras y las letras de Google (Safari no dice cuáles ha cargado).
  for (const x of suyas) {
    const u = new URL(x);
    if (!/\.css$/.test(u.pathname) && u.hostname !== 'fonts.googleapis.com') continue;
    try { delasHojas(await (await fetch(x, { mode: 'cors', credentials: 'omit' })).text(), x).forEach((y) => suyas.add(y)); } catch (e) { mal.push(x); }
  }
  await Promise.all([...suyas].map(async (x) => {
    const u = new URL(x);
    try { if (!((conHuella(u) || deFuentes(u)) && (await c.match(x, { ignoreVary: true })))) await c.put(x, await traer(x)); } catch (e) { mal.push(x); }
  }));
  if (mal.length) return { bien: suyas.size - mal.length, mal };
  await c.put(PAGINA, r);
  // Lo de versiones de antes de la página, fuera.
  for (const k of await c.keys()) { const u = new URL(k.url); if (u.origin === self.location.origin && k.url !== PAGINA && !suyas.has(k.url)) await c.delete(k); }
  return { bien: suyas.size, mal };
}
async function limpiar(urls) {
  const c = await caches.open(CAJA), van = new Set(urls);
  for (const k of await c.keys()) if (esFoto(new URL(k.url)) && !van.has(k.url)) await c.delete(k);
  return { bien: urls.length, mal: [] };
}
