// Personajes, público, nubes, astros y haces de luz.
(function () {
'use strict';

const { R, D2R, gm, T, RY, RZ, mul, frame, up } = Isla.mate;
const { Builder } = Isla.constructor;
const { C } = Isla.paleta;
const { SEC, SOLID, far, rnd, ARBOLES } = Isla.recinto;

// Grupos de público que botan a la vez. Cada grupo es UNA malla: así 300 personas cuestan 8 dibujos y no 300.
const GRUPOS = 8;

function construyePersonajes() {
  var CL = Builder(); for (var i = 0; i < 16; i++) { var a = 18 + rnd() * 60, b = rnd() * 360; CL.push(frame(a, b, rnd() * 360, 24 + rnd() * 14)); var n = 3 + Math.floor(rnd() * 3); for (var k = 0; k < n; k++) CL.color(C.bone, 0.35).sph(3 + rnd() * 1.8, 2 + rnd() * 1.2, 2.6, (k - n / 2) * 3, rnd() * 1, rnd() * 1.5, 12); CL.pop(); }
  var clouds = CL;
  var SB = Builder(); SB.color(C.yellow, 1).sph(9, 9, 9, 0, 0, 0, 20); var sunM = SB;
  var MB = Builder(); MB.color(C.bone, 1).sph(6, 6, 6, 0, 0, 0, 18).color(C.lilac, 1).sph(1.4, 1.4, 1.4, 2, 2, 5, 8).sph(1, 1, 1, -2.5, -1, 5.2, 8); var moonM = MB;
  // Una persona dibujada en el constructor b (de pie: cuerpo flotando sobre las piernas, que van aparte).
  // seg: lados de las esferas. El protagonista usa más; el público, menos (se ve de lejos y son muchos).
  function persona(b, body, head, hat, seg, sentada) {
    var y = sentada ? -0.75 : 0;
    b.color(body).sph(0.62, sentada ? 0.6 : 0.72, 0.55, 0, 1.45 + y, 0, seg);
    b.color(head || C.skin).sph(0.62, 0.58, 0.6, 0, 2.55 + y, 0, seg);
    if (hat) b.color(hat).sph(0.66, 0.36, 0.64, 0, 2.86 + y, -0.02, seg).sph(0.18, 0.18, 0.18, 0, 3.22 + y, -0.05, 6);
    b.color(C.ink).sph(0.07, 0.11, 0.05, -0.2, 2.6 + y, 0.55, 4).sph(0.07, 0.11, 0.05, 0.2, 2.6 + y, 0.55, 4);
    b.color(C.pink).sph(0.1, 0.06, 0.04, -0.34, 2.42 + y, 0.5, 4).sph(0.1, 0.06, 0.04, 0.34, 2.42 + y, 0.5, 4);
    return b;
  }
  function personB(body, head, hat) { return persona(Builder(1), body, head, hat, 9); }
  var legB = Builder(); legB.color(C.ink).cyl(0.17, 0.15, 0.85, 8, 0, -0.85, 0).sph(0.22, 0.14, 0.3, 0, -0.88, 0.08, 8); var legM = legB;
  var armB = Builder(); armB.color(C.pink).cyl(0.14, 0.12, 0.75, 8, 0, -0.75, 0).color(C.skin).sph(0.17, 0.17, 0.17, 0, -0.8, 0, 8); var armM = armB;
  var hero = persona(Builder(), C.pink, C.skin, C.violet, 14);
  var ROPA = [[C.blue, C.yellow], [C.orange, C.pink], [C.green, C.violet], [C.violet, C.orange], [C.yellow, C.blue], [C.red, C.mint], [C.bone, C.ink], [C.mint, C.red]];
  var PIEL = [C.skin, '#E8A57A', '#B9734A', '#7A4A2E'];
  var crowdM = ROPA.map(function (c, i) { return personB(c[0], PIEL[i % 4], i % 3 === 2 ? null : c[1]); });
  var tipo = function () { var i = Math.floor(rnd() * ROPA.length); return [ROPA[i][0], PIEL[Math.floor(rnd() * 4)], rnd() < 0.3 ? null : ROPA[i][1]]; };
  var maruB = Builder();
  maruB.color(C.orange).sph(1.25, 1.1, 1.15, 0, 1.15, 0, 18);
  maruB.color(C.yellow).sph(0.8, 0.6, 0.4, 0, 0.95, 0.85, 12);
  maruB.push(mul(T(-0.65, 2.1, 0), RZ(0.35))).color(C.orange).cyl(0.42, 0, 0.9, 8, 0, 0, 0).pop().push(mul(T(0.65, 2.1, 0), RZ(-0.35))).color(C.orange).cyl(0.42, 0, 0.9, 8, 0, 0, 0).pop();
  maruB.color(C.bone).sph(0.28, 0.32, 0.12, -0.38, 1.5, 1.02, 10).sph(0.28, 0.32, 0.12, 0.38, 1.5, 1.02, 10);
  maruB.color(C.ink).sph(0.13, 0.17, 0.06, -0.36, 1.48, 1.12, 8).sph(0.13, 0.17, 0.06, 0.36, 1.48, 1.12, 8);
  maruB.color(C.violet).box(1.2, 0.5, 0.5, 0, 2.15, 0.05).color(C.yellow).box(0.5, 0.3, 0.1, 0, 2.2, 0.3);
  var maru = maruB;
  var MARU = [11.5 - gm(2.6), -60];   // delante del mostrador de la taquilla
  // Público de pie delante de cada escenario, repartido en GRUPOS mallas que botan a destiempo.
  var publico = []; for (var g = 0; g < GRUPOS; g++) publico.push(Builder(1));
  var gente = [];
  function addCrowd(a0, a1, bc, bw, n, libre) {
    for (var i = 0, intentos = 0; i < n && intentos < n * 6; intentos++) {
      var a = a0 + rnd() * (a1 - a0), b = bc - bw + rnd() * bw * 2;
      if (!far(a, b, libre, 0) || !far(a, b, gente, 0.9)) continue;
      gente.push({ a: a, b: b, r: 0 });
      var c = tipo(); publico[i % GRUPOS].push(frame(a, b, 180 + (rnd() - 0.5) * 30, 0.3)); persona(publico[i % GRUPOS], c[0], c[1], c[2], 9); publico[i % GRUPOS].pop();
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
        var an = j / n * Math.PI * 2 + rnd(), c = tipo();
        SB2.push(mul(T(Math.cos(an) * 1.2, 0.05, Math.sin(an) * 0.9), RY(Math.atan2(-Math.cos(an), -Math.sin(an)))));   // mirando al centro de la manta
        persona(SB2, c[0], c[1], c[2], 9, true); SB2.pop();
      }
      SB2.pop(); ARBOLES.push({ a: a, b: bb, r: gm(2.5) }); k++;
    }
  });
  var sentados = SB2;

  // Paseantes: dan vueltas a la plaza y por los caminos, a paso de persona (m/s, no grados por segundo).
  var strollers = []; for (var i = 0; i < 26; i++) { var a = 6 + rnd() * 30; strollers.push({ a: a, b: rnd() * 360, d: rnd() < 0.5 ? 1 : -1, w: (1 + rnd() * 0.6) / (R * Math.sin(a * D2R)) / D2R, m: crowdM[i % crowdM.length], ph: rnd() * 6 }); }
  var STAGES = [{ f: frame(21, 0, 0, 0), y: 11.2, xs: [-6, -2, 2, 6], cols: [C.pink, C.orange, C.pink, C.yellow] }, { f: frame(24, 120, 0, 0), y: 8, xs: [-3, 3], cols: [C.blue, C.mint] }, { f: frame(24, -120, 0, 0), y: 8, xs: [-3, 3], cols: [C.yellow, C.orange] }];
  var PLIGHTS = [[19, 0, 7, SEC[0].light], [21, 120, 5, SEC[1].light], [21, -120, 5, SEC[2].light], [6, 180, 5, [1, 0.82, 0.3]]];
  var beamB = Builder(); beamB.outline(false).color(C.bone, 1).cyl(0.3, 5, 55, 14, 0, 0, 0, false); var beamM = beamB;
  var shB = Builder(); shB.outline(false).color(C.ink).cyl(0.9, 0.9, 0.05, 18, 0, 0, 0); var shadowM = shB;
  return { clouds, sunM, moonM, legM, armM, hero, crowdM, maru, MARU, publico, sentados, strollers, STAGES, PLIGHTS, beamM, shadowM };
}

Isla.personajes = { construyePersonajes, GRUPOS };
})();
