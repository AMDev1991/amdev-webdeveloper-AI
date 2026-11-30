/* eslint-disable no-undef */
/* Documentación interactiva de phpMyAdmin · Español */
(() => {
  'use strict';

  const D = window.PMA_DOCS;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const STORE_KEY = 'pma-docs-es-v1';

  const ICONS = {
    intro: '🚀', require: '🧩', setup: '⚙️', config: '🔧', user: '📘', settings: '🛠️',
    two_factor: '🔐', transformations: '✨', bookmarks: '🔖', privileges: '👥',
    relations: '🔗', charts: '📊', import_export: '🔄', themes: '🎨', other: 'ℹ️',
    faq: '❓', developers: '💻', security: '🛡️', vendors: '📦', copyright: '©️',
    credits: '🙌', glossary: '📖', genindex: '🔤', index: '🏠'
  };
  const DESCRIPTIONS = {
    intro: 'Qué es phpMyAdmin, sus funcionalidades y atajos de teclado.',
    require: 'Requisitos de servidor web, PHP, base de datos y navegador.',
    setup: 'Instalación en Linux, Windows, Docker, Composer y más.',
    config: 'Todas las opciones de configuración, explicadas una por una.',
    user: 'Guía de uso: seguridad, datos, objetos y operaciones habituales.',
    settings: 'Configuración desde la interfaz de phpMyAdmin.',
    two_factor: 'Protege el acceso con autenticación de dos factores.',
    transformations: 'Muestra los datos con formatos y funciones personalizados.',
    bookmarks: 'Guarda y reutiliza tus consultas SQL favoritas.',
    privileges: 'Gestiona usuarios, cuentas y permisos de MySQL.',
    relations: 'Relaciones, claves foráneas y campos de enlace.',
    charts: 'Visualiza resultados con gráficos de barras, líneas y más.',
    import_export: 'Importa y exporta datos en SQL, CSV, XML y otros formatos.',
    themes: 'Crea y personaliza temas visuales.',
    other: 'Fuentes adicionales de información y ayuda.',
    faq: 'Respuestas a las preguntas más frecuentes.',
    developers: 'Información para quienes desarrollan phpMyAdmin.',
    security: 'Política de seguridad y cómo informar de vulnerabilidades.',
    vendors: 'Bibliotecas externas y licencias incluidas.',
    copyright: 'Derechos de autor y licencias de terceros.',
    credits: 'Personas y traductores que han hecho posible el proyecto.',
    glossary: 'Definiciones de términos de bases de datos y phpMyAdmin.',
    genindex: 'Índice alfabético de todos los temas de la documentación.',
    index: 'Bienvenida y tabla de contenidos general.'
  };

  const QUIZ = [
    { q: '¿Qué es phpMyAdmin?', o: ['Un servidor de bases de datos', 'Una herramienta web escrita en PHP para administrar MySQL/MariaDB', 'Un editor de texto SQL de escritorio', 'Un motor de base de datos alternativo'], a: 1, e: 'Es una herramienta libre escrita en PHP para administrar servidores MySQL y MariaDB desde el navegador.' },
    { q: 'Al iniciar sesión en phpMyAdmin, ¿qué credenciales se comprueban?', o: ['Unas cuentas propias de phpMyAdmin', 'Las cuentas del sistema operativo', 'Las cuentas de usuarios válidas de MySQL', 'Siempre root sin contraseña'], a: 2, e: 'phpMyAdmin no gestiona cuentas propias: usuario y contraseña se pasan directamente a MySQL.' },
    { q: '¿Cuál de estos atajos abre la consola de phpMyAdmin?', o: ['c', 'k o CTRL+k', 'CTRL+s', 'Espacio'], a: 1, e: 'La tecla k (o CTRL+k / CTRL+ALT+c) muestra u oculta la consola.' },
    { q: '¿Qué atajo lleva a la página de inicio?', o: ['h', 'i', 'Inicio', 'CTRL+h'], a: 0, e: 'La tecla h navega a la página principal de phpMyAdmin.' },
    { q: '¿Cuál de estos formatos NO aparece entre los de exportación de phpMyAdmin?', o: ['CSV', 'XML', 'PDF', 'PNG'], a: 3, e: 'Entre otros, se pueden exportar CSV, XML, PDF, OpenDocument, Word 2000 y LaTeX; PNG no es un formato de exportación de datos.' },
    { q: '¿Qué permite la consulta por ejemplo (QBE)?', o: ['Crear consultas complejas uniendo automáticamente las tablas necesarias', 'Generar imágenes de las tablas', 'Borrar todas las tablas', 'Cambiar el idioma de la interfaz'], a: 0, e: 'QBE permite construir consultas complejas conectando de forma automática las tablas requeridas.' },
    { q: '¿Para qué sirve el almacenamiento de configuración de phpMyAdmin?', o: ['Para guardar ajustes del navegador', 'Para funciones como favoritos, historial, relaciones y anotaciones', 'Para instalar PHP', 'Para crear bases de datos nuevas'], a: 1, e: 'La configuración storage habilita características avanzadas como marcadores, historial SQL, relaciones y comentarios.' },
    { q: '¿Cuál NO es un modo de autenticación de phpMyAdmin?', o: ['cookie', 'http', 'config', 'ftp'], a: 3, e: 'Los modos son cookie, http, config y signon; ftp no existe.' },
    { q: '¿Qué es recomendable para asegurar una instalación pública?', o: ['Usar el modo config con la contraseña visible', 'Permitir acceso desde cualquier IP', 'Usar HTTPS y restringir el acceso', 'Desactivar todas las contraseñas'], a: 2, e: 'La documentación recomienda usar SSL/HTTPS, proteger la instalación y limitar quién puede acceder.' },
    { q: '¿Qué hace una transformación en phpMyAdmin?', o: ['Cambia el tipo de dato almacenado', 'Cambia la forma de mostrar un dato, por ejemplo un BLOB como imagen', 'Elimina registros duplicados', 'Renombra una base de datos'], a: 1, e: 'Las transformaciones alteran la presentación de los datos mediante funciones predefinidas, sin modificar la información guardada.' },
    { q: '¿Qué son los favoritos (bookmarks)?', o: ['Tablas marcadas como favoritas', 'Consultas SQL guardadas para reutilizar', 'Temas guardados', 'Usuarios administradores'], a: 1, e: 'Los favoritos son consultas SQL que se guardan para ejecutarlas de nuevo cuando se necesiten.' },
    { q: '¿Qué es una relación en phpMyAdmin?', o: ['Un atajo de teclado', 'Una asociación entre campos basada en claves foráneas', 'Un tipo de gráfico', 'Un modo de autenticación'], a: 1, e: 'Las relaciones enlazan campos de tablas mediante claves foráneas y permiten navegar entre datos relacionados.' },
    { q: '¿Cuál de estos es un tipo de gráfico disponible?', o: ['Circular / pastel', 'Radar 3D', 'Mapa de calor', 'Diagrama de Gantt'], a: 0, e: 'phpMyAdmin puede generar gráficos de barras, líneas, pastel, dispersión, spline y cronológicos.' },
    { q: '¿Qué formato se puede usar para IMPORTAR datos?', o: ['PNG', 'ZIP de imágenes', 'SQL, CSV, XML u OpenDocument', 'MP3'], a: 2, e: 'La importación admite archivos SQL, CSV, XML y hojas de cálculo OpenDocument, entre otros.' },
    { q: '¿Qué significa QBE en la documentación?', o: ['Query By Example', 'Quick Backup Engine', 'Query Base Error', 'Quality Browser Experience'], a: 0, e: 'QBE significa Query By Example (consulta por ejemplo).' },
    { q: '¿Dónde se deben reportar problemas de seguridad de phpMyAdmin?', o: ['En un foro público', 'En las redes sociales', 'Mediante el mecanismo privado descrito en la política de seguridad', 'No es necesario reportarlos'], a: 2, e: 'La política de seguridad indicada en la documentación explica cómo informar de forma privada y responsable.' },
    { q: '¿Qué hace la tecla «d + s» en una página de base de datos?', o: ['Guarda la base de datos', 'Va a la estructura de la base de datos', 'Muestra los ajustes', 'Ordena las tablas'], a: 1, e: 'd + s abre la estructura de la base de datos (y t + s la de una tabla).' },
    { q: '¿Qué motor permite a phpMyAdmin trabajar con claves foráneas?', o: ['MyISAM', 'InnoDB', 'Memory', 'CSV'], a: 1, e: 'InnoDB es el motor con soporte para claves foráneas; en MyISAM solo se comprueba la integridad referencial.' }
  ];

  let saved = loadStore();
  let currentPage = '';
  let currentAnchor = '';
  let searchResults = [];
  let searchActive = 0;
  let openGroups = new Set();
  let quizQuestions = [];
  let quizIndex = 0;
  let quizScore = 0;
  let quizAnswered = false;
  let toastTimer;

  /* ---------------- Persistencia ---------------- */
  function loadStore() {
    let theme = 'dark';
    try {
      const amuiTheme = localStorage.getItem('amui-theme');
      if (amuiTheme === 'dark' || amuiTheme === 'light') theme = amuiTheme;
    } catch (_) { /* modo privado */ }
    try {
      const raw = localStorage.getItem(STORE_KEY);
      const obj = raw ? JSON.parse(raw) : {};
      if (!localStorage.getItem('amui-theme') && (obj.theme === 'dark' || obj.theme === 'light')) theme = obj.theme;
      return {
        read: Array.isArray(obj.read) ? obj.read : [],
        notes: obj.notes && typeof obj.notes === 'object' ? obj.notes : {},
        theme,
        last: typeof obj.last === 'string' ? obj.last : ''
      };
    } catch (_) {
      return { read: [], notes: {}, theme, last: '' };
    }
  }
  function saveStore() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(saved));
      localStorage.setItem('amui-theme', saved.theme);
    } catch (_) { /* modo privado */ }
  }

  /* ---------------- Utilidades ---------------- */
  function esc(str) {
    return String(str).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  }
  function norm(str) {
    return String(str).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }
  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  }
  function chapterOrder() {
    const order = D.nav.map(g => g.page);
    Object.keys(D.pages).forEach(p => { if (!order.includes(p)) order.push(p); });
    return order;
  }
  function pageTitle(page) {
    return (D.pages[page] && D.pages[page].title) || DESCRIPTIONS[page] || page;
  }
  function routeFor(page, anchor) {
    return '#/' + encodeURIComponent(page) + (anchor ? '/' + encodeURIComponent(anchor) : '');
  }

  /* ---------------- Navegación lateral ---------------- */
  function renderNav() {
    const tree = $('#navTree');
    let html = `<div class="nav-group"><a class="nav-item" data-page="index" href="#/index"><span class="nav-ico">🏠</span><span class="nav-title">Inicio y bienvenida</span></a></div>`;
    D.nav.forEach((group, idx) => {
      const page = group.page;
      const active = currentPage === page;
      const isOpen = openGroups.has(page) || active;
      const checked = saved.read.includes(page) ? '<span class="nav-check" title="Leído">✓</span>' : '';
      html += `<div class="nav-group${isOpen ? ' open' : ''}" data-group="${esc(page)}">
        <div class="nav-item${active ? ' active' : ''}">
          <button class="nav-expand" data-expand="${esc(page)}" aria-label="Desplegar">${isOpen ? '▾' : '▸'}</button>
          <span class="nav-ico">${ICONS[page] || '📄'}</span>
          <a class="nav-title" href="${routeFor(page)}">${esc(group.title)}</a>
          ${checked}
        </div>
        <div class="nav-children">`;
      group.children.forEach(child => {
        const childActive = currentPage === child.page && currentAnchor === child.anchor;
        html += `<a class="nav-child${childActive ? ' active' : ''}" href="${routeFor(child.page, child.anchor)}">${esc(child.title)}</a>`;
      });
      html += `</div></div>`;
    });
    tree.innerHTML = html;

    $$('[data-expand]', tree).forEach(btn => btn.addEventListener('click', ev => {
      ev.preventDefault();
      ev.stopPropagation();
      const p = btn.dataset.expand;
      if (openGroups.has(p)) openGroups.delete(p); else openGroups.add(p);
      const group = btn.closest('.nav-group');
      group.classList.toggle('open', !group.classList.contains('open'));
      btn.textContent = group.classList.contains('open') ? '▾' : '▸';
    }));
    filterNav($('#navFilter').value);
    updateProgress();
  }

  function filterNav(query) {
    const q = norm(query.trim());
    $$('.nav-group', $('#navTree')).forEach(group => {
      let visible = false;
      $$('.nav-item .nav-title, .nav-child', group).forEach((el, i) => {
        const match = !q || norm(el.textContent).includes(q);
        const isChild = el.classList.contains('nav-child');
        el.style.display = match ? '' : 'none';
        if (match) visible = true;
        if (!isChild && q && match) el.style.display = '';
      });
      group.style.display = visible ? '' : 'none';
      if (q && visible) group.classList.add('open');
    });
    const any = $$('.nav-group', $('#navTree')).some(g => g.style.display !== 'none');
    let empty = $('#navEmpty');
    if (!any && !$('#navTree [data-page="index"]')) return;
    if (!any) {
      if (!empty) {
        empty = document.createElement('div');
        empty.id = 'navEmpty';
        empty.className = 'nav-empty';
        empty.textContent = 'No hay capítulos que coincidan.';
        $('#navTree').appendChild(empty);
      }
    } else if (empty) empty.remove();
  }

  function updateProgress() {
    const chapters = D.nav.map(g => g.page);
    const done = chapters.filter(p => saved.read.includes(p)).length;
    const pct = chapters.length ? Math.round((done / chapters.length) * 100) : 0;
    $('#progressBar').style.width = pct + '%';
    $('#footProgressBar').style.width = pct + '%';
    $('#progressText').textContent = `${done} de ${chapters.length} capítulos leídos`;
  }

  /* ---------------- Inicio ---------------- */
  function renderHome() {
    const sections = Object.values(D.pages).reduce((n, p) => n + p.toc.length, 0);
    const glossaryTerms = D.pages.glossary ? D.pages.glossary.toc.length : 0;
    const chapters = D.nav.map(g => g.page);
    const done = chapters.filter(p => saved.read.includes(p)).length;
    const last = saved.last && D.pages[saved.last] ? saved.last : '';
    const notesCount = Object.values(saved.notes).filter(v => v && v.trim()).length;

    const cards = D.nav.map(g => {
      const page = g.page;
      const read = saved.read.includes(page);
      return `<a class="card" href="${routeFor(page)}">
        <div class="card-top"><span class="card-ico">${ICONS[page] || '📄'}</span><h3>${esc(g.title)}</h3></div>
        <p>${esc(DESCRIPTIONS[page] || '')}</p>
        <div class="card-meta"><span>${g.children.length} secciones</span><span class="${read ? 'done-badge' : ''}">${read ? '✓ Leído' : 'Sin leer'}</span></div>
      </a>`;
    }).join('');

    $('#main').innerHTML = `
      <section class="hero">
        <span class="eyebrow">DOCUMENTACIÓN OFICIAL EN ESPAÑOL</span>
        <h1>Todo phpMyAdmin, a tu ritmo</h1>
        <p>Explora la documentación completa con búsqueda instantánea, índice por capítulos, notas personales, seguimiento de lectura y un cuestionario para practicar.</p>
        <div class="hero-actions">
          <a class="btn btn-primary" href="${routeFor('intro')}">Empezar por la introducción →</a>
          <button class="btn" id="heroSearch">⌕ Buscar en todo</button>
          <button class="btn" id="heroQuiz">✦ Hacer el cuestionario</button>
        </div>
      </section>
      ${last ? `<div class="continue-card"><div><small>CONTINUAR DONDE LO DEJASTE</small><strong>${esc(pageTitle(last))}</strong></div><a class="btn" href="${routeFor(last)}">Continuar →</a></div>` : ''}
      <div class="stats">
        <div class="stat"><strong>${Object.keys(D.pages).length}</strong><span>páginas de documentación</span></div>
        <div class="stat"><strong>${sections}</strong><span>secciones indexadas</span></div>
        <div class="stat"><strong>${glossaryTerms}</strong><span>términos del glosario</span></div>
        <div class="stat"><strong>${done}/${chapters.length}</strong><span>capítulos leídos</span></div>
      </div>
      <div class="section-heading"><h2>Capítulos</h2><small>${notesCount} nota${notesCount === 1 ? '' : 's'} guardada${notesCount === 1 ? '' : 's'}</small></div>
      <div class="cards">${cards}</div>
      <div class="section-heading"><h2>Herramientas interactivas</h2></div>
      <div class="tools">
        <button class="tool" data-tool="search"><span class="tool-ico">⌕</span><span><strong>Búsqueda global</strong><small>Encuentra cualquier tema al instante</small></span></button>
        <button class="tool" data-tool="quiz"><span class="tool-ico">✦</span><span><strong>Cuestionario</strong><small>${QUIZ.length} preguntas con explicación</small></span></button>
        <a class="tool" href="${routeFor('glossary')}"><span class="tool-ico">📖</span><span><strong>Glosario</strong><small>Términos y definiciones clave</small></span></a>
        <button class="tool" data-tool="help"><span class="tool-ico">⌨️</span><span><strong>Atajos de teclado</strong><small>Navega sin usar el ratón</small></span></button>
      </div>
      <footer class="site-foot">
        Contenido basado en la <a href="${D.meta.source}" target="_blank" rel="noopener">documentación oficial de phpMyAdmin en español</a>.
        Versión local generada automáticamente; funciona sin conexión. Las notas y el progreso se guardan solo en este navegador.
      </footer>`;
    $('#heroSearch').addEventListener('click', openSearch);
    $('#heroQuiz').addEventListener('click', openQuiz);
    $$('[data-tool]', $('#main')).forEach(btn => btn.addEventListener('click', () => {
      const tool = btn.dataset.tool;
      if (tool === 'search') openSearch();
      if (tool === 'quiz') openQuiz();
      if (tool === 'help') openModal('helpModal');
    }));
    $('#toc').innerHTML = '';
    document.title = 'Documentación interactiva de phpMyAdmin · Español';
  }

  /* ---------------- Capítulo ---------------- */
  function renderChapter(page, anchor) {
    const data = D.pages[page];
    if (!data) {
      $('#main').innerHTML = `<div class="chapter-head"><h1>Página no encontrada</h1>
        <p>No existe una página con el identificador «${esc(page)}».</p>
        <a class="btn" href="#/">Volver al inicio</a></div>`;
      $('#toc').innerHTML = '';
      return;
    }

    const order = chapterOrder();
    const pos = order.indexOf(page);
    const prev = pos > 0 ? order[pos - 1] : null;
    const next = pos >= 0 && pos < order.length - 1 ? order[pos + 1] : null;
    const words = data.text.split(/\s+/).length;
    const mins = Math.max(1, Math.ceil(words / 220));
    const read = saved.read.includes(page);
    const note = saved.notes[page] || '';
    let parent = '';
    D.nav.forEach(g => { if (g.children.some(c => c.page === page)) parent = g.title; });

    $('#main').innerHTML = `
      <div class="crumbs"><a href="#/">Inicio</a>${parent ? `<span>›</span><a href="${routeFor(D.nav.find(g => g.title === parent).page)}">${esc(parent)}</a>` : ''}<span>›</span><span>${esc(data.title)}</span></div>
      <div class="chapter-head">
        <h1>${esc(data.title)}</h1>
        <div class="chapter-meta"><span>⏱️ ${mins} min de lectura</span><span>📑 ${data.toc.length} secciones</span><a href="${data.source}" target="_blank" rel="noopener">Ver original ↗</a></div>
        <div class="chapter-tools">
          <button class="btn ${read ? 'btn-active' : ''}" id="readBtn">${read ? '✓ Leído' : '○ Marcar como leído'}</button>
          <button class="btn" id="noteBtn">📝 Mis notas</button>
          <button class="btn" id="quizBtn">✦ Practicar</button>
          <button class="btn" id="printBtn">🖨️ Imprimir</button>
        </div>
      </div>
      <article class="doc-body" id="docBody">${data.html}</article>
      <section class="notes-panel" id="notesPanel">
        <h3>Mis notas sobre este capítulo</h3>
        <p>Se guardan automáticamente en este navegador. Solo tú puedes verlas.</p>
        <textarea id="noteArea" placeholder="Escribe aquí tus apuntes, recordatorios o ejemplos…">${esc(note)}</textarea>
        <span class="note-status" id="noteStatus"></span>
      </section>
      <nav class="chapter-nav">
        ${prev ? `<a href="${routeFor(prev)}"><small>← Capítulo anterior</small>${esc(pageTitle(prev))}</a>` : '<span></span>'}
        ${next ? `<a href="${routeFor(next)}"><small>Capítulo siguiente →</small>${esc(pageTitle(next))}</a>` : '<span></span>'}
      </nav>
      <footer class="site-foot">Fuente: <a href="${data.source}" target="_blank" rel="noopener">documentación oficial en español</a> · <a href="#/">Volver al inicio</a></footer>`;

    // Botones de copiar en bloques de código
    $$('.highlight', $('#docBody')).forEach(block => {
      const btn = document.createElement('button');
      btn.className = 'copy-code';
      btn.type = 'button';
      btn.textContent = 'Copiar';
      btn.addEventListener('click', () => {
        const code = block.querySelector('pre');
        copyText(code ? code.innerText : block.innerText);
        btn.textContent = '¡Copiado!';
        setTimeout(() => { btn.textContent = 'Copiar'; }, 1400);
      });
      block.appendChild(btn);
    });

    $('#readBtn').addEventListener('click', () => {
      const i = saved.read.indexOf(page);
      if (i >= 0) saved.read.splice(i, 1); else saved.read.push(page);
      saveStore();
      renderNav();
      const nowRead = saved.read.includes(page);
      $('#readBtn').textContent = nowRead ? '✓ Leído' : '○ Marcar como leído';
      $('#readBtn').classList.toggle('btn-active', nowRead);
      toast(nowRead ? 'Capítulo marcado como leído' : 'Capítulo marcado como sin leer');
    });
    $('#noteBtn').addEventListener('click', () => {
      $('#notesPanel').scrollIntoView({ behavior: 'smooth', block: 'center' });
      $('#noteArea').focus();
    });
    $('#quizBtn').addEventListener('click', openQuiz);
    $('#printBtn').addEventListener('click', () => window.print());
    let noteTimer;
    $('#noteArea').addEventListener('input', ev => {
      saved.notes[page] = ev.target.value;
      clearTimeout(noteTimer);
      noteTimer = setTimeout(() => {
        saveStore();
        $('#noteStatus').textContent = 'Nota guardada ✓';
        setTimeout(() => { const s = $('#noteStatus'); if (s) s.textContent = ''; }, 1800);
      }, 450);
    });

    renderToc(data);
    saved.last = page;
    saveStore();
    document.title = data.title + ' · Documentación phpMyAdmin (es)';
    if (anchor) {
      requestAnimationFrame(() => {
        const target = document.getElementById(anchor) || $$('[id]', $('#docBody')).find(el => el.id === anchor);
        if (target) target.scrollIntoView({ block: 'start', behavior: 'smooth' });
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }

  function renderToc(data) {
    const toc = $('#toc');
    toc.innerHTML = data.toc.filter(t => t.level <= 4).map(t =>
      `<a class="lvl-${t.level}" href="#${esc(t.anchor)}" data-anchor="${esc(t.anchor)}">${esc(t.title)}</a>`
    ).join('');
    $$('a', toc).forEach(a => a.addEventListener('click', ev => {
      ev.preventDefault();
      const el = document.getElementById(a.dataset.anchor);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        history.replaceState(null, '', routeFor(currentPage, a.dataset.anchor));
      }
    }));
    setupScrollSpy();
  }

  let spyObserver = null;
  function setupScrollSpy() {
    if (spyObserver) spyObserver.disconnect();
    spyObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        $$('#toc a').forEach(a => a.classList.toggle('active', a.dataset.anchor === entry.target.id));
      });
    }, { rootMargin: '-90px 0px -75% 0px', threshold: 0 });
    $$('#docBody [id]').forEach(el => spyObserver.observe(el));
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
    } else fallbackCopy(text);
  }
  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (_) { /* ignorar */ }
    ta.remove();
  }

  /* ---------------- Router ---------------- */
  function parseRoute() {
    const raw = location.hash.replace(/^#\/?/, '');
    if (!raw) return { page: '', anchor: '' };
    const parts = raw.split('/').map(decodeURIComponent);
    return { page: parts[0] || '', anchor: parts.slice(1).join('/') };
  }
  function render() {
    closeSidebar();
    const route = parseRoute();
    currentPage = route.page;
    currentAnchor = route.anchor;
    if (!route.page) renderHome();
    else renderChapter(route.page, route.anchor);
    renderNav();
  }

  /* ---------------- Búsqueda ---------------- */
  function buildSearchIndex() {
    if (buildSearchIndex.cache) return buildSearchIndex.cache;
    buildSearchIndex.cache = Object.entries(D.pages).map(([page, data]) => ({
      page,
      raw: data.text,
      text: norm(data.text),
      toc: data.toc
    }));
    return buildSearchIndex.cache;
  }
  function runSearch(query) {
    const q = norm(query.trim());
    if (q.length < 2) return [];
    const out = [];
    buildSearchIndex().forEach(entry => {
      const hits = [];
      let from = 0;
      while (hits.length < 3) {
        const at = entry.text.indexOf(q, from);
        if (at < 0) break;
        hits.push(at);
        from = at + q.length;
      }
      if (!hits.length) return;
      const title = pageTitle(entry.page);
      hits.forEach(at => {
        let anchor = '';
        entry.toc.forEach(t => {
          const idx = entry.text.indexOf(norm(t.title));
          if (idx >= 0 && idx <= at) anchor = t.anchor;
        });
        const start = Math.max(0, at - 75);
        const end = Math.min(entry.raw.length, at + q.length + 135);
        const snippet = (start > 0 ? '…' : '') +
          esc(entry.raw.slice(start, at)) +
          '<mark>' + esc(entry.raw.slice(at, at + q.length)) + '</mark>' +
          esc(entry.raw.slice(at + q.length, end)) + (end < entry.raw.length ? '…' : '');
        out.push({ page: entry.page, anchor, title, snippet });
      });
    });
    return out.slice(0, 30);
  }
  function renderSearch(query) {
    const q = query.trim();
    const hint = $('#searchHint');
    if (q.length < 2) {
      hint.style.display = '';
      $('#searchResults').innerHTML = '';
      searchResults = [];
      return;
    }
    hint.style.display = 'none';
    searchResults = runSearch(q);
    searchActive = 0;
    if (!searchResults.length) {
      $('#searchResults').innerHTML = `<div class="nav-empty">No se encontraron resultados para «${esc(q)}». Prueba con otras palabras.</div>`;
      return;
    }
    $('#searchResults').innerHTML = searchResults.map((r, i) => `
      <button class="result${i === 0 ? ' active' : ''}" data-i="${i}">
        <span class="result-title">${esc(r.title)} <small>${r.anchor ? '· sección' : ''}</small></span>
        <p>${r.snippet}</p>
      </button>`).join('');
    $$('.result', $('#searchResults')).forEach(btn => btn.addEventListener('click', () => goResult(+btn.dataset.i)));
  }
  function goResult(i) {
    const r = searchResults[i];
    if (!r) return;
    closeModal('searchModal');
    if (currentPage === r.page && currentAnchor === r.anchor) {
      if (r.anchor) document.getElementById(r.anchor)?.scrollIntoView({ behavior: 'smooth' });
    } else {
      location.hash = routeFor(r.page, r.anchor);
    }
  }

  /* ---------------- Cuestionario ---------------- */
  function openQuiz() {
    closeModal('searchModal');
    quizQuestions = [...QUIZ].sort(() => Math.random() - 0.5).slice(0, 10);
    quizIndex = 0;
    quizScore = 0;
    quizAnswered = false;
    drawQuiz();
    openModal('quizModal');
  }
  function drawQuiz() {
    const body = $('#quizBody');
    const total = quizQuestions.length;
    if (quizIndex >= total) {
      const pct = Math.round((quizScore / total) * 100);
      body.innerHTML = `<div class="quiz-score">
        <span class="big">${quizScore}/${total}</span>
        <p>${pct >= 90 ? '¡Excelente! Dominas la documentación.' : pct >= 60 ? 'Buen trabajo. Repasa los capítulos que te fallaron.' : 'Sigue explorando la documentación y vuelve a intentarlo.'}</p>
        <div class="quiz-actions"><button class="btn" id="quizRetry">↻ Repetir</button></div>
      </div>`;
      $('#quizRetry').addEventListener('click', openQuiz);
      return;
    }
    const q = quizQuestions[quizIndex];
    body.innerHTML = `
      <div class="quiz-progress">${quizQuestions.map((_, i) => `<span class="${i < quizIndex ? 'done' : ''}"></span>`).join('')}</div>
      <p class="quiz-q">${quizIndex + 1}. ${esc(q.q)}</p>
      <div class="quiz-options">${q.o.map((o, i) => `<button class="quiz-option" data-i="${i}">${esc(o)}</button>`).join('')}</div>
      <div id="quizFeedback"></div>
      <div class="quiz-actions"><button class="btn btn-primary" id="quizNext" hidden>Siguiente →</button></div>`;
    $$('.quiz-option', body).forEach(btn => btn.addEventListener('click', () => {
      if (quizAnswered) return;
      quizAnswered = true;
      const choice = +btn.dataset.i;
      const correct = choice === q.a;
      if (correct) quizScore++;
      $$('.quiz-option', body).forEach((b, i) => {
        b.disabled = true;
        if (i === q.a) b.classList.add('correct');
        if (i === choice && !correct) b.classList.add('wrong');
      });
      $('#quizFeedback').innerHTML = `<div class="quiz-explain">${correct ? '✅ Correcto. ' : '❌ Respuesta incorrecta. '}${esc(q.e)}</div>`;
      const next = $('#quizNext');
      next.hidden = false;
      next.focus();
    }));
    $('#quizNext').addEventListener('click', () => {
      quizIndex++;
      quizAnswered = false;
      drawQuiz();
    });
  }

  /* ---------------- Modales y UI ---------------- */
  function openModal(id) { $('#' + id).hidden = false; }
  function closeModal(id) { $('#' + id).hidden = true; }
  function openSearch() {
    openModal('searchModal');
    const input = $('#searchInput');
    input.value = '';
    input.focus();
    renderSearch('');
  }
  function openSidebar() { $('#sidebar').classList.add('open'); $('#sidebarBackdrop').classList.add('show'); }
  function closeSidebar() { $('#sidebar').classList.remove('open'); $('#sidebarBackdrop').classList.remove('show'); }
  function applyTheme() {
    document.documentElement.dataset.theme = saved.theme;
    const btn = $('#themeBtn');
    if (btn) {
      btn.textContent = saved.theme === 'dark' ? '☀️' : '🌙';
      btn.setAttribute('aria-pressed', String(saved.theme === 'light'));
      btn.title = saved.theme === 'dark' ? 'Activar modo claro' : 'Activar modo oscuro';
    }
  }

  /* ---------------- Eventos globales ---------------- */
  function init() {
    applyTheme();
    render();
    $('#searchBtn').addEventListener('click', openSearch);
    $('#quizTopBtn').addEventListener('click', openQuiz);
    $('#helpBtn').addEventListener('click', () => openModal('helpModal'));
    $('#menuBtn').addEventListener('click', openSidebar);
    $('#sidebarClose').addEventListener('click', closeSidebar);
    $('#sidebarBackdrop').addEventListener('click', closeSidebar);
    $('#navFilter').addEventListener('input', e => filterNav(e.target.value));
    $('#tocTop').addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    $('#themeBtn').addEventListener('click', () => {
      saved.theme = saved.theme === 'dark' ? 'light' : 'dark';
      saveStore();
      applyTheme();
      toast(saved.theme === 'dark' ? 'Tema oscuro activado' : 'Tema claro activado');
    });
    $('#resetBtn').addEventListener('click', () => {
      if (!confirm('¿Borrar el progreso de lectura y todas tus notas?')) return;
      saved.read = [];
      saved.notes = {};
      saved.last = '';
      saveStore();
      render();
      toast('Progreso y notas eliminados');
    });
    $('#searchInput').addEventListener('input', e => renderSearch(e.target.value));
    $('#searchInput').addEventListener('keydown', e => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (!searchResults.length) return;
        searchActive = (searchActive + (e.key === 'ArrowDown' ? 1 : -1) + searchResults.length) % searchResults.length;
        $$('.result').forEach((el, i) => el.classList.toggle('active', i === searchActive));
        $$('.result')[searchActive].scrollIntoView({ block: 'nearest' });
      }
      if (e.key === 'Enter') { e.preventDefault(); goResult(searchActive); }
    });
    $$('[data-close]').forEach(el => el.addEventListener('click', () => closeModal(el.dataset.close)));
    // El enlace a la página de búsqueda de Sphinx se sustituye por el buscador integrado
    document.addEventListener('click', e => {
      const link = e.target.closest('a[href="#/search"]');
      if (link) { e.preventDefault(); openSearch(); }
    });
    window.addEventListener('hashchange', render);
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        ['searchModal', 'helpModal', 'quizModal'].forEach(closeModal);
        closeSidebar();
        return;
      }
      const tag = (e.target.tagName || '').toLowerCase();
      if (['input', 'textarea', 'select'].includes(tag) || e.target.isContentEditable) return;
      if (e.key === '/' ) { e.preventDefault(); openSearch(); return; }
      if (e.key === '?') { e.preventDefault(); openModal('helpModal'); return; }
      const anyModal = ['searchModal', 'helpModal', 'quizModal'].some(id => !$('#' + id).hidden);
      if (anyModal) return;
      if (e.key === 'h') { location.hash = '#/'; return; }
      if (e.key === 'n' && currentPage) { $('#noteBtn')?.click(); return; }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        const order = chapterOrder();
        const pos = order.indexOf(currentPage);
        const to = e.key === 'ArrowLeft' ? order[pos - 1] : order[pos + 1];
        if (to) location.hash = routeFor(to);
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
