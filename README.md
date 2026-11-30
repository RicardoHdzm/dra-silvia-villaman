# Dra. Silvia Villaman — sitio

Dermatóloga pediátrica, clínica y estética. Culiacán, Sin.

Estático: HTML + CSS + JS vanilla. Sin build, sin dependencias.
Las únicas peticiones externas son las fuentes de Google (Plus Jakarta Sans e Instrument Serif).

## Archivos

```
index.html                 home completa: el hero y sus secciones
aviso-de-privacidad.html   borrador, pendiente de revisión legal
css/  style.css       el cromo que comparten las dos páginas: tokens, base,
                      atmósfera, cabecera, pie y cursor. Se enlaza ANTES
                      del <style> de cada página
      paletas.css     TEMPORAL: las paletas alternativas y el selector
js/   cursor.js       el cursor propio, también compartido
      paletas.js      TEMPORAL: el selector de paletas
favicon.svg
robots.txt
img/  logo.png          marca en azul marino sobre blanco — ya no la carga
                        ninguna página: las dos escriben la marca en texto
      logo-blanco.png   marca en blanco sobre verde azulado — sin usar, ver abajo
      dra-retrato-sin-fondo.webp  el retrato de la ficha, sin fondo y
                                  recortado a la figura (33 KB, la que carga)
      dra-retrato-sin-fondo.png   su original con transparencia, material de origen
      dra-retrato.webp  el retrato anterior, con fondo — ya no lo carga nada
      dra-retrato.png   su original, material de origen
      dra-flyer.webp    el flyer original, material de origen, ya no se usa
```

## En línea

**https://ricardohdzm.github.io/dra-silvia-villaman/**

Es una **previa**, no el sitio final. Lleva `noindex, nofollow` a propósito:
el horario del calendario sigue inventado y la cédula sin confirmar, así que
si Google lo indexa alguien puede llegar al consultorio a una hora que no
existe. **Quitar esa etiqueta solo cuando esos datos estén verificados y la
doctora apruebe el contenido.**

El repositorio tuvo que volverse **público** para poder usar GitHub Pages:
en cuenta personal, Pages sobre repos privados requiere plan de pago. Eso
significa que el código y todo el historial son públicos. Si más adelante se
prefiere ocultarlos, Cloudflare Pages y Netlify despliegan desde repos
privados en su plan gratuito.

## Correr en local

```
npx serve .
```

O cualquier servidor estático.

## El hero: una pantalla

Una sola pantalla de alto, con el titular centrado, el botón que lleva al menú
de síntomas y la credencial debajo. Nada se mueve con el scroll.

**Por qué es así.** Antes era un recorrido: el scroll pasaba por varias paradas
y cada una repintaba el fondo. Se quitó porque se trababa en Chrome y en
teléfono, y no era culpa de las paradas sino del fondo que movían. Eran seis
elementos grandes con `filter:blur()` y `mix-blend-mode`, recompuestos en cada
cuadro durante casi cuatro pantallas de scroll. Un `blur` sobre una capa
grande no se rasteriza una vez y ya: cada vez que algo de esa capa cambia —su
posición, su color, su `border-radius`— el navegador la vuelve a rasterizar
entera, y eso no lo hace la GPU gratis.

La regla que queda de aquello: **lo que se mueve no lleva blur, y lo que lleva
blur no se mueve.** Si algún día vuelve a animarse el fondo, hay que medirlo
antes, no suponerlo.

**El fondo de ahora son dos capas de `.campo`**, no una. Degradados radiales
morados, sin blur y sin mezcla: un radial ya nace difuso porque su última
parada es transparente, así que da la misma nube sin costar lo mismo.

Dos y no una por una razón concreta: **una sola capa que se traslada se ve
como una foto que se desliza**. El fondo se mueve pero no cambia, y eso se
lee como quietud. Con dos capas que van en sentidos contrarios y a distinto
periodo (`vaiven` a 23s, `deriva` a 17s, esta última girando además 12°), lo
que cambia es *dónde se cruzan*, y ahí aparece un tono que no está pintado en
ninguna de las dos. Eso es el tornasol, y es lo que antes daban las manchas
desenfocadas — pero sin repintar nada.

La segunda capa (`.campo.b`) no lleva color de fondo, solo sus radiales, para
que la primera se vea por debajo; la transparencia basta para que al solaparse
den un tercer color, sin `mix-blend-mode`. Como además gira, necesita más
margen que la primera: 160% y -30%, o las esquinas entrarían en pantalla.

Lo único que cambia por cuadro en las dos es su `transform`. Transformar una
capa ya rasterizada es de lo poco que de verdad sale gratis.

Encima van tres capas quietas:

- `#polvo`, un canvas con 140 motas en escritorio y 64 en teléfono que vienen
  del fondo hacia ti. Es lo único que se dibuja por cuadro, y solo mientras el
  hero está a la vista. Da escala: sin algo pequeño y definido, un degradado
  grande no dice a qué distancia está. Cada mota tiene su propio brillo y su
  propio bamboleo; si todas van igual, el conjunto se ve como una rueda
  girando en vez de como polvo. El límite no es pintarlas —son arcos de
  canvas, el dibujo más barato que hay— sino que pasadas unas 150 el campo
  empieza a leerse sucio en vez de profundo.
- La velocidad es `CICLO`: cuánto avanza una mota por milisegundo, así que
  `1/CICLO` es lo que tarda en cruzar de atrás a delante. Está en **6.7 s**.
  Empezó en 55 s y se subió dos veces porque se sentía quieto. No tiene nada
  que ver con los fotogramas, que siguen siendo los mismos: lo que cambia es
  cuánto recorre cada mota en cada uno. Medido, el paso máximo por cuadro es
  de 2.9 px, bastante por debajo de donde el movimiento se vería a saltos.
  Bajar de unos 4 s de travesía rompe el efecto: las motas dejan de leerse
  como polvo en suspensión y empiezan a leerse como lluvia.
- `.velo`, un radial oscuro que asienta el texto. Es **más ancho que la
  pantalla** a propósito: una rampa que cambia de pendiente dibuja cantos
  horizontales que se leen como bandas, y así sus bordes caen fuera.
- `.grano`, textura, que de paso rompe el escalonado en franjas que hace un
  degradado oscuro y amplio en pantallas de 8 bits.

### La cabecera tiene tres estados, no dos

1. **Arriba del todo y sobre el hero** — sin fondo, texto claro.
2. **Ya se movió, pero sigue el hero** — barra clara opaca, texto oscuro.
3. **Pasado el hero** — barra clara translúcida con desenfoque, texto oscuro.

El 2 existe por una razón concreta: en cuanto el hero se desplaza, su titular
sube y pasa por detrás de la barra. Sin fondo, "Cada piel cuenta" en blanco de
hasta 104 px se cruzaba con el nombre de la doctora y las dos cosas se volvían
ilegibles. Arriba del todo no pasa —ahí el titular está centrado y lejos— y es
donde la transparencia hace su trabajo: deja ver el hero entero.

