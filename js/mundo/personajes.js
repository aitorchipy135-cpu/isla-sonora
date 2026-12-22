// Personajes, público, nubes, astros y haces de luz.
(function () {
'use strict';

const { R, D2R, gm, T, RX, RY, RZ, mul, frame, sobre, up } = Isla.mate;
const E = (x, y, z) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1];   // escala (para aplanar formas)
const { Builder } = Isla.constructor;
const { C, PIEL, PELO } = Isla.paleta;
const { SEC, SOLID, far, rnd, ARBOLES, CARPA } = Isla.recinto;

// Grupos de público que botan a la vez. Cada grupo es UNA malla: así 300 personas cuestan 8 dibujos y no 300.
const GRUPOS = 8;

// Medidas de una persona (≈ 1,75 m, cabeza de 0,4 m: proporciones de anime, no de muñeco).
// El protagonista mueve piernas y brazos desde estos puntos: Mundo.js los usa para animarlo.
const CUERPO = { cadera: [0.1, 0.88], hombro: [0.23, 1.36] };

// Brazo colgando desde el hombro (el origen). arriba: brazo en alto, como en un concierto.
function brazo(b, lado, ropa, piel, s, arriba) {
  b.push(RZ(lado * (arriba ? 2.75 : 0.1)));
  b.color(ropa).cyl(0.068, 0.06, 0.3, s, 0, -0.3, 0, false);       // manga
  b.color(piel).cyl(0.05, 0.043, 0.27, s, 0, -0.56, 0, false)       // antebrazo
    .sph(0.055, 0.068, 0.045, 0, -0.62, 0.005, 5);           // mano
  return b.pop();
}
// Pierna colgando desde la cadera (el origen), con su zapato.
function pierna(b, pantalon, zapatos, s) {
  b.color(pantalon).cyl(0.072, 0.088, 0.8, s, 0, -0.84, 0, false);
  return b.color(zapatos).box(0.13, 0.1, 0.27, 0, -0.9, 0.045);
}
function pelo(b, o, y, s) {
  var p = o.pelo;
  b.color(p).sph(0.195, 0.16, 0.205, 0, 1.71 + y, -0.015, s).sph(0.185, 0.17, 0.15, 0, 1.64 + y, -0.07, s);
  if (o.peinado === 'largo') b.color(p).box(0.34, 0.4, 0.09, 0, 1.3 + y, -0.13);
  if (o.peinado === 'mono') b.color(p).sph(0.09, 0.09, 0.09, 0, 1.86 + y, -0.1, s);
  if (o.peinado === 'gorra') b.color(o.gorro).sph(0.205, 0.12, 0.21, 0, 1.75 + y, 0, s).box(0.22, 0.03, 0.17, 0, 1.75 + y, 0.2);
  if (o.peinado === 'sombrero') b.color(o.gorro).cyl(0.31, 0.29, 0.04, s, 0, 1.76 + y, 0).cyl(0.2, 0.17, 0.15, s, 0, 1.78 + y, 0);
  if (o.peinado === 'gorro') b.color(o.gorro).sph(0.21, 0.19, 0.215, 0, 1.75 + y, -0.01, s).cyl(0.212, 0.212, 0.08, s, 0, 1.68 + y, -0.01);
}
// Una persona, de pie o sentada, en el constructor b. o: piel, ropa, pantalon, zapatos, pelo, peinado, gorro, brazos ('abajo' | 'uno' | 'dos').
// conPiernas / conBrazos: el protagonista los lleva aparte para poder moverlos.
// anda: marca piernas y brazos en el uv (−21 / −22 y el lado) para que el shader los mueva al andar (paseantes).
function persona(b, o, s, sentada, conPiernas, conBrazos, anda) {
  var y = sentada ? -0.66 : 0;
  if (conPiernas !== false) {
    if (sentada) [-1, 1].forEach(function (l) { b.push(mul(T(l * 0.1, 0.1, 0.02), RX(Math.PI / 2))).color(o.pantalon).cyl(0.088, 0.075, 0.7, s, 0, 0, 0).pop().color(o.zapatos).box(0.13, 0.22, 0.1, l * 0.1, 0, 0.76); });
    else [-1, 1].forEach(function (l) { b.push(T(l * CUERPO.cadera[0], CUERPO.cadera[1], 0)); if (anda) b.ancla([-21, l]); pierna(b, o.pantalon, o.zapatos, s); b.ancla(null).pop(); });
  }
  b.color(o.pantalon).push(mul(T(0, 0.8 + y, 0), E(1, 1, 0.72))).cyl(0.175, 0.17, 0.16, s, 0, 0, 0, false).pop();      // cadera
  b.color(o.ropa).push(mul(T(0, 0.92 + y, 0), E(1, 1, 0.68))).cyl(0.168, 0.2, 0.46, s, 0, 0, 0, false).pop()           // torso
    .sph(0.21, 0.08, 0.14, 0, 1.38 + y, 0, Math.max(5, s - 2));                                                                 // hombros
  b.color(o.piel).cyl(0.055, 0.058, 0.12, s, 0, 1.4 + y, 0, false).sph(0.18, 0.205, 0.19, 0, 1.66 + y, 0.01, s + 1);   // cuello y cabeza
  b.color(C.ink).sph(0.022, 0.036, 0.012, -0.066, 1.655 + y, 0.192, 3).sph(0.022, 0.036, 0.012, 0.066, 1.655 + y, 0.192, 3);   // ojos
  pelo(b, o, y, s);
  if (conBrazos !== false) [-1, 1].forEach(function (l, k) {
    b.push(T(l * CUERPO.hombro[0], CUERPO.hombro[1] + y, 0));
    if (anda) b.ancla([-22, l]);
    brazo(b, l, o.ropa, o.piel, s, o.brazos === 'dos' || (o.brazos === 'uno' && k === 1));
    b.ancla(null).pop();
  });
  return b;
}

// ---- Artistas invitados (retratos de las fichas) ----
// Cada pose: [rx, rz] de cada brazo: [derecho, izquierdo] del artista (mira a +z: su derecha es x−).
// rx < 0 lleva el brazo hacia delante; rz > 0 lo abre hacia fuera y rz < 0 lo cruza por delante del cuerpo.
const POSES = {
  micro: [[-0.15, 0.12], [-1.25, -0.5]],       // micro en la mano izquierda, delante del pecho
  guitarra: [[-0.7, -0.45], [-0.95, 0.35]],    // derecha rasgueando en la boca; izquierda en el mástil
  cascos: [[0, 0.12], [0, 2.75]],             // un brazo en alto, como en la cabina
  saludo: [[0, 0.12], [0, 2.75]],
  dos: [[0, 2.6], [0, 2.6]]
};
// El «look» de un artista en datos.js (nombres de color de la paleta, posición en PIEL y PELO) pasado a colores.
function aspecto(l) {
  return { piel: PIEL[l.piel], pelo: PELO[l.pelo], peinado: l.peinado, ropa: C[l.ropa], pantalon: C[l.pantalon],
    zapatos: C[l.zapatos], gorro: C[l.gorro], objeto: l.objeto, acento: l.acento && C[l.acento] };
}
// Un artista: el mismo cuerpo que el público, con su pose y lo que lleva (o.objeto: micro | guitarra | cascos | saludo | dos).
// o.acento: color del objeto (guitarra, cascos). cabina: en el escenario, quien pincha (cascos) lleva su mesa delante.
function artista(b, o, s, cabina) {
  var pose = POSES[o.objeto] || POSES.saludo, ac = o.acento || C.ink;
  persona(b, o, s, false, true, false);
  [-1, 1].forEach(function (l, k) {
    var r = pose[k];
    b.push(mul(T(l * CUERPO.hombro[0], CUERPO.hombro[1], 0), mul(RX(r[0]), RZ(l * r[1]))));
    brazo(b, l, o.ropa, o.piel, s, false);
    if (o.objeto === 'micro' && l === 1) {   // micro: mango tinta y rejilla gris, apuntando a la boca
      b.push(mul(T(0.06, -0.64, 0.02), RX(1.35))).color(C.ink).cyl(0.028, 0.022, 0.2, s, 0, 0, 0).color(C.gray).sph(0.055, 0.06, 0.055, 0, 0.24, 0, s).pop();
    }
    b.pop();
  });
  if (o.objeto === 'guitarra') {   // cuerpo en dos óvalos, boca tinta, mástil y clavijero subiendo hacia su izquierda
    b.push(mul(T(-0.06, 0.98, 0.24), RZ(-1.2)));
    b.color(ac).push(mul(T(0, 0, 0), RX(Math.PI / 2))).cyl(0.2, 0.2, 0.09, s * 2, 0, -0.045, 0).cyl(0.15, 0.15, 0.09, s * 2, 0, -0.045, -0.2).pop();
    b.color(C.ink).push(RX(Math.PI / 2)).cyl(0.06, 0.06, 0.02, s, 0, 0.045, -0.12).pop();
    b.color(C.brown).box(0.07, 0.62, 0.05, 0, 0.12, 0.02).color(C.ink).box(0.1, 0.14, 0.05, 0, 0.74, 0.02);
    b.pop();
  }
  if (o.objeto === 'cascos') {   // arco por encima de la cabeza y dos auriculares
    for (var i = 0; i < 10; i++) { var an = Math.PI * (i + 0.5) / 10; b.push(mul(T(Math.cos(an) * 0.215, 1.66 + Math.sin(an) * 0.235, 0), RZ(an))).color(ac).box(0.035, 0.075, 0.05, 0, -0.0375, 0).pop(); }
    [-1, 1].forEach(function (l) { b.push(mul(T(l * 0.2, 1.64, 0), RZ(Math.PI / 2))).color(C.ink).cyl(0.085, 0.085, 0.07, s, 0, -0.035, 0).color(ac).cyl(0.06, 0.06, 0.075, s, 0, -0.0375 + l * 0.005, 0).pop(); });
    if (cabina) {   // mesa de DJ: dos platos y un mezclador
      b.color(C.ink).box(1.7, 0.95, 0.6, 0, 0, 0.6).color(ac).box(1.72, 0.1, 0.62, 0, 0.62, 0.6);
      [-1, 1].forEach(function (l) { b.color(C.gray).cyl(0.22, 0.22, 0.04, s, l * 0.5, 0.95, 0.6).color(C.ink).cyl(0.05, 0.05, 0.06, 6, l * 0.5, 0.95, 0.6); });
      b.color(C.bone).box(0.36, 0.05, 0.4, 0, 0.95, 0.6);
    }
  }
  return b;
}

function construyePersonajes() {
  var CL = Builder(); for (var i = 0; i < 16; i++) { var a = 18 + rnd() * 60, b = rnd() * 360; CL.push(frame(a, b, rnd() * 360, 24 + rnd() * 14)); var n = 3 + Math.floor(rnd() * 3); for (var k = 0; k < n; k++) CL.color(C.bone, 0.35).sph(3 + rnd() * 1.8, 2 + rnd() * 1.2, 2.6, (k - n / 2) * 3, rnd() * 1, rnd() * 1.5, 12); CL.pop(); }
  var clouds = CL;
  var SB = Builder(); SB.color(C.yellow, 1).sph(9, 9, 9, 0, 0, 0, 20); var sunM = SB;
  var MB = Builder(); MB.color(C.bone, 1).sph(6, 6, 6, 0, 0, 0, 18).color(C.lilac, 1).sph(1.4, 1.4, 1.4, 2, 2, 5, 8).sph(1, 1, 1, -2.5, -1, 5.2, 8); var moonM = MB;
  // Protagonista: ropa rosa, gorro violeta, pantalón tinta (manual). Sin rasgos de género.
  var HEROE = { piel: C.skin, ropa: C.pink, pantalon: C.ink, zapatos: C.bone, pelo: PELO[1], peinado: 'gorro', gorro: C.violet };
  var hero = persona(Builder(), HEROE, 12, false, false, false);
  var legM = pierna(Builder(), HEROE.pantalon, HEROE.zapatos, 12);
  var armM = brazo(Builder(), 0, HEROE.ropa, HEROE.piel, 12, false);   // recto: Mundo.js lo abre a cada lado

  // Público: ropa de la paleta, pantalones de calle y peinados variados. Mismo público en las tres zonas (manual).
  var ROPA = [C.blue, C.orange, C.green, C.violet, C.yellow, C.red, C.bone, C.mint, C.pink];
  var PANTALON = [C.ink, C.denim, C.denim, C.gray, C.bone];
  var PEINADOS = ['corto', 'corto', 'largo', 'mono', 'gorra', 'sombrero'];
  var elige = function (lista) { return lista[Math.floor(rnd() * lista.length)]; };
  var tipo = function (brazosArriba) {
    var r = rnd();
    return { piel: elige(PIEL), ropa: elige(ROPA), pantalon: elige(PANTALON), zapatos: rnd() < 0.6 ? C.bone : C.ink, pelo: elige(PELO.slice(0, rnd() < 0.85 ? 5 : 7)),
      peinado: elige(PEINADOS), gorro: elige(ROPA), brazos: brazosArriba ? (r < 0.22 ? 'uno' : r < 0.32 ? 'dos' : 'abajo') : 'abajo' };
  };
  var crowdM = []; for (var i = 0; i < 8; i++) crowdM.push(persona(Builder(1), tipo(false), 7, false, true, true, true));   // paseantes (con piernas y brazos que se mueven)
  var maruB = Builder();
  maruB.push(E(0.62, 0.62, 0.62));   // Maru mide 1,5 m: a escala con la gente
  maruB.color(C.orange).sph(1.25, 1.1, 1.15, 0, 1.15, 0, 18);
  maruB.color(C.yellow).sph(0.8, 0.6, 0.4, 0, 0.95, 0.85, 12);
  maruB.push(mul(T(-0.65, 2.1, 0), RZ(0.35))).color(C.orange).cyl(0.42, 0, 0.9, 8, 0, 0, 0).pop().push(mul(T(0.65, 2.1, 0), RZ(-0.35))).color(C.orange).cyl(0.42, 0, 0.9, 8, 0, 0, 0).pop();
  maruB.color(C.bone).sph(0.28, 0.32, 0.12, -0.38, 1.5, 1.02, 10).sph(0.28, 0.32, 0.12, 0.38, 1.5, 1.02, 10);
  maruB.color(C.ink).sph(0.13, 0.17, 0.06, -0.36, 1.48, 1.12, 8).sph(0.13, 0.17, 0.06, 0.36, 1.48, 1.12, 8);
  maruB.color(C.violet).box(1.2, 0.5, 0.5, 0, 2.15, 0.05).color(C.yellow).box(0.5, 0.3, 0.1, 0, 2.2, 0.3);
  maruB.pop();
  var maru = maruB;
  var MARU = [11.5 - gm(2.6), -60];   // delante del mostrador de la taquilla
  // Público de pie delante de cada escenario, repartido en GRUPOS mallas que botan a destiempo.
  var publico = []; for (var g = 0; g < GRUPOS; g++) publico.push(Builder(1));
  var gente = [];
  function addCrowd(a0, a1, bc, bw, n, libre) {
    for (var i = 0, intentos = 0; i < n && intentos < n * 6; intentos++) {
      var a = a0 + rnd() * (a1 - a0), b = bc - bw + rnd() * bw * 2;
      if (!far(a, b, libre, 0) || !far(a, b, gente, 0.72)) continue;
      gente.push({ a: a, b: b, r: 0 });
      // El ancla (−1000 − a, b) dice al shader dónde está esta persona: así salta entera cuando el personaje pasa cerca.
      publico[i % GRUPOS].ancla([-1000 - a, b]).push(frame(a, b, 180 + (rnd() - 0.5) * 30, 0)); persona(publico[i % GRUPOS], tipo(true), 6); publico[i % GRUPOS].pop().ancla(null);
      i++;
    }
  }
  addCrowd(13.5, 18.6, 0, 13, 120, [{ a: 9.5, b: 0, r: gm(6) }]);
  addCrowd(16.5, 20.8, 120, 10, 55, [{ a: 15, b: 120, r: gm(3) }]);
  addCrowd(16.5, 20.8, -120, 10, 55, [{ a: 15, b: -120, r: gm(3) }]);

  // Grupos sentados en el césped, sobre una manta (quietos).
  var SB2 = Builder(1), MANTAS = [C.pink, C.yellow, C.mint, C.orange, C.blue, C.violet];
  [-60, 60, 180].forEach(function (b) {
    for (var k = 0, intentos = 0; k < 6 && intentos < 200; intentos++) {
      var a = 15 + rnd() * 34, bb = b + (rnd() * 2 - 1) * 14;
      if (!far(a, bb, SOLID, 4) || !far(a, bb, ARBOLES, 3.5)) continue;
      SB2.push(frame(a, bb, rnd() * 360, 0)).color(MANTAS[(k + Math.floor(rnd() * 6)) % 6]).box(3.4, 0.08, 2.6, 0, 0, 0);
      var n = 2 + Math.floor(rnd() * 3);
      for (var j = 0; j < n; j++) {
        var an = j / n * Math.PI * 2 + rnd();
        SB2.push(mul(T(Math.cos(an) * 1.2, 0.05, Math.sin(an) * 0.9), RY(Math.atan2(-Math.cos(an), -Math.sin(an)))));   // mirando al centro de la manta
        persona(SB2, tipo(false), 6, true); SB2.pop();
      }
      SB2.pop(); ARBOLES.push({ a: a, b: bb, r: gm(2.5), tronco: 1.7 }); k++;   // no se pisa a quien está sentado
    }
  });
  var sentados = SB2;

  // Paseantes, a paso de persona (1–1,6 m/s). Solo por sitios libres: 12 dan vueltas a la plaza (entre el poste y las farolas)
  // y 14 van y vuelven por los caminos que salen de ella, hasta donde empieza el público o la caseta.
  // Mismo número de rnd() que antes: así el resto (pelotas, DJ, bailarines) no cambia de sitio.
  var CAMINOS = [[0, 8.5, 12.6], [120, 8.5, 15.2], [-120, 8.5, 15.2], [60, 6.5, 9.6], [-60, 6.5, 9.3], [180, 6.5, 12.2]];
  var strollers = []; for (var i = 0; i < 26; i++) {
    var r1 = rnd(), r2 = rnd(), d = rnd() < 0.5 ? 1 : -1, v = 1 + rnd() * 0.6, ph = rnd() * 6, m = crowdM[i % crowdM.length];
    if (i < 12) { var a = 4.6 + r1 * 2.6; strollers.push({ corro: true, a: a, b: r2 * 360, d: d, w: v / (R * Math.sin(a * D2R)) / D2R, m: m, ph: ph }); }
    else { var cm = CAMINOS[(i - 12) % CAMINOS.length]; strollers.push({ corro: false, b: cm[0] + d * 0.8 / (R * Math.sin(cm[1] * D2R)) / D2R,   // 80 cm a un lado del centro del camino
        a0: cm[1], a1: cm[2], v: v / R / D2R, fase: r1 * 2, m: m, ph: ph }); }
  }
  var STAGES = [{ f: frame(21, 0, 0, 0), y: 11.2, xs: [-6, -2, 2, 6], cols: [C.pink, C.orange, C.pink, C.yellow] }, { f: frame(24, 120, 0, 0), y: 8, xs: [-3, 3], cols: [C.blue, C.mint] }, { f: frame(24, -120, 0, 0), y: 8, xs: [-3, 3], cols: [C.yellow, C.orange] }];
  var PLIGHTS = [[19, 0, 7, SEC[0].light], [21, 120, 5, SEC[1].light], [21, -120, 5, SEC[2].light], [6, 180, 5, [1, 0.82, 0.3]]];
  var beamB = Builder(); beamB.outline(false).color(C.bone, 1).cyl(0.3, 5, 55, 14, 0, 0, 0, false); var beamM = beamB;
  var shB = Builder(); shB.outline(false).color(C.ink).cyl(0.42, 0.42, 0.05, 18, 0, 0, 0); var shadowM = shB;
  // Carpa secreta: la DJ tras la cabina (mirando a la puerta) y gente bailando de cara a ella, en dos grupos que botan a destiempo.
  // Va al final para no cambiar dónde cae el resto del público.
  var dj = Builder(1), baile = [Builder(1), Builder(1)];
  dj.push(sobre(CARPA.a, CARPA.b, 0, -5.3, 0, 0)); persona(dj, tipo(true), 6); dj.pop();
  [[-2.2, -1.4], [1.8, -1.6], [-0.5, -0.2], [2.7, 0.4], [-2.9, 1], [0.9, 1.3], [-1.3, 2.6], [2.1, 2.8]].forEach(function (q, i) {
    baile[i % 2].push(mul(sobre(CARPA.a, CARPA.b, q[0], q[1], 0, 0), RY(Math.PI + (rnd() - 0.5) * 0.8))); persona(baile[i % 2], tipo(true), 6); baile[i % 2].pop();
  });
  return { clouds, sunM, moonM, legM, armM, hero, crowdM, maru, MARU, publico, sentados, strollers, STAGES, PLIGHTS, beamM, shadowM, dj, baile };
}

Isla.personajes = { construyePersonajes, artista, aspecto, GRUPOS, CUERPO };
})();
