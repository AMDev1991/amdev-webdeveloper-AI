/* ============================================================
   wdevAI · gestor de frameworks y backends locales
   Copias servidas desde assets/vendor/frameworks, AMUI desde
   assets/vendor/amui y API local desde assets/backend.
   ============================================================ */
(function () {
    'use strict';

    var I18n = window.WDevI18n;
    var W = window.WDevAI;
    var STORAGE_KEY = 'wdevai-frameworks';
    var initialized = false;

    var DEFAULTS = { api: true };

    var PACKAGES = [
        {
            id: 'amui', group: 'amui', label: 'AMUI base', version: 'amdev', size: '36 KB',
            descKey: 'fw.amui.desc',
            head: ['assets/vendor/amui/amui.css',
                   'assets/vendor/amui/amui-components.css',
                   'assets/vendor/amui/amui-data.css']
        },
        {
            id: 'amui-interactive', group: 'amui', label: 'AMUI interactivo (35)', version: 'amdev', size: '28 KB',
            descKey: 'fw.amui.interactive.desc',
            head: ['assets/vendor/amui/amui-interactive.css'],
            scripts: ['assets/vendor/amui/amui.js'],
            sameOrigin: true
        },
        {
            id: 'amui-store', group: 'amui', label: 'AMUI tienda', version: 'amdev', size: '19 KB',
            descKey: 'fw.amui.store.desc',
            head: ['assets/vendor/amui/amui-store.css'],
            scripts: ['assets/vendor/amui/amui-store.js'],
            sameOrigin: true
        },
        {
            id: 'amui-lite', group: 'amui', label: 'AMUI lite', version: 'amdev', size: '4,6 KB',
            descKey: 'fw.amui.lite.desc',
            head: ['assets/vendor/amui/amui-lite.css']
        },
        {
            id: 'react', group: 'frontend', label: 'React 18 + Babel', version: '18.3.1', size: '3,1 MB',
            descKey: 'fw.react.desc',
            head: ['assets/vendor/frameworks/react/react.production.min.js',
                   'assets/vendor/frameworks/react/react-dom.production.min.js',
                   'assets/vendor/frameworks/react/babel.min.js'],
            babel: true
        },
        {
            id: 'vue', group: 'frontend', label: 'Vue 3', version: '3.5.13', size: '156 KB',
            descKey: 'fw.vue.desc',
            head: ['assets/vendor/frameworks/vue/vue.global.prod.js']
        },
        {
            id: 'alpine', group: 'frontend', label: 'Alpine.js', version: '3.14.9', size: '44 KB',
            descKey: 'fw.alpine.desc',
            scripts: ['assets/vendor/frameworks/alpine/alpine.min.js']
        },
        {
            id: 'htmx', group: 'frontend', label: 'HTMX', version: '2.0.4', size: '50 KB',
            descKey: 'fw.htmx.desc',
            scripts: ['assets/vendor/frameworks/htmx/htmx.min.js']
        },
        {
            id: 'tailwind', group: 'frontend', label: 'Tailwind Play CDN', version: '3.4.17', size: '400 KB',
            descKey: 'fw.tailwind.desc',
            head: ['assets/vendor/frameworks/tailwind/tailwind.min.js']
        },
        {
            id: 'bootstrap', group: 'frontend', label: 'Bootstrap', version: '5.3.3', size: '310 KB',
            descKey: 'fw.bootstrap.desc',
            head: ['assets/vendor/frameworks/bootstrap/bootstrap.min.css'],
            scripts: ['assets/vendor/frameworks/bootstrap/bootstrap.bundle.min.js']
        },
        {
            id: 'jquery', group: 'frontend', label: 'jQuery', version: '3.7.1', size: '88 KB',
            descKey: 'fw.jquery.desc',
            scripts: ['assets/vendor/frameworks/jquery/jquery.min.js']
        },
        {
            id: 'api', group: 'backend', label: 'API REST local', version: 'wdevAI', size: '7 KB',
            descKey: 'fw.api.desc',
            scripts: ['assets/backend/wdevai-api.js']
        },
        {
            id: 'sqljs', group: 'backend', label: 'SQLite (sql.js ASM)', version: '1.x', size: '1,4 MB',
            descKey: 'fw.sqljs.desc',
            scripts: ['assets/vendor/frameworks/sqljs/sql-asm.js']
        },
        {
            id: 'storage', group: 'backend', label: 'IndexedDB (localForage)', version: '1.10.0', size: '30 KB',
            descKey: 'fw.storage.desc',
            scripts: ['assets/vendor/frameworks/localforage/localforage.min.js'],
            sameOrigin: true
        }
    ];

    var state = load();

    function t(key, vars) { return I18n.t(key, vars); }

    function load() {
        var next = {};
        PACKAGES.forEach(function (item) { next[item.id] = false; });
        Object.keys(DEFAULTS).forEach(function (key) { next[key] = DEFAULTS[key]; });
        try {
            var saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
            Object.keys(saved).forEach(function (key) {
                if (Object.prototype.hasOwnProperty.call(next, key)) next[key] = !!saved[key];
            });
        } catch (e) { /* sin almacenamiento */ }
        return next;
    }

    function save(next) {
        state = next;
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* noop */ }
        updateButton();
        window.dispatchEvent(new Event('wdevai:frameworkschange'));
    }

    function enabledPackages() {
        return PACKAGES.filter(function (item) { return !!state[item.id]; });
    }

    function scriptTag(path) {
        return '<script src="' + path + '"><\/script>';
    }

    function styleTag(path) {
        return '<link rel="stylesheet" href="' + path + '">';
    }

    function getPreviewConfig() {
        var head = [];
        var scripts = [];
        var sameOrigin = false;
        var babel = false;

        enabledPackages().forEach(function (item) {
            (item.head || []).forEach(function (path) {
                head.push(/\.css$/i.test(path) ? styleTag(path) : scriptTag(path));
            });
            (item.scripts || []).forEach(function (path) { scripts.push(scriptTag(path)); });
            if (item.babel) babel = true;
            if (item.sameOrigin) sameOrigin = true;
        });

        return {
            head: head.join('\n'),
            scripts: scripts.join('\n'),
            userScriptType: babel ? 'text/babel' : '',
            sandbox: 'allow-scripts allow-modals allow-popups' + (sameOrigin ? ' allow-same-origin' : ''),
            active: enabledPackages().map(function (item) { return item.label; })
        };
    }

    function updateButton() {
        var button = document.getElementById('frameworks-btn');
        if (!button) return;
        var count = enabledPackages().length;
        button.classList.toggle('has-packages', count > 0);
        var title = (I18n.getLang() === 'en' ? 'Frameworks & backend (' : 'Frameworks y backends (') + count + ')';
        button.setAttribute('title', title);
        button.setAttribute('aria-label', title);
    }

    function card(item) {
        var checked = !!state[item.id] ? ' checked' : '';
        return '<label class="fw-card" for="fw-' + item.id + '">' +
            '<input type="checkbox" id="fw-' + item.id + '" data-fw="' + item.id + '"' + checked + '>' +
            '<span class="fw-card-body">' +
            '<strong>' + W.escapeHtml(item.label) + '</strong>' +
            '<small>' + W.escapeHtml(t(item.descKey)) + '</small>' +
            '</span>' +
            '<span class="fw-card-meta">' + W.escapeHtml(item.version) + '<em>' + W.escapeHtml(item.size) + '</em></span>' +
            '</label>';
    }

    var GROUP_TITLES = {
        amui: 'AMUI · framework de amdev',
        frontend: 'Frontend · UI and components',
        backend: 'Backend · local simulation'
    };

    function groupHtml(group) {
        var title = I18n.getLang() === 'en' ? GROUP_TITLES[group] :
            (group === 'frontend' ? 'Frontend · interfaz y componentes' :
             group === 'backend' ? 'Backend · simulación local' : GROUP_TITLES[group]);
        var extra = '';
        if (group === 'amui') {
            extra = '<p class="fw-note">' + W.escapeHtml(t('fw.amui.note')) + '</p>' +
                '<div class="fw-actions">' +
                '<button class="btn-ide btn-ghost" id="fw-amui-starter" type="button">' + W.escapeHtml(t('fw.amui.starter')) + '</button>' +
                '<button class="btn-ide btn-ghost" id="fw-amui-deploy" type="button">' + W.escapeHtml(t('fw.amui.deploy')) + '</button>' +
                '</div>';
        }
        var items = PACKAGES.filter(function (item) { return item.group === group; });
        return '<section class="fw-group' + (group === 'amui' ? ' fw-amui' : '') + '"><h3>' + W.escapeHtml(title) + '</h3>' + extra +
            '<div class="fw-grid">' + items.map(card).join('') + '</div></section>';
    }

    /* ---------- PLANILLA INICIAL AMUI ---------- */
    var AMUI_HTML = [
        '<!doctype html>',
        '<html lang="es">',
        '<head>',
        '  <meta charset="utf-8">',
        '  <meta name="viewport" content="width=device-width, initial-scale=1">',
        '  <meta name="description" content="Sitio creado con wdevAI y AMUI.">',
        '  <title>Mi sitio con AMUI · wdevAI</title>',
        '</head>',
        '<body>',
        '  <a class="skip-link" href="#main">Saltar al contenido</a>',
        '',
        '  <header class="site-header">',
        '    <div class="container header-inner">',
        '      <a class="brand" href="#inicio">amde<span>v</span></a>',
        '      <nav class="nav-links" id="menu" aria-label="Navegación principal">',
        '        <a href="#inicio" aria-current="page">Inicio</a>',
        '        <a href="#servicios">Servicios</a>',
        '        <a href="#contacto">Contacto</a>',
        '      </nav>',
        '      <div class="header-actions">',
        '        <button class="btn btn-ghost btn-sm" type="button" data-am-theme><span class="am-theme-label">Modo claro</span></button>',
        '        <button class="btn btn-ghost btn-sm" type="button" data-am-menu="#menu" aria-controls="menu" aria-expanded="false" aria-label="Abrir menú">☰</button>',
        '      </div>',
        '    </div>',
        '  </header>',
        '',
        '  <main id="main">',
        '    <section class="hero" id="inicio">',
        '      <div class="container hero-grid">',
        '        <div class="stack">',
        '          <span class="badge badge-accent badge-dot">Hecho con AMUI + wdevAI</span>',
        '          <h1>Tu idea, <span>lista para publicar</span></h1>',
        '          <p class="hero-lead">Edita este archivo y pulsa Ejecutar para ver el resultado en vivo.</p>',
        '          <div class="cluster">',
        '            <a class="btn btn-primary" href="#contacto">Empezar</a>',
        '            <a class="btn btn-outline" href="#servicios">Ver servicios</a>',
        '          </div>',
        '        </div>',
        '        <div class="grid grid-2">',
        '          <div class="stat"><strong>1</strong><span>HTML</span></div>',
        '          <div class="stat"><strong>0</strong><span>Dependencias</span></div>',
        '        </div>',
        '      </div>',
        '    </section>',
        '',
        '    <section class="section" id="servicios">',
        '      <div class="container">',
        '        <div class="section-title"><h2>Lo que <span>trae</span></h2></div>',
        '        <div class="grid grid-3">',
        '          <article class="card"><div class="card-body"><div class="card-icon">🎨</div><h3 class="card-title">Diseño AMUI</h3><p class="card-text">Tokens, botones, tarjetas y formularios listos.</p></div><div class="card-footer"><a class="btn btn-outline btn-sm" href="#contacto">Más info</a></div></article>',
        '          <article class="card"><div class="card-body"><div class="card-icon">⚡</div><h3 class="card-title">Cero build</h3><p class="card-text">Abre el HTML y funciona. Sin npm ni servidor.</p></div><div class="card-footer"><a class="btn btn-outline btn-sm" href="#contacto">Más info</a></div></article>',
        '          <article class="card"><div class="card-body"><div class="card-icon">🚀</div><h3 class="card-title">Listo para publicar</h3><p class="card-text">Descarga un HTML único con AMUI incluido.</p></div><div class="card-footer"><a class="btn btn-outline btn-sm" href="#contacto">Más info</a></div></article>',
        '        </div>',
        '      </div>',
        '    </section>',
        '',
        '    <section class="section" id="contacto">',
        '      <div class="container">',
        '        <div class="section-title"><h2>Hablemos de <span>tu proyecto</span></h2></div>',
        '        <form class="card contact-form">',
        '          <div class="card-body">',
        '            <div class="field"><label for="nombre">Nombre</label><input class="input" id="nombre" name="nombre" placeholder="Tu nombre" required></div>',
        '            <div class="field"><label for="email">Email</label><input class="input" id="email" name="email" type="email" placeholder="tu@email.com" required></div>',
        '            <div class="field"><label for="mensaje">Mensaje</label><textarea class="textarea" id="mensaje" name="mensaje" placeholder="Cuéntame qué necesitas"></textarea></div>',
        '            <button class="btn btn-primary btn-block" type="submit">Enviar</button>',
        '          </div>',
        '        </form>',
        '      </div>',
        '    </section>',
        '  </main>',
        '',
        '  <footer class="site-footer">',
        '    <div class="container footer-inner">',
        '      <p>© <span id="year">2026</span> wdevAI by amdev</p>',
        '      <p>Hecho con AMUI</p>',
        '    </div>',
        '  </footer>',
        '</body>',
        '</html>'
    ].join('\n');

    var AMUI_CSS = [
        '/* Ajustes propios encima de AMUI */',
        '.contact-form { max-width: 36rem; }',
        '.hero { padding-top: 5rem; }',
        '.card-icon { font-size: 1.6rem; }'
    ].join('\n');

    var AMUI_JS = [
        '// wdevAI · interactividad de la plantilla AMUI',
        "document.getElementById('year').textContent = new Date().getFullYear();",
        '',
        "var form = document.querySelector('.contact-form');",
        'if (form) {',
        '  form.addEventListener("submit", function (event) {',
        '    event.preventDefault();',
        '    var button = form.querySelector("button[type=submit]");',
        '    if (!button) return;',
        '    var previous = button.textContent;',
        '    button.textContent = "Mensaje listo ✓";',
        '    button.disabled = true;',
        '    setTimeout(function () {',
        '      button.textContent = previous;',
        '      button.disabled = false;',
        '      form.reset();',
        '    }, 1600);',
        '  });',
        '}'
    ].join('\n');

    function insertAmuiStarter() {
        var targets = ['index.html', 'styles.css', 'app.js'];
        var existing = (W.getFiles() || []).filter(function (file) {
            return targets.indexOf(file.name) >= 0 && String(file.content || '').trim();
        });

        function apply() {
            var next = Object.assign({}, state);
            next.amui = true;
            next['amui-interactive'] = true;
            save(next);
            W.setFileContent('index.html', AMUI_HTML);
            W.setFileContent('styles.css', AMUI_CSS);
            W.setFileContent('app.js', AMUI_JS);
            W.toast(t('fw.amui.toast'));
        }

        if (existing.length) {
            W.showModal({
                title: t('fw.amui.starter.title'),
                body: '<p>' + W.escapeHtml(t('fw.amui.starter.confirm', {
                    files: existing.map(function (file) { return file.name; }).join(', ')
                })) + '</p>',
                buttons: [
                    { label: t('modal.cancel'), className: 'btn-ghost' },
                    { label: t('fw.amui.starter.replace'), action: apply }
                ]
            });
            return false;
        }
        apply();
        return false;
    }

    /* ---------- DESPLIEGUE: HTML ÚNICO ---------- */
    function safeJs(code) {
        return String(code).replace(/<\/script/gi, function (match) {
            return '<' + String.fromCharCode(92) + match.substring(1);
        });
    }

    function safeCss(code) {
        return String(code).replace(/<\/style/gi, function (match) {
            return '<' + String.fromCharCode(92) + match.substring(1);
        });
    }

    function cleanHtml(raw) {
        return String(raw || '')
            .replace(/<script\b[^>]*\bsrc\s*=\s*["'][^"']*["'][^>]*>\s*<\/script>/gi, '')
            .replace(/<link\b[^>]*\brel\s*=\s*["']stylesheet["'][^>]*>/gi, '');
    }

    function exportAssets() {
        var css = [];
        var js = [];
        var babel = false;
        enabledPackages().forEach(function (item) {
            if (item.id === 'api') return;
            (item.head || []).forEach(function (path) {
                if (/\.css$/i.test(path)) css.push(path); else js.push(path);
            });
            (item.scripts || []).forEach(function (path) { js.push(path); });
            if (item.babel) babel = true;
        });
        return { css: css, js: js, babel: babel };
    }

    function fetchText(path) {
        return fetch(path, { cache: 'force-cache' }).then(function (response) {
            if (!response.ok) throw new Error(path + ' → HTTP ' + response.status);
            return response.text();
        });
    }

    function buildStandaloneHtml() {
        var assets = exportAssets();
        var files = W.getFiles() || [];
        var htmlFile = files.filter(function (file) { return /\.html?$/i.test(file.name); })[0] || files[0];
        var html = cleanHtml(htmlFile ? htmlFile.content : '<!DOCTYPE html><html><body></body></html>');
        var userCss = files.filter(function (file) { return /\.(css|scss|less)$/i.test(file.name); })
            .map(function (file) { return file.content; }).join('\n');
        var userJs = files.filter(function (file) { return /\.(js|mjs|jsx|tsx)$/i.test(file.name); })
            .map(function (file) { return file.content; }).join('\n');

        return Promise.all(assets.css.map(fetchText)).then(function (cssTexts) {
            return Promise.all(assets.js.map(fetchText)).then(function (jsTexts) {
                var style = '<style data-wdevai="export">\n' + safeCss(cssTexts.join('\n')) + '\n' + safeCss(userCss) + '\n</style>';
                var scripts = jsTexts.map(function (code) {
                    return '<script>\n' + safeJs(code) + '\n</script>';
                }).join('\n');
                scripts += '\n<script' + (assets.babel ? ' type="text/babel"' : '') + ' data-wdevai="user">\n' +
                    safeJs(userJs) + '\n</script>';

                if (/<head[^>]*>/i.test(html)) html = html.replace(/<head[^>]*>/i, function (match) { return match + '\n' + style; });
                else html = style + '\n' + html;
                if (/<\/body>/i.test(html)) html = html.replace(/<\/body>/i, scripts + '\n</body>');
                else html += '\n' + scripts;
                return html;
            });
        });
    }

    function downloadStandalone() {
        buildStandaloneHtml().then(function (html) {
            var blob = new Blob([html], { type: 'text/html;charset=utf-8' });
            var url = URL.createObjectURL(blob);
            var link = document.createElement('a');
            link.href = url;
            link.download = 'wdevai-site.html';
            document.body.appendChild(link);
            link.click();
            link.remove();
            setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
            W.toast(t('fw.amui.deploy.done'));
        }).catch(function (error) {
            W.toast(t('fw.amui.deploy.error') + ': ' + (error.message || error));
        });
        return false;
    }

    function bindPanelActions() {
        var starter = document.getElementById('fw-amui-starter');
        if (starter) starter.addEventListener('click', insertAmuiStarter);
        var deploy = document.getElementById('fw-amui-deploy');
        if (deploy) deploy.addEventListener('click', downloadStandalone);
    }

    function insertApiExample() {
        if (!state.api) {
            state.api = true;
            save(state);
        }
        var code = [
            '// wdevAI · ejemplo de API REST local',
            '// Pulsa Ejecutar y abre la pestaña Consola.',
            '',
            'async function probarApi() {',
            '  const health = await fetch("/api/health").then(r => r.json());',
            '  console.log("health:", health);',
            '',
            '  const creado = await fetch("/api/items", {',
            '    method: "POST",',
            '    headers: { "Content-Type": "application/json" },',
            '    body: JSON.stringify({ title: "Hola desde wdevAI" })',
            '  }).then(r => r.json());',
            '  console.log("creado:", creado);',
            '',
            '  const items = await fetch("/api/items").then(r => r.json());',
            '  console.log("items:", items);',
            '}',
            '',
            'probarApi();',
            '',
            '// Rutas propias:',
            '// WDevBackend.route("GET", "/api/saluda", () => ({ hola: "mundo" }));'
        ].join('\n');

        var created = W.createFile('api-test.js', code);
        W.toast(created ? t('fw.toast.example') : t('toast.nameExists'));
        return false;
    }

    function openPanel() {
        var note = I18n.getLang() === 'en'
            ? 'Copies are local: no CDN or build step. The API simulates /api/* routes in the browser; SQLite and IndexedDB run locally too.'
            : 'Copias locales: sin CDN ni build. La API simula rutas /api/* en el navegador; SQLite e IndexedDB también funcionan localmente.';

        W.showModal({
            title: I18n.getLang() === 'en' ? 'Frameworks & local backend' : 'Frameworks y backend local',
            body: '<p class="fw-note">' + W.escapeHtml(note) + '</p>' +
                groupHtml('amui') + groupHtml('frontend') + groupHtml('backend'),
            onOpen: function () {
                var modal = document.querySelector('.modal');
                if (modal) modal.classList.add('modal-wide');
                bindPanelActions();
            },
            buttons: [
                { label: t('modal.cancel'), className: 'btn-ghost' },
                {
                    label: I18n.getLang() === 'en' ? 'Insert API example' : 'Insertar ejemplo API',
                    className: 'btn-ghost',
                    action: insertApiExample
                },
                {
                    label: I18n.getLang() === 'en' ? 'Save and reload' : 'Guardar y recargar',
                    action: function () {
                        var next = {};
                        PACKAGES.forEach(function (item) {
                            var input = document.getElementById('fw-' + item.id);
                            next[item.id] = !!(input && input.checked);
                        });
                        save(next);
                        W.toast(t('fw.toast.saved'));
                    }
                }
            ]
        });
    }

    function bindEvents() {
        var button = document.getElementById('frameworks-btn');
        if (button) button.addEventListener('click', openPanel);

        window.addEventListener('wdevai:langchange', updateButton);
        document.addEventListener('keydown', function (event) {
            if ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key.toLowerCase() === 'f') {
                event.preventDefault();
                openPanel();
            }
        });
    }

    function init() {
        if (initialized) return;
        initialized = true;
        W = window.WDevAI || W;
        if (!W) return;
        bindEvents();
        updateButton();
    }

    window.WDevFrameworks = {
        getPreviewConfig: getPreviewConfig,
        getState: function () { return Object.assign({}, state); },
        openPanel: openPanel,
        catalog: PACKAGES,
        buildStandaloneHtml: buildStandaloneHtml,
        insertAmuiStarter: insertAmuiStarter,
        enable: function (ids) {
            var next = Object.assign({}, state);
            (ids || []).forEach(function (id) {
                if (Object.prototype.hasOwnProperty.call(next, id)) next[id] = true;
            });
            save(next);
        },
        set: function (ids) {
            var next = {};
            PACKAGES.forEach(function (item) { next[item.id] = false; });
            (ids || []).forEach(function (id) {
                if (Object.prototype.hasOwnProperty.call(next, id)) next[id] = true;
            });
            save(next);
        },
        getStarterFiles: function () {
            return [
                { name: 'index.html', content: AMUI_HTML },
                { name: 'styles.css', content: AMUI_CSS },
                { name: 'app.js', content: AMUI_JS }
            ];
        }
    };

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();
