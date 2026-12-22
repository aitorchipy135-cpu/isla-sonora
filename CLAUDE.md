# Isla Sonora

Web de un festival de música ficticio (10–12 de julio de 2027, Playa del Faro). No es una página con menús: es el recinto del festival en 3D, sobre un planeta diminuto que se recorre andando. Nombre, fechas, precios y artistas son provisionales.

## Cómo trabajar conmigo
- Háblame en español y explícame el porqué de lo que propongas: soy diseñador y quiero entenderlo.
- Antes de un cambio grande, dime qué vas a hacer. Pregúntame en las decisiones de diseño importantes.
- `docs/MANUAL.md` manda. Si algo nuevo lo contradice, avísame en vez de cambiarlo por tu cuenta.
- Trabaja por fases (`docs/PLAN.md`), una cada vez, y enséñame el resultado en el navegador antes de pasar a la siguiente.
- Haz un commit al terminar cada cambio que funcione.

## Requisito del profesor (no se negocia)
- **Solo HTML, CSS y JavaScript vanilla.** Nada de librerías, frameworks, npm, CDN ni herramientas de compilación.
- El 3D usa WebGL, que es una API del propio navegador, con un motor escrito aquí.
- Si una idea necesitaría una librería, propón cómo hacerla a mano o una versión más sencilla.

## Cómo se ejecuta
- Se abre `index.html` con doble clic. Tiene que seguir funcionando así: por eso son scripts normales y no módulos (`import`/`export`), que el navegador bloquea en archivos locales.
- Cada archivo es una función que se ejecuta sola y deja lo suyo en `window.Isla`. El orden de carga importa.

## Mapa del código
- `index.html`: estructura. Los paneles son `<dialog>`, que ya gestionan foco y Escape.
- `js/datos.js`: TODO el contenido (artistas, horarios, precios, textos). No escribas contenido en otro sitio.
- `js/main.js`: estado, eventos, arranque y bucle. Une interfaz y mundo.
- `js/paneles.js` (HTML de cada panel), `js/controles.js` (teclado, ratón y táctil), `js/fluidez.js` (contador `?fps` y resolución adaptable) y `js/musica.js` (música por zona con `<audio>`; los archivos van en `musica/`).
- `css/`: `tokens.css` tiene el manual en variables; `.tono-faro|ola|brisa|arena` aplica el par de color de cada sitio. Fuentes locales en `fuentes/`.
- `js/mundo/`:
  - `motor.js`: WebGL (mallas, cielo, dibujo con contorno). `shaders.js`: el acabado (bandas, tramado, grano).
  - `Mundo.js`: cámara, movimiento, choques, animación y día/noche.
  - `recinto.js`: lo que está quieto, una función por elemento. `personajes.js`: lo que se mueve. `objetos.js`: lo que se empuja (pelotas y conos) y su física.
  - `constructor.js`: cajas, cilindros, esferas y toros. `rotulos.js`: textos del mundo. `paleta.js`: colores del 3D. `matematicas.js`: vectores y matrices.
- `herramientas/retratos.html`: genera los retratos de `img/artistas/` con el motor 3D a partir del `look` de cada artista en `datos.js`. No es parte de la web.
- `diseno/pantallas/`: las pantallas aprobadas. Míralas antes de tocar una. `diseno/fuentes/`: su código original, solo como consulta; no se ejecuta aquí.

## Reglas que se rompen con facilidad
- Coordenadas del planeta: `a` = grados desde la plaza, `b` = dirección (0 Faro, 120 Ola, −120 Brisa). Se coloca todo con `frame(a, b, giro, altura)`.
- Un rótulo nuevo debe añadirse a `LABELS` en `rotulos.js`.
- El contorno sale de inflar la malla en la dirección `aO` de cada vértice; `constructor.js` ya la calcula.
- Un archivo nuevo de `js/mundo/` debe añadirse a `ARCHIVOS_3D` en `main.js`, en orden.
- Brisa es amarillo + naranja; el verde es césped. Los servicios son arena + violeta.
- Texto en tarjeta o píldora, nunca directamente sobre el 3D. El logotipo es la excepción.
- Los archivos 3D solo se cargan al pulsar COMENZAR.
- Todo lo que se consulta (horarios, entradas, mapa, libreta) debe funcionar también en «Versión sin 3D».
- Respeta `prefers-reduced-motion`. Sin sonido por defecto.
- Si cambia el encuadre `PORTADA` o el recinto, hay que regenerar `img/poster.jpg` y `img/poster-movil.jpg`.

## Antes de dar algo por hecho
Comprueba a 1440×900 y a 390×844, de día y de noche, con teclado y con táctil, y que la consola no dé errores.
