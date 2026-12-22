// Retratos de los artistas invitados, dibujados con el mismo motor y el mismo acabado que el mundo.
// Cada uno sale sobre el cielo por escalones con los dos colores de su escenario. 640×800 px (el doble de lo que se ve en la ficha).
(function () {
'use strict';

const { ARTISTAS, DIAS, ESCENARIOS } = Isla.datos;
const { C, PIEL, PELO } = Isla.paleta;
const { I, mul, persp, lookAt, hex, norm, D2R } = Isla.mate;
const { Builder } = Isla.constructor;
const { artista } = Isla.personajes;

const ANCHO = 640, ALTO = 800, DPR = 2, FOV = 30, CONTORNO = 2.4;
const TONO = { faro: [C.pink, C.orange], ola: [C.blue, C.mint], brisa: [C.yellow, C.orange] };

const lienzo = document.createElement('canvas');
const vacio = document.createElement('canvas'); vacio.width = vacio.height = 4;   // sin rótulos
const motor = new Isla.Motor(lienzo, vacio);
motor.tamano(ANCHO, ALTO, DPR);

// Dónde toca cada artista (su color). Si aún no está en el horario, sale con los de Faro.
function zonaDe(id) {
  for (const d of DIAS) for (const [esc, lista] of Object.entries(d.horario)) if (lista.some(([, x]) => x === id)) return ESCENARIOS[esc].zona;
  return 'faro';
}
const aspecto = (l) => ({ piel: PIEL[l.piel], pelo: PELO[l.pelo], peinado: l.peinado, ropa: C[l.ropa], pantalon: C[l.pantalon],
  zapatos: C[l.zapatos], gorro: C[l.gorro], objeto: l.objeto, acento: l.acento && C[l.acento] });

// Plano de retrato: de cintura para arriba, un poco desde abajo y de tres cuartos, como en un cartel.
function retrato(id) {
  const a = ARTISTAS[id], B = Builder();
  artista(B, aspecto(a.look), 14);
  const malla = motor.malla(B), [t1, t2] = TONO[zonaDe(id)];
  const ojo = [0.72, 1.3, 2.45], mira = [0.03, 1.33, 0];
  const vp = mul(persp(FOV * D2R, ANCHO / ALTO, 0.2, 50), lookAt(ojo, mira, [0, 1, 0]));
  motor.empieza(hex(t1), hex(t2), 0);
  motor.camara(vp, ojo, {
    uL: norm([0.55, 0.65, 0.75]), uInk: hex(C.ink), uOut: CONTORNO * 2 * Math.tan(FOV * D2R / 2) / (ALTO / DPR),
    uFogN: 1e3, uFogF: 2e3, uFog: [0, 0, 0], uSun: [0.5, 0.48, 0.36], uAmb: [0.6, 0.55, 0.8], uEmK: 0.35,
    uPLp: new Array(12).fill(0), uPLc: new Array(12).fill(0), uLuzVP: I(), uSombraK: 0,
    uR: -100, uHeroe: [0, 0, 0], uCorte: 0, uPisa: [0, -1000, 0], uT: 0, uMueve: 0
  });
  motor.dibuja(malla, I());
  return lienzo.toDataURL('image/jpeg', 0.82);
}

const conFicha = Object.keys(ARTISTAS).filter((id) => ARTISTAS[id].look);
const rejilla = document.getElementById('rejilla');
for (const id of conFicha) {
  const url = retrato(id), f = document.createElement('figure');
  f.innerHTML = `<img src="${url}" alt="${ARTISTAS[id].nombre}"><figcaption><a href="${url}" download="${id}.jpg">${id}.jpg</a></figcaption>`;
  rejilla.append(f);
}
document.getElementById('todas').addEventListener('click', () => rejilla.querySelectorAll('a[download]').forEach((a) => a.click()));
window.retrato = retrato;   // para generarlos desde una prueba automática
})();
