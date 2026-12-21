// Personajes, público, nubes, astros y haces de luz.
(function () {
'use strict';

const { T, RZ, mul, frame, up } = Isla.mate;
const { Builder } = Isla.constructor;
const { C } = Isla.paleta;
const { SEC, far, rnd } = Isla.recinto;

function construyePersonajes() {
  var CL = Builder(); for (var i = 0; i < 12; i++) { var a = 18 + rnd() * 60, b = rnd() * 360; CL.push(frame(a, b, rnd() * 360, 14 + rnd() * 8)); var n = 3 + Math.floor(rnd() * 3); for (var k = 0; k < n; k++) CL.color(C.bone, 0.35).sph(2.2 + rnd() * 1.4, 1.5 + rnd(), 2, (k - n / 2) * 2.2, rnd() * 0.8, rnd() * 1.2, 12); CL.pop(); }
  var clouds = CL;
  var SB = Builder(); SB.color(C.yellow, 1).sph(9, 9, 9, 0, 0, 0, 20); var sunM = SB;
  var MB = Builder(); MB.color(C.bone, 1).sph(6, 6, 6, 0, 0, 0, 18).color(C.lilac, 1).sph(1.4, 1.4, 1.4, 2, 2, 5, 8).sph(1, 1, 1, -2.5, -1, 5.2, 8); var moonM = MB;
  function personB(body, head, hat) {
    var b = Builder();
    b.color(body).sph(0.62, 0.72, 0.55, 0, 1.45, 0, 14);
    b.color(head || C.skin).sph(0.62, 0.58, 0.6, 0, 2.55, 0, 14);
    if (hat) b.color(hat).sph(0.66, 0.36, 0.64, 0, 2.86, -0.02, 12).sph(0.18, 0.18, 0.18, 0, 3.22, -0.05, 8);
    b.color(C.ink).sph(0.07, 0.11, 0.05, -0.2, 2.6, 0.55, 6).sph(0.07, 0.11, 0.05, 0.2, 2.6, 0.55, 6);
    b.color(C.pink).sph(0.1, 0.06, 0.04, -0.34, 2.42, 0.5, 6).sph(0.1, 0.06, 0.04, 0.34, 2.42, 0.5, 6);
    return b;
  }
  var legB = Builder(); legB.color(C.ink).cyl(0.17, 0.15, 0.85, 8, 0, -0.85, 0).sph(0.22, 0.14, 0.3, 0, -0.88, 0.08, 8); var legM = legB;
  var armB = Builder(); armB.color(C.pink).cyl(0.14, 0.12, 0.75, 8, 0, -0.75, 0).color(C.skin).sph(0.17, 0.17, 0.17, 0, -0.8, 0, 8); var armM = armB;
  var hero = personB(C.pink, C.skin, C.violet);
  var crowdM = [[C.blue, C.yellow], [C.orange, C.pink], [C.green, C.violet], [C.violet, C.orange], [C.yellow, C.blue], [C.red, C.mint], [C.bone, C.ink], [C.mint, C.red]].map(function (c, i) { return personB(c[0], [C.skin, '#E8A57A', '#B9734A', '#7A4A2E'][i % 4], i % 3 === 2 ? null : c[1]); });
  var maruB = Builder();
  maruB.color(C.orange).sph(1.25, 1.1, 1.15, 0, 1.15, 0, 18);
  maruB.color(C.yellow).sph(0.8, 0.6, 0.4, 0, 0.95, 0.85, 12);
  maruB.push(mul(T(-0.65, 2.1, 0), RZ(0.35))).color(C.orange).cyl(0.42, 0, 0.9, 8, 0, 0, 0).pop().push(mul(T(0.65, 2.1, 0), RZ(-0.35))).color(C.orange).cyl(0.42, 0, 0.9, 8, 0, 0, 0).pop();
  maruB.color(C.bone).sph(0.28, 0.32, 0.12, -0.38, 1.5, 1.02, 10).sph(0.28, 0.32, 0.12, 0.38, 1.5, 1.02, 10);
  maruB.color(C.ink).sph(0.13, 0.17, 0.06, -0.36, 1.48, 1.12, 8).sph(0.13, 0.17, 0.06, 0.36, 1.48, 1.12, 8);
  maruB.color(C.violet).box(1.2, 0.5, 0.5, 0, 2.15, 0.05).color(C.yellow).box(0.5, 0.3, 0.1, 0, 2.2, 0.3);
  var maru = maruB;
  var MARU = [9.0, -60];
  var crowd = [];
  function addCrowd(a0, a1, bc, bw, n, gap) { for (var i = 0; i < n; i++) { var a = a0 + rnd() * (a1 - a0), b = bc - bw + rnd() * bw * 2; if (!far(a, b, gap, 0)) continue; crowd.push({ a: a, b: b, m: crowdM[Math.floor(rnd() * crowdM.length)], ph: rnd() * 6.28, sp: 6 + rnd() * 2, yaw: 180 + (rnd() - 0.5) * 30 }); } }
  addCrowd(14, 18.8, 0, 12, 46, [{ a: 9.5, b: 0, r: 4.2 }]);
  addCrowd(17.5, 20.5, 120, 9, 20, [{ a: 15, b: 120, r: 2.6 }]);
  addCrowd(17.5, 20.5, -120, 9, 20, [{ a: 15, b: -120, r: 2.6 }]);
  crowd = crowd.map(function (c) { c.M = frame(c.a, c.b, c.yaw, 0); return c; });
  var strollers = []; for (var i = 0; i < 12; i++) strollers.push({ a: 6 + rnd() * 24, b: rnd() * 360, d: rnd() < 0.5 ? 1 : -1, m: crowdM[i % crowdM.length], ph: rnd() * 6 });
  var STAGES = [{ f: frame(21, 0, 0, 0), y: 11.2, xs: [-6, -2, 2, 6], cols: [C.pink, C.orange, C.pink, C.yellow] }, { f: frame(24, 120, 0, 0), y: 8, xs: [-3, 3], cols: [C.blue, C.mint] }, { f: frame(24, -120, 0, 0), y: 8, xs: [-3, 3], cols: [C.yellow, C.orange] }];
  var PLIGHTS = [[19, 0, 7, SEC[0].light], [21, 120, 5, SEC[1].light], [21, -120, 5, SEC[2].light], [6, 180, 5, [1, 0.82, 0.3]]];
  var beamB = Builder(); beamB.outline(false).color(C.bone, 1).cyl(0.25, 3.4, 30, 14, 0, 0, 0, false); var beamM = beamB;
  var shB = Builder(); shB.outline(false).color(C.ink).cyl(0.9, 0.9, 0.05, 18, 0, 0, 0); var shadowM = shB;
  return { clouds, sunM, moonM, legM, armM, hero, crowdM, maru, MARU, crowd, strollers, STAGES, PLIGHTS, beamM, shadowM };
}

Isla.personajes = { construyePersonajes };
})();
