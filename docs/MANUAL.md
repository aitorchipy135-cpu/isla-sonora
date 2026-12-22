# Manual de estilo (V1.1)
Versión con imágenes: `diseno/pantallas/manual-de-estilo.jpg` (es la V1: la «Técnica 3D» y la explanada han cambiado, ver abajo). Lienzo: https://claude.ai/artifact/23eNAPo9tBeRBsJ9HF2RFF

## Principios
- **Una sola identidad**: misma paleta, tipografía y acabado en todo.
- **El color es el sitio**: orienta, como una línea de metro. Nunca describe un género, un público ni un día.
- **Artificial y honesto**: montaje de festival (lonas, pilares, torres de luz), no paisajes inventados.
- **3D hecho a mano**: un videojuego con acabado de dibujo, como Messenger (Abeto). Volumen y sombras de juego; nunca fotorrealista.

## Color
- Base: Tinta #121018 · Hueso #FFF6E5 · Violeta #5A3DF5 · Arena #F4E8D0 · Césped #3FCF6E · Mar #3A78FF
- Faro (principal): rosa #FF5DA2 + naranja #FF7A1F. Estructura con pantalla y el faro real detrás.
- Ola: azul #2F6BFF + turquesa #22D3EE. Carpa redonda.
- Brisa: amarillo #FFD23F + naranja #FF7A1F. Concha de arcos.
- Servicios (taquilla, info, comida): arena y violeta, siempre.
- Texto en tinta sobre color. Sin cuarto color de zona, sin arcoíris.
- Cielo por escalones. Día #3E6BFF → #FFB8DD. Noche #0B0630 → #5A2A9A.

## Tipografía
- **Bungee**: interfaz y rótulos. Mayúsculas, 10–44 px.
- **Rubik 900**: titulares y logotipo. Minúscula, interletraje −3 %, 40–150 px.
- **Patrick Hand**: diálogos, libreta y misiones. Mayúsculas, 16–30 px.
- Logotipo: «isla sonora» letra a letra con colores de la paleta, contorno de 6 px y sombra dura. En pequeño, píldora naranja.

## Técnica 3D
Luz en 3 bandas con el canto suavizado · sombras proyectadas por el sol, de borde suave, que tiñen a violeta · oscurecimiento donde los objetos tocan el suelo · contorno negro constante de 2,4 px (era 3,2: con personas a escala, el grueso las volvía muñecos) · tramado diagonal en lo más oscuro · grano de cartel · sin brillo de borde (daba aspecto de plástico) · aristas achaflanadas y curvas con más polígonos · planeta de 104 m de radio, con recorrido a pie (de la plaza al Faro, unos 5 s andando). Colores llamativos de la paleta. Nada de texturas fotográficas ni reflejos.

Cámara: lo que tapa al personaje (público, árboles, farolas) se abre en puntos con la misma trama de 5 px de los carteles; ante algo sólido (casetas, escenarios) la cámara se acerca y sube para no meterse dentro.

Motor propio en WebGL, sin librerías.

## Explanada
- Plaza neutra: taquilla con Maru, info, comida, farolas y poste de direcciones.
- Faro delante; Ola y Brisa a los lados. Césped entre zonas, con la noria, la carpa secreta, árboles en jardinera y pinos. Alrededor, playa con palmeras y mar.
- Público delante de los tres escenarios, en grupos sentados en el césped y paseando por la plaza.
- Kit por zona: lona a rayas, entrada de dos pilares, dos torres de luz, banderolas, camino que se tiñe y escenario propio.
- Las pantallas de los escenarios muestran un ecualizador por escalones (hueso con pico en tinta); el público cercano salta al pasar.
- Noria: ocho barquillas abiertas colgadas de un arco, por delante de la rueda. Con E se sube: un salto a la barquilla más baja, una vuelta de 25 s con la cámara por encima del hombro mirando a la plaza, y arriba una tarjeta con lo que se ve (cumple la misión). E otra vez acelera la rueda hasta dejarte abajo. Con movimiento reducido se aparece arriba, con la rueda quieta.
- Carpa secreta: mini sala de DJ de 7 m de radio, lona a rayas violeta y lila con tejado en punta. Se entra andando por la puerta (mira a la plaza); al acercarte, la lona se corta a la altura de la cadera, como un plano de sección, y se ve la sala: pista oscura con baldosas que se encienden por turnos, cabina con la DJ, altavoces, bola de espejos y haces violeta y rosa. Entrar cumple la misión; dentro, E enseña el premio.
- Se empujan: pelotas de playa de 1,5 m (seis gajos con los colores de las zonas y polos en hueso) en el césped y la plaza, y conos de servicios (violeta con banda hueso) en las colas de taquilla, info y comida. Una pelota que cae en el público vuelve por el aire hacia la plaza.

## Componentes
Botón principal hueso, contorno de 5 px, uno por pantalla · chip de zona arriba a la izquierda · aviso «PULSA E» · iconos de mapa, horarios, entradas y libreta · chip «♪ Música» junto a Anochecer (apagado por defecto, rosa al encender; en móvil, dentro del menú ☰) · misiones en tarjeta girada con tachado rojo · horario por escenario · entrada troquelada · diálogo con pestaña del personaje · avisos y controles táctiles.

## Personajes
Personas a escala real (≈ 1,75 m) con proporciones de anime, como en Messenger: cabeza, pelo, cuello, torso, brazos con manos, piernas y zapatos. Ojos sencillos, sin más rasgos. Nada de cuerpos en bola (parecían plastilina).
- Protagonista: camiseta rosa, gorro violeta y pantalón tinta, sin rasgos de género.
- Maru: criatura naranja de la taquilla, de 1,5 m.
- Público variado, igual en las tres zonas: ropa de la paleta, vaqueros o pantalón oscuro, peinados distintos (corto, largo, moño, gorra, sombrero) y algún brazo en alto.

## Cambios V1.1 (diciembre 2026)
Decididos con el diseñador: el planeta pasa de 52 a 104 m de radio, las zonas se separan y el acabado se acerca a un videojuego (sombras proyectadas, chaflanes, más polígonos) manteniendo el contorno, las bandas, el tramado y el grano. Después, personas a escala real con proporciones de anime, contorno de 2,4 px y sin brillo de borde: el punto de realismo de Messenger.

## Día y noche (tecla N)
De noche, cada zona brilla con su color y se orienta por tres resplandores. Los focos de cada escenario bañan su explanada (unos 20 m) con su propio color: así el amarillo de Brisa sigue siendo amarillo, porque un amarillo oscurecido con luz violeta se vuelve marrón.

## Tono y accesibilidad
De tú, frases cortas. Sin sonido por defecto. El 3D no arranca hasta COMENZAR y se pausa con la pestaña oculta. Teclado, ratón y táctil. Versión sin 3D. Texto siempre en tarjeta o píldora.
