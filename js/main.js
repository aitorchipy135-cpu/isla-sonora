// Une la interfaz y el mundo: estado, eventos, arranque y bucle.
(function () {
'use strict';

const { SITIOS, ZONAS, ESCENARIOS, MISIONES, MARU, AVISOS, MENU, FLUIDEZ, MUSICA, FICHA, RELOJ, DIAS, ARTISTAS } = Isla.datos;
const P = Isla.paneles;
const { creaControles } = Isla.controles;

const $ = (id) => document.getElementById(id);
const calma = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---- progreso guardado en el navegador ----
// Misiones y entrada viven en localStorage: siguen ahí al cerrar la pestaña, también abriendo index.html con doble clic.
// Si el navegador no deja guardar (modo privado, permisos), se juega igual, solo que sin recordar.
const CLAVE = 'isla-sonora:progreso';
function leeProgreso() {
  try { const g = JSON.parse(localStorage.getItem(CLAVE)); return Array.isArray(g?.hechas) ? g.hechas.filter((x) => typeof x === 'string') : []; }
  catch { return []; }
}
function guardaProgreso() { try { localStorage.setItem(CLAVE, JSON.stringify({ hechas: [...estado.hechas] })); } catch { /* sin almacenamiento */ } }

const estado = { noche: false, cerca: null, zona: null, hechas: new Set(leeProgreso()), dia: 0, escenario: null, artista: null };
let mundo = null, arrancando = false, sinWebGL = false, primeraVez = true, foto = 0, antes = 0;
const en3d = () => !!mundo && document.body.dataset.pantalla === 'mundo';

// ---- logotipo letra a letra ----
const LOGO = 'isla sonora', TONOS = ['naranja', 'amarillo', 'rosa', 'verde', '', 'amarillo', 'rojo', 'verde', 'naranja', 'rosa', 'amarillo'];
document.querySelector('.logo').innerHTML = LOGO.split(' ').map((pal, w) =>
  `<span class="logo__palabra" aria-hidden="true">${[...pal].map((l, i) => `<span style="--i:${i + w * 5};--c:var(--${TONOS[i + w * 5]})">${l}</span>`).join('')}</span>`).join('');

$('iconos').innerHTML = [['mapa', '◎', 'Mapa', 'cesped'], ['horarios', '♪', 'Horarios', 'rosa'], ['entradas', '▤', 'Entradas', 'naranja'], ['libreta', '✎', 'Libreta', 'amarillo']]
  .map(([id, g, n, c]) => `<button type="button" class="icono" data-hacer="panel" data-valor="${id}" style="--c:var(--${c})"><span aria-hidden="true">${g}</span><b>${n}</b></button>`).join('');

const controles = creaControles($('mundo'), $('mandos'));
// ?fps muestra el contador; ?fps&fija mide sin bajar la resolución (para comparar equipos). También vale con # en vez de ?.
const pide = new URLSearchParams((location.search + '&' + location.hash.slice(1)).replace(/^\?/, ''));
const fluidez = Isla.fluidez.creaFluidez({
  movil: matchMedia('(pointer: coarse)').matches, contador: pide.has('fps') ? $('contador') : null, fija: pide.has('fija'), texto: FLUIDEZ.contador
});
$('ayuda').textContent = MENU.teclado;
const musica = Isla.musica.creaMusica(MUSICA.canciones, MUSICA.zonas);   // apagada hasta que se pulse ♪

// ---- reloj y artistas en el escenario ----
const hora = () => estado.noche ? RELOJ.noche : RELOJ.tarde;
// En cada escenario, el último que ha empezado a esa hora (las horas 'hh:mm' se comparan bien como texto).
function enEscena() {
  const r = {};
  for (const [esc, lista] of Object.entries(DIAS[RELOJ.dia].horario)) { const f = lista.filter(([h]) => h <= hora()).pop(); if (f) r[esc] = { id: f[1], look: ARTISTAS[f[1]].look }; }
  return r;
}

// ---- pintar la interfaz ----
function pinta() {
  const d = DIAS[RELOJ.dia];
  $('reloj').textContent = `Día ${RELOJ.dia + 1} · ${d.largo} · ${hora()}`;
  $('noche').textContent = `${estado.noche ? MENU.amanecer : MENU.anochecer} (N)`;
  $('musica').textContent = musica.encendida ? MUSICA.si : MUSICA.no; $('musica').setAttribute('aria-pressed', musica.encendida);
  const s = SITIOS[estado.cerca], zona = estado.zona ?? ESCENARIOS[estado.cerca]?.zona;   // en la puerta de un escenario ya cuenta su zona
  $('zona').textContent = zona ? `Estás en la zona ${ZONAS[zona]}` : `Zona común · ${s?.nombre ?? 'Plaza'}`;
  $('zona').className = `chip chip--zona tono-${zona ?? 'arena'}`;
  const montado = estado.noria;   // en la noria, E sirve para bajar
  $('aviso').hidden = !s && !montado;
  if (montado) { $('aviso').className = 'aviso-e tono-arena'; $('aviso').innerHTML = `Pulsa <kbd>E</kbd> · ${SITIOS.wheel.bajar}`; }
  else if (s) { $('aviso').className = `aviso-e tono-${s.tono}`; $('aviso').innerHTML = `Pulsa <kbd>E</kbd> · ${s.accion}`; }
  document.body.dataset.noria = montado;
  const n = MISIONES.filter((m) => m.hecha(estado.hechas)).length;
  $('ver-misiones').textContent = `Misiones ${n}/4`;
  $('misiones').innerHTML = `<h2>Misiones · ${n}/4</h2><ul class="mano">${MISIONES.map((m) => `<li ${m.hecha(estado.hechas) ? 'data-hecha' : ''}>${m.texto(estado.hechas)}</li>`).join('')}</ul>`;
}
let relojToast;
function avisa(t) { const e = $('toast'); e.textContent = t; e.classList.add('visible'); clearTimeout(relojToast); relojToast = setTimeout(() => e.classList.remove('visible'), 2600); }
function marca(id) {
  const cuenta = () => MISIONES.filter((m) => m.hecha(estado.hechas)).length, a = cuenta();
  estado.hechas.add(id); guardaProgreso(); const d = cuenta(); pinta();
  if (d > a) avisa(d === 4 ? '¡Misiones completas! Ya conoces la isla' : `Misión cumplida · ${d}/4`);
}

// ---- paneles ----
function abre(cual, extra = {}) {
  controles.suelta(); muestraMisiones(false); $('menu').close();
  if (cual === 'maru') {
    $('panel').close(); $('dialogo').innerHTML = P.dialogoMaru();
    if (en3d()) mundo.conversa(true);   // la cámara vuela al plano de la charla
    if (!$('dialogo').open) $('dialogo').showModal(); return;
  }
  $('dialogo').close();
  $('panel').innerHTML = P[cual]({ dia: estado.dia, escenario: estado.escenario, tengo: estado.hechas.has('entrada'), con3d: en3d(), ...extra });
  $('panel').dataset.cual = cual;
  if (!$('panel').open) $('panel').showModal();
}
function cierra() { $('panel').close(); $('dialogo').close(); $('menu').close(); }
['panel', 'dialogo', 'menu'].forEach((d) => $(d).addEventListener('click', (e) => { if (e.target === $(d)) cierra(); }));   // clic en el fondo
// Al cerrar un panel se vuelve al mundo; al cerrar el menú, el navegador devuelve el foco al botón ☰.
['panel', 'dialogo'].forEach((d) => $(d).addEventListener('close', () => { if (en3d()) $('mundo').focus(); }));
$('dialogo').addEventListener('close', () => mundo?.conversa(false));

// ---- móvil: píldora de misiones y menú ☰ ----
// En pantallas pequeñas la tarjeta de misiones no cabe fija: se despliega al tocar la píldora.
function muestraMisiones(si) { $('misiones').classList.toggle('abierta', si); $('ver-misiones').setAttribute('aria-expanded', si); }
$('ver-misiones').addEventListener('click', () => muestraMisiones(!$('misiones').classList.contains('abierta')));
$('mundo').addEventListener('pointerdown', () => muestraMisiones(false));
function abreMenu() {
  controles.suelta(); muestraMisiones(false);
  $('menu').innerHTML = P.menu({ noche: estado.noche, en3d: en3d(), puede3d: !sinWebGL, musica: musica.encendida });
  if (!$('menu').open) $('menu').showModal();
}
$('abre-menu').addEventListener('click', abreMenu);
function visita(id) {
  if (id === 'tq') return abre('maru');
  if (id === 'info') return abre('libreta');
  if (id === 'wheel' && en3d()) return mundo.subeNoria();   // en 3D se sube de verdad; la misión se cumple al llegar arriba
  marca(id);
  if (['main', 's2', 's3'].includes(id)) { estado.escenario = id; estado.dia = 0; return abre('horarios'); }
  abre('sitio', { id });
}
const cambiaNoche = () => { if (!en3d()) return; estado.noche = !estado.noche; mundo.ponNoche(estado.noche); mundo.ponArtistas(enEscena()); document.body.dataset.noche = estado.noche; pinta(); avisa(estado.noche ? 'Se hace de noche en la isla' : 'Amanece en la isla'); };

// La música se enciende dentro del clic (el navegador no deja sonar nada sin que se pida). Si no hay archivos, se avisa.
async function cambiaMusica() {
  if (!en3d()) return;
  if (!MUSICA.lista) { avisa(MUSICA.noHay); return; }
  const si = !musica.encendida, pide = musica.enciende(si);
  pinta();   // el botón cambia ya, sin esperar a que el navegador confirme que suena
  const hay = await pide;
  if (si && !hay) { await musica.enciende(false); avisa(MUSICA.noHay); } else avisa(si ? MUSICA.suena : MUSICA.calla);
  pinta();
}

// «Escuchar» en la ficha: una canción sola, que calla la música de las zonas mientras suena.
const escucha = new Audio(); let escuchando = null;
function para() { if (!escuchando) return; escucha.pause(); escuchando = null; if (en3d()) musica.sigue(); }
escucha.addEventListener('ended', () => { para(); repintaFicha(); });
function repintaFicha() { if ($('panel').open && $('panel').dataset.cual === 'ficha') abre('ficha', { id: estado.artista, sonando: !!escuchando }); }
$('panel').addEventListener('close', para);

const HACER = {
  cerrar: cierra,
  panel: (v) => { if (v === 'horarios') estado.escenario = null; abre(v); },
  dia: (v) => { estado.dia = +v; abre('horarios'); $('panel').querySelector(`[data-hacer="dia"][data-valor="${v}"]`).focus(); },
  artista: (v) => { estado.artista = v; para(); abre('ficha', { id: v, sonando: false }); $('panel').querySelector('.boton--cerrar').focus(); },
  volver: (v) => { para(); estado.dia = +v; estado.escenario = P.actuacion(estado.artista, +v).esc; abre('horarios'); $('panel').querySelector(`[data-valor="${estado.artista}"]`)?.focus(); },
  escuchar: (v) => {
    if (escuchando) para();
    else { escuchando = v; musica.pausa(); escucha.src = MUSICA.canciones[v].archivo; escucha.play().catch(() => { escuchando = null; avisa(MUSICA.noHay); repintaFicha(); }); }
    repintaFicha(); $('panel').querySelector('[data-hacer="escuchar"]').focus();
    avisa(escuchando ? `${FICHA.suena} · «${MUSICA.canciones[v].titulo}»` : FICHA.calla);
  },
  comprar: () => { cierra(); marca('entrada'); },
  camino: () => { cierra(); avisa(MARU.camino); },
  ir: (v) => { cierra(); if (en3d()) mundo.irA(v); else visita(v); },
  noche: () => { cierra(); cambiaNoche(); },
  musica: () => { cierra(); cambiaMusica(); },
  sin3d: () => aSin3d(),
  con3d: () => { cierra(); monta(); },
  actuar: () => { if (en3d() && mundo.enNoria) mundo.bajaNoria(); else if (estado.cerca) visita(estado.cerca); }
};
document.addEventListener('click', (e) => { const b = e.target.closest('[data-hacer]'); if (b) HACER[b.dataset.hacer](b.dataset.valor); });
$('aviso').addEventListener('click', HACER.actuar);
$('noche').addEventListener('click', cambiaNoche);
$('musica').addEventListener('click', cambiaMusica);
addEventListener('keydown', (e) => {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || document.body.dataset.pantalla === 'titulo') return;
  const k = e.key.toLowerCase(), abierto = document.querySelector('dialog[open]');
  if (k === 'escape') muestraMisiones(false);
  if (k === 'e') { e.preventDefault(); abierto ? cierra() : HACER.actuar(); }
  if (abierto) return;
  if (k === 'n') cambiaNoche();
  if (k === 'm') abre('mapa');
});

// ---- arranque ----
const ARCHIVOS_3D = ['matematicas', 'paleta', 'constructor', 'rotulos', 'recinto', 'personajes', 'objetos', 'shaders', 'motor', 'Mundo'];
const cargaScript = (src) => new Promise((ok, mal) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = mal; document.head.append(s); });
function entra(modo) {
  const con3d = modo === 'mundo';
  document.body.dataset.pantalla = modo; $('titulo').hidden = true; $('hud').hidden = false;
  $('mundo').hidden = !con3d; $('poster').hidden = con3d;   // sin 3D se ve el póster de fondo
  pinta();
  if (con3d && primeraVez && estado.hechas.size) avisa(AVISOS.vuelta(MISIONES.filter((m) => m.hecha(estado.hechas)).length));
  if (con3d) primeraVez = false;
}
// Pasar a la versión sin 3D desde el mundo: se para el bucle (no gasta batería) y el mundo queda en memoria para volver.
function aSin3d() { cierra(); controles.suelta(); cancelAnimationFrame(foto); musica.pausa(); entra('sin3d'); abre('mapa'); }

