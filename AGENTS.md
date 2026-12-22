# Agentes que han trabajado en el proyecto

Isla Sonora se ha hecho entre una persona (el diseñador, que decide) y agentes de IA (que proponen y programan). Ningún agente aprueba nada: cada fase se enseñó con capturas y el diseñador dio el visto bueno.

## 1. Diseñador (humano) · director del proyecto
- **Rol:** decide el concepto, aprueba pantallas, elige entre propuestas, prueba en su ordenador y en su iPhone 13 y detecta fallos («los árboles se ven separados del tronco», «las personas arrastran los pies»).
- **Herramientas:** Figma (diseño de la PEC 3), navegador, Vercel para ver cada versión.
- **Reglas que pone:** `CLAUDE.md` y `docs/MANUAL.md`.

## 2. Claude (Claude Design) · diseño de pantallas
- **Rol:** a partir del diseño de la PEC 3 y las referencias, generó las pantallas aprobadas (`diseno/pantallas/`) y su código de consulta (`diseno/fuentes/`). Ese código usaba librerías, así que **no se ejecuta**: solo sirve de referencia.

## 3. Claude Code (claude.ai/code) · programador principal
- **Rol:** reescribe el proyecto en HTML, CSS y JavaScript vanilla, con un motor WebGL propio, fase a fase según `docs/PLAN.md`.
- **Instrucciones:** `CLAUDE.md` (se carga solo en cada sesión). Arranque en un ordenador nuevo: `PRIMER-MENSAJE.md`.
- **Forma de trabajar:**
  1. Lee `CLAUDE.md`, `docs/` y las pantallas aprobadas.
  2. Propone y pregunta en las decisiones de diseño (con opciones a elegir).
  3. Programa, prueba con un navegador automático (Playwright + Chromium) a 1440×900 y 390×844, de día y de noche, y mira la consola.
  4. Enseña capturas, hace commit y sube a la rama; Vercel publica una versión de prueba.
- **Límites:** no puede usar librerías ni npm en la web, no hace push a `main` ni PR sin permiso, no decide solo lo que contradiga el manual.

## 4. Pruebas automáticas · revisor
- Scripts de Playwright que hizo el agente 3 para comprobar cada cambio: menús y paneles (34 comprobaciones), ficha de artista (40), noria, carpa, pelotas, movimiento, carga por fotograma (dibujos y triángulos) y versión sin 3D. No forman parte de la web.

## Skills (ajustes que hay que hacer siempre)
En `.claude/skills/`: `comprobar` (checklist antes de dar algo por hecho), `regenerar-posters` y `nuevo-elemento-3d`.
