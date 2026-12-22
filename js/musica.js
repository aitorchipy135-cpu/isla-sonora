// Música por zona: apagada por defecto; se enciende con el botón ♪.
// Usa <audio> normales (no Web Audio): con doble clic (file://) el navegador no deja leer el sonido con fetch().
// Cada sitio tiene su lista de canciones (zonas: { id: ['pop', 'rock', …] }) y la recorre en bucle; todas suenan a la vez
// y cada una sube o baja según lo cerca que estés de su sitio.
// iPhone y iPad no dejan cambiar el volumen desde la web: allí suena solo la más cercana (las demás, silenciadas).
(function () {
'use strict';

function creaMusica(canciones, zonas) {
  const ids = Object.keys(zonas), sonido = {}, falta = new Set(), nivel = {}, turno = {};
  let encendida = false, creada = false;
  // ¿Se puede cambiar el volumen? En iOS, volume siempre vale 1.
  const conVolumen = (() => { const a = document.createElement('audio'); a.volume = 0.5; return a.volume !== 1; })();

  function crea() {
    if (creada) return; creada = true;
    for (const id of ids) {
      const lista = zonas[id], a = new Audio(); a.preload = 'auto'; a.volume = 0; a.muted = !conVolumen;
      a.loop = lista.length === 1;                         // una sola canción: en bucle; varias: una tras otra
      a.addEventListener('error', () => falta.add(id));   // el archivo no está: esa zona se queda en silencio
      a.addEventListener('ended', () => { turno[id] = (turno[id] + 1) % lista.length; a.src = canciones[lista[turno[id]]].archivo; if (encendida) a.play().catch(() => {}); });
      turno[id] = 0; a.src = canciones[lista[0]].archivo;
      sonido[id] = a; nivel[id] = 0;
    }
  }
  // Hay que llamarla desde un clic: el navegador solo deja sonar algo que la persona ha pedido.
  async function enciende(si) {
    encendida = si; crea();
    if (!si) { for (const id of ids) sonido[id].pause(); return true; }
    const r = await Promise.allSettled(ids.map((id) => sonido[id].play()));
    r.forEach((x, i) => { if (x.status === 'rejected') falta.add(ids[i]); });
    return falta.size < ids.length;   // false: no hay ningún archivo en musica/
  }
  // objetivo: { id: 0..1 }. Se acerca poco a poco (sin saltos) a lo que toca en cada sitio.
  function ajusta(objetivo, dt) {
    if (!encendida) return;
    let mejor = null;
    for (const id of ids) {
      const o = objetivo[id] || 0;
      nivel[id] += (o - nivel[id]) * Math.min(1, dt * 1.5);
      if (conVolumen) sonido[id].volume = Math.max(0, Math.min(1, nivel[id]));
      if (!mejor || o > (objetivo[mejor] || 0)) mejor = id;
    }
    if (!conVolumen) for (const id of ids) sonido[id].muted = !(id === mejor && (objetivo[id] || 0) > 0.15);
  }
  // Al salir del 3D o esconder la pestaña: se para sin olvidar si estaba encendida.
  function pausa() { if (creada) for (const id of ids) sonido[id].pause(); }
  function sigue() { if (encendida) for (const id of ids) sonido[id].play().catch(() => {}); }
  return { enciende, ajusta, pausa, sigue, get encendida() { return encendida; }, get faltan() { return [...falta]; } };
}

Isla.musica = { creaMusica };
})();
