/* ── CAPAS ABIERTAS: SCROLL DE FONDO Y FOCO ──────────────────────
   La página tiene varias ventanas que se pueden abrir unas encima de
   otras (la ficha de un producto, su visor de fotos, el carrito, la
   confirmación del carrito, el menú del celular…). Antes cada una, al
   cerrarse, devolvía el scroll de la página aunque quedara otra abierta
   debajo, y el foco del teclado se quedaba detrás del velo.

   window.almaCapas lo centraliza:
   - ajustarScroll(): bloquea el scroll del fondo si queda alguna capa
     abierta y lo suelta solo cuando no queda ninguna.
   - abrir(capa, primero, opciones): recuerda quién tenía el foco, lo
     lleva dentro de la capa y lo mantiene ahí con Tab mientras sea la
     de arriba. Opciones: incluir (elementos de fuera que también entran
     en la vuelta del Tab, como la hamburguesa del menú) y respaldo
     (adónde va el foco al cerrar si quien lo tenía ya no se ve).
   - cerrar(capa): devuelve el foco a quien lo tenía (o a la capa que
     quede debajo, o al respaldo).
   - arriba(): la capa abierta de más arriba, para que Escape cierre
     solo esa.
   Este archivo se carga antes que cart.js y forms.js, que lo usan. */
window.almaCapas = (function () {
  var ABIERTAS = '.modal-overlay.open, .cart-overlay.open, .cart-confirm-overlay.open, ' +
                 '.lb-overlay.open, .rc-lightbox.open, .ann-overlay.open, .mob-menu.open, .inst-overlay.open';
  var ENFOCABLES = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';
  var pila = [];

  function visible(el) {
    if (!el || !document.contains(el) || !el.getClientRects().length) return false;
    return getComputedStyle(el).visibility !== 'hidden';
  }
  function enfocables(capa) {
    return [].slice.call(capa.querySelectorAll(ENFOCABLES)).filter(visible);
  }
  function enfocar(el) {
    try { el.focus({ preventScroll: true }); } catch (_) { el.focus(); }
  }

  function ajustarScroll() {
    document.body.style.overflow = document.querySelector(ABIERTAS) ? 'hidden' : '';
  }

  function abrir(capa, primero, opciones) {
    if (!capa) return;
    opciones = opciones || {};
    /* Si la capa ya estaba abierta (la ficha que se vuelve a abrir desde
       "Ver producto" del carrito), conserva su origen de verdad: el foco
       de ahora está dentro de ella misma. */
    var origen = document.activeElement;
    for (var i = pila.length - 1; i >= 0; i--) {
      if (pila[i].capa === capa) { origen = pila[i].origen; pila.splice(i, 1); }
    }
    pila.push({
      capa: capa, origen: origen,
      atrapar: opciones.atrapar !== false,
      incluir: opciones.incluir || [],
      respaldo: opciones.respaldo || null
    });
    /* Se espera un cuadro: la capa acaba de hacerse visible y, en el
       carrito, su contenido se acaba de pintar. Si el navegador todavía
       no deja enfocar (algún elemento tarda un cuadro más en hacerse
       visible), se reintenta unas pocas veces. */
    var intentos = 0;
    requestAnimationFrame(function probar() {
      if (!capa.matches(ABIERTAS)) return;          /* se cerró antes */
      if (intentos > 0 && capa.contains(document.activeElement)) return;   /* ya está dentro */
      var destino = (primero && visible(primero)) ? primero : enfocables(capa)[0];
      if (destino) enfocar(destino);
      if ((!destino || document.activeElement !== destino) && ++intentos < 6) {
        setTimeout(probar, 50);
      }
    });
  }

  function cerrar(capa) {
    var entrada = null, pos = -1;
    for (var i = pila.length - 1; i >= 0; i--) {
      if (pila[i].capa === capa) { entrada = pila[i]; pos = i; break; }
    }
    if (pos < 0) return;
    pila.splice(pos, 1);
    var origen = entrada.origen;
    /* Si se cierra una capa que no es la de arriba (la confirmación que
       abrió el carrito, por ejemplo), el foco no se toca: está en la de
       arriba. Las capas que se abrieron desde ella heredan su origen. */
    if (pos < pila.length) {
      for (var j = pos; j < pila.length; j++) {
        if (pila[j].origen && capa.contains(pila[j].origen)) pila[j].origen = origen;
      }
      return;
    }
    /* Un origen que está dentro de la propia capa no sirve: la capa se
       oculta un instante después y el foco caería en <body>. */
    if (visible(origen) && !capa.contains(origen)) { enfocar(origen); return; }
    /* El botón de origen ya no está (se repintó o se escondió con su
       aviso): el foco va a la capa que quede abierta debajo, si hay, y
       si no, al respaldo que se dio al abrir. */
    var debajo = pila.length ? pila[pila.length - 1].capa : null;
    var destino = debajo ? enfocables(debajo)[0] : null;
    if (!destino && visible(entrada.respaldo)) destino = entrada.respaldo;
    if (destino) enfocar(destino);
  }

  function arriba() {
    for (var i = pila.length - 1; i >= 0; i--) if (pila[i].capa.matches(ABIERTAS)) return pila[i].capa;
    return null;
  }

  /* Tab y Mayús+Tab dan la vuelta dentro de la capa de arriba */
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab' || !pila.length) return;
    var top = pila[pila.length - 1];
    if (!top.atrapar || !top.capa.matches(ABIERTAS)) return;
    var els = top.incluir.filter(visible).concat(enfocables(top.capa));
    if (!els.length) return;
    var primero = els[0], ultimo = els[els.length - 1];
    var act = document.activeElement;
    var dentro = top.capa.contains(act) || top.incluir.indexOf(act) !== -1;
    if (e.shiftKey && (act === primero || !dentro)) { e.preventDefault(); enfocar(ultimo); }
    else if (!e.shiftKey && (act === ultimo || !dentro)) { e.preventDefault(); enfocar(primero); }
  });

  return { ajustarScroll: ajustarScroll, abrir: abrir, cerrar: cerrar, arriba: arriba };
})();

