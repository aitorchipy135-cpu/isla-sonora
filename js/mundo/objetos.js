// Lo que se puede empujar: pelotas de playa gigantes en el césped y conos junto a los servicios.
// Física sencilla escrita a mano: cada cosa tiene posición en el planeta, velocidad, altura y giro.
(function () {
'use strict';

const { R, D2R, gm, add, sub, mulS, dot, cross, norm, basis, up, frame } = Isla.mate;
const { C } = Isla.paleta;
const { Builder } = Isla.constructor;
const { SOLID, ARBOLES, far, rnd } = Isla.recinto;

const PELOTA = 0.75, CONO = 0.3, HEROE = 0.35;   // radios en metros
const GAJOS = [C.pink, C.yellow, C.blue, C.bone, C.orange, C.mint];
// Donde está el público de pie (como en personajes.js): si cae una pelota ahí, la gente la devuelve.
const PUBLICO = [[13.5, 18.6, 0, 13], [16.5, 20.8, 120, 10], [16.5, 20.8, -120, 10]];

// Pelota de playa: seis gajos de colores y los polos en hueso. Cada vértice con su normal: curva suave.
function mallaPelota() {
  const B = Builder(1), seg = 24, sv = 16;
  const P = (i, j) => { const u = i / seg * Math.PI * 2, v = j / sv * Math.PI; const n = [Math.sin(v) * Math.cos(u), Math.cos(v), Math.sin(v) * Math.sin(u)]; return { p: mulS(n, PELOTA), n }; };
  for (let i = 0; i < seg; i++) for (let j = 0; j < sv; j++) {
    B.color(j < 2 || j >= sv - 2 ? C.bone : GAJOS[Math.floor(i / (seg / 6))]);
    const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), e = P(i, j + 1);
    if (j > 0) { B.vtx(a.p, a.n, a.n); B.vtx(b.p, b.n, b.n); B.vtx(c.p, c.n, c.n); }
    if (j < sv - 1) { B.vtx(a.p, a.n, a.n); B.vtx(c.p, c.n, c.n); B.vtx(e.p, e.n, e.n); }
  }
  return B;
}

// Cono de servicios: violeta con banda hueso, sobre una base cuadrada. 75 cm.
function mallaCono() {
  const B = Builder(1);
  B.color(C.violet).box(0.62, 0.08, 0.62, 0, 0, 0);
  B.color(C.violet).cyl(0.26, 0.04, 0.72, 16, 0, 0.08, 0);
  B.color(C.bone).cyl(0.188, 0.146, 0.16, 16, 0, 0.36, 0, false);
  return B;
}

// Punto a (dx, dz) metros de un sitio, en su marco (z mira hacia la plaza).
function junto(a, b, dx, dz) {
  const F = frame(a, b, 0, 0), x = [F[0], F[1], F[2]], z = [F[8], F[9], F[10]];
  return norm(add(mulS(up(a, b), R), add(mulS(x, dx), mulS(z, dz))));
}

function nueva(tipo, p) {
  const u = p, t = norm(cross(u, [0.3, 0.1, 0.9]));
  // giro: los tres ejes del objeto en el mundo. Las pelotas lo cambian al rodar.
  return { tipo, r: tipo === 'pelota' ? PELOTA : CONO, p, v: [0, 0, 0], h: 0, vh: 0, ejes: [t, u, cross(t, u)], caida: 0, eje: null };
}

function creaObjetos() {
  const cosas = [], libres = SOLID.concat(ARBOLES);
  // Tres pelotas en cada sector de césped y dos en la plaza.
  [-60, 60, 180].forEach((bc) => {
    for (let n = 0, k = 0; n < 3 && k < 200; k++) {
      const a = 15 + rnd() * 14, b = bc - 18 + rnd() * 36;
      if (!far(a, b, libres, 2.5) || !far(a, b, cosas.map((c) => c.donde), 4)) continue;
      const c = nueva('pelota', up(a, b)); c.donde = { a, b, r: 0 }; cosas.push(c); n++;
    }
  });
  [[5, -20], [6, 100]].forEach(([a, b]) => { const c = nueva('pelota', up(a, b)); c.donde = { a, b, r: 0 }; cosas.push(c); });
  // Conos: un pasillo de cola en la taquilla, dos en info y dos entre los puestos de comida.
  [[11.5, -60, -3.6, 3.2], [11.5, -60, -3.6, 4.6], [11.5, -60, 3.6, 3.2], [11.5, -60, 3.6, 4.6],
   [12, 60, -2.8, 3.2], [12, 60, 2.8, 3.2], [14.5, 180, -1.2, 3.6], [14.5, 180, 1.2, 3.6]]
    .forEach(([a, b, dx, dz]) => cosas.push(nueva('cono', junto(a, b, dx, dz))));
  cosas.forEach((c) => { delete c.donde; });
  return { cosas, pelota: mallaPelota(), cono: mallaCono() };
}

// Dirección de a hacia b en el plano tangente de a (en el suelo, sin altura).
function haciaEnSuelo(pa, pb) { const d = sub(pb, pa); return norm(sub(d, mulS(pa, dot(d, pa)))); }
// Mueve p una distancia (m) en la dirección tangente dir.
function desliza(p, dir, m) { const th = m / R; return norm(add(mulS(p, Math.cos(th)), mulS(dir, Math.sin(th)))); }
// Gira el vector v un ángulo alrededor del eje k (unitario).
function gira(v, k, an) { const c = Math.cos(an), s = Math.sin(an); return add(add(mulS(v, c), mulS(cross(k, v), s)), mulS(k, dot(k, v) * (1 - c))); }

// heroe = { p, f, vel, h }, limite en grados.
function avanza(cosas, dt, heroe, limite) {
  if (dt <= 0) return;
  const vh = mulS(heroe.f, heroe.vel);   // velocidad del personaje en el suelo
  for (const c of cosas) {
    const pelota = c.tipo === 'pelota';
    // 1. Moverse sobre el planeta (por el círculo máximo) y llevar la velocidad consigo.
    const s = Math.hypot(...c.v);
    if (s > 1e-4) {
      const dir = mulS(c.v, 1 / s), th = s * dt / R;
      const np = norm(add(mulS(c.p, Math.cos(th)), mulS(dir, Math.sin(th))));
      c.v = mulS(norm(sub(mulS(dir, Math.cos(th)), mulS(c.p, Math.sin(th)))), s);
      if (pelota) {   // rodar: gira sobre el eje perpendicular al avance, lo que avanza / radio
        const k = norm(cross(c.p, dir)), an = s * dt / PELOTA;
        c.ejes = c.ejes.map((e) => gira(e, k, an));
      }
      c.p = np;
      c.ejes = c.ejes.map((e) => norm(e));
    }
    // 2. Rozamiento: la pelota rueda lejos; el cono se para enseguida. En el aire, casi nada.
    c.v = mulS(c.v, Math.exp(-(c.h > 0 ? 0.1 : pelota ? 0.55 : 5) * dt));
    // 3. Gravedad y bote.
    if (pelota) {
      c.vh -= 14 * dt; c.h += c.vh * dt;
      if (c.h < 0) { c.h = 0; c.vh = c.vh < -1.2 ? -c.vh * 0.55 : 0; }
    }
    // 4. El personaje empuja: si se toca, la cosa sale hacia fuera con lo que él lleva de velocidad.
    const lejos = sub(mulS(c.p, R), mulS(heroe.p, R)), d = Math.hypot(...lejos), toque = c.r + HEROE;
    if (d < toque && heroe.h < c.h + c.r * 2 && c.h < 1.8) {
      const n = haciaEnSuelo(heroe.p, c.p);
      c.p = desliza(c.p, haciaEnSuelo(c.p, add(c.p, n)), toque - d);
      const rel = dot(sub(c.v, vh), n);
      if (rel < 0) {
        c.v = sub(c.v, mulS(n, rel * (pelota ? 1.6 : 1.2)));
        if (pelota && -rel > 1.5 && c.h === 0) c.vh = Math.min(5, -rel * 0.7);   // un toque fuerte la levanta
        if (!pelota && -rel > 3 && !c.eje) c.eje = norm(cross(c.p, n));          // golpe fuerte: el cono se cae
      }
    }
    // 5. Lo sólido (casetas, escenarios, noria) y el borde de la explanada: rebote.
    for (const o of SOLID) {
      const q = up(o.a, o.b), lim = o.r * D2R + c.r / R;
      if (Math.acos(Math.min(1, dot(c.p, q))) < lim) {
        const n = haciaEnSuelo(q, c.p);
        c.p = norm(add(mulS(q, Math.cos(lim)), mulS(n, Math.sin(lim))));
        const nn = haciaEnSuelo(c.p, add(c.p, n)), vn = dot(c.v, nn);
        if (vn < 0) c.v = sub(c.v, mulS(nn, vn * 1.6));
      }
    }
    if (Math.acos(Math.max(-1, Math.min(1, c.p[1]))) > limite * D2R) {
      const n = haciaEnSuelo(c.p, [0, 1, 0]), vn = dot(c.v, n);
      if (vn < 0) c.v = sub(c.v, mulS(n, vn * 1.6));
      c.p = desliza(c.p, n, 0.05);
    }
    // 6. Pelota que cae sobre el público: la gente la devuelve por el aire hacia la plaza.
    if (pelota && c.h < 0.4) {
      const a = Math.acos(Math.max(-1, Math.min(1, c.p[1]))) / D2R, b = Math.atan2(c.p[2], c.p[0]) / D2R;
      for (const [a0, a1, bc, bw] of PUBLICO) {
        const db = Math.abs(((b - bc) % 360 + 540) % 360 - 180);
        if (a > a0 && a < a1 && db < bw) {
          const plaza = haciaEnSuelo(c.p, [0, 1, 0]), lado = cross(c.p, plaza);
          c.v = add(mulS(plaza, 3 + rnd() * 2), mulS(lado, (rnd() - 0.5) * 2)); c.vh = 7 + rnd() * 2;
        }
      }
    }
    // 7. El cono caído termina de tumbarse.
    if (c.eje && c.caida < Math.PI / 2 - 0.12) c.caida = Math.min(Math.PI / 2 - 0.12, c.caida + dt * 5);
  }
  // 8. Choques entre cosas: se separan y se reparten el empujón (la pelota pesa poco, el cono más).
  for (let i = 0; i < cosas.length; i++) for (let j = i + 1; j < cosas.length; j++) {
    const A = cosas[i], Bc = cosas[j];
    if (Math.abs(A.h - Bc.h) > A.r + Bc.r) continue;
    const d = Math.hypot(...sub(A.p, Bc.p)) * R, toque = A.r + Bc.r;
    if (d >= toque || d < 1e-6) continue;
    const n = haciaEnSuelo(A.p, Bc.p), mA = A.tipo === 'pelota' ? 1 : 3, mB = Bc.tipo === 'pelota' ? 1 : 3;
    A.p = desliza(A.p, mulS(n, -1), (toque - d) * mB / (mA + mB));
    Bc.p = desliza(Bc.p, haciaEnSuelo(Bc.p, add(Bc.p, n)), (toque - d) * mA / (mA + mB));
    const rel = dot(sub(Bc.v, A.v), n);
    if (rel < 0) { const imp = -1.7 * rel / (1 / mA + 1 / mB); A.v = sub(A.v, mulS(n, imp / mA)); Bc.v = add(Bc.v, mulS(n, imp / mB)); }
  }
}

// Matriz para dibujar cada cosa: pelota con su giro; cono de pie o tumbado sobre su base.
function matriz(c) {
  const u = c.p;
  if (c.tipo === 'pelota') {
    const [x, y, z] = c.ejes;
    return basis(x, y, z, mulS(u, R + c.h + PELOTA));
  }
  let [x, , z] = c.ejes;
  x = norm(sub(x, mulS(u, dot(x, u)))); z = cross(x, u);
  let y = u;
  if (c.eje) { x = gira(x, c.eje, c.caida); y = gira(y, c.eje, c.caida); z = gira(z, c.eje, c.caida); }
  return basis(x, y, z, mulS(u, R + Math.sin(c.caida) * 0.28));
}

Isla.objetos = { creaObjetos, avanza, matriz };
})();
