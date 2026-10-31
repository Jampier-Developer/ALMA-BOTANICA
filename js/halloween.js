/* ── HALLOWEEN 2026 ────────────────────────────────────────────────
   Tema de temporada. Se enciende y se apaga SOLO por fecha, aunque nadie
   toque el código: del 24 de octubre al lunes festivo 2 de noviembre de
   2026, a medianoche hora Colombia. Fuera de esas fechas este archivo no
   hace nada (ni una clase, ni un elemento).

   Qué trae (los estilos están en css/halloween.css, todos colgados de
   html.halloween, así que sin esa clase no se aplica ninguno):

   - La entrada "Noche de niebla" (solo en la portada, la que lleva
     data-intro en su <script>): luna, niebla, murciélagos y el
     fantasmita, que hace "¡Buuu!" y deja ver la página. Sale al entrar y
     al recargar, NO al volver desde otra página del sitio ni al dar atrás.
     Se salta con "Saltar", tocando fuera del fantasma o con Escape. Si se
     toca al fantasma, se asusta él.
   - La decoración de la portada: píldora "Edición Halloween", luna detrás
     de la foto de Rosa, murciélagos, telarañas con su araña, calabazas en
     lugar de las florecitas, fantasmitas que flotan, el que se asoma
     detrás del botón de WhatsApp y el saludo del pie.
   - La 404: "¡Buuu! Un fantasma se llevó esta página".

   El banner de cookies espera a que termine la entrada (js/cookies.js
   mira html.intro-activa y el aviso 'alma:intro-terminada'): mientras se
   pide el consentimiento no puede haber nada encima.

   Para verlo fuera de fechas (pruebas, o el año que viene): ?halloween=1
   Para quitarlo del todo, ver el README, "Halloween 2026". */