(function(){
  const progBar=document.getElementById('progBar');
  const nav=document.getElementById('mainNav');

  // HAMBURGER MENU
  const hamburger=document.getElementById('hamburger');
  const mobMenu=document.getElementById('mobMenu');
  function toggleMenu(open){
    const estaba=mobMenu.classList.contains('open');
    hamburger.classList.toggle('open',open);
    mobMenu.classList.toggle('open',open);
    hamburger.setAttribute('aria-expanded',open);
    mobMenu.setAttribute('aria-hidden',!open);
    if(open){document.body.style.overflow='hidden';if(!estaba)almaCapas.abrir(mobMenu,null,{incluir:[hamburger]});}
    else{almaCapas.ajustarScroll();if(estaba)almaCapas.cerrar(mobMenu);}
  }
  hamburger?.addEventListener('click',()=>toggleMenu(!hamburger.classList.contains('open')));
  document.querySelectorAll('.mob-link, #mobCatalogBtn').forEach(el=>{
    el.addEventListener('click',()=>toggleMenu(false));
  });
  /* Escape cierra el menú solo si es la capa de arriba: si encima está
     el carrito, Escape es para el carrito. */
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&mobMenu.classList.contains('open')&&almaCapas.arriba()===mobMenu)toggleMenu(false)});

  window.addEventListener('scroll',()=>{
    const max=document.documentElement.scrollHeight-window.innerHeight;
    if(progBar)progBar.style.width=(max>0?window.scrollY/max*100:0)+'%';
    if(nav)nav.classList.toggle('scrolled',window.scrollY>60);
  },{passive:true});

  const ro=new IntersectionObserver(e=>{e.forEach(x=>{if(x.isIntersecting){x.target.classList.add('on');ro.unobserve(x.target)}})},{threshold:.1,rootMargin:'0px 0px -30px 0px'});
  document.querySelectorAll('.reveal').forEach(el=>ro.observe(el));

  document.querySelectorAll('.fi-btn').forEach(btn=>{
    btn.addEventListener('click',()=>{
      const id=btn.getAttribute('aria-controls');
      const ans=document.getElementById(id);
      const open=btn.getAttribute('aria-expanded')==='true';
      document.querySelectorAll('.fi-btn').forEach(b=>{if(b!==btn){b.setAttribute('aria-expanded','false');const a=document.getElementById(b.getAttribute('aria-controls'));if(a)a.style.maxHeight='0'}});
      btn.setAttribute('aria-expanded',open?'false':'true');
      if(ans)ans.style.maxHeight=open?'0':ans.scrollHeight+'px';
    });
  });

  /* Enlaces internos: scroll suave por debajo del menú fijo, y el foco
     va al destino (si no, "Saltar al contenido" no saltaba nada y el
     siguiente Tab volvía al menú). Los enlaces de productos del pie
     (data-open-product) no se desplazan: abren la ficha y nada más.
     El href se lee al hacer clic: el de "Pedir por WhatsApp" empieza
     siendo "#" y luego es una URL, que no es un selector válido. */
  document.querySelectorAll('a[href^="#"]:not([data-open-product])').forEach(a=>{
    a.addEventListener('click',e=>{
      const h=a.getAttribute('href');
      if(!h||h.length<2||h[0]!=='#')return;
      let t=null;
      try{t=document.querySelector(h)}catch(_){return}
      if(!t)return;
      e.preventDefault();
      window.scrollTo({top:t.getBoundingClientRect().top+window.scrollY-80,behavior:'smooth'});
      if(!t.hasAttribute('tabindex'))t.setAttribute('tabindex','-1');
      try{t.focus({preventScroll:true})}catch(_){t.focus()}
    });
  });
})();

