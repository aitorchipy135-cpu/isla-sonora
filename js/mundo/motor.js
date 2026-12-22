// Motor 3D mínimo escrito con la API WebGL del navegador. Sin librerías.
// Sabe cuatro cosas: guardar mallas, pintar el cielo, dibujar una malla con su contorno y calcular sombras.
(function () {
'use strict';

const SIN_CORTE = [0, 0, 0, 1e9], QUIETO = [0, 0];
const { VERTICES, COLOR, CIELO_VERTICES, CIELO_COLOR, SOMBRA_VERTICES, SOMBRA_COLOR } = Isla.shaders;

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
    this.sombra = this.#programa(SOMBRA_VERTICES, SOMBRA_COLOR);
    this.mapa = this.#mapaDeSombras();
    this.pantalla = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.pantalla);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);

    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, rotulos);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }

  // Una textura donde el sol «dibuja» lo lejos que está cada cosa. Va en la unidad de textura 1 (la 0 es la de los rótulos).
  #mapaDeSombras() {
    const gl = this.gl, n = Math.min(2048, gl.getParameter(gl.MAX_TEXTURE_SIZE));
    const tex = gl.createTexture(), fbo = gl.createFramebuffer(), rb = gl.createRenderbuffer();
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, n, n, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach((f) => gl.texParameteri(gl.TEXTURE_2D, f, gl.NEAREST));
    [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach((w) => gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE));
    gl.activeTexture(gl.TEXTURE0);
    gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, n, n);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb);
    const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return ok ? { fbo, n } : null;   // si el navegador no puede, se juega sin sombras proyectadas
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
    else if (x.type === gl.SAMPLER_2D) gl.uniform1i(x.donde, v);
    else if (x.type === gl.FLOAT_VEC3) gl.uniform3fv(x.donde, v);
    else if (x.type === gl.FLOAT_VEC4) gl.uniform4fv(x.donde, v);
    else if (x.type === gl.FLOAT_VEC2) gl.uniform2fv(x.donde, v);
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
      Object.entries({ uVP: vp, uOjo: ojo, uDpr: this.dpr, uSombras: 1, uTexel: this.mapa ? 1 / this.mapa.n : 0, ...comunes }).forEach(([n, v]) => this.#envia(prog, n, v));
    }
  }

  #usaMalla(malla) {
    if (this.actual === malla) return;
    const gl = this.gl;
    gl.bindBuffer(gl.ARRAY_BUFFER, malla.buffer);
    let o = 0;
    ATRIBUTOS.forEach(([, n], i) => { gl.vertexAttribPointer(i, n, gl.FLOAT, false, 60, o * 4); o += n; });
    this.actual = malla;
  }

  // Paso de sombras: dibuja la lista [malla, matriz] desde el sol. Va ANTES de empieza().
  // Se dibujan las caras traseras (cullFace FRONT): así una superficie no se hace sombra a sí misma.
  sombras(luzVP, lista) {
    const gl = this.gl, S = this.mapa;
    if (!S) return false;
    gl.bindFramebuffer(gl.FRAMEBUFFER, S.fbo); gl.viewport(0, 0, S.n, S.n);
    gl.clearColor(1, 1, 1, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.cullFace(gl.FRONT);
    gl.useProgram(this.sombra.p); this.#envia(this.sombra, 'uLuzVP', luzVP);
    for (const [malla, M] of lista) { this.#usaMalla(malla); this.#envia(this.sombra, 'uM', M); gl.drawArrays(gl.TRIANGLES, 0, malla.n); }
    gl.cullFace(gl.BACK); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height); gl.clearColor(0, 0, 0, 1);
    return true;
  }

  // heroe: el personaje nunca se abre en trama aunque algo lo tape (ver tapa() en shaders.js).
  // seccion: [arriba x, y, z, límite]; se descarta lo que cumpla dot(posición, arriba) > límite. Sin ella, nada.
  // anda: [fase, apertura] de la zancada de un paseante (ver uAnda en shaders.js).
  dibuja(malla, M, { linea = true, alfa = 1, tinte = [1, 1, 1], borde = 1, heroe = false, seccion = SIN_CORTE, anda = QUIETO } = {}) {
    const gl = this.gl, h = heroe ? 1 : 0;
    this.#usaMalla(malla);
    gl.useProgram(this.relleno.p);
    this.#envia(this.relleno, 'uM', M); this.#envia(this.relleno, 'uAlpha', alfa); this.#envia(this.relleno, 'uTint', tinte); this.#envia(this.relleno, 'uRim', borde);
    this.#envia(this.relleno, 'uHeroeK', h); this.#envia(this.relleno, 'uSecc', seccion); this.#envia(this.relleno, 'uAnda', anda);
    gl.drawArrays(gl.TRIANGLES, 0, malla.n);
    if (!linea) return;
    // Contorno: la misma malla, inflada y vista por dentro, en color tinta.
    gl.cullFace(gl.FRONT); gl.useProgram(this.contorno.p); this.#envia(this.contorno, 'uM', M); this.#envia(this.contorno, 'uHeroeK', h); this.#envia(this.contorno, 'uSecc', seccion); this.#envia(this.contorno, 'uAnda', anda);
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
