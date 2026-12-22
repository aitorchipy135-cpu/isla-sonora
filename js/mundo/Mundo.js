// El mundo 3D. Usa motor.js (WebGL puro, sin librerías). No sabe nada de la interfaz: recibe órdenes y devuelve dónde está el personaje.
(function () {
'use strict';

const { R, D2R, I, T, RX, RY, RZ, mul, mulS, add, sub, dot, cross, norm, basis, persp, orto, lookAt, tp, hex, up, frame, mix3 } = Isla.mate;
const { C, CIELO } = Isla.paleta;
const { pintaRotulos } = Isla.rotulos;
const { SEC, ZONES, SOLID, ARBOLES, MOBILIARIO, secAt, rnd, reiniciaAzar, WHEEL, HUB, CABINA, CARPA, construyeRecinto } = Isla.recinto;
const { construyePersonajes, artista, aspecto, GRUPOS, CUERPO } = Isla.personajes;
const { Builder } = Isla.constructor;

const PIXELES_CONTORNO = 2.4, FOV = 54,   // contorno más fino que en la V1 (3,2): con personas a escala real, el grueso las volvía muñecos
      LIMITE = 60 * D2R;   // LIMITE: hasta dónde se anda (60° = ya en la arena de la playa)
const K = R / 52;   // el planeta se diseñó con radio 52; lo que se mide desde fuera (portada, sol, luna) crece con él
// Plano de portada. Es el mismo encuadre que img/poster*.jpg, para que al pulsar COMENZAR no haya salto.
// La cámara se acerca algo menos de lo que crece el planeta (KP < K): así el recinto se ve grande en la portada.
const KP = K * 0.78;
const PORTADA = { ancho: { ojo: [-92 * KP, 92 * KP, 26 * KP], mira: [0, 69 * K, 0] }, alto: { ojo: [-118 * KP, 118 * KP, 33 * KP], mira: [0, 73 * K, 0] } };
const SOL = norm([-0.35, 0.85, 0.55]);   // dirección de la que viene la luz (fija en el mundo)
// Dónde se pone el artista en cada escenario: delante del centro, de cara al público, sobre la tarima (a, b, z hacia la plaza, altura).
const EN_ESCENA = { main: [21, 0, 2.3, 1.1], s2: [24, 120, 1.8, 1], s3: [24, -120, 1.6, 1] };
const escala = (k) => [k, 0, 0, 0, 0, k, 0, 0, 0, 0, k, 0, 0, 0, 0, 1];

const suave = (k) => k * k * (3 - 2 * k);
const VUELTA = Math.PI * 2, PASO_CABINA = VUELTA / 8, GIRO_NORIA = 0.25;   // 8 cabinas; la noria da una vuelta cada 25 s
const resto = (x) => ((x % VUELTA) + VUELTA) % VUELTA;
const HACES_CARPA = [[-1.4, hex(C.violet)], [-0.5, hex(C.pink)], [0.5, hex(C.lilac)], [1.4, hex(C.pink)]];

class Mundo {
  // Carga la tipografía de los rótulos y después construye. Devuelve null si no hay WebGL.
  static async crear(canvas, opciones = {}) {
    await document.fonts.load("40px 'Bungee'", 'ISLA¿?');
    try { return new Mundo(canvas, opciones); } catch (e) { console.warn('Sin WebGL:', e); return null; }
  }

  constructor(canvas, { calma = false, entrada = true } = {}) {
    this.calma = calma;                       // prefers-reduced-motion
    this.motor = new Isla.Motor(canvas, pintaRotulos());
    this.aspecto = 1; this.outK = 0;
    this.escala = 1; this.medida = [1, 1];   // escala: parte de la resolución con que se dibuja el 3D (la baja la fluidez)

    this.p = [0, 1, 0]; this.f = [1, 0, 0]; this.camF = [1, 0, 0];
    this.h = 0; this.vh = 0; this.paso = 0; this.vel = 0; this.t = 0;
    this.giroV = 0; this.inclina = 0; this.ladea = 0;   // giro con arranque y frenada; el cuerpo se inclina al correr y al girar
    this.noche = false; this.nocheK = 0;
    this.vuelo = entrada && !calma ? 0 : 1;   // 0→1: la cámara baja del planeta al personaje
    this.charla = false; this.charlaK = 0;    // 0→1: la cámara vuela al plano de la conversación con Maru
    this.brazo = 1;                           // 1 = cámara a su distancia; menos = recogida porque detrás hay algo sólido
    this.giroNoria = 0;                       // ángulo de la rueda (con movimiento reducido no gira)
    this.noria = null; this.noriaK = 0;       // viaje en noria; noriaK 0→1: la cámara pasa a la cabina
    this.eventos = [];                        // lo que la interfaz tiene que saber: 'cima' (llegó arriba) y 'fin' (bajó)
    this.solidos = SOLID.filter((s) => !s.carpa).map((s) => ({ c: up(s.a, s.b), rr: s.r * D2R + 0.7 / R }));   // 70 cm de margen
    // Carpa secreta: se entra por la puerta. enCarpa recuerda de qué lado de la lona estás; carpaK 0→1 abre el corte.
    this.carpaC = up(CARPA.a, CARPA.b); this.carpaF = frame(CARPA.a, CARPA.b, 0, 0); this.enCarpa = false; this.carpaK = 0;

    this.#construye();
  }

  #construye() {
    reiniciaAzar();
    const m = (B) => this.motor.malla(B), rec = construyeRecinto(), per = construyePersonajes();
    this.g = {
      recinto: m(rec.world), caminos: m(rec.decals), rotor: m(rec.rotor), cabinas: rec.cabinas.map(m), nubes: m(per.clouds),
      sol: m(per.sunM), luna: m(per.moonM), pierna: m(per.legM), brazo: m(per.armM), heroe: m(per.hero), maru: m(per.maru),
      haz: m(per.beamM), sombra: m(per.shadowM)
    };
    // Pelotas y conos (objetos.js): se crean después del público para no cambiar dónde cae cada persona.
    Object.assign(this.g, { lona: m(rec.carpa.lona), baldosas: rec.carpa.baldosas.map(m), bola: m(rec.carpa.bola), dj: m(per.dj), baile: per.baile.map(m) });
    const obj = Isla.objetos.creaObjetos();
    this.g.pelota = m(obj.pelota); this.g.cono = m(obj.cono); this.cosas = obj.cosas;
    const g = this.g;
    this.maruM = frame(per.MARU[0], per.MARU[1], 0, 0);
    this.maruP = mulS(up(per.MARU[0], per.MARU[1]), R);
    const tipos = new Map(per.crowdM.map((B) => [B, m(B)]));
    // El público va en GRUPOS mallas; cada una bota con su ritmo (ver dibuja()).
    this.publico = per.publico.map((B, i) => ({ malla: m(B), ph: i / GRUPOS * 6.28 + rnd(), sp: 6 + rnd() * 2 }));
    g.sentados = m(per.sentados);
    this.paseantes = per.strollers.map((c) => ({ ...c, malla: tipos.get(c.m) }));
    // Troncos, jardineras, farolas y mantas: se rodean (se resbala por su borde). 30 cm de margen para el cuerpo.
    this.troncos = ARBOLES.concat(MOBILIARIO).filter((o) => o.tronco).map((o) => ({ c: up(o.a, o.b), rr: (o.tronco + 0.3) / R }));
    this.haces = per.STAGES.flatMap((s, j) => s.xs.map((x, i) => ({ s, x, i, j, tinte: hex(s.cols[i]) })));
    this.focos = per.PLIGHTS.map((q) => ({ p: mulS(up(q[0], q[1]), R + q[2]), c: q[3] }));
  }

  tamano(ancho, alto) {
    this.medida = [ancho, alto];
    // Con menos escala hay menos píxeles que pintar; dpr sigue midiendo píxeles de pantalla, así la trama y el grano no cambian de tamaño.
    const dpr = Math.min(window.devicePixelRatio || 1, 2) * this.escala;
    this.motor.tamano(Math.round(ancho * dpr), Math.round(alto * dpr), dpr);
    this.outK = PIXELES_CONTORNO * 2 * Math.tan(FOV * D2R / 2) / alto;   // el contorno se mide en píxeles de pantalla
    this.aspecto = ancho / alto;
  }

  ponEscala(k) { if (k === this.escala) return; this.escala = k; this.tamano(...this.medida); }
  // Quién toca ahora en cada escenario: { main: { id, look }, … }. Cada artista se construye la primera vez que sale y se guarda.
  ponArtistas(r) {
    this.mallasArtista = this.mallasArtista || new Map();
    this.artistas = Object.entries(r).map(([esc, { id, look }], i) => {
      if (!this.mallasArtista.has(id)) { const B = Builder(); artista(B, aspecto(look), 10, look.objeto === 'cascos'); this.mallasArtista.set(id, this.motor.malla(B)); }
      const [a, b, z, y] = EN_ESCENA[esc];
      return { malla: this.mallasArtista.get(id), M: Isla.mate.sobre(a, b, 0, z, 0, y), ph: i * 1.7 };
    });
  }
  ponNoche(si, alMomento = false) { this.noche = si; if (alMomento) this.nocheK = si ? 1 : 0; }
  ponEn(a, b, rumbo = 0) { const F = frame(a, b, rumbo, 0); this.p = up(a, b); this.enCarpa = this.#carpa().d < CARPA.r; this.f = norm([F[8], F[9], F[10]]); this.camF = this.f.slice(); }
  miraA(a, b) { const q = up(a, b); this.f = norm(sub(q, mulS(this.p, dot(q, this.p)))); this.camF = this.f.slice(); }
  // Hablar con Maru: el personaje se gira hacia ella y la cámara vuela a un plano por encima del hombro (pantalla 04).
  conversa(si) {
    this.charla = si;
    if (si) { const q = sub(this.maruP, mulS(this.p, dot(this.maruP, this.p))); if (Math.hypot(...q) > 1e-6) this.f = norm(q); }
    if (this.calma) this.charlaK = si ? 1 : 0;   // con movimiento reducido, corte directo
  }
  // ---- Noria ----
  get enNoria() { return !!this.noria; }
  // Matriz del suelo de la cabina i: de ahí cuelga el personaje mientras va montado.
  #cabina(i) {
    const an = this.giroNoria + i * PASO_CABINA;
    return mul(WHEEL, T(Math.cos(an) * CABINA.r, HUB + Math.sin(an) * CABINA.r + 0.2 + CABINA.suelo, CABINA.z));
  }
  // Cuánto le falta a la cabina i para estar abajo del todo: 0 abajo, π arriba.
  #altura(i) { return resto(this.giroNoria + i * PASO_CABINA + Math.PI / 2); }
  subeNoria() {
    if (this.noria) return;
    // La cabina que llega antes abajo (o la que acaba de pasar, si aún está cerca).
    let i = 0, mejor = Infinity;
    for (let j = 0; j < 8; j++) { const r = this.#altura(j), d = Math.min(VUELTA - r, r * 4); if (d < mejor) { mejor = d; i = j; } }
    const x = mulS(cross(this.f, this.p), -1);
    this.noria = { fase: 'sube', k: 0, i, suelo: basis(x, this.p, this.f, mulS(this.p, R)), desde: { p: this.p, f: this.f }, recorrido: 0, antes: this.#altura(i), cima: false, prisa: false };
    this.vel = 0; this.vh = 0; this.h = 0;
    if (this.calma) {   // sin movimiento: directamente arriba, con la rueda quieta
      this.giroNoria = Math.PI / 2 - i * PASO_CABINA;
      Object.assign(this.noria, { fase: 'gira', k: 1, cima: true, antes: Math.PI }); this.eventos.push('cima');
    }
  }
  bajaNoria() {
    const n = this.noria; if (!n || n.fase !== 'gira') return;
    if (this.calma) Object.assign(n, { fase: 'baja', k: 0 }); else n.prisa = true;   // con prisa la rueda acelera hasta dejarte abajo
  }
  #viaje(dt) {
    const n = this.noria, cab = this.#cabina(n.i), salto = this.calma ? 1 : dt / 0.9;
    if (n.fase === 'sube') { n.k = Math.min(1, n.k + salto); if (n.k === 1) { n.fase = 'gira'; n.antes = this.#altura(n.i); } }
    else if (n.fase === 'gira') {
      const r = this.#altura(n.i);
      n.recorrido += resto(r - n.antes);
      if (!n.cima && n.antes < Math.PI && r >= Math.PI) { n.cima = true; this.eventos.push('cima'); }
      if (n.recorrido > Math.PI && r < n.antes) { n.fase = 'baja'; n.k = 0; n.prisa = false; }   // otra vez abajo: se acabó la vuelta
      n.antes = r;
    } else {
      n.k = Math.min(1, n.k + salto);
      if (n.k === 1) {
        this.p = n.desde.p; this.f = n.desde.f; this.camF = this.f; this.h = 0; this.vh = 0;
        this.noria = null; this.eventos.push('fin'); return;
      }
    }
    // Al subir y al bajar, un salto en arco entre el suelo y la cabina.
    const k = n.fase === 'gira' ? 1 : suave(n.fase === 'sube' ? n.k : 1 - n.k), A = n.suelo;
    const col = (M, c) => [M[c * 4], M[c * 4 + 1], M[c * 4 + 2]];
    const pos = add(mix3(col(A, 3), col(cab, 3), k), mulS(col(cab, 1), Math.sin(k * Math.PI) * 2));
    const ey = norm(mix3(col(A, 1), col(cab, 1), k)), ez0 = norm(mix3(col(A, 2), col(cab, 2), k)), ex = norm(cross(ey, ez0));
    this.heroeM = basis(ex, ey, cross(ex, ey), pos);
    const L = Math.hypot(...pos); this.p = mulS(pos, 1 / L); this.h = L - R;
    // Cámara del viaje: por encima del hombro, delante de la rueda (más atrás, los radios se cruzarían). Desde tan cerca,
    // el personaje y la plaza no caben si se mira a la plaza: se apunta a medio camino entre los dos.
    // En vertical la cámara va más alta: el personaje abajo, la plaza arriba.
    const X = col(cab, 0), U = col(cab, 1), Z = col(cab, 2), retrato = this.aspecto < 0.8;
    const ojo = add(add(add(pos, mulS(Z, -2.5)), mulS(U, retrato ? 4.4 : 2.8)), mulS(X, retrato ? 1 : 2));   // en vertical, a un lado del eje: si no, se ve el eje enorme
    const aPecho = norm(sub(add(pos, mulS(U, 1.1)), ojo)), aPlaza = norm(sub([0, R + 2, 0], ojo));
    this.planoNoria = { ojo, mira: add(ojo, mulS(norm(add(aPecho, mulS(aPlaza, 1.3))), 10)), arriba: U };   // algo más de plaza que de personaje
  }

  irA(id) { if (this.noria) { this.noria = null; this.noriaK = 0; this.h = 0; } const z = ZONES.find((x) => x.id === id); if (!z) return; this.ponEn(Math.max(0.5, z.a - z.r * 0.75), z.b); this.miraA(z.a, z.b); this.vuelo = 1; }

  // Cuánto debe sonar cada pista (0..1) desde donde estás: cada escenario se oye de cerca y se pierde a unos 40 m;
  // la carpa solo se oye bien dentro (fuera, apagada, como a través de la lona) y dentro tapa a los escenarios.
  oido() {
    const d = (a, b) => Math.acos(Math.min(1, dot(this.p, up(a, b)))) * R;
    const cae = (x, cerca, lejos) => 1 - suave(Math.max(0, Math.min(1, (x - cerca) / (lejos - cerca))));
    const fuera = this.enCarpa ? 0.12 : 1;
    return {
      main: cae(d(21, 0), 12, 46) * fuera, s2: cae(d(24, 120), 10, 40) * fuera, s3: cae(d(24, -120), 10, 40) * fuera,
      sec: this.enCarpa ? 1 : 0.3 * cae(d(CARPA.a, CARPA.b), 8, 22)
    };
  }

  zonaColor() {
    const a = Math.acos(Math.max(-1, Math.min(1, this.p[1]))) / D2R, b = Math.atan2(this.p[2], this.p[0]) / D2R;
    return secAt(a, b)?.id ?? null;
  }
  cerca() {
    if (this.noria) return null;
    let mejor = null, dm = Infinity;
    for (const z of ZONES) { const d = Math.acos(Math.min(1, dot(this.p, up(z.a, z.b)))) / D2R; if (d < z.r && d < dm) { dm = d; mejor = z.id; } }
    return mejor;
  }

  // Distancia (m) al centro de la carpa y dirección desde él, en el suelo.
  #carpa() {
    const c = this.carpaC, d = Math.acos(Math.min(1, dot(this.p, c))) * R;
    const q = sub(this.p, mulS(c, dot(this.p, c))), L = Math.hypot(...q);
    return { d, t: L > 1e-9 ? mulS(q, 1 / L) : this.f };
  }
  #choca() {
    // La lona de la carpa: se atraviesa solo por la puerta (delante, mirando a la plaza).
    const { d, t } = this.#carpa(), F = this.carpaF;
    if (Math.abs(d - CARPA.r) < 0.5) {
      const lateral = Math.abs(dot(t, [F[0], F[1], F[2]])) * d, delante = dot(t, [F[8], F[9], F[10]]) > 0;
      if (!(delante && lateral < CARPA.puerta)) {
        const rd = (this.enCarpa ? CARPA.r - 0.5 : CARPA.r + 0.5) / R, c = this.carpaC;
        this.p = norm(add(mulS(c, Math.cos(rd)), mulS(t, Math.sin(rd))));
      }
    }
    // Dentro, la cabina y los altavoces del fondo hacen de tope: no se pasa de 3,45 m detrás del centro.
    if (this.enCarpa) {
      const fondo = dot(t, [F[8], F[9], F[10]]) * d;
      if (fondo < -3.45) { const z = [F[8], F[9], F[10]], q = norm(add(mulS(t, d), mulS(z, -3.45 - fondo))), dd = Math.hypot(...add(mulS(t, d), mulS(z, -3.45 - fondo))); this.p = norm(add(mulS(this.carpaC, Math.cos(dd / R)), mulS(q, Math.sin(dd / R)))); }
    }
    for (const s of SOLID) {
      if (s.carpa) continue;
      const c = up(s.a, s.b), rr = s.r * D2R;
      if (Math.acos(Math.min(1, dot(this.p, c))) < rr) {
        const t = norm(sub(this.p, mulS(c, dot(this.p, c))));
        this.p = norm(add(mulS(c, Math.cos(rr)), mulS(t, Math.sin(rr))));
      }
    }
    for (const s of this.troncos) {
      if (Math.acos(Math.min(1, dot(this.p, s.c))) < s.rr) {
        const t = norm(sub(this.p, mulS(s.c, dot(this.p, s.c))));
        this.p = norm(add(mulS(s.c, Math.cos(s.rr)), mulS(t, Math.sin(s.rr))));
      }
    }
    if (Math.acos(Math.max(-1, Math.min(1, this.p[1]))) > LIMITE) {
      const t = norm([this.p[0], 0, this.p[2]]);
      this.p = [t[0] * Math.sin(LIMITE), Math.cos(LIMITE), t[2] * Math.sin(LIMITE)];
    }
    this.f = norm(sub(this.f, mulS(this.p, dot(this.f, this.p))));
  }

  // orden = { avance: -1..1, giro: -1..1, arrastre: radianes, corre, salta }
  avanza(dt, { avance = 0, giro = 0, arrastre = 0, corre = false, salta = false } = {}) {
    this.t += dt;
    this.nocheK += ((this.noche ? 1 : 0) - this.nocheK) * Math.min(1, dt * 2.5);
    this.vuelo = Math.min(1, this.vuelo + dt / 2.4);
    if (!this.calma) this.charlaK = Math.max(0, Math.min(1, this.charlaK + (this.charla ? dt : -dt) / 0.9));   // vuelo de 0,9 s
    if (!this.calma) this.giroNoria += dt * GIRO_NORIA * (this.noria?.prisa ? 5 : 1);
    if (!this.calma) this.noriaK = Math.max(0, Math.min(1, this.noriaK + (this.noria ? dt : -dt) / 1.2));
    else this.noriaK = this.noria ? 1 : 0;
    if (this.noria) {   // montado: no se anda; el viaje mueve al personaje
      this.#viaje(dt); this.vel = 0; this.giroV = 0;
      Isla.objetos.avanza(this.cosas, dt, { p: this.p, f: this.f, vel: 0, h: this.h }, LIMITE / D2R);
      return;
    }
    // Giro: la velocidad de giro llega a su valor en ~0,1 s y se frena igual (antes arrancaba y paraba en seco).
    this.giroV += (giro * 2.6 - this.giroV) * Math.min(1, dt * 12);
    const g = this.giroV * dt + arrastre;
    if (g) this.f = norm(add(mulS(this.f, Math.cos(g)), mulS(cross(this.p, this.f), -Math.sin(g))));
    // m/s: trote y carrera (un poco más rápido que en la vida real). Hacia atrás, despacio: es un paso atrás, no una carrera.
    const quiere = avance > 0 ? (corre ? 9 : 5.5) : avance < 0 ? -2.4 : 0;
    this.vel += (quiere - this.vel) * Math.min(1, dt * (quiere ? 6 : 9));
    const th = this.vel * dt / R;
    if (Math.abs(th) > 1e-6) {
      const np = norm(add(mulS(this.p, Math.cos(th)), mulS(this.f, Math.sin(th))));
      this.f = norm(sub(mulS(this.f, Math.cos(th)), mulS(this.p, Math.sin(th))));
      this.p = np; this.#choca();
    }
    // Zancada: cadencia de persona (unos 3 pasos/s al trote, casi 4 corriendo). Hacia atrás, las piernas van hacia atrás.
    const rapidez = Math.abs(this.vel), cadencia = 1.8 + 0.22 * rapidez;
    this.paso += dt * Math.PI * cadencia * Math.sign(this.vel) * Math.min(1, rapidez / 2);
    const s = (x) => Math.min(1, dt * 8) * x;
    this.inclina += s(Math.max(0, this.vel) / 9 * 0.1 - this.inclina);                                         // hacia delante al correr
    this.ladea += s(Math.max(-0.12, Math.min(0.12, this.giroV * Math.max(0, this.vel) * 0.012)) - this.ladea);   // hacia dentro de la curva
    if (salta && this.h === 0) this.vh = 6.5;   // ≈ 80 cm de salto
    this.vh -= 26 * dt; this.h = Math.max(0, this.h + this.vh * dt); if (this.h === 0) this.vh = Math.max(0, this.vh);
    const k = 1 - Math.exp(-dt * 5.5);   // la cámara sigue al personaje sin ir tan rezagada al girar (y igual a 30 que a 144 fps)
    this.camF = norm(add(mulS(this.camF, 1 - k), mulS(this.f, k)));
    this.camF = norm(sub(this.camF, mulS(this.p, dot(this.camF, this.p))));
    Isla.objetos.avanza(this.cosas, dt, { p: this.p, f: this.f, vel: this.vel, h: this.h }, LIMITE / D2R);
    // Carpa: dentro o fuera (solo cambia lejos de la lona, que se cruza por la puerta). La lona se abre al acercarte a la
    // puerta o al estar dentro, y se cierra cuando ya te has alejado lo bastante para que la cámara también esté fuera.
    const { d } = this.#carpa();
    if (Math.abs(d - CARPA.r) >= 0.5 && (d < CARPA.r) !== this.enCarpa) { this.enCarpa = d < CARPA.r; this.eventos.push(this.enCarpa ? 'dentro' : 'fuera'); }
    const abierta = this.enCarpa || d < CARPA.r + 1.5 || (this.carpaK > 0 && d < CARPA.r + 8);
    this.carpaK = this.calma ? (abierta ? 1 : 0) : Math.max(0, Math.min(1, this.carpaK + (abierta ? dt : -dt) / 0.8));
    // Brazo de cámara: se recoge deprisa (para no asomar dentro de una caseta) y se estira despacio (para no marear).
    const libre = this.#brazoLibre();
    this.brazo += (libre - this.brazo) * Math.min(1, dt * (libre < this.brazo ? 14 : 2.5));
  }

  // Qué parte del brazo está libre: recorre el suelo desde el personaje hacia atrás hasta topar con algo sólido.
  #brazoLibre() {
    const dist = this.aspecto < 0.8 ? 8.6 : 7.4, H = mulS(this.p, R);
    for (let i = 1; i <= 16; i++) {
      const q = norm(sub(H, mulS(this.camF, dist * i / 16)));
      if (this.solidos.some((s) => Math.acos(Math.min(1, dot(q, s.c))) < s.rr)) return Math.max(0.22, (i - 1) / 16);
    }
    return 1;
  }

  #camara() {
    const retrato = this.aspecto < 0.8;
    const dist = retrato ? 8.6 : 7.4, alto = retrato ? 5.4 : 4.2;   // detrás y por encima de una persona de 1,75 m
    // Con el brazo recogido, la cámara se acerca y sube: mira por encima de lo que hay detrás.
    let ojo = add(mulS(this.p, R + alto + (1 - this.brazo) * 3), mulS(this.camF, -dist * this.brazo));
    let mira = add(mulS(this.p, R + 0.6), mulS(this.camF, 3.2 * this.brazo)), arriba = this.p;   // mira algo por debajo de la cabeza: el personaje queda por encima del aviso «PULSA E»
    if (this.vuelo < 1) {
      const k = suave(this.vuelo), plano = retrato ? PORTADA.alto : PORTADA.ancho;
      ojo = mix3(plano.ojo, ojo, k); mira = mix3(plano.mira, mira, k); arriba = norm(mix3([0, 1, 0], arriba, k));
    }
    if (this.noriaK > 0 && this.planoNoria) {
      const k = suave(this.noriaK), c = this.planoNoria;
      ojo = mix3(ojo, c.ojo, k); mira = mix3(mira, c.mira, k); arriba = norm(mix3(arriba, c.arriba, k));
    }
    // En la noria el objetivo se abre un poco (más en vertical): caben a la vez la barquilla y la vista.
    const proy = persp((FOV + suave(this.noriaK) * (retrato ? 16 : 6)) * D2R, this.aspecto, 0.4, 1400);
    if (this.charlaK > 0) {
      const k = suave(this.charlaK), c = this.#planoCharla(retrato);
      ojo = mix3(ojo, c.ojo, k); mira = mix3(mira, c.mira, k);
      // Desplazamiento de lente (como un objetivo descentrable): sube la imagen sin inclinar la cámara,
      // para que los dos queden en la mitad de arriba y el diálogo ocupe la de abajo.
      proy[9] = -(retrato ? 0.2 : 0.44) * k;
    }
    return { ojo, vp: mul(proy, lookAt(ojo, mira, arriba)) };
  }

  // Dónde está un paseante en el instante t y cómo lleva la zancada: [matriz, [fase, apertura]] (el shader mueve piernas y brazos).
  // Los del camino van y vuelven: frenan al llegar al final (cierran las piernas), se dan la vuelta y regresan.
  // Cadencia de persona paseando: unos 2 pasos por segundo; el cuerpo sube 4 cm en cada paso.
  #paseante(q, t) {
    const fase = t * Math.PI * 1.9 + q.ph * 5, bote = (k) => T(0, Math.abs(Math.sin(fase)) * 0.04 * k, 0);
    if (q.corro) return [mul(frame(q.a, q.b + q.d * t * q.w, q.d > 0 ? -90 : 90, 0), bote(1)), [fase, 0.42]];
    const largo = q.a1 - q.a0, u = ((t * q.v / largo + q.fase) % 2 + 2) % 2, ida = u < 1, x = ida ? u : 2 - u;
    const ritmo = Math.min(1, 6 * x * (1 - x) * 1.6);   // lo rápido que va en este tramo (suave() frena en los extremos)
    return [mul(frame(q.a0 + largo * suave(x), q.b, ida ? 180 : 0, 0), bote(ritmo)), [fase, 0.42 * ritmo]];
  }

  // Plano de la conversación: detrás y a la derecha del personaje, a la altura de la cabeza, mirando a Maru.
  // El personaje queda a la izquierda y Maru en el centro, como en la pantalla 04.
  #planoCharla(retrato) {
    const arriba = this.p, H = mulS(this.p, R);
    let d = sub(this.maruP, H); d = sub(d, mulS(arriba, dot(d, arriba)));
    const L = Math.hypot(...d) || 1, fr = mulS(d, 1 / L), der = cross(fr, arriba);
    const atras = retrato ? 3.4 : 2.4, lado = retrato ? 1.4 : 1.2;
    const ojo = add(add(add(H, mulS(fr, -atras)), mulS(der, lado)), mulS(arriba, 2.4));
    const mira = add(add(H, mulS(fr, Math.min(L, 3) * 0.6)), mulS(arriba, 1.1));
    return { ojo, mira };
  }

  // Cámara del sol para el mapa de sombras: mira siempre igual (vista fija desde el sol) y solo se desplaza para
  // cubrir lo que tienes delante. El desplazamiento va a saltos de un píxel del mapa: así las sombras no tiemblan al andar.
  #luzVP() {
    const k = suave(this.vuelo), medio = 100 + (55 - 100) * k;          // en la portada cubre el planeta; jugando, 110 m alrededor
    const centro = mix3([0, R, 0], add(mulS(this.p, R), mulS(this.camF, 18)), k);
    const V = lookAt(mulS(SOL, 320), [0, 0, 0], [1, 0, 0]), c = tp(V, centro), px = 2 * medio / (this.motor.mapa?.n || 2048);
    const cx = Math.round(c[0] / px) * px, cy = Math.round(c[1] / px) * px;
    return mul(orto(cx - medio, cx + medio, cy - medio, cy + medio, 150, 500), V);
  }

  // Todo lo que hay que contarle a los shaders en este fotograma.
  #luz() {
    const nk = this.nocheK, arriba = mix3(hex(CIELO.diaArriba), hex(CIELO.nocheArriba), nk), abajo = mix3(hex(CIELO.diaAbajo), hex(CIELO.nocheAbajo), nk);
    const pulso = this.calma ? 0.5 : 0.5 + 0.5 * Math.sin(this.t * 7);
    return {
      arriba, abajo, estrellas: nk,
      comunes: {
        uL: SOL, uInk: hex(C.ink), uOut: this.outK, uFogN: 70 + 80 * (1 - suave(this.vuelo)), uFogF: 340 + 120 * (1 - suave(this.vuelo)),   // en la portada la cámara está lejos: menos niebla
        uSun: mix3([0.5, 0.48, 0.36], [0.16, 0.14, 0.36], nk), uAmb: mix3([0.6, 0.55, 0.8], [0.34, 0.26, 0.6], nk),
        uFog: mix3(abajo, arriba, 0.25), uEmK: 0.35 + nk * 0.65,
        uPLp: this.focos.flatMap((l) => l.p),
        uPLc: this.focos.flatMap((l, i) => mulS(l.c, nk * (i < 3 ? 0.8 + pulso * 0.5 : 1)))
      }
    };
  }

  dibuja() {
    const t = this.calma ? 0 : this.t, nk = this.nocheK, g = this.g, borde = 1 - nk * 0.5;
    const { ojo, vp } = this.#camara(), luz = this.#luz(), motor = this.motor;

    // 1. Todo lo opaco va a una lista, porque se dibuja dos veces: desde el sol (sombras) y desde la cámara.
    const lista = [], pon = (malla, M, op) => lista.push([malla, M, op]);
    pon(g.recinto, I()); pon(g.nubes, RY(t * 0.02));
    const giro = this.giroNoria, eje = mul(WHEEL, T(0, HUB, 0));
    pon(g.rotor, mul(eje, RZ(giro)));
    g.cabinas.forEach((c, i) => { const an = giro + i / 8 * Math.PI * 2; pon(c, mul(eje, T(Math.cos(an) * 8.4, Math.sin(an) * 8.4 + 0.2, 0))); });

    // gente. Botar = alejarse del centro del planeta. Escalar la malla desde el centro sube a cada persona en su sitio:
    // con R = 104 y medio metro de bote, crecen un 0,5 %, que no se nota.
    for (const q of this.publico) pon(q.malla, escala(1 + Math.max(0, Math.sin(t * q.sp + q.ph)) * 0.22 / R));
    pon(g.sentados, I());
    for (const q of this.paseantes) { const [M, anda] = this.#paseante(q, t); pon(q.malla, M, { anda }); }
    pon(g.maru, mul(this.maruM, T(0, Math.abs(Math.sin(t * 2.2)) * 0.25, 0)));
    for (const c of this.cosas) pon(c.tipo === 'pelota' ? g.pelota : g.cono, Isla.objetos.matriz(c));
    // Carpa: la lona con su corte (de arriba a la cadera), la DJ, la gente bailando, las baldosas por turnos y la bola.
    const cK = suave(this.carpaK), CF = this.carpaF;
    pon(g.lona, I(), { seccion: [...this.carpaC, R + 8.6 - 7.4 * cK] });
    pon(g.dj, escala(1 + Math.abs(Math.sin(t * 4.4)) * 0.08 / R));
    for (const q of this.artistas || []) pon(q.malla, mul(escala(1 + Math.abs(Math.sin(t * 4 + q.ph)) * 0.07 / R), q.M));   // en el escenario, al ritmo
    g.baile.forEach((B, i) => pon(B, escala(1 + Math.max(0, Math.sin(t * 8.8 + i * 2.1)) * 0.3 / R)));
    pon(g.baldosas[this.calma ? 0 : Math.floor(t * 2.2) % 2], I());
    pon(g.bola, mul(CF, mul(T(0, 5.6, 0.6), RY(t * 0.8))));

    // protagonista
    const x = mulS(cross(this.f, this.p), -1), H = this.noria ? this.heroeM : mul(basis(x, this.p, this.f, mulS(this.p, R + this.h)), mul(RX(this.inclina), RZ(this.ladea)));
    const rapidez = Math.abs(this.vel), abre = (0.42 + 0.26 * Math.min(1, rapidez / 9)) * Math.min(1, rapidez / 2.5);   // al correr se abren más las piernas
    const sw = Math.sin(this.paso) * abre, bote = Math.abs(Math.sin(this.paso)) * 0.07 * abre;
    for (const l of [-1, 1]) {
      pon(g.pierna, mul(H, mul(T(l * CUERPO.cadera[0], CUERPO.cadera[1] + bote, 0), RX(-l * sw))), { heroe: true });
      pon(g.brazo, mul(H, mul(T(l * CUERPO.hombro[0], CUERPO.hombro[1] + bote, 0), mul(RX(l * sw * 0.8), RZ(l * 0.1)))), { heroe: true });
    }
    pon(g.heroe, mul(H, T(0, bote, 0)), { heroe: true });

    // 2. Sombras: el sol dibuja la lista en su mapa. De noche apenas se notan (la luna da poca luz).
    const luzVP = this.#luzVP(), hay = motor.sombras(luzVP, lista);

    // 3. Cielo y mundo desde la cámara
    motor.empieza(luz.arriba, luz.abajo, luz.estrellas);
    motor.camara(vp, ojo, { ...luz.comunes, uLuzVP: luzVP, uSombraK: hay ? 1 - nk * 0.75 : 0, uR: R,
      uHeroe: mulS(this.p, R + this.h + 1), uCorte: suave(this.vuelo) * (1 - this.noriaK),   // en la noria no hay nada delante: la barquilla tapa las piernas, como debe
     
      uPisa: mulS(this.p, R), uT: this.calma ? 0 : this.t, uMueve: this.calma ? 0 : 1 });   // en la portada no se abre nada; pantallas y público que salta
    const pinta = (malla, M, op) => motor.dibuja(malla, M, { borde, ...op });
    for (const [malla, M, op] of lista) pinta(malla, M, op);
    pinta(g.caminos, I(), { linea: false });
    const s = norm([-0.2, 0.75, -0.6]);
    if (nk < 0.98) pinta(g.sol, mul(T(s[0] * 230 * K * (1 + nk), (s[1] * 230 - nk * 200) * K, s[2] * 230 * K), escala(K)), { borde: 0 });
    if (nk > 0.02) pinta(g.luna, mul(T(60 * K, (150 - (1 - nk) * 220) * K, -170 * K), escala(K)), { borde: 0 });

    // transparencias, siempre al final
    motor.mezcla('normal');
    if (!this.noria) pinta(g.sombra, basis(x, this.p, this.f, mulS(this.p, R + 0.12)), { linea: false, alfa: 0.16 * Math.max(0.2, 1 - this.h / 4) });
    if (nk > 0.05) {
      motor.mezcla('suma');
      for (const { s: st, x: bx, i, j, tinte } of this.haces) pinta(g.haz, mul(st.f, mul(T(bx, st.y, 1), mul(RZ(Math.sin(t * 0.9 + i * 1.3 + j) * 0.5), RX(-0.35)))), { linea: false, alfa: 0.16 * nk, tinte });
    }
    // Dentro de la carpa, de día y de noche: cuatro haces violeta y rosa barren la pista desde la cabina.
    if (this.carpaK > 0.05) {
      motor.mezcla('suma');
      HACES_CARPA.forEach(([bx, tinte], i) => pinta(g.haz, mul(CF, mul(T(bx, 1.2, -4.3), mul(RY(Math.sin(t * 1.3 + i * 1.7) * 0.6), mul(RX(0.95 + 0.25 * Math.sin(t * 1.1 + i)), escala(0.11))))), { linea: false, alfa: 0.3 * cK, tinte }));
    }
    motor.mezcla('no');
  }
}

Isla.Mundo = Mundo;
})();
