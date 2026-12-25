/* IVO: The Hollow Crown — web oficial. Sin dependencias. */
(() => {
  'use strict';

  // ------------------------------------------------------------------ AJUSTES FÁCILES
  // Cuando exista el tráiler, pega aquí su enlace de YouTube y el botón de la portada dirá «Ver tráiler».
  const TRAILER = '';
  // Estadísticas: ver ESTADISTICAS.txt. Si GoatCounter está activado, los clics con data-evento se cuentan solos.

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const raiz = document.documentElement;
  const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const idioma = () => (raiz.lang === 'en' ? 'en' : 'es');

  // ------------------------------------------------------------------ estadísticas (sin cookies, opcional)
  function contar(evento) {
    try {
      if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: 'evento/' + evento, title: evento, event: true });
    } catch (e) { /* sin estadísticas: no pasa nada */ }
  }
  document.addEventListener('click', e => { const a = e.target.closest('[data-evento]'); if (a) contar(a.dataset.evento); });

  // ------------------------------------------------------------------ idioma
  const META = {
    es: { title: 'IVO: The Hollow Crown — Web oficial del videojuego · metroidvania gratis', desc: 'Web oficial de IVO: The Hollow Crown, un metroidvania de fantasía oscura gratis: 6 mundos, 189 salas, 17 jefes, 3 finales y cooperativo local. Descárgalo en Microsoft Store o juega en el navegador.' },
    en: { title: 'IVO: The Hollow Crown — Official Game Website · free metroidvania', desc: 'Discover IVO: The Hollow Crown, a free dark fantasy metroidvania featuring mysterious worlds, challenging bosses, three endings and local co-op. Get it on Microsoft Store or play in your browser.' },
  };
  $$('[data-alt-en]').forEach(el => { el.dataset.altEs = el.alt; });
  $$('[data-aria-en]').forEach(el => { el.dataset.ariaEs = el.getAttribute('aria-label') || ''; });
  function ponerIdioma(l, guardar) {
    raiz.lang = l;
    $$('[data-alt-en]').forEach(el => { el.alt = l === 'en' ? el.dataset.altEn : el.dataset.altEs; });
    $$('[data-aria-en]').forEach(el => { el.setAttribute('aria-label', l === 'en' ? el.dataset.ariaEn : el.dataset.ariaEs); });
    $$('[data-idioma]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.idioma === l)));
    document.title = META[l].title;
    const d = $('meta[name="description"]'); if (d) d.content = META[l].desc;
    if (guardar) { try { localStorage.setItem('ivo.web.lang', l); } catch (e) {} contar('idioma_' + l); }
    document.dispatchEvent(new CustomEvent('idioma'));
  }
  $$('[data-idioma]').forEach(b => b.addEventListener('click', () => ponerIdioma(b.dataset.idioma, true)));
  ponerIdioma(idioma(), false);

  if (TRAILER) {
    const b = $('#boton-video');
    if (b) { b.href = TRAILER; b.dataset.evento = 'clic_trailer_portada'; $$('.pila > [lang]', b).forEach(s => { s.textContent = s.lang === 'en' ? 'Watch trailer' : 'Ver tráiler'; }); }
  }

  // ------------------------------------------------------------------ barra, menú móvil y sección activa
  const barra = $('#barra'), botonMenu = $('.boton-menu'), panel = $('#panel-movil');
  const alDesplazar = () => barra.classList.toggle('solida', scrollY > 40);
  addEventListener('scroll', alDesplazar, { passive: true }); alDesplazar();
  function menu(abrir) {
    botonMenu.setAttribute('aria-expanded', String(abrir));
    panel.classList.toggle('abierto', abrir);
    document.body.classList.toggle('menu-abierto', abrir);
    const es = idioma() === 'es';
    botonMenu.setAttribute('aria-label', abrir ? (es ? 'Cerrar menú' : 'Close menu') : (es ? 'Abrir menú' : 'Open menu'));
    if (abrir) { const p = $('a', panel); p && p.focus(); }
  }
  botonMenu.addEventListener('click', () => menu(botonMenu.getAttribute('aria-expanded') !== 'true'));
  panel.addEventListener('click', e => { if (e.target.closest('a')) menu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && panel.classList.contains('abierto')) { menu(false); botonMenu.focus(); } });
  addEventListener('resize', () => { if (innerWidth >= 1000 && panel.classList.contains('abierto')) menu(false); });

  const enlaces = $$('.menu a');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entradas => {
      entradas.forEach(en => {
        if (!en.isIntersecting) return;
        enlaces.forEach(a => a.setAttribute('aria-current', String(a.getAttribute('href') === '#' + en.target.id)));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main > section[id]').forEach(s => io.observe(s));

    // apariciones suaves
    const ver = new IntersectionObserver(entradas => {
      entradas.forEach(en => { if (en.isIntersecting) { en.target.classList.add('visto'); ver.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    $$('.aparece').forEach(el => ver.observe(el));
  } else {
    $$('.aparece').forEach(el => el.classList.add('visto'));
  }

  // ------------------------------------------------------------------ paralaje de la portada
  const capas = $$('[data-paralaje]');
  if (!sinMovimiento && capas.length) {
    let pendiente = false;
    const mover = () => {
      pendiente = false;
      const y = scrollY; if (y > innerHeight * 1.2) return;
      capas.forEach(c => { c.style.transform = `translate3d(0, ${(y * c.dataset.paralaje).toFixed(1)}px, 0)`; });
    };
    addEventListener('scroll', () => { if (!pendiente) { pendiente = true; requestAnimationFrame(mover); } }, { passive: true });
  }

  // ------------------------------------------------------------------ mundos (pestañas)
  const tabs = $$('.mundo-tab');
  function elegirMundo(tab, foco) {
    tabs.forEach(t => {
      const sel = t === tab;
      t.setAttribute('aria-selected', String(sel)); t.tabIndex = sel ? 0 : -1;
      const p = document.getElementById(t.getAttribute('aria-controls'));
      p.hidden = !sel;
      if (sel) { p.classList.remove('entra'); void p.offsetWidth; if (!sinMovimiento) p.classList.add('entra'); }
    });
    if (foco) tab.focus();
    contar('mundo_' + tab.getAttribute('aria-controls'));
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => elegirMundo(t));
    t.addEventListener('keydown', e => {
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (d) { e.preventDefault(); elegirMundo(tabs[(i + d + tabs.length) % tabs.length], true); }
      if (e.key === 'Home') { e.preventDefault(); elegirMundo(tabs[0], true); }
      if (e.key === 'End') { e.preventDefault(); elegirMundo(tabs[tabs.length - 1], true); }
    });
  });

  // ------------------------------------------------------------------ datos: jefes y personajes (solo información verificada del juego)
  const MUNDO = {
    vhaldria: { es: 'Vhaldria', en: 'Vhaldria' }, valle: { es: 'El Valle de Ceniza', en: 'The Ash Valley' }, mar: { es: 'El Mar de Cristal', en: 'The Crystal Sea' },
    catedral: { es: 'La Catedral del Silencio', en: 'The Cathedral of Silence' }, umbral: { es: 'El Umbral Carmesí', en: 'The Crimson Threshold' }, vacio: { es: 'El Corazón del Vacío', en: 'The Heart of the Void' },
  };
  const J = (id, mundo, es, en, tipo, img = true) => ({ id, mundo, es, en, tipo, img });
  const TIPO = { jefe: { es: 'Jefe', en: 'Boss' }, final: { es: 'Jefe final', en: 'Final boss' }, opcional: { es: 'Opcional', en: 'Optional' }, secreto: { es: 'Secreto', en: 'Secret' } };
  const JEFES = [
    J('verdugo', 'vhaldria', ['El Verdugo de la Plaza', 'Espera en la plaza de Vhaldria. Nera y Odin sacaron a Ivo de ahí antes de que el Verdugo lo partiera en dos.'], ['The Executioner of the Square', 'He waits in the square of Vhaldria. Nera and Odin got Ivo out of there before the Executioner split him in two.'], 'jefe'),
    J('monumento', 'vhaldria', ['El Monumento', 'Uno de los seis jefes de Vhaldria.'], ['The Monument', 'One of the six bosses of Vhaldria.'], 'jefe'),
    J('lampara', 'vhaldria', ['La Lámpara Ahogada', 'Uno de los seis jefes de Vhaldria.'], ['The Drowned Lamp', 'One of the six bosses of Vhaldria.'], 'jefe'),
    J('guardian_real', 'vhaldria', ['El Guardián Real', 'Uno de los seis jefes de Vhaldria.'], ['The Royal Guardian', 'One of the six bosses of Vhaldria.'], 'jefe'),
    J('hermandad', 'vhaldria', ['La Hermandad Bautha', 'Tres hermanos: Alaxar, Marioth y Gastorn. Al vencerlos se abre el Valle de Ceniza.'], ['The Bautha Brotherhood', 'Three brothers: Alaxar, Marioth and Gastorn. Defeating them opens the Ash Valley.'], 'jefe'),
    J('eco_rey', 'vhaldria', ['El Eco del Rey', 'El jefe final de IVO: The Hollow Crown.'], ['The Echo of the King', 'The final boss of IVO: The Hollow Crown.'], 'final'),
    J('viuda', 'valle', ['La Viuda de las Brasas', 'Jefa opcional del Valle de Ceniza, con tres fases.'], ['The Ember Widow', 'Optional boss of the Ash Valley, with three phases.'], 'opcional'),
    J('coloso', 'valle', ['El Coloso de Ceniza', 'Una máquina gigante con taladro. Al vencerlo se abre la Grieta del Lago, que lleva al Mar de Cristal.'], ['The Ash Colossus', 'A giant machine with a drill. Defeating it opens the Lake Crack, which leads to the Crystal Sea.'], 'final'),
    J('reina', 'mar', ['La Reina Abismal', 'Una reina de cristal gigante. Al vencerla, una corriente lleva a la Catedral del Silencio.'], ['The Abyssal Queen', 'A giant glass queen. After defeating her, a current leads to the Cathedral of Silence.'], 'final'),
    J('secreto_mar', 'mar', ['???', 'Un jefe opcional escondido en el Mar de Cristal. Solo lo encuentra quien explora.'], ['???', 'An optional boss hidden in the Crystal Sea. Only explorers will find it.'], 'secreto', false),
    J('cardenal', 'catedral', ['El Cardenal del Silencio', 'Lo espera en la Cámara del Silencio, frente a un órgano gigante. Tras él se abre una grieta roja.'], ['The Cardinal of Silence', 'He waits in the Chamber of Silence, in front of a giant organ. After him a red crack opens.'], 'final'),
    J('secreto_catedral', 'catedral', ['???', 'Un jefe opcional escondido en la Catedral del Silencio. Solo lo encuentra quien explora.'], ['???', 'An optional boss hidden in the Cathedral of Silence. Only explorers will find it.'], 'secreto', false),
    J('arquitecto', 'umbral', ['El Arquitecto del Umbral', 'El jefe principal del Umbral Carmesí. Tras él espera la Última Puerta.'], ['The Architect of the Threshold', 'The main boss of the Crimson Threshold. Beyond him waits the Last Door.'], 'final'),
    J('secreto_umbral', 'umbral', ['???', 'Un jefe secreto escondido en el Umbral Carmesí. Solo lo encuentra quien explora.'], ['???', 'A secret boss hidden in the Crimson Threshold. Only explorers will find it.'], 'secreto', false),
    J('eco', 'vacio', ['El Eco Primordial', 'Un combate que castiga repetir siempre lo mismo.'], ['The Primordial Echo', 'A fight that punishes doing the same thing over and over.'], 'jefe'),
    J('heraldo', 'vacio', ['El Heraldo de las Primeras Voces', 'En el Templo de las Primeras Voces lanza orbes violetas: aprende a absorberlos y a leer el suelo.'], ['The Herald of the First Voices', 'In the Temple of the First Voices it hurls violet orbs: learn to absorb them and to read the floor.'], 'jefe'),
    J('voluntad', 'vacio', ['La Voluntad Primordial', 'El jefe final de IVO II, en un combate de cinco fases. En la fase III, la Memoria de los Mundos, la arena se tiñe con los colores de otros mundos.'], ['The Primordial Will', 'The final boss of IVO II, in a five-phase battle. In phase III, the Memory of the Worlds, the arena takes on the colours of other worlds.'], 'final'),
  ];
  const PERSONAJES = {
    ivo: { es: ['Ivo', 'Protagonista', 'Todos los mundos', 'En una excursión del colegio tomó un sendero que nadie más veía y cayó en Vhaldria. Despertó con un líquido negro en las manos que le obedece, lo protege y a veces parece tener voluntad propia.'],
      en: ['Ivo', 'Protagonist', 'Every world', 'On a school trip he took a path no one else could see and fell into Vhaldria. He woke up with a black liquid on his hands that obeys him, protects him and sometimes seems to have a will of its own.'] },
    silas: { es: ['Silas', 'Jugador 2', 'Cooperativo local', 'El compañero del modo cooperativo para dos jugadores en la misma computadora, con su propio personaje. Si cae en combate, vuelve en unos segundos.'],
      en: ['Silas', 'Player 2', 'Local co-op', 'The partner in the two-player co-op mode on the same computer, with his own character. If he falls in battle, he comes back in a few seconds.'] },
    mac: { es: ['Mac', 'El mejor amigo de Ivo', 'Al otro lado de la grieta', 'No ha dejado de buscar a Ivo. Cuando Ivo descansa, sueña con él: hay 8 sueños de Mac en total.'],
      en: ['Mac', "Ivo's best friend", 'On the other side of the crack', 'He has not stopped looking for Ivo. When Ivo rests, he dreams of him: there are 8 dreams of Mac in total.'] },
    nera: { es: ['Nera', 'Rescatadora', 'Vhaldria', 'Junto a Odin, sacó a Ivo de la Plaza antes de que el Verdugo lo partiera en dos. Le pide hierbas de curación del Distrito Hundido.'],
      en: ['Nera', 'Rescuer', 'Vhaldria', 'Together with Odin, she got Ivo out of the Square before the Executioner split him in two. She asks him for healing herbs from the Sunken District.'] },
    odin: { es: ['Odin', 'Refugio de los Últimos', 'Vhaldria', 'El de la barba. Vive en el Refugio de los Últimos: lo que queda de los que se alzaron contra el Rey.'],
      en: ['Odin', 'Refuge of the Last', 'Vhaldria', 'The one with the beard. He lives in the Refuge of the Last: what remains of those who rose against the King.'] },
    edran: { es: ['Edran', 'Guardián de un archivo', 'Vhaldria', 'Cuida un archivo de Vhaldria. Dicen que debajo hay otro, cerrado por una membrana negra.'],
      en: ['Edran', 'Keeper of an archive', 'Vhaldria', 'He looks after an archive in Vhaldria. They say there is another one beneath it, sealed by a black membrane.'] },
    prisionero: { es: ['El Prisionero', 'Una carta sellada', 'Vhaldria', 'En el Laboratorio hay una carta sellada con su nombre. Tú decides a quién se la das.'],
      en: ['The Prisoner', 'A sealed letter', 'Vhaldria', 'In the Laboratory there is a sealed letter bearing his name. You decide who you give it to.'] },
    brann: { es: ['Brann', 'Comerciante · Forja', 'Vhaldria', '«El acero no pregunta de dónde vienes, chico. Yo tampoco.»'],
      en: ['Brann', 'Merchant · Forge', 'Vhaldria', '“Steel doesn’t ask where you come from, kid. Neither do I.”'] },
    maela: { es: ['Maela', 'Comerciante · Remedios', 'Vhaldria', 'Vende remedios para seguir adelante.'], en: ['Maela', 'Merchant · Remedies', 'Vhaldria', 'She sells remedies to keep you going.'] },
    corvina: { es: ['Corvina', 'Comerciante · Curiosidades', 'Vhaldria', 'Vende curiosidades.'], en: ['Corvina', 'Merchant · Curiosities', 'Vhaldria', 'She sells curiosities.'] },
  };
  const SELLO = '<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="currentColor"><path d="M9 46 Q32 51 55 46 L53 39 Q32 43 11 39 Z"/><path d="M27 41 L32 8 L37 41 Z"/><path d="M11 40 C10 33 8 27 4 22 C12 25 17 31 20 41 Z"/><path d="M53 40 C54 33 56 27 60 22 C52 25 47 31 44 41 Z"/></g><text x="32" y="36" text-anchor="middle" font-family="Cinzel,serif" font-size="14" fill="#101010">?</text></svg>';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const listaJefes = $('#lista-jefes');
  function pintarJefes() {
    const l = idioma(), filtro = ($('.jefes-filtro [aria-pressed="true"]') || {}).dataset?.filtro || 'todos';
    listaJefes.innerHTML = JEFES.map(j => {
      const [n] = j[l];
      const visual = j.img ? `<img src="img/jefes/${j.id}-640.webp" width="640" height="360" loading="lazy" alt="${esc((l === 'es' ? 'Captura de ' : 'Screenshot of ') + n)}">` : `<span class="sello">${SELLO}</span>`;
      return `<li data-mundo="${j.mundo}"${filtro !== 'todos' && filtro !== j.mundo ? ' hidden' : ''}><button class="tarjeta-btn jefe grabado" type="button" data-jefe="${j.id}">${visual}<span class="pie"><span class="n">${esc(n)}</span><span class="r">${esc(MUNDO[j.mundo][l])}</span><span class="etiqueta">${TIPO[j.tipo][l]}</span></span></button></li>`;
    }).join('');
  }
  pintarJefes();
  document.addEventListener('idioma', () => { pintarJefes(); });

  function filtros(grupo, items, atributo) {
    $$('.filtro', grupo).forEach(b => b.addEventListener('click', () => {
      $$('.filtro', grupo).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      const f = b.dataset.filtro;
      items().forEach(li => { li.hidden = !(f === 'todos' || li.dataset[atributo] === f); });
    }));
  }
  filtros($('.jefes-filtro'), () => $$('#lista-jefes > li'), 'mundo');
  filtros($('.galeria-filtro'), () => $$('#galeria-lista > li'), 'mundo');
  filtros($('.noticias-filtro'), () => $$('#lista-noticias > li'), 'cat');

  // ------------------------------------------------------------------ fichas (diálogo)
  const dlg = $('#ficha'), cont = $('#ficha-contenido');
  let ultimoFoco = null;
  function abrirDialogo(d) { ultimoFoco = document.activeElement; if (d.showModal) d.showModal(); else d.setAttribute('open', ''); }
  function cerrarDialogo(d) { if (d.close) d.close(); else d.removeAttribute('open'); }
  $$('dialog').forEach(d => {
    d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-cerrar]')) cerrarDialogo(d); });
    d.addEventListener('close', () => { if (ultimoFoco) ultimoFoco.focus(); });
  });
  const L = { mundo: { es: 'Mundo', en: 'World' }, tipo: { es: 'Tipo', en: 'Type' }, papel: { es: 'Papel', en: 'Role' }, donde: { es: 'Dónde', en: 'Where' } };
  function fichaJefe(id) {
    const j = JEFES.find(x => x.id === id); if (!j) return;
    const l = idioma(), [n, d] = j[l];
    cont.className = 'ficha grabado';
    cont.innerHTML = (j.img ? `<img src="img/jefes/${j.id}.webp" width="1280" height="720" alt="${esc((l === 'es' ? 'Captura real de ' : 'Real screenshot of ') + n)}">` : `<span class="sello" style="display:grid;place-items:center;min-height:220px;background:radial-gradient(circle,#2a2826,#1B1A19 70%)"><span style="width:30%;color:#48443F">${SELLO}</span></span>`) +
      `<div class="t"><h3 id="ficha-titulo">${esc(n)}</h3><p class="meta">${esc(MUNDO[j.mundo][l])}</p><p>${esc(d)}</p>
       <dl class="meta-lista"><dt>${L.mundo[l]}</dt><dd>${esc(MUNDO[j.mundo][l])}</dd><dt>${L.tipo[l]}</dt><dd>${TIPO[j.tipo][l]}</dd></dl></div>`;
    abrirDialogo(dlg); contar('ficha_jefe_' + id);
  }
  function fichaPersonaje(id) {
    const p = PERSONAJES[id]; if (!p) return;
    const l = idioma(), [n, papel, donde, d] = p[l];
    cont.className = 'ficha grabado retrato-f';
    cont.innerHTML = `<img src="img/personajes/${id}.webp" width="320" height="320" alt="${esc((l === 'es' ? 'Retrato de ' : 'Portrait of ') + n)}">
      <div class="t"><h3 id="ficha-titulo">${esc(n)}</h3><p class="meta">${esc(papel)}</p><p>${esc(d)}</p>
      <dl class="meta-lista"><dt>${L.papel[l]}</dt><dd>${esc(papel)}</dd><dt>${L.donde[l]}</dt><dd>${esc(donde)}</dd></dl></div>`;
    abrirDialogo(dlg); contar('ficha_personaje_' + id);
  }
  document.addEventListener('click', e => {
    const j = e.target.closest('[data-jefe]'); if (j) { fichaJefe(j.dataset.jefe); return; }
    const p = e.target.closest('[data-ficha]'); if (p) fichaPersonaje(p.dataset.ficha);
  });

  // ------------------------------------------------------------------ galería con visor
  const visor = $('#visor'), vImg = $('#visor-img'), vLienzo = $('#visor-lienzo');
  let actual = 0;
  const visibles = () => $$('#galeria-lista > li:not([hidden]) button');
  function mostrar(i) {
    const lista = visibles(); if (!lista.length) return;
    actual = (i + lista.length) % lista.length;
    const img = $('img', lista[actual]);
    vLienzo.classList.remove('zoom');
    vImg.src = img.dataset.grande; vImg.alt = img.alt;
    $('#visor-leyenda').textContent = $('span > [lang="' + idioma() + '"]', lista[actual])?.textContent || img.alt;
    $('#visor-contador').textContent = `${actual + 1} / ${lista.length}`;
    const sig = $('img', lista[(actual + 1) % lista.length]); if (sig) { const pre = new Image(); pre.src = sig.dataset.grande; }
  }
  $('#galeria-lista').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    mostrar(visibles().indexOf(b)); abrirDialogo(visor); contar('galeria_abrir');
  });
  $('#visor-ant').addEventListener('click', () => mostrar(actual - 1));
  $('#visor-sig').addEventListener('click', () => mostrar(actual + 1));
  vImg.addEventListener('click', () => vLienzo.classList.toggle('zoom'));
  visor.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') mostrar(actual - 1); if (e.key === 'ArrowRight') mostrar(actual + 1); });
  let x0 = null;
  vLienzo.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  vLienzo.addEventListener('touchend', e => {
    if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 45 && !vLienzo.classList.contains('zoom')) mostrar(actual + (dx < 0 ? 1 : -1));
  });

  // ------------------------------------------------------------------ interés en la expansión
  const bi = $('#boton-interes');
  if (bi) bi.addEventListener('click', () => {
    bi.disabled = true; $('#gracias-interes').hidden = false;
    try { localStorage.setItem('ivo.web.interes_ecos', '1'); } catch (e) {}
  });
  try { if (localStorage.getItem('ivo.web.interes_ecos') === '1' && bi) { bi.disabled = true; $('#gracias-interes').hidden = false; } } catch (e) {}

  // ------------------------------------------------------------------ opiniones: reseñas publicadas
  const listaR = $('#lista-resenas');
  if (listaR) {
    const resenas = Array.isArray(window.IVO_RESENAS) ? window.IVO_RESENAS : [];
    resenas.forEach(r => {
      const li = document.createElement('li'); li.className = 'resena grabado';
      const n = Math.max(0, Math.min(5, Math.round(Number(r.estrellas) || 0)));
      const est = document.createElement('p'); est.className = 'resena-estrellas';
      est.textContent = '★'.repeat(n) + '☆'.repeat(5 - n); est.setAttribute('aria-label', n + ' / 5');
      const txt = document.createElement('blockquote'); txt.textContent = String(r.texto || '');
      const pie = document.createElement('p'); pie.className = 'resena-pie';
      pie.textContent = '— ' + String(r.nombre || 'Anónimo') + (r.fecha ? ' · ' + r.fecha : '');
      li.append(est, txt, pie); listaR.append(li);
    });
    $('#resenas-vacio').hidden = resenas.length > 0;
  }

  // ------------------------------------------------------------------ opiniones: formulario → Formulario de Google
  // Si alguna vez se cambia el Formulario de Google, actualizar FORM_URL y los números entry.* (salen en window.FB_PUBLIC_LOAD_DATA_ del formulario).
  const VERSION_JUEGO = '2.9.1';   // cambiar cuando salga otra versión del juego
  const FORM_URL = 'https://docs.google.com/forms/d/e/1FAIpQLSfGIiowcXwY3Z8H2UYnlQDBawPlfQKY6PZCADbxYrm2GRAxXA/formResponse';
  const ENTRADA = { tipo: 'entry.923974973', estrellas: 'entry.1261161455', nombre: 'entry.671619827', mensaje: 'entry.2018468811',
    plataforma: 'entry.624744187', version: 'entry.547379907', donde: 'entry.89437678', publicar: 'entry.1056703441', idioma: 'entry.309850057' };
  const form = $('#form-opinion');
  if (form) {
    const estado = $('#estado-form'), boton = $('#boton-enviar');
    const T = {
      es: { corto: 'Escribe un poco más (al menos 10 letras).', estrellas: 'Elige de 1 a 5 estrellas.', espera: 'Espera un momento antes de enviar otro mensaje.',
        enviando: 'Enviando…', ok: '¡Gracias! Tu mensaje llegó. Lo leeremos pronto.', error: 'No se pudo enviar. Revisa tu conexión e inténtalo otra vez.' },
      en: { corto: 'Please write a bit more (at least 10 characters).', estrellas: 'Choose 1 to 5 stars.', espera: 'Please wait a moment before sending another message.',
        enviando: 'Sending…', ok: 'Thank you! Your message arrived. We will read it soon.', error: 'Could not send. Check your connection and try again.' },
    };
    const tipoActual = () => (form.querySelector('input[name="tipo"]:checked') || {}).value || 'resena';
    const mostrarTipo = () => { form.dataset.tipo = tipoActual(); };
    form.addEventListener('change', e => { if (e.target.name === 'tipo') { mostrarTipo(); estado.textContent = ''; } });
    mostrarTipo();
    // textos de las opciones en inglés
    const opciones = $$('option[data-en]', form); opciones.forEach(o => { o.dataset.es = o.textContent; });
    const traducirOpciones = () => opciones.forEach(o => { o.textContent = idioma() === 'en' ? o.dataset.en : o.dataset.es; });
    document.addEventListener('idioma', traducirOpciones); traducirOpciones();
    // si viene desde el juego publicado en otra tienda, el enlace puede traer ?plataforma=…
    const pq = new URLSearchParams(location.search).get('plataforma');
    if (pq && form.plataforma.querySelector('option[value="' + CSS.escape(pq) + '"]')) form.plataforma.value = pq;

    const avisar = (clave, bien) => { estado.textContent = T[idioma()][clave]; estado.classList.toggle('bien', !!bien); };
    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (form.sitio.value) return;                          // robot
      const tipo = tipoActual(), mensaje = form.mensaje.value.trim();
      const est = (form.querySelector('input[name="estrellas"]:checked') || {}).value || '';
      if (mensaje.length < 10) { avisar('corto'); form.mensaje.focus(); return; }
      if (tipo === 'resena' && !est) { avisar('estrellas'); return; }
      let ultimo = 0; try { ultimo = Number(localStorage.getItem('ivo.web.ultimo_mensaje')) || 0; } catch (er) {}
      if (Date.now() - ultimo < 60000) { avisar('espera'); return; }
      const datos = new URLSearchParams();
      datos.append(ENTRADA.tipo, tipo);
      datos.append(ENTRADA.estrellas, tipo === 'resena' ? est : '');
      datos.append(ENTRADA.nombre, form.nombre.value.trim().slice(0, 40));
      datos.append(ENTRADA.mensaje, mensaje.slice(0, 2000));
      datos.append(ENTRADA.plataforma, form.plataforma.value);
      datos.append(ENTRADA.version, VERSION_JUEGO);
      datos.append(ENTRADA.donde, tipo === 'bug' ? form.donde.value.trim().slice(0, 80) : '');
      datos.append(ENTRADA.publicar, tipo === 'resena' && form.publicar.checked ? 'si' : 'no');
      datos.append(ENTRADA.idioma, idioma() + ' / ' + (navigator.language || ''));
      boton.disabled = true; avisar('enviando');
      try {
        await fetch(FORM_URL, { method: 'POST', mode: 'no-cors', body: datos });
        try { localStorage.setItem('ivo.web.ultimo_mensaje', String(Date.now())); } catch (er) {}
        form.reset(); mostrarTipo(); avisar('ok', true); contar('opinion_' + tipo);
      } catch (er) { avisar('error'); }
      boton.disabled = false;
    });
  }
})();
