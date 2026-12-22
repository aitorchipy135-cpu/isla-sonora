# Plan

## Dónde lo dejamos (22 de diciembre de 2026)
- Trabajo en la rama `claude/youthful-bell-64r01o` (sin fusionar con `main`). Todo está subido.
- Vercel publica una versión de prueba con cada commit de la rama. Enlace fijo a la última: https://isla-sonora-git-claude-youthful-bell-64r01o-aitor20.vercel.app (pide iniciar sesión en Vercel).
- Fase 2 hecha: pantallas y público, pelotas y conos, noria, carpa de DJ y música (aprobada tal cual).
- Fase 1 cerrada: fluidez medida en un ordenador (144 fps, tope de su pantalla) y en un iPhone 13 (54–55 fps, 3D al 100 %).
- Fase 3 cerrada (22 de diciembre): ficha de artista y los 36 artistas del cartel, con retrato 3D, texto y canción.
- Bugs: ✓ árboles en jardinera (la copa quedaba separada del tronco; ahora el tronco entra hasta media copa). Quedan los que vayas viendo.
- Fase 4 en marcha. Orden acordado: escenarios con artista en directo ✓ → casetas de servicios ✓ → plaza y césped ✓. Falta: probar en Chrome, Safari y Firefox, y revisar accesibilidad y peso. La playa, más adelante.
- Sin decidir (de la comparación con las pantallas aprobadas): «TOCA E» en móvil en vez de «PULSA E», entradas y mapa en móvil, paneles en móvil, detalles de textos y la pantalla de noche. Y las decisiones pendientes 1, 3 y 4 de abajo.
- Los pósters se regeneran desde el navegador: el encuadre está en `PORTADA` (`js/mundo/Mundo.js`).

## Hecho (base)
- Mundo 3D completo con motor propio, sin librerías: tres zonas, plaza, noria, carpa, faro, público, Maru, día y noche.
- Movimiento con teclado, ratón y táctil; choques; vuelo de entrada; misiones.
- Horarios, entradas, libreta, mapa y diálogo, en escritorio y móvil. Versión sin 3D.

## Hecho (cambio visual, diciembre 2026)
- Planeta el doble de grande (radio 104 m): zonas separadas, más recorrido, árboles, pinos y palmeras, y unas 230 personas más (de pie, sentadas y paseando).
- Acabado tipo videojuego con estética de dibujo: sombras proyectadas, bandas suavizadas, contacto con el suelo, cajas achaflanadas y el doble de segmentos en las curvas. Pósters de portada regenerados.
- Personas a escala real (≈ 1,75 m) con proporciones de anime, como en Messenger; cámara más cerca; contorno de 2,4 px y sin brillo de borde.
- Ojo para la fase 1: unos 960.000 vértices y un paso más de dibujo (sombras). Hay que medir la fluidez en un móvil real.

## Fase 1 · Pulir la base ✓
- Fluidez: objetivo, 60 fps en escritorio y 30 en móvil.
  - ✓ Contador: abrir con `?fps` al final de la dirección (también `#fps`). Con `?fps&fija` mide sin bajar la resolución.
  - ✓ Resolución adaptable: si el equipo no llega, el 3D se dibuja al 85, 70 o 55 % de píxeles (la interfaz no cambia). Si va holgado, vuelve a subir poco a poco.
  - ✓ Medido en equipos reales (22 de diciembre, con la fase 2 ya hecha): ver la tabla.
  - Carga por fotograma medida aquí (igual en cualquier equipo): antes de la fase 2, 161 dibujos y 1,17 M triángulos; después, 236 dibujos y 1,22 M triángulos (240 en la carpa). La fase 2 añade un 4 % de triángulos y un 47 % de órdenes de dibujo; lo que más pesa sigue siendo la fase 1 (sombras y contorno dibujan el mundo más de una vez).
  - Cómo medir: abrir con `?fps&fija`, esperar 5 s quieto en cada sitio y apuntar los fps: plaza, delante de Faro, dentro de la carpa, en lo alto de la noria y de noche (N). Luego con `?fps` y apuntar a qué % se queda el 3D.

| Equipo | Navegador | Plaza | Faro | Carpa | Noria | Noche | Con `?fps`: 3D al |
|---|---|---|---|---|---|---|---|
| Ordenador de torre, pantalla de 144 Hz | | 144 | 144 | 144 | 144 | 144 | 100 % |
| iPhone 13 | Safari | 54–55 de media en todo el recorrido | | | | | 100 % |