// ── CAROUSELS DE RESULTADOS + LIGHTBOX ───────────────────
(function(){
  const lightbox  = document.getElementById('rcLightbox');
  const lbImg     = document.getElementById('rcLbImg');
  const lbClose   = document.getElementById('rcLbClose');
  const lbPrev    = document.getElementById('rcLbPrev');
  const lbNext    = document.getElementById('rcLbNext');
  const lbDotsEl  = document.getElementById('rcLbDots');
  const lbZoomIn  = document.getElementById('rcLbZoomIn');
  const lbZoomOut = document.getElementById('rcLbZoomOut');

  let lbImages  = [];
  let lbCurrent = 0;
  let lbScale   = 1;

  function setLbZoom(val){
    lbScale = Math.min(3, Math.max(0.5, val));
    if(lbImg){ lbImg.style.transform=`scale(${lbScale})`; lbImg.style.cursor=lbScale>=3?'default':'zoom-in'; }
  }

  function buildLbDots(){
    if(!lbDotsEl) return;
    lbDotsEl.innerHTML = lbImages.map((_,i)=>
      `<span class="rc-dot${i===lbCurrent?' rc-dot-active':''}"></span>`
    ).join('');
    lbDotsEl.querySelectorAll('.rc-dot').forEach((d,i)=>{
      d.addEventListener('click', e=>{ e.stopPropagation(); lbGoTo(i); });
    });
  }

  function lbGoTo(idx){
    lbCurrent = ((idx % lbImages.length) + lbImages.length) % lbImages.length;
    if(lbImg){ lbImg.src=lbImages[lbCurrent].src; lbImg.alt=lbImages[lbCurrent].alt; }
    setLbZoom(1);
    lbDotsEl?.querySelectorAll('.rc-dot').forEach((d,i)=>d.classList.toggle('rc-dot-active',i===lbCurrent));
  }

  function openLb(images, startIdx){
    if(!lightbox||!lbImg) return;
    lbImages  = images;
    lbCurrent = startIdx;
    lbImg.src = lbImages[lbCurrent].src;
    lbImg.alt = lbImages[lbCurrent].alt || '';
    setLbZoom(1);
    buildLbDots();
    const single = lbImages.length < 2;
    if(lbPrev) lbPrev.style.display = single ? 'none' : '';
    if(lbNext) lbNext.style.display = single ? 'none' : '';
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
    almaCapas.abrir(lightbox, lbClose);
  }

  function closeLb(){
    if(!lightbox) return;
    if(!lightbox.classList.contains('open')) return;
    lightbox.classList.remove('open');
    almaCapas.ajustarScroll();
    almaCapas.cerrar(lightbox);
    lbImages=[]; lbCurrent=0; lbScale=1;
    if(lbImg){ lbImg.style.transform=''; lbImg.style.cursor=''; }
  }

  lbClose?.addEventListener('click', closeLb);
  lbPrev?.addEventListener('click',  e=>{ e.stopPropagation(); lbGoTo(lbCurrent-1); });
  lbNext?.addEventListener('click',  e=>{ e.stopPropagation(); lbGoTo(lbCurrent+1); });
  lbZoomIn?.addEventListener('click',  e=>{ e.stopPropagation(); setLbZoom(lbScale+0.5); });
  lbZoomOut?.addEventListener('click', e=>{ e.stopPropagation(); setLbZoom(lbScale-0.5); });
  lbImg?.addEventListener('click', e=>{ e.stopPropagation(); setLbZoom(lbScale+0.5); });
  // Cierra al tocar el fondo (lb-img-wrap cubre todo el overlay, por eso verificamos el wrap también)
  const lbWrap = document.querySelector('#rcLightbox .lb-img-wrap');
  lbWrap?.addEventListener('click', e=>{ if(e.target===lbWrap) closeLb(); });
  lightbox?.addEventListener('click', e=>{ if(e.target===lightbox) closeLb(); });

  // Swipe en lightbox (móvil)
  let lbTx=0;
  lightbox?.addEventListener('touchstart', e=>{ lbTx=e.touches[0].clientX; }, {passive:true});
  lightbox?.addEventListener('touchend', e=>{
    const diff=lbTx-e.changedTouches[0].clientX;
    if(Math.abs(diff)>40){ diff>0 ? lbGoTo(lbCurrent+1) : lbGoTo(lbCurrent-1); }
  });

  // Teclado
  document.addEventListener('keydown', e=>{
    if(!lightbox?.classList.contains('open')) return;
    if(e.key==='Escape')     closeLb();
    if(e.key==='ArrowRight') lbGoTo(lbCurrent+1);
    if(e.key==='ArrowLeft')  lbGoTo(lbCurrent-1);
    if(e.key==='+')          setLbZoom(lbScale+0.5);
    if(e.key==='-')          setLbZoom(lbScale-0.5);
  });

  // ── Carousels ─────────────────────────────────────────
  document.querySelectorAll('[data-carousel]').forEach(car=>{
    const track  = car.querySelector('.rc-track');
    const slides = car.querySelectorAll('.rc-slide');
    const dots   = car.querySelectorAll('.rc-dot');
    const total  = slides.length;
    let current  = 0;
    let timer;

    // Recoge las imágenes de este carousel para el lightbox
    const carImages = Array.from(slides).map(sl=>{
      const img = sl.querySelector('img');
      return { src: img?.src||'', alt: img?.alt||'' };
    });

    function goTo(idx){
      current = ((idx % total) + total) % total;
      track.style.transform = `translateX(-${current*(100/total)}%)`;
      dots.forEach((d,i)=>d.classList.toggle('rc-dot-active', i===current));
    }

    function startAuto(){ timer = setInterval(()=>goTo(current+1), 8000); }
    function stopAuto(){  clearInterval(timer); }

    car.querySelector('.rc-prev')?.addEventListener('click', e=>{
      e.stopPropagation(); stopAuto(); goTo(current-1); startAuto();
    });
    car.querySelector('.rc-next')?.addEventListener('click', e=>{
      e.stopPropagation(); stopAuto(); goTo(current+1); startAuto();
    });
    dots.forEach((dot,i)=>{
      dot.addEventListener('click', e=>{
        e.stopPropagation(); stopAuto(); goTo(i); startAuto();
      });
    });

    car.addEventListener('mouseenter', stopAuto);
    car.addEventListener('mouseleave', startAuto);

    // Swipe táctil (móvil)
    let tx=0;
    car.addEventListener('touchstart', e=>{ tx=e.touches[0].clientX; }, {passive:true});
    car.addEventListener('touchend', e=>{
      const diff = tx - e.changedTouches[0].clientX;
      if(Math.abs(diff)>42){ stopAuto(); goTo(diff>0?current+1:current-1); startAuto(); }
    });

    // Click en slide → abre lightbox en la foto correcta
    slides.forEach((slide, i)=>{
      slide.addEventListener('click', ()=>openLb(carImages, i));
    });

    startAuto();
  });
})();

