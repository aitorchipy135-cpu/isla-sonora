// Todo el contenido editable del festival. Nombre, fechas, precios y artistas son PROVISIONALES.
(function () {
'use strict';

const ESCENARIOS = {
  main: { zona: 'faro', nombre: 'Escenario Faro · Principal' },
  s2: { zona: 'ola', nombre: 'Escenario Ola' },
  s3: { zona: 'brisa', nombre: 'Escenario Brisa' }
};
const ZONAS = { faro: 'Escenario Faro', ola: 'Escenario Ola', brisa: 'Escenario Brisa' };

// Artistas invitados (ficticios): 36, cada uno toca una vez. Su ficha lleva el color del escenario donde toca, nunca el de su estilo.
// estilo: qué canción suena en «Escuchar» (una de MUSICA.canciones). ciudad y texto: de tú, frases cortas.
// look: su retrato 3D (img/artistas/<id>.jpg, se genera con herramientas/retratos.html). Colores: nombres de la paleta 3D
// (js/mundo/paleta.js); piel y pelo: posición en PIEL y PELO. peinado: corto | largo | mono | gorra | sombrero | gorro (gorro: su color).
// objeto: micro | guitarra | cascos | saludo | dos; acento: el color de la guitarra o los cascos.
// Un artista sin texto sale en el horario pero no abre ficha.
const ARTISTAS = {
  // ---- viernes ----
  lumen: { nombre: 'Lumen', ciudad: 'Valencia', estilo: 'pop',
    texto: 'Canciones de verano con sintetizadores de los ochenta y un estribillo que no se te va de la cabeza. Su directo acaba siempre con todo el público cantando.',
    look: { piel: 1, pelo: 3, peinado: 'largo', ropa: 'yellow', pantalon: 'ink', zapatos: 'bone', gorro: 'pink', objeto: 'micro' } },
  'las-mareas': { nombre: 'Las Mareas', ciudad: 'Cádiz', estilo: 'funk',
    texto: 'Cinco músicas con vientos, bajo gordo y mucho baile. Tocan como si el escenario fuera una verbena de barrio.',
    look: { piel: 2, pelo: 0, peinado: 'mono', ropa: 'orange', pantalon: 'denim', zapatos: 'bone', gorro: 'ink', objeto: 'dos' } },
  'kiosko-azul': { nombre: 'Kiosko Azul', ciudad: 'Bilbao', estilo: 'rock',
    texto: 'Guitarras afiladas y letras sobre veranos que se acaban. Su segundo disco lo grabaron en una semana, en un local de ensayo junto a la ría.',
    look: { piel: 0, pelo: 1, peinado: 'corto', ropa: 'blue', pantalon: 'ink', zapatos: 'ink', gorro: 'ink', objeto: 'guitarra', acento: 'yellow' } },
  'noa-vertigo': { nombre: 'Noa Vértigo', ciudad: 'Barcelona', estilo: 'techno',
    texto: 'Cierra el primer día con techno de bombo firme y luces al ritmo. Ven con calzado cómodo: su sesión dura dos horas.',
    look: { piel: 1, pelo: 5, peinado: 'corto', ropa: 'ink', pantalon: 'ink', zapatos: 'bone', gorro: 'ink', objeto: 'cascos', acento: 'mint' } },
  coral: { nombre: 'Coral', ciudad: 'Lisboa', estilo: 'house',
    texto: 'Sesiones largas de house luminoso, con percusiones de su barrio y voces que entran y salen. Para bailar sin mirar el reloj.',
    look: { piel: 3, pelo: 0, peinado: 'mono', ropa: 'mint', pantalon: 'denim', zapatos: 'bone', gorro: 'blue', objeto: 'cascos', acento: 'pink' } },
  'duo-persiana': { nombre: 'Dúo Persiana', ciudad: 'Zaragoza', estilo: 'pop',
    texto: 'Dos hermanas, un teclado y armonías de voz que ponen la piel de gallina. Pop pequeño para cantar a dúo.',
    look: { piel: 0, pelo: 2, peinado: 'largo', ropa: 'lilac', pantalon: 'denim', zapatos: 'bone', gorro: 'ink', objeto: 'micro' } },
  'nueve-lunas': { nombre: 'Nueve Lunas', ciudad: 'Santa Cruz de Tenerife', estilo: 'reggae',
    texto: 'Reggae con timple canario y ritmos lentos para la hora del atardecer. Siempre invitan a alguien del público a tocar con ellos.',
    look: { piel: 2, pelo: 0, peinado: 'gorro', ropa: 'grass', pantalon: 'ink', zapatos: 'bone', gorro: 'yellow', objeto: 'saludo' } },
  'marea-alta': { nombre: 'Marea Alta', ciudad: 'A Coruña', estilo: 'rock',
    texto: 'Un trío que suena como una tormenta: batería enorme, bajo saturado y una guitarra que no para quieta.',
    look: { piel: 1, pelo: 4, peinado: 'largo', ropa: 'ink', pantalon: 'denim', zapatos: 'bone', gorro: 'ink', objeto: 'guitarra', acento: 'red' } },
  'siesta-larga': { nombre: 'Siesta Larga', ciudad: 'Almería', estilo: 'reggae',
    texto: 'Abren el escenario Brisa con canciones tranquilas para estirarse en el césped. Su lema: sin prisa, que hace calor.',
    look: { piel: 2, pelo: 1, peinado: 'sombrero', ropa: 'sand', pantalon: 'denim', zapatos: 'brown', gorro: 'orange', objeto: 'guitarra', acento: 'brown' } },
  duna: { nombre: 'Duna', ciudad: 'Marrakech', estilo: 'house',
    texto: 'House con percusiones del desierto y melodías de laúd pasadas por sintetizador. Un viaje sin moverte de la arena.',
    look: { piel: 3, pelo: 0, peinado: 'corto', ropa: 'bone', pantalon: 'ink', zapatos: 'bone', gorro: 'ink', objeto: 'cascos', acento: 'orange' } },
  'los-anzuelos': { nombre: 'Los Anzuelos', ciudad: 'Gijón', estilo: 'rock',
    texto: 'Cuatro amigos de un puerto pesquero con guitarras ruidosas y letras sobre el mar. Si ves volar una gorra, es que han empezado.',
    look: { piel: 0, pelo: 4, peinado: 'gorra', ropa: 'red', pantalon: 'denim', zapatos: 'ink', gorro: 'ink', objeto: 'guitarra', acento: 'orange' } },
  sal: { nombre: 'Sal', ciudad: 'Málaga', estilo: 'pop',
    texto: 'Pop luminoso con guitarra española y palmas. Sus canciones hablan de playas, bicis y amigos que vuelven en verano.',
    look: { piel: 1, pelo: 1, peinado: 'corto', ropa: 'pink', pantalon: 'bone', zapatos: 'bone', gorro: 'ink', objeto: 'micro' } },
  // ---- sábado ----
  'pez-globo': { nombre: 'Pez Globo', ciudad: 'Sevilla', estilo: 'funk',
    texto: 'Funk que se hincha y se hincha hasta explotar en el estribillo. Su bajista baila más que nadie en la explanada.',
    look: { piel: 2, pelo: 2, peinado: 'sombrero', ropa: 'yellow', pantalon: 'denim', zapatos: 'bone', gorro: 'pink', objeto: 'dos' } },
  'ambar-ruiz': { nombre: 'Ámbar Ruiz', ciudad: 'Madrid', estilo: 'pop',
    texto: 'Voz grave, letras sinceras y canciones que empiezan susurrando y acaban a gritos. Su primer disco salió hace un año.',
    look: { piel: 1, pelo: 4, peinado: 'largo', ropa: 'orange', pantalon: 'ink', zapatos: 'bone', gorro: 'ink', objeto: 'micro' } },
  'los-toldos': { nombre: 'Los Toldos', ciudad: 'Murcia', estilo: 'rock',
    texto: 'Rock de garaje con olor a verano: canciones de dos minutos, a toda velocidad y sin pausa entre una y otra.',
    look: { piel: 1, pelo: 0, peinado: 'corto', ropa: 'sea2', pantalon: 'ink', zapatos: 'ink', gorro: 'ink', objeto: 'guitarra', acento: 'pink' } },
  corriente: { nombre: 'Corriente', ciudad: 'Berlín', estilo: 'techno',
    texto: 'Techno hipnótico que va subiendo poco a poco, como la marea. Cierra el sábado con una sesión hecha para la noche.',
    look: { piel: 0, pelo: 6, peinado: 'mono', ropa: 'violet', pantalon: 'ink', zapatos: 'ink', gorro: 'ink', objeto: 'cascos', acento: 'yellow' } },
  'verbena-club': { nombre: 'Verbena Club', ciudad: 'Valladolid', estilo: 'funk',
    texto: 'Una banda de nueve personas con trompetas, coros y pasos de baile ensayados. Imposible quedarse quieto.',
    look: { piel: 3, pelo: 1, peinado: 'gorra', ropa: 'red', pantalon: 'bone', zapatos: 'bone', gorro: 'yellow', objeto: 'dos' } },
  'milo-y-la-grua': { nombre: 'Milo y la Grúa', ciudad: 'Vigo', estilo: 'rock',
    texto: 'Milo canta y su banda, «la Grúa», levanta un muro de guitarras detrás. Rock grande para corear con los brazos en alto.',
    look: { piel: 0, pelo: 3, peinado: 'corto', ropa: 'orange', pantalon: 'denim', zapatos: 'ink', gorro: 'ink', objeto: 'guitarra', acento: 'blue' } },
  tiza: { nombre: 'Tiza', ciudad: 'Granada', estilo: 'pop',
    texto: 'Pop dibujado a mano: canciones cortas, coros pegadizos y un ukelele que no suelta nunca.',
    look: { piel: 2, pelo: 5, peinado: 'mono', ropa: 'bone', pantalon: 'denim', zapatos: 'pink', gorro: 'ink', objeto: 'micro' } },
  'neon-salado': { nombre: 'Neón Salado', ciudad: 'Ibiza', estilo: 'house',
    texto: 'House de playa con olor a crema solar. Mezcla discos de su abuela con ritmos de ahora.',
    look: { piel: 1, pelo: 1, peinado: 'gorro', ropa: 'pink', pantalon: 'ink', zapatos: 'bone', gorro: 'yellow', objeto: 'cascos', acento: 'violet' } },
  hamaca: { nombre: 'Hamaca', ciudad: 'Tarifa', estilo: 'reggae',
    texto: 'Reggae suave con viento de levante. Trae su propia hamaca al escenario y, si hace falta, toca tumbado.',
    look: { piel: 2, pelo: 2, peinado: 'sombrero', ropa: 'mint', pantalon: 'denim', zapatos: 'bone', gorro: 'sand', objeto: 'saludo' } },
  'las-bengalas': { nombre: 'Las Bengalas', ciudad: 'Pamplona', estilo: 'pop',
    texto: 'Pop de fiesta mayor con guitarras brillantes. Cada concierto termina con confeti, aunque llueva.',
    look: { piel: 0, pelo: 4, peinado: 'mono', ropa: 'violet', pantalon: 'denim', zapatos: 'bone', gorro: 'ink', objeto: 'micro' } },
  'ritmo-polar': { nombre: 'Ritmo Polar', ciudad: 'Oslo', estilo: 'techno',
    texto: 'Techno frío para un día caluroso: sintetizadores cristalinos y un bombo que se nota en el pecho.',
    look: { piel: 0, pelo: 3, peinado: 'gorro', ropa: 'sea2', pantalon: 'ink', zapatos: 'ink', gorro: 'bone', objeto: 'cascos', acento: 'pink' } },
  cometa: { nombre: 'Cometa', ciudad: 'Ciudad de México', estilo: 'funk',
    texto: 'Funk con cumbia y guitarras que brillan como una feria. Su cantante salta del escenario al público en cada concierto.',
    look: { piel: 2, pelo: 0, peinado: 'largo', ropa: 'pink', pantalon: 'ink', zapatos: 'bone', gorro: 'ink', objeto: 'micro' } },
  // ---- domingo ----
  chanclas: { nombre: 'Chanclas', ciudad: 'Las Palmas', estilo: 'reggae',
    texto: 'Abren el último día del Faro con reggae alegre y letras de humor. Se suben al escenario descalzos.',
    look: { piel: 3, pelo: 0, peinado: 'gorra', ropa: 'yellow', pantalon: 'denim', zapatos: 'bone', gorro: 'blue', objeto: 'saludo' } },
  'iris-cano': { nombre: 'Iris Cano', ciudad: 'Córdoba', estilo: 'pop',
    texto: 'Pop con flamenco de fondo y una voz que llena la explanada. Sus canciones se cantan a pleno pulmón.',
    look: { piel: 1, pelo: 0, peinado: 'largo', ropa: 'violet', pantalon: 'ink', zapatos: 'bone', gorro: 'ink', objeto: 'micro' } },
  'gaviota-brava': { nombre: 'Gaviota Brava', ciudad: 'Santander', estilo: 'rock',
    texto: 'Rock directo y ruidoso, con un batería que toca de pie. Si te gustan los riffs, ponte delante.',
    look: { piel: 1, pelo: 2, peinado: 'corto', ropa: 'grass', pantalon: 'ink', zapatos: 'ink', gorro: 'ink', objeto: 'guitarra', acento: 'yellow' } },
  'la-infinita': { nombre: 'La Infinita', ciudad: 'Buenos Aires', estilo: 'funk',
    texto: 'Cierran el festival: doce músicos, vientos, cuerdas y un funk que no termina nunca. Literalmente: el último tema dura veinte minutos.',
    look: { piel: 2, pelo: 1, peinado: 'sombrero', ropa: 'orange', pantalon: 'ink', zapatos: 'bone', gorro: 'ink', objeto: 'dos' } },
  piscina: { nombre: 'Piscina', ciudad: 'Alicante', estilo: 'house',
    texto: 'House de tarde, fresco como un chapuzón. Pincha con una boya de flamenco a su lado.',
    look: { piel: 0, pelo: 5, peinado: 'largo', ropa: 'mint', pantalon: 'bone', zapatos: 'bone', gorro: 'ink', objeto: 'cascos', acento: 'orange' } },
  bajamar: { nombre: 'Bajamar', ciudad: 'Huelva', estilo: 'reggae',
    texto: 'Reggae con guitarras de su tierra y letras sobre el río y el mar. Mucho bajo y mucha calma.',
    look: { piel: 2, pelo: 0, peinado: 'gorro', ropa: 'red', pantalon: 'denim', zapatos: 'bone', gorro: 'grass', objeto: 'guitarra', acento: 'grass' } },
  'los-remos': { nombre: 'Los Remos', ciudad: 'San Sebastián', estilo: 'rock',
    texto: 'Rock de surf con guitarras llenas de eco. Sus conciertos parecen una película de playa.',
    look: { piel: 0, pelo: 3, peinado: 'gorra', ropa: 'blue', pantalon: 'bone', zapatos: 'ink', gorro: 'yellow', objeto: 'guitarra', acento: 'mint' } },
  voltio: { nombre: 'Voltio', ciudad: 'Castellón', estilo: 'techno',
    texto: 'Techno eléctrico con chispazos de acid. Lo vas a oír desde la noria.',
    look: { piel: 1, pelo: 0, peinado: 'corto', ropa: 'yellow', pantalon: 'ink', zapatos: 'ink', gorro: 'ink', objeto: 'cascos', acento: 'blue' } },
  merienda: { nombre: 'Merienda', ciudad: 'Salamanca', estilo: 'pop',
    texto: 'Pop dulce para empezar la tarde del domingo: guitarras suaves, coros y alguna canción para saltar.',
    look: { piel: 1, pelo: 3, peinado: 'mono', ropa: 'grass2', pantalon: 'denim', zapatos: 'bone', gorro: 'ink', objeto: 'micro' } },
  'nube-baja': { nombre: 'Nube Baja', ciudad: 'Oporto', estilo: 'house',
    texto: 'House ligero y soleado, con voces en portugués. Ideal para bailar con los pies en la arena.',
    look: { piel: 3, pelo: 1, peinado: 'corto', ropa: 'lilac', pantalon: 'ink', zapatos: 'bone', gorro: 'ink', objeto: 'cascos', acento: 'yellow' } },
  'tropico-lento': { nombre: 'Trópico Lento', ciudad: 'La Habana', estilo: 'funk',
    texto: 'Funk con son cubano y percusión en directo. Te enseñan un paso de baile antes de empezar.',
    look: { piel: 3, pelo: 0, peinado: 'sombrero', ropa: 'sand', pantalon: 'ink', zapatos: 'bone', gorro: 'brown', objeto: 'guitarra', acento: 'red' } },
  'fin-de-fiesta': { nombre: 'Fin de Fiesta', ciudad: 'Madrid', estilo: 'techno',
    texto: 'Cierra el escenario Brisa con techno de despedida. Cuando se apaguen las luces, ya será la hora de volver.',
    look: { piel: 1, pelo: 6, peinado: 'largo', ropa: 'ink', pantalon: 'ink', zapatos: 'bone', gorro: 'ink', objeto: 'cascos', acento: 'pink' } }
};
// Horario: [hora, artista] en cada escenario. Faro abre a las 17:30, Ola a las 17:00 y Brisa a las 16:30.
const DIAS = [
  { corto: 'Vie 10', largo: 'viernes', horario: {
    main: [['17:30', 'lumen'], ['19:15', 'las-mareas'], ['21:00', 'kiosko-azul'], ['23:30', 'noa-vertigo']],
    s2: [['17:00', 'coral'], ['18:45', 'duo-persiana'], ['20:30', 'nueve-lunas'], ['22:15', 'marea-alta']],
    s3: [['16:30', 'siesta-larga'], ['18:00', 'duna'], ['19:45', 'los-anzuelos'], ['21:30', 'sal']] } },
  { corto: 'Sáb 11', largo: 'sábado', horario: {
    main: [['17:30', 'pez-globo'], ['19:15', 'ambar-ruiz'], ['21:00', 'los-toldos'], ['23:30', 'corriente']],
    s2: [['17:00', 'verbena-club'], ['18:45', 'milo-y-la-grua'], ['20:30', 'tiza'], ['22:15', 'neon-salado']],
    s3: [['16:30', 'hamaca'], ['18:00', 'las-bengalas'], ['19:45', 'ritmo-polar'], ['21:30', 'cometa']] } },
  { corto: 'Dom 12', largo: 'domingo', horario: {
    main: [['17:30', 'chanclas'], ['19:15', 'iris-cano'], ['21:00', 'gaviota-brava'], ['23:30', 'la-infinita']],
    s2: [['17:00', 'piscina'], ['18:45', 'bajamar'], ['20:30', 'los-remos'], ['22:15', 'voltio']],
    s3: [['16:30', 'merienda'], ['18:00', 'nube-baja'], ['19:45', 'tropico-lento'], ['21:30', 'fin-de-fiesta']] } }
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

// Reloj del juego: qué día y qué hora es de tarde y de noche (tecla N). En cada escenario toca quien toque a esa hora.
const RELOJ = { dia: 0, tarde: '18:10', noche: '23:40' };

// Ficha de artista.
const FICHA = { escuchar: '▶ Escuchar', parar: '■ Parar', volver: '← Horario del', cancion: 'Canción de referencia', retrato: 'Retrato de',
  pie: 'La ficha lleva el color del escenario donde toca · El estilo no tiene color', suena: 'Suena', calla: 'Canción parada' };

Isla.datos = { ESCENARIOS, ZONAS, DIAS, ARTISTAS, FICHA, RELOJ, ENTRADAS, LIBRETA, MARU, SITIOS, EN_EL_MAPA, MISIONES, AVISOS, MENU, FLUIDEZ, MUSICA };
})();
