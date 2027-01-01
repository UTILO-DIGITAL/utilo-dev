/*
 * El dibujo de la camiseta de Konamigas · T1118 · lo usan Equipos (konamigas/secciones/equipos.js) y Camisetas (equipaciones.js)
 *
 * Un equipo sale con la camiseta por delante y una jugadora con la suya por detrás, con su dorsal. El diseño (qué va en cada
 * sitio, los sponsors o las imágenes adjuntas) es del modelo que lleva su competición (MODELOS.DISENO, de Camisetas › Diseños)
 * y el color y la tinta, de cada equipo (COLORES). Las cifras son las de los dorsales de verdad (web/konamigas/dorsales).
 *
 *   KN_CAMISETA.dibujo({ hex, tinta, diseno, lado: 'f' | 'e', dorsal, mini })   el SVG, como texto. mini: para una lista.
 *     capitana: con el brazalete en la manga (T1215).
 *   KN_CAMISETA.muestras(sponsor, colores)  su logo en una camiseta clara y en una oscura (T1213).
 *   KN_CAMISETA.leer(texto)            el diseño de MODELOS.DISENO, limpio; vacío o roto, el de Konamigas sin sponsors.
 *   KN_CAMISETA.porCompeticion(filas)  de CAMISETAS_DISENOS: { ID de competición: diseño }.
 *   KN_CAMISETA.porModelo(filas)       lo mismo por modelo (con ID y DISENO: vale también MODELOS).
 *
 * El diseño: { modo: 'montar' | 'adjuntar', f: { alto, centro, bajo, manga }, e: { cuello, debajo, dorsal }, sp: [{ n, i }],
 * adj: { f, e, tinta } }. Cada sitio es [qué, tamaño]: qué, '' (nada), 'K' (el logo), 'lema' o el número de un sponsor;
 * tamaño, S, M o L; dorsal, solo su tamaño (T1213; sin él, M). De un sponsor, n es su nombre e i su logo. adj, las imágenes de delante y de detrás; tinta: teñidas con
 * la de cada camiseta. Se prueba en herramientas/probar-equipaciones.js.
 */
