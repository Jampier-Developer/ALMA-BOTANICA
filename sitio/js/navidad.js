/* ── NAVIDAD 2026 ──────────────────────────────────────────────────
   Tema de temporada. Se enciende y se apaga SOLO por fecha, aunque nadie
   toque el código: del 1 de diciembre de 2026 al 6 de enero de 2027
   (Reyes), a medianoche hora Colombia. Fuera de esas fechas este archivo
   no hace nada (ni una clase, ni un elemento).

   Es el hermano de lo que fue Halloween 2026 (commit 105ea37): misma
   forma de encenderse, misma entrada a pantalla completa y mismos
   ganchos con el resto del sitio.

   Qué trae (los estilos están en css/navidad.css, todos colgados de
   html.navidad, así que sin esa clase no se aplica ninguno):

   - La entrada "Noche de nieve" (solo en la portada, la que lleva
     data-intro en su <script>): cielo de noche, estrella de Belén, nieve
     que cae, una guirnalda de luces, el árbol de romero en su matera,
     regalos y el muñeco de nieve con brazos de romero y gorro de Papá
     Noel, que saluda y se ríe si lo tocan. Sale al entrar y al recargar,
     NO al volver desde otra página del sitio ni al dar atrás. Se salta
     con "Saltar", tocando fuera del muñeco o con Escape.
   - La decoración: píldora "Edición Navidad", nieve suave cayendo por
     toda la página, guirnaldas de luces en la portada y en el pie,
     ramitos de acebo y romero en las esquinas, esferas que se mecen
     colgadas de su cinta, nieve sobre las fotos de los productos, gorro de Papá Noel en el logo y en el
     botón de WhatsApp, y el saludo del pie.
   - La 404: "¡Brrr! Esta página se congeló".

   El banner de cookies espera a que termine la entrada (js/cookies.js
   mira html.intro-activa y el aviso 'alma:intro-terminada'): mientras se
   pide el consentimiento no puede haber nada encima.

   No guarda nada en el navegador (ni cookies ni localStorage).

   Para verlo fuera de fechas (pruebas, o el año que viene): ?navidad=1
   Para quitarlo del todo, ver el README, "Navidad 2026". */
