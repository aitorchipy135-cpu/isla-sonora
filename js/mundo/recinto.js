// La explanada: todo lo que está quieto en el mundo.
// Coordenadas sobre el planeta: a = grados desde la plaza, b = dirección (0 Faro, 120 Ola, -120 Brisa).
(function () {
'use strict';

const { R, D2R, gm, V, T, RX, RY, RZ, mul, mulS, add, sub, dot, cross, norm, up, hex, frame, sobre, basis } = Isla.mate;
const { Builder } = Isla.constructor;
const { uvFor } = Isla.rotulos;
const { C } = Isla.paleta;

let seed = 7;
function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
function reiniciaAzar() { seed = 7; }

const SEC = [
  { id: 'faro', name: 'Escenario Faro', b: 0, c: C.pink, c2: C.orange, lab: 'ESCENARIO FARO', light: [1, 0.36, 0.64] },
  { id: 'ola', name: 'Escenario Ola', b: 120, c: C.blue, c2: C.mint, lab: 'ESCENARIO OLA', light: [0.2, 0.5, 1] },
  { id: 'brisa', name: 'Escenario Brisa', b: -120, c: C.yellow, c2: C.orange, lab: 'ESCENARIO BRISA', light: [1, 0.85, 0.25] }
];
function dB(b1, b2) { var d = ((b1 - b2) % 360 + 540) % 360 - 180; return Math.abs(d); }
function mixH(h1, h2, k) { var a = hex(h1), b = hex(h2); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
// r: radio en METROS (se pasa a grados abajo). ZONES: dónde sale «PULSA E». SOLID: lo que no se puede atravesar.
const ZONES = [
  { id: 'tq', name: 'Taquilla', act: 'Hablar con Maru', a: 9.5, b: -60, r: 6 },
  { id: 'info', name: 'Punto de info', act: 'Abrir la libreta', a: 10, b: 60, r: 6 },
  { id: 'main', name: 'Escenario Faro', act: 'Ver cartel', a: 15, b: 0, r: 9 },
  { id: 's2', name: 'Escenario Ola', act: 'Ver horarios', a: 18.5, b: 120, r: 8 },
  { id: 's3', name: 'Escenario Brisa', act: 'Ver horarios', a: 18.5, b: -120, r: 8 },
  { id: 'food', name: 'Comida', act: 'Pedir algo', a: 11, b: 180, r: 7 },
  { id: 'wheel', name: 'Mirador', act: 'Subir a la noria', a: 25, b: -60, r: 7 },
  { id: 'sec', name: 'Carpa secreta', act: 'Ver tu premio', a: 40, b: 60, r: 6 },   // dentro de la carpa
  { id: 'faro', name: 'El faro', act: 'Mirar el mar', a: 46, b: 22, r: 8 }
].map((z) => ({ ...z, r: gm(z.r) }));
const SOLID = [
  { a: 21, b: 0, r: 8.6 }, { a: 24, b: 120, r: 6.4 }, { a: 24, b: -120, r: 6.4 }, { a: 30, b: -60, r: 5 },
  { a: 11.5, b: -60, r: 3.2 }, { a: 12, b: 60, r: 2.4 }, { a: 14.5, b: 171, r: 3 }, { a: 14.5, b: 189, r: 3 }, { a: 40, b: 60, r: 7.4, carpa: true }
].map((s) => ({ ...s, r: gm(s.r) }));
// ¿Está (a, b) a más de m METROS de todo lo de la lista? (r de la lista, ya en grados)
// uv de las pantallas de escenario: el shader dibuja en ellas un ecualizador animado (ver pantalla() en shaders.js).
const PANTALLA = [2, 0, 3, 1];
function far(a, b, list, m) { var p = up(a, b), mg = gm(m || 0); for (var i = 0; i < list.length; i++) { var q = up(list[i].a, list[i].b); if (Math.acos(Math.min(1, dot(p, q))) / D2R < list[i].r + mg) return false; } return true; }
function secAt(a, b) { if (a < 10 || a > 56) return null; for (var i = 0; i < 3; i++) if (dB(b, SEC[i].b) < 42) return SEC[i]; return null; }

// ground: plaza neutra, lonas de color por zona, césped artificial entre zonas, playa y mar
function suelo(W) {
  (function () {
    // Filas finas (0,6°) hasta el mar, que es donde se anda y se mira; gruesas (3°) en la cara oculta del planeta.
    var seg = 240, filas = []; for (var g = 0; g < 66; g += 0.6) filas.push(g); for (var g2 = 66; g2 < 180; g2 += 3) filas.push(g2); filas.push(180);
    var sv = filas.length - 1;
    var pt = function (i, j) {
      var u = i / seg * Math.PI * 2, v = filas[j] * D2R; var n = [Math.sin(v) * Math.cos(u), Math.cos(v), Math.sin(v) * Math.sin(u)];
      var deg = v / D2R, bd = u / D2R, rr = R, c;
      if (deg > 64) { rr = R - 0.9; c = hex((Math.sin(u * 18 + v * 40) > 0.6) ? C.sea2 : C.sea); }
      else if (deg > 57) { c = hex(C.sand); rr = R - Math.max(0, deg - 62) / 2 * 0.6; }   // arena plana hasta 62° (palmeras y personaje pisan el mismo suelo) y rampa corta hasta el mar
      else if (deg < 9.5) { c = hex(Math.floor(deg / 1.6) % 2 ? C.plaza : C.plaza2); }
      else {
        var s = null; for (var k = 0; k < 3; k++) if (dB(bd, SEC[k].b) < 41) s = SEC[k];
        if (s) { var stripe = Math.floor(deg / 2.4) % 2; c = mixH(stripe ? s.c : s.c2, C.plaza, stripe ? 0.42 : 0.52); }
        else c = hex(Math.sin(u * 30) * Math.sin(v * 50) > 0.3 ? C.grass2 : C.grass);
      }
      return { p: mulS(n, rr), n: n, c: c };
    };
    for (var i = 0; i < seg; i++) for (var j = 0; j < sv; j++) {
      var q = [pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1)];
      var tri = function (a, b, c) { [a, b, c].forEach(function (k) { W.color(k.c); W.vtx(k.p, k.n, k.n); }); };
      if (j > 0) tri(q[0], q[1], q[2]);
      if (j < sv - 1) tri(q[0], q[2], q[3]);
    }
  })();
}

// Disco que sigue la curva del planeta (uno plano de 15 m se despegaba 27 cm por el borde): cara de arriba a «arriba» m
// del suelo y, si se pide «canto», un borde que baja hasta esa altura (dentro del suelo), para que se vea el escalón.
function discoCurvo(G, a, b, r, colr, arriba, canto) {
  var F = frame(a, b, 0, 0), c = up(a, b), X = [F[0], F[1], F[2]], Z = [F[8], F[9], F[10]];
  var seg = 28, anillos = Math.max(1, Math.ceil(r / 1.5));
  var dir = function (rho, th) { var t = add(mulS(X, Math.cos(th)), mulS(Z, Math.sin(th))), g = rho / R; return add(mulS(c, Math.cos(g)), mulS(t, Math.sin(g))); };
  var en = function (d, h) { return mulS(d, R + h); };
  G.color(colr);
  for (var i = 0; i < seg; i++) {
    var t0 = i / seg * Math.PI * 2, t1 = (i + 1) / seg * Math.PI * 2;
    for (var j = 0; j < anillos; j++) {
      var r0 = r * j / anillos, r1 = r * (j + 1) / anillos;
      var p = [dir(r0, t0), dir(r1, t0), dir(r1, t1), dir(r0, t1)];
      G.tri(en(p[0], arriba), en(p[1], arriba), en(p[2], arriba), p[1], p[0], p[1], p[2]);
      if (j > 0) G.tri(en(p[0], arriba), en(p[2], arriba), en(p[3], arriba), p[0], p[0], p[2], p[3]);   // en el centro, el anillo es un punto
    }
    if (canto == null) continue;
    var a0 = dir(r, t0), a1 = dir(r, t1), n = norm(add(mulS(X, Math.cos((t0 + t1) / 2)), mulS(Z, Math.sin((t0 + t1) / 2))));
    G.tri(en(a0, arriba), en(a0, canto), en(a1, canto), n, n, n, n); G.tri(en(a0, arriba), en(a1, canto), en(a1, arriba), n, n, n, n);   // tri() no se encadena
  }
}

// caminos que se tiñen del color de su zona
function caminos(W) {
  var G = Builder(); G.outline(false);
  function disc(a, b, r, colr) { discoCurvo(G, a, b, r, colr, 0.07, -0.25); }
  SEC.forEach(function (s) { for (var i = 0; i < 16; i++) { var t = i / 15, a = 8 + t * 9; disc(a, s.b, 1.4, mixH(C.plaza, s.c, Math.min(1, t * 1.15) * 0.85)); } });
  [-60, 60, 180].forEach(function (b) { for (var i = 0; i < 4; i++) disc(7 + i * 1.3, b, 1.2, hex(C.plaza2)); });
  disc(17, 0, 7.5, mixH(C.plaza, C.pink, 0.5)); disc(20.5, 120, 5, mixH(C.plaza, C.blue, 0.5)); disc(20.5, -120, 5, mixH(C.plaza, C.yellow, 0.5));
  return G;
}

// poste de direcciones en la plaza
function poste(W) {
  W.push(frame(3.4, 35, 0, 0)).color(C.ink).cyl(0.28, 0.28, 5, 8, 0, 0, 0);
  SEC.forEach(function (s, k) { var phi = (90 - (s.b - 35)) * D2R; W.push(mul(T(0, 2.4 + k * 0.95, 0), RY(phi))).color(s.c).box(3, 0.8, 0.25, 1.6, 0, 0).color(s.c).cyl(0.4, 0, 0.6, 4, 3.25, 0.1, 0).pop(); });
  W.color(C.yellow).sph(0.45, 0.45, 0.45, 0, 5.2, 0, 10).pop();
}

// arco de entrada a cada zona + torres de luz + banderolas
function kitDeZona(W) {
  var LAB2 = { faro: 'FARO', ola: 'OLA', brisa: 'BRISA' };
  SEC.forEach(function (s) {
    W.push(frame(10.4, s.b, 0, 0));
    [-1, 1].forEach(function (sd) {
      W.color(s.c).box(1.3, 6.5, 1.3, sd * 4.2, 0, 0);
      W.color(s.c2).box(1.7, 0.6, 1.7, sd * 4.2, 6.5, 0);
      W.color(C.bone).box(4.2, 1.1, 0.3, sd * 4.2, 5.2, 0.8, uvFor(LAB2[s.id], 4.2, 1.1));
      W.color(s.c, 1).sph(0.6, 0.6, 0.6, sd * 4.2, 7.6, 0, 10);
    });
    W.pop();
    [-1, 1].forEach(function (sd) {
      W.push(frame(14, s.b + sd * 14, 0, 0));
      W.color(C.bone).cyl(0.14, 0.14, 7, 6, 0, 0, 0).color(s.c).box(0.12, 3.6, 1.3, 0, 3.2, 0.7).color(s.c2).box(0.13, 0.8, 1.3, 0, 3.2, 0.7);
      W.pop();
      W.push(frame(24, s.b + sd * 25, 0, 0));
      W.color(C.ink).box(1, 12, 1, 0, 0, 0).color(s.c2).box(2.6, 1.2, 1.4, 0, 12, 0).color(s.c, 1).box(2.2, 0.8, 0.2, 0, 12.2, 0.75);
      W.pop();
    });
  });
}

// ---- Montaje de escenario (fase 4): truss, focos y equipo. Sin rnd(): no cambia dónde cae lo demás. ----
// Las piezas finas van sin chaflán (detalle 1): de cerca no se nota y ahorra tres cuartas partes de los triángulos.
// Torre de truss: cuatro tubos y diagonales en zigzag por las cuatro caras, como las de aluminio de verdad.
function torre(W, x, z, y0, alto, lado, col) {
  var h = lado / 2, t = 0.12, n = Math.max(2, Math.round(alto / lado)), paso = alto / n, L = Math.hypot(lado, paso), an = Math.atan2(lado, paso);
  W.detalle(1).color(col);
  [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (c) { W.box(t, alto, t, x + c[0] * h, y0, z + c[1] * h); });
  for (var i = 0; i < n; i++) {
    var yc = y0 + (i + 0.5) * paso, s = i % 2 ? 1 : -1;
    [-1, 1].forEach(function (f) {
      W.push(mul(T(x, yc, z + f * h), RZ(s * an))).box(0.07, L, 0.07, 0, -L / 2, 0).pop();
      W.push(mul(T(x + f * h, yc, z), RX(s * an))).box(0.07, L, 0.07, 0, -L / 2, 0).pop();
    });
  }
  W.detalle();
}
// Viga de truss horizontal (a lo largo de x), con su centro a la altura y.
function viga(W, x0, x1, y, z, lado, col) {
  var h = lado / 2, t = 0.12, largo = x1 - x0, n = Math.max(2, Math.round(largo / lado)), paso = largo / n, L = Math.hypot(lado, paso), an = Math.atan2(lado, paso);
  W.detalle(1).color(col);
  [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (c) { W.box(largo, t, t, (x0 + x1) / 2, y + c[0] * h - t / 2, z + c[1] * h); });
  for (var i = 0; i < n; i++) {
    var xc = x0 + (i + 0.5) * paso, s = i % 2 ? 1 : -1;
    [-1, 1].forEach(function (f) {
      W.push(mul(T(xc, y, z + f * h), RZ(s * an))).box(L, 0.07, 0.07, 0, -0.035, 0).pop();
      W.push(mul(T(xc, y + f * h, z), RY(s * an))).box(L, 0.07, 0.07, 0, -0.035, 0).pop();
    });
  }
  W.detalle();
}
// Foco colgado: horquilla, cuerpo tinta y cristal del color de la zona (brilla de noche). rx inclina el haz; ry lo gira.
function foco(W, x, y, z, ry, rx, col) {
  W.push(mul(T(x, y, z), mul(RY(ry), RX(rx))));
  W.color(C.ink).box(0.06, 0.4, 0.06, 0, -0.4, 0).box(0.6, 0.06, 0.06, 0, -0.4, 0)
    .cyl(0.26, 0.2, 0.7, 10, 0, -1.05, 0).color(col, 1).cyl(0.21, 0.21, 0.05, 10, 0, -1.08, 0);
  W.pop();
}
// Lo que hay encima de cada escenario, desde su centro: batería en tarima (zb), amplis a los lados y dos monitores delante (zf).
// y0: altura de la tarima; ancho: dónde van los amplis (x = ±ancho/2); c, c2: colores del escenario.
function equipo(W, y0, zf, zb, ancho, c, c2) {
  W.color(C.ink).box(3.4, 0.35, 2.4, 0, y0, zb);
  var yb = y0 + 0.35;
  W.push(mul(T(0, yb + 0.42, zb + 0.5), RX(Math.PI / 2))).color(C.ink).cyl(0.42, 0.42, 0.5, 16, 0, -0.25, 0).color(c).cyl(0.36, 0.36, 0.54, 16, 0, -0.27, 0).pop();   // bombo
  [-1, 1].forEach(function (l) {
    W.push(mul(T(l * 0.28, yb + 0.92, zb + 0.4), RX(0.35))).color(C.bone).cyl(0.17, 0.17, 0.2, 12, 0, 0, 0).color(C.ink).cyl(0.18, 0.18, 0.04, 12, 0, 0.2, 0).pop();   // toms
    W.color(C.ink).cyl(0.025, 0.025, 1.25, 6, l * 1.05, yb, zb + 0.2).push(mul(T(l * 1.05, yb + 1.25, zb + 0.2), RZ(l * 0.2))).color(C.yellow).cyl(0.34, 0.3, 0.03, 14, 0, 0, 0).pop();   // platillos
  });
  W.color(C.ink).cyl(0.025, 0.025, 0.55, 6, 0.65, yb, zb + 0.75).color(C.bone).cyl(0.2, 0.2, 0.14, 12, 0.65, yb + 0.55, zb + 0.75);   // caja
  W.color(C.ink).cyl(0.2, 0.18, 0.5, 10, 0, yb, zb - 0.55);   // taburete
  [-1, 1].forEach(function (l) {   // amplis: dos cajas, rejilla gris y una franja del color del escenario
    var x = l * ancho / 2, z = zb - 0.2;
    W.color(C.ink).box(1.4, 1, 0.8, x, y0, z).box(1.4, 1, 0.8, x, y0 + 1, z).box(1.5, 0.12, 0.85, x, y0 + 2, z);
    W.color(C.gray).box(1.2, 0.8, 0.04, x, y0 + 0.1, z + 0.4).box(1.2, 0.8, 0.04, x, y0 + 1.1, z + 0.4);
    W.color(l > 0 ? c : c2).box(1.2, 0.12, 0.05, x, y0 + 1.85, z + 0.4);
    W.push(mul(T(l * 1.5, y0, zf), RX(-0.45))).color(C.ink).box(1, 0.5, 0.6, 0, -0.2, 0).color(C.gray).box(0.8, 0.04, 0.4, 0, 0.3, 0).pop();   // monitor
  });
}
// Escalera de servicio en un lateral: peldaños que suben hasta la tarima (dir: +1 a la derecha, −1 a la izquierda).
function escalera(W, x, z, alto, dir) {
  var n = Math.max(3, Math.round(alto / 0.3));
  for (var i = 0; i < n; i++) W.color(i % 2 ? C.ink : C.gray).box(0.4, alto * (i + 1) / n + 0.6, 1.4, x + dir * (n - 1 - i) * 0.4, -0.6, z);
  W.color(C.bone).box(0.08, 1, 0.08, x + dir * (n - 1) * 0.4, alto, z + 0.7).box(0.08, 1, 0.08, x, alto + 0.1, z + 0.7);
}

// ESCENARIO FARO (principal)
function escenarioFaro(W) {
  W.push(frame(21, 0, 0, 0));
  W.color(C.orange).box(18, 1.8, 9, 0, -0.7, 0);   // todo lo ancho baja hasta dentro del suelo: bajo 18 m el planeta se curva
  W.color(C.pink).box(18, 11, 1, 0, 1.1, -4);
  W.color(C.yellow, 1).box(11, 5.6, 0.4, 0, 3.2, -3.4, PANTALLA);
  W.color(C.ink).box(11.8, 0.4, 0.5, 0, 2.9, -3.5);
  [[-9.4, 4], [9.4, 4], [-9.4, -4.6], [9.4, -4.6]].forEach(function (p) { torre(W, p[0], p[1], -0.9, 12.6, 0.9, C.bone); });   // cuatro torres de truss
  viga(W, -8.95, 8.95, 10.6, 4, 0.6, C.bone);   // viga de luces delante
  [-7, -4.2, -1.4, 1.4, 4.2, 7].forEach(function (x, i) { foco(W, x, 10.3, 4, 0, 0.55, i % 2 ? C.orange : C.pink); });
  equipo(W, 1.1, 3.7, -1.9, 12, C.pink, C.orange);
  W.color(C.ink).cyl(0.03, 0.03, 1.5, 6, 4, 1.1, 2).color(C.gray).sph(0.06, 0.06, 0.06, 4, 2.62, 2.05, 8);   // pie de micro para los coros
  W.push(mul(T(-4.2, 1.1, 0.4), RY(0.25)));   // teclado en su pie de tijera
  [-1, 1].forEach(function (l) { W.push(RZ(l * 0.55)).color(C.ink).box(0.06, 1.05, 0.06, 0, 0, -0.15).box(0.06, 1.05, 0.06, 0, 0, 0.15).pop(); });
  W.color(C.ink).box(1.4, 0.1, 0.45, 0, 0.86, 0).color(C.bone).box(1.3, 0.04, 0.22, 0, 0.96, 0.08);
  W.pop();
  escalera(W, -10.4, -2.2, 1.1, -1);
  W.color(C.bone).box(20, 1, 9.6, 0, 11.7, -0.3);
  W.color(C.pink).box(0.5, 2.2, 0.5, -6, 12.6, -2).box(0.5, 2.2, 0.5, 6, 12.6, -2);
  W.color(C.yellow).box(15, 2.6, 0.6, 0, 14.4, -2, uvFor('ISLA SONORA', 15, 2.6));
  W.color(C.bone).box(12, 1.7, 0.4, 0, 9.4, -3.3, uvFor('ESCENARIO FARO', 12, 1.7));
  for (var i = 0; i < 9; i++) W.color(i % 2 ? C.pink : C.orange, 1).sph(0.38, 0.38, 0.38, -8 + i * 2, 11.4, 4.7, 8);
  [-1, 1].forEach(function (s) { W.color(C.ink).box(2.6, 5.9, 2.4, s * 11.6, -0.9, 2); W.push(mul(T(s * 11.6, 1.4, 3.21), RX(Math.PI / 2))).color(C.pink).cyl(0.8, 0.8, 0.12, 16, 0, 0, 0).pop(); W.push(mul(T(s * 11.6, 3.6, 3.21), RX(Math.PI / 2))).color(C.pink).cyl(0.55, 0.55, 0.12, 16, 0, 0, 0).pop(); });
  W.pop();
  W.push(frame(19.2, 0, 0, 0)); W.color(C.bone).box(16, 1.3, 0.3, 0, -0.4, 0); for (var i = -4; i <= 4; i++) W.color(C.bone).box(0.25, 1.5, 0.4, i * 2, -0.4, 0); W.pop();
}

// ESCENARIO OLA (secundario): lona tensada
function escenarioOla(W) {
  W.push(frame(24, 120, 0, 0));
  W.color(C.blue).cyl(6.5, 6.5, 1.5, 24, 0, -0.5, 0);
  for (var i = 0; i < 6; i++) { var an = i / 6 * Math.PI * 2 + 0.3; W.color(C.bone).box(0.5, 7.4, 0.5, Math.cos(an) * 5.8, 0.9, Math.sin(an) * 5.8); }
  W.color(C.mint).cyl(7.8, 0, 3.6, 12, 0, 8.3, 0).color(C.bone).cyl(7.9, 7.9, 0.5, 12, 0, 7.9, 0);
  W.color(C.mint, 1).box(6.5, 3.6, 0.4, 0, 2.6, -3, PANTALLA);
  for (var i = 0; i < 6; i++) { var af = i / 6 * Math.PI * 2; foco(W, Math.cos(af) * 4.6, 7.7, Math.sin(af) * 4.6, -af - Math.PI / 2, 0.75, i % 2 ? C.mint : C.blue); }   // focos bajo la lona, hacia el centro (ninguno delante del rótulo)
  equipo(W, 1, 3.4, -1.3, 7, C.blue, C.mint);
  W.color(C.bone).box(9, 1.4, 0.4, 0, 6.4, 5.8, uvFor('ESCENARIO OLA', 9, 1.4));
  W.pop();
}

// ESCENARIO BRISA (secundario): concha de arcos
function escenarioBrisa(W) {
  W.push(frame(24, -120, 0, 0));
  W.color(C.yellow).box(13, 1.5, 8, 0, -0.5, 0);
  [[7.2, C.yellow], [6.1, C.orange], [5, C.yellow]].forEach(function (r, k) { var n = 14, L = r[0] * Math.PI / n + 0.15; for (var i = 0; i < n; i++) { var an = (i + 0.5) / n * Math.PI; W.push(mul(T(Math.cos(an) * r[0], 1 + Math.sin(an) * r[0], -2.4 + k * 1.1), RZ(an + Math.PI / 2))).color(r[1]).box(L, 0.8, 0.9, 0, -0.4, 0).pop(); } });
  W.color(C.yellow, 1).box(6.5, 3.4, 0.4, 0, 1.1, -3.4, PANTALLA);
  [55, 80, 100, 125].forEach(function (g, i) { var an = g * D2R; foco(W, Math.cos(an) * 4.3, 1 + Math.sin(an) * 4.3, -0.2, 0, 0.5, i % 2 ? C.orange : C.yellow); });   // colgados del arco de delante
  equipo(W, 1, 3.3, -1.9, 8.4, C.yellow, C.orange);
  escalera(W, 6.9, -2.6, 1, 1);
  W.color(C.bone).box(9.4, 1.4, 0.4, 0, 8.6, -2.4, uvFor('ESCENARIO BRISA', 9.4, 1.4));
  W.pop();
}

// NORIA (zona común, al fondo)
function noria(W) {
  W.push(WHEEL);
  [-1, 1].forEach(function (s) { W.push(mul(T(s * 3.2, 0, 1.3), RZ(s * 0.24))).color(C.violet).box(0.8, 13, 0.8, 0, -0.5, 0).pop(); W.push(mul(T(s * 3.2, 0, -1.3), RZ(s * 0.24))).color(C.violet).box(0.8, 13, 0.8, 0, -0.5, 0).pop(); });
  W.color(C.bone).box(4.5, 1.6, 2.4, 6, 0, 3.2, uvFor('MIRADOR', 4.5, 1.6));
  W.pop();
  var RB = Builder();
  RB.color(C.violet).torus(8.4, 0.38, 48, 8);
  RB.push(T(0, 0, 0.9)).color(C.violet).torus(8.4, 0.25, 48, 6).pop();
  for (var i = 0; i < 8; i++) RB.push(RZ(i / 8 * Math.PI)).color(C.bone).box(16.6, 0.3, 0.3, 0, -0.15, 0.4).pop();
  RB.push(RX(Math.PI / 2)).color(C.yellow).cyl(1, 1, 2.4, 16, 0, -1.6, 0).pop();
  // Cabinas: barquillas abiertas, sin techo, colgadas de un arco delante de la rueda (hacia la plaza):
  // así se ve quién va dentro y los radios no las atraviesan. CABINA.z: lo que sobresalen; CABINA.suelo: dónde se pisa.
  var z0 = CABINA.z, CB = [];
  [C.pink, C.blue, C.green, C.orange, C.pink, C.blue, C.green, C.yellow].forEach(function (c) {
    var b = Builder();
    b.color(C.ink).box(0.18, 0.18, z0, 0, -0.09, z0 / 2).box(0.15, 0.7, 0.15, 0, -0.65, z0);   // eje y colgador
    b.color(c).box(2.4, 0.2, 0.2, 0, -0.75, z0);                                               // arco: travesaño y dos brazos
    [-1, 1].forEach(function (sx) { b.color(c).box(0.16, 1.25, 0.16, sx * 1.12, -1.95, z0); });
    b.color(c).box(2.2, 0.12, 1.6, 0, -2.9, z0)                                                 // suelo
      .box(2.2, 0.95, 0.12, 0, -2.9, z0 - 0.74).box(2.2, 0.95, 0.12, 0, -2.9, z0 + 0.74)       // paredes bajas
      .box(0.12, 0.95, 1.6, -1.04, -2.9, z0).box(0.12, 0.95, 1.6, 1.04, -2.9, z0);
    b.color(C.bone).box(2.34, 0.14, 0.16, 0, -1.97, z0 - 0.78).box(2.34, 0.14, 0.16, 0, -1.97, z0 + 0.78)   // barandilla
      .box(0.16, 0.14, 1.72, -1.1, -1.97, z0).box(0.16, 0.14, 1.72, 1.1, -1.97, z0);
    CB.push(b);
  });
  return { rotor: RB, cabinas: CB };
}

// ---- Piezas de servicios (fase 4): siempre arena, violeta, hueso y tinta. Sin rnd(). ----
// Pizarra de caballete con renglones de tiza (no se lee: es un dibujo, el texto de verdad va en los paneles).
function pizarra(W, x, z, giro) {
  W.detalle(1);
  W.push(mul(T(x, 0, z), RY(giro)));
  [-1, 1].forEach(function (l) { W.push(mul(T(0, 0, l * 0.28), RX(-l * 0.22))).color(C.bone).box(0.9, 1.45, 0.06, 0, 0, 0).color(C.ink).box(0.76, 1.05, 0.07, 0, 0.3, 0);
    for (var i = 0; i < 4; i++) W.color(C.bone).box(i % 2 ? 0.4 : 0.55, 0.05, 0.08, i % 2 ? -0.1 : 0, 1.15 - i * 0.22, 0);
    W.pop(); });
  W.pop();
  W.detalle();
}
// Taburete de barra.
function taburete(W, x, z) { W.detalle(1).color(C.ink).cyl(0.05, 0.05, 0.75, 6, x, 0, z).cyl(0.22, 0.22, 0.04, 8, x, 0.04, z).color(C.violet).cyl(0.24, 0.22, 0.1, 10, x, 0.75, z).detalle(); }
// Papelera: cubo violeta con tapa hueso.
function papelera(W, a, b) { W.detalle(1).push(frame(a, b, 0, 0)).color(C.violet).cyl(0.32, 0.28, 0.85, 10, 0, 0, 0).color(C.bone).cyl(0.36, 0.36, 0.1, 10, 0, 0.85, 0).color(C.ink).cyl(0.14, 0.14, 0.03, 8, 0, 0.95, 0).pop().detalle(); }
// Banderines en zigzag (rombos) a lo largo de x, alternando hueso y violeta.
function banderines(W, x0, x1, y, z, n) { W.detalle(1); for (var i = 0; i < n; i++) W.push(mul(T(x0 + (x1 - x0) * (i + 0.5) / n, y, z), RZ(Math.PI / 4))).color(i % 2 ? C.violet : C.bone).box(0.26, 0.26, 0.04, 0, -0.13, 0).pop(); W.detalle(); }

// TAQUILLA (zona común)
function taquilla(W) {
  W.push(frame(11.5, -60, 0, 0));
  W.color(C.plaza).box(5.4, 3.6, 3.4, 0, 0, 0);
  W.color(C.ink).box(3.6, 1.6, 0.1, 0, 1.4, 1.7);
  W.color(C.bone).box(4.6, 0.3, 0.8, 0, 1.25, 1.9);
  for (var i = 0; i < 6; i++) W.push(mul(T(-2.75 + 0.46 + i * 0.92, 3.3, 2.1), RX(0.42))).color(i % 2 ? C.bone : C.violet).box(0.92, 0.18, 2, 0, 0, 0).pop();
  W.color(C.violet).box(5.8, 0.5, 3.8, 0, 3.6, 0);
  W.color(C.bone).box(5, 1.3, 0.3, 0, 4.1, 1.2, uvFor('TAQUILLA', 5, 1.3));
  banderines(W, -2.75, 2.75, 2.85, 3.0, 12);                                  // flecos del toldo
  W.color(C.ink).box(3.4, 0.08, 0.05, 0, 2.05, 1.76).box(0.06, 1.4, 0.05, -0.6, 1.4, 1.76).box(0.06, 1.4, 0.05, 0.6, 1.4, 1.76);   // marco de la ventanilla en tres huecos
  W.color(C.bone).box(0.1, 2.3, 1.2, 2.72, 0, 0.3).color(C.violet).box(0.08, 2.1, 1, 2.75, 0, 0.3).color(C.bone).sph(0.07, 0.07, 0.07, 2.8, 1.05, 0.65, 6);   // puerta lateral
  W.color(C.gray).box(1.2, 0.6, 0.9, 1.6, 4.1, -1).color(C.ink).box(1, 0.05, 0.7, 1.6, 4.7, -1);   // máquina del aire en el tejado
  W.color(C.ink).cyl(0.05, 0.05, 2.6, 6, -2.5, 4.1, -1.4).color(C.violet).box(0.05, 0.7, 1.1, -2.5, 5.9, -0.85);   // banderola
  pizarra(W, -3.7, 2.2, 0.5);
  W.pop();
}

// INFO
function info(W) {
  W.push(frame(12, 60, 0, 0));
  W.color(C.violet).cyl(1.9, 1.9, 3.6, 20, 0, 0, 0);
  W.color(C.bone).cyl(2.05, 2.05, 0.5, 20, 0, 2.2, 0);
  W.color(C.plaza).sph(2.1, 1.4, 2.1, 0, 3.6, 0, 18);
  W.color(C.bone).box(3.2, 1.2, 0.3, 0, 5.3, 0.2, uvFor('INFO', 3.2, 1.2));
  W.color(C.ink).box(0.25, 0.7, 0.25, 0, 4.7, 0.2);
  W.color(C.ink).box(1.7, 1, 0.3, 0, 1.15, 1.75).color(C.bone).box(2.2, 0.12, 0.6, 0, 1.1, 2.05).box(2.1, 1.1, 0.1, 0, 0, 2.3);   // ventanilla y mostrador
  // Revistero: tres baldas inclinadas con folletos
  W.push(mul(T(2.5, 0, 1.3), RY(-0.5))).color(C.ink).box(0.08, 1.5, 0.08, -0.45, 0, 0).box(0.08, 1.5, 0.08, 0.45, 0, 0);
  for (var i = 0; i < 3; i++) W.push(mul(T(0, 0.45 + i * 0.4, 0.05), RX(-0.35))).color(C.ink).box(0.95, 0.04, 0.3, 0, 0, 0).color([C.bone, C.violet, C.sand][i]).box(0.22, 0.3, 0.03, -0.25, 0.04, 0.02).box(0.22, 0.3, 0.03, 0.05, 0.04, 0.02).box(0.22, 0.3, 0.03, 0.33, 0.04, 0.02).pop();
  W.pop();
  // Mapa del recinto en un atril: la misma rueda de colores que el panel del mapa (el color es el sitio)
  W.push(mul(T(-2.9, 0, 1.4), RY(0.45)));
  W.color(C.ink).box(0.1, 1.2, 0.1, -0.7, 0, 0).box(0.1, 1.2, 0.1, 0.7, 0, 0);
  W.push(mul(T(0, 1.1, 0), RX(-0.25))).color(C.bone).box(1.8, 1.8, 0.12, 0, 0, 0);
  var cuna = [[0, 42, C.pink], [42, 78, C.grass], [78, 162, C.blue], [162, 198, C.grass], [198, 282, C.yellow], [282, 318, C.grass], [318, 360, C.pink]], cero = [0, 0, 0];
  cuna.forEach(function (q) {
    for (var g = q[0]; g < q[1]; g += 6) {
      var a0 = g * D2R, a1 = Math.min(g + 6, q[1]) * D2R, p = function (an, r) { return [Math.sin(an) * r, 0.9 + Math.cos(an) * r, 0.07]; };
      W.color(q[2]).tri([0, 0.9, 0.07], p(a0, 0.72), p(a1, 0.72), [0, 0, 1], cero, cero, cero);
    }
  });
  W.color(C.plaza).push(mul(T(0, 0.9, 0.07), RX(Math.PI / 2))).cyl(0.3, 0.3, 0.02, 14, 0, 0, 0).pop();
  W.color(C.ink).push(mul(T(0, 0.9, 0.07), RX(Math.PI / 2))).cyl(0.09, 0.09, 0.04, 8, 0, 0, 0).pop();   // «estás aquí»: la plaza, en el centro
  W.pop(); W.pop();
  W.pop();
}

// COMIDA (zona común)
function comida(W) {
  [[14.5, 171, C.violet, 'COMIDA'], [14.5, 189, C.plaza, 'ZUMOS']].forEach(function (t) {
    W.push(frame(t[0], t[1], 0, 0));
    W.color(t[2]).box(6, 3.4, 3, 0, 0.7, 0).box(2.4, 2.4, 3, 4.1, 0.7, 0);
    W.color(C.bone).box(4, 1.3, 0.1, -0.3, 2, 1.5);
    W.color(C.mint).box(1.6, 1, 0.1, 4.3, 1.9, 1.5);
    for (var i = 0; i < 5; i++) W.push(mul(T(-2.3 + i * 1, 3.6, 1.9), RX(0.5))).color(i % 2 ? C.bone : C.violet).box(1, 0.15, 1.4, 0, 0, 0).pop();
    [[-2, 1.4], [3.8, 1.4], [-2, -1.4], [3.8, -1.4]].forEach(function (w) { W.push(mul(T(w[0], 0.85, w[1] + (w[1] > 0 ? -0.2 : 0.2)), RX(Math.PI / 2))).color(C.ink).cyl(0.85, 0.85, 0.5, 14, 0, -0.25, 0).pop(); });
    W.color(C.bone).box(4.4, 1.2, 0.3, -0.3, 4.4, 0, uvFor(t[3], 4.4, 1.2));
    W.color(C.bone).box(4.2, 0.12, 0.5, -0.3, 1.95, 1.75);                    // repisa del mostrador
    banderines(W, -2.8, 2.2, 3.15, 2.5, 10);
    for (var i = 0; i < 6; i++) W.color(C.sand, 1).sph(0.1, 0.12, 0.1, -2.6 + i * 0.9, 3.42, 1.62, 6);   // bombillas bajo el toldo (brillan de noche)
    [-2, -0.6, 0.8].forEach(function (x) { taburete(W, x, 2.15); });
    pizarra(W, -3.9, 2, 0.4);
    if (t[3] === 'COMIDA') {   // en el techo de la cabina: un cucurucho de patatas gigante
      W.color(C.violet).cyl(0.42, 0.7, 1.2, 12, 4.1, 3.1, 0).color(C.bone).cyl(0.72, 0.72, 0.1, 12, 4.1, 4.3, 0);
      [[-0.3, 0.1, 0.2], [0, -0.2, -0.15], [0.25, 0.15, 0.1], [-0.1, 0.3, -0.2], [0.35, -0.2, 0.25], [-0.35, -0.25, -0.1]].forEach(function (f) { W.push(mul(T(4.1 + f[0], 4.3, f[1]), RZ(f[2]))).color(C.sand).box(0.14, 0.9, 0.14, 0, 0, 0).pop(); });
    } else {                   // un vaso de zumo gigante con pajita
      W.color(C.bone).cyl(0.45, 0.62, 1.3, 14, 4.1, 3.1, 0).color(C.violet).cyl(0.56, 0.59, 0.3, 14, 4.1, 3.6, 0).sph(0.64, 0.25, 0.64, 4.1, 4.4, 0, 12);
      W.push(mul(T(4.1, 4.5, 0), RZ(-0.3))).color(C.ink).cyl(0.07, 0.07, 1.1, 6, 0, 0, 0).pop();
    }
    W.pop();
  });
  [[9, 172], [9, 188], [10.5, 180]].forEach(function (t) {
    W.push(frame(t[0], t[1], 0, 0)).color(C.bone).cyl(1.2, 1.2, 0.2, 14, 0, 1, 0).color(C.ink).box(0.2, 1, 0.2, 0, 0, 0).box(0.15, 4, 0.15, 0, 1.2, 0).color(C.violet).cyl(2.4, 0, 1, 8, 0, 3.6, 0);
    [-1, 1].forEach(function (l) { W.color(C.ink).box(0.08, 0.5, 1.4, l * 1.7, 0, 0).color(C.bone).box(0.45, 0.1, 1.8, l * 1.7, 0.5, 0); });   // dos bancos
    W.pop();
  });
  papelera(W, 10.6, 172.5); papelera(W, 10.6, 187.5);
}

// CARPA SECRETA: una mini sala de DJ. Se entra andando por la puerta (mira a la plaza).
// La lona va en su propia malla: al entrar, el shader la corta a la altura de la cadera (ver uSecc) y se ve la sala.
// Dentro (en el recinto, nunca se corta): pista oscura, cabina de DJ al fondo y altavoces.
// Aparte: dos juegos de baldosas que se encienden por turnos y la bola de espejos, que gira.
const CARPA = { a: 40, b: 60, r: 7, puerta: 0.62, lados: 24 };   // r: radio en metros; puerta: medio ancho libre (m)
function carpaSecreta(W) {
  var F = frame(CARPA.a, CARPA.b, 0, 0), r = CARPA.r, n = CARPA.lados;
  var lona = Builder();
  // Paredes: paneles a rayas violeta y lila; falta el de delante (la puerta).
  for (var i = 1; i < n; i++) lona.push(mul(F, mul(RY(i / n * Math.PI * 2), T(0, 0, r)))).color(i % 2 ? C.violet : C.lilac).box(2 * Math.PI * r / n * 1.03, 3.1, 0.18, 0, -0.3, 0).pop();   // baja 30 cm: a 7 m del centro el suelo ya se curva
  // Tejado en punta, en gajos de los mismos colores.
  var alto = 4.6, rr = r + 0.4, sube = [0, alto, 0];
  for (var j = 0; j < n; j++) {
    var t0 = j / n * Math.PI * 2 - Math.PI / n, t1 = t0 + Math.PI * 2 / n, tm = (t0 + t1) / 2;
    var a0 = [rr * Math.sin(t0), 0, rr * Math.cos(t0)], a1 = [rr * Math.sin(t1), 0, rr * Math.cos(t1)];
    var nn = norm([Math.sin(tm) * alto, rr, Math.cos(tm) * alto]);
    lona.push(mul(F, T(0, 2.8, 0))).color(j % 2 ? C.violet : C.lilac);
    lona.tri(a0, a1, sube, nn, norm([a0[0], 1.2, a0[2]]), norm([a1[0], 1.2, a1[2]]), [0, 1, 0]); lona.pop();
  }
  lona.push(F);
  lona.color(C.yellow, 1).sph(0.5, 0.5, 0.5, 0, 7.6, 0, 10);
  [-1, 1].forEach(function (s) { lona.color(C.ink).box(0.26, 3.4, 0.34, s * (CARPA.puerta + 0.35), -0.3, r); });   // marco de la puerta
  lona.color(C.ink).box(1.9, 0.3, 0.34, 0, 2.8, r);
  lona.color(C.bone).box(4, 1, 0.3, 0, 3.3, r + 0.5, uvFor('¿SECRETO?', 4, 1));
  lona.pop();

  // Pista y felpudo siguen la curva del planeta; cabina y altavoces, sobre su trozo de suelo (sobre()), no sobre el centro.
  discoCurvo(W, CARPA.a, CARPA.b, r - 0.05, C.ink, 0.03);                     // pista
  W.push(sobre(CARPA.a, CARPA.b, 0, r + 0.4, 0, 0)).color(C.violet).box(2.2, 0.06, 1.2, 0, 0, 0).pop();   // felpudo de la puerta
  W.push(sobre(CARPA.a, CARPA.b, 0, -4.4, 0, 0)); W.push(T(0, 0, 4.4));   // de aquí en adelante, medidas desde el centro de la carpa como antes
  // Cabina de DJ al fondo: mesa, frontal con franja que brilla, dos platos y mezclador.
  W.color(C.ink).box(3.4, 1.05, 1.1, 0, 0, -4.4);
  W.color(C.violet).box(3.5, 0.75, 0.12, 0, 0.12, -3.82).color(C.yellow, 1).box(3.5, 0.1, 0.13, 0, 0.62, -3.8);
  [-0.95, 0.95].forEach(function (x) { W.color(C.bone).cyl(0.36, 0.36, 0.06, 18, x, 1.05, -4.4).color(C.ink).cyl(0.08, 0.08, 0.08, 8, x, 1.1, -4.4); });
  W.color(C.pink, 1).box(0.6, 0.08, 0.5, 0, 1.05, -4.4);
  // Altavoces a los lados de la cabina.
  [-1, 1].forEach(function (s) {
    W.color(C.ink).box(1.1, 2.2, 0.9, s * 2.9, 0, -4.6);
    [0.6, 1.5].forEach(function (y) { W.push(mul(T(s * 2.9, y, -4.14), RX(Math.PI / 2))).color(C.lilac).cyl(0.3, 0.3, 0.06, 14, 0, 0, 0).pop(); });
  });
  W.pop(); W.pop();

  // Baldosas que se encienden: dos juegos que se alternan al ritmo.
  var baldosas = [Builder(1), Builder(1)], COL = [C.pink, C.blue, C.yellow, C.lilac];
  for (var x = -3; x <= 3; x++) for (var z = -3; z <= 3; z++) {
    if (Math.hypot(x, z - 0.3) > 3.6 || z < -2) continue;
    baldosas[(x + z + 8) % 2].push(sobre(CARPA.a, CARPA.b, x * 1.05, z * 1.05, 0, 0)).color(COL[(x * 3 + z * 5 + 40) % 4], 1).box(0.92, 0.05, 0.92, 0, 0.02, 0).pop();
  }
  // Bola de espejos: facetas planas en hueso, lila y azul que brillan solas (cada cara con su normal: se ven los espejos).
  // Cuelga alta (5,6 m), algo por encima de la cámara: más baja, tapa la sala.
  var bola = Builder(1), seg = 12, filas = 8, RB = 0.45, ESPEJO = [C.bone, C.lilac, C.bone, C.blue];
  var PB = function (i, j) { var u = i / seg * Math.PI * 2, v = j / filas * Math.PI; return [Math.sin(v) * Math.cos(u) * RB, Math.cos(v) * RB, Math.sin(v) * Math.sin(u) * RB]; };
  for (var i = 0; i < seg; i++) for (var j = 0; j < filas; j++) {
    var a = PB(i, j), b = PB(i + 1, j), c = PB(i + 1, j + 1), e = PB(i, j + 1), nf = norm([a[0] + b[0] + c[0] + e[0], a[1] + b[1] + c[1] + e[1], a[2] + b[2] + c[2] + e[2]]);
    bola.color(ESPEJO[(i + j * 3) % 4], 0.8);
    if (j > 0) bola.tri(a, b, c, nf, norm(a), norm(b), norm(c));
    if (j < filas - 1) bola.tri(a, c, e, nf, norm(a), norm(c), norm(e));
  }
  bola.color(C.ink).cyl(0.03, 0.03, 1.4, 4, 0, 0.4, 0);
  return { lona: lona, baldosas: baldosas, bola: bola };
}

// FARO real, en la playa detrás del escenario
function faroReal(W) {
  W.push(frame(56, 22, 0, 0));
  W.color(C.bone).cyl(4, 4, 1, 20, 0, -0.4, 0);
  for (var i = 0; i < 5; i++) { var r1 = 2.4 - i * 0.28, r2 = 2.4 - (i + 1) * 0.28; W.color(i % 2 ? C.bone : C.red).cyl(r1, r2, 2.4, 18, 0, 0.6 + i * 2.4, 0, false); }
  W.color(C.ink).cyl(1.5, 1.5, 0.3, 16, 0, 12.6, 0);
  W.color(C.yellow, 1).cyl(1.1, 1.1, 1.6, 12, 0, 12.9, 0);
  W.color(C.red).cyl(1.6, 0, 1.6, 12, 0, 14.5, 0);
  W.pop();
}

// césped entre zonas: árboles en jardinera, pinos piñoneros, toldos con bancos; palmeras en la playa.
// Se reparten al azar (siempre el mismo azar: semilla fija) dejando aire entre ellos y con lo que no se puede atravesar.
// ARBOLES: también sirve de lista de choques. tronco: radio en METROS que el personaje no puede atravesar.
var ARBOLES = [];
function arbolJardinera(W, s) {
  // El tronco sale de la jardinera (0,9 m) y se mete hasta media altura de la copa grande: así no queda hueco con ningún tamaño.
  var copa = 2.9 + 1.6 * s;
  W.color(C.bone).box(2.6, 0.9, 2.6, 0, 0, 0).color(C.brown).cyl(0.26, 0.2, copa - 0.65 * s - 0.9, 8, 0, 0.9, 0);
  var verde = rnd() < 0.5 ? C.grass : C.green;
  W.color(verde).sph(1.5 * s, 1.3 * s, 1.5 * s, 0, copa, 0, 12).sph(1.05 * s, 0.95 * s, 1.05 * s, 0.9 * s, 2.5 + 1.4 * s, 0.4 * s, 10).sph(1 * s, 0.9 * s, 1 * s, -0.8 * s, 2.6 + 1.3 * s, -0.5 * s, 10);
}
function pino(W, s) {
  W.color(C.brown).cyl(0.32, 0.2, 6 * s, 8, 0, 0, 0).push(mul(T(0, 4 * s, 0), RZ(0.5))).cyl(0.14, 0.1, 2 * s, 6, 0, 0, 0).pop();
  W.color(C.green).sph(3 * s, 1 * s, 3 * s, 0, 6.2 * s, 0, 14).sph(1.9 * s, 0.8 * s, 1.9 * s, -1.6 * s, 5.6 * s, 0.6 * s, 12).color(C.grass).sph(1.6 * s, 0.7 * s, 1.6 * s, 1.5 * s, 6.7 * s, -0.5 * s, 12);
}
function palmera(W, s) {
  for (var i = 0; i < 6; i++) W.push(mul(T(i * 0.12 * s, i * 1.1 * s, 0), RZ(-i * 0.04))).color(i % 2 ? C.brown : C.sand).cyl(0.34 - i * 0.025, 0.3 - i * 0.025, 1.15 * s, 8, 0, 0, 0).pop();
  W.push(T(0.75 * s, 6.6 * s, 0));
  for (var k = 0; k < 7; k++) W.push(mul(RY(k / 7 * Math.PI * 2), RZ(-1.05))).color(k % 2 ? C.green : C.grass).sph(0.5 * s, 2.4 * s, 0.22 * s, 0, 2.1 * s, 0, 8).pop();
  W.pop();
}
function cesped(W) {
  W.detalle(1);
  // claros: toldos con banco y la entrada de la carpa secreta (que se vea si te acercas)
  var claros = SOLID.concat([-60, 60, 180].map(function (b) { return { a: 19, b: b, r: gm(5) }; }), [{ a: 36, b: 60, r: gm(4) }, { a: 10, b: 180, r: gm(6) }]);
  [-60, 60, 180].forEach(function (b) {
    var puestos = 0;
    for (var intento = 0; intento < 900 && puestos < 34; intento++) {
      var a = 13 + rnd() * 43, ancho = 17 - 4 * Math.max(0, (20 - a) / 7), bb = b + (rnd() * 2 - 1) * ancho;
      var alto = a > 30 && rnd() < 0.55;           // lejos de la plaza, más pinos grandes
      if (!far(a, bb, claros, alto ? 3.5 : 2.5) || !far(a, bb, ARBOLES, alto ? 6 : 4.5)) continue;
      ARBOLES.push({ a: a, b: bb, r: gm(alto ? 1.5 : 1.3), tronco: alto ? 0.5 : 1.45 });   // pino: el tronco; jardinera: la caja de 2,6 m
      var s = 0.85 + rnd() * 0.4;
      W.push(frame(a, bb, rnd() * 360, 0)); (alto ? pino : arbolJardinera)(W, s); W.pop();
      puestos++;
    }
    W.push(frame(19, b, 0, 0)).color(C.bone).box(0.3, 4.6, 0.3, -3, 0, -2).box(0.3, 4.6, 0.3, 3, 0, -2).box(0.3, 4.6, 0.3, 0, 0, 2.6);
    W.push(mul(T(0, 4.2, 0), RX(-0.12))).color(C.bone).box(7, 0.14, 5.6, 0, 0, 0.2).pop();
    W.color(C.violet).box(4, 0.5, 1.2, 0, 0.5, 0).pop();
  });
  // palmeras en la arena, alrededor de toda la explanada (dejando libre el faro)
  for (var i = 0; i < 26; i++) {
    var pb = i / 26 * 360 + (rnd() - 0.5) * 8, pa = 59 + rnd() * 3;
    if (!far(pa, pb, [{ a: 56, b: 22, r: gm(9) }], 0)) continue;
    W.push(frame(pa, pb, rnd() * 360, -0.15)); palmera(W, 0.9 + rnd() * 0.35); W.pop();   // un poco hundida: el tronco sale de la arena
    ARBOLES.push({ a: pa, b: pb, r: gm(0.4), tronco: 0.45 });
  }
  W.detalle();
}

// farolas en la plaza
function farolas(W) {
  for (var i = 0; i < 6; i++) { var b = 30 + i * 60; ARBOLES.push({ a: 8.6, b: b, r: gm(0.2), tronco: 0.25 }); W.push(frame(8.6, b, 0, 0)).color(C.ink).cyl(0.16, 0.16, 4.2, 6, 0, 0, 0).color(C.yellow, 1).sph(0.5, 0.5, 0.5, 0, 4.5, 0, 10).color(C.ink).cyl(0.6, 0, 0.4, 8, 0, 4.85, 0).pop(); }
}

// ---- Plaza y césped (fase 4) ----
// MOBILIARIO: bancos y mesas que el personaje rodea, como los troncos. Va aparte de ARBOLES para no mover
// dónde caen los árboles, el público sentado ni las pelotas (todos se colocan mirando ARBOLES).
var MOBILIARIO = [];
// Banco de plaza: listones hueso sobre patas tinta, con respaldo. Mira a +z.
function banco(W) {
  W.detalle(1);
  [-0.75, 0.75].forEach(function (x) { W.color(C.ink).box(0.08, 0.45, 0.5, x, 0, 0).box(0.08, 0.95, 0.06, x, 0, -0.27); });
  for (var i = 0; i < 3; i++) W.color(C.bone).box(1.8, 0.06, 0.15, 0, 0.45, -0.17 + i * 0.17);
  W.color(C.bone).box(1.8, 0.14, 0.05, 0, 0.7, -0.29).box(1.8, 0.14, 0.05, 0, 0.9, -0.29);
  W.detalle();
}
// Mesa de picnic de madera, con sus dos bancos.
function mesaPicnic(W) {
  W.detalle(1);
  W.color(C.brown).box(2, 0.08, 0.9, 0, 0.75, 0);
  [-1, 1].forEach(function (l) {
    W.color(C.brown).box(2, 0.06, 0.3, 0, 0.42, l * 0.65);
    [-0.8, 0.8].forEach(function (x) { W.push(mul(T(x, 0, l * 0.3), RX(l * 0.45))).color(C.ink).box(0.07, 0.85, 0.07, 0, 0, 0).pop(); });
  });
  W.detalle();
}
function plazaYCesped(W) {
  // Bancos junto a cada farola, mirando al centro de la plaza, y una papelera al otro lado.
  for (var i = 0; i < 6; i++) {
    var b = 30 + i * 60;
    W.push(frame(8.4, b + 6, 0, 0)); banco(W); W.pop(); MOBILIARIO.push({ a: 8.4, b: b + 6, tronco: 0.9 });
    papelera(W, 8.6, b - 4);
  }
  // Mesas de picnic bajo los toldos del césped, entre el banco violeta y el poste de delante.
  // Van en ARBOLES (no en MOBILIARIO) para que los grupos sentados en manta no se pongan encima.
  [-60, 60, 180].forEach(function (b) { W.push(sobre(19, b, 0, 1.55, 0, 0)); mesaPicnic(W); W.pop(); ARBOLES.push({ a: 19 - gm(1.55), b: b, r: gm(1.6), tronco: 1.1 }); });
  // Banderolas en cada farola: dos lonas verticales colgadas de un brazo, por debajo del farol.
  // (Se probaron guirnaldas de farola a farola: a 5 m tapaban los rótulos y más bajas cruzaban la cámara, que va a 4,2 m.)
  W.detalle(1);
  for (var k = 0; k < 6; k++) {
    W.push(frame(8.6, 30 + k * 60, 0, 0)).color(C.ink).box(1.5, 0.08, 0.08, 0, 3.75, 0);
    [-1, 1].forEach(function (l) { W.color(C.violet).box(0.5, 1.3, 0.05, l * 0.5, 2.45, 0).color(C.bone).box(0.5, 0.18, 0.06, l * 0.5, 2.75, 0); });
    W.pop();
  }
  W.detalle();
}

const WHEEL = frame(30, -60, 0, 0), HUB = 12.5, CABINA = { r: 8.4, z: 3.6, suelo: -2.78 };   // z: las cabinas cuelgan 3,6 m por delante de la rueda (SOLID de la noria: 5 m)

function construyeRecinto() {
  ARBOLES.length = 0;
  const W = Builder();
  suelo(W);
  const decals = caminos(W);
  [poste, kitDeZona, escenarioFaro, escenarioOla, escenarioBrisa].forEach((f) => f(W));
  const { rotor, cabinas } = noria(W);
  [taquilla, info, comida].forEach((f) => f(W));
  const carpa = carpaSecreta(W);
  MOBILIARIO.length = 0;
  [faroReal, cesped, farolas, plazaYCesped].forEach((f) => f(W));
  return { world: W, decals, rotor, cabinas, carpa };
}

Isla.recinto = { rnd, reiniciaAzar, SEC, dB, ZONES, SOLID, ARBOLES, MOBILIARIO, far, secAt, WHEEL, construyeRecinto, HUB, CABINA, CARPA };
})();
