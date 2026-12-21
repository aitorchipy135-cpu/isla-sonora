// Motor 3D mínimo escrito con la API WebGL del navegador. Sin librerías.
// Sabe tres cosas: guardar mallas, pintar el cielo y dibujar una malla con su contorno.
(function () {
'use strict';
const { VERTICES, COLOR, CIELO_VERTICES, CIELO_COLOR } = Isla.shaders;

// Cada vértice ocupa 15 números, en este orden (los escribe constructor.js).
const ATRIBUTOS = [['aP', 3], ['aN', 3], ['aO', 3], ['aC', 3], ['aE', 1], ['aU', 2]];

class Motor {
  constructor(canvas, rotulos) {
    const gl = this.gl = canvas.getContext('webgl', { antialias: true, alpha: false });
    if (!gl) throw new Error('Este navegador no tiene WebGL');
    this.canvas = canvas; this.dpr = 1;
    this.relleno = this.#programa(VERTICES, COLOR);
    this.contorno = this.#programa('#define CONTORNO\n' + VERTICES, '#define CONTORNO\n' + COLOR);
    this.cielo = this.#programa(CIELO_VERTICES, CIELO_COLOR);
    this.pantalla = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.pantalla);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);

    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, rotulos);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }

  #programa(vertices, color) {
    const gl = this.gl, p = gl.createProgram();
    for (const [tipo, codigo] of [[gl.VERTEX_SHADER, vertices], [gl.FRAGMENT_SHADER, color]]) {
      const s = gl.createShader(tipo);
      gl.shaderSource(s, codigo); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    ATRIBUTOS.forEach(([n], i) => gl.bindAttribLocation(p, i, n));   // mismas posiciones en todos los programas
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {};
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
      const { name, type } = gl.getActiveUniform(p, i);
      u[name.replace('[0]', '')] = { donde: gl.getUniformLocation(p, name), type };
    }
    return { p, u };
  }

  // Envía un valor al shader con la función que toca según su tipo.
  #envia({ u }, nombre, v) {
    const gl = this.gl, x = u[nombre];
    if (!x) return;
    if (x.type === gl.FLOAT_MAT4) gl.uniformMatrix4fv(x.donde, false, v);
    else if (x.type === gl.FLOAT_VEC3) gl.uniform3fv(x.donde, v);
    else gl.uniform1f(x.donde, v);
  }

  malla(B) {
    const gl = this.gl, buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(B.data), gl.STATIC_DRAW);
    return { buffer, n: B.data.length / 15 };
  }

  tamano(w, h, dpr) { this.canvas.width = w; this.canvas.height = h; this.dpr = dpr; this.gl.viewport(0, 0, w, h); }

  empieza(arriba, abajo, estrellas) {
    const gl = this.gl;
    this.actual = null;
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);
    gl.useProgram(this.cielo.p);
    Object.entries({ uTop: arriba, uBot: abajo, uStars: estrellas, uDpr: this.dpr }).forEach(([n, v]) => this.#envia(this.cielo, n, v));
    gl.bindBuffer(gl.ARRAY_BUFFER, this.pantalla);
    for (let i = 1; i < ATRIBUTOS.length; i++) gl.disableVertexAttribArray(i);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE);
    for (let i = 1; i < ATRIBUTOS.length; i++) gl.enableVertexAttribArray(i);
  }

  camara(vp, ojo, comunes) {
    for (const prog of [this.relleno, this.contorno]) {
      this.gl.useProgram(prog.p);
      Object.entries({ uVP: vp, uOjo: ojo, uDpr: this.dpr, ...comunes }).forEach(([n, v]) => this.#envia(prog, n, v));
    }
  }

  dibuja(malla, M, { linea = true, alfa = 1, tinte = [1, 1, 1], borde = 1 } = {}) {
    const gl = this.gl;
    if (this.actual !== malla) {
      gl.bindBuffer(gl.ARRAY_BUFFER, malla.buffer);
      let o = 0;
      ATRIBUTOS.forEach(([, n], i) => { gl.vertexAttribPointer(i, n, gl.FLOAT, false, 60, o * 4); o += n; });
      this.actual = malla;
    }
    gl.useProgram(this.relleno.p);
    this.#envia(this.relleno, 'uM', M); this.#envia(this.relleno, 'uAlpha', alfa); this.#envia(this.relleno, 'uTint', tinte); this.#envia(this.relleno, 'uRim', borde);
    gl.drawArrays(gl.TRIANGLES, 0, malla.n);
    if (!linea) return;
    // Contorno: la misma malla, inflada y vista por dentro, en color tinta.
    gl.cullFace(gl.FRONT); gl.useProgram(this.contorno.p); this.#envia(this.contorno, 'uM', M);
    gl.drawArrays(gl.TRIANGLES, 0, malla.n);
    gl.cullFace(gl.BACK);
  }

  mezcla(modo) {
    const gl = this.gl;
    if (modo === 'no') { gl.disable(gl.BLEND); gl.enable(gl.CULL_FACE); gl.depthMask(true); return; }
    gl.enable(gl.BLEND); gl.depthMask(false);
    if (modo === 'suma') { gl.blendFunc(gl.SRC_ALPHA, gl.ONE); gl.disable(gl.CULL_FACE); }
    else gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  }
}

Isla.Motor = Motor;
})();