(function () {
  'use strict';

  var INICIO = Date.parse('2026-12-01T00:00:00-05:00');
  var FIN    = Date.parse('2027-01-07T00:00:00-05:00');   /* acaba el 6 de enero a las 23:59 */

  var forzado = false;
  try { forzado = new URLSearchParams(location.search).get('navidad') === '1'; } catch (_) {}
  var ahora = Date.now();
  if (!forzado && (ahora < INICIO || ahora >= FIN)) return;

  var html = document.documentElement;
  var script = document.currentScript;
  var quiereIntro = !!(script && script.hasAttribute('data-intro'));
  var menosMovimiento = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  html.classList.add('navidad');

  /* ── ¿Sale la entrada? ───────────────────────────────────────────
     Al entrar desde fuera (Google, Instagram, WhatsApp, escribiendo la
     dirección) y al recargar, sí. Al volver desde el catálogo o una
     política, o con el botón Atrás, no: quien está comprando no tiene
     por qué ver al muñeco cada vez. */
  function tipoDeCarga() {
    try {
      var nav = performance.getEntriesByType('navigation')[0];
      if (nav && nav.type) return nav.type;
    } catch (_) {}
    try {
      var t = performance.navigation.type;
      return t === 1 ? 'reload' : (t === 2 ? 'back_forward' : 'navigate');
    } catch (_) { return 'navigate'; }
  }
  function debeSalirIntro() {
    if (!quiereIntro) return false;
    var tipo = tipoDeCarga();
    if (tipo === 'reload') return true;
    if (tipo === 'back_forward') return false;
    try {
      if (document.referrer && new URL(document.referrer).host === location.host) return false;
    } catch (_) {}
    return true;
  }
  var conIntro = debeSalirIntro();

  /* La tapa (html.nv-tapa::after) es la noche de fondo desde el primer
     pintado, para que no se vea la página un instante antes de la entrada.
     Si algo fallara, el CSS la desvanece sola a los 5 s. */
  if (conIntro) html.classList.add('intro-activa', 'nv-tapa');

  function crear(etiqueta, clase, contenido) {
    var el = document.createElement(etiqueta);
    if (clase) el.className = clase;
    if (contenido) el.innerHTML = contenido;
    return el;
  }

  /* Un contador da ids únicos a los degradados: hay varios dibujos
     iguales a la vez y la entrada se borra al terminar; si compartieran
     id, los demás se quedarían sin relleno. */
  var cuenta = 0;
  function nuevoId(p) { return 'nv' + p + (++cuenta); }

  /* ── Dibujos ─────────────────────────────────────────────────────
     Todo es SVG a mano: nada de imágenes nuevas que descargar. */

  /* Una ramita de romero: el tallo es una curva (x1,y1)→(x2,y2) con
     control (cx,cy), y las hojitas van a lado y lado, cada vez más
     pequeñas hacia la punta. Es el sello de la marca en toda la
     decoración: los brazos del muñeco, el árbol y los ramitos. */
  function romero(x1, y1, cx, cy, x2, y2, n, largo, tonoTallo, tonoHoja) {
    var s = '<path d="M' + x1 + ' ' + y1 + 'Q' + cx + ' ' + cy + ' ' + x2 + ' ' + y2 +
      '" fill="none" stroke="' + tonoTallo + '" stroke-width="2" stroke-linecap="round"/>';
    for (var i = 1; i <= n; i++) {
      var t = i / (n + 1);
      var u = 1 - t;
      var x = u * u * x1 + 2 * u * t * cx + t * t * x2;
      var y = u * u * y1 + 2 * u * t * cy + t * t * y2;
      var dx = 2 * u * (cx - x1) + 2 * t * (x2 - cx);
      var dy = 2 * u * (cy - y1) + 2 * t * (y2 - cy);
      var ang = Math.atan2(dy, dx) * 180 / Math.PI;
      var l = largo * (1 - t * 0.45);
      var lado = (i % 2 ? 1 : -1);
      var giro = ang + lado * 48;
      var hx = x + Math.cos(giro * Math.PI / 180) * l * 0.5;
      var hy = y + Math.sin(giro * Math.PI / 180) * l * 0.5;
      s += '<ellipse cx="' + hx.toFixed(1) + '" cy="' + hy.toFixed(1) + '" rx="' + (l / 2).toFixed(1) +
        '" ry="' + (l / 6.5).toFixed(1) + '" transform="rotate(' + giro.toFixed(0) + ' ' + hx.toFixed(1) + ' ' +
        hy.toFixed(1) + ')" fill="' + tonoHoja + '"/>';
    }
    return s;
  }

  /* Gorro de Papá Noel. Va en el muñeco, en el logo y en el botón de
     WhatsApp. viewBox 64×52: la borla cae a la derecha. */
  function gorroSVG(clase, atributos) {
    var id = nuevoId('g');
    return '<svg class="nv-gorro ' + (clase || '') + '" viewBox="0 0 64 52" ' + (atributos || '') +
      ' overflow="visible" aria-hidden="true" focusable="false">' +
      '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0" stop-color="#e2475a"/><stop offset="1" stop-color="#a8202f"/>' +
      '</linearGradient></defs>' +
      '<path d="M7 40C8 22 18 8 34 6C46 4 56 10 57 22C57 27 55 31 52 33C51 27 48 22 43 20C47 27 49 34 50 40Z" fill="url(#' + id + ')"/>' +
      '<path d="M18 16C22 11 28 9 34 9" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="2.5" stroke-linecap="round"/>' +
      '<rect x="3" y="36" width="52" height="12" rx="6" fill="#fbf6ea"/>' +
      '<path d="M8 41h42" stroke="#e6dcc8" stroke-width="1.4" stroke-dasharray="2 3" stroke-linecap="round"/>' +
      '<circle cx="53" cy="35" r="6.5" fill="#fbf6ea"/>' +
      '<circle cx="51" cy="33" r="2" fill="#fff"/>' +
    '</svg>';
  }

  /* El muñeco de nieve: cuerpo y cabeza, bufanda roja con rayas
     doradas, nariz de zanahoria, brazos de romero y gorro de Papá Noel.
     Tiene dos caras: la de siempre y la de risa (cuando lo tocan). */
  function munecoSVG(clase) {
    var id = nuevoId('m');
    return '<svg class="nv-msvg ' + (clase || '') + '" viewBox="0 -18 140 182" aria-hidden="true" focusable="false">' +
      '<defs>' +
        '<radialGradient id="' + id + '" cx="38%" cy="30%" r="78%">' +
          '<stop offset="0" stop-color="#ffffff"/><stop offset=".62" stop-color="#f6f3ec"/><stop offset="1" stop-color="#d9dde0"/>' +
        '</radialGradient>' +
      '</defs>' +
      /* brazos de romero, detrás del cuerpo. El que saluda gira desde el
         hombro; el giro va en un <g> aparte para que la animación CSS no
         pise la posición. */
      '<g class="nv-brazo nv-brazo-i">' + romero(38, 104, 20, 90, 0, 66, 8, 15, '#5b4a2b', '#7f9a6b') + '</g>' +
      '<g class="nv-brazo nv-brazo-d">' + romero(102, 104, 120, 90, 140, 66, 8, 15, '#5b4a2b', '#7f9a6b') + '</g>' +
      /* cuerpo */
      '<circle cx="70" cy="122" r="42" fill="url(#' + id + ')"/>' +
      '<circle cx="70" cy="110" r="3.6" fill="#2a2318"/>' +
      '<circle cx="70" cy="125" r="3.6" fill="#2a2318"/>' +
      '<circle cx="70" cy="140" r="3.6" fill="#2a2318"/>' +
      /* cabeza */
      '<circle cx="70" cy="58" r="31" fill="url(#' + id + ')"/>' +
      /* bufanda: la vuelta al cuello y la punta que cuelga */
      '<path d="M41 80C52 90 88 90 99 80L101 90C88 100 52 100 39 90Z" fill="#c8323f"/>' +
      '<path d="M50 86l2 9M62 88l1 10M76 88l-1 10M88 86l-2 9" stroke="#e8c97a" stroke-width="3" stroke-linecap="round"/>' +
      '<g class="nv-punta"><path d="M84 90l14 34-12 3-10-34z" fill="#b02a37"/>' +
      '<path d="M88 104l9-2M91 113l9-2" stroke="#e8c97a" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M86 127l1 6M90 126l1 6M94 125l1 6" stroke="#b02a37" stroke-width="2" stroke-linecap="round"/></g>' +
      /* mejillas */
      '<ellipse cx="50" cy="66" rx="6.5" ry="4" fill="#e07a7a" opacity=".4"/>' +
      '<ellipse cx="90" cy="66" rx="6.5" ry="4" fill="#e07a7a" opacity=".4"/>' +
      /* ojos de carbón, con brillo; parpadean */
      '<g class="nv-ojos">' +
        '<ellipse cx="59" cy="52" rx="5" ry="6.5" fill="#2a2318"/><ellipse cx="81" cy="52" rx="5" ry="6.5" fill="#2a2318"/>' +
        '<circle cx="60.8" cy="49.4" r="1.8" fill="#fff"/><circle cx="82.8" cy="49.4" r="1.8" fill="#fff"/>' +
      '</g>' +
      /* ojos de risa ( ^ ^ ) */
      '<g class="nv-ojos-risa" fill="none" stroke="#2a2318" stroke-width="3" stroke-linecap="round">' +
        '<path d="M53 54q6-8 12 0"/><path d="M75 54q6-8 12 0"/>' +
      '</g>' +
      /* nariz de zanahoria */
      '<path d="M69 59L94 64.5 69 66.5Z" fill="#e8893a"/>' +
      '<path d="M76 61.5l1 3.5M83 62.8l.8 2.6" stroke="#c96f22" stroke-width="1.2" stroke-linecap="round"/>' +
      /* sonrisa de piedritas, y boca abierta de risa */
      '<g class="nv-boca" fill="#2a2318"><circle cx="57" cy="73" r="1.9"/><circle cx="63" cy="76.4" r="1.9"/>' +
        '<circle cx="70" cy="77.6" r="1.9"/><circle cx="77" cy="76.4" r="1.9"/><circle cx="83" cy="73" r="1.9"/></g>' +
      '<path class="nv-boca-risa" d="M58 72q12 14 24 0z" fill="#7a2a33" stroke="#2a2318" stroke-width="2" stroke-linejoin="round"/>' +
      /* el gorro, ladeado */
      '<g class="nv-gorro-muneco"><g transform="rotate(-9 70 30)">' +
        gorroSVG('', 'x="33" y="-19" width="74" height="60"') +
      '</g></g>' +
    '</svg>';
  }

  /* El árbol de Navidad de romero, en su matera de barro, con su
     estrella y sus lucecitas. */
  function arbolSVG() {
    var id = nuevoId('a');
    var luces = [
      [44, 40], [57, 44], [38, 62], [52, 66], [64, 60],
      [30, 88], [44, 92], [58, 94], [71, 86], [36, 76]
    ];
    var l = '';
    for (var i = 0; i < luces.length; i++) {
      l += '<circle class="nv-luz nv-luz' + (i % 4 + 1) + '" cx="' + luces[i][0] + '" cy="' + luces[i][1] +
        '" r="2.7" style="animation-delay:' + (-(i * 0.37)).toFixed(2) + 's"/>';
    }
    return '<svg class="nv-arbol" viewBox="0 0 100 150" aria-hidden="true" focusable="false">' +
      '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="#7c9a6a"/><stop offset="1" stop-color="#3f5a3a"/>' +
      '</linearGradient></defs>' +
      '<rect x="46" y="104" width="8" height="12" fill="#6b4429"/>' +
      '<path d="M50 18L72 52H62L80 80H68L88 108H12L32 80H20L38 52H28Z" fill="url(#' + id + ')" stroke="#33492f" stroke-width="1.2" stroke-linejoin="round"/>' +
      /* textura de agujas de romero */
      '<g stroke="#a3ad93" stroke-width="1.1" stroke-linecap="round" opacity=".55">' +
        '<path d="M44 44l-4 3M56 46l4 3M40 70l-5 3M60 72l5 3M50 60v5M32 96l-5 3M68 96l5 3M50 88v6M24 102l-4 3M76 102l4 3"/>' +
      '</g>' +
      /* la guirnalda dorada */
      '<g fill="none" stroke="#e8c97a" stroke-width="1.6" stroke-linecap="round" opacity=".9">' +
        '<path d="M36 50Q52 58 66 47"/><path d="M28 76Q52 88 74 73"/><path d="M20 104Q50 116 82 100"/>' +
      '</g>' +
      l +
      /* la estrella */
      '<g class="nv-estrella-arbol"><path d="M50 2l3.6 7.6 8.2 1-6 5.7 1.6 8.2L50 20.4l-7.4 4.1 1.6-8.2-6-5.7 8.2-1z" fill="#f3d98f" stroke="#c9a15a" stroke-width="1"/></g>' +
      /* la matera */
      '<path d="M30 114h40l-5 32H35z" fill="#a0603c"/>' +
      '<rect x="27" y="110" width="46" height="8" rx="2" fill="#b87048"/>' +
      '<path d="M37 128h26" stroke="#e8c97a" stroke-width="1.6" stroke-dasharray="1 4" stroke-linecap="round"/>' +
    '</svg>';
  }

  /* Un regalo: caja, cinta en cruz y moño. */
  function regaloSVG(caja, cinta, clase) {
    return '<svg class="nv-regalo ' + (clase || '') + '" viewBox="0 0 60 56" aria-hidden="true" focusable="false">' +
      '<path d="M30 15C22 3 10 6 15 13c3 4 11 3 15 2zM30 15c8-12 20-9 15-2-3 4-11 3-15 2z" fill="none" stroke="' + cinta + '" stroke-width="3.2" stroke-linejoin="round"/>' +
      '<rect x="6" y="22" width="48" height="32" rx="2.5" fill="' + caja + '"/>' +
      '<rect x="3" y="15" width="54" height="10" rx="2.5" fill="' + caja + '"/>' +
      '<rect x="3" y="22" width="54" height="3" fill="#000" opacity=".12"/>' +
      '<rect x="26.5" y="15" width="7" height="39" fill="' + cinta + '"/>' +
    '</svg>';
  }

  /* Ramito de esquina: romero por los dos bordes, tres hojas de acebo y
     sus bayas. Se dibuja para la esquina de arriba a la izquierda; las
     otras se giran con CSS. */
  function ramitoSVG(clase) {
    var HOJA = 'M0 0C4-6 8-3 10-8C12-3 16-4 18-9C20-3 25-4 27-8C28-3 32-2 37 0C32 2 28 3 27 8C25 4 20 3 18 9C16 4 12 3 10 8C8 3 4 6 0 0Z';
    function hoja(x, y, ang, tono) {
      return '<g transform="translate(' + x + ' ' + y + ') rotate(' + ang + ')">' +
        '<path d="' + HOJA + '" fill="' + tono + '"/>' +
        '<path d="M2 0H33" stroke="#a3c48f" stroke-opacity=".55" stroke-width="1"/></g>';
    }
    return '<svg class="nv-ramito ' + clase + '" viewBox="0 0 130 130" aria-hidden="true" focusable="false">' +
      romero(6, 8, 60, 2, 122, 14, 11, 10, '#6b5a3a', '#7f9a6b') +
      romero(8, 6, 2, 60, 14, 122, 11, 10, '#6b5a3a', '#7f9a6b') +
      hoja(16, 18, 18, '#3f6b3f') +
      hoja(18, 16, 72, '#4d7a48') +
      hoja(20, 20, 45, '#35603a') +
      '<g><circle cx="22" cy="22" r="5.2" fill="#c8323f"/><circle cx="31" cy="19" r="4.6" fill="#b02a37"/>' +
      '<circle cx="19" cy="31" r="4.6" fill="#d63d4b"/>' +
      '<circle cx="20.5" cy="20.4" r="1.5" fill="#fff" opacity=".7"/><circle cx="29.8" cy="17.6" r="1.3" fill="#fff" opacity=".6"/>' +
      '<circle cx="17.8" cy="29.6" r="1.3" fill="#fff" opacity=".6"/></g>' +
    '</svg>';
  }

  /* Pone un ramito en una esquina de "destino" (que tiene que tener
     position). esquina: 'ai' arriba-izq · 'ad' arriba-der · 'bi' abajo-izq
     · 'bd' abajo-der. tam: 'm' sección · 's' foto o tarjeta. */
  function ramito(destino, esquina, tam, extra) {
    if (!destino) return;
    destino.insertAdjacentHTML('beforeend', ramitoSVG('nv-ram-' + esquina + ' nv-ram-' + tam + (extra ? ' ' + extra : '')));
  }

  /* Una esfera de Navidad que se mece colgada de su cinta, desde el
     borde de arriba de "destino". donde: {left:'…'} o {right:'…'}; largo:
     cuánto cuelga (cualquier medida CSS); tono: 'rojo' | 'oro' | 'verde';
     ritmo y desfase en segundos, para que no se muevan todas a la par. */
  var TONOS = {
    rojo:  ['#ec6a77', '#c8323f', '#7f1622'],
    oro:   ['#fbe7a8', '#d9b465', '#8e6a2a'],
    verde: ['#a7c08f', '#5f7f51', '#2f4a2c']
  };
  function esferaSVG(tono) {
    var c = TONOS[tono] || TONOS.rojo;
    var id = nuevoId('e');
    return '<svg viewBox="0 0 34 40" aria-hidden="true" focusable="false">' +
      '<defs><radialGradient id="' + id + '" cx="34%" cy="34%" r="75%">' +
        '<stop offset="0" stop-color="' + c[0] + '"/><stop offset=".55" stop-color="' + c[1] + '"/><stop offset="1" stop-color="' + c[2] + '"/>' +
      '</radialGradient></defs>' +
      '<path d="M14 2a3 3 0 1 1 6 0" fill="none" stroke="#c9a15a" stroke-width="1.6"/>' +
      '<rect x="12" y="2" width="10" height="6" rx="1.4" fill="#c9a15a"/>' +
      '<circle cx="17" cy="24" r="15" fill="url(#' + id + ')"/>' +
      '<path d="M3.5 22q6.7 5 13.5 0t13.5 0" fill="none" stroke="#fbf6ea" stroke-opacity=".75" stroke-width="1.4"/>' +
      '<g fill="#fbf6ea" opacity=".8"><circle cx="9" cy="30" r="1"/><circle cx="17" cy="32" r="1"/><circle cx="25" cy="30" r="1"/></g>' +
      '<ellipse cx="11" cy="17" rx="3.4" ry="5" transform="rotate(35 11 17)" fill="#fff" opacity=".45"/>' +
    '</svg>';
  }
  /* extra: es la segunda esfera de un grupo; en celulares se quita para
     que no tape los títulos. */
  function esfera(destino, donde, largo, tono, ritmo, desfase, extra) {
    if (!destino) return;
    var e = crear('span', 'nv-esfera' + (extra ? ' nv-esfera-extra' : ''),
      '<span class="nv-esfera-mueve"><span class="nv-cinta"></span>' + esferaSVG(tono) + '</span>');
    e.setAttribute('aria-hidden', 'true');
    e.style.setProperty('--largo', largo);
    if (donde.left) e.style.left = donde.left; else e.style.right = donde.right;
    e.firstChild.style.animationDuration = ritmo + 's';
    e.firstChild.style.animationDelay = (-desfase) + 's';
    destino.appendChild(e);
  }

  /* Guirnalda de luces: tramos iguales (un arco con tres bombillos)
     puestos en fila. Así los bombillos nunca se deforman, mida lo que
     mida la pantalla: los tramos que sobran quedan fuera y se recortan. */
  function guirnalda(clase, tramos) {
    var COLORES = ['oro', 'rojo', 'verde', 'blanco'];
    var PUNTOS = [[20, 12.3], [60, 19], [100, 12.3]];
    var s = '';
    var n = 0;
    for (var t = 0; t < tramos; t++) {
      s += '<svg viewBox="0 0 120 36" aria-hidden="true" focusable="false">' +
        '<path d="M0 4Q60 34 120 4" fill="none" stroke="#3b4a33" stroke-width="1.6"/>';
      for (var b = 0; b < PUNTOS.length; b++) {
        var x = PUNTOS[b][0], y = PUNTOS[b][1];
        var col = COLORES[n % COLORES.length];
        s += '<g class="nv-bombillo nv-b-' + col + '" style="animation-delay:' + (-((n * 0.53) % 3)).toFixed(2) + 's">' +
          '<rect x="' + (x - 2.2) + '" y="' + (y - 1) + '" width="4.4" height="4" rx="1" fill="#8e6a2a"/>' +
          '<ellipse cx="' + x + '" cy="' + (y + 8) + '" rx="3.8" ry="5.4"/></g>';
        n++;
      }
      s += '</svg>';
    }
    var g = crear('div', 'nv-guirnalda ' + (clase || ''), s);
    g.setAttribute('aria-hidden', 'true');
    return g;
  }

  /* Nieve sobre el borde de arriba de algo (fotos, marcos): un copete
     ondulado con alguna gota que cuelga. */
  var NIEVE_BORDE = '<svg viewBox="0 0 200 22" preserveAspectRatio="none" aria-hidden="true" focusable="false">' +
    '<path d="M0 0H200V8C192 13 184 9 176 12C170 14 168 20 163 20C158 20 158 13 152 12C140 10 132 15 120 11C110 8 104 14 94 13C86 12 84 17 78 17C72 17 72 11 64 10C52 9 44 14 32 10C24 8 18 13 10 11C6 10 3 8 0 9Z" fill="#fff"/>' +
    '</svg>';
  function nieveEncima(destino, extra) {
    if (!destino) return;
    destino.appendChild(crear('span', 'nv-nieve-borde' + (extra ? ' ' + extra : ''), NIEVE_BORDE));
  }

  /* ── La nieve que cae ───────────────────────────────────────────
     Un <canvas> con copos que bajan meciéndose. Dos usos:
     - en la entrada, densa y blanca sobre la noche;
     - en la página, poca y con un bordecito gris azulado, porque el
       fondo del sitio es crema y un copo blanco solo no se vería.
     Se pausa cuando la pestaña no se ve. Con "menos movimiento" se
     pintan los copos quietos una sola vez. */
  function nevada(canvas, o) {
    var ctx = canvas.getContext && canvas.getContext('2d');
    if (!ctx) return { parar: function () {} };
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var w = 0, h = 0, copos = [], vivo = true, raf = 0, antes = 0;

    function nuevo(arriba) {
      var z = Math.random();                       /* 0 lejos · 1 cerca */
      return {
        x: Math.random() * w,
        y: arriba ? -12 : Math.random() * h,
        r: o.rMin + z * (o.rMax - o.rMin),
        v: o.vMin + z * (o.vMax - o.vMin),
        fase: Math.random() * 6.28,
        amp: 0.25 + Math.random() * 0.8,
        cristal: Math.random() < o.cristales,
        giro: Math.random() * 6.28,
        a: 0.5 + z * 0.5
      };
    }
    function medir() {
      var r = canvas.getBoundingClientRect();
      w = r.width; h = r.height;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(o.max, (w * h) / o.area));
      while (copos.length < n) copos.push(nuevo(false));
      copos.length = n;
    }
    function pintar() {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < copos.length; i++) {
        var c = copos[i];
        ctx.globalAlpha = c.a;
        if (c.cristal) {
          var R = c.r * 2.1;
          ctx.save();
          ctx.translate(c.x, c.y);
          ctx.rotate(c.giro);
          ctx.strokeStyle = o.tonoCristal;
          ctx.lineWidth = 1.1;
          ctx.lineCap = 'round';
          ctx.beginPath();
          for (var k = 0; k < 6; k++) {
            var ang = k * Math.PI / 3;
            var cx = Math.cos(ang), sy = Math.sin(ang);
            ctx.moveTo(0, 0); ctx.lineTo(cx * R, sy * R);
            /* las dos ramitas de cada brazo */
            var mx = cx * R * 0.55, my = sy * R * 0.55;
            var a1 = ang + 0.7, a2 = ang - 0.7;
            ctx.moveTo(mx, my); ctx.lineTo(mx + Math.cos(a1) * R * 0.3, my + Math.sin(a1) * R * 0.3);
            ctx.moveTo(mx, my); ctx.lineTo(mx + Math.cos(a2) * R * 0.3, my + Math.sin(a2) * R * 0.3);
          }
          ctx.stroke();
          ctx.restore();
        } else {
          if (o.borde) {
            ctx.fillStyle = o.borde;
            ctx.beginPath(); ctx.arc(c.x, c.y, c.r + 0.9, 0, 6.2832); ctx.fill();
          }
          ctx.fillStyle = o.tono;
          ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, 6.2832); ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    }
    function paso(t) {
      if (!vivo) return;
      var dt = antes ? Math.min((t - antes) / 16.67, 3) : 1;
      antes = t;
      for (var i = 0; i < copos.length; i++) {
        var c = copos[i];
        c.fase += 0.018 * dt;
        c.y += c.v * dt;
        c.x += (Math.sin(c.fase) * c.amp + o.viento) * dt;
        c.giro += 0.004 * dt;
        if (c.y > h + 14) { copos[i] = nuevo(true); }
        else if (c.x > w + 14) c.x = -14;
        else if (c.x < -14) c.x = w + 14;
      }
      pintar();
      raf = requestAnimationFrame(paso);
    }
    function arrancar() {
      if (!vivo || raf || menosMovimiento) return;
      antes = 0;
      raf = requestAnimationFrame(paso);
    }
    function pausar() { cancelAnimationFrame(raf); raf = 0; }
    function alCambiarVista() { if (document.hidden) pausar(); else arrancar(); }
    var espera = 0;
    function alRedimensionar() {
      clearTimeout(espera);
      espera = setTimeout(function () { medir(); if (menosMovimiento) pintar(); }, 150);
    }

    medir();
    pintar();
    arrancar();
    document.addEventListener('visibilitychange', alCambiarVista);
    window.addEventListener('resize', alRedimensionar);

    return {
      parar: function () {
        vivo = false;
        pausar();
        document.removeEventListener('visibilitychange', alCambiarVista);
        window.removeEventListener('resize', alRedimensionar);
      }
    };
  }

  /* Nieve de la página: suave, por encima del contenido pero sin tapar
     nada (no atrapa toques) y por debajo del menú y de las ventanas. */
  function nieveDePagina() {
    if (menosMovimiento) return;
    var lienzo = crear('canvas', 'nv-nieve-pagina');
    lienzo.setAttribute('aria-hidden', 'true');
    document.body.appendChild(lienzo);
    nevada(lienzo, {
      area: 20000, max: 46,
      rMin: 1.1, rMax: 3, vMin: 0.35, vMax: 1.05, viento: 0.12,
      cristales: 0.14,
      tono: 'rgba(255,255,255,.96)', borde: 'rgba(118,138,158,.36)',
      tonoCristal: 'rgba(132,156,180,.75)'
    });
  }

  /* ── La entrada "Noche de nieve" ──────────────────────────────── */
  var FRASES_RISA = ['¡Jijiji, cosquillas!', '¡Brrr… qué frío!', '¡Me derrito de cariño!', '¡Un abrazo navideño!'];

  function intro() {
    var capa = crear('div', 'intro-capa nv-intro');
    capa.setAttribute('role', 'dialog');
    capa.setAttribute('aria-modal', 'true');
    capa.setAttribute('aria-label', '¡Feliz Navidad! de parte de Rosa y Alma Botánica');

    var estrellas = '';
    for (var i = 0; i < 34; i++) {
      estrellas += '<span style="left:' + (Math.random() * 100).toFixed(1) + '%;top:' + (Math.random() * 58).toFixed(1) +
        '%;animation-delay:' + (Math.random() * 3).toFixed(2) + 's;--t:' + (1 + Math.random() * 1.6).toFixed(1) + 'px"></span>';
    }

    capa.innerHTML =
      '<div class="nv-cielo" aria-hidden="true">' +
        '<div class="nv-estrellas">' + estrellas + '</div>' +
        '<div class="nv-belen"><span></span></div>' +
        '<div class="nv-suelo">' +
          '<svg class="nv-colinas" viewBox="0 0 400 80" preserveAspectRatio="none" aria-hidden="true" focusable="false">' +
            '<path d="M0 34Q70 12 150 30T300 22T400 26V80H0Z" fill="#b9c8cf" opacity=".55"/>' +
            '<path d="M0 46Q80 26 170 42T330 36T400 40V80H0Z" fill="#eef1f0"/>' +
            '<path d="M0 60Q100 48 200 58T400 54V80H0Z" fill="#fbf9f4"/>' +
          '</svg>' +
          '<span class="nv-sitio-arbol">' + arbolSVG() + '</span>' +
          '<span class="nv-sitio-regalos">' +
            regaloSVG('#c8323f', '#e8c97a', 'nv-reg1') +
            regaloSVG('#5f7f51', '#fbf6ea', 'nv-reg2') +
          '</span>' +
        '</div>' +
      '</div>' +
      '<canvas class="nv-nieve-intro" aria-hidden="true"></canvas>' +
      '<button type="button" class="nv-saltar">Saltar <span aria-hidden="true">›</span></button>' +
      '<div class="nv-escena">' +
        '<div class="nv-muneco-caja">' +
          '<button type="button" class="nv-muneco" aria-label="Tocar al muñeco de nieve">' + munecoSVG() + '</button>' +
          '<p class="nv-burbuja" aria-live="polite">¡Jo, jo, jo!</p>' +
          '<span class="nv-sombra" aria-hidden="true"></span>' +
        '</div>' +
        '<div class="nv-textos">' +
          '<img class="nv-logo" src="img/Img%20Logo/LOGO%20-%20ALMA%20BOTANICA.webp" alt="" width="500" height="500">' +
          '<p class="nv-titulo">¡Feliz Navidad!</p>' +
          '<p class="nv-sub">y un próspero 2027<br>de parte de Rosa · Alma&nbsp;Botánica</p>' +
        '</div>' +
      '</div>';

    /* La guirnalda de arriba va antes de la escena, detrás del botón Saltar */
    capa.insertBefore(guirnalda('nv-guirnalda-intro', 22), capa.querySelector('.nv-saltar'));

    document.body.appendChild(capa);
    document.body.style.overflow = 'hidden';

    var nieve = nevada(capa.querySelector('.nv-nieve-intro'), {
      area: 5200, max: 230,
      rMin: 0.8, rMax: 3.4, vMin: 0.5, vMax: 1.7, viento: 0.25,
      cristales: 0.08,
      tono: 'rgba(255,255,255,.95)', borde: '',
      tonoCristal: 'rgba(240,246,250,.9)'
    });

    /* Ya hay noche de verdad encima: la tapa sobra */
    requestAnimationFrame(function () {
      capa.classList.add('open');
      html.classList.remove('nv-tapa');
    });

    var saltar = capa.querySelector('.nv-saltar');
    var muneco = capa.querySelector('.nv-muneco');
    var caja = capa.querySelector('.nv-muneco-caja');
    var burbuja = capa.querySelector('.nv-burbuja');
    if (window.almaCapas) window.almaCapas.abrir(capa, saltar);

    var DURACION = menosMovimiento ? 2800 : 5200;
    var TOPE = 11000;   /* por mucho que se juegue con el muñeco */
    var empezo = Date.now();
    var finPrevisto = empezo + DURACION;
    var reloj = setTimeout(terminar, DURACION);
    var acabando = false, risas = 0, relojRisa = null;

    function alargar(ms) {
      var nuevo = Math.min(Math.max(finPrevisto, Date.now() + ms), empezo + TOPE);
      if (nuevo === finPrevisto) return;
      finPrevisto = nuevo;
      clearTimeout(reloj);
      reloj = setTimeout(terminar, finPrevisto - Date.now());
    }

    function reir() {
      if (acabando) return;
      burbuja.textContent = FRASES_RISA[risas % FRASES_RISA.length];
      risas++;
      caja.classList.remove('nv-risa');
      void caja.offsetWidth;            /* reinicia la animación si se toca seguido */
      caja.classList.add('nv-risa', 'nv-hablo');
      clearTimeout(relojRisa);
      relojRisa = setTimeout(function () { caja.classList.remove('nv-risa'); }, 1200);
      alargar(2000);
    }

    function alTeclado(e) {
      if (e.key === 'Escape' && !acabando) terminar();
    }

    function terminar() {
      if (acabando) return;
      acabando = true;
      clearTimeout(reloj);
      capa.classList.add('salir');
      document.removeEventListener('keydown', alTeclado);
      setTimeout(function () {
        nieve.parar();
        capa.classList.remove('open');
        if (capa.parentNode) capa.parentNode.removeChild(capa);
        html.classList.remove('intro-activa', 'nv-tapa');
        if (window.almaCapas) { window.almaCapas.ajustarScroll(); window.almaCapas.cerrar(capa); }
        else document.body.style.overflow = '';
        try { document.dispatchEvent(new CustomEvent('alma:intro-terminada')); } catch (_) {}
      }, menosMovimiento ? 300 : 900);
    }

    saltar.addEventListener('click', terminar);
    muneco.addEventListener('click', function (e) { e.stopPropagation(); reir(); });
    /* Tocar fuera del muñeco también deja pasar (no en el primer medio
       segundo, que es cuando se toca sin querer al abrir la página) */
    capa.addEventListener('click', function (e) {
      if (Date.now() - empezo < 600) return;
      if (!muneco.contains(e.target)) terminar();
    });
    document.addEventListener('keydown', alTeclado);
  }

  /* ── Decoración de la portada ─────────────────────────────────── */
  function decorarPortada() {
    var hero = document.querySelector('.hero');
    if (!hero) return;

    var version = document.querySelector('.version-pill');
    if (version) {
      var pill = crear('span', 'nv-pill', '<span aria-hidden="true">🎄</span> Edición Navidad');
      version.parentNode.insertBefore(pill, version.nextSibling);
    }

    /* Gorro de Papá Noel en el logo del menú */
    var logo = document.querySelector('.nav-logo-photo');
    if (logo) {
      var envoltura = crear('span', 'nv-logo-envoltura');
      logo.parentNode.insertBefore(envoltura, logo);
      envoltura.appendChild(logo);
      envoltura.insertAdjacentHTML('beforeend', gorroSVG('nv-gorro-logo'));
    }

    /* Las florecitas de la foto pasan a ser árbol, copo y regalo */
    var flores = document.querySelectorAll('.pd-flowers');
    var cambio = ['🎄', '❄️', '🎁'];
    for (var i = 0; i < flores.length && i < cambio.length; i++) flores[i].textContent = cambio[i];

    /* La guirnalda de la portada, colgada bajo el menú */
    hero.appendChild(guirnalda('nv-guirnalda-hero', 24));

    var id = function (x) { return document.getElementById(x); };

    /* Nieve sobre todas las fotos de producto: como si hubiera nevado
       sobre la vitrina */
    var fotosProducto = document.querySelectorAll('.products-grid .pc-img');
    for (var p = 0; p < fotosProducto.length; p++) nieveEncima(fotosProducto[p]);

    /* Ramitos de acebo y romero: uno por sección, en esquinas que se van
       alternando, y esferas colgadas repartidas. Sin pasarse: nunca dos
       en la misma esquina. */
    var productos = id('productos');
    ramito(productos, 'ad', 'm');
    esfera(productos, { right: 'clamp(30px,6vw,74px)' }, 'clamp(50px,9vw,86px)', 'rojo', 3.6, 0);
    esfera(productos, { right: 'clamp(70px,12vw,150px)' }, 'clamp(24px,5vw,46px)', 'oro', 4.2, 1.1, true);

    var test = id('test');
    ramito(test, 'ai', 'm');
    esfera(test, { left: 'clamp(28px,5.5vw,70px)' }, 'clamp(56px,10vw,96px)', 'oro', 4, 1.5);

    var beneficios = document.querySelector('.benefits-grid');
    ramito(beneficios && beneficios.closest('section'), 'bd', 'm');

    ramito(document.querySelector('.rosa-frame'), 'ad', 's', 'nv-ram-retrato');
    ramito(document.querySelector('.testi-img-wrap'), 'ai', 's', 'nv-ram-retrato');

    var resultados = id('resultados');
    ramito(resultados, 'ad', 'm');
    esfera(resultados, { right: 'clamp(26px,5vw,66px)' }, 'clamp(44px,8vw,80px)', 'verde', 3.8, 2.6);
    /* En las tarjetas de las clientas va abajo a la derecha: arriba, la foto
       es el comparador Antes/Después y sus dos esquinas llevan etiqueta. */
    var clientas = document.querySelectorAll('.rcard');
    for (var f = 0; f < clientas.length; f++) ramito(clientas[f], 'bd', 's');

    var faq = id('faq');
    ramito(faq, 'ai', 'm');
    esfera(faq, { left: 'clamp(30px,6vw,74px)' }, 'clamp(50px,9vw,90px)', 'rojo', 4.4, 0.8);

    var cta = document.querySelector('.sec-cta');
    ramito(cta, 'ad', 'm');
    esfera(cta, { right: 'clamp(28px,5vw,70px)' }, 'clamp(40px,8vw,76px)', 'oro', 3.9, 3.3);
    esfera(cta, { left: 'clamp(28px,5vw,70px)' }, 'clamp(30px,6vw,56px)', 'rojo', 4.6, 1.9, true);

    ramito(id('ubicacion'), 'bi', 'm');

    /* ❀ de los encabezados de sección → ❄ */
    var kickers = document.querySelectorAll('.kicker');
    for (var k = 0; k < kickers.length; k++) {
      var t = kickers[k].firstChild;
      if (t && t.nodeType === 3 && t.nodeValue.charAt(0) === '❀') t.nodeValue = '❄' + t.nodeValue.slice(1);
    }

    /* Gorro de Papá Noel en el botón de WhatsApp: va dentro del botón,
       así lo sigue cuando crece al pasar el ratón o sube por el banner
       de cookies */
    var wa = document.querySelector('.wa-btn');
    if (wa) wa.insertAdjacentHTML('beforeend', gorroSVG('nv-gorro-wa'));
  }

  /* ── El pie, en todas las páginas: guirnalda y saludo ─────────── */
  function decorarPie() {
    /* Solo el pie oscuro de las páginas (#footer): el del catálogo es
       claro y no tiene sitio para la guirnalda */
    var footer = document.getElementById('footer');
    if (!footer) return;
    footer.insertBefore(guirnalda('nv-guirnalda-pie', 24), footer.firstChild);
    var pie = document.querySelector('.footer-bottom');
    if (pie) pie.insertBefore(crear('p', 'nv-saludo', '🎄 ¡Feliz Navidad y próspero 2027 de parte de Rosa y Alma Botánica! ✨'), pie.firstChild);
  }

  /* ── La 404 ────────────────────────────────────────────────────── */
  function decorar404() {
    var caja = document.querySelector('.nf-box');
    if (!caja) return;
    var hoja = caja.querySelector('.nf-leaf');
    var muneco = crear('button', 'nv-404-muneco', munecoSVG() + '<span class="nv-burbuja">¡Brrr!</span>');
    muneco.type = 'button';
    muneco.setAttribute('aria-label', 'Tocar al muñeco de nieve');
    if (hoja) hoja.parentNode.replaceChild(muneco, hoja);
    else caja.insertBefore(muneco, caja.firstChild);

    var titulo = caja.querySelector('.nf-title');
    if (titulo) titulo.innerHTML = '¡Brrr! Esta página se <em>congeló</em>';
    var desc = caja.querySelector('.nf-desc');
    if (desc) desc.textContent = 'No te preocupes: la página que buscas no existe o cambió de dirección. ' +
      'Vuelve al inicio y elige tus regalos de Navidad en la línea de Alma Botánica.';
    var main = document.querySelector('.nf-main');
    ramito(main, 'ad', 'm');
    esfera(main, { right: 'clamp(30px,7vw,90px)' }, 'clamp(60px,12vw,120px)', 'rojo', 4, 1);
    esfera(main, { left: 'clamp(30px,7vw,90px)' }, 'clamp(30px,7vw,70px)', 'oro', 4.6, 2.2, true);
    ramito(main, 'bi', 'm');

    var n = 0;
    muneco.addEventListener('click', function () {
      muneco.querySelector('.nv-burbuja').textContent = FRASES_RISA[n++ % FRASES_RISA.length];
      muneco.classList.remove('nv-risa');
      void muneco.offsetWidth;
      muneco.classList.add('nv-risa');
    });
  }

  /* ── Las políticas y el catálogo: ramitos y esferas ────────────── */
  function decorarResto() {
    var legal = document.querySelector('.legal-main');
    if (legal) {
      ramito(legal, 'ad', 'm');
      esfera(legal, { right: 'clamp(30px,6vw,80px)' }, 'clamp(56px,11vw,110px)', 'rojo', 4, 0.5);
      esfera(legal, { right: 'clamp(80px,14vw,180px)' }, 'clamp(28px,6vw,60px)', 'oro', 4.5, 1.7, true);
      ramito(legal, 'bi', 'm');
    }
    var franja = document.querySelector('.hero-strip');
    if (franja) {
      ramito(franja, 'ai', 'm');
      esfera(franja, { right: 'clamp(28px,8vw,90px)' }, 'clamp(50px,10vw,96px)', 'oro', 3.8, 1.2);
      esfera(franja, { right: 'clamp(76px,16vw,190px)' }, 'clamp(26px,5vw,50px)', 'rojo', 4.4, 0.4, true);
      ramito(document.querySelector('.status-card'), 'ad', 's');
      ramito(document.querySelector('.thanks-block'), 'bi', 's');
    }
  }

  function arrancar() {
    decorarPortada();
    decorarPie();
    decorar404();
    decorarResto();
    if (conIntro) {
      intro();
      /* La nieve de la página empieza cuando se va la de la entrada */
      document.addEventListener('alma:intro-terminada', nieveDePagina, { once: true });
    } else {
      nieveDePagina();
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrancar);
  else arrancar();
})();
