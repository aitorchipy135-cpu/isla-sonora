// Constructor de geometría: cajas, cilindros, esferas y toros con color por vértice.
// Cada vértice lleva 15 números: posición(3) normal(3) contorno(3) color(3) brillo(1) uv(2).
// 'contorno' es la dirección en la que se infla la silueta para dibujar la línea negra.
(function () {
'use strict';

const { I, mul, tp, tv, norm, hex, sub, cross, dot } = Isla.mate;

// Nivel de detalle: multiplica los segmentos de esferas, cilindros y toros (más polígonos = curvas más suaves).
// El público usa Builder(1) para no disparar el número de vértices: se ve de lejos y es mucha gente.
const DETALLE = 2;
const BISEL = 0.14;   // metros de chaflán en las aristas de las cajas; con DETALLE 1 no hay chaflán

function Builder(detalle) {
  var det = detalle == null ? DETALLE : detalle;
  var S = function (seg) { return seg < 6 ? seg : Math.min(64, Math.round(seg * det)); };   // < 6 lados es una forma buscada (pirámide, lona), no se toca
  var d = [], M = I(), st = [], col = [1, 1, 1], em = 0, ol = 1, uvR = null, anc = null;
  var B = {
    data: d,
    // Cambia el nivel de detalle de lo que se construya a partir de aquí (la vegetación va con 1: se ve de lejos).
    detalle: function (n) { det = n == null ? DETALLE : n; return B; },
    color: function (h, e) { col = typeof h === 'string' ? hex(h) : h; em = e || 0; return B; },
    outline: function (on) { ol = on ? 1 : 0; return B; },
    // Ancla: guarda en el uv de todo lo que siga un dato propio (p. ej. dónde está cada persona del público). null la quita.
    ancla: function (uv) { anc = uv; return B; },
    push: function (m) { st.push(M); M = mul(M, m); return B; },
    pop: function () { M = st.pop(); return B; },
    vtx: function (p, n, o, uv) {
      var P = tp(M, p), N = tv(M, n), O = tv(M, o); uv = uv || anc;
      d.push(P[0], P[1], P[2], N[0], N[1], N[2], O[0] * ol, O[1] * ol, O[2] * ol, col[0], col[1], col[2], em, uv ? uv[0] : -1, uv ? uv[1] : -1);
    },
    quad: function (a, b, c, e, n, oa, ob, oc, oe, uvs) {
      B.vtx(a, n, oa, uvs && uvs[0]); B.vtx(b, n, ob, uvs && uvs[1]); B.vtx(c, n, oc, uvs && uvs[2]);
      B.vtx(a, n, oa, uvs && uvs[0]); B.vtx(c, n, oc, uvs && uvs[2]); B.vtx(e, n, oe, uvs && uvs[3]);
    },
    // Triángulo con la cara hacia n (el motor oculta las caras traseras): si el orden sale al revés, se da la vuelta.
    tri: function (a, b, c, n, oa, ob, oc, ua, ub, uc) {
      if (dot(cross(sub(b, a), sub(c, a)), n) < 0) { var t = b; b = c; c = t; t = ob; ob = oc; oc = t; t = ub; ub = uc; uc = t; }
      B.vtx(a, n, oa, ua); B.vtx(b, n, ob, ub); B.vtx(c, n, oc, uc);
    },
    // Caja con la base centrada en (x, y, z) y las aristas achaflanadas: 6 caras, 12 chaflanes y 8 esquinas.
    // El contorno de cada vértice sale hacia su esquina (s), igual que en una caja sin chaflán: la silueta no cambia.
    box: function (w, h, dd, x, y, z, uvFront) {
      x = x || 0; y = y || 0; z = z || 0;
      var H = [w / 2, h / 2, dd / 2], C0 = [x, y + h / 2, z];
      var r = det > 1 ? Math.min(BISEL, Math.min(w, h, dd) * 0.22) : 0;
      var P = function (s, k) { return [0, 1, 2].map(function (i) { return C0[i] + s[i] * (i === k ? H[i] : H[i] - r); }); };
      var eje = function (k, v) { var e = [0, 0, 0]; e[k] = v; return e; };
      var conSigno = function (k, sk, l, sl, m, sm) { var s = [0, 0, 0]; s[k] = sk; s[l] = sl; s[m] = sm; return s; };
      var giro = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
      for (var k = 0; k < 3; k++) {
        var l = (k + 1) % 3, m = (k + 2) % 3;
        for (var sk = -1; sk <= 1; sk += 2) {
          // cara
          var q = giro.map(function (g) { return conSigno(k, sk, l, g[0], m, g[1]); }), n = eje(k, sk);
          var uv = (k === 2 && sk === 1 && uvFront) ? q.map(function (s) { return [s[0] < 0 ? uvFront[0] : uvFront[2], s[1] < 0 ? uvFront[3] : uvFront[1]]; }) : [null, null, null, null];
          var v = q.map(function (s) { return P(s, k); });
          B.tri(v[0], v[1], v[2], n, q[0], q[1], q[2], uv[0], uv[1], uv[2]);
          B.tri(v[0], v[2], v[3], n, q[0], q[2], q[3], uv[0], uv[2], uv[3]);
          if (!r) continue;
          // chaflán de la arista paralela al eje m, entre las caras k y l
          for (var sl = -1; sl <= 1; sl += 2) {
            var a0 = conSigno(k, sk, l, sl, m, -1), a1 = conSigno(k, sk, l, sl, m, 1), ne = norm([0, 1, 2].map(function (i) { return i === k ? sk : i === l ? sl : 0; }));
            B.tri(P(a0, k), P(a1, k), P(a1, l), ne, a0, a1, a1); B.tri(P(a0, k), P(a1, l), P(a0, l), ne, a0, a1, a0);
          }
        }
      }
      if (r) for (var i = 0; i < 8; i++) { var s = [i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1]; B.tri(P(s, 0), P(s, 1), P(s, 2), norm(s), s, s, s); }
      return B;
    },
    // cylinder / cone, base at (x,y,z)
    cyl: function (r1, r2, h, seg, x, y, z, caps) {
      x = x || 0; y = y || 0; z = z || 0; seg = S(seg || 16);
      var k = (r1 - r2) / h;
      for (var i = 0; i < seg; i++) {
        var a0 = i / seg * Math.PI * 2, a1 = (i + 1) / seg * Math.PI * 2;
        var c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
        var n0 = norm([c0, k, s0]), n1 = norm([c1, k, s1]);
        var b0 = [x + c0 * r1, y, z + s0 * r1], b1 = [x + c1 * r1, y, z + s1 * r1], t0 = [x + c0 * r2, y + h, z + s0 * r2], t1 = [x + c1 * r2, y + h, z + s1 * r2];
        var ob0 = [c0, -1, s0], ob1 = [c1, -1, s1], ot0 = r2 > 0 ? [c0, 1, s0] : [0, 1, 0], ot1 = r2 > 0 ? [c1, 1, s1] : [0, 1, 0];
        B.vtx(b0, n0, ob0); B.vtx(t1, n1, ot1); B.vtx(b1, n1, ob1);
        if (r2 > 0) { B.vtx(b0, n0, ob0); B.vtx(t0, n0, ot0); B.vtx(t1, n1, ot1); }
        if (caps !== false) {
          if (r2 > 0) { B.vtx([x, y + h, z], [0, 1, 0], [0, 1, 0]); B.vtx(t1, [0, 1, 0], ot1); B.vtx(t0, [0, 1, 0], ot0); }
          B.vtx([x, y, z], [0, -1, 0], [0, -1, 0]); B.vtx(b0, [0, -1, 0], ob0); B.vtx(b1, [0, -1, 0], ob1);
        }
      }
      return B;
    },
    // ellipsoid centred at (x,y,z)
    sph: function (rx, ry, rz, x, y, z, seg) {
      x = x || 0; y = y || 0; z = z || 0; seg = S(seg || 14); var sv = seg < 6 ? 4 : Math.max(6, Math.round(seg * 0.7));   // detalles diminutos (ojos): pocas filas
      var P = function (i, j) { var u = i / seg * Math.PI * 2, v = j / sv * Math.PI; var p = [Math.sin(v) * Math.cos(u), Math.cos(v), Math.sin(v) * Math.sin(u)]; return { p: [x + p[0] * rx, y + p[1] * ry, z + p[2] * rz], n: norm([p[0] / rx, p[1] / ry, p[2] / rz]) }; };
      for (var i = 0; i < seg; i++) for (var j = 0; j < sv; j++) {
        var a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), e = P(i, j + 1);
        if (j > 0) { B.vtx(a.p, a.n, a.n); B.vtx(b.p, b.n, b.n); B.vtx(c.p, c.n, c.n); }
        if (j < sv - 1) { B.vtx(a.p, a.n, a.n); B.vtx(c.p, c.n, c.n); B.vtx(e.p, e.n, e.n); }
      }
      return B;
    },
    // torus in the XY plane, centred at origin
    torus: function (rr, r, seg, seg2, arc) {
      seg = S(seg || 32); seg2 = S(seg2 || 8); arc = arc || Math.PI * 2;
      var P = function (i, j) { var u = i / seg * arc, v = j / seg2 * Math.PI * 2; var n = [Math.cos(v) * Math.cos(u), Math.cos(v) * Math.sin(u), Math.sin(v)]; return { p: [(rr + r * Math.cos(v)) * Math.cos(u), (rr + r * Math.cos(v)) * Math.sin(u), r * Math.sin(v)], n: n }; };
      for (var i = 0; i < seg; i++) for (var j = 0; j < seg2; j++) { var a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), e = P(i, j + 1); B.vtx(a.p, a.n, a.n); B.vtx(c.p, c.n, c.n); B.vtx(b.p, b.n, b.n); B.vtx(a.p, a.n, a.n); B.vtx(e.p, e.n, e.n); B.vtx(c.p, c.n, c.n); }
      return B;
    }
  };
  return B;
}

Isla.constructor = { Builder };
})();
