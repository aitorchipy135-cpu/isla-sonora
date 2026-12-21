// El acabado «hecho a mano», en GLSL (el lenguaje de WebGL, que el navegador ya incluye).
// Luz en 3 bandas, sombra violeta, tramado, grano y contorno de grosor constante.
(function () {
'use strict';

const VERTICES = `
attribute vec3 aO, aC; attribute float aE; attribute vec2 aU;
attribute vec3 aP, aN; uniform mat4 uM, uVP; uniform vec3 uOjo; uniform float uOut;
varying vec3 vN, vW, vC; varying float vE; varying vec2 vU;
void main() {
  vec4 w = uM * vec4(aP, 1.);
  #ifdef CONTORNO
    // Se infla con la distancia a la cámara: así la línea mide lo mismo en pantalla, cerca o lejos.
    w.xyz += (uM * vec4(aO, 0.)).xyz * uOut * length(w.xyz - uOjo);
  #endif
  vW = w.xyz; vN = (uM * vec4(aN, 0.)).xyz; vC = aC; vE = aE; vU = aU;
  gl_Position = uVP * w;
}`;

const COLOR = `precision highp float;
varying vec3 vN, vW, vC; varying float vE; varying vec2 vU;
uniform vec3 uL, uSun, uAmb, uFog, uInk, uTint;
uniform vec3 uOjo;
uniform float uFogN, uFogF, uEmK, uAlpha, uRim, uDpr;
uniform sampler2D uTex; uniform vec3 uPLp[4]; uniform vec3 uPLc[4];
float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  vec2 px = gl_FragCoord.xy / uDpr;
  float g = (h(floor(px)) - .5) * .075;                       // grano de cartel
  #ifdef CONTORNO
    gl_FragColor = vec4(uInk + g * .6, 1.);
  #else
    vec3 base = vC * uTint;
    if (vU.x >= 0.) { vec4 t = texture2D(uTex, vU); base = mix(base, uInk, t.a); }
    vec3 n = normalize(vN), v = normalize(uOjo - vW);
    float d = dot(n, uL);
    float b = d > .42 ? 1. : (d > -.05 ? .55 : 0.);            // tres bandas
    vec3 col = base * (uAmb + uSun * b);                       // el ambiente tira a violeta
    if (b < .1 && mod(px.x - px.y, 7.) < 1.6) col *= .9;       // tramado en la banda oscura
    float r = 1. - max(dot(n, v), 0.);
    if (r > .7 && d > -.3) col += uSun * .16 * uRim;
    for (int i = 0; i < 4; i++) {                              // focos de zona, también por escalones
      vec3 lv = uPLp[i] - vW; float ld = length(lv);
      float li = max(dot(n, lv / ld), 0.) * 10. / (3. + ld * ld * .6);
      li = floor(min(li, 1.) * 3.) / 3.;
      col += base * uPLc[i] * li;
    }
    col = mix(col, base * 1.08 + .05, vE * uEmK);
    col = mix(col, uFog, smoothstep(uFogN, uFogF, length(vW - uOjo)) * .9);
    gl_FragColor = vec4(col + g, uAlpha);
  #endif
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

Isla.shaders = { VERTICES, COLOR, CIELO_VERTICES, CIELO_COLOR };
})();