144 fps y 7 ms es el tope de una pantalla de 144 Hz: el equipo dibuja cada fotograma antes de que la pantalla lo pida, así que va sobrado (el margen real no se ve, solo que pasa de 144). El iPhone 13 tiene pantalla de 60 Hz: 54–55 fps es casi su tope, con el 3D a resolución completa y sin que la resolución adaptable tenga que bajar. Los dos superan el objetivo (60 y 30) con la fase 2 entera. Queda sin medir un móvil de gama baja; la resolución adaptable está para eso.
- ✓ Cámara: que no la tape el público ni los pilares. Lo que se interpone se abre en trama de puntos (el personaje nunca); ante casetas y escenarios, brazo de cámara que se recoge y sube.
- ✓ Noche: el amarillo de Brisa se veía marrón. Ahora los focos de cada escenario iluminan su zona con su color (alcance ajustado al planeta de 104 m) y Brisa brilla como Faro y Ola.
- ✓ Vuelo de cámara al hablar con Maru, como en las pantallas 04 y M4: plano por encima del hombro en 0,9 s (corte directo con movimiento reducido) y vuelta al cerrar.
- ✓ Arreglado de paso: al arrancar en un equipo lento, el personaje podía salir volando (tiempo negativo en el primer fotograma).
- ✓ Misiones en móvil: píldora «MISIONES 1/4» que despliega la tarjeta, y botón ☰ con «Anochecer», «Versión sin 3D» y la ayuda de controles. Sin 3D, el ☰ ofrece «Ver en 3D». En escritorio no cambia nada.
- ✓ Guardar misiones y entrada en el navegador (`localStorage`). Al volver, aviso «Seguimos donde lo dejaste». Sin botón de borrar progreso, de momento.

## Fase 2 · Que se pueda jugar ✓
Orden acordado: pantallas y público → pelotas y conos → noria → carpa → música.
- ✓ Pantallas de los escenarios animadas (ecualizador por escalones, dibujado en el shader). Público que reacciona al pasar: quien está a unos 3 m salta. Quieto con movimiento reducido.
- ✓ Objetos que se pueden empujar, con física escrita a mano (`objetos.js`): 11 pelotas de playa que ruedan, botan y chocan, y 8 conos que se arrastran y se caen con un golpe fuerte. El público devuelve las pelotas.
- ✓ Subir a la noria: la cámara acompaña a la cabina (barquillas abiertas, tarjeta arriba, E para bajar antes).
- ✓ Interior de la carpa secreta: mini sala de DJ (se entra andando, la lona se abre en corte; cabina, bola de espejos, luces violeta y gente bailando).
- ✓ Música opcional por zona, apagada por defecto (`js/musica.js`, botón ♪): seis canciones CC0 de OpenGameArt (pop, rock, funk, house, reggae y techno). Cada escenario recorre todos los estilos empezando por uno distinto; la carpa, techno. Cada sitio se oye de cerca; créditos en la libreta. Ver `musica/LEEME.md`.

### Música libre: dónde buscar
- FreePD (freepd.com): dominio público (CC0). Sin atribución. La opción más segura.
- Pixabay Music: licencia de Pixabay, uso en webs sin atribución; no se puede ofrecer la canción suelta para descargar.
- OpenGameArt e itch.io: bucles CC0 pensados para repetirse. Calidad desigual; algunos hechos con IA (mirar la ficha).
- Incompetech (Kevin MacLeod): CC BY 4.0, obliga a citar autor y licencia (se pondría en la libreta).
- Evitar: licencias «NC» o «ND» si la web se publica, la biblioteca de audio de YouTube y canciones comerciales.
- Formato: MP3 (lo leen todos los navegadores, también Safari), bucles de 1–2 min a 128 kbps (≈1–2 MB cada uno).

## Arreglos antes de la fase 3 ✓
- Paseantes: andaban 85 cm por encima del suelo y daban vueltas al planeta atravesando escenarios, público y árboles. Ahora pisan el suelo: 12 pasean en corro por la plaza y 14 van y vuelven por los caminos que salen de ella. Andan de verdad: el shader les mueve piernas y brazos (uv −21 y −22, uniforme `uAnda`), sin dibujos de más; al final del camino frenan y cierran las piernas.
- Lo que flotaba: en un planeta curvo, una pieza plana y ancha se despega por los bordes (a 7 m del centro, 24 cm). Arreglado en los discos de color del suelo (ahora siguen la curva), el escenario Faro (plataforma, pilares, altavoces y valla), las plataformas de Ola y Brisa y la carpa (paredes, pista, cabina y baldosas). La arena de la playa es plana hasta las palmeras y luego baja al mar: palmeras y personaje pisan el mismo suelo. `sobre()` (en `matematicas.js`) coloca algo a unos metros de un sitio siguiendo la curva.
- Choques: jardineras, pinos, palmeras, farolas y mantas de picnic ya no se atraviesan; el personaje resbala por su borde.
- Movimiento: el giro arranca y frena en 0,15 s; la cámara va menos rezagada al girar; cadencia de persona (3 pasos/s al trote, antes 6,5); hacia atrás despacio y con las piernas hacia atrás; el cuerpo se inclina al correr y hacia dentro en las curvas.