(function () {
  'use strict';

  var INICIO = Date.parse('2026-10-24T00:00:00-05:00');
  var FIN    = Date.parse('2026-11-03T00:00:00-05:00');   /* acaba el 2 de nov. a las 23:59 */

  var forzado = false;
  try { forzado = new URLSearchParams(location.search).get('halloween') === '1'; } catch (_) {}
  var ahora = Date.now();
  if (!forzado && (ahora < INICIO || ahora >= FIN)) return;

  var html = document.documentElement;
  var script = document.currentScript;
  var quiereIntro = !!(script && script.hasAttribute('data-intro'));
  var menosMovimiento = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  html.classList.add('halloween');

  /* ── ¿Sale la entrada? ───────────────────────────────────────────
     Al entrar desde fuera (Google, Instagram, WhatsApp, escribiendo la
     dirección) y al recargar, sí. Al volver desde el catálogo o una
     política, o con el botón Atrás, no: quien está comprando no tiene
     por qué ver al fantasma cada vez. */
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

  /* La tapa (html.hw-tapa::after) es la noche de fondo desde el primer
     pintado, para que no se vea la página un instante antes de la entrada.
     Si algo fallara, el CSS la desvanece sola a los 5 s. */
  if (conIntro) html.classList.add('intro-activa', 'hw-tapa');

  /* ── Dibujos ─────────────────────────────────────────────────────
     Un contador da ids únicos a los degradados: hay varios fantasmas a
     la vez y la entrada se borra al terminar; si compartieran id, los
     demás se quedarían sin relleno. */
  var cuenta = 0;
  /* La colita ondea corriendo los puntos de control a un lado y al otro,
     sin cambiar su altura: así nunca pasa por una línea plana. */
  var COLA_A = 'Q24 136 36 116 Q48 96 60 116 Q72 136 84 116 Q96 96 108 116';
  var COLA_B = 'Q18 134 36 116 Q54 98 60 116 Q66 134 84 116 Q102 98 108 116';
  var COLA_C = 'Q30 134 36 116 Q42 98 60 116 Q78 134 84 116 Q90 98 108 116';
  function cuerpo(cola) { return 'M60 8C30 8 12 32 12 62L12 116' + cola + 'L108 62C108 32 90 8 60 8Z'; }

  function fantasmaSVG(clase) {
    var id = 'hwg' + (++cuenta);
    var cola = menosMovimiento ? '' :
      '<animate attributeName="d" dur="1.8s" repeatCount="indefinite" ' +
      'values="' + [COLA_A, COLA_B, COLA_A, COLA_C, COLA_A].map(cuerpo).join(';') + '"/>';
    return '<svg class="hw-fsvg ' + (clase || '') + '" viewBox="0 -16 120 156" aria-hidden="true" focusable="false">' +
      '<defs><radialGradient id="' + id + '" cx="42%" cy="30%" r="80%">' +
        '<stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#fbf6ea"/><stop offset="1" stop-color="#e6dcc8"/>' +
      '</radialGradient></defs>' +
      /* el brote de romero en la cabeza: el toque botánico */
      '<path d="M60 9C60 2 61-4 64-9" fill="none" stroke="#6f7a5f" stroke-width="2.4" stroke-linecap="round"/>' +
      '<ellipse cx="56" cy="-4" rx="6.5" ry="3" transform="rotate(-35 56 -4)" fill="#8d9a7c"/>' +
      '<ellipse cx="70" cy="-9" rx="7" ry="3.2" transform="rotate(25 70 -9)" fill="#a3ad93"/>' +
      /* Los bracitos van por detrás del cuerpo. El giro va en un <g> aparte
         de la clase que se anima: si no, la animación CSS pisa el giro del
         atributo y el brazo sale despegado. */
      '<g class="hw-brazo hw-brazo-i"><ellipse cx="17" cy="80" rx="10" ry="6" transform="rotate(-38 17 80)" fill="url(#' + id + ')"/></g>' +
      '<g class="hw-brazo hw-brazo-d"><ellipse cx="103" cy="80" rx="10" ry="6" transform="rotate(38 103 80)" fill="url(#' + id + ')"/></g>' +
      '<path d="' + cuerpo(COLA_A) + '" fill="url(#' + id + ')">' + cola + '</path>' +
      '<ellipse cx="36" cy="72" rx="7" ry="4" fill="#d9925a" opacity=".32"/>' +
      '<ellipse cx="84" cy="72" rx="7" ry="4" fill="#d9925a" opacity=".32"/>' +
      '<g class="hw-ojos">' +
        '<ellipse cx="45" cy="56" rx="7" ry="10" fill="#2a1d24"/><ellipse cx="75" cy="56" rx="7" ry="10" fill="#2a1d24"/>' +
        '<circle cx="47.5" cy="51.5" r="2.4" fill="#fff"/><circle cx="77.5" cy="51.5" r="2.4" fill="#fff"/>' +
      '</g>' +
      /* ojos apretados ( > < ), para cuando se asusta */
      '<g class="hw-ojos-susto" fill="none" stroke="#2a1d24" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M39 50l10 6-10 6"/><path d="M81 50l-10 6 10 6"/>' +
      '</g>' +
      '<ellipse class="hw-boca" cx="60" cy="78" rx="6" ry="7.5" fill="#2a1d24"/>' +
      '<path class="hw-boca-susto" d="M50 80q5-5 10 0t10 0" fill="none" stroke="#2a1d24" stroke-width="3" stroke-linecap="round"/>' +
    '</svg>';
  }

  var MURCIELAGO = '<svg viewBox="0 0 64 32" aria-hidden="true" focusable="false"><path fill="currentColor" d="M32 11C30 7 27 6 26 9 22 5 14 3 2 9c8 1 11 5 12 9 3-3 7-3 9 0 2-2 5-2 9 5 4-7 7-7 9-5 2-3 6-3 9 0 1-4 4-8 12-9-12-6-20-4-24 0-1-3-4-2-6 2z"/></svg>';

  function calabazaSVG() {
    return '<svg class="hw-calabaza" viewBox="0 0 64 58" aria-hidden="true" focusable="false">' +
      '<path d="M32 12c1-5 3-8 7-10" fill="none" stroke="#5b4a2b" stroke-width="4" stroke-linecap="round"/>' +
      '<ellipse cx="20" cy="35" rx="15" ry="20" fill="#c96f22"/><ellipse cx="44" cy="35" rx="15" ry="20" fill="#c96f22"/>' +
      '<ellipse cx="32" cy="35" rx="16" ry="21" fill="#e58a2f"/>' +
      '<g class="hw-cara" fill="#ffd37a">' +
        '<path d="M20 29l5-7 5 7z"/><path d="M34 29l5-7 5 7z"/>' +
        '<path d="M18 39q14 12 28 0l-4 3-3-3-4 4-3-4-4 4-3-4-3 3z"/>' +
      '</g></svg>';
  }

  /* Telaraña de esquina: hilos radiales y tres vueltas. Se dibuja para la
     esquina de arriba a la izquierda; las otras se giran con CSS. El trazo
     no escala (non-scaling-stroke): mide lo mismo en una telaraña chica
     sobre una foto que en una grande de sección. */
  function telaranaSVG(clase) {
    var v = ' vector-effect="non-scaling-stroke"';
    return '<svg class="hw-telarana ' + clase + '" viewBox="0 0 120 120" aria-hidden="true" focusable="false">' +
      '<g fill="none" stroke="currentColor" stroke-linecap="round">' +
        '<path' + v + ' d="M0 0L120 8M0 0L110 44M0 0L84 84M0 0L44 110M0 0L8 120"/>' +
        '<path' + v + ' d="M30 2Q26 12 28 12Q22 20 22 22Q14 24 12 28Q6 28 2 30"/>' +
        '<path' + v + ' d="M62 4Q54 22 56 24Q44 40 44 44Q30 48 24 56Q14 58 4 62"/>' +
        '<path' + v + ' d="M96 6Q84 34 86 38Q68 62 66 66Q46 72 38 86Q22 90 6 96"/>' +
      '</g></svg>';
  }

  /* Pone una telaraña en una esquina de "destino" (que tiene que tener
     position). esquina: 'ai' arriba-izq · 'ad' arriba-der · 'bi' abajo-izq
     · 'bd' abajo-der. tam: 'm' sección · 's' foto o tarjeta.
     tono: '' sobre fondo claro · 'clara' sobre fondo oscuro · 'foto'
     encima de una foto (blanca, con una sombrita para que se lea). */
  function tela(destino, esquina, tam, tono, extra) {
    if (!destino) return;
    destino.insertAdjacentHTML('beforeend', telaranaSVG('hw-tela-' + esquina + ' hw-tela-' + tam +
      (tono ? ' hw-tela-' + tono : '') + (extra ? ' ' + extra : '')));
  }

  /* Una araña que sube y baja colgada de su hilo, desde el borde de arriba
     de "destino". donde: {left:'…'} o {right:'…'}; alto: hasta dónde baja
     (cualquier medida CSS, clamp incluido); ritmo y desfase en segundos,
     para que no se muevan todas a la vez. */
  var ARANA = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
    '<g fill="currentColor"><ellipse cx="12" cy="14" rx="4.2" ry="5"/><circle cx="12" cy="8" r="2.8"/></g>' +
    '<g stroke="currentColor" stroke-width="1.3" fill="none" stroke-linecap="round"><path d="M8 12L2 8M8 14H1M8 16l-6 4M16 12l6-4M16 14h7M16 16l6 4"/></g></svg>';
  function arana(destino, donde, alto, ritmo, desfase, tono) {
    if (!destino) return;
    var a = crear('span', 'hw-arana' + (tono ? ' hw-arana-' + tono : ''),
      '<span class="hw-arana-mueve"><span class="hw-hilo"></span>' + ARANA + '</span>');
    a.setAttribute('aria-hidden', 'true');
    a.style.height = alto;
    if (donde.left) a.style.left = donde.left; else a.style.right = donde.right;
    a.firstChild.style.animationDuration = ritmo + 's';
    a.firstChild.style.animationDelay = (-desfase) + 's';
    destino.appendChild(a);
  }

  function crear(etiqueta, clase, contenido) {
    var el = document.createElement(etiqueta);
    if (clase) el.className = clase;
    if (contenido) el.innerHTML = contenido;
    return el;
  }

  /* ── La entrada "Noche de niebla" ──────────────────────────────── */
  var FRASES_SUSTO = ['¡Ay! Me asustaste tú a mí', '¡Jijiji, cosquillas!', '¡Buuu… otra vez!', '¡Uy, qué susto!'];

  function intro() {
    var capa = crear('div', 'intro-capa hw-intro');
    capa.setAttribute('role', 'dialog');
    capa.setAttribute('aria-modal', 'true');
    capa.setAttribute('aria-label', '¡Feliz Halloween! de parte de Rosa y Alma Botánica');

    var estrellas = '';
    for (var i = 0; i < 28; i++) {
      estrellas += '<span style="left:' + (Math.random() * 100).toFixed(1) + '%;top:' + (Math.random() * 62).toFixed(1) +
        '%;animation-delay:' + (Math.random() * 3).toFixed(2) + 's;--t:' + (1 + Math.random() * 1.6).toFixed(1) + 'px"></span>';
    }

    capa.innerHTML =
      '<div class="hw-cielo" aria-hidden="true">' +
        '<div class="hw-estrellas">' + estrellas + '</div>' +
        '<div class="hw-luna"></div>' +
        '<div class="hw-bat hw-bat1">' + MURCIELAGO + '</div>' +
        '<div class="hw-bat hw-bat2">' + MURCIELAGO + '</div>' +
        '<div class="hw-bat hw-bat3">' + MURCIELAGO + '</div>' +
        '<div class="hw-niebla hw-niebla1"></div>' +
        '<div class="hw-suelo">' +
          '<svg class="hw-colinas" viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true" focusable="false">' +
            '<path d="M0 34Q60 14 120 30T240 26T400 22V60H0Z" fill="#0b0810"/>' +
            /* ramitas de romero en silueta */
            '<g stroke="#0b0810" stroke-width="2" fill="none" stroke-linecap="round">' +
              '<path d="M52 30Q50 14 56 2M54 20l-6-4M55 12l6-4M53 25l7-3"/>' +
              '<path d="M332 24Q336 10 330 0M333 16l6-4M332 8l-6-3M334 20l-7-2"/>' +
            '</g>' +
          '</svg>' +
          '<span class="hw-cal hw-cal1">' + calabazaSVG() + '</span>' +
          '<span class="hw-cal hw-cal2">' + calabazaSVG() + '</span>' +
        '</div>' +
        '<div class="hw-niebla hw-niebla2"></div>' +
      '</div>' +
      '<button type="button" class="hw-saltar">Saltar <span aria-hidden="true">›</span></button>' +
      '<div class="hw-escena">' +
        '<div class="hw-fantasma-caja">' +
          '<button type="button" class="hw-fantasma" aria-label="Tocar al fantasmita">' + fantasmaSVG() + '</button>' +
          '<p class="hw-burbuja" aria-live="polite">¡Buuu!</p>' +
          '<span class="hw-sombra" aria-hidden="true"></span>' +
        '</div>' +
        '<div class="hw-textos">' +
          '<img class="hw-logo" src="img/Img%20Logo/LOGO%20-%20ALMA%20BOTANICA.webp" alt="" width="500" height="500">' +
          '<p class="hw-titulo">¡Feliz Halloween!</p>' +
          '<p class="hw-sub">de parte de Rosa · Alma Botánica</p>' +
        '</div>' +
      '</div>';

    document.body.appendChild(capa);
    document.body.style.overflow = 'hidden';
    /* Ya hay noche de verdad encima: la tapa sobra */
    requestAnimationFrame(function () {
      capa.classList.add('open');
      html.classList.remove('hw-tapa');
    });

    var saltar = capa.querySelector('.hw-saltar');
    var fantasma = capa.querySelector('.hw-fantasma');
    var caja = capa.querySelector('.hw-fantasma-caja');
    var burbuja = capa.querySelector('.hw-burbuja');
    if (window.almaCapas) window.almaCapas.abrir(capa, saltar);

    var DURACION = menosMovimiento ? 2600 : 4700;
    var TOPE = 10000;   /* por mucho que se juegue con el fantasma */
    var empezo = Date.now();
    var finPrevisto = empezo + DURACION;
    var reloj = setTimeout(terminar, DURACION);
    var acabando = false, sustos = 0, relojSusto = null;

    function alargar(ms) {
      var nuevo = Math.min(Math.max(finPrevisto, Date.now() + ms), empezo + TOPE);
      if (nuevo === finPrevisto) return;
      finPrevisto = nuevo;
      clearTimeout(reloj);
      reloj = setTimeout(terminar, finPrevisto - Date.now());
    }

    function asustar() {
      if (acabando) return;
      burbuja.textContent = FRASES_SUSTO[sustos % FRASES_SUSTO.length];
      sustos++;
      caja.classList.remove('hw-susto');
      void caja.offsetWidth;            /* reinicia la animación si se toca seguido */
      caja.classList.add('hw-susto', 'hw-hablo');
      clearTimeout(relojSusto);
      relojSusto = setTimeout(function () { caja.classList.remove('hw-susto'); }, 1100);
      alargar(1900);
    }

    function terminar() {
      if (acabando) return;
      acabando = true;
      clearTimeout(reloj);
      capa.classList.add('salir');
      setTimeout(function () {
        capa.classList.remove('open');
        if (capa.parentNode) capa.parentNode.removeChild(capa);
        html.classList.remove('intro-activa', 'hw-tapa');
        if (window.almaCapas) { window.almaCapas.ajustarScroll(); window.almaCapas.cerrar(capa); }
        else document.body.style.overflow = '';
        try { document.dispatchEvent(new CustomEvent('alma:intro-terminada')); } catch (_) {}
      }, menosMovimiento ? 300 : 850);
    }

    saltar.addEventListener('click', terminar);
    fantasma.addEventListener('click', function (e) { e.stopPropagation(); asustar(); });
    /* Tocar fuera del fantasma también deja pasar (no en el primer medio
       segundo, que es cuando se toca sin querer al abrir la página) */
    capa.addEventListener('click', function (e) {
      if (Date.now() - empezo < 600) return;
      if (!fantasma.contains(e.target)) terminar();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !acabando) terminar();
    });
  }

  /* ── Decoración de la portada ─────────────────────────────────── */
  function decorarPortada() {
    var hero = document.querySelector('.hero');
    if (!hero) return;

    var version = document.querySelector('.version-pill');
    if (version) {
      var pill = crear('span', 'hw-pill', '<span aria-hidden="true">🎃</span> Edición Halloween');
      version.parentNode.insertBefore(pill, version.nextSibling);
    }

    /* Las florecitas de la foto pasan a ser calabaza, murciélago y fantasma */
    var flores = document.querySelectorAll('.pd-flowers');
    var cambio = ['🎃', '🦇', '👻'];
    for (var i = 0; i < flores.length && i < cambio.length; i++) flores[i].textContent = cambio[i];

    var deco = document.querySelector('.hero-photo-deco');
    if (deco) deco.insertBefore(crear('div', 'hw-luna-hero'), deco.firstChild);

    var fondo = document.querySelector('.hero-bg-circles');
    if (fondo) {
      fondo.appendChild(crear('div', 'hw-murcielagos',
        '<span class="hw-vuela hw-v1">' + MURCIELAGO + '</span>' +
        '<span class="hw-vuela hw-v2">' + MURCIELAGO + '</span>' +
        '<span class="hw-vuela hw-v3">' + MURCIELAGO + '</span>'));
      tela(fondo, 'ai', 'm', '', 'hw-tl-hero');
    }

    /* Telarañas por toda la página: una por sección, en esquinas que se
       van alternando, y cinco arañas repartidas. Más las fotos y algunas
       tarjetas de producto. Sin pasarse: nunca dos en la misma esquina. */
    var id = function (x) { return document.getElementById(x); };
    var productos = id('productos');
    tela(productos, 'ad', 'm');
    arana(productos, { right: 'clamp(30px,6vw,74px)' }, 'clamp(70px,12vw,110px)', 4.6, 0);

    /* Tarjetas de producto: cinco de las doce, repartidas para que no
       queden en fila ni en la cuadrícula de 2 ni en la de 3 columnas.
       Arriba a la derecha, porque a la izquierda va la etiqueta. */
    var fotosProducto = document.querySelectorAll('.products-grid .pc-img');
    [0, 3, 5, 8, 10].forEach(function (n) { tela(fotosProducto[n], 'ad', 's', 'foto'); });

    var test = id('test');
    tela(test, 'ai', 'm');
    arana(test, { left: 'clamp(28px,5.5vw,70px)' }, 'clamp(80px,14vw,130px)', 5.2, 1.5);

    var beneficios = document.querySelector('.benefits-grid');
    tela(beneficios && beneficios.closest('section'), 'bd', 'm');

    tela(document.querySelector('.rosa-frame'), 'ad', 's', '', 'hw-tela-retrato');
    tela(document.querySelector('.testi-img-wrap'), 'ai', 's', '', 'hw-tela-retrato');

    var resultados = id('resultados');
    tela(resultados, 'ad', 'm');
    arana(resultados, { right: 'clamp(26px,5vw,66px)' }, 'clamp(60px,11vw,100px)', 4.2, 2.6);
    /* En las tarjetas de las clientas va abajo a la derecha: arriba, la foto
       es el comparador Antes/Después y sus dos esquinas llevan etiqueta. */
    var clientas = document.querySelectorAll('.rcard');
    for (var f = 0; f < clientas.length; f++) tela(clientas[f], 'bd', 's');

    var faq = id('faq');
    tela(faq, 'ai', 'm');
    arana(faq, { left: 'clamp(30px,6vw,74px)' }, 'clamp(70px,13vw,120px)', 5.6, 0.8);

    var cta = document.querySelector('.sec-cta');
    tela(cta, 'ad', 'm', 'clara');
    arana(cta, { right: 'clamp(28px,5vw,70px)' }, 'clamp(60px,10vw,96px)', 4.8, 3.3, 'clara');

    tela(id('ubicacion'), 'bi', 'm');
    tela(document.querySelector('footer'), 'ad', 'm', 'clara');

    /* ❀ de los encabezados de sección → 🎃 */
    var kickers = document.querySelectorAll('.kicker');
    for (var k = 0; k < kickers.length; k++) {
      var t = kickers[k].firstChild;
      if (t && t.nodeType === 3 && t.nodeValue.charAt(0) === '❀') t.nodeValue = '🎃' + t.nodeValue.slice(1);
    }

    var pie = document.querySelector('.footer-bottom');
    if (pie) pie.insertBefore(crear('p', 'hw-saludo', '🎃 ¡Feliz Halloween de parte de Rosa y Alma Botánica! 👻'), pie.firstChild);

    if (!menosMovimiento) {
      document.body.appendChild(crear('div', 'hw-flotantes',
        '<span class="hw-flota hw-f1">' + fantasmaSVG() + '</span>' +
        '<span class="hw-flota hw-f2">' + fantasmaSVG() + '</span>'));
      var footer = document.querySelector('footer');
      if (footer && 'IntersectionObserver' in window) {
        new IntersectionObserver(function (e) {
          html.classList.toggle('hw-en-pie', e[0].isIntersecting);
        }).observe(footer);
      }
      if (document.querySelector('.wa-btn')) {
        document.body.appendChild(crear('div', 'hw-wa-fantasma', fantasmaSVG()));
      }
    }
  }

  /* ── La 404 ────────────────────────────────────────────────────── */
  function decorar404() {
    var caja = document.querySelector('.nf-box');
    if (!caja) return;
    var hoja = caja.querySelector('.nf-leaf');
    var fantasma = crear('button', 'hw-404-fantasma', fantasmaSVG() + '<span class="hw-burbuja">¡Buuu!</span>');
    fantasma.type = 'button';
    fantasma.setAttribute('aria-label', 'Tocar al fantasmita');
    if (hoja) hoja.parentNode.replaceChild(fantasma, hoja);
    else caja.insertBefore(fantasma, caja.firstChild);

    var titulo = caja.querySelector('.nf-title');
    if (titulo) titulo.innerHTML = '¡Buuu! Un fantasma se <em>llevó</em> esta página';
    var desc = caja.querySelector('.nf-desc');
    if (desc) desc.textContent = 'No te asustes: la página que buscas no existe o cambió de dirección. ' +
      'Vuelve al inicio y sigue explorando la línea de Alma Botánica.';
    var main = document.querySelector('.nf-main');
    tela(main, 'ad', 'm');
    arana(main, { right: 'clamp(30px,7vw,90px)' }, 'clamp(80px,16vw,150px)', 5, 1);
    tela(main, 'bi', 'm');
    tela(document.querySelector('footer'), 'ad', 'm', 'clara');

    var n = 0;
    fantasma.addEventListener('click', function () {
      fantasma.querySelector('.hw-burbuja').textContent = FRASES_SUSTO[n++ % FRASES_SUSTO.length];
      fantasma.classList.remove('hw-susto');
      void fantasma.offsetWidth;
      fantasma.classList.add('hw-susto');
    });
  }

  /* ── Las políticas y el catálogo: solo telarañas y arañas ──────── */
  function decorarResto() {
    var legal = document.querySelector('.legal-main');
    if (legal) {
      tela(legal, 'ad', 'm');
      arana(legal, { right: 'clamp(30px,6vw,80px)' }, 'clamp(80px,14vw,140px)', 5, 0.5);
      tela(legal, 'bi', 'm');
      tela(document.querySelector('footer'), 'ad', 'm', 'clara');
    }
    var franja = document.querySelector('.hero-strip');
    if (franja) {
      tela(franja, 'ai', 'm', 'clara');
      arana(franja, { right: 'clamp(28px,8vw,90px)' }, 'clamp(70px,14vw,120px)', 4.8, 1.2, 'clara');
      tela(document.querySelector('.status-card'), 'ad', 's');
      tela(document.querySelector('.thanks-block'), 'bi', 's');
    }
  }

  function arrancar() {
    decorarPortada();
    decorar404();
    decorarResto();
    if (conIntro) intro();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrancar);
  else arrancar();
})();
