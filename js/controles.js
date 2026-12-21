// Teclado, ratón y táctil → una única orden de movimiento por fotograma.
(function () {
'use strict';

function creaControles(canvas, mandos) {
  const teclas = new Set(), tactil = new Set();
  let arrastre = 0, x0 = null;
  const suelta = () => { teclas.clear(); tactil.clear(); x0 = null; };
  const MUEVE = ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'shift'];

  addEventListener('keydown', (e) => {
    // Con un botón enfocado, Espacio debe pulsarlo; en el resto de casos, salta.
    if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return;
    const k = e.key.toLowerCase();
    if (k === ' ' && e.target.closest?.('button')) return;
    if (!canvas.hidden && MUEVE.includes(k)) { teclas.add(k); e.preventDefault(); }
  });
  addEventListener('keyup', (e) => teclas.delete(e.key.toLowerCase()));
  addEventListener('blur', suelta);

  canvas.addEventListener('pointerdown', (e) => { x0 = e.clientX; canvas.setPointerCapture(e.pointerId); canvas.focus(); });
  canvas.addEventListener('pointermove', (e) => { if (x0 === null) return; arrastre += (e.clientX - x0) * 0.006; x0 = e.clientX; });
  ['pointerup', 'pointercancel'].forEach((n) => canvas.addEventListener(n, () => { x0 = null; }));

  mandos.innerHTML = [['arriba', '▲', 'Andar'], ['izq', '◀', 'Girar a la izquierda'], ['salta', 'Salta', 'Saltar'], ['der', '▶', 'Girar a la derecha']]
    .map(([id, g, l]) => `<button type="button" class="mando mando--${id}" data-mando="${id}" aria-label="${l}">${g}</button>`).join('')
    + '<button type="button" class="mando mando--e" data-hacer="actuar" aria-label="Interactuar">E</button>';
  mandos.querySelectorAll('[data-mando]').forEach((b) => {
    b.addEventListener('pointerdown', (e) => { tactil.add(b.dataset.mando); e.preventDefault(); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach((n) => b.addEventListener(n, () => tactil.delete(b.dataset.mando)));
    b.addEventListener('contextmenu', (e) => e.preventDefault());
  });

  const hay = (...k) => k.some((x) => teclas.has(x) || tactil.has(x));
  return {
    suelta,
    orden() {
      const o = {
        avance: (hay('w', 'arrowup', 'arriba') ? 1 : 0) - (hay('s', 'arrowdown') ? 1 : 0),
        giro: (hay('d', 'arrowright', 'der') ? 1 : 0) - (hay('a', 'arrowleft', 'izq') ? 1 : 0),
        corre: hay('shift'), salta: hay(' ', 'salta'), arrastre
      };
      arrastre = 0;
      return o;
    }
  };
}

Isla.controles = { creaControles };
})();
