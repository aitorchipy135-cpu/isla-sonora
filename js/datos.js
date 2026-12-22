// Todo el contenido editable del festival. Nombre, fechas, precios y artistas son PROVISIONALES.
(function () {
'use strict';

const ESCENARIOS = {
  main: { zona: 'faro', nombre: 'Escenario Faro · Principal' },
  s2: { zona: 'ola', nombre: 'Escenario Ola' },
  s3: { zona: 'brisa', nombre: 'Escenario Brisa' }
};
const ZONAS = { faro: 'Escenario Faro', ola: 'Escenario Ola', brisa: 'Escenario Brisa' };

const A = [['17:30', 'Lumen'], ['19:15', 'Las Mareas'], ['21:00', 'Kiosko Azul'], ['23:30', 'Noa Vértigo']];
const B = [['17:00', 'Coral'], ['18:45', 'Dúo Faro'], ['20:30', 'Brisa 9'], ['22:15', 'Marea Alta']];
const D = [['16:30', 'Ola Lenta'], ['18:00', 'Duna'], ['19:45', 'Los Anzuelos'], ['21:30', 'Sal']];
// Los tres días repiten nombres de relleno: aquí entrarán los artistas invitados.
const DIAS = [
  { corto: 'Vie 10', largo: 'viernes', horario: { main: A, s2: B, s3: D } },
  { corto: 'Sáb 11', largo: 'sábado', horario: { main: B, s2: D, s3: A } },
  { corto: 'Dom 12', largo: 'domingo', horario: { main: D, s2: A, s3: B } }
];
const ENTRADAS = [
  { n: '001', nombre: 'abono 3 días', precio: '89 €', detalle: 'Vie · Sáb · Dom', color: 'naranja' },
  { n: '002', nombre: 'entrada de día', precio: '45 €', detalle: 'Elige un día', color: 'rosa' },
  { n: '003', nombre: 'experiencia vip', precio: '149 €', detalle: 'Tres días + zona VIP', color: 'verde' }
];
const LIBRETA = [
  ['¿Cómo llego?', 'Bus lanzadera desde la estación cada 20 min.'],
  ['¿Puedo salir y volver?', 'Sí, con la pulsera puesta.'],
  ['¿Hay camping?', 'Sí, junto a la playa, fuera de la explanada.'],
  ['¿Es accesible?', 'Plataformas en los tres escenarios.'],
  ['¿Puedo llevar comida?', 'Snacks sí, cristal no.']
];
const MARU = {
  saludo: '¡Hola, viajera! Esta es la taquilla de Isla Sonora. Tengo abonos para los tres días, entradas de un día y alguna sorpresa VIP. ¿Qué te apetece?',
  camino: 'Maru: cada camino de color lleva a un escenario'
};
// Lo que se puede tocar en la explanada. tono: color del aviso «PULSA E».
const SITIOS = {
  tq: { nombre: 'Taquilla', accion: 'Hablar con Maru', tono: 'arena' },
  info: { nombre: 'Punto de info', accion: 'Abrir la libreta', tono: 'arena' },
  main: { nombre: 'Escenario Faro', accion: 'Ver horarios', tono: 'faro' },
  s2: { nombre: 'Escenario Ola', accion: 'Ver horarios', tono: 'ola' },
  s3: { nombre: 'Escenario Brisa', accion: 'Ver horarios', tono: 'brisa' },
  food: { nombre: 'Comida', accion: 'Pedir algo', tono: 'arena', titulo: 'algo rico', texto: 'Tacos, zumos y helado. Cada camión tendrá su menú con precios y alérgenos.' },
  wheel: { nombre: 'Mirador', accion: 'Subir a la noria', bajar: 'Bajar de la noria', tono: 'arena', titulo: 'desde arriba', texto: '¡Arriba! Desde la cabina se ven las tres zonas de color: rosa (Faro), azul (Ola) y amarillo (Brisa), con la plaza en el centro.' },
  sec: { nombre: 'Carpa secreta', accion: 'Ver tu premio', tono: 'arena', titulo: '¡la encontraste!', texto: 'Nadie pone esto en el mapa. Dentro suena un set sorpresa cada noche a las 3:00. Tu premio: un código de descuento para la experiencia VIP.' },
  faro: { nombre: 'El faro', accion: 'Mirar el mar', tono: 'arena', titulo: 'el borde del mundo', texto: 'Aquí acaba la explanada y empieza la playa. El faro de verdad da nombre al escenario principal y se ve desde cualquier punto.' }
};
const EN_EL_MAPA = ['main', 's2', 's3', 'tq', 'info', 'food', 'wheel'];   // la carpa secreta no sale
const MISIONES = [
  { texto: (h) => `Visita los tres escenarios (${['main', 's2', 's3'].filter((x) => h.has(x)).length}/3)`, hecha: (h) => ['main', 's2', 's3'].every((x) => h.has(x)) },
  { texto: () => 'Encuentra la carpa secreta', hecha: (h) => h.has('sec') },
  { texto: () => 'Consigue tu entrada', hecha: (h) => h.has('entrada') },
  { texto: () => 'Sube a la noria', hecha: (h) => h.has('wheel') }
];

// Avisos que salen en la píldora de abajo (toast).
const AVISOS = {
  vuelta: (n) => `Seguimos donde lo dejaste · Misiones ${n}/4`,
  montando: 'Montando la isla…',
  sinWebGL: 'Este navegador no puede mostrar el mundo 3D'
};

// Contador de fluidez (solo con ?fps en la dirección).
const FLUIDEZ = { contador: (fps, ms, pct) => `${fps} fps · ${ms} ms · 3D al ${pct} %` };

// Menú ☰ del móvil y ayuda de controles.
const MENU = {
  titulo: 'Menú', anochecer: '☾ Anochecer', amanecer: '☀ Amanecer',
  sin3d: 'Versión sin 3D', con3d: 'Ver en 3D',
  ayudaTitulo: 'Cómo moverte',
  tactil: [['▲', 'Andar'], ['◀ ▶', 'Girar'], ['↔', 'Arrastra la pantalla para mirar'], ['Salta', 'Saltar'], ['E', 'Hablar, entrar y ver horarios']],
  teclado: 'W / ↑ andar · A D girar · Arrastra para mirar · Shift correr · Espacio saltar · E hablar · N día / noche'
};

// Música: canciones libres (CC0, dominio público) de OpenGameArt; los archivos están en musica/ (ver musica/LEEME.md).
// El color es el sitio, no el estilo: cada escenario recorre todos los estilos, empezando por uno distinto.
// La carpa es un set de DJ: siempre techno. CC0 no obliga a citar, pero los créditos salen en la libreta igualmente.
// lista: false si se quitan los archivos (así el botón avisa sin buscarlos y no deja errores en la consola).
const MUSICA = {
  lista: true,
  no: '♪ Música: no', si: '♪ Música: sí',
  suena: 'Suena la música de cada escenario', calla: 'Música apagada', noHay: 'La música llegará pronto',
  creditosTitulo: 'Música (CC0, de OpenGameArt)',
  canciones: {
    pop: { archivo: 'musica/pop.mp3', titulo: 'Jay', autor: 'Pro Sensory', estilo: 'pop' },
    rock: { archivo: 'musica/rock.mp3', titulo: 'Doomed', autor: 'Alexander Ehlers', estilo: 'rock' },
    funk: { archivo: 'musica/funk.mp3', titulo: 'Midnight Cruiser', autor: 'Zane Little', estilo: 'funk' },
    house: { archivo: 'musica/house.mp3', titulo: 'Funky House', autor: 'Of Far Different Nature', estilo: 'house' },
    reggae: { archivo: 'musica/reggae.mp3', titulo: 'Regea', autor: 'Pro Sensory', estilo: 'reggae' },
    techno: { archivo: 'musica/techno.mp3', titulo: 'Bouncer', autor: 'Of Far Different Nature', estilo: 'techno' }
  },
  zonas: {
    main: ['pop', 'house', 'rock', 'reggae', 'funk'],
    s2: ['rock', 'funk', 'pop', 'house', 'reggae'],
    s3: ['reggae', 'pop', 'funk', 'rock', 'house'],
    sec: ['techno']
  }
};

Isla.datos = { ESCENARIOS, ZONAS, DIAS, ENTRADAS, LIBRETA, MARU, SITIOS, EN_EL_MAPA, MISIONES, AVISOS, MENU, FLUIDEZ, MUSICA };
})();
