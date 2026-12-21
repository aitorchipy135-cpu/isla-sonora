// Todos los rótulos del mundo se pintan en una sola textura (Bungee, tinta sobre transparente).
// La fuente debe estar cargada ANTES de llamar a pintaRotulos(); lo garantiza Mundo.crear().
(function () {
'use strict';

const { C } = Isla.paleta;

const LABELS = ['ESCENARIO FARO', 'ESCENARIO OLA', 'TAQUILLA', 'INFO', 'COMIDA', 'MIRADOR', 'ISLA SONORA', '¿SECRETO?', 'ESCENARIO BRISA', 'ZUMOS', 'FARO', 'OLA', 'BRISA'];
const LADO = 1024, FILA = LADO / 16;

function pintaRotulos() {
  const atlas = document.createElement('canvas');
  atlas.width = atlas.height = LADO;
  const x = atlas.getContext('2d');
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = C.ink; x.font = "40px 'Bungee'";
  LABELS.forEach((l, i) => x.fillText(l, LADO / 2, i * FILA + FILA / 2 + 2));
  return atlas;
}
function uvFor(label, w, h) {
  const i = LABELS.indexOf(label);
  if (i < 0) throw new Error('Rótulo sin registrar en rotulos.js: ' + label);
  const pw = Math.min(LADO, FILA * w / h);
  return [(LADO / 2 - pw / 2) / LADO, i * FILA / LADO, (LADO / 2 + pw / 2) / LADO, (i + 1) * FILA / LADO];
}

Isla.rotulos = { pintaRotulos, uvFor };
})();