(function (raiz) {
  'use strict';

  /** Las cifras de los dorsales: [ancho, trazo], con 354 de alto. */
  var CIFRAS = [
    [163, 'M80.5 3.5 94.5 4.2 105.5 6.2 112.5 8.2 124.5 13.5 135.5 20.9 145.7 31.5 151.9 41.5 156.8 54.5 158.8 65.5 159.2 71.5 159.2 281.5 158.7 288.5 156.8 298.5 152.9 309.5 147.9 318.5 141.7 326.5 132.5 334.6 122.5 340.8 112.5 344.9 101.5 347.9 86.5 349.5 67.5 348.8 53.5 345.7 45.5 342.8 37.5 338.8 26.5 330.9 17.2 320.5 11.3 310.5 7.1 298.5 5.2 288.5 4.8 282.5 4.8 69.5 7.1 54.5 10.1 45.5 15.2 35.5 23.1 25.5 31.5 18.3 43.5 11.2 54.5 7.1 68.5 4.2ZM76.5 59.3 70.5 62.3 68.4 64.5 66.1 68.5 65.0 74.5 65.0 277.5 66.1 284.5 69.5 289.9 73.5 292.7 76.5 293.8 82.5 294.5 87.5 293.8 93.5 290.6 96.8 286.5 98.8 279.5 98.8 74.5 96.8 66.5 94.7 63.5 91.5 61.1 85.5 59.0ZM71.5 311.2 71.0 312.5 71.2 335.5 81.5 335.7 80.2 330.5 81.0 327.5 92.0 311.5 83.9 311.5 77.5 320.7 79.5 311.5ZM87.5 325.5 85.5 326.1 83.1 328.5 82.8 331.5 84.5 334.7 88.5 335.8 92.0 333.5 93.0 330.5 91.5 327.1Z'],
    [107, 'M56.5 4.5 57.5 3.8 102.5 3.8 103.0 4.5 103.0 347.5 102.5 350.0 41.5 350.0 40.5 349.5 40.5 82.5 39.5 81.2 6.5 85.5 5.5 85.5 5.0 84.5 5.3 33.5 23.5 28.9 36.5 22.8 47.5 15.1 53.9 8.5ZM61.5 311.2 60.8 312.5 61.0 335.5 70.5 335.8 71.3 335.5 70.0 330.5 71.2 326.5 81.9 311.5 73.5 311.6 67.5 320.6 67.2 319.5 69.1 311.5ZM77.5 325.5 75.5 326.0 73.5 327.7 72.5 331.5 74.5 334.9 78.5 335.8 81.9 333.5 82.8 330.5 81.5 327.5Z'],
    [166, 'M71.9 4.5 91.5 4.2 104.5 6.1 115.5 9.3 124.5 13.2 132.5 18.0 140.3 24.5 147.5 32.5 152.7 40.5 156.8 49.5 160.8 65.5 161.5 75.5 161.5 129.5 159.8 145.5 156.7 156.5 149.8 171.5 141.8 183.5 130.7 196.5 121.5 205.7 82.9 240.5 77.4 246.5 70.1 256.5 67.2 262.5 65.2 269.5 64.8 294.5 65.5 295.2 162.2 295.5 162.5 350.5 161.5 351.5 6.5 351.5 4.5 351.5 3.2 350.5 3.2 264.5 5.2 251.5 9.2 239.5 17.0 224.5 29.1 208.5 43.7 193.5 72.1 167.5 81.5 158.1 88.8 149.5 92.9 143.5 96.9 135.5 98.9 129.5 99.8 122.5 99.8 75.5 98.8 70.5 95.8 65.5 91.5 62.2 87.5 60.9 81.5 60.2 76.5 61.2 72.0 63.5 68.1 67.5 66.1 72.5 65.5 131.2 4.5 131.5 4.0 130.5 4.0 76.5 5.2 62.5 8.4 50.5 12.3 41.5 18.0 32.5 27.5 22.3 37.5 15.2 47.5 10.2 60.5 6.2ZM72.5 311.2 71.8 312.5 72.0 335.5 82.5 335.5 81.2 331.5 82.2 326.5 92.9 311.5 84.5 311.6 78.5 320.7 80.2 311.5ZM86.5 326.0 84.0 328.5 83.5 330.5 83.9 332.5 85.5 334.8 89.5 335.8 92.9 333.5 93.8 331.5 93.7 329.5 92.6 327.5 90.5 326.0 88.5 325.5Z'],
    [165, 'M69.6 4.5 83.5 3.6 95.5 4.2 102.5 5.2 110.5 7.2 119.5 10.3 133.5 18.1 138.5 22.1 144.8 28.5 152.9 40.5 157.9 52.5 160.8 69.5 160.9 125.5 159.0 137.5 154.9 148.5 150.6 155.5 143.5 163.6 134.0 170.5 133.5 172.5 134.0 173.5 139.5 177.1 145.5 182.3 150.8 188.5 156.7 198.5 160.8 211.5 161.8 219.5 161.8 282.5 159.8 296.5 157.8 303.5 152.8 314.5 145.8 324.5 137.5 332.6 128.5 338.9 118.5 343.8 105.5 347.8 92.5 349.8 74.5 349.8 57.5 346.9 43.5 341.7 30.5 333.7 20.3 323.5 17.2 319.5 12.1 310.5 7.2 296.5 5.2 281.5 5.5 231.4 63.5 231.1 65.5 231.4 65.8 232.5 66.1 281.5 69.2 288.5 71.5 290.9 76.5 293.7 81.5 294.8 85.5 294.8 90.5 293.7 95.5 290.9 98.5 287.5 100.8 282.5 101.2 216.5 100.7 213.5 97.6 207.5 92.5 203.4 86.5 201.5 46.5 201.2 45.5 200.5 45.5 147.5 46.5 146.5 85.5 146.5 89.5 145.7 93.5 143.8 97.0 140.5 98.9 137.5 100.5 129.5 100.5 76.5 99.9 70.5 97.8 65.5 92.5 61.0 88.5 59.4 83.5 58.8 75.5 60.3 72.5 62.1 69.2 65.5 66.9 72.5 66.5 118.8 7.5 119.0 6.1 118.5 6.2 70.5 6.8 64.5 10.1 49.5 15.1 38.5 23.5 26.9 29.5 21.1 37.5 15.3 52.5 8.3 59.5 6.3ZM75.5 311.8 75.0 312.5 75.0 335.5 75.5 336.2 85.5 336.0 84.3 330.5 85.1 327.5 96.0 312.5 94.5 311.8 87.5 312.2 81.5 320.9 83.6 312.5 82.5 311.9ZM89.5 326.5 87.0 329.5 87.2 333.5 89.5 335.7 93.5 335.9 96.7 332.5 96.7 329.5 93.5 326.2Z'],
    [178, 'M71.1 4.5 74.5 4.0 151.5 4.0 152.5 4.5 152.5 222.5 153.5 223.2 175.0 223.5 175.2 274.5 175.2 277.5 174.5 278.5 153.5 278.5 152.5 279.5 152.5 349.5 151.5 350.0 90.5 350.0 90.0 349.5 90.0 279.5 89.5 278.5 5.5 278.5 4.5 277.5 4.4 234.5 5.2 230.5ZM88.5 72.0 87.8 72.5 87.3 75.5 81.7 113.5 53.3 219.5 52.7 222.5 53.5 223.2 89.5 223.2 90.0 222.5 90.0 110.5 95.4 72.5ZM111.5 311.2 111.4 335.5 121.5 335.8 121.7 334.5 120.5 330.5 121.1 327.5 132.7 311.5 124.5 311.0 118.5 319.8 118.0 318.5 119.7 311.5ZM125.5 326.2 123.3 328.5 123.2 332.5 126.5 335.6 129.5 335.7 132.9 332.5 132.7 328.5 130.5 326.2 128.5 325.6Z'],
    [166, 'M5.5 5.5 6.5 4.8 158.5 4.8 159.8 5.5 159.5 60.5 67.5 60.8 67.0 61.5 67.0 131.5 65.8 137.5 70.5 137.8 72.5 131.5 77.5 126.1 82.5 122.2 92.5 117.1 103.5 114.2 111.5 113.5 126.5 115.1 133.5 117.3 140.5 121.0 147.3 126.5 151.8 131.5 156.7 139.5 158.8 144.5 161.8 157.5 162.2 282.5 159.9 298.5 157.7 305.5 153.5 314.5 149.8 320.5 144.5 327.1 138.5 332.9 130.5 338.8 123.5 342.7 113.5 346.7 105.5 348.8 93.5 350.8 73.5 350.9 57.5 347.9 45.5 343.7 33.5 337.0 22.5 327.3 16.2 319.5 13.2 314.5 8.1 302.5 5.3 290.5 4.5 281.5 4.5 237.5 5.5 237.0 65.5 237.0 66.0 237.5 66.0 278.5 68.0 286.5 72.5 291.8 76.5 293.9 80.5 294.8 86.5 294.8 90.5 293.7 96.5 289.5 99.6 284.5 100.8 279.5 100.9 185.5 98.8 177.5 95.5 173.3 89.5 170.0 85.5 169.2 80.5 169.5 73.5 172.2 70.1 175.5 68.0 179.5 67.0 184.5 67.0 203.5 66.5 204.8 5.8 204.5ZM73.5 312.2 72.5 313.5 72.5 336.5 73.5 337.0 82.5 337.0 83.2 336.5 81.9 332.5 82.5 328.5 93.8 312.5 85.5 312.2 79.5 321.2 79.2 319.5 80.9 312.5ZM86.5 327.5 85.3 328.5 84.0 331.5 84.3 333.5 85.5 335.3 87.5 336.7 89.5 337.0 92.5 335.8 94.0 333.5 94.3 331.5 93.1 328.5 90.5 326.9Z'],
    [163, 'M69.5 4.5 87.5 4.0 103.5 6.2 118.5 11.1 126.5 15.2 132.5 19.2 141.7 27.5 150.8 40.5 155.8 52.5 158.8 68.5 159.0 111.5 158.5 113.6 98.5 113.1 98.2 73.5 97.8 70.5 95.5 65.8 93.5 63.5 89.5 60.9 83.5 59.3 79.5 59.2 74.5 60.3 69.5 63.3 66.3 67.5 65.1 70.5 64.5 74.5 64.5 154.5 63.8 159.5 68.5 159.9 70.0 154.5 74.5 149.3 81.5 144.0 91.5 139.3 99.5 137.2 106.5 136.2 115.5 136.2 122.5 137.1 129.5 139.2 139.5 144.2 144.5 148.1 149.5 153.5 154.7 161.5 157.7 168.5 159.8 176.5 160.8 184.5 160.8 284.5 158.8 297.5 155.7 307.5 151.8 315.5 143.9 326.5 137.5 332.7 130.5 337.9 121.5 342.9 111.5 346.8 103.5 348.9 90.5 350.8 72.5 350.8 55.5 347.7 40.5 341.8 29.5 334.8 18.2 323.5 11.3 312.5 6.2 298.5 4.0 283.5 4.0 71.5 6.2 55.5 9.2 46.5 14.3 36.5 20.1 28.5 26.5 22.1 34.5 16.2 46.5 10.1 55.5 7.1ZM78.5 191.3 73.5 193.0 68.9 196.5 66.3 200.5 64.8 205.5 64.5 277.5 65.2 283.5 66.3 286.5 70.5 291.9 75.5 294.7 83.5 295.8 88.5 294.9 94.5 291.7 98.0 287.5 99.9 282.5 100.2 207.5 99.0 201.5 96.8 197.5 94.5 195.1 89.5 192.2 85.5 191.2ZM71.5 311.8 71.0 312.5 71.0 335.5 71.5 336.5 80.5 336.4 81.5 336.0 80.2 331.5 81.2 327.5 92.1 312.5 91.5 311.8 84.5 311.9 77.7 320.5 77.5 321.6 79.7 312.5ZM86.5 326.4 84.5 327.5 83.0 329.5 83.1 333.5 85.5 336.0 88.5 336.5 90.5 335.9 91.9 334.5 92.9 330.5 90.5 327.0 88.5 326.2Z'],
    [155, 'M4.5 5.5 7.5 5.0 149.5 5.0 151.0 5.5 150.9 53.5 76.8 349.5 75.5 351.0 10.5 351.0 10.0 350.5 83.2 62.5 82.5 62.0 5.5 62.0 4.5 61.5ZM39.5 312.2 38.8 313.5 38.8 336.5 39.5 337.0 48.5 337.0 49.6 336.5 48.0 331.5 49.2 327.5 59.9 312.5 51.5 312.6 45.5 321.8 45.2 320.5 47.2 312.5ZM53.5 327.1 51.0 329.5 50.5 332.5 51.1 334.5 52.5 335.9 54.5 336.9 56.5 336.9 59.5 335.1 60.8 331.5 59.5 328.7 57.5 327.1Z'],
    [165, 'M75.8 4.5 85.5 4.1 97.5 5.2 111.5 8.2 124.5 13.5 137.5 22.1 144.9 29.5 148.8 34.5 154.8 45.5 158.8 57.5 160.8 73.5 160.9 123.5 158.8 138.5 154.5 149.5 149.6 157.5 142.5 165.1 133.8 171.5 133.5 172.5 134.0 174.5 143.3 181.5 152.8 192.5 157.8 202.5 160.8 213.5 161.8 224.5 161.8 278.5 160.8 291.5 158.8 300.5 154.7 311.5 148.8 321.5 142.5 328.9 134.5 335.8 126.5 340.9 115.5 345.9 105.5 348.8 89.5 350.9 73.5 350.8 56.5 347.7 41.5 341.9 30.5 334.9 24.5 329.7 19.1 323.5 12.3 312.5 7.2 298.5 5.0 284.5 5.0 219.5 7.0 207.5 11.3 196.5 17.2 187.5 24.5 180.1 32.5 174.6 33.2 173.5 32.9 171.5 23.5 164.7 15.5 155.5 10.1 145.5 7.1 135.5 5.8 122.5 5.8 74.5 6.2 66.5 8.2 55.5 12.1 44.5 17.0 35.5 24.1 26.5 32.5 19.2 38.5 15.1 51.5 9.2 62.5 6.2ZM77.5 60.3 73.5 62.0 70.4 64.5 68.3 67.5 66.5 73.5 66.5 132.5 68.0 138.5 71.5 143.2 77.5 146.7 82.5 147.5 88.5 146.8 94.5 143.7 98.0 139.5 99.8 134.5 100.0 73.5 97.6 66.5 93.5 62.4 87.5 60.0 82.5 59.5ZM80.5 202.3 74.5 204.1 70.5 206.9 67.2 211.5 66.1 214.5 65.5 218.5 65.5 279.5 67.1 286.5 71.5 292.1 76.5 294.8 84.5 295.8 89.5 294.9 95.5 291.7 98.9 287.5 100.8 282.5 101.0 217.5 98.8 210.5 93.5 205.0 89.5 203.1 85.5 202.2ZM72.5 312.4 72.2 336.5 82.5 337.0 83.1 336.5 81.9 333.5 82.3 328.5 93.6 312.5 85.5 312.2 79.5 321.1 79.1 319.5 80.8 312.5ZM86.5 327.4 84.1 330.5 84.3 333.5 87.5 336.8 90.5 336.8 93.6 334.5 94.2 332.5 93.7 329.5 91.5 327.2 88.5 326.8Z'],
    [163, 'M72.7 4.5 90.5 4.2 108.5 7.3 121.5 12.2 134.5 20.2 144.8 30.5 149.7 37.5 152.9 43.5 157.8 57.5 159.8 72.5 159.8 283.5 157.8 298.5 153.7 310.5 148.9 319.5 141.5 328.9 132.5 336.7 124.5 341.7 112.5 346.7 100.5 349.7 89.5 351.0 72.5 350.8 60.5 348.9 52.5 346.7 38.5 340.5 27.5 332.7 18.2 322.5 11.3 310.5 7.3 298.5 5.2 283.5 5.2 242.5 7.5 241.8 65.5 241.8 66.0 242.5 66.0 281.5 67.2 286.5 69.5 290.2 73.5 293.7 76.5 294.9 81.5 295.9 88.5 294.9 91.5 293.8 95.3 290.5 97.9 286.5 98.8 283.5 99.2 200.5 100.3 195.5 99.5 195.0 95.5 195.4 93.6 201.5 89.5 205.9 81.5 211.8 75.5 214.7 69.5 216.8 58.5 218.8 47.5 218.9 40.5 217.7 33.5 215.6 27.5 212.8 20.5 207.9 15.2 202.5 11.0 196.5 7.1 188.5 4.2 177.5 3.6 171.5 3.2 75.5 5.2 58.5 9.1 46.5 13.1 38.5 17.1 32.5 24.5 24.3 33.5 17.2 42.5 12.2 52.5 8.3 65.5 5.2ZM81.5 59.5 75.5 60.2 71.5 62.0 68.5 64.3 65.2 69.5 64.0 74.5 64.3 150.5 66.1 155.5 69.5 159.8 74.5 162.8 79.5 164.0 84.5 163.9 88.5 162.9 93.5 159.9 95.8 157.5 98.0 153.5 99.2 146.5 98.8 72.5 97.0 67.5 93.5 63.3 87.5 60.1ZM70.5 312.5 70.9 336.5 81.5 336.5 80.0 332.5 80.5 328.5 84.2 322.5 92.0 312.5 83.5 312.1 77.5 321.2 77.1 320.5 79.2 312.5 78.5 312.0ZM86.5 326.5 83.2 328.5 82.1 331.5 84.2 335.5 87.5 336.7 90.5 335.6 91.5 334.5 92.4 330.5 90.5 327.4 87.5 326.2Z']
  ];
  var LOGO = '<path d="M394.79,841.75H0V.26l309.79-.26-94.53,343.27L437.27.37h313.24s-290.79,364.93-388.25,530.28c-97.46,165.35,32.54,311.1,32.54,311.1Z"/><circle cx="571.79" cy="664" r="178"/>';
  var RESTO = ' L186 33 C200 40 214 64 228 92 L198 110 L180 88 C182 132 183 200 183 246 C150 251 90 251 57 246 C57 200 58 132 60 88 L42 110 L12 92 C26 64 40 40 54 33 Z';
  var CUERPO = { f: 'M92 20 C98 45 142 45 148 20' + RESTO, e: 'M92 20 C104 28 136 28 148 20' + RESTO };
  var TAM = { S: 0.72, M: 1, L: 1.4 };
  /** T1213 · El dorsal en cada tamaño: su alto (y con algo debajo), dónde empieza y su ancho máximo; en mini, para una lista.
   *  El Medio es el de siempre. Con dos cifras anchas (88) no cabe entero: se estrecha hasta el ancho máximo. */
  var DORSAL = {
    S: { alto: 94, conDebajo: 88, y: 78, max: 102, mini: { alto: 112, y: 78, max: 98 } },
    M: { alto: 122, conDebajo: 108, y: 76, max: 102, mini: { alto: 142, y: 66, max: 98 } },
    L: { alto: 150, conDebajo: 122, y: 68, max: 118, mini: { alto: 164, y: 58, max: 114 } }
  };
  var SITIOS = { f: ['alto', 'centro', 'bajo', 'manga'], e: ['cuello', 'debajo'] };
  var MAX_SP = 6, SIN = '#6B6F96', BRAZALETE = ['#EAFF59', '#020252'];
  var nf = 0, puesto = false;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function color(h) {
    h = String(h || '').trim().replace(/^#?/, '#');
    if (/^#[0-9a-f]{3}$/i.test(h)) h = '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3];
    return /^#[0-9a-f]{6}$/i.test(h) ? h.toLowerCase() : '';
  }
  function rgb(h) { return [1, 3, 5].map(function (i) { return parseInt(h.slice(i, i + 2), 16); }); }
  function luz(h) { var c = rgb(h); return c[0] * 0.299 + c[1] * 0.587 + c[2] * 0.114; }
  function oscuro(h, f) { return '#' + rgb(h).map(function (v) { return Math.round(v * (1 - f)).toString(16).padStart(2, '0'); }).join(''); }
  /** La tinta de un color: su ESTAMPADO (un color o «Blanco», «Negro»); si no lo dice, la que se lee encima. */
  function tinta(hex, estampado) {
    var e = String(estampado || '').trim();
    return (/^#/.test(e) && color(e)) || (/^blanc/i.test(e) ? '#ffffff' : /^negr/i.test(e) ? '#000000' : hex && luz(hex) > 150 ? '#000000' : '#ffffff');
  }

  /** El de Konamigas sin sponsors: el de un modelo que aún no se ha diseñado. */
  function base() {
    return { modo: 'montar', f: { alto: ['K', 'M'], centro: ['lema', 'M'], bajo: ['', 'M'], manga: ['', 'M'] }, e: { cuello: ['K', 'M'], debajo: ['', 'M'], dorsal: 'M' }, sp: [], adj: { f: '', e: '', tinta: true } };
  }
  /** Solo se pinta una imagen de su almacenamiento o recién elegida, nunca otra cosa que venga escrita en el diseño. */
  function imagen(u) { u = String(u || ''); return /^https:\/\//i.test(u) || /^http:\/\/(localhost|127\.0\.0\.1)[:/]/i.test(u) || /^data:image\/png;base64,/i.test(u) ? u : ''; }
  function leer(x) {
    if (typeof x === 'string') { try { x = JSON.parse(x); } catch (e) { x = null; } }
    var d = base();
    if (!x || typeof x !== 'object' || Array.isArray(x)) return d;
    d.modo = x.modo === 'adjuntar' ? 'adjuntar' : 'montar';
    d.sp = (Array.isArray(x.sp) ? x.sp : []).slice(0, MAX_SP).map(function (s) { return { n: String((s && s.n) || '').slice(0, 24), i: imagen(s && s.i) }; });
    ['f', 'e'].forEach(function (l) {
      SITIOS[l].forEach(function (k) {
        var v = x[l] && x[l][k];
        if (!Array.isArray(v)) return;
        var q = String(v[0]);
        d[l][k] = [q === 'K' || q === 'lema' || (/^\d$/.test(q) && d.sp[+q]) ? q : '', TAM[v[1]] ? v[1] : 'M'];
      });
      d.adj[l] = imagen(x.adj && x.adj[l]);
    });
    d.e.dorsal = x.e && typeof x.e.dorsal === 'string' && TAM[x.e.dorsal] ? x.e.dorsal : 'M';
    d.adj.tinta = !(x.adj && x.adj.tinta === false);
    return d;
  }
  function porModelo(filas) { var r = {}; (filas || []).forEach(function (m) { r[m.ID] = leer(m.DISENO); }); return r; }
  function porCompeticion(filas) {
    var r = {};
    (filas || []).forEach(function (m) { var d = leer(m.DISENO); String(m.COMPETICIONES || '').split(',').filter(Boolean).forEach(function (c) { r[c.trim()] = d; }); });
    return r;
  }

  /** Los trazos que se repiten van una vez en la página y cada camiseta los usa: una lista de 400 pesa poco. */
  function piezas() {
    if (puesto || typeof document === 'undefined') return;
    try {
      var s = document.createElement('div');
      s.setAttribute('aria-hidden', 'true'); s.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
      s.innerHTML = '<svg width="0" height="0"><defs>' + CIFRAS.map(function (c, i) { return '<path id="kc-' + i + '" fill-rule="evenodd" d="' + c[1] + '"/>'; }).join('') +
        '<g id="kc-K">' + LOGO + '</g><path id="kc-f" d="' + CUERPO.f + '"/><path id="kc-e" d="' + CUERPO.e + '"/></defs></svg>';
      document.body.appendChild(s); puesto = true;
    } catch (e) {}
  }

  function foto(src, x, y, w, h, ti) {
    var caja = ' href="' + esc(src) + '" x="' + (x - w / 2) + '" y="' + (y - h / 2) + '" width="' + w + '" height="' + h + '"/>';
    if (!ti) return '<image' + caja;
    var id = 'kc-t' + (++nf), c = rgb(ti).map(function (v) { return v / 255; });
    return '<filter id="' + id + '" color-interpolation-filters="sRGB"><feColorMatrix values="0 0 0 0 ' + c[0] + ' 0 0 0 0 ' + c[1] + ' 0 0 0 0 ' + c[2] + ' 0 0 0 1 0"/></filter><image filter="url(#' + id + ')"' + caja;
  }
  /** Lo de un sitio, centrado en x, y; w, su ancho con el tamaño medio. */
  function pieza(v, d, x, y, w, ti) {
    var q = v[0], a = w * TAM[v[1]];
    if (q === '') return '';
    if (q === 'K') { var h = Math.min(a * 0.62, 46), s = h / 842; return '<use href="#kc-K" fill="' + ti + '" transform="translate(' + (x - 375 * s) + ' ' + (y - h / 2) + ') scale(' + s + ')"/>'; }
    if (q === 'lema') {
      return '<g fill="' + ti + '" text-anchor="middle"><text x="' + x + '" y="' + (y - 1) + '" font-family="Montserrat,sans-serif" font-weight="900" font-size="' + a * 0.15 + '" textLength="' + a + '" lengthAdjust="spacingAndGlyphs">COOL GIRLS</text>' +
        '<text x="' + x + '" y="' + (y + a * 0.17) + '" font-family="\'Permanent Marker\',cursive" font-size="' + a * 0.15 + '" textLength="' + a + '" lengthAdjust="spacingAndGlyphs">PLAY FOOTBALL</text></g>';
    }
    var sp = d.sp[+q];
    if (!sp) return '';
    if (sp.i) return foto(sp.i, x, y, a, a * 0.5, ti);
    if (!sp.n) return '';
    var fs = Math.min(a / (sp.n.length * 0.72), a * 0.3);
    return '<text x="' + x + '" y="' + (y + fs * 0.36) + '" text-anchor="middle" fill="' + ti + '" font-family="Montserrat,sans-serif" font-weight="800" font-size="' + fs + '" textLength="' + Math.min(a, sp.n.length * fs * 0.72) + '" lengthAdjust="spacingAndGlyphs">' + esc(sp.n) + '</text>';
  }
  function dorsal(t, d, mini, ti) {
    var q = DORSAL[d.e.dorsal] || DORSAL.M, alto = mini ? q.mini.alto : d.modo !== 'adjuntar' && d.e.debajo[0] !== '' ? q.conDebajo : q.alto;
    var y = mini ? q.mini.y : q.y, max = mini ? q.mini.max : q.max, g = mini ? 4 : 6, s = alto / 354;
    var w = t.split('').reduce(function (n, c) { return n + CIFRAS[+c][0] * s; }, 0) + g * (t.length - 1), fx = w > max ? max / w : 1, x = 120 - w * fx / 2;
    return t.split('').map(function (c) {
      var h = '<use href="#kc-' + c + '" fill="' + ti + '" transform="translate(' + x.toFixed(2) + ' ' + y + ') scale(' + (s * fx).toFixed(4) + ' ' + s.toFixed(4) + ')"/>';
      x += (CIFRAS[+c][0] * s + g) * fx;
      return h;
    }).join('');
  }

  /** T1215 · El brazalete, en su brazo izquierdo: por detrás se ve a la izquierda y por delante, a la derecha. Una cinta recta y
   *  paralela al puño (12,92 a 42,110: 31 grados), entre el puño y la axila para que no le falte ninguna esquina; se recorta con
   *  la manga, lleva su misma sombra y, encima, el contorno de la camiseta. La C es un trazo, no una letra: no depende de la fuente. */
  function brazalete(l, ln, grosor) {
    var id = 'kc-b' + (++nf), x = l === 'e', manga = 'M54 33 C40 40 26 64 12 92 L42 110 L60 88', giro = 'transform="translate(36 87.2) rotate(30.96)';
    return '<clipPath id="' + id + '"><path d="' + manga + ' C60 70 58 52 54 33Z"/></clipPath><g class="kc-brazalete"' + (x ? '' : ' transform="translate(240 0) scale(-1 1)"') + '><g clip-path="url(#' + id + ')">' +
      '<g ' + giro + '"><path d="M-40 -10.5h80v21h-80Z" fill="' + BRAZALETE[1] + '"/><path d="M-40 -7.8h80v15.6h-80Z" fill="' + BRAZALETE[0] + '"/></g><path d="M42 110 L60 88 L57 72 L36 106Z" fill="#000" opacity=".12"/></g>' +
      '<path d="' + manga + '" fill="none" stroke="' + ln + '" stroke-width="' + grosor + '" stroke-linejoin="round"/>' +
      '<path d="M3.6 -3 A4.3 4.3 0 1 0 3.6 3" fill="none" stroke="' + BRAZALETE[1] + '" stroke-width="3" ' + giro + (x ? '' : ' scale(-1 1)') + '"/></g>';
  }

  /** T1213 · El logo de un sponsor en la tela más clara y en la más oscura de los colores que hay (sin ellos, blanco y negro). */
  function muestras(sp, colores) {
    var cs = (colores || []).map(function (c) { return { h: color(c.COLOR_HEX), e: c.ESTAMPADO }; }).filter(function (c) { return c.h; })
      .sort(function (a, b) { return luz(b.h) - luz(a.h); });
    var clara = cs.filter(function (c) { return tinta(c.h, c.e) === '#000000'; })[0] || { h: '#ffffff' };
    var oscura = cs.filter(function (c) { return tinta(c.h, c.e) === '#ffffff'; }).pop() || { h: '#000000' };
    return [clara, oscura].map(function (c) {
      return '<svg viewBox="0 0 120 64" aria-hidden="true"><rect width="120" height="64" fill="' + c.h + '"/>' + pieza(['0', 'M'], { sp: [sp] }, 60, 32, 84, tinta(c.h, c.e)) + '</svg>';
    });
  }

  function dibujo(o) {
    piezas();
    var hex = color(o.hex), sin = !hex, d = o.diseno || base(), l = o.lado === 'e' ? 'e' : 'f', mini = !!o.mini;
    var ti = sin ? SIN : tinta(hex, o.tinta), cl = sin || luz(hex) > 150, ln = sin ? SIN : luz(hex) < 30 ? '#55586b' : oscuro(hex, cl ? 0.26 : 0.38);
    if (sin) hex = '#ffffff';
    var h = '<svg viewBox="8 12 224 242">';
    if (l === 'f') h += '<path d="M92 20 C104 28 136 28 148 20 C142 45 98 45 92 20Z" fill="' + oscuro(hex, 0.45) + '"/>';
    h += '<use href="#kc-' + l + '" fill="' + hex + '" stroke="' + ln + '" stroke-width="' + (mini ? 4 : 1.8) + '" stroke-linejoin="round"' + (sin ? ' stroke-dasharray="9 7"' : '') + '/>';
    if (!sin) {
      h += '<path d="M60 88 C58 140 58 200 57 246 L72 248 C70 196 70 140 76 104Z M180 88 C182 140 182 200 183 246 L172 248 C174 196 172 140 168 104Z M42 110 L60 88 L57 72 L36 106Z M198 110 L180 88 L183 72 L204 106Z" fill="#000" opacity="' + (cl ? 0.07 : 0.16) + '"/>';
      if (!mini) h += '<g fill="none" stroke="' + ln + '" stroke-width="1.3"><path d="M54 33 C58 52 60 70 60 88 M186 33 C182 52 180 70 180 88 M18 85 L47 102 M222 85 L193 102"/><path d="M57 239 C90 244 150 244 183 239" stroke-dasharray="3 2.5"/><path d="' + (l === 'f' ? 'M88 19 C94 52 146 52 152 19' : 'M89 19 C102 35 138 35 151 19') + '"/></g>';
    }
    var adj = d.modo === 'adjuntar' && d.adj[l], z = mini ? 1.3 : 1;
    var ancho = function (v) { return Math.min(74 * z, v[1] === 'L' ? 74 : 96); };
    if (sin && l === 'f') adj = '';
    else if (adj) h += foto(adj, 120, 146, 112, 176, d.adj.tinta ? ti : '');
    else if (l === 'f') {
      h += pieza(d.f.alto, d, 120, 72, 34 * z, ti) + pieza(d.f.centro, d, 120, 118, ancho(d.f.centro), ti) + pieza(d.f.bajo, d, 120, 172, ancho(d.f.bajo), ti);
      if (d.f.manga[0] !== '') h += '<g transform="rotate(-52 207 80)">' + pieza(d.f.manga, d, 207, 80, 26, ti) + '</g>';
    } else if (!mini) h += pieza(d.e.cuello, d, 120, 51, 18, ti);
    if (l === 'e') {
      var t = /^\d{1,3}$/.test(String(o.dorsal == null ? '' : o.dorsal).trim()) ? String(o.dorsal).trim() : '';
      if (t) h += dorsal(t, d, mini, ti);
      else if (o.dorsal !== null) h += '<path d="M98 140h44" stroke="' + ti + '" stroke-width="11" stroke-dasharray="16 12"/>';
      if (!adj && !mini) h += pieza(d.e.debajo, d, 120, 214, 70, ti);
    }
    if (o.capitana && !sin) h += brazalete(l, ln, mini ? 4 : 1.8);
    return '<span class="kc' + (sin ? ' kc-sin' : '') + '" aria-hidden="true">' + h + '</svg></span>';
  }

  var API = { dibujo: dibujo, leer: leer, base: base, porModelo: porModelo, porCompeticion: porCompeticion, tinta: tinta, color: color, SITIOS: SITIOS, MAX_SP: MAX_SP, CIFRAS: CIFRAS, LOGO: LOGO, BRAZALETE: BRAZALETE, piezas: piezas }; // T1137: las cifras y sus trazos (y T1238: los colores del brazalete), para la camiseta de tela de la web pública
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  if (raiz) raiz.KN_CAMISETA = API;
  API.muestras = muestras; // T1213
})(typeof window !== 'undefined' ? window : null);