async function monta() {
  if (mundo) { entra('mundo'); mundo.tamano(innerWidth, innerHeight); $('mundo').focus(); arranca(); musica.sigue(); return; }
  if (arrancando) return; arrancando = true;
  $('comenzar').textContent = AVISOS.montando;
  if (document.body.dataset.pantalla === 'sin3d') avisa(AVISOS.montando);
  // El 3D solo se descarga aquí: hasta pulsar COMENZAR la página es una imagen.
  for (const f of ARCHIVOS_3D) await cargaScript(`js/mundo/${f}.js`);
  mundo = await Isla.Mundo.crear($('mundo'), { calma });
  if (!mundo) { sinWebGL = true; entra('sin3d'); avisa(AVISOS.sinWebGL); return; }
  mundo.ponArtistas(enEscena());
  entra('mundo'); $('mundo').focus();
  addEventListener('resize', () => mundo.tamano(innerWidth, innerHeight)); mundo.tamano(innerWidth, innerHeight);
  Isla.mundo = mundo;   // para probar cosas desde la consola del navegador
  arranca();
}
$('sin3d').addEventListener('click', () => { entra('sin3d'); abre('mapa'); });
$('comenzar').addEventListener('click', monta);
function bucle(t) {
  foto = requestAnimationFrame(bucle);
  // El primer fotograma puede traer una marca anterior a «antes»: sin el 0, el tiempo negativo invertía la gravedad y el personaje salía volando.
  fluidez.fotograma(t - antes);
  const real = Math.max(0, Math.min(0.25, (t - antes) / 1000)), dt = Math.min(0.05, real); antes = t;   // la música se funde en tiempo real
  mundo.avanza(dt, document.querySelector('dialog[open]') ? {} : controles.orden());
  mundo.dibuja();
  musica.ajusta(mundo.oido(), real);
  for (const ev of mundo.eventos.splice(0)) {
    // Arriba de la noria: misión cumplida y la tarjeta con lo que se ve. Se va al bajar.
    if (ev === 'cima') { marca('wheel'); $('postal').innerHTML = `<h2>${SITIOS.wheel.nombre} · ${SITIOS.wheel.titulo}</h2><p class="mano">${SITIOS.wheel.texto}</p>`; $('postal').hidden = false; }
    if (ev === 'fin') $('postal').hidden = true;
    if (ev === 'dentro') marca('sec');   // entrar en la carpa ya es encontrarla; dentro, E enseña el premio
  }
  const c = mundo.cerca(), z = mundo.zonaColor(), n = mundo.enNoria;
  if (c !== estado.cerca || z !== estado.zona || n !== estado.noria) { estado.cerca = c; estado.zona = z; estado.noria = n; if (!n) $('postal').hidden = true; pinta(); }
}
function arranca() { cancelAnimationFrame(foto); antes = performance.now(); fluidez.empieza(mundo); foto = requestAnimationFrame(bucle); }
document.addEventListener('visibilitychange', () => { if (!en3d()) return; if (document.hidden) { cancelAnimationFrame(foto); para(); musica.pausa(); } else { arranca(); musica.sigue(); } });
})();