**La barra del estado 2 fue oscura (`#160F2C`) y ya no lo es.** Dos barras
distintas según dónde estés hacen que la cabecera cambie de color al pasar el
hero, y la clara es la de la marca. Al unificarlas, el texto claro se quedó
solo en el estado 1, que es el único momento en que lo que sostiene al texto
es el hero: en cuanto aparece la barra clara, el texto vuelve a su color.

**Es opaca, y eso no es opcional.** Por detrás pasa el titular del hero en
blanco de 46 a 104 px, y al 86 % sus letras se leen a través de la barra. Una
barra que deja ver lo que tapa no está tapando nada.

**Y sin `backdrop-filter` mientras haya hero detrás**, también en escritorio:
ese fondo es un campo que se mueve solo y ahora además con el puntero, así que
desenfocarlo obligaría a rehacerlo en cada cuadro justo a lo ancho de la
barra. Más abajo, donde la página está quieta, el desenfoque del estado 3 sale
gratis y se queda. Medido, en los tres estados: transparente sin desenfoque,
`rgb(245,241,251)` sin desenfoque, y `rgba(245,241,251,.86)` con `blur(12px)`.

**Nada de esto cuesta por cuadro.** Los dos cambios los llevan
`IntersectionObserver`, no oyentes de scroll:

- el paso 1↔2 lo marca `#tope`, un centinela de 8 px pegado al origen del
  documento: cuando deja de estar a la vista, es que ya hubo scroll;
- el paso 2↔3 lo marca el propio hero, con un `rootMargin` de -90px.

Antes el estado de la cabecera se recalculaba en cada cuadro aunque no hubiera
nada que cambiar.

**En el teléfono la cabecera posada es color sólido, sin `backdrop-filter`.**
Desenfocar lo que hay detrás de una barra fija se recalcula en cada cuadro de
scroll, en toda la pantalla, y es de las cosas más caras que puede hacer una
página en un teléfono.

**La atmósfera del resto de la página** (`.atmos`) siguió el mismo camino: era
un elemento fijo con tres círculos de 62vw desenfocados a 70px. Estáticos, pero
una capa fija y desenfocada detrás de una página que se desplaza se recompone
en cada cuadro. Ahora son tres degradados radiales en el propio `.atmos`,
mismos colores y mismas posiciones, con `isolation:isolate` para que la mezcla
del grano se quede dentro.

**El atajo "Saltar al calendario" se quitó**, del teléfono y del escritorio.
En el teléfono caía justo debajo del botón de WhatsApp, y en los dos sitios
competía con el botón del titular. Las salidas del hero son ahora "Elegir lo
que veo", el "Agendar cita" de la cabecera y el botón de WhatsApp. Debajo del
titular queda solo la flecha.

**La señal de bajar es una flecha, no una palabra.** Fue `Desliza`, y antes
`Baja para entrar`. Las dos tenían el mismo problema: *deslizar* es un gesto de
pantalla táctil, y en escritorio nadie desliza, gira la rueda — la palabra
acertaba para la mitad de las visitas y sonaba rara para la otra mitad. Una
punta de flecha que cae y se desvanece no pertenece a ningún vocabulario de
gesto ni a ningún idioma, y a 26 px se lee mejor un símbolo en movimiento que
una palabra en mayúsculas muy espaciada.

Dos detalles que no son opcionales: **el centrado va en el contenedor y la
animación en el svg**, porque si las dos tocaran `transform` la segunda se
comería el `translateX(-50%)` y la flecha se iría a la derecha; y la animación
**se para en cuanto el hero sale de pantalla** (`html:not(.sobre-noche)`), por
el mismo criterio que apaga el polvo. Con `prefers-reduced-motion` la regla
general la deja quieta, y quieta se sigue leyendo.

**El hero acaba en un pie de identidad de dos partes.** Arriba las tres
cédulas —profesional, de especialidad y de dermatología pediátrica—, abajo la
dirección del consultorio con su icono de lugar. La raya divisoria la lleva la
parte de arriba, que es lo que separa el bloque del botón; en la de abajo
partiría el pie por la mitad.

**Las etiquetas son cortas y parejas: "Cédula profesional", "Especialidad",
"Dermatología pediátrica".** Las tres empezaban por "cédula de", y "cédula de
dermatología pediátrica" salía tan larga que esa columna pesaba más que las
otras dos juntas y rompía la fila. Basta con que la primera diga "cédula":
las que siguen se leen como lo mismo. La forma completa sigue escrita en el
pie de la página y en el aviso de privacidad.

**Son columnas con su etiqueta encima, no una frase corrida.** Corridas, los
números se leían como un párrafo y había que deletrear dónde acababa uno y
empezaba el siguiente. En columnas se escanean. **En el teléfono cambian de
forma:** las columnas no caben de lado y cada una se parte en tres líneas, así
que por debajo de 620 px cada cédula ocupa un renglón entero con la etiqueta y
el número en la misma línea. La columna es para cuando hay ancho.