## Fase 3 · Artistas invitados ✓
- Artistas ficticios: nombre, ciudad, texto breve, imagen propia y canción de referencia.
- Ficha de artista desde los horarios y desde cada escenario. Primero se diseña la pantalla; aún no existe.
- La ficha lleva el color del escenario donde toca, nunca el de su género.

Decidido (22 de diciembre): retrato 3D hecho con el motor del juego · 36 artistas distintos (4 por escenario y día) · la canción de referencia es una de las 6 CC0, según su estilo.

Ficha (aprobada el 22 de diciembre):
- En el horario, las filas con ficha son botones con «→». La ficha: antetítulo en píldora con escenario, día y hora; nombre en Rubik; retrato girado; ciudad en chip; texto en Patrick Hand; tarjeta de la canción con «▶ Escuchar»; vuelta al horario de ese día.
- Color: la píldora, el fondo del retrato y la tarjeta de la canción llevan el par del escenario.
- «Escuchar» calla la música de las zonas mientras suena y la devuelve al parar o cerrar. Funciona igual en «Versión sin 3D».
- Retratos: `herramientas/retratos.html` dibuja a cada artista según su `look` en `datos.js` (piel, pelo, ropa, pose y objeto: micro, guitarra, cascos…) y guarda `img/artistas/<id>.jpg`. No es parte de la web; se abre solo para regenerarlos.
- Desde cada escenario: hoy E abre el horario con ese escenario destacado, y de ahí la ficha.
- Cartel: 36 artistas en `ARTISTAS` (`js/datos.js`), cada uno una vez. Los nombres de relleno que llevaban el nombre de una zona (Dúo Faro, Brisa 9, Ola Lenta) se cambiaron, porque confundían el color: Dúo Persiana, Nueve Lunas y Siesta Larga. Estilos repartidos en los tres escenarios (8 pop, 7 rock, 6 funk, 5 house, 5 reggae, 5 techno). Retratos: unos 3 MB en total, y cada uno se descarga solo al abrir su ficha.

## Fase 4 · Modelos y acabado
Hecho (22 de diciembre):
- Escenarios: torres y viga de truss en Faro, focos colgados en los tres (cristal del color de la zona, brilla de noche), batería en tarima, amplis, monitores, teclado y pie de micro, y escalera de servicio.
- Artista en directo: en cada escenario toca quien toque a la hora del reloj del juego (`RELOJ` en `datos.js`: viernes, 18:10 de tarde y 23:40 de noche). Es la misma figura que su retrato; quien pincha lleva su cabina. Bota al ritmo (quieto con movimiento reducido).
- Coste medido: de 236 a 245 dibujos por fotograma (3 artistas × sombra, relleno y contorno) y de 1,22 a 1,29 M triángulos (+6 %). Las piezas finas van sin chaflán para no pasarse.
- Casetas (siempre arena, violeta, hueso y tinta): taquilla con flecos en el toldo, ventanilla en tres huecos, puerta lateral, máquina del aire, banderola y pizarra; info con ventanilla y mostrador, revistero de folletos y un atril con el mapa del recinto (la misma rueda de colores que el panel del mapa, con «estás aquí» en la plaza); camiones de comida con repisa, flecos, bombillas bajo el toldo (brillan de noche), taburetes, pizarra y un cucurucho de patatas y un vaso de zumo gigantes en el techo.
- Plaza y césped: un banco junto a cada farola mirando al centro, papeleras, banderolas en las farolas y una mesa de picnic bajo cada toldo. Los bancos se rodean (lista `MOBILIARIO`); las mesas van en `ARBOLES` para que los grupos sentados no se pongan encima (el público sentado ha cambiado de sitio).
- Se probaron guirnaldas de farola a farola y se quitaron: a 5 m tapaban los rótulos y más bajas cruzaban la cámara (va a 4,2 m).
- Coste total de la fase hasta aquí: 245 dibujos (antes 236) y 1,32 M triángulos (antes 1,22; +8 %). Bancos, papeleras, banderines y pizarras van sin chaflán.
- Enriquecer los modelos combinando más formas del constructor, conservando el acabado (adelantado en parte: chaflanes, más polígonos y sombras).
- Probar en Chrome, Safari y Firefox. Revisar accesibilidad y peso.

