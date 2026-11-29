/* Selector de paletas. TEMPORAL: se quita en cuanto la doctora elija una
   (los pasos estan al principio de css/paletas.css).

   La paleta elegida se guarda en localStorage, para que siga puesta al
   recargar o al pasar al aviso de privacidad, y se escribe en la direccion
   (?paleta=salvia) para poder mandar el enlace de una paleta concreta. Quien
   pone el atributo antes de pintar nada es una linea en el <head> de cada
   pagina; este archivo solo dibuja el selector y lo cambia despues. */
(function(){
  /* Los colores de las muestras son los de cada paleta, fijos: el selector
     tiene que ensenar las que todavia no estan puestas. Salen del mismo
     generador que css/paletas.css (noche, acento, fondo, calido). */
  var PALETAS = [
    {id:'lavanda',  nombre:'Lavanda',        texto:'La actual: morado profundo y lavanda, con ámbar.',
     muestras:['#241B47','#7E6FC4','#F5F1FB','#E2A13C']},
    {id:'salvia',   nombre:'Salvia',         texto:'Verdes suaves y un toque terracota: natural y tranquila.',
     muestras:['#0B2B1F','#588B70','#EEF5F3','#F39367']},
    {id:'turquesa', nombre:'Turquesa',       texto:'El verde azulado de su marca, con coral: confianza clínica sin frialdad.',
     muestras:['#002838','#108DA4','#EDF4FB','#F59071']},
    {id:'rosa',     nombre:'Rosa empolvado', texto:'Rosa suave y ciruela con dorado: cercana y cálida.',
     muestras:['#351A27','#A36B80','#F8F1F2','#DDA34D']},
    {id:'arena',    nombre:'Arena',          texto:'Tonos tierra y dorado: sobria y elegante.',
     muestras:['#312012','#9C7459','#F6F3EF','#D6A74A']}
  ];
  var raiz = document.documentElement;
  function existe(id){ return PALETAS.some(function(p){ return p.id === id; }); }
  function actual(){
    var id = raiz.getAttribute('data-paleta');
    return existe(id) ? id : 'lavanda';
  }
  /* una paleta desconocida en la direccion o en localStorage no se queda a
     medias: se vuelve a la lavanda */
  if (!existe(raiz.getAttribute('data-paleta'))) raiz.removeAttribute('data-paleta');

  function el(tag, clase, txt){
    var e = document.createElement(tag);
    if (clase) e.className = clase;
    if (txt) e.textContent = txt;
    return e;
  }

  /* ---------- el dibujo ---------- */
  var caja = el('div', 'paletas');
  /* el cursor propio decide su color por lo que hay debajo; sobre este
     panel blanco tiene que ir oscuro aunque detras este el hero */
  caja.setAttribute('data-cursor', 'oscuro');

  var boton = el('button', 'paletas-boton');
  boton.type = 'button';
  boton.setAttribute('aria-expanded', 'false');
  boton.setAttribute('aria-controls', 'paletas-panel');
  var puntos = el('span', 'paletas-puntos');
  puntos.setAttribute('aria-hidden', 'true');
  boton.appendChild(puntos);
  boton.appendChild(el('span', '', 'Paleta de color'));

  var panel = el('div', 'paletas-panel');
  panel.id = 'paletas-panel';
  panel.hidden = true;
  panel.setAttribute('role', 'group');
  panel.setAttribute('aria-label', 'Elegir paleta de color');
  panel.appendChild(el('p', 'paletas-titulo', 'Paleta de color'));
  var lista = el('ul', 'paletas-lista');
  var opciones = PALETAS.map(function(p){
    var li = el('li'), b = el('button', 'paletas-op');
    b.type = 'button';
    b.setAttribute('data-id', p.id);
    var tira = el('span', 'paletas-tira');
    tira.setAttribute('aria-hidden', 'true');
    p.muestras.forEach(function(c){ var i = el('i'); i.style.background = c; tira.appendChild(i); });
    b.appendChild(tira);
    b.appendChild(el('b', '', p.nombre));
    b.appendChild(el('small', '', p.texto));
    b.addEventListener('click', function(){ aplica(p.id); });
    li.appendChild(b);
    lista.appendChild(li);
    return b;
  });
  panel.appendChild(lista);
  panel.appendChild(el('p', 'paletas-nota',
    'Vista previa para elegir colores. La que elijas se queda puesta al recargar, y la dirección de la página la lleva para compartirla.'));

  caja.appendChild(panel);
  caja.appendChild(boton);
  document.body.appendChild(caja);

  /* ---------- el estado ---------- */
  function pinta(){
    var id = actual(), p = PALETAS.filter(function(x){ return x.id === id; })[0];
    puntos.textContent = '';
    p.muestras.slice(0, 3).forEach(function(c){ var i = el('i'); i.style.background = c; puntos.appendChild(i); });
    boton.setAttribute('aria-label', 'Paleta de color: ' + p.nombre + '. Cambiar');
    opciones.forEach(function(b){ b.setAttribute('aria-pressed', String(b.getAttribute('data-id') === id)); });
  }
  function aplica(id){
    if (id === 'lavanda') raiz.removeAttribute('data-paleta');
    else raiz.setAttribute('data-paleta', id);
    try { localStorage.setItem('paleta', id); } catch (e) {}
    try {
      var u = new URL(location.href);
      if (id === 'lavanda') u.searchParams.delete('paleta'); else u.searchParams.set('paleta', id);
      history.replaceState(history.state, '', u);
    } catch (e) {}
    pinta();
    /* el polvo del hero se pinta en canvas y no lee el CSS solo: se le avisa */
    document.dispatchEvent(new CustomEvent('paleta', { detail: id }));
  }

  /* ---------- abrir y cerrar ---------- */
  function abre(si){
    panel.hidden = !si;
    boton.setAttribute('aria-expanded', String(si));
    if (si){
      var sel = opciones.filter(function(b){ return b.getAttribute('aria-pressed') === 'true'; })[0];
      if (sel) sel.focus();
    }
  }
  boton.addEventListener('click', function(){ abre(panel.hidden); });
  document.addEventListener('click', function(e){
    if (!panel.hidden && !caja.contains(e.target)) abre(false);
  });
  document.addEventListener('keydown', function(e){
    if (e.key === 'Escape' && !panel.hidden){ abre(false); boton.focus(); }
  });

  pinta();
})();
