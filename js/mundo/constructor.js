// Constructor de geometría: cajas, cilindros, esferas y toros con color por vértice.
// Cada vértice lleva 15 números: posición(3) normal(3) contorno(3) color(3) brillo(1) uv(2).
// 'contorno' es la dirección en la que se infla la silueta para dibujar la línea negra.
(function () {
'use strict';

const { I, mul, tp, tv, norm, hex } = Isla.mate;

function Builder() {
  var d = [], M = I(), st = [], col = [1, 1, 1], em = 0, ol = 1, uvR = null;
  var B = {
    data: d,
    color: function (h, e) { col = typeof h === 'string' ? hex(h) : h; em = e || 0; return B; },
    outline: function (on) { ol = on ? 1 : 0; return B; },
    push: function (m) { st.push(M); M = mul(M, m); return B; },
    pop: function () { M = st.pop(); return B; },
    vtx: function (p, n, o, uv) {
      var P = tp(M, p), N = tv(M, n), O = tv(M, o);
      d.push(P[0], P[1], P[2], N[0], N[1], N[2], O[0] * ol, O[1] * ol, O[2] * ol, col[0], col[1], col[2], em, uv ? uv[0] : -1, uv ? uv[1] : -1);
    },
    quad: function (a, b, c, e, n, oa, ob, oc, oe, uvs) {
      B.vtx(a, n, oa, uvs && uvs[0]); B.vtx(b, n, ob, uvs && uvs[1]); B.vtx(c, n, oc, uvs && uvs[2]);
      B.vtx(a, n, oa, uvs && uvs[0]); B.vtx(c, n, oc, uvs && uvs[2]); B.vtx(e, n, oe, uvs && uvs[3]);
    },
    // box with its base centred at (x, y, z)
    box: function (w, h, dd, x, y, z, uvFront) {
      x = x || 0; y = y || 0; z = z || 0; var hw = w / 2, hd = dd / 2;
      var cy = y + h / 2, hh = h / 2;
      var P = function (sx, sy, sz) { return [x + sx * hw, cy + sy * hh, z + sz * hd]; };
      var S = function (sx, sy, sz) { return [sx, sy, sz]; };
      var F = [
        [[1, 0, 0], [1, -1, 1], [1, -1, -1], [1, 1, -1], [1, 1, 1]],
        [[-1, 0, 0], [-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1]],
        [[0, 1, 0], [-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1]],
        [[0, -1, 0], [-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]],
        [[0, 0, 1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]],
        [[0, 0, -1], [1, -1, -1], [-1, -1, -1], [-1, 1, -1], [1, 1, -1]]
      ];
      F.forEach(function (f, i) {
        var c = f.slice(1);
        var uvs = (i === 4 && uvFront) ? [[uvFront[0], uvFront[3]], [uvFront[2], uvFront[3]], [uvFront[2], uvFront[1]], [uvFront[0], uvFront[1]]] : null;
        B.quad(P.apply(0, c[0]), P.apply(0, c[1]), P.apply(0, c[2]), P.apply(0, c[3]), f[0], S.apply(0, c[0]), S.apply(0, c[1]), S.apply(0, c[2]), S.apply(0, c[3]), uvs);
      });
      return B;
    },
    // cylinder / cone, base at (x,y,z)
    cyl: function (r1, r2, h, seg, x, y, z, caps) {
      x = x || 0; y = y || 0; z = z || 0; seg = seg || 16;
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
      x = x || 0; y = y || 0; z = z || 0; seg = seg || 14; var sv = Math.max(6, Math.round(seg * 0.7));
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
      seg = seg || 32; seg2 = seg2 || 8; arc = arc || Math.PI * 2;
      var P = function (i, j) { var u = i / seg * arc, v = j / seg2 * Math.PI * 2; var n = [Math.cos(v) * Math.cos(u), Math.cos(v) * Math.sin(u), Math.sin(v)]; return { p: [(rr + r * Math.cos(v)) * Math.cos(u), (rr + r * Math.cos(v)) * Math.sin(u), r * Math.sin(v)], n: n }; };
      for (var i = 0; i < seg; i++) for (var j = 0; j < seg2; j++) { var a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), e = P(i, j + 1); B.vtx(a.p, a.n, a.n); B.vtx(c.p, c.n, c.n); B.vtx(b.p, b.n, b.n); B.vtx(a.p, a.n, a.n); B.vtx(e.p, e.n, e.n); B.vtx(c.p, c.n, c.n); }
      return B;
    }
  };
  return B;
}

Isla.constructor = { Builder };
})();
