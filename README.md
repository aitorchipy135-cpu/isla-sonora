# Isla Sonora · web del festival hecha con IA

Web de un festival de música ficticio (10–12 de julio de 2027, Playa del Faro). En vez de una web con menús, es **el recinto del festival en 3D** sobre un planeta diminuto que se recorre andando: te acercas a un escenario para ver su horario, a la taquilla para la entrada, a info para el mapa y la libreta.

- **Repositorio:** https://github.com/aitorchipy135-cpu/isla-sonora
- **Diseño de la PEC 3 (Figma):** _pega aquí el enlace de tu archivo de Figma_
- **Pantallas aprobadas a partir de ese diseño:** `diseno/pantallas/` (escritorio y móvil) y `diseno/pantallas/manual-de-estilo.jpg`.

## Cómo verla
Abre `index.html` con doble clic. No hay que instalar nada. Botón **COMENZAR** para entrar en el 3D o **Versión sin 3D** para consultar todo sin WebGL.

**Controles:** flechas/WASD o cruceta táctil para andar, **E** (o botón) para interactuar, **N** día/noche, Escape cierra paneles.

## Requisitos de la entrega y dónde se cumplen
| Requisito | Dónde |
|---|---|
| 4+ páginas con navegación | Las «páginas» son los paneles (`<dialog>`) a los que se llega andando o desde el menú ☰: **Horarios**, **Entradas**, **Mapa**, **Libreta (info)**, **Ficha de artista**, más la portada. En la **Versión sin 3D** se navega entre ellas con botones. |
| Header y footer, estilos coherentes | Cabecera: logotipo, reloj del festival y menú; pie: barra de misiones y accesos. Estilos desde `css/tokens.css` (el manual de estilo en variables). |
| Responsive | Escritorio y móvil (cruceta, menú ☰, píldora de misiones, paneles a pantalla completa). Comprobado a 1440×900 y 390×844. |
| Interacción con JavaScript | Todo: andar, empujar pelotas, subir a la noria, la carpa secreta, día/noche, apartar entrada, escuchar una canción en la ficha… |
| Código revisado y organizado | Un archivo por responsabilidad (mapa en `CLAUDE.md`), contenido solo en `js/datos.js`, sin librerías. |

## Tecnología
Solo **HTML, CSS y JavaScript vanilla** (requisito del profesor). El 3D usa **WebGL**, la API del navegador, con un motor escrito a mano (`js/mundo/`): mallas, sombras, contorno de cómic, cielo de día y noche. Scripts normales (no módulos) para que funcione con doble clic.

## Proceso de trabajo con IA

### Herramientas de IA utilizadas
- **Claude Design**: pantallas de escritorio y móvil a partir del diseño de la PEC 3 (`diseno/`).
- **Claude Code** en claude.ai/code (Claude Opus): programación completa, pruebas automáticas con Playwright y commits. Ver `AGENTS.md`.
- **Vercel**: publica cada versión para probarla en el móvil.
- Música: 6 canciones con licencia CC0 (libres), buscadas por la IA y elegidas por mí.

### Cómo se organizó
- `CLAUDE.md`: las reglas para la IA (idioma, requisito vanilla, cómo se ejecuta, mapa del código, reglas que se rompen fácil).
- `docs/MANUAL.md`: manual de estilo. Manda sobre cualquier idea nueva.
- `docs/PLAN.md`: fases, decisiones e **historial** del proyecto.
- `AGENTS.md` y `.claude/skills/`: quién ha trabajado y qué comprobaciones se hacen siempre.
- Trabajo por fases, una cada vez: la IA propone, yo elijo, la IA programa y me enseña capturas, yo apruebo y se hace commit.

### Prompts principales
1. **Arranque** (`PRIMER-MENSAJE.md`): «Lee CLAUDE.md y todo lo que hay en docs, y mira las imágenes de diseno/pantallas. Es un proyecto de clase: solo HTML, CSS y JavaScript vanilla… Dime en una lista corta qué diferencias ves con las pantallas aprobadas y proponme cómo harías la fase 1 del plan. Espera mi visto bueno antes de programar.»
2. **Más realismo y espacio:** «quiero que los elementos visuales tengan más "polígonos", que se vea más realista y que los elementos estén más dispersos, recuerda que es una explanada donde se celebra el festival… y quiero que el planeta tenga recorrido.»
3. **Punto de estilo:** «no quiero que los personajes parezcan de plastilina, tampoco hiperrealismo; la referencia de Messenger es el punto que busco.»
4. **Música:** «¿puedes conseguir tú los mp3? Diferentes estilos tipo pop, techno, rock…»
5. **Bugs y control:** «hay NPC que caminan en el aire o palmeras flotando… y optimiza el movimiento del personaje, se siente tosco.» / «se mueven sin andar, como si arrastrasen los pies.» / «desde cierto punto de vista los árboles se ven separados del tronco.»
6. **Fases:** «Seguir con el paso N», «Aprobar y hacer los 36» (artistas), «vayamos a la parte 4», «Seguir con las casetas».
7. **Medir:** «Medir la fluidez antes» → resultado que le di: 144 fps en ordenador y 54–55 fps en iPhone 13.

