/* Cursor propio: un punto que va exacto donde esta el raton y un aro que
   llega un poco despues.

   Esta en un archivo aparte y no dentro de cada pagina porque lo usan las
   dos, y copiar cuarenta lineas de JS en dos sitios es como empezaron los
   problemas del CSS de esta web. Es el primer trozo de cromo compartido
   que vive fuera; el CSS va detras.

   Por que un punto Y un aro, y no solo el aro: el aro va con retraso a
   proposito, y un cursor que llega tarde al sitio donde apuntas se siente
   roto. El punto, que no lleva retraso ninguno, es el que dice donde vas a
   pulsar; el aro es el adorno que lo sigue. Asi el retraso se lee como
   inercia y no como lentitud.

   No se dibuja nada si no hay raton de verdad (hover:hover y pointer:fine)
   o si se ha pedido menos movimiento: en esos casos no se toca el cursor
   del sistema y esto no corre. Tampoco se oculta el cursor nativo desde el
   CSS a secas: la clase que lo oculta la pone este archivo, asi que si el
   JS no llega a ejecutarse la pagina se queda con el cursor de siempre en
   vez de con ninguno. */
(function(){
  var fino = matchMedia('(hover:hover) and (pointer:fine)').matches;
  var quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!fino || quieto) return;

  var raiz = document.documentElement;
  var aro = document.createElement('span');
  var punto = document.createElement('span');
  aro.className = 'cursor-aro';
  punto.className = 'cursor-punto';
  aro.setAttribute('aria-hidden', 'true');
  punto.setAttribute('aria-hidden', 'true');
  document.body.appendChild(aro);
  document.body.appendChild(punto);
  raiz.classList.add('cursor-propio');

  /* La altura de la cabecera, de body{padding-top:76px}. */
  var CABECERA = 76;

  /* Donde acaba el hero, en coordenadas del documento. Se mide al cargar y
     al cambiar el tamano de la ventana, NUNCA en el movimiento del raton:
     un getBoundingClientRect() por cada pointermove obliga a rehacer la
     maquetacion en medio del evento. El desplazamiento se guarda en el
     oyente de scroll por lo mismo. En el aviso no hay hero, asi que esto
     queda en 0 y el cursor va siempre oscuro, que es lo correcto. */
  var hero = document.querySelector('.viaje');
  var finHero = 0, desp = window.scrollY || 0;
  function mideHero(){
    desp = window.scrollY || 0;
    finHero = hero ? hero.getBoundingClientRect().bottom + desp : 0;
  }
  mideHero();
  addEventListener('load', mideHero);
  var tm; addEventListener('resize', function(){ clearTimeout(tm); tm = setTimeout(mideHero, 150); });

  var x = 0, y = 0;          /* donde esta el raton */
  var ax = 0, ay = 0;        /* donde va el aro */
  var vivo = false, raf = null, colocado = false;

  function pinta(){
    raf = null;
    /* 0.2 por cuadro: a 60 Hz el aro cubre el 90% de la distancia en unos
       0.2 s. Mas bajo y parece que arrastra; mas alto y deja de notarse
       que va detras. */
    ax += (x - ax) * 0.2;
    ay += (y - ay) * 0.2;
    if (Math.abs(x - ax) < 0.1) ax = x;
    if (Math.abs(y - ay) < 0.1) ay = y;
    aro.style.translate = ax + 'px ' + ay + 'px';
    if (ax !== x || ay !== y) raf = requestAnimationFrame(pinta);
  }
  function anima(){ if (!raf) raf = requestAnimationFrame(pinta); }

  /* El punto se escribe aqui mismo y no en el bucle: es lo que tiene que
     ir pegado al raton, y esperar al cuadro siguiente ya seria un retraso.
     Es una escritura de transform sobre un elemento fijo, que el
     compositor resuelve sin tocar la maquetacion. */
  addEventListener('pointermove', function(e){
    x = e.clientX; y = e.clientY;
    punto.style.translate = x + 'px ' + y + 'px';
    if (!colocado){ ax = x; ay = y; aro.style.translate = x + 'px ' + y + 'px'; colocado = true; }
    if (!vivo){ vivo = true; raiz.classList.add('cursor-visible'); }
    claridad();
    anima();
  }, { passive: true });

  /* Claro u oscuro segun lo que tenga JUSTO debajo. El hero es morado
     oscuro y el resto de la pagina es casi blanco, asi que un solo color
     desaparece en una de las dos mitades.

     Esto se decidia con la clase sobre-noche, y estaba mal: esa clase dice
     que queda hero debajo de la cabecera, no que el raton este encima del
     hero. Con el hero a medio salir, el cursor seguia blanco sobre la
     seccion clara de abajo. Ahora se compara la posicion del raton en el
     documento contra donde acaba el hero, que es la pregunta de verdad.

     La excepcion es la barra: sus 76 px son claros aunque haya hero
     detras, salvo arriba del todo, donde la barra es transparente y lo que
     se ve es el hero. */
  /* Un panel claro que flota sobre el hero (el selector de paletas) se
     marca con data-cursor="oscuro": encima de el, el cursor va oscuro
     aunque detras este el hero. Lo decide pointerover, no la geometria. */
  var sobreOscuro = false;
  var claroAhora = null;
  function claridad(){
    var sobreBarra = y < CABECERA && !raiz.classList.contains('arriba');
    var claro = !sobreOscuro && !sobreBarra && (y + desp) < finHero;
    if (claro === claroAhora) return;
    claroAhora = claro;
    aro.classList.toggle('claro', claro);
    punto.classList.toggle('claro', claro);
  }

  /* Al salir de la ventana se apaga, o se queda un punto clavado en el
     borde mientras el raton esta en otra aplicacion. */
  addEventListener('pointerleave', function(){
    vivo = false; raiz.classList.remove('cursor-visible');
  }, { passive: true });
  addEventListener('blur', function(){
    vivo = false; raiz.classList.remove('cursor-visible');
  });

  /* Sobre lo que se puede pulsar el aro crece. pointerover solo salta al
     cruzar de un elemento a otro, no en cada movimiento, asi que el
     closest() se paga muy de vez en cuando. */
  /* Y sobre lo que esta apagado se encoge y se raya. Esto no es adorno:
     al ocultar el cursor del sistema se pierde el not-allowed, que en el
     calendario es lo unico que dice por que un dia no se puede elegir.
     Un boton apagado da las dos condiciones, y gana la de apagado. */
  var PULSABLE = 'a,button,summary,label,select,[role="button"]';
  var APAGADO  = ':disabled,[aria-disabled="true"]';
  addEventListener('pointerover', function(e){
    var t = e.target;
    var cierra = t && t.closest ? t : null;
    var apagado = !!(cierra && cierra.closest(APAGADO));
    var sobre = !apagado && !!(cierra && cierra.closest(PULSABLE));
    aro.classList.toggle('toca', sobre);
    aro.classList.toggle('veta', apagado);
    var oscuro = !!(cierra && cierra.closest('[data-cursor="oscuro"]'));
    if (oscuro !== sobreOscuro){ sobreOscuro = oscuro; claridad(); }
  }, { passive: true });

  /* Si el hero cambia de estado sin que el raton se mueva (por el scroll),
     el color hay que revisarlo igual. */
  addEventListener('scroll', function(){ desp = window.scrollY || 0; if (vivo) claridad(); }, { passive: true });

  /* Al hacer clic: el aro se comprime mientras se aprieta y sale una onda
     desde el punto. La onda es un elemento que se crea y se borra solo al
     terminar su animacion; anima scale y opacity, que resuelve el
     compositor. Sobre algo apagado no hay onda: sugeriria que el clic hizo
     algo. Solo raton y lapiz: un toque en una pantalla hibrida no tiene
     cursor que animar. */
  function suelta(){ aro.classList.remove('presiona'); }
  addEventListener('pointerdown', function(e){
    if (e.pointerType === 'touch') return;
    aro.classList.add('presiona');
    if (aro.classList.contains('veta')) return;
    var onda = document.createElement('span');
    onda.className = 'cursor-onda' + (claroAhora ? ' claro' : '');
    onda.setAttribute('aria-hidden', 'true');
    onda.style.translate = e.clientX + 'px ' + e.clientY + 'px';
    /* se borra al terminar la animacion, y por si no llega a terminar (la
       pestana se va a segundo plano a mitad), a los 800 ms de todos modos */
    onda.addEventListener('animationend', function(){ onda.remove(); });
    setTimeout(function(){ onda.remove(); }, 800);
    document.body.appendChild(onda);
  }, { passive: true });
  addEventListener('pointerup', suelta, { passive: true });
  addEventListener('pointercancel', suelta, { passive: true });
  addEventListener('blur', suelta);
})();