// ── Footer product links → abre modal del producto ───────
document.querySelectorAll('[data-open-product]').forEach(el=>{
  el.addEventListener('click', e=>{
    e.preventDefault();
    const idx = el.dataset.openProduct;
    document.querySelector(`.product-card[data-product="${idx}"]`)?.click();
  });
});

/* ── ANUNCIO EN VIDEO ─────────────────────────────────────────────
   Se abre una sola vez por visita y dura lo que dura el video.

   Dos reglas que no se pueden saltar:

   1. Nada puede taparle el banner de cookies. La norma colombiana pide
      un consentimiento previo, expreso e informado, y eso significa que
      la persona tiene que poder decidir sin obstáculos encima. Por eso
      el anuncio espera al aviso 'alma:cookies-resueltas' que manda
      js/cookies.js cuando el banner se va.

   2. El video arranca en silencio. Los navegadores bloquean el arranque
      automático con sonido, así que el sonido lo activa la persona. */
(function () {
  var overlay = document.getElementById('annOverlay');
  if (!overlay) return;

  var video    = document.getElementById('annVideo');
  var cerrar   = document.getElementById('annClose');
  var sonido   = document.getElementById('annSound');
  var quitarMute = document.getElementById('annUnmute');
  var barra    = document.getElementById('annTimerBar');
  var etiqueta = document.getElementById('annTimerLabel');
  var cta      = document.getElementById('annCta');

  var CLAVE = 'botanica_anuncio_visto';
  var RESPALDO_MS = 6000;   /* por si el aviso de cookies nunca llega (y el banner ya no está) */
  var ESPERA_VIDEO_MS = 5000;  /* si el video no carga, no se deja el modal colgado */
  var TOPE_MS = 90000;         /* techo absoluto: nunca se queda abierto más */
  var abierto = false, animando = null, arrancado = false;
  var relojCarga = null, relojTope = null;

  /* Una vez por visita: se guarda en sessionStorage, que se borra al
     cerrar la pestaña. Recargar con F5 no lo vuelve a mostrar; volver
     mañana, sí. */
  function yaLoVio() {
    try { return sessionStorage.getItem(CLAVE) === '1'; } catch (_) { return false; }
  }
  function marcarVisto() {
    try { sessionStorage.setItem(CLAVE, '1'); } catch (_) {}
  }

  var SVG_MUDO  = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>';
  var SVG_AUDIO = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';
  if (sonido) sonido.innerHTML = SVG_MUDO;

  function activarSonido() {
    if (!video) return;
    video.muted = false;
    if (sonido) { sonido.innerHTML = SVG_AUDIO; sonido.style.display = 'flex'; }
    if (quitarMute) {
      quitarMute.classList.add('out');
      setTimeout(function () { quitarMute.style.display = 'none'; }, 380);
    }
  }

  /* La barra baja al ritmo real del video en vez de con una duración
     fija, para que lo que se ve coincida con lo que queda por ver. */
  function seguirProgreso() {
    if (!video || !video.duration || !isFinite(video.duration)) return;
    if (relojCarga) { clearTimeout(relojCarga); relojCarga = null; }
    var restante = Math.max(0, video.duration - video.currentTime);
    if (barra) barra.style.width = (restante / video.duration * 100) + '%';
    if (etiqueta) {
      var seg = Math.ceil(restante);
      etiqueta.innerHTML = seg > 0 ? 'Se cierra en <strong>' + seg + '</strong>s' : 'Cerrando…';
    }
    animando = requestAnimationFrame(seguirProgreso);
  }

  /* Solo se abre si el video está listo para verse. Antes se abría de
     una y, si el archivo fallaba, la persona veía un rectángulo negro
     unos segundos antes de que la red de seguridad lo cerrara. Mejor no
     enseñar nada que enseñar algo roto. */
  function abrirCuandoEsteListo() {
    if (abierto || yaLoVio() || !video) return;

    if (video.readyState >= 1) { abrir(); return; }   /* metadatos ya cargados */

    var listo = false;
    var seguir = function () {
      if (listo) return;
      listo = true;
      clearTimeout(espera);
      abrir();
    };
    video.addEventListener('loadedmetadata', seguir, { once: true });
    video.addEventListener('error', function () { listo = true; clearTimeout(espera); }, { once: true });
    /* Si no hay metadatos a tiempo, el anuncio simplemente no sale */
    var espera = setTimeout(function () { listo = true; }, ESPERA_VIDEO_MS);
    video.load();
  }

  function abrir() {
    if (abierto || yaLoVio()) return;
    abierto = true;
    marcarVisto();
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    window.almaCapas.abrir(overlay, cerrar);
    if (video) {
      video.muted = true;
      var intento = video.play();
      if (intento && intento.catch) intento.catch(function () {
        /* Si el navegador ni siquiera deja arrancar en silencio, se
           cierra el plazo por duración para no dejar el modal colgado. */
        if (etiqueta) etiqueta.textContent = 'Toca para reproducir';
      });
      video.addEventListener('ended', cerrarAnuncio);

      /* Si el video no se puede reproducir —formato no admitido, archivo
         que no llega, datos cortados— no hay evento 'ended' ni duración,
         así que sin esto el anuncio se quedaría abierto para siempre
         mostrando un rectángulo negro. */
      video.addEventListener('error', cerrarAnuncio);
      relojCarga = setTimeout(function () {
        if (!video.duration || !isFinite(video.duration)) cerrarAnuncio();
      }, ESPERA_VIDEO_MS);
      relojTope = setTimeout(cerrarAnuncio, TOPE_MS);

      seguirProgreso();
    }
    if (typeof window.gtag === 'function') {
      window.gtag('event', 'anuncio_video_visto', {});
    }
  }

  function cerrarAnuncio() {
    if (!abierto) return;
    abierto = false;
    if (animando) cancelAnimationFrame(animando);
    if (relojCarga) clearTimeout(relojCarga);
    if (relojTope) clearTimeout(relojTope);
    overlay.classList.remove('open');
    window.almaCapas.ajustarScroll();
    window.almaCapas.cerrar(overlay);
    if (video) { video.pause(); }
  }

  cerrar && cerrar.addEventListener('click', cerrarAnuncio);
  overlay.addEventListener('click', function (e) { if (e.target === overlay) cerrarAnuncio(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && abierto) cerrarAnuncio();
  });
  cta && cta.addEventListener('click', cerrarAnuncio);

  quitarMute && quitarMute.addEventListener('click', activarSonido, { once: true });
  quitarMute && quitarMute.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activarSonido(); }
  }, { once: true });

  sonido && sonido.addEventListener('click', function (e) {
    e.stopPropagation();
    if (!video) return;
    video.muted = !video.muted;
    sonido.innerHTML = video.muted ? SVG_MUDO : SVG_AUDIO;
  });

  /* Arranque: en cuanto el banner de cookies deja la pantalla libre.
     El plazo de respaldo cubre el caso de que ese aviso no llegue. */
  function arrancar() {
    if (arrancado) return;
    arrancado = true;
    setTimeout(abrirCuandoEsteListo, 450);
  }
  /* La comprobación va dentro de DOMContentLoaded a propósito. Este
     archivo se ejecuta antes que el arranque de js/cookies.js, así que
     mirar 'ck-abierto' aquí mismo daría siempre falso y el anuncio se
     abriría encima del banner. Como cookies.js registra su escucha antes
     que esta, para cuando llega este turno el banner ya está puesto. */
  function decidirArranque() {
    if (document.body.classList.contains('ck-abierto')) {
      document.addEventListener('alma:cookies-resueltas', arrancar, { once: true });
      /* El respaldo nunca abre el anuncio encima del banner: si a los
         6 s la persona todavía no ha decidido, se espera a que decida.
         Antes lo abría igual y el video tapaba Aceptar y Rechazar. */
      setTimeout(function () {
        if (!document.body.classList.contains('ck-abierto')) arrancar();
      }, RESPALDO_MS);
    } else {
      /* Sin banner, porque ya había decidido antes: se abre enseguida */
      setTimeout(arrancar, 700);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', decidirArranque);
  } else {
    decidirArranque();
  }
})();