El nombre vive **solo** en el párrafo de entrada ("Soy la **Dra. Silvia
Villaman Lugo**…"), en negrita y en la tinta clara: sobre el campo oscuro el
peso extra solo se nota si además sube el contraste. Lleva `white-space:nowrap`
para que no se parta entre dos líneas, que es lo que hacía en el teléfono
("Dra. Silvia Villaman" arriba y "Lugo" abajo). Mide unos 199 px y el bloque
más estrecho en el que vive son 248, así que cabe; si el nombre creciera, hay
que medirlo otra vez. Antes se repetía encabezando las cédulas. El permiso COFEPRIS salió
del hero: vive en el pie de la página y en el aviso de privacidad, que es
donde la publicidad médica lo tiene que llevar. Y el hospital salió del
hero: lo dice la sección "Sobre mí" justo debajo, la tarjeta de credenciales,
la meta descripción y el JSON-LD, así que no se pierde.

**El número de WhatsApp tampoco está escrito en el hero.** En su lugar, el
botón flotante de la esquina —que antes se escondía sobre el hero para no
amontonar llamadas a la acción— ahora está a la vista también ahí. Un icono
en la esquina no compite con el botón del titular: son dos cosas distintas,
uno abre el chat y el otro lleva al menú de síntomas. **Si alguna vez se
vuelve a esconder sobre el hero, hay que devolver el número**, o el hero se
queda sin ninguna vía directa a WhatsApp.

**El icono va en el flujo del texto, no como hermano flex**, y en el color del
texto que acompaña, no en el de la marca: es una señal de qué cosa es el dato,
no un adorno. Con `inline-flex` y `gap`, cuando la dirección se parte en dos
líneas —y en un teléfono se parte siempre— el icono se quedaba centrado a
media altura y lejos del texto, porque el hueco era el `gap` del flex y no un
espacio. En el flujo se queda pegado a "Consultorio" y la frase se centra
sola.

Las cédulas son obligatorias en publicidad médica en México. **No se apagan
con opacidad** —ni ellas ni sus etiquetas—: se probó a `rgba(205,198,224,.68)`
y el contraste caía a 3.43 sobre el peor caso del campo, por debajo del 4.5
que hace falta. Un dato que la ley obliga a publicar no puede quedarse al
borde de la legibilidad, así que la etiqueta se distingue por cuerpo y
espaciado, no por transparencia. Medido: 5.48.

Las cédulas aparecen en cuatro sitios —hero, tarjeta de costos, pie de
`index.html` y aviso de privacidad— y **los cuatro tienen que decir lo
mismo**. Hoy coinciden. El COFEPRIS, con su prefijo `APC`, está en los dos
pies. Si se toca un dato, se tocan todas sus copias.

**Dos trampas que ya costaron una vez cada una.**

- **El párrafo de entrada se marca con `.entrada`, no con `p`.** `.cedulas`
  era otro `<p>` dentro de `.titular`, y un selector de dos partes como
  `.titular p` pesa más que `.cedulas` sola, así que le pisaba el tamaño, el
  margen, el ancho y la sombra sin que se viera en su propia regla: en el
  teléfono salía a 17 px. Dentro de `.titular`, cada cosa por su clase.
- **El `gap` de un `inline-flex` cae entre TODOS los hijos, texto suelto
  incluido.** Con `<svg>` + `<b>Pedro María Anaya 2188</b>, Culiacán` dentro
  del mismo contenedor, el hueco se colaba entre el `<b>` y la coma y salía
  "…2188 , Culiacán". Por eso cada dato va envuelto en `.dato`: así el
  contenedor tiene dos hijos y el hueco cae donde debe.

**El bloque mide 960 px de ancho, no 700.** A 700 se veía como una columna
estrecha en medio de mucho vacío en una pantalla de 1900: el titular se partía
en tres líneas y las cédulas en dos filas. Lo que manda el largo de línea no
es esta caja sino los `max-width` en `ch` de cada pieza —16ch el titular, 60ch
el párrafo—, que es donde se mide la lectura.

Los dos llevan `text-wrap:balance`, que reparte las líneas en vez de llenar la
primera y dejar lo que sobre en la última. Sin él, "Sinaloa." se quedaba sola
en un renglón. Donde no está soportado, el texto fluye como siempre.

**La fila de cédulas se ve cuadrada por dos cosas a la vez**, y hacen falta
las dos:

- Las etiquetas caben en una sola línea. Antes no: "cédula de dermatología
  pediátrica" se partía en dos y esa columna sobresalía por arriba, así que la
  fila se veía descuadrada. Se arregló acortando el texto, no subiendo el
  `max-width`; el de 300 px es el techo, no la medida.
- `align-items:flex-end` alinea los números entre sí. Es el seguro por si
  alguna etiqueta vuelve a partirse —una traducción, un dato nuevo, una
  pantalla más angosta—: alineadas por arriba, su número caería un renglón más
  abajo que los demás.

**El hero se aprieta en pantallas bajas**, en un `@media (max-height:700px)`.
El corte sale de una cuenta, no de un número redondo: el titular va centrado,
así que para que su borde superior libre los 75 px de la cabecera hace falta
`(alto − altoDelTitular) / 2 ≥ 75`. Con el bloque a 960 px el titular mide
unos 496 en un teléfono, lo que daría 646 px de pantalla — pero medido en un
375×667 esa cuenta deja 10 px de holgura, que no es holgura. De ahí el 700.
Estuvo en 800 cuando el bloque medía 700 px de ancho y el titular 629: al
ensanchar, caben más palabras por línea, el titular encoge y el corte baja con
él. **Si se vuelve a tocar el ancho, hay que rehacer esta cuenta y medirla.**

Ahí dentro, el titular también tiene que encoger cuando la ventana es
**ancha**: su tamaño sale de `7.6vw`, así que en 1280×720 daba 97 px y un
mínimo en píxeles no lo tocaba. Hace falta `min(7.6vw, 8.6vh)`, que le pone
techo en alto de ventana, que es la medida que de verdad falta ahí.

**Por debajo de 520 px de alto el hero deja de ser de una pantalla exacta.**
Un teléfono en horizontal mide unos 380: ahí la cuenta no da por mucho que se
encoja la letra, no hay forma de centrar un bloque de 300 px y además librar
una cabecera de 75. La salida no es esconder datos que la ley obliga a
publicar, sino dejar que el hero crezca y se desplace. El relleno superior es
de 176 px y no de 96 porque `.viaje` lleva `margin-top:-76px` para meterse
debajo de la cabecera, así que hay que recuperar esos 76 antes de empezar a
separar de la barra.

Comprobado sin solapes en 375×667, 375×812, 740×380, 768×1024, 1280×720,
1440×800, 1440×900 y 1900×960.

**La marca del menú es siempre texto, nunca `logo.png`.** Ese archivo es navy
sobre blanco **opaco**: sobre fondo oscuro no hay filtro que lo salve, porque
cualquier inversión pinta la caja entera. Y alternar imagen y texto al pasar el
hero hacía parpadear la cabecera. El texto solo cambia de color según el fondo.
Si algún día llega el logo en SVG o PNG transparente, aquí es donde entra.

**El menú de los seis síntomas** vive en la banda `.entradas`, a la que apunta
el botón del hero. Es la primera decisión que se le pide al visitante y por eso
no está escondida detrás de nada.

### El hero sigue al puntero

Tres capas a distinto paso: el campo de atrás se mueve 34px con el ratón, el
de delante 50px **al revés**, y el titular 5px a favor. Lo que se lee como
profundidad es la diferencia; si las tres fueran igual se vería una estampa
deslizándose entera.

**El reparto no es el primero que se probó.** Empezó en 16 / −24 / 7 y se
sentía flojo. El titular está centrado y no tiene nada contra qué
compararse, así que 7px de deriva no se leen; lo que de verdad se ve es el
cruce de los dos campos, porque al ir en sentidos contrarios cambia el color
donde se solapan. Así que el movimiento se fue al fondo y se le quitó al
texto, en dos pasos: primero 26 / −38 / 5, y después el fondo otra vez
hasta 34 / −50. El suavizado bajó en el primero de 0.07 a 0.05 para que la
inercia se note más.

- **Va en `translate`, no dentro de `transform`.** Los dos campos ya tienen
  una animación sobre `transform` (`vaivén` y `deriva`), y una animación se
  queda con la propiedad entera: escribir `transform` aquí borraría el vaivén.
  `translate` es una propiedad aparte que se compone con `transform`, así que
  conviven. Comprobado (con el primer reparto): con el puntero arriba a la
  derecha, `.campo` trasladaba `12.2px −7.6px` y su `transform` seguía
  siendo `matrix(1.04871, …)`.
- **No abre un bucle propio.** Se cuelga del `requestAnimationFrame` que ya
  dibuja el polvo, que solo corre mientras el hero está a la vista y la
  pestaña delante. Un segundo bucle costaría más que el polvo entero.
- **No lee nada del DOM en el evento.** La posición se mide contra la ventana
  y no contra la caja del hero: un `getBoundingClientRect()` en cada
  `pointermove` obliga a rehacer la maquetación justo después de que el cuadro
  anterior escribiera `--mx`, que es el clásico tirón de los paralajes. El
  hero ocupa la ventana entera mientras se ve, así que la cuenta sale igual.
- **`--mx` y `--my` se escriben sobre `.viaje`, no sobre `:root`**, para que
  el recálculo de estilo se quede en el hero (tres elementos) y no recorra la
  página. El valor por defecto sí vive en `:root`.
- **Solo escribe cuando el valor cambia.** El suavizado persigue el objetivo
  un 5% por cuadro —el 90% en tres cuartos de segundo a 60 Hz— y se
  engancha cuando queda menos de 0.0015, así que al
  parar el ratón deja de escribirse: el bucle sigue por el polvo pero ya no
  provoca recálculo.

**Lo que cuesta: 0.18 ms por cuadro**, un 1.1% de un cuadro de 60 Hz, y es una
cota alta —la medición incluye una lectura forzada de maquetación que el
código real no hace—. Solo con ratón (`hover:hover` y `pointer:fine`) y solo
sin `prefers-reduced-motion`: en una pantalla táctil `pointermove` se dispara
al arrastrar y el hero pegaría un salto en cada toque. Medido en 375×812:
`--mx` nunca se escribe y el titular queda en `0px`.

El titular se mueve 5px como mucho, muy por debajo del relleno del botón, y
como el suavizado lo deja quieto en cuanto el ratón se para, el botón no se
escapa justo al ir a pulsarlo. **No subir esa cifra** sin volver a pensar en
eso.

**Los campos se dibujan más grandes que la pantalla para que esto quepa**
(120 % con −10 %, y 160 % con −30 %). Medido con el ratón en cada esquina y
el vaivén congelado en cada extremo: a 1280×860 el campo de atrás sobra al
menos 60px por cada lado, y a 800×500 al menos 27 (con el reparto anterior
eran 66 y 33). El lado más justo es el de abajo. En el teléfono no corre.
**Si se suben estas cifras hay que repetir esa medición**, o aparecerá una
franja clara en el borde, que es el fondo de la página asomando.

## Concepto

Lo que el visitante elige en la banda `.entradas` es un **síntoma**, no un motivo: el motivo depende de si la consulta es para un
niño o para un adulto, así que el mapeo (`SINTOMAS`) se resuelve en el módulo de
agendar, cuando ya se sabe para quién es.

La idea de las dos pieles —una doctora, dos consultas— vive en los dos carriles
de padecimientos, que es donde es una observación útil y no un acertijo.

En esa banda hay una línea viva, "Puedes pedir cita desde el viernes
27", calculada de la misma constante `HORARIOS`. Dice "pedir", no "reservar",
porque eso es lo que de verdad hace el sitio.

## Secciones ocultas

- **"La consulta" y sus seis pasos.** Retirada a petición del cliente. No está
  borrada: vive entera y comentada en `index.html`, justo antes de la sección
  de agendar. Para recuperarla basta quitar el comentario y devolver sus ligas
  al menú y al pie.

## El aviso de privacidad comparte la piel de la portada

Mismos tokens, misma atmósfera de fondo, misma cabecera y mismo pie, y ya no
copiados: los dos vienen de [`css/style.css`](css/style.css). El `<style>`
propio del aviso quedó en 35 líneas, solo la columna de lectura del
documento.

Tres cosas que el aviso **no** lleva, y es a propósito:

- **El hero y su JS.** Ahí no hay nada que animar.
- **Los tres estados de la cabecera.** Sin hero no hay nada que librar, así
  que la barra va siempre en su estado 3 y `posado` se escribe en el
  marcado, no lo pone un `IntersectionObserver`.
- **El botón flotante de WhatsApp.** En una página legal estorba más que
  ayuda: quien entra a leer esto no entra a agendar.

De paso, el aviso dejó de usar `logo.png` —lo ponía con `mix-blend-mode`— y
escribe la marca en texto, igual que la portada. Con eso **ninguna página del
sitio carga ya ese archivo**.

## Caminos ya explorados

Para no volver a recorrerlos sin querer:

- **Hero de recorrido en color** (el scroll pasaba por paradas y el fondo
  cambiaba de tono en cada una; manchas desenfocadas, fondo tornasol, paleta
  morada). Gustó mucho de ver, pero se trababa en Chrome y en teléfono: lo caro
  era el campo de manchas con `filter:blur()` y `mix-blend-mode` repintado en
  cada cuadro. Completo en el historial hasta `54731fc`. Si se retoma, el fondo
  tiene que estar ya rasterizado y lo único que cambie debe ser una
  transformación.
- **Hero de recorrido por la piel** (el scroll metía la cámara cuatro
  milímetros dentro del tejido, con una malla de nodos y una anomalía por
  parada, y un medidor de profundidad en milímetros de verdad). Se sustituyó
  porque al cliente no le convenció. En el historial hasta `a43306e` la versión
  lateral y después la de profundidad.
- **Hero de "las dos pieles"** (titular en dos líneas que se desteñían con el
  cursor, retrato recortado a la derecha, control deslizante). Descartado: era
  la plantilla de medio gremio médico, pedía hover para dar algo y en reposo era
  un póster. Vive en el historial hasta `bb38cb0`.
- **Hero de la pregunta** ("¿Qué le ves a la piel?", centrado y tipográfico, con
  las seis entradas en rejilla). No se descartó por malo: el cliente pidió algo
  como drailse.com y entró el recorrido. Sobrevive como la banda `.entradas`,
  que hoy es la primera decisión que se le pide al visitante y a la que apunta
  el botón del hero. Completo en el historial hasta `52e14f5`.
- **Hero sobre superficie de piel** — rama `hero-piel`, página `hero-piel.html`.
  Ruido celular generado por código en vez del campo lavanda plano. Funciona,
  pesa cero y mide 9.76:1 de contraste, pero se decidió quedarse con el fondo
  liso. La rama queda por si se retoma con una macro real de piel.

- **Barra de desplazamiento personalizada** (riel lavanda casi del color del
  fondo, pastilla en `--lav` que se oscurecía al pasar el ratón). Se quitó
  porque en el Chrome y el Edge donde se revisó se veía la barra nativa de
  Windows 11, que crece al pasar el ratón, en lugar del dibujo propio, y no se
  pudo reproducir en otro Chromium para saber por qué. Dos cosas que conviene
  saber antes de volver a intentarlo: desde la 121, Chrome deja de usar
  `::-webkit-scrollbar` en cuanto la página declara `scrollbar-color` o
  `scrollbar-width`; y Firefox anunció que va a reconocer `::-webkit-scrollbar`,
  con lo que separar la versión de Firefox con
  `@supports not selector(::-webkit-scrollbar)` deja de funcionar. La única
  forma de que se vea igual en todos es dibujarla con JS. Completa en el
  historial hasta `4b953b5`.

## Una sola hoja para el cromo

Hasta aquí, las dos páginas llevaban el cromo copiado en su propio `<style>`,
y eso ya había costado: `--dim` se cambió en la portada y el aviso se quedó
atrás. Ahora vive en [`css/style.css`](css/style.css) y se cambia una vez.

**La hoja se enlaza antes del `<style>` de cada página, y eso es lo que hace
que funcione.** A igual especificidad gana la última regla, así que cada
página puede pisar algo del cromo sin subir el peso del selector. La portada
lo usa para los estados de la cabecera sobre el hero (`.sobre-noche`) y para
el hueco que deja al botón de WhatsApp en el pie del teléfono
(`footer{padding-bottom:92px}`). Si alguna vez se enlaza después, esas dos
cosas se rompen sin avisar.

**Qué se quedó fuera, a propósito:** el hero y sus secciones, los tres
estados de la cabecera y el botón flotante de WhatsApp. Si una regla solo la
usa una página, va en esa página.

**Cómo se comprobó que no cambió nada.** Antes de mover una sola línea se
guardaron los estilos calculados de 78 elementos de la portada y 44 del
aviso —45 propiedades cada uno—, a 1280×860 y a 375×812, en varios puntos de
scroll, y después se compararon contra las páginas nuevas. La primera
comparación dio diez diferencias, todas en cosas que se mueven solas: el
vaivén de los campos, la flecha que cae, las apariciones al bajar. Para
descartarlo de verdad se sirvieron la versión vieja y la nueva a la vez, con
**todas las animaciones congeladas en el mismo instante**, y el resultado
fue **cero diferencias** en las diez tomas. Es la forma de hacer la próxima
mudanza de este tipo.

Tres cosas cambiaron al mudarse, y son las únicas:

- **El aviso ganó la regla de movimiento reducido** que la portada ya
  tenía: con `prefers-reduced-motion`, las transiciones se apagan y el
  desplazamiento deja de ser suave. Antes el aviso no la llevaba.
- **Se fue `.logo img`**, que no usaba ninguna página desde que las dos
  escriben la marca en texto.
- **Se fue `.day.empty{cursor:inherit}`**, que se había añadido diciendo que
  los huecos del calendario "se ofrecían como pulsables". No era cierto:
  esos huecos ya tenían `visibility:hidden;pointer-events:none` y el ratón
  nunca los alcanzaba. La regla no hacía nada.

De paso salió que la portada tenía **dos veces** el bloque
`section[id]` + `body{padding-top}` + `.viaje{margin-top}`, cada uno con su
comentario. Quedó uno.

## Cómo funciona "agendar"

No hay backend ni reserva real. El calendario sirve para **armar el mensaje de
WhatsApp**: eliges para quién es, día, hora y motivo, ves el mensaje completo
antes de mandarlo, y el botón abre WhatsApp con todo ya escrito. La cita queda
en firme cuando ella contesta, y eso se dice en la propia sección.

No se envía nada a ningún servidor y no se guarda nada en el navegador.

El horario vive en una sola constante al inicio de ese bloque de JS:

```js
var MANANA = ['10:00','10:30','11:00','11:30','12:00','12:30','13:00'];
var TARDE  = ['16:00','16:30','17:00','17:30','18:00','18:30'];
var HORARIOS = {
  0: [],                     // domingo: cerrado
  1: MANANA.concat(TARDE),   // lunes a viernes: dos bloques
  ...
  6: MANANA                  // sabado: solo manana
};
var DIAS_MINIMOS = 1;   // para hoy ya no se agenda
var DIAS_MAXIMOS = 60;
```

Un día sin horas sale deshabilitado en el calendario. Los motivos también son
dos listas ahí mismo, una por cada lado del concepto.

El calendario se maneja con teclado: flechas para moverse entre días, Enter para
elegir. Los días deshabilitados se saltan.

## La foto de la ficha

`img/dra-retrato-sin-fondo.webp`, la de estudio con saco negro, **ya sin
fondo**: transparencia de verdad, con bordes suaves en el pelo. Sale de
`dra-retrato-sin-fondo.png` (543×846), recortada a la figura con 6 px de
margen (474×796) y a calidad 88: pesa 33 KB, menos que los 42 de la versión
con fondo. Se convirtió con ffmpeg, que sí trae codificador WebP con alfa:

```
ffmpeg -i dra-retrato-sin-fondo.png -vf "crop=474:796:50:50" \
       -c:v libwebp -quality 88 -compression_level 6 -pix_fmt yuva420p \
       dra-retrato-sin-fondo.webp
```

Si se cambia la foto, el recorte hay que volver a medirlo: son los límites de
lo que no es transparente, más 6 px.

**La caja tiene la proporción exacta de la imagen** (`aspect-ratio:474/796`,
`background-size:100% 100%`), así que no hay encuadre que mantener.

**Lo que la foto anterior necesitaba y esta ya no:** aquella era opaca con
fondo casi blanco, y llevaba `mix-blend-mode:multiply` para disolverlo en el
lavanda, un recorte con zoom para esconder un texto del set en el borde
derecho y una máscara para la sombra del piso. Con transparencia, el
`multiply` habría teñido a la doctora del color de la página, así que se fue
con lo demás.

**La única máscara que queda difumina el corte del saco**, que la foto corta
en recto por abajo: del 86 % al 100 % de la altura. Empieza en 86 y no antes
porque las manos terminan hacia el 84 %, y no tienen que transparentarse.

## Datos tomados del perfil de Doctoralia

`doctoralia.com.mx/perfil/silvia-villaman` — verificar con ella antes de publicar.

- Médico cirujano por la Universidad Autónoma de Sinaloa.
- Dermatología Pediátrica por el **Hospital Infantil de México Federico Gómez**.
  Es la credencial más fuerte que tiene y el flyer ni la menciona.
- Consultorio: Pedro María Anaya 2188, Culiacán.
- Primera vez $1,400 · subsecuente $1,200 · consulta en línea $1,400.
- 4 de 5 estrellas en 5 opiniones.
- Ofrece consulta en línea.
- Instagram: `@dra.silviavillaman` (en el pie y en el `sameAs` del JSON-LD).

## Pendientes antes de producción

Que dependen de la doctora:

~~**Cédula: hay discrepancia.**~~ **Resuelta el 28 de noviembre de 2026.** El
  flyer decía `138224021` y Doctoralia `13824021`, un dígito menos. El cliente
  pasó la lista buena y coincide con la de Doctoralia, que es la que el sitio
  ya usaba: profesional `9532246`, especialidad `13824021`, dermatología
  pediátrica `12820870`, COFEPRIS `APC 2425042002A00132`. El prefijo `APC`
  también quedó confirmado. Las cuatro claves viven ahora en el hero, en la
  tarjeta de costos y en el pie, y los tres sitios dicen lo mismo.
- **Horario de consulta — urgente.** El calendario de "agendar" muestra horas
  **inventadas**: dos bloques de lunes a viernes (10:00–13:00 y 16:00–18:30) y
  sábado solo por la mañana. Es el patrón más común en consultorio privado, pero
  sigue siendo un supuesto. Son creíbles y por eso mismo peligrosas: si alguien
  pide las 18:00 y ella no atiende a esa hora, la primera impresión ya se perdió.
  Cambiar `MANANA`, `TARDE` y `HORARIOS` antes de enseñar el sitio a nadie.
  La tarjeta de costos también dice "Por confirmar" en el renglón de horario.
- **Correo de contacto** para el aviso de privacidad y los derechos ARCO.
- **Revisión legal del aviso.** La consulta médica maneja datos personales
  sensibles; el borrador sigue la estructura de la LFPDPPP pero necesita abogado.
- **Opiniones.** Se muestran las cuatro de cinco estrellas, textuales, con
  nombre, fecha y estrellas, tal como aparecen en Doctoralia. La quinta es una
  queja por una cita confirmada que no se respetó y no está en la lista, pero el
  pie dice "4 de 5 estrellas en 5 opiniones" y liga al perfil completo: eso es
  lo que evita que se lea como una selección a modo. Lo que atiende esa queja
  es la línea de "agendar": *"la cita queda en firme cuando yo te contesto"*.
  Antes vivía también en el paso 03 de "la consulta", que ahora está oculta,
  así que **esa línea es la única que lo dice: no quitarla.**
  Vale confirmar con la doctora que esté de acuerdo con citarlas en el sitio.

De producción gráfica:

- **Decidir el color de la marca.** Hay tres paletas entre los materiales: el
  flyer es lavanda y morado, `logo.png` es azul marino sobre blanco, y
  `logo-blanco.png` es blanco sobre **verde azulado `#215F74`**, opaco, sin
  transparencia. El sitio está construido en marino y lavanda. Si el verde
  azulado es el color de la marca, hay que repintar el sitio entero; si solo es
  el fondo con el que exportaron ese archivo, hace falta la marca en vectorial
  o en PNG con transparencia. Sin esa respuesta, `logo-blanco.png` no se puede
  usar en ningún lado.
- **Logo con transparencia.** `logo.png` trae fondo blanco, resuelto también con
  `multiply`. Falla si el fondo deja de ser claro.
- **Imagen de Open Graph** — la meta existe, falta el archivo.

Técnicos:

- **Dominio** para la línea `Sitemap:` de `robots.txt` y para `sitemap.xml`.

## Selector de paletas (temporal)

Para que la doctora elija colores viendo el sitio entero, en lugar de ir
probando uno por uno. Abajo a la izquierda hay un botón **"Paleta de color"**
que abre cinco opciones; al tocar una, todo el sitio cambia en el momento.

| Paleta | Noche (hero y pie) | Acento | Fondo | Cálido |
|---|---|---|---|---|
| Lavanda (la actual) | `#241B47` | `#7E6FC4` | `#F5F1FB` | `#E2A13C` |
| Salvia | `#0B2B1F` | `#588B70` | `#EEF5F3` | `#F39367` |
| Turquesa | `#002838` | `#108DA4` | `#EDF4FB` | `#F59071` |
| Rosa | `#351A27` | `#A36B80` | `#F8F1F2` | `#DDA34D` |
| Arena | `#312012` | `#9C7459` | `#F6F3EF` | `#D6A74A` |

**La elegida se guarda** (localStorage), así que sigue puesta al recargar y al
pasar al aviso de privacidad, **y va en la dirección**: `?paleta=salvia`. Ese
enlace sirve para mandarle a la doctora una paleta concreta, o para que ella
mande la que le gustó.

### Cómo se hicieron las paletas

No están escritas a mano. Salen de la lavanda, que ya estaba medida, girando
el tono de cada grupo de colores en OKLCH —neutros, acento, cálido— y
**conservando la luminosidad**. Como el contraste depende casi solo de la
luminosidad, cada paleta hereda la estructura de contrastes de la lavanda.
Después se comprobó cada una con las mismas 18 parejas de WCAG: texto sobre el
fondo, acento como texto y como borde, el icono blanco del WhatsApp, las
estrellas, el texto del botón de agendar, el titular sobre el campo del hero
(con el velo encima), el menú sobre el hero y los tres textos del pie. **Las
cuatro pasan todas sin ningún ajuste**, y sus cifras quedan casi calcadas a
las de la lavanda: cambia el tono, no la legibilidad.

### Cómo funciona

- **Los colores viven como tripletas** en el `:root` de `css/style.css`
  (`--lav-rgb:126,111,196`), no como `#hex`, porque muchos se usan con
  transparencia: `rgba(var(--lav-rgb),.16)`. Así una paleta solo cambia
  tripletas, y todas las transparencias la siguen solas. Los nombres de
  siempre (`--ink`, `--lav`…) se derivan de ellas.
- **Una paleta es un bloque** `html[data-paleta="salvia"]{…}` en
  `css/paletas.css`, que pesa más que `:root`.
- **La línea que pone la paleta va en el `<head>`** de cada página, antes de
  pintar; si no, se vería un instante la lavanda.
- **La selección de texto sigue a la paleta**, en dos versiones porque hay
  dos fondos: en lo claro, el acento al 28 % con el texto en su color (de 8.4
  a 9.5 de contraste en las cinco paletas); en lo oscuro —hero, pie y
  cabecera transparente—, el acento claro con el texto en la noche (8.3).
- **El polvo del hero se pinta en canvas** y no lee el CSS solo: el selector
  avisa con un evento `paleta` y el hero vuelve a leer `--tinta-clara`.
- **El cursor va oscuro sobre el panel**, aunque detrás esté el hero: el panel
  lleva `data-cursor="oscuro"`.

**Lo que no cambia con la paleta, a propósito:** el blanco, el negro de las
máscaras, el verde de "Cita verificada" (es un color con significado, no de
marca) y la nota ámbar de pendientes del aviso.

**Cómo se comprobó que la lavanda no cambió.** Antes de tocar un color se
congeló una copia del sitio y se midieron los estilos calculados de 101
elementos de la portada y 44 del aviso, en varios puntos de scroll, a 1280 y a
375. Una medición de control de la copia contra sí misma dio cero. Después de
pasar todo a tokens: **cero diferencias** en el aviso y en la portada, salvo
la ruta de la imagen, que en la copia vive en otra carpeta. Y para comprobar
que no quedó ningún color sin pasar a token, con cada paleta puesta se
recorrieron todos los elementos buscando colores en el tono de la lavanda:
cero en las cuatro, contra 249 con la lavanda puesta.

De paso se corrigió un resto: el resplandor del WhatsApp al pasar el ratón
seguía siendo verde, de cuando el botón era verde. Ahora es del acento.

### Cuando la doctora elija

1. Copiar las tripletas de su paleta (su bloque en `css/paletas.css`) al
   `:root` de `css/style.css`, en lugar de las de la lavanda. Si elige la
   lavanda, este paso no hace falta.
2. Borrar `css/paletas.css` y `js/paletas.js`.
3. Quitar de `index.html` el `<link>` de `paletas.css`, el `<script>` de
   `paletas.js` y las líneas del `<head>` que leen la paleta. En
   `aviso-de-privacidad.html`, el `<link>` y su `<script>` del `<head>`.
4. Actualizar la tabla de la sección de abajo con los colores nuevos.

## Paleta

Cada fila trae su contraste medido sobre el fondo que le toca, porque es el
número lo que decide si un tono se puede usar para texto o no.

| Uso | Valor | Contraste |
|---|---|---|
| Texto y estructura | `#1B2F57` | 11.85 sobre el fondo |
| Texto secundario | `#44507A` | 7.05 |
| Apagado (`--dim`) | `#6B6589` | 4.9 |
| Fondo | `#F5F1FB` | — |
| Lavanda | `#7E6FC4` / `#5B4FA3` | 3.8 (solo bordes) / 6.1 |
| Ámbar de relleno | `#E2A13C` / `#C9871F` | con texto navy encima: 5.91 |
| Ámbar de dibujo | `#B9791A` | 3.24 |
| Pie | `#241B47` | cuerpo 10.55, apagado 5.42 |

Tres cosas que no son obvias y que ya costaron una vez:

- **`--dim` estuvo en `#A49FC0`, que da 2.27, y se usa como TEXTO** en nueve
  sitios: las etiquetas de la ficha, los días de la semana del calendario, las
  notas al pie y el aviso de "Falta elegir el día y la hora". Ese último es el
  que explica por qué no se activa el botón de agendar, y era el texto menos
  legible de la página. A `#6B6589` da 4.9 y sigue siendo el mismo
  lavanda-gris apagado. **No volver a subirlo.** Estuvo duplicado en el
  aviso y una vez se quedó atrás; desde que los tokens viven en
  `css/style.css` hay una sola copia.
- **El botón ámbar pasa porque su texto va en navy**, no en blanco: `--ink`
  sobre ámbar da 5.91, y blanco daría 2.23. Si alguna vez se cambia ese texto
  a blanco por estética, se rompe.
- **Hay dos ámbares y no son intercambiables.** El de relleno (`--amber`) es
  para fondos con texto oscuro encima. El de dibujo (`--amber-dibujo`) es para
  trazos sobre el fondo claro —hoy las estrellas de las opiniones—, donde un
  gráfico que comunica algo pide 3:1 y el de relleno solo daba 2.01.
  `--amber` ya no se usa por `var()`: el botón escribe su `rgba()` a mano
  porque necesita alfa variable.

**El pie va en el morado profundo del hero**, el mismo `#241B47` del campo, no
en un morado nuevo: la página abre y cierra con el mismo color y lo claro
queda en medio. Sus tres tonos de texto se movieron con él de la familia azul
a la lavanda, y los cuatro miden más que en el navy anterior: cuerpo 10.55
(era 9.88), apagado 5.42 (era 5.23), aviso médico 8.69 (era 8.22), blanco
15.88 (era 14.4). Si se cambia el fondo del pie, hay que mover los tres.

**El botón flotante de WhatsApp va en `--lav`, no en el verde de WhatsApp.**
Es el único tono de la paleta que sirve ahí: desde que el botón se ve también
sobre el hero, el círculo tiene que distinguirse de **dos** fondos, el claro
de la página y el morado del hero. Medido contra los dos: `--lav` da 3.8 y
3.75, ambos por encima del 3 que pide un gráfico. `--lav-deep` daría 6.1
sobre la página pero 2.34 sobre el hero, donde casi desaparecería; el verde
daba 1.78 sobre la página. El icono blanco sobre el lavanda mide 4.24. A
cambio se pierde el verde de WhatsApp, que se reconoce al vuelo y es lo que su
guía de marca pide; queda la silueta del icono, que es bastante distintiva.

**El cursor del sitio es un punto y un aro**, al estilo del de
[jrhm.studio](https://jrhm.studio): el punto va exacto donde está el ratón y
el aro de 34 px llega un poco después. Lo dibuja y lo mueve
[`js/cursor.js`](js/cursor.js); el CSS solo dice cómo se ve.

**Por qué un punto *y* un aro, y no solo el aro.** El aro va con retraso a
propósito, y un cursor que llega tarde a donde apuntas se siente roto. El
punto, que no lleva retraso ninguno, es el que dice dónde vas a pulsar; el aro
es el adorno que lo sigue. Así el retraso se lee como inercia y no como
lentitud. El aro persigue al ratón un 20 % por cuadro: a 60 Hz cubre el 90 %
de la distancia en unos 0.2 s.

El aro tiene tres formas:

| Dónde | Qué hace |
|---|---|
| En general | aro de 34 px, borde de 1.5 px |
| Sobre lo pulsable | crece a 1.5 y se rellena un poco |
| Sobre lo apagado | encoge a 0.72, borde discontinuo, medio transparente |
| Al hacer clic | se comprime (a 0.78, o desde su tamaño si está crecido o encogido) y sale una onda del punto del clic |

**El clic** se comprime en 0.12 s y vuelve en los 0.22 s de siempre al soltar,
que se lee como un muelle: la duración de la clase nueva manda al entrar. La
onda es un elemento que se crea en el punto del clic, se abre hasta algo más
del doble mientras se desvanece y se borra sola (y a los 800 ms de todos modos,
por si la pestaña pasa a segundo plano a mitad). Sobre algo apagado no hay
onda, porque sugeriría que el clic hizo algo, y un toque en una pantalla
táctil no la produce.

La tercera no es adorno: al ocultar el cursor del sistema se pierde el
`not-allowed`, que en el calendario es **lo único** que dice por qué un día no
se puede elegir. Un botón apagado cumple las dos condiciones y gana la de
apagado.

Lo demás que no es obvio:

- **Crece con `scale`, no con `width`.** Cambiar el ancho recalcularía la
  maquetación en cada cuadro de la transición; `scale` lo resuelve el
  compositor.
- **Dos colores porque hay dos fondos**, y se eligen por geometría, no por
  clase. La primera versión miraba `sobre-noche`, y estaba mal: esa clase dice
  que queda hero *debajo de la cabecera*, no que el ratón esté encima del
  hero. Con el hero a medio salir, el cursor seguía blanco sobre la sección
  clara de abajo. Ahora se compara la posición del ratón en el documento
  (`y + desplazamiento`) contra dónde acaba el hero, que es la pregunta de
  verdad. La única excepción es la barra: sus 76 px son claros aunque haya
  hero detrás, salvo arriba del todo, donde es transparente.
- **Dónde acaba el hero se mide al cargar y al cambiar el tamaño, nunca en el
  movimiento.** Un `getBoundingClientRect()` por cada `pointermove` obliga a
  rehacer la maquetación en medio del evento; el desplazamiento se guarda en
  el oyente de `scroll` por lo mismo. En el aviso no hay hero, así que queda
  en 0 y el cursor va siempre oscuro, que es lo correcto.
- **`cursor:none` lleva `!important`,** y es de los pocos sitios donde está
  justificado: es una orden global que tiene que poder con las cinco reglas
  sueltas que declaran `cursor:pointer` y las dos que declaran `not-allowed`,
  y ninguna especificidad razonable las cubre todas sin romper algo.
- **La clase que oculta el cursor nativo la pone el JS, no el marcado.** Si el
  script no llega a ejecutarse, la página se queda con el cursor del sistema
  en vez de quedarse sin ninguno.
- **Los campos de texto conservan su barra en I.** Es la única excepción y
  vale la pena: dice dónde va a caer lo que escribas, y aquí se llena un
  formulario.
- **No existe en el teléfono.** Sin `hover:hover` y `pointer:fine`, o con
  `prefers-reduced-motion`, el script sale antes de crear nada. Medido en
  375×812: no hay elementos, no hay clase y el cursor del cuerpo es `auto`.

**Lo que cuesta: 0.0085 ms por evento**, un 0.05 % de un cuadro. El bucle del
aro solo corre mientras le falta distancia por recorrer y se para solo.

Hubo antes una versión con `cursor:url()` y dos SVG —flecha y punto—, sin JS
y sin retraso. Se cambió por esta a petición. Si alguna vez pesa más la
precisión que el gesto, está en el historial.

**Las preguntas abren con un `+` que se vuelve `−`.** Son dos barras
cruzadas: la horizontal siempre está y la vertical gira hasta tumbarse encima,
así que el cambio se anima solo con `transform`. Antes era una flecha, que
dice "hay algo más abajo"; el `+` dice "esto se abre", que es lo que hace.

**Las tarjetas de opiniones se levantan 4 px al pasar el ratón.** No son
enlaces, así que el gesto no promete que se puedan pulsar: es el mismo que ya
hacen el botón y los iconos de redes. Solo `transform` y sombra.

## Una trampa del CSS que ya costó una vez

Las consultas de medios van en cascada y hay una, `(min-width:621px) and
(max-width:900px)`, colocada **después** de la de `max-width:900px` a propósito,
para ganarle en el rango de tableta. Solo debe contener `.ops`.

Si se le agrega cualquier otra regla, esa regla deja de aplicar por debajo de
621px. Así se rompió el móvil una vez: `.booking{grid-template-columns:1fr}`
cayó dentro de ese bloque y en teléfono el calendario y el formulario volvieron
a dos columnas encimadas. El aviso está escrito también en el propio CSS.

## Alturas del hero: cuál unidad va en cada sitio

`.viaje` lleva `100svh` y después `100dvh`, en ese orden. El `svh` es el
respaldo para navegadores que no entienden `dvh`; el que manda es `dvh`,
porque tiene que medir lo que mide la pantalla *ahora mismo*. En el teléfono
la barra del navegador se encoge al primer scroll y el viewport crece unos
100 px: con `svh` a secas el hero se quedaba corto y por abajo asomaba la
sección siguiente.

Esto vale porque el hero es **una** pantalla y no se mueve. Cuando era un
recorrido de varias pantallas, el alto total tenía que ir en `vh` —que no
cambia— o el documento entero cambiaba de alto a media lectura y el scroll
daba un salto. Si alguna vez vuelve a crecer, esa distinción vuelve con él.

## Por qué morado y no el espectro completo

Se probaron tres caminos antes de este:

- **Tres familias** (malva, champán, nácar), cada una solo aclarada u
  oscurecida: el cambio no se notaba.
- **El espectro completo** (morado, verde, amarillo, coral): se notaba, pero
  seis tonos sin relación entre sí no dejan ningún color asociado a ella, el
  verde y el amarillo cargan lectura clínica, y no compartía nada con el navy
  del logo.
- **Un arco** (violeta, lavanda, azul, verde azulado, salvia, más un cálido al
  final): mejor, pero el cliente pidió quedarse en morados.

Los seis radiales de `.campo` **no** son el mismo morado aclarado: son vecinos
distintos, de `#5B46C2` a `#9A7BF0`. Donde se solapan aparece un tercer tono
que no está pintado en ningún sitio, y eso es lo que da el tornasol. Si se
igualan, el fondo se vuelve plano.

## Lo que no se puede subir sin mirar el contraste

El texto es casi blanco (`#F4F1FA`) y el párrafo `#CDC6E0`; el acento es
`#C3B0FF`. Ninguno cambia, que es lo que permite mover los tonos del fondo sin
revisar seis contrastes cada vez.

Medido en el peor caso posible —el radial más claro de la primera capa con el
más claro de la segunda encima y el velo al 58 %— sale `rgb(79,62,127)`, y
contra él: título **8.08**, párrafo **5.48**, acento **4.71**. Contra la base
oscura son 15.94, 10.80 y 9.30.

Es un peor caso conservador: esos dos radiales están en esquinas opuestas y
nunca llegan a solaparse del todo. Aun así, **al añadir la segunda capa el
párrafo bajó de 5.77 a 5.48**, y el margen sobre el 4.5 que exige WCAG ya no
es grande. El acento está en 4.71, pero es texto grande, así que su umbral es
3.0.

Lo que sostiene esos números es el velo, no el campo: sobre `#9A7BF0` desnudo
el párrafo cae a **1.97**. Así que si se sube el brillo de los radiales de
cualquiera de las dos capas, se sube la opacidad de la segunda o se baja la
rampa del velo entre el 54 % y el 76 %, lo primero que deja de leerse es el
párrafo. Queda poco margen: toca medir, no estimar. Ya pasó dos veces: con
el campo claro llegó a 1.76, y al quitar un halo blanco el párrafo dejó de
leerse hasta que se oscureció la tinta secundaria.

## El velo no puede lavar media pantalla

Cuando lo hacía, el fondo se quedaba sin la mitad de abajo y el color no se
leía. Es una cama elíptica detrás del texto, más ancha que la pantalla para
que sus bordes caigan fuera: un degradado cuya pendiente cambia de signo
dibuja cantos horizontales que se ven como bandas, y ese fue el origen de un
"rectángulo oscuro" que costó dos intentos encontrar.

El otro origen del mismo rectángulo fue `will-change:transform,opacity`: le
da al elemento una caja de rasterizado de tamaño fijo, y un `blur` que se sale
de ella aparece **cortado en recto**. No se pone `will-change` sin mirar qué
hay dentro.
