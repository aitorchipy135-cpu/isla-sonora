---
name: nuevo-elemento-3d
description: Añadir un elemento nuevo al recinto 3D (caseta, mueble, decoración) sin romper el resto.
---
# Añadir un elemento al recinto
- Colócalo con `frame(a, b, giro, altura)`: `a` = grados desde la plaza, `b` = dirección (0 Faro, 120 Ola, −120 Brisa). `sobre()` lo pega a la curva del planeta.
- Una función por elemento en `js/mundo/recinto.js`. Colores solo de `paleta.js` y respetando el manual: Faro rosa, Ola azul, Brisa amarillo + naranja, servicios arena + violeta, verde = césped.
- **No uses `rnd()`** en piezas nuevas: cambiaría la colocación de árboles, público y pelotas.
- Si se debe rodear al andar, añádelo a `MOBILIARIO` (o a `ARBOLES` si además no debe haber gente encima).
- Piezas pequeñas con `W.detalle(1)` (sin chaflán): 12 triángulos en vez de 44.
- Texto: rótulo en tarjeta, añadido a `LABELS` en `rotulos.js`. Nunca texto suelto sobre el 3D.
- Archivo nuevo en `js/mundo/` → añadirlo a `ARCHIVOS_3D` en `main.js`, en orden.
- Medir antes y después dibujos por fotograma y triángulos; después, skill `comprobar`.
