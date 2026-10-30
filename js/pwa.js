/* ── INSTALACIÓN Y FUNCIONAMIENTO SIN INTERNET ─────────────────────
   Registra el service worker y maneja el botón de descarga del menú
   (#instalarBtn, al lado del carrito), que instala la página como app.

   El service worker se registra siempre (es lo que hace que funcione
   sin señal) y en todas las páginas. El botón solo existe en la portada.

   Ya no hay aviso automático: antes salía uno abajo cuando el navegador
   quería, que era "de vez en cuando" y nunca en iPhone. Ahora instalar
   es siempre decisión de la persona, con el botón:
   - Si el navegador deja instalar con un toque (Chrome o Samsung en
     Android), el botón abre su ventana de instalar.
   - Si no deja (iPhone, o un Android que todavía no lo permite), abre
     #instalarOverlay con los pasos para hacerlo a mano.
   El botón solo se ve hasta 950px (celulares y tabletas, en layout.css)
   y se esconde si la página ya se abrió como app. */
(function () {
  'use strict';

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('/sw.js').catch(function () {
        /* Sin service worker el sitio funciona igual, solo que sin la
           copia para cuando no hay señal. No se molesta a nadie. */
      });
    });
  }

  /* El aviso viejo guardaba aquí el «Ahora no». Ya no se usa ni se
     declara en cookies.html, así que se borra de quien lo tenga. */
  try { localStorage.removeItem('botanica_instalar_no'); } catch (_) {}

  var btn = document.getElementById('instalarBtn');
  var overlay = document.getElementById('instalarOverlay');
  if (!btn || !overlay) return;

  /* Abierta ya como app: no hay nada que instalar */
  var esApp = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) ||
              window.navigator.standalone === true;
  if (esApp) return;

  /* iPadOS se presenta como Mac; se distingue porque tiene pantalla táctil */
  var esIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) ||
              (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  overlay.querySelector(esIOS ? '.inst-otro' : '.inst-ios').hidden = true;

  var permiso = null;   /* el evento del navegador, cuando deja instalar */

  window.addEventListener('beforeinstallprompt', function (ev) {
    ev.preventDefault();   /* sin su aviso propio: se instala desde el botón */
    permiso = ev;
  });

  window.addEventListener('appinstalled', function () {
    permiso = null;
    btn.hidden = true;
    cerrarPasos();
  });

  btn.hidden = false;

  function medir(nombre, datos) {
    if (typeof window.gtag === 'function') window.gtag('event', nombre, datos);
  }

  function abrirPasos() {
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    if (window.almaCapas) window.almaCapas.abrir(overlay, document.getElementById('instalarOk'));
    medir('pwa_instrucciones', { sistema: esIOS ? 'ios' : 'otro' });
  }

  function cerrarPasos() {
    if (!overlay.classList.contains('open')) return;
    overlay.classList.remove('open');
    if (window.almaCapas) {
      window.almaCapas.ajustarScroll();
      window.almaCapas.cerrar(overlay);
    } else {
      document.body.style.overflow = '';
    }
  }

  btn.addEventListener('click', function () {
    if (!permiso) { abrirPasos(); return; }
    var ev = permiso;
    permiso = null;   /* el navegador solo deja usarlo una vez */
    ev.prompt();
    ev.userChoice.then(function (r) {
      medir('pwa_instalar', { respuesta: r.outcome });
    });
  });

  document.getElementById('instalarOk').addEventListener('click', cerrarPasos);
  document.getElementById('instalarClose').addEventListener('click', cerrarPasos);
  overlay.addEventListener('click', function (e) { if (e.target === overlay) cerrarPasos(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && window.almaCapas && window.almaCapas.arriba() === overlay) cerrarPasos();
  });
})();
