// Une la interfaz y el mundo: estado, eventos, arranque y bucle.
(function () {
'use strict';

const { SITIOS, ZONAS, ESCENARIOS, MISIONES, MARU, AVISOS } = Isla.datos;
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

const estado = { noche: false, cerca: null, zona: null, hechas: new Set(leeProgreso()), dia: 0, escenario: null };
let mundo = null, arrancando = false, foto = 0, antes = 0;

// ---- logotipo letra a letra ----
const LOGO = 'isla sonora', TONOS = ['naranja', 'amarillo', 'rosa', 'verde', '', 'amarillo', 'rojo', 'verde', 'naranja', 'rosa', 'amarillo'];
document.querySelector('.logo').innerHTML = LOGO.split(' ').map((pal, w) =>
  `<span class="logo__palabra" aria-hidden="true">${[...pal].map((l, i) => `<span style="--i:${i + w * 5};--c:var(--${TONOS[i + w * 5]})">${l}</span>`).join('')}</span>`).join('');

$('iconos').innerHTML = [['mapa', '◎', 'Mapa', 'cesped'], ['horarios', '♪', 'Horarios', 'rosa'], ['entradas', '▤', 'Entradas', 'naranja'], ['libreta', '✎', 'Libreta', 'amarillo']]
  .map(([id, g, n, c]) => `<button type="button" class="icono" data-hacer="panel" data-valor="${id}" style="--c:var(--${c})"><span aria-hidden="true">${g}</span><b>${n}</b></button>`).join('');

const controles = creaControles($('mundo'), $('mandos'));

// ---- pintar la interfaz ----
function pinta() {
  $('reloj').textContent = `Día 1 · Viernes · ${estado.noche ? '23:40' : '18:10'}`;
  $('noche').textContent = estado.noche ? '☀ Amanecer (N)' : '☾ Anochecer (N)';
  const s = SITIOS[estado.cerca], zona = estado.zona ?? ESCENARIOS[estado.cerca]?.zona;   // en la puerta de un escenario ya cuenta su zona
  $('zona').textContent = zona ? `Estás en la zona ${ZONAS[zona]}` : `Zona común · ${s?.nombre ?? 'Plaza'}`;
  $('zona').className = `chip chip--zona tono-${zona ?? 'arena'}`;
  $('aviso').hidden = !s;
  if (s) { $('aviso').className = `aviso-e tono-${s.tono}`; $('aviso').innerHTML = `Pulsa <kbd>E</kbd> · ${s.accion}`; }
  const n = MISIONES.filter((m) => m.hecha(estado.hechas)).length;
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
  controles.suelta();
  if (cual === 'maru') { $('panel').close(); $('dialogo').innerHTML = P.dialogoMaru(); if (!$('dialogo').open) $('dialogo').showModal(); return; }
  $('dialogo').close();
  $('panel').innerHTML = P[cual]({ dia: estado.dia, escenario: estado.escenario, tengo: estado.hechas.has('entrada'), con3d: !!mundo, ...extra });
  $('panel').dataset.cual = cual;
  if (!$('panel').open) $('panel').showModal();
}
function cierra() { $('panel').close(); $('dialogo').close(); }
['panel', 'dialogo'].forEach((d) => {
  $(d).addEventListener('close', () => { if (mundo) $('mundo').focus(); });
  $(d).addEventListener('click', (e) => { if (e.target === $(d)) cierra(); });   // clic en el fondo
});
function visita(id) {
  if (id === 'tq') return abre('maru');
  if (id === 'info') return abre('libreta');
  marca(id);
  if (['main', 's2', 's3'].includes(id)) { estado.escenario = id; estado.dia = 0; return abre('horarios'); }
  abre('sitio', { id });
}
const cambiaNoche = () => { estado.noche = !estado.noche; mundo?.ponNoche(estado.noche); document.body.dataset.noche = estado.noche; pinta(); avisa(estado.noche ? 'Se hace de noche en la isla' : 'Amanece en la isla'); };

const HACER = {
  cerrar: cierra,
  panel: (v) => { if (v === 'horarios') estado.escenario = null; abre(v); },
  dia: (v) => { estado.dia = +v; abre('horarios'); $('panel').querySelector(`[data-hacer="dia"][data-valor="${v}"]`).focus(); },
  comprar: () => { cierra(); marca('entrada'); },
  camino: () => { cierra(); avisa(MARU.camino); },
  ir: (v) => { cierra(); if (mundo) mundo.irA(v); else visita(v); },
  actuar: () => { if (estado.cerca) visita(estado.cerca); }
};
document.addEventListener('click', (e) => { const b = e.target.closest('[data-hacer]'); if (b) HACER[b.dataset.hacer](b.dataset.valor); });
$('aviso').addEventListener('click', HACER.actuar);
$('noche').addEventListener('click', cambiaNoche);
addEventListener('keydown', (e) => {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || document.body.dataset.pantalla === 'titulo') return;
  const k = e.key.toLowerCase(), abierto = document.querySelector('dialog[open]');
  if (k === 'e') { e.preventDefault(); abierto ? cierra() : HACER.actuar(); }
  if (abierto) return;
  if (k === 'n' && mundo) cambiaNoche();
  if (k === 'm') abre('mapa');
});

// ---- arranque ----
const ARCHIVOS_3D = ['matematicas', 'paleta', 'constructor', 'rotulos', 'recinto', 'personajes', 'shaders', 'motor', 'Mundo'];
const cargaScript = (src) => new Promise((ok, mal) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = mal; document.head.append(s); });
function entra(modo) {
  document.body.dataset.pantalla = modo; $('titulo').hidden = true; $('hud').hidden = false; pinta();
  if (modo === 'mundo' && estado.hechas.size) avisa(AVISOS.vuelta(MISIONES.filter((m) => m.hecha(estado.hechas)).length));
}

$('sin3d').addEventListener('click', () => { entra('sin3d'); abre('mapa'); });
$('comenzar').addEventListener('click', async () => {
  if (arrancando) return; arrancando = true;
  $('comenzar').textContent = 'Montando la isla…';
  // El 3D solo se descarga aquí: hasta pulsar COMENZAR la página es una imagen.
  for (const f of ARCHIVOS_3D) await cargaScript(`js/mundo/${f}.js`);
  mundo = await Isla.Mundo.crear($('mundo'), { calma });
  if (!mundo) { entra('sin3d'); avisa('Este navegador no puede mostrar el mundo 3D'); return; }
  $('mundo').hidden = false; $('poster').hidden = true; entra('mundo'); $('mundo').focus();
  const ajusta = () => mundo.tamano(innerWidth, innerHeight); ajusta(); addEventListener('resize', ajusta);
  Isla.mundo = mundo;   // para probar cosas desde la consola del navegador
  arranca();
});
function bucle(t) {
  foto = requestAnimationFrame(bucle);
  const dt = Math.min(0.05, (t - antes) / 1000); antes = t;
  mundo.avanza(dt, document.querySelector('dialog[open]') ? {} : controles.orden());
  mundo.dibuja();
  const c = mundo.cerca(), z = mundo.zonaColor();
  if (c !== estado.cerca || z !== estado.zona) { estado.cerca = c; estado.zona = z; pinta(); }
}
function arranca() { cancelAnimationFrame(foto); antes = performance.now(); foto = requestAnimationFrame(bucle); }
document.addEventListener('visibilitychange', () => { if (!mundo) return; if (document.hidden) cancelAnimationFrame(foto); else arranca(); });
})();
