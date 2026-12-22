# Música

Seis canciones libres (CC0, dominio público) de OpenGameArt.org. CC0 permite usarlas en una web pública
sin pedir permiso ni citar; aun así, los créditos salen al final de la libreta.

| Archivo      | Estilo | Canción y autor                          | Origen                                                        |
|--------------|--------|------------------------------------------|---------------------------------------------------------------|
| `pop.mp3`    | pop    | «Jay», Pro Sensory                       | opengameart.org/content/pop-music                             |
| `rock.mp3`   | rock   | «Doomed», Alexander Ehlers               | opengameart.org/content/free-music-pack                       |
| `funk.mp3`   | funk   | «Midnight Cruiser», Zane Little          | opengameart.org/content/midnight-cruiser                      |
| `house.mp3`  | house  | «Funky House», Of Far Different Nature   | opengameart.org/content/funky-house                           |
| `reggae.mp3` | reggae | «Regea», Pro Sensory (Alex McCulloch)    | opengameart.org/content/reggae                                |
| `techno.mp3` | techno | «Bouncer», Of Far Different Nature       | opengameart.org/content/bouncer-0                             |

## Dónde suena cada una

El color es el sitio, no el estilo: cada escenario recorre todos los estilos (pop, rock, funk, house y reggae),
empezando por uno distinto. La carpa secreta es un set de DJ: siempre techno. El orden está en `MUSICA.zonas`
(`js/datos.js`).

## Cómo se prepararon

- Volumen igualado a −14 LUFS (como las plataformas de música): al pasar de una a otra no hay saltos.
- MP3 a 128 kbps, estéreo, sin etiquetas. Las de más de 2 min 40 s se recortaron a 2 min 30 s con fundido.

## Cambiar una canción

1. Pon el MP3 aquí (mejor con el mismo nombre que la que sustituye).
2. Cambia su `titulo` y `autor` en `MUSICA.canciones` (`js/datos.js`).
3. Solo licencias que permitan usarla en una web pública: CC0, CC BY (citando autor y licencia) o la de Pixabay.
   Evita «NC», «ND», la biblioteca de audio de YouTube y las canciones comerciales.

Si se quitan todos los archivos, pon `lista: false` en `MUSICA`: el botón ♪ avisará de que la música llegará pronto
sin buscar archivos (buscar uno que no existe deja un error en la consola).
