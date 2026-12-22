// Vectores y matrices (column-major, como las pide WebGL).
(function () {
'use strict';

const R = 104;           // radio del planeta, en metros (era 52: se dobló para que la explanada tenga recorrido)
const D2R = Math.PI / 180;
// Todo se coloca en grados sobre el planeta (a, b). Lo que debe medir lo mismo aunque cambie R
// (choques, zonas de «PULSA E», separación entre árboles) se escribe en metros y se pasa a grados con gm().
const gm = (metros) => metros / (R * D2R);

function V(x, y, z) { return [x, y, z]; }
function add(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
function mulS(a, s) { return [a[0] * s, a[1] * s, a[2] * s]; }
function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
function norm(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
function I() { return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; }
function mul(a, b) { var o = new Array(16); for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) { o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; } return o; }
function T(x, y, z) { var m = I(); m[12] = x; m[13] = y; m[14] = z; return m; }
function RY(t) { var c = Math.cos(t), s = Math.sin(t); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; }
function RX(t) { var c = Math.cos(t), s = Math.sin(t); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; }
function RZ(t) { var c = Math.cos(t), s = Math.sin(t); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; }
function basis(x, y, z, p) { return [x[0], x[1], x[2], 0, y[0], y[1], y[2], 0, z[0], z[1], z[2], 0, p[0], p[1], p[2], 1]; }
function persp(fy, as, n, f) { var t = 1 / Math.tan(fy / 2); return [t / as, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]; }
// Proyección ortográfica (sin perspectiva): la usa el sol para dibujar las sombras.
function orto(l, r, b, t, n, f) { return [2 / (r - l), 0, 0, 0, 0, 2 / (t - b), 0, 0, 0, 0, -2 / (f - n), 0, -(r + l) / (r - l), -(t + b) / (t - b), -(f + n) / (f - n), 1]; }
function lookAt(e, c, up) { var z = norm(sub(e, c)), x = norm(cross(up, z)), y = cross(z, x); return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]; }
function tp(m, p) { return [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]]; }
function tv(m, p) { return [m[0] * p[0] + m[4] * p[1] + m[8] * p[2], m[1] * p[0] + m[5] * p[1] + m[9] * p[2], m[2] * p[0] + m[6] * p[1] + m[10] * p[2]]; }
function hex(h) { var n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; }
function up(a, b) { a *= D2R; b *= D2R; return [Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)]; }
// frame on the planet: Y = up, Z = facing the north pole (start plaza)
function frame(a, b, yaw, lift) {
  var u = up(a, b), ar = a * D2R, br = b * D2R;
  var z = norm([-Math.cos(ar) * Math.cos(br), Math.sin(ar), -Math.cos(ar) * Math.sin(br)]);
  var x = cross(u, z);
  return mul(basis(x, u, z, mulS(u, R + (lift || 0))), RY((yaw || 0) * D2R));
}

// Como frame(a, b) desplazado x metros a la derecha y z hacia la plaza, pero siguiendo la curva del planeta:
// lo que se aleja varios metros del centro de su sitio sigue pisando el suelo (en un plano tangente, a 7 m ya flotaría 24 cm).
function sobre(a, b, x, z, yaw, lift) {
  var F = frame(a, b, 0, 0), U = [F[4], F[5], F[6]], X = [F[0], F[1], F[2]], Z = [F[8], F[9], F[10]], L = Math.hypot(x, z), p = U;
  if (L > 1e-6) { var t = norm(add(mulS(X, x / L), mulS(Z, z / L))), g = L / R; p = add(mulS(U, Math.cos(g)), mulS(t, Math.sin(g))); }
  var z2 = norm(sub(Z, mulS(p, dot(Z, p)))), x2 = cross(p, z2);
  return mul(basis(x2, p, z2, mulS(p, R + (lift || 0))), RY((yaw || 0) * D2R));
}

function mix3(a, b, k) { return a.map((v, i) => v + (b[i] - v) * k); }

Isla.mate = { R, D2R, gm, V, add, sub, mulS, dot, cross, norm, I, mul, T, RY, RX, RZ, basis, persp, orto, lookAt, tp, tv, hex, up, frame, sobre, mix3 };
})();
