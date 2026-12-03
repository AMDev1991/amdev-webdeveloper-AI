(function () {
  'use strict';

  var script = document.currentScript;
  var scriptSrc = script && script.src ? script.src : '';
  var root = scriptSrc ? new URL('..', scriptSrc).href : new URL('.', document.baseURI).href;
  if (root.charAt(root.length - 1) !== '/') root += '/';

  function asset(path) {
    return new URL(path, root).href;
  }

  function pageUrl(path) {
    return new URL(path, root).href;
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function normalize(path) {
    try {
      var u = new URL(path, root);
      var p = u.pathname + u.search + u.hash;
      var base = new URL(root);
      if (p.indexOf(base.pathname) === 0) p = p.slice(base.pathname.length);
      return p.replace(/^\//, '');
    } catch (e) {
      return String(path || '').replace(/^\//, '');
    }
  }

  function currentKey() {
    try {
      var u = new URL(window.location.href);
      var p = u.pathname + u.search + u.hash;
      // Comparar contra la raíz del sitio publicado.
      var base = new URL(root);
      if (p.indexOf(base.pathname) === 0) p = p.slice(base.pathname.length);
      return p.replace(/^\//, '');
    } catch (e) {
      return '';
    }
  }

  function addStylesheet() {
    if (document.getElementById('site-flow-stylesheet')) return;
    var link = document.createElement('link');
    link.id = 'site-flow-stylesheet';
    link.rel = 'stylesheet';
    link.href = asset('assets/site-flow.css');
    document.head.appendChild(link);
  }

  function findHeaderTarget() {
    var header = document.querySelector('header');
    if (!header) return null;
    return header.querySelector('.top-actions') ||
      header.querySelector('.topbar-actions') ||
      header.querySelector('.nav-links') ||
      header.querySelector('nav') ||
      header;
  }

  function insertButton() {
    if (document.getElementById('site-flow-btn')) return;

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'site-flow-btn';
    btn.className = 'site-flow-button';
    btn.setAttribute('data-es', 'Ver flujo del sitio');
    btn.setAttribute('data-en', 'View site flow');
    btn.setAttribute('aria-label', 'Ver flujo del sitio / View site flow');
    btn.setAttribute('aria-haspopup', 'dialog');
    btn.setAttribute('aria-controls', 'site-flow-modal');
    btn.textContent = 'Ver flujo del sitio';
    btn.addEventListener('click', openModal);

    var target = findHeaderTarget();
    if (target) {
      target.appendChild(btn);
    } else {
      var toolbar = document.createElement('div');
      toolbar.className = 'site-flow-toolbar';
      toolbar.appendChild(btn);
      document.body.insertBefore(toolbar, document.body.firstChild);
    }

    // Reaplicar idioma si la página ya tiene su sistema ES/EN.
    try {
      var lang = document.documentElement.lang === 'en' ? 'en' : 'es';
      btn.textContent = lang === 'en' ? 'View site flow' : 'Ver flujo del sitio';
    } catch (e) {}
  }

  function renderModal() {
    var pages = Array.isArray(window.AMDEV_SITE_FLOW_PAGES) ? window.AMDEV_SITE_FLOW_PAGES : [];
    var groups = {};
    var current = currentKey();

    pages.forEach(function (page) {
      var group = page.group || 'Otras páginas';
      if (!groups[group]) groups[group] = [];
      groups[group].push(page);
    });

    var groupNames = Object.keys(groups).sort(function (a, b) { return a.localeCompare(b); });
    var currentPage = null;
    pages.forEach(function (page) {
      if (normalize(page.url || page.path).replace(/^\//, '') === current) currentPage = page;
    });

    var html = '';
    html += '<div class="site-flow-overlay" id="site-flow-modal" hidden>';
    html += '  <div class="site-flow-dialog" role="dialog" aria-modal="true" aria-labelledby="site-flow-title" aria-describedby="site-flow-subtitle">';
    html += '    <div class="site-flow-head">';
    html += '      <div>';
    html += '        <h1 class="site-flow-title" id="site-flow-title" data-es="Flujo completo del sitio" data-en="Complete site flow">Flujo completo del sitio</h1>';
    html += '        <p class="site-flow-subtitle" id="site-flow-subtitle" data-es="Vertex como holding, amdev como desarrollador, todas las páginas publicadas y todos los proyectos disponibles." data-en="Vertex as holding, amdev as developer, every published page and every available project.">Vertex como holding, amdev como desarrollador, todas las páginas publicadas y todos los proyectos disponibles.</p>';
    html += '      </div>';
    html += '      <button type="button" class="site-flow-close" id="site-flow-close" aria-label="Cerrar" data-aria-es="Cerrar" data-aria-en="Close">×</button>';
    html += '    </div>';
    html += '    <div class="site-flow-body">';
    html += '      <div class="site-flow-summary">';
    html += '        <span class="site-flow-pill"><strong>' + pages.length + '</strong> páginas</span>';
    html += '        <span class="site-flow-pill"><strong>' + groupNames.length + '</strong> grupos</span>';
    html += '        <span class="site-flow-pill"><strong>Vertex ↔ amdev</strong> doble vía</span>';
    html += '        <span class="site-flow-pill">' + escapeHtml(currentPage ? (currentPage.label || currentPage.title || currentPage.path) : 'Página actual') + '</span>';
    html += '      </div>';

    html += '      <div class="site-flow-map">';
    html += '        <section class="site-flow-root">';
    html += '          <h2>Vertex</h2>';
    html += '          <p>Holding · empresa propia · letra <strong>v</strong> como distintivo.</p>';
    html += '          <p><a href="' + escapeHtml(pageUrl('vertex/index.html')) + '">Abrir Vertex</a></p>';
    html += '          <div class="site-flow-two-way"><span>Vertex</span><b>↔</b><span>amdev</span><span>doble vía</span></div>';
    html += '        </section>';
    html += '        <section class="site-flow-developer">';
    html += '          <h2>amdev · desarrollador</h2>';
    html += '          <p>Web Developer + AI · proyectos propios · cursos · recursos · portales.</p>';
    html += '          <p><a href="' + escapeHtml(pageUrl('index.html')) + '">Abrir amdev</a> · <a href="' + escapeHtml(pageUrl('suit/index.html')) + '">Abrir suite</a></p>';
    html += '        </section>';
    html += '      </div>';

    html += '      <div class="site-flow-groups" style="margin-top:16px">';
    groupNames.forEach(function (group) {
      var items = groups[group];
      html += '<section class="site-flow-group">';
      html += '  <header><h3>' + escapeHtml(group) + '</h3><span class="site-flow-count">' + items.length + '</span></header>';
      html += '  <ul class="site-flow-list">';
      items.forEach(function (page) {
        var url = page.url || pageUrl(page.path || page.href || '');
        var isCurrent = normalize(url).replace(/^\//, '') === current;
        var label = page.label || page.title || page.path || url;
        var path = page.path || page.href || '';
        html += '    <li class="site-flow-node' + (isCurrent ? ' site-flow-current' : '') + '">';
        html += '      <a href="' + escapeHtml(url) + '">' + escapeHtml(label) + '<span>' + escapeHtml(path) + '</span></a>';
        html += '    </li>';
      });
      html += '  </ul>';
      html += '</section>';
    });
    html += '      </div>';
    html += '    </div>';
    html += '    <div class="site-flow-foot">Inventario generado desde las páginas HTML publicadas en <code>origin/main</code>. Los vendor/third-party no se listan como proyectos propios; <code>dist/</code> no se publica.</div>';
    html += '  </div>';
    html += '</div>';

    var existing = document.getElementById('site-flow-modal');
    if (existing) existing.remove();

    var wrapper = document.createElement('div');
    wrapper.innerHTML = html;
    var overlay = wrapper.firstElementChild;
    document.body.appendChild(overlay);

    overlay.addEventListener('click', function (event) {
      if (event.target === overlay) closeModal();
    });

    var closeBtn = document.getElementById('site-flow-close');
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
  }

  var lastFocused = null;

  function applyFlowLang() {
    var overlay = document.getElementById('site-flow-modal');
    if (!overlay) return;
    var lang = document.documentElement.lang === 'en' ? 'en' : 'es';
    Array.prototype.forEach.call(overlay.querySelectorAll('[data-es][data-en]'), function (node) {
      var value = node.getAttribute(lang === 'en' ? 'data-en' : 'data-es');
      if (value !== null) node.textContent = value;
    });
    var closeBtn = overlay.querySelector('#site-flow-close');
    if (closeBtn) {
      closeBtn.setAttribute('aria-label', lang === 'en' ? 'Close' : 'Cerrar');
    }
  }

  function openModal() {
    if (!document.getElementById('site-flow-modal')) renderModal();
    var overlay = document.getElementById('site-flow-modal');
    if (!overlay) return;
    lastFocused = document.activeElement;
    overlay.hidden = false;
    document.body.classList.add('site-flow-open');
    applyFlowLang();
    var closeBtn = document.getElementById('site-flow-close');
    if (closeBtn) closeBtn.focus();
  }

  function closeModal() {
    var overlay = document.getElementById('site-flow-modal');
    if (overlay) overlay.hidden = true;
    document.body.classList.remove('site-flow-open');
    if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
  }

  document.addEventListener('keydown', function (event) {
    var overlay = document.getElementById('site-flow-modal');
    if (!overlay || overlay.hidden) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closeModal();
    }
  });

  // Mantener el texto del botón sincronizado con cambios ES/EN.
  var observer = new MutationObserver(function () {
    var btn = document.getElementById('site-flow-btn');
    if (!btn) return;
    var lang = document.documentElement.lang === 'en' ? 'en' : 'es';
    btn.textContent = lang === 'en' ? 'View site flow' : 'Ver flujo del sitio';
    applyFlowLang();
  });

  function init() {
    addStylesheet();
    insertButton();
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
