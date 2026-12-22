// Contenido de cada panel. Devuelven HTML; los clics se resuelven en main.js con [data-hacer].
(function () {
'use strict';

const { DIAS, ESCENARIOS, ARTISTAS, FICHA, ENTRADAS, LIBRETA, MARU, SITIOS, EN_EL_MAPA, MENU, MUSICA } = Isla.datos;

// Dónde y cuándo toca un artista: primero en el día que se está mirando.
function actuacion(id, dia) {
  const orden = [dia, ...DIAS.keys()].filter((d, i, a) => a.indexOf(d) === i);
  for (const d of orden) for (const [esc, lista] of Object.entries(DIAS[d].horario)) {
    const fila = lista.find(([, x]) => x === id);
    if (fila) return { dia: d, esc, hora: fila[0] };
  }
  return null;
}
// Una fila del horario: si el artista tiene ficha, la fila es un botón que la abre.
const fila = ([h, id]) => {
  const a = ARTISTAS[id], dentro = `<time>${h}</time><strong>${a.nombre}</strong>`;
  return `<li>${a.texto ? `<button type="button" class="fila" data-hacer="artista" data-valor="${id}">${dentro}<span class="fila__ver" aria-hidden="true">→</span></button>` : `<div class="fila">${dentro}</div>`}</li>`;
};

const marco = (antetitulo, titulo, cuerpo, pie = '') => `
  <header class="panel__cabeza">
    <div><p class="antetitulo">${antetitulo}</p><h2 id="panel-titulo">${titulo}</h2></div>
    <button class="boton boton--cerrar" type="button" data-hacer="cerrar" aria-label="Cerrar">✕<span> Volver</span></button>
  </header>${cuerpo}${pie ? `<p class="mano panel__pie">${pie}</p>` : ''}`;

const horarios = ({ dia = 0, escenario = null }) => marco('Tres escenarios · El color es el sitio, no el estilo', `horarios del ${DIAS[dia].largo}`, `
  <div class="pestanas" role="group" aria-label="Día">${DIAS.map((d, i) => `<button type="button" class="chip" data-hacer="dia" data-valor="${i}" aria-pressed="${i === dia}">${d.corto}</button>`).join('')}</div>
  <div class="columnas">${Object.entries(ESCENARIOS).map(([id, e]) => `
    <section class="escenario tono-${e.zona}" ${id === escenario ? 'data-destacado' : ''}><h3>${e.nombre}</h3>
      <ol>${DIAS[dia].horario[id].map(fila).join('')}</ol>
    </section>`).join('')}</div>`, 'Cada concierto lleva el color de dónde toca · En los tres suena de todo');

// Ficha de artista: lleva el color del escenario donde toca (nunca el de su estilo).
const ficha = ({ id, dia = 0, sonando }) => {
  const a = ARTISTAS[id], donde = actuacion(id, dia), e = ESCENARIOS[donde.esc], d = DIAS[donde.dia], c = MUSICA.canciones[a.estilo];
  return `<div class="ficha tono-${e.zona}">${marco(`${e.nombre} · ${d.corto} · ${donde.hora}`, a.nombre, `
  <div class="ficha__cuerpo">
    <figure class="ficha__retrato"><img src="img/artistas/${id}.jpg" alt="${FICHA.retrato} ${a.nombre}" width="320" height="400"></figure>
    <div class="ficha__texto">
      <p class="chip ficha__ciudad">${a.ciudad}</p>
      <p class="mano ficha__bio">${a.texto}</p>
      <section class="ficha__cancion" aria-label="${FICHA.cancion}">
        <p class="ficha__estilo">${FICHA.cancion} · ${c.estilo}</p>
        <p class="mano">«${c.titulo}», ${c.autor}</p>
        <button type="button" class="boton" data-hacer="escuchar" data-valor="${a.estilo}" aria-pressed="${sonando}">${sonando ? FICHA.parar : FICHA.escuchar}</button>
      </section>
      <button type="button" class="pildora pildora--boton ficha__volver" data-hacer="volver" data-valor="${donde.dia}">${FICHA.volver} ${d.largo}</button>
    </div>
  </div>`, FICHA.pie)}</div>`;
};

const entradas = ({ tengo }) => marco('Taquilla de Maru', 'elige tu entrada', `
  <div class="columnas columnas--entradas">${ENTRADAS.map((t) => `
    <article class="entrada entrada--${t.color}"><p class="mini">Admit one · Nº ${t.n}</p><h3>${t.nombre}</h3><p class="precio">${t.precio}</p>
      <hr><p class="mini">${t.detalle}</p>
      <button type="button" class="boton" data-hacer="comprar">${tengo ? '✓ En tu mochila' : 'Me la quedo →'}</button></article>`).join('')}</div>`, 'Prototipo: aquí no se compra nada de verdad');

// Créditos de la música: título, autor y estilo de cada canción.
const creditos = () => {
  const con = Object.values(MUSICA.canciones).filter((p) => p.titulo);
  return con.length ? `<p class="libreta__creditos"><b>${MUSICA.creditosTitulo}</b> · ${con.map((p) => `${p.estilo}: «${p.titulo}», ${p.autor}`).join(' · ')}</p>` : '';
};
const libreta = () => marco('Punto de info · Libreta', 'antes de ir', `
  <dl class="libreta mano">${LIBRETA.map(([p, r]) => `<div><dt>${p}</dt><dd>${r}</dd></div>`).join('')}</dl>${creditos()}`, 'La libreta se guarda en el icono ✎');

const mapa = ({ con3d }) => marco('Mapa de la explanada', '¿adónde vamos?', `
  <div class="mapa">
    <div class="mapa__rueda" role="img" aria-label="Faro delante de la plaza, Ola a la derecha y Brisa a la izquierda"><i>Plaza</i><b style="left:50%;top:5%">Faro</b><b style="left:86%;top:72%">Ola</b><b style="left:14%;top:72%">Brisa</b></div>
    <ul class="leyenda mano"><li class="tono-faro">Rosa · Escenario Faro (principal)</li><li class="tono-ola">Azul · Escenario Ola</li><li class="tono-brisa">Amarillo · Escenario Brisa</li><li class="tono-arena">Arena · Plaza y servicios</li><li class="tono-cesped">Césped · Descanso entre zonas</li></ul>
  </div>
  <div class="destinos">${EN_EL_MAPA.map((id) => `<button type="button" class="destino tono-${SITIOS[id].tono}" data-hacer="ir" data-valor="${id}">${SITIOS[id].nombre}</button>`).join('')}</div>`,
  con3d ? 'Elige un sitio y apareces delante · Atajo: tecla M' : 'Elige un sitio y te contamos qué hay');

const sitio = ({ id }) => marco(SITIOS[id].nombre, SITIOS[id].titulo, `<p class="mano panel__texto">${SITIOS[id].texto}</p>`);

const dialogoMaru = () => `
  <p class="chip dialogo__nombre" id="dialogo-nombre">Maru · Taquilla</p>
  <p class="mano dialogo__texto">${MARU.saludo}</p>
  <div class="dialogo__opciones">
    <button type="button" class="opcion mano" data-hacer="panel" data-valor="entradas">▶ ¿Qué entradas hay?</button>
    <button type="button" class="opcion mano" data-hacer="camino">▶ ¿Dónde está el escenario?</button>
    <button type="button" class="opcion mano" data-hacer="cerrar">▶ Luego vuelvo</button>
  </div>`;

// Menú ☰ del móvil. Sin 3D solo ofrece volver al 3D (si el navegador puede).
const menu = ({ noche, en3d, puede3d, musica }) => `<div class="menu__caja">
  <header class="menu__cabeza"><h2 id="menu-titulo">${MENU.titulo}</h2>
    <button class="boton boton--cerrar" type="button" data-hacer="cerrar" aria-label="Cerrar">✕</button></header>
  <div class="menu__botones">
    ${en3d ? `<button type="button" class="chip chip--noche" data-hacer="noche">${noche ? MENU.amanecer : MENU.anochecer}</button>` : ''}
    ${en3d ? `<button type="button" class="chip chip--musica" data-hacer="musica" aria-pressed="${musica}">${musica ? MUSICA.si : MUSICA.no}</button>` : ''}
    ${en3d || puede3d ? `<button type="button" class="pildora pildora--boton" data-hacer="${en3d ? 'sin3d' : 'con3d'}">${en3d ? MENU.sin3d : MENU.con3d}</button>` : ''}
  </div>
  ${en3d ? `<h3 class="menu__antetitulo">${MENU.ayudaTitulo}</h3>
  <dl class="menu__ayuda">${MENU.tactil.map(([k, t]) => `<div><dt><kbd>${k}</kbd></dt><dd>${t}</dd></div>`).join('')}</dl>
  <p class="menu__teclado">${MENU.teclado}</p>` : ''}
</div>`;

Isla.paneles = { horarios, ficha, actuacion, entradas, libreta, mapa, sitio, dialogoMaru, menu };
})();
