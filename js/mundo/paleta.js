// Colores del manual de estilo. Única fuente para el 3D; en la interfaz viven en estilos/tokens.css.
(function () {
'use strict';

const C = {
  // base
  ink: '#121018', bone: '#FFF6E5', violet: '#5A3DF5', plaza: '#F4E8D0', grass: '#3FCF6E', sea: '#3A78FF',
  // zonas
  pink: '#FF5DA2', orange: '#FF7A1F', blue: '#2F6BFF', mint: '#22D3EE', yellow: '#FFD23F',
  // apoyo (matices del suelo, piel, madera, faro)
  plaza2: '#EAD9B8', grass2: '#7BE08F', green: '#22C55E', sand: '#FFE0A3', sea2: '#7FB2FF',
  skin: '#FFC9A0', brown: '#B8572E', lilac: '#B79BFF', red: '#FF3B3B',
  // personas: ropa de calle y pelo (los tintes de festival salen de la paleta de zonas)
  denim: '#33427A', gray: '#4A4658'
};
const PIEL = ['#FFC9A0', '#E8A57A', '#B9734A', '#7A4A2E'];
const PELO = ['#1E1A22', '#3A2A22', '#6B4630', '#D9B566', '#B8572E', '#FF5DA2', '#22D3EE'];
const CIELO = { diaArriba: '#3E6BFF', diaAbajo: '#FFB8DD', nocheArriba: '#0B0630', nocheAbajo: '#5A2A9A' };

Isla.paleta = { C, CIELO, PIEL, PELO };
})();