## Fase 5 · Soportes de comunicación
Se diseñan en Claude Design con el mismo manual y se aprovechan imágenes del mundo 3D:
- cartel general y uno por escenario, mupi, y lona o banderola;
- pulsera, entrada impresa y acreditación;
- plano de mano, señalética y piezas para redes.

## Fase 6 · Publicar
- El código está en GitHub y la web se publica en Vercel. No se compila: se sirven los archivos tal cual.

## Decisiones pendientes (preguntar, no decidir)
1. **«¡Hola, viajera!»**: el protagonista no tiene género. Propuesta: «¡Hola! ¿Qué te apetece?».
2. ~~**Mando móvil**~~ Decidido: se queda la cruceta, como dice el manual (las pantallas M2 y M3 dibujan un joystick).
3. **Versión sin 3D**: ahora son los mismos paneles sobre la imagen de portada. ¿Merece una pantalla propia?
4. **«Admit one»** en las entradas: ¿se queda en inglés?

## Cambios respecto al lienzo
Se corrigieron para cumplir el manual; el lienzo sigue como estaba:
- Brisa sin verde. Taquilla, cúpula de info y camión de zumos en arena (eran amarillos, el color de Brisa).
- Rótulos en Bungee. Textos de portada e iconos en píldora.
- «Cartel» pasa a «Horarios». La carpa secreta no sale en el mapa.
- Botón de noche con texto en tinta. Planeta más bajo en la portada para que el logotipo no lo tape.

## Historial del proyecto
Cada commit es un cambio que funcionaba y que se enseñó antes de seguir (sale de `git log`).

- 2026-12-21 · Isla Sonora en HTML, CSS y JavaScript vanilla, sin librerías
- 2026-12-21 · Guarda misiones y entrada en el navegador
- 2026-12-21 · Planeta el doble de grande y acabado tipo videojuego con estética de dibujo
- 2026-12-21 · Personas a escala real con proporciones de anime, como en Messenger
- 2026-12-21 · Móvil: píldora de misiones y menú ☰
- 2026-12-21 · Noche: cada escenario ilumina su zona y Brisa vuelve a ser amarilla
- 2026-12-21 · Vuelo de cámara al hablar con Maru
- 2026-12-21 · Cámara: que el público y lo sólido no tapen al personaje
- 2026-12-21 · Fluidez: contador ?fps y resolución adaptable del 3D
- 2026-12-21 · Plan: nota de dónde lo dejamos para seguir en otro equipo
- 2026-12-22 · Fase 2: pantallas animadas y público que reacciona al pasar
- 2026-12-22 · Fase 2: pelotas de playa y conos que se empujan
- 2026-12-22 · Fase 2: subir a la noria
- 2026-12-22 · Fase 2: la carpa secreta por dentro, una mini sala de DJ
- 2026-12-22 · Fase 2: música por zona preparada (falta poner los archivos)
- 2026-12-22 · música: seis canciones CC0 (pop, rock, funk, house, reggae y techno)
- 2026-12-22 · plan: fase 2 cerrada, nota de dónde lo dejamos al día
- 2026-12-22 · plan: carga por fotograma antes y después de la fase 2, tabla para medir
- 2026-12-22 · plan: enlace fijo a la versión de prueba en Vercel
- 2026-12-22 · plan: primera medida de fluidez (144 fps, tope de la pantalla)
- 2026-12-22 · plan: fluidez medida en ordenador e iPhone 13, fase 1 cerrada
- 2026-12-22 · Arreglos: nada flota, paseantes por los caminos y movimiento más suave
- 2026-12-22 · Paseantes que andan: piernas y brazos movidos en el shader
- 2026-12-22 · Fase 3: ficha de artista (propuesta con 3 artistas) y retratos 3D
- 2026-12-22 · Fase 3: los 36 artistas del cartel con ficha y retrato
- 2026-12-22 · fase 3 cerrada
- 2026-12-22 · Árboles en jardinera: el tronco llega a la copa
- 2026-12-22 · Fase 4: escenarios montados (truss, focos, equipo) y artista en directo según el reloj
- 2026-12-22 · Fase 4: casetas, plaza y césped con más detalle
- 2026-12-22 · Entrega: README con el proceso con IA y la comparación, AGENTS.md, skills, .gitattributes
