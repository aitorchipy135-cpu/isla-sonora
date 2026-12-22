# Música

Aquí van los cuatro archivos de música. La web los busca con estos nombres exactos:

| Archivo      | Dónde suena                              |
|--------------|------------------------------------------|
| `faro.mp3`   | Escenario Faro (el principal)            |
| `ola.mp3`    | Escenario Ola                            |
| `brisa.mp3`  | Escenario Brisa                          |
| `carpa.mp3`  | Dentro de la carpa secreta (set de DJ)   |

**Cuando estén aquí**, abre `js/datos.js` y cambia `lista: false` por `lista: true` dentro de `MUSICA`. Hasta entonces el botón ♪ solo avisa de que la música llegará pronto.

- **Formato:** MP3, que lo leen todos los navegadores (también Safari en iPhone). 128 kbps basta.
- **Duración:** 1 a 2 minutos que se puedan repetir en bucle sin que se note el corte (≈ 1–2 MB cada uno).
- **Estilo:** el color es el sitio, no el estilo: en los tres escenarios suena de todo. Para la carpa, algo electrónico.
- **Si falta alguno**, esa zona se queda en silencio (y la consola avisa de que no lo encuentra). Si faltan todos, el botón ♪ avisa de que la música llegará pronto.

## Licencias

Solo música que se pueda usar en una web pública:

- **FreePD** (freepd.com): dominio público, sin atribución. La opción más tranquila.
- **Pixabay Music**: sin atribución; no se puede ofrecer la canción suelta para descargar.
- **Bucles CC0** de OpenGameArt o itch.io: mira la ficha de cada uno (algunos están hechos con IA).
- **Incompetech** (Kevin MacLeod): CC BY 4.0, obliga a citar autor y licencia.

Evita las licencias «NC» y «ND», la biblioteca de audio de YouTube y las canciones comerciales.

**Si una pista pide atribución**, rellena su `titulo`, `autor` y `licencia` en `MUSICA` dentro de `js/datos.js`: los créditos salen solos al final de la libreta.
