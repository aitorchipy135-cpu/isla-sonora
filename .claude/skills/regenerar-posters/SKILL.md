---
name: regenerar-posters
description: Regenerar img/poster.jpg e img/poster-movil.jpg cuando cambian el recinto 3D o el encuadre PORTADA.
---
# Regenerar los pósters
Los pósters son la imagen que se ve antes de pulsar COMENZAR (el 3D aún no se ha cargado). Si el recinto cambia y el póster no, la portada miente.
1. Abrir el 3D, esperar a que acabe el vuelo de cámara y capturar el encuadre `PORTADA.ancho` (escritorio, 1600×1000) y `PORTADA.alto` (móvil, 900×1600), sin interfaz.
2. Guardar como `img/poster.jpg` e `img/poster-movil.jpg` en JPEG calidad 80, progresivo.
3. Comprobar que el paso del póster al 3D no da un salto visible.
