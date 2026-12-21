// Fluidez: mide cuánto tarda cada fotograma y, si el equipo no llega, dibuja el 3D con menos píxeles.
// Solo el 3D: la interfaz es HTML y se ve siempre nítida. Con ?fps en la dirección aparece el contador.
(function () {
'use strict';

const PASOS = [1, 0.85, 0.7, 0.55];   // parte de la resolución con que se dibuja el 3D

function creaFluidez({ movil, contador, fija, texto }) {
  const objetivo = 1000 / (movil ? 30 : 55);   // ms por fotograma: 30 fps en móvil, casi 60 en escritorio
  let mundo = null, paso = 0, suma = 0, n = 0, desde = 0, lentas = 0, holgadas = 0, subeTras = 8;

  const ignora = (ms) => { desde = performance.now() + ms; suma = n = 0; };
  function cambia(d) {
    paso += d; mundo.ponEscala(PASOS[paso]);
    if (d > 0) subeTras = Math.min(64, subeTras * 2);   // si hubo que bajar, se tarda más en volver a probar arriba
    lentas = holgadas = 0; ignora(600);                  // el cambio de tamaño cuesta: no se mide ese momento
  }

  return {
    // Al arrancar o volver a la pestaña: los primeros 2 s compilan y cargan, no cuentan.
    empieza(m) { mundo = m; ignora(2000); },
    // ms: lo que ha tardado el fotograma, sin recortar.
    fotograma(ms) {
      if (!mundo || performance.now() < desde) return;
      suma += ms; n++;
      if (suma < 1000) return;                           // se decide cada segundo, con la media
      const media = suma / n; suma = n = 0;
      if (contador) { contador.hidden = false; contador.textContent = texto(Math.round(1000 / media), media.toLocaleString('es', { maximumFractionDigits: 1 }), Math.round(PASOS[paso] * 100)); }
      if (fija) return;
      if (media > objetivo * 1.15) { lentas++; holgadas = 0; } else { lentas = 0; holgadas++; }
      if (lentas >= 2 && paso < PASOS.length - 1) cambia(1);
      else if (holgadas >= subeTras && paso > 0) cambia(-1);
    }
  };
}

Isla.fluidez = { creaFluidez };
})();
