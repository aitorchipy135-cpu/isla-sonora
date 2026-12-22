// El acabado «hecho a mano», en GLSL (el lenguaje de WebGL, que el navegador ya incluye).
// Luz en 3 bandas, sombra violeta, tramado, grano y contorno de grosor constante.
(function () {
'use strict';

const VERTICES = `
attribute vec3 aO, aC; attribute float aE; attribute vec2 aU;
attribute vec3 aP, aN; uniform mat4 uM, uVP, uLuzVP; uniform vec3 uOjo, uPisa; uniform float uOut, uR, uT, uMueve;
uniform vec2 uAnda;   // paseantes: fase y apertura de la zancada (0, 0 = quieto)
varying vec3 vN, vW, vC; varying float vE; varying vec2 vU; varying vec4 vLuz;
void main() {
  vec3 p = aP, n = aN, o = aO;
  // Piernas (uv −21) y brazos (uv −22) de los paseantes: giran desde la cadera (0,88 m) o el hombro (1,36 m), cada lado
  // al revés (uv.y = ±1) y los brazos contra las piernas, como al andar. Así cada paseante sigue siendo un solo dibujo.
  if (aU.x < -20.5 && aU.x > -22.5 && uAnda.y > 0.) {
    bool pierna = aU.x > -21.5;
    float ang = sin(uAnda.x) * uAnda.y * aU.y * (pierna ? -1. : .8), y0 = pierna ? .88 : 1.36, c = cos(ang), s = sin(ang);
    p = vec3(p.x, y0 + (p.y - y0) * c - p.z * s, (p.y - y0) * s + p.z * c);
    n = vec3(n.x, n.y * c - n.z * s, n.y * s + n.z * c); o = vec3(o.x, o.y * c - o.z * s, o.y * s + o.z * c);
  }
  vec4 w = uM * vec4(p, 1.);
  // Público que reacciona: quien está a menos de unos 3 m del personaje salta, cada uno a su ritmo.
  // El uv guarda dónde está cada persona (a, b): así salta entera, sin deformarse.
  if (aU.x < -500.) {
    float a = radians(-aU.x - 1000.), b = radians(aU.y);
    vec3 ancla = vec3(sin(a) * cos(b), cos(a), sin(a) * sin(b));
    float k = 1. - smoothstep(1.6, 3.6, distance(ancla * uR, uPisa));
    w.xyz += ancla * abs(sin(uT * 8. + aU.y * 9.1 + aU.x * 3.7)) * .4 * k * uMueve;
  }
  #ifdef CONTORNO
    // Se infla con la distancia a la cámara: así la línea mide lo mismo en pantalla, cerca o lejos.
    w.xyz += (uM * vec4(o, 0.)).xyz * uOut * length(w.xyz - uOjo);
  #endif
  vW = w.xyz; vN = (uM * vec4(n, 0.)).xyz; vC = aC; vE = aE; vU = aU;
  vLuz = uLuzVP * w;                                         // dónde cae este punto en el mapa de sombras del sol
  gl_Position = uVP * w;
}`;

const COLOR = `precision highp float;
varying vec3 vN, vW, vC; varying float vE; varying vec2 vU; varying vec4 vLuz;
uniform vec3 uL, uSun, uAmb, uFog, uInk, uTint;
uniform vec3 uOjo;
uniform float uFogN, uFogF, uEmK, uAlpha, uRim, uDpr, uR, uSombraK, uTexel;
uniform sampler2D uTex, uSombras; uniform vec3 uPLp[4]; uniform vec3 uPLc[4];
uniform vec3 uHeroe; uniform float uCorte, uHeroeK, uT;
uniform vec4 uSecc;   // corte de sección (la lona de la carpa): se quita lo que queda por encima del plano
// Pantallas de escenario: ecualizador de barras por escalones, en hueso con el pico en tinta, sobre el color de la pantalla.
vec3 pantalla(vec2 uv, vec3 base) {
  uv.y = 1. - uv.y;
  float n = 14., i = floor(uv.x * n), x = fract(uv.x * n);
  float alto = .12 + .74 * abs(sin(uT * (1.7 + mod(i, 3.) * .6) + i * 1.3 + base.b * 6.));
  alto = floor(alto * 8.) / 8.;                                   // sube y baja a saltos, como un vúmetro
  vec3 c = base;
  if (x > .2 && x < .8 && uv.y > .08 && uv.y < alto) c = uv.y > alto - .07 ? uInk : vec3(1., .965, .9);
  if (uv.y < .04 || uv.y > .96 || uv.x < .02 || uv.x > .98) c = uInk;   // marco
  return c;
}
float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
// Lo que queda entre la cámara y el personaje (público, árboles, farolas) se abre en puntos,
// con la misma trama de 5 px que los carteles: se ve a través sin que desaparezca de golpe.
bool tapa(vec2 px) {
  if (uCorte <= 0. || uHeroeK > .5 || length(vW) - uR < .15) return false;   // ni el personaje ni el suelo
  // Hasta 30 cm más allá de su pecho: también se abre quien esté pegado a él o lo atraviese.
  vec3 d = uHeroe - uOjo; float L = length(d), t = dot(vW - uOjo, d) / (L * L), fin = 1. + .3 / L;
  if (t <= 0. || t >= fin) return false;
  float r = length(vW - uOjo - d * t);
  float k = (1. - smoothstep(.8, 1.3, r)) * smoothstep(fin, fin - .5 / L, t) * uCorte;
  return length(fract(px / 5.) - .5) * 1.414 < k * .96;
}
float profundidad(vec2 p) { return dot(texture2D(uSombras, p), vec4(1., 1. / 255., 1. / 65025., 1. / 16581375.)); }
// 1 = le da el sol, 0 = a la sombra. Promedia 9 muestras: el borde de la sombra sale suave, como difuminado a lápiz.
float sol(float d) {
  vec3 p = vLuz.xyz * .5 + .5;
  if (uSombraK <= 0. || p.x < 0. || p.x > 1. || p.y < 0. || p.y > 1.) return 1.;
  float sesgo = .0012 + .002 * (1. - clamp(d, 0., 1.)), s = 0.;
  for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) s += step(p.z - sesgo, profundidad(p.xy + vec2(x, y) * uTexel * 1.5));
  return mix(1., s / 9., uSombraK);
}
void main() {
  vec2 px = gl_FragCoord.xy / uDpr;
  float g = (h(floor(px)) - .5) * .075;                       // grano de cartel
  if (tapa(px)) discard;
  if (dot(vW, uSecc.xyz) > uSecc.w) discard;
  #ifdef CONTORNO
    gl_FragColor = vec4(uInk + g * .6, 1.);
  #else
    vec3 base = vC * uTint;
    if (vU.x >= 2.) base = pantalla(vU - vec2(2., 0.), base);
    else if (vU.x >= 0.) { vec4 t = texture2D(uTex, vU); base = mix(base, uInk, t.a); }
    vec3 n = normalize(vN), v = normalize(uOjo - vW), arriba = normalize(vW);
    float d = dot(n, uL);
    // Tres bandas, con el canto suavizado (pincel, no tijera). La sombra proyectada baja a la banda oscura.
    float b = .55 * smoothstep(-.1, -.02, d) + .45 * smoothstep(.36, .46, d);
    b *= sol(d);
    vec3 col = base * (uAmb + uSun * b);                       // el ambiente tira a violeta
    // Contacto con el suelo: las caras verticales se oscurecen al llegar abajo (da peso a los objetos).
    float alto = length(vW) - uR;
    col *= mix(1., mix(.68, 1., smoothstep(0., 1.8, alto)), 1. - smoothstep(.75, .95, dot(n, arriba)));
    if (b < .1 && mod(px.x - px.y, 7.) < 1.6) col *= .9;       // tramado en la banda oscura
    // (Sin brillo de borde: el reflejo en el canto es lo que daba aspecto de plastilina.)
    // Focos de zona: de noche cada escenario baña su explanada con su color (también por escalones).
    // Alcance de unos 20 m; la luz envuelve (media Lambert) para que llegue al suelo aunque el foco esté bajo.
    for (int i = 0; i < 4; i++) {
      vec3 lv = uPLp[i] - vW; float ld = length(lv);
      float li = (dot(n, lv / ld) * .5 + .5) * 1.6 / (1. + ld * ld * .005);
      li = floor(min(li, 1.) * 3.) / 3.;
      col += base * uPLc[i] * li;
    }
    col = mix(col, base * 1.08 + .05, vE * uEmK);
    col = mix(col, uFog, smoothstep(uFogN, uFogF, length(vW - uOjo)) * .9);
    gl_FragColor = vec4(col + g, uAlpha);
  #endif
}`;

// Mapa de sombras: el mundo visto desde el sol, guardando solo la distancia (repartida en los 4 canales RGBA para tener precisión).
const SOMBRA_VERTICES = 'attribute vec3 aP; uniform mat4 uM, uLuzVP; void main() { gl_Position = uLuzVP * uM * vec4(aP, 1.); }';
const SOMBRA_COLOR = `precision highp float;
void main() {
  vec4 e = fract(gl_FragCoord.z * vec4(1., 255., 65025., 16581375.));
  gl_FragColor = e - e.yzww * vec4(1. / 255., 1. / 255., 1. / 255., 0.);
}`;

const CIELO_VERTICES = 'attribute vec2 aP; varying vec2 vP; void main() { vP = aP; gl_Position = vec4(aP, .999, 1.); }';

// Cielo en 30 escalones, con estrellas de noche.
const CIELO_COLOR = `precision highp float;
varying vec2 vP; uniform vec3 uTop, uBot; uniform float uStars, uDpr;
float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  vec2 px = gl_FragCoord.xy / uDpr;
  vec3 c = mix(uBot, uTop, smoothstep(-.6, 1., vP.y));
  c = floor(c * 30. + .5) / 30.;
  float s = h(floor(px / 3.));
  if (s > .9965 && vP.y > -.2) c = mix(c, vec3(1., .96, .85), uStars * (s - .9965) / .0035);
  gl_FragColor = vec4(c + (h(floor(px) + 3.) - .5) * .06, 1.);
}`;

Isla.shaders = { VERTICES, COLOR, CIELO_VERTICES, CIELO_COLOR, SOMBRA_VERTICES, SOMBRA_COLOR };
})();
