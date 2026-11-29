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

  /* La altura de la cabecera. Sale de body{padding-top:76px}: por debajo
     de esa linea, mientras haya hero, el fondo es morado; por encima es la
     barra clara, salvo arriba del todo, donde la barra es transparente y
     lo que hay detras vuelve a ser el hero. */
  var CABECERA = 76;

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

  /* Claro u oscuro segun lo que tenga debajo. El hero es morado oscuro y
     el resto de la pagina es casi blanco, asi que un solo color
     desaparece en una de las dos mitades. Las clases que dicen donde
     estamos ya las lleva el script del hero: sobre-noche mientras queda
     hero debajo de la cabecera, arriba mientras no se ha desplazado nada.
     Leer classList no toca el DOM de verdad, no hay coste. */
  var claroAhora = null;
  function claridad(){
    var hero = raiz.classList.contains('sobre-noche');
    var claro = hero && (raiz.classList.contains('arriba') || y > CABECERA);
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
  }, { passive: true });

  /* Si el hero cambia de estado sin que el raton se mueva (por el scroll),
     el color hay que revisarlo igual. */
  addEventListener('scroll', function(){ if (vivo) claridad(); }, { passive: true });
})();