### Partes generadas con IA
- El motor WebGL, el recinto 3D (escenarios, casetas, noria, carpa, árboles, público), personajes animados y física de pelotas y conos.
- Interfaz y paneles (horarios, entradas, mapa, libreta, ficha de artista), controles de teclado, ratón y táctil, día/noche, misiones guardadas en el navegador, música por zona.
- Los 36 artistas inventados y sus retratos 3D (`herramientas/retratos.html`), los pósters de portada y las pruebas automáticas.

### Cambios hechos o dirigidos por mí (revisión manual)
- **Concepto y diseño:** el festival como mundo 3D, el diseño de la PEC 3, el manual de estilo y el código de color (el color indica el sitio: Faro rosa, Ola azul, Brisa amarillo, servicios arena y violeta).
- **Correcciones visuales que pedí tras probar:** recinto apelotonado → explanada más grande y dispersa; personajes «de plastilina» → proporciones tipo Messenger; personas y palmeras flotando; paseantes que arrastraban los pies; copas de árbol separadas del tronco; movimiento tosco.
- **Decisiones elegidas entre opciones:** cruceta en el móvil, retrato 3D para cada artista, 36 artistas distintos, artista en directo según la hora del reloj, orden de la fase 4.
- **Revisión del código:** que cumpla el requisito vanilla, que funcione con doble clic, que el contenido esté solo en `datos.js` y que no haya errores en consola. Pruebas en mi ordenador y en el iPhone.
- **Cosas que rechacé:** guirnaldas entre farolas (tapaban los rótulos), borrar progreso, y unas páginas HTML extra que no encajaban con el concepto.

## Comparación con el proyecto manual

**Qué ha sido más rápido con IA.** Todo lo que es mucho código repetitivo o técnico: el motor 3D en WebGL (que a mano no habría podido hacer en el plazo), los 36 artistas con ficha y retrato, los horarios de tres días y la adaptación a móvil. Una fase entera (por ejemplo, la noria, la carpa y las pelotas) salió en una tarde. Probar en dos tamaños y de día y de noche también fue rápido, porque la IA hacía capturas automáticas.

**Qué ha sido más difícil de controlar.** El resultado visual fino. La IA no «ve» como yo: hacía falta mirar cada captura y decir qué fallaba (cosas flotando, árboles partidos, gente que se desliza). También mantener la coherencia: sin `CLAUDE.md` y el manual, la IA tendía a añadir cosas (librerías, textos sobre el 3D, colores fuera del manual). Y el alcance: es fácil que el proyecto crezca más de lo pedido, así que tuve que frenar y decir «una fase cada vez».

**Qué partes del código he tenido que corregir.** Sobre todo el 3D: la colocación de personas y palmeras en el suelo del planeta, la animación de andar, la altura de los troncos, la suavidad del movimiento del personaje y elementos que tapaban rótulos. En la interfaz, nombres largos que partían líneas en los horarios. En el proyecto manual los errores eran de maquetación (márgenes, responsive); aquí eran de comportamiento y de geometría.

**Qué resultado visual es más fiel al diseño de la PEC 3.** El **manual** es más fiel a la maqueta de Figma tal cual: páginas, rejilla y tipografía como en el diseño. El proyecto con IA mantiene la identidad (colores, tipografías, tarjetas, píldoras, manual de estilo), pero cambia la forma: el contenido está dentro de un mundo 3D en vez de en páginas, algo que yo solo no habría podido construir.

**Qué he aprendido al comparar ambos procesos.** Con IA mi trabajo pasa de escribir código a **dirigir**: escribir buenas instrucciones, dividir en fases, decidir entre opciones y revisar con criterio. Un buen manual y unas reglas claras (`CLAUDE.md`) son lo que más mejora el resultado. A mano entiendo cada línea; con IA tengo que exigir que me explique el porqué y comprobarlo todo, porque genera rápido pero no siempre lo que yo quería.

## Estructura
Ver el «Mapa del código» en `CLAUDE.md`. Resumen: `index.html`, `css/`, `js/` (interfaz), `js/mundo/` (motor y recinto 3D), `img/`, `musica/`, `fuentes/`, `docs/`, `diseno/`, `herramientas/`.

## Créditos
Festival, artistas y precios ficticios. Música CC0 (créditos en la libreta del juego). Fuentes locales en `fuentes/`.
